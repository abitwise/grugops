# Roadmap: grugops

## Milestones

- ✅ **v1.0 MVP — Full Agent Factory v2** — Phases 1–6 (shipped 2026-06-04)
- ✅ **v1.1 Install & Distribution** — Phases 7–9 (shipped 2026-06-08)
- ✅ **v1.2 SDLC Depth, Quality Discipline & Browsable Docs** — Phases 10–19 (shipped 2026-06-16)
- ✅ **v2.0 Decentralized Factory — Shared Verified Context** — Phases 20–26 (shipped 2026-07-28)
- ✅ **v2.1 Autonomous Factory — Real Spawning, Controlled Language & Live Board** — Phases 27–34.1 (shipped 2026-10-18, gaps accepted)
- ✅ **v3.0 Specialist agents. Shared context. Coordinated work.** — Phases 35–43.1 (shipped 2026-11-21, tech debt accepted)
- 🚧 **v3.1 Upstream design, consultation and one-command install** — Phases 44–48 (in progress, started 2026-11-24)

## Overview

grugops is built bottom-up as a file protocol, not a runtime. v1.0 froze the shared vocabulary, built the 16 roles + 14 workflows + contracts + adapters + both Claude forms + installers + validator + brand collateral, and proved the chain with a dogfood. v1.1 redesigned the install to a shared-location two-root model (read-only kit at `${GRUGOPS_HOME:-$HOME/.grugops}`, per-repo state in the target) with a path rewrite, a two-root installer, a `--check` doctor, and a false-green-proof validator. v1.2 deepened the kit itself: an SDLC-coverage audit and mechanical foundation guards, senior personas, BDD+TDD, a frontend/UI persona, an ASVS security audit, the TypeScript tooling migration, the converged §14 quality gate, install migrate/update, a generated docs catalog, and an honest Tier-1/Tier-2 auto-UAT harness.

**v2.0 was a major architecture pivot, and it landed.** It replaced the centralized Orchestrator + static handoff packets with three DeLM-derived primitives (arXiv 2606.10662) — a **shared verified context** (typed notes, read-before-act / write-after-verify), a **file-based task queue** (agents claim work atomically without a central router), and **parallel agents** (Claude Code primary via the `Agent` tool; the other CLIs degrade to sequential over the same files, converging on identical on-disk artifacts as proven by a dual-path equivalence oracle). grugops's differentiator is mechanical: **"verified" means passed the §14 behavior gate**, recorded as an auditable, human-gatable `verified_by` stamp the writing agent cannot forge or self-set.

**v2.1 made it runnable and closed with its headline unproven.** Every guard and validator scan set derives from the filesystem and all role adapters are generated from one source; a controlled-language profile is held by three gates; per-role model and effort dials reach installed repos; every human stop is a dialable checkpoint over a git-host hard floor (the Bash command-parsing guard was retired, 33.1 D-17); a read-only live board renders the state; Pi joined as a sixth host and the installer installs per named agent. The captured live run proving role agents work in their own sessions (GAP-D1, CAP-01/CAP-03) read `fail` each time it was attempted — it is carried forward, not fabricated.

**v3.0 made the kit easier to read and kept its state files small.** Planning state moved under `memory-bank/plans/` behind one path authority and was split into one file per record with small indexes and byte budgets; `install --migrate` moves existing repos without deleting anything. A Tech Lead sizes work for three engineer levels, a Designer role exists, every role is plain English, Workflow 17 keeps the Orchestrator's capacity full, roles may declare skills, and layered docs tell the new story. Graph memory was decided against, not built. Closed `tech_debt` by accepted override: 51/51 requirements, verification for phases 36–43 stale. Audit: `milestones/v3.0-MILESTONE-AUDIT.md`.

**v3.1 builds from an upstream design and installs with one command.** A grugops repository can declare a separate, approved design package as a read-only upstream source, pinned by commit and read in place, so tickets trace to upstream IDs, and a question or change that belongs upstream leaves as a build request that a human carries; grugops never decides what the product is. One parameterized consultant role gives sourced second opinions, alone or as a panel that reports where its lenses disagree. A user installs grugops with one pinned `npx` command copied from the README, and the public docs name `install --migrate`. Release: `3.1.0`, additive.

**The expensive lesson, twice over:** a green suite is a precondition, never proof, for a safety invariant (v2.0: 13 catches). v2.1 added the remedy for loops that will not converge — a canonical form that refuses everything outside one allow-list, or moving enforcement to the system of record — and a four-round cap after which a human closes the phase by decision.

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Phase numbering is continuous across milestones — it never resets. v3.0 ran Phases 35–43.1; v3.1 runs Phases 44–48.

<details>
<summary>✅ v1.0 MVP — Full Agent Factory v2 (Phases 1–6) — SHIPPED 2026-06-04</summary>

- [x] Phase 1: Substrate, Config & State Skeleton (5/5 plans) — completed 2026-06-02
- [x] Phase 2: Shared Contracts (4/4 plans) — completed 2026-06-03
- [x] Phase 3: Roles & AGENTS.md Substrate (8/8 plans) — completed 2026-06-03
- [x] Phase 4: Workflows, Cadence & Backpressure (7/7 plans) — completed 2026-06-03
- [x] Phase 5: Packaging, Adapters, Install & Distribution (5/5 plans) — completed 2026-06-03
- [x] Phase 6: Validation, Brand & Dogfood (5/5 plans) — completed 2026-06-04

Full phase details + milestone summary: `milestones/v1.0-ROADMAP.md` · requirements: `milestones/v1.0-REQUIREMENTS.md`

</details>

<details>
<summary>✅ v1.1 Install & Distribution (Phases 7–9) — SHIPPED 2026-06-08</summary>

- [x] Phase 7: Shared-Home Foundation & Path Rewrite (4/4 plans) — completed 2026-06-06
- [x] Phase 8: Two-Root Installer (4/4 plans) — completed 2026-06-07
- [x] Phase 9: Doctor & Two-Root Validator (6/6 plans) — completed 2026-06-08

Full phase details + milestone summary: `milestones/v1.1-ROADMAP.md` · requirements: `milestones/v1.1-REQUIREMENTS.md` · audit: `milestones/v1.1-MILESTONE-AUDIT.md`

</details>

<details>
<summary>✅ v1.2 SDLC Depth, Quality Discipline & Browsable Docs (Phases 10–19) — SHIPPED 2026-06-16</summary>

- [x] Phase 10: SDLC-Coverage Audit & Foundation Guards (4/4 plans) — completed 2026-06-10
- [x] Phase 11: Senior Persona Overhaul (5/5 plans) — completed 2026-06-10
- [x] Phase 12: BDD + TDD Wiring (5/5 plans) — completed 2026-06-11
- [x] Phase 13: Frontend/UI Persona & Design→Build Workflow (3/3 plans) — completed 2026-06-11
- [x] Phase 14: Security Audit (OWASP ASVS) & Checklist Re-Anchor (3/3 plans) — completed 2026-06-13
- [x] Phase 15: TypeScript Tooling Migration (6/6 plans) — completed 2026-06-13
- [x] Phase 16: §14 Gate Convergence — Lint, UI/E2E & Test-Integrity (3/3 plans) — completed 2026-06-14
- [x] Phase 17: Install --migrate / --update (3/3 plans) — completed 2026-06-15
- [x] Phase 18: Browsable Docs Catalog (2/2 plans) — completed 2026-06-15
- [x] Phase 19: Factory Auto-UAT Harness — Tier 1 Oracles + Tier 2 Headless E2E (4/4 plans) — closed 2026-06-16 (A3/DOG-02 live dual-path parity human-waived → next milestone)

Full phase details + milestone summary: `milestones/v1.2-ROADMAP.md` · requirements: `milestones/v1.2-REQUIREMENTS.md` · audit: `milestones/v1.2-MILESTONE-AUDIT.md`

</details>

<details>
<summary>✅ v2.0 Decentralized Factory — Shared Verified Context (Phases 20–26) — SHIPPED 2026-07-28</summary>

- [x] Phase 20: Shared-Context Substrate & Concurrency Foundation (4/4 plans) — completed 2026-06-17
- [x] Phase 21: Verify-Before-Write Admission (4/4 plans) — completed 2026-06-17
- [x] Phase 22: Memory & Trajectory Compaction (9/9 plans) — completed 2026-06-19 (8 rounds; 7 distinct bypasses of one silent-absorb class, closed structurally)
- [x] Phase 23: Parallel Execution & Orchestrator-as-Decomposer (3/3 plans) — completed 2026-06-21 (guard_wr05 inverted)
- [x] Phase 24: Clean Handoff Removal & Traceability Migration (5/5 plans) — completed 2026-06-22 (all 17 handoff templates deleted grep-to-zero)
- [x] Phase 25: Governance-on-a-Dial (13/13 plans) — completed 2026-06-29 (8 rounds; closed on 2 independent red-teams NO_BYPASS + 19/19 self-repro + human approval)
- [x] Phase 26: Dogfood, Dual-Path Oracle & A3/DOG-02 Retirement (6/6 plans) — completed 2026-07-24 (retirement gate correctly held shut — GAP-D1)

Full phase details + milestone summary: `milestones/v2.0-ROADMAP.md` · requirements: `milestones/v2.0-REQUIREMENTS.md` · audit: `milestones/v2.0-MILESTONE-AUDIT.md` · phase artifacts: `milestones/v2.0-phases/`

</details>

<details>
<summary>✅ v2.1 Autonomous Factory — Real Spawning, Controlled Language & Live Board (Phases 27–34.1) — SHIPPED 2026-10-18 (gaps accepted)</summary>

- [x] Phase 27: Spawn Correctness & Kit-Set Authority (66/66 plans) — completed 2026-08-11 (closed by user override; KIT-03/SPAWN-04 held open)
- [x] Phase 28: Kit Consistency Audit (8/8 plans) — completed 2026-08-12
- [x] Phase 29: Controlled Language & Voice Guard Rebuild (60/60 plans) — completed 2026-08-18 (closed by user override; LANG-04 rewritten as content, D-59)
- [x] Phase 29.1: Per-Role Model Assignment (INSERTED) (25/25 plans) — closed 2026-09-03 by user override D-29.1-19
- [x] Phase 29.2: Model Assignment Delivery Path (INSERTED) (6/6 plans) — completed 2026-09-07
- [x] Phase 30: Per-Checkpoint Autonomy Matrix (11/11 plans) — completed 2026-09-07
- [x] Phase 31: Autonomous Manual Testing (44/44 plans) — closed 2026-09-13 by user override D-44 (UATX-01/06 open)
- [x] Phase 32: Board Projector & CLI Dashboard (34/34 plans) — completed 2026-09-17
- [x] Phase 32.1: Board Dashboard Deferred Residuals (INSERTED) (15/15 plans) — completed 2026-09-18
- [x] Phase 33: Live Capture & Windows Portability (43/43 plans) — closed 2026-09-25 by human override D-33-R4-08 (CAP-01..03 not met, GAP-D1 open)
- [x] Phase 33.1: Phase 33 Leftovers: Guard Retirement First (INSERTED) (43/43 plans) — completed 2026-10-05 (Bash guard retired, D-17)
- [x] Phase 34: Model Effort Dial & Pi Support (36/36 plans) — closed 2026-10-10 by human decision D-28 (HOST-02 open)
- [x] Phase 34.1: Per-agent installer (INSERTED) (62/62 plans) — closed 2026-10-17 by human decision D-48

