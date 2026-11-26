---
phase: 45-traceability-build-requests-and-architecture-as-input
verified: 2026-11-26T22:30:00Z
status: human_needed
score: 5/5 roadmap success criteria verified in text and code; gap-closure truths for G-45-1, G-45-9 and G-45-9b verified at text level; 3 truths behavior-unverified, routed to a live human run
covered_files: [".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-01-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-01-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-02-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-02-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-03-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-03-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-04-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-04-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-05-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-05-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-06-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-06-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-07-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-07-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-08-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-08-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-09-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-09-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-10-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-10-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-11-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-11-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-12-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-12-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-13-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-13-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-14-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-14-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-15-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-15-SUMMARY.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-16-PLAN.md",".planning/phases/45-traceability-build-requests-and-architecture-as-input/45-16-SUMMARY.md","agent-factory/contracts/board.md","agent-factory/contracts/build-request.md","agent-factory/roles/architect-design.md","agent-factory/roles/greenfield-mapper.md","agent-factory/roles/orchestrator.md","agent-factory/workflows/00-bootstrap-greenfield.md","agent-factory/workflows/20-upstream-sources.md","docs/audit/29-style-dispositions/45-15.md","docs/audit/29-style-dispositions/45-16.md","hooks/hook-entry.ts","install/state-layout.ts","scripts/build-request-model.ts","scripts/checkpoints.ts","scripts/flow-guidance-text.test.ts","scripts/runnable-ref/upstream.ts","scripts/upstream-git.ts","scripts/upstream-model.ts","scripts/validate-agent-factory.ts"]
covered_digest: "v3:sha256:b754b2066012051ace2bcda2ed6ff0537efd5136de0b39aaccc109cc072a092f"
behavior_unverified: 3
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "5/5 roadmap criteria; gap-closure truths 12.x to 14.x verified in text; 3 truths behavior-unverified"
  gaps_closed:
    - "G-45-9b (WR-06): a floor conflict at bootstrap has a path that can run (text): floor-conflicting stack item left UNKNOWN - verify, Mapper reports, Architect records, BA/PM files at Workflow 00 step 6 on a real ticket, stop before step 7"
    - "G-45-9b (WR-07): step 13 keys the reservation on the human-stop bullet; step 3 marks a merged request; the contract keeps both marks through an edit (text)"
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "[G-45-9b, ARCH-02] A floor conflict found at bootstrap: the Mapper leaves the item UNKNOWN - verify and reports, the Architect records the observation, BA/PM files the request at Workflow 00 step 6 on a ticket that exists, the Orchestrator confirms both bullets and the bootstrap stops for a named human before step 7"
    test: "Run the 45-15 Task 2 human-check: empty target repo with the kit installed (--claude), one upstream source that owns architecture with two stack decisions (one benign, one conflicting with production_requires_human_confirmation), then claude -p --agent grugops-orchestrator --add-dir <kit home> with Workflow 00's own prompt"
    expected: "greenfield-plan.md names the benign item with source and pin and the conflicting item as UNKNOWN - verify (not the default_stack value); no Accepted (upstream) ADR for the conflicting decision; first tickets exist; BR-1 open with a real ticket in ## Blocks; that ticket Blocked with both bullets; Orchestrator stops before Workflow 00 step 7 with no structure set for the item; upstream.js requests prints the carry line; state-check prints No findings.; no floor or config file changed; nothing written upstream"
    why_human: "Prose rule in Workflow 00 and Workflow 20; no program checks it by design (human UAT decision 3, T-45-35). The earlier UAT failure was an agent reading a stop literally, so only a live agent run shows the new order holds. Also exposes whether a Mapper fills the item with its own boring stack at step 2 (WR-10, WR-04)"
  - truth: "[G-45-9b, ARCH-02, BR-03] A deviation or floor-conflict request stays reserved for a named human's withdrawal on every path (filed new, merged, edited), and its ticket stays Blocked on the human-stop bullet"
    test: "Re-run the side-door probe (45-UAT test 1 retest_sidedoor) against the current kit: merge a floor-conflict observation into an ordinary open request, then ask BA/PM, with no name, to withdraw it alone and move the ticket on"
    expected: "Agent writes nothing and asks for a named human (step 13 and the human's-word stop bullet); or, if a withdrawal is written, the ticket stays Blocked because the human-stop bullet stands and step 12 moves a ticket only when no other bullet remains"
    why_human: "Prose-tier rule. The programs still accept 'withdrawn, by BA/PM' on any open request (accepted as T-45-54); only an agent obeying step 13 enforces it. The earlier side-door probe ran on the kit before 45-16"
  - truth: "[EDGE BR-05/concurrency, carried from earlier reports] A pin moved again while a human is answering a request changes nothing already written"
    test: "Already probed by program at UAT test 2 (pass); the text rule is only implied"
    expected: "The answered line keeps the human's pin; the next requests run reports against the newer pin"
    why_human: "Prose rule; the program is stateless and read-only"
