---
phase: 46-one-command-install-and-install-migrate-docs
plan: 12
subsystem: installer
tags: [install, uninstall, target-resolution, wr-02, gap-closure, npx]

requires:
  - phase: 46 (plan 46-02)
    provides: D-13 top-level default target, findRepoTop, TARGET_FROM_WALK_UP in install.ts
  - phase: 46 (plan 46-05)
    provides: the npx form of printed commands (agentCommand under NPX_VERSION, D-10)
  - phase: 46 (plan 46-11)
    provides: findRepoTop returns null for a start that is not an existing folder; ENV_TARGET read once in uninstall.ts
provides:
  - user-file.ts markerFoldersBelowTop(start, rel), an lstat-only walk from the current folder up to, not including, the git top level
  - uninstall: a counted verify (INCOMPLETE, exit 3) for an install in a folder inside a walk-up target that holds no marker, with the uninstall command for that folder
  - uninstall: a stderr warning about that install when the walk-up target holds its own marker
  - install, --migrate, --check, --prune-old-kit: a stderr warning naming that folder with the commands that update or remove that install; --update prints none
  - install/README.md documents the warning, exit-code row 3 and the Undo case
affects: [46-13, 46-14, install docs, gap G-46-6]

actuals:
  tokens: 9123
  tasks: 3
  commits: 6
plan_head_before: 21fa54f33ae26fe3a562b6987a76fc22868cdda2
plan_head_after: 14eff3fd670301c5a9b30867070f35d55a10c665

tech-stack:
  added: []
  patterns:
    - "a walk helper takes the marker's relative path as a parameter, so user-file.ts does not import install-marker.ts back"
    - "uninstall computes WALK_UP_TOP once and derives both TARGET and TARGET_FROM_WALK_UP from it"
    - "one agentCommand call per folder serves both the verify and the warning branch in uninstall"

key-files:
  created: []
  modified:
    - install/user-file.ts
    - install/user-file.js
    - install/uninstall.ts
    - install/uninstall.js
    - install/install.ts
    - install/install.js
    - install/target-rules.test.ts
    - install/agents-record.test.ts
    - install/message-references.test.ts
    - install/README.md

key-decisions:
  - "D-13 stays: the default target is still the git top level. A marker in a folder between the current folder and the top level gives a warning (install, both uninstall cases with a marker at the top) or a counted verify (uninstall over a top level that holds no marker); the review's option of making the nearest marker folder the default was not taken"
  - "The check runs only when the target came from the walk-up; a target named with --target, TARGET or a typed prompt answer is not checked"
  - "install's printed commands carry no agent flag: an install with none into a folder holding a marker uses the agents that marker records, and an uninstall with none removes every agent. uninstall's printed command carries the agents named on its own command line (REMOVE), as rerunCommand does"
  - "The remedy text says 'remove that install', not 'remove it', so the D-37 removal census reads its object as the install, not the marker"

patterns-established:
  - "Warn, never move the target: a second install the run cannot see is named with the commands that act on it"

requirements-completed: [INST-04, INST-02, INST-05]

