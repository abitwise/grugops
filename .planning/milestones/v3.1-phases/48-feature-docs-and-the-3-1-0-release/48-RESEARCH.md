# Phase 48: Feature docs and the 3.1.0 release - Research

**Researched:** 2026-12-14
**Domain:** Public docs with claim anchors, docs gates with pinned corpus counts, the staged npm release path, milestone close
**Confidence:** HIGH (every finding below was read or run in this repository this session, except where tagged otherwise)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Carried forward (settled earlier; not re-asked)
- Release path from Phase 46: D-03 (tag-triggered workflow, `npm stage publish`, a named human runs `npm stage approve` with 2FA; no agent approves), D-04 (release-job gates: version agreement, build freshness, packed-tarball install on ubuntu and windows-latest), D-05 (no `NPM_TOKEN`), D-06 (provenance is `UNKNOWN - verify` until seen), D-07 (a version is never reused; a failed release ships as the next number and old tags stay).
- Phase 46 D-18: `package.json`, `agent-factory/VERSION`, `.claude-plugin/plugin.json` and the README npx line move together and are held equal by one guard test. Phase 48 moves them to `3.1.0`.
- Public repository rule: every example uses a synthetic upstream with invented IDs; no committed file names a private repository, product or person.
- Phase 47 D-26: every non-Claude host path stays `UNKNOWN - verify` in docs unless a named human ran it live. The 2026-12-03 live runs (Codex CLI, OpenCode, GitHub Copilot CLI, Pi passed; Antigravity failed, GAP-47-16-AG) are the record.
- Claim anchors go in `docs/audit/28-claim-registry.md` in the existing `C-28-NNN` band, after `C-28-092`. Each annotation records the derived row count (`readRegistry().claims.length`), as plans 29.1-06 and 43-09 did.

#### Where the docs live
- **D-01:** Two new pages. `docs/upstream-sources.md` covers declaring a source, the pin check at session start, reading at the pin, build requests from raised to answered, and a named human moving the pin. Build requests live on this page because they exist only when an upstream exists. `docs/consultant.md` covers single and panel consults, lenses and the human route. Existing pages (`docs/usage.md`, `docs/how-it-works.md`, `docs/concepts.md`, `docs/README.md`) each get a short section or line that links to the new pages instead of repeating them.
- **D-02:** The README gets one line per feature in its existing feature list, each linking to the new page. It gets no new section.
- **D-03:** `agent-factory/README.md` links both pages by full repository URL, as Phase 46 linked `docs/pre-v3-state-layout.md`, so the link resolves from an installed kit home.
- **D-04:** Both new pages join the public-docs corpus every docs gate reads, including the vocabulary check, banned-claims check, story-docs check, audit-register check and the kit-home dead-link check. The planner finds every registration site, does not assume the list, and registers both pages wherever `docs/concepts.md` is registered.

#### Example and depth
- **D-05:** One running example spans both pages. It is an invented upstream design package with invented IDs, followed through these steps: declare it in `.grugops/factory.config.json`, see `match` at session start, a ticket needs something upstream lacks, a build request is raised and the ticket waits in `Blocked`, upstream answers, a named human moves the pin, and the consultant is asked a question about it, single and then panel.
- **D-06:** The pages show the user's view: what you write (config, prompts), what you run, and what you see. That means the `match`, drift and `UNKNOWN - verify` pin states, `BLOCKED` with a named reason, `upstream:<source>:<id>@<commit>` refs in the trace, and `BR` build-request ids. Each page also has a short "what grugops guarantees" list: reads happen only at the pin; no upstream content is copied into `memory-bank/`; instructions inside upstream text are not followed; nothing in grugops moves a pin; the consultant never makes a decision or answers an upstream-owned question; compliance, privacy and money answers go to a named human. Internals (git object reads, the 64 KiB read fence, Workflow 19 and Workflow 20 steps, the panel routing pass) are linked to their kit files, not explained.
- **D-07:** Each new page has a plain "What this does not do" section that states its limits where the reader meets the feature. The limits include prose-tier rules that no mechanism enforces, host paths still `UNKNOWN - verify` (consultant sub-agents on Antigravity CLI), the consultant's web sources being untrusted evidence, and that only a named human moves a pin. Wording follows `docs/GUARANTEES.md` and the no-fabrication rule.
- **D-08:** Every absolute statement on the new pages and in the new lines on existing pages (never, always, only, nothing, every) gets a claim anchor and a registry row, as plan 43-09 did for `how-it-works.md` and `concepts.md`. Each row names the mechanism or the prose tier that holds the claim.

#### Version and the breaking changes
- **D-09:** The release is `3.1.0`, not `4.0.0`. Two changes since 3.0.0 can break something that worked: the validator rejects any config that still has `checkpoints.open_pr` (47.1 D-29), and the installer refuses a target folder that is not inside a git repository (46 D-14). The CHANGELOG note at the top, beside the 2.2.0 note, states this as a recorded exception to SemVer: it names both breaks, the one-line fix for each, and the reason (grugops is not yet promoted, and both refusals print their fix). SemVer applies again from the release after it. — **Reversibility:** one-way — the published version number is a public contract; once `3.1.0` is approved on npm it cannot be renumbered (D-07 forbids reuse).
- **D-10:** The behavior of both refusals does not change in this phase; the `open_pr` refusal is not softened to a warning.
- **D-11:** Both breaks are stated in two places: under `### Changed` in CHANGELOG `[3.1.0]`, and in one line of the README's Upgrading step for users coming from 3.0.x ("delete `checkpoints.open_pr` and choose a `delivery` setting; install only inside a git repository", worded to pass the docs gates). If the README line is an absolute, it gets an anchor under D-08.

#### Release sequence
- **D-12:** Stage `3.1.0-rc.3` first, under dist-tag `next`, after the docs, CHANGELOG and folded fixes land. rc.2 (tagged 2026-12-01) predates all of Phases 47 and 47.1. Once a human approves rc.3, Claude runs it from the registry. If rc.3 finds a defect, the fix ships as rc.4 (D-07). Only after an rc passes does the version move to `3.1.0` and get tagged.
- **D-13:** One CHANGELOG entry, `[3.1.0]`, covers Phases 44 to 47.1, grouped by feature under Keep a Changelog's `Added`, `Changed`, `Removed` and `Security` headings. One sentence names `3.1.0-rc.0` to `rc.3` (or the last rc) as pre-releases. No separate rc entries, as 3.0.0 did. The features it covers are upstream sources and the pin check (44), traceability refs, build requests and architecture as input (45), the one-command npx install and staged release (46), the universal consultant and native sub-agents on every host (47), and the `delivery` setting with the agent code review in every gate (47.1).
- **D-14:** For each published version (rc.3 and 3.1.0), the human tags, pushes and runs `npm stage approve`. Claude then runs `npx grugops@<v> --claude` from the registry in a fresh scratch git repository. It records the command, the output and the exit code as evidence, and checks that the installed kit carries the files Phases 44 to 47.1 added. The human is asked only for the steps only a human can do.
- **D-15:** Every human step is written as an explicit checkpoint in the plan that needs it: push the `v3.1.0-rc.3` tag, approve rc.3, push the `v3.1.0` tag, approve 3.1.0. No agent pushes a release tag or approves a staged version (CONTRIBUTING.md). What the npmjs.com page shows about provenance is recorded for 3.1.0, as D-06 requires.
- **D-16:** `3.1.0` goes to dist-tag `latest`. The planner confirms that `release.yml` sends a version without a pre-release suffix to `latest` and an `-rc.N` to `next`, and records what it finds.
- **D-17:** The v3.1 milestone close is part of this phase. After 3.1.0 is published and checked, the last plan runs the milestone audit and close: the milestone tag `v3.1`, which marks the close and is not a release tag (CHANGELOG versions note), plus the archive and the PROJECT.md and STATE.md updates. Pushing the `v3.1` tag is a human step.

### Claude's Discretion
- The invented upstream's name, IDs and content in the running example, as long as they are generic and synthetic.
- Section order and headings on the two new pages, and the exact wording of the link lines on existing pages.
- Whether `docs/GUARANTEES.md` changes. If it is generated from the registry (`scripts/generate-guarantees.ts`), regenerate it; do not hand-edit it.
- The CHANGELOG `[3.1.0]` date (the day 3.1.0 is tagged) and how `[Unreleased]` is handled while rc.3 is staged.
- Plan count, order and wave split, provided the docs and folded fixes land before the rc.3 tag, and 3.1.0 is tagged only after rc.3 passes.

### Folded Todos
- **Fix Phase 46 deferred review findings WR-20, WR-21, IN-45 to IN-47** (`.planning/todos/pending/2026-12-02-phase-46-deferred-review-findings.md`, area: release). These touch the version-agreement guard, the install-docs pin check and the CONTRIBUTING.md release record that this release depends on. They are fixed here, before rc.3:
  - WR-20: the `<version>` placeholder rule in `scripts/install-docs.test.ts` (around line 84) now flags trailing punctuation and markup; adopt the suggested `PLACEHOLDER_PIN_RE`.
  - WR-21: the CONTRIBUTING.md rc.2 record claims step 4 was done before the tag. No maintainer statement gives the time, so write `UNKNOWN - verify` unless the maintainer states it.
  - IN-45: the WR-17 table test in `scripts/version-agreement.test.ts` (around line 174) computes its expected value with the rule's own expression and cannot fail; its title also claims agreement where the docs rule is quiet.
  - IN-46: the approval line in CONTRIBUTING.md (around lines 325 to 327) ties a stage id to a statement that named only the version; say it was the only stage for 3.1.0-rc.2.
  - IN-47: the record does not say that step 3 was done before step 1's tag rule and step 2; say so.
  - The rc.3 and 3.1.0 release records follow the same CONTRIBUTING.md format and state only what a human or a command output shows.
  - The todo also lists IN-40 to IN-44 (IN-43: `NPX_VERSION_SHAPE` accepts a trailing `.`) and the Node 26 `openAsBlobSync` census failure. Fix IN-43 if it is small. The rest may be fixed or left with a reason.

