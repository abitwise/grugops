// runnable-exit-contract.test.ts — EXIT-1 for the host runnables: the three of phase 37 (plan 37-20, D-12, D-17,
// 37-GAP-PLANNING-BRIEF.md §1 EXIT-1 and §2.1), claim.js (plan 41-05, D-08), note.js (plan 41-12) and upstream.js
// (plan 44-01, D-12).
//
// THE RULE. Every runnable whose header promises exit 2 for could-not-run maps any throw that escapes every inner
// catch to exit 2, an empty stdout and one stderr line that starts `Error: ` and ends with the runnable's own
// could-not-run sentence. Exit 1 means only "a finding": a crash that exits 1 is read by trace-freshness, Workflow
// 05 and Workflow 09 as a finding, and gets the wrong remedy.
//
// HOW A THROW IS FORCED. Each runnable is the COMMITTED .js copied alone into a scratch directory (the hostCopy
// pattern of the per-runnable tests) and run with a test preload from scripts/fault-inject.test-support.ts, loaded
// with `node --import`, outside the program. A stdout write that throws synchronously reaches each runnable's last
// statement, past every inner catch. Two further rows inject an EIO at one node:fs call by line: the symbolic-link
// follow-up statSync of a context root (TR-6; since plan 37-29 the absence owner's stat, entryPresence:statSync#0,
// entered from realDirectoryOrNull), and the realpathSync after state-roll creates its archive directory (SR-8).
// Both sites are found by their derived keys (plan 37-25: deriveReadSites over the copied .js, and callingSites for
// TR-6's caller), never by a line or a text lookup.
//
// THE MESSAGE NEVER DENIES A WRITE. state-roll names a roll already written and proven, and says `No roll had
// started.` only when none had; trace-render names the files it wrote and removed before it stopped; claim.js names
// the claim, the finish or the sweep that stands, and says when the in-flight log was not rendered after it; note.js
// names the note that stands, and says when its index was not rendered after it.
//
// CLAIM.JS TAKES NO POSITIONAL ROOT. Its first positional is a task, so its rows pass `--root`. No loop below hands a
// positional root to every runnable: the census reads source text only, and each other row names its own program.
//
// UPSTREAM.JS (plan 44-01, D-12, 2026-11-25). Its one command, `check`, writes nothing and prints every stdout line in
// one write at the end, so its row passes `--root` at a scratch directory holding an empty `.grugops/` directory: the
// run reaches that single write (the none-declared line) and the injected throw there must be exit 2 with nothing on
// stdout. The census below then covers upstream.ts and upstream.js like every other runnable. Its second command, `read`
// (plan 44-06, D-15), also writes nothing and prints its whole answer in one write, so its row reads one manifest-listed
// file of a synthetic upstream built at test time and injects the throw at that write. Its third command, `requests`
// (plan 45-01, BR-04, 2026-11-26), also writes nothing and prints in one write, so its row passes `--root` at a scratch
// directory holding an empty `.grugops/` directory: the run reaches that write (the `no build requests` line).
//
// RUN-BOUNDED.JS DOES NOT PROMISE EXIT 2 (plan 49-01, D-07, 2026-12-17). It runs another program and passes that
// program's own exit code through when no limit fired, so a child's exit 2 must stay the child's. Its own codes are 125
// for could-not-run (a bad argument, a limit above its ceiling, a config it cannot read, an unexpected error), 124 for
// the time limit (as GNU `timeout`) and 123 for the memory limit, read from scripts/bounded-run-model.ts
// RUN_BOUNDED_EXIT. So it is not a member of RUNNABLES or the exit-2 STOPPED map: its own describe below forces an
// escaped throw at the one top-level read (the realpath of the working directory, before any command starts) and
// asserts exit 125, an empty stdout and one `Error: ` line; the census covers run-bounded.ts and .js like every other
// runnable; and two rows hold the 124 and 123 its header contract prints equal to RUN_BOUNDED_EXIT.
//
// RECOVER.JS (plan 49-04, RECOV-02, D-12, 2026-12-17). Its one command, `salvage`, makes local salvage branches and then
// prints every line in one write at the end, so its row runs `salvage --root` against a scratch git repository with an
// uncommitted edit, built by recover-fixture.test-support.ts under a scratch HOME, and injects the throw at that single
// write: exit 2, nothing on stdout, and one line that names the salvage branch that stands. The census below then
// covers recover.ts and recover.js like every other runnable.
// Its second command, `worktrees` (plan 49-05, RECOV-03, 2026-12-17), writes nothing and prints in one write; `worktrees
// remove` deletes the chosen worktrees of the scratch repository first, so its line names each one already removed.
//
// NOTE.JS TAKES NO ROOT AT ALL. Its store is the working directory's, so its rows run through runNote, with the fixture
// as the working directory and the ambient root names blank, so the dial comes from the fixture.
//
// NOT TESTED HERE, NAMED: a throw inside the handler's own stderr write ends the process with Node's own non-zero
// code (7), never exit 0; no test forces a failing stderr write portably (backstop truth of plan 37-20).

import { describe, it, expect, afterAll } from "vitest";
import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import {
  BOARD_DONE_ARCHIVE_REL,
  BOARD_REL,
  BUDGETS,
  CONTEXT_ARCHIVE_REL,
  CONTEXT_REL,
  GRUGOPS_DIR_REL,
  LAYOUT_MARKER_CONTENT,
  LAYOUT_MARKER_REL,
  QUEUE_CLAIMED_REL,
  QUEUE_DONE_REL,
  QUEUE_PENDING_REL,
  QUEUE_REL,
  TRACE_DIR_REL,
} from "../../install/state-layout.js";
import { SYNTHETIC_ENTRY, fixtureEnv, fixtureGit, makeProduct, makeUpstream, syntheticFiles } from "./upstream-fixture.test-support.js";
import { addAgentWorktree, makeSalvageRepo } from "./recover-fixture.test-support.js";
import {
  FAULT_LOG_ENV,
  FAULT_SPEC_ENV,
  INJECTED_STDOUT_MESSAGE,
  callingSites,
  deriveFsCallSites,
  hasNodeStack,
  runFaulted,
  deriveReadSites,
  scriptUrl,
  treeDigest,
  type FaultedRun,
} from "../fault-inject.test-support.js";
import { RUN_BOUNDED_EXIT } from "../bounded-run-model.js";

const HERE = import.meta.dirname;
// 2026-12-17, plan 49-04 (RECOV-02, D-12): recover joins the runnables that promise exit 2.
const RUNNABLES = ["trace-render", "state-check", "state-roll", "claim", "note", "upstream", "recover"] as const;
type Runnable = (typeof RUNNABLES)[number];

/** Each runnable's could-not-run sentence for an unexpected throw: the last words of its one stderr line. */
const STOPPED: Record<Runnable, { readonly opens: string; readonly ends: string }> = {
  "trace-render": { opens: "Error: the trace render stopped unexpectedly (", ends: " The trace render did not finish.\n" },
  "state-check": { opens: "Error: the state check stopped unexpectedly (", ends: " The state check did not run.\n" },
  "state-roll": { opens: "Error: the roll stopped unexpectedly (", ends: " The roll did not finish.\n" },
  claim: { opens: "Error: the queue tool stopped unexpectedly (", ends: " The command did not finish.\n" },
  note: { opens: "Error: the note tool stopped unexpectedly (", ends: " The command did not finish.\n" },
  upstream: { opens: "Error: the upstream reader stopped unexpectedly (", ends: " The command did not finish.\n" },
  recover: { opens: "Error: the recovery tool stopped unexpectedly (", ends: " The command did not finish.\n" },
};

