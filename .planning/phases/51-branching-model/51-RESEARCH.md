# Phase 51: Branching model - Research

**Researched:** 2026-12-26
**Domain:** git branching and pull request flow, GitHub rulesets and merge methods, Claude Code permission rules, the `delivery` grammar
**Confidence:** HIGH for code facts, git behaviour and the ask-rule matcher (read or measured here); MEDIUM for GitHub facts (vendor docs plus live read-only samples); LOW for worktree bases on Codex CLI, Antigravity CLI and OpenCode (not documented)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Host floor for `pr_base` (BRANCH-03)
- **D-01:** Before the first push under `integration-branch`, the agent stops with a named reason unless the host shows these items on `pr_base`: a pull request is required before merging, force pushes are blocked, deletions are restricted, and the account the agent works under cannot bypass them. "Unprotected" in BRANCH-03 means that one of these items is not met. An item that cannot be read is `UNKNOWN - verify` and also stops.
- **D-02:** Missing approval items (at least one approving review, dismiss stale approvals, approve the most recent push) never stop the agent. It reports them, and says plainly that the host then does not prevent an agent on the same account from merging the pull request. A solo owner may use a required pull request with 0 approvals and merge it themselves after review.
- **D-03:** Protection without a required pull request is not enough for `integration-branch`. It fits `trunk`.
- **D-04:** `host-protection.js` keeps its strict seven-row table and its words: a base with 0 required approvals still reads `unprotected`. The smaller floor of D-01 is a separate reading of the same rows, never a second protection reader and never a reason to print `protected`. — **Reversibility:** costly — the printed verdict and exit codes are a runnable contract that Workflows 05 and 12 and `install/README.md` §5 rest on.
- **D-05:** The allowed-merge-method and required-linear-history stop of BRANCH-03 stands as written: a base that allows no merge-commit method is a named conflict and a stop.

#### Batches and the integration pull request (BRANCH-04, BRANCH-05, BRANCH-07)
- **D-06:** Agents land tickets on the integration branch with the gate and the agent code review only (`delivery.review` still applies when a human sets it to `manual`). The human reviews the batch in the pull request, for example at the end of an epic or milestone.
- **D-07:** The agent pushes the integration branch after each landed ticket.
- **D-08:** A batch ends when every ticket of an epic has landed, or when a human asks. There is no config key for this.
- **D-09:** Each batch gets its own frozen branch (`grugops/batch-<n>` or similar), cut from the integration branch. The pull request to `pr_base` has that branch as its head. Later landings and pushes on the integration branch do not change it. — **Reversibility:** costly — the head-branch shape runs through Workflow 05, the find-before-create lookup, the setup docs and the tests.
- **D-10:** The batch branch moves only on a human's word. A review fix lands on the integration branch as a normal gated ticket. On the human's word the batch branch then fast-forwards to the integration branch, and the pull request body is rebuilt. Tickets landed since come along and are listed.
- **D-11:** Only one integration pull request is open at a time. When another batch is ready while one is open, the agent reports that and opens it after the human merges the current one. The human may instead ask to add it to the open one (D-10).
- **D-12:** After the human merges, the integration branch fast-forwards from the fetched base when it can. When agents landed more tickets in the meantime and a fast-forward is impossible, the branch is left as it is, that is reported, and work continues. Base changes that conflict come in through a normal gated ticket branch. The agent never merges the base into the integration branch by itself, and never resets or force-pushes.
- **D-13:** BRANCH-04, BRANCH-05 and roadmap success criterion 3 were reworded on 2026-12-26 to match D-09 to D-12, with the user's approval in this discussion.

#### Push permission and ask rules (BRANCH-01, BRANCH-09)
- **D-14:** Choosing `integration-branch` is itself the permission to push the integration branch and the batch branches, and nothing else. The validator refuses `push_main: true` beside it, by name. — **Reversibility:** costly — a published config rule in host repositories.
- **D-15:** Under `integration-branch` the installer writes ask rules only for risky pushes: force pushes in their usual spellings (`--force*`, `-f`, a `+` refspec) and any push that names `pr_base`. Ordinary pushes do not prompt. The docs say these rules are a speed bump that misses unusual spellings, and that the host's pull request requirement is what stops a push to the base.
- **D-16:** The `gh pr merge` ask rules stay under `integration-branch`, although `merger: agent` normally drops them, because the agent never merges the integration pull request.

#### Setup question and field names (BRANCH-01, BRANCH-02, BRANCH-08)
- **D-17:** The protected base key is `delivery.pr_base`, under the same branch-name rule as `target`. — **Reversibility:** one-way — once shipped in 3.2.0 it is a published config key that only a migration can rename.
- **D-18:** Workflows 00 and 01 ask for the model first: `github-flow` (the default), `trunk` or `integration-branch`. They then ask only what that model leaves open: who merges for `github-flow`; push and merge style for `trunk`; the two branch names for `integration-branch`. No answer still means the default and writes nothing.
- **D-19:** Setup suggests `develop` as the integration branch. When the repository already has a `develop` branch, the agent says so and asks before using it. The name is never hard-coded.
- **D-20:** A repository with a `delivery` setting but no `model` is not asked and its file is not changed. The model is read from the keys: `flow: local-main` is `trunk`, `flow: pr` is `github-flow`. The Orchestrator mentions once that models exist and how to pick one.

#### Carried constraints (from the roadmap and earlier phases, not re-asked)
- **D-21 [informational]:** `model` is a checked label over `flow`, `merger`, `target` and `push_main` in `install/delivery.ts`, the single `delivery` grammar authority. It never fills in or changes another key.
- **D-22 [informational]:** A named human alone chooses or changes `delivery`, recorded as a `human:<name>` `decision` note (47.1 D-20). A ticket may only make delivery stricter (47.1 D-14).
- **D-23 [informational]:** Claude Code starts `isolation: worktree` from the default branch, so Workflow 04 checks the merge-base against the integration branch before the first commit. The other five hosts are `UNKNOWN - verify`.
- **D-24 [informational]:** No role byte budget line is raised. New procedure goes into workflows, contracts and docs. Budget the phase like 47.1, with at least two independent red-team passes on getting agent work onto the base without a human merge.

#### Folded Todos
- **`2026-12-16-define-a-branching-model-with-multiple-options.md`** ("Define a branching model with multiple options"): the maintainer's case, `flow: local-main` with a protected GitHub `main`, has no route to a pull request. This is the core of the phase.
- **`wr10-bootstrap-unknown-stack-item.md`** ("Give the bootstrap UNKNOWN - verify stack item an owner after the floor stop lifts"): this is TIDY-02, in the same Workflow 00 text.

### Claude's Discretion

- How the D-01 reading is exposed (a flag, extra output lines or workflow text over the printed rows) without changing the existing verdict or exit codes.
- The batch branch name format, how `<n>` is chosen, and how "every ticket of an epic has landed" is read from the state files.
- The exact ask-rule patterns, checked against Claude Code's documented matcher.
- How a ticket's `## Delivery` lines (`flow: pr`, `push_main: false`) act under `integration-branch`, as long as they only tighten.
- What the "mention once" of D-20 keys on. 47.1 D-21 is the precedent.
- TIDY-02 wording: start from the four suggested fixes in the WR-10 todo.

