// trace-render.test.ts — the host trace renderer (phase 37, plans 37-06 and 37-07, SPLIT-03, D-01, D-02, D-03).
//
// Every case runs the COMMITTED trace-render.js copied ALONE into an empty temporary directory, with no
// node_modules and no sibling script reachable: the host emulation that proves the file imports `node:`
// builtins only. Every repository it writes into is an mkdtempSync directory built from the imported
// state-layout constants, never this repository's own tree. Notes are planted as raw bytes and sealed through
// the committed context-io.js seal export, the way scripts/trace-render.test.ts plants them.
//
//   exit 0 → rendered, or (--check) the tree equals a fresh render
//   exit 1 → (plan 37-07) a hand-written file, a case-fold collision, or (--check) a missing, extra or
//            changed file; nothing written
//   exit 2 → could not run, with nothing on stdout and nothing written

import { describe, it, expect, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  truncateSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import {
  hostCapabilityOrSkip,
  skipLine,
  stageNameOrSkip,
  stageShapeOrSkip,
  stageSymlinkOrSkip,
  type SkipEntry,
} from "../check-platform-shapes.js";
import {
  BOARD_REL,
  CONTEXT_ARCHIVE_REL,
  CONTEXT_REL,
  GRUGOPS_ARCHIVE_REL,
  GRUGOPS_DIR_REL,
  LAYOUT_MARKER_CONTENT,
  LAYOUT_MARKER_REL,
  NFR_CATALOG_REL,
  PROGRESS_REL,
  TRACE_DIR_REL,
  TRACEABILITY_REL,
} from "../../install/state-layout.js";
import ts from "typescript";
import { TRACE_GENERATED_HEADER, TRACE_TRUST_SKIP_ARMS } from "../trace-model.js";
import { EMBED_CLOSE, EMBED_OPEN } from "../generate-runnable-embeds.js";
import { treeDigest } from "../fault-inject.test-support.js";

const RENDER_JS = join(import.meta.dirname, "trace-render.js");
const ctxio: typeof import("../context-io.js") = await import(
  pathToFileURL(join(import.meta.dirname, "..", "context-io.js")).href
);

const tmpRoots: string[] = [];
afterAll(() => {
  for (const d of tmpRoots) rmSync(d, { recursive: true, force: true });
});

function mkTmp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  tmpRoots.push(d);
  return d;
}

/** The committed .js, copied alone into an empty directory. */
function hostCopy(): string {
  const host = mkTmp("grugops-trace-render-host-");
  const js = join(host, "trace-render.js");
  copyFileSync(RENDER_JS, js);
  return js;
}

const HOST_JS = hostCopy();

function run(...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, [HOST_JS, ...args], { encoding: "utf8", cwd: dirname(HOST_JS) });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** A repository with the state directory present and no context, trace or index yet. */
function repo(): string {
  const root = mkTmp("grugops-trace-render-repo-");
  mkdirSync(join(root, dirname(TRACE_DIR_REL)), { recursive: true });
  return root;
}

/** The text of a note carrying `refs`, sealed through the committed seal export unless `sealed` is false. */
function noteText(name: string, refs: readonly string[], sealed = true): string {
  const fence =
    `id: ${name}\n` +
    "kind: artifact-ref\n" +
    "by: engineer\n" +
    "at: 2026-10-22T10:00:00Z\n" +
    "verified_by: \n" +
    "confidence: high\n" +
    "refs:\n" +
    refs.map((r) => `  - ${r}`).join("\n") +
    "\n" +
    "supersedes: \n";
  const rest = "---\n\n" + "an artifact-ref note carrying trace refs.\n";
  if (!sealed) return "---\n" + fence + rest;
  return "---\n" + fence + `${ctxio.NOTE_SEAL_KEY}: ${ctxio.noteSeal("---\n" + fence + rest)}\n` + rest;
}

/** Plant a note file under `<root>/<contextRel>/<task>/notes/<name>.md`. */
function plant(root: string, contextRel: string, task: string, name: string, text: string): void {
  const dir = join(root, contextRel, task, "notes");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${name}.md`), text, "utf8");
}

/** One entry for the snapshot: a regular file's bytes, or the kind of anything else (never opened). */
function entryOf(abs: string): string {
  const st = lstatSync(abs);
  return st.isFile() ? readFileSync(abs, "utf8") : "<not a regular file>";
}

/** Every entry under the trace directory plus the index, as path → bytes, for byte comparison. */
function snapshot(root: string): Map<string, string> {
  const out = new Map<string, string>();
  if (lexists(join(root, TRACEABILITY_REL))) {
    out.set(TRACEABILITY_REL, entryOf(join(root, TRACEABILITY_REL)));
  }
  const dir = join(root, TRACE_DIR_REL);
  if (existsSync(dir) && lstatSync(dir).isDirectory()) {
    for (const f of readdirSync(dir).sort()) out.set(`${TRACE_DIR_REL}/${f}`, entryOf(join(dir, f)));
  }
  return out;
}

/** True when anything, a dangling link included, sits at `abs`. */
function lexists(abs: string): boolean {
  try {
    lstatSync(abs);
    return true;
  } catch {
    return false;
  }
}

/** A repository with one sealed note for ABC-001 in the live root and one for ABC-002 only in the archive. */
function twoRootRepo(): string {
  const root = repo();
  plant(root, CONTEXT_REL, "taskA", "n1", noteText("n1", ["ABC-001", "NFR-002", "src/a.ts", "a.spec.ts", "REL-0007"]));
  plant(root, CONTEXT_ARCHIVE_REL, "taskB", "n2", noteText("n2", ["ABC-002", "#41", "UAT-12"]));
  return root;
}

const C0_C1_DEL_EXCEPT_NEWLINE = /[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/;

describe("trace-render.js — notes in two context roots become one trace file per ticket and an index (D-01, D-03)", () => {
  it("writes ABC-001 from the live root and ABC-002 from the archive root, an index naming both, and exits 0", () => {
    const root = twoRootRepo();
    const r = run(root);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stderr).toBe("");
    const tree = snapshot(root);
    expect([...tree.keys()]).toEqual([TRACEABILITY_REL, `${TRACE_DIR_REL}/ABC-001.md`, `${TRACE_DIR_REL}/ABC-002.md`]);
    const index = tree.get(TRACEABILITY_REL) as string;
    expect(index.startsWith(`${TRACE_GENERATED_HEADER}\n`)).toBe(true);
    expect(index).toContain("| ABC-001 | [ABC-001](traceability/ABC-001.md) |\n");
    expect(index).toContain("| ABC-002 | [ABC-002](traceability/ABC-002.md) |\n");
    const one = tree.get(`${TRACE_DIR_REL}/ABC-001.md`) as string;
    expect(one.startsWith(`${TRACE_GENERATED_HEADER}\n# Trace: ABC-001\n`)).toBe(true);
    expect(one).toContain("## Requirement\n\n- NFR-002\n");
    expect(one).toContain("## Code\n\n- src/a.ts\n");
    expect(one).toContain("## Tests\n\n- a.spec.ts\n");
    expect(one).toContain("## UAT\n\nNone recorded.\n");
    expect(one).toContain("## Release\n\n- REL-0007\n");
    const two = tree.get(`${TRACE_DIR_REL}/ABC-002.md`) as string;
    expect(two).toContain("## Code\n\n- #41\n");
    expect(two).toContain("## UAT\n\n- UAT-12\n");
    // The read and skip counts, every arm named with its count.
    expect(r.stdout).toContain("2 task(s) and 2 note(s) read");
    for (const arm of ctxio.NOTE_SKIP_ARMS) expect(r.stdout).toContain(`${arm} 0`);
    expect(r.stdout).toContain("unreadable tasks 0");
    expect(r.stdout).toContain("3 file(s) written");
  });

  it("a second run over the same notes leaves every byte unchanged", () => {
    const root = twoRootRepo();
    expect(run(root).status).toBe(0);
    const first = snapshot(root);
    const again = run(root);
    expect(again.status, again.stderr).toBe(0);
    expect(snapshot(root)).toEqual(first);
    // No temp sibling of the atomic write is left behind.
    expect(readdirSync(join(root, TRACE_DIR_REL)).filter((f) => f.includes(".tmp-"))).toEqual([]);
    expect(readdirSync(join(root, dirname(TRACEABILITY_REL))).filter((f) => f.includes(".tmp-"))).toEqual([]);
  });

  it("with no context root at all, it writes the zero-row index and exits 0", () => {
    const root = repo();
    const r = run(root);
    expect(r.status, r.stderr).toBe(0);
    expect([...snapshot(root).keys()]).toEqual([TRACEABILITY_REL]);
    expect(r.stdout).toContain("0 task(s) and 0 note(s) read");
    expect(r.stdout).toContain("1 file(s) written");
  });
});

// Plan 44-02 (TRC-02). The committed trace-render.js embeds classifyRef from scripts/trace-model.ts, so an upstream ref
// lands in the citing ticket's Requirement column and a BR (build request) ref is a Requirement link, never a row.
describe("upstream refs (TRC-02)", () => {
  const UPSTREAM = "upstream:design:DEC-1@0123456789abcdef0123456789abcdef01234567";

  it("a note with [ABC-1, an upstream ref, BR-3] renders ABC-1 alone, with both refs under Requirement", () => {
    const root = repo();
    plant(root, CONTEXT_REL, "taskU", "u1", noteText("u1", ["ABC-1", UPSTREAM, "BR-3"]));
    const r = run(root);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stderr).toBe("");
    expect(r.stdout).toContain("unsealed 0");
    const tree = snapshot(root);
    expect([...tree.keys()]).toEqual([TRACEABILITY_REL, `${TRACE_DIR_REL}/ABC-1.md`]);
    const ticket = tree.get(`${TRACE_DIR_REL}/ABC-1.md`) as string;
    expect(ticket).toContain(`## Requirement\n\n- ${UPSTREAM}\n- BR-3\n`);
    expect(ticket).toContain("## Code\n\nNone recorded.\n");
    expect(existsSync(join(root, TRACE_DIR_REL, "DEC-1.md"))).toBe(false);
    expect(existsSync(join(root, TRACE_DIR_REL, "BR-3.md"))).toBe(false);
    const index = tree.get(TRACEABILITY_REL) as string;
    const rows = index.split("\n").filter((l) => l.includes("](traceability/"));
    expect(rows).toEqual(["| ABC-1 | [ABC-1](traceability/ABC-1.md) |"]);
  });
});

describe("trace-render.js — skipped notes and unreadable tasks are counted and named, never rendered", () => {
  it("an unsealed note and an unparseable note are counted under their arms and give no trace file", () => {
    const root = twoRootRepo();
    plant(root, CONTEXT_REL, "taskC", "hand", noteText("hand", ["ABC-003"], false));
    plant(root, CONTEXT_REL, "taskC", "junk", "not a note\n");
    const r = run(root);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain("3 task(s) and 2 note(s) read");
    expect(r.stdout).toContain("unsealed 1");
    expect(r.stdout).toContain("unparseable 1");
    expect(existsSync(join(root, TRACE_DIR_REL, "ABC-003.md"))).toBe(false);
    expect(readFileSync(join(root, TRACEABILITY_REL), "utf8")).not.toContain("ABC-003");
  });

  // Plan 37-21 (CR-01): rewritten, not deleted. It asserted exit 0 with the refused task named on stdout and the
  // rest rendered; a refused task is now a read failure that stops the render, named on stderr.
  it("a task whose name the reader refuses stops the render: exit 2, named on stderr with control characters removed, the earlier render unchanged", (ctx) => {
    const root = renderedRepo();
    const earlier = readFileSync(join(root, TRACE_DIR_REL, "ABC-001.md"), "utf8");
    const before = treeDigest(root);
    const bad = `bad${"\u001b"}[31mtask${"\u0007"}`;
    const skipped = stageNameOrSkip(
      () => plant(root, CONTEXT_REL, bad, "n9", noteText("n9", ["ABC-009"])),
      "scripts/runnable-ref/trace-render.test.ts: a task named with control characters (plan 37-06)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T221: ${skipLine(skipped, "scripts/trace-model.test.ts's failing-task case (the same catch)")}`);
    }
    const planted = treeDigest(root);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain("(1 task(s) and 0 note(s) could not be read)");
    expect(r.stderr).toContain(`UNREADABLE TASK ${CONTEXT_REL}/bad[31mtask: `);
    expect(C0_C1_DEL_EXCEPT_NEWLINE.test(r.stderr), JSON.stringify(r.stderr)).toBe(false);
    expect(existsSync(join(root, TRACE_DIR_REL, "ABC-009.md"))).toBe(false);
    expect(readFileSync(join(root, TRACE_DIR_REL, "ABC-001.md"), "utf8")).toBe(earlier);
    expect(treeDigest(root)).toEqual(planted);
    expect([...planted.keys()].filter((k) => !before.has(k)).every((k) => k.startsWith(`${CONTEXT_REL}/`))).toBe(true);
  });
});

describe("trace-render.js — could not run: exit 2, nothing on stdout, nothing written", () => {
  function expectRefused(root: string | null, args: string[], fragment: string): void {
    const before = root === null ? null : snapshot(root);
    const r = run(...args);
    expect(r.status, r.stdout + r.stderr).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain(fragment);
    expect(r.stderr).toContain("The trace render did not run.");
    if (root !== null) expect(snapshot(root)).toEqual(before);
  }

  it("no argument, two arguments, an unknown option and a missing root", () => {
    expectRefused(null, [], "no repository root was given");
    expectRefused(null, [repo(), repo()], "more than one repository root");
    expectRefused(null, [repo(), "--bogus"], "unknown option --bogus");
    expectRefused(null, [repo(), "--check", "--check"], "--check was given more than once");
    expectRefused(null, [join(mkTmp("grugops-trace-render-gone-"), "absent")], "cannot be resolved");
  });

  it("a repository without the state directory", () => {
    const root = mkTmp("grugops-trace-render-bare-");
    expectRefused(root, [root], "does not exist");
    expect(existsSync(join(root, TRACE_DIR_REL))).toBe(false);
  });

  it("a directory at a planned file path refuses before the first write", () => {
    const root = twoRootRepo();
    mkdirSync(join(root, TRACE_DIR_REL, "ABC-002.md"), { recursive: true });
    expectRefused(root, [root], `${TRACE_DIR_REL}/ABC-002.md is present and is not a regular file`);
    expect(existsSync(join(root, TRACEABILITY_REL))).toBe(false);
  });

  it("a FIFO at the index path is refused by its lstat and never opened", (ctx) => {
    const root = twoRootRepo();
    const at = join(root, TRACEABILITY_REL);
    const skipped = stageShapeOrSkip("FIFO", at, "scripts/runnable-ref/trace-render.test.ts: a FIFO at the index (plan 37-06)");
    if (skipped !== null) {
      ctx.skip(`W50-T222: ${skipLine(skipped, "the directory-at-a-planned-path case (the same lstat-before-write rule)")}`);
    }
    expectRefused(root, [root], `${TRACEABILITY_REL} is present and is not a regular file`);
  });

  // Plan 37-33 (D-20): rewritten, not deleted. It expected "resolves outside the repository root"; a link at the
  // trace directory is now refused from its lstat, whatever it points to, with the root-chain reason.
  it("a symlinked trace directory pointing outside the repository root is refused by name", (ctx) => {
    const root = twoRootRepo();
    const outside = mkTmp("grugops-trace-render-outside-");
    const skipped = stageSymlinkOrSkip(
      outside,
      join(root, TRACE_DIR_REL),
      "symlink leaving the repository root",
      "scripts/runnable-ref/trace-render.test.ts: the trace directory (plan 37-06)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T223: ${skipLine(skipped, "scripts/runnable-ref/state-check.test.ts's outside-root cases (the same locate rule)")}`);
    }
    expectRefused(null, [root], `the trace directory ${TRACE_DIR_REL} cannot be used: ${TRACE_DIR_REL} ${ctxio.ROOT_CHAIN_LINK_REFUSAL}`);
    expect(readdirSync(outside)).toEqual([]);
    expect(existsSync(join(root, TRACEABILITY_REL))).toBe(false);
  });

  // Plan 37-33 (D-20): rewritten, not deleted. It expected "resolves outside the repository root"; a link at the
  // context root is now refused from its lstat, whatever it points to, with the root-chain reason.
  it("a symlinked context root pointing outside the repository root is refused by name", (ctx) => {
    const root = repo();
    const outside = mkTmp("grugops-trace-render-outside-ctx-");
    mkdirSync(join(root, dirname(CONTEXT_REL)), { recursive: true });
    const skipped = stageSymlinkOrSkip(
      outside,
      join(root, CONTEXT_REL),
      "symlink leaving the repository root",
      "scripts/runnable-ref/trace-render.test.ts: the live context root (plan 37-06)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T223: ${skipLine(skipped, "the trace-directory case beside this one (the same locate rule)")}`);
    }
    expectRefused(root, [root], `the context root ${CONTEXT_REL} cannot be used: ${CONTEXT_REL} ${ctxio.ROOT_CHAIN_LINK_REFUSAL}`);
  });
});

