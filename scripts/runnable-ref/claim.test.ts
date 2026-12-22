// claim.test.ts — the host queue tool (phase 41, plan 41-03, RUN-01, RUN-05, D-01, D-02, D-08, D-13).
//
// Every case runs the COMMITTED claim.js copied ALONE into an empty temporary directory beside only a package.json,
// with no node_modules and no sibling script reachable: the host emulation that proves the file imports `node:`
// builtins only. Every repository it acts on is an mkdtempSync directory built from the imported state-layout
// constants, never this repository's own tree. The rules themselves are unit cases in scripts/claim.test.ts; these
// cases prove the same rules run on a host, through the CLI contract of plan 41-03.
//
//   exit 0 → the command did its work; stdout holds its one line
//   exit 1 → an outcome to act on: `lost TASK`, `not-done TASK: ...`
//   exit 2 → could not run or refused, with nothing on stdout and one `Error: ` line on stderr

import { describe, it, expect, afterAll } from "vitest";
import { spawn, spawnSync } from "node:child_process";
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
  utimesSync,
  writeFileSync,
} from "node:fs";
import { hostname, tmpdir } from "node:os";
import { join } from "node:path";
import { hostCapabilityOrSkip, skipLine, stageNameOrSkip, stageShapeOrSkip, stageSymlinkOrSkip } from "../check-platform-shapes.js";
import { hostId } from "../claim.js";
import * as ctxio from "../context-io.js";
import { treeDigest } from "../fault-inject.test-support.js";
import { CONSULT_ADAPTER_PREFIX, CONSULT_LENS_SLOTS, lensAdapterSlot, parseLensThread, renderLensThread } from "../consult-model.js";
import { AGENT_ADAPTER_PREFIX } from "../kit-model.js";
import {
  CONTEXT_REL,
  GRUGOPS_DIR_REL,
  QUEUE_CLAIMED_REL,
  QUEUE_DONE_REL,
  QUEUE_PENDING_REL,
  QUEUE_REL,
} from "../../install/state-layout.js";

const CLAIM_JS = join(import.meta.dirname, "claim.js");
const NOW_RUNNING_REL = `${QUEUE_REL}/now-running.md`;

const tmpRoots: string[] = [];
afterAll(() => {
  for (const d of tmpRoots) rmSync(d, { recursive: true, force: true });
});

function mkTmp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  tmpRoots.push(d);
  return d;
}

/** The committed .js, copied alone into an empty directory beside only a package.json. */
function hostCopy(): string {
  const host = mkTmp("grugops-claim-host-");
  const js = join(host, "claim.js");
  copyFileSync(CLAIM_JS, js);
  writeFileSync(join(host, "package.json"), '{"type":"module"}\n');
  return js;
}

const HOST_JS = hostCopy();

interface Ran {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/**
 * This process's environment without the two names claim.js reads for a claim's origin (plan 49-03, D-08). The tests
 * run inside a Claude Code session, which sets both, and from a terminal neither is set, so no case inherits them
 * (49-RESEARCH.md Pitfall 4). A case that needs a pid passes it through `runEnv`.
 */
const HOST_ENV: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(process.env).filter(
    (entry): entry is [string, string] =>
      entry[1] !== undefined && !["CLAUDE_PID", "CLAUDE_CODE_SESSION_ID"].includes(entry[0]),
  ),
);

/**
 * A process id that names no process for the whole run: the largest multiple of 4 the claim grammar records (PID_MAX in
 * scripts/claim.ts is 2^31 - 1). It was the pid of a child started and awaited, but Windows hands a freed pid to a new
 * process at once, so on windows-latest a later adopt or sweep child could hold it and the claim read `live` (plan
 * 50-05, W50-T190). Linux caps pids at 2^22 and Windows far below 2^31, so signal 0 answers ESRCH everywhere.
 */
const GONE_PID = "2147483644";

/** The host copy run with its working directory in `cwd`, with no origin names in its environment. */
function run(cwd: string, ...args: string[]): Ran {
  return runEnv({}, cwd, ...args);
}

/** The host copy run with `extra` added to the environment of `run`. */
function runEnv(extra: Readonly<Record<string, string>>, cwd: string, ...args: string[]): Ran {
  const r = spawnSync(process.execPath, [HOST_JS, ...args], {
    encoding: "utf8",
    cwd,
    env: { ...HOST_ENV, ...extra },
    timeout: 15_000,
  });
  expect(r.error, "the program did not finish in bounded time").toBeUndefined();
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** The host copy started without waiting, so two can run at once. */
function runAsync(cwd: string, ...args: string[]): Promise<Ran> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [HOST_JS, ...args], { cwd, env: { ...HOST_ENV } });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d: Buffer) => (stdout += d.toString("utf8")));
    child.stderr.on("data", (d: Buffer) => (stderr += d.toString("utf8")));
    child.on("error", reject);
    child.on("close", (status) => resolve({ status, stdout, stderr }));
  });
}

/** A repository with a `.grugops/` directory and no queue. */
function bareRepo(): string {
  const root = mkTmp("grugops-claim-repo-");
  mkdirSync(join(root, GRUGOPS_DIR_REL));
  return root;
}

/** A repository whose pending stage holds each of `tasks`. */
function repo(...tasks: string[]): string {
  const root = bareRepo();
  mkdirSync(join(root, QUEUE_PENDING_REL), { recursive: true });
  for (const task of tasks) writeFileSync(join(root, QUEUE_PENDING_REL, `${task}.md`), subtask(task));
  return root;
}

function subtask(task: string): string {
  return `# subtask ${task}\nref: .grugops/context/${task}/\n`;
}

/**
 * Asserts that pending/<task>.md holds the subtask and then one `returned:` line with an ISO time: what `sweep` and
 * `release` return (plan 49-12, WR-10, D-26).
 */
function expectReturnedSubtask(root: string, task: string, before: string = subtask(task)): void {
  const text = readFileSync(join(root, QUEUE_PENDING_REL, `${task}.md`), "utf8");
  expect(text.startsWith(before), text).toBe(true);
  expect(text.slice(before.length), text).toMatch(/^returned: \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z\n$/);
}

/** The rows of the rendered table under its header, one string per row. */
function rows(root: string): string[] {
  const lines = readFileSync(join(root, NOW_RUNNING_REL), "utf8").split("\n");
  const header = lines.indexOf("| --- | --- | --- | --- | --- |");
  expect(header, "PREMISE: the render holds its table").toBeGreaterThan(0);
  return lines.slice(header + 1).filter((l) => l !== "");
}

/** The exit-2 shape: exit 2, an empty stdout, one line on stderr that starts `Error: `. */
function expectRefused(r: Ran, ...phrases: string[]): void {
  const all = `status ${String(r.status)}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;
  expect(r.status, all).toBe(2);
  expect(r.stdout, all).toBe("");
  expect(r.stderr.startsWith("Error: "), all).toBe(true);
  expect(r.stderr.endsWith("\n"), all).toBe(true);
  expect(r.stderr.trimEnd().split("\n"), all).toHaveLength(1);
  for (const phrase of phrases) expect(r.stderr, all).toContain(phrase);
}

describe("claim TASK --by ADAPTER (RUN-05, D-01, D-02, D-08)", () => {
  it("claims a pending subtask, prints one line, exits 0 and renders the row", () => {
    const root = repo("t1");
    const r = run(root, "claim", "t1", "--by", "grugops-qe-e2e");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("claimed t1 by grugops-qe-e2e\n");
    expect(r.status).toBe(0);
    expect(existsSync(join(root, QUEUE_PENDING_REL, "t1.md"))).toBe(false);
    expect(readFileSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"), "utf8")).toBe(subtask("t1"));
    const claim = readFileSync(join(root, QUEUE_CLAIMED_REL, "t1", "claim.md"), "utf8");
    expect(claim).toContain("by: grugops-qe-e2e\n");
    expect(claim).toContain("agent: grugops-qe-e2e\n");
    const [row, ...rest] = rows(root);
    expect(rest).toEqual([]);
    expect(row).toContain("| t1 | grugops-qe-e2e | grugops-qe-e2e |");
  });

  it("records --level in the claim and shows it in the render (D-03)", () => {
    const root = repo("t1");
    const r = run(root, "claim", "t1", "--by", "grugops-software-engineer-mid", "--level", "mid");
    expect(r.status, r.stderr).toBe(0);
    expect(readFileSync(join(root, QUEUE_CLAIMED_REL, "t1", "claim.md"), "utf8")).toContain("level: mid\n");
    expect(rows(root)[0]).toContain("| mid |");
  });

  it("creates the stage directories the installer does not seed", () => {
    const root = repo("t1");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL))).toBe(false);
    expect(run(root, "claim", "t1", "--by", "grugops-qe-e2e").status).toBe(0);
    expect(lstatSync(join(root, QUEUE_CLAIMED_REL)).isDirectory()).toBe(true);
    expect(lstatSync(join(root, QUEUE_DONE_REL)).isDirectory()).toBe(true);
  });

  it("a second claim prints `lost t1`, exits 1 and leaves claim.md unchanged", () => {
    const root = repo("t1");
    expect(run(root, "claim", "t1", "--by", "grugops-qe-e2e").status).toBe(0);
    const record = join(root, QUEUE_CLAIMED_REL, "t1", "claim.md");
    const before = readFileSync(record, "utf8");
    const render = readFileSync(join(root, NOW_RUNNING_REL), "utf8");
    const r = run(root, "claim", "t1", "--by", "grugops-security");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("lost t1\n");
    expect(r.status).toBe(1);
    expect(readFileSync(record, "utf8")).toBe(before);
    expect(readFileSync(join(root, NOW_RUNNING_REL), "utf8")).toBe(render);
  });

  // Plan 41-01 owns the order inside claimPending; this proves it across processes: a lost race reads as
  // `lost`, never as a missing subtask.
  it("two claims started together on one task give exactly one winner and one `lost`", async () => {
    for (let round = 0; round < 6; round += 1) {
      const root = repo("t1");
      const both = await Promise.all([
        runAsync(root, "claim", "t1", "--by", "grugops-qe-e2e"),
        runAsync(root, "claim", "t1", "--by", "grugops-security"),
      ]);
      const all = JSON.stringify(both);
      expect(both.map((r) => r.status).sort(), all).toEqual([0, 1]);
      expect(both.find((r) => r.status === 1)?.stdout, all).toBe("lost t1\n");
      expect(rows(root), all).toHaveLength(1);
    }
  });

  const refusals: readonly { name: string; args: readonly string[]; phrase: string }[] = [
    { name: "a task name with a path separator", args: ["claim", "a/b", "--by", "x"], phrase: "invalid task name" },
    { name: "a task name of two dots", args: ["claim", "..", "--by", "x"], phrase: "invalid task name" },
    { name: "an empty task name", args: ["claim", "", "--by", "x"], phrase: "invalid task name" },
    { name: "a missing --by", args: ["claim", "t1"], phrase: "--by" },
    { name: "--by with no value", args: ["claim", "t1", "--by"], phrase: "--by" },
    { name: "--by taking the next flag as its value", args: ["claim", "t1", "--by", "--level", "mid"], phrase: "--by" },
    { name: "an empty --by", args: ["claim", "t1", "--by", ""], phrase: "the claim owner is empty" },
    { name: "a --by with a space", args: ["claim", "t1", "--by", "a b"], phrase: "is not a plain name" },
    { name: "a level outside the closed set", args: ["claim", "t1", "--by", "x", "--level", "staff"], phrase: "junior, mid, senior" },
    { name: "a task with no pending subtask", args: ["claim", "absent", "--by", "x"], phrase: "no subtask at pending/absent.md" },
  ];

  for (const c of refusals) {
    it(`refuses ${c.name}: exit 2, an empty stdout, one line and no claim directory`, () => {
      const root = repo("t1");
      expectRefused(run(root, ...c.args), c.phrase);
      const claimed = join(root, QUEUE_CLAIMED_REL);
      expect(existsSync(claimed) ? readdirSync(claimed) : []).toEqual([]);
      expect(existsSync(join(root, QUEUE_PENDING_REL, "t1.md"))).toBe(true);
    });
  }

  it("refuses a task already in done/, and moves nothing", () => {
    const root = repo("t1");
    mkdirSync(join(root, QUEUE_DONE_REL));
    writeFileSync(join(root, QUEUE_DONE_REL, "t1.md"), subtask("t1"));
    expectRefused(run(root, "claim", "t1", "--by", "x"), "already exists");
    expect(readdirSync(join(root, QUEUE_CLAIMED_REL))).toEqual([]);
    expect(existsSync(join(root, QUEUE_PENDING_REL, "t1.md"))).toBe(true);
  });

  for (const by of ["grugops-orchestrator", "ORCHESTRATOR", "Grugops-Orchestrator"]) {
    it(`refuses --by ${by}: the Orchestrator never owns a claim (D-13)`, () => {
      const root = repo("t1");
      expectRefused(run(root, "claim", "t1", "--by", by), "the Orchestrator never owns a claim");
      expect(readdirSync(join(root, QUEUE_CLAIMED_REL))).toEqual([]);
    });
  }

  it("removes a control character from a task name it prints (V7)", () => {
    const root = repo("t1");
    const r = run(root, "claim", "bad\u0007na\u009bme", "--by", "x");
    expectRefused(r, "badname");
    expect(r.stderr).not.toContain("\u0007");
    expect(r.stderr).not.toContain("\u009b");
  });
});

describe("now-running (D-02)", () => {
  it("renders the table, prints one line and exits 0", () => {
    const root = repo("t1");
    expect(run(root, "claim", "t1", "--by", "grugops-qe-e2e").status).toBe(0);
    rmSync(join(root, NOW_RUNNING_REL));
    const r = run(root, "now-running");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe(`rendered ${NOW_RUNNING_REL}\n`);
    expect(r.status).toBe(0);
    expect(rows(root)).toHaveLength(1);
  });

  it("renders a header-only table for an empty queue, creating the queue first", () => {
    const root = bareRepo();
    expect(run(root, "now-running").status).toBe(0);
    expect(rows(root)).toEqual([]);
  });

  it("refuses a positional task", () => {
    expectRefused(run(repo(), "now-running", "t1"), "Usage:");
  });
});

describe("the root is a boundary (T-41-08, T-41-09)", () => {
  it("a directory with no .grugops/ is refused and gains no stray queue", () => {
    const root = mkTmp("grugops-claim-wrong-cwd-");
    for (const args of [["claim", "t1", "--by", "x"], ["now-running"]]) {
      expectRefused(run(root, ...args), GRUGOPS_DIR_REL, "--root");
      expect(readdirSync(root)).toEqual([]);
    }
  });

  it("--root DIR acts on DIR from any working directory", () => {
    const root = repo("t1");
    const elsewhere = mkTmp("grugops-claim-elsewhere-");
    const r = run(elsewhere, "claim", "t1", "--by", "grugops-qe-e2e", "--root", root);
    expect(r.stdout).toBe("claimed t1 by grugops-qe-e2e\n");
    expect(r.status).toBe(0);
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "claim.md"))).toBe(true);
    expect(readdirSync(elsewhere)).toEqual([]);
  });

  it("refuses a --root that does not resolve, and an empty --root", () => {
    const root = repo("t1");
    expectRefused(run(root, "now-running", "--root", join(root, "absent")), "cannot be resolved");
    expectRefused(run(root, "now-running", "--root", ""), "--root");
  });

  it("refuses a .grugops that is a regular file", () => {
    const root = mkTmp("grugops-claim-file-state-");
    writeFileSync(join(root, GRUGOPS_DIR_REL), "");
    expectRefused(run(root, "now-running"), GRUGOPS_DIR_REL);
  });

  it("refuses a symlinked .grugops/queue by name, and writes nothing through it", (ctx) => {
    const root = bareRepo();
    const outside = mkTmp("grugops-claim-outside-");
    const skipped = stageSymlinkOrSkip(
      outside,
      join(root, QUEUE_REL),
      "symlink leaving the repository root",
      "scripts/runnable-ref/claim.test.ts: the queue directory (plan 41-03)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T229: ${skipLine(skipped, "scripts/runnable-ref/state-roll.test.ts's archive link case (the same rule)")}`);
    }
    for (const args of [["claim", "t1", "--by", "x"], ["now-running"]]) {
      expectRefused(run(root, ...args), `${QUEUE_REL} is a symbolic link`);
      expect(lstatSync(join(root, QUEUE_REL)).isSymbolicLink()).toBe(true);
      expect(readdirSync(outside)).toEqual([]);
    }
  });

  it("refuses a stage directory that is a regular file, by name", () => {
    const root = repo("t1");
    writeFileSync(join(root, QUEUE_CLAIMED_REL), "");
    expectRefused(run(root, "claim", "t1", "--by", "x"), QUEUE_CLAIMED_REL, "is not a directory");
    expect(existsSync(join(root, QUEUE_PENDING_REL, "t1.md"))).toBe(true);
  });
});

