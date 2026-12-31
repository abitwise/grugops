# Phase 51: the closing run after the fifth gap round

What passed and what failed on the text that ships after plans 51-33 and 51-34, compared by file and full test name with the run in `51-32-CLOSING.md`. That run came before those plans and proves nothing about their text.

- commit: 8198115ba734fd7f170147db99176dc6fbbcbafb, the last one that changed a file outside `.planning/`
- the run took place on e731c8c37f0edef456d706d669bedec3b8b71227, which differs from it only inside `.planning/`
- where it ran: a clean clone made by `51-clean-check.sh`, with the repository's node_modules folder linked, as in plan 51-32
- versions: vitest 4.1.8, Node v26.14.0, git 2.53.0, on Linux
- date: 2026-12-30, ended on 2026-12-31 (UTC)
- One grugops vitest process with one worker ran, behind the heat gate, which gave exit 0 at 50 C.

## Full suite

Command: `npx vitest run --exclude '**/scripts/e2e/**' --reporter=json --outputFile.json=/var/tmp/grugops-w51/closing-gap5.json`, with `TMPDIR=/var/tmp/grugops-w51`.

- started 2026-12-30T23:49:56Z, ended 2026-12-31T00:38:59Z, exit code 0

| | Baseline | Plan 51-32 | This run |
|---|---|---|---|
| test files | 170 | 171 | 171 |
| tests | 16703 | 17352 | 17421 |
| passed | 16683 | 17332 | 17401 |
| failed | 0 | 0 | 0 |
| skipped | 20 | 20 | 20 |

A script read the numbers of the last two runs and the lists below from the two JSON reports. The baseline comes from `51-32-CLOSING.md`. The end-to-end tests under `scripts/e2e/` were not part of the run.

Skipped tests, the same count per file as in plan 51-32: install/install.test.ts (1), scripts/compactor.test.ts (5), scripts/context-io.test.ts (1), scripts/frontmatter.test.ts (13).

## New failing tests

none

## Fewer tests than before

none

One test name of plan 51-32 is gone, on purpose. It is the only `GONE` line of the comparison:

| Test file | Name that is gone | What it is now | Plan |
|---|---|---|---|
| scripts/flow-guidance-text.test.ts | "51-WR-12: the paragraph holds the question, the one place that takes a tracked file out, ..., and no command that takes the file out ..." | the same case with "no command that takes a **tracked** file out", because the paragraph now takes a staged one out | 51-33, in 454f982f |

Other pins that plans 51-33 and 51-34 moved kept their names, so they give no `GONE` line. The two summaries and the rows in `51-GAP-FIXES.md` name them.

## Files with more tests than before

| Test file | Plan 51-32 | This run |
|---|---|---|
| scripts/flow-guidance-text.test.ts | 655 | 661 |
| scripts/integration-branch-git.test.ts | 233 | 296 |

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

Each number was read from the report of this run. "Git cases" stand in `scripts/integration-branch-git.test.ts` and "text cases" in `scripts/flow-guidance-text.test.ts`.

