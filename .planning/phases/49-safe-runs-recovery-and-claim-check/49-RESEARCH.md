# Phase 49: Safe runs, recovery and claim check - Research

**Researched:** 2026-12-16
**Domain:** process bounding (Node `child_process`, POSIX process groups, systemd transient scopes, Windows `taskkill`), queue claim liveness, git salvage and worktree hygiene, installer doctor, generated adapter text
**Confidence:** HIGH for the Linux and Claude Code facts (measured on this machine and read in vendor docs this session); MEDIUM for macOS and Windows behaviour (docs, no live run); LOW / `UNKNOWN - verify` for how the five non-Claude hosts expose a session id or process id.

## Summary

Every piece of this phase fits patterns the repository already has: a new host runnable in the `scripts/runnable-ref/*.ts` → committed `.js` → `tools/grugops/*.js` shape, a config object read at use with defaults like `queue`, a new claim-record field set behind the existing CR-02 field-injection guard, a report line in `state-check.js` like `ROLLABLE`, one generated sentence beside `HARD_LIMIT`, and a wording change inside the doctor's single kit-route authority. No package is installed. The milestone research (`.planning/research/STACK.md`, `PITFALLS.md`, `ARCHITECTURE.md`) already covers most of the design; this file resolves what CONTEXT.md left open and adds measurements taken today.

Four measurements change or sharpen the plan. (1) On Claude Code each Bash call runs under a **fresh, short-lived shell**, so `process.ppid` of `claim.js` names a process that is gone a moment later; recording it would make every live claim read as dead, the unsafe direction. Claude Code documents `CLAUDE_PID` (its own process id, v2.1.214+) and `CLAUDE_CODE_SESSION_ID`; both are present in this session. No equivalent was found for the other five hosts, so there the pid is not recorded and the claim's liveness reads as unknown, which D-08 already routes to a named human. (2) `systemd-run --user --scope` with `-p OOMPolicy=stop` leaves the scope `failed` with `Result=oom-kill`, which `run-bounded.js` can read to tell a memory stop from the child's own SIGKILL; without it the scope is garbage-collected and the cause cannot be read. It also leaves a failed unit that must be `reset-failed`. (3) A POSIX process-group kill misses a grandchild that called `setsid`; `systemctl --user kill <unit>.scope` gets it. `-p RuntimeMaxSec=` on the scope enforces the time limit even if `run-bounded.js` itself is killed. (4) `systemd-run`'s own failure exits 1, the same as a child's exit 1, so the capability must be probed before the real run.

**Primary recommendation:** Build `run-bounded.js` as an embedded runnable (joins `RUNNABLE_SET`), with the systemd scope as the Linux path (MemoryMax + MemorySwapMax=0 + RuntimeMaxSec + OOMPolicy=stop), process-group kill on other POSIX, `taskkill /T /F` on Windows; record `host` (hash), `session` and `pid` in `claim.md` from `CLAUDE_PID`/`CLAUDE_CODE_SESSION_ID` only, never from `process.ppid`; put salvage and the worktree offer in one new recovery runnable that runs git in exec form; and serialize every plan that changes an embedded authority, because each one moves `RUNNABLE_SET_STAMP` in every runnable.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Bounded run (`run-bounded.js`)
- **D-01:** Wall-clock default is **600 s** when the agent passes no time limit.
- **D-02:** Wall-clock ceiling is **3600 s** by default. `run-bounded.js` refuses a requested limit above the ceiling, by name; going past it means a named human runs the command.
- **D-03:** Memory default is **25% of total RAM**; memory ceiling is **50% of total RAM**. An agent may ask for less than the default or more, up to the ceiling, never above it.
- **D-04:** All four numbers (time default, time ceiling, memory default, memory ceiling) are optional `factory.config.json` keys in one object, following the `queue` pattern: read at use, a missing key or object degrades to 600 s / 3600 s / 25% / 50%, and a missing key is never an error. The validator refuses a default above its ceiling and a non-positive or non-numeric value. Document the keys in `agent-factory/config/factory.config.md`. Key and object names are the planner's call. — **Reversibility:** costly — a public config contract in host repositories; renaming later needs validator, docs and migration changes.
- **D-05:** Scope of the rule: every probe, fuzzer, stress loop, benchmark or one-off script (BOUND-01), **plus any command the agent expects might outlast the host's tool timeout**. Gate commands (install, lint, typecheck, unit, build, e2e) keep their own runner and are not routed through it.
- **D-06:** Where no systemd user scope exists (macOS, Windows, Linux without user systemd), run with the time limit only and print `memory: not enforced`. No RSS polling, no refusal. Where it exists, cap through `systemd-run --user --scope -p MemoryMax=…` and print the applied cap.
- **D-07:** On a limit stop, print one named last line (e.g. `run-bounded: stopped at time limit 600 s (process tree killed)` / `… memory limit …`) and exit with a fixed code: **124 for the time limit** (as GNU `timeout`), and a separate fixed code for the memory limit, so an agent can tell a limit stop from the command's own failure. The child's own exit code passes through when no limit fired. The exact memory code is the planner's call; record both codes in the runnable exit contract. — **Reversibility:** costly — exit codes become part of the runnable contract (`runnable-exit-contract.test.ts`) that agents and docs rely on.

#### Claim origin and foreign claims
- **D-08:** `claim.js claim` records three new fields in `claim.md`: a **host** id, an Orchestrator **session** id, and a **pid**. At session start: same host and the pid gone = a dead claim this session may recover; same host and the pid alive = another live session; another host = a foreign claim. Live-session and foreign claims go to a named human. A reused pid reading as alive errs toward asking the human, which is the safe direction. — **Reversibility:** costly — the claim record grammar changes for committed queues in host repositories; readers, the sweep, the field-injection guard and fixtures all move.
- **D-09:** The host id is a **short sha256 hash of the hostname**, never the raw hostname. The queue is committed, so a raw name would go into public git history. Reports say "this machine" or "another machine".
- **D-10:** A claim written before this change (no host, session or pid) is **origin unknown**, and a named human decides. It is never treated as this machine's.
- **D-11:** `claim.js sweep` **never reclaims** a foreign, live-session or unknown-origin claim, whatever its age. It prints each one on its own line (for example `foreign <task>`, `live <task>`, `unknown <task>`) and leaves it in place. TTL reclaim stays only for dead claims from this machine. Update the `stale_ttl_minutes` row in `factory.config.md`, which today says "no pid/host liveness is read".
- **D-12:** A named human's decision on such a claim is carried out with a new **`claim.js release <task>`**, which moves the subtask back to `pending/` and releases the claim, plus a `decision` note naming the human. "Keep" does nothing. The Orchestrator runs `release` only on a named human's word.
- **D-13:** A dead claim from this machine, once salvage has run, is **re-spawned as today** (Workflow 17 step 3: the adapter named in `by`, in the slot the claim holds). The new agent starts from committed state and can read the salvage observation note.

#### Salvage of a dead agent's edits
- **D-14:** Salvage runs **automatically** at session start for a dead claim from this machine, then is reported. It deletes and changes nothing, so it needs no prior yes.
- **D-15:** Mechanism: **snapshot with the files untouched.** Build a commit from the working tree through a temporary index (`GIT_INDEX_FILE`) and point a new branch `grugops/salvage/<task>-<date>` at it. The working tree, the real index and the checked-out branch stay exactly as they were. Never stash, reset, clean, `--force` or `branch -D`. The salvage branch stays local, is never pushed by an agent and is never merged.
- **D-16:** The snapshot holds **tracked changes plus untracked files, and never gitignored files** (`.env`, thread files). Ignored files stay on disk, untouched, and the report names them.
- **D-17:** The salvage is recorded as an unverified **`observation` note** (never `claim` adopted as verified, never `finding`) naming the task, the dead adapter, the salvage branch and its commit.
- **D-18:** Edits in the **main checkout** (sequential path, or a host without worktree isolation) are snapshotted the same way. The note and the report flag that they may include the human's own work in progress and are not credited to the dead agent alone.

#### Worktree cleanup offer
- **D-19:** Order at session start: claim-origin report, then salvage, then the worktree offer (recovery before cleanup).
- **D-20:** List only worktrees under **known host agent paths**: `.claude/worktrees/` today. Other hosts' paths are added only once verified and are marked `UNKNOWN - verify` until then. A worktree the human made by hand elsewhere is never listed.
- **D-21:** Refuse removal (list it apart, with a reason) for a worktree holding ignored files, a lock, or **unmerged commits**. A commit counts as merged only when another local branch or remote-tracking ref also contains it (`git branch -a --contains`, excluding the worktree's own branch).
- **D-22:** The offer is **one numbered list with one answer**: removable worktrees numbered, refused ones listed apart with reasons. The human answers `all`, a set of numbers, or `none`. Nothing is removed without that answer.
- **D-23:** On approval: `git worktree remove` (never `--force`), then `git branch -d` for its branch (never `-D`). If git refuses the branch delete, report it and keep the branch.

### Claude's Discretion
- **Problem-report note (RECOV-05):** an `observation` note, not a new kind; the six-kind schema stays closed. Marking convention (for example a fixed first-line prefix in the body or an existing field) is the planner's call, checked against the closed note-key grammar. Prefer an `observation` to a new stop bullet (`WORKFLOW_STOP_BULLET_COUNT`).
- **`UNQUEUED` wiring (UNQ-01):** `state-check.js` prints one `UNQUEUED` line per sealed role note that no claimed or done subtask refers to, exit code unchanged. Workflow 17 § Session start reports those lines; it is a report, not a gate. Fixtures shaped like the OpenCode and Pi 47-16 repositories (no `.grugops/queue/` at all).
- **`kitRoot` (RECOV-04):** the doctor's `kitRouteFindings` already fails when the route is unreadable. Add the specific "recorded `kitRoot` does not exist on this machine" wording (existence test only, no OS guessing), and make `writeMarker` replace a kept `kitRoot` that does not exist instead of keeping it. Test and document whether `install.json` is meant to be committed, and the re-install of `KIT=` lines when no kit file changed.
- **Run docs (BOUND-04):** location (`install/README.md` or `docs/usage.md`) is the planner's call. List `DefaultOOMPolicy=continue` (the user's tested host setting), a separate scope or tmux window for children, and `CLAUDE_CODE_TOOL_MEMORY_LIMIT`. Each is marked `UNKNOWN - verify` unless run live.
- **Session id and pid source (D-08):** how claim.js gets a stable Orchestrator session id and which process's pid it records across six hosts is open. claim.js runs under a shell the host spawns, so `process.ppid` may be a short-lived shell. Resolve in planning; mark host-specific behaviour `UNKNOWN - verify`.
- **Process-tree kill:** process group plus `kill(-pgid)` on POSIX, `taskkill /T /F` on Windows; never kill by process name.
- **Probe-rule text:** lives in `_role-switch-protocol.md` (`## Commands` or a new section), says to stop every background command the agent started before hand-back and to say so in the hand-back. One pointer sentence is generated beside `HARD_LIMIT` in `scripts/generate-role-adapters.ts`. No role-file prose.

