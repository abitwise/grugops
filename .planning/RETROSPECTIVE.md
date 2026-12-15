# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v3.1 — Upstream design, consultation and one-command install

**Shipped:** 2026-12-15 (tech debt accepted, `override_closeout`)
**Phases:** 6 (44–48, one inserted) | **Plans:** 136 | **Commits:** 1,069 (`3f69d5cf^..70d9019d`)

### What Was Built
- A read-only upstream design source pinned by commit and entry blob, read only at the pin through one installed reader (`upstream.js`) that hostile checkouts cannot steer, with upstream text entering the context only as cited `claim` notes (44).
- Upstream ID citations checked at each pin, build requests with a closed lifecycle that a human carries, and an upstream architecture taken as input without moving a grugops floor (45).
- The `grugops` npm package and a pinned `npx grugops@<version>` install, with releases from a tag through CI, trusted publishing, a packed-tarball round trip on ubuntu and Windows, and a human-approved stage (46).
- One parameterized consultant role with a panel mode that reports disagreement, and native role sub-agents on Codex CLI, Antigravity CLI, OpenCode, Copilot CLI and Pi, each run live by a named human (47).
- A `delivery` setting a named human chooses, under which agents may merge to local `main` or a pull request, with the Safety constraint narrowed to match (47.1, inserted).
- Feature docs with claim anchors and the `3.1.0` release (48).

### What Worked
- Claiming the npm name first (`3.1.0-rc.0` by hand on day one) removed the milestone's only outside race before any install work depended on it.
- One pure authority module per grammar (upstream model, build request, git launcher) with generated host runnables kept the validator, `state-check` and `upstream.js` agreeing.
- Live per-host runs by a named human settled the sub-agent paths a suite could not; the Antigravity CLI path failed twice before it passed, and the record says so.
- The v3.0 lessons held where they were applied: ubuntu CI stayed green at the close, and every v3.1 deferred item was a bullet the acknowledge writer could anchor.

### What Was Inefficient
- Gap closure again took most plans: 66 of 136 (46: 18, 47: 16, 47.1: 21). The release gate in Phase 46 needed round after round on one class, CI run selection and re-run causes.
- Verification went stale again for five of six phases, the same failure v3.0 recorded as a lesson; nothing in the flow re-runs a phase's verifier when a later phase edits its files.
- The Phase 48 code review ran after `v3.1.0` was tagged and published, so two factual errors in the shipped release notes (the missing `[3.1.0]` link and the rc dist-tag statement) can only be fixed in a later release.
- Phase 47.1 was inserted mid-milestone and took 33 plans, about a quarter of the milestone, for a setting that touched the Safety constraint and every role that mentions a merge.

### Patterns Established
- A "do first" human step at the top of a milestone for any external name or account the work depends on.
- Release from CI only: a tag starts gates, a packed-tarball install on two platforms, then a staged publish a named human approves.
- Per-host live runs recorded with host version, date and outcome, failed runs included.
- When the acknowledge writer rewrites a deferred item's `status:` line, keep the earlier status on the next line.

### Key Lessons
1. Review release text before the tag, not after it; a published version cannot be corrected, only superseded.
2. Lesson 3 of v3.0 did not take: re-running stale verification needs a step in the flow, not a note in a retrospective.
3. An inserted phase that changes a safety sentence touches every file that repeats it; search for the sentence before sizing the phase.
4. Live host runs are worth their cost for any claim about another vendor's CLI; record the failures with the passes.

### Cost Observations
- Model mix: mostly opus for orchestration, planning and execution, sonnet for checkers and the integration check; exact split not measured.
- Notable: three phases (47, 47.1, 46) took 93 of 136 plans; 66 plans were gap closure.

---

## Milestone: v3.0 — Specialist agents. Shared context. Coordinated work.

**Shipped:** 2026-11-21 (tech debt accepted, `override_closeout`)
**Phases:** 10 (35–43.1, one inserted) | **Plans:** 182 | **Commits:** 1,396 (`v2.2..0a2d0496`)

