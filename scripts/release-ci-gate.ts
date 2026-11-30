// release-ci-gate.ts — the release gate that ordinary CI passed on the tagged commit (phase 46, plan
// 46-13; INST-07, review WR-03, D-04).
//
//   node scripts/release-ci-gate.js
//     exit 0 — every `test (ubuntu-latest)` job of a `ci` workflow run (event push) on GITHUB_SHA
//              has completed and concluded `success`, and at least one such job exists.
//     exit 1 — such a job concluded otherwise, the wait ran out, the environment is not valid, or the
//              GitHub API refused a request or answered in a shape this script does not read.
//
// It reads GITHUB_SHA, GITHUB_REPOSITORY and GITHUB_API_URL (GitHub sets all three in every run
// step), GH_TOKEN (the job's read-only token, passed on an `env:` line) and an optional
// CI_GATE_TIMEOUT_MINUTES (an integer from 1 to 55; anything else means the default of 50).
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
// WHY THE UBUNTU JOB AND NOT THE RUN'S CONCLUSION. Every `ci` run on main concludes `failure`
// today, because its `test (windows-latest)` leg fails, and that leg is out of phase 46's scope
// (46-CONTEXT: CAP-02, HOST-02). A gate on the run's conclusion would refuse every release. The
// gate therefore requires the `test (ubuntu-latest)` job, the one that runs the suite this
// project's release depends on, and ignores the windows leg.
//
// WHY THE ACTIONS API AND `actions: read`. The check-runs list for a commit mixes the jobs of the
// release run with the jobs of the ci runs, and the two share job names (`packed-install / ...`).
// Asking the Actions API for runs of the workflow file `ci.yml` on this commit, then for each run's
// latest-attempt jobs, names the source unambiguously. Those two endpoints need `actions: read`,
// which the release workflow grants to the `ci-passed` job alone.
//
// WHY IT WAITS. ci.yml runs on every push, tags included, so the tag push starts a ci run at the
// same moment as the release run, and the main push started one earlier only when this commit was
// the pushed tip. Both count, and under the strict rule (WHAT COUNTS) the gate now always waits for
// the tag-push run as well, even when the main-push run is already green. The ubuntu test job took 36 minutes in the tag-push run of
// 2026-11-29, so the gate polls every 30 seconds for up to 50 minutes (the job's own timeout is
// 60). A network error or an HTTP 5xx is waited out; any other refusal fails at once, because a
// wrong token or a missing permission will not fix itself.
//
// WHAT COUNTS. Only observations whose run is on this exact commit, whose event is `push` and
// whose job is `test (ubuntu-latest)`. The gate passes only when every counted job has completed
// with `success` (review WR-05, the strict rule the maintainer chose at UAT test 4). A queued or
// running counted job holds the gate even next to a success, because that run can still go red:
// in the normal flow the main-push run is green before the tag-push run on the same commit
// finishes, and a pass on the first success would never read the second. A counted job that
// completed with any other conclusion fails the gate at once, even next to a success. The windows
// leg is not counted, so it never holds the gate and never fails it. A run is seen only once its
// jobs are listed, and GitHub lists a run's jobs from the moment the run exists: run 46276278011
// and its ubuntu job were both created at 2026-11-29T15:04:03Z. The gates job runs before this
// one, 27 seconds in release run 46276277925, so the tag-push run is listed by the first poll. A
// list longer than one page is refused rather than judged in part, because the part not read
// could hold the failure.
//
// THE TOKEN. It is read from GH_TOKEN and handed to fetchJson as its own argument, which sends it
// only in the Authorization header. It never enters a URL or a logged line; a unit test asserts
// both.
// ---------------------------------------------------------------------------------------------

import { isEntrypoint } from "./is-entry.js";

/** The workflow file whose result the release requires. */
export const CI_WORKFLOW_FILE = "ci.yml";

/** The one job of that workflow that must have concluded `success` on the tagged commit. */
export const REQUIRED_CI_JOB = "test (ubuntu-latest)";

/** Seconds between polls while the required job has not finished. */
export const POLL_SECONDS = 30;

/** Minutes the gate waits for the required job before it fails. The ci-passed job's timeout is 60. */
export const DEFAULT_TIMEOUT_MINUTES = 50;

/** The largest CI_GATE_TIMEOUT_MINUTES honored, so the gate always reports before its job times out. */
const MAX_TIMEOUT_MINUTES = 55;

