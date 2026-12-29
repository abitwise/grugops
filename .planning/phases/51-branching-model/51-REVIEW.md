---
phase: 51-branching-model
reviewed: 2026-12-29T01:08:00Z
depth: standard
files_reviewed: 24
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
  - agent-factory/workflows/21-integration-branch.md
  - docs/audit/29-style-dispositions/51-22.md
  - docs/audit/29-style-dispositions/51-23.md
  - docs/audit/29-style-dispositions/51-24.md
  - docs/audit/29-style-dispositions/51-25.md
  - install/README.md
  - install/checkpoint-ask-rules.test.ts
  - install/delivery.js
  - install/delivery.test.ts
  - install/delivery.ts
  - scripts/flow-guidance-text.test.ts
  - scripts/install-docs.test.ts
  - scripts/integration-branch-git.test.ts
  - scripts/validate.test.ts
findings:
  critical: 0
  warning: 3
  info: 1
  total: 4
  necessity: 0
status: issues_found
---

# Phase 51: Code Review Report, second gap round

**Reviewed:** 2026-12-29T01:08:00Z
**Depth:** standard
**Files Reviewed:** 24
**Status:** issues_found

## Summary

**Scope: the second gap round only**, plans 51-22 to 51-26, `1ba540da..HEAD` without `.planning`. The review of the whole phase is the version of this file at commit `402d341a`. The ids go on from there: CR-01, WR-01 to WR-05 and IN-01 always mean the findings of that review.

The seven fixes do what they say in the case each finding described. I found no blocker, three warnings and one info item. Two warnings are cases that the fix of CR-01 leaves open. One is a new contradiction that the fix of WR-04 brought in: the agent now commits a file that the install guide tells people to keep out of git. I found no new path on which an agent merges into `pr_base` or pushes it.

How the files were read:

- **In full, or the whole steps concerned:** Workflow 21, Workflow 05 steps 3, 7 and 8, Workflow 00 steps and setup paragraphs, the changed steps of Workflows 04, 09, 12 and 17.
- **By the diff:** the config reference, the board contract, the commit convention, the changelog, `install/delivery.ts` and `.js`, `install/README.md` (section 5 and the paragraphs on the install marker with context), and the small test files.
- **Lightly:** `integration-branch-git.test.ts` (new case titles, the helper that follows the default-branch rule, a few cases), `flow-guidance-text.test.ts` (most of the added lines), and the four disposition records (rows skimmed).

What was run: git experiments in scratch repositories (git 2.53.0), calls of the pure functions `parseDeliveryConfig` and `rulesToWrite`, and one `tsc` build into a scratch folder. No test, no installer and no network were used.

`install/delivery.js` is byte for byte what `tsc` makes of `install/delivery.ts`.

The necessity rubric was read. No necessity finding.

## Verdict on the seven fixes

| Old finding | Verdict | Reason |
|---|---|---|
| CR-01 | Closed for the case it named, two cases stay open | A `master` repository without a setting starts and lands its tickets. An old clone with a stale `origin/HEAD` takes the wrong branch (WR-07). A repository with no commit yet and no answer at setup still stops at its first ticket (WR-08). |
| WR-01 | Closed | The new question answers `1` after the base moved again and `0` for a plain ticket, in my own experiment too. |
| WR-02 | Closed | Step 2 of Workflow 21 takes the host's merge in before step 3 reads the ticket files. The sweep reads both copies. |
| WR-03 | Closed under the model | Every workflow that reads the local `<target>` makes it first. Without the model, a written `target` that the clone lacks is still a stop. That is PA-19, which is open for the human, so it is no finding here. |
| WR-04 | Closed for the ask rules | `.claude/settings.json` reaches the base with the setting. The fix also names a file that must not be committed (WR-06). |
| WR-05 | Closed | The board contract, Workflow 05 and Workflow 21 say what D-26 says. IN-02 is a neighbouring case that was there before. |
| IN-01 | Closed | Both directions, any letter case and an absent `target` are refused. Names such as `develop2` beside `develop` stay allowed. |

## Two known points

**(a) After answers 1 and 2, step 12 of Workflow 00 names the installer after the commit: no defect.** The step runs only when no `delivery` key exists. The installer has then already written its default 55 ask rules. The rules for `github-flow` and `trunk` are a part of those 55, and the installer never removes a rule. So the second run has no ask rule to add:

```
default 55 | github-flow, human 55 | github-flow, agent 52 | trunk 52 | trunk with push 49   -> 0 rules outside the default
integration-branch 74                                                                        -> 22 rules outside the default
```

I read in the installer code that it adds no rule here, and did not run it. A file could still change when the installer itself is a newer version. That has nothing to do with the setting.

**(b) One ticket landed only here, another only on the host, and the sweep starts Workflow 21, which stops: no defect.** The local and the remote integration branch really went apart. In that state no ticket can land either, so the human sync is due whatever the sweep does. The stop happens in step 2, before anything is pushed, and it names the way out, case (c) of the human sync. The sweep only makes the state visible sooner.

## Narrative Findings (AI reviewer)

## Warnings

### WR-06: The setup commits `.grugops/install.json`, which the install guide says to keep out of git

**File:** `agent-factory/workflows/00-bootstrap-greenfield.md:53`
**Also:** `install/README.md:2465-2468` against `install/README.md:1711-1717`, `agent-factory/workflows/21-integration-branch.md:80`, `CHANGELOG.md:90`

**Failure:** The fix of WR-04 tells the agent to put every file the installer changed into the configuration pull request, and names `.grugops/install.json`. The same install guide says the opposite, in bold.

1. The agent commits the file. It holds `target`, `kitRoot` and `grugopsHome`, which are absolute paths of this machine, normally with the user's home folder in them. A human merges it into the protected base. In a public repository the paths are then public, and they stay in the history.
2. A second person clones the repository and runs the installer. The committed copy names another `target`, so the installer replaces it. The tracked file is now changed in that clone.
3. The first ticket worked on there reaches Workflow 05 step 8, which wants `git status --porcelain` to print nothing. That is the stop WR-04 was about, now in every further clone.

**Evidence:**

- Workflow 00: "Commit each file the installer changed with them, such as `.claude/settings.json` and `.grugops/install.json`."
- Install guide, line 1711: "**Keep `.grugops/install.json` out of git.** It holds this machine's paths" and "Leaving the file out of git also avoids publishing the path of your home folder."
- Experiment for step 2, with a committed marker of one folder and the marker of another one written over it in a clone: `git status --porcelain` prints ` M .grugops/install.json`.
- Three tests hold the wrong sentence or behavior: `scripts/flow-guidance-text.test.ts:8208`, `scripts/install-docs.test.ts:594` and `scripts/integration-branch-git.test.ts:3445`.

**Fix:** commit the ask rules and leave the marker out. Because the status has to be empty, the file must be ignored too. For Workflow 00:

```
Commit `.claude/settings.json` with them when the installer changed it. Never commit
`.grugops/install.json`, because it holds the paths of this machine. When `git status --porcelain`
names it, add the line `.grugops/install.json` to `.gitignore` in this commit. When git tracks it
already, run `git rm --cached .grugops/install.json` as well.
```

Change "The order" in the guide, "Later changes" in Workflow 21 and the changelog in the same way, and the three tests with them.

### WR-07: An old clone takes the former default branch, because the rule trusts a stale `origin/HEAD`

**File:** `agent-factory/workflows/05-pr-quality-gate.md:67`
**Part of:** CR-01, which this case leaves open

**Failure:** Without a written `target` and without a local `main`, the rule reads `refs/remotes/<remote>/HEAD` in this clone. It asks the remote only when that prints nothing or names a branch the clone holds no copy of. Git sets this ref at the clone and does not move it with a plain `git fetch`. So after the host's default branch changed, an old clone keeps the old answer.

- **The host changed its default from `master` to `develop`, and both exist.** In the old clone the ticket starts from `master`, and its pull request is opened with `--base master`. Every later check compares with the same name, so nothing notices. A new clone answers `develop`.
- **The host renamed `master` to `main`.** The old clone still has a local `master` and `refs/remotes/origin/master`. The ticket starts from the old branch, and its pull request names a base that the host no longer has. With `flow: local-main` and `push_main: true` and no `target`, the push makes `master` again on the host. The ticket reads `LANDED`, and `main` does not have it.

Before this round such a clone stopped at its first ticket. Now it goes on with the wrong branch.