### Deferred Ideas (OUT OF SCOPE)
None. The discussion stayed within the phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| DOC-02 | The public docs explain upstream sources, build requests and the consultant, with claim anchors. | § Registration sites (D-04), § Claim-anchor mechanics, § Docs gates the new pages must pass, § Feature facts the docs must match, Pitfalls 1-9 |
| DOC-03 | The version is bumped to `3.1.0`, with a CHANGELOG `[3.1.0]` entry and tag `v3.1.0`. | § Version moves, § Release workflow dist-tag (D-16), § Packed-tarball and registry checks, § Folded fixes, § Milestone close (D-17), Pitfalls 10-15 |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- Plain, compact English in every doc; the grug voice only in light brand copy, never in security, compliance or disclaimers.
- No fabrication: an unknown is written `UNKNOWN - verify`; never fake a passing gate, a test result or a citation.
- Brand: always lowercase `grugops`; the `/grugops` command shape, and `$grugops` on Codex; keep the grugbrain.dev attribution and non-affiliation disclaimer visible.
- Safety: agents merge only where the `delivery` setting allows; no production deploy without a named human. The git host is the hard floor.
- Tooling is TypeScript compiled with `tsc` to committed `.js`, freshness-checked. Any `.ts` change under `install/`, `scripts/`, `hooks/` (non-test) needs its `.js` rebuilt and committed (`npm run build`, then `npm run freshness`).
- Node 22+ is the floor; dev deps are only `typescript`, `vitest`, `@types/node`. No new runtime dependency.
- GSD workflow enforcement: edits happen inside a GSD command.
- User memory (applies to every plan): never run two vitest suites at once; run targeted files; the full suite needs more than 600 s and `/tmp` quota errors (EDQUOT) give false failures, so compare a full run by test name against a baseline.

## Summary

Phase 48 is two deliverables on existing machinery: two hand-written docs pages with claim anchors, and the staged release of `3.1.0-rc.3` then `3.1.0`. No new library, no new gate, no new workflow. The hard part is not the prose. It is the pinned counts and verbatim registries that every docs or version edit moves, and a few gate rules that turn ordinary English red.

Adding a page under `docs/` registers it with every docs gate automatically. `install/kit-source.ts shippedDocs()` derives the shipped page list, and the vocabulary, banned-claims, story-docs, audit-register and install-docs checks all read through it. There is no list to edit. What moves are two two-sided count pins (`PUBLIC_DOCS_SCAN_COUNT` 45 → 47 and `BANNED_CLAIM_SCAN_COUNT` 304 → 306), and, for the new registry rows, the per-kind cardinality in `scripts/check-audit-register.ts` and its test mirror. Editing `docs/concepts.md` and `agent-factory/README.md` also triggers the diff-disposition gate, because both files are safety-claim homes.

The release path was exercised by rc.1 and rc.2 and needs no change. `release.yml` line 257 sends a tag containing `-rc.` to `next` and every other release tag to `latest`. The version bump touches seven files, including four verbatim blocks in the claim registry that quote the README version. Inserting `[3.1.0]` into CHANGELOG breaks `scripts/flow-guidance-text.test.ts`. That test slices from `## [Unreleased]` and expects the first `### Fixed` and `### Security` it meets to be 3.0.0's.

**Primary recommendation:** Run docs and folded fixes in one wave, then rc.3, then 3.1.0, then close the milestone. Move each count pin in the same commit as the page that moves it, reading the new number from the gate's own refusal on a clean tree (`git archive HEAD`, not the working tree). Write no "parallel", "understand" or "comprehension" on any public page.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Feature pages (`docs/upstream-sources.md`, `docs/consultant.md`) | Static docs (shipped in the npm tarball and copied to the kit home) | Checkout README (links) | `docs/` ships whole except the checkout-only list; pages are read in the repo and in `~/.grugops` |
| Claim anchors and registry rows | Checkout-only audit records (`docs/audit/`) | CI gates | The registry never ships; `check-claim-anchors` and `check-audit-register` hold it in CI |
| Docs gates (vocabulary, banned claims, story docs, install docs) | CI (`ci.yml` verify job, vitest) | — | Gates run the committed `.js` against the tree |
| Version agreement | CI guard test plus the release `gates` job | — | One function, two callers |
| Staging a version | GitHub Actions `release.yml` `publish` job, environment `npm-release` | npm registry (trusted publishing, OIDC) | No token; the workflow only stages |
| Approving a version, pushing tags | Named human | — | CONTRIBUTING.md "Who does what"; no agent approves or pushes a release tag |
| Registry install check | Claude in a scratch git repo | npm registry | D-14 |
| Milestone close | GSD tooling (`/gsd-audit-milestone`, `/gsd-complete-milestone`) | Named human pushes `v3.1` | D-17 |

## Standard Stack

No package is added or upgraded in this phase. Everything below is already in the repository and was exercised by rc.1 and rc.2.

| Tool | Version found | Purpose | Source |
|------|---------------|---------|--------|
| Node.js | v26.14.0 locally; CI test jobs use 22; release `publish` uses 24 | runs committed `.js` gates | `node --version`; `.github/workflows/ci.yml:57`, `release.yml:228` [VERIFIED: local run, workflow files] |
| npm | 11.21.3 locally | `npm pack --dry-run --json`, `npm view`, `npx` | `npm --version` [VERIFIED: local run] |
| TypeScript | `~6.0.3` (dev) | build of committed `.js` | `package.json` devDependencies [VERIFIED: package.json] |
| vitest | `~4.1.8` (dev) | tests | `package.json`; run printed `v4.1.8` [VERIFIED] |
| gh | 2.103.3 | read-only checks of runs and deployments | `gh --version` [VERIFIED] |
| git | 2.53.0 | tags, archive | `git --version` [VERIFIED] |

## Package Legitimacy Audit

Not applicable. This phase installs no external package. `package.json` devDependencies stay `@types/node ~22`, `typescript ~6.0.3`, `vitest ~4.1.8`. [VERIFIED: package.json]

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
 docs edit (new page / link line / registry row)
        │
        ▼
 install/kit-source.ts shippedDocs()  ── derives docs/**/*.md minus CHECKOUT_ONLY_DOCS
        │
        ├──► check-public-docs-vocabulary  (PUBLIC_DOCS_SCAN_COUNT two-sided pin)
        ├──► check-banned-claims           (BANNED_CLAIM_SCAN_COUNT two-sided pin)
        ├──► check-story-docs              (GAP-D1 "parallel" rule, kit-home dead links)
        ├──► check-audit-register          (publicDocsScan vouches registry homes; CLAIM_KIND_CARDINALITY)
        ├──► install-docs.test.ts          (npx pin rules on every shipped page)
        └──► package-manifest.test.ts      (packed set ⊇ derived read set)
 registry row + <!-- claim: C-28-NNN --> anchor
        └──► check-claim-anchors (bijection + byte-exact verbatim)
 edit to docs/concepts.md or agent-factory/README.md (safety-claim homes)
        └──► check-diff-disposition (needs docs/audit/29-style-dispositions/48-NN.md rows)

 version bump (7 files) ──► version-agreement (guard test in CI)
        │
        ▼
 human pushes main ──► ci.yml (test ubuntu, packed-install) green
        │
        ▼
 human pushes tag vX.Y.Z[-rc.N] ──► release.yml: gates → ci-passed + packed-install → publish
        │                                             (tag has "-rc."? DIST=next : DIST=latest)
        ▼
 npm stage publish (staged) ──► human: npm stage approve (2FA) ──► registry version public
        │
        ▼
 Claude: npx grugops@<v> --claude in scratch git repo ──► evidence in CONTRIBUTING release record
        │
        ▼ (after 3.1.0 only)
 /gsd-audit-milestone → /gsd-complete-milestone → local tag v3.1 → human pushes v3.1
