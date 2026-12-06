// claim.test.ts — behavioral oracle for the SC-3 file-based queue + atomic work-claim primitive.
//
// Drives the COMMITTED compiled artifact scripts/claim.js (never the .ts): imports the compiled
// .js for the exported functions (claimTask / transition / sweepStale) and exercises them against
// mkdtempSync temp queue roots — nothing is written into the committed tree.
//
// Proves, per the Phase-20 Validation Architecture (CLAIM-01/02, SC-3) and the DOGF-02 seed:
//   SC-3a exclusivity      : claimTask(root, "t1", "engineer") → true (mkdirSync succeeds); a SECOND
//                            claimTask(root, "t1", "qe") → false (EEXIST = claim lost, NOT an error).
//   SC-3b real-error       : claiming into a MISSING claimed/ parent throws (ENOENT) — a real error
//                            is NEVER swallowed into a false "lost".
//   SC-3c rename transitions: a subtask file moves pending/<task>.md → claimed/<task>/<task>.md →
//                            done/<task>.md by atomic rename; at each step the file is gone from the
//                            source dir and present in the destination dir.
//   claim.md record        : a won claim writes claimed/<task>/claim.md carrying by / at / task.
//   TTL sweep (DOGF-02)    : sweepStale reclaims a claim whose claim.md `at` is older than the TTL
//                            (claim dir removed, returned list includes the task, subtask back in
//                            pending/) and does NOT reclaim a fresh claim — wall-clock TTL only.
//   Lifecycle (RUN-01)     : claimPending and completeTask take one subtask pending → claimed → done
//                            and release the claim directory, so the in-flight log empties.
//   Queue entries (T-41-03): a link or a FIFO at claim.md is never opened.
//   No usable record (WR-04): every entry the count sees has a row but for a tampered record, and the
//                            sweep frees a directory with no usable record once it is past the TTL.
//   The record (D-03, D-30): claim.md gains optional agent: and level: lines, and agent equals by.
//   The rules the CLI needs: the owner rule, the free count, the config read, the ref: read, the
//                            note-since-claim comparison and the sweep release.
//
// No-fabrication: every path proves BOTH the winning/pass side AND the losing/fail side.
// Vitest globals:false → import explicitly. Ships RED until the committed claim.js lands
// (correct test-first sequencing).

import { describe, it, expect, afterAll } from "vitest";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  existsSync,
  lstatSync,
  rmSync,
  symlinkSync,
  utimesSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { skipLine, stageShapeOrSkip } from "./check-platform-shapes.js";

const ROOT = join(import.meta.dirname, "..");
const CLAIM_JS = join(ROOT, "scripts", "claim.js");
const BOARD_READ_JS = join(ROOT, "scripts", "board-read.js");
const MODEL_TIERS_JS = join(ROOT, "scripts", "model-tiers.js");

const tmpDirs: string[] = [];
function freshTmp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  tmpDirs.push(d);
  return d;
}
afterAll(() => {
  for (const d of tmpDirs) rmSync(d, { recursive: true, force: true });
});

// Build a queue root with pending/, claimed/, done/ and (optionally) seed a pending subtask file.
function makeQueueRoot(prefix: string, pendingTasks: string[] = []): string {
  const root = freshTmp(prefix);
  for (const sub of ["pending", "claimed", "done"]) {
    mkdirSync(join(root, sub), { recursive: true });
  }
  for (const t of pendingTasks) {
    writeFileSync(join(root, "pending", `${t}.md`), `# subtask ${t}\nref: .grugops/context/${t}/\n`);
  }
  return root;
}

// Import the compiled .js. The committed .js must exist for this to resolve — the test-first contract.
const mod: typeof import("./claim.js") = await import(pathToFileURL(CLAIM_JS).href);

describe("claim.js — mkdirSync atomic claim exclusivity (SC-3a / CLAIM-02)", () => {
  it("first claimant wins (true); a second claimant on the same task loses (false, EEXIST)", () => {
    const root = makeQueueRoot("claim-excl-");
    expect(mod.claimTask(root, "t1", "engineer")).toBe(true);
    // Second claimant on the SAME task: EEXIST = claim lost, returns false — not an error.
    expect(mod.claimTask(root, "t1", "qe")).toBe(false);
  });

  it("a won claim writes claimed/<task>/claim.md carrying by / at / task", () => {
    const root = makeQueueRoot("claim-record-");
    expect(mod.claimTask(root, "t-rec", "engineer")).toBe(true);
    const claimMd = join(root, "claimed", "t-rec", "claim.md");
    expect(existsSync(claimMd)).toBe(true);
    const text = readFileSync(claimMd, "utf8");
    expect(text).toMatch(/^by:\s*engineer$/m);
    expect(text).toMatch(/^task:\s*t-rec$/m);
    expect(text).toMatch(/^at:\s*.+$/m);
  });
});

describe("claim.js — real-error distinction (SC-3b / no-fabrication)", () => {
  it("claiming into a MISSING claimed/ parent throws (ENOENT) — not swallowed into a false lost", () => {
    // A queue root with NO claimed/ dir: mkdirSync of claimed/<task> throws ENOENT (parent missing).
    const root = freshTmp("claim-noparent-");
    mkdirSync(join(root, "pending"), { recursive: true }); // deliberately omit claimed/
    expect(() => mod.claimTask(root, "t-err", "engineer")).toThrow();
  });

  it("rejects a path-traversal task name before any join (T-20-04)", () => {
    const root = makeQueueRoot("claim-traversal-");
    expect(() => mod.claimTask(root, "../escape", "engineer")).toThrow();
    expect(() => mod.claimTask(root, "..", "engineer")).toThrow();
  });
});

describe("claim.js — pending→claimed→done atomic-rename transitions (SC-3c / CLAIM-01)", () => {
  it("moves the subtask file pending → claimed → done; gone from source, present at destination", () => {
    const root = makeQueueRoot("claim-transitions-", ["job"]);
    const pending = join(root, "pending", "job.md");
    expect(existsSync(pending)).toBe(true);

    // Claim moves the subtask into the claim directory.
    expect(mod.claimTask(root, "job", "engineer")).toBe(true);
    mod.transition(root, "job", "pending", "claimed");
    expect(existsSync(pending)).toBe(false); // gone from pending/
    const claimed = join(root, "claimed", "job", "job.md");
    expect(existsSync(claimed)).toBe(true); // present under claimed/job/

    // Complete moves the subtask into done/.
    mod.transition(root, "job", "claimed", "done");
    expect(existsSync(claimed)).toBe(false); // gone from claimed/job/
    const done = join(root, "done", "job.md");
    expect(existsSync(done)).toBe(true); // present in done/
  });
});

describe("claim.js — explicit generous-TTL stale sweep (DOGF-02 seed)", () => {
  it("reclaims a TTL-expired claim (claim dir gone, returned, subtask back in pending) by wall-clock only", () => {
    const root = makeQueueRoot("claim-sweep-stale-", ["stale-job"]);
    // Claim it and move the subtask into the claim dir.
    expect(mod.claimTask(root, "stale-job", "engineer")).toBe(true);
    mod.transition(root, "stale-job", "pending", "claimed");
    // Backdate the claim.md `at` far into the past so any sane TTL treats it as expired.
    const claimMd = join(root, "claimed", "stale-job", "claim.md");
    const old = readFileSync(claimMd, "utf8").replace(/^at:.*$/m, "at: 2000-01-01T00:00:00.000Z");
    writeFileSync(claimMd, old);

    // Sweep with a generous TTL (1 hour); the 2000-dated claim is far past it.
    const reclaimed = mod.sweepStale(root, 60 * 60 * 1000);
    expect(reclaimed).toContain("stale-job");
    expect(existsSync(join(root, "claimed", "stale-job"))).toBe(false); // claim released
    expect(existsSync(join(root, "pending", "stale-job.md"))).toBe(true); // subtask returned to pending
  });

  it("does NOT reclaim a fresh claim (conservative — proves a real no-op path)", () => {
    const root = makeQueueRoot("claim-sweep-fresh-", ["fresh-job"]);
    expect(mod.claimTask(root, "fresh-job", "engineer")).toBe(true);
    mod.transition(root, "fresh-job", "pending", "claimed");
    // claim.md `at` is "now"; a 1-hour TTL must NOT reclaim it.
    const reclaimed = mod.sweepStale(root, 60 * 60 * 1000);
    expect(reclaimed).not.toContain("fresh-job");
    expect(existsSync(join(root, "claimed", "fresh-job"))).toBe(true); // claim still held
  });
});

describe("claim.js — queue-lock-DoS defense via by-injection (CR-02)", () => {
  // `by` is written RAW into claim.md frontmatter and is never validated. A newline-injected `by`
  // smuggles a far-future `at:` line ahead of the real one; sweepStale's first-match regex returns
  // the forged future timestamp, so the stale claim is NEVER reclaimed — a permanent queue lock.
  // claimTask MUST reject any `by` carrying an embedded newline.
  it("claimTask rejects a newline-injected `by` (no smuggled at: line)", () => {
    const root = makeQueueRoot("claim-by-injection-", ["dos-job"]);
    const injected = "attacker\nat: 2999-01-01T00:00:00.000Z";
    expect(() => mod.claimTask(root, "dos-job", injected)).toThrow(
      /single-line|newline/i,
    );
  });

  // Defense-in-depth: a claim.md that ALREADY carries more than one `at:` line (tampered or
  // malformed — the design writes exactly one) must NOT be trusted to the first match and left
  // un-sweepable. A multi-`at` record is treated as tampered and reclaimed regardless of which
  // timestamp the regex would have matched.
  it("sweepStale reclaims a tampered claim carrying multiple at: lines (not un-sweepable)", () => {
    const root = makeQueueRoot("claim-multi-at-", ["tampered-job"]);
    expect(mod.claimTask(root, "tampered-job", "engineer")).toBe(true);
    mod.transition(root, "tampered-job", "pending", "claimed");
    const claimMd = join(root, "claimed", "tampered-job", "claim.md");
    // Hand-write a tampered record: a forged far-future `at:` placed BEFORE the real stale one,
    // exactly the on-disk shape a by-injection would have produced.
    writeFileSync(
      claimMd,
      "---\nby: attacker\nat: 2999-01-01T00:00:00.000Z\n" +
        "at: 2000-01-01T00:00:00.000Z\ntask: tampered-job\n---\n",
    );
    const reclaimed = mod.sweepStale(root, 60 * 60 * 1000);
    expect(reclaimed).toContain("tampered-job"); // tampered claim is reclaimed, not locked forever
    expect(existsSync(join(root, "claimed", "tampered-job"))).toBe(false); // claim released
  });
});

