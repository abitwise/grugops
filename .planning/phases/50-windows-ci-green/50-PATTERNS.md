# Phase 50: Windows CI green - Pattern Map

**Mapped:** 2026-12-20
**Files analyzed:** 14 (new or modified)
**Analogs found:** 13 / 14

All analog paths below were checked with `git ls-files` (tracked source, no mirrors).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `scripts/context-io.ts` (new `relBelowRoot`-style helper; export a native-realpath canonicalizer) | utility (embed authority) | transform | `isWithin` (`scripts/context-io.ts:2275-2281`), `canonicalDirectoryPath` (`:5400-5415`) | exact (same file) |
| `scripts/runnable-ref/trace-render.ts` `relOfPath` | runnable | transform | its own lines 1283-1290 + `state-check.ts:3131-3135` (twin) | exact |
| `scripts/runnable-ref/state-check.ts` `readTraceText` | runnable | file-I/O | its own lines 3131-3140 | exact |
| `scripts/upstream-git.ts` `upstreamGitOpen` (C2) | service (embed authority) | request-response (git subprocess) | `canonicalDirectoryPath` ladder in `scripts/context-io.ts:5400` | role-match |
| all `scripts/runnable-ref/*.ts/.js`, `install/state-migrate.ts` (regenerated embeds) | generated | batch | `package.json:83` `generate:runnable-embeds` | exact (generated, never hand-edited) |
| `scripts/runnable-ref/run-bounded.ts` (`taskkill` absolute path; stale header) | runnable | event-driven (process control) | its own `stopTree` lines 646-656 | exact |
| `install/installer-paths.test-support.ts` `spawnBin` (C3) | test harness | request-response | `hermeticEnv` same file lines 500-504 | exact |
| `scripts/release-ci-gate.ts` (`REQUIRED_CI_JOB` -> list, timeouts) | service (CI gate) | request-response (poll) | its own `ciGateVerdict` lines 276-335 | exact |
| `scripts/release-ci-gate.test.ts`, `scripts/release-workflow.test.ts` | test | — | existing cases lines 395-414 (windows-ignored cases, rewrite not delete) | exact |
| `.github/workflows/release.yml` `ci-passed` (timeout 120 -> ~240) | config | — | its own lines 165-174 | exact |
| `CONTRIBUTING.md` (job names, "up to N minutes") | doc | — | lines 134-231 | exact |
| `.github/workflows/windows-probe.yml` (new, `workflow_dispatch`) | config (CI) | batch | `.github/workflows/ci.yml` steps (lines 32-60) + `packed-install.yml` security header/`upload-artifact` | role-match |
| Win32 skip sites (`install/install.test.ts`, `scripts/kit-model.test.ts`, `scripts/upstream-git.test.ts`, ...) | test | — | `install/closing-claims.test.ts:935-941` (`ctx.skip` with logged reason); `scripts/upstream-git.test.ts:128-129` (named skip constant + comment) | role-match |
| `.planning/phases/50-windows-ci-green/50-TRIAGE.md` | planning artifact | — | none in-repo with this table shape | no analog |

## Pattern Assignments

### `scripts/context-io.ts` — central path predicate (C1) and canonicalizer (C2)

Import line to extend (line 62):
```typescript
import { basename, dirname, isAbsolute, join, parse, resolve, sep } from "node:path";
```
Add `relative` here.

Boundary predicate to build on (lines 2275-2281), with the doc-comment style (plan id, IN-13 reference):
```typescript
/**
 * True when `real` is `boundary` or under it. ... The one
 * boundary predicate (IN-13): ... the runnables embed it (plan 37-33).
 */
export function isWithin(real: string, boundary: string): boolean {
  const prefix = boundary.endsWith(sep) ? boundary : `${boundary}${sep}`;
  return real === boundary || real.startsWith(prefix);
}
```
New helper goes directly below it (shape in RESEARCH Pattern 1): `resolve(composed)`, reject `=== root` or `!isWithin`, return `relative(root, p).split(sep).join("/")`. Treat an absolute `relative` result as not-below (Pitfall 7, D: vs C:).

Canonicalizer to export or wrap (lines 5400-5415, currently private):
```typescript
function canonicalDirectoryPath(candidate: string): string {
  const abs = resolve(candidate);
  const native = (realpathSync as { native?: (p: string) => string }).native;
  if (typeof native === "function") {
    try { return native(abs); } catch { /* fall to rung 2 */ }
  }
  try { return realpathSync(abs); } catch { /* fall to rung 3 */ }
  const parent = dirname(abs);
  ...
```
Reuse this ladder; do not add a third canonicalizer (installer keeps `install/user-file.ts` `realTargetPath` 384-424, since `install/` may not import `scripts/`).

