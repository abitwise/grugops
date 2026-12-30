# Phase 51: the closing run after the fourth gap round

What passed and what failed on the text that ships after plans 51-30 and 51-31, compared by file and full test name with the run in `51-29-CLOSING.md`. That run came before those plans and proves nothing about their text.

- commit: 7fe6316e26ae0e711abefefb1673596794c6212f, the last one that changed a file outside `.planning/`
- the run took place on c431906a1e608c785bd793638b40d8f698db7c20, which differs from it only inside `.planning/`
- where it ran: a clean clone made by `51-clean-check.sh`, with the repository's node_modules folder linked, as in plan 51-29
- versions: vitest 4.1.8, Node v26.14.0, git 2.53.0, on Linux
- date: 2026-12-30
- One grugops vitest process with one worker ran, behind the heat gate, which gave exit 0 at 68 C.

## Full suite

Command: `npx vitest run --exclude '**/scripts/e2e/**' --reporter=json --outputFile.json=/var/tmp/grugops-w51/closing-gap4.json`, with `TMPDIR=/var/tmp/grugops-w51`.

- started 2026-12-30T14:41:17Z, ended 2026-12-30T15:30:37Z, exit code 0

| | Baseline | Plan 51-29 | This run |
|---|---|---|---|
| test files | 170 | 171 | 171 |
| tests | 16703 | 17285 | 17352 |
| passed | 16683 | 17265 | 17332 |
| failed | 0 | 0 | 0 |
| skipped | 20 | 20 | 20 |

A script read the numbers of the last two runs and the lists below from the two JSON reports. The baseline comes from `51-29-CLOSING.md`. The end-to-end tests under `scripts/e2e/` were not part of the run.

Skipped tests, the same count per file as in plan 51-29: install/install.test.ts (1), scripts/compactor.test.ts (5), scripts/context-io.test.ts (1), scripts/frontmatter.test.ts (13).

## New failing tests

none

## Fewer tests than before

none

One test name of plan 51-29 is gone, on purpose. It is the only `GONE` line of the comparison:

| Test file | Name that is gone | What it is now | Plan |
|---|---|---|---|
| scripts/flow-guidance-text.test.ts | "the human sync (planner assumption PA-6) is due in three cases, and says in which of them nothing lands" | the same case with "four cases", because case (d) is new | 51-30, in c2148d09 |

Other pins that plans 51-30 and 51-31 moved kept their names, so they give no `GONE` line. The two summaries name them.

## Files with more tests than before

