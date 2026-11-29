---
phase: 46-one-command-install-and-install-migrate-docs
plan: 14
subsystem: release
tags: [npm, release-record, publishing-access, github-environment, ruleset, review-disposition]

requires:
  - phase: 46-11
    provides: WR-01 fix commits
  - phase: 46-12
    provides: WR-02 fix commits
  - phase: 46-13
    provides: WR-03 and WR-04 fix commits, the "Protecting the publish job" steps
provides:
  - CONTRIBUTING.md release record refreshed with the 2026-11-29 dist-tags and deprecations
  - the npm publishing-access lockdown recorded from Olger's typed confirmation, with npm's current label quoted verbatim
  - a dated "Repository and registry settings, 2026-11-29" entry stating the npm-release environment, the v* tag ruleset and the trusted-publisher environment requirement as read back
  - WR-01..WR-04 recorded as fixed in 46-REVIEW-DISPOSITION.md (open 16 -> 12)
affects: [next release tag, Protecting the publish job steps 1, 2 and 4, gap G-46-1, gap G-46-6]

actuals:
  tokens: 1300
  tasks: 3
  commits: 2
  # Measured: git rev-list --count 6a046416..ec62261c = 3. One of the three, cab092d5
  # ("docs: capture todo - Bound agent probes ..."), is an unrelated todo capture that landed
  # between Task 1 and Task 3; the orchestrator directed that it is not counted in this plan.
commits_excluded: [cab092d5]
plan_head_before: 6a046416c9f54027b8577d5c52dfd994c282ecc2
plan_head_after: ec62261cfa59b8d5fead6f75ee3f9d616752b3fd

tech-stack:
  added: []
  patterns:
    - "A human-held setting is recorded from the maintainer's typed reply, quoted verbatim, with the UI label he saw; repository settings are recorded only from read-only gh api output"

key-files:
  created: []
  modified:
    - CONTRIBUTING.md
    - .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md

key-decisions:
  - "The npm lockdown is recorded under the label Olger quoted, \"Require two-factor authentication and disallow bypass 2fa tokens (recommended)\", not the plan's \"Require two-factor authentication and disallow tokens\"; whether it refuses every token is UNKNOWN - verify"
  - "The environment npm-release is recorded as existing but with a v* rule of type branch, not tag; the maintainer's 'done i think' did not override the read-back"
  - "The v* tag ruleset is recorded as not created: gh api rulesets returned [] (also with includes_parents and targets=tag) from an admin account"

patterns-established:
  - "Read-back decides: a reply saying a GitHub setting was created is recorded as the reply, and the setting's state comes only from gh api"

requirements-completed: [INST-07]

coverage:
  - id: D1
    description: "Release record states the 2026-11-29 dist-tags (latest and next at 3.1.0-rc.1) and the deprecations of 3.1.0-rc.0 and 0.0.0-stage, quoting npm view output"
    requirement: INST-07
    verification:
      - kind: other
        ref: "grep -c deprecat CONTRIBUTING.md (2) and npm view grugops dist-tags --json read 2026-11-29T21:04Z"
        status: pass
    human_judgment: false
  - id: D2
    description: "WR-01..WR-04 moved to fixed with their plans and commits; open count 12"
    verification:
      - kind: other
        ref: "grep -c 'disposition: fixed' 46-REVIEW-DISPOSITION.md (4); grep -c '^open: 12$' (1)"
        status: pass
    human_judgment: false
  - id: D3
    description: "npm publishing-access lockdown recorded from Olger's typed reply with npm's label as he saw it"
    requirement: INST-07
    verification: []
    human_judgment: true
    rationale: "An agent cannot read the npm publishing-access setting; the record rests on the maintainer's typed confirmation, and the exact effect of the new label on token authentication is UNKNOWN - verify"
  - id: D4
    description: "Repository and registry settings entry states the npm-release environment, the v* tag ruleset and the trusted-publisher environment requirement as read back"
    verification:
      - kind: other
        ref: "gh api repos/abitwise/grugops/environments/npm-release, .../deployment-branch-policies, .../rulesets; gh secret list (read 2026-11-29T22:16Z and again 22:17Z)"
        status: pass
      - kind: other
        ref: "npx vitest run scripts/install-docs.test.ts && npm run check:public-docs && npm run check:banned-claims"
        status: pass
    human_judgment: true
    rationale: "Two settings read back differ from the plan's intent (the environment rule is type branch, the tag ruleset does not exist); the maintainer has to act on them, and how a tag-started publish job fares against the branch-type rule is not tested"

duration: 75min
completed: 2026-11-29
status: complete
---

# Phase 46 Plan 14: npm lockdown confirmation and WR-04 settings record Summary

