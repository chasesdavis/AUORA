import { describe, expect, it } from "vitest";
import { AUORA_CLI_VERSION, parsePublicCommand, publicHelp } from "../src/public-command.js";

describe("public CLI contract", () => {
  it("exposes the narrow v0.1 command surface", () => {
    const help = publicHelp();
    for (const command of ["init", "browser", "add", "check", "explain", "apply"]) expect(help).toContain(command);
    for (const deferred of [" sdk ", " api ", " mcp ", " studio ", " pricing "]) expect(help.toLowerCase()).not.toContain(deferred);
    expect(help).toContain("No telemetry");
  });

  it("parses help and version without side effects", () => {
    expect(parsePublicCommand([])).toEqual({ kind: "help" });
    expect(parsePublicCommand(["check", "--help"])).toEqual({ kind: "help", command: "check" });
    expect(parsePublicCommand(["--version"])).toEqual({ kind: "version" });
    expect(AUORA_CLI_VERSION).toBe("0.1.0");
  });

  it("parses each golden-path command", () => {
    expect(parsePublicCommand(["init"])).toEqual({ kind: "init", json: false });
    expect(parsePublicCommand(["browser", "install", "chromium", "--with-deps"])).toMatchObject({ kind: "browser-install", withDeps: true });
    expect(parsePublicCommand(["add", "auora/nacre-control-plane@stable", "--dry-run"])).toMatchObject({ kind: "add", dryRun: true });
    expect(parsePublicCommand(["check", "--ci", "--url", "http://127.0.0.1:3010", "--reporter", "github", "--reporter=json:.auora/reports/check.json"])).toMatchObject({
      kind: "check", ci: true, reporters: ["github", "json:.auora/reports/check.json"], url: "http://127.0.0.1:3010",
    });
    expect(parsePublicCommand(["explain", "nacre-01"])).toMatchObject({ kind: "explain", runId: "nacre-01" });
    expect(parsePublicCommand(["apply", ".auora/proposals/nacre-01.json", "--url", "http://127.0.0.1:43123", "--yes"])).toMatchObject({
      kind: "apply", yes: true, url: "http://127.0.0.1:43123",
    });
  });

  it.each([
    [["add", "auora/nacre-control-plane@latest"], "INVALID_ARGUMENT"],
    [["check", "--url", "https://example.com"], "INVALID_ARGUMENT"],
    [["check", "--url", "http://user:secret@127.0.0.1:3000"], "INVALID_ARGUMENT"],
    [["apply", "proposal.json", "--url", "https://example.com"], "INVALID_ARGUMENT"],
    [["apply", "proposal.json", "--url", "http://user:secret@127.0.0.1:3000"], "INVALID_ARGUMENT"],
    [["check", "--reporter", "xml"], "INVALID_ARGUMENT"],
    [["check", "--reporter", "json:report.json"], "INVALID_ARGUMENT"],
    [["check", "--json", "--reporter", "github"], "INVALID_ARGUMENT"],
    [["add", "auora/nacre-control-plane@stable", "--yes"], "UNKNOWN_FLAG"],
    [["browser", "install", "firefox"], "INVALID_ARGUMENT"],
    [["init", "--wat"], "UNKNOWN_FLAG"],
    [["apply"], "INVALID_ARGUMENT"],
  ] as const)("rejects invalid public invocations %#", (argv, code) => {
    expect(() => parsePublicCommand(argv)).toThrowError(expect.objectContaining({ code }));
  });

  it("allows repeatable reporters but rejects duplicated singular values", () => {
    expect(parsePublicCommand(["check", "--reporter", "human", "--reporter", "github"])).toMatchObject({ reporters: ["human", "github"] });
    expect(parsePublicCommand(["check", "--url", "http://[::1]:3000"])).toMatchObject({ url: "http://[::1]:3000" });
    expect(() => parsePublicCommand(["check", "--url", "http://localhost:3000", "--url", "http://localhost:3001"]))
      .toThrowError(expect.objectContaining({ code: "DUPLICATE_FLAG" }));
    expect(() => parsePublicCommand(["apply", "proposal.json", "--url", "http://localhost:3000", "--url", "http://localhost:3001"]))
      .toThrowError(expect.objectContaining({ code: "DUPLICATE_FLAG" }));
  });
});
