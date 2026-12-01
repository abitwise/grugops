---
phase: 46-one-command-install-and-install-migrate-docs
plan: 23
subsystem: release-docs
tags: [contributing, release, gates, vitest, review-wr-14, gap-closure]

requires:
  - phase: 46-one-command-install-and-install-migrate-docs
    provides: "plan 46-22's step-2 empty-output sentence and its test (the wrong clause this plan replaces)"
provides:
  - "CONTRIBUTING.md step 2: an empty check output tells a commit not on main (do not tag; gates would fail its on-main check and the version would be spent; push main first) apart from one on main (wait until its run is listed and run the check again)"
  - "the plan 46-22 empty-output test, rewritten to assert both cases and refuse the old clause"
  - "46-REVIEW-DISPOSITION.md: WR-14 fixed with plan 46-23's red and docs commits; open: 12"
affects: [46-verification, release]

actuals:
  tokens: 960
  tasks: 2
  commits: 3
plan_head_before: 4bdfb3179b905375756d818f4267793934211a14
plan_head_after: 7ce5f9c78bfbe9d6a88238eacc27aaba4daf6a5f

tech-stack:
  added: []
  patterns:
    - "A doc sentence about the release gate is checked against the release run's job order (gates before ci-passed), by cutting the on-main line from release.yml and running it locally"

key-files:
  created: []
  modified:
    - CONTRIBUTING.md
    - scripts/release-workflow.test.ts
    - .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md

key-decisions:
  - "Step 2's empty-output paragraph uses the review's WR-14 wording word for word; no command to tell the two cases apart is added, because step 2 already opens with Push main and step 5 names the gates job's on-main check"
  - "The plan 46-22 test is rewritten in place (97 tests in the file, unchanged); the release.yml facts it rests on stay pinned by the two existing release.yml tests and are named in a one-line comment"

patterns-established:
  - "Mutation probe after GREEN: put the old clause back in the working tree, require the test to fail with 'not to contain', then git checkout and git diff --exit-code"

requirements-completed: [INST-07]

coverage:
  - id: D1
    description: "CONTRIBUTING.md step 2's empty-output paragraph separates a commit not on main (do not tag, version would be spent, push main first) from one on main (wait for its run, run the check again)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#no output: a commit not on main is not tagged, one on main waits for its run (review WR-14)"
        status: pass
      - kind: other
        ref: "WR-14 probe: sed puts the old clause back, vitest -t 'review WR-14' fails with 'not to contain', file restored (WR-14 probe OK)"
        status: pass
      - kind: other
        ref: "git diff -U0 c17177ca..HEAD -- CONTRIBUTING.md: one hunk, @@ -164,2 +164,4 @@"
        status: pass
    human_judgment: true
    rationale: "Wording quality is a judgment. The end-of-phase human check (46-VERIFICATION.md human item 3) has the maintainer run the step-2 check once on the commit to be tagged and read step 2; the tests hold the phrases, not the reading"
  - id: D2
    description: "The on-main line cut from release.yml's gates job exits 1 on the plan's unpushed HEAD and 0 on origin/main, which is what the new paragraph says gates does to a commit not on main"
    requirement: INST-07
    verification:
      - kind: other
        ref: "on-main verify command (Task 1): HEAD d4e5ce44 exit=1, origin/main c17177ca exit=0"
        status: pass
    human_judgment: false
  - id: D3
    description: "46-REVIEW-DISPOSITION.md marks WR-14 fixed with the red commit (test file only) before the docs commit (CONTRIBUTING.md only); open: 12, total: 45"
    verification:
      - kind: other
        ref: "Task 2 verify commands: disposition OK; WR-14 source commits OK"
        status: pass
    human_judgment: false

duration: 4min
completed: 2026-12-01
status: complete
---

# Phase 46 Plan 23: WR-14 empty-output paragraph Summary

**CONTRIBUTING.md step 2 now says that tagging a commit not yet on main fails the gates job's on-main check and spends the version, so push main first, and that a commit already on main only waits for its run. The plan 46-22 test asserts both cases and refuses the old "the gate would wait" clause.**

## Performance

