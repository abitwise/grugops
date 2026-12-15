---
phase: 46-one-command-install-and-install-migrate-docs
plan: 11
subsystem: installer
tags: [install, uninstall, target-resolution, npx, wr-01, gap-closure]

requires:
  - phase: 46 (plan 46-02)
    provides: D-13 top-level default target, D-14 not-a-repository refusal, D-15 home refusal, findRepoTop
  - phase: 46 (plan 46-05)
    provides: NPX_VERSION (GRUGOPS_NPX_VERSION launcher marker, D-09)
provides:
  - existing-folder refusal in install.ts (install, --migrate) right before the D-14 check
  - existing-folder refusal in uninstall.ts after the D-15 home refusal
  - stderr note under npx when the target came from the TARGET environment variable (both binaries)
  - findRepoTop returns null for a start path that is not an existing folder
  - install/README.md documents the rule and the exit-1 refusal
affects: [46-12, 46-13, 46-14, install docs, gap G-46-6]

actuals:
  tokens: 11243
  tasks: 3
  commits: 6
plan_head_before: 88ecfe2581ee1230bcc2b242282a85aba3a27409
plan_head_after: 4faf6602a0301c13e26cbd5754ae7a1689f55fa6

tech-stack:
  added: []
  patterns:
    - "a TARGET_FROM_ENV flag records where the target came from, so a refusal or note can name the environment as the source"
    - "an environment variable is read once and bound to a constant, which keeps the ENV_READ_TABLE census count unchanged"

key-files:
  created: []
  modified:
    - install/install.ts
    - install/install.js
    - install/uninstall.ts
    - install/uninstall.js
    - install/user-file.ts
    - install/user-file.js
    - install/target-rules.test.ts
    - install/install.test.ts
    - install/README.md

key-decisions:
  - "A target that is not an existing directory (statSync follows links; any error or a non-directory counts) is refused with exit 1 before D-14 in install and --migrate, and after the D-15 home refusal in uninstall. DRY_RUN and --allow-self do not exempt it"
  - "The npx note is printed only when NPX_VERSION is set and TARGET came from the environment. A checkout run never prints it, because every installer test passes TARGET through the environment"
  - "uninstall reads process.env.TARGET once (ENV_TARGET), because the agents-record ENV_READ_TABLE census pins one read"

patterns-established:
  - "Refuse by name, never create: a target the user did not mean is refused with its source named (flag or environment)"

requirements-completed: [INST-04, INST-02]

coverage:
  - id: D1
    description: "install and --migrate refuse a target that is not an existing folder (from TARGET or --target, missing or a regular file), with or without DRY_RUN, exit 1, nothing on stdout, nothing created; an existing subfolder is still accepted"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#WR-01: install and --migrate refuse a target that is not an existing folder (plan 46-11)"
        status: pass
    human_judgment: false
  - id: D2
    description: "uninstall refuses a target that is not an existing folder, with the environment clause when TARGET supplied it, and never prints uninstall complete"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#uninstall --target naming a missing folder: exit 1, named, no environment clause, nothing on stdout"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#uninstall with a stray TARGET naming a missing folder: exit 1, the environment clause"
        status: pass
    human_judgment: false
  - id: D3
    description: "under npx, a run whose target came from TARGET prints one stderr note naming it (install and uninstall); npx with --target and a checkout run print none"
    requirement: INST-02
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#install under npx with TARGET naming an existing repository: one stderr note naming it, exit 0"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#install under npx given --target, TARGET unset: no note"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#a checkout run with TARGET set: no note"
        status: pass
      - kind: integration
        ref: "install/target-rules.test.ts#uninstall under npx with TARGET naming an existing repository: the note"
        status: pass
    human_judgment: false
  - id: D4
    description: "findRepoTop returns null for a missing path or a regular file inside a repository, and still finds the repository from an existing subfolder"
    requirement: INST-04
    verification:
      - kind: unit
        ref: "install/target-rules.test.ts#findRepoTop: a missing path or a regular file inside a repository gives null; an existing subfolder gives the repository"
        status: pass
      - kind: unit
        ref: "install/target-rules.test.ts#findRepoTop agrees with git rev-parse --show-toplevel (D-13, plan 46-02 decision option-a)"
        status: pass
    human_judgment: false
  - id: D5
    description: "install/README.md states that a named target must be an existing folder and that npx reports a TARGET it used; exit-code row 1 quotes the refusal"
    requirement: INST-04
    verification:
      - kind: other
        ref: "npm run check:public-docs && npm run check:banned-claims && npm run check:story-docs"
        status: pass
      - kind: unit
        ref: "scripts/install-docs.test.ts"
        status: pass
    human_judgment: true
    rationale: "Whether the README paragraph reads clearly in the file's plain voice is an editorial judgment; the gates only prove it is well-formed and its claims are allowed"

