---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-11-29T22:25:02Z
depth: standard
files_reviewed: 20
files_reviewed_list:
  - CONTRIBUTING.md
  - .github/workflows/release.yml
  - install/agents-record.test.ts
  - install/install.js
  - install/install.test.ts
  - install/install.ts
  - install/message-references.test.ts
  - install/mode-census.test.ts
  - install/README.md
  - install/target-rules.test.ts
  - install/uninstall.js
  - install/uninstall.ts
  - install/user-file.js
  - install/user-file.ts
  - package.json
  - scripts/check-foundation-guards.test.ts
  - scripts/release-ci-gate.js
  - scripts/release-ci-gate.test.ts
  - scripts/release-ci-gate.ts
  - scripts/release-workflow.test.ts
findings:
  critical: 0
  warning: 2
  info: 3
  total: 5
status: issues_found
---

# Phase 46: Code Review Report (incremental re-review after gap closure 46-11..46-14)

**Reviewed:** 2026-11-29T22:25:02Z
**Depth:** standard
**Files Reviewed:** 20
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

This is an incremental re-review of the changes since `967ed8f2` (plans 46-11, 46-12, 46-13 and the docs-only 46-14). The review read the `.ts` sources in full around each change and checked the `.js` only for drift. `npm run freshness` reported all 103 committed `.js` files fresh. `scripts/release-ci-gate.test.ts`, `scripts/release-workflow.test.ts` and `install/target-rules.test.ts` pass (134 tests). The WR-02 behaviour was reproduced in a scratch repository: install into `r/sub`, then `uninstall --dry-run` from `r/sub` gave a `verify` line and exit 3, and `install --dry-run` printed the stderr warning.

The census re-pins in `agents-record.test.ts`, `message-references.test.ts`, `mode-census.test.ts`, `install.test.ts` and `check-foundation-guards.test.ts` each move up by exactly the module, call site or exit that was added, with a written reason. None of them was loosened to hide a failure. `package.json` excludes `scripts/release-ci-gate.js` from the package; `npm pack --dry-run` confirms this.

There are no blockers. The two new warnings are in the release CI gate:
- WR-05: the gate's pass is order-dependent, so a red run on the tagged commit can be ignored.
- WR-06: a slow CI run or an API rate limit fails the gate, and the documented remedy then costs a version number.

### Status of the prior warnings

- **WR-01 — verified correct.** `findRepoTop` now returns null for a start that is not an existing folder (`user-file.ts:483-487`), so the walk no longer climbs through missing folders. `install.ts:3924-3938` refuses a target that is not an existing folder before the D-14 check. It covers install and `--migrate`; `--check`, `--update` and `--prune-old-kit` have already exited and create nothing. The refusal is not exempted by DRY_RUN or `--allow-self`, and it comes before any stdout banner or write: the first `console.log` is at `install.ts:9190`, and agent selection is at `:7675`. `uninstall.ts:2569-2583` adds the same refusal. Under npx, both binaries print a stderr note when the target came from `TARGET`. `TARGET_FROM_ENV` is cleared when the user types an answer at the prompt. The remaining gap in checkout mode, a stray `TARGET` that names an existing folder, is IN-13.
- **WR-02 — verified correct.** `markerFoldersBelowTop` (`user-file.ts:516-532`) probes each folder from `cwd` up to, but not including, the top level with `lstat` and never reads the marker. It is called only when the target came from the walk-up. Uninstall counts a `verify` (INCOMPLETE banner, exit 3) when the top level's marker is `absent`, and otherwise writes a stderr warning (`uninstall.ts:2694-2709`). Install warns and keeps its exit code (`install.ts:741-750`). Both compare paths derived from `process.cwd()`, so their spellings agree. IN-14 notes a small issue in the printed uninstall command.
- **WR-03 — fixed, with a caveat.** The `ci-passed` job gates `publish`. It has `actions: read` (only that job does), passes the token through `env:`, and checks out with `persist-credentials: false`. The token goes only into the Authorization header; a test asserts it is in no URL and no logged line. Fetch error messages do not carry the token. Every unexpected response shape fails closed. The pass rule is order-dependent, though (WR-05).
- **WR-04 — the code change is verified; the protection is not yet in effect.** `publish` declares `environment: npm-release`, and the shape test pins it to that job alone. The protection depends on human steps that the CONTRIBUTING.md release record lists as still open:
  - the environment's only rule has type `branch`, not tag;
  - there is no `v*` tag ruleset (`rulesets` returned `[]`);
  - the trusted publisher does not yet require the environment.

  Until the branch rule becomes a tag rule, GitHub may refuse the next tag-started `publish` job after every gate has passed. The record already calls this `UNKNOWN - verify`, and CONTRIBUTING says a failed run after tagging costs a version. The release.yml comments also leave out the ruleset requirement (IN-15).

## Warnings

### WR-05: The CI gate passes as soon as one run succeeds, so a red result on the same commit is ignored whenever it finishes later

**File:** `scripts/release-ci-gate.ts:115-131`, `scripts/release-ci-gate.test.ts` (case "passes when one run succeeded and another is still in progress"), `CONTRIBUTING.md:131-136`, `scripts/release-ci-gate.ts:46-50`
**Issue:** `ciGateVerdict` returns `fail` only for a counted job that has already completed non-success. Otherwise it returns `pass` as soon as any counted job has completed `success`, even while another counted job is `queued` or `in_progress`. A unit test pins that behaviour. The header says "Any counted job that completed with a conclusion other than `success` fails the gate, even next to a success: a second run that went red on the same commit is a signal a human reads before staging". CONTRIBUTING says the gate "fails when such a job on that commit concluded anything else". Neither holds when the red run finishes second.