describe("the command line (D-08)", () => {
  it("a missing subcommand exits 2 with the usage line", () => {
    expectRefused(run(repo()), "Usage: node claim.js");
  });

  it("an unknown subcommand exits 2 with the usage line", () => {
    expectRefused(run(repo(), "steal", "t1"), "steal", "Usage: node claim.js");
  });

  it("an unknown flag exits 2 with the usage line", () => {
    expectRefused(run(repo("t1"), "claim", "t1", "--by", "x", "--force"), "--force", "Usage: node claim.js");
  });

  it("a flag that belongs to another command exits 2", () => {
    expectRefused(run(repo(), "now-running", "--by", "x"), "--by", "Usage: node claim.js");
  });

  it("a repeated flag exits 2", () => {
    expectRefused(run(repo("t1"), "claim", "t1", "--by", "x", "--by", "y"), "--by", "more than once");
  });

  it("a second positional exits 2", () => {
    expectRefused(run(repo("t1", "t2"), "claim", "t1", "t2", "--by", "x"), "Usage: node claim.js");
  });
});

describe("a stop never denies a change that stands (EXIT-1)", () => {
  it("a render that fails after the claim exits 2, says the claim stands and leaves it in place", () => {
    const root = repo("t1");
    mkdirSync(join(root, NOW_RUNNING_REL), { recursive: true });
    writeFileSync(join(root, NOW_RUNNING_REL, "keeps-the-directory-full"), "");
    const r = run(root, "claim", "t1", "--by", "grugops-qe-e2e");
    expectRefused(r, "the queue tool stopped unexpectedly", "t1 was claimed by grugops-qe-e2e", "The command did not finish.");
    expect(r.stderr).not.toContain("The queue was not changed.");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "claim.md"))).toBe(true);
  });

  it("a stop before any change says so", () => {
    const root = repo("t1");
    mkdirSync(join(root, NOW_RUNNING_REL), { recursive: true });
    writeFileSync(join(root, NOW_RUNNING_REL, "keeps-the-directory-full"), "");
    const r = run(root, "now-running");
    expectRefused(r, "the queue tool stopped unexpectedly", "The command did not finish.");
    expect(r.stderr).not.toContain("was claimed");
  });
});

describe("the committed program stands alone (RUN-05)", () => {
  it("imports node: builtins and nothing else", () => {
    const imports = readFileSync(CLAIM_JS, "utf8")
      .split("\n")
      .filter((l) => l.startsWith("import "));
    expect(imports.length).toBeGreaterThan(0);
    for (const line of imports) expect(line).toMatch(/from "node:[a-z/]+";$/);
  });

  it("names itself in the build stamp set", () => {
    expect(readFileSync(CLAIM_JS, "utf8")).toContain('export const RUNNABLE_SELF = "claim.js";');
  });
});

// ── done (plan 41-03 Task 3, RUN-01, D-05, D-07, D-28) ──────────────────────────────────────────────────

/** The text of a sealed note written at `at`, sealed through the committed seal export. */
function sealedNote(name: string, at: string): string {
  const fence =
    `id: ${name}\n` +
    "kind: observation\n" +
    "by: grugops-qe-e2e\n" +
    `at: ${at}\n` +
    "verified_by: \n" +
    "confidence: high\n" +
    "refs:\n" +
    "supersedes: \n";
  const rest = "---\n\n" + "an observation the task published.\n";
  return "---\n" + fence + `${ctxio.NOTE_SEAL_KEY}: ${ctxio.noteSeal("---\n" + fence + rest)}\n` + rest;
}

/** A sealed note with its seal line removed: what a hand-written note looks like to the walk (D-28). */
function handWrittenNote(name: string, at: string): string {
  const seal = `${ctxio.NOTE_SEAL_KEY}:`;
  return sealedNote(name, at)
    .split("\n")
    .filter((l) => !l.startsWith(seal))
    .join("\n");
}

function notesDir(root: string, folder: string): string {
  return join(root, CONTEXT_REL, folder, "notes");
}

/** Plant the note `text` as `<name>.md` in the notes directory of `folder`. */
function plantNote(root: string, folder: string, name: string, text: string): void {
  mkdirSync(notesDir(root, folder), { recursive: true });
  writeFileSync(join(notesDir(root, folder), `${name}.md`), text);
}

/** A repository with `task` claimed through the program, its subtask carrying `subtaskText`. */
function claimedRepo(task: string, subtaskText: string = subtask(task)): string {
  const root = repo();
  writeFileSync(join(root, QUEUE_PENDING_REL, `${task}.md`), subtaskText);
  const r = run(root, "claim", task, "--by", "grugops-qe-e2e");
  expect(r.status, r.stderr).toBe(0);
  return root;
}

function claimPath(root: string, task: string): string {
  return join(root, QUEUE_CLAIMED_REL, task, "claim.md");
}

/** The `at` of the claim record of `task`. */
function claimAt(root: string, task: string): string {
  const at = /^at: (.+)$/m.exec(readFileSync(claimPath(root, task), "utf8"))?.[1];
  if (at === undefined) throw new Error("PREMISE: the claim record carries an at line");
  return at;
}

/** The same instant moved by `ms` milliseconds, in the ISO form a note carries. */
function shifted(at: string, ms: number): string {
  return new Date(Date.parse(at) + ms).toISOString();
}

/** Every file of claimed/<task>/, with its text: the before and after of a `done` that must move nothing. */
function claimTree(root: string, task: string): Record<string, string> {
  const dir = join(root, QUEUE_CLAIMED_REL, task);
  return Object.fromEntries(readdirSync(dir).sort().map((f) => [f, readFileSync(join(dir, f), "utf8")]));
}

/** `done` must have stopped with claimed/<task>/ exactly as `before` and nothing in done/. */
function expectNothingMoved(root: string, task: string, before: Record<string, string>): void {
  expect(claimTree(root, task)).toEqual(before);
  expect(existsSync(join(root, QUEUE_DONE_REL, `${task}.md`))).toBe(false);
}

describe("done TASK finishes a task on a sealed note (RUN-01, D-05, D-07)", () => {
  it("moves the subtask to done/, releases the claim and leaves a header-only log", () => {
    const root = claimedRepo("t1");
    plantNote(root, "t1", "n1", sealedNote("n1", shifted(claimAt(root, "t1"), 1000)));
    const r = run(root, "done", "t1");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("done t1\n");
    expect(r.status).toBe(0);
    expect(readFileSync(join(root, QUEUE_DONE_REL, "t1.md"), "utf8")).toBe(subtask("t1"));
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1"))).toBe(false);
    expect(rows(root)).toEqual([]);
  });

  it("the log keeps the row of a task still running", () => {
    const root = repo("t1", "t2");
    expect(run(root, "claim", "t1", "--by", "grugops-qe-e2e").status).toBe(0);
    expect(run(root, "claim", "t2", "--by", "grugops-security").status).toBe(0);
    plantNote(root, "t1", "n1", sealedNote("n1", claimAt(root, "t1")));
    expect(run(root, "done", "t1").status).toBe(0);
    const remaining = rows(root);
    expect(remaining).toHaveLength(1);
    expect(remaining[0]).toContain("| t2 | grugops-security |");
  });

  it("a sealed note at the claim's own instant counts", () => {
    const root = claimedRepo("t1");
    plantNote(root, "t1", "n1", sealedNote("n1", claimAt(root, "t1")));
    const r = run(root, "done", "t1");
    expect(r.status, r.stdout + r.stderr).toBe(0);
  });

  it("a sealed note one millisecond before the claim does not count", () => {
    const root = claimedRepo("t1");
    const at = claimAt(root, "t1");
    plantNote(root, "t1", "n1", sealedNote("n1", shifted(at, -1)));
    const before = claimTree(root, "t1");
    const r = run(root, "done", "t1");
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).toBe(`not-done t1: no sealed note in ${CONTEXT_REL}/t1/ since ${at}\n`);
    expectNothingMoved(root, "t1", before);
  });

  it("no note at all: prints the not-done line naming the folder and the claim's at, exits 1 and moves nothing", () => {
    const root = claimedRepo("t1");
    const at = claimAt(root, "t1");
    const before = claimTree(root, "t1");
    const r = run(root, "done", "t1");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe(`not-done t1: no sealed note in ${CONTEXT_REL}/t1/ since ${at}\n`);
    expect(r.status).toBe(1);
    expectNothingMoved(root, "t1", before);
    expect(rows(root)).toHaveLength(1);
  });

  it("a hand-written note alone exits 1 and the line names the file and says unsealed (D-28)", () => {
    const root = claimedRepo("t1");
    plantNote(root, "t1", "hand", handWrittenNote("hand", shifted(claimAt(root, "t1"), 1000)));
    const before = claimTree(root, "t1");
    const r = run(root, "done", "t1");
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).toContain("; 1 unsealed note(s) found: hand.md\n");
    expectNothingMoved(root, "t1", before);
  });

  it("more than ten unsealed notes: the line names ten and says how many more", () => {
    const root = claimedRepo("t1");
    const at = shifted(claimAt(root, "t1"), 1000);
    const names = Array.from({ length: 13 }, (_, i) => `hand-${String(i).padStart(2, "0")}`);
    for (const name of names) plantNote(root, "t1", name, handWrittenNote(name, at));
    const r = run(root, "done", "t1");
    expect(r.status, r.stdout + r.stderr).toBe(1);
    const listed = names.slice(0, 10).map((n) => `${n}.md`).join(", ");
    expect(r.stdout).toContain(`; 13 unsealed note(s) found: ${listed} and 3 more\n`);
    expect(r.stdout).not.toContain("hand-10.md");
  });

  it("notes the walk skipped under other arms are counted apart, never read as unsealed", () => {
    const root = claimedRepo("t1");
    plantNote(root, "t1", "stray", "no frontmatter here\n");
    mkdirSync(join(notesDir(root, "t1"), "folder.md"));
    const r = run(root, "done", "t1");
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).toContain("; 2 other note(s) skipped\n");
    expect(r.stdout).not.toContain("unsealed");
  });

  it("a sealed note beside a hand-written one passes: the seal decides, and the hand-written note is left", () => {
    const root = claimedRepo("t1");
    const at = shifted(claimAt(root, "t1"), 1000);
    plantNote(root, "t1", "hand", handWrittenNote("hand", at));
    plantNote(root, "t1", "n1", sealedNote("n1", at));
    expect(run(root, "done", "t1").status).toBe(0);
  });

  it("removes a control character from a note name it prints (V7)", (ctx) => {
    const root = claimedRepo("t1");
    mkdirSync(notesDir(root, "t1"), { recursive: true });
    const at = join(notesDir(root, "t1"), "ha\u0007nd.md");
    const skipped = stageNameOrSkip(
      () => writeFileSync(at, handWrittenNote("hand", shifted(claimAt(root, "t1"), 1000))),
      "scripts/runnable-ref/claim.test.ts: a note name holding a control byte (plan 41-03)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T227: ${skipLine(skipped, "the task-name control-character case above")}`);
    }
    const r = run(root, "done", "t1");
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).toContain("found: hand.md\n");
    expect(r.stdout).not.toContain("\u0007");
  });

  it("reads the folder from the subtask's ref: line, so a folder named apart from the task finds its notes", () => {
    const root = claimedRepo("t1", "# subtask t1\nref: .grugops/context/shared/\n");
    plantNote(root, "shared", "n1", sealedNote("n1", shifted(claimAt(root, "t1"), 1000)));
    const r = run(root, "done", "t1");
    expect(r.status, r.stdout + r.stderr).toBe(0);
  });

  it("a note in the task's own folder does not count when the ref: line names another", () => {
    const root = claimedRepo("t1", "# subtask t1\nref: .grugops/context/shared/\n");
    plantNote(root, "t1", "n1", sealedNote("n1", shifted(claimAt(root, "t1"), 1000)));
    const r = run(root, "done", "t1");
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).toContain(`no sealed note in ${CONTEXT_REL}/shared/ since`);
  });

  it("a claim directory with no subtask and done/t1.md present exits 0 and releases the directory", () => {
    const root = claimedRepo("t1");
    mkdirSync(join(root, QUEUE_DONE_REL), { recursive: true });
    writeFileSync(join(root, QUEUE_DONE_REL, "t1.md"), subtask("t1"));
    rmSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"));
    const r = run(root, "done", "t1");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("done t1\n");
    expect(r.status).toBe(0);
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1"))).toBe(false);
    expect(rows(root)).toEqual([]);
  });

  it("offers no way past the note check: an unknown flag is refused and the task stays claimed", () => {
    const root = claimedRepo("t1");
    const before = claimTree(root, "t1");
    expectRefused(run(root, "done", "t1", "--force"), "--force", "Usage: node claim.js");
    expectNothingMoved(root, "t1", before);
  });
});