### `scripts/runnable-ref/trace-render.ts` `relOfPath` and `state-check.ts` `readTraceText`

Both hold the same hand-written three lines to replace with the helper call. trace-render (lines 1283-1285):
```typescript
function relOfPath(path: string): string {
  if (!isWithin(path, root) || path === root) couldNotRun(`the path ${path} is not below the repository root.`);
  const rel = nodePath.relative(root, path).split(nodePath.sep).join("/");
```
state-check (lines 3131-3135):
```typescript
function readTraceText(path: string): string | null {
  if (!isWithin(path, root) || path === root) couldNotRun(`the trace file ${path} is not below the repository root, so it was not read.`);
  const rel = nodePath.relative(root, path).split(nodePath.sep).join("/");
```
Keep each `couldNotRun` message text unchanged (tests match it); only the predicate moves. The embedded copy arrives by regeneration, never by hand.

### `scripts/upstream-git.ts` `upstreamGitOpen` (lines 243-268)

Current defect sites:
```typescript
real = realpathSync(resolve(root, source.path));                    // line 248
...
if (isWithin(real, root)) upstreamGitUnknownBecause(`... resolves inside the product repository`);
if (isWithin(root, real)) upstreamGitUnknownBecause(`... contains the product repository`);
...
if (top.status !== 0 || resolve(upstreamGitText(top)) !== real) {   // lines 265-266
  upstreamGitUnknownBecause(`${source.path} is not the top of a git checkout...`);
```
Apply the same canonicalizer to `real`, the git top, AND `root` (Pitfall 1: one side only fails open). Error ladder (ENOENT vs errno code via `upstreamGitErrnoCode`) stays as-is.

### Regenerated embeds (every runnable, `install/state-migrate.ts`)

`package.json:83`: `"generate:runnable-embeds": "tsc --outDir .tmp-build && node scripts/generate-runnable-embeds.js && npm run build"`. Run after any authority edit; commit all moved `.ts` + `.js` together; Ubuntu `npm run freshness` (`ci.yml:81-83`) is the check.

### `scripts/runnable-ref/run-bounded.ts` `stopTree` (lines 646-656)
```typescript
if (route?.kind === "windows") {
  if (unreaped) {
    nodeChild.spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], {
      stdio: "ignore", shell: false, windowsHide: true, timeout: CONTROL_TIMEOUT_MS,
```
Change only the command to an absolute `%SystemRoot%\System32\taskkill.exe` (from `process.env.SystemRoot`, with a fixed fallback); keep the option object. Update the stale header text ("Windows CI is phase 50, WIN-03"). Rebuild `.js`.

### `install/installer-paths.test-support.ts` `spawnBin` (line 467)

Today: `if (opts.home !== undefined) env.HOME = opts.home;`
Copy from `hermeticEnv` (lines 500-504) in the same file:
```typescript
export function hermeticEnv(home: string, binDir: string): ... {
  const env: Record<string, string | undefined> = { HOME: home, USERPROFILE: home, PATH: binDir, CLAUDE_CODE_PLUGIN_CACHE_DIR: undefined };
```
Its doc comment already explains "so `homedir()` is the scratch home on Windows too" — reuse that wording in the new comment. Then grep other `env.HOME =` sites in `*.test.ts`/`*.test-support.ts`.

### `scripts/release-ci-gate.ts` (lines 159-172, 276-335)

Constants to change:
```typescript
/** The one job of that workflow that must have concluded `success` on the tagged commit. */
export const REQUIRED_CI_JOB = "test (ubuntu-latest)";
/** Minutes the gate waits ... The ci-passed job's timeout is 120. */
export const DEFAULT_TIMEOUT_MINUTES = 90;
export const MAX_TIMEOUT_MINUTES = 110;
```
Verdict filter to generalize (line 282):
```typescript
const counted = observations.filter((o) => o.headSha === sha && o.event === "push" && o.jobName === REQUIRED_CI_JOB);
```
-> `REQUIRED_CI_JOBS.includes(o.jobName)`. `missingJob` must become "a completed run missing ANY required job" (per run, per job). Every reason string that interpolates `${REQUIRED_CI_JOB}` (lines 295, 302, 305, 316, 321, 331, 334) needs the job name per observation. Keep the fail-closed order (bad / finishedWithoutJob first, then waits, then pass invariant). Suggested numbers: 220 / 230 / `release.yml` 240 (keeps `MAX + 5 <= timeout`, asserted at `release-workflow.test.ts:669`).

### `scripts/release-ci-gate.test.ts` / `scripts/release-workflow.test.ts`