Full phase details + milestone summary: `milestones/v2.1-ROADMAP.md` · requirements: `milestones/v2.1-REQUIREMENTS.md` · audit: `milestones/v2.1-MILESTONE-AUDIT.md` · phase artifacts: `milestones/v2.1-phases/` · quick tasks: `milestones/v2.1-quick/`

</details>

<details>
<summary>✅ v3.0 Specialist agents. Shared context. Coordinated work. (Phases 35–43.1) — SHIPPED 2026-11-21 (tech debt accepted)</summary>

- [x] Phase 35: Graph-memory decision record (1/1 plans) — completed 2026-10-20
- [x] Phase 36: State-layout authority, path move and protection (14/14 plans) — completed 2026-10-21 (verification stale at close)
- [x] Phase 37: Overview board, per-file records and budgets (42/42 plans) — completed 2026-10-27 (verification stale at close)
- [x] Phase 38: install --migrate v3 (11/11 plans) — completed 2026-10-28 (verification stale at close)
- [x] Phase 39: Role machinery: engineer levels, Tech Lead and Designer roles, skills key (20/20 plans) — completed 2026-10-31 (verification stale at close)
- [x] Phase 40: Plain-language role rewrite (25/25 plans) — completed 2026-11-04 (PLAIN-03 by override; verification stale at close)
- [x] Phase 41: Orchestrator flow guidance (29/29 plans) — completed 2026-11-15 (RUN-04 live runs on five hosts unrun; verification stale at close)
- [x] Phase 42: Skills per role and evaluation (8/8 plans) — completed 2026-11-17 (ratify-none; verification stale at close)
- [x] Phase 43: Story and layered docs (15/15 plans) — completed 2026-11-18 (verification stale at close)
- [x] Phase 43.1: Close v3.0 P1 debt (INSERTED) (17/17 plans) — completed 2026-11-21 (12 P1 items closed; ubuntu CI green)

Full phase details + milestone summary: `milestones/v3.0-ROADMAP.md` · requirements: `milestones/v3.0-REQUIREMENTS.md` · audit: `milestones/v3.0-MILESTONE-AUDIT.md` · phase artifacts: `milestones/v3.0-phases/` · quick tasks: `milestones/v3.0-quick/`

</details>

### 🚧 v3.1 Upstream design, consultation and one-command install (Phases 44–48) — ACTIVE

**Milestone goal:** A grugops repository builds from an approved design package that another system produced, sends questions and requirement changes back to that system as build requests, and gets second opinions from one parameterized consultant role, without grugops ever deciding what the product is. Installing grugops becomes one command a user copies from the README.

- [x] **Phase 44: Upstream source declaration and pin check** - a user declares a read-only upstream design source pinned by commit and entry-file blob; roles read it only at the pin through one reader, the Orchestrator reports pin state at session start, and upstream refs render in the trace's Requirement column (completed 2026-11-25)
- [x] **Phase 45: Traceability, build requests and architecture as input** - tickets cite upstream IDs that are checked at the pin; a question or change that belongs upstream becomes a build request that blocks its tickets until a human sets a new pin; an upstream architecture is given input and grugops floors never move (completed 2026-11-27)
- [x] **Phase 46: One-command install and install --migrate docs** - a user installs, updates, checks, migrates and uninstalls with one pinned `npx grugops@<version>` command from the README, releases publish from CI with human-approved staging, and the public docs name `install --migrate` (completed 2026-12-02)
- [x] **Phase 47: Universal consultant** - one parameterized consultant role, dispatched only by the Orchestrator, answers from declared sources first as `claim` or `observation`, sends upstream-scope questions to build requests, and in panel mode ends with where its lenses disagree; every role also gets a generated native sub-agent on Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi (scope widened 2026-12-02) (completed 2026-12-07)
- [x] **Phase 47.1: Configurable fast flow to local main** (INSERTED) - a human chooses at project start, and can change later, a config setting that lets agents merge straight to local `main` without a protected `main` on the git host; production deploy confirmation is unchanged (completed 2026-12-14)
- [x] **Phase 48: Feature docs and the 3.1.0 release** - the public docs explain upstream sources, build requests and the consultant with claim anchors, and grugops ships as `3.1.0` through the new release path (completed 2026-12-15)

**Dependencies:** 44 → 45 → 47 → 48. Phase 46 depends on nothing in v3.1 and may run in parallel with 44 and 45. Phase 48 needs every other phase.

**Do first (human, INST-07, S-04):** the npm name `grugops` was unpublished on 2026-11-24 (`npm view grugops` returned E404), so anyone can take it. Phase 46's first plan prepares a publishable manifest, and a named human publishes `3.1.0-rc.0` by hand under dist-tag `next` as early in the milestone as possible, even while Phases 44 and 45 run. Trusted publishing can be configured only after the package exists.

**Gap-closure cap:** every phase gets at most four gap-closure rounds; after that a human closes it by decision or override, with the residuals recorded. Budget the extra rounds for Phase 44 (an untrusted read path) and Phase 47 (a new advisory output).

