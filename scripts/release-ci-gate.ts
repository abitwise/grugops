// release-ci-gate.ts — the release gate that ordinary CI passed on the tagged commit (phase 46, plan
// 46-13; INST-07, review WR-03, D-04).
//
//   node scripts/release-ci-gate.js
//     exit 0 — every `test (ubuntu-latest)` and every `test (windows-latest)` job of a `ci` workflow
//              run (event push) on GITHUB_SHA has completed and concluded `success`, each of the
//              two jobs exists, every listed ci push run on GITHUB_SHA has both jobs, and one of
//              those runs is from the push of GITHUB_REF_NAME (the tag).
//     exit 1 — such a job concluded otherwise, or a listed ci push run on GITHUB_SHA completed
//              without one of those jobs. Red CI is such a job that concluded `failure` or `timed_out` or has
//              no conclusion, or such a run that completed `failure` or `startup_failure` or with no
//              conclusion; the gate fails too on a conclusion which is not red CI (`cancelled`,
//              `stale`, `action_required`, `skipped` or any other conclusion that is not red CI).
//              It also fails when the wait ran out, the environment is not valid, the
//              GitHub API refused a request or answered in a shape this script does not read, or a
//              GitHub rate limit asked for a wait that would end after the deadline. The last log
//              line is always one of the two next steps (NEXT STEP below).
//
// It reads GITHUB_SHA, GITHUB_REF_NAME, GITHUB_REPOSITORY and GITHUB_API_URL (GitHub sets all four
// in every run step), GH_TOKEN (the job's read-only token, passed on an `env:` line) and an optional
// CI_GATE_TIMEOUT_MINUTES (an integer from 1 to 260; anything else means the default of 250).
//
// Node stdlib ONLY — the global fetch. Zero npm dependencies. CI-only: excluded from the package
// (`!scripts/release-ci-gate.js` in package.json `files`).
//
// Clear professional voice throughout: this is a release gate.
//
// ---------------------------------------------------------------------------------------------
// WHY THIS GATE EXISTS (review WR-03). The release workflow checked version agreement, the on-main
// ancestry, freshness and the packed install, but not that the test suite passed on the tagged
// commit; its header deferred that to "ordinary CI on main". The 3.1.0-rc.1 record shows the
// precondition rested on a human waiting for CI before pushing the tag. A tag on a commit with red
// tests must not stage, so the release now reads CI's result. D-04 is unchanged: the release does
// not re-run the suite, it checks that ordinary CI ran it and that it passed.
//
// WHY THE TWO TEST JOBS AND NOT THE RUN'S CONCLUSION. A `ci` run's own conclusion includes every
// job of the run, such as packed-install, not only the suite. The gate therefore reads the test
// jobs by name. When phase 46 wrote it, the `test (windows-latest)` leg was outside that phase's
// scope (46-CONTEXT: CAP-02, HOST-02) and failed every run when this gate was written (review
// IN-30), so the gate required `test (ubuntu-latest)` alone and ignored the windows leg.
//
// PHASE 50 (2026-12-22; D-01, WIN-02). Phase 50 made the windows leg green: full ci run
// 50977787082 on win/50-skips at f2fb4844 concluded success on both test legs. The windows leg is
// required since phase 50: the gate requires both jobs, REQUIRED_CI_JOBS, and judges each one by
// the same rules (WHAT COUNTS). A red, cancelled, timed-out or missing `test (windows-latest)` job
// fails the gate, naming that job, and a windows job still queued or running holds it. The windows
// leg takes far longer than the ubuntu one, so the wait and the ci-passed timeout grew with it (WHY
// IT WAITS).
//
// The gate finds the jobs by their exact names, REQUIRED_CI_JOBS, which ci.yml builds from its test
// job's name line and its os matrix list. scripts/release-workflow.test.ts fails when the two stop
// agreeing in either direction (review WR-11). If a ci.yml change that the test did not catch renames
// a job anyway, every ci run completes without it and the gate fails at once (WHAT COUNTS). The FAIL
// line then asks to check that ci.yml still names the job, because the tests themselves may be green.
// It asks only when the run listed other jobs (review IN-26). A run that listed none, such as one
// that completed `startup_failure` or was cancelled while still queued, started no job, so its job
// names say nothing about ci.yml.
//
// WHY THE ACTIONS API AND `actions: read`. The check-runs list for a commit mixes the jobs of the
// release run with the jobs of the ci runs, and the two share job names (`packed-install / ...`).
// Asking the Actions API for runs of the workflow file `ci.yml` on this commit, then for each run's
// latest-attempt jobs, names the source unambiguously. Those two endpoints need `actions: read`,
// which the release workflow grants to the `ci-passed` job alone.
//
// WHY IT WAITS. ci.yml runs on every push, tags included, so the tag push starts a ci run at the
// same moment as the release run, and the main push started one earlier only when this commit was
// the pushed tip. Both count. The gate checks for the tag-push run rather than relying on timing
// (review WR-07): it waits until a listed ci push run on GITHUB_SHA has a head_branch equal to
// GITHUB_REF_NAME, which is the tag name for a tag push. Run 46276278011 has head_branch
// v3.1.0-rc.1 and run 46271687399 has main (read 2026-11-30). head_branch is the short ref name for
// a branch push and a tag push alike, and the runs list has no field that tells them apart, so a ci
// run from a branch with the same name as the tag, pushed at the tagged commit, also satisfies this
// check (review IN-19). The `v*` tag ruleset limits tags, not branches. Such a run tests the same
// commit with the same ci.yml, and the strict rule still needs every counted job green; the
// maintainer chose this note and no code change (UAT test 9). GitHub does not promise when a run is
// created after a push, so the deadline below is only the backstop for a tag-push run that never
// appears. Under the strict rule (WHAT COUNTS) the gate also waits for that run's test jobs to
// finish, even when the main-push run is already green. The ubuntu test job took 36 to 48 minutes
// in the five ci runs of 2026-11-28 and 2026-11-29 (review WR-06). The windows test job is the
// slow one: across the 18 full ci push runs on the win/50-* branches of phase 50 it took 108.8 to
// 197.0 minutes, the slowest being the green run 50977787082 (50-TRIAGE.md, Decisions). The gate
// therefore polls every 30 seconds for up to 250 minutes by default, the slowest leg plus 50 minutes
// rounded up to ten, and the ci-passed job's timeout is 270. CI_GATE_TIMEOUT_MINUTES can set the
// wait from 1 to 260 minutes, which still leaves the job time to report before its own timeout. A
// GitHub-hosted job may run at most 360 minutes; a windows leg slow enough to push the timeout past
// that needs a faster suite, not a longer wait.
//
// The budget is fixed and counted from the start of ci-passed, not from the ci run's
// run_started_at. A deadline taken from run_started_at would depend on API data that is absent
// until the run is listed, would compare GitHub's timestamps with the runner's clock, and would
// still need a job timeout above it. The gates job before ci-passed ran 27 seconds in release run
// 46276277925, so the two starting points differ by well under a minute.
//
// A network error or an HTTP 5xx is waited out. So is a GitHub rate limit: HTTP 429, or HTTP 403
// with `x-ratelimit-remaining: 0` or a `retry-after` header. GitHub's REST docs ("Rate limits for
// the REST API", read 2026-11-30) say: "If the retry-after response header is present, you should
// not retry your request until after that many seconds has elapsed"; if x-ratelimit-remaining is
// 0, not until the epoch second in x-ratelimit-reset; "Otherwise, wait for at least one minute
// before retrying"; and "Continuing to make requests while you are rate limited may result in the
// banning of your integration." The gate therefore pauses for retry-after seconds, else until
// x-ratelimit-reset, else 60 seconds, and never for less than one 30-second poll; when that pause
// would end after the deadline it fails at once rather than send another request. Any other
// refusal, including a 403 with neither header, fails at once, because a wrong token or a missing
// permission will not fix itself.
//
// The request rate is low. Each poll sends one runs request and one jobs request per run, so two
// runs cost about 360 requests an hour, against GITHUB_TOKEN's 1,000 requests per hour per
// repository.
//
// WHAT COUNTS. Only observations whose run is on this exact commit, whose event is `push` and
// whose job is one of REQUIRED_CI_JOBS. The gate passes only when every counted job has completed
// with `success` (review WR-05, the strict rule the maintainer chose at UAT test 4). A queued or
// running counted job holds the gate even next to a success, because that run can still go red:
// in the normal flow the main-push run is green before the tag-push run on the same commit
// finishes, and a pass on the first success would never read the second. A counted job that
// completed with any other conclusion fails the gate at once, even next to a success. Each rule is
// applied to each required job: since phase 50 a windows leg that is red, cancelled or still running
// fails or holds the gate exactly as the ubuntu job does. A listed ci push run on this commit that
// lacks a required job and has not completed holds the gate (review WR-07), so a green run next to a
// run whose jobs are not listed yet does not pass. A listed ci push run on this commit that has
// completed without one of the required jobs fails the gate at once, naming the run, its conclusion
// and the missing job (review WR-10). It is red CI when the run completed `failure` or `startup_failure` or
// with no conclusion. The gate reads only the run's conclusion, which does not say why the run did
// not start its jobs. So the rule treats such a run as red
// to stay safe, even when another run on the same commit started (review IN-22; test V1 is that case).
// A start-up failure on GitHub's side therefore also spends a version number. Nothing is staged, and
// the next version is a new commit with ci runs of its own. The maintainer kept the rule (UAT test
// 11). Any other conclusion takes the re-run step, for example a run cancelled while still queued.
// A run that completed `timed_out` without that job takes the re-run step
// while a counted job that concluded `timed_out` is red (review IN-24). That job ran the suite on
// this commit past its time limit, which the gate reads as red. A run without a required job did
// not run that leg of the suite, so the maintainer's rule (UAT test 9: red for `failure`,
// `startup_failure` or no conclusion, the re-run step otherwise) sends it to the re-run step, whose
// remedy for that conclusion is the next version. Only a run that has not completed, or that
// reports no status, keeps the wait. The run-level state is read only for a run that lacks a
// required job: a run whose two test jobs are green passes even when the run as a whole completed
// `failure` because of another job. Both ci runs on the 3.1.0-rc.1 commit completed `failure`
// because of their windows leg; they passed the phase 46 gate and would fail it now. In the one
// sample read, run 46276278011 and its ubuntu job were both created at 2026-11-29T15:04:03Z, which is why the wait for a missing job is usually short; the
// gate does not rely on it. A list longer than one page is refused rather than judged in part,
// because the part not read could hold the failure.
//
// NEXT STEP. Every failing run ends with one of two lines, RED_CI_NEXT_STEP or RERUN_NEXT_STEP,
// because the two cases need different remedies. Red CI is exactly a counted job that concluded
// `failure` or `timed_out`, or completed with no conclusion (review WR-08), or a listed ci push run
// that completed `failure` or `startup_failure` or with no conclusion without that job (review
// WR-10): the code is wrong, the fix ships as the next version, and nothing is re-tagged (D-07).
// The re-run step covers a ci job or run that concluded `cancelled`, `stale`, `action_required`,
// `skipped` or any other conclusion that is not red CI, and the gate's own cases: a timeout, an
// API refusal, a rate limit past the deadline, an invalid environment, or a response it could not
// read (IN-16). Each of those conclusions is not red CI by the gate's rule (review IN-18), and
// nothing was staged. The first step depends on the conclusion. For `cancelled` or `stale`,
// re-run that ci run first, because the gate reads each run's latest attempt. For
// `action_required`, approve that ci run first.
// For a skipped job or run, a re-run will not change it, so the fix ships as the next version.
// For any other conclusion, no re-run is known to change it, so the
// fix ships as the next version. A re-run never stages red code,
// because the re-run gate still passes only when every counted job concluded `success`. The
// maintainer re-runs this ci-passed job alone, with `gh run rerun --job <id>`, and only when it is
// the only failed job of the release run (the maintainer's UAT decisions on review WR-06 and
// WR-09). A whole-run re-run of failed jobs would also re-run a red packed-install, which D-07
// sends to the next version. A re-run uses the same GITHUB_SHA and GITHUB_REF, so it neither
// reuses a version on npm nor re-tags anything.
//
// THE TOKEN. It is read from GH_TOKEN and handed to fetchJson as its own argument, which sends it
// only in the Authorization header. It never enters a URL or a logged line; a unit test asserts
// both.
// ---------------------------------------------------------------------------------------------

