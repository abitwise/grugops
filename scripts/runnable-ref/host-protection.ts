// host-protection.ts — the read-only git-host protection check (Phase 33.1, D-19).
//
// WHY THIS EXISTS. The git host is the hard floor for merge and deploy (D-19): branch protection
// or rulesets on the protected branches, and a production deployment environment with required
// reviewers, are what actually stop an unreviewed merge or an unapproved deploy. grugops does not
// configure the host and never will from this file. It only REPORTS whether the branch floor is in
// place, so the gate (workflow 05) and the release (workflow 12) can record the answer honestly
// instead of assuming it. It does not read the production environment (decision 33.1 D-31, Q4): that
// line always reads `UNKNOWN - verify`, by design, and the release relies on the named human's
// confirmation for the deploy floor.
//
// WHAT IT REPORTS. First, the repository it inspected: `repository <owner>/<name>`, the
// `full_name` of the `repos/{owner}/{repo}` answer (as gh resolved `{owner}/{repo}`), or
// `repository UNKNOWN - verify — <reason>` when the host was not asked or did not name it (re-review
// WR-04, plan 33.1-25). Then one line per inspected branch, the environment line, and one summary
// line, `HOST-PROTECTION: <p> protected, <u> unprotected, <k> UNKNOWN - verify; production environment
// not checked (UNKNOWN - verify by design)`, whose three counts are over branch targets only. Each
// branch line carries exactly one of three words:
//   `protected`         — every row of the canonical branch table (`BRANCH_FLOOR`) is positively
//                         shown by the host, from rules the checked account cannot bypass
//   `unprotected`       — the host answered, and at least one row is read and not met
//   `UNKNOWN - verify`  — anything else: no `gh`, no auth, no permission, an unmeasured status,
//                         an ambiguous answer, or output this check cannot parse
// The environment line always carries `UNKNOWN - verify`, by design (33.1 D-31 Q4). It is not a
// verdict, and it is not counted in the summary or the exit code.
// `BRANCH_FLOOR` and `ENVIRONMENT_FLOOR` (the production list, requirement strings only, never read
// from the host) are the git-host setup checklist in install/README.md §5, one row per checklist
// line, byte for byte (a test binds each table to its list, both ways).
// The check NEVER answers `protected` without positive evidence. When in doubt the answer is
// `UNKNOWN - verify` (project rule: never fabricate a passing gate).
//
// THE REPOSITORY (re-review WR-04, plan 33.1-25, D-19). The run is about a named repository only
// when the `repos/{owner}/{repo}` answer is a 200 object whose `full_name` is a plain `owner/name`
// (usableRepositoryName) and whose `url` is a canonical repository endpoint (readApiUrl, the one url
// authority: exactly its own parsed form, https, no query or fragment, api.github.com or a GitHub
// Enterprise Server `/api/v3` prefix, owner and name with no percent-encoding; red-team B3 of plan
// 33.1-25) naming exactly that owner and name (repositoryIdentity, the one authority; the same url
// is what every host url naming a repository is compared with). Otherwise
// every branch target (the default branch, each `--branch`) is `UNKNOWN - verify` with the reason,
// the run exits 2, and no further endpoint is asked.
//
// TARGETS. The default branch always; `main` and `master` when the host says they exist (a 404
// omits them, any other answer reports them as `UNKNOWN - verify`); each `--branch <name>`
// (repeatable). The environment line names one production deployment environment, which the check
// does not read (below). A name the same run saw answered as ANOTHER branch (a renamed branch's old
// name), or did not show to exist (the probe's 404 or any other answer that names no such branch),
// is never judged and never evidence: a `--branch` of that name, or a branch whose classic answer is
// about another branch, is `UNKNOWN - verify` on every row (contradictedName).
//
// BRANCH EVIDENCE: ONE CANONICAL TABLE (plan 33.1-17, CR-01). `BRANCH_FLOOR` below is the branch
// floor, one row per item of the branch checklist in install/README.md §5 ("Git-host setup
// checklist"), whose requirement strings it carries byte for byte (a test binds the two). A branch
// is `protected` only when EVERY row is positively shown; no code path outside the table produces
// `protected` for a branch. The rows, in table order: a pull request is required; at least one
// approving review is required; stale approvals are dismissed when new commits are pushed; the most
// recent push must be approved; force pushes are blocked; deletions are restricted; and the
// qualifier, no_bypass. The two stale-approval rows were added by 33.1 D-33 (d), which resolved
// D-31 Q2's "and/or" as both: each reads one boolean through ACCEPT.enabledFlag (true held, false
// failed, anything else, absent included, unknown), on the ruleset arm as the pull_request rule's
// `parameters.dismiss_stale_reviews_on_push` and `parameters.require_last_push_approval`, and on
// the classic arm as `required_pull_request_reviews.dismiss_stale_reviews` and
// `required_pull_request_reviews.require_last_push_approval` (field names confirmed on
// docs.github.com, the REST rules and branch-protection pages, 2026-10-02 and again 2026-10-05).
// Each row is read from two arms, each read at most once per branch:
//   - the ruleset arm, `rules/branches/<b>` (the active rules from every ruleset that applies).
//     Read in full (200, a JSON array, no `Link` naming a further page), read partially (a further
//     page exists: then no ruleset's rules are shown to agree on their source, so no ruleset binds;
//     red-team B2 of plan 33.1-24), or not read (any other answer, which is quoted).
//   - the classic arm, `branches/<b>/protection`, asked only when the ruleset arm leaves some row
//     not shown, and always for the branch `--pr-base` names. 200 with a protection record
//     (ACCEPT.classicProtectionRecord: an enforce_admins object with a boolean `enabled`, and no `message` or `protected` key) → its body is read field
//     by field; a 200 that is not a record is not readable (a `url` that is present must be read by
//     readApiUrl and name this branch's protection endpoint under the repository the
//     `repos/{owner}/{repo}` answer's own `url` names, same host included; an absent `url` is not
//     required). 404 `Branch not protected`
//     (what an admin sees) → the host shows no classic protection. 404 `Not Found` (what a
//     non-admin sees, protected or not) → ask `branches/<b>`: `.protected === false` about the
//     branch asked for → no classic protection; `.protected === true` → classic protection exists
//     but its rules are not readable with this token; an answer about another branch → the whole
//     branch is `UNKNOWN - verify`. Anything else → not readable, quoting the status. A protection
//     body for a branch the main/master probe read as `protected` false, or as any present value
//     that is not a boolean (ACCEPT.branchProtectedFlag) → the whole branch is `UNKNOWN - verify`
//     (the same run contradicts itself); an absent `protected` stays neutral. A branch the probe
//     read as `protected` true whose rule list, read in full, names no rule and whose classic
//     endpoint reports none is `UNKNOWN - verify` too, never `unprotected`.
//     (Measured endpoint behaviour: 33.1-RESEARCH.md § Q4.)
// Each arm gives each row one of three states: `held` (positively shown), `failed` (read, and not
// shown) or `unknown` (not readable). THE UNION RULE: GitHub enforces rulesets and classic branch
// protection together, and when rules are aggregated "the most restrictive version of the rule
// applies" (docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/
// managing-rulesets/about-rulesets). So a row is `held` when EITHER arm shows it, `failed` only
// when BOTH arms were read and neither shows it, and `unknown` otherwise. A weak arm never weakens
// a strong one, and a row neither arm can read never counts as shown. On the ruleset arm a row not
// shown is `failed` only when the rule list was read in full (a later page may carry the rule).
// THE ONE READER (plan 33.1-22, D-30). Every host value that can make a row `held`, or a source
// `binds`, is read through readFact(value, ACCEPT.<name>), and every other host field through
// hostField(value, key). The ACCEPT table is checked when the module loads: no entry reads an
// absent or null value as `held`, and an entry reads absence as `failed` only with a written reason.
// A test census (host-protection-floor.test.ts) holds that no host field is read anywhere else.
// THE ABSENT-FIELD MAPPING: a field that is missing or of an unexpected type is never read as its
// safe default. An approval count must be a safe integer >= 1 to show the approval row; the integer
// 0 does not show it; a missing, negative, fractional or unsafe count is `unknown`. An entry of the
// rule list that is not an object with a string `type` shows nothing and makes the list read
// partially, so a row no readable rule shows is `unknown`, not `failed`. On a
// classic 200 body, `allow_force_pushes` / `allow_deletions` must be objects with
// `enabled === false` to show their row (`enabled === true` → `failed`, anything else →
// `unknown`). A classic 200 body with no `required_pull_request_reviews` key is `failed` for the
// pull-request, approval and both stale-approval rows: whether GitHub omits the key when reviews are
// off is observed behaviour, not documented, and `failed` is fail-safe because neither `failed` nor
// `unknown` is ever `held`. A stale-approval setting that is absent inside a present
// required_pull_request_reviews (or inside a pull_request rule's parameters) is `unknown`, never
// `failed` (33.1 D-33 (d)).
// BYPASS (plan 33.1-19, D-30). The floor must hold against the account the check runs under,
// which is usually the account the agent works under. A source shows an item only when that
// account cannot bypass it. Ruleset arm: each rule that could show an item names its ruleset by
// `ruleset_id`; an id that is not a safe positive integer is never put in a path and the rule
// shows nothing. Each distinct id is read once per run through `rulesets/<id>`, at most
// MAX_RULESET_READS per branch (the rest show nothing). The rule binds only when that read is a
// 200 about the same ruleset reporting `enforcement: "active"`, `target: "branch"` (any other or
// absent value of either is not readable), `source` and `source_type` agreeing with the rule list's
// `ruleset_source` and `ruleset_source_type` for that id (a disagreement, or either side absent or
// garbled, is not readable), the agreed `source` naming the repository this run proved (a
// `Repository` source is exactly its owner/name, an `Organization` source exactly its owner, and
// with no source type on either side only the owner/name counts; any other type is not readable:
// sourceNotThisRepository, red-team B1 of plan 33.1-25), and `current_user_can_bypass: "never"`; `always`,
// `pull_requests_only` and `exempt` are read as bypassable; any other answer is not readable. So
// an item is `held` on the ruleset arm when at least one binding rule shows it. Classic arm: the
// body binds only with `enforce_admins.enabled === true` (`false` is read as bypassable, since a
// 200 from the protection endpoint shows the account reads it as an administrator; anything else
// is not readable), and for the review items (the pull-request, approval and both stale-approval
// items, `reviewItem: true`) only with
// `bypass_pull_request_allowances` present and listing no user, team or app (a non-empty list is not
// readable: the check cannot tell whether the account is listed; a missing key is not readable
// either, per D-30, and is never read as "no allowance"). The last row of
// the table, `no_bypass`, is the qualifier: `held` when every item is held (each item already
// counts only binding sources), `failed` when an item fails and a source that would show it was
// read as bypassable, `unknown` otherwise; its evidence names each bypassable or unreadable source.
// THE NO-BYPASS LINE (33.1 D-31 Q1, `q1-narrow-line`, plan 33.1-42). Its requirement is "does not
// let the account the agent works under bypass it", which is what both arms measure. D-31's rule is
// that the line states what the ruleset arm measures, and the ruleset arm reads only
// `current_user_can_bypass`, which is about the account the check runs under. So the option's
// example clause "and applies to administrators" is not part of the line: on a ruleset the check
// reads nothing about administrators. The classic arm still binds only with
// `enforce_admins.enabled === true`, and install/README.md §5 says so and asks the user to keep the
// administrator role off a ruleset's bypass list.
// THE INTEGRATION BASE (`--pr-base <name>`, plan 51-02, BRANCH-03, 51 D-01 to D-05). The named branch is
// judged like a `--branch` name, and one more line says whether agent work may be pushed under
// `delivery.model: integration-branch` while a human merges it into this base:
//   `integration-base <name>: met`                          every fact below is read and true
//   `integration-base <name>: not met — <reasons>`          at least one is read and is not
//   `integration-base <name>: UNKNOWN - verify — <reasons>` none is shown to fail, and at least one is unread
// The facts: a pull request is required, force pushes are blocked and deletions are restricted, each from a
// source this account cannot bypass (the rows above, read once); and the base takes a merge commit: the
// repository's `allow_merge_commit`, `allowed_merge_methods` of every pull_request rule, no
// required_linear_history rule, `merge_method` of a merge_queue rule, and classic
// `required_linear_history.enabled`. The classic arm is therefore always asked for this one branch.
// An approval row that is not held never changes the word; it is listed after `report only:` with the
// sentence that the host then does not prevent an agent on the same account from merging the pull request.
// The flag changes no verdict of the table, no count and no exit code. Read the line, not the exit code: a
// base with 0 required approvals reads `unprotected` and can read `met`.
// NOT SEEN: GitHub documents no field for allowed merge methods in classic branch protection, so a conflict
// that only such a setting would show is not reported (assumption A1 of 51-RESEARCH.md).
// THE VERDICT: every row `held` → protected; any row `failed` → unprotected; otherwise
// UNKNOWN - verify. The reason names each row that is not held with the evidence from both arms;
// a protected reason names which arm showed each row. `--json` publishes the table
// (`floor.branch`) and, per branch target, one `facts` entry per row.
//
// THE PRODUCTION ENVIRONMENT: NOT READ, BY DESIGN (33.1 D-31, Q4 `q4-narrow-scope`, plan 33.1-41).
// Earlier rounds read the environments list, its reviewer rules, its branch policy and the
// protected-branch list, and every round found missing or unrelated evidence read as proof there
// (brief 33.1-GAP-PLANNING-BRIEF.md DC-1). The named human chose to narrow the check: it answers
// `protected` only for the branch checklist. The environment line (environmentByDesign) always reads
// `UNKNOWN - verify`, by design. It names the environment and where the name came from, says the
// check does not read it, and points at the production checklist in install/README.md §5, whose
// lines the human confirms where §5 says each can be seen, not only in the environment's settings
// (plan 43.1-13, review finding WR-09). No gh call asks about environments or the
// protected-branch list. `ENVIRONMENT_FLOOR` keeps the production checklist's requirement strings
// only, for `--json` `floor.environment` and one `unknown` fact per row.
// The name is `--env <name>`,
// else the last entry of `environments` in `.grugops/factory.config.json`, else the last entry in
// `agent-factory/config/factory.config.json` (both relative to the working directory; an
// unparseable file or a non-array value falls through, and so does a candidate that is not a
// regular file of at most 1 MiB, such as a FIFO, a directory or a device, which is never opened:
// readConfigText, brief DC-3), else `production`. The line names the source.
//
// READ-ONLY BY CONSTRUCTION. Every call goes through runGh(), and there are exactly two argv
// shapes: `gh auth status` and `gh api --method GET -i <path>`. No field flag is ever passed
// (`gh api` switches to POST when a field is given), and the method is pinned to GET. A query
// (`?per_page=100`) is part of the path, never a field flag.
//
// The D-12 contract (uniform across all kit-shipped runnables):
//   node tools/grugops/host-protection.js [--json] [--branch <name>]... [--pr-base <name>] [--env <name>]
//     exit 0 → every inspected branch is `protected`
//     exit 1 → at least one branch is `unprotected`
//     exit 2 → no branch `unprotected`, but at least one `UNKNOWN - verify`, or the check could not
//              run (bad usage included: an unknown argument, or `--branch`, `--env`, `--pr-base` or
//              `--gh-script` with no value, is refused before any gh call, IN-04). Exit 2 is never a pass.
//     The environment line reads `UNKNOWN - verify` by design (33.1 D-31) and does not change the
//     exit code: the production environment is not checked, whatever the exit code says.
//     stdout → human-readable lines in CLEAR PROFESSIONAL VOICE (the audit trail)
//     stdout → the first line names the repository inspected (`repository <owner>/<name>`, or
//              `repository UNKNOWN - verify — <reason>`); a run that cannot name it reports every
//              branch `UNKNOWN - verify` and exits 2
//     stdout → one line per branch, then the environment line, then the summary line
//              `HOST-PROTECTION: <p> protected, <u> unprotected, <k> UNKNOWN - verify; production
//              environment not checked (UNKNOWN - verify by design)`, counting branches only
//     stdout → with --pr-base, the integration-base line between the environment line and the summary
//     stdout → with --json, a { ok, repository, floor: { branch, environment }, targets: [{ kind,
//              name, verdict, reason, facts }], calls } block after the human lines; `repository`
//              is the inspected `owner/name` or null; `floor.branch` and
//              `floor.environment` are the BRANCH_FLOOR and ENVIRONMENT_FLOOR requirement strings
//              in table order, every target carries `facts` (one { id, requirement, state,
//              evidence } per row of its table; the environment's facts are each `unknown`, with
//              the evidence `not read by design (33.1 D-31)`), and `calls` is the argv of every gh
//              call, so a recorded note shows how each verdict was reached. With --pr-base the block
//              also holds `integration_base: { name, state, reasons, report_only }`
//     stdout → arrives whole on a pipe: the run sets the exit code and ends, it does not exit while
//              output is still queued (WR-04)
//
// TEST SEAM. `--gh-script <path>` runs `node <path> <args…>` in place of `gh`. It exists so the
// test suite can drive a Node stub instead of the network; the gate and release workflows never
// pass it, and --json shows every call it answered.
//
// This file imports node: builtins ONLY: the installer copies the compiled .js alone into the
// host repository (tools/grugops/host-protection.js), where no node_modules and no central kit
// are present.
//
// VOICE DISCIPLINE (CLAUDE.md hard rule): every string this routine emits is clear professional
// English. This is a safety surface.

