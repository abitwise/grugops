---
phase: 50-windows-ci-green
plan: 02
subsystem: tooling
tags: [windows, paths, realpath, 8.3-names, runnable-embeds, vitest, triage]

requires:
  - phase: 50-01
    provides: "windows-probe.yml, the by-name report reader 50-probe-report.mjs, the D-09 baseline and the seeded 50-TRIAGE.md"
provides:
  - "scripts/context-io.ts realPathNative: one native real path, embedded into upstream.ts; upstreamGitOpen uses it on the source path, the product root and git's top-level (C2)"
  - "scripts/context-io.ts relBelowRoot: the one boundary predicate for a composed `<root>/<rel>` path, embedded into trace-render.ts and state-check.ts (C1)"
  - "C1 and C2 proven gone on windows-latest by probe runs on win/50-paths; WIN-04 graft case passed by name (interim)"
  - "50-TRIAGE.md: C1/C2 rows closed with commits and run ids, residual rows W50-T175..W50-T183, 130 Windows-only skips by name"
affects: [50-03, 50-04, 50-05, 50-06, 50-12, windows-ci]

actuals:
  tokens: 32328   # chars/4 over the realized diff 959c5eec..744b2ef3 (129313 chars, 32 files; most of it regenerated runnable regions)
  tasks: 3
  commits: 9
plan_head_before: 959c5eec4d5d060047b771d24a74a79c823c0396
plan_head_after: 744b2ef37bc74a15e5ddc4d3f6e0166ecd160718

tech-stack:
  added: []
  patterns:
    - "Every side of a path compare with an outside source (git output) goes through one native real-path function (realPathNative)"
    - "A path the trace model composes as `<root>/<rel>` is asked of relBelowRoot, never of a hand-written isWithin"
    - "An authority edit that a runnable's hand-written part calls needs two passes: regenerate the regions with the runnables unchanged, then re-apply the hand edits and rebuild"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-02-SUMMARY.md
  modified:
    - scripts/context-io.ts
    - scripts/upstream-git.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/runnable-ref/trace-render.ts
    - scripts/runnable-ref/state-check.ts
    - scripts/runnable-ref/upstream.ts
    - hooks/hook-entry.ts
    - scripts/context-io.test.ts
    - scripts/upstream-git.test.ts
    - scripts/runnable-ref/read-sites.test.ts
    - scripts/runnable-ref/trace-render.test.ts
    - scripts/runnable-ref/state-check.test.ts
    - install/installer-cross-version.test.ts
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "realPathNative is a new export beside canonicalDirectoryPath, not a reuse of it: canonicalDirectoryPath's ancestor rung would turn a missing source path into a resolved spelling instead of ENOENT"
  - "upstreamGitOpen canonicalizes the product root itself (a new UNKNOWN reason `the product repository root cannot be resolved (<code>)`), so the runnable's JS-realpath root cannot leave one side short-named"
  - "The three cases that run the released v3.0.0 state-check assert its real C1 stop on win32 (exit 2 and its could-not-run line); decided by the named human at the 50-02 checkpoint, option assert-v300-c1; Linux assertions unchanged, no skip"
  - "Test titles of the v3.0.0 cases were kept unchanged so by-name comparison across runs stays stable"

patterns-established:
  - "Windows reds are compared by `<file> > <describe> > <test>` name against 50-baseline.json; every red left after the fixes was already red by name in the start run"

requirements-completed: [WIN-01, WIN-04]

coverage:
  - id: D1
    description: "realPathNative: a linked directory gives fs.realpathSync.native's answer; a missing path throws ENOENT"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "scripts/context-io.test.ts#realPathNative (plan 50-02, C2, D-06, research Pitfall 1) (Linux, and windows-latest probe 50786377128)"
        status: pass
    human_judgment: false
  - id: D2
    description: "upstreamGitOpen compares native real paths on the source, the root and git's top-level; the inside-the-product refusal holds with the root given through a link"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "scripts/upstream-git.test.ts#upstreamGitOpen: the opening checks every read shares with `check` (Linux; windows-latest probes 50786377128, 50805188863: 19 passed, 0 failed)"
        status: pass
    human_judgment: false
  - id: D3
    description: "relBelowRoot: `/`-joined relative path below the root, null for the root, an empty part, a sibling prefix, a .. escape and an outside path; relOfPath and readTraceText call it"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "scripts/context-io.test.ts#relBelowRoot (plan 50-02, C1, D-15) (Linux, and windows-latest probe 50786377128)"
        status: pass
      - kind: unit
        ref: "scripts/runnable-ref/read-sites.test.ts#IN-13: one boundary predicate across the three runnables (plan 37-38, D-19)"
        status: pass
    human_judgment: false
  - id: D4
    description: "C1 and C2 signatures gone on windows-latest in the six named files; the graft case passes by name (WIN-04 interim)"
    requirement: WIN-04
    verification:
      - kind: e2e
        ref: "node .planning/phases/50-windows-ci-green/50-probe-report.mjs --allow-failed --files <six files> --forbid ... --require-pass ...grafts... .tmp-build/w50/paths-final/vitest-report.json (probe 50805188863, exit 0)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Every Windows-only skip of ci run 50771169541 is named in 50-TRIAGE.md with a skip-site triage id"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "node .planning/phases/50-windows-ci-green/50-probe-report.mjs --allow-failed --skipped-not-in <ubuntu report> --triage 50-TRIAGE.md <windows report> (exit 0, 130 skips, 0 UNTRIAGED)"
        status: pass
    human_judgment: false