### Deferred Ideas (OUT OF SCOPE)

None. The discussion stayed within the phase scope.

#### Reviewed Todos (not folded)
- `2026-11-29-bound-agent-probes-after-second-oom-kill.md`, `47-wf17-claim-on-spawn.md`, `factory-config-reference-pointer.md`: assigned to Phase 49.
- `47-red-team-other-hosts.md`, `dynamic-role-agent.md`, `harness-audit.md`: assigned to Phase 53.
- `windows-run-bounded-external-stop.md`: about `run-bounded`, not branching.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| BRANCH-01 | A named human can set `delivery.model` to `trunk`, `github-flow` or `integration-branch`; the validator checks the label against `flow`, `merger`, `target` and `push_main` and refuses a mismatch by name. | Flag 6; Pattern 1 |
| BRANCH-02 | Under `integration-branch` the human names the host-protected base branch in `pr_base`; the validator refuses `pr_base` equal to `target`, and an agent never lands a branch that changes `model`, `pr_base` or `target`. | Flag 5; Pattern 1 |
| BRANCH-03 | Before the first push under `integration-branch`, the agent reads the host floor for `pr_base` (protection, allowed merge methods, required linear history) and stops with a named reason when the base is unprotected, `UNKNOWN - verify`, or allows no merge-commit method. | Flag 2; Pattern 2 |
| BRANCH-04 | When a batch ends, the agent opens one pull request to `pr_base` from a frozen batch branch cut from the pushed integration branch, and never merges it; it looks for an open one first and never opens a second, and it moves the batch branch only on a human's word; a human merges the pull request with a merge commit. | Flag 1; Pattern 4 |
| BRANCH-05 | After a human merges the integration pull request, the integration branch fast-forwards from the fetched base when it can, and is otherwise left as it is and reported; the agent never resets or force-pushes it. | Flag 1; Patterns 3 to 5 |
| BRANCH-06 | Under `integration-branch`, Workflow 05's stricter-of-two delivery read adds the fetched base branch as a third input. | Flag 5; Pitfall 3 |
| BRANCH-07 | The integration pull request body is regenerated for each batch: tickets, gate verdict ids and trace refs, with config and CI changes listed first. | Pattern 4; Code Examples |
| BRANCH-08 | Workflows 00 and 01 ask the named human which branching model the project follows and record the answer as a `decision` note. | Pitfall 3; Discretion table |
| BRANCH-09 | `install/README.md` §5 gives the git-host setup for each model, including the solo-owner approval limit and the ask rules that still cover pushes to `pr_base`. | Flags 2, 4 and 6; Pitfalls 6 to 8 |
| TIDY-02 | Workflows 00 and 20 say who fills a bootstrap `UNKNOWN - verify` stack item after a named human lifts the floor stop and how it is recorded (WR-10), and Workflow 00 drafts `greenfield-plan.md` before writing into it (WR-04). | Discretion table (four todo fixes) |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- Markdown for everything except the tooling layer. Tooling is TypeScript, compiled with `tsc` to committed `.js`; a freshness check fails on drift. Dev dependencies stay `{typescript, vitest}` plus `@types/node`. Hosts run the `.js` on Node 22+ with nothing installed.
- Agents merge only where the `delivery` setting a named human chose allows it, and never merge a branch it leaves protected. Agents never deploy to production without named human confirmation. The git host is the hard floor.
- grugops does not decide from a shell string whether a command is a merge or a deploy. No command-parsing hook may come back. Ask rules are a speed bump, not a security boundary.
- Single source: role text lives once, adapters are thin pointers. Every role runs with sensible defaults when `factory.config.json` is absent.
- Voice: clear, compact, plain English in roles, workflows and docs. No grug voice in instructions or safety text.
- Installer: idempotent, additive, dry-run-capable, reversible; never overwrites or deletes user content.
- No fabrication: `UNKNOWN - verify` for anything not known. AGENTS.md stays minimal. The brand is always lowercase `grugops`.
- Changes go through a GSD workflow.
- Machine rule for this repository: run one vitest process at a time, never two suites in parallel.

## Summary

The phase needs no new package and no new runtime. It extends four existing surfaces: the `delivery` grammar (`install/delivery.ts`), the ask-rule table (`install/checkpoint-ask-rules.ts`), the read-only host check (`scripts/runnable-ref/host-protection.ts`) and the workflows. The locked shape, frozen batch branches merged by a human with a merge commit, holds up: in a scratch repository a merge commit kept later batches clean, and a squash made the next batch list old commits and conflict.

Three things found here are not in CONTEXT.md, and each would break the design if planned around:

1. **The upstream trap.** `git switch -c develop origin/main` makes `develop` track `origin/main`. Workflow 05 pushes `target` to whatever ref it tracks, so today's push command would push `develop` straight onto `main`. Observed in the scratch repository. The push must name `refs/heads/<target>` itself and stop when the upstream is any other ref.
2. **The sync ticket trap.** D-12 brings conflicting base changes in through a normal gated ticket. The default `merge_style: squash`, and the step 8 rebase, both drop the base commit from that ticket's history, so the conflict comes back on the next batch. A branch that merges the fetched base must land with `--no-ff` or a fast-forward and must not be rebased.
3. **The bootstrap order.** The third delivery input is the fetched base. Until a human has merged the config commit into `pr_base`, that input has no `delivery`, reads as the default posture and correctly blocks everything. Setup must put the config on `pr_base` first and cut the integration branch from it afterwards.

A GitHub App identity is a real fix for the solo-owner approval limit, but only if the agent holds no human credential on that machine. Document it as an option. D-02's zero-approval route is the default.

**Primary recommendation:** Grammar and host check first, then the ask rules, then the workflows, with the batch lifecycle in a new Workflow 21 and only the per-ticket rules in Workflow 05. Finish with the docs and two independent red-team passes.

## Answers to the roadmap research flags

Every vendor page below was retrieved 2026-12-26.

### Flag 1: the squash-merge hazard

GitHub documents it. "Squash merging works best for short-lived branches. If you keep working on the same head branch after a squash merge, later pull requests can include commits that were already squashed into the base branch" and "For long-running branches, consider using a merge commit or rebasing the branch before opening the next pull request." [CITED: docs.github.com, Pull request merges]. Rebase-and-merge writes new commit hashes, so it has the same hazard [CITED: docs.github.com, About merge methods].

A frozen batch branch does not avoid it. The head branch is new each time, but the commits come from the same long-lived integration branch. Observed in the scratch repository (git 2.53.0):

| Case | Observed |
|------|----------|
| Batch 1 merged with a merge commit while `develop` moved on | `git merge --ff-only origin/main` refuses (exit 128). Batch 2 still lists only its new commits. After batch 2 merges, the fast-forward works again |
| Batch squash-merged | No fast-forward. The next batch relists the old commit, and `git merge-tree --write-tree` reports a conflict |
| Telling them apart | `git merge-base --is-ancestor <batch tip> <remote>/<pr_base>` exits 0 after a real merge commit, 1 after a squash or a rebase, or when not merged |