### What Was Built
- Graph memory evaluated and decided against, with a recorded revisit trigger (35).
- One constants-only state-path authority, with planning state under `memory-bank/plans/` and protected from prune and uninstall (36).
- An overview board, one file per NFR and per trace record, nine byte budgets with one owner, and host runnables (`state-check.js`, `trace-render.js`, `state-roll.js`) generated from the authority modules (37).
- A data-conserving `install --migrate` to the v3 layout that keeps every original and is a byte-identical no-op on re-run (38).
- A Tech Lead, junior/mid/senior engineer adapters with live-confirmed model and effort pins, and a Designer (39).
- All 19 roles rewritten in plain English inside a byte budget, with the caveman constraint retired (40); Workflow 17 as the Orchestrator's one flow home (41); skills per role with a ratify-none evaluation (42); the new story and layered docs (43).
- Phase 43.1 closed the audit's 12 P1 items and turned ubuntu CI green for the first time since 2026-09-28.

### What Worked
- Triaging all 768 open deferred items against HEAD at the audit, with a verdict and priority per item, turned an unreadable pile into 12 P1s that fit one inserted phase.
- Putting the data-loss surface (migrate) in its own phase, with line conservation proven and rollback on failure, gave a migration that never lost a line on the dogfood copy.
- Generating host runnables from the authority modules with a freshness gate kept one source for the budget and trace rules across grugops and host repos.
- Live probes settled questions a suite could not: the engineer level pins were read from real sub-agent transcripts, and the kit-home overlap refusal was confirmed on a real Mac firmlink.

### What Was Inefficient
- CI on main was red for the whole milestone. The v2.1 close moved phase directories that tests still read, and nothing stopped the red from becoming normal until the audit.
- Verification went stale silently: later phases edited files that phases 36–42 had verified, and no step re-ran them, so the milestone closed on stale reports.
- Gap closure still dominated plan count (37: 42 plans, 41: 29, 40: 25). Phase 43.1 needed three UAT rounds on one wording class (the production-floor OIDC condition) before it settled.
- Deferred items piled up to 768 across two milestones before anyone read them, and 696 of them sit in table rows the GSD writer cannot acknowledge.

### Patterns Established
- A deferred-item triage at every milestone audit: a verdict, category, priority and root-cause theme per item, in a JSONL plus a summary page.
- An inserted closure phase for P1 audit items before the close, instead of accepting them as debt.
- Byte budgets with one owner module, warn on an unmigrated tree and error on a migrated one.
- Typed-name human acceptance for deferring review findings.

### Key Lessons
1. Tests must not read `.planning/phases/` paths that the milestone archive moves; archive moves are routine, so such tests will break at every close.
2. Treat red CI on main as a stop, not as background. Seven weeks of red hid which failures were new.
3. Check verification staleness before the audit and re-run what a later phase touched; a `passed` report is only as current as the files it read.
4. Write deferred items as bullets, not table rows, so the acknowledge writer can anchor them; triage them every milestone, not every second one.

### Cost Observations
- Model mix: mostly opus for orchestration, planning and execution, sonnet for checkers and the integration check; exact split not measured.
- Notable: three phases (37, 41, 40) took 96 of 182 plans; Phase 43.1 took 17 plans for 12 P1 items, 8 of them gap closure.

---

## Milestone: v2.1 — Autonomous Factory: Real Spawning, Controlled Language & Live Board

**Shipped:** 2026-10-18 (gaps accepted)
**Phases:** 13 (27–34.1, five inserted) | **Plans:** 453 | **Commits:** 2,912 (`v2.0..24d1df0b`)

### What Was Built
- Kit-set authority: every guard, validator and kit-ref scan set derived from the filesystem via `kit-model.ts`; 17 role adapters generated from one source behind a freshness gate (27, 28).
- A grugops-authored controlled-language profile with three mechanical gates; caveman kept to the identity block after the token-economy claim was disproven by measurement (29).
- Per-role `models` and `effort` dials resolved by `model-tiers.ts` and delivered into installed adapters (29.1, 29.2, 34).
- A per-checkpoint autonomy matrix (30); the Bash command-parsing guard retired in favour of git-host protection plus installer-written ask rules (33.1).
- Autonomous manual testing with evidence through verify-before-write (31); a read-only board projector and CLI dashboard (32, 32.1).
- Pi as a sixth host behind a registry-derived host set, and a per-agent installer with Antigravity replacing Gemini (34, 34.1).

### What Worked
- "Derive the set, assert the count" landed first and paid off for the rest of the milestone: the integration audit found no hand-maintained host or role list in non-test code.
- Canonical-form cutovers (one allow-list, refuse everything else) ended loops that heuristic widening never did: P27 frontmatter at round 12, P32.1 board grammar.
- Retiring the guard instead of patching it a ninth time. Moving enforcement to the system that owns the action (the git host) removed a whole class of findings.
- Honest negatives held: no capture was ever counted as a pass, and the audit recorded the headline as unproven rather than closing it on structure.

