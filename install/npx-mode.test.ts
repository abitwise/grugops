// install/npx-mode.test.ts — npx mode, driven by its environment marker from a checkout run (phase 46, plan 46-05;
// INST-05, D-09, D-10, D-11, D-12).
//
// The grugops npm bin (install/grugops.ts) sets GRUGOPS_NPX_VERSION to its package version and GRUGOPS_SRC to its
// package root before it starts install.js or uninstall.js. These cases set the same marker on a run from this checkout
// (GRUGOPS_SRC stays this checkout, whose package.json is the running package), so every npx-mode branch is proven
// without npm. The packed-tarball round trip (install/packed-install.test.ts) proves the same through real npx.
//
// Every scratch target is a repository (makeRepoDir), because install and --migrate refuse a target outside every git
// work tree. Every kit home and HOME is a scratch folder.

import { describe, it, expect, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NPX_VERSION_ENV, NPX_VERSION_SHAPE, npxSourceSpec, npxVersionProblem } from "./npx-marker.js";
import * as npxMarker from "./npx-marker.js";
import { installMarkerProblems } from "./install-marker.js";
import { REPO_ROOT, makeRepoDir, pathText, runInstall, runUninstall, shellWords, snapshotTree, type RunOptions } from "./installer-paths.test-support.js";

const VERSION = String((JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as { version?: unknown }).version);
const SPEC = `npm:grugops@${VERSION}`;
const scratch: string[] = [];
const tmp = (prefix: string): string => {
  const d = mkdtempSync(join(tmpdir(), prefix));
  scratch.push(d);
  return d;
};
const repo = (): string => {
  const d = makeRepoDir("grugops-npx-repo-");
  scratch.push(d);
  writeFileSync(join(d, "CLAUDE.md"), "mine\n");
  return d;
};
afterAll(() => {
  for (const d of scratch) rmSync(d, { recursive: true, force: true });
});

/** Run options with the npx marker set to `marker` (undefined: the marker deleted) and a scratch HOME. */
const opts = (marker: string | undefined, extra: RunOptions = {}): RunOptions => ({ home: tmp("grugops-npx-home-"), ...extra, env: { ...(extra.env ?? {}), [NPX_VERSION_ENV]: marker } });
/** The output lines that name an installer script by path: a printed checkout-form command. */
const scriptLines = (out: string): string[] => out.split("\n").filter((l) => l.includes("/install/install.js") || l.includes("/install/uninstall.js"));
const markerKeys = (target: string): string[] => Object.keys(JSON.parse(readFileSync(join(target, ".grugops", "install.json"), "utf8")) as object);
const markerOf = (target: string): Record<string, unknown> => JSON.parse(readFileSync(join(target, ".grugops", "install.json"), "utf8")) as Record<string, unknown>;

/**
 * A loose version shape written as regex source: a `\d+\.\d+\.\d+` core followed by a `-` group in any spelling
 * (capturing `(`, non-capturing `(?:` or a named `(?<name>`) holding any character class and a `+`. It finds a hand
 * copy of the pre-release shape however its group or class is spelled (reviews IN-36, IN-42). NPX_VERSION_SHAPE itself
 * is the SemVer grammar and is found by its exact source instead.
 */
const SHAPE = /\\d\+\\\.\\d\+\\\.\\d\+\((?:\?:|\?<\w+>)?-\[[^\]]*\]\+\)/;