In the documented normal flow (push `main`, then push the tag), the `main` push run is usually green by the time `ci-passed` starts. The gate then passes on its first poll. The tag-push `ci` run, which runs the same commit with a tag ref, is never looked at, and a failure in it (a flaky test, or a step that behaves differently on a tag ref) is not part of the decision. The release can stage while a CI run on the tagged commit is red. That is the gap WR-03 was meant to close, even if a narrower one.
**Fix:** Pick one rule and make the code and both documents say it:
- Strict: pass only when every counted job has completed and none failed.
  ```ts
  const pending = counted.filter((o) => o.status !== "completed");
  if (good.length > 0 && pending.length === 0) return { verdict: "pass", ... };
  if (good.length > 0) return { verdict: "wait", reason: `${REQUIRED_CI_JOB} succeeded in run ${...}; waiting for run ${...} on the same commit` };
  ```
  Because the tag push always starts a ci run, this waits for that run (about 36 minutes, measured). The 50-minute budget must allow for it (see WR-06).
- Lenient: keep the code and change the header and CONTRIBUTING.md:131-136 to say "passes on the first `success`; a run on the same commit that finishes red later is not read".

### WR-06: A slow but green CI run, or a GitHub API rate limit, fails the gate, and the documented remedy costs a version number

**File:** `scripts/release-ci-gate.ts:39-44,163-164,266-268`, `.github/workflows/release.yml:109-131`, `CONTRIBUTING.md:150-152`
**Issue:**
- **Timeout.** The gate waits at most 50 minutes from when `ci-passed` starts, and that is after `gates` (npm ci plus freshness). The script's own header says the required ubuntu job "took 36 minutes in the tag-push run of 2026-11-29". That leaves about 14 minutes of margin for runner queue time and suite growth, and the suite grows every plan. When CI is slow, the gate times out on a commit whose CI is green.
- **Rate limits.** `getList` treats every non-5xx, non-2xx status as fatal at once. That includes 429 and the 403 GitHub returns for a primary or secondary rate limit. Both clear on their own, unlike a missing permission.
- **Remedy.** CONTRIBUTING.md:150-152 says "When `ci-passed` fails, nothing is staged; the fix ships as the next version". D-07's reason for never reusing a version is that npm versions are permanent. When `ci-passed` fails, nothing reached npm, so a GitHub-side hiccup gets the same remedy as a red test suite: a new version number and a dead tag.
**Fix:**
- Treat 429, and 403 with `x-ratelimit-remaining: 0` or a `retry-after` header, as transient. `fetchJson` has to pass those headers back.
- Raise the job's `timeout-minutes` and the default wait together, keeping the wait below the job timeout. Or start counting from the ci run's `run_started_at` rather than from this job's start.
- In CONTRIBUTING.md, separate the cases. If `ci-passed` failed because CI was red, ship the fix as the next version. If it timed out or the API refused, nothing was staged, so "Re-run failed jobs" on the same release run is safe: it re-runs the same reviewed `release.yml` at the same tagged commit and re-uses the same version.

## Info

### IN-13: In checkout mode, a stray `TARGET` that names an existing folder still redirects the install without a word

**File:** `install/install.ts:612-616,675-680`, `install/uninstall.ts:2589-2594`
**Issue:** The WR-01 fix refuses a missing folder. When `TARGET` names a folder that exists (for example `TARGET=build` in a repository that has `build/`), install and `--migrate` still land in that subfolder. The D-14 check passes, because the subfolder is inside the work tree. The npx note goes to stderr only under npx; a checkout run prints nothing, because every installer test sets `TARGET`. This was the maintainer's choice (a note, not a refusal), and the README now documents it. The README's headline command is npx, which does print the note, so the risk is small.
**Fix:** Optional. In checkout mode, print the same note when `TARGET` came from the environment and the run is not a test. A test-only opt-out variable would keep the test runs quiet.

### IN-14: Uninstall's command for the subfolder install uses this run's agent flags, not the agents that install records

**File:** `install/uninstall.ts:2695`
**Issue:** `removeThere` is built from `HOST_TOOLS.filter((h) => REMOVE.has(h.id))`, the agents of the current run. Reproduced: `r/sub` holds a Claude Code install, and `uninstall --dry-run --codex` from `r/sub` prints ``To remove that install, run `... uninstall.js --target .../r/sub --codex` ``. Running that command removes nothing from `r/sub`, yet the text calls it the command that removes "that install". With no agent flag, the command has no flag and removes every agent, which is correct.
**Fix:** Build the command with no agent flag (`[]`), as install's warning does (`install.ts:747`). Or word it as "to remove the named agents from that install".

### IN-15: release.yml says the environment plus the trusted publisher are enough; CONTRIBUTING says the tag ruleset is also required

**File:** `.github/workflows/release.yml:33-35,146-154`
**Issue:** Both comment blocks say that once the environment is limited to `v*` tags and the trusted publisher requires it, "a release.yml edited on a branch cannot get a token npm accepts". CONTRIBUTING.md, step 2 of "Protecting the publish job", says otherwise: "The environment's rule checks only the tag's name. Without the ruleset, anyone with write access can tag a commit whose `release.yml` was edited, and that run passes the environment's tag rule." The workflow's comments leave out the control that closes WR-04, and the record shows that control is not in place yet.
**Fix:** In both comment blocks, add "and a tag ruleset limits who may create `v*` tags (CONTRIBUTING.md step 2)" to the list of conditions.

---

_Reviewed: 2026-11-29T22:25:02Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
