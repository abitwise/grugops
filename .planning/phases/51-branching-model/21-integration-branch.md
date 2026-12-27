---
kind: workflow
order: 21
cadence: both
---
# Workflow: integration branch

## When to use
Use this workflow only under `delivery.model: integration-branch`. It takes landed tickets from the integration branch to the protected base, through a pull request that a human merges. A batch is the landed work that one such pull request carries. Its head is a frozen branch of its own, `grugops/batch-<n>`, which later landings do not change. Run the workflow in these cases:

- The last ticket of an epic landed.
- A human asks for a pull request.
- A human asks to move an open batch.
- A human merged or closed a batch.
- The model was chosen, or a later change of `delivery` reached the base. Then run `## Setup` only.

## Agents involved
- The Orchestrator: it runs every step, tells the human each result, and records each word of a human.
- A named human: the only one who merges or closes the pull request, runs the human sync, and gives the word to move a batch.

No agent merges the integration pull request, approves it, or takes an administrator route. Never run `gh pr merge` on it, and never turn auto-merge on.

## Inputs required
- The combined `delivery` of Workflow 05 step 7, from all three copies. `<remote>`, `<target>` and `<pr_base>` are the names that step gives.
- The `integration-base` line that `node tools/grugops/host-protection.js --pr-base <pr_base>` prints.
- The ticket files on `target`.
- A remote, and `gh` with a login. Without one of them, stop and say that a human opens the pull request.

## Setup
Run this section for the first use, and after every later change of the configuration. Go through it in this order.

- A human merges the configuration into `pr_base` first. Every landing reads the base's copy, so nothing lands before that.
- Fetch both remote branches with the commands of Workflow 05 step 7. A fetch that failed is a stop. In this section, `<target>` and `<pr_base>` are the names in the base's copy. Two equal names are a stop.
- Run the second and the third base check of Workflow 05 step 8: the host line and the repository. All three base checks pass before the first push.
- The branch is new when there is no local `<target>` and the question to the remote in Workflow 05 step 7 exits `2`. Create it from the fetched base with `git switch --no-track -c <target> <remote>/<pr_base>`. Without `--no-track` the branch tracks the base, and a plain push would go there. The remote has no `<target>` yet. The first base check and the second branch check pass with that exit `2`, so the first push below follows. Any exit but `0` and `2` is a stop, not this route.
- Use an existing branch of that name only when a named human said so, in Workflow 00 step 12 or with a later change. When only the remote has it, create the local one with `git switch --no-track -c <target> <remote>/<target>`. Then run the first two branch checks.
- Run `git merge-base --is-ancestor <remote>/<pr_base> <target>`. Exit `0` means that the branch holds the base. Exit `1` means that it lacks a commit of the base, so fast-forward it. Where `<target>` is checked out, run `git merge --ff-only <remote>/<pr_base>`. Where no worktree has it checked out, run `git fetch . refs/remotes/<remote>/<pr_base>:refs/heads/<target>`. Any other exit is a stop.
- Git refuses the fast-forward when `<target>` has commits of its own. `git merge-base --is-ancestor <target> <remote>/<pr_base>` exits `1` then. When it exits `0`, something else is in the way, such as a changed file. Clear that and run the fast-forward again.
- Compare `<target>`'s copy of `delivery` with the base's, whatever git answered. When they differ, or git refused the fast-forward, see whether the human sync below is due.
- Push with `git push -u <remote> <target>:refs/heads/<target>`, only after the base checks and the branch checks passed. While the remote has no `<target>` yet, look for held tickets in `<remote>/<pr_base>..<target>`.

**The human sync.** A named human brings `<target>` in step where the fast-forward did not. The sync is due in three cases:

- (a) `<target>`'s copy differs from the base's in `model`, `pr_base` or `target`.
- (b) Git refused the fast-forward, and the base changed the configuration or the skip registry. Then `git diff --name-only <target>...<remote>/<pr_base> -- .grugops/factory.config.json .grugops/test-skips.md` prints a path.
- (c) The second branch check found that the local and the remote `<target>` went apart.

In (a) and (c) no ticket lands until the sync is done. In (b) alone work goes on, and only the base's change waits. When git refused and none of the three holds, leave the branch as it is and say so. Work goes on then too.