import { spawnSync } from "node:child_process";
import { closeSync, constants as fsConstants, existsSync, fstatSync, openSync, readSync, statSync, writeSync, type BigIntStats } from "node:fs";
import { join } from "node:path";

// An unexpected failure must never surface as exit 1, which the contract reserves for "at least
// one target is unprotected". Anything thrown is the "could not run" answer: exit 2.
// The message is printed through printable() (IN-04): it may carry host text.
// The line is written SYNCHRONOUSLY before the exit (WR-04, plan 33.1-41): stdout to a pipe is
// asynchronous on darwin, and an immediate exit drops a line still queued there.
process.on("uncaughtException", (err) => {
  writeAllSync(1, `HOST-PROTECTION: the check could not run (${err instanceof Error ? printable(err.message) : hostText(err)}) — UNKNOWN - verify\n`);
  process.exit(2);
});

// Write all of `text` to file descriptor `fd` before returning (WR-04). libuv puts a pipe on stdout
// into non-blocking mode, so a write to a pipe whose reader is slow can be refused with EAGAIN; the
// rest is retried every 10 ms for at most 30 s. Any other error, or the deadline, ends the attempt
// quietly: this runs on the way to an exit and must not throw.
function writeAllSync(fd: number, text: string): void {
  const buf = Buffer.from(text, "utf8");
  const pause = new Int32Array(new SharedArrayBuffer(4));
  const deadline = Date.now() + 30_000;
  let off = 0;
  while (off < buf.length) {
    try {
      off += writeSync(fd, buf, off, buf.length - off);
    } catch (e) {
      if (!(e instanceof Error && "code" in e && e.code === "EAGAIN") || Date.now() > deadline) return;
      Atomics.wait(pause, 0, 0, 10);
    }
  }
}

type Verdict = "protected" | "unprotected" | "UNKNOWN - verify";

// One row's state on one arm, or combined across both: positively shown, read and not shown, or
// not readable.
type FactState = "held" | "failed" | "unknown";

interface Fact {
  id: string;
  requirement: string;
  state: FactState;
  evidence: string;
}

interface Target {
  kind: "branch" | "environment";
  name: string;
  verdict: Verdict;
  reason: string;
  facts?: Fact[]; // present on every branch and environment target
  // The rules this branch was judged by. Present only when branchVerdict judged the branch, so its absence
  // means that nothing the host said counts as evidence about it. Internal: never printed or published.
  rulesetArm?: RulesetArm;
  // The same run's answers about this branch disagree (probeContradictsBody, probeContradictsNone). Internal.
  disagrees?: true;
}

interface ApiResult {
  status: number | undefined; // undefined → the status line could not be read
  body: unknown; // undefined → no parseable JSON body
  next: boolean; // the response names a further page (Link rel="next")
  problem: string | undefined; // why the call could not be read, when it could not
}

// --- args: one loop, every argument read or refused (IN-04, plan 33.1-41) ----------------------
// Mirrors install/install.ts's argument loop. `--json` takes no value. `--branch`, `--env`,
// `--pr-base` and `--gh-script` each take one, as `--flag value` or `--flag=value`. A value that is
// absent, empty, or (in the two-token form) starts with `-` is bad usage, and so is any other argument:
// before this loop `--brnach release` was ignored, so the run could exit 0 without inspecting the branch the
// caller meant, and `--env -x` dropped its value silently. A bad command line is refused with exit 2
// before any gh call (at the bad-usage check above the main flow, where printable() is ready).
// `--branch` repeats; a repeated `--env`, `--pr-base` or `--gh-script` keeps the last value.
// `--pr-base <name>` (plan 51-02, BRANCH-03) names the branch that `integration-branch` work is merged
// into by a human. It is judged like a `--branch` name and gets one more line, the integration-base
// reading (integrationBase). Every flag has its own arm in the chain below, `--gh-script` too, so a flag
// that is only added to VALUE_FLAGS can never set the test seam.
const USAGE = "node tools/grugops/host-protection.js [--json] [--branch <name>]... [--pr-base <name>] [--env <name>]";
const VALUE_FLAGS = ["--branch", "--env", "--pr-base", "--gh-script"] as const;
let wantJson = false;
const extraBranches: string[] = [];
let envFlag: string | undefined;
let prBase: string | undefined;
let ghScript: string | undefined;
let usageError: string | undefined;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--json") {
    wantJson = true;
    continue;
  }
  const flag = VALUE_FLAGS.find((f) => a === f || a.startsWith(`${f}=`));
  if (flag === undefined) {
    usageError = `unknown argument: ${a}`;
    break;
  }
  const twoToken = a === flag;
  const value = twoToken ? argv[++i] : a.slice(flag.length + 1);
  if (value === undefined || value === "" || (twoToken && value.startsWith("-"))) {
    usageError = `${flag} needs a value (${flag} <value>, or ${flag}=<value> for a value that begins with -)`;
    break;
  }
  if (flag === "--branch") extraBranches.push(value);
  else if (flag === "--env") envFlag = value;
  else if (flag === "--pr-base") prBase = value;
  else if (flag === "--gh-script") ghScript = value;
}
// The named base is a branch target like any `--branch` name, listed once.
if (prBase !== undefined && !extraBranches.includes(prBase)) extraBranches.push(prBase);

// --- the one gh launcher ------------------------------------------------------------------------
const calls: string[][] = [];

function runGh(args: string[]): { status: number | null; stdout: string; spawnError: string | undefined } {
  calls.push([...args]);
  const options = {
    shell: false,
    encoding: "utf8" as const,
    timeout: 20000,
    env: { ...process.env, GH_PROMPT_DISABLED: "1", GH_NO_UPDATE_NOTIFIER: "1" },
  };
  const r =
    ghScript === undefined
      ? spawnSync("gh", args, options)
      : spawnSync(process.execPath, [ghScript, ...args], options);
  return {
    status: r.status,
    stdout: typeof r.stdout === "string" ? r.stdout : "",
    spawnError: r.error === undefined ? undefined : r.error.message,
  };
}

// GET one REST path. The status comes from the first `HTTP/<version> <3 digits>` line of the
// header block, the body is the JSON after the first blank line (CRLF or LF). Any failure to read
// either is reported as a problem, which every caller maps to `UNKNOWN - verify`.
function apiGet(path: string): ApiResult {
  const r = runGh(["api", "--method", "GET", "-i", path]);
  if (r.spawnError !== undefined) {
    return { status: undefined, body: undefined, next: false, problem: `gh could not be run (${r.spawnError})` };
  }
  const split = /\r?\n\r?\n/.exec(r.stdout);
  const head = split === null ? r.stdout : r.stdout.slice(0, split.index);
  const rest = split === null ? "" : r.stdout.slice(split.index + split[0].length);
  let status: number | undefined;
  let statusLines = 0;
  let next = false;
  for (const line of head.split(/\r?\n/)) {
    const m = /^HTTP\/[0-9.]+ ([0-9]{3})(?:\s|$)/.exec(line);
    if (m !== null) {
      statusLines++;
      if (status === undefined) status = Number(m[1]);
    }
    const link = /^link:(.*)$/i.exec(line);
    if (link !== null && linkNamesNextPage(link[1])) next = true;
  }
  if (status === undefined) {
    return { status: undefined, body: undefined, next: false, problem: "gh returned no readable HTTP status" };
  }
  // Never first-match-wins (red-team finding 4, D-30): a header block with more than one status
  // line does not say which status answers.
  if (statusLines > 1) {
    return { status: undefined, body: undefined, next: false, problem: "gh printed more than one HTTP status line in one header block" };
  }
  // gh's exit status must agree with the status it printed (D-30: an answer the same run
  // contradicts is never evidence). Measured 2026-09-29 on gh 2.96.0: `gh api --method GET -i`
  // exits 0 on HTTP 200 and 1 on HTTP 404 (fixtures/gh-stub.mjs models the same). So exit 0 goes
  // with a status below 400 and a non-zero exit with 400 or above; any other pairing, or no exit
  // status at all (the process was killed), is a problem. A 404 with exit 1 is still read, which
  // every "not protected" and "not found" path depends on.
  const exitOk = r.status === 0;
  if (r.status === null || exitOk !== status < 400) {
    const exit = r.status === null ? "without an exit status" : `with status ${r.status}`;
    return { status: undefined, body: undefined, next: false, problem: `gh exited ${exit} but printed HTTP ${status}` };
  }
  let body: unknown;
  try {
    body = JSON.parse(rest);
  } catch {
    body = undefined;
  }
  return { status, body, next, problem: undefined };
}

