#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

const COLLECTIONS = ['prompts', 'sections', 'backgrounds'];
const TEXT_EXTENSIONS = new Set([
  '.css', '.html', '.htm', '.js', '.json', '.jsx', '.md', '.mjs', '.svg',
  '.text', '.toml', '.ts', '.tsx', '.txt', '.yaml', '.yml',
]);
const LIMITS = Object.freeze({
  reviewContainment: 0.16,
  failContainment: 0.35,
  reviewJaccard: 0.12,
  failJaccard: 0.28,
  reviewAggregateCoverage: 0.45,
});

function usage() {
  return [
    'Usage: node scripts/check-originality.mjs [--candidate <file>] [--root <directory>] [--compact]',
    'Reads the candidate from stdin when --candidate is omitted.',
    'Exit codes: 0 pass, 2 review, 3 fail, 1 execution error.',
    'Output contains numeric aggregates and a candidate digest only; no corpus text, URLs, filenames, paths, corpus hashes, or match locations.',
  ].join('\n');
}

function parseArgs(argv) {
  const configuredRoot = process.env.AUORA_PRIVATE_CORPUS_ROOT;
  const options = { root: configuredRoot ? path.resolve(configuredRoot) : null, candidate: null, compact: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') return { help: true };
    if (arg === '--compact') {
      options.compact = true;
      continue;
    }
    if (arg === '--root' || arg === '--candidate') {
      const value = argv[index + 1];
      if (!value) throw new Error(`Missing value for ${arg}`);
      options[arg.slice(2)] = path.resolve(value);
      index += 1;
      continue;
    }
    throw new Error('Unknown argument');
  }
  return options;
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

function tokenize(text) {
  return (text.normalize('NFKC').toLocaleLowerCase('en-US').match(/[\p{L}\p{N}]+/gu) ?? []);
}

function normalizedHash(tokens) {
  return createHash('sha256').update(tokens.join(' ')).digest('hex');
}

function effectiveShingleSize(tokenCount) {
  if (tokenCount >= 6) return 6;
  if (tokenCount >= 4) return 3;
  if (tokenCount >= 2) return 2;
  return 1;
}

function shingleSet(tokens, size) {
  const shingles = new Set();
  if (tokens.length < size) return shingles;
  for (let index = 0; index <= tokens.length - size; index += 1) {
    shingles.add(tokens.slice(index, index + size).join('\u001f'));
  }
  return shingles;
}

function intersectionSize(left, right, matched = null) {
  let count = 0;
  const [small, large] = left.size <= right.size ? [left, right] : [right, left];
  for (const value of small) {
    if (large.has(value)) {
      count += 1;
      if (matched && left.has(value)) matched.add(value);
    }
  }
  return count;
}

async function collectTextFiles(root) {
  const files = [];
  let unavailableCollections = 0;
  for (const collection of COLLECTIONS) {
    const pending = [path.join(root, collection)];
    try {
      while (pending.length > 0) {
        const current = pending.pop();
        const entries = await fs.readdir(current, { withFileTypes: true });
        entries.sort((a, b) => a.name.localeCompare(b.name));
        for (const entry of entries) {
          if (entry.isSymbolicLink()) continue;
          const fullPath = path.join(current, entry.name);
          if (entry.isDirectory()) pending.push(fullPath);
          else if (entry.isFile() && TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) files.push(fullPath);
        }
      }
    } catch {
      unavailableCollections += 1;
    }
  }
  return { files: files.sort((a, b) => a.localeCompare(b)), unavailableCollections };
}

function rounded(value) {
  return Number(value.toFixed(4));
}

function verdictFor(metrics) {
  if (
    metrics.exactMatch
    || metrics.maxCandidateContainment >= LIMITS.failContainment
    || metrics.maxJaccard >= LIMITS.failJaccard
  ) return 'fail';
  if (
    metrics.maxCandidateContainment >= LIMITS.reviewContainment
    || metrics.maxJaccard >= LIMITS.reviewJaccard
    || metrics.aggregateCoverage >= LIMITS.reviewAggregateCoverage
  ) return 'review';
  return 'pass';
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch {
    process.stderr.write('Invalid arguments. Use --help for usage.\n');
    process.exitCode = 1;
    return;
  }
  if (options.help) {
    process.stdout.write(`${usage()}\n`);
    return;
  }


  if (!options.root) {
    process.stderr.write('Corpus root is not configured. Pass --root or set AUORA_PRIVATE_CORPUS_ROOT.\n');
    process.exitCode = 1;
    return;
  }

  let candidate;
  try {
    candidate = options.candidate ? await fs.readFile(options.candidate, 'utf8') : await readStdin();
  } catch {
    process.stderr.write('Candidate could not be read.\n');
    process.exitCode = 1;
    return;
  }

  const candidateTokens = tokenize(candidate);
  if (candidateTokens.length === 0) {
    process.stderr.write('Candidate contains no comparable tokens.\n');
    process.exitCode = 1;
    return;
  }

  const shingleSize = effectiveShingleSize(candidateTokens.length);
  const candidateShingles = shingleSet(candidateTokens, shingleSize);
  const candidateDigest = `sha256:${createHash('sha256').update(candidate, 'utf8').digest('hex')}`;
  const candidateHash = normalizedHash(candidateTokens);
  const matchedCandidateShingles = new Set();
  const corpus = await collectTextFiles(options.root);
  if (corpus.unavailableCollections > 0) {
    process.stderr.write('Corpus scan failed: one or more collections are unavailable.\n');
    process.exitCode = 1;
    return;
  }

  let filesScanned = 0;
  let unreadableFiles = 0;
  let exactMatch = false;
  let maxCandidateContainment = 0;
  let maxJaccard = 0;

  for (const file of corpus.files) {
    let source;
    try {
      source = await fs.readFile(file, 'utf8');
    } catch {
      unreadableFiles += 1;
      continue;
    }
    filesScanned += 1;
    const sourceTokens = tokenize(source);
    if (sourceTokens.length === 0) continue;
    if (sourceTokens.length === candidateTokens.length && normalizedHash(sourceTokens) === candidateHash) exactMatch = true;

    const sourceShingles = shingleSet(sourceTokens, shingleSize);
    const overlap = intersectionSize(candidateShingles, sourceShingles, matchedCandidateShingles);
    const containment = candidateShingles.size === 0 ? 0 : overlap / candidateShingles.size;
    const union = candidateShingles.size + sourceShingles.size - overlap;
    const jaccard = union === 0 ? 0 : overlap / union;
    maxCandidateContainment = Math.max(maxCandidateContainment, containment);
    maxJaccard = Math.max(maxJaccard, jaccard);
  }

  const aggregateCoverage = candidateShingles.size === 0 ? 0 : matchedCandidateShingles.size / candidateShingles.size;
  const metrics = { exactMatch, maxCandidateContainment, maxJaccard, aggregateCoverage };
  const verdict = verdictFor(metrics);
  const similarityRisk = Math.min(1, Math.max(
    exactMatch ? 1 : 0,
    maxCandidateContainment,
    maxJaccard,
    aggregateCoverage * 0.5,
  ));

  const report = {
    schemaVersion: 2,
    toolVersion: '2.0.0',
    privacy: 'metrics-only',
    verdict,
    passed: verdict === 'pass',
    candidate: {
      digest: candidateDigest,
      tokens: candidateTokens.length,
      uniqueShingles: candidateShingles.size,
      shingleSize,
    },
    corpus: {
      collectionsScanned: COLLECTIONS.length,
      textFilesScanned: filesScanned,
      unreadableFiles,
    },
    similarity: {
      exactMatch,
      maxCandidateContainment: rounded(maxCandidateContainment),
      maxJaccard: rounded(maxJaccard),
      aggregateCoverage: rounded(aggregateCoverage),
      riskScore: rounded(similarityRisk * 100),
      originalityScore: rounded((1 - similarityRisk) * 100),
    },
    thresholds: LIMITS,
  };

  process.stdout.write(`${JSON.stringify(report, null, options.compact ? 0 : 2)}\n`);
  process.exitCode = verdict === 'pass' ? 0 : verdict === 'review' ? 2 : 3;
}

await main();