describe("done refuses what it cannot read (T-41-16)", () => {
  const badRefs: readonly { name: string; text: string; phrase: string }[] = [
    { name: "a ref: line that traverses", text: "# subtask t1\nref: ../../etc\n", phrase: "does not name one folder" },
    { name: "a ref: line with .. as its folder", text: "# subtask t1\nref: .grugops/context/../\n", phrase: "does not name one folder" },
    { name: "two ref: lines", text: "# subtask t1\nref: .grugops/context/t1/\nref: .grugops/context/t2/\n", phrase: "2 ref: lines" },
    { name: "no ref: line", text: "# subtask t1\n", phrase: "0 ref: lines" },
  ];
  for (const c of badRefs) {
    it(`${c.name}: exit 2 with claimed/t1/ unchanged`, () => {
      // `claim` refuses these shapes (WR-05), so the claim is taken on a sound subtask and the bad one is planted after.
      const root = claimedRepo("t1");
      writeFileSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"), c.text);
      const before = claimTree(root, "t1");
      expectRefused(run(root, "done", "t1"), c.phrase);
      expectNothingMoved(root, "t1", before);
    });
  }

  it("a claim with two at: lines exits 2 and is not moved", () => {
    const root = claimedRepo("t1");
    plantNote(root, "t1", "n1", sealedNote("n1", shifted(claimAt(root, "t1"), 1000)));
    const text = readFileSync(claimPath(root, "t1"), "utf8");
    writeFileSync(claimPath(root, "t1"), text.replace("task: t1\n", "at: 2020-01-01T00:00:00.000Z\ntask: t1\n"));
    const before = claimTree(root, "t1");
    expectRefused(run(root, "done", "t1"), "tampered");
    expectNothingMoved(root, "t1", before);
  });

  it("a claim with no at: value exits 2 and is not moved", () => {
    const root = claimedRepo("t1");
    writeFileSync(claimPath(root, "t1"), "---\nby: x\ntask: t1\n---\n");
    const before = claimTree(root, "t1");
    expectRefused(run(root, "done", "t1"), "no at");
    expectNothingMoved(root, "t1", before);
  });

  it("a claim whose at: is not a timestamp exits 2, because no note could ever pass it", () => {
    const root = claimedRepo("t1");
    const text = readFileSync(claimPath(root, "t1"), "utf8");
    writeFileSync(claimPath(root, "t1"), text.replace(/^at: .*$/m, "at: not\u0007-a-date"));
    const before = claimTree(root, "t1");
    const r = run(root, "done", "t1");
    expectRefused(r, "not-a-date", "not a timestamp");
    expect(r.stderr).not.toContain("\u0007");
    expectNothingMoved(root, "t1", before);
  });

  it("a claim directory with no claim record exits 2", () => {
    const root = claimedRepo("t1");
    rmSync(claimPath(root, "t1"));
    expectRefused(run(root, "done", "t1"), "no claim record");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"))).toBe(true);
  });

  it("a claim record that is a directory exits 2", () => {
    const root = claimedRepo("t1");
    rmSync(claimPath(root, "t1"));
    mkdirSync(claimPath(root, "t1"));
    expectRefused(run(root, "done", "t1"), "claim.md");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"))).toBe(true);
  });

  it("a FIFO at the claim record exits 2 and is never opened", (ctx) => {
    const root = claimedRepo("t1");
    rmSync(claimPath(root, "t1"));
    const skipped = stageShapeOrSkip("FIFO", claimPath(root, "t1"), "scripts/runnable-ref/claim.test.ts: the claim record (plan 41-03)");
    if (skipped !== null) {
      ctx.skip(`W50-T228: ${skipLine(skipped, "the directory at the claim record case above")}`);
    }
    expectRefused(run(root, "done", "t1"), "claim.md", "is not a regular file");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"))).toBe(true);
  });

  it("a symlinked claim record exits 2, and the file it points to is not read", (ctx) => {
    const root = claimedRepo("t1");
    const elsewhere = join(root, "elsewhere.md");
    writeFileSync(elsewhere, readFileSync(claimPath(root, "t1")));
    rmSync(claimPath(root, "t1"));
    const skipped = stageSymlinkOrSkip(
      elsewhere,
      claimPath(root, "t1"),
      "symlink inside the repository root",
      "scripts/runnable-ref/claim.test.ts: the claim record (plan 41-03)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T229: ${skipLine(skipped, "the symlinked queue directory case above")}`);
    }
    expectRefused(run(root, "done", "t1"), "claim.md", "symbolic link");
    expect(lstatSync(claimPath(root, "t1")).isSymbolicLink()).toBe(true);
  });

  it("`done` on a task with no claim directory exits 2", () => {
    const root = repo("t1");
    expectRefused(run(root, "done", "t1"), "no claim directory");
    expect(existsSync(join(root, QUEUE_PENDING_REL, "t1.md"))).toBe(true);
  });

  it("`done` on a repository with no queue exits 2 and creates none", () => {
    const root = bareRepo();
    expectRefused(run(root, "done", "t1"), "no claim directory");
    expect(existsSync(join(root, QUEUE_REL))).toBe(false);
  });

  it("no subtask anywhere exits 2 and keeps the claim directory", () => {
    const root = claimedRepo("t1");
    rmSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"));
    expectRefused(run(root, "done", "t1"), "no subtask for t1");
    expect(existsSync(claimPath(root, "t1"))).toBe(true);
  });

  it("a subtask in both claimed/ and done/ exits 2 and moves nothing", () => {
    const root = claimedRepo("t1");
    plantNote(root, "t1", "n1", sealedNote("n1", shifted(claimAt(root, "t1"), 1000)));
    writeFileSync(join(root, QUEUE_DONE_REL, "t1.md"), "an earlier copy\n");
    expectRefused(run(root, "done", "t1"), "already exists");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"))).toBe(true);
    expect(readFileSync(join(root, QUEUE_DONE_REL, "t1.md"), "utf8")).toBe("an earlier copy\n");
  });

  it("a bad task name and a missing task each exit 2", () => {
    expectRefused(run(repo(), "done", "a/b"), "invalid task name");
    expectRefused(run(repo(), "done"), "Usage: node claim.js");
  });

  it("a symlinked context folder exits 2 and the task stays claimed", (ctx) => {
    const root = claimedRepo("t1");
    const outside = mkTmp("grugops-claim-context-outside-");
    mkdirSync(join(outside, "notes"));
    writeFileSync(join(outside, "notes", "n1.md"), sealedNote("n1", shifted(claimAt(root, "t1"), 1000)));
    mkdirSync(join(root, CONTEXT_REL));
    const skipped = stageSymlinkOrSkip(
      outside,
      join(root, CONTEXT_REL, "t1"),
      "symlink leaving the repository root",
      "scripts/runnable-ref/claim.test.ts: the context folder (plan 41-03)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T229: ${skipLine(skipped, "the symlinked queue directory case above")}`);
    }
    const before = claimTree(root, "t1");
    expectRefused(run(root, "done", "t1"), `${CONTEXT_REL}/t1 is a symbolic link`);
    expectNothingMoved(root, "t1", before);
  });

  it("a notes path that is a regular file exits 2 and the task stays claimed", () => {
    const root = claimedRepo("t1");
    mkdirSync(join(root, CONTEXT_REL, "t1"), { recursive: true });
    writeFileSync(notesDir(root, "t1"), "");
    const before = claimTree(root, "t1");
    expectRefused(run(root, "done", "t1"), "notes");
    expectNothingMoved(root, "t1", before);
  });

  it("a render that fails after the move exits 2 and says the task finished", () => {
    const root = claimedRepo("t1");
    plantNote(root, "t1", "n1", sealedNote("n1", shifted(claimAt(root, "t1"), 1000)));
    rmSync(join(root, NOW_RUNNING_REL));
    mkdirSync(join(root, NOW_RUNNING_REL));
    writeFileSync(join(root, NOW_RUNNING_REL, "keeps-the-directory-full"), "");
    const r = run(root, "done", "t1");
    expectRefused(r, "the queue tool stopped unexpectedly", "t1 moved to done/", "The command did not finish.");
    expect(r.stderr).not.toContain("The queue was not changed.");
    expect(existsSync(join(root, QUEUE_DONE_REL, "t1.md"))).toBe(true);
  });
});

// ── claim and done read a subtask the same way (plan 41-19, WR-05, D-42) ─────────────────────────────────

describe("claim refuses a subtask done would refuse (plan 41-19, WR-05, D-42)", () => {
  const badSubtasks: readonly { name: string; text: string; phrase: string }[] = [
    { name: "no ref: line", text: "# subtask t1\n", phrase: "0 ref: lines" },
    { name: "two ref: lines", text: "# subtask t1\nref: .grugops/context/t1/\nref: .grugops/context/t2/\n", phrase: "2 ref: lines" },
    { name: "a ref: line outside .grugops/context/", text: "# subtask t1\nref: .grugops/context/../x/\n", phrase: "does not name one folder" },
  ];
  for (const c of badSubtasks) {
    it(`claim refuses a subtask done would refuse: exit 2, no claim directory, the subtask stays pending (WR-05): ${c.name}`, () => {
      const root = repo();
      writeFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), c.text);
      const r = run(root, "claim", "t1", "--by", "grugops-qe-e2e");
      expectRefused(r, c.phrase, "so done would refuse it", "pending/t1.md");
      expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1"))).toBe(false);
      expect(readFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), "utf8")).toBe(c.text);
    });
  }

  it("after the subtask is fixed, the same claim succeeds and done finishes it (WR-05)", () => {
    const root = repo();
    writeFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), "# subtask t1\n");
    expectRefused(run(root, "claim", "t1", "--by", "grugops-qe-e2e"), "0 ref: lines");
    writeFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), subtask("t1"));
    const claimed = run(root, "claim", "t1", "--by", "grugops-qe-e2e");
    expect(claimed.status, claimed.stderr).toBe(0);
    plantNote(root, "t1", "n1", sealedNote("n1", shifted(claimAt(root, "t1"), 1000)));
    const r = run(root, "done", "t1");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("done t1\n");
    expect(r.status).toBe(0);
    expect(readFileSync(join(root, QUEUE_DONE_REL, "t1.md"), "utf8")).toBe(subtask("t1"));
  });
});

// ── free and sweep (plan 41-05 Task 1, RUN-02, D-01, D-02, D-08, D-11) ──────────────────────────────────

const CLAIM_TS = join(import.meta.dirname, "claim.ts");
const SEED_STATE_DIR = join(import.meta.dirname, "..", "..", "agent-factory", "seed", GRUGOPS_DIR_REL);
const CONFIG_REL = `${GRUGOPS_DIR_REL}/factory.config.json`;
const MINUTE_MS = 60_000;

/** Write `queue` as the `queue` block of the repository's config. */
function configure(root: string, queue: unknown): void {
  writeFileSync(join(root, CONFIG_REL), `${JSON.stringify({ queue })}\n`);
}

/** A repository with the seed's queue dial and `count` claims on disk, none of them through the program. */
function repoWithClaims(count: number): string {
  const root = repo();
  configure(root, { wip_limit: 3, claim_cap: 2, stale_ttl_minutes: 30 });
  holdClaims(root, count);
  return root;
}

/** `count` claim directories under claimed/, each with its record and its subtask. */
function holdClaims(root: string, count: number): void {
  for (let i = 1; i <= count; i += 1) {
    const dir = join(root, QUEUE_CLAIMED_REL, `t${i}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "claim.md"), `---\nby: x\nat: ${new Date().toISOString()}\ntask: t${i}\n---\n`);
    writeFileSync(join(dir, `t${i}.md`), subtask(`t${i}`));
  }
}

/** Move the `at` of the claim record of `task` back by `ms` milliseconds. */
function age(root: string, task: string, ms: number): void {
  const text = readFileSync(claimPath(root, task), "utf8");
  writeFileSync(claimPath(root, task), text.replace(/^at: .+$/m, `at: ${shifted(claimAt(root, task), -ms)}`));
}

/**
 * The environment of a claim whose host program has gone (plan 49-03, D-08): this machine, and a pid that names no
 * process now, so the sweep classes the claim `dead` and the TTL rule decides it.
 */
const GONE_ENV: Readonly<Record<string, string>> = { CLAUDE_PID: GONE_PID, CLAUDE_CODE_SESSION_ID: "s-gone" };

/**
 * A repository with the seed's dial and each of `tasks` claimed through the program, each a dead claim of this machine.
 * 2026-12-17, plan 49-03 (D-08, D-11): the claims are taken with GONE_ENV. A claim with no recorded pid reads `unknown`
 * and the sweep never reclaims it, so the TTL cases below need a claim whose process is gone.
 */
function repoClaiming(...tasks: string[]): string {
  const root = repo(...tasks);
  configure(root, { wip_limit: 3, claim_cap: 2, stale_ttl_minutes: 30 });
  for (const task of tasks) {
    const r = runEnv(GONE_ENV, root, "claim", task, "--by", "grugops-qe-e2e");
    expect(r.status, r.stderr).toBe(0);
  }
  return root;
}

describe("free (RUN-02, D-01, D-08)", () => {
  for (const [count, line] of [
    [0, "free 3\n"],
    [1, "free 2\n"],
    [2, "free 1\n"],
    [3, "free 0\n"],
    [4, "free 0 (4 claimed, wip_limit 3)\n"],
  ] as const) {
    it(`with limit 3 and ${count} claimed it prints ${line.trim()}`, () => {
      const r = run(repoWithClaims(count), "free");
      expect(r.status).toBe(0);
      expect(r.stdout).toBe(line);
      expect(r.stderr).toBe("");
    });
  }

  it("reads the limit from the config, and a set limit carries no note", () => {
    const root = repoWithClaims(0);
    configure(root, { wip_limit: 5 });
    const r = run(root, "free");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("free 5\n");
  });

  for (const [name, plant, note] of [
    ["no config", () => undefined, "queue.wip_limit not set, default 3"],
    ["no queue block", (root: string) => writeFileSync(join(root, CONFIG_REL), "{}\n"), "queue.wip_limit not set, default 3"],
    ["a zero limit", (root: string) => configure(root, { wip_limit: 0 }), "queue.wip_limit is not a positive integer, default 3"],
    ["a string limit", (root: string) => configure(root, { wip_limit: "3" }), "queue.wip_limit is not a positive integer, default 3"],
    [
      "a config that is not JSON",
      (root: string) => writeFileSync(join(root, CONFIG_REL), "{ not json\n"),
      "queue.wip_limit not read, the config is not valid JSON, default 3",
    ],
  ] as const) {
    it(`with ${name} it prints the default and says so`, () => {
      const root = repo();
      plant(root);
      const r = run(root, "free");
      expect(r.status).toBe(0);
      expect(r.stdout).toBe(`free 3 (${note})\n`);
    });
  }

  it("names both when a defaulted limit is passed", () => {
    const root = repo();
    holdClaims(root, 4);
    expect(run(root, "free").stdout).toBe("free 0 (4 claimed, wip_limit 3) (queue.wip_limit not set, default 3)\n");
  });

  it("does not count a .gitkeep in claimed/", () => {
    const root = repoWithClaims(1);
    writeFileSync(join(root, QUEUE_CLAIMED_REL, ".gitkeep"), "");
    expect(run(root, "free").stdout).toBe("free 2\n");
  });

  it("with no claimed/ it prints the limit and creates nothing", () => {
    const root = bareRepo();
    configure(root, { wip_limit: 3 });
    const before = treeDigest(root);
    const r = run(root, "free");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("free 3\n");
    expect(treeDigest(root)).toEqual(before);
  });

  it("changes nothing on a repository with claims", () => {
    const root = repoWithClaims(2);
    const before = treeDigest(root);
    expect(run(root, "free").status).toBe(0);
    expect(treeDigest(root)).toEqual(before);
  });

  it("a FIFO at the config path exits 2 and never hangs (T-41-19)", (ctx) => {
    const root = repo();
    const skipped = stageShapeOrSkip("FIFO", join(root, CONFIG_REL), "scripts/runnable-ref/claim.test.ts: the config path (plan 41-05)");
    if (skipped !== null) {
      ctx.skip(`W50-T228: ${skipLine(skipped, "the directory at the config path case below")}`);
    }
    expectRefused(run(root, "free"), "factory.config.json", "is not a regular file");
  });

  it("a directory at the config path exits 2", () => {
    const root = repo();
    mkdirSync(join(root, CONFIG_REL));
    expectRefused(run(root, "free"), "factory.config.json", "is not a regular file");
  });

  it("a symlink at the config path exits 2, and the file it points to is not read", (ctx) => {
    const root = repo();
    const elsewhere = join(root, "elsewhere.json");
    writeFileSync(elsewhere, '{"queue":{"wip_limit":9}}\n');
    const skipped = stageSymlinkOrSkip(
      elsewhere,
      join(root, CONFIG_REL),
      "symlink inside the repository root",
      "scripts/runnable-ref/claim.test.ts: the config path (plan 41-05)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T229: ${skipLine(skipped, "the directory at the config path case above")}`);
    }
    expectRefused(run(root, "free"), "factory.config.json", "symbolic link");
  });

  it("a config above the read ceiling exits 2 rather than read it", () => {
    const root = repo();
    writeFileSync(join(root, CONFIG_REL), " ".repeat(1024 * 1024 + 1));
    expectRefused(run(root, "free"), "factory.config.json", "could not be read");
  });

  it("a claimed/ that is not a directory exits 2 and never counts as empty", () => {
    const root = repo();
    configure(root, { wip_limit: 3 });
    writeFileSync(join(root, QUEUE_CLAIMED_REL), "");
    expectRefused(run(root, "free"), QUEUE_CLAIMED_REL, "not a directory");
  });

  it("a symlinked claimed/ exits 2 and never counts what it points at", (ctx) => {
    const root = repo();
    configure(root, { wip_limit: 3 });
    const elsewhere = mkTmp("grugops-claim-elsewhere-");
    const skipped = stageSymlinkOrSkip(
      elsewhere,
      join(root, QUEUE_CLAIMED_REL),
      "symlink leaving the repository root",
      "scripts/runnable-ref/claim.test.ts: the claimed directory (plan 41-05)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T229: ${skipLine(skipped, "the file at claimed/ case above")}`);
    }
    expectRefused(run(root, "free"), QUEUE_CLAIMED_REL, "symbolic link");
  });

  it("takes no task and no owner", () => {
    expectRefused(run(repo(), "free", "t1"), "Usage: node claim.js");
    expectRefused(run(repo(), "free", "--by", "x"), "--by", "Usage: node claim.js");
  });

  it("the config name is typed once in the program, and it is the seed's file", () => {
    const source = readFileSync(CLAIM_TS, "utf8");
    const name = /^const CONFIG_NAME = "([^"]+)";$/m.exec(source)?.[1];
    expect(name, "PREMISE: the program names its config once, as CONFIG_NAME").toBeDefined();
    expect(source.split(name as string).length - 1).toBe(1);
    expect(`${GRUGOPS_DIR_REL}/${name as string}`).toBe(CONFIG_REL);
    expect(lstatSync(join(SEED_STATE_DIR, name as string)).isFile()).toBe(true);
  });
});

