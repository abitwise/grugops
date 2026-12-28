---
phase: 51-branching-model
reviewed: 2026-12-28T01:45:00Z
depth: standard
files_reviewed: 63
files_reviewed_list:
  - CHANGELOG.md
  - agent-factory/_commit-convention.md
  - agent-factory/config/factory.config.md
  - agent-factory/contracts/board.md
  - agent-factory/workflows/00-bootstrap-greenfield.md
  - agent-factory/workflows/04-ticket-to-pr.md
  - agent-factory/workflows/05-pr-quality-gate.md
  - agent-factory/workflows/09-daily-sweep.md
  - agent-factory/workflows/12-release.md
  - agent-factory/workflows/17-task-claim.md
  - agent-factory/workflows/20-upstream-sources.md
  - agent-factory/workflows/21-integration-branch.md
  - docs/GUARANTEES.md
  - docs/audit/28-claim-registry.md
  - docs/audit/28-disposition-register.md
  - docs/audit/28-safety-surface-exclusions.md
  - docs/audit/29-style-dispositions/51-04.md
  - docs/audit/29-style-dispositions/51-05.md
  - docs/audit/29-style-dispositions/51-06.md
  - docs/audit/29-style-dispositions/51-08.md
  - docs/audit/29-style-dispositions/51-09.md
  - docs/audit/29-style-dispositions/51-13.md
  - docs/audit/29-style-dispositions/51-14.md
  - docs/audit/29-style-dispositions/51-15.md
  - docs/audit/29-style-dispositions/51-16.md
  - docs/audit/29-style-dispositions/51-17.md
  - docs/audit/29-style-dispositions/51-18.md
  - docs/audit/29-style-dispositions/51-19.md
  - docs/audit/29-style-dispositions/51-20.md
  - docs/reference/README.md
  - docs/reference/agents/orchestrator.md
  - hooks/hook-entry.ts
  - install/README.md
  - install/agents-record.test.ts
  - install/checkpoint-ask-rules.ts
  - install/checkpoint-ask-rules.test.ts
  - install/delivery.ts
  - install/delivery.test.ts
  - install/install.ts
  - install/install.test.ts
  - install/installer-dry-run.test.ts
  - install/mode-census.test.ts
  - install/uninstall.ts
  - scripts/audit-model.ts
  - scripts/audit-model.test.ts
  - scripts/audit-prepass.test.ts
  - scripts/check-banned-claims.ts
  - scripts/check-foundation-guards.test.ts
  - scripts/check-imperative-lexicon.ts
  - scripts/check-imperative-lexicon.test.ts
  - scripts/checkpoints.ts
  - scripts/config-governance-consistency.test.ts
  - scripts/flow-guidance-text.test.ts
  - scripts/install-docs.test.ts
  - scripts/integration-branch-git.test.ts
  - scripts/kit-model.ts
  - scripts/kit-model.test.ts
  - scripts/runnable-ref/host-protection.ts
  - scripts/runnable-ref/host-protection.test.ts
  - scripts/runnable-ref/host-protection-floor.test.ts
  - scripts/trace-instructions.test.ts
  - scripts/validate-agent-factory.ts
  - scripts/validate.test.ts
findings:
  critical: 1
  warning: 5
  info: 1
  total: 7
  necessity: 0
status: issues_found
---

# Phase 51: Code Review Report

**Reviewed:** 2026-12-28T01:45:00Z
**Depth:** standard
**Files Reviewed:** 63
**Status:** issues_found

## Summary

I found one blocker, five warnings and one info item. No path was found that lets an agent merge into `pr_base`, push `pr_base` or merge an integration pull request against the text. The blocker is outside the new model: a repository with no `delivery` key and no local `main` can no longer start a ticket. The warnings are states in which the new model does the wrong thing, stops without naming a way on, or contradicts itself.

How the files were read:

- **In full:** workflows 00, 04, 09, 12, 17, 20 and 21, `_commit-convention.md`, `factory.config.md`, `install/delivery.ts`, `install/checkpoint-ask-rules.ts`. Workflow 05 in full from line 24, and its opening for the most part.
- **By the phase diff with context:** `host-protection.ts` (the unchanged part, some 1700 lines, was not read again), `install/README.md`, `board.md`, `install.ts`, `uninstall.ts`, the other changed `.ts` sources, the CHANGELOG, the changed `docs/` files, and the smaller test files.
- **Only lightly:** `integration-branch-git.test.ts` (helpers, case titles, a few cases), `flow-guidance-text.test.ts` (most of the added case titles), `install-docs.test.ts` and `delivery.test.ts` (case titles and assertion lines), and the 13 `docs/audit/29-style-dispositions/51-*.md` records (opening paragraphs only, the rows were not checked).

What was run: small git experiments in throwaway local repositories (git 2.53.0), and calls of the pure function `parseDeliveryConfig`. No test suite, no installer and no network were used. WR-04 and WR-05 rest on reading the text and were not run.

The findings were compared with 51-14-RULINGS.md, the limits in 51-21-CLOSING.md, deferred-items.md and the red-team records. None repeats an accepted or deferred item. WR-04 is a new consequence next to the accepted R-51-36. No finding questions one of the open planner assumptions PA-7 to PA-17.

The necessity rubric was read. No necessity finding.

## Narrative Findings (AI reviewer)

## Critical Issues

### CR-01: A repository without the setting and without a local `main` can no longer start a ticket

**File:** `agent-factory/workflows/04-ticket-to-pr.md:33`
**Also:** `agent-factory/workflows/17-task-claim.md:110-111`

**Failure:** A repository has the default branch `master` and no `delivery` key. `target` then reads as its default, `main`.

1. Workflow 04 step 5 now checks the start of every ticket branch, under every model. The check fails because `refs/heads/main` does not exist, and the ticket stops before its first commit.
2. Workflow 17 starts the worktree of a ticket with no known branch, and of the `<id>-branch` task, from `<target>`. That fails too, and its rule is "start no agent, and ask a named human at once".

Before this phase, step 5 had no such check and Workflow 17 started the `<id>-branch` task from `HEAD`. The ticket was built, and a name that does not fit came up only at the landing. Now no ticket starts. The stop names `main` as missing, but no text says that the fix is to write `delivery.target`.

**Evidence:**

- Workflow 04: "Run `git merge-base --is-ancestor refs/heads/<target> HEAD` on it." and "On any other exit of the check, stop and name `<target>`: the branch does not exist here."
- `factory.config.md:367` promises the opposite: "With no `delivery` key, work lands as before".
- Workflow 00 step 12 suggests another `target` only after answer 1. It also says "No answer means the default, so write nothing", which leads straight into this state. 51-09-SUMMARY.md (deviation 3) saw the case for that one answer only.
- Experiment, in a repository made with `git init -b master`:

```
$ git merge-base --is-ancestor refs/heads/main HEAD
fatal: Not a valid object name refs/heads/main        (exit 128)
$ git worktree add -b n .claude/worktrees/n main
fatal: invalid reference: main                        (exit 128)
```

- I found no test that runs the start check in a repository without `main`.

**Why a blocker:** it stops all ticket work for a zero-config user who never chose the new model. The stop is loud and loses no data, so a human may rate it lower.

**Fix:** when no copy writes `delivery.target` and `refs/heads/main` does not exist, take the repository's default branch by the rule Workflow 00 step 12 already uses, in Workflow 05 step 7, so that every reader gets the same name. The smaller fix is a stop that names the way out:

```
On any other exit of the check, stop and name `<target>`: the branch does not exist here.
When `delivery.target` is not written, say that `main` is only the default, and ask a named human
to set `delivery.target` to the branch work lands on.
```

Add a git case on a `master` repository without a `delivery` key.

## Warnings

### WR-01: A ticket that brings the base in is squashed when the base moves before it lands

**File:** `agent-factory/workflows/05-pr-quality-gate.md:80`
**Also:** `agent-factory/workflows/21-integration-branch.md:140`

**Failure:** Workflow 21 sends a base conflict to a ticket whose branch merges the base. Workflow 05 keeps that merge only when the branch holds the newest commit of the base:

> A branch brings base changes when `git merge-base --is-ancestor refs/remotes/<remote>/<pr_base> T` exits `0` and the same check against `target` exits `1`.

