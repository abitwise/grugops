---
phase: 46-one-command-install-and-install-migrate-docs
plan: 05
subsystem: installer-npx-mode
tags: [npm, npx, installer, printed-commands, install-marker, packed-install, symlink]

requires:
  - "46-04: the grugops bin launcher, which sets GRUGOPS_SRC and GRUGOPS_NPX_VERSION, and the packed round trip"
provides:
  - "npx mode in install.js and uninstall.js: GRUGOPS_NPX_VERSION is accepted only when it equals <GRUGOPS_SRC>/package.json's grugops version; anything else exits 2 before any read or write"
  - "host-tools.ts scriptCommand's npx form: `GRUGOPS_HOME=<dir> INSTALL_MODE=copy npx grugops@<v>` and `GRUGOPS_HOME=<dir> npx grugops@<v> uninstall`"
  - "the marker key `source` (`npm:grugops@<v>`), written only by an npx install between installMode and target; installMarkerProblems refuses a non-string"
  - "D-11: symlink mode refused under npx (exit 2)"
  - "the nine-step packed round trip (dry-run, install, reinstall, check, update, migrate, twin, uninstall dry-run, fresh-cache uninstall)"
affects: [46-06 CI packed-install job, 46-07 install/README.md npx wording, 46-08 install docs, 46-09 README line, 46-10 published bin]

actuals:
  tokens: 21600    # chars/4 over the hand-edited diff (86,299 changed chars; generated .js excluded)
  tasks: 3
  commits: 3
plan_head_before: 8835d68e462912b7106129d2f884824032f7f5e3
plan_head_after: 6de42e0a6e336ecf3adf775fee652e1dcec40955

tech-stack:
  added: []
  patterns:
    - "An environment marker that selects a mode is validated against the running package's own manifest before anything else is read, and an unknown value fails closed with exit 2"
    - "A census that refuses `process.env[<expression>]` can resolve an imported, single-spelled name constant through an explicit table (ENV_NAME_CONSTANTS) instead of a literal re-spelling"

key-files:
  created:
    - install/npx-mode.test.ts
  modified:
    - install/npx-marker.ts
    - install/host-tools.ts
    - install/install.ts
    - install/uninstall.ts
    - install/install-marker.ts
    - scripts/packed-install-check.ts
    - install/packed-install.test.ts
    - install/host-tools.test.ts
    - install/agents-record.test.ts
    - install/installer-paths.test-support.ts
    - install/install.test.ts
    - install/message-references.test.ts
    - install/mode-census.test.ts
    - install/path-spelling-census.test.ts

key-decisions:
  - "The npx marker is cross-checked against <GRUGOPS_SRC>/package.json (name grugops, version equal), not agent-factory/VERSION, because package.json is what the launcher read"
  - "A printed npx install command always states INSTALL_MODE=copy, even over an ok record holding symlink, because npx can only copy (D-11); GRUGOPS_SRC is dropped from the npx form because the launcher sets it"
  - "The env census resolves `process.env[NPX_VERSION_ENV]` through ENV_NAME_CONSTANTS (imported from npx-marker.ts) and classes it `npx marker`; any other computed process.env index stays unclassable"
  - "spawnBin deletes GRUGOPS_NPX_VERSION unless a test sets it, so an exported marker cannot turn the suite's spawns into npx-mode runs"
  - "The stale-adapter WARN and the downgrade warning also name the package under npx (beyond the two grep phrases the plan listed), because both would otherwise print the npm cache path"

requirements-completed: [INST-05]
requirements-advanced: [INST-01, INST-02]  # INST-01 is still owed by 46-09 and 46-10; INST-02 by 46-08

duration: 31min
completed: 2026-11-29
status: complete
---

# Phase 46 Plan 05: npx Mode in the Installer Summary

**Under the grugops npm bin, install.js and uninstall.js now accept GRUGOPS_NPX_VERSION only when it equals the running package.json version. Every follow-up command they print is `GRUGOPS_HOME=<dir> INSTALL_MODE=copy npx grugops@<v> ...` or `GRUGOPS_HOME=<dir> npx grugops@<v> uninstall ...`, built only by host-tools.ts scriptCommand. The `source:` banner lines and the install record name `npm:grugops@<v>`. Symlink mode is refused under npx. A nine-step packed-tarball round trip shows idempotence, `--update`, `--migrate`, both previews, equality with a checkout install, and a fresh-cache uninstall, with no output line naming the npm cache.**

## Performance

- **Duration:** about 31 min of task work (2026-11-29T00:38:08Z to 01:06:45Z), plus the wide suite run.
- **Tasks:** 3 (1 tracer, 1 auto with tdd, 1 auto)
- **Files:** 1 created, 14 hand-edited (plus 6 compiled .js written by `npm run build`)

## Accomplishments

