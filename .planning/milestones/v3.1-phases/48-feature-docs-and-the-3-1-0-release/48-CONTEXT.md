# Phase 48: Feature docs and the 3.1.0 release - Context

**Gathered:** 2026-12-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Two deliverables close milestone v3.1:

1. **Feature docs (DOC-02).** The public docs explain how to declare an upstream source, how a build request goes from raised to answered by a new pin, and how to ask the consultant, single or panel. Every new public claim carries a claim anchor held by the claim registry.
2. **The 3.1.0 release (DOC-03).** The version moves to `3.1.0` everywhere the version-agreement gate checks. CHANGELOG gets a `[3.1.0]` entry. `3.1.0-rc.3` and then `3.1.0` go through the staged release path from Phase 46. After a named human tags `v3.1.0` and approves the staged publish, `npx grugops@3.1.0 --claude` installs from the registry.

The phase also folds in the Phase 46 deferred review findings and ends with the v3.1 milestone close (D-17).

No new product capability is added. Tagging, pushing and approving a staged publish are human steps.

</domain>

<decisions>
## Implementation Decisions

### Carried forward (settled earlier; not re-asked)
- Release path from Phase 46: D-03 (tag-triggered workflow, `npm stage publish`, a named human runs `npm stage approve` with 2FA; no agent approves), D-04 (release-job gates: version agreement, build freshness, packed-tarball install on ubuntu and windows-latest), D-05 (no `NPM_TOKEN`), D-06 (provenance is `UNKNOWN - verify` until seen), D-07 (a version is never reused; a failed release ships as the next number and old tags stay).
- Phase 46 D-18: `package.json`, `agent-factory/VERSION`, `.claude-plugin/plugin.json` and the README npx line move together and are held equal by one guard test. Phase 48 moves them to `3.1.0`.
- Public repository rule: every example uses a synthetic upstream with invented IDs; no committed file names a private repository, product or person.
- Phase 47 D-26: every non-Claude host path stays `UNKNOWN - verify` in docs unless a named human ran it live. The 2026-12-03 live runs (Codex CLI, OpenCode, GitHub Copilot CLI, Pi passed; Antigravity failed, GAP-47-16-AG) are the record.
- Claim anchors go in `docs/audit/28-claim-registry.md` in the existing `C-28-NNN` band, after `C-28-092`. Each annotation records the derived row count (`readRegistry().claims.length`), as plans 29.1-06 and 43-09 did.

### Where the docs live
- **D-01:** Two new pages. `docs/upstream-sources.md` covers declaring a source, the pin check at session start, reading at the pin, build requests from raised to answered, and a named human moving the pin. Build requests live on this page because they exist only when an upstream exists. `docs/consultant.md` covers single and panel consults, lenses and the human route. Existing pages (`docs/usage.md`, `docs/how-it-works.md`, `docs/concepts.md`, `docs/README.md`) each get a short section or line that links to the new pages instead of repeating them.
- **D-02:** The README gets one line per feature in its existing feature list, each linking to the new page. It gets no new section.
- **D-03:** `agent-factory/README.md` links both pages by full repository URL, as Phase 46 linked `docs/pre-v3-state-layout.md`, so the link resolves from an installed kit home.
- **D-04:** Both new pages join the public-docs corpus every docs gate reads, including the vocabulary check, banned-claims check, story-docs check, audit-register check and the kit-home dead-link check. The planner finds every registration site, does not assume the list, and registers both pages wherever `docs/concepts.md` is registered.

### Example and depth
- **D-05:** One running example spans both pages. It is an invented upstream design package with invented IDs, followed through these steps: declare it in `.grugops/factory.config.json`, see `match` at session start, a ticket needs something upstream lacks, a build request is raised and the ticket waits in `Blocked`, upstream answers, a named human moves the pin, and the consultant is asked a question about it, single and then panel.
- **D-06:** The pages show the user's view: what you write (config, prompts), what you run, and what you see. That means the `match`, drift and `UNKNOWN - verify` pin states, `BLOCKED` with a named reason, `upstream:<source>:<id>@<commit>` refs in the trace, and `BR` build-request ids. Each page also has a short "what grugops guarantees" list: reads happen only at the pin; no upstream content is copied into `memory-bank/`; instructions inside upstream text are not followed; nothing in grugops moves a pin; the consultant never makes a decision or answers an upstream-owned question; compliance, privacy and money answers go to a named human. Internals (git object reads, the 64 KiB read fence, Workflow 19 and Workflow 20 steps, the panel routing pass) are linked to their kit files, not explained.
- **D-07:** Each new page has a plain "What this does not do" section that states its limits where the reader meets the feature. The limits include prose-tier rules that no mechanism enforces, host paths still `UNKNOWN - verify` (consultant sub-agents on Antigravity CLI), the consultant's web sources being untrusted evidence, and that only a named human moves a pin. Wording follows `docs/GUARANTEES.md` and the no-fabrication rule.
- **D-08:** Every absolute statement on the new pages and in the new lines on existing pages (never, always, only, nothing, every) gets a claim anchor and a registry row, as plan 43-09 did for `how-it-works.md` and `concepts.md`. Each row names the mechanism or the prose tier that holds the claim.