duration: 29min
completed: 2026-11-29
status: complete
---

# Phase 46 Plan 11: A missing install target is refused, never created (WR-01) Summary

**install, `--migrate` and uninstall now refuse a `--target` or `TARGET` that is not an existing folder by name with exit 1, and say when the value came from the TARGET environment variable. Under npx, a run whose target came from `TARGET` says so on stderr. findRepoTop no longer walks up through folders that do not exist.**

## Performance

- **Duration:** 29 min
- **Started:** 2026-11-29T19:00:58Z
- **Completed:** 2026-11-29T19:29:31Z
- **Tasks:** 3
- **Files modified:** 9

## Accomplishments

- Review WR-01 (gap G-46-6) is closed. A stray `TARGET=x86_64-unknown-linux-gnu`, run from inside a repository, used to create `<repo>/x86_64-unknown-linux-gnu` and the kit home, and exited 3 with 22 `verify` lines. It now exits 1 before any write with:
  `refusing: <repo>/x86_64-unknown-linux-gnu is not an existing folder (it came from the TARGET environment variable). grugops does not create the target folder; create it, or pass --target <repo>.`
- uninstall gets the same refusal (`… is not an existing folder, so there is nothing to uninstall there. Pass --target <repo>.`). D-15's exemption from the not-a-repository refusal is unchanged.
- Under npx, both binaries print one stderr note: `note: the target <T> comes from the TARGET environment variable, not from the git top level of the current folder; unset TARGET, or pass --target, to choose the folder.`
- findRepoTop returns null for a start path that is not an existing folder, as git does.
- D-13's default (git top level of the current folder) is unchanged, and no mode creates a missing target folder.

## Task Commits

1. **Task 1 (tracer): a missing install target is refused, install path only.** RED `f9b914fe` (test), GREEN `e86ec035` (feat)
2. **Task 2: refusal in uninstall, the npx note in both binaries, findRepoTop's contract.** RED `92a2b61e` (test), GREEN `7a2b5202` (feat), deviation fix `bd20c196` (fix)
3. **Task 3: install/README.md documents the rule.** `4faf6602` (docs)

Tracer gate (interactive, `end-of-phase`, automated-only verify): Task 1's verify was re-run after GREEN and passed (26/26 in target-rules, exit-sites test green). Tracer verified end-to-end, so expansion went ahead.

## TDD transcripts

### Task 1 RED (against the unchanged build, `npm run build && npx vitest run install/target-rules.test.ts`)

```
× a stray TARGET naming a missing folder inside a repository: exit 1, named, nothing created
× a stray TARGET naming a missing folder inside a repository under DRY_RUN: exit 1, named, nothing created
× --target naming a missing folder inside a repository: exit 1, named, no environment clause, nothing created
× --migrate --target naming a missing folder is refused the same way
× --target naming an existing regular file is refused
AssertionError: == grugops install == : expected 3 to be 1   (each of the five)
Tests  5 failed | 21 passed (26)
```

Semantic assessment: each of the five target tests ran and failed on its first planned assertion, the exit code, for the intended reason. The old installer went ahead into the missing folder and exited 3, not 1. The plan predicted exit 0. A manual reproduction showed the real path: the run printed `target: <repo>/x86_64-unknown-linux-gnu`, created that folder and the kit home, and then exited `install INCOMPLETE — 22 item(s) need verification` because the new folder's real path could not be placed. There were no load, syntax or fixture faults, and the control case (an existing subfolder) passed.

### Task 1 GREEN

```
Test Files  1 passed (1)
Tests  26 passed (26)
npx vitest run install/install.test.ts -t "exit sites"  ->  Tests  1 passed | 485 skipped
```

### Task 2 RED (against the Task 1 build)

```
× uninstall --target naming a missing folder: exit 1, named, no environment clause, nothing on stdout   (expected +0 to be 1)
× uninstall with a stray TARGET naming a missing folder: exit 1, the environment clause                 (expected +0 to be 1)
× install under npx with TARGET naming an existing repository: one stderr note naming it, exit 0       (expected undefined to be defined)
× uninstall under npx with TARGET naming an existing repository: the note                              (expected undefined to be defined)
× findRepoTop: a missing path or a regular file inside a repository gives null; ...                    (expected 'missing: /tmp/grugops-target-rules-…' to be 'missing: null')
Tests  5 failed | 28 passed (33)
```

Semantic assessment: each failure is the planned assertion. Old uninstall exited 0 over a missing folder, no note line existed, and the old walk-up returned the repository for a missing path. The two "no note" controls passed, as they should before and after.

