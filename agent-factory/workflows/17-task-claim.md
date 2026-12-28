---
kind: workflow
order: 17
cadence: both
---
# Workflow: task claim + schedule

## When to use
Whenever the Orchestrator schedules the queue, or a role takes or finishes a queued subtask. This workflow is the single source of the claim+schedule protocol. The protocol covers how a pending subtask is claimed exactly once and how it transitions pending → claimed → done. It also covers how a stale claim is reclaimed. It also covers how the Orchestrator keeps capacity full and when it compacts its session. Every role references this file rather than restating — there is one protocol, named here, not forked into each role.

It builds directly on `agent-factory/workflows/16-context-read-write.md` (the read/write/admission protocol) for all note I/O and does not restate it. The claim layer owns work-ownership; WF16 owns what enters the shared verified context.

## Agents involved
- Every role that takes a queued subtask. Like Workflow 16 this is a seam, not an SDLC stage: it has no owning specialist. The role owns its own work and its own status, then returns to the workflow it came from.
- The Orchestrator: it schedules the queue, claims at dispatch in the adapter's name, refills free capacity and runs the session-start sweep. It does not adjudicate a lost claim.

**Decision (Phase 41, D-04, human, 2026-11-04).** The Orchestrator claims at dispatch, on the agent's behalf. This reverses the earlier rule that it never claims on another role's behalf. The `claimed/` count read from disk is then right the moment an agent starts, so a refill that trusts `free` does not over-spawn.

## Inputs required
- The queue root and the subtask id under `pending/`.
- The subtask's existing shared verified context, read per Workflow 16 before the work starts.
- `queue.wip_limit` and `queue.stale_ttl_minutes` from `.grugops/factory.config.json`, read by `tools/grugops/claim.js`. A missing or malformed value falls back to its documented default, and the command says so.
- The adapter name (`--by`), and the level (`--level`) for a level adapter. Where no sub-agent spawn tool exists, use the adapter name all the same: `grugops-<role-stem>`, or `grugops-software-engineer-<level>` for the engineer.

## The claim/note seam
Two distinct things, never blurred:

- **The queue CLAIM** — hard work-ownership via an atomic directory create (`tools/grugops/claim.js claim`). The claim directory's existence IS the claim; there is no central lock manager. The claim is the concurrency net under the substrate: a task is claimed exactly once, so within-task context writing is single-writer.
- **The `claim` note-KIND** (WF16 / `context-io.ts`) — a soft, unverified assertion in the shared context. It is unrelated to the queue claim and shares no code path. The now-running registry record (`claimed/<task>/claim.md`) is NOT a `kind: claim` note.

The record `claimed/<task>/claim.md` carries `by`, `at` and `task`, plus optional `agent` and `level` lines. `by` stays for its three readers: the render, the sweep and the board reader. A record with no `agent` or `level` line stays valid. More than one `at:` line marks a tampered record. `tools/grugops/claim.js` refuses `--by grugops-orchestrator`, in any letter case. That refusal is an instruction backstop, not a security boundary.

The queue owns ownership; WF16 owns memory. Never write the shared context by claiming, and never claim by writing a note.

## Platform depth and width
Width is how many role agents run at once. Depth is how many layers a spawned agent may spawn below it. The two are separate limits.

