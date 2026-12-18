---
phase: 49-safe-runs-recovery-and-claim-check
plan: 14
subsystem: bounded-runs
tags: [run-bounded.js, bounded_run, parseBoundedRunConfig, BOUNDED_RUN_MAX_SECONDS, exit-125, runnable-embeds, gap-closure, WR-07, WR-08, WR-13, T-49-04, D-04]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "plan 49-01 (scripts/bounded-run-model.ts, run-bounded.ts, the validator arm), plan 49-09 (the rebuild path for a stale embed region), plan 49-13 (the latest regenerated runnables)"
provides:
  - "parseBoundedRunConfig returns BoundedRunConfigResult: kind `ok` with the bounds and notes, or kind `refused` with a reason; it still never throws"
  - "Refused: text that is not JSON, a top level or `bounded_run` that is not an object, an unusable ceiling (not a positive whole number, a percent above 100, a time above 2147483)"
  - "Kept with a note and the built-in number: the same unusable values on a default; kept with no note: a missing file, object or key (D-04)"
  - "run-bounded.js turns a refusal into one `run-bounded: refused: <config path>: <reason>` line and exit 125, before anything starts"
  - "BOUNDED_RUN_MAX_SECONDS = 2147483 in the argument rule, the config parser and boundedRunFindings"
  - "run-bounded tests that count only their own `grugops-bounded-<pid>-` units and put an empty folder on PATH for the no-scope cases"
  - "factory.config.md states the maximum in both time rows and what run-bounded refuses; 49-SECURITY.md T-49-04 amended, with one audit-trail row"
affects: [49-15, 49-16, 49-17]

actuals:
  tokens: 13535     # chars/4 over the realized diff of this plan's six commits (54140 chars of +/- lines)
  tasks: 3
  commits: 6
plan_head_before: dfda6740ecaaf45491ddaa8f6cbc39abee375f6d
plan_head_after: 068adf8fc450b6a731b530bfd77766e64e5d9b90

tech-stack:
  added: []
  patterns:
    - "A ceiling fails closed, a default fails soft: an unreadable ceiling refuses the run, an unreadable default falls back with a note"
    - "A refusal from an embedded model reaches the host through a tagged result (kind `ok` | `refused`) that the program turns into exit 125, naming the file it read"
    - "A test that lists systemd units filters by the pid in the unit name of the run it started, never by a shared prefix"

key-files:
  created:
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-14-SUMMARY.md
  modified:
    - scripts/bounded-run-model.ts
    - scripts/bounded-run-model.js
    - scripts/bounded-run-model.test.ts
    - scripts/runnable-ref/run-bounded.ts
    - scripts/runnable-ref/run-bounded.js
    - scripts/runnable-ref/run-bounded.test.ts
    - scripts/validate.test.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - agent-factory/config/factory.config.md
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-SECURITY.md
    - "the other seven runnables, .ts and .js (RUNNABLE_SET_STAMP moved)"

key-decisions:
  - "Every config refusal reason ends with the same cause: `; a limit a human set cannot be read, so fix the file first`; the program prefixes the config file's path"
  - "A time default above 2147483 falls back to 600 with a note (`bounded_run.time_default_seconds is above 2147483, default 600`); only a ceiling above it is refused, as the plan flagged"
  - "parseTimeArg refuses a value above BOUNDED_RUN_MAX_SECONDS before it compares with the ceiling, so `--time 2147484` is refused whatever ceiling is passed"
  - "The run-bounded.ts row of EMBED_SPECS gains no root: the program names neither the new result type nor the constant, and the closure brings both from parseBoundedRunConfig and parseTimeArg"
  - "The T-49-04 evidence pointers were renewed to the committed lines (the old `validate-agent-factory.ts:996` and `run-bounded.ts:188,225` no longer named the refusing lines)"

patterns-established:
  - "Config refusal line: `run-bounded: refused: <real path of factory.config.json>: <reason>; a limit a human set cannot be read, so fix the file first`"

requirements-completed: [BOUND-01, BOUND-02]

