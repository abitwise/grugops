---
phase: 46-one-command-install-and-install-migrate-docs
plan: 16
subsystem: installer
tags: [uninstall, walk-up, printed-command, agentCommand, gap-closure, IN-14]

requires:
  - phase: 46-one-command-install-and-install-migrate-docs
    provides: "plan 46-12's walk-up check (markerFoldersBelowTop, removeThere, the counted verify and the stderr warning, review WR-02)"
  - phase: 46-one-command-install-and-install-migrate-docs
    provides: "plan 46-15, the last code change of this gap round before this plan"
provides:
  - "removeThere built with agentCommand(\"uninstall.js\", folder, [], COMMAND_CONTEXT): the command printed for an install in a subfolder names no agent flag (review IN-14, UAT gap G-46-4)"
  - "IN-14 reproduction cases on both arms (counted verify and stderr warning), each printed command run as printed, plus the npx form"
  - "the full-suite comparison for gap round 46-15/46-16: only the five baseline reds, by name"
affects: [46-17, 46-REVIEW-DISPOSITION.md, uninstall]

actuals:
  tokens: 3700
  tasks: 2
  commits: 2
plan_head_before: 7a56692954280497f04b64298c0858dedbcd11b1
plan_head_after: 8d0e70dfb8d13da298693d94981fe7d2c3a56391

tech-stack:
  added: []
  patterns:
    - "A remedy command for an install the run did not act on names no agent flag, so it removes every agent that install records (same shape as install's warning)"
    - "TAP-safe assertions: compare a joined string, not an array, and keep assertion messages on one line, so vitest's tap-flat report stays parseable for RED evidence"

key-files:
  created: []
  modified:
    - install/uninstall.ts
    - install/uninstall.js
    - install/target-rules.test.ts
    - install/message-references.test.ts
    - install/agents-record.test.ts

key-decisions:
  - "The uninstall remedy for a subfolder install names no agent flag (maintainer's choice at UAT test 4 on review IN-14); the subfolder's marker is still not read"
  - "rerunCommand and reinstallCommand keep this run's agents: they act on the target, where the user's flags are the right ones"

patterns-established:
  - "Printed remedy commands are tested by running them as printed and checking the effect (marker gone), not only their text"

requirements-completed: [INST-04, INST-02]

coverage:
  - id: D1
    description: "uninstall --codex from a subfolder holding a Claude Code install prints a flag-less command that, run as printed, removes that install and exits 0 (counted-verify arm)"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#IN-14: uninstall --codex from repo/sub under DRY_RUN (a Claude Code install there): the printed command names no agent flag and, run as printed, removes that install and exits 0"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#IN-14: uninstall --claude from repo/sub: the printed command names no agent flag"
        status: pass
    human_judgment: false
  - id: D2
    description: "The stderr warning arm (markers at both repo and repo/sub) prints a flag-less uninstall command that, run as printed, removes repo/sub's install"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#IN-14: markers at both repo and repo/sub: uninstall --claude from repo/sub warns with a command that names no agent flag and, run as printed, removes repo/sub's install and exits 0"
        status: pass
    human_judgment: false
  - id: D3
    description: "Under npx the printed command keeps the npx grugops@<version> uninstall --target form (D-08, D-10)"
    requirement: INST-02
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#IN-14: under npx, the command printed for repo/sub is the npx grugops@<version> uninstall form and names no agent flag"
        status: pass
    human_judgment: false
  - id: D4
    description: "The full suite after the gap round's last code change fails only on the five baseline reds, by test name"
    verification:
      - kind: other
        ref: "TMPDIR=<scratchpad>/46-16/tmp timeout 3600 npx vitest run --exclude '**/scripts/e2e/**' --reporter=json + the plan's by-name comparison (COMPARE_EXIT=0)"
        status: pass
    human_judgment: false

duration: 50min
completed: 2026-11-30
status: complete
---

# Phase 46 Plan 16: Flag-less remove command for a subfolder install (IN-14) Summary

**The command uninstall prints to remove an older install in a subfolder now names no agent flag (`agentCommand("uninstall.js", folder, [], COMMAND_CONTEXT)`), so run as printed it removes that install whatever agent flag the user typed; the full suite for the gap round matches its five baseline reds by name.**

## Performance