- **npx-marker.ts.**
  - `npxVersionProblem(marker, packageJsonText)` returns one of four refusals, or null when the marker is accepted:
    - `GRUGOPS_NPX_VERSION is not a version (<JSON, cut to 80>)`: the marker is not exactly SemVer. It is not trimmed first.
    - `the running source has no readable package.json`
    - `the running source's package.json is not the grugops package`
    - `GRUGOPS_NPX_VERSION says <m> but the running source is grugops@<v>`
  - `npxSourceSpec(v)` returns `npm:grugops@<v>`.
- **Both binaries.**
  - Each reads the marker once, right after DRY_RUN (uninstall) or INSTALL_MODE (install). That is before the target is resolved.
  - A refusal prints `<binary>: <problem>. The grugops npx launcher sets this variable; unset it to run from a checkout.` and exits 2.
  - An absent or empty marker is a checkout run, and its output is unchanged.
- **host-tools.ts.**
  - `npxVersion` is a field on RunInvocation and CommandContext. commandContextFromRecord copies it, and that function is still the only constructor.
  - scriptCommand's npx branch prints the words in this order: `GRUGOPS_HOME=`, `INSTALL_MODE=copy` (install only), `npx`, `grugops@<v>`, `uninstall` (uninstall only). agentCommand needs no change.
- **Marker.** An npx install writes `"source": "npm:grugops@<v>"` between installMode and target. A checkout install writes no `source` key, and the MARKER_KEY_ORDER pin is unchanged. installMarkerProblems reads a non-string `source` as `source is not a string`.
- **D-11.** Under npx, `--symlink` or `INSTALL_MODE=symlink` prints `install.js: symlink mode needs a grugops checkout; under npx grugops@<v> the install is a copy. Drop --symlink and unset INSTALL_MODE or set it to copy.` and exits 2 before anything is written. A checkout run keeps `--symlink`.
- **Wording.**
  - SOURCE_NAME and COMPLETE_SOURCE are used at every `kit checkout at ${GRUGOPS_SRC}` and `a complete kit checkout` site.
  - The stale-adapter WARN and the downgrade warning name `running package grugops@<v>` under npx.
  - uninstall's unrecorded-file report names `npm:grugops@<v>/<file>`.
  - In checkout mode the text is byte-identical. Every existing message test passed unchanged.

## Packed round trip (scripts/packed-install-check.ts)

Measured with `node scripts/packed-install-check.js --tarball <dir>` on Linux, Node 26: **3.61 s** for the whole run. The vitest case took 3585 ms (4.24 s for the file). The 170000 ms timeout was not changed.

```
PASS tarball
PASS dry-run
PASS install
PASS reinstall (repository 114 entries and kit home 170 entries byte-identical)
PASS check
PASS update
PASS migrate
PASS twin (kit home entries compared: agent-factory, docs, examples (.grugops-kit.json excluded); repository 114 entries)
PASS uninstall-dry-run
PASS uninstall
== packed install check: PASS ==
```

- **Idempotence (step 3).** The second install left every file byte-identical: 114 repository entries and 170 kit-home entries, compared by relative path and sha256. No file differed, so no field had to be excluded.
- **Twin (step 7).**
  - Kit home: compared before and after the checkout install. The top-level entries compared were `agent-factory`, `docs` and `examples`. `.grugops-kit.json` is the only exclusion, as the plan allows. The kit home has no `src` entry.
  - Repository trees: equal. The two markers are equal as JSON once `target` and `source` are deleted and the twin's path is replaced by the repository's. The checkout marker has no `source`.
- **Negative control.** The new check run against a tarball packed from the 46-04 tree (`8835d68e`) failed at step 1. The failure was `FAIL dry-run: an output line names the npm cache: "source: /tmp/grugops-packed-.../npm-cache-a/_npx/ecb8989dd673def4/node_modules/grugops"`, so the cache scan does catch the old behaviour.

## Task Commits

1. **Task 1 (tracer): npx commands and the package spec:** `48c2cea1` (feat). Tracer gate: I re-ran `<verify>` before expanding. host-tools and agents-record passed 331/331, packed-install 1/1, the exit-site pin 1/1, and typecheck and freshness exited 0.
2. **Task 2: symlink refusal, package wording, npx-mode tests:** `8a112397` (feat)
3. **Task 3: the nine-step packed round trip:** `6de42e0a` (test)

## Test results

- **Targeted, after the last commit:**
  - install/packed-install: 1/1.
  - check-foundation-guards and package-manifest: 391/391, run together with packed-install (392 in total).
  - agents-record, npx-mode, message-references, packed-install and closing-claims, run together: 297/297. npx-mode has 14 cases.
  - install.test.ts update, downgrade and exit-site cases: 14/14.
