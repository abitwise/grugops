---
phase: 46-one-command-install-and-install-migrate-docs
plan: 02
subsystem: installer
tags: [target-resolution, git-top-level, refusal, home-directory, uninstall, walk-up]

requires: []
provides:
  - "install/user-file.ts findRepoTop(start): the one repository detector both binaries use, a walk-up giving git's answer, with no GIT_DIR read and no git spawned"
  - "install.ts: default target = TARGET, else the git top level of the current folder, else the current folder (D-13)"
  - "install.ts: install and --migrate refuse a target outside every work tree, exit 1, before any write, DRY_RUN included (D-14)"
  - "install.ts and uninstall.ts: every mode but --update refuses the home directory as its target, exit 1, before the marker read (D-15)"
  - "uninstall.ts: no-target default = git top level of the current folder, else the current folder (D-15)"
  - "installer-paths.test-support.ts makeRepoMarker(dir) and makeRepoDir(prefix), the fixture helpers plan 46-03 uses"
  - "install/target-rules.test.ts: 20 cases including the eight-row git-equivalence table"
affects: [46-03 fixture sweep, 46-04 npx launcher, 46-05 npx mode, 46-08 install docs]

actuals:
  tokens: 17400
  tasks: 3
  commits: 4
plan_head_before: 375f3fcb03434761bb2897f700480dc21a73d2df
plan_head_after: 6b259752190d2436271e3941a1c07a5eebf9eb40

tech-stack:
  added: []
  patterns:
    - "Repository detection by a filesystem walk-up (a `.git` directory with HEAD, objects and refs, or a `.git` file starting `gitdir: `), proven equal to `git rev-parse --show-toplevel` by a test that runs real git"
    - "Each refusal is an inline process.stderr.write plus process.exit(1) at its own site, with nothing on stdout, like the self-checkout guard"

key-files:
  created:
    - install/target-rules.test.ts
  modified:
    - install/user-file.ts
    - install/user-file.js
    - install/install.ts
    - install/install.js
    - install/uninstall.ts
    - install/uninstall.js
    - install/installer-paths.test-support.ts
    - install/install.test.ts
    - install/mode-census.test.ts
    - install/path-spelling-census.test.ts

key-decisions:
  - "Task 1 decision checkpoint: option-a, chosen by Olger on 2026-11-28 (typed name at the end of the reply). Walk-up with git's answer, any folder inside a work tree is a valid named target, --update is not refused from the home folder"
  - "The D-14 refusal sits after the --check, --update and --prune-old-kit branches and before the self-checkout guard, so only install and --migrate reach it; neither DRY_RUN nor --allow-self exempts it"
  - "The D-15 home refusal in install.ts runs right after TARGET is resolved, before DOCTOR_MARKER_READ, skipped only under --update; TARGET and homedir() are compared by realPathThroughExisting, falling back to canonicalPathSpelling"
  - "TARGET_FROM_WALK_UP is cleared when the user types an answer at the prompt, so the walk-up wording appears only when the walk-up chose the home folder"

patterns-established:
  - "A test that installs into a scratch folder marks it first with makeRepoMarker (no git binary needed)"

requirements-completed: []
requirements-advanced: [INST-04]  # partial: plan 46-03 also owns INST-04 (the fixture sweep that closes the red window), so INST-04 is not marked complete in REQUIREMENTS.md

coverage:
  - id: D1
    description: "From a subfolder of a repository, install with no target lands at the top level"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#tracer: from a subfolder, an install with no --target and no TARGET lands at the top level"
        status: pass
    human_judgment: false
  - id: D2
    description: "Install and --migrate refuse a folder outside every work tree, with and without DRY_RUN; GIT_DIR and a FIFO .git do not change the answer; --check is not refused"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#D-14: install and --migrate refuse a folder outside every work tree, before any write (plan 46-02)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The home directory is refused by install, --migrate, --check, --prune-old-kit and uninstall; the dotfiles case names the walk-up; --update from ~ still works"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#D-15: install, --migrate, --check, --prune-old-kit and uninstall refuse the home directory (plan 46-02)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Uninstall with no target acts on the git top level, or the current folder once .git is gone"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#D-15: uninstall with no target acts on the git top level, or on the current folder outside a work tree (plan 46-02)"
        status: pass
    human_judgment: false
  - id: D5
    description: "findRepoTop agrees with git rev-parse --show-toplevel on eight rows"
    requirement: INST-04
    verification:
      - kind: unit
        ref: "install/target-rules.test.ts#eight rows: plain, subfolder, linked worktree, submodule, nested, inside .git, bare, plain folder"
        status: pass
    human_judgment: false

duration: 12min
completed: 2026-11-28
status: complete
---

# Phase 46 Plan 02: Target Rules Summary