const ctxio: typeof import("../context-io.js") = await import(pathToFileURL(join(HERE, "..", "context-io.js")).href);

const tmpRoots: string[] = [];
afterAll(() => {
  for (const d of tmpRoots) rmSync(d, { recursive: true, force: true });
});

function mkTmp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  tmpRoots.push(d);
  return d;
}

/**
 * W50-T146: platform. The recover worktree-list case puts a POSIX shell script named `git` first on PATH. Measured, as
 * scripts/upstream-git.test.ts does: such a script must be what spawnSync("git") runs. On windows-latest it is not
 * (git --version answers the real Git for Windows, plan 50-09). null where the script ran.
 */
const NO_SCRIPT_GIT: string | null = (() => {
  const dir = mkdtempSync(join(tmpdir(), "grugops-exit-contract-script-probe-"));
  try {
    writeFileSync(join(dir, "git"), "#!/bin/sh\nprintf 'script git\\n'\n", { mode: 0o755 });
    const r = spawnSync("git", ["--version"], {
      encoding: "utf8",
      env: { ...process.env, PATH: `${dir}${delimiter}${process.env.PATH ?? ""}` },
      timeout: 10_000,
    });
    if (r.error === undefined && r.stdout === "script git\n") return null;
    const answered = r.error !== undefined ? String(r.error) : JSON.stringify((r.stdout ?? "").trim());
    return `a POSIX shell script named git, first on PATH, is not the git a program runs on ${process.platform} (git --version answered ${answered})`;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
})();
if (NO_SCRIPT_GIT !== null) console.log(`SKIP W50-T146: ${NO_SCRIPT_GIT}`);

/** The committed .js of `name`, copied alone into an empty scratch directory. */
function hostCopy(name: Runnable): string {
  const js = join(mkTmp(`grugops-exit-contract-${name}-`), `${name}.js`);
  copyFileSync(join(HERE, `${name}.js`), js);
  return js;
}

const HOST: Record<Runnable, string> = {
  "trace-render": hostCopy("trace-render"),
  "state-check": hostCopy("state-check"),
  "state-roll": hostCopy("state-roll"),
  claim: hostCopy("claim"),
  note: hostCopy("note"),
  upstream: hostCopy("upstream"),
  recover: hostCopy("recover"),
};

/**
 * The two names claim.js reads for a claim's origin, blanked (plan 49-03, D-08): the tests run inside a Claude Code
 * session, which sets both, so no run inherits them (49-RESEARCH.md Pitfall 4). A blank value is recorded `unknown`.
 */
const NO_ORIGIN: Readonly<Record<string, string>> = { CLAUDE_PID: "", CLAUDE_CODE_SESSION_ID: "" };

/** Run a runnable unfaulted (a fixture premise), with `extra` added to its environment. */
function runPlainEnv(
  extra: Readonly<Record<string, string>>,
  name: Runnable,
  ...args: string[]
): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, [HOST[name], ...args], {
    encoding: "utf8",
    cwd: dirname(HOST[name]),
    env: { ...process.env, ...NO_ORIGIN, ...extra },
  });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** Run a runnable unfaulted (a fixture premise). */
function runPlain(name: Runnable, ...args: string[]): { status: number | null; stdout: string; stderr: string } {
  return runPlainEnv({}, name, ...args);
}

/** Run a runnable with `spec` injected by the test preload. */
function runWith(name: Runnable, args: readonly string[], spec: Parameters<typeof runFaulted>[2]): FaultedRun {
  return runFaulted(HOST[name], args, spec, {
    scratch: mkTmp("grugops-exit-contract-fault-"),
    cwd: dirname(HOST[name]),
    env: NO_ORIGIN,
  });
}

/** The EXIT-1 shape every row shares: exit 2, empty stdout, one `Error: ` line ending in the sentence, no stack. */
function expectStopped(name: Runnable, r: FaultedRun): void {
  const all = `status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;
  expect(r.fired, `PREMISE: the injected fault fired (site-not-via ${r.siteNotVia})\n${all}`).toBeGreaterThan(0);
  expect(r.status, all).toBe(2);
  expect(r.stdout, all).toBe("");
  expect(hasNodeStack(r.stderr), all).toBe(false);
  expect(r.stderr.startsWith(STOPPED[name].opens), all).toBe(true);
  expect(r.stderr.endsWith(STOPPED[name].ends), all).toBe(true);
  expect(r.stderr.split("\n").filter((l) => l !== ""), all).toHaveLength(1);
}

/** The text of a sealed note carrying `refs`, written at `at`, sealed through the committed seal export. */
function noteText(name: string, refs: readonly string[], at = "2026-10-22T10:00:00Z"): string {
  const fence =
    `id: ${name}\n` +
    "kind: artifact-ref\n" +
    "by: engineer\n" +
    `at: ${at}\n` +
    "verified_by: \n" +
    "confidence: high\n" +
    "refs:\n" +
    refs.map((r) => `  - ${r}`).join("\n") +
    "\n" +
    "supersedes: \n";
  const rest = "---\n\n" + "an artifact-ref note carrying trace refs.\n";
  return "---\n" + fence + `${ctxio.NOTE_SEAL_KEY}: ${ctxio.noteSeal("---\n" + fence + rest)}\n` + rest;
}

/** Plant a sealed note under `<root>/<contextRel>/<task>/notes/<name>.md`. */
function plant(root: string, contextRel: string, task: string, name: string, refs: readonly string[]): void {
  const dir = join(root, contextRel, task, "notes");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${name}.md`), noteText(name, refs), "utf8");
}

/** A repository with one sealed note for ABC-001 in the live root and one for ABC-002 only in the archive. */
function twoRootRepo(): string {
  const root = mkTmp("grugops-exit-contract-trace-");
  mkdirSync(join(root, dirname(TRACE_DIR_REL)), { recursive: true });
  plant(root, CONTEXT_REL, "taskA", "n1", ["ABC-001", "src/a.ts"]);
  plant(root, CONTEXT_ARCHIVE_REL, "taskB", "n2", ["ABC-002", "#41"]);
  return root;
}

/** A ticket row of the board grammar. */
function row(n: number): string {
  return `- [ABC-${String(n).padStart(3, "0")}] finished ticket ${n}  (engineer, 2026-10-${String((n % 28) + 1).padStart(2, "0")})`;
}

/** A repository whose board's Done column holds `count` rows, newest first, and nothing else. */
function boardRepo(count: number): string {
  const root = mkTmp("grugops-exit-contract-roll-");
  mkdirSync(join(root, dirname(BOARD_REL)), { recursive: true });
  const board = [
    "# Board",
    "_Updated: 2026-10-22 by orchestrator_",
    "",
    "## In Development (WIP 0/3)",
    "",
    "## Done (WIP unlimited)",
    "",
    ...Array.from({ length: count }, (_, i) => row(i + 1)),
    "",
    "## Blocked (visible, time-tracked)",
    "",
  ].join("\n");
  writeFileSync(join(root, BOARD_REL), board, "utf8");
  return root;
}

/** The line of the one derived read site of the copied `name` .js whose key is `key` (plan 37-25). */
function siteLine(name: Runnable, key: string): number {
  const at = deriveReadSites(HOST[name]).filter((s) => s.key === key);
  expect(at.map((s) => s.key), `PREMISE: exactly one derived read site of ${name}.js is ${key}`).toEqual([key]);
  return (at[0] as { readonly line: number }).line;
}