describe("the one SemVer shape (review IN-11)", () => {
  it("npx-marker exports NPX_VERSION_SHAPE, which accepts a release or pre-release and refuses anything else", () => {
    const shape = (npxMarker as Record<string, unknown>).NPX_VERSION_SHAPE;
    expect(shape).toBeInstanceOf(RegExp);
    const re = shape as RegExp;
    for (const ok of ["3.1.0", "3.1.0-rc.1"]) expect(re.test(ok), ok).toBe(true);
    for (const bad of ["v3.1.0", "3.1", "3.1.0+build", " 3.1.0", "3.1.0\n"]) expect(re.test(bad), JSON.stringify(bad)).toBe(false);
  });

  it("NPX_VERSION_SHAPE follows the SemVer 2.0.0 grammar with no build part, so a mistyped pre-release is refused (review IN-43)", () => {
    const re = (npxMarker as Record<string, unknown>).NPX_VERSION_SHAPE as RegExp;
    // Every real grugops version, the staging placeholder, and the SemVer 2.0.0 §9 examples.
    const accepted = ["3.1.0", "3.1.0-rc.0", "3.1.0-rc.1", "3.1.0-rc.2", "3.1.0-rc.3", "0.0.0-stage", "1.0.0-alpha.beta", "1.0.0-0.3.7", "1.0.0-x-y-z.--", "3.1.0--"];
    for (const ok of accepted) expect(re.test(ok), ok).toBe(true);
    // An empty identifier, a numeric identifier or a core part with a leading zero, a build part.
    const refused = ["3.1.0-rc.01", "3.1.0-.", "3.1.0-rc..1", "3.1.0-01", "3.1.0-rc.", "03.1.0", "3.01.0", "3.1.00", "3.1.0+build", "3.1.0-rc.1+build"];
    for (const bad of refused) expect(re.test(bad), JSON.stringify(bad)).toBe(false);
  });

  it("the loose shape matches every group and class spelling and no other version pattern (reviews IN-36, IN-42)", () => {
    expect(SHAPE.test(String.raw`/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/`), "capturing group").toBe(true);
    expect(SHAPE.test(String.raw`/^grugops-(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\.tgz$/`), "non-capturing group").toBe(true);
    expect(SHAPE.test(String.raw`/^\d+\.\d+\.\d+(?<pre>-[\w.-]+)?$/`), "named group, \\w class").toBe(true);
    expect(SHAPE.test(String.raw`/^\d+\.\d+\.\d+(-[0-9a-zA-Z.-]+)?$/`), "lower case first").toBe(true);
    expect(SHAPE.test(String.raw`/^\d+\.\d+\.\d+(?:-[0-9A-Za-z-.]+)?$/`), "hyphen before the dot").toBe(true);
    expect(SHAPE.test(String.raw`/^v(\d+\.\d+\.\d+(?:-rc\.\d+)?)$/`), "the release tag shape is a different one").toBe(false);
  });

  /** The tracked non-test .ts files, the files both guards below scan. */
  const trackedSources = (): string[] => {
    const tracked = execFileSync("git", ["ls-files", "*.ts"], { cwd: REPO_ROOT, encoding: "utf8" })
      .split("\n")
      .filter((f) => f !== "" && !/\.(?:test|test-support|d)\.ts$/.test(f));
    expect(tracked.length, "PREMISE: git ls-files lists tracked .ts files").toBeGreaterThan(0);
    expect(tracked.some((f) => f.endsWith(".testkit.ts")), "PREMISE: .testkit.ts files are scanned too").toBe(true);
    return tracked;
  };

  it("NPX_VERSION_SHAPE's exact source is written in one tracked non-test .ts file, install/npx-marker.ts (review IN-42)", () => {
    const source = NPX_VERSION_SHAPE.source;
    expect(readFileSync(join(REPO_ROOT, "install", "npx-marker.ts"), "utf8").includes(source), "PREMISE: npx-marker.ts holds the shape's source").toBe(true);
    const holders = trackedSources().filter((f) => readFileSync(join(REPO_ROOT, f), "utf8").includes(source));
    expect(holders).toEqual(["install/npx-marker.ts"]);
  });

  it("the loose shape is written in one tracked non-test .ts file, the unrelated @playwright/mcp pin rule (reviews IN-36, IN-42)", () => {
    const holders = trackedSources().filter((f) => SHAPE.test(readFileSync(join(REPO_ROOT, f), "utf8")));
    // scripts/check-foundation-guards.ts holds PIN_CONCRETE_VERSION_RE, the shape of the @playwright/mcp pin, not a
    // grugops version. It is a separate rule with its own reasons, so it does not import NPX_VERSION_SHAPE.
    expect(holders).toEqual(["scripts/check-foundation-guards.ts"]);
  });
});

