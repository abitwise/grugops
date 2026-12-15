---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 13
subsystem: release-records
tags: [claude-md, review-ledger, wr-09, todo-close, state, milestone-close, d-17]
status: complete

requires:
  - phase: 48-feature-docs-and-the-3-1-0-release
    provides: "3.1.0 published under latest (48-12); install/README.md part of WR-09 (48-03, 0a52932a); the folded Phase 46 findings fixed by 48-04, 48-05, 48-07 and 48-10"
provides:
  - "CLAUDE.md lines 104, 136 and 153 match the registry's Antigravity CLI note and the 3.1.0 release, in the wording the maintainer chose (apply-all)"
  - "WR-09 is `fixed` in 47-REVIEW-DISPOSITION.md, naming plans 48-03 (0a52932a) and 48-13 (2de9ac29)"
  - "The folded Phase 46 review todo is under .planning/todos/completed/ with a `## Closed by phase 48` section"
  - "STATE.md Open v3.1: the npm line names dist-tags latest 3.1.0; the WR-09 line is struck and resolved"
  - "The audit-open read and the D-17 milestone-close hand-off for the main session"
affects: [phase-48-verification, milestone-v3.1-close, gsd-audit-milestone, gsd-complete-milestone]

actuals:
  tokens: 3890
  tasks: 3
  commits: 3
plan_head_before: a90395026c4dd86046f3631ab8fd1a8c303d26f0
plan_head_after: 3a6b3969740f73c3f3864cde8f2f548afe98b2d2

tech-stack:
  added: []
  patterns:
    - "Ledger and STATE.md edits are exact-string replacements after a scratchpad backup, checked with diff against the backup"

key-files:
  created:
    - .planning/todos/completed/2026-12-02-phase-46-deferred-review-findings.md (moved with git mv from pending/)
  modified:
    - CLAUDE.md
    - .planning/phases/47-universal-consultant/47-REVIEW-DISPOSITION.md
    - .planning/STATE.md

key-decisions:
  - "CLAUDE.md wording: the maintainer chose apply-all on 2026-12-15; the three replacements were applied exactly as Task 1 worded them, with the date 2026-12-15"
  - "WR-09 closed as fixed, by plans 48-03 (install/README.md, 0a52932a) and 48-13 (CLAUDE.md, 2de9ac29)"
  - "The ledger's `open: 11` count was left unchanged, because only WR-09's lines may change in a hand edit of the ledger; it now overcounts by one"
  - "IN-41 is named in the todo's closing section (plans 48-07 b83fccdf and 48-10 f35dd658), though the plan's item list left it out"

requirements-completed: [DOC-02, DOC-03]