### Deferred Ideas (OUT OF SCOPE)
- Memory bound on macOS and Windows by polling the process tree's RSS: rejected for now (D-06); revisit only if a live incident shows the time bound is not enough there.

#### Reviewed Todos (not folded)
- Define a branching model with multiple options: Phase 51.
- Repeat the 47-15 red-team attacks on other hosts (R-11): Phase 53.
- Explore a dynamic role agent: Phase 53.
- Run a harness audit: Phase 53.
- Run the 45-06 graft-protection check on Windows: Phase 50.
- Make the CI `test (windows-latest)` job green: Phase 50.
- Give the bootstrap `UNKNOWN - verify` stack item an owner (WR-10, WR-04): Phase 51 (TIDY-02).

Also out of scope (CONTEXT § Phase Boundary): the live OpenCode/Pi rerun (UNQ-02, Phase 53), Windows CI (Phase 50; `run-bounded.js` must be written portable, but its windows-latest pass is WIN-03), branching (Phase 51).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| BOUND-01 | Probes run through `tools/grugops/run-bounded.js`: wall-clock limit, whole process tree killed on Linux, macOS, Windows | § Pattern 1 (spawn/kill per OS), measurements M3, M4, M5; Pitfalls 1-4 |
| BOUND-02 | Memory cap where a systemd user scope exists; print which limits applied, `memory: not enforced` otherwise | § Pattern 1 capability probe and scope properties; measurements M1, M2, M6 |
| BOUND-03 | One pointer to the probe rule in every role adapter on all six hosts; the rule says stop every background command before hand-back and say so | § Pattern 5 (two generators: `specialistBody`/`coordinatorBody` and `subagentBody`) |
| BOUND-04 | Run docs: how to start the Orchestrator so a child's OOM kill cannot stop it, each `UNKNOWN - verify` unless run live | § Pattern 8; measurement M7 (this session's cgroup shows the capdesk shape) |
| RECOV-01 | Session start reports dead claims; foreign/live/unknown claims go to a named human, never auto-reclaimed | § Pattern 2 (identity fields, classification), measurement M8, M9 |
| RECOV-02 | Dead agent's uncommitted edit → unverified `observation` + salvage branch, never discarded or adopted | § Pattern 3 (temp-index snapshot), measurement M10 |
| RECOV-03 | List leftover agent worktrees, offer removal, refuse ignored files / unmerged commits / lock, delete nothing unasked | § Pattern 4, measurement M11 (non-force remove deletes ignored files) |
| RECOV-04 | `install --check` reports a recorded `kitRoot` absent on this machine; re-install replaces it | § Pattern 7 (`kitRouteFindings`, `writeMarker` `kept()`) |
| RECOV-05 | Problem-report `observation` on an unattended run | § Pattern 6 (body prefix convention) |
| UNQ-01 | `state-check.js` prints `UNQUEUED` per role note no claimed/done subtask refers to; exit code unchanged; 47-16-shaped fixtures | § Pattern 6, fixture shapes read from the 47-16 run repositories |
| TIDY-01 | Installer closing notes name `.grugops/factory.config.json` and print `<kit>/config/factory.config.md`; README step 1 says the same | § Pattern 7; README step 1 sits under claim anchor `C-28-005` |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- Tooling is TypeScript compiled with `tsc` to committed `.js`; a freshness check fails on drift. Host machines run the committed `.js` with **zero runtime dependencies**; dev deps are only `typescript`, `vitest`, `@types/node`. → `run-bounded.ts` and any recovery runnable import `node:` builtins only.
- Node 22+ is the floor (this machine runs v26.14.0; do not use an API newer than 22).
- Safety (hard): agents never deploy to production without named human confirmation; the git host is the hard floor. grugops does not parse shell strings to decide what a command is (33.1 D-17). → `run-bounded.js` must not inspect or classify the command it runs.
- Single-source: role text lives once; adapters are thin generated pointers, never hand-edited.
- Zero-config first: honor `factory.config.json` when present, lean defaults when absent.
- Voice: plain English in role prompts and docs; no grug voice in instructions, security findings or disclaimers.
- Installers: idempotent, additive, dry-run-capable, reversible; never overwrite or delete user content.
- No fabrication: unknown commands are `UNKNOWN - verify`; never fake a gate, test result or citation.
- Minimal AGENTS.md: any AGENTS.md change is its own task with claim anchors re-measured. This phase's requirements do not need an AGENTS.md edit.
- Brand: lowercase `grugops`.
- GSD workflow enforcement: edits go through a GSD command (the executor runs under `/gsd-execute-phase`).
- Machine constraints (user memory): never run two vitest processes at once; the full suite takes more than 600 s and `/tmp` quota can give false EDQUOT failures — run targeted test files; check vendor docs before resting a plan on a host CLI ability.

## Architectural Responsibility Map

grugops has no browser/server tiers; its tiers are the kit text, the host runnables, the installer, git, and the OS.

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Wall-clock bound + tree kill | Host runnable `run-bounded.js` | OS (process groups, systemd scope, `taskkill`) | Prose alone failed in capdesk; the runnable is the one cross-platform form |
| Memory cap | OS (systemd scope cgroup) | `run-bounded.js` (probe, report) | Only a cgroup caps Buffer/native memory (STACK M: `--max-old-space-size` let 430 MB through) |
| Probe rule wording | Kit text `_role-switch-protocol.md` | Generated adapter pointer | Single-source; the adapter pointer reaches spawned agents that never read the protocol |
| Claim identity (host/session/pid) | `scripts/claim.ts` (embedded into `claim.js`) | Host env (`CLAUDE_PID`, `CLAUDE_CODE_SESSION_ID`) | The record writer and the sweep share one authority |
| Dead/live/foreign/unknown classification | `scripts/claim.ts` sweep (pure function, injected liveness) | Workflow 17 § Session start (reports, asks human) | Mechanical decision in code; human decision in workflow |
| Salvage snapshot + worktree offer | New recovery runnable (git in exec form) | Workflow 17 (ordering, note write, the numbered question) | Multi-step git (temp index) is error-prone as prose; `claim.js` promises "runs no git" |
| `UNQUEUED` report | `state-check.js` | Workflow 17 § Session start | state-check already reads context roots and is run by WF05/WF09 |
| `kitRoot` existence | Installer doctor `kitRouteFindings` + `writeMarker` | — | One existing authority; Pitfall 16 forbids a second check |
| Config pointer | Installer closing notes + README step 1 | Claim registry row | TIDY-01 |

## Standard Stack

### Core
| Library / tool | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `node:child_process` `spawn`, `spawnSync` | Node 22+ (local v26.14.0) | Run the probe; run `systemd-run`, `systemctl`, `taskkill`, `git` in exec form | Stdlib; zero-dependency host contract [VERIFIED: local `node --version`] |
| `process.kill(pid, 0)` | Node 22+ | Liveness test of a recorded pid | "Sending signal `0` can be used as a platform independent way to test for the existence of a process." [CITED: nodejs.org/docs/latest-v22.x/api/process.html] |
| `node:os` `hostname()`, `totalmem()` | Node 22+ | Host id hash (D-09); 25%/50% memory (D-03) | Stdlib [VERIFIED: measured locally, totalmem 29.5 GiB] |
| `node:crypto` `createHash("sha256")` | Node 22+ | Host id hash | Already imported by the claim embed (`createHash, randomUUID`) [VERIFIED: scripts/runnable-ref/claim.ts:98] |
| `systemd-run --user --scope` | systemd 259 here | Per-probe memory cap and isolation | Measured: MemoryMax kill, scope moves the probe out of the Orchestrator's tmux scope [VERIFIED: measured M1, M7] |
| `taskkill /PID <pid> /T /F` | Windows built-in | Windows tree kill | `/t` "Ends the specified process and any child processes started by it" [CITED: learn.microsoft.com, via .planning/research/STACK.md] |
| `git` | 2.53.0 here (≥ 2.36 for `worktree list --porcelain -z`) | Salvage (temp index), worktree list/remove, branch -d | Already a host prerequisite [VERIFIED: local `git --version`] |

### Supporting
| Tool | Purpose | When to Use |
|------|---------|-------------|
| `systemctl --user show <unit>.scope -p Result --value` | Read `oom-kill` / `timeout` after the scope ends | Only on the systemd path, only with `-p OOMPolicy=stop` (M2) |
| `systemctl --user kill --signal=SIGKILL <unit>.scope` | Kill every process in the scope, including `setsid` escapees | systemd path, at the time limit (M4) |
| `systemctl --user reset-failed <unit>.scope` | Remove the failed scope unit run-bounded created | After reading `Result` (M2 leftover) |
| `git check-ref-format --branch` | Validate the salvage branch name built from a task id | Before `git branch` (task ids allow `..`) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Embedded runnable (joins `RUNNABLE_SET`) | Standalone runnable like `host-protection.js` (in `RUNNABLES`, not in `RUNNABLE_SET`) | Standalone avoids moving `RUNNABLE_SET_STAMP`, but then the D-04 config parser must either be retyped (forbidden "NOTHING HERE IS RETYPED") or the validator must import from `scripts/runnable-ref/`. Embedded gives version-skew reporting by `state-check.js`. **Use embedded.** |
| `CLAUDE_PID` | `process.ppid` / ancestor walk | `process.ppid` is a per-call shell (M8) → live claims read dead. Ancestor walk needs `/proc` (Linux), `ps` (macOS), CIM (Windows) and guesses which ancestor is the host; on sandboxed hosts the grandparent can be a wrapper. Not recommended. |
| `OOMPolicy=stop` on the probe's own scope | Default policy | Default (`DefaultOOMPolicy=continue` here) garbage-collects the scope → `Result` unreadable (M2). `stop` only stops the probe's own scope. |
| `node --max-old-space-size` | — | Bounds V8 heap only; never present it as a memory limit [VERIFIED: .planning/research/STACK.md measurement, 430 MB of Buffers under a 64 MB heap flag] |
| `ulimit -v` / `prlimit --as` | — | Kills node at V8 start-up (exit 133) [VERIFIED: STACK.md measurement] |