const STDOUT_THROW = { kind: "stdout-throw" } as const;

/** A repository with `t1` pending and the seed's queue dial. */
function queueRepo(): string {
  const root = mkTmp("grugops-exit-contract-queue-");
  mkdirSync(join(root, QUEUE_PENDING_REL), { recursive: true });
  writeFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), "# subtask t1\nref: .grugops/context/t1/\n", "utf8");
  writeFileSync(join(root, GRUGOPS_DIR_REL, "factory.config.json"), '{"queue":{"wip_limit":3,"stale_ttl_minutes":30}}\n', "utf8");
  return root;
}

/**
 * `queueRepo` with `t1` claimed through the program, unfaulted, as a dead claim of this machine: 2026-12-17, plan 49-03
 * (D-08, D-11), the claim records a pid that names no process now (a child started and awaited), so the sweep's TTL
 * rule decides it.
 */
function claimedQueueRepo(): string {
  const root = queueRepo();
  const gonePid = String(spawnSync(process.execPath, ["-e", ""]).pid);
  const r = runPlainEnv({ CLAUDE_PID: gonePid }, "claim", "claim", "t1", "--by", "grugops-qe-e2e", "--root", root);
  expect(r.status, `PREMISE: the fixture claims\n${r.stderr}`).toBe(0);
  return root;
}

/** The `at` of the claim record of `t1`, moved by `ms`. */
function claimAtShifted(root: string, ms: number): string {
  const text = readFileSync(join(root, QUEUE_CLAIMED_REL, "t1", "claim.md"), "utf8");
  const at = /^at: (.+)$/m.exec(text)?.[1];
  expect(at, "PREMISE: the claim record carries an at line").toBeDefined();
  return new Date(Date.parse(at as string) + ms).toISOString();
}

/** `claimedQueueRepo` with a sealed note written after the claim, so `done` passes. */
function finishableQueueRepo(): string {
  const root = claimedQueueRepo();
  const dir = join(root, CONTEXT_REL, "t1", "notes");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "n1.md"), noteText("n1", [], claimAtShifted(root, 1000)), "utf8");
  return root;
}

/** `claimedQueueRepo` with its claim older than the TTL of 30 minutes, so `sweep` reclaims it. */
function staleQueueRepo(): string {
  const root = claimedQueueRepo();
  const path = join(root, QUEUE_CLAIMED_REL, "t1", "claim.md");
  const aged = readFileSync(path, "utf8").replace(/^at: .+$/m, `at: ${claimAtShifted(root, -31 * 60_000)}`);
  writeFileSync(path, aged, "utf8");
  return root;
}

/** An EIO at the render's rename, the commit step of what `name` renders, found by its derived key. */
function renderRenameFault(name: Runnable = "claim"): Parameters<typeof runFaulted>[2] {
  const key = "atomicWrite:renameSync#0";
  const at = deriveFsCallSites(HOST[name], "renameSync").filter((s) => s.key === key);
  expect(at.map((s) => s.key), `PREMISE: exactly one derived rename of ${name}.js is ${key}`).toEqual([key]);
  const site = { url: scriptUrl(HOST[name]), line: (at[0] as { readonly line: number }).line };
  return { kind: "fs", fn: "renameSync", site, code: "EIO" };
}

/**
 * renderRenameFault scoped to the render's own call of atomicWrite, by its caller renderNowRunning (plan 49-11). claim.js
 * writes through atomicWrite in three places: the adoption's record (plan 49-11), the `returned:` mark that the sweep and
 * `release` put on a subtask before they move it (plan 49-12, WR-10), and the render. A row about the render's rename
 * must fail the render, never the write before it.
 */
function claimRenderRenameFault(): Parameters<typeof runFaulted>[2] {
  const url = scriptUrl(HOST.claim);
  const callers = callingSites(HOST.claim, "atomicWrite");
  expect(callers.map((c) => c.scope).sort(), "PREMISE: the adoption, the mark and the render write through atomicWrite").toEqual([
    "adoptClaim",
    "markReturnedCopy",
    "renderNowRunning",
  ]);
  const render = callers.find((c) => c.scope === "renderNowRunning") as { readonly line: number };
  const fault = renderRenameFault();
  if (fault.kind !== "fs") throw new Error("PREMISE: renderRenameFault is an fs fault");
  return { ...fault, via: { url, line: render.line } };
}

const NOW_RUNNING_REL = `${QUEUE_REL}/now-running.md`;

/** The ambient root names, blank, so the dial of a note.js row comes from its fixture. */
const NO_AMBIENT_ROOT = { CLAUDE_PROJECT_DIR: "", GRUGOPS_PROJECT_DIR: "", GRUGOPS_HOST_DELIVERED_ROOT: "" };

const NOTE_ADD = ["add", "t1", "--kind", "observation", "--by", "qe-e2e", "--confidence", "high", "--ref", "ABC-1", "--body", "x"] as const;

/** A repository note.js can write to: a boundary marker and the state directory. */
function noteRepo(): string {
  const root = mkTmp("grugops-exit-contract-note-");
  mkdirSync(join(root, ".git"));
  mkdirSync(join(root, GRUGOPS_DIR_REL));
  return root;
}

/** `add` run in `root` with `spec` injected: note.js has no root flag, so `root` is the working directory. */
function runNote(root: string, spec: Parameters<typeof runFaulted>[2]): FaultedRun {
  return runFaulted(HOST.note, NOTE_ADD, spec, { scratch: mkTmp("grugops-exit-contract-fault-"), cwd: root, env: NO_AMBIENT_ROOT });
}

/** The one note file of `t1`, by the id the program named; it is on disk when the message says it stands. */
function noteOnDisk(root: string, stderr: string): string {
  const id = /Note (\S+) stands in /.exec(stderr)?.[1];
  expect(id, `the message names a note\n${stderr}`).toBeDefined();
  const notes = join(root, CONTEXT_REL, "t1", "notes");
  expect(lstatSync(join(notes, `${id as string}.md`)).isFile(), "the note the message names is on disk").toBe(true);
  return id as string;
}

describe("EXIT-1: an unexpected throw past every inner catch is exit 2 in every runnable and mode", () => {
  it("trace-render write mode: exit 2, and the message names the files written before it stopped", () => {
    const root = twoRootRepo();
    const r = runWith("trace-render", [root], STDOUT_THROW);
    expectStopped("trace-render", r);
    expect(r.stderr).toContain(`stopped unexpectedly (${INJECTED_STDOUT_MESSAGE}).`);
    expect(r.stderr).toContain("3 file(s) written and 0 file(s) removed before it stopped; run with --check to compare.");
    expect(r.stderr).not.toContain("Nothing was written");
  });

  it("trace-render --check: exit 2, and nothing was written or removed", () => {
    const root = twoRootRepo();
    expect(runPlain("trace-render", root).status, "PREMISE: the fixture renders").toBe(0);
    const before = treeDigest(root);
    const r = runWith("trace-render", [root, "--check"], STDOUT_THROW);
    expectStopped("trace-render", r);
    expect(r.stderr).toContain("Nothing was written or removed.");
    expect(treeDigest(root)).toEqual(before);
  });

  for (const args of [[], ["--json"]] as const) {
    it(`state-check ${args.length === 0 ? "text" : "--json"}: exit 2 on a throw at its output tail`, () => {
      const root = mkTmp("grugops-exit-contract-check-");
      mkdirSync(dirname(join(root, LAYOUT_MARKER_REL)), { recursive: true });
      writeFileSync(join(root, LAYOUT_MARKER_REL), `${LAYOUT_MARKER_CONTENT}\n`, "utf8");
      const r = runWith("state-check", [root, ...args], STDOUT_THROW);
      expectStopped("state-check", r);
      expect(r.stderr).toContain(`stopped unexpectedly (${INJECTED_STDOUT_MESSAGE}).`);
    });
  }

  it("state-roll write mode after a Done roll was written and proven: exit 2, and the message names that roll", () => {
    const root = boardRepo(BUDGETS.doneRows + 1);
    const r = runWith("state-roll", [root], STDOUT_THROW);
    expectStopped("state-roll", r);
    expect(r.stderr).toContain("The Done roll was written and proven and stays: 1 Done row(s)");
    expect(r.stderr).toContain(`ABC-${String(BUDGETS.doneRows + 1).padStart(3, "0")}`);
    expect(r.stderr).not.toContain("No roll had started");
    // The roll the message names is on disk.
    expect(lstatSync(join(root, BOARD_DONE_ARCHIVE_REL)).isFile()).toBe(true);
  });

  it("state-roll --dry-run: exit 2, and the message says no roll had started", () => {
    const root = boardRepo(BUDGETS.doneRows + 1);
    const before = treeDigest(root);
    const r = runWith("state-roll", [root, "--dry-run"], STDOUT_THROW);
    expectStopped("state-roll", r);
    expect(r.stderr).toContain(" No roll had started.");
    expect(treeDigest(root)).toEqual(before);
  });
});

