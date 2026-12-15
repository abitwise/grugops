# Phase 46: One-command install and install --migrate docs - Pattern Map

**Mapped:** 2026-11-28
**Files analyzed:** 27 (new and modified)
**Analogs found:** 24 / 27

All analog paths below were checked with `git ls-files` (tracked source). Line numbers are from HEAD `334d7dc2`.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `install/node-floor.ts` (+ `.js`) NEW | utility (entry guard) | request-response (exit early) | RESEARCH Code Examples sketch; refusal style of `install/install.ts:3800-3808` | partial (no floor module exists) |
| `install/grugops.ts` (+ `.js`) NEW | entry / launcher | process spawn, pass-through | `scripts/runnable-ref/host-protection.ts` (spawnSync precedent, lines 212-214); `install/user-file.ts:124` for reads | role-match |
| `install/install.ts` MOD | installer | file-I/O, CLI | itself: `resolveTarget()` 555-576, `INSTALL_MODE` 431-438, self-checkout guard 3781-3808 | exact (in-file) |
| `install/uninstall.ts` MOD | installer | file-I/O, CLI | `install/uninstall.ts` 214-236 (arg loop), 277, 287 | exact (in-file) |
| `install/host-tools.ts` MOD | utility (printed commands) | transform | itself: `CommandContext` 673-678, `commandContextFromRecord` 726-743, `scriptCommand` 778-787 | exact (in-file) |
| `install/install-marker.ts` MOD (optional) | model | file-I/O | itself: `installMarkerProblems` 1647-1666 | exact |
| `install/kit-source.ts` (read only, maybe export) | config | — | `SOURCE_MARKERS` 136, `SHIPPED_DOCS_ROOTS`/`CHECKOUT_ONLY_DOCS` 456-482 | exact |
| `install/installer-paths.test-support.ts` MOD | test support | fixture | `makeFixture` line 137; `spawnBin` 402; `hermeticEnv` 435 | exact |
| ~42 installer test files MOD (git init sweep) | test | fixture | the five that already `git init`: `install/skills-doctor.test.ts:73`, `install/claude-version-doctor.test.ts`, host-entries, kit-route, host-tools-prose tests | exact |
| `install/agent-flag-census.test.ts` MOD | test (census) | static scan | itself: `EXEMPT_MARK` line 51, example line 217 | exact |
| `install/node-floor.test.ts` NEW | test | unit + structural | `install/host-tools.test.ts` header 13-21 | role-match |
| `install/launcher.test.ts` NEW | test | integration (spawn) | `install/installer-paths.test-support.ts` `spawnBin` 402 | role-match |
| `install/target-rules.test.ts` NEW | test | integration | `install/skills-doctor.test.ts` (git init + hermetic install) | exact |
| `install/package-manifest.test.ts` NEW | test (guard) | derived-set compare | census pattern in `install/installer-fs-census.test.ts` (`scannedFiles()`); `scripts/ci-workflow.testkit.ts` reads source | role-match |
| `install/packed-install.test.ts` NEW | test | integration (npm pack + npx) | none in repo; RESEARCH E1/E2 | no analog |
| `install/host-tools.test.ts` MOD | test | unit | itself | exact |
| `scripts/version-agreement.ts` (+ `.js`, `.test.ts`) NEW | utility script (CLI, used by release job) | read + compare | `scripts/check-claim-anchors.ts` / `scripts/check-story-docs.ts` (gate scripts with exported pure check + CLI) | role-match |
| `scripts/install-docs.test.ts` NEW | test (docs grep guard) | static scan | `scripts/check-public-docs-vocabulary.test.ts`, `scripts/check-story-docs.test.ts` | role-match |
| `scripts/release-workflow.test.ts` NEW | test (workflow text) | static scan | `scripts/ci-workflow.testkit.ts` (the one ci.yml reader) + consumers `scripts/check-foundation-guards.test.ts` | role-match |
| `.github/workflows/packed-install.yml` NEW | CI config (reusable) | batch | `.github/workflows/ci.yml` lines 22-60 | role-match |
| `.github/workflows/release.yml` NEW | CI config | event-driven (tag) | `.github/workflows/ci.yml`; RESEARCH release.yml skeleton | role-match |
| `.github/workflows/ci.yml` MOD | CI config | batch | itself | exact |
| `package.json` + `package-lock.json` MOD | config | — | RESEARCH "package.json target shape" | n/a |
| `README.md` MOD (Quickstart, C-28-004/005/006) | docs | — | `README.md:16-36` itself | exact |
| `docs/audit/28-claim-registry.md` MOD | docs (registry) | — | rows at lines 170-206 | exact |
| `docs/audit/29-style-dispositions/46-NN.md` NEW | docs (disposition) | — | `docs/audit/29-style-dispositions/45-16.md` | exact |
| `install/README.md`, `docs/usage.md`, `docs/how-it-works.md`, `CLAUDE.md:78`, `.planning/PROJECT.md`, `agent-factory/VERSION`, `.claude-plugin/plugin.json` MOD | docs/config | — | in-file edits | exact |