// ── Plan 37-07: the read-only --check mode and the refusals that protect hand-written content ─────────────

/** Every entry under the trace directory plus the index, with its lstat mtime, so a write is seen. */
function snapshotWithTimes(root: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const [rel, bytes] of snapshot(root)) out.set(rel, `${lstatSync(join(root, rel)).mtimeMs}|${bytes}`);
  return out;
}

/** A rendered two-root repository: the write mode has run once and exited 0. */
function renderedRepo(): string {
  const root = twoRootRepo();
  const r = run(root);
  expect(r.status, r.stderr).toBe(0);
  return root;
}

describe("trace-render.js --check — read-only: 0 fresh, 1 naming each difference, and nothing written", () => {
  it("after a render, --check exits 0, prints a fresh line with the counts, and changes no byte or mtime", () => {
    const root = renderedRepo();
    const before = snapshotWithTimes(root);
    const r = run(root, "--check");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain("The trace is fresh");
    expect(r.stdout).toContain("2 task(s) and 2 note(s) read");
    for (const arm of ctxio.NOTE_SKIP_ARMS) expect(r.stdout).toContain(`${arm} 0`);
    expect(snapshotWithTimes(root)).toEqual(before);
  });

  it("--check is accepted before the root as well as after it", () => {
    const root = renderedRepo();
    expect(run("--check", root).status).toBe(0);
  });

  it("Edge SPLIT-03 concurrency: deleting one rendered file makes --check exit 1 naming it", () => {
    const root = renderedRepo();
    rmSync(join(root, TRACE_DIR_REL, "ABC-002.md"));
    const before = snapshotWithTimes(root);
    const r = run(root, "--check");
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).toContain(`MISSING ${TRACE_DIR_REL}/ABC-002.md`);
    expect(snapshotWithTimes(root)).toEqual(before);
  });

  it("an extra generated trace file and a one-byte change are each named, and nothing is written", () => {
    const root = renderedRepo();
    writeFileSync(join(root, TRACE_DIR_REL, "ABC-099.md"), `${TRACE_GENERATED_HEADER}\n# Trace: ABC-099\n`, "utf8");
    const one = join(root, TRACE_DIR_REL, "ABC-001.md");
    writeFileSync(one, readFileSync(one, "utf8").replace("NFR-002", "NFR-003"), "utf8");
    const before = snapshotWithTimes(root);
    const r = run(root, "--check");
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).toContain(`EXTRA ${TRACE_DIR_REL}/ABC-099.md`);
    expect(r.stdout).toContain(`CHANGED ${TRACE_DIR_REL}/ABC-001.md`);
    expect(r.stdout).not.toContain("The trace is fresh");
    expect(snapshotWithTimes(root)).toEqual(before);
  });

  it("with no context root at all, the zero-row index passes --check and a hand-written index fails it (no vacuous pass)", () => {
    const root = repo();
    expect(run(root).status).toBe(0);
    expect(run(root, "--check").status).toBe(0);
    writeFileSync(join(root, TRACEABILITY_REL), "# Traceability Matrix\n_Updated: <date>_\n", "utf8");
    const r = run(root, "--check");
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).toContain(`HAND-WRITTEN ${TRACEABILITY_REL}`);
  });

  it("a directory keeper and operating-system metadata beside a fresh render are never named, read or touched", () => {
    const root = renderedRepo();
    writeFileSync(join(root, TRACE_DIR_REL, ".gitkeep"), "", "utf8");
    writeFileSync(join(root, TRACE_DIR_REL, ".DS_Store"), "Bud1\u0000\u0000", "utf8");
    const before = snapshotWithTimes(root);
    const check = run(root, "--check");
    expect(check.status, check.stdout + check.stderr).toBe(0);
    expect(check.stdout).not.toContain(".gitkeep");
    expect(check.stdout).not.toContain(".DS_Store");
    const write = run(root);
    expect(write.status, write.stdout + write.stderr).toBe(0);
    expect(write.stdout).not.toContain(".gitkeep");
    expect(write.stdout).not.toContain(".DS_Store");
    const after = snapshotWithTimes(root);
    for (const keeper of [".gitkeep", ".DS_Store"]) {
      expect(after.get(`${TRACE_DIR_REL}/${keeper}`)).toBe(before.get(`${TRACE_DIR_REL}/${keeper}`));
    }
  });

  // Plan 37-21 (CR-01): rewritten and retitled, not deleted. It asserted --check exit 0 with the refused task
  // named on stdout; a compare over a partial read is not a compare (D-12), so --check now exits 2, named on
  // stderr. The unsealed note stays a trust skip, counted on stdout by the render before the bad task exists.
  it("an unsealed note and a refused task name are counted and named, and --check exits 2", (ctx) => {
    const root = twoRootRepo();
    plant(root, CONTEXT_REL, "taskC", "hand", noteText("hand", ["ABC-003"], false));
    const rendered = run(root);
    expect(rendered.status, rendered.stdout + rendered.stderr).toBe(0);
    expect(rendered.stdout).toContain("unsealed 1");
    const bad = `bad${"\u001b"}task`;
    const skipped = stageNameOrSkip(
      () => plant(root, CONTEXT_REL, bad, "n9", noteText("n9", ["ABC-009"])),
      "scripts/runnable-ref/trace-render.test.ts: a refused task name under --check (plan 37-07)",
    );
    const r = run(root, "--check");
    if (skipped !== null) {
      expect(r.status, r.stdout + r.stderr).toBe(0);
      expect(r.stdout).toContain("unsealed 1");
      ctx.skip(`W50-T221: ${skipLine(skipped, "the write-mode refused-task case above (the same catch)")}`);
    }
    expect(r.status, r.stdout + r.stderr).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain("(1 task(s) and 0 note(s) could not be read)");
    expect(r.stderr).toContain(`UNREADABLE TASK ${CONTEXT_REL}/badtask: `);
    expect(r.stderr).not.toContain("UNREADABLE NOTE");
  });

  it("a FIFO at a planned trace file path makes --check exit 2 naming it, and it is never opened", (ctx) => {
    const root = renderedRepo();
    const at = join(root, TRACE_DIR_REL, "ABC-001.md");
    rmSync(at);
    const skipped = stageShapeOrSkip("FIFO", at, "scripts/runnable-ref/trace-render.test.ts: a FIFO at a trace file under --check (plan 37-07)");
    if (skipped !== null) {
      ctx.skip(`W50-T222: ${skipLine(skipped, "the write-mode FIFO-at-the-index case (the same lstat-before-open rule)")}`);
    }
    const r = run(root, "--check");
    expect(r.status, r.stdout + r.stderr).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain(`${TRACE_DIR_REL}/ABC-001.md is present and is not a regular file`);
  });

  it("a FIFO at an unplanned name in the trace directory makes --check exit 2 naming it, and it is never opened", (ctx) => {
    const root = renderedRepo();
    const at = join(root, TRACE_DIR_REL, "ABC-077.md");
    const skipped = stageShapeOrSkip("FIFO", at, "scripts/runnable-ref/trace-render.test.ts: a FIFO extra under --check (plan 37-07)");
    if (skipped !== null) {
      ctx.skip(`W50-T222: ${skipLine(skipped, "the FIFO-at-a-planned-path case beside this one")}`);
    }
    const r = run(root, "--check");
    expect(r.status, r.stdout + r.stderr).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain(`${TRACE_DIR_REL}/ABC-077.md is present and is not a regular file`);
  });
});

describe("trace-render.js — never destroys hand-written content, never folds two tickets into one file", () => {
  it("an old hand-written traceability.md makes the write mode exit 1 naming it, with every byte unchanged", () => {
    const root = twoRootRepo();
    writeFileSync(join(root, TRACEABILITY_REL), "# Traceability Matrix\n| Ticket | Code |\n", "utf8");
    const before = snapshotWithTimes(root);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).toContain(`HAND-WRITTEN ${TRACEABILITY_REL}`);
    expect(r.stdout).toContain("2 task(s) and 2 note(s) read");
    expect(r.stdout).toContain("0 file(s) written");
    expect(snapshotWithTimes(root)).toEqual(before);
    expect(existsSync(join(root, TRACE_DIR_REL))).toBe(false);
    const check = run(root, "--check");
    expect(check.status).toBe(1);
    expect(check.stdout).toContain(`HAND-WRITTEN ${TRACEABILITY_REL}`);
  });

  it("a hand-written file in the trace directory is refused the same way and never deleted", () => {
    const root = renderedRepo();
    const mine = join(root, TRACE_DIR_REL, "my-notes.md");
    writeFileSync(mine, "my own notes about the trace\n", "utf8");
    const planned = join(root, TRACE_DIR_REL, "ABC-002.md");
    writeFileSync(planned, "# ABC-002, edited by hand\n", "utf8");
    const before = snapshotWithTimes(root);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).toContain(`HAND-WRITTEN ${TRACE_DIR_REL}/my-notes.md`);
    expect(r.stdout).toContain(`HAND-WRITTEN ${TRACE_DIR_REL}/ABC-002.md`);
    expect(snapshotWithTimes(root)).toEqual(before);
  });

  it("an extra file that starts with the generated header is removed by the write mode and reported", () => {
    const root = renderedRepo();
    writeFileSync(join(root, TRACE_DIR_REL, "ABC-099.md"), `${TRACE_GENERATED_HEADER}\n# Trace: ABC-099\n`, "utf8");
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain(`REMOVED ${TRACE_DIR_REL}/ABC-099.md`);
    expect(r.stdout).toContain("1 file(s) removed");
    expect(lexists(join(root, TRACE_DIR_REL, "ABC-099.md"))).toBe(false);
    expect(run(root, "--check").status).toBe(0);
  });

  // Plan 37-22 (WR-01): this case expected `COLLISION ABC-1, abc-1` and exit 1. Under the board grammar abc-1 is
  // not a ticket, so there is one ticket, one trace file and no collision.
  it("abc-1 is not a ticket under the board grammar: one trace file, no collision, exit 0", () => {
    const root = repo();
    plant(root, CONTEXT_REL, "taskA", "n1", noteText("n1", ["ABC-1", "#1"]));
    plant(root, CONTEXT_REL, "taskB", "n2", noteText("n2", ["abc-1", "#2"]));
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).not.toContain("COLLISION");
    expect(readdirSync(join(root, TRACE_DIR_REL))).toEqual(["ABC-1.md"]);
    expect(readFileSync(join(root, TRACEABILITY_REL), "utf8")).not.toContain("abc-1");
    const check = run(root, "--check");
    expect(check.status, check.stdout + check.stderr).toBe(0);
    expect(check.stdout).not.toContain("COLLISION");
  });

  it("a ticket re-cased from abc-1 to ABC-1 renders once and --check is then fresh, on a case-insensitive disk too", () => {
    const root = repo();
    plant(root, CONTEXT_REL, "taskA", "n1", noteText("n1", ["abc-1", "#1"]));
    expect(run(root).status).toBe(0);
    // Plan 37-22 (WR-01): abc-1 is not a ticket under the board grammar, so the first render writes no file for it.
    expect(lexists(join(root, TRACE_DIR_REL, "abc-1.md"))).toBe(false);
    expect(readFileSync(join(root, TRACEABILITY_REL), "utf8")).not.toContain("abc-1");
    rmSync(join(root, CONTEXT_REL, "taskA"), { recursive: true });
    plant(root, CONTEXT_REL, "taskA", "n1", noteText("n1", ["ABC-1", "#1"]));
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(readdirSync(join(root, TRACE_DIR_REL))).toEqual(["ABC-1.md"]);
    expect(readFileSync(join(root, TRACE_DIR_REL, "ABC-1.md"), "utf8")).toContain("# Trace: ABC-1\n");
    expect(run(root, "--check").status).toBe(0);
  });
});

// ── Plan 37-20 (D-17 Gap 2, CR-02, EXIT-1): an unreadable context root is could-not-run, never a finding ─────

/** A V8 stack frame line: an uncaught throw printed by Node. A could-not-run line never holds one. */
const V8_FRAME = /^\s+at .+:\d+:\d+\)?$/m;

/**
 * W50-T151 to W50-T155: platform. The CR-02, CR-01 and IN-11 mode cases need a directory at mode 000 (or 0444, no
 * search bit) to deny this process a listing or an lstat. Measured with the corpus capability `chmod 000 enforcement`:
 * root is not denied, and Windows maps chmod onto a read-only attribute, so a mode-000 directory is still listed there
 * (plan 50-07). Before Phase 50 the condition read the platform name or root.
 */
const CR02_SKIP = hostCapabilityOrSkip(
  "chmod 000 enforcement",
  "scripts/runnable-ref/trace-render.test.ts: the CR-02, CR-01 and IN-11 mode-000 and mode-0444 cases",
);
if (CR02_SKIP !== null) {
  console.warn(`W50-T151 to W50-T155: ${skipLine(CR02_SKIP, "scripts/runnable-ref/state-check.test.ts's CR-01 mode-000 rows (the same failed-task rule)")}`);
}

/**
 * The W50 id of a skip a case of this file reports (Phase 50, D-05): a control byte in a name W50-T221, a FIFO or a
 * device W50-T222, a symbolic link W50-T223, and chmod 000 W50-T236. Before Phase 50 these cases printed the row and
 * returned, a pass.
 */
function w50Id(s: SkipEntry): string {
  if (s.shape === "chmod 000 enforcement") return "W50-T236";
  if (s.shape === "control byte in a path component") return "W50-T221";
  if (/symlink|link/.test(s.shape) && !/character device/.test(s.shape)) return "W50-T223";
  return "W50-T222";
}