duration: 2h 31m
completed: 2026-12-21
status: complete
---

# Phase 50 Plan 02: The C1 and C2 Windows path fixes Summary

**Two product fixes in `scripts/context-io.ts`, both embedded by regeneration and proven on windows-latest:**
- **`relBelowRoot`** (C1) makes a `/`-composed trace path count as below the root on win32.
- **`realPathNative`** (C2) puts the native real path on every side of `upstreamGitOpen`'s compares, so a checkout under `RUNNER~1` is the top of its git checkout.

In the named files, read-sites went from 451 reds to 42, state-check from 214 to 2, and upstream from 80 to 3. upstream-git and validate are now green.

## Performance

- **Duration:** 2h 31m wall clock (2026-12-21T10:30Z to 13:01Z). About 1h 25m of that was waiting for ci run 50771169541 and the Windows probes.
- **Started:** 2026-12-21T10:30:00Z
- **Completed:** 2026-12-21T13:01:21Z
- **Tasks:** 3, plus one checkpoint decision.
- **Files modified:** 32: 14 edited by hand, the rest regenerated or built.

## Accomplishments

- **C2 fix.**
  - `realPathNative(p)` calls `fs.realpathSync.native` and falls back to the portable resolver. Every error propagates.
  - `upstreamGitOpen` now uses it on the source path, on the product root (a new local value, with its own UNKNOWN reason) and on git's top-level. Pitfall 1, where one native side and one JS side make the inside refusal fail open, is closed.
  - The function reaches `runnable-ref/upstream.ts` through the upstream row of EMBED_SPECS.
- **C1 fix.**
  - `relBelowRoot(root, composed)` resolves the composed path, asks `isWithin`, and refuses an empty part, a `..` escape and a relative form that is absolute (another drive).
  - `relOfPath` (trace-render) and `readTraceText` (state-check) call it. Their could-not-run messages are byte-identical.
  - `scripts/trace-model.ts` is unchanged since f56198bc.
- **Proven on windows-latest.** Four probe runs on `win/50-paths`:
  - 50784578930 (head bf00b389)
  - 50786377128 (head 22f2e519)
  - 50786407374 (head 22f2e519)
  - 50805188863 (head 29bb9ff4)

  Across them, no failure carries `is not the top of a git checkout` or `is not below the repository root`. The last run passes Task 3's verify command (exit 0). Every red left in the probed files was already red by name in start run 50643252681; none is new.
- **WIN-04, interim.** The case `upstreamGitDescends ... descends: a .git/info/grafts file cutting the parent still gives descendant; plain git is fooled` passed by name in 50784578930, 50786377128 and 50805188863. The counting evidence is plan 50-12.
- **Research flag answered.** `realpathSync.native` does expand `RUNNER~1` to `runneradmin` on the runner. This is recorded in 50-TRIAGE.md `## Research flags`.
- **50-TRIAGE.md.**
  - Every C1 and C2 file row now has kind `product`, its cluster, `fixed in` its commit and the probe run ids.
  - The reds left in the probed files have new rows, W50-T175 to W50-T182, for plans 50-04 to 50-06.
  - `## Windows-only skips by name` lists all 130 Windows-only skips of ci run 50771169541, each with a skip-site triage id. The `ptyIt` helper, which the static scan missed, got the new skip-site row W50-T183.

## Task Commits