coverage:
  - id: D1
    description: "A damaged config (not JSON, a non-object top level or bounded_run, an unusable ceiling) is refused by the model, and the D-04 cases (no file, no bounded_run, an empty one, a missing key) keep their assertions"
    requirement: BOUND-01
    verification:
      - kind: unit
        ref: "scripts/bounded-run-model.test.ts#parseBoundedRunConfig: read at use, never throws, refuses a damaged file, falls back per default"
        status: pass
    human_judgment: false
  - id: D2
    description: "Through the committed run-bounded.js, the reviewer's two inputs and six more damaged configs give exit 125, one refused line naming the file, and the command never starts; an unusable default runs with a note"
    requirement: BOUND-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/run-bounded.test.ts#a damaged config is refused before anything starts (WR-07; plan 49-14)"
        status: pass
    human_judgment: false
  - id: D3
    description: "BOUNDED_RUN_MAX_SECONDS = 2147483: `--time 2147483` runs under a ceiling of 2147483; 2147484 is refused by the argument rule, the parser and the structure validator"
    requirement: BOUND-02
    verification:
      - kind: unit
        ref: "scripts/bounded-run-model.test.ts#BOUNDED_RUN_MAX_SECONDS: no time limit is longer than a Node timer holds (WR-08; plan 49-14)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/run-bounded.test.ts#--time 2147483 under a ceiling of 2147483 runs a short command to its own exit 0 (WR-08)"
        status: pass
      - kind: integration
        ref: "scripts/validate.test.ts#a time ceiling above 2147483 is refused naming the key and the maximum, and 2147483 passes (WR-08; plan 49-14)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The run-bounded tests count only their own units and put an empty folder on PATH for the no-scope cases"
    requirement: BOUND-02
    verification:
      - kind: integration
        ref: "npx vitest run scripts/runnable-ref/run-bounded.test.ts (39 passed, scope cases ran on this machine)"
        status: pass
      - kind: other
        ref: "grep -c 'dirname(process.execPath)' and grep -c 'expect(boundedUnits()' in run-bounded.test.ts both print 0"
        status: pass
    human_judgment: false
  - id: D5
    description: "factory.config.md and 49-SECURITY.md row T-49-04 say what the parser now does; the amendment commit changes one row and adds one"
    requirement: BOUND-01
    verification:
      - kind: other
        ref: "grep 'Amended by plan 49-14' 49-SECURITY.md; grep -c 'never throws and falls back per key' prints 0; git show --stat ea20bcb3 shows 2 insertions, 1 deletion; VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js ALL CHECKS PASSED"
        status: pass
    human_judgment: false

duration: 12min
completed: 2026-12-18
status: complete
---

# Phase 49 Plan 14: a damaged config never raises a ceiling, and no limit outlasts a Node timer Summary

**parseBoundedRunConfig now refuses a config that is not JSON, a top level or `bounded_run` that is not an object, and an unusable ceiling. run-bounded.js turns that refusal into exit 125 with one line naming the file, before anything starts. A default still falls back with a note, and a missing file, object or key still gives the built-in numbers with no note (D-04). `BOUNDED_RUN_MAX_SECONDS = 2147483` caps every time value in the argument rule, the parser and the structure validator. The run-bounded tests now count only the units of their own run and find no systemd-run beside Node.**

## Performance

- **Duration:** 12 min
- **Started:** 2026-12-18T10:46:31Z
- **Completed:** 2026-12-18T10:58:29Z
- **Tasks:** 3
- **Files modified:** 25

## Accomplishments
- WR-07 is closed through the committed program. With `"time_ceiling_seconds": "60"`, or with a trailing comma, `--time 3600` now gives exit 125 and the line `run-bounded: refused: <path>/.grugops/factory.config.json: ...`, and the marker command never runs. Six more damaged configs are pinned the same way.
- WR-08 is closed by `BOUNDED_RUN_MAX_SECONDS = 2147483`. parseTimeArg refuses a longer `--time` whatever the ceiling, the parser refuses a longer time ceiling and lets a longer default fall back, and boundedRunFindings reports `bounded_run.<key> must be at most 2147483 (about 24.8 days); it is N`.
- WR-13 is closed. `run` returns the run-bounded pid, both unit comparisons read `grugops-bounded-<pid>-*` only, and the three no-scope cases put an empty scratch folder on PATH.
- The texts that promise this are now true: the model header (THE NUMBERS, THE EXIT CODES), the run-bounded header (the D-04 paragraph, the maximum, the exit 125 line) and factory.config.md (both time rows, the validator sentence and the run-bounded refusal sentence).
- In 49-SECURITY.md, the T-49-04 Mitigation cell opens with "Amended by plan 49-14 (gap-closure round 1, WR-07, WR-08):" and points at the committed refusing lines. One audit-trail row was added. Status stays `closed`, and every other row is unchanged.

## Task Commits

1. **Task 1: tracer, a damaged config is refused through the committed run-bounded.js (WR-07)**: `9a679dae` (test, RED), `1fc0365b` (fix, GREEN)
2. **Task 2: the time maximum and the security record (WR-08, T-49-04)**: `57589014` (test, RED), `94a38b66` (fix, GREEN), `ea20bcb3` (docs, T-49-04 amendment)
3. **Task 3: run-bounded tests independent of the machine (WR-13)**: `068adf8f` (test)

**Plan metadata:** recorded in the docs commit that follows this summary.

## TDD record

