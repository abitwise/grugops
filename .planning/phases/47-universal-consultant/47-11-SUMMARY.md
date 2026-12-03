---
phase: 47-universal-consultant
plan: 11
subsystem: installer
tags: [host-adapters, install, uninstall, pi, pi-subagents, models-hosts, typescript]
status: complete

requires:
  - phase: 47-universal-consultant
    provides: "47-07: one generator run writes every host's role sub-agent set; install/kit-source.ts srcHostSubagentFiles"
  - phase: 47-universal-consultant
    provides: "47-09: the .gitignore threads rule block and doctorThreadsIgnore (their census moves are not this plan's)"
provides:
  - "install/host-tools.ts hostFootprint adds each non-Claude host's subagents.adapterDir, so per-agent ownership covers the set"
  - "install/install.ts writeHostSubagentSets / writeHostSubagentFile / retireStaleHostSubagents: each chosen host's set written from the mirror render (models.hosts applied), ledger-recorded, idempotent, dry-run safe, stale own files retired"
  - "install/uninstall.ts: per-agent and flag-less removal of host sets through the ledger; unrecorded set files reported"
  - "install/install.ts piSubagentsDeclared, refusePiWithoutPackage and the PI_SET_VERIFY skip (D-25)"
  - "install/installer-paths.test-support.ts hostSetSource, PI_SUBAGENTS_DECLARATION, seededPiAgentDir, piSubagentsEnv, RunOptions.piSubagents"
  - "scripts/packed-install-check.ts: the scratch home declares pi-subagents"
affects: [47-12 install/README.md Pi and host-set text, 47-14 registration, D-27 regeneration and census re-pins, 47-16 live host runs]

actuals:
  tokens: 35200
  tasks: 4
  commits: 5
plan_head_before: 1059c2f8c3d0810d6322f8c429e6e44e18ac33be
plan_head_after: a2f1ee65f9d88cfab97be8ac8a43cd5bf963b833

coverage:
  - "HOST-04 (install side): install writes and uninstall removes each host's role sub-agent set per host flag with models.hosts applied; install --pi requires pi-subagents and never installs it. HOST-04 stays open: 47-12, 47-17 and 47-18 also declare it."

tech-stack:
  added: []
  patterns:
    - "A host set is written only from the mirror render's bytes, through readForWrite and a recorded kit-false ledger entry; nothing outside the recorded set is ever removed"
    - "A third-party host package is detected by reading its documented declaration files read-only, never by running the host CLI"

key-files:
  created: []
  modified:
    - install/host-tools.ts
    - install/install.ts
    - install/uninstall.ts
    - install/installer-paths.test-support.ts
    - install/host-tools.test.ts
    - install/host-entries.test.ts
    - install/uninstall-removal.test.ts
    - install/install.test.ts
    - install/marker-binding.test.ts
    - install/migrate-v3-rollback.test.ts
    - install/migrate-v3-context.test.ts
    - scripts/generate-role-adapters.test.ts
    - scripts/context-io.test.ts
    - scripts/packed-install-check.ts

decisions:
  - "Host sets have their own write path (writeHostSubagentSets) that calls neither refreshable nor installWouldWrite, so the write-owner census in host-tools.test.ts gains no site"
  - "A render runs only when some chosen non-Claude host has a non-empty set in the kit source; an install from a source with no committed set prints one skipped line per chosen non-Claude host"
  - "Pi named without pi-subagents refuses the whole run before any write (exit 1); Pi detected or recorded without it skips only Pi's set and ends INCOMPLETE (exit 3)"
  - "piSubagentsDeclared accepts a packages entry that is the string npm:pi-subagents or npm:pi-subagents@<version>, or an object whose source is either (Assumption A1)"

metrics:
  duration: "about 30 min of commits (13:16Z to 13:45Z on 2026-12-03); the plan's start before a context reset is not recorded"
  completed: 2026-12-03
---

