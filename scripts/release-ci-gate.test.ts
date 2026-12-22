// release-ci-gate.test.ts — the cases of the release gate that reads CI's result on the tagged commit
// (phase 46, plan 46-13; INST-07, review WR-03, D-04).
//
// Two groups. The verdict table drives the pure ciGateVerdict over hand-built observations: which
// observations count (this commit, event push, the `test (ubuntu-latest)` and `test (windows-latest)`
// jobs) and how their states combine into pass, wait or fail. The polling cases drive runCiGate with
// a fake fetch, a fake sleep and a fake clock, so no case touches the network or waits in real time.
//
// Since Phase 50 (D-01, WIN-02) both test legs are required: a case that once passed beside a red,
// running or missing Windows leg now expects the fail or wait that leg gives, and the job-state cases
// run once per required job.
//
// The pure functions are imported from the module the build emits next to this file. The live read
// of the real GitHub API is not a unit test: it is recorded in the plan's SUMMARY.
//
// Clear professional voice: this is a release gate.

import { describe, expect, it } from "vitest";
import {
  CI_WORKFLOW_FILE,
  DEFAULT_TIMEOUT_MINUTES,
  MAX_TIMEOUT_MINUTES,
  POLL_SECONDS,
  RED_CI_NEXT_STEP,
  REQUIRED_CI_JOBS,
  RERUN_NEXT_STEP,
  ciGateVerdict,
  runCiGate,
  type CiGateDeps,
  type CiJobObservation,
  type CiRunSeen,
} from "./release-ci-gate.js";

const SHA = "a9de9a47f1cc549653e8ee9807d1e23078415164";
const OTHER_SHA = "0123456789abcdef0123456789abcdef01234567";
const TOKEN = "ghs_FAKEtokenVALUEthatMUSTneverBEprinted123";
/** The tag of the release run, as GitHub sets GITHUB_REF_NAME for a tag push (review WR-07). */
const TAG = "v3.1.0-rc.1";

/** The two required job names, written out so the cases do not depend on the list they check. */
const UBUNTU = "test (ubuntu-latest)";
const WINDOWS = "test (windows-latest)";
const JOBS = [UBUNTU, WINDOWS] as const;
/** The other required job of a pair. */
const otherOf = (job: string): string => (job === UBUNTU ? WINDOWS : UBUNTU);

function obs(over: Partial<CiJobObservation> = {}): CiJobObservation {
  return {
    runId: 101,
    event: "push",
    headSha: SHA,
    jobName: UBUNTU,
    status: "completed",
    conclusion: "success",
    ...over,
  };
}

/** Both test legs of one run with the same fields: by default both completed with success. */
const legs = (over: Partial<CiJobObservation> = {}): CiJobObservation[] => [obs(over), obs({ ...over, jobName: WINDOWS })];

/** `job` with `over` and the other leg of the same run green. */
const withLeg = (job: string, over: Partial<CiJobObservation> = {}): CiJobObservation[] => [
  obs({ runId: over.runId ?? 101, jobName: otherOf(job) }),
  obs({ ...over, jobName: job }),
];

describe("the constants the release workflow and CONTRIBUTING.md rely on", () => {
  it("names ci.yml, both test jobs, a 30-second poll, a 250-minute default wait and a 260-minute maximum (D-01, D-02)", () => {
    expect(CI_WORKFLOW_FILE).toBe("ci.yml");
    expect([...REQUIRED_CI_JOBS]).toEqual(["test (ubuntu-latest)", "test (windows-latest)"]);
    expect(POLL_SECONDS).toBe(30);
    expect(DEFAULT_TIMEOUT_MINUTES).toBe(250);
    expect(MAX_TIMEOUT_MINUTES).toBe(260);
  });

  it("exports two one-line next steps that CONTRIBUTING.md can quote in a fenced block", () => {
    for (const line of [RED_CI_NEXT_STEP, RERUN_NEXT_STEP]) {
      expect(typeof line).toBe("string");
      expect(line.startsWith("next step:")).toBe(true);
      expect(line).not.toContain("\n");
      expect(line).not.toContain("`");
      expect(line).not.toContain('"');
    }
    expect(RED_CI_NEXT_STEP).not.toBe(RERUN_NEXT_STEP);
    expect(RED_CI_NEXT_STEP).toContain("next version");
    // The re-run is scoped to ci-passed alone, only when it is the only failed job (review WR-09),
    // and names the cancelled case (review WR-08).
    for (const fragment of ["ci-passed", "only failed job", "cancelled", "next version"]) expect(RERUN_NEXT_STEP).toContain(fragment);
    // A remedy that can work for each conclusion it covers (review IN-18).
    for (const fragment of ["re-run that ci run first", "approve that ci run first", "a re-run will not change it", "a skipped job or run"]) {
      expect(RERUN_NEXT_STEP).toContain(fragment);
    }
    expect(RERUN_NEXT_STEP).not.toContain("failed jobs");
    // The FAIL line can name a skipped run as well as a skipped job (review IN-24).
    expect(RERUN_NEXT_STEP).not.toContain("a skipped job, a re-run");
  });
});

/**
 * The verdict over `observations`, with `runs` as the listed runs. When `runs` is omitted it holds one
 * run per distinct runId of the observations, with their event and headSha and head_branch TAG. The
 * old table exercises the job-state rules with every run counted as a tag-push run; the WR-07 cases
 * below pass explicit runs. A default run has status in_progress and no conclusion: the run-level
 * state matters only for a run with no counted job (review WR-10), and the explicit-runs cases cover it.
 */
function verdictOf(observations: readonly CiJobObservation[], runs?: readonly CiRunSeen[]): ReturnType<typeof ciGateVerdict> {
  const listed =
    runs ??
    [
      ...new Map(
        observations.map((o) => [
          o.runId,
          { id: o.runId, event: o.event, headSha: o.headSha, headBranch: TAG, status: "in_progress", conclusion: null },
        ]),
      ).values(),
    ];
  return ciGateVerdict(SHA, TAG, listed, observations);
}

/** The neutral words of a re-run fail reason (review IN-18). */
const NOT_RED_BY_RULE = "not red CI by the gate's rule";

/** A jobless-run item asks to check ci.yml's job name, which may no longer match (review WR-11). */
const HINT = "check that ci.yml still names it";

/** The hint is given only for a jobless run that listed other jobs (review IN-26). */
const LISTED_HINT = `it listed other jobs; ${HINT}`;

const run = (id: number, headBranch: string | null, over: Partial<CiRunSeen> = {}): CiRunSeen => ({
  id,
  event: "push",
  headSha: SHA,
  headBranch,
  status: "in_progress",
  conclusion: null,
  ...over,
});

/** A run that has completed with `conclusion` (review WR-10). */
const done = (conclusion: string | null): Partial<CiRunSeen> => ({ status: "completed", conclusion });