## Pattern Assignments

### `install/node-floor.ts` (utility, entry guard)

**Analog:** none in repo; use the RESEARCH sketch (Code Examples, "node-floor module"). Wording style copies the existing refusals: one stderr sentence, nothing on stdout, exit 1 (`install/install.ts:3802-3806`):
```ts
    process.stderr.write(
      "refusing: target looks like the grugops source checkout — you probably meant --target <your-repo>. Pass --allow-self to override.\n",
    );
    process.exit(1);
```
Rules: Node 14 syntax only (no `??=`, `||=`, static blocks), no imports, export a pure `nodeFloorProblem(version)` for vitest. Must be the literal first `import` in `grugops.ts`, `install.ts`, `uninstall.ts` (`import "./node-floor.js";`).

---

### `install/grugops.ts` (launcher, spawn pass-through)

**Analog:** `scripts/runnable-ref/host-protection.ts` lines 212-214 (child-process precedent):
```ts
import { spawnSync } from "node:child_process";
import { closeSync, constants as fsConstants, existsSync, fstatSync, openSync, readSync, statSync, writeSync, type Stats } from "node:fs";
import { join } from "node:path";
```
In the launcher these become `await import(...)` after the floor import (Pattern 1). Read `package.json` through `install/user-file.ts` `readUserFile` (line 124), whose result type is (lines 79-87):
```ts
export type UserFileRead =
  | { readonly state: "absent" }
  | { readonly state: "not-regular"; readonly kind: string }
  | { readonly state: "too-large"; readonly size: number }
  | { readonly state: "unreadable"; readonly code: string }
  ...
  | { readonly state: "ok"; readonly bytes: Buffer; readonly text: string; readonly mode: number };
```
This confirms RESEARCH assumption A3 (`state === "ok"` then `.text`). Direct `readFileSync` is refused by `install/installer-fs-census.test.ts`. The spawn line needs the census exemption comment (see agent-flag-census below). First line `#!/usr/bin/env node` (tsc keeps it).

---

### `install/install.ts` (installer, modified)

**Target resolution** (lines 555-576) — change the default from `process.cwd()` to the walk-up top level:
```ts
function resolveTarget(): string {
  if (ARG_TARGET) return canonicalPathSpelling(resolve(ARG_TARGET));
  const def = process.env.TARGET ? resolve(process.env.TARGET) : process.cwd();
  if (YES || !process.stdin.isTTY) return canonicalPathSpelling(def);
  ...
  process.stdout.write(`Install grugops into which repo? [${canonicalPathSpelling(def)}] `);
```
**Install mode** (lines 431-438): `if (ARG_SYMLINK) return "symlink";` ... — add the D-11 npx refusal (exit 2) right after this, before `resolveTarget()`.
**Source root** (lines 417-421): `GRUGOPS_SRC` from env else `resolve(SCRIPT_DIR, "..")` — unchanged; launcher sets the env.
**Guard placement and style** (lines 3781-3808, self-checkout guard): the not-a-git-repo refusal goes beside it (before kit-home overlap guard at ~3810, the pre-v3 refusal, banner and every write); the home refusal goes right after `const TARGET = resolveTarget();` (line 577) so `--check`/`--update`/`--prune-old-kit` (early branches ~3711-3778) also hit it. Follow the comment-block convention: a `// --- <decision id> <name> (ALWAYS-ON): ...` header explaining placement.
**Marker write:** `writeMarker` (~7150-7175) — add `source: "npm:grugops@<v>"` only in npx mode so `MARKER_KEY_ORDER` tests (`install/install.test.ts:196`) stay green.
**Pre-release compare:** lines 7295-7318 already strip `-rc.N`; no change.

---

### `install/uninstall.ts` (installer, modified)

