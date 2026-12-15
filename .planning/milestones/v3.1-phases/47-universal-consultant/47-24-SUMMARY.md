---
phase: 47-universal-consultant
plan: 24
subsystem: consult-config
tags: [con-07, installer, state-check, runnable-embeds, gap-closure]

requires:
  - phase: 47-universal-consultant
    provides: "scripts/consult-model.ts parseConsultConfig (47-01); the runnable embed rows (47-04, 47-21, 47-29); install.ts at 47-28"
provides:
  - "install/consult-pin.ts: the one CON-07 line and consultRiskPinFindings, imported by the validator's consult-model and the installer, embedded in state-check"
  - "install.js: a risk pin in .grugops/factory.config.json is a counted verify item, exit 3, plain and --dry-run"
  - "state-check.js: a risk pin is a consult-risk-pin finding under the marker's severity"
  - "install/state-layout.ts FACTORY_CONFIG_REL"
affects: [47-26 M7b rerun, consult config, host runnables]

actuals:
  tokens: 25300
  tasks: 2
  commits: 3
plan_head_before: 91d4be2c6e24390c5b61e4fe7c0212ea275c4114
plan_head_after: f31a450d013fdb6ba30684d2a7253b1a414940f8

tech-stack:
  added: []
  patterns:
    - "A rule three readers print lives in install/ when the installer is one of them; scripts/ imports it, and a runnable embeds it through an EMBED_SPECS authority row"

key-files:
  created:
    - install/consult-pin.ts
    - install/consult-pin.js
    - install/consult-pin.test.ts
  modified:
    - scripts/consult-model.ts
    - install/install.ts
    - install/state-layout.ts
    - scripts/state-rules.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/runnable-ref/state-check.ts
    - agent-factory/config/factory.config.md
    - hooks/hook-entry.ts

key-decisions:
  - "47-24: the CON-07 risk-pin line lives once, in install/consult-pin.ts; the validator (via consult-model), install.js and state-check.js all print it from there"
  - "47-24: install reports a risk pin as a counted verify item (exit 3, INCOMPLETE) and never edits the config; state-check reports it as a consult-risk-pin finding under the marker's severity"
  - "47-24: consultRiskPinFindings gives the line once however many times risk is named, as the validator does"
  - "47-24: READ-1 overrides the plan's 'a read problem gives no finding': a present regular config that fails to read is a consult-risk-pin finding saying the check did not run; link, non-regular file and non-JSON still give none"

patterns-established:
  - "install/ module shared with scripts/ and runnables: imports nothing, one name space prefix so an embedded copy cannot collide"

requirements-completed: [CON-07]

coverage:
  - id: D1
    description: "install/consult-pin.ts holds the one CON-07 line and the pure risk-pin check; the validator's line comes from it and its risk lens is bound to CONSULT_RISK_LENS"
    requirement: CON-07
    verification:
      - kind: unit
        ref: "install/consult-pin.test.ts"
        status: pass
      - kind: integration
        ref: "scripts/validate.test.ts#refuses risk in consult.lenses.pin: the risk lens is never always-on (CON-07, S-08)"
        status: pass
      - kind: unit
        ref: "scripts/validate.test.ts#binds the risk lens of install/consult-pin.ts to CONSULT_RISK_LENS (plan 47-24, CON-07)"
        status: pass
    human_judgment: false
  - id: D2
    description: "install.js prints the CON-07 line as a counted verify item and exits 3 on a plain run and on --dry-run, leaving the config byte-identical"
    requirement: CON-07
    verification:
      - kind: integration
        ref: "install/install.test.ts#risk pin: a plain run prints the CON-07 line as a verify item, exits 3 and leaves the config byte-identical"
        status: pass
      - kind: integration
        ref: "install/install.test.ts#risk pin: a --dry-run prints the same verify line, exits 3 and leaves the config byte-identical"
        status: pass
      - kind: integration
        ref: "install/install.test.ts#risk pin: a pin without risk, and a config with no consult, give no CON-07 line and exit 0"
        status: pass
    human_judgment: false
  - id: D3
    description: "state-check.js reports a risk pin as a consult-risk-pin finding: FINDING and exit 1 with a valid marker, WARN and exit 0 without; link, directory, non-JSON give none; a failed read is a named finding (READ-1)"
    requirement: CON-07
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/state-check.test.ts#a `risk` pin in consult.lenses.pin is a consult-risk-pin finding (plan 47-24, CON-07)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/read-sites.test.ts#state-check text: readRegularFileOrNull:*#0 via consultRiskPinReport#0 (EIO and ENOENT)"
        status: pass
    human_judgment: false