import { isEntrypoint } from "./is-entry.js";

/** The workflow file whose result the release requires. */
export const CI_WORKFLOW_FILE = "ci.yml";

/**
 * The jobs of that workflow that must each have concluded `success` on the tagged commit, in every
 * listed ci push run on it (phase 50, D-01, WIN-02). scripts/release-workflow.test.ts pins this list
 * to the names ci.yml's test matrix produces, in both directions.
 */
export const REQUIRED_CI_JOBS = ["test (ubuntu-latest)", "test (windows-latest)"] as const;

/** Seconds between polls while a required job has not finished. */
export const POLL_SECONDS = 30;

/**
 * Minutes the gate waits for the required jobs before it fails: the slowest measured windows leg
 * (197.0 minutes) plus 50, rounded up to ten (WHY IT WAITS). The ci-passed job's timeout is 270.
 */
export const DEFAULT_TIMEOUT_MINUTES = 250;

/**
 * The largest CI_GATE_TIMEOUT_MINUTES honored, so the gate always reports before its job times out:
 * ten minutes under the ci-passed timeout of 270.
 */
export const MAX_TIMEOUT_MINUTES = 260;

/** The pause after a rate limit that gives no usable hint, as GitHub's REST docs ask. */
const RATE_LIMIT_DEFAULT_SECONDS = 60;

