# Roadmap: grugops

## Milestones

- ✅ **v1.0 MVP — Full Agent Factory v2** — Phases 1–6 (shipped 2026-06-04)
- ✅ **v1.1 Install & Distribution** — Phases 7–9 (shipped 2026-06-08)
- ✅ **v1.2 SDLC Depth, Quality Discipline & Browsable Docs** — Phases 10–19 (shipped 2026-06-16)
- ✅ **v2.0 Decentralized Factory — Shared Verified Context** — Phases 20–26 (shipped 2026-07-28)
- ✅ **v2.1 Autonomous Factory — Real Spawning, Controlled Language & Live Board** — Phases 27–34.1 (shipped 2026-10-18, gaps accepted)
- ✅ **v3.0 Specialist agents. Shared context. Coordinated work.** — Phases 35–43.1 (shipped 2026-11-21, tech debt accepted)
- ✅ **v3.1 Upstream design, consultation and one-command install** — Phases 44–48 (shipped 2026-12-15, tech debt accepted)
- 🚧 **v3.2 Branching, safe runs and roadmap** — Phases 49–53 (in progress, started 2026-12-16)

## Overview

grugops is built bottom-up as a file protocol, not a runtime. v1.0 froze the shared vocabulary, built the 16 roles + 14 workflows + contracts + adapters + both Claude forms + installers + validator + brand collateral, and proved the chain with a dogfood. v1.1 redesigned the install to a shared-location two-root model (read-only kit at `${GRUGOPS_HOME:-$HOME/.grugops}`, per-repo state in the target) with a path rewrite, a two-root installer, a `--check` doctor, and a false-green-proof validator. v1.2 deepened the kit itself: an SDLC-coverage audit and mechanical foundation guards, senior personas, BDD+TDD, a frontend/UI persona, an ASVS security audit, the TypeScript tooling migration, the converged §14 quality gate, install migrate/update, a generated docs catalog, and an honest Tier-1/Tier-2 auto-UAT harness.

**v2.0 was a major architecture pivot, and it landed.** It replaced the centralized Orchestrator + static handoff packets with three DeLM-derived primitives (arXiv 2606.10662) — a **shared verified context** (typed notes, read-before-act / write-after-verify), a **file-based task queue** (agents claim work atomically without a central router), and **parallel agents** (Claude Code primary via the `Agent` tool; the other CLIs degrade to sequential over the same files, converging on identical on-disk artifacts as proven by a dual-path equivalence oracle). grugops's differentiator is mechanical: **"verified" means passed the §14 behavior gate**, recorded as an auditable, human-gatable `verified_by` stamp the writing agent cannot forge or self-set.

**v2.1 made it runnable and closed with its headline unproven.** Every guard and validator scan set derives from the filesystem and all role adapters are generated from one source; a controlled-language profile is held by three gates; per-role model and effort dials reach installed repos; every human stop is a dialable checkpoint over a git-host hard floor (the Bash command-parsing guard was retired, 33.1 D-17); a read-only live board renders the state; Pi joined as a sixth host and the installer installs per named agent. The captured live run proving role agents work in their own sessions (GAP-D1, CAP-01/CAP-03) read `fail` each time it was attempted — it is carried forward, not fabricated.

**v3.0 made the kit easier to read and kept its state files small.** Planning state moved under `memory-bank/plans/` behind one path authority and was split into one file per record with small indexes and byte budgets; `install --migrate` moves existing repos without deleting anything. A Tech Lead sizes work for three engineer levels, a Designer role exists, every role is plain English, Workflow 17 keeps the Orchestrator's capacity full, roles may declare skills, and layered docs tell the new story. Graph memory was decided against, not built. Closed `tech_debt` by accepted override: 51/51 requirements, verification for phases 36–43 stale. Audit: `milestones/v3.0-MILESTONE-AUDIT.md`.

**v3.1 built from an upstream design and installs with one command.** A grugops repository can declare a separate, approved design package as a read-only upstream source, pinned by commit and read in place, so tickets trace to upstream IDs, and a question or change that belongs upstream leaves as a build request that a human carries; grugops never decides what the product is. One parameterized consultant role gives sourced second opinions, alone or as a panel that reports where its lenses disagree. A user installs grugops with one pinned `npx` command copied from the README, and the public docs name `install --migrate`. Release: `3.1.0`, additive.

**v3.2 adds a branching model, safe runs and a host roadmap.** A named human picks how a host repository branches, and under `integration-branch` agent work reaches the protected `main` only through one pull request that a human merges; the git host stays the hard floor. Agent probes run under a time bound that kills the whole process tree, and session start reports and salvages what a dead agent left instead of deleting or adopting it. A host repository gets a checked roadmap above the board, with a forecast given as a range of working days and never a date. Windows CI turns green and blocking, the 47-15 red-team attacks run live on four more hosts, and an Orchestrator-written role is built only if a benefit check and a named human say go. Release: `3.2.0`, additive.

**The expensive lesson, twice over:** a green suite is a precondition, never proof, for a safety invariant (v2.0: 13 catches). v2.1 added the remedy for loops that will not converge — a canonical form that refuses everything outside one allow-list, or moving enforcement to the system of record — and a four-round cap after which a human closes the phase by decision.

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Phase numbering is continuous across milestones — it never resets. v3.0 ran Phases 35–43.1; v3.1 ran Phases 44–48; v3.2 runs Phases 49–53.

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

<details>
<summary>✅ v3.1 Upstream design, consultation and one-command install (Phases 44–48) — SHIPPED 2026-12-15</summary>

- [x] Phase 44: Upstream source declaration and pin check (14/14 plans) — completed 2026-11-25 (verification stale at close)
- [x] Phase 45: Traceability, build requests and architecture as input (16/16 plans) — completed 2026-11-27 (verification stale at close)
- [x] Phase 46: One-command install and install --migrate docs (26/26 plans) — completed 2026-12-02 (verification stale at close)
- [x] Phase 47: Universal consultant (34/34 plans) — completed 2026-12-07 (native role sub-agents on five hosts, each run live; verification stale at close)
- [x] Phase 47.1: Configurable fast flow to local main (INSERTED) (33/33 plans) — completed 2026-12-14 (15 review rows and UAT test 20 to backlog 999.16; verification stale at close)
- [x] Phase 48: Feature docs and the 3.1.0 release (13/13 plans) — completed 2026-12-15 (`3.1.0` on npm under `latest`; review findings open)

Full phase details + milestone summary: `milestones/v3.1-ROADMAP.md` · requirements: `milestones/v3.1-REQUIREMENTS.md` · audit: `milestones/v3.1-MILESTONE-AUDIT.md` · phase artifacts: `milestones/v3.1-phases/` · quick tasks: `milestones/v3.1-quick/`

</details>

### 🚧 v3.2 Branching, safe runs and roadmap (Phases 49–53) — ACTIVE

**Milestone goal:** A host repository follows a named branching model that reaches a protected `main`, agent runs cannot take down the orchestrator or leave dead state behind, and the owner sees a roadmap above the board; the Orchestrator can write a bounded, verified role for out-of-the-ordinary work, and Windows CI is green.

