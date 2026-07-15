#!/usr/bin/env node

import { promises as fs } from 'node:fs';
import path from 'node:path';

const COLLECTIONS = ['prompts', 'sections', 'backgrounds'];
const TEXT_EXTENSIONS = new Set([
  '.css', '.html', '.htm', '.js', '.json', '.jsx', '.md', '.mjs', '.svg',
  '.text', '.toml', '.ts', '.tsx', '.txt', '.yaml', '.yml',
]);
const MEDIA_EXTENSIONS = new Set([
  '.avif', '.gif', '.jpeg', '.jpg', '.mov', '.mp4', '.png', '.webm', '.webp',
]);
const TECHNIQUE_PATTERNS = {
  composition: {
    framedField: [/\bframe(?:d|work)?\b/giu, /\binset\b/giu, /\bboundar(?:y|ies)\b/giu],
    offsetSpine: [/\boffset\b/giu, /\bside(?:bar|nav)\b/giu, /\bvertical axis\b/giu],
    splitTempo: [/\bsplit\b/giu, /\basymmetric\b/giu, /\bunequal columns?\b/giu],
    editorialCascade: [/\beditorial\b/giu, /\boverlap\b/giu, /\bstagger(?:ed|ing)?\b/giu],
    modularRunway: [/\bmodular\b/giu, /\brepeat(?:ed|ing)? modules?\b/giu, /\bsequence\b/giu],
    centeredMonolith: [/\bcentered\b/giu, /\bsingular\b/giu, /\bmonolith(?:ic)?\b/giu],
    edgeReveal: [/\bcrop(?:ped|ping)?\b/giu, /\boverflow\b/giu, /\bedge reveal\b/giu],
  },
  visual: {
    typographyLed: [/\btypograph(?:y|ic)\b/giu, /\bdisplay type\b/giu, /\bfont\b/giu],
    contrastField: [/\bcontrast\b/giu, /\breading (?:field|zone)\b/giu, /\bluminance\b/giu],
    gridSystem: [/\bgrid\b/giu, /\bcolumns?\b/giu, /\bbento\b/giu],
    glowAndLight: [/\bglow\b/giu, /\bluminous\b/giu, /\blighting?\b/giu],
    glassAndTransparency: [/\bglass(?:morphism)?\b/giu, /\bblur\b/giu, /\btranslucen(?:t|cy)\b/giu],
    textureAndNoise: [/\btexture\b/giu, /\bnoise\b/giu, /\bgrain\b/giu, /\bdither\b/giu],
    threeDimensional: [/\b3d\b/giu, /\bwebgl\b/giu, /\bdepth\b/giu, /\bperspective\b/giu],
  },
  interaction: {
    stateFeedback: [/\bstate\b/giu, /\bfeedback\b/giu, /\bsuccess\b/giu, /\berror\b/giu],
    pointerReactive: [/\bcursor\b/giu, /\bpointer\b/giu, /\bmouse\b/giu, /\bhover\b/giu],
    scrollNarrative: [/\bscroll\b/giu, /\bparallax\b/giu, /\bsticky\b/giu, /\bpin(?:ned|ning)?\b/giu],
    dragAndGesture: [/\bdrag\b/giu, /\bswipe\b/giu, /\bgesture\b/giu, /\bpinch\b/giu],
    progressAndContinuity: [/\bprogress\b/giu, /\bcontinuity\b/giu, /\btransition\b/giu],
  },
  motion: {
    orient: [/\borient(?:ation)?\b/giu, /\benter\b/giu, /\bexit\b/giu],
    explain: [/\bexplain\b/giu, /\breveal\b/giu, /\bmorph\b/giu],
    pace: [/\bpace\b/giu, /\bsequence\b/giu, /\bstagger\b/giu],
    respond: [/\brespond\b/giu, /\bpress(?:ed)?\b/giu, /\bhover\b/giu],
    ambient: [/\bambient\b/giu, /\bloop\b/giu, /\bdrift\b/giu, /\bmarquee\b/giu],
    reducedMotion: [/\breduced[ -]motion\b/giu, /\bprefers-reduced-motion\b/giu],
  },
  engineering: {
    responsive: [/\bresponsive\b/giu, /\bbreakpoint\b/giu, /\bmobile\b/giu],
    accessibility: [/\baccessib(?:le|ility)\b/giu, /\baria\b/giu, /\bkeyboard\b/giu],
    performance: [/\bperformance\b/giu, /\bbudget\b/giu, /\boptimi[sz](?:e|ed|ation)\b/giu],
    rendererFallback: [/\bfallback\b/giu, /\bcanvas\b/giu, /\bwebgl\b/giu, /\bsvg\b/giu],
    deterministic: [/\bdeterministic\b/giu, /\bseed(?:ed)?\b/giu, /\breproducible\b/giu],
    exactSource: [/\bexact[ -]source\b/giu, /\bsource\b/giu, /\bimplementation\b/giu],
  },
};

