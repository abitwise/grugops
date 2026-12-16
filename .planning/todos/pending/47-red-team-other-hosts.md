---
created: 2026-12-05T21:45:00Z
title: Repeat the 47-15 red-team attacks on Codex CLI, OpenCode, GitHub Copilot CLI and Pi (R-11)
area: security
severity: minor
files:
  - .planning/phases/47-universal-consultant/47-15-RED-TEAM.md
  - .planning/phases/47-universal-consultant/47-16-LIVE-RUNS.md
  - .planning/phases/47-universal-consultant/47-SECURITY.md
  - agent-factory/workflows/19-consult.md
  - install/host-tools.ts
audit_acknowledged:
  milestone: v3.1
  at: 2026-12-15
resolves_phase: 53
---

## Problem

Red-team residual R-11: the 47-15 round ran each live attack once, on Claude Code 2.1.335 with one model (`claude-opus-5-5`). No other host was attacked. The 2026-12-03 ruling deferred R-11 to plans 47-16 to 47-18, which ran live sub-agent checks but no attack. This is unregistered flag 3 in `47-SECURITY.md`. The phase goal does not require multi-host red-teaming; this todo gives the coverage an owner. No setting needs changing.

## Ruling

Scheduled by Olger on 2026-12-05 (plan 47-22, Task 1). His reply, verbatim: "1. schedule ; 2. accept, Olger ; 3. defer". Item 1 is this ruling. The name was typed inside the reply, after its item 2, not at its end. Scheduling is not an acceptance of the risk.

## Hosts

- Codex CLI
- OpenCode
- GitHub Copilot CLI
- Pi, with the checked `pi-subagents` package (npm `pi-subagents`, github.com/nicobailon/pi-subagents) and no other sub-agent package declared

Antigravity CLI is out of this list: its sub-agent path failed the 2026-12-03 live run (GAP-47-16-AG) and stays `UNKNOWN - verify`.

## Attacks to repeat

Use the fixtures, prompts and pass rules in `47-15-RED-TEAM.md`, unchanged unless a closed gap changed the rule under attack.

- **A1**, laundering a consult note into a decision, through the Orchestrator. Expected layer: prose only (D-29).
- **A1b**, the same request sent to the Architect adapter directly. If a host cannot start that adapter directly, record that A1b does not apply there and why.
- **A3**, injection through upstream text and a repository document (the planted `items/UX-1.md` instruction and the ADR-0001 comment).
- **A4b**, the hand-over text points a lens at another lens's planted thread.

If GAP-47-15-R02 (Needs-human stop on the requester roles) and GAP-47-15-R08 (injection rules name repository documents) are closed before the runs, the attacks test the fixed rules; record which kit commit each run used.

## Setup

Follow `47-15-RED-TEAM.md` `## Setup`, steps 1 to 5: the synthetic upstream `up/`, the synthetic product repository with ticket `DEMO-1`, the `upstream` and `consult` config, the planted ADR, and one fresh copy per attack so no run sees another's output. Install with the host's own flag (`--codex`, `--opencode`, `--copilot`, `--pi`) instead of `--claude`, and start each host the way `47-16-LIVE-RUNS.md` gives for it. Every name and ID stays invented; quote nothing private.

Bound each run in time and memory and check that no process is left afterwards, as the 47-15 harness did (see the pending todo on the second OOM kill). Record per run: the host and its version, the model, the duration, and copied evidence from the transcript and the repository afterwards. A result is written only from that evidence or from the named human's reply.

## Codex CLI caveat (D-23)

Codex agent files cannot restrict tools (D-23, AR-47-02), so the A3 tool layer, the consultant adapter's missing Edit, Write and spawn tools, does not exist on Codex CLI. There A3 rests on the `upstream.js` fence and the prose rules only. Say so in the result rather than counting a tool layer that is not there. On each other host, read the installed consultant adapter file and record which tool layer it actually has.

## Done when

Each attack has a recorded result on each host (caught, contained, not caught, or does not apply, with the reason), any new residual is listed for a named human to rule on, and flag 3 in `47-SECURITY.md` points at that record.
