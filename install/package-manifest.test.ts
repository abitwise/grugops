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
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve, win32 } from "node:path";
import { spawnSync } from "node:child_process";
import { pathText } from "./installer-paths.test-support.js";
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
  const problems: string[] = [];
  const scripts = pkg.scripts;
  if (scripts !== null && typeof scripts === "object") {
    for (const name of LIFECYCLE_SCRIPTS) {
      if (Object.hasOwn(scripts, name)) problems.push(`script "${name}" is an npm lifecycle event; npm would run it`);
    }
  }
  for (const field of DEPENDENCY_FIELDS) {
    const value = pkg[field];
    // Absent, {}, [] and false all declare nothing; anything else may pull a package onto the host.
    const empty =
      value === undefined ||
      value === false ||
      (Array.isArray(value) && value.length === 0) ||
      (value !== null && typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0);
    if (!empty) problems.push(`${field} is not empty; the package must declare no runtime dependency`);
  }
  if ("bin" in pkg) {
    const bin = pkg.bin;
    if (typeof bin === "string") {
      // One target, written as a string: fine.
    } else if (bin !== null && typeof bin === "object" && !Array.isArray(bin)) {
      for (const [name, target] of Object.entries(bin)) {
        if (typeof target !== "string") problems.push(`bin "${name}" target is not a string`);
      }
    } else {
      problems.push("bin is neither a string nor an object of string targets");
    }
  }
  return problems;
}

/** True when `rel` equals a CHECKOUT_ONLY_DOCS file entry or sits under one of its directory entries. */
function isCheckoutOnly(rel: string): boolean {
  return CHECKOUT_ONLY_DOCS.some(({ path }) => (path.endsWith("/") ? rel.startsWith(path) : rel === path));
}

/** Every derived path missing from `packed`, and every packed path that must not ship. Set semantics. */
function packedSetProblems(packed: readonly string[], derived: readonly string[]): string[] {
  const problems: string[] = [];
  const derivedSet = new Set(derived);
  if (derivedSet.size === 0) problems.push("the derived read set is empty; nothing was compared");
  const packedSet = new Set(packed);
  for (const rel of [...derivedSet].sort()) {
    if (!packedSet.has(rel)) problems.push(`missing from the pack: ${rel} (the installer reads it)`);
  }
  for (const rel of [...packedSet].sort()) {
    const why: string[] = [];
    if (rel.includes(".test.")) why.push("a test");
    if (rel.endsWith(".ts")) why.push("a TypeScript source");
    if (rel.startsWith(".planning/")) why.push("a planning record");
    if (rel.includes(".testkit.")) why.push("a test kit");
    if (isCheckoutOnly(rel)) why.push("a checkout-only doc");
    if (why.length > 0) problems.push(`packed but must not ship: ${rel} (${why.join(", ")})`);
  }
  return problems;
}

/** The packed file paths (POSIX) from `npm pack --dry-run --json` stdout, or a problem string. */
function parsePackReport(stdout: string): string[] | string {
  if (stdout.trim() === "") return "npm pack printed no report";
  let report: unknown;
  try {
    report = JSON.parse(stdout);
  } catch (e) {
    return `npm pack printed a report that is not JSON: ${(e as Error).message}`;
  }
  if (!Array.isArray(report) || report.length === 0) return "npm pack reported no package";
  const first = report[0] as { files?: unknown };
  if (first === null || typeof first !== "object" || !Array.isArray(first.files)) {
    return "npm pack reported a package with no files list";
  }
  if (first.files.length === 0) return "npm pack reported a package with zero files";
  const paths: string[] = [];
  for (const f of first.files as { path?: unknown }[]) {
    if (f === null || typeof f !== "object" || typeof f.path !== "string") {
      return "npm pack reported a file entry with no path";
    }
    // The win32 flavor folds a backslash on every host, so a report written on Windows compares the same.
    paths.push(pathText(f.path, win32));
  }
  return paths;
}

/**
 * The npm description README.md implies: the tagline after `# grugops — `, one space, then the first
 * sentence of the line under `<!-- claim: C-28-070 -->`. Null unless the tagline line and the anchor
 * each occur exactly once and the story line has a sentence that ends in a period.
 */