**Installation:** none. No package is added.

**Version verification:** no npm package recommended; nothing to verify on a registry.

## Package Legitimacy Audit

This phase installs no external package (runtime or dev). Hold `typescript ~6.0.3` and `vitest ~4.1.x` as they are (STACK.md: a compiler change rewrites committed `.js` and floods the freshness gate).

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| (none) | — | — | — | — | — | — |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Measurements taken this session (2026-12-16, Linux 7.0, systemd 259, Node 26.14.0, git 2.53.0, Claude Code 2.1.348)

Raw output is quoted so each claim is checkable.

- **M1 — capability probe is cheap and exit-coded.** `systemd-run --user --scope --quiet -p MemoryMax=1G true` → `probe exit=0`, `real 0m0.024s`. [VERIFIED: measured]
- **M2 — memory-stop cause is readable only with `OOMPolicy=stop`.** With the default policy (this user has `DefaultOOMPolicy=continue`): `default exit=137` then `LoadState=not-found ActiveState=inactive Result=success` (scope collected). With `-p OOMPolicy=stop`: `stop exit=137` then `LoadState=loaded ActiveState=failed Result=oom-kill`. The failed unit stays listed (`● grugops-probe2-….scope loaded failed failed`) until `systemctl --user reset-failed <unit>.scope`. Note the `.scope` suffix: `systemctl --user show <name>` without it looks up `<name>.service` and reports `not-found`. [VERIFIED: measured]
- **M3 — child exit passes through a scope.** `systemd-run --user --scope --quiet --unit=… -p MemoryMax=64M sh -c 'exit 3'` → `plain exit=3`. [VERIFIED: measured]
- **M4 — process-group kill misses a `setsid` grandchild; a scope kill does not.** Prototype spawns `sh -c 'sleep 3171 & sleep 3172 & (setsid sleep 3173 &) ; wait'` with `detached: true`, then `process.kill(-pid, "SIGKILL")`: `left: 1098098 sleep 3173` / `exit null SIGKILL left 1`. Same inside a scope plus `systemctl --user kill --signal=SIGKILL <unit>.scope`: `exit null SIGKILL left 0`. [VERIFIED: measured, scratch prototype]
- **M5 — `RuntimeMaxSec` bounds a scope by itself.** `systemd-run --user --scope … -p RuntimeMaxSec=2 -p OOMPolicy=stop sh -c 'sleep 3191 & sleep 3192; :'` → `exit=143 after 2s`, `Result` `timeout`, state `failed`. [VERIFIED: measured]
- **M6 — `systemd-run`'s own failure is exit 1, like a child's.** No bus: `Failed to connect to user scope bus …` / `no-bus exit=1`. Bad property: `Unknown assignment: NoSuchProp=1` / `bad-prop exit=1`. Child exit 1: `child1 exit=1`. So the probe must run first, with the same property set. [VERIFIED: measured]
- **M7 — the capdesk shape is live in this session.** `/proc/self/cgroup` of a tool command and of `$CLAUDE_PID` are both `…/user@1000.service/tmux-spawn-003be033-….scope`; a `systemd-run --user --scope` child is in `…/app.slice/run-p1103817-i210765328.scope`. So without a scope, a runaway probe shares the Orchestrator's scope; with one, it does not. [VERIFIED: measured]
- **M8 — `process.ppid` is a short-lived shell on Claude Code.** Ancestor chain of `node` run from the Bash tool: `node-MainThread` → `bash` (pid 1090911) → `claude` (4194190) → `bash` → `tmux: server`. The next call's shell had another pid (`bash-c-ppid=1091116`). `CLAUDE_PID=4194190` equals the `claude` process. This subagent sees `CLAUDE_CODE_CHILD_SESSION=1` and the same `CLAUDE_PID`, so sub-agents run inside the one host process on 2.1.348. [VERIFIED: measured]
- **M9 — `process.kill(pid, 0)` outcomes.** `1 EPERM` (exists, not ours → alive), own pid `alive`, `4194300999 ERR_INVALID_ARG_TYPE` (a huge recorded value throws a TypeError, not ESRCH). [VERIFIED: measured]
- **M10 — temp-index salvage leaves everything as it was.** In a scratch repo with a staged edit, an untracked file and an ignored `secret.env`: `GIT_INDEX_FILE=$TMPI git read-tree HEAD; GIT_INDEX_FILE=$TMPI git add -A; git write-tree; git commit-tree … -p HEAD; git branch grugops/salvage/t1-2026-12-16 <commit>` → the commit holds `a.txt | 1 +` and `new.txt | 1 +` only; `real index unchanged`; `worktree status unchanged`; branch still `main`. A second `git branch` with the same name: `fatal: a branch named 'grugops/salvage/t1-2026-12-16' already exists`. [VERIFIED: measured]
- **M11 — worktree facts on git 2.53.0.** A worktree whose only extra file is ignored: `status` shows `!! secret.env`; `git worktree remove .claude/worktrees/w1` (no `--force`) → `removed w1 (exit 0)` and the ignored file is gone. Locked: `fatal: cannot remove a locked working tree, lock reason: agent x` / `use 'remove -f -f' to override or unlock first` / exit 128. `git worktree list --porcelain -z` records: `worktree <path>`, `HEAD <sha>`, `branch refs/heads/<b>`, `locked <reason>`, records separated by an empty field. [VERIFIED: measured]

## Architecture Patterns

### System Architecture Diagram

```
Role agent wants to run a probe / long command
        │
        ▼
node tools/grugops/run-bounded.js [--time S] [--memory SIZE|PCT] -- <cmd> <args…>
        │  read .grugops/factory.config.json (bounds object) at use → defaults 600/3600/25%/50%
        │  refuse a request above a ceiling (by name) → exit could-not-run
        ▼
  platform? ──Linux + probe `systemd-run --user --scope -p <same props> true` exits 0──► systemd path
        │                                                                     │
        │ else (macOS, Windows, Linux w/o user systemd)                       │ spawn detached:
        ▼                                                                     │ systemd-run --user --scope --quiet
  time-only path; print "memory: not enforced"                                │  --unit=grugops-bounded-<pid>-<rand>
        │ POSIX: spawn detached (own process group)                           │  -p MemoryMax=<bytes> -p MemorySwapMax=0
        │ Windows: spawn, windowsHide                                         │  -p RuntimeMaxSec=<s> -p OOMPolicy=stop  -- <cmd>
        ▼                                                                     ▼
  timer fires? ──yes──► POSIX kill(-pgid) / Windows taskkill /T /F      timer fires? → kill(-pgid) + systemctl kill <unit>.scope
        │                     → last line "stopped at time limit", 124        child SIGKILL & Result=oom-kill → "stopped at memory limit", <mem code>
        │                                                                     Result=timeout → time-limit line, 124
        ▼                                                                     reset-failed <unit>.scope
  child exits by itself → pass its code through (signal → 128+n)

Orchestrator session start (Workflow 17)
  1 read now-running.md + board
  2 claim.js sweep ── classify each claim: this-machine dead | live | foreign | unknown
        │                 dead + stale → reclaim (as today); dead + fresh → step 3 re-spawn
        │                 live / foreign / unknown → printed, left in place → named human → claim.js release <task> (+ decision note) or keep
  3 recovery runnable salvage (dead claims only) → grugops/salvage/<task>-<date>-<id> branch + `observation` note
  4 state-check UNQUEUED lines reported
  5 recovery runnable worktrees → one numbered list (removable) + refused list (reasons) → human: all | 1,3 | none
        └─ on answer: git worktree remove -- <path> ; git branch -d -- <branch> (report a refusal, keep the branch)
  6 re-spawn dead claims (D-13), upstream check, refill, delivery notice (existing steps)
```

### Recommended Project Structure (new and touched files)

```
scripts/
├── bounded-run-model.ts         # NEW (name: planner's call): config parse (D-04), size/percent grammar,
│                                #   defaults, ceilings, exit codes — imported by the validator, embedded into run-bounded.ts
├── claim.ts                     # MODIFY: origin fields, classification, release
├── generate-role-adapters.ts    # MODIFY: PROBE_POINTER constant beside HARD_LIMIT (specialist + coordinator bodies)
├── host-subagents.ts            # MODIFY: subagentBody appends the same pointer for the 5 other hosts
├── generate-runnable-embeds.ts  # MODIFY: new EMBED_SPECS rows, EMBED_SPEC_COUNT pin
├── validate-agent-factory.ts    # MODIFY: checkConfigForm validates the bounds object
└── runnable-ref/
    ├── run-bounded.ts / .js     # NEW runnable
    ├── recover.ts / .js         # NEW runnable (name: planner's call): salvage + worktree list/remove
    ├── claim.ts / .js           # REGENERATED region + new CLI lines (`release`, sweep classes)
    ├── state-check.ts / .js     # MODIFY: UNQUEUED pass + --json field
    └── *.test.ts                # new/updated tests
install/install.ts (+ uninstall.ts)  # RUNNABLES rows, kitRouteFindings wording, writeMarker kept(), closing note
agent-factory/roles/_role-switch-protocol.md   # NEW section: the probe rule
agent-factory/workflows/17-task-claim.md       # Session start steps, sweep paragraph, residual paragraph
agent-factory/config/factory.config.md         # bounds object rows; stale_ttl_minutes row (D-11)
docs/usage.md or install/README.md             # BOUND-04 run docs
README.md (step 1, claim C-28-005) + docs/audit/28-claim-registry.md
docs/audit/29-style-dispositions/49-NN.md      # one per plan that changes watched clauses
```