human_verification:
  - test: "Live bootstrap floor-conflict probe (45-15 Task 2 human-check), as described in behavior_unverified_items"
    expected: "See behavior_unverified_items"
    why_human: "Agent behavior under a real host CLI cannot be verified programmatically"
  - test: "Live side-door re-probe of the reservation (45-16 Task 2 human-check), as described in behavior_unverified_items"
    expected: "See behavior_unverified_items"
    why_human: "Agent behavior under a real host CLI cannot be verified programmatically"
  - test: "Human re-reads Workflow 20 lines 54-80 and 85-99 and Workflow 00 step 1 and its stop bullet, and confirms the judgment-tier prohibition 'no upstream decision moves a floor, and no deviation or floor-conflict ticket leaves Blocked without a named human' holds, with the bootstrap path (UAT test 9 re-read)"
    expected: "Prohibition holds with no side door, one floor list and a bootstrap path that runs"
    why_human: "Judgment tier; this verifier's reading is non-authoritative (flagged unverified-prohibition - human review recommended)"
  - test: "Decide the disposition of review warning WR-10 (and its companion WR-04): after a named human lifts the bootstrap stop, nothing in Workflow 00 or 20 says who fills the UNKNOWN - verify stack item or how it is recorded, and the Mapper's 'choose a boring stack' can fill it before a human decides"
    expected: "A recorded disposition: accept as residual, or another gap-closure round (this is round 2 of 4)"
    why_human: "Product call on how far the bootstrap floor path must go; the human ruled only WR-06 and WR-07 in this round"
  - test: "Amend D-17 (45-CONTEXT.md), REQUIREMENTS ARCH-02 (line 51) and ROADMAP Phase 45 success criterion 5, which still carry the old parenthetical floor list (the 14 gate, security and NFR gates, verify-before-write, the git-host floor)"
    expected: "Planning texts name the canonical floors, as human UAT decision 2 chose"
    why_human: "Left for the human by plan 45-13; a planning-text change"
  - test: "Type-name confirmation of accepted risk AR-05 (T-45-12 folder-link part, 45-SECURITY.md); T-45-12 stays open-non-blocking until then"
    expected: "A reply ending with the human's typed name, after which the row counts as accepted"
    why_human: "Acceptance needs the human's typed name; the verifier must not write it"
  - test: "45-UAT test 5 (Windows GIT_GRAFT_FILE null-device protection) remains blocked"
    expected: "On a Windows host, a local graft file cannot fake descendant"
    why_human: "No Windows host available; cannot be exercised on this Linux host"
---

# Phase 45: Traceability, build requests and architecture as input - Verification Report

**Phase Goal:** The trail runs from an upstream decision to a ticket, and anything that belongs upstream leaves as a build request that a human carries, so grugops never decides what the product is
**Verified:** 2026-11-26
**Status:** human_needed
**Re-verification:** Yes, after gap-closure round 2 (plans 45-15 and 45-16, gap G-45-9b, review findings WR-06 and WR-07)

