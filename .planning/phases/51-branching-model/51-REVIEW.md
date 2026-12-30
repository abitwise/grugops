---
phase: 51-branching-model
reviewed: 2026-12-30T15:55:00Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - CHANGELOG.md
  - agent-factory/_commit-convention.md
  - agent-factory/workflows/00-bootstrap-greenfield.md
  - agent-factory/workflows/01-bootstrap-brownfield.md
  - agent-factory/workflows/05-pr-quality-gate.md
  - agent-factory/workflows/21-integration-branch.md
  - docs/audit/29-style-dispositions/51-30.md
  - docs/audit/29-style-dispositions/51-31.md
  - install/README.md
  - scripts/flow-guidance-text.test.ts
  - scripts/install-docs.test.ts
  - scripts/integration-branch-git.test.ts
findings:
  critical: 0
  warning: 3
  info: 2
  total: 5
  necessity: 0
status: issues_found
---

# Phase 51: Code Review Report, fourth gap round

**Reviewed:** 2026-12-30T15:55:00Z
**Depth:** standard
**Files Reviewed:** 12
**Status:** issues_found

## Summary

**Scope: the fourth gap round only**, plans 51-30 to 51-32, `24d279f7..HEAD` without `.planning`. The review of the third gap round is the version of this file at commit `24d279f7`. The ids go on from there: CR-01, WR-01 to WR-13 and IN-01 to IN-03 always mean the findings of the earlier reviews.

Each fix holds in the state that its finding described. I found no blocker and three new warnings. IN-02 and IN-03 are carried over as open (D-29, D-30). I found no new path on which an agent merges into `pr_base` or pushes it.

- **WR-14:** the question whether git tracks the installer's record also says yes to a file that is only staged. The text then lets the setup commit it.
- **WR-15:** the changed text leaves the folder without a branch while the pull request waits, and the commit guard lets a commit through there.
- **WR-16:** in one state, "as in case (d)" puts a fetch before the merge of work that only this clone holds.

Known limits are not repeated as findings: T-51-175, W-4 to W-6, the rest of W-2, and PA-7 to PA-26. Nobody has ruled on them.

How the files were read:

- **In full, or the whole steps concerned:** Workflow 00, `## Setup` and `## After the merge` of Workflow 21, the paragraphs of Workflow 05 step 7, section (a) of the commit convention, the diffs of Workflow 01, the changelog and the guide, and the diff of `scripts/integration-branch-git.test.ts`.
- **Partly:** Workflow 05 steps 6 and 8 with long lines cut, the added and removed lines of `flow-guidance-text.test.ts`, the start of those of `install-docs.test.ts`, and the tables of the two disposition records with long cells cut. Of Workflows 04 and 12 only the lines that name `<target>`, `<pr_base>` or the guard.

What was run: git experiments in scratch repositories with local bare remotes (git of this machine, no network), below `/var/tmp/grugops-w51/rev4`. No test and no installer ran.

The necessity rubric was read. No necessity finding.

## Verdict on the fixes of this round

| Item | Verdict | Reason |
|---|---|---|
| G-51-04 with WR-11 | Closed | Tried with the record on the base and without it, and with and without own commits of `develop`. The person's file keeps its text through the setup and the first landing, and `develop` no longer tracks it. A deleted `develop` works too, except with `fetch.prune` (WR-16). |
| W-3 | Closed for a record that is not staged | Empty host, answer 3, `git add -A` after the new paragraph: no commit on the host holds the file. When the person staged the file before, the old harm is back (WR-14). |
| WR-09 | Closed | In a clone that stands on the host's default `develop`, `git symbolic-ref` prints that branch, so it is in the protected set. A clone without that copy adds nothing. A folder without a branch passes the guard (WR-15). |
| WR-10 | Closed for files that are not staged | First branches `master`, `main` and `trunk`: the setup's commit shares its history with the host's `main` and removes no line. A silent remote exits `128`, an empty one `0` with no output. With staged files the switch stays refused (WR-14). |
| WR-12 | Closed for a record that is not staged | Under `trunk`, an untracked record is ignored and the first ticket lands. A tracked one, unchanged, keeps its text through the landing. A changed one stops the landing and keeps its text. |
| WR-13 | Closed | The lookup prints the odd name, the rule refuses it, and no command holds it. The sentence stands before the fetch. |

