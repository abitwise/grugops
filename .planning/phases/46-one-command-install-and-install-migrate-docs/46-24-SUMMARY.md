---
phase: 46-one-command-install-and-install-migrate-docs
plan: 24
subsystem: release
tags: [github-actions, release, contributing, ci, permissions, concurrency, sha-pinning]

requires:
  - phase: 46-one-command-install-and-install-migrate-docs
    provides: "plan 46-23's empty-output paragraph and the release.yml gates/ci-passed/publish jobs"
provides:
  - "CONTRIBUTING.md step 2: the gates job's own on-main check before the run check, and a wait-only empty-output paragraph with a stop point"
  - "release.yml: per-tag concurrency, persist-credentials false on every checkout, no publish checkout, SHA-pinned publish actions"
  - "ci.yml: top-level permissions contents: read"
  - "release-workflow.test.ts: tests for WR-15, IN-32, IN-33 and IN-03 to IN-06"
affects: [46-25, 46-26, release, verify-work]

actuals:
  tokens: 5200
  tasks: 3
  commits: 5
plan_head_before: e7b9dd5fd9e823587c260f21f50bb8f7504de075
plan_head_after: a2e98917dc2bbb56578f9f0d139aa4dee720c48e

tech-stack:
  added: []
  patterns:
    - "A doc command is tested by building it from the workflow lines it mirrors, so the doc and the workflow cannot drift apart silently"
    - "Actions in the id-token job are pinned to a commit SHA read from the GitHub API, with the release in a trailing comment"

key-files:
  created: []
  modified:
    - CONTRIBUTING.md
    - scripts/release-workflow.test.ts
    - .github/workflows/release.yml
    - .github/workflows/ci.yml
    - .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md

key-decisions:
  - "Publish job comment says the job 'may request an OIDC token' rather than naming id-token: write, because the existing test allows the text id-token on exactly one line"
  - "Header SECURITY SHAPE says 'no checkout keeps its credentials' rather than naming persist-credentials: false, so the key appears exactly twice in release.yml (plan acceptance count)"
  - "Pinned actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 (v4.4.0) and actions/download-artifact@d3f86a106a0bac45b974a628896c90dbdf5c8093 (v4.3.0), both read from the GitHub API on 2026-12-01 and equal to the planner's read"

patterns-established:
  - "Pattern: the on-main command in CONTRIBUTING.md is derived in the test from release.yml's gates lines ($GITHUB_SHA replaced by $sha)"

requirements-completed: [INST-07, INST-06]

coverage:
  - id: D1
    description: "CONTRIBUTING.md step 2 states, before the run check, that only a commit on GitHub's main may be tagged and gives the gates job's own on-main test as one command (WR-15, IN-32)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#the on-main check comes before the run check and is the gates job's own test (review WR-15, IN-32)"
        status: pass
      - kind: other
        ref: "Task 1 probe: deleting the ONMAIN line makes test A fail (WR-15 probe OK)"
        status: pass
      - kind: other
        ref: "Task 1 verify: ONMAIN cut from CONTRIBUTING.md prints 'not on main' for HEAD 4012ec31 and 'on main' for origin/main ef06b442"
        status: pass
    human_judgment: false
  - id: D2
    description: "The empty-output paragraph keeps only the wait case and says to open the Actions tab when no run is listed a few minutes after the push (IN-33); plan 46-23's two-case sentence is gone"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#no output: the commit is on main, so wait for its run, and look into a run that never appears before tagging (review WR-14, IN-33)"
        status: pass
    human_judgment: false
  - id: D3
    description: "release.yml concurrency is per tag (IN-03), every checkout sets persist-credentials: false and publish has none (IN-04), publish actions are SHA-pinned (IN-05); ci.yml has top-level contents: read (IN-06)"
    requirement: INST-06
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts (IN-03, github.ref_name, IN-04, IN-05, IN-06 tests)"
        status: pass
      - kind: other
        ref: "PyYAML shape check on release.yml and ci.yml"
        status: pass
      - kind: other
        ref: "gh api re-read: each pinned SHA is the commit of the release tag its comment names"
        status: pass
    human_judgment: false
  - id: D4
    description: "Live proof: the next ci run under contents: read stays green, and the next release run's gates fetch and the checkout-less, SHA-pinned publish job stage the tarball"
    requirement: INST-06
    verification: []
    human_judgment: true
    rationale: "Needs a push of main and a release tag, which this plan must not make (D-03, D-07); the tests hold the text, not the runs"
  - id: D5
    description: "46-REVIEW-DISPOSITION.md marks WR-15, IN-32, IN-33 and IN-03 to IN-06 fixed with this plan's commits; open: 6, total: 48"
    verification:
      - kind: other
        ref: "Task 3 disposition verify ('disposition OK') and source-commit verify ('plan 46-24 source commits OK')"
        status: pass
    human_judgment: false

