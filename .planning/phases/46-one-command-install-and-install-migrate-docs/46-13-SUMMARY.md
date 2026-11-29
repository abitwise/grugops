---
phase: 46-one-command-install-and-install-migrate-docs
plan: 13
subsystem: release
tags: [github-actions, npm-trusted-publishing, release-gate, oidc, environments]

requires:
  - phase: 46-07
    provides: release.yml (gates, packed-install, publish) and version-agreement.ts as the release-script pattern
  - phase: 46-12
    provides: the tree this plan builds on (wave 3)
provides:
  - scripts/release-ci-gate.ts (ciGateVerdict, runCiGate) and its committed .js
  - release.yml ci-passed job (needs gates, the only job with actions read); publish needs packed-install and ci-passed
  - publish job bound to the GitHub environment npm-release
  - CONTRIBUTING.md "Protecting the publish job", the human steps in a safe order
affects: [46-14, release, CONTRIBUTING.md]

actuals:
  tokens: 17900
  tasks: 3
  commits: 5
plan_head_before: fe89e9ce0fd516b7a13786e5edafe1b3da5eea11
plan_head_after: bd63cd8d911335a7ffdb8c88108e9fb7e6ef20e2
commits: 5

tech-stack:
  added: []
  patterns:
    - "A release gate that polls an external API takes its fetch, sleep, clock and log as injected deps, so every case runs in memory"
    - "A list endpoint answer longer than one page is refused, never judged in part"

key-files:
  created:
    - scripts/release-ci-gate.ts
    - scripts/release-ci-gate.js
    - scripts/release-ci-gate.test.ts
  modified:
    - .github/workflows/release.yml
    - scripts/release-workflow.test.ts
    - package.json
    - CONTRIBUTING.md
    - scripts/check-foundation-guards.test.ts
    - install/mode-census.test.ts

key-decisions:
  - "The CI gate is described as a gate beside D-04 gate 3 (the packed install), not renumbered into D-04, so every existing 'D-04 gate 3' reference to packed-install stays true"
  - "Any counted test (ubuntu-latest) job on the commit that completed with a conclusion other than success fails the gate, even next to a success"
  - "A runs or jobs list whose total_count exceeds the page (100) fails closed rather than being judged in part"
  - "release.yml comments avoid the literal strings 'actions: read' and 'release-ci-gate.js' so each appears exactly once (the acceptance grep counts)"

patterns-established:
  - "Injected-deps polling gate: runCiGate(deps) with env, fetchJson(url, token), sleep, now, log; main() wires global fetch, setTimeout, Date.now, console.log"

requirements-completed: [INST-07]

coverage:
  - id: D1
    description: "A release cannot stage unless a ci.yml push run on the tagged commit has test (ubuntu-latest) concluded success and none concluded otherwise; waits up to 50 minutes"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts (49 cases: verdict table and polling loop)"
        status: pass
      - kind: integration
        ref: "GH_TOKEN=$(gh auth token) GITHUB_REPOSITORY=abitwise/grugops GITHUB_SHA=a9de9a47f1cc549653e8ee9807d1e23078415164 node scripts/release-ci-gate.js (live read, exit 0, PASS)"
        status: pass
    human_judgment: false
  - id: D2
    description: "ci-passed job: needs gates, timeout 60, the only job with actions read, token on an env line, persist-credentials false; publish needs packed-install and ci-passed"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#the ci-passed job reads CI's result on the tagged commit"
        status: pass
    human_judgment: false
  - id: D3
    description: "publish job declares environment: npm-release, and no other job declares an environment"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#the publish job runs in the protected environment npm-release"
        status: pass
    human_judgment: false
  - id: D4
    description: "CONTRIBUTING.md writes down the publish-job protection steps in a safe order, with the reason for each position"
    requirement: INST-07
    verification:
      - kind: other
        ref: "npm run check:public-docs && npm run check:banned-claims; grep -c npm-release CONTRIBUTING.md = 7"
        status: pass
    human_judgment: true
    rationale: "Whether the written order is safe and the GitHub/npm steps read correctly for a maintainer is a reading judgment; the gates only check vocabulary and claims. The real GitHub run of ci-passed and the environment-bound publish happen only on the next release tag (plan 46-14 records it)."

duration: 60min
completed: 2026-11-29
status: complete
---

# Phase 46 Plan 13: Release CI gate and protected publish environment Summary