// THE ONE AUTHORITY for "this response names a further page" (red-team B2 of plan 33.1-24, DC-1),
// asked of every `Link` header line of every answer. RFC 8288 lets a relation type be quoted or
// not, in any case, and one of several (`rel="prev next"`). So the value names a further page when
// the token `next` appears anywhere outside its `<URI>` parts. Reading more as a further page can
// only lower a reading: a further page makes a list not read whole.
function linkNamesNextPage(value: string): boolean {
  return /\bnext\b/i.test(value.replace(/<[^>]*>/g, " "));
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

// --- the one reader (plan 33.1-22, D-30) --------------------------------------------------------
// Every host value that can make a floor row `held`, or a source `binds`, is read through
// readFact(value, ACCEPT.<name>). An ACCEPT entry says which values show the fact (`held`), which
// values are read and do not show it (`failed`, optional), and everything else is `unknown`. So a
// value is `held` only when an entry names it as held, and the table is checked when the module
// loads (assertAcceptTable): no entry may read an absent (`undefined`) or `null` value as held, and
// an entry may read absence as `failed` only when it carries the written reason why.
interface AcceptEntry {
  readonly held: (v: unknown) => boolean;
  readonly failed?: (v: unknown) => boolean;
  readonly absentFailedWhy?: string;
}

function isEmptyList(v: unknown): boolean {
  return Array.isArray(v) && v.length === 0;
}

function isMergeMethodList(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((m) => m === "merge" || m === "squash" || m === "rebase");
}

function isPositiveSafeInteger(v: unknown): v is number {
  return typeof v === "number" && Number.isSafeInteger(v) && v > 0;
}

const ACCEPT = {
  // bypass_pull_request_allowances inside classic required_pull_request_reviews: held only when it is
  // present and lists no user, team or app. There is no `failed`: a list with members is not
  // readable, because the check cannot tell whether the account it runs under is on it.
  bypassAllowances: {
    held: (v: unknown) => isObject(v) && isEmptyList(v.users) && isEmptyList(v.teams) && isEmptyList(v.apps),
  },
  // Classic enforce_admins: the protection applies to administrators only as `{ enabled: true }`.
  enforceAdmins: {
    held: (v: unknown) => isObject(v) && v.enabled === true,
    failed: (v: unknown) => isObject(v) && v.enabled === false,
  },
  // Classic required_pull_request_reviews: a plain object shows that reviews are required.
  classicReviews: {
    held: (v: unknown) => isObject(v),
    failed: (v: unknown) => v === undefined,
    absentFailedWhy:
      "whether GitHub omits required_pull_request_reviews when reviews are off is observed, not documented; failed is fail-safe because it is never held",
  },
  // required_approving_review_count on a ruleset rule or classic protection: a safe integer >= 1
  // shows the approval row; only the integer 0 is read and not met; anything else is unknown.
  approvalCount: {
    held: (v: unknown) => isPositiveSafeInteger(v),
    failed: (v: unknown) => v === 0,
  },
  // A stale-approval setting (33.1 D-33 (d)): `dismiss_stale_reviews_on_push` or
  // `require_last_push_approval` on a pull_request rule's parameters, or `dismiss_stale_reviews` or
  // `require_last_push_approval` on classic required_pull_request_reviews. Exactly `true` shows the
  // row, exactly `false` is read and not met, and anything else (absent, null, the string "true") is
  // unknown. There is no absentFailedWhy: absence is never read as `false`. The repository answer's
  // `allow_merge_commit` is read the same way for the integration base (plan 51-02).
  enabledFlag: {
    held: (v: unknown) => v === true,
    failed: (v: unknown) => v === false,
  },
  // Classic allow_force_pushes / allow_deletions: the row is shown only as `{ enabled: false }`. Classic
  // required_linear_history is read the same way for the integration base (plan 51-02).
  disabledFlag: {
    held: (v: unknown) => isObject(v) && v.enabled === false,
    failed: (v: unknown) => isObject(v) && v.enabled === true,
  },
  // `allowed_merge_methods` on a pull_request rule's parameters (plan 51-02, 51 D-05): a list of known
  // words that holds "merge" shows that the rule takes a merge commit, and one without it, the empty list
  // included, shows that it does not. An absent field, another type or an unknown word is unknown.
  mergeMethods: {
    held: (v: unknown) => isMergeMethodList(v) && v.includes("merge"),
    failed: (v: unknown) => isMergeMethodList(v) && !v.includes("merge"),
  },
  // `merge_method` on a merge_queue rule's parameters (plan 51-02, 51 D-05).
  mergeQueueMethod: {
    held: (v: unknown) => v === "MERGE",
    failed: (v: unknown) => v === "SQUASH" || v === "REBASE",
  },
  // One entry of the ruleset rule list of a branch:
  // readable only as an object with a string `type`.
  ruleEntry: {
    held: (v: unknown) => isObject(v) && typeof v.type === "string",
  },
  // current_user_can_bypass on `GET rulesets/<id>`: only "never" binds; the three documented other
  // values are read as bypassable; anything else is not readable.
  rulesetBypass: {
    held: (v: unknown) => v === "never",
    failed: (v: unknown) => v === "always" || v === "pull_requests_only" || v === "exempt",
  },
  // `enforcement` on `GET rulesets/<id>`: only "active" is enforced. GitHub documents "disabled"
  // and "evaluate" as not enforced, but the rule list named this ruleset as applying, so a body
  // saying either contradicts the same run and is not readable (no `failed`); so is any other value.
  // An absent value is not readable (D-30); a real answer carries it (fixtures model that).
  rulesetEnforcement: {
    held: (v: unknown) => v === "active",
  },
  // `target` on `GET rulesets/<id>`: a ruleset binds a branch only when it targets branches. A
  // "tag", "push" or "repository" ruleset, an absent target or any other value is not readable.
  rulesetTarget: {
    held: (v: unknown) => v === "branch",
  },
  // `source` on `GET rulesets/<id>` and `ruleset_source` on each rule of the rule list: the owner
  // of the ruleset, readable only as a non-empty string. Both sides must name the same one (red-team
  // case P of plan 33.1-22); readFact reads each side, and the agreement is compared after.
  rulesetSource: {
    held: (v: unknown) => typeof v === "string" && v.length > 0,
  },
  // `source_type` on the ruleset body and `ruleset_source_type` on its rules, compared the same way
  // whenever either side carries it.
  rulesetSourceType: {
    held: (v: unknown) => typeof v === "string" && v.length > 0,
  },
  // A 200 answer of `branches/<b>/protection` is a branch protection record (red-team finding 1 of
  // plan 33.1-23) only as a plain object that carries `enforce_admins` as an object with a boolean
  // `enabled`, and carries neither `message` (GitHub's error envelope) nor `protected` (a field of
  // the branch object, not of a protection record). GitHub's documented example answer carries
  // enforce_admins, and its schema marks no property required; the branch floor cannot show any
  // classic row without a readable enforce_admins anyway (classicBinding), so requiring it here
  // costs no row the floor could have held. Anything else (`{}`, an error envelope, a branch
  // object) is not a record: the classic arm is not readable.
  // The main/master probe's `protected` on `branches/<b>` about the branch asked for (red-team
  // finding 3 of plan 33.1-23): true is held, false is failed, and anything else present (a string,
  // null, a number, an object) is unknown. It is only ever a contradiction check against a
  // protection body, never evidence that a branch is protected.
  branchProtectedFlag: {
    held: (v: unknown) => v === true,
    failed: (v: unknown) => v === false,
  },
  classicProtectionRecord: {
    held: (v: unknown) =>
      isObject(v) && v.message === undefined && v.protected === undefined && isObject(v.enforce_admins) && typeof v.enforce_admins.enabled === "boolean",
  },
} satisfies Record<string, AcceptEntry>;

// The load-time self-check. A violation throws, and the uncaughtException handler above turns that
// into exit 2 ("the check could not run") before any gh call is made.
function assertAcceptTable(): void {
  for (const [name, entry] of Object.entries(ACCEPT) as Array<[string, AcceptEntry]>) {
    if (entry.held(undefined) || entry.held(null)) {
      throw new Error(`ACCEPT.${name} reads an absent or null value as held`);
    }
    const failsAbsent = entry.failed !== undefined && (entry.failed(undefined) || entry.failed(null));
    const why = entry.absentFailedWhy;
    if (failsAbsent && (typeof why !== "string" || why.trim().length === 0)) {
      throw new Error(`ACCEPT.${name} reads an absent or null value as failed without a written reason`);
    }
  }
}
assertAcceptTable();

// The one reader: `held` when the entry accepts the value as held, `failed` when it reads it as not
// shown, `unknown` otherwise. It returns nothing else and reads nothing else.
function readFact(value: unknown, accept: AcceptEntry): FactState {
  if (accept.held(value)) return "held";
  if (accept.failed !== undefined && accept.failed(value)) return "failed";
  return "unknown";
}

// The one accessor for every other field of a host answer: the value under `key` when `value` is a
// plain object, `undefined` otherwise. Outside readFact and the ACCEPT predicates, nothing else
// indexes a host answer (brief 33.1-GAP-PLANNING-BRIEF.md §2.2, DC-1).
function hostField(value: unknown, key: string): unknown {
  return isObject(value) ? value[key] : undefined;
}

// A source's binding from one readFact state: held → `binds`, failed → `bypassable`, unknown →
// `unknown`, each with the evidence written for that state.
function toBinding(state: FactState, evidence: { held: string; failed: string; unknown: string }): Binding {
  if (state === "held") return { state: "binds", evidence: evidence.held };
  if (state === "failed") return { state: "bypassable", evidence: evidence.failed };
  return { state: "unknown", evidence: evidence.unknown };
}

// A row reading from one readFact state, with the evidence written for that state.
function says(state: FactState, evidence: { held: string; failed: string; unknown: string }): Shown {
  return { state, evidence: evidence[state] };
}

// How a call answered, for an UNKNOWN - verify reason: the problem, or the status and message.
function answered(res: ApiResult): string {
  if (res.problem !== undefined) return res.problem;
  const text = hostField(res.body, "message");
  const message = typeof text === "string" ? ` (${printable(text)})` : "";
  return `HTTP ${res.status}${message}`;
}

// THE ONE TEXT AUTHORITY for every printed line. Untrusted text (branch names, host messages, user
// arguments) is printed with control characters (C0, C1) replaced by `?`, and with every format
// character (Cf: bidi controls such as U+202E and U+2066..U+2069, zero-width characters, the
// byte-order mark), line or paragraph separator (Zl, Zp: U+2028, U+2029), lone surrogate (Cs) and
// other default-ignorable (invisible) code point written as a visible escape such as `\u{202e}`
// (red-team B4 of plan 33.1-25). So a hostile value cannot reorder, hide or split the audit line
// it appears in. The length is bounded too: a single host value at 200 characters; a composed
// reason or fact evidence (our own text around host values that were each bounded already) at
// REASON_MAX, since a branch reason names up to four floor rows with the evidence from both arms.
const REASON_MAX = 2000;
const INVISIBLE_TEXT = /[\p{Cf}\p{Zl}\p{Zp}\p{Cs}\p{Default_Ignorable_Code_Point}]/gu;
function printable(s: string, max = 200): string {
  const clean = s
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, "?")
    .replace(INVISIBLE_TEXT, (c) => `\\u{${(c.codePointAt(0) ?? 0).toString(16)}}`);
  return clean.length > max ? `${clean.slice(0, max)}…` : clean;
}

// THE ONE WAY A HOST VALUE ENTERS EVIDENCE TEXT (red-team finding 5 of plan 33.1-22). Never
// `String(v)` or `${v}` on a host value: a parsed object such as `{ "toString": 1 }` throws there,
// and a throw is the whole-run "could not run" (exit 2), which would hide another target's
// `unprotected` (exit 1). The value is written as JSON (a string keeps its quotes), bounded and
// cleaned by printable(); anything JSON cannot write falls back to a fixed phrase.
function hostText(v: unknown, max = 200): string {
  if (v === undefined) return "(absent)";
  try {
    const s: unknown = JSON.stringify(v);
    return typeof s === "string" ? printable(s, max) : "(a value this check cannot print)";
  } catch {
    return "(a value this check cannot print)";
  }
}

// A branch name this check will put in a REST path: git's own rules refuse the rest, and refusing
// `.`/`..` segments keeps a crafted name from resolving to a different endpoint. A name holding an
// invisible, format, private-use or unassigned character (\p{C}, or default-ignorable) is not a
// plain name either (sibling of red-team B1/B3 of plan 33.1-24, DC-1): a host answer naming one is
// never judged and never evidence.
function usableBranch(name: string): boolean {
  if (name.length === 0 || name.startsWith("-")) return false;
  if (/[\u0000- \u007f-\u009f]/.test(name)) return false;
  if (/[\p{C}\p{Default_Ignorable_Code_Point}]/u.test(name)) return false;
  return name.split("/").every((seg) => seg !== "" && seg !== "." && seg !== "..");
}

// Encode a branch name for a REST path, keeping `/` literal (branch names may contain it).
function branchPath(name: string): string {
  return name.split("/").map(encodeURIComponent).join("/");
}

// THE ONE AUTHORITY for "this host-supplied name is PROVABLY another name than `target`" (red-team
// B1 and B3 of plan 33.1-24, DC-1). A string that merely differs is not enough: a garbled value that
// is still a string must never pass as "another entry" beside the one the check selects, and must
// never pass as "the host answered about another branch". Provably another only when the name is a
// non-empty string that, after NFKC normalisation, has no whitespace at either end, no whitespace
// other than a plain space, and no control, format, unassigned, private-use or default-ignorable
// (invisible) character, and that does not equal `target` apart from case (GitHub: environment
// names are not case sensitive; a branch name that differs from the probed one only in case is not
// read as a rename either). Anything else may name the same thing, so it is never "another".
const NOT_A_PLAIN_NAME = /[\p{C}\p{Default_Ignorable_Code_Point}]|[^\S ]/u;
function provablyAnotherName(candidate: unknown, target: string): boolean {
  if (typeof candidate !== "string" || candidate.length === 0) return false;
  const c = candidate.normalize("NFKC");
  if (c !== c.trim() || NOT_A_PLAIN_NAME.test(c)) return false;
  const t = target.normalize("NFKC");
  return c.toLowerCase() !== t.toLowerCase() && c.toUpperCase() !== t.toUpperCase();
}

// --- the branch floor -------------------------------------------------------------------------
// The rules the ruleset arm read, and whether that was the whole list.
interface RulesetArm {
  read: "full" | "partial" | "none";
  rules: Record<string, unknown>[]; // every rule object with a string `type` on the page read
  // Every entry on the page read, readable or not (plan 33.1-24): the source agreement is asked of
  // each entry that may belong to a ruleset, not only of the readable ones.
  entries: unknown[];
  // The rule list names a further page (red-team B2 of plan 33.1-24): a rule of any ruleset may sit
  // on it, so no ruleset's source agreement is shown.
  morePages: boolean;
  why: string; // why the list was not read in full ("" when it was)
}

// What the classic arm read: a protection body, positive evidence that there is no classic
// protection, or nothing readable.
// `elsewhere`: the same run shows the answer is about ANOTHER branch (a renamed branch's old name
// answers with the new branch's record), so nothing asked under this name is evidence about it.
type ClassicArm =
  | { kind: "body"; body: Record<string, unknown> }
  | { kind: "none"; evidence: string }
  | { kind: "unreadable"; evidence: string }
  | { kind: "elsewhere"; evidence: string };

// What one source (one ruleset rule, or the classic protection body) says about one item, before
// asking whether it binds the account the check runs under.
interface Shown {
  state: FactState;
  evidence: string;
}

// Whether a source binds the account the check runs under (D-30): `binds` (that account cannot
// bypass it), `bypassable` (read, and that account can bypass it) or `unknown` (not readable).
interface Binding {
  state: "binds" | "bypassable" | "unknown";
  evidence: string;
}

// An item of the branch floor: shown by a ruleset rule of `ruleType`, or by the classic body.
interface FloorItem {
  kind: "item";
  id: string;
  requirement: string;
  ruleType: string;
  // Over one rule of `ruleType`: `held` when it shows the item, `failed` when it does not,
  // `unknown` when its field cannot be read.
  fromRule: (rule: Record<string, unknown>) => Shown;
  // Over a classic protection 200 body.
  fromClassic: (body: Record<string, unknown>) => Shown;
  // The classic arm also needs an empty pull request bypass allowance for this item.
  reviewItem: boolean;
}

// The qualifier row: read from the items' sources, never from a source of its own.
interface FloorQualifier {
  kind: "qualifier";
  id: string;
  requirement: string;
}

type FloorRow = FloorItem | FloorQualifier;

function rulesOfType(rules: Record<string, unknown>[], type: string): Record<string, unknown>[] {
  return rules.filter((r) => hostField(r, "type") === type);
}

// A `ruleset_id` this check will put in a REST path: a safe positive integer, nothing else
// (T-33.1-191). A string, a fraction, 0, a negative or an unsafe integer never reaches a path.
function usableRulesetId(v: unknown): v is number {
  return isPositiveSafeInteger(v);
}

// Which ruleset a rule came from, for the evidence line.
function rulesetOf(rule: Record<string, unknown>): string {
  const id = hostField(rule, "ruleset_id");
  return usableRulesetId(id) ? `ruleset ${id}` : "an active ruleset";
}

// A rule of the item's type shows it by being a readable rule entry.
function ruleShows(rule: Record<string, unknown>): Shown {
  return says(readFact(rule, ACCEPT.ruleEntry), {
    held: `${rulesetOf(rule)} has a ${hostText(hostField(rule, "type"))} rule`,
    failed: "an entry of the rule list does not show the item",
    unknown: "an entry of the rule list is not a readable rule",
  });
}