- **Task 1 RED:** 22 cases failed on their assertions. The 14 model cases failed with `expected undefined to be 'refused'`, because the old parser returned no `kind`. The 8 program cases failed because the first stderr line was `run-bounded: time 3600 s enforced; memory 7.4 GiB enforced (systemd scope)`: the command started under 3600 s. The D-04 cases passed, as they should. The run hit no load or fixture fault.
- **Task 1 tracer gate:** the verify was re-run after GREEN (generate, freshness, 400 tests in 4 files, typecheck). All passed before Task 2 started.
- **Task 2 RED:** 9 cases failed on their assertions (`expected undefined to be 2147483`, `expected 'ok' to be 'refused'`, `expected 3600 to be 600`, `expected [] to have a length of 1`, the validator exit 0, and the program starting under a ceiling of 2147484). The three boundary pins at 2147483 passed before the change, as expected, because 2147483 was already a working limit.
- **GREEN:** the targeted files passed after each change. No REFACTOR commit was needed.
- **Task 3** is test-only (no behaviour change), so it is one `test(...)` commit.
- No formal `tdd-red-evidence` record was written: `workflow.tdd_mode` is false and this is an `execute` plan.

## Verification

- `npm run build`, `npm run freshness:runnable-embeds` (9 targets fresh) and `npm run typecheck` (0 `error TS`) all exited 0.
- One vitest call over bounded-run-model, run-bounded, validate, generate-runnable-embeds, runnable-exit-contract and install/mode-census: 6 files, 531 tests passed. No EDQUOT was seen.
- `node scripts/check-foundation-guards.js`, `node scripts/check-imperative-lexicon.js`, `node scripts/check-diff-disposition.js` and `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` all ended with ALL CHECKS PASSED.
- Acceptance greps: `kind: "refused"` count is 12 (it was 10 at HEAD, and at least 11 was required). `BOUNDED_RUN_MAX_SECONDS` count is 12 (at least 3 was required). `never throws and falls back per key` count is 0. `dirname(process.execPath)` count is 0. `expect(boundedUnits()` count is 0.
- The full suite was not run here; plan 49-17 runs it.

## Decisions Made

See `key-decisions` in the frontmatter. In short: a ceiling fails closed and a default fails soft, and the maximum is applied before the ceiling. The embed row gains no root, because the closure carries the new type and the constant.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The stale embed region blocked `npm run generate:runnable-embeds`**
- **Found during:** Task 1 GREEN
- **Issue:** the generator script compiles first, and tsc refused the program's `parsed.kind` because the region still held the old type.
- **Fix:** used the rebuild path that plan 49-09 documents: `npx tsc --noEmitOnError false`, then `node scripts/generate-runnable-embeds.js`, then `npm run build`. After that, `npm run generate:runnable-embeds` ran cleanly.
- **Commit:** `1fc0365b`

**2. [Rule 2 - Correctness] The texts name the maximum wherever they list the rules**
- **Found during:** Task 2
- **Issue:** the plan named the two time rows and the run-bounded sentence. Three other places listed the rules too: the validator sentence of factory.config.md, the run-bounded header's `--time` paragraph and the model header's fall-back list. Left as they were, they would have been incomplete.
- **Fix:** each now names the 2147483 maximum.
- **Commit:** `94a38b66`

**3. [Rule 1 - Accuracy] The T-49-04 evidence pointers renewed**
- **Found during:** Task 2, step 4
- **Issue:** the cell's evidence named `validate-agent-factory.ts:996` and `run-bounded.ts:188,225`. These lines had already moved before this plan, so they no longer named the refusing lines. The plan asks for evidence at the committed refusing lines.
- **Fix:** the Evidence part now names the committed lines, found with grep after `94a38b66`: `bounded-run-model.ts:112,115,118,132,130,179,220`, `run-bounded.ts:528,195,201,238` and `validate-agent-factory.ts:997`. The sentences about the validator and the ceiling refusals were kept word for word.
- **Commit:** `ea20bcb3`

**Total deviations:** 3 auto-fixed (1 blocking, 1 correctness, 1 accuracy). **Impact:** none on scope. Each one keeps the texts and the record true for the new parser.

## Issues Encountered

None beyond the rebuild order above.

## Known Stubs

None.

## Next Phase Readiness

Ready for 49-15 (WR-09, IN-01, IN-02 under D-25). Plan 49-17 runs the full suite.

## Self-Check: PASSED

- FOUND: scripts/bounded-run-model.ts (`export const BOUNDED_RUN_MAX_SECONDS = 2147483;`)
- FOUND: scripts/runnable-ref/run-bounded.test.ts (`grugops-bounded-${`)
- FOUND: .planning/phases/49-safe-runs-recovery-and-claim-check/49-SECURITY.md (`Amended by plan 49-14`)
- FOUND commits: 9a679dae, 1fc0365b, 57589014, 94a38b66, ea20bcb3, 068adf8f (each an ancestor of HEAD)