### Version and the breaking changes
- **D-09:** The release is `3.1.0`, not `4.0.0`. Two changes since 3.0.0 can break something that worked: the validator rejects any config that still has `checkpoints.open_pr` (47.1 D-29), and the installer refuses a target folder that is not inside a git repository (46 D-14). The CHANGELOG note at the top, beside the 2.2.0 note, states this as a recorded exception to SemVer: it names both breaks, the one-line fix for each, and the reason (grugops is not yet promoted, and both refusals print their fix). SemVer applies again from the release after it. — **Reversibility:** one-way — the published version number is a public contract; once `3.1.0` is approved on npm it cannot be renumbered (D-07 forbids reuse).
- **D-10:** The behavior of both refusals does not change in this phase; the `open_pr` refusal is not softened to a warning.
- **D-11:** Both breaks are stated in two places: under `### Changed` in CHANGELOG `[3.1.0]`, and in one line of the README's Upgrading step for users coming from 3.0.x ("delete `checkpoints.open_pr` and choose a `delivery` setting; install only inside a git repository", worded to pass the docs gates). If the README line is an absolute, it gets an anchor under D-08.

### Release sequence
- **D-12:** Stage `3.1.0-rc.3` first, under dist-tag `next`, after the docs, CHANGELOG and folded fixes land. rc.2 (tagged 2026-12-01) predates all of Phases 47 and 47.1. Once a human approves rc.3, Claude runs it from the registry. If rc.3 finds a defect, the fix ships as rc.4 (D-07). Only after an rc passes does the version move to `3.1.0` and get tagged.
- **D-13:** One CHANGELOG entry, `[3.1.0]`, covers Phases 44 to 47.1, grouped by feature under Keep a Changelog's `Added`, `Changed`, `Removed` and `Security` headings. One sentence names `3.1.0-rc.0` to `rc.3` (or the last rc) as pre-releases. No separate rc entries, as 3.0.0 did. The features it covers are upstream sources and the pin check (44), traceability refs, build requests and architecture as input (45), the one-command npx install and staged release (46), the universal consultant and native sub-agents on every host (47), and the `delivery` setting with the agent code review in every gate (47.1).
- **D-14:** For each published version (rc.3 and 3.1.0), the human tags, pushes and runs `npm stage approve`. Claude then runs `npx grugops@<v> --claude` from the registry in a fresh scratch git repository. It records the command, the output and the exit code as evidence, and checks that the installed kit carries the files Phases 44 to 47.1 added. The human is asked only for the steps only a human can do.
- **D-15:** Every human step is written as an explicit checkpoint in the plan that needs it: push the `v3.1.0-rc.3` tag, approve rc.3, push the `v3.1.0` tag, approve 3.1.0. No agent pushes a release tag or approves a staged version (CONTRIBUTING.md). What the npmjs.com page shows about provenance is recorded for 3.1.0, as D-06 requires.
- **D-16:** `3.1.0` goes to dist-tag `latest`. The planner confirms that `release.yml` sends a version without a pre-release suffix to `latest` and an `-rc.N` to `next`, and records what it finds.
- **D-17:** The v3.1 milestone close is part of this phase. After 3.1.0 is published and checked, the last plan runs the milestone audit and close: the milestone tag `v3.1`, which marks the close and is not a release tag (CHANGELOG versions note), plus the archive and the PROJECT.md and STATE.md updates. Pushing the `v3.1` tag is a human step.
  - **Amended 2026-12-14 (at planning, confirmed by the maintainer):** the close runs after the phase, not inside it. `/gsd-complete-milestone` needs every phase verified and moves phase directories, including the one a phase-48 executor writes into. Plan 48-13 prepares the records and its SUMMARY hands the close to the main session: after `/gsd-execute-phase 48` verifies the phase, run `/gsd-audit-milestone v3.1`, then `/gsd-complete-milestone v3.1` (answer "n" to its tag-push prompt), then the maintainer runs `git push origin v3.1`.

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

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope and requirements
- `.planning/ROADMAP.md` §"Phase 48: Feature docs and the 3.1.0 release": goal and the three success criteria
- `.planning/REQUIREMENTS.md`: DOC-02, DOC-03; scoping decisions S-01 to S-08 (S-01 Blocked bullet for build requests, S-02 checkout outside the repo, S-05 upstream owns architecture, S-08 no always-on skeptic)