duration: 2min (Tasks 2-3; Task 1 was the maintainer's decision, timed by the orchestrator)
completed: 2026-12-15
---

# Phase 48 Plan 13: CLAUDE.md wording, WR-09 and todo close, and the v3.1 milestone-close hand-off Summary

**CLAUDE.md now says the Antigravity CLI sub-agent path passed live on 2026-12-07 on 1.5.25, and its version note names 3.1.0. WR-09 is `fixed`. The folded Phase 46 todo is closed with a fixing plan and commit for each item. STATE.md names `latest` 3.1.0. The v3.1 milestone close is handed to the main session.**

## Performance

- **Duration:** about 2 min for Tasks 2 and 3 (2026-12-15T13:33:56Z to 2026-12-15T13:35:36Z, then the SUMMARY). Task 1 waited on the maintainer.
- **Completed:** 2026-12-15
- **Tasks:** 3 of 3 (Task 1 decided by the maintainer; Tasks 2 and 3 run by this continuation agent)
- **Files modified:** 4 (CLAUDE.md, the Phase 47 ledger, the todo moved, STATE.md)

## The maintainer's choice (Task 1)

The orchestrator showed the maintainer the decision, its context, all three options and the exact proposed wording. It showed line 153's `<date of this choice>` as 2026-12-15. It also described the milestone close sequence in this plan's objective and asked whether he wanted it done another way. He asked for no change.

The maintainer's reply, verbatim and in full:

> apply-all, yes add both todos, additionally add third todo item - dynamic role agent that solves out of the box things instead of generic subagent - if it gives any benefit. Basically orchestrator generates role and task for it and it verifies it's own work or orchestrator spawns verifier also. Add fourth todo item: Run harness audit (/claude-api harness-audit) to find improvement ideas: https://claude.dev/blog/unhobbling-agent-harnesses/#applying-this-guidance

- Chosen option: **apply-all**.
- The reply does not end with a typed name. The plan's human-check expects one, so the reply is attributed to "the maintainer", not to a named person (see Deviations).
- The four todo requests in the reply are not this plan's work. The orchestrator adds those todos after this plan. This plan created no todo file and put none in CLAUDE.md, the ledger or STATE.md.

## Accomplishments

- **CLAUDE.md** (commit `2de9ac29`), three replacements as Task 1 worded them:
  - Line 104, the Antigravity CLI adapter cell: "Role sub-agent set: `.agents/agents/grugops-<role>/agent.md`, spawned with `invoke_subagent` (verified live on 2026-12-07 on Antigravity CLI 1.5.25; the runs on 2026-12-03 and 2026-12-06 failed, GAP-47-16-AG)." The Verified cell's last part now reads "the sub-agent path passed a live run on 2026-12-07 after two failed runs (GAP-47-16-AG)".
  - Line 136: "A named human ran these paths live: Codex CLI, OpenCode, GitHub Copilot CLI and Pi passed on 2026-12-03, and Antigravity CLI passed on 2026-12-07 after failed runs on 2026-12-03 and 2026-12-06 (47 D-26, GAP-47-16-AG)."
  - Line 153: "- **Decided (human, 2026-12-15):** the artifact version is `3.1.0`, a MINOR release tagged `v3.1.0` ..." exactly as the option states.
  - `git diff --stat`: 3 lines changed, 3 insertions and 3 deletions. Nothing else in CLAUDE.md moved.
- **WR-09 ledger** (commit `88147a5e`), edited by hand. The disposition script was not run. The diff against the scratchpad backup:

  ```
  8c8
  <     disposition: open
  ---
  >     disposition: fixed
  115c115
  < | WR-09 | warning | open | - |
  ---
  > | WR-09 | warning | fixed | plans 48-03 (0a52932a) and 48-13 (2de9ac29) |
  ```
- **Folded todo** (commit `88147a5e`): `git mv .planning/todos/pending/2026-12-02-phase-46-deferred-review-findings.md .planning/todos/completed/`. Git records it as a rename. Its `## Closed by phase 48` section names:
  - WR-20 and IN-45: 48-04, `e392e5fe` (IN-45's row updated in `1e079db4`)
  - IN-43 and IN-42: 48-04, `1e079db4`
  - IN-40: 48-04, `1f23c82a`
  - IN-41: 48-07, `b83fccdf`, then 48-10, `f35dd658`
  - WR-21, IN-46 and IN-47: 48-05, `a112eb28`. WR-21 is fixed in the `UNKNOWN - verify` form, because no stated time exists.
  - IN-44 and the Node 26 census: 48-05, `3a6f60a4`

  Each of these commits was checked as an ancestor of HEAD.
- **STATE.md** (commit `3a6b3969`), Open v3.1 block:
  - The struck npm line now ends: "Phase 48 published 3.1.0: dist-tags `latest` 3.1.0, `next` 3.1.0-rc.3 on 2026-12-15 (48-12-SUMMARY.md)."
  - The WR-09 line is struck and resolved, naming 48-03 (`0a52932a`), 48-13 (`2de9ac29`) and the maintainer's apply-all choice.
  - No other line changed: diff against the backup shows lines 3008 and 3010 only.

## Task Commits

1. **Task 1: The maintainer chooses the CLAUDE.md wording.** No commit. Decided by the maintainer: apply-all.
2. **Task 2: Apply the choice, and close WR-09 and the folded todo by hand.** `2de9ac29` (CLAUDE.md), then `88147a5e` (ledger and todo). There are two commits because the ledger row names the CLAUDE.md commit.
3. **Task 3: STATE.md blocker lines.** `3a6b3969`

**Plan metadata:** recorded in the final docs commit for this plan.

## Verification

- Task 2 verify, run with `--maxWorkers=1` added: `npx vitest run install/host-entry-docs.test.ts install/host-tools-prose.test.ts scripts/check-story-docs.test.ts --maxWorkers=1`. Result: 3 files and 140 of 140 tests passed.
  - Both checks named in the plan passed: "LIVE-3: the per-host launch tables are derived (CLAUDE.md, docs/usage.md and adapters.md, count 3), and each has zero findings" and "LIVE-4: every "verified live on" in the tracked markdown scan set is a registry sub-agent note ...". The two mutation cases also passed.
  - `node scripts/check-story-docs.js` printed `ALL CHECKS PASSED`.
  - The todo exists under completed/ and is gone from pending/, and `## Closed by phase 48` is on line 22. Exit 0.
- Extra check: `node scripts/version-agreement.js v3.1.0` printed `PASS version agreement: 3.1.0 in 12 places`.
- Task 3 verify printed "open v3.1 block found true, names 3.1.0 true, names WR-09 true". The audit-open query ran (see below), and the whole verify exited 0.
- `git tag -l v3.1` printed nothing. This plan created no tag and pushed nothing.

## Audit-open output (Task 3)

`node ~/.claude/gsd-core/bin/gsd-tools.cjs query audit-open` ran on 2026-12-15 and exited **0**. The plan's note expected exit 1 when it lists open items, but it did list open items and still exited 0. The output is 250,134 bytes. Its head is quoted verbatim, then a per-phase count of the deferred items, then its closing lines verbatim. To read the full list, run the query again.

```
### Milestone Close: Open Artifact Audit

🔴 Debug Sessions (2 open, 2 previously acknowledged)
   • floor-conflict-br-not-filed [diagnosed] — bug_class: Bohrbug-like text defect (deterministic contradiction in prose), observed through a non-d
   • floor-prohibition-weak [diagnosed] — bug_class: Bohrbug (deterministic text/lifecycle defect; reading check + program experiment reproduc

🟡 Pending Todos (5 pending)
   • 2026-11-29-bound-agent-probes-after-second-oom-kill.md [general]
     ## Problem
   • 47-red-team-other-hosts.md [security]
     ## Problem
   • 47-wf17-claim-on-spawn.md [workflow]
     ## Problem
   • windows-graft-check-45-06.md [scripts/upstream-git.ts]
     ## What
   • wr10-bootstrap-unknown-stack-item.md [agent-factory/workflows/00-bootstrap-greenfield.md, agent-factory/workflows/20-upstream-sources.md]
     ## Why this is a todo, not a gap

🔵 Deferred Items (715 unresolved, 231 previously acknowledged)
```

Deferred items by phase, counted from the bullet lines:

| Phase | Items |
|-------|-------|
| 27 (archived v2.1) | 544 |
| 29.1 (archived v2.1) | 8 |
| 29.2 (archived v2.1) | 17 |
| 30 (archived v2.1) | 30 |
| 32 (archived v2.1) | 20 |
| 33.1 (archived v2.1) | 58 |
| 34.1 (archived v2.1) | 18 |
| 36 (archived v3.0) | 1 |
| 44 | 2 |
| 45 | 1 |
| 46 | 1 |
| 47 | 11 |
| 47.1 | 4 |

Closing lines, verbatim:

```
**722 items require decisions before close.**
251 previously acknowledged items also suppressed above the 722 open items.
```

The folded todo `2026-12-02-phase-46-deferred-review-findings.md` no longer appears: 0 matches in the output. Many lines for archived v2.1 phases appear more than once, for example the 34.1 DI-0x lines. `/gsd-complete-milestone`'s pre-close audit step shows this report and asks the user to choose [R] Resolve, [A] Acknowledge all or [C] Cancel.

## Milestone close (D-17)

The main session runs this, not an executor. An executor inside phase 48 would find the phase unverified, and `/gsd-complete-milestone` moves phase directories into `.planning/milestones/v3.1-phases/`.

1. After `/gsd-execute-phase 48` verifies the phase, the main session runs **`/gsd-audit-milestone v3.1`**.
2. Then it runs **`/gsd-complete-milestone v3.1`**.
   - Its first step, `pre_close_artifact_audit`, runs the same audit-open query and asks for [R] Resolve, [A] Acknowledge all or [C] Cancel. The output above is where that choice starts.
   - It asks whether to archive quick tasks, and it asks about branches if any exist.
   - Its git-tag step (`complete-milestone/steps/git-tag.md`) creates the annotated `v3.1` tag, or skips if the tag exists. It then asks **"Push tag to remote? (y/n)"**. Answer **"n"**.
3. The maintainer then runs **`git push origin v3.1`** himself.

The `v3.1` tag marks the milestone close and starts no release. release.yml's tag filters need three version parts (plan 48-07 recorded this), and 3.1.0 was already released under tag `v3.1.0` (48-11, 48-12).

## Requirements

- `requirements.ready-ids` for this plan returned `{"ready": ["DOC-02", "DOC-03"], "blocked": [], "total": 2}`. Both are marked complete through `requirements.mark-complete` in this plan's state step.

## Decisions Made

- apply-all, applied exactly as worded, with the date 2026-12-15.
- WR-09 is `fixed`, naming both plans.
- The ledger's `open: 11` count was left as it is (see Deviations).
- IN-41 is added to the todo's closing section.

## Deviations from Plan

### Recorded deviations

**1. [Human-check] The maintainer's reply does not end with a typed name**
- **Found during:** Task 1 (handed over by the orchestrator)
- **Issue:** Task 1's human-check expects the reply to end with the maintainer's name. It does not.
- **Handling:** The reply is quoted verbatim and attributed to "the maintainer". No "stated by" or "accepted by" line names a person.

**2. [Rule 2 - Completeness] IN-41 added to the todo's closing section**
- **Found during:** Task 2
- **Issue:** The todo says "IN-40 to IN-44", and the plan's must_haves say "IN-40 to IN-47". The plan's per-item list in Task 2 leaves out IN-41.
- **Fix:** One line names plan 48-07 (`b83fccdf`, the rc.3 RE-MEASURED lines) and plan 48-10 (`f35dd658`, the 3.1.0 lines). Both are found in those plans' SUMMARYs and commits.
- **Commit:** `88147a5e`

**3. [Scope rule] The ledger's `open: 11` frontmatter count not decremented**
- **Found during:** Task 2
- **Issue:** With WR-09 `fixed`, the ledger's `open:` count (line 106) overcounts by one: it says 11 and should say 10.
- **Handling:** Left unchanged. The plan and the orchestrator both say that only WR-09's lines may change in this hand edit. Correct it by hand at the milestone close if the audit reads that count.

**4. [Process] Task 2 split into two commits**
- The ledger row must name the CLAUDE.md commit, and a commit cannot contain its own hash. So CLAUDE.md was committed first (`2de9ac29`), then the ledger and the todo (`88147a5e`).

**5. [Observation] audit-open exited 0, not 1**
- The plan's note from 2026-12-14 says the query exits 1 when it lists open items. On 2026-12-15 it listed open items and exited 0. The verify accepts either.

## Issues Encountered

- None blocking.
- Commits were made on `main`, as the orchestrator directed: sequential execution on main, the same as plans 48-01 to 48-12.

## Known Stubs

None. This plan changed docs and records only.

## Next Phase Readiness

- Phase 48 is ready for `/gsd-execute-phase 48`'s verification. Then the D-17 sequence above runs.
- The orchestrator adds the maintainer's four todo requests from the Task 1 reply.
- `grugops-roadmap-proposal.md` stays untracked. This plan did not touch it.

## Self-Check: PASSED

- FOUND: CLAUDE.md (lines 104, 136 and 153 carry the chosen text)
- FOUND: .planning/todos/completed/2026-12-02-phase-46-deferred-review-findings.md; the pending path is absent
- FOUND: .planning/phases/47-universal-consultant/47-REVIEW-DISPOSITION.md, with WR-09 `fixed`
- FOUND commits: 2de9ac29, 88147a5e, 3a6b3969 (each an ancestor of HEAD)
- Commits measured: `git rev-list --count a9039502..HEAD` = 3
- `git tag -l v3.1` printed nothing