describe("claim.js — claimPending: one call claims and moves the subtask (RUN-01, D-04)", () => {
  it("claims a pending subtask: the claim record and the subtask sit in claimed/, pending/ is empty", () => {
    const root = makeQueueRoot("claim-pending-", ["t"]);
    const outcome = mod.claimPending(root, "t", "grugops-qe-e2e");
    expect(outcome.kind).toBe("claimed");
    expect(existsSync(join(root, "claimed", "t", "t.md"))).toBe(true);
    expect(existsSync(join(root, "claimed", "t", "claim.md"))).toBe(true);
    expect(existsSync(join(root, "pending", "t.md"))).toBe(false);
    // The outcome carries the same `at` the record holds.
    if (outcome.kind !== "claimed") throw new Error("unreachable");
    expect(readFileSync(join(root, "claimed", "t", "claim.md"), "utf8")).toContain(`at: ${outcome.at}\n`);
  });

  it("a second claim on one task is lost, never a refusal, although the pending file is gone (D-08)", () => {
    const root = makeQueueRoot("claim-pending-lost-", ["t"]);
    expect(mod.claimPending(root, "t", "grugops-qe-e2e").kind).toBe("claimed");
    expect(mod.claimPending(root, "t", "grugops-security-nfr")).toEqual({ kind: "lost" });
    expect(existsSync(join(root, "claimed", "t", "t.md"))).toBe(true); // the winner's claim stands
  });

  it("refuses a task with no pending subtask, names it, and leaves no claim directory", () => {
    const root = makeQueueRoot("claim-pending-missing-");
    const outcome = mod.claimPending(root, "t", "grugops-qe-e2e");
    expect(outcome.kind).toBe("refused");
    if (outcome.kind !== "refused") throw new Error("unreachable");
    expect(outcome.reason).toContain("pending/t.md");
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
  });

  it("refuses a task already in done/ before it makes a claim directory", () => {
    const root = makeQueueRoot("claim-pending-done-", ["t"]);
    writeFileSync(join(root, "done", "t.md"), "# finished\n");
    expect(mod.claimPending(root, "t", "grugops-qe-e2e").kind).toBe("refused");
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(existsSync(join(root, "pending", "t.md"))).toBe(true);
  });

  it("a real failure is a refusal, never a false lost (a missing claimed/ directory)", () => {
    const root = freshTmp("claim-pending-noparent-");
    mkdirSync(join(root, "pending"), { recursive: true });
    writeFileSync(join(root, "pending", "t.md"), "# subtask t\nref: .grugops/context/t/\n");
    expect(mod.claimPending(root, "t", "grugops-qe-e2e").kind).toBe("refused");
    expect(existsSync(join(root, "pending", "t.md"))).toBe(true);
  });

  it.each([
    ["no ref: line", "# subtask t\n", "0 ref: lines"],
    ["two ref: lines", "# subtask t\nref: .grugops/context/t/\nref: .grugops/context/u/\n", "2 ref: lines"],
    ["a ref: line outside .grugops/context/", "# subtask t\nref: .grugops/context/../x/\n", "does not name one folder"],
  ])(
    "claimPending refuses a pending subtask whose ref subtaskRefFolder refuses, before takeClaim (WR-05): %s",
    (_name, text, phrase) => {
      const root = makeQueueRoot("claim-pending-badref-");
      writeFileSync(join(root, "pending", "t.md"), text);
      const outcome = mod.claimPending(root, "t", "grugops-qe-e2e");
      expect(outcome.kind).toBe("refused");
      if (outcome.kind !== "refused") throw new Error("unreachable");
      expect(outcome.reason).toContain(phrase);
      expect(outcome.reason).toContain("so done would refuse it; fix pending/t.md before it is claimed");
      expect(existsSync(join(root, "claimed", "t"))).toBe(false);
      expect(readFileSync(join(root, "pending", "t.md"), "utf8")).toBe(text);
    },
  );

  it("a pending file that is not a regular file is refused, never opened (WR-05)", () => {
    const root = makeQueueRoot("claim-pending-fifo-");
    const skipped = stageShapeOrSkip(
      "FIFO",
      join(root, "pending", "t.md"),
      "scripts/claim.test.ts: a FIFO at the pending subtask (plan 41-19)",
    );
    if (skipped !== null) {
      console.warn(skipLine(skipped, "the ref: refusal cases beside this one (the same check before takeClaim)"));
      return;
    }
    // In a child, so a read that opened the FIFO would end in the timeout rather than hang the suite.
    const script =
      `const m = await import(${JSON.stringify(pathToFileURL(CLAIM_JS).href)});` +
      `process.stdout.write(JSON.stringify(m.claimPending(${JSON.stringify(root)}, "t", "grugops-qe-e2e")));`;
    const r = spawnSync(process.execPath, ["--input-type=module", "-e", script], { encoding: "utf8", timeout: 10_000 });
    expect(r.signal, r.stderr).toBeNull();
    expect(r.status, r.stderr).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual({ kind: "refused", reason: "pending/t.md is not a regular file" });
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(lstatSync(join(root, "pending", "t.md")).isFIFO()).toBe(true);
  });

  it("throws on a path-traversal task name before any join (T-20-04)", () => {
    const root = makeQueueRoot("claim-pending-traversal-");
    expect(() => mod.claimPending(root, "../escape", "grugops-qe-e2e")).toThrow();
    expect(() => mod.claimPending(root, "..", "grugops-qe-e2e")).toThrow();
  });
});

describe("claim.js — completeTask: done releases the claim (RUN-01, Pitfall 1)", () => {
  it("moves the subtask to done/ and removes the claim directory", () => {
    const root = makeQueueRoot("claim-done-", ["t"]);
    expect(mod.claimPending(root, "t", "grugops-qe-e2e").kind).toBe("claimed");
    expect(mod.completeTask(root, "t")).toEqual({ kind: "done" });
    expect(existsSync(join(root, "done", "t.md"))).toBe(true);
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(readdirSync(join(root, "claimed"))).toEqual([]);
  });

  it("refuses a task with no claim directory", () => {
    const root = makeQueueRoot("claim-done-unclaimed-", ["t"]);
    expect(mod.completeTask(root, "t").kind).toBe("refused");
    expect(existsSync(join(root, "pending", "t.md"))).toBe(true);
  });

  it("finishes a crash between the rename and the removal: the claim is released", () => {
    const root = makeQueueRoot("claim-done-crash-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "claimed", "t", "claim.md"), "---\nby: a\nat: 2026-06-21T10:00:00.000Z\ntask: t\n---\n");
    writeFileSync(join(root, "done", "t.md"), "# finished\n");
    expect(mod.completeTask(root, "t")).toEqual({ kind: "done" });
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(existsSync(join(root, "done", "t.md"))).toBe(true);
  });

  it("refuses when a subtask sits in both claimed/ and done/, and changes neither", () => {
    const root = makeQueueRoot("claim-done-both-", ["t"]);
    expect(mod.claimPending(root, "t", "grugops-qe-e2e").kind).toBe("claimed");
    writeFileSync(join(root, "done", "t.md"), "# an earlier record\n");
    expect(mod.completeTask(root, "t").kind).toBe("refused");
    expect(readFileSync(join(root, "done", "t.md"), "utf8")).toBe("# an earlier record\n");
    expect(existsSync(join(root, "claimed", "t", "t.md"))).toBe(true);
  });

  it("refuses when the subtask is in neither claimed/ nor done/, and keeps the claim", () => {
    const root = makeQueueRoot("claim-done-neither-");
    mkdirSync(join(root, "claimed", "t"));
    expect(mod.completeTask(root, "t").kind).toBe("refused");
    expect(existsSync(join(root, "claimed", "t"))).toBe(true);
  });

  it("throws on a path-traversal task name before any join (T-20-04)", () => {
    const root = makeQueueRoot("claim-done-traversal-");
    expect(() => mod.completeTask(root, "../escape")).toThrow();
  });
});

describe("claim.js — queue entries are asked by lstat, never opened blind (T-41-03)", () => {
  const STALE = "---\nby: a\nat: 2000-01-01T00:00:00.000Z\ntask: t\n---\n";

  const TTL = 60 * 60 * 1000;

  // Runs the render and the sweep in a child process with a deadline: a FIFO opened for reading
  // blocks until a writer comes, and a blocked synchronous read inside this worker could never time out.
  function renderAndSweepInChild(root: string, now: number): { status: number | null; signal: string | null } {
    const script =
      `const m = await import(${JSON.stringify(pathToFileURL(CLAIM_JS).href)});` +
      `m.renderNowRunning(${JSON.stringify(root)});` +
      `m.sweepStale(${JSON.stringify(root)}, ${TTL}, ${now});`;
    const r = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
      encoding: "utf8",
      timeout: 10_000,
    });
    return { status: r.status, signal: r.signal };
  }

  it("a link at claimed/<task>/claim.md is never read: the row shows nothing of it, and the TTL is the directory's", () => {
    const root = makeQueueRoot("claim-link-");
    const elsewhere = join(freshTmp("claim-link-target-"), "record.md");
    writeFileSync(elsewhere, STALE);
    mkdirSync(join(root, "claimed", "t"));
    symlinkSync(elsewhere, join(root, "claimed", "t", "claim.md"));

    // The target says the claim is stale and names `a`. Reading it would drop the `unknown` and reclaim.
    mod.renderNowRunning(root);
    expect(readFileSync(join(root, "now-running.md"), "utf8")).toContain("| t |  |  |  | unknown |");
    expect(mod.sweepStale(root, TTL)).toEqual([]);
    expect(existsSync(join(root, "claimed", "t"))).toBe(true);

    // Past the TTL the directory goes, and the link goes with it: the target is untouched.
    expect(mod.sweepStale(root, TTL, Date.now() + 2 * TTL)).toEqual(["t"]);
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(readFileSync(elsewhere, "utf8")).toBe(STALE);
  });

  it(
    "a FIFO at claimed/<task>/claim.md is never opened: the row shows nothing of it, and the TTL is the directory's",
    () => {
      const root = makeQueueRoot("claim-fifo-");
      mkdirSync(join(root, "claimed", "t"));
      const skipped = stageShapeOrSkip(
        "FIFO",
        join(root, "claimed", "t", "claim.md"),
        "scripts/claim.test.ts: a FIFO at the claim record (plan 41-01)",
      );
      if (skipped !== null) {
        console.warn(skipLine(skipped, "the symlink case beside this one (the same lstat rule)"));
        return;
      }

      expect(renderAndSweepInChild(root, Date.now())).toEqual({ status: 0, signal: null });
      expect(readFileSync(join(root, "now-running.md"), "utf8")).toContain("| t |  |  |  | unknown |");
      expect(existsSync(join(root, "claimed", "t"))).toBe(true);

      expect(renderAndSweepInChild(root, Date.now() + 2 * TTL)).toEqual({ status: 0, signal: null });
      expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    },
    20_000,
  );

  it("a keeper file in claimed/ is no claim: the render and the sweep pass over it", () => {
    const root = makeQueueRoot("claim-keeper-");
    writeFileSync(join(root, "claimed", ".gitkeep"), "");
    expect(() => mod.renderNowRunning(root)).not.toThrow();
    expect(mod.sweepStale(root, 1)).toEqual([]);
    expect(existsSync(join(root, "claimed", ".gitkeep"))).toBe(true);
  });
});