1. **Task 1: C2, one native real path** — RED `b8190cbe` (test), GREEN `1c8fde2e` (fix), expectation follow-up `22f2e519` (test)
2. **Task 2: C1, relBelowRoot** — RED `4f2f8548` (test), GREEN `bf00b389` (fix)
3. **Task 3: Windows proof, WIN-04 and the skips by name**
   - `8be104c0` (docs, triage)
   - `91b0fcac` (docs, the D-07 blocker)
   - after the checkpoint: `29bb9ff4` (test, the v3.0.0 C1 assertion) and `744b2ef3` (docs, triage)

**Plan metadata:** the final docs commit for this plan.

## TDD Gate Compliance

| Task | RED | GREEN | RED evidence |
|---|---|---|---|
| 1 | b8190cbe | 1c8fde2e | `RED_EVIDENCE_OK` |
| 2 | 4f2f8548 | bf00b389 | `RED_EVIDENCE_OK` |

**Task 1.**
- The RED targets were `upstreamGitOpen ... refused when the root is given through a symbolic-link spelling` and `realPathNative: a missing path throws ENOENT ...`.
- **Semantic check:** the refusal case failed on its `toThrow` assertion. The inside-the-product refusal really did fail open with the root given through a link. The ENOENT case failed because the export did not exist yet.

**Task 2.**
- The RED target was `relBelowRoot: a .. escape and an absolute path outside the root are not below it`.
- **Semantic check:** it failed because the export was absent. The planned predicate did not exist yet.

The RED evidence records are under the ignored `.gsd/tdd-evidence/50-02/`. No REFACTOR commit was needed.

## Files Created/Modified

- `scripts/context-io.ts` - realPathNative and relBelowRoot; `relative` added to the node:path import
- `scripts/upstream-git.ts` - upstreamGitOpen uses realPathNative on all three sides; the JS realpath import is gone
- `scripts/generate-runnable-embeds.ts` - realPathNative in the upstream row, relBelowRoot in the state-check and trace-render rows, two dated EMBED_SPECS entries
- `scripts/runnable-ref/trace-render.ts`, `scripts/runnable-ref/state-check.ts` - relOfPath and readTraceText call relBelowRoot (hand-written part); their regions are regenerated
- The other runnables, `upstream`, `claim`, `note`, `state-roll`, `run-bounded` and `recover` (each `.ts` and `.js`) - regenerated only; their RUNNABLE_SET_STAMP moved
- `hooks/hook-entry.ts/.js` - the decider manifest hash of scripts/context-io.js, regenerated
- `scripts/context-io.test.ts`, `scripts/upstream-git.test.ts` - the new cases. On win32 the links are directory junctions, so the cases run on Windows
- `scripts/runnable-ref/read-sites.test.ts`, `trace-render.test.ts`, `state-check.test.ts` - the IN-13 censuses pin relBelowRoot at relOfPath and readTraceText
- `install/installer-cross-version.test.ts`, `scripts/runnable-ref/state-check.test.ts` - on win32, the v3.0.0 C1 stop is asserted
- `.planning/phases/50-windows-ci-green/50-TRIAGE.md` - the triage record

## Decisions Made

- `realPathNative` is a new function and does not reuse `canonicalDirectoryPath`, because that function's ancestor rung would hide an ENOENT.
- `upstreamGitOpen` canonicalizes the root it is given. The runnable's `resolvedRoot` keeps its JS realpath, and that is now harmless.
- **Checkpoint decision (D-07):** three tests run the released v3.0.0 `state-check.js` with `git show v3.0.0:...`. That release carries C1 and cannot change. Decided by the named human at the 50-02 checkpoint, option assert-v300-c1:
  - on win32 the cases assert v3.0.0's real behavior, exit 2 and its line `... is not below the repository root, so it was not read.`;
  - on Linux the assertions are unchanged;
  - nothing is skipped;
  - the comments name C1 in v3.0.0, the fix in bf00b389 and W50-T175/W50-T176.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Regenerated the hook decider manifest**
- **Found during:** Task 1, and again in Task 2
- **Issue:** `hooks/hook-entry.ts` freezes a sha256 of `scripts/context-io.js`. Changing context-io.js failed the context-io wrapper-delivery case and the floor-invariance check.
- **Fix:** ran `npm run generate:hook-manifest` and committed `hooks/hook-entry.ts/.js` with each GREEN commit.
- **Verification:** `npm run freshness:hook-manifest` passes, and `scripts/floor-invariance.test.ts` passes 136 of 136.
- **Committed in:** 1c8fde2e, bf00b389

**2. [Rule 3 - Blocking] Two-pass regeneration for Task 2**
- **Found during:** Task 2
- **Issue:** `npm run generate:runnable-embeds` compiles first. tsc refused the hand edits that call `relBelowRoot`, because the regions did not embed it yet.
- **Fix:** I regenerated with the two runnables unchanged, re-applied the hand-edit patch, then rebuilt and regenerated again ("0 changed"). No region was edited by hand.
- **Verification:** `npm run freshness:runnable-embeds` and `npm run check:build-parity` pass.
- **Committed in:** bf00b389

