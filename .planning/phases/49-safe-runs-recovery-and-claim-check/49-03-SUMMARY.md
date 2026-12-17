---
phase: 49-safe-runs-recovery-and-claim-check
plan: 03
subsystem: queue-claims
status: complete
tags: [claim, sweep, recovery, origin, release, workflow-17, RECOV-01]
requires:
  - 49-02 (bounded-run pointer, Workflow 17 step 8 close)
provides:
  - claim.md origin lines host/session/pid
  - hostId, claimOrigin, pidLiveness, classifyClaimOrigin, releaseClaim in scripts/claim.ts
  - sweepQueue context {host, liveness} and dead/live/foreign/unknown lists
  - claim.js release <task-id>
  - Workflow 17 session start step 3 (claim-origin report) and step 4 (re-spawn of dead claims only)
affects:
  - 49-04 (salvage step inserts before the step 4 re-spawn)
  - 49-05 (worktree step inserts before the step 4 re-spawn)
tech-stack:
  added: []
  patterns:
    - origin read before any TTL decision; only a dead claim of this machine is acted on
    - an injected liveness probe and host id keep module tests free of the real environment
    - tests pass an explicit env with CLAUDE_PID and CLAUDE_CODE_SESSION_ID blanked or set
key-files:
  created:
    - docs/audit/29-style-dispositions/49-03.md
  modified:
    - scripts/claim.ts
    - scripts/claim.js
    - scripts/claim.test.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - scripts/runnable-ref/claim.ts
    - scripts/runnable-ref/claim.js
    - scripts/runnable-ref/claim.test.ts
    - scripts/runnable-ref/claim-read-sites.test.ts
    - scripts/runnable-ref/runnable-exit-contract.test.ts
    - scripts/worktree-dogfood.test.ts
    - scripts/runnable-ref/{note,run-bounded,state-check,state-roll,trace-render,upstream}.{ts,js} (RUNNABLE_SET_STAMP only)
    - agent-factory/workflows/17-task-claim.md
    - agent-factory/config/factory.config.md
    - scripts/flow-guidance-text.test.ts
key-decisions:
  - "Sweep output order: swept, reclaimed, released, kept, left, then dead, live, foreign, unknown (each group in name order), then the TTL config note last"
  - "A record with no at, a host line outside the 16-hex grammar, a missing or unknown pid, and a tampered record all class as unknown; session is recorded but not used to classify"
  - "A dead claim whose at does not parse keeps the WR-04 directory-mtime rule; a directory with no record is unknown and never reclaimed"
  - "release on a claim directory with no subtask anywhere removes it and prints `released <task> (no subtask to return)`, exit 0: now that the sweep never reclaims a record-less directory, release is its only way out"
  - "release refuses a link or non-directory at claimed/<task> with exit 2 and never follows it; a missing claim directory is not-claimed, exit 1, and creates no queue directory"
  - "The Workflow 17 host-coverage paragraph is the one place in Session start that names hosts; the host-name pins exempt only that paragraph"
  - "A dead claim whose row has an empty by is named to the human instead of re-spawned"
requirements-completed: [RECOV-01]
duration: 28min
completed: 2026-12-17
actuals:
  tokens: 60000
  tasks: 3
  commits: 4
plan_head_before: 5db57f3c39e464f5259c47adbfba1eea96f3e424
plan_head_after: cfdce22327c30b6cd1941e32baea435e8ff2cb51
---

# Phase 49 Plan 03: Claim origin and the human-only release Summary

Each claim now records a hashed host id, the session and the process id, and the session-start sweep acts only on a claim from this machine whose process is gone. Claims from another machine, from a process still running, or with no readable origin are printed for a named human and never moved. `claim.js release <task-id>` is the one command a human uses to return such a claim to `pending/`.

## What was built