- **Task 2 set** (install.test, agents-record, closing-claims, agent-flag-census, launcher, host-tools, npx-mode, check-foundation-guards, installer-dry-run): 1261 passed, 1 skipped, 2 failed.
  - The socket case is one of the base failures.
  - The REMOVAL_EXEMPT census was **mine**. The downgrade sentence was split by a nested template, so it was counted twice. I fixed it by hoisting `sourceLabel` and re-ran agents-record, the update and downgrade cases, and the four other files listed above.
- `npm run typecheck`: exit 0. `npm run freshness`: "All build outputs fresh: 101 committed .js file(s)".
- **Wide run** (`npx vitest run --exclude '**/scripts/e2e/**'`, scratchpad TMPDIR) at `6de42e0a`, the final code commit:
  - 12935 tests: 12928 passed, 5 failed, 2 skipped, 1 unhandled error.
  - The 5 failures are exactly the base `6166d9e1` set: the install.test socket case, the installer-fs-census `openAsBlobSync` case, the skills-doctor ESC/BEL case, and the two context-io 31-15 cases.
  - The unhandled error is the socket case's `listen EINVAL` on the long TMPDIR path.
  - No new failure. I made no fix after the wide run, so nothing was re-run.
- **TDD RED evidence (Task 2):** before any Task 2 code, install/npx-mode.test.ts ran 13 passed and 1 failed. The one failure was the D-11 symlink case: exit 0, not 2. The other cases were already covered by Task 1.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The env census refuses `process.env[<expression>]`**
- **Found during:** Task 1
- **Issue:** The plan reads `process.env[NPX_VERSION_ENV]`. The agents-record env census classes any computed index as a name no row can class.
- **Fix:** I added ENV_NAME_CONSTANTS, which maps `./npx-marker.js` to `{ NPX_VERSION_ENV }` imported from the module itself. The walk resolves only those imported identifiers, and any other computed index stays unclassable. I added a new class, `npx marker`, held to `(install|uninstall).ts :: GRUGOPS_NPX_VERSION :: <module>`, with two rows of count 1.
- **Files:** install/agents-record.test.ts. **Commit:** 48c2cea1

**2. [Rule 3 - Blocking] The scriptCommand property test and printedInvocation assumed the `node` form**
- **Fix:**
  - The property test now takes an `npxVersions` dimension: null, `3.1.0` and `3.1.0-rc.0`, which gives 72 cells. In an npx cell the stated set excludes GRUGOPS_SRC, the mode is always copy, and the words are `npx grugops@<v> [uninstall]`.
  - printedInvocation, in the test support file, accepts a leading `npx`.
- **Files:** install/agents-record.test.ts, install/installer-paths.test-support.ts. **Commit:** 48c2cea1

**3. [Rule 3 - Blocking] Censuses re-pinned**
- **MSG-1 COMMAND_TABLE:**
  - New rows: scriptCommand's npx `uninstall.js` (builder argument) and the three new refusal prefixes (message prefix).
  - Counts by module: host-tools 6 to 7, install.ts 45 to 47, uninstall.ts 8 to 9.
  - Counts by class: builder argument 30 to 31, message prefix 8 to 11. Non-command rows 16 to 19.
- **RERUN_TABLE:** nine fragments were re-cut to the SOURCE_NAME and COMPLETE_SOURCE split. The classes are unchanged.
- **Test-file counts:** mode-census INSTALL_TEST_FILE_COUNT and path-spelling-census TEST_SCANNED_FILE_COUNT went 53 to 54, re-derived by listing install/.
- **Exit-site pin:** 14 code / 15 raw went to 16 code / 17 raw, one per refusal, each with a dated note.
- **Files:** install/message-references.test.ts, install/mode-census.test.ts, install/path-spelling-census.test.ts, install/install.test.ts. **Commits:** 48c2cea1, 8a112397

**4. [Rule 2 - Missing critical] More places name the package under npx**
- The stale-adapter WARN, which `--check` prints, and the downgrade warning, which `--update` prints, would have printed the npm cache path under npx. Neither holds the two grep phrases the plan listed. Both now name the package under npx and are byte-identical from a checkout.
- **Files:** install/install.ts. **Commit:** 8a112397

**5. [Rule 2 - Missing critical] Hermetic test spawns**
- spawnBin deletes GRUGOPS_NPX_VERSION unless `opts.env` sets it. Otherwise an exported marker would turn every installer spawn in the suite into an npx-mode run.
- **Files:** install/installer-paths.test-support.ts. **Commit:** 8a112397

**6. [Rule 1 - Bug] REMOVAL_EXEMPT count**
- A nested template in the downgrade warning made the removal census count "remove it later with --prune-old-kit" twice. I hoisted the label into `sourceLabel`, so the census count is 1 again.
- **Commit:** 8a112397, made before that commit.

