# Phase 48: Feature docs and the 3.1.0 release - Pattern Map

**Mapped:** 2026-12-14
**Files analyzed:** 27 (2 new pages, 1 new disposition file per watched-file plan, ~24 modified)
**Analogs found:** 26 / 27 (the two new pages have role-match analogs only; no existing page is a feature page for one kit workflow)

All analog paths below were checked with `git ls-files` (tracked) or are new files this phase creates.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `docs/upstream-sources.md` (NEW) | public doc page | static docs, anchored | `docs/concepts.md` (anchor layout), `docs/how-it-works.md` (headings, link-out style) | role-match |
| `docs/consultant.md` (NEW) | public doc page | static docs, anchored | same as above | role-match |
| `docs/usage.md`, `docs/how-it-works.md`, `docs/concepts.md` | public doc page | link line | `docs/how-it-works.md:91-93` (Phase 46 "Upgrading" section, short + link out) | exact |
| `docs/README.md` | docs index | link list | its own list lines 5-11 | exact |
| `README.md` | front door | link list + upgrade line + version | `README.md:50-57` "Where to go next"; line 34 Upgrading step (C-28-092) | exact |
| `agent-factory/README.md` | kit home | full-URL link | `agent-factory/README.md:101` (`https://github.com/abitwise/grugops/blob/main/install/README.md`) | exact |
| `docs/audit/28-claim-registry.md` | audit record | registry rows + annotation | rows `C-28-091`/`C-28-092` (lines ~1507-1532); annotations lines 7-85 | exact |
| `docs/audit/29-style-dispositions/48-NN.md` (NEW) | audit record | disposition table | `docs/audit/29-style-dispositions/47.1-33.md` | exact |
| `scripts/check-public-docs-vocabulary.ts` | gate (pin) | count pin | its own lines 747-754 (MOVED 44 -> 45, plan 47-14) | exact |
| `scripts/check-banned-claims.ts` | gate (pin) | count pin | its own lines ~1800-1810 (MOVED 303 -> 304, plan 47.1-23) | exact |
| `scripts/check-audit-register.ts` + `.test.ts` | gate (cardinality) | count pin | `check-audit-register.ts:318-350`, test `:86-93` (plan 46-09 move 14 -> 16) | exact |
| `scripts/check-audit-register.js` etc. | compiled twin | build | `npm run build` / `npm run freshness` | exact |
| `package.json`, `package-lock.json`, `agent-factory/VERSION`, `.claude-plugin/plugin.json`, `README.md`, `install/README.md`, registry verbatims | version texts | version bump | commit `8c222a02` | exact |
| `CHANGELOG.md` | changelog | release entry + versions note | `[3.0.0]` entry (line 28) and the 2.2.0 note (lines 14-17) | exact |
| `scripts/flow-guidance-text.test.ts` | test | slice fix | its own lines 998-1001, 1326-1327 | exact |
| `CONTRIBUTING.md` | release record | evidence record | `#### 3.1.0-rc.2, 2026-12-02` (lines 282-345) | exact |
| `scripts/install-docs.test.ts` | test | rule fix (WR-20, IN-45) | its own lines 73-91, 220-238 | exact |
| `scripts/version-agreement.test.ts` | test | rename (IN-45) | its own line 174 | exact |
| `install/npx-marker.ts` + `.js`, `install/npx-mode.test.ts` (IN-43, optional) | shipped utility + test | validation regex | `install/npx-marker.ts:28` | exact |
| `install/installer-fs-census.test.ts` (optional) | test | census allowance | its own lines 472-490, 1031-1039 | exact |
| `.planning/v3.1-MILESTONE-AUDIT.md`, milestone archive (D-17) | planning | GSD tooling | `/gsd-audit-milestone`, `/gsd-complete-milestone`; `v3.0` tag on `1791c1c8` | exact |

## Pattern Assignments

### `docs/upstream-sources.md`, `docs/consultant.md` (new public pages)

**Analog:** `docs/concepts.md` (anchor-per-paragraph) and `docs/how-it-works.md` (H2 sections, link to detail).

