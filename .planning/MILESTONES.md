# Milestones

## v3.1 Upstream design, consultation and one-command install (Shipped: 2026-12-15)

**Phases completed:** 6 phases (44, 45, 46, 47, 47.1, 48), 136 plans, 280 tasks
**Git:** `v3.0..70d9019d`: 1,069 commits from `3f69d5cf` (2026-11-24) to `70d9019d` (2026-12-15), 549 files changed outside `.planning/` (+55,635 / −2,005)
**Audit:** `tech_debt`: 56/56 requirements satisfied, 6/6 phases passed, integration 8/9 (the packed tarball's contents were not re-inspected at the audit; the release CI's packed-install job gated `3.1.0`), 3/3 E2E flows complete; Nyquist 6/6 compliant; security 0 threats open. Archived: `milestones/v3.1-MILESTONE-AUDIT.md`
**Closeout type:** `override_closeout`, accepted by the human at close (2026-12-15). Phase 48 projects as verified. Phases 44, 45, 46, 47 and 47.1 read `passed`, but their reports are stale: later phases changed files they covered, and none was re-run.
**Known verification overrides:** 30 newly acknowledged (2 debug sessions, 9 todos, 19 v3.1 deferred items), 251 carried forward from a prior close (see STATE.md Deferred Items). The same **696 deferred items** as at the v3.0 close could not be acknowledged by the CLI writer (table rows, duplicate text, or text the writer cannot match: v2.1 phase 27: 544, 33.1: 58, 30: 30, 32: 20, 34.1: 18, 29.2: 17, 29.1: 8; v3.0 phase 36: 1). The human chose to record them and proceed; they resurface in later audits.
**CI at close:** on main head `f35dd658` (run 49498084134), `test (ubuntu-latest)` and all five packed-install jobs passed; `test (windows-latest)` is red (Windows deferred).
**Artifact version:** `3.1.0`, published to npm under `latest` from the CI release path with a human-approved stage (release tag `v3.1.0`, after `3.1.0-rc.0` by hand and `rc.1`..`rc.3` from CI). The `v3.1` tag marks the milestone close.

**Delivered:** A grugops repository can now build from an approved design package another system produced. It declares the package as a read-only upstream source pinned by commit and blob, reads it only at the pin, traces tickets to upstream IDs, and sends questions and changes that belong upstream back as build requests a human carries. grugops never decides what the product is. One parameterized consultant role gives sourced second opinions, alone or as a panel that reports where its lenses disagree, and every role got a generated native sub-agent on the five non-Claude hosts. A named human chooses how finished work lands through one `delivery` setting. Installing is one pinned `npx grugops@<version>` command copied from the README.

**Key accomplishments:**

- **Upstream sources and the pin check (Phase 44)** — `upstream.sources` in `.grugops/factory.config.json` declares a read-only design source pinned by commit and entry blob. One installed reader, `tools/grugops/upstream.js`, reports `match`, `head-moved`, `blob-mismatch` or `UNKNOWN - verify` at session start and reads listed items only at the pin through git object reads, inside a blob-keyed fence. A dirty tree, a moved HEAD, replace refs, grafts, partial clones and CRLF settings cannot change what it reads. Upstream text enters the shared context only as cited `claim` notes, and refs render in the trace's Requirement column.
- **Traceability, build requests and architecture as input (Phase 45)** — tickets cite `upstream:<source>:<id>@<commit>`, checked at each pin by the validator. A question or change that belongs upstream becomes `memory-bank/plans/build-requests/BR-<n>.md` with a closed lifecycle and BA/PM as the single writer; `upstream.js requests` gives the human the carry list, the escalations and the answer candidates after a pin moves. An upstream that owns `architecture` decides the stack at bootstrap, and no upstream decision moves a grugops floor.
- **One-command install (Phase 46)** — the unscoped npm package `grugops` runs the single installer through `npx grugops@<version> --<agent>` (with `npx.cmd` for PowerShell 5.1). The same command updates, checks, migrates, dry-runs and uninstalls at the git top level, and refuses Node below 22, the home directory and a non-repository. Releases publish from a tag through CI with trusted publishing, a packed-tarball round trip on ubuntu and Windows, and a human-approved `npm-release` stage. The public docs name `install --migrate`.
- **Universal consultant and native role sub-agents (Phase 47)** — one parameterized consultant role with Workflow 19, dispatched only by the Orchestrator, answers from declared sources first as `claim` or `observation`, sends upstream-scope questions to build requests, and in panel mode ends with where its lenses disagree. Every role also gets a generated sub-agent on Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi, each verified in a live run by a named human (Antigravity after two failed runs).
- **Configurable delivery (Phase 47.1, inserted)** — one `delivery` object (flow `pr` or `local-main`, merger `human` or `agent`) is chosen by a named human in Workflow 00 or 01 and changed only through a `human:<name>` decision note; agents merge only where it allows, the agent PR merge waits for the host's required checks on the exact head, and the Safety constraint was narrowed to match. Production deploy confirmation is unchanged.
- **Feature docs and the 3.1.0 release (Phase 48)** — `docs/upstream-sources.md` and `docs/consultant.md` explain the new features with claim anchors C-28-093..C-28-111, and `npx grugops@3.1.0 --claude` installs the released package from the registry.

