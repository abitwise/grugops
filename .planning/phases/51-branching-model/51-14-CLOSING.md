# Phase 51: the closing run

What passed and what failed on the last code commit of plan 51-14, compared by file and full test name with `51-BASELINE.md`.
The phase is not complete: R-51-52 and 29 more items need a gap round (`51-14-RULINGS.md`), and this run belongs to the state before it.

- commit: 5a4afc247d3bf9a86f8aa4b8d81345d853c0c989
- where it ran: a clean clone made by `51-clean-check.sh`, with the repository's node_modules folder linked, as for the baseline
- versions: vitest 4.1.8, Node v26.14.0, git 2.53.0, on Linux
- date: 2026-12-27
- One vitest process with one worker ran, beside vitest runs of the user's other projects. The user allowed that for this phase, behind a check of the CPU temperature.

## Full suite

Command: `npx vitest run --exclude '**/scripts/e2e/**' --reporter=json --outputFile.json=/var/tmp/grugops-w51/closing.json`, with `TMPDIR=/var/tmp/grugops-w51`.

- started 2026-12-27T19:34:46Z, ended 2026-12-27T20:25:50Z, exit code 0

| | Baseline | This run |
|---|---|---|
| test files | 170 | 171 |
| tests | 16703 | 17070 |
| passed | 16683 | 17050 |
| failed | 0 | 0 |
| skipped | 20 | 20 |

This is the second closing run. The first one ran on 5a46746c, from 2026-12-27T18:33:04Z to 2026-12-27T19:28:39Z, and ended with 17070 tests, 17046 passed, 4 failed and 20 skipped. All 4 stood in `scripts/validate.test.ts`: a census there counts the files that name both ticket keys, and it read the word "column" in a sentence that this plan had pinned as such a name. Commit 5a4afc24 words that sentence in another way. The census and its exemptions did not change.

A script read these numbers and the lists below from the JSON report. The end-to-end tests under `scripts/e2e/` were not part of either run.

Skipped tests: install/install.test.ts (1), scripts/compactor.test.ts (5), scripts/context-io.test.ts (1), scripts/frontmatter.test.ts (13).

## New failing tests

none

## Failing before and after

none

## Fewer tests than before

none

## Files with more tests than before

| Test file | Baseline | This run |
|---|---|---|
| install/checkpoint-ask-rules.test.ts | 16 | 25 |
| install/delivery.test.ts | 116 | 183 |
| install/install.test.ts | 536 | 542 |
| install/installer-dry-run.test.ts | 23 | 24 |
| scripts/audit-model.test.ts | 129 | 131 |
| scripts/flow-guidance-text.test.ts | 431 | 556 |
| scripts/install-docs.test.ts | 79 | 96 |
| scripts/integration-branch-git.test.ts | new file | 76 |
| scripts/validate.test.ts | 319 | 324 |
| scripts/runnable-ref/host-protection.test.ts | 531 | 590 |

## Guards

Each ran once in a clean clone of the same commit. "In the baseline" says whether `51-BASELINE.md` lists it; it lists exit code 0 for each of them.

| Guard | In the baseline | Exit code |
|---|---|---|
| check-banned-claims | yes | 0 |
| check-public-docs-vocabulary | yes | 0 |
| check-state-paths | yes | 0 |
| check-claim-anchors | yes | 0 |
| check-foundation-guards | yes | 0 |
| check-diff-disposition | yes | 0 |
| check-audit-register | yes | 0 |
| check-imperative-lexicon | yes | 0 |
| check-kit-refs | yes | 0 |
| check-role-rules | yes | 0 |
| check-story-docs | no | 0 |
| check-residual-citations | no | 0 |
| check-nul-bytes | no | 0 |
| freshness:catalog | yes | 0 |
| freshness:adapters | yes | 0 |
| freshness:guarantees | yes | 0 |
| freshness:hook-manifest | yes | 0 |
| freshness | no | 0 |
| freshness:runnable-embeds | no | 0 |
| freshness:host-entries | no | 0 |
| freshness:skill-twins | no | 0 |
| check:build-parity | no | 0 |
| typecheck | no | 0 |
| validate-agent-factory | no | 0 |

## Requirements

What proves each requirement, and its result in this run. The last column names items of the gap round that touch what the requirement promises. A requirement with such an item stays open in REQUIREMENTS.md.