/** The most items one list request returns; a longer list is refused (see WHAT COUNTS). */
const PER_PAGE = 100;

const SHA_RE = /^[0-9a-f]{40}$/;
const REPOSITORY_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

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

export interface CiGateVerdict {
  verdict: CiGateVerdictKind;
  reason: string;
}

/** Everything runCiGate touches outside itself, injected so the tests need no network and no real time. */
export interface CiGateDeps {
  env: Record<string, string | undefined>;
  /** GET `url` with `token` in the Authorization header. Throws on a network error. */
  fetchJson(url: string, token: string): Promise<{ status: number; body: unknown }>;
  sleep(ms: number): Promise<void>;
  now(): number;
  log(line: string): void;
}

const describeState = (o: CiJobObservation): string =>
  o.status === "completed" ? `completed/${o.conclusion ?? "no conclusion"}` : o.status;

/**
 * The verdict for `sha` over `observations`, under the strict rule (review WR-05, chosen by the
 * maintainer at UAT test 4). Counted: headSha equals sha, event is `push`, job is REQUIRED_CI_JOB.
 * Any counted job completed with a conclusion other than `success` → fail; no counted job → wait;
 * any counted job not yet completed → wait, even next to a success, because that run can still go
 * red; otherwise every counted job completed `success` → pass.
 */
export function ciGateVerdict(sha: string, observations: readonly CiJobObservation[]): CiGateVerdict {
  const counted = observations.filter((o) => o.headSha === sha && o.event === "push" && o.jobName === REQUIRED_CI_JOB);
  const bad = counted.filter((o) => o.status === "completed" && o.conclusion !== "success");
  if (bad.length > 0) {
    const named = bad.map((o) => `run ${o.runId} concluded ${o.conclusion ?? "with no conclusion"}`).join("; ");
    return { verdict: "fail", reason: `${REQUIRED_CI_JOB} on ${sha}: ${named}` };
  }
  if (counted.length === 0) {
    return { verdict: "wait", reason: `no ${CI_WORKFLOW_FILE} push run on ${sha} has a ${REQUIRED_CI_JOB} job yet` };
  }
  const good = counted.filter((o) => o.status === "completed" && o.conclusion === "success");
  const pending = counted.filter((o) => o.status !== "completed");
  if (pending.length > 0) {
    const states = pending.map((o) => `run ${o.runId} ${describeState(o)}`).join("; ");
    if (good.length > 0) {
      const runs = good.map((o) => `run ${o.runId}`).join(", ");
      return {
        verdict: "wait",
        reason: `${REQUIRED_CI_JOB} on ${sha} succeeded in ${runs}; waiting for the same job on the same commit in ${states}`,
      };
    }
    return { verdict: "wait", reason: `${REQUIRED_CI_JOB} on ${sha} has not finished: ${states}` };
  }
  return { verdict: "pass", reason: `${REQUIRED_CI_JOB} on ${sha} concluded success in every counted run: ${good.map((o) => o.runId).join(", ")}` };
}

/** The deadline in minutes: CI_GATE_TIMEOUT_MINUTES when it is an integer from 1 to 55, else the default. */
function timeoutMinutes(raw: string | undefined, log: (line: string) => void): number {
  if (raw === undefined) return DEFAULT_TIMEOUT_MINUTES;
  if (/^[0-9]+$/.test(raw)) {
    const n = Number(raw);
    if (n >= 1 && n <= MAX_TIMEOUT_MINUTES) return n;
  }
  log(`note: CI_GATE_TIMEOUT_MINUTES=${JSON.stringify(raw)} is not an integer from 1 to ${MAX_TIMEOUT_MINUTES}; using ${DEFAULT_TIMEOUT_MINUTES}`);
  return DEFAULT_TIMEOUT_MINUTES;
}