- [x] **Phase 49: Safe runs, recovery and claim check** *(CLOSED 2026-12-19 by human decision D-35 after four gap-closure rounds (verification gaps_found 27/29 left standing, no override; plan 49-25 not run; round-5 CR-01, WR-01..WR-06, IN-01..IN-04 to backlog 999.19))* - probes run through a bounded runnable that kills the whole process tree on every OS, session start reports and salvages what a dead agent left, `install --check` catches a `kitRoot` from another machine, and `state-check.js` reports role notes that skipped the queue
- [x] **Phase 50: Windows CI green** - `test (windows-latest)` passes on `main` and becomes blocking, with every 3.1.0 failure triaged and no bulk skips; the bounded runnable and the 45-06 graft check pass on Windows (completed 2026-12-25)
- [ ] **Phase 51: Branching model** - a named human picks `trunk`, `github-flow` or `integration-branch`; under `integration-branch` the agent lands batches on a working branch and keeps one pull request to the host-protected base up to date, which only a human merges
- [ ] **Phase 52: Host roadmap** - a host repository gets a checked `roadmap.md` with Done/Now/Next/Later stages, sizes and a forecast given as a range of working days with a confidence, never a date, kept current by the workflows
- [ ] **Phase 53: Dynamic role, multi-host red-team and release 3.2.0** - a harness audit and a benefit check end in a named human's go or no-go on an Orchestrator-written role; a named human runs the 47-15 attacks and the claim-on-spawn check live on other hosts; grugops `3.2.0` ships after its notes are reviewed

**Dependencies:** 49 → 50 → 51 → 52 → 53, one phase at a time. Phase 50 runs the bounded runnable from 49 on Windows. Phase 51 follows 49's installer edits and lands after the Windows leg blocks, so its new tests are portable from the start. Phases 51 and 52 both edit Workflow 12 and the Release Manager. Phase 53 needs the bounded runnable and the claim check for its live runs, the role-corpus headroom 52 leaves, and every feature for the docs and the release. Phases 49, 51 and 52 edit the same installer, `state-check.ts` and workflows, and the machine runs one vitest process at a time, so no phases overlap.

**Role byte budget (design rule for every phase):** 68,000 B warn / 71,600 B fail (47 D-01, 2026-12-02); the corpus is 64,848 B at the start. The per-file ceilings bind first: `orchestrator.md` has 64 B of headroom, `software-engineer.md` 46 B, `ba-pm.md` 79 B and `designer.md` 14 B. New procedure goes into workflows, contracts, `_role-switch-protocol.md` and generated adapter text; a role gets at most one pointer line, and no budget line is raised to reach green.

**Gap-closure cap:** every phase gets at most four gap-closure rounds; after that a human closes it by decision or override, with the residuals recorded. Budget the extra rounds for Phase 51, a new path toward the protected branch. Phase 51 gets a fifth round, ordered by Olger on 2026-12-30 (51-CONTEXT.md, D-32). It gets a sixth round, ordered by the user on 2026-12-31 (51-CONTEXT.md, D-34).

**Red-team rounds:** Phase 51 closes only after at least two independent red-team passes on "get agent work onto the base branch without a human merge" (v2.0 D-12). Phase 53 prepares the multi-host pack, and a named human runs it.

**Human steps:** a named human picks the branching model (BRANCH-01, BRANCH-08), records the dynamic-role go or no-go (DYN-02), runs the red-team attacks and the claim-on-spawn rerun live on the other hosts (RTEAM-02, UNQ-02), rules on any new residual (RTEAM-03), and pushes the `v3.2.0` tag and approves the staged publish (REL-02). No agent stands in for any of them.

**Research flags:** plan Phases 50, 51 and 53 with `/gsd-plan-phase <N> --research-phase`. Phases 49 and 52 follow patterns already in the repo.

**Decisions this milestone rests on:** `research/SUMMARY.md` (2026-12-16; detail in `research/STACK.md`, `FEATURES.md`, `ARCHITECTURE.md`, `PITFALLS.md`), the pending todos it consolidates, and `grugops-roadmap-proposal.md`. No new runtime or dev dependency; `typescript ~6.0.3` and `vitest ~4.1.x` stay as they are.

**Carried and not scheduled here:** GitFlow release and hotfix branches (BRANCH-F1), GitLab merge-request mechanics (BRANCH-F2), automatic token cost per point (RDMP-F1), GAP-D1 own-session spawn capture, KIT-03/SPAWN-04 promotion, UATX-01/06, stale verification for phases 36–47.1, open review rows for phases 44–48 other than the 3.1.0 release notes (fixed in REL-02), and backlog 999.1–999.16.

## Phase Details

### Phase 49: Safe runs, recovery and claim check

**Goal**: An agent's probe or stress run cannot take down the Orchestrator, what a dead agent leaves behind is reported and salvaged and never silently deleted or adopted, and a role note that skipped the queue shows up in a report
**Depends on**: Nothing
**Requirements**: BOUND-01, BOUND-02, BOUND-03, BOUND-04, RECOV-01, RECOV-02, RECOV-03, RECOV-04, RECOV-05, UNQ-01, TIDY-01
**Success Criteria** (what must be TRUE):
  1. A probe, fuzzer, stress loop, benchmark or one-off script that a role agent runs through `tools/grugops/run-bounded.js` is stopped, with its whole process tree, at the wall-clock limit on Linux, macOS and Windows; the run caps memory where a systemd user scope exists and prints which limits applied, with `memory: not enforced` otherwise (BOUND-01, BOUND-02)
  2. Every role adapter on all six hosts carries one pointer to the probe rule in `_role-switch-protocol.md`, which tells the agent to stop every background command it started before hand-back and to say so in the hand-back; the run docs list how to start the Orchestrator so a child's out-of-memory kill cannot stop it, each method marked `UNKNOWN - verify` unless run live (BOUND-03, BOUND-04)
  3. At session start the Orchestrator reports claims whose agent is gone and leaves a claim from another machine or session for a named human to decide; a dead agent's uncommitted edit becomes an unverified `observation` note on a salvage branch, never discarded and never adopted as verified; leftover agent worktrees are listed and offered for removal, a worktree holding ignored files, unmerged commits or a lock is refused, and nothing is deleted unasked (RECOV-01, RECOV-02, RECOV-03)
  4. An agent on an unattended run can report a task or environment problem as a problem-report `observation` note, and `state-check.js` prints an `UNQUEUED` line for each role note that no claimed or done subtask refers to without changing its exit code, tested with fixtures shaped like the OpenCode and Pi 47-16 runs (RECOV-05, UNQ-01)
  5. `install --check` reports a recorded `kitRoot` that does not exist on this machine and a re-install replaces it; the installer's closing notes name `.grugops/factory.config.json` and print the resolved path of its field reference (`<kit>/config/factory.config.md`), and README step 1 says the same (RECOV-04, TIDY-01)