duration: 34min
completed: 2026-12-06
status: complete
---

# Phase 47 Plan 24: Risk pin refused on a host Summary

**One CON-07 module, install/consult-pin.ts, now drives the validator's refusal, an install.js verify item (exit 3) and a state-check.js `consult-risk-pin` finding, so a host no longer accepts `consult.lenses.pin: ["risk"]` silently (GAP-47-15-R07).**

## Performance

- **Duration:** 34 min
- **Started:** 2026-12-06T07:07:42Z
- **Completed:** 2026-12-06T07:42:08Z
- **Tasks:** 2
- **Files modified:** 36 (including compiled .js twins and regenerated stamps)

## Accomplishments

- `install/consult-pin.ts` (no imports): `CONSULT_PIN_RISK_LENS`, `consultRiskPinLine()` and `consultRiskPinFindings(consult)`. `scripts/consult-model.ts` takes the line from it; `grep "which can never be pinned"` finds it only there.
- `install.ts reportConsultRiskPin` runs after `reportRetiredConfigKeys`: it reads `.grugops/factory.config.json` through readUserFile and calls `verify` with `.grugops/factory.config.json: <CON-07 line>` plus a remedy line. Plain and `--dry-run` runs end `== install INCOMPLETE` with exit 3. The config bytes are unchanged.
- `state-check.js` embeds the check (a new `install/consult-pin.ts` authority in its EMBED_SPECS row, plus `FACTORY_CONFIG_REL`). `consultRiskPinReport` reads the config read-only. A risk pin is one `consult-risk-pin` finding under the marker's severity. I also ran a copy of the committed state-check.js on a scratch repo and it printed the WARN line.
- `agent-factory/config/factory.config.md` now says install.js and state-check.js print the same CON-07 line. check-diff-disposition asked for no row, so `docs/audit/29-style-dispositions/47-24.md` was not created.

## Task Commits

1. **Task 1: installer refuses a risk pin, from one module** - `dd8141d5` (feat; tracer, verify re-run green before Task 2)
2. **Task 2 RED: failing state-check tests** - `f6c6a037` (test)
3. **Task 2 GREEN: state-check consult-risk-pin finding** - `f31a450d` (feat)

No REFACTOR commit; none was needed.

## TDD Gate Compliance

- RED `f6c6a037`: the target `state-check.js — a risk pin ... > with a valid marker, a risk pin is one FINDING carrying the CON-07 line, and the run exits 1` failed on its first assertion (exit 0, expected 1), and the WARN sibling failed with no WARN line. The vitest `tap-flat` report would not parse, because the assertion messages hold multi-line stdout. I ran the same target again with `--reporter=junit`. `gsd_run check tdd-red-evidence` then returned `RED_EVIDENCE_OK` (target_test_failed).
- Semantic assessment: the target ran and failed for the planned reason. state-check did not yet read the factory config. There was no setup, import or syntax fault. The negative controls pass before and after GREEN, as they should.
- GREEN `f31a450d`: all state-check tests pass (402 in the targeted run, 848 with read-sites).
- The evidence record is kept outside the repo at /tmp/claude-1000/s/870508001606/scratchpad/red-evidence/.

## Files Created/Modified