### What Was Inefficient
- Gap-closure loops dominated cost. Phase 31 ran nine verification rounds, Phase 27 twelve, and Phase 34.1 five plus two fix rounds. The created-by-previous-fix ratio rarely fell.
- The live capture (CAP-01/03) was attempted three times across two phases and never passed. Each attempt surfaced KIT or SUITE findings that offline work could have caught first.
- Scope grew by insertion (29.1, 29.2, 32.1, 33.1, 34.1). ROADMAP and REQUIREMENTS counts drifted (46 → 64) without being re-derived: the milestone's own founding defect, recurring.
- Per-plan red-teams stalled delivery and were retired mid-milestone (2026-10-04).

### Patterns Established
- Four-round gap-closure cap, then a recorded human close (decision or override) with the verification report left standing.
- Overrides are annotated in the verification frontmatter (`overridden_from`, `status_note`) and never rewrite the measured gaps.
- One merged ledger (`WINDOWS.md`) plus backlog `999.x` phases for residuals accepted at close.
- Scratch installs must set `GRUGOPS_HOME`. Even the integration checker at this close forgot it once (no content drift).

### Key Lessons
1. A live-evidence requirement needs its offline preconditions closed before the paid run, or the run just re-discovers them.
2. When a parser keeps losing to new spellings, delete the parser and move enforcement to the system of record. Don't add an allow-list entry for the ninth time.
3. Cap the loop and close by recorded decision. An uncapped gap-closure loop does not converge on safety-invariant work.
4. Re-derive milestone counts at every insertion; a hand-typed total will drift.

### Cost Observations
- Model mix: mostly opus orchestration and planning, sonnet for checkers; exact split not measured.
- Notable: three phases consumed most of the plan count (27: 66, 31: 44, 34.1: 62), all of it gap-closure.

---

## Milestone: v2.0 — Decentralized Factory: Shared Verified Context

**Shipped:** 2026-07-28
**Phases:** 7 (20–26) | **Plans:** 44 | **Commits:** 339

### What Was Built
- A **shared verified context** replacing static handoffs entirely — typed six-kind notes with a provenance fence over `context-io.ts`, the only sanctioned atomic append-only write path, with a byte-reproducible index behind a fail-closed drift gate
- **Verify-before-write admission** — a finding enters the context only against a live GREEN `§14-gate#<id>` verdict, a passing test, or a named human; self/hollow/self-authored stamps are a structural FAIL
- **Two-tier memory + compaction** with a load-bearing-field carve-out no compaction may drop, under a `context.compaction` dial
- A **lock-free file queue** (`mkdirSync` exclusive claim, atomic-rename transitions, TTL sweep) and **parallel execution** — Orchestrator as decomposer/scheduler/gate that relays no data, nested spawning on Claude Code, concurrency-1 degradation on the other four CLIs over the same substrate
- **All 17 handoff templates deleted** in one grep-to-zero change, with traceability migrated onto note `refs` rather than dropped
- **Governance-on-a-dial** (`context.human_admission`, `context.audit_retention`) over an un-dialable safety floor
- A **dual-path equivalence oracle** proving the parallel and sequential paths converge on identical on-disk artifacts, plus an N-agent real-worktree dogfood

### What Worked
- **Foundation-first, again, and it mattered more here** — Phases 20–22 mechanized the substrate, verifier, and compaction *before* any role was allowed to write to the context. Every later phase wrote into an already-guarded environment. Doing this in the other order would have meant retrofitting a safety property onto live callers.
- **Structural fixes over heuristics** — the only thing that ever actually closed an invariant. One format-aware authority per predicate; delete the second grammar instead of syncing it; move the gate to the point of effect; unfreeze a frozen weaker duplicate rather than working around it.
- **Independent, bash-grounded red-teaming (D-12)** — in Phase 25 round 7 the *first* red-team false-passed and a second, independently run one found the real bypass. A single reviewer would have shipped the hole. Requiring ≥2 independent red-teams plus self-reproduction is what made closure trustworthy.
- **Letting the evidence gate say no** — Phase 26's retirement gate correctly refused to fire for want of a captured live run. Building a mechanism and then honoring its refusal is the strongest possible evidence the mechanism works.
- **Honest measurement** — `measureCost()` is fixture-tested to emit *no* numeric field. The headline ~50% claim stayed `UNKNOWN - verify` rather than borrowing DeLM's benchmark.

