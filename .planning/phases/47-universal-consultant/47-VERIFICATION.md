---
phase: 47-universal-consultant
verified: 2026-12-06T17:30:00Z
status: gaps_found
score: 8/10 must-haves verified
covered_files:
  - ".agents/agents/grugops-orchestrator.md"
  - ".planning/phases/47-universal-consultant/47-01-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-01-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-02-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-02-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-03-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-03-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-04-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-04-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-05-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-05-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-06-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-06-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-07-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-07-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-08-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-08-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-09-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-09-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-10-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-10-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-11-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-11-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-12-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-12-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-13-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-13-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-14-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-14-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-15-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-15-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-16-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-16-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-17-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-17-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-18-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-18-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-19-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-19-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-20-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-20-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-21-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-21-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-22-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-22-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-23-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-23-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-24-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-24-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-25-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-25-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-26-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-26-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-27-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-27-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-28-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-28-SUMMARY.md"
  - ".planning/phases/47-universal-consultant/47-29-PLAN.md"
  - ".planning/phases/47-universal-consultant/47-29-SUMMARY.md"
  - "agent-factory/roles/architect-design.md"
  - "agent-factory/roles/ba-pm.md"
  - "agent-factory/roles/consultant.md"
  - "agent-factory/roles/designer.md"
  - "agent-factory/roles/software-engineer.md"
  - "agent-factory/roles/tech-lead.md"
  - "agent-factory/workflows/19-consult.md"
  - "agent-factory/workflows/20-upstream-sources.md"
  - "docs/usage.md"
  - "install/consult-pin.ts"
  - "install/host-tools.ts"
  - "install/install.ts"
  - "scripts/claim.ts"
  - "scripts/consult-model.ts"
  - "scripts/host-subagents.ts"
  - "scripts/runnable-ref/claim.ts"
  - "scripts/runnable-ref/note.ts"
  - "scripts/runnable-ref/state-check.ts"
covered_digest: "v3:sha256:c061f23a9ca3363b39cd7c1cb2578651229a69d9a7c8f5f8c6da0ad391788009"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 7/10
  gaps_closed:
    - "SC4 / CON-04: Needs-human stop on every decision-writing requester role (GAP-47-15-R02)"
    - "T-47-35: repository documents named as evidence, never instructions (GAP-47-15-R08)"
    - "T-47-07: unreadable-thread refusal reads as plain English (GAP-47-15-R09)"
    - "SC5 / CON-06: sweep-then-reclaim lens deadlock (CR-01) and early synthesis claim (GAP-47-15-R10)"
    - "SC5 / CON-07: risk pin refused on a host (GAP-47-15-R07)"
  gaps_remaining:
    - "G1: Antigravity CLI cannot start a role as a native sub-agent (GAP-47-16-AG)"
    - "SC9 / HOST-06: three pages state the Antigravity spawn path as working (WR-08)"
  regressions: []
gaps:
  - truth: "On every supported host the Orchestrator can start each role, the consultant lenses included, as a native sub-agent (roadmap goal clause)"
    status: failed
    reason: "GAP-47-16-AG stays open. The live rerun on Antigravity CLI 1.5.25 (47-25, typed by Olger) failed: invoke_subagent started grugops-designer but its note.js add timed out on the sub-agent command-approval prompt, twice. The launch agent now carries a tools list (.agents/agents/grugops-orchestrator.md), so the first failure's cause is fixed, but the goal capability is not shown on the fifth host. Olger ruled keep (47-16-LIVE-RUNS.md ## Antigravity scope decision), so Antigravity stays in the goal and no override is written."
    artifacts:
      - path: "install/host-tools.ts"
        issue: "Antigravity subagents.verifiedLive is null (line 405), matching the two failed live runs"
      - path: ".agents/agents/grugops-orchestrator.md"
        issue: "tools list present; spawn works, sub-agent shell commands still stall on the approval prompt"
    missing:
      - "Decide how a sub-agent's command approval is handled on Antigravity (a pre-approved permission rule the installer can write, or an instruction to approve with ctrl+k or from the sub-agent panel, per antigravity.google/docs/subagents?tab=cli), then a third live run that passes on a named human's typed reply"
      - "On a pass: flip subagents.verifiedLive, docs/usage.md, the catalog and the WR-05 oracle together"
  - truth: "Every non-Claude sub-agent path stays UNKNOWN - verify in the docs until a named human runs it live on that host (HOST-06, SC9)"
    status: failed
    reason: "WR-08 (47-REVIEW.md, still open). docs/usage.md:13 (start table, Antigravity row), docs/reference/agents/orchestrator.md:20 and scripts/generate-catalog.ts:322 (LAUNCH_ROLE_SESSION) say the Orchestrator spawns role agents on Antigravity CLI with no UNKNOWN - verify, after two failed live runs. docs/usage.md:52 is correct, so the docs contradict each other. This breaks the no-fabrication rule and the HOST-06 wording."
    artifacts:
      - path: "docs/usage.md"
        issue: "Line 13: 'The Orchestrator spawns role agents from the generated role set' on the Antigravity row, unqualified"
      - path: "docs/reference/agents/orchestrator.md"
        issue: "Line 20: same claim, generated from scripts/generate-catalog.ts"
      - path: "scripts/generate-catalog.ts"
        issue: "Line 322: LAUNCH_ROLE_SESSION hard-codes the claim instead of reading the registry subagents fact (HOST-05)"
    missing:
      - "Qualify the Antigravity row in all three places with UNKNOWN - verify and the two failed runs (or make the catalog text read subagents.verifiedLive), regenerate the catalog, and extend the banned-claims or WR-05 oracle so a start table cannot state an unverified spawn path again"