# Phase 47 Plan 11: Host Sub-agent Sets in Install and Uninstall Summary

Install writes and uninstall removes each host's role sub-agent set per host flag. The bytes come from the generator's mirror render, so the user's `models.hosts` choices are applied. Every file is recorded in the install ledger, and re-runs, dry runs and stale-file retirement follow the installer contract. `install --pi` now requires the `pi-subagents` package, found by reading Pi's two settings files. grugops never installs it.

## What was built

- **Ownership.** `hostFootprint` includes each non-Claude host's `subagents.adapterDir`. Per-agent uninstall and the closing lines now cover the sets.
- **Install** (`install/install.ts`):
  - `writeHostSubagentSets` loops over the chosen non-Claude hosts. It lists the committed set with `srcHostSubagentFiles`, renders once with `renderAdaptersInMirror` (which applies `models.hosts`), and writes each member with `writeHostSubagentFile`.
  - Each file goes through `readForWrite`, so a blocked path is a verify. A user file is left untouched. An install-owned current file is skipped. An install-owned out-of-date file is refreshed. A missing file is created exclusively, with a kit-false `file` ledger entry.
  - `retireStaleHostSubagents` removes previously recorded set files that left the set, but only while they still hold their recorded bytes.
  - A refused `models.hosts` map writes no set and exits 3.