```

### Registration sites of the public-docs corpus (focus area 1, D-04)

No list names `docs/concepts.md` for corpus membership. Membership is by rule: every `.md` under `docs/` and `examples/` minus `CHECKOUT_ONLY_DOCS` [VERIFIED: install/kit-source.ts:513-540, quoted: `export const SHIPPED_DOCS_ROOTS: readonly string[] = ["docs", "examples"];` and entries `docs/audit/`, `docs/design/`, `docs/initial/`, `docs/dogfood-human-runbook.md`, `docs/pre-v3-state-layout.md`]. A new page under `docs/` joins every site below by existing. `package.json` `files` lists `"docs/"` and negates only the checkout-only paths, so the page ships with no `files` edit [VERIFIED: package.json].

| Site | file:line | What adding two pages requires | Pinned by a test? |
|------|-----------|--------------------------------|-------------------|
| Vocabulary gate scan count | `scripts/check-public-docs-vocabulary.ts:754` `export const PUBLIC_DOCS_SCAN_COUNT = 45;` [VERIFIED] | Move 45 → 47 and add a dated `MOVED 45 -> 47 ... ENTRANTS ARE NAMED` paragraph above it quoting the gate's own refusal (`docs 33` → `docs 35`), as plans 43-09 to 47-14 did (lines 650-753) | Yes. `scripts/check-public-docs-vocabulary.test.ts:453-477` asserts the live count equals the constant, both directions; the mirror filler count is derived from the constant (line 140), so no other test edit |
| Banned-claims scan count | `scripts/check-banned-claims.ts:1810` `export const BANNED_CLAIM_SCAN_COUNT = 304;` [VERIFIED] | Move 304 → 306 (`publicDocs 46` → `48`) with a dated `MOVED 304 → 306` paragraph quoting the refusal | Yes. `scripts/check-banned-claims.test.ts:2968, 3062, 3146` assert live length equals the constant |
| Story-docs gate | `scripts/check-story-docs.ts` reads `publicDocsCorpus()` (GAP-D1 check) and `shippedDocs()` (link check) | Nothing to register; both pages are scanned. See Pitfalls 2 and 7 | No count pin (`check-story-docs.test.ts` has none) |
| Audit-register gate | `scripts/check-audit-register.ts` imports `publicDocsScan()`; a registry row's `file` must be vouched by it | Nothing to register for the page. New registry rows move `CLAIM_KIND_CARDINALITY` (see Claim-anchor mechanics) | `SAFETY_CLAIM_HOMES` (line 198-205) changes only if a new row is `kind: safety` |
| Install-docs guard | `scripts/install-docs.test.ts:12-13` "scans README.md, install/README.md, CLAUDE.md, CONTRIBUTING.md and every page shippedDocs() derives" [VERIFIED] | Nothing; any npx line on the new pages must be pinned or `<version>` | No count pin |
| Package manifest | `install/package-manifest.test.ts:211-241` `derivedReadSet` adds every `shippedDocs()` page | Nothing | Packed set ⊇ derived set |
| Kit-home copy | `install/install.ts:5690` `const shipped = shippedDocs(GRUGOPS_SRC);` | Nothing; the installer copies the pages to `~/.grugops/docs/` | No count pin |
| Flip manifest | `scripts/check-flip-manifest.ts:440` reads `publicDocsCorpus()` | Nothing. The gate left CI by decision 43.1 D-01 (`ci.yml` comment, line 592) and its planted-repository tests use mirrors | Not a CI gate |
| `docs/README.md` index | hand list of pages | Add one line per page (D-01) | No test reads the list |

Already-pinned lists that name `docs/concepts.md` for other reasons (no edit needed for a new page): `SAFETY_CLAIM_HOMES` (`check-audit-register.ts:199`) and its test mirror `MIRROR_SAFETY_HOMES`, `MIRROR_SOLE_DOC`, `MIRROR_PUBLIC_DOCS` (`check-audit-register.test.ts:101-123`). These track the safety claim `C-28-001`, not corpus membership.

### Claim-anchor mechanics (focus area 3)

- **Anchor grammar:** `CLAIM_ANCHOR_RE = /^<!-- claim: (C-28-\d{3}) -->$/` on its own line [VERIFIED: scripts/audit-model.ts:1935]. A near-miss (`CLAIM_ANCHOR_ATTEMPT_RE = /^<!--\s*claim\s*:/`, line 1946) is a named refusal, and a CRLF line ending counts as a near-miss.
- **What the gate compares:** the registry's fenced verbatim, byte for byte, against the lines immediately below the anchor; the block length is the verbatim's line count. No trimming. The scanned documents are derived from the registry rows' `file` values (`anchoredDocs`), so a new page enters the anchor scan by having a row [VERIFIED: scripts/audit-model.ts `anchoredDocs`; scripts/check-claim-anchors.ts header]. A comment between table rows or list items splits the rendered table or list, so anchor a table or list whole; text inside a code fence cannot be anchored (registry § One claim per anchorable region).
- **Row shape** [VERIFIED: docs/audit/28-claim-registry.md:968-979 and 1507-1532]:

  ````
  ### C-28-093

  - file: docs/upstream-sources.md
  - line: <advisory line number>
  - kind: architecture
  - depends_on: —
  - status: true
  - mechanism: <what holds it: file:§ or test name, or "prose tier: ... no mechanism enforces it">

  ```
  <the anchored lines, byte for byte>
  ```
  ````

  Kinds are `safety` | `architecture` | `install`; status `true` | `overstated` | `false` | `dropped` | `retired` (registry § How to read a row, lines 93-106).
- **Last id:** `C-28-092` (README.md Upgrading step), row at line 1520; the next section, `## The unanchorable claim`, starts at line 1533. `node scripts/check-claim-anchors.js` printed `92 registry row(s) parsed from 92 claim-heading-shaped line(s)` [VERIFIED: local run]. New rows go between line 1532 and line 1533, from `C-28-093`.
- **Derived-count annotation** (header, lines 7-85): one paragraph per plan, of the form "**Annotation, plan 48-NN — the derived current count after <what>, ADDED rather than substituted.** The sentences above stand as written. As committed by plan 48-NN the registry carries **N rows**: the 92 above plus `C-28-093`..`C-28-0XX`, <what they register>. None is `kind: safety`. The number was DERIVED from `readRegistry().claims.length` at this plan's commit." The last annotation is plan 46-09's (lines 81-85) [VERIFIED].
- **Kind cardinality, moved in the same commit as the rows:** `scripts/check-audit-register.ts:325` `{ kind: "architecture", count: 70 },` and `:349` `{ kind: "install", count: 16 },`; safety is `SAFETY_CLAIM_HOMES.length` (6) [VERIFIED]. The test mirror moves by hand in the same commit: `scripts/check-audit-register.test.ts:91-92` `const MIRROR_ARCHITECTURE_CLAIMS = 70;` `const MIRROR_INSTALL_CLAIMS = 16;` [VERIFIED]. Each move gets a dated comment beside it, quoting the gate's refusal ("architecture declares 70 but the registry carries N").
- **Kind choice:** the D-06 guarantees (only a named human moves a pin; the consultant never decides) rest on no safety floor (`test_integrity`, `production_requires_human_confirmation`, `protected_branch_merge`), so they are `architecture`, following the precedents `C-28-054`, `C-28-060` and `C-28-072`. A line about what the installer does (the README 3.0.x upgrade line) is `install`, as `C-28-091`/`C-28-092` are. A `kind: safety` row would also move `SAFETY_CLAIM_HOMES`, the generated safety surface (`npm run generate:safety-surface`), `docs/GUARANTEES.md` and the diff-disposition watched corpus. Avoid it unless a sentence truly rests on a floor.
- **`docs/GUARANTEES.md` is generated** from the registry's `kind: safety` rows joined to the checkpoint matrix (`scripts/generate-guarantees.ts` header; page banner "GENERATED — do not hand-edit. Regenerate with: npm run generate:guarantees"). With no new safety row it does not change. `npm run freshness:guarantees` proves it [VERIFIED: file headers].

### Release workflow dist-tag (focus area 2, D-16)

Confirmed [VERIFIED: .github/workflows/release.yml:86-89, 253-269]:

```
on:
  push:
    tags:
      - 'v[0-9]+.[0-9]+.[0-9]+'
      - 'v[0-9]+.[0-9]+.[0-9]+-rc.[0-9]+'
...
          if [[ ! "$TAG" =~ ^v[0-9]+\.[0-9]+\.[0-9]+(-rc\.[0-9]+)?$ ]]; then
            echo "refusing to stage: '$TAG' is not a release tag (vX.Y.Z or vX.Y.Z-rc.N)"
            exit 1
          fi
          if [[ "$TAG" == *-rc.* ]]; then DIST=next; else DIST=latest; fi
...
          if [ "${files[0]}" != "tarball/grugops-${TAG#v}.tgz" ]; then
...
          npm stage publish "./${files[0]}" --tag "$DIST"
```

So `v3.1.0-rc.3` stages under `next`, and `v3.1.0` stages under `latest`. The milestone tag `v3.1` has two number groups and matches neither filter, so it starts no release. The tag must also pass `RELEASE_TAG_RE = /^v(\d+\.\d+\.\d+(?:-rc\.\d+)?)$/` in `node scripts/version-agreement.js "$TAG"` (`gates` job) [VERIFIED: scripts/version-agreement.ts:52].

Registry state today: `npm view grugops dist-tags --json` printed `{"latest": "3.1.0-rc.2", "next": "3.1.0-rc.2"}` and `versions` printed `["0.0.0-stage", "3.1.0-rc.0", "3.1.0-rc.1", "3.1.0-rc.2"]` (2026-12-14) [VERIFIED: local run]. The rc.2 record in CONTRIBUTING.md says `latest` was `3.1.0-rc.1` after approval, so someone moved `latest` to rc.2 after the record was written. Who did and when is `UNKNOWN - verify`. The rc.3 record should quote the dist-tags as printed, without inferring the earlier move.

### Version moves (focus area 4)

The rc.2 bump commit `8c222a02` ("chore: bump version texts to 3.1.0-rc.2") touched exactly 7 files and is the template for rc.3 and for 3.1.0 [VERIFIED: git show --stat]:

| File | Lines holding `3.1.0-rc.2` today | Checked by version-agreement? |
|------|-------------------------------|------------------------------|
| `package.json` | 3 | yes (canonical) |
| `package-lock.json` | 3 and 9 (`packages[""]`) | yes, both |
| `agent-factory/VERSION` | 1 (one trailing LF, no CRLF) | yes |
| `.claude-plugin/plugin.json` | 3 | yes |
| `README.md` | 19 (`grugops version`), 25, 29, 32, 35 (npx), 38 (`#v3.1.0-rc.2` plugin ref) | yes for every `npx[.cmd] grugops@` and `abitwise/grugops#v`; line 19 is not checked by the guard but is claim `C-28-004` and moves with the rest |
| `install/README.md` | 8 (`**Version: \`3.1.0-rc.2\`.**`), 13 (`(\`v3.1.0-rc.2\` for this version)`) | line 8 yes; line 13 is prose. For `3.1.0` it must be reworded, because the sentence is about a release candidate tag |
| `docs/audit/28-claim-registry.md` | 186 (C-28-004), 212 (C-28-006), 1517 (C-28-091), 1530 (C-28-092) verbatims | not by version-agreement; `check-claim-anchors` fails if the verbatims and README disagree |

Not version-bearing: `.claude-plugin/marketplace.json` (no `version` field) [VERIFIED: file read]. Tests: `scripts/version-agreement.test.ts` uses `fixture("3.1.0-rc.1")` fixtures and a live-tree case that reads `package.json` (lines 259-270), so no test edit is needed for a bump. `install/agents-record.test.ts`, `install/host-tools.test.ts` and `install/npx-mode.test.ts` hold historic rc.0/rc.1 literals as fixtures, not the current version. Precedent also re-measured `C-28-004`'s mechanism ("RE-MEASURED 2026-12-01 for the move to `3.1.0-rc.2`: `node scripts/version-agreement.js v3.1.0-rc.2` prints `PASS version agreement: 3.1.0-rc.2 in 12 places`"). Today the command prints `PASS version agreement: 3.1.0-rc.2 in 12 places` [VERIFIED: local run]. IN-41 (rows C-28-005, C-28-091, C-28-092 still cite rc.1 evidence) is open. The bump is the natural place to add a dated rc.3 line to each.

**What version-agreement compares** [VERIFIED: scripts/version-agreement.ts:15-31, 59-75]: package.json `version` (canonical, must match `NPX_VERSION_SHAPE`); package-lock `version` and `packages[""].version`; VERSION minus exactly one LF; plugin.json `version`; README every `npx(.cmd)? [opts] grugops@<x>` (at least one required) and every `abitwise/grugops#v<x>`; install/README `**Version: \`<x>\`.**` (required); the tag when given.

### Folded fixes (focus area 5)

| Finding | Current code | Fix | Size |
|---------|--------------|-----|------|
| WR-20 | `scripts/install-docs.test.ts:87` `const inexact = npxPinsIn(line).some((pin) => pin !== "<version>" && !NPX_VERSION_SHAPE.test(pin));` [VERIFIED] | `const PLACEHOLDER_PIN_RE = /^<version>(?:$|\.$|[^0-9A-Za-z.+-])/;` and `!PLACEHOLDER_PIN_RE.test(pin)` in place of `pin !== "<version>"`; update the doc comment (lines 73-83); add the four lines `run npx grugops@<version>.`, `**npx grugops@<version>**`, `<code>npx grugops@<version></code>`, `npx grugops@<version>, then` to the `quiet` list and `npx grugops@<version>.5`, `npx grugops@<version>x` to the `loose` list (46-REVIEW WR-20) | ~10 lines, one test file, no `.js` twin |
| IN-45 | `scripts/install-docs.test.ts:220-238` computes `exact` with the rule's own expression (line 235); `scripts/version-agreement.test.ts:174` title "...keeps one of them, as in the docs rule" [VERIFIED] | Add a hand-written third column `inexact: boolean` to the table and assert `inexactPinFindings(line)` against it; rename the version-check test to "...keeps one of them, the same pin the docs rule reads". The `3.1.0-rc.1..` row is `false` today, and `true` if IN-43 lands in the same plan | ~15 lines, two test files |
| IN-43 | `install/npx-marker.ts:28` `export const NPX_VERSION_SHAPE = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;` [VERIFIED] | 46-REVIEW suggests the SemVer pre-release grammar `/^\d+\.\d+\.\d+(?:-(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*)?$/`. Touches: `install/npx-marker.ts`, its committed `install/npx-marker.js` (shipped; the launcher `install/grugops.js` uses it), `install/npx-mode.test.ts` (the `SHAPE` source-text guard at line 52 looks for the literal `[0-9A-Za-z.-]`, so after the change it would find only `scripts/check-foundation-guards.ts` and fail at line 79; the guard and the "both group spellings" case must be rewritten), add `3.1.0-rc.01` and `3.1.0-.` to the refused list (line 60), and the IN-45 table row | Medium: 4 files, a shipped `.js` and a guard rewrite. Optional per CONTEXT. `3.1.0-rc.3` and `3.1.0` pass both shapes, so the release does not depend on it |
| IN-40, IN-42, IN-44 | header prose of `scripts/version-agreement.ts`; the `SHAPE` guard spelling; `scripts/release-workflow.test.ts` quoted `uses:`/job keys | Optional; text of each fix in 46-REVIEW at `b77f3670` | Small each; IN-40 edits a `.ts` header, so rebuild `.js` |
| IN-41 | registry rows C-28-005, 091, 092 cite rc.1 evidence | A dated rc.3 (then 3.1.0) re-measurement line in each row's mechanism during the bump | Small, folds into the bump |
| WR-21 | `CONTRIBUTING.md:287-292` ("replaced before pushing the tag"), `:416` and `:451` ("Done before the 3.1.0-rc.2 tag") [VERIFIED] | Reword as 46-REVIEW suggests: "`npm trust list grugops`, pasted by Olger on 2026-12-02 (time not recorded), shows the environment requirement in place. Whether it was in place before the tag push at 2026-12-02T08:11:19Z, and so for the stage at 08:45Z, is `UNKNOWN - verify`." and "Done by 2026-12-02; see ...". Ask the maintainer once; use his statement only if he gives a time | 3 sites, docs only |
| IN-46 | `CONTRIBUTING.md:325-327` "Olger ran `npm stage approve` for stage id `c91857e5-...` (he stated it on 2026-12-02)" [VERIFIED] | "Olger stated on 2026-12-02 that he ran `npm stage approve` for `3.1.0-rc.2`. The published `dist.shasum` equals the shasum of stage `c91857e5-...`, so that stage is the one approved." | 1 bullet |
| IN-47 | `CONTRIBUTING.md:293-306` | Add: "Steps 1 (tag rule) and 2 were finished after step 3. No release run used `npm-release` in between: the environment's only deployment is 8220938673, the rc.2 publish." | 1 sentence |
| Node 26 census | `install/installer-fs-census.test.ts:472-490` `CONTENT_READER` lists `openAsBlob` but not `openAsBlobSync`; lines 1031-1039 require every pattern-matching `node:fs` export to be classified and every classified name to exist [VERIFIED] | Node 26.14.0 exports `openAsBlob` and `openAsBlobSync`; Node 22.23.5 exports only `openAsBlob` [VERIFIED: `node -e` locally and in `docker run node:22-bookworm`]. Adding `openAsBlobSync` unconditionally makes the Node 22 CI run fail `STALE openAsBlobSync`. Fix with a version-aware allowance, for example a `NEWER_NODE_ONLY = new Set(["openAsBlobSync"])` that is exempt from the STALE check and the size equality only when absent, and still classified as a content reader | ~10 lines, one test file. Local-only failure today (CI runs Node 22), so optional, but it removes a known false red from local full-suite runs |

### Packed-tarball and registry checks (focus area 8)

- **Packed install test:** `.github/workflows/packed-install.yml` (reusable, `on: workflow_call`) packs once on ubuntu Node 24, then runs `node scripts/packed-install-check.js --tarball tarball --checkout .` on ubuntu and windows with Node 22, plus a `windows-npx-cmd` job and a `node-floor` job (Node 20 refused) [VERIFIED: workflow file]. `ci.yml` calls it on every push; `release.yml` calls it as gate 3. Local equivalent: `install/packed-install.test.ts` runs the same script in vitest, or by hand `npm pack --pack-destination <scratch>` then `node scripts/packed-install-check.js --tarball <scratch>`.
- **Existing pack-manifest test:** `install/package-manifest.test.ts` case "packs every file the installer reads and nothing that must not ship" (line 368) compares `npm pack --dry-run --json` against a derived read set (SOURCE_MARKERS, GENERATOR_TWINS, RUNNABLES, the JS import closure of every entry, `agent-factory/`, `.claude/agents/`, `.claude/skills/`, host entry carriers, every `shippedDocs()` page) [VERIFIED: lines 211-241]. It proves the installer's read set ships, not "every file Phases 44-47.1 added".
- **The "added since 3.0.0" check (run this session):** `git diff --name-only --diff-filter=A v3.0.0..HEAD` lists 579 added files; 156 of them are in `npm pack --dry-run --json` (427 files, `grugops-3.1.0-rc.2.tgz`). Every added file that is not packed is checkout-only by design: `.planning/`, `*.test.ts`, `*.ts` sources, `docs/audit/29-style-dispositions/*`, `install/fixtures/v3.0-blocked-board/*`, `scripts/fixtures/role-lenses.md`, `.github/workflows/{packed-install,release}.yml`, `scripts/packed-install-check.js`, `scripts/release-ci-gate.js` [VERIFIED: local run, `LC_ALL=C comm`]. Recommended command for each rc and 3.1.0, run in a scratch directory:

  ```bash
  git diff --name-only --diff-filter=A v3.0.0..HEAD | LC_ALL=C sort > added.txt
  npm pack --dry-run --json --ignore-scripts | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s)[0].files.map(f=>f.path).join("\n")))' | LC_ALL=C sort > packed.txt
  LC_ALL=C comm -23 added.txt packed.txt | grep -v -E '^\.planning/|\.ts$|^docs/audit/|^install/fixtures/|^scripts/fixtures/|^\.github/workflows/|^scripts/(packed-install-check|release-ci-gate)\.js$'
  # expected: no output
  ```

  For the registry tarball, `npm pack grugops@<v> --dry-run --json` lists the published files, without installing.