| Test file | Plan 51-29 | This run |
|---|---|---|
| scripts/flow-guidance-text.test.ts | 641 | 655 |
| scripts/install-docs.test.ts | 112 | 114 |
| scripts/integration-branch-git.test.ts | 182 | 233 |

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
| BRANCH-02 | `pr_base` and `target` are checked as before. The commit guard names the host's default branch too, so an agent commits onto a working branch | Git case "51-WR-09: the host's default is `develop` beside a `main` ..."; all cases of "BRANCH-02" in `install/delivery.test.ts` and in the text cases | passed; 71 of 71 and 38 of 38 passed |
| BRANCH-05 | The integration branch still fast-forwards when it can, and an agent never resets it. A named human takes the installer's record out of it when the fast-forward does not | Git cases "51-WR-11: the base held the record too, and `develop` has no commit of its own ..." and "51-WR-11: no branch tracks the record ..."; all cases with "BRANCH-05" | both passed; git 36 of 36, text 40 of 40 passed |
| BRANCH-06 | The base's copy still counts as the third input. A `pr_base` that breaks the name rule stops the landing, and one that differs is still a difference | Git case "51-WR-13: a `pr_base` that meets the rule goes on to the fetch as before ..."; text cases of "BRANCH-02, BRANCH-06" | passed; 15 of 15 passed |
| BRANCH-08 | The setup asks for the model as before. In a folder without a commit it first asks the remote, and a human makes a first commit only when no remote has commits | Git case "51-WR-10: an empty host, no remote and no record ..."; all cases with "BRANCH-08" | passed; git 29 of 29, text 29 of 29 passed |
| BRANCH-09 | The guide says what an older branch does to the person's file, how to open one, and how to take a tracked file out under another model | Guide cases "51-WR-11: the guide says what an older branch does ..." and "51-WR-12: the guide says that the setup adds the ignore line ..."; all guide cases of "plan 51-10" | both passed; 35 of 35 passed |
| G-51-04, first missing item: ask whether `<target>` tracks the record before anything moves | The agent hears it from git before a switch, a fast-forward or a merge | Text case "51-WR-11: the question about the record and the rule on the checkout stand before ..."; git case with the record on `main` too: "51-WR-11: the base held the record too, and `develop` has no commit of its own ..."; git case without it there: "51-WR-11: the base never held the record and `develop` does ..." | all three passed |
| G-51-04, second missing item: the person's file stays, and a named human takes it out of `<target>` before the push | The file has its text at the end, and `develop` on the host no longer holds it | With the record on `main` too: git case "51-WR-11: the base held the record too, and the setting took it out, with a commit of its own ..."; without it there: "51-WR-11: the base never held the record and `develop` does ..."; text case "51-WR-11: no agent runs one of these commands ..." | all three passed |
| G-51-04, third missing item: git cases with an existing `develop` that tracks the record | Both states of the gap are played in real git, up to the first ticket that lands | With the record on `main` too: "51-WR-11: the base held the record too, and the setting took it out ..."; without it there: "51-WR-11: the base never held the record ..."; all cases that start with "51-WR-11" | both passed; git 17 of 17, text 7 of 7, guide 1 of 1 passed |
| W-3 | The first commit of a new project leaves the installer's record out, and the file stays in the folder | Git case "51-W-3: a new repository with an empty host, answer 3 ..." | passed, 1 of 1 |
| WR-09 | An agent does not commit onto the host's default branch, also when tickets land on `main` | Git case "51-WR-09: the host's default is `develop` beside a `main` ..."; all cases that start with "51-WR-09" | passed; git 2 of 2, text 1 of 1 passed |
| WR-10 | A folder without a commit continues the commits that the remote has, and no line of the project goes | Git case "51-WR-10: a host with commits, and a folder whose first branch is `master`, `trunk` or `main` ..."; all cases that start with "51-WR-10" | passed; git 7 of 7, text 1 of 1 passed |
| WR-12 | After every answer an untracked record is ignored, so the first ticket lands. A tracked one keeps its text, and while it differs nothing lands | Git cases "51-WR-12: trunk, and git did not track the record ..." and "51-WR-12: the same with a changed file ..."; all cases that start with "51-WR-12" | both passed; git 20 of 20, text 4 of 4, guide 1 of 1 passed |
| WR-13 | A `target` or `pr_base` that holds shell text reaches no command, and the run stops | Git cases "51-WR-13: a clone of `develop` alone ..." and "51-WR-13: a written `target` with that name ..."; all cases that start with "51-WR-13" | both passed; git 3 of 3, text 1 of 1 passed |

This round did not touch BRANCH-01, BRANCH-03, BRANCH-04, BRANCH-07 and TIDY-02, and their tests passed too: 71 of 71 cases of "BRANCH-01" in `install/delivery.test.ts`, 59 of 59 of "--pr-base" in `scripts/runnable-ref/host-protection.test.ts`, and 27 of 27 of "plan 51-05", 39 of 39 of "plan 51-07", 2 of 2 of "BRANCH-07" and 9 of 9 of "plan 45-15" in the text cases.

The text cases show what the workflows say, not that an agent follows them. The git cases ran against a local remote. Nothing in this phase ran against a live git host.

## Commands this round added

Every command in backquotes that begins with `git` or `gh`, stands on an added line of `git diff 634a43d9 -- agent-factory install/README.md`, and stood in no kit text and not in the guide at that commit. A script made the list. The question to the remote is in it too: its short form stood in backquotes nowhere, only inside a longer command.

| Command | Where | Who runs it | What it does |
|---|---|---|---|
| `git ls-tree --full-tree --name-only <ref> -- .grugops/install.json` | Workflow 21 | an agent | reads: does this branch track the record |
| `git rev-parse --verify --quiet HEAD` | Workflow 00 | an agent | reads: does this folder have a commit |
| `git ls-remote --heads <remote>` | Workflow 00 | an agent | reads, and asks the remote |
| `git switch --detach refs/remotes/<remote>/<pr_base>` | Workflow 21, and Workflow 00 after the push of the configuration | an agent | writes in this clone only: it leaves a branch |
| `git branch --no-track <target> refs/remotes/<remote>/<target>` | Workflow 21 | an agent in the setup; a human after a deleted or a rewritten integration branch | writes in this clone only: it makes the local branch and checks nothing out |
| `git switch --no-track -c grugops/<workflow>-<id> refs/remotes/<remote>/<name>` | Workflow 00 | an agent | writes in this clone only: it cuts the working branch in a folder without a commit |
| `git worktree add <folder> <branch>` | Workflow 21, the guide | an agent; the guide gives it to the person | writes in this clone and the new folder only: an old ticket branch opens there |
| `git worktree add <folder> <target>` | Workflow 21, case (d) | a human | writes in this clone and the new folder only |
| `git rm .grugops/install.json` | Workflow 21, case (d) | a human, in the new folder | writes in that folder and its index only: it deletes the tracked copy there. The person's own file is in the other folder |
| `git commit -m "chore: stop tracking the install record"` | Workflow 21, case (d) | a human, in the new folder | writes in this clone only. The agent pushes `<target>` later, with the push that stood there before |
| `git worktree remove <folder>` | Workflow 21, case (d) | a human | writes in this clone only: it removes the new folder |

