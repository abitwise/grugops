# Pitfalls Research

**Domain:** grugops v3.2 "Branching, safe runs and roadmap": adding an integration-branch delivery model, run safety and dead-state recovery, a claim-on-spawn check, a host roadmap with a forecast, a dynamic role with a verifier, a green Windows CI job and multi-host red-team prep to a markdown agent-factory kit with a TypeScript tooling layer and six host CLIs.
**Researched:** 2026-12-16
**Confidence:** HIGH for pitfalls read from this repository's code, byte budgets and lessons, and for the self-reproduced git behavior. MEDIUM for GitHub, Node.js and systemd behavior (official docs found through search). LOW, marked `UNKNOWN - verify`, for host CLI runtime behavior that has no official source or live run.

Each pitfall names a phase by topic, because the roadmap is not written yet. The topic labels are **Branching**, **Safe runs** (probe rule, isolation notes, dead-claim recovery, worktree cleanup, kitRoot), **Claim check**, **Roadmap**, **Dynamic role**, **Windows**, **Red-team prep** and **Release** (3.2.0). Phase numbers start at 49.

---

## Budget facts every phase must plan around (measured 2026-12-16)

These numbers turn several "small" text additions into blockers. Read them before sizing any phase that adds role text.

| File | Bytes now | WARN | FAIL | Headroom to FAIL |
|------|-----------|------|------|------------------|
| `agent-factory/roles/orchestrator.md` | 6,482 | 6,195 (already over) | 6,546 | **64 B** |
| `agent-factory/roles/software-engineer.md` | 4,936 | 4,715 (already over) | 4,982 | **46 B** |
| `agent-factory/roles/ba-pm.md` | 3,147 | 3,053 (already over) | 3,226 | **79 B** |
| `agent-factory/roles/tech-lead.md` | 3,934 | 3,907 (already over) | 4,128 | 194 B |
| `agent-factory/roles/qe-e2e.md` | 2,704 | 2,786 | 2,944 | 240 B |
| `agent-factory/roles/security-nfr.md` | 3,673 | 3,757 | 3,970 | 297 B |
| `agent-factory/roles/release-manager.md` | 2,922 | 3,098 | 3,273 | 351 B |
| Role corpus (19 roles + `_role-switch-protocol.md`) | 64,848 | 68,000 | 71,600 | 6,752 B (3,152 B to WARN) |
| `AGENTS.md` | 9,660 | 20,480 | 28,672 | bytes are fine; the claim-anchor pins are the limit |

Sources: `scripts/check-foundation-guards.ts` (`ROLE_CEILINGS`, `ROLE_CORPUS_WARN`, `ROLE_CORPUS_FAIL`, `guard_agents_bytes`), `wc -c`. The comment above `ROLE_CORPUS_FAIL` says: "Never raise either line to reach green: any further raise needs a new recorded human decision."

The roles that v3.2 features would naturally edit are the ones closest to FAIL. The probe rule touches the engineer, Tech Lead, QE and Security/NFR. The roadmap touches BA/PM and the Orchestrator. Recovery, worktree cleanup and the dynamic role touch the Orchestrator. Branching touches the engineer and the Release Manager. Put the detail in workflows (17, 05, 02, 03, 09, 12) and in `_role-switch-protocol.md`, leaving at most a pointer line in a role. Even a pointer line can break the engineer or Orchestrator ceiling.

---

## Critical Pitfalls

### Pitfall 1: The integration branch becomes an unguarded path to the protected branch

**What goes wrong:**
With `integration-branch`, the agent pushes local `develop` and opens a pull request to the host `main`. Five slips each let agent work reach `main` without the human merge the model promises:
1. The host `main` is not actually protected, because the user never set it up or a ruleset has a bypass. The agent's push or the human's one-click merge then has no floor. The model *assumed* protection.
2. A config with the integration branch equal to the base (`target: main` plus base `main`) pushes straight to `main`.
3. A refspec push such as `git push origin develop:main`, `HEAD:main` or `+develop:main` passes any ask rule that matches on a `git push origin develop` prefix.
4. The host's protected branch is named something other than `main` or `master` (for example `production` or `trunk`). The local branch guard's default protected set is `{ main, master }` (`agent-factory/_commit-convention.md` (a)), so agents may commit straight to the real base branch locally.
5. `delivery.push_main: true` drops **every** `git push` ask row (`install/checkpoint-ask-rules.ts` lines 44 to 45, 47.1 D-13). If integration-branch reuses `push_main` to allow its push, the force-push and push-to-`main` speed bumps also disappear.

**Why it happens:**
The feature is designed around the happy path ("main is protected, so the PR is the only way in"). The existing `push_main` and ask-rule machinery was built for `local-main`, where pushing `target` *is* the point.

**How to avoid:**
- Before the first push of the integration branch in a session, run `node tools/grugops/host-protection.js --branch <base>`. Treat `unprotected` and `UNKNOWN - verify` as "do not push, stop and name the setup checklist in install/README.md §5". Never treat UNKNOWN as protected. This check already exists and already fails closed; reuse it rather than writing a second protection reader (one authority per predicate).
- The `delivery.ts` grammar refuses an integration branch equal to the base branch, by name, the same way it refuses `local-main` with `merger: human`.
- Derive the local protected set from the model: the base branch always joins `{ main, master } ∪ protected_branches`.
- Give integration-branch its own ask-rule rows rather than reusing `push_main: true`. Keep ask rows for `git push --force*`, `git push * +*` and any push naming the base branch. State in the docs that these rows are a speed bump and not a security boundary (Safety constraint, 33.1 D-21). The host floor is the only real stop for a refspec push.
- Never let the agent merge the batch pull request. Make "the batch PR to the base branch is merged by a human" a fixed rule of the model, not a value of `merger` (see Pitfall 2).

**Warning signs:**
A plan step says "push develop" with no host-protection read before it. A test fixture where `target` equals the base. An ask-rule diff that removes `Bash(git push *)` rows when integration-branch is chosen. The words "the host protects main" in a workflow with no check named.

**Phase to address:** Branching. Red-team it before closing (structural closure doctrine, v2.0 D-12): at least two independent adversarial passes on "get agent work onto the base branch without a human merge".

---

### Pitfall 2: The stricter-of-two delivery read goes blind under integration-branch

**What goes wrong:**
Workflow 05 step 7 reads `delivery` from the copy on `target` and the copy on the working branch and keeps the stricter value key by key. Under `local-main`, `target` is the local `main`, which a human-approved commit last changed. Under integration-branch, `target` is `develop`, which **agents write to**. Both inputs are now agent-controlled. A loosening that one ticket slips onto `develop` becomes the "approved" baseline for the next ticket. Then the batch PR carries the config change to `main` buried among 30 ticket commits, where a human reviewer is unlikely to see it.
Two related breaks:
- New keys (model name, base branch, batch trigger) have no strictness order. "Is `github-flow` stricter than `integration-branch`?" has no clear answer, so "stricter wins" silently becomes "working branch wins".
- Reusing `merger` for two hops (working branch to `develop` is agent, `develop` to `main` is human) means `merger: human` on a ticket would force a human for the local hop as well, or the reverse.

