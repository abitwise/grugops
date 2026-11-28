// package-manifest.test.ts — the npm package guard (phase 46, plan 46-01, INST-06, D-01).
//
// grugops ships as the unscoped npm package `grugops`, and a user runs it with npx straight out of the
// tarball. So the tarball must carry every file the installer reads, and nothing that is a test, a
// TypeScript source, a planning record or a checkout-only doc. The manifest must also declare no
// runtime dependency and no npm lifecycle script: a host runs the committed `.js` with nothing
// installed, and npx must never run package code before the installer's own first line.
//
// HOW THE SETS ARE MADE. The read set is DERIVED, never copied: SOURCE_MARKERS, CHECKOUT_ONLY_DOCS,
// SHIPPED_DOCS_ROOTS and shippedDocs come from install/kit-source.ts; the host-entry carriers come
// from wholeFileEntryRels(HOST_TOOLS); the GENERATOR_TWINS and RUNNABLES source paths are read out of
// install/install.ts's own text (both constants are module-private), and every entry `.js` is
// expanded with jsImportClosure. The packed set is what `npm pack --dry-run --json` reports. The two
// are compared as sets of POSIX paths, so the order npm lists files in never changes the verdict.
//
// THE THREE PURE FUNCTIONS (manifestProblems, packedSetProblems, parsePackReport) are driven over
// synthetic inputs first, so a guard that went quiet would show red here and not pass vacuously.
//
// Files are read with readFileSync: tests sit outside the installer fs census. Each case that spawns
// npm gets a 120000 ms timeout. Vitest `globals: false` (the repo default), so the test functions are
// imported explicitly.

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { SOURCE_MARKERS, SHIPPED_DOCS_ROOTS, CHECKOUT_ONLY_DOCS, shippedDocs } from "./kit-source.js";
import { wholeFileEntryRels } from "./install-marker.js";
import { HOST_TOOLS } from "./host-tools.js";
import { jsImportClosure } from "../scripts/js-import-closure.js";

const REPO_ROOT = resolve(import.meta.dirname, "..");
const SPAWN_TIMEOUT_MS = 120000;

// The npm lifecycle events a package.json script can be named after and that npm runs on its own
// during install, pack or publish. None may appear in grugops's manifest.
const LIFECYCLE_SCRIPTS: readonly string[] = [
  "preinstall",
  "install",
  "postinstall",
  "prepublish",
  "preprepare",
  "prepare",
  "postprepare",
  "prepublishOnly",
  "prepack",
  "postpack",
  "publish",
  "postpublish",
];

// Every field through which a package can pull another package onto a user's machine.
const DEPENDENCY_FIELDS: readonly string[] = [
  "dependencies",
  "optionalDependencies",
  "peerDependencies",
  "bundleDependencies",
  "bundledDependencies",
];

// ---------------------------------------------------------------------------------------------------
// The pure functions.
// ---------------------------------------------------------------------------------------------------

/** Every reason `pkg` must not be published: a lifecycle script, a dependency, a non-string bin target. */
function manifestProblems(pkg: Record<string, unknown>): string[] {
  void pkg;
  return [];
}

/** Every derived path missing from `packed`, and every packed path that must not ship. Set semantics. */
function packedSetProblems(packed: readonly string[], derived: readonly string[]): string[] {
  void packed;
  void derived;
  return [];
}

/** The packed file paths (POSIX) from `npm pack --dry-run --json` stdout, or a problem string. */
function parsePackReport(stdout: string): string[] | string {
  void stdout;
  return [];
}

// ---------------------------------------------------------------------------------------------------
// The real tree: the manifest, the derived read set, the packed set.
// ---------------------------------------------------------------------------------------------------

function readManifest(): Record<string, unknown> {
  return JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as Record<string, unknown>;
}

/** The bin targets `pkg` declares, as written (a string bin is one target). */
function binTargets(pkg: Record<string, unknown>): string[] {
  const bin = pkg.bin;
  if (bin === undefined) return [];
  if (typeof bin === "string") return [bin];
  if (bin !== null && typeof bin === "object" && !Array.isArray(bin)) {
    return Object.values(bin).filter((v): v is string => typeof v === "string");
  }
  return [];
}