/** The last log line when CI is red on the tagged commit (D-07). */
export const RED_CI_NEXT_STEP =
  "next step: CI is red on the tagged commit and nothing was staged; fix the code and ship the fix as the next version (CONTRIBUTING.md, Never re-tag, never reuse a version).";

/** The last log line of every other failure: nothing was staged and CI is not known to be red. */
export const RERUN_NEXT_STEP =
  "next step: nothing was staged and CI is not known to be red; if the FAIL line names a ci run or job that was cancelled or stale, re-run that ci run first, and if it names action_required, approve that ci run first; if it names a skipped job or run, a re-run will not change it, and no re-run is known to change any other conclusion, so for those the fix ships as the next version; otherwise the maintainer may re-run this ci-passed job alone, only when it is the only failed job of this release run, else the fix ships as the next version (CONTRIBUTING.md, Each release, step 5).";

/** The most items one list request returns; a longer list is refused (see WHAT COUNTS). */
const PER_PAGE = 100;

const SHA_RE = /^[0-9a-f]{40}$/;
const REPOSITORY_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

/**
 * One listed ci run, as the gate saw it. headBranch is the tag name for a tag push, null when GitHub
 * gives none. GitHub's schema gives a run's status and conclusion as a string or null (docs.github.com,
 * "List workflow runs for a workflow", read 2026-11-30); a null status counts as not completed.
 */