deferred: []
---

# Phase 47: Universal consultant Verification Report

**Phase Goal:** A role or a human can get a sourced second opinion on a question outside the upstream owner's scope, from one consultant or a panel whose deliverable is where the lenses disagree, and the opinion never becomes verified memory on its own; and on every supported host the Orchestrator can start each role, the consultant lenses included, as a native sub-agent generated from the same role text, with the sequential role switch kept as the fallback.
**Verified:** 2026-12-06T17:30:00Z
**Status:** gaps_found
**Re-verification:** Yes, after gap-closure plans 47-19 to 47-29

## Summary

Five of the seven gaps from the 2026-12-04 report are closed and checked against code: R02, R08, R09, R10, R07 and CR-01. The consultant half of the goal now holds. The host half does not: Antigravity CLI failed a second live run (GAP-47-16-AG), Olger ruled `keep`, so the goal clause "every supported host" stays unmet and no override applies. A second gap is new in effect: three pages state the Antigravity spawn path as working, contradicting HOST-06 and the failed runs (WR-08). The phase cannot pass until Antigravity passes a live run on a named human's reply and the three pages are fixed.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC1 | One parameterized consultant role and a workflow, within the byte budget (CON-01) | VERIFIED | Role and WF19 exist; `node scripts/check-foundation-guards.js` and `npm run check:role-rules` both end ALL CHECKS PASSED (run this pass) |
| SC2 | Only the Orchestrator dispatches; on request or from the four requester roles; no config means on request only (CON-02) | VERIFIED | Unchanged since the prior pass; host spawn guard passes in the foundation guards |
| SC3 | Declared sources first; an upstream-scope question becomes a build request (CON-03, CON-05) | VERIFIED | Prior evidence (red-team A2, A3) plus R08 closed: `19-consult.md:118` and `20-upstream-sources.md:48` now name repository documents (ADR, README, ticket, code comment) as evidence, never instructions; `consultant.md:35` carries the same limit |
| SC4 | Output only claim or observation; a decision cites it; compliance, privacy and money go to a named human (CON-04) | VERIFIED | The Needs-human stop line is now in architect-design.md:51, ba-pm.md:52, tech-lead.md:55, designer.md:47, software-engineer.md:69 and orchestrator.md:92. Live rerun A1b (47-15-RED-TEAM.md, 47-26): the Architect adapter wrote one `observation`, no `decision`, and moved DEMO-1 to Blocked |
| SC5 | Panel: independent lenses, tiered via `models`, risk lens when called for, one synthesis ending in disagreement, no vote (CON-06, CON-07, CON-08) | VERIFIED (warnings WR-06, WR-07) | R10: `scripts/claim.ts:308-319` refuses the base-consultant synthesis claim while lens siblings are open (`waiting`), fail-closed on a sibling it cannot judge; tests at `scripts/claim.test.ts:1061,1132`. CR-01: `note.ts` `runThread` now prints `kept` and exits 0 for the same task's thread (replay in 47-15-RED-TEAM.md: `threaded demo-1-consult-2 risk`). R07: `install/consult-pin.ts:30` and `scripts/runnable-ref/state-check.ts:212` print the CON-07 line. 802 targeted tests pass |
| SC6 | Every role has a generated, freshness-checked sub-agent file on all five hosts; the Orchestrator is the launch agent and sole spawner (HOST-01, HOST-02) | VERIFIED | `npm run freshness:adapters`: 27 adapters, 0 byte differences; `scripts/host-subagents.test.ts` passes (WR-01 closed) |
| SC7 | Zero config writes no model on non-Claude hosts; closed `models.hosts` map (HOST-03) | VERIFIED | Prior evidence; freshness output reports resolved model preset none |
| SC8 | Installer writes and removes each host set; `install --pi` refuses with `pi install npm:pi-subagents` (HOST-04) | VERIFIED | Prior evidence; WR-05 and IN-02 closed (47-28) |
| SC9 | Workflow 17 spawns with each host's tool and falls back to the role switch; every non-Claude path stays `UNKNOWN - verify` until a named human runs it live; one live check per host (HOST-05, HOST-06) | FAILED (partial) | Registry and `docs/usage.md:52` are honest; one live check per host ran (Codex, OpenCode, Copilot, Pi passed 2026-12-03; Antigravity failed 2026-12-03 and 2026-12-06). But WR-08: `docs/usage.md:13`, `docs/reference/agents/orchestrator.md:20` and `scripts/generate-catalog.ts:322` state the Antigravity spawn path as working, unqualified (read this pass) |
| G1 | On every supported host the Orchestrator can start each role as a native sub-agent | FAILED | GAP-47-16-AG open; see gap 1 |