**A release now stages only after CI's `test (ubuntu-latest)` job passed on the tagged commit (a new `ci-passed` job polling the Actions API for up to 50 minutes, proven live against the rc.1 commit), and the publish job runs in the GitHub environment `npm-release`, with the human steps that complete the protection written down in CONTRIBUTING.md in a safe order.**

## Performance

- **Duration:** 60 min (most of it the 45-minute full suite)
- **Started:** 2026-11-29T20:00:54Z
- **Completed:** 2026-11-29T21:01:30Z
- **Tasks:** 3
- **Files modified:** 9

## Accomplishments

- `scripts/release-ci-gate.ts`: `ciGateVerdict(sha, observations)` (pure) and `runCiGate(deps)` (poll loop with injected fetch, sleep, clock, log). It lists `ci.yml` runs for the commit with event push, then each run's latest-attempt jobs, and counts only `test (ubuntu-latest)` on this commit and event. Network errors and 5xx are waited out; any other non-2xx fails at once; an unexpected body shape or a list longer than one page fails closed. The token goes only to `fetchJson` as its own argument.
- `release.yml`: new `ci-passed` job (`needs: gates`, `timeout-minutes: 60`, permissions `contents: read` + `actions: read`, checkout with `persist-credentials: false`, Node 22, `GH_TOKEN: ${{ github.token }}` on an env line, `run: node scripts/release-ci-gate.js`). `publish` now `needs: [packed-install, ci-passed]` and declares `environment: npm-release`. The header lists the CI gate beside D-04 gate 3 and says the suite is still not re-run (D-04).
- `package.json` `files` excludes `scripts/release-ci-gate.js` (CI-only).
- CONTRIBUTING.md: "Who does what" adds that no agent creates or changes environments or rulesets; a new "Protecting the publish job" section with five numbered steps and their reasons; "Each release" describes `ci-passed`, adds the trusted-publisher check before tagging, and lists four jobs; the "Optional hardening" section is gone (the tag ruleset is now step 2, required).

## Task Commits

1. **Task 1 (tracer, TDD): release CI gate** — RED `54cea3ee` (test), GREEN `0d7309b8` (feat)
2. **Task 2 (TDD): publish environment** — RED `1713c255` (test), GREEN `ad5fe7a7` (feat)
3. **Task 3: CONTRIBUTING.md human steps** — `bd63cd8d` (docs)

No REFACTOR commits.

## TDD evidence