describe("sweep (RUN-02, D-02, D-08, D-11)", () => {
  it("returns a stale claim to pending/, says so and renders the log", () => {
    const root = repoClaiming("t1");
    age(root, "t1", 31 * MINUTE_MS);
    expect(rows(root), "PREMISE: the claim has its row").toHaveLength(1);
    const r = run(root, "sweep");
    expect(r.stderr).toBe("");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("swept 1\nreclaimed t1\n");
    expectReturnedSubtask(root, "t1"); // 2026-12-18, plan 49-12 (WR-10): one `returned:` line more
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1"))).toBe(false);
    expect(rows(root)).toEqual([]);
  });

  // 2026-12-18, plan 49-12 (WR-10, T-49-51): the mark is written before the move, so a subtask the sweep cannot read
  // stops it before anything moves, and the adoption lock it took goes with the stop.
  // W50-T120: platform. A subtask at mode 000 must deny this process a read. Measured with the corpus capability
  // `chmod 000 enforcement`: root is not denied, and Windows maps chmod onto a read-only attribute (plan 50-07).
  // Before Phase 50 the condition read the platform name or root.
  const unreadableSkip = hostCapabilityOrSkip("chmod 000 enforcement", "scripts/runnable-ref/claim.test.ts: a stale subtask at mode 000 (plan 49-12)");
  if (unreadableSkip !== null) console.log(`W50-T120: ${skipLine(unreadableSkip, "the unreadable subtask cases of scripts/claim.test.ts")}`);
  it.skipIf(unreadableSkip !== null)(
    "a stale subtask that cannot be read stops the sweep before anything moves, and leaves no lock",
    () => {
      const root = repoClaiming("t1");
      age(root, "t1", 31 * MINUTE_MS);
      const held = join(root, QUEUE_CLAIMED_REL, "t1", "t1.md");
      chmodSync(held, 0o000);
      try {
        const r = run(root, "sweep");
        expect(r.status, r.stdout + r.stderr).toBe(2);
        expect(existsSync(join(root, QUEUE_PENDING_REL, "t1.md"))).toBe(false);
        expect(readdirSync(join(root, QUEUE_CLAIMED_REL, "t1")).sort()).toEqual(["claim.md", "t1.md"]);
      } finally {
        for (const at of [held, join(root, QUEUE_PENDING_REL, "t1.md")]) if (existsSync(at)) chmodSync(at, 0o644);
      }
      expect(readFileSync(held, "utf8")).toBe(subtask("t1"));
    },
  );

  it("releases a claim whose subtask is already in done/, and counts it in no reclaim", () => {
    const root = repoClaiming("t1");
    mkdirSync(join(root, QUEUE_DONE_REL), { recursive: true });
    writeFileSync(join(root, QUEUE_DONE_REL, "t1.md"), subtask("t1"));
    rmSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"));
    const r = run(root, "sweep");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("swept 0\nreleased t1 (already done)\n");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1"))).toBe(false);
    expect(existsSync(join(root, QUEUE_PENDING_REL, "t1.md"))).toBe(false);
    expect(rows(root)).toEqual([]);
  });

  // 2026-12-17, plan 49-03 (D-11, D-13): a fresh dead claim is still left, and is now printed on a `dead` line.
  it("leaves a fresh dead claim in place and prints it on a dead line", () => {
    const root = repoClaiming("t1");
    const r = run(root, "sweep");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("swept 0\ndead t1 (this machine; its process is gone)\n");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"))).toBe(true);
    expect(rows(root)).toHaveLength(1);
  });

  it("reads queue.stale_ttl_minutes: a claim two minutes old is reclaimed at 1 and left at the default", () => {
    const short = repoClaiming("t1");
    configure(short, { stale_ttl_minutes: 1 });
    age(short, "t1", 2 * MINUTE_MS);
    const reclaimed = run(short, "sweep");
    expect(reclaimed.status).toBe(0);
    expect(reclaimed.stdout.split("\n").slice(0, 2)).toEqual(["swept 1", "reclaimed t1"]);

    const standard = repoClaiming("t1");
    age(standard, "t1", 2 * MINUTE_MS);
    const left = run(standard, "sweep");
    expect(left.status).toBe(0);
    expect(left.stdout).toBe("swept 0\ndead t1 (this machine; its process is gone)\n"); // 2026-12-17, plan 49-03: a dead claim inside the TTL
    expect(existsSync(join(standard, QUEUE_CLAIMED_REL, "t1", "t1.md"))).toBe(true);
  });

  it("says so when the TTL fell back to the default, after the task lines", () => {
    const root = repoClaiming("t1");
    rmSync(join(root, CONFIG_REL));
    age(root, "t1", 31 * MINUTE_MS);
    const r = run(root, "sweep");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("swept 1\nreclaimed t1\n(queue.stale_ttl_minutes not set, default 30)\n");
  });

  it("prints its task lines in name order", () => {
    const root = repoClaiming("t2", "t1", "t3");
    for (const task of ["t1", "t2", "t3"]) age(root, task, 31 * MINUTE_MS);
    expect(run(root, "sweep").stdout).toBe("swept 3\nreclaimed t1\nreclaimed t2\nreclaimed t3\n");
  });

  it("on a repository with no queue directories it exits 0 with swept 0", () => {
    const root = bareRepo();
    configure(root, { stale_ttl_minutes: 30 });
    const r = run(root, "sweep");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("swept 0\n");
    expect(rows(root)).toEqual([]);
  });

  it("a config it cannot read stops it before anything moves", () => {
    const root = repoClaiming("t1");
    age(root, "t1", 31 * MINUTE_MS);
    rmSync(join(root, CONFIG_REL));
    mkdirSync(join(root, CONFIG_REL));
    const before = treeDigest(root);
    expectRefused(run(root, "sweep"), "factory.config.json", "The queue was not changed.");
    expect(treeDigest(root)).toEqual(before);
  });

  it("a symlinked claimed/ exits 2 with nothing written", (ctx) => {
    const root = repo();
    configure(root, { stale_ttl_minutes: 30 });
    const elsewhere = mkTmp("grugops-claim-elsewhere-");
    const skipped = stageSymlinkOrSkip(
      elsewhere,
      join(root, QUEUE_CLAIMED_REL),
      "symlink leaving the repository root",
      "scripts/runnable-ref/claim.test.ts: the claimed directory (plan 41-05)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T229: ${skipLine(skipped, "the symlinked claimed/ case of free above")}`);
    }
    expectRefused(run(root, "sweep"), QUEUE_CLAIMED_REL, "symbolic link");
    expect(existsSync(join(root, NOW_RUNNING_REL))).toBe(false);
  });

  it("a symbolic link under claimed/ stops it before anything moves, and nothing outside the root is touched (T-41-08)", (ctx) => {
    const root = repoClaiming("t1");
    age(root, "t1", 31 * MINUTE_MS);
    const elsewhere = mkTmp("grugops-claim-elsewhere-");
    writeFileSync(join(elsewhere, "claim.md"), "---\nby: x\nat: 2020-01-01T00:00:00.000Z\ntask: t2\n---\n");
    writeFileSync(join(elsewhere, "t2.md"), "a file outside the repository\n");
    const skipped = stageSymlinkOrSkip(
      elsewhere,
      join(root, QUEUE_CLAIMED_REL, "t2"),
      "symlink leaving the repository root",
      "scripts/runnable-ref/claim.test.ts: an entry of claimed/ (plan 41-05)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T229: ${skipLine(skipped, "the symlinked claimed/ case above")}`);
    }
    const before = treeDigest(root);
    const outside = treeDigest(elsewhere);
    const r = run(root, "sweep");
    expect(r.status).toBe(2);
    expectRefused(r, `${QUEUE_CLAIMED_REL}/t2`, "symbolic link", "The queue was not changed.");
    expect(treeDigest(root)).toEqual(before);
    expect(treeDigest(elsewhere)).toEqual(outside);
  });

  it("a stray file in claimed/ does not stop it", () => {
    const root = repoClaiming("t1");
    age(root, "t1", 31 * MINUTE_MS);
    writeFileSync(join(root, QUEUE_CLAIMED_REL, ".gitkeep"), "");
    const r = run(root, "sweep");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("swept 1\nreclaimed t1\n");
  });

  it("sweep prints kept for a stale claim whose subtask is already pending, and moves nothing for it (WR-07)", () => {
    const root = repoClaiming("z");
    age(root, "z", 31 * MINUTE_MS);
    const newer = "# subtask z\nref: .grugops/context/NEW/\n";
    writeFileSync(join(root, QUEUE_PENDING_REL, "z.md"), newer);
    const r = run(root, "sweep");
    expect(r.stderr).toBe("");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("swept 0\nkept z (pending/z.md already exists, so the claim stays)\n");
    expect(readFileSync(join(root, QUEUE_PENDING_REL, "z.md"), "utf8")).toBe(newer);
    expect(readFileSync(join(root, QUEUE_CLAIMED_REL, "z", "z.md"), "utf8")).toBe(subtask("z"));
    expect(rows(root)).toHaveLength(1);
  });

  it("sweep prints a left line for a stray file and an unsafe name, dated 2020, and free still counts them (WR-11)", () => {
    const root = repo();
    configure(root, { wip_limit: 3, claim_cap: 2, stale_ttl_minutes: 30 });
    const claimed = join(root, QUEUE_CLAIMED_REL);
    mkdirSync(claimed, { recursive: true });
    writeFileSync(join(claimed, "stray"), "");
    mkdirSync(join(claimed, "bad+name"));
    const old = new Date("2020-01-01T00:00:00.000Z");
    for (const name of ["stray", "bad+name"]) utimesSync(join(claimed, name), old, old);
    const r = run(root, "sweep");
    expect(r.stderr).toBe("");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe(
      "swept 0\nleft bad+name (not a claim the sweep can judge)\nleft stray (not a claim the sweep can judge)\n",
    );
    expect(existsSync(join(claimed, "stray"))).toBe(true);
    expect(existsSync(join(claimed, "bad+name"))).toBe(true);
    expect(run(root, "free").stdout).toBe("free 1\n");
  });

  it("a render that fails after a reclaim exits 2 and says the reclaim stands", () => {
    const root = repoClaiming("t1");
    age(root, "t1", 31 * MINUTE_MS);
    rmSync(join(root, NOW_RUNNING_REL));
    mkdirSync(join(root, NOW_RUNNING_REL));
    writeFileSync(join(root, NOW_RUNNING_REL, "keeps-the-directory-full"), "");
    const r = run(root, "sweep");
    expectRefused(r, "the queue tool stopped unexpectedly", "reclaimed t1", "The command did not finish.");
    expect(r.stderr).not.toContain("The queue was not changed.");
    expect(existsSync(join(root, QUEUE_PENDING_REL, "t1.md"))).toBe(true);
  });

  it("takes no task", () => {
    expectRefused(run(repo(), "sweep", "t1"), "Usage: node claim.js");
  });
});

// ── the origin of a claim (plan 49-03, RECOV-01, D-08..D-11) ────────────────────────────────────────────