export interface CiRunSeen {
  id: number;
  event: string;
  headSha: string;
  headBranch: string | null;
  status: string | null;
  conclusion: string | null;
}

/** One job of one ci run, as the gate saw it. */
export interface CiJobObservation {
  runId: number;
  event: string;
  headSha: string;
  jobName: string;
  status: string;
  conclusion: string | null;
}

export type CiGateVerdictKind = "pass" | "wait" | "fail";

/** Which next step a fail verdict ends with: red CI (the next version) or the re-run of ci-passed. */
export type CiGateRemedy = "red" | "rerun";

/** A pass or wait carries a reason; a fail also carries its remedy (review WR-08). */
export type CiGateVerdict = { verdict: "pass" | "wait"; reason: string } | { verdict: "fail"; reason: string; remedy: CiGateRemedy };

/** The conclusions that are red CI; a completed job with no conclusion is red too. Any other non-success conclusion is not. */
const RED_CONCLUSIONS: ReadonlySet<string> = new Set(["failure", "timed_out"]);

/**
 * The run-level conclusions that are red CI for a run that lacks a required job: a run that completed
 * with one of these, or with no conclusion, without a required job is red CI (review WR-10). Any other
 * conclusion of such a run takes the re-run step.
 */
const RED_RUN_CONCLUSIONS: ReadonlySet<string> = new Set(["failure", "startup_failure"]);

/** The three response headers that tell a rate limit from a refusal, or null when absent. */
export interface RateLimitHeaders {
  retryAfter: string | null;
  rateLimitRemaining: string | null;
  rateLimitReset: string | null;
}

/** Everything runCiGate touches outside itself, injected so the tests need no network and no real time. */
export interface CiGateDeps {
  env: Record<string, string | undefined>;
  /** GET `url` with `token` in the Authorization header. Throws on a network error. */
  fetchJson(url: string, token: string): Promise<{ status: number; body: unknown; headers: RateLimitHeaders }>;
  sleep(ms: number): Promise<void>;
  now(): number;
  log(line: string): void;
}

const describeState = (o: CiJobObservation): string =>
  o.status === "completed" ? `completed/${o.conclusion ?? "no conclusion"}` : o.status;

/** True when `name` is one of REQUIRED_CI_JOBS. */
const isRequired = (name: string): boolean => (REQUIRED_CI_JOBS as readonly string[]).includes(name);

/** The required jobs, for a line that names them all: `test (ubuntu-latest) and test (windows-latest)`. */
const REQUIRED_NAMES = REQUIRED_CI_JOBS.join(" and ");

/**
 * The verdict for `sha` and `tag` over the listed `runs` and their job `observations`, under the
 * strict rule (review WR-05, chosen by the maintainer at UAT test 4) and the tag-push check (review
 * WR-07, chosen at UAT test 6). Counted: headSha equals sha, event is `push`, job is one of
 * REQUIRED_CI_JOBS. Every check is applied to each required job (phase 50, D-01), and every reason
 * names the job it is about. The checks run in this order:
 *   1. any counted job completed with a conclusion other than `success`, or any listed push run on
 *      sha that completed without one of the required jobs → fail, naming each job and run; remedy
 *      red when any such job concluded `failure` or `timed_out` or has no conclusion, or any such run
 *      completed `failure` or `startup_failure` or with no conclusion (review WR-10), else remedy
 *      rerun; the item of a run that lacks a job but listed other jobs asks to check that ci.yml
 *      still names it (review WR-11, IN-26);
 *   2. any listed push run on sha that lacks a required job and has not completed (a null status
 *      included) → wait, naming those runs and the jobs they lack;
 *   3. no listed push run on sha has headBranch equal to tag → wait, naming the tag;
 *   4. any counted job not yet completed → wait, even next to a success, because that run can
 *      still go red;
 *   5. otherwise every counted job completed `success` → pass, naming every counted run and the
 *      run from the push of the tag.
 * Before the pass, an invariant: each required job has at least one counted job. Checks 1 to 3 make
 * a breach unreachable (review IN-17); a breach throws rather than passes.
 * `observations` holds every job of each listed run, as pollOnce records them, which is how the
 * verdict knows whether a run listed any job.
 */
