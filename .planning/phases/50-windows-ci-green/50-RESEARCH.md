# Phase 50: Windows CI green - Research

**Researched:** 2026-12-20
**Domain:** Cross-platform path handling in a Node 22 / TypeScript tooling layer, GitHub Actions on `windows-latest`, vitest 4 triage, the release CI gate
**Confidence:** HIGH for the failure clusters and their root causes (read from the CI logs and the source this session); MEDIUM for the residual (about 250 reds) that the two big fixes will not touch; LOW where marked `UNKNOWN - verify`

## Summary

The Windows leg's reds are not spread across many causes. I parsed the full failure log of the Phase 50 start run (ci run 50643252681, head `10c7af8e`, the same code as local `main` HEAD `053c86d0`, since only `.planning/` changed after it). It has 1,143 failed tests in 48 files. Two product defects explain 888 of them (78%):

- **C1, 805 tests:** `compareTraceTree` composes paths as `` `${repoRoot}/${rel}` ``. The renderer's and state-check's readers then ask `isWithin(path, root)`, which compares strings with the host separator `\`. So on Windows every composed path is "not below the repository root". This hits `read-sites`, `state-check`, `trace-render`, `trace-freshness`, `progress-agreement`, `runnable-exit-contract`, `installer-cross-version`, and the whole `install --migrate` family (through the kit-source trace render).
- **C2, 83 tests:** `upstreamGitOpen` compares `resolve(git rev-parse --show-toplevel)` with `realpathSync(...)`. On windows-latest, git prints the long name (`C:/Users/runneradmin/...`), while the JS `fs.realpathSync` keeps the 8.3 short name (`C:\Users\RUNNER~1\...`). So every upstream source is "not the top of a git checkout". This hits `upstream-git`, `upstream`, `validate`, and the WIN-04 graft test.

Harness defects explain most of the rest that I sampled. The biggest is **C3, 18 tests**, the "pi-subagents" flag: `spawnBin` sets only `HOME` for a scratch home, and Node's `os.homedir()` reads `USERPROFILE` on Windows. So install reads the real runner home's `.pi/agent/settings.json`. Other harness defects are POSIX literal roots in tests, and parsers of printed commands that expect POSIX quoting.

`run-bounded.js` already works on Windows for the time limit and the process-tree kill: both pass on windows-latest in run 50643252681. Only the two "SIGTERM to run-bounded" tests fail, and Node documents why: on Windows, `subprocess.kill('SIGTERM')` terminates the target unconditionally, so no listener runs.

The Ubuntu `run-bounded` red is confirmed fixed by `38a2c937`. `test (ubuntu-latest)` concluded `success` in both later runs (50633908704 and 50643252681).

Making the leg "blocking" (D-01) is a code change, not just a timeout. `scripts/release-ci-gate.ts` has a single `REQUIRED_CI_JOB`. Its tests and three documents (the gate script, `release.yml` and `CONTRIBUTING.md`) are pinned to agree on that job and on the wait and timeout numbers, so all of them move together. The measured Windows leg times (2 h 09 m to 2 h 48 m over four runs) force the gate's wait above 170 minutes.

**Primary recommendation:** Fix C1 and C2 in the product first: one embedded "relative path below the root" helper in `scripts/context-io.ts`, and `realpathSync.native` on every side of each 8.3-sensitive comparison. Regenerate the embeds, then fix C3 in `spawnBin`. Re-measure on Windows through the new dispatch workflow, and only then triage the remaining reds file by file into `50-TRIAGE.md`. Change the release gate to a list of required jobs last, once the leg is green.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### What "blocking" means (WIN-02)
- **D-01:** "Blocking" means that the `release.yml` `ci-passed` gate also requires `test (windows-latest)` to have concluded `success` on the tagged commit, the same way it reads `test (ubuntu-latest)` today. A red or missing Windows leg stops a release. No required status check is added to the `protect-main` ruleset, and the direct-push flow to `main` is unchanged. Branch rules belong to Phase 51. — **Reversibility:** reversible — the gate's job list in one workflow file.
- **D-02:** Raise the `ci-passed` job's `timeout-minutes` above the Windows leg's measured run time, with margin (about 240 minutes). Making the suite faster stays in backlog 999.11 and is not done here.
- **D-03:** The Windows leg keeps the steps it runs today: build, typecheck, platform shapes, the Windows shape remainder, and vitest with e2e excluded. The freshness, build-parity and repo-gate steps stay Ubuntu-only, each for the line-ending reason recorded in `ci.yml`.

#### Skip policy (WIN-01)
- **D-04:** Every existing win32 skip site (131 skipped tests, about 60 sites, mostly in `install/install.test.ts`, `scripts/runnable-ref/upstream.test.ts` and `scripts/runnable-ref/state-check.test.ts`) is triaged like a failure. It stays with a recorded reason, or it is removed because the test can run on Windows. "Each remaining skip carries a recorded reason" covers the whole leg, not only skips added in Phase 50.
- **D-05:** A skip's reason lives in two linked places: a short reason with its triage id at the skip site (the skip message or a comment beside it), and the matching row in `50-TRIAGE.md`, which gives the kind (harness, product or platform) and the evidence.
- **D-06:** Product first. If the product behaves wrongly on Windows (for example a path compare that fails on an 8.3 short name such as `RUNNER~1`), fix the product. Skip only when the OS cannot provide what the test needs (the SeCreateSymbolicLink privilege, FIFOs). A skip never covers a product bug. 8.3 short names and drive-letter spellings count as product or harness work, never as platform skips.
- **D-07:** If a Windows product bug turns up that is too big for this phase, the executor records it in `50-TRIAGE.md` and stops for a named human. That person decides between fixing it in Phase 50 and a skip whose reason points to a new backlog item. The leg is never made green over such a bug without that decision.

#### Triage record and WINDOWS.md (WIN-01, WIN-05)
- **D-08:** The per-file triage lives in `.planning/phases/50-windows-ci-green/50-TRIAGE.md`. It is one table with these columns: test file, triage id, kind (harness, product or platform), root-cause cluster, outcome (the fix commit, or the skip reason), and the CI run the red was read from. It covers each failing file and each skip site. It is a planning artifact and does not ship.
- **D-09:** The triage baseline is the union of the files that were red in the 3.1.0 run (49498084134: 1,097 tests in 46 files) and in the Phase 50 start run on `main` HEAD. Each row names which run it came from. Compare by test name, not by count.
- **D-10:** WIN-05 means this: each `WINDOWS.md` row whose open question is a Windows OS behavior (for example an `unrun-verify` that waits for windows-latest, or the 33-09 Windows reds in rows 226 to 228) is marked fixed or waived, with the green run's id as evidence, or stays open with a stated reason. The rows are found by a derived scan of the ledger, not by a hand-picked list. Rows that are not about Windows are not touched. Status changes go through `gsd-tools windows fixed` and `gsd-tools windows waive`.

#### Windows feedback loop
- **D-11:** Add a manually started Windows-only workflow (`workflow_dispatch`, `windows-latest`, `npm ci`, build, then vitest over a list of test files given as an input). Executors start it with `gh` on a scratch branch and get a signal in minutes instead of hours. It never runs on push and no gate counts it. The full `ci` run on `main` is still the proof that counts.
- **D-12:** Executors may push to branches under the `win/50-*` prefix only, and may start only that dispatch workflow, without asking each time. Nothing reaches `main` outside the usual flow. The scratch branches are deleted when the phase closes.
- **D-13:** The dispatch workflow stays in the repository after Phase 50 as a documented tool for later Windows reds, since Phases 51 to 53 add tests.
- **D-14:** Phase 50 closes only on a `ci` run on `main` in which both `test (ubuntu-latest)` and `test (windows-latest)` pass. The Ubuntu `run-bounded.test.ts` red is in scope. If `38a2c937` already fixed it, confirm that from a run and record the result.

#### Carried constraints (from the roadmap and research, not re-asked)
- **D-15 [informational]:** Fix with one central path predicate (`path.join`, `path.relative` after `fs.realpathSync.native`, `fileURLToPath`, `pathToFileURL`). Do not normalize backslashes across the board in assertions, do not work around a long `TEMP` path, and keep the product CRLF tests.
- **D-16 [informational]:** No TypeScript 7 or vitest 5 upgrade. `typescript ~6.0.3` and `vitest ~4.1.x` stay, because a compiler change rewrites the committed `.js` and floods the freshness gate.
- **D-17 [informational]:** Locally, run vitest one suite at a time. Never run two suites at once, and tell subagents the same.
- **D-18 [informational]:** The role byte budget holds. Phase 50 should not need to touch role text, and no budget line is raised to reach green.

### Claude's Discretion
- The shape and module home of the central path predicate. Extend `scripts/posix-path.ts` or `install/user-file.ts` `canonicalPathSpelling`, or add a new module, after research.
- The order in which files and clusters are fixed, and the wave split.
- The name and input format of the dispatch workflow.
- The exact `ci-passed` timeout value, as long as it stays above the measured Windows leg time with margin.

### Folded Todos
- **`windows-test-job-red.md`**: decided. The job is made green and blocking, not dropped (D-01, D-14).
- **`windows-graft-check-45-06.md`**: this is WIN-04. The graft case in `scripts/upstream-git.test.ts` runs unskipped on Windows, and its result is recorded against 45-UAT test 5.

### Deferred Ideas (OUT OF SCOPE)
- Making the suite and the Windows leg faster (sharding, layers): backlog 999.11.
- A required status check on `main` in the `protect-main` ruleset: Phase 51 (branching model) territory, if wanted.
- Running the freshness and repo gates on Windows: not taken (D-03).
- Reviewed Todos (not folded): `2026-11-29-bound-agent-probes-after-second-oom-kill.md` (Phase 49), `2026-12-16-define-a-branching-model-with-multiple-options.md` (Phase 51), `47-red-team-other-hosts.md`, `47-wf17-claim-on-spawn.md` (Phase 53).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| WIN-01 | `test (windows-latest)` passes on `main`; every file that failed in the 3.1.0 run is triaged as harness, product or platform, with no bulk skips and a recorded reason for any skip | Failure-cluster map (§ Failure Clusters), the baseline union of 48 files (§ Triage Baseline), the skip-site inventory including about 16 silent `return` guards (§ Skip Sites), the C1/C2/C3 fixes (§ Architecture Patterns) |
| WIN-02 | The `windows-latest` test job is blocking once green | § Release Gate Change: `REQUIRED_CI_JOB` → a list, the wait and timeout numbers, the pinned tests and documents that move with it |
| WIN-03 | The `run-bounded.js` tests, including the process-tree kill, pass on `windows-latest` | § run-bounded on Windows: the time limit and tree kill already pass; the two SIGTERM tests are a documented platform limit; a likely `taskkill` PATH defect |
| WIN-04 | The 45-06 graft-protection test runs unskipped and passes on Windows, recorded against 45-UAT test 5 | The graft test is unskipped already and fails only through C2 (§ Failure Clusters); evidence needs per-test names (§ Pitfall 6); where the record goes (§ WIN-04 record) |
| WIN-05 | `.planning/WINDOWS.md` is reconciled from the green CI run, not by hand | § WINDOWS.md Reconciliation: derived scan (44 candidate rows), `gsd-tools windows fixed/waive` semantics (`fixed` takes no evidence argument) |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- The tooling layer is TypeScript compiled with `tsc` to **committed** `.js`. A freshness gate rebuilds the `.js` and fails on drift, so every `.ts` fix ships with its rebuilt `.js` in the same commit. Runnables get there through `npm run generate:runnable-embeds` (see Pattern 2).
- Dev/build dependencies are only `{typescript, vitest, @types/node}`. **No new npm package** (none is needed).
- Node 22+ is the floor. CI runs Node 22.24.0 on windows-latest `[VERIFIED: CI log 50643252681, "Found in cache @ C:\hostedtoolcache\windows\node\22.24.0\x64"]`.
- No fabrication: anything not observed is `UNKNOWN - verify`. Never fake a passing gate or a test result. This covers skips that hide failures.
- Voice discipline: clear plain English in role prompts and docs. Phase 50 should not touch role text (D-18).
- Installers are idempotent, additive and reversible. No change to install behavior is planned, but the C3 harness fix touches installer test support only.
- Brand: lowercase `grugops`.
- GSD workflow enforcement: edits happen through `/gsd-execute-phase`.
- User operating constraints for this phase: one vitest process at a time; the full suite needs more than 600 s, and `/tmp` quota errors (EDQUOT) are false failures; compare by test name; the researcher pushes nothing and triggers no CI. Executors may push only `win/50-*` and dispatch only the new workflow (D-12).

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Path containment for composed state paths (C1) | Tooling library (`scripts/context-io.ts`, embedded into runnables) | Runnables (`trace-render`, `state-check`) as callers | One boundary predicate already lives in `context-io.ts` and is embedded by generation; the fix belongs beside it |
| Canonical real path for compares with git output (C2) | Tooling library (`scripts/upstream-git.ts`, `scripts/context-io.ts`) | Runnable `upstream.js` (embedded) | The compare is in the authority; the runnable receives it by embed |
| Installer path spelling | Installer (`install/user-file.ts` `realTargetPath`, `canonicalPathSpelling`) | — | `install/` may not import `scripts/` (state-migrate module row rule); keep the installer's own canonicalizer |
| Test hermeticity (HOME / USERPROFILE) | Test harness (`install/installer-paths.test-support.ts`) | — | Harness defect, not product |
| Release blocking on Windows | CI gate script (`scripts/release-ci-gate.ts`) + `release.yml` | `CONTRIBUTING.md` | The gate reads CI results; three texts are pinned to agree |
| Fast Windows signal | GitHub Actions (`workflow_dispatch` workflow) | `gh` CLI | Not a gate (D-11) |
| Triage and ledger | Planning artifacts (`50-TRIAGE.md`, `.planning/WINDOWS.md` via `gsd-tools`) | — | Not shipped |

## Standard Stack

### Core (already in the repository, no change)
| Item | Version | Purpose | Why Standard |
|------|---------|---------|--------------|
| `node:path` (`join`, `resolve`, `relative`, `sep`) | Node 22 | Host-correct composition and containment | On win32, `resolve` turns `/` into `\` and gives a drive-qualified absolute path `[ASSUMED]`, the documented `path.win32` behavior |
| `fs.realpathSync.native` | Node 22 | Canonical real path. On windows-latest it **expands 8.3 short names** | `[VERIFIED: CI log 50643252681 line 5721 of the failure section: install's realTargetPath, which is canonicalPathSpelling(realpathSync.native(...)) per install/user-file.ts:384-390, recorded "C:/Users/runneradmin/AppData/Local/Temp/grugops-binding-LN3rXQ/before-move-18" for a target the test made under C:\Users\RUNNER~1\...]` libuv: "Windows uses GetFinalPathNameByHandleW" `[CITED: docs.libuv.org/en/v1.x/fs.html]` |
| `fs.realpathSync` (JS) | Node 22 | Portable resolver. It does **not** expand 8.3 names and "No case conversion is performed on case-insensitive file systems" | `[CITED: nodejs.org/docs/latest-v22.x/api/fs.json, fs.realpath]` and `[VERIFIED: CI log 50643252681, recover.test.ts:1605: realpathSync(folder) = "C:\Users\RUNNER~1\AppData\Local\Temp\grugops-recover-FYohU1\repo\.claude\worktrees\t1-retry-1", realpathSync(git top) = "C:\Users\runneradmin\AppData\Local\Temp\grugops-recover-FYohU1\repo\.claude\worktrees\t1-retry-1"]` |
| vitest | 4.1.8 (`~4.1.x`, D-16) | Test runner | `[VERIFIED: node_modules/vitest/package.json read this session]` |
| typescript | 6.0.3 (`~6.0.3`, D-16) | Compiler | `[VERIFIED: node_modules/typescript/package.json]` |

### Supporting (GitHub Actions, first-party only, already used in this repo)
| Action | Version pin style | Purpose | When to Use |
|--------|-------------------|---------|-------------|
| `actions/checkout` | `@v4` | Checkout in the dispatch workflow | Same as `ci.yml:43` |
| `actions/setup-node` | `@v4`, `node-version: 22`, `cache: npm` | Node in the dispatch workflow | Same as `ci.yml:55` |
| `actions/upload-artifact` | `@v4` | Upload the vitest JSON report from the dispatch run (and optionally from `ci.yml`) | Already used at `packed-install.yml:64` |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Fix at the product's boundary (C1 helper, C2 native realpath) | Canonicalize every test temp dir with `realpathSync.native(mkdtemp(...))` | Rejected. It makes the suite green by hiding the product's 8.3 defects, the same smell as blanket backslash normalization (D-06, D-15) |
| A new helper embedded from `context-io.ts` | Change `compareTraceTree`'s IO interface to take repository-relative paths | Also correct, but it touches the pure model, both runnables and the model's tests. The helper is smaller and keeps `trace-model.ts` free of imports |
| Parsing the CI log for test names | vitest JSON reporter artifact | The log names tests only for failing files (Pitfall 6); JSON names every test with its status |

**Installation:** none. No package is added.

## Package Legitimacy Audit

Not applicable: this phase installs no external package. The workflows use only first-party `actions/*` actions this repository already uses.

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Failure Clusters (start run 50643252681, Windows job 156268015167)

Derived by parsing the job log (`gh run view 50643252681 --job 156268015167 --log`, ANSI stripped). Each `FAIL` block in the "Failed Tests 1143" section was classified by the first matching signature anywhere in the block. `[VERIFIED: CI log, parsed this session]`

| Cluster | Signature in the block | Tests | Kind (proposed) | Root cause (source read this session) |
|---------|------------------------|-------|-----------------|----------------------------------------|
| C1 | `is not below the repository root` | 805 | product | `scripts/trace-model.ts:721` `const at = (rel: string): string => \`${repoRoot}/${rel}\`;` feeds `relOfPath` (`scripts/runnable-ref/trace-render.ts:1283-1284`) and `readTraceText` (`scripts/runnable-ref/state-check.ts:3134`), which call `isWithin` from `scripts/context-io.ts:2278-2281`: `const prefix = boundary.endsWith(sep) ? boundary : \`${boundary}${sep}\`; return real === boundary \|\| real.startsWith(prefix);` On win32 `sep` is `\`, and the composed path has `/` after the root |
| C2 | `is not the top of a git checkout` | 83 | product | `scripts/upstream-git.ts:248` `real = realpathSync(resolve(root, source.path));` and `:265-266` `if (top.status !== 0 \|\| resolve(upstreamGitText(top)) !== real)`. git gives the long name and JS realpath keeps `RUNNER~1` |
| C3 | `the pi-subagents package, and it is not declared` | 18 | harness | `install/installer-paths.test-support.ts:467` `if (opts.home !== undefined) env.HOME = opts.home;` sets no `USERPROFILE`. `os.homedir()` "On Windows, it uses the USERPROFILE environment variable if defined" `[CITED: nodejs.org/docs/latest-v22.x/api/os.json]`. The same file's `hermeticEnv` already does it right, at line 501: `{ HOME: home, USERPROFILE: home, PATH: binDir, ... }` |
| C4 | both `runneradmin` and `RUNNER~1` in one block | 12 | product or harness, per site | 8.3 long and short spellings of one directory compared as strings |
| C9 | `C:/Users` with forward slashes (residual after C1–C4) | 67 | mostly harness | Printed-command parsers and expected strings built in one spelling; per site |
| C5/C6 | `EPERM` / `ENOENT` | 13 | per site | `EPERM rename` (read-sites ×3, recover ×2); the OpenCode `opencode.json` ENOENT looks like C3 (the kit is not under `homedir()`) `[ASSUMED]` |
| C7/C8/C10 | timeout / `EINVAL` / SIGTERM 143 | 3 | harness / platform / platform | `check-role-rules` 180 s timeout; `claim.test.ts` `mkdir 'a\|b c'` (NTFS forbids `\|`); run-bounded SIGTERM |
| other | none of the above | 142 | unclassified | Mostly in agents-record (35), upstream (16), state-check (16), note-read-sites (15), opencode-permission (10), kit-route (7). Some are probably C1/C2/C3 hidden behind status-only messages. **Re-measure after the C1–C3 fixes before triaging these** |

Per file, the biggest: `read-sites` 451 (447 C1), `state-check` 214 (198 C1), `trace-render` 98 (95 C1), `upstream` 80 (62 C2), `agents-record` 56, `install` 40 (14 C3, 6 C1), `opencode-permission` 18, `note-read-sites` 15, `upstream-git` 14 (all C2), `target-rules` 13.

Samples read from the "other" and C9 groups:
- `scripts/upstream-model.test.ts:403-417` uses `const ROOT = "/r/product";`, a POSIX literal. On win32 `resolve("/r/product", "design-package")` is drive-qualified, so `isWithin` is false. **Harness.**
- `hooks/admission-guard.test.ts:152` and `scripts/context-io.test.ts:4233` build an "undeterminable home" by blanking `HOME`. On Windows `homedir()` reads `USERPROFILE`, "Otherwise it uses the path to the profile directory of the current user" `[CITED: Node os docs]`, so the home stays determinable. **Platform** (Windows cannot make an undeterminable home this way), or harness if `USERPROFILE` blanking is enough: `UNKNOWN - verify` on the dispatch runner.
- `install/agents-record.test.ts` H0–H3 (harness premise): `printedCommand` (`installer-paths.test-support.ts:636`) does not recognize the test's own Windows-spelled command text. **Harness.**
- `scripts/context-io.test.ts` "isWithin: a root ending in the separator…" and "on a root of `/`": POSIX-literal roots. **Harness**, or platform where the case is about `/` as a root.

### Triage Baseline (D-09)

`[VERIFIED: both logs parsed this session]`
- 3.1.0 run 49498084134 (head `f35dd658`): `Tests 1097 failed | 14682 passed | 106 skipped (15885)`, 46 files.
- Start run 50643252681 (head `10c7af8e`): `Tests 1143 failed | 15302 passed | 131 skipped (16576)`, 48 files.
- **Union = 48 files.** The two files only in the start run are `scripts/runnable-ref/recover.test.ts` and `scripts/runnable-ref/run-bounded.test.ts`, both added by Phase 49. No file is red only in 3.1.0.
- By test name, 2 names are red only in 3.1.0, both in `state-check.test.ts`: "an in-root link at .grugops/queue is exactly one move-only-unlisted finding…" and "the four committed programs in one directory, a clean repository with the marker…". 48 names are red only in the start run: state-check 25, read-sites 10, recover 7, install 4, run-bounded 2.
- Local `main` (`053c86d0`) differs from `10c7af8e` only under `.planning/`, so run 50643252681 qualifies as "the Phase 50 start run on main HEAD" for the tooling code. The planner may confirm or ask for a fresh run.

## Architecture Patterns

### System Architecture Diagram

```
                 executor edits .ts (authority)
                          │
                          ▼
     npm run generate:runnable-embeds  ──►  scripts/runnable-ref/*.ts regions + RUNNABLE_SET_STAMP
                          │                         │
                          ▼                         ▼
                       tsc build  ──────────►  committed .js (scripts/**, install/**, hooks/**)
                          │
          ┌───────────────┴─────────────────┐
          ▼                                 ▼
 local: ONE vitest file at a time    push win/50-<topic> ──► gh workflow run windows-probe.yml --ref win/50-<topic> -f files="..."
 (Linux: catches regressions only)          │                         │
                                            │                         ▼
                                            │            windows-latest: npm ci → build → vitest <files>
                                            │                         │  (JSON report artifact + log)
                                            │                         ▼
                                            │            read by name → 50-TRIAGE.md row (fix commit / skip reason)
                                            ▼
                         usual flow to main ──► ci.yml push run: test (ubuntu-latest) + test (windows-latest)
                                                              │
                                     both green ──────────────┤
                                                              ▼
                       release.yml ci-passed: every REQUIRED_CI_JOBS job on the tagged SHA concluded success
                                                              │
                                                              ▼
                       WINDOWS.md reconcile (gsd-tools windows fixed/waive), 45-UAT test 5 record, phase close (D-14)
```

### Pattern 1: One embedded "relative below the root" helper (fixes C1)
**What:** Add one exported function to `scripts/context-io.ts`, next to `isWithin`. It takes a root and a path composed under it, normalizes the path with `node:path` `resolve`, asks the existing `isWithin`, and returns the `/`-joined repository-relative path, or null. `relOfPath` (trace-render) and `readTraceText` (state-check) call it instead of their two hand-written copies of the same three lines.
**Why here:** `context-io.ts` is already an embed authority for both runnables (`scripts/generate-runnable-embeds.ts`, rows at lines 398 and 457). Its imports are `node:` modules, so the embed generator accepts it. `trace-model.ts` stays import-free.
**Example (shape, not final code):**
```typescript
// scripts/context-io.ts — beside isWithin (context-io.ts:2278-2281)
/** The `/`-joined path of `composed` below `root`, or null when it is not strictly below it. */
export function relBelowRoot(root: string, composed: string): string | null {
  const p = resolve(composed);               // win32: "/" becomes "\", the drive is kept
  if (p === root || !isWithin(p, root)) return null;
  return relative(root, p).split(sep).join("/");
}
```
(`relative` would join the existing `node:path` import at `context-io.ts:62`, which today reads `import { basename, dirname, isAbsolute, join, parse, resolve, sep } from "node:path";`. The function name is `[ASSUMED]`, the planner's choice.)

### Pattern 2: Change an authority, then regenerate, rebuild and commit both
`package.json:83` reads `"generate:runnable-embeds": "tsc --outDir .tmp-build && node scripts/generate-runnable-embeds.js && npm run build"` `[VERIFIED: package.json read]`. Any change to an embedded authority (`context-io.ts`, `upstream-git.ts`, `trace-model.ts`, ...) changes `RUNNABLE_SET_STAMP` in **every** runnable region, so all `scripts/runnable-ref/*.ts` and `.js` and `install/state-migrate.ts` move in one commit. The committed `.js` sits beside its `.ts` (`tsconfig.json`: `"outDir": "./"`, `"newLine": "lf"`). Hosts receive it as `tools/grugops/*.js`. The Ubuntu `npm run freshness` step (`ci.yml:81-83`) fails on any `.ts` committed without its regenerated region or `.js`.

### Pattern 3: `realpathSync.native` on every side of a comparison (fixes C2, C4)
**What:** When a path is compared with a path from another source (git output, the installer's recorded target, a `--root` argument), canonicalize **both** sides with the same native call. For C2 in `upstreamGitOpen`, that means `real`, the git top-level, and the `root` that `isWithin(real, root)` is asked against.
**Existing canonicalizers (reuse, do not add a third):**
- Scripts and runnables: `canonicalDirectoryPath` in `scripts/context-io.ts:5400` (private today; its ladder is native, then portable, then deepest existing ancestor). Export it, or add a small exported native-realpath wrapper beside it, and embed it into `upstream.ts`.
- Installer: `realTargetPath` / `realPathThroughExisting` (`install/user-file.ts:384-424`), which `install/path-spelling-census.test.ts` already requires as the only real-path calls in installer modules.
**Drive-letter case:** libuv warns of "Inconsistent casing when using drive letters" `[CITED: docs.libuv.org]`. `canonicalPathSpelling` upper-cases the drive (`install/user-file.ts:333`), and the scripts side needs the same rule if a compare can mix `c:` and `C:` (`UNKNOWN - verify` whether any compare can).

### Pattern 4: Harness home hermeticity (fixes C3)
In `spawnBin`, when `opts.home` is given, set `USERPROFILE` too, as `hermeticEnv` does at line 501. Check other harness helpers that set only `HOME` (grep `env.HOME =` and `HOME: ` in `*.test.ts` and `*.test-support.ts`).

### Pattern 5: The dispatch workflow (D-11, D-13)
```yaml
# .github/workflows/windows-probe.yml  (name is the planner's choice)
name: windows-probe
on:
  workflow_dispatch:
    inputs:
      files:
        description: "Space-separated test files, e.g. scripts/upstream-git.test.ts install/install.test.ts"
        required: true
        type: string
      name_filter:
        description: "Optional vitest -t filter"
        required: false
        type: string
permissions:
  contents: read
jobs:
  probe:
    runs-on: windows-latest
    timeout-minutes: 180
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0          # some suites read history (ci.yml:51 comment)
          persist-credentials: false
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - name: Vitest on the named files
        shell: bash
        env:
          FILES: ${{ inputs.files }}
          NAME_FILTER: ${{ inputs.name_filter }}
        run: |
          set -euo pipefail
          read -ra list <<< "$FILES"
          for f in "${list[@]}"; do
            [[ "$f" =~ ^[A-Za-z0-9_./-]+\.test\.ts$ ]] || { echo "refused: $f"; exit 2; }
          done
          args=(run --exclude '**/scripts/e2e/**' --reporter=default --reporter=json --outputFile.json=vitest-report.json)
          [[ -n "$NAME_FILTER" ]] && args+=(-t "$NAME_FILTER")
          npx vitest "${args[@]}" "${list[@]}"
      - if: always()
        uses: actions/upload-artifact@v4
        with:
          name: vitest-report
          path: vitest-report.json
```
- Inputs reach the script only through `env:`. That is the same rule `scripts/release-workflow.test.ts` holds for `release.yml` (no workflow expression inside `run:`).
- `shell: bash` is Git Bash on the Windows runner `[ASSUMED]`, which `packed-install.yml` and other workflows on windows-latest commonly use. Verify on the first dispatch.
- Start: `gh workflow run windows-probe.yml --ref win/50-<topic> -f files="..."`. Then `gh run list --workflow windows-probe.yml --branch win/50-<topic> -L 1`, `gh run watch <id>`, and `gh run download <id> -n vitest-report`.
- The local `gh` token holds `repo` and `workflow` scopes `[VERIFIED: gh auth status]`. `workflow` is needed to push a branch that changes a workflow file.

### Anti-Patterns to Avoid
- **Canonicalizing test temp dirs to the long form to make 8.3 compares pass.** It hides C2-type product bugs (D-06).
- **Replacing `\` with `/` in assertions across the board** (D-15). Spell the expected value with the same product function that spells the actual value (the `installer-paths.test-support.ts:334-343` rule: expected recorded values come from `realTargetPath`).
- **`if (process.platform === "win32") return;` inside a test body.** It reports a pass. Use `it.skipIf(...)` or `ctx.skip(true, "W50-…: reason")` (Skip Sites below).
- **Mixing JS and native realpath on the two sides of a containment test.** See Pitfall 1: it fails open.
- **Bulk `describe.skipIf(win32)` over a file.** Forbidden by WIN-01.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| "Is this path below the root" for composed paths | A third string-prefix copy in each runnable | One exported helper in `context-io.ts`, embedded by `generate:runnable-embeds` | The repo already has 7 embedded copies of `isWithin` generated from one source; a hand copy in a runnable is refused by the embed design |
| 8.3 / case canonical spelling | Regex on `~1` or lower-casing | `realpathSync.native` (scripts: `canonicalDirectoryPath`; installer: `realTargetPath`) | The OS knows the long name; a regex cannot (`RUNNER~1` maps to `runneradmin` only by the filesystem) |
| Windows process-tree kill | Pid walking, `wmic` | `taskkill /PID <pid> /T /F` (already in `run-bounded.ts:652`) | Already passes on windows-latest |
| Test-name comparison across runs | Counting `FAIL` lines | vitest JSON reporter (`--reporter=json --outputFile.json=…`) | Statuses `passed`, `skipped`, `failed` and `fullName` per test `[VERIFIED: local probe, vitest 4.1.8]` |
| Ledger status edits | Hand-editing `WINDOWS.md` | `gsd-tools windows fixed <id>` / `waive <id> "<reason>"` | The file carries a JSON fence and frontmatter counts that the tool checks for agreement (`broken-windows.cjs:570-598`) |

## Skip Sites (D-04, D-05)

Source inventory (git grep this session, excluding `scripts/e2e/**`) `[VERIFIED: codebase grep]`:
- `it/describe.skipIf(...)` conditions that are true on win32 include `process.platform === "win32"` (23 sites), `ON_WINDOWS` (4, `scripts/upstream-git.test.ts:129`), `WIN` (2), `CHMOD_SKIP` (14), `LINK_SKIP` (5), `CR02_SKIP` (5), `LINUX_SKIP` (8), `MEMORY_SKIP` (8), `POSIX_SKIP` (3), `IN11_MODE_SKIP` (4), `NO_SCRIPT_BINARIES` (10) and `!canSymlink` (3), plus mixed forms. Not all are Windows-only: `IS_ROOT` and `RUNS_AS_ROOT` are not.
- **About 16 silent passes:** `if (process.platform === "win32") return;` in test bodies, at `install/install.test.ts` lines 3213, 3259, 3292, 3334, 3367, 5679, 5875, 5915, 5968, 6136, 6164 and 6322 (12, five of them commented "SeCreateSymbolicLink"), and `scripts/kit-model.test.ts` lines 596, 628, 702 and 792 (4). They count as **passed**, not skipped, so the 131 skip count does not include them. Triage them as skip sites, and convert each one that stays into a real skip.
- The default CI reporter shows skipped tests (`↓`) only for files that also failed. 86 `↓` lines are in the start-run log against 131 skipped, so the log alone cannot list every skip. **Use the JSON report from a dispatch run of the skip-heavy files to list them by name.**
- **Reason at the site:** `ctx.skip(cond, "W50-T0xx: reason")` prints the note in the verbose reporter: `↓ b.test.js > g2 > ctx skip with note 1ms [W50-T002: no FIFO on Windows]` `[VERIFIED: local probe, vitest 4.1.8]`. The JSON report does not carry the note (`"meta":{}`). `it.skipIf` carries no note, so keep a `// W50-T0xx: reason` comment beside it (D-05 allows either).

## run-bounded on Windows (WIN-03)

On windows-latest in run 50643252681, `scripts/runnable-ref/run-bounded.test.ts` reported `(63 tests | 2 failed | 19 skipped)` `[VERIFIED: CI log]`:
- **Pass:** "--time 2 on a command that never ends exits 124 …" (2164 ms) and "a grandchild the command started is gone after the stop (the group is killed, nothing by name)" (2123 ms). These are the time limit and the process-tree kill through `taskkill /T /F`.
- **Fail (×2):** "the default route / the no-scope route: SIGTERM kills the child and run-bounded exits 143…", with `expected null to be 143`. Node: "On Windows, where POSIX signals do not exist, the signal argument will be ignored except for 'SIGKILL', 'SIGTERM', 'SIGINT' and 'SIGQUIT', and the process will always be killed forcefully and abruptly (similar to 'SIGKILL')", and "'SIGTERM' is not supported on Windows, it can be listened on." `[CITED: nodejs.org/docs/latest-v22.x/api/child_process.json, process.json]`. **Kind: platform.** A product residual follows from it: on Windows, an external stop of run-bounded leaves its command running, because no listener runs and Node has no job object. Record it in the `run-bounded.ts` header (which today says "the Windows branch is not run in this repository's tests (Windows CI is phase 50, WIN-03)", now stale) and in `docs/usage.md:38` ("on macOS and Windows `UNKNOWN - verify`").
- **Likely product defect (new):** "with systemd-run off PATH, --time 2 still stops the command with exit 124" passed on Windows but took **7072 ms**, against 2164 ms on the default route. 7072 ≈ 2 s + `REAP_GRACE_MS` (`run-bounded.ts:467`: `const REAP_GRACE_MS = 5_000;`). The test sets `PATH` to an empty folder, and `stopTree` runs `nodeChild.spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], …)` (`run-bounded.ts:652`) by bare name. So `taskkill` was probably not found, the child was not killed, and run-bounded exited through the grace fallback, leaving the child running `[ASSUMED: inferred from timing]`. Fix: call `taskkill.exe` by an absolute path under `%SystemRoot%\System32`, and extend that test to assert the child is gone on Windows. It is also a PATH-hijack hardening (Security Domain).
- The 19 skips (memory scope, `LINUX_SKIP`, `POSIX_SKIP` "Windows looks for nothing left running (phase 50, WIN-03)") need triage ids and reasons. Product text at `run-bounded.ts:950` refuses `--check-left`/`--stop-left` on Windows by design.
- The research flag "a Windows PowerShell time-limit form needs a live check" is **superseded.** Phase 49 shipped `run-bounded.js`, whose Windows time limit is now observed passing on windows-latest. No PowerShell form is needed. Record this rather than run a PowerShell probe.

## Release Gate Change (WIN-02, D-01, D-02)

Current values `[VERIFIED: files read this session]`:
- `scripts/release-ci-gate.ts:163` `export const REQUIRED_CI_JOB = "test (ubuntu-latest)";`
- `scripts/release-ci-gate.ts:169` `export const DEFAULT_TIMEOUT_MINUTES = 90;`
- `scripts/release-ci-gate.ts:172` `export const MAX_TIMEOUT_MINUTES = 110;`
- `.github/workflows/release.yml:169` `    timeout-minutes: 120`
- `scripts/release-ci-gate.test.ts:51-54` pins `"test (ubuntu-latest)"`, `90`, `110`
- `scripts/release-workflow.test.ts:635` `expect(job).toContain("    timeout-minutes: 120");` and `:669` `expect(timeout).toBeGreaterThanOrEqual(MAX_TIMEOUT_MINUTES + 5);`
- `scripts/release-workflow.test.ts` "every 'up to N minutes' in <file> names DEFAULT_TIMEOUT_MINUTES" across `release-ci-gate.ts`, `release.yml` and `CONTRIBUTING.md`, plus the re-run-cause wording checks. `CONTRIBUTING.md:134-231` names `test (ubuntu-latest)` about ten times.
- `scripts/release-ci-gate.test.ts` lines 176, 258, 263, 395-414 and 844-845 currently assert that a **windows failure is ignored**. These must be rewritten to the new rule, not deleted.
- `scripts/release-workflow.test.ts:676-679` `ubuntuTestJobName(CI)` must equal `REQUIRED_CI_JOB`. Add the windows twin.

Measured Windows leg durations `[VERIFIED: gh run view --json jobs]`: 49498084134 2 h 09 m; 50553260266 2 h 48 m; 50633908704 2 h 31 m; 50643252681 2 h 23 m (vitest alone `Duration 8530.85s`). Ubuntu: 53 to 71 minutes.

**Numbers:** `ci-passed` `timeout-minutes: 240`, `MAX_TIMEOUT_MINUTES` 230 and `DEFAULT_TIMEOUT_MINUTES` about 220 keep `MAX + 5 ≤ timeout` and leave about 50 minutes over the slowest observed leg. The gate waits on the **tag-push** ci run, which starts only when the tag is pushed, so the wait must cover a whole Windows leg from zero. GitHub's job default and maximum is 360 minutes: "The maximum number of minutes to let a job run before GitHub automatically cancels it. Default: 360" `[CITED: docs.github.com workflow-syntax, jobs.<job_id>.timeout-minutes]`. **Re-measure after C1 is fixed**: about 760 tests that fail fast today will run their full bodies (on Ubuntu, read-sites takes 50 s, state-check 29 s and trace-render 22 s, so the added time is likely minutes, not hours) `[ASSUMED]`.

**Verdict logic:** generalize `REQUIRED_CI_JOB` to `REQUIRED_CI_JOBS = ["test (ubuntu-latest)", "test (windows-latest)"]`. A listed push run on the SHA that completed without **either** job fails, as today. A run where either job is not complete waits. The pass needs every required job in every counted run to have concluded `success`. The pass-invariant throw stays.

## WINDOWS.md Reconciliation (WIN-05, D-10)

- Ledger header: `open_count: 260`, `waived_count: 28`, `fixed_count: 50`, `total_count: 338` `[VERIFIED: .planning/WINDOWS.md:1-8]`.
- A derived scan (description or file matching `/windows|win32|windows-latest|RUNNER~1|8\.3|USERPROFILE|taskkill/i`) gives **44 candidate rows** today, including 89, 100, 108, 109, 115, 158, 160, 163, 186, 193, 211-213, 226-237, 253, 260, 269, 270, 274, 305 and 315-322, 333-337 `[VERIFIED: scan this session]`. Some match only by mention (211-213 are live-lane rows) and must be judged "is the open question a Windows OS behavior" row by row. Keep the scan command and its output in the phase directory so the set is derived, not hand-picked.
- `gsd-tools windows fixed <id>` takes **only the id** and records `status: fixed` and `resolved_at`, with no reason field (`~/.claude/gsd-core/bin/lib/broken-windows.cjs` `markFixed`). `waive <id> "<reason>"` requires a non-empty reason. So the green run id for a **fixed** row cannot go into the ledger row. Put it in `50-TRIAGE.md` (or a reconciliation table in the phase directory), keyed by ledger id. See Open Question 3.
- Hand-editing `WINDOWS.md` is unsafe: the tool re-checks frontmatter counts against the entries and refuses a ledger that disagrees (`broken-windows.cjs:594-598`).

## WIN-04 record

- The graft case is already unskipped: `scripts/upstream-git.test.ts:285` `it("descends: a .git/info/grafts file cutting the parent still gives descendant; plain git is fooled", () => {`. On Windows it fails only through C2 (block at line 16484 of the start-run failure section: `../design is not the top of a git checkout`).
- Ancestry runs with `{ GIT_GRAFT_FILE: devNull }` (`scripts/upstream-git.ts:494`); on Windows `os.devNull` is `\\.\nul` `[ASSUMED]`. Whether Git for Windows 2.56.1 opens `\\.\nul` as the graft file is `UNKNOWN - verify`. If it cannot open it, git sees no graft file, so the protection still holds, but that is inferred, not observed. The test's own control (plain git is fooled) proves git still honors `info/grafts`. Git's BreakingChanges page puts graft removal in Git 3.0, with "no planned release date" `[CITED: git-scm.com/docs/BreakingChanges]`. Runner git is `git version 2.56.1.windows.2` `[VERIFIED: CI log]`.
- **Record against** `.planning/milestones/v3.1-phases/45-traceability-build-requests-and-architecture-as-input/45-UAT.md` § "### 5. Windows ancestry graft protection (45-06 A6)", which today says `result: skipped`. Record the CI evidence (run id, job id, the test's pass by name). Do not write a human acceptance: the result is CI evidence, not a named human's sign-off. Back up and diff the archived file before any tool rewrites it.

## Common Pitfalls

### Pitfall 1: Native realpath on one side only makes a containment check fail open
**What goes wrong:** If `real` becomes `realpathSync.native(...)` (`C:\Users\runneradmin\...`) but `root` stays JS `realpathSync` (`C:\Users\RUNNER~1\...`), then `isWithin(real, root)` in `upstreamGitOpen` ("resolves inside the product repository") is false for a source that **is** inside the repository. The safety refusal goes silent.
**How to avoid:** Canonicalize `root` and every compared path with the same function. Add a Windows test where the source lies inside the root and the root is given in 8.3 form.
**Warning signs:** a C2 fix that touches only one `realpathSync` call.

### Pitfall 2: Pushing `win/50-*` starts a full `ci` run every time
**What goes wrong:** `ci.yml` triggers on `push:` with no branch filter (`ci.yml:23-25`), so each scratch push spends about 3 h 20 m of runner time on two legs plus packed-install, and lists red runs.
**How to avoid:** Open Question 1. Do **not** add only `branches-ignore`: "If you define only `tags`/`tags-ignore` or only `branches`/`branches-ignore`, the workflow won't run for events affecting the undefined Git ref" `[CITED: docs.github.com workflow-syntax]`. That would stop the tag-push ci run the release gate waits for. Do not use `[skip ci]` in commits that can reach `main`: skip instructions apply to `push` events and read the pushed head commit `[CITED: docs.github.com skip-workflow-runs]`.

### Pitfall 3: The dispatch workflow cannot run until it is on `main`
"This event will only trigger a workflow run if the workflow file exists on the default branch." `[CITED: docs.github.com events-that-trigger-workflows, workflow_dispatch]`. Executors may not push `main` (D-12), so plan a human checkpoint: the workflow file reaches `main` through the usual flow before any dispatch. Inputs: at most 25 top-level properties and 65,535 characters `[CITED: same page]`.

### Pitfall 4: An embedded-authority edit moves every runnable
A change in `context-io.ts`, `upstream-git.ts` or `trace-model.ts` changes `RUNNABLE_SET_STAMP` in all runnable regions and `install/state-migrate.ts`. Run `npm run generate:runnable-embeds`, then commit every moved `.ts`/`.js`. Do the C1 and C2 authority edits in one wave, or regenerate per commit. Never hand-edit a region.

### Pitfall 5: Adding a module or test module moves pinned counts
`scripts/check-foundation-guards.test.ts` pins module and test-module counts with dated provenance comments (for example "92 -> 93 (plan 46-13 …) Re-derived rather than incremented: `ls scripts/*.test.ts | wc -l`"). A new `scripts/*.ts` or `scripts/*.test.ts` (for example a skip census test) moves the pin, and the comment pattern must be followed. Keep a triage-derivation script in the phase directory, not in `scripts/`, unless it is meant to ship.

### Pitfall 6: A green CI log names no passing test
For a file that passes, the default reporter prints only `✓ scripts/upstream-git.test.ts (20 tests) 1494ms`, with no test names `[VERIFIED: Ubuntu log 50643252681]`. "WIN-04 passed", and "the test this WINDOWS.md row names passed in the green run", cannot be read by name from the counting run's log. Options: add the JSON reporter and an artifact upload to the `ci.yml` vitest step (Open Question 2), or accept file-level evidence plus the source fact that the case is unconditional.

### Pitfall 7: The Windows checkout is on `D:`, `TEMP` on `C:`
The workspace is `D:\a\grugops\grugops` and `TEMP` is `C:\Users\RUNNER~1\AppData\Local\Temp` `[VERIFIED: CI log]`. `path.relative` across drives returns an absolute path, and a rename across drives fails (EXDEV). The C1 helper must treat an absolute result from `relative` as "not below". `isWithin` already does, because the prefix differs.

### Pitfall 8: Time to green is dominated by Windows round trips
A full Windows leg is about 2.5 h. Use the dispatch workflow with the specific files of a cluster. The slowest Windows files (`ledger-provenance` 18.3 min, `installer-write-set` 17.1, `check-diff-disposition` 13.5, `install` 11.6) belong in a dispatch only when they are the subject.

### Pitfall 9: The CRLF worry does not apply here
`.gitattributes` pins all committed text to LF (`install/*.js text eol=lf`, `scripts/**/*.js text eol=lf`, "Pin ALL remaining committed text sources to LF"). No Windows red in the start run is a line-ending red. The product CRLF tests (for example `upstream.test.ts` "a clone with core.autocrlf=true and `* text eol=crlf`") stay (D-15).

## Code Examples

### C3 harness fix (shape)
```typescript
// install/installer-paths.test-support.ts:467 today:
//   if (opts.home !== undefined) env.HOME = opts.home;
if (opts.home !== undefined) {
  env.HOME = opts.home;
  env.USERPROFILE = opts.home; // os.homedir() reads USERPROFILE on Windows (Node os docs)
}
```

### C2 product fix (shape; the canonicalizer's name is the planner's choice)
```typescript
// scripts/upstream-git.ts:248 and :265-266 today use realpathSync and resolve(gitTop) !== real.
real = canonicalRealPath(resolve(root, source.path));                // native, expands RUNNER~1
const topReal = canonicalRealPath(resolve(upstreamGitText(top)));    // git prints the long name
if (top.status !== 0 || topReal !== real) upstreamGitUnknownBecause(/* unchanged message */);
// and `root` passed in must come from the same canonicalizer (Pitfall 1).
```

### Reading a dispatch result by name
```bash
gh run download <run-id> -n vitest-report -D /tmp/claude-1000/s/<session>/scratchpad/w50
node -e 'const j=require(process.argv[1]); for (const f of j.testResults) for (const a of f.assertionResults) if (a.status!=="passed") console.log(a.status, f.name, ">", a.fullName)' <dir>/vitest-report.json
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| PowerShell `Start-Process` + `Wait-Process -Timeout` as the Windows probe limit (research flag) | `run-bounded.js` with `taskkill /T /F` | Phase 49 (2026-12) | The flag is superseded; Windows time limit observed passing |
| Windows leg ignored by the release gate (CAP-02, HOST-02) | Gate requires both legs (D-01) | This phase | Gate code, tests, `release.yml`, `CONTRIBUTING.md` move together |
| Windows leg "scoped to the SC-2 atomicity proof" (`ci.yml` header comments) | Full suite blocking | This phase | Update the stale `ci.yml` comments, including the `packed-install` note "The windows-latest leg … stays out of scope for Phase 46 (CAP-02)" |

Historical note: on 2026-10-07 (run 37733716975, phase 34) the Windows leg was down to 7 reds in 4 files (`WINDOWS.md` row 316). The 1,100 reds since then came from later phases (37 trace runnables, 44-45 upstream), so C1 and C2 are regressions from new code, not old debt `[VERIFIED: WINDOWS.md rows 316-319 read]`.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | On win32, `path.resolve` turns `/` into `\` and keeps the drive, so the C1 helper normalizes composed paths | Pattern 1 | C1 fix incomplete; caught on the first dispatch |
| A2 | `shell: bash` (Git Bash) is available on windows-latest for the dispatch script | Pattern 5 | Script fails at once; switch to a `node -e` launcher |
| A3 | The 7072 ms empty-PATH run means `taskkill` was not found and the child was left running | run-bounded | If wrong, the absolute-path change is hardening only; an assertion on the child's pid settles it |
| A4 | Many of the 142 "other" reds are C1, C2 or C3 hidden behind status-only messages | Failure Clusters | More triage work than planned; re-measure before planning per-file waves |
| A5 | Post-C1 Windows leg time grows by minutes, not hours | Release Gate | A 240-minute `ci-passed` may need raising; re-measure |
| A6 | `os.devNull` is `\\.\nul` on Windows, and Git for Windows either opens it or ignores an unopenable graft file | WIN-04 | The graft test still decides by observation; no silent pass |
| A7 | The OpenCode `opencode.json` ENOENT reds are C3 (the kit is not under `homedir()`) | Failure Clusters | Separate product triage |

## Open Questions

1. **How should scratch pushes to `win/50-*` avoid starting the full `ci` run?**
   - What we know: `ci.yml` runs on every push. `branches-ignore` alone would stop tag runs (Pitfall 2).
   - Options: (a) `on: push: branches-ignore: ['win/**']` **together with** `tags: ['**']`; (b) a job-level `if:` that skips on `refs/heads/win/` (but a skipped job seen on a SHA that is later tagged could trip the gate's "concluded other than success" rule); (c) accept the cost.
   - Recommendation: (a), behind a human decision, since it edits `ci.yml` triggers, which D-03 does not cover. Test that a tag push still starts `ci`.
2. **Should the counting `ci.yml` vitest step emit a JSON report artifact?** It is needed to show WIN-04 and the WIN-05 rows passed **by name** in the green run (Pitfall 6). It adds a reporter flag and one `upload-artifact` step to both legs. The existing `toContain("npx vitest run --exclude '**/scripts/e2e/**'")` assertion (`check-foundation-guards.test.ts:12842`) still holds if the flags are appended. Recommendation: do it, with a human confirming it is in the spirit of D-03.
3. **Where does the green run id go for a ledger row marked `fixed`?** The `fixed` verb has no evidence field. Recommendation: a reconciliation table in `50-TRIAGE.md` keyed by ledger id, holding the run id and the test name.
4. **The two run-bounded SIGTERM tests:** a platform skip with the Node-documented reason, plus a recorded product residual (an external stop on Windows leaves the command running). This fits D-06 ("the OS cannot provide what the test needs"), but WIN-03's wording is "the run-bounded.js tests … pass". Recommendation: a named human confirms at the phase checkpoint.
5. **"Undeterminable home" tests on Windows:** whether blanking `USERPROFILE` as well as `HOME` builds the premise, or `homedir()` falls back to the profile directory anyway. Resolve with one dispatch run of `hooks/admission-guard.test.ts` and `scripts/context-io.test.ts -t "undeterminable home"` after the harness sets both.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node (local) | build, local vitest | ✓ | v26.14.0 (dev box; CI uses 22.24.0) | — |
| git (local) | fixtures | ✓ | 2.53.0 | — |
| `gh` CLI | dispatch, logs | ✓ | authenticated, scopes `repo`, `workflow` | — |
| windows-latest runner | all Windows evidence | ✓ (GitHub-hosted) | image `windows-2025-vs2026` 20261213.340.1, Windows Server 2025, git 2.56.1.windows.2, Node 22.24.0 | — |
| A local Windows host | — | ✗ | — | Dispatch workflow (D-11) |

**Missing dependencies with no fallback:** none.
**Missing with fallback:** a local Windows machine; use the dispatch workflow.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 4.1.8 |
| Config file | `vitest.config.ts` (`fileParallelism: false`, `maxWorkers: 1`, `testTimeout: 180_000`, `hookTimeout: 120_000`) |
| Quick run command | `npx vitest run --exclude '**/scripts/e2e/**' <one file>` (one process at a time) |
| Full suite command | `npx vitest run --exclude '**/scripts/e2e/**'` (more than 600 s locally; compare by name against a baseline; EDQUOT is a false failure) |
| Windows command | `gh workflow run <dispatch>.yml --ref win/50-<topic> -f files="<files>"` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| WIN-01 | C1 composed paths below root on win32 | unit (exercise `path.win32` flavor on Linux where possible) + Windows dispatch | `npx vitest run scripts/context-io.test.ts -t "<helper name>"`; dispatch `scripts/runnable-ref/read-sites.test.ts scripts/runnable-ref/trace-render.test.ts scripts/runnable-ref/state-check.test.ts` | partial: add helper cases ❌ |
| WIN-01 | C2 8.3 top-level compare | Windows dispatch | dispatch `scripts/upstream-git.test.ts scripts/runnable-ref/upstream.test.ts scripts/validate.test.ts` | ✅ (fail today) |
| WIN-01 | C3 harness home | Windows dispatch | dispatch `install/install.test.ts -t "pi-subagents"` and `install/host-entries.test.ts` | ✅ |
| WIN-01 | Every skip carries a triage id | census (optional) | a test that scans `*.test.ts` for win32 skip forms and silent returns, requiring `W50-` ids | ❌ (Pitfall 5 if added) |
| WIN-02 | Gate requires both legs | unit | `npx vitest run scripts/release-ci-gate.test.ts`, then `scripts/release-workflow.test.ts` | ✅ (rewrite cases) |
| WIN-03 | run-bounded time limit, tree kill, empty-PATH kill | Windows dispatch | dispatch `scripts/runnable-ref/run-bounded.test.ts` | ✅ (add a child-gone assertion to the empty-PATH case) |
| WIN-04 | graft case passes on Windows | Windows dispatch, then ci | dispatch `scripts/upstream-git.test.ts` with `name_filter="grafts file"` | ✅ |
| WIN-05 | ledger reconciled from the green run | manual + tool | `gsd-tools windows status`, then `fixed`/`waive` per derived row | n/a |

### Sampling Rate
- **Per task commit:** the touched test file(s), one vitest at a time, on Linux; plus `npm run freshness` after any authority edit.
- **Per wave:** one dispatch run over the wave's cluster files on windows-latest.
- **Phase gate:** a `ci` push run on `main` with both test legs `success` (D-14).

### Wave 0 Gaps
- [ ] The dispatch workflow file, on `main` before any dispatch (Pitfall 3)
- [ ] `50-TRIAGE.md` skeleton, seeded from the 48-file union and the skip inventory
- [ ] A JSON report run over the skip-heavy files (`install/install.test.ts`, `scripts/runnable-ref/upstream.test.ts`, `scripts/runnable-ref/state-check.test.ts`, `scripts/runnable-ref/uat-spec-integrity.test.ts`, `scripts/context-io.test.ts`) to list skips by name

## Security Domain

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | — |
| V3 Session Management | no | — |
| V4 Access Control | yes | The release gate must fail closed: a missing or non-success Windows job never passes; `permissions: contents: read` on the dispatch workflow; `actions: read` stays only on `ci-passed` |
| V5 Input Validation | yes | Dispatch inputs pass through `env:` and an anchored regex; never `${{ inputs.* }}` inside `run:` |
| V6 Cryptography | no | — |
| V12 Files and Resources | yes | Path containment (`isWithin`) must not fail open after the 8.3 change (Pitfall 1) |
| V14 Configuration | yes | `taskkill` by absolute path, not PATH lookup |

### Known Threat Patterns
| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Workflow input script injection | Tampering / Elevation | `env:` hand-off and an anchored regex; first-party actions only; `persist-credentials: false` |
| Containment check fails open through mixed canonical forms | Tampering | One canonicalizer on both sides; a negative test with an 8.3 root |
| PATH-hijacked `taskkill` in run-bounded | Tampering | `%SystemRoot%\System32\taskkill.exe` |
| Release gate weakened while being generalized | Elevation | Keep the strict rule and the pass invariant; rewrite, do not delete, the windows-ignored cases |

## Sources

### Primary (HIGH confidence)
- CI logs read with `gh`: run 50643252681 (Windows job 156268015167, Ubuntu job 156268015501), run 49498084134 (Windows job 152381183985), and job lists for runs 50633908704 and 50553260266
- Repository source read this session: `scripts/release-ci-gate.ts`, `scripts/release-workflow.test.ts`, `scripts/release-ci-gate.test.ts`, `.github/workflows/ci.yml`, `.github/workflows/release.yml`, `scripts/trace-model.ts`, `scripts/runnable-ref/trace-render.ts`, `scripts/runnable-ref/state-check.ts`, `scripts/context-io.ts`, `scripts/upstream-git.ts`, `scripts/upstream-model.ts`, `install/installer-paths.test-support.ts`, `install/user-file.ts`, `scripts/posix-path.ts`, `scripts/runnable-ref/run-bounded.ts` and `.test.ts`, `scripts/generate-runnable-embeds.ts`, `vitest.config.ts`, `package.json`, `.gitattributes`, `.planning/WINDOWS.md`, `~/.claude/gsd-core/bin/lib/broken-windows.cjs`, `45-UAT.md`
- Local vitest 4.1.8 probe: JSON statuses and the `ctx.skip` note
- nodejs.org/docs/latest-v22.x/api/{fs,os,child_process,process}.json: realpath, homedir, tmpdir, subprocess.kill, signal events on Windows
- docs.libuv.org/en/v1.x/fs.html: `uv_fs_realpath` on Windows (GetFinalPathNameByHandleW, caveats)

### Secondary (MEDIUM confidence)
- docs.github.com: workflow_dispatch default-branch rule and input limits; branch/tag filter rule; `timeout-minutes` default 360; skip-instructions scope
- learn.microsoft.com GetFinalPathNameByHandleW (does not state 8.3 expansion; the expansion claim rests on the CI log)
- git-scm.com/docs/BreakingChanges (graft removal planned for Git 3.0)
- vitest.dev/guide/reporters (JSON reporter, multiple reporters)

## Metadata

**Confidence breakdown:**
- Failure clusters and root causes: HIGH for C1, C2, C3 and the run-bounded findings (log plus source); MEDIUM for the 142 "other" reds
- Release gate change: HIGH (every pinned value read)
- Dispatch workflow: MEDIUM (syntax from docs; `shell: bash` on Windows and the first run unobserved)
- Pitfalls: HIGH except A3 and A5

**Research date:** 2026-12-20
**Valid until:** 2027-01-19, or until the next windows-latest image change or a `ci` run that changes the cluster counts