describe("the origin of a claim (plan 49-03, RECOV-01, D-08..D-11)", () => {
  it("a claim from another machine is printed foreign and left as it was, long past the TTL (tracer)", () => {
    const root = repo("t1");
    configure(root, { stale_ttl_minutes: 1 });
    const claimed = runEnv(
      { CLAUDE_PID: String(process.pid), CLAUDE_CODE_SESSION_ID: "s-1" },
      root,
      "claim",
      "t1",
      "--by",
      "grugops-qe-e2e",
    );
    expect(claimed.status, claimed.stderr).toBe(0);
    const record = claimPath(root, "t1");
    const text = readFileSync(record, "utf8");
    expect(text, "PREMISE: the claim records the machine it came from").toMatch(/^host: [0-9a-f]{16}$/m);
    writeFileSync(record, text.replace(/^host: .+$/m, "host: 0000000000000000"));
    age(root, "t1", 60 * MINUTE_MS);
    const before = treeDigest(join(root, QUEUE_CLAIMED_REL));
    const r = run(root, "sweep");
    expect(r.stderr).toBe("");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("swept 0\nforeign t1 (another machine; a named human decides)\n");
    expect(treeDigest(join(root, QUEUE_CLAIMED_REL))).toEqual(before);
    expect(existsSync(join(root, QUEUE_PENDING_REL, "t1.md"))).toBe(false);
  });

  const LIVE = "this machine; its process is still running; a named human decides";
  const UNKNOWN = "origin not recorded or not readable; a named human decides";

  /** The lines of the claim record of `task` that carry a key, as `key: value`. */
  function recordLines(root: string, task: string): string[] {
    return readFileSync(claimPath(root, task), "utf8")
      .split("\n")
      .filter((line) => /^[a-z]+:/.test(line));
  }

  it("a claim records host, session and pid once each, after at and before task (D-08)", () => {
    const root = repo("t1");
    const r = runEnv({ CLAUDE_PID: "4242", CLAUDE_CODE_SESSION_ID: "sess-1:a.b_c" }, root, "claim", "t1", "--by", "grugops-qe-e2e");
    expect(r.status, r.stderr).toBe(0);
    const lines = recordLines(root, "t1");
    expect(lines.map((line) => line.split(":")[0])).toEqual(["by", "agent", "at", "host", "session", "pid", "task"]);
    expect(lines).toContain(`host: ${hostId(hostname())}`);
    expect(lines).toContain("session: sess-1:a.b_c");
    expect(lines).toContain("pid: 4242");
  });

  it("the host line is 16 lowercase hex, and the record never holds the hostname (D-09, T-49-13)", () => {
    const root = repo("t1");
    expect(runEnv(GONE_ENV, root, "claim", "t1", "--by", "grugops-qe-e2e").status).toBe(0);
    const text = readFileSync(claimPath(root, "t1"), "utf8");
    expect(text).toMatch(/^host: [0-9a-f]{16}$/m);
    expect(hostname().length, "PREMISE: this machine has a hostname").toBeGreaterThan(0);
    expect(text).not.toContain(hostname());
    expect(readFileSync(join(root, NOW_RUNNING_REL), "utf8")).not.toContain(hostname());
  });

  it("with no CLAUDE_PID the pid is unknown: the parent process is never recorded (49-RESEARCH.md M8)", () => {
    const root = repo("t1");
    expect(run(root, "claim", "t1", "--by", "grugops-qe-e2e").status).toBe(0);
    const lines = recordLines(root, "t1");
    expect(lines).toContain("pid: unknown");
    expect(lines).toContain("session: unknown");
  });

  for (const [name, env, line] of [
    ["a pid of 0", { CLAUDE_PID: "0" }, "pid: unknown"],
    ["a pid above 2147483647", { CLAUDE_PID: "2147483648" }, "pid: unknown"],
    ["a pid with a sign", { CLAUDE_PID: "-1" }, "pid: unknown"],
    ["a pid of 2147483647", { CLAUDE_PID: "2147483647" }, "pid: 2147483647"],
    ["a session with a space", { CLAUDE_CODE_SESSION_ID: "a b" }, "session: unknown"],
    ["a session of 129 characters", { CLAUDE_CODE_SESSION_ID: "s".repeat(129) }, "session: unknown"],
  ] as const) {
    it(`${name} is recorded as \`${line}\` (T-49-10)`, () => {
      const root = repo("t1");
      expect(runEnv(env, root, "claim", "t1", "--by", "grugops-qe-e2e").status).toBe(0);
      expect(recordLines(root, "t1")).toContain(line);
    });
  }

  it("a claim of this machine whose process still runs is printed live and left, long past the TTL (D-08, D-11)", () => {
    const root = repo("t1");
    configure(root, { stale_ttl_minutes: 1 });
    expect(runEnv({ CLAUDE_PID: String(process.pid) }, root, "claim", "t1", "--by", "grugops-qe-e2e").status).toBe(0);
    age(root, "t1", 60 * MINUTE_MS);
    const before = treeDigest(join(root, QUEUE_CLAIMED_REL));
    const r = run(root, "sweep");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toBe(`swept 0\nlive t1 (${LIVE})\n`);
    expect(treeDigest(join(root, QUEUE_CLAIMED_REL))).toEqual(before);
  });

  it("a claim of this machine with no recorded pid is printed unknown and left, long past the TTL (49-RESEARCH.md Q2)", () => {
    const root = repo("t1");
    configure(root, { stale_ttl_minutes: 1 });
    expect(run(root, "claim", "t1", "--by", "grugops-qe-e2e").status).toBe(0);
    age(root, "t1", 60 * MINUTE_MS);
    const r = run(root, "sweep");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toBe(`swept 0\nunknown t1 (${UNKNOWN})\n`);
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"))).toBe(true);
  });

  it("a record written before origins were recorded is printed unknown and left, long past the TTL (D-10)", () => {
    const root = repo();
    configure(root, { stale_ttl_minutes: 1 });
    holdClaims(root, 1);
    age(root, "t1", 60 * MINUTE_MS);
    const r = run(root, "sweep");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toBe(`swept 0\nunknown t1 (${UNKNOWN})\n`);
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"))).toBe(true);
  });

  it("prints the groups after today's lines, in the order dead, live, foreign, unknown, each in name order", () => {
    const root = repo("d2", "d1", "l1", "f1", "u1", "r1");
    configure(root, { stale_ttl_minutes: 30 });
    for (const task of ["d2", "d1", "r1"]) expect(runEnv(GONE_ENV, root, "claim", task, "--by", "grugops-qe-e2e").status).toBe(0);
    expect(runEnv({ CLAUDE_PID: String(process.pid) }, root, "claim", "l1", "--by", "grugops-qe-e2e").status).toBe(0);
    expect(runEnv(GONE_ENV, root, "claim", "f1", "--by", "grugops-qe-e2e").status).toBe(0);
    const f1 = claimPath(root, "f1");
    writeFileSync(f1, readFileSync(f1, "utf8").replace(/^host: .+$/m, "host: ffffffffffffffff"));
    expect(run(root, "claim", "u1", "--by", "grugops-qe-e2e").status).toBe(0);
    age(root, "r1", 31 * MINUTE_MS);
    const r = run(root, "sweep");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toBe(
      "swept 1\nreclaimed r1\n" +
        "dead d1 (this machine; its process is gone)\ndead d2 (this machine; its process is gone)\n" +
        `live l1 (${LIVE})\n` +
        "foreign f1 (another machine; a named human decides)\n" +
        `unknown u1 (${UNKNOWN})\n`,
    );
    for (const line of r.stdout.split("\n")) expect(line).not.toMatch(/[0-9a-f]{16}/);
  });
});

// ── a claim with no usable record (plan 41-10, RUN-01, RUN-02, WR-04) ───────────────────────────────────

// 2026-12-17, plan 49-03 (D-10, D-11): a directory with no record, or a record with no `at` or no origin, has no origin
// the sweep can read, so it is `unknown`: printed for a named human and never reclaimed, whatever the directory's age.
// Before, it was reclaimed once the directory was older than the TTL (WR-04); the row and the count are unchanged.
describe("a claim directory with no usable record shows in the log and goes to a human (plan 41-10, WR-04; plan 49-03)", () => {
  /** A repository with the seed's dial and `claimed/orphan/`, holding `record` at claim.md when one is given. */
  function repoWithOrphan(record?: string): string {
    const root = repo();
    configure(root, { wip_limit: 3, claim_cap: 2, stale_ttl_minutes: 30 });
    const dir = join(root, QUEUE_CLAIMED_REL, "orphan");
    mkdirSync(dir, { recursive: true });
    if (record !== undefined) writeFileSync(join(dir, "claim.md"), record);
    return root;
  }

  /** Set the modified time of `claimed/orphan/` `ms` milliseconds into the past. */
  function ageDirectory(root: string, ms: number): void {
    const when = new Date(Date.now() - ms);
    utimesSync(join(root, QUEUE_CLAIMED_REL, "orphan"), when, when);
  }

  const ORPHAN_ROW = "| orphan |  |  |  | unknown |";

  it("an orphan directory is a row with since unknown, and free counts it", () => {
    const root = repoWithOrphan();
    expect(run(root, "now-running").status).toBe(0);
    expect(rows(root)).toEqual([ORPHAN_ROW]);
    expect(run(root, "free").stdout).toBe("free 2\n");
  });

  it("an orphan directory younger than the TTL stays: swept 0, an unknown line, and the row and the slot stay", () => {
    const root = repoWithOrphan();
    const r = run(root, "sweep");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("swept 0\nunknown orphan (origin not recorded or not readable; a named human decides)\n");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "orphan"))).toBe(true);
    expect(rows(root)).toEqual([ORPHAN_ROW]);
    expect(run(root, "free").stdout).toBe("free 2\n");
  });

  it("an orphan directory past the TTL is still left for a human: an unknown line, and the row and the slot stay", () => {
    const root = repoWithOrphan();
    ageDirectory(root, 31 * MINUTE_MS);
    const r = run(root, "sweep");
    expect(r.status).toBe(0);
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "orphan"))).toBe(true);
    expect(r.stdout).toBe("swept 0\nunknown orphan (origin not recorded or not readable; a named human decides)\n");
    expect(rows(root)).toEqual([ORPHAN_ROW]);
    expect(run(root, "free").stdout).toBe("free 2\n");
  });

  it("free and the table agree on a mixed queue, but for the tampered record, and the sweep reclaims none of it", () => {
    const root = repoClaiming("good");
    configure(root, { wip_limit: 20, claim_cap: 2, stale_ttl_minutes: 30 });
    const claimed = join(root, QUEUE_CLAIMED_REL);
    const outside = join(mkTmp("grugops-claim-mixed-target-"), "record.md");
    const outsideRecord = "---\nby: outsider\nat: 2000-01-01T00:00:00.000Z\ntask: t\n---\n";
    writeFileSync(outside, outsideRecord);
    const plant = (task: string, text: string | null): void => {
      mkdirSync(join(claimed, task));
      if (text !== null) writeFileSync(join(claimed, task, "claim.md"), text);
    };
    plant("no-record", null);
    plant("no-at", "---\nby: nobody\n");
    plant("bad-at", "---\nby: nobody\nat: not a time\n---\n");
    plant("link-record", null);
    plant("fifo-record", null);
    const linkSkipped = stageSymlinkOrSkip(
      outside,
      join(claimed, "link-record", "claim.md"),
      "symlink leaving the repository root",
      "scripts/runnable-ref/claim.test.ts: a link at the claim record (plan 41-10)",
    );
    if (linkSkipped !== null) console.warn(`W50-T229: ${skipLine(linkSkipped, "the link case of scripts/claim.test.ts")}`);
    const fifoSkipped = stageShapeOrSkip(
      "FIFO",
      join(claimed, "fifo-record", "claim.md"),
      "scripts/runnable-ref/claim.test.ts: a FIFO at the claim record (plan 41-10)",
    );
    if (fifoSkipped !== null) console.warn(`W50-T228: ${skipLine(fifoSkipped, "the FIFO case of scripts/claim.test.ts")}`);
    writeFileSync(join(claimed, "stray.txt"), "");
    plant("unsafe name", null);
    plant(".dot-dir", null);
    writeFileSync(join(claimed, ".gitkeep"), "");
    plant("tampered", "---\nby: attacker\nat: 2099-01-01T00:00:00.000Z\nat: 2000-01-01T00:00:00.000Z\ntask: tampered\n---\n");

    // Ten entries take a slot: free reads 20 minus 10, and the table holds nine of them.
    expect(run(root, "free").stdout).toBe("free 10\n");
    expect(run(root, "now-running").status).toBe(0);
    expect(rows(root)).toHaveLength(9);
    const text = readFileSync(join(root, NOW_RUNNING_REL), "utf8");
    for (const forged of ["tampered", "attacker", "2099", "outsider", "nobody"]) expect(text).not.toContain(forged);

    // 2026-12-17, plan 49-03 (D-10, D-11): no record here carries an origin the sweep can read, the tampered one
    // included, so each is an `unknown` line and none is reclaimed, inside the TTL or past it. The good claim is a
    // dead claim of this machine inside the TTL. The link and the FIFO are not opened.
    const expected =
      "swept 0\n" +
      "left stray.txt (not a claim the sweep can judge)\nleft unsafe name (not a claim the sweep can judge)\n" +
      "dead good (this machine; its process is gone)\n" +
      [".dot-dir", "bad-at", "fifo-record", "link-record", "no-at", "no-record", "tampered"]
        .map((task) => `unknown ${task} (origin not recorded or not readable; a named human decides)\n`)
        .join("");
    expect(run(root, "sweep").stdout).toBe(expected);
    expect(run(root, "free").stdout).toBe("free 10\n");

    const old = new Date(Date.now() - 31 * MINUTE_MS);
    for (const task of ["no-record", "no-at", "bad-at", "link-record", "fifo-record", ".dot-dir"]) {
      utimesSync(join(claimed, task), old, old);
    }
    const swept = run(root, "sweep");
    expect(swept.status).toBe(0);
    expect(swept.stdout).toBe(expected);
    expect(readFileSync(outside, "utf8")).toBe(outsideRecord);
    // Everything stays: nine rows, the tampered record still without one, and ten slots taken.
    expect(rows(root)).toHaveLength(9);
    expect(run(root, "free").stdout).toBe("free 10\n");
  });

  it("a record-less claim directory with its subtask in done/ is released, reported apart from a reclaim", () => {
    const root = repoWithOrphan();
    mkdirSync(join(root, QUEUE_DONE_REL), { recursive: true });
    writeFileSync(join(root, QUEUE_DONE_REL, "orphan.md"), subtask("orphan"));
    const r = run(root, "sweep");
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("swept 0\nreleased orphan (already done)\n");
    expect(rows(root)).toEqual([]);
  });

  it("a truncated record behaves the same: its row has an empty by and a since of unknown", () => {
    const root = repoWithOrphan("---\nby: x\n");
    expect(run(root, "now-running").status).toBe(0);
    expect(rows(root)).toEqual([ORPHAN_ROW]);
    expect(run(root, "free").stdout).toBe("free 2\n");
    expect(run(root, "sweep").stdout).toBe("swept 0\nunknown orphan (origin not recorded or not readable; a named human decides)\n");

    // 2026-12-17, plan 49-03 (D-11): past the TTL it is still left for a human.
    ageDirectory(root, 31 * MINUTE_MS);
    expect(run(root, "sweep").stdout).toBe("swept 0\nunknown orphan (origin not recorded or not readable; a named human decides)\n");
    expect(rows(root)).toEqual([ORPHAN_ROW]);
    expect(run(root, "free").stdout).toBe("free 2\n");
  });
});

// ── the lens thread (plan 47-04, CON-06, D-16, D-28) ────────────────────────────────────────────────

/** The committed note.js, copied beside the host claim.js copy so both run as a host runs them. */
const NOTE_HOST_JS = ((): string => {
  const js = join(HOST_JS, "..", "note.js");
  copyFileSync(join(import.meta.dirname, "note.js"), js);
  return js;
})();

/** This process's environment without the names that would point note.js's governance root away from the fixture. */
const NOTE_ENV = Object.fromEntries(
  Object.entries(process.env).filter(
    ([name]) => !["CLAUDE_PROJECT_DIR", "GRUGOPS_PROJECT_DIR", "GRUGOPS_HOST_DELIVERED_ROOT"].includes(name),
  ),
);