describe("npxVersionProblem and npxSourceSpec (plan 46-05, D-09, D-10, T-46-11)", () => {
  const pkg = (o: unknown): string => JSON.stringify(o);
  it("accepts a marker equal to the grugops package version, release or pre-release", () => {
    expect(npxVersionProblem("3.1.0", pkg({ name: "grugops", version: "3.1.0" }))).toBeNull();
    expect(npxVersionProblem("3.1.0-rc.0", pkg({ name: "grugops", version: "3.1.0-rc.0" }))).toBeNull();
  });
  it("refuses a value that is not exactly a version, naming it JSON-quoted and cut to 80 characters", () => {
    expect(npxVersionProblem(" 3.1.0", pkg({ name: "grugops", version: "3.1.0" }))).toBe('GRUGOPS_NPX_VERSION is not a version (" 3.1.0")');
    expect(npxVersionProblem("3.1.0\n", pkg({ name: "grugops", version: "3.1.0" }))).toBe('GRUGOPS_NPX_VERSION is not a version ("3.1.0\\n")');
    expect(npxVersionProblem("garbage", null)).toBe('GRUGOPS_NPX_VERSION is not a version ("garbage")');
    expect(npxVersionProblem("3.1", pkg({ name: "grugops", version: "3.1" }))).toMatch(/is not a version/);
    expect(npxVersionProblem("3.1.0+build", pkg({ name: "grugops", version: "3.1.0+build" }))).toMatch(/is not a version/);
    const long = "x".repeat(200);
    expect(npxVersionProblem(long, null)).toBe(`GRUGOPS_NPX_VERSION is not a version (${JSON.stringify(long).slice(0, 80)})`);
  });
  it("refuses when package.json is unreadable, not JSON, not grugops, or at another version", () => {
    expect(npxVersionProblem("3.1.0", null)).toBe("the running source has no readable package.json");
    expect(npxVersionProblem("3.1.0", "{not json")).toBe("the running source's package.json is not the grugops package");
    expect(npxVersionProblem("3.1.0", pkg(["grugops"]))).toBe("the running source's package.json is not the grugops package");
    expect(npxVersionProblem("3.1.0", pkg({ name: "other", version: "3.1.0" }))).toBe("the running source's package.json is not the grugops package");
    expect(npxVersionProblem("9.9.9", pkg({ name: "grugops", version: "3.1.0" }))).toBe("GRUGOPS_NPX_VERSION says 9.9.9 but the running source is grugops@3.1.0");
    expect(npxVersionProblem("3.1.0", pkg({ name: "grugops" }))).toBe("GRUGOPS_NPX_VERSION says 3.1.0 but the running source is grugops@null");
  });
  it("npxSourceSpec spells the recorded source npm:grugops@<v>", () => {
    expect(npxSourceSpec("3.1.0-rc.0")).toBe("npm:grugops@3.1.0-rc.0");
  });
  it("installMarkerProblems accepts any string source and refuses any other type (fail closed)", () => {
    const base = { grugopsHome: "/h/.grugops", kitRoot: "/h/.grugops/agent-factory", installMode: "copy", target: "/r" };
    expect(installMarkerProblems({ ...base, source: SPEC })).toEqual([]);
    expect(installMarkerProblems({ ...base, source: "a later spelling" })).toEqual([]);
    for (const bad of [5, null, true, ["npm:grugops@3.1.0"], { v: 1 }]) expect(installMarkerProblems({ ...base, source: bad }), JSON.stringify(bad)).toEqual(["source is not a string"]);
  });
});