describe("CR-02: an unreadable context root is could-not-run (exit 2), in both modes", () => {
  for (const mode of ["write", "--check"] as const) {
    it.skipIf(CR02_SKIP !== null)(`${mode}: .grugops/context at mode 000 exits 2, empty stdout, a named EACCES line, no stack`, () => {
      const root = renderedRepo();
      const ctx = join(root, CONTEXT_REL);
      expect(lstatSync(ctx).isDirectory(), "PREMISE: the live context root is a real directory").toBe(true);
      const before = snapshotWithTimes(root);
      chmodSync(ctx, 0o000);
      let r: { status: number | null; stdout: string; stderr: string };
      try {
        r = mode === "write" ? run(root) : run(root, "--check");
      } finally {
        chmodSync(ctx, 0o755);
      }
      expect(r.status, r.stdout + r.stderr).toBe(2);
      expect(r.stdout).toBe("");
      expect(r.stderr).toContain(`the context root ${CONTEXT_REL} cannot be listed (EACCES)`);
      expect(r.stderr).not.toMatch(V8_FRAME);
      if (mode === "write") expect(snapshotWithTimes(root)).toEqual(before);
    });
  }
});

// ── Plan 37-21 (D-17 Gap 1, CR-01, READ-1): an incomplete note read never removes a trace file ─────────────
// A task whose notes cannot be read is not a task with no notes. The renderer refuses to run (exit 2, nothing
// written or removed) in both modes, and state-check reports `trace-not-compared` naming the task, never a
// fresh trace. The state-check half runs the COMMITTED state-check.js, copied alone into its own directory.

const CHECK_HOST_JS = (() => {
  const host = mkTmp("grugops-trace-render-check-host-");
  const js = join(host, "state-check.js");
  copyFileSync(join(import.meta.dirname, "state-check.js"), js);
  return js;
})();

/** The committed state checker on a repository, as a host runs it. */
function stateCheck(...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, [CHECK_HOST_JS, ...args], { encoding: "utf8", cwd: dirname(CHECK_HOST_JS) });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

type TraceJson = { compared: boolean; findings: { key: string; rel: string; note: string | null }[] };

/** state-check --json's trace block, with the run's status. */
function stateCheckTrace(root: string): { status: number | null; trace: TraceJson; raw: string } {
  const r = stateCheck(root, "--json");
  const lines = r.stdout.split("\n").filter((l) => l.length > 0);
  expect(lines, `stdout: ${r.stdout} stderr: ${r.stderr}`).toHaveLength(1);
  return { status: r.status, trace: (JSON.parse(lines[0] ?? "") as { trace: TraceJson }).trace, raw: r.stdout };
}

/** Write `text` at the repository-relative `rel`, creating its parents. */
function plantFile(root: string, rel: string, text: string): void {
  const p = join(root, ...rel.split("/"));
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
}

/**
 * A repository state-check finds clean, with one sealed note naming ABC-1 in the live task `taskA`, rendered
 * by the committed renderer. With `marker`, the D-14 layout marker is planted, so findings are enforced.
 */
function stateCleanRepo(marker: boolean): string {
  const root = repo();
  plantFile(root, BOARD_REL, "# Board\n\n## Ready (WIP unlimited)\n\n## Done (WIP unlimited)\n");
  plantFile(root, NFR_CATALOG_REL, "# NFR catalog\n");
  plantFile(root, PROGRESS_REL, "# Progress\n");
  if (marker) plantFile(root, LAYOUT_MARKER_REL, LAYOUT_MARKER_CONTENT);
  plant(root, CONTEXT_REL, "taskA", "n1", noteText("n1", ["ABC-1", "src/a.ts"]));
  const r = run(root);
  expect(r.status, r.stdout + r.stderr).toBe(0);
  return root;
}

/** The two CR-01 shapes: the task's notes directory at mode 000, and the task directory itself (the realpath arm). */
const CR01_SHAPES = [
  { name: "the notes directory", rel: `${CONTEXT_REL}/taskA/notes` },
  { name: "the task directory", rel: `${CONTEXT_REL}/taskA` },
] as const;

