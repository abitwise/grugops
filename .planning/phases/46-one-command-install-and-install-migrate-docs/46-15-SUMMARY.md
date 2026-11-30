---
phase: 46-one-command-install-and-install-migrate-docs
plan: 15
subsystem: release
tags: [release, ci-gate, github-actions, rate-limit, contributing, gap-closure]

requires:
  - phase: 46-one-command-install-and-install-migrate-docs
    provides: "plan 46-13's ci-passed job and scripts/release-ci-gate.ts (review WR-03)"
provides:
  - "ciGateVerdict under the strict rule: every counted test (ubuntu-latest) job completed success, a queued or running one holds the gate (WR-05)"
  - "rate-limit-aware getList: 429 and rate-limit 403 waited out per GitHub's headers; a pause past the deadline fails without another request (WR-06)"
  - "DEFAULT_TIMEOUT_MINUTES 90, exported MAX_TIMEOUT_MINUTES 110, ci-passed timeout-minutes 120 (WR-06)"
  - "exported RED_CI_NEXT_STEP and RERUN_NEXT_STEP, one of which ends every failing run, quoted verbatim in CONTRIBUTING.md (WR-06)"
  - "release.yml comments and CONTRIBUTING.md state the same rule, the same wait and the two remedies; both protection blocks name the v* tag ruleset (IN-15)"
affects: [46-16, 46-17, release, CONTRIBUTING.md]

actuals:
  tokens: 17100
  tasks: 3
  commits: 6
plan_head_before: aa069a000c27151d18e424a76e6bdb36f10f274f
plan_head_after: 692dbc5bc606584b723d73069c6273ba445cd80b

tech-stack:
  added: []
  patterns:
    - "Doc-to-code agreement test: every 'up to N minutes' in three files must name the exported constant"
    - "Every failing exit path logs a FAIL line then exactly one exported next-step line"

key-files:
  created: []
  modified:
    - scripts/release-ci-gate.ts
    - scripts/release-ci-gate.js
    - scripts/release-ci-gate.test.ts
    - .github/workflows/release.yml
    - scripts/release-workflow.test.ts
    - CONTRIBUTING.md

key-decisions:
  - "Strict pass rule for the release CI gate: a queued or running test (ubuntu-latest) job on the tagged commit holds the gate even next to a success (maintainer's UAT test 4 decision on WR-05)"
  - "Fixed 90-minute wait from the start of ci-passed (max 110, job timeout 120) rather than a deadline from the ci run's run_started_at"
  - "A ci-passed failure other than red CI staged nothing and may be re-run with Re-run failed jobs on the same release run; red CI still ships the fix as the next version (D-07)"

patterns-established:
  - "Rate limits: pause retry-after seconds, else until x-ratelimit-reset, else 60 s, never under one poll; fail at once if the pause ends past the deadline"

requirements-completed: [INST-07]

coverage:
  - id: D1
    description: "Strict pass rule: the gate waits while any counted ubuntu job is queued or running and fails a later red tag-push run (WR-05)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#two runs: run 11 green, run 12 still running, then run 12 red, returns 1 after one sleep (review WR-05)"
        status: pass
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#waits when one run succeeded and another is still in progress, naming both runs (review WR-05)"
        status: pass
      - kind: integration
        ref: "GH_TOKEN=$(gh auth token) GITHUB_REPOSITORY=abitwise/grugops GITHUB_SHA=a9de9a47f1cc549653e8ee9807d1e23078415164 node scripts/release-ci-gate.js"
        status: pass
    human_judgment: false
  - id: D2
    description: "Rate limits waited out as GitHub asks, 90-minute default wait, 110 maximum, next-step line on every failure (WR-06)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#HTTP 403 with x-ratelimit-remaining 0 sleeps until x-ratelimit-reset"
        status: pass
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#HTTP 429 asking for a wait past the deadline returns 1 without sleeping or another request"
        status: pass
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#red CI ends with the next-version step"
        status: pass
    human_judgment: false
  - id: D3
    description: "release.yml timeout 120 and comments, CONTRIBUTING.md steps 2 and 5 and the Never re-tag exception agree with the code; tag ruleset named in both protection blocks (WR-05, WR-06 docs, IN-15)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#the job timeout leaves at least 5 minutes beyond the gate's largest wait (plan 46-15, WR-06)"
        status: pass
      - kind: unit
        ref: "scripts/release-workflow.test.ts#every 'up to N minutes' in CONTRIBUTING.md names DEFAULT_TIMEOUT_MINUTES, and there is at least one"
        status: pass
      - kind: unit
        ref: "scripts/release-workflow.test.ts#CONTRIBUTING.md quotes both next-step lines verbatim"
        status: pass
    human_judgment: true
    rationale: "Whether the CONTRIBUTING.md re-run remedy and the D-07 exception read correctly to the maintainer is a wording judgment the tests cannot make; the tests hold only the numbers and the quoted lines"