describe("install.js under the npx marker (plan 46-05, D-09, D-10, INST-05)", () => {
  it("premise: this checkout's package.json is the grugops package at a SemVer version", () => {
    expect(VERSION).toMatch(NPX_VERSION_SHAPE);
  });

  it("an install records source npm:grugops@<v> between installMode and target, prints it on source:, and prints no checkout command", () => {
    const target = repo();
    const kitHome = join(tmp("grugops-npx-kit-"), "kit");
    const r = runInstall(target, kitHome, ["--claude", "--codex"], opts(VERSION));
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain(`source: ${SPEC}\n`);
    expect(markerKeys(target)).toEqual(["kitVersion", "grugopsHome", "kitRoot", "installMode", "source", "target", "agents", "ledger"]);
    expect(markerOf(target).source).toBe(SPEC);
    expect(scriptLines(r.stdout + r.stderr), "a printed command names an installer script by path").toEqual([]);

    // Under the marker, --check on the installed target names nothing of this checkout.
    const c = runInstall(target, kitHome, ["--check"], opts(VERSION));
    expect(c.status, c.stdout + c.stderr).toBe(0);
    expect((c.stdout + c.stderr).split("\n").filter((l) => l.includes(REPO_ROOT)), "a --check line names the checkout").toEqual([]);

    // uninstall.js under the marker prints the package spec as its source.
    const u = runUninstall(target, kitHome, opts(VERSION));
    expect(u.status, u.stdout + u.stderr).toBe(0);
    expect(u.stdout).toContain(`source: ${SPEC}\n`);
    expect(scriptLines(u.stdout + u.stderr)).toEqual([]);
  });

  it("a run with no marker writes today's key order with no source", () => {
    const target = repo();
    const r = runInstall(target, join(tmp("grugops-npx-kit-"), "kit"), ["--claude"], opts(undefined));
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(markerKeys(target)).toEqual(["kitVersion", "grugopsHome", "kitRoot", "installMode", "target", "agents", "ledger"]);
    expect(r.stdout).toContain(`source: ${REPO_ROOT}\n`);
  });

  it("[EDGE INST-05/empty] an empty marker runs in checkout mode: source: names the checkout path", () => {
    const target = repo();
    const r = runInstall(target, join(tmp("grugops-npx-kit-"), "kit"), ["--claude"], opts("", { dryRun: true }));
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain(`source: ${REPO_ROOT}\n`);
  });

  it("[EDGE INST-05/adjacency] another version, surrounding whitespace or a non-version exits 2 naming the value, before anything is written", () => {
    for (const bad of ["9.9.9", ` ${VERSION}`, `${VERSION} `, "garbage"]) {
      const target = repo();
      const before = snapshotTree(target);
      const kitHome = join(tmp("grugops-npx-kit-"), "kit");
      const r = runInstall(target, kitHome, ["--claude"], opts(bad));
      expect(r.status, `${JSON.stringify(bad)}: ${r.stdout}${r.stderr}`).toBe(2);
      expect(r.stdout, "nothing reaches stdout before the refusal").toBe("");
      expect(r.stderr).toMatch(/^install\.js: /);
      expect(r.stderr).toContain(bad === "9.9.9" ? `says 9.9.9 but the running source is grugops@${VERSION}` : JSON.stringify(bad));
      expect(r.stderr).toContain("The grugops npx launcher sets this variable; unset it to run from a checkout.");
      expect(existsSync(kitHome), "no kit home was created").toBe(false);
      expect(snapshotTree(target), "the target is unchanged").toBe(before);
    }
  });

  it("[D-11] symlink mode under the marker exits 2 before anything is written, by --symlink and by INSTALL_MODE=symlink", () => {
    for (const how of ["flag", "env"] as const) {
      const target = repo();
      const before = snapshotTree(target);
      const kitHome = join(tmp("grugops-npx-kit-"), "kit");
      const r = runInstall(target, kitHome, how === "flag" ? ["--claude", "--symlink"] : ["--claude"], opts(VERSION, how === "env" ? { installMode: "symlink" } : {}));
      expect(r.status, `${how}: ${r.stdout}${r.stderr}`).toBe(2);
      expect(r.stdout).toBe("");
      expect(r.stderr).toContain(`install.js: symlink mode needs a grugops checkout; under npx grugops@${VERSION} the install is a copy.`);
      expect(existsSync(kitHome)).toBe(false);
      expect(snapshotTree(target)).toBe(before);
    }
  });

  it("[D-11] a checkout run keeps --symlink", () => {
    const target = repo();
    const r = runInstall(target, join(tmp("grugops-npx-kit-"), "kit"), ["--claude", "--symlink"], opts(undefined, { dryRun: true }));
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stderr).not.toContain("symlink mode needs a grugops checkout");
  });

  it("[D-12] --update refreshes the kit home, prints source npm:grugops@<v>, and its hint is the npx --check command", () => {
    const target = repo();
    const kitHome = join(tmp("grugops-npx-kit-"), "kit");
    const r = runInstall(target, kitHome, ["--update"], opts(VERSION));
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain(`source: ${SPEC}\n`);
    expect(r.stdout).toContain("== update complete ==");
    // Read word by word (Phase 50, W50-T023): the kit home is a quoted word where its path needs quoting (a Windows
    // path), and it is spelled as the installer spells every printed path (canonicalPathSpelling, through pathText).
    const hint = /`([^`]*npx grugops@[^`]* --check --target <repo>)`/.exec(r.stdout)?.[1];
    expect(hint, r.stdout).toBeDefined();
    expect(shellWords(hint ?? "")).toEqual([`GRUGOPS_HOME=${pathText(kitHome)}`, "INSTALL_MODE=copy", "npx", `grugops@${VERSION}`, "--check", "--target", "<repo>"]);
    expect(existsSync(join(kitHome, "agent-factory")), "the kit home was refreshed").toBe(true);
    expect(scriptLines(r.stdout)).toEqual([]);
  });
});