/** The host note.js run with its working directory in `cwd`. */
function runNote(cwd: string, ...args: string[]): Ran {
  const r = spawnSync(process.execPath, [NOTE_HOST_JS, ...args], { encoding: "utf8", cwd, env: NOTE_ENV, timeout: 15_000 });
  expect(r.error, "the program did not finish in bounded time").toBeUndefined();
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** A repository with pending `task` whose `ref:` line names `folder`. */
function lensRepo(task: string, folder: string): string {
  const root = repo();
  writeFileSync(join(root, QUEUE_PENDING_REL, `${task}.md`), `# subtask ${task}\nref: .grugops/context/${folder}/\n`);
  return root;
}

describe("lens thread completion (47-04)", () => {
  it("a lens task claimed by a lens adapter writes its thread through note.js and finishes through done", () => {
    const root = lensRepo("t-1", "c-1");
    const claimed = run(root, "claim", "t-1", "--by", "grugops-consultant-risk");
    expect(claimed.status, claimed.stderr).toBe(0);
    const threaded = runNote(root, "thread", "c-1", "--lens", "risk", "--task", "t-1", "--body", "x");
    expect(threaded.status, threaded.stderr).toBe(0);
    expect(threaded.stdout).toBe("threaded c-1 risk\n");
    const done = run(root, "done", "t-1");
    expect(done.stderr).toBe("");
    expect(done.stdout).toBe("done t-1\n");
    expect(done.status).toBe(0);
    expect(existsSync(join(root, QUEUE_DONE_REL, "t-1.md"))).toBe(true);
  });

  /** A lens repository with `t-1` (folder `c-1`) claimed by `by`, and the claim's `at`. */
  function lensClaimed(by: string): { root: string; at: string } {
    const root = lensRepo("t-1", "c-1");
    const r = run(root, "claim", "t-1", "--by", by);
    expect(r.status, r.stderr).toBe(0);
    return { root, at: claimAt(root, "t-1") };
  }

  /** Writes a lens thread through the committed note.js, which must exit 0. */
  function thread(root: string, lens: string, task: string): void {
    const r = runNote(root, "thread", "c-1", "--lens", lens, "--task", task, "--body", "an answer");
    expect(r.status, r.stderr).toBe(0);
  }

  /** Writes a sealed note into `c-1` through the committed note.js, which must exit 0. */
  function sealed(root: string): void {
    const r = runNote(root, "add", "c-1", "--kind", "observation", "--by", "consultant", "--confidence", "high", "--body", "x");
    expect(r.status, r.stderr).toBe(0);
  }

  /** Plants a lens thread file by hand, so its `at` can be any instant. */
  function plantThread(root: string, name: string, text: string): void {
    const dir = join(root, CONTEXT_REL, "c-1", "threads");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, name), text);
  }

  /** `done t-1` must exit 1 with `line`, moving nothing. */
  function expectNotDone(root: string, line: string): void {
    const before = claimTree(root, "t-1");
    const r = run(root, "done", "t-1");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe(`${line}\n`);
    expect(r.status).toBe(1);
    expectNothingMoved(root, "t-1", before);
  }

  /** `done t-1` must exit 0 and move the task to done/. */
  function expectDone(root: string): void {
    const r = run(root, "done", "t-1");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("done t-1\n");
    expect(r.status).toBe(0);
    expect(existsSync(join(root, QUEUE_DONE_REL, "t-1.md"))).toBe(true);
  }

  /** The lens `not-done` line (47-21, IN-03): the full threads path, then the reason in brackets. */
  const noLensThread = (reason: string): string =>
    `not-done t-1: no lens thread completes it in ${CONTEXT_REL}/c-1/threads (${reason})`;
  const noSealedNote = (at: string): string => `not-done t-1: no sealed note in ${CONTEXT_REL}/c-1/ since ${at}`;

  it("a lens task with no thread exits 1 with the no lens thread line and moves nothing", () => {
    const { root } = lensClaimed("grugops-consultant-risk");
    expectNotDone(root, noLensThread("no thread for lens risk"));
  });

  it("a lens task does not complete on a sealed note alone (D-16)", () => {
    const { root } = lensClaimed("grugops-consultant-risk");
    sealed(root);
    expectNotDone(root, noLensThread("no thread for lens risk"));
  });

  it("a thread whose task: names another task does not complete it", () => {
    const { root } = lensClaimed("grugops-consultant-risk");
    thread(root, "risk", "t-9");
    expectNotDone(root, noLensThread("consultant-risk.md names task t-9"));
  });

  it("a thread for this task written before the claim's at counts, since a lens writes its file once (47-21, CR-01)", () => {
    const { root } = lensClaimed("grugops-consultant-risk");
    plantThread(root, "consultant-risk.md", `task: t-1\nlens: risk\nat: ${shifted(claimAt(root, "t-1"), -60_000)}\n\nearly\n`);
    expectDone(root);
  });

  it("the customer thread does not complete a task the risk lens adapter claimed", () => {
    const { root } = lensClaimed("grugops-consultant-risk");
    thread(root, "customer", "t-1");
    expectNotDone(root, noLensThread("no thread for lens risk, only for lens customer"));
  });

  it("a thread whose file name disagrees with its lens line does not count", () => {
    const { root, at } = lensClaimed("grugops-consultant-risk");
    plantThread(root, "consultant-risk.md", `task: t-1\nlens: finance\nat: ${shifted(at, 1000)}\n\nx\n`);
    expectNotDone(root, noLensThread("consultant-risk.md carries lens finance, which its file name does not name"));
  });

  it("a thread file that does not parse is named in the not-done line with its parse reason", () => {
    const { root } = lensClaimed("grugops-consultant-risk");
    plantThread(root, "consultant-risk.md", "not a thread\n");
    expectNotDone(
      root,
      noLensThread(
        "consultant-risk.md cannot be read as a lens thread: the thread has fewer lines than its three headers and a body",
      ),
    );
  });

  it("the dynamic lens adapter completes on any lens-named thread carrying its task id", () => {
    const { root } = lensClaimed("grugops-consultant-dynamic");
    thread(root, "console-cert-reviewer", "t-9");
    expectNotDone(root, noLensThread("no thread names task t-1"));
    rmSync(join(root, CONTEXT_REL, "c-1", "threads"), { recursive: true });
    thread(root, "console-cert-reviewer", "t-1");
    expectDone(root);
  });

  it("the base grugops-consultant adapter keeps the sealed-note rule: a thread alone exits 1, a sealed note completes", () => {
    const { root, at } = lensClaimed("grugops-consultant");
    thread(root, "risk", "t-1");
    expectNotDone(root, noSealedNote(at));
    sealed(root);
    expectDone(root);
  });

  it("a task claimed by another adapter is unaffected by a thread file", () => {
    const { root, at } = lensClaimed("grugops-designer");
    thread(root, "risk", "t-1");
    expectNotDone(root, noSealedNote(at));
    sealed(root);
    expectDone(root);
  });

  it("a claim record without an agent line follows the sealed-note rule, whatever its by line says", () => {
    const { root, at } = lensClaimed("grugops-consultant-risk");
    const path = claimPath(root, "t-1");
    writeFileSync(path, readFileSync(path, "utf8").replace(/^agent: .*\n/m, ""));
    expect(readFileSync(path, "utf8")).not.toContain("agent:");
    thread(root, "risk", "t-1");
    expectNotDone(root, noSealedNote(at));
    sealed(root);
    expectDone(root);
  });

  it("a symbolic link at threads/ is exit 2 by name and the task stays claimed", (ctx) => {
    const { root } = lensClaimed("grugops-consultant-risk");
    mkdirSync(join(root, CONTEXT_REL, "c-1"), { recursive: true });
    const outside = mkTmp("grugops-claim-threads-outside-");
    const rel = `${CONTEXT_REL}/c-1/threads`;
    const skipped = stageSymlinkOrSkip(
      outside,
      join(root, ...rel.split("/")),
      "symlink leaving the repository root",
      `scripts/runnable-ref/claim.test.ts: ${rel} (plan 47-04)`,
    );
    if (skipped !== null) {
      ctx.skip(`W50-T229: ${skipLine(skipped, "scripts/runnable-ref/note.test.ts's thread verb link cases (the same owner)")}`);
    }
    const before = claimTree(root, "t-1");
    expectRefused(run(root, "done", "t-1"), rel, "symbolic link");
    expectNothingMoved(root, "t-1", before);
  });

  it("a thread name that is a directory is exit 2 and never read", () => {
    const { root } = lensClaimed("grugops-consultant-risk");
    mkdirSync(join(root, CONTEXT_REL, "c-1", "threads", "consultant-risk.md"), { recursive: true });
    const before = claimTree(root, "t-1");
    expectRefused(run(root, "done", "t-1"), "consultant-risk.md", "not a regular file");
    expectNothingMoved(root, "t-1", before);
  });

  it("the adapter prefix is kit-model's, and exactly five agent names are lens adapters", () => {
    expect(CONSULT_ADAPTER_PREFIX).toBe(AGENT_ADAPTER_PREFIX);
    const lensAgents = CONSULT_LENS_SLOTS.map((slot) => `grugops-consultant-${slot}`);
    expect(lensAgents).toHaveLength(5);
    for (const [i, agent] of lensAgents.entries()) expect(lensAdapterSlot(agent)).toBe(CONSULT_LENS_SLOTS[i]);
    for (const agent of ["grugops-consultant", "grugops-consultant-skeptic", "grugops-designer", "consultant-risk", ""]) {
      expect(lensAdapterSlot(agent), agent).toBeNull();
    }
  });

  it("the thread format reads back what it renders, and refuses a malformed header", () => {
    const text = renderLensThread({ task: "t-1", lens: "risk", at: "2026-12-03T10:00:00.000Z", body: "a\nb\n\n" });
    expect(text).toBe("task: t-1\nlens: risk\nat: 2026-12-03T10:00:00.000Z\n\na\nb\n");
    expect(parseLensThread(text)).toEqual({ kind: "ok", task: "t-1", lens: "risk", at: "2026-12-03T10:00:00.000Z", body: "a\nb" });
    for (const bad of [
      "lens: risk\ntask: t-1\nat: 2026-12-03T10:00:00.000Z\n\nx\n",
      "task: t-1\ntask: t-2\nlens: risk\nat: 2026-12-03T10:00:00.000Z\n\nx\n",
      "task: t-1\nlens: Risk\nat: 2026-12-03T10:00:00.000Z\n\nx\n",
      "task: t-1\nlens: risk\nat: yesterday\n\nx\n",
      "task: t-1\nlens: risk\nat: 2026-12-03T10:00:00.000Z\nx\n",
      "",
    ]) {
      expect(parseLensThread(bad).kind, JSON.stringify(bad)).toBe("refused");
    }
  });
});

// ── a lens task after a stale sweep (plan 47-21, CR-01, D-28) ──────────────────────────────────────

describe("lens task after a stale sweep (47-21, CR-01)", () => {
  it("a lens task whose claim went stale after its thread was written completes after a sweep and a new claim", () => {
    const root = lensRepo("t-1", "c-1");
    configure(root, { stale_ttl_minutes: 30 });
    // 2026-12-17, plan 49-03 (D-08): the session that claimed is gone, so the claim is a dead claim of this machine.
    const first = runEnv(GONE_ENV, root, "claim", "t-1", "--by", "grugops-consultant-risk");
    expect(first.status, first.stderr).toBe(0);
    const threaded = runNote(root, "thread", "c-1", "--lens", "risk", "--task", "t-1", "--body", "the risk answer");
    expect(threaded.status, threaded.stderr).toBe(0);

    // The session dies before `done`: the claim and the thread both grow older than the TTL.
    age(root, "t-1", 31 * MINUTE_MS);
    const file = join(root, CONTEXT_REL, "c-1", "threads", "consultant-risk.md");
    const text = readFileSync(file, "utf8");
    const threadAt = /^at: (.+)$/m.exec(text)?.[1];
    expect(threadAt, "PREMISE: the thread carries an at line").toBeDefined();
    writeFileSync(file, text.replace(/^at: .+$/m, `at: ${shifted(threadAt as string, -31 * MINUTE_MS)}`));

    const swept = run(root, "sweep");
    expect(swept.stderr).toBe("");
    expect(swept.stdout).toBe("swept 1\nreclaimed t-1\n");
    expect(swept.status).toBe(0);

    const again = run(root, "claim", "t-1", "--by", "grugops-consultant-risk");
    expect(again.status, again.stderr).toBe(0);
    const before = readFileSync(file);
    const kept = runNote(root, "thread", "c-1", "--lens", "risk", "--task", "t-1", "--body", "a second answer");
    expect(kept.stderr).toBe("");
    expect(kept.stdout).toBe(
      "kept c-1 risk: a thread for task t-1 is already there and was not replaced; claim.js done accepts it\n",
    );
    expect(kept.status).toBe(0);
    expect(readFileSync(file).equals(before), "the thread file is unchanged").toBe(true);

    const done = run(root, "done", "t-1");
    expect(done.stderr).toBe("");
    expect(done.stdout).toBe("done t-1\n");
    expect(done.status).toBe(0);
    expect(existsSync(join(root, QUEUE_DONE_REL, "t-1.md"))).toBe(true);
  });
});

// ── the synthesis claim waits for the lens tasks (plan 47-29, GAP-47-15-R10, T-47-74) ────────────────────

describe("synthesis claim waits for the lens tasks (47-29, R10)", () => {
  /** Writes pending/<task>.md whose `ref:` line names `folder`, with `extra` lines after it. */
  function pendingIn(root: string, task: string, folder: string, extra = ""): void {
    writeFileSync(
      join(root, QUEUE_PENDING_REL, `${task}.md`),
      `# subtask ${task}\nref: .grugops/context/${folder}/\n${extra}`,
    );
  }

  /** The mark Workflow 19 Panel step 13 gives the synthesis subtask; only a marked file is gated (47-31, WR-06). */
  const MARK = "consult: synthesis\n";

  /**
   * A panel consult in folder `c-1`: the routing task in done/, lens task `c-1-finance` claimed by its lens adapter,
   * lens task `c-1-risk` in pending/, and the synthesis subtask `c-1-synth` in pending/.
   */
  function panelRepo(): string {
    const root = repo();
    mkdirSync(join(root, QUEUE_DONE_REL), { recursive: true });
    writeFileSync(join(root, QUEUE_DONE_REL, "c-1-routing.md"), "# subtask c-1-routing\nref: .grugops/context/c-1/\n");
    pendingIn(root, "c-1-finance", "c-1");
    pendingIn(root, "c-1-risk", "c-1");
    const finance = run(root, "claim", "c-1-finance", "--by", "grugops-consultant-finance");
    expect(finance.status, finance.stderr).toBe(0);
    pendingIn(root, "c-1-synth", "c-1", MARK);
    return root;
  }

  /** The queue as `claim` sees it: every pending and claimed name, and each claimed record's bytes. */
  function queueSnapshot(root: string): string {
    const pending = readdirSync(join(root, QUEUE_PENDING_REL)).sort();
    const claimed = readdirSync(join(root, QUEUE_CLAIMED_REL))
      .sort()
      .map((name) => `${name}:${readdirSync(join(root, QUEUE_CLAIMED_REL, name)).sort().join(",")}`);
    return JSON.stringify({ pending, claimed });
  }

  /** The exit-1 line of a synthesis claim refused while `open` lists the lens tasks still open. */
  const waiting = (open: string): string =>
    `refused c-1-synth: lens tasks of c-1 are still open: ${open}; claim it after every lens task is in done/ ` +
    "(Workflow 19 Panel step 13)\n";

  it("a base consultant claim exits 1 naming each open lens task, and moves nothing", () => {
    const root = panelRepo();
    const before = queueSnapshot(root);
    const r = run(root, "claim", "c-1-synth", "--by", "grugops-consultant");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe(waiting("c-1-finance (claimed), c-1-risk (pending)"));
    expect(r.status).toBe(1);
    expect(queueSnapshot(root)).toBe(before);
    expect(existsSync(join(root, QUEUE_PENDING_REL, "c-1-synth.md"))).toBe(true);
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "c-1-synth"))).toBe(false);
  });

  it("once every lens task is in done/, the same claim succeeds", () => {
    const root = panelRepo();
    const risk = run(root, "claim", "c-1-risk", "--by", "grugops-consultant-risk");
    expect(risk.status, risk.stderr).toBe(0);
    expect(run(root, "claim", "c-1-synth", "--by", "grugops-consultant").stdout).toBe(
      waiting("c-1-finance (claimed), c-1-risk (claimed)"),
    );
    for (const lens of ["finance", "risk"]) {
      const threaded = runNote(root, "thread", "c-1", "--lens", lens, "--task", `c-1-${lens}`, "--body", `the ${lens} answer`);
      expect(threaded.status, threaded.stderr).toBe(0);
      const done = run(root, "done", `c-1-${lens}`);
      expect(done.status, done.stdout + done.stderr).toBe(0);
    }
    const r = run(root, "claim", "c-1-synth", "--by", "grugops-consultant");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("claimed c-1-synth by grugops-consultant\n");
    expect(r.status).toBe(0);
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "c-1-synth", "c-1-synth.md"))).toBe(true);
  });

  it("a sibling of the folder claimed by grugops-ba-pm does not hold it; the pending lens task still does", () => {
    const root = panelRepo();
    pendingIn(root, "c-1-ask", "c-1");
    const ask = run(root, "claim", "c-1-ask", "--by", "grugops-ba-pm");
    expect(ask.status, ask.stderr).toBe(0);
    expect(run(root, "claim", "c-1-synth", "--by", "grugops-consultant").stdout).toBe(
      waiting("c-1-finance (claimed), c-1-risk (pending)"),
    );
  });

  it("a sibling subtask file that cannot be read holds it and is named by its path, and nothing moves (fail closed)", () => {
    const root = repo();
    mkdirSync(join(root, QUEUE_CLAIMED_REL), { recursive: true });
    pendingIn(root, "c-1-synth", "c-1", MARK);
    mkdirSync(join(root, QUEUE_PENDING_REL, "c-1-x.md"));
    writeFileSync(join(root, QUEUE_PENDING_REL, "c-1-y.md"), "# subtask c-1-y\nref: elsewhere\n");
    const before = queueSnapshot(root);
    const r = run(root, "claim", "c-1-synth", "--by", "grugops-consultant");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe(
      "refused c-1-synth: pending/c-1-x.md cannot be judged (is not a regular file); " +
        "pending/c-1-y.md cannot be judged (has no valid ref: line); fix them before the synthesis is claimed\n",
    );
    expect(r.status).toBe(1);
    expect(queueSnapshot(root)).toBe(before);
  });

  it("the review's WR-06 probe: a routing claim by the base adapter is not held by an unmarked same-folder subtask", () => {
    const root = repo();
    mkdirSync(join(root, QUEUE_CLAIMED_REL), { recursive: true });
    pendingIn(root, "synth", "t1-consult-1");
    pendingIn(root, "route", "t1-consult-1");
    const r = run(root, "claim", "route", "--by", "grugops-consultant");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("claimed route by grugops-consultant\n");
    expect(r.status).toBe(0);
  });

  it("a single-mode claim by the base adapter is not held by a same-folder lens task in claimed/", () => {
    const root = panelRepo();
    pendingIn(root, "c-1-ask", "c-1");
    const r = run(root, "claim", "c-1-ask", "--by", "grugops-consultant");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("claimed c-1-ask by grugops-consultant\n");
    expect(r.status).toBe(0);
  });

  it("the review's WR-07 probe: a ref-less sibling holds the marked synthesis at exit 1 and is named in its own clause", () => {
    const root = repo();
    mkdirSync(join(root, QUEUE_CLAIMED_REL), { recursive: true });
    pendingIn(root, "synth", "t1-consult-1", MARK);
    writeFileSync(join(root, QUEUE_PENDING_REL, "broken.md"), "# subtask broken\n");
    const before = queueSnapshot(root);
    const r = run(root, "claim", "synth", "--by", "grugops-consultant");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe(
      "refused synth: pending/broken.md cannot be judged (has no valid ref: line); fix it before the synthesis is claimed\n",
    );
    expect(r.status).toBe(1);
    expect(queueSnapshot(root)).toBe(before);
  });

  it("the same broken file does not hold a routing claim by the base adapter", () => {
    const root = repo();
    mkdirSync(join(root, QUEUE_CLAIMED_REL), { recursive: true });
    pendingIn(root, "route", "t1-consult-1");
    writeFileSync(join(root, QUEUE_PENDING_REL, "broken.md"), "# subtask broken\n");
    const r = run(root, "claim", "route", "--by", "grugops-consultant");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("claimed route by grugops-consultant\n");
    expect(r.status).toBe(0);
  });

  it("a subtask whose consult: line is not exactly `consult: synthesis` is refused at exit 2 naming the file", () => {
    const root = repo();
    mkdirSync(join(root, QUEUE_CLAIMED_REL), { recursive: true });
    pendingIn(root, "c-1-synth", "c-1", "consult: synth\n");
    const before = queueSnapshot(root);
    const r = run(root, "claim", "c-1-synth", "--by", "grugops-consultant");
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain("pending/c-1-synth.md");
    expect(r.status).toBe(2);
    expect(queueSnapshot(root)).toBe(before);
  });
});

