#!/usr/bin/env node

import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const skill = await readFile(path.join(root, "SKILL.md"), "utf8");
const frontmatter = skill.match(/^---\n([\s\S]*?)\n---\n/);
assert(frontmatter, "SKILL.md must begin with YAML frontmatter");

const name = frontmatter[1].match(/^name:\s*(.+)$/m)?.[1]?.trim();
const description = frontmatter[1].match(/^description:\s*(.+)$/m)?.[1]?.trim();
assert(name && /^[a-z0-9-]{1,64}$/.test(name), "skill name must be kebab-case and at most 64 characters");
assert(description && description.length <= 1024, "skill description is required and must be at most 1024 characters");
assert(!/[<>]/.test(description), "skill description may not contain angle brackets");

const required = [
  "agents/openai.yaml",
  "references/artifact-contracts.md",
  "references/pattern-lexicon.md",
  "references/prompt-anatomy.md",
  "references/quality-originality-rubric.md",
  "references/self-improvement-loop.md",
  "references/design-ci-repair-mode.md",
  "assets/project-skill/SKILL.md",
  "scripts/analyze-corpus.mjs",
  "scripts/check-originality.mjs",
  "scripts/test.mjs",
];
await Promise.all(required.map((file) => access(path.join(root, file))));

const ui = await readFile(path.join(root, "agents/openai.yaml"), "utf8");
assert(/display_name:\s*"[^"]+"/.test(ui), "openai.yaml requires display_name");
assert(/short_description:\s*"[^"]{25,64}"/.test(ui), "short_description must be 25-64 characters");
assert(/default_prompt:\s*"[^"]*\$design-with-auora[^"]*"/.test(ui), "default_prompt must invoke $design-with-auora");

process.stdout.write("Skill is valid!\n");
