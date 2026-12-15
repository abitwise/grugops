---
phase: 46-one-command-install-and-install-migrate-docs
plan: 03
subsystem: installer-tests
tags: [fixtures, git-repository, refusal, red-window, D-14]

requires:
  - "46-02: makeRepoMarker / makeRepoDir and the D-14 not-a-repository refusal"
provides:
  - "Every installer test that installs or migrates into a scratch folder runs inside a repository (makeRepoMarker on the scratch root, or a REPO_SCRATCH root that holds every scratch folder)"
  - "The shared write-set makers (writeOneVariant, runRefusalVariant, runKitHomeVariant) mark the root their targets live under"
  - "scripts/coordinator-resolution-precheck makes its own scratch target a repository, so the precheck runs again under D-14"
  - "The full suite is back to its base-commit state, compared by test name"
affects: [46-04 npx launcher, 46-05 npx mode, 46-08 install docs]

actuals:
  tokens: 12400
  tasks: 3
  commits: 4
plan_head_before: 32d32e65c04ee7a5fcc6bccdb6e4476e2ca15dd1
plan_head_after: 2091ccc0647c09b211660709f85eb6a10f2be18d

tech-stack:
  added: []
  patterns:
    - "A test file whose targets are its own mkdtemp folders makes them inside one marked root (REPO_SCRATCH), so no target's own tree holds a .git that a listing or snapshot would see"
    - "A test file with one module-level scratch root wraps it: makeRepoMarker(realpathSync(mkdtempSync(...)))"

key-files:
  created: []
  modified:
    - install/installer-paths.test-support.ts
    - install/install.test.ts
    - install/installer-dry-run.test.ts
    - install/installer-cross-version.test.ts
    - install/agents-record.test.ts
    - install/target-rules.test.ts
    - scripts/coordinator-resolution-precheck.ts
    - scripts/coordinator-resolution-precheck.js
    - scripts/check-foundation-guards.test.ts
    - scripts/context-io.test.ts
    - scripts/generate-role-adapters.test.ts
    - "25 more install/*.test.ts files, scratch-root line and import only (listed below)"

key-decisions:
  - "Rule (a) everywhere it applied: one scratch root per file gets makeRepoMarker. Files whose targets are their own mkdtemp folders (install.test.ts, installer-dry-run.test.ts) make them inside one marked REPO_SCRATCH root instead of marking each target (rule (b), because their assertions list target trees)"
  - "No rule (c) conversion was needed: no swept test had a plain folder as its stated subject; the plain-folder refusal stays proven by install/target-rules.test.ts"
  - "The precheck writes the three-entry repository marker with node:fs instead of running git init, because its hard rule 1 allows exactly two child processes"

requirements-completed: []
requirements-advanced: [INST-04]  # the red window is closed; INST-04 also needs the later phase-46 plans (npx launcher and mode, docs), so it is not marked complete here

duration: 97min
completed: 2026-11-28
status: complete
---

# Phase 46 Plan 03: Fixture Sweep Summary

**Every installer test that installs into a scratch folder now does so inside a repository. The shared write-set makers, install.test.ts, 28 more install/ test files and 2 scripts/ files mark their scratch root with `makeRepoMarker`. No opt-out was added, and install.ts and uninstall.ts were not touched. The full suite now fails on the same 5 test names as the phase base commit.**

## Performance

