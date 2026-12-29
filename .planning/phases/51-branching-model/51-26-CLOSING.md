# Phase 51: the closing run after the second gap round

What passed and what failed on the text that ships after plans 51-22 to 51-25, compared by file and full test name with the run in `51-21-CLOSING.md`. That run came before those plans and proves nothing about their text.

- commit: 1865416ca02ec082be2926a698c11727398b443e, the last one that changed a file outside `.planning/`
- the run took place on 98e63e00befd6909e9e60bd4cc1832e5030713e5, which differs from it only inside `.planning/`
- where it ran: a clean clone made by `51-clean-check.sh`, with the repository's node_modules folder linked, as in plan 51-21
- versions: vitest 4.1.8, Node v26.14.0, git 2.53.0, on Linux
- date: 2026-12-29
- One grugops vitest process with one worker ran, behind the heat gate, which gave exit 0 at 50 C.

## Full suite

Command: `npx vitest run --exclude '**/scripts/e2e/**' --reporter=json --outputFile.json=/var/tmp/grugops-w51/closing-gap2.json`, with `TMPDIR=/var/tmp/grugops-w51`.

- started 2026-12-29T00:11:44Z, ended 2026-12-29T00:57:34Z, exit code 0

| | Baseline | Plan 51-21 | This run |
|---|---|---|---|
| test files | 170 | 171 | 171 |
| tests | 16703 | 17171 | 17246 |
| passed | 16683 | 17151 | 17226 |
| failed | 0 | 0 | 0 |
| skipped | 20 | 20 | 20 |

A script read the numbers of this run and the lists below from the JSON report. The two older columns come from `51-21-CLOSING.md`. The end-to-end tests under `scripts/e2e/` were not part of the run.

Skipped tests, the same count per file as in plan 51-21: install/install.test.ts (1), scripts/compactor.test.ts (5), scripts/context-io.test.ts (1), scripts/frontmatter.test.ts (13).

## New failing tests

none

## Fewer tests than before

none

Two test names of plan 51-21 are gone. Both cases are still there under a new name:

| Test file | Name that is gone | What it is now | Plan |
|---|---|---|---|
| scripts/flow-guidance-text.test.ts | suggests the repository's default branch as `target` (D-19) | the same title with "(D-19; 51 D-25)" | 51-24, in f7f1d620 |
| scripts/integration-branch-git.test.ts | Workflow 05 holds the commands of the base checks, the branch checks, the pushes, the hold and the base changes (51-05) | the same case without the base changes. The new question on base changes has a case of its own, `51-WR-01: Workflow 05 holds the two commands ...` | 51-23, in 2aee6299 |

## Files with more tests than before

| Test file | Plan 51-21 | This run |
|---|---|---|
| install/checkpoint-ask-rules.test.ts | 25 | 26 |
| install/delivery.test.ts | 183 | 189 |
| scripts/flow-guidance-text.test.ts | 605 | 631 |
| scripts/install-docs.test.ts | 105 | 110 |
| scripts/integration-branch-git.test.ts | 119 | 155 |
| scripts/validate.test.ts | 324 | 325 |

## Guards

They ran one after another in a clean clone of the same commit, in one command that stops at the first exit code other than 0. The command ended with 0, so each of them did.

| Guard | Exit code |
|---|---|
| check-banned-claims | 0 |
| check-public-docs-vocabulary | 0 |
| check-state-paths | 0 |
| check-claim-anchors | 0 |
| check-foundation-guards | 0 |
| check-diff-disposition | 0 |
| check-audit-register | 0 |
| check-imperative-lexicon | 0 |
| check-kit-refs | 0 |
| check-role-rules | 0 |
| check-story-docs | 0 |
| check-residual-citations | 0 |
| check-nul-bytes | 0 |
| freshness | 0 |
| freshness:catalog | 0 |
| freshness:adapters | 0 |
| freshness:guarantees | 0 |
| freshness:hook-manifest | 0 |
| freshness:runnable-embeds | 0 |
| freshness:host-entries | 0 |
| freshness:skill-twins | 0 |
| check:build-parity | 0 |
| typecheck | 0 |
| validate-agent-factory | 0 |

The same command found that the user's own untracked file is not committed. It also found that the role files, the role budget in `scripts/check-foundation-guards.ts`, `package.json`, `package-lock.json` and `CLAUDE.md` are the same as at 5b038207, before the phase.

## Proof per requirement

Each number was read from the report of this run. A case that carries several ids counts once for each id. "Git cases" stand in `scripts/integration-branch-git.test.ts`, "text cases" in `scripts/flow-guidance-text.test.ts`, and "guide cases" in `scripts/install-docs.test.ts`.