### Known Gaps

- **Stale verification, phases 44–47.1** — reports read `passed`; none was re-run after later edits.
- **Release notes (Phase 48 review WR-02, WR-03)** — `CHANGELOG.md` has no `[3.1.0]` compare link and `[Unreleased]` still compares from `v3.0.0`; the 3.1.0 entry says every release candidate went out under `next`, but `latest` held rc.0..rc.2. All twelve Phase 48 review findings are open.
- **Phase 47.1 review rows and UAT test 20** — 15 rows deferred to backlog 999.16.
- **Windows** — `test (windows-latest)` red; Windows reader and graft-protection runs (44 and 45 UAT test 5) deferred.
- **Bookkeeping** — Phase 47 has no UAT.md (sign-off in its verification and the per-host live-run log); `npm run check:flip-manifest` fails; INST-09, INST-10 and DOC-01 are claimed in summary bodies, not frontmatter.

## v3.0 Specialist agents. Shared context. Coordinated work. (Shipped: 2026-11-21)

**Phases completed:** 10 phases (35, 36, 37, 38, 39, 40, 41, 42, 43, 43.1), 182 plans, 423 tasks
**Git:** `v2.2..0a2d0496`: 1,396 commits, 785 files changed outside `.planning/` (+115,947 / −8,241) · 2026-10-20 → 2026-11-21
**Audit:** `tech_debt`: 51/51 requirements satisfied, 11/12 cross-phase links wired, 3/4 E2E flows complete (the old-layout upgrade flow ends in `state-check` exit 1 by design until the board is trimmed); Nyquist 7 compliant, 2 not validated (35, 36). Audited 2026-11-18, before Phase 43.1 closed its 12 P1 items. Archived: `milestones/v3.0-MILESTONE-AUDIT.md`
**Closeout type:** `override_closeout`, accepted by the human at close (2026-11-21). Phases 35 and 43.1 project as verified. Phases 36–43 read `passed`, but their reports are stale: later phases changed files they covered, and none was re-run.
**Known verification overrides:** 60 newly acknowledged, 191 carried forward from a prior close (see STATE.md Deferred Items). A further **696 deferred items** could not be acknowledged by the CLI writer, because each sits in a GFM table row (v2.1 phase 27: 544, 33.1: 58, 30: 30, 32: 20, 34.1: 18, 29.2: 17, 29.1: 8; v3.0 phase 36: 1). They stay open and resurface in later audits. Every item open at the audit has a verdict in `.planning/v3.0-DEFERRED-TRIAGE.md`.
**CI at close:** ubuntu green on main (run 44882392482, head `0a2d0496`), for the first time since 2026-09-28; windows-latest red (`.planning/WINDOWS.md`, 260 open rows, deferred by the human).
**Artifact version:** unchanged at `2.2.0`. The v3.0 changes sit under CHANGELOG `[Unreleased]`; the `v3.0` tag marks the milestone, not a published SemVer release. **Update 2026-11-23:** after the close, the artifact version was bumped to `3.0.0` and the CHANGELOG `[Unreleased]` block was cut as `[3.0.0] - 2026-11-23`, for release tag `v3.0.0`. The `v3.0` milestone tag is unchanged.