**The test helpers.** `settle`, `keepOut`, `upToTheSync`, `humanTakesItOut`, `begin` and `protectedSet` follow the text step by step. Two places are easier than the text or than the ordinary state:

- No case starts with a staged file, so `settle` never meets the state of WR-14.
- The case on a deleted `develop` goes straight to `git worktree add`. The text it follows says "as in case (d)", and that list starts with `git fetch <remote>` (WR-16).

## Narrative Findings (AI reviewer)

## Warnings

### WR-14: A record that is only staged reads as tracked, and the setup commits it

**File:** `agent-factory/workflows/00-bootstrap-greenfield.md:43`
**Also:** `agent-factory/workflows/00-bootstrap-greenfield.md:41`, `agent-factory/workflows/00-bootstrap-greenfield.md:57`

**Failure:** The paragraph asks `git ls-files .grugops/install.json`. That command reads the index, so it also prints a file that somebody added and no commit holds. The state is ordinary: a person runs the installer, then `git add .` or `git add -A`, and starts the agent.

1. The question prints the name. The text says to leave the file tracked, and it skips the ignore line.
2. The next commit takes in everything that is staged, also when the agent adds its own files by name. In a repository without a commit, the human's own `git commit --allow-empty` does it already.
3. The paths of the machine are in the history. After answer 3 on an empty host, the human pushes that commit as the base. This is the harm of W-3.
4. After another answer, the setup's branch tracks the file and `main` does not. The switch to `main` at the first landing deletes the person's file.

The paragraph also says "Never commit it", so the text gives two answers, and the check gives the wrong one.

Staged files break two neighbours as well:

- **"A folder without a commit":** git refuses the switch and names the files. The text says to move them out. Git then refuses again with the same words, because the index still holds them. The text names no way on.
- **"Then the configuration":** when the installer changed the record after it was staged, `git rm --cached` exits `1` and asks for `-f`.

**Evidence:** experiments `e1.sh` and `e4.sh`:

```
git init; git add -A
git ls-files .grugops/install.json                 -> .grugops/install.json
git switch -c main; git commit --allow-empty ...   -> the commit holds .grugops/install.json

clone with commits, git add ., setup's commit of another file by name
git ls-tree --name-only HEAD -- <record>, before   -> nothing
the same after the commit                          -> .grugops/install.json
git switch main                                    -> exit 0, the file is gone

empty host, answer 3: log of the record on the host -> chore: setup
folder without a commit, files staged, then moved aside: the second switch -> exit 1, same refusal
```

**Fix:** ask the commit, not only the index. Add this before "When git tracks the file":

```
A file that is only staged is not tracked yet. When `git ls-files .grugops/install.json` prints the
name and no commit here holds it, run `git rm -f --cached .grugops/install.json`, which keeps the
file. `git ls-tree --full-tree --name-only HEAD -- .grugops/install.json` prints nothing then, and
`HEAD` has no commit in a new folder. Go on as for a file that git does not track.
```

In "A folder without a commit", before the switch: "When files are staged, run `git rm -r -q --cached .` first, which keeps them all in the folder." I tried both, and the files stay. Add a git case that starts with `git add -A`.

### WR-15: The commit guard passes while no branch is checked out, and the new steps leave the folder in that state

**File:** `agent-factory/_commit-convention.md:18-40`
**Also:** `agent-factory/workflows/00-bootstrap-greenfield.md:57`, `agent-factory/workflows/21-integration-branch.md:35`

**Failure:** The guard compares what `git rev-parse --abbrev-ref HEAD` prints with the protected set. Without a branch it prints `HEAD`, which is in no set. The hole is older, because Workflow 21 could already end in `git switch --detach`. This round makes the state an ordered step: after the push of the setting when the record was taken out, before the setup when `HEAD` tracks the record, and after a rewritten `develop`.

1. The agent pushes the branch of the setting and runs `git switch --detach refs/remotes/<remote>/<pr_base>`. The pull request can wait for days.
2. A later request plans work and commits tickets or notes. The guard finds no protected branch, so the commit goes onto no branch.
3. The next ticket starts with `git switch -c <branch> refs/heads/<target>`. The commit is left behind, and its files are gone from the folder. Git prints a warning with the commit id. After that only the reflog holds it.

A later sentence says that agents commit to a working branch only. So the text gives two answers, as it did in WR-09.

