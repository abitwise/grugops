---
phase: 46-one-command-install-and-install-migrate-docs
plan: 04
subsystem: installer-launcher
tags: [npm, npx, bin, launcher, node-floor, packed-install, dry-run]

requires:
  - "46-01: the publishable grugops package.json and the package-manifest guard"
  - "46-03: installer test fixtures run inside a repository (makeRepoMarker)"
provides:
  - "install/grugops.ts (bin `grugops`): Node floor first, `uninstall` dispatch, GRUGOPS_SRC and GRUGOPS_NPX_VERSION for the child, exit and signal pass-through"
  - "install/node-floor.ts: NODE_FLOOR_MAJOR, nodeFloorProblem and the import-time refusal; first import of install.ts, uninstall.ts and grugops.ts"
  - "install/npx-marker.ts: NPX_VERSION_ENV = GRUGOPS_NPX_VERSION (install.js and uninstall.js start reading it in plan 46-05)"
  - "scripts/packed-install-check.ts: the npm-pack tarball round trip (six-agent install, --check, uninstall from an empty cache), shared by the vitest wrapper and the CI job of plan 46-06"
  - "uninstall.js --dry-run (DRY_RUN=1 as an argument)"
affects: [46-05 npx mode, 46-06 CI packed-install and node-floor jobs, 46-07 release workflow, 46-08 install docs]

actuals:
  tokens: 14400    # chars/4 over the hand-edited diff (57,435 changed chars; generated .js and the lockfile excluded)
  tasks: 3
  commits: 4
plan_head_before: 5c82e213691ff3f57c1153f6ba0eacced2de8528
plan_head_after: 47961d1aacce87bbdc3a741c81282e5eea8924b8

tech-stack:
  added: []
  patterns:
    - "A floor-first entry: one static side-effect import of ./node-floor.js, and everything else loaded with `await import(...)` after it"
    - "When a census refuses dynamic import(), add a pinned two-sided allow table (module stem to exact literal specifiers) instead of widening the scan"

key-files:
  created:
    - install/grugops.ts
    - install/node-floor.ts
    - install/npx-marker.ts
    - scripts/packed-install-check.ts
    - install/packed-install.test.ts
    - install/node-floor.test.ts
    - install/launcher.test.ts
  modified:
    - package.json
    - package-lock.json
    - install/install.ts
    - install/uninstall.ts
    - install/installer-dry-run.test.ts
    - install/installer-fs-census.test.ts
    - install/agents-record.test.ts
    - install/message-references.test.ts
    - install/mode-census.test.ts
    - install/path-spelling-census.test.ts
    - install/closing-claims.test.ts
    - scripts/check-foundation-guards.test.ts

key-decisions:
  - "The launcher spawns join(PACKAGE_ROOT, \"install/install.js\") or \"install/uninstall.js\". The MSG-1 census therefore classes each one as a path (one word with a `/`), not as a command"
  - "installer-fs-census allows a dynamic import() only through DYNAMIC_IMPORT_SITES (grugops: ./npx-marker.js, ./user-file.js, node:child_process, node:path). The table is checked both ways, over the .ts and over the committed .js"
  - "The env census classes the launcher's `{ ...process.env }` copy as `launcher pass-through` (one row: grugops.ts :: * :: <module>). A structural case checks that the copy overrides GRUGOPS_SRC and the npx marker before the one spawn"
  - "agent-flag-census did not report the launcher's spawn, because its argv names no install.js literal. No exemption comment was added, and EXEMPT_COUNT stays 9"
  - "packed-install-check's --checkout names the tree the tarball must come from: the tarball's file name must be grugops-<version>.tgz for that tree's package.json version"

requirements-completed: []
requirements-advanced: [INST-01, INST-02, INST-03]  # INST-01 also needs 46-05, 46-09 and 46-10 (npx mode, README line, published bin); INST-02 needs 46-05 and 46-08; INST-03 needs 46-06's CI node-floor job

duration: 54min
completed: 2026-11-29
status: complete
---

# Phase 46 Plan 04: npx Launcher and Node Floor Summary

**`npx --package=<tarball> grugops` now reaches the single installer through a thin bin launcher. The launcher runs the Node 22 floor first, sends a leading `uninstall` to uninstall.js and every other argument list to install.js unchanged, and sets GRUGOPS_SRC and GRUGOPS_NPX_VERSION for the child. It passes the child's exit code and signal through. Node 16, 18 and 20 now get one sentence from every entry (shown in docker). uninstall.js accepts `--dry-run`. A packed-tarball round trip covers install, `--check`, and an uninstall from an empty cache.**

## Performance

- **Duration:** about 54 min (2026-11-28T23:37:46Z to 2026-11-29T00:31:53Z). About 30 min of that was the wide suite run.
- **Tasks:** 3 (1 tracer, 2 auto with tdd)
- **Files:** 7 created, 12 modified (plus 6 compiled .js written by `npm run build`)

