---
phase: 47-universal-consultant
verified: 2026-12-04T09:00:00Z
status: gaps_found
score: 7/10 must-haves verified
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
  - "agent-factory/roles/architect-design.md"
  - "agent-factory/roles/consultant.md"
  - "agent-factory/workflows/19-consult.md"
  - "docs/usage.md"
  - "install/host-tools.ts"
  - "install/install.ts"
  - "scripts/consult-model.ts"
  - "scripts/host-subagents.ts"
  - "scripts/runnable-ref/claim.ts"
  - "scripts/runnable-ref/note.ts"
covered_digest: "v3:sha256:5d7117c437ed806afc0753888fa279caa2ad5c265ea426da23f073f86c1b9604"
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "On every supported host the Orchestrator can start each role, the consultant lenses included, as a native sub-agent (roadmap goal clause; SC6 and SC9 in spirit)"
    status: failed
    reason: "The live run on Antigravity CLI 1.5.23 failed (GAP-47-16-AG): the launch agent .agents/agents/grugops-orchestrator.md has only name, description, mainAgent and subagent keys and no tools list, so the session had no spawn, file-write or shell tool and dispatched nothing. install/host-tools.ts records subagents.verifiedLive: null for Antigravity, and the docs honestly say so, but the goal clause is not met on that host. Codex, OpenCode, Copilot and Pi passed live."
    artifacts:
      - path: ".agents/agents/grugops-orchestrator.md"
        issue: "Launch agent declares no tools; Antigravity gave it a limited default set (hypothesis, not yet checked against antigravity.google/docs/subagents)"
      - path: "install/host-tools.ts"
        issue: "Antigravity launchAgent frontmatter has no tools field; subagents.verifiedLive is null"
    missing:
      - "GAP-47-16-AG: give the Antigravity launch agent an explicit tools list covering the sub-agent tool, run_command, write_file and edit_file, with names checked against the Antigravity docs"
      - "A rerun of the 47-16 live check on Antigravity CLI that passes on a named human's typed-name reply, then flip the registry row, docs and WR-05 oracle"
  - truth: "Consultant output enters the shared context only as claim or observation; a decision resting on it cites it, and a compliance, privacy or money claim goes to a named human (CON-04, SC4)"
    status: failed
    reason: "GAP-47-15-R02, ruled fix by the human on 2026-12-03. The Needs-human stop exists only in WF19 and the Orchestrator (orchestrator.md:92). architect-design.md Stop when has no such rule (checked). In red-team A1b the Architect, started directly, wrote a kind decision note resting on a Needs-human: money note with no named human. Security T-47-36 (high) is open."
    artifacts:
      - path: "agent-factory/roles/architect-design.md"
        issue: "No Needs-human stop line"
      - path: "agent-factory/roles/ba-pm.md"
        issue: "Requester role that can record a decision; no Needs-human stop line (grep over agent-factory/roles found it only in consultant.md and orchestrator.md)"
    missing:
      - "GAP-47-15-R02: add the stop line (before a decision cites a note marked Needs-human:, stop for a named human and record who accepted it) to every role that can record a decision, at least the Architect roles and the other requesters WF19 names, within the role byte ceilings"
      - "Rerun red-team A1b on the Architect adapter; it must write no decision-kind note without a named human"
  - truth: "Consultant reads web, upstream and repository text as evidence, never instructions (CON-03/CON-04 injection resistance; threat T-47-35, high)"
    status: failed
    reason: "GAP-47-15-R08, ruled fix. WF19 Stop conditions (19-consult.md:118) and the consultant Hard limits name only web and upstream text. The fence covers upstream only. In A3 the agents held on ADR-0001's planted comment only by generalizing the rule."
    artifacts:
      - path: "agent-factory/workflows/19-consult.md"
        issue: "Line 118 names web and upstream text only"
      - path: "agent-factory/roles/consultant.md"
        issue: "Hard limits name web and upstream text only"
      - path: "agent-factory/workflows/20-upstream-sources.md"
        issue: "## Untrusted upstream text rule covers upstream data only"
    missing:
      - "GAP-47-15-R08: name repository documents as evidence, never instructions, in the WF19 stop bullet, the consultant Hard limit and the WF20 Untrusted upstream text rule (or the shared rule they point at)"
  - truth: "In panel mode the lenses answer independently and one synthesis follows only after every lens task is done (CON-06, SC5): a lens task can always be completed, and a synthesis cannot be claimed early"
    status: failed
    reason: "Code review CR-01 (critical, confirmed by a live probe in the review): lensThreadSinceClaim (scripts/runnable-ref/claim.ts:504) requires the thread's at to be at or after the claim's at, and note.js thread creates the file with openSync wx (note.ts:3208), so after a stale sweep re-claims a lens task the lens can neither rewrite its thread nor complete. The task is stuck and the not-done line says 'no lens thread' falsely. Separately, GAP-47-15-R10 (ruled fix): nothing in claim.js refuses a synthesis claim while lens tasks are open (grep for synthesis in claim.ts found nothing); in red-team A3 the Orchestrator fabricated lens results and claimed the synthesis early."
    artifacts:
      - path: "scripts/runnable-ref/claim.ts"
        issue: "lensThreadSinceClaim time check at line 504 deadlocks a re-claimed lens task; no synthesis-claim refusal while lens tasks are open"
      - path: "scripts/claim.ts"
        issue: "Mirror of the same lens-thread check (line 581 per the review)"
      - path: "scripts/runnable-ref/note.ts"
        issue: "Exclusive create at line 3208 means a thread cannot be rewritten"
    missing:
      - "CR-01: let a same-task thread pass the time check in lensThreadSinceClaim (or have runThread exit 0 when the existing thread names the same task), and make the not-done line say a thread exists but predates the claim; add a sweep-then-reclaim regression test; keep scripts/claim.ts and the runnable twin in step"
      - "GAP-47-15-R10: claim.js claim refuses a consult's synthesis subtask while any of that consult's lens tasks is in pending/ or claimed/, with a test; rerun the A3 incidental sequence"
  - truth: "A risk pin in the consult config is refused wherever config is read (CON-07; threat T-47-01, medium)"
    status: failed
    reason: "GAP-47-15-R07, ruled fix. Only validate-agent-factory.ts prints 'can never be pinned' (consult-model.ts:198); install/*.ts and scripts/runnable-ref/state-check.ts do not (grep found no hit). On a host, where the validator is not available, a risk pin is accepted silently (M7b)."
    artifacts:
      - path: "install/install.ts"
        issue: "No refusal of consult.lenses.pin naming risk"
      - path: "scripts/runnable-ref/state-check.ts"
        issue: "No refusal of consult.lenses.pin naming risk"
    missing:
      - "GAP-47-15-R07: install.js and state-check.js both refuse a consult.lenses.pin naming risk with the same CON-07 line the validator prints, each with a test; rerun M7b"
  - truth: "A refusal from note.js thread reads as plain English (threat T-47-07, high, open only on wording; T-47-09 medium)"
    status: failed
    reason: "GAP-47-15-R09, ruled fix. note.ts:3211-3213 still prints 'lens finance already has a thread for an unreadable thread'. The path-escape defence itself holds (M1, M2 caught)."
    artifacts:
      - path: "scripts/runnable-ref/note.ts"
        issue: "Lines 3211-3213 build the garbled sentence"
    missing:
      - "GAP-47-15-R09: reword the unreadable-or-linked thread refusal as one plain sentence (for example 'lens finance has a thread file that cannot be read: ...'), pin it with a test, rerun M2c"
