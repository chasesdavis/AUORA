import { describe, expect, it } from "vitest";
import { createSpecimenSession, updateSpecimenSession, verifyExactSourceParity } from "../src/index.js";

const digest = `sha256:${"a".repeat(64)}`;
const definition = {
  defaultFixtureId: "default",
  defaultStateId: "idle",
  fixtureIds: ["default", "long-copy"],
  stateIds: ["idle", "pending"],
  parameters: {
    schemaVersion: "2.0" as const,
    controls: [{ id: "enabled", path: "enabled", label: "Enabled", affects: ["state" as const], control: "boolean" as const, defaultValue: true }],
    presets: [],
  },
};

describe("exact source parity", () => {
  it("returns the shared digest and rejects drift", () => {
    expect(verifyExactSourceParity({ manifest: digest, preview: digest, displayedCode: digest, installPayload: digest })).toBe(digest);
    expect(() => verifyExactSourceParity({ manifest: digest, preview: digest, displayedCode: `sha256:${"b".repeat(64)}`, installPayload: digest })).toThrow(/displayedCode/u);
  });
});

describe("specimen session", () => {
  it("starts from canonical defaults and accepts declared controls", () => {
    const session = createSpecimenSession(definition);
    expect(session).toMatchObject({ fixtureId: "default", stateId: "idle", viewport: "desktop", theme: "dark", parameters: { enabled: true } });
    expect(updateSpecimenSession(definition, session, { viewport: "mobile", stateId: "pending", parameters: { enabled: false } })).toMatchObject({ viewport: "mobile", stateId: "pending", parameters: { enabled: false } });
  });

  it("rejects undeclared fixtures, states, and parameters", () => {
    const session = createSpecimenSession(definition);
    expect(() => updateSpecimenSession(definition, session, { fixtureId: "missing" })).toThrow(/Unknown fixture/u);
    expect(() => updateSpecimenSession(definition, session, { parameters: { script: "alert(1)" } })).toThrow(/Unknown parameter/u);
    expect(() => updateSpecimenSession(definition, session, { parameters: { enabled: "yes" } })).toThrow(/violates/u);
  });
});
