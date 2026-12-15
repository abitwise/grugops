---
phase: 46-one-command-install-and-install-migrate-docs
plan: 06
subsystem: ci-packed-install
tags: [ci, github-actions, workflow_call, npm-pack, npx, windows, powershell, node-floor]

requires:
  - "46-04: the Node floor in install/node-floor.ts and the grugops bin launcher"
  - "46-05: npx mode in the installer and scripts/packed-install-check.js (the ten-step packed round trip)"
provides:
  - ".github/workflows/packed-install.yml: one reusable (workflow_call) packed-install test with jobs pack, install (ubuntu-latest, windows-latest), windows-npx-cmd and node-floor; artifact grugops-tarball"
  - ".github/workflows/ci.yml: job packed-install calling it on every push and pull request; the test job is unchanged"
  - "scripts/release-workflow.test.ts: the workflow-shape guard (16 cases); release.yml cases join in 46-07"
  - "CI run 46250286874 on the pushed main commit 2e6e5c82: all five packed-install jobs concluded success"
affects: [46-07 release.yml calls packed-install.yml, 46-08 install/README.md npx.cmd line, 46-09 README Quickstart, 46-10 published bin]

actuals:
  tokens: 6000     # chars/4 over the realized diff (24,117 changed chars across 5 files)
  tasks: 3
  commits: 2
plan_head_before: c72e536d407f0798a8c2ab65a2df24c0e0357e96
plan_head_after: 2e6e5c82f6ceda2165e06b4505a79cf2d6b5c684

tech-stack:
  added: []
  patterns:
    - "One reusable workflow (on: workflow_call) is the single definition of a release gate; ci.yml calls it now and release.yml is to call the same file"
    - "Pack once on ubuntu, upload one artifact, and have every test job download that artifact, so every system tests the tarball users get"
    - "A workflow-shape test reads the YAML as text with a two-space jobBlock helper and pins the security shape (trigger, permissions, no run-script expressions, no cache, no token name)"

key-files:
  created:
    - .github/workflows/packed-install.yml
    - scripts/release-workflow.test.ts
  modified:
    - .github/workflows/ci.yml
    - install/mode-census.test.ts
    - scripts/check-foundation-guards.test.ts

key-decisions:
  - "Actions stay on the @v4 majors ci.yml already uses, so ci.yml and release.yml share one major"
  - "The pack job uses Node 24 (the npm major the release job publishes with); the test jobs use Node 22, the supported floor"
  - "The Windows job sets the process execution policy to Restricted and runs npx.cmd only; it asserts nothing about plain npx, which stays UNKNOWN - verify on a Windows client (RESEARCH A4)"
  - "INST-03 is marked complete: the Node 20 job was its last owed piece and no later phase-46 plan lists it. INST-06 (46-07) and INST-10 (46-08, 46-09, 46-10) stay Pending"

requirements-completed: [INST-03]
requirements-advanced: [INST-06, INST-10]  # INST-06 still owed by 46-07 (release.yml gate); INST-10 by 46-08/46-09/46-10 (README npx.cmd line)

duration: 21min task work, plus the human push and a 2m39s CI run of the packed-install jobs
completed: 2026-11-29
status: complete
---

# Phase 46 Plan 06: Packed-Install Test in CI Summary

**A reusable workflow, `.github/workflows/packed-install.yml`, packs the grugops tarball once on ubuntu with Node 24. It runs the ten-step packed round trip on that same tarball on ubuntu-latest and windows-latest with Node 22. It also runs the README's `npx.cmd` install, `--check` and uninstall under Windows PowerShell 5.1 with a Restricted process policy, and shows that all three entry files refuse real Node 20 with the floor sentence. ci.yml calls it on every push. On main commit `2e6e5c82`, pushed by Olger, all five packed-install jobs concluded `success`.**

## Performance

