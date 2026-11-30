---
phase: 46-one-command-install-and-install-migrate-docs
plan: 17
subsystem: release
tags: [release-record, contributing, github-environment, tag-ruleset, review-disposition, gap-closure, G-46-4]

requires:
  - phase: 46-one-command-install-and-install-migrate-docs
    provides: "plan 46-15's commits for WR-05, WR-06 and IN-15, and plan 46-16's commits for IN-14"
provides:
  - "CONTRIBUTING.md release record entry 'Repository settings, 2026-11-30': steps 1 and 2 of Protecting the publish job applied by the agent at the maintainer's instruction, with the read-back at 2026-11-30T10:18Z"
  - "pointers from the 2026-11-29 settings entry's environment and ruleset bullets to the new entry"
  - "46-REVIEW-DISPOSITION.md: WR-05, WR-06, IN-14 and IN-15 fixed with their commits; open 12"
affects: [46-VERIFICATION, release, CONTRIBUTING.md]

actuals:
  tokens: 720
  tasks: 2
  commits: 2
plan_head_before: 8e495cc9ed219c3662f4e3890a7ceda6a3c880a6
plan_head_after: 9c9f8f414a78af266a55afd2722c9c67188d7f28

tech-stack:
  added: []
  patterns:
    - "A release-record entry for a settings change names who applied it, on whose quoted instruction, the ids, and a read-back with its time"

key-files:
  created: []
  modified:
    - CONTRIBUTING.md
    - .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md

key-decisions:
  - "The release record states plainly that the 2026-11-30 environment and ruleset change departed from 'Who does what' at the maintainer's explicit instruction; the rule itself stays as written"
  - "Step 3 (push main naming the environment) is not stated as done, because this plan did not check it"
  - "Disposition Source cells follow the per-finding grouping in 46-15-SUMMARY.md and 46-16-SUMMARY.md, so 692dbc5b appears under WR-05, WR-06 and IN-15"

patterns-established: []

requirements-completed: [INST-07]

coverage:
  - id: D1
    description: "CONTRIBUTING.md release record has the 2026-11-30 repository settings entry (who, instruction, departure from Who does what, policy 68834987 replacing 68786790, ruleset 28377435, read-back with time, step 4 still open), and the 2026-11-29 entry points to it"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "npx vitest run scripts/install-docs.test.ts scripts/check-public-docs-vocabulary.test.ts scripts/check-banned-claims.test.ts"
        status: pass
      - kind: other
        ref: "npm run check:public-docs && npm run check:banned-claims"
        status: pass
      - kind: other
        ref: "grep -c counts in CONTRIBUTING.md: 28377435 = 3, 68834987 = 2, 'Repository settings, 2026-11-30' = 3, '1: apply it' = 1"
        status: pass
    human_judgment: true
    rationale: "Whether the entry reads as a fair account of the departure from 'Who does what' is a wording judgment for the maintainer; the tests hold only the gates and the greps"
  - id: D2
    description: "46-REVIEW-DISPOSITION.md shows WR-05, WR-06, IN-14 and IN-15 fixed with plan and commits, open 12, IN-13 skipped"
    verification:
      - kind: other
        ref: "Task 2 <automated> verify command (prints 'disposition OK')"
        status: pass
    human_judgment: false

duration: 2min
completed: 2026-11-30
status: complete
---

# Phase 46 Plan 17: Release record for the 2026-11-30 repository settings and the G-46-4 disposition Summary

**CONTRIBUTING.md's release record now says that the agent applied steps 1 and 2 of "Protecting the publish job" on 2026-11-30 at the maintainer's instruction ("1: apply it"). Deployment policy 68834987 (`v*`, tag) replaced branch policy 68786790, and ruleset 28377435 "release tags v*" was created. The entry quotes a read-back taken at 2026-11-30T10:18Z and says step 4 is still open. 46-REVIEW-DISPOSITION.md marks WR-05, WR-06, IN-14 and IN-15 fixed with their commits.**

## Performance

- **Duration:** about 2 min
- **Started:** 2026-11-30T10:18:13Z
- **Completed:** 2026-11-30T10:20:09Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- New subsection "#### Repository settings, 2026-11-30" after the 2026-11-29 settings entry. It covers:
  - who applied steps 1 and 2 and on whose instruction
  - that the change departed from "Who does what"
  - the settings before the change, and steps 1 and 2 with their ids
  - the read-back
  - what is still open (step 4, then step 5)
- The 2026-11-29 entry keeps every sentence. Its environment and ruleset bullets each end with "Changed on 2026-11-30; see "Repository settings, 2026-11-30"." Each quoted name sits on one line.
- In the disposition, the four findings are `fixed` in the frontmatter and the table. `open` went from 16 to 12, `total` stays 21, and IN-13 stays `skipped`.

## Read-back (read-only `gh api`, account `abitwise`, 2026-11-30T10:18Z)

All four calls exited 0. Every value matches the 46-UAT.md test 1 note.