- Width: the Orchestrator never runs more agents at once than `queue.wip_limit` (default 3).
- Claude Code runs 20 concurrent subagents by default (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`) and sets no session total. The grugops width cap is a discipline choice far inside that ceiling, not a result of the depth limit.
- A resume skips that host check. The `claimed/` count read from disk stays the only width that counts.
- Depth: Claude Code nests subagents three layers below the main conversation by default. `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` sets the depth.
- The three-layer default arrived in v2.1.219. Versions v2.1.217 and v2.1.218 defaulted to one layer, so nesting is off and a coordinator there spawns nothing.
- On those versions the host version is the cause, not grugops.
- At the depth limit the platform withholds `Agent` rather than raising an error. A role agent at that depth does the work itself, a correct silent degrade.
- Depth and width bound nested spawning; no nested allowlist does.
- On the other hosts grugops relies on no nesting and no synchronous return. Only the Orchestrator spawns. OpenCode and Pi run sub-agents in the background. The Orchestrator reads each result from `done/` and the shared context.

## Steps
Run these in order, from the repository root. `<task>` is the subtask id. If `tools/grugops/claim.js` or `tools/grugops/note.js` is absent, stop and name the scripted install. An agent started in a fresh worktree changes files only there. It runs every `claim.js` and `note.js` command from the main checkout, where the Orchestrator runs. From the worktree, both programs look for `.grugops/` in the worktree, not in the main checkout. The Orchestrator commits that agent's queue and note records through its worktree after each return, per `## Commit`.

1. Write each subtask to `pending/<task>.md` as exactly two lines (Orchestrator). A re-queued subtask takes a new id, such as `abc-104-r2`, and keeps the `ref:` of its per-task context. The `claim` command refuses an id already in `done/`. A consult synthesis subtask takes one more line, per Workflow 19 Panel step 13. `claim.js` adds a `returned:` line to a subtask it returns to `pending/`. Never write or remove that line by hand.
   - Set line one to `# subtask <task>`.
   - Set line two to the task's context folder: `ref: .grugops/context/abc-104/` for task `abc-104`.

2. Run `node tools/grugops/claim.js free` (Orchestrator). It prints `free N`: `queue.wip_limit` minus the `claimed/` count read from disk. Trust that number, never a remembered count of running agents.

3. Claim each subtask just before its dispatch (Orchestrator). Run `node tools/grugops/claim.js claim <task> --by <adapter>`. Add `--level <level>` for a level adapter. The command makes `claimed/<task>/` atomically, writes `claim.md`, moves the subtask in and re-renders `now-running.md`. Exit 0 prints `claimed <task> by <adapter>`. Exit 1 with the line `lost <task>` on stdout is a lost claim, NOT an error. Take the next pending task. Never put two agents on one task. Any other exit, or exit 1 without that line, is a genuine failure: stop and surface it.

4. Hand the subtask to the adapter named in `--by` (Orchestrator). Where the host has a sub-agent spawn tool, spawn that adapter with the task reference. Start it in a fresh worktree while `## Session start` step 4 sends every new agent to one. Make that worktree after the claim, per `## Session start` step 6 and its sub-bullets. When the agent has a worktree, add its folder and the main checkout's path to the spawn. Pass nothing else. On Claude Code the tool is `Agent`, and `install/README.md` names each other host's tool. Where the spawn call takes a title or description, open it with the role, then the task and its ticket. For example: `Senior engineer: review LAND-008`, `QE: test LAND-008` or `Tech Lead: plan LAND-008`. Start a tiered engineer by adapter name, on Claude Code as a non-fork sub-agent. Pass no `model` or `effort` parameter on the spawn call. Where no sub-agent spawn tool exists, switch role per `agent-factory/roles/_role-switch-protocol.md`. If the host holds a role agent's command for approval, tell the human to answer the host's own approval prompt. `install/README.md` says where each host shows that prompt, where that is known.

5. Read the subtask's shared context per step 1 of WF16 (`node tools/grugops/note.js read <folder>`) before the work starts (role). Start from the verified findings, decisions, and recorded failed attempts, not a blank slate. Do not re-derive what the context already holds; do not retry a recorded failed attempt.

6. Implement the subtask (role). Write only after you verify. Record results into the shared verified context ONLY via WF16, under the honest note kind. The writer is `node tools/grugops/note.js add`, the host copy of `context-io.ts` `appendNote`. A `finding` needs a real stamp; soft results go in as `claim` / `observation`. Evidence pointing at a committed UAT spec goes in as an `artifact-ref`. It carries `sha`, `gate_run` and `content_hash`. `appendNote` consults the admission authority for EVERY note it takes, whatever its kind. A `finding` stamped `§14-gate#<id>` is admitted only against a live green verdict with that per-run id. An `artifact-ref` is admitted only against a live green verdict for its `gate_run`. A host repository with only a scripted install has no gate stamp, so there both are refused. A plugin install counts as a host too, and it carries the verdict verb. So a gate stamp there is no proof that a gate ran. WF16 step 3 names the record to write instead (residual R-41-10). Anything the authority refuses is refused here, and nothing is written. When the governance root cannot be named, every note is refused. WF16 names the stop. The admission rules live in WF16; this workflow references them and does not restate them. Coordination is ONLY through the on-disk substrate — never relay data agent-to-agent.

7. Run `node tools/grugops/claim.js done <task>` as the role's last act, once its notes are published (role). It moves the subtask to `done/`, releases the claim directory and re-renders `now-running.md`. It refuses with exit 1 when the task's context folder holds no sealed note since the claim's `at`. Its `not-done <task>:` line names any unsealed notes it found. Publish what is missing with `node tools/grugops/note.js add` per WF16, then run it again. Any other exit, or exit 1 without that line, is a genuine failure. Stop, surface it and leave the claim in place. Never move a subtask by hand. A Workflow 05 landing runs `done` before it commits the landing records, so its release lands with the merge. From a fresh worktree, the landing copies its release into that worktree before that commit, per `## Commit`. A consultant lens task, claimed `--by grugops-consultant-<lens>`, completes on its lens thread per Workflow 19, not on a sealed note.

8. Verify each close when the agent returns (Orchestrator). Confirm `done/<task>.md` exists and the notes are published. A task still in `claimed/` follows `## Keep capacity full`. When the returned agent's notes hold an `observation` whose body opens `problem-report:`, name it to the human. Leave that task's claim in place, and do not re-spawn the task until a human answers. Keep refilling other ready work. When the notes hold an `observation` whose body opens `left-running:`, decide now what happens to the processes it names.
   - Run `node tools/grugops/run-bounded.js --check-left <handle>` with the handle from that note. Exit 0 means nothing is left.
   - Run `node tools/grugops/run-bounded.js --stop-left <handle>` unless open work still needs those processes. Never stop one by its name or by a bare process id.
   - Record a `decision` note when open work needs them. Name the newest handle and the point to check again: the next agent return, or the ticket's landing.
   - Run the check again at that point, and decide again.
   - Escalate each `refused` line of either command to the human, and each `left running:` line that ends `no handle`.
   - Verify that none is left before the last open ticket lands. Stop each one, or name it to the human. A fresh session checks the handles in the notes of its unfinished tasks.

## Keep capacity full
A refill runs on every agent return or completion notice and on every user turn. No timer and no polling drives it. The same text holds on every host: the rules turn on whether a sub-agent spawn tool exists, never on a host name.

- Read `free`, then claim and dispatch up to that many subtasks per steps 3 and 4. End the turn only after that.
- Take ready work by board priority. A started ticket outranks a new one, each pull passes the Definition of Ready, and ties keep board order.
- Before claiming a subtask with a `returned:` line, read its folder per WF16 step 1. Leave it in `pending/` while three or more notes since the last `decision` note open with the same `salvage-left:` line. Name that task and its `salvage-left:` line to a named human each time the refill leaves it there. Record the human's answer in a `decision` note in its folder.
- Start such a subtask's agent in a fresh worktree when a note opens with a `salvaged` or `already salvaged` line for `main-checkout`. A note that opens with a `salvage-left:` line calls for one too. Make the worktree after the claim, per `## Session start` step 6 and its sub-bullets.
- Where no sub-agent spawn tool exists, a refill means taking the next ready task.
- With no ready work, claim nothing and end the turn.
- Close a finished agent by never reusing it. New work always goes to a fresh spawn of the named adapter.
- While `## Session start` step 4 sends every new agent to a fresh worktree, none starts in the main checkout. New work gets a fresh worktree per `## Steps` step 4. A re-spawn uses its task's worktree per the next bullet, or a fresh one when the task has none.
- When an agent returned and its task is still in `claimed/`, leave the claim alone. Resume or re-spawn the same adapter to publish what is missing and run `done`. The slot stays busy until then. A re-spawn works in the folder the task's newest `worktree:` note names, when one exists.
- A resume only finishes the agent's own unfinished task, and that task still counts as claimed. After a fresh session, prefer a re-spawn.
- Where no sealed-note writer exists, `done` keeps refusing and the slot stays busy. Stop per `## Stop conditions` and name the unsealed notes.
- Only the waiting ticket pauses. While one ticket waits on a human, keep refilling with other ready work. List the open human questions in the Next action line.

## Session start
Run the stale sweep only at session start, including the fresh-session fallback. No agent the Orchestrator spawned can still be running then.

1. Read `now-running.md` and `memory-bank/plans/board.md`.
2. Run `node tools/grugops/claim.js sweep`.
3. Report claim origin. Name each `foreign`, `live`, `unknown`, `kept` or `left` line that `sweep` prints to the human, who resolves it. Say "another machine" for a `foreign` line and "this machine" for a `live` line, and never print a host id. Never reclaim, re-spawn or release a task named on such a line. Release one only on a named human's word, with `node tools/grugops/claim.js release <task-id>`. For a `kept` line, show the human both copies, `pending/<task-id>.md` and `claimed/<task-id>/<task-id>.md`. Add `--keep pending` or `--keep claimed` to that command, as the human chose. Then record a `decision` note naming that human, through `node tools/grugops/note.js add <folder> --kind decision` per WF16. Keeping a claim needs nothing.
4. Salvage each gone agent's edits before any re-spawn. For each `dead` or `reclaimed` line, run `node tools/grugops/recover.js salvage <task-id> --by <adapter>`. The adapter is the `by` in `now-running.md` as read at step 1; leave out `--by` when it is empty. For each `salvaged` line, record a note per WF16 with `node tools/grugops/note.js add <folder> --kind observation --confidence low`. The folder is the one the subtask's `ref:` line names. Open the note's body with that `salvaged` line, which names the task, the branch, the commit and the checkout. Name the dead adapter in it too. Say in the note that nobody verified the edit. For an `already salvaged` line, record the note only when no note in that folder names the branch. That note opens with the `already salvaged` line. The line after a `salvaged` main checkout warns of a human's own work in progress. Repeat that warning in the note and to the human. Name each `ignored`, `not salvaged` and `refused` line to the human, and ask nothing about it yet. Never push, merge or delete a salvage branch. Never stash, reset, clean or force anything. The task's new agent gets the salvage note in its context. Each new agent of this session starts from committed state, per the sub-bullets below.
   - Look at each checkout a `not salvaged` or `refused` line names, before any new agent starts on the task. Change nothing in it.
   - When the line names a submodule or a git repository of its own, judge whether the task can have touched it. If so, run the same command with `--root <its path>`, which saves the edits in that repository.
   - When the reason can pass by itself, such as a time limit, run the same command once more.
   - For each `salvage-left:` line still true after that, record one `observation` note in the task's folder. Open its body with that line, and copy the lines it stands for below it.
   - Count the notes in that folder that open with the same `salvage-left:` line, the new one included. At three or more, start no new agent: ask a named human first, and leave the claim in place. A `reclaimed` task has no claim, so it waits in `pending/` until that answer. Record the answer in a `decision` note, and count only the notes after it.
   - The new agent needs a fresh worktree when a `salvaged` or `already salvaged` line names `main-checkout`. Salvage copies the edits and leaves them there, where a new agent works by default. It needs one too when the last run still prints a `salvage-left:` line, even when no line refused the checkout. Never start it in the old checkout then.
   - While a salvage note of this session names `main-checkout`, every new agent starts in a fresh worktree. Such a note is one this step wrote, or the note it found for an `already salvaged` line. The refill's dispatches follow this rule too, per `## Steps` step 4.
   - Then let step 6 start over with a new agent, in a fresh worktree when one is needed, and ask nobody. The refill starts a `reclaimed` task the same way, per `## Keep capacity full`.
5. Offer the leftover agent worktrees once, before any re-spawn. Run `node tools/grugops/recover.js worktrees`. When it prints numbered lines, show the human the whole list once, with each `refused` and `gone` line. Ask which ones to remove. The answer is `all`, the numbers, or `none`. Only on that answer, run `node tools/grugops/recover.js worktrees remove <answer> --list <fingerprint>`. Take the fingerprint from the `list` line. With no answer, remove nothing and go on with the next step. When no line is numbered, ask nothing, and report each `refused` and `gone` line. Report each `refused` and `kept branch` line of the removal. When the removal says the list changed, it removed nothing. List again and ask again. Never unlock, force or prune a worktree to get past a refusal. Only `.claude/worktrees/` is listed. Where other hosts keep agent worktrees is `UNKNOWN - verify`. The offer runs before step 6 makes any worktree for a new agent, so this session never offers one. A second session at the same time lists such a worktree as removable until its agent changes a file. Nothing written in it is lost: `recover.js` refuses a worktree with any change, ignored file, lock or unmerged commit.
6. Report each `dead` and `reclaimed` line as a claim whose agent is gone. Then finish each task named on a `dead` line. No agent runs it now. Before each re-spawn, run `node tools/grugops/claim.js adopt <task-id>`. It makes the claim this session's, so no other session takes the task. Re-spawn only on its `adopted` line. On a `not-adopted` line start nothing, and report that line to the human. Re-spawn the adapter named in `by`, to finish the task and run `done`. Where no sub-agent spawn tool exists, switch to that role instead. When step 4 calls for a fresh worktree, start the agent there, per the sub-bullets below. The re-spawn fills the slot the claim already holds. A row with an empty `by` names no adapter, so name that task to the human instead.
   - When step 4 calls for a fresh worktree, make it after the `adopted` line and before the re-spawn. Run `git worktree add -b <new-branch> .claude/worktrees/<name> <start>`, with a branch and a folder that do not exist yet.
   - Run `git check-ignore -q .claude/worktrees/` before that command. Exit 0 means git already ignores the folder. On exit 1, add the line `.claude/worktrees/` to `.git/info/exclude`, which changes no tracked file. Treat any other exit, or a failed write, as git not making the worktree.
   - `<start>` is the ticket's working branch. It is the branch the newest `worktree:` note in the ticket's task folders names. Without such a note, it is `grugops/ticket-to-pr-<id>`, when `git rev-parse --verify -q refs/heads/grugops/ticket-to-pr-<id>` exits `0`. Without either, it is the branch the newest `working-branch:` note in folder `<id>-branch` names. Use that branch only when the same `rev-parse` check exits `0` for it. A task of no ticket starts from `HEAD`. A task of a ticket starts from `<target>` when the newest `working-branch:` note names `none`, or a branch that check refuses. `<target>` is the branch finished work lands on, as Workflow 05 step 7 names it. When this clone lacks `<target>`, make it first, as that step says. When that step stops, treat it as git not making the worktree. Write each `<start>` but `HEAD` as a full name, `refs/heads/<branch>`. With a short name that only the remote has, git checks out that branch and makes no new one.
   - When a ticket has none of these, make no worktree for its task yet. Ask the Architect for that branch, not a human. Record an `observation` note in folder `<id>-branch`, its body opening `find-branch: <id> <task>`. Queue subtask `<id>-branch` per `## Steps` step 1, its `ref:` naming that folder. Dispatch it to `grugops-architect-design` per `## Steps` steps 3 and 4. Its worktree starts from `<target>`. Folder `<id>-branch` is not one of the ticket's task folders, so its `worktree:` note is not the ticket's. Leave the waiting task's claim in place. Once that subtask is in `done/`, make the task's worktree per these sub-bullets.
   - The Architect looks in the ticket's notes and in git for the branch with the ticket's newest commit. It records an `observation` note in folder `<id>-branch`, its body opening `working-branch: <b>`. Its body opens `working-branch: none` when no branch outside `grugops/salvage/` holds such a commit. It moves no ticket on the board.
   - Name both to the human. Record both in an `observation` note in the task's folder, its body opening `worktree: .claude/worktrees/<name> <new-branch>`. The new agent uses that branch for the rest of the ticket.
   - Give the agent that folder as its only workspace, never the old checkout. Tell it the main checkout's path too, for `claim.js` and `note.js` per `## Steps`.
   - When git cannot make that worktree, start no agent, and ask a named human at once. This rule is the one exception to the count of three. Leave the claim in place, and record the answer in a `decision` note.
7. If `.grugops/factory.config.json` declares `upstream`, run `node tools/grugops/upstream.js check` and report each printed line. On `head-moved`, keep working at the pin, and never edit a pin. On `blob-mismatch` or `UNKNOWN - verify`, report each subtask reading that source as `BLOCKED` with the reason Workflow 20 names. Then run `node tools/grugops/upstream.js requests` and report each printed line per Workflow 20.
8. Refill per `## Keep capacity full`.
9. Record the delivery notice once. Give it only when `.grugops/factory.config.json` has no `delivery` key. Give it only when neither `memory-bank/60-progress.md` nor `memory-bank/plans/archive/progress.md` holds a `delivery-notice: shown` line. Then tell the human in two sentences. Say `delivery` now chooses how finished work lands, and nothing changed except the agent code review in every gate. Add that Workflow 00 step 12 chooses it. Then append `delivery-notice: shown <date>` to `memory-bank/60-progress.md`. Record the model notice once in the same way. Give it only when `delivery` exists without a `model` key. Give it only when neither of those two files holds a `model-notice: shown` line. Then tell the human in one sentence that grugops now has branching models. Say in it that a named human picks one by asking in this session. Then append `model-notice: shown <date>` to `memory-bank/60-progress.md`. Leave the configuration file as it is. The two notices never come together, because one needs an absent key and the other a present one. Say nothing else about `delivery` at session start, and never show its values.

The sweep reads each claim's origin first: the host id, session and process id that `claim` recorded. It acts only on a claim from this machine whose process is gone. Such a claim older than `queue.stale_ttl_minutes` is reclaimed. The subtask returns to `pending/` by atomic rename, and the claim directory is released. A returned subtask gains one `returned:` line, so state-check still counts its notes as claimed work. Inside the TTL it is printed as `dead <task>` and left for steps 4 and 6. It judges a dead claim with no usable `at` by its directory's modified time against the same TTL. A claim from another machine, from a running process or with no recorded origin is printed and left for a named human, at any age. A claim has no recorded origin when its record predates this release, when its host gave no process id, or when its record is tampered. A claim whose subtask already sits in `done/` is released, not reclaimed. A stale dead claim whose subtask already sits in `pending/` is kept and printed as `kept <task>`, and the pending copy stands. A stray file or an unsafe name in `claimed/` is never reclaimed, and the sweep prints it as `left <name>`.

Inside a live session, report a long claim and leave it in place. Reclaiming it could hand a slow agent's task to a second agent. Two residuals remain, both accepted. A process id the system has reused reads as live, so the sweep asks a human instead of acting. Two machines with the same host name share a host id, so a claim from the other machine can read as this machine's.

Only Claude Code sets `CLAUDE_PID` today. So only there can the sweep class a leftover claim `dead`, and only there can session start recover it without a human. On Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi a claim records `pid: unknown`. Every leftover claim there is printed as `unknown` and waits for a named human. Recovery without a human on those hosts is a known limit, not a gap. Whether those hosts give a shell command a process id is `UNKNOWN - verify`.

## Session compaction
Session compaction is about the Orchestrator's own session context. It is not note compaction, which Workflow 18 owns under the name context compaction. Role agents are short-lived, one task each, so this guidance covers the Orchestrator only. It is guidance, not a gate, and it adds no config key.

Three triggers apply, all observable by the Orchestrator:

- A ticket boundary: a ticket reaches a PR, Done or a stop.
- About 10 closed agents since the session started or last compacted. Keep this count in memory, with no on-disk counter. Any compaction or fresh session resets it.
- A host signal: an auto-compact notice, a low-context warning, or the human saying the usage readout is near ~400k.

When a trigger fires, follow these steps once, however many triggers fired together. Never ask the human.

1. Pause dispatch: stop refilling and let running agents finish.
2. Confirm the queue, the board and the notes are on disk.
3. Compact the session if the host lets the Orchestrator do that.
4. Otherwise checkpoint: commit queue and context state on the work branch per `## Commit`, then carry on refilling. Run the branch guard first, and never commit to a protected branch. A host auto-compaction then loses nothing. The tips below bring it forward.

With nothing running, the pause ends at once. The first act after any compaction is to re-read `now-running.md` and the board, then refill. No sweep runs here, because agents the Orchestrator spawned can still be running.

A fresh session is the fallback on every host. It starts from committed state, on this machine or another, and follows `## Session start`.

### Operator tips (optional)
These settings are the operator's choice, and the installer writes none of them.

- Claude Code: run `/autocompact 400k`.
- Codex CLI: set `model_auto_compact_token_limit = 400000` in `config.toml`.
- Pi: set `compaction.reserveTokens` in `.pi/settings.json`. The right value depends on the model's context window.
- Antigravity CLI, OpenCode and GitHub Copilot CLI: use the fresh-session fallback.

## Stop conditions
- The claim is lost (`claim` prints `lost <task>` and exits 1) → do not proceed on that task; move to the next pending task. Do not retry the same claim in a tight loop.
- `claim` exits 2 (a missing subtask, a refused owner, a permission failure) → stop; a real error is never swallowed into a false "lost". Surface it.
- A result cannot be honestly admitted by WF16 (no real stamp, budget exhausted, no sealed-note writer) → stop and hand to a human per WF16. Do not fake a stamp; do not mark the task done on an unverified result. `checkpoint: exhaust_self_fix_budget`

## Board moves
None of its own. The queue and `memory-bank/plans/board.md` are two different substrates and must never be conflated. The queue tracks subtask ownership (pending → claimed → done) inside one ticket's work, while the board tracks the ticket through the delivery columns. Claiming a subtask does not move a ticket, and moving a ticket does not claim anything. The board move belongs to the invoking workflow.

## Trace updates
None of its own. Ownership is not part of the requirement→code→test→release trail — the rendered trace records what was built and verified, not who picked it up. The now-running registry record (`claimed/<task>/claim.md`) is the ownership record and is complete on its own. The invoking workflow's roles publish the refs on notes per Workflow 16, and the render adds them.

## Done condition
The subtask was claimed exactly once (atomic `mkdirSync`), and transitioned pending → claimed → done by atomic rename. Its results were recorded only through WF16 (`context-io.ts`) under an honest kind. No data was relayed agent-to-agent — coordination flowed only through the on-disk queue and shared context. Its claim directory was released, so `now-running.md` shows only running work. A Workflow 05 landing released it before its landing records were committed, so `target` holds no claim for the landed ticket. From a fresh worktree, its records were committed through that worktree, never in the main checkout. Each stale claim from this machine whose process is gone was reclaimed by the session-start sweep. Each fresh one was adopted before its re-spawn. Every other leftover claim was reported to a named human.

## Commit
Commit the queue and context state this workflow advanced per `agent-factory/_commit-convention.md` — branch guard first (never a protected branch), then `type(scope): summary`. The artifacts are the moved subtask records and any `notes/` / derived `index.*` that `context-io.ts` produced. This workflow claims and schedules work; it never merges and never deploys.

While session start step 4 calls for a fresh worktree, commit a worktree agent's records through its worktree, never in the main checkout. That worktree is the folder its task's newest `worktree:` note names. After each return, copy the task's context folder from the main checkout to the same path there. Copy the task's queue file to the same path there too. For a copy of that file in another queue folder there, run `git -C <worktree> rm -q -- <path>`. Copy folder `<id>-branch` and the queue file of its task there too, when they exist. Commit nothing through the worktree of an Architect task from `## Session start` step 6. Stage the records with `git -C <worktree> add -- .grugops`. When `git -C <worktree> diff --cached --quiet` then exits `0`, make no commit. Otherwise commit them with `git -C <worktree> commit`, naming the task in the message. Make that commit before session start step 6 makes the ticket's next worktree, so that worktree starts with these records. Never switch the main checkout's branch while that rule is on. The main checkout keeps its own copies of the records, uncommitted. Name those copies to the human at the session's end, since git refuses a pull of `target` over them.