Three known commands have a new place:

- `git ls-files .grugops/install.json` reads. A human runs it in case (d).
- `git symbolic-ref --quiet refs/remotes/<remote>/HEAD` reads. An agent runs it in the commit guard.
- `git rm --cached .grugops/install.json` changes the index of this clone and leaves the file in the folder. The guide now gives it to the person under the other models too, for the branch that tickets land on. The person commits it and brings it in themselves.

**No added command changes the remote, pushes, merges on the host, or names `pr_base` as something to write.** Where `<pr_base>` stands in an added command, git reads the copy of it in this clone. The round changes when older commands run. After the human took the record out, the agent pushes `<target>` with the older push command, and that push carries the older commits with the paths of a machine.

## Manual checks for the phase UAT

Status of both: **open**. No agent ran them, and no result is written here. The steps stand in `51-14-CLOSING.md` under the same heading.

## New since the fourth gap round

**No answer is needed to go on to the verification.** The full test run found nothing. "The record" is `.grugops/install.json`, the installer's file with your machine's paths. "The model" is `integration-branch`.

### What changed for you

- G-51-04 (WR-11): you set up the model with an existing `develop` that tracks the record. Your file now stays. When the agent cannot take it out of `develop` by a fast-forward, you do it in a new folder.
- W-3: the first commit of a new project leaves the record out.
- WR-12: setup makes git ignore the record after every answer, so it no longer stops your first ticket.
- WR-10: in a folder without a commit, setup continues the commits that the remote already has.
- WR-13: a `target` or `pr_base` that is no allowed branch name stops the run before a command holds it.
- WR-09: the commit guard also protects the host's default branch when tickets land on `main`. A local landing also no longer pushes a `target` that tracks that branch under another name.

### Four facts to know

- The older commits of an old branch keep the paths of a machine. The push and the batch carry them on.
- Another clone loses its tracked copy with its next pull. The installer writes a new one there.
- A project that was set up earlier adds the ignore line itself.
- A record that git tracks already stays tracked after any answer but `integration-branch`. While it differs, a landing from that folder stops, until you take the file out as the guide says.

### Choices nobody has ruled on

- PA-22: no ticket lands until you took the record out of `develop`, and setup waits while the base tracks it. Other choice: only the batch waits, and tickets land in a folder of their own.
- PA-23: you take it out in a new folder. Other choice: you copy the file out, switch in your folder, and put it back after the merge.
- PA-24: the guard reads the default branch from the clone's copy, which can be old. Then it protects one branch too many. Other choices: ask the remote before each commit, or allow commits on `grugops/` branches only.
- PA-25: setup takes a tracked record out after the answer `integration-branch` only. Other choice: under every model, which needs one more guard at a landing.
- PA-26: in a folder without a commit, the agent starts from the remote's branch and keeps the project's version of a file. Other choice: a human decides each time.
- PA-7 to PA-21 are open as before. PA-20 was touched and not ruled: a human makes the first commit, now only when no remote has commits.

### Still open

- **T-51-175, rated high (D-31).** A ticket branch that was cut before the setup landed still tracks the record. Tickets in flight when a project adopts the model are the ordinary case. When an agent opens such a branch in your folder, git replaces your file, and the switch back deletes it. Nothing warns, except the setup text while an agent follows it. The installer writes a new record, without the older ledger, so an uninstall can leave files behind. No human has ruled on it, so it holds the security gate, as T-51-SC does. Until then, open such a branch in a folder of its own, as the guide says. Other choice: a guard that stops that switch.
- No text says from which branch a planning branch starts.
- A ticket branch cut from a `target` without the setup's commit lacks the ignore line. Its landing stops until it takes the new `target` in.
- IN-02 and IN-03: a held ticket can need a second word after a squash, and an answer at setup is lost when nobody makes the first commit.
- W-4: a ticket's file name reaches a command unchecked. The rest of W-2: a clone with an old local `main` can push that branch back to a host that renamed it.
- In some states the agent asks for no new word although work came back without a landing record. `51-29-CLOSING.md` names them, and the other older points that stay open.
- Threats waiting for a human: T-51-SC, T-51-83, T-51-13, T-51-109. Also open: R-51-45, R-51-61, R-51-64, and the manual checks for the phase UAT.
