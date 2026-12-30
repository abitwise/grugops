---
phase: 51-branching-model
reviewed: 2026-12-30T01:20:00Z
depth: standard
files_reviewed: 14
files_reviewed_list:
  - CHANGELOG.md
  - agent-factory/_commit-convention.md
  - agent-factory/config/factory.config.md
  - agent-factory/workflows/00-bootstrap-greenfield.md
  - agent-factory/workflows/05-pr-quality-gate.md
  - agent-factory/workflows/21-integration-branch.md
  - docs/audit/29-style-dispositions/51-27.md
  - docs/audit/29-style-dispositions/51-28.md
  - install/README.md
  - install/delivery.js
  - install/delivery.ts
  - scripts/flow-guidance-text.test.ts
  - scripts/install-docs.test.ts
  - scripts/integration-branch-git.test.ts
findings:
  critical: 0
  warning: 5
  info: 2
  total: 7
  necessity: 0
status: issues_found
---

# Phase 51: Code Review Report, third gap round

**Reviewed:** 2026-12-30T01:20:00Z
**Depth:** standard
**Files Reviewed:** 14
**Status:** issues_found

## Summary

**Scope: the third gap round only**, plans 51-27 to 51-29, `a94a27d8..HEAD` without `.planning`. The review of the second gap round is the version of this file at commit `6f1b3f9c`. The ids go on from there: CR-01, WR-01 to WR-08, IN-01 and IN-02 always mean the findings of the earlier reviews.

The fixes do what they say in the case each finding described. I found no blocker, five warnings and one new info item. IN-02 is carried over as open (D-29). I found no new path on which an agent merges into `pr_base` or pushes it, and none on which it writes a setting without a human's word.

Two warnings come from the changed text itself: the branch guard lost the host's default branch in one state (WR-09), and the first-commit question now also misleads a human who gave no answer (WR-10). Three are cases next to a fix that the fix leaves open (WR-11, WR-12, WR-13).

How the files were read:

- **In full, or the whole steps concerned:** Workflow 21, Workflow 05 step 7 and step 8 up to the `local-main` paragraph, Workflow 00 from step 4 to its end, step 5 of Workflow 04, section (a) of the commit convention.
- **By the diff, with context where a sentence depended on it:** the config reference, the changelog, `install/README.md`, `install/delivery.ts` and `.js`, `scripts/integration-branch-git.test.ts`.
- **Partly:** the diff of `flow-guidance-text.test.ts` without its last cases, the start of the diff of `install-docs.test.ts`, and the tables of the two disposition records with long cells cut. Of Workflows 09, 12 and 17 only the lines that name `<target>`.

What was run: git experiments in scratch repositories (git 2.53.0, no network), one call of the pure function `parseDeliveryConfig`, one `tsc` build into a scratch folder, and four text guards. No test and no installer ran.

`install/delivery.js` is byte for byte what `tsc` makes of `install/delivery.ts`.

The necessity rubric was read. No necessity finding.

## Verdict on the fixes of this round

| Item | Verdict | Reason |
|---|---|---|
| WR-07 (G-51-03) | Closed | The remote is asked first. A copy in the clone counts only when the remote does not answer, and never becomes a branch. |
| W-2 (D-28) | Closed for the landing branch | Every text gives the same order. The commit convention takes its protected set from the same rule, and that has a side effect (WR-09). |
| W-1 | Closed for the three places it changed | One more name reaches a command unchecked: `pr_base` from the integration branch's own copy (WR-13). |
| WR-08 | Closed for a new repository without a remote or with an empty one | With a remote that already has commits, the two commands do harm (WR-10). |
| WR-06 | Closed for the commit | The record stays out of the pull request. The setup's next step can still destroy it (WR-11), and the other two models get no ignore line (WR-12). |

**The test helpers.** `landingBranch` and `makeDefault` follow the text step by step, including the exact match of `refs/heads/main` and the two exits `0`. `keepOut` follows the text on the record. I found no place where they follow something easier than the text. They have no case for the states of WR-09 to WR-13.

## Narrative Findings (AI reviewer)

## Warnings

### WR-09: The branch guard no longer protects the host's default branch when the remote also has a `main`

**File:** `agent-factory/_commit-convention.md:26-28`

**Failure:** The guard compares the current branch with a protected set. Without a written `delivery.target`, that set is `main`, `master` and the branch that Workflow 05 step 7 finds. Before this round, step 7 gave the default branch in a clone without a local `main`, so the default branch was in the set. Since D-28 it gives the remote's `main`, and the default branch dropped out.

The state is the one D-28 is about: the host's default is `develop` or `production`, it has a `main` too, and no setting is written.

1. A new clone has the default branch checked out, for example `develop`.
2. An agent plans work and wants to commit tickets or notes. It compares `develop` with `{ main, master }` and finds no match, so the guard does not stop it.
3. The commit goes straight onto the local copy of the repository's default branch. Tickets start from `main`, which does not hold it.