### Feature behavior the docs describe (source of truth; docs must match these)
- `agent-factory/workflows/20-upstream-sources.md`: upstream reads, pin check, build requests, fence rule
- `agent-factory/workflows/19-consult.md`: single and panel consult, lenses, synthesis, human route
- `agent-factory/contracts/upstream.md`: the upstream contract
- `agent-factory/contracts/build-request.md`: build-request shape and statuses
- `agent-factory/roles/consultant.md`: the consultant role
- `agent-factory/config/factory.config.md`: `upstream` field (and `### upstream sub-fields`), the `consult` arm, `delivery`
- `.planning/phases/44-upstream-source-declaration-and-pin-check/44-CONTEXT.md`: upstream decisions
- `.planning/phases/45-traceability-build-requests-and-architecture-as-input/45-CONTEXT.md`: build requests and trace refs
- `.planning/phases/47-universal-consultant/47-CONTEXT.md`: consultant D-01 to D-33, host sub-agents
- `.planning/phases/47.1-configurable-fast-flow-to-local-main/47.1-CONTEXT.md`: `delivery`, D-29 `open_pr` refusal

### Claim anchors and docs gates
- `docs/audit/28-claim-registry.md`: registry rows, annotation pattern for derived counts
- `scripts/check-claim-anchors.ts`: anchor gate (compares text at anchors)
- `scripts/check-public-docs-vocabulary.ts`, `scripts/check-banned-claims.ts`, `scripts/check-audit-register.ts`: corpus registration sites that list `docs/concepts.md`
- `docs/GUARANTEES.md`, `scripts/generate-guarantees.ts`, `scripts/guarantees-freshness.ts`: guarantees page and its freshness check
- `docs/how-it-works.md`, `docs/concepts.md`, `docs/usage.md`, `docs/README.md`, `README.md`, `agent-factory/README.md`: existing pages that link to the new ones

### Release path
- `.planning/phases/46-one-command-install-and-install-migrate-docs/46-CONTEXT.md`: D-01 to D-20 (staged publish, version agreement, README npx line)
- `.github/workflows/release.yml`: tag-triggered release, gates, staged publish
- `.github/workflows/packed-install.yml`: packed-tarball install test (reused by release and CI)
- `scripts/version-agreement.test.ts`: the version-agreement guard
- `scripts/install-docs.test.ts`: README npx-line pin check
- `CONTRIBUTING.md`: release steps, human-only steps, rc.1 and rc.2 release records
- `CHANGELOG.md`: versions note (2.2.0 exception precedent), `[3.0.0]` entry shape
- `.planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW.md`: WR-20, WR-21, IN-45 to IN-47 detail

### Folded todo
- `.planning/todos/pending/2026-12-02-phase-46-deferred-review-findings.md`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Claim-anchor mechanics from v3.0 (plan 43-09): `<!-- claim: C-28-NNN -->` comments above the claimed text, one registry row per anchor, the derived-count annotation.
- The Phase 46 pattern for kit-home links: a full repository URL in `agent-factory/README.md`, so the dead-link check resolves it from an installed kit home.
- The release workflow, packed-install workflow and version-agreement guard are already built and were exercised by rc.1 and rc.2. This phase uses them and does not rebuild them.

### Established Patterns
- Docs voice: clear, compact, plain English. The grug voice appears only in light brand copy. Unknown facts are `UNKNOWN - verify`.
- Release records in CONTRIBUTING.md state only what a human said or a command printed.
- CHANGELOG: Keep a Changelog 1.1.0, one entry per release, with a versions note at the top for SemVer exceptions.

### Integration Points
- The current version is `3.1.0-rc.2` in `agent-factory/VERSION`, `package.json`, `.claude-plugin/plugin.json` and the README npx lines (README lines 25, 32, 35). All of these move to rc.3 and then to 3.1.0 together.
- `CHANGELOG.md` `[Unreleased]` is empty. Nothing from Phases 44 to 47.1 is recorded yet.
- There are 538 commits between `v3.1.0-rc.2` and HEAD, including all of Phases 47 and 47.1.
- `install/delivery.ts` prints the `checkpoints.open_pr` retired-key line, and `scripts/validate-agent-factory.ts` (around line 886) refuses the key. `install/install.ts` (around line 4076) refuses a target outside a git repository.

</code_context>

<specifics>
## Specific Ideas

- One running example, with a synthetic upstream, carried across both new pages (D-05).
- Each page pairs a "what grugops guarantees" list with a "What this does not do" section.
- The README Upgrading step gains one line for 3.0.x users about the two breaks.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within the phase scope.

</deferred>

---

*Phase: 48-feature-docs-and-the-3-1-0-release*
*Context gathered: 2026-12-14*
