# Phase 49: Safe runs, recovery and claim check - Context

**Gathered:** 2026-12-16
**Status:** Ready for planning

<domain>
## Phase Boundary

An agent's probe or long run cannot take down the Orchestrator, what a dead agent leaves behind is reported and salvaged and never silently deleted or adopted, and a role note that skipped the queue shows up in a report.

Delivers, and nothing more: `tools/grugops/run-bounded.js` plus the probe rule in `_role-switch-protocol.md` with one generated adapter pointer on all six hosts (BOUND-01..03); run docs on starting the Orchestrator so a child's OOM kill cannot stop it (BOUND-04); Workflow 17 session-start recovery (claim origin, salvage, then worktree offer) (RECOV-01..03); the `kitRoot` doctor reason and re-install replacement (RECOV-04); the problem-report `observation` (RECOV-05); the `UNQUEUED` report line in `state-check.js` (UNQ-01); the config-reference pointer in the installer notes and README step 1 (TIDY-01).

Not here: the live OpenCode/Pi rerun (UNQ-02, Phase 53), Windows CI (Phase 50; `run-bounded.js` must be written portable, but its windows-latest pass is WIN-03), branching (Phase 51).

</domain>

<decisions>
## Implementation Decisions

### Bounded run (`run-bounded.js`)
- **D-01:** Wall-clock default is **600 s** when the agent passes no time limit.
- **D-02:** Wall-clock ceiling is **3600 s** by default. `run-bounded.js` refuses a requested limit above the ceiling, by name; going past it means a named human runs the command.
- **D-03:** Memory default is **25% of total RAM**; memory ceiling is **50% of total RAM**. An agent may ask for less than the default or more, up to the ceiling, never above it.
- **D-04:** All four numbers (time default, time ceiling, memory default, memory ceiling) are optional `factory.config.json` keys in one object, following the `queue` pattern: read at use, a missing key or object degrades to 600 s / 3600 s / 25% / 50%, and a missing key is never an error. The validator refuses a default above its ceiling and a non-positive or non-numeric value. Document the keys in `agent-factory/config/factory.config.md`. Key and object names are the planner's call. — **Reversibility:** costly — a public config contract in host repositories; renaming later needs validator, docs and migration changes.
- **D-05:** Scope of the rule: every probe, fuzzer, stress loop, benchmark or one-off script (BOUND-01), **plus any command the agent expects might outlast the host's tool timeout**. Gate commands (install, lint, typecheck, unit, build, e2e) keep their own runner and are not routed through it.
- **D-06:** Where no systemd user scope exists (macOS, Windows, Linux without user systemd), run with the time limit only and print `memory: not enforced`. No RSS polling, no refusal. Where it exists, cap through `systemd-run --user --scope -p MemoryMax=…` and print the applied cap.
- **D-07:** On a limit stop, print one named last line (e.g. `run-bounded: stopped at time limit 600 s (process tree killed)` / `… memory limit …`) and exit with a fixed code: **124 for the time limit** (as GNU `timeout`), and a separate fixed code for the memory limit, so an agent can tell a limit stop from the command's own failure. The child's own exit code passes through when no limit fired. The exact memory code is the planner's call; record both codes in the runnable exit contract. — **Reversibility:** costly — exit codes become part of the runnable contract (`runnable-exit-contract.test.ts`) that agents and docs rely on.

### Claim origin and foreign claims
- **D-08:** `claim.js claim` records three new fields in `claim.md`: a **host** id, an Orchestrator **session** id, and a **pid**. At session start: same host and the pid gone = a dead claim this session may recover; same host and the pid alive = another live session; another host = a foreign claim. Live-session and foreign claims go to a named human. A reused pid reading as alive errs toward asking the human, which is the safe direction. — **Reversibility:** costly — the claim record grammar changes for committed queues in host repositories; readers, the sweep, the field-injection guard and fixtures all move.
- **D-09:** The host id is a **short sha256 hash of the hostname**, never the raw hostname. The queue is committed, so a raw name would go into public git history. Reports say "this machine" or "another machine".
- **D-10:** A claim written before this change (no host, session or pid) is **origin unknown**, and a named human decides. It is never treated as this machine's.
- **D-11:** `claim.js sweep` **never reclaims** a foreign, live-session or unknown-origin claim, whatever its age. It prints each one on its own line (for example `foreign <task>`, `live <task>`, `unknown <task>`) and leaves it in place. TTL reclaim stays only for dead claims from this machine. Update the `stale_ttl_minutes` row in `factory.config.md`, which today says "no pid/host liveness is read".
- **D-12:** A named human's decision on such a claim is carried out with a new **`claim.js release <task>`**, which moves the subtask back to `pending/` and releases the claim, plus a `decision` note naming the human. "Keep" does nothing. The Orchestrator runs `release` only on a named human's word.
- **D-13:** A dead claim from this machine, once salvage has run, is **re-spawned as today** (Workflow 17 step 3: the adapter named in `by`, in the slot the claim holds). The new agent starts from committed state and can read the salvage observation note.