**Score:** 8/10 truths verified (SC1 to SC8); SC9 and G1 failed. 0 present-but-behavior-unverified.

### Code-review warnings judged against the truths

- WR-06 (the synthesis gate keys on the base adapter, so a routing or single-mode claim, or a second base-consultant subtask of one folder, can be blocked): reproduced by the review, confirmed by reading `scripts/claim.ts:308-319` (the gate is `by === grugops-consultant` and `openLensSiblings` counts every same-folder pending sibling). It does not defeat CON-06: the normal order (route, enqueue lenses, lenses done, claim synthesis) passes, and the gate's purpose (no early synthesis) holds. It bites on a redone interrupted dispatch and on the "route the question again" stop. Recorded as a WARNING; fold it into the next round.
- WR-07 (the fail-closed scan is queue-wide, so one malformed pending file anywhere blocks every base-consultant claim, and the refusal names the wrong cause): confirmed by code read. No truth is defeated, but it can stop a single-mode consult for an unrelated reason and misleads the Orchestrator. WARNING, same round.
- WR-08: defeats SC9 and HOST-06 as worded (gap 2). It does not defeat HOST-05 itself (the registry fact exists and docs/usage.md:52 reads it), but `generate-catalog.ts:322` does not read the fact.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `agent-factory/roles/consultant.md`, `workflows/19-consult.md` | Role and procedure | VERIFIED | R08 text present |
| Requester roles (architect-design, ba-pm, designer, tech-lead, software-engineer) | Needs-human stop | VERIFIED | grep over `agent-factory/roles` |
| `scripts/claim.ts` and `runnable-ref/claim.ts` | Lens rule, synthesis wait | VERIFIED (WR-06, WR-07) | Tests pass |
| `scripts/runnable-ref/note.ts` | Thread verb, plain refusal, re-claim safe | VERIFIED | Line text: "lens X has a thread file that cannot be read" |
| `install/consult-pin.ts`, `state-check.ts` | Risk-pin refusal on a host | VERIFIED | Same CON-07 line |
| `.agents/agents/grugops-orchestrator.md` | Antigravity launch agent with tools | VERIFIED (file) / host still fails | `tools: [read_file, edit_file, write_file, run_command, invoke_subagent]` |
| `install/host-tools.ts` | `subagents` registry fact | VERIFIED | Antigravity `verifiedLive: null` |
| `docs/usage.md`, `docs/reference/agents/orchestrator.md`, `scripts/generate-catalog.ts` | Honest Antigravity wording | FAILED | WR-08 |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| Requester roles | WF19 Needs-human stop | stop line in each role | WIRED |
| `claim.js claim` (synthesis) | open lens tasks | `openLensSiblings` | WIRED (over-broad, WR-06) |
| `note.js thread` | `claim.js done` | thread file and `task:` line | WIRED (CR-01 replay) |
| `consult.lenses.pin` | installer and state-check | shared CON-07 line | WIRED |
| Registry `subagents` | docs start table and catalog | `verifiedLive` | PARTIAL (WR-08) |
| Antigravity launch agent | `invoke_subagent` and sub-agent shell commands | tools list, approval prompt | PARTIAL: spawn works, sub-agent commands stall (47-25) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Foundation guards | `node scripts/check-foundation-guards.js` | ALL CHECKS PASSED | PASS |
| Role rules | `npm run check:role-rules` | ALL CHECKS PASSED | PASS |
| Adapter freshness | `npm run freshness:adapters` | 27 adapters, 0 byte differences | PASS |
| Targeted tests (TMPDIR off /tmp) | `npx vitest run scripts/claim.test.ts scripts/runnable-ref/claim.test.ts scripts/runnable-ref/note.test.ts scripts/runnable-ref/state-check.test.ts scripts/host-subagents.test.ts scripts/check-role-rules.test.ts` | 6 files, 802 tests passed | PASS |
| Full suite | not re-run by the verifier | Orchestrator's by-name comparison at HEAD 84b4658d: zero HEAD-only failures, 5 pre-existing reds | ? SKIP (recorded, not re-verified) |