**3. [Rule 1 - Bug] The IN-13 censuses pinned the old isWithin call**
- **Found during:** Task 2
- **Issue:** The trace-render, state-check and read-sites censuses required relOfPath and readTraceText to call `isWithin`.
- **Fix:** They now require `relBelowRoot` at those positions and no `isWithin` there. `ISWITHIN_CALLS` keeps `runnableSkewFindings` and state-roll. The test titles of the trace-render and state-check censuses changed to match.
- **Committed in:** bf00b389

**4. [Rule 1 - Bug] The good-source case expected the JS spelling**
- **Found during:** Task 3, probe 50784578930
- **Issue:** `open: a good source gives its real path and object format` expected the mkdtemp spelling (`RUNNER~1`). `upstreamGitOpen` now returns the native long name.
- **Fix:** it now expects `realpathSync.native(dir)`.
- **Committed in:** 22f2e519. It passed on Windows in 50786377128.

**5. [Tooling] The second Task 3 verify needs `--allow-failed`**
- **Issue:** `50-probe-report.mjs` exits 1 on any failed test unless `--allow-failed` is given. The start-run Windows report has failed tests.
- **Fix:** the command was run with `--allow-failed`. It shows 0 UNTRIAGED lines and exits 0. The reader was not changed.

**6. [Note] How `--forbid` sees the expected C1 line**
- `--forbid` reads only the messages of failed tests. The C1 line that the v3.0.0 cases expect, inside passing assertions, does not match it, and probe 50805188863 exits 0 with the check unchanged. Nothing was weakened.

**7. [Note] One Task 1 case only discriminates on Windows**
- `open: a source reached through a symbolic-link spelling opens ...` passes before and after the fix on Linux, because JS and native realpath agree there. On windows-latest it discriminates, and it passes after the fix.
- The other three Task 1 cases, the refusal case, the source assertion and the realPathNative cases, fail before the fix on Linux.

**8. [Note] Pushes and runs**
- The plan expected one push. I pushed `win/50-paths` three times, forward only, each time to carry a fix: bf00b389, 22f2e519 and 29bb9ff4.
- I started four probe runs.
- The pushes also started ci runs 50784565241 and 50786379169, plus one for 29bb9ff4. They are the full re-measure; this plan did not wait for them.

---

**Total deviations:** 4 auto-fixed (2 blocking, 2 bugs), 1 tooling note, 3 notes, and 1 human decision at a checkpoint.
**Impact on plan:** all were needed to keep the gates fresh and the tests truthful. There is no scope creep.

## Issues Encountered

- **The v3.0.0 C1 red.**
  - The cause is in a tagged release, so it could not be fixed there.
  - It was stopped under D-07 and returned as a checkpoint; the human's decision is recorded above.
  - The STATE blocker from 91b0fcac is resolved.
- **`/tmp` quota.**
  - Locally, `scripts/check-foundation-guards.test.ts` had 39 failures, each `Unknown system error -122` (EDQUOT), so they are environmental.
  - Its Ubuntu result comes from the ci runs on `win/50-paths`.
  - Every other touched file passes locally, run one vitest at a time.
- **check-flip-manifest.** `npm run check:flip-manifest` fails on an archived phase-33 path that is missing. This was there before and has nothing to do with this plan.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- Plans 50-04 to 50-06 can read the full ci runs on `win/50-paths` (50784565241, 50786379169, and the run for 29bb9ff4). They can use triage rows W50-T177 to W50-T183 and the other `open` rows.
- Remote `win/50-*` branches: only `win/50-paths` (deleted at phase close by plan 50-12).

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-21*

## Self-Check: PASSED

- FOUND: scripts/context-io.ts exports realPathNative and relBelowRoot; scripts/runnable-ref/upstream.ts embeds realPathNative; trace-render.ts and state-check.ts call `relBelowRoot(root, path)`
- FOUND commits on HEAD: b8190cbe, 1c8fde2e, 4f2f8548, bf00b389, 22f2e519, 8be104c0, 91b0fcac, 29bb9ff4, 744b2ef3
- Measured commits since 959c5eec: 9
- Task 3 verify 1 (probe 50805188863): exit 0. Verify 2 (start-run skips, with --allow-failed): exit 0
- `git diff --quiet f56198bc -- scripts/trace-model.ts`: exit 0