1. Ticket T-2 merges the base at commit H1 and resolves the conflict.
2. A human merges H2 into the base while T-2 is in the gate.
3. Workflow 05 step 7 fetches the base. The first check now exits `1`, because T-2 does not hold H2.
4. T-2 no longer counts as a branch with base changes, so the default `merge_style`, `squash`, lands it.
5. The link to H1 is gone, and the same conflict comes back at the next merge with the base.

The text warns of exactly this result: "A squash or a rebase drops the link to the base, and the same conflict returns with every batch."

**Evidence:** experiment, with the exits of the two checks:

```
before H2: 0 1   -> base changes, history kept
after  H2: 1 1   -> not a base-changes branch, squash allowed
squash T-2, then merge the base again:
CONFLICT (content): Merge conflict in shared.txt
```

The case at `scripts/integration-branch-git.test.ts:779` moves the base only after the landing, so it does not see this.

**Fix:** ask whether the branch holds any commit of the base that `target` lacks, not whether it holds the newest one:

```
M=$(git merge-base refs/remotes/<remote>/<pr_base> T)
git merge-base --is-ancestor "$M" refs/heads/<target>     # exit 1: the branch brings base changes
```

On the pull request route, use `refs/remotes/<remote>/<target>` in the second command. In the same experiment this gave `1` for T-2 before and after H2, and `0` for a plain ticket both times. Add a test in which the base moves between the ticket's merge and its landing.

### WR-02: The last ticket of an epic that lands through its own pull request does not make the batch due

**File:** `agent-factory/workflows/21-integration-branch.md:91`
**Also:** `agent-factory/workflows/09-daily-sweep.md:31`

**Failure:** Step 3 decides whether an epic has landed from the ticket files on the local branch, `refs/heads/<target>`. The branch check that takes a merge on the host into the local branch runs only in step 5 (line 93).

1. T-1 and T-2 are the tickets of an epic, and T-2 has `flow: pr`.
2. A human merges the pull request of T-2 on the host. The local integration branch is behind now.
3. Workflow 21 starts. Steps 1 and 2 fetch the remote copies and run the base checks, but do not move the local branch.
4. Step 3 reads T-2 from the old local branch and finds `in-development`. The epic has not landed, so no batch opens.

The daily sweep runs the same lookup and gives the same wrong answer. No later step looks again, so the epic waits until another ticket lands or a human asks.

**Evidence:** step 3 says "List them with `git ls-tree -r --name-only refs/heads/<target> -- memory-bank/plans/tickets/`". Experiment, after the host merge and the fetches of step 1:

```
step 3 as written:            T-1 ready-for-uat, T-2 in-development
after the first two branch checks:  T-1 ready-for-uat, T-2 ready-for-uat
```

**Fix:** run the first two branch checks between steps 2 and 3, and keep them in step 5. The sweep only reports, so let it read `refs/remotes/<remote>/<target>` after a fetch, beside the local branch.

### WR-03: A new clone under the model stops at its first ticket, and no text leads on

**File:** `agent-factory/workflows/04-ticket-to-pr.md:33`
**Also:** `agent-factory/workflows/21-integration-branch.md:36`, `agent-factory/workflows/12-release.md:27`, `install/README.md:2484`

**Failure:** `git clone` makes a local branch only for the default branch. In a second clone of a repository that already uses the model there is no local `develop`.

1. The start check of Workflow 04 exits 128. The agent stops and says "the branch does not exist here", although the remote has it.
2. The one command that helps, `git switch --no-track -c <target> refs/remotes/<remote>/<target>`, stands only in `## Setup` of Workflow 21. Its "When to use" names a chosen model or a changed setting, not a new clone. It also allows an existing branch "only when a named human said so".
3. The paragraph "The clone" in the install guide asks for a full clone and a `git fetch`. Neither creates the local branch.
4. The release check of Workflow 12 names `refs/heads/<target>` in its search. In such a clone the search fails, so every ticket is left out of the scope.

**Evidence:** experiment, in a fresh full clone:

```
$ git merge-base --is-ancestor refs/heads/develop HEAD
exit 128
$ git log -1 ... refs/heads/develop refs/remotes/origin/develop -- ...
fatal: bad revision 'refs/heads/develop'              (exit 128)
```

**Fix:** let the stop of Workflow 04 tell the two cases apart. When `refs/remotes/<remote>/<target>` exists after a fetch, create the local branch with the command above and go on. It makes no commit and changes nothing on the host. Point to it from Workflow 12 and from "The clone" in the guide.