### What Was Inefficient
- **Three invariants took 8 rounds each.** CMP-02 (7 distinct bypasses), WR-05, and GOV-01 consumed roughly half the milestone's 44 plans — Phase 25 alone ran 13. Every failed round shared one root cause: a heuristic detector narrower than the real format's grammar. That root cause was identified at round 5 and *still* recurred, because each fix addressed the specific shape found rather than the class.
- **13 green suites that were not proof.** The cost of learning "a green suite is a precondition, not evidence" was paid 13 separate times. The tell was always available — if the detector's accept-set is not provably identical to the parser's, they will diverge — but it was not made a checklist item until late.
- **The Windows leg was never observed until milestone end.** Phase 20 deferred its `windows-latest` proof to milestone close; when it finally ran it was red on 9 tests. 7 were harness artifacts that would have been trivial to fix in-phase and instead became carried debt. Deferring a cross-platform proof to the end defers the *fixes*, not just the observation.
- **`orchestrator.md` accreted unnoticed** until a guard warned at 7562B against a 7165B threshold. The coordinator spine grows structurally with every phase; nothing was budgeting for that.
- **Verification records became parser-hostile.** Phase 25's frontmatter grew a `gaps_history` block deep enough that the tooling's frontmatter scan now misreads the phase's status. Rich audit history and machine-readable frontmatter pulled against each other, and the history won.

### Patterns Established
- **One authority per predicate.** If two pieces of code decide the same question (is this a note boundary? is this a finding? is this role high-severity?), they will drift, and the drift is the exploit. Export one authority and have both consult it.
- **The gate belongs at the point of effect.** Static analysis of a pre-expansion shell string cannot be complete against bash; the fix was to stop analyzing the command and gate the write itself.
- **A capture requires a date and a verdict.** A loud-skip is not evidence. A suite that passed while skipping the live lane is not evidence. Absence of contrary evidence never satisfies a gate.
- **Disclose irreducible residuals instead of over-claiming.** Same-uid direct-FS forgery is not preventable by a same-uid hook; saying so plainly and naming `autonomy=pr` as the backstop is worth more than an unqualified guarantee.
- **Delete, don't deprecate.** All 17 handoff templates went in one grep-to-zero change rather than running a parallel deprecation window — fewer moving parts, and the guard proves the removal is total.

### Key Lessons
1. **A green test suite is a precondition for closing a safety invariant, never evidence of it.** Closure needs a structural fix + independent red-teaming + self-reproduction of the bypass. Thirteen times this was learned the hard way.
2. **When a detector and a parser disagree about the same format, the format becomes the attack surface.** Check accept-set equality explicitly; do not assume a "narrower" heuristic is a safe approximation — narrower is exactly the bug.
3. **Two independent reviewers, not one.** The first red-team false-passed on the round that mattered most.
4. **Run cross-platform proofs in-phase, not at milestone end.** Deferring the observation defers the cheap fixes into carried debt.
5. **Budget red-team rounds into safety-invariant phases up front.** Phase 25's 13 plans were not overrun — they were the actual cost of the guarantee, mispriced at planning time as 3.
6. **A mechanism that refuses to do the convenient thing is the one worth trusting.** The best result of this milestone was a gate declining to fire.

### Cost Observations
- Model mix: predominantly opus (model_profile `quality`); red-team and verifier passes deliberately run as independent opus agents.
- Scale: the largest milestone yet — 339 commits, +52,976/−2,775 across 460 files over 42 days (2026-06-16 → 2026-07-28).
- Notable: gap-closure rounds dominated the spend. Phases 22 and 25 alone account for 22 of 44 plans. The single most expensive pattern was re-fixing the same bypass *class* with shape-specific patches; the cheapest high-yield spend was the deterministic Tier-1 oracles, which cost nothing per run and caught real defects.

---

## Milestone: v1.2 — SDLC Depth, Quality Discipline & Browsable Docs

**Shipped:** 2026-06-16
**Phases:** 10 (10–19) | **Plans:** 38 | **Commits:** 263