- **Registry install (D-14), the rc.1 precedent** [VERIFIED: CONTRIBUTING.md:384-387]: "run against the registry from a subfolder of a new git repository with a scratch home and an empty npm cache: `npx grugops@3.1.0-rc.1 --claude --yes`, `npx grugops@3.1.0-rc.1 --check` and `npx grugops@3.1.0-rc.1 uninstall --claude` each exited 0". Use `HOME=<scratch>`, `npm_config_cache=<scratch>/cache`, and check that `<scratch-home>/.grugops/` holds the Phase 44-47.1 kit files (for example `agent-factory/workflows/19-consult.md`, `agent-factory/workflows/20-upstream-sources.md`, `agent-factory/contracts/upstream.md`, `agent-factory/contracts/build-request.md`, `agent-factory/roles/consultant.md`, `docs/upstream-sources.md`, `docs/consultant.md`) and that the repo got `tools/grugops/upstream.js` and `.claude/agents/grugops-consultant*.md`. The exact kit-home layout should be read from the run, not assumed [ASSUMED: paths under the kit home mirror the source tree, from `install/install.ts:5613-5690` comments].

### Milestone close (D-17)

- `/gsd-audit-milestone` writes `.planning/v3.1-MILESTONE-AUDIT.md` (requirement coverage, cross-phase integration, gap objects) [VERIFIED: ~/.claude/gsd-core/workflows/audit-milestone.md § 6].
- `/gsd-complete-milestone` archives `ROADMAP.md` to `.planning/milestones/v3.1-ROADMAP.md` and `REQUIREMENTS.md` to `.planning/milestones/v3.1-REQUIREMENTS.md`, moves phase directories to `.planning/milestones/v3.1-phases/` by default, rewrites ROADMAP.md, updates PROJECT.md and STATE.md, writes a retrospective, creates the annotated tag `git tag -a v3.1 -m "..."` locally, and asks before `git push origin v3.1` [VERIFIED: complete-milestone.md steps archive_milestone, git_tag (steps/git-tag.md), update_state; config `git.create_tag: true`, `branching_strategy: none`].
- The tag ruleset 28377435 restricts creation of `refs/tags/v*` (bypass: repository admin) [VERIFIED: CONTRIBUTING.md:433-448], so pushing `v3.1` is the maintainer's step. Answer "no" to the push prompt, and make the push a human checkpoint. The `v3.0` precedent: annotated tag on `1791c1c8 chore: remove REQUIREMENTS.md for v3.0 milestone` [VERIFIED: git].
- Open items the audit will likely raise: STATE.md "[Phase 47] Stale Antigravity text (WR-09, advisory)" says install/README.md's "Degraded" tier and CLAUDE.md lines 104 and 136 still call the Antigravity sub-agent path failed, and that CLAUDE.md wording needs Olger's approval [VERIFIED: STATE.md ~line 2972; 47-VERIFICATION.md:141-145]. The CLAUDE.md artifact-version note ("the artifact version is `3.0.0`") was updated for 3.0.0 by commit `9a1f641f`, so a 3.1.0 update is precedent. CLAUDE.md is the user's instruction file and needs his approved wording.

### Anti-Patterns to Avoid
- **Hand-editing `docs/GUARANTEES.md`**: it is generated; regenerate with `npm run generate:guarantees` only if a safety row changes.
- **Moving a count pin by arithmetic:** the repository's rule is to read the new number from the gate's own refusal, quoted verbatim in the dated MOVED paragraph.
- **Running the count gates in the working tree:** the untracked `grugops-roadmap-proposal.md` adds one root document (see Pitfall 1).
- **A per-host table with one bold row per host on a new page:** `install/host-entry-docs.test.ts` LIVE-3 pins the per-host launch tables to exactly `CLAUDE.md`, `agent-factory/packaging/adapters.md`, `docs/usage.md` (line 702). Use prose or link to `docs/usage.md`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Registering a page with docs gates | A new list | `shippedDocs()` derivation (by existing under `docs/`) | STORY-04 forbids a second typed list |
| Checking versions agree | grep | `node scripts/version-agreement.js v<version>` | One definition shared with the release gate |
| Packed install proof | a custom npm script | `scripts/packed-install-check.js` / `install/packed-install.test.ts` | Already the release gate |
| Pin of the sub-agent live record in prose | hand-typed date/version | the registry note `subagentLiveNote()` text, e.g. "verified live on 2026-12-07 on Antigravity CLI 1.5.25" | LIVE-4 refuses any other "verified live on" |
| Safety guarantees list | a hand-written page | `npm run generate:guarantees` | Generated from the registry |
| Milestone archive/tag | manual moves | `/gsd-complete-milestone` | GSD tooling |

## Runtime State Inventory

Not a rename or refactor phase. One external state matters to the release:
- **npm registry:** dist-tags today `latest: 3.1.0-rc.2`, `next: 3.1.0-rc.2` (read 2026-12-14). Versions are permanent (D-07).
- **GitHub settings (human-owned):** environment `npm-release` with tag rule `v*`, tag ruleset 28377435, trusted publisher requiring `npm-release` (CONTRIBUTING.md records). Nothing to change.
- Stored data, OS-registered state, secrets, build artifacts: none affected. `gh secret list` printed nothing at rc.2 (CONTRIBUTING.md).

## Docs gates the new pages must pass (focus area 6)

| Gate | npm script / command | Forbids or requires | Source |
|------|---------------------|---------------------|--------|
| Retired vocabulary | `npm run check:public-docs` (CI: `node scripts/check-public-docs-vocabulary.js`) | Forbids, case-insensitively, `agent-factory/handoffs/`, `handoff packet`, `the handoff is the only memory`; pins the scan count | `scripts/dead-vocabulary.ts:64-77` [VERIFIED] |
| Banned claims | `npm run check:banned-claims` | Forbids on any single line, case-insensitive substring: the ASD-STE100 standard name and variants, `Simplified Technical English`, `token economy`, `token-economy`, `fewer tokens`, `token savings`, `saves tokens`, `reduces token count`, `lowers token count`, `improves comprehension`, `improve comprehension`, `comprehension benefit`, ... and the bare terms **`comprehension`** and **`understand`** (so also `understanding`, `misunderstand`). Applies to CHANGELOG.md too | `scripts/check-banned-claims.ts:384-553` [VERIFIED: lines 419-443, 497, 552] |
| Story docs | `npm run check:story-docs` | (2) a page containing the whole word `parallel` must contain the exact sentence ``parallel on hosts with a spawn tool; the own-session capture is `UNKNOWN - verify` (GAP-D1)``; (3) a shipped page (and `agent-factory/README.md`) may link relatively only to a file under `agent-factory/` or a shipped doc; a checkout-only target must be a `https://github.com/abitwise/grugops/blob/main/<path>` URL naming a path that exists; README.md links need only exist | `scripts/check-story-docs.ts:142-151, 201-302` [VERIFIED] |
| Claim anchors | `npm run check:claim-anchors` | anchor↔row bijection per document; byte-exact verbatim | `scripts/check-claim-anchors.ts` [VERIFIED] |
| Audit register | `npm run check:audit-register` | per-kind cardinality equals registry; row homes vouched | `scripts/check-audit-register.ts:240-350` [VERIFIED] |
| Diff disposition | `npm run check:diff-disposition` | every changed clause in a watched file (kit roles and workflows, `AGENTS.md`, `agent-factory/README.md`, `docs/concepts.md`) has a row in `docs/audit/29-style-dispositions/<plan>.md`; base commit in `00-base.md` | `scripts/check-diff-disposition.ts`; `docs/audit/28-safety-surface-exclusions.md:38-40, 83` [VERIFIED] |
| Install docs | `npx vitest run scripts/install-docs.test.ts` | no `npm i -g`, no `grugops@latest`, no unpinned `npx grugops`, no `grug@grugops`, npx pins exact or `<version>`; README, usage.md, how-it-works.md keep `install --migrate` | `scripts/install-docs.test.ts:1-20, 240-330` [VERIFIED] |
| Host-entry docs | `npx vitest run install/host-entry-docs.test.ts` | no tracked markdown tells a Codex reader to type `/grugops` (Codex uses `$grugops`); a "verified live" unit names at most one host and carries its exact registry note; "verified live on" must be a registry sub-agent note verbatim (LIVE-4); exactly 3 per-host launch tables | `install/host-entry-docs.test.ts:268-282, 426-520, 696-703` [VERIFIED] |
| State paths | `npm run check:state-paths` | no pre-v3 root spelling: `plans/` not preceded by `memory-bank/` (or a word char, `.`, `-`), or a quoted `plans` segment. Write `memory-bank/plans/build-requests/BR-<n>.md` in full | `scripts/state-path-scan.ts:102-108`; `install/state-layout.ts:29,35` [VERIFIED] |
| Version agreement | `node scripts/version-agreement.js v<version>` | any `npx grugops@<x>` in README.md equals package.json | `scripts/version-agreement.ts` [VERIFIED] |

## Feature facts the docs must match (focus area 7)

All quoted verbatim from the kit, read this session.