- `install/consult-pin.ts` / `.js` / `.test.ts`: the one CON-07 check, and its tests.
- `scripts/consult-model.ts`: imports the line. The header now says this is its one import and that only parseConsultConfig reaches it.
- `install/install.ts`: imports the check and FACTORY_CONFIG_REL, and adds `reportConsultRiskPin`.
- `install/state-layout.ts`: `FACTORY_CONFIG_REL`.
- `scripts/state-rules.ts`: `consult-risk-pin` in IntegrityKey.
- `scripts/generate-runnable-embeds.ts`: the state-check row's new authority and root, with a dated doc paragraph.
- `scripts/runnable-ref/state-check.ts`: `consultRiskPinReport`, wired into the findings and the header. Its region was regenerated.
- `scripts/runnable-ref/{claim,note,state-roll,trace-render,upstream}.ts`: only the build stamp lines moved, from regeneration.
- `hooks/hook-entry.ts` / `.js`: the manifest hash of `install/state-layout.js`, regenerated.
- Tests: `install/install.test.ts`, `scripts/validate.test.ts`, `scripts/board-readonly.test.ts`, `scripts/runnable-ref/state-check.test.ts`, `scripts/runnable-ref/read-sites.test.ts`, and the census pins in `install/agents-record.test.ts`, `install/message-references.test.ts`, `install/mode-census.test.ts` and `install/path-spelling-census.test.ts`.
- `agent-factory/config/factory.config.md`: the validator sentence.

## Decisions Made

- The line is given once per config, however many times `risk` appears. This matches the validator, which reports a repeat as a repeat. The plan's action text said one line per entry.
- The installer's verify item carries a remedy line: remove `risk` from consult.lenses.pin. The installer read the file and left it untouched.
- `install.ts` reads the config through the existing `SEEDED_CONFIG` path and prints it with `FACTORY_CONFIG_REL`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] READ-1: a failed config read could not pass silently**
- **Found during:** Task 2 GREEN
- **Issue:** The plan said "a read or parse problem yields no finding here". `scripts/runnable-ref/read-sites.test.ts` (READ-1, plan 37-25) derives every read site of state-check and requires a faulted read to end as exit 2 or a named finding, never a pass.
- **Fix:** A config that is present as a regular file and then fails to read (EIO, or it vanished) is now one `consult-risk-pin` finding saying the check did not run. This follows how a build-request read failure is reported. A link, a non-regular file and non-JSON still give no finding. The read-sites fixture plants a config with no `risk` pin, and the three `readRegularFileOrNull` rows gain `consultRiskPinReport#0`.
- **Files modified:** scripts/runnable-ref/state-check.ts, scripts/runnable-ref/read-sites.test.ts
- **Committed in:** f31a450d

**2. [Rule 3 - Blocking] Census pins moved for the new install module and the remedy sentence**
- **Found during:** Task 1
- **Issue:** The installer censuses count product modules and test files from git, and the removal matcher flagged the new `Remove "risk" from consult...` remedy.
- **Fix:** Each pin moved with a dated, argued entry. PRODUCT_MODULE_COUNT went from 14 to 15 (agents-record, message-references). SOURCE_FILE_COUNT and SCANNED_FILE_COUNT went from 14 to 15. INSTALL_TEST_FILE_COUNT and TEST_SCANNED_FILE_COUNT went from 54 to 55. The REMOVAL_EXEMPT table gained a row for `reportConsultRiskPin`: hits 155 to 156, table 107 to 108, install.ts 66 to 67. No guard was loosened.
- **Committed in:** dd8141d5

**3. [Rule 3 - Blocking] The hook manifest went stale from the state-layout constant**
- **Found during:** Task 2
- **Issue:** `hooks/hook-entry.ts` pins a hash of `install/state-layout.js`, so adding `FACTORY_CONFIG_REL` failed `freshness:hook-manifest`.
- **Fix:** Ran `npm run generate:hook-manifest`, as plan 45-04 did for its state-layout change.
- **Committed in:** f31a450d