| Item | What a person sees now | The case that proves it | Result |
|---|---|---|---|
| BRANCH-02 | Two branch names that git cannot hold together, such as `main` and `main/next`, are refused by one line that names both keys | `install/delivery.test.ts`, "51-IN-01: refuses target main/next with pr_base main by one finding that names both keys", and all cases of "BRANCH-02" there; `scripts/validate.test.ts`, "51-IN-01" | 71 of 71 and 1 of 1 passed |
| BRANCH-03 | In a new clone under the model a ticket starts from the integration branch without a stop, and the checks of the protected base are as before | Git cases with "51-WR-03"; `scripts/runnable-ref/host-protection.test.ts`, cases of "--pr-base"; text cases of "plan 51-05; BRANCH-03" | 8 of 8, 59 of 59 and 27 of 27 passed |
| BRANCH-04 | The batch is due when an epic's last ticket was merged on the git host | Git cases with "51-WR-02"; text cases with "51-WR-02"; text cases of "plan 51-07" | 3 of 3, 3 of 3 and 39 of 39 passed |
| BRANCH-05 | A conflict with the base that a ticket resolved does not come back when the base moved in between | Git cases with "51-WR-01"; text cases of "after the merge" | 7 of 7 and 9 of 9 passed |
| BRANCH-08 | The setup suggests a branch also in a repository with no commit yet, and it leaves no installer file behind that stops the first ticket | Git case "51-CR-01: in a repository with no commit yet ..."; git cases with "51-WR-04"; text cases with "51-WR-04" and of "plan 51-09; D-18" | 1 of 1, 2 of 2, 3 of 3 and 9 of 9 passed |
| BRANCH-09 | The guide keeps its two parts on branch protection and on the pushes that still ask, and it says that a new clone needs nothing from the reader | Guide cases with "BRANCH-09:"; guide case with "51-WR-03"; all guide cases of "plan 51-10" | 2 of 2, 1 of 1 and 31 of 31 passed |
| D-25 | In a repository whose one branch is `master`, without a setting, a ticket starts, is pushed and lands there | Git case "51-CR-01: in a repository whose one branch is `master` ..."; all cases with "51-CR-01" in the git, text, guide and ask-rule files | passed; 12 of 12, 17 of 17, 1 of 1 and 1 of 1 passed |
| D-26 | After you merge a held ticket's own pull request, the integration branch may be pushed, and the batch still waits for your word | Git case "51-WR-05: the look up to the host's `develop` finds nothing, the look up to `main` still finds the ticket ..."; all git and text cases with "51-WR-05" | passed; 2 of 2 and 2 of 2 passed |
| G-51-01 | Nobody has to ask for the batch when the last ticket of an epic was merged on the host | Git case "51-WR-02: a human or an agent merges the last ticket's own pull request on the host ..." | passed |
| G-51-02 | A ticket that took the base in keeps its history, also when the base moves before the landing | Git case "51-WR-01: the base moves again before the landing ..." | passed |

This round did not touch BRANCH-01, BRANCH-06, BRANCH-07 and TIDY-02, and their tests passed too: 71 of 71 cases of "BRANCH-01" in `install/delivery.test.ts`, and 13 of 13 of "BRANCH-02, BRANCH-06", 2 of 2 of "BRANCH-07" and 9 of 9 of "plan 45-15" in the text cases.

The text cases show what the workflows say, not that an agent follows them. The git cases ran against a local remote. Nothing in this phase ran against a live git host.

## Commands this round added

Every command in backquotes that begins with `git` or `gh`, stands on an added line of `git diff 3209f7dc -- agent-factory install/README.md`, and stood in no kit text and not in the guide at that commit. A script made the list.