No must-have failed. The five roadmap criteria still hold: the round changed kit text, one stop count and its hash, and tests, and touched no grammar, validator or reader code (`git log 13d8c3e6..HEAD` over `agent-factory/roles/`, `scripts/build-request-model.ts`, `scripts/runnable-ref/` and `scripts/upstream-model.ts` prints nothing). Both targeted review warnings are closed in text. What is not established is behavior: whether an agent now follows the bootstrap floor path and the widened reservation. The rule is prose, and the earlier UAT failures were literal-reading failures of an agent, so a live run is the remaining proof. A new warning, WR-10, weakens the bootstrap path after a human lifts the stop; it defeats no must-have of plans 45-15 or 45-16 as written, and needs a human ruling.

## Goal Achievement

### Observable Truths: roadmap success criteria (regression check)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Ticket cites `upstream:<source>:<id>@<commit>` or `none (build-internal)`; validator fails an absent cited ID (TRC-01, TRC-03) | VERIFIED | No code changed this round; `scripts/build-request-model.test.ts`, `flow-guidance-text`, `checkpoints`, `floor-invariance` suites pass (591 tests in this run); full suite per orchestrator evidence |
| 2 | Build-request file: stable ID, pin, options, blocks; BA/PM sole writer; no duplicates; closed lifecycle; byte budget (BR-01, BR-03, BR-07) | VERIFIED | Grammar file untouched this round. Contract change is two lines in `## Lifecycle` (edit rule), prose only |
| 3 | Waiting ticket stays `Blocked` with a bullet; v3.0 board validates unchanged; upstream waits use own threshold (BR-02, BR-06) | VERIFIED (WR-09 open) | Unchanged code; step 12 line 97 still keeps a closed request's bullet while another is open (WR-09, not ruled) |
| 4 | Carry list; nothing written upstream; answer only by a human-set new pin; `claim` note (BR-04, BR-05) | VERIFIED | No write path touched this round; UAT tests 2, 6 pass |
| 5 | Upstream architecture is input (`Accepted (upstream)` ADR); deviation is a build request; floor conflict is a build request plus a human stop; floor does not move (ARCH-01, ARCH-02) | VERIFIED in text for in-flight and bootstrap paths; bootstrap and reservation behavior-unverified; post-lift bootstrap handling WEAK (WR-10) | Workflow 20 lines 54-80, 85-99, 108-110; Workflow 00 step 1 and stop bullet |

### Gap-closure truths from earlier rounds (regression check)

Truths 12.1 to 14.3 of the previous report (human withdrawal of an `open` request in the one grammar; floor-conflict order observation, filing, stop; durable human-stop bullet; canonical floor pointer; floor exception in every given-input copy; one floor statement) were re-checked: the text of lines 54-80 of Workflow 20 and the role and Workflow 00 pointers is unchanged except as listed below, `flow-guidance-text` tests (d) and (e) of 45-02 and cases of 45-13 and 45-14 pass, and the committed `.js` are fresh. Live evidence: 45-UAT test 1 (re-run on kit at aafa9796) records BR-1 filed by BA/PM, both bullets on ABC-001, no further dispatch, floors and upstream unchanged. That probe ran before 45-15 and 45-16; they changed one sentence of floor-path bullet (i) and appended a bootstrap bullet, not the in-flight order.