describe("EXIT-1: claim.js, an unexpected throw past every inner catch is exit 2, and no message denies a change (plan 41-05)", () => {
  it("free: a throw at its output is exit 2, and nothing changed", () => {
    const root = queueRepo();
    const before = treeDigest(root);
    const r = runWith("claim", ["free", "--root", root], STDOUT_THROW);
    expectStopped("claim", r);
    expect(r.stderr).toContain(`stopped unexpectedly (${INJECTED_STDOUT_MESSAGE}).`);
    expect(treeDigest(root)).toEqual(before);
  });

  it("now-running: a throw at its output is exit 2", () => {
    const r = runWith("claim", ["now-running", "--root", queueRepo()], STDOUT_THROW);
    expectStopped("claim", r);
  });

  it("claim: a throw at its output after the render says the claim stands, and the log was rendered", () => {
    const root = queueRepo();
    const r = runWith("claim", ["claim", "t1", "--by", "grugops-qe-e2e", "--root", root], STDOUT_THROW);
    expectStopped("claim", r);
    expect(r.stderr).toContain("t1 was claimed by grugops-qe-e2e and stays claimed.");
    expect(r.stderr).not.toContain("not rendered");
    expect(readFileSync(join(root, NOW_RUNNING_REL), "utf8")).toContain("| t1 |");
  });

  it("claim: an EIO at the render's rename after a won claim says the claim stands and the log was not rendered", () => {
    const root = queueRepo();
    const r = runWith("claim", ["claim", "t1", "--by", "grugops-qe-e2e", "--root", root], renderRenameFault());
    expectStopped("claim", r);
    expect(r.stderr.includes("t1 was claimed by grugops-qe-e2e and stays claimed."), r.stderr.trimEnd()).toBe(true);
    expect(r.stderr.includes(`${NOW_RUNNING_REL} was not rendered.`), r.stderr.trimEnd()).toBe(true);
    expect(r.stderr).not.toContain("The queue was not changed.");
    expect(lstatSync(join(root, QUEUE_CLAIMED_REL, "t1", "claim.md")).isFile(), "the claim the message names is on disk").toBe(true);
  });

  it("claim: an EIO at the claim record's write leaves no claim behind, so no slot is lost and a retry wins", () => {
    const root = queueRepo();
    const key = "takeClaim:writeFileSync#0";
    const at = deriveFsCallSites(HOST.claim, "writeFileSync").filter((s) => s.key === key);
    expect(at.map((s) => s.key), `PREMISE: exactly one derived write of claim.js is ${key}`).toEqual([key]);
    const site = { url: scriptUrl(HOST.claim), line: (at[0] as { readonly line: number }).line };
    const args = ["claim", "t1", "--by", "grugops-qe-e2e", "--root", root];
    const r = runWith("claim", args, { kind: "fs", fn: "writeFileSync", site, code: "EIO" });
    expect(r.fired, `PREMISE: the injected fault fired\n${r.stderr}`).toBeGreaterThan(0);
    expect(r.status, r.stderr).toBe(2);
    expect(r.stderr).toContain("no task moved.");
    // The message is only true if the directory is gone: no sweep clears a claim with no record.
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1")), "the refused claim left its directory").toBe(false);
    expect(lstatSync(join(root, QUEUE_PENDING_REL, "t1.md")).isFile(), "the subtask stays in pending/").toBe(true);
    const retry = runPlain("claim", ...args);
    expect(retry.status, `the retry did not win the claim\n${retry.stdout}${retry.stderr}`).toBe(0);
  });

  it("done: an EIO at the render's rename says the task is done and the log was not rendered", () => {
    const root = finishableQueueRepo();
    const r = runWith("claim", ["done", "t1", "--root", root], renderRenameFault());
    expectStopped("claim", r);
    expect(r.stderr.includes("t1 moved to done/"), r.stderr.trimEnd()).toBe(true);
    expect(r.stderr.includes(`${NOW_RUNNING_REL} was not rendered.`), r.stderr.trimEnd()).toBe(true);
    expect(r.stderr).not.toContain("The queue was not changed.");
    expect(lstatSync(join(root, QUEUE_DONE_REL, "t1.md")).isFile(), "the finish the message names is on disk").toBe(true);
  });

  it("done: a throw at its output after the render says the task is done, and the log was rendered", () => {
    const r = runWith("claim", ["done", "t1", "--root", finishableQueueRepo()], STDOUT_THROW);
    expectStopped("claim", r);
    expect(r.stderr).toContain("t1 moved to done/");
    expect(r.stderr).not.toContain("not rendered");
  });

  it("sweep: an EIO at the render's rename says the reclaim stands and the log was not rendered", () => {
    const root = staleQueueRepo();
    // 2026-12-18, plan 49-12 (WR-10): scoped to the render, since the reclaim's mark writes through atomicWrite first.
    const r = runWith("claim", ["sweep", "--root", root], claimRenderRenameFault());
    expectStopped("claim", r);
    expect(r.stderr).toContain("reclaimed t1");
    expect(r.stderr).toContain(`${NOW_RUNNING_REL} was not rendered.`);
    expect(r.stderr).not.toContain("The queue was not changed.");
    expect(lstatSync(join(root, QUEUE_PENDING_REL, "t1.md")).isFile(), "the reclaim the message names is on disk").toBe(true);
  });

  // 2026-12-17, plan 49-03 (D-12): `release` joins, under the same contract as `done`.
  it("release: a throw at its output after the render says the release stands, and the log was rendered", () => {
    const root = claimedQueueRepo();
    const r = runWith("claim", ["release", "t1", "--root", root], STDOUT_THROW);
    expectStopped("claim", r);
    expect(r.stderr).toContain("t1 returned to pending/ and its claim was released.");
    expect(r.stderr).not.toContain("not rendered");
    expect(lstatSync(join(root, QUEUE_PENDING_REL, "t1.md")).isFile(), "the release the message names is on disk").toBe(true);
  });

  it("release: an EIO at the render's rename says the release stands and the log was not rendered", () => {
    const root = claimedQueueRepo();
    // 2026-12-18, plan 49-12 (WR-10): scoped to the render, since the release's mark writes through atomicWrite first.
    const r = runWith("claim", ["release", "t1", "--root", root], claimRenderRenameFault());
    expectStopped("claim", r);
    expect(r.stderr).toContain("t1 returned to pending/ and its claim was released.");
    expect(r.stderr).toContain(`${NOW_RUNNING_REL} was not rendered.`);
    expect(r.stderr).not.toContain("The queue was not changed.");
  });

  // 2026-12-18, plan 49-12 (WR-11, D-26): `release --keep` joins with the two rows `release` has, and one row more: a
  // stop at the removal of the claim directory leaves at least one copy, and the same command run again finishes.
  const KEPT_NEWER = "# subtask t1\nref: .grugops/context/NEW/\n";
  /** claimedQueueRepo with a newer pending/t1.md beside the claim: a kept claim. */
  function keptQueueRepo(): string {
    const root = claimedQueueRepo();
    writeFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), KEPT_NEWER, "utf8");
    return root;
  }

  it("release --keep: a throw at its output after the render says the release stands, and the log was rendered", () => {
    const root = keptQueueRepo();
    const r = runWith("claim", ["release", "t1", "--keep", "claimed", "--root", root], STDOUT_THROW);
    expectStopped("claim", r);
    expect(r.stderr).toContain("t1 returned to pending/ (the claimed copy kept) and its claim was released.");
    expect(r.stderr).not.toContain("not rendered");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1")), "the release the message names is on disk").toBe(false);
    expect(readFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), "utf8")).toMatch(/^# subtask t1\nref: \.grugops\/context\/t1\/\nreturned: /);
  });

  it("release --keep: an EIO at the render's rename says the release stands and the log was not rendered", () => {
    const root = keptQueueRepo();
    const r = runWith("claim", ["release", "t1", "--keep", "pending", "--root", root], claimRenderRenameFault());
    expectStopped("claim", r);
    expect(r.stderr).toContain("t1 returned to pending/ (the pending copy kept) and its claim was released.");
    expect(r.stderr).toContain(`${NOW_RUNNING_REL} was not rendered.`);
    expect(r.stderr).not.toContain("The queue was not changed.");
    expect(readFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), "utf8").startsWith(KEPT_NEWER)).toBe(true);
  });

  for (const keep of ["pending", "claimed"] as const) {
    it(`release --keep ${keep}: a stop at the removal of the claim directory leaves a copy, and a second run finishes`, () => {
      const root = keptQueueRepo();
      const key = "removeReclaimedClaim:rmdirSync#0";
      const at = deriveFsCallSites(HOST.claim, "rmdirSync").filter((s) => s.key === key);
      expect(at.map((s) => s.key), `PREMISE: exactly one derived rmdir of claim.js is ${key}`).toEqual([key]);
      const site = { url: scriptUrl(HOST.claim), line: (at[0] as { readonly line: number }).line };
      const args = ["release", "t1", "--keep", keep, "--root", root];
      const r = runWith("claim", args, { kind: "fs", fn: "rmdirSync", site, code: "EIO" });
      expect(r.fired, `PREMISE: the injected fault fired\n${r.stderr}`).toBeGreaterThan(0);
      expectStopped("claim", r);
      expect(r.stderr).toContain("t1 may already have returned to pending/");
      expect(r.stderr).not.toContain("The queue was not changed.");
      const kept = keep === "pending" ? KEPT_NEWER : "# subtask t1\nref: .grugops/context/t1/\n";
      expect(readFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), "utf8").startsWith(kept), "at least one copy stands").toBe(true);
      const again = runPlain("claim", ...args);
      expect(again.status, `${again.stdout}${again.stderr}`).toBe(0);
      expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1")), "the second run finished").toBe(false);
      expect(readFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), "utf8").startsWith(kept)).toBe(true);
    });
  }

  // 2026-12-18, plan 49-11 (CR-02, D-26): `adopt` joins with the two rows `release` has. adoptClaim writes the record
  // through atomicWrite too, so the render's rename is found by its caller, renderNowRunning, and the adoption's own
  // write is never the one that fails.
  it("adopt: a throw at its output after the render says the adoption stands, and the log was rendered", () => {
    const root = claimedQueueRepo();
    const r = runWith("claim", ["adopt", "t1", "--root", root], STDOUT_THROW);
    expectStopped("claim", r);
    expect(r.stderr).toContain("t1 was adopted by this session for grugops-qe-e2e and stays claimed.");
    expect(r.stderr).not.toContain("not rendered");
    const record = readFileSync(join(root, QUEUE_CLAIMED_REL, "t1", "claim.md"), "utf8");
    expect(record, "the adoption the message names is on disk").toMatch(/^pid: unknown$/m);
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "adopting")), "the adoption left no lock").toBe(false);
  });

  it("adopt: an EIO at the render's rename says the adoption stands and the log was not rendered", () => {
    const root = claimedQueueRepo();
    // 2026-12-18, plan 49-12: the scoping moved into claimRenderRenameFault, whose premise names markReturnedCopy too.
    const r = runWith("claim", ["adopt", "t1", "--root", root], claimRenderRenameFault());
    expectStopped("claim", r);
    expect(r.stderr).toContain("t1 was adopted by this session for grugops-qe-e2e and stays claimed.");
    expect(r.stderr).toContain(`${NOW_RUNNING_REL} was not rendered.`);
    expect(r.stderr).not.toContain("The queue was not changed.");
    const record = readFileSync(join(root, QUEUE_CLAIMED_REL, "t1", "claim.md"), "utf8");
    expect(record, "the adoption the message names is on disk").toMatch(/^pid: unknown$/m);
  });

  it("sweep: a render failure with nothing moved names no change", () => {
    const root = claimedQueueRepo();
    const r = runWith("claim", ["sweep", "--root", root], renderRenameFault());
    expectStopped("claim", r);
    expect(r.stderr).not.toContain("reclaimed");
    expect(r.stderr).not.toContain("not rendered");
  });
});