Later sentences of the same section say that every commit goes to a working branch. So the text gives two answers, and the check that is meant to be mechanical gives the wrong one.

**Evidence:** experiment, in a new clone of such a host:

```
git rev-parse --abbrev-ref HEAD                          -> develop
git show-ref --verify --quiet refs/heads/main            -> 1
git ls-remote --symref origin HEAD refs/heads/main       -> ref: refs/heads/develop HEAD, and a line for refs/heads/main
protected set at a94a27d8: main, master, develop         protected set now: main, master
```

D-28 decides where work lands. It says nothing about the protected set. The records of the round do not name this effect.

**Fix:** put the default branch into the set by itself:

```
Add the repository's default branch too, also when work lands on another branch.
```

Or turn the check around, so that it does not depend on a list: commit only when the current branch starts with `grugops/` or is the ticket's `working-branch:`.

### WR-10: The first-commit question makes a `main` with no shared history when the remote already has commits

**File:** `agent-factory/workflows/00-bootstrap-greenfield.md:49`

**Failure:** The paragraph runs when `git rev-list --all --max-count=1` prints nothing. That only says that this clone holds no commit. It does not ask the remote. A person who creates the repository on the host with a README, then runs `git init` and `git remote add origin <url>` locally, is in exactly this state.

1. The human gives no answer. The new text tells the human to run `git switch -c main` and make an empty first commit.
2. That local `main` shares no commit with the host's `main`. It also tracks no remote.
3. A local `main` ends the rule for `<target>` at its first command, so the remote is never asked. Every ticket starts from the unrelated branch.
4. Because `target` tracks no remote, Workflow 04 step 5 pushes nothing and opens no pull request. A push of `main` is refused.

Without the two commands, the new rule of this round handles the state correctly: it asks the remote, fetches its `main`, and makes the local branch from it. So here the question breaks what the rule would do right. For answers 1 and 2 the same trap was there before; this round extends it to a mix and to no answer.

**Evidence:** experiment, `git init -b master`, a remote with commits, nothing fetched:

```
after the two commands:
git merge-base HEAD refs/remotes/origin/main             -> nothing, exit 1
upstream of refs/heads/main                              -> empty
git push origin main                                     -> rejected (non-fast-forward)
without them, with the commands of Workflow 05 step 7:
question 0, fetch 0, git branch main 0, start of the ticket 0
```

**Fix:** ask the remote before the two commands:

```
When `git remote` prints a remote, first run `git ls-remote --heads <remote>`. When it prints a
branch, the repository has commits already. Run `git fetch <remote>`, and do not give the two
commands: Workflow 05 step 7 finds the branch. On any exit but `0`, say so and ask the human.
```

Add a git case with a host that has commits and a clone that fetched nothing.

### WR-11: The setup's own last step overwrites and deletes the installer's record when an existing `develop` tracks it

**File:** `agent-factory/workflows/21-integration-branch.md:36`
**Also:** `agent-factory/workflows/21-integration-branch.md:54`, `agent-factory/workflows/00-bootstrap-greenfield.md:53`

**Relation to the known limit:** It is recorded that `git switch` to an old branch that tracks `.grugops/install.json` overwrites and then deletes the ignored copy. The records give an old local `main` or a kept bootstrap branch as examples. New here: the shipped setup order orders that switch itself, right after it promised that the file stays in the folder.

**Failure:** The repository tracked the record, and a `develop` cut at that time exists on the host. A named human says to use it.

1. Workflow 00 takes the record out of git on the branch of the setting. A human merges that.
2. Workflow 21 `## Setup` then runs `git switch --no-track -c <target> refs/remotes/<remote>/<target>`. Git replaces the ignored record with the old tracked copy and says nothing.
3. The next bullet runs `git merge --ff-only` with the base. The base no longer tracks the file, so git deletes it.
4. `AGENTS.md:42` finds the kit through the `kitRoot` field of that file. In a repository with a scripted install, that route is gone in the middle of the setup. The install ledger is gone too, so a later uninstall leaves files behind.

The human sync takes the same way when `develop` has commits of its own: `git switch <target>`, then the merge of the base. Workflow 00 tells the human only that *another* clone loses its copy.

**Evidence:** experiment, with the commands in the order of the two workflows:

```
after the commit of the setting       record: {"target":"/home/me/w", ...}   status: empty
git switch --no-track -c develop ...  exit 0, record: {"target":"/home/old", ...}
git merge --ff-only origin/main       exit 0, .grugops/install.json: No such file
human sync, develop with own commits  the same end
```

**Fix:** for the fast-forward case, make the branch without a checkout. I tried it, and the record stays:

```
git branch --no-track <target> refs/remotes/<remote>/<target>
git fetch . refs/remotes/<remote>/<pr_base>:refs/heads/<target>
```

For the human sync, ask `git ls-tree --name-only refs/heads/<target> -- .grugops/install.json` first. When it prints the name, the human copies the file outside the repository before the switch and puts it back after the merge.