**Anchor layout** (`docs/concepts.md:30-38`): one `<!-- claim: C-28-NNN -->` on its own line directly above the paragraph; a link-out line follows, unanchored:
```markdown
## The gate is the backpressure

<!-- claim: C-28-059 -->
The gate is the PR quality gate. It runs your repository's own checks, ... If a command is unknown, the gate records `UNKNOWN - verify` rather than faking a pass. ...

See [The gate recommends](how-it-works.md#the-gate-recommends) for the order of the checks and the three results.
```
- Anchor grammar `^<!-- claim: (C-28-\d{3}) -->$`, LF only. Anchor a whole list or table, never inside it; never inside a code fence.
- Section headings: plain H2 per user step (as `how-it-works.md` lines 26-95), ending with "What grugops guarantees" (anchored list) and "What this does not do" (D-06, D-07).
- Internals link to kit files relatively (`../agent-factory/workflows/20-upstream-sources.md`); shipped pages may link relatively only to `agent-factory/` or shipped docs.
- Gate-word traps: no `parallel`, `understand`, `comprehension`; write `memory-bank/plans/build-requests/BR-<n>.md` in full; any npx line pinned or `<version>`; `$grugops` for Codex; "verified live on" only as a registry note verbatim; no per-host bold table (link `usage.md#usage-across-the-supported-host-tools`).

### Link lines on `docs/usage.md`, `docs/how-it-works.md`, `docs/concepts.md`, `docs/README.md`

**Analog:** `docs/how-it-works.md:91-93` (Phase 46 added a short section that links out):
```markdown
## Upgrading a repository installed before 3.0

A repository installed before 3.0 keeps its planning state in the old layout, ... What moves and how to roll it back are on [the pre-v3 state layout page](https://github.com/abitwise/grugops/blob/main/docs/pre-v3-state-layout.md).
```
The new pages ship, so these pages may link them relatively (`upstream-sources.md`). `docs/README.md` list form (lines 5-11): `- [The core concept](concepts.md): the ideas behind the kit.`
`docs/concepts.md` is a watched file: its edit needs a `48-NN.md` disposition file.

### `README.md`

**Analog:** "Where to go next" list, `README.md:50-57` (README has no "feature list"; Research Pitfall 15):
```markdown
- [The core concept](docs/concepts.md): the ideas behind the kit.
- [Usage](docs/usage.md): start a session and get each job done.
```
Upgrade line analog: the anchored Upgrading step (C-28-092 verbatim):
```markdown
   **Upgrading from a repository installed before 3.0:** run `install --migrate` first, `npx grugops@3.1.0-rc.2 --migrate`, which moves ...
```
A new 3.0.x line naming a version becomes a verbatim that moves with every bump.

### `agent-factory/README.md`

**Analog:** `agent-factory/README.md:101`:
```markdown
See **[`install/README.md`](https://github.com/abitwise/grugops/blob/main/install/README.md)** for the full flag set ...
```
Note: Phase 46's `pre-v3-state-layout.md` full-URL link is in `docs/usage.md:36` and `docs/how-it-works.md:93`, not in `agent-factory/README.md` (grep found none there). Use line 101 as the in-file analog. File is watched: needs disposition rows.

### `docs/audit/28-claim-registry.md`

**Row analog:** `C-28-092` (insert new rows from `C-28-093` after it, before `## The unanchorable claim`):
````markdown
### C-28-092

- file: README.md
- line: 34
- kind: install
- depends_on: —
- status: true
- mechanism: Registered by plan 46-09 (D-20, DOC-01), measured 2026-11-29. (1) `...`: <test or file § that holds it>. ... WHAT THIS ROW STILL DOES NOT CLAIM: ...

```
<anchored lines, byte for byte>
```
````
Kind `architecture` for pin/consultant guarantees (precedents C-28-054, C-28-060, C-28-072); `install` for installer lines. Prose-tier claims say "prose tier: ... no mechanism enforces it".