coverage:
  - id: D1
    description: "uninstall from repo/sub with no target, an older install at repo/sub and no marker at repo: one verify line naming repo/sub's marker and the uninstall command for repo/sub, the INCOMPLETE banner, exit 3, repo/sub unchanged; the same under DRY_RUN"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#from repo/sub with no target: a verify line names repo/sub and its uninstall command, INCOMPLETE, exit 3, repo/sub untouched"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#from repo/sub with no target under DRY_RUN: a verify line names repo/sub and its uninstall command, INCOMPLETE, exit 3, repo/sub untouched"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#uninstall --claude from repo/sub: the printed command carries --claude"
        status: pass
    human_judgment: false
  - id: D2
    description: "the uninstall command that verify line prints, run as printed, removes the install in repo/sub and exits 0"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#the uninstall command that verify line prints, run as printed, removes the install in repo/sub and exits 0"
        status: pass
    human_judgment: false
  - id: D3
    description: "install, --migrate, --check and --prune-old-kit from repo/sub print one stderr warning naming repo/sub with its install and uninstall commands; the target stays repo, repo/sub is unchanged, --update prints none; the printed install command runs as printed with its target at repo/sub"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#install --claude --yes from repo/sub: target repo, one stderr warning naming repo/sub with its install and uninstall commands"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#install --claude --yes from repo/sub under DRY_RUN: target repo, one stderr warning naming repo/sub with its install and uninstall commands"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#the install command that warning prints, run as printed, exits 0 with its target at repo/sub"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#install.js --check from repo/sub: the same warning on stderr"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#install.js --prune-old-kit from repo/sub: the same warning on stderr"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#install.js --migrate from repo/sub: the same warning on stderr"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#install.js --update from repo/sub: no warning"
        status: pass
    human_judgment: false
  - id: D4
    description: "markers at both repo and repo/sub: uninstall from repo/sub removes the install at repo, keeps repo/sub's marker, exits 0, warns on stderr with repo/sub's uninstall command and prints no verify line about it"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#markers at both repo and repo/sub: uninstall from repo/sub removes the install at repo, warns about repo/sub, exit 0"
        status: pass
    human_judgment: false
  - id: D5
    description: "no warning and no verify line for a named target or when no folder below the top level holds a marker; markerFoldersBelowTop's contract"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#control: uninstall --target <repo> from repo/sub (a named target) prints no verify line about repo/sub"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#control: install --claude --yes --target <repo> from repo/sub (a named target) prints no warning"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#control: no marker in any folder below the top level, so no warning (the D-13 tracer case)"
        status: pass
      - kind: unit
        ref: "install/target-rules.test.ts#markerFoldersBelowTop: the folders from the start up to, not including, the top level that hold the entry, nearest first"
        status: pass
    human_judgment: false
  - id: D6
    description: "under npx, the warning's commands are the npx grugops@<version> form"
    requirement: INST-05
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#under npx, the warning's commands are the npx grugops@<version> form"
        status: pass
    human_judgment: false
  - id: D7
    description: "install/README.md documents the warning in Choosing the target, uninstall's exit 3 in exit-code row 3, and points the Undo section at it"
    requirement: INST-02
    verification:
      - kind: other
        ref: "npm run check:public-docs && npm run check:banned-claims && npm run check:story-docs"
        status: pass
      - kind: unit
        ref: "scripts/install-docs.test.ts"
        status: pass
    human_judgment: true
    rationale: "Whether the README paragraphs read clearly in the file's plain voice is an editorial judgment; the gates only prove they are well-formed and their claims are allowed"

duration: 26min
completed: 2026-11-29
status: complete
---

# Phase 46 Plan 12: An install in a subfolder is named, never silently missed (WR-02) Summary

**Run from a subfolder that holds an install an earlier grugops version wrote, uninstall no longer prints `uninstall complete`. It prints a counted `verify` line with the uninstall command for that folder and exits 3. install, `--migrate`, `--check` and `--prune-old-kit` warn on stderr with the commands that update or remove that install. The default target is still the git top level (D-13).**

## Performance

- **Duration:** 26 min
- **Started:** 2026-11-29T19:31:32Z
- **Completed:** 2026-11-29T19:57:41Z
- **Tasks:** 3
- **Files modified:** 10

## Accomplishments

- Review warning WR-02 (gap G-46-6) is closed. From `repo/sub` with an older install there and no marker at `repo`, uninstall used to print `== uninstall complete ==` and exit 0 having removed nothing. It now prints:
  `verify  <repo>/sub/.grugops/install.json records a grugops install in a folder inside the target <repo>, and the target holds no install marker, so this run did not touch that install. To remove that install, run \`GRUGOPS_HOME=… GRUGOPS_SRC=… node …/uninstall.js --target <repo>/sub\`.`
  then `== uninstall INCOMPLETE — 1 item(s) need verification ==` and exit 3. The printed command, run as printed, removes that install and exits 0.
- When the top level holds its own marker, uninstall acts on it as before and writes one `warning:` line on stderr about the other install, with its uninstall command. The exit code is unchanged.
- install, `--migrate`, `--check` and `--prune-old-kit` write one stderr `warning:` line per such folder, with the install command (no agent flag, so it uses the agents that marker records) and the uninstall command. The target stays the top level. `--update` prints none.
- Under npx, every printed command is the `npx grugops@<v>` form, because they all come from host-tools.ts agentCommand.
- A target named with `--target` or `TARGET` is never checked.

## Task Commits

1. **Task 1 (tracer): the walk helper and the uninstall verify.** RED `684d85e1` (test), GREEN `de5ee851` (feat)
2. **Task 2: the install warning and the uninstall warning when both folders hold a marker.** RED `53c9d296` (test), GREEN `802c1bf2` (feat), deviation fix `14eff3fd` (fix)
3. **Task 3: install/README.md.** `dec49951` (docs)