/** The text of install/install.ts from `const <name>` to the first line that is exactly `];`. */
function installerConstBlock(name: string): string {
  const src = readFileSync(join(REPO_ROOT, "install", "install.ts"), "utf8");
  const start = src.indexOf(`const ${name}`);
  if (start < 0) throw new Error(`install/install.ts has no \`const ${name}\` block; the guard cannot derive it`);
  const end = src.indexOf("\n];", start);
  if (end < 0) throw new Error(`install/install.ts: the \`const ${name}\` block has no closing \`];\` line`);
  // Comment lines can quote JSON (`"type": "commonjs"`), so they are dropped before any literal is read.
  return src
    .slice(start, end)
    .split("\n")
    .filter((line) => !line.trim().startsWith("//"))
    .join("\n");
}

/** The GENERATOR_TWINS paths, read out of the installer source. */
function generatorTwins(): string[] {
  const block = installerConstBlock("GENERATOR_TWINS");
  const found = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1] as string);
  if (found.length === 0) throw new Error("install/install.ts: GENERATOR_TWINS yielded no entry");
  return found;
}

/** The source (first) element of every RUNNABLES pair, read out of the installer source. */
function runnableSources(): string[] {
  const block = installerConstBlock("RUNNABLES");
  const found = [...block.matchAll(/\[\s*"([^"]+)"\s*,\s*"([^"]+)"\s*\]/g)].map((m) => m[1] as string);
  if (found.length === 0) throw new Error("install/install.ts: RUNNABLES yielded no pair");
  return found;
}