describe("ciGateVerdict: which observations count and how they combine", () => {
  it("waits when there are no observations", () => {
    expect(verdictOf([]).verdict).toBe("wait");
  });

  for (const job of JOBS) {
    it(`waits while ${job} is in progress next to a green other leg, naming ${job}`, () => {
      const v = verdictOf(withLeg(job, { status: "in_progress", conclusion: null }));
      expect(v.verdict).toBe("wait");
      expect(v.reason).toContain(job);
    });

    it(`waits while ${job} is queued next to a green other leg, naming ${job}`, () => {
      const v = verdictOf(withLeg(job, { status: "queued", conclusion: null }));
      expect(v.verdict).toBe("wait");
      expect(v.reason).toContain(job);
    });
  }

  it("passes only when both required jobs completed with success, naming the run and both jobs (D-01)", () => {
    const v = verdictOf(legs());
    expect(v.verdict).toBe("pass");
    expect(v.reason).toContain("101");
    for (const job of JOBS) expect(v.reason).toContain(job);
  });

  it("a green ubuntu job alone in a run still going does not pass: the run has no windows job yet (D-01)", () => {
    const v = verdictOf([obs()]);
    expect(v.verdict).toBe("wait");
    expect(v.reason).toContain(WINDOWS);
  });

  it("waits when one run succeeded and another is still in progress, naming both runs (review WR-05)", () => {
    const v = verdictOf([...legs({ runId: 1 }), ...legs({ runId: 2, status: "in_progress", conclusion: null })]);
    expect(v.verdict).toBe("wait");
    expect(v.reason).toContain("run 1");
    expect(v.reason).toContain("run 2");
    expect(v.reason).toContain("succeeded");
  });

  it("waits when one run succeeded and another is still queued", () => {
    const v = verdictOf([...legs({ runId: 1 }), ...legs({ runId: 2, status: "queued", conclusion: null })]);
    expect(v.verdict).toBe("wait");
    expect(v.reason).toContain("run 2");
  });

  it("passes when two runs both completed with success, naming both run ids", () => {
    const v = verdictOf([...legs({ runId: 31 }), ...legs({ runId: 32 })]);
    expect(v.verdict).toBe("pass");
    expect(v.reason).toContain("31");
    expect(v.reason).toContain("32");
  });

  it("fails at once on one success, one in progress and one failure, naming the failing run", () => {
    const v = verdictOf([
      ...legs({ runId: 1 }),
      ...legs({ runId: 2, status: "in_progress", conclusion: null }),
      ...legs({ runId: 3, conclusion: "failure" }),
    ]);
    expect(v.verdict).toBe("fail");
    expect(v.reason).toContain("run 3");
    expect(v.reason).toContain("failure");
  });

  it("waits on an ubuntu success next to a windows job in progress or queued, naming test (windows-latest) (D-01)", () => {
    for (const status of ["in_progress", "queued"]) {
      const v = verdictOf([obs({ runId: 1 }), obs({ runId: 1, jobName: WINDOWS, status, conclusion: null })]);
      expect(v.verdict).toBe("wait");
      expect(v.reason).toContain(WINDOWS);
      expect(v.reason).toContain("run 1");
    }
  });

  it("fails when one run succeeded and another completed with failure, naming the failing run and conclusion", () => {
    const v = verdictOf([...legs({ runId: 1 }), ...withLeg(UBUNTU, { runId: 2, conclusion: "failure" })]);
    expect(v.verdict).toBe("fail");
    expect(v.reason).toContain("2");
    expect(v.reason).toContain("failure");
  });

  // Red CI is exactly failure, timed_out and a completed job with no conclusion (review WR-08). Every
  // other non-success conclusion fails with the re-run remedy, including a value outside today's list.
  // A job never reports startup_failure, so that row stands for a value outside the job list; a run
  // that completed startup_failure without the job is red (the WR-10 cases below).
  const remedies: Array<[string, "red" | "rerun"]> = [
    ["failure", "red"],
    ["timed_out", "red"],
    ["cancelled", "rerun"],
    ["skipped", "rerun"],
    ["stale", "rerun"],
    ["action_required", "rerun"],
    ["neutral", "rerun"],
    ["startup_failure", "rerun"],
  ];
  for (const job of JOBS) {
    for (const [conclusion, remedy] of remedies) {
      it(`fails with remedy ${remedy} when ${job} completed with ${conclusion} next to a green other leg, naming ${job}`, () => {
        const v = verdictOf(withLeg(job, { runId: 7, conclusion }));
        expect(v).toMatchObject({ verdict: "fail", remedy });
        expect(v.reason).toContain(conclusion);
        expect(v.reason).toContain("7");
        expect(v.reason).toContain(job);
        // The re-run reason is neutral: not red CI by the gate's rule (review IN-18).
        expect(v.reason.includes(NOT_RED_BY_RULE)).toBe(remedy === "rerun");
        // A counted job exists, so its name matched: no ci.yml hint (review WR-11).
        expect(v.reason).not.toContain(HINT);
      });
    }

    it(`fails when ${job} completed with no conclusion at all`, () => {
      expect(verdictOf(withLeg(job, { conclusion: null })).verdict).toBe("fail");
    });

    it(`${job} completed with no conclusion is red CI`, () => {
      expect(verdictOf(withLeg(job, { conclusion: null }))).toMatchObject({ verdict: "fail", remedy: "red" });
    });
  }

  it("red wins: run 1 cancelled and run 2 failure gives remedy red, naming both", () => {
    const v = verdictOf([...legs({ runId: 1, conclusion: "cancelled" }), ...legs({ runId: 2, conclusion: "failure" })]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "red" });
    expect(v.reason).toContain("run 1");
    expect(v.reason).toContain("run 2");
  });

  it("red wins across the two jobs: an ubuntu job cancelled in run 1 and a windows failure in run 2 give remedy red, naming both jobs", () => {
    const v = verdictOf([...withLeg(UBUNTU, { runId: 1, conclusion: "cancelled" }), ...withLeg(WINDOWS, { runId: 2, conclusion: "failure" })]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "red" });
    expect(v.reason).toContain(UBUNTU);
    expect(v.reason).toContain(WINDOWS);
    expect(v.reason).toContain("run 1");
    expect(v.reason).toContain("run 2");
  });

  it("a cancelled job fails at once with remedy rerun, even next to a job still running", () => {
    const v = verdictOf([...legs({ runId: 1, conclusion: "cancelled" }), ...legs({ runId: 2, status: "in_progress", conclusion: null })]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "rerun" });
  });

  it("pass and wait verdicts carry no remedy", () => {
    const pass = verdictOf(legs());
    expect(pass.verdict).toBe("pass");
    expect("remedy" in pass).toBe(false);
    const wait = verdictOf(legs({ status: "in_progress", conclusion: null }));
    expect(wait.verdict).toBe("wait");
    expect("remedy" in wait).toBe(false);
  });

  it("ignores a failure on a different commit (waits when nothing else counts)", () => {
    expect(verdictOf([obs({ headSha: OTHER_SHA, conclusion: "failure" })]).verdict).toBe("wait");
  });

  it("ignores a success on a different commit (waits when nothing else counts)", () => {
    expect(verdictOf([obs({ headSha: OTHER_SHA })]).verdict).toBe("wait");
  });

  it("ignores a pull_request run", () => {
    expect(verdictOf([obs({ event: "pull_request" })]).verdict).toBe("wait");
    expect(verdictOf([obs({ event: "pull_request", conclusion: "failure" })]).verdict).toBe("wait");
  });

  // The windows leg is required since Phase 50 (D-01, WIN-02). Red CI is the same rule as for the
  // ubuntu job: failure and timed_out are red, cancelled takes the re-run step.
  const windowsRemedies: Array<[string, "red" | "rerun"]> = [
    ["failure", "red"],
    ["timed_out", "red"],
    ["cancelled", "rerun"],
  ];
  for (const [conclusion, remedy] of windowsRemedies) {
    it(`fails with remedy ${remedy} on an ubuntu success next to a windows job that concluded ${conclusion}, naming test (windows-latest) and its run (D-01)`, () => {
      const v = verdictOf([obs({ runId: 21, jobName: WINDOWS, conclusion }), obs({ runId: 21 })]);
      expect(v).toMatchObject({ verdict: "fail", remedy });
      expect(v.reason).toContain(WINDOWS);
      expect(v.reason).toContain("run 21");
      expect(v.reason).toContain(conclusion);
    });
  }

  it("fails on a windows success next to an ubuntu failure, naming test (ubuntu-latest)", () => {
    const v = verdictOf([obs({ runId: 21, jobName: WINDOWS }), obs({ runId: 21, conclusion: "failure" })]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "red" });
    expect(v.reason).toContain(UBUNTU);
  });

  it("waits when only the windows leg has completed and the run is still going, naming the missing ubuntu job", () => {
    const v = verdictOf([obs({ jobName: WINDOWS })]);
    expect(v.verdict).toBe("wait");
    expect(v.reason).toContain(UBUNTU);
  });

  it("fails when a completed run lists test (ubuntu-latest) but no test (windows-latest), naming the missing job (D-01)", () => {
    for (const conclusion of ["success", "failure"]) {
      const v = verdictOf([obs({ runId: 11 })], [run(11, TAG, done(conclusion))]);
      expect(v.verdict).toBe("fail");
      expect(v.reason).toContain(`run 11 completed ${conclusion} without a ${WINDOWS} job`);
      expect(v.reason).toContain(LISTED_HINT);
    }
  });

  // ── the tag-push check (review WR-07) ─────────────────────────────────────────────────────────

  it("waits on a green main-push run alone, naming the tag", () => {
    const v = verdictOf(legs({ runId: 11 }), [run(11, "main")]);
    expect(v.verdict).toBe("wait");
    expect(v.reason).toContain(TAG);
  });

  it("waits on a green tag-push run next to a listed run with no test jobs, naming that run", () => {
    const v = verdictOf(legs({ runId: 11 }), [run(11, TAG), run(12, "main")]);
    expect(v.verdict).toBe("wait");
    expect(v.reason).toContain("run 12");
  });

  it("passes when the main-push and tag-push runs both succeeded, naming 11, 12 and the tag", () => {
    const v = verdictOf([...legs({ runId: 11 }), ...legs({ runId: 12 })], [run(11, "main"), run(12, TAG)]);
    expect(v.verdict).toBe("pass");
    expect(v.reason).toContain("11");
    expect(v.reason).toContain("12");
    expect(v.reason).toContain(TAG);
  });

  it("a tag-push run whose windows job is still running holds the gate next to a green main-push run (D-01)", () => {
    const v = verdictOf(
      [...legs({ runId: 11 }), obs({ runId: 12 }), obs({ runId: 12, jobName: WINDOWS, status: "in_progress", conclusion: null })],
      [run(11, "main"), run(12, TAG)],
    );
    expect(v.verdict).toBe("wait");
    expect(v.reason).toContain(WINDOWS);
    expect(v.reason).toContain("run 12");
  });

  it("a tag run on another commit, or a tag run of a pull_request event, does not satisfy the tag check", () => {
    const otherSha = verdictOf(
      [...legs({ runId: 11 }), ...legs({ runId: 12, headSha: OTHER_SHA })],
      [run(11, "main"), run(12, TAG, { headSha: OTHER_SHA })],
    );
    expect(otherSha.verdict).toBe("wait");
    expect(otherSha.reason).toContain(TAG);
    const pr = verdictOf(
      [...legs({ runId: 11 }), ...legs({ runId: 12, event: "pull_request" })],
      [run(11, "main"), run(12, TAG, { event: "pull_request" })],
    );
    expect(pr.verdict).toBe("wait");
    expect(pr.reason).toContain(TAG);
  });

  it("fails at once on a red main-push run, before the tag-push run is listed", () => {
    const v = verdictOf([obs({ runId: 11, conclusion: "failure" })], [run(11, "main")]);
    expect(v.verdict).toBe("fail");
    expect(v.reason).toContain("run 11");
  });

  // ── a listed run that completed without the test jobs (review WR-10) ─────────────────────────
  // Run 11 is the green tag-push run; run 12 is a main-push run with no counted job.
  // Run 12 listed no jobs, so it started none and its job names say nothing about ci.yml: its
  // item carries no ci.yml hint (review IN-26).

  it("V1: a run that completed startup_failure without the test jobs fails at once with remedy red, naming it", () => {
    const v = verdictOf(legs({ runId: 11 }), [run(11, TAG), run(12, "main", done("startup_failure"))]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "red" });
    expect(v.reason).toContain("run 12");
    expect(v.reason).toContain("startup_failure");
    expect(v.reason).toContain("without");
    expect(v.reason).not.toContain(HINT);
  });

  it("V2: a run that completed cancelled without the test jobs fails at once with remedy rerun, naming it", () => {
    const v = verdictOf(legs({ runId: 11 }), [run(11, TAG), run(12, "main", done("cancelled"))]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "rerun" });
    expect(v.reason).toContain("run 12");
    expect(v.reason).toContain("cancelled");
    expect(v.reason).not.toContain(HINT);
  });

  it("V3: a run that completed with no conclusion without the test jobs fails at once with remedy red", () => {
    const v = verdictOf(legs({ runId: 11 }), [run(11, TAG), run(12, "main", done(null))]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "red" });
    expect(v.reason).toContain("run 12");
    expect(v.reason).toContain("with no conclusion");
    expect(v.reason).not.toContain(HINT);
  });

  // V4: the run-level remedies. A completed run with no counted job is red for failure,
  // startup_failure or no conclusion, and takes the re-run step for any other conclusion.
  const runRemedies: Array<[string | null, "red" | "rerun"]> = [
    ["failure", "red"],
    ["startup_failure", "red"],
    [null, "red"],
    ["cancelled", "rerun"],
    ["skipped", "rerun"],
    ["stale", "rerun"],
    ["action_required", "rerun"],
    ["neutral", "rerun"],
    ["timed_out", "rerun"],
    ["success", "rerun"],
  ];
  for (const [conclusion, remedy] of runRemedies) {
    it(`V4: a run that completed ${conclusion ?? "with no conclusion"} without the test jobs fails with remedy ${remedy}`, () => {
      const v = verdictOf(legs({ runId: 11 }), [run(11, TAG), run(12, "main", done(conclusion))]);
      expect(v).toMatchObject({ verdict: "fail", remedy });
      expect(v.reason).toContain("run 12");
      expect(v.reason).toContain(conclusion ?? "with no conclusion");
      expect(v.reason.includes(NOT_RED_BY_RULE)).toBe(remedy === "rerun");
      expect(v.reason).not.toContain(HINT);
    });
  }

  it("V5: a run with no test jobs that is in progress, queued or reports no status keeps the wait, naming it", () => {
    for (const status of ["in_progress", "queued", null]) {
      const v = verdictOf(legs({ runId: 11 }), [run(11, TAG), run(12, "main", { status, conclusion: null })]);
      expect(v.verdict).toBe("wait");
      expect(v.reason).toContain("run 12");
    }
  });

  it("V6: a run that completed startup_failure fails at once with remedy red before the tag-push run is listed", () => {
    const v = verdictOf([], [run(12, "main", done("startup_failure"))]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "red" });
    expect(v.reason).toContain("run 12");
  });

  it("V7: red wins across jobs and runs: a cancelled job next to a startup_failure run gives remedy red, naming both", () => {
    const v = verdictOf(legs({ runId: 11, conclusion: "cancelled" }), [run(11, TAG), run(12, "main", done("startup_failure"))]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "red" });
    expect(v.reason).toContain("run 11");
    expect(v.reason).toContain("run 12");
  });

  it("V8: a completed run with no job on another commit, or of a pull_request event, is ignored", () => {
    const otherSha = verdictOf(legs({ runId: 11 }), [run(11, TAG), run(12, "main", { ...done("startup_failure"), headSha: OTHER_SHA })]);
    expect(otherSha.verdict).toBe("pass");
    const pr = verdictOf(legs({ runId: 11 }), [run(11, TAG), run(12, "main", { ...done("startup_failure"), event: "pull_request" })]);
    expect(pr.verdict).toBe("pass");
  });

  it("V9: the real rc.1 shape now fails with remedy red: each run's green ubuntu job sits beside a red windows job (D-01)", () => {
    const v = verdictOf(
      [
        obs({ runId: 11, jobName: WINDOWS, conclusion: "failure" }),
        obs({ runId: 11 }),
        obs({ runId: 12, jobName: WINDOWS, conclusion: "failure" }),
        obs({ runId: 12 }),
      ],
      [run(11, "main", done("failure")), run(12, TAG, done("failure"))],
    );
    expect(v).toMatchObject({ verdict: "fail", remedy: "red" });
    expect(v.reason).toContain(WINDOWS);
    expect(v.reason).toContain("run 11");
    expect(v.reason).toContain("run 12");
  });

  it("V9b: two runs that completed failure at the run level still pass when both test legs of each are green", () => {
    const v = verdictOf([...legs({ runId: 11 }), ...legs({ runId: 12 })], [run(11, "main", done("failure")), run(12, TAG, done("failure"))]);
    expect(v.verdict).toBe("pass");
    expect(v.reason).toContain("11");
    expect(v.reason).toContain("12");
  });

  // ── a ci.yml change that renames the ubuntu job (review WR-11) ────────────────────────────────
  // A second matrix dimension renames the job to `test (ubuntu-latest, 22)`, so no counted job
  // exists and every run completes without one. The FAIL reason names each run and asks to check
  // that ci.yml still names the job, because the tests themselves may be green.

  const renamed = (runId: number, windowsConclusion: string) => [
    obs({ runId, jobName: "test (ubuntu-latest, 22)" }),
    obs({ runId, jobName: "test (windows-latest)", conclusion: windowsConclusion }),
  ];

  it("V10: a renamed ubuntu job with runs that completed failure fails with remedy red, naming both runs and the ci.yml hint", () => {
    const v = verdictOf([...renamed(11, "failure"), ...renamed(12, "failure")], [run(11, TAG, done("failure")), run(12, "main", done("failure"))]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "red" });
    expect(v.reason).toContain("run 11");
    expect(v.reason).toContain("run 12");
    expect(v.reason).toContain(HINT);
    expect(v.reason).toContain(LISTED_HINT);
  });

  it("V11: a renamed ubuntu job with runs that completed success fails with remedy rerun and the ci.yml hint", () => {
    const v = verdictOf([...renamed(11, "success"), ...renamed(12, "success")], [run(11, TAG, done("success")), run(12, "main", done("success"))]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "rerun" });
    expect(v.reason).toContain(HINT);
    expect(v.reason).toContain(LISTED_HINT);
    expect(v.reason).toContain(NOT_RED_BY_RULE);
  });

  it("V12: in a mixed pair only the run that listed other jobs gets the ci.yml hint (review IN-26)", () => {
    const v = verdictOf(renamed(11, "failure"), [run(11, TAG, done("failure")), run(12, "main", done("startup_failure"))]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "red" });
    // The hint holds a semicolon, the character that joins items, so the full item texts are checked.
    expect(v.reason).toContain("run 11 completed failure without a test (ubuntu-latest) job (it listed other jobs; check that ci.yml still names it)");
    expect(v.reason).toContain("run 12 completed startup_failure without a test (ubuntu-latest) job");
    expect(v.reason.split(HINT).length - 1).toBe(1);
  });

  it("V13: a renamed windows job with runs that completed success fails with remedy rerun, naming test (windows-latest) and the ci.yml hint (D-01)", () => {
    const renamedWindows = (runId: number) => [obs({ runId }), obs({ runId, jobName: "test (windows-latest, 22)" })];
    const v = verdictOf([...renamedWindows(11), ...renamedWindows(12)], [run(11, TAG, done("success")), run(12, "main", done("success"))]);
    expect(v).toMatchObject({ verdict: "fail", remedy: "rerun" });
    expect(v.reason).toContain(`run 11 completed success without a ${WINDOWS} job (${LISTED_HINT})`);
    expect(v.reason).toContain(`run 12 completed success without a ${WINDOWS} job (${LISTED_HINT})`);
    expect(v.reason).not.toContain(`without a ${UBUNTU} job`);
  });
});