describe("CR-01: an incomplete read never removes a trace file", () => {
  for (const shape of CR01_SHAPES) {
    it.skipIf(CR02_SKIP !== null)(
      `${shape.name} at mode 000: write exit 2 with nothing removed, --check exit 2, state-check trace-not-compared, never fresh`,
      () => {
        const root = stateCleanRepo(true);
        const premise = stateCheckTrace(root);
        expect(premise.status, `PREMISE: the rendered repository is clean: ${premise.raw}`).toBe(0);
        expect(premise.trace).toEqual({ compared: true, findings: [] });
        const at = join(root, ...shape.rel.split("/"));
        expect(lstatSync(at).isDirectory(), "PREMISE: the target is a real directory").toBe(true);
        const before = treeDigest(root);
        expect(before.has(`${TRACE_DIR_REL}/ABC-1.md`), "PREMISE: ABC-1.md was rendered").toBe(true);
        const indexBefore = readFileSync(join(root, TRACEABILITY_REL), "utf8");
        expect(indexBefore).toContain("| ABC-1 | [ABC-1](traceability/ABC-1.md) |\n");
        chmodSync(at, 0o000);
        let write: { status: number | null; stdout: string; stderr: string };
        let check: { status: number | null; stdout: string; stderr: string };
        let json: { status: number | null; trace: TraceJson; raw: string };
        let text: { status: number | null; stdout: string; stderr: string };
        try {
          write = run(root);
          check = run(root, "--check");
          json = stateCheckTrace(root);
          text = stateCheck(root);
        } finally {
          chmodSync(at, 0o755);
        }
        // The write mode: exit 2, nothing on stdout, the task named on stderr, every byte unchanged.
        expect(write.status, write.stdout + write.stderr).toBe(2);
        expect(write.stdout).toBe("");
        expect(write.stderr).toContain(`UNREADABLE TASK ${CONTEXT_REL}/taskA: `);
        expect(write.stderr).toContain("nothing was written or removed");
        expect(write.stderr).not.toMatch(V8_FRAME);
        expect(treeDigest(root)).toEqual(before);
        expect(readFileSync(join(root, TRACEABILITY_REL), "utf8")).toBe(indexBefore);
        // --check: a compare over a partial read is not a compare (D-12): exit 2, never 0 or 1.
        expect(check.status, check.stdout + check.stderr).toBe(2);
        expect(check.stdout).toBe("");
        expect(check.stderr).toContain(`UNREADABLE TASK ${CONTEXT_REL}/taskA: `);
        // state-check with the marker: exit 1, one trace-not-compared finding naming the task, never fresh.
        expect(json.status, json.raw).toBe(1);
        expect(json.trace.compared).toBe(false);
        expect(json.trace.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([`trace-not-compared|${CONTEXT_REL}/taskA`]);
        expect(json.trace.findings[0]?.note).toContain("this task's notes could not be read");
        expect(text.status, text.stdout + text.stderr).toBe(1);
        expect(text.stdout).not.toContain("The trace is fresh");
        expect(text.stdout).toMatch(/^FINDING {2}\.grugops\/context\/taskA: .*\(trace-not-compared\)$/m);
      },
    );

    it.skipIf(CR02_SKIP !== null)(
      `${shape.name} at mode 000 without a layout marker: state-check warns trace-not-compared and never says fresh`,
      () => {
        const root = stateCleanRepo(false);
        const at = join(root, ...shape.rel.split("/"));
        chmodSync(at, 0o000);
        let text: { status: number | null; stdout: string; stderr: string };
        try {
          text = stateCheck(root);
        } finally {
          chmodSync(at, 0o755);
        }
        expect(text.status, text.stdout + text.stderr).toBe(0);
        expect(text.stdout).toMatch(/^WARN {5}\.grugops\/context\/taskA: .*\(trace-not-compared\)$/m);
        expect(text.stdout).not.toContain("The trace is fresh");
      },
    );
  }
});

// ── Plan 37-21 (READ-1): every reader arm, in both context roots (D-03) ─────────────────────────────────────
// The I/O rows are derived from the reader's own arms (NOTE_SKIP_ARMS minus TRACE_TRUST_SKIP_ARMS), each with
// one fixture builder in a Record keyed by arm, so a new I/O arm without a builder fails red here. The directory
// shape is a second not-a-regular-file builder. Each row renders a clean repository, plants the shape in a task
// of one context root, then runs the write mode, --check and state-check (with the marker): exit 2, exit 2 and a
// trace-not-compared finding naming the note, with the tree digest unchanged. The two trust arms are controls.

/** A planted shape: the note file name, a skip entry when the platform cannot make it, and its mode switch. */
type PlantedShape = {
  readonly file: string;
  readonly skip: SkipEntry | null;
  /** Makes the shape effective after the digest is taken (a mode-000 file cannot be digested). */
  readonly activate?: () => void;
  /** Undoes activate, in a finally, before the tree is digested again. */
  readonly deactivate?: () => void;
};
type ShapeBuilder = (notesDir: string, position: string) => PlantedShape;

const POSITION = "scripts/runnable-ref/trace-render.test.ts: a note in the plan 37-21 arm table";

/** One builder per I/O arm of the note reader. */
const IO_ARM_BUILDERS: Record<string, ShapeBuilder> = {
  unopenable: (notesDir, position) => {
    const at = join(notesDir, "u.md");
    writeFileSync(at, noteText("u", ["ABC-7"]));
    const skip = hostCapabilityOrSkip("chmod 000 enforcement", position);
    return { file: "u.md", skip, activate: () => chmodSync(at, 0o000), deactivate: () => chmodSync(at, 0o644) };
  },
  "not-a-regular-file": (notesDir, position) => ({
    file: "x.md",
    skip: stageShapeOrSkip("FIFO", join(notesDir, "x.md"), position),
  }),
  "above-ceiling": (notesDir) => {
    const at = join(notesDir, "big.md");
    writeFileSync(at, "");
    truncateSync(at, ctxio.NOTE_FILE_MAX_BYTES + 1);
    expect(lstatSync(at).size, "PREMISE: the file is one byte over the note ceiling").toBe(ctxio.NOTE_FILE_MAX_BYTES + 1);
    return { file: "big.md", skip: null };
  },
  vanished: (notesDir, position) => ({
    file: "z.md",
    skip: stageSymlinkOrSkip(join(notesDir, "nowhere.md"), join(notesDir, "z.md"), "dangling symlink", position),
  }),
};

/** Second builders for an arm, beside its Record entry: a directory named like a note is not a regular file. */
const EXTRA_ARM_BUILDERS: readonly { readonly arm: string; readonly build: ShapeBuilder }[] = [
  {
    arm: "not-a-regular-file",
    build: (notesDir, position) => ({ file: "y.md", skip: stageShapeOrSkip("directory", join(notesDir, "y.md"), position) }),
  },
];

const IO_ARMS = ctxio.NOTE_SKIP_ARMS.filter((arm) => !TRACE_TRUST_SKIP_ARMS.includes(arm));
const ARM_ROOTS = [CONTEXT_REL, CONTEXT_ARCHIVE_REL] as const;
const ARM_ROWS = ARM_ROOTS.flatMap((rootRel) => [
  ...IO_ARMS.map((arm) => ({ rootRel, arm, build: IO_ARM_BUILDERS[arm] as ShapeBuilder | undefined })),
  ...EXTRA_ARM_BUILDERS.map((b) => ({ rootRel, arm: b.arm, build: b.build as ShapeBuilder | undefined })),
]);
let ioRowsRun = 0;

/** A clean, rendered, marked repository holding a sealed ABC-9 note in `<rootRel>/taskZ/notes/`. */
function armRepo(rootRel: string): { root: string; notesDir: string } {
  const root = stateCleanRepo(true);
  plant(root, rootRel, "taskZ", "n9", noteText("n9", ["ABC-9"]));
  const r = run(root);
  expect(r.status, r.stdout + r.stderr).toBe(0);
  const premise = stateCheckTrace(root);
  expect(premise.status, `PREMISE: the rendered repository is clean: ${premise.raw}`).toBe(0);
  expect(premise.trace).toEqual({ compared: true, findings: [] });
  return { root, notesDir: join(root, ...rootRel.split("/"), "taskZ", "notes") };
}

describe("READ-1: every I/O arm of the note reader stops the render and the compare by name, in both context roots", () => {
  it("the I/O arms are the four the brief names, and every one has a builder", () => {
    expect([...IO_ARMS].sort()).toEqual(["above-ceiling", "not-a-regular-file", "unopenable", "vanished"]);
    for (const arm of IO_ARMS) expect(IO_ARM_BUILDERS[arm], `no fixture builder for the I/O arm ${arm}`).toBeDefined();
  });

  for (const row of ARM_ROWS) {
    it(`${row.rootRel}: a note under the ${row.arm} arm makes write exit 2 with the digest unchanged, --check exit 2, state-check trace-not-compared`, (ctx) => {
      ioRowsRun += 1;
      expect(row.build, `no fixture builder for the I/O arm ${row.arm}`).toBeDefined();
      const { root, notesDir } = armRepo(row.rootRel);
      const shape = (row.build as ShapeBuilder)(notesDir, `${POSITION} (${row.arm}, ${row.rootRel})`);
      if (shape.skip !== null) {
        ctx.skip(`${w50Id(shape.skip)}: ${skipLine(shape.skip, "the other I/O arm rows of this table (the same read-failure rule)")}`);
      }
      const before = treeDigest(root);
      const indexBefore = readFileSync(join(root, TRACEABILITY_REL), "utf8");
      let write: { status: number | null; stdout: string; stderr: string };
      let check: { status: number | null; stdout: string; stderr: string };
      let json: { status: number | null; trace: TraceJson; raw: string };
      shape.activate?.();
      try {
        write = run(root);
        check = run(root, "--check");
        json = stateCheckTrace(root);
      } finally {
        shape.deactivate?.();
      }
      const named = `UNREADABLE NOTE ${row.rootRel}/taskZ/notes/${shape.file} (${row.arm}): `;
      expect(write.status, write.stdout + write.stderr).toBe(2);
      expect(write.stdout).toBe("");
      expect(write.stderr).toContain(named);
      expect(write.stderr).toContain("(0 task(s) and 1 note(s) could not be read)");
      expect(treeDigest(root)).toEqual(before);
      expect(readFileSync(join(root, TRACEABILITY_REL), "utf8")).toBe(indexBefore);
      expect(check.status, check.stdout + check.stderr).toBe(2);
      expect(check.stdout).toBe("");
      expect(check.stderr).toContain(named);
      expect(json.status, json.raw).toBe(1);
      expect(json.trace.compared).toBe(false);
      expect(json.trace.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([
        `trace-not-compared|${row.rootRel}/taskZ/notes/${shape.file}`,
      ]);
      expect(json.trace.findings[0]?.note).toContain(`(${row.arm}: `);
    });
  }

  it("the table ran (I/O arm count + 1) x 2 roots rows", () => {
    expect(ARM_ROWS).toHaveLength((IO_ARMS.length + EXTRA_ARM_BUILDERS.length) * ARM_ROOTS.length);
    expect(ARM_ROWS).toHaveLength(10);
    expect(ioRowsRun).toBe(10);
  });

  for (const rootRel of ARM_ROOTS) {
    for (const arm of TRACE_TRUST_SKIP_ARMS) {
      it(`CONTROL ${rootRel}: a note under the trust arm ${arm} still renders exit 0 with no trace file for its ticket`, () => {
        const { root, notesDir } = armRepo(rootRel);
        writeFileSync(join(notesDir, "t.md"), arm === "unsealed" ? noteText("t", ["ABC-8"], false) : "not a note at all\n");
        const write = run(root);
        expect(write.status, write.stdout + write.stderr).toBe(0);
        expect(write.stdout).toContain(`${arm} 1`);
        expect(existsSync(join(root, TRACE_DIR_REL, "ABC-8.md"))).toBe(false);
        expect(existsSync(join(root, TRACE_DIR_REL, "ABC-9.md"))).toBe(true);
        const check = run(root, "--check");
        expect(check.status, check.stdout + check.stderr).toBe(0);
        const json = stateCheckTrace(root);
        expect(json.status, json.raw).toBe(0);
        expect(json.trace).toEqual({ compared: true, findings: [] });
      });
    }
  }
});

// ── Plan 37-22 (D-17, WR-01, AUTH-1): the board grammar decides which refs are tickets ───────────────────────
// The trace once had its own ticket shape (any letters, either case, any length), so a lowercase ref became a
// ticket and a 300-letter ref became a file name the disk refused (ENAMETOOLONG) after other files were written.
// The board grammar (agent-factory/contracts/board.md, scripts/board-model.ts isTicketId) is the one answer now.

const WR01_LONG_REF = `${"A".repeat(300)}-1`;
const WR01_REFS = ["ABC-1", "CWE-79", "utf-8", "abc-1", WR01_LONG_REF, "#41"] as const;

describe("WR-01: a ref the board grammar refuses is never a ticket, so it never becomes a trace file name", () => {
  it("one sealed note with ABC-1, CWE-79, utf-8, abc-1, a 300-letter ref and #41 renders exactly ABC-1.md and CWE-79.md; --check and state-check are clean", () => {
    const root = repo();
    plantFile(root, BOARD_REL, "# Board\n\n## Ready (WIP unlimited)\n\n## Done (WIP unlimited)\n");
    plantFile(root, NFR_CATALOG_REL, "# NFR catalog\n");
    plantFile(root, PROGRESS_REL, "# Progress\n");
    plantFile(root, LAYOUT_MARKER_REL, LAYOUT_MARKER_CONTENT);
    plant(root, CONTEXT_REL, "taskA", "n1", noteText("n1", WR01_REFS));
    const write = run(root);
    expect(write.status, write.stdout + write.stderr).toBe(0);
    expect(write.stderr).toBe("");
    expect(write.stderr).not.toContain("ENAMETOOLONG");
    const owned = readdirSync(join(root, TRACE_DIR_REL)).filter((n) => !n.startsWith(".")).sort();
    expect(owned).toEqual(["ABC-1.md", "CWE-79.md"]);
    const ticketLines = readFileSync(join(root, TRACEABILITY_REL), "utf8")
      .split("\n")
      .filter((l) => l.startsWith("| ") && l.includes("]("));
    expect(ticketLines).toEqual([
      "| ABC-1 | [ABC-1](traceability/ABC-1.md) |",
      "| CWE-79 | [CWE-79](traceability/CWE-79.md) |",
    ]);
    const check = run(root, "--check");
    expect(check.status, check.stdout + check.stderr).toBe(0);
    const json = stateCheckTrace(root);
    expect(json.status, json.raw).toBe(0);
    expect(json.trace).toEqual({ compared: true, findings: [] });
  });

  it("the board grammar's answers did not move: [ABC-1] is a ticket row, [abc-1] is unparsed, [EPIC-1] is an epic row", async () => {
    const board: typeof import("../board-model.js") = await import(
      pathToFileURL(join(import.meta.dirname, "..", "board-model.js")).href
    );
    const model = board.parseBoard("# Board\n\n## Ready (WIP unlimited)\n\n- [ABC-1] t\n- [abc-1] t\n- [EPIC-1] e\n");
    expect(model.columns.flatMap((c) => c.rows.map((r) => r.id))).toEqual(["ABC-1"]);
    expect(model.epicRows.map((r) => r.id)).toEqual(["EPIC-1"]);
    expect(model.unparsed).toHaveLength(1);
  });
});

// ── Plan 37-22 (D-17, WR-01): every planned trace file name is checked before the first write ────────────────
// No real repository can reach a refused name once the board grammar decides the tickets, so the runnable half
// is proven by the order of the committed trace-render.js's top-level statements, read as a syntax tree.

/** The calls that touch a path: inspect (lstat), write, create or remove. */
const PATH_EFFECT_CALLS = new Set(["lstatSync", "unlinkSync", "mkdirSync", "writeFileSync", "renameSync", "rmSync", "atomicWrite"]);

/** The called name of a call: `f(...)` or `x.f(...)`. */
function calledName(call: ts.CallExpression): string | null {
  if (ts.isIdentifier(call.expression)) return call.expression.text;
  if (ts.isPropertyAccessExpression(call.expression)) return call.expression.name.text;
  return null;
}

/** Every called name in a subtree, function declarations excluded (their bodies run only when called). */
function callsOutsideDeclarations(n: ts.Node, out: string[] = []): string[] {
  if (ts.isFunctionDeclaration(n)) return out;
  if (ts.isCallExpression(n)) {
    const name = calledName(n);
    if (name !== null) out.push(name);
  }
  ts.forEachChild(n, (c) => {
    callsOutsideDeclarations(c, out);
  });
  return out;
}

/** Every identifier read in a subtree. */
function identifiersIn(n: ts.Node, out: Set<string> = new Set()): Set<string> {
  if (ts.isIdentifier(n)) out.add(n.text);
  ts.forEachChild(n, (c) => {
    identifiersIn(c, out);
  });
  return out;
}

describe("WR-01 call order: trace-render checks every planned file name before the first path effect, in both modes", () => {
  it("census over the committed trace-render.js: one traceFileNameRefusals call, top level, outside any CHECK branch, before the first lstat or write, and a non-empty result reaches couldNotRun", () => {
    const text = readFileSync(RENDER_JS, "utf8");
    const lines = text.split("\n");
    const close = lines.indexOf(EMBED_CLOSE);
    expect(close, "PREMISE: the committed trace-render.js carries the region's close line").toBeGreaterThan(0);
    const hand = lines.slice(close + 1).join("\n");
    const source = ts.createSourceFile("trace-render.js", hand, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
    const statements = [...source.statements];

    // Exactly one call, anywhere in the hand-written part.
    const calls: ts.CallExpression[] = [];
    const findCalls = (n: ts.Node): void => {
      if (ts.isCallExpression(n) && calledName(n) === "traceFileNameRefusals") calls.push(n);
      ts.forEachChild(n, findCalls);
    };
    findCalls(source);
    expect(calls).toHaveLength(1);
    const call = calls[0] as ts.CallExpression;

    // Its enclosing top-level statement, and no branch on CHECK on the way up.
    let node: ts.Node = call;
    while (node.parent !== undefined && node.parent !== source) {
      if (ts.isIfStatement(node.parent)) {
        expect(identifiersIn(node.parent.expression).has("CHECK"), "the call sits inside a branch on CHECK").toBe(false);
      }
      node = node.parent;
    }
    const callIndex = statements.indexOf(node as ts.Statement);
    expect(callIndex).toBeGreaterThanOrEqual(0);
    expect(ts.isFunctionDeclaration(node)).toBe(false);

    // The call initializes a top-level const.
    expect(ts.isVariableStatement(node)).toBe(true);
    const decl = call.parent;
    expect(ts.isVariableDeclaration(decl) && decl.initializer === call).toBe(true);
    expect(((node as ts.VariableStatement).declarationList.flags & ts.NodeFlags.Const) !== 0).toBe(true);
    const constName = ((decl as ts.VariableDeclaration).name as ts.Identifier).text;

    // The first top-level statement that inspects, writes, creates or removes a path.
    const firstEffect = statements.findIndex((s) => callsOutsideDeclarations(s).some((c) => PATH_EFFECT_CALLS.has(c)));
    expect(firstEffect, "PREMISE: the hand-written part touches a path at top level").toBeGreaterThan(0);
    expect(callIndex, "traceFileNameRefusals runs after the first path effect").toBeLessThan(firstEffect);

    // A top-level if on that const, before the first effect, whose then-branch calls couldNotRun.
    const guardIndex = statements.findIndex(
      (s, i) => i > callIndex && ts.isIfStatement(s) && identifiersIn(s.expression).has(constName),
    );
    expect(guardIndex, `no top-level if reads ${constName}`).toBeGreaterThan(callIndex);
    expect(guardIndex).toBeLessThan(firstEffect);
    const guard = statements[guardIndex] as ts.IfStatement;
    expect(identifiersIn(guard.expression).has("CHECK")).toBe(false);
    expect(callsOutsideDeclarations(guard.thenStatement)).toContain("couldNotRun");
  });
});

// ── Plan 37-28 (D-18, CR-03, READ-1 round 2): a dangling notes link is a failed task, never a task with no notes ──
// Round 1 closed the error-code form of CR-01. A link whose target is gone raises no error at the place that
// decided absence (realpath ENOENT, and a stat with throwIfNoEntry false, both answered "absent"), so the task
// read as zero notes and the write mode removed its trace file with exit 0. Only an lstat ENOENT is absence now
// (scripts/context-io.ts entryPresence); a link whose target cannot be reached is a failed task by name.

const CR03_POSITION = "scripts/runnable-ref/trace-render.test.ts: the CR-03 dangling notes link (plan 37-28)";
const CONTEXT_ROOT_RELS = [CONTEXT_REL, CONTEXT_ARCHIVE_REL] as const;

/** A repository state-check finds clean apart from its notes: the board, the NFR catalog, the progress file, the marker. */
function stateBaseRepo(marker: boolean): string {
  const root = repo();
  plantFile(root, BOARD_REL, "# Board\n\n## Ready (WIP unlimited)\n\n## Done (WIP unlimited)\n");
  plantFile(root, NFR_CATALOG_REL, "# NFR catalog\n");
  plantFile(root, PROGRESS_REL, "# Progress\n");
  if (marker) plantFile(root, LAYOUT_MARKER_REL, LAYOUT_MARKER_CONTENT);
  return root;
}

/** The four runs of one CR sequence: the write mode, --check, state-check --json and state-check text. */
type SequenceRuns = {
  write: { status: number | null; stdout: string; stderr: string };
  check: { status: number | null; stdout: string; stderr: string };
  json: { status: number | null; trace: TraceJson; raw: string };
  text: { status: number | null; stdout: string; stderr: string };
};

/** Run the write mode, --check and state-check (JSON and text) on `root`, in that order. */
function sequenceRuns(root: string): SequenceRuns {
  return { write: run(root), check: run(root, "--check"), json: stateCheckTrace(root), text: stateCheck(root) };
}

/**
 * The outcome every refused task entry must have (D-18, 33.1 DC-2): the write mode exits 2 with an empty stdout,
 * names the task on stderr and changes no byte; --check exits 2; state-check with the marker exits 1 with exactly
 * one trace-not-compared finding naming the task and never says fresh.
 */
function expectRefusedTask(
  root: string,
  runs: SequenceRuns,
  taskRel: string,
  before: ReadonlyMap<string, string>,
  indexBefore: string,
): void {
  const { write, check, json, text } = runs;
  expect(write.status, write.stdout + write.stderr).toBe(2);
  expect(write.stdout).toBe("");
  expect(write.stderr).toContain(`UNREADABLE TASK ${taskRel}: `);
  expect(write.stderr).toContain("nothing was written or removed");
  expect(write.stderr).not.toMatch(V8_FRAME);
  expect(treeDigest(root)).toEqual(before);
  expect(readFileSync(join(root, TRACEABILITY_REL), "utf8")).toBe(indexBefore);
  expect(check.status, check.stdout + check.stderr).toBe(2);
  expect(check.stdout).toBe("");
  expect(check.stderr).toContain(`UNREADABLE TASK ${taskRel}: `);
  expect(json.status, json.raw).toBe(1);
  expect(json.trace.compared).toBe(false);
  expect(json.trace.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([`trace-not-compared|${taskRel}`]);
  expect(text.status, text.stdout + text.stderr).toBe(1);
  for (const out of [write.stdout, check.stdout, json.raw, text.stdout]) expect(out).not.toContain("The trace is fresh");
}

describe("CR-03: a dangling notes link is a failed task, never a task with no notes", () => {
  for (const rootRel of CONTEXT_ROOT_RELS) {
    it(`${rootRel}: render, rename the link's target, render again: exit 2 naming the task and the link, nothing removed, never fresh`, (ctx) => {
      const root = stateBaseRepo(true);
      const taskDir = join(root, ...rootRel.split("/"), "taskA");
      mkdirSync(join(taskDir, "real-notes"), { recursive: true });
      writeFileSync(join(taskDir, "real-notes", "n1.md"), noteText("n1", ["ABC-1", "src/a.ts"]));
      const skip = stageSymlinkOrSkip(
        join(taskDir, "real-notes"),
        join(taskDir, "notes"),
        "symlink to a directory inside the repository root",
        `${CR03_POSITION} (${rootRel})`,
      );
      if (skip !== null) {
        ctx.skip(`W50-T223: ${skipLine(skip, "the CR-01 rows of this file (the same failed-task rule)")}`);
      }
      const first = run(root);
      expect(first.status, `PREMISE: the linked notes render: ${first.stdout}${first.stderr}`).toBe(0);
      expect(existsSync(join(root, TRACE_DIR_REL, "ABC-1.md")), "PREMISE: ABC-1.md was rendered").toBe(true);
      const premise = stateCheckTrace(root);
      expect(premise.status, `PREMISE: the rendered repository is clean: ${premise.raw}`).toBe(0);
      expect(premise.trace).toEqual({ compared: true, findings: [] });
      renameSync(join(taskDir, "real-notes"), join(taskDir, "moved-notes"));
      expect(lstatSync(join(taskDir, "notes")).isSymbolicLink(), "PREMISE: notes is still a link").toBe(true);
      expect(existsSync(join(taskDir, "notes")), "PREMISE: the link dangles").toBe(false);
      const before = treeDigest(root);
      const indexBefore = readFileSync(join(root, TRACEABILITY_REL), "utf8");
      expect(indexBefore).toContain("| ABC-1 | [ABC-1](traceability/ABC-1.md) |\n");
      const runs = sequenceRuns(root);
      expectRefusedTask(root, runs, `${rootRel}/taskA`, before, indexBefore);
      expect(runs.write.stderr).toContain("symbolic link");
      expect(runs.json.trace.findings[0]?.note).toContain("this task's notes could not be read");
      expect(runs.text.stdout).toMatch(new RegExp(`^FINDING {2}${rootRel.replace(/[.]/g, "\\.")}/taskA: .*\\(trace-not-compared\\)$`, "m"));
      // Without the D-14 marker, state-check warns and still never says fresh.
      rmSync(join(root, ...LAYOUT_MARKER_REL.split("/")));
      const warn = stateCheck(root);
      expect(warn.status, warn.stdout + warn.stderr).toBe(0);
      expect(warn.stdout).toMatch(new RegExp(`^WARN {5}${rootRel.replace(/[.]/g, "\\.")}/taskA: .*\\(trace-not-compared\\)$`, "m"));
      expect(warn.stdout).not.toContain("The trace is fresh");
      expect(treeDigest(root).get(`${TRACE_DIR_REL}/ABC-1.md`)).toBe(before.get(`${TRACE_DIR_REL}/ABC-1.md`));
    });
  }
});

// ── Plan 37-28 (D-18, CR-04, READ-1 round 2): every context-root entry is a task, a keeper, or a failed task ──
// The listing kept only Dirent directories, so a task directory replaced by a symbolic link was dropped with no
// count and no name, and the write mode removed its tickets' trace files with exit 0 (CR-04). Both runnables now
// list with the generated listContextTasks (every entry but keepers) and read with the generated readTaskNoteRefs,
// which refuses a symbolic link of any kind, a regular file, a FIFO and a vanished entry by name.

const CR04_POSITION = "scripts/runnable-ref/trace-render.test.ts: a context-root entry (plan 37-28, CR-04)";

/** A marked repository with one sealed note naming ABC-1 in `<rootRel>/taskA`, rendered, and state-check clean. */
function renderedTaskRepo(rootRel: string): { root: string; rootDir: string } {
  const root = stateBaseRepo(true);
  plant(root, rootRel, "taskA", "n1", noteText("n1", ["ABC-1", "src/a.ts"]));
  const first = run(root);
  expect(first.status, `PREMISE: the repository renders: ${first.stdout}${first.stderr}`).toBe(0);
  expect(existsSync(join(root, TRACE_DIR_REL, "ABC-1.md")), "PREMISE: ABC-1.md was rendered").toBe(true);
  const premise = stateCheckTrace(root);
  expect(premise.status, `PREMISE: the rendered repository is clean: ${premise.raw}`).toBe(0);
  expect(premise.trace).toEqual({ compared: true, findings: [] });
  return { root, rootDir: join(root, ...rootRel.split("/")) };
}

/** A shape planted at a task position: the entry's name, the words its refusal names, and its staging. */
type TaskShape = {
  readonly label: string;
  readonly name: string;
  readonly reason: string;
  readonly stage: (root: string, at: string, position: string) => SkipEntry | null;
};

/** Every non-directory shape a context-root entry can take (D-18, brief §1.1 non-error shapes). */
const TASK_SHAPES: readonly TaskShape[] = [
  {
    label: "a symbolic link to a regular file",
    name: "taskL",
    reason: "symbolic link",
    stage: (root, at, position) => {
      writeFileSync(join(root, "a-regular-file.txt"), "x\n");
      return stageSymlinkOrSkip(join(root, "a-regular-file.txt"), at, "symlink to a regular file", position);
    },
  },
  {
    label: "a dangling symbolic link",
    name: "taskD",
    reason: "symbolic link",
    stage: (root, at, position) => stageSymlinkOrSkip(join(root, "no-such-target"), at, "dangling symlink", position),
  },
  {
    label: "a regular file whose name does not begin with a dot",
    name: "taskB",
    reason: "not a directory",
    stage: (_root, at) => {
      writeFileSync(at, "not a task\n");
      return null;
    },
  },
  {
    label: "a FIFO",
    name: "taskC",
    reason: "not a directory",
    stage: (_root, at, position) => stageShapeOrSkip("FIFO", at, position),
  },
  {
    label: "a symbolic link named .gitkeep",
    name: ".gitkeep",
    reason: "symbolic link",
    stage: (root, at, position) => {
      writeFileSync(join(root, "a-keeper-target.txt"), "");
      return stageSymlinkOrSkip(join(root, "a-keeper-target.txt"), at, "symlink to a regular file", position);
    },
  },
];
let taskShapeRowsRun = 0;

describe("CR-04: a context-root entry that is not a task directory is a failed task, never dropped", () => {
  for (const rootRel of CONTEXT_ROOT_RELS) {
    it(`${rootRel}: taskA replaced by a link to an in-root directory holding the same note: exit 2 naming the link, nothing removed, never fresh`, (ctx) => {
      const { root, rootDir } = renderedTaskRepo(rootRel);
      renameSync(join(rootDir, "taskA"), join(root, "moved-task"));
      const skip = stageSymlinkOrSkip(
        join(root, "moved-task"),
        join(rootDir, "taskA"),
        "symlink to a directory inside the repository root",
        `${CR04_POSITION} (${rootRel})`,
      );
      if (skip !== null) {
        ctx.skip(`W50-T223: ${skipLine(skip, "the task-position rows of this describe")}`);
      }
      expect(lstatSync(join(rootDir, "taskA")).isSymbolicLink(), "PREMISE: taskA is a link").toBe(true);
      expect(lstatSync(join(rootDir, "taskA", "notes", "n1.md")).isFile(), "PREMISE: the link reaches the same note").toBe(true);
      const before = treeDigest(root);
      const indexBefore = readFileSync(join(root, TRACEABILITY_REL), "utf8");
      const runs = sequenceRuns(root);
      expectRefusedTask(root, runs, `${rootRel}/taskA`, before, indexBefore);
      expect(runs.write.stderr).toContain("symbolic link, and a symbolic link is never read as a task");
      expect(runs.json.trace.findings[0]?.note).toContain("symbolic link");
      rmSync(join(root, ...LAYOUT_MARKER_REL.split("/")));
      const warn = stateCheck(root);
      expect(warn.status, warn.stdout + warn.stderr).toBe(0);
      expect(warn.stdout).toMatch(new RegExp(`^WARN {5}${rootRel.replace(/[.]/g, "\\.")}/taskA: .*\\(trace-not-compared\\)$`, "m"));
      expect(warn.stdout).not.toContain("The trace is fresh");
    });

    for (const shape of TASK_SHAPES) {
      it(`${rootRel}: ${shape.label} beside a rendered taskA is a failed task named on stderr and in trace-not-compared`, (ctx) => {
        taskShapeRowsRun += 1;
        const { root, rootDir } = renderedTaskRepo(rootRel);
        const skip = shape.stage(root, join(rootDir, shape.name), `${CR04_POSITION} (${shape.label}, ${rootRel})`);
        if (skip !== null) {
          ctx.skip(`${w50Id(skip)}: ${skipLine(skip, "the other task-position rows of this describe (the same failed-task rule)")}`);
        }
        const before = treeDigest(root);
        const indexBefore = readFileSync(join(root, TRACEABILITY_REL), "utf8");
        const runs = sequenceRuns(root);
        expectRefusedTask(root, runs, `${rootRel}/${shape.name}`, before, indexBefore);
        expect(runs.write.stderr).toContain(shape.reason);
        expect(runs.json.trace.findings[0]?.note).toContain(shape.reason);
      });
    }

    it(`CONTROL ${rootRel}: a regular .gitkeep and .DS_Store beside taskA are keepers: byte-identical trace, 1 task, fresh`, () => {
      const { root, rootDir } = renderedTaskRepo(rootRel);
      const without = snapshot(root);
      writeFileSync(join(rootDir, ".gitkeep"), "");
      writeFileSync(join(rootDir, ".DS_Store"), "Bud1 metadata\n");
      const write = run(root);
      expect(write.status, write.stdout + write.stderr).toBe(0);
      expect(write.stdout).toContain("Rendered the trace: 1 task(s) and 1 note(s) read;");
      expect(write.stdout).toContain("unreadable tasks 0; 0 file(s) written, 0 file(s) removed.");
      expect(snapshot(root)).toEqual(without);
      const check = run(root, "--check");
      expect(check.status, check.stdout + check.stderr).toBe(0);
      expect(check.stdout).toContain("The trace is fresh: 1 task(s)");
      const json = stateCheckTrace(root);
      expect(json.status, json.raw).toBe(0);
      expect(json.trace).toEqual({ compared: true, findings: [] });
      const text = stateCheck(root);
      expect(text.status, text.stdout + text.stderr).toBe(0);
      expect(text.stdout).toContain("The trace is fresh: 1 task(s)");
    });

    it(`CONTROL ${rootRel}: a directory .hidden-task holding a sealed note naming ABC-2 is a task, and ABC-2.md is rendered`, () => {
      const { root } = renderedTaskRepo(rootRel);
      plant(root, rootRel, ".hidden-task", "n2", noteText("n2", ["ABC-2"]));
      const write = run(root);
      expect(write.status, write.stdout + write.stderr).toBe(0);
      expect(write.stdout).toContain("Rendered the trace: 2 task(s) and 2 note(s) read;");
      expect(existsSync(join(root, TRACE_DIR_REL, "ABC-2.md"))).toBe(true);
      expect(stateCheckTrace(root).trace).toEqual({ compared: true, findings: [] });
    });
  }

  it("the task-position table ran every shape in both roots", () => {
    expect(TASK_SHAPES).toHaveLength(5);
    expect(taskShapeRowsRun).toBe(TASK_SHAPES.length * CONTEXT_ROOT_RELS.length);
  });
});

/** The hand-written part of a committed runnable .ts (after EMBED_CLOSE), as a syntax tree. */
function handWritten(rel: string): ts.SourceFile {
  const lines = readFileSync(join(import.meta.dirname, rel), "utf8").split("\n");
  const close = lines.indexOf(EMBED_CLOSE);
  expect(close, `PREMISE: ${rel} carries the region's close line`).toBeGreaterThan(0);
  return ts.createSourceFile(rel, lines.slice(close + 1).join("\n"), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
}

/** Every call expression in a subtree. */
function callsIn(n: ts.Node, out: ts.CallExpression[] = []): ts.CallExpression[] {
  if (ts.isCallExpression(n)) out.push(n);
  ts.forEachChild(n, (c) => {
    callsIn(c, out);
  });
  return out;
}

/** The function bodies named `name`: a function declaration, or a const initialized with an arrow or a function. */
function functionsNamed(source: ts.SourceFile, name: string): ts.Node[] {
  const out: ts.Node[] = [];
  const visit = (n: ts.Node): void => {
    if (ts.isFunctionDeclaration(n) && n.name?.text === name) out.push(n);
    if (
      ts.isVariableDeclaration(n) &&
      ts.isIdentifier(n.name) &&
      n.name.text === name &&
      n.initializer !== undefined &&
      (ts.isArrowFunction(n.initializer) || ts.isFunctionExpression(n.initializer))
    ) {
      out.push(n.initializer);
    }
    ts.forEachChild(n, visit);
  };
  visit(source);
  return out;
}

/** The hand-written task read and listing of each runnable. */
const CENSUS_WRAPPERS: Record<string, readonly string[]> = {
  "trace-render.ts": ["readTask", "listTasks"],
  "state-check.ts": ["readTraceTask", "listTasks"],
};

describe("CR-04 census: no hand-written part of either runnable decides whether a task or its notes are present", () => {
  for (const [rel, wrappers] of Object.entries(CENSUS_WRAPPERS)) {
    it(`${rel}: readTaskNoteRefs and listContextTasks are each called once, the wrappers make no node:fs call, and nothing passes withFileTypes`, () => {
      const source = handWritten(rel);
      const calls = callsIn(source);
      expect(calls.filter((c) => calledName(c) === "readTaskNoteRefs"), "readTaskNoteRefs calls").toHaveLength(1);
      expect(calls.filter((c) => calledName(c) === "listContextTasks"), "listContextTasks calls").toHaveLength(1);
      for (const wrapper of wrappers) {
        const bodies = functionsNamed(source, wrapper);
        expect(bodies, `PREMISE: ${rel} has one hand-written ${wrapper}`).toHaveLength(1);
        const fsCalls = callsIn(bodies[0] as ts.Node).filter(
          (c) =>
            ts.isPropertyAccessExpression(c.expression) &&
            ts.isIdentifier(c.expression.expression) &&
            c.expression.expression.text === "nodeFs",
        );
        expect(fsCalls.map((c) => c.getText(source)), `${rel} ${wrapper} makes a node:fs call of its own`).toEqual([]);
      }
      const withFileTypes = calls.filter((c) =>
        c.arguments.some(
          (a) =>
            ts.isObjectLiteralExpression(a) &&
            a.properties.some((p) => p.name !== undefined && ts.isIdentifier(p.name) && p.name.text === "withFileTypes"),
        ),
      );
      expect(withFileTypes.map((c) => c.getText(source)), `${rel} passes withFileTypes`).toEqual([]);
    });
  }
});

// ── Plan 37-29 (D-18, IN-10, READ-1 round 2): a dangling context root or ancestor is never an absent root ──
// Before this plan the renderer lstat'ed only the last component of a context root, so a dangling `.grugops`
// (or `.grugops/archive`) link read as "no context root" and the write mode removed every trace file with exit 0,
// and state-check's `locate` read any dangling link as absent (IN-10: two answers to "is this root present").
// Both now ask the generated entryPresence: only an lstat ENOENT is absence, and a link on the path whose target
// cannot be reached is refused by name.

const IN10_POSITION = "scripts/runnable-ref/trace-render.test.ts: IN-10, a dangling context root or ancestor (plan 37-29)";

/** Each dangling position, the context root its note sits in, and the context root both runnables refuse. */
const IN10_ROWS = [
  { link: CONTEXT_REL, noteRoot: CONTEXT_REL, refused: CONTEXT_REL },
  { link: CONTEXT_ARCHIVE_REL, noteRoot: CONTEXT_ARCHIVE_REL, refused: CONTEXT_ARCHIVE_REL },
  { link: GRUGOPS_DIR_REL, noteRoot: CONTEXT_REL, refused: CONTEXT_REL },
  { link: GRUGOPS_ARCHIVE_REL, noteRoot: CONTEXT_ARCHIVE_REL, refused: CONTEXT_ARCHIVE_REL },
] as const;


/** `rel` as a regular-expression literal. */
function reLiteral(rel: string): string {
  return rel.replace(/[.]/g, "\\.");
}

// Plan 37-33 (D-20, CR-05): the rows are rewritten, not deleted. They expected the round-2 reason (a symbolic link
// whose target cannot be reached); a link at a root-chain position is now refused from its lstat with the root-chain
// reason naming the link, whatever its target. The live-link CONTROL expected an in-root link at the archive context
// root to be followed (render 0, fresh); under D-20 it is the same refusal.
describe("IN-10: a dangling context root or ancestor is never an absent root", () => {
  for (const row of IN10_ROWS) {
    it(`${row.link} made a dangling link after a render: write and --check exit 2 naming ${row.refused}, nothing removed; state-check trace-not-compared, never fresh`, (ctx) => {
      const root = stateBaseRepo(true);
      plant(root, row.noteRoot, "taskA", "n1", noteText("n1", ["ABC-1", "src/a.ts"]));
      const first = run(root);
      expect(first.status, `PREMISE: the note renders: ${first.stdout}${first.stderr}`).toBe(0);
      expect(existsSync(join(root, TRACE_DIR_REL, "ABC-1.md")), "PREMISE: ABC-1.md was rendered").toBe(true);
      const premise = stateCheckTrace(root);
      expect(premise.status, `PREMISE: the rendered repository is clean: ${premise.raw}`).toBe(0);
      expect(premise.trace).toEqual({ compared: true, findings: [] });
      const at = join(root, ...row.link.split("/"));
      renameSync(at, join(root, "moved-away"));
      const skip = stageSymlinkOrSkip(
        join(root, "gone"),
        at,
        "dangling symlink (its target does not exist)",
        `${IN10_POSITION} (${row.link})`,
      );
      if (skip !== null) {
        ctx.skip(`W50-T223: ${skipLine(skip, "the CR-03 rows of this file (the same absence owner)")}`);
      }
      expect(lstatSync(at).isSymbolicLink(), "PREMISE: the position is a link").toBe(true);
      expect(existsSync(at), "PREMISE: the link dangles").toBe(false);
      const before = treeDigest(root);
      const indexBefore = readFileSync(join(root, TRACEABILITY_REL), "utf8");
      const { write, check, json, text } = sequenceRuns(root);
      const all = `write ${write.status}\n${write.stdout}${write.stderr}\ncheck ${check.status}\n${check.stdout}${check.stderr}`;
      expect(write.status, all).toBe(2);
      expect(write.stdout, all).toBe("");
      expect(write.stderr, all).toContain(`the context root ${row.refused} `);
      expect(write.stderr, all).toContain(`${row.link} ${ctxio.ROOT_CHAIN_LINK_REFUSAL}`);
      expect(write.stderr, all).not.toMatch(V8_FRAME);
      expect(treeDigest(root), "nothing was written, changed or removed").toEqual(before);
      expect(readFileSync(join(root, TRACEABILITY_REL), "utf8")).toBe(indexBefore);
      expect(check.status, all).toBe(2);
      expect(check.stdout, all).toBe("");
      expect(check.stderr, all).toContain(`the context root ${row.refused} `);
      expect(json.status, json.raw).toBe(1);
      expect(json.trace.compared, json.raw).toBe(false);
      expect(json.trace.findings.map((f) => `${f.key}|${f.rel}`), json.raw).toEqual([`trace-not-compared|${row.refused}`]);
      expect(json.trace.findings[0]?.note, json.raw).toContain(`${row.link} ${ctxio.ROOT_CHAIN_LINK_REFUSAL}`);
      // The two runnables agree: the renderer refuses exactly when state-check does not compare.
      expect(write.status === 2, "trace-render refuses exactly when state-check does not compare").toBe(!json.trace.compared);
      expect(text.status, text.stdout + text.stderr).toBe(1);
      expect(text.stdout).toMatch(new RegExp(`^FINDING {2}${reLiteral(row.refused)}: .*\\(trace-not-compared\\)$`, "m"));
      for (const out of [write.stdout, check.stdout, json.raw, text.stdout]) expect(out).not.toContain("The trace is fresh");
      // Without the D-14 marker, state-check warns and still never says fresh.
      rmSync(join(root, ...LAYOUT_MARKER_REL.split("/")));
      const warn = stateCheck(root);
      expect(warn.status, warn.stdout + warn.stderr).toBe(0);
      expect(warn.stdout).toMatch(new RegExp(`^WARN {5}${reLiteral(row.refused)}: .*\\(trace-not-compared\\)$`, "m"));
      expect(warn.stdout).not.toContain("The trace is fresh");
    });
  }

  it(`${CONTEXT_ARCHIVE_REL}: a live link to a directory inside the root is refused like a dangling one (D-20): write and --check exit 2, nothing written; state-check trace-not-compared, never fresh`, (ctx) => {
    const root = stateBaseRepo(true);
    plant(root, "archive-context-real", "taskA", "n1", noteText("n1", ["ABC-1", "src/a.ts"]));
    mkdirSync(join(root, ...GRUGOPS_ARCHIVE_REL.split("/")), { recursive: true });
    const skip = stageSymlinkOrSkip(
      join(root, "archive-context-real"),
      join(root, ...CONTEXT_ARCHIVE_REL.split("/")),
      "symlink to a directory inside the repository root",
      `${IN10_POSITION} (the live in-root link, plan 37-33)`,
    );
    if (skip !== null) {
      ctx.skip(`W50-T223: ${skipLine(skip, "the dangling rows of this describe")}`);
    }
    const before = treeDigest(root);
    const { write, check, json, text } = sequenceRuns(root);
    const all = `write ${write.status}\n${write.stdout}${write.stderr}\ncheck ${check.status}\n${check.stdout}${check.stderr}`;
    expect(write.status, all).toBe(2);
    expect(write.stdout, all).toBe("");
    expect(write.stderr, all).toContain(`the context root ${CONTEXT_ARCHIVE_REL} cannot be used: ${CONTEXT_ARCHIVE_REL} ${ctxio.ROOT_CHAIN_LINK_REFUSAL}`);
    expect(treeDigest(root), "nothing was written, changed or removed").toEqual(before);
    expect(existsSync(join(root, TRACE_DIR_REL, "ABC-1.md")), "the note behind the link was not rendered").toBe(false);
    expect(check.status, all).toBe(2);
    expect(check.stdout, all).toBe("");
    expect(json.status, json.raw).toBe(1);
    expect(json.trace.compared, json.raw).toBe(false);
    expect(json.trace.findings.map((f) => `${f.key}|${f.rel}`), json.raw).toEqual([`trace-not-compared|${CONTEXT_ARCHIVE_REL}`]);
    expect(json.trace.findings[0]?.note, json.raw).toContain(ctxio.ROOT_CHAIN_LINK_REFUSAL);
    expect(write.status === 2, "trace-render refuses exactly when state-check does not compare").toBe(!json.trace.compared);
    expect(text.status, text.stdout + text.stderr).toBe(1);
    for (const out of [write.stdout, check.stdout, json.raw, text.stdout]) expect(out).not.toContain("The trace is fresh");
  });
});

// ── Plan 37-33 (D-19, D-20, CR-05, READ-1 round 3): a context root beneath a symbolic link is refused ──────────
// Round 2's absence owner answered "absent" for a path beneath a followed link that leaves the root, and the callers
// asked where a path resolved only when it was present, so a context root missing beneath such a link read as "no
// tasks" and the write mode removed its tickets' trace files with exit 0 (37-REVIEW.md CR-05, 37-VERIFICATION.md gap
// truth 10). D-20 stops asking where a link leads: below the real repository root, no component of the path to a
// context root, the state directory or the trace directory may be a symbolic link, whatever it points to and whether
// or not it resolves. The generated rootChainPresence decides this by lstat in both runnables.

const CR05_POSITION = "scripts/runnable-ref/trace-render.test.ts: CR-05, a symbolic link on a context root's path (plan 37-33)";

/** The reason a link on the root chain carries: the owner's exported phrase (scripts/context-io.ts, plan 37-33). */
const ROOT_CHAIN_LINK_REFUSAL: string = ctxio.ROOT_CHAIN_LINK_REFUSAL;

/** The two CR-05 sequences: where the link is planted, the notes rendered before it, and the root both refuse. */
const CR05_SEQUENCES = [
  {
    name: "CR-05b",
    link: GRUGOPS_DIR_REL,
    notes: [{ rootRel: CONTEXT_REL, task: "taskA", id: "ABC-1" }],
    refused: CONTEXT_REL,
    kept: ["ABC-1"],
  },
  {
    name: "CR-05a",
    link: GRUGOPS_ARCHIVE_REL,
    notes: [
      { rootRel: CONTEXT_REL, task: "taskA", id: "ABC-1" },
      { rootRel: CONTEXT_ARCHIVE_REL, task: "taskB", id: "ABC-2" },
    ],
    refused: CONTEXT_ARCHIVE_REL,
    kept: ["ABC-1", "ABC-2"],
  },
] as const;

/**
 * The four link targets D-20 gives one answer for: an empty directory outside the root, an outside directory holding
 * the moved content, an in-root directory holding it, and nothing (a dangling link). `stage` moves what sits at `at`
 * and returns the link target; every outside directory is a sibling scratch directory, never under the root.
 */
const CR05_TARGETS: readonly { readonly label: string; readonly shape: string; readonly stage: (root: string, at: string) => string }[] = [
  {
    label: "an empty directory outside the root",
    shape: "symlink to a directory outside the repository root",
    stage: (_root, at) => {
      renameSync(at, join(mkTmp("grugops-cr05-moved-"), "moved"));
      return mkTmp("grugops-cr05-empty-outside-");
    },
  },
  {
    label: "an outside directory holding the moved content",
    shape: "symlink to a directory outside the repository root",
    stage: (_root, at) => {
      const target = join(mkTmp("grugops-cr05-outside-"), "moved");
      renameSync(at, target);
      return target;
    },
  },
  {
    label: "an in-root directory holding the moved content",
    shape: "symlink to a directory inside the repository root",
    stage: (root, at) => {
      const target = join(root, "cr05-moved-in-root");
      renameSync(at, target);
      return target;
    },
  },
  {
    label: "nothing (a dangling link)",
    shape: "dangling symlink (its target does not exist)",
    stage: (root, at) => {
      renameSync(at, join(mkTmp("grugops-cr05-moved-"), "moved"));
      return join(root, "cr05-no-such-target");
    },
  },
];

describe("CR-05: a context root beneath a symbolic link below the repository root is refused, never an absent root", () => {
  for (const seq of CR05_SEQUENCES) {
    for (const target of CR05_TARGETS) {
      it(`${seq.name}: ${seq.link} made a link to ${target.label} after a render: exit 2 naming ${seq.refused}, every trace file kept; state-check trace-not-compared, never fresh`, (ctx) => {
        const root = stateBaseRepo(true);
        for (const n of seq.notes) plant(root, n.rootRel, n.task, "n1", noteText("n1", [n.id, "src/a.ts"]));
        const first = run(root);
        expect(first.status, `PREMISE: the notes render: ${first.stdout}${first.stderr}`).toBe(0);
        for (const id of seq.kept) expect(existsSync(join(root, TRACE_DIR_REL, `${id}.md`)), `PREMISE: ${id}.md was rendered`).toBe(true);
        const premise = stateCheckTrace(root);
        expect(premise.status, `PREMISE: the rendered repository is clean: ${premise.raw}`).toBe(0);
        expect(premise.trace).toEqual({ compared: true, findings: [] });
        const at = join(root, ...seq.link.split("/"));
        const linkTarget = target.stage(root, at);
        const skip = stageSymlinkOrSkip(linkTarget, at, target.shape, `${CR05_POSITION} (${seq.name}, ${target.label})`);
        if (skip !== null) {
          ctx.skip(`W50-T223: ${skipLine(skip, "the IN-10 rows of this file (the same root-chain owner)")}`);
        }
        expect(lstatSync(at).isSymbolicLink(), "PREMISE: the position is a link").toBe(true);
        const before = treeDigest(root);
        const indexBefore = readFileSync(join(root, TRACEABILITY_REL), "utf8");
        for (const id of seq.kept) expect(indexBefore, `PREMISE: the index names ${id}`).toContain(`| ${id} | [${id}](traceability/${id}.md) |\n`);
        const { write, check, json, text } = sequenceRuns(root);
        const all =
          `write ${write.status}\n${write.stdout}${write.stderr}\ncheck ${check.status}\n${check.stdout}${check.stderr}\n` +
          `json ${json.status}\n${json.raw}\ntext ${text.status}\n${text.stdout}${text.stderr}`;
        expect(write.status, all).toBe(2);
        expect(write.stdout, all).toBe("");
        expect(write.stderr, all).toContain(`the context root ${seq.refused} `);
        expect(write.stderr, all).toContain(ROOT_CHAIN_LINK_REFUSAL);
        expect(write.stderr, all).not.toMatch(V8_FRAME);
        expect(treeDigest(root), `nothing was written, changed or removed\n${all}`).toEqual(before);
        expect(readFileSync(join(root, TRACEABILITY_REL), "utf8"), all).toBe(indexBefore);
        for (const id of seq.kept) expect(existsSync(join(root, TRACE_DIR_REL, `${id}.md`)), `${id}.md is kept\n${all}`).toBe(true);
        expect(check.status, all).toBe(2);
        expect(check.stdout, all).toBe("");
        expect(check.stderr, all).toContain(`the context root ${seq.refused} `);
        expect(check.stderr, all).toContain(ROOT_CHAIN_LINK_REFUSAL);
        expect(json.status, all).toBe(1);
        expect(json.trace.compared, all).toBe(false);
        expect(json.trace.findings.map((f) => `${f.key}|${f.rel}`), all).toEqual([`trace-not-compared|${seq.refused}`]);
        expect(json.trace.findings[0]?.note, all).toContain(ROOT_CHAIN_LINK_REFUSAL);
        expect(write.status === 2, "trace-render refuses exactly when state-check does not compare").toBe(!json.trace.compared);
        expect(text.status, all).toBe(1);
        expect(text.stdout, all).toMatch(new RegExp(`^FINDING {2}${reLiteral(seq.refused)}: .*\\(trace-not-compared\\)$`, "m"));
        for (const out of [write.stdout, write.stderr, check.stdout, check.stderr, json.raw, text.stdout]) {
          expect(out, all).not.toContain("The trace is fresh");
          expect(out, all).not.toContain("REMOVED");
          expect(out, all).not.toContain("trace-stale");
        }
        // Without the D-14 marker, state-check warns and still never says fresh.
        rmSync(join(root, ...LAYOUT_MARKER_REL.split("/")));
        const warn = stateCheck(root);
        const warnAll = `${warn.stdout}${warn.stderr}`;
        expect(warn.status, warnAll).toBe(0);
        expect(warn.stdout, warnAll).toMatch(new RegExp(`^WARN {5}${reLiteral(seq.refused)}: .*\\(trace-not-compared\\)$`, "m"));
        expect(warn.stdout, warnAll).not.toContain("The trace is fresh");
        expect(warn.stdout, warnAll).not.toContain("trace-stale");
        for (const id of seq.kept) {
          expect(treeDigest(root).get(`${TRACE_DIR_REL}/${id}.md`), `${id}.md is unchanged`).toBe(before.get(`${TRACE_DIR_REL}/${id}.md`));
        }
      });
    }
  }

  it("CONTROL: an absent archive context root with real ancestors and no link anywhere is still absence: render 0 removes ABC-2.md, state-check fresh", () => {
    const root = stateBaseRepo(true);
    plant(root, CONTEXT_REL, "taskA", "n1", noteText("n1", ["ABC-1", "src/a.ts"]));
    plant(root, CONTEXT_ARCHIVE_REL, "taskB", "n1", noteText("n1", ["ABC-2", "src/b.ts"]));
    const first = run(root);
    expect(first.status, `PREMISE: the notes render: ${first.stdout}${first.stderr}`).toBe(0);
    expect(existsSync(join(root, TRACE_DIR_REL, "ABC-2.md")), "PREMISE: ABC-2.md was rendered").toBe(true);
    rmSync(join(root, ...CONTEXT_ARCHIVE_REL.split("/")), { recursive: true });
    expect(lstatSync(join(root, ...GRUGOPS_ARCHIVE_REL.split("/"))).isDirectory(), "PREMISE: the parent is a real directory").toBe(true);
    const write = run(root);
    expect(write.status, write.stdout + write.stderr).toBe(0);
    expect(write.stdout).toContain("1 file(s) removed");
    expect(existsSync(join(root, TRACE_DIR_REL, "ABC-2.md")), "a complete read of an absent root removes ABC-2.md").toBe(false);
    expect(existsSync(join(root, TRACE_DIR_REL, "ABC-1.md")), "ABC-1.md is kept").toBe(true);
    const json = stateCheckTrace(root);
    expect(json.status, json.raw).toBe(0);
    expect(json.trace).toEqual({ compared: true, findings: [] });
    const text = stateCheck(root);
    expect(text.status, text.stdout + text.stderr).toBe(0);
    expect(text.stdout).toContain("TRACE    The trace is fresh: 1 task(s)");
  });
});

// ── Plan 37-29 (D-18, READ-1 round 2): a dangling link at a trace position is refused, never missing ─────────
// The pre-write check and the text reader ask the generated entryPresence: a link at a planned trace file or at
// the index is not a regular file, refused by name before any write, whatever its target.

const TRACE_POSITION_ROWS = [`${TRACE_DIR_REL}/ABC-1.md`, TRACEABILITY_REL] as const;

describe("READ-1 round 2: a dangling link at a planned trace file or at the index is refused by name", () => {
  for (const rel of TRACE_POSITION_ROWS) {
    it(`${rel} a dangling link after a render: write and --check exit 2 naming it, nothing written or removed`, (ctx) => {
      const root = stateBaseRepo(true);
      plant(root, CONTEXT_REL, "taskA", "n1", noteText("n1", ["ABC-1", "src/a.ts"]));
      const first = run(root);
      expect(first.status, `PREMISE: the note renders: ${first.stdout}${first.stderr}`).toBe(0);
      const at = join(root, ...rel.split("/"));
      rmSync(at);
      const skip = stageSymlinkOrSkip(join(root, "gone"), at, "dangling symlink (its target does not exist)", `${IN10_POSITION} (${rel})`);
      if (skip !== null) {
        ctx.skip(`W50-T223: ${skipLine(skip, "the FIFO rows of this file (the same not-a-regular-file refusal)")}`);
      }
      const before = treeDigest(root);
      const write = run(root);
      const check = run(root, "--check");
      const all = `write ${write.status}\n${write.stdout}${write.stderr}\ncheck ${check.status}\n${check.stdout}${check.stderr}`;
      expect(write.status, all).toBe(2);
      expect(write.stdout, all).toBe("");
      expect(write.stderr, all).toContain(rel);
      expect(write.stderr, all).not.toMatch(V8_FRAME);
      expect(treeDigest(root), "nothing was written, changed or removed").toEqual(before);
      expect(check.status, all).toBe(2);
      expect(check.stdout, all).toBe("");
      expect(check.stderr, all).toContain(rel);
    });
  }
});

// ── Plan 37-34 (D-19, D-20, CR-05, IN-13): the renderer's file positions on the root-chain owner ─────────────────
// Plan 37-33 put the context roots, the state directory and the trace directory on the generated rootChainPresence.
// This plan moves the planned trace files, the index and an extra trace file there too (leaf `entry`: a link at the
// last component is answered present with its lstat, so the existing not-a-regular-file refusal holds), and deletes
// the renderer's own root-prefix boundary test (37-REVIEW.md IN-13): relOfPath asks the generated isWithin.

const TRACER_REL = `${TRACE_DIR_REL}/ABC-1.md`;

describe("READ-1 round 2: the tracer row on the root-chain owner (plan 37-34, D-20)", () => {
  it(`${TRACER_REL} a dangling link after a render: write and --check exit 2, stdout empty, stderr names it with the owner's reason, nothing written or removed`, (ctx) => {
    const root = stateBaseRepo(true);
    plant(root, CONTEXT_REL, "taskA", "n1", noteText("n1", ["ABC-1", "src/a.ts"]));
    const first = run(root);
    expect(first.status, `PREMISE: the note renders: ${first.stdout}${first.stderr}`).toBe(0);
    const at = join(root, ...TRACER_REL.split("/"));
    rmSync(at);
    const skip = stageSymlinkOrSkip(join(root, "gone"), at, "dangling symlink (its target does not exist)", `${CR05_POSITION} (tracer, ${TRACER_REL})`);
    if (skip !== null) {
      ctx.skip(`W50-T223: ${skipLine(skip, "the FIFO rows of this file (the same not-a-regular-file refusal)")}`);
    }
    const before = treeDigest(root);
    const write = run(root);
    const check = run(root, "--check");
    const all = `write ${write.status}\n${write.stdout}${write.stderr}\ncheck ${check.status}\n${check.stdout}${check.stderr}`;
    console.log(`tracer row (plan 37-34):\n${all}`);
    const expected =
      `Error: ${TRACER_REL} cannot be inspected: it is a symbolic link whose target cannot be reached (ENOENT). ` +
      "The trace render did not run.\n";
    for (const r of [write, check]) {
      expect(r.status, all).toBe(2);
      expect(r.stdout, all).toBe("");
      expect(r.stderr, all).toBe(expected);
    }
    expect(treeDigest(root), "nothing was written, changed or removed").toEqual(before);
  });
});

describe("READ-1 round 2: a listed trace-directory name the state layout cannot hold is refused by name (plan 37-34)", () => {
  // relOfPath hands readText's repository-relative path to the root-chain owner, whose rootChainOf refuses a backslash
  // (the state-layout ENCODING rule). Before this case the throw reached the unexpected-throw backstop; now relOfPath
  // refuses it by name first, on the owner's own rule.
  // W50-T237: platform. On win32 a backslash is a path separator (path.win32), so no file name can hold one. Before
  // Phase 50 the case printed a line and returned on win32, a pass.
  it.skipIf(process.platform === "win32")("an extra generated trace file named `a\\b.md`: write and --check exit 2 naming it, never the unexpected-throw backstop, nothing written or removed", () => {
    const root = stateBaseRepo(true);
    plant(root, CONTEXT_REL, "taskA", "n1", noteText("n1", ["ABC-1", "src/a.ts"]));
    const first = run(root);
    expect(first.status, `PREMISE: the note renders: ${first.stdout}${first.stderr}`).toBe(0);
    const name = "a\\b.md";
    writeFileSync(join(root, TRACE_DIR_REL, name), readFileSync(join(root, TRACE_DIR_REL, "ABC-1.md"), "utf8"), "utf8");
    expect(readdirSync(join(root, TRACE_DIR_REL)), "PREMISE: the name holds a backslash").toContain(name);
    const before = treeDigest(root);
    const write = run(root);
    const check = run(root, "--check");
    const all = `write ${write.status}\n${write.stdout}${write.stderr}\ncheck ${check.status}\n${check.stdout}${check.stderr}`;
    for (const r of [write, check]) {
      expect(r.status, all).toBe(2);
      expect(r.stdout, all).toBe("");
      expect(r.stderr, all).toContain(`Error: ${TRACE_DIR_REL}/${name} cannot be used: `);
      expect(r.stderr, all).toContain("it holds a backslash");
      expect(r.stderr, all).not.toContain("stopped unexpectedly");
      expect(r.stderr, all).not.toMatch(V8_FRAME);
    }
    expect(treeDigest(root), "nothing was written, changed or removed").toEqual(before);
  });
});

describe("IN-13 census: trace-render keeps no hand-written boundary copy", () => {
  // Each clause is a soft expectation, so one run names every clause the source breaks.
  it("over the hand-written part of trace-render.ts (syntax tree): no insideRoot node, no entryPresence call, every rootChainPresence call passes root first, no startsWith call mentions root, relOfPath calls relBelowRoot", () => {
    const source = handWritten("trace-render.ts");
    const insideRootNodes: string[] = [];
    const visit = (n: ts.Node): void => {
      if (ts.isIdentifier(n) && n.text === "insideRoot") {
        const { line } = source.getLineAndCharacterOfPosition(n.getStart(source));
        insideRootNodes.push(`line ${line + 1}: ${n.parent.getText(source).slice(0, 80)}`);
      }
      ts.forEachChild(n, visit);
    };
    visit(source);
    expect.soft(insideRootNodes, "an identifier named insideRoot (a declaration, a call or any other reference)").toEqual([]);

    const calls = callsIn(source);
    expect.soft(calls.filter((c) => calledName(c) === "entryPresence").map((c) => c.getText(source)), "a call of the round-2 owner").toEqual([]);

    /** The name of the function a node sits in, or `<top>`. */
    const enclosing = (n: ts.Node): string => {
      for (let p: ts.Node | undefined = n.parent; p !== undefined; p = p.parent) {
        if (ts.isFunctionDeclaration(p) && p.name !== undefined) return p.name.text;
        if ((ts.isArrowFunction(p) || ts.isFunctionExpression(p)) && ts.isVariableDeclaration(p.parent) && ts.isIdentifier(p.parent.name)) {
          return p.parent.name.text;
        }
      }
      return "<top>";
    };
    const owner = calls.filter((c) => calledName(c) === "rootChainPresence");
    for (const c of owner) {
      const first = c.arguments[0];
      expect.soft(first !== undefined && ts.isIdentifier(first) && first.text === "root", `${c.getText(source)} passes root first`).toBe(true);
    }
    expect.soft(owner.map(enclosing).sort(), "the renderer's root-chain positions: the directories, the pre-write check and readText").toEqual(
      ["<top>", "readText", "realDirectoryOrNull"],
    );

    const rootPrefix = calls.filter(
      (c) => calledName(c) === "startsWith" && c.arguments.some((a) => identifiersIn(a).has("root")),
    );
    expect.soft(rootPrefix.map((c) => c.getText(source)), "a startsWith call whose argument mentions root").toEqual([]);

    const relOfPath = functionsNamed(source, "relOfPath");
    expect(relOfPath, "PREMISE: one hand-written relOfPath").toHaveLength(1);
    // Plan 50-02 (C1, D-15): relOfPath asks the generated relBelowRoot, the one predicate for a composed path, and keeps
    // no isWithin test of its own over the `/`-composed spelling (which on win32 put no composed path below the root).
    const relOfPathCalls = callsIn(relOfPath[0] as ts.Node).map(calledName);
    expect.soft(relOfPathCalls, "relOfPath asks the generated relBelowRoot").toContain("relBelowRoot");
    expect.soft(relOfPathCalls, "relOfPath keeps no isWithin test of its own").not.toContain("isWithin");
  });
});

// ── Plan 37-34 (D-20): links above the repository root keep working ──────────────────────────────────────────────
// Every runnable resolves the root once, with realpath, before any state read, and the root-chain owner walks only the
// components below that real root. So a link above the root (macOS `/tmp` to `/private/tmp`, or a user's alias to the
// directory holding the repository) is resolved with the root and never refused. This is the control D-20 asks for.

const ABOVE_ROOT_POSITION = "scripts/runnable-ref/trace-render.test.ts: D-20, a link above the repository root (plan 37-34)";

/** `<scratch>/real/repo`: the board, the NFR catalog, the progress file, the marker and a note in each context root. */
function aboveRootRepo(): { scratch: string; realRoot: string } {
  const scratch = mkTmp("grugops-above-root-");
  mkdirSync(join(scratch, "real"));
  const realRoot = join(scratch, "real", "repo");
  renameSync(stateBaseRepo(true), realRoot);
  plant(realRoot, CONTEXT_REL, "taskA", "n1", noteText("n1", ["ABC-1", "src/a.ts"]));
  plant(realRoot, CONTEXT_ARCHIVE_REL, "taskB", "n1", noteText("n1", ["ABC-2", "src/b.ts"]));
  return { scratch, realRoot };
}

describe("D-20: a root path through a link above the repository root still renders", () => {
  it("trace-render given <scratch>/alias/repo (alias a link to <scratch>/real) renders 0, --check 0 fresh, state-check 0 fresh, each output equal to the run given the real path", (ctx) => {
    const { scratch, realRoot } = aboveRootRepo();
    const alias = join(scratch, "alias");
    const skip = stageSymlinkOrSkip(join(scratch, "real"), alias, "symlink to a directory outside the repository root", ABOVE_ROOT_POSITION);
    if (skip !== null) {
      ctx.skip(`W50-T223: ${skipLine(skip, "the trace-render cases given a real root path (every other case of this file)")}`);
    }
    const aliasRoot = join(alias, "repo");
    expect(lstatSync(alias).isSymbolicLink(), "PREMISE: the alias is a link above the root").toBe(true);
    // A twin repository rendered through its real path: the first render through the alias must write the same.
    const twin = aboveRootRepo().realRoot;

    const aliasFirst = run(aliasRoot);
    const twinFirst = run(twin);
    const first = `alias ${aliasFirst.status}\n${aliasFirst.stdout}${aliasFirst.stderr}\ntwin ${twinFirst.status}\n${twinFirst.stdout}${twinFirst.stderr}`;
    expect(aliasFirst.status, first).toBe(0);
    expect(aliasFirst.stderr, first).toBe("");
    expect(aliasFirst.stdout, first).toContain("Rendered the trace: 2 task(s)");
    expect(aliasFirst, first).toEqual(twinFirst);
    expect(treeDigest(realRoot), "the render through the alias wrote the same tree as the real-path render").toEqual(treeDigest(twin));
    for (const id of ["ABC-1", "ABC-2"]) expect(existsSync(join(realRoot, TRACE_DIR_REL, `${id}.md`)), `${id}.md was rendered`).toBe(true);
    const rendered = treeDigest(realRoot);

    const realWrite = run(realRoot);
    const aliasWrite = run(aliasRoot);
    expect(realWrite.status, realWrite.stdout + realWrite.stderr).toBe(0);
    expect(realWrite.stdout).toContain("0 file(s) written, 0 file(s) removed");
    expect(aliasWrite).toEqual(realWrite);

    const realCheck = run(realRoot, "--check");
    const aliasCheck = run(aliasRoot, "--check");
    expect(realCheck.status, realCheck.stdout + realCheck.stderr).toBe(0);
    expect(aliasCheck.status, aliasCheck.stdout + aliasCheck.stderr).toBe(0);
    expect(aliasCheck.stdout).toContain("The trace is fresh");
    expect(aliasCheck).toEqual(realCheck);

    const realState = stateCheck(realRoot);
    const aliasState = stateCheck(aliasRoot);
    expect(realState.status, realState.stdout + realState.stderr).toBe(0);
    expect(aliasState.status, aliasState.stdout + aliasState.stderr).toBe(0);
    expect(aliasState.stdout).toContain("The trace is fresh");
    expect(aliasState).toEqual(realState);

    // Plan 37-35 (D-20): state-check's every state path is on the root-chain owner now, and the link above the root
    // is still resolved with the root and never seen: --json exit 0, the trace compared, no finding.
    const realJson = stateCheck(realRoot, "--json");
    const aliasJson = stateCheck(aliasRoot, "--json");
    const json = `alias ${aliasJson.status}\n${aliasJson.stdout}${aliasJson.stderr}\nreal ${realJson.status}\n${realJson.stdout}${realJson.stderr}`;
    expect(aliasJson.status, json).toBe(0);
    expect(aliasJson.stderr, json).toBe("");
    const aliasReport = JSON.parse(aliasJson.stdout) as { findings: unknown[]; trace: { compared: boolean; findings: unknown[] } };
    expect(aliasReport.findings, json).toEqual([]);
    expect(aliasReport.trace, json).toEqual({ compared: true, findings: [] });
    expect(aliasJson, json).toEqual(realJson);

    expect(treeDigest(realRoot), "no run after the first render wrote, changed or removed anything").toEqual(rendered);
  });
});

// ── Plan 37-37 (D-19 IN-11): a stray context-root entry is named with its own remedy ─────────────────────────
// Since plan 37-28 every entry of a context root that is not a keeper is a task or a failed task, so a stray
// `README.md` stops every render. That stays (nothing is removed), but the state-check note told a human to make
// the task's notes readable, when the fix is to move the entry out (37-REVIEW.md IN-11). The remedy comes from one
// owner, scripts/context-io.ts STRAY_CONTEXT_ENTRY_REMEDY, carried as data through the trace model.

const IN11_POSITION = "scripts/runnable-ref/trace-render.test.ts: a stray context-root entry (plan 37-37, IN-11)";

/** The one remedy wording, read from its owner (scripts/context-io.ts). */
const STRAY_REMEDY: string = ctxio.STRAY_CONTEXT_ENTRY_REMEDY;

/** A stray shape planted beside a rendered taskA: its entry name, the reason the owner gives, and its staging. */
type StrayShape = {
  readonly label: string;
  readonly name: string;
  readonly reason: string;
  readonly stage: (root: string, at: string, position: string) => SkipEntry | null;
};

const NOT_A_DIRECTORY = "it is not a directory, so it is not a task";
const A_LINK = "it is a symbolic link, and a symbolic link is never read as a task";
const UNREACHABLE = (code: string): string => `it is a symbolic link whose target cannot be reached (${code})`;

/** The notes-failure wording state-check keeps for every failure that carries no remedy. */
const NOTES_REMEDY_TAIL = "the render refuses to run until they can be read";

/**
 * Every stray shape of a context-root entry that is not a task directory (D-19 IN-11): a regular file, a FIFO, a
 * link to a regular file, a link to an in-root directory holding a note (CR-04), a dangling link, a link to itself
 * (ELOOP), and the dot-named shapes that are not keepers (a live link, a dangling link and a FIFO named .gitkeep).
 */
const STRAY_SHAPES: readonly StrayShape[] = [
  {
    label: "a regular file README.md",
    name: "README.md",
    reason: NOT_A_DIRECTORY,
    stage: (_root, at) => {
      writeFileSync(at, "# Notes about this context root\n");
      return null;
    },
  },
  {
    label: "a FIFO taskC",
    name: "taskC",
    reason: NOT_A_DIRECTORY,
    stage: (_root, at, position) => stageShapeOrSkip("FIFO", at, position),
  },
  {
    label: "a symbolic link taskL to a regular file",
    name: "taskL",
    reason: A_LINK,
    stage: (root, at, position) => {
      writeFileSync(join(root, "a-regular-file.txt"), "x\n");
      return stageSymlinkOrSkip(join(root, "a-regular-file.txt"), at, "symlink to a regular file", position);
    },
  },
  {
    label: "a symbolic link taskK to an in-root directory holding a sealed note (CR-04)",
    name: "taskK",
    reason: A_LINK,
    stage: (root, at, position) => {
      const notes = join(root, "elsewhere-task", "notes");
      mkdirSync(notes, { recursive: true });
      writeFileSync(join(notes, "n2.md"), noteText("n2", ["ABC-2"]));
      return stageSymlinkOrSkip(join(root, "elsewhere-task"), at, "symlink to a directory inside the repository root", position);
    },
  },
  {
    label: "a dangling symbolic link taskD",
    name: "taskD",
    reason: UNREACHABLE("ENOENT"),
    stage: (root, at, position) => stageSymlinkOrSkip(join(root, "no-such-target"), at, "dangling symlink", position),
  },
  {
    label: "a symbolic link taskE to itself (ELOOP)",
    name: "taskE",
    reason: UNREACHABLE("ELOOP"),
    stage: (_root, at, position) => stageSymlinkOrSkip(at, at, "symlink to itself", position),
  },
  {
    label: "a .gitkeep that is a live symbolic link",
    name: ".gitkeep",
    reason: A_LINK,
    stage: (root, at, position) => {
      writeFileSync(join(root, "a-keeper-target.txt"), "");
      return stageSymlinkOrSkip(join(root, "a-keeper-target.txt"), at, "symlink to a regular file", position);
    },
  },
  {
    label: "a .gitkeep that is a dangling symbolic link",
    name: ".gitkeep",
    reason: UNREACHABLE("ENOENT"),
    stage: (root, at, position) => stageSymlinkOrSkip(join(root, "no-keeper-target"), at, "dangling symlink", position),
  },
  {
    label: "a .gitkeep that is a FIFO",
    name: ".gitkeep",
    reason: NOT_A_DIRECTORY,
    stage: (_root, at, position) => stageShapeOrSkip("FIFO", at, position),
  },
  // 2026-10-27, plan 37-41 (D-21, WR-14): the same shapes under names outside the task grammar. The entry's own lstat
  // decides the remedy before the name rule, so each is named with the remedy, not the bare invalid-task-name refusal.
  {
    label: "a regular file foo bar.txt (a name outside the task grammar, WR-14)",
    name: "foo bar.txt",
    reason: NOT_A_DIRECTORY,
    stage: (_root, at) => {
      writeFileSync(at, "an editor artefact\n");
      return null;
    },
  },
  {
    label: "a FIFO notes (1).md (a name outside the task grammar, WR-14)",
    name: "notes (1).md",
    reason: NOT_A_DIRECTORY,
    stage: (_root, at, position) => stageShapeOrSkip("FIFO", at, position),
  },
  {
    label: "a symbolic link my link to an in-root directory holding a sealed note (a name outside the task grammar, WR-14)",
    name: "my link",
    reason: A_LINK,
    stage: (root, at, position) => {
      const notes = join(root, "elsewhere-task", "notes");
      mkdirSync(notes, { recursive: true });
      writeFileSync(join(notes, "n2.md"), noteText("n2", ["ABC-2"]));
      return stageSymlinkOrSkip(join(root, "elsewhere-task"), at, "symlink to a directory inside the repository root", position);
    },
  },
  {
    label: "a dangling symbolic link gone link (a name outside the task grammar, WR-14)",
    name: "gone link",
    reason: UNREACHABLE("ENOENT"),
    stage: (root, at, position) => stageSymlinkOrSkip(join(root, "no-such-target"), at, "dangling symlink", position),
  },
];
let strayRowsRun = 0;
let strayRowsSkipped = 0;

/**
 * The outcome of a stray entry: refused as a failed task (expectRefusedTask), the renderer's line in both modes is
 * `UNREADABLE TASK <at>: <reason>; <remedy>`, and state-check's one finding says the entry is not a task and carries
 * the remedy, never the notes wording.
 */
function expectStrayEntry(
  root: string,
  runs: SequenceRuns,
  entryRel: string,
  reason: string,
  before: ReadonlyMap<string, string>,
  indexBefore: string,
): void {
  expectRefusedTask(root, runs, entryRel, before, indexBefore);
  const line = `UNREADABLE TASK ${entryRel}: ${reason}; ${STRAY_REMEDY}`;
  expect(runs.write.stderr.split("\n"), runs.write.stderr).toContain(line);
  expect(runs.check.stderr.split("\n"), runs.check.stderr).toContain(line);
  const note = runs.json.trace.findings[0]?.note ?? "";
  expect(note).toContain("is not a task");
  expect(note).toContain(reason);
  expect(note).toContain(STRAY_REMEDY);
  expect(note).not.toContain("until they can be read");
}

/** A control's outcome: no output carries the remedy, and state-check's note keeps the notes wording. */
function expectNoRemedy(runs: SequenceRuns): void {
  for (const out of [runs.write.stderr, runs.check.stderr, runs.json.raw, runs.text.stdout]) expect(out).not.toContain(STRAY_REMEDY);
  const note = runs.json.trace.findings[0]?.note ?? "";
  expect(note).toContain("this task's notes could not be read (");
  expect(note.endsWith(NOTES_REMEDY_TAIL), note).toBe(true);
}

describe("IN-11: a stray context-root entry is named with its own remedy", () => {
  for (const rootRel of CONTEXT_ROOT_RELS) {
    for (const shape of STRAY_SHAPES) {
      it(`${rootRel}: ${shape.label} beside a rendered taskA is refused with the stray-entry remedy, in both programs`, (ctx) => {
        strayRowsRun += 1;
        const { root, rootDir } = renderedTaskRepo(rootRel);
        const skip = shape.stage(root, join(rootDir, shape.name), `${IN11_POSITION} (${shape.label}, ${rootRel})`);
        if (skip !== null) {
          strayRowsSkipped += 1;
          ctx.skip(`${w50Id(skip)}: ${skipLine(skip, "the other stray-shape rows of this describe (the same remedy rule)")}`);
        }
        const before = treeDigest(root);
        const indexBefore = readFileSync(join(root, TRACEABILITY_REL), "utf8");
        expectStrayEntry(root, sequenceRuns(root), `${rootRel}/${shape.name}`, shape.reason, before, indexBefore);
      });
    }

    // CONTROLS: a real notes failure and an entry that could not be inspected keep the notes wording, no remedy.
    it.skipIf(CR02_SKIP !== null)(`CONTROL ${rootRel}: taskA's notes directory at mode 000 keeps the notes wording and carries no remedy`, () => {
      const { root, rootDir } = renderedTaskRepo(rootRel);
      const notes = join(rootDir, "taskA", "notes");
      const before = treeDigest(root);
      const indexBefore = readFileSync(join(root, TRACEABILITY_REL), "utf8");
      chmodSync(notes, 0o000);
      let runs: SequenceRuns;
      try {
        runs = sequenceRuns(root);
      } finally {
        chmodSync(notes, 0o755);
      }
      expectRefusedTask(root, runs, `${rootRel}/taskA`, before, indexBefore);
      expectNoRemedy(runs);
    });

    it.skipIf(CR02_SKIP !== null)(`CONTROL ${rootRel}: a context root at mode 0444 (entries listed, their lstat EACCES) keeps the notes wording and carries no remedy`, () => {
      const { root, rootDir } = renderedTaskRepo(rootRel);
      const before = treeDigest(root);
      const indexBefore = readFileSync(join(root, TRACEABILITY_REL), "utf8");
      chmodSync(rootDir, 0o444);
      let runs: SequenceRuns;
      let listed: string[];
      try {
        listed = readdirSync(rootDir);
        runs = sequenceRuns(root);
      } finally {
        chmodSync(rootDir, 0o755);
      }
      expect(listed, "PREMISE: the context root can be listed").toEqual(["taskA"]);
      expectRefusedTask(root, runs, `${rootRel}/taskA`, before, indexBefore);
      expect(runs.write.stderr).toContain("cannot be inspected (EACCES)");
      expectNoRemedy(runs);
    });

    it(`CONTROL ${rootRel}: a directory "my task" (a name the writer never creates, IN-09) keeps its wording byte for byte`, () => {
      const { root, rootDir } = renderedTaskRepo(rootRel);
      mkdirSync(join(rootDir, "my task"));
      const before = treeDigest(root);
      const runs = sequenceRuns(root);
      // Recorded from the plan 37-36 build (74ab9e0d) before this plan changed any wording.
      const refusal = 'context-io: invalid task name "my task" — must match ^[A-Za-z0-9._-]+$ (no path separators, no .., no absolute paths)';
      const stderr =
        "Error: the notes could not be read completely (1 task(s) and 0 note(s) could not be read), so the trace was " +
        "not compared or rendered and nothing was written or removed. The trace render did not run.\n" +
        `UNREADABLE TASK ${rootRel}/my task: ${refusal}\n`;
      const note = `the trace was not compared: this task's notes could not be read (${refusal}); ${NOTES_REMEDY_TAIL}`;
      expect(runs.write).toEqual({ status: 2, stdout: "", stderr });
      expect(runs.check).toEqual({ status: 2, stdout: "", stderr });
      expect(runs.json.status).toBe(1);
      expect(runs.json.trace).toEqual({
        compared: false,
        findings: [
          { rel: `${rootRel}/my task`, key: "trace-not-compared", measured: null, budget: null, unit: null, line: null, note },
        ],
      });
      expect(runs.text).toEqual({
        status: 1,
        stdout:
          `FINDING  ${rootRel}/my task: ${note} (trace-not-compared)\n` +
          "MOVE-ONLY .grugops/queue/done: 0 live, 0 archived\n" +
          "MOVE-ONLY memory-bank/50-decisions: 0 live, 0 archived\n" +
          // 2026-12-17, plan 49-06 (UNQ-01): taskA holds an engineer's note that no subtask names, so in the live root it
          // is one report line. The archive root is closed history and prints none.
          (rootRel === CONTEXT_REL ? "UNQUEUED taskA n1 by engineer\n" : ""),
        stderr: "",
      });
      expect(treeDigest(root)).toEqual(before);
    });
  }

  it("the stray-shape table ran every shape in both roots, and none was skipped on darwin or linux", () => {
    // 2026-10-27, plan 37-41 (D-21, WR-14): 9 -> 13, the four out-of-grammar shapes (foo bar.txt, notes (1).md,
    // my link, gone link); the row count follows as 13 shapes x 2 context roots.
    expect(STRAY_SHAPES).toHaveLength(13);
    expect(strayRowsRun).toBe(STRAY_SHAPES.length * CONTEXT_ROOT_RELS.length);
    console.log(`IN-11 stray-shape rows skipped for the platform: ${strayRowsSkipped}`);
    if (process.platform === "darwin" || process.platform === "linux") expect(strayRowsSkipped).toBe(0);
  });

  for (const rel of ["trace-render", "state-check"] as const) {
    it(`${rel}: the generated region of the committed .js declares STRAY_CONTEXT_ENTRY_REMEDY as the owner's string, and the hand-written part never names it`, () => {
      const lines = readFileSync(join(import.meta.dirname, `${rel}.js`), "utf8").split("\n");
      const open = lines.indexOf(EMBED_OPEN);
      const close = lines.indexOf(EMBED_CLOSE);
      expect(open, `PREMISE: ${rel}.js carries the region's open line`).toBeGreaterThanOrEqual(0);
      expect(close, `PREMISE: ${rel}.js carries the region's close line`).toBeGreaterThan(open);
      const region = ts.createSourceFile(`${rel}.js`, lines.slice(open + 1, close).join("\n"), ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
      const declared: string[] = [];
      const visit = (n: ts.Node): void => {
        if (
          ts.isVariableDeclaration(n) &&
          ts.isIdentifier(n.name) &&
          n.name.text === "STRAY_CONTEXT_ENTRY_REMEDY" &&
          n.initializer !== undefined &&
          ts.isStringLiteral(n.initializer)
        ) {
          declared.push(n.initializer.text);
        }
        ts.forEachChild(n, visit);
      };
      visit(region);
      expect(declared).toEqual([STRAY_REMEDY]);
      const hand = handWritten(`${rel}.ts`);
      const named: string[] = [];
      const reads: string[] = [];
      const scan = (n: ts.Node): void => {
        if (ts.isIdentifier(n) && n.text === "STRAY_CONTEXT_ENTRY_REMEDY") named.push(n.text);
        if (ts.isPropertyAccessExpression(n) && n.name.text === "remedy") reads.push(n.getText(hand));
        ts.forEachChild(n, scan);
      };
      scan(hand);
      expect(named, "the hand-written part reads the carried remedy, never the constant").toEqual([]);
      expect(reads.length, "the hand-written part reads the carried `remedy` field").toBeGreaterThan(0);
    });
  }
});