**Task 1 RED, run 1** (`npx vitest run scripts/release-ci-gate.test.ts`, test file only, the plan's stated RED): exit 1, `Error: Cannot find module './release-ci-gate.js'`, `Tests no tests`. This is a load failure, which tdd.md classes as INVALID_RED, so a second RED run was made.

**Task 1 RED, run 2** (same test file against an uncommitted signatures-only skeleton: the constants, `ciGateVerdict` returning `wait`, `runCiGate` returning 1), `--reporter=tap-flat`: exit 1, 49 tests, 19 pass, 30 fail. The classifier `gsd-tools check tdd-red-evidence` returned `RED_EVIDENCE_OK` (`target_test_failed`) for target `ciGateVerdict ... > passes when the required job completed with success` (expected verdict pass, actual wait). Semantic assessment: the 30 failures are assertion failures on the planned behavior (pass/fail verdicts, sleep counts, URLs, timeout text, status codes). The 19 that passed are the cases a skeleton returning `wait`/`1` satisfies by construction (no observations, in progress, other commit, pull_request, the nine invalid-environment cases, malformed body, oversized list, the constants); they become meaningful only with the implementation. The skeleton was overwritten by the implementation and never committed.

**Task 1 GREEN:** `npx vitest run scripts/release-ci-gate.test.ts` → 49 passed (49). With the workflow and manifest tests: `npm run build && npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts install/package-manifest.test.ts` → 3 files, 129 passed (129).

**Task 2 RED:** `npx vitest run scripts/release-workflow.test.ts --reporter=tap-flat` → exit 1, 35 tests, 33 pass, 2 fail: `the publish job declares environment: npm-release at job level` (`expected [ '  publish:', …(56) ] to include '    environment: npm-release'`) and `release.yml declares exactly one environment, inside the publish job` (`expected [] to deeply equal [ '    environment: npm-release' ]`). The classifier rejected that full report as `invalid_record` (`Non-TAP data in report`, `Malformed TAP`): Vitest's tap-flat reporter writes the multi-line `expected:` value of the second case unindented. Per tdd.md the target was rerun alone with `-t "the publish job declares environment: npm-release at job level"` against the same release.yml (unchanged since `0d7309b8`): exit 1, 1 fail, 34 skipped; the classifier returned `RED_EVIDENCE_OK` (`target_test_failed`). Semantic assessment: both failures are the planned assertions failing because release.yml had no `environment:` line.

**Task 2 GREEN:** `npx vitest run scripts/release-workflow.test.ts` → 35 passed (35).

## Live read of the real GitHub API (Task 1, read-only)

`gh auth token` returned a token. Command: `GH_TOKEN="$(gh auth token)" GITHUB_REPOSITORY=abitwise/grugops GITHUB_SHA=a9de9a47f1cc549653e8ee9807d1e23078415164 node scripts/release-ci-gate.js` → exit 0. A grep of the output for the token value found nothing. Output:

```
ci-passed: waiting up to 50 minutes for test (ubuntu-latest) of a ci.yml push run on a9de9a47f1cc549653e8ee9807d1e23078415164
PASS ci-passed: test (ubuntu-latest) on a9de9a47f1cc549653e8ee9807d1e23078415164 concluded success in run 46276278011, 46271687399 [seen: run 46276278011 (push, a9de9a47f1cc) completed/success; run 46271687399 (push, a9de9a47f1cc) completed/success]
```

Two push runs exist on that commit: 46271687399 (the main push) and 46276278011 (the tag push). Both have `test (ubuntu-latest)` completed/success. Re-run after the Task 1 commit for the tracer gate: same PASS, exit 0.

## Acceptance checks

- `grep -c "release-ci-gate.js" .github/workflows/release.yml` → 1 (baseline 0)
- `grep -c "actions: read" .github/workflows/release.yml` → 1 (baseline 0)
- `grep -c "environment: npm-release" .github/workflows/release.yml` → 1 (baseline 0)
- `grep -c "npm-release" CONTRIBUTING.md` → 7 (baseline 0; required 3 or more)
- `grep -c "Optional hardening" CONTRIBUTING.md` → 0 (baseline 1)
- `grep -c -- "--env npm-release" CONTRIBUTING.md` → 1 (baseline 0)
- `npx vitest run scripts/install-docs.test.ts scripts/check-public-docs-vocabulary.test.ts scripts/check-banned-claims.test.ts` → 3 files, 206 passed
- `npm run check:public-docs` and `npm run check:banned-claims` → ALL CHECKS PASSED
- `npm run typecheck` → exit 0; `npm run freshness` → all 103 committed .js fresh

## Full suite against the baseline

`TMPDIR=<scratchpad>/tmp timeout 2700 npx vitest run --exclude '**/scripts/e2e/**' --reporter=json --outputFile=<scratchpad>/46-13-suite.json` (TMPDIR was set in the scratchpad from the start, to avoid the EDQUOT false failures; no EDQUOT appeared). It finished inside the 45-minute bound: 163 files, 13108 tests, 13101 passed, 5 failed, 2 skipped. The 5 failing names, each one of the five baseline reds named in 46-09-SUMMARY.md:

1. `install/install.test.ts` — readUserFile: a unix socket is `not-regular` (socket)
2. `install/installer-fs-census.test.ts` — every node:fs export whose name may mark a content read is classified, two-sided, in CONTENT_READER or NOT_CONTENT_READER
3. `install/skills-doctor.test.ts` — the reader's stderr, naming a role file whose name holds ESC and BEL, is printed without them
4. `scripts/context-io.test.ts` — BOUND: the ancestor walk is limited, so a configuration far above the cwd is not reached
5. `scripts/context-io.test.ts` — the published step limit is the one the walk has, driven from the sentence itself

No failure outside the baseline, so no check at commit 9088ac50 was needed.

## Files Created/Modified

- `scripts/release-ci-gate.ts` / `.js` — the CI gate (pure verdict, poll loop, CLI)
- `scripts/release-ci-gate.test.ts` — 49 cases: verdict table and polling with fake fetch, sleep, clock
- `.github/workflows/release.yml` — `ci-passed` job, publish `needs` both, `environment: npm-release`, header and comments
- `scripts/release-workflow.test.ts` — four-job list, setup-node count 3, ci-passed shape cases, environment cases
- `package.json` — `"!scripts/release-ci-gate.js"` in `files`
- `CONTRIBUTING.md` — the human steps and the updated release steps
- `scripts/check-foundation-guards.test.ts`, `install/mode-census.test.ts` — census pins re-derived for the new module and test file

## Decisions Made

- The CI gate sits beside D-04 gate 3 rather than renumbering it, so existing references to packed-install as "D-04 gate 3" stay true.
- A list longer than one page (100) fails closed: the unread part could hold the failing job.
- `CI_GATE_TIMEOUT_MINUTES` outside 1 to 55 logs a note and uses 50, so the gate always reports before its job's 60-minute timeout.
- GitHub setting names in CONTRIBUTING.md are quoted from docs.github.com ("Managing environments for deployment", "Creating rulesets for a repository", "Available rules for rulesets"), fetched 2026-11-29: **New environment**, **Configure environment**, **Deployment branches**, **Selected branches and tags**, **Add deployment branch or tag rule**, "Ref type" **Tag**, **Add rule**, **Required reviewers**, **New tag ruleset**, **Active**, "Target tags" **Add a target**, **Restrict creations/updates/deletions**, "Bypass list" **Add bypass**, repository admin role.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Census pins moved for the new module and test file**
- **Found during:** Task 1
- **Issue:** Pinned censuses went red: `NON_TEST_MODULE_COUNT` 127, the scripts-scoped reader corpus 80 (and its 80 × 3 comparison count and the 80 strict-subset count), `TRIPWIRE_MODULES` 92, `SCRIPTS_TEST_FILE_COUNT` 92. The plan did not list these files.
- **Fix:** Re-measured, not incremented: `git ls-files '*.ts'` minus tests and `.d.ts` = 128; `ls scripts/*.ts` minus tests = 81; `ls scripts/*.test.ts` = 93; the new test has no chmod and no `.mode` read. Each pin moved with a dated changelog entry in its existing style.
- **Files modified:** scripts/check-foundation-guards.test.ts, install/mode-census.test.ts
- **Verification:** both files 359/359 pass
- **Committed in:** `0d7309b8`

**2. [Rule 1 - Bug] Comment wording kept the acceptance counts exact**
- **Found during:** Task 1
- **Issue:** The first release.yml header named `scripts/release-ci-gate.js` and a comment said `actions: read`, making each string appear twice, against the acceptance grep (1) and the new shape test (exactly once).
- **Fix:** The header says "the gate script" and the comment says "read access to Actions".
- **Files modified:** .github/workflows/release.yml
- **Committed in:** `0d7309b8`

**3. [Plan wording] The CI gate is not numbered into D-04's list**
- **Found during:** Task 1
- **Issue:** Inserting the gate as "gate 3" would have renumbered packed-install, which several records call "D-04 gate 3".
- **Fix:** The header lists D-04 gates 1 to 3 unchanged and the CI gate "beside gate 3".
- **Committed in:** `0d7309b8`

**4. [Rule 2 - Fail closed] Malformed or oversized API answers fail**
- **Found during:** Task 1
- **Issue:** The plan's behavior table did not say what to do with a body that lacks the documented arrays or a list longer than one page.
- **Fix:** Both return 1 at once; tests cover each.
- **Committed in:** `54cea3ee` (tests), `0d7309b8` (code)

---

**Total deviations:** 4 (1 blocking, 1 bug, 1 wording, 1 fail-closed addition). **Impact on plan:** none on scope; each keeps a gate or a pin honest.

## Issues Encountered

- Task 1's planned RED (import failure) is INVALID_RED under tdd.md; a second RED against an uncommitted skeleton gave classifier-valid evidence.
- Vitest's tap-flat reporter writes a multi-line `expected:` value unindented, which the classifier rightly calls malformed TAP; the Task 2 target was rerun alone.

## Not done here (human steps, D-03, D-05)

Nothing in "Protecting the publish job" has been done: no environment, ruleset or trusted-publisher change, no tag, no stage. The `ci-passed` job and the environment-bound publish have not run on GitHub; the first real run is the next release tag. Plan 46-14 records what a human did.

## User Setup Required

None from this plan's execution. The maintainer steps live in CONTRIBUTING.md, "Protecting the publish job".

## Next Phase Readiness

Ready for 46-14. Until a human does step 4 of "Protecting the publish job", releases keep working because the trusted publisher does not yet require the environment.

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-11-29*

## Self-Check: PASSED

Files exist: scripts/release-ci-gate.ts, scripts/release-ci-gate.js, scripts/release-ci-gate.test.ts. Commits on HEAD: 54cea3ee, 0d7309b8, 1713c255, ad5fe7a7, bd63cd8d.
