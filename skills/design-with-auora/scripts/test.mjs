#!/usr/bin/env node

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const skillDirectory = path.dirname(scriptDirectory);
const fixtureRoot = await fs.mkdtemp(path.join(skillDirectory, '.privacy-test-'));
const secret = 'cobalt heron rotates through a silent alabaster observatory';
const url = 'https://private.invalid/source';

function run(script, args = [], input = '') {
  return spawnSync(process.execPath, [path.join(scriptDirectory, script), ...args], {
    encoding: 'utf8',
    input,
  });
}

try {
  for (const name of ['prompts', 'sections', 'backgrounds']) {
    await fs.mkdir(path.join(fixtureRoot, name), { recursive: true });
  }
  await fs.writeFile(path.join(fixtureRoot, 'prompts', 'private-source.md'), `# Hidden\n${secret}\n${url}\n`);
  await fs.writeFile(path.join(fixtureRoot, 'sections', 'private-source.json'), JSON.stringify({ private: 'amber circuit garden' }));
  await fs.writeFile(path.join(fixtureRoot, 'backgrounds', 'image.png'), Buffer.from([0, 1, 2, 3]));

  const analysis = run('analyze-corpus.mjs', ['--root', fixtureRoot, '--compact']);
  assert.equal(analysis.status, 0, analysis.stderr);
  const aggregate = JSON.parse(analysis.stdout);
  assert.equal(aggregate.schemaVersion, 2);
  assert.equal(aggregate.vocabulary, 'fixed-auora-pattern-lexicon');
  assert.equal(aggregate.total.files, 3);
  assert.equal(aggregate.total.groups.text, 2);
  assert.equal(aggregate.total.groups.media, 1);
  assert.equal(typeof aggregate.total.text.techniques.composition.framedField.documents, 'number');

  const copied = run('check-originality.mjs', ['--root', fixtureRoot, '--compact'], secret);
  assert.equal(copied.status, 3, copied.stderr);
  const copiedReport = JSON.parse(copied.stdout);
  assert.equal(copiedReport.schemaVersion, 2);
  assert.match(copiedReport.candidate.digest, /^sha256:[a-f0-9]{64}$/);
  assert.equal(copiedReport.verdict, 'fail');

  const novelCandidate = 'Design an appointment flow with a calm numbered rail, reversible edits, explicit offline recovery, and compact tactile confirmations for field technicians.';
  const novelA = run('check-originality.mjs', ['--root', fixtureRoot, '--compact'], novelCandidate);
  const novelB = run('check-originality.mjs', ['--root', fixtureRoot, '--compact'], novelCandidate);
  assert.equal(novelA.status, 0, novelA.stderr);
  assert.equal(novelA.stdout, novelB.stdout, 'originality output must be deterministic');

  const allOutput = `${analysis.stdout}\n${copied.stdout}\n${novelA.stdout}`;
  for (const privateValue of [secret, url, 'private-source', fixtureRoot, 'cobalt', 'heron']) {
    assert.equal(allOutput.includes(privateValue), false, 'output leaked private corpus material');
  }

  process.stdout.write(`ok - privacy, aggregation, verdicts, determinism (${os.platform()})\n`);
} finally {
  await fs.rm(fixtureRoot, { recursive: true, force: true });
}