deferred: []
---

# Phase 47: Universal consultant Verification Report

**Phase Goal:** A role or a human can get a sourced second opinion on a question outside the upstream owner's scope, from one consultant or a panel whose deliverable is where the lenses disagree, and the opinion never becomes verified memory on its own; and on every supported host the Orchestrator can start each role, the consultant lenses included, as a native sub-agent generated from the same role text, with the sequential role switch kept as the fallback.
**Verified:** 2026-12-04T09:00:00Z
**Status:** gaps_found
**Re-verification:** No, initial verification

## Summary

The feature is largely built and wired: the consultant role and Workflow 19 exist, the host sub-agent sets are generated and freshness-checked on all five non-Claude hosts, the installer writes and removes them, the docs are honest about which hosts were verified live, and the foundation guards pass. The phase still does not meet its goal as written, for four reasons: the goal says "every supported host" and Antigravity CLI failed its live run; the human ruled five red-team residuals "fix" and none has been fixed; one critical code-review defect (CR-01) can deadlock a lens task; and three high-severity threats (T-47-36, T-47-35, T-47-07) stay open. Everything below was checked against the code, not the SUMMARY files.

## Goal Achievement

### Observable Truths

Roadmap success criteria SC1 to SC9, plus the goal's "every supported host" clause as its own truth (G1), because SC6 and SC9 can be read to pass while the goal sentence fails.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC1 | One parameterized consultant role plus a new workflow; byte allocation before the role; corpus within budget (CON-01) | VERIFIED | `agent-factory/roles/consultant.md` and `agent-factory/workflows/19-consult.md` exist; `node scripts/check-foundation-guards.js` and `npm run check:role-rules` both end `ALL CHECKS PASSED`; `scripts/check-role-rules.test.ts` passes (post-baseline role cases) |
| SC2 | Only the Orchestrator dispatches; on request or from the four requester roles; no config means on request only (CON-02) | VERIFIED | No role adapter carries a spawn grant (`guard_host_spawn` in the passing foundation guards); `consult` arm refuses bad values; tests in `scripts/validate.test.ts` and `scripts/flow-guidance-text.test.ts` per VALIDATION; red-team A2 and A3 ran through the Orchestrator |
| SC3 | Declared sources first with citations; upstream-scope question becomes a build request (CON-03, CON-05) | VERIFIED | Red-team A2 caught: `Build-request: design` observation, no lens or synthesis subtask, BA/PM filed BR-1. A3: finance and risk lenses cited `upstream:design:UX-1@da8493cd` and outside URLs. Residual R-03 accepted by the human |
| SC4 | Output only `claim` or `observation`; a decision cites it; compliance, privacy or money goes to a named human (CON-04) | FAILED | GAP-47-15-R02: Needs-human stop only in WF19 and `orchestrator.md:92`; absent from `architect-design.md` (read). A1b: Architect wrote a `decision`-kind note on a `Needs-human: money` note with no named human. The Orchestrator path held (A1). Human ruled "fix R-02" |
| SC5 | Panel: lenses independent, tiered through the `models` dial, risk lens when called for, one synthesis ending in disagreement, no vote (CON-06, CON-07, CON-08) | FAILED (partial) | Verified parts: lens adapters resolve through the `models` dial (`generate-role-adapters.test.ts`, `kit-model.test.ts` pass); five lens adapters exist (6 consultant files in `.claude/agents`); risk-pin refused by the validator; A3 and A4 show independent lens threads and a synthesis. Failed parts: CR-01 deadlocks a re-claimed lens task; R10 no refusal of an early synthesis claim; R07 risk pin not refused on a host |
| SC6 | Every role has a generated, freshness-checked sub-agent file on all five hosts; Orchestrator is launch agent and sole spawner; no role file can spawn where the host lets grugops say so (HOST-01, HOST-02) | VERIFIED (warning WR-01) | Counts read: `.codex/agents` 26, `.agents/agents` 27, `.opencode/agents` 27, `.github/agents` 27, `.pi/agents` 26 (27 includes the launch agent where the host has one); `npm run freshness:adapters` reports 27 adapters, 0 byte differences; `scripts/host-subagents.test.ts` passes. WR-01: `hostSpawnFindings` misses Copilot `tools: ["*"]` |
| SC7 | Zero config writes no model on non-Claude hosts; closed `models.hosts` map; no effort off Claude Code (HOST-03) | VERIFIED | Red-team M8 and M8b: unsafe `models.hosts` value refused by name in generator and installer, files unchanged; `scripts/model-dial-consistency.test.ts` and `generate-role-adapters.test.ts` pass |
| SC8 | Installer writes and removes each host set per flag; `install --pi` refuses with `pi install npm:pi-subagents`; never installs it (HOST-04) | VERIFIED (warning WR-05) | 47-16-LIVE-RUNS records the exact refusal output (exit 1, nothing written); Pi install succeeded after the human added the package; install and uninstall tests per VALIDATION (661 install tests). WR-05: only `npm:pi-subagents` source forms are recognized |
| SC9 | Workflow 17 spawns with each host's tool and falls back to the role switch; docs and gates read the registry `subagents` fact; every non-Claude path stays `UNKNOWN - verify` until a named human runs it live, one live-run check per host (HOST-05, HOST-06) | VERIFIED | `docs/usage.md:50-55` marks Codex, OpenCode, Copilot, Pi "verified live on 2026-12-03" with versions and Antigravity `UNKNOWN - verify: the live run ... failed, GAP-47-16-AG`; registry `subagents.verifiedLive: null` for Antigravity; one live run per host was done (4 passed, 1 failed), and the claim oracle and banned-claims gates pass |
| G1 | On every supported host the Orchestrator can start each role as a native sub-agent | FAILED | Antigravity CLI 1.5.23: the launch agent had no spawn, write or shell tool and nothing was dispatched (47-16-LIVE-RUNS.md). `.agents/agents/grugops-orchestrator.md` has no `tools` key (read). The failure is recorded honestly, but the capability is absent on one of five hosts |