duration: 7min
completed: 2026-11-30
status: complete
---

# Phase 46 Plan 15: Strict CI gate, rate-limit waits and separated remedies Summary

**The release CI gate now passes only when every `test (ubuntu-latest)` job of a `ci` push run on the tagged commit is green, waits out GitHub rate limits per the `retry-after` and `x-ratelimit-*` headers within a 90-minute wait (job timeout 120), and ends every failure with one of two exported next-step lines that CONTRIBUTING.md quotes. release.yml names the `v*` tag ruleset in both protection blocks.**

## Performance

- **Duration:** about 7 min
- **Started:** 2026-11-30T09:26:46Z
- **Completed:** 2026-11-30T09:33:19Z
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments

- WR-05: `ciGateVerdict` applies the strict rule. A tag-push run that finishes red after a green main-push run now fails the gate. The polling reproduction returns 1 after one sleep; before this change it returned 0 on poll 1.
- WR-06: HTTP 429, and 403 with `x-ratelimit-remaining: 0` or `retry-after`, are transient. The pause is `retry-after` seconds, else until `x-ratelimit-reset`, else 60 seconds, and never shorter than one 30-second poll. If the pause would end after the deadline, the gate fails without sending another request. A 403 with neither header and a 404 still fail at once.
- WR-06: `DEFAULT_TIMEOUT_MINUTES` is 90, `MAX_TIMEOUT_MINUTES` is 110 and exported, and the ci-passed `timeout-minutes` is 120. A test checks that the timeout is at least the maximum plus 5.
- WR-06: `RED_CI_NEXT_STEP` is logged after red CI. `RERUN_NEXT_STEP` is logged after a timeout, a refusal, an unreadable response, an invalid environment, a rate limit past the deadline, and main()'s catch.
- Docs: release.yml comments, CONTRIBUTING.md steps 2 and 5, and the gate's header state the same rule and the same wait. A test reads every "up to N minutes" in the three files. The D-07 paragraph now forbids reusing a version and allows one exception: re-running a release run that staged nothing. IN-15: both protection blocks name the tag ruleset.

## Task Commits

Grouped by review finding so 46-REVIEW-DISPOSITION.md can name them:

**WR-05 (strict pass rule)**
- `bb399b1a` test(46-15): add failing cases for the strict CI gate pass rule (WR-05)
- `178f4d6b` feat(46-15): CI gate passes only when every counted ubuntu job is green (WR-05)
- `692dbc5b` docs(46-15): release.yml and CONTRIBUTING.md wording (the rule in docs)

**WR-06 (rate limits, wait, remedies)**
- `0154dac2` test(46-15): add failing cases for rate limits, the 90-minute wait and next steps (WR-06)
- `e628c885` feat(46-15): CI gate waits out rate limits, waits 90 minutes, names the next step (WR-06)
- `97102b09` test(46-15): add failing shape cases for the 120-minute job timeout and doc agreement
- `692dbc5b` docs(46-15): timeout 120, the wait, the D-07 exception, the re-run remedy

**IN-15 (tag ruleset in release.yml comments)**
- `692dbc5b` docs(46-15): both protection comment blocks name the `v*` tag ruleset