- **Duration:** about 97 min (21:54 to 23:31 UTC). Most of that was waiting on the suite runs: two full runs of about 25 min each, one install/ run and the per-file runs.
- **Tasks:** 3 (1 tracer, 2 auto)
- **Files modified:** 35 (34 test or test-support files, plus the precheck's .ts and committed .js)

## First-run work list (Task 1, step 1)

**install/**: taken from plan 46-02's `npx vitest run install/` JSON (scratchpad `install-suite.json`, 21:51 UTC, same code as this plan's base). My own first run of the 49 candidate files started at 21:55, and I edited the shared helper while it was running, so its install/ numbers mix old and new code and I did not use them. Totals: 2285 tests, 1024 failed. Per file, as failed tests / tests whose message carries "is not inside a git repository":

| File | Failed | Refusal text |
|---|---|---|
| install/agents-record.test.ts | 85 | 2 |
| install/closing-claims.test.ts | 30 | 0 |
| install/host-tools.test.ts | 19 | 19 |
| install/install.test.ts | 413 | 85 |
| install/installer-cross-version.test.ts | 6 | 6 |
| install/installer-dry-run.test.ts | 19 | 5 |
| install/installer-kit-home.test.ts | 38 | 13 |
| install/installer-marker-retention.test.ts | 10 | 0 |
| install/installer-never-installed.test.ts | file failed at collection (ENOENT on the derived variant's marker) | - |
| install/installer-prune.test.ts | 24 | 0 |
| install/installer-special-files.test.ts | 52 | 49 |
| install/installer-user-edit.test.ts | file failed at collection (ENOENT on the derived variant's marker) | - |
| install/installer-write-set.test.ts | 23 | 7 |
| install/ledger-provenance.test.ts | file failed at collection ("refusing: … is not inside a git repository") | - |
| install/ledger.test.ts | 7 | 0 |
| install/marker-binding.test.ts | 21 | 0 |
| install/message-references.test.ts | 9 | 9 |
| install/migrate-v3-context.test.ts | 8 | 8 |
| install/migrate-v3-dryrun.test.ts | 3 | 3 |
| install/migrate-v3-hazards.test.ts | 12 | 12 |
| install/migrate-v3-rollback.test.ts | 11 | 11 |
| install/migrate-v3-states.test.ts | 16 | 16 |
| install/migrate-v3.test.ts | 11 | 11 |
| install/opencode-permission.test.ts | 38 | 24 |
| install/pre-v3-layout.test.ts | 12 | 6 |
| install/record-truth.test.ts | 31 | 0 |
| install/sentinel-block-record.test.ts | 59 | 0 |
| install/settings-json-provenance.test.ts | 23 | 14 |
| install/uninstall-removal.test.ts | 43 | 40 |
| install/installer-fs-census.test.ts | 1 | 0 (pre-existing `openAsBlobSync`, deferred-items.md) |

A "0" in the refusal column is still the refusal: the failure is an exit-1 assertion that does not print stderr, or a marker that was never written. Each of those files passed once its scratch root was marked.

**scripts/**: from my first run, before any scripts/ edit:
- scripts/context-io.test.ts: 1 refusal (31-41 shared install, `/…/hostrepo is not inside a git repository`). Two other 31-15 failures come from the deep scratchpad TMPDIR and fail on the base commit too.
- scripts/generate-role-adapters.test.ts: 1 refusal (33-28 K5 scratch install).
- scripts/check-foundation-guards.test.ts: 1 failure that is not the refusal. It is a 46-01 leftover (see Deviations).
- The other six scripts/ candidates passed.

The full run then found two failures the candidate grep could not see, because neither file names an installer binary: scripts/coordinator-resolution-precheck.test.ts (the precheck script spawns the installer itself) and scripts/uat-gate-exit-contract.test.ts (a mkfifo census tripped by target-rules.test.ts). Both are fixed; see Deviations.

**Count after Task 1:** install/install.test.ts went from 85 refusal failures to 0. Its one remaining failure was the socket case, which fails only because my long scratchpad TMPDIR pushes the AF_UNIX path past its length limit. It passes on the default TMPDIR (`npx vitest run install/install.test.ts -t "a unix socket is"`: 1 passed) and fails on the base commit under the same long TMPDIR. After Task 2, `npx vitest run install/` gave 3256 tests: 3254 passed, 1 skipped, 1 failed. The failure is the deferred `openAsBlobSync` census. No failure carries the refusal sentence.

## How each file was fixed

- **Rule (a), one marked scratch root:** the 26 files with a module-level `SCRATCH`/`ROOT` (`makeRepoMarker(realpathSync(mkdtempSync(…)))`): agents-record, closing-claims, host-tools, installer-kit-home, installer-marker-retention, installer-never-installed, installer-prune, installer-special-files, installer-user-edit, installer-write-set, ledger-provenance, ledger, marker-binding, message-references, migrate-v3-context, migrate-v3-dryrun, migrate-v3-hazards, migrate-v3-rollback, migrate-v3-states, migrate-v3, opencode-permission, pre-v3-layout, record-truth, sentinel-block-record, settings-json-provenance, uninstall-removal. installer-cross-version marks its `beforeAll` root.
- **Shared helpers:** writeOneVariant marks `base`, runRefusalVariant marks `root` (so the overlap refusal is reached, not D-14's) and runKitHomeVariant marks `root`. Each marker sits above the target, outside every snapshot. makeFixture, makePreV3StateFixture and makeOldLayoutFixture are unchanged. ledger.test-support.ts creates no scratch root, so it needed no change.
- **Rule (b), targets that are their own mkdtemp:** install.test.ts and installer-dry-run.test.ts list target trees, so mkTmp now makes every folder inside one `REPO_SCRATCH` root, which is marked and removed in afterAll. generate-role-adapters K5 uses `makeRepoDir` for its target, because deriveGrant reads the installed adapters and never the whole tree.
- **context-io 31-41:** its empty `mkdirSync(target/.git)` is replaced by `makeRepoMarker(target)`, because findRepoTop does not count an empty `.git` as a repository. The control case, which does not install, keeps its empty `.git`.
- **Rule (c) conversions:** none.
- **Rule (d):** `git grep -n -e GRUGOPS_ALLOW_NON_REPO -e allow-non-repo -e skipRepoCheck -- install scripts` prints nothing and exits 1. `git diff 32d32e65..HEAD -- install/install.ts install/install.js install/uninstall.ts install/uninstall.js` is empty.

## Full-suite comparison (Task 3)

Phase base commit: `6166d9e1`, the parent of `88eba0ac` (the first `(46-01)` commit). Both trees ran `npx vitest run --exclude '**/scripts/e2e/**'` with a scratchpad TMPDIR of the same path length (`…/scratchpad/tmp-base`, `…/scratchpad/tmp-full`). The base tree was a `git worktree add` with `npm ci --ignore-scripts` from its committed lockfile, and the worktree was removed afterwards. No EDQUOT appeared in either run.

**Base `6166d9e1`:** 12816 tests, 5 failed, 15 skipped. In addition, the scripts/freshness.test.ts harness could not clone inside a linked worktree (status 128). That is a worktree artifact, and the current tree does not have it.
1. install/install.test.ts :: readUserFile … a unix socket is `not-regular` (socket)
2. install/installer-fs-census.test.ts :: … every node:fs export whose name may mark a content read is classified …
3. install/skills-doctor.test.ts :: --check prints no control or bidi character … ESC and BEL, is printed without them
4. scripts/context-io.test.ts :: 31-15 … 31-19 — WR-21: the walk stops at the user's home directory …
5. scripts/context-io.test.ts :: 31-15 … BOUND: the ancestor walk is limited …

**This tree, final run at `2091ccc0`:** 12883 tests, 5 failed, 2 skipped. The failing names are exactly the five above. Names failing here but not on the base: **none**.

Names 1, 3, 4 and 5 depend on how long the TMPDIR path is: socket path length, and the walk's step limit from deep scratch folders. Each passed on this tree under the default TMPDIR (install/ run and scripts/ run above). Name 2 is the deferred Node 26 `openAsBlobSync` census.

An earlier full run at `5a7e01f4` found two names the base does not fail: the uat-gate-exit-contract mkfifo census and the coordinator-resolution-precheck file. Both were fixed in `2091ccc0` before the final run.

## Task Commits

1. **Task 1 (tracer): shared makers and install.test.ts:** `472fd409` (test). Tracer gate: `<verify>` re-run, install.test.ts 484 passed, 1 skipped, 1 failed (the socket case, from the TMPDIR path length, passing on the default TMPDIR), binaries unchanged. Expanding.
2. **Task 2: the remaining install/ files:** `b8dd3c85` (test)
3. **Task 3: scripts/ files and the full-suite comparison:** `5a7e01f4` (test), `2091ccc0` (fix)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] agents-record ENV_READ_TABLE out of date after plan 46-02**
- **Found during:** Task 2
- **Issue:** 46-02 moved the TARGET read from resolveTarget into defaultTarget, and its D-15 home refusal added a module-level `homedir()` read to both binaries. The env-read census then failed with "install.ts :: TARGET :: defaultTarget (x2)" unclassified, and HOME read 2 times where 1 was pinned.
- **Fix:** the row is now keyed `defaultTarget` (count and class unchanged). The `HOME :: <module>` counts for install.ts and uninstall.ts go from 1 to 2. Each change has a dated note.
- **Files modified:** install/agents-record.test.ts
- **Commit:** `b8dd3c85`

**2. [Rule 1 - Bug] check-foundation-guards r-class-authority failed after plan 46-01**
- **Found during:** Task 3 (first scripts/ run)
- **Issue:** install/package-manifest.test.ts (46-01) names `scripts/ci-workflow.testkit.js` as a string in a pack-exclusion row. The testkit consumer scan matches the bare stem, so that file joined `consumers` and the comparison with the scripts/ member set failed (7 against 6). Not on the base.
- **Fix:** the member comparison now takes the consumers that import the authority specifier. The shipped-consumer scan still matches the bare stem, so it still checks every file.
- **Files modified:** scripts/check-foundation-guards.test.ts
- **Commit:** `5a7e01f4`

**3. [Rule 3 - Blocking] coordinator-resolution-precheck installs into a plain folder**
- **Found during:** Task 3 (full run)
- **Issue:** the precheck script spawns the committed installer into its own `mkdtemp` target. Under D-14 the installer refused it, so the precheck exited 1 and its test file failed at collection. This is a product script (`node scripts/coordinator-resolution-precheck.js`), not only a test, and the candidate grep could not find it because its test does not name an installer binary.
- **Fix:** runScratchInstall writes `.git/objects/`, `.git/refs/` and `.git/HEAD` into the scratch target with node:fs. It does not run `git init`, because the script's hard rule 1 allows exactly two child processes. The committed .js was rebuilt, and `npm run freshness` reports all 97 outputs fresh.
- **Files modified:** scripts/coordinator-resolution-precheck.ts, scripts/coordinator-resolution-precheck.js
- **Commit:** `2091ccc0`

**4. [Rule 1 - Bug] target-rules.test.ts spawned mkfifo itself (plan 46-02)**
- **Found during:** Task 3 (full run)
- **Issue:** scripts/uat-gate-exit-contract.test.ts requires every test-side FIFO to be staged through stageShapeOrSkip. `install/target-rules.test.ts:145` called `spawnSync("mkfifo", …)`.
- **Fix:** the case stages the FIFO through `stageShapeOrSkip("FIFO", …)` and prints a counted skip when the host cannot make one. Its `it.skipIf(win32)` and the parenthetical in its name are gone, because the counted skip replaces them. The refusal assertions and the other 19 cases are unchanged. The plan said target-rules.test.ts was unchanged by Task 2, and it was; this edit is in Task 3.
- **Files modified:** install/target-rules.test.ts
- **Commit:** `2091ccc0`

## Issues Encountered

- My first candidate run overlapped with the shared-helper edit, so its install/ half mixes old and new code. I used 46-02's pre-edit install/ JSON as the first-run record and said so above.
- The long scratchpad TMPDIR makes four tests fail on both trees (AF_UNIX path length, walk depth). The comparison is still sound because both runs used TMPDIR paths of the same length. Each of the four passes under the default TMPDIR.

## Known Stubs

None.

## Threat Flags

None. T-46-07 is mitigated as planned: no opt-out (grep exits 1), the binaries are unchanged, and target-rules keeps its plain-folder refusal cases. T-46-SC: no package was installed. The base worktree ran `npm ci` from its committed lockfile. The precheck change adds no new surface: it writes three entries inside a scratch folder it created and removes.

## Next Phase Readiness

- The D-14 red window is closed. Plans 46-04 and 46-05 (the npx launcher and mode) can rely on the suite being at its base state.
- INST-04 is advanced, not complete. The remaining phase-46 plans own the rest.

## Self-Check: PASSED

- FOUND: install/installer-paths.test-support.ts, install/install.test.ts, scripts/coordinator-resolution-precheck.ts, scripts/coordinator-resolution-precheck.js, install/target-rules.test.ts
- FOUND commits: 472fd409, b8dd3c85, 5a7e01f4, 2091ccc0 (each an ancestor of HEAD)