**Delivered:** The milestone that made grugops easier to read and kept its state files small. The dogfood repo's state had grown to a 718 KB board, 1.9 MB of traceability and a 369 KB NFR catalog, because agents used the board as their in-flight log and hand-appended to generated files. v3.0 moved planning state under `memory-bank/plans/` behind one path authority, split it into one file per record with small indexes and byte budgets, and migrates existing repos without deleting anything. It added a Tech Lead that sizes work for three engineer levels and a Designer, rewrote every role in plain English, gave the Orchestrator one flow home that keeps capacity full, let roles declare skills, and retold the story with layered docs. Graph memory was decided against, not built.

**Key accomplishments:**

- **Graph memory decided against (Phase 35)** — five graph and code-index tools were evaluated; every one needs Python, SQLite or a graph database, so nothing is built or reserved. `35-DECISION.md` records what a user may do with such a tool themselves and the event-based trigger that reopens the question.
- **State layout and per-record files (Phases 36–37)** — `install/state-layout.ts` is the one constants-only spelling of every state path, and prune and uninstall loop over its `STATE_ROOTS`. The board is a one-line-per-ticket overview with detail in the ticket body. NFRs and traceability are one file per record with one-line indexes, and trace files are rendered from published note refs. Nine byte budgets have one owner (`scripts/state-rules.ts`) and are checked by the validator and, in host repos, by the installed `tools/grugops/state-check.js` from the PR gate. `state-roll.js` moves old Done rows and progress entries to an archive and never deletes.
- **`install --migrate` to v3 (Phase 38)** — one command moves an old-layout repo: `--dry-run` lists every move and split with byte counts, originals stay unchanged in `memory-bank/plans/archive/pre-v3/`, line conservation is proven and rolled back on failure, and a second run is a byte-identical no-op. Dogfooded on a scratch copy of the real pre-v3 repo.
- **Tech Lead, three engineer levels and a Designer (Phase 39)** — the Tech Lead scores each ticket and names the level; one `software-engineer.md` yields junior, mid and senior Claude Code adapters (haiku/xhigh, sonnet/high, opus/medium, confirmed live on 2026-10-31). A Designer role sets product-wide design guidelines. Workflow 04's blocked-ticket loop sends a ticket to the role that can fix the cause and asks a named human only for fundamental changes or unsettled disputes.
- **Plain-language roles (Phase 40)** — the caveman voice constraint was retired in one atomic change, and all 19 roles plus the role-switch protocol were rewritten in clear, compact English: 59,793 bytes of a 67,383-byte corpus budget, with per-role ceilings, every load-bearing rule kept, and "do less" rules adapted from ponytail (MIT).
- **Orchestrator flow and skills (Phases 41–42)** — Workflow 17 is the one flow home: `now-running.md`, rendered from `claimed/`, is the only in-flight log, and the Orchestrator refills from `claim.js free` and knows when to start a fresh session. Roles write with `tools/grugops/note.js`. A role may declare a skill with a built-in fallback, and `install --check` warns on one no host holds; the written evaluation of six third-party skills ratified none.
- **Story, layered docs and P1 debt (Phases 43, 43.1)** — the README tells the new story, the main docs explain how grugops works with worked examples, and every agent and skill has a generated, freshness-gated reference page. Phase 43.1 closed the audit's 12 P1 items: CI's archived-path readers were fixed, the installed checker no longer matches `node --test`, the production floor states its credential and OIDC conditions everywhere, and the kit-home overlap check compares device and inode (confirmed on a real Mac firmlink).

### Known Gaps

- **Stale verification, phases 36–43** — reports read `passed`; none was re-run after later edits.
- **RUN-04** — Workflow 17 ran live on Claude Code only; the other five hosts and the Windows run of `note.js` are unrun (`UNKNOWN - verify`).
- **Migrate → PR gate** — a freshly migrated repo fails `state-check` until trimmed (29 budget findings on the chess fixture, 219 on the full example), by design; the public docs never mention `install --migrate`.
- **SKILL-05** — no role declares `skills:`, so the missing-skill warning is exercised only by tests.
- **Deferred:** 105 triaged items still open or unclear (31 P2, 74 P3), the Phase 43.1 review findings deferred as P2 by the human, and Nyquist drafts for phases 35 and 36.
- **Carried from v2.1, not scheduled in v3.0:** GAP-D1 own-session spawn capture (CAP-01/03, SPAWN-03), KIT-03/SPAWN-04 promotion, UATX-01/06, Windows (CAP-02, HOST-02), backlog 999.1–999.13.