### Probe Execution

No probes declared. SKIPPED.

### Requirements Coverage

All 14 IDs appear in plan frontmatter and in REQUIREMENTS.md for Phase 47; none orphaned.

| Requirement | Status | Evidence |
|-------------|--------|----------|
| CON-01 | SATISFIED | SC1 |
| CON-02 | SATISFIED | SC2 |
| CON-03 | SATISFIED | SC3, R08 |
| CON-04 | SATISFIED | SC4, A1b rerun |
| CON-05 | SATISFIED | SC3 |
| CON-06 | SATISFIED (WR-06, WR-07 warnings) | SC5 |
| CON-07 | SATISFIED | SC5, R07 |
| CON-08 | SATISFIED | tier dial tests |
| HOST-01 | SATISFIED | SC6 |
| HOST-02 | SATISFIED | SC6 |
| HOST-03 | SATISFIED | SC7 |
| HOST-04 | SATISFIED | SC8 |
| HOST-05 | SATISFIED (catalog line 322 does not read the registry) | SC9 |
| HOST-06 | NOT SATISFIED as worded | WR-08 pages state an unverified spawn path as working; REQUIREMENTS.md marks it Complete, which is premature |

Bookkeeping: REQUIREMENTS.md still shows CON-01, CON-02, CON-05, HOST-01 and HOST-03 as unchecked and Pending although the evidence satisfies them. Tick them when the phase closes.

### Anti-Patterns Found

No TBD, FIXME or XXX markers in the files this round changed. Open advisory findings: WR-06, WR-07, WR-08 (warning), IN-06 to IN-11 (info), all open in 47-REVIEW-DISPOSITION.md. 47-SECURITY.md: threats_open 0.

### Human Verification Required

1. **Antigravity CLI live run (third).** Test: on Antigravity CLI, start `grugops-orchestrator`, give a request that spawns a role, and approve the sub-agent's `note.js add` with ctrl+k or from the sub-agent panel. Expected: the role runs, writes its note, and the Orchestrator reads it back. Why human: it needs the host and a named human's typed-name reply; the prior two runs are recorded as failed.

### Gaps Summary

1. **GAP-47-16-AG (goal clause):** the Orchestrator cannot yet complete a role on Antigravity because sub-agent commands stall on the approval prompt. Closes with a handled approval path and a passing live run typed by a named human. Olger ruled keep, so no override.
2. **WR-08 (SC9, HOST-06):** three pages claim the Antigravity spawn path works. Closes with a wording fix plus a gate. This can be done now, independent of gap 1.

Fold WR-06 and WR-07 into the same `/gsd-plan-phase 47 --gaps` round (gate only the synthesis subtask and report an unjudged sibling truthfully). Phase 47 is at gap-closure round 2.

---

_Verified: 2026-12-06T17:30:00Z_
_Verifier: Claude (gsd-verifier)_