function usage() {
  return [
    'Usage: node scripts/analyze-corpus.mjs [--root <directory>] [--out <file>] [--compact]',
    'Emits aggregate counts only; never emits corpus text, URLs, filenames, or paths.',
  ].join('\n');
}

function parseArgs(argv) {
  const configuredRoot = process.env.AUORA_PRIVATE_CORPUS_ROOT;
  const options = { root: configuredRoot ? path.resolve(configuredRoot) : null, out: null, compact: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') return { help: true };
    if (arg === '--compact') {
      options.compact = true;
      continue;
    }
    if (arg === '--root' || arg === '--out') {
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

function extensionGroup(extension) {
  if (TEXT_EXTENSIONS.has(extension)) return 'text';
  if (MEDIA_EXTENSIONS.has(extension)) return 'media';
  return 'other';
}

function countWords(text) {
  return text.match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu)?.length ?? 0;
}

function countLines(text) {
  if (text.length === 0) return 0;
  return (text.match(/\n/g)?.length ?? 0) + (text.endsWith('\n') ? 0 : 1);
}

function countTechniqueMentions(text, patterns) {
  let mentions = 0;
  for (const pattern of patterns) {
    pattern.lastIndex = 0;
    mentions += text.match(pattern)?.length ?? 0;
  }
  return mentions;
}

function emptyTechniques() {
  return Object.fromEntries(Object.entries(TECHNIQUE_PATTERNS).map(([family, techniques]) => [
    family,
    Object.fromEntries(Object.keys(techniques).map((technique) => [technique, { documents: 0, mentions: 0 }])),
  ]));
}

function wordBucket(words) {
  if (words < 250) return 'under250';
  if (words < 750) return 'from250To749';
  if (words < 2000) return 'from750To1999';
  return 'atLeast2000';
}

function headingBucket(headings) {
  if (headings === 0) return 'none';
  if (headings <= 3) return 'from1To3';
  if (headings <= 8) return 'from4To8';
  return 'atLeast9';
}

async function collectFiles(directory) {
  const files = [];
  const pending = [directory];
  while (pending.length > 0) {
    const current = pending.pop();
    const entries = await fs.readdir(current, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) pending.push(fullPath);
      else if (entry.isFile()) files.push(fullPath);
    }
  }
  return files.sort((a, b) => a.localeCompare(b));
}

function emptyStats() {
  return {
    files: 0,
    bytes: 0,
    groups: { text: 0, media: 0, other: 0 },
    text: {
      filesRead: 0,
      unreadableFiles: 0,
      lines: 0,
      words: 0,
      markdownHeadings: 0,
      validJsonFiles: 0,
      structure: {
        wordCountBuckets: { under250: 0, from250To749: 0, from750To1999: 0, atLeast2000: 0 },
        headingCountBuckets: { none: 0, from1To3: 0, from4To8: 0, atLeast9: 0 },
        filesWithCodeFences: 0,
        filesWithLists: 0,
        filesWithTables: 0,
        filesWithFrontmatter: 0,
      },
      techniques: emptyTechniques(),
    },
  };
}

async function analyzeCollection(directory) {
  const result = emptyStats();
  const files = await collectFiles(directory);
  result.files = files.length;

  for (const file of files) {
    const extension = path.extname(file).toLowerCase();
    const group = extensionGroup(extension);
    result.groups[group] += 1;
    try {
      const stat = await fs.stat(file);
      result.bytes += stat.size;
      if (group !== 'text') continue;
      const text = await fs.readFile(file, 'utf8');
      const words = countWords(text);
      const headings = extension === '.md' ? text.match(/^#{1,6}\s+\S/gm)?.length ?? 0 : 0;
      result.text.filesRead += 1;
      result.text.lines += countLines(text);
      result.text.words += words;
      result.text.markdownHeadings += headings;
      result.text.structure.wordCountBuckets[wordBucket(words)] += 1;
      result.text.structure.headingCountBuckets[headingBucket(headings)] += 1;
      if (/^```/m.test(text)) result.text.structure.filesWithCodeFences += 1;
      if (/^\s*(?:[-*+] |\d+\. )/m.test(text)) result.text.structure.filesWithLists += 1;
      if (/^\s*\|.+\|\s*$/m.test(text)) result.text.structure.filesWithTables += 1;
      if (/^---\s*\n[\s\S]*?\n---\s*(?:\n|$)/.test(text)) result.text.structure.filesWithFrontmatter += 1;
      for (const [family, techniques] of Object.entries(TECHNIQUE_PATTERNS)) {
        for (const [technique, patterns] of Object.entries(techniques)) {
          const mentions = countTechniqueMentions(text, patterns);
          if (mentions > 0) result.text.techniques[family][technique].documents += 1;
          result.text.techniques[family][technique].mentions += mentions;
        }
      }
      if (extension === '.json') {
        try {
          JSON.parse(text);
          result.text.validJsonFiles += 1;
        } catch {
          // Invalid JSON is reflected by the aggregate valid count only.
        }
      }
    } catch {
      if (group === 'text') result.text.unreadableFiles += 1;
    }
  }

  return result;
}

function sumStats(collections) {
  const total = emptyStats();
  for (const stats of Object.values(collections)) {
    total.files += stats.files;
    total.bytes += stats.bytes;
    for (const group of Object.keys(total.groups)) total.groups[group] += stats.groups[group];
    for (const key of ['filesRead', 'unreadableFiles', 'lines', 'words', 'markdownHeadings', 'validJsonFiles']) {
      total.text[key] += stats.text[key];
    }
    for (const [bucket, count] of Object.entries(stats.text.structure.wordCountBuckets)) {
      total.text.structure.wordCountBuckets[bucket] += count;
    }
    for (const [bucket, count] of Object.entries(stats.text.structure.headingCountBuckets)) {
      total.text.structure.headingCountBuckets[bucket] += count;
    }
    for (const key of ['filesWithCodeFences', 'filesWithLists', 'filesWithTables', 'filesWithFrontmatter']) {
      total.text.structure[key] += stats.text.structure[key];
    }
    for (const [family, techniques] of Object.entries(stats.text.techniques)) {
      for (const [technique, counts] of Object.entries(techniques)) {
        total.text.techniques[family][technique].documents += counts.documents;
        total.text.techniques[family][technique].mentions += counts.mentions;
      }
    }
  }
  return total;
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

  const collections = {};
  try {
    for (const name of COLLECTIONS) {
      collections[name] = await analyzeCollection(path.join(options.root, name));
    }
  } catch {
    process.stderr.write('Corpus scan failed: one or more collections are unavailable.\n');
    process.exitCode = 1;
    return;
  }

  const report = {
    schemaVersion: 2,
    privacy: 'aggregate-only',
    vocabulary: 'fixed-auora-pattern-lexicon',
    collections,
    total: sumStats(collections),
  };
  const spacing = options.compact ? 0 : 2;
  const serialized = `${JSON.stringify(report, null, spacing)}\n`;

  if (options.out) {
    try {
      await fs.writeFile(options.out, serialized, 'utf8');
    } catch {
      process.stderr.write('Failed to write aggregated report.\n');
      process.exitCode = 1;
    }
  } else {
    process.stdout.write(serialized);
  }
}

await main();