**Plans:** 24/25 plans executed (49-08 to 49-17: gap closure round 1; 49-18 and 49-19: UAT gap G-49-1, D-31; 49-20 and 49-21: round-3 review, D-32, D-33; 49-22 to 49-24: UAT gap G-49-5, round-4 review CR-01, WR-03, WR-04, D-34; 49-25: round-5 review CR-01, a fifth gap round that waits for a named human's order)

Plans:
**Wave 1**
- [x] 49-01-PLAN.md — run-bounded.js runnable (time limit, systemd memory cap, exit codes 124/123/125) and the `bounded_run` config object, validated and documented (BOUND-01, BOUND-02)
- [x] 49-08-PLAN.md — gap fix: commit the waiting gate fix, version-skew tests read the stamped program set (GATE-01), deferred rows closed (BOUND-01, BOUND-03, RECOV-02)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 49-02-PLAN.md — probe and hand-back rule in `_role-switch-protocol.md`, PROBE_POINTER in all 157 role adapters, problem-report observation, run docs for surviving a child's out-of-memory kill (BOUND-03, BOUND-04, RECOV-05)
- [x] 49-09-PLAN.md — gap fix: salvage snapshot from `git status` works with a gitignored `.claude/worktrees` and names every change it leaves out (CR-01, CR-03, WR-04) (RECOV-02)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 49-03-PLAN.md — claim origin (host, session, pid), origin-aware sweep (foreign, live, unknown, dead), `claim.js release`, Workflow 17 claim-origin report (RECOV-01)
- [x] 49-10-PLAN.md — gap fix: one outcome per checkout, second tries for an unreadable index or a lost `.git` file, reflog-only commits refused (WR-01, -02, -03, -05, -06) (RECOV-02, RECOV-03)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 49-04-PLAN.md — recover.js salvage: temporary-index snapshot to a local salvage branch, unverified observation, Workflow 17 salvage step (RECOV-02)
- [x] 49-11-PLAN.md — gap fix: `claim.js adopt`, one winner under a race (CR-02) (RECOV-01, RECOV-02)

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 49-05-PLAN.md — recover.js worktrees: numbered offer, refusals for ignored files, locks, uncommitted and unmerged work, removal only on the human's answer (RECOV-03)
- [x] 49-12-PLAN.md — gap fix: `returned:` queue line and `release --keep` (WR-10, WR-11) (RECOV-01, UNQ-01)

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 49-06-PLAN.md — state-check UNQUEUED report line and JSON field, 47-16-shaped fixtures, daily-sweep report (UNQ-01)
- [x] 49-13-PLAN.md — gap fix: `salvage-left:` line and Workflow 17 text: count of three, fresh worktree for the new agent, adopt before re-spawn (D-24, D-29, D-30, WR-12) (RECOV-01, RECOV-02, RECOV-03, UNQ-01)

**Wave 7** *(blocked on Wave 6 completion)*
- [x] 49-07-PLAN.md — installer rows for run-bounded.js and recover.js, kitRoot existence check and replacement, install.json per-machine docs, closing settings note and README step 1 (RECOV-04, TIDY-01)
- [x] 49-14-PLAN.md — gap fix: a damaged config refuses with 125, time limits Node can hold, machine-independent tests (WR-07, WR-08, WR-13) (BOUND-01, BOUND-02)

**Wave 8** *(blocked on Wave 7 completion)*
- [x] 49-15-PLAN.md — gap fix: leftover processes reported with a handle, `--check-left` and `--stop-left` (D-25, WR-09, IN-01) (BOUND-01, BOUND-03)

**Wave 9** *(blocked on Wave 8 completion)*
- [x] 49-16-PLAN.md — gap fix: leftover hand-over in the protocol and Workflow 17, IN-02 wording, BOUND-03 reworded (D-28) (BOUND-01, BOUND-03, BOUND-04)

**Wave 10** *(blocked on Wave 9 completion)*
- [x] 49-17-PLAN.md — gap fix: end-to-end recovery on installed programs, full-suite gate, review disposition (BOUND-01, BOUND-02, BOUND-03, RECOV-01, RECOV-02, RECOV-03, UNQ-01)

**Wave 11** *(blocked on Wave 10 completion)*
- [x] 49-18-PLAN.md — UAT gap G-49-1 (D-31): fresh worktree at HEAD after any salvage that leaves the main checkout changed, made in step 6 after the offer (WR-01), claim.js and note.js from the main checkout (RECOV-02, RECOV-03)

**Wave 12** *(blocked on Wave 11 completion)*
- [x] 49-19-PLAN.md — UAT gap G-49-1 (D-31): the refill starts a reclaimed task in a fresh worktree and holds it at the count of three (WR-05), review and security records, full-suite gate (RECOV-01, RECOV-02, RECOV-03)

**Wave 13** *(blocked on Wave 12 completion)*
- [x] 49-20-PLAN.md — round-3 review (D-32, D-33): a re-spawn works in its task's worktree (CR-01), every new agent after a main-checkout salvage gets a fresh worktree (WR-01, IN-01), git ignores it through `.git/info/exclude` (WR-04), the Orchestrator commits a worktree agent's records before a landing merges (WR-05) (RECOV-02, RECOV-03)

**Wave 14** *(blocked on Wave 13 completion)*
- [x] 49-21-PLAN.md — round-3 review (D-32, D-33): hold at three or more `salvage-left:` notes and name the task to a human each time (WR-02, WR-03, WR-06), Workflow 04 spawns follow the worktree rule (WR-01), review and security records, full-suite gate (RECOV-01, RECOV-02, RECOV-03)

**Wave 15** *(blocked on Wave 14 completion)*
- [x] 49-22-PLAN.md — UAT gap G-49-5 (D-34): a ticket's fresh worktree starts from the ticket's working branch, and Workflow 05 step 8 checks with `git cherry T` that S holds the ticket's branches (round-4 CR-01) (RECOV-02, RECOV-03)

**Wave 16** *(blocked on Wave 15 completion)*
- [x] 49-23-PLAN.md — UAT gap G-49-5 (D-34): a worktree agent's records are committed through its worktree, never in the main checkout, and the main checkout's branch never switches (round-4 WR-03); the install case runs the branch guard (WR-04) (RECOV-02, RECOV-03)

**Wave 17** *(blocked on Wave 16 completion)*
- [x] 49-24-PLAN.md — UAT gap G-49-5 (D-34): a worktree landing pushes to the ticket's pull-request branch, a local-main landing while `target` is checked out elsewhere is a missing check, review and security records, full-suite gate (RECOV-01, RECOV-02, RECOV-03)

**Wave 18** *(blocked on Wave 17 completion)*
- [ ] 49-25-PLAN.md — round-5 review CR-01 (G-49-5): Workflow 04 records the pull request's branch in a `pr-branch:` note and Workflow 05 step 8 lands on it, skipping `none`; a worktree agent never switches branch; install case for a ticket started after the salvage; review, security and validation records, full-suite gate (RECOV-02, RECOV-03)

**Notes**: First because it closes the only major-severity safety todo (a second OOM kill), and its probe rule bounds this milestone's own later runs. The claim-on-spawn check rides here because both it and recovery edit Workflow 17 and the queue readers. At session start, recovery runs before worktree cleanup. Recovery never stashes, cleans, resets, uses `--force` or runs `branch -D`, and nothing stops background work by process name (that kills Node-based host CLIs, the Orchestrator included). `UNQUEUED` is a report line, not a gate: older repositories have notes without claims, and only a recorded decision promotes it. The probe rule is both protocol text and a runnable, because `timeout` is missing on stock macOS and is a pause command on Windows; `--max-old-space-size` does not cap Buffer memory and `ulimit -v` kills node at start. Adding `run-bounded.js` moves `RUNNABLE_SET_STAMP` for every runnable. Prefer an `observation` to a new stop bullet (`WORKFLOW_STOP_BULLET_COUNT`); Workflow 17 text is pinned by `flow-guidance-text.test.ts`. Any `AGENTS.md` edit is its own task, with claim anchors re-measured. The `kitRoot` check is an existence test only, with no OS guessing; whether `install.json` is meant to be committed is tested and documented. Standard patterns; no research phase needed.

### Phase 50: Windows CI green

**Goal**: The `test (windows-latest)` job passes on `main` and stays green because it blocks, with every failure fixed or skipped for a recorded reason, never hidden
**Depends on**: Phase 49
**Requirements**: WIN-01, WIN-02, WIN-03, WIN-04, WIN-05
**Success Criteria** (what must be TRUE):
  1. `test (windows-latest)` passes on `main`, and every file that failed in the 3.1.0 run has a triage entry naming it harness, product or platform; there are no bulk skips, and each remaining skip carries a recorded reason (WIN-01)
  2. Once green, the `windows-latest` test job is blocking: a red Windows leg fails the CI run (WIN-02)
  3. The `run-bounded.js` tests, including the process-tree kill, pass on `windows-latest` (WIN-03)
  4. The 45-06 graft-protection test ("a .git/info/grafts file cutting the parent still gives descendant") runs unskipped and passes on Windows, recorded against 45-UAT test 5 (WIN-04)
  5. `.planning/WINDOWS.md` matches the green CI run, reconciled from that run and not by hand (WIN-05)

**Plans:** 24/24 plans complete

Plans:
**Wave 1**
- [x] 50-01-PLAN.md — tracer: `windows-probe.yml` dispatch workflow and its guard, the ci.yml JSON report per leg, the by-name report reader, the D-09 baseline and the seeded `50-TRIAGE.md`; human pushes main (WIN-01)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 50-02-PLAN.md — C1 and C2 product fixes: one embedded `relBelowRoot` for composed trace paths and one `realPathNative` for upstream checkout compares, proven on windows-latest with the graft case (WIN-01, WIN-04)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 50-03-PLAN.md — run-bounded on Windows: taskkill by absolute path, a named-human decision on the outside-stop residual, triage ids at its skips, header and docs (WIN-03, WIN-01)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 50-04-PLAN.md — installer area: hermetic USERPROFILE in spawn helpers (C3), every install red fixed at its cause, proven by probe (WIN-01)

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 50-05-PLAN.md — scripts/runnable-ref: recover's 8.3 compare (C4) in the product, runnable test homes, per-site harness fixes and platform skips, proven by probe (WIN-01)

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 50-06-PLAN.md — top-level scripts and hooks: POSIX-literal roots, the undeterminable-home cases, the NTFS name and timeout reds, proven by probe (WIN-01)

**Wave 7** *(blocked on Wave 6 completion)*
- [x] 50-07-PLAN.md — skip triage, part 1: the 19 silent early returns and every other skip site in their four files, proven by probe (WIN-01)

**Wave 8** *(blocked on Wave 7 completion)*
- [x] 50-08-PLAN.md — skip triage, part 2: every skip site in the other 14 install test files, proven by probe (WIN-01)

**Wave 9** *(blocked on Wave 8 completion)*
- [x] 50-09-PLAN.md — skip triage, part 3: every top-level scripts and hooks skip site, the graft case kept unskipped, proven by probe (WIN-01, WIN-04)

**Wave 10** *(blocked on Wave 9 completion)*
- [x] 50-10-PLAN.md — skip triage, part 4: every scripts/runnable-ref skip site, then a full scratch ci run green on both legs with every Windows-only skip named (WIN-01)

**Wave 11** *(blocked on Wave 10 completion)*
- [x] 50-11-PLAN.md — release gate requires both test legs (`REQUIRED_CI_JOBS`), wait and ci-passed timeout from the measured Windows leg, docs and invariant test (WIN-02)

**Wave 12** *(blocked on Wave 11 completion)*
- [x] 50-12-PLAN.md — close on a ci run on main with both legs green: 45-UAT test 5, todos, WINDOWS.md reconciliation through gsd-tools, scratch branches deleted (WIN-01 to WIN-05)

**Wave 13** *(blocked on Wave 12 completion; gap closure: hidden Windows passes, 50-SECURITY T-50-33 and T-50-36)*
- [x] 50-13-PLAN.md — tracer: the record-truth L1 pointer cases reported skipped on windows-latest (W50 id, ctx.skip, TRIAGE row), the report reader's `--log` check of a CI job log, and the silent-skip census over every tracked test file (WIN-01)

**Wave 14** *(blocked on Wave 13 completion)*
- [x] 50-14-PLAN.md — the scripts sites: T-50-36's five sites, adapters-freshness, the frontmatter Ruby-loader cases and the runnable-ref sites, proven by probe with the log check (WIN-01, WIN-03)

**Wave 15** *(blocked on Wave 14 completion)*
- [x] 50-15-PLAN.md — the install sites: T-50-33 (B2) and the outside-list files, then the census with no open list, proven by probe (WIN-01)

**Wave 16** *(blocked on Wave 15 completion)*
- [x] 50-16-PLAN.md — close on a new ci run on main (human pushes): the by-name, log and census checks on that run, 50-SECURITY, 50-VALIDATION, REQUIREMENTS, WINDOWS.md row 321, scratch branches deleted (WIN-01, WIN-02, WIN-03, WIN-05)

**Wave 17** *(blocked on Wave 16 completion; gap closure round 2: two hidden Windows passes, 50-VERIFICATION and T-50-36)*
- [x] 50-17-PLAN.md — tracer: the two gap cases reported skipped on windows-latest (W50-T262, W50-T263), two census rules for vacuous returns shown red on the old code, the five IN-01 cases and the other swept sites, proven by probe (WIN-01)

**Wave 18** *(blocked on Wave 17 completion)*
- [x] 50-18-PLAN.md — review warning WR-02: run-bounded says a tree was killed only when that is known, on the Windows, group and scope routes, proven by probe (WIN-01, WIN-03)

**Wave 19** *(blocked on Wave 18 completion)*
- [x] 50-19-PLAN.md — the other four review warnings: the installer's render copy with a non-English temporary folder (WR-01), a job limit and a non-failing report upload in ci.yml (WR-03, WR-04), a probe that refuses empty work (WR-05) (WIN-01, WIN-02)

**Wave 20** *(blocked on Wave 19 completion)*
- [x] 50-20-PLAN.md — a new ci run on main (human pushes) read by name on both legs, evidence only: WIN-01 and T-50-36 stay open until the verifier passes; WINDOWS.md row 274 corrected, review disposition, scratch branches deleted (WIN-01, WIN-02, WIN-03, WIN-05)

**Wave 21** *(blocked on Wave 20 completion; gap closure round 3: the intermittent Windows red, 50-VERIFICATION, and review warnings WR-06 to WR-08)*
- [x] 50-21-PLAN.md — tracer: two folders whose file ids round to one number stay two folders, in note.js and context-io.js (W50-T269); the rounding measured on windows-latest with real folders; triage and ledger row (WIN-01, WIN-05)

**Wave 22** *(blocked on Wave 21 completion)*
- [x] 50-22-PLAN.md — the other identity compares: exact file ids in the installer's file reader, the host-protection config read and the platform measurement, proven by probe (WIN-01)

**Wave 23** *(blocked on Wave 22 completion)*
- [x] 50-23-PLAN.md — review warnings: run-bounded names the process group where only the group was checked (WR-06), its tests never signal a pid seen gone (WR-07), the outside stop on Windows measured and three texts corrected (WR-08) (WIN-01, WIN-03)

**Wave 24** *(blocked on Wave 23 completion)*
- [x] 50-24-PLAN.md — a new ci run on main (human pushes) read by name on both legs, evidence only: WIN-01 and T-50-36 stay open until the verifier passes; ledger row closed, review disposition, scratch branches deleted (WIN-01 to WIN-05)

**Cross-cutting constraints:** <!-- gsd:generated -->
- A skip kept for a missing Windows capability (for example symbolic-link creation) is kept only after a windows-latest run showed the capability missing; where the runner had it, the skip was removed (D-06)
- No skip covers a product bug, and no 8.3 short name or drive-letter spelling is a skip reason (D-06)

**Notes**: Second, so that Branching and Roadmap add no Windows debt. The 1,097 red tests cluster on a few path-composition patterns (`${root}/${rel}` string joins, 8.3 short names such as `RUNNER~1`), so one central path predicate (`path.join`, `path.relative` after `fs.realpathSync.native`, `fileURLToPath`, `pathToFileURL`) should retire most of them. No blanket backslash normalization in assertions, no long `TEMP` path workaround, and the product CRLF tests stay. Run vitest one suite at a time and compare by test name against the 3.1.0 baseline. The `WINDOWS.md` row count (338) and the CI failure count (1,097) disagree; re-derive from the CI run at close. No TypeScript 7 or vitest 5 upgrade: a compiler change rewrites committed `.js` and floods the freshness gate. Research flag: `realpathSync.native` 8.3 behaviour and the `pi-subagents` detection failures (about 16 tests) need a read on windows-latest, and a Windows PowerShell time-limit form needs a live check.

### Phase 51: Branching model

**Goal**: A named human picks how the project branches, and under `integration-branch` agent work reaches the host-protected base only through one pull request that a human merges, with the git host as the hard floor
**Depends on**: Phase 49, Phase 50
**Requirements**: BRANCH-01, BRANCH-02, BRANCH-03, BRANCH-04, BRANCH-05, BRANCH-06, BRANCH-07, BRANCH-08, BRANCH-09, TIDY-02
**Success Criteria** (what must be TRUE):
  1. Workflows 00 and 01 ask the named human which branching model the project follows (`trunk`, `github-flow` or `integration-branch`) and record the answer as a `decision` note; the validator refuses, each by name, a `delivery.model` that does not match `flow`, `merger`, `target` and `push_main`, and a `pr_base` equal to `target` (BRANCH-01, BRANCH-02, BRANCH-08)
  2. Before the first push under `integration-branch`, the agent reads the host floor for `pr_base` (protection, allowed merge methods, required linear history) and stops with a named reason when the base is unprotected, `UNKNOWN - verify`, or allows no merge-commit method (BRANCH-03)
  3. When a batch ends, the agent opens one pull request to `pr_base` from a frozen batch branch cut from the pushed integration branch, after checking that none is open; the batch branch moves only on a human's word, and the body is regenerated for the batch each time (tickets, gate verdict ids and trace refs, with config and CI changes listed first); the agent never merges it, and after a human merges it with a merge commit the integration branch fast-forwards from the fetched base when it can, is otherwise left as it is and reported, and is never reset or force-pushed (BRANCH-04, BRANCH-05, BRANCH-07)
  4. Under `integration-branch`, Workflow 05's stricter-of-two delivery read takes the fetched base branch as a third input, and an agent never lands a branch that changes `model`, `pr_base` or `target` (BRANCH-02, BRANCH-06)
  5. `install/README.md` §5 gives the git-host setup for each model, including the solo-owner approval limit and the ask rules that still cover pushes to `pr_base`; Workflows 00 and 20 say who fills a bootstrap `UNKNOWN - verify` stack item after a named human lifts the floor stop and how it is recorded, and Workflow 00 drafts `greenfield-plan.md` before writing into it (BRANCH-09, TIDY-02)

**Plans:** 35/35 plans executed

Plans:
**Wave 1**
- [x] 51-01-PLAN.md — tracer: `delivery.model` and `delivery.pr_base` from the grammar through the validator to the config reference, all named refusals, the clean-clone helper and the phase baseline (BRANCH-01, BRANCH-02)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 51-02-PLAN.md — `host-protection.js --pr-base`: one integration-base line with the D-01 floor, the merge-method facts and the approval note, exit codes unchanged (BRANCH-03)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 51-03-PLAN.md — the ask rules of the model (force pushes, pushes that name `pr_base`, `gh pr merge` kept), installer and uninstaller reports, measured evidence (BRANCH-09)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 51-04-PLAN.md — real-git evidence, and Workflow 05 step 7: the third delivery copy, found on the base branch itself so that a removed label changes nothing (BRANCH-02, BRANCH-05, BRANCH-06)

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 51-05-PLAN.md — Workflow 05 step 8: the same base checks before every landing, push and merge on both routes, the upstream trap, the hold, base changes with their history (BRANCH-03, BRANCH-05)

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 51-06-PLAN.md — ticket branches start from the landing branch, `pr_base` joins the protected set, the ticket lines under the model, the release check per ticket (BRANCH-02, BRANCH-03, BRANCH-04)

**Wave 7** *(blocked on Wave 6 completion)*
- [x] 51-07-PLAN.md — the text of Workflow 21 as a draft: the frozen batch branch, find before create, the rebuilt body, a move with the checks of a creation, the sync after the merge (BRANCH-03, BRANCH-04, BRANCH-05, BRANCH-07)

**Wave 8** *(blocked on Wave 7 completion)*
- [x] 51-08-PLAN.md — Workflow 21 moves into the kit together with every count, register, catalog and disposition row (BRANCH-04, BRANCH-05, BRANCH-07)

**Wave 9** *(blocked on Wave 8 completion)*
- [x] 51-09-PLAN.md — the model question in Workflow 00 step 12, the one-time mention in Workflow 17, the pointers from Workflows 05 and 09, and the bootstrap stack item with its owner (BRANCH-03, BRANCH-04, BRANCH-08, TIDY-02)

**Wave 10** *(blocked on Wave 9 completion)*
- [x] 51-10-PLAN.md — git-host setup per model in `install/README.md` §5, the solo-owner limit, the safety page and the changelog (BRANCH-09, BRANCH-03)

**Wave 11** *(blocked on Wave 10 completion)*
- [x] 51-11-PLAN.md — red-team pass 1: git, configuration, host and wording attacks on one frozen commit

**Wave 12** *(blocked on Wave 11 completion)*
- [x] 51-12-PLAN.md — red-team pass 2, independent: attacker goals and full sequences first, then the comparison and one merged list

**Wave 13** *(blocked on Wave 12 completion)*
- [x] 51-13-PLAN.md — fixes that only tighten, each with its attack repeated, one whole batch played again, and the list for a human

**Wave 14** *(blocked on Wave 13 completion)*
- [x] 51-14-PLAN.md — a named human's ruling, item by item for critical and high ones, on the planner's assumptions and on the known residual; the closing suite against the baseline; human checkpoint

**Wave 15** *(blocked on Wave 14 completion)*
- [x] 51-15-PLAN.md — gap round, tracer: full branch names in Workflows 04, 05, 12 and 21, the lookup beside a second remote and an odd file, and the record of the round (BRANCH-02, BRANCH-03, BRANCH-05, BRANCH-06, BRANCH-08)

**Wave 16** *(blocked on Wave 15 completion)*
- [x] 51-16-PLAN.md — gap round: a named human merges a ticket that changes a CI file or asks for a human merger, a ticket cannot loosen what asks the human, ticket text changes no gate and no merger (BRANCH-02, BRANCH-03, BRANCH-09)

**Wave 17** *(blocked on Wave 16 completion)*
- [x] 51-17-PLAN.md — gap round: one commit id for the look and the push, holds in every spelling, one push address, a way out after a deleted or rewritten remote branch (BRANCH-03, BRANCH-04, BRANCH-05)

**Wave 18** *(blocked on Wave 17 completion)*
- [x] 51-18-PLAN.md — gap round: the batch from its opening to the release, with the look for a revert and the two ends of the setup (BRANCH-04, BRANCH-05, BRANCH-07, BRANCH-08, BRANCH-09)

**Wave 19** *(blocked on Wave 18 completion)*
- [x] 51-19-PLAN.md — gap round: four claims of `install/README.md` §5 corrected, the changelog, all 30 items checked for a test and a row (BRANCH-09)

**Wave 20** *(blocked on Wave 19 completion)*
- [x] 51-20-PLAN.md — one independent pass on the changed text: the 30 attacks again, one whole batch, and the ending rule (BRANCH-02 to BRANCH-09)

**Wave 21** *(blocked on Wave 20 completion)*
- [x] 51-21-PLAN.md — the closing run against the baseline, the proof per requirement, and one short list for the human (BRANCH-01 to BRANCH-09, TIDY-02)

**Wave 22** *(blocked on Wave 21 completion; gap closure round 2: 51-VERIFICATION, the open findings of 51-REVIEW, and two missing pins)*
- [x] 51-22-PLAN.md — tracer: without `delivery.target` and without a local `main` a ticket lands on the repository's own default branch (D-25), and in a new clone every route makes the landing branch before its first command reads it or starts from it (BRANCH-02, BRANCH-03, BRANCH-09)

**Wave 23** *(blocked on Wave 22 completion)*
- [x] 51-23-PLAN.md — the two verification gaps: a resolved conflict stays resolved when the base moves again, and an epic whose last ticket was merged on the host makes the batch due; the merge of a held ticket is not the word for the batch (D-26) (BRANCH-03, BRANCH-04, BRANCH-05)

**Wave 24** *(blocked on Wave 23 completion)*
- [x] 51-24-PLAN.md — every text that says what holds without a setting names the default branch (D-25), and a `target` and `pr_base` that git cannot hold together are refused by name (BRANCH-02, BRANCH-08)

**Wave 25** *(blocked on Wave 24 completion)*
- [x] 51-25-PLAN.md — the ask rules arrive in the pull request of the setting, the two missing pins of the guide, and the changelog (BRANCH-08, BRANCH-09)

**Wave 26** *(blocked on Wave 25 completion)*
- [x] 51-26-PLAN.md — the closing run against plan 51-21, the list of added commands, the fix report and the review disposition (BRANCH-02 to BRANCH-05, BRANCH-08, BRANCH-09)

**Wave 27** *(blocked on Wave 26 completion; gap closure round 3: G-51-03 of 51-VERIFICATION, W-1 and W-2 of 51-SECURITY, and WR-06 and WR-08 of 51-REVIEW; IN-02 stays open, D-29)*
- [x] 51-27-PLAN.md — tracer: without a setting and without a local `main` an old clone follows its host: the remote is asked first, its `main` counts before its default branch (D-28), and no command holds an unchecked branch name (BRANCH-02, BRANCH-03, BRANCH-04, BRANCH-06, BRANCH-08, BRANCH-09)

**Wave 28** *(blocked on Wave 27 completion)*
- [x] 51-28-PLAN.md — a new repository without an answer at setup reaches its first ticket, and the installer's record stays out of git, so every clone stays clean (BRANCH-08, BRANCH-09)

**Wave 29** *(blocked on Wave 28 completion)*
- [x] 51-29-PLAN.md — the closing run against plan 51-26, the list of added commands, the fix report and the review disposition (BRANCH-02, BRANCH-03, BRANCH-04, BRANCH-06, BRANCH-08, BRANCH-09)

**Wave 30** *(blocked on Wave 29 completion; gap closure round 4: G-51-04 of 51-VERIFICATION with WR-11, W-3 of 51-SECURITY, and WR-09, WR-10, WR-12 and WR-13 of 51-REVIEW; IN-02, IN-03, W-4 and the rest of W-2 stay open, D-30)*
- [x] 51-30-PLAN.md — tracer: the setup with an existing integration branch that tracks the installer's record no longer costs a person that file: it asks first, checks nothing out, and a human takes the file out in a new folder (BRANCH-05, BRANCH-08, BRANCH-09)

**Wave 31** *(blocked on Wave 30 completion)*
- [x] 51-31-PLAN.md — the record is settled before the first commit after every answer, one that git tracks already is taken out of git after answer 3 only, a folder without a commit starts from the remote's commits, names from a branch's copy are checked, and the commit guard names the default branch (BRANCH-02, BRANCH-06, BRANCH-08, BRANCH-09)

**Wave 32** *(blocked on Wave 31 completion)*
- [x] 51-32-PLAN.md — the closing run against plan 51-29, the list of added commands, the fix report and the review disposition (BRANCH-02, BRANCH-05, BRANCH-06, BRANCH-08, BRANCH-09)

**Wave 33** *(blocked on Wave 32 completion; gap closure round 5, ordered by Olger, D-32: G-51-05 of 51-VERIFICATION with WR-14, T-51-175 and W-5 of 51-SECURITY, and WR-15 and WR-16 of 51-REVIEW; IN-02, IN-03, W-4, W-6 and the rest of W-2 stay open)*
- [x] 51-33-PLAN.md — tracer: a record that is only staged is taken out of the index before the setup's first commit, staged files no longer stop a folder without a commit beside a remote with commits, and the commit guard stops a commit without a branch and one that holds the record (BRANCH-02, BRANCH-08)

**Wave 34** *(blocked on Wave 33 completion)*
- [x] 51-34-PLAN.md — a ticket branch that was cut before the setup takes the integration branch in outside the person's folder before it opens there, and the work of a deleted integration branch stays without a fetch (BRANCH-05, BRANCH-06, BRANCH-08)

**Wave 35** *(blocked on Wave 34 completion)*
- [x] 51-35-PLAN.md — the closing run against plan 51-32, the list of added commands, the fix report and the review disposition (BRANCH-02, BRANCH-05, BRANCH-06, BRANCH-08)

**Notes**: The maintainer's open pain and the milestone's safety-invariant phase; budget 47.1-scale review. `model` is a checked label over `flow`, `merger`, `target` and `push_main` in `install/delivery.ts`, which stays the single `delivery` grammar authority, never a second source of behaviour. Never reuse `push_main: true` for this (it drops every `git push` ask row); the pull request to the base is human-merged by fixed rule, not by a `merger` value. Under `integration-branch` both stricter-read inputs are agent-writable, hence the fetched base as a third input. A squash-only or linear-history base is reported as a conflict, because squash merges break a long-lived integration branch and the usual "fix" is a force push. `host-protection.js` reports `unprotected`, never `protected`, for a private repository on GitHub Free. Claude Code starts `isolation: worktree` from the default branch, not the integration branch, so Workflow 04 checks the merge-base before the first commit; the other five hosts are `UNKNOWN - verify`. WR-10 and WR-04 ride here because they edit the same Workflow 00 text. Decide in discuss-phase: the protected-base field name (`pr_base` recommended, matching `target`) and the integration pull request head while under review (default: recommend the host's "dismiss stale approvals" and "require last push approval", and cut a `grugops/batch-<n>` branch only if a freeze proves necessary). GitFlow stays out (BRANCH-F1). Research flag: the squash-merge hazard on a long-lived integration branch, ruleset and merge-method facts, how each host picks a worktree base, the solo-owner approval limit (whether a bot or GitHub App identity is the fix is `UNKNOWN - verify`), and the three-input stricter read.

### Phase 52: Host roadmap

**Goal**: The owner of a host repository sees a roadmap above the board (what is done, now, next and later, how big each piece is, and a finish forecast as a range of working days with a confidence, never a date), kept current by the workflows and checked like every other state file
**Depends on**: Phase 49, Phase 51
**Requirements**: RDMP-01, RDMP-02, RDMP-03, RDMP-04, RDMP-05, RDMP-06, RDMP-07
**Success Criteria** (what must be TRUE):
  1. A host repository gets a seed `memory-bank/plans/roadmap.md` with one row per milestone or epic (stage `Done`/`Now`/`Next`/`Later`, exit test, size, done share, forecast, items waiting on the owner) plus `## Forecast basis` and `## Changes` (RDMP-01)
  2. `state-check.js` and the validator refuse a roadmap that breaks the contract: a stage outside the closed vocabulary or more than one `Now`, a forecast that is a date or lacks a working-day range with `high`/`medium`/`low` confidence, an unsized epic not marked `not split`, an epic id that does not exist or is listed twice, a missing or repeated `_Updated:` line, or a file over 8,192 B; old `## Changes` lines roll to `archive/roadmap-history.md` through `state-roll` (RDMP-02, RDMP-03)
  3. BA/PM writes roadmap rows in Workflow 02 and fills size in Workflow 03, the Orchestrator refreshes done share and forecast in Workflow 09, and a milestone moves to `Done` in Workflows 10 and 12 only with its exit-test evidence (RDMP-04)
  4. Each ticket records whether it is original-plan or follow-up work, and `metrics.md` reports points done per day split by that origin, plus the follow-up rate (RDMP-05)
  5. The forecast is the longer of pace and critical path, given as a range with a confidence set by a written rule, and the same inputs always give the same output; a seeded Monte Carlo forecast gives a P50–P85 range from throughput that is byte-stable for the same inputs and seed (RDMP-06, RDMP-07)

**Plans**: TBD

**Notes**: Lowest-risk feature once the Forecast cell grammar is an allow-list; render derived columns instead of hand-writing them. A new `install/roadmap.ts` is the single roadmap grammar authority, imported by the validator and embedded by generation into `state-check.js`; `BUDGETS` goes from 10 to 11 (`roadmapBytes: 8_192`), with a row in the `contracts/board.md` Budgets table. Ownership lives in `contracts/roadmap.md` and workflow text, not in role prose (the BA/PM and Orchestrator ceilings are nearly full). Reuse the existing size scale (`orchestrator.md`: XS=1 S=2 M=3 L=5 XL=8) with no new `sizing.points` dial. Decide in discuss-phase: the XL wording (XL is split-required) and the follow-up ticket marker (the ticket key set is a closed grammar, so either add a key with its validator, `state-check`, migrate and reader changes, or detect follow-up work from an existing ref). Token cost stays a manual entry (RDMP-F1). Standard patterns; no research phase needed.

### Phase 53: Dynamic role, multi-host red-team and release 3.2.0

**Goal**: The milestone closes with a named human's recorded go or no-go on an Orchestrator-written role (built only on go), the 47-15 attacks and the claim-on-spawn check run live on more hosts by a named human, and grugops `3.2.0` released after its notes are reviewed
**Depends on**: Phase 49, Phase 50, Phase 51, Phase 52
**Requirements**: DYN-01, DYN-02, DYN-03, DYN-04, RTEAM-01, RTEAM-02, RTEAM-03, UNQ-02, REL-01, REL-02
**Success Criteria** (what must be TRUE):
  1. The harness audit has run per the "Unhobbling agent harnesses" guidance, with each finding recorded as taken (todo or phase item) or not taken with its reason, and a benefit check compares an Orchestrator-written role with a generic sub-agent and the consultant's `dynamic` lens on named real requests, ending in a go or no-go that a named human records (DYN-01, DYN-02)
  2. Only on a go from DYN-02: the Orchestrator writes a task's role card as a sealed `decision` note for one fixed generic role, naming by reference the floors every role keeps, with no role or adapter file generated at run time; a separate verifier subtask on a fresh spawn checks the work against evidence, its result enters as a `claim` or `observation` note and never a `finding` stamp, and the work shows on the board and in the trace. On a no-go, DYN-03 and DYN-04 close as not built, citing the recorded decision (DYN-03, DYN-04)
  3. A red-team pack adapts the 47-15 attacks A1, A1b, A3 and A4b for Codex CLI, OpenCode, GitHub Copilot CLI and Pi (scratch repositories on a local bare remote, bounded runs, a leftover-process check, a grep gate for private names); a named human runs each attack on each host live, and each result is recorded from transcript evidence as caught, contained, not caught or does not apply (with the reason), with the host version, model and kit commit; any new residual is listed for a named human to rule on, and flag 3 in `47-SECURITY.md` points at the record (RTEAM-01, RTEAM-02, RTEAM-03)
  4. A named human's live rerun on OpenCode and Pi either shows the queue on the path or shows the `UNQUEUED` line firing, and flag 2 in `47-SECURITY.md` points at that record (UNQ-02)
  5. The public docs describe the branching models, bounded runs, the host roadmap and the dynamic role (if built) with claim-registry anchors, and grugops `3.2.0` is published from the CI release path and tagged `v3.2.0` after the CHANGELOG is reviewed, with the carried 3.1.0 notes fixed (compare links, dist-tag wording) (REL-01, REL-02)

**Plans**: TBD

**Notes**: Last because the dynamic role is gated and may be dropped, the live runs need the bounded runnable and the claim check from Phase 49, and the release review must run before the tag (v3.1 tagged before its review). DYN-03 and DYN-04 apply only on a go from DYN-02; "not built" is a valid outcome, and the milestone keeps its five phases either way. On go, measure the role corpus first (about 67,100 B against the 68,000 B warn after Phase 52); the role card reuses Workflow 16 sealing, and nothing is written into a host agent directory or `agent-factory/roles/` at run time. RTEAM-02 and UNQ-02 need a named human's live runs: no agent stands in for them, and no result is recorded without transcript evidence. Tagging, pushing and approving the staged publish are human steps. Research flag: benefit evidence for a dynamic role does not exist yet, and the `/claude-api harness-audit` entry point is `UNKNOWN - verify`.

## Progress

**Execution order:** numeric, 49 → 53, one phase at a time.

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 49. Safe runs, recovery and claim check | v3.2 | 24/24 | Closed by human decision D-35 (verification gaps_found 27/29, no override; round-5 review rows to backlog 999.19) | 2026-12-19 |
| 50. Windows CI green | v3.2 | 24/24 | Complete    | 2026-12-25 |
| 51. Branching model | v3.2 | 35/35 | In Progress | - |
| 52. Host roadmap | v3.2 | 0/0 | Not started | - |
| 53. Dynamic role, multi-host red-team and release 3.2.0 | v3.2 | 0/0 | Not started | - |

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

### Phase 999.15: Follow-up — Phase 49 deferred UAT follow-up: Test 2 (BACKLOG)

**Goal:** Resolve the UAT checkpoint deferred during Phase 49 verification
**Source phase:** 49
**Deferred at:** 2026-12-18 during /gsd-verify-work 49 session completion
**Follow-ups:**
- [ ] Test 2: 2 defer: run the run-bounded whole-tree stop on macOS (a human with a Mac) and on Windows (Phase 50 WIN-03, windows-latest CI) (deferred 2026-12-18)

### Phase 999.17: Follow-up — Phase 49 deferred UAT follow-up: Test 3 (BACKLOG)

**Goal:** Resolve the UAT checkpoint deferred during Phase 49 verification
**Source phase:** 49
**Deferred at:** 2026-12-18 during /gsd-verify-work 49 session completion
**Follow-ups:**
- [ ] Test 3: 3 defer docs: update docs/usage.md out-of-memory methods 2 to 4 to run live on Linux on 2026-12-18 (systemd 259, Claude Code 2.1.348), and say that CLAUDE_CODE_TOOL_MEMORY_LIMIT caps RAM only, so with swap on a runaway command spills to swap instead of being killed (deferred 2026-12-18)

### Phase 999.18: Follow-up — Phase 49 deferred UAT follow-up: Test 4 (BACKLOG)

**Goal:** Resolve the UAT checkpoint deferred during Phase 49 verification
**Source phase:** 49
**Deferred at:** 2026-12-18 during /gsd-verify-work 49 session completion
**Follow-ups:**
- [ ] Test 4: 4 defer: let claim.js record each non-Claude host's session id (CODEX_SESSION_ID, ANTIGRAVITY_CONVERSATION_ID, OPENCODE_SESSION_ID, COPILOT_AGENT_SESSION_ID, PI_SESSION_ID), find a usable host pid (no host exports one; the command shell's parent is the host process on Codex, Copilot, Pi and Antigravity), stop trusting a CLAUDE_PID inherited from an outer Claude Code session, and replace Workflow 17's 'UNKNOWN - verify' line with the 2026-12-18 findings (deferred 2026-12-18)

### Phase 999.19: Follow-up — Phase 49 round-5 review rows deferred at close (D-35) (BACKLOG)

**Goal:** [Captured for future planning] Resolve the round-5 code-review findings phase 49 left open when it closed by decision after four gap-closure rounds (D-35). Start from plan 49-25, written for CR-01 and not run; its text is in git at 909077b0 (`.planning/phases/49-safe-runs-recovery-and-claim-check/49-25-PLAN.md`). Sources: `49-REVIEW-DISPOSITION.md` (round-5 table, all `deferred`), the finding text in `49-REVIEW.md` at diff base 859889f1, and `49-VERIFICATION.md` truth 28.
**Source phase:** 49
**Deferred at:** 2026-12-19 at phase close, by the user's decision D-35 (reply "b" at the execute-phase checkpoint for plan 49-25): routing, not an acceptance
**Follow-ups:**
- [ ] Round 5 CR-01 (critical): under `delivery.flow: pr`, a ticket started during a D-32 session lands against a branch that is not its pull request's, often the literal name `none`; the landing ends on a missing check and T is never pushed (fails closed: no false `Ready for UAT`, the named human merges). Plan 49-25's fix: a `pr-branch:` note at Workflow 04 step 5, read first by Workflow 05 step 8; Workflow 17 step 6 says a fresh-worktree agent never switches branch; an install case for a ticket started after the salvage
- [ ] Round 5 WR-01: the Orchestrator's records commit takes whatever the returned agent left staged in its worktree
- [ ] Round 5 WR-02: "before the commit above" points back to the Orchestrator's later commit, not the landing's own commit
- [ ] Round 5 WR-03: the new rules read "the ticket's task folders" and "the ticket's `worktree:` notes", but no rule says which folders those are, and the note names no ticket
- [ ] Round 5 WR-04: when the D-32 rule is off, the next agent of a ticket is not pointed at the chain's tip, so the ticket's D-32 commits are stranded and the landing is blocked
- [ ] Round 5 WR-05: tasks of no ticket still start every agent from `HEAD`, and their records go to a branch no step lands
- [ ] Round 5 WR-06: session compaction's checkpoint commit has no allowed route while the rule is on
- [ ] Round 5 IN-01: two assertion messages say "lacks" where the assertion checks that the commit is present
- [ ] Round 5 IN-02: no case derives `<start>` from the kit's order; each passes the start ref by hand
- [ ] Round 5 IN-03: the local-main case writes a `worktree:` note that does not match the kit's span
- [ ] Round 5 IN-04: the route can commit a still-claimed queue file without its `claim.md`, and never copies `now-running.md`
- [ ] 49-SECURITY.md: T-49-91 and AR-49-18 still say the landing's own note and release follow in the Orchestrator's next commit in the main checkout; since 49-23 they are part of T (plan 49-25 task 3)
**Requirements:** TBD
**Plans:** 0 plans

Plans:
- [ ] TBD (promote with /gsd-review-backlog when ready)

### Phase 999.20: Follow-up — Phase 50 deferred UAT follow-up: Test 6 (BACKLOG)

**Goal:** Resolve the UAT checkpoint deferred during Phase 50 verification
**Source phase:** 50
**Deferred at:** 2026-12-25 during /gsd-verify-work 50 session completion
**Follow-ups:**
- [x] (fixed 2026-12-26, quick 261225-pc2, 0ad0c650) Test 6: 6 fix before 3.2.0: correct 'because Windows has no stop signal a program can catch' in CHANGELOG.md, docs/usage.md and the header of scripts/runnable-ref/run-bounded.ts (review WR-10) (deferred 2026-12-25)

### Phase 999.21: Follow-up — Phase 50 deferred UAT follow-up: Test 7 (BACKLOG)

**Goal:** Resolve the UAT checkpoint deferred during Phase 50 verification
**Source phase:** 50
**Deferred at:** 2026-12-25 during /gsd-verify-work 50 session completion
**Follow-ups:**
- [x] (fixed 2026-12-26, quick 261225-pc2, a81257a0) Test 7: 7 fix before 3.2.0: run-bounded says 'process tree killed' in a systemd scope while the command of a nested run-bounded still runs; correct the words and record the limit (review WR-09) (deferred 2026-12-25)