// ── the polling loop ──────────────────────────────────────────────────────────────────────────────

/** A scripted reply. `headers` uses lower-case names, as fetch's Headers.get does. */
type Reply = { status: number; body?: unknown; headers?: Record<string, string> } | "network-error";

/**
 * The runs list and jobs list bodies the GitHub Actions API returns, reduced to the fields read.
 * `branches` maps a run id to its head_branch (a string, null, or a wrong type for the refusal
 * case); a run whose id is absent gets TAG, the head_branch of the tag-push run (review WR-07).
 * `states` maps a run id to its run-level status and conclusion (any type, for the refusal cases); a
 * run gets status in_progress and conclusion null when its id is absent or a field is unset (review WR-10).
 */
function runsBody(
  ids: number[],
  sha = SHA,
  branches: Record<number, unknown> = {},
  states: Record<number, { status?: unknown; conclusion?: unknown }> = {},
): unknown {
  return {
    total_count: ids.length,
    workflow_runs: ids.map((id) => {
      const s = states[id] ?? {};
      return {
        id,
        event: "push",
        head_sha: sha,
        head_branch: id in branches ? branches[id] : TAG,
        status: "status" in s ? s.status : "in_progress",
        conclusion: "conclusion" in s ? s.conclusion : null,
      };
    }),
  };
}
function jobsBody(jobs: Array<{ name: string; status: string; conclusion: string | null }>): unknown {
  return { total_count: jobs.length, jobs };
}
const ubuntu = (status: string, conclusion: string | null) => ({ name: UBUNTU, status, conclusion });
const windows = (status: string, conclusion: string | null) => ({ name: WINDOWS, status, conclusion });
/** Both test legs of a run, completed with success. */
const green = () => [windows("completed", "success"), ubuntu("completed", "success")];