export function ciGateVerdict(
  sha: string,
  tag: string,
  runs: readonly CiRunSeen[],
  observations: readonly CiJobObservation[],
): CiGateVerdict {
  const counted = observations.filter((o) => o.headSha === sha && o.event === "push" && isRequired(o.jobName));
  const onSha = runs.filter((r) => r.headSha === sha && r.event === "push");
  /** The required jobs run `runId` has no counted job for, in REQUIRED_CI_JOBS order. */
  const lacks = (runId: number): string[] => REQUIRED_CI_JOBS.filter((job) => !counted.some((o) => o.runId === runId && o.jobName === job));
  const missingJob = onSha.filter((r) => lacks(r.id).length > 0);
  const finishedWithoutJob = missingJob.filter((r) => r.status === "completed");
  const bad = counted.filter((o) => o.status === "completed" && o.conclusion !== "success");
  /** Whether the run listed any job at all; only then can its job names point at ci.yml (review IN-26). */
  const listedJobs = (runId: number): boolean => observations.some((o) => o.runId === runId);
  /** `items` grouped under the job each is about: `<job> on <sha>: <items>; <job> on <sha>: <items>`. */
  const byJob = (items: ReadonlyArray<{ job: string; text: string }>): string =>
    REQUIRED_CI_JOBS.filter((job) => items.some((i) => i.job === job))
      .map((job) => `${job} on ${sha}: ${items.filter((i) => i.job === job).map((i) => i.text).join("; ")}`)
      .join("; ");
  if (bad.length > 0 || finishedWithoutJob.length > 0) {
    const badItems = bad.map((o) => ({ job: o.jobName, text: `run ${o.runId} concluded ${o.conclusion ?? "with no conclusion"}` }));
    // A run that lacks both jobs is one item, under the first job it lacks, naming every job it lacks.
    const missingItems = finishedWithoutJob.map((r) => {
      const absent = lacks(r.id);
      return {
        job: absent[0],
        text:
          `run ${r.id} completed ${r.conclusion ?? "with no conclusion"} without ${absent.map((job) => `a ${job} job`).join(" or ")}` +
          (listedJobs(r.id) ? ` (it listed other jobs; check that ${CI_WORKFLOW_FILE} still names it)` : ""),
      };
    });
    const named = byJob([...badItems, ...missingItems]);
    const red =
      bad.some((o) => o.conclusion === null || RED_CONCLUSIONS.has(o.conclusion)) ||
      finishedWithoutJob.some((r) => r.conclusion === null || RED_RUN_CONCLUSIONS.has(r.conclusion));
    if (red) return { verdict: "fail", reason: named, remedy: "red" };
    return { verdict: "fail", reason: `${named}; not red CI by the gate's rule`, remedy: "rerun" };
  }
  const good = counted.filter((o) => o.status === "completed" && o.conclusion === "success");
  const goodRuns = [...new Set(good.map((o) => o.runId))];
  /** The runs in which `job` succeeded, as `run 1, run 2`, or "" when it succeeded in none. */
  const goodRunsOf = (job: string): string => [...new Set(good.filter((o) => o.jobName === job).map((o) => o.runId))].map((id) => `run ${id}`).join(", ");
  /** `<job> on <sha> <verb> run 1, run 2` for each of `jobs` with a success, joined by `; `. */
  const succeeded = (verb: string, jobs: readonly string[] = REQUIRED_CI_JOBS): string =>
    jobs
      .filter((job) => goodRunsOf(job) !== "")
      .map((job) => `${job} on ${sha} ${verb} ${goodRunsOf(job)}`)
      .join("; ");
  // Every run left in missingJob has not completed (or reports no status): it keeps the wait.
  if (missingJob.length > 0) {
    const ids = missingJob.map((r) => `run ${r.id} has no ${lacks(r.id).join(" or ")} job yet`).join(", ");
    return {
      verdict: "wait",
      reason: `${CI_WORKFLOW_FILE} push runs on ${sha} are listed but not judged yet: ${ids}`,
    };
  }
  const tagRuns = onSha.filter((r) => r.headBranch === tag);
  if (tagRuns.length === 0) {
    const already = goodRuns.length > 0 ? `; ${succeeded("already succeeded in")}` : "";
    return { verdict: "wait", reason: `no ${CI_WORKFLOW_FILE} run from the push of ${tag} is listed yet${already}` };
  }
  const pending = counted.filter((o) => o.status !== "completed");
  if (pending.length > 0) {
    const waiting = REQUIRED_CI_JOBS.filter((job) => pending.some((o) => o.jobName === job)).map((job) => {
      const states = pending
        .filter((o) => o.jobName === job)
        .map((o) => `run ${o.runId} ${describeState(o)}`)
        .join("; ");
      const runsDone = goodRunsOf(job);
      if (runsDone !== "") return `${job} on ${sha} succeeded in ${runsDone}; waiting for the same job on the same commit in ${states}`;
      return `${job} on ${sha} has not finished: ${states}`;
    });
    // A required job with nothing pending is named too, so the line says what is already green.
    const finished = succeeded("succeeded in", REQUIRED_CI_JOBS.filter((job) => !pending.some((o) => o.jobName === job)));
    return { verdict: "wait", reason: finished === "" ? waiting.join("; ") : `${waiting.join("; ")}; ${finished}` };
  }
  // Unreachable: a tag-push run is listed (check 3) and every listed push run on sha has a counted job
  // for each required job (checks 1 and 2). main()'s catch turns this throw into a FAIL line and
  // RERUN_NEXT_STEP (review IN-17).
  for (const job of REQUIRED_CI_JOBS) {
    if (!counted.some((o) => o.jobName === job)) {
      throw new Error(`ciGateVerdict invariant broken: no counted ${job} job on ${sha} at the pass`);
    }
  }
  const tagIds = tagRuns.map((r) => r.id).join(", ");
  return {
    verdict: "pass",
    reason: `${REQUIRED_NAMES} on ${sha} concluded success in every counted run: ${goodRuns.join(", ")}; run ${tagIds} is from the push of ${tag}`,
  };
}

