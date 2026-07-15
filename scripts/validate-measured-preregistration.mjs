#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const file = new URL("../data/research/measured-v1-preregistration.json", import.meta.url);
const value = JSON.parse(await readFile(file, "utf8"));
assert.equal(value.schemaVersion, "auora.measured-design-learning-preregistration/1.0.0");
assert.equal(value.passes, 56);
assert.equal(value.developmentMutations, 54);
assert.deepEqual(value.terminalHoldoutAudits, [55, 56]);
assert.equal(value.schedule.reduce((sum, item) => sum + item.passes, 0), 56);
assert.equal(value.requiredPerCandidateEvidence.length, 7);
assert.equal(value.acceptance.minimumMedianScore, 80);
assert.equal(value.acceptance.minimumDimensionScore, 14);
assert.equal(value.acceptance.minimumOriginalityScore, 16);
assert.equal(value.acceptance.holdoutRegressionAllowed, 0);
for (const key of ["canModifySkill", "canPublish", "canInstall", "canSign"]) assert.equal(value.authority[key], false);
assert.equal(value.authority.requiresChaseApproval, true);
assert.equal(value.claims.selfImproving, false);
assert.equal(value.claims.productionValidated, false);
process.stdout.write(JSON.stringify({ status: "passed", passes: value.passes, liveEvidence: false, selfImprovingClaim: false }) + "\n");