duration: 9min
completed: 2026-12-01
status: complete
---

# Phase 46 Plan 24: On-main check before tagging, and release workflow hardening Summary

**CONTRIBUTING.md step 2 now runs the gates job's own `git fetch origin main && git merge-base --is-ancestor "$sha" origin/main` check before the run check. release.yml uses one concurrency group per tag, keeps no checkout token, has no publish checkout and pins the publish actions to SHAs read from the GitHub API. ci.yml runs with `contents: read`.**

## Performance

- **Duration:** 9 min
- **Started:** 2026-12-01T13:22:42Z
- **Completed:** 2026-12-01T13:31:59Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- G-46-16 and the CONTRIBUTING part of G-46-17: step 2 says "Tag only a commit on GitHub's `main`" before the run check, and gives the gates job's own test as one command. Run as printed, it says `not on main` for the unpushed HEAD.
- The empty-output paragraph keeps only the wait case. It now says when to stop waiting: if no run is listed a few minutes after the push, open the Actions tab (IN-33).
- G-46-17 workflow part: IN-03 (per-tag concurrency), IN-04 (no persisted credentials, publish checkout removed), IN-05 (SHA-pinned publish actions) and IN-06 (read-only ci.yml).
- Seven review findings are marked fixed in 46-REVIEW-DISPOSITION.md, with each finding's commits.

## Task Commits

1. **Task 1 (tracer): WR-15, IN-32, IN-33**
   - RED `898d037b`: `test(46-24): pin step 2's on-main check and the wait-only empty output (review WR-15, IN-32, IN-33)`
   - GREEN `4012ec31`: `docs(46-24): step 2 checks the commit is on GitHub's main before the run check (review WR-15, IN-32, IN-33)`
2. **Task 2: IN-03 to IN-06**
   - RED `16f6c1e3`: `test(46-24): pin per-tag concurrency, checkout credentials, publish action SHAs and ci.yml permissions (review IN-03 to IN-06)`
   - GREEN `5bc03317`: `fix(46-24): per-tag release concurrency, no kept checkout token, SHA-pinned publish actions, read-only ci permissions (review IN-03 to IN-06)`
3. **Task 3: disposition**, `a2e98917`: `docs(46-24): mark WR-15, IN-32, IN-33 and IN-03 to IN-06 fixed in the review disposition`

Commits per finding: WR-15, IN-32, IN-33 = 898d037b, 4012ec31. IN-03, IN-04, IN-05, IN-06 = 16f6c1e3, 5bc03317.

## Task 1 evidence

**RED** (`npx vitest run scripts/release-workflow.test.ts`, before the docs commit): `Tests 2 failed | 96 passed (98)`. The two failures:
- test A: `AssertionError: step 2 gives the gates job's on-main test as one line: expected [] to have a length of 1 but got +0`
- test B: `AssertionError: expected '# contributing to grugops ...' to contain 'printed on main, wait until its run i...'`

Semantic assessment: both target tests ran. Each failed on its planned assertion: the ONMAIN line was missing, and so was phrase P6. There was no load or syntax fault, and the other 96 tests passed.

**GREEN** (`npx vitest run scripts/release-workflow.test.ts scripts/release-ci-gate.test.ts`): `Test Files 2 passed (2)`, `Tests 224 passed (224)`.

**Probe** (ONMAIN deleted in the working tree, then restored): `Tests 1 failed | 1 passed | 96 skipped (98)`, then `WR-15 probe OK`. The `-t` filter also matches test B through the describe title. Test B passed and test A failed, as intended.

**On-main run as printed** (ran `git fetch origin main` twice, once per case):
```
HEAD: not on main; origin/main: on main
on-main check as printed: not on main for the unpushed HEAD, on main for origin/main OK
```
HEAD was 4012ec31 and origin/main was ef06b442. `git branch -r --contains HEAD` was empty.

**Diff gate:**
```
@@ -149,0 +150,13 @@
@@ -164,4 +177,5 @@
CONTRIBUTING.md: the insertion and the paragraph, two hunks OK
```
`npm run typecheck` exited 0. Acceptance counts: `If the commit` 0; ONMAIN fragment 1; `review WR-15, IN-32` 2; `plan 46-24` 1. `git log` for CONTRIBUTING.md shows one subject, `docs(46-24)`.