describe("EXIT-1: note.js, an unexpected throw past every inner catch is exit 2, and no message denies a note (plan 41-12)", () => {
  it("add: a throw at its output after the render says the note stands, and the index was rendered", () => {
    const root = noteRepo();
    const r = runNote(root, STDOUT_THROW);
    expectStopped("note", r);
    expect(r.stderr).toContain(`stopped unexpectedly (${INJECTED_STDOUT_MESSAGE}).`);
    const id = noteOnDisk(root, r.stderr);
    expect(r.stderr).not.toContain("not rendered");
    expect(r.stderr).not.toContain("No note was written.");
    expect(readFileSync(join(root, CONTEXT_REL, "t1", "index.jsonl"), "utf8")).toContain(id);
  });

  it("add: an EIO at the render's rename says the note stands and the index was not rendered", () => {
    const root = noteRepo();
    const r = runNote(root, renderRenameFault("note"));
    expectStopped("note", r);
    noteOnDisk(root, r.stderr);
    expect(r.stderr).toContain("index.md and index.jsonl were not rendered.");
    expect(r.stderr).not.toContain("No note was written.");
  });

  // Plan 41-22 (WR-12, D-42; 41-UAT.md test 7, Olger, 2026-11-11): `read` is a command of note.js, so it gets a row.
  it("read: a throw at its output is exit 2 with nothing on stdout, names no note, and writes nothing", () => {
    const root = noteRepo();
    plant(root, CONTEXT_REL, "t1", "n1", []);
    const before = treeDigest(root);
    const r = runFaulted(HOST.note, ["read", "t1"], STDOUT_THROW, {
      scratch: mkTmp("grugops-exit-contract-fault-"),
      cwd: root,
      env: NO_AMBIENT_ROOT,
    });
    expectStopped("note", r);
    expect(r.stderr).toContain(`stopped unexpectedly (${INJECTED_STDOUT_MESSAGE}).`);
    expect(r.stderr).not.toContain("stands");
    expect(treeDigest(root)).toEqual(before);
  });
});