### What Was Built
- A senior-grade lifecycle: all 16 roles deepened in place + a 17th frontend/UI persona; the business→engineer handoff closed via an INVEST/measurable-NFR Definition-of-Ready hub
- Test-first by default — declarative Given/When/Then acceptance contract + Three Amigos/Example-Mapping + a TDD red-green double-loop, all config-dialed
- An OWASP ASVS 5.0 security-audit workflow + a generated leveled L1/L2/L3 checklist (345 reqs, byte-reproducible from a pinned source)
- The converged un-cheatable §14 quality gate — lint + Playwright UI/E2E + visual regression + a structured-justification test-integrity checker the agent can't self-author — single-sourced in `05-pr-quality-gate.md`
- A TypeScript tooling foundation — the whole script layer migrated to a zero-build, `tsc`-compiled committed-`.js`, freshness-checked, cross-platform model (Node 22+) + the kit-shipped-runnable convention
- Install `--migrate`/`--update`/`--prune-old-kit`, a browsable docs catalog + a fail-closed freshness gate, and an honest Tier-1/Tier-2 auto-UAT harness

### What Worked
- **Foundation-first sequencing** — landing the mechanical guards + config-dial contract in Phase 10 meant every later content phase wrote into a guarded, dialed environment; the guards caught regressions the moment they appeared.
- **Token-economy persona deepening** — the senior overhaul added judgment per token (woven into existing sections, paid for by compressing weak prose) under hard byte ceilings, instead of bloating the prompts — "sharper, not longer."
- **Ratifying the TS pivot as its own phase** — pulling the long-HELD TypeScript decision into an explicit Phase 15, with a freshness check proving committed `.js` can't drift from `.ts`, gave the gate / test-integrity work a real cross-platform foundation instead of scattered ad-hoc `.mjs`.
- **Honest automation over fake green** — Phase 19's Tier-2 harness loud-skips when the CLI is unauthed and asserts on markers, never grading its own homework; it resolved the long-deferred A1/A2/B3 live UATs from real captured runs.