```
--- gh api repos/abitwise/grugops/environments/npm-release/deployment-branch-policies
{"total_count":1,"branch_policies":[{"id":68834987,"node_id":"MDE2OkdhdGVCcmFuY2hQb2xpY3k2ODgzNDk4Nw==","name":"v*","type":"tag"}]}
--- gh api repos/abitwise/grugops/rulesets
[{"id":28377435,"name":"release tags v*","target":"tag","source_type":"Repository","source":"abitwise/grugops","enforcement":"active","node_id":"RRS_lACqUmVwb3NpdG9yec5LJVwCzgGxAVs","_links":{...},"created_at":"2026-11-30T08:31:43.009Z","updated_at":"2026-11-30T08:31:43.059Z"}]
--- gh api repos/abitwise/grugops/rulesets/28377435
{"id":28377435,"name":"release tags v*","target":"tag","source_type":"Repository","source":"abitwise/grugops","enforcement":"active","conditions":{"ref_name":{"exclude":[],"include":["refs/tags/v*"]}},"rules":[{"type":"creation"},{"type":"update"},{"type":"deletion"}],...,"bypass_actors":[{"actor_id":5,"actor_type":"RepositoryRole","bypass_mode":"always"}],"current_user_can_bypass":"always",...}
--- gh api repos/abitwise/grugops/environments/npm-release --jq '.protection_rules'
[{"id":74498127,"node_id":"GA_kwDOSyVcAs4EcMBP","type":"branch_policy"}]
```

(`_links` and the ruleset's `node_id`/`created_at`/`updated_at` repeats are shortened to `...` here. The full output was shown by the run and nothing in it differs from the values above.)

## Disposition rows as written

```
| WR-05 | warning | fixed | plan 46-15 (bb399b1a, 178f4d6b, 692dbc5b) |
| WR-06 | warning | fixed | plan 46-15 (0154dac2, e628c885, 97102b09, 692dbc5b) |
| IN-14 | info | fixed | plan 46-16 (00558b45, 8d0e70df) |
| IN-15 | info | fixed | plan 46-15 (692dbc5b) |
```

Every hash was checked with `git cat-file -e` before it was written, and all eight exist (bb399b1a, 178f4d6b, 0154dac2, e628c885, 97102b09, 692dbc5b, 00558b45, 8d0e70df). The groups follow each SUMMARY's per-finding lists. The orchestrator's notes grouped 97102b09 with "docs + IN-15", but 46-15-SUMMARY.md lists it under WR-06 and gives IN-15 only 692dbc5b. The plan says to use the SUMMARY grouping, so the rows do.

## Task Commits

1. **Task 1: Record the 2026-11-30 repository settings in CONTRIBUTING.md's release record:** `f5941d1b` (docs)
2. **Task 2: Mark WR-05, WR-06, IN-14 and IN-15 fixed in 46-REVIEW-DISPOSITION.md:** `9c9f8f41` (docs)

## Verification

- `npx vitest run scripts/install-docs.test.ts scripts/check-public-docs-vocabulary.test.ts scripts/check-banned-claims.test.ts`: `Test Files 3 passed (3)`, `Tests 206 passed (206)`. The `FAIL` lines in its output are fixture text printed by passing tests. 46-15 saw the same lines.
- `npm run check:public-docs && npm run check:banned-claims`: exit 0, both `ALL CHECKS PASSED`, and the log has 0 lines starting with `FAIL`.
- Task 1 acceptance greps in CONTRIBUTING.md:
  - `28377435`: 3
  - `68834987`: 2
  - `Repository settings, 2026-11-30`: 3
  - `1: apply it`: 1
- Task 2 verify printed `disposition OK`. Counts: `disposition: fixed` 8, `disposition: open` 12, `plan 46-16 (` 1. `grep -n '^open:'` shows `90:open: 12`.
- Per the orchestrator's notes, the full suite was not run again. This plan changed no code.

## Files Created/Modified

- `CONTRIBUTING.md`: the new release-record entry, plus two pointer sentences in the 2026-11-29 entry
- `.planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md`: four findings fixed, `open: 12`

## Decisions Made

- The entry calls the change a departure from "Who does what" at the maintainer's explicit instruction and says the rule stays as written. Changing that rule is the maintainer's decision.
- Step 3 is left out of the entry, because it was not checked.
- The maintainer's instruction is cited as his UAT reply. It is not called a typed-name acceptance, because the reply "1: apply it" does not end with his typed name.

## Deviations from Plan

None. The plan was executed as written.

## Issues Encountered

None. No GitHub or npm setting was changed. The four calls were GETs.

## Known Stubs

None.

## User Setup Required

None. Step 4 (trusted publisher requiring `npm-release`) stays with the maintainer, immediately before the next release tag.

## Next Phase Readiness

- Gap G-46-4's records are complete. Phase 46 has all 17 plans summarized and is ready for verification.
- Still open for the maintainer: step 4 and then step 5 of "Protecting the publish job", and UAT test 3 (the npm lockdown label's effect).

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-11-30*

## Self-Check: PASSED

- FOUND: CONTRIBUTING.md, .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md
- FOUND: commits f5941d1b, 9c9f8f41 (ancestors of HEAD)