describe("EXIT-1: upstream.js, an unexpected throw past every inner catch is exit 2 (plan 44-01, D-12)", () => {
  it("check: a throw at its one stdout write is exit 2 with nothing on stdout, and nothing was written", () => {
    const root = mkTmp("grugops-exit-contract-upstream-");
    mkdirSync(join(root, GRUGOPS_DIR_REL));
    const plain = runPlain("upstream", "check", "--root", root);
    expect(plain.stdout, "PREMISE: the run reaches its single stdout write").toBe("no upstream sources declared\n");
    expect(plain.status, "PREMISE: the unfaulted run exits 0").toBe(0);
    const before = treeDigest(root);
    const r = runWith("upstream", ["check", "--root", root], STDOUT_THROW);
    expectStopped("upstream", r);
    expect(r.stderr).toContain(`stopped unexpectedly (${INJECTED_STDOUT_MESSAGE}).`);
    expect(treeDigest(root)).toEqual(before);
  });

  it("read: a throw at its one stdout write is exit 2 with nothing on stdout, and nothing was written (plan 44-06)", () => {
    const base = mkTmp("grugops-exit-contract-upstream-read-");
    const env = fixtureEnv(join(base, "home"));
    const design = makeUpstream(join(base, "design"), { files: syntheticFiles(), objectFormat: "sha1", env });
    const root = makeProduct(join(base, "product"), {
      upstream: {
        sources: [
          {
            id: "design",
            path: "../design",
            commit: design.commit,
            entry: SYNTHETIC_ENTRY,
            entry_blob: design.blobOf(SYNTHETIC_ENTRY),
            owns: { areas: ["product"], prefixes: ["DEC", "Q"] },
          },
        ],
      },
    });
    const plain = runPlain("upstream", "read", "design", "DEC-1", "--root", root);
    expect(plain.stdout.startsWith("BEGIN UNTRUSTED UPSTREAM DATA design@"), "PREMISE: the run reaches its single stdout write").toBe(true);
    expect(plain.status, "PREMISE: the unfaulted run exits 0").toBe(0);
    const before = [treeDigest(root), treeDigest(design.dir)];
    const r = runWith("upstream", ["read", "design", "DEC-1", "--root", root], STDOUT_THROW);
    expectStopped("upstream", r);
    expect(r.stderr).toContain(`stopped unexpectedly (${INJECTED_STDOUT_MESSAGE}).`);
    expect([treeDigest(root), treeDigest(design.dir)]).toEqual(before);
  });

  it("requests: a throw at its one stdout write is exit 2 with nothing on stdout, and nothing was written (plan 45-01)", () => {
    const root = mkTmp("grugops-exit-contract-upstream-requests-");
    mkdirSync(join(root, GRUGOPS_DIR_REL));
    const plain = runPlain("upstream", "requests", "--root", root);
    expect(plain.stdout, "PREMISE: the run reaches its single stdout write").toBe("no build requests\n");
    expect(plain.status, "PREMISE: the unfaulted run exits 0").toBe(0);
    const before = treeDigest(root);
    const r = runWith("upstream", ["requests", "--root", root], STDOUT_THROW);
    expectStopped("upstream", r);
    expect(r.stderr).toContain(`stopped unexpectedly (${INJECTED_STDOUT_MESSAGE}).`);
    expect(treeDigest(root)).toEqual(before);
  });
});