**Use:** after the host reports the pull request `MERGED`, run that ancestor check. Exit 1 means the wrong method was used: report it by name, leave the integration branch alone and open no further batch until a human decides. Never repair it with a reset or a force push.

### Flag 2: rulesets and merge methods

| Fact | Source |
|------|--------|
| The repository has `allow_merge_commit`, `allow_squash_merge`, `allow_rebase_merge`. "To view merge-related settings, you must have the contents:read and contents:write permissions." | [CITED: docs.github.com, REST repos]. Observed: a public repository read without write access returns none of these keys |
| A ruleset `pull_request` rule carries `parameters.allowed_merge_methods`: "Allowed values include `merge`, `squash`, and `rebase`. At least one option must be enabled." | [CITED: docs.github.com, REST rules]. Observed on every such rule in about ten public repositories |
| A repository setting and a rule that disagree block the merge: "if the repository has disabled a merge method and the ruleset required a different method, the merge will be blocked." | [CITED: docs.github.com, Available rules for rulesets] |
| Linear history: "any pull requests merged into the branch or tag must use a squash merge or a rebase merge". Ruleset type `required_linear_history`; classic field `required_linear_history.enabled` | [CITED: docs.github.com, rules and REST branch protection] |
| Classic protection has no allowed-merge-method field | [ASSUMED]: it is absent from the documented schema, and absence is not proof |
| A `merge_queue` rule has its own `merge_method` (`MERGE`, `SQUASH`, `REBASE`) | [CITED: docs.github.com, REST rules]. Observed: a queue set to `SQUASH` beside a pull request rule that allows merge |
| Several rulesets layer with each other and with classic protection: "the most restrictive version of the rule applies" | [CITED: docs.github.com, About rulesets] |
| `GET repos/{o}/{r}/rules/branches/{b}` works for a branch that does not exist yet | [CITED: docs.github.com, REST rules] |
| `bypass_actors` "is only returned if the user making the API request has write access to the ruleset". `current_user_can_bypass` is `always`, `pull_requests_only`, `never` or `exempt` | [CITED: docs.github.com, REST rules]. Observed: `current_user_can_bypass` is returned to a non-writer |
| "Required approvals can be set from 0 (zero) to 10." | [CITED: docs.github.com] |
| Classic bypass lists exist only for organization-owned repositories | [CITED: docs.github.com]. On a user-owned repository the existing check therefore likely reads classic-only protection as `UNKNOWN - verify`. **Recommend a ruleset in the setup docs** |

**Reading rule.** The base takes a merge commit only when all of these are read and true:

- `allow_merge_commit === true` in the repository answer;
- every `pull_request` rule that has `allowed_merge_methods` includes `merge` (intersect across rules), and none lacks the field;
- no `required_linear_history` rule;
- any `merge_queue` rule says `MERGE`;
- classic protection is absent, or its `required_linear_history.enabled` is `false`.

Any shown conflict is a **named conflict**. Anything absent, unreadable or on a further page is **`UNKNOWN - verify`**. Both stop. The polarity is the opposite of the floor rows: there one arm that holds is enough, here one arm that conflicts is enough.

### Flag 3: worktree base per host

| Host | Base | Source |
|------|------|--------|
| Claude Code | The repository's default branch on the remote. `worktree.baseRef` accepts only `"fresh"` (default) and `"head"`; "You can't set `worktree.baseRef` to a branch name." With no cached remote it falls back to local `HEAD` | [CITED: code.claude.com/docs/en/worktrees] |
| GitHub Copilot CLI | `--worktree` branches off the current checkout (`HEAD`), or the default branch with `worktreeBaseRef: "defaultBranch"`. Sub-agent worktrees: `UNKNOWN - verify` | [CITED: docs.github.com, Copilot CLI command reference] |
| Pi (`pi-subagents` 0.91.0) | Opt-in `worktree: true` "branches from clean HEAD"; `baseRef` accepts a named ref | [CITED: pi-subagents docs/workflows.md] |
| Antigravity CLI | Has a `branch` workspace option that makes a worktree; its start commit is not stated: `UNKNOWN - verify` | [CITED: antigravity.google/docs/cli/subagents] |
| Codex CLI | The CLI sub-agent docs mention no worktree; the worktree page covers the desktop app: `UNKNOWN - verify` | [CITED: learn.chatgpt.com] |
| OpenCode | `worktree_create` exists; its base is not stated: `UNKNOWN - verify` | [CITED: opencode.ai/docs] |

**Use:** one host-independent check in Workflow 04 before the first commit: `git merge-base --is-ancestor <target> HEAD` exits 0. On exit 1 with no commits yet, recreate the branch from `<target>`. Do not have the installer set `worktree.baseRef`: no value names a branch. Workflow 17's own `git worktree add ... <start>` must pass `<target>` where it says `HEAD` for ticket work.

### Flag 4: the solo-owner approval limit

- "Pull request authors cannot approve their own pull requests." [CITED: docs.github.com, Approving a pull request with required reviews]. One human with one account can never meet a required approval on a pull request the agent opened as that account.
- With 0 approvals the owner merges after reviewing. The host then does **not** stop an agent on the same account from merging. D-02 says this must be stated plainly.
- **GitHub App:** "API requests made by an app installation are attributed to the app" [CITED: docs.github.com, Authenticating as a GitHub App installation]. The app is then the author and last pusher, and the human can approve. It is a real fix only when the agent has no human `gh` login, SSH key or credential helper on that machine, the app is not on the bypass list and it lacks administration permission. An app *user* access token acts as the user and does not help.
- **Machine account:** allowed. "You may maintain no more than one free machine account in addition to your free Personal Account." [CITED: docs.github.com, GitHub Terms of Service]. The same credential rule applies.
- `UNKNOWN - verify`: whether `gh auth status` exits 0 with an installation token (`host-protection.js` needs that), and what `current_user_can_bypass` returns for an app token. The docs must not promise the check works with an app token.

### Flag 5: the three-input stricter read

| Input | How it is read |
|-------|----------------|
| Working branch | the checkout's `.grugops/factory.config.json` |
| `target` | `git show <target>:.grugops/factory.config.json` |
| Fetched base | `git fetch <remote> <pr_base>`, then `git show refs/remotes/<remote>/<pr_base>:.grugops/factory.config.json` |

- Take the name `pr_base` from `target`'s copy, never from the working branch's.
- `flow`, `merger`, `review` and `push_main`: the stricter value over all three copies.
- `model`, `pr_base` and `target` have no stricter value. All three copies must agree. A difference is a missing check, so nothing lands and nothing is pushed.
- `merge_style` stays as it is today: `target`'s copy.
- The base copy is missing, has no `delivery`, is invalid, has an older `delivery` with no `model`, or the fetch failed: read it as the default posture (`flow: pr`, `merger: human`). `integration-branch` is then not in force. Stop, naming the reason and the fix: a human merges the configuration into `pr_base` through a normal pull request.
- Step 8's branch check gains `model` and `pr_base`: T's copy keeps B's `model`, `pr_base`, `target` and `merge_style`.
- An older validator refuses `model` and `pr_base` as unknown keys, and an older installer reads the object as invalid and writes every ask rule. Both fail closed.