**Tracer gate:** the run was interactive in `end-of-phase` mode with automated-only verify. The verify was re-run and passed, so expansion went ahead with no checkpoint.

## Task 2 evidence

**Precondition:** `gh auth status` exited 0.

**GitHub API reads (2026-12-01):**
```
$ gh api repos/actions/setup-node/git/ref/tags/v4 --jq '.object.type + " " + .object.sha'
commit 49933ea5288caeca8642d1e84afbd3f7d6820020
$ gh api "repos/actions/setup-node/git/matching-refs/tags/v4." --paginate --jq '.[] | select(.object.sha == "49933ea5288caeca8642d1e84afbd3f7d6820020") | .ref'
refs/tags/v4.4.0
$ gh api repos/actions/download-artifact/git/ref/tags/v4 --jq '.object.type + " " + .object.sha'
commit d3f86a106a0bac45b974a628896c90dbdf5c8093
$ gh api "repos/actions/download-artifact/git/matching-refs/tags/v4." --paginate --jq '.[] | select(.object.sha == "d3f86a106a0bac45b974a628896c90dbdf5c8093") | .ref'
refs/tags/v4.3.0
```
Both tags are lightweight (type `commit`), and each matched exactly one release tag. Both reads equal the planner's read in the objective.

**IN-06 evidence** (`gh run view 46276277925 --repo abitwise/grugops --json jobs,conclusion --jq ...`):
```
success
gates: success
packed-install / pack: success
packed-install / node-floor: success
packed-install / install (ubuntu-latest): success
packed-install / windows-npx-cmd: success
packed-install / install (windows-latest): success
publish: success
```
The job list for this run has no `ci-passed` entry. The plan's objective names that job, but it does not appear in the job list as read.

**RED** (`npx vitest run scripts/release-workflow.test.ts`): `Tests 5 failed | 96 passed (101)`. The failures were IN-06, IN-03 concurrency, github.ref_name, IN-04 and IN-05, each on its planned assertion:
- `expected [] to deeply equal [ '  contents: read' ]`
- `expected [ '  group: release', ...]`
- `expected [] to deeply equal [ Array(1) ]`
- `expected [ 'gates', 'ci-passed', 'publish' ] ...`
- `expected [ 'uses: actions/checkout', ...]`

**GREEN:** `Tests 227 passed (227)`, with release-ci-gate.test.ts included.

**YAML check:** `release.yml and ci.yml parse; shape OK`.

**SHA re-read:**
```
setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 is v4.4.0 on GitHub OK
download-artifact@d3f86a106a0bac45b974a628896c90dbdf5c8093 is v4.3.0 on GitHub OK
```
**Text shape:** `workflow text shape OK`.

**Files changed since 1ca8463e:** `.github/workflows/ci.yml .github/workflows/release.yml CONTRIBUTING.md scripts/release-workflow.test.ts`. The check needs `LC_ALL=C sort`; see Issues.

Acceptance counts: SHA-pinned uses 2; `persist-credentials: false` 2; `^permissions:` in ci.yml 1. One `fix(46-24)` subject touches the workflows.

## Task 3 evidence

**Sweep:** 12 files, run with TMPDIR set to the scratchpad ahead of time to avoid EDQUOT: install/mode-census, scripts/board-readonly, catalog-freshness, check-banned-claims, check-claim-anchors, check-foundation-guards, check-public-docs-vocabulary, check-story-docs, install-docs, release-ci-gate, release-workflow and uat-gate-exit-contract. Result: `Test Files 12 passed (12)`, `Tests 1199 passed (1199)`. It was run once before the workflow commit and once after the amend.

**Doc gates:** check:public-docs `ALL CHECKS PASSED` (AUDIT-02: 44 public documents carry no retired vocabulary). check:banned-claims `ALL CHECKS PASSED` (164 documents, 22 literals). No CONTRIBUTING.md line was flagged.

**typecheck and freshness:** typecheck exited 0. Freshness: `All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources.` The tree was clean, and no plan 46-24 commit touched 46-UAT.md or 46-VERIFICATION.md.

**Disposition checks:** `disposition OK`, `plan 46-24 source commits OK`. `plan 46-24 (` appears 7 times, and the diff has 30 changed lines.