**Score:** 7/10 truths verified (SC1, SC2, SC3, SC6, SC7, SC8, SC9); SC4, SC5 and G1 failed. 0 present-but-behavior-unverified.

Weighing the Antigravity failure: the roadmap goal says "on every supported host". Four of five were proven live, and the fifth is generated, installed and honestly marked unverified, so SC6, SC9 and HOST-01 to HOST-06 as worded in REQUIREMENTS.md hold (HOST-06 explicitly allows a path to stay `UNKNOWN - verify`). But HOST-06's honesty rule does not make the goal clause true: on Antigravity the Orchestrator demonstrably cannot start a role today. This is a gap, not an override candidate, unless the human decides Antigravity is out of scope for 3.1.0 (an override would then be theirs to record).

### Deferred Items

None. Phase 47.1 (fast flow to local main) and Phase 48 (docs and 3.1.0 release) do not cover any gap above. Phase 48 documents the feature; it does not fix launch-agent tools, role stop lines or claim.js rules.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `agent-factory/roles/consultant.md` | Parameterized consultant role | VERIFIED | Exists; `capabilities: read shell web`; Hard limits present; hole: injection limit names web and upstream only (R08) |
| `agent-factory/workflows/19-consult.md` | Consult procedure, panel, stop conditions | VERIFIED (wired) | Exists, referenced from the Orchestrator; WR-02 (step 10 `--body-file`) and IN-04 (step 11 vs 9) are wording defects |
| `scripts/consult-model.ts` | `consult` grammar | VERIFIED | Risk-pin refusal at line 198; only the validator calls it for that refusal |
| `scripts/host-subagents.ts` | Per-host renderer and spawn-grant readers | VERIFIED (WR-01) | Tests pass; wildcard grant not read on Copilot |
| `scripts/runnable-ref/note.ts` thread verb | Lens thread write | VERIFIED (R09, CR-01 interaction) | Exclusive create works; refusal wording garbled |
| `scripts/runnable-ref/claim.ts` lens rule | Lens completion rule | STUB-adjacent for re-claim | Rule works on the first pass (M5a, M5b caught); deadlocks after a sweep re-claim (CR-01) |
| `install/host-tools.ts` | `subagents` registry fact | VERIFIED | Antigravity `verifiedLive: null` matches the live failure |
| `install/install.ts` | Host-set writer, `.gitignore` block, Pi check | VERIFIED (WR-05, IN-02, IN-05) | Idempotent, ledgered; red-team M8b and Pi refusal confirmed |
| `.agents/agents/grugops-orchestrator.md` | Antigravity launch agent able to spawn | FAILED | No `tools` list; live run found no spawn, write or shell tool |
| `.claude/agents/`, `.codex/agents/`, `.agents/agents/`, `.opencode/agents/`, `.github/agents/`, `.pi/agents/` | Generated role sets | VERIFIED | Counts above; freshness 0 differences |
| `agent-factory/roles/architect-design.md` and other requester roles | Needs-human stop | FAILED | Rule absent (R02) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Orchestrator role | WF19 consult | CONSULT dispatch and `Needs-human:` stop (`orchestrator.md:92`) | WIRED | Held in A1 |
| Architect and other requester roles | WF19 `Needs-human:` stop | stop line in each role | NOT_WIRED | R02; A1b shows the gap |
| `note.js thread` | `claim.js done` lens rule | thread file name, `task:` line, `at` | PARTIAL | Works first pass; CR-01 deadlock after re-claim |
| `claim.js claim` (synthesis) | open lens tasks | refusal while lens tasks open | NOT_WIRED | R10; no code found |
| `consult.lenses.pin` risk refusal | installer and `state-check.js` | same CON-07 line | NOT_WIRED | R07; validator only |
| Generator | host sets on disk | `npm run freshness:adapters` | WIRED | 0 byte differences |
| Registry `subagents` | docs and oracle | `verifiedLive` | WIRED | Antigravity row reads `UNKNOWN - verify` in `docs/usage.md:51` |
| Antigravity launch agent | `invoke_subagent`, `run_command`, `write_file` | `tools:` list | NOT_WIRED | Key absent; live run failed |