interface Harness {
  deps: CiGateDeps;
  urls: string[];
  tokens: string[];
  sleeps: number[];
  logs: string[];
}

/**
 * A fake world. `polls[i]` answers the i-th poll: `runs` answers the runs-list request and `jobs[id]`
 * answers each run's jobs request. The last entry repeats once the script runs out. The clock moves
 * only when the gate sleeps.
 */
function harness(
  polls: Array<{ runs: Reply; jobs?: Record<number, Reply> }>,
  env: Record<string, string | undefined> = {},
): Harness {
  const h: Harness = { deps: undefined as unknown as CiGateDeps, urls: [], tokens: [], sleeps: [], logs: [] };
  let clock = 1_000_000;
  let poll = -1;
  h.deps = {
    env: {
      GITHUB_SHA: SHA,
      GITHUB_REPOSITORY: "abitwise/grugops",
      GH_TOKEN: TOKEN,
      GITHUB_REF_NAME: TAG,
      ...env,
    },
    fetchJson: async (url: string, token: string) => {
      h.urls.push(url);
      h.tokens.push(token);
      let reply: Reply | undefined;
      if (url.includes(`/actions/workflows/${CI_WORKFLOW_FILE}/runs?`)) {
        poll += 1;
        reply = polls[Math.min(poll, polls.length - 1)].runs;
      } else {
        const m = /\/actions\/runs\/(\d+)\/jobs\?/.exec(url);
        if (m === null) throw new Error(`unexpected url ${url}`);
        reply = polls[Math.min(poll, polls.length - 1)].jobs?.[Number(m[1])];
      }
      if (reply === undefined) throw new Error(`no scripted reply for ${url}`);
      if (reply === "network-error") throw new Error("getaddrinfo ENOTFOUND api.github.com");
      const hdr = reply.headers ?? {};
      return {
        status: reply.status,
        body: reply.body,
        headers: {
          retryAfter: hdr["retry-after"] ?? null,
          rateLimitRemaining: hdr["x-ratelimit-remaining"] ?? null,
          rateLimitReset: hdr["x-ratelimit-reset"] ?? null,
        },
      };
    },
    sleep: async (ms: number) => {
      h.sleeps.push(ms);
      clock += ms;
    },
    now: () => clock,
    log: (line: string) => {
      h.logs.push(line);
    },
  };
  return h;
}