- **Uninstall** (`install/uninstall.ts`): removal goes through the existing ledger walk, so it is per-agent (`--codex` leaves Antigravity's set) and flag-less. Set files that the record does not cover are reported.
- **Pi check (D-25).** `piSubagentsDeclared` reads `settings.json` in Pi's agent directory and the target's `.pi/settings.json`, read-only and bounded. The agent directory is `PI_CODING_AGENT_DIR`, taken through `hostSkillEnv`, else `~/.pi/agent`. No subprocess runs.
  - **Named Pi without the package:** exit 1 before any write. The run prints `pi install npm:pi-subagents` on its own line, says to review the source first (pi.dev and GitHub links), says grugops never installs it, lists the files read and any problem, states the Pi 1.2.0 floor, and notes that Pi ignores project agents when trust is declined.
  - **Detected or recorded Pi without the package:** the run still installs everything else, including Pi's prompt template and launch file. It writes, refreshes and retires no file of Pi's set, prints one `.pi/agents/ (Pi sub-agents)` verify that ends with the flag-less install command, and ends INCOMPLETE with exit 3.
- **Test harness:**
  - Every non-check install run through `spawnBin` or `runPrintedCommand` gets a per-process seeded Pi agent directory that declares the package. No test reads the real `~/.pi`.
  - The direct `install.js` spawns carry `piSubagentsEnv()`.
  - `hostSetSource()` builds a temporary source checkout with the generated sets, because the sets are committed only in 47-14.

## Tasks

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 | Tracer: install/uninstall each host's set (OpenCode end to end) | cdf43f6c | install/host-tools.ts, install/install.ts, install/uninstall.ts, install/host-tools.test.ts, install/host-entries.test.ts, install/installer-paths.test-support.ts |
| 2 | Every host's set by the installer contract | 5ed62d31 | install/host-entries.test.ts, install/uninstall-removal.test.ts |
| fix | Set lines name the folder, never the kit source path (INST-05) | c964b69d | install/install.ts, install/install.js |
| 3 | Seed a pi-subagents declaration for install runs | 7c1d0e9a | install/installer-paths.test-support.ts, install/install.test.ts, install/marker-binding.test.ts, install/migrate-v3-rollback.test.ts, install/migrate-v3-context.test.ts, scripts/generate-role-adapters.test.ts, scripts/context-io.test.ts, scripts/packed-install-check.ts/.js |
| 4 | Pi requires pi-subagents | a2f1ee65 | install/install.ts, install/install.js, install/install.test.ts, install/host-entries.test.ts |

Tracer gate: after Task 1 I re-ran its verify end to end, and it passed before the expansion tasks started.

## Verification

- `npx vitest run install/host-entries.test.ts`: 52/52 passed, including 14 cases in `pi-subagents check (47-11)` and every `host sub-agent sets (47-11)` case.
- `npx vitest run install/skills-doctor.test.ts install/agent-flag-census.test.ts` (Task 3): 60/60 passed before Task 4. After Task 4, agent-flag-census has one census pin red, listed below.
- `npx vitest run install/packed-install.test.ts`: passed after the INST-05 fix and with the seeded scratch home.
- `npx vitest run scripts/context-io.test.ts -t "31-41"`: 14 passed.
- `npx vitest run scripts/generate-role-adapters.test.ts -t "K5"`: K4 and K5 passed. K6 fails, and was already red before this plan (see below).
- `npm run freshness` (105 outputs fresh) and `npm run typecheck` both exit 0.
- Acceptance greps:
  - `pi install npm:pi-subagents` appears once in install.ts.
  - `pi-subagents check (47-11)` appears once in host-entries.test.ts.
  - The no-Pi-subprocess grep prints 0.
- The Task 4 suites (agents-record, message-references, kit-route, uninstall-removal, agent-flag-census, install, marker-binding, migrate-v3-rollback, migrate-v3-context, skills-doctor, packed-install, host-entries): 14 failed. All 14 are census or count pins, listed below. None is a behaviour failure.

## Expected reds for plan 47-14 (census and count pins this plan moves; not fixed, per the dispatch)

Each row gives file, constant or test, and old → new.

**Moved by this plan:**

1. `install/install.test.ts`, "install reporting: the temp-mirror disclaimer has ONE authority", `interpolating consumers`: 3 → 4. The fourth is the failed-render verify in `writeHostSubagentSets`.
2. `install/installer-fs-census.test.ts`, `CLASSIFIED_SITES`: new row `install.ts:retireStaleHostSubagents:unlinkSync` ×1.
3. `install/agents-record.test.ts`, D-37 `REMOVAL_EXEMPT`: new row `install.ts :: retireStaleHostSubagents :: remove` (1).
4. `install/agents-record.test.ts`, the REC-1 marker-writer census: new row `install.ts:writeHostSubagentFile:writeTargetFile`: 2. The classed rows go from 24 to 25.
5. `install/agents-record.test.ts`, the D-33 command-context census: install.ts `agentCommand calls` 19 → 20, and calls seen 27 → 28. The new call is the flag-less command in the Pi set verify.
6. `install/agents-record.test.ts`, D-38 `ENV_READ_TABLE`: new row `install.ts :: HOME :: piSubagentsDeclared` (count 1, class `home`). It comes from `homedir()` for the default `~/.pi/agent`. `PI_CODING_AGENT_DIR` adds no row, because it is read through `hostSkillEnv`.
7. `install/message-references.test.ts`, MSG-1 (c):
   - Unclassified: `install.ts :: install.js: the Pi sub-agents need the pi-subagents package, ...` (the refusal).
   - Unclassified: the `install.js` fragment counted at printInstallIncomplete's line (one more `"install.js"` builder argument, from the Pi set verify).
   - Builder-argument rows 34 → 35.
   - Binary-naming fragments 69 → 72. Two of the three new ones are this plan's. The third is 47-09's `re-run install.js` line, listed under already red.
8. `install/message-references.test.ts`, MSG-1 (f): unclassified re-run remedy `install.ts :: this set was written. Re-run the installer from`. It comes from the missing-member verify in `writeHostSubagentSets`.
9. `install/agent-flag-census.test.ts`, `EXEMPT_COUNT`: 9 → 10. The new exemption is `install/host-entries.test.ts` `runDetected`, which runs with no agent flag on purpose so Pi is selected without being named (D-25).

**Re-pinned in this plan (the plan asked for it):**

- `install/install.test.ts`, mid-script exit sites: 17 → 18.
- `install/install.test.ts`, raw `process.exit(` occurrences: 18 → 19. The extra one is `refusePiWithoutPackage`. Both have dated notes.

**Already red before this plan (not mine; listed so 47-14 sees the whole picture):**

- `install/install.test.ts`, file ownership `rec.files.length`: 22 → 23. The extra file is `.gitignore`, from 47-09's threads rule block.
- `install/host-tools.test.ts`, write-owner census: extra `refreshable@doctorThreadsIgnore` (47-09).
- `install/agents-record.test.ts`, DI-19 doctor reach 79 → 81 and WR-24 `WR24_REACH_SIZE` 69 → 71. The extra functions are `doctorThreadsIgnore` and `userIgnoresThreads` (47-09).
- `install/message-references.test.ts`, MSG-1 (c) and (f): `install.ts :: re-run install.js, \`` (47-09 doctorThreadsIgnore).
- `install/installer-fs-census.test.ts`, the read axis: `openAsBlobSync` unclassified on this Node version (red at baseline).
- `scripts/generate-role-adapters.test.ts`, K6: `.claude/agents/grugops-orchestrator.md` differs from the committed generator's render. The generator changed in 47-07, and the file is regenerated in 47-14 (D-27).

**Module-count pins:** no `.ts` module or test file was added, so `scripts/check-foundation-guards.test.ts` (non-test 130, scripts/ 83) is unchanged.

## Deviations from Plan

### Auto-fixed Issues

1. **[Rule 1 - Bug] Closing lines named a new launch agent under its folder prefix.**
   - Found during: Task 1.
   - Issue: once `.agents/agents/` joined Antigravity's footprint, `agentClosingLines` grouped the launch agent under that prefix. The closing printed `.agents/agents/ (1 recorded)` instead of the launch file.
   - Fix: a `hostPointers` path is named on its own before any prefix grouping.
   - Files: install/install.ts. Commit: cdf43f6c.
2. **[Rule 1 - Bug] Host set lines printed the kit source's absolute path (INST-05).**
   - Found during: Task 3's verify (packed-install).
   - Issue: the skipped and cannot-read lines of `writeHostSubagentSets` interpolated the absolute source folder. Under npx that folder is the npm cache, which INST-05 forbids, and `packed-install-check` failed its dry-run step.
   - Fix: both lines name the target-relative folder in the kit source.
   - Files: install/install.ts, install/install.js. Commit: c964b69d.
3. **[Rule 3 - Blocking] `migrate-v3-context.test.ts` also spawns install.js with every agent.** It is outside Task 3's file list, but its faulted `--migrate` run selects Pi, so it got `piSubagentsEnv()` too (commit 7c1d0e9a). `migrate-v3-rollback.test.ts` seeds through its `installEnv` helper, which also covers its `runFaulted` calls.
4. **Placement.** `hostSetSource()` lives in `install/installer-paths.test-support.ts` instead of a test file, so host-entries and uninstall-removal share one temporary checkout per process.
5. **Output change.** Every install from a source with no committed sets (this repository until 47-14) now prints one `skipped ... the kit source has no role sub-agent file under <dir>` line per chosen non-Claude host.
6. **Local rename.** The Pi source predicate is named `piSubagentsSource`. The name `names` showed up in the doctor-reach census.

Files checked during the re-derivation and left alone:
- `install/record-truth.test.ts:642`: `--target` with no value, exits 2 before selection.
- `install/agent-flag-census.test.ts`: string fixtures, not spawns.
- `install/package-manifest.test.ts`, `install/installer-write-set.test.ts`: no Pi-selecting install.js spawn.
- `install/launcher.test.ts`: a stub, not install.js.
- `--check` spawns: the Pi check never runs on them.

## Known Stubs

None.

## Threat Flags

None. The new read surface (two Pi settings files) is T-47-29 in the plan's threat model, and its mitigation is in place: read-only bounded reads of exactly two paths, no subprocess, and only paths and parse problems printed.

## Self-Check: PASSED