/** The deadline in minutes: CI_GATE_TIMEOUT_MINUTES when it is an integer from 1 to MAX_TIMEOUT_MINUTES, else the default. */
function timeoutMinutes(raw: string | undefined, log: (line: string) => void): number {
  if (raw === undefined) return DEFAULT_TIMEOUT_MINUTES;
  if (/^[0-9]+$/.test(raw)) {
    const n = Number(raw);
    if (n >= 1 && n <= MAX_TIMEOUT_MINUTES) return n;
  }
  log(`note: CI_GATE_TIMEOUT_MINUTES=${JSON.stringify(raw)} is not an integer from 1 to ${MAX_TIMEOUT_MINUTES}; using ${DEFAULT_TIMEOUT_MINUTES}`);
  return DEFAULT_TIMEOUT_MINUTES;
}

/**
 * A wait-worthy problem. `rateLimitMs` is set only for a GitHub rate limit: the wait GitHub asked
 * for, before which no request may be sent.
 */
type Transient = { kind: "transient"; reason: string; rateLimitMs?: number };

/** One poll's outcome: the listed runs and their observations, a wait-worthy transient problem, or a fatal one. */
type PollResult = { kind: "ok"; runs: CiRunSeen[]; observations: CiJobObservation[] } | Transient | { kind: "fatal"; reason: string };

const WHOLE_NUMBER_RE = /^[0-9]+$/;

/** True when an HTTP status and its headers mark a GitHub rate limit rather than a refusal. */
function isRateLimit(status: number, h: RateLimitHeaders): boolean {
  if (status === 429) return true;
  return status === 403 && (h.rateLimitRemaining?.trim() === "0" || h.retryAfter !== null);
}

/** The wait GitHub asks for: retry-after seconds, else until x-ratelimit-reset, else 60 seconds. */
function rateLimitWaitMs(h: RateLimitHeaders, nowMs: number): number {
  const retryAfter = h.retryAfter?.trim() ?? "";
  if (WHOLE_NUMBER_RE.test(retryAfter)) return Number(retryAfter) * 1000;
  const reset = h.rateLimitReset?.trim() ?? "";
  if (h.rateLimitRemaining?.trim() === "0" && WHOLE_NUMBER_RE.test(reset)) return Math.max(0, Number(reset) * 1000 - nowMs);
  return RATE_LIMIT_DEFAULT_SECONDS * 1000;
}

const seconds = (ms: number): number => Math.ceil(ms / 1000);

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** GET one list endpoint and return its array under `key`, or a transient/fatal problem. */
async function getList(
  deps: CiGateDeps,
  url: string,
  token: string,
  key: string,
  what: string,
): Promise<{ kind: "ok"; items: unknown[] } | Transient | { kind: "fatal"; reason: string }> {
  let res: { status: number; body: unknown; headers: RateLimitHeaders };
  try {
    res = await deps.fetchJson(url, token);
  } catch (err) {
    return { kind: "transient", reason: `network error reading ${what}: ${(err as Error).message}` };
  }
  if (res.status >= 500 && res.status <= 599) return { kind: "transient", reason: `HTTP ${res.status} reading ${what}` };
  if (isRateLimit(res.status, res.headers)) {
    const waitMs = rateLimitWaitMs(res.headers, deps.now());
    return {
      kind: "transient",
      reason: `HTTP ${res.status} reading ${what} is a GitHub rate limit; GitHub asks for ${seconds(waitMs)} seconds`,
      rateLimitMs: waitMs,
    };
  }
  if (res.status < 200 || res.status > 299) return { kind: "fatal", reason: `HTTP ${res.status} reading ${what}` };
  const body = res.body;
  if (!isObject(body) || !Array.isArray(body[key]) || typeof body.total_count !== "number") {
    return { kind: "fatal", reason: `${what}: the response has no total_count and ${key} array` };
  }
  const items = body[key] as unknown[];
  if (body.total_count > items.length || items.length > PER_PAGE) {
    return { kind: "fatal", reason: `${what}: ${body.total_count} items, more than one page of ${PER_PAGE}; the gate does not judge part of a list` };
  }
  return { kind: "ok", items };
}