const waitPoll = {
  runs: { status: 200, body: runsBody([11]) },
  jobs: { 11: { status: 200, body: jobsBody([windows("in_progress", null), ubuntu("in_progress", null)]) } },
};
const passPoll = {
  runs: { status: 200, body: runsBody([11]) },
  jobs: { 11: { status: 200, body: jobsBody(green()) } },
};

describe("runCiGate: the polling loop", () => {
  it("wait, wait, pass returns 0 after exactly two sleeps of 30 seconds", async () => {
    const h = harness([waitPoll, waitPoll, passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([30_000, 30_000]);
    expect(h.logs.some((line) => line.startsWith("PASS"))).toBe(true);
  });

  // The WR-05 reproduction: the main-push run (11) is green before the tag-push run (12) on the same
  // commit finishes. Before the strict rule the gate passed on poll 1 and never read run 12. Run 11's
  // head_branch is main and run 12's is the tag, the real order of the 2026-11-30 read: the main
  // push first, the tag push second.
  const MAIN_THEN_TAG = { 11: "main" };
  const twoRunsPoll1 = {
    runs: { status: 200, body: runsBody([11, 12], SHA, MAIN_THEN_TAG) },
    jobs: {
      11: { status: 200, body: jobsBody(green()) },
      12: { status: 200, body: jobsBody([ubuntu("in_progress", null)]) },
    },
  };

  it("two runs: run 11 green, run 12 still running, then run 12 red, returns 1 after one sleep (review WR-05)", async () => {
    const h = harness([
      twoRunsPoll1,
      {
        runs: { status: 200, body: runsBody([11, 12], SHA, MAIN_THEN_TAG) },
        jobs: {
          11: { status: 200, body: jobsBody(green()) },
          12: { status: 200, body: jobsBody([ubuntu("completed", "failure")]) },
        },
      },
    ]);
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([30_000]);
    expect(h.logs.some((line) => line.startsWith("FAIL ci-passed:") && line.includes("run 12") && line.includes("failure"))).toBe(true);
  });

  it("two runs: run 11 green, run 12 still running, then both green, returns 0 after one sleep naming both", async () => {
    const h = harness([
      twoRunsPoll1,
      {
        runs: { status: 200, body: runsBody([11, 12], SHA, MAIN_THEN_TAG) },
        jobs: {
          11: { status: 200, body: jobsBody(green()) },
          12: { status: 200, body: jobsBody(green()) },
        },
      },
    ]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([30_000]);
    const pass = h.logs.find((line) => line.startsWith("PASS ci-passed:"));
    expect(pass).toBeDefined();
    expect(pass).toContain("run 11");
    expect(pass).toContain("12");
  });

  it("asks for ci.yml push runs of this commit, then each run's latest-attempt jobs, at the default API", async () => {
    const h = harness([passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.urls).toEqual([
      `https://api.github.com/repos/abitwise/grugops/actions/workflows/ci.yml/runs?head_sha=${SHA}&event=push&per_page=100`,
      "https://api.github.com/repos/abitwise/grugops/actions/runs/11/jobs?filter=latest&per_page=100",
    ]);
    for (const url of h.urls) expect(url.includes(TAG)).toBe(false);
  });

  // ── the tag-push check (review WR-07): the gate checks for the run, not for the timing ───────

  it("a green main-push run alone waits for the tag-push run, then passes after one sleep naming both (review WR-07)", async () => {
    const h = harness([
      {
        runs: { status: 200, body: runsBody([11], SHA, { 11: "main" }) },
        jobs: { 11: { status: 200, body: jobsBody(green()) } },
      },
      {
        runs: { status: 200, body: runsBody([11, 12], SHA, MAIN_THEN_TAG) },
        jobs: {
          11: { status: 200, body: jobsBody(green()) },
          12: { status: 200, body: jobsBody(green()) },
        },
      },
    ]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([30_000]);
    const wait = h.logs.find((line) => line.startsWith("WAIT ci-passed (poll 1)"));
    expect(wait).toBeDefined();
    expect(wait).toContain(TAG);
    const pass = h.logs.find((line) => line.startsWith("PASS ci-passed:"));
    expect(pass).toBeDefined();
    expect(pass).toContain("11");
    expect(pass).toContain("12");
  });

  it("a listed run with no jobs yet holds the gate next to a green tag-push run, then passes after one sleep (review WR-07)", async () => {
    const h = harness([
      {
        runs: { status: 200, body: runsBody([11, 12], SHA, { 12: "main" }) },
        jobs: {
          11: { status: 200, body: jobsBody(green()) },
          12: { status: 200, body: jobsBody([]) },
        },
      },
      {
        runs: { status: 200, body: runsBody([11, 12], SHA, { 12: "main" }) },
        jobs: {
          11: { status: 200, body: jobsBody(green()) },
          12: { status: 200, body: jobsBody(green()) },
        },
      },
    ]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([30_000]);
    const wait = h.logs.find((line) => line.startsWith("WAIT ci-passed (poll 1)"));
    expect(wait).toBeDefined();
    expect(wait).toContain("run 12");
  });

  it("a listed run with only a windows job in progress holds the gate, then passes after one sleep once both its legs succeeded (review WR-07, D-01)", async () => {
    const h = harness([
      {
        runs: { status: 200, body: runsBody([11, 12], SHA, { 12: "main" }) },
        jobs: {
          11: { status: 200, body: jobsBody(green()) },
          12: { status: 200, body: jobsBody([windows("in_progress", null)]) },
        },
      },
      {
        runs: { status: 200, body: runsBody([11, 12], SHA, { 12: "main" }) },
        jobs: {
          11: { status: 200, body: jobsBody(green()) },
          12: { status: 200, body: jobsBody(green()) },
        },
      },
    ]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([30_000]);
    expect(h.logs.some((line) => line.startsWith("WAIT ci-passed (poll 1)") && line.includes("run 12"))).toBe(true);
  });

  const mainOnlyPoll = {
    runs: { status: 200, body: runsBody([11], SHA, { 11: "main" }) },
    jobs: { 11: { status: 200, body: jobsBody(green()) } },
  };

  it("a tag-push run that never appears times out naming the tag, and ends with the re-run step (review WR-07)", async () => {
    const h = harness([mainOnlyPoll], { CI_GATE_TIMEOUT_MINUTES: "1" });
    expect(await runCiGate(h.deps)).toBe(1);
    const fail = h.logs.find((line) => line.startsWith("FAIL ci-passed:"));
    expect(fail).toBeDefined();
    expect(fail).toContain("timed out after 1 minutes");
    expect(fail).toContain(TAG);
    expect(h.logs[h.logs.length - 1]).toBe(RERUN_NEXT_STEP);
  });

  it("a run whose head_branch is a number is a response the gate cannot read: returns 1 at once", async () => {
    const h = harness([
      {
        runs: { status: 200, body: runsBody([11], SHA, { 11: 42 }) },
        jobs: { 11: { status: 200, body: jobsBody(green()) } },
      },
    ]);
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([]);
    expect(h.logs.some((line) => line.startsWith("FAIL ci-passed:") && line.includes("head_branch"))).toBe(true);
    expect(h.logs[h.logs.length - 1]).toBe(RERUN_NEXT_STEP);
  });

  it("a run whose head_branch is null is accepted but never satisfies the tag check alone", async () => {
    const h = harness([
      {
        runs: { status: 200, body: runsBody([11], SHA, { 11: null }) },
        jobs: { 11: { status: 200, body: jobsBody(green()) } },
      },
    ], { CI_GATE_TIMEOUT_MINUTES: "1" });
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.logs.some((line) => line.startsWith("FAIL ci-passed:") && line.includes("timed out after 1 minutes"))).toBe(true);
  });

  it("a run whose head_branch is null passes next to a green tag-push run when its own ubuntu job succeeded", async () => {
    const h = harness([
      {
        runs: { status: 200, body: runsBody([11, 12], SHA, { 11: null }) },
        jobs: {
          11: { status: 200, body: jobsBody(green()) },
          12: { status: 200, body: jobsBody(green()) },
        },
      },
    ]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([]);
  });

  // ── a listed run that completed without the ubuntu job (review WR-10) ─────────────────────────

  /** Run 11 is the green tag-push run; run 12 is a main-push run that completed `conclusion` with no jobs. */
  const joblessPoll = (conclusion: string | null) => ({
    runs: { status: 200, body: runsBody([11, 12], SHA, { 12: "main" }, { 12: { status: "completed", conclusion } }) },
    jobs: {
      11: { status: 200, body: jobsBody(green()) },
      12: { status: 200, body: jobsBody([]) },
    },
  });

  it("L1: a run that completed startup_failure without the ubuntu job returns 1 at once with the red-CI step (review WR-10)", async () => {
    const h = harness([joblessPoll("startup_failure")]);
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([]);
    expect(h.logs.some((line) => line.startsWith("FAIL ci-passed:") && line.includes("run 12") && line.includes("startup_failure"))).toBe(true);
    expect(h.logs.some((line) => line.includes(HINT))).toBe(false);
    expect(h.logs[h.logs.length - 1]).toBe(RED_CI_NEXT_STEP);
    expect(h.logs).not.toContain(RERUN_NEXT_STEP);
  });

  it("L2: a run that completed cancelled without the ubuntu job returns 1 at once with the re-run step (review WR-10)", async () => {
    const h = harness([joblessPoll("cancelled")]);
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([]);
    expect(h.logs.some((line) => line.startsWith("FAIL ci-passed:") && line.includes("run 12") && line.includes("cancelled"))).toBe(true);
    expect(h.logs.some((line) => line.includes(HINT))).toBe(false);
    expect(h.logs[h.logs.length - 1]).toBe(RERUN_NEXT_STEP);
    expect(h.logs).not.toContain(RED_CI_NEXT_STEP);
  });

  for (const field of ["status", "conclusion"]) {
    it(`L3: a run whose ${field} is a number is a response the gate cannot read: returns 1 at once`, async () => {
      const h = harness([
        {
          runs: { status: 200, body: runsBody([11], SHA, {}, { 11: { [field]: 7 } }) },
          jobs: { 11: { status: 200, body: jobsBody(green()) } },
        },
      ]);
      expect(await runCiGate(h.deps)).toBe(1);
      expect(h.sleeps).toEqual([]);
      expect(h.logs.some((line) => line.startsWith("FAIL ci-passed:") && line.includes(field))).toBe(true);
      expect(h.logs[h.logs.length - 1]).toBe(RERUN_NEXT_STEP);
    });
  }

  it("L4: a run with no status and no jobs keeps the wait, then passes after one sleep once its ubuntu job succeeded", async () => {
    const h = harness([
      {
        runs: { status: 200, body: runsBody([11, 12], SHA, { 12: "main" }, { 12: { status: null } }) },
        jobs: {
          11: { status: 200, body: jobsBody(green()) },
          12: { status: 200, body: jobsBody([]) },
        },
      },
      {
        runs: { status: 200, body: runsBody([11, 12], SHA, { 12: "main" }) },
        jobs: {
          11: { status: 200, body: jobsBody(green()) },
          12: { status: 200, body: jobsBody(green()) },
        },
      },
    ]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([30_000]);
    expect(h.logs.some((line) => line.startsWith("WAIT ci-passed (poll 1)") && line.includes("run 12"))).toBe(true);
  });

  it("L5: the real rc.1 shape returns 1 at once with the red-CI step: each run's windows job failed beside a green ubuntu job (D-01)", async () => {
    const h = harness([
      {
        runs: {
          status: 200,
          body: runsBody([11, 12], SHA, MAIN_THEN_TAG, {
            11: { status: "completed", conclusion: "failure" },
            12: { status: "completed", conclusion: "failure" },
          }),
        },
        jobs: {
          11: { status: 200, body: jobsBody([windows("completed", "failure"), ubuntu("completed", "success")]) },
          12: { status: 200, body: jobsBody([windows("completed", "failure"), ubuntu("completed", "success")]) },
        },
      },
    ]);
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([]);
    expect(h.logs.some((line) => line.startsWith("FAIL ci-passed:") && line.includes(WINDOWS) && line.includes("run 11") && line.includes("run 12"))).toBe(true);
    expect(h.logs[h.logs.length - 1]).toBe(RED_CI_NEXT_STEP);
  });

  /** Runs 11 (the tag push) and 12 (main) completed failure, each with only a renamed ubuntu job (review WR-11). */
  const renamedPoll = {
    runs: {
      status: 200,
      body: runsBody([11, 12], SHA, { 12: "main" }, {
        11: { status: "completed", conclusion: "failure" },
        12: { status: "completed", conclusion: "failure" },
      }),
    },
    jobs: {
      11: { status: 200, body: jobsBody([windows("completed", "failure"), { name: "test (ubuntu-latest, 22)", status: "completed", conclusion: "success" }]) },
      12: { status: 200, body: jobsBody([windows("completed", "failure"), { name: "test (ubuntu-latest, 22)", status: "completed", conclusion: "success" }]) },
    },
  };

  it("L6: a renamed ubuntu job returns 1 at once with the red-CI step and a FAIL line that asks to check ci.yml (review WR-11)", async () => {
    const h = harness([renamedPoll]);
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([]);
    expect(
      h.logs.some((line) => line.startsWith("FAIL ci-passed:") && line.includes("run 11") && line.includes("run 12") && line.includes(HINT)),
    ).toBe(true);
    expect(h.logs.some((line) => line.startsWith("FAIL ci-passed:") && line.includes(LISTED_HINT))).toBe(true);
    expect(h.logs[h.logs.length - 1]).toBe(RED_CI_NEXT_STEP);
    expect(h.logs).not.toContain(RERUN_NEXT_STEP);
  });

  it("fails at once when the required job completed with failure", async () => {
    const h = harness([{ runs: { status: 200, body: runsBody([11]) }, jobs: { 11: { status: 200, body: jobsBody([ubuntu("completed", "failure")]) } } }]);
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([]);
    expect(h.logs.some((line) => line.startsWith("FAIL") && line.includes("failure"))).toBe(true);
  });

  it("always wait returns 1 once the clock passes the deadline, with timed out in the log", async () => {
    const h = harness([waitPoll]);
    expect(await runCiGate(h.deps)).toBe(1);
    const waited = h.sleeps.reduce((a, b) => a + b, 0);
    expect(waited).toBeGreaterThanOrEqual(DEFAULT_TIMEOUT_MINUTES * 60_000);
    expect(waited).toBeLessThanOrEqual(DEFAULT_TIMEOUT_MINUTES * 60_000 + POLL_SECONDS * 1000);
    expect(h.logs.some((line) => line.includes(`timed out after ${DEFAULT_TIMEOUT_MINUTES} minutes`))).toBe(true);
  });

  it("CI_GATE_TIMEOUT_MINUTES at the maximum waits exactly that many minutes", async () => {
    const h = harness([waitPoll], { CI_GATE_TIMEOUT_MINUTES: String(MAX_TIMEOUT_MINUTES) });
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps.reduce((a, b) => a + b, 0)).toBe(MAX_TIMEOUT_MINUTES * 60_000);
    expect(h.logs.some((line) => line.includes(`timed out after ${MAX_TIMEOUT_MINUTES} minutes`))).toBe(true);
  });

  it("the first log line names both required jobs and the default wait (D-01, D-02)", async () => {
    const h = harness([passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.logs[0]).toContain(`waiting up to ${DEFAULT_TIMEOUT_MINUTES} minutes`);
    for (const job of JOBS) expect(h.logs[0]).toContain(job);
  });

  it("each WAIT line names the state of both required jobs of each run", async () => {
    const h = harness([waitPoll, passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    const wait = h.logs.find((line) => line.startsWith("WAIT ci-passed (poll 1)"));
    expect(wait).toBeDefined();
    expect(wait).toContain(`${UBUNTU} in_progress`);
    expect(wait).toContain(`${WINDOWS} in_progress`);
  });

  it("CI_GATE_TIMEOUT_MINUTES sets the deadline when it is an integer from 1 to the maximum", async () => {
    const h = harness([waitPoll], { CI_GATE_TIMEOUT_MINUTES: "2" });
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps.reduce((a, b) => a + b, 0)).toBe(2 * 60_000);
    expect(h.logs.some((line) => line.includes("timed out after 2 minutes"))).toBe(true);
  });

  for (const bad of ["0", String(MAX_TIMEOUT_MINUTES + 1), "abc", "1.5", "-3", ""]) {
    it(`CI_GATE_TIMEOUT_MINUTES=${JSON.stringify(bad)} falls back to the default`, async () => {
      const h = harness([waitPoll], { CI_GATE_TIMEOUT_MINUTES: bad });
      expect(await runCiGate(h.deps)).toBe(1);
      expect(h.logs.some((line) => line.includes(`timed out after ${DEFAULT_TIMEOUT_MINUTES} minutes`))).toBe(true);
    });
  }

  it("HTTP 403 on the first request returns 1 at once, names the status, and never sleeps", async () => {
    const h = harness([{ runs: { status: 403, body: { message: "Resource not accessible by integration" } } }]);
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([]);
    expect(h.urls).toHaveLength(1);
    expect(h.logs.some((line) => line.includes("403"))).toBe(true);
  });

  it("HTTP 404 on a jobs request returns 1 at once, naming the status", async () => {
    const h = harness([{ runs: { status: 200, body: runsBody([11]) }, jobs: { 11: { status: 404 } } }]);
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([]);
    expect(h.logs.some((line) => line.includes("404"))).toBe(true);
  });

  it("HTTP 502, then the pass data, returns 0: a 5xx is waited out", async () => {
    const h = harness([{ runs: { status: 502 } }, passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([30_000]);
    expect(h.logs.some((line) => line.includes("502"))).toBe(true);
  });

  it("a network error, then the pass data, returns 0: a network error is waited out", async () => {
    const h = harness([{ runs: "network-error" }, passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([30_000]);
  });

  it("a response that is not the shape the API documents returns 1", async () => {
    const h = harness([{ runs: { status: 200, body: { unexpected: true } } }]);
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([]);
  });

  it("a list longer than one page returns 1 rather than judging part of it", async () => {
    const h = harness([{ runs: { status: 200, body: { total_count: 101, workflow_runs: [{ id: 11, event: "push", head_sha: SHA }] } } }]);
    expect(await runCiGate(h.deps)).toBe(1);
  });

  it("ignores a run the API returns for a different commit", async () => {
    const h = harness([
      {
        runs: { status: 200, body: runsBody([12], OTHER_SHA) },
        jobs: { 12: { status: 200, body: jobsBody(green()) } },
      },
    ], { CI_GATE_TIMEOUT_MINUTES: "1" });
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.logs.some((line) => line.includes("timed out"))).toBe(true);
  });

  const invalidEnvs: Array<[string, Record<string, string | undefined>]> = [
    ["GITHUB_SHA in upper case", { GITHUB_SHA: SHA.toUpperCase() }],
    ["GITHUB_SHA too short", { GITHUB_SHA: SHA.slice(0, 39) }],
    ["GITHUB_SHA missing", { GITHUB_SHA: undefined }],
    ["GITHUB_REPOSITORY without an owner", { GITHUB_REPOSITORY: "grugops" }],
    ["GITHUB_REPOSITORY with a path", { GITHUB_REPOSITORY: "abitwise/grugops/x" }],
    ["GITHUB_REPOSITORY with a query", { GITHUB_REPOSITORY: "abitwise/grugops?x=1" }],
    ["GH_TOKEN empty", { GH_TOKEN: "" }],
    ["GH_TOKEN missing", { GH_TOKEN: undefined }],
    ["GITHUB_REF_NAME empty", { GITHUB_REF_NAME: "" }],
    ["GITHUB_REF_NAME missing", { GITHUB_REF_NAME: undefined }],
    ["GITHUB_API_URL over plain http", { GITHUB_API_URL: "http://api.github.com" }],
  ];
  for (const [label, env] of invalidEnvs) {
    it(`returns 1 before any request when ${label}`, async () => {
      const h = harness([passPoll], env);
      expect(await runCiGate(h.deps)).toBe(1);
      expect(h.urls).toEqual([]);
      expect(h.sleeps).toEqual([]);
    });
  }

  // ── rate limits (review WR-06): waited out as GitHub's REST docs ask ──────────────────────────
  // The fake clock starts at 1_000_000 ms, so the epoch second 1120 is 120 seconds after it.

  it("HTTP 429 with no headers, then the pass data, returns 0 after one sleep of 60 seconds", async () => {
    const h = harness([{ runs: { status: 429 } }, passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([60_000]);
    expect(h.logs.some((line) => line.startsWith("WAIT") && line.includes("429") && line.includes("60 seconds"))).toBe(true);
  });

  it("HTTP 403 with retry-after 45, then the pass data, returns 0 after one sleep of 45 seconds", async () => {
    const h = harness([{ runs: { status: 403, headers: { "retry-after": "45" } } }, passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([45_000]);
    expect(h.logs.some((line) => line.startsWith("WAIT") && line.includes("403") && line.includes("45 seconds"))).toBe(true);
  });

  it("HTTP 403 with retry-after 5 sleeps one full poll of 30 seconds, never shorter", async () => {
    const h = harness([{ runs: { status: 403, headers: { "retry-after": "5" } } }, passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([30_000]);
  });

  it("HTTP 403 with x-ratelimit-remaining 0 sleeps until x-ratelimit-reset", async () => {
    const h = harness([{ runs: { status: 403, headers: { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1120" } } }, passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([120_000]);
    expect(h.logs.some((line) => line.startsWith("WAIT") && line.includes("403") && line.includes("120 seconds"))).toBe(true);
  });

  it("HTTP 403 with a retry-after that is not a whole number of seconds is a rate limit with no usable hint: 60 seconds", async () => {
    const h = harness([{ runs: { status: 403, headers: { "retry-after": "soon" } } }, passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([60_000]);
  });

  it("HTTP 429 on a jobs request is waited out the same way", async () => {
    const h = harness([{ runs: { status: 200, body: runsBody([11]) }, jobs: { 11: { status: 429 } } }, passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.sleeps).toEqual([60_000]);
  });

  it("HTTP 429 asking for a wait past the deadline returns 1 without sleeping or another request", async () => {
    const h = harness([{ runs: { status: 429, headers: { "retry-after": "3600" } } }, passPoll], { CI_GATE_TIMEOUT_MINUTES: "1" });
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([]);
    expect(h.urls).toHaveLength(1);
    const fail = h.logs.find((line) => line.startsWith("FAIL ci-passed:"));
    expect(fail).toBeDefined();
    expect(fail).toContain("rate limit");
    expect(fail).toContain("3600");
    expect(fail).toContain("deadline");
  });

  // ── the next step: every failing run ends with the line that names its remedy ────────────────

  it("red CI ends with the next-version step", async () => {
    const h = harness([{ runs: { status: 200, body: runsBody([11]) }, jobs: { 11: { status: 200, body: jobsBody([ubuntu("completed", "failure")]) } } }]);
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.logs[h.logs.length - 1]).toBe(RED_CI_NEXT_STEP);
    expect(h.logs).not.toContain(RERUN_NEXT_STEP);
  });

  for (const [conclusion, step] of [["failure", RED_CI_NEXT_STEP], ["timed_out", RED_CI_NEXT_STEP], ["cancelled", RERUN_NEXT_STEP]] as const) {
    it(`a windows job that completed ${conclusion} beside a green ubuntu job returns 1 at once, naming test (windows-latest) (D-01)`, async () => {
      const h = harness([
        { runs: { status: 200, body: runsBody([11]) }, jobs: { 11: { status: 200, body: jobsBody([windows("completed", conclusion), ubuntu("completed", "success")]) } } },
      ]);
      expect(await runCiGate(h.deps)).toBe(1);
      expect(h.sleeps).toEqual([]);
      expect(h.logs.some((line) => line.startsWith("FAIL ci-passed:") && line.includes(WINDOWS) && line.includes(conclusion))).toBe(true);
      expect(h.logs[h.logs.length - 1]).toBe(step);
    });
  }

  it("a run that completed without a windows job beside a green ubuntu job returns 1 at once, naming the missing job (D-01)", async () => {
    const h = harness([
      {
        runs: { status: 200, body: runsBody([11], SHA, {}, { 11: { status: "completed", conclusion: "success" } }) },
        jobs: { 11: { status: 200, body: jobsBody([ubuntu("completed", "success")]) } },
      },
    ]);
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([]);
    expect(h.logs.some((line) => line.startsWith("FAIL ci-passed:") && line.includes(`without a ${WINDOWS} job`))).toBe(true);
  });

  const onlyUbuntu = (conclusion: string | null) => [
    { runs: { status: 200, body: runsBody([11]) }, jobs: { 11: { status: 200, body: jobsBody([ubuntu("completed", conclusion)]) } } },
  ];

  it("a cancelled ubuntu job returns 1 at once and ends with the re-run step, not the red-CI step (review WR-08)", async () => {
    const h = harness(onlyUbuntu("cancelled"));
    expect(await runCiGate(h.deps)).toBe(1);
    expect(h.sleeps).toEqual([]);
    expect(h.logs[h.logs.length - 1]).toBe(RERUN_NEXT_STEP);
    expect(h.logs).not.toContain(RED_CI_NEXT_STEP);
  });

  for (const conclusion of ["timed_out", null]) {
    it(`an ubuntu job that completed ${conclusion ?? "with no conclusion"} ends with the red-CI step`, async () => {
      const h = harness(onlyUbuntu(conclusion));
      expect(await runCiGate(h.deps)).toBe(1);
      expect(h.logs[h.logs.length - 1]).toBe(RED_CI_NEXT_STEP);
      expect(h.logs).not.toContain(RERUN_NEXT_STEP);
    });
  }

  const rerunCases: Array<[string, Harness]> = [
    ["a cancelled ci job", harness(onlyUbuntu("cancelled"))],
    ["a ci run that completed cancelled without the ubuntu job", harness([joblessPoll("cancelled")])],
    ["a timeout", harness([waitPoll], { CI_GATE_TIMEOUT_MINUTES: "1" })],
    ["an HTTP 403 refusal", harness([{ runs: { status: 403 } }])],
    ["an HTTP 404 refusal", harness([{ runs: { status: 200, body: runsBody([11]) }, jobs: { 11: { status: 404 } } }])],
    ["an unexpected response shape", harness([{ runs: { status: 200, body: { unexpected: true } } }])],
    ["a list longer than one page", harness([{ runs: { status: 200, body: { total_count: 101, workflow_runs: [{ id: 11, event: "push", head_sha: SHA }] } } }])],
    ["an invalid environment", harness([passPoll], { GITHUB_SHA: "bad" })],
    ["a rate limit past the deadline", harness([{ runs: { status: 429, headers: { "retry-after": "3600" } } }], { CI_GATE_TIMEOUT_MINUTES: "1" })],
    [
      "a tag-push run that never appears",
      harness([{ runs: { status: 200, body: runsBody([11], SHA, { 11: "main" }) }, jobs: { 11: { status: 200, body: jobsBody(green()) } } }], {
        CI_GATE_TIMEOUT_MINUTES: "1",
      }),
    ],
  ];
  for (const [label, h] of rerunCases) {
    it(`${label} ends with the re-run step`, async () => {
      expect(await runCiGate(h.deps)).toBe(1);
      expect(h.logs[h.logs.length - 1]).toBe(RERUN_NEXT_STEP);
      expect(h.logs).not.toContain(RED_CI_NEXT_STEP);
    });
  }

  it("a passing run logs neither next step", async () => {
    const h = harness([passPoll]);
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.logs).not.toContain(RED_CI_NEXT_STEP);
    expect(h.logs).not.toContain(RERUN_NEXT_STEP);
  });

  it("uses GITHUB_API_URL when it is https, without a doubled slash", async () => {
    const h = harness([passPoll], { GITHUB_API_URL: "https://ghe.example.com/api/v3/" });
    expect(await runCiGate(h.deps)).toBe(0);
    expect(h.urls[0].startsWith("https://ghe.example.com/api/v3/repos/abitwise/grugops/actions/")).toBe(true);
  });

  it("sends the token only as the fetch argument: it is in no URL and no logged line", async () => {
    const runs: Array<{ deps: Harness }> = [
      { deps: harness([waitPoll, passPoll]) },
      { deps: harness([{ runs: { status: 403 } }]) },
      { deps: harness([{ runs: { status: 429, headers: { "retry-after": "45" } } }, passPoll]) },
      { deps: harness([{ runs: { status: 502 } }, passPoll]) },
      { deps: harness([{ runs: "network-error" }, passPoll]) },
      { deps: harness([waitPoll], { CI_GATE_TIMEOUT_MINUTES: "1" }) },
      { deps: harness([passPoll], { GITHUB_SHA: "bad" }) },
      { deps: harness([mainOnlyPoll], { CI_GATE_TIMEOUT_MINUTES: "1" }) },
      { deps: harness([mainOnlyPoll, passPoll]) },
      { deps: harness([passPoll], { GITHUB_REF_NAME: "" }) },
      { deps: harness([joblessPoll("startup_failure")]) },
      { deps: harness([joblessPoll("cancelled")]) },
      { deps: harness([renamedPoll]) },
    ];
    for (const { deps: h } of runs) {
      await runCiGate(h.deps);
      expect(h.logs.length).toBeGreaterThan(0);
      for (const line of h.logs) expect(line.includes(TOKEN)).toBe(false);
      for (const url of h.urls) expect(url.includes(TOKEN)).toBe(false);
      for (const token of h.tokens) expect(token).toBe(TOKEN);
    }
  });
});