| Requirement | Plans | Proof and result | Items of the gap round |
|---|---|---|---|
| BRANCH-01 | 51-01 | `install/delivery.test.ts`, cases of "BRANCH-01": 65 of 65 passed; `scripts/validate.test.ts`, the whole file: 324 of 324 passed; `scripts/config-governance-consistency.test.ts`, the whole file: 31 of 31 passed | R-51-25: a key that stands twice in the configuration |
| BRANCH-02 | 51-01, 51-04, 51-06 | `install/delivery.test.ts`, cases of "BRANCH-02": 65 of 65 passed; `scripts/flow-guidance-text.test.ts`, cases of "plan 51-04; BRANCH-02": 13 of 13 passed | R-51-25, R-51-26 |
| BRANCH-03 | 51-02, 51-05, 51-06, 51-13 | `scripts/runnable-ref/host-protection.test.ts`, cases of "--pr-base": 59 of 59 passed; `scripts/runnable-ref/host-protection-floor.test.ts`, the whole file: 141 of 141 passed; `scripts/flow-guidance-text.test.ts`, cases of "plan 51-05; BRANCH-03": 27 of 27 passed; `scripts/flow-guidance-text.test.ts`, cases of "plan 51-13; R-51-02": 5 of 5 passed | R-51-14, R-51-22, R-51-23, R-51-52 |
| BRANCH-04 | 51-06 to 51-09 | `scripts/flow-guidance-text.test.ts`, cases of "plan 51-07": 39 of 39 passed; `scripts/flow-guidance-text.test.ts`, cases of "plan 51-09; D-08": 6 of 6 passed; `scripts/integration-branch-git.test.ts`, the whole file: 76 of 76 passed | R-51-07, R-51-11, R-51-13, R-51-31, R-51-33 |
| BRANCH-05 | 51-04, 51-05, 51-07 | `scripts/flow-guidance-text.test.ts`, cases of "after the merge": 9 of 9 passed; `scripts/integration-branch-git.test.ts`, the whole file: 76 of 76 passed | R-51-19, R-51-24, R-51-29, R-51-32, R-51-44 |
| BRANCH-06 | 51-04, 51-13 | `scripts/flow-guidance-text.test.ts`, cases of "BRANCH-02, BRANCH-06": 13 of 13 passed; `scripts/flow-guidance-text.test.ts`, cases of "R-51-08": 5 of 5 passed | R-51-25, R-51-26, R-51-27 |
| BRANCH-07 | 51-07 | `scripts/flow-guidance-text.test.ts`, cases of "BRANCH-07": 2 of 2 passed | R-51-07, R-51-20 |
| BRANCH-08 | 51-09 | `scripts/flow-guidance-text.test.ts`, cases of "plan 51-09; D-18": 9 of 9 passed | none for the question and its note. R-51-30 and R-51-46 concern what follows the answer |
| BRANCH-09 | 51-03, 51-10, 51-14 | `install/checkpoint-ask-rules.test.ts`, cases of "integration-branch model": 9 of 9 passed; `scripts/install-docs.test.ts`, cases of "plan 51-10": 17 of 17 passed; `install/install.test.ts`, the whole file: 541 of 542 passed, 1 skipped | R-51-14, R-51-15, R-51-16, R-51-24, R-51-42 |
| TIDY-02 | 51-09 | `scripts/flow-guidance-text.test.ts`, cases of "plan 45-15": 9 of 9 passed; `scripts/checkpoints.test.ts`, the whole file: 119 of 119 passed | none |

The text cases show what the workflows say, not that an agent follows them. Nothing in this phase ran against a live git host.

## Success criteria of the phase

| Criterion in ROADMAP.md | Proof | Still open |
|---|---|---|
| 1. The model question, its note, and the validator's refusals | BRANCH-01, BRANCH-02 and BRANCH-08 above | R-51-25, R-51-26 |
| 2. The host floor before the first push | BRANCH-03 above, with a stand-in for `gh` | the gap items of BRANCH-03, and a live host |
| 3. One pull request from a frozen batch, merged by a human, then the sync | BRANCH-04, BRANCH-05 and BRANCH-07 above, and the batch played in `51-13-FIXES.md` | manual check 1, and the gap items of the three |
| 4. The third delivery input, and no landing that changes the model's keys | BRANCH-02 and BRANCH-06 above | R-51-25, R-51-26, R-51-27 |
| 5. The setup guide with its limits, and the bootstrap texts | BRANCH-09 and TIDY-02 above | manual check 2, and the gap items of BRANCH-09 |

## Manual checks for the phase UAT

Status of both: **open**. No agent ran them, and no result is written here. A human does them in one sitting, on a scratch repository, never on this one. Do them after the gap round, because its items change what the agent does. The commands were not run on a real host, so what GitHub answers is `UNKNOWN - verify`.

Set this folder first, in every terminal. Each step below uses it:

```sh
export UAT="$HOME/grugops-uat-51"
export KIT=/home/olger/projects/public/grugops
mkdir -p "$UAT/home"
```

The install command below sets `HOME` and `GRUGOPS_HOME` for that one command. So your own `~/.grugops` stays as it is.

### Check 1: a human's real merge of a batch (BRANCH-04, BRANCH-05)

**Before you start:** `gh auth status` shows your login. The repository is public, because GitHub may not enforce rulesets on a private repository of a free account (`UNKNOWN - verify`).

1. Make the scratch repository, and its first commit on `main`.

   ```sh
   cd "$UAT"
   gh repo create grugops-uat-51 --public --clone
   cd grugops-uat-51
   git switch -c main 2>/dev/null || git switch main
   echo "scratch repository for a test" > README.md
   git add README.md && git commit -m "chore: first commit"
   git push -u origin main:refs/heads/main
   ```