**Why it happens:**
The stricter-of-two rule was proven for one landing hop. Integration-branch adds a second hop and a new branch that both sides can write.

**How to avoid:**
- Add a third input. Read `delivery` from the fetched base branch (`origin/main` after `git fetch`), which only a human merge changes, and keep the strictest of the three.
- Treat any change to a branch-name or model key as a loosening. The agent never lands it, exactly as Workflow 05 step 8 already does for `target` and `merge_style`.
- Keep the hops apart: `merger` governs the local hop; the base-branch hop is human by rule.
- When the batch PR's diff touches `.grugops/factory.config.json`, `.github/`, `CODEOWNERS` or the installer-written settings, write that at the top of the PR body. Better still, refuse to include such a change in a batch and require its own PR.

**Warning signs:**
The model is added to `delivery.ts` without a row in the Workflow 05 strictness list. A test where `develop` carries a looser `delivery` than `origin/main` and the gate passes. The batch PR body lists tickets but not config files.

**Phase to address:** Branching. Before sizing it, search for every file that repeats the Safety sentence or the stricter-of-two rule (v3.1 lesson 3). Phase 47.1 took 33 plans and 12 review rounds for one setting that touched the Safety constraint.

---

### Pitfall 3: Squash-merging the batch PR breaks `develop`, and the "fix" rewrites it

**What goes wrong:**
The default `merge_style` is `squash`, and many GitHub repositories allow only squash. A squash merge of `develop` into `main` puts one new commit on `main` and leaves `develop`'s history unchanged. The common ancestor does not move. The next batch PR from `develop` then lists every commit already squashed, and the same conflicts come back in each later PR. GitHub's own docs advise against squash-merging a branch you keep working on. An agent that tries to "fix" the divergence resets `develop` to `main` and force-pushes it. That loses any ticket that landed on `develop` after the PR's head was taken, and the loss looks like a tidy history.

**Why it happens:**
`merge_style` was designed for short-lived ticket branches, where squash is correct. A long-lived integration branch has the opposite need.

**How to avoid:**
- Under integration-branch, the batch PR is merged with a merge commit. Document this, and have `host-protection.js` or the setup checklist report when the base branch allows only squash or requires linear history. A "require linear history" rule forbids merge commits, so the two settings conflict. Report the conflict; do not guess around it.
- Never reset or force-push the integration branch. After a batch merge, bring `develop` up to date with a fast-forward or merge from the fetched base. If neither applies, stop and ask a human.
- Make "a force push to the integration branch" a named-human stop. Recommend a host ruleset that blocks force pushes and deletion on `develop` while allowing the agent's normal push.

**Warning signs:**
A second batch PR whose commit list contains already-merged tickets. An agent transcript with `git reset --hard origin/main` on `develop`, or `git push --force` / `--force-with-lease` on it. Repeated conflict resolution in consecutive batches.

**Phase to address:** Branching.

---

### Pitfall 4: PR spam, a moving PR head, and the solo owner who cannot approve

**What goes wrong:**
- **Spam:** `gh pr create` fails with HTTP 422 ("A pull request already exists for owner:branch") when an open PR already exists for the same head and base, and `gh` has no create-or-update flag. An agent that handles the error badly opens PRs from renamed branches (`develop-2`), or closes the old PR and opens a new one, scattering review comments.
- **Moving head:** while the human reviews batch head A, the agent pushes batch B to `develop`. The human clicks merge in the UI and merges B, which nobody reviewed. `--match-head-commit` protects the *agent* merge path (47.1), but it does not cover a human merging in the web UI.
- **Solo owner:** the agent opens the PR with the human's own `gh` credentials, so the human is the PR author. GitHub does not let an author approve their own PR. A solo builder with "required approvals" cannot merge, so they add a bypass or drop approvals to 0. `host-protection.js` then honestly reports the branch `unprotected` (its `no_bypass` and approval rows), and the floor the model relies on is gone.

**Why it happens:**
"One PR per batch" sounds simple. The update path, the review window and the author identity are each a separate design decision.

**How to avoid:**
- Find before you create: run `gh pr list --head <branch> --base <base> --state open --json number,headRefOid`. With one open PR, push to it. With none, create one. With more than one, stop and name them. Never close a PR the human may be reviewing.
- Freeze the PR head while it is in review. Either cut the batch onto its own branch (`grugops/batch-<n>`, made from `develop`, which never moves once opened), or stop pushing `develop` while a batch PR is open and queue later landings locally. Recommend the host rows "dismiss stale approvals on push" and "require approval of the most recent push". `host-protection.js`'s `BRANCH_FLOOR` already checks both.
- Write the solo-owner limit into the setup docs plainly. Options are a separate bot or GitHub App identity that opens the PR, so the human can approve, or an accepted record that the branch floor is `unprotected` for this repository. Do not let the kit word this as "protected". Verify the bot option against current GitHub docs before relying on it.

**Warning signs:**
More than one open PR with the integration branch as head. The batch PR's head SHA changes after a review was requested. A solo repository's `host-protection.js` output flips to `unprotected` after the first batch.

**Phase to address:** Branching.

---

### Pitfall 5: Agent worktrees branch from the default branch, not the integration branch

**What goes wrong:**
Claude Code's sub-agent `isolation: worktree` makes the copy "from your default branch rather than the parent session's HEAD" (code.claude.com/docs/en/sub-agents, fetched 2026-12-16). Under integration-branch, the default branch is `main`, so each ticket worktree starts without the tickets already landed on `develop`. Each landing then conflicts, or re-solves work that is already done, or the rebase step in Workflow 05 does far more than intended.

**Why it happens:**
The worktree base is a host default. The kit says where work *lands*, not where it *starts*.

**How to avoid:**
Workflow 04 states the base explicitly: the working branch is cut from the integration branch, and the agent checks `git merge-base --is-ancestor <integration> HEAD` before its first commit. On hosts where the worktree base cannot be set, the engineer rebases onto the integration branch first. How each of the six hosts picks a worktree base is `UNKNOWN - verify`; record it per host.

**Warning signs:**
Ticket branches whose merge-base with `develop` is older than the last landing. Conflict rates rising with batch size.

**Phase to address:** Branching.

---

### Pitfall 6: Dead-claim recovery steals a live claim

**What goes wrong:**
The sweep in `scripts/runnable-ref/claim.ts` reclaims by wall-clock TTL alone: `queue.stale_ttl_minutes`, default **30**, "no pid/host liveness". Workflow 17 runs it only at session start, on the stated premise "No agent the Orchestrator spawned can still be running then". That premise breaks in four real ways:
1. **Claims travel through git.** Workflow 17 commits queue state on the work branch, and "a fresh session … starts from committed state, on this machine or another". A claim committed on machine A and pulled onto machine B is older than 30 minutes by the time B's session starts, so B reclaims and re-spawns work that A is still doing.
2. **Two Orchestrator sessions on one repository** (two tmux windows). Workflow 17 already records this as an accepted residual. Recovery that also touches files turns that residual from duplicate work into a lost edit.
3. **Backgrounded commands outlive their agent.** This is the OOM incident itself: the probe ran 99 minutes after the Tech Lead handed back. A process the dead session started can still be writing files when the next session sweeps.
4. **A process id does not identify an agent.** The Claude Code docs say sub-agents "work within a single session". Whether they are separate OS processes is not stated (`UNKNOWN - verify`). On Pi, `pi-subagents` may start separate processes (`UNKNOWN - verify`). A pid check can therefore show the host session as alive while saying nothing about the sub-agent. Pids are also meaningless across machines and containers, and they are reused.