**Analog:** itself. Source root line 277 (same rule as install), target line 287:
```ts
const TARGET = abspath(ARG_TARGET || process.env.TARGET || process.cwd());
```
Arg loop lines 214-236: add `--dry-run` with install.js's spelling (Pitfall 9, plan 38-09 precedent). Add floor import first, home refusal, top-level default when inside a work tree (Open Q3).

---

### `install/host-tools.ts` (printed-command owner)

**Analog:** itself. `CommandContext` (673-678) has exactly four fields:
```ts
export interface CommandContext {
  readonly scriptDir: string;
  readonly kitHome: string;
  readonly installMode: InstallMode;
  readonly src: string;
}
```
Only constructor `commandContextFromRecord` (726-743) — held by the "D-36: one CommandContext constructor" census in `install/agents-record.test.ts`; add the npx version field there, do not add a second constructor. `scriptCommand` (778-787):
```ts
  const home = "GRUGOPS_HOME=" + shellWord(ctx.kitHome);
  const src = "GRUGOPS_SRC=" + shellWord(ctx.src);
  if (binary === "uninstall.js") return [home, src, "node", script].join(" ");
  const mode = "INSTALL_MODE=" + shellWord(ctx.installMode);
  return [home, mode, src, "node", script].join(" ");
```
npx branch: `[home, mode, "npx", "grugops@" + v]` and `[home, "npx", "grugops@" + v, "uninstall"]` (keep `GRUGOPS_HOME`, D-38; drop `GRUGOPS_SRC`). `agentCommand` (line ~830) appends `--target`/agent flags unchanged.

---

### `install/installer-paths.test-support.ts` + git-init sweep (test fixtures)

**Analog:** `makeFixture` (line 137):
```ts
export function makeFixture(d: string): string {
  mkdirSync(join(d, "agent-factory", "roles"), { recursive: true });
  mkdirSync(dirname(join(d, BOARD_REL)), { recursive: true });
  writeFileSync(join(d, "CLAUDE.md"), "# User Project\n\n...");
```
Add `.git/HEAD` (what the walk-up accepts; no git binary needed, since `hermeticEnv` line 435 sets `PATH` to an empty dir) to `makeFixture`, `makePreV3StateFixture`, `makeOldLayoutFixture`, plus a new `makeRepoDir()`. `spawnBin` (line 402) always sets `TARGET` and `GRUGOPS_SRC: opts.src ?? REPO_ROOT`; default-target tests pass `TARGET: undefined` and a `cwd`.

---

### `install/agent-flag-census.test.ts` (census, modified)

Exemption mark is a line comment directly above the spawn (line 51 `const EXEMPT_MARK = "agent-flag-census:";`, example line 217 `"// agent-flag-census: exits at argument parsing"`). Add the launcher's mark and raise the pinned exemption count in the same commit.

---

### New install tests (`node-floor`, `launcher`, `target-rules`, `package-manifest`, `packed-install`)

**Import header analog:** `install/host-tools.test.ts` lines 13-20:
```ts
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.
import { describe, it, expect, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, realpathSync, readFileSync } from "node:fs";
import { dirname, join, posix, win32 } from "node:path";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
```
`package-manifest.test.ts`: derive `GENERATOR_TWINS` (install.ts 801-813) and RUNNABLES (6858-6891) by reading the installer source, as existing censuses do; never copy the lists. Import `SOURCE_MARKERS`, `SHIPPED_DOCS_ROOTS`, `CHECKOUT_ONLY_DOCS` from `install/kit-source.ts`. Spawn `npm pack --dry-run --json` with `shell: true` on win32.

---

### `scripts/release-workflow.test.ts` and workflow readers

**Analog:** `scripts/ci-workflow.testkit.ts` (lines 1-40): the single authority reading `.github/workflows/ci.yml`; `(r-class-authority)` in `scripts/check-foundation-guards.test.ts` asserts no other `scripts/*.test.ts` has its own ci.yml locator. A new release.yml reader should be its own small testkit or test and must not re-locate ci.yml's ubuntu block. Imports `readFileSync` and `join`; root resolved from the module's own dir.

---

### `.github/workflows/packed-install.yml` and `release.yml`