- **Origin recording (D-08, D-09).** `claim.js claim` writes `host:`, `session:` and `pid:` after `at:` and before `task:`. `host` is the first 16 hex of sha256 over `grugops-host-v1\0<hostname>`, never the hostname. `pid` comes only from `CLAUDE_PID` and `session` only from `CLAUDE_CODE_SESSION_ID`. Each is checked against a closed grammar and written as `unknown` otherwise. The parent process id is never used. A second `at:`, `host:`, `session:` or `pid:` line makes the record tampered.
- **Origin-first sweep (D-10, D-11, D-13).** `classifyClaimOrigin` sorts each claim into `foreign`, `live`, `dead` or `unknown` before any TTL decision. Only `dead` reaches the TTL rule: past the TTL it is reclaimed as before, and inside it is printed as `dead <task> (this machine; its process is gone)`. The other three are printed with their own lines and left at any age. `sweepQueue` and `sweepStale` take a required `{host, liveness}` context. A claim whose subtask sits in `done/` is still released whatever its origin, because a release adopts no work.
- **Liveness (T-49-11).** `pidLiveness` re-checks the grammar before `process.kill(pid, 0)`. No error or `EPERM` means alive, `ESRCH` means gone, and anything else is unknown. The probe is injectable for tests.
- **`claim.js release` (D-12).** `releaseClaim` returns `claimed/<task>/<task>.md` to `pending/` and removes the claim directory, without reading the record or its origin. A `pending/<task>.md` that already exists stands (`kept`, exit 1). A subtask already in `done/` gives `released <task> (already done)`. A missing claim directory gives `not-claimed <task>`, exit 1. An unsafe name, or a link at the claim directory, exits 2 with one `Error:` line. The in-flight log is re-rendered after each release.
- **Workflow 17 `## Session start` (RECOV-01).** The section now has seven steps. Step 3 reports claim origin: it names each `foreign`, `live`, `unknown`, `kept` or `left` line to the human, says "another machine" or "this machine" and never prints a host id. It releases a claim only on a named human's word, then records a `decision` note naming that human. Step 4 reports each `dead` and `reclaimed` line and re-spawns only `dead` claims. The sweep paragraph, the residuals and a host-coverage paragraph were rewritten. The `stale_ttl_minutes` row in `factory.config.md` now says what the TTL applies to.

## Tasks

| Task | Name | Commit | Type |
|------|------|--------|------|
| 1 | Record each claim's origin; the sweep reads it first (tracer) | fa7afb6a | feat |
| 2 | `claim.js release`, the human-only way out (RED) | 7440e196 | test |
| 2 | `claim.js release` (GREEN) | 256509a0 | feat |
| 3 | Workflow 17 session start and the TTL row | cfdce223 | docs |

The tracer gate ran after Task 1: the Task 1 verify passed again after the commit (517 tests, embeds fresh), so the expansion went ahead.

## Verification

- Plan-level vitest run, one invocation with `--maxWorkers=1`, over 13 files (`claim.test.ts`, `runnable-ref/claim.test.ts`, `claim-read-sites.test.ts`, `runnable-exit-contract.test.ts`, `generate-runnable-embeds.test.ts`, `flow-guidance-text.test.ts`, `config-queue-consistency.test.ts`, `checkpoints.test.ts`, `check-uat-oracles.test.ts`, `worktree-dogfood.test.ts`, `check-role-rules.test.ts`, `check-foundation-guards.test.ts`, `kit-model.test.ts`): 13 files passed, 1732 tests passed.
- `npm run build` clean; `npm run freshness:runnable-embeds`: 8 targets match a fresh derivation.
- `node scripts/check-diff-disposition.js`, `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js`, `node scripts/check-foundation-guards.js`, `node scripts/check-kit-refs.js`, `node scripts/check-uat-oracles.js`, and the claim-anchors, residual-citations, role-rules and imperative-lexicon checks: all passed.
- Every acceptance grep of the three tasks matched as required, `WORKFLOW_STOP_BULLET_COUNT = 69` included.
- `check:banned-claims` and `check:public-docs` fail only on a scan count one higher than the pin. The extra document is the user's untracked `grugops-roadmap-proposal.md`, not this plan's change (the orchestrator named this in advance).
- The full suite was not run, as the run constraints asked: targeted files only.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] `scripts/worktree-dogfood.test.ts` called the old `sweepStale` signature**
- **Found during:** Task 1
- **Issue:** The test called `sweepStale(queue, ttl, now)` with records that had no origin, so it broke once the context became required. The file was not in the plan's file list.
- **Fix:** It now passes a context with an injected host id and a liveness probe that always answers gone, and its records carry origin lines.
- **Commit:** fa7afb6a