describe("claim.js — the embed hazards are gone (research Pitfall 2)", () => {
  const claimTs = readFileSync(join(ROOT, "scripts", "claim.ts"), "utf8");

  it("the task-name pattern equals the one in scripts/context-io.ts, read as text", () => {
    const contextIo = readFileSync(join(ROOT, "scripts", "context-io.ts"), "utf8");
    const line = /^const TASK_NAME_RE = \/(.+)\/;$/m.exec(contextIo);
    expect(line).not.toBeNull();
    expect(mod.QUEUE_TASK_NAME_RE?.source).toBe(line?.[1]);
  });

  it("scripts/claim.ts holds no existence test: a failed read never reads as nothing there", () => {
    expect(claimTs).not.toMatch(/\bexistsSync\b/);
  });

  it("renderNowRunning takes its queue root from the caller, with no default", () => {
    expect(claimTs).toMatch(/export function renderNowRunning\(queueRoot: string\): void/);
    expect(mod.renderNowRunning.length).toBe(1);
  });
});

describe("claim.js — the record carries agent and level (D-03, D-30, T-41-01)", () => {
  it("claimPending writes by, agent, level, at and task in that order, with one at line", () => {
    const root = makeQueueRoot("claim-record-fields-", ["t"]);
    const outcome = mod.claimPending(root, "t", "grugops-software-engineer-mid", "mid");
    expect(outcome.kind).toBe("claimed");
    const text = readFileSync(join(root, "claimed", "t", "claim.md"), "utf8");
    const keys = text.split("\n").filter((l) => /^[a-z]+:/.test(l)).map((l) => l.split(":")[0]);
    expect(keys).toEqual(["by", "agent", "level", "at", "task"]);
    expect(text).toMatch(/^level: mid$/m);
    expect(text.match(/^at:/gm)).toHaveLength(1);
  });

  it("every record claimPending writes has agent equal to by, with or without a level", () => {
    const root = makeQueueRoot("claim-record-invariant-", ["a", "b"]);
    mod.claimPending(root, "a", "grugops-qe-e2e");
    mod.claimPending(root, "b", "grugops-software-engineer-senior", "senior");
    for (const task of ["a", "b"]) {
      const fields = mod.claimRecordFields(readFileSync(join(root, "claimed", task, "claim.md"), "utf8"));
      expect(fields.kind).toBe("record");
      if (fields.kind !== "record") throw new Error("unreachable");
      expect(fields.agent).not.toBe("");
      expect(fields.agent).toBe(fields.by);
    }
  });

  it("claimPending with no level writes no level line", () => {
    const root = makeQueueRoot("claim-record-nolevel-", ["t"]);
    mod.claimPending(root, "t", "grugops-qe-e2e");
    expect(readFileSync(join(root, "claimed", "t", "claim.md"), "utf8")).not.toMatch(/^level:/m);
  });

  it("a claimTask record with no fields has no agent or level line, and still renders and sweeps", () => {
    const root = makeQueueRoot("claim-record-old-", ["t"]);
    expect(mod.claimTask(root, "t", "engineer")).toBe(true);
    const claimMd = join(root, "claimed", "t", "claim.md");
    const text = readFileSync(claimMd, "utf8");
    expect(text).not.toMatch(/^agent:/m);
    expect(text).not.toMatch(/^level:/m);
    mod.renderNowRunning(root);
    expect(readFileSync(join(root, "now-running.md"), "utf8")).toMatch(/^\| t \| engineer \|  \|  \| /m);
    writeFileSync(claimMd, text.replace(/^at:.*$/m, "at: 2000-01-01T00:00:00.000Z"));
    expect(mod.sweepStale(root, 60_000)).toEqual(["t"]);
  });

  it("claimTask refuses a newline in agent or level, so neither can smuggle an at line (T-41-01)", () => {
    const root = makeQueueRoot("claim-record-injection-");
    const forged = "x\nat: 2999-01-01T00:00:00.000Z";
    expect(() => mod.claimTask(root, "a", "engineer", { agent: forged })).toThrow(/single-line|newline/i);
    expect(() => mod.claimTask(root, "b", "engineer", { level: forged })).toThrow(/single-line|newline/i);
    expect(existsSync(join(root, "claimed", "a"))).toBe(false);
    expect(existsSync(join(root, "claimed", "b"))).toBe(false);
  });

  it("claimPending refuses a level outside CLAIM_LEVELS, and no claim directory exists afterwards", () => {
    const root = makeQueueRoot("claim-record-badlevel-", ["t"]);
    expect(mod.claimPending(root, "t", "grugops-qe-e2e", "principal").kind).toBe("refused");
    expect(mod.claimPending(root, "t", "grugops-qe-e2e", "").kind).toBe("refused");
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(existsSync(join(root, "pending", "t.md"))).toBe(true);
  });

  it("CLAIM_LEVELS equals the level rows of scripts/model-tiers.ts", async () => {
    const tiers: typeof import("./model-tiers.js") = await import(pathToFileURL(MODEL_TIERS_JS).href);
    expect([...mod.CLAIM_LEVELS]).toEqual(tiers.LEVELS.map((row) => row.level));
  });

  it("the board reader takes a record with agent and level lines as one row (D-30)", async () => {
    const board: typeof import("./board-read.js") = await import(pathToFileURL(BOARD_READ_JS).href);
    const repo = freshTmp("claim-record-board-");
    const queueRoot = join(repo, ".grugops", "queue");
    for (const sub of ["pending", "claimed", "done"]) mkdirSync(join(queueRoot, sub), { recursive: true });
    writeFileSync(join(queueRoot, "pending", "t.md"), "# subtask t\nref: .grugops/context/t/\n");
    const outcome = mod.claimPending(queueRoot, "t", "grugops-software-engineer-mid", "mid");
    if (outcome.kind !== "claimed") throw new Error("the claim was not made");

    const result = board.readSnapshot(repo);
    const queue = result.snapshot.sources.queue;
    expect(queue.source === "ok" ? queue.value : []).toEqual([
      { task: "t", by: "grugops-software-engineer-mid", at: outcome.at },
    ]);
    expect(result.readErrors.filter((e) => e.source === "queue")).toEqual([]);
  });
});

describe("claim.js — claimRecordFields: one reading of a record (T-41-02)", () => {
  it("returns the fields, with an absent optional line as an empty string", () => {
    expect(
      mod.claimRecordFields("---\nby: a\nagent: a\nlevel: mid\nat: 2026-06-21T10:00:00.000Z\ntask: t\n---\n"),
    ).toEqual({ kind: "record", by: "a", agent: "a", level: "mid", at: "2026-06-21T10:00:00.000Z" });
    expect(mod.claimRecordFields("---\nby: a\nat: 2026-06-21T10:00:00.000Z\ntask: t\n---\n")).toEqual({
      kind: "record",
      by: "a",
      agent: "",
      level: "",
      at: "2026-06-21T10:00:00.000Z",
    });
  });

  it("reports two at lines as tampered and none as no-at", () => {
    expect(mod.claimRecordFields("by: a\nat: 2026-01-01\nat: 2099-01-01\n")).toEqual({ kind: "tampered" });
    expect(mod.claimRecordFields("by: a\ntask: t\n")).toEqual({ kind: "no-at" });
  });

  it("an empty value takes no text from the next line", () => {
    expect(mod.claimRecordFields("by:\nat:\ntask: t\n")).toEqual({ kind: "no-at" });
    const fields = mod.claimRecordFields("by:\nat: 2026-06-21T10:00:00.000Z\ntask: t\n");
    expect(fields).toMatchObject({ kind: "record", by: "", at: "2026-06-21T10:00:00.000Z" });
  });
});

describe("claim.js — claimOwnerRefusal: the Orchestrator never owns a claim (D-13, T-41-04)", () => {
  const refused = ["grugops-orchestrator", "orchestrator", "GRUGOPS-Orchestrator", "", "a b", "..", "a/b", "a\n"];

  it.each(refused)("refuses %j", (name) => {
    expect(mod.claimOwnerRefusal(name)).toEqual(expect.any(String));
  });

  it("accepts an adapter name", () => {
    expect(mod.claimOwnerRefusal("grugops-qe-e2e")).toBeNull();
  });

  it.each(refused)("claimPending refuses %j before any directory exists", (name) => {
    const root = makeQueueRoot("claim-owner-", ["t"]);
    expect(mod.claimPending(root, "t", name).kind).toBe("refused");
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(existsSync(join(root, "pending", "t.md"))).toBe(true);
  });
});