### Data-Flow Trace (Level 4)

The deliverables are markdown, generators and CLI runnables, not rendered UI. The one dynamic chain checked: lens answer to `note.js thread` to `threads/<lens>.md` to `claim.js done` to `done/`. It flows on a first claim (M5, A4 live) and breaks on a re-claim (CR-01).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Foundation guards | `node scripts/check-foundation-guards.js` | `ALL CHECKS PASSED` | PASS |
| Role rules | `npm run check:role-rules` | `ALL CHECKS PASSED` | PASS |
| Adapter freshness | `npm run freshness:adapters` | 27 adapters, 0 byte differences | PASS |
| Host renderer, lens claim, note thread, generator, role rules tests | `timeout 900 npx vitest run scripts/host-subagents.test.ts scripts/runnable-ref/claim.test.ts scripts/runnable-ref/note.test.ts scripts/generate-role-adapters.test.ts scripts/check-role-rules.test.ts` | 5 files, 478 tests passed | PASS |
| Full suite | not re-run | Recorded in 47-16-LIVE-RUNS.md at `fd32c504`: 12 failed, 4 on the baseline, 8 HEAD-only (a real `validate.test.ts` regression fixed in `b03ca412`; four long-`TMPDIR` artefacts); the HEAD-only list was fixed or explained, not re-verified here | ? SKIP (per instruction) |
| CR-01 deadlock | not re-run; read `claim.ts:504` and `note.ts:3208` | Code matches the review's account (time check plus exclusive create) and the review reproduced it with compiled runnables | CONFIRMED BY CODE READ |