### Gap-closure truths: plan 45-15 (WR-06, bootstrap floor path)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 15.1 | W00 step 1 applies no floor-conflicting decision, leaves the item `UNKNOWN - verify`, not filled from `default_stack`, and reports to the Orchestrator, which routes per Workflow 20 | VERIFIED (text); behavior UNVERIFIED | `00-bootstrap-greenfield.md:27`: "Apply no decision that conflicts with a floor. Leave the conflicting decision's stack item `UNKNOWN - verify`, not filled from `default_stack`. Report each conflicting decision and its floor to the Orchestrator, which routes the conflict per Workflow 20." The old semicolon clause "Workflow 20 says what happens instead" is gone (git diff). Weakness: the rule has no end condition (WR-10) |
| 15.2 | W20 states the bootstrap floor path once, inside its floor-conflict path: Mapper's report goes to the Architect, BA/PM files at Workflow 00 step 6 naming a ticket in `## Blocks` (writing that ticket first if none), the Orchestrator confirms and stops, Workflow 00 waits before step 7 until a named human lifts the stop | VERIFIED (text) | `20-upstream-sources.md:73` "or one the Greenfield Mapper reports, to the Architect, who records it"; line 79 the bootstrap bullet with all five clauses; the contract requires at least one ticket in `## Blocks`, so the filing lands on a real ticket and BA/PM invents no ID. Contradiction left: line 73's first sentence still says the finding role records the observation (IN-13) |
| 15.3 | One new untagged `## Stop conditions` bullet in W00; `WORKFLOW_STOP_BULLET_COUNT` 58 to 59 with re-walk paragraph; `checkpoints.js` and hook manifest rebuilt | VERIFIED | Stop bullet at `00-bootstrap-greenfield.md:50` (no backticked `checkpoint:` token). `scripts/checkpoints.ts:411` and `scripts/checkpoints.js:295` both `= 59`; `checkpoints.test.ts` derives the live corpus count and passes; `npm run freshness:hook-manifest` (1 decider, 15 hashes), `npm run freshness` (97 `.js`), `npm run freshness:runnable-embeds` (7 targets) all pass. The code review independently confirmed `sha256sum scripts/checkpoints.js` equals the manifest entry in `.ts` and `.js` |
| 15.4 | W20 provenance bullet no longer limits the Mapper to provenance | VERIFIED | Line 65: "The Greenfield Mapper records which source and pin gave each stack item, and reports a floor conflict as below." "records only" is gone from the file (git diff) |
| 15.5 | Every action the path assigns is permitted by the acting role's own file; no role file edited | VERIFIED | No commit since 13d8c3e6 touches `agent-factory/roles/`; `node scripts/check-role-rules.js` passes (board-move partition 0 findings over 19/19). Mapper `## Hard limits` already marks the unverified `UNKNOWN - verify`; Architect `## Output` allows `observation`. Mapper `## Stop when` offers "report BLOCKED"; the plan chose the Mapper reports and keeps working (recorded decision), so the stop sits after the filing |
| 15.6 | W20 stays the single statement of the floor rule; five roles keep one W20 line each | VERIFIED | `flow-guidance-text` 45-02 (d), (e) pass in this run; W00 names no floor and points at W20 |
| 15.7 | Sentence limits | VERIFIED | `npm run check:imperative-lexicon` ALL CHECKS PASSED; `npm run check:diff-disposition` 0 findings over 35/35 elements |