- **Duration:** about 4 min
- **Started:** 2026-12-01T09:14:12Z
- **Completed:** 2026-12-01T09:18:33Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- Step 2's two-line empty-output paragraph (CONTRIBUTING.md 164-165) is replaced by the four lines L1 to L4 from the review's WR-14 fix, word for word, plain ASCII. The fenced check, the four bullets and every other step are unchanged (one hunk, `-164,2 +164,4`).
- The plan 46-22 empty-output test is retitled and renamed. It asserts NEW1 to NEW5 with `toContain` and refuses OLD1 with `not.toContain`. It failed against the old text in its own commit and passes after the docs commit.
- The on-main line from release.yml's gates job, run locally, fails the unpushed HEAD and passes origin/main, which is what the new paragraph says.
- WR-14 is marked fixed in 46-REVIEW-DISPOSITION.md, with the red commit listed before the docs commit.

## Task Commits

1. **Task 1 RED: pin step 2's two empty-output cases**: `298e7b32` (test)
2. **Task 1 GREEN: step 2 tells a commit not on main apart from one on main**: `d4e5ce44` (docs)
3. **Task 2: mark WR-14 fixed in the review disposition**: `7ce5f9c7` (docs)

Under WR-14: red `298e7b32`, docs `d4e5ce44`, disposition `7ce5f9c7`.

## Evidence

### Red run (Task 1, before the docs commit)

`npx vitest run scripts/release-workflow.test.ts` at the RED edit, with CONTRIBUTING.md still holding the old paragraph:

```
 ❯ scripts/release-workflow.test.ts (97 tests | 1 failed) 20ms
     × no output: a commit not on main is not tagged, one on main waits for its run (review WR-14) 4ms
AssertionError: expected '# contributing to grugops  thank you …' to contain 'if the commit is not on main yet, do …'
 ❯ scripts/release-workflow.test.ts:715:18   (the NEW2 assertion)
 Test Files  1 failed (1)
      Tests  1 failed | 96 passed (97)
```

Only the renamed test failed, at NEW2, its first new assertion, as planned.

### Green run (after the docs commit's edit)

`npx vitest run scripts/release-workflow.test.ts scripts/release-ci-gate.test.ts`:

```
 Test Files  2 passed (2)
      Tests  223 passed (223)
```

### WR-14 probe (after the docs commit)

The plan's probe command, run as written:

```
AssertionError: expected '# contributing to grugops  thank you …' not to contain 'and the gate would wait: push it'
      Tests  1 failed | 96 skipped (97)
WR-14 probe OK
```

Exit 0. `git diff --exit-code HEAD -- CONTRIBUTING.md` passed inside the probe, and `git status --short` printed nothing afterwards.

### On-main run (the unpushed HEAD and origin/main)

`git branch -r --contains HEAD` printed nothing (HEAD was 2 commits, then 4, ahead of origin/main; nothing was pushed or fetched).

```
cut line: git merge-base --is-ancestor "$GITHUB_SHA" origin/main
HEAD d4e5ce44 exit=1
origin/main c17177ca exit=0
on-main check: exit 1 on the unpushed HEAD, exit 0 on origin/main OK
```

### CONTRIBUTING.md diff gate

```
@@ -164,2 +164,4 @@ deployment", "Creating rulesets for a repository" and "Available rules for rules
CONTRIBUTING.md: one hunk, old lines 164-165 replaced by four lines OK
```

New lines, measured: 93, 95, 95 and 34 columns with the three-space indent. `grep -nF "If the commit"` and `grep -n "If the check prints nothing"` print line 164; `grep -nF "run the check again."` prints 167; "Each run must end with" is now 169. `grep -cF "the gate would wait: push it" CONTRIBUTING.md` prints 0.

In the test file: "review WR-14" 3, "plan 46-23" 1, `not.toContain("and the gate would wait: push it")` 1.

### Typecheck and freshness

`npm run typecheck`: exit 0. `npm run freshness`: "All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources."

### Sweep and doc gates (Task 2)

- Sweep file list, re-derived with the same grep, the same seven as 46-22-SUMMARY.md: install/mode-census.test.ts, scripts/check-banned-claims.test.ts, scripts/check-foundation-guards.test.ts, scripts/check-public-docs-vocabulary.test.ts, scripts/install-docs.test.ts, scripts/release-ci-gate.test.ts, scripts/release-workflow.test.ts.
- Sweep totals: `Test Files  7 passed (7)`, `Tests  788 passed (788)`, 108.78 s. No EDQUOT error, so TMPDIR was not changed.
- `npm run check:public-docs`: `ALL CHECKS PASSED`, exit 0. `npm run check:banned-claims`: `ALL CHECKS PASSED`, exit 0. Neither flagged the new paragraph, so no line was reworded.
- The Task 2 guard command printed: `probe clean; workflows, gate, installer and public docs untouched; no plan 46-23 commit touched 46-UAT.md or 46-VERIFICATION.md`.
- `grep -cE "^\s*(exclude|include):" .github/workflows/ci.yml`: 0.