**Annotation analog** (lines 38-43, plan 43-10):
```markdown
**Annotation, plan 43-10 — the derived current count after the usage page, ADDED rather than
substituted.** The sentences above stand as written. As committed with ..., the registry carries **61 rows**: the 60 above plus
`C-28-061`, .... The number was DERIVED from
`readRegistry().claims.length` at that commit.
```
Append the 48-NN annotation after plan 46-09's (ends ~line 82).

### `docs/audit/29-style-dispositions/48-NN.md` (new)

**Analog:** `docs/audit/29-style-dispositions/47.1-33.md`: title `# Plan 48-NN style dispositions`, intro naming the base commit read from `00-base.md` (not moved), then:
```markdown
## Dispositions

| file | line | before | after | rule | disposition | companion |
|---|---|---|---|---|---|---|
| agent-factory/workflows/05-pr-quality-gate.md | 91 | — | <clause as check-diff-disposition.js printed it> | Phase 47.1 ... (plan 47.1-33) | **added.** <reason> | <empty unless frozen section> |
```

### Count pins

**`scripts/check-public-docs-vocabulary.ts:747-754`:**
```ts
// MOVED 44 -> 45 ON 2026-12-03 BY PLAN 47-14 (D-27), AND THE ENTRANT IS NAMED. One generated page enters:
// docs/reference/agents/consultant.md, ... It moves through the `docs` part only (32 -> 33). Read off this gate's own
// refusal with the page generated and the pin not yet moved, verbatim:
//
//   FAIL  the public-docs scan set derived 45 document(s), expected exactly 44
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 33)
export const PUBLIC_DOCS_SCAN_COUNT = 45;
```
**`scripts/check-banned-claims.ts:~1800-1810`:** same shape in a JSDoc block, `MOVED 303 → 304 ON 2026-12-09 BY PLAN 47.1-23 ...`, notes the run was in a detached worktree so untracked files were excluded, quotes the FAIL line, ends "The same run reported 0 findings over 304/304 elements." then `export const BANNED_CLAIM_SCAN_COUNT = 304;`.
**`scripts/check-audit-register.ts:340-350`** (comment then entry):
```ts
  // 14 -> 16 (plan 46-09, 2026-11-29; D-19, D-20). TWO ROWS ADDED, NONE RECLASSIFIED. `C-28-091` (...) and `C-28-092` (...)
  // state installer behavior and rest on no safety floor. This gate refused until the
  // number moved ("install declares 14 but the registry carries 16"). ...
  { kind: "install", count: 16 },
```
(`architecture` entry at line 325, count 70.) Test mirror `scripts/check-audit-register.test.ts:86-93`: `const MIRROR_ARCHITECTURE_CLAIMS = 70; const MIRROR_INSTALL_CLAIMS = 16;` with a dated "Moved BY HAND, in the same commit as the map." comment. Rebuild `.js` (`npm run build`, `npm run freshness`).

### Version bump (rc.3, then 3.1.0)

**Analog:** commit `8c222a02` message and file set:
```
chore: bump version texts to 3.1.0-rc.2

package.json, package-lock.json, .claude-plugin/plugin.json,
agent-factory/VERSION, the README npx and plugin pins and the
install/README.md version line move to 3.1.0-rc.2 together; the claim
registry's verbatim README blocks follow in the same commit.
node scripts/version-agreement.js v3.1.0-rc.2 prints
PASS version agreement: 3.1.0-rc.2 in 12 places.
```
Registry verbatims to move: C-28-004, C-28-006, C-28-091, C-28-092 (+ any new README upgrade-line row). Add the dated re-measurement line to C-28-005/091/092 mechanisms (IN-41). `install/README.md:13` rc-tag sentence must be reworded at 3.1.0.

### `CHANGELOG.md`