**The release record now says, with sources, that latest moved to 3.1.0-rc.1, that 3.1.0-rc.0 and 0.0.0-stage are deprecated, that Olger confirmed npm's "Require two-factor authentication and disallow bypass 2fa tokens (recommended)" publishing access, and that the npm-release environment exists with a branch-type `v*` rule while no tag ruleset exists. WR-01..WR-04 are recorded as fixed.**

## Performance

- **Duration:** about 75 min wall clock, including the wait at the Task 2 checkpoint
- **Started:** 2026-11-29T21:02:48Z (plan ledger base, 6a046416)
- **Completed:** 2026-11-29T22:17:41Z
- **Tasks:** 3 of 3
- **Files modified:** 2

## Accomplishments

- History paragraph and the 3.1.0-rc.1 dist-tags bullet in CONTRIBUTING.md record the 2026-11-29 move of `latest` and the two deprecations; the approval-time value stays as history (Task 1).
- 46-REVIEW-DISPOSITION.md: WR-01..WR-04 are `fixed`, each Source cell naming its plan and commits; `open: 12` (Task 1, gap G-46-6).
- The rc.1 lockdown bullet keeps "not confirmed at release time", adds the weaker option seen in UAT test 1, and quotes Olger's typed reply with npm's current label (Task 3, gap G-46-1).
- New entry "#### Repository and registry settings, 2026-11-29" states each WR-04 setting as `gh api` returned it (Task 3).

## Registry outputs (Task 1, read 2026-11-29T21:04Z, read-only `npm view`)

- `npm view grugops dist-tags --json`: `{"latest":"3.1.0-rc.1","next":"3.1.0-rc.1"}`
- `npm view grugops versions --json`: `["0.0.0-stage","3.1.0-rc.0","3.1.0-rc.1"]`
- `npm view grugops@3.1.0-rc.0 deprecated`: `does not install; use the version in the README`
- `npm view grugops@0.0.0-stage deprecated`: `placeholder from staged publishing; not a release`
- `npm view grugops@3.1.0-rc.1 deprecated`: empty output, exit 0 (not deprecated)

These match UAT test 5.

## Task 2: the maintainer's reply

Verbatim, ending with his typed name:

> "Task 1 followups: 1. currently active setting is "Require two-factor authentication and disallow bypass 2fa tokens (recommended)" ; 2. done i think ; lockdown set; environment and ruleset created, Olger"

- **Lockdown:** confirmed by Olger. The label he quoted, "Require two-factor authentication and disallow bypass 2fa tokens (recommended)", is npm's UI label as he saw it on 2026-11-29. It differs from the plan's and CONTRIBUTING.md's wording, "Require two-factor authentication and disallow tokens". CONTRIBUTING.md cites npm's documentation only for the old wording, so whether the new label refuses every token or only granular tokens that bypass two-factor authentication, and whether trusted publishing is unaffected by it, is recorded as `UNKNOWN - verify`. An agent cannot read this setting.
- **GitHub settings:** his "done i think" was not taken as evidence; the read-backs below decide.

## GitHub read-backs (read-only, 2026-11-29T22:16Z, account `abitwise` with admin permission; repeated at 22:17Z with the same result)

Before Task 2 the environment returned 404 Not Found, rulesets `[]`, and `gh secret list` nothing.

- `gh api repos/abitwise/grugops/environments/npm-release`:
  `{"id":28953626581,"name":"npm-release","created_at":"2026-11-29T22:12:02Z","updated_at":"2026-11-29T22:12:02Z","can_admins_bypass":true,"protection_rules":[{"id":74498127,"type":"branch_policy"}],"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}` (node ids and urls trimmed). Created; no required reviewers.
- `gh api repos/abitwise/grugops/environments/npm-release/deployment-branch-policies`:
  `{"total_count":1,"branch_policies":[{"id":68786790,"name":"v*","type":"branch"}]}`. The rule is type `branch`; the plan and step 1 ask for ref type Tag.
- `gh api repos/abitwise/grugops/rulesets`: `[]`. Also `[]` with `?includes_parents=true` and with `?targets=tag&includes_parents=true`. The legacy `gh api repos/abitwise/grugops/tags/protection` returned 404 Not Found. No tag ruleset exists.
- `gh secret list`: no output, exit 0. No npm token is stored.

| Setting | Plan intent | Read back | State |
|---|---|---|---|
| Environment `npm-release` | exists, deployment refs limited to tags `v*`, reviewer optional | exists, one rule `v*` of type `branch`, no reviewers, admins may bypass | partly done; open |
| Tag ruleset `v*` | target tag, include `v*`, restrict create/update/delete, bypass only the maintainer | none | not created; open |
| Trusted publisher requires `npm-release` (step 4) | not now; immediately before the next release tag | not reported by the maintainer; an agent cannot read it | not set |