// ── the landing subtask's release rides in T (plan 47.1-25, G-47.1-8) ──────────────────────────────────

// UAT test 8 found gap G-47.1-8: every agent landing left `claimed/<task>/` on `target`, because Workflow 05 step 8
// committed the landing records while the landing subtask was still claimed, and `done` ran after the merge on the
// working branch. Workflow 05 step 8 now orders the landing as: the landing `observation`, then `done`, then the
// records commit that becomes T, then the merge. These cases run that order with the committed claim.js and note.js
// in a temporary git repository, for each merge style, and a control runs the old order to show the defect.

// A git environment with no dependence on the developer's own config (copied from check-diff-disposition.test.ts):
// no global or system config is read, and the identity comes from env.
const GIT_ENV: NodeJS.ProcessEnv = {
  ...process.env,
  GIT_AUTHOR_NAME: "grugops harness",
  GIT_AUTHOR_EMAIL: "harness@example.invalid",
  GIT_COMMITTER_NAME: "grugops harness",
  GIT_COMMITTER_EMAIL: "harness@example.invalid",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_SYSTEM: "/dev/null",
};

function gitIn(cwd: string, args: string[]): string {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", env: GIT_ENV });
  if (r.status !== 0) {
    throw new Error(
      `harness: \`git ${args.join(" ")}\` failed in ${cwd} (status ${r.status})\n${r.stdout ?? ""}${r.stderr ?? ""}`,
    );
  }
  return r.stdout ?? "";
}

describe("a landing that closes its subtask before the records commit leaves `target` with no claim (47.1-25; G-47.1-8)", () => {
  type Style = "squash" | "merge" | "ff";
  const TASK = "abc-001-land";
  const BRANCH = "grugops/abc-001";

  /** Merges the working branch into `main` per `style`, from a checkout of `main`. */
  function mergeInto(root: string, style: Style): void {
    gitIn(root, ["checkout", "-q", "main"]);
    if (style === "squash") {
      gitIn(root, ["merge", "-q", "--squash", BRANCH]);
      gitIn(root, ["commit", "-q", "-m", "feat(abc-001): land abc-001 at S"]);
    } else if (style === "merge") {
      gitIn(root, ["merge", "-q", "--no-ff", "-m", "Merge abc-001 at S", BRANCH]);
    } else {
      gitIn(root, ["merge", "-q", "--ff-only", BRANCH]);
    }
  }

  /** A landing on `main` per `style`, run in the order Workflow 05 step 8 writes (`new`) or in the old order (`old`). */
  function landing(style: Style, order: "new" | "old"): string {
    const root = repo(TASK);
    gitIn(root, ["init", "-q", "-b", "main"]);
    writeFileSync(join(root, "README.md"), "placeholder\n");
    gitIn(root, ["add", "README.md"]);
    gitIn(root, ["commit", "-q", "-m", "chore: base"]);

    gitIn(root, ["checkout", "-q", "-b", BRANCH]);
    writeFileSync(join(root, "code.txt"), "the ticket's change\n");
    gitIn(root, ["add", "code.txt"]);
    gitIn(root, ["commit", "-q", "-m", "feat(abc-001): the change"]);
    const s = gitIn(root, ["rev-parse", "HEAD"]).trim();

    const claimed = run(root, "claim", TASK, "--by", "grugops-qe-e2e");
    expect(claimed.status, claimed.stderr).toBe(0);
    gitIn(root, ["add", QUEUE_REL]);
    gitIn(root, ["commit", "-q", "-m", "chore(abc-001): claim the landing"]);

    const noted = runNote(
      root, "add", TASK, "--kind", "observation", "--by", "qe-e2e", "--confidence", "high",
      "--body", `landing: abc-001 at ${s}, target main, merge_style ${style}`,
    );
    expect(noted.status, noted.stderr).toBe(0);
    if (order === "new") {
      const done = run(root, "done", TASK);
      expect(done.stderr).toBe("");
      expect(done.status).toBe(0);
    }
    gitIn(root, ["add", "-A"]);
    gitIn(root, ["commit", "-q", "-m", `docs(abc-001): landing records at ${s}`]);
    const t = gitIn(root, ["rev-parse", "HEAD"]).trim();

    // Workflow 05 step 8's gate's-records rule on T: S is an ancestor, and S..T changes only the gate's records.
    gitIn(root, ["merge-base", "--is-ancestor", s, t]);
    expect(gitIn(root, ["diff", "--name-only", s, t, "--", `:(exclude)${CONTEXT_REL}/`, `:(exclude)${QUEUE_REL}/`])).toBe("");

    mergeInto(root, style);
    if (order === "old") {
      gitIn(root, ["checkout", "-q", BRANCH]);
      const done = run(root, "done", TASK);
      expect(done.status, done.stderr).toBe(0);
      gitIn(root, ["add", "-A"]);
      gitIn(root, ["commit", "-q", "-m", "chore(abc-001): release the landing claim"]);
      gitIn(root, ["checkout", "-q", "main"]);
    }
    return root;
  }

  it.each(["squash", "merge", "ff"] as const)("%s: `target` holds no claim for the landing and keeps its full capacity", (style) => {
    const root = landing(style, "new");
    expect(gitIn(root, ["rev-parse", "--abbrev-ref", "HEAD"]).trim()).toBe("main");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, TASK))).toBe(false);
    expect(existsSync(join(root, QUEUE_DONE_REL, `${TASK}.md`))).toBe(true);
    const free = run(root, "free");
    expect(free.status, free.stderr).toBe(0);
    expect(free.stdout.startsWith("free 3")).toBe(true);
    expect(gitIn(root, ["status", "--porcelain"])).toBe("");
  });

  it("control: `done` after the merge leaves the claim on `target`", () => {
    const root = landing("squash", "old");
    expect(gitIn(root, ["rev-parse", "--abbrev-ref", "HEAD"]).trim()).toBe("main");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, TASK))).toBe(true);
    const free = run(root, "free");
    expect(free.status, free.stderr).toBe(0);
    expect(free.stdout.startsWith("free 2")).toBe(true);
  });
});

// ── release (plan 49-03, D-12): the human-only way out of a reported claim ────────────────────────────

describe("release (plan 49-03, D-12)", () => {
  /** A repository with `t1` claimed from another machine: no sweep would ever touch it. */
  function foreignRepo(): string {
    const root = repo("t1");
    expect(runEnv(GONE_ENV, root, "claim", "t1", "--by", "grugops-qe-e2e").status).toBe(0);
    const file = claimPath(root, "t1");
    writeFileSync(file, readFileSync(file, "utf8").replace(/^host: .+$/m, "host: ffffffffffffffff"));
    return root;
  }

  it("returns the subtask to pending/, releases the claim, re-renders the log, prints released and exits 0", () => {
    const root = foreignRepo();
    const r = run(root, "release", "t1");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("released t1\n");
    expect(r.status).toBe(0);
    expect(readFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), "utf8")).toContain("t1");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1"))).toBe(false);
    expect(readFileSync(join(root, NOW_RUNNING_REL), "utf8")).not.toContain("| t1 |");
  });

  it("with pending/<task>.md already there it prints kept, changes nothing and exits 1", () => {
    const root = foreignRepo();
    writeFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), "# a newer copy\n");
    const before = treeDigest(join(root, QUEUE_REL));
    const r = run(root, "release", "t1");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("kept t1 (pending/t1.md already exists, so the claim stays)\n");
    expect(r.status).toBe(1);
    expect(treeDigest(join(root, QUEUE_REL))).toEqual(before);
  });

  it("with the subtask already in done/ it releases the claim, prints released (already done) and exits 0", () => {
    const root = foreignRepo();
    renameSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"), join(root, QUEUE_DONE_REL, "t1.md"));
    const r = run(root, "release", "t1");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("released t1 (already done)\n");
    expect(r.status).toBe(0);
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1"))).toBe(false);
    expect(existsSync(join(root, QUEUE_PENDING_REL, "t1.md"))).toBe(false);
  });

  it("a claim directory with no subtask anywhere is removed: released (no subtask to return), exit 0", () => {
    const root = repo();
    mkdirSync(join(root, QUEUE_CLAIMED_REL, "orphan"), { recursive: true });
    const r = run(root, "release", "orphan");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("released orphan (no subtask to return)\n");
    expect(r.status).toBe(0);
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "orphan"))).toBe(false);
    expect(run(root, "free").stdout).toMatch(/^free 3 /);
  });

  it("with no claim directory it prints not-claimed and exits 1, and creates nothing", () => {
    const root = repo("t1");
    const before = treeDigest(root);
    const r = run(root, "release", "t1");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("not-claimed t1\n");
    expect(r.status).toBe(1);
    expect(treeDigest(root)).toEqual(before);
  });

  it("an unsafe task name exits 2 with one Error line and an empty stdout", () => {
    const root = foreignRepo();
    const before = treeDigest(root);
    for (const task of ["..", "a/b", "a b"]) {
      const r = run(root, "release", task);
      expect(r.status, task).toBe(2);
      expect(r.stdout, task).toBe("");
      expect(r.stderr.startsWith("Error: "), task).toBe(true);
      expect(r.stderr.trimEnd().split("\n"), task).toHaveLength(1);
    }
    expect(treeDigest(root)).toEqual(before);
  });

  it("takes exactly one task, and --root", () => {
    const root = foreignRepo();
    expect(run(root, "release").status).toBe(2);
    expect(run(root, "release", "t1", "t2").status).toBe(2);
    expect(run(root, "release", "t1", "--by", "x").status).toBe(2);
    const elsewhere = run(tmpdir(), "release", "t1", "--root", root);
    expect(elsewhere.stdout).toBe("released t1\n");
  });

  it("a link at claimed/<task> exits 2 and is not followed", (ctx) => {
    const root = repo("t1");
    const target = mkTmp("grugops-release-link-");
    writeFileSync(join(target, "t1.md"), "# outside\n");
    mkdirSync(join(root, QUEUE_CLAIMED_REL), { recursive: true });
    const skipped = stageSymlinkOrSkip(
      target,
      join(root, QUEUE_CLAIMED_REL, "t1"),
      "symlink leaving the repository root",
      "scripts/runnable-ref/claim.test.ts: a claim directory release meets (plan 49-03)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T229: ${skipLine(skipped, "the claimed/ link case of done in this file (the same rule)")}`);
    }
    const r = run(root, "release", "t1");
    expect(r.status).toBe(2);
    expect(r.stdout).toBe("");
    expect(readFileSync(join(target, "t1.md"), "utf8")).toBe("# outside\n");
  });

  // 2026-12-18, plan 49-12 (WR-11): the usage part of release names --keep before --root.
  it("the usage line names release", () => {
    const r = run(repo(), "nope");
    expect(r.stderr).toContain("node claim.js release <task> [--keep pending|claimed] [--root <dir>]");
  });
});

// ── release --keep (plan 49-12, WR-11, D-26) ───────────────────────────────────────────────────────────────

describe("release --keep: a named human settles a kept claim (plan 49-12, WR-11, D-26)", () => {
  const NEWER = "# subtask t1\nref: .grugops/context/NEW/\n";
  /** A kept claim: t1 claimed through the program, and a newer pending/t1.md beside it. */
  function keptRepo(): string {
    const root = repoClaiming("t1");
    writeFileSync(join(root, QUEUE_PENDING_REL, "t1.md"), NEWER);
    return root;
  }

  it("--keep pending: the pending copy stays with the mark, the claim goes, `released t1 (kept the pending copy)`, exit 0", () => {
    const root = keptRepo();
    const r = run(root, "release", "t1", "--keep", "pending");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("released t1 (kept the pending copy)\n");
    expect(r.status).toBe(0);
    expectReturnedSubtask(root, "t1", NEWER);
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1"))).toBe(false);
    expect(readdirSync(join(root, QUEUE_PENDING_REL))).toEqual(["t1.md"]);
    expect(rows(root)).toEqual([]);
  });

  it("--keep claimed: pending/t1.md holds the claimed text with the mark, `released t1 (kept the claimed copy)`, exit 0", () => {
    const root = keptRepo();
    const r = run(root, "release", "t1", "--keep", "claimed");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("released t1 (kept the claimed copy)\n");
    expect(r.status).toBe(0);
    expectReturnedSubtask(root, "t1");
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1"))).toBe(false);
    expect(readdirSync(join(root, QUEUE_PENDING_REL))).toEqual(["t1.md"]);
    expect(rows(root)).toEqual([]);
  });

  it("no --keep: the kept line, exit 1, and the queue tree is unchanged (D-12)", () => {
    const root = keptRepo();
    const before = treeDigest(join(root, QUEUE_REL));
    const r = run(root, "release", "t1");
    expect(r.stdout).toBe("kept t1 (pending/t1.md already exists, so the claim stays)\n");
    expect(r.status).toBe(1);
    expect(treeDigest(join(root, QUEUE_REL))).toEqual(before);
  });

  it("only the claimed copy there: either value is a plain release", () => {
    for (const keep of ["pending", "claimed"]) {
      const root = repoClaiming("t1");
      const r = run(root, "release", "t1", "--keep", keep);
      expect(r.stdout, keep).toBe("released t1\n");
      expect(r.status, keep).toBe(0);
      expectReturnedSubtask(root, "t1");
    }
  });

  for (const [title, args] of [
    ["--keep both", ["release", "t1", "--keep", "both"]],
    ["--keep with no value", ["release", "t1", "--keep"]],
    ["--keep followed by another option", ["release", "t1", "--keep", "--root", "."]],
    ["--keep twice", ["release", "t1", "--keep", "pending", "--keep", "claimed"]],
    ["--keep on sweep", ["sweep", "--keep", "pending"]],
    ["--keep on adopt", ["adopt", "t1", "--keep", "pending"]],
    ["--keep on claim", ["claim", "t1", "--by", "grugops-qe-e2e", "--keep", "pending"]],
    ["--keep on done", ["done", "t1", "--keep", "claimed"]],
  ] as const) {
    it(`${title}: exit 2, one Error line, nothing changed`, () => {
      const root = keptRepo();
      const before = treeDigest(root);
      const r = run(root, ...args);
      expect(r.status, r.stderr).toBe(2);
      expect(r.stdout).toBe("");
      expect(r.stderr.startsWith("Error: "), r.stderr).toBe(true);
      expect(r.stderr.trimEnd().split("\n")).toHaveLength(1);
      expect(treeDigest(root)).toEqual(before);
    });
  }

  it("a value other than pending or claimed is refused by name", () => {
    expect(run(keptRepo(), "release", "t1", "--keep", "both").stderr).toContain("--keep takes pending or claimed");
  });
});