// A classic `{ enabled }` object shows the item only when `enabled === false`.
function classicDisabled(key: string): (body: Record<string, unknown>) => Shown {
  return (body) =>
    says(readFact(hostField(body, key), ACCEPT.disabledFlag), {
      held: `classic ${key}.enabled is false`,
      failed: `classic ${key}.enabled is true`,
      unknown: `classic protection carries no readable ${key}.enabled`,
    });
}

// Classic required_pull_request_reviews, as both review rows read it first.
const CLASSIC_REVIEWS_SAYS = {
  held: "classic protection requires pull request reviews",
  failed: "classic protection does not require pull request reviews",
  unknown: "classic required_pull_request_reviews has an unexpected shape",
};

// The approval count's evidence: the count when it is read, and what is expected when it is not.
function approvalSays(where: string, count: unknown): { held: string; failed: string; unknown: string } {
  return {
    held: `${where} requires ${hostText(count)} approving review(s)`,
    failed: `${where} requires ${hostText(count)} approving review(s)`,
    unknown: `${where} carries no required_approving_review_count this check can read (a whole number of 0 or more)`,
  };
}

// The two stale-approval rows (33.1 D-33 (d)) read one boolean setting each, through
// ACCEPT.enabledFlag. On the ruleset arm the setting is a parameter of the pull_request rule; on the
// classic arm it is a field of required_pull_request_reviews, read only after that object is (the
// same first step as the approval row, so an absent object is `failed` and a garbled one `unknown`).
function enabledSays(where: string, field: string, value: unknown): { held: string; failed: string; unknown: string } {
  return {
    held: `${where} has ${field} true`,
    failed: `${where} has ${field} false`,
    unknown: `${where} carries no ${field} this check can read (true or false; found ${hostText(value)})`,
  };
}

function ruleEnabled(field: string): (rule: Record<string, unknown>) => Shown {
  return (rule) => {
    const value = hostField(hostField(rule, "parameters"), field);
    return says(readFact(value, ACCEPT.enabledFlag), enabledSays(`a pull_request rule in ${rulesetOf(rule)}`, field, value));
  };
}

function classicEnabled(field: string): (body: Record<string, unknown>) => Shown {
  return (body) => {
    const rpr = hostField(body, "required_pull_request_reviews");
    const reviews = readFact(rpr, ACCEPT.classicReviews);
    if (reviews !== "held") return says(reviews, CLASSIC_REVIEWS_SAYS);
    const value = hostField(rpr, field);
    return says(readFact(value, ACCEPT.enabledFlag), enabledSays("classic protection", `required_pull_request_reviews.${field}`, value));
  };
}

// THE CANONICAL BRANCH FLOOR. Each `requirement` is byte-equal to a line of the branch checklist
// in install/README.md §5; host-protection.test.ts binds the two both ways and holds a weakening
// fixture per row. Nothing outside this table decides whether a branch is `protected`.
const BRANCH_FLOOR: readonly FloorRow[] = [
  {
    kind: "item",
    id: "pull_request",
    requirement: "requires a pull request before merging",
    ruleType: "pull_request",
    fromRule: ruleShows,
    fromClassic: (body) => says(readFact(hostField(body, "required_pull_request_reviews"), ACCEPT.classicReviews), CLASSIC_REVIEWS_SAYS),
    reviewItem: true,
  },
  {
    kind: "item",
    id: "approving_review",
    requirement: "requires at least one approving review",
    ruleType: "pull_request",
    fromRule: (rule) => {
      const count = hostField(hostField(rule, "parameters"), "required_approving_review_count");
      return says(readFact(count, ACCEPT.approvalCount), approvalSays(`a pull_request rule in ${rulesetOf(rule)}`, count));
    },
    fromClassic: (body) => {
      const rpr = hostField(body, "required_pull_request_reviews");
      const reviews = readFact(rpr, ACCEPT.classicReviews);
      if (reviews !== "held") return says(reviews, CLASSIC_REVIEWS_SAYS);
      const count = hostField(rpr, "required_approving_review_count");
      return says(readFact(count, ACCEPT.approvalCount), approvalSays("classic protection", count));
    },
    reviewItem: true,
  },
  // The two stale-approval rows (33.1 D-33 (d), resolving D-31 Q2's "and/or": both are required).
  // Without them an agent could push after a human approved and merge on the old approval.
  {
    kind: "item",
    id: "stale_dismissal",
    requirement: "dismisses stale approvals when new commits are pushed",
    ruleType: "pull_request",
    fromRule: ruleEnabled("dismiss_stale_reviews_on_push"),
    fromClassic: classicEnabled("dismiss_stale_reviews"),
    reviewItem: true,
  },
  {
    kind: "item",
    id: "last_push_approval",
    requirement: "requires approval of the most recent push",
    ruleType: "pull_request",
    fromRule: ruleEnabled("require_last_push_approval"),
    fromClassic: classicEnabled("require_last_push_approval"),
    reviewItem: true,
  },
  {
    kind: "item",
    id: "no_force_push",
    requirement: "blocks force pushes",
    ruleType: "non_fast_forward",
    fromRule: ruleShows,
    fromClassic: classicDisabled("allow_force_pushes"),
    reviewItem: false,
  },
  {
    kind: "item",
    id: "no_deletion",
    requirement: "restricts deletions",
    ruleType: "deletion",
    fromRule: ruleShows,
    fromClassic: classicDisabled("allow_deletions"),
    reviewItem: false,
  },
  {
    kind: "qualifier",
    id: "no_bypass",
    requirement: "does not let the account the agent works under bypass it",
  },
];

const FLOOR_ITEMS: readonly FloorItem[] = BRANCH_FLOOR.filter((row): row is FloorItem => row.kind === "item");

// --- binding: can the account the check runs under bypass a source? (D-30) --------------------
// At most this many distinct rulesets are read per branch (T-33.1-192: each read is a gh spawn
// with a 20 s timeout). A rule from a ruleset beyond the bound shows nothing: its binding is
// `unknown`.
const MAX_RULESET_READS = 20;
// One read per ruleset per run, whichever branch asks first.
// Each entry keeps the body's own `source` and `source_type`, so every branch that asks can hold
// them against its own rule list.
interface RulesetRead {
  binding: Binding;
  source: unknown;
  sourceType: unknown;
}
const rulesetBindingCache = new Map<number, RulesetRead>();

// `GET rulesets/<id>`: GitHub documents `current_user_can_bypass` as one of `always`,
// `pull_requests_only`, `never` and `exempt`. Only `never` binds. The answer counts only when it
// is about the ruleset that was asked for, and only when the same body says the ruleset is
// enforced (`enforcement` "active") and targets branches (`target` "branch"): a ruleset that is
// disabled, only evaluated, or aimed at tags, pushes or the repository binds no branch row, and
// its bypass value is then not read either (red-team finding 2 of plan 33.1-22, D-30).
// `bypass_actors` is never read (T-33.1-193).
function readRulesetBinding(id: number): RulesetRead {
  const cached = rulesetBindingCache.get(id);
  if (cached !== undefined) return cached;
  const res = apiGet(`repos/{owner}/{repo}/rulesets/${id}`);
  let b: Binding;
  const enforcement = hostField(res.body, "enforcement");
  const target = hostField(res.body, "target");
  if (res.status === 200 && hostField(res.body, "id") === id && readFact(enforcement, ACCEPT.rulesetEnforcement) !== "held") {
    b = { state: "unknown", evidence: `ruleset ${id} does not report enforcement "active" (it reports ${hostText(enforcement)}), so it is not shown to bind` };
  } else if (res.status === 200 && hostField(res.body, "id") === id && readFact(target, ACCEPT.rulesetTarget) !== "held") {
    b = { state: "unknown", evidence: `ruleset ${id} does not report target "branch" (it reports ${hostText(target)}), so it cannot bind a branch` };
  } else if (res.status === 200 && hostField(res.body, "id") === id) {
    const v = hostField(res.body, "current_user_can_bypass");
    b = toBinding(readFact(v, ACCEPT.rulesetBypass), {
      held: `ruleset ${id} reports current_user_can_bypass "never"`,
      failed: `ruleset ${id} reports current_user_can_bypass ${hostText(v)}`,
      unknown:
        v === undefined
          ? `ruleset ${id} carries no current_user_can_bypass`
          : `ruleset ${id} reports a current_user_can_bypass this check does not recognize (${hostText(v)})`,
    });
  } else if (res.status === 200 && isObject(res.body)) {
    b = { state: "unknown", evidence: `the read of ruleset ${id} answered about a different ruleset` };
  } else {
    b = { state: "unknown", evidence: `the read of ruleset ${id} answered ${answered(res)}` };
  }
  const read: RulesetRead = { binding: b, source: hostField(res.body, "source"), sourceType: hostField(res.body, "source_type") };
  rulesetBindingCache.set(id, read);
  return read;
}

// SOURCE AGREEMENT (red-team case P of plan 33.1-22, D-30). The rule list names each rule's
// ruleset by `ruleset_id` AND by owner (`ruleset_source`, `ruleset_source_type`); the ruleset's own
// answer names its owner as `source` and `source_type`. They are two endpoints naming one fact, so
// they must agree: every rule of that id and the body name the same readable `source` (exact
// string comparison), and the same readable source type whenever either side carries one (absent
// on both sides is not a disagreement). Anything else — a disagreement, or one side absent or
// garbled — is why the ruleset binds nothing: its rows are `unknown`, never `failed`.
// WHICH ENTRIES (plan 33.1-24, found by the evidence-field pairs, DC-1): every entry of the rule
// list that may belong to this ruleset, readable or not. That is an entry naming this id, and an
// entry naming no usable ruleset id at all (it may be this ruleset's rule with its id broken). An
// entry is dropped only when it names ANOTHER ruleset by a usable id. Asking only the readable
// entries of this id let a second broken field (the entry's `type`, or its `ruleset_id`) remove the
// entry whose source disagreed, so more broken input read stronger.
function sourceDisagreement(id: number, entries: unknown[], read: RulesetRead): string | undefined {
  const mine = entries.filter((r) => {
    const rid = hostField(r, "ruleset_id");
    return rid === id || !usableRulesetId(rid);
  });
  const sources = [read.source, ...mine.map((r) => hostField(r, "ruleset_source"))];
  if (!sources.every((v) => readFact(v, ACCEPT.rulesetSource) === "held") || new Set(sources).size !== 1) {
    return `ruleset ${id} names its source as ${hostText(read.source)}, and its rules name ${hostText(mine.map((r) => hostField(r, "ruleset_source")))}: these do not agree, so it is not shown to bind`;
  }
  const types = [read.sourceType, ...mine.map((r) => hostField(r, "ruleset_source_type"))];
  if (!types.every((v) => v === undefined) && (!types.every((v) => readFact(v, ACCEPT.rulesetSourceType) === "held") || new Set(types).size !== 1)) {
    return `ruleset ${id} names its source type as ${hostText(read.sourceType)}, and its rules name ${hostText(mine.map((r) => hostField(r, "ruleset_source_type")))}: these do not agree, so it is not shown to bind`;
  }
  // Both sides agree; the agreed owner must also be the repository this run proved.
  return sourceNotThisRepository(id, read.source, read.sourceType);
}

// THE SOURCE NAMES THIS REPOSITORY (red-team B1 of plan 33.1-25, D-30, DC-1). Two endpoints agreeing
// on a ruleset's owner is not yet evidence about THIS repository: repositoryIdentity() is the one
// authority for which repository the run is about, and the agreed `source` must name it, compared
// exactly (case included):
//   - `source_type` "Repository": `source` is the proven `owner/name`;
//   - `source_type` "Organization": `source` is the proven owner;
//   - any other type ("Enterprise", another spelling, an undocumented value): not compared, so the
//     ruleset is not shown to bind (an enterprise's name is not in any answer this check reads);
//   - no `source_type` on either side: `source` must be the proven `owner/name`. Without a type the
//     source could name an organization or a repository, and only the full `owner/name` names this
//     repository whichever it is; an owner alone needs the type to say it is an organization.
// Anything else is why the ruleset binds nothing: its rows are `unknown`, never `failed`.
function sourceNotThisRepository(id: number, source: unknown, sourceType: unknown): string | undefined {
  const repo = repositoryApi;
  const full = repo === undefined ? undefined : `${repo.owner}/${repo.name}`;
  const expected = sourceType === "Repository" || sourceType === undefined ? full : sourceType === "Organization" ? repo?.owner : undefined;
  if (expected !== undefined && source === expected) return undefined;
  const typed = sourceType === undefined ? "with no source type" : `of source type ${hostText(sourceType)}`;
  const want =
    expected === undefined
      ? repo === undefined
        ? "and the run named no repository to compare it with"
        : "a source type this check does not compare with the repository (only Repository and Organization are compared)"
      : `which is not ${hostText(expected)}, the ${sourceType === "Organization" ? "owner of the repository" : "repository"} this run inspected`;
  return `ruleset ${id} names its source as ${hostText(source)} ${typed}, ${want}, so it is not shown to bind`;
}

// A ruleset's binding for this branch: its own read, unless its source disagrees with the rules
// that name it here, or the rule list names a further page (red-team B2 of plan 33.1-24): a rule of
// this ruleset on that page may name another source, so agreement over every rule is not shown.
function rulesetBindingFor(id: number, arm: RulesetArm): Binding {
  const read = readRulesetBinding(id);
  if (read.binding.state === "unknown") return read.binding;
  if (arm.morePages) {
    return {
      state: "unknown",
      evidence: `the rule list runs past one page, so whether every rule of ruleset ${id} names the source its own answer names is not shown`,
    };
  }
  const why = sourceDisagreement(id, arm.entries, read);
  return why === undefined ? read.binding : { state: "unknown", evidence: why };
}

// The binding of every distinct ruleset whose rules could show an item on this branch, in the
// order the rules name them; the first MAX_RULESET_READS are read, the rest are `unknown`.
function rulesetBindings(arm: RulesetArm): Map<number, Binding> {
  const types = new Set(FLOOR_ITEMS.map((row) => row.ruleType));
  const ids: number[] = [];
  for (const rule of arm.rules) {
    const id = hostField(rule, "ruleset_id");
    const type = hostField(rule, "type");
    if (typeof type === "string" && types.has(type) && usableRulesetId(id) && !ids.includes(id)) ids.push(id);
  }
  const out = new Map<number, Binding>();
  ids.forEach((id, i) => {
    out.set(
      id,
      i < MAX_RULESET_READS
        ? rulesetBindingFor(id, arm)
        : { state: "unknown", evidence: `ruleset ${id} was not read (the check reads at most ${MAX_RULESET_READS} rulesets per branch)` },
    );
  });
  return out;
}