### Pattern 1: `run-bounded.js` (BOUND-01, BOUND-02)

**What:** exec-form wrapper; no shell unless the agent asks for one (`-- sh -c '…'`). It never parses or classifies the command (CLAUDE.md 33.1 D-17).

**Argument grammar (recommendation):** `run-bounded.js [--time <seconds>] [--memory <N>{K,M,G}|<P>%] -- <command> [args…]`. Integer seconds ≥ 1 (tests need small values). Memory below the default is allowed (D-03); above the ceiling is refused by name.

**Exit contract (recommendation; record in the header and in `runnable-exit-contract.test.ts`):**

| Code | Meaning |
|------|---------|
| child's code | No limit fired; a signal death maps to `128 + signo` (shell convention) |
| `124` | Time limit (D-07, locked) |
| `123` | Memory limit (recommended; unused by GNU `timeout`; planner records it) |
| `125` | run-bounded could not run: bad argument, a limit above its ceiling, unreadable config path, unexpected error. One `Error:` line on stderr. (GNU `timeout` uses 125 for its own failure.) [ASSUMED: GNU convention from memory] |
| `126` / `127` | Command found but not executable (`EACCES`) / not found (`ENOENT`) |

This deviates from the other runnables' "exit 2 = could not run" rule, because a child's exit 2 passes through. The exit-contract census must treat run-bounded as its own row, and its header must not promise exit 2.

**Output (recommendation):** run-bounded's own lines go to **stderr** so a probe's stdout stays pipeable: first `run-bounded: time 600 s enforced; memory 7.4 GiB enforced (systemd scope)` or `…; memory: not enforced` (D-06 wording), and on a stop one last line `run-bounded: stopped at time limit 600 s (process tree killed)` / `run-bounded: stopped at memory limit 7.4 GiB (process tree killed)`. Sanitize printed values with the embedded `stripControlChars` (claim.js "OUTPUT IS SANITIZED" pattern).

**Linux systemd path, the properties (all measured, M1-M6):**
```ts
// Source: measurements M1–M6 this session; systemd.scope(5) OOMPolicy via STACK.md
const unit = `grugops-bounded-${process.pid}-${randomUUID().slice(0, 8)}`;
const props = ["-p", `MemoryMax=${bytes}`, "-p", "MemorySwapMax=0",
               "-p", `RuntimeMaxSec=${seconds}`, "-p", "OOMPolicy=stop"];
// 1. probe with the SAME props (M6): exit 0 → enforced; anything else → time-only path
spawnSync("systemd-run", ["--user", "--scope", "--quiet", ...props, "true"], { stdio: "ignore", timeout: 10_000 });
// 2. run: detached so the process-group kill also works
const child = spawn("systemd-run", ["--user", "--scope", "--quiet", `--unit=${unit}`, ...props, "--", cmd, ...args],
                    { detached: true, stdio: "inherit" });
// 3. at the deadline: process.kill(-child.pid, "SIGKILL") AND
//    spawnSync("systemctl", ["--user", "kill", "--signal=SIGKILL", `${unit}.scope`])
// 4. on exit: if not timed out by us and signal === "SIGKILL" (or code 137), read
//    systemctl --user show <unit>.scope -p Result --value  → "oom-kill" → memory code; "timeout" → 124
// 5. always: systemctl --user reset-failed <unit>.scope (ignore "not loaded")
```
`MemorySwapMax=0` must be in the probe too: a host without swap accounting may refuse it, and then the honest answer is "not enforced" (M6). [VERIFIED: measured on this host; other hosts `UNKNOWN - verify`]

**POSIX without systemd (macOS, containers, WSL without systemd):** `spawn(cmd, args, { detached: true, stdio: "inherit" })`; at the deadline `process.kill(-child.pid, "SIGKILL")` (optionally SIGTERM first, then SIGKILL after a short grace). Report `memory: not enforced`. Processes that call `setsid` escape (M4) — document it as a residual.

**Windows:** `spawn(cmd, args, { stdio: "inherit", windowsHide: true })` — **not** `detached` (on Windows `detached` gives the child its own console) [ASSUMED: Node docs behaviour from memory]. At the deadline `spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"])`. `.cmd`/`.bat` targets (`npm`, `npx`) cannot be spawned without a shell on patched Node (CVE-2024-27980 → `EINVAL`) [CITED: nodejs.org child_process docs via STACK.md]; document `-- cmd /c npm …` or `-- node <script>`. A grandchild whose parent already exited is not in the `/T` tree. The windows-latest pass is WIN-03 (Phase 50).

**Signals to run-bounded itself:** forward `SIGINT`, `SIGTERM`, `SIGHUP` to the group (and the scope), then exit. A `SIGKILL` of run-bounded cannot be forwarded: on the systemd path `RuntimeMaxSec` still ends the probe (M5); on other POSIX the detached child is orphaned and unbounded — a documented residual.

**When to use:** D-05 scope only. Gate commands keep their runner.

### Pattern 2: Claim origin, liveness and `release` (RECOV-01, D-08..D-13)

**Record grammar (recommendation):** append after `task:` or before `at:` — wherever, but keep exactly one `at:` (the tamper signature). Today's write, verbatim:
```ts
// scripts/claim.ts:237-240 [VERIFIED: read this session]
writeFileSync(
  join(claimDir, "claim.md"),
  `---\nby: ${by}\n${agent}${level}at: ${at}\ntask: ${task}\n---\n`,
```
New lines: `host: <16 hex>`, `session: <id or "unknown">`, `pid: <decimal or "unknown">`. Extend the CR-02 loop (`for (const [name, value] of [["by", by], ["agent", fields.agent], ["level", fields.level]])`, `scripts/claim.ts:217`) to the three new values, and additionally restrict them to a grammar (`host`: `^[0-9a-f]{16}$`; `session`: `^[A-Za-z0-9._:-]{1,128}$`; `pid`: `^[1-9][0-9]{0,9}$` and ≤ 2^31−1), falling back to `unknown` rather than refusing the claim — env values are host-controlled input.

**Sources (resolves the CONTEXT open item):**

| Field | Source | Hosts |
|-------|--------|-------|
| `host` | `createHash("sha256").update("grugops-host-v1\0" + os.hostname()).digest("hex").slice(0, 16)` | all |
| `pid` | `process.env.CLAUDE_PID` when it matches the grammar; otherwise `unknown` | Claude Code v2.1.214+ ("Claude Code sets this to its own process ID in the subprocesses it spawns: Bash and PowerShell tool commands and hook commands") [CITED: code.claude.com/docs/en/env-vars] [VERIFIED: measured M8]. Other five hosts: no documented variable found → `unknown` [ASSUMED: static scan of the installed binaries found `OPENCODE_SESSION_ID` in opencode and `ANTIGRAVITY_CONVERSATION_ID` in agy; whether either reaches a shell command is `UNKNOWN - verify`] |
| `session` | `process.env.CLAUDE_CODE_SESSION_ID` when grammar-safe; otherwise `unknown` | Claude Code: "Set automatically to the current session ID in Bash and PowerShell tool subprocesses … updated on `/clear`" [CITED: code.claude.com/docs/en/env-vars]. Others `UNKNOWN - verify` |

**Never record `process.ppid`:** it is the per-call shell (M8); it dies at once, so a live session's claim would read as dead and be recovered — claim theft, the unsafe direction D-08 rules out.

**Classification (pure function in `scripts/claim.ts`, liveness injected for tests):**

| Record | Current session | Class | Sweep action |
|--------|-----------------|-------|--------------|
| no `host` line (pre-change) | any | `unknown` (D-10) | print `unknown <task>`, leave |
| `host` ≠ this host | any | `foreign` | print `foreign <task>`, leave |
| `host` = this, `pid` = `unknown` | any | `unknown` (liveness cannot be read) — recommended; planner confirms | print, leave |
| `host` = this, pid alive (`kill(pid,0)` ok or `EPERM`) | any (incl. own `CLAUDE_PID` after `/clear`) | `live` | print `live <task>`, leave |
| `host` = this, pid gone (`ESRCH`) | — | `dead` | TTL rule as today: stale → reclaim; fresh → WF17 step 3 re-spawn (D-13) after salvage |
| tampered (more than one `at:`) | — | as today (reclaimed) | unchanged; planner decides whether a tampered record still auto-reclaims under D-11 (it carries no trustworthy origin) |

Validate the pid before `process.kill` (M9: an out-of-range value throws `ERR_INVALID_ARG_TYPE`, which would turn the sweep into exit 2).

**`release <task>` (D-12):** move `claimed/<task>/<task>.md` → `pending/<task>.md` by `atomicRename`, remove the claim directory, re-render `now-running.md`. Reuse the WR-07 rule: if `pending/<task>.md` already exists, move nothing and print a `kept` line. `claim.js` writes nowhere outside `.grugops/queue/` (its header), so the `decision` note naming the human is written by the Orchestrator with `note.js add --kind decision`, as a separate WF17 instruction.

**Sweep output:** the D-12 contract in `scripts/runnable-ref/claim.ts:20-24` lists `swept N`, `reclaimed`, `released`, `kept`, `left`. Add `foreign <task>`, `live <task>`, `unknown <task>` lines (D-11) and update the header, Workflow 17 step 3 ("Stop and name each entry `sweep` prints on a `kept` or `left` line"), and the `sweepStale` header comment ("WALL-CLOCK TTL ONLY — this deliberately reads NO pid/host or any liveness signal", `scripts/claim.ts:539`), which is no longer true.

### Pattern 3: Salvage snapshot (RECOV-02, D-14..D-18)