/** The tracked files under `prefix` (git ls-files), POSIX. Refuses an empty answer. */
function trackedUnder(prefix: string): string[] {
  const r = spawnSync("git", ["ls-files", "-z", "--", prefix], { cwd: REPO_ROOT, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ls-files ${prefix} exited ${r.status}: ${r.stderr}`);
  const files = r.stdout.split("\0").filter((s) => s.length > 0);
  if (files.length === 0) throw new Error(`git ls-files ${prefix} listed no file`);
  return files;
}

/** Every repo-relative POSIX path the installer reads from the kit source, sorted. */
function derivedReadSet(pkg: Record<string, unknown>): string[] {
  const set = new Set<string>();
  const add = (rel: string): void => {
    set.add(rel);
  };
  SOURCE_MARKERS.forEach(add);
  const twins = generatorTwins();
  const runnables = runnableSources();
  const bins = binTargets(pkg);
  [...twins, ...runnables, ...bins].forEach(add);
  const entries = [
    "install/install.js",
    "install/uninstall.js",
    "scripts/role-skills-reader.js",
    ...twins,
    ...runnables.filter((r) => r.endsWith(".js")),
    ...bins,
  ];
  for (const entry of entries) jsImportClosure(REPO_ROOT, entry).forEach(add);
  for (const prefix of ["agent-factory/", ".claude/agents/", ".claude/skills/"]) trackedUnder(prefix).forEach(add);
  add("AGENTS.md");
  const carriers = wholeFileEntryRels(HOST_TOOLS);
  if (carriers.length === 0) throw new Error("wholeFileEntryRels(HOST_TOOLS) named no host entry");
  carriers.forEach(add);
  const docs = shippedDocs(REPO_ROOT);
  if (docs === null) throw new Error("shippedDocs(REPO_ROOT) returned null: a docs root could not be read whole");
  docs.forEach(add);
  return [...set].sort();
}

let packedCache: string[] | string | undefined;

/** The packed set from a real `npm pack --dry-run --json` in REPO_ROOT (spawned once per run). */
function realPacked(): string[] | string {
  if (packedCache !== undefined) return packedCache;
  const win = process.platform === "win32";
  // --ignore-scripts: a lifecycle script added by mistake must be reported by manifestProblems, not run.
  const r = spawnSync(win ? "npm.cmd" : "npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
    cwd: REPO_ROOT,
    encoding: "utf8",
    shell: win,
    maxBuffer: 64 * 1024 * 1024,
  });
  packedCache =
    r.status === 0 ? parsePackReport(r.stdout) : `npm pack --dry-run --json exited ${r.status}: ${r.stderr}`;
  return packedCache;
}

// ---------------------------------------------------------------------------------------------------
// Synthetic cases.
// ---------------------------------------------------------------------------------------------------

describe("manifestProblems", () => {
  it.each(LIFECYCLE_SCRIPTS)("names a %s script", (name) => {
    const problems = manifestProblems({ name: "grugops", scripts: { build: "tsc", [name]: "node x.js" } });
    expect(problems.some((p) => p.includes(`"${name}"`))).toBe(true);
  });

  it("names nothing for scripts that are not lifecycle events", () => {
    expect(manifestProblems({ name: "grugops", scripts: { build: "tsc", test: "vitest run" } })).toEqual([]);
  });

  it.each(DEPENDENCY_FIELDS)("names a non-empty %s", (field) => {
    const problems = manifestProblems({ name: "grugops", [field]: { x: "1" } });
    expect(problems.some((p) => p.includes(field))).toBe(true);
  });

  it.each(DEPENDENCY_FIELDS)("counts %s absent and {} as empty", (field) => {
    expect(manifestProblems({ name: "grugops" })).toEqual([]);
    expect(manifestProblems({ name: "grugops", [field]: {} })).toEqual([]);
  });

  it("names a bundle field written as a non-empty list", () => {
    expect(manifestProblems({ name: "grugops", bundleDependencies: ["x"] }).length).toBeGreaterThan(0);
  });

  it("names a bin target that is not a string", () => {
    const problems = manifestProblems({ name: "grugops", bin: { grugops: 7 } });
    expect(problems.some((p) => p.includes("bin"))).toBe(true);
  });
});

describe("parsePackReport", () => {
  it.each([
    ["an empty string", ""],
    ["whitespace", "  \n"],
    ["invalid JSON", "npm notice not json"],
    ["an empty report list", "[]"],
    ["a report with zero files", JSON.stringify([{ filename: "grugops-0.0.0.tgz", files: [] }])],
    ["a report with no files field", JSON.stringify([{ filename: "grugops-0.0.0.tgz" }])],
  ])("refuses %s instead of passing vacuously", (_label, stdout) => {
    expect(typeof parsePackReport(stdout)).toBe("string");
  });

  it("returns the packed paths as POSIX", () => {
    const stdout = JSON.stringify([{ files: [{ path: "AGENTS.md" }, { path: "install\\install.js" }] }]);
    expect(parsePackReport(stdout)).toEqual(["AGENTS.md", "install/install.js"]);
  });
});

describe("packedSetProblems", () => {
  const derived = ["AGENTS.md", "agent-factory/VERSION", "install/install.js"];

  it("names nothing when the packed set holds the derived set", () => {
    expect(packedSetProblems([...derived, "README.md"], derived)).toEqual([]);
  });

  it("names a derived path missing from the pack", () => {
    const problems = packedSetProblems(["AGENTS.md", "install/install.js"], derived);
    expect(problems.some((p) => p.includes("agent-factory/VERSION"))).toBe(true);
  });

  it.each([
    "docs/audit/x.md",
    "docs/design/x.md",
    "docs/pre-v3-state-layout.md",
    "scripts/a.test.js",
    "install/a.ts",
    ".planning/x.md",
    "scripts/ci-workflow.testkit.js",
  ])("names %s when it is packed", (bad) => {
    const problems = packedSetProblems([...derived, bad], derived);
    expect(problems.some((p) => p.includes(bad))).toBe(true);
  });

  it("refuses an empty derived set instead of passing vacuously", () => {
    expect(packedSetProblems(["AGENTS.md"], []).length).toBeGreaterThan(0);
  });

  it("gives the same verdict whatever order npm lists the files in", () => {
    const packed = ["install/install.js", "scripts/a.test.js", "AGENTS.md"];
    const forward = packedSetProblems(packed, derived);
    const backward = packedSetProblems([...packed].reverse(), [...derived].reverse());
    expect(forward.length).toBeGreaterThan(0);
    expect([...backward].sort()).toEqual([...forward].sort());
  });
});

// ---------------------------------------------------------------------------------------------------
// The real package.
// ---------------------------------------------------------------------------------------------------

describe("the real grugops package", () => {
  it("has no lifecycle script, no dependency and no bad bin target", () => {
    expect(manifestProblems(readManifest())).toEqual([]);
  });

  it("lists every shipped docs root and negates every CHECKOUT_ONLY_DOCS entry in files", () => {
    const files = readManifest().files;
    expect(Array.isArray(files)).toBe(true);
    const list = files as string[];
    for (const root of SHIPPED_DOCS_ROOTS) expect(list).toContain(`${root}/`);
    for (const { path } of CHECKOUT_ONLY_DOCS) expect(list).toContain(`!${path}`);
  });

  it(
    "packs every file the installer reads and nothing that must not ship",
    () => {
      const packed = realPacked();
      expect(typeof packed === "string" ? packed : "parsed").toBe("parsed");
      const derived = derivedReadSet(readManifest());
      expect(packedSetProblems(packed as string[], derived)).toEqual([]);
    },
    SPAWN_TIMEOUT_MS,
  );

  it("starts every bin target with the node shebang", () => {
    for (const target of binTargets(readManifest())) {
      const first = readFileSync(join(REPO_ROOT, target), "utf8").split("\n")[0];
      expect(first, target).toBe("#!/usr/bin/env node");
    }
  });
});