function ruleBinding(rule: Record<string, unknown>, bindings: Map<number, Binding>): Binding {
  const id = hostField(rule, "ruleset_id");
  if (!usableRulesetId(id)) {
    return {
      state: "unknown",
      evidence: `a ${hostText(hostField(rule, "type"))} rule carries no usable ruleset_id, so its ruleset cannot be asked about bypass`,
    };
  }
  return bindings.get(id) ?? { state: "unknown", evidence: `ruleset ${id} was not read` };
}

// The classic arm's binding for one item. Classic protection binds only when it applies to
// administrators (`enforce_admins.enabled === true`): a 200 from the protection endpoint is itself
// evidence that the account reads it as an administrator (a non-administrator reads 404
// `Not Found`, 33.1-RESEARCH.md Q4), so `false` means this account can bypass it. For the review
// items (`reviewItem: true`: the pull request, approval and both stale-approval items, 33.1 D-33
// (d)) it also needs `bypass_pull_request_allowances` present and listing no
// user, team or app; a non-empty list is `unknown`, because the check cannot tell whether this
// account is on it. An absent key is not readable either (D-30, plan 33.1-22): it is never read as
// evidence that the protection grants no allowance. Evidence counts listed actors and never names
// them (T-33.1-193).
function classicBinding(body: Record<string, unknown>, row: FloorItem): Binding {
  const applies = "classic protection applies to administrators";
  const admins = readFact(hostField(body, "enforce_admins"), ACCEPT.enforceAdmins);
  if (admins !== "held" || !row.reviewItem) {
    return toBinding(admins, {
      held: applies,
      failed:
        "classic protection does not apply to administrators (enforce_admins.enabled is false), and a 200 from the protection endpoint shows this account reads it as an administrator",
      unknown: "classic protection carries no readable enforce_admins.enabled",
    });
  }
  const allowances = hostField(hostField(body, "required_pull_request_reviews"), "bypass_pull_request_allowances");
  return toBinding(readFact(allowances, ACCEPT.bypassAllowances), {
    held: `${applies} and grants no pull request bypass allowance`,
    // ACCEPT.bypassAllowances has no `failed`; the text is here so every state has its evidence.
    failed: "classic protection lets an actor bypass required pull requests",
    unknown: allowanceUnreadable(allowances),
  });
}

// Why the allowance is not readable. When the three lists are arrays with members, count them
// ("lets N actor(s) ..."), never naming an actor. In every other case, including an absent key, say
// that no readable allowance was found.
function allowanceUnreadable(allowances: unknown): string {
  const lists = [hostField(allowances, "users"), hostField(allowances, "teams"), hostField(allowances, "apps")];
  if (isObject(allowances) && lists.every(Array.isArray)) {
    const listed = lists.reduce((n: number, l) => n + (l as unknown[]).length, 0);
    if (listed > 0) {
      return `classic protection lets ${listed} actor(s) bypass required pull requests, and the check cannot tell whether this account is one of them`;
    }
  }
  return "classic protection carries no readable bypass_pull_request_allowances (absent or of an unexpected shape)";
}

// --- one item on one arm ------------------------------------------------------------------------
// One arm's reading of one item: its state, the evidence, and the sources that would show the
// item but were read as bypassable (`bypassed`) or whose binding could not be read (`unbound`).
interface ArmReading {
  state: FactState;
  evidence: string;
  bypassed: string[];
  unbound: string[];
}

function plain(state: FactState, evidence: string): ArmReading {
  return { state, evidence, bypassed: [], unbound: [] };
}

function unique(list: string[]): string[] {
  return [...new Set(list)];
}

// A source shows an item only when it shows it AND binds the account. `held` when at least one
// source does; `unknown` when none does and some source cannot be read; `failed` otherwise (every
// source was read and either does not show the item or can be bypassed).
function bindSources(sources: Array<{ shown: Shown; binding: Binding }>): ArmReading {
  const held: string[] = [];
  const unknown: string[] = [];
  const failed: string[] = [];
  const bypassed: string[] = [];
  const unbound: string[] = [];
  for (const { shown, binding } of sources) {
    const both = `${shown.evidence}, and ${binding.evidence}`;
    const but = `${shown.evidence}, but ${binding.evidence}`;
    if (shown.state !== "failed" && binding.state === "bypassable") bypassed.push(binding.evidence);
    if (shown.state !== "failed" && binding.state === "unknown") unbound.push(binding.evidence);
    if (shown.state === "failed") failed.push(shown.evidence);
    else if (binding.state === "bypassable") failed.push(but);
    else if (shown.state === "held" && binding.state === "binds") held.push(both);
    else unknown.push(binding.state === "unknown" ? but : shown.evidence);
  }
  const extra = { bypassed: unique(bypassed), unbound: unique(unbound) };
  if (held.length > 0) return { state: "held", evidence: held[0], ...extra };
  if (unknown.length > 0) return { state: "unknown", evidence: unique(unknown).join("; "), ...extra };
  return { state: "failed", evidence: unique(failed).join("; "), ...extra };
}

function rulesetReading(row: FloorItem, arm: RulesetArm, bindings: Map<number, Binding>): ArmReading {
  if (arm.read === "none") return plain("unknown", arm.why);
  const found = rulesOfType(arm.rules, row.ruleType);
  const r =
    found.length === 0
      ? plain("failed", `no active ruleset has a ${row.ruleType} rule`)
      : bindSources(found.map((rule) => ({ shown: row.fromRule(rule), binding: ruleBinding(rule, bindings) })));
  if (r.state === "failed" && arm.read === "partial") {
    return { ...r, state: "unknown", evidence: `${r.evidence} in the entries read, but ${arm.why}` };
  }
  return r;
}

function classicReading(row: FloorItem, arm: ClassicArm): ArmReading {
  if (arm.kind === "body") return bindSources([{ shown: row.fromClassic(arm.body), binding: classicBinding(arm.body, row) }]);
  return plain(arm.kind === "none" ? "failed" : "unknown", arm.evidence);
}

// THE UNION RULE: held when either arm shows the item, failed only when both arms read it and
// neither shows it, unknown otherwise.
function combineArms(a: FactState, b: FactState): FactState {
  if (a === "held" || b === "held") return "held";
  if (a === "failed" && b === "failed") return "failed";
  return "unknown";
}

// THE QUALIFIER (D-30). Every item is already counted only from sources that bind the account,
// so the qualifier is `held` exactly when every item is; `failed` when some item fails and a
// source that would show it was read as bypassable (on arms that were both read); `unknown`
// otherwise. Its evidence names each bypassable or unreadable source.
function qualifierFact(
  row: FloorQualifier,
  items: Array<{ fact: Fact; fromRules: ArmReading; fromClassic: ArmReading }>,
): Fact {
  const bypassed = unique(items.flatMap((i) => [...i.fromRules.bypassed, ...i.fromClassic.bypassed]));
  const unbound = unique(items.flatMap((i) => [...i.fromRules.unbound, ...i.fromClassic.unbound]));
  const base = { id: row.id, requirement: row.requirement };
  if (items.every((i) => i.fact.state === "held")) {
    const also = bypassed.length > 0 ? `; read as bypassable and not counted: ${bypassed.join("; ")}` : "";
    return { ...base, state: "held", evidence: `every item above is shown by a source this account cannot bypass${also}` };
  }
  const bypassFailed = items.filter(
    (i) => i.fact.state === "failed" && i.fromRules.bypassed.length + i.fromClassic.bypassed.length > 0,
  );
  if (bypassFailed.length > 0) {
    return {
      ...base,
      state: "failed",
      evidence: `this account can bypass what would show ${bypassFailed.map((i) => i.fact.requirement).join(", ")}: ${bypassed.join("; ")}`,
    };
  }
  const parts: string[] = [];
  if (bypassed.length > 0) parts.push(`read as bypassable: ${bypassed.join("; ")}`);
  if (unbound.length > 0) parts.push(`not readable: ${unbound.join("; ")}`);
  if (parts.length === 0) parts.push("not every item above is shown, so there is no protection to judge for bypass");
  return { ...base, state: "unknown", evidence: parts.join("; ") };
}

// Every row `unknown`, for a branch target the check could not read at all.
function unreadFacts(why: string): Fact[] {
  return BRANCH_FLOOR.map((row) => ({ id: row.id, requirement: row.requirement, state: "unknown", evidence: why }));
}

function branchUnknown(name: string, reason: string): Target {
  return { kind: "branch", name, verdict: "UNKNOWN - verify", reason, facts: unreadFacts(reason) };
}

function readRulesetArm(bp: string): RulesetArm {
  const res = apiGet(`repos/{owner}/{repo}/rules/branches/${bp}?per_page=100`);
  if (res.status === 200 && Array.isArray(res.body)) {
    const entries: unknown[] = res.body;
    // Only readable entries count. A garbage entry shows nothing, and the list is then read only
    // partially, so a row no readable rule shows is `unknown`, never `failed` (D-30).
    const rules = entries.filter((r): r is Record<string, unknown> => readFact(r, ACCEPT.ruleEntry) === "held");
    const whys: string[] = [];
    if (rules.length < entries.length) whys.push("an entry of the rule list is not a readable rule");
    if (res.next) whys.push("the rule list runs past one page");
    const morePages = res.next;
    return whys.length > 0 ? { read: "partial", rules, entries, morePages, why: whys.join(", and ") } : { read: "full", rules, entries, morePages, why: "" };
  }
  return { read: "none", rules: [], entries: [], morePages: false, why: `the rules endpoint answered ${answered(res)}` };
}

// One owner or repository-name segment: letters, digits, `.`, `_` or `-`, and not `.` or `..`. No
// percent-encoding, no other character. Both the printed repository name and every url segment that
// names an owner or a repository are read through it.
const PLAIN_SEGMENT = /^[A-Za-z0-9._-]+$/;
function plainSegment(s: string): boolean {
  return PLAIN_SEGMENT.test(s) && s !== "." && s !== "..";
}

// THE ONE URL AUTHORITY (red-team B3 of plan 33.1-25, DC-1). Every host API url the check compares
// is read here: the repository answer's `url`, a classic protection body's `url` and a branch
// answer's `protection_url`. It is read only in canonical form:
//   - the raw string is exactly its own parsed `href` (WHATWG URL), so a tab, newline, leading or
//     trailing control character, backslash, dot segment (`..` or `%2e%2e`), upper-case host,
//     spelled-out default port, or any other spelling that parses to something else is refused;
//   - the scheme is https, with no credentials and no `?` or `#` at all (an empty query or fragment
//     included);
//   - the path is `<prefix>/repos/<owner>/<name><rest>`. The prefix is empty or exactly `/api/v3`
//     (GitHub Enterprise Server), the host is api.github.com unless that prefix is present, and
//     owner and name are plain segments (plainSegment: no percent-encoding).
// Anything else is not a url this check reads, and every caller treats it as UNKNOWN - verify. The
// url's `rest` (the part after `/repos/<owner>/<name>`) is for the caller to compare.
interface ApiUrl {
  host: string; // host, with any non-default port
  prefix: string; // "" or "/api/v3"
  owner: string;
  name: string;
  rest: string; // "" for the repository endpoint itself
  href: string;
}
const API_PATH = /^(\/api\/v3)?\/repos\/([^/]+)\/([^/]+)(\/.*)?$/;
// The canonical-form rule both readers share: a string that is exactly its own parsed `href`,
// https, no credentials, no fragment (not even an empty `#`), and no query unless `query` allows a
// non-empty one (only a web page url does).
function canonicalUrl(v: unknown, query: boolean): URL | undefined {
  if (typeof v !== "string") return undefined;
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return undefined;
  }
  if (u.href !== v || u.protocol !== "https:" || u.username !== "" || u.password !== "") return undefined;
  if (v.includes("#")) return undefined;
  if (v.includes("?") && !(query && u.search.length > 1)) return undefined;
  return u;
}
function readApiUrl(v: unknown): ApiUrl | undefined {
  const u = canonicalUrl(v, false);
  if (u === undefined) return undefined;
  const m = API_PATH.exec(u.pathname);
  if (m === null) return undefined;
  const [, prefix = "", owner, name, rest = ""] = m;
  if (!plainSegment(owner) || !plainSegment(name)) return undefined;
  if (prefix === "" && u.host !== "api.github.com") return undefined;
  return { host: u.host, prefix, owner, name, rest, href: u.href };
}

// Whether an API url sits under this run's repository: the same host (port included), the same
// prefix and the same owner and name, compared exactly (case included).
function underRepository(loc: ApiUrl, repo: ApiUrl): boolean {
  return loc.host === repo.host && loc.prefix === repo.prefix && loc.owner === repo.owner && loc.name === repo.name;
}

// The same authority for a web page url that names a repository (the repository answer's
// `html_url`; red-team B1 of plan 33.1-25 found it on environment entries, which the check no longer
// reads, 33.1 D-31): canonical form (canonicalUrl; a non-empty query is allowed, since GitHub's
// documented page urls may carry one), on the web host of this run's repository
// (github.com for api.github.com; the same host for a GitHub Enterprise Server `/api/v3` url), with
// a path whose first two segments are exactly this repository's owner and name. What follows them
// (the page, its query) is not compared: it does not name a repository, and its shape is only shown
// by GitHub's example, not documented.
function webUrlMismatch(url: unknown, says: string, repo: ApiUrl | undefined = repositoryApi): string | undefined {
  if (repo === undefined) {
    return `${says}, but the repository answer names no readable url to compare it with, so which repository it describes is not shown`;
  }
  const where = `this run's repository ${repo.owner}/${repo.name}`;
  const webHost = repo.prefix === "/api/v3" ? repo.host : repo.host === "api.github.com" ? "github.com" : undefined;
  const u = canonicalUrl(url, true);
  if (u === undefined || webHost === undefined) {
    return `${says}, which is not a url this check can read (a canonical https page url with no fragment was expected)`;
  }
  const m = /^\/([^/]+)\/([^/]+)(?:\/|$)/.exec(u.pathname);
  if (u.host !== webHost || m === null || m[1] !== repo.owner || m[2] !== repo.name) {
    return `${says}, which is not a page of ${where} on ${webHost}`;
  }
  return undefined;
}