**What:** for each `dead` claim, snapshot the checkout(s) with the files untouched (M10):
```bash
# Source: measurement M10. Run each as spawnSync("git", [...]) with cwd = checkout; never a shell string.
GIT_INDEX_FILE=<fresh tmp path> git read-tree HEAD
GIT_INDEX_FILE=<same>           git add -A            # tracked changes + untracked, never ignored (D-16)
GIT_INDEX_FILE=<same>           git write-tree        # → <tree>
# tree == HEAD^{tree} → nothing to salvage; report "no uncommitted edit", make no branch
git commit-tree <tree> -p HEAD -m "grugops salvage: <task> (<adapter>), unverified"   → <commit>
git check-ref-format --branch grugops/salvage/<task>-<yyyymmdd>-<tree7>
git branch -- grugops/salvage/<task>-<yyyymmdd>-<tree7> <commit>   # no -f; an existing name = already salvaged
git status --porcelain=v1 -z --ignored  →  report the `!!` entries by name (D-16)
```
- Name with the tree's short id so a repeated session start is idempotent (same content → same name → `already exists` → "already salvaged"), and two checkouts on one day do not collide.
- Use a fresh temp path (`mkdtempSync` dir + file name), not an empty pre-created file.
- `git commit-tree` needs an identity; a host with none fails "Please tell me who you are". Recommend passing `GIT_AUTHOR_NAME`/`GIT_AUTHOR_EMAIL`/`GIT_COMMITTER_*` only when `git config user.name` is empty (planner/human decide the fallback identity; it is a local, never-pushed branch). [ASSUMED]
- Unborn HEAD (no commit yet): `read-tree HEAD` fails; use `read-tree --empty` and `commit-tree` with no `-p`. [ASSUMED]
- Write the `observation` note (D-17) with `note.js add <folder> --kind observation --by orchestrator --confidence low` and a body naming task, dead adapter (`by`), branch and commit, and for the main checkout the D-18 sentence. Either the recovery runnable prints a `salvaged <task> <branch> <commit>` line and WF17 tells the Orchestrator to write the note, or the runnable embeds `appendNote` (larger embed). Recommend the printed line + WF17 step (simpler; keeps one note writer per call site).

**Which checkout (open, see Open Questions):** claims do not record a worktree, and the worktree is created by the host after the claim. Recommended: snapshot the main checkout when it is dirty (D-18), and each dirty, **unlocked** worktree under the known agent path, with the note saying the edit is not attributed to one agent.

### Pattern 4: Worktree offer (RECOV-03, D-19..D-23)

```
git worktree list --porcelain -z   → records (M11): worktree / HEAD / branch|detached / locked [reason] / prunable [reason]
keep only paths whose realpath is under <repo-top>/.claude/worktrees/ (D-20; refuse a symlinked .claude or worktrees dir)
per worktree:
  locked                        → refused "locked: <reason>" (Claude Code locks agent worktrees; its own sweep releases
                                   locks of exited sessions [CITED: code.claude.com/docs/en/worktrees])
  git -C <wt> status --porcelain=v1 -z --ignored  → any "!! " → refused "ignored files: <first few>"  (M11: non-force
                                   remove deletes them)
                                → any other entry → refused "uncommitted changes" (git refuses it anyway without --force)
  HEAD contained by another ref? git for-each-ref --contains <HEAD> --format=%(refname) refs/heads refs/remotes
                                   minus the worktree's own branch → empty → refused "unmerged commits"
  prunable (directory missing)  → list apart; removal is `git worktree prune`, a human step [ASSUMED]
  otherwise                     → numbered, removable
answer all | "1,3" | none → for each: git worktree remove -- <path>   (never --force)
                                       git branch -d -- <branch>       (never -D; report a refusal, keep the branch)
```
Use `for-each-ref --contains` rather than parsing `git branch -a --contains` output (D-21 names the latter; same set, porcelain-safe). Pass `--` before paths and refs. With ~65 leftovers (capdesk), print compact reasons (`--ignored` default mode collapses ignored directories to one `!! node_modules/` line). Expect many agent worktrees to be refused for ignored files (`node_modules/`); that is the locked, safe direction — say so in the report.

### Pattern 5: Probe rule text and the adapter pointer (BOUND-03)

- New section in `agent-factory/roles/_role-switch-protocol.md` (2,937 B; the role corpus is 64,848 B against WARN 68,000 / FAIL 71,600 [VERIFIED: `wc -c` and `scripts/check-foundation-guards.ts:3686-3688` `const ROLE_CORPUS_FAIL = 71600;` `const ROLE_CORPUS_WARN = 68000;`]). Content: run every probe, fuzzer, stress loop, benchmark or one-off script, and any command that may outlast the host's tool timeout, through `node tools/grugops/run-bounded.js`; never route a gate command through it; stop every background command you started, by the task or process id you got when you started it, never by name (`pkill`, `killall`); say in the hand-back that none still runs. Keep sentences under the `guard_sentence_form` limits (20 words procedural, 25 descriptive) and the imperative-lexicon rules; the protocol is in that corpus.
- The pointer: one exported constant (e.g. `PROBE_POINTER`) rendered in **two generators**, because the non-Claude sub-agents do not use `specialistBody`:
  - `scripts/generate-role-adapters.ts` `specialistBody` and `coordinatorBody`, beside `HARD_LIMIT` (`:287-290`, verbatim: `"Agents merge only where the delivery setting a named human chose allows them to, and never merge a " + "branch that setting leaves protected. Agents never deploy to production without named human " + "confirmation. The git host is the hard floor for every branch and environment protected there."`). Add a new constant; do **not** edit `HARD_LIMIT` (it is pinned as `HARD_LIMIT_SENTENCE` in `scripts/check-diff-disposition.test.ts`).
  - `scripts/host-subagents.ts` `subagentBody` (`:183-188`), which today returns only `Read \`agent-factory/roles/${input.roleFile}\` now and act as that role. ${KIT_ROUTE}` (+ lens line) for Codex, Antigravity, OpenCode, Copilot and Pi. A TOML/YAML-escaped value goes through `tomlString`/`yamlString` already.
  - Launch/orchestrator entry files for the other hosts are generated by `generate-host-entries`; whether they also carry the pointer is the planner's call (the Orchestrator can run probes too; `orchestrator.md` has 64 B headroom, so never add it to the role file).
- Regenerate (`npm run generate:adapters`, `generate:host-entries` if touched), then `freshness:adapters`; expect `scripts/adapter-byte-baseline.test.ts` and `generate-role-adapters.test.ts` pins to move.

### Pattern 6: `UNQUEUED` and the problem-report note (UNQ-01, RECOV-05)

**UNQUEUED rule (recommendation):** a sealed note (read through the embedded note reader, so unsealed notes never count) in a context folder that **no subtask in `claimed/*/<task>.md`, `done/*.md` or the done archive names in its `ref:` line**, and whose `by` is a role (not the Orchestrator stem — reuse the stem rule of `claimOwnerRefusal`, not a hand list — and not the reserved `§14-gate`). One line per note: `UNQUEUED <folder> <note-id> by <by>`. Folder-based matching needs no adapter→role map (claims say `grugops-designer`, notes say `designer`), which avoids Pitfall 9's hand-typed adapter list. Add an `unqueued` array to the `--json` document and the header contract; never a finding, so the exit code is untouched under a valid marker.

Paths (verbatim, `install/state-layout.ts:123-175` [VERIFIED: read this session]): `export const QUEUE_REL = \`${GRUGOPS_DIR_REL}/queue\`;`, `export const QUEUE_DONE_REL = \`${QUEUE_REL}/done\`;`, `export const QUEUE_CLAIMED_REL = \`${QUEUE_REL}/claimed\`;`, `export const GRUGOPS_ARCHIVE_REL = \`${GRUGOPS_DIR_REL}/archive\`;`, `export const QUEUE_DONE_ARCHIVE_REL = \`${GRUGOPS_ARCHIVE_REL}/queue-done\`;`, `export const CONTEXT_REL = \`${GRUGOPS_DIR_REL}/context\`;`, `export const CONTEXT_ARCHIVE_REL = \`${GRUGOPS_ARCHIVE_REL}/context\`;`. The helpers state-check needs (`subtaskRefFolder`, `claimRecordFields`) reach it only through `EMBED_SPECS`.

**47-16 fixture shapes (read-only look at `/home/olger/grugops-live-runs/47-16/{opencode,pi}`):** `.grugops/` holds `context/`, `factory.config.json`, `install.json` and **no `queue/`**; one folder each (`demo-1` on OpenCode, `DEMO-1` on Pi) with `notes/<id>.md`, `index.md`, `index.jsonl`; the note frontmatter is `kind: observation`, `by: designer`, `verified_by:` empty, `confidence: high`, `refs: - DEMO-1`, `seal: sha256:…`. Build fixtures through the sanctioned writer (`context-io.ts` `appendNote`) so the seal is real; a hand-written note is skipped as unsealed and the test would pass vacuously. Also add: a pre-v3.2 shaped repo with a `done/` record per folder (no UNQUEUED), an archived-context case, and an Orchestrator-written note (no UNQUEUED).

**Problem-report note (RECOV-05):** `observation` kind, body starting with a fixed first line such as `problem-report: <task|environment>: <one line>`; no new key (the frontmatter key set is closed: `id, kind, by, at, verified_by, confidence, refs, supersedes, seal` plus the artifact-ref/gate extras [VERIFIED: agent-factory/contracts/context-note.md:78-90]). Put the instruction in `_role-switch-protocol.md` or Workflow 16/17 text, not a role file and not a new stop bullet (`WORKFLOW_STOP_BULLET_COUNT = 69`, `scripts/checkpoints.ts:467` [VERIFIED]). Whether `state-check` also prints a `PROBLEM` line is optional; WF17 session start can tell the Orchestrator to read them.

### Pattern 7: Installer (RECOV-04, TIDY-01)