---

## v2.1 Autonomous Factory — Real Spawning, Controlled Language & Live Board (Shipped: 2026-10-18)

**Phases completed:** 13 phases (27, 28, 29, 29.1, 29.2, 30, 31, 32, 32.1, 33, 33.1, 34, 34.1), 453 plans, 1,024 tasks
**Git:** `v2.0..24d1df0b` — 2,912 commits, 682 files changed outside `.planning/` (+366,450 / −7,725, largely committed `.js` twins and test corpora) · 2026-07-28 → 2026-10-18
**Audit:** `gaps_found` — 52/64 requirements satisfied (3 partial, 9 unsatisfied), 6/6 cross-phase integration items wired (0 broken), 3/4 E2E flows; Nyquist 4 compliant / 8 not validated / 1 missing. Archived: `milestones/v2.1-MILESTONE-AUDIT.md`
**Closeout type:** `override_closeout` — gaps accepted by the human at close (2026-10-18). 7 of 13 phases closed by human decision or override with their verification left standing (27, 29, 29.1, 31, 33, 34, 34.1)
**Known verification overrides:** 191 newly acknowledged, 0 carried forward from a prior close (see STATE.md Deferred Items). A further **699 deferred items** could not be acknowledged by the CLI writer (table-row or code-heavy entries it cannot anchor: 27: 545, 33.1: 61, 30: 30, 32: 20, 34.1: 18, 29.2: 17, 29.1: 8); they stay open and will resurface in later audits.

**Delivered:** The milestone that made the decentralized factory runnable — derived kit sets and generated role adapters, a controlled-language profile with mechanical gates, per-role model and effort dials that reach installed repos, a per-checkpoint autonomy matrix over a git-host safety floor, autonomous manual testing, a read-only live board, Pi as a sixth host, and a per-agent installer. Its headline proof — a captured run of role agents working in their own sessions — was attempted three times and never passed.

**Key accomplishments:**

- **Kit-set authority (Phase 27–28)** — `kit-model.ts` became the sole filesystem-derived answer to which roles and workflows exist; every guard, validator and kit-ref scan set was unfrozen to follow it, immediately surfacing 14 never-validated section gaps; 17 role adapters are generated from one source behind a freshness gate; a 36-row consistency audit and a 38-anchor claim registry hold the kit's public claims.
- **Controlled language (Phase 29)** — a grugops-authored writing profile with `guard_imperative_lexicon`, `guard_sentence_form` and `guard_banned_claims`, each watched failing on the real tree first; the caveman token-economy claim was disproven by measurement and removed.
- **Model and effort dials (29.1, 29.2, 34)** — `models` and `effort` presets resolved by `model-tiers.ts` and delivered into a target's Claude Code adapters by mirror-spawning the committed generator; illegal presets refused before any write.
- **Autonomy matrix and guard retirement (30, 33.1)** — every human stop enumerated and dialable per checkpoint; the Bash command-parsing merge/deploy guard was retired (D-17) because no shell-text parser could be closed — the git host is the hard floor and the installer writes Claude Code ask rules.
- **Live board (32, 32.1)** — one board-grammar authority emitting a typed snapshot, rendered by a read-only terminal dashboard proven to make zero mutating calls.
- **Six hosts, per-agent install (34, 34.1)** — `HOST_TOOLS` is the single host set; Pi joined; the installer installs only for the agents named (`--claude`, `--codex`, `--antigravity`, `--opencode`, `--copilot`, `--pi`), with Antigravity CLI replacing Gemini CLI.

### Known Gaps

- **CAP-01 / CAP-03 / SPAWN-03** — own-session spawn proof and GAP-D1: every live capture read `OUTCOME: fail` (closed by override D-33-R4-08; 33.1 capture also `fail`).
- **CAP-02 / HOST-02** — windows-latest CI red; Windows out of scope during active development (D-25).
- **KIT-03 / SPAWN-04** — dissolved by the D-64 canonical-form cutover, never promoted by a verification round.
- **UATX-01 / UATX-06** — accepted open by D-44 (CR-28..CR-31).
- **Partial:** LANG-04 (held as content per D-59), LANG-08 (standing override), PI-02 (live Pi run pending, backlog 999.5).
- **Ledger:** 247 open rows in `.planning/WINDOWS.md`; backlog 999.1–999.10.