// The repository this run proved (red-team finding 4 of plan 33.1-23), from the `url` of the
// `repos/{owner}/{repo}` answer the main flow reads first, read through readApiUrl with no `rest`.
// The check's own paths carry gh's `{owner}/{repo}` placeholders, so the check does not know the
// owner and name it asked about; this same-run answer is what names them. It is set only by
// repositoryIdentity() below, which also requires the answer's `full_name` to name the same
// repository (plan 33.1-25, re-review WR-04). Every host field that names a repository is compared
// with it (red-team B1 of plan 33.1-25).
let repositoryApi: ApiUrl | undefined;

// A repository name this check will print and publish (re-review WR-04, plan 33.1-25, D-19): a
// plain `owner/name` string of at most 200 characters, each part a plain segment. Anything else is
// not a name the check can vouch for. A plain predicate: it produces no FactState and is not a floor
// row.
function usableRepositoryName(v: unknown): v is string {
  if (typeof v !== "string" || v.length > 200) return false;
  const parts = v.split("/");
  return parts.length === 2 && parts.every(plainSegment);
}

// THE ONE AUTHORITY for "which repository this run is about" (re-review WR-04, plan 33.1-25,
// D-19, D-30). gh resolves `{owner}/{repo}` from GH_REPO, `gh repo set-default` or the git
// remotes, so in a fork clone it can be another repository than the one the agent pushes to; the
// report must name what it inspected. The `repos/{owner}/{repo}` answer names it twice: `full_name`
// (printed) and `url` (what every classic protection url is compared with). The run is about a
// named repository only when the answer is a 200 object, `full_name` passes usableRepositoryName,
// `url` is a canonical repository endpoint (readApiUrl, with nothing after `/repos/<owner>/<name>`),
// and that url names exactly the same owner and name. Anything else (not a 200, `full_name` absent
// or unusable, `url` absent, garbled or not canonical, or the two disagreeing, case included) names
// no repository, and the run claims nothing about any target.
const UNNAMED_REPOSITORY = "so the check cannot say which repository it inspected";
function repositoryIdentity(repo: ApiResult): { name: string; api: ApiUrl } | { why: string } {
  const fullName = repo.status === 200 ? hostField(repo.body, "full_name") : undefined;
  if (!usableRepositoryName(fullName)) {
    const how = repo.status === 200 && isObject(repo.body) ? "" : `; it answered ${answered(repo)}`;
    return { why: `the repository endpoint did not name the repository it answered for (full_name), ${UNNAMED_REPOSITORY}${how}` };
  }
  const url = hostField(repo.body, "url");
  const api = readApiUrl(url);
  if (api === undefined || api.rest !== "") {
    return {
      why: `the repository endpoint names the repository ${fullName} (full_name) but carries no readable url for it (url ${hostText(url)}; a canonical https repository endpoint on api.github.com or under a GitHub Enterprise Server /api/v3 prefix was expected), ${UNNAMED_REPOSITORY}`,
    };
  }
  if (`${api.owner}/${api.name}` !== fullName) {
    return { why: `the repository endpoint names the repository ${fullName} (full_name) but its url ${hostText(url)} names another, ${UNNAMED_REPOSITORY}` };
  }
  const restated = repositoryRestatementMismatch(repo.body, api);
  if (restated !== undefined) return { why: `the repository endpoint names the repository ${fullName} (full_name) but ${restated}, ${UNNAMED_REPOSITORY}` };
  return { name: fullName, api };
}

// The repository answer's other names for itself (a sibling of red-team B1 of plan 33.1-25, found by
// search, DC-1): `name`, `owner.login` and `html_url` restate full_name and url. Each is optional
// here (absent is neutral); a present one must say the same thing exactly: `name` is the proven
// name, `owner` is an object whose `login` is the proven owner, and `html_url` is this repository's
// page on its web host (webUrlMismatch). Anything else is the same answer disagreeing with itself.
function repositoryRestatementMismatch(body: unknown, api: ApiUrl): string | undefined {
  const name = hostField(body, "name");
  if (name !== undefined && name !== api.name) return `its name is ${hostText(name)}`;
  const owner = hostField(body, "owner");
  if (owner !== undefined && hostField(owner, "login") !== api.owner) return `its owner is ${hostText(owner)}`;
  const page = hostField(body, "html_url");
  return page === undefined ? undefined : webUrlMismatch(page, `its html_url is ${hostText(page)}`, api);
}

// Why a host API url that is PRESENT does not name `<this run's repository><rest>` for the expected
// rest, or undefined when it does (red-team finding 3 of plan 33.1-22, finding 4 of plan 33.1-23,
// and B1/B3 of plan 33.1-25, D-30). The one comparison behind every url that names a repository and
// an object in it: the url is read through readApiUrl (canonical form only), must sit under this
// run's repository (underRepository: same host, prefix, owner and name), and its rest must be
// `/<collection>/<object>` plus `suffix`, where the object segment, percent-decoded, is exactly
// `object`. So a branch whose name holds `/` or an escaped character is not falsely
// refused, while owner and name segments are never decoded. `says` opens the evidence text.
function repositoryUrlMismatch(url: unknown, says: string, collection: string, object: string, suffix: string): string | undefined {
  const repo = repositoryApi;
  // Not reached while a run judges targets only after repositoryIdentity() named the repository
  // (plan 33.1-25); kept so no caller can ever compare a present url with nothing.
  if (repo === undefined) {
    return `${says}, but the repository answer names no readable url to compare it with, so which repository it describes is not shown`;
  }
  const where = `this run's repository ${hostText(repo.href)}`;
  const loc = readApiUrl(url);
  if (loc === undefined) {
    return `${says}, which is not a url this check can read (a canonical https API url with no query or fragment, under ${where}, was expected)`;
  }
  if (!underRepository(loc, repo)) return `${says}, which is not under ${where}`;
  const head = `/${collection}/`;
  if (!loc.rest.startsWith(head) || !loc.rest.endsWith(suffix) || loc.rest.length <= head.length + suffix.length) {
    return `${says}, which is not a ${collection} endpoint of ${where}`;
  }
  let about: string;
  try {
    about = decodeURIComponent(loc.rest.slice(head.length, loc.rest.length - suffix.length));
  } catch {
    return `${says}, whose ${collection} name cannot be decoded`;
  }
  return about === object ? undefined : `${says}, which is about ${hostText(about)}, not ${hostText(object)}`;
}

// Why a classic protection body's `url` shows it is NOT about branch `name` of this run's
// repository, or undefined when it is: `<repository>/branches/<branch>/protection`, compared by
// repositoryUrlMismatch. An ABSENT url is not required: its absence says nothing about which branch
// the body describes, and the check's rename evidence comes from the branches/<b> answer (the
// main/master probe and the 404 `Not Found` path). A url that is present and names another endpoint,
// another repository or another host, or cannot be read, or cannot be compared because the
// repository answer named no readable url, is evidence the same run does not agree with, so the
// branch is `UNKNOWN - verify`.
function protectionUrlMismatch(url: unknown, name: string, says = `the protection endpoint's answer carries url ${hostText(url)}`): string | undefined {
  if (url === undefined) return undefined;
  return repositoryUrlMismatch(url, says, "branches", name, "/protection");
}

// One classic read per branch per run. Keyed by the branch name; the path is always branchPath(name).
const classicArmCache = new Map<string, ClassicArm>();

// The evidence phrase for a 200 answer that is not a protection record (the tests key on it).
const NOT_A_RECORD = "is not a branch protection record";

// What the main/master probe read this run (the main flow fills these before any verdict is made):
// the `protected` value each probed branch's own answer carried, each probed name the host
// answered as ANOTHER branch (mapped to the name it answered), and each probed name whose answer
// did not show a branch of that name (mapped to how it answered: a 404, another status, or a 200
// naming no readable branch).
interface ProbedFlag {
  state: FactState; // readFact(value, ACCEPT.branchProtectedFlag)
  value: unknown;
}
const probedProtected = new Map<string, ProbedFlag>();
const renamedBranches = new Map<string, string>();
const unshownBranches = new Map<string, string>();

// THE ONE AUTHORITY for "the same run shows that nothing asked under this name is evidence about a
// branch of that name" (red-team finding 2 of plan 33.1-23, D-30): a name the probe saw answered
// as another branch, or a name the probe did not show to exist. Every later read under such a
// name is refused: a `--branch` target of that name is UNKNOWN - verify and is never asked about,
// and nothing asked under it is evidence about a branch of that name.
// Whether the probe's own `protected` value contradicts a protection body under `name` (red-team
// finding 3 of plan 33.1-23, D-30): `false` does, and so does any present value that is not a
// boolean (it cannot be read, so it cannot be shown to agree). `true` and absence do not.
function probeContradictsBody(name: string): string | undefined {
  const flag = probedProtected.get(name);
  if (flag === undefined || flag.state === "held") return undefined;
  const says = flag.state === "failed" ? "reports protected false" : `reports a protected value this check cannot read (${hostText(flag.value)})`;
  return `branch ${hostText(name)} ${says}, but its classic protection endpoint answered with a protection body`;
}

// The other side of the same check (sibling of red-team finding 5 of plan 33.1-23): the probe read
// `protected` true, yet the rule list was read in full with no rule and the classic endpoint
// reports no classic protection. Both arms say "nothing" while the branch's own answer says
// "protected", so a `failed` from those arms would be a same-run contradiction.
function probeContradictsNone(name: string, rules: RulesetArm, classic: ClassicArm | undefined): string | undefined {
  if (probedProtected.get(name)?.state !== "held") return undefined;
  if (rules.read !== "full" || rules.rules.length > 0 || classic?.kind !== "none") return undefined;
  return `branch ${hostText(name)} reports protected true, but its rule list names no rule and ${classic.evidence}, so the same run disagrees with itself`;
}

// Both sides of the check, for whatever the classic arm answered.
function probeContradicts(name: string, rules: RulesetArm, classic: ClassicArm | undefined): string | undefined {
  return classic?.kind === "body" ? probeContradictsBody(name) : probeContradictsNone(name, rules, classic);
}

function contradictedName(name: string): string | undefined {
  const renamedTo = renamedBranches.get(name);
  if (renamedTo !== undefined) {
    return `the same run saw branch ${hostText(name)} answered as branch ${hostText(renamedTo)} (a renamed branch's old name answers this way)`;
  }
  const unshown = unshownBranches.get(name);
  if (unshown !== undefined) {
    return `the same run's branch endpoint answered ${unshown} for branch ${hostText(name)}, so the branch is not shown to exist`;
  }
  return undefined;
}

function readClassicArm(name: string, bp: string): ClassicArm {
  const cached = classicArmCache.get(name);
  if (cached !== undefined) return cached;
  const arm = readClassicArmOnce(name, bp);
  classicArmCache.set(name, arm);
  return arm;
}

function readClassicArmOnce(name: string, bp: string): ClassicArm {
  const prot = apiGet(`repos/{owner}/{repo}/branches/${bp}/protection`);
  if (prot.status === 200) {
    const elsewhere = protectionUrlMismatch(hostField(prot.body, "url"), name);
    if (elsewhere !== undefined) return { kind: "elsewhere", evidence: elsewhere };
    // THE ONE PLACE a classic arm becomes `body` (red-team finding 1 of plan 33.1-23): only a
    // protection record. Every reader of the arm (the branch floor) asks
    // its kind, so no reader can take a non-record as protection.
    if (isObject(prot.body) && readFact(prot.body, ACCEPT.classicProtectionRecord) === "held") return { kind: "body", body: prot.body };
    return {
      kind: "unreadable",
      // The body is not quoted: a non-record may still list actors, and evidence never names them.
      evidence: `the protection endpoint answered HTTP 200 with a body that ${NOT_A_RECORD} (a plain object with an enforce_admins object whose enabled is a boolean, and no message or protected key, was expected)`,
    };
  }
  const message = hostField(prot.body, "message");
  if (prot.status === 404 && message === "Branch not protected") {
    return { kind: "none", evidence: "the host reports no classic branch protection" };
  }
  if (prot.status === 404 && message === "Not Found") {
    const br = apiGet(`repos/{owner}/{repo}/branches/${bp}`);
    // Only an answer about the branch that was asked for counts (a renamed branch's old name
    // answers with the new branch's record).
    const brName = hostField(br.body, "name");
    if (br.status === 200 && brName === name) {
      // A present protection_url must name this branch's protection endpoint in this repository
      // (sibling of red-team B1 of plan 33.1-25): otherwise the answer is not shown to be about it.
      const brUrl = hostField(br.body, "protection_url");
      const brElsewhere = protectionUrlMismatch(brUrl, name, `the branch endpoint's answer carries protection_url ${hostText(brUrl)}`);
      if (brElsewhere !== undefined) return { kind: "elsewhere", evidence: brElsewhere };
      // Read through the same ACCEPT entry as the probe's value (sibling of red-team finding 3 of
      // plan 33.1-23): true and false are read, anything else is not readable.
      const flag = readFact(hostField(br.body, "protected"), ACCEPT.branchProtectedFlag);
      if (flag === "held") return { kind: "unreadable", evidence: "classic protection present; its rules are not readable with this token" };
      if (flag === "failed") return { kind: "none", evidence: "the branch reports no classic protection" };
      // The answer is about this branch, so it is not `elsewhere`; its protected value is not read.
      return {
        kind: "unreadable",
        evidence: `the protection endpoint answered HTTP 404 (Not Found) and the branch endpoint reports a protected value this check cannot read (${hostText(hostField(br.body, "protected"))})`,
      };
    }
    // Any other string name taints every read under this name. Only a usable, provably other name
    // (provablyAnotherName, red-team B3 of plan 33.1-24) is described as another branch.
    if (br.status === 200 && typeof brName === "string") {
      const evidence =
        usableBranch(brName) && provablyAnotherName(brName, name)
          ? `the branch endpoint answered about branch ${hostText(brName)}, not this one (a renamed branch's old name answers this way)`
          : `the branch endpoint answered HTTP 200 naming ${hostText(brName)}, which is neither this branch nor provably another one`;
      return { kind: "elsewhere", evidence };
    }
    return {
      kind: "unreadable",
      evidence: `the protection endpoint answered HTTP 404 (Not Found) and the branch endpoint answered ${answered(br)}`,
    };
  }
  return { kind: "unreadable", evidence: `the protection endpoint answered ${answered(prot)}` };
}