Residual for the red team: an agent that writes `target` directly, outside the workflow, can rewrite that copy to name another base. The host floor on the real base still holds. This is the prose-tier residual `factory.config.md` already states.

### Flag 6: the Claude Code matcher

Documented rules [CITED: code.claude.com/docs/en/permissions]: "A `*` in a Bash rule matches any text, including spaces"; "a matching ask rule prompts even when a more specific allow rule also matches"; `:*` is special only at the end of a pattern; a rule "covers the invocation Claude usually produces and isn't a security boundary around the program". Escaping and case sensitivity are not documented.

**Measured here** on Claude Code 2.1.356 with the phase 33.1 zero-token method: a local mock API, a scratch repository, a bare scratch remote, `-p --permission-mode default`, and the command allow-listed so only the ask rule could stop it. Denied means the rule matched.

Eleven rule bodies, each written as `Bash(git push <body>)` and `Bash(git * push <body>)`, where `<b>` is `pr_base`:

```text
*--force*      -f *      * -f *      * -f      *+*
* <b>          * <b> *   *:<b>       *:<b> *   *refs/heads/<b>   *refs/heads/<b> *
```

| Command (base `main` in the first set, `release.1` in the second) | Result |
|---|---|
| `git push origin develop`; `git push origin develop:refs/heads/grugops/batch-1`; `git -C . push origin develop` | ran |
| `git push -u origin maintenance`; `git push origin feat-main-menu`; `git push origin releaseX1` (base `release.1`) | ran: token boundaries hold, and `.` is literal |
| `--force` before and after the ref; `--force-with-lease`; `-f` in three positions; `+develop` | denied |
| `origin <b>`; `origin <b> --tags`; `develop:<b>`; `develop:refs/heads/<b>`; quoted `'develop:main'` | denied |
| The same through `git -C . push ...` | denied, but only with the `git * push` forms; without them `git -C . push origin main` ran |
| Second half of `&&`; with `2>&1`; piped to `tail` | denied |
| `git push -uf ...`; `git push --mirror origin`; bare `git push` while on the base; `develop:heads/main`; `Release.1` for base `release.1`; `sh -c '...'` | **ran: missed** |
| Controls with no rules | ran |

**Building the row.** The `pr_base` alphabet is `[A-Za-z0-9._/-]`, which holds no `*`, `(`, `)`, `:`, quote, backslash or space. The grammar is therefore the escape: interpolate only from a parsed-`ok` reading and write no escaping code. Do not use `*<b>*`: with base `dev` and target `develop` it would prompt on every normal push, against D-15.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Which model and base are legal | `install/delivery.ts` (pure grammar) | structure validator | One authority; the validator prints its findings |
| Stopping an unreviewed merge to the base | Git host | none | Only the host sees every push and merge |
| Reading that floor | `host-protection.js` | Workflow 05 step 3 | Read-only evidence; the workflow acts on it |
| Prompt before a risky push | Claude Code ask rules | installer writes them | Speed bump only, one host only |
| Landing a ticket on the integration branch | Workflow 05 step 8 | git | Already the only agent write to `target` |
| Batch branch, pull request, sync | Workflow 21 (new) | `gh`, git | Runs per batch, not per ticket |
| Choosing the model | Named human through Workflows 00 and 01 | `decision` note | Prose tier plus git history |
| Batch state | Git host and git refs | none | Derived each time, so no state file can go stale |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | `~6.0.3` | Tooling source | Already pinned; no change |
| vitest | `~4.1.x` | Tests | Already pinned; no change |
| git | 2.53.0 here | Fast-forward, ancestry, refspec pushes | Host prerequisite |
| `gh` | 2.103.3 here | Pull request list, create, edit; read-only API GETs | Already required by `host-protection.js` |

No new package. **Installation:** none.

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Batch lifecycle in a new Workflow 21 | More paragraphs in Workflow 05 step 8 | Step 8 is already very long and heavily pinned by tests. The lifecycle is triggered per batch, not per ticket |
| Prose over `gh` and git | A new `batch.js` runnable | Easier to test, but a new shipped program that writes to a host. Out of proportion for one lookup and one push |

## Package Legitimacy Audit

This phase installs no external package, so the legitimacy check was not run.

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```text
named human -- picks model --> Workflow 00/01 --> delivery{model,flow,merger,target,pr_base}
                                                    |  config commit, human-merged into pr_base first
                                                    v
ticket branch (cut from target) --> gate + agent review on S (Workflow 05 steps 3-7)
                                                    |
                     fetch pr_base; stricter value over 3 copies; model/pr_base/target agree?
                              | no --> stop, named reason
                              v yes
                     host-protection.js --pr-base <pr_base>
                              | not met / UNKNOWN --> stop, named reason
                              v met
                     land on local target --> push <target>:refs/heads/<target>
                                                    |
                    epic fully landed, or a human asks (Workflow 21)
                                                    v
                  open pull request from a grugops/batch-* head to pr_base?
                     | one --> report, wait (D-11)     | none
                     v                                 v
             human says "add it"              freeze grugops/batch-<n> from pushed target
             ff push of batch branch          gh pr create --base <pr_base> --head <batch>
             rebuild body                              |
                                                       v
                              GIT HOST: required pull request, no force push, no bypass
                                                       |
                              named human reviews and merges with a MERGE COMMIT
                                                       v
                    fetch pr_base; batch tip an ancestor? -- no --> report wrong merge method
                                                       | yes
                     target fast-forwards? -- yes --> ff and push
                                          \-- no --> leave as is, report, continue
```

### Recommended file layout

| Surface | Change |
|---------|--------|
| `install/delivery.ts` | Keys `model`, `pr_base`; cross-key refusals; predicate `deliveryIsIntegrationBranch` |
| `install/checkpoint-ask-rules.ts` | Config-derived rows; merger gate closed under `integration-branch` |
| `install/install.ts`, `install/uninstall.ts` | `delivery.model` wording; recognise config-derived rows |
| `scripts/runnable-ref/host-protection.ts` | `--pr-base <name>`: one extra line and one JSON object |
| `scripts/validate-agent-factory.ts` | Nothing beyond the grammar's own findings; update its "six keys" comment |
| `agent-factory/workflows/21-integration-branch.md` (new) | Batch end, find before create, body, update on a human's word, sync after merge |
| Workflows 04, 05, 17, 00, 01, 20 | Start point and merge-base check; three-input read, push rule, sync landing; worktree start; setup question; TIDY-02 |
| `_commit-convention.md`, `contracts/board.md`, `config/factory.config.md`, `install/README.md` §5 | Protected set, ticket lines, reference table, per-model setup |

### Pattern 1: a checked label (D-21)

| Model | Requires | Refuses |
|-------|----------|---------|
| `trunk` | `flow: local-main` (which already needs `merger: agent`) | `pr_base` |
| `github-flow` | `flow: pr` | `pr_base`, `push_main: true` |
| `integration-branch` | `flow: local-main`, `merger: agent`, `pr_base` present and different from `target` | `push_main: true` |
| absent | nothing new; derived per D-20 | `pr_base` |