### What Was Inefficient
- **The milestone reopened after it was "done"** — Phase 19 was added post-Phase-18 to automate the deferred live-runtime UATs, so v1.2 was marked complete-but-never-archived and then re-opened. Scoping the auto-UAT work into the milestone up front would have avoided the reopen.
- **A live UAT resisted automation to the end** — A3/DOG-02 dual-path handoff-parity never produced frozen markers on `--print` stdout within even a 420s budget; the right call (assert on-disk artifacts, or wait for the decentralization that removes handoffs) was reached only after two timed-out real runs.
- **Nyquist formal validation still lags** — 7 of 10 phases are PARTIAL (structural-guard/markdown work where wave-0 unit-test compliance doesn't map cleanly), the same debt carried from v1.1. Behavioral coverage is strong (144+ tests green); the formal layer remains a process-doc gap.
- **Stale status strings accumulated** — 05/06 verification frontmatter still read human_needed after Phase 19 resolved A1/A2; the close had to reconcile them. Resolving upstream status when a later phase closes an item would avoid the cleanup.

### Patterns Established
- **Single-source the gate** — every gate addition (lint, UI/E2E, test-integrity) lands in `05-pr-quality-gate.md` only; workflows reference it, never fork it. The bounded self-fix loop and three terminal results wrap unchanged.
- **Committed-`.js` + freshness check** — author tooling in TS, compile to committed `.js`, gate on a rebuild-to-temp byte diff so the artifact provably can't drift from its source — the zero-host-dependency cross-platform model.
- **Safety carve-outs are never fully dialable off** — `test_integrity` is `warn|block` only (mirrors the prod-deploy hook's refuse-self-set); a trace-integrity floor the dial can't disable.
- **Tiered honesty for un-runnable checks** — Tier-1 deterministic oracles (authoritative) / Tier-2 gated live E2E (loud-skip) / Tier-3 human-only judgment (explicitly out of automation scope); each lane states whether it's authoritative or advisory.

### Key Lessons
1. Scope the verification/UAT-automation work *into* the milestone — a deferred "automate the live UATs later" became a whole reopened phase (19).
2. When a live assertion resists automation, question the assertion's *surface* (here, `--print` stdout vs on-disk artifacts) before spending more real-run budget.
3. Deepen personas by compression, not addition — judgment-per-token under a byte ceiling preserves the token economy that is grugops's whole cost model.
4. A pivot worth holding is worth ratifying as its own phase with a mechanical anti-drift gate, not sprinkling the new tech in piecemeal.

### Cost Observations
- Model mix: predominantly opus (model_profile `quality`).
- Scale: the largest milestone yet — 263 commits, +46,382/−4,686 across 278 files over 8 days (2026-06-09 → 2026-06-16).
- Notable: the TS migration (15) and gate convergence (16) were the heaviest content; Phase 19's two timed-out 420s live runs were the most expensive low-yield spend — resolved by waiving A3.

---

## Milestone: v1.1 — Install & Distribution

**Shipped:** 2026-06-08
**Phases:** 3 (7–9) | **Plans:** 14 | **Commits:** 92

### What Was Built
- Shared-location, two-root install architecture — read-only kit at `${GRUGOPS_HOME:-$HOME/.grugops}`, per-repo state in the target (`.grugops/`, `plans/`, `memory-bank/`)
- ~31-file kit/state path rewrite proven complete by a grep-to-zero build gate (`check-kit-refs.sh`)
- Two-root installer at sh/Node byte-parity (atomic kit copy, materialized absolute kit path, state seed without clobbering, `--target`/`--yes`/copy-default, self-checkout guard) + a two-root uninstall that preserves seeded state
- `--check` doctor (sh + byte-parity Node twin) and a two-root validator with NO `.` fallback (C3 guard), reconciled by a three-way resolution-parity assertion

### What Worked
- **Forced build order paid off** — freezing the ref spelling in Phase 7 before the installer (8) and verifier (9) meant the doctor/validator could key off a single frozen contract; nothing downstream churned the rewrite.
- **Mechanical gates over eyeballs** — the grep-to-zero gate (C1) and the unset-`$GRUGOPS_HOME` BAD fixture (C3) caught the exact class of silent regression the milestone existed to prevent.
- **sh/Node byte-parity as an explicit contract** — proving the two installers/doctors byte-identical across a fixture matrix removed an entire drift surface.
- **Honest verification loop** — Phase 9 verification found 3 blocker gaps; they were closed in a Wave-4 gap-closure pass and re-verified PASSED 5/5 rather than being waved through.

### What Was Inefficient
- **Nyquist formal validation never ran** across all three phases (draft/planned, tasks not executed) — behavioral coverage was strong (live test suites green) but the formal layer lagged, leaving a process-doc gap flagged at close.
- **Code-review found a parity *class*, not just instances** — 09-05 initially closed only the exact reported spellings (CR-01/CR-02); a follow-up remediation was needed to close the lexical `./..` collapse class. Fixing to the class the first time would have saved a round.
- **Carry-forward debt accumulated quietly** — WR-05 (packaging templates still grant `Agent`/spawn) rode from Phase 7 → 8 as an open warning. **Now closed:** the grant was dropped in Phase 8, a mechanical guard (`guard_wr05`) was added in Phase 10, and it was re-verified GREEN after the Phase-11 persona rewrite (retired, D-10). The lesson stands — carried-forward warnings need a hard owner (a mechanical guard + a named retirement phase), not just a note.

### Patterns Established
- **One rule, two homes** — a single resolution rule (`${GRUGOPS_HOME:-$HOME/.grugops}`) with an installer-materialized absolute path (standalone) or `${CLAUDE_PLUGIN_ROOT}` (plugin); no role/workflow/SKILL/AGENTS.md ever names `$GRUGOPS_HOME` in prose.
- **Kit vs state invariant marker** — a byte-identical marker block at canonical sites, gated mechanically, so the split can't silently drift.
- **Oracle + parity gate** — pick one implementation as the oracle (Node `install.mjs`) and prove the other (sh) byte-identical against it across the full matrix.

### Key Lessons
1. When a rewrite spans ~137 refs across ~31 files, a mechanical grep-to-zero gate is the only trustworthy net — eyeballs miss the one dangling ref.
2. Close the *class*, not the reported instance — a code-review finding about a trailing slash is usually a finding about path normalization in general.
3. A fail-closed default (`JSON.parse('null')` → "not a JSON object", unset kit root → exit 1) is worth a dedicated regression fixture; "it throws somewhere" is not fail-closed.

### Cost Observations
- Model mix: predominantly opus (model_profile `quality`).
- Notable: the verification → gap-closure → re-verify loop in Phase 9 added 2 plans but converted a "passed with open gaps" into an honest PASSED 5/5.

---

## Milestone: v1.0 — Full Agent Factory v2

**Shipped:** 2026-06-04 (retrospective written at v1.1 close)
**Phases:** 6 (1–6) | **Plans:** 34 | **Commits:** 206

### What Was Built
- The complete Agent Factory v2 spec — 16 role prompts (Orchestrator + 10 core + 5 enterprise), 14 lifecycle/ceremony/enterprise workflows with dual cadence and the bounded backpressure quality gate
- Shared I/O contracts (handoffs, 10 checklists, minimal memory-bank), the WIP board + traceability/NFR/metrics state plane, stable ID schemes
- Per-tool adapters for all five host CLIs, both Claude distribution forms, idempotent installers, the mechanical PreToolUse prod-deploy guard, the stdlib-only structure validator, brand/legal collateral, and an end-to-end idea→PR dogfood

### What Worked
- **Bottom-up dependency ordering** — freezing the shared vocabulary first (config fields, board columns, IDs) meant every later file cited names that never moved.
- **Single-source role text + thin adapters** — authoring role text once and pointing five tools at it avoided drift across the toolchain.
- **No-fabrication discipline** — `UNKNOWN - verify` command slots and a validator that never fakes a pass kept the trace honest from day one.
- **Dogfood as the acceptance gate** — running a real ticket idea→PR surfaced the install-resolution pain that defined the entire next milestone.

### What Was Inefficient
- **v1.0 was never formally closed** — phases continued straight into v1.1 (Phase 7) without archiving, so v1.0's milestone record had to be reconstructed retroactively at the v1.1 close.
- **Several SUMMARY one-liners left empty** — a hygiene gap that made retroactive accomplishment extraction harder.
- **DOG-02's live-CC half** couldn't be agent-run and was deferred — correct, but it left a long-lived "pending human" item.

### Patterns Established
- **The role is the intelligence; the workflow is the guardrail; the handoff is the memory; the board is the state; the gate is the backpressure.**
- **Two voices** — caveman voice in role prompts; clear professional English for security, compliance, money, and legal.
- **Mechanical safety over prompt safety** — a PreToolUse hook that fails closed, not a prompt that asks nicely.

### Key Lessons
1. Close each milestone as it ships — skipping the archive forces a retroactive reconstruction later.
2. Fill the SUMMARY one-liner at plan close; it's the cheapest source of milestone accomplishments and audit evidence.
3. A real dogfood is worth more than any number of illustrative examples — it found the pain the whole next milestone fixed.

### Cost Observations
- Model mix: predominantly opus (model_profile `quality`).
- Notable: the largest single diff was the dogfood (out-of-repo sample tree, 408 files in one plan).

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Commits | Phases | Plans | Key Change |
|-----------|---------|--------|-------|------------|
| v1.0 | 206 | 6 | 34 | Bottom-up build of the full spec; dogfood as acceptance gate |
| v1.1 | 92 | 3 | 14 | Forced build order + mechanical gates (C1 grep-to-zero, C3 fail-closed); sh/Node byte-parity contract |
| v1.2 | 263 | 10 | 38 | Foundation-first guards + config-dial; token-economy persona overhaul; TypeScript tooling pivot (committed-`.js` + freshness); converged single-source §14 gate; honest Tier-1/2 auto-UAT |
| v2.0 | 339 | 7 | 44 | Architecture pivot to a decentralized shared verified context; handoffs deleted grep-to-zero; parallel agents + lock-free queue; **adversarial closure doctrine** (structural fix + ≥2 independent red-teams + self-repro) after 13 green-suite-insufficient catches |
| v2.1 | 2912 | 13 | 453 | Derived kit sets + generated adapters; controlled-language gates; dials; guard retired for git-host floor + ask rules; per-agent installer; **four-round gap-closure cap with recorded human closes** (7 of 13 phases) |
| v3.0 | 1396 | 10 | 182 | One state-path authority, per-record files and byte budgets; data-conserving migrate; Tech Lead + three engineer levels; plain-English roles; **deferred-item triage at the audit and an inserted P1 closure phase before the close** |
| v3.1 | 1069 | 6 | 136 | Read-only pinned upstream source and build requests; parameterized consultant; native sub-agents on every host; npm package with CI release and human-approved stage; **a human-chosen delivery setting for how work lands** |

### Cumulative Quality

| Milestone | Live Test Suites | Audit Status | Zero-Dep Additions |
|-----------|------------------|--------------|--------------------|
| v1.0 | validator self-test, guard.test.sh, install.test.sh, check-structure.sh | (not formally audited) | validator (stdlib-only), guard (pure-Node) |
| v1.1 | install.test.sh 18/18, validate.test.sh 18/18, two-root 12/12, check-kit-refs green | `tech_debt` (8/8 reqs, no blockers) | doctor (sh + Node), two-root validator |
| v1.2 | Vitest suite 144+ green (install, validator, ASVS, guards, UAT oracles, catalog, freshness) + foundation-guards aggregator | `tech_debt` (34/35 reqs, 7/7 integration seams, no blockers) | TS tooling → committed-`.js` + freshness (zero host runtime deps); test-integrity checker; catalog generator + freshness gate; Tier-1 UAT oracles |
| v2.0 | Vitest 794 passed / 1 skipped (30 files) + foundation-guards, kit-refs, uat-oracles, freshness ×3, typecheck — all exit 0; `windows-latest` leg red on 3 files (harness/fixture, **zero in the v2.0 substrate**) | `tech_debt` (28/28 reqs, 8/8 integration boundaries, 7/7 Nyquist, no blockers) — closed `override_closeout` | `context-io` / `claim` / `compactor` substrate; admission guard + stdio MCP server; dual-path equivalence oracle; `freshness:context` + `freshness:traceability` gates — all zero host runtime deps |
| v2.1 | Vitest (e2e excluded) + foundation guards, freshness, kit-refs, banned-claims, claim-anchors, catalog, uat-oracles — all exit 0 at close; windows-latest red (out of scope, D-25); live e2e capture lane `fail` | `gaps_found` (52/64 reqs, 6/6 integration, 0 broken) — closed `override_closeout`, gaps accepted | board projector + dashboard, model/effort resolver, host registry, per-agent installer, checkpoint ask-rule writer — zero host runtime deps |
| v3.0 | Vitest (e2e excluded) + foundation guards, freshness gates, state-paths, story-docs, claim registry — ubuntu CI green at close (run 44882392482); windows-latest red (260 ledger rows, deferred) | `tech_debt` (51/51 reqs, 11/12 integration links, 3/4 flows; verification 36–43 stale) | `state-check.js`, `trace-render.js`, `state-roll.js`, `note.js` host runnables (builtins only) |
| v3.1 | Vitest (e2e excluded) + foundation guards, freshness gates, version agreement, claim anchors, role rules, packed-install round trip on ubuntu and windows-latest — ubuntu test and packed-install jobs green at close (run 49498084134); windows-latest unit tests red (deferred) | `tech_debt` (56/56 reqs, 8/9 integration, 3/3 flows) | `upstream.js` host runnable; npm bin launcher (no runtime deps) |

### Top Lessons (Verified Across Milestones)

1. **Mechanical gates beat eyeballs and prompts** — the prod-deploy hook (v1.0) and the grep-to-zero / fail-closed gates (v1.1) are the load-bearing safety, not the prose.
2. **Never fabricate** — `UNKNOWN - verify`, honest deferral of un-runnable items (DOG-02), and re-verifying after gap closure kept the trace trustworthy across both milestones.
3. **Close milestones promptly** — v1.0's skipped archive cost a retroactive reconstruction; do the close as part of shipping. Corollary (v1.2): scope the verification/UAT-automation *into* the milestone — deferring it reopened v1.2 as a whole new phase (19).
4. **Make tooling drift impossible, not just unlikely** — the committed-`.js` + freshness check (v1.2) is the same move as the v1.1 sh/Node byte-parity contract: pick one source of truth and gate mechanically on a byte diff so the artifact provably can't drift. v2.0 generalized this to *logic*: one authority per predicate, because two code paths deciding the same question will diverge and the divergence is the exploit.
5. **A green suite is a precondition, never proof, for a safety invariant** (v2.0, learned 13 times) — closure requires a structural fix, ≥2 *independent* red-teams, and reproduction of the bypass. Corollary: price those rounds into the phase estimate, or the phase will look like a 4× overrun when it was correctly-costed work all along.
6. **Prefer the honest negative** — v2.0's best result was an evidence gate refusing to retire a waiver, and its headline cost claim staying `UNKNOWN - verify`. A mechanism that declines to do the convenient thing is the one worth trusting; a number borrowed from someone else's benchmark is the fabrication the trace exists to prevent.
7. **Move enforcement to the system of record** (v2.1) — the shell-command guard could not be closed by parsing; the git host sees every merge and deploy. Cap gap-closure at four rounds and close by recorded human decision rather than looping.
8. **Keep main green and reports fresh** (v3.0) — a red CI that becomes normal and a `passed` report that later phases outdate both hide regressions. Re-run what a later phase touched before the audit, and never let tests depend on paths the archive moves.
9. **Check release text before the tag** (v3.1) — a published version cannot be edited. Put the code review of release notes and docs ahead of the tag, and give re-running stale verification a step in the flow, since a lesson recorded only in a retrospective did not change what v3.1 did.
