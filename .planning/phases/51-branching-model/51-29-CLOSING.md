# Phase 51: the closing run after the third gap round

What passed and what failed on the text that ships after plans 51-27 and 51-28, compared by file and full test name with the run in `51-26-CLOSING.md`. That run came before those plans and proves nothing about their text.

- commit: 669d99908410ff033832a4ee2281e5f26a99be3d, the last one that changed a file outside `.planning/`
- the run took place on 68346f5a8afc1cc1ab53e9da916a92f218c4101c, which differs from it only inside `.planning/`
- where it ran: a clean clone made by `51-clean-check.sh`, with the repository's node_modules folder linked, as in plan 51-26
- versions: vitest 4.1.8, Node v26.14.0, git 2.53.0, on Linux
- date: 2026-12-30
- One grugops vitest process with one worker ran, behind the heat gate, which gave exit 0 at 70 C.

## Full suite

Command: `npx vitest run --exclude '**/scripts/e2e/**' --reporter=json --outputFile.json=/var/tmp/grugops-w51/closing-gap3.json`, with `TMPDIR=/var/tmp/grugops-w51`.

- started 2026-12-30T00:21:07Z, ended 2026-12-30T01:07:06Z, exit code 0

| | Baseline | Plan 51-26 | This run |
|---|---|---|---|
| test files | 170 | 171 | 171 |
| tests | 16703 | 17246 | 17285 |
| passed | 16683 | 17226 | 17265 |
| failed | 0 | 0 | 0 |
| skipped | 20 | 20 | 20 |

A script read the numbers of both runs and the lists below from the two JSON reports. The baseline comes from `51-26-CLOSING.md`. The end-to-end tests under `scripts/e2e/` were not part of the run.

Skipped tests, the same count per file as in plan 51-26: install/install.test.ts (1), scripts/compactor.test.ts (5), scripts/context-io.test.ts (1), scripts/frontmatter.test.ts (13).

## New failing tests

none

## Fewer tests than before

none

Three test names of plan 51-26 are gone, each one on purpose:

| Test file | Name that is gone | What it is now | Plan |
|---|---|---|---|
| scripts/flow-guidance-text.test.ts | 51-CR-01: one paragraph gives the branch, in the order written value, local `main`, remote `HEAD`, question to the remote, no remote, no answer, model | the same case with the new order: the question to the remote comes before the copies in this clone | 51-27, in fae97cda |
| scripts/integration-branch-git.test.ts | 51-CR-01: a local `main` ends the rule at its first command, also beside another default branch on the host; a written target needs no command | "51-W-2: the host's default is `production` and it has a `main` too ...". The old case also held that a new clone takes the default branch of the host, there `develop`, beside a `main`. The user's answer D-28 changed that, so the new case expects `main` in both clones | 51-27, in fae97cda |
| scripts/integration-branch-git.test.ts | 51-WR-04: with the installer's files left out of the configuration's pull request they stay uncommitted ... | the same case about the ask rules alone, because the installer's record no longer goes into that pull request | 51-28, in 2bb145ef |

## Files with more tests than before

| Test file | Plan 51-26 | This run |
|---|---|---|
| scripts/flow-guidance-text.test.ts | 631 | 641 |
| scripts/install-docs.test.ts | 110 | 112 |
| scripts/integration-branch-git.test.ts | 155 | 182 |

## Guards

They ran one after another in a clean clone, in one command that stops at the first exit code other than 0. The command ended with 0, so each of them did.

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

Each number was read from the report of this run. "Git cases" stand in `scripts/integration-branch-git.test.ts`, "text cases" in `scripts/flow-guidance-text.test.ts`, and "guide cases" in `scripts/install-docs.test.ts`.