// --- branch verdict ---------------------------------------------------------------------------
function branchVerdict(name: string): Target {
  if (!usableBranch(name)) return branchUnknown(name, "this is not a branch name the check can ask the host about");
  const contradicted = contradictedName(name);
  if (contradicted !== undefined) return branchUnknown(name, `${contradicted}, so nothing asked under this name is evidence about it`);
  const bp = branchPath(name);

  const rulesetArm = readRulesetArm(bp);
  const bindings = rulesetBindings(rulesetArm);
  const fromRules = FLOOR_ITEMS.map((row) => rulesetReading(row, rulesetArm, bindings));
  // The classic arm is read only when the ruleset arm leaves some item not shown.
  const classicArm: ClassicArm | undefined = fromRules.every((r) => r.state === "held") ? undefined : readClassicArm(name, bp);
  // An answer about another branch taints every read made under this name, the ruleset arm too.
  if (classicArm?.kind === "elsewhere") return branchUnknown(name, classicArm.evidence);
  // Two endpoints naming one fact (D-30): the probe read `protected` false or unreadable, but the
  // classic protection endpoint answered with a protection body. The same run contradicts itself.
  const probeSays = probeContradicts(name, rulesetArm, classicArm);
  if (probeSays !== undefined) return { ...branchUnknown(name, probeSays), disagrees: true };
  const fromClassic = FLOOR_ITEMS.map((row): ArmReading =>
    classicArm === undefined ? plain("unknown", "not read (the ruleset arm shows every item)") : classicReading(row, classicArm),
  );

  const items = FLOOR_ITEMS.map((row, i) => ({
    fact: {
      id: row.id,
      requirement: row.requirement,
      state: combineArms(fromRules[i].state, fromClassic[i].state),
      evidence: `ruleset: ${fromRules[i].evidence}; classic: ${fromClassic[i].evidence}`,
    } satisfies Fact,
    fromRules: fromRules[i],
    fromClassic: fromClassic[i],
  }));
  const facts: Fact[] = BRANCH_FLOOR.map((row) =>
    row.kind === "item" ? items.find((i) => i.fact.id === row.id)!.fact : qualifierFact(row, items),
  );

  if (facts.every((f) => f.state === "held")) {
    const shownBy = items.map(({ fact, fromRules: r, fromClassic: c }) => {
      const arm =
        r.state === "held" && c.state === "held" ? "ruleset and classic protection" : r.state === "held" ? "ruleset" : "classic protection";
      return `${fact.requirement} (${arm})`;
    });
    const qualifier = facts.filter((f) => !items.some((i) => i.fact.id === f.id)).map((f) => `${f.requirement} (${f.evidence})`);
    return {
      kind: "branch",
      name,
      verdict: "protected",
      reason: `every branch floor item is shown: ${[...shownBy, ...qualifier].join(", ")}`,
      facts,
      rulesetArm,
    };
  }
  const verdict: Verdict = facts.some((f) => f.state === "failed") ? "unprotected" : "UNKNOWN - verify";
  const reason = facts
    .filter((f) => f.state !== "held")
    .map((f) => `${f.requirement}: ${f.state === "failed" ? "not shown" : "not readable"} (${f.evidence})`)
    .join("; ");
  return { kind: "branch", name, verdict, reason, facts, rulesetArm };
}

// --- the integration base (plan 51-02, BRANCH-03, 51 D-01 to D-05) ------------------------------
// `--pr-base <name>` asks one smaller question about one branch: may agent work be pushed under
// `delivery.model: integration-branch` while a human merges it into this base? The answer has its own words,
// so nobody takes it for the strict floor: `met`, `not met` or `UNKNOWN - verify`. It never changes a
// verdict, a count or the exit code (51 D-04), and it is no second reader: every fact comes from the
// answers branchVerdict already read for this branch.
interface IntegrationBase {
  name: string;
  state: "met" | "not met" | "UNKNOWN - verify";
  reasons: string[]; // empty exactly when the state is `met`
  reportOnly: string[]; // never changes the state (51 D-02)
}

// One fact the reading needs: `shown`; `against` (the host was read and says otherwise); or `unread`.
// Only `shown` lets the base read `met`.
interface BaseFact {
  state: "shown" | "against" | "unread";
  reason: string;
}

// THE THREE FLOOR ITEMS OF 51 D-01, by the id of their BRANCH_FLOOR row. A row is held only when a source
// that binds the account this check runs under shows it (bindSources), so "the account cannot bypass it"
// is part of each item. The strict qualifier row no_bypass is not used: it also covers the approval
// rows, which never stop the agent (51 D-02).
const BASE_FLOOR = [
  {
    id: "pull_request",
    against: "a pull request before merging is not required by any rule that binds this account",
    unread: "whether a pull request is required before merging could not be read",
  },
  {
    id: "no_force_push",
    against: "force pushes are not blocked by any rule that binds this account",
    unread: "whether force pushes are blocked could not be read",
  },
  {
    id: "no_deletion",
    against: "deletions are not restricted by any rule that binds this account",
    unread: "whether deletions are restricted could not be read",
  },
] as const;

function baseFact(state: BaseFact["state"], texts: { against: string; unread: string }): BaseFact {
  return { state, reason: state === "against" ? texts.against : state === "unread" ? texts.unread : "" };
}

function floorFacts(facts: Fact[]): BaseFact[] {
  return BASE_FLOOR.map((row) => {
    const state = facts.find((f) => f.id === row.id)?.state;
    return baseFact(state === "held" ? "shown" : state === "failed" ? "against" : "unread", row);
  });
}

// THE FIVE MERGE FACTS OF 51 D-05: does the base take a merge commit? A squash or a rebase would rewrite the
// commits of the integration branch, so the next batch would carry them again.
// THE POLARITY IS THE OPPOSITE OF THE FLOOR ROWS. There, one source that shows an item is enough. Here, one
// source that forbids merge commits is enough for `against`, and a fact is `shown` only when every source
// that could forbid them was read and none does. A rule counts whether or not this account can bypass its
// ruleset, because a human who merges the pull request would meet it.
const MERGE_FACTS = {
  repository: {
    against: 'the repository setting "Allow merge commits" is off (allow_merge_commit)',
    unread: 'whether the repository setting "Allow merge commits" is on could not be read (allow_merge_commit)',
  },
  methods: {
    against: "a pull request rule does not allow the merge method merge (allowed_merge_methods)",
    unread: "the merge methods that the pull request rules allow could not be read (allowed_merge_methods)",
  },
  rulesetLinear: {
    against: "a ruleset requires a linear history (rule required_linear_history)",
    unread: "whether a ruleset requires a linear history could not be read (rule required_linear_history)",
  },
  queue: {
    against: "the merge queue does not merge with a merge commit (merge_method)",
    unread: "the merge method of the merge queue could not be read (merge_method)",
  },
  classicLinear: {
    against: "classic branch protection requires a linear history (required_linear_history.enabled)",
    unread: "whether classic branch protection requires a linear history could not be read (required_linear_history.enabled)",
  },
} as const;

// One merge fact from what every source says about it. `inFull` is false when a source may be missing.
function mergeFact(readings: FactState[], inFull: boolean, texts: { against: string; unread: string }): BaseFact {
  if (readings.some((r) => r === "failed")) return baseFact("against", texts);
  return baseFact(inFull && readings.every((r) => r === "held") ? "shown" : "unread", texts);
}

function mergeFacts(rules: RulesetArm, classic: ClassicArm): BaseFact[] {
  const full = rules.read === "full";
  const parameter = (type: string, field: string): unknown[] => rulesOfType(rules.rules, type).map((rule) => hostField(hostField(rule, "parameters"), field));
  const linearRule = rulesOfType(rules.rules, "required_linear_history").length > 0;
  return [
    mergeFact([readFact(hostField(repo?.body, "allow_merge_commit"), ACCEPT.enabledFlag)], true, MERGE_FACTS.repository),
    mergeFact(parameter("pull_request", "allowed_merge_methods").map((v) => readFact(v, ACCEPT.mergeMethods)), full, MERGE_FACTS.methods),
    linearRule ? baseFact("against", MERGE_FACTS.rulesetLinear) : mergeFact([], full, MERGE_FACTS.rulesetLinear),
    mergeFact(parameter("merge_queue", "merge_method").map((v) => readFact(v, ACCEPT.mergeQueueMethod)), full, MERGE_FACTS.queue),
    classic.kind === "body"
      ? mergeFact([readFact(hostField(classic.body, "required_linear_history"), ACCEPT.disabledFlag)], true, MERGE_FACTS.classicLinear)
      : mergeFact([], classic.kind === "none", MERGE_FACTS.classicLinear),
  ];
}

// The approval rows, by id (51 D-02). One the host does not show, or that is not readable, is listed and never
// changes the state; the branch line says which of the two it is.
const REPORT_ONLY_ROWS: readonly string[] = ["approving_review", "stale_dismissal", "last_push_approval"];
function approvalsNotShown(facts: Fact[]): string[] {
  return facts.filter((f) => REPORT_ONLY_ROWS.includes(f.id) && f.state !== "held").map((f) => f.requirement);
}

// What this run read about the named base, or why nothing it read counts as evidence about it. The classic
// arm is asked here even when the rulesets show every floor item, because a linear history can be required
// there; it is cached, so no request is sent twice.
const ANSWERS_DISAGREE = "the host's own answers about this branch disagree with each other";
function baseEvidence(name: string): { rules: RulesetArm; classic: ClassicArm; facts: Fact[] } | { why: string } {
  const target = targets.find((t) => t.kind === "branch" && t.name === name);
  if (target === undefined) return { why: "this branch was not read" };
  if (target.disagrees) return { why: ANSWERS_DISAGREE };
  if (target.rulesetArm === undefined || target.facts === undefined) return { why: target.reason };
  const classic = readClassicArm(name, branchPath(name));
  if (classic.kind === "elsewhere") return { why: classic.evidence };
  if (probeContradicts(name, target.rulesetArm, classic) !== undefined) return { why: ANSWERS_DISAGREE };
  return { rules: target.rulesetArm, classic, facts: target.facts };
}

function integrationBase(name: string): IntegrationBase {
  const read = baseEvidence(name);
  if ("why" in read) return { name, state: "UNKNOWN - verify", reasons: [read.why], reportOnly: approvalsNotShown(unreadFacts(read.why)) };
  const facts = [...floorFacts(read.facts), ...mergeFacts(read.rules, read.classic)];
  const state = facts.every((f) => f.state === "shown") ? "met" : facts.some((f) => f.state === "against") ? "not met" : "UNKNOWN - verify";
  return { name, state, reasons: facts.filter((f) => f.state !== "shown").map((f) => f.reason), reportOnly: approvalsNotShown(read.facts) };
}

// The line. The reasons are bounded on their own, so a long one never cuts off the sentence of 51 D-02.
function integrationBaseLine(base: IntegrationBase): string {
  const reasons = base.reasons.length === 0 ? "" : ` — ${printable(base.reasons.join("; "), REASON_MAX)}`;
  const report =
    base.reportOnly.length === 0
      ? ""
      : ` — report only: ${printable(base.reportOnly.join(", "), REASON_MAX)}; the host does not prevent an agent on the same account from merging the pull request`;
  return `integration-base ${printable(base.name)}: ${base.state}${reasons}${report}`;
}

// --- the environment line: its name only (33.1 D-31 Q4) ----------------------------------------
// THE ONE READER of a user-controlled path in this check (brief 33.1-GAP-PLANNING-BRIEF.md DC-3,
// plan 33.1-25; D-19: the check must answer, and a check that hangs answers nothing). The config
// candidates sit in the user's working tree, where a FIFO, a directory or a device may stand at the
// path; reading one can block forever or never end, and even OPENING one changes it: opening a FIFO
// to read releases a writer blocked in open() there (which then dies writing to a closed pipe), and
// opening a terminal device can make it the controlling terminal (red-team B2 of plan 33.1-25). So
// the path is stat'ed FIRST (following a symlink) and anything that is not a regular file of at most
// CONFIG_MAX_BYTES is never opened. Only then is it opened read-only, non-blocking and with
// O_NOCTTY, and the SAME descriptor is fstat'ed: it must still be a regular file within the bound,
// and the same file (device and inode) the stat saw, which catches a path swapped between the two.
// The text is read never past the size that fstat reported. Anything else (absent, not a regular
// file, too large, swapped, or any error) is undefined: unreadable, and the caller falls through
// exactly as for an unparseable file. Both looks ask for bigint: a Windows file id has 64 bits and a
// plain number is exact only to 2^53, so a swapped file whose id rounds to the first one's would
// pass for it (Phase 50, W50-T269). This file may import only node builtins (it is copied alone
// into tools/grugops/), so it restates scripts/context-io.ts readRegularFileOrNull's rule rather
// than importing it. `O_NONBLOCK` and `O_NOCTTY` are absent on win32, where each flag is 0 (D-15
// keeps Windows behaviour out of scope).
const CONFIG_MAX_BYTES = 1024 * 1024;
function readConfigText(path: string): string | undefined {
  let before: BigIntStats;
  try {
    before = statSync(path, { bigint: true });
  } catch {
    return undefined;
  }
  if (!before.isFile() || before.size > CONFIG_MAX_BYTES) return undefined;
  let fd: number;
  try {
    fd = openSync(path, fsConstants.O_RDONLY | (fsConstants.O_NONBLOCK ?? 0) | (fsConstants.O_NOCTTY ?? 0));
  } catch {
    return undefined;
  }
  try {
    const st = fstatSync(fd, { bigint: true });
    if (!st.isFile() || st.size > CONFIG_MAX_BYTES || st.dev !== before.dev || st.ino !== before.ino) return undefined;
    const buf = Buffer.alloc(Number(st.size));
    let off = 0;
    while (off < buf.length) {
      const n = readSync(fd, buf, off, buf.length - off, off);
      if (n === 0) break;
      off += n;
    }
    return buf.subarray(0, off).toString("utf8");
  } catch {
    return undefined;
  } finally {
    closeSync(fd);
  }
}

function environmentName(): { name: string; source: string } {
  if (envFlag !== undefined && envFlag.length > 0) return { name: envFlag, source: "the --env flag" };
  for (const rel of [".grugops/factory.config.json", "agent-factory/config/factory.config.json"]) {
    // Through the one bounded reader: a candidate that is not a regular file within the bound is
    // skipped as unreadable (brief DC-3).
    const text = readConfigText(join(process.cwd(), rel));
    if (text === undefined) continue;
    try {
      const parsed: unknown = JSON.parse(text);
      if (isObject(parsed) && Array.isArray(parsed.environments) && parsed.environments.length > 0) {
        const last: unknown = parsed.environments[parsed.environments.length - 1];
        if (typeof last === "string" && last.length > 0) {
          return { name: last, source: `the last "environments" entry of ${rel}` };
        }
      }
    } catch {
      // unreadable or unparseable: fall through to the next source
    }
  }
  return { name: "production", source: 'the documented default (no --env flag and no usable "environments" list)' };
}