**Analog:** `.github/workflows/ci.yml` lines 22-60:
```yaml
name: ci
on:
  push:
  pull_request:
jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest, windows-latest]
    steps:
      - name: Checkout
        uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - name: Setup Node 22
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - name: Freshness gate before any build (ubuntu only)
        if: matrix.os == 'ubuntu-latest'
        run: npm run freshness
```
Copy the long explanatory header-comment style (ci.yml lines 1-19, with an honesty carve-out). Keep `@v4` majors in both new workflows unless ci.yml moves too. Release: no `cache:` in publish job, Node 24 there only, `id-token: write` only on publish, tag via `env:` (Pitfall 13), anchored tag patterns (Pitfall 12). Pack on ubuntu, upload, test on windows with `shell: powershell` + `npx.cmd`.

---

### `README.md` Quickstart + `docs/audit/28-claim-registry.md`

Current anchors (README.md lines 18-32): `<!-- claim: C-28-004 -->` "grugops version `3.0.0`." ; `<!-- claim: C-28-005 -->` clone + `node ~/grugops/install/install.js --target ...`; `<!-- claim: C-28-006 -->` uninstall + `DRY_RUN=1`. Registry row shape (28-claim-registry.md 170-182):
```
### C-28-004

- file: README.md
- line: 26
- kind: architecture
- depends_on: —
- status: true
- mechanism: `agent-factory/VERSION` reads `3.0.0`, and ... the three version artifacts agree at `3.0.0`, measured 2026-11-23. ...

` ` `
grugops version `3.0.0`.
` ` `
```
Edit the verbatim block and mechanism in the same commit as the README (verbatim anchors are frozen; `check:claim-anchors`). C-28-004 mechanism must change if rc.0 bumps only `package.json`.

---

### `docs/audit/29-style-dispositions/46-NN.md` (one per docs plan)

**Analog:** `docs/audit/29-style-dispositions/45-16.md`: H1 `# Plan 45-16 style dispositions (...)`, prose paragraphs per changed file, a bold "The base commit is `<sha>`, read from `00-base.md`" line, then (line 37-40):
```
## Dispositions

| file | line | before | after | rule | disposition | companion |
|---|---|---|---|---|---|---|
| agent-factory/workflows/20-upstream-sources.md | 98 | <before> | <after> | WR-07, ... | **reworded.** <why> | — |
```

---

### `docs/usage.md`, `docs/how-it-works.md` links

Rule source: `scripts/check-story-docs.ts` lines 310-311 (`LINK_SHIP_EXTRA`, `LINK_CHECKOUT_PAGES = ["README.md"]`) and `runLinkCheck` (~339). Shipped pages link `docs/pre-v3-state-layout.md` as `https://github.com/abitwise/grugops/blob/main/docs/pre-v3-state-layout.md`; README.md links it relatively.

### `CLAUDE.md:78`

Edit in place both `grug@grugops` spellings to `grugops@grugops`; the line sits inside the GSD `stack-start`/`stack-end` generated block (Pitfall 15); note the stale source in the plan.

## Shared Patterns

### Refusal convention
**Source:** `install/install.ts:3800-3808` (self-checkout guard); install/README.md exit table.
**Apply to:** home refusal, non-repo refusal, node floor: one stderr sentence, nothing on stdout, exit 1, before any write; usage errors (D-11 symlink in npx mode, bad marker) exit 2 with nothing read.

### Census-safe file reads
**Source:** `install/user-file.ts:124` `readUserFile`.
**Apply to:** every new non-test `install/*.ts` (launcher, top-level walk-up if it reads `.git` files).

### Single owner of printed commands
**Source:** `install/host-tools.ts` 726-787.
**Apply to:** all npx-mode output; no print-site formatting.

### Committed `.js` freshness
**Apply to:** every new `.ts` (`node-floor`, `grugops`, `version-agreement`): commit the `tsc` output; `npm run freshness` gates it.

### Derived sets, never hard-coded lists
**Source:** censuses (`install/installer-fs-census.test.ts`, `scripts/ci-workflow.testkit.ts`).
**Apply to:** package-manifest guard, version-agreement guard (one function shared by vitest and the release job).

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `install/node-floor.ts` | entry guard | exit early | no first-import guard module exists; use RESEARCH sketch |
| `install/packed-install.test.ts` | integration test | npm pack + npx | nothing packs or runs npx today; use RESEARCH E1/E2/E6 |
| `.github/workflows/release.yml` publish job | CI | OIDC stage publish | no publishing workflow exists; use RESEARCH skeleton and Human steps |

## Metadata

**Analog search scope:** `install/`, `scripts/`, `.github/workflows/`, `docs/audit/`, `README.md`, `CLAUDE.md`
**Files scanned:** ~20 read or grepped
**Pattern extraction date:** 2026-11-28