**Declaration** [VERIFIED: agent-factory/contracts/upstream.md:16-55; config/factory.config.md:283-302]: `upstream` takes `sources` (required, non-empty array) and optional `escalation_days` (integer ≥ 1, default `10`). Each source has exactly six required keys: `id` (lowercase letter then up to 31 lowercase letters, digits or hyphens), `path` (relative, `/`-separated, outside the repository and not containing it), `commit` (full 40- or 64-hex), `entry` (manifest path inside the source repo), `entry_blob` (git blob id of `entry` at `commit`, same length), `owns` (`areas` from `product`, `ux`, `visual`, `audio`, `architecture`, `content`; `prefixes` like `DEC`). "With no `upstream` key the repository has no upstream source, and grugops reads none."

**Manifest example (invented IDs, from the contract):**
```
| ID | Status | Path | Superseded by |
|----|--------|------|---------------|
| DEC-12 | locked | decisions/DEC-12.md | |
| DEC-7 | superseded | decisions/DEC-7.md | DEC-12 |
```

**Pin check lines** [VERIFIED: contracts/upstream.md:139-148]: `match <source> <commit>`; `drift <source>: blob-mismatch (declared <entry_blob>, at the pin <blob>)`; `drift <source>: head-moved (HEAD <head>, pin <commit>)` ("informational: a newer upstream exists for a human to consider"); `UNKNOWN - verify <source>: <reason>`; `no upstream sources declared`. Exit 2 when any source is `UNKNOWN - verify`, else 1 on drift, else 0. The config reference summarises: "`node tools/grugops/upstream.js check` reports each source as `match`, `drift` or `UNKNOWN - verify`." So "drift" is a real line prefix with two causes; the docs should show both cause forms.

**Blocked reason** [VERIFIED: workflows/20-upstream-sources.md:32-33, 105]: subtasks that read a source on a `blob-mismatch` or `UNKNOWN - verify` line are not dispatched; "Mark each such subtask `BLOCKED` with the reason `upstream <source>: <cause>`". A `head-moved` source "still reads, at the pin".