### WR-12: Under `github-flow`, `trunk` and without an answer, the unignored record is a missing check at the landing

**File:** `agent-factory/workflows/00-bootstrap-greenfield.md:38`
**Also:** `agent-factory/workflows/05-pr-quality-gate.md:76`, `install/README.md:1717`

**Relation to the known limit:** `51-28-SUMMARY.md` records that setup adds no ignore line under these models. It does not record what follows from that.

**Failure:** Install writes `.grugops/install.json` and no ignore rule for it. Step 12 of Workflow 00 handles the file only in the paragraph for answer 3. After any other answer the file stays untracked. Workflow 05 step 8 wants `git status --porcelain` to print nothing before a landing, for every model.

- **`trunk`:** the first ticket ends `BLOCKED_NEEDS_FIX`.
- **`github-flow` with `merger: agent`:** the agent does not merge, and the ticket waits as `AWAITING_HUMAN_MERGE`.
- An agent that wants the status to be empty can also commit the file. That publishes the paths of the machine, which WR-06 was about. No workflow text for these models forbids it.

Only a person who read one paragraph of the install guide adds the line. This is the stop of WR-06 for the models that most users pick. The default, a human merger, waits for a human anyway.

**Evidence:** experiment, with the setting committed, the record left out, and a ticket committed on its branch:

```
git status --porcelain    -> ?? .grugops/install.json
```

**Fix:** move the sentences on the record out of "Then the configuration" into a paragraph of their own that holds after every answer and without one. The commit that carries the ignore line is then the bootstrap's own commit, or that of the setting. Change the guide's sentence "The setup under `integration-branch` adds the line" with it.

### WR-13: `pr_base` from the integration branch's own copy reaches `git fetch` without a check of the name

**File:** `agent-factory/workflows/05-pr-quality-gate.md:73`
**Part of:** W-1 of `51-SECURITY.md`, which this case leaves open

**Failure:** The round checks the names of remote branches before a command holds them. "The third copy" takes one more name from a file: the base is "the branch the lookup found, else the one `target`'s copy names". The next command is `git fetch <remote> refs/heads/<pr_base>:refs/remotes/<remote>/<pr_base>`. No sentence checks that value. It is free text in a JSON file, so git's own rules for branch names do not limit it either.

The state needs two things:

1. The lookup finds no base. That happens in a clone that holds no copy of it, such as one made with `git clone --single-branch -b develop`.
2. Somebody who may push to the integration branch wrote the value there. That branch need not be protected on the host.

With a normal clone the lookup finds the real base, the names differ, and the landing stops. So the state is narrow, but the result is a command that runs text chosen by another person. The structure validator refuses the value, and no step runs it at this point.

**Evidence:** experiment with `"pr_base": "x$(touch${IFS}PWNED)"` in the copy of `develop`:

```
single-branch clone: the lookup prints the line of origin/develop only, and it does not count
the fetch, pasted into a shell with the value in it   -> the file PWNED exists
parseDeliveryConfig of the same setting               -> invalid, "is not an allowed branch name"
```

**Fix:** add one sentence to "The third copy", before the fetch, that also covers a written `target`:

```
Check each name that a copy gives, `target` and `pr_base`, against the `target` rule before a
command holds it. A name that breaks the rule is a missing check.
```

## Info

### IN-02: A word given before the merge does not release a held ticket when its pull request is squashed

**File:** `agent-factory/workflows/05-pr-quality-gate.md:82`

**Issue:** Open by the user's decision (D-29). The text did not change in this round. A named human says that a held ticket may be pushed, and then its pull request is squashed. The command that looks for a later landing prints the squash commit, so the released ticket reads as held again. The batch asks for a second word. In this case the error is on the safe side.

**Evidence:** the experiment of the earlier review. It was not repeated here.

**Fix:** when the point is taken up again: a commit that this command prints is no later landing when its `Landing: <ID> <S>` line names the same S as the landing the word covered.

### IN-03: The human's answer at setup is lost when nobody makes the first commit

**File:** `agent-factory/workflows/00-bootstrap-greenfield.md:49`

**Issue:** In a repository with no commit yet, the human answers `trunk` or `github-flow`, and nobody runs the two commands. The new text says to go on with the setup. It also says to write the setting only once the branch exists. So the setup ends without the setting, and the `decision` note is written only with the setting. Later the first ticket stops, and the human makes `main` with the command of Workflow 05. Work then goes on under the default posture, and no text brings the answer back. When the human sets `delivery.target` instead, a `delivery` key exists, and step 12 never asks again. The default is the stricter posture, so this is only an info item.

**Evidence:** by reading. No other sentence of Workflow 00 or 05 writes the answer later.

**Fix:** record the answer in the `decision` note at once, and add to the way out in Workflow 05: "When a `decision` note holds an answer of the setup that is not written yet, write that setting now."

---

_Reviewed: 2026-12-30T01:20:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