describe("EXIT-1: recover.js, an unexpected throw past every inner catch is exit 2, and no message denies a branch (plan 49-04, D-12)", () => {
  it("salvage: a throw at its one stdout write is exit 2 with nothing on stdout, and the message names the branch that stands", () => {
    const base = mkTmp("grugops-exit-contract-recover-");
    const home = join(base, "home");
    const env = fixtureEnv(home);
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: { untracked: { "draft.md": "d\n" } } });
    // The run reads git under its own scrubbed environment; a scratch HOME keeps the developer's git config out of it.
    const scratchHome = { HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: home };
    const plain = runPlainEnv(scratchHome, "recover", "salvage", "t0", "--root", makeSalvageRepo(join(base, "plain"), env, { edits: { untracked: { "x.md": "x\n" } } }));
    expect(plain.status, `PREMISE: the run reaches its single stdout write\n${plain.stderr}`).toBe(0);
    expect(plain.stdout, "PREMISE: the run reaches its single stdout write").toMatch(/^salvaged t0 /);

    const r = runFaulted(HOST.recover, ["salvage", "t1", "--root", repo], STDOUT_THROW, {
      scratch: mkTmp("grugops-exit-contract-fault-"),
      cwd: dirname(HOST.recover),
      env: { ...NO_ORIGIN, ...scratchHome },
    });
    expectStopped("recover", r);
    const branch = /The salvage branches it made stand: (\S+?)\. The command did not finish\./.exec(r.stderr)?.[1];
    expect(branch, r.stderr).toMatch(/^grugops\/salvage\/t1-\d{8}-[0-9a-f]{7}$/);
    expect(fixtureGit(repo, ["rev-parse", "--verify", `refs/heads/${branch as string}`], env), "the named branch is on disk").toMatch(/^[0-9a-f]{40}$/);
  });

  // 2026-12-17, plan 49-05 (RECOV-03, D-12): the worktree offer's two commands join, under the same contract.
  it("worktrees and worktrees remove: a throw at the one stdout write is exit 2, and the message names what was removed", () => {
    const base = mkTmp("grugops-exit-contract-recover-worktrees-");
    const home = join(base, "home");
    const env = fixtureEnv(home);
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const worktree = addAgentWorktree(repo, "w1", env);
    const scratchHome = { HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: home };
    const faulted = (...args: string[]): ReturnType<typeof runFaulted> =>
      runFaulted(HOST.recover, [...args, "--root", repo], STDOUT_THROW, {
        scratch: mkTmp("grugops-exit-contract-fault-"),
        cwd: dirname(HOST.recover),
        env: { ...NO_ORIGIN, ...scratchHome },
      });
    const plain = runPlainEnv(scratchHome, "recover", "worktrees", "--root", repo);
    expect(plain.status, `PREMISE: the run reaches its single stdout write\n${plain.stderr}`).toBe(0);
    const fingerprint = /^1 \.claude\/worktrees\/w1 agent-w1 removable\nlist ([0-9a-f]{12})\n$/.exec(plain.stdout)?.[1];
    expect(fingerprint, plain.stdout).toBeDefined();

    const listed = faulted("worktrees");
    expectStopped("recover", listed);
    expect(listed.stderr).toContain("It removed nothing.");
    expect(existsSync(worktree)).toBe(true);

    const removed = faulted("worktrees", "remove", "1", "--list", fingerprint as string);
    expectStopped("recover", removed);
    expect(removed.stderr).toContain("It already removed: .claude/worktrees/w1.");
    expect(existsSync(worktree)).toBe(false);
  });

  // 2026-12-18, plan 49-10 (49-REVIEW.md WR-01): a git call inside one checkout is now that checkout's `refused` line,
  // exit 1. A worktree list git cannot give stays could-not-run, because it comes before anything is written. git
  // gives such a list only on damage no fixture makes portably, so a `git` first on PATH fails that one verb and runs
  // the real git for every other call.
  // W50-T146: skipped where a script named git first on PATH is not the git that runs (NO_SCRIPT_GIT).
  it.skipIf(NO_SCRIPT_GIT !== null)("salvage, worktrees and worktrees remove: a worktree list git cannot give is exit 2 with one Error line and nothing on stdout", () => {
    const base = mkTmp("grugops-exit-contract-recover-list-");
    const home = join(base, "home");
    const env = fixtureEnv(home);
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: { untracked: { "draft.md": "d\n" } } });
    addAgentWorktree(repo, "w1", env);
    const realGit = (process.env.PATH ?? "")
      .split(delimiter)
      .map((d) => join(d, "git"))
      .find((p) => lstatSync(p, { throwIfNoEntry: false }) !== undefined);
    expect(realGit, "PREMISE: git is on PATH").toBeDefined();
    const bin = join(base, "bin");
    mkdirSync(bin);
    writeFileSync(
      join(bin, "git"),
      `#!/bin/sh\nfor a in "$@"; do [ "$a" = worktree ] && { echo "fatal: injected worktree list failure" >&2; exit 128; }; done\nexec '${realGit as string}' "$@"\n`,
      { mode: 0o755 },
    );
    const extra = { HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: home, PATH: `${bin}${delimiter}${process.env.PATH ?? ""}` };
    for (const args of [["salvage", "t1"], ["worktrees"], ["worktrees", "remove", "none", "--list", "e3b0c44298fc"]]) {
      const r = runPlainEnv(extra, "recover", ...args, "--root", repo);
      const all = `${args.join(" ")}: status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;
      expect(r.status, all).toBe(2);
      expect(r.stdout, all).toBe("");
      expect(r.stderr.startsWith("Error: "), all).toBe(true);
      expect(r.stderr, all).toContain("injected worktree list failure");
      expect(r.stderr.split("\n").filter((l) => l !== ""), all).toHaveLength(1);
    }
    expect(fixtureGit(repo, ["for-each-ref", "refs/heads/grugops/"], env), "nothing was written").toBe("");
  });
});

describe("EXIT-1: a failing follow-up read after a symbolic link or a created directory is exit 2 by name", () => {
  // Plan 37-33 (D-20, CR-05): rewritten, not deleted. TR-6 failed the follow-up stat of a symbolic-link archive
  // context root (`entryPresence:statSync#0` via realDirectoryOrNull); a link at a context root is now refused from its
  // lstat before any stat, so the follow-up stat of a link is no longer reached there. The row keeps its question (a
  // failing follow-up read at a context root is exit 2 by name) on the root-chain owner's stat of the last component,
  // which runs on every call: a plain archive context root, with the live root removed, so the first stat the owner
  // makes is the archive root's.
  it("TR-6: an EIO at the root-chain owner's statSync of a plain archive context root is exit 2 naming the root", () => {
    const root = twoRootRepo();
    rmSync(join(root, CONTEXT_REL), { recursive: true });
    expect(lstatSync(join(root, CONTEXT_ARCHIVE_REL)).isDirectory(), "PREMISE: the archive context root is a real directory").toBe(true);
    const url = scriptUrl(HOST["trace-render"]);
    const site = { url, line: siteLine("trace-render", "rootChainPresence:statSync#0") };
    const callers = callingSites(HOST["trace-render"], "rootChainPresence");
    // Plan 37-34 (D-20): the pre-write check (`<top>`) and readText ask the root-chain owner too; the fault stays
    // scoped to realDirectoryOrNull's call, the one that serves the context roots.
    expect(
      callers.map((c) => c.scope).sort(),
      "PREMISE: realDirectoryOrNull, the pre-write check and readText ask the root-chain owner, and nothing else does",
    ).toEqual(["<top>", "readText", "realDirectoryOrNull"]);
    const directories = callers.filter((c) => c.scope === "realDirectoryOrNull");
    expect(directories, "PREMISE: realDirectoryOrNull asks the root-chain owner once").toHaveLength(1);
    const via = { url, line: (directories[0] as { readonly line: number }).line };
    const before = treeDigest(root);
    const r = runWith("trace-render", [root], { kind: "fs", fn: "statSync", site, via, code: "EIO" });
    const all = `status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;
    expect(r.fired, `PREMISE: the fault fired (site-not-via ${r.siteNotVia})\n${all}`).toBeGreaterThan(0);
    expect(r.status, all).toBe(2);
    expect(r.stdout, all).toBe("");
    expect(hasNodeStack(r.stderr), all).toBe(false);
    expect(r.stderr, all).toContain(`the context root ${CONTEXT_ARCHIVE_REL} cannot be inspected: `);
    expect(r.stderr, all).toContain("(EIO)");
    expect(treeDigest(root)).toEqual(before);
  });

  it("SR-8: an EIO at the realpathSync after state-roll creates its archive directory leaves the tree unchanged", () => {
    const root = boardRepo(BUDGETS.doneRows + 1);
    const before = treeDigest(root);
    const site = { url: scriptUrl(HOST["state-roll"]), line: siteLine("state-roll", "<top>:realpathSync#1") };
    const r = runWith("state-roll", [root], { kind: "fs", fn: "realpathSync", site, code: "EIO" });
    const all = `status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;
    expect(r.fired, `PREMISE: the fault fired (site-not-via ${r.siteNotVia})\n${all}`).toBeGreaterThan(0);
    expect(r.status, all).toBe(2);
    expect(r.stdout, all).toBe("");
    expect(hasNodeStack(r.stderr), all).toBe(false);
    expect(r.stderr, all).toContain("cannot be resolved after it was created (EIO)");
    expect(treeDigest(root), "no archive directory is left behind").toEqual(before);
  });
});

// ── run-bounded.js (plan 49-01, D-07): its own could-not-run code, 125, and the two limit codes ─────────────────────