| Item | What a person sees now | The case that proves it | Result |
|---|---|---|---|
| BRANCH-02 | `pr_base` and `target` are checked as before. An agent also commits nothing while no branch is checked out, so no commit is left without a branch | Git case "51-WR-15: after `git switch --detach` the guard wants a working branch first ..."; all cases of "BRANCH-02" in `install/delivery.test.ts` and in the text cases | passed; 71 of 71 and 43 of 43 passed |
| BRANCH-05 | A ticket still lands with `ff`, `squash` and `merge`. One that was cut before the setup first takes the integration branch in outside the person's folder | Git cases "51-T-175: a ticket in flight that was never pushed ... lands with `ff` ..." and "51-T-175: a ticket in flight that was pushed ..." with `squash` and with `merge`; all cases with "BRANCH-05" | all three passed; git 68 of 68, text 40 of 40 passed |
| BRANCH-06 | The first ticket of a clean project, and a project where no branch or every branch tracks the record, go on as before | Git cases "51-T-175: the first ticket of a clean project ...", "51-T-175: no branch tracks the record ..." and "51-T-175: every branch tracks the record, as under `trunk` ..."; all cases with "BRANCH-06" | all three passed; git 32 of 32, text 20 of 20 passed |
| BRANCH-08 | The setup keeps the installer's record out of its commits, also when the person staged it. A removal after answer 3 stays, and a folder without a commit still reaches its first commit | Git cases "51-WR-14: a removal stays: `main` tracks the record, answer 3 ...", "51-T-175: a folder without a commit, in a new repository ..." and "51-T-175: a folder without a commit beside a remote with commits ..."; all cases with "BRANCH-08" | all three passed; git 51 of 51, text 30 of 30 passed |
| G-51-05 with WR-14, first `missing` item: a record that is only staged is not a tracked one | It leaves the index before the commit, and the file stays in the folder | Text case "51-WR-14: the paragraph on the record tells a staged file from a tracked one ..."; git case "51-WR-14: the record changed after it was staged ..." | both passed |
| G-51-05 with WR-14, second `missing` item: staged files in a folder without a commit | The switch goes through, and each file and each staged text is kept | Git cases "51-WR-14: state D with the kit in a subfolder ..." and "51-WR-14: the folder's `.gitignore` names a file that the project tracks ...", staged by force and not staged | all three passed |
| G-51-05 with WR-14, third `missing` item, state A: a new repository, answer 3 | No commit on the host or here holds the record | Git case "51-WR-14: state A: a new repository, an empty host, `git add -A` and answer 3 ..." | passed |
| The same, state B: a new repository without an answer | The human's first commit holds the other staged files and not the record | Git case "51-WR-14: state B: a new repository, `git add -A` and no answer ..." | passed |
| The same, state C: a clone with commits under `trunk` | No commit holds the record, and the file keeps its text after the switch to `main` | Git case "51-WR-14: state C: a clone with commits, `git add .` and `trunk` ..." | passed |
| The same, state D: a folder without a commit beside a remote with commits | The setup continues the host's history without the record | Git case "51-WR-14: state D: a folder without a commit beside a remote with commits, and `git add -A` ..." | passed |
| WR-14, the item that plan 51-34 took over from 51-33: the record was staged and then deleted from the folder | No commit holds the staged text of the record. An older copy that git tracks stays as it was | Git cases "51-WR-14: the record is gone from the folder ...": in a repository without a commit, beside a `HEAD` that does not hold it, after a change of the tracked copy, and the two neighbours with nothing staged; all cases that start with "51-WR-14" | 5 of 5 passed; git 20 of 20, text 1 of 1 passed |
| T-51-175, a branch that is opened later | The branch loses the record in a new folder and then opens here. The person's file has its text after each command | Git cases "51-T-175: a ticket in flight that was never pushed ..." and "51-T-175: a ticket in flight that was pushed ..." | all three passed |
| T-51-175, a branch that is checked out here | The open work is committed first and lands, and the file stays | Git cases "51-T-175: the older ticket is checked out here when the gate takes `develop` in ...", with an equal file and with one that differs | both passed |
| T-51-175, a ticket that committed the record itself | The agent takes the record out on that branch, and `develop` holds none after the landing | Git cases "51-T-175: a ticket added the record itself ..." and "51-T-175: a ticket changed the record while `develop` took it out ...", with a merge and a rebase, with and without another conflict | 8 of 8 passed |
| T-51-175, a new ticket cut while `HEAD` is an older branch | The work of the older ticket is on its own branch, and the file stays | Git cases "51-T-175: a new ticket is cut from `develop` while an older ticket with open work is checked out here ..." and "51-T-175: the same while an old local `main` is checked out ..." | both passed |
| T-51-175, a ticket that goes on while `<target>` still tracks the file | It goes on in a folder of its own, and opens here after the human's commands | Git case "51-T-175: `develop` still tracks the record, before the human's commands of case (d) ..."; all cases that start with "51-T-175" | passed; git 30 of 30, text 2 of 2 passed |
| WR-15 | The agent makes a working branch before it commits, and that branch holds the commit. Its own rebase and a first commit go on | Git case "51-WR-15: after `git switch --detach` the guard wants a working branch first ..."; all cases that start with "51-WR-15" | passed; git 3 of 3, text 1 of 1 passed |
| WR-16 | The human keeps the work of a deleted integration branch, also with `fetch.prune` | Git case "51-WR-16: the host's `develop` was deleted ... `fetch.prune` is true ..."; all cases that start with "51-WR-16" | passed; git 5 of 5, text 1 of 1 passed |
| W-5 | In a project that was set up earlier, a commit of an agent that staged the whole `.grugops` folder does not hold the record | Git case "51-W-5: a project without the ignore line ..."; all cases that start with "51-W-5" | passed; git 5 of 5, text 1 of 1 passed |