## TDD record (RED then GREEN, per task)

### Task 1 (WR-05)
- **RED** (`npx vitest run scripts/release-ci-gate.test.ts` against HEAD's build): `Tests 4 failed | 51 passed (55)`. Failing tests:
  - `waits when one run succeeded and another is still in progress, naming both runs (review WR-05)`: expected "wait", got "pass"
  - `waits when one run succeeded and another is still queued`: expected "wait", got "pass"
  - `two runs: run 11 green, run 12 still running, then run 12 red, returns 1 after one sleep (review WR-05)`: expected 1, got 0
  - `two runs: run 11 green, run 12 still running, then both green, returns 0 after one sleep naming both`: expected sleeps `[30000]`, got `[]`

  Semantic assessment: each target test ran and failed on its planned assertion, because the lenient rule passes on the first success. No load, syntax or fixture fault occurred.
- **GREEN:** `npm run build && npx vitest run scripts/release-ci-gate.test.ts`: `Test Files 1 passed (1)`, `Tests 55 passed (55)`.
- `grep -c "passes when one run succeeded and another is still in progress" scripts/release-ci-gate.test.ts` printed `0`.

### Task 2 (WR-06)
- **RED:** `Tests 18 failed | 55 passed (73)`. Every failure was an `AssertionError` on the planned behavior: `expected 50 to be 90` for the constant; `'undefined' to be 'string'` for the missing next-step exports; `expected 3000000 to be 6600000` for the 110-minute wait; six cases of `expected 1 to be +0`, where the rate-limit cases failed fatally; `to contain 'rate limit'` for the past-deadline case; and seven cases where a FAIL line, not a next-step line, was the last line.
- **GREEN:** `Tests 73 passed (73)`. `npm run typecheck` exited 0.
- `node -e 'import("./scripts/release-ci-gate.js").then((m) => console.log(m.DEFAULT_TIMEOUT_MINUTES, m.MAX_TIMEOUT_MINUTES))'` printed `90 110`.
- `grep -v '^\s*//' scripts/release-ci-gate.ts | grep -c "x-ratelimit-reset"` printed `2`, and `grep -c "up to 90 minutes" scripts/release-ci-gate.ts` printed `1`.

### Task 3 (docs, IN-15)
- **RED** (`npx vitest run scripts/release-workflow.test.ts`): `Tests 5 failed | 35 passed (40)`. The five failures:
  - the ci-passed block does not include `    timeout-minutes: 120`
  - `expected 60 to be greater than or equal to 115`
  - release.yml `says up to 50 minutes: expected 50 to be 90`
  - CONTRIBUTING.md `says up to 50 minutes: expected 50 to be 90`
  - CONTRIBUTING.md does not contain the RED_CI_NEXT_STEP line
- **GREEN:**
  - `npm run build && npx vitest run scripts/release-workflow.test.ts scripts/release-ci-gate.test.ts`: `Test Files 2 passed (2)`, `Tests 113 passed (113)`
  - `npx vitest run scripts/install-docs.test.ts scripts/check-public-docs-vocabulary.test.ts scripts/check-banned-claims.test.ts`: `Test Files 3 passed (3)`, `Tests 206 passed (206)`
  - `npm run check:public-docs` and `npm run check:banned-claims`: both printed `ALL CHECKS PASSED` and exited 0
  - `npm run typecheck` exited 0, and `npm run freshness` printed `All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources.` and exited 0
- Acceptance greps:
  - `timeout-minutes: 120` in release.yml: 1
  - non-comment `timeout-minutes: 60` in release.yml: 0
  - `tag ruleset` in release.yml: 2
  - `Re-run failed jobs` in CONTRIBUTING.md: 1
  - `up to 90 minutes` in CONTRIBUTING.md: 1

## Live read of the real GitHub API (read-only)

Command: `GH_TOKEN="$(gh auth token)" GITHUB_REPOSITORY=abitwise/grugops GITHUB_SHA=a9de9a47f1cc549653e8ee9807d1e23078415164 node scripts/release-ci-gate.js`. `gh auth token` returned a token, and the token text appears nowhere in either output (checked with `grep -F`).

After Task 1 (exit 0):
```
ci-passed: waiting up to 50 minutes for test (ubuntu-latest) of a ci.yml push run on a9de9a47f1cc549653e8ee9807d1e23078415164
PASS ci-passed: test (ubuntu-latest) on a9de9a47f1cc549653e8ee9807d1e23078415164 concluded success in every counted run: 46276278011, 46271687399 [seen: run 46276278011 (push, a9de9a47f1cc) completed/success; run 46271687399 (push, a9de9a47f1cc) completed/success]
```

After Task 2 (exit 0):
```
ci-passed: waiting up to 90 minutes for every test (ubuntu-latest) job of a ci.yml push run on a9de9a47f1cc549653e8ee9807d1e23078415164
PASS ci-passed: test (ubuntu-latest) on a9de9a47f1cc549653e8ee9807d1e23078415164 concluded success in every counted run: 46276278011, 46271687399 [seen: run 46276278011 (push, a9de9a47f1cc) completed/success; run 46271687399 (push, a9de9a47f1cc) completed/success]
```

The tracer gate for Task 1 ran its automated verify again before Task 2 started, and it passed.

## Files Created/Modified

- `scripts/release-ci-gate.ts` / `.js`:
  - strict `ciGateVerdict`
  - `RateLimitHeaders` and a rate-limit-aware `getList`
  - pause and deadline handling in the poll loop
  - new constants and next-step exports
  - main() reads exactly three response headers
  - header sections WHY IT WAITS, WHAT COUNTS and NEXT STEP
- `scripts/release-ci-gate.test.ts`:
  - strict-rule verdict cases and the two-run WR-05 polling reproduction
  - harness replies carry headers
  - rate-limit cases, constant cases, next-step cases, and the token check with a 429 harness
- `.github/workflows/release.yml`:
  - ci-passed `timeout-minutes: 120`
  - the header gate list and the ci-passed block state the strict rule, the wait and the rate limit
  - D-07 paragraph retitled NEVER REUSE A VERSION, with the nothing-staged re-run exception
  - the tag ruleset named in CREDENTIALS and in the publish block
- `scripts/release-workflow.test.ts`: the 120-minute line, the derived timeout relation, the "up to N minutes" agreement across three files, and the next-step quote check.
- `CONTRIBUTING.md`:
  - "Who does what": no agent re-runs a release run
  - "Each release" step 2: the rule, the measured duration and the wait
  - step 5: both next-step lines in a fenced block, with the red-CI and re-run remedies separated
  - "Never re-tag": the nothing-staged exception

## Decisions Made

- The agreement test joins wrapped lines more broadly than the plan's wording. A newline, optional spaces and an optional `#` or `//` marker all become one space. This also catches an "up to\n   N minutes" wrap in plain markdown, which is a stricter check.
- Task 3's RED test was committed on its own (`97102b09`), separate from the docs commit, to keep the TDD sequence visible. The plan named one commit for Task 3.
- The rate-limit WAIT line has the form `HTTP <status> reading <what> is a GitHub rate limit; GitHub asks for N seconds; next request in M seconds`. M is the larger of N and the 30-second poll.

## Deviations from Plan

None. The plan was executed as written. The two choices above stay within the plan's stated behavior.

## Issues Encountered

None. No EDQUOT errors occurred in the targeted runs.

## Known Stubs

None.

## User Setup Required

None. The re-run remedy is written down for the maintainer. No setting was changed, no tag was pushed and no run was re-run (D-03).

## Next Phase Readiness

- Plan 46-16 can run the full suite after this round's last code change.
- Plan 46-17 can write the 2026-11-30 release record entry. This plan did not touch the release record.

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-11-30*

## Self-Check: PASSED

- All six modified files exist on disk.
- Commits bb399b1a, 178f4d6b, 0154dac2, e628c885, 97102b09 and 692dbc5b are ancestors of HEAD.