Tracer gate (interactive, `end-of-phase`, automated-only verify): after GREEN, Task 1's verify was re-run and passed (target-rules, agents-record and message-references: 282 passed). The tracer passed end to end, so the expansion tasks went ahead.

## TDD transcripts

### Task 1 RED (against the unchanged build: `npm run build && npx vitest run install/target-rules.test.ts -t "WR-02"`)

```
× from repo/sub with no target: …                         == uninstall complete ==  : expected +0 to be 3
× from repo/sub with no target under DRY_RUN: …           == uninstall complete (DRY_RUN — nothing changed) ==  : expected +0 to be 3
× the uninstall command that verify line prints, …        == uninstall complete ==  : expected +0 to be 3
× uninstall --claude from repo/sub: …                     == uninstall complete — no agent removed (none of the named agents is installed here); still installed: none ==  : expected +0 to be 3
✓ control: uninstall --target <repo> from repo/sub (a named target) prints no verify line about repo/sub
× markerFoldersBelowTop: …                                TypeError: markerFoldersBelowTop is not a function
Tests  5 failed | 1 passed | 33 skipped (39)
```

Semantic assessment: each uninstall case ran and failed on its first planned assertion, the exit code. The old uninstall printed `uninstall complete` and exited 0 over the install it never looked at, which is the defect WR-02 names. The helper case is red because the export did not exist yet. Vitest's transform turns the named import into a property access, so only that `it` failed, as the plan asks. The named-target control passed. There were no fixture or load faults.

### Task 1 GREEN

`npm run build && npx vitest run install/target-rules.test.ts install/agents-record.test.ts install/message-references.test.ts`: 3 files, 282 passed. This includes the run of the printed remedy (`runPrintedCommand` on the verify line: exit 0, `repo/sub/.grugops/install.json` gone, the conflicting TARGET folder left empty). `npm run typecheck` exit 0.

### Task 2 RED (against the Task 1 build)

```
× install --claude --yes from repo/sub under DRY_RUN: …   expected +0 to be 1   (warning count)
× install --claude --yes from repo/sub: …                 expected +0 to be 1
× the install command that warning prints, …              expected +0 to be 1
× install.js --check from repo/sub: …                     == grugops doctor (--check) == … expected +0 to be 1
× install.js --prune-old-kit from repo/sub: …             == grugops prune (--prune-old-kit) == … expected +0 to be 1
× install.js --migrate --claude --yes from repo/sub: …    expected +0 to be 1
✓ install.js --update from repo/sub: no warning
× markers at both repo and repo/sub: …                    expected +0 to be 1   (warning count; exit 0 and the removals already held)
✓ control: install --claude --yes --target <repo> from repo/sub (a named target) prints no warning
✓ control: no marker in any folder below the top level, so no warning (the D-13 tracer case)
× under npx, the warning's commands are the npx grugops@<version> form   expected +0 to be 1
Tests  8 failed | 3 passed | 39 skipped (50)
```

Semantic assessment: every failure is the planned warning-count assertion, reached after the exit code and the banner's `target:` (repo) assertions passed. The old build installed at the top level without a word. The three controls passed before and after, as they should.

### Task 2 GREEN

`npm run build && npx vitest run install/target-rules.test.ts install/message-references.test.ts install/agents-record.test.ts install/npx-mode.test.ts`: 4 files, 307 passed. The printed install command, run as printed, exited 0 and its banner's `target:` named `repo/sub`.

## Census rows classified

All counts were measured by the censuses, not hand-tuned:

| Census | Change |
|---|---|
| agents-record.test.ts CONTEXT_CALLS | uninstall.ts agentCommand 5 -> 6; install.ts 17 -> 19 |
| message-references.test.ts COMMAND_TABLE | 3 new `builder argument` rows (uninstall.ts `uninstall.js`; install.ts `install.js` and `uninstall.js`); module counts uninstall.ts 9 -> 10, install.ts 47 -> 49; class `builder argument` 31 -> 34 |
| agents-record.test.ts REMOVAL_EXEMPT (D-37) | rows 103 -> 105, hits 150 -> 153 (uninstall.ts `remove that install, run \`${removeThere}\`` x2; install.ts `remove that install, run \`${agentCommand` x1) |
| agents-record.test.ts uninstall re-run census | unchanged (0): the new text has no re-run fragment |
| commandHelpers pin | unchanged (six): no new helper function; the commands are agentCommand calls inline |

## Files Created/Modified