Existing windows-ignored case (release-ci-gate.test.ts ~395-404) feeds `obs({ runId, jobName: "test (windows-latest)", conclusion: "failure" })` and expects `"pass"` — rewrite these (also lines 176, 258, 263, 844-845) to expect `fail` with remedy `red`. Keep the `obs()`/`run()`/`done()` builders. In release-workflow.test.ts: `:635` `toContain("    timeout-minutes: 120")` moves to 240; `:676-679` `ubuntuTestJobName(CI)` gets a windows twin.

### `.github/workflows/release.yml` `ci-passed` (lines 165-174)
```yaml
  ci-passed:
    name: ci-passed
    needs: gates
    runs-on: ubuntu-latest
    timeout-minutes: 120
    permissions:
      contents: read
      actions: read
```
Only `timeout-minutes` and the comment block above it change. Comments use the file's existing style (plain prose, reasons inline).

### `.github/workflows/windows-probe.yml` (new)

Copy step shape from `ci.yml` lines 32-60 (checkout with `fetch-depth: 0` and its comment reason, `actions/setup-node@v4` `node-version: 22` `cache: npm`, `npm ci`). Copy the header convention from `packed-install.yml` lines 1-30: a top comment block stating WHAT IT PROVES and SECURITY SHAPE (read-only `permissions: contents: read`, no workflow expression inside `run:`, values through `env:`, `persist-credentials: false`, first-party `@v4` actions). `actions/upload-artifact@v4` is already used in `packed-install.yml`. Full YAML shape: RESEARCH Pattern 5. `scripts/release-workflow.test.ts` enforces the no-expression-in-run rule for `release.yml`; consider extending that check to this file.

### Win32 skip sites (D-04, D-05)

Named-condition form with a reason comment (`scripts/upstream-git.test.ts:128-129`):
```typescript
/** The cases that put a POSIX shell `git` wrapper first on PATH, or commit a symbolic link, do not run on Windows. */
const ON_WINDOWS = process.platform === "win32";
...
it.skipIf(ON_WINDOWS)("manifest at: ...", () => {
```
Add a `// W50-Txxx: reason` beside each `it.skipIf`.

Runtime-skip form with a visible reason (`install/closing-claims.test.ts:935-941`):
```typescript
it(`...`, (ctx) => {
  const w = row.stage();
  if (w.skip !== undefined) {
    console.log(`SKIP ${row.id}: ${w.skip}`);
    ctx.skip();
    return;
  }
```
Use `ctx.skip(true, "W50-Txxx: reason")` to convert the silent passes, e.g. `install/install.test.ts:3213`:
```typescript
if (process.platform === "win32") return; // SeCreateSymbolicLink — see the block comment above.
```
(also 3259, 3292, 3334, 3367, 5679, 5875, 5915, 5968, 6136, 6164, 6322; `scripts/kit-model.test.ts` 596, 628, 702, 792).

## Shared Patterns

### Authority edit -> regenerate -> commit both
Apply to: `context-io.ts`, `upstream-git.ts`, `trace-model.ts`, `run-bounded.ts`. Source: `package.json:83`; `tsconfig.json` `outDir: ./`, `newLine: lf`. Every `.ts` change ships with its `.js` (and moved `RUNNABLE_SET_STAMP` regions) in the same commit.

### One canonicalizer on both sides of a compare
Scripts: `canonicalDirectoryPath` (`scripts/context-io.ts:5400`). Installer: `realTargetPath` (`install/user-file.ts:384-424`, enforced by `install/path-spelling-census.test.ts`). Expected values in tests are spelled by the same product function (`installer-paths.test-support.ts:334-343` rule), never by `\`->`/` replacement.

### Doc-comment style
Each change cites its plan/decision id in the JSDoc, as in `isWithin` ("IN-13 ... plan 37-33") and `hermeticEnv` ("plan 42-02, research Pitfall 9"). Use `Phase 50, D-xx / W50-Txxx`.

### Pinned counts
Adding any `scripts/*.ts` or `scripts/*.test.ts` moves pins in `scripts/check-foundation-guards.test.ts` (dated provenance comment, re-derived with `ls | wc -l`). Keep triage/scan scripts in the phase directory.

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `.planning/phases/50-windows-ci-green/50-TRIAGE.md` | planning artifact | — | No existing per-file triage table; columns are fixed by D-08 (test file, triage id, kind, cluster, outcome, run id), plus a WINDOWS.md reconciliation table keyed by ledger id (Open Question 3). Ledger edits go only through `gsd-tools windows fixed/waive`. |

## Metadata

**Analog search scope:** `scripts/`, `scripts/runnable-ref/`, `install/`, `.github/workflows/`
**Files scanned:** 14
**Pattern extraction date:** 2026-12-20