## Accomplishments

- **install/grugops.ts**, the launcher. Its first line is `#!/usr/bin/env node` (tsc keeps it), and `import "./node-floor.js";` is its only static import. After the floor it loads its other modules with `await import(...)`. It reads its own package.json through readUserFile. If that file is unreadable, not JSON, not named `grugops`, or has no SemVer version, it exits 1 with `grugops: cannot read the package version from <path> (<reason>); the package is incomplete. Nothing was written.` Otherwise it runs `spawnSync(process.execPath, [script, ...args], { stdio: "inherit", env })`. If the child dies by a signal, the launcher re-raises it. It reads no `npm_*` variable.
- **install/node-floor.ts.** The sentence reads `grugops needs Node.js 22 or later; this is Node.js <v>. Install Node.js 22 or later and run the command again. Nothing was written.`. It compares the numeric major version and fails closed: an empty version prints `unknown`, and an unparseable one is refused.
- **package.json** gains `"bin": { "grugops": "install/grugops.js" }` and `!scripts/packed-install-check.js`. In the lockfile, only the root entry gained `bin`. `npm pack --dry-run` lists 282 files, including the three new install/*.js and not packed-install-check.js.
- **uninstall.ts `--dry-run`.** It sets ARG_DRY_RUN, and `const DRY_RUN = process.env.DRY_RUN === "1" || ARG_DRY_RUN;`. The usage comments list the flag.

## Old-Node proof (docker, `--network none`, repository mounted read-only)

| Image (node --version) | `node install/install.js --check` | `node install/uninstall.js` | `node install/grugops.js --check` |
|---|---|---|---|
| node:20-bookworm-slim (v20.20.2) | exit 1, floor sentence | exit 1, floor sentence | exit 1, floor sentence |
| node:18-bookworm-slim (v18.20.8) | exit 1, floor sentence | exit 1, floor sentence | exit 1, floor sentence |
| node:16-bullseye-slim (v16.20.2) | exit 1, floor sentence | exit 1, floor sentence | exit 1, floor sentence |
| node:14-bullseye-slim (v14.21.3) | exit 1, `SyntaxError` at `??=` (install.js:2583), the expected limit from RESEARCH E5 | exit 1, floor sentence | exit 1, floor sentence |

Each floor sentence named the running version, for example `grugops needs Node.js 22 or later; this is Node.js 18.20.8. Install Node.js 22 or later and run the command again. Nothing was written.`

## Agent-flag census

It **did not move.** install/agent-flag-census.test.ts passed with the launcher in the tree, because its spawn argv names no `install.js` literal. EXEMPT_COUNT stays 9, and grugops.ts has no `agent-flag-census:` comment.

## Task Commits

1. **Task 1 (tracer): launcher, floor, marker, bin, packed round trip:** `3cf58dab` (feat). Tracer gate: `<verify>` re-run. packed-install 1/1 passed, manifest and foundation guards 391/391 passed, typecheck exit 0, freshness 101 fresh. Acceptance checks: shebang, bin field, pack list. Expanded after that.
2. **Task 2: the floor runs first in install.js and uninstall.js:** `c30e11dc` (feat)
3. **Task 3: launcher contract tests and uninstall --dry-run:** `aa733295` (feat)
4. **Fix from the wide run: closing-claims mode table:** `47961d1a` (fix)

## Test results

- Targeted, after the last commit: install/packed-install 1/1, node-floor 15/15, launcher 13/13, installer-dry-run (with the new uninstall `--dry-run` case), closing-claims 39/39. The census set (installer-fs-census, path-spelling-census, message-references, mode-census, agents-record, agent-flag-census) all pass except the deferred `openAsBlobSync` case. package-manifest and check-foundation-guards: 391/391.
- `npm run typecheck`: exit 0. `npm run freshness`: "All build outputs fresh: 101 committed .js file(s)".
- **Wide run** (`npx vitest run --exclude '**/scripts/e2e/**'`, scratchpad TMPDIR) at `aa733295`: 12915 tests, 12907 passed, 6 failed, 2 skipped. Five of the failing names are the same five the phase base `6166d9e1` fails (46-03-SUMMARY): the install.test socket case, the installer-fs-census `openAsBlobSync` case, the skills-doctor ESC/BEL case, and the two context-io 31-15 cases. Four of those depend on TMPDIR path length, and the fifth is deferred. The sixth was **new**: closing-claims "the derived argv literals … equal the classification table" reported `uninstall.ts --dry-run`. Commit `47961d1a` fixes it, and closing-claims now passes 39/39. The wide suite was not re-run after that one test-table change.
- TDD RED evidence:
  - node-floor.test.ts first ran 6 failed and 9 passed. Four failures were the expected first-import cases for install and uninstall (.ts and .js). Two came from the floor module's own comment, which named the forbidden tokens; the comment was reworded.
  - For uninstall `--dry-run`, HEAD's committed uninstall.js printed `uninstall.js: unknown argument: --dry-run` and exited 2.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The fs census refused the launcher's dynamic imports**
- **Found during:** Task 1
- **Issue:** installer-fs-census refuses every dynamic `import()` under install/, but the plan requires the launcher to load its modules that way after the floor.
- **Fix:** I added a two-sided DYNAMIC_IMPORT_SITES table. Each specifier must be a string literal that names no fs module and appears in the module's row. Every other dynamic import is still refused. The header comment records the exception.
- **Files:** install/installer-fs-census.test.ts. **Commit:** 3cf58dab

**2. [Rule 3 - Blocking] Further censuses reacted to the three new install/ modules**
- **Found during:** Task 1
- **Issue and fix:**
  - agents-record: PRODUCT_MODULE_COUNT 11 to 14. The env census gets a new `launcher pass-through` class and row, and ENV_LAUNCHER is added to the "only the binaries" check. A structural case checks the overrides.
  - message-references: PRODUCT_MODULE_COUNT 11 to 14. The two script paths are classed `path`, and the start-failure message is classed `not a remedy`, with counts moved.
  - mode-census: SOURCE_FILE_COUNT 11 to 14. Install test files go 50 to 53 across the three tasks.
  - path-spelling-census: SCANNED_FILE_COUNT 11 to 14, and TEST_SCANNED_FILE_COUNT 50 to 53.
  - check-foundation-guards: NON_TEST_MODULE_COUNT 122 to 126, and the flat scripts/ pins 78 to 79 (three places). Each pin is re-derived and carries a dated plan 46-04 note.
- **Files:** those five test files. **Commits:** 3cf58dab, c30e11dc, aa733295
- **Code change it caused:** the launcher spells its child scripts as `install/install.js` and `install/uninstall.js` joined to the package root, instead of `install.js` joined to its own folder, so the `path` class's one-word-with-a-slash rule fits. Behavior is unchanged.

**3. [Rule 1 - Bug] closing-claims did not classify uninstall's new `--dry-run`**
- **Found during:** the wide run after Task 3
- **Fix:** I added a MODE_TABLE row `uninstall.ts --dry-run` (modifier). MODE_TABLE_COUNT goes from 19 to 20 typed rows.
- **Files:** install/closing-claims.test.ts. **Commit:** 47961d1a

**4. Small additions beyond the plan text (Rule 2):**
- packed-install-check checks that the tarball's name matches the checkout's package.json version. This gives the `--checkout` flag a concrete job.
- The launcher test adds a fourth refusal case (a version that is not SemVer).

## Issues Encountered

- The launcher-test case where package.json is a directory leaves no `type: module` to read, so Node loads the copied modules by module-syntax detection. That detection is on by default from Node 22.7, and CI's `node-version: 22` takes the latest 22.x. On Node 22.0 to 22.6 that one case may fail; behavior there is `UNKNOWN - verify`.
- The packed round trip takes about 1.4 s locally, because the tarball has no dependencies and npx installs it from the local file. A manual npx install of the packed tarball printed `== install complete ==` through the launcher.

## Known Stubs

None.

## Threat Flags

None beyond the plan's register:
- T-46-08: the exported-GRUGOPS_SRC case is in launcher.test.ts.
- T-46-09: the launcher spawns only process.execPath with a fixed script in its own package, with no shell.
- T-46-10: shown in docker on Node 16, 18 and 20.
- T-46-SC: no package was installed. `npm install --package-lock-only --ignore-scripts` only rewrote the lockfile's root entry.

## Next Phase Readiness (46-05)

- NPX_VERSION_ENV is exported from install/npx-marker.ts. install.js and uninstall.js do not read it yet. Under npx they still print checkout-form commands and the `_npx` cache path in `source:`; that is plan 46-05's work.
- If 46-05 makes install.js or uninstall.js read GRUGOPS_NPX_VERSION, the agents-record ENV_READ_TABLE needs rows for the new reads (it pins every read both ways).
- If any later plan adds an argv flag to either binary, closing-claims MODE_TABLE has to classify it, as `47961d1a` did for uninstall `--dry-run`.
- The install/ test-file count is now 53 (mode-census and path-spelling-census). NON_TEST_MODULE_COUNT is 126.

## Self-Check: PASSED

- FOUND: install/grugops.ts/.js, install/node-floor.ts/.js, install/npx-marker.ts/.js, scripts/packed-install-check.ts/.js, install/packed-install.test.ts, install/node-floor.test.ts, install/launcher.test.ts
- FOUND commits: 3cf58dab, c30e11dc, aa733295, 47961d1a (each an ancestor of HEAD)
- `grep -c '"--dry-run"' install/uninstall.ts` = 1 (baseline 0)