| Item | What a person sees now | The case that proves it | Result |
|---|---|---|---|
| BRANCH-02 | Without a written `target`, a clone with a local `main` and a clone without one land on the same branch when the host has a `main`. `pr_base` and `target` are checked as before | Git case "51-W-2: the host's default is `production` and it has a `main` too ..."; all cases of "BRANCH-02" in `install/delivery.test.ts` | passed; 71 of 71 passed |
| BRANCH-03 | Under the model without a `target`, the agent stops and makes no local `main` from the remote. The checks of the protected base are as before | Git case "51-W-2: the model is in force on the base `trunk` without a `target` ..."; `scripts/runnable-ref/host-protection.test.ts`, cases of "--pr-base"; text cases of "plan 51-05; BRANCH-03" | passed; 59 of 59 and 27 of 27 passed |
| BRANCH-04 | The number of the next batch comes only from names that are `grugops/batch-` and digits | Git case "51-W-1: beside `grugops/batch-3` the host has ..."; text cases of "plan 51-07" | passed; 39 of 39 passed |
| BRANCH-06 | A pushed branch whose name breaks the rule for `target` does not count as a base, so it can neither turn the model on nor stop a landing | Git case "51-W-1: a pushed branch `x$(id)` whose own copy names it as `pr_base` ..."; text cases of "BRANCH-02, BRANCH-06" | passed; 13 of 13 passed |
| BRANCH-08 | In a repository with no commit yet, the setup asks a human for the first commit also when the question on the model got no answer | Git case "51-WR-08: without an answer the two commands of the setup with the name it suggests ..."; text cases of "plan 51-09; D-18" | passed; 9 of 9 passed |
| BRANCH-09 | The guide names `main` before the default branch, and it leaves the installer's record out of the pull request of the setting | Guide cases "51-W-2: the `github-flow` part names `main` first ..." and "51-WR-06: "The order" leaves the installer's record out ..."; guide cases with "BRANCH-09:"; all guide cases of "plan 51-10" | both passed; 2 of 2 and 33 of 33 passed |
| G-51-03, first missing item: ask the remote first | The agent asks the remote for its answer. The copies in the clone count only when the remote does not answer | Text case "51-WR-07: the remote's own answer comes first ..."; git case "51-WR-07: the remote does not answer: a clone of a `master` repository gives `master` ..." | both passed |
| G-51-03, second missing item: a git case in which the host's `HEAD` moves after the clone | An old clone lands on the branch its host has now, after a rename and after a change of the default | Git cases "51-WR-07: the host renames `master` to `main` after the clone was made ..." and "51-WR-07: the host's default moves from `master` to `develop` and both stay ..." | both passed |
| G-51-03, a failed question or fetch | No branch is made from an old copy, and the agent stops | Git cases "51-WR-07: the host deleted its `main` and an old copy is here ..." (question 2) and "51-WR-07: an old copy of `main` is here and the question exits 0 while the fetch does not ..."; all cases that start with "51-WR-07" | both passed; git 9 of 9, text 2 of 2 passed |
| D-28 | The remote's `main` comes before the host's default branch, and every text says so | Git case "51-W-2: the host's default is `production` and it has a `main` too ..."; all cases that start with "51-W-2" | passed; git 3 of 3, text 3 of 3, guide 1 of 1 passed |
| W-1 | A branch name from the remote that holds shell text reaches no command | Git case "51-W-1: git accepts a branch `x$(id)` and the host has it as its default ..."; all cases that start with "51-W-1" | passed; git 3 of 3, text 1 of 1 passed |
| WR-06 | The setup under the model leaves `.grugops/install.json` in the folder and out of git, also when git shows an untracked `.grugops/` folder only | Git case "51-WR-06: nothing below `.grugops/` is tracked ..."; all cases that start with "51-WR-06" | passed; git 9 of 9, text 2 of 2, guide 1 of 1 passed |
| WR-08 | When only a working branch exists, the stop names one command. After it the first ticket starts | Git case "51-WR-08: with the setup's commit on a working branch alone the rule has no answer ..."; all cases that start with "51-WR-08" | passed; git 4 of 4, text 2 of 2 passed |

This round did not touch BRANCH-01, BRANCH-05, BRANCH-07 and TIDY-02, and their tests passed too: 71 of 71 cases of "BRANCH-01" in `install/delivery.test.ts`, and 9 of 9 of "after the merge", 2 of 2 of "BRANCH-07" and 9 of 9 of "plan 45-15" in the text cases.

The text cases show what the workflows say, not that an agent follows them. The git cases ran against a local remote. Nothing in this phase ran against a live git host.

## Commands this round added