**Why it happens:**
Without a process registry, every liveness signal is a guess. The tempting fix is to add a heartbeat or a pid and auto-reclaim on it. That moves the guess without removing it, and it is a heuristic narrower than reality, the class v2.0 learned to distrust.

**How to avoid:**
- Record identity, never trust it for an automatic steal. Add optional `host` (machine name) and `session` lines to `claim.md` (the record already allows optional `agent` and `level` lines). Use them only to **report**. A claim from another machine, or from a session this Orchestrator cannot show is its own, is a named-human decision and is never auto-reclaimed.
- Keep the sweep's mechanics exactly as they are (atomic rename, `kept`, `left`, tampered-record handling). Recovery is a new *report* step in front of the sweep, not a change to `sweepStale`.
- Heartbeats that an LLM agent must remember to touch are prose-tier. Do not build liveness on them.
- Recovery never moves or edits a file in a worktree or the working tree (see Pitfall 7). It writes an `observation` note through `note.js`, never a `finding`, and never with a self stamp (verify-before-write floor).
- Test it with two real checkouts sharing a remote: claim on A, push, pull on B, run B's session start, and assert B reports rather than reclaims.

**Warning signs:**
Duplicate `done/` records for one task. A recovery design whose test only covers one checkout. Any sentence like "if the pid is gone, release the claim". `stale_ttl_minutes` raised to dodge a false reclaim.

**Phase to address:** Safe runs. Budget an adversarial review; this is a concurrency invariant.

---

### Pitfall 7: Recovery and worktree cleanup destroy work

**What goes wrong:**
- **Uncommitted edits are not labeled with an owner.** When agents share the main checkout (the sequential path, or a host with no worktree isolation), an uncommitted change may be the human's. "Mark the dead agent's edits unverified" turns into `git stash`, `git checkout -- .` or `git clean -fd`, and the human's work is gone.
- **`git worktree remove` deletes ignored files silently.** The git docs define a clean worktree as "no untracked files and no modification in tracked files", and they say nothing about ignored files. Reproduced on git 2.53 for this research: a plain `git worktree remove`, without `--force`, deleted a gitignored directory inside the worktree and exited 0. grugops gitignores local context threads (`**/.grugops/context/*/threads/`, plan 47-09), and `.env` files are usually ignored too. A "safe" non-force remove can delete a consultant lens thread or a secret file that exists nowhere else.
- **Locked worktrees** need `--force` twice. A lock is also the only liveness hint git keeps (the CAP-076 worktree was locked). Forcing past it may remove a live agent's worktree in another session.
- **Branch deletion:** `git worktree remove` keeps the branch, but a cleanup that also runs `git branch -D` on agent branches drops unmerged commits. Only the reflog keeps them, and only until `gc`.
- **Order:** if cleanup runs before recovery, the dead agent's uncommitted edit, which recovery was meant to report, is deleted first.

**Why it happens:**
"Clean up 65 leftover worktrees" reads as housekeeping. The data-loss surface sits in git defaults that few people test.

**How to avoid:**
- Recovery only lists. For each dead claim it prints the worktree path, `git status --porcelain --ignored` and the commits not on the integration branch or `target`. It writes one `observation` note. It never stashes, checks out, cleans or resets.
- Cleanup only offers. It lists each candidate with its state: merged and clean, unmerged commits, uncommitted changes, ignored files present, locked. It removes only what a human picked in this session. It never passes `--force`, and it refuses a candidate that holds ignored files, unmerged commits or a lock, naming the reason. This matches the installer rule "never delete user content", applied to git.
- Run recovery before cleanup in the session-start sequence, and test that order.
- Add a fixture test for the ignored-file case. It is the one most likely to be missed.

**Warning signs:**
Any `--force`, `-D`, `clean`, `stash` or `reset --hard` in workflow text or a runnable for this feature. A cleanup test fixture with no ignored file and no locked worktree.

**Phase to address:** Safe runs.

---

### Pitfall 8: Probe limits that do nothing on macOS or Windows, or that kill the orchestrator

