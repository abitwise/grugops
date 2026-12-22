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
//   TTL sweep (DOGF-02)    : sweepStale reclaims a dead claim of this machine whose claim.md `at` is
//                            older than the TTL (claim dir removed, returned list includes the task,
//                            subtask back in pending/) and does NOT reclaim a fresh claim.
//   Origin (plan 49-03)    : hostId, claimOrigin, pidLiveness and classifyClaimOrigin; the sweep reads
//                            each claim's origin first and leaves a foreign, live or unknown claim.
//   Lifecycle (RUN-01)     : claimPending and completeTask take one subtask pending → claimed → done
//                            and release the claim directory, so the in-flight log empties.
//   Queue entries (T-41-03): a link or a FIFO at claim.md is never opened.
//   No usable record (WR-04): every entry the count sees has a row but for a tampered record. A dead
//                            claim whose `at` does not parse is judged by the directory's age; a
//                            directory with no record has no origin and stays (plan 49-03).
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
import { treeDigest } from "./fault-inject.test-support.js";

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

// ── The origin a sweep reads (plan 49-03, D-08, D-11) ───────────────────────────────────────────────
// The sweep acts only on a dead claim of this machine. HERE stands for this machine in the module cases, and GONE is a
// sweep context in which every recorded pid names no process. A claim taken with DEAD is a dead claim of HERE; a claim
// taken with no origin reads `unknown` and is never reclaimed. Nothing here reads the environment or the hostname.
const HERE = mod.hostId("grugops-test-host");
const GONE: import("./claim.js").SweepContext = { host: HERE, liveness: () => "gone" };
const DEAD_ORIGIN = { host: HERE, session: "s-1", pid: "4242" } as const;
const DEAD = { origin: DEAD_ORIGIN } as const;
/** The origin lines of a dead claim of HERE, as takeClaim writes them. */
const DEAD_LINES = `host: ${HERE}\nsession: s-1\npid: 4242\n`;

// Plan 49-12 (WR-10, D-26): a subtask the sweep or `release` returns carries one `returned:` line with an ISO time.
const RETURNED_LINE_RE = /^returned: \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
/** Asserts that the file at `path` holds `before` and then exactly one `returned:` line, the last. */
function expectReturned(path: string, before: string): void {
  const text = readFileSync(path, "utf8");
  expect(text.startsWith(before), text).toBe(true);
  const added = text.slice(before.length);
  expect(added.endsWith("\n"), text).toBe(true);
  expect(added.slice(0, -1), text).toMatch(RETURNED_LINE_RE);
}