**Red-team rounds:** one adversarial red-team round each for Phase 44 (upstream text is untrusted input, and a source's own agent instructions must not be followed) and Phase 47 (consultant output must not be laundered into a decision or answer an upstream-scope question). This is the class of change that cost v2.0 thirteen bypasses.

**Research flags:** plan Phases 44, 45, 46 and 47 with `/gsd-plan-phase <N> --research-phase`; Phase 45's research is narrow. Phase 48 follows patterns already in the repo.

**Public repository rule:** every fixture and example uses a synthetic upstream with invented IDs. The upstream system is described generically; no committed file names a private repository, product or person.

**Decisions this milestone rests on:** scoping decisions S-01..S-08 in REQUIREMENTS.md (human, 2026-11-24). Research: `research/SUMMARY.md` (decisions D1–D10; detail in `research/STACK.md`, `FEATURES.md`, `ARCHITECTURE.md`, `PITFALLS.md`).

**Carried and not scheduled here:** GAP-D1 own-session spawn capture, KIT-03/SPAWN-04 promotion, UATX-01/06, the windows-latest test leg (CAP-02, HOST-02; only the new packed-tarball install job is in scope), live per-host runs (RUN-04), stale verification for v3.0 phases 36–43, backlog 999.1–999.12, and the domain-packs part of 999.13 (see REQUIREMENTS.md Future Requirements).

## Phase Details

### Phase 44: Upstream source declaration and pin check

**Goal**: A user can point grugops at an approved upstream design package, and every role reads exactly the pinned version of it, safely, without copying it and without the pin moving on its own
**Depends on**: Nothing in v3.1 (builds on shipped v3.0.0); opens with a decision gate
**Requirements**: UP-01, UP-02, UP-03, UP-04, UP-05, UP-06, TRC-02
**Success Criteria** (what must be TRUE):
  1. A user declares one or more upstream sources in `.grugops/factory.config.json` (id, a relative path to a checkout outside the product repository, pinned commit, entry file with its blob hash, owned scope), the validator refuses a malformed declaration, and a repository with no declaration behaves as v3.0.0 does (UP-01)
  2. At session start the Orchestrator reports each source as match, drift or `UNKNOWN - verify`, and a declared entry-file blob that differs from the blob at the pinned commit is reported as a mismatch; nothing in grugops moves a pin, and only a named human edits one (UP-03, UP-06)
  3. Roles read upstream content only at the pinned commit, through one sanctioned reader that uses git object reads: a dirty working tree, a moved HEAD or CRLF line endings in the source checkout do not change what a role reads, and no upstream content is copied into `memory-bank/` (UP-02)
  4. A missing or unreadable source makes the dependent work `BLOCKED` with a named reason and nothing is guessed; upstream text enters the shared context only as cited `claim` notes, and a synthetic fixture with embedded instructions shows the instructions are not followed (UP-04, UP-05)
  5. A rendered trace shows `upstream:<source>:<id>@<commit>` refs in the Requirement column and never as phantom ticket rows, and the `BR` prefix is reserved for build requests (TRC-02)

**Plans**: 14/14 plans complete (gap-closure round 1 of 4 planned: 44-09 to 44-14)

Plans:
**Wave 1**
- [x] 44-01-PLAN.md — Tracer: a declared source checks as `match` end to end through `upstream.js`; TRC-02 trace rule; seventh embed row

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 44-02-PLAN.md — Unit-pin every upstream grammar and decision; prove an upstream ref travels from a claim note to the Requirement column
- [x] 44-03-PLAN.md — Install and uninstall `tools/grugops/upstream.js`; prove no host read rule for a source (D-20); census pins

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 44-04-PLAN.md — Validator `upstream` arm refusing malformed declarations by name; config field reference
- [x] 44-05-PLAN.md — Every check state and exit code; the untrusted checkout cannot steer git (replace refs, GIT_DIR, fsmonitor, lazy fetch)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 44-06-PLAN.md — The fenced `read` verb (manifest-only, 64 KiB ceiling); injection fixture; red-team round prepared

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 44-07-PLAN.md — The upstream contract and Workflow 20, registered with every gate (each count re-derived)

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 44-08-PLAN.md — Workflow 17 session-start step, Orchestrator key, AGENTS.md third-root line, config pointer; names for Phases 45/47; open confirmation items

**Gap-closure round 1** (44-VERIFICATION.md gap: the D-17 fence, CR-01 and CR-02; plus WR-01, WR-03, WR-04, IN-02, IN-03, IN-04, IN-06). Waves are sequential: every plan rebuilds or reads the same committed `.js`.

**Gap wave 1**
- [x] 44-09-PLAN.md — Tracer: an ASCII manifest path grammar so a listed path cannot forge the fence's blob id (CR-01); fenceLines guard; `forged path` red-team regressions through check and read

**Gap wave 2** *(blocked on gap wave 1 completion)*
- [x] 44-10-PLAN.md — Tracer: the verifier's Status-cell reproduction fails closed; every bad cell named by column and line, no manifest text or listed path outside the fence (CR-02, IN-03); `cell text` regressions

**Gap wave 3** *(blocked on gap wave 2 completion)*
- [x] 44-11-PLAN.md — Tracer: `upstream.js check` reports a sibling program from another build (`runnable-version-skew`, WR-03, TRC-02)

**Gap wave 4** *(blocked on gap wave 3 completion)*
- [x] 44-12-PLAN.md — Tracer: the partial-clone guard before any object read, on both keys (WR-01); IN-04, IN-06; git messages never echo a listed path (T-44-38)

**Gap wave 5** *(blocked on gap wave 4 completion)*
- [x] 44-13-PLAN.md — Workflow 20 and Workflow 17 put only the fixed reason `upstream <source>: <cause>` into BLOCKED (CR-02 kit half), with disposition rows

**Gap wave 6** *(blocked on gap wave 5 completion)*
- [x] 44-14-PLAN.md — The upstream contract, config reference and install README state the shipped rules (CR-01, CR-02, WR-03, WR-04, IN-02); re-close T-44-15, T-44-19, T-44-30; Nyquist and review dispositions from evidence

**Notes**: The discussion opens with a decision gate: the names (S-06: the sources config key, the consult dial key and values, the build-request statuses) and the upstream export shape (ID grammar, supersession marker, entry manifest), stubbed as a minimal declared manifest if upstream has not settled it. S-02 sets the source location and S-05 the ownership. TRC-02 sits here, not in Phase 45, because the trace renderer's runnable carries a generated copy of `trace-model.ts`: adding the `upstream.js` runnable and changing the trace model in one phase moves the runnable set and embeds once. `AGENTS.md` gains one line for the third root, within its byte budget. Research flag: pin semantics (CRLF, shallow clones, SHA-256 repositories, reads across repositories without a fetch), the injection fence, whether a git read through Bash triggers nested `CLAUDE.md` or `AGENTS.md` loading, and per-host reads outside the repository (`UNKNOWN - verify` on Codex CLI, Antigravity CLI, Copilot CLI and Pi). Budget one adversarial red-team round on the untrusted read path.

### Phase 45: Traceability, build requests and architecture as input

**Goal**: The trail runs from an upstream decision to a ticket, and anything that belongs upstream leaves as a build request that a human carries, so grugops never decides what the product is
**Depends on**: Phase 44 (the ref grammar, the pin and the sanctioned reader)
**Requirements**: TRC-01, TRC-03, BR-01, BR-02, BR-03, BR-04, BR-05, BR-06, BR-07, ARCH-01, ARCH-02
**Success Criteria** (what must be TRUE):
  1. A BA/PM ticket cites the upstream IDs it implements as `upstream:<source>:<id>@<commit>` or states `none (build-internal)`, and the validator fails a cited ID that does not exist at the pinned commit under the ID grammar the source declares (TRC-01, TRC-03)
  2. A role that needs something upstream owns gets a build-request file with a stable ID, the upstream IDs it touches, the raising pin, options with a recommended default and the tickets it blocks; BA/PM is its single writer, a duplicate request is not filed twice, a request moves only through the closed lifecycle, and the folder stays within a byte budget that the validator and `state-check` enforce (BR-01, BR-03, BR-07)
  3. A ticket waiting on a build request stays in `Blocked` with a bullet naming the request, a board from before v3.1 validates unchanged under v3.1 (cross-version test), and upstream waits escalate on their own threshold, not on `blocked_escalation_days` (BR-02, BR-06)
  4. The human sees a carry list of open build requests to take upstream, and grugops writes nothing into the upstream repository; a request is answered only when a human sets a new pin, and the answer enters the shared context as a `claim` citing the upstream ID and pin (BR-04, BR-05)
  5. When upstream provides a stack or architecture decision, the Greenfield Mapper and the Architect take it as given input (ADR status `Accepted (upstream)`) and a deviation becomes a build request; a conflict with a grugops floor (the safety floors `open_pr`, `test_integrity`, `production_requires_human_confirmation` and `protected_branch_merge`, plus the §14 gate and the security and NFR gates) becomes a build request plus a human stop, and the floor does not move (ARCH-01, ARCH-02)

**Plans**: 16/16 plans complete (5 gap-closure plans for UAT gaps G-45-1, G-45-9 and G-45-9b)

Plans:
**Wave 1**
- [x] 45-01-PLAN.md — Tracer: an open build request reaches the carry list through `upstream.js requests`; the hardened git read moves to `scripts/upstream-git.ts` with no behavior change
- [x] 45-02-PLAN.md — Architecture as input: Workflow 00 step 1, `Accepted (upstream)` in both ADR templates, Workflow 20's floor rule stated once with its human stop, one pointer line in each of five roles (no split, D-18)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 45-03-PLAN.md — The complete build-request grammar and lifecycle (TDD), opened by a decision checkpoint on the History forms; the carry and escalation derivations

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 45-04-PLAN.md — `BUDGETS.buildRequestBytes` and the one parser in the validator and `state-check` (BR-07)
- [x] 45-05-PLAN.md — The seeded build-request folder on install, re-install and `--migrate`; the BR-02 cross-version test and the deliberate skew run

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 45-06-PLAN.md — `upstream.escalation_days`, the `## Upstream` statement reader, the citation and changed-ID decisions, and the manifest-at-commit, listed-blob and ancestry reads

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 45-07-PLAN.md — The complete `requests` verb: carry list, upstream waits, overlaps, answer proposal and `not-descendant`, read-only
- [x] 45-08-PLAN.md — The validator's TRC-01 statement check and TRC-03 citation check; `UNKNOWN - verify` never a pass or a failure

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 45-09-PLAN.md — The build-request contract, the upstream and board contract changes, the install guide line, gate registrations

**Wave 7** *(blocked on Wave 6 completion)*
- [x] 45-10-PLAN.md — Workflow 20's build-request procedure, per-bullet escalation rule and human-only stop; `escalation_days` in the config reference

**Wave 8** *(blocked on Wave 7 completion)*
- [x] 45-11-PLAN.md — Workflows 03, 09 and 17 call the procedure: citation or statement, the sweep's upstream-waits line, session-start `requests`

**Gap closure (UAT 2026-11-26: G-45-1, G-45-9)**
**Wave 1**
- [x] 45-12-PLAN.md — Grammar: a named human's `withdrawn, by human:<name>` closes an `open` build request (grammar, embeds, contract; UAT decision 1)
- [x] 45-14-PLAN.md — The floor exception in every role-facing copy of the given-input rule (Architect, Greenfield Mapper, Workflow 00 step 1); orchestrator.md points at Workflow 20

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 45-13-PLAN.md — Workflow 20: canonical floors plus the gates, BA/PM files before the floor stop, the floor-stop bullet only a named human lifts, human-only withdrawals of deviation and floor-conflict requests, the WR-03 unblock rule

**Gap closure round 2 (UAT 2026-11-26: G-45-9b; review WR-06, WR-07)**
**Wave 1**
- [x] 45-15-PLAN.md — The bootstrap floor path: Workflow 00 step 1 leaves a floor-conflicting stack item `UNKNOWN - verify` and reports it, BA/PM files at step 6 on a real ticket, Workflow 00 stops before step 7; stop count 58 -> 59 (WR-06)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 45-16-PLAN.md — A deviation or floor-conflict request stays reserved for a named human's withdrawal on every path: step 13 keyed on the human-stop bullet, step 3 marks a merged request, the contract keeps both marks (WR-07)

**Notes**: S-01 settles the board status (a waiting ticket stays in `Blocked`; no new column), S-05 the architecture ownership, and S-07 the merge of architecture as input into this phase. If planning finds the architecture work larger than pointer lines, one Workflow 00 step and the ADR status, split it into its own phase by recorded decision. Every role edit is one pointer line (BA/PM, System Analyst, Architect, Designer, Greenfield Mapper); the procedure lives in the upstream-sources workflow. Research flag (narrow): the Blocked bullet against older installed `state-check.js` copies and the metrics "Blocked time", and the separate sweep threshold. A machine-checkable answer link stays deferred (BR-F1). Names settled in Phase 44 (S-06, 44-CONTEXT.md), to build here: the build-request statuses are `open`, `carried`, `answered` and `withdrawn`, where `carried` means a human took it upstream, and there is no `declined` (D-04); a role signals with an `observation` whose body opens with `Build-request:`, which Workflow 20 already uses for reader refusals (D-05); the threshold key is `upstream.escalation_days`, default `10`, added to the `upstream` closed key set in this phase together with its behavior (D-06); build-request files live at `memory-bank/plans/build-requests/BR-<n>.md` through a new `BUILD_REQUESTS_REL` constant in `install/state-layout.ts`, added in this phase together with its reader (D-07); `BR` is already reserved in the trace.

### Phase 46: One-command install and install --migrate docs

**Goal**: A user installs grugops into the repository they are in with one pinned command copied from the README, without cloning, and the same command updates, checks, migrates and removes it
**Depends on**: Nothing in v3.1 (independent; may run in parallel with Phases 44 and 45)
**Requirements**: INST-01, INST-02, INST-03, INST-04, INST-05, INST-06, INST-07, INST-08, INST-09, INST-10, DOC-01
**Success Criteria** (what must be TRUE):
  1. A user runs `npx grugops@<version> --<agent>` copied from the README inside a git repository and gets the same install a checkout gives, without cloning; the same command form runs uninstall, update, `--check`, `--migrate` and `--dry-run`, and the README shows `npx.cmd` for Windows PowerShell 5.1 (INST-01, INST-02, INST-10)
  2. The command refuses Node below 22, the home directory and a folder that is not a git repository with a clear message, and from a subfolder it targets the git top level; every follow-up command it prints is the versioned `npx` form, never a cache path, and uninstall from a freshly fetched package restores the tree (INST-03, INST-04, INST-05)
  3. The packed tarball carries every file the installer reads, with no runtime dependencies and no lifecycle scripts, and a packed-tarball install test gates each release, green on ubuntu and on a windows-latest job (INST-06, INST-10)
  4. `npm view grugops` shows `3.1.0-rc.0` under dist-tag `next`, published by hand by a named human early in the milestone; after that, releases publish only from CI through trusted publishing, staged until a named human approves, with no long-lived npm token (INST-07)
  5. PROJECT.md records the decision that amends the Out of Scope line (no global binary is documented or required; `npm i -g` is unsupported); the README documents the Claude Code plugin one-liner as a second, Claude-Code-only path with one plugin name everywhere; and README.md, docs/usage.md and docs/how-it-works.md name `install --migrate` and link the pre-v3 page in a form that resolves from the kit home (INST-08, INST-09, DOC-01)

**Plans:** 26/26 plans complete (10 executed; 4 gap-closure plans from the 2026-11-29 UAT, G-46-1 and G-46-6; 3 gap-closure plans from the 2026-11-30 UAT test 4, G-46-4; 1 gap-closure plan from the 2026-11-30 UAT test 6, G-46-6b; 1 gap-closure plan from the 2026-11-30 UAT test 9, G-46-9; 1 gap-closure plan from the 2026-11-30 UAT test 11, G-46-11; 1 gap-closure plan from the 2026-11-30 UAT tests 12 and 13, G-46-12 and G-46-13; 1 gap-closure plan from the 2026-12-01 UAT test 15, G-46-15; 1 gap-closure plan from the 2026-12-01 re-verification, the rest of G-46-15, review WR-14; 3 gap-closure plans planned from the 2026-12-01 UAT tests 16 and 17, G-46-16 and G-46-17)

Plans:
**Wave 1**
- [x] 46-01-PLAN.md — Name claim: the publishable `grugops@3.1.0-rc.0` manifest with a `files` allowlist covering the installer's read set (host-entry carriers included), the package-manifest guard, and a named human's hand publish under `next`
- [x] 46-02-PLAN.md — Target rules, opened by a decision checkpoint on the repository detector: git top level by default, refuse a non-repository (install, `--migrate`) and the home folder (every mode that acts on a target), uninstall defaults to the top level; opens a red window closed by 46-03

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 46-03-PLAN.md — Fixture sweep: every installer test that installs runs inside a repository, no opt-out, full suite matched to the base commit by test name

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 46-04-PLAN.md — Tracer: `npm pack`, then npx installs, checks and uninstalls through the thin `bin` launcher; the Node floor first in all three entries (proven on Node 16, 18, 20); `uninstall --dry-run`

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 46-05-PLAN.md — npx mode: the launcher's marker cross-checked, `npx grugops@<v>` follow-ups from the one command owner, `source: npm:grugops@<v>` in the marker, symlink refused under npx, and the packed round trip proving previews, idempotence, update, migrate and equality with a checkout

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 46-06-PLAN.md — CI: the reusable packed-install workflow on ubuntu and windows-latest, the PowerShell 5.1 `npx.cmd` job, the Node 20 floor job, called from ci.yml; a named human pushes main and every job is green
- [x] 46-08-PLAN.md — Install docs: `install --migrate` with full-URL links in usage and how-it-works, install/README.md led by the pinned npx command, the plugin as a Claude-Code-only path, CLAUDE.md's plugin name, and the PROJECT.md Out of Scope amendment

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 46-07-PLAN.md — Release path: tag-triggered `release.yml` with the three D-04 gates and an OIDC `npm stage publish` of the tested tarball, the shared version-agreement script, and the human release steps in CONTRIBUTING.md

**Wave 7** *(blocked on Wave 6 completion)*
- [x] 46-09-PLAN.md — Release prep: every version text to `3.1.0-rc.1` under the version-agreement guard, the README Quickstart rewritten around the pinned npx command with claim rows, and the S-03 docs guard

**Wave 8** *(blocked on Wave 7 completion)*
- [x] 46-10-PLAN.md — Release: a named human configures the stage-only trusted publisher, tags `v3.1.0-rc.1` and approves the staged version; the README line installs from the registry and the release is recorded

**Gap closure (UAT 2026-11-29; waves serialized because each code plan rebuilds the whole tree with `tsc`)**
- [x] 46-11-PLAN.md — WR-01 (G-46-6): refuse a `--target` or `TARGET` that is not an existing folder in install, `--migrate` and uninstall; under npx say when `TARGET` chose the folder; findRepoTop returns null for a missing path (test-first)
- [x] 46-12-PLAN.md — WR-02 (G-46-6): warn when a folder between the current folder and the git top level holds an older install marker; uninstall reports INCOMPLETE (exit 3) with the remedy instead of "complete"; the default target stays the top level (D-13; test-first)
- [x] 46-13-PLAN.md — WR-03 and WR-04 (G-46-6): a `ci-passed` release job that requires CI's `test (ubuntu-latest)` on the tagged commit, `environment: npm-release` on the publish job, and the human protection steps in a safe order in CONTRIBUTING.md
- [x] 46-14-PLAN.md — G-46-1 and the records: a named human sets "Require two-factor authentication and disallow tokens" on npmjs.com (and may create the environment and tag ruleset); the release record's dist-tags and lockdown lines refreshed; WR-01..WR-04 moved to fixed

**Gap closure (UAT 2026-11-30, test 4; waves serialized: 46-16 rebuilds the tree with `tsc` after 46-15, and 46-17 records both plans' commits)**
- [x] 46-15-PLAN.md — WR-05, WR-06 and IN-15 (G-46-4): the CI gate's strict rule (every `test (ubuntu-latest)` job on the tagged commit finished green), rate limits waited out as GitHub asks, a 90-minute wait in a 120-minute job, a next-step line naming red CI (next version, D-07) or a re-run (nothing staged), and release.yml and CONTRIBUTING.md saying the same, the tag ruleset included (test-first)
- [x] 46-16-PLAN.md — IN-14 (G-46-4): uninstall's command for an install in a subfolder names no agent flag and works as printed; the full suite once for the round against its baseline (test-first)
- [x] 46-17-PLAN.md — G-46-4 records: the 2026-11-30 repository settings (policy 68834987, ruleset 28377435, applied by the agent at the maintainer's instruction) in the release record; WR-05, WR-06, IN-14 and IN-15 moved to fixed

**Gap closure (UAT 2026-11-30, test 6; review WR-07, WR-08, WR-09 and IN-16 in one plan)**
- [x] 46-18-PLAN.md — G-46-6b (test 6): the CI gate checks for the tag-push run by its head branch (`GITHUB_REF_NAME`) and waits for every listed run's ubuntu job; only `failure`, `timed_out` or no conclusion is red CI; the re-run remedy is `ci-passed` alone when it is the run's only failed job (`gh run rerun --job`); the gate header, release.yml and CONTRIBUTING.md list the same five re-run causes; the four findings move to fixed (test-first)

**Gap closure (UAT 2026-11-30, test 9; review WR-10 and IN-17 to IN-21 in one plan)**
- [x] 46-19-PLAN.md — G-46-9 (test 9): the CI gate reads each ci run's status and conclusion and fails at once on a run that completed without `test (ubuntu-latest)` (red for `failure`, `startup_failure` or no conclusion, re-run otherwise) instead of holding to the deadline; the unreachable wait becomes a fail-closed assertion; one list of re-run conclusions with a working remedy for each in the gate header, release.yml and CONTRIBUTING.md; the branch-name limit noted in the header; the cancelled-job test asserts its rule; CONTRIBUTING step 2 says to check the commit's ci runs before tagging; the six findings move to fixed (test-first)

**Gap closure (UAT 2026-11-30, test 11; review WR-11, WR-12 and IN-22 to IN-25 in one plan)**
- [x] 46-20-PLAN.md — G-46-11 (test 11): a test derives the ubuntu leg's job name from ci.yml and pins it to the gate's `REQUIRED_CI_JOB` (proved by a mutation probe), and the FAIL line for a run without the job asks to check ci.yml; CONTRIBUTING step 2's check before tagging shows each run's `test (ubuntu-latest)` job with `gh run view`; the gate header gives the true reasons for the start-up rule (kept) and for a run-level `timed_out`; release.yml states that a cancelled ci job is not red CI, and a test asserts it; "a skipped job or run" in the re-run line and the docs; the workflow tests define their shared helpers once; the six findings move to fixed (test-first)

**Gap closure (UAT 2026-11-30, tests 12 and 13; review WR-13 and IN-26 to IN-28 in one plan)**
- [x] 46-21-PLAN.md — G-46-12 and G-46-13 (tests 12 and 13): CONTRIBUTING step 2's check before tagging prints each ci run's own status and conclusion beside its `test (ubuntu-latest)` job's state and says what each line means, re-running only a completed run; step 2 gives the lasting reason a run's conclusion is not enough; the gate's ci.yml hint appears only for a run that listed other jobs; the job-name agreement test fails on a matrix `exclude` or `include` (mutation probe on the real ci.yml); the four findings move to fixed (test-first)

**Gap closure (UAT 2026-12-01, test 15; review IN-29, IN-30 and IN-31 in one plan)**
- [x] 46-22-PLAN.md — G-46-15 (test 15): the workflow tests define `flatOf` once at module scope; the step-2 meanings test pins all four bullets (working-tree probes); CONTRIBUTING step 2 says what an empty output of the check means (run read-only on an unpushed commit and on the rc.1 commit); the gate header and release.yml give the lasting reason the gate ignores the windows leg, and a test forbids the time-bound claim in all three files; the three findings move to fixed (test-first)

**Gap closure (re-verification 2026-12-01, the rest of G-46-15; review WR-14)**
- [x] 46-23-PLAN.md — G-46-15 remainder (WR-14): CONTRIBUTING step 2's empty-output paragraph tells a commit not on `main` (do not tag: the release run's `gates` job would fail its on-main check and the version would be spent; push `main` first) apart from one on `main` (wait until its run is listed and run the check again); the plan 46-22 test asserts both cases and refuses the old clause (red first, then a working-tree probe); the on-main line cut from release.yml fails the unpushed HEAD; WR-14 moves to fixed (test-first)

**Gap closure (UAT 2026-12-01, tests 16 and 17; review WR-15, IN-32, IN-33 and IN-03 to IN-12, the maintainer's typed triage; waves serialized: every plan edits 46-REVIEW-DISPOSITION.md, and 46-25 and 46-26 rebuild the tree with `tsc`)**

**Gap wave 1**
- [x] 46-24-PLAN.md — G-46-16 and the docs and workflow part of G-46-17: CONTRIBUTING step 2 says, before the run check, to tag only a commit on GitHub's `main` and gives the `gates` job's own on-main command (a test builds it from release.yml), and the empty-output paragraph keeps only the wait case with a stop point (WR-15, IN-32, IN-33); release.yml runs one release per tag, keeps no checkout token, drops the publish checkout and pins the publish job's actions to SHAs read from the GitHub API, and ci.yml grants read-only contents (IN-03 to IN-06; test-first)

**Gap wave 2** *(blocked on gap wave 1 completion)*
- [x] 46-25-PLAN.md — G-46-17, guards and version shape: the version check compares npx lines with options and the docs guard refuses loose npx pins (IN-07); one SemVer shape exported by npx-marker and used by the launcher after the floor and by the version check, and install/README.md names `package.json` as canonical (IN-11); the npx failure-path exception recorded in install/README.md, no code change (IN-08; test-first)

**Gap wave 3** *(blocked on gap wave 2 completion)*
- [x] 46-26-PLAN.md — G-46-17, uninstall and test timeout: under npx, uninstall compares an unrecorded runnable with the package's own file instead of a path built from the package spec (IN-09); its home refusal says when the walk-up chose the home directory (IN-10); the packed-install test timeout covers its step budget (IN-12); the full suite once for the round, by name against the baseline; no finding left open (test-first)

**Notes**: Claim the npm name first (S-04, research D8 and D9): the first plan prepares a publishable manifest (today's `package.json` is the private `grugops-tooling`) so a named human can publish `3.1.0-rc.0`. `install.js` stays the single installer (D-07/D-08) behind a thin dispatcher that checks Node. S-03 amends the v1.1 Out of Scope line; the docs never show `-g` or `@latest`. The migrate docs ride here because both changes rewrite the README install claims. The plugin-name drift includes `CLAUDE.md` (`grug@grugops`) against `install/README.md` (`grugops@grugops`). Research flag: the first publish and staging, provenance through staging, the installer run from an ephemeral package source end to end, and the Windows proof; whether trusted publishing can publish a brand-new package's first version is `UNKNOWN - verify`. The existing windows-latest test leg stays out of scope; only the packed-tarball install job must be green. No agent approves a staged publish.

### Phase 47: Universal consultant

**Goal**: A role or a human can get a sourced second opinion on a question outside the upstream owner's scope, from one consultant or a panel whose deliverable is where the lenses disagree, and the opinion never becomes verified memory on its own; and on every supported host the Orchestrator can start each role, the consultant lenses included, as a native sub-agent generated from the same role text, with the sequential role switch kept as the fallback
**Depends on**: Phase 44 (declared sources first) and Phase 45 (upstream-scope questions become build requests; the role byte budget left after its pointer lines)
**Requirements**: CON-01, CON-02, CON-03, CON-04, CON-05, CON-06, CON-07, CON-08, HOST-01, HOST-02, HOST-03, HOST-04, HOST-05, HOST-06
**Success Criteria** (what must be TRUE):
  1. One parameterized consultant role (topic and lens) exists with its procedure in a new workflow; its byte allocation is written before the role, and the role corpus stays within its budget (CON-01)
  2. Only the Orchestrator dispatches the consultant, on a `CONSULT` request from BA/PM, the System Analyst, the Architect or the Designer, or on a human's request; with no config it runs only on request (CON-02)
  3. The consultant answers from declared sources first and cites them; beyond them it answers only questions outside the upstream owner's scope, with sources or `UNKNOWN - verify`, and a question in the upstream owner's scope becomes a build request, never an answer (CON-03, CON-05)
  4. Consultant output enters the shared context only as `claim` or `observation`; a decision that rests on it cites it, and a compliance, privacy or money claim goes to a named human (CON-04)
  5. With the dial at panel (enterprise; single is the lean default) the lenses answer independently, can run on different model tiers through the `models` dial, can include a risk lens that maps critical and major risks when the question calls for it, and one synthesis ends with where they disagree and why, with no vote (CON-06, CON-07, CON-08)
  6. Every role, the consultant base and lens adapters included, has a generated, freshness-checked sub-agent file for Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi; the Orchestrator stays the launch agent and the only spawner, and no role file can spawn where the host lets grugops say so (HOST-01, HOST-02)
  7. At zero config no non-Claude adapter writes a model; a closed `models.hosts` map translates the dial's aliases to user-chosen host model strings, and no reasoning effort is written off Claude Code (HOST-03)
  8. The installer writes and removes each host's sub-agent set per host flag by the installer contract, and `install --pi` refuses with `pi install npm:pi-subagents` when that package is not declared, never installing it (HOST-04)
  9. Workflow 17 spawns with each host's own tool and falls back to the role switch, the docs and gates read the registry's separate `subagents` fact, and every non-Claude sub-agent path stays `UNKNOWN - verify` until a named human runs it live, one live-run check per host (HOST-05, HOST-06)

**Plans:** 34/34 plans complete (5 gap-closure plans planned 2026-12-06 from the re-verification and the re-review: GAP-47-16-AG, WR-06, WR-07, WR-08)

Plans:
**Wave 1**
- [x] 47-01-PLAN.md — `consult` config grammar and validator arm; the lens vocabulary authority (wave 1)
- [x] 47-03-PLAN.md — check-role-rules admits post-baseline roles; role corpus cap 68,000 / 71,600 B (D-01) (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 47-02-PLAN.md — `lenses:` role key: base plus lens adapters, tiered per adapter stem through the `models` dial (wave 2)
- [x] 47-04-PLAN.md — `note.js thread` verb and the `claim.js done` lens rule for the local threads tier (D-28) (wave 2)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 47-05-PLAN.md — host registry `subagents` field and the per-host sub-agent renderer (wave 3)
- [x] 47-09-PLAN.md — installer `.gitignore` threads block, additive and reversible (D-28) (wave 3)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 47-06-PLAN.md — `models.hosts` map, its validator arm and the host-scope docs (wave 4)
- [x] 47-08-PLAN.md — WR-05 oracle, dispatch tables, how-it-works anchor and catalog read `subagents` (D-30) (wave 4)

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 47-07-PLAN.md — the one generator writes every host set; freshness covers them; installer mirror twins; Degraded wording (wave 5)

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 47-10-PLAN.md — host spawn guard, OpenCode launch-agent spawn restriction, banned-claims host part (wave 6)
- [x] 47-11-PLAN.md — installer writes and removes host sub-agent sets; `install --pi` requires pi-subagents (wave 6)

**Wave 7** *(blocked on Wave 6 completion)*
- [x] 47-12-PLAN.md — Workflow 17 spawn-or-switch, role-switch protocol scope, install guide host sections, CLAUDE.md (wave 7)

**Wave 8** *(blocked on Wave 7 completion)*
- [x] 47-13-PLAN.md — consultant role, Workflow 19, four pointer lines and the Orchestrator's consult lines (wave 8)

**Wave 9** *(blocked on Wave 8 completion)*
- [x] 47-14-PLAN.md — the single D-27 registration task: every pin moves once (wave 9)

**Wave 10** *(blocked on Wave 9 completion)*
- [x] 47-15-PLAN.md — the D-19 red-team round and the human's ruling on residuals (wave 10)

**Wave 11** *(blocked on Wave 10 completion)*
- [x] 47-16-PLAN.md — live-run kit; Codex CLI and Antigravity CLI live runs (wave 11)

**Wave 12** *(blocked on Wave 11 completion)*
- [x] 47-17-PLAN.md — OpenCode and Copilot CLI live runs; pi-subagents legitimacy check (wave 12)

**Wave 13** *(blocked on Wave 12 completion)*
- [x] 47-18-PLAN.md — Pi live run, live results into the docs, full-suite comparison (wave 13)

**Gap closure** *(from 47-VERIFICATION.md, 47-REVIEW.md and 47-SECURITY.md; gap waves 1 to 5)*

**Gap wave 1**
- [x] 47-19-PLAN.md — Antigravity launch agent tools list and its guard; wildcard spawn grants (GAP-47-16-AG code, WR-01, IN-01) (gap wave 1)
- [x] 47-20-PLAN.md — host dispatch docs, catalog Orchestrator cell, config reference lens keys (WR-03, WR-04, IN-01) (gap wave 1)
- [x] 47-21-PLAN.md — lens task after a stale sweep, plain thread refusals (CR-01, IN-03, R09) (gap wave 1)
- [x] 47-22-PLAN.md — human rulings on R-11 and the two unregistered security flags (gap wave 1)

**Gap wave 2** *(blocked on gap wave 1 completion)*
- [x] 47-28-PLAN.md — vetted pi-subagents source forms; empty Antigravity role folder removed on retire (WR-05, IN-02) (gap wave 2)
- [x] 47-29-PLAN.md — base consultant synthesis claim waits for the lens tasks (R10) (gap wave 2)

**Gap wave 3** *(blocked on gap wave 2 completion)*
- [x] 47-23-PLAN.md — `Needs-human:` stop in every decision-writing role; repository documents are evidence; Workflow 19 panel text (R02, R08, WR-02, IN-04) (gap wave 3)
- [x] 47-24-PLAN.md — risk pin refused by install and state-check from one module (R07) (gap wave 3)

**Gap wave 4** *(blocked on gap wave 3 completion)*
- [x] 47-25-PLAN.md — Antigravity CLI live rerun by a named human, and its result in the registry and docs (GAP-47-16-AG) (gap wave 4)
- [x] 47-26-PLAN.md — red-team reruns M2c, A3 incidental, M7b, CR-01 and A1b on the fixed tree (gap wave 4)

**Gap wave 5** *(blocked on gap wave 4 completion)*
- [x] 47-27-PLAN.md — IN-05 ruling and Antigravity scope decision (if the rerun failed); review dispositions; gate sweep and full-suite comparison (gap wave 5)

**Gap round 2, wave 1** (planned 2026-12-06)
- [x] 47-30-PLAN.md — catalog spawn sentence derived from `subagents.verifiedLive`; docs/usage.md start row qualified; LIVE-5 guard (WR-08)
- [x] 47-31-PLAN.md — synthesis gate keyed on the `consult: synthesis` mark; fail-closed scan scoped and truthful (WR-06, WR-07)
- [x] 47-32-PLAN.md — Antigravity sub-agent command approval documented (Ctrl+K, Alt+J, sub-agent panel); Workflow 17 step 4 approval sentence (GAP-47-16-AG part a)

**Gap round 2, wave 2** *(blocked on wave 1 completion)*
- [x] 47-34-PLAN.md — the `consult: synthesis` mark in Workflow 19 Panel step 13 and Workflow 17 step 1, pinned; WR-06 and WR-07 recorded fixed (split from 47-31)

**Gap round 2, wave 3** *(blocked on wave 2 completion)*
- [x] 47-33-PLAN.md — Antigravity CLI third live run by a named human, with the approval step, and its result in the registry and docs (GAP-47-16-AG part b)

**Notes**: Scope widened by the human on 2026-12-02 (47-CONTEXT.md D-20 to D-27): native sub-agents on every host, requirements HOST-01 to HOST-06 added 2026-12-03. Plan-time decisions D-28 to D-33 (2026-12-03): lens answers in the local threads tier, a prose human stop, a separate `subagents` registry field, one phase in two waves meeting in one registration task, nine role headings, no effort off Claude Code. The last kit change: its byte budget depends on what Phases 44 and 45 spent (the role corpus is near 61 KB against a 64,000 B warning). Registering a 20th role and a new workflow moves many pins (role and workflow counts, ceilings, model tiers, generated adapters, hook manifest, catalog, install census tests); plan one task that regenerates everything. S-08: no always-on skeptic lens. Out of scope: multi-round debate, a judge that picks a winner, one role per domain. Research flag: CON-08 reverses the research default of one consultant adapter, so how lenses reach different model tiers (role schema tier values in `scripts/canonical-frontmatter.ts` are `UNKNOWN - verify`), and panel isolation (one context folder per lens, then one synthesis task). Budget one adversarial red-team round on the new advisory output. Domain packs stay in backlog 999.13. Names settled in Phase 44 (S-06, 44-CONTEXT.md), to build here: the dial is `consult.mode` with values `single` and `panel`, lean `single` and enterprise `panel`, an object so `consult.lenses` can join; with no config a consult runs only on request (D-03); a role asks with an `observation` whose body opens with `Consult:` (D-05).

### Phase 47.1: Configurable fast flow to local main (INSERTED)

**Goal:** A human can choose, when a project starts and at any time after, a fast flow in which agents merge straight to the local `main` branch with no requirement that `main` is protected on the git host; the choice is a `factory.config.json` setting, bootstrap/map asks it, and production deploy confirmation is unchanged
**Requirements**: DLV-01, DLV-02, DLV-03, DLV-04, DLV-05, DLV-06, DLV-07, DLV-08, DLV-09, DLV-10, DLV-11
**Depends on:** Phase 46 (the installer and its Claude Code `permissions.ask` merge rules)
**Plans:** 33/33 plans complete (1 more gap-closure plan planned 2026-12-14 from 47.1-UAT.md test 19 and the ruling "fix" made by Claude under the maintainer's delegation, no name typed: G-47.1-19; 1 more gap-closure plan planned 2026-12-13 from 47.1-UAT.md test 18 and the ruling "18 fix all, Olger": G-47.1-18; 1 more gap-closure plan planned 2026-12-13 from 47.1-UAT.md test 17 and the ruling "17 fix all, IN-19 by header note, Olger": G-47.1-17; 1 more gap-closure plan planned 2026-12-12 from 47.1-UAT.md test 16 and the ruling "For rulings - use suggested fixes": G-47.1-16; 1 more gap-closure plan planned 2026-12-12 from 47.1-UAT.md test 15 and the ruling "15 fix all, WR-16 option a, Olger": G-47.1-15; 1 more gap-closure plan planned 2026-12-12 from 47.1-UAT.md test 14 and the ruling "14 fix all, Olger": G-47.1-14; 1 more gap-closure plan planned 2026-12-11 from 47.1-UAT.md test 12 and the ruling "12 fix all": G-47.1-12; 1 more gap-closure plan planned 2026-12-11 from 47.1-UAT.md test 11 and the ruling "yes plan fix for test 11": G-47.1-11; 2 more gap-closure plans planned 2026-12-11 from 47.1-UAT.md and the rulings "6 fix, 7 fix, Olger": G-47.1-6, G-47.1-7, G-47.1-8; 3 gap-closure plans planned 2026-12-09 from 47.1-UAT.md: G-47.1-1, G-47.1-3, G-47.1-4; 3 gap-closure plans planned 2026-12-09 from the 47.1-13 red-team ruling: R-02, R-03, R-04, R-06, R-07, R-10, R-11, R-12, R-13, R-15, R-17, R-18; 4 more planned 2026-12-09 from 47.1-VERIFICATION.md and 47.1-REVIEW.md: CR-01, CR-02, WR-01 to WR-06, IN-01; 47.1-20 was split out of 47.1-17 at plan check to keep each plan in budget)

Plans:
**Wave 1**
- [x] 47.1-01-PLAN.md — the `delivery` grammar in `install/delivery.ts`, the validator arm and the config reference (DLV-01)
- [x] 47.1-02-PLAN.md — the D-15 Safety text in the 27 generated adapters and the seven skills, twins and catalog (DLV-10)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 47.1-03-PLAN.md — the installer's ask rules follow `delivery.merger` and `delivery.push_main` (DLV-07)
- [x] 47.1-04-PLAN.md — Workflow 05: agent code review, manual review stop, and the landing (DLV-04, DLV-05, DLV-06)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 47.1-05-PLAN.md — retire `checkpoints.open_pr`: named refusal, three floors, registry remap, narrowed merge floor (DLV-02, DLV-03)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 47.1-06-PLAN.md — installer retired-key report; install guide, packaging doc and examples corrected (DLV-02, DLV-10)
- [x] 47.1-07-PLAN.md — two protected sets in the commit convention, Workflow 04, DoD, board, every Commit line (DLV-03, DLV-10, DLV-02)

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 47.1-08-PLAN.md — Workflows 00, 01 and 17: ask once, change only with a named human, tell existing installs once (DLV-08)

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 47.1-09-PLAN.md — a ticket's stricter `## Delivery` route, refused when looser (DLV-09)

**Wave 7** *(blocked on Wave 6 completion)*
- [x] 47.1-10-PLAN.md — roles: landing pointers on the Ready for UAT exits, the narrowed limits (DLV-05, DLV-08, DLV-10)

**Wave 8** *(blocked on Wave 7 completion)*
- [x] 47.1-11-PLAN.md — AGENTS.md, READMEs, plugin description, CLAUDE.md and PROJECT.md with their registry rows (DLV-10)

**Wave 9** *(blocked on Wave 8 completion)*
- [x] 47.1-12-PLAN.md — the user guides with their registry rows, and the shipped-text guard (DLV-10)

**Wave 10** *(blocked on Wave 9 completion)*
- [x] 47.1-13-PLAN.md — one red-team round on the five D-18 targets, ruled by a named human (DLV-11)

**Cross-cutting constraints:** <!-- gsd:generated -->
- No stop bullet changes: Workflow 05 keeps seven `## Stop conditions` bullets and `WORKFLOW_STOP_BULLET_COUNT` stays 69

**Gap closure** *(from the 47.1-13-RED-TEAM.md ruling, 2026-12-09)*

**Gap wave 1**
- [x] 47.1-14-PLAN.md — Workflow 04 opens the PR against `delivery.target`; Workflow 05 step 8 checks the base, the reviewer, the Security/NFR risk acceptance, the review after a rebase, the push and the advisory gate (R-03, R-04, R-06, R-10, R-11, R-12, R-13; DLV-04, DLV-05, DLV-06) (gap wave 1)
- [x] 47.1-15-PLAN.md — the `protected_branch_merge` roster row, §(c) and the audit model name both agent landings and the lowering limit; advisory on `gate_enforcement` (R-02, R-07, R-13 sibling; DLV-03, DLV-10) (gap wave 1)

**Gap wave 2** *(blocked on gap wave 1 completion)*
- [x] 47.1-16-PLAN.md — the last shipped merge claims in the Consultant, Workflows 05 and 06, the runbook and the own board, with guard literals (R-15, R-17, R-18; DLV-10) (gap wave 2)

**Gap closure** *(from 47.1-VERIFICATION.md and 47.1-REVIEW.md, 2026-12-09)*

**Gap wave 3**
- [x] 47.1-17-PLAN.md — Workflow 05 step 8 names the gate's records (the gated ticket's file only) and lands the tip that adds only them; the landing records reach `target` with the merge; the PR head check (CR-01, WR-01, WR-03; DLV-05, DLV-06) (gap wave 3)
- [x] 47.1-18-PLAN.md — near-miss `## Delivery` headings and `.lock` parts in `target` refused, with a bounded git-agreement test (WR-05, WR-06; DLV-09, DLV-01) (gap wave 3)

**Gap wave 4** *(blocked on gap wave 3 completion)*
- [x] 47.1-20-PLAN.md — Workflow 05 step 8: the missing-check result and its stop bullet (`WORKFLOW_STOP_BULLET_COUNT` 69), the Security/NFR rerun after a rebase, the push of `target` over a moved or refusing remote, the head-not-T stop (WR-01, WR-02, WR-04; DLV-05, DLV-06) (gap wave 4)

**Gap wave 5** *(blocked on gap wave 4 completion)*
- [x] 47.1-19-PLAN.md — Workflow 04 applies the ticket's `## Delivery` and pushes the branch before the PR; role, board contract and Workflow 00 follow; the nine review findings read fixed; a human dry landing recorded as a follow-up (CR-02, WR-01, WR-05, IN-01; DLV-09, DLV-06, DLV-08) (gap wave 5)

**Gap closure** *(from 47.1-UAT.md and its maintainer rulings, 2026-12-09)*

**Gap wave 6**
- [x] 47.1-21-PLAN.md — Workflow 05: on a host the gate's `READY_FOR_HUMAN_REVIEW` result meets the green-verdict check (ruling 3a); steps 7 and 8 read `delivery` and the ticket's `## Delivery` on `target` and the branch, stricter wins, and a branch that loosens either against the merge base is a missing check (ruling "4 fix") (G-47.1-3, G-47.1-4, G-47.1-1; WR-02, CR-01; DLV-05, DLV-06, DLV-09, DLV-08) (gap wave 6)
- [x] 47.1-23-PLAN.md — seed an empty `.grugops/test-skips.md` the installed skip-integrity checker accepts, never overwritten; census and scan pins moved by failing runs; install guide and greenfield example name it (ruling "registry yes") (G-47.1-1; DLV-05, DLV-04) (gap wave 6)

**Gap wave 7** *(blocked on gap wave 6 completion)*
- [x] 47.1-22-PLAN.md — Workflow 04 step 5, the Software Engineer, the board contract, Workflow 00 step 12 and the config reference follow the two-copy read; round-2 CR-01 and WR-02 read fixed; the probe re-check recorded (G-47.1-4; CR-01; DLV-09, DLV-08, DLV-06) (gap wave 7)

**Gap closure** *(from 47.1-UAT.md tests 6 to 8 and the rulings "6 fix, 7 fix, Olger", 2026-12-11)*

**Gap wave 8**
- [x] 47.1-24-PLAN.md — Workflow 05: the host gate `observation` names the commit it ran against and step 8 accepts it only for S; the test-integrity step reads `target`'s skip registry and step 8 refuses a branch that changes it; review checklist item; round-3 CR-01 and WR-02 read fixed (G-47.1-7, G-47.1-6; round-3 WR-02, CR-01; DLV-05, DLV-06, DLV-04) (gap wave 8)

**Gap wave 9** *(blocked on gap wave 8 completion)*
- [x] 47.1-25-PLAN.md — the landing records close the landing subtask before the commit that becomes T, so `target` holds no claim after an agent landing; Workflow 17 step 7, its Done condition and Workflow 16 step 5 name the exception; composition test over squash, merge and ff (G-47.1-8; DLV-05, DLV-06) (gap wave 9)

**Gap closure** *(from 47.1-UAT.md test 11 and the ruling "yes plan fix for test 11", 2026-12-11)*

**Gap wave 10** *(blocked on gap wave 9 completion)*
- [x] 47.1-26-PLAN.md — Workflow 05 step 8, `flow: pr` with `merger: agent`: after pushing T, wait up to 10 minutes for the host's required checks on T (`gh pr checks <n> --required --watch --fail-fast`) before the head read and the merge; a failed, unreadable or timed-out wait is `AWAITING_HUMAN_MERGE`, never retried; the host-refusal stop bullet names it (G-47.1-11; DLV-06) (gap wave 10)

**Gap closure** *(from 47.1-UAT.md test 12 and the ruling "12 fix all", 2026-12-11)*

**Gap wave 11** *(blocked on gap wave 10 completion)*
- [x] 47.1-27-PLAN.md — Workflow 05 step 8, the required-check wait: read `headRefOid` as T before the wait and again after it; a no-checks line gets one pause the host allows inside the 10-minute limit, and with no such pause the first line counts as the second; the host-refusal stop bullet names exactly the wait outcomes step 8 stops on; exit `0` stated as what gh saw on T; round-5 WR-09 to WR-11 and IN-03 read fixed; UAT test 13 points at the new re-check (G-47.1-12; DLV-06) (gap wave 11)

**Gap closure** *(from 47.1-UAT.md test 14 and the ruling "14 fix all, Olger", 2026-12-12)*

**Gap wave 12** *(blocked on gap wave 11 completion)*
- [x] 47.1-28-PLAN.md — Workflow 05 step 8, `flow: pr` with `merger: agent`: after the merge command read the pull request's state and report `LANDED` only on `MERGED`, else turn off any auto-merge with `gh pr merge <n> --disable-auto` and end `AWAITING_HUMAN_MERGE` (merge-queue gh behavior `UNKNOWN - verify`); the first head read gets one bounded retry inside the 10-minute limit; the no-pause route is the host's refusal, the stop bullet names it and the result carries a `wait:` line; the 47.1-27.md no-pause row superseded; two stale 47.1-26 case names renamed; round-6 CR-03, WR-12, WR-13 and IN-05 read fixed; UAT test 13 points at the new re-check (G-47.1-14; DLV-06) (gap wave 12)

**Gap closure** *(from 47.1-UAT.md test 15 and the ruling "15 fix all, WR-16 option a, Olger", 2026-12-12)*

**Gap wave 13** *(blocked on gap wave 12 completion)*
- [x] 47.1-29-PLAN.md — Workflow 05 step 8, `flow: pr` with `merger: agent`: after the merge command read `gh pr view <n> --json state,headRefOid` and report `LANDED` only when the state is `MERGED` and the head is T, even after a refusal (option a); a `MERGED` state with another head is `AWAITING_HUMAN_MERGE`; the human is told a still-open pull request may merge through a queue (`UNKNOWN - verify`) and a failed `--disable-auto` may leave auto-merge on; the stop bullet lets the first head read retry and names the head check and the refusal case; the no-pause route ties to the pause after the no-checks line; every pause recorded; the checks run gets what is left of the 10 minutes; a third stale 47.1-26 case name renamed; round-7 WR-14 to WR-16 and IN-06 to IN-08 read fixed; UAT test 13 points at the new re-check (G-47.1-15; DLV-06) (gap wave 13)

**Gap closure** *(from 47.1-UAT.md test 16 and the ruling "For rulings - use suggested fixes", 2026-12-12)*

**Gap wave 14** *(blocked on gap wave 13 completion)*
- [x] 47.1-30-PLAN.md — Workflow 05 step 8, `flow: pr` with `merger: agent`, each round-8 finding fixed by the review's suggested fix: the `wait:` line names each pause that came up, `head` or `checks` (WR-17); a `MERGED` state with another head ends `AWAITING_HUMAN_MERGE` and the human is told to check whether T reached `target` (IN-09); `LANDED` when, and only when, the state is `MERGED` and the head is T (IN-10); the head-read stop points to the `wait:` line (IN-11); 47.1-29.md counts three line-91 rows (IN-12); every current step 8 and stop-bullet sentence pinned once in file-level test constants with one `agentMerge()` and one `refusedBullet()` (IN-13); stop list unchanged; round-8 findings read fixed; UAT test 13 points at the new re-check (G-47.1-16; DLV-06) (gap wave 14)

**Gap closure** *(from 47.1-UAT.md test 17 and the ruling "17 fix all, IN-19 by header note, Olger", 2026-12-13)*

**Gap wave 15** *(blocked on gap wave 14 completion)*
- [x] 47.1-31-PLAN.md — Workflow 05 step 8, `flow: pr` with `merger: agent`, each round-9 finding fixed by the review's suggested fix: the merge-refusal rules pinned by a frozen test list not built from the kit-text constants, and the first-head-read stop by a frozen literal (WR-18); after a refusal the state read gives the result (IN-14); the no-checks output is named a line where it first appears (IN-15); after a merge at another head, once T reached `target` the human records the landing and `Done` no longer waits (IN-16); 47.1-28.md notes the row plan 30 superseded (IN-17); the constants' header says what it pins (IN-18) and that the per-plan cases repeat the equality cases (IN-19, option b); stop list unchanged; round-9 findings read fixed; UAT test 13 points at the new re-check (G-47.1-17; DLV-06) (gap wave 15)

**Gap closure** *(from 47.1-UAT.md test 18 and the ruling "18 fix all, Olger", 2026-12-13)*

**Gap wave 16** *(blocked on gap wave 15 completion)*
- [x] 47.1-32-PLAN.md — Workflow 05 step 8, `flow: pr` with `merger: agent`, each round-10 finding fixed by the review's suggested fix: after a refused merge the Orchestrator tells the human that the host refused and what it printed (IN-20); the no-checks output is named by how its line starts (IN-21); after a merge at another head the Orchestrator records a T that reached `target` in a `decision` note stamped `human:<name>`, and when it did not, a human opens a new pull request from the working branch (IN-22); frozen merge rules and stop list unchanged; round-10 findings read fixed; UAT test 13 points at the new re-check (G-47.1-18; DLV-06) (gap wave 16)

**Gap closure** *(from 47.1-UAT.md test 19 and the ruling "fix" made by Claude under the maintainer's delegation, 2026-12-14; no name typed, so not an acceptance)*

**Gap wave 17** *(blocked on gap wave 16 completion)*
- [x] 47.1-33-PLAN.md — Workflow 05, `flow: pr` with `merger: agent`, each round-11 finding fixed by the review's suggested fix: the frozen host-refusal stop bullet names the second no-checks line by how it starts, as step 8 does, with a companion row naming `## Stop conditions` and the delegated ruling (IN-24); after a merge at another head the human checks whether `target` holds every change of T, and the `decision` note names T and the merged head (IN-23); frozen merge rules and the other stop-bullet sentences unchanged; round-11 findings read fixed in a hand-archived Round 11 ledger section; UAT test 13 points at the new re-check (G-47.1-19; DLV-06) (gap wave 17)

**Notes**: Promoted from backlog 999.15 (2026-11-28, human). Found by the human while testing grugops 3.0, which refused the fast flow on local `main`. It conflicts with the hard Safety constraint (agents never merge a protected branch; the git host is the hard floor; the installer writes Claude Code `permissions.ask` rules for merges), so discuss-phase must record a human decision that narrows or supersedes that rule, for example: the rule binds only the branches the human declared protected.

### Phase 48: Feature docs and the 3.1.0 release

**Goal**: A reader can learn the new features from the public docs, and a user can install the released `3.1.0` with the documented command
**Depends on**: Phases 44, 45, 46, 47 and 47.1
**Requirements**: DOC-02, DOC-03
**Success Criteria** (what must be TRUE):
  1. The public docs explain how to declare an upstream source, how a build request goes from raised to answered by a new pin, and how to ask the consultant, single or panel, and each new public claim carries a claim anchor held by the claim registry (DOC-02)
  2. `agent-factory/VERSION`, `.claude-plugin/plugin.json`, `package.json` and the README install line read `3.1.0`, the version agreement gate passes, and CHANGELOG has a `[3.1.0]` entry (DOC-03)
  3. The packed-tarball install test passes on the `3.1.0` tarball, which carries every file Phases 44–47 added, and after a named human tags `v3.1.0` and approves the staged publish, `npx grugops@3.1.0 --claude` installs from the registry (DOC-03)

**Plans**: 13/13 plans complete

Plans:
**Wave 1**
- [x] 48-01-PLAN.md — docs/upstream-sources.md: declare a source, the pin check, reads at the pin, build requests, the human pin move, guarantees and limits, with claim anchors (DOC-02)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 48-02-PLAN.md — docs/consultant.md: single and panel consults, lenses, the human route, host status from the registry, guarantees and limits, with claim anchors (DOC-02)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 48-03-PLAN.md — link lines on README.md, docs/README.md, usage.md, how-it-works.md, concepts.md and the kit README; the 3.0.x upgrade line; red-team R-14 and R-16; the install guide's Antigravity sentence (DOC-02)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 48-04-PLAN.md — folded Phase 46 findings WR-20, IN-45, IN-43, IN-42 and IN-40: the docs pin rule, the SemVer version shape and the version-agreement header (DOC-03)

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 48-05-PLAN.md — folded Phase 46 findings WR-21, IN-46, IN-47 and IN-44, and the Node 26 census classification (DOC-03)

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 48-06-PLAN.md — the 3.1.0 CHANGELOG entry under [Unreleased], the SemVer-exception versions note, and the install guide's SemVer sentence (DOC-03)

**Wave 7** *(blocked on Wave 6 completion)*
- [x] 48-07-PLAN.md — bump to 3.1.0-rc.3, pre-tag verification (clean-clone suite, gates, packed tarball), the maintainer pushes main (DOC-03)

**Wave 8** *(blocked on Wave 7 completion)*
- [x] 48-08-PLAN.md — CI readiness, the maintainer pushes v3.1.0-rc.3, the release run read and recorded (DOC-03)

**Wave 9** *(blocked on Wave 8 completion)*
- [x] 48-09-PLAN.md — the maintainer approves rc.3; registry checks and the scratch install from the registry; the rc.3 record and verdict (DOC-03)

**Wave 10** *(blocked on Wave 9 completion and an rc.3 PASS verdict)*
- [x] 48-10-PLAN.md — bump to 3.1.0 and cut CHANGELOG [3.1.0]; only release text changed since the rc tag; the maintainer pushes main (DOC-03)

**Wave 11** *(blocked on Wave 10 completion)*
- [x] 48-11-PLAN.md — CI readiness, the maintainer pushes v3.1.0, the release run read and recorded under latest (DOC-03)

**Wave 12** *(blocked on Wave 11 completion)*
- [x] 48-12-PLAN.md — the maintainer approves 3.1.0 and reports provenance; registry checks and the scratch install; the 3.1.0 record (DOC-03)

**Wave 13** *(blocked on Wave 12 completion)*
- [x] 48-13-PLAN.md — the maintainer's CLAUDE.md choice (WR-09), the folded todo and ledger closed by hand, STATE.md, and the v3.1 milestone-close hand-off (DOC-02, DOC-03)

**Notes**: Standard pattern (docs plus the claim-anchor mechanics from v3.0); no research phase needed. Tagging, pushing and approving the publish are human steps. Plans run one wave at a time: the pages share the registry and the docs-gate pins, the machine runs one vitest process at a time, and each release step waits on a human.

## Progress

**Execution order:** numeric, 44 → 48. Allowed overlap: 46 with 44 and 45 (its name-claim plan first).

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 44. Upstream source declaration and pin check | v3.1 | 14/14 | Complete    | 2026-11-25 |
| 45. Traceability, build requests and architecture as input | v3.1 | 16/16 | Complete    | 2026-11-27 |
| 46. One-command install and install --migrate docs | v3.1 | 26/26 | Complete    | 2026-12-02 |
| 47. Universal consultant | v3.1 | 34/34 | Complete    | 2026-12-07 |
| 47.1. Configurable fast flow to local main | v3.1 | 33/33 | Complete    | 2026-12-14 |
| 48. Feature docs and the 3.1.0 release | v3.1 | 13/13 | Complete    | 2026-12-15 |

## Backlog

### Phase 999.1: Installer adversarial e2e lane — turn the per-plan red-team into a bounded, repeatable test flow (BACKLOG)

**Goal:** [Captured for future planning] Replace the ad-hoc, open-ended red-team agent that phase 33.1 ran after every gap plan with a bounded, deterministic end-to-end test lane for `install.js` / `uninstall.js`. The lane drives the committed `.js` in throwaway git repos and kit homes, and runs on a fixed, enumerated scenario corpus with a severity/likelihood bar. Without that bar, every reproduced edge case became new in-scope work and phase 33.1 stalled. See `999.1-installer-adversarial-e2e-lane/999.1-IDEA.md`.
**Requirements:** TBD
**Plans:** 0 plans

Plans:

- [ ] TBD (promote with /gsd-review-backlog when ready)

### Phase 999.2: Bound the readModelsConfig read (DC-3 residual from Phase 34, D-18) (BACKLOG)

**Goal:** [Captured for future planning] `readModelsConfig` in `scripts/model-tiers.ts` reads the `models` configuration with `existsSync` followed by `readFileSync` on a user-controlled path, so a FIFO at `.grugops/factory.config.json` hangs the adapter generator (defect class DC-3, 33.1-GAP-PLANNING-BRIEF.md). Phase 34 did not fix it, by decision D-18, and disclosed it in 34-VALIDATION.md "Residuals". A fix must not create a second implementation of `install/user-file.ts` `readUserFile`, the one bounded reader of a user path. It would either share that reader across the installer/scripts boundary or move the bound to a place both can reach, and it needs a DC-3 class test (FIFO and directory at the path, run finishes within a timeout).
**Requirements:** TBD
**Plans:** 0 plans

Plans:

- [ ] TBD (promote with /gsd-review-backlog when ready)

### Phase 999.3: Document `fable` as a model alias (BACKLOG)

**Goal:** [Captured for future planning] 34-RESEARCH.md Q6 found that Claude Code's sub-agents page lists `fable` as a model alias, but `MODEL_ALIASES` in `scripts/model-tiers.ts` does not include it. Phase 34 left `MODEL_ALIASES` unchanged. The A1 marker that held the alias set may now be citable. Re-fetch the primary source, cite it, and decide whether `fable` joins the closed vocabulary, together with the docs and tests that derive from it.
**Requirements:** TBD
**Plans:** 0 plans

Plans:

- [ ] TBD (promote with /gsd-review-backlog when ready)

### Phase 999.4: Kit discovery on non-Claude hosts after a scripted install (BACKLOG — absorbed into Phase 34.1, 2026-10-10)

**Goal:** [Captured for future planning; re-scoped 2026-10-10 by plan 34-30] The design question (34-RESEARCH.md Q7: how a host with no Claude Code adapter finds the shared kit after a scripted install) is answered by 34-CONTEXT.md D-26, the marker route, built in plans 34-27 to 34-29: `AGENTS.md` and the installer-written pointers carry `KIT_ROUTE`, which names the `kitRoot` field of `.grugops/install.json`, and `install.js --check` prints one `reach` line per host. What remains is a live run on each non-Claude host after a scripted install, each `UNKNOWN - verify` until run: Pi (the 34-UAT.md test 2 re-run), Copilot, Codex, OpenCode and Gemini. The Pi prompt template stays a pointer with no resolver slot (D-26).
**Requirements:** TBD
**Plans:** 0 plans

Plans:

- [ ] TBD (promote with /gsd-review-backlog when ready)

### Phase 999.5: Follow-up — Phase 34 deferred UAT follow-up: Test 3 (BACKLOG)

**Goal:** Resolve the UAT checkpoint deferred during Phase 34 verification
**Source phase:** 34
**Deferred at:** 2026-10-10 during /gsd-verify-work 34 session completion
**Follow-ups:**
- [ ] Test 3: skip, windows is not in current support, I have windows machine, but will test on it after completing all phases and new upcoming phases as well (which i have not yet described and planned) (deferred 2026-10-10)

### Phase 999.6: Follow-up — Phase 34.1 deferred UAT follow-up: Test 14 (BACKLOG)

**Goal:** Resolve the UAT checkpoint deferred during Phase 34.1 verification
**Source phase:** 34.1
**Deferred at:** 2026-10-14 during /gsd-verify-work 34.1 session completion
**Follow-ups:**
- [ ] Test 14: DI-11 fix option (a): apply the claims-nothing rule to every arm of removeAskRules (report left/skipped, return gone), so a partial uninstall over a claims-nothing ask-rules entry counts no verify and prints no no-op --<agent> finishing command; also stops a FULL run exiting 3 over it (deferred 2026-10-14)

### Phase 999.7: Follow-up — Phase 34.1 deferred UAT follow-up: Test 15 (BACKLOG)

**Goal:** Resolve the UAT checkpoint deferred during Phase 34.1 verification
**Source phase:** 34.1
**Deferred at:** 2026-10-14 during /gsd-verify-work 34.1 session completion
**Follow-ups:**
- [ ] Test 15: WR-40: reword install-marker.ts:454 'it does not read as a grugops install marker' for a field defect of install's own marker to name the field, and widen the NOT_INSTALLS / MATRIX_NOT_INSTALLS censuses to the class; bundle with the D-41 wording backlog item (DI-15/DI-22) (deferred 2026-10-14)

### Phase 999.8: Follow-up — Phase 34.1 deferred UAT follow-up: Test 11 (BACKLOG)

**Goal:** Resolve the UAT checkpoint deferred during Phase 34.1 verification
**Source phase:** 34.1
**Deferred at:** 2026-10-14 during /gsd-verify-work 34.1 session completion
**Follow-ups:**
- [ ] Test 11: D-41 backlog item (DI-15/DI-22) plus UAT note: root README.md quick start (line 18) and install/README.md examples (e.g. line 59) show a bare 'node install/install.js' that only works from the checkout; show the installer by absolute path (or path from the target repo) with --target and an agent flag, and update the main README install section (deferred 2026-10-14)

### Phase 999.9: Follow-up — Phase 34.1 deferred UAT follow-up: Test 16 (BACKLOG)

**Goal:** Resolve the UAT checkpoint deferred during Phase 34.1 verification
**Source phase:** 34.1
**Deferred at:** 2026-10-14 during /gsd-verify-work 34.1 session completion
**Follow-ups:**
- [ ] Test 16: DI-23 and DI-24 wording (bundle with WR-40): over a foreign read, three uninstall lines still call the file 'the install marker'; a directory or FIFO at the marker path gets a verify calling it 'the one record install keeps' (deferred 2026-10-14)

### Phase 999.10: Follow-up — Phase 34.1 residuals accepted at close (D-48) (BACKLOG)

**Goal:** [Captured for future planning] Resolve the review findings and deferred items phase 34.1 accepted open at close (D-47, D-48). Sources: `34.1-per-agent-installer/34.1-REVIEW-DISPOSITION.md`, `34.1-REVIEW.md`, `deferred-items.md`, `34.1-VERIFICATION.md` (truth 12 override).
**Source phase:** 34.1
**Deferred at:** 2026-10-17 at phase close (D-48)
**Follow-ups:**
- [ ] WR-44: at a terminal over an unreadable marker, Enter on the detection-only agent list makes detected agents "named by the user", and the refusal prints them as "the same agents again"; the verifier's suggested fix is to refuse before drawing the list when INSTALL_REFUSAL is set, with one terminal row (bundle with IN-45)
- [ ] IN-45: at a terminal the agent list is asked before the refusal, and over a foreign read the answer is thrown away
- [ ] IN-43: the per-site arms kept "for a marker that changes during the run" have no run that exercises them
- [ ] IN-44: the refusal's decision and its malformed-ledger wording have more than one authority
- [ ] IN-46: an `unbound` marker of this directory (no `target`, or no ledger) is still replaced, and its earlier records are dropped (class boundary for the human)
- [ ] IN-47: a message-references test title still pins the retired `SELECTION` argument
- [ ] IN-48: over a blocked marker with nothing detected, the flag-less command the refusal prints leads to a third step, an exit 1
- [ ] IN-49: a refused `--migrate` run prints the install run header above the migrate banner
- [ ] DI-26: with `.grugops` a regular file or a link to nothing, the uninstaller's closing still calls `.grugops/` seeded state
- [ ] DI-27: install over an unreadable kit-home record copies the kit and leaves that run's backup unrecorded

### Phase 999.11: Test suite layers, speed and value (BACKLOG)

**Goal:** [Captured for future planning] Make the vitest suite stop gating progress. Today a full run is 31 min, with 8395 tests over 114 files, run one file at a time. Split the suite into separately runnable unit, integration and e2e layers, consolidate duplicate tests, audit whether each guardrail and gate family still gives grugops value, and set the executor testing approach. That approach: run the related subset while coding, then each layer in turn (unit, then integration, then e2e), with e2e run once at the end. Planned as a `/gsd-quick` (human, 2026-10-18). See `999.11-test-suite-layers-and-speed/999.11-IDEA.md`.
**Source phase:** quick 261018-hs8
**Deferred at:** 2026-10-18 during /gsd-quick 261018-hs8
**Follow-ups:**
- [ ] Speed: parallelize files outside a sequential tree-mutating project; share scratch installs; move 10 s+ corpus sweeps out of the default lane
- [ ] Find duplicate or overlapping tests and consolidate them
- [ ] Value audit of each guard or gate family against the grugops failure it prevents; record each retirement as a decision
- [ ] Three layers (unit, integration, e2e), each with its own npm script; e2e only once after the other layers pass; plain `npm test` never starts the live lane
- [ ] Executor testing approach: related subset while coding, then unit, then integration, then e2e; write it into the executor brief or a project skill
- [ ] Fix or quarantine the flaky `scripts/board-watch-live.test.ts`, and clear the 20-21 stale base failures

### Phase 999.12: Follow-up — Phase 37 deferred UAT follow-up: Test 1 (BACKLOG)

**Goal:** Resolve the UAT checkpoint deferred during Phase 37 verification
**Source phase:** 37
**Deferred at:** 2026-10-26 during /gsd-verify-work 37 session completion
**Follow-ups:**
- [ ] Test 1: Unblock CI so a push reaches state-check.js . and the validator: re-point the 19 archive-path tests to .planning/milestones/v2.1-phases/; re-base or retire the GAP-D1 flip manifest (check-flip-manifest.ts:66 plus 6 stale derivations); human review of the 31 FROZEN diff-disposition clauses, then a recorded decision on the 690 others (write rows, move base 4d2b8f0, or retire the gate). (deferred 2026-10-24)
  - Note (2026-11-19): phase 43.1 closed the first two clauses under decision 43.1 D-01. Plan 43.1-01 re-pointed the archive-path tests (D0-D4; commits `cba0b729`, `76cb009a`) and retired the flip manifest gate from CI (D6; commit `ce0025fa`). The diff-disposition clause stays open.

### Phase 999.13: Consultant and business-domain packs (BACKLOG)

**Goal:** [Captured for future planning] Let a team add advisory consultant roles for its business domain: business-type domain experts, and non-software roles such as a game studio's game designer, artist and sound artist. Consultants support the BA/PM and answer business questions. They are advisory only: no code, no claims, no gates. A pack is a folder of role and checklist markdown, admitted by the existing role guards (`admitRole`, byte ceilings) and ratified by typed name. Milestone-sized; shape after v3.0. See `999.13-consultant-and-business-domain-packs/999.13-IDEA.md`.
**Source phase:** 42
**Deferred at:** 2026-11-16 during /gsd-execute-phase 42 (human)
**Promoted in part (2026-11-24):** the consultant core moved into milestone v3.1 (Phase 47, CON-01..08). Ratified domain packs and dynamic consultants stay here as backlog (REQUIREMENTS.md CON-F1).
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd-review-backlog when ready)

### Phase 999.14: Upstream design sources, build requests and a universal consultant (BACKLOG — promoted into v3.1, 2026-11-24)

**Goal:** [Captured for future planning] Let a grugops repository build from an approved design package that another system produced (first case: a separate game-studio repository of Claude Code agents). Roles read the package in place, pinned by commit, and BA/PM traces tickets to its IDs. A question the package does not answer, or a change to what the product is, goes back upstream as a build request that a human carries; grugops never decides it. One parameterized consultant role (topic and lens) answers from the declared sources first, and otherwise only questions outside the upstream owner's scope, as `claim` notes; panel mode reports where the lenses disagree. Refines 999.13 and leaves its packs part there. Additive, so a MINOR release (`3.1.0`). See `999.14-upstream-design-sources-and-universal-consultant/999.14-IDEA.md`.
**Deferred at:** 2026-11-24 (human, design discussion after the v3.0.0 release)
**Promoted (2026-11-24):** into milestone v3.1: upstream sources and the trace ref grammar in Phase 44, traceability, build requests and architecture as input in Phase 45, the universal consultant in Phase 47, and the public docs in Phase 48. The packs part stays in 999.13.
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd-review-backlog when ready)

### Phase 999.16: Follow-up — Phase 47.1 review rows deferred at close (BACKLOG)

**Goal:** [Captured for future planning] Resolve the 15 code-review rows phase 47.1 left open at close, and its one deferred UAT follow-up (test 20). They come from review rounds 2 to 5; later rounds did not raise them again. Source: `47.1-configurable-fast-flow-to-local-main/47.1-REVIEW-DISPOSITION.md` (rounds 2 to 5), with the finding text in `47.1-REVIEW.md` at the review commits named there.
**Source phase:** 47.1
**Deferred at:** 2026-12-14 at phase close, by Claude under the maintainer's delegation ("i'm delegating every decision to you and try to close 47.1", no typed name): routing, not an acceptance
**Follow-ups:**
- [ ] Round 2 WR-01 (first): Workflow 04 step 5 takes the push remote from `target`'s upstream; when `target` tracks no remote, the default `flow: pr` opens no pull request and ends `AWAITING_HUMAN_MERGE` (still true at d0f61645)
- [ ] Round 2 WR-03: the placeholder lookbehind in `CTX_TOKEN` hides a real redirect written without a space, and its comment says this cannot happen
- [ ] Round 2 WR-04: `ticketDeliveryFindings` misses a setext `Delivery` heading, so a loosening line under it passes silently
- [ ] Round 2 IN-01: Workflow 05's `## Commit` tells the agent to switch to a branch it then forbids
- [ ] Round 2 IN-02: the landed commit on `target` is no longer recorded in the trace
- [ ] Round 3 WR-01: under `flow: pr`, step 7 reads `target`'s copy from a local branch that nothing fetches
- [ ] Round 3 WR-03: `git diff B T -- <ticket>` does not show which section a removed line belonged to
- [ ] Round 3 WR-04: Workflow 00 step 12 tells the human when a looser setting takes effect, but not that the human must land it
- [ ] Round 3 WR-05: step 8 does not say what a missing copy at B means, and step 7's "a file `target` lacks" rule does not cover it
- [ ] Round 3 IN-01: the seed says "the gate passes" when it means the test-integrity step passes
- [ ] Round 4 WR-06: step 8 records no observation for a conflict, a head that is not T, or a host refusal, though the 47.1-25 disposition says a failed landing records one
- [ ] Round 4 WR-07: S is never defined, and step 3 commits the rendered trace during the gate, so "the commit the gate ran against" can name a commit other than S
- [ ] Round 4 WR-08: a skip row counts only once it is on `target`, but nothing tells the human who owns the registry
- [ ] Round 4 IN-02: step 8 does not say what happens when `claim.js done` refuses inside the landing records
- [ ] Round 5 IN-04: "never start the wait again" has no scope, so a later landing can read it as forbidding its own wait
- [ ] UAT test 20 (deferred 2026-12-14): the test-13 landing reported `wait: head paused 30 s; checks no pause` though no no-checks line printed; step 8 says the `wait:` line names each pause that came up, so a role can add an entry for a pause that never came up (informational; the merge and its timing were right)
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd-review-backlog when ready)