async function pollOnce(deps: CiGateDeps, api: string, repo: string, sha: string, token: string): Promise<PollResult> {
  const runsUrl = `${api}/repos/${repo}/actions/workflows/${CI_WORKFLOW_FILE}/runs?head_sha=${sha}&event=push&per_page=${PER_PAGE}`;
  const list = await getList(deps, runsUrl, token, "workflow_runs", `the ${CI_WORKFLOW_FILE} runs`);
  if (list.kind !== "ok") return list;
  const runs: CiRunSeen[] = [];
  const observations: CiJobObservation[] = [];
  for (const run of list.items) {
    if (!isObject(run) || !Number.isSafeInteger(run.id) || (run.id as number) <= 0 || typeof run.event !== "string" || typeof run.head_sha !== "string") {
      return { kind: "fatal", reason: `the ${CI_WORKFLOW_FILE} runs: a run without a numeric id, an event and a head_sha` };
    }
    const runId = run.id as number;
    // GitHub's schema gives head_branch as a string or null; any other type is a response the gate cannot read.
    if (!(typeof run.head_branch === "string" || run.head_branch === null)) {
      return { kind: "fatal", reason: `the ${CI_WORKFLOW_FILE} runs: run ${runId} has a head_branch that is neither a string nor null` };
    }
    // The same for the run's status and conclusion (review WR-10); a null status counts as not completed.
    for (const field of ["status", "conclusion"] as const) {
      if (!(typeof run[field] === "string" || run[field] === null)) {
        return { kind: "fatal", reason: `the ${CI_WORKFLOW_FILE} runs: run ${runId} has a ${field} that is neither a string nor null` };
      }
    }
    runs.push({
      id: runId,
      event: run.event,
      headSha: run.head_sha,
      headBranch: run.head_branch as string | null,
      status: run.status as string | null,
      conclusion: run.conclusion as string | null,
    });
    const jobsUrl = `${api}/repos/${repo}/actions/runs/${runId}/jobs?filter=latest&per_page=${PER_PAGE}`;
    const jobs = await getList(deps, jobsUrl, token, "jobs", `the jobs of run ${runId}`);
    if (jobs.kind !== "ok") return jobs;
    for (const job of jobs.items) {
      if (!isObject(job) || typeof job.name !== "string" || typeof job.status !== "string" || !(typeof job.conclusion === "string" || job.conclusion === null)) {
        return { kind: "fatal", reason: `the jobs of run ${runId}: a job without a name, a status and a conclusion` };
      }
      observations.push({
        runId,
        event: run.event,
        headSha: run.head_sha,
        jobName: job.name,
        status: job.status,
        conclusion: job.conclusion as string | null,
      });
    }
  }
  return { kind: "ok", runs, observations };
}

/** The runs and required-job states one poll saw, for the log line. A listed run with no jobs appears too. */
function seen(runs: readonly CiRunSeen[], observations: readonly CiJobObservation[]): string {
  if (runs.length === 0) return "seen: no runs";
  const parts = runs.map((run) => {
    const runState = run.status === "completed" ? `completed/${run.conclusion ?? "no conclusion"}` : (run.status ?? "no status");
    let anyMissing = false;
    const states = REQUIRED_CI_JOBS.map((job) => {
      const found = observations.filter((o) => o.runId === run.id && o.jobName === job);
      if (found.length === 0) {
        anyMissing = true;
        return `no ${job} job`;
      }
      return `${job} ${found.map(describeState).join(", ")}`;
    });
    const state = states.join(", ") + (anyMissing ? `, run ${runState}` : "");
    return `run ${run.id} (${run.event} ${run.headBranch ?? "no head branch"}, ${run.headSha.slice(0, 12)}) ${state}`;
  });
  return `seen: ${parts.join("; ")}`;
}

/**
 * Poll until the verdict is pass (0) or fail (1), or the deadline passes (1). Returns the exit code.
 * Validates the environment before any request.
 */