### WR-04: The setup leaves the changed ask rules out of the configuration pull request, and they block the first landing

**File:** `agent-factory/workflows/00-bootstrap-greenfield.md:51`
**Also:** `agent-factory/workflows/00-bootstrap-greenfield.md:38`, `agent-factory/workflows/21-integration-branch.md:80`, `install/README.md:2462`

**Failure:** Step 12 tells the human to run the installer again after each write of the setting. On Claude Code that run adds ask rules for the new model to `.claude/settings.json`. The next paragraph names what goes into the pull request, and that file is not in it.

1. The configuration is merged and the integration branch is cut. `.claude/settings.json` is still changed and not committed in the human's checkout.
2. The first ticket worked on in that checkout reaches Workflow 05 step 8, which wants `git status --porcelain` to print nothing (line 72).
3. The ticket cannot commit the file either. Under the model, line 78 makes a change of `.claude/settings.json` a missing check, unless the base already has the same version. It does not.
4. The way out is a second pull request that a human merges into the base, by "Later changes" of Workflow 21. Neither stop is announced at setup.

A ticket in its own worktree starts from the committed file. It is not blocked, but the new rules are missing there.

**Evidence:** "After each write, tell the human to re-run the installer, so the Claude Code ask rules follow the setting." (line 38) and "Commit the whole configuration file and its note there." (line 51). "The order" in the install guide does not name the ask rules either. This was read in the text and not run.

**Relation to R-51-36:** the human accepted that the new rules are missing until the installer runs again. This finding is about the state after the installer did run.

**Fix:** in "Then the configuration", have the human run the installer on that working branch before the commit, and commit `.claude/settings.json` together with the configuration and its note when it changed. Say the same in "Later changes" and in "The order".

### WR-05: Two texts disagree on whether merging a held ticket's own pull request ends its hold

**File:** `agent-factory/contracts/board.md:181-186`
**Also:** `agent-factory/workflows/05-pr-quality-gate.md:78`, `agent-factory/workflows/05-pr-quality-gate.md:80`, `agent-factory/workflows/21-integration-branch.md:93`

**Failure:** A ticket has `flow: pr` and `push_main: false`, and a named human merges its pull request into the integration branch.

- The board contract says the hold is over. The ticket "waits until a named human merges its pull request or releases the hold", and a hold counts "While the integration branch holds that landing and the remote one does not". Workflow 05 line 80 says the same: "until a named human merges it or releases the hold".
- Workflow 21 step 5 says it is not. It looks for held tickets in `refs/remotes/<remote>/<pr_base>..<push-tip>` too, and "A held ticket in either range is a stop". Workflow 05 line 78 says of the human's releasing word that "No other word stands in for it".

So the batch stops on a ticket that the board contract calls released, or an agent that follows the contract opens the batch past a stop. The human can end it by releasing the ticket, but nothing says beforehand that a second word is needed. This was read in the text and not run.

**Question for a human:** does merging the ticket's own pull request also release that ticket for the batch into the protected base?

**Fix:** write the one answer in all three files. If yes, let the agent record the merge as the word, in a `decision` note stamped `human:<name>` that names the ticket. If no, let the board contract and Workflow 05 line 80 say that the merge ends the hold for the integration branch only, and that the batch still waits for a word.

## Info

### IN-01: The setting accepts a `target` and a `pr_base` that git cannot hold together

**File:** `install/delivery.ts:410`

**Failure:** Git cannot have the branches `main` and `main/next` at the same time. The check compares the two names only for equality, so this pair passes. A human merges the setting into the base, and only then the setup fails when it creates the integration branch.

**Evidence:** `parseDeliveryConfig` returns `ok` for `target: "main/next"` with `pr_base: "main"`, and for `target: "develop"` with `pr_base: "develop/x"`. Experiment:

```
$ git switch --no-track -c main/next refs/remotes/origin/main
fatal: cannot lock ref 'refs/heads/main/next': 'refs/heads/main' exists   (exit 128)
```

**Fix:** beside the equality check, refuse the pair when one name in lower case starts with the other one plus `/`. Name both keys in the finding, add the rule to the `pr_base` row of `factory.config.md`, and add a test for both directions.

---

_Reviewed: 2026-12-28T01:45:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