This round did not touch BRANCH-01, BRANCH-03, BRANCH-04, BRANCH-07, BRANCH-09 and TIDY-02, and their tests passed too: 71 of 71 cases of "BRANCH-01" in `install/delivery.test.ts`, 59 of 59 of "--pr-base" in `scripts/runnable-ref/host-protection.test.ts`, 35 of 35 of "plan 51-10" in `scripts/install-docs.test.ts`, and 27 of 27 of "plan 51-05", 39 of 39 of "plan 51-07", 2 of 2 of "BRANCH-07" and 9 of 9 of "plan 45-15" in the text cases.

The text cases show what the workflows say, not that an agent follows them. The git cases ran against a local remote. Nothing in this phase ran against a live git host.

## Commands this round added

Every command in backquotes that begins with `git` or `gh`, stands on an added line of `git diff 39b841d1 -- agent-factory install/README.md`, and stood in no kit text and not in the guide at that commit. A script made the list. The guide did not change in this round. Two short forms are in it too, `git ls-files` and `git diff --name-only`: they stood before only inside a longer command.

| Command | Where | Who runs it | What it does |
|---|---|---|---|
| `git rev-parse --show-toplevel` | Workflow 00 | an agent | reads: the top folder of the repository |
| `git ls-files` | Workflow 00 | an agent | reads: is anything staged in a folder without a commit |
| `git diff --name-only` | Workflow 00 | an agent | reads: which staged texts differ from the files here |
| `git diff --cached --name-only --diff-filter=d -- .grugops/install.json` | the commit convention | every agent, before each commit | reads: is the record in the coming commit |
| `git ls-tree --name-only HEAD -- .grugops/install.json` | Workflow 00 | an agent | reads: does a commit here hold the record |
| `git ls-tree --name-only <ref> -- .grugops/install.json` | Workflow 05 | an agent | reads: does the coming branch track the record |
| `git rm -f --cached .grugops/install.json` | Workflow 00 | an agent | writes in this clone only: it takes the record out of the index and changes no file |
| `git rm -r -q -f --cached .` | Workflow 00, only in a folder without a commit | an agent | writes in this clone only: it empties the index and changes no file |
| `git restore --staged .grugops/install.json` | Workflow 00 | an agent | writes in this clone only: it takes a staged change of the record back and changes no file |
| `git checkout-index -a --prefix=<folder>/` | Workflow 00 | an agent | writes a new folder outside the repository with the staged texts, and nothing in the repository |
| `git switch --no-overwrite-ignore --no-track -c grugops/<workflow>-<id> refs/remotes/<remote>/<name>` | Workflow 00 | an agent | writes in this clone only: it cuts the working branch in a folder without a commit. The new option makes git name an ignored file in the way and stop |
| `git switch --detach <ref>` | Workflow 05 | an agent, after it moved the record aside | writes in this clone only: it leaves a branch and changes the tracked files of the folder |
| `git worktree add -b <branch> <folder> <ref>` | Workflow 05 | an agent | writes in this clone and the new folder only: a new branch, opened there |
| `git rebase --continue` | the commit convention | an agent, in a rebase that it started | writes in this clone only: it goes on with the commits of its own working branch |

In the two commands with `-f` the flag concerns the index only: git otherwise refuses to take a file out whose staged text differs from the file and from `HEAD`. With `--cached` no file in the folder changes.

Known commands with a new place:

- `git worktree add <folder> <branch>`, `git worktree remove <folder>` and `git rm .grugops/install.json` are now run by an agent in Workflow 05 too. The last one runs on a ticket's own branch, in the folder where the agent takes `<target>` in. It deletes the tracked copy there. The person's own file is in the main checkout.
- `git ls-files .grugops/install.json` reads. An agent now runs it in Workflow 05 too.
- A human runs `git worktree add <folder> <target>` and `git worktree remove <folder>` in the answer on a deleted integration branch, with the merge that stood there before. They no longer run the `git fetch` of case (d) before that merge.

What differs from the list that the plan expected:

- `git switch --no-overwrite-ignore ...` was not on it. Plan 51-33 added the option, because git replaces an ignored file without a word.
- "A ticket's own worktree keeps its branch" (plan 51-34) adds no command. It takes one away: such a ticket is not opened in the main checkout, where git would refuse it.
- "Skip the rest when the file is neither here nor staged" (the item that plan 51-34 took over from 51-33, commits 285fdc7c and cabf3f99) adds no command either. It widens when five of them run: `git ls-files`, `git ls-tree` on `HEAD`, `git rm -f --cached`, `git restore --staged` and `git check-ignore` now also run when the record is staged and its file is gone from the folder. Those of them that write change the index only.

**No added command changes the remote, pushes, merges on the host, or names `pr_base` as something to write.** The older push commands stand on some changed lines and did not change. A push of a ticket that committed the record itself still carries that commit to the host.

## Manual checks for the phase UAT

Status of both: **open**. No agent ran them, and no result is written here. The steps stand in `51-14-CLOSING.md` under the same heading.

## New since the fifth gap round

**No answer is needed to go on.** The full test run found nothing. "The record" is `.grugops/install.json`, the installer's file with your machine's paths.

### What changed for you

- G-51-05 (WR-14): you ran `git add -A` before the agent started. The setup now keeps the record out of its commits, and a folder without a commit no longer gets stuck.
- T-51-175: an agent opens a ticket branch from before the setup in your folder only after that branch lost the record. Your file stays.
- WR-15: an agent no longer commits while no branch is checked out.
- WR-16: you can keep the work of an integration branch that was deleted on the host. The commands no longer start with a fetch.
- W-5: before each commit an agent checks that the record is not in it, also in an older project.

### Four facts to know

- A path of your machine that an earlier commit published stays in the history.
- A ticket that committed the record itself keeps that commit. A landing with `ff` or `merge` carries the old paths to the host. `squash` does not, unless the ticket's branch was pushed.
- You staged files in a folder without a commit: after the setup they are unstaged. Every file stays. Where a staged text differed, the agent saved a copy and tells you where.
- The commit guard looks at the index, so `git commit -a` on a tracked record goes past it and can publish the paths.

### Settled

- Olger accepted T-51-SC by name on 2026-12-30 (AR-51-02), so it no longer waits.
- T-51-175 was fixed by a text and not accepted. The next security audit decides whether it closes.

### Choices nobody has ruled on

- PA-27: in a folder without a commit the agent unstages your files itself, after it saved the texts that differ. Other choice: it stops and asks you first.
- PA-28: an agent goes on with its own rebase, although no branch is checked out then. Other choice: it aborts every such rebase and merges.
- PA-29: an agent that meets the record in the index also adds the ignore line, so a ticket can carry that line. Other choice: it only leaves the record out, and you add the line; until then no ticket lands from that folder.
- PA-30: the agent brings an older branch up to date itself, in a new folder. Other choice: it stops, and you do it.
- PA-31: the agent takes the record out of a ticket that committed it. Other choice: the ticket's owner decides.
- PA-7 to PA-26 are open as before, see `51-32-CLOSING.md`.

### Open limits of this round

The rule on older branches is a text that an agent follows. Git does not stop the switch. You can still lose your record or work:

- A host tool that checks out an old branch by itself replaces your record.
- A merge is in progress on an older branch, and you run `git merge --abort`: git puts the old copy over your record.
- Two branches track the record with different texts: each switch replaces it. The other text is in a commit.
- With `fetch.prune`, any fetch before your merge removes the last copy of a deleted integration branch's work.
- A branch that tracks another file you ignore replaces that file, as before.
- Nobody asks when only `<target>` tracks the record, or when another workflow cuts a branch from an older commit.
- Under `trunk`, a conflicted merge can keep an older text of a record that somebody committed.

An agent gets stuck in a merge that began without a branch. When `.grugops/` held only the record, the folder is gone after the switch, and the file waits where the agent moved it.

### Still open, not part of this round

- IN-02 and IN-03: a held ticket can need a second word after a squash, and an answer at setup is lost when nobody makes the first commit.
- W-4: a ticket's file name reaches a command unchecked. W-6: the guard reads a default branch that can be old. The rest of W-2: a clone with an old `main` can push it back to a host that renamed it.
- Threats waiting for a human: T-51-83, T-51-13, T-51-109.
- R-51-45, R-51-61, R-51-64, and the two manual checks for the phase UAT.
- The other older points stand in `51-32-CLOSING.md`.