## Task Commits

1. **Task 1: Refresh the dist-tag record from the registry, and move WR-01..WR-04 to fixed** - `722258ad` (docs)
2. **Task 2: The maintainer sets the npm publishing-access lockdown, and may create the environment and the tag ruleset** - no commit (human-action checkpoint; reply recorded above)
3. **Task 3: Record the lockdown and the repository settings, as confirmed and as read back** - `ec62261c` (docs)

Not part of this plan: `cab092d5` (a todo capture that landed between Task 1 and Task 3).

## Files Created/Modified

- `CONTRIBUTING.md` - History and rc.1 dist-tags bullet refreshed; rc.1 lockdown bullet quotes the typed confirmation; new "Repository and registry settings, 2026-11-29" entry.
- `.planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md` - WR-01..WR-04 fixed, open 12.

## Decisions Made

- Recorded npm's label exactly as Olger quoted it and did not claim the plan's label; the effect on token authentication stays `UNKNOWN - verify`.
- Recorded the environment as created but with a branch-type rule, and the tag ruleset as not created, although the reply said both were created. No setting was changed by an agent.

## Deviations from Plan

**1. [Judgment - record accuracy] npm's option label differs from the plan's wording**
- **Found during:** Task 2 reply / Task 3
- **Issue:** The plan and its success criterion say "Require two-factor authentication and disallow tokens"; the maintainer reported the active setting as "Require two-factor authentication and disallow bypass 2fa tokens (recommended)".
- **Fix:** Recorded his label verbatim, noted the difference plainly, and marked the new label's exact effect on token authentication `UNKNOWN - verify`. The plan's success sentence "grugops requires two-factor authentication and disallows tokens" is therefore not claimed in those words.
- **Files modified:** CONTRIBUTING.md
- **Committed in:** ec62261c

**2. [Judgment - record accuracy] GitHub settings read back differ from the reply**
- **Found during:** Task 3 read-backs
- **Issue:** The reply says "environment and ruleset created"; the read-back shows the environment rule as type `branch` (not tag) and no ruleset at all.
- **Fix:** Recorded exactly what `gh api` returned and listed both as open items for the maintainer. Nothing was changed.
- **Files modified:** CONTRIBUTING.md
- **Committed in:** ec62261c

**Total deviations:** 2 (both record-accuracy judgments; no code changed). **Impact:** the record is narrower than the plan's success sentence, and two WR-04 settings remain for the maintainer.

## Issues Encountered

None in execution. The open items are listed below.

## Open items for the maintainer

1. **Environment rule ref type.** In Settings, Environments, `npm-release`, the deployment rule `v*` is of type branch. Step 1 of "Protecting the publish job" asks for ref type Tag. Change it before the next release tag. How a tag-started `publish` job fares against the current rule is not tested (`UNKNOWN - verify`).
2. **Tag ruleset.** No ruleset exists. Step 2 (a tag ruleset for `v*`, Active, Restrict creations, updates and deletions, bypass only the repository admin role) is still to do, and it comes before step 4.
3. **npm label.** "After the first approval" still says "disallow tokens". If npm's current option is "disallow bypass 2fa tokens", that section's wording, and its claim about trusted publishing, should be checked against npm's current documentation (`UNKNOWN - verify`).
4. **Step 4** stays where the plan put it: immediately before the next release tag.

## Threat Flags

None. The agent ran only `npm view`, `gh api` GET calls and `gh secret list` (T-46-43); the lockdown is recorded only from the typed reply and the settings only from read-back (T-46-42).

## User Setup Required

The plan's `user_setup` steps were performed by the maintainer, with the results above; the open items list what is left. No USER-SETUP.md was generated.

## Next Phase Readiness

All 14 plans of phase 46 have a SUMMARY. Gap G-46-1 is closed to the extent the record supports: the option disallowing bypass-2FA tokens is selected, as confirmed by Olger; whether it disallows every token is `UNKNOWN - verify`. Gap G-46-6 is recorded. WR-04's repository settings are partly done (environment exists with the wrong ref type; no tag ruleset), so the next release tag should wait for open items 1 and 2.

## Self-Check: PASSED

- FOUND: CONTRIBUTING.md, 46-REVIEW-DISPOSITION.md
- FOUND commits on HEAD: 722258ad, ec62261c
- Acceptance: `disposition: fixed` = 4; `^open: 12$` = 1; `deprecat` in CONTRIBUTING.md = 2; "Repository and registry settings" = 1
- Doc gates: `npx vitest run scripts/install-docs.test.ts` 34/34 passed; `npm run check:public-docs` and `npm run check:banned-claims` ALL CHECKS PASSED

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-11-29*