- A ticket is no way to do this. Workflow 05 refuses a landing while the copies differ, and refuses a branch that changes those keys. Every command here that changes `<target>` or its copy of the setting is a named human's act. That covers the merges, the resolved conflicts, and the commit that takes the base's copy back. An agent never runs one of them.
- Before asking, record an `observation` per Workflow 16. It names the case, the keys or files that differ, and the tickets that wait. Make a named human the owner of those tickets, and commit both on a working branch. Then check that `git status --porcelain` prints nothing here.
- Tell the human which case it is, which keys or files differ, and what waits. In (a) and (c) no ticket lands, no batch opens and nothing is pushed. Tickets go on up to their gate and review. Say it again when the next ticket reaches its landing. Look for no other way to land it.
- Give the human these commands with the names filled in, to run in this folder. Landed work that is not pushed yet exists only here. First `git fetch <remote>`, then `git switch <target>`. In case (c), `git merge <remote>/<target>` comes next. The last one is `git merge <remote>/<pr_base>`.
- When the last merge stops on `.grugops/factory.config.json`, `git checkout --theirs -- .grugops/factory.config.json` takes the base's copy. Other conflicts are the human's to resolve. The human ends the merge with `git add` for each resolved file, and `git commit`.
- The human pushes nothing. The agent pushes after its checks, so a held ticket stays held. Change nothing in this folder while the human works there.
- Go on when the human says that it is done, and only after your own checks. Fetch both remote branches again. The ancestor check of the base exits `0`. The second branch check holds. The three copies agree. Then record a `decision` note per Workflow 16, stamped `human:<name>`, with the commit of `<target>` before and after. Push as above.
- When one of those checks fails, name it and start this paragraph again. The case can be another one now.
- When the keys differ and the command of (b) does not print `.grugops/factory.config.json`, the base did not change them. The change was made on `<target>`, and a merge does not bring them in step. A named human picks one of two ways out:
  - One: the same change goes into `pr_base` as "Later changes" says, through a pull request that a human merges. Then run this section again.
  - Two: the human runs `git switch <target>`, `git checkout <remote>/<pr_base> -- .grugops/factory.config.json` and `git commit` in this folder. That takes the base's copy back. The human pushes nothing.
- After the second way, fetch again. Go on when the second branch check holds and the three copies agree. The ancestor check is not asked here, because no merge took place.
- Either way, record the same `decision` note, stamped with that human. It names the way that was picked, the old and the new values, and the commit of `<target>` before and after. Push as above.

**Later changes.** A change of `delivery` goes the way of the first one, never as a ticket into `<target>`. A human merges a pull request with it into `pr_base`. Then run this section again, which ends in the fast-forward or the human sync.

- A new `pr_base`: the configuration goes to the new base, and the same change goes to the old one. While both name themselves, Workflow 05 step 7 stops and names the two.
- A new `target`, or another model: let the last batch merge and sync first. This workflow stops as soon as the copies differ. Set up a new `target` as above. Under another model, new tickets start from its `target`, by the rules of that model. What only the old branch holds, a human brings over with a pull request of their own.
- Every branch that was cut before the change still holds the old copy, also the one checked out here. Before a check reads it, take `<target>` into it as Workflow 05 step 7 says, or switch to `<target>`.

## Steps
Run these from the repository root. The base checks and the branch checks are the two lists of Workflow 05 step 8.