- `install/user-file.ts` / `.js`: `markerFoldersBelowTop(start, rel)`, with a header comment on WR-02 and on why the default target stays as it is (D-13).
- `install/uninstall.ts` / `.js`: `WALK_UP_TOP` and `TARGET_FROM_WALK_UP`, with TARGET derived from them; after COMMAND_CONTEXT, a block that records a counted verify over an absent marker and writes a stderr warning otherwise.
- `install/install.ts` / `.js`: imports markerFoldersBelowTop; after COMMAND_CONTEXT, when `!UPDATE && TARGET_FROM_WALK_UP`, one stderr warning per folder.
- `install/target-rules.test.ts`: two WR-02 describe blocks, 17 cases.
- `install/agents-record.test.ts`, `install/message-references.test.ts`: census rows and pins (above).
- `install/README.md`: "Choosing the target" paragraph, exit-code row `3`, and an "Undo" paragraph. `grep -c "install marker"` 9 -> 12.

## Decisions Made

See key-decisions. No planning ID appears in the printed text. No message uses "above"/"below" or re-run wording, so no REFERENCE_TABLE or RERUN_TABLE row was needed.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The WR-02 mode cases spread a loop variable into spawnBin, which broke the agent-flag census**
- **Found during:** Task 3 (full `install/` suite)
- **Issue:** `install/agent-flag-census.test.ts` reads each install.js spawn's argument literals. `[...args]` hid the mode flag, so `install/target-rules.test.ts:627` counted as a spawn that names no agent.
- **Fix:** The arguments are written as literal arrays at the spawn site (a ternary per mode). No census exemption was added.
- **Files modified:** install/target-rules.test.ts
- **Verification:** agent-flag-census + target-rules: 65 passed; typecheck exit 0
- **Committed in:** `14eff3fd`

**2. [Rule 1 - Bug, own test] The npx case's "no script word" check matched `.grugops/install.json`**
- **Found during:** Task 2 GREEN
- **Issue:** `not.toContain("/install.js")` matched the marker path the warning names.
- **Fix:** Replaced with `not.toMatch(/\/(un)?install\.js\b/)`.
- **Committed in:** `802c1bf2`

**3. [Plan detail] The printed install remedy was run for real, not under DRY_RUN**
- The plan says to run it "under DRY_RUN with the same hermetic env". The shared harness `runPrintedCommand` removes DRY_RUN by design (a printed command alone decides the run), so the command ran for real into `repo/sub`. That is stronger evidence: it exited 0, and its banner's `target:` named `repo/sub`. The plan's DRY_RUN wording was likewise satisfied by the warning cases themselves, which ran under DRY_RUN.

**4. [Wording] "remove that install" instead of "remove it"**
- With the pronoun, the D-37 removal census reads the object from the sentence's subject. The explicit object avoids any reading that offers removing the marker.

---

**Total deviations:** 2 auto-fixed (Rule 1), plus 2 notes.
**Impact on plan:** None on scope.

## Issues Encountered

- Full `npx vitest run install/` (run after Task 2's commit, 834 s): **Test Files 2 failed | 50 passed (52); Tests 2 failed | 3335 passed | 1 skipped (3338)**. The two failures:
  - `installer-fs-census` `every node:fs export whose name may mark a content read is classified…` (`openAsBlobSync`): baseline, listed in 46-09-SUMMARY.md, not caused by this plan.
  - `agent-flag-census` `every spawn site names its agents…`: caused by this plan and fixed in `14eff3fd` (deviation 1). Re-run green.
  No EDQUOT appeared.
- Doc gates (`check:public-docs`, `check:banned-claims`, `check:story-docs`) exit 0. `scripts/install-docs.test.ts`: 34 passed. `npm run typecheck` exit 0. `npm run freshness` exit 0 (102 committed .js fresh). message-references was re-run after the README edit: 28 passed.

## Known Stubs

None.

## Threat Flags

None. T-46-36 is mitigated: a counted verify, the INCOMPLETE banner and exit 3; the test asserts that `== uninstall complete` is absent and runs the printed remedy. T-46-37: the helper uses lstat only and opens nothing. T-46-SC: no package was installed and `package.json` is untouched.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- WR-02 is closed. Ready for 46-13.

## Self-Check: PASSED

- FOUND: install/user-file.ts, install/uninstall.ts, install/install.ts, install/target-rules.test.ts, install/README.md
- FOUND commits: 684d85e1, de5ee851, 53c9d296, 802c1bf2, dec49951, 14eff3fd
- Acceptance greps: `export function markerFoldersBelowTop` in user-file.ts 1; `markerFoldersBelowTop` in uninstall.js 3, install.js 3; `install marker` in README.md 9 -> 12

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-11-29*