**7. Small additions beyond the plan text**
- The packed check prints entry counts on the reinstall and twin PASS lines and checks that the compared trees are not empty, so "equal" cannot come from two empty walks.
- packed-install.test.ts checks that the ten PASS step names appear in order.
- host-tools.test.ts adds a case with an `ok` record holding symlink. That case keeps INSTALL_MODE=copy.

## Known limits (not fixed, recorded)

- **Some failure messages still name a path under GRUGOPS_SRC.** These messages appear only when the running package is incomplete, and under npx that path is the npm cache. They are not follow-up commands, and scriptCommand owns every printed command:
  - the kit-file refusals that name `join(GRUGOPS_SRC, ".claude", "skills" | "agents")`;
  - the downgrade check's "the <label> VERSION at <file> ... was not read" line;
  - the generator-twin refusals' "kit checkout whose ..." remedies (install.ts around lines 9330, 9352, 9491 and 9495), which keep the checkout wording.
  The packed round trip does not reach any of them. Whether to rename those as well is `UNKNOWN - verify`.
- The printed commands' leading `NAME=value` words are POSIX shell syntax, so they cannot be pasted into PowerShell or cmd. This is the same as before; install/README.md is to say so in plan 46-07 (RESEARCH Open Question 5).

## Known Stubs

None.

## Threat Flags

None beyond the plan's register:
- T-46-11: npxVersionProblem with exit 2. The npx-mode adjacency cases cover another version, leading and trailing whitespace, and `garbage`.
- T-46-12: scriptCommand is the one owner, and the packed scan covers every npx step. The negative control caught the 46-04 cache line.
- T-46-13: the D-11 refusal, in npx-mode.test.ts for both the flag and the environment variable.
- T-46-SC: no package was installed.

## Census counts after this plan

- install/ test files: **54** (mode-census INSTALL_TEST_FILE_COUNT; path-spelling-census TEST_SCANNED_FILE_COUNT, which also counts test-support files). There are 52 `install/*.test.ts` files, plus the support files.
- install/ product modules: **14**. This plan added none (agents-record and message-references PRODUCT_MODULE_COUNT, mode-census SOURCE_FILE_COUNT, path-spelling-census SCANNED_FILE_COUNT).
- check-foundation-guards NON_TEST_MODULE_COUNT: **126** (unchanged).
- installer-fs-census DYNAMIC_IMPORT_SITES: unchanged. Both binaries import ./npx-marker.js statically.
- agents-record ENV_READ_TABLE: two new `npx marker` rows. closing-claims MODE_TABLE: unchanged, because no argv flag was added.

## Next Phase Readiness (46-06, 46-08)

- **46-06 (CI):** scripts/packed-install-check.js now runs nine steps plus the tarball preflight. It still takes `--tarball <file-or-directory> [--checkout <dir>]` and exits 0 on PASS, 1 on FAIL and 2 on usage. It takes about 3.6 s on Linux. The Windows path of the new twin and checkout-uninstall steps (`node <checkout>/install/*.js` through spawnSync, no shell) has not been run on Windows: `UNKNOWN - verify` in the windows-latest job. The tree comparison reads symbolic links with readlinkSync; a copy install makes none.
- **46-07 and 46-08 (docs):** the spellings the docs should quote:
  - npx follow-ups: `GRUGOPS_HOME=<kit home> INSTALL_MODE=copy npx grugops@<v> <args>` and `GRUGOPS_HOME=<kit home> npx grugops@<v> uninstall <args>`;
  - the `source:` line under npx: `npm:grugops@<v>`;
  - the D-11 refusal: `install.js: symlink mode needs a grugops checkout; under npx grugops@<v> the install is a copy. Drop --symlink and unset INSTALL_MODE or set it to copy.`;
  - the marker key: `"source": "npm:grugops@<v>"`, npx installs only.
- **Requirements:** INST-05 is marked complete, because no later phase-46 plan lists it. INST-01 (46-09, 46-10) and INST-02 (46-08) are advanced but not marked complete. INST-04, INST-06 and INST-07 were not touched.

## Self-Check: PASSED

- FOUND: install/npx-mode.test.ts, install/npx-marker.ts/.js, scripts/packed-install-check.ts/.js, this SUMMARY
- FOUND commits: 48c2cea1, 8a112397, 6de42e0a (each an ancestor of HEAD)
- Acceptance greps:
  - `npxVersion` in host-tools.ts: 7 (at least 4 required).
  - `npxVersion: NPX_VERSION`: 1 in install.ts and 1 in uninstall.ts.
  - `source is not a string`: 1.
  - `symlink mode needs a grugops checkout`: 1.
  - COMPLETE_SOURCE: 10 and SOURCE_NAME: 8 in install.ts (at least 2 each required).
  - `dry-run` in packed-install-check.ts: 13 (at least 2 required); `--update`: 2 (at least 1 required).
- Exit-site pin: 16 code lines, 17 raw.