**2. [Rule 3 - Blocking] `npm run generate:runnable-embeds` cannot run while the runnable calls functions that are not embedded yet**
- **Found during:** Tasks 1 and 2
- **Issue:** `noEmitOnError` stops the first `tsc --outDir .tmp-build` when the runnable calls functions that are not yet in its embed region, so the generator never runs.
- **Fix:** I ran `npx tsc --noEmitOnError false` once, then `node scripts/generate-runnable-embeds.js` and `npm run build`. The build was then clean and `freshness:runnable-embeds` passed. Tooling is unchanged.

**3. [Rule 1 - Bug] Three new Workflow 17 sentences broke the imperative-lexicon rules**
- **Found during:** Task 3
- **Issue:** WP-02 (a 22-word procedural sentence), WP-03 (a 26-word descriptive sentence) and WP-06 (a sentence opening on a bare "This is").
- **Fix:** I shortened the three sentences and updated their pins and their disposition rows.
- **Commit:** cfdce223

**4. [Scope] More flow-guidance pins moved than the plan's line ranges named**
- **Found during:** Task 3
- **Issue:** Pins near lines 932, 1797 and 3100 of `flow-guidance-text.test.ts` read session-start steps 3 and 6 by number. The step 3 stop sentence and the delivery-notice step number had changed.
- **Fix:** Each pin was moved with a dated comment citing plan 49-03 and D-08 to D-12. The host-name pins (the "names no host" and "Platform section" cases) now exempt only the host-coverage paragraph.
- **Commit:** cfdce223

**5. [Decision within plan] The `no-subtask` release outcome**
- The plan names the `no-subtask` outcome but gives it no CLI line. The runnable removes the empty claim directory and prints `released <task> (no subtask to return)`, exit 0. Without this, a directory with no record and no subtask, which the sweep now reports as `unknown` forever, would have no way out.

## Known limits

**RECOV-01 host coverage is a known limit, not a gap (`UNKNOWN - verify`).** In the words of the Workflow 17 host-coverage paragraph: only Claude Code sets `CLAUDE_PID` today. So only there can the sweep class a leftover claim `dead`, and only there can session start recover it without a human. On Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi a claim records `pid: unknown`. Every leftover claim there is printed as `unknown` and waits for a named human. Whether those hosts give a shell command a process id is `UNKNOWN - verify`.

**Open item for a named human:** place a live host run that checks whether each of those five hosts gives a shell command a process id (and whether `CLAUDE_PID` is still set on Claude Code). Phase 53 runs hosts live, but this check is not yet one of its requirements.

**Accepted residuals:**
- **T-49-34.** Two machines with the same hostname share a host id, so a claim from the other machine can read as this machine's. Accepted within the locked D-08 and D-09; a per-machine random id would amend D-09 and stays a named human's call.
- **T-49-12.** A reused process id reads as `live` and goes to a human, which is the safe direction.
- A claim taken in the same Claude Code process before a `/clear` reads as `live` (its pid still runs) and asks a human.
- A tampered record is now `unknown` and is never reclaimed. Before this plan, the sweep reclaimed it.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: docs/audit/29-style-dispositions/49-03.md, scripts/claim.ts, scripts/claim.js, scripts/runnable-ref/claim.js, agent-factory/workflows/17-task-claim.md
- FOUND commits: fa7afb6a, 7440e196, 256509a0, cfdce223 (all ancestors of HEAD); no file deletions since 5db57f3c