describe("uninstall.js under the npx marker (plan 46-05, D-09)", () => {
  it("a marker that is not a version exits 2 before anything is removed", () => {
    const target = repo();
    const kitHome = join(tmp("grugops-npx-kit-"), "kit");
    expect(runInstall(target, kitHome, ["--claude"], opts(undefined)).status).toBe(0);
    const before = snapshotTree(target);
    const u = runUninstall(target, kitHome, opts("garbage"));
    expect(u.status, u.stdout + u.stderr).toBe(2);
    expect(u.stdout).toBe("");
    expect(u.stderr).toContain('uninstall.js: GRUGOPS_NPX_VERSION is not a version ("garbage")');
    expect(snapshotTree(target)).toBe(before);
  });

  /** Rewrite `target`'s install marker without the one ledger entry at `rel` (an install that never recorded it). */
  const dropLedgerEntry = (target: string, rel: string): void => {
    const marker = markerOf(target);
    const ledger = marker.ledger as { path?: unknown }[];
    const kept = ledger.filter((e) => e.path !== rel);
    expect(ledger.length - kept.length, `premise: the ledger records ${rel} exactly once`).toBe(1);
    writeFileSync(join(target, ".grugops", "install.json"), JSON.stringify({ ...marker, ledger: kept }, null, 2) + "\n");
  };

  it("an unrecorded runnable byte-identical to its source is reported byte-identical, as from a checkout, and no line names the source folder (review IN-09)", () => {
    const rel = "tools/grugops/claim.js";
    const target = repo();
    const kitHome = join(tmp("grugops-npx-kit-"), "kit");
    const r = runInstall(target, kitHome, ["--claude"], opts(VERSION));
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(existsSync(join(target, rel)), `premise: the install wrote ${rel}`).toBe(true);
    dropLedgerEntry(target, rel);
    const u = runUninstall(target, kitHome, opts(VERSION));
    expect(u.status, u.stdout + u.stderr).toBe(0);
    const left = u.stdout.split("\n").filter((l) => l.startsWith(`  ${"left".padEnd(14)} ${rel} `));
    expect(left.length, u.stdout).toBe(1);
    expect(left[0]).toContain("(it is byte-identical to its source, but ");
    const lines = (u.stdout + "\n" + u.stderr).split("\n");
    expect(lines.filter((l) => l.includes(REPO_ROOT)), "an uninstall line names the source folder").toEqual([]);
    expect(lines.filter((l) => l.includes(`${SPEC}/`)), "an uninstall line names a path under the package spec").toEqual([]);
  });
});