// THE PRODUCTION CHECKLIST, NOT READ (33.1 D-31 Q4, plan 33.1-41). Each `requirement` is byte-equal
// to a line of the production checklist in install/README.md §5, and host-protection.test.ts binds
// the two both ways. No code reads a host answer for any of these rows: the named human chose to
// narrow the check to the branch checklist (decision 33.1 D-31, Q4 `q4-narrow-scope`), so the
// environment line always reads `UNKNOWN - verify`, by design. The strings stay because `--json`
// publishes them as `floor.environment` and the environment target names one fact per row.
interface ChecklistRow {
  id: string;
  requirement: string;
}
const ENVIRONMENT_FLOOR: readonly ChecklistRow[] = [
  { id: "environment_exists", requirement: "has the name your deploy jobs use" },
  { id: "required_reviewer", requirement: "requires at least one reviewer" },
  // Plan 43.1-05 (D693, decision D-04): the reviewer gates a deploy only when the deploy credentials
  // are reachable solely through this environment, so the production checklist names that condition.
  // Plan 43.1-10 (review finding WR-04): an OIDC deploy holds no stored secret, so the trust
  // policy's subject is the second part.
  // Plan 43.1-13 (review findings WR-08 and IN-10): the trust policy's subject must also pin this
  // repository, and a deploy that runs outside any job naming this environment is not gated by it.
  { id: "deploys_through_environment", requirement: "is the only way a deploy reaches production: every production deploy runs as a job that references this environment, not through a hosting platform's own Git integration or a pull-based GitOps controller" },
  { id: "credentials_in_environment", requirement: "keeps the deploy credentials to itself: a stored deploy secret lives only in this environment's secrets, not in a repository or organization secret, a CI variable, a runner or a developer machine, and an OIDC trust policy for the deploy accepts only tokens whose subject names this repository and this environment (`repo:<owner>/<repo>:environment:<name>`, or in the immutable format `repo:<owner>@<owner-id>/<repo>@<repo-id>:environment:<name>`), not a branch, the whole repository, or a wildcard over repositories or owners" },
  { id: "no_self_review", requirement: "prevents self-review" },
  { id: "no_admin_bypass", requirement: "does not let administrators bypass its protection rules" },
  { id: "branch_policy", requirement: "allows deployments only from protected branches" },
];

// The evidence every production row carries: nothing was read.
const NOT_READ_BY_DESIGN = "not read by design (33.1 D-31)";

// The environment line (33.1 D-31 Q4). It makes no gh call and reads no host answer. It names the
// environment and where the name came from, says the check does not read it, and points at the
// production checklist. It is not a verdict on the environment: the summary and the exit code count
// branch targets only.
function environmentByDesign(name: string, source: string): Target {
  const reason =
    "not checked by design: this check does not read the production environment (decision 33.1 D-31); " +
    "confirm each production line of the git-host setup checklist in install/README.md §5 yourself, where it can be seen: the reviewer, self-review, administrator-bypass and deployment-branch lines in the environment's settings, the name line in the environment's settings and your workflow files, the deploy-path line in your workflow files and in any hosting platform or GitOps controller that can deploy, and the credential line in repository and organization secrets and variables, your runners and each cloud role's trust policy; " +
    "a release still needs the named human's confirmation, whatever this line says" +
    `; environment name from ${source}`;
  return {
    kind: "environment",
    name,
    verdict: "UNKNOWN - verify",
    reason,
    facts: ENVIRONMENT_FLOOR.map((row) => ({ id: row.id, requirement: row.requirement, state: "unknown", evidence: NOT_READ_BY_DESIGN })),
  };
}

// --- bad usage (IN-04), then the test-seam notice ------------------------------------------------
// A command line the loop above refused ends the run here, with exit 2, before any gh call. The
// reason goes to stderr and one `HOST-PROTECTION: the check could not run (bad usage: …)` line to
// stdout, each written synchronously. This mid-script exit is safe: nothing larger than one line has
// been written yet, so nothing can still be queued on a pipe for the exit to drop (WR-04).
if (usageError !== undefined) {
  const why = printable(usageError);
  writeAllSync(2, `host-protection: ${why} (usage: ${USAGE})\n`);
  writeAllSync(1, `HOST-PROTECTION: the check could not run (bad usage: ${why}) — UNKNOWN - verify\n`);
  process.exit(2);
}
if (ghScript !== undefined) {
  // Said on stderr so the stdout line contract is unchanged, and said every time, so a run that
  // took its answers from a script rather than from gh is never mistaken for a host reading.
  process.stderr.write(`host-protection: --gh-script test seam in use (${printable(ghScript)}); these verdicts do not come from gh.\n`);
}

// --- the check --------------------------------------------------------------------------------
const targets: Target[] = [];
const env = environmentName();

let cannotAsk: string | undefined;
// The repository the run inspected (repositoryIdentity), or why it is not named. The report's
// first line says one or the other.
let repositoryName: string | undefined;
let repositoryUnnamed: string | undefined;
if (ghScript !== undefined && !existsSync(ghScript)) {
  cannotAsk = "gh is not available on this machine, so the host could not be asked";
} else {
  const auth = runGh(["auth", "status"]);
  if (auth.spawnError !== undefined) cannotAsk = "gh is not available on this machine, so the host could not be asked";
  else if (auth.status !== 0) cannotAsk = "`gh auth status` failed, so the host could not be asked";
}

// Every branch target UNKNOWN - verify with one reason: the host could not be asked, or it did not
// name the repository it answered for. Every target keeps one fact per row of its table. The
// environment line is added after the branch targets on every path (below), the same line each time.
function everyTargetUnknown(why: string): void {
  for (const name of ["(default branch)", ...extraBranches]) {
    targets.push(branchUnknown(name, why));
  }
}

const repo = cannotAsk === undefined ? apiGet("repos/{owner}/{repo}") : undefined;
const identity = repo === undefined ? undefined : repositoryIdentity(repo);
if (cannotAsk !== undefined) {
  repositoryUnnamed = cannotAsk;
  everyTargetUnknown(cannotAsk);
} else if (repo === undefined || identity === undefined || "why" in identity) {
  // Re-review WR-04 (plan 33.1-25): a run that cannot name the repository it inspected claims
  // nothing about any target, and asks no further endpoint.
  const why = identity !== undefined && "why" in identity ? identity.why : `the repository endpoint was not asked, ${UNNAMED_REPOSITORY}`;
  repositoryUnnamed = why;
  everyTargetUnknown(why);
} else {
  repositoryName = identity.name;
  // The repository a protection body's url must name (red-team finding 4 of plan 33.1-23), from
  // the same identity the report prints.
  repositoryApi = identity.api;
  const names: string[] = [];
  // The probe fills renamedBranches (main/master names the host answered as another branch) and
  // probedProtected (the `protected` value each probed answer carried about itself), module-level,
  // because branchVerdict reads them.
  const renamed = renamedBranches;
  const probed = probedProtected;
  const defaultBranch = hostField(repo.body, "default_branch");
  if (repo.status === 200 && typeof defaultBranch === "string") {
    names.push(defaultBranch);
  } else {
    targets.push(branchUnknown("(default branch)", `the repository endpoint answered ${answered(repo)}; the default branch is unknown`));
  }
  for (const b of ["main", "master"]) {
    if (names.includes(b)) continue;
    const res = apiGet(`repos/{owner}/{repo}/branches/${b}`);
    // GitHub answers a RENAMED branch's old name with the branch it was renamed to (measured
    // 2026-09-27: `branches/master` → 200 with `"name": "main"` on a repository whose master was
    // renamed). Only an answer about the branch that was asked for shows the branch exists.
    const answeredName = hostField(res.body, "name");
    // A rename only when the answer names a usable branch that is PROVABLY another name
    // (provablyAnotherName, red-team B3 of plan 33.1-24): an empty, `..`, `-x`, spaced or
    // control-character name, or the probed name in another case or with an invisible character,
    // shows neither this branch nor another one, so the branch is not shown to exist.
    const renamedTo = typeof answeredName === "string" && usableBranch(answeredName) && provablyAnotherName(answeredName, b) ? answeredName : undefined;
    // A present protection_url must name this branch's protection endpoint in this repository
    // (sibling of red-team B1 of plan 33.1-25, DC-1); otherwise the answer does not show the branch.
    const probeUrl = hostField(res.body, "protection_url");
    const probeElsewhere =
      res.status === 200 && answeredName === b
        ? protectionUrlMismatch(probeUrl, b, `HTTP 200 about ${hostText(b)} carrying protection_url ${hostText(probeUrl)}`)
        : undefined;
    if (probeElsewhere !== undefined) {
      unshownBranches.set(b, probeElsewhere);
      targets.push(branchUnknown(b, `could not tell whether the branch exists: the branch endpoint answered ${probeElsewhere}`));
    } else if (res.status === 200 && answeredName === b) {
      names.push(b);
      // Read through ACCEPT.branchProtectedFlag. An ABSENT key is not recorded, and stays neutral:
      // every branch the probe never asks (the default branch, each --branch, a listed branch) has
      // no probe value either, so absence cannot count as a contradiction without making every such
      // branch unknown, and the probe value is never evidence of protection, only a check against
      // a protection body.
      const flag = hostField(res.body, "protected");
      if (flag !== undefined) {
        const state = readFact(flag, ACCEPT.branchProtectedFlag);
        probed.set(b, { state, value: flag });
      }
    } else if (res.status === 200 && renamedTo !== undefined) renamed.set(b, renamedTo);
    else {
      // Not shown to exist (red-team finding 2 of plan 33.1-23): a 404 omits the target, but the
      // name is recorded, so no later read under it (a --branch, the classic arm cache) is taken as
      // evidence about a branch of that name.
      const how = res.status === 200 ? `HTTP 200 naming ${hostText(answeredName)} (neither this branch nor provably another one)` : answered(res);
      unshownBranches.set(b, how);
      if (res.status !== 404) {
        targets.push(branchUnknown(b, `could not tell whether the branch exists: the branch endpoint answered ${how}`));
      }
    }
  }
  // A `--branch` name the same run contradicts (answered as another branch, or not shown to exist)
  // is never judged: contradictedName() is the one authority (red-team findings 3 of plan 33.1-22
  // and 2 of plan 33.1-23, D-30).
  for (const b of extraBranches) {
    if (names.includes(b) || targets.some((t) => t.kind === "branch" && t.name === b)) continue;
    const contradicted = contradictedName(b);
    if (contradicted === undefined) names.push(b);
    else targets.push(branchUnknown(b, `${contradicted}, so nothing asked under this name is evidence about it`));
  }
  for (const b of names) targets.push(branchVerdict(b));
}
// The environment line, after every branch target, on every path (33.1 D-31 Q4): the check does not
// read the environment, so whether the host could be asked changes nothing on this line.
targets.push(environmentByDesign(env.name, env.source));

// --- report -----------------------------------------------------------------------------------
let p = 0;
let u = 0;
let k = 0;
// The first line names the repository the run inspected, as gh resolved `{owner}/{repo}`
// (re-review WR-04, plan 33.1-25).
console.log(
  repositoryName !== undefined
    ? `repository ${printable(repositoryName)}`
    : `repository UNKNOWN - verify — ${printable(repositoryUnnamed ?? `the repository endpoint was not asked, ${UNNAMED_REPOSITORY}`, REASON_MAX)}`,
);
// Only branch targets are counted (33.1 D-31 Q4): the environment line is UNKNOWN - verify by design
// and is not a verdict, so counting it would make every run exit 2 and hide the branch floor's answer.
// It is printed with the branch lines, before the summary.
for (const t of targets) {
  if (t.kind === "branch") {
    if (t.verdict === "protected") p++;
    else if (t.verdict === "unprotected") u++;
    else k++;
  }
  console.log(`${t.kind} ${printable(t.name)}: ${t.verdict} — ${printable(t.reason, REASON_MAX)}`);
}
// The integration-base line (plan 51-02), only with `--pr-base`. It is not a target: it is not counted, and
// the exit code below does not read it (51 D-04).
const base = prBase === undefined ? undefined : integrationBase(prBase);
if (base !== undefined) console.log(integrationBaseLine(base));
console.log(`HOST-PROTECTION: ${p} protected, ${u} unprotected, ${k} UNKNOWN - verify; production environment not checked (UNKNOWN - verify by design)`);
// A run with no branch target answered nothing, so it is never exit 0 (it cannot happen while the
// default branch is always a target; the check stays fail-closed if that ever changes).
const exitCode = u > 0 ? 1 : k > 0 ? 2 : p > 0 ? 0 : 2;
if (wantJson) {
  console.log(
    JSON.stringify(
      {
        ok: exitCode === 0,
        repository: repositoryName ?? null,
        floor: {
          branch: BRANCH_FLOOR.map((row) => row.requirement),
          environment: ENVIRONMENT_FLOOR.map((row) => row.requirement),
        },
        targets: targets.map((t) => ({
          kind: t.kind,
          name: printable(t.name),
          verdict: t.verdict,
          reason: printable(t.reason, REASON_MAX),
          ...(t.facts === undefined
            ? {}
            : {
                facts: t.facts.map((f) => ({
                  id: f.id,
                  requirement: f.requirement,
                  state: f.state,
                  evidence: printable(f.evidence, REASON_MAX),
                })),
              }),
        })),
        ...(base === undefined
          ? {}
          : {
              integration_base: {
                name: printable(base.name),
                state: base.state,
                reasons: base.reasons.map((why) => printable(why, REASON_MAX)),
                report_only: base.reportOnly,
              },
            }),
        calls,
      },
      null,
      2,
    ),
  );
}
// THE TAIL SETS THE CODE; IT DOES NOT EXIT (WR-04, plan 33.1-41). stdout to a pipe is asynchronous
// on darwin, and an immediate exit drops whatever is still queued there. The gap-round-2 review
// measured it: with 30 `--branch` flags and `--json`, piped through a reader that waits 2 s, the
// block arrived cut at 65536 bytes while the same run wrote 96801 bytes to a file. The installer
// measured and fixed the same class (install/install.ts, the `process.exitCode` note at its
// INCOMPLETE tail). Setting the code and falling off the end lets Node flush stdout first, and the
// code still reaches a chained caller (`node host-protection.js && next-step` still stops on 1 or
// 2). This is the last statement of the module; the only immediate exits left are the
// uncaughtException handler and the bad-usage check, and each writes synchronously first.
process.exitCode = exitCode;