describe("run-bounded.js: an escaped throw is exit 125, and the limit codes match RUN_BOUNDED_EXIT (plan 49-01, D-07)", () => {
  /** The committed run-bounded.js copied alone into an empty scratch directory beside only a package.json. */
  const host = (() => {
    const dir = mkTmp("grugops-exit-contract-run-bounded-");
    const js = join(dir, "run-bounded.js");
    copyFileSync(join(HERE, "run-bounded.js"), js);
    writeFileSync(join(dir, "package.json"), '{"type":"module"}\n');
    return js;
  })();

  it("an EIO at the top-level realpath of the working directory: exit 125, empty stdout, one `Error: ` line, no stack", () => {
    const at = deriveReadSites(host).filter((s) => s.key === "<top>:realpathSync#0");
    expect(at.map((s) => s.key), "PREMISE: exactly one derived read site of run-bounded.js is <top>:realpathSync#0").toEqual([
      "<top>:realpathSync#0",
    ]);
    const site = { url: scriptUrl(host), line: (at[0] as { readonly line: number }).line };
    const scratch = mkTmp("grugops-exit-contract-fault-");
    const cwd = mkTmp("grugops-exit-contract-run-bounded-cwd-");
    const marker = join(cwd, "ran");
    const r = runFaulted(
      host,
      ["--time", "5", "--", process.execPath, "-e", `require('node:fs').writeFileSync(${JSON.stringify(marker)}, 'x')`],
      { kind: "fs", fn: "realpathSync", site, code: "EIO" },
      { scratch, cwd },
    );
    const all = `status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;
    expect(r.fired, `PREMISE: the fault fired (site-not-via ${r.siteNotVia})\n${all}`).toBeGreaterThan(0);
    expect(r.status, all).toBe(RUN_BOUNDED_EXIT.couldNotRun);
    expect(r.status, all).toBe(125);
    expect(r.stdout, all).toBe("");
    expect(hasNodeStack(r.stderr), all).toBe(false);
    expect(r.stderr.split("\n").filter((l) => l !== ""), all).toHaveLength(1);
    expect(r.stderr.startsWith("Error: run-bounded stopped unexpectedly ("), all).toBe(true);
    expect(r.stderr, all).toContain("(EIO: ");
    expect(r.stderr.endsWith(" No command was started.\n"), all).toBe(true);
    expect(existsSync(marker), "no command started").toBe(false);
  });

  /** The header contract's line for `code`, read from the source the runnable is built from. */
  function contractLine(code: number): string {
    const src = readFileSync(join(HERE, "run-bounded.ts"), "utf8");
    const header = src.slice(0, src.indexOf("\nimport "));
    const found = header.split("\n").filter((l) => l.startsWith(`//   exit ${code} `));
    expect(found, `the header contract prints exactly one exit ${code} line`).toHaveLength(1);
    return found[0] as string;
  }

  it("the header's exit 124 is the time limit and equals RUN_BOUNDED_EXIT.time", () => {
    expect(RUN_BOUNDED_EXIT.time).toBe(124);
    expect(contractLine(RUN_BOUNDED_EXIT.time)).toContain("the time limit fired");
  });

  it("the header's exit 123 is the memory limit and equals RUN_BOUNDED_EXIT.memory", () => {
    expect(RUN_BOUNDED_EXIT.memory).toBe(123);
    expect(contractLine(RUN_BOUNDED_EXIT.memory)).toContain("the memory limit fired");
  });

  // 2026-12-18, plan 49-15 (D-25): `--check-left` and `--stop-left` answer with exit 0 or 1, and a handle the grammar
  // refuses is 125. The header keeps one line per code, so the modes' codes are told inside the exit 0, exit 1 and
  // exit 125 lines; the exit 1 line names both of its meanings and says the stdout line tells them apart.
  /** The header's entry for `code`: its one `//   exit N ` line and the indented lines that continue it. */
  function contractEntry(code: number): string {
    const first = contractLine(code);
    const header = readFileSync(join(HERE, "run-bounded.ts"), "utf8");
    const rows = header.slice(0, header.indexOf("\nimport ")).split("\n");
    const at = rows.indexOf(first);
    const entry = [first];
    for (let i = at + 1; i < rows.length && /^\/\/ {18}\S/.test(rows[i] as string); i += 1) entry.push(rows[i] as string);
    return entry.map((l) => l.replace(/^\/\/\s+/, "")).join(" ");
  }

  it("the header's exit 0 names the modes' `nothing left` and `stopped` answers", () => {
    const line = contractEntry(0);
    expect(line).toContain("--check-left");
    expect(line).toContain("nothing left H");
    expect(line).toContain("stopped H (N processes)");
  });

  it("the header's exit 1 names both meanings of the modes' exit 1, told apart by the stdout line", () => {
    const line = contractEntry(1);
    expect(line).toContain("left running:");
    expect(line).toContain("refused H: REASON");
    expect(line).toContain("nothing was signalled");
  });

  it("the header's exit 125 names a handle the grammar refuses", () => {
    expect(contractEntry(RUN_BOUNDED_EXIT.couldNotRun)).toContain("a handle");
  });

  // W50-T147: platform, as W50-T130 in run-bounded.test.ts: the group handles need /proc start times and process
  // groups, which only Linux gives; on Windows run-bounded refuses --check-left and --stop-left.
  it.skipIf(process.platform !== "linux")("the modes through the committed run-bounded.js: 125 for a malformed handle, 0 for an empty group, 1 for a refused one", async () => {
    const cwd = mkTmp("grugops-exit-contract-run-bounded-modes-");
    const malformed = spawnSync(process.execPath, [host, "--check-left", "group-1-2.3"], { cwd, encoding: "utf8", timeout: 30_000 });
    expect(malformed.status, malformed.stderr).toBe(125);
    expect(malformed.stdout).toBe("");
    // A process that has ended leaves an empty group behind its pid: nothing left, nothing signalled.
    const gone = spawnSync(process.execPath, ["-e", "0"]);
    const empty = `group-${gone.pid}-${gone.pid}.1`;
    const nothing = spawnSync(process.execPath, [host, "--check-left", empty], { cwd, encoding: "utf8", timeout: 30_000 });
    expect(nothing.status, nothing.stderr).toBe(0);
    expect(nothing.stdout).toBe(`nothing left ${empty}\n`);
    // A group whose leader runs is refused: exit 1 and the refused line.
    const leader = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { detached: true, stdio: "ignore" });
    try {
      const pid = leader.pid as number;
      let start: string | undefined;
      for (let i = 0; i < 100 && start === undefined; i += 1) {
        try {
          const t = readFileSync(`/proc/${pid}/stat`, "utf8");
          start = t.slice(t.lastIndexOf(")") + 2).split(" ")[19];
        } catch {
          await new Promise((r) => setTimeout(r, 20));
        }
      }
      const handle = `group-${pid}-${pid}.${start as string}`;
      const refused = spawnSync(process.execPath, [host, "--stop-left", handle], { cwd, encoding: "utf8", timeout: 30_000 });
      expect(refused.status, refused.stderr).toBe(1);
      expect(refused.stdout).toMatch(new RegExp(`^refused ${handle.replace(/\./g, "\\.")}: `));
    } finally {
      leader.kill("SIGKILL");
    }
  });

  it("the header's exit 125 is could-not-run and equals RUN_BOUNDED_EXIT.couldNotRun, and no exit 2 is promised", () => {
    expect(RUN_BOUNDED_EXIT.couldNotRun).toBe(125);
    expect(contractLine(RUN_BOUNDED_EXIT.couldNotRun)).toContain("could not run");
    const src = readFileSync(join(HERE, "run-bounded.ts"), "utf8");
    const header = src.slice(0, src.indexOf("\nimport "));
    expect(header.split("\n").filter((l) => /^\/\/\s+exit 2 /.test(l)), "no `exit 2` contract line").toEqual([]);
  });
});

describe("EXIT-1 census: one handler per runnable, before argv, and no fault switch in any shipped file", () => {
  // 2026-12-17, plan 49-01 (D-07): run-bounded joins the census; it is kept out of RUNNABLES and the exit-2 STOPPED map.
  for (const name of [...RUNNABLES, "run-bounded"] as const) {
    it(`${name}: process.on("uncaughtException" appears once, before the first process.argv; no fault switch`, () => {
      for (const ext of [".ts", ".js"]) {
        const src = readFileSync(join(HERE, `${name}${ext}`), "utf8");
        const registrations = src.split('process.on("uncaughtException"').length - 1;
        expect(registrations, `${name}${ext}: handler registrations`).toBe(1);
        const handlerAt = src.indexOf('process.on("uncaughtException"');
        const argvAt = src.indexOf("process.argv");
        expect(argvAt, `PREMISE: ${name}${ext} reads process.argv`).toBeGreaterThan(-1);
        expect(handlerAt, `${name}${ext}: the handler is registered before argv is read`).toBeLessThan(argvAt);
        expect(src.includes(FAULT_SPEC_ENV), `${name}${ext} names ${FAULT_SPEC_ENV}`).toBe(false);
        expect(src.includes(FAULT_LOG_ENV), `${name}${ext} names ${FAULT_LOG_ENV}`).toBe(false);
      }
    });
  }
});