// ── adopt (plan 49-11, CR-02, D-26) ─────────────────────────────────────────────────────────────────────

/** The environment of a session that runs now: this machine, and the pid of this test process, which is alive. */
const ALIVE_ENV: Readonly<Record<string, string>> = { CLAUDE_PID: String(process.pid), CLAUDE_CODE_SESSION_ID: "s-adopter" };

/** The sweep's `live` group text. */
const LIVE_LINE = "this machine; its process is still running; a named human decides";

describe("adopt TASK (plan 49-11, CR-02, D-26)", () => {
  it("a dead claim is adopted, every later sweep reads it live at any age, and the agent's done succeeds (tracer)", () => {
    const root = repoClaiming("t1");
    const adopted = runEnv(ALIVE_ENV, root, "adopt", "t1");
    expect(adopted.stderr).toBe("");
    expect(adopted.stdout).toBe("adopted t1 by grugops-qe-e2e\n");
    expect(adopted.status).toBe(0);
    // D-09: no line of adopt names a host id, a hostname or a process id.
    for (const secret of [hostId(hostname()), hostname(), String(process.pid), GONE_PID]) {
      expect(adopted.stdout + adopted.stderr, secret).not.toContain(secret);
    }

    const fresh = run(root, "sweep");
    expect(fresh.stderr).toBe("");
    expect(fresh.stdout).toBe(`swept 0\nlive t1 (${LIVE_LINE})\n`);

    age(root, "t1", 60 * MINUTE_MS);
    const late = run(root, "sweep");
    expect(late.stdout).toBe(`swept 0\nlive t1 (${LIVE_LINE})\n`);
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"))).toBe(true);

    plantNote(root, "t1", "n1", sealedNote("n1", shifted(claimAt(root, "t1"), 1000)));
    const done = run(root, "done", "t1");
    expect(done.stderr).toBe("");
    expect(done.stdout).toBe("done t1\n");
    expect(done.status).toBe(0);
  });

  it("the adoption re-renders the log with the record's adapter", () => {
    const root = repoClaiming("t1");
    expect(runEnv(ALIVE_ENV, root, "adopt", "t1").status).toBe(0);
    const row = rows(root);
    expect(row).toHaveLength(1);
    expect(row[0]).toContain(`| t1 | grugops-qe-e2e | grugops-qe-e2e |  | ${claimAt(root, "t1")} |`);
  });

  it("a note sealed before the adoption does not finish the task: the new agent writes its own (fresh at)", () => {
    const root = repoClaiming("t1");
    const takenAt = claimAt(root, "t1");
    plantNote(root, "t1", "n0", sealedNote("n0", takenAt));
    expect(runEnv(ALIVE_ENV, root, "adopt", "t1").status).toBe(0);
    expect(Date.parse(claimAt(root, "t1"))).toBeGreaterThan(Date.parse(takenAt));
    const r = run(root, "done", "t1");
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/^not-done t1: /);
  });

  it("a live claim is not adopted: not-adopted with its reason, exit 1, and nothing changes", () => {
    const root = repo("t1");
    expect(runEnv(ALIVE_ENV, root, "claim", "t1", "--by", "grugops-qe-e2e").status).toBe(0);
    const before = treeDigest(join(root, QUEUE_REL));
    const r = runEnv(ALIVE_ENV, root, "adopt", "t1");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("not-adopted t1: its process is still running\n");
    expect(r.status).toBe(1);
    expect(treeDigest(join(root, QUEUE_REL))).toEqual(before);
  });

  it("with no claim directory it prints not-adopted (there is no claim), exits 1 and creates nothing", () => {
    const root = repo("t1");
    const before = treeDigest(root);
    const r = runEnv(ALIVE_ENV, root, "adopt", "t1");
    expect(r.stdout).toBe("not-adopted t1: there is no claim\n");
    expect(r.status).toBe(1);
    expect(treeDigest(root)).toEqual(before);
  });

  it("a host with no CLAUDE_PID still adopts, and its record says pid: unknown, so the next sweep asks a human (D-26)", () => {
    const root = repoClaiming("t1");
    const r = run(root, "adopt", "t1");
    expect(r.stdout).toBe("adopted t1 by grugops-qe-e2e\n");
    expect(readFileSync(claimPath(root, "t1"), "utf8")).toMatch(/^pid: unknown$/m);
    expect(run(root, "sweep").stdout).toBe(
      "swept 0\nunknown t1 (origin not recorded or not readable; a named human decides)\n",
    );
  });

  it("the usage line names adopt", () => {
    const r = run(repo(), "nope");
    expect(r.stderr).toContain("node claim.js adopt <task> [--root <dir>]");
  });
});

// ── adopt: one winner, and a death at any point leaves a claim somebody can act on (plan 49-11, CR-02) ──────────────

/** The host copy started with `extra` in its environment, without waiting, so two can run at once. */
function runAsyncEnv(extra: Readonly<Record<string, string>>, cwd: string, ...args: string[]): Promise<Ran> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [HOST_JS, ...args], { cwd, env: { ...HOST_ENV, ...extra } });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d: Buffer) => (stdout += d.toString("utf8")));
    child.stderr.on("data", (d: Buffer) => (stderr += d.toString("utf8")));
    child.on("error", reject);
    child.on("close", (status) => resolve({ status, stdout, stderr }));
  });
}

const ROUNDS = 20;

describe("adopt: exactly one session wins (plan 49-11, CR-02, T-49-46)", () => {
  it(`two adoptions of one dead claim started together give one adopted and one not-adopted, ${ROUNDS} rounds`, async () => {
    for (let round = 0; round < ROUNDS; round += 1) {
      const root = repoClaiming("t1");
      const both = await Promise.all([
        runAsyncEnv({ ...ALIVE_ENV, CLAUDE_CODE_SESSION_ID: "s-a" }, root, "adopt", "t1"),
        runAsyncEnv({ ...ALIVE_ENV, CLAUDE_CODE_SESSION_ID: "s-b" }, root, "adopt", "t1"),
      ]);
      const all = `round ${round}: ${JSON.stringify(both)}`;
      expect(both.map((r) => r.status).sort(), all).toEqual([0, 1]);
      expect(both.find((r) => r.status === 0)?.stdout, all).toBe("adopted t1 by grugops-qe-e2e\n");
      expect(both.find((r) => r.status === 1)?.stdout, all).toMatch(
        /^not-adopted t1: (another session is taking it over|its process is still running)\n$/,
      );
      const text = readFileSync(claimPath(root, "t1"), "utf8");
      expect(text.match(/^at:/gm) ?? [], all).toHaveLength(1);
      const winner = both[0]?.status === 0 ? "s-a" : "s-b";
      expect(text, all).toMatch(new RegExp(`^session: ${winner}$`, "m"));
      expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "adopting")), all).toBe(false);
    }
  }, 120_000);

  it(`an adoption and a sweep past the TTL started together leave the subtask in exactly one place, ${ROUNDS} rounds`, async () => {
    for (let round = 0; round < ROUNDS; round += 1) {
      const root = repoClaiming("t1");
      configure(root, { stale_ttl_minutes: 1 });
      age(root, "t1", 60 * MINUTE_MS);
      const [adopt, sweep] = await Promise.all([
        runAsyncEnv(ALIVE_ENV, root, "adopt", "t1"),
        runAsyncEnv({}, root, "sweep"),
      ]);
      const all = `round ${round}: ${JSON.stringify({ adopt, sweep })}`;
      expect(sweep.status, all).toBe(0);
      const inPending = existsSync(join(root, QUEUE_PENDING_REL, "t1.md"));
      const inClaimed = existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "t1.md"));
      expect([inPending, inClaimed].filter(Boolean), all).toHaveLength(1);
      if (adopt.status === 0) {
        expect(adopt.stdout, all).toBe("adopted t1 by grugops-qe-e2e\n");
        expect(inClaimed, all).toBe(true);
        expect(sweep.stdout, all).not.toContain("reclaimed t1");
        expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1", "adopting")), all).toBe(false);
      } else {
        expect(adopt.status, all).toBe(1);
        expect(adopt.stdout, all).toMatch(/^not-adopted t1: (there is no claim|another session is taking it over)\n$/);
        expect(sweep.stdout, all).toContain("reclaimed t1\n");
        expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1")), all).toBe(false);
      }
    }
  }, 120_000);
});

describe("adopt: a death at any point leaves a claim somebody can act on (plan 49-11, CR-02, T-49-47)", () => {
  it("a session that died inside adopt leaves adopting/: the sweep prints unknown at any age and moves nothing", () => {
    const root = repoClaiming("t1");
    configure(root, { stale_ttl_minutes: 1 });
    mkdirSync(join(root, QUEUE_CLAIMED_REL, "t1", "adopting"));
    age(root, "t1", 60 * MINUTE_MS);
    const before = treeDigest(join(root, QUEUE_CLAIMED_REL));
    const r = run(root, "sweep");
    expect(r.stderr).toBe("");
    expect(r.stdout).toBe("swept 0\nunknown t1 (origin not recorded or not readable; a named human decides)\n");
    expect(treeDigest(join(root, QUEUE_CLAIMED_REL))).toEqual(before);
    const adopt = runEnv(ALIVE_ENV, root, "adopt", "t1");
    expect(adopt.stdout).toBe("not-adopted t1: another session is taking it over\n");
    expect(adopt.status).toBe(1);
  });

  it("release of a claim a dead adoption left returns the subtask and removes the whole claim directory", () => {
    const root = repoClaiming("t1");
    mkdirSync(join(root, QUEUE_CLAIMED_REL, "t1", "adopting"));
    const r = run(root, "release", "t1");
    expect(r.stdout).toBe("released t1\n");
    expect(r.status).toBe(0);
    expectReturnedSubtask(root, "t1"); // 2026-12-18, plan 49-12 (WR-10): one `returned:` line more
    expect(existsSync(join(root, QUEUE_CLAIMED_REL, "t1"))).toBe(false);
  });

  it("a session that died after its adoption leaves a dead claim, timed from the adoption, that can be adopted again", () => {
    const root = repoClaiming("t1");
    configure(root, { stale_ttl_minutes: 30 });
    age(root, "t1", 60 * MINUTE_MS);
    expect(runEnv(GONE_ENV, root, "adopt", "t1").stdout).toBe("adopted t1 by grugops-qe-e2e\n");
    const inside = run(root, "sweep");
    expect(inside.stdout).toBe("swept 0\ndead t1 (this machine; its process is gone)\n");
    const again = runEnv(ALIVE_ENV, root, "adopt", "t1");
    expect(again.stdout).toBe("adopted t1 by grugops-qe-e2e\n");
    expect(run(root, "sweep").stdout).toBe(`swept 0\nlive t1 (${LIVE_LINE})\n`);
  });

  it("past the TTL counted from the adoption's at, a dead adopted claim is reclaimed", () => {
    const root = repoClaiming("t1");
    configure(root, { stale_ttl_minutes: 30 });
    expect(runEnv(GONE_ENV, root, "adopt", "t1").status).toBe(0);
    age(root, "t1", 31 * MINUTE_MS);
    expect(run(root, "sweep").stdout).toBe("swept 1\nreclaimed t1\n");
    expectReturnedSubtask(root, "t1"); // 2026-12-18, plan 49-12 (WR-10): one `returned:` line more
  });
});

describe("adopt: what it refuses (plan 49-11, D-11, D-12, T-49-44)", () => {
  it("an unsafe task name exits 2 with one Error line and changes nothing", () => {
    const root = repoClaiming("t1");
    const before = treeDigest(root);
    for (const task of ["..", "a/b", "a b", ""]) expectRefused(runEnv(ALIVE_ENV, root, "adopt", task), "invalid task name");
    expect(treeDigest(root)).toEqual(before);
  });

  it("an unknown flag and --by exit 2 with the usage", () => {
    const root = repoClaiming("t1");
    expectRefused(runEnv(ALIVE_ENV, root, "adopt", "t1", "--force"), "--force", "Usage: node claim.js");
    expectRefused(runEnv(ALIVE_ENV, root, "adopt", "t1", "--by", "grugops-security"), "--by", "Usage: node claim.js");
    expectRefused(runEnv(ALIVE_ENV, root, "adopt"), "Usage: node claim.js");
    expectRefused(runEnv(ALIVE_ENV, root, "adopt", "t1", "t2"), "Usage: node claim.js");
  });

  it("a link at claimed/<task> exits 2 and is not followed", (ctx) => {
    const root = repo("t1");
    const target = mkTmp("grugops-adopt-link-");
    writeFileSync(join(target, "claim.md"), "---\nby: grugops-qe-e2e\nat: 2000-01-01T00:00:00.000Z\ntask: t1\n---\n");
    writeFileSync(join(target, "t1.md"), "# outside\n");
    mkdirSync(join(root, QUEUE_CLAIMED_REL), { recursive: true });
    const skipped = stageSymlinkOrSkip(
      target,
      join(root, QUEUE_CLAIMED_REL, "t1"),
      "symlink leaving the repository root",
      "scripts/runnable-ref/claim.test.ts: a claim directory adopt meets (plan 49-11)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T229: ${skipLine(skipped, "the claimed/ link case of release in this file (the same rule)")}`);
    }
    const before = treeDigest(target);
    const r = runEnv(ALIVE_ENV, root, "adopt", "t1");
    expectRefused(r, "claimed/t1");
    expect(treeDigest(target)).toEqual(before);
  });

  it("a foreign claim gives not-adopted (another machine) and stays byte for byte", () => {
    const root = repoClaiming("t1");
    const file = claimPath(root, "t1");
    writeFileSync(file, readFileSync(file, "utf8").replace(/^host: .+$/m, "host: ffffffffffffffff"));
    const before = treeDigest(join(root, QUEUE_REL));
    const r = runEnv(ALIVE_ENV, root, "adopt", "t1");
    expect(r.stdout).toBe("not-adopted t1: it was claimed on another machine\n");
    expect(r.status).toBe(1);
    expect(treeDigest(join(root, QUEUE_REL))).toEqual(before);
  });
});