- `kitRouteFindings` (`install/install.ts:2557`) already fails with "…leads to <kitRoot>/roles/orchestrator.md, which is not present…". Sharpen the `absent` arm: when `<kitRoot>` itself does not exist (`existsSync`/`statSync` only, no OS guess, Pitfall 16), say the recorded `kitRoot` does not exist on this machine and that a re-install replaces it. Keep it one authority.
- `writeMarker` `kept()` (`install/install.ts:7752-7753`, verbatim: `const kept = (k: "kitRoot" | "grugopsHome" | "installMode", current: string): string => kitFromThisRun ? current : (prevString(k) ?? current);`). Keep the previous value only when it still resolves (`<prev kitRoot>/roles/orchestrator.md` readable via `readUserFile`); otherwise write this run's value and print a `note` naming old and new. Narrow case: a marker bound to another directory is already `unbound` and replaced wholesale, so the capdesk `/Users/...` marker (target written on macOS) is replaced on any re-install today; the `kept()` bug bites only a marker bound to the same real path whose run did not write the kit. Check the doctor's earlier reads too: `--check` reads the kit home recorded for the repository (`DOCTOR_KIT_HOME`, `install/install.ts:792` `const DOCTOR_KIT_ROOT = canonicalPathSpelling(resolve(DOCTOR_KIT_HOME, "agent-factory"));`), so confirm the doctor reaches `kitRouteFindings` when that home is missing.
- `install.json` and git: the installer writes no ignore rule for it (the only `.gitignore` block is the threads rule, `CONTEXT_THREADS_IGNORE_RULE = \`**/${CONTEXT_REL}/*/${CONTEXT_THREADS_SUBDIR}/\``, `install/state-layout.ts:134`), and no doc says whether to commit it. It records absolute `target` and `kitRoot` paths, which are per-machine and carry the user's home path (a privacy leak like the one D-09 avoids for hostnames). Recommend documenting it as per-machine and "do not commit"; adding it to the ignore block is a behaviour change a human should approve. [ASSUMED: recommendation]
- TIDY-01 closing note, at `console.log("\n-- notes --")` (`install/install.ts:11269`): one line naming `.grugops/factory.config.json` and the resolved `<kitRoot>/config/factory.config.md` (`KIT_ROOT = canonicalPathSpelling(resolve(GRUGOPS_HOME, "agent-factory"))`, `:525`). Print the kitRoot the marker records, so the note and marker agree. README step 1 (line 29, under `<!-- claim: C-28-005 -->`) gets the same sentence; that is a claim-anchored edit: update the C-28-005 row in `docs/audit/28-claim-registry.md`, and move the public-docs vocabulary and banned-claims count pins (todo).

### Pattern 8: Run docs (BOUND-04)

List, each marked by what was run live:
- `DefaultOOMPolicy=continue` in `~/.config/systemd/user.conf.d/10-oom-continue.conf`, applied with `systemctl --user daemon-reexec`; undo by deleting the file. This machine reports `DefaultOOMPolicy=continue` and has that file [VERIFIED: `systemctl --user show -p DefaultOOMPolicy`, `ls`]; that it keeps the Orchestrator alive through a child's OOM kill was observed in capdesk by the user, not re-run here.
- Probes in their own scope: `run-bounded.js` on Linux with user systemd (M7 shows the move out of the Orchestrator's scope). Running the Orchestrator itself in a separate scope or tmux window is `UNKNOWN - verify` (Pitfall 8: children inherit the parent's cgroup, so wrapping the Orchestrator alone does not isolate it).
- `CLAUDE_CODE_TOOL_MEMORY_LIMIT` (Claude Code v2.1.233+, Linux/WSL, one cap over all tool commands): "set to a size such as `4G` to cap the memory that Bash and PowerShell tool commands can use" [CITED: code.claude.com/docs/en/env-vars]. Whether its OOM still triggers the parent scope's `stop` is `UNKNOWN - verify`.
- `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1` as a trade-off (timed-out commands stop instead of moving to the background; also turns off background sub-agents) [CITED: code.claude.com/docs/en/env-vars]. Never set by the installer.
- `systemd-oomd` may kill a whole session scope under pressure (Pitfall 8) — `UNKNOWN - verify`.

### Anti-Patterns to Avoid
- **Killing by name** (`pkill node`, `killall`): kills Node-based host CLIs and the Orchestrator. Kill by recorded pid / pgid / scope only.
- **Killing `-pgid` after the child has exited:** the group id can be reused; only kill while the child handle is live.
- **Recording `process.ppid` as the claim pid** (M8).
- **Parsing `git` porcelain without `-z`** or `git branch` human output.
- **`git worktree remove` on a worktree with ignored files** (M11) or with `--force`; **`git branch -D`**; **stash/reset/clean** anywhere in recovery.
- **Hand-written fixture notes** (unsealed → skipped → vacuous green).
- **Putting probe text or a pointer into role files** (orchestrator 64 B headroom, software-engineer 46 B; ceilings `"orchestrator.md": "6546 6195"`, `"software-engineer.md": "4982 4715"` at `scripts/check-foundation-guards.ts:3582,3593` [VERIFIED]).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Memory cap | RSS polling, `ulimit -v`, `--max-old-space-size` | systemd scope `MemoryMax` | Polling is deferred (D-06); ulimit kills V8; heap flag misses Buffers |
| Tree kill on Linux | `/proc` child walk | process group + `systemctl kill <unit>.scope` | Scope kill catches `setsid` escapees (M4) |
| Tree kill on Windows | Job objects via FFI, `wmic` | `taskkill /PID /T /F` | Built in; zero deps |
| Time limit surviving wrapper death | Watchdog daemon | `RuntimeMaxSec` on the scope (M5) | systemd enforces it |
| Snapshot without touching files | `git stash` in any form | temp `GIT_INDEX_FILE` + `write-tree` + `commit-tree` (M10) | `git stash create` records tracked changes only, and `git stash push -u` removes untracked files from the working tree [ASSUMED]; D-15 forbids stash |
| Note writing | Hand-written note files | `note.js add` (the only sanctioned writer) | Seal check refuses hand-written notes |
| Config parse in run-bounded | Retyped parser | Shared model module embedded by `generate-runnable-embeds` | "NOTHING HERE IS RETYPED"; freshness gate catches drift |

**Key insight:** every destructive git default (non-force `worktree remove` deleting ignored files, `stash -u` removing untracked files) is exactly where recovery would lose the dead agent's or the human's work; the safe primitives are plumbing commands with a private index.

## Runtime State Inventory

Not a rename phase, but it changes the **claim record grammar** in committed host queues and the **install marker** carry rule.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | Existing `claim.md` records in host repos have no `host/session/pid` → classed `unknown` (D-10). In this repo: `.grugops/queue/` — check with `ls`; the 47-16 repos have none. | Code only (reader tolerates absence); no data migration |
| Live service config | systemd transient scopes `grugops-bounded-*` (created and reset-failed by run-bounded; a crash between run and reset leaves a failed unit) | Document `systemctl --user reset-failed 'grugops-bounded-*'` as manual cleanup |
| OS-registered state | User's `~/.config/systemd/user.conf.d/10-oom-continue.conf` (user's own; installer never writes it) | None |
| Secrets/env vars | `CLAUDE_PID`, `CLAUDE_CODE_SESSION_ID` read (not written); tests inherit them when run from Claude Code | Tests must scrub/set them explicitly |
| Build artifacts | Every runnable `.js` changes when `RUNNABLE_SET_STAMP` moves; host repos with mixed versions report `runnable-version-skew` until re-install | Expected; CHANGELOG note |

## Common Pitfalls

### Pitfall 1: The stamp moves in every runnable for every embed change
**What goes wrong:** run-bounded, the claim fields, the recovery runnable and the UNQUEUED embed rows each regenerate all embedded regions and move `RUNNABLE_SET_STAMP` (`scripts/runnable-ref/claim.ts:101`), and `RUNNABLE_SET` grows (`:102`, verbatim `["claim.js", "note.js", "state-check.js", "state-roll.js", "trace-render.js", "upstream.js"]`). Two plans doing that in parallel conflict in every `.js`.
**How to avoid:** serialize those plans; regenerate with `npm run generate:runnable-embeds` (it runs `npm run build`); move the pins in `generate-runnable-embeds.test.ts` (`toHaveLength(6)` at :604 and :618, the `RUNNABLE_SET` literal at :380) and `EMBED_SPEC_COUNT = 7` (`scripts/generate-runnable-embeds.ts:667`). Follow the upstream.js precedent: plan 44-01 (runnable + embeds + pins in `check-foundation-guards.test.ts`, `runnable-exit-contract.test.ts`, `state-check.test.ts`, `context-io.test.ts` config-site census) and plan 44-03 (`install.ts`/`uninstall.ts` `RUNNABLES`, `install.test.ts`, `uninstall-removal.test.ts`, `install/README.md`).
**Warning signs:** `freshness:runnable-embeds` red; `runnable-version-skew` in a fixture.

### Pitfall 2: A pid that dies before the session does
**What goes wrong:** recording the wrong process makes a live claim read dead → recovered → two agents on one task.
**How to avoid:** `CLAUDE_PID` only; `unknown` elsewhere (human decides). Test with a real live child pid (`live`) and an exited child pid (`dead`).
**Warning signs:** any `process.ppid` in claim code.

### Pitfall 3: Same hostname on two machines, or a changing container hostname
**What goes wrong:** two laptops named `MacBook-Pro` share a host hash; a claim from the other one reads as this machine's, its pid is absent here → `dead` → recovered. A container's hostname changes per run → every claim reads `foreign` (safe direction, noisy).
**How to avoid:** record as an accepted residual or ask the human whether to add a second input (e.g. a per-machine random id under `~/.grugops/`), which would change D-09. See Open Questions.

### Pitfall 4: Tests that inherit the host's identity
**What goes wrong:** run under Claude Code, tests inherit `CLAUDE_PID`/`CLAUDE_CODE_SESSION_ID`; from a terminal they do not. Results differ by who runs them.
**How to avoid:** every claim/sweep test sets or deletes both variables in the child env (the `fixtureEnv` pattern in `upstream-fixture.test-support.ts`).

### Pitfall 5: `systemd-run` failure read as the child's exit 1
**How to avoid:** probe first with identical properties (M6); report "not enforced" on any probe failure; record the TOCTOU residual.

### Pitfall 6: Failed scope units pile up
**What goes wrong:** `OOMPolicy=stop` + a stop leaves `loaded failed` units (M2).
**How to avoid:** `reset-failed <unit>.scope` in a `finally`; test that no `grugops-bounded-*` unit remains.

### Pitfall 7: Salvage branch name from a task id
**What goes wrong:** task ids allow `..` and trailing `.lock`-like forms; `git branch` refuses or misparses.
**How to avoid:** prefix `grugops/salvage/`, validate with `git check-ref-format --branch`, pass `--`.