**4. [Rule 3 - Blocking] FACTORY_CONFIG_REL landed in the RED commit**
- **Found during:** Task 2 RED
- **Issue:** The RED cases plant the config at the state-layout constant. Without it the import is undefined, and the cases would fail for the wrong reason (INVALID_RED).
- **Fix:** The RED commit carries the constants-only addition to install/state-layout.ts. It has no behavior.
- **Committed in:** f6c6a037

---

**Total deviations:** 4 auto-fixed (1 bug, 3 blocking)
**Impact on plan:** All four were needed to keep the project's own guards green. The scope is the same.

## Issues Encountered

- I created `.temp/` for the RED evidence, which made `uat-spec-integrity` POINT 7 fail. I then moved the files out and removed the folder while `nonblocking-reader-parity` was running, and it lost its `.temp` working folder for that run. The evidence now lives in the scratchpad, `.temp` is empty, and both files pass on a rerun.

## Verification

- Targeted: install/consult-pin, install/install (full, 1047 tests with the four below), message-references, validate, board-readonly, state-check, read-sites, state-rules, generate-runnable-embeds, hooks, nonblocking-reader-parity, and the install census files (message-references, mode-census, path-spelling-census, agents-record, installer-fs-census, agent-flag-census, host-tools-prose, package-manifest, state-layout). The only red is the known baseline, installer-fs-census openAsBlobSync.
- `npm run build`, `typecheck`, `freshness`, `check:build-parity`, `freshness:runnable-embeds` (7 targets), `freshness:hook-manifest`, the other `freshness:*` gates, `check-foundation-guards` (ALL CHECKS PASSED), `check:imperative-lexicon`, `check-diff-disposition`, `check:claim-anchors`, `check:role-rules` and `check:residual-citations` all pass.
- `check:state-paths` flags only the user's untracked `grugops-roadmap-proposal.md`, which is the known baseline. `check:public-docs` and `check:banned-claims` pass in a clean scratch worktree, which has been removed.
- Acceptance greps: install.ts has `consult-pin` 2 times. consult-model.ts has `which can never be pinned` 0 times and consult-pin.ts has it 1 time. Neither file has a `../scripts/` import. state-check.ts has `// from install/consult-pin.ts` 1 time and `consult-risk-pin` 7 times.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

Plan 47-26 can rerun M7b: `install.js --dry-run` should exit 3 with the CON-07 verify line, and `tools/grugops/state-check.js` should print the `consult-risk-pin` finding.

## Self-Check: PASSED

- FOUND install/consult-pin.ts, install/consult-pin.js, install/consult-pin.test.ts
- FOUND commits dd8141d5, f6c6a037, f31a450d (each an ancestor of HEAD)

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-06*

## Post-wave fix (2026-12-06)

The full suite after wave 3 showed 39 new failures that trace to this plan: 38 in `scripts/check-foundation-guards.test.ts` and 1 in `scripts/context-io.test.ts` (31-15 IN-08). Two causes, two fixes, no guard loosened:

- **The LANG-07 module count.** `NON_TEST_MODULE_COUNT` pinned the non-test module corpus at 130. `install/consult-pin.ts` is the one new non-test module in `91d4be2c..0a439c8f`, so the pin moves to 131 with a dated note. The owner and consumer sets are unchanged. 6 cases. Commit `60c6ef7f`.
- **Scratch kits without the new module.** `scripts/consult-model.js` now imports `../install/consult-pin.js`. Two hand-listed scratch kits copy `scripts/*.js` and load `consult-model.js`, so they crashed with `ERR_MODULE_NOT_FOUND` before printing anything: `scratchGuardFiles` in the foundation-guards test (the guard imports `consult-model.js`; 32 cases) and the 31-15 `KIT` in the context-io test (`check-uat-oracles.js` reaches it through `claim.js`; 1 case). Both now copy `install/consult-pin.js`. The other scratch kits run entry points that never load `consult-model.js` and are unchanged. Commit `dd4e968e`.

After the fix: `check-foundation-guards.test.ts` 381/381 passed, `context-io.test.ts` 759 passed and 1 skipped; `npm run typecheck`, `npm run freshness` and `node scripts/check-foundation-guards.js` pass.