**Evidence:** experiment, after `git fetch origin` in the old clone:

```
default changed:  git symbolic-ref refs/remotes/origin/HEAD   -> refs/remotes/origin/master
                  git ls-remote --symref origin HEAD          -> ref: refs/heads/develop
                  the rule gives master; a new clone gives develop
default renamed:  the rule gives master, although refs/remotes/origin/main is in this clone
                  git push origin master:refs/heads/master    -> * [new branch] master -> master
```

The tests cover a missing `origin/HEAD` and one that holds a commit id (`scripts/integration-branch-git.test.ts:2146`). None covers one that names a former default. The config reference says "Each clone gives its own answer", but only explains it with a local `main`.

**Fix:** ask the remote first, and use the local ref only when the remote does not answer:

```
Run `git ls-remote --symref <remote> HEAD`. Its line `ref: refs/heads/<name>` gives the name.
When the remote does not answer, `git symbolic-ref --quiet refs/remotes/<remote>/HEAD` gives it.
```

The rule that a branch without a copy here is no answer stays. If a network question for each ticket is not wanted, stop when the two disagree. Add a git case in which the host's `HEAD` moves after the clone.

### WR-08: A new repository without an answer at setup still stops at its first ticket, and the way out it names does not work

**File:** `agent-factory/workflows/00-bootstrap-greenfield.md:38`
**Also:** `agent-factory/workflows/00-bootstrap-greenfield.md:49`, `agent-factory/workflows/05-pr-quality-gate.md:67-69`
**Part of:** CR-01, which this case leaves open

**Failure:** A human runs `git init` and starts the greenfield setup. This is the ordinary zero-config start.

1. Step 12 asks for the branching model, and the human gives no answer. The text says "No answer means the default, so write nothing. Without a local `main`, work then lands on the repository's default branch".
2. The paragraph on a repository with no commit yet asks for the empty first commit only "after answer 1 or 2". Nobody is asked here. The same holds for the mix of keys that no model covers.
3. The agent commits on `grugops/bootstrap-greenfield-<id>`. No other branch exists, so the default-branch rule has no answer, and the first ticket stops.
4. The human is told to set `delivery.target`, "and work then goes on". It does not. The branch still does not exist, there is no remote copy to make it from, and step 7 stops again and names it.

**Evidence:** experiment, in a new repository with one commit on the bootstrap branch:

```
look for main: 1    look for master: 1                      -> no answer, stop
after `delivery.target: main` is written:
git show-ref --verify --quiet refs/heads/main               -> 1
git branch main refs/remotes/origin/main                    -> 128
git switch -c grugops/ticket-to-pr-T-1 refs/heads/main      -> 128
```

**Relation to PA-20:** PA-20 asks who makes the first commit. This finding is about the answers for which nobody is asked. `51-24-PLAN.md` notes under PA-20 that a repository without an answer still stops as before. The closing list for the human does not say it, and the text of step 12 promises the opposite.

**Fix:** ask for the first commit whenever the answer is not `integration-branch`, and let the stop name the real cause:

```
So after answer 1 or 2, after a mix, and without an answer, give the human two commands ...
```

In Workflow 05 step 7, add to the stop: "When this repository has no branch besides working branches, the human first makes the branch with the two commands of Workflow 00 step 12."

## Info

### IN-02: A word given before the merge does not release a held ticket when its pull request is squashed

**File:** `agent-factory/workflows/05-pr-quality-gate.md:82`

**Issue:** This text is older than the round, but it decides how the fix of WR-05 works. A ticket has `flow: pr` and `push_main: false`. A named human says that it may be pushed, and then its pull request is merged. The text says "the word covers that pull request". The command that looks for a later landing searches from the covered tip. A squash, the default `merge_style`, puts the landing note into a new commit after that tip. So the command prints it, and the released ticket reads as held again. The batch stops and asks for a second word. This errs on the safe side, so it is only an info item.

**Evidence:** experiment with the command of the text and the ticket's own tip as `<covered-tip>`: after a squash it prints the squash commit, after `--no-ff` it prints nothing.

**Fix:** say what counts as the same landing. For example: a commit that this command prints is no later landing when its `Landing: <ID> <S>` line names the same S as the landing the word covered.

---

_Reviewed: 2026-12-29T01:08:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