### Salvage of a dead agent's edits
- **D-14:** Salvage runs **automatically** at session start for a dead claim from this machine, then is reported. It deletes and changes nothing, so it needs no prior yes.
- **D-15:** Mechanism: **snapshot with the files untouched.** Build a commit from the working tree through a temporary index (`GIT_INDEX_FILE`) and point a new branch `grugops/salvage/<task>-<date>` at it. The working tree, the real index and the checked-out branch stay exactly as they were. Never stash, reset, clean, `--force` or `branch -D`. The salvage branch stays local, is never pushed by an agent and is never merged.
- **D-16:** The snapshot holds **tracked changes plus untracked files, and never gitignored files** (`.env`, thread files). Ignored files stay on disk, untouched, and the report names them.
- **D-17:** The salvage is recorded as an unverified **`observation` note** (never `claim` adopted as verified, never `finding`) naming the task, the dead adapter, the salvage branch and its commit.
- **D-18:** Edits in the **main checkout** (sequential path, or a host without worktree isolation) are snapshotted the same way. The note and the report flag that they may include the human's own work in progress and are not credited to the dead agent alone.

### Worktree cleanup offer
- **D-19:** Order at session start: claim-origin report, then salvage, then the worktree offer (recovery before cleanup).
- **D-20:** List only worktrees under **known host agent paths**: `.claude/worktrees/` today. Other hosts' paths are added only once verified and are marked `UNKNOWN - verify` until then. A worktree the human made by hand elsewhere is never listed.
- **D-21:** Refuse removal (list it apart, with a reason) for a worktree holding ignored files, a lock, or **unmerged commits**. A commit counts as merged only when another local branch or remote-tracking ref also contains it (`git branch -a --contains`, excluding the worktree's own branch).
- **D-22:** The offer is **one numbered list with one answer**: removable worktrees numbered, refused ones listed apart with reasons. The human answers `all`, a set of numbers, or `none`. Nothing is removed without that answer.
- **D-23:** On approval: `git worktree remove` (never `--force`), then `git branch -d` for its branch (never `-D`). If git refuses the branch delete, report it and keep the branch.

### Gap-closure round 1 (user answers, 2026-12-17)

Asked after the plan check of 49-08 to 49-13. Quoted text is the user's own; the rest is how it is read for planning.

- **D-24:** When salvage names files it could not save, or refuses a whole checkout: "analyze the checkout if it is possible to save something, if not then start over with new agent. Don't bother human unless it has happened multiple times with the same thing." So the Orchestrator first looks at what can still be saved, then starts a new agent without asking. A named human is asked only when the same problem has come back. The count that means "multiple times", and where it is recorded, are the planner's call. The D-15 and D-16 limits still hold: nothing is deleted, stashed, reset or cleaned, and ignored files stay out of a salvage commit.
- **D-25:** Processes a command leaves running after it has ended: "Report them to orchestrator and then orchestrator needs to make a decision on if they should be killed or when to check on them." So `run-bounded.js` does not stop them by itself when the command ends. It reports them, the report reaches the Orchestrator, and the Orchestrator decides to stop them or when to check again. The time-limit and memory-limit stops (D-01 to D-07) are unchanged.
- **D-26:** Accepted additions to the claim contract: `claim.js adopt`, `claim.js release --keep pending|claimed`, and a `returned:` line in the queue file that makes a returned pending subtask count as claimed before for `UNQUEUED`. — **Reversibility:** costly — host repositories commit the queue file. Accepted by the user.
- **D-27:** A gitignored file force-added with `git add -f` and not committed is named in the salvage output and not saved. This confirms D-16 for that case.

- **D-28:** BOUND-03 in REQUIREMENTS.md is reworded to name D-25's exception: the agent stops every background command it started before hand-back, except processes a bounded command left running that `run-bounded.js` reports; those go to the Orchestrator, and the hand-back says so. Chosen by the user after the second plan check.
- **D-29:** When salvage leaves any file unsaved (a `not salvaged` line), the new agent always starts in a fresh worktree on a new branch, even when the checkout itself was not refused. An instruction alone is not the protection. Chosen by the user after the second plan check.
- **D-30:** If git cannot create that fresh worktree, the Orchestrator starts no agent and asks a named human at once. This is the one stated exception to D-24's repeat count. Chosen by the user after the second plan check.

### UAT gap G-49-1 (user answer, 2026-12-18)

- **D-31:** Amends D-13 and widens D-29. After salvage, whenever the checkout the new agent would use still differs from HEAD (any `salvaged` or `already salvaged` line for that checkout, the main checkout included), the new agent starts in a fresh worktree at HEAD on a new branch, not only when a `salvage-left:` line remains. The worktree is made in step 6, after the step-5 offer, so it is never offered for removal (closes WR-01). The same rule applies to a `reclaimed` task when the refill starts it (closes WR-05). The workflow states that an agent in such a worktree runs `claim.js` and `note.js` against the main checkout. D-15 is unchanged: the old checkout is never cleaned, stashed or reset. D-30 applies when git cannot make the worktree. D-13's "starts from committed state" is true only through this rule. Chosen by Olger in UAT, reply "A" to option A of gap G-49-1.

### Gap-closure round 3 (user answers, 2026-12-18)
- **D-32:** Widens D-31 to every new agent (round-3 WR-01). While any salvage note of this session names `main-checkout`, every new agent the Orchestrator starts, not only the recovered task's agent, starts in a fresh worktree at HEAD on a new branch. That covers the refill's ordinary dispatches (`## Keep capacity full` and `## Steps` step 4) too. A re-spawn of a task still in `claimed/` works in the folder its worktree note names, when one does (round-3 CR-01). D-15 and D-30 are unchanged. Chosen by the user in `/gsd-plan-phase 49 --gaps`, option "Worktree for all".
- **D-33:** This gap round also fixes round-3 WR-02, WR-03, WR-04, WR-05 and WR-06. WR-02: the refill names a held task and its `salvage-left:` line to a named human every time it holds one. WR-03: the hold reads "three or more", in the refill bullet and in step 4. WR-04: step 6 makes sure `.claude/worktrees/` is ignored before `git worktree add` (with `.git/info/exclude` when `git check-ignore` says it is not), so no tracked file changes; an install case plants no ignore line. WR-05: the Orchestrator commits a worktree agent's queue and note records in the main checkout per `## Commit`, and Workflow 05's landing step waits for that commit. WR-06: a behaviour test covers the hold at three, at four, and its release after a `decision` note. The info findings IN-01 to IN-06 stay open. Chosen by the user in `/gsd-plan-phase 49 --gaps`.

### UAT gap G-49-5, last gap-closure round (user answers, 2026-12-19)
- **D-34:** Round-4 review CR-01 (threat T-49-92, AR-49-19) is fixed in the last gap-closure round, not accepted. Chosen by the user in the UAT session of 2026-12-19, test 5, reply "b". This is an order for a fix; it records no acceptance in anyone's name. After a main-checkout salvage, each later agent of a ticket starts its fresh worktree from the ticket's working branch, and Workflow 05 step 8 checks that S holds that branch before any landing record. An install case gives ticket B a commit on its branch before the salvage, asserts the gate agent's worktree holds that commit, and asserts a landing whose S lacks it records no `Ready for UAT`. After test 6, the user put round-4 WR-03 into the same round: a worktree agent's queue and note records get a named branch and route, the main checkout's branch is never switched, and the records reach `target` with the change (`_commit-convention.md` §(a) and the Workflow 17 Done condition change with it). WR-04 is fixed with it: the install case runs the branch guard and asserts the chosen route. Keeps D-15, D-31 and D-32. Follow-ups 3 and 4 stay in the backlog (999.17, 999.18), and test 7 stays with Phase 50 WIN-03 (999.15). Round-4 WR-01, WR-02, WR-05, WR-06, WR-07 and IN-01 to IN-04 stay open. Two more decisions by the user in the same UAT session of 2026-12-19, after the plan check of 49-22 to 49-24. Decision 1 replaces the residual plan 49-22 had left to a human: a ticket whose later agent needs a worktree after a main-checkout salvage, with no `worktree:` note and no `grugops/ticket-to-pr-<id>` branch in git, started from HEAD. The user's reply: "ask architect to look into this, human can't help here since human role is to approve requirement and high-level architecture changes, also product related things." So the Orchestrator dispatches the Architect (`grugops-architect-design`) to find the ticket's working branch before session start step 6 makes the worktree, and asks no human for the branch. Plan 49-22 states how the answer is recorded and what happens when the Architect finds none. Decision 2: the user kept both additions of plan 49-24 as planned, the fast-forward push `git push <remote> HEAD:<branch>` under `flow: pr`, and the local-main refusal while `git worktree list --porcelain` shows `target` checked out in another worktree. Decision 3, on the planner's five open questions after the revision: the user's reply was "use your recommendations for the questions", so (1) after a `working-branch: none` answer no agent redoes the lost change, and a records-only landing stays a missing check that a named human takes; (2) the Orchestrator may pass `queue.wip_limit` for the Architect's `<id>-branch` subtask with a written reason, as its existing rule allows; (3) one Architect dispatch per ticket task with no known branch, only after a main-checkout salvage, is a cost the user chose to pay; (4) `architect-design.md` has 4 bytes left under its size ceiling, so any further line there needs the ceiling raised; (5) a wrong branch in the Architect's note is left to the review of S's diff (T-49-110). None of these changes plans 49-22 to 49-24. All three are decisions; none records an acceptance in anyone's name.
- **D-35:** Phase 49 is closed by decision after its four gap-closure rounds; there is no fifth round. Chosen by the user on 2026-12-19 at the execute-phase checkpoint for plan 49-25 (`/gsd-execute-phase 49 --gaps-only`), reply "b" (close the phase without another round, with the residuals recorded). This is a routing decision; it records no acceptance in anyone's name. Plan 49-25, written for round-5 review CR-01, was not run and is removed from the phase; its text stays in git at 909077b0 and is the starting design for backlog Phase 999.19. 49-VERIFICATION.md stays `gaps_found` 27/29 as written, with no override: truth 28 (49-24 must-have 1) is partial for a ticket started during a D-32 session under `delivery.flow: pr`. That case fails closed: no false `Ready for UAT`, a missing-check observation names the cause, and the named human merges. Round-5 CR-01, WR-01 to WR-06 and IN-01 to IN-04 are `deferred` to backlog Phase 999.19, with the T-49-91 and AR-49-18 wording plan 49-25 would have changed. Truth 1b (the whole-tree stop on macOS and Windows) stays with Phase 50 WIN-03 and backlog 999.15. Keeps D-34.

### Claude's Discretion
- **Problem-report note (RECOV-05):** an `observation` note, not a new kind; the six-kind schema stays closed. Marking convention (for example a fixed first-line prefix in the body or an existing field) is the planner's call, checked against the closed note-key grammar. Prefer an `observation` to a new stop bullet (`WORKFLOW_STOP_BULLET_COUNT`).
- **`UNQUEUED` wiring (UNQ-01):** `state-check.js` prints one `UNQUEUED` line per sealed role note that no claimed or done subtask refers to, exit code unchanged. Workflow 17 § Session start reports those lines; it is a report, not a gate. Fixtures shaped like the OpenCode and Pi 47-16 repositories (no `.grugops/queue/` at all).
- **`kitRoot` (RECOV-04):** the doctor's `kitRouteFindings` already fails when the route is unreadable. Add the specific "recorded `kitRoot` does not exist on this machine" wording (existence test only, no OS guessing), and make `writeMarker` replace a kept `kitRoot` that does not exist instead of keeping it. Test and document whether `install.json` is meant to be committed, and the re-install of `KIT=` lines when no kit file changed.
- **Run docs (BOUND-04):** location (`install/README.md` or `docs/usage.md`) is the planner's call. List `DefaultOOMPolicy=continue` (the user's tested host setting), a separate scope or tmux window for children, and `CLAUDE_CODE_TOOL_MEMORY_LIMIT`. Each is marked `UNKNOWN - verify` unless run live.
- **Session id and pid source (D-08):** how claim.js gets a stable Orchestrator session id and which process's pid it records across six hosts is open. claim.js runs under a shell the host spawns, so `process.ppid` may be a short-lived shell. Resolve in planning; mark host-specific behaviour `UNKNOWN - verify`.
- **Process-tree kill:** process group plus `kill(-pgid)` on POSIX, `taskkill /T /F` on Windows; never kill by process name.
- **Probe-rule text:** lives in `_role-switch-protocol.md` (`## Commands` or a new section), says to stop every background command the agent started before hand-back and to say so in the hand-back. One pointer sentence is generated beside `HARD_LIMIT` in `scripts/generate-role-adapters.ts`. No role-file prose.