| Command | Where | What it does |
|---|---|---|
| `git show-ref --verify --quiet refs/heads/main` | Workflows 00, 05 | reads |
| `git show-ref --verify --quiet refs/heads/<name>` | Workflows 00, 05 | reads |
| `git show-ref --verify --quiet refs/heads/<target>` | Workflow 05 | reads |
| `git show-ref --verify --quiet refs/remotes/<remote>/<name>` | Workflow 05 | reads |
| `git symbolic-ref --quiet refs/remotes/<remote>/HEAD` | Workflow 05 | reads |
| `git symbolic-ref --short HEAD` | Workflow 00 | reads |
| `git ls-remote --symref <remote> HEAD` | Workflow 05 | reads, and asks the remote |
| `git config --get init.defaultBranch` | Workflow 05 | reads |
| `git rev-list --all --max-count=1` | Workflow 00 | reads |
| `git merge-base --all refs/remotes/<remote>/<pr_base> T` | Workflow 05 | reads |
| `git merge-base --is-ancestor <shared> refs/heads/<target>` | Workflow 05 | reads |
| `git branch <target> refs/remotes/<remote>/<target>` | Workflow 05 | writes in this clone only: it makes the missing local branch and checks nothing out |
| `git remote set-branches --add <remote> <target>` | Workflow 05 | writes in this clone only: its settings say that the branch is fetched too |
| `git switch -c <branch> refs/heads/<target>` | Workflow 04 | writes in this clone only: it makes the working branch as before, now from a full name |
| `git switch -c <name>` | Workflow 00 | writes in this clone only. A human runs it, in a repository with no commit yet |
| `git commit --allow-empty -m "chore: first commit"` | Workflow 00 | writes in this clone only. A human runs it, in a repository with no commit yet |

- `git branch --set-upstream-to=refs/remotes/<remote>/<target> <target>` stood in Workflow 05 before. It now also runs after a missing branch was made. It changes the settings of this clone only.
- The worktree command of Workflow 17, `git worktree add -b <new-branch> .claude/worktrees/<name> <start>`, is no added line, but its start point is a full name now. Workflow 05 names `git worktree add -b` only to warn of a short name.

**No added command changes the remote, pushes, merges on the host, or writes `pr_base`.** Three older routes to the host now start in more cases:

- With `merger: agent` or `push_main: true` and no written `target`, the older landing and push commands reach the default branch that was found. Before, they meant `main`.
- The Orchestrator runs Workflow 21 after a ticket was merged on the host. That workflow pushes a batch branch and opens a pull request, as before.
- The daily sweep, which only reported before, runs Workflow 21 when an epic is finished and no batch is open.

None of the three merges into `pr_base` or pushes it. A human still merges the batch. The first and the third one stand in the list for the human below.

## Manual checks for the phase UAT

Status of both: **open**. No agent ran them, and no result is written here. The steps stand in `51-14-CLOSING.md` under the same heading. Of the four programs that they rest on, the installer, the ask rules and the host check have not changed since that file was written. The reading of `delivery` changed in `install/delivery.ts` (plan 51-24): it now refuses two names that git cannot hold together, and the names in the steps, `develop` and `main`, are no such pair.

## New since the second gap round

**No answer is needed now.** The full test run found nothing, and the phase can go on to its verification. "The base" is the protected branch. "The model" is `integration-branch`.

### What changed for you

- CR-01: a repository whose main branch has another name, such as `master`, can start and land tickets again without a setting.
- WR-01: a conflict with the base that a ticket solved stays solved, also when the base moves on.
- WR-02: an epic gets its batch also when its last ticket was merged on the git host.
- WR-03: a new clone makes its own copy of the integration branch. You do nothing.
- WR-04: at the setup of the model you run the installer before the commit, so the approval rules arrive in the same pull request as the setting.
- WR-05: when you merge a held ticket, it is free for the integration branch. The batch still waits for your word.
- IN-01: two branch names that git cannot hold together, such as `main` and `main/next`, are refused at once.

### The default branch

Without a setting, each clone gives its own answer: `main` where the clone has it, else the repository's default branch. If your work lands on another branch than `main`, write `target`.

### Choices that nobody has ruled on

None of these blocks the phase. You can answer them at the acceptance test. The texts follow the first choice.

- PA-18: under the model, the default branch does not fill in for a missing `target`, and the agent stops. The answer to CR-01 named no exception. Other choice: it fills in there too.
- With `merger: agent` and no `target`, agents merge into the default branch that was found. With `push_main: true` they also push it. Before, both meant `main`. Other choice: ask for `target` first.
- PA-19: without the model, a written `target` that a clone lacks still ends in a stop. Other choice: make the branch from its remote copy.
- PA-20: in a repository with no commit yet, the setup asks you for an empty first commit on the branch you confirmed, because agents never commit there. Other choice: the agent makes that branch from its own first commit.
- The daily sweep only reported before. It can now start a batch when an epic is finished, and so open a pull request that you merge. This follows from an earlier decision (D-08), but nobody asked you about the sweep by name. Other choice: it only reports.

### Still open, not part of this round

- Four accepted-risk threats wait for a human: T-51-SC, T-51-83, T-51-13, T-51-109. T-51-SC is rated high and keeps the security check of the phase open.
- The planner's assumptions PA-7 to PA-17.
- R-51-45, R-51-61 and R-51-64.
- The two manual checks on a git host and in a live session, for the acceptance test.