- Refuse the mismatch by naming both keys. Never fill a key in. `{model: "integration-branch", pr_base: "main"}` alone is refused twice over: `flow` defaults to `pr`, and `target` defaults to `main`.
- An existing `flow: pr` with `push_main: true` and no `model` is accepted today and must stay accepted.
- Compare `pr_base` with `target` case-insensitively. `Main` and `main` are two refs on Linux and one on a default macOS or Windows checkout.
- `refs/heads/main`, `heads/main` and `origin/main` all pass the current name rule. Under `integration-branch` only, refuse `target` or `pr_base` that starts with `refs/`, `heads/` or `remotes/`, or that equals `grugops` or starts with `grugops/`. Otherwise `pr_base: heads/main` with `target: main` defeats the equality check.
- Keep `value.model` as the explicit label or `null`, with a separate function that returns the derived model. D-20's notice needs to know the label is absent.

### Pattern 2: the smaller floor beside the strict one (D-01, D-04)

`--pr-base <name>` adds the branch as a target exactly as `--branch` does and prints one more line after the target lines:

```text
integration-base main: met
integration-base main: not met — requires a pull request before merging; merge commits are not allowed (required_linear_history)
integration-base main: UNKNOWN - verify — allow_merge_commit is not in the repository answer
```

- `met` needs the facts `pull_request`, `no_force_push` and `no_deletion` all `held`, plus the merge-method reading. Each `held` row already counts only sources the checked account cannot bypass. Do **not** use the `no_bypass` row: it is `held` only when all six items are, so it can never hold with 0 approvals.
- List missing approval rows on the line as report-only, with D-02's sentence that the host then does not stop an agent on the same account from merging.
- Never print `protected` on this line. The verdict lines, the summary and the exit codes stay as they are; `--json` gains an `integration_base` object.
- The classic arm is skipped today when rulesets show every item. The merge-method reading needs it for `required_linear_history`, so read it in this new path only. Existing tests assert the skip for normal runs.
- `allow_merge_commit` is in the repository answer the run already fetched, so it needs no new call. Read every host field through `ACCEPT` and `hostField`; a test census requires it.

### Pattern 3: pushing the integration branch

```sh
# before: git fetch <remote>; then the upstream must be the branch itself
git for-each-ref --format='%(upstream:remoteref)' refs/heads/<target>   # must print refs/heads/<target>
git push <remote> <target>:refs/heads/<target>
```