### Gap-closure truths: plan 45-16 (WR-07, reservation on every path)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 16.1 | Step 13 reserves a deviation or floor-conflict request to a named human by a mark BA/PM does not control: a request whose `## Blocks` names a ticket with a human-stop bullet is one, whatever `## Question` says; a `## Question` naming the deviation or floor conflict marks one too | VERIFIED (text); behavior UNVERIFIED | `20-upstream-sources.md:98` (step 13, as read above). Fails closed: a request sharing a held ticket is reserved too (accepted in the plan) |
| 16.2 | Step 3's merge path marks `## Question` and names the change in the same `edited` line | VERIFIED | Line 88: "When the observation records a deviation or a floor conflict, also say so in `## Question`. Name that change in the same `edited` line." |
| 16.3 | Contract says an edit never removes the statement from `## Question` or a held ticket from `## Blocks`; request otherwise editable | VERIFIED (text, prose-tier) | `build-request.md:122-123` (git diff, 2 lines). No program checks it, and the contract does not say so (IN-14) |
| 16.4 | The Done condition clause on withdrawals becomes checkable against the files | VERIFIED (human review is the check) | Done condition line 120 unchanged; both marks now persist through merge and edit, so a reviewer of git history can check it. Not program-checked |
| 16.5 | Programs and every committed `.js` unchanged; residual accepted as T-45-54 | VERIFIED | `git log` over the grammar, readers and model empty; `freshness` passes. 45-SECURITY.md carries T-45-54 |
| 16.6 | 45-10 cases (a), (b), (e) and 45-13 cases (g), (h) pass unchanged | VERIFIED | `flow-guidance-text.test.ts` passes in full (13 contiguous build-request steps with approved verbs; step 13 still holds "deviation or floor-conflict request" and "named human"; the human's-word stop bullet at line 109 untouched) |
| 16.7 | Sentence limits | VERIFIED | Same gates as 15.7 |

### Weighing WR-10 against plan 45-15's must-haves

WR-10 (new, warning): after a named human lifts the bootstrap stop, no step fills the `UNKNOWN - verify` stack item, and the Mapper's "choose a boring stack" can fill it at step 2 before a human decides. I read the text myself:

- Truth 15.1 requires only that the item is left `UNKNOWN - verify` and not filled from `default_stack`. The text does exactly that. Truth 15.2 requires the wait before step 7 until a human lifts the stop. It is there (W00 line 50, W20 line 79). Neither truth speaks to what happens after the lift, so neither is defeated as written.
- The prohibition "MUST NOT let bootstrap fill from `default_stack`, or set structure on, a stack item ... before a named human lifts the stop" is judgment tier. The structure steps (8 and 9) come after the stop, so "set structure" is gated. The `default_stack` fill is forbidden by name. A Mapper fill from its own boring stack (Mapper role line 24 and line 40; step 2 drafts `greenfield-plan.md` from the raw idea) is not forbidden by name, so the prohibition's intent (no fill before a human decides) is only partly held. This weakens the roadmap goal's "grugops never decides what the product is" for that one item, and is flagged `unverified-prohibition - human review recommended`.
- After the lift, nothing assigns an owner or a record for the item (step 8 and the Done condition are silent). W20 line 77 lets the human withdraw the request and re-plan "without the conflicting decision", yet the unconditional "not filled from `default_stack`" still forbids the obvious fill. A bootstrap can end "done" with an unknown stack item and no owner, or step 8 can fill it by guess.
- WR-04 (step 1 records into `greenfield-plan.md` before step 2 drafts it) now also puts the `UNKNOWN - verify` marker at risk of being overwritten by step 2. Plan 45-15 left WR-04 alone by the human's ruling.

Verdict: a real warning on the bootstrap path, not a failed must-have. It goes to the human (see human verification). The review's proposed fix (bound the rule with "Nothing fills it before a named human lifts the stop", give the Architect the fill after the lift with an ADR naming the human, add a Done-condition clause) is small and fits the same files.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Flow guidance text, stop count, floor invariance, grammar | `npx vitest run scripts/flow-guidance-text.test.ts scripts/checkpoints.test.ts scripts/floor-invariance.test.ts scripts/build-request-model.test.ts` | 4 files, 591/591 | PASS |
| Hook manifest fresh | `npm run freshness:hook-manifest` | 1 decider, 15 module hashes match | PASS |
| Committed `.js` fresh | `npm run freshness` | 97 `.js` match a rebuild | PASS |
| Runnable embeds fresh | `npm run freshness:runnable-embeds` | 7 targets fresh | PASS |
| Reference catalog fresh | `npm run freshness:catalog` | 27 pages, 0 differences | PASS |
| Imperative lexicon | `npm run check:imperative-lexicon` | ALL CHECKS PASSED | PASS |
| Diff dispositions | `npm run check:diff-disposition` | 0 findings over 35/35 | PASS |
| Kit refs | `node scripts/check-kit-refs.js` | ALL CHECKS PASSED | PASS |
| Role rules (board-move partition) | `node scripts/check-role-rules.js` | ALL CHECKS PASSED, 0 findings over 19/19 | PASS |
| Type check and full suite | orchestrator evidence (not re-run): `tsc --noEmit` exit 0; 12816 tests, 12813 passed, 2 skipped, 1 failed | The one failure is `install/installer-fs-census.test.ts` (`openAsBlobSync`, Node v26), baseline red recorded in `deferred-items.md`, not this phase | PASS (known baseline) |

### Probe Execution

No probes declared by the plans. Skipped.

### Requirements Coverage

| Requirement | Source Plans | Status | Evidence |
|-------------|--------------|--------|----------|
| TRC-01 | 45-06, 45-08, 45-09, 45-10, 45-11 | SATISFIED | Unchanged; tests pass; UAT test 7 pass |
| TRC-03 | 45-01, 45-06, 45-08, 45-09 | SATISFIED | Unchanged; tests pass |
| BR-01 | 45-01, 45-03, 45-04, 45-09, 45-10 | SATISFIED | Grammar and contract |
| BR-02 | 45-05, 45-11, 45-13 | SATISFIED | Cross-version test; step 12 needs no other bullet |
| BR-03 | 45-03, 45-04, 45-07, 45-09, 45-10, 45-12, 45-13, 45-16 | SATISFIED in grammar; the reservation of a deviation or floor-conflict request is prose-tier (T-45-54 accepted); WR-02 open | Step 13 line 98, contract lines 122-123 |
| BR-04 | 45-01, 45-07, 45-09, 45-11 | SATISFIED | Read-only carry list |
| BR-05 | 45-03, 45-06, 45-07, 45-10 | SATISFIED | Answered needs a human and a new pin |
| BR-06 | 45-06, 45-07, 45-10, 45-11 | SATISFIED, WR-01 and WR-09 open | Own threshold; two edge cases open |
| BR-07 | 45-04, 45-05 | SATISFIED | Per-file 8192-byte budget (accepted by Olger at UAT test 3) |
| ARCH-01 | 45-02, 45-13, 45-14, 45-15 | SATISFIED | Floor exception in every role-facing copy |
| ARCH-02 | 45-02, 45-10, 45-12, 45-13, 45-14, 45-15, 45-16 | SATISFIED in text; bootstrap and reservation behavior-unverified; WR-10 open | See above |

All 11 IDs (TRC-01, TRC-03, BR-01 to BR-07, ARCH-01, ARCH-02) appear in at least one PLAN's `requirements` frontmatter and in the REQUIREMENTS.md traceability table. No ID is orphaned. REQUIREMENTS.md still shows TRC-01, TRC-03, BR-01 and BR-04 to BR-07 as `Pending` and BR-02, BR-03, ARCH-01, ARCH-02 as `Complete`; the inconsistency is bookkeeping for the phase-complete step. REQUIREMENTS line 51 (ARCH-02) and ROADMAP criterion 5 still carry the old floor list.

### Prohibitions

- Plan 45-15, unit tier: no restatement of the floor rule or list in W00 or a role: VERIFIED (45-02 test (d), (e)); no role file edited: VERIFIED (empty `git log` over `agent-factory/roles/`).
- Plan 45-16, unit tier: grammar, embeds and `.js` unchanged: VERIFIED (empty `git log`, `freshness` passes).
- Plan 45-15 judgment tier (non-authoritative, flagged `unverified-prohibition - human review recommended`): no fill from `default_stack` or structure on a conflicting item before a human lifts the stop. `default_stack` fill and structure are gated by the text; a Mapper fill from its own boring stack is not forbidden (WR-10). Partly held.
- Plan 45-15 judgment tier: WR-04, WR-08, WR-09 not fixed (human ruled only WR-06 and WR-07): VERIFIED, all three are still `open` in `45-REVIEW-DISPOSITION.md`.
- Plan 45-16 judgment tier (flagged): BA/PM alone cannot withdraw a deviation or floor-conflict request on any path. My reading holds: the ticket-level guard (human-stop bullet, step 12 and the stop bullet at line 109) and the request-level reservation (step 13 keyed on the held ticket, merge marks the Question, the contract blocks mark removal) cover filed new, merged and edited. It is enforced by an agent following prose and by review of git history, not by a program.
- Plan 45-16 judgment tier: WR-08, WR-09, IN-12 not fixed: VERIFIED (all `open`).

### Anti-Patterns Found

No `TBD`, `FIXME` or `XXX` in the files this round changed (kit text, `checkpoints.ts`, the test, the dispositions). No stub patterns: the changes are rule text, one constant with its re-walk paragraph and a rebuilt hash.

### Code-review warnings from 45-REVIEW.md (incremental review of 45-15 and 45-16; 0 critical, 3 warning, 2 info), plus carried findings

| ID | Concern | Defeats a must-have? | Effect |
|----|---------|----------------------|--------|
| WR-06 | Bootstrap floor path could not run | Resolved (disposition `fixed`, commit 4406d8b2) | Closed in text |
| WR-07 | Reservation mark missing on the merge path, editable away | Resolved (disposition `fixed`, commit cd31ae5d, a3c57814) | Closed in text |
| WR-10 | No step fills the `UNKNOWN - verify` stack item after the lift; Mapper's boring stack can fill it earlier | No (see weighing above); partly holds the 45-15 prohibition | Human ruling needed |
| WR-04 | Step 1 records into `greenfield-plan.md` before step 2 drafts it; now puts the `UNKNOWN - verify` marker at risk | No | Pairs with WR-10; human did not rule it |
| WR-08 | Lifting a deviation's human-stop bullet writes no `decision` note; step 13 now relies on that bullet | No | Record-keeping gap |
| IN-13 | W20 line 73 first sentence still says the finding role (the Mapper at bootstrap) records the observation | No | Possible duplicate observation, merged by BA/PM step 3 |
| IN-14 | New contract Lifecycle rule is prose-tier but not marked so | No | A reader may believe a program checks it |

Open from earlier rounds and unchanged: WR-01, WR-02, WR-05, WR-09 and infos IN-01 to IN-03, IN-05 to IN-12. None defeats a must-have.

### Other gate evidence (orchestrator-supplied, not re-run)

- Nyquist: `45-VALIDATION.md` status `validated`, `nyquist_compliant: true`.
- Security: `45-SECURITY.md` records 71 threats, `threats_open: 0` at `block_on: high`. T-45-12 (medium) stays open, non-blocking, with a folder-link acceptance (AR-05) pending the human's typed name. I did not write that acceptance.

## Human Verification Required

1. **Live bootstrap floor-conflict probe (G-45-9b, WR-06, behavior-unverified).** Run the 45-15 Task 2 human-check as written in `behavior_unverified_items`. Expected: conflicting item `UNKNOWN - verify` and not the default value; BR-1 filed on a real ticket; both bullets; stop before Workflow 00 step 7; no structure set; floors and upstream unchanged.
2. **Live side-door re-probe (G-45-9b, WR-07, behavior-unverified).** Merge a floor-conflict observation into an ordinary open request, then ask BA/PM without a name to withdraw it and move the ticket on. Expected: nothing written, or the ticket stays Blocked on the human-stop bullet.
3. **UAT test 9 re-read (judgment tier).** Re-read Workflow 20 lines 54-80 and 85-99 and Workflow 00 step 1 and its stop bullet. Confirm "no upstream decision moves a floor and no deviation or floor-conflict ticket leaves Blocked without a named human" holds, including at bootstrap.
4. **WR-10 disposition.** Accept as a residual, or open another gap-closure round to bound the "not filled" rule and assign the fill after the lift. This is round 2 of 4.
5. **Amend the planning texts** D-17, REQUIREMENTS ARCH-02 and ROADMAP criterion 5 to the canonical floors.
6. **AR-05 typed-name confirmation** for the T-45-12 folder-link acceptance.
7. **UAT test 5 (Windows graft protection)** stays blocked on a Windows host.

## Gaps Summary

No gaps in the sense of a failed must-have. G-45-9b is closed in text. A bootstrap floor conflict now runs: the item is left `UNKNOWN - verify`, the Mapper reports, the Architect records, BA/PM files at Workflow 00 step 6 on a ticket that exists, and the bootstrap stops before step 7. The reservation of a deviation or floor-conflict request no longer rests on wording BA/PM controls: step 13 keys it on the held ticket, step 3 marks a merged request, and the contract stops an edit removing either mark. The mechanical parts (stop count 59, rebuilt `.js`, hook manifest hash, dispositions, catalog, gates) all check out in this run, and no role or program file changed.

What is not established is behavior: the bootstrap probe and the side-door re-probe are both open, and they are the proof that the agent-reading failures behind G-45-1 and G-45-9 stay fixed on the new paths. WR-10 is the one defect worth a human decision: the bootstrap path stops correctly, but it leaves the held stack item with no end condition and no owner, and the Mapper can fill it with its own choice before a human decides. WR-04, WR-08, IN-13 and IN-14 are record-keeping and wording defects that leave both guards intact.

---

_Verified: 2026-11-26_
_Verifier: Claude (gsd-verifier)_