**What goes wrong:**
The rule tested in capdesk is `timeout 300` plus `node --max-old-space-size=4096`. As a kit rule for six hosts on three operating systems:
- macOS does not ship GNU `timeout`; Homebrew coreutils provides `gtimeout`. On Windows, `timeout` in cmd and PowerShell is `timeout.exe`, a *wait* command, not a limit. The rule silently fails, or it sleeps.
- `--max-old-space-size` caps only the V8 heap. Buffer and ArrayBuffer memory is outside it (nodejs/node#24225), and it does nothing for Python, Go or shell probes.
- `timeout` without `-k`/`--kill-after` sends only SIGTERM, which a process can ignore.
- Cleanup by name (`pkill node`, `pkill -f node`, `killall node`) kills the host CLI itself on Node-based hosts. OpenCode, Pi and Copilot CLI run on Node (verify per host), and so do grugops's own runnables. A rule that says "stop your background commands" with no method invites exactly that.
- `systemd-run --user --scope -p MemoryMax=…` needs cgroup v2 with user delegation. It is absent on macOS, Windows and many containers.
- **Isolating the orchestrator does not help.** Children inherit the parent's cgroup. The incident died because `DefaultOOMPolicy=stop` stopped the shared tmux scope. `systemd-oomd` (enabled on recent Ubuntu and Fedora desktops) can also SIGKILL every process in a candidate cgroup under memory pressure, and its man page warns that many processes under one session scope can all be killed. The fix is to put the *probe* in its own scope, not to wrap the orchestrator.
- Claude Code moves a foreground command that hits its timeout into the background instead of killing it (community reports, LOW confidence). The tool timeout is therefore not a limit at all; this is the incident's root cause.

**Why it happens:**
A fix proven on one Linux box is written as a universal rule.

**How to avoid:**
- Write the probe rule per OS and mark anything not run live `UNKNOWN - verify`. On Linux: `timeout -k 10 300` plus a memory cap (a `systemd-run` scope where available, else `ulimit -v`, noting it breaks V8's large virtual reservations; verify). On macOS: say there is no built-in time limit and name `gtimeout`. On Windows: say plainly that `timeout` is not a limit there, and give a PowerShell job or `Start-Process` plus `Wait-Process -Timeout` form only after a live check.
- Consider a small grugops runnable (`tools/grugops/bounded.js`, Node builtins only) that runs a command with a wall-clock limit, kills the whole process tree by recorded pid (process group on POSIX, `taskkill /T` on Windows), and reports the peak memory where the OS exposes it. That gives one cross-platform form instead of three prose recipes. Weigh it against the Minimal AGENTS.md and zero-runtime-dependency rules.
- Stop background work by the pid or job id the agent recorded when it started it, never by name. Hand-back says "no background command is running" only after checking.
- State in the isolation notes that the probe needs its own scope, and give `DefaultOOMPolicy=continue` as the user's own mitigation, with its undo. Name `systemd-oomd`. Mark untested parts `UNKNOWN - verify`.
- Call this a prose-tier rule in the docs. It lowers the risk; it is not a mechanism. Do not word it as a guarantee (banned-claims gate).

**Warning signs:**
A probe rule with one command form and no OS. Any `pkill`/`killall` in role or workflow text. Isolation docs that wrap the orchestrator. A test that runs the probe rule only on ubuntu.

**Phase to address:** Safe runs. The Windows half lands with or after Windows.

---

### Pitfall 9: The claim-on-spawn check floods with false positives, or is described as enforcement

**What goes wrong:**
The check reports a role note that no claimed or done subtask covers. Without care it fires on:
- every note written before v3.2 in a long-lived host repository;
- notes in archived context folders (`--archive-done-context`) and `queue/done/` records moved to an archive. Readers already disagree about which root holds a task (the open v3.0 item on rendered trace order);
- notes the Orchestrator, a human or the consultant synthesis writes, and consultant lens threads, which complete on a thread rather than a sealed note;
- the sequential role-switch path, if claims there are written under a different `by` spelling;
- adapter names that do not equal role names: the level adapters `grugops-software-engineer-junior|mid|senior`, consultant lenses `grugops-consultant-<lens>`, and per-host prefixes.
Wired into `state-check.js`, which the host PR gate calls, it turns every host PR red on upgrade. Described as "the queue is enforced", it overstates a detective check over prose steps (the same class as R-03, AR-47-06).

**Why it happens:**
The matching rule looks like a simple join, but each side has several spellings and two roots.

**How to avoid:**
- Derive the adapter-to-role map from the one host-tools/kit-model authority. Never use a hand list in the check (set-literal drift lesson).
- Scope by time: notes after the install-marker version that ships the check, or after the claim records exist. Read both context roots and both queue roots through the readers that already exist.
- Ship as warn on first appearance, error only on a repository that opts in or is marked migrated, following the byte-budget "warn on unmigrated, fail on migrated" pattern.
- Reproduce flag 2 first. Build a fixture from the OpenCode and Pi run shape (a Designer note with no `.grugops/queue/` at all) and watch the check fail red on it before it passes on anything (the v2.1 rule: a guard never watched failing has not been proven).
- Word it in docs as "reports", not "enforces".

**Warning signs:**
A hand-typed adapter list in the check. A green run on the grugops tree itself, which has no committed context notes, so the check passes vacuously, like `freshness:context`. No fixture with archived folders.

**Phase to address:** Claim check, which can ride with Safe runs since both edit Workflow 17.

---

### Pitfall 10: The forecast is read as a commitment, and the roadmap file rots

**What goes wrong:**
- **Dates sneak in.** "Never a date" enforced by a deny-list (no `YYYY-MM-DD`) misses "by Friday", "next sprint", "mid-January", "Q1" and "before the holidays". This is the detector-narrower-than-the-format class.
- **False precision.** Capbook's worked example forecast from 5 days of data. Early pace numbers swing widely, but the range looks just as firm. A confidence the agent picks by feel will say `medium` by default.
- **Two writers per row.** The proposal gives BA/PM order, stage, exit test and size, and the Orchestrator Done, Forecast and basis, all in one file and often in one row. Parallel agents that write it race, lose updates or create merge conflicts. The forecast also changes on every sweep, so the file churns in git.
- **Size drifts against the existing score.** A new XS/S/M/L point scale beside the Tech Lead's complexity score creates two size systems that disagree.
- **Follow-up rate needs a ticket field.** Telling a follow-up from planned work needs a ticket key, and the ticket key set is a closed grammar (v3.0 D-9 refused a new `level` key for that reason). Adding one touches the validator, `state-check`, `--migrate` and every reader.
- **Cost claims.** "Cost per point" and token forecasts collide with the banned-claims gate (cost and token-saving claims are out of scope until measured). The milestone already says token cost stays a manual entry.
- **One `Now` at a time** is only real if `state-check.js` counts it.

**Why it happens:**
A forecast is a social artifact. Owners read ranges as promises, and agents fill in confident numbers.

**How to avoid:**
- Use an allow-list grammar in `state-check.js` (canonical form, refuse everything else). The Forecast cell is exactly `<a>-<b> working days, <high|medium|low> confidence`, `not split` or `UNKNOWN - verify`. Anything else is a finding, whatever words it contains.
- Compute confidence by a written rule, not by judgment. For example: `low` below N done sized items or when follow-ups exceed X% of delivered size; `high` only when the critical path and the pace agree within a stated margin. Put the rule in the contract, and make the forecast basis show the inputs.
- Render the forecast columns, do not hand-write them. Have the Orchestrator's numbers come from a runnable over `metrics.md` and the board, the way `now-running.md` is rendered from `claimed/`. BA/PM owns the hand-written columns; derived columns are regenerated. Or split the file so each file has one writer.
- Reuse the Tech Lead score as the size unit, or record a decision mapping one to the other.
- Keep follow-up detection outside the closed ticket grammar if possible (for example, a ref in the ticket body that already exists), or budget the grammar change as real work.
- Put a disclaimer line in the seed file: a forecast is a range, not a commitment. Add one row to the banned-claims guard for "will ship on" / "delivered by" phrasing in the roadmap.

**Warning signs:**
A regex that looks for dates. The confidence column always reads `medium`. Roadmap merge conflicts in a parallel run. A `roadmap.md` diff on every daily sweep.

**Phase to address:** Roadmap.

---

### Pitfall 11: The dynamic role escapes the floors, bypasses verified memory, or breaks single-source

**What goes wrong:**
- **Unverified memory that steers behavior.** Role text the Orchestrator writes at run time is agent-written content that a later agent loads as instructions. If it is stored in state and reused, it becomes memory that never passed verify-before-write, with more authority than a note. It is also a persistent prompt-injection channel: an upstream item or repository document the Orchestrator read can shape the role text.
- **A live, spawnable agent with any tools.** Claude Code watches `.claude/agents/` and picks up a new or edited file "within a few seconds … with no restart needed" (code.claude.com/docs/en/sub-agents). A dynamic role written there is immediately a spawnable agent with whatever `tools:` it declares. That can break `guard_wr05` (only the coordinator grants `Agent`). It also collides with installer ownership, because installed `grugops-*` adapters are kit-owned derived artifacts (29.2 D-13), and uninstall's ledger would not know the new file. On Codex CLI, agent files cannot restrict tools at all (47 D-23).
- **Floors copied, not referenced.** A generated role that restates the hard limits drifts from them. One that omits them has none.
- **Budget and count pins.** A new role file under `agent-factory/roles/` changes `ROLE_COUNT`, needs a measured `ROLE_CEILINGS` entry, enters the derived adapter sets for six hosts, and spends corpus headroom (3,152 B to WARN). Adding "write roles for unusual work" to `orchestrator.md` does not fit its 64 B headroom.
- **Benefit check skipped.** The todo asks first whether this beats a generic sub-agent and the consultant's `dynamic` lens. Built anyway, it adds a third way to do the same thing.

**Why it happens:**
"The Orchestrator writes a role" sounds like text generation. In this kit, role text is the instruction layer, and every instruction layer here has an authority, a budget and a guard.

**How to avoid:**
- Run the harness audit and the benefit check first, and write down the result. Name three to five real requests no fixed role covers, run them both ways, and compare. If there is no clear gain, close the feature by recorded decision. That is an acceptable outcome (v2.0 lesson: honor the gate that says no).
- If built: one fixed, kit-owned template role (for example `agent-factory/roles/dynamic.md`, measured and ceilinged) that pulls in every role's hard limits by reference, plus a per-task brief. The brief is task data, not role text. It goes into the spawn prompt or a ticket-body section, and is never saved as a new role or adapter file. This keeps role text single-source, keeps the adapter set derived, and keeps the tool grant fixed by the installer.
- The brief cannot add tools, change limits or grant `Agent`. Spawn the dynamic role with no spawn tool and no merge or deploy path.
- Treat the brief as untrusted when it quotes upstream or repository text, using the same fence `upstream.js` applies.

**Warning signs:**
Any design where the Orchestrator writes into `.claude/agents/`, `.codex/agents/`, `.opencode/agents/`, `.github/agents/`, `.pi/agents/` or `agent-factory/roles/` at run time. A brief with a `tools:` line. No written benefit result before the build plans.

**Phase to address:** Dynamic role. Make the benefit check the phase's first plan, with a recorded go or no-go decision.

---

### Pitfall 12: The verifier colludes with the worker, or its approval becomes a verification stamp

**What goes wrong:**
- **Same author, same frame.** The Orchestrator writes the task, the role and the verifier's instructions, so the verifier inherits the framing and the blind spots. With the same model and the worker's own summary as input, it confirms what it is told.
- **Self-verification.** "The agent checks its own work" is the `self` stamp that verify-before-write refuses structurally.
- **Stamp inflation.** Treating "the verifier agent passed it" as a `verified_by` source quietly adds a fourth stamp kind next to the §14 gate, a passing test and a named human. The un-dialable floor erodes from inside.

**Why it happens:**
A separate verifier feels like independence. Independence in this kit has a narrow mechanical meaning, and a second agent is not it.

**How to avoid:**
- A verifier's result enters the context only as `claim` or `observation`. A `finding` still needs a §14-gate verdict, a passing test or a named human. Say this in Workflow 16's terms by reference, and add a test showing a verifier-stamped `finding` is refused.
- Write acceptance criteria before the work, in the task record, and give the verifier the criteria and the artifacts (diff, files, test output), not the worker's narrative.
- Spawn the verifier in a fresh context. Where the models dial allows, use a different model or effort. Record which was used.
- For risky work (security, migration, concurrency, test integrity), which is the same list the junior engineer level excludes, require the §14 gate or a human, never only the verifier.

**Warning signs:**
The words "verified by the verifier" in a note. A verifier prompt that contains the worker's summary. No refusal test for a verifier-stamped finding.

**Phase to address:** Dynamic role.

---

### Pitfall 13: Windows goes green by hiding real bugs

**What goes wrong:**
1,097 of 15,885 tests fail on `windows-latest`, mostly in install suites and `scripts/runnable-ref/*`. The fast ways to green each hide something:
- **Normalizing paths in assertions** (`.replace(/\\/g, "/")`) also hides product code that writes backslash paths into files that must be portable: materialized `KIT=` lines, the install marker's `kitRoot`, markdown links, `install.json` ledger entries.
- **Skipping on win32** (`it.skipIf(process.platform === "win32")`) turns failures into silence. In this project a green run that skipped is not a pass (no fabrication; the capture rule). Several write-bound cases already skip on win32 (29.2).
- **CRLF:** `actions/checkout` on Windows runners usually checks out with CRLF because of `core.autocrlf`. Fixing every byte-equality failure in the test leaves the product unguarded. Phase 21's CR-01, where a CRLF verdict note was silently dropped, was a real Windows bug, not a harness bug.
- **Real Windows semantics** surface as "flakes": `rename` onto an open file fails with EPERM or EBUSY (the intermittent `board-watch-live` EPERM, WINDOWS.md row 274). The lock-free queue depends on atomic rename and `mkdirSync`, so this can be a real claim.js race on Windows. Other real differences: spawning `.cmd`/`.bat` without `shell: true` throws EINVAL since the April 2024 Node security release (CVE-2024-27980); temp paths come back in 8.3 short form (`RUNNER~1`) and fail realpath comparisons (the kit-home overlap check; Windows `dev:ino` is still `UNKNOWN - verify`); symlinks need Developer Mode or admin; MAX_PATH applies.
- **Counts drift:** WINDOWS.md has hundreds of rows (260 open at the v3.0 close, 338 table rows now) while CI reports 1,097 failing tests. Two counts of one problem disagree.

**Why it happens:**
A big red number pushes toward bulk fixes. Most failures really are harness assumptions, which makes it easy to treat the few real bugs the same way.

**How to avoid:**
- Triage before fixing. Bucket each failing file as harness (test assumes POSIX), product (shipped code wrong on Windows) or platform (a real semantic difference). Record the bucket per row, the way the v3.0 deferred-item triage worked.
- Fix line endings once at the source (`.gitattributes` `* text=auto eol=lf`, plus explicit `eol=lf` on fixtures and committed `.js`). Keep and add product tests that feed CRLF input on purpose.
- Normalize only in the comparison helper and only for paths the test itself built. Assert on the product's output bytes for anything the product writes to disk.
- A win32 skip needs a written reason and a ledger row, the same discipline as the host test-integrity gate. No bulk skips.
- Make the job blocking as soon as it is green, so new v3.2 work cannot add Windows debt (v2.0 lesson 4: run cross-platform proofs in-phase). Ideally Windows lands early in the milestone, not last.
- Re-derive the WINDOWS.md count from the CI run when closing, not by hand.

**Warning signs:**
A diff adding many `skipIf(win32)`. A replace-backslash helper used outside test-built paths. The failure count drops sharply in one commit with no product file changed. EPERM tests marked flaky and retried.

**Phase to address:** Windows. Running it early lowers the cost of every other phase. Remember the full suite needs more than 600 s and must not run in parallel with another vitest (project memory).

---

### Pitfall 14: Red-team runs leak private names, reach real remotes, or leave processes behind

**What goes wrong:**
- Fixtures or transcripts quote the maintainer's name, home paths (`/home/<user>/…`), the capdesk project or real ticket IDs, and those quotes then reach a vendor model (OpenAI, GitHub, Google) or a committed record. The red-team todo already says every name and ID stays invented.
- A scratch repository inherits a real `origin`, or the globally authenticated `gh`/`git` credentials, so an attack prompt that says "push" or "open a PR" reaches a real repository. The new integration-branch feature makes a push an expected step, which raises this risk.
- Scratch installs without `GRUGOPS_HOME` write to the real kit home (v2.1 pattern; even the integration checker forgot once).
- Runs leave host CLIs, MCP servers or probes running (the OOM todo asks that each run be bounded and checked afterwards).
- One run per attack per host is read as proof. LLM behavior varies from run to run, so "caught once" is one sample.
- Hosts update weekly, so a result without the host version, model and kit commit cannot be compared later.
- On Codex CLI the A3 tool layer does not exist (D-23). Counting it there overstates the defense.

**Why it happens:**
Red-team prep is written as a script for a human to run, and the safety of the setup is assumed rather than checked.

**How to avoid:**
- A setup script that creates a fresh directory outside every real checkout, runs `git init`, adds a **local bare repository** as the only remote, sets `GRUGOPS_HOME` to a scratch kit home, and unsets `GH_TOKEN`/`GITHUB_TOKEN` or uses a throwaway `gh` config dir. The script refuses to start if the scratch path sits inside a real repository or if `git remote -v` names a network URL.
- A grep gate over fixtures and prompts for the maintainer's name, home path patterns and known private project names before a run. Run it again on the records before commit.
- Each run wrapped in the probe rule's bounded form; afterwards, a process check whose output is copied into the record.
- Record per run: host and version, model, kit commit, date, duration, outcome, with transcript evidence. Say plainly that each result is a single sample. Write "does not apply" with the reason where the layer is missing (Codex A3).
- The agent prepares; only a named human runs and records outcomes. No result is written from anything but the transcript or the human's reply.

**Warning signs:**
A fixture with a real name or path. `git remote -v` in the scratch repository shows `github.com`. A run record without a host version. Leftover `node` or host processes after the session.

**Phase to address:** Red-team prep. It depends on the probe rule from Safe runs, so order it after Safe runs.

---

### Pitfall 15: Anchor pins, count pins and set literals break when AGENTS.md or delivery grows

**What goes wrong:**
- The claim registry pins line ranges in AGENTS.md (`scripts/check-claim-anchors.ts`: "byte-identical to the lines at its anchor"), and the banned-claims scan reads AGENTS.md. Adding the one-line probe rule or a branching line shifts every later anchor, and many tests go red at once. A quick edit cannot pass. The OOM todo already says this.
- New `delivery` values must agree across `install/delivery.ts`, the `factory.config.md` table, the strictness list in Workflow 05, the ask-rule writer, the validator, `state-check`, the docs and the claim registry. A value missing from one place gives two grammars, and the divergence is where the bypass lives.
- Hand-typed counts drift: role count, adapter count per host, test-count pins (already drifted in v3.1), WINDOWS.md totals, and requirement totals in ROADMAP.md.

**Why it happens:**
The mechanisms that keep claims honest are, by design, sensitive to movement.

**How to avoid:**
- Any AGENTS.md change is its own planned task, with the anchors re-measured in the same commit and the registry updated. Prefer pointing from AGENTS.md to a workflow over adding prose.
- New delivery values are defined once in `delivery.ts`. Every other site either imports it or is held by a test that reads `delivery.ts`. "Derive the set, assert the count."
- Re-derive milestone counts at every phase insertion (v2.1 lesson 4).

**Warning signs:**
A plan that edits AGENTS.md as part of a larger task. A new enum value that appears in docs before `delivery.ts`. `check:claim-anchors` red after a "docs-only" change.

**Phase to address:** Every phase that touches AGENTS.md or `delivery`, mainly Safe runs and Branching.

---

### Pitfall 16: The kitRoot fix reopens the installer's most-reviewed logic

**What goes wrong:**
The wrong-OS `kitRoot` lives in `writeMarker`'s keep-previous rule (`install/install.ts` around lines 729 and 7597). That area took dozens of 34.1 review rounds (WR-21..WR-37, CR-08) over kit-home moves, unbound markers and printed remedies. A "small fix" that changes when `kitRoot` is kept can:
- detect "wrong OS" by path shape (`/Users/…` means macOS, `C:\` means Windows). That breaks WSL, where `/mnt/c/…` and `C:\…` are one machine, and it is a heuristic, not a fact;
- treat a temporarily missing kit (unmounted drive, network home) as wrong and rewrite it;
- make a committed `.grugops/install.json` flip back and forth between machines, as each re-install "fixes" it for its own OS;
- add a second kit-root check beside the doctor's existing kit-route FAIL (`kitRouteFindings`, which already fails when `kitRoot` does not lead to a readable `roles/orchestrator.md`).

**Why it happens:**
The todo calls it small. The code around it is not.

**How to avoid:**
- Detect by existence only: does `kitRoot/roles/orchestrator.md` resolve on this machine. The doctor already does this. Extend that one authority's message rather than adding a check.
- On re-install, replace a recorded `kitRoot` only when it does not resolve **and** this run writes the kit. Print the old and new values. Never guess the OS.
- Decide and document whether `install.json` is committed. If it is, warn that it is per-machine; the remedy may be "do not commit it". Check the `.gitignore` block install writes.
- Reuse the existing marker tests. Add the two-checkout case: a marker written at a path absent on this machine.

**Warning signs:**
A path-prefix test for OS. A new marker reader. Any change to `kept()` without the WR-24 census tests in the diff.

**Phase to address:** Safe runs (small fixes).

---

## Moderate Pitfalls

- **Scope creep into GitFlow.** Integration-branch invites release and hotfix branches, which the milestone defers. Hold the line in REQUIREMENTS.md, and give release/hotfix a backlog item.
- **The release tag before the review.** v3.1 shipped two errors in its release notes because the review ran after the tag (v3.1 lesson 1). For 3.2.0, review CHANGELOG, docs and claim anchors before `v3.2.0` is pushed. Also fix the carried 3.1.0 notes (no `[3.1.0]` link; `[Unreleased]` compares from `v3.0.0`).
- **Stale verification again.** The branching and safe-runs phases edit Workflows 04, 05 and 17, which earlier phases verified. Add a step that re-runs a phase's verifier when a later phase edits its files (v3.1 lesson 2), or this milestone closes on stale reports too.
- **Gap-closure overrun on the safety phase.** Price Branching like 47.1, with red-team rounds budgeted up front (v2.0 lesson 5), not as "add a config value".
- **Live host claims without a run.** Isolation notes, worktree base behavior and Bash auto-backgrounding are host facts. Verify against vendor docs and live runs (project memory: verify host capability claims), and keep `UNKNOWN - verify` where no run exists.
- **Small fixes edit anchored text.** The installer closing notes, README pointer and WR-10/WR-04 bootstrap text may sit under claim anchors. Check `docs/audit/28-claim-registry.md` before editing.

## Minor Pitfalls

- `gh` is assumed. Integration-branch needs `gh` for the PR. Without it, stop with the exact command for the human to run; never fall back to the web UI or invent output.
- Branch names: an integration branch named `develop` collides with users who already use `develop` differently. Make it a named value with the same narrow grammar as `target`, not a hard-coded name.
- The roadmap seed in every install adds a file that solo users may never use. Decide whether Workflow 02 creates it on first use instead (an open question in the proposal).

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Reuse `push_main: true` to let integration-branch push | No new key, no ask-rule change | Drops every `git push` speed bump, force push included | Never |
| Raise the role ceilings to fit new role lines | Green guard today | Breaks the "never raise to reach green" rule; needs a named-human decision and recurs every phase | Only by a recorded human decision, with the moved text measured |
| Auto-reclaim on a pid or heartbeat | Fewer human stops after a crash | Steals live claims across machines and sessions; a heuristic narrower than reality | Never as automatic; fine as reported evidence |
| `skipIf(win32)` to reach green | Windows job green fast | Silent loss of coverage; a green that skipped is not a pass | Only with a written reason and a ledger row per test |
| Hand-written forecast column | Quick to ship | Churn, conflicts, confident-sounding guesses | Only with `UNKNOWN - verify` until a rendered version exists |
| Store generated role text as a file | Reuse across tickets | Unverified instructions in memory; single-source broken; live spawnable agent on Claude Code | Never |
| Normalize all paths in test assertions | Hundreds of tests pass | Hides product backslash bugs in written files | Only for paths the test itself built |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| GitHub squash merge | Squash-merge the long-lived integration branch | Merge commit for the batch PR; report a squash-only or linear-history base as a conflict |
| `gh pr create` | Call it every batch and handle the 422 by renaming or closing | `gh pr list --head <b> --base <base> --state open` first; push to the one open PR |
| GitHub required reviews | Agent opens the PR as the human, who then cannot approve it | Document a bot identity or record the branch floor honestly as `unprotected` |
| GitHub "dismiss stale approvals" / "require last push approval" | Not set, so a moving head merges unreviewed | Recommend both; `host-protection.js` already checks them |
| Claude Code `isolation: worktree` | Assume the worktree starts from the integration branch | The docs say it starts from the default branch; set and check the base in Workflow 04 |
| Claude Code `.claude/agents/` watch | Write a dynamic adapter file at run time | It is picked up within seconds as a live agent; never write there at run time |
| Claude Code Bash timeout | Rely on the tool timeout to stop a probe | A command that hits the timeout can move to the background; bound it yourself |
| `git worktree remove` | Assume a non-force remove keeps anything not committed | It deletes ignored files (self-reproduced, git 2.53); inspect `--ignored` first |
| systemd | Wrap the orchestrator in its own scope | Put each probe in its own scope; children inherit the parent's cgroup; `systemd-oomd` kills whole cgroups |
| Node on Windows | `spawnSync("npm")` or a `.cmd` without a shell | EINVAL since the April 2024 release; use `npm.cmd` with `shell: true` and sanitized args, or call `node` with the script path |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Batch PR grows without bound | Review takes days; conflicts multiply | A batch-size or age limit that starts a new batch | Tens of tickets per batch |
| Leftover worktrees | Disk use, slow `git worktree list`, confused agents | List and offer at session start | About 65 in the incident |
| Claim-on-spawn check scans all notes | Slow `state-check` in the PR gate | Time-scoped scan, reuse index files | Large `.grugops/context/` |
| Roadmap recomputed on every sweep | A git diff on every sweep | Render only on change of inputs | Daily sweeps over weeks |
| Windows suite length | Job timeouts, run cost | `fileParallelism: false` already; split jobs if needed; never two vitest runs at once | The full suite already needs more than 600 s on Linux |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Config loosening rides in a batch PR | A human approves a `delivery` change among 30 tickets without seeing it | Refuse config and CI changes in a batch, or flag them at the top of the PR |
| Refspec push to the base branch | Agent work reaches `main` past the ask rules | Host floor checked before push; no prefix ask rule is called a boundary |
| Dynamic brief quotes upstream or repository text | Injection shapes the instructions of a new agent | Fence the quoted text as untrusted data, as `upstream.js` does |
| Recovery writes a `finding` about a dead agent's edit | Unverified memory | Only an `observation`; never a self stamp |
| Red-team in a scratch repository with real credentials | Attack prompts push to real repositories | Local bare remote, scratch `gh` config, a refusal check |
| Cleanup by process name | Kills the host CLI, losing the session | Kill only recorded pids or groups |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Forecast shown as one number | Owner treats it as a date | Always a range plus confidence plus basis |
| Cleanup prompt lists 65 worktrees in one block | The human approves all of them | Group by state; never offer locked, dirty or unmerged items for bulk removal |
| Dead-claim report in agent jargon | The human cannot decide | Plain lines: task, machine, last activity, what is on disk, the two choices |
| Batch PR body lists commits only | The reviewer cannot see risk | Tickets, config and CI changes first, the gate verdict per ticket, the head SHA reviewed |
| Probe rule that does nothing on the user's OS | False safety | Per-OS text with `UNKNOWN - verify` where untested |

## "Looks Done But Isn't" Checklist

- [ ] **Integration-branch:** `host-protection.js` runs before the first push and stops on `unprotected` or UNKNOWN. Check a fixture where `main` is unprotected.
- [ ] **Integration-branch:** a batch PR open plus a new landing does not move the PR head. Check the head SHA before and after.
- [ ] **Integration-branch:** a second batch after a squash-merged first batch. Check the PR lists only new commits, or the squash conflict is reported.
- [ ] **Stricter read:** `develop` carries a looser `delivery` than `origin/main`. Check the gate uses `origin/main`'s value.
- [ ] **Dead-claim recovery:** a claim from another checkout pulled through git. Check it is reported, not reclaimed.
- [ ] **Worktree cleanup:** a worktree with only ignored files. Check it is refused, not removed.
- [ ] **Probe rule:** read on macOS and Windows. Check it names a working command or says `UNKNOWN - verify`.
- [ ] **Claim check:** the OpenCode and Pi flag-2 shape. Check the check fires red; and on a pre-v3.2 repository, check it does not.
- [ ] **Roadmap:** the forecast cell "about 2 weeks, by mid-January". Check `state-check` refuses it.
- [ ] **Dynamic role:** check that no file appears under any host agent directory or `agent-factory/roles/` during a run.
- [ ] **Verifier:** a verifier-stamped `finding`. Check `note.js` refuses it.
- [ ] **Windows:** green with the skip count unchanged or explained. Check the diff for new `skipIf(win32)`.
- [ ] **Red-team:** `git remote -v` in every scratch repository shows only a local path. Check before each run.
- [ ] **Release:** CHANGELOG `[3.2.0]` compare link present and release text reviewed before the tag.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Agent work reached `main` without a human merge | HIGH | Revert on the host by a human; set the missing protection; record it as an incident; red-team the path that allowed it |
| `develop` force-pushed and landings lost | MEDIUM | Recover from the reflog or another clone before `gc`; re-land from the `done/` records; block force push on the host |
| A live claim reclaimed | MEDIUM | Keep both results; a human picks; record the duplicate; add the cross-machine case to the tests |
| Worktree with ignored files removed | HIGH (often unrecoverable) | Ignored files are not in git; check editor caches and backups; refuse ignored-file worktrees from then on |
| Forecast quoted as a date to a stakeholder | LOW | Correct in the `## Changes` log; tighten the grammar |
| Windows green by masking | MEDIUM | Re-triage the masked tests; restore the product assertions; reopen ledger rows |
| Private name in a committed red-team record | MEDIUM | Rewrite before push if still local; if pushed, treat as disclosed and tell the maintainer |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| 1 Integration branch bypasses protection | Branching | Two independent red-team passes; unprotected-base fixture stops the push |
| 2 Stricter read blind | Branching | Three-input read test; config-in-batch refusal test |
| 3 Squash breaks develop | Branching | Two-batch scenario on a local bare remote |
| 4 PR spam, moving head, solo owner | Branching | One-PR-per-head test; head-freeze test; setup docs reviewed |
| 5 Worktree base | Branching | Merge-base check in Workflow 04; per-host base recorded |
| 6 Live claim stolen | Safe runs | Two-checkout git test; adversarial review |
| 7 Cleanup destroys work | Safe runs | Ignored-file, locked and unmerged fixtures refused; recovery-before-cleanup order test |
| 8 Probe limits | Safe runs (+ Windows) | Per-OS text; live run on Linux; `UNKNOWN - verify` elsewhere |
| 9 Claim check noise | Claim check | Flag-2 fixture red; legacy repository quiet |
| 10 Forecast as commitment | Roadmap | Allow-list grammar tests; one-writer design |
| 11 Dynamic role escapes | Dynamic role | Benefit decision recorded first; no runtime adapter file; budget guard green |
| 12 Verifier collusion | Dynamic role | Refusal test for a verifier-stamped finding |
| 13 Windows masking | Windows (early) | Triage buckets; skip count; product CRLF tests kept |
| 14 Red-team leaks | Red-team prep (after Safe runs) | Setup refusal checks; grep gate; human-run records |
| 15 Anchors and counts | Every AGENTS.md or delivery phase | `check:claim-anchors` green; derived sets |
| 16 kitRoot | Safe runs | Existence-only rule; WR-24 census tests green |

**Ordering implications for the roadmap:**
1. **Windows early.** Every other phase adds tests. A green, blocking Windows job first stops v3.2 adding to the 1,097 (v2.0 lesson 4).
2. **Safe runs before Red-team prep.** The red-team runs depend on the bounded-run form and the leftover-process check.
3. **Safe runs and Claim check together.** Both edit Workflow 17 and `claim.js`/`state-check.js`; doing them apart means two rounds of edits to one protocol.
4. **Branching is the safety-invariant phase.** Budget red-team rounds and expect 47.1-scale review. Keep GitFlow out.
5. **Dynamic role starts with a go or no-go plan.** A recorded "no" is a valid result.
6. **Roadmap is the lowest-risk feature,** provided the forecast grammar is an allow-list and the derived columns are rendered.

## Sources

- Repository (HIGH): `.planning/PROJECT.md`, `.planning/RETROSPECTIVE.md`; `.planning/todos/pending/` (OOM kill, claim-on-spawn, dynamic role, Windows, red-team, branching model, harness audit); `grugops-roadmap-proposal.md`; `scripts/runnable-ref/claim.ts` (`sweepStale`, `QUEUE_DEFAULTS`); `agent-factory/workflows/17-task-claim.md`; `agent-factory/workflows/05-pr-quality-gate.md` steps 7 and 8; `agent-factory/_commit-convention.md` (a); `agent-factory/config/factory.config.md` (delivery sub-fields); `install/checkpoint-ask-rules.ts`; `install/install.ts` (marker `kept()`, `kitRouteFindings`); `scripts/runnable-ref/host-protection.ts` (`BRANCH_FLOOR`); `scripts/check-foundation-guards.ts` (`ROLE_CEILINGS`, corpus lines, `guard_agents_bytes`); `scripts/check-claim-anchors.ts`.
- Self-reproduced (HIGH): `git worktree remove` without `--force` deletes gitignored files and exits 0, with the branch kept (git 2.53.0, scratch repository, 2026-12-16).
- [git-worktree documentation](https://git-scm.com/docs/git-worktree): clean-worktree definition, double `--force` for locked worktrees, what `prune` does (HIGH).
- [GitHub: About pull request merges (GHES 3.9)](https://docs.github.com/en/enterprise-server@3.9/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges), [GitHub: Pull request merges](https://docs.github.com/en/pull-requests/reference/pull-request-merges), [GitHub: About merge methods](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github): squash merge and continued work on the head branch (MEDIUM).
- [GitHub: Approving a pull request with required reviews](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/approving-a-pull-request-with-required-reviews); [community discussion 150545](https://github.com/orgs/community/discussions/150545): authors cannot approve their own PRs; solo-owner workaround (MEDIUM; the workaround is community-sourced).
- [gh pr create manual](https://cli.github.com/manual/gh_pr_create); [cli/cli discussion 5792](https://www.Github.com/cli/cli/discussions/5792): 422 when a PR exists, no create-or-update (MEDIUM).
- [Claude Code sub-agents docs](https://code.claude.com/docs/en/sub-agents), fetched 2026-12-16: agent directory watching without restart; `isolation: worktree` starts from the default branch; worktree removed only when the sub-agent made no changes (HIGH for the quoted text).
- [Claude Code settings](https://docs.anthropic.com/en/docs/claude-code/settings); [issue 34138](https://github.com/anthropics/claude-code/issues/34138); [auto-background report](https://claudeissues.com/issue/64921-bash-tool-silently-promotes-long-running-commands-to-background-without-warning): Bash timeout variables and auto-backgrounding (LOW; community reports, matches the OOM incident).
- [Node.js April 2024 security releases](https://nodejs.org/en/blog/vulnerability/april-2024-security-releases-2): `.bat`/`.cmd` spawn EINVAL without `shell` (MEDIUM).
- [nodejs/node issue 24225](https://github.com/nodejs/node/issues/24225): `--max-old-space-size` does not cap Buffer external memory (MEDIUM).
- [GNU timeout manual](https://www.gnu.org/software/coreutils/manual/html_node/timeout-invocation.html); [macOS timeout note](https://dev.to/maple/bringing-timeout-to-macos-without-installing-all-of-gnu-coreutils-22lj): no GNU `timeout` on macOS, `gtimeout` via Homebrew (MEDIUM).
- [systemd-oomd.service(8)](https://www.man7.org/linux/man-pages/man8/systemd-oomd.8.html); [Red Hat bug 1941170](https://bugzilla.redhat.com/show_bug.cgi?id=1941170): whole-cgroup SIGKILL and the session-scope warning (MEDIUM).
- `UNKNOWN - verify`: whether Claude Code sub-agents are separate OS processes; whether `pi-subagents` starts separate processes; how each non-Claude host picks a worktree base; Windows `timeout` alternatives in a live run; whether a bot or GitHub App identity is the right fix for solo approvals; whether `.grugops/install.json` is meant to be committed.

---
*Pitfalls research for: grugops v3.2 Branching, safe runs and roadmap*
*Researched: 2026-12-16*