export async function runCiGate(deps: CiGateDeps): Promise<number> {
  const { env, log } = deps;
  const sha = env.GITHUB_SHA ?? "";
  const tag = env.GITHUB_REF_NAME ?? "";
  const repo = env.GITHUB_REPOSITORY ?? "";
  const token = env.GH_TOKEN ?? "";
  const apiRaw = env.GITHUB_API_URL === undefined || env.GITHUB_API_URL === "" ? "https://api.github.com" : env.GITHUB_API_URL;
  const problems: string[] = [];
  if (!SHA_RE.test(sha)) problems.push(`GITHUB_SHA ${JSON.stringify(sha)} is not 40 lowercase hex characters`);
  if (tag === "") problems.push("GITHUB_REF_NAME (the tag of this release run) is empty or unset");
  if (!REPOSITORY_RE.test(repo)) problems.push(`GITHUB_REPOSITORY ${JSON.stringify(repo)} is not owner/repo`);
  if (token === "") problems.push("GH_TOKEN is empty or unset");
  if (!apiRaw.startsWith("https://")) problems.push(`GITHUB_API_URL ${JSON.stringify(apiRaw)} does not start with https://`);
  if (problems.length > 0) {
    for (const p of problems) log(`FAIL ci-passed: ${p}`);
    log(RERUN_NEXT_STEP);
    return 1;
  }
  const api = apiRaw.replace(/\/+$/, "");
  const minutes = timeoutMinutes(env.CI_GATE_TIMEOUT_MINUTES, log);
  const deadline = deps.now() + minutes * 60_000;
  log(
    `ci-passed: waiting up to ${minutes} minutes for every ${REQUIRED_NAMES} job of a ${CI_WORKFLOW_FILE} push run on ${sha}, ` +
      `including a run from the push of ${tag}`,
  );
  let lastWait = `no ${CI_WORKFLOW_FILE} push run on ${sha} has been read yet`;
  for (let poll = 1; ; poll += 1) {
    const result = await pollOnce(deps, api, repo, sha, token);
    let pauseMs = POLL_SECONDS * 1000;
    if (result.kind === "fatal") {
      log(`FAIL ci-passed: ${result.reason}`);
      log(RERUN_NEXT_STEP);
      return 1;
    }
    if (result.kind === "transient") {
      lastWait = result.reason;
      if (result.rateLimitMs !== undefined) {
        pauseMs = Math.max(pauseMs, result.rateLimitMs);
        if (deps.now() + pauseMs > deadline) {
          log(
            `FAIL ci-passed: ${result.reason}, which ends after the deadline of ${minutes} minutes; ` +
              "no further request is sent while rate limited",
          );
          log(RERUN_NEXT_STEP);
          return 1;
        }
        log(`WAIT ci-passed (poll ${poll}): ${result.reason}; next request in ${seconds(pauseMs)} seconds`);
        await deps.sleep(pauseMs);
        continue;
      }
      log(`WAIT ci-passed (poll ${poll}): ${result.reason}`);
    } else {
      const v = ciGateVerdict(sha, tag, result.runs, result.observations);
      const line = `${v.reason} [${seen(result.runs, result.observations)}]`;
      if (v.verdict === "pass") {
        log(`PASS ci-passed: ${line}`);
        return 0;
      }
      if (v.verdict === "fail") {
        log(`FAIL ci-passed: ${line}`);
        log(v.remedy === "red" ? RED_CI_NEXT_STEP : RERUN_NEXT_STEP);
        return 1;
      }
      lastWait = v.reason;
      log(`WAIT ci-passed (poll ${poll}): ${line}`);
    }
    if (deps.now() >= deadline) {
      log(`FAIL ci-passed: timed out after ${minutes} minutes; still waiting because ${lastWait}`);
      log(RERUN_NEXT_STEP);
      return 1;
    }
    await deps.sleep(pauseMs);
  }
}

async function main(): Promise<void> {
  const fetchJson = async (url: string, token: string): Promise<{ status: number; body: unknown; headers: RateLimitHeaders }> => {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "grugops-release-ci-gate",
      },
      signal: AbortSignal.timeout(30_000),
    });
    // Exactly these three response headers are read, for ok and non-ok responses alike, so getList
    // can tell a rate limit from a refusal. Nothing else from the response headers is kept.
    const headers: RateLimitHeaders = {
      retryAfter: res.headers.get("retry-after"),
      rateLimitRemaining: res.headers.get("x-ratelimit-remaining"),
      rateLimitReset: res.headers.get("x-ratelimit-reset"),
    };
    if (!res.ok) {
      await res.body?.cancel();
      return { status: res.status, body: null, headers };
    }
    return { status: res.status, body: await res.json(), headers };
  };
  const code = await runCiGate({
    env: process.env,
    fetchJson,
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    now: () => Date.now(),
    log: (line) => console.log(line),
  });
  process.exitCode = code;
}

if (isEntrypoint(import.meta.url)) {
  main().catch((err: unknown) => {
    console.log(`FAIL ci-passed: ${(err as Error).message}`);
    console.log(RERUN_NEXT_STEP);
    process.exitCode = 1;
  });
}