### Pitfall 8: Worktree offer that fights Claude Code's own sweep
**What goes wrong:** Claude Code keeps and locks worktrees with work; a grugops offer that forces past locks removes a live agent's tree.
**How to avoid:** never unlock, never `--force`; list locked ones with their lock reason so a human can link them to a session [CITED: code.claude.com/docs/en/worktrees].

### Pitfall 9: Workflow 17 text pins
**What goes wrong:** `scripts/flow-guidance-text.test.ts` pins Session start (`orders session start as read, sweep, re-spawn, upstream check, refill`, step 3 wording, the sweep command appearing exactly once). New steps and the D-11 sweep sentence break them.
**How to avoid:** update the pins in the same commit; add a `docs/audit/29-style-dispositions/49-NN.md` row per changed watched clause (the gate walks the directory).

### Pitfall 10: UNQUEUED described as enforcement, or flooding
**How to avoid:** word it "reports"; never a finding; a pre-v3.2 fixture must show no flood where done records exist (Pitfall 9 of milestone research).

## Code Examples

### Liveness check that cannot crash the sweep
```ts
// Source: M9 measurement + nodejs.org process docs (signal 0 = existence test)
export function pidAlive(raw: string): "alive" | "gone" | "unknown" {
  if (!/^[1-9][0-9]{0,9}$/.test(raw)) return "unknown";
  const pid = Number(raw);
  if (pid > 2_147_483_647) return "unknown";
  try { process.kill(pid, 0); return "alive"; }
  catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === "EPERM") return "alive";   // exists, not ours
    if (code === "ESRCH") return "gone";
    return "unknown";
  }
}
```