**Versions note analog** (lines 14-17, the 2.2.0 exception):
```markdown
> `2.2.0` (tag `v2.2`, 2026-10-19) was cut ahead of strict SemVer on purpose. grugops is not yet
> promoted, so the break-contract is relaxed for this one release: it carries the Phase 33 to 34.1
> changes, which include removals (...) that a strict SemVer read would
> call MAJOR. SemVer applies again from the release after it.
```
**Entry analog** (lines 28-34): `## [3.0.0] - 2026-11-23`, a lead paragraph naming the phases and milestone tag, then `### Added`, `### Changed`, `### Fixed`, `### Security`, `### Deprecated`, `### Removed`. No word `understand`/`comprehension`.
**Companion test fix:** `scripts/flow-guidance-text.test.ts:999` and `:1326` both do `CHANGELOG.slice(CHANGELOG.indexOf("## [Unreleased]"))`; change to `"## [3.0.0]"` (and the failure messages) in the same commit.

### `CONTRIBUTING.md` release records

**Analog:** `#### 3.1.0-rc.2, 2026-12-02` (lines 282-345). New records go above it (newest first), bullets in this order: commit + tag + who pushed + step-2 check output; trusted publisher; CI runs; release run (`ci-passed` line verbatim, stage id, shasum, dist-tag); environment/deployment; Approval; `npm view ... dist-tags --json` printed; provenance; lockdown; log notices. Plus the D-14 registry run (rc.1 precedent lines 384-387: command, exit codes, scratch HOME and npm cache).
Folded edits: WR-21 at 287-292, 416, 451; IN-46 at 325-327; IN-47 one sentence in 293-306 (exact text in 48-RESEARCH § Folded fixes).

### `scripts/install-docs.test.ts` / `scripts/version-agreement.test.ts`

Current line 87:
```ts
const inexact = npxPinsIn(line).some((pin) => pin !== "<version>" && !NPX_VERSION_SHAPE.test(pin));
```
Replace with `!PLACEHOLDER_PIN_RE.test(pin)`, `PLACEHOLDER_PIN_RE = /^<version>(?:$|\.$|[^0-9A-Za-z.+-])/`; update doc comment lines 73-83 (last sentence on placeholder). IN-45: hand-written `inexact` column in the table at 220-238; rename `version-agreement.test.ts:174` title to "...keeps one of them, the same pin the docs rule reads". Add cases to existing files only (new test files move `SCRIPTS_TEST_FILE_COUNT`).

## Shared Patterns

### Claim anchor + registry row + cardinality in one commit
**Source:** plan 43-09/46-09 pattern above. **Apply to:** both new pages, every absolute in new link lines, the README upgrade line. Order: write text with anchor, add row, run `check-claim-anchors`, move cardinality from `check-audit-register`'s refusal text, move test mirror, add registry annotation.

### Pins read from the gate's own refusal on a clean export
**Apply to:** all count pins. Run on `git archive HEAD | tar -x -C <scratchpad>` with `CHECK_ROOT=<dir>` (untracked `grugops-roadmap-proposal.md` skews the working tree). Quote the FAIL text verbatim in a dated MOVED paragraph.

### Watched files need dispositions
**Apply to:** `docs/concepts.md`, `agent-factory/README.md`. One `48-NN.md` per plan that edits them; base commit unchanged.

### No-fabrication evidence
**Apply to:** CONTRIBUTING records, CHANGELOG, consultant host lines. State only what a human said or a command printed; else `UNKNOWN - verify`. Human steps (tag pushes, `npm stage approve`, `v3.1` push) are checkpoints.

### Compiled twins
**Apply to:** any non-test `.ts` under `scripts/`, `install/`, `hooks/` (check-audit-register.ts, check-*.ts pins, npx-marker.ts). `npm run build` then `npm run freshness`.

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| (content of) `docs/upstream-sources.md` / `docs/consultant.md` running example | doc content | — | No existing page walks one synthetic example across a kit workflow; use the verbatim feature facts in 48-RESEARCH § Feature facts (contract/workflow strings) |

## Metadata

**Analog search scope:** `docs/`, `docs/audit/`, `scripts/`, `CHANGELOG.md`, `CONTRIBUTING.md`, `README.md`, `agent-factory/README.md`, git history (`8c222a02`)
**Files scanned:** ~20
**Pattern extraction date:** 2026-12-14