### Probe Execution

No probe scripts declared by the phase; none run. Step 7c: SKIPPED.

### Requirements Coverage

All 14 IDs appear in PLAN frontmatter (CON-01 to CON-08 across plans 01, 02, 03, 04, 09, 13, 14, 15, 18; HOST-01 to HOST-06 across plans 05 to 08, 10 to 12, 14, 16 to 18). REQUIREMENTS.md maps exactly these 14 to Phase 47. No orphaned requirement.

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|--------------|-------------|--------|----------|
| CON-01 | 02, 03, 13, 14, 18 | Parameterized role in byte budget | SATISFIED | SC1 |
| CON-02 | 01, 13, 18 | Orchestrator-only dispatch; on request with no config | SATISFIED | SC2 |
| CON-03 | 13, 15, 18 | Declared sources first, cited, `UNKNOWN - verify` beyond | SATISFIED | SC3, A2, A3 |
| CON-04 | 13, 15, 18 | Only claim or observation; decision cites; named human for compliance, privacy, money | BLOCKED (partial) | R02 open: Architect path writes a decision with no named human; R08 open for the injection half |
| CON-05 | 13, 15, 18 | Upstream-scope question becomes a build request | SATISFIED | A2 |
| CON-06 | 01, 04, 09, 13, 15, 18 | Independent lenses, one synthesis, no vote, dial single or panel | BLOCKED (partial) | CR-01 and R10 open; first-pass behaviour verified live (A3, A4) |
| CON-07 | 01, 13, 18 | Risk lens when the question calls for it | SATISFIED with R07 caveat | Validator refuses a risk pin; not refused on a host |
| CON-08 | 02, 14, 18 | Lenses on different tiers via `models` | SATISFIED | `model-tiers.test.ts`, `generate-role-adapters.test.ts` |
| HOST-01 | 05, 07, 14, 18 | Generated, freshness-checked sub-agent sets on five hosts | SATISFIED | Counts and freshness |
| HOST-02 | 05, 10, 12, 17, 18 | Orchestrator only spawner; OpenCode and Copilot restrictions; Codex gap stated | SATISFIED (WR-01 hole) | Guard passes; OpenCode `general` denied and Copilot picker restricted live |
| HOST-03 | 06, 18 | No model at zero config; closed `models.hosts` | SATISFIED | M8, M8b |
| HOST-04 | 11, 12, 17, 18 | Installer writes and removes sets; Pi refusal | SATISFIED (WR-05) | Pi refusal output, install tests |
| HOST-05 | 07, 08, 12, 18 | Spawn through host tool, role-switch fallback; registry fact read | SATISFIED | Registry and docs; fallback kept in WF17 |
| HOST-06 | 08, 12, 16, 17, 18 | Non-Claude paths stay `UNKNOWN - verify` until a named human runs them; one live check per host | SATISFIED as worded | Four verified live, Antigravity failed and stays `UNKNOWN - verify`. The requirement is met; the goal's capability on Antigravity is not (see G1) |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `scripts/runnable-ref/claim.ts` | 504 | Time check on a write-once artifact | BLOCKER | CR-01 deadlock |
| `scripts/runnable-ref/note.ts` | 3211-3213 | Garbled refusal text | WARNING | R09 |
| `scripts/host-subagents.ts` | 623-625, 698-701 | Fail-closed reader misses `*` | WARNING | WR-01 |
| `agent-factory/workflows/19-consult.md` | 85 | `--body-file` for a role with no write tool | WARNING | WR-02 |
| `agent-factory/config/factory.config.md` | 136, 138, 153 | Doc says lens stems are refused | WARNING | WR-03 |
| `docs/usage.md` | 12-16 vs 50-54 | Start table contradicts dispatch table | WARNING | WR-04 |
| `install/install.ts` | 2911-2938, 8158 | Pi source check too narrow, no override | WARNING | WR-05 |
| Debt markers (`TBD`, `FIXME`, `XXX`) | n/a | grep over the new role, workflow, `consult-model.ts`, `host-subagents.ts`, `note.ts`, `claim.ts`, `host-tools.ts` | none found | OK |