### Task 2 GREEN

`npm run build && npx vitest run install/target-rules.test.ts install/npx-mode.test.ts install/installer-fs-census.test.ts install/message-references.test.ts`: 102 passed, 1 failed. The one failure is the known baseline case `every node:fs export whose name may mark a content read is classified…` (`openAsBlobSync`, listed in 46-09-SUMMARY.md). It is not caused by this plan.

## Files Created/Modified

- `install/install.ts` / `.js`: `TARGET_FROM_ENV` (set in `defaultTarget()`, cleared by a typed answer at either prompt); the existing-folder refusal immediately before the D-14 block; the npx note inside the `!UPDATE` home-refusal scope.
- `install/uninstall.ts` / `.js`: `statSync` import; `ENV_TARGET`, read once, and `TARGET_FROM_ENV`; the existing-folder refusal and the npx note after the D-15 home refusal, before the run banner.
- `install/user-file.ts` / `.js`: findRepoTop returns null when `resolve(start)` is not an existing directory. The header comment explains why.
- `install/target-rules.test.ts`: the WR-01 describe block, 12 cases.
- `install/install.test.ts`: exit-site census re-pinned to 16 → 17 filtered and 17 → 18 raw, with a note naming plan 46-11.
- `install/README.md`: a "Choosing the target" paragraph, and exit-code row `1` quotes the refusal.

## Decisions Made

- The refusal text contains no planning IDs, as message-references.test.ts requires. It names the folder, the environment source when there is one, and a remedy.
- The npx note goes to stderr only under npx. A checkout run never prints it, because every installer test passes TARGET through the environment.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] uninstall read `process.env.TARGET` twice, which broke the environment-read census**
- **Found during:** Task 3 (full `install/` suite run)
- **Issue:** Task 2's `TARGET_FROM_ENV = !ARG_TARGET && Boolean(process.env.TARGET)` added a second module-level read. `install/agents-record.test.ts` ("the derived reads equal ENV_READ_TABLE both ways, with the counts pinned") failed with `uninstall.ts :: TARGET :: <module>: 2 read(s), pinned 1`.
- **Fix:** The variable is read once into `const ENV_TARGET = process.env.TARGET;`, and both `TARGET` and `TARGET_FROM_ENV` derive from it. The census pin is unchanged, not widened.
- **Files modified:** install/uninstall.ts, install/uninstall.js
- **Verification:** agents-record + target-rules: 248 passed. npx-mode + uninstall-removal: 61 passed. The full `install/` rerun is green apart from the baseline.
- **Committed in:** `bd20c196`

**2. [Plan prediction] The old build exited 3, not 0, in the RED run.** The plan said the new cases would fail "with exit 0 and a created folder". They failed with exit 3 and a created folder (see the RED assessment). The tests assert exit 1, so this changes nothing in them.

**3. [Structure] Task 2's cases sit in the same WR-01 describe block, as the plan says.** No fixture in `install/` relied on a missing target folder, so no pre-existing test was changed.

---

**Total deviations:** 1 auto-fixed (Rule 1), plus 2 notes.
**Impact on plan:** None on scope. The fix keeps an existing census pin true.

## Issues Encountered

- Full `npx vitest run install/` after the fix: **Test Files 1 failed | 51 passed (52); Tests 1 failed | 3319 passed | 1 skipped (3321)**, 684.78 s. The only failure is the baseline `installer-fs-census` `openAsBlobSync` case from 46-09-SUMMARY.md. The other install/ baseline, the readUserFile socket case, passed in this run. No EDQUOT appeared and no scratchpad TMPDIR was needed.
- Doc gates (`check:public-docs`, `check:banned-claims`, `check:story-docs`) exit 0. `scripts/install-docs.test.ts` 34 passed. `npm run typecheck` and `npm run freshness` exit 0 (102 committed .js fresh).

## Known Stubs

None.

## Threat Flags

None. T-46-34 and T-46-35 are mitigated as planned. T-46-SC: no package was installed and `package.json` is untouched.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- G-46-6 is closed. Ready for 46-12.
- WR-02 (an older subfolder install hidden by the top-level default) is separate and not touched here.

## Self-Check: PASSED

- FOUND: install/install.ts, install/uninstall.ts, install/user-file.ts, install/target-rules.test.ts, install/README.md
- FOUND commits: f9b914fe, e86ec035, 92a2b61e, 7a2b5202, bd20c196, 4faf6602
- Acceptance greps: `is not an existing folder` in install.js 1, uninstall.js 1, README.md 1; `TARGET_FROM_ENV` in install.ts 7; `comes from the TARGET environment variable` in install.js 1, uninstall.js 1

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-11-29*