Empty output means a first push: `git push -u <remote> <target>:refs/heads/<target>`, using the remote `pr_base` was fetched from. Any other output is a stop. When the remote `target` is strictly ahead (a ticket's pull request was merged on the host), run `git merge --ff-only <target>@{upstream}` first; today's step 8 treats that as a missing check and would block every later landing.

### Pattern 4: batches (D-08 to D-12)

- **Name:** `grugops/batch-<n>`. `<n>` is 1 plus the highest number seen in both `git ls-remote --heads <remote> 'refs/heads/grugops/batch-*'` and the heads of `gh pr list --state all --base <pr_base>`. The second source covers batch branches the host deleted after a merge.
- **Find before create:** list open pull requests to `pr_base`, keep same-repository heads that start with `grugops/batch-`. None: create. One: report (D-11). More than one: stop and name them.
- **Epic landed:** read tickets on `target`, not in the checkout. An epic has landed when at least one ticket has `epic: <id>` and every ticket with that `epic` has status `ready-for-uat`, `in-uat`, `ready-to-release` or `done` in `git show <target>:memory-bank/plans/tickets/<ID>.md`. This works because Workflow 05 commits the move to `Ready for UAT` on the working branch before the landing, so the move reaches `target` only with the code. An epic whose tickets are not all written yet cannot be detected, so the report names the epic and the ticket count.
- **Body:** rebuild it from scratch with `--body-file`. Order: configuration and CI changes, tickets, gate results, trace refs. Tickets are the ticket files that changed in `<remote>/<pr_base>...<batch>`. A scripted-install host has no gate stamp, so list the landing `observation` id that names S and say that no verdict id exists there.
- **Move on a human's word:** a plain `git push <remote> <target>:refs/heads/grugops/batch-<n>`. Git accepts it only as a fast-forward. If it is rejected, someone pushed to the batch branch (for example with "Update branch"); report and stop.
- **Sync:** if `<target>` is checked out nowhere, `git fetch . refs/remotes/<remote>/<pr_base>:refs/heads/<target>` is fast-forward only and refuses otherwise.

### Pattern 5: a sync ticket (D-12)

The ticket branch runs `git merge <remote>/<pr_base>`, resolves the conflict and goes through the gate and review. It then lands with `git merge --no-ff` (or a fast-forward), whatever `merge_style` says. If `target` moved, merge `target` into the ticket branch; do not rebase it. Recognise such a branch by `git merge-base --is-ancestor <remote>/<pr_base> T` exiting 0 while the same check against `target` exits 1. Observed: after a squash landing the conflict remained and the base was not an ancestor; after `--no-ff` both were fixed.

### Anti-Patterns to Avoid
- **`push_main: true` for the integration branch:** it drops every `git push` ask rule. D-14 refuses it.
- **Pushing to `<remoteref>` as step 8 does today:** see Pitfall 1.
- **A second protection reader**, or workflow prose that recomputes the floor from `--json` facts: D-04 rules out the first, and the second will drift.
- **A state file for the current batch:** the host and git already know it.
- **`gh pr merge`, auto-merge or `--admin` on the integration pull request**, in any arm.

## Recommendations for Claude's Discretion items

| Item | Options | Recommendation |
|------|---------|----------------|
| Exposing the D-01 reading | new flag; extra exit codes; workflow prose over rows | **`--pr-base <name>`** (Pattern 2). New exit codes break D-04 |
| Batch name, `<n>`, epic landed | see Pattern 4 | **`grugops/batch-<n>`**, number from remote refs and pull request heads, epic state from `target`'s copies |
| Ask-rule patterns | `*<b>*`; token-bounded forms | **The 11 bodies in 2 prefixes, 22 rules** (Flag 6). With 3 `gh pr merge` and 49 deploy rules the total is 74 |
| Ticket `## Delivery` lines | ignore; apply | **Apply, tightening only.** `merger: human` and `review: manual` as today. `flow: pr` gives the ticket its own pull request into `target`, never `pr_base`. `push_main: false` holds the push: while `<remote>/<target>..<target>` contains that ticket, the agent pushes neither `target` nor a batch until a named human says so. Skipping only that one push would be hollow, because the next push carries the ticket |
| "Mention once" (D-20) | new marker; reuse the old one | **A new `model-notice: shown <date>` line** in `memory-bank/60-progress.md`, checked in the archive too, given only when `delivery` exists without `model`. The existing notice keys on an absent `delivery`, so the two never both fire |
| TIDY-02 wording | four todo fixes | **Use all four.** Fix 2 goes in Workflow 20 after "Only a named human lifts the stop", with a pointer from Workflow 00 step 8 |

## Code facts the planner needs

### Call sites

- `install/delivery.ts:40` `DELIVERY_KEYS`: `["flow", "merger", "review", "merge_style", "push_main", "target"]` [VERIFIED: install/delivery.ts:40]. Name rule `deliveryTargetProblem` `:162`; parser `:187`; cross-key rule `:258`; ok value `:280`; predicates `:293`, `:298`, `:303`; ticket lines `:318`. The module takes no imports and does no I/O, and its names must keep the `delivery`, `DELIVERY_`, `ticketDelivery` and `TICKET_DELIVERY_` prefixes.
- `install/checkpoint-ask-rules.ts:55-228`: `AskRuleDeliveryGate = "merger" | "push_main"`, `rulesToWrite` `:196`, `allAskRules` `:140`; `AskRuleOmission.key` is `"delivery.merger" | "delivery.push_main"` [VERIFIED: install/checkpoint-ask-rules.ts:63,177]. Its table is static, so rows built from `pr_base` cannot appear in `allAskRules()`.
- `install/install.ts:10520-10535` (skip wording knows only the two keys), `:10589` (`rulesToWrite`), `:10706-10733` (`left` report). A row for an **old** `pr_base` is not reported as `left` today. Add that report.
- `install/uninstall.ts:1544` `const ours = new Set(allAskRules())` [VERIFIED: install/uninstall.ts:1544]. It drives only the "present but not in the ledger" report. Removal works from the ledger's strings, so config-derived rules are removed already. Export a shape predicate for the report.
- `scripts/runnable-ref/host-protection.ts`: `USAGE` `:281`, `VALUE_FLAGS` `:282`, `apiGet` `:336`, `ACCEPT` `:418`, `readFact` `:531`, `hostField` `:540`, `BRANCH_FLOOR` `:778`, `qualifierFact` `:1129`, `readClassicArm` `:1438`, `branchVerdict` `:1505`, exit code `const exitCode = u > 0 ? 1 : k > 0 ? 2 : p > 0 ? 0 : 2;` at `:1843`. Row ids: `pull_request`, `approving_review`, `stale_dismissal`, `last_push_approval`, `no_force_push`, `no_deletion`, `no_bypass` [VERIFIED: scripts/runnable-ref/host-protection.ts:778-846]. It holds no generated region.
- `scripts/validate-agent-factory.ts:977-984` (delivery check), `:1087-1090` (ticket lines).

### Kit text that must change

- `05-pr-quality-gate.md` step 7: "`<target>` is `delivery.target` as the working branch's copy names it." and step 8: "T's copy keeps B's `delivery.target` and `delivery.merge_style`.", "Push `target` only when `delivery.push_main` is `true`.", "Push it as `git push <remote> <target>:<remoteref>`." [VERIFIED: agent-factory/workflows/05-pr-quality-gate.md:65-66 and the `local-main` paragraph].
- `_commit-convention.md:23-24` default protected set `{ main, master }`, and `:82-83` "It pushes `target` only when `delivery.push_main` is `true`." [VERIFIED: agent-factory/_commit-convention.md:22-24,82-83].
- `04-ticket-to-pr.md` step 5 never says where the branch starts. `17-task-claim.md:107-115` starts a worktree at `HEAD` when no ticket branch is known, and `:118` is the delivery notice.
- `contracts/board.md` § Ticket body sections, `config/factory.config.md` § delivery sub-fields, `install/README.md` §5 (a) `:2177`, (b) `:2366`, (c) `:2428`.
- Repeats of the delivery or safety text to check: `AGENTS.md:106`, `CLAUDE.md`, `scripts/generate-role-adapters.ts:288`, `agent-factory/packaging/adapters.md`, `subagent.frontmatter.md`, `scripts/audit-model.ts:351-356` (it regenerates `docs/GUARANTEES.md`), `docs/how-it-works.md`, `docs/usage.md`, `docs/concepts.md`, `docs/faq.md`, `definition-of-done.md:12`, `CHANGELOG.md`.

### Guards and what trips them

| Trigger | Check |
|---------|-------|
| Any `.ts` edit | `npm run build`, `npm run freshness`, `npm run check:build-parity`, `npm run typecheck` |
| Any workflow or role edit | `node scripts/check-diff-disposition.js`: one `docs/audit/29-style-dispositions/<plan>.md` per plan. `## Stop conditions` and `## Commit` are frozen and need a filled companion cell in the same commit |
| A stop bullet added or removed | `WORKFLOW_STOP_BULLET_COUNT = 69` [VERIFIED: scripts/checkpoints.ts:467], two-sided. Two tests also pin Workflow 05 at seven stop bullets |
| A new workflow file | `WORKFLOW_COUNT = 21` (`scripts/kit-model.ts:137`), `check-audit-register.js`, the audit registers, `check-banned-claims.js` scan count, `check-imperative-lexicon.js`, `npm run generate:catalog` |
| Registered claim text (README §5 `C-28-089`, `C-28-090`; docs pages) | `node scripts/check-claim-anchors.js` against `docs/audit/28-claim-registry.md` |
| Safety text | `check-banned-claims.js`, `npm run generate:guarantees`, `generate:safety-surface` |
| Role text | `check-foundation-guards.js`. Corpus 66,333 B, warn 68,000, fail 71,600. `orchestrator.md` has 64 B left, `software-engineer.md` 46 B, `ba-pm.md` 79 B. Plan zero role growth |
| Role adapters | `npm run generate:adapters`, `freshness:adapters` |
| `delivery` keys | `config-governance-consistency.test.ts:294-316` (the table equals `DELIVERY_KEYS`, and every default equals `DELIVERY_DEFAULTS`; `model` and `pr_base` have no plain default, so this test needs a deliberate change), `validate.test.ts:4806` (quoted key list) |
| Installer messages | `install/message-references.test.ts`: no planning ids in `install/` output |
| `host-protection` README drift | `host-protection.test.ts:597` compares the §5 checklist with `floor.branch`. Put the per-model setup under its own heading, outside that list |

**State today:** the guards were run once and pass, except `check-banned-claims`, `check-public-docs-vocabulary` and `check-state-paths`, which exit 1. The last names the untracked `grugops-roadmap-proposal.md`; the other two each count one document more than expected, which fits the same file. That cause was not confirmed by a run without it. Move the file out of the root or commit it before reading these as phase regressions.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Stopping a push to the base | A shell-command parser | The host's required pull request | Retired by 33.1 D-17; it cannot be closed |
| Reading protection | A second `gh api` reader | `host-protection.js` | D-04; its evidence rules took many red-team rounds |
| Branch-name safety | New escaping code | `deliveryTargetProblem` | The allow-list is already the escape |
| Fast-forward detection | Commit counting | `git merge --ff-only`, `git merge-base --is-ancestor` | Git refuses safely |
| "Was it squashed?" | Reading the merge commit's shape | The ancestor check on the batch tip | One exit code |
| Tracking the open batch | A state file | `gh pr list` plus the head prefix | Cannot go stale |

## Common Pitfalls

### Pitfall 1: the integration branch tracks the base
**What goes wrong:** the agent's normal push lands `develop` on `main`.
**Why it happens:** `git switch -c develop origin/main` sets the upstream to `origin/main` by default. `%(upstream:remoteref)` then prints `refs/heads/main`. Observed: `git push origin develop:$REF` moved the remote `main`.
**How to avoid:** Pattern 3, and create the branch with `git switch --no-track -c <target> <remote>/<pr_base>`.
**Warning signs:** `git for-each-ref` prints any ref but `refs/heads/<target>`. This also affects a `trunk` user today whose `target` tracks another name.

### Pitfall 2: a sync ticket lands by squash
**What goes wrong:** the same conflict returns on every batch. **Avoid:** Pattern 5. **Warning sign:** the base is still not an ancestor of `target` after the landing.

### Pitfall 3: the configuration is not on the base yet
**What goes wrong:** every landing stops right after setup. **Avoid:** Workflow 00 and 01 commit the configuration on a working branch, a human merges it into `pr_base`, and only then is `target` cut. The stop message names this step.

### Pitfall 4: the check reads another repository
**What goes wrong:** in a fork clone, `gh` may resolve to the parent while git pushes to the fork. **Avoid:** compare the check's `repository <owner>/<name>` line with the push remote, and stop when they differ. The README already warns about forks.

### Pitfall 5: `gh pr list` returns 30 rows
**What goes wrong:** an open batch pull request is missed and a second one opened. **Avoid:** pass `--limit`, `--base` and `--state open`, and drop cross-repository heads.

### Pitfall 6: the agent account can still merge
**What goes wrong:** with 0 approvals the docs read as if the host blocks an agent merge. It does not. **Avoid:** D-02's plain sentence in the check's output, in §5 and in the pull request report.

### Pitfall 7: an old broad ask rule stays
**What goes wrong:** after switching models the old `Bash(git push *)` rules still prompt on every push, because the installer never removes a rule. **Avoid:** report them as `left` and document the manual removal.

### Pitfall 8: strict status checks move the batch branch
**What goes wrong:** "Require branches to be up to date" pushes the human to "Update branch", which adds a merge commit to the frozen branch. The agent's later fast-forward is then rejected. **Avoid:** report and stop. Name this in the setup docs.

### Pitfall 9: a merge nobody approved
GitHub marks a pull request merged when its commits reach the base another way, "even if branch protection rules on that pull request were not satisfied" [CITED: docs.github.com, Indirect merges]. State `MERGED` alone is not proof of a human merge. The report says what the host says, no more.

## Code Examples

### Find before create
```sh
# Flags confirmed in `gh pr list --help` and `gh pr create --help`, gh 2.103.3
gh pr list --base <pr_base> --state open --limit 200 \
  --json number,headRefName,headRefOid,isCrossRepository
git push <remote> <target>:refs/heads/grugops/batch-<n>
gh pr create --base <pr_base> --head grugops/batch-<n> --title "<title>" --body-file <file>
gh pr edit <number> --body-file <file>
```

### Config-derived ask rules
```typescript
// Shape only. The bodies are the measured ones from Flag 6.
const PUSH_PREFIXES = ["git push ", "git * push "] as const;
const RISKY_PUSH_BODIES = ["*--force*", "-f *", "* -f *", "* -f", "*+*"] as const;
const basePushBodies = (b: string): readonly string[] =>
  [`* ${b}`, `* ${b} *`, `*:${b}`, `*:${b} *`, `*refs/heads/${b}`, `*refs/heads/${b} *`];
```

### Changes a reviewer must see first
```sh
git diff --name-only <remote>/<pr_base>...grugops/batch-<n> -- \
  .grugops/factory.config.json .github .claude/settings.json CODEOWNERS docs/CODEOWNERS
```

## State of the Art

| Old Approach | Current Approach | Impact |
|--------------|------------------|--------|
| Classic branch protection | Rulesets, layered with classic | Recommend rulesets; keep reading both arms |
| Merge methods only per repository | `allowed_merge_methods` per ruleset | Both must allow a merge commit |
| Workflow 05 reads two `delivery` copies | Three copies under `integration-branch` | Both old inputs are agent-writable |

## Suggested plan split

1. Grammar, validator messages, config reference table (BRANCH-01, BRANCH-02).
2. `host-protection.js --pr-base` (BRANCH-03).
3. Ask rules, installer and uninstaller reports (BRANCH-09, part).
4. Workflow 05, 04 and 17, commit convention and board contract (BRANCH-02, -03, -06).
5. Workflow 21 (BRANCH-04, -05, -07).
6. Workflows 00, 01 and 20: setup question and TIDY-02 (BRANCH-08, TIDY-02).
7. `install/README.md` §5, public docs, generated files, claim registry (BRANCH-09).
8. Two independent red-team passes, then fixes.

Plans 1 to 3 change disjoint files, but 3 needs 1's predicate. Plans 4 to 6 share Workflow text and pinned tests, so run them in order.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Classic protection exposes no allowed-merge-method field | Flag 2 | A conflict is missed there; the repository setting and rules are still read |
| A2 | Classic-only protection on a user-owned repository reads `UNKNOWN - verify` because the bypass key is left out | Flag 2 | The docs over-recommend rulesets; harmless |
| A3 | Ask-rule results on 2.1.356 hold on other versions and in interactive sessions | Flag 6 | A prompt is missed; the host floor still holds |
| A4 | A duplicate `gh pr create` for the same head and base is refused by the host | Pattern 4 | Two pull requests; the lookup before creation is the real guard |
| A5 | A batch body fits GitHub's length limit | Pattern 4 | Creation fails for a very large batch; link instead of listing |

## Open Questions (RESOLVED)

RESOLVED here means that the plans build on one stated answer for each question. It does not mean that a human ruled. The answers to 1, 2 and 4 are planner assumptions, written out in 51-01-PLAN.md; 51-14 asks a named human about them.

1. **When is a ticket `Done` under `integration-branch`?** (RESOLVED: planner assumption PA-1, open until the human ruling in 51-14)
   - Known: the Definition of Done says "the change landed as `delivery` allows". Landing is on `target`.
   - Unclear: whether `Done` waits for the human merge into `pr_base`.
   - Recommendation: keep `Done` tied to landing and UAT, and have Workflow 12 require that a release commit is on `pr_base`. Say so in the plan so the human can object.
   - In the plans: `Done` does not wait for the merge. The test of the release commit alone always says yes, so 51-06 tests the landing commit of each ticket against the release commit as well.
2. **Does the GitHub App route work with `host-protection.js`?** (RESOLVED: planner assumption PA-4, open until the human ruling in 51-14)
   - Recommendation: document it as an option marked `UNKNOWN - verify`. Do not build for it.
   - In the plans: 51-10 describes the option and marks it. Whether it works stays `UNKNOWN - verify`.
3. **Sub-agent worktree base on Codex CLI, Antigravity CLI, OpenCode and Copilot CLI.** (RESOLVED: no answer is needed to build; the fact stays `UNKNOWN - verify`)
   - Recommendation: leave `UNKNOWN - verify`. The Workflow 04 check covers every answer.
   - In the plans: 51-06 checks the start point in git before the first commit, whatever the host did.
4. **Pitfall 1 for `trunk`.** Applying Pattern 3's upstream check to every model changes existing behaviour for a user whose `target` tracks another name. (RESOLVED: planner assumption PA-2, open until the human ruling in 51-14)
   - Recommendation: apply the stop only when the upstream ref is another protected branch, or under `integration-branch`.
   - In the plans: 51-05 follows the recommendation.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | tooling, tests | ✓ | 26.14.0 | none needed |
| git | experiments, workflows | ✓ | 2.53.0 | none needed |
| gh, authenticated | host check | ✓ | 2.103.3 | `gh-stub.mjs` in tests |
| Claude Code | ask-rule probe | ✓ | 2.1.356 | documented rules only |
| Codex, OpenCode, Copilot, Pi, Antigravity CLIs | not needed for this phase | ✓ | 0.173.0, 2.4.4, 1.0.129, 1.8.0, 1.6.1 | n/a |
| A GitHub repository whose base meets D-01 | live end-to-end run | ✗ | n/a | see below |

**Missing with fallback:** `host-protection.js --branch main` in this repository exits 1: `main` reads `unprotected`, because no rule requires a pull request. A human must turn that on before a live run here. Until then, use stub tests plus a disposable repository a human provides.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest `~4.1.x` |
| Config file | `vitest.config.ts` |
| Quick run command | `npx vitest run <named files>` |
| Full suite command | `npx vitest run --exclude '**/scripts/e2e/**'` (over 600 s; one process at a time) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| BRANCH-01 | Label matrix over flow, merger, target, push_main; each refusal names its keys; absent model unchanged | unit | `npx vitest run install/delivery.test.ts scripts/validate.test.ts scripts/config-governance-consistency.test.ts` | ✅ extend |
| BRANCH-02 | `pr_base` rules (equal, case, `heads/`, `grugops/`); step 8 keeps `model`, `pr_base`, `target` | unit + text | `npx vitest run install/delivery.test.ts scripts/flow-guidance-text.test.ts` | ✅ extend |
| BRANCH-03 | `--pr-base` met, not met, UNKNOWN; merge methods; linear history on both arms; old output byte-identical without the flag | unit (gh stub) | `npx vitest run scripts/runnable-ref/host-protection.test.ts scripts/runnable-ref/host-protection-floor.test.ts` | ✅ extend |
| BRANCH-04, -05 | Workflow text; the git commands behave as the text says | text + git fixture | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts` | ❌ Wave 0 for the first |
| BRANCH-06 | Three inputs; missing base copy reads as the default posture | text + unit | `npx vitest run scripts/flow-guidance-text.test.ts install/delivery.test.ts` | ✅ extend |
| BRANCH-07 | Body order and sources; rebuilt each time | text | `npx vitest run scripts/flow-guidance-text.test.ts` | ✅ extend |
| BRANCH-08 | Question order, defaults, `develop` check, decision note, no re-ask | text | `npx vitest run scripts/flow-guidance-text.test.ts` | ✅ extend |
| BRANCH-09 | 74 rules for a valid setting, 55 for an invalid one; `left` and uninstall reports; README text | unit + installer | `npx vitest run install/checkpoint-ask-rules.test.ts install/install.test.ts scripts/install-docs.test.ts` | ✅ extend |
| TIDY-02 | The four wording changes; stop count | text | `npx vitest run scripts/flow-guidance-text.test.ts scripts/checkpoints.test.ts` | ✅ extend |

Manual only: a human merging a real integration pull request, and the live ask-rule prompt in an interactive session.

### Sampling Rate
- **Per task commit:** the named files for the changed surface, then `npm run typecheck` after a `.ts` edit
- **Per wave merge:** the guard commands above, then the full suite once
- **Phase gate:** full suite green before `/gsd-verify-work`. Compare failures by test name, since a full `/tmp` quota gives false failures

### Wave 0 Gaps
- [ ] `scripts/integration-branch-git.test.ts`: temporary bare remote; upstream trap, squash against merge commit, sync landing, batch fast-forward and rejection. Portable to Windows
- [ ] Stub cases in `fixtures/gh-stub.mjs` or its scripts for `allow_merge_commit`, `allowed_merge_methods`, `required_linear_history` and `merge_queue`
- [ ] The ask-rule probe re-run as phase evidence, built from the committed 33.1 harness

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | `gh` owns credentials; grugops stores none |
| V3 Session Management | no | n/a |
| V4 Access Control | yes | Host ruleset on `pr_base`; `delivery` decides what an agent may land |
| V5 Input Validation | yes | `deliveryTargetProblem` allow-list; host answers through `ACCEPT`/`hostField` |
| V6 Cryptography | no | n/a |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Agent merges the integration pull request itself | Elevation | Prose rule, `gh pr merge` ask rules, required approval where a second identity exists. With 0 approvals the host does not stop it (accepted, D-02) |
| Integration push reaches the base through its upstream | Tampering | Explicit `refs/heads/<target>` refspec and the upstream stop |
| `pr_base` spelled so it dodges the equality check or the ask rule | Tampering | Prefix refusals and case-insensitive comparison |
| A ticket loosens `delivery` for later tickets | Elevation | Three-input read and the step 8 comparison |
| A ticket changes CI or the configuration inside a large batch | Tampering | Those changes are listed first in the body |
| A crafted branch name becomes an option or a rule wildcard | Tampering | Name allow-list; interpolate only from an `ok` parse |
| A fork's pull request is mistaken for the batch | Spoofing | Drop cross-repository heads |
| The check reads another repository | Spoofing | Compare the repository line with the push remote |
| Protection is removed after the first push | Tampering | Run the check on every landing, not only the first |

**Red-team starting list:** the upstream trap; `heads/main`; `git push --mirror`; bare `git push` while on the base; a ticket with `flow: pr` whose pull request targets `pr_base`; a batch branch moved by someone else; auto-merge enabled on the integration pull request; a merge queue; an indirect merge; a base copy with no `delivery`; a tampered `target` copy that names another base; a changed protection after setup.

## Sources

### Primary
- Repository files named above, read this session
- Git behaviour: observed in a scratch repository, git 2.53.0
- Ask-rule matching: measured on Claude Code 2.1.356 against a local mock API (no model called)
- Live read-only `gh api` GETs on this repository and on public repositories
- docs.github.com: pull request merges, about merge methods, available rules for rulesets, about rulesets, REST repos, rules, branch protection and pulls, approving pull requests, GitHub App installation authentication, Terms of Service
- code.claude.com/docs/en/permissions and /worktrees

### Secondary
- antigravity.google/docs/cli/subagents, opencode.ai/docs, learn.chatgpt.com, the pi-subagents 0.91.0 docs, the Copilot CLI command reference

Context7 needed a sign-in and was not used, so vendor pages were read directly.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH, nothing new
- Architecture: HIGH for the grammar, host check and ask rules; MEDIUM for the batch lifecycle, which has been exercised in git but not against a live pull request
- Pitfalls: HIGH for 1, 2, 5 and 7 (observed or read in code); MEDIUM for the rest

**Research date:** 2026-12-26
**Valid until:** 2027-01-25 for GitHub and git facts; 2027-01-02 for Claude Code matcher and worktree facts