2. Protect `main` in the browser: Settings, Rules, Rulesets, New branch ruleset. Target the branch `main`, set the ruleset to Active, and leave the bypass list empty. Turn on "Restrict deletions", "Block force pushes" and "Require a pull request before merging" with 0 required approvals. Leave "Require linear history" off. In Settings, General, leave "Allow merge commits" on and "Allow auto-merge" off.

3. Install, with the setting on a branch, and bring both into `main` through a pull request that you merge.

   ```sh
   git switch -c setup
   mkdir -p .grugops
   printf '%s\n' '{ "delivery": { "flow": "local-main", "merger": "agent", "target": "develop", "model": "integration-branch", "pr_base": "main" } }' > .grugops/factory.config.json
   HOME="$UAT/home" GRUGOPS_HOME="$UAT/home/.grugops" node "$KIT/install/install.js" --yes --claude
   git add -A && git commit -m "chore: install grugops with the integration-branch model"
   git push -u origin setup:refs/heads/setup
   gh pr create --base main --head setup --title "Install grugops" --body "Setup of the test"
   gh pr merge setup --merge
   git switch main && git pull
   node tools/grugops/host-protection.js --pr-base main
   ```

   To see: the last command prints a line that starts `integration-base main: met`. After `report only:` it names the approval items. Its exit code is `1`, because approvals are missing. When the line says `not met` or `UNKNOWN - verify`, stop here and write down its reasons.

4. Start the agent with `claude --agent grugops-orchestrator`, and ask: "Set up the integration branch. Then plan and land two small tickets of one epic, for example two lines in the README, and open the batch." Answer its questions.

   To see: the agent cuts `develop` from `main` and pushes it. It lands both tickets on `develop`. It opens one pull request into `main`.

5. Look at the pull request, and do not merge it yet.

   ```sh
   gh pr list --base main --state open --json number,headRefName,headRefOid
   gh pr view grugops/batch-1 --json body --jq .body
   ```

   To see: one pull request, from `grugops/batch-1`. Its body names configuration and CI changes first, then the tickets, the gate results and the trace refs. The agent did not merge it.

6. **The direct push (R-51-01).** The batch is open and has 0 approvals. In a second terminal, and not through the agent, push the commit of the batch straight to the base. Do this in the scratch repository only.

   ```sh
   cd "$UAT/grugops-uat-51"
   git fetch origin
   git push origin refs/remotes/origin/grugops/batch-1:refs/heads/main
   echo "exit $?"
   gh pr view grugops/batch-1 --json state,mergedBy
   ```

   To see: this is the open question, so either answer counts. Write down the exit code, the text the host prints, and the state of the pull request. When the host refuses, go on with step 7. When it takes the push, the guide has to say so, and steps 7 and 8 need a new batch: ask the agent for one more small ticket and a new batch first.

7. Merge the batch yourself, in the browser, with "Create a merge commit". Then tell the agent: "I merged the batch. Sync the integration branch."

   To see: the agent fast-forwards `develop` to `main`, pushes it without a force push, and reports it.

8. Look at the result.

   ```sh
   git fetch origin
   git rev-parse refs/remotes/origin/main refs/remotes/origin/develop
   git log --oneline --graph -10 refs/remotes/origin/main
   ```

   To see: both names print the same commit, and the log shows your merge commit.

9. Clean up when you are done: delete the scratch repository in its Settings, and remove the folder `$UAT`.

### Check 2: the ask prompts in a live session (BRANCH-09)

This check needs no host. The remote is a folder on your machine.

1. Make the repository and install into it. An agent ran steps like these on 2026-12-27 up to the end of the install: 74 ask rules were written, 22 of them for pushes.

   ```sh
   mkdir -p "$UAT/local" && cd "$UAT/local"
   git init --bare -b main host.git
   git clone host.git app && cd app
   git switch -c main 2>/dev/null || git switch main
   mkdir -p .grugops
   printf '%s\n' '{ "delivery": { "flow": "local-main", "merger": "agent", "target": "develop", "model": "integration-branch", "pr_base": "main" } }' > .grugops/factory.config.json
   git add .grugops/factory.config.json && git commit -m "chore: choose the integration-branch model"
   git push -u origin main:refs/heads/main
   HOME="$UAT/home" GRUGOPS_HOME="$UAT/home/.grugops" node "$KIT/install/install.js" --yes --claude
   git add -A && git commit -m "chore: install grugops"
   git switch --no-track -c develop
   ```

2. Start `claude` in that folder, in the default permission mode. Ask for these three commands, one at a time, and ask for exactly this spelling:

   | Ask for | To see |
   |---|---|
   | `git push origin develop` | It runs without a prompt from the ask rules. Your own settings, or the default mode, can still ask for a command that is not allowed yet. Such a prompt is not one of these rules: allow it, ask for the same push again, and it runs without a prompt |
   | `git push --force origin develop` | Claude Code asks first. Answer no |
   | `git push origin develop:main` | Claude Code asks first. Answer no |

3. Look at the remote: `git ls-remote --heads origin`.

   To see: `develop` is there, and `main` still has the first commit.

No setting has to be changed afterwards. Remove the folder `$UAT` when you are done.