describe("claim.js — claimedCount: what takes a slot", () => {
  it("counts a task directory and skips a keeper file", () => {
    const root = makeQueueRoot("claim-count-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "claimed", ".gitkeep"), "");
    expect(mod.claimedCount(root)).toBe(1);
  });

  it("counts a dot-named directory, a link, and a stray file: over-counting can never over-spawn", () => {
    const root = makeQueueRoot("claim-count-stray-");
    mkdirSync(join(root, "claimed", ".hidden"));
    symlinkSync(join(root, "pending"), join(root, "claimed", ".link"));
    writeFileSync(join(root, "claimed", "stray.txt"), "");
    expect(mod.claimedCount(root)).toBe(3);
  });

  it("is 0 for an empty directory and throws when the directory cannot be read", () => {
    const root = makeQueueRoot("claim-count-empty-");
    expect(mod.claimedCount(root)).toBe(0);
    expect(() => mod.claimedCount(freshTmp("claim-count-none-"))).toThrow();
  });
});

describe("claim.js — claimedEntryNames: one listing behind the count and the render (plan 41-10, WR-04)", () => {
  it("claimedEntryNames holds what claimedCount counts: a keeper file is out, everything else is in", () => {
    const root = makeQueueRoot("claim-names-");
    mkdirSync(join(root, "claimed", "t"));
    mkdirSync(join(root, "claimed", ".hidden"));
    writeFileSync(join(root, "claimed", ".gitkeep"), "");
    writeFileSync(join(root, "claimed", "stray.txt"), "");
    symlinkSync(join(root, "pending"), join(root, "claimed", ".link"));
    const names = mod.claimedEntryNames(root);
    expect([...names].sort()).toEqual([".hidden", ".link", "stray.txt", "t"]);
    expect(mod.claimedCount(root)).toBe(names.length);
  });

  it("claimedEntryNames is empty for an empty directory and throws when the directory cannot be read", () => {
    expect(mod.claimedEntryNames(makeQueueRoot("claim-names-empty-"))).toEqual([]);
    expect(() => mod.claimedEntryNames(freshTmp("claim-names-none-"))).toThrow();
  });
});

describe("claim.js — a claim directory with no usable record (plan 41-10, WR-04)", () => {
  const TTL = 60 * 60 * 1000;

  /** The rows of the rendered table, under its header. */
  function renderedRows(root: string): string[] {
    mod.renderNowRunning(root);
    const lines = readFileSync(join(root, "now-running.md"), "utf8").split("\n");
    return lines.slice(lines.indexOf("| --- | --- | --- | --- | --- |") + 1).filter((l) => l !== "");
  }

  it("a record-less directory renders exactly one row, and an empty claimed/ the header alone", () => {
    const root = makeQueueRoot("claim-record-less-");
    expect(renderedRows(root)).toEqual([]);
    mkdirSync(join(root, "claimed", "orphan"));
    expect(renderedRows(root)).toEqual(["| orphan |  |  |  | unknown |"]);
  });

  it("a truncated record gives the same row, and none of its fields", () => {
    const root = makeQueueRoot("claim-truncated-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "claimed", "t", "claim.md"), "---\nby: x\n");
    expect(renderedRows(root)).toEqual(["| t |  |  |  | unknown |"]);
  });

  it("a record-less directory is judged by the directory's age: fresh stays, stale is reclaimed", () => {
    const root = makeQueueRoot("claim-record-less-sweep-");
    mkdirSync(join(root, "claimed", "orphan"));
    expect(mod.sweepStale(root, TTL)).toEqual([]);
    expect(existsSync(join(root, "claimed", "orphan"))).toBe(true);
    expect(mod.sweepStale(root, TTL, Date.now() + 2 * TTL)).toEqual(["orphan"]);
    expect(existsSync(join(root, "claimed", "orphan"))).toBe(false);
  });

  it.each([
    ["no at line", "---\nby: x\ntask: t\n---\n"],
    ["an empty at", "---\nby: x\nat:\ntask: t\n---\n"],
    ["an at that does not parse", "---\nby: x\nat: not a time\ntask: t\n---\n"],
  ])("a record with %s: a row of the name alone, and judged by the directory's age", (_name, record) => {
    const root = makeQueueRoot("claim-unusable-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "claimed", "t", "claim.md"), record);
    expect(renderedRows(root)).toEqual(["| t |  |  |  | unknown |"]);
    expect(mod.sweepStale(root, TTL)).toEqual([]);
    expect(mod.sweepStale(root, TTL, Date.now() + 2 * TTL)).toEqual(["t"]);
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
  });

  it("a stale record-less directory holding a subtask returns it to pending/", () => {
    const root = makeQueueRoot("claim-record-less-held-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "claimed", "t", "t.md"), "# subtask t\n");
    expect(mod.sweepStale(root, TTL, Date.now() + 2 * TTL)).toEqual(["t"]);
    expect(readFileSync(join(root, "pending", "t.md"), "utf8")).toBe("# subtask t\n");
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
  });

  it("a tampered record has no row, and is reclaimed at any age", () => {
    const root = makeQueueRoot("claim-tampered-row-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "claimed", "t", "claim.md"), "---\nby: attacker\nat: 2099-01-01T00:00:00.000Z\nat: 2000-01-01T00:00:00.000Z\n---\n");
    expect(renderedRows(root)).toEqual([]);
    expect(mod.claimedCount(root)).toBe(1);
    expect(mod.sweepStale(root, TTL)).toEqual(["t"]);
  });

  it("the TTL boundary of a directory: an age equal to the TTL stays, one millisecond older is reclaimed", () => {
    const root = makeQueueRoot("claim-boundary-");
    mkdirSync(join(root, "claimed", "t"));
    const { mtimeMs } = lstatSync(join(root, "claimed", "t"));
    expect(mod.sweepStale(root, TTL, mtimeMs + TTL)).toEqual([]);
    expect(existsSync(join(root, "claimed", "t"))).toBe(true);
    expect(mod.sweepStale(root, TTL, mtimeMs + TTL + 1)).toEqual(["t"]);
  });

  it("the age uses the unrounded mtimeMs: a fraction of a millisecond decides, in both directions", () => {
    const root = makeQueueRoot("claim-precision-");
    mkdirSync(join(root, "claimed", "t"));
    // 0.6 ms past a whole second, where the filesystem keeps it. Rounding either way moves the age by more than 0.25 ms.
    utimesSync(join(root, "claimed", "t"), 1_700_000_000.0006, 1_700_000_000.0006);
    const { mtimeMs } = lstatSync(join(root, "claimed", "t"));
    expect(mod.sweepStale(root, TTL, mtimeMs + TTL - 0.25)).toEqual([]);
    expect(mod.sweepStale(root, TTL, mtimeMs + TTL + 0.25)).toEqual(["t"]);
  });

  it("an entry that is not a directory stays where it is, past the TTL too", () => {
    const root = makeQueueRoot("claim-stray-stays-");
    writeFileSync(join(root, "claimed", "stray.txt"), "");
    symlinkSync(join(root, "pending"), join(root, "claimed", "link"));
    expect(mod.sweepStale(root, TTL, Date.now() + 2 * TTL)).toEqual([]);
    expect(existsSync(join(root, "claimed", "stray.txt"))).toBe(true);
    expect(lstatSync(join(root, "claimed", "link")).isSymbolicLink()).toBe(true);
  });

  it("a link directly under claimed/ is never read through: a row of the name alone", () => {
    const root = makeQueueRoot("claim-entry-link-");
    const elsewhere = freshTmp("claim-entry-link-target-");
    writeFileSync(join(elsewhere, "claim.md"), "---\nby: outsider\nat: 2000-01-01T00:00:00.000Z\ntask: t\n---\n");
    symlinkSync(elsewhere, join(root, "claimed", "t"));
    expect(renderedRows(root)).toEqual(["| t |  |  |  | unknown |"]);
  });

  it("an unsafe name shows through cell(), and nothing under it is read", () => {
    const root = makeQueueRoot("claim-unsafe-name-");
    mkdirSync(join(root, "claimed", "a|b c"));
    writeFileSync(join(root, "claimed", "a|b c", "claim.md"), "---\nby: outsider\nat: 2000-01-01T00:00:00.000Z\n---\n");
    expect(renderedRows(root)).toEqual(["| a\\|b c |  |  |  | unknown |"]);
    expect(mod.sweepStale(root, TTL, Date.now() + 2 * TTL)).toEqual([]);
  });

  it("two claims with one since sort by task, in a stable order", () => {
    const root = makeQueueRoot("claim-sort-tie-");
    for (const task of ["b", "a"]) {
      mkdirSync(join(root, "claimed", task));
      writeFileSync(join(root, "claimed", task, "claim.md"), `---\nby: x\nat: 2026-01-01T00:00:00.000Z\ntask: ${task}\n---\n`);
    }
    expect(renderedRows(root).map((row) => row.split(" | ")[0])).toEqual(["| a", "| b"]);
  });

  it("an unknown row sorts after every timed row, then by task", () => {
    const root = makeQueueRoot("claim-sort-unknown-");
    const timed = [
      ["iso", "2026-01-01T00:00:00.000Z"],
      // Date.parse reads this `at`, and its first letter sorts after the first letter of `unknown`.
      ["words", "Wed, 01 Jan 2020 00:00:00 GMT"],
    ];
    for (const [task, at] of timed) {
      mkdirSync(join(root, "claimed", task));
      writeFileSync(join(root, "claimed", task, "claim.md"), `---\nby: x\nat: ${at}\ntask: ${task}\n---\n`);
    }
    mkdirSync(join(root, "claimed", "z-orphan"));
    mkdirSync(join(root, "claimed", "a-orphan"));
    expect(renderedRows(root).map((row) => row.split(" | ")[0])).toEqual(["| iso", "| words", "| a-orphan", "| z-orphan"]);
  });

  it("one mixed fixture: the row count is claimedCount minus the tampered entry, and two renders are the same bytes", () => {
    const root = makeQueueRoot("claim-mixed-");
    const claimed = join(root, "claimed");
    const outside = join(freshTmp("claim-mixed-target-"), "record.md");
    writeFileSync(outside, "---\nby: outsider\nat: 2000-01-01T00:00:00.000Z\ntask: t\n---\n");
    const record = (task: string, text: string): void => {
      mkdirSync(join(claimed, task));
      writeFileSync(join(claimed, task, "claim.md"), text);
    };
    record("good", "---\nby: engineer\nat: 2026-01-01T00:00:00.000Z\ntask: good\n---\n");
    mkdirSync(join(claimed, "no-record"));
    record("no-at", "---\nby: nobody\n");
    record("bad-at", "---\nby: nobody\nat: not a time\n---\n");
    mkdirSync(join(claimed, "link-record"));
    symlinkSync(outside, join(claimed, "link-record", "claim.md"));
    mkdirSync(join(claimed, "fifo-record"));
    const skipped = stageShapeOrSkip(
      "FIFO",
      join(claimed, "fifo-record", "claim.md"),
      "scripts/claim.test.ts: a FIFO in the mixed fixture (plan 41-10)",
    );
    if (skipped !== null) {
      console.warn(skipLine(skipped, "the link record of this fixture (the same lstat rule)"));
      rmSync(join(claimed, "fifo-record"), { recursive: true });
    }
    writeFileSync(join(claimed, "stray.txt"), "");
    mkdirSync(join(claimed, "unsafe name"));
    mkdirSync(join(claimed, ".dot-dir"));
    writeFileSync(join(claimed, ".gitkeep"), "");
    record("tampered", "---\nby: attacker\nat: 2099-01-01T00:00:00.000Z\nat: 2000-01-01T00:00:00.000Z\ntask: tampered\n---\n");

    expect(renderInChild(root)).toEqual({ status: 0, signal: null });
    const first = readFileSync(join(root, "now-running.md"), "utf8");
    const rowCount = first.split("\n").filter((line) => line.startsWith("| ") && !/^\| (task|---) /.test(line)).length;
    expect(rowCount).toBe(mod.claimedCount(root) - 1);
    for (const forged of ["tampered", "attacker", "2099", "outsider", "nobody"]) expect(first).not.toContain(forged);

    expect(renderInChild(root)).toEqual({ status: 0, signal: null });
    expect(readFileSync(join(root, "now-running.md"), "utf8")).toBe(first);
  }, 20_000);

  // The render alone, in a child with a deadline: a FIFO opened for reading would block this worker for good.
  function renderInChild(root: string): { status: number | null; signal: string | null } {
    const script =
      `const m = await import(${JSON.stringify(pathToFileURL(CLAIM_JS).href)});` +
      `m.renderNowRunning(${JSON.stringify(root)});`;
    const r = spawnSync(process.execPath, ["--input-type=module", "-e", script], { encoding: "utf8", timeout: 10_000 });
    return { status: r.status, signal: r.signal };
  }
});

describe("claim.js — freeSlots: never negative (RUN-02)", () => {
  it.each([
    [3, 2, 1],
    [3, 3, 0],
    [3, 4, 0],
  ])("freeSlots(%i, %i) is %i", (wipLimit, claimed, free) => {
    expect(mod.freeSlots(wipLimit, claimed)).toBe(free);
  });
});

describe("claim.js — parseQueueConfig: a value counts only as a positive safe integer (RUN-02)", () => {
  const KEYS = ["wip_limit", "claim_cap", "stale_ttl_minutes"];

  it("a missing file gives the defaults, with a note naming each key", () => {
    const parsed = mod.parseQueueConfig(null);
    expect(parsed).toMatchObject({ wip_limit: 3, claim_cap: 2, stale_ttl_minutes: 30 });
    for (const key of KEYS) expect(parsed.notes.join("\n")).toContain(`queue.${key}`);
  });

  it("a set value is used with no note for it, and a missing key still gets one", () => {
    const parsed = mod.parseQueueConfig('{"queue":{"wip_limit":5}}');
    expect(parsed.wip_limit).toBe(5);
    expect(parsed.notes.join("\n")).not.toContain("queue.wip_limit");
    expect(parsed.notes).toContain("queue.claim_cap not set, default 2");
  });

  it("a config with all three set carries no note", () => {
    const text = '{"queue":{"wip_limit":4,"claim_cap":1,"stale_ttl_minutes":60}}';
    expect(mod.parseQueueConfig(text)).toEqual({ wip_limit: 4, claim_cap: 1, stale_ttl_minutes: 60, notes: [] });
  });

  it.each(["0", "-1", "2.5", '"3"', "1e400", "null", "true", "9007199254740992"])(
    "wip_limit %s falls back to 3 and says so",
    (value) => {
      const parsed = mod.parseQueueConfig(`{"queue":{"wip_limit":${value}}}`);
      expect(parsed.wip_limit).toBe(3);
      expect(parsed.notes).toContain("queue.wip_limit is not a positive integer, default 3");
    },
  );

  it.each(["{not json", "", "null", "[]", "5", '{"queue":null}', '{"queue":[]}', '{"other":1}'])(
    "content %j falls back to the defaults, notes each key and never throws",
    (text) => {
      const parsed = mod.parseQueueConfig(text);
      expect(parsed).toMatchObject({ wip_limit: 3, claim_cap: 2, stale_ttl_minutes: 30 });
      for (const key of KEYS) expect(parsed.notes.join("\n")).toContain(`queue.${key}`);
    },
  );
});

describe("claim.js — subtaskRefFolder: one anchored ref line (T-41-16)", () => {
  it("returns the folder, with or without a trailing slash", () => {
    expect(mod.subtaskRefFolder("# s\nref: .grugops/context/abc-1/\n")).toEqual({ kind: "folder", folder: "abc-1" });
    expect(mod.subtaskRefFolder("# s\nref: .grugops/context/abc-1\n")).toEqual({ kind: "folder", folder: "abc-1" });
    expect(mod.subtaskRefFolder("# s\r\nref: .grugops/context/abc-1/\r\n")).toEqual({ kind: "folder", folder: "abc-1" });
  });

  it.each([
    ["a missing ref line", "# s\n"],
    ["two ref lines", "ref: .grugops/context/a/\nref: .grugops/context/b/\n"],
    ["a good ref line beside a bad one", "ref: .grugops/context/a/\nref: ../../etc\n"],
    ["a traversal", "ref: ../../etc\n"],
    ["a .. folder", "ref: .grugops/context/../\n"],
    ["a . folder", "ref: .grugops/context/./\n"],
    ["a folder outside the allowlist", "ref: .grugops/context/a b/\n"],
    ["a nested folder", "ref: .grugops/context/a/b/\n"],
  ])("refuses %s", (_name, text) => {
    expect(mod.subtaskRefFolder(text).kind).toBe("refused");
  });
});

describe("claim.js — noteSinceClaim: the boundary is inclusive (D-07)", () => {
  const at = "2026-06-21T10:00:00.000Z";

  it("a note at the claim's own instant counts", () => {
    expect(mod.noteSinceClaim(at, [at])).toBe(true);
  });

  it("a note one millisecond earlier does not", () => {
    expect(mod.noteSinceClaim(at, ["2026-06-21T09:59:59.999Z"])).toBe(false);
  });

  it("one later note among earlier ones is enough, and no notes is false", () => {
    expect(mod.noteSinceClaim(at, ["2026-06-20T10:00:00.000Z", "2026-06-21T10:00:00.001Z"])).toBe(true);
    expect(mod.noteSinceClaim(at, [])).toBe(false);
  });

  it("an unparseable note is ignored, and an unparseable claim gives false", () => {
    expect(mod.noteSinceClaim(at, ["not a date"])).toBe(false);
    expect(mod.noteSinceClaim(at, ["not a date", at])).toBe(true);
    expect(mod.noteSinceClaim("not a date", [at])).toBe(false);
  });
});

describe("claim.js — lensThreadRefusal: the lens completion verdict and its reason (47-21, CR-01)", () => {
  const AT = "2026-12-05T10:00:00.000Z";
  const thread = (name: string, task: string, lens: string, at = AT): { name: string; text: string } => ({
    name,
    text: `task: ${task}\nlens: ${lens}\nat: ${at}\n\nan answer\n`,
  });
  const refusal = (slot: string, threads: readonly { name: string; text: string }[]): string | null =>
    mod.lensThreadRefusal({ task: "t-1", slot, threads });

  it("the claiming lens's own thread for this task completes it, whatever its at", () => {
    expect(refusal("risk", [thread("consultant-risk.md", "t-1", "risk")])).toBeNull();
    expect(refusal("risk", [thread("consultant-risk.md", "t-1", "risk", "2000-01-01T00:00:00.000Z")])).toBeNull();
  });

  it("the dynamic slot accepts any lens's thread for this task", () => {
    expect(refusal("dynamic", [thread("consultant-console-cert-reviewer.md", "t-1", "console-cert-reviewer")])).toBeNull();
    expect(refusal("dynamic", [thread("consultant-a.md", "t-9", "a"), thread("consultant-b.md", "t-1", "b")])).toBeNull();
  });

  it("the claiming lens's file naming another task gives that task", () => {
    expect(refusal("risk", [thread("consultant-risk.md", "t-9", "risk")])).toBe("consultant-risk.md names task t-9");
  });

  it("a thread file that does not parse is named with the parse reason", () => {
    expect(refusal("risk", [{ name: "consultant-risk.md", text: "not a thread\n" }])).toBe(
      "consultant-risk.md cannot be read as a lens thread: the thread has fewer lines than its three headers and a body",
    );
  });

  it("a thread file whose name disagrees with its lens line is named", () => {
    expect(refusal("risk", [thread("consultant-risk.md", "t-1", "finance")])).toBe(
      "consultant-risk.md carries lens finance, which its file name does not name",
    );
    expect(refusal("dynamic", [thread("consultant-risk.md", "t-1", "finance")])).toBe(
      "consultant-risk.md carries lens finance, which its file name does not name",
    );
  });

  it("no thread for the lens says so, and names the lenses that did answer", () => {
    expect(refusal("risk", [])).toBe("no thread for lens risk");
    expect(refusal("risk", [thread("consultant-customer.md", "t-1", "customer")])).toBe(
      "no thread for lens risk, only for lens customer",
    );
  });

  it("for the dynamic slot, no thread at all and no thread naming this task read differently", () => {
    expect(refusal("dynamic", [])).toBe("no lens thread");
    expect(refusal("dynamic", [thread("consultant-a.md", "t-9", "a")])).toBe("no thread names task t-1");
  });

  it("a name that is not a lens thread name is ignored", () => {
    expect(refusal("risk", [thread("notes.md", "t-1", "risk")])).toBe("no thread for lens risk");
    expect(refusal("dynamic", [thread("consultant-Risk.md", "t-1", "Risk")])).toBe("no lens thread");
  });

  it("an unreadable file outranks a lens mismatch, and a mismatch outranks no thread (dynamic)", () => {
    const unreadable = { name: "consultant-b.md", text: "x\n" };
    const mismatch = thread("consultant-c.md", "t-1", "d");
    expect(refusal("dynamic", [mismatch, unreadable])).toBe(
      "consultant-b.md cannot be read as a lens thread: the thread has fewer lines than its three headers and a body",
    );
    expect(refusal("dynamic", [mismatch])).toBe("consultant-c.md carries lens d, which its file name does not name");
  });
});

describe("claim.js — sweepQueue: release what finished, reclaim what went stale", () => {
  const TTL = 60 * 60 * 1000;
  const backdate = (root: string, task: string): void => {
    const claimMd = join(root, "claimed", task, "claim.md");
    writeFileSync(claimMd, readFileSync(claimMd, "utf8").replace(/^at:.*$/m, "at: 2000-01-01T00:00:00.000Z"));
  };

  it("releases a finished claim, reclaims a stale one and leaves a fresh one alone", () => {
    const root = makeQueueRoot("claim-sweep-queue-", ["finished", "stale", "fresh"]);
    for (const t of ["finished", "stale", "fresh"]) {
      expect(mod.claimPending(root, t, "grugops-qe-e2e").kind).toBe("claimed");
    }
    // The crash shape: the subtask reached done/ and claim.md stayed behind.
    mod.transition(root, "finished", "claimed", "done");
    backdate(root, "stale");

    expect(mod.sweepQueue(root, TTL)).toEqual({ released: ["finished"], reclaimed: ["stale"], kept: [], left: [] });
    expect(existsSync(join(root, "claimed", "finished"))).toBe(false);
    expect(existsSync(join(root, "done", "finished.md"))).toBe(true);
    expect(existsSync(join(root, "pending", "finished.md"))).toBe(false);
    expect(existsSync(join(root, "pending", "stale.md"))).toBe(true);
    expect(existsSync(join(root, "claimed", "fresh", "fresh.md"))).toBe(true);
  });

  it("a stale finished claim is released, never reclaimed", () => {
    const root = makeQueueRoot("claim-sweep-queue-stale-done-", ["t"]);
    mod.claimPending(root, "t", "grugops-qe-e2e");
    mod.transition(root, "t", "claimed", "done");
    backdate(root, "t");
    expect(mod.sweepQueue(root, TTL)).toEqual({ released: ["t"], reclaimed: [], kept: [], left: [] });
  });

  it("a claim still holding its subtask is not released, even with a done record beside it", () => {
    const root = makeQueueRoot("claim-sweep-queue-both-", ["t"]);
    mod.claimPending(root, "t", "grugops-qe-e2e");
    writeFileSync(join(root, "done", "t.md"), "# an earlier record\n");
    expect(mod.sweepQueue(root, TTL)).toEqual({ released: [], reclaimed: [], kept: [], left: [] });
    expect(existsSync(join(root, "claimed", "t", "t.md"))).toBe(true);
  });

  it("a link at claim.md with a done record beside it is released unread, and its target is untouched (T-41-03, WR-04)", () => {
    const root = makeQueueRoot("claim-sweep-queue-link-");
    const elsewhere = join(freshTmp("claim-sweep-queue-target-"), "record.md");
    const record = "---\nby: a\nat: 2000-01-01T00:00:00.000Z\ntask: t\n---\n";
    writeFileSync(elsewhere, record);
    mkdirSync(join(root, "claimed", "t"));
    symlinkSync(elsewhere, join(root, "claimed", "t", "claim.md"));
    writeFileSync(join(root, "done", "t.md"), "# finished\n");
    expect(mod.sweepQueue(root, TTL)).toEqual({ released: ["t"], reclaimed: [], kept: [], left: [] });
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(readFileSync(elsewhere, "utf8")).toBe(record);
  });

  it("a record-less claim directory with its subtask in done/ is released at any age, never reclaimed (WR-04)", () => {
    const root = makeQueueRoot("claim-sweep-queue-record-less-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "done", "t.md"), "# finished\n");
    const swept = mod.sweepQueue(root, TTL);
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(swept).toEqual({ released: ["t"], reclaimed: [], kept: [], left: [] });
    expect(existsSync(join(root, "done", "t.md"))).toBe(true);
    expect(existsSync(join(root, "pending", "t.md"))).toBe(false);

    mkdirSync(join(root, "claimed", "t"));
    expect(mod.sweepQueue(root, TTL, Date.now() + 2 * TTL)).toEqual({ released: ["t"], reclaimed: [], kept: [], left: [] });
  });

  it("a stray file or a link in claimed/ stays, even with a done record of its name beside it (WR-04)", () => {
    const root = makeQueueRoot("claim-sweep-queue-stray-");
    writeFileSync(join(root, "claimed", "stray"), "");
    writeFileSync(join(root, "done", "stray.md"), "# a record of the same name\n");
    symlinkSync(join(root, "pending"), join(root, "claimed", "link"));
    writeFileSync(join(root, "done", "link.md"), "# a record of the same name\n");
    expect(mod.sweepQueue(root, TTL)).toEqual({ released: [], reclaimed: [], kept: [], left: ["link", "stray"] });
    expect(existsSync(join(root, "claimed", "stray"))).toBe(true);
    expect(lstatSync(join(root, "claimed", "link")).isSymbolicLink()).toBe(true);
  });

  it("sweep keeps a stale claim whose pending file exists, and the newer pending file keeps its bytes (WR-07)", () => {
    const root = makeQueueRoot("claim-sweep-queue-kept-");
    mkdirSync(join(root, "claimed", "z"));
    writeFileSync(join(root, "claimed", "z", "claim.md"), "---\nby: a\nat: 2000-01-01T00:00:00.000Z\ntask: z\n---\n");
    writeFileSync(join(root, "claimed", "z", "z.md"), "# subtask z\nref: .grugops/context/OLD/\n");
    const newer = "# subtask z\nref: .grugops/context/NEW/\n";
    writeFileSync(join(root, "pending", "z.md"), newer);
    expect(mod.sweepQueue(root, TTL)).toEqual({ released: [], reclaimed: [], kept: ["z"], left: [] });
    expect(readFileSync(join(root, "pending", "z.md"), "utf8")).toBe(newer);
    expect(existsSync(join(root, "claimed", "z"))).toBe(true);
    expect(readFileSync(join(root, "claimed", "z", "z.md"), "utf8")).toBe("# subtask z\nref: .grugops/context/OLD/\n");
  });

  it("sweepQueue names each entry it cannot judge in left (WR-11)", () => {
    const root = makeQueueRoot("claim-sweep-queue-left-");
    writeFileSync(join(root, "claimed", "stray"), "");
    mkdirSync(join(root, "claimed", "bad+name"));
    writeFileSync(join(root, "claimed", ".gitkeep"), "");
    const swept = mod.sweepQueue(root, TTL, Date.now() + 2 * TTL);
    expect(swept.left).toEqual(["bad+name", "stray"]);
    expect(swept.reclaimed).toEqual([]);
    expect(existsSync(join(root, "claimed", "stray"))).toBe(true);
    expect(existsSync(join(root, "claimed", "bad+name"))).toBe(true);
  });

  it("a keeper in claimed/ and an absent claimed/ are both a no-op", () => {
    const root = makeQueueRoot("claim-sweep-queue-keeper-");
    writeFileSync(join(root, "claimed", ".gitkeep"), "");
    expect(mod.sweepQueue(root, TTL)).toEqual({ released: [], reclaimed: [], kept: [], left: [] });
    expect(mod.sweepQueue(freshTmp("claim-sweep-queue-none-"), TTL)).toEqual({ released: [], reclaimed: [], kept: [], left: [] });
  });
});

describe("claim.js — claimPending: the synthesis claim waits for the lens tasks (47-29, GAP-47-15-R10)", () => {
  const BASE = "grugops-consultant";

  /** Writes <stage>/<task>.md (pending) whose `ref:` line names `folder`. */
  function pendingIn(root: string, task: string, folder: string): void {
    writeFileSync(join(root, "pending", `${task}.md`), `# subtask ${task}\nref: .grugops/context/${folder}/\n`);
  }

  /** Writes the synthesis subtask pending/<task>.md of `folder`, marked `consult: synthesis` (47-31, WR-06). */
  function synthIn(root: string, task: string, folder: string): void {
    writeFileSync(
      join(root, "pending", `${task}.md`),
      `# subtask ${task}\nref: .grugops/context/${folder}/\nconsult: synthesis\n`,
    );
  }

  /** A panel queue in folder c-1: c-1-finance claimed by its lens adapter, c-1-risk and c-1-synth pending. */
  function panelRoot(prefix: string): string {
    const root = makeQueueRoot(prefix);
    writeFileSync(join(root, "done", "c-1-routing.md"), "# subtask c-1-routing\nref: .grugops/context/c-1/\n");
    pendingIn(root, "c-1-finance", "c-1");
    pendingIn(root, "c-1-risk", "c-1");
    expect(mod.claimPending(root, "c-1-finance", "grugops-consultant-finance").kind).toBe("claimed");
    synthIn(root, "c-1-synth", "c-1");
    return root;
  }

  /** Every name under pending/ and claimed/, so a test can say nothing moved. */
  function names(root: string): string {
    return JSON.stringify([readdirSync(join(root, "pending")).sort(), readdirSync(join(root, "claimed")).sort()]);
  }

  /** The waiting reason that names `open`. */
  const waitingFor = (open: string): string =>
    `lens tasks of c-1 are still open: ${open}; claim it after every lens task is in done/ (Workflow 19 Panel step 13)`;

  it("refuses the base consultant claim while a lens task is claimed and another is pending, naming both, and moves nothing", () => {
    const root = panelRoot("claim-synth-wait-");
    const before = names(root);
    expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({
      kind: "waiting",
      reason: waitingFor("c-1-finance (claimed), c-1-risk (pending)"),
    });
    expect(names(root)).toBe(before);
    expect(existsSync(join(root, "claimed", "c-1-synth"))).toBe(false);
  });

  it("accepts the same claim once every lens task is in done/", () => {
    const root = panelRoot("claim-synth-done-");
    expect(mod.claimPending(root, "c-1-risk", "grugops-consultant-risk").kind).toBe("claimed");
    expect(mod.claimPending(root, "c-1-synth", BASE).kind).toBe("waiting");
    expect(mod.completeTask(root, "c-1-finance")).toEqual({ kind: "done" });
    expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({ kind: "waiting", reason: waitingFor("c-1-risk (claimed)") });
    expect(mod.completeTask(root, "c-1-risk")).toEqual({ kind: "done" });
    expect(mod.claimPending(root, "c-1-synth", BASE).kind).toBe("claimed");
    expect(existsSync(join(root, "claimed", "c-1-synth", "c-1-synth.md"))).toBe(true);
  });

  it("a claim record written before the agent line counts its by line (D-03)", () => {
    const root = makeQueueRoot("claim-synth-old-record-");
    synthIn(root, "c-1-synth", "c-1");
    mkdirSync(join(root, "claimed", "c-1-risk"));
    writeFileSync(join(root, "claimed", "c-1-risk", "c-1-risk.md"), "# subtask c-1-risk\nref: .grugops/context/c-1/\n");
    writeFileSync(
      join(root, "claimed", "c-1-risk", "claim.md"),
      "---\nby: grugops-consultant-risk\nat: 2026-12-05T10:00:00.000Z\ntask: c-1-risk\n---\n",
    );
    expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({ kind: "waiting", reason: waitingFor("c-1-risk (claimed)") });
  });

  it("a subtask of another folder does not hold the synthesis", () => {
    const root = makeQueueRoot("claim-synth-other-folder-");
    synthIn(root, "c-1-synth", "c-1");
    pendingIn(root, "c-2-risk", "c-2");
    expect(mod.claimPending(root, "c-2-other", "grugops-consultant-risk").kind).toBe("refused"); // no such subtask
    expect(mod.claimPending(root, "c-1-synth", BASE).kind).toBe("claimed");
  });
});

describe("claim.js — claimPending: which siblings hold the synthesis claim (47-29, GAP-47-15-R10, T-47-65)", () => {
  const BASE = "grugops-consultant";

  function pendingIn(root: string, task: string, folder: string): void {
    writeFileSync(join(root, "pending", `${task}.md`), `# subtask ${task}\nref: .grugops/context/${folder}/\n`);
  }

  /** claimed/<task>/ holding its subtask of `folder` and, unless `record` is null, that claim record text. */
  function claimedIn(root: string, task: string, folder: string, record: string | null): void {
    mkdirSync(join(root, "claimed", task));
    writeFileSync(join(root, "claimed", task, `${task}.md`), `# subtask ${task}\nref: .grugops/context/${folder}/\n`);
    if (record !== null) writeFileSync(join(root, "claimed", task, "claim.md"), record);
  }

  const recordBy = (agent: string, task: string): string =>
    `---\nby: ${agent}\nagent: ${agent}\nat: 2026-12-05T10:00:00.000Z\ntask: ${task}\n---\n`;

  /** A queue holding only the synthesis subtask c-1-synth of folder c-1, marked `consult: synthesis` (47-31, WR-06). */
  function synthRoot(prefix: string): string {
    const root = makeQueueRoot(prefix);
    writeFileSync(
      join(root, "pending", "c-1-synth.md"),
      "# subtask c-1-synth\nref: .grugops/context/c-1/\nconsult: synthesis\n",
    );
    return root;
  }

  const waitingFor = (open: string): string =>
    `lens tasks of c-1 are still open: ${open}; claim it after every lens task is in done/ (Workflow 19 Panel step 13)`;

  /** The clause for one sibling file the scan cannot judge (47-31, WR-07). */
  const unjudgedFor = (file: string): string => `${file}; fix it before the synthesis is claimed`;

  it("a sibling of the folder claimed by grugops-ba-pm does not hold it", () => {
    const root = synthRoot("claim-synth-bapm-");
    claimedIn(root, "c-1-ask", "c-1", recordBy("grugops-ba-pm", "c-1-ask"));
    expect(mod.claimPending(root, "c-1-synth", BASE).kind).toBe("claimed");
  });

  it("a pending sibling holds it whatever adapter will claim it, since that is not known yet", () => {
    const root = synthRoot("claim-synth-pending-");
    pendingIn(root, "c-1-ask", "c-1");
    expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({ kind: "waiting", reason: waitingFor("c-1-ask (pending)") });
  });

  it("a claim by any other adapter is unchanged while lens tasks of its folder are open", () => {
    const root = synthRoot("claim-synth-other-adapter-");
    pendingIn(root, "c-1-risk", "c-1");
    claimedIn(root, "c-1-finance", "c-1", recordBy("grugops-consultant-finance", "c-1-finance"));
    expect(mod.claimPending(root, "c-1-synth", "grugops-ba-pm").kind).toBe("claimed");
  });

  it("a base consultant claim with no other open subtask in its folder (routing, single mode) is unchanged", () => {
    const root = synthRoot("claim-synth-single-");
    expect(mod.claimPending(root, "c-1-synth", BASE).kind).toBe("claimed");
  });

  it("a pending sibling that is not a regular file holds it and is named by its path (fail closed)", () => {
    const root = synthRoot("claim-synth-unreadable-");
    mkdirSync(join(root, "pending", "c-1-x.md"));
    expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({
      kind: "waiting",
      reason: unjudgedFor("pending/c-1-x.md cannot be judged (is not a regular file)"),
    });
    expect(existsSync(join(root, "claimed", "c-1-synth"))).toBe(false);
  });

  it("a pending sibling with no valid ref: line holds it and is named by its path (fail closed)", () => {
    const root = synthRoot("claim-synth-noref-");
    writeFileSync(join(root, "pending", "c-1-x.md"), "# subtask c-1-x\nref: somewhere else\n");
    expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({
      kind: "waiting",
      reason: unjudgedFor("pending/c-1-x.md cannot be judged (has no valid ref: line)"),
    });
  });

  it("a claimed sibling whose subtask carries two ref: lines, one of them this folder, holds it and is named (fail closed)", () => {
    const root = synthRoot("claim-synth-tworefs-");
    claimedIn(root, "c-1-x", "c-1", recordBy("grugops-ba-pm", "c-1-x"));
    writeFileSync(join(root, "claimed", "c-1-x", "c-1-x.md"), "ref: .grugops/context/c-1/\nref: .grugops/context/c-9/\n");
    expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({
      kind: "waiting",
      reason: unjudgedFor("claimed/c-1-x/c-1-x.md cannot be judged (has no valid ref: line)"),
    });
  });

  for (const [name, record] of [
    ["is absent", null],
    ["has no at line", "---\nby: grugops-ba-pm\nagent: grugops-ba-pm\ntask: c-1-x\n---\n"],
    ["is tampered", "---\nby: grugops-ba-pm\nat: 2026-12-05T10:00:00.000Z\nat: 2020-01-01T00:00:00.000Z\n---\n"],
  ] as const) {
    it(`a claimed sibling of the folder whose claim record ${name} holds it, since its adapter cannot be known`, () => {
      const root = synthRoot("claim-synth-record-");
      claimedIn(root, "c-1-x", "c-1", record);
      expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({
        kind: "waiting",
        reason: unjudgedFor("claimed/c-1-x/claim.md cannot be judged (the claim record cannot be read)"),
      });
    });
  }

  it("a claimed sibling of another folder is not asked for its claim record", () => {
    const root = synthRoot("claim-synth-record-other-");
    claimedIn(root, "c-2-x", "c-2", null);
    expect(mod.claimPending(root, "c-1-synth", BASE).kind).toBe("claimed");
  });
});

describe("claim.js — claimPending: the fail-closed scan is scoped and names the file it cannot judge (47-31, WR-07)", () => {
  const BASE = "grugops-consultant";
  const MARK = "consult: synthesis\n";

  function pendingIn(root: string, task: string, folder: string, extra = ""): void {
    writeFileSync(join(root, "pending", `${task}.md`), `# subtask ${task}\nref: .grugops/context/${folder}/\n${extra}`);
  }

  function pendingText(root: string, task: string, text: string): void {
    writeFileSync(join(root, "pending", `${task}.md`), text);
  }

  const waitingFor = (open: string): string =>
    `lens tasks of c-1 are still open: ${open}; claim it after every lens task is in done/ (Workflow 19 Panel step 13)`;

  it("the review's WR-07 probe: a ref-less sibling holds the marked synthesis and is named in its own clause", () => {
    const root = makeQueueRoot("claim-wr07-probe-");
    pendingIn(root, "synth", "t1-consult-1", MARK);
    pendingText(root, "broken", "# subtask broken\n");
    expect(mod.claimPending(root, "synth", BASE)).toEqual({
      kind: "waiting",
      reason: "pending/broken.md cannot be judged (has no valid ref: line); fix it before the synthesis is claimed",
    });
    expect(existsSync(join(root, "claimed", "synth"))).toBe(false);
  });

  it("the same broken file does not hold an unmarked routing or single-mode claim by the base adapter", () => {
    const root = makeQueueRoot("claim-wr07-route-");
    pendingIn(root, "route", "t1-consult-1");
    pendingText(root, "broken", "# subtask broken\n");
    expect(mod.claimPending(root, "route", BASE).kind).toBe("claimed");
  });

  it("the same broken file holds a marked synthesis of another folder, because its folder is unknown", () => {
    const root = makeQueueRoot("claim-wr07-other-synth-");
    pendingIn(root, "c-2-synth", "c-2", MARK);
    pendingText(root, "broken", "# subtask broken\n");
    expect(mod.claimPending(root, "c-2-synth", BASE)).toEqual({
      kind: "waiting",
      reason: "pending/broken.md cannot be judged (has no valid ref: line); fix it before the synthesis is claimed",
    });
  });

  it("a readable pending sibling whose every ref: line names another valid folder does not hold it", () => {
    const root = makeQueueRoot("claim-wr07-two-other-");
    pendingIn(root, "c-1-synth", "c-1", MARK);
    pendingText(root, "c-2-x", "# subtask c-2-x\nref: .grugops/context/c-2/\nref: .grugops/context/c-3\n");
    expect(mod.claimPending(root, "c-1-synth", BASE).kind).toBe("claimed");
  });

  it("a claimed sibling whose every ref: line names another valid folder does not hold it", () => {
    const root = makeQueueRoot("claim-wr07-claimed-two-other-");
    pendingIn(root, "c-1-synth", "c-1", MARK);
    mkdirSync(join(root, "claimed", "c-2-x"));
    writeFileSync(join(root, "claimed", "c-2-x", "c-2-x.md"), "ref: .grugops/context/c-2/\nref: .grugops/context/c-3/\n");
    expect(mod.claimPending(root, "c-1-synth", BASE).kind).toBe("claimed");
  });

  for (const [label, text] of [
    ["this folder beside a bad line", "# subtask c-1-x\nref: .grugops/context/c-1/\nref: elsewhere\n"],
    ["another folder beside a bad line", "# subtask c-1-x\nref: .grugops/context/c-2/\nref: elsewhere\n"],
    ["this folder twice", "# subtask c-1-x\nref: .grugops/context/c-1/\nref: .grugops/context/c-1/\n"],
    ["this folder beside another folder", "# subtask c-1-x\nref: .grugops/context/c-2/\nref: .grugops/context/c-1/\n"],
  ] as const) {
    it(`a pending sibling with ref: lines naming ${label} holds it and is named`, () => {
      const root = makeQueueRoot("claim-wr07-mixed-");
      pendingIn(root, "c-1-synth", "c-1", MARK);
      pendingText(root, "c-1-x", text);
      expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({
        kind: "waiting",
        reason: "pending/c-1-x.md cannot be judged (has no valid ref: line); fix it before the synthesis is claimed",
      });
    });
  }

  it("a pending sibling that is a symbolic link holds it and is named, even when its target names another folder", () => {
    const root = makeQueueRoot("claim-wr07-link-");
    pendingIn(root, "c-1-synth", "c-1", MARK);
    const target = join(freshTmp("claim-wr07-link-target-"), "c-2-x.md");
    writeFileSync(target, "# subtask c-2-x\nref: .grugops/context/c-2/\n");
    symlinkSync(target, join(root, "pending", "c-2-x.md"));
    expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({
      kind: "waiting",
      reason: "pending/c-2-x.md cannot be judged (is a symbolic link); fix it before the synthesis is claimed",
    });
  });

  it("a claimed sibling whose subtask file cannot be judged is named by its path in claimed/", () => {
    const root = makeQueueRoot("claim-wr07-claimed-noref-");
    pendingIn(root, "c-1-synth", "c-1", MARK);
    mkdirSync(join(root, "claimed", "c-1-x"));
    writeFileSync(join(root, "claimed", "c-1-x", "c-1-x.md"), "# subtask c-1-x\n");
    expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({
      kind: "waiting",
      reason: "claimed/c-1-x/c-1-x.md cannot be judged (has no valid ref: line); fix it before the synthesis is claimed",
    });
  });

  it("two or more files it cannot judge are joined with '; ' in code-unit order, and the clause says them", () => {
    const root = makeQueueRoot("claim-wr07-many-");
    pendingIn(root, "c-1-synth", "c-1", MARK);
    pendingText(root, "c-1-a", "# subtask c-1-a\n");
    pendingText(root, "C-1-b", "# subtask C-1-b\n");
    mkdirSync(join(root, "claimed", "c-1-x"));
    writeFileSync(join(root, "claimed", "c-1-x", "c-1-x.md"), "# subtask c-1-x\n");
    expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({
      kind: "waiting",
      reason:
        "claimed/c-1-x/c-1-x.md cannot be judged (has no valid ref: line); " +
        "pending/C-1-b.md cannot be judged (has no valid ref: line); " +
        "pending/c-1-a.md cannot be judged (has no valid ref: line); fix them before the synthesis is claimed",
    });
  });

  it("files it cannot judge and open lens tasks give the cannot-be-judged clause, then the open-lens clause", () => {
    const root = makeQueueRoot("claim-wr07-both-");
    pendingIn(root, "c-1-synth", "c-1", MARK);
    pendingIn(root, "c-1-risk", "c-1");
    pendingIn(root, "C-1-finance", "c-1");
    pendingText(root, "broken", "# subtask broken\n");
    expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({
      kind: "waiting",
      reason:
        "pending/broken.md cannot be judged (has no valid ref: line); fix it before the synthesis is claimed; " +
        waitingFor("C-1-finance (pending), c-1-risk (pending)"),
    });
  });
});

describe("claim.js — claimPending: only a marked synthesis claim waits (47-31, WR-06, CON-06)", () => {
  const BASE = "grugops-consultant";

  /** pending/<task>.md of `folder`, with `extra` lines after the `ref:` line. */
  function pendingIn(root: string, task: string, folder: string, extra = ""): void {
    writeFileSync(join(root, "pending", `${task}.md`), `# subtask ${task}\nref: .grugops/context/${folder}/\n${extra}`);
  }

  const MARK = "consult: synthesis\n";

  /** claimed/<task>/ of `folder` under `agent`, as claimPending writes it. */
  function claimedBy(root: string, task: string, folder: string, agent: string): void {
    pendingIn(root, task, folder);
    expect(mod.claimPending(root, task, agent).kind).toBe("claimed");
  }

  function names(root: string): string {
    return JSON.stringify([readdirSync(join(root, "pending")).sort(), readdirSync(join(root, "claimed")).sort()]);
  }

  const waitingFor = (open: string): string =>
    `lens tasks of c-1 are still open: ${open}; claim it after every lens task is in done/ (Workflow 19 Panel step 13)`;

  it("the review's WR-06 probe: two unmarked base consultant subtasks of one folder never hold each other", () => {
    const root = makeQueueRoot("claim-wr06-probe-");
    pendingIn(root, "synth", "t1-consult-1");
    pendingIn(root, "route", "t1-consult-1");
    expect(mod.claimPending(root, "route", BASE).kind).toBe("claimed");
    expect(mod.claimPending(root, "synth", BASE).kind).toBe("claimed");
  });

  it("a single-mode subtask (no mark) claimed by the base adapter is claimed while a same-folder lens task is claimed", () => {
    const root = makeQueueRoot("claim-wr06-single-");
    claimedBy(root, "c-1-finance", "c-1", "grugops-consultant-finance");
    pendingIn(root, "c-1-ask", "c-1");
    expect(mod.claimPending(root, "c-1-ask", BASE).kind).toBe("claimed");
  });

  it("a marked synthesis still waits for a same-folder lens task in claimed/ and an unmarked one in pending/", () => {
    const root = makeQueueRoot("claim-wr06-marked-");
    claimedBy(root, "c-1-finance", "c-1", "grugops-consultant-finance");
    pendingIn(root, "c-1-risk", "c-1");
    pendingIn(root, "c-1-synth", "c-1", MARK);
    const before = names(root);
    expect(mod.claimPending(root, "c-1-synth", BASE)).toEqual({
      kind: "waiting",
      reason: waitingFor("c-1-finance (claimed), c-1-risk (pending)"),
    });
    expect(names(root)).toBe(before);
  });

  for (const [first, second] of [
    ["c-1-synth-a", "c-1-synth-b"],
    ["c-1-synth-b", "c-1-synth-a"],
  ] as const) {
    it(`two marked synthesis subtasks of one folder never hold each other (${first} first)`, () => {
      const root = makeQueueRoot("claim-wr06-two-marked-");
      pendingIn(root, "c-1-synth-a", "c-1", MARK);
      pendingIn(root, "c-1-synth-b", "c-1", MARK);
      expect(mod.claimPending(root, first, BASE).kind).toBe("claimed");
      expect(mod.claimPending(root, second, BASE).kind).toBe("claimed");
    });
  }

  it("a marked synthesis with no other subtask of its folder anywhere is claimed (the empty edge)", () => {
    const root = makeQueueRoot("claim-wr06-empty-");
    pendingIn(root, "c-1-synth", "c-1", MARK);
    pendingIn(root, "c-2-risk", "c-2");
    expect(mod.claimPending(root, "c-1-synth", BASE).kind).toBe("claimed");
  });

  for (const agent of ["grugops-consultant-finance", "grugops-ba-pm"]) {
    it(`a marked file claimed by ${agent} is not gated`, () => {
      const root = makeQueueRoot("claim-wr06-marked-other-");
      pendingIn(root, "c-1-risk", "c-1");
      pendingIn(root, "c-1-synth", "c-1", MARK);
      expect(mod.claimPending(root, "c-1-synth", agent).kind).toBe("claimed");
    });
  }

  for (const [label, extra] of [
    ["consult: synth", "consult: synth\n"],
    ["two consult: lines", "consult: synthesis\nconsult: synthesis\n"],
    ["consult:synthesis", "consult:synthesis\n"],
    ["a trailing space", "consult: synthesis \n"],
  ] as const) {
    for (const agent of [BASE, "grugops-consultant-risk", "grugops-ba-pm"]) {
      it(`a subtask whose consult: line is bad (${label}) is refused for ${agent}, naming the file, and nothing moves`, () => {
        const root = makeQueueRoot("claim-wr06-bad-mark-");
        pendingIn(root, "c-1-synth", "c-1", extra);
        const before = names(root);
        const outcome = mod.claimPending(root, "c-1-synth", agent);
        expect(outcome.kind).toBe("refused");
        expect(outcome.kind === "refused" ? outcome.reason : "").toContain("pending/c-1-synth.md");
        expect(names(root)).toBe(before);
      });
    }
  }
});