- **Duration:** about 21 min of task work (01:36Z to 01:57Z on 2026-11-29). Then came the human push. The packed-install jobs ran from 10:02:02Z to 10:04:41Z.
- **Tasks:** 3 (1 tracer, 1 auto, 1 human-action checkpoint)
- **Files:** 2 created, 3 modified

## Accomplishments

- **packed-install.yml** (`on: workflow_call` only, top-level `permissions: contents: read`):
  - `pack` (ubuntu-latest, Node 24): runs `npm pack` and uploads `grugops-*.tgz` as `grugops-tarball`, with `if-no-files-found: error`.
  - `install` (`needs: pack`, `fail-fast: false`, matrix ubuntu-latest and windows-latest, Node 22): downloads the artifact and runs `node scripts/packed-install-check.js --tarball tarball --checkout .`.
  - `windows-npx-cmd` (`needs: pack`, windows-latest, Node 24, `shell: powershell`): sets the process policy to Restricted, finds the one tarball and `git init`s a repository under `RUNNER_TEMP`. It then runs `npx.cmd --yes --package=$tgz grugops` three times: install with `--claude --yes`, then `--check`, then `uninstall --claude`. Each call is followed by a `$LASTEXITCODE` check.
  - `node-floor` (ubuntu-latest, Node 20): runs `install/install.js`, `install/uninstall.js` and `install/grugops.js` with `--check`. It fails unless each exits 1 and prints `grugops needs Node.js 22 or later; this is Node.js 20`.
- **ci.yml:** a new `packed-install:` job (`uses: ./.github/workflows/packed-install.yml`). Its comment block names it D-04 gate 3, shared with release.yml, and says the windows-latest vitest leg stays out of scope (CAP-02). The diff adds lines only, after the `test` job, and the `test` job is byte-identical.
- **scripts/release-workflow.test.ts:** 16 cases. It reads both files as text and does not locate ci.yml's ubuntu block. The cases cover:
  - the trigger and the permissions (no `id-token`);
  - the pack job's Node 24, `npm pack` and upload;
  - the install matrix, Node 22 and the check command;
  - no `cache:` on any setup-node step;
  - no `${{` inside any run script;
  - no `NPM_TOKEN` or `NODE_AUTH_TOKEN` anywhere in either file, comments included;
  - the ci.yml caller;
  - the PowerShell job (shell, Node 24, the Restricted line, three `npx.cmd --yes --package=` calls each followed by a `$LASTEXITCODE` check);
  - the Node 20 job, which names all three entry files;
  - the four-job list.
- **Census pins:** SCRIPTS_TEST_FILE_COUNT (install/mode-census.test.ts) and TRIPWIRE_MODULES (scripts/check-foundation-guards.test.ts) went from 89 to 90, re-derived by listing.

## CI run on the pushed HEAD (Task 3)

- **Pushed by Olger.** The human's reply was verbatim "pushed by Olger". `origin/main` = `2e6e5c82f6ceda2165e06b4505a79cf2d6b5c684`.
- **Run:** https://github.com/abitwise/grugops/actions/runs/46250286874 (databaseId 46250286874). The headSha `2e6e5c82f6ceda2165e06b4505a79cf2d6b5c684` matches the pushed HEAD.

| Job (as GitHub names it) | Conclusion | Evidence from the job log |
|---|---|---|
| packed-install / pack | success | Node 24.22.3; `npm notice filename: grugops-3.1.0-rc.0.tgz` |
| packed-install / install (ubuntu-latest) | success | Node 22.23.5; ten PASS lines, then `== packed install check: PASS ==` |
| packed-install / install (windows-latest) | success | Node 22.23.5; ten PASS lines, then `== packed install check: PASS ==` |
| packed-install / windows-npx-cmd | success | Node 24.22.3; `PowerShell 5.1.26100.33822; effective execution policy: Restricted`; `== install complete ==`; doctor `ALL CHECKS PASSED`; `== uninstall complete ==` |
| packed-install / node-floor | success | Node 20.20.2; `PASS install/install.js`, `PASS install/uninstall.js`, `PASS install/grugops.js`, each after `grugops needs Node.js 22 or later; this is Node.js 20.20.2. ... Nothing was written.` |
| test (ubuntu-latest) | in_progress at 2026-11-29T10:17:46Z (no conclusion yet) | not part of this plan's acceptance; the run before this one took 46 min on this leg |
| test (windows-latest) | in_progress at 2026-11-29T10:17:46Z (no conclusion yet) | out of scope (CAP-02, HOST-02): recorded, not required; the run before this one took 101 min on this leg |