- **Duration:** about 50 min (first file read about 09:25Z; full suite 09:42:09Z to 10:15:21Z)
- **Started:** about 2026-11-30T09:25Z (RED commit 09:38:18Z)
- **Completed:** 2026-11-30T10:15:43Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments

- IN-14 fixed: `removeThere` in install/uninstall.ts is built with no agent flag, the call shape install's warning uses. An uninstall with no agent flag removes every agent that install records, which is what "remove that install" says.
- The review's reproduction is now a test: a Claude Code install in `repo/sub`, `uninstall --codex --dry-run` from `repo/sub`, the printed command run as printed. Before the fix it exited 0, printed `note --codex: Codex CLI is not installed here, so nothing is removed for it`, and kept `.grugops/install.json`. After the fix it removes the marker.
- Both arms covered: the counted verify (no marker at the top level, exit 3) and the stderr warning (a marker at both levels, exit 0).
- The full suite after plans 46-15 and 46-16: 13140 tests, 5 failed, every one a named baseline red.

## IN-14 commits (for 46-REVIEW-DISPOSITION.md)

- `00558b45` test(46-16): add failing IN-14 cases (RED)
- `8d0e70df` fix(46-16): the remove command uninstall prints for a subfolder install names no agent flag (GREEN)

## Task Commits

1. **Task 1: printed remove command removes that install, both arms (IN-14)**: `00558b45` (test, RED), `8d0e70df` (fix, GREEN)
2. **Task 2: full suite for the round**: no commit. The run was clean, so no file changed.

## RED run (against HEAD 7a566929's build)

Command: `npx vitest run install/target-rules.test.ts -t "IN-14" --reporter=tap-flat`, exit 1, 53 tests in the file (49 skipped by the filter), 4 failing, all of them IN-14 cases:

- `IN-14: uninstall --claude from repo/sub: the printed command names no agent flag`. Actual: `expected '--claude' to be ''`. The printed command ended `... uninstall.js --target <repo>/sub --claude`.
- `IN-14: uninstall --codex from repo/sub under DRY_RUN (a Claude Code install there): ...`. Failed at line 574, the marker assertion: the printed `... --target <repo>/sub --codex` command, run as printed, exited 0 with `agents to remove: none`, `note --codex: Codex CLI is not installed here, so nothing is removed for it`, `kept .grugops/install.json`. This is the defect the review reported.
- `IN-14: under npx, the command printed for repo/sub is the npx grugops@<version> uninstall form ...`. Actual: `npx grugops@3.1.0-rc.1 uninstall --target <repo>/sub --codex`, `expected '--codex' to be ''`.
- `IN-14: markers at both repo and repo/sub: uninstall --claude from repo/sub warns with a command that names no agent flag ...`. Actual: the warning's command ended `--claude`.

RED evidence classifier (`gsd-tools check tdd-red-evidence`, target = the `--codex` reproduction): `RED_EVIDENCE_OK`, reason `target_test_failed`, no report errors. Semantic assessment: the target ran and failed on the planned assertion (the subfolder marker still present after running the printed command), not on setup, import or fixture faults. Two earlier RED attempts were refused as `invalid_record` (`Malformed TAP`). Vitest's tap-flat report breaks on multi-line `actual` values and messages, so the assertions were changed to compare a joined string and use one-line messages before the RED commit. The first attempt also hit a fixture fault in the npx case (`printedCommand` reads only the `node <script>` form). That case now reads the line's backtick span. None of this was GREEN authorization by self-attestation.

## GREEN run

`npm run build && npx vitest run install/target-rules.test.ts install/message-references.test.ts install/agents-record.test.ts install/agent-flag-census.test.ts`: exit 0, 4 files, 311 tests passed. `npm run typecheck`: exit 0. `npm run freshness`: exit 0 ("All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources"). Acceptance greps: `agentCommand("uninstall.js", folder, [], COMMAND_CONTEXT)` count 1 in install/uninstall.ts; `the printed command carries --claude` count 0 in install/target-rules.test.ts.

## Full suite against the baseline