/** One poll's outcome: observations, a wait-worthy transient problem, or a fatal one. */
type PollResult = { kind: "ok"; observations: CiJobObservation[] } | { kind: "transient"; reason: string } | { kind: "fatal"; reason: string };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** GET one list endpoint and return its array under `key`, or a transient/fatal problem. */
async function getList(
  deps: CiGateDeps,
  url: string,
  token: string,
  key: string,
  what: string,
): Promise<{ kind: "ok"; items: unknown[] } | { kind: "transient"; reason: string } | { kind: "fatal"; reason: string }> {
  let res: { status: number; body: unknown };
  try {
    res = await deps.fetchJson(url, token);
  } catch (err) {
    return { kind: "transient", reason: `network error reading ${what}: ${(err as Error).message}` };
  }
  if (res.status >= 500 && res.status <= 599) return { kind: "transient", reason: `HTTP ${res.status} reading ${what}` };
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
  const runs = await getList(deps, runsUrl, token, "workflow_runs", `the ${CI_WORKFLOW_FILE} runs`);
  if (runs.kind !== "ok") return runs;
  const observations: CiJobObservation[] = [];
  for (const run of runs.items) {
    if (!isObject(run) || !Number.isSafeInteger(run.id) || (run.id as number) <= 0 || typeof run.event !== "string" || typeof run.head_sha !== "string") {
      return { kind: "fatal", reason: `the ${CI_WORKFLOW_FILE} runs: a run without a numeric id, an event and a head_sha` };
    }
    const runId = run.id as number;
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
  return { kind: "ok", observations };
}

/** The runs and required-job states one poll saw, for the log line. */
function seen(observations: readonly CiJobObservation[]): string {
  const runIds = [...new Set(observations.map((o) => o.runId))];
  if (runIds.length === 0) return "seen: no runs";
  const parts = runIds.map((id) => {
    const required = observations.filter((o) => o.runId === id && o.jobName === REQUIRED_CI_JOB);
    const first = observations.find((o) => o.runId === id) as CiJobObservation;
    const state = required.length === 0 ? `no ${REQUIRED_CI_JOB} job yet` : required.map(describeState).join(", ");
    return `run ${id} (${first.event}, ${first.headSha.slice(0, 12)}) ${state}`;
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
  const repo = env.GITHUB_REPOSITORY ?? "";
  const token = env.GH_TOKEN ?? "";
  const apiRaw = env.GITHUB_API_URL === undefined || env.GITHUB_API_URL === "" ? "https://api.github.com" : env.GITHUB_API_URL;
  const problems: string[] = [];
  if (!SHA_RE.test(sha)) problems.push(`GITHUB_SHA ${JSON.stringify(sha)} is not 40 lowercase hex characters`);
  if (!REPOSITORY_RE.test(repo)) problems.push(`GITHUB_REPOSITORY ${JSON.stringify(repo)} is not owner/repo`);
  if (token === "") problems.push("GH_TOKEN is empty or unset");
  if (!apiRaw.startsWith("https://")) problems.push(`GITHUB_API_URL ${JSON.stringify(apiRaw)} does not start with https://`);
  if (problems.length > 0) {
    for (const p of problems) log(`FAIL ci-passed: ${p}`);
    return 1;
  }
  const api = apiRaw.replace(/\/+$/, "");
  const minutes = timeoutMinutes(env.CI_GATE_TIMEOUT_MINUTES, log);
  const deadline = deps.now() + minutes * 60_000;
  log(`ci-passed: waiting up to ${minutes} minutes for ${REQUIRED_CI_JOB} of a ${CI_WORKFLOW_FILE} push run on ${sha}`);
  let lastWait = `no ${CI_WORKFLOW_FILE} push run on ${sha} has been read yet`;
  for (let poll = 1; ; poll += 1) {
    const result = await pollOnce(deps, api, repo, sha, token);
    if (result.kind === "fatal") {
      log(`FAIL ci-passed: ${result.reason}`);
      return 1;
    }
    if (result.kind === "transient") {
      lastWait = result.reason;
      log(`WAIT ci-passed (poll ${poll}): ${result.reason}`);
    } else {
      const v = ciGateVerdict(sha, result.observations);
      const line = `${v.reason} [${seen(result.observations)}]`;
      if (v.verdict === "pass") {
        log(`PASS ci-passed: ${line}`);
        return 0;
      }
      if (v.verdict === "fail") {
        log(`FAIL ci-passed: ${line}`);
        return 1;
      }
      lastWait = v.reason;
      log(`WAIT ci-passed (poll ${poll}): ${line}`);
    }
    if (deps.now() >= deadline) {
      log(`FAIL ci-passed: timed out after ${minutes} minutes; still waiting because ${lastWait}`);
      return 1;
    }
    await deps.sleep(POLL_SECONDS * 1000);
  }
}

async function main(): Promise<void> {
  const fetchJson = async (url: string, token: string): Promise<{ status: number; body: unknown }> => {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "grugops-release-ci-gate",
      },
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) {
      await res.body?.cancel();
      return { status: res.status, body: null };
    }
    return { status: res.status, body: await res.json() };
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
    process.exitCode = 1;
  });
}