function npmDescriptionFromReadme(readme: string): string | null {
  const lines = readme.split(/\r?\n/);
  const prefix = "# grugops — ";
  const taglines = lines.filter((line) => line.startsWith(prefix));
  if (taglines.length !== 1) return null;
  const tagline = (taglines[0] as string).slice(prefix.length);
  const anchor = "<!-- claim: C-28-070 -->";
  const anchors = lines.flatMap((line, i) => (line === anchor ? [i] : []));
  if (anchors.length !== 1) return null;
  const story = lines[(anchors[0] as number) + 1];
  if (story === undefined) return null;
  const sentence = /^.*?\.(?=\s|$)/.exec(story);
  if (sentence === null) return null;
  return `${tagline} ${sentence[0]}`;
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

// ---------------------------------------------------------------------------------------------------
// The retired merge sentences (plan 47.1-12, DLV-10, Phase 47.1 D-15 and D-17).
//
// With `delivery`, a named human may let agents merge, and under `delivery.flow: local-main` no pull
// request exists. So a shipped sentence saying humans always hold the merge, or that agents never
// merge, is true only of the default, and D-17 says no shipped doc is false. Plans 47.1-02 to 47.1-12
// rewrote every such sentence; this guard keeps them out of what grugops ships.
//
// THE SCAN SET IS DERIVED from the same `npm pack --dry-run --json` report the package guard above
// reads (realPacked, parsed by parsePackReport): every packed `.md` file, plus the two Claude Code
// plugin manifests, which the plugin form ships from the repository rather than from the tarball.
// No path list is kept by hand. CHANGELOG.md is the one exemption, by name: it records history, and
// a past release's entry may quote a sentence that was true when it shipped.
//
// Each literal was run over the packed set before it was admitted and had 0 hits after plan 47.1-12's
// Tasks 1 and 2. A literal that would require deleting correct text does not belong in this list.
// ---------------------------------------------------------------------------------------------------

const RETIRED_MERGE_SENTENCES: readonly string[] = [
  "always hold merge",
  "humans hold both",
  "humans hold merge",
  "merge and deploy stay with humans",
  "a human holds the merge",
  "agents never merge",
  // Plan 47.1-16 (R-15, D-17): false under an agent merge or `delivery.flow: local-main`.
  "merge and deploy remain human decisions",
  "never removes the human merge",
  "once a human has merged the pr",
];

/** The one shipped file the guard does not read, by name only: it records history. */
const RETIRED_SENTENCE_EXEMPT: readonly string[] = ["CHANGELOG.md"];

/** The plugin manifests, read from the repository: the plugin form ships them, the tarball does not. */
const PLUGIN_MANIFESTS: readonly string[] = [".claude-plugin/plugin.json", ".claude-plugin/marketplace.json"];

/** Every packed `.md` path except the exemption, plus the plugin manifests, sorted. */
function shippedTextSet(packed: readonly string[]): string[] {
  const md = packed.filter((p) => p.endsWith(".md") && !RETIRED_SENTENCE_EXEMPT.includes(p));
  return [...new Set([...md, ...PLUGIN_MANIFESTS])].sort();
}

/** One `<file>:<line>: "<sentence>"` finding per retired sentence found, matched case-insensitively. */
function retiredSentenceFindings(root: string, rels: readonly string[]): string[] {
  const findings: string[] = [];
  for (const rel of rels) {
    const lines = readFileSync(join(root, rel), "utf8").split(/\r?\n/);
    lines.forEach((line, i) => {
      const lower = line.toLowerCase();
      for (const sentence of RETIRED_MERGE_SENTENCES) {
        if (lower.includes(sentence)) findings.push(`${rel}:${i + 1}: "${sentence}"`);
      }
    });
  }
  return findings;
}

describe("no shipped document states a retired merge sentence (47.1-12, DLV-10, D-17)", () => {
  it(
    "derives a scan set that is not short: AGENTS.md and agent-factory/_commit-convention.md are in it, CHANGELOG.md is not",
    () => {
      const packed = realPacked();
      expect(typeof packed === "string" ? packed : "parsed").toBe("parsed");
      const rels = shippedTextSet(packed as string[]);
      expect(rels.filter((p) => p.endsWith(".md")).length).toBeGreaterThan(0);
      expect(rels).toContain("AGENTS.md");
      expect(rels).toContain("agent-factory/_commit-convention.md");
      for (const manifest of PLUGIN_MANIFESTS) expect(rels).toContain(manifest);
      expect(rels).not.toContain("CHANGELOG.md");
      // The exemption is a packed file: an exemption for a file that does not ship would hide nothing.
      expect(packed as string[]).toContain("CHANGELOG.md");
    },
    SPAWN_TIMEOUT_MS,
  );

  it(
    "finds no retired sentence in any shipped document",
    () => {
      const packed = realPacked();
      expect(typeof packed === "string" ? packed : "parsed").toBe("parsed");
      expect(retiredSentenceFindings(REPO_ROOT, shippedTextSet(packed as string[]))).toEqual([]);
    },
    SPAWN_TIMEOUT_MS,
  );

  it("finds a planted sentence in a temp copy of a packed file, naming the file, the line and the sentence", () => {
    const rel = "agent-factory/_commit-convention.md";
    const original = readFileSync(join(REPO_ROOT, rel), "utf8").split("\n");
    const planted = [...original.slice(0, 3), "Humans always hold merge and deploy.", ...original.slice(3)];
    const root = mkdtempSync(join(tmpdir(), "grugops-retired-merge-"));
    try {
      mkdirSync(dirname(join(root, rel)), { recursive: true });
      writeFileSync(join(root, rel), planted.join("\n"));
      expect(retiredSentenceFindings(root, [rel])).toEqual([`${rel}:4: "always hold merge"`]);
      // Case-insensitive: the same sentence in capitals is found too.
      writeFileSync(join(root, rel), [...original, "AGENTS NEVER MERGE."].join("\n"));
      expect(retiredSentenceFindings(root, [rel])).toEqual([`${rel}:${original.length + 1}: "agents never merge"`]);
      // The untouched copy is clean, so the two findings above came from the planted lines.
      writeFileSync(join(root, rel), original.join("\n"));
      expect(retiredSentenceFindings(root, [rel])).toEqual([]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

// ---------------------------------------------------------------------------------------------------
// THE NPM DESCRIPTION (quick 261220-i18). When package.json has no `description`, npm builds one
// (normalize-package-data `extractDescription`) from the first block of README text whose lines are
// not blank and do not start with `#`. That put the README's ASCII art fence in npm search. So
// package.json carries its own description: the README tagline, then the first sentence of the
// README story. The expected value is derived from README.md here, never copied, so the two cannot
// drift apart.
// ---------------------------------------------------------------------------------------------------

describe("the npm description is the README tagline and the first story sentence (quick 261220-i18)", () => {
  const synthetic = [
    "```text",
    "  art  ",
    "```",
    "",
    "<!-- claim: C-28-069 -->",
    "# grugops — A. B.",
    "",
    "<!-- claim: C-28-070 -->",
    "First one. Second one.",
    "",
  ];

  it("derives the tagline, one space and the first story sentence from a synthetic README", () => {
    expect(npmDescriptionFromReadme(synthetic.join("\n"))).toBe("A. B. First one.");
  });

  it("gives the same answer for the same README with CRLF line endings", () => {
    expect(npmDescriptionFromReadme(synthetic.join("\r\n"))).toBe("A. B. First one.");
  });

  it("returns null when the README has no C-28-070 anchor line", () => {
    const noAnchor = synthetic.filter((line) => line !== "<!-- claim: C-28-070 -->");
    expect(npmDescriptionFromReadme(noAnchor.join("\n"))).toBeNull();
  });

  it("returns null when the README has two tagline lines", () => {
    const twoTaglines = [...synthetic, "# grugops — C."];
    expect(npmDescriptionFromReadme(twoTaglines.join("\n"))).toBeNull();
  });

  it("package.json `description` equals the description derived from README.md", () => {
    const derived = npmDescriptionFromReadme(readFileSync(join(REPO_ROOT, "README.md"), "utf8"));
    expect(derived).not.toBeNull();
    const description = readManifest().description;
    expect(typeof description).toBe("string");
    expect(description).toBe(derived);
  });
});