Every command in backquotes that begins with `git` or `gh`, stands on an added line of `git diff e9f790a2 -- agent-factory install/README.md`, and stood in backquotes in no kit text and not in the guide at that commit. A script made the list.

| Command | Where | What it does |
|---|---|---|
| `git ls-remote --symref <remote> HEAD refs/heads/main` | Workflow 05 | reads, and asks the remote |
| `git show-ref --verify --quiet refs/remotes/<remote>/main` | Workflow 05 | reads |
| `git ls-files .grugops/install.json` | Workflow 00 | reads |
| `git check-ignore -q .grugops/install.json` | Workflow 00 | reads |
| `git rm --cached .grugops/install.json` | Workflow 00, the guide | writes in this clone only: it changes the index and leaves the file in the folder. The commit after it carries the deletion into the pull request that a human merges |
| `git branch <name> <working-branch>` | Workflow 05 | writes in this clone only. A human runs it: it makes a branch and checks nothing out |
| `git status`, `git fetch` | Workflows 00 and 05 | named in an explanation only. Their full forms stood there before, and no step tells an agent to run the short ones |

Two known commands have a new route. `git ls-remote --exit-code --heads <remote> refs/heads/<target>` asks the remote, and `git fetch <remote> refs/heads/<target>:refs/remotes/<remote>/<target>` writes in this clone only. Both now run without the model too: when no `target` is written and the clone lacks the branch that was found, and at the setup for a missing default branch.

**No added command changes the remote, pushes, merges on the host, or names `pr_base` as something to write.** One older route to the host has a new end: with `merger: agent` or `push_main: true` and no written `target`, the older landing and push commands reach the branch that was found, and that can now be the remote's `main`. The list below says so.

## Manual checks for the phase UAT

Status of both: **open**. No agent ran them, and no result is written here. The steps stand in `51-14-CLOSING.md` under the same heading.

## New since the third gap round

**No answer is needed to go on.** The full test run found nothing. "The model" is `integration-branch`. An agent commits a landing record when a ticket lands.

### What changed for you

- G-51-03 (WR-07): without a `delivery.target` or a local `main`, the agent asks the remote where work lands, so an old clone follows the host.
- W-2 (your answer D-28): the remote's `main` comes before the host's default branch.
- W-1: a branch name from the remote is checked before a command holds it.
- WR-06: the model's setup keeps `.grugops/install.json`, with your machine's paths, out of git.
- WR-08: setup asks you for the first commit also without an answer. A ticket that stops names the command that helps.

A clone with a local `main` uses it, also when the host dropped it. A project on `develop` with a `main` for releases writes `delivery.target`, or its tickets land on `main`.

### Choices nobody has ruled on

- PA-21, new: a landing branch that a clone lacks is made only after the remote named it and a fetch brought it in the same run. When the remote does not answer, the agent stops and names it. Other choice: make it from the clone's old copy.
- PA-7 to PA-20 are open as before; three were touched. PA-18: under the model the remote's `main` does not replace a missing `target`. PA-19: a written `target` that a clone lacks is a stop. PA-20: a human makes the first commit, now also without an answer.
- With `merger: agent` and `push_main: true` but no `target`, agents merge into and push the branch found, now possibly the remote's `main`.
- The daily sweep can start a batch.

### Still open, not part of this round

- IN-02: after a squash merge the agent can ask again for a word a human already gave. The user decided on 2026-12-29 to leave it. That text did not change.
- In three states the agent asks for no new word, although work came back or was added without a landing record:
  1. A person takes the work out and brings it back by hand, after a `--no-ff` merge or when the word came after the landing.
  2. A squash was reverted, and the same branch comes in by `--no-ff` before another ticket lands.
  3. A person adds commits to a covered pull request before a `--no-ff` merge.

  The shipped text works this way today; no human has ruled on it. A landing through Workflow 05 always writes a new record, which is seen.
- `git switch` to an older branch that still tracks `.grugops/install.json` silently overwrites your copy, and switching back deletes it. Uninstall can leave files behind. No text warns.
- Older: installed Claude Code adapters hold one machine's kit path, so an installer run in a second clone ends with exit `3`.
- Threats waiting for a human: T-51-SC, T-51-83, T-51-13, T-51-109. Open: R-51-45, R-51-61, R-51-64, two manual checks on a git host.