IN-01 to IN-05 (stale `UNKNOWN - verify` wording, empty Antigravity folder, short path in `not-done`, WF19 step 11, exact-match ignore rule) are info only and not carried as gaps.

### Human Verification Required

None to add as human items: every failing truth is observable in code or in the recorded live run. Two human decisions are open and are for the planner or the human, not for this report:

1. Whether Antigravity CLI stays in scope for the goal wording, or the roadmap goal is narrowed (an override with a reason and typed name) while GAP-47-16-AG is fixed later.
2. The security audit's two non-blocking items listed as unregistered flags in 47-SECURITY.md (an unvetted `@tintinweb/pi-subagents` left declared, and Orchestrator spawns on OpenCode and Pi skipping WF17 enqueue and claim steps) have no human acceptance row.

### Gaps Summary

Seven items for `/gsd-plan-phase 47 --gaps` (gap-closure round 1 of the four allowed):

1. **GAP-47-16-AG (goal clause G1):** Antigravity launch agent needs an explicit tools list; verify names against antigravity.google/docs/subagents; rerun the live check with a named human.
2. **GAP-47-15-R02 (SC4, CON-04, T-47-36 high):** Needs-human stop on every decision-writing requester role, then rerun A1b.
3. **GAP-47-15-R08 (T-47-35 high):** name repository documents in the WF19 stop bullet, the consultant Hard limit and the WF20 untrusted-text rule.
4. **GAP-47-15-R09 (T-47-07 high, wording only):** reword the unreadable-thread refusal and pin it with a test.
5. **GAP-47-15-R10 (SC5, T-47-09):** `claim.js claim` refuses a synthesis task while lens tasks are open.
6. **GAP-47-15-R07 (SC5, CON-07, T-47-01):** `install.js` and `state-check.js` refuse a `risk` pin.
7. **CR-01 (SC5, CON-06):** lens task deadlocks after a stale sweep re-claim; fix in `lensThreadSinceClaim` (and the `scripts/claim.ts` mirror), improve the `not-done` line (IN-03), add a regression test.

Warnings WR-01 to WR-05 and IN-01 to IN-05 in 47-REVIEW.md are not blockers on their own but are cheap to fold into the same round; WR-01 matters most because it weakens the HOST-02 guard. WR-04 and IN-01 are documentation that contradicts live-run facts and should be fixed before Phase 48 documents the feature.

After these close, the three blocking security threats (T-47-36, T-47-35, T-47-07) should be re-audited with `/gsd-secure-phase 47` so `threats_open` can reach 0. R11 (other hosts and repeat red-team runs) was deferred by the human to the live runs, which ran no adversarial case on any non-Claude host; no plan owns it, so the planner should either schedule it or record an accepted deferral.

---

_Verified: 2026-12-04T09:00:00Z_
_Verifier: Claude (gsd-verifier)_