### Disposition row as written

```
| WR-14 | warning | fixed | plan 46-23 (298e7b32, d4e5ce44) |
```

The disposition diff since c17177ca is six lines: the WR-14 `disposition:` line, `open: 13` to `open: 12`, and the WR-14 row, each removed once and added once. Counts: 32 `disposition: fixed`, 12 `disposition: open`; `total: 45` unchanged. Verify output: `disposition OK` and `WR-14 source commits OK` (the red commit touched only scripts/release-workflow.test.ts, the docs commit only CONTRIBUTING.md, and the red commit is an ancestor of the docs commit).

## Files Created/Modified

- `CONTRIBUTING.md`: step 2's empty-output paragraph, four lines in place of two
- `scripts/release-workflow.test.ts`: the plan 46-22 empty-output describe and test, retitled and rewritten for review WR-14
- `.planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md`: WR-14 fixed, `open: 12`

## Decisions Made

None beyond the planner's recorded choices: the review's wording word for word, and the test rewritten in place.

## Deviations from Plan

### RED evidence classifier

**1. [Rule 3 - Blocking, recorded] The TDD RED-evidence classifier could not read Vitest's TAP report**
- **Found during:** Task 1, RED step
- **Issue:** The orchestrator marked this dispatch TDD-applicable, so the RED run was also captured with Vitest's `tap-flat` and `tap` reporters and given to `gsd-tools check tdd-red-evidence`. Both returned `INVALID_RED (invalid_record)` with report errors "Non-TAP data in report" and "Malformed TAP". The parsed counts were right (97 tests, 96 pass, 1 fail, the failing test being the renamed target). The likely cause is the report, not the test: Vitest writes the failing assertion's `actual` value (the whole flattened CONTRIBUTING.md) into a YAML double-quoted string, and that text holds the jq snippet's `\(` sequences, which are not valid YAML escapes. The nested `tap` reporter also uses `{`/`}` subtest lines the parser rejects. This cause was not confirmed further.
- **What was done:** No report was edited to make it parse, and no verdict was claimed from the classifier. The RED proof used is the one the plan defines: the default-reporter red run above (1 failed, 96 passed, failing at NEW2 on line 715) and the post-GREEN probe that fails with "not to contain". `workflow.tdd_mode` is false in .planning/config.json and the plan is `type: execute`, so the plan-level gate enforcement does not apply. Semantic assessment: the named target ran and failed on its first new `toContain` (NEW2), the planned behavior; no load, syntax or fixture fault; the other 96 tests passed.
- **Files modified:** none (the temporary records lived under .git and were deleted)

**Total deviations:** 1 recorded (tooling limitation; no code change).
**Impact on plan:** None on the deliverables. The TDD commit order holds: `test(46-23)` 298e7b32 comes before `docs(46-23)` d4e5ce44.

## TDD Gate Compliance

- RED: `298e7b32` `test(46-23): pin step 2's two empty-output cases (review WR-14)`. Failed as planned (see Red run). Classifier verdict: INVALID_RED (invalid_record), a reporter-format problem (see Deviations); semantic assessment passes.
- GREEN: `d4e5ce44` `docs(46-23): ...`. The plan names this commit `docs`, not `feat`, because the change is documentation. 223 tests pass.
- REFACTOR: none needed.

## Issues Encountered

None besides the classifier deviation above.

## User Setup Required

None.

## Next Phase Readiness

- G-46-15 is closed in the repository: CONTRIBUTING.md, the test and the disposition are all changed. 46-UAT.md and 46-VERIFICATION.md were not edited; /gsd-verify-work records the resolution.
- **Pending, end-of-phase human check (not done by the executor):** before the next release tag, the maintainer runs the CONTRIBUTING.md step-2 check once on the commit to be tagged (it is read-only) and reads step 2. Expected: one line per ci push run with its status/conclusion and the ubuntu job's state; the four meanings and the empty-output paragraph read correctly for what is printed; the empty-output paragraph tells a commit not on main apart from one already on main.
- No push, tag, fetch, workflow re-run or settings change was made (D-03, D-07).

## Self-Check: PASSED

- FOUND: CONTRIBUTING.md, scripts/release-workflow.test.ts, 46-REVIEW-DISPOSITION.md
- FOUND commits on HEAD: 298e7b32, d4e5ce44, 7ce5f9c7

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-12-01*