**The installer now installs at the git top level of the current folder, refuses install and `--migrate` outside every work tree, refuses the home directory in every mode except `--update`, and uninstall finds the same top level. All of it rests on one walk-up detector, `findRepoTop`, which a real-git test shows gives the same answer as `git rev-parse --show-toplevel` on eight rows.**

## Performance

- **Duration:** about 12 min of execution (21:40 to 21:52 UTC), plus the install/ suite run used to list the red window
- **Started:** 2026-11-28T21:40:49Z
- **Completed:** 2026-11-28T21:52:17Z
- **Tasks:** 3 (1 decision checkpoint resolved before dispatch, 1 tracer, 1 TDD)
- **Files modified:** 11 (1 created)

## Accomplishments

- `findRepoTop(start)` in install/user-file.ts walks up from `path.resolve(start)` and keeps the user's spelling. A folder counts as the top level when its `.git` is a directory holding a regular file `HEAD` plus `objects` and `refs` directories, or a regular file whose first line starts with `gitdir: `. That file is read only through readUserFile with a 4096-byte bound. Inside `.git`, in a bare repository and in a plain folder it returns null. It reads no environment variable and spawns nothing.
- install.ts resolveTarget's default is now `TARGET`, else `findRepoTop(cwd)`, else `cwd`. The prompt text and the `--yes`/non-TTY path are unchanged, so the prompt shows the top level as its default.
- D-14 refusal: `refusing: <TARGET> is not inside a git repository. Run \`git init\` there first, then run the install again.` It exits 1, prints nothing on stdout and writes nothing, under DRY_RUN and `--allow-self` too.
- D-15 home refusal in install.ts, for every mode except `--update`. It has two wordings: one for a target the user named, and one for a home folder that the walk-up found (`the git top level found from <cwd> is your home directory (<home>)`).
- uninstall.ts: the default target is `findRepoTop(cwd) ?? cwd`, plus its own home refusal before the banner. Uninstall has no not-a-repository refusal.
- install.test.ts exit-site pin: 12 to 14 code lines and 13 to 15 raw, each step with a dated plan 46-02 line.
- makeRepoMarker and makeRepoDir test helpers. install/target-rules.test.ts: 20/20 pass.

## Task Commits

1. **Task 1: decision checkpoint (the repository detector).** Resolved before dispatch as **option-a** by **Olger** on 2026-11-28. Reply, verbatim: "option-a, Olger". No code and no commit.
2. **Task 2 (tracer): top-level default and the not-a-repository refusal:** `1c940b51` (feat). After the commit, the tracer gate re-ran `<verify>` and it passed (target-rules 11/11, exit-site pin, typecheck, freshness).
3. **Task 3 (TDD): home refusal and the uninstall default**
   - RED: `7ccd535d` (test)
   - GREEN: `3faf2391` (feat)
   - REFACTOR: none needed

`commits: 4` is the measured `git rev-list --count` from plan_head_before. It includes `6b259752` ("docs: review backlog — promoted 999.15 to phase 47.1"). That commit is not from this plan: it landed on main during execution (ROADMAP.md and two .gitkeep files). This plan made three commits.

## TDD Gate Compliance (Task 3)

- **RED:** seven cases failed: the five `--target <home>` rows, the dotfiles case and the uninstall-from-subfolder case. The former-repository uninstall case and the `--update`-from-home case already passed, which is expected because they hold behavior that already existed. Evidence was taken with `npx vitest run install/target-rules.test.ts -t "D-15" --reporter=junit`. The first TAP attempt came back `INVALID_RED (invalid_record)` because vitest's TAP writer does not indent multi-line assertion messages (the installer's stdout), so the run was repeated with the JUnit reporter. `gsd-tools check tdd-red-evidence` then returned `RED_EVIDENCE_OK (target_test_failed)` for target "install --target <home>: exit 1, …".
- **Semantic assessment:** the target test ran and failed on its first assertion for the planned reason: the status was 0, not 1, because install wrote into the scratch home with no refusal (its stdout shows the full install banner). There was no setup, import or collection fault.
- **GREEN:** after the change, 20/20 pass.

## Files Created/Modified

- `install/user-file.ts` / `.js`: isGitEntry and findRepoTop, with a doc comment naming D-13 and the walk-up reasons
- `install/install.ts` / `.js`: defaultTarget, TARGET_FROM_WALK_UP, the D-15 home refusal and the D-14 not-a-repository refusal
- `install/uninstall.ts` / `.js`: top-level default target and the D-15 home refusal
- `install/installer-paths.test-support.ts`: makeRepoMarker, makeRepoDir
- `install/target-rules.test.ts`: new, 20 cases
- `install/install.test.ts`: exit-site pin 14 / 15
- `install/mode-census.test.ts`, `install/path-spelling-census.test.ts`: scanned test-file count 49 to 50