**Evidence:** experiment `e2.sh`:

```
git switch --detach refs/remotes/origin/main; git rev-parse --abbrev-ref HEAD   -> HEAD
git commit -m "docs: plan the work"                                              -> exit 0
git switch --no-track -c grugops/ticket-to-pr-T-1 refs/heads/main                -> "you are leaving 1 commit behind"
git branch --contains <commit>                                                   -> nothing
```

**Fix:** one sentence in section (a), before "If the current branch is protected":

```
When the command prints `HEAD`, no branch is checked out. Treat that like a protected branch.
```

The command that stands there, `git switch -c grugops/<workflow>-<id>`, then makes the branch. I tried it, and the commit is on it.

### WR-16: With a deleted integration branch that tracks the record, "as in case (d)" fetches first, and a pruning fetch removes the work it is to save

**File:** `agent-factory/workflows/21-integration-branch.md:72`
**Also:** `agent-factory/workflows/21-integration-branch.md:58`

**Failure:** Somebody deleted `develop` on the host. This clone still holds the old copy with landed work that the local branch lacks. One of the two tracks the record, and the human says that the work stays. The new sentence sends them to a new folder, "as in case (d)". The commands of case (d) start with `git fetch <remote>`, and `git worktree add` comes "after the fetch".

With `fetch.prune` set to `true`, a common setting, that fetch deletes `refs/remotes/<remote>/<target>`. The merge then fails, and no branch holds the work any more. The section forbids the fetch only "before the answer", and here the answer was given. Before this round the human's two commands held no fetch.

The state is narrow, and the failed merge shows it. The commit can still be found by the id in the list that the human saw, until git cleans up. But the text destroys what the step is there to keep. When the human stops there and this section runs again, no old copy is left that would name the lost work.

**Evidence:** experiment `e3.sh`, with `fetch.prune` on:

```
git log --oneline refs/heads/develop..refs/remotes/origin/develop   -> land T-2
git fetch origin                                                    -> [deleted] origin/develop
git merge refs/remotes/origin/develop                               -> not something we can merge, exit 1
git log --oneline --all -- t2.txt                                   -> nothing
```

With `fetch.prune` off the same commands keep the ticket.

**Fix:** name the commands instead of the case:

```
When one of the two tracks the installer's record, they do it in a new folder and run no fetch:
`git worktree add <folder> <target>`, there `git merge refs/remotes/<remote>/<target>`, and here
`git worktree remove <folder>`. This section then runs again and finds case (d).
```

That is what the git case of plan 51-30 plays. I tried it with `fetch.prune` on, and the ticket is on `develop`.

## Info

### IN-02: A word given before the merge does not release a held ticket when its pull request is squashed

**File:** `agent-factory/workflows/05-pr-quality-gate.md:82`

**Issue:** Open by the user's decision (D-29, D-30). The text did not change in this round. A named human says that a held ticket may be pushed, and then its pull request is squashed. The command that looks for a later landing prints the squash commit, so the released ticket reads as held again. The batch asks for a second word. In this case the error is on the safe side.

**Evidence:** the experiment of an earlier review. It was not repeated here.

**Fix:** when the point is taken up again: a commit that this command prints is no later landing when its `Landing: <ID> <S>` line names the same S as the landing the word covered.

### IN-03: The human's answer at setup is lost when nobody makes the first commit

**File:** `agent-factory/workflows/00-bootstrap-greenfield.md:53`

**Issue:** Open by the user's decision (D-30). The paragraph did not change in this round; only its line number did. In a repository with no commit yet, the human answers `trunk` or `github-flow`, and nobody runs the two commands. The text says to go on with the setup. It also says to write the setting only once the branch exists. So the setup ends without the setting, and the `decision` note is written only with the setting. Later the first ticket stops, and the human makes `main` with the command of Workflow 05. Work then goes on under the default posture, and no text brings the answer back. The default is the stricter posture, so this is only an info item. Since this round the state comes up only when no remote has commits.

**Evidence:** by reading. No other sentence of Workflow 00 or 05 writes the answer later.

**Fix:** record the answer in the `decision` note at once, and add to the way out in Workflow 05: "When a `decision` note holds an answer of the setup that is not written yet, write that setting now."

---

_Reviewed: 2026-12-30T15:55:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