**Run annotations (warnings, not failures).** GitHub annotated the packed-install jobs with `Node.js 20 is deprecated. The following actions target Node.js 20 but are being forced to run on Node.js 24: actions/checkout@v4, actions/setup-node@v4, ...`. Each job got its own list of @v4 actions, including upload-artifact@v4 and download-artifact@v4. This is about the runtime the actions themselves use, not the `node-version` each job tests. Moving both workflows to newer action majors is a 46-07 choice (one major for ci.yml and release.yml). I recorded it and made no change.

The 46-05 SUMMARY marked the Windows path of the twin and checkout-uninstall steps `UNKNOWN - verify`. `install (windows-latest)` has now run them on a GitHub-hosted Windows runner and they passed.

## Context: the earlier failed run (not this plan's acceptance)

Run https://github.com/abitwise/grugops/actions/runs/46198204746 on headSha `5a7e01f4` (a 46-03 commit) concluded `failure`. It came before packed-install.yml existed, so it ran no packed-install job. Two jobs failed, both at the step `Vitest (e2e lane excluded)`:

- **test (ubuntu-latest):** Test Files 2 failed | 153 passed. Tests 1 failed | 12873 passed | 9 skipped.
  - `scripts/coordinator-resolution-precheck.test.ts` failed at file level. The precheck's scratch install refused with `/tmp/grugops-coordinator-precheck-target-... is not inside a git repository`.
  - `scripts/uat-gate-exit-contract.test.ts` failed its case "NO test module spawns mkfifo itself, and the ONE spawn in the tree is the corpus constructor", which names `install/target-rules.test.ts:145`.
- **test (windows-latest):** Test Files 46 failed | 109 passed. Tests 1050 failed | 11712 passed | 113 skipped. This leg is out of scope (CAP-02).

Neither failure touches a packed-install job. This plan leaves the vitest matrix unchanged.

## Test results

These are the earlier agent's results for Tasks 1 and 2, as handed over. This continuation did not re-run them.
- Targeted tests: 429 passed, plus 724 in the tree-scanning tests. The plan's verify sets were release-workflow.test.ts, then check-foundation-guards, catalog-freshness and uat-gate-exit-contract. This continuation does not have the per-file split: `UNKNOWN - verify`.
- `npm run typecheck`, `npm run freshness` and the repo gates were clean.
- **Local run of the CI command** (`npm pack --pack-destination <scratch>`, then `node scripts/packed-install-check.js --tarball <scratch> --checkout .`): all 10 steps PASS and `== packed install check: PASS ==`.
- The node-floor step was run in Docker on Node 20.20.2 (node:20-bookworm-slim) before the push.
- The full suite was not run locally, because the change touches only the workflows and a test.
- actionlint is not installed: `UNKNOWN - verify`. The GitHub run above parsed and ran the workflow.

## Task Commits

1. **Task 1 (tracer): pack once, round trip on ubuntu and windows-latest:** `63069ba2` (feat)
2. **Task 2: the Windows PowerShell 5.1 job and the Node 20 floor:** `2e6e5c82` (feat)
3. **Task 3 (checkpoint:human-action):** no commit. Olger pushed, and the run above verified the push.

## Threat model mitigations as built