### Folded Todos
- **Bound agent probes and clean up after a second OOM kill** (`.planning/todos/pending/2026-11-29-bound-agent-probes-after-second-oom-kill.md`, severity major): the source of BOUND-01..04 and RECOV-01..04. The capdesk incident (runaway probe to 24.5 GB, `DefaultOOMPolicy=stop` killed the Orchestrator's scope; three stale claims, an uncommitted ADR edit, a locked worktree, about 65 leftover worktrees, a macOS `kitRoot` on Linux) is the acceptance scenario.
- **Detect a role spawn that skipped Workflow 17's enqueue and claim steps (flag 2)** (`.planning/todos/pending/47-wf17-claim-on-spawn.md`): the source of UNQ-01. Its "What a check would need to see" item 4 is the `UNQUEUED` rule; the live rerun half is UNQ-02 in Phase 53.
- **Point users at the config reference from the installer notes and the README** (`.planning/todos/pending/factory-config-reference-pointer.md`): TIDY-01. It needs a test for the installer note, a claim-registry row for the README line, and the public-docs vocabulary and banned-claims count pins moved.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Milestone scope and research
- `.planning/ROADMAP.md` § Phase 49 (Goal, Success Criteria, Notes) and the role byte budget and gap-closure cap paragraphs
- `.planning/REQUIREMENTS.md` — BOUND-01..04, RECOV-01..05, UNQ-01, TIDY-01
- `.planning/research/SUMMARY.md` — role-budget correction, Phase 49 delivery list, pitfalls
- `.planning/research/PITFALLS.md` — pitfalls 6, 7, 8, 9, 15, 16 (recovery destroying work, `git worktree remove` deleting ignored files, cross-machine claim theft, prose-only probe rule)
- `.planning/research/STACK.md` — `run-bounded.js` spawn/kill design, `systemd-run` MemoryMax measurement, `--max-old-space-size` and `ulimit -v` failures
- `.planning/research/ARCHITECTURE.md` — touch points (`_role-switch-protocol.md`, generated adapter pointer, Workflow 17, `state-check.ts`, `install.ts` `writeMarker` / `kitRouteFindings`)

### Folded todos
- `.planning/todos/pending/2026-11-29-bound-agent-probes-after-second-oom-kill.md`
- `.planning/todos/pending/47-wf17-claim-on-spawn.md`
- `.planning/todos/pending/factory-config-reference-pointer.md`
- `.planning/milestones/v3.1-phases/47-universal-consultant/47-SECURITY.md` — flag 2 (UNQ-02 points at it in Phase 53)

### Kit text and contracts
- `agent-factory/workflows/17-task-claim.md` — § Session start (steps 1-6), sweep rules, accepted residual on two sessions; text pinned by `scripts/flow-guidance-text.test.ts`
- `agent-factory/roles/_role-switch-protocol.md` — home of the probe rule
- `agent-factory/contracts/context-note.md` — six closed note kinds, required fields, `observation`
- `agent-factory/config/factory.config.md` — `queue` object pattern and the `stale_ttl_minutes` row that D-11 changes
- `AGENTS.md` — any edit is its own task with claim anchors re-measured (`scripts/check-claim-anchors.test.ts`, `scripts/check-banned-claims.test.ts`)
- `docs/audit/28-claim-registry.md` — claim rows for README and docs lines

### Tooling
- `scripts/runnable-ref/claim.ts` (+ `scripts/claim.ts` `QUEUE_DEFAULTS`) — claim record write, field-injection guard, `sweepStale`, `readClaimRecord`
- `scripts/runnable-ref/state-check.ts` — where `UNQUEUED` goes
- `scripts/runnable-ref/runnable-exit-contract.test.ts` — exit code contract for the new runnable
- `scripts/generate-runnable-embeds.ts`, `scripts/runnable-stamp.ts` — adding a runnable moves `RUNNABLE_SET_STAMP`
- `scripts/generate-role-adapters.ts` — `HARD_LIMIT` (line ~287), where the pointer sentence is generated
- `install/install.ts` — `kitRouteFindings` (~line 2557), `writeMarker` kept-fields rule (~line 7597), closing notes
- `scripts/check-foundation-guards.ts` — role byte budget guard (no line raised to reach green)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/runnable-ref/*.ts` → `tools/grugops/*.js` runnable pattern (builtins only, no kit or node_modules on the host): `run-bounded.ts` follows it.
- `claim.ts` `readClaimRecord` / `usableClaim` and the CR-02 field-injection guard: extend for the host/session/pid fields without opening a new injection path.
- `QUEUE_DEFAULTS` plus the read-at-use, default-on-absent config rule: the model for the bounded-run config object.
- `kitRouteFindings` already reads `kitRoot` and fails on an unreadable route; RECOV-04 sharpens its wording and fixes `writeMarker`.
- `context-io.ts` (`appendNote`) is the only sanctioned note writer, for the salvage and problem-report observations and the release decision note.

### Established Patterns
- Report and offer, never act destructively; `UNKNOWN - verify` for anything not run live.
- Generated adapters are never hand-edited; regenerate and freshness-check.
- Each workflow edit needs a `docs/audit/29-style-dispositions/` entry.
- One vitest process at a time on this machine; the full suite needs more than 600 s, and `/tmp` quota can give false failures.

### Integration Points
- Workflow 17 § Session start: new steps for the claim-origin report, salvage, `UNQUEUED` report and the worktree offer, in that order, alongside the existing sweep step.
- `claim.js`: new fields on `claim`, new sweep output lines, new `release` subcommand.
- `state-check.js`: the `UNQUEUED` line (embedded into the generated runnable).
- `factory.config.md` + the validator: the bounded-run config object.
- Installer closing notes + README step 1: the config-reference sentence with the resolved kit path.

</code_context>

<specifics>
## Specific Ideas

- The capdesk 2026-11-29 incident is the acceptance scenario: a probe backgrounded after 180 s outlived the Tech Lead, grew to 24.5 GB, and `DefaultOOMPolicy=stop` took down the whole tmux scope with the 10h51m Orchestrator in it.
- The user's tested host mitigation: `~/.config/systemd/user.conf.d/10-oom-continue.conf` with `DefaultOOMPolicy=continue`. The run docs can cite it as a known mitigation, marked by what was and was not run live.
- The removal offer must stay usable with about 65 leftovers (one list, one answer).

</specifics>

<deferred>
## Deferred Ideas

- Memory bound on macOS and Windows by polling the process tree's RSS: rejected for now (D-06); revisit only if a live incident shows the time bound is not enough there.

### Reviewed Todos (not folded)
- Define a branching model with multiple options: Phase 51.
- Repeat the 47-15 red-team attacks on other hosts (R-11): Phase 53.
- Explore a dynamic role agent: Phase 53.
- Run a harness audit: Phase 53.
- Run the 45-06 graft-protection check on Windows: Phase 50.
- Make the CI `test (windows-latest)` job green: Phase 50.
- Give the bootstrap `UNKNOWN - verify` stack item an owner (WR-10, WR-04): Phase 51 (TIDY-02).

</deferred>

---

*Phase: 49-safe-runs-recovery-and-claim-check*
*Context gathered: 2026-12-16*