## Decisions Made

See key-decisions in the frontmatter. The Task 1 answer is option-a, chosen by Olger.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Census file counts moved for the new test file**
- **Found during:** Task 2
- **Issue:** install/mode-census.test.ts (INSTALL_TEST_FILE_COUNT) and install/path-spelling-census.test.ts (TEST_SCANNED_FILE_COUNT) pin the number of installer test files, so adding target-rules.test.ts turned both red. Neither file was in the plan's file list.
- **Fix:** both counts went from 49 to 50, each with a dated line. The number was re-derived by listing install/, the way plan 46-01 did it.
- **Commit:** `1c940b51`

**2. [Rule 3 - Blocking] TARGET_FROM_WALK_UP moved from Task 2 to Task 3**
- **Found during:** Task 2
- **Issue:** `tsc` (noUnusedLocals) refuses a variable that is written but never read. In Task 2 nothing reads the flag yet; Task 3's home refusal is its only reader.
- **Fix:** Task 2 kept the one-expression default. Task 3 added `defaultTarget()` and the flag together with its reader. The flag is also cleared when the user types an answer at either prompt.
- **Commit:** `3faf2391`

**3. [Rule 3 - Blocking] Agent-flag census and the spread-args home row**
- **Found during:** Task 3
- **Issue:** install/agent-flag-census.test.ts could not see an agent flag in `spawnBin(INSTALL_JS, [...args, "--target", home])`.
- **Fix:** that row's arguments go through `withAgentFlags`. It adds nothing to the rows that already name `--claude` or a mode flag.
- **Commit:** `3faf2391`

**4. [Coverage addition] Two cases the plan did not list**
- A named target in a monorepo package folder is accepted (option-a).
- `--check` on a plain folder is not refused (D-15).

## Red Window (input to plan 46-03)

Measured by running `npx vitest run install/` after Task 3: 2285 tests, 1024 failed, 1260 passed, across 30 failing files. 422 failures carry the refusal sentence "is not inside a git repository" in their message. Most of the rest are the same refusal seen from further away: an exit-1 assertion that does not print stderr, a marker that was never written (ENOENT), or "wrote nothing". No failure carries the home-refusal sentence.

Files that now fail with the refusal (29):
install/agents-record.test.ts, install/closing-claims.test.ts, install/host-tools.test.ts, install/install.test.ts, install/installer-cross-version.test.ts, install/installer-dry-run.test.ts, install/installer-kit-home.test.ts, install/installer-marker-retention.test.ts, install/installer-never-installed.test.ts, install/installer-prune.test.ts, install/installer-special-files.test.ts, install/installer-user-edit.test.ts, install/installer-write-set.test.ts, install/ledger-provenance.test.ts, install/ledger.test.ts, install/marker-binding.test.ts, install/message-references.test.ts, install/migrate-v3-context.test.ts, install/migrate-v3-dryrun.test.ts, install/migrate-v3-hazards.test.ts, install/migrate-v3-rollback.test.ts, install/migrate-v3-states.test.ts, install/migrate-v3.test.ts, install/opencode-permission.test.ts, install/pre-v3-layout.test.ts, install/record-truth.test.ts, install/sentinel-block-record.test.ts, install/settings-json-provenance.test.ts, install/uninstall-removal.test.ts

The 30th file, install/installer-fs-census.test.ts, has one failure that was there before this plan: `UNCLASSIFIED node:fs export openAsBlobSync` on Node 26.12.1, already in deferred-items.md. The scripts/ tests were not run here. Any of them that spawn the installer into a plain folder are `UNKNOWN - verify` for 46-03's full-suite comparison.

## Issues Encountered

- vitest's TAP reporter writes multi-line assertion messages unindented, and the RED-evidence classifier rejects that as malformed TAP. The JUnit reporter worked.

## Known Stubs

None.

## Threat Flags

None. The new surface (reading `.git` entries in the target and its parents) is T-46-05/T-46-06 in the plan's threat model, mitigated as planned: reads are bounded, no FIFO is opened, and no GIT_DIR is read.

## Next Phase Readiness

- Plan 46-03 can mark each scratch root with `makeRepoMarker` and close the red window listed above.
- Flagged assumption (plan, unresolved): on Windows, a symlinked ancestor is walked in the spelling the user typed. This is `UNKNOWN - verify` and out of scope with CAP-02.

## Self-Check: PASSED

- FOUND: install/user-file.ts, install/install.ts, install/uninstall.ts, install/installer-paths.test-support.ts, install/target-rules.test.ts
- FOUND commits: 1c940b51, 7ccd535d, 3faf2391 (each an ancestor of HEAD)