- **T-46-14 (one tarball for all systems):** a single `pack` job uploads `grugops-tarball`. `install` (both systems) and `windows-npx-cmd` download that artifact and do not pack again. release-workflow.test.ts pins this shape.
- **T-46-15 (expression injection):** no run script holds `${{`, and a test case checks this. `matrix.os` appears only in `name` and `runs-on`.
- **T-46-16 (token permissions):** top-level `permissions: contents: read` with no `id-token`, checked by a test case.
- **T-46-17 (cache poisoning):** no setup-node step sets `cache:`, checked by a test case.
- **T-46-SC (package installs):** nothing is installed. The jobs run only this repository's tarball and first-party `actions/*@v4`. No npm token name appears in either workflow file.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Census counts re-pinned for the new test file**
- **Found during:** Task 1
- **Issue:** The new scripts/release-workflow.test.ts raised the counted scripts test files from 89 to 90, and two census tests pin that count.
- **Fix:** SCRIPTS_TEST_FILE_COUNT and TRIPWIRE_MODULES went from 89 to 90, re-derived by listing.
- **Files:** install/mode-census.test.ts, scripts/check-foundation-guards.test.ts. **Commit:** 63069ba2

**2. Small additions beyond the plan text**
- The PowerShell job prints the PowerShell version and the effective execution policy, so the log shows it ran under 5.1 with Restricted. It also refuses unless exactly one tarball is present.
- The node-floor step prints `node --version` and each entry's exit code and output before it judges them.

## Flagged assumption (unchanged)

- RESEARCH A4: CI proves `npx.cmd` runs under a process-scope Restricted policy on a GitHub-hosted Windows Server runner. It cannot prove that plain `npx` (`npx.ps1`) is blocked on a Windows client. That stays `UNKNOWN - verify` until a human runs it on a client.

## Requirements

- **INST-03: marked complete.** The 46-04 SUMMARY says INST-03 needed only this plan's CI node-floor job. That job passed on Node 20.20.2, and no plan from 46-07 to 46-10 lists INST-03.
- **INST-06: left Pending.** 46-07 lists it: release.yml must stage the tarball the packed-install jobs tested, so the gate covers each release.
- **INST-10: left Pending.** The Windows packed-tarball job is green, but 46-08, 46-09 and 46-10 list INST-10 for the README and install/README.md `npx.cmd` lines.

## Known Stubs

None.

## Threat Flags

None beyond the plan's register.

## Next Phase Readiness (46-07)

- release.yml can call `./.github/workflows/packed-install.yml` with `uses:` (it is `workflow_call` only), and it can read the `grugops-tarball` artifact the `pack` job uploads. The pack log shows `grugops-3.1.0-rc.0.tgz` with an sha512 integrity, for the 46-07 probe that compares the staged tarball with the tested one.
- `test (ubuntu-latest)` and `test (windows-latest)` share the run with these jobs. A red vitest leg does not change the conclusions of the packed-install jobs.

## Self-Check: PASSED

- FOUND: .github/workflows/packed-install.yml, scripts/release-workflow.test.ts, .github/workflows/ci.yml, this SUMMARY
- FOUND commits: 63069ba2 and 2e6e5c82, each an ancestor of HEAD. 2e6e5c82 is also an ancestor of origin/main.
- Acceptance greps:
  - `uses: ./.github/workflows/packed-install.yml` in ci.yml: 1.
  - `npx.cmd --yes --package=` in packed-install.yml: 3 (at least 3 required).
  - `shell: powershell`: 1 (at least 1 required).
  - `node-version: 20`: 1 (exactly 1 required).
  - `NPM_TOKEN|NODE_AUTH_TOKEN` in either file: 0.
- CI: run 46250286874, headSha 2e6e5c82f6ceda2165e06b4505a79cf2d6b5c684. All five packed-install jobs concluded `success`, read from `gh run view --json jobs`.