### Host id (D-09)
```ts
// Source: node:crypto, node:os (stdlib). Domain prefix keeps the hash specific to this use.
const hostId = createHash("sha256").update(`grugops-host-v1\0${hostname()}`).digest("hex").slice(0, 16);
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Prose `timeout 300` + `--max-old-space-size` (capdesk) | `run-bounded.js` + systemd scope | this phase | Works on macOS/Windows for time; real memory cap on Linux |
| Sweep: wall-clock TTL only, no liveness | Origin fields + pid liveness for this machine; human for the rest | this phase (D-08, D-11) | Cross-machine claim theft closed |
| Claude Code `Task` / prior env | `CLAUDE_PID` (v2.1.214+), `CLAUDE_CODE_SESSION_ID`, `CLAUDE_CODE_TOOL_MEMORY_LIMIT` (v2.1.233+) | 2026 | Gives a reliable host pid on Claude Code |

**Deprecated/outdated:** the STACK.md line "Do not use `process.kill(pid, 0)` liveness: claims are written by the short-lived `claim.js`, so a recorded PID means nothing" predates D-08 and `CLAUDE_PID`; it is right about `process.pid`/`process.ppid`, wrong once the host's own pid is recorded.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | No documented session/pid env var exists on Codex, Antigravity, OpenCode, Copilot, Pi that reaches a shell command | Pattern 2 | If one exists, those hosts could auto-recover instead of asking; low risk (safe direction) |
| A2 | GNU `timeout` uses 125 for its own failure, 126/127 for exec failures | Pattern 1 | Only naming; the chosen codes still need recording |
| A3 | Memory exit code 123 is free of common meaning for agents | Pattern 1 | Ambiguity with `xargs` 123; planner may pick another |
| A4 | On Windows, `detached: true` opens a new console; use `windowsHide` without detached | Pattern 1 | Popup windows or a broken tree kill on Windows (Phase 50 catches) |
| A5 | `git commit-tree` fails without a configured identity; fallback identity needed | Pattern 3 | Salvage fails on fresh hosts |
| A6 | Unborn HEAD needs `read-tree --empty` and no parent | Pattern 3 | Salvage fails in a repo with no commit |
| A7 | `install.json` should be documented as per-machine / not committed | Pattern 7 | A human may want it committed for uninstall portability |
| A8 | macOS ships no `timeout`, `systemd-run`; process-group kill works there as on Linux | Pattern 1 | macOS time bound untested live (MEDIUM) |
| A9 | `prunable` worktrees are a human `git worktree prune` step | Pattern 4 | Minor UX |
| A10 | `OPENCODE_SESSION_ID` / `ANTIGRAVITY_CONVERSATION_ID` strings in the binaries are not proof they are exported to tool commands | Pattern 2 | None while `unknown` is the fallback |

## Open Questions (RESOLVED)

Each question below is resolved by a phase 49 plan (planning, revision 1, 2026-12-16). Q3 and Q7 are resolved by explicit acceptance: Q3 as a residual within the locked decisions D-08 and D-09, Q7 as a CI fact that stays `UNKNOWN - verify` but that no plan depends on.

1. **Which checkout does salvage snapshot for a dead claim?** RESOLVED by 49-04.
   - Known: claims record no worktree; the host makes the worktree after the claim; Claude Code locks live agents' worktrees.
   - Unclear: mapping a dead claim to one worktree.
   - Recommendation: main checkout (D-18) plus every dirty, unlocked worktree under `.claude/worktrees/`, with the note saying "not attributed to one agent". Planner may instead record the worktree later (not in D-08).
   - Resolution: 49-04 snapshots the main checkout (flagged as maybe the human's own work, D-18) and every dirty worktree under `.claude/worktrees/`, locked ones included because a snapshot changes nothing. The claim record stays as D-08 fixes it (no worktree field). 49-04's flagged assumptions record that a worktree carries no link to its task, and the salvage note calls the edit unverified (D-17).
2. **`host = this`, `pid = unknown` (non-Claude hosts): `unknown` (human) or `dead`?** RESOLVED by 49-03.
   - Recommendation: `unknown` → human; it is D-08's safe direction. Cost: every interrupted non-Claude session asks once.
   - Resolution: 49-03's `classifyClaimOrigin` returns `unknown` for a `pid: unknown` record, and the sweep never reclaims it (D-11). Workflow 17 states the cost as a known limit, not a gap: only Claude Code sets `CLAUDE_PID` today, so only there is a dead claim recovered without a human. On the other five hosts every leftover claim waits for a named human (`UNKNOWN - verify`, A1 and A10).
3. **Hostname collisions (Pitfall 3).** RESOLVED by 49-03: accepted residual (threat T-49-34).
   - Recommendation: accept as a residual, or ask the human to amend D-09 with a per-machine random id. Record the residual in the phase's security record and ask.
   - Resolution: accepted within the locked decisions. D-09 fixes the host id as a hash of the hostname, and D-08 fixes the record to three new fields, so a per-machine random id would amend a human's decision; the planner does not take it. 49-03 records the residual as T-49-34 (accept) and in the Workflow 17 residual sentences. A same-name machine's claim can read `dead` here, which leads to a non-destructive salvage snapshot and a re-spawn. That is no worse than today's session start, which re-spawns every claim not on a `kept` or `left` line, whatever its origin. A container whose hostname changes per run reads `foreign`, the safe direction. Amending D-09 stays open to a named human.
4. **Does a tampered record still auto-reclaim under D-11?** RESOLVED by 49-03.
   - Recommendation: keep today's behaviour only if the record's `host` line (first match) equals this host; otherwise `unknown`. Planner/human decide.
   - Resolution: 49-03 takes the stricter reading of D-11. A record with a second `at:`, `host:`, `session:` or `pid:` line is tampered and reads `unknown`, never reclaimed, whatever its first `host` line says. A claim whose subtask already sits in `done/` is still released (origin-blind, it adopts no work).
5. **Recovery runnable vs prose git steps.** RESOLVED by 49-04 and 49-05.
   - Recommendation: the runnable (testable, exec-form, no shell strings). Confirms `claim.js`'s "runs no git" invariant stays.
   - Resolution: 49-04 adds the embedded runnable `recover.js` (`salvage`), 49-05 adds `worktrees` and `worktrees remove`, and 49-07 installs it at `tools/grugops/recover.js`. Every git call is exec form under `recoverGitEnv`; `claim.js` runs no git.
6. **Which `by` values count as a role note for UNQUEUED?** RESOLVED by 49-06.
   - Recommendation: everything except the Orchestrator stem and `§14-gate`.
   - Resolution: 49-06's `unqueuedNotes` reports every sealed note except those whose `by` is an Orchestrator name (`isOrchestratorName`: lowercase, a leading `grugops-` stripped, equal to `orchestrator`) or `§14-gate`.
7. **Does `systemd-run --user` work on GitHub ubuntu-latest runners?** RESOLVED by 49-01: accepted as `UNKNOWN - verify` in CI.
   - Known: tests must accept either branch the probe reports, and the enforced branch is covered on a machine where the probe passes (locally).
   - Resolution: no plan depends on the answer. 49-01 Task 2 runs the memory case only when the probe exits 0, with a named skip reason (never a silent skip), so a CI log shows which branch ran. The no-scope case forces the `memory: not enforced` branch through PATH on every machine. The acceptance criteria require the memory case to run and pass on this Linux machine, where the probe passes (M1). Whether the runners provide a user scope stays `UNKNOWN - verify`, accepted.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node | all runnables, tests | ✓ | v26.14.0 (floor 22) | — |
| git | salvage, worktrees | ✓ | 2.53.0 | — |
| systemd-run (user manager, `memory` delegated) | BOUND-02 enforced branch, tests | ✓ | systemd 259; controllers `cpu memory pids` | time-only path |
| systemctl --user | Result read, kill, reset-failed | ✓ | 259 | — |
| taskkill | Windows tree kill | ✗ (Linux) | — | tested in Phase 50 (WIN-03) |
| GNU timeout | not used by the design | uutils `timeout` 0.10.0 | — | n/a |
| Claude Code | `CLAUDE_PID` measurement | ✓ | 2.1.348 | — |
| codex / opencode / copilot / pi / agy | live verification of env vars | ✓ | 0.173.0 / 2.4.4 / 1.0.120 / 1.8.0 / 1.5.25 | `UNKNOWN - verify` (live runs are Phase 53) |
| macOS, Windows machines | live tree-kill check | ✗ | — | `UNKNOWN - verify`; Phase 50 for Windows |

**Missing dependencies with no fallback:** none for this phase's code. **With fallback:** macOS/Windows live checks.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest ~4.1.8 (installed 4.1.8) |
| Config file | `vitest.config.ts` (`fileParallelism: false`, `maxWorkers: 1`, `testTimeout: 180_000`) |
| Quick run command | `npx vitest run <one test file>` (one process at a time) |
| Full suite command | `npx vitest run --exclude '**/scripts/e2e/**'` (> 600 s; `/tmp` quota can give false EDQUOT — compare by test name against a baseline) |
| Also | `npx tsc --noEmit`; `npm run freshness:runnable-embeds`; `npm run freshness:adapters`; `npm run check:claim-anchors`; `npm run check:diff-disposition`; `node scripts/check-foundation-guards.js` (after build) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| BOUND-01 | Time limit kills the whole tree (node grandchild heartbeat stops), exit 124, last line named; child code passes through | integration (spawns committed `.js`) | `npx vitest run scripts/runnable-ref/run-bounded.test.ts` | ❌ Wave 0 |
| BOUND-01 | Refuses a limit above the ceiling by name; config defaults/overrides | unit | same file + `scripts/bounded-run-model.test.ts` | ❌ Wave 0 |
| BOUND-02 | `memory: not enforced` when the probe fails (force via env/PATH without systemd-run); enforced branch: 64M cap → memory code + no leftover unit (skip with recorded reason when the probe fails) | integration | `npx vitest run scripts/runnable-ref/run-bounded.test.ts` | ❌ Wave 0 |
| BOUND-01/02 | Exit contract row: could-not-run code, empty stdout, one `Error:` line | contract | `npx vitest run scripts/runnable-ref/runnable-exit-contract.test.ts` | ✅ (extend) |
| BOUND-03 | Every generated adapter on all six hosts contains the pointer exactly once; protocol has the rule | unit | `npx vitest run scripts/generate-role-adapters.test.ts` (+ host-subagents test) | ✅ (extend) |
| BOUND-04 | Docs list each method with `UNKNOWN - verify` unless run live | text | `npx vitest run scripts/install-docs.test.ts` or a new docs test | ✅/❌ planner |
| RECOV-01 | Classification: unknown (old record), foreign, live (live child pid), dead (exited pid); sweep never reclaims the first three; `release` moves to pending; env scrubbed | unit + CLI | `npx vitest run scripts/runnable-ref/claim.test.ts` | ✅ (extend) |
| RECOV-01 | Two checkouts sharing a remote: claim on A, push, pull on B, B's sweep reports `foreign` | integration | same or new file | ❌ Wave 0 |
| RECOV-02 | Salvage: branch made, real index/worktree/branch unchanged (hash `.git/index`, compare `status --porcelain -z --ignored`), ignored file excluded and named, idempotent rerun | integration (scratch git repo) | `npx vitest run scripts/runnable-ref/recover.test.ts` | ❌ Wave 0 |
| RECOV-03 | Offer: ignored-only worktree refused; locked refused; unmerged refused; clean merged numbered; `none` removes nothing; `all` removes only numbered; branch `-d` refusal reported | integration | same file | ❌ Wave 0 |
| RECOV-03 | Order: recovery before cleanup in WF17 text | text | `npx vitest run scripts/flow-guidance-text.test.ts` | ✅ (extend) |
| RECOV-04 | Doctor names a `kitRoot` absent on this machine; re-install replaces a kept nonexistent `kitRoot` and notes old/new | integration | `npx vitest run install/install.test.ts -t kitRoot` (or the marker test file) | ✅ (extend) |
| RECOV-05 | Protocol/workflow text names the problem-report convention | text | `npx vitest run scripts/flow-guidance-text.test.ts` | ✅ (extend) |
| UNQ-01 | OpenCode- and Pi-shaped fixtures print UNQUEUED; exit code unchanged with a valid marker; done record suppresses; Orchestrator note suppressed | integration | `npx vitest run scripts/runnable-ref/state-check.test.ts -t UNQUEUED` | ✅ (extend) |
| TIDY-01 | Closing notes print both paths; README line under C-28-005 matches registry | integration + anchors | `npx vitest run install/install.test.ts -t notes`; `npm run check:claim-anchors` | ✅ (extend) |

### Sampling Rate
- **Per task commit:** the one test file the task touches, plus `npx tsc --noEmit`.
- **Per wave merge:** the files touched in the wave, one at a time, plus `freshness:runnable-embeds` and `freshness:adapters`.
- **Phase gate:** full suite once (single process) before `/gsd-verify-work`, compared by test name against the pre-phase baseline.

### Wave 0 Gaps
- [ ] `scripts/runnable-ref/run-bounded.test.ts` — BOUND-01/02 (portable node grandchild fixture, not `sleep`; `skipIf(win32)` only for the POSIX process-group case, with a recorded reason; Windows branch belongs to WIN-03)
- [ ] `scripts/bounded-run-model.test.ts` (or the chosen module name) — D-04 parse and validator rules
- [ ] `scripts/runnable-ref/recover.test.ts` — RECOV-02/03 scratch-repo fixtures (ignored file, lock, unmerged, detached HEAD, unborn HEAD, task id with `..`)
- [ ] Shared env-scrub helper for `CLAUDE_PID` / `CLAUDE_CODE_SESSION_ID`
- [ ] Sealed-note fixture builder for the 47-16 shapes (through `appendNote`)

## Security Domain

`security_enforcement: true`, ASVS level 1, block on `high` (`.planning/config.json`).

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | — |
| V3 Session Management | no (the "session" field is an identifier, not an auth session) | — |
| V4 Access Control | yes | Named-human gate for foreign/live/unknown claims (`release` only on a human's word); worktree removal only on the human's answer |
| V5 Input Validation | yes | Grammar-checked claim fields (CR-02 extended), numeric config validation, `git check-ref-format`, `--` before paths/refs, run-bounded exec form |
| V6 Cryptography | partial | sha256 for host id (not a secret; see residual) via `node:crypto` |
| V7 Error/Logging | yes | `stripControlChars` on every printed value; `Error:` single-line contract |
| V8 Data Protection | yes | Hostname hashed (D-09); `install.json` absolute paths flagged as per-machine |
| V12 Files/Resources | yes | Never follow a symlinked `.claude/worktrees`; temp index in `mkdtempSync`; no write outside named roots |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Newline in `CLAUDE_CODE_SESSION_ID` forges an `at:` line in `claim.md` | Tampering | Extend the CR-02 loop to `host/session/pid`; grammar-restrict, fall back to `unknown` |
| Agent sets `CLAUDE_PID` to a dead pid to make a live claim recoverable | Spoofing / Tampering | Prose-tier residual (an agent can edit files anyway); record it; human sees `reclaimed` lines |
| Out-of-range pid crashes the sweep | DoS | Validate before `process.kill` (M9) |
| Shell injection through run-bounded arguments | Elevation | exec form `spawn(cmd, args)`, never `shell: true` (except the documented Windows `.cmd` route, which is the agent's explicit `cmd /c`) |
| Kill of an unrelated process (pgid/pid reuse) | Tampering | Kill only while the child handle is live; never by name |
| Option injection via a worktree path or task id starting with `-` | Tampering | `--` separator; branch prefix `grugops/salvage/` |
| Symlinked `.claude/worktrees` directs removal outside the repo | Tampering | realpath containment check before any remove |
| Hostname hash is dictionary-guessable from public git history | Information disclosure | Accepted residual of D-09 (low-entropy input); domain-separated prefix; report to human |
| Deleting ignored secrets via non-force `worktree remove` | Information loss | Refuse worktrees with any `!!` entry (D-21, M11) |
| Salvage branch pushed by an agent | Information disclosure | Never pushed by an agent (D-15); the branch name is outside any push rule; WF text says so |

## Sources

### Primary (HIGH confidence)
- Measurements M1–M11 on this machine (2026-12-16), quoted above.
- code.claude.com/docs/en/env-vars (fetched 2026-12-16): `CLAUDE_PID`, `CLAUDE_CODE_SESSION_ID`, `CLAUDE_CODE_TOOL_MEMORY_LIMIT`, `CLAUDECODE`, `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS` rows.
- code.claude.com/docs/en/worktrees (fetched 2026-12-16): `.claude/worktrees/<name>/`, branch `worktree-<name>`, agent worktree locks, stale-lock sweep, "gitignored files … don't count".
- nodejs.org/docs/latest-v22.x/api/process.html: signal 0 as a platform-independent existence test; Windows emulation.
- Repository files read this session: `scripts/claim.ts`, `scripts/runnable-ref/claim.ts`, `scripts/runnable-ref/state-check.ts` (header), `scripts/runnable-ref/runnable-exit-contract.test.ts` (header), `scripts/generate-role-adapters.ts`, `scripts/host-subagents.ts`, `scripts/generate-runnable-embeds.ts`, `scripts/validate-agent-factory.ts` (`checkConfigForm`), `install/install.ts` (`kitRouteFindings`, `writeMarker`, closing notes, `RUNNABLES`), `install/state-layout.ts`, `agent-factory/workflows/17-task-claim.md`, `agent-factory/roles/_role-switch-protocol.md`, `agent-factory/contracts/context-note.md`, `agent-factory/config/factory.config.md`, `README.md` step 1, the three folded todos, `.planning/research/{STACK,PITFALLS,ARCHITECTURE}.md`.

### Secondary (MEDIUM confidence)
- `.planning/research/STACK.md` citations: systemd.scope(5) OOMPolicy, learn.microsoft.com `taskkill`/`timeout`, nodejs.org child_process (`detached`, `.bat/.cmd`), macOS without `timeout`.

### Tertiary (LOW confidence)
- Static string scan of installed host binaries for env var names (A10).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — stdlib + OS tools, measured.
- Architecture: HIGH for Linux/Claude Code; MEDIUM for macOS/Windows paths.
- Pitfalls: HIGH — most reproduced here.
- Non-Claude host identity: LOW — `UNKNOWN - verify`.

**Research date:** 2026-12-16
**Valid until:** 2027-01-15 (Claude Code env vars and worktree behaviour move between versions)
