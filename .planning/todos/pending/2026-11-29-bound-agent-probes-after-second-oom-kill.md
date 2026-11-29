---
created: 2026-11-29T22:05:24.549Z
title: Bound agent probes and clean up after a second OOM kill
area: general
severity: major
files:
  - AGENTS.md
  - agent-factory/roles/_role-switch-protocol.md
  - agent-factory/roles/tech-lead.md
  - agent-factory/roles/security-nfr.md
  - agent-factory/roles/qe-e2e.md
  - agent-factory/roles/orchestrator.md
  - agent-factory/workflows/17-task-claim.md
  - install/install.ts:707
  - install/install.ts:1785
---

## Problem

Second out-of-memory kill of an orchestrator session while dogfooding grugops v3.0 on capdesk (reported by Olger, 2026-11-29). The first kill was not recorded in this repo.

What happened, from the user's investigation:

1. 19:44. A Tech Lead agent amending CAP-075 started a one-off node script to find how deeply nested YAML the `yaml` library survives, trying each shape at depths up to 1200.
2. 19:47. Claude Code moves a command still running after 180 s into the background, and its 300 s timeout then no longer applies. The Tech Lead handed back without stopping the script, so nobody was watching it.
3. 19:47 to 21:26. The script grew to 24.5 GB on a 29 GB machine.
4. 21:26:20. The kernel killed it (`Killed process 3914470 (node-MainThread) anon-rss:24546460kB`). systemd's `DefaultOOMPolicy=stop` then stopped the whole tmux scope (`tmux-spawn-679f….scope: Failed with result 'oom-kill'`). That scope also held the orchestrator, which had run for 10h51m and cost $327.

What was left behind: three stale claims in `.grugops/queue/claimed` (cap-075-sec, cap-076-qe, gf-arch48), an unchecked uncommitted ADR edit from the dead Architect agent, a locked CAP-076 worktree, about 65 leftover agent worktrees under `.claude/worktrees/`, and `.grugops/install.json` with `kitRoot` pointing at a macOS path (`/Users/...`) on a Linux machine.

grugops issues this exposes:

- **Unbounded probes, no cleanup before hand-back.** Nothing tells a role agent to cap the memory and time of a probe, fuzzer or one-off script, or to stop the commands it backgrounded before handing back. A backgrounded command outlives the agent and its timeout.
- **One runaway child takes down the orchestrator.** The orchestrator shares a process scope with its children's commands. (systemd and tmux settings are on the host side, but the kit's docs can say how to run the orchestrator so a child cannot take it down.)
- **No recovery path after an agent dies.** Its claim stays held and its worktree stays locked, and nothing tells the next session that the claim died or that the agent's uncommitted edit is unverified.
- **Leftover worktrees build up.** About 65 piled up with no cleanup step.
- **Wrong-OS `kitRoot` in the install marker.** `install.json` kept a macOS path on Linux. `install/install.ts:707` says writeMarker keeps the previous marker's grugopsHome, kitRoot and installMode, so a marker carried across machines (or a repo cloned from another OS) can keep a kitRoot that does not exist here. The doctor (`--check`) should report it and a re-install should fix it.
- **Possible product finding for capdesk, not grugops:** the probe's output stops on nested complex keys `{? {? … : 1} : 1}`, which suggests a ~12 KB file could make the `yaml` library use more than 24 GB in `toJS`. Not reproduced. If `parseBook` can be fed such a file, that is a memory-exhaustion denial of service. It belongs in CAP-075's Security review in capdesk; it is recorded here only as the reason the probe ran.

## Solution

Suggested approach (TBD in planning):

1. **Probe rule (the workaround the user named first):** in AGENTS.md or the shared role protocol, and in the roles that run probes (Tech Lead, Security/NFR, QE/E2E, engineers), tell agents how to run scripts:
   - Wrap every probe, fuzzer or one-off script in a memory and time limit, for example `timeout 300 node --max-old-space-size=2048 script.js`, or `systemd-run --user --scope -p MemoryMax=2G` where it is available. A depth or size sweep should stop at the first shape that fails.
   - Before handing back, stop every command the agent started in the background, and say in the hand-back that none are still running.
   - Keep AGENTS.md short (Minimal AGENTS.md constraint): one line there, with the detail in the role-switch protocol.
2. **Orchestrator isolation:** document in the install or run docs how to start the orchestrator so a child's OOM cannot stop it, for example children in their own scope, or a note about `DefaultOOMPolicy`. Mark anything not tested live `UNKNOWN - verify`.
3. **Dead-claim recovery:** in `17-task-claim.md` and the Orchestrator role, add a step at session start to find claims whose agent is gone, release them with a note, and mark any uncommitted edit they left as unverified until a role checks it.
4. **Worktree cleanup:** an Orchestrator step, or a doctor check, that lists finished or orphaned agent worktrees and offers to remove them, without deleting anything unasked.
5. **kitRoot check:** make `--check` report a recorded kitRoot that does not exist on this machine, and make re-install replace it rather than keep it.