/** A sweepQueue result: every list empty but those named. */
function swept(lists: Partial<ReturnType<typeof mod.sweepQueue>> = {}): ReturnType<typeof mod.sweepQueue> {
  return { released: [], reclaimed: [], kept: [], left: [], dead: [], live: [], foreign: [], unknown: [], ...lists };
}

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
  // 2026-12-17, plan 49-03 (D-08, D-11): the TTL rule now applies to a dead claim of this machine only.
  it("reclaims a TTL-expired dead claim of this machine (claim dir gone, returned, subtask back in pending)", () => {
    const root = makeQueueRoot("claim-sweep-stale-", ["stale-job"]);
    // Claim it and move the subtask into the claim dir.
    expect(mod.claimTask(root, "stale-job", "engineer", DEAD)).toBe(true);
    mod.transition(root, "stale-job", "pending", "claimed");
    // Backdate the claim.md `at` far into the past so any sane TTL treats it as expired.
    const claimMd = join(root, "claimed", "stale-job", "claim.md");
    const old = readFileSync(claimMd, "utf8").replace(/^at:.*$/m, "at: 2000-01-01T00:00:00.000Z");
    writeFileSync(claimMd, old);

    // Sweep with a generous TTL (1 hour); the 2000-dated claim is far past it.
    const reclaimed = mod.sweepStale(root, 60 * 60 * 1000, GONE);
    expect(reclaimed).toContain("stale-job");
    expect(existsSync(join(root, "claimed", "stale-job"))).toBe(false); // claim released
    expect(existsSync(join(root, "pending", "stale-job.md"))).toBe(true); // subtask returned to pending
  });

  it("does NOT reclaim a fresh claim (conservative — proves a real no-op path)", () => {
    const root = makeQueueRoot("claim-sweep-fresh-", ["fresh-job"]);
    expect(mod.claimTask(root, "fresh-job", "engineer", DEAD)).toBe(true);
    mod.transition(root, "fresh-job", "pending", "claimed");
    // claim.md `at` is "now"; a 1-hour TTL must NOT reclaim it. It is named on the dead list (D-13).
    const dead: string[] = [];
    const reclaimed = mod.sweepStale(root, 60 * 60 * 1000, GONE, Date.now(), { dead });
    expect(reclaimed).not.toContain("fresh-job");
    expect(dead).toEqual(["fresh-job"]);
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
  // malformed — the design writes exactly one) must NOT be trusted to the first match.
  // 2026-12-17, plan 49-03 (D-11, 49-RESEARCH.md Q4): a tampered record carries no origin to trust, so it
  // is `unknown`: reported on every sweep for a named human, who releases it, and never reclaimed.
  it("sweepStale reports a tampered claim carrying multiple at: lines as unknown, and never reclaims it", () => {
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
    const unknown: string[] = [];
    const reclaimed = mod.sweepStale(root, 60 * 60 * 1000, GONE, Date.now(), { unknown });
    expect(reclaimed).toEqual([]);
    expect(unknown).toEqual(["tampered-job"]); // named for a human, never silent and never reclaimed
    expect(existsSync(join(root, "claimed", "tampered-job", "tampered-job.md"))).toBe(true);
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

  it("a pending file that is not a regular file is refused, never opened (WR-05)", (ctx) => {
    const root = makeQueueRoot("claim-pending-fifo-");
    const skipped = stageShapeOrSkip(
      "FIFO",
      join(root, "pending", "t.md"),
      "scripts/claim.test.ts: a FIFO at the pending subtask (plan 41-19)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T247: ${skipLine(skipped, "the ref: refusal cases beside this one (the same check before takeClaim)")}`);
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
      `m.sweepStale(${JSON.stringify(root)}, ${TTL}, { host: ${JSON.stringify(HERE)}, liveness: () => "gone" }, ${now});`;
    const r = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
      encoding: "utf8",
      timeout: 10_000,
    });
    return { status: r.status, signal: r.signal };
  }

  // 2026-12-17, plan 49-03 (D-11): a record that cannot be read has no origin, so it stays at any age.
  it("a link at claimed/<task>/claim.md is never read: the row shows nothing of it, and the sweep leaves it", () => {
    const root = makeQueueRoot("claim-link-");
    const elsewhere = join(freshTmp("claim-link-target-"), "record.md");
    writeFileSync(elsewhere, STALE);
    mkdirSync(join(root, "claimed", "t"));
    symlinkSync(elsewhere, join(root, "claimed", "t", "claim.md"));

    // The target says the claim is stale and names `a`. Reading it would drop the `unknown` and reclaim.
    mod.renderNowRunning(root);
    expect(readFileSync(join(root, "now-running.md"), "utf8")).toContain("| t |  |  |  | unknown |");
    expect(mod.sweepStale(root, TTL, GONE)).toEqual([]);
    expect(existsSync(join(root, "claimed", "t"))).toBe(true);

    // Past the TTL it is still `unknown` and stays, and the target is untouched.
    const unknown: string[] = [];
    expect(mod.sweepStale(root, TTL, GONE, Date.now() + 2 * TTL, { unknown })).toEqual([]);
    expect(unknown).toEqual(["t"]);
    expect(lstatSync(join(root, "claimed", "t", "claim.md")).isSymbolicLink()).toBe(true);
    expect(readFileSync(elsewhere, "utf8")).toBe(STALE);
  });

  it(
    "a FIFO at claimed/<task>/claim.md is never opened: the row shows nothing of it, and the sweep leaves it",
    (ctx) => {
      const root = makeQueueRoot("claim-fifo-");
      mkdirSync(join(root, "claimed", "t"));
      const skipped = stageShapeOrSkip(
        "FIFO",
        join(root, "claimed", "t", "claim.md"),
        "scripts/claim.test.ts: a FIFO at the claim record (plan 41-01)",
      );
      if (skipped !== null) {
        ctx.skip(`W50-T247: ${skipLine(skipped, "the symlink case beside this one (the same lstat rule)")}`);
      }

      expect(renderAndSweepInChild(root, Date.now())).toEqual({ status: 0, signal: null });
      expect(readFileSync(join(root, "now-running.md"), "utf8")).toContain("| t |  |  |  | unknown |");
      expect(existsSync(join(root, "claimed", "t"))).toBe(true);

      // 2026-12-17, plan 49-03 (D-11): no origin can be read, so it stays past the TTL too.
      expect(renderAndSweepInChild(root, Date.now() + 2 * TTL)).toEqual({ status: 0, signal: null });
      expect(existsSync(join(root, "claimed", "t"))).toBe(true);
    },
    20_000,
  );

  it("a keeper file in claimed/ is no claim: the render and the sweep pass over it", () => {
    const root = makeQueueRoot("claim-keeper-");
    writeFileSync(join(root, "claimed", ".gitkeep"), "");
    expect(() => mod.renderNowRunning(root)).not.toThrow();
    expect(mod.sweepStale(root, 1, GONE)).toEqual([]);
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

  // 2026-12-17, plan 49-03 (D-10): such a record has no origin, so the sweep reports it unknown and leaves it.
  it("a claimTask record with no fields has no agent, level or origin line, renders, and the sweep reports it", () => {
    const root = makeQueueRoot("claim-record-old-", ["t"]);
    expect(mod.claimTask(root, "t", "engineer")).toBe(true);
    const claimMd = join(root, "claimed", "t", "claim.md");
    const text = readFileSync(claimMd, "utf8");
    expect(text).not.toMatch(/^agent:/m);
    expect(text).not.toMatch(/^level:/m);
    expect(text).not.toMatch(/^(host|session|pid):/m);
    mod.renderNowRunning(root);
    expect(readFileSync(join(root, "now-running.md"), "utf8")).toMatch(/^\| t \| engineer \|  \|  \| /m);
    writeFileSync(claimMd, text.replace(/^at:.*$/m, "at: 2000-01-01T00:00:00.000Z"));
    const unknown: string[] = [];
    expect(mod.sweepStale(root, 60_000, GONE, Date.now(), { unknown })).toEqual([]);
    expect(unknown).toEqual(["t"]);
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
    ).toEqual({
      kind: "record",
      by: "a",
      agent: "a",
      level: "mid",
      at: "2026-06-21T10:00:00.000Z",
      host: "",
      session: "",
      pid: "",
    });
    expect(mod.claimRecordFields("---\nby: a\nat: 2026-06-21T10:00:00.000Z\ntask: t\n---\n")).toEqual({
      kind: "record",
      by: "a",
      agent: "",
      level: "",
      at: "2026-06-21T10:00:00.000Z",
      host: "",
      session: "",
      pid: "",
    });
  });

  it("reads the three origin lines (plan 49-03, D-08)", () => {
    expect(mod.claimRecordFields(`---\nby: a\nat: 2026-06-21T10:00:00.000Z\n${DEAD_LINES}task: t\n---\n`)).toMatchObject({
      kind: "record",
      host: HERE,
      session: "s-1",
      pid: "4242",
    });
  });

  it.each(["host", "session", "pid"])("a second %s line is tampered, as a second at line is (plan 49-03, T-49-10)", (key) => {
    const text = `---\nby: a\nat: 2026-06-21T10:00:00.000Z\n${DEAD_LINES}${key}: x\ntask: t\n---\n`;
    expect(mod.claimRecordFields(text)).toEqual({ kind: "tampered" });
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

describe("claim.js — isOrchestratorName: the stem rule claimOwnerRefusal and unqueuedNotes share (UNQ-01)", () => {
  it.each(["orchestrator", "grugops-orchestrator", "GRUGOPS-Orchestrator", "Orchestrator"])("%j is the Orchestrator", (name) => {
    expect(mod.isOrchestratorName(name)).toBe(true);
  });

  it.each(["", "designer", "grugops-designer", "my-orchestrator", "orchestrator-2", "grugops-grugops-orchestrator"])(
    "%j is not",
    (name) => {
      expect(mod.isOrchestratorName(name)).toBe(false);
    },
  );
});

describe("claim.js — unqueuedNotes: role notes whose work took no claim (UNQ-01, plan 49-06)", () => {
  const note = (folder: string, id: string, by = "designer") => ({ folder, id, by });

  it("a note in a folder a subtask names is left out, and a note in the next folder is returned", () => {
    expect(mod.unqueuedNotes([note("a-1", "n1"), note("a-2", "n2")], new Set(["a-1"]))).toEqual([note("a-2", "n2")]);
  });

  it("a note by the Orchestrator, under any spelling of its name, or by the gate is never returned", () => {
    const notes = ["orchestrator", "grugops-orchestrator", "Orchestrator", "§14-gate"].map((by, i) => note("a-2", `n${i}`, by));
    expect(mod.unqueuedNotes(notes, new Set())).toEqual([]);
  });

  it("no note gives no record, and the argument is not reordered", () => {
    expect(mod.unqueuedNotes([], new Set(["a-1"]))).toEqual([]);
    const notes = [note("b", "1"), note("a", "1")];
    mod.unqueuedNotes(notes, new Set());
    expect(notes).toEqual([note("b", "1"), note("a", "1")]);
  });

  it("records are sorted by folder, then by id, in byte order", () => {
    // U+FFFD sorts before U+1F600 by bytes and after it by UTF-16 code units.
    const inOrder = [note("B", "2"), note("a", "1"), note("a", "2"), note("a", "\u{FFFD}"), note("a", "\u{1F600}"), note("a-1", "0")];
    expect(mod.unqueuedNotes([...inOrder].reverse(), new Set())).toEqual(inOrder);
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

  // 2026-12-17, plan 49-03 (D-10, D-11): a directory with no record has no origin, so it is `unknown` at any age and is
  // never reclaimed; before, it was reclaimed once the directory was older than the TTL.
  it("a record-less directory is unknown at any age, and stays", () => {
    const root = makeQueueRoot("claim-record-less-sweep-");
    mkdirSync(join(root, "claimed", "orphan"));
    const unknown: string[] = [];
    expect(mod.sweepStale(root, TTL, GONE, Date.now(), { unknown })).toEqual([]);
    expect(mod.sweepStale(root, TTL, GONE, Date.now() + 2 * TTL, { unknown })).toEqual([]);
    expect(unknown).toEqual(["orphan", "orphan"]);
    expect(existsSync(join(root, "claimed", "orphan"))).toBe(true);
  });

  // A record with no `at` has no origin the sweep trusts (unknown at any age). A dead claim of this machine whose `at`
  // does not parse is judged by the directory's age (WR-04): fresh it is named dead, stale it is reclaimed.
  it.each([
    ["no at line", `---\nby: x\n${DEAD_LINES}task: t\n---\n`, "unknown"],
    ["an empty at", `---\nby: x\nat:\n${DEAD_LINES}task: t\n---\n`, "unknown"],
    ["an at that does not parse", `---\nby: x\nat: not a time\n${DEAD_LINES}task: t\n---\n`, "age"],
  ])("a record with %s: a row of the name alone, and the sweep judges it %s", (_name, record, judged) => {
    const root = makeQueueRoot("claim-unusable-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "claimed", "t", "claim.md"), record);
    expect(renderedRows(root)).toEqual(["| t |  |  |  | unknown |"]);
    const lists = { dead: [] as string[], unknown: [] as string[] };
    expect(mod.sweepStale(root, TTL, GONE, Date.now(), lists)).toEqual([]);
    if (judged === "unknown") {
      expect(mod.sweepStale(root, TTL, GONE, Date.now() + 2 * TTL, lists)).toEqual([]);
      expect(lists).toEqual({ dead: [], unknown: ["t", "t"] });
      expect(existsSync(join(root, "claimed", "t"))).toBe(true);
    } else {
      expect(lists).toEqual({ dead: ["t"], unknown: [] });
      expect(mod.sweepStale(root, TTL, GONE, Date.now() + 2 * TTL, lists)).toEqual(["t"]);
      expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    }
  });

  it("a stale dead claim whose at does not parse, holding a subtask, returns it to pending/", () => {
    const root = makeQueueRoot("claim-record-less-held-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "claimed", "t", "claim.md"), `---\nby: x\nat: not a time\n${DEAD_LINES}task: t\n---\n`);
    writeFileSync(join(root, "claimed", "t", "t.md"), "# subtask t\n");
    expect(mod.sweepStale(root, TTL, GONE, Date.now() + 2 * TTL)).toEqual(["t"]);
    // 2026-12-18, plan 49-12 (WR-10): the returned subtask gains one `returned:` line.
    expectReturned(join(root, "pending", "t.md"), "# subtask t\n");
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
  });

  // 2026-12-17, plan 49-03 (D-11, 49-RESEARCH.md Q4): a tampered record is unknown at any age, never reclaimed.
  it("a tampered record has no row, and is left as unknown at any age", () => {
    const root = makeQueueRoot("claim-tampered-row-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(
      join(root, "claimed", "t", "claim.md"),
      `---\nby: attacker\nat: 2099-01-01T00:00:00.000Z\nat: 2000-01-01T00:00:00.000Z\n${DEAD_LINES}---\n`,
    );
    expect(renderedRows(root)).toEqual([]);
    expect(mod.claimedCount(root)).toBe(1);
    const unknown: string[] = [];
    expect(mod.sweepStale(root, TTL, GONE, Date.now() + 2 * TTL, { unknown })).toEqual([]);
    expect(unknown).toEqual(["t"]);
  });

  /** A dead claim of this machine whose `at` does not parse, so the directory's modified time is its age. */
  function deadUntimed(root: string): void {
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "claimed", "t", "claim.md"), `---\nby: x\nat: not a time\n${DEAD_LINES}task: t\n---\n`);
  }

  it("the TTL boundary of a directory: an age equal to the TTL stays, one millisecond older is reclaimed", () => {
    const root = makeQueueRoot("claim-boundary-");
    deadUntimed(root);
    const { mtimeMs } = lstatSync(join(root, "claimed", "t"));
    expect(mod.sweepStale(root, TTL, GONE, mtimeMs + TTL)).toEqual([]);
    expect(existsSync(join(root, "claimed", "t"))).toBe(true);
    expect(mod.sweepStale(root, TTL, GONE, mtimeMs + TTL + 1)).toEqual(["t"]);
  });

  it("the age uses the unrounded mtimeMs: a fraction of a millisecond decides, in both directions", () => {
    const root = makeQueueRoot("claim-precision-");
    deadUntimed(root);
    // 0.6 ms past a whole second, where the filesystem keeps it. Rounding either way moves the age by more than 0.25 ms.
    utimesSync(join(root, "claimed", "t"), 1_700_000_000.0006, 1_700_000_000.0006);
    const { mtimeMs } = lstatSync(join(root, "claimed", "t"));
    expect(mod.sweepStale(root, TTL, GONE, mtimeMs + TTL - 0.25)).toEqual([]);
    expect(mod.sweepStale(root, TTL, GONE, mtimeMs + TTL + 0.25)).toEqual(["t"]);
  });

  it("an entry that is not a directory stays where it is, past the TTL too", () => {
    const root = makeQueueRoot("claim-stray-stays-");
    writeFileSync(join(root, "claimed", "stray.txt"), "");
    symlinkSync(join(root, "pending"), join(root, "claimed", "link"));
    expect(mod.sweepStale(root, TTL, GONE, Date.now() + 2 * TTL)).toEqual([]);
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

  // W50-T192: platform: Windows refuses `|` in a file name (Win32 file naming rules), so the folder cannot exist
  // there. The other characters cell() escapes (a backslash, a newline) are refused too, so no Windows name tests it.
  it.skipIf(process.platform === "win32")("an unsafe name shows through cell(), and nothing under it is read", () => {
    const root = makeQueueRoot("claim-unsafe-name-");
    mkdirSync(join(root, "claimed", "a|b c"));
    writeFileSync(join(root, "claimed", "a|b c", "claim.md"), "---\nby: outsider\nat: 2000-01-01T00:00:00.000Z\n---\n");
    expect(renderedRows(root)).toEqual(["| a\\|b c |  |  |  | unknown |"]);
    expect(mod.sweepStale(root, TTL, GONE, Date.now() + 2 * TTL)).toEqual([]);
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
      // A partial arm: the case goes on to assert the row count without the FIFO record.
      console.warn(`W50-T247: ${skipLine(skipped, "the link record of this fixture (the same lstat rule)")}`);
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

describe("claim.js — sweepQueue: release what finished, reclaim what went stale, name the rest by origin", () => {
  const TTL = 60 * 60 * 1000;
  const backdate = (root: string, task: string): void => {
    const claimMd = join(root, "claimed", task, "claim.md");
    writeFileSync(claimMd, readFileSync(claimMd, "utf8").replace(/^at:.*$/m, "at: 2000-01-01T00:00:00.000Z"));
  };

  it("releases a finished claim, reclaims a stale one and leaves a fresh one alone", () => {
    const root = makeQueueRoot("claim-sweep-queue-", ["finished", "stale", "fresh"]);
    for (const t of ["finished", "stale", "fresh"]) {
      expect(mod.claimPending(root, t, "grugops-qe-e2e", undefined, DEAD_ORIGIN).kind).toBe("claimed");
    }
    // The crash shape: the subtask reached done/ and claim.md stayed behind.
    mod.transition(root, "finished", "claimed", "done");
    backdate(root, "stale");

    // 2026-12-17, plan 49-03 (D-13): the fresh dead claim is named on `dead`.
    expect(mod.sweepQueue(root, TTL, GONE)).toEqual(swept({ released: ["finished"], reclaimed: ["stale"], dead: ["fresh"] }));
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
    expect(mod.sweepQueue(root, TTL, GONE)).toEqual(swept({ released: ["t"] }));
  });

  it("a claim still holding its subtask is not released, even with a done record beside it", () => {
    const root = makeQueueRoot("claim-sweep-queue-both-", ["t"]);
    mod.claimPending(root, "t", "grugops-qe-e2e");
    writeFileSync(join(root, "done", "t.md"), "# an earlier record\n");
    expect(mod.sweepQueue(root, TTL, GONE)).toEqual(swept({ unknown: ["t"] })); // no origin recorded (plan 49-03)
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
    expect(mod.sweepQueue(root, TTL, GONE)).toEqual(swept({ released: ["t"] }));
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(readFileSync(elsewhere, "utf8")).toBe(record);
  });

  it("a record-less claim directory with its subtask in done/ is released at any age, never reclaimed (WR-04)", () => {
    const root = makeQueueRoot("claim-sweep-queue-record-less-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "done", "t.md"), "# finished\n");
    const result = mod.sweepQueue(root, TTL, GONE);
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(result).toEqual(swept({ released: ["t"] }));
    expect(existsSync(join(root, "done", "t.md"))).toBe(true);
    expect(existsSync(join(root, "pending", "t.md"))).toBe(false);

    mkdirSync(join(root, "claimed", "t"));
    expect(mod.sweepQueue(root, TTL, GONE, Date.now() + 2 * TTL)).toEqual(swept({ released: ["t"] }));
  });

  it("a stray file or a link in claimed/ stays, even with a done record of its name beside it (WR-04)", () => {
    const root = makeQueueRoot("claim-sweep-queue-stray-");
    writeFileSync(join(root, "claimed", "stray"), "");
    writeFileSync(join(root, "done", "stray.md"), "# a record of the same name\n");
    symlinkSync(join(root, "pending"), join(root, "claimed", "link"));
    writeFileSync(join(root, "done", "link.md"), "# a record of the same name\n");
    expect(mod.sweepQueue(root, TTL, GONE)).toEqual(swept({ left: ["link", "stray"] }));
    expect(existsSync(join(root, "claimed", "stray"))).toBe(true);
    expect(lstatSync(join(root, "claimed", "link")).isSymbolicLink()).toBe(true);
  });

  it("sweep keeps a stale claim whose pending file exists, and the newer pending file keeps its bytes (WR-07)", () => {
    const root = makeQueueRoot("claim-sweep-queue-kept-");
    mkdirSync(join(root, "claimed", "z"));
    writeFileSync(join(root, "claimed", "z", "claim.md"), `---\nby: a\nat: 2000-01-01T00:00:00.000Z\n${DEAD_LINES}task: z\n---\n`);
    writeFileSync(join(root, "claimed", "z", "z.md"), "# subtask z\nref: .grugops/context/OLD/\n");
    const newer = "# subtask z\nref: .grugops/context/NEW/\n";
    writeFileSync(join(root, "pending", "z.md"), newer);
    expect(mod.sweepQueue(root, TTL, GONE)).toEqual(swept({ kept: ["z"] }));
    expect(readFileSync(join(root, "pending", "z.md"), "utf8")).toBe(newer);
    expect(existsSync(join(root, "claimed", "z"))).toBe(true);
    expect(readFileSync(join(root, "claimed", "z", "z.md"), "utf8")).toBe("# subtask z\nref: .grugops/context/OLD/\n");
  });

  it("sweepQueue names each entry it cannot judge in left (WR-11)", () => {
    const root = makeQueueRoot("claim-sweep-queue-left-");
    writeFileSync(join(root, "claimed", "stray"), "");
    mkdirSync(join(root, "claimed", "bad+name"));
    writeFileSync(join(root, "claimed", ".gitkeep"), "");
    const result = mod.sweepQueue(root, TTL, GONE, Date.now() + 2 * TTL);
    expect(result.left).toEqual(["bad+name", "stray"]);
    expect(result.reclaimed).toEqual([]);
    expect(existsSync(join(root, "claimed", "stray"))).toBe(true);
    expect(existsSync(join(root, "claimed", "bad+name"))).toBe(true);
  });

  it("a keeper in claimed/ and an absent claimed/ are both a no-op", () => {
    const root = makeQueueRoot("claim-sweep-queue-keeper-");
    writeFileSync(join(root, "claimed", ".gitkeep"), "");
    expect(mod.sweepQueue(root, TTL, GONE)).toEqual(swept());
    expect(mod.sweepQueue(freshTmp("claim-sweep-queue-none-"), TTL, GONE)).toEqual(swept());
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

// ── the origin of a claim (plan 49-03, RECOV-01, D-08..D-11, T-49-10..T-49-13) ───────────────────────

describe("claim.js — hostId: a short hash of the hostname, never the hostname (D-09)", () => {
  it("is 16 lowercase hex, stable, and the first 16 hex of sha256 over the prefix, a NUL and the name", async () => {
    const { createHash } = await import("node:crypto");
    const id = mod.hostId("box-1");
    expect(id).toMatch(/^[0-9a-f]{16}$/);
    expect(mod.hostId("box-1")).toBe(id);
    expect(id).toBe(createHash("sha256").update("grugops-host-v1\0box-1").digest("hex").slice(0, 16));
  });

  it("differs for two names, and never holds the name", () => {
    expect(mod.hostId("box-1")).not.toBe(mod.hostId("box-2"));
    expect(mod.hostId("abcdef")).not.toContain("abcdef");
  });
});

describe("claim.js — claimOrigin: each value inside its grammar or `unknown` (D-08, T-49-10)", () => {
  const pidOf = (raw: string | undefined): string => mod.claimOrigin(raw, "s", "h").pid;
  const sessionOf = (raw: string | undefined): string => mod.claimOrigin("1", raw, "h").session;

  it("the host is hostId of the hostname", () => {
    expect(mod.claimOrigin("1", "s", "box-1").host).toBe(mod.hostId("box-1"));
  });

  it.each([
    ["1", "1"],
    ["2147483647", "2147483647"],
    ["2147483648", "unknown"],
    ["0", "unknown"],
    ["01", "unknown"],
    ["-1", "unknown"],
    ["1.5", "unknown"],
    [" 1", "unknown"],
    ["12345678901", "unknown"],
    ["", "unknown"],
    [undefined, "unknown"],
  ])("pid %j is recorded as %j", (raw, recorded) => {
    expect(pidOf(raw)).toBe(recorded);
  });

  it.each([
    ["a1.b_c:d-e", "a1.b_c:d-e"],
    ["s".repeat(128), "s".repeat(128)],
    ["s".repeat(129), "unknown"],
    ["a\nhost: 0000000000000000", "unknown"],
    ["a b", "unknown"],
    ["a/b", "unknown"],
    ["", "unknown"],
    [undefined, "unknown"],
  ])("session %j is recorded as %j", (raw, recorded) => {
    expect(sessionOf(raw)).toBe(recorded);
  });
});

describe("claim.js — the record carries the origin (D-08, T-49-10)", () => {
  it("takeClaim writes host, session and pid once each, after at and before task", () => {
    const root = makeQueueRoot("claim-origin-record-");
    expect(mod.claimTask(root, "t", "engineer", DEAD)).toBe(true);
    const text = readFileSync(join(root, "claimed", "t", "claim.md"), "utf8");
    const keys = text.split("\n").filter((l) => /^[a-z]+:/.test(l)).map((l) => l.split(":")[0]);
    expect(keys).toEqual(["by", "at", "host", "session", "pid", "task"]);
    expect(text).toContain(DEAD_LINES);
  });

  it("claimPending passes the origin through to the record", () => {
    const root = makeQueueRoot("claim-origin-pending-", ["t"]);
    expect(mod.claimPending(root, "t", "grugops-qe-e2e", undefined, DEAD_ORIGIN).kind).toBe("claimed");
    expect(mod.claimRecordFields(readFileSync(join(root, "claimed", "t", "claim.md"), "utf8"))).toMatchObject(DEAD_ORIGIN);
  });

  it.each(["host", "session", "pid"] as const)("a newline in the %s value is refused, and no claim directory is left", (key) => {
    const root = makeQueueRoot("claim-origin-injection-");
    const origin = { ...DEAD_ORIGIN, [key]: "x\nat: 2999-01-01T00:00:00.000Z" };
    expect(() => mod.claimTask(root, "t", "engineer", { origin })).toThrow(/single-line|newline/i);
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
  });
});

describe("claim.js — pidLiveness: alive, gone or unknown, never a crash (D-08, T-49-11, T-49-12)", () => {
  const throwing = (code: string) => (): never => {
    throw Object.assign(new Error(code), { code });
  };

  it("no throw is alive, EPERM is alive, ESRCH is gone, anything else is unknown", () => {
    expect(mod.pidLiveness("42", () => undefined)).toBe("alive");
    expect(mod.pidLiveness("42", throwing("EPERM"))).toBe("alive");
    expect(mod.pidLiveness("42", throwing("ESRCH"))).toBe("gone");
    expect(mod.pidLiveness("42", throwing("EINVAL"))).toBe("unknown");
    expect(mod.pidLiveness("42", () => {
      throw new TypeError("not an errno error");
    })).toBe("unknown");
  });

  it("a value outside the grammar is unknown and never reaches the probe (49-RESEARCH.md M9)", () => {
    for (const raw of ["unknown", "", "0", "-1", "4194300999", "2147483648", "1e3"]) {
      let asked = false;
      expect(mod.pidLiveness(raw, () => void (asked = true)), raw).toBe("unknown");
      expect(asked, raw).toBe(false);
    }
  });

  it("with the real probe: this process is alive and a child that has exited is gone", () => {
    expect(mod.pidLiveness(String(process.pid))).toBe("alive");
    const child = spawnSync(process.execPath, ["-e", ""]);
    expect(mod.pidLiveness(String(child.pid))).toBe("gone");
  });
});

describe("claim.js — classifyClaimOrigin: every row of the classification (D-08, D-10, D-11)", () => {
  const record = (lines: string): ReturnType<typeof mod.claimRecordFields> =>
    mod.claimRecordFields(`---\nby: a\nat: 2026-12-17T08:00:00.000Z\n${lines}task: t\n---\n`);
  const answer = (value: "alive" | "gone" | "unknown") => (): "alive" | "gone" | "unknown" => value;
  const other = mod.hostId("another-machine");

  it("no record, a record with no at, and a tampered record are unknown", () => {
    expect(mod.classifyClaimOrigin(null, HERE, answer("gone"))).toBe("unknown");
    expect(mod.classifyClaimOrigin(mod.claimRecordFields(`by: a\n${DEAD_LINES}`), HERE, answer("gone"))).toBe("unknown");
    expect(mod.classifyClaimOrigin(record(`${DEAD_LINES}pid: 1\n`), HERE, answer("gone"))).toBe("unknown");
  });

  it("a record from before origins were recorded is unknown, never this machine's (D-10)", () => {
    expect(mod.classifyClaimOrigin(record(""), HERE, answer("gone"))).toBe("unknown");
  });

  it("a host line outside its grammar is unknown", () => {
    expect(mod.classifyClaimOrigin(record("host: HOST\nsession: s\npid: 4242\n"), HERE, answer("gone"))).toBe("unknown");
  });

  it("another machine is foreign, whatever its pid says here, and liveness is not asked", () => {
    let asked = false;
    const liveness = (): "gone" => {
      asked = true;
      return "gone";
    };
    expect(mod.classifyClaimOrigin(record(`host: ${other}\nsession: s\npid: 4242\n`), HERE, liveness)).toBe("foreign");
    expect(mod.classifyClaimOrigin(record(`host: ${other}\nsession: s\npid: unknown\n`), HERE, liveness)).toBe("foreign");
    expect(asked).toBe(false);
  });

  it("this machine with a pid of unknown is unknown (49-RESEARCH.md Q2)", () => {
    expect(mod.classifyClaimOrigin(record(`host: ${HERE}\nsession: s\npid: unknown\n`), HERE, answer("gone"))).toBe("unknown");
    expect(mod.classifyClaimOrigin(record(`host: ${HERE}\nsession: s\n`), HERE, answer("gone"))).toBe("unknown");
  });

  it("this machine with a pid is live when alive, dead when gone and unknown when liveness cannot tell", () => {
    expect(mod.classifyClaimOrigin(record(DEAD_LINES), HERE, answer("alive"))).toBe("live");
    expect(mod.classifyClaimOrigin(record(DEAD_LINES), HERE, answer("gone"))).toBe("dead");
    expect(mod.classifyClaimOrigin(record(DEAD_LINES), HERE, answer("unknown"))).toBe("unknown");
  });
});

describe("claim.js — the sweep leaves a foreign, live or unknown claim at any age (D-11)", () => {
  const TTL = 60 * 60 * 1000;

  /** A claim of `task` taken at 2000-01-01 with the origin `lines`, holding its subtask. */
  function plant(root: string, task: string, lines: string): void {
    mkdirSync(join(root, "claimed", task));
    writeFileSync(join(root, "claimed", task, "claim.md"), `---\nby: a\nat: 2000-01-01T00:00:00.000Z\n${lines}task: ${task}\n---\n`);
    writeFileSync(join(root, "claimed", task, `${task}.md`), `# subtask ${task}\n`);
  }

  it("names each claim by its class, reclaims only the dead one, and moves nothing else", () => {
    const root = makeQueueRoot("claim-origin-sweep-");
    plant(root, "dead", `host: ${HERE}\nsession: s\npid: 1001\n`);
    plant(root, "live", `host: ${HERE}\nsession: s\npid: 1002\n`);
    plant(root, "foreign", `host: ${mod.hostId("another-machine")}\nsession: s\npid: 1001\n`);
    plant(root, "unknown", `host: ${HERE}\nsession: s\npid: unknown\n`);
    plant(root, "old", "");
    const context: import("./claim.js").SweepContext = {
      host: HERE,
      liveness: (pid) => (pid === "1002" ? "alive" : "gone"),
    };
    expect(mod.sweepQueue(root, TTL, context)).toEqual(
      swept({ reclaimed: ["dead"], live: ["live"], foreign: ["foreign"], unknown: ["old", "unknown"] }),
    );
    expect(readdirSync(join(root, "pending"))).toEqual(["dead.md"]);
    for (const task of ["live", "foreign", "unknown", "old"]) {
      expect(existsSync(join(root, "claimed", task, `${task}.md`)), task).toBe(true);
    }
  });

  it("a claim whose subtask sits in done/ is released whatever its origin, because it adopts no work", () => {
    const root = makeQueueRoot("claim-origin-released-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(
      join(root, "claimed", "t", "claim.md"),
      `---\nby: a\nat: 2000-01-01T00:00:00.000Z\nhost: ${mod.hostId("another-machine")}\nsession: s\npid: 1\ntask: t\n---\n`,
    );
    writeFileSync(join(root, "done", "t.md"), "# finished\n");
    expect(mod.sweepQueue(root, TTL, GONE)).toEqual(swept({ released: ["t"] }));
  });
});

// ── releaseClaim: the human-only way out of a reported claim (plan 49-03, D-12) ──────────────────────

describe("claim.js — releaseClaim: a named human's word returns the task, whatever its origin (D-12)", () => {
  /** A claim of `task` whose origin is another machine, so no sweep would ever touch it. */
  function foreignClaim(root: string, task: string, held = true): void {
    mkdirSync(join(root, "claimed", task));
    writeFileSync(
      join(root, "claimed", task, "claim.md"),
      `---\nby: a\nat: 2026-12-17T08:00:00.000Z\nhost: ${mod.hostId("another-machine")}\nsession: s\npid: 7\ntask: ${task}\n---\n`,
    );
    if (held) writeFileSync(join(root, "claimed", task, `${task}.md`), `# subtask ${task}\n`);
  }

  it("released: the subtask returns to pending/ and the claim directory goes", () => {
    const root = makeQueueRoot("claim-release-");
    foreignClaim(root, "t");
    expect(mod.releaseClaim(root, "t")).toEqual({ kind: "released" });
    // 2026-12-18, plan 49-12 (WR-10): the returned subtask gains one `returned:` line.
    expectReturned(join(root, "pending", "t.md"), "# subtask t\n");
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
  });

  it("released: a tampered or record-less claim is released the same way, as the origin is never read", () => {
    const root = makeQueueRoot("claim-release-unread-");
    mkdirSync(join(root, "claimed", "tampered"));
    writeFileSync(join(root, "claimed", "tampered", "claim.md"), "at: 1\nat: 2\n");
    writeFileSync(join(root, "claimed", "tampered", "tampered.md"), "# subtask\n");
    mkdirSync(join(root, "claimed", "orphan"));
    writeFileSync(join(root, "claimed", "orphan", "orphan.md"), "# subtask\n");
    expect(mod.releaseClaim(root, "tampered")).toEqual({ kind: "released" });
    expect(mod.releaseClaim(root, "orphan")).toEqual({ kind: "released" });
    expect(readdirSync(join(root, "pending")).sort()).toEqual(["orphan.md", "tampered.md"]);
    expect(readdirSync(join(root, "claimed"))).toEqual([]);
  });

  it("kept: with pending/<task>.md already there nothing moves, and the newer pending file keeps its bytes (WR-07)", () => {
    const root = makeQueueRoot("claim-release-kept-");
    foreignClaim(root, "t");
    writeFileSync(join(root, "pending", "t.md"), "# a newer copy\n");
    expect(mod.releaseClaim(root, "t")).toEqual({ kind: "kept" });
    expect(readFileSync(join(root, "pending", "t.md"), "utf8")).toBe("# a newer copy\n");
    expect(readFileSync(join(root, "claimed", "t", "t.md"), "utf8")).toBe("# subtask t\n");
    expect(existsSync(join(root, "claimed", "t", "claim.md"))).toBe(true);
  });

  it("released-done: with the subtask already in done/ the claim directory goes and nothing returns to pending/", () => {
    const root = makeQueueRoot("claim-release-done-");
    foreignClaim(root, "t", false);
    writeFileSync(join(root, "done", "t.md"), "# finished\n");
    expect(mod.releaseClaim(root, "t")).toEqual({ kind: "released-done" });
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(existsSync(join(root, "pending", "t.md"))).toBe(false);
    expect(readFileSync(join(root, "done", "t.md"), "utf8")).toBe("# finished\n");
  });

  it("no-subtask: a claim directory with no subtask anywhere is removed, and nothing is returned", () => {
    const root = makeQueueRoot("claim-release-empty-");
    foreignClaim(root, "t", false);
    expect(mod.releaseClaim(root, "t")).toEqual({ kind: "no-subtask" });
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(readdirSync(join(root, "pending"))).toEqual([]);
  });

  it("not-claimed: no claim directory, or an entry that is no directory, changes nothing", () => {
    const root = makeQueueRoot("claim-release-none-");
    expect(mod.releaseClaim(root, "t")).toEqual({ kind: "not-claimed" });
    writeFileSync(join(root, "claimed", "stray"), "");
    expect(mod.releaseClaim(root, "stray")).toEqual({ kind: "not-claimed" });
    expect(readFileSync(join(root, "claimed", "stray"), "utf8")).toBe("");
  });

  it("an unsafe task name throws before anything is read", () => {
    const root = makeQueueRoot("claim-release-unsafe-");
    for (const task of ["..", "a/b", "", "a b"]) expect(() => mod.releaseClaim(root, task), task).toThrow();
  });
});

// ── adoptClaim: a dead claim gets a living holder (plan 49-11, CR-02, D-26) ─────────────────────────────
// The origin lines name the session that holds the claim now. ADOPTER is a session of HERE; the context in which only the
// recorded DEAD pid is gone and every other pid runs stands for the adopting session's own sweep.
const ADOPTER = { host: HERE, session: "s-adopter", pid: "5151" } as const;
const ADOPT_CONTEXT: import("./claim.js").SweepContext = {
  host: HERE,
  liveness: (pid) => (pid === DEAD_ORIGIN.pid ? "gone" : "alive"),
};

// ── releaseClaim with a choice: a named human settles a `kept` claim (plan 49-12, WR-11, D-26) ─────────────────────

describe("claim.js — releaseClaim with keep: a named human's choice settles a kept claim (plan 49-12, WR-11)", () => {
  const CLAIMED_TEXT = "# subtask t\nref: .grugops/context/OLD/\n";
  const PENDING_TEXT = "# subtask t\nref: .grugops/context/NEW/\n";
  /** A kept claim of `t`: the claimed copy and a newer pending copy, from another machine. */
  function keptClaim(prefix: string): string {
    const root = makeQueueRoot(prefix);
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(
      join(root, "claimed", "t", "claim.md"),
      `---\nby: a\nat: 2026-12-17T08:00:00.000Z\nhost: ${mod.hostId("another-machine")}\nsession: s\npid: 7\ntask: t\n---\n`,
    );
    writeFileSync(join(root, "claimed", "t", "t.md"), CLAIMED_TEXT);
    writeFileSync(join(root, "pending", "t.md"), PENDING_TEXT);
    return root;
  }

  it("keep pending: the pending text stays and gains the mark, the claimed copy and the claim directory go", () => {
    const root = keptClaim("claim-keep-pending-");
    expect(mod.releaseClaim(root, "t", "pending")).toEqual({ kind: "released-kept-pending" });
    expectReturned(join(root, "pending", "t.md"), PENDING_TEXT);
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(readdirSync(join(root, "pending"))).toEqual(["t.md"]);
  });

  it("keep claimed: pending/<task>.md now holds the claimed text with the mark, and the claim directory goes", () => {
    const root = keptClaim("claim-keep-claimed-");
    expect(mod.releaseClaim(root, "t", "claimed")).toEqual({ kind: "released-kept-claimed" });
    expectReturned(join(root, "pending", "t.md"), CLAIMED_TEXT);
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(readdirSync(join(root, "pending"))).toEqual(["t.md"]);
  });

  it("no keep: still `kept`, and no byte changes (D-12)", () => {
    const root = keptClaim("claim-keep-none-");
    const before = treeDigest(root);
    expect(mod.releaseClaim(root, "t")).toEqual({ kind: "kept" });
    expect(treeDigest(root)).toEqual(before);
  });

  it("only the claimed copy there: either value is a plain release", () => {
    for (const keep of ["pending", "claimed"] as const) {
      const root = keptClaim(`claim-keep-plain-${keep}-`);
      rmSync(join(root, "pending", "t.md"));
      expect(mod.releaseClaim(root, "t", keep)).toEqual({ kind: "released" });
      expectReturned(join(root, "pending", "t.md"), CLAIMED_TEXT);
      expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    }
  });

  it("a claim directory a dead adoption left is cleared too, the lock with it", () => {
    const root = keptClaim("claim-keep-lock-");
    mkdirSync(join(root, "claimed", "t", mod.ADOPT_LOCK_NAME));
    expect(mod.releaseClaim(root, "t", "claimed")).toEqual({ kind: "released-kept-claimed" });
    expect(readdirSync(join(root, "claimed"))).toEqual([]);
  });

  it("a stop after the claimed copy moved leaves one copy, and the same command run again finishes", () => {
    const root = keptClaim("claim-keep-stop-");
    // What `--keep claimed` leaves when it stops between its two steps: the marked claimed copy in pending/, the claim
    // directory standing without its subtask.
    writeFileSync(join(root, "pending", "t.md"), mod.markReturned(CLAIMED_TEXT, "2026-12-18T10:00:00.000Z"));
    rmSync(join(root, "claimed", "t", "t.md"));
    expect(mod.releaseClaim(root, "t", "claimed")).toEqual({ kind: "no-subtask" });
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expectReturned(join(root, "pending", "t.md"), CLAIMED_TEXT);
  });

  it("a stop after the pending copy was marked leaves both copies, and the same command run again finishes", () => {
    const root = keptClaim("claim-keep-stop-pending-");
    writeFileSync(join(root, "pending", "t.md"), mod.markReturned(PENDING_TEXT, "2026-12-18T10:00:00.000Z"));
    expect(mod.releaseClaim(root, "t", "pending")).toEqual({ kind: "released-kept-pending" });
    expectReturned(join(root, "pending", "t.md"), PENDING_TEXT);
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
  });
});

// ── the `returned:` mark: the queue remembers that a returned task was claimed (plan 49-12, WR-10, D-26) ─────────────

describe("claim.js — markReturned and wasReturned: one `returned:` line, the newest (plan 49-12, WR-10)", () => {
  const AT1 = "2026-12-18T10:00:00.000Z";
  const AT2 = "2026-12-18T11:30:00.000Z";
  const SYNTHESIS = "# subtask t\nref: .grugops/context/a-1/\nconsult: synthesis\n";

  it("adds one line at the end and keeps every other line", () => {
    expect(mod.markReturned("# subtask t\nref: .grugops/context/a-1/\n", AT1)).toBe(
      `# subtask t\nref: .grugops/context/a-1/\nreturned: ${AT1}\n`,
    );
  });

  it("a subtask returned twice carries one `returned:` line, the newest, and its ref: and consult: lines are unchanged", () => {
    const twice = mod.markReturned(mod.markReturned(SYNTHESIS, AT1), AT2);
    expect(twice).toBe(`${SYNTHESIS}returned: ${AT2}\n`);
    expect(twice.split("\n").filter((l) => l.startsWith("returned:"))).toEqual([`returned: ${AT2}`]);
    expect(mod.subtaskRefFolder(twice)).toEqual({ kind: "folder", folder: "a-1" });
    expect(mod.subtaskConsultMark(twice)).toEqual(mod.subtaskConsultMark(SYNTHESIS));
  });

  it("every line that opens with `returned:` goes, a malformed one too; a text with no final newline gains one", () => {
    expect(mod.markReturned("returned: soon\n# subtask t\nreturned:x\nref: r", AT1)).toBe(`# subtask t\nref: r\nreturned: ${AT1}\n`);
  });

  it("empty: an empty text becomes the one line", () => {
    expect(mod.markReturned("", AT1)).toBe(`returned: ${AT1}\n`);
  });

  it("wasReturned reads a `returned: ` line followed by an ISO-8601 time, and nothing else", () => {
    expect(mod.wasReturned(`# subtask t\nreturned: ${AT1}\n`)).toBe(true);
    expect(mod.wasReturned(`# subtask t\r\nreturned: ${AT1}\r\n`)).toBe(true);
    expect(mod.wasReturned(mod.markReturned("# subtask t\n", new Date().toISOString()))).toBe(true);
    for (const text of [
      "# subtask t\nref: .grugops/context/a-1/\n",
      "",
      "returned: yesterday\n",
      "returned: 2026-13-45T99:99:99Z\n",
      `returned:${AT1}\n`,
      ` returned: ${AT1}\n`,
      `xreturned: ${AT1}\n`,
      `returned: ${AT1} and more\n`,
    ]) {
      expect(mod.wasReturned(text), JSON.stringify(text)).toBe(false);
    }
  });
});

describe("claim.js — the sweep and `release` mark the subtask they return (plan 49-12, WR-10)", () => {
  const TTL = 60 * 60 * 1000;

  it("a reclaim past the TTL returns the subtask with the mark", () => {
    const root = makeQueueRoot("claim-mark-sweep-", ["t"]);
    writeFileSync(join(root, "pending", "t.md"), "# subtask t\nref: .grugops/context/a-1/\n");
    expect(mod.claimPending(root, "t", "grugops-qe-e2e", undefined, DEAD_ORIGIN).kind).toBe("claimed");
    expect(mod.sweepQueue(root, TTL, GONE, Date.now() + 2 * TTL)).toEqual(swept({ reclaimed: ["t"] }));
    expectReturned(join(root, "pending", "t.md"), "# subtask t\nref: .grugops/context/a-1/\n");
    expect(mod.wasReturned(readFileSync(join(root, "pending", "t.md"), "utf8"))).toBe(true);
  });

  it("a task claimed again keeps the mark, and a second return leaves one line, the newest", () => {
    const root = makeQueueRoot("claim-mark-twice-", ["t"]);
    const before = readFileSync(join(root, "pending", "t.md"), "utf8");
    for (let round = 0; round < 2; round++) {
      expect(mod.claimPending(root, "t", "grugops-qe-e2e", undefined, DEAD_ORIGIN).kind).toBe("claimed");
      expect(mod.releaseClaim(root, "t")).toEqual({ kind: "released" });
    }
    const text = readFileSync(join(root, "pending", "t.md"), "utf8");
    expect(text.split("\n").filter((l) => l.startsWith("returned:"))).toHaveLength(1);
    expectReturned(join(root, "pending", "t.md"), before);
  });

  it("a claim and `done` leave the mark where it is", () => {
    const root = makeQueueRoot("claim-mark-done-", ["t"]);
    const marked = "# subtask t\nref: .grugops/context/a-1/\nreturned: 2026-12-18T10:00:00.000Z\n";
    writeFileSync(join(root, "pending", "t.md"), marked);
    expect(mod.claimPending(root, "t", "grugops-qe-e2e").kind).toBe("claimed");
    expect(readFileSync(join(root, "claimed", "t", "t.md"), "utf8")).toBe(marked);
    mod.transition(root, "t", "claimed", "done");
    expect(readFileSync(join(root, "done", "t.md"), "utf8")).toBe(marked);
  });

  it("empty: an empty claimed subtask is returned with the mark", () => {
    const root = makeQueueRoot("claim-mark-empty-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "claimed", "t", "t.md"), "");
    expect(mod.releaseClaim(root, "t")).toEqual({ kind: "released" });
    expectReturned(join(root, "pending", "t.md"), "");
  });

  it("a claimed subtask that is no regular file is returned as it is, without a mark", () => {
    const root = makeQueueRoot("claim-mark-dir-");
    mkdirSync(join(root, "claimed", "t", "t.md"), { recursive: true });
    writeFileSync(join(root, "claimed", "t", "t.md", "inside"), "x");
    expect(mod.releaseClaim(root, "t")).toEqual({ kind: "released" });
    expect(lstatSync(join(root, "pending", "t.md")).isDirectory()).toBe(true);
    expect(readdirSync(join(root, "pending", "t.md"))).toEqual(["inside"]);
  });

  it("kept: a claim the sweep or `release` keeps gains no mark in either copy", () => {
    const root = makeQueueRoot("claim-mark-kept-");
    mkdirSync(join(root, "claimed", "t"));
    writeFileSync(join(root, "claimed", "t", "claim.md"), `---\nby: a\nat: 2000-01-01T00:00:00.000Z\n${DEAD_LINES}task: t\n---\n`);
    writeFileSync(join(root, "claimed", "t", "t.md"), "# subtask t\n");
    writeFileSync(join(root, "pending", "t.md"), "# a newer copy\n");
    expect(mod.sweepQueue(root, TTL, GONE)).toEqual(swept({ kept: ["t"] }));
    expect(mod.releaseClaim(root, "t")).toEqual({ kind: "kept" });
    expect(readFileSync(join(root, "claimed", "t", "t.md"), "utf8")).toBe("# subtask t\n");
    expect(readFileSync(join(root, "pending", "t.md"), "utf8")).toBe("# a newer copy\n");
  });
});

describe("claim.js — adoptClaim: the origin lines name the claim's holder now (plan 49-11, CR-02)", () => {
  it("rewrites one host, session, pid and at line from the adopting session, and keeps by, agent and level", () => {
    const root = makeQueueRoot("claim-adopt-", ["t"]);
    expect(mod.claimPending(root, "t", "grugops-engineer", "mid", DEAD_ORIGIN).kind).toBe("claimed");
    const record = join(root, "claimed", "t", "claim.md");
    const before = mod.claimRecordFields(readFileSync(record, "utf8"));
    expect(mod.adoptClaim(root, "t", ADOPTER, ADOPT_CONTEXT)).toEqual({ kind: "adopted", by: "grugops-engineer" });
    const text = readFileSync(record, "utf8");
    const keys = text.split("\n").filter((l) => /^[a-z]+:/.test(l)).map((l) => l.split(":")[0]);
    expect(keys).toEqual(["by", "agent", "level", "at", "host", "session", "pid", "task"]);
    const after = mod.claimRecordFields(text);
    expect(after).toMatchObject({ kind: "record", by: "grugops-engineer", agent: "grugops-engineer", level: "mid", ...ADOPTER });
    if (before.kind !== "record" || after.kind !== "record") throw new Error("PREMISE: both records read");
    expect(Date.parse(after.at)).toBeGreaterThanOrEqual(Date.parse(before.at));
    expect(text).toBe(
      `---\nby: grugops-engineer\nagent: grugops-engineer\nlevel: mid\nat: ${after.at}\n` +
        `host: ${HERE}\nsession: s-adopter\npid: 5151\ntask: t\n---\n`,
    );
    expect(existsSync(join(root, "claimed", "t", mod.ADOPT_LOCK_NAME))).toBe(false);
    expect(readFileSync(join(root, "claimed", "t", "t.md"), "utf8")).toContain("# subtask t");
  });

  it("a record with no agent or level line keeps having none", () => {
    const root = makeQueueRoot("claim-adopt-old-", ["t"]);
    expect(mod.claimTask(root, "t", "grugops-qe-e2e", DEAD)).toBe(true);
    writeFileSync(join(root, "claimed", "t", "t.md"), "# subtask t\nref: .grugops/context/t/\n");
    expect(mod.adoptClaim(root, "t", ADOPTER, ADOPT_CONTEXT).kind).toBe("adopted");
    const keys = readFileSync(join(root, "claimed", "t", "claim.md"), "utf8")
      .split("\n")
      .filter((l) => /^[a-z]+:/.test(l))
      .map((l) => l.split(":")[0]);
    expect(keys).toEqual(["by", "at", "host", "session", "pid", "task"]);
  });

  it("the next sweep of another session reads the adopted claim as live, also past the TTL", () => {
    const root = makeQueueRoot("claim-adopt-sweep-", ["t"]);
    expect(mod.claimPending(root, "t", "grugops-qe-e2e", undefined, DEAD_ORIGIN).kind).toBe("claimed");
    expect(mod.adoptClaim(root, "t", ADOPTER, ADOPT_CONTEXT).kind).toBe("adopted");
    const lists = { dead: [] as string[], live: [] as string[] };
    expect(mod.sweepStale(root, 1, ADOPT_CONTEXT, Date.now() + 60 * 60 * 1000, lists)).toEqual([]);
    expect(lists).toEqual({ dead: [], live: ["t"] });
    expect(existsSync(join(root, "claimed", "t", "t.md"))).toBe(true);
  });
});

// ── adoptClaim and the sweep share one lock (plan 49-11, CR-02, T-49-44, T-49-46, T-49-47) ──────────────────────────

/** A dead claim of HERE on `task`, taken through claimPending, with its subtask in the claim directory. */
function deadClaim(prefix: string, task = "t"): string {
  const root = makeQueueRoot(prefix, [task]);
  expect(mod.claimPending(root, task, "grugops-qe-e2e", undefined, DEAD_ORIGIN).kind).toBe("claimed");
  return root;
}

/** Replace the claim record of `task` with `text`. */
function setRecord(root: string, text: string, task = "t"): void {
  writeFileSync(join(root, "claimed", task, "claim.md"), text);
}

const HOUR = 60 * 60 * 1000;

describe("claim.js — adoptClaim: only a claim that is dead under the lock is adopted (plan 49-11, D-11, D-12)", () => {
  const cases: readonly { name: string; reason: string; arrange: (root: string) => void }[] = [
    { name: "no claim directory", reason: "there is no claim", arrange: (root) => rmSync(join(root, "claimed", "t"), { recursive: true }) },
    {
      name: "a lock another session holds",
      reason: "another session is taking it over",
      arrange: (root) => mkdirSync(join(root, "claimed", "t", mod.ADOPT_LOCK_NAME)),
    },
    {
      name: "a claim whose process still runs",
      reason: "its process is still running",
      arrange: (root) => setRecord(root, `---\nby: grugops-qe-e2e\nat: 2026-12-18T08:00:00.000Z\nhost: ${HERE}\nsession: s\npid: 5151\ntask: t\n---\n`),
    },
    {
      name: "a claim of another machine",
      reason: "it was claimed on another machine",
      arrange: (root) =>
        setRecord(root, `---\nby: grugops-qe-e2e\nat: 2026-12-18T08:00:00.000Z\nhost: ${mod.hostId("another")}\nsession: s\npid: 4242\ntask: t\n---\n`),
    },
    {
      name: "a claim with no recorded pid",
      reason: "its origin cannot be read",
      arrange: (root) => setRecord(root, `---\nby: grugops-qe-e2e\nat: 2026-12-18T08:00:00.000Z\nhost: ${HERE}\nsession: s\npid: unknown\ntask: t\n---\n`),
    },
    {
      name: "a record written before origins were recorded",
      reason: "its origin cannot be read",
      arrange: (root) => setRecord(root, "---\nby: grugops-qe-e2e\nat: 2026-12-18T08:00:00.000Z\ntask: t\n---\n"),
    },
    {
      name: "a tampered record",
      reason: "its origin cannot be read",
      arrange: (root) => setRecord(root, `---\nby: grugops-qe-e2e\nat: 1\nat: 2\n${DEAD_LINES}task: t\n---\n`),
    },
    {
      name: "a claim with no record",
      reason: "its origin cannot be read",
      arrange: (root) => rmSync(join(root, "claimed", "t", "claim.md")),
    },
    {
      name: "a dead claim that holds no subtask",
      reason: "it holds no subtask",
      arrange: (root) => rmSync(join(root, "claimed", "t", "t.md")),
    },
    {
      name: "a record whose by is empty",
      reason: "its record names no adapter to start",
      arrange: (root) => setRecord(root, `---\nby: \nat: 2026-12-18T08:00:00.000Z\n${DEAD_LINES}task: t\n---\n`),
    },
    {
      name: "a record whose by names the Orchestrator",
      reason: "its record names no adapter to start",
      arrange: (root) => setRecord(root, `---\nby: grugops-orchestrator\nat: 2026-12-18T08:00:00.000Z\n${DEAD_LINES}task: t\n---\n`),
    },
    {
      name: "a record whose agent is not a plain name",
      reason: "its record names no adapter to start",
      arrange: (root) => setRecord(root, `---\nby: grugops-qe-e2e\nagent: a b\nat: 2026-12-18T08:00:00.000Z\n${DEAD_LINES}task: t\n---\n`),
    },
    {
      name: "a record whose level is outside the closed set",
      reason: "its record names no adapter to start",
      arrange: (root) => setRecord(root, `---\nby: grugops-qe-e2e\nlevel: staff\nat: 2026-12-18T08:00:00.000Z\n${DEAD_LINES}task: t\n---\n`),
    },
  ];

  for (const c of cases) {
    it(`${c.name}: not-adopted (${c.reason}), and the queue is byte for byte as it was`, () => {
      const root = deadClaim("claim-adopt-refuse-");
      c.arrange(root);
      const before = treeDigest(root);
      expect(mod.adoptClaim(root, "t", ADOPTER, ADOPT_CONTEXT)).toEqual({ kind: "not-adopted", reason: c.reason });
      expect(treeDigest(root)).toEqual(before);
    });
  }

  it("no reason names a host id, a hostname or a process id (D-09, T-49-48)", () => {
    expect(Object.values(mod.ADOPT_REASONS)).toHaveLength(7);
    for (const reason of Object.values(mod.ADOPT_REASONS)) expect(reason).not.toMatch(/[0-9]/);
  });

  it("an unsafe task name throws before anything is read", () => {
    const root = makeQueueRoot("claim-adopt-unsafe-");
    for (const task of ["..", "a/b", "", "a b"]) expect(() => mod.adoptClaim(root, task, ADOPTER, ADOPT_CONTEXT), task).toThrow();
  });

  it("a claim directory removed under the lock (a done or a release) is `there is no claim`, and nothing is recreated", () => {
    const root = deadClaim("claim-adopt-gone-");
    const context: import("./claim.js").SweepContext = {
      host: HERE,
      liveness: () => {
        rmSync(join(root, "claimed", "t"), { recursive: true, force: true });
        return "gone";
      },
    };
    expect(mod.adoptClaim(root, "t", ADOPTER, context)).toEqual({ kind: "not-adopted", reason: "there is no claim" });
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
  });

  it("a throw inside the adoption leaves the lock, and every sweep then lists the claim as unknown, at any age", () => {
    const root = deadClaim("claim-adopt-throw-");
    const context: import("./claim.js").SweepContext = {
      host: HERE,
      liveness: () => {
        throw new Error("the session died here");
      },
    };
    expect(() => mod.adoptClaim(root, "t", ADOPTER, context)).toThrow("the session died here");
    expect(lstatSync(join(root, "claimed", "t", mod.ADOPT_LOCK_NAME)).isDirectory()).toBe(true);
    const unknown: string[] = [];
    const before = treeDigest(root);
    expect(mod.sweepStale(root, 1, GONE, Date.now() + HOUR, { unknown })).toEqual([]);
    expect(unknown).toEqual(["t"]);
    expect(treeDigest(root)).toEqual(before);
    // A named human's release still works on it.
    expect(mod.releaseClaim(root, "t")).toEqual({ kind: "released" });
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
    expect(existsSync(join(root, "pending", "t.md"))).toBe(true);
  });

  it("adjacency: adopting one of two dead claims changes neither the record nor the subtask of the other", () => {
    const root = makeQueueRoot("claim-adopt-adjacent-", ["a", "b"]);
    for (const task of ["a", "b"]) expect(mod.claimPending(root, task, "grugops-qe-e2e", undefined, DEAD_ORIGIN).kind).toBe("claimed");
    const before = treeDigest(join(root, "claimed", "b"));
    expect(mod.adoptClaim(root, "a", ADOPTER, ADOPT_CONTEXT).kind).toBe("adopted");
    expect(treeDigest(join(root, "claimed", "b"))).toEqual(before);
    const lists = { dead: [] as string[], live: [] as string[] };
    mod.sweepStale(root, HOUR, ADOPT_CONTEXT, Date.now(), lists);
    expect(lists).toEqual({ dead: ["b"], live: ["a"] });
  });
});

describe("claim.js — sweepStale takes the adoption lock before it moves anything (plan 49-11, CR-02, T-49-46)", () => {
  it("a claim directory holding the lock is unknown at any age, and nothing in it moves", () => {
    const root = deadClaim("claim-sweep-locked-");
    mkdirSync(join(root, "claimed", "t", mod.ADOPT_LOCK_NAME));
    const before = treeDigest(root);
    for (const now of [Date.now(), Date.now() + 10 * HOUR]) {
      const lists = { dead: [] as string[], unknown: [] as string[] };
      expect(mod.sweepStale(root, HOUR, GONE, now, lists)).toEqual([]);
      expect(lists).toEqual({ dead: [], unknown: ["t"] });
    }
    expect(treeDigest(root)).toEqual(before);
  });

  it("the record is read again under the lock: a claim adopted since the first read is left, and the lock goes", () => {
    const root = deadClaim("claim-sweep-reread-");
    let calls = 0;
    // The first read sees the dead taker; by the second, under the lock, another session has adopted it.
    const context: import("./claim.js").SweepContext = { host: HERE, liveness: () => (calls++ === 0 ? "gone" : "alive") };
    const before = treeDigest(root);
    const lists = { dead: [] as string[], live: [] as string[], unknown: [] as string[] };
    expect(mod.sweepStale(root, HOUR, context, Date.now() + 10 * HOUR, lists)).toEqual([]);
    expect(calls).toBe(2);
    expect(lists).toEqual({ dead: [], live: ["t"], unknown: [] });
    expect(treeDigest(root)).toEqual(before);
  });

  it("a record adopted since the first read and dead again is judged by its new at: inside the TTL it is dead and stays", () => {
    const root = deadClaim("claim-sweep-reread-at-");
    setRecord(root, `---\nby: grugops-qe-e2e\nat: 2000-01-01T00:00:00.000Z\n${DEAD_LINES}task: t\n---\n`);
    let calls = 0;
    const context: import("./claim.js").SweepContext = {
      host: HERE,
      liveness: () => {
        // Between the first read and the second, a session adopts the claim now and dies.
        if (calls++ === 0) setRecord(root, `---\nby: grugops-qe-e2e\nat: ${new Date().toISOString()}\n${DEAD_LINES}task: t\n---\n`);
        return "gone";
      },
    };
    const lists = { dead: [] as string[] };
    expect(mod.sweepStale(root, HOUR, context, Date.now(), lists)).toEqual([]);
    expect(lists).toEqual({ dead: ["t"] });
    expect(readdirSync(join(root, "claimed", "t")).sort()).toEqual(["claim.md", "t.md"]);
  });

  it("a kept claim (a newer pending file) leaves no lock behind", () => {
    const root = deadClaim("claim-sweep-kept-");
    writeFileSync(join(root, "pending", "t.md"), "# a newer copy\n");
    const lists = { kept: [] as string[] };
    expect(mod.sweepStale(root, HOUR, GONE, Date.now() + 10 * HOUR, lists)).toEqual([]);
    expect(lists).toEqual({ kept: ["t"] });
    expect(readdirSync(join(root, "claimed", "t")).sort()).toEqual(["claim.md", "t.md"]);
  });

  it("a reclaim removes the whole claim directory, the lock with it", () => {
    const root = deadClaim("claim-sweep-reclaim-");
    expect(mod.sweepStale(root, HOUR, GONE, Date.now() + 10 * HOUR)).toEqual(["t"]);
    expect(readdirSync(join(root, "claimed"))).toEqual([]);
    expect(readFileSync(join(root, "pending", "t.md"), "utf8")).toContain("# subtask t");
  });

  it("the release of a finished claim in sweepQueue takes no lock: a leftover lock never stops it", () => {
    const root = deadClaim("claim-sweep-done-locked-");
    mkdirSync(join(root, "claimed", "t", mod.ADOPT_LOCK_NAME));
    writeFileSync(join(root, "done", "t.md"), "# finished\n");
    rmSync(join(root, "claimed", "t", "t.md"));
    expect(mod.sweepQueue(root, HOUR, GONE)).toEqual(swept({ released: ["t"] }));
    expect(existsSync(join(root, "claimed", "t"))).toBe(false);
  });
});