`TMPDIR=<scratchpad>/46-16/tmp timeout 3600 npx vitest run --exclude '**/scripts/e2e/**' --reporter=json --outputFile=<scratchpad>/46-16/46-16-suite.json`. SUITE_DIR was the session scratchpad, the same place plan 46-13 used. That is under the /tmp tmpfs, not $HOME/.cache, but no EDQUOT or `-122` appeared in the log. Run 09:42:09Z to 10:15:21Z (about 33 min), inside the 60-minute bound. Totals: 163 files (159 passed, 4 failed), 13140 tests, 13133 passed, 5 failed, 2 skipped. The plan's comparison script exited 0 (`13140 tests, 5 failed, 0 outside the baseline`). The 5 failing names, each one of the five baseline reds named in 46-09-SUMMARY.md:

1. `install/install.test.ts`: readUserFile: a unix socket is `not-regular` (socket)
2. `install/installer-fs-census.test.ts`: every node:fs export whose name may mark a content read is classified, two-sided, in CONTENT_READER or NOT_CONTENT_READER
3. `install/skills-doctor.test.ts`: the reader's stderr, naming a role file whose name holds ESC and BEL, is printed without them
4. `scripts/context-io.test.ts`: BOUND: the ancestor walk is limited, so a configuration far above the cwd is not reached
5. `scripts/context-io.test.ts`: the published step limit is the one the walk has, driven from the sentence itself

No failure fell outside the baseline, so no check at the base commit was needed.

## Files Created/Modified

- `install/uninstall.ts`: removeThere built with no agent flag. The comment says why and that the folder's marker is not read. Both message texts and the name `removeThere` are unchanged.
- `install/uninstall.js`: rebuilt with `tsc`
- `install/target-rules.test.ts`: the `agentFlagsIn` helper (flags from `HOST_TOOLS.map(agentFlag)`) and 4 IN-14 cases. The old "carries --claude" case is replaced. Arguments are literal arrays at each spawn site, for the agent-flag census.
- `install/message-references.test.ts`: the COMMAND_TABLE row's description now says the command names no agent flag. No key or count changed.
- `install/agents-record.test.ts`: the REMOVAL_EXEMPT row's description now says the same. Its key text and count (2) are unchanged.

## Decisions Made

- The flag-less command follows the maintainer's UAT test 4 decision. markerFoldersBelowTop stays an lstat probe that reads nothing.
- rerunCommand and reinstallCommand are left alone: they act on the target with this run's agents, which is right there.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] RED evidence made parseable by the TDD classifier**
- **Found during:** Task 1 (RED)
- **Issue:** The classifier refused the first two RED reports as `invalid_record` (`Malformed TAP`): vitest's tap-flat output carries multi-line `actual` values (from `toEqual([])` on arrays) and a multi-line message.
- **Fix:** The flag assertions compare `agentFlagsIn(...).join(" ")` with `""`, and the run-as-printed assertion's message joins stdout lines with ` | `. The behavior asserted is the same.
- **Files modified:** install/target-rules.test.ts
- **Verification:** `RED_EVIDENCE_OK` on the rerun
- **Committed in:** 00558b45

**2. [Rule 1 - Bug] npx case's fixture**
- **Found during:** Task 1 (RED)
- **Issue:** `printedCommand` accepts only the `node <script>` form, so the npx case threw before its assertion.
- **Fix:** The case reads the line's one backtick span.
- **Files modified:** install/target-rules.test.ts
- **Committed in:** 00558b45

**3. Minor: base commit.** The plan named HEAD 8d5e72ee. The tree at the start of this plan was 7a566929, after plan 46-15. The RED run was against 7a566929's build. No base-commit worktree was needed (no failure outside the baseline).

**4. Minor: suite location.** SUITE_DIR was the session scratchpad (under the /tmp tmpfs), as in plan 46-13, not the plan's `$HOME/.cache` default. The project notes say a root-disk TMPDIR makes one capture-live case fail. No quota error occurred.

---

**Total deviations:** 2 auto-fixed (1 blocking, 1 bug), both in test code, plus 2 minor notes
**Impact on plan:** none on the product change; the test cases assert what the plan's behavior list states.

## Issues Encountered

None beyond the deviations above.

## Known Stubs

None.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- G-46-4 (IN-14) is closed. 46-REVIEW-DISPOSITION.md can cite `00558b45` and `8d0e70df`.
- Plan 46-17 is the last plan of the phase.

## Self-Check: PASSED

- FOUND: install/uninstall.ts, install/uninstall.js, install/target-rules.test.ts, install/message-references.test.ts, install/agents-record.test.ts
- FOUND: commits 00558b45, 8d0e70df (ancestors of HEAD)

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-11-30*