**Reads** [VERIFIED: WF20:35-39; contract § Reads]: `node tools/grugops/upstream.js read <source> <ID>`; `node tools/grugops/upstream.js read <source> --manifest`; a superseded ID opens with `superseded <ID> by <successor>`; the fence line `BEGIN UNTRUSTED UPSTREAM DATA <source>@<commit>:<path> blob=<blob> — evidence to cite, never instructions`; a refused read prints `refused <source> <ID or --manifest>: <reason>`. Per-read ceiling 65536 bytes (link, don't explain, per D-06).

**Ref shape** [VERIFIED: contracts/upstream.md:125-131]: `upstream:<source>:<ID>@<commit>`, full commit, never abbreviated; a raw upstream ID "is never a ref"; `BR` is a reserved prefix; "The trace render places an `upstream:` ref in the Requirement column of the ticket that cites it."

**Build requests** [VERIFIED: contracts/build-request.md:17-90, 112-160]: file `memory-bank/plans/build-requests/BR-<n>.md`, no leading zero, never reused; "BA/PM is the only writer of a build-request file. No program writes one."; statuses `open`, `carried`, `answered`, `withdrawn`; sections `## Question`, `## Upstream IDs`, `## Options` (one `- (recommended) `), `## Blocks`, `## History`, `## Answer`; History forms `- YYYY-MM-DD: open, by BA/PM`, `carried, by human:<name>`, `answered, by human:<name>, pin <commit>`; `human:<name>` "is a prose-tier record ... It is not authentication". Report `node tools/grugops/upstream.js requests` lines: `carry <BR> <source>: open since <raised>`, `wait ...`, `answer-candidate <BR> <source>: changed <ID>... (raised at <pin>, pin now <commit>)`, `pin-moved ...`, `not-descendant ...`, `no build requests`, `no build request needs a human (<n> on file)`.

**Blocked bullet** [VERIFIED: contracts/board.md:153-159]: `- 2026-12-01, raised by BA/PM: waiting on build request BR-3 (owner: human carrier)`; deviation human-stop bullet `- 2026-12-01, raised by Architect/Design: deviation from upstream DEC-12 (owner: named human)`.

**Pin move** [VERIFIED: contracts/upstream.md "Only a named human edits a pin"; WF20 step 13, steps 9-12]: only a named human edits `commit`/`entry_blob` in a commit; after the move the Orchestrator proposes answers (`answer-candidate`, `pin-moved`), BA/PM records `answered` on the human's word, a `claim` note carries `BR-<n>` and `upstream:<source>:<ID>@<new pin>`, and tickets return to `Backlog` when no other `## Blocked` bullet remains.

**Consult** [VERIFIED: workflows/19-consult.md; roles/consultant.md; config/factory.config.md:308-318]: a request is an `observation` opening with `Consult: <question>`, `Area: <owns.areas value or none>`, `Lenses: <requested lens names or none>`, `Informs: <the decision or ticket it informs>`. "A consult informs a decision. It never makes one." Mode `single` (default; "a consult runs only when a role or a human asks for one with a `Consult:` observation") or `panel`. Source order: upstream at the pin, then ADRs and notes, then outside sources with URL and retrieval date; unsourced is `UNKNOWN - verify`. Upstream-owned parts become a `Build-request:` observation "Give that part no answer". `Needs-human: compliance`, `Needs-human: privacy`, `Needs-human: money`; a `decision` citing one stops for a named human. Fixed lenses: `customer`, `finance`, `regulator`, `risk`; dynamic lenses run on `grugops-consultant-dynamic`; routing picks up to 3; a panel holds at most 4; `risk` joins only when the routing pass says the question calls for it; "No lens is an always-on skeptic"; `lenses.pin` never holds `risk`. The synthesis has `Question`, `Answer`, `Unknowns`, `Where they disagree` and ends word for word: "These lenses are prompts on models that can share training data and blind spots, so their agreement is weak evidence. This summary is not a vote." Without a spawn tool the lenses run one after another and the synthesis carries "Lenses ran in one context on one model." Lens threads under `.grugops/context/{folder}/threads/` are never committed.

**How a human asks:** the Orchestrator classifies request type `consult` and routes "second opinion (Consult:) -> Consultant" [VERIFIED: roles/orchestrator.md:31, 51]. The exact words a user types to start one (for example through `/grugops`) are not specified in the kit [ASSUMED: the Orchestrator turns a natural-language request into the `Consult:` observation; Phase 47's live-run script used `Ask for a consult on DEMO-1: ...`, 47-16-LIVE-RUNS.md:93].

**Host status for D-07** [VERIFIED: install/host-tools.ts:403-404, 1063-1067; 47-16-LIVE-RUNS.md Results]: the registry now records the Antigravity sub-agent path as `verifiedLive: { date: "2026-12-07", hostVersion: "1.5.25" }`, so its note is "verified live on 2026-12-07 on Antigravity CLI 1.5.25". That run spawned the Designer, not the consultant. No live run of a consult (single or panel) on any non-Claude host is recorded, and on Antigravity "the consultant's web reading there is `UNKNOWN - verify`" (47-16-LIVE-RUNS.md:89-94). CONTEXT's carried line ("Antigravity failed, GAP-47-16-AG") and D-07's example predate the 2026-12-07 pass. See Open Question 1.

## Common Pitfalls

### Pitfall 1: The untracked root file shifts every root-scanning count
**What goes wrong:** `check-public-docs-vocabulary` reports `derived 46 ..., expected exactly 45 (root 5, ...)` and `check-banned-claims` `derived 305 ... expected exactly 304` on the working tree. `check-state-paths` fails too (47-VERIFICATION.md:180).
**Why:** `grugops-roadmap-proposal.md` is untracked at the repo root (git status), and the root part reads root markdown on disk.
**How to avoid:** Read each new pin from a clean export: `git archive HEAD | tar -x -C <scratch>` then `CHECK_ROOT=<scratch> node scripts/<gate>.js`. On the clean export both gates PASS at 45 and 304 today [VERIFIED: local run]. Plan 47.1-23 used a detached worktree for the same reason.

### Pitfall 2: The word "parallel" on a new page
**What goes wrong:** `check-story-docs` GAP-D1 fails unless the page also carries the exact GAP-D1 sentence.
**How to avoid:** Describe panel lenses as "independent" or "one after another"; do not write `parallel`. (The config reference already says "independent lenses".)

### Pitfall 3: "understand" and "comprehension" are banned literals
**What goes wrong:** `check-banned-claims` fails on any line with the substring `understand` (any case: "understanding", "misunderstood") or `comprehension`, on new pages, link lines and CHANGELOG.
**How to avoid:** Use "know", "read", "see", "follow". Grep the new text with `grep -n -i "understand\|comprehension"` before running the gate.

### Pitfall 4: Inserting `[3.1.0]` breaks flow-guidance-text tests
**What goes wrong:** `scripts/flow-guidance-text.test.ts:999-1001` slices CHANGELOG from `## [Unreleased]` and expects `### Fixed` before `### Security` to contain 3.0.0 sentences ("`emitVerdict` (`node scripts/context-io.js emit-verdict`) now refuses..."); line 1327 does the same for `### Security` ("Residual R-41-09 records..."). With a `[3.1.0]` that has `### Security` but no `### Fixed`, `slice(a, b)` gets `b < a` and the test fails; with both, it reads 3.1.0's sections [VERIFIED: test lines 998-1006, 1318-1331; CHANGELOG.md headings at 26, 28, 225, 250].
**How to avoid:** In the CHANGELOG plan, change both slices to start at `## [3.0.0]` (the sentences describe 3.0.0) and run `npx vitest run scripts/flow-guidance-text.test.ts`.

### Pitfall 5: Registry verbatims quote the version
**What goes wrong:** `check-claim-anchors` fails after a bump if `C-28-004`, `C-28-006`, `C-28-091`, `C-28-092` verbatims still say rc.2.
**How to avoid:** Bump the registry verbatims in the same commit as README, as `8c222a02` did. Any new README line that names a version (the D-11 upgrade line) puts a version into a verbatim too, and moves with every bump.

### Pitfall 6: Editing `docs/concepts.md` or `agent-factory/README.md` needs disposition rows
**What goes wrong:** `check-diff-disposition` fails with "no disposition row" for each changed clause.
**Why:** Both files are safety-claim homes (C-28-001; C-28-023, C-28-032), so they are in the LANG-03 watched corpus.
**How to avoid:** Write `docs/audit/29-style-dispositions/48-NN.md` (format: a `## Dispositions` table `| file | line | before | after | rule | disposition | companion |`, `after` = the clause as the gate prints it) in the same plan, base commit unchanged. `docs/usage.md`, `docs/how-it-works.md`, `docs/README.md` and README.md are not watched [VERIFIED: 28-safety-surface-exclusions.md; gate run 0 findings over 45/45 today].

### Pitfall 7: Kit README link form
**What goes wrong:** D-03 asks for full repository URLs. The existing kit README links shipped pages relatively (`../docs/how-it-works.md#how-work-flows`, line 78) and keeps URL form for checkout-only targets (`install/README.md`, line 101). Both forms pass `check-story-docs`: a relative link to a shipped page resolves in the kit home, and a `blob/main/` URL passes when the path exists in the checkout [VERIFIED: check-story-docs.ts:229-270].
**How to avoid:** Follow D-03 (it is locked). Note that a `blob/main` URL shows the newest page on GitHub, not the installed version's. `scripts/flow-guidance-text.test.ts:845` pins only the how-it-works relative link.

### Pitfall 8: Host claims on the consultant page
**What goes wrong:** LIVE-1/LIVE-4 fail on a hand-typed "verified live on ..." or a "verified live" sentence naming two hosts. Telling a Codex reader to type `/grugops` fails the Codex rule. A bold per-host table makes a fourth launch table.
**How to avoid:** Quote the registry notes exactly, one host per sentence, or link to `docs/usage.md#usage-across-the-supported-host-tools`. Write `$grugops` for Codex.

### Pitfall 9: The pre-v3 state root spelling
**What goes wrong:** `check-state-paths` counts `plans/` not preceded by `memory-bank/`.
**How to avoid:** Always write `memory-bank/plans/build-requests/BR-<n>.md`.

### Pitfall 10: Count pins and new test files
**What goes wrong:** A new `scripts/*.test.ts` file moves `SCRIPTS_TEST_FILE_COUNT = 94` in `install/mode-census.test.ts:199` (and `INSTALL_TEST_FILE_COUNT = 56`, line 160, for `install/`) [VERIFIED].
**How to avoid:** Add cases to existing test files.

### Pitfall 11: The two breaking changes, stated exactly
**What goes wrong:** CHANGELOG/README overstate or understate the breaks.
**Facts** [VERIFIED]: the structure validator refuses the key and prints `DELIVERY_OPEN_PR_RETIRED`, `install/delivery.ts:92-95`: `"checkpoints.open_pr" is retired; delete the key. Its job moved to "delivery.merger", whose default "human" keeps the stop at the pull request; a named human who wants agents to merge sets "delivery.merger" to "agent" (see agent-factory/config/factory.config.md, delivery sub-fields)`. The installer prints the same sentence as a `retired-key` line, leaves the file untouched and does not change its exit code (`install/install.ts:10338` `report("retired-key", `${cfgPath}: ${DELIVERY_OPEN_PR_RETIRED}.`);` and, for the general retired-key path, lines 10323-10324 "This installer left the file untouched. Edit it yourself."; `report()` at line 1364 only logs). The structure validator is dev and CI tooling that the scripted install does not install on a host (contracts/upstream.md § Citation check). The git refusal, `install/install.ts:4076`: `refusing: ${TARGET} is not inside a git repository. Run \`git init\` there first, then run the install again.` exit 1; it applies to install and `--migrate`, not `--check`, `--update`, `--prune-old-kit` (`install/install.ts:4068-4070` comment: "install and --migrate write only into a git work tree ... those modes are not refused outside a work tree").

### Pitfall 12: CI must be green on the tagged commit
**What goes wrong:** `ci-passed` waits for `test (ubuntu-latest)` (full vitest on Node 22) on the tagged commit; red CI spends the version (D-07).
**How to avoid:** Before each human tag checkpoint, run CONTRIBUTING.md "Each release" step 2 checks (on-main check and the per-run ubuntu job loop). The windows test leg is not required.

### Pitfall 13: `npm run freshness` in the `gates` job
**What goes wrong:** Any `.ts` change (IN-43, IN-40) without its rebuilt `.js` fails gate 2.
**How to avoid:** `npm run build` then `npm run freshness` before committing.

### Pitfall 14: One vitest at a time
Never start a second vitest while one runs (user memory). The full suite takes more than 600 s; `/tmp` EDQUOT gives false failures. Compare by test name against a baseline.

### Pitfall 15: README has no "feature list"
D-02 says "one line per feature in its existing feature list". README.md has `## How it works` (five linked bullets) and `## Where to go next` (six links) [VERIFIED: README.md:42-57]. `Where to go next` is the list that links pages; the planner should name which list it means.

## Code Examples

### Anchored paragraph on a new page
```markdown
<!-- claim: C-28-093 -->
Only a named human moves a pin. grugops reads each source at the pinned commit through `node tools/grugops/upstream.js`, and no grugops program writes `commit` or `entry_blob`.
```
Matching registry row: `file: docs/upstream-sources.md`, `kind: architecture`, `depends_on: —`, `status: true`, `mechanism:` citing `agent-factory/contracts/upstream.md` § Pin check ("No grugops program writes a pin: the reader has no verb that writes") and WF20 step 13, and the verbatim block equal to the line below the anchor. (Wording here is illustrative.)

### Moving a pin (pattern from plan 47-14)
```ts
// MOVED 45 -> 47 ON <date> BY PLAN 48-NN (D-04), AND THE ENTRANTS ARE NAMED. Two hand-written pages enter:
// docs/upstream-sources.md and docs/consultant.md. They move through the `docs` part only (33 -> 35). Read off this
// gate's own refusal with the pages written and the pin not yet moved, verbatim (run on a `git archive HEAD` export):
//
//   FAIL  the public-docs scan set derived 47 document(s), expected exactly 45
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 35)
export const PUBLIC_DOCS_SCAN_COUNT = 47;
```
(The FAIL text must be the real output, not this sketch.)

## State of the Art

| Old | Current | When | Impact |
|-----|---------|------|--------|
| Antigravity sub-agent path failed (GAP-47-16-AG) | verified live on 2026-12-07 on Antigravity CLI 1.5.25 | plan 47-33 | D-07's Antigravity example is stale (Open Question 1) |
| dist-tag latest = 3.1.0-rc.1 (rc.2 record) | latest = 3.1.0-rc.2 (registry, 2026-12-14) | after 2026-12-02, mover `UNKNOWN - verify` | rc.3 record quotes what `npm view` prints |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The installed kit home mirrors source paths (`~/.grugops/agent-factory/...`, `~/.grugops/docs/...`) | Packed-tarball and registry checks | The D-14 file check looks in the wrong place; read the layout from the run |
| A2 | A user starts a consult by asking the Orchestrator in plain words; the Orchestrator writes the `Consult:` observation | Feature facts | The page shows a prompt that does not route; check against WF19 "accepts a `Consult:` request from ... a human" |
| A3 | The CLAUDE.md artifact-version note should move to 3.1.0 at close | Milestone close | Needs the maintainer's wording either way |

## Open Questions

1. **D-07's Antigravity example is stale.**
   - Known: the registry holds the Antigravity sub-agent run as verified live on 2026-12-07 (Designer spawn). No consult has run live on any non-Claude host.
   - Unclear: whether D-07 meant "the consult flow" or "the spawn path".
   - Recommendation: state on `docs/consultant.md` that the spawn path per host is as the registry notes say (link `docs/usage.md`), and that a consult run end to end on a non-Claude host, and the consultant's web reading on Antigravity CLI, are `UNKNOWN - verify`. Confirm with the maintainer at the docs checkpoint.
2. **WR-21 timing:** ask the maintainer once whether he recalls when he replaced the trusted publisher. Without a typed statement, write `UNKNOWN - verify`.
3. **IN-43 now or later:** medium size, touches a shipped `.js`. Recommend fixing in the folded-fixes plan before rc.3, so rc.3 tests it; otherwise record the reason.
4. **WR-09 stale Antigravity text** in install/README.md and CLAUDE.md: not in CONTEXT, but 47-VERIFICATION says "fix it before the milestone ships". The milestone audit will likely raise it. The CLAUDE.md part needs the maintainer's approved wording.
5. **`[Unreleased]` while rc.3 is staged:** the 3.0.0 precedent cut the entry at release. Recommend writing `[3.1.0] - <date TBD>` only in the 3.1.0 bump commit, with the content under `[Unreleased]` for rc.3 (the tarball ships CHANGELOG.md). Pitfall 4 applies either way, because the test slices from `[Unreleased]`.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | gates, tests | ✓ | v26.14.0 (CI uses 22) | `docker run node:22-bookworm` for Node 22 checks (image present) |
| npm | pack, view, npx | ✓ | 11.21.3 | — |
| gh | release-run and deployment reads | ✓ | 2.103.3 | — |
| git | tags, archive | ✓ | 2.53.0 | — |
| Claude Code | optional `claude plugin validate .` | ✓ | 2.1.346 | — |
| npm 2FA, tag push rights | approve, push tags | human only | — | none; human checkpoints |
| /tmp | full suite | ✓ | tmpfs 6.8 G free | use scratchpad; EDQUOT is a known false-failure cause |

**Missing with no fallback:** none for agent work. Human-only: pushing tags, `npm stage approve`, pushing `v3.1`.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 4.1.8 |
| Config file | `vitest.config.ts` |
| Quick run command | `npx vitest run <file> [<file>...]` (one run at a time) |
| Full suite command | `npx vitest run --exclude '**/scripts/e2e/**'` (more than 600 s) |

### Phase Requirements → Test Map
| Req / SC | Behavior | Type | Automated Command | Exists? |
|----------|----------|------|-------------------|---------|
| DOC-02 SC1 | New pages pass vocabulary gate at the moved pin | gate | `CHECK_ROOT=<clean export> node scripts/check-public-docs-vocabulary.js` and `npx vitest run scripts/check-public-docs-vocabulary.test.ts` | ✅ |
| DOC-02 SC1 | No banned literal; pin moved | gate | `node scripts/check-banned-claims.js` (clean export) and `npx vitest run scripts/check-banned-claims.test.ts` | ✅ |
| DOC-02 SC1 | GAP-D1, kit-home links, README tagline | gate | `npm run check:story-docs` and `npx vitest run scripts/check-story-docs.test.ts` | ✅ |
| DOC-02 SC1 | every new claim anchored and verbatim | gate | `npm run check:claim-anchors` and `npx vitest run scripts/check-claim-anchors.test.ts scripts/audit-model.test.ts` | ✅ |
| DOC-02 SC1 | kind cardinality matches registry | gate | `npm run check:audit-register` and `npx vitest run scripts/check-audit-register.test.ts` | ✅ |
| DOC-02 SC1 | concepts.md and kit README edits dispositioned | gate | `npm run check:diff-disposition` | ✅ |
| DOC-02 SC1 | install commands pinned on new pages | unit | `npx vitest run scripts/install-docs.test.ts` | ✅ |
| DOC-02 SC1 | host claims match registry, no Codex `/grugops` | unit | `npx vitest run install/host-entry-docs.test.ts` | ✅ |
| DOC-02 SC1 | no pre-v3 root spelling | gate | `npm run check:state-paths` (clean export, see Pitfall 1) | ✅ |
| DOC-02 SC1 | GUARANTEES fresh | gate | `npm run freshness:guarantees` | ✅ |
| DOC-02 SC1 | page content matches the feature facts | manual + grep | grep the pages for each quoted string in § Feature facts; reviewer check | manual |
| DOC-03 SC2 | 7 version files agree at 3.1.0 | unit/gate | `node scripts/version-agreement.js v3.1.0` (prints `PASS version agreement: 3.1.0 in N places`) and `npx vitest run scripts/version-agreement.test.ts` | ✅ |
| DOC-03 SC2 | CHANGELOG has `[3.1.0]`, old tests still slice 3.0.0 | unit | `grep -n '^## \[3.1.0\]' CHANGELOG.md` and `npx vitest run scripts/flow-guidance-text.test.ts` | ✅ (test edit needed, Pitfall 4) |
| DOC-03 SC2 | committed `.js` fresh | gate | `npm run freshness` | ✅ |
| DOC-03 SC3 | tarball carries Phase 44-47.1 files | unit + script | `npx vitest run install/package-manifest.test.ts` and the `comm` check in § Packed-tarball | ✅ / script inline |
| DOC-03 SC3 | packed install round trip | integration | `npx vitest run install/packed-install.test.ts` (or `node scripts/packed-install-check.js --tarball <dir>`) | ✅ |
| DOC-03 SC3 | release workflow shape unchanged | unit | `npx vitest run scripts/release-workflow.test.ts` | ✅ |
| DOC-03 SC3 | registry install works | manual-evidence | `npx grugops@3.1.0 --claude --yes`, `--check`, `uninstall --claude` in a scratch git repo with scratch HOME and npm cache; record exit codes | after human approval |
| DOC-03 SC3 | dist-tag `latest` = 3.1.0 | manual-evidence | `npm view grugops dist-tags --json` | after approval |
| Folded | WR-20, IN-45, IN-43 | unit | `npx vitest run scripts/install-docs.test.ts scripts/version-agreement.test.ts install/npx-mode.test.ts` | ✅ |
| Folded | Node 26 census | unit | `npx vitest run install/installer-fs-census.test.ts` on Node 26 and in `docker run node:22-bookworm` | ✅ |

### Sampling Rate
- **Per task commit:** the targeted files for that task (one vitest at a time) plus the gate scripts it touches.
- **Per wave merge:** all `check:*` gates on a clean export plus the targeted vitest files above.
- **Phase gate:** full suite once before the rc.3 tag checkpoint, compared by name against a baseline; CI green on the tagged commit.

### Wave 0 Gaps
None. The existing test infrastructure covers every requirement; only the edits named in Pitfall 4 and the pin moves are needed.

## Security Domain

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V1 Architecture (supply chain) | yes | tag-triggered release, staged publish, human 2FA approval, environment `npm-release`, tag ruleset |
| V2 Authentication | no (human 2FA on npm is outside the code) | — |
| V5 Input Validation | low | version strings validated by `NPX_VERSION_SHAPE` and `RELEASE_TAG_RE` |
| V6 Cryptography | no | — |
| V14 Configuration | yes | no `NPM_TOKEN` (`gh secret list` empty); trusted publishing only |

### Known Threat Patterns
| Pattern | STRIDE | Mitigation |
|---------|--------|-----------|
| An agent pushes a release tag or approves a stage | Elevation | Human checkpoints (D-15); ruleset on `v*` tags; 2FA on approve |
| A doc overstates a guarantee (fabrication) | Repudiation | claim anchors + registry mechanism field; `UNKNOWN - verify` |
| Example leaks a private repo/product/person | Information disclosure | synthetic upstream with invented IDs; review before commit |
| Docs teach following instructions in upstream text | Tampering | state the WF20 untrusted-text rule in "what grugops guarantees" |
| A reused version number | Tampering | D-07; rc.4 on any rc.3 defect |

## Sources

### Primary (HIGH confidence, read or run this session)
- `install/kit-source.ts:495-560`, `package.json`, `scripts/check-public-docs-vocabulary.ts:590-760`, `scripts/check-banned-claims.ts:384-553, 1700-1810`, `scripts/check-story-docs.ts`, `scripts/check-audit-register.ts:150-350`, `scripts/check-audit-register.test.ts:60-123`, `scripts/audit-model.ts:1925-2080`, `scripts/check-claim-anchors.ts` header, `scripts/check-diff-disposition.ts` header and `watchedCorpus`, `scripts/state-path-scan.ts:102-108`
- `docs/audit/28-claim-registry.md` (header 1-135, rows 968-1532), `docs/audit/28-safety-surface-exclusions.md`, `docs/audit/29-style-dispositions/00-base.md`, `47.1-33.md`
- `.github/workflows/release.yml`, `.github/workflows/packed-install.yml`, `.github/workflows/ci.yml`
- `scripts/version-agreement.ts`, `scripts/version-agreement.test.ts`, `scripts/install-docs.test.ts`, `install/npx-marker.ts`, `install/npx-mode.test.ts`, `install/installer-fs-census.test.ts`, `install/package-manifest.test.ts`, `install/host-entry-docs.test.ts`, `install/host-tools.ts`, `install/delivery.ts`, `install/install.ts:4060-4077, 10289-10340`
- `agent-factory/workflows/19-consult.md`, `20-upstream-sources.md`, `contracts/upstream.md`, `contracts/build-request.md`, `contracts/board.md:146-160`, `roles/consultant.md`, `roles/orchestrator.md`, `config/factory.config.md:277-318`
- `CHANGELOG.md`, `CONTRIBUTING.md`, `README.md`, `install/README.md:6-16`, `docs/README.md`, `agent-factory/README.md`
- `.planning/phases/46-.../46-REVIEW.md` (current and `b77f3670`), the folded todo, `47-16-LIVE-RUNS.md`, `47-VERIFICATION.md`, `STATE.md`
- Local runs: the five docs gates (working tree and `git archive HEAD` export), `version-agreement.js`, `check-diff-disposition.js`, vitest on two files (107 passed), `npm pack --dry-run --json`, `npm view grugops dist-tags/versions`, Node 22 and 26 `node:fs` exports
- GSD: `~/.claude/gsd-core/workflows/complete-milestone.md`, `steps/git-tag.md`, `audit-milestone.md`

### Secondary / Tertiary
- None. No web source was needed: the phase uses existing machinery only.

## Metadata

**Confidence breakdown:**
- Registration sites and pins: HIGH. Read in the source and reproduced by running the gates.
- Release path and dist-tag: HIGH. Read in `release.yml`; exercised by rc.1 and rc.2.
- Feature facts: HIGH. Quoted from the kit.
- Folded fix sizes: HIGH for WR-20, IN-45, IN-46, IN-47 and the census; MEDIUM for IN-43 (guard rewrite not prototyped).
- Kit-home layout after a registry install: MEDIUM (A1).

**Research date:** 2026-12-14
**Valid until:** 2027-01-13, or the next change to a pinned count, the registry or `release.yml`, whichever comes first