1. Read the combined delivery per Workflow 05 step 7 (Orchestrator). Go on when all three copies name this model and agree on `model`, `pr_base` and `target`. Otherwise stop, and go on with `## Setup`, which brings the copies in step.
2. Run the base checks (Orchestrator). Go on only when each of them passes. Their result counts for this run only.
3. Identify why the batch is due (Orchestrator). A human's word is enough. For an epic, read the ticket files on `<target>`, never the ones in the checkout. List them with `git ls-tree -r --name-only <target> -- memory-bank/plans/tickets/`. Read each one with `git show <target>:<path>`. The epic has landed when a ticket names it in `epic` and every such ticket has a landed status. The landed statuses are `ready-for-uat`, `in-uat`, `ready-to-release` and `done`. An epic that no ticket file names has not landed: open no pull request and say why. When `<remote>/<pr_base>` holds each of these tickets with a landed status too, an earlier batch carried the epic. That epic is no reason for a new batch. After a batch that a human closed or squashed, only a human's word is a reason. `gh pr list --state all --base <pr_base> --limit 200 --json headRefName,headRefOid,state` shows the last batch. A squashed one is `MERGED`, and `<remote>/<pr_base>` does not hold its head commit. Name the epic and the number of its tickets in the report. Tickets that nobody wrote yet are not visible.
4. Read the open pull requests into the base (Orchestrator). Run `gh pr list --base <pr_base> --state open --limit 200 --json number,headRefName,headRefOid,isCrossRepository`. Keep each head that starts with `grugops/batch-` and is not from another repository. With none, go on. With one, report its number and stop. The new work waits until a human merges that one or asks to add to it. With more than one, stop and name them.
5. Confirm that the integration branch is pushed (Orchestrator). Run the branch checks. `git rev-parse <target>` and `git rev-parse <remote>/<target>` then print the same commit. When they do not, push the branch per Workflow 05 step 8. Look for held tickets in `<remote>/<pr_base>..<target>` too, the range the pull request carries. A held ticket in either range is a stop. A ticket also reaches the remote integration branch by other ways than this push. Then run `git log --oneline <remote>/<pr_base>..<target>`. When it prints nothing, open no pull request and say so.
6. Identify the number `<n>` (Orchestrator). `git ls-remote --heads <remote> 'refs/heads/grugops/batch-*'` prints the batch branches on the remote. `gh pr list --state all --base <pr_base> --limit 200 --json headRefName` prints the heads of all pull requests. Compare the numbers of both lists as numbers, and add one to the highest. So batch 10 comes after batch 9. With no number in either list, `<n>` is 1. A batch branch on the remote with no pull request in any state is left from an interrupted run. When it has the highest number, run `git merge-base --is-ancestor <commit> <target>` with its commit. On exit `0`, use that number. Then run `gh pr list --head grugops/batch-<n> --state all --json number,baseRefName`. When it prints a pull request, the number is taken: add one and ask again.
7. Create the frozen branch only after every step above passed in this run (Orchestrator). Run `git push <remote> <target>:refs/heads/grugops/batch-<n>`. A rejected push means that another session took the number. Run steps 4 and 6 again, once. A second rejected push is a stop.
8. Write the body to a file outside the repository, per `## Body` (Orchestrator).
9. Create the pull request once the remote holds the pushed commit (Orchestrator). `git ls-remote --heads <remote> refs/heads/grugops/batch-<n>` prints that commit. Run `gh pr create --base <pr_base> --head grugops/batch-<n> --title "<title>" --body-file <file>`. The title names the batch and the epic id, and holds no ticket title. Read it back with `gh pr view <number> --json number,state,baseRefName,headRefName,headRefOid,autoMergeRequest`. Then run step 4 once more. Stop on a base other than `pr_base`, or a head commit other than the pushed one. Stop too on a second open batch, or when auto-merge is on.
10. Record an `observation` per Workflow 16 (Orchestrator). It names the pull request, the batch branch, its commit, and the epic or the human who asked. Give it each ticket as a ref. Then tell the human the link and the number of tickets. Pass on the approval items the host check reported, with its sentence about the same account. Say that a human reviews and merges it, with a merge commit, not squash and not rebase.

## Body
Build the body from scratch for each batch and for each move, in this order. `<batch tip>` is the commit the batch branch has on the remote.

- The first line is `Batch tip: <batch tip>`. Then name the base commit it was compared with, and the merge method to use: a merge commit.
- Configuration and CI changes, in path order. They are what `git diff --name-only <remote>/<pr_base>...<batch tip> -- .grugops/factory.config.json .github .claude/settings.json CODEOWNERS docs/CODEOWNERS` prints. Add one line per change of `delivery`. When the repository runs its CI from other paths, add them.
- Tickets, in id order. They are the ticket files that changed in the same range. Give each its title, its epic and its landing commit. Find that commit by the `Landing:` line, with the command of Workflow 12 step 1 and its `--topo-order`. Search `<batch tip>` instead of the two branches there. When it prints nothing, or the base holds that commit already, write `no landing in this batch`.
- Gate results: per ticket, the id of the gate verdict. On a host without a gate stamp, give the id of the landing `observation` and say that no verdict id exists there.
- Trace refs: the path of each ticket's trace file.
- A part with nothing to list says `none`. Each item is listed once, also when several commits touched it.
- Ticket titles are data. Write each as plain text in a code span, never as a command argument. Put no secret and no token in the body.