---

## v2.0 Decentralized Factory — Shared Verified Context (Shipped: 2026-07-28)

**Phases completed:** 7 phases (20–26), 44 plans, 75 tasks
**Git:** `v1.2..044d9a4` — 339 commits, 460 files changed (+52,976 / −2,775) · 2026-06-16 → 2026-07-28
**Audit:** `tech_debt` — 28/28 requirements satisfied across all three sources, 7/7 phases verified, 8/8 cross-phase integration boundaries wired (0 broken), 7/7 Nyquist compliant, no blockers
**Closeout type:** `override_closeout` — not all phases project as verified (Phase 20's Windows-CI human item is genuinely open; Phase 25 reports `unknown` only as a frontmatter-parse artifact)
**Known deferred items at close:** 11 carried + 1 resolved during close (9 of the 11 are pre-v2.0 carryover from the v1.2 close; 2 are the single Phase-20 Windows item; see STATE.md "Deferred Items → v2.0 milestone close")

**Delivered:** The architecture pivot — grugops went from a centralized Orchestrator passing static handoff packets to a decentralized factory where parallel agents claim work from a lock-free file queue and build on a **shared verified context that nothing can be written to without a real, non-self verification stamp**. All 17 handoff templates were deleted in one grep-to-zero change. Grounded in DeLM (arXiv 2606.10662), differentiated on grugops's own ground: the context is auditable and human-gatable, never a black-box blackboard. Zero new host runtime dependencies.

**Key accomplishments:**

- **Shared-context substrate + lock-free queue (Phase 20)** — the typed six-kind note schema (`claim` / `finding` / `decision` / `failed-attempt` / `observation` / `artifact-ref`) with a full provenance fence, `context-io.ts` as the *only* sanctioned write path (crash-safe atomic per-note publish, byte-reproducible index render, `at`+`supersedes` replay, validator that fails on a missing field), the `mkdirSync`-exclusive `claim.ts` queue with atomic-rename transitions and a generous-TTL stale sweep, a fail-closed `freshness:context` drift gate where markdown always wins, and `guard_context_writes` as the seventh foundation guard — all mechanized *before* any role was allowed to write. Code review caught two field-injection BLOCKERs (provenance forgery, queue-lock DoS), both fixed under TDD before sign-off.
- **Verify-before-write admission — the differentiator made mechanical (Phase 21)** — `validate()` refuses self/hollow stamps, `emitVerdict()` is the sole `§14-gate` author path, and `admit()` cross-checks a finding's `verified_by: §14-gate#<id>` against a *live GREEN verdict* before writing. A non-green gate run emits no verdict at all, so a refused finding degrades honestly to `UNKNOWN - verify` — the escape hatch can never satisfy an admission. Workflow 16 is the single-source protocol every role references and none restates.
- **Two-tier memory & compaction (Phase 22)** — `compactor.ts` keeps the verbose local trajectory local and promotes only compact verified distillations, under a `context.compaction` dial with a lean `aggressive` default and a load-bearing-field carve-out (`verified_by`, `failed-attempt`, `supersedes`, `by`/`at`) that no compaction may drop. Took **8 rounds and 7 distinct bypasses** of one silent-absorb class; closed structurally by giving `parseNote` and `splitNotes` a single shared exported grammar so the two cannot drift.
- **Parallel execution & Orchestrator-as-decomposer (Phase 23)** — the Orchestrator holds the `Agent(<allowlist>)` and the human merge/deploy gate but **relays no data**; nested spawning on Claude Code (depth ≤5) with a `queue.wip_limit` **width** cap that is grugops's responsibility, plus a concurrency-1 degraded path for the four non-spawning CLIs over the *same* substrate. `guard_wr05` was **inverted** — from "no role grants `Agent`" to "exactly one coordinator grants it" — proven RED against the committed `.js` and flipped atomically with the packaging templates and docs catalog.
- **Clean handoff removal (Phase 24)** — 18 roles, 16 workflows, 3 packaging templates and AGENTS.md rewired substrate-first, *then* all 17 handoff templates deleted in a single grep-to-zero change. Traceability was **migrated, not dropped**: `plans/traceability.md` survives as a byte-reproducible render of note `refs`, behind its own fail-closed freshness gate. `install.ts --migrate` renames a user's handoff state to a timestamped backup rather than deleting it.
- **Governance-on-a-dial (Phase 25)** — `context.human_admission` (off / high-severity / all) extends the prod-deploy hook's named-human discipline to memory itself, with `context.audit_retention` in three-surface byte-identical lockstep and lean defaults preserved. The milestone's hardest phase: **8 rounds**, closed only by unifying the kind and severity classifier authorities into one format-aware authority each and deliberately *unfreezing* a byte-frozen weaker duplicate. Gated on 2 independent bash-grounded red-teams returning NO_BYPASS + 19/19 self-reproduction + named human approval. A same-uid/no-hook direct-FS forgery residual is documented as **irreducible**, backstopped by `autonomy=pr`.
- **Dual-path equivalence oracle & dogfood (Phase 26)** — `oracleDualPathEquivalence` asserts real on-disk convergence between the parallel and sequential paths (same admitted note-set, same frozen verdict, same `done/` artifact), proven non-vacuous by a RED test. A hermetic N=3 real-`git worktree` dogfood proved exactly-once claiming, N un-clobbered notes on one shared root, no worktree context-shadowing, and non-vacuous `sweepStale` reclaim via an injected clock. `measureCost()` defaults to `UNKNOWN - verify` and is fixture-tested to emit **no numeric field** — the ~50% cost claim is never borrowed from DeLM.
- **The capstone is a negative result, and it is the best one.** Phase 26 built the evidence gate that would retire grugops's oldest open waiver (A3/DOG-02, carried since v1.0) — and the gate **correctly refused to fire**, because one captured live dual-path run was missing. A loud-skip is not a capture. The mechanism was verified precisely by watching it decline to do the convenient thing.

**The expensive lesson, recorded:** across three invariants (CMP-02, WR-05, GOV-01) there were **13 documented cases where a fully green test suite still admitted a bypass**. Every failed round shared one root cause — a heuristic detector that was a strict *subset* of the real format's grammar, making the format itself the attack surface. What closed each invariant was never another heuristic but a **structural** fix (one authority per predicate, delete the second grammar, move the gate to the point of effect, unfreeze a frozen weaker duplicate), plus parser-oracle fuzzing, ≥2 independent red-teams, and self-reproduction of the bypass. This is now project doctrine and should be budgeted for, not treated as overrun.

**Carried into the next milestone:** (1) **GAP-D1** — capture ONE live dual-path run on an authed box, then flip A3/DOG-02 + the coupled `examples/03-ticket-to-pr.md` edit; (2) a **Windows-portability pass** — the `windows-latest` leg is red on 3 test files, but 7 of 9 failures are harness/fixture artifacts and 2 are a real limitation of a ubuntu-scoped dev gate, with **zero failures in the v2.0 substrate**; (3) trim `orchestrator.md` (7562B against a 7165B WARN threshold, growing every phase); (4) fail-safe residuals (all fail-closed, none silent); (5) hygiene, including reconciling `CLAUDE.md`, which still describes handoff packets and a routing Orchestrator.

---

## v1.2 SDLC Depth, Quality Discipline & Browsable Docs (Shipped: 2026-06-16)

**Phases completed:** 10 phases (10–19), 38 plans, 55 tasks
**Git:** `9dc56ad..5ecb6e4` — 263 commits, 278 files changed (+46,382 / −4,686) · 2026-06-09 → 2026-06-16
**Audit:** `tech_debt` — 34/35 requirements satisfied, 7/7 cross-phase integration seams wired (0 broken), no blockers
**Known deferred items at close:** 13 (all known/ratified — A3/DOG-02 human-waived, B1/B2 Tier-3 human-only, 2 stale markers; see STATE.md Deferred Items)

**Delivered:** Made grugops's delivery lifecycle senior-grade and trustworthy end-to-end — deeper SDLC personas with the business→engineer handoff closed, test-first by default, automated UI build+test, OWASP ASVS security auditing, an un-cheatable quality gate, a TypeScript tooling foundation, browsable docs, the deferred install migrate/update story, and an honest auto-UAT harness — almost entirely as improvements to grugops's own markdown kit.

**Key accomplishments:**

- **SDLC-coverage audit + foundation guards + config-dial contract (Phase 10)** — opened the milestone by scoring all 16 roles × 14 workflows × 9 lifecycle stages (breadth complete; 4 depth gaps mapped to phases 11–15, 0 uncovered), landing four mechanical guards (WR-05 spawn-grant grep, adapter-size, AGENTS.md byte budget, voice-lint) with a fail-proof harness, and 8 new dial keys with lean defaults + a documented lean→enterprise escalation contract the validator enum-recognizes active-when-present / lenient-when-absent.
- **Senior persona overhaul + 17th frontend/UI role (Phases 11, 13)** — deepened all 16 roles to senior judgment in place (sharper-per-token; terse caveman voice preserved as the token-economy mechanism; per-file byte ceilings enforced), closed the business→engineer handoff via the INVEST/measurable-NFR Definition-of-Ready hub, retired the WR-05 spawn grant (re-verified GREEN post-rewrite), and added a senior `frontend-ui` persona (no spawn) + workflow 14 (UI design→build, WCAG 2.2 AA) the Orchestrator routes to.
- **Test-first baked in (Phase 12)** — declarative selector-free Given/When/Then acceptance contract in the product + QE handoffs, a single-source Three Amigos / Example-Mapping hub folded into backlog refinement, and the engineer red-green double-loop with dial-aware test-first evidence fields carrying the clear-voice no-fabrication floor — all config-dialed via `bdd` + `quality.tdd`.
- **OWASP ASVS 5.0 security posture (Phase 14)** — workflow 15 (deep leveled audit, reference-don't-restate the gate) + the security/NFR checklist regenerated from a vendored pinned ASVS 5.0.0 source by a zero-dep generator (345 L1/L2/L3 requirements, byte-reproducible, provably not hand-transcribed), with `security.asvs_level`/`block_on` dialed and clear-voice findings (guard_voice over all four security surfaces).
- **TypeScript tooling foundation (Phase 15, D-13 ratified)** — migrated the whole script layer (single `install.ts`, validator, ASVS generator, six-guard aggregator, kit-refs) to a zero-build, `tsc`-compiled committed-`.js`, freshness-checked cross-platform model, and proved the kit-shipped-runnable convention end-to-end; all 13 POSIX/`.mjs` originals + `.test.sh` oracles deleted only after a green migration suite; Node 22+ floor.
- **Converged un-cheatable §14 quality gate (Phase 16)** — wired lint, automated Playwright UI/E2E + visual regression + axe-core a11y, and a structured-justification test-integrity checker the agent cannot self-author into the single-source `05-pr-quality-gate.md`, all config-dialed, preserving the bounded self-fix loop and three terminal results; `test_integrity` carries a `warn|block`-only safety floor (never off).
- **Install --migrate / --update + browsable docs catalog (Phases 17, 18)** — RED-harness-first, never-delete-first `--migrate`/`--update`/`--prune-old-kit` flags on the single TS installer (the only deletion path removes only timestamped `.bak` backups), and a read-only stdlib-only generator emitting a byte-stable `docs/catalog/README.md` (17 roles + 16 workflows, each linked to source) guarded by a fail-closed `freshness:catalog` drift gate.
- **Honest factory auto-UAT harness (Phase 19)** — Tier-1 deterministic oracles (WR-05 wording, hooks.json→guard wiring, dual-path parity) wired into the foundation-guards aggregator + a Tier-2 `claude --print` headless E2E harness that LOUD-skips when unauthed; run for real it resolved B3 + A1/D-31 + A2/SAFE-02 from captured evidence without fabrication. A3/DOG-02 live dual-path parity is **human-waived** to the next (decentralization) milestone that removes handoffs; B1/B2 persona/prose judgment stays a human sign-off.

Archived: `milestones/v1.2-ROADMAP.md`, `milestones/v1.2-REQUIREMENTS.md`, `milestones/v1.2-MILESTONE-AUDIT.md`

---

## v1.1 Install & Distribution (Shipped: 2026-06-08)

**Phases completed:** 3 phases (7–9), 14 plans, ~33 tasks
**Git:** `a37830b..9d13c1b` — 92 commits, 140 files changed (+13,632 / −1,709) · 2026-06-06 → 2026-06-08
**Audit:** `tech_debt` — 8/8 requirements satisfied, cross-phase integration solid live, no blockers
**Known deferred items at close:** 7 (all v1.0-era; see STATE.md Deferred Items)

**Delivered:** Redesigned the install experience to a shared-location, two-root architecture — the read-only kit installs once to `${GRUGOPS_HOME:-$HOME/.grugops}` and any target repo gets a tiny self-resolving footprint — fixing the three v1.0 dogfood pains (kit never arrives, wrong target, symlink fragility).

**Key accomplishments:**

- Locked the kit/state split convention and the single "one rule, two homes" resolution mechanism, then rewrote ~31 role/workflow/adapter files so every reference resolves to the correct root — proven by a grep-to-zero build gate (`check-kit-refs.sh`)
- Built the two-root installer at sh/Node byte-parity: atomic kit copy to `$GRUGOPS_HOME`, content-idempotent materialization of the resolved absolute kit path into the standalone adapters, full per-repo state seed incl. `plans/handoffs/`, `--target`/`--yes`/non-TTY, copy-default, always-on self-checkout guard
- Two-root uninstall (D-06) that protects seeded state and the shared kit, removing only the grugops-owned marker + adapters + wiring
- Shipped the `--check` doctor (sh + byte-parity Node twin) — non-mutating, three-source kit-root cross-check, deterministic first-failure with referencing file, WARN tier, full exit-code matrix
- Made the structure validator two-root aware with NO `.` fallback — refuses to false-green in the dev checkout or with `$GRUGOPS_HOME` unset (C3 guard), backed by a three-way resolution-parity assertion (sh doctor = Node doctor = Node validator)
- Closed 3 verification-blocker gaps + a parity-CLASS code-review remediation in a Phase-9 Wave 4; re-verified PASSED 5/5 (install.test.sh 18/18, validate.test.sh 18/18 green live)

Archived: `milestones/v1.1-ROADMAP.md`, `milestones/v1.1-REQUIREMENTS.md`, `milestones/v1.1-MILESTONE-AUDIT.md`

---

## v1.0 MVP — Full Agent Factory v2 (Shipped: 2026-06-04)

**Phases completed:** 6 phases (1–6), 34 plans, ~70 tasks
**Git:** `f81da6c..a37830b` — 206 commits, 823 files (+37,616) · 2026-06-02 → 2026-06-06
**Note:** Not formally audited at ship time; archived retroactively at the v1.1 close (2026-06-08).

**Delivered:** The complete Agent Factory v2 spec — 16 role prompts (Orchestrator + 10 core + 5 enterprise), 14 lifecycle/ceremony/enterprise workflows with dual Kanban/Scrum cadence and a bounded backpressure quality gate, the shared I/O contracts (handoffs, checklists, memory-bank), thin per-tool adapters for all five host CLIs, both Claude distribution forms (standalone `.claude/` + versioned plugin), idempotent installers, a mechanical PreToolUse prod-deploy guard, a structure validator, brand/legal collateral, and an end-to-end idea→PR dogfood — all as readable markdown.

**Key accomplishments:**

- Froze the shared vocabulary (config dial, 13-column WIP board, stable ID scheme, traceability/NFR/metrics state plane) every later file cites by name
- Authored all 16 role prompts to a fixed 9-section skeleton, Orchestrator first (13-arrow routing matrix, WIP/DoR gate, XL-split, never-merge/never-deploy hard limit), plus a minimal §17.1 AGENTS.md embedding Karpathy's 12 coding-agent rules
- Composed the 14-workflow suite — full lifecycle, both cadences, and the single-source §14 backpressure quality gate (prefetch → branch → gate → bounded self-fix → terminal result), never faking a pass
- Bridged the single-source core to all five host tools via pointer-only adapters; shipped both coexisting Claude forms and idempotent/reversible installers
- Made prod-safety mechanical: a pure-Node plugin-level PreToolUse hook that denies prod-deploys absent a human-set approval, refuses inline self-set, and fails closed
- Shipped the stdlib-only structure validator (never fabricates a pass), the public brand/legal collateral (README + NOTICE + CONTRIBUTING + FAQ + original-art SVGs), and proved the chain with a real out-of-repo idea→PR dogfood (DOG-01 met; DOG-02 sequential half proven, live-CC half honestly deferred)

Archived: `milestones/v1.0-ROADMAP.md`, `milestones/v1.0-REQUIREMENTS.md`

---