The seven rows as written:
```
| WR-15 | warning | fixed | plan 46-24 (898d037b, 4012ec31) |
| IN-32 | info | fixed | plan 46-24 (898d037b, 4012ec31) |
| IN-33 | info | fixed | plan 46-24 (898d037b, 4012ec31) |
| IN-03 | info | fixed | plan 46-24 (16f6c1e3, 5bc03317) (not in the current review) |
| IN-04 | info | fixed | plan 46-24 (16f6c1e3, 5bc03317); the publish job has no checkout (not in the current review) |
| IN-05 | info | fixed | plan 46-24 (16f6c1e3, 5bc03317); SHAs read from the GitHub API on 2026-12-01 (not in the current review) |
| IN-06 | info | fixed | plan 46-24 (16f6c1e3, 5bc03317) (not in the current review) |
```

## Files Created/Modified

- `CONTRIBUTING.md`: step 2 has a 13-line on-main paragraph before the run check, and a 5-line wait-only empty-output paragraph.
- `scripts/release-workflow.test.ts`: tests A and B; IN-03 concurrency; github.ref_name with the group line; IN-04; IN-05; IN-06; the download-artifact test located by prefix; the first-party test limited to jobs other than publish.
- `.github/workflows/release.yml`: per-tag group, gates `persist-credentials: false`, publish checkout removed, setup-node and download-artifact pinned in publish, and comments updated.
- `.github/workflows/ci.yml`: `permissions: contents: read`.
- `46-REVIEW-DISPOSITION.md`: seven entries and rows fixed; `open: 6`.

## Decisions Made

- I worded the publish job comment "the job may request an OIDC token" instead of "holds id-token: write". The existing test requires `id-token` on exactly one line of release.yml, and the plan forbids changing that test.
- I worded the header SECURITY SHAPE sentence "no checkout keeps its credentials" instead of naming the key. That keeps `persist-credentials: false` at the planned count of 2.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Publish comment collided with the id-token test**
- **Found during:** Task 2 GREEN
- **Issue:** The planned sentence "because the job holds id-token: write" added a second line containing `id-token`. That failed "grants id-token: write exactly once, inside the publish job".
- **Fix:** Reworded it to "because the job may request an OIDC token (review IN-05)". The test was not changed.
- **Files modified:** .github/workflows/release.yml
- **Verification:** 227 passed.
- **Committed in:** 5bc03317

**2. [Rule 1 - Bug] Header comment raised the persist-credentials count to 3**
- **Found during:** Task 2 acceptance criteria
- **Issue:** The header sentence named `persist-credentials: false`, so `grep -c` printed 3. The acceptance count is 2.
- **Fix:** Reworded the sentence to "no checkout keeps its credentials". I amended the unpushed fix commit (535ca81c became 5bc03317) so the workflows keep one `fix(46-24)` commit, as the acceptance criterion requires.
- **Files modified:** .github/workflows/release.yml
- **Verification:** count 2; tests, YAML and text-shape checks re-run and pass.
- **Committed in:** 5bc03317

---

**Total deviations:** 2 auto-fixed (2 Rule 1, both comment wording). **Impact on plan:** none on behaviour; every planned property holds.

## Issues Encountered

- **An unplanned network read.** At startup I ran one `git fetch --dry-run`. It contacts the remote but changes no ref. It was not in the plan's list of allowed network calls.
- **The on-main verify fetched twice.** The verify runs `git fetch origin main` once per case, so it fetched twice. Both fetches updated only FETCH_HEAD and origin/main; origin/main stayed at ef06b442.
- **The files-changed check depends on locale.** Under the shell's default locale, `sort` puts `CONTRIBUTING.md` before `.github/...`, so the literal comparison fails. With `LC_ALL=C sort` it matches exactly. The changed files are exactly the four planned ones.
- No push, tag, re-run or settings change was made.

## User Setup Required

None. No external service configuration is required.

## End-of-phase human checks (pending, for the maintainer)

1. On the commit to be tagged, run step 2's on-main check and the run check; both are read-only. Expected: `on main`, one line per ci push run, and an empty-output paragraph that reads as the wait case only.
2. After the next push of main: the ci run on that commit, now under `permissions: contents: read`, shows `test (ubuntu-latest)` completed/success, and every packed-install job is green. This is the live proof for IN-06.
3. On the next release run: the gates job's `git fetch origin main` works without a kept token. The publish job, with no checkout and SHA-pinned actions, stages the tarball. This is the live proof for IN-04 and IN-05.

## Next Phase Readiness

Ready for 46-25. Plan 46-26 runs the full suite once for the round.

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-12-01*

## Self-Check: PASSED

- FOUND: CONTRIBUTING.md, scripts/release-workflow.test.ts, .github/workflows/release.yml, .github/workflows/ci.yml, 46-REVIEW-DISPOSITION.md
- FOUND: 898d037b, 4012ec31, 16f6c1e3, 5bc03317, a2e98917 (all ancestors of HEAD)
