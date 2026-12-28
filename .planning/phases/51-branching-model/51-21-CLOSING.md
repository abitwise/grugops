# Phase 51: the closing run after the gap round

What passed and what failed on the text that ships after plans 51-15 to 51-20, compared by file and full test name with `51-BASELINE.md`. The run in `51-14-CLOSING.md` came before those plans and proves nothing about their text.

- commit: b154c10cc469ed35df83483b551a1207c1de7df0, the last one that changed a file outside `.planning/`
- the run took place on fea2ad8c85f49adb536c42167290c41b091a079f, which differs from it only inside `.planning/`
- where it ran: a clean clone made by `51-clean-check.sh`, with the repository's node_modules folder linked, as for the baseline
- versions: vitest 4.1.8, Node v26.14.0, git 2.53.0, on Linux
- date: 2026-12-28
- One vitest process with one worker ran, beside vitest runs of the user's other projects. The user allowed that for this phase, behind a check of the CPU temperature.

## Full suite

Command: `npx vitest run --exclude '**/scripts/e2e/**' --reporter=json --outputFile.json=/var/tmp/grugops-w51/closing-gap.json`, with `TMPDIR=/var/tmp/grugops-w51`.

- started 2026-12-28T00:37:25Z, ended 2026-12-28T01:25:39Z, exit code 0

| | Baseline | Plan 51-14 | This run |
|---|---|---|---|
| test files | 170 | 171 | 171 |
| tests | 16703 | 17070 | 17171 |
| passed | 16683 | 17050 | 17151 |
| failed | 0 | 0 | 0 |
| skipped | 20 | 20 | 20 |

A script read these numbers and the lists below from the JSON report. The end-to-end tests under `scripts/e2e/` were not part of the run.

Skipped tests: install/install.test.ts (1), scripts/compactor.test.ts (5), scripts/context-io.test.ts (1), scripts/frontmatter.test.ts (13).

## New failing tests

none

## Failing before and after

none

## Fewer tests than before

none

Compared with the run of plan 51-14, no file has fewer tests either. The gap round gave four cases a new name, because their sentence or command changed. No other name of that run is missing.

## Files with more tests than before

| Test file | Baseline | Plan 51-14 | This run |
|---|---|---|---|
| install/checkpoint-ask-rules.test.ts | 16 | 25 | 25 |
| install/delivery.test.ts | 116 | 183 | 183 |
| install/install.test.ts | 536 | 542 | 542 |
| install/installer-dry-run.test.ts | 23 | 24 | 24 |
| scripts/audit-model.test.ts | 129 | 131 | 131 |
| scripts/flow-guidance-text.test.ts | 431 | 556 | 605 |
| scripts/install-docs.test.ts | 79 | 96 | 105 |
| scripts/integration-branch-git.test.ts | new file | 76 | 119 |
| scripts/runnable-ref/host-protection.test.ts | 531 | 590 | 590 |
| scripts/validate.test.ts | 319 | 324 | 324 |

## Guards

They ran one after another in a clean clone of the same commit, in one command that stops at the first exit code other than 0. The command ended with 0, so each of them did. "In the baseline" says whether `51-BASELINE.md` lists the guard; it lists exit code 0 for each of those.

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
| freshness | no | 0 |
| freshness:catalog | yes | 0 |
| freshness:adapters | yes | 0 |
| freshness:guarantees | yes | 0 |
| freshness:hook-manifest | yes | 0 |
| freshness:runnable-embeds | no | 0 |
| freshness:host-entries | no | 0 |
| freshness:skill-twins | no | 0 |
| check:build-parity | no | 0 |
| typecheck | no | 0 |
| validate-agent-factory | no | 0 |

The same command found that the user's own untracked file is not committed. It also found that the role files, the role budget in `scripts/check-foundation-guards.ts`, `package.json`, `package-lock.json` and `CLAUDE.md` are the same as at 5b038207, before the phase.

## Proof per requirement

What proves each requirement, and its result in this run. The last column names the items of the gap round, and the later findings of plan 51-20, that changed the requirement's text. A case that carries several ids counts once for each id. Each number was read from the report of this run.

| Requirement | Plans | Proof and result | Gap items that changed it |
|---|---|---|---|
| BRANCH-01 | 51-01 | `install/delivery.test.ts`, cases of "BRANCH-01": 65 of 65 passed; `scripts/validate.test.ts`, the whole file: 324 of 324 passed; `scripts/config-governance-consistency.test.ts`, the whole file: 31 of 31 passed | none. R-51-25 concerns a key that stands twice, and its fix left the validator as it was |
| BRANCH-02 | 51-01, 51-04, 51-06, 51-15, 51-16 | `install/delivery.test.ts`, cases of "BRANCH-02": 65 of 65 passed; `scripts/flow-guidance-text.test.ts`, cases of "plan 51-04; BRANCH-02": 13 of 13 passed | R-51-10, R-51-17, R-51-25, R-51-27: 7 of 7 cases with these ids passed |
| BRANCH-03 | 51-02, 51-05, 51-06, 51-13, 51-16, 51-17, 51-20 | `scripts/runnable-ref/host-protection.test.ts`, cases of "--pr-base": 59 of 59 passed; `scripts/runnable-ref/host-protection-floor.test.ts`, the whole file: 141 of 141 passed; `scripts/flow-guidance-text.test.ts`, cases of "plan 51-05; BRANCH-03": 27 of 27 passed; `scripts/flow-guidance-text.test.ts`, cases of "plan 51-13; R-51-02": 5 of 5 passed | R-51-18, R-51-23, R-51-52, R-51-60, R-51-65: 17 of 17 cases with these ids passed; R-51-60 changed a case with another name |
| BRANCH-04 | 51-06 to 51-09, 51-17, 51-18 | `scripts/flow-guidance-text.test.ts`, cases of "plan 51-07": 39 of 39 passed; `scripts/flow-guidance-text.test.ts`, cases of "plan 51-09; D-08": 6 of 6 passed; `scripts/integration-branch-git.test.ts`, the whole file: 119 of 119 passed | R-51-07, R-51-11, R-51-13, R-51-19, R-51-29, R-51-31: 20 of 20 cases with these ids passed |
| BRANCH-05 | 51-04, 51-05, 51-07, 51-15, 51-17, 51-18, 51-20 | `scripts/flow-guidance-text.test.ts`, cases of "after the merge": 9 of 9 passed; `scripts/integration-branch-git.test.ts`, the whole file: 119 of 119 passed | R-51-22, R-51-24, R-51-28, R-51-32, R-51-33, R-51-40, R-51-41, R-51-44, R-51-53, R-51-55, R-51-56, R-51-57, R-51-58, R-51-59, R-51-62, R-51-63: 34 of 34 cases with these ids passed; R-51-63 changed a case with another name |
| BRANCH-06 | 51-04, 51-13, 51-15 | `scripts/flow-guidance-text.test.ts`, cases of "BRANCH-02, BRANCH-06": 13 of 13 passed; `scripts/flow-guidance-text.test.ts`, cases of "R-51-08": 5 of 5 passed | R-51-26: 3 of 3 cases with these ids passed. R-51-25 and R-51-27 changed the same lookup; they stand at BRANCH-02 |
| BRANCH-07 | 51-07, 51-18, 51-20 | `scripts/flow-guidance-text.test.ts`, cases of "BRANCH-07": 2 of 2 passed | R-51-20, R-51-66: 6 of 6 cases with these ids passed; R-51-66 changed a case with another name |
| BRANCH-08 | 51-09, 51-18, 51-19 | `scripts/flow-guidance-text.test.ts`, cases of "plan 51-09; D-18": 9 of 9 passed | R-51-30, R-51-46: 3 of 3 cases with these ids passed. The setup question now names the exception for CI files (51-19) |
| BRANCH-09 | 51-03, 51-10, 51-14, 51-19 | `install/checkpoint-ask-rules.test.ts`, cases of "integration-branch model": 9 of 9 passed; `scripts/install-docs.test.ts`, cases of "plan 51-10": 26 of 26 passed; `install/install.test.ts`, the whole file: 541 of 542 passed, 1 skipped | R-51-14, R-51-15, R-51-16, R-51-42: 5 of 5 cases with these ids passed |
| TIDY-02 | 51-09 | `scripts/flow-guidance-text.test.ts`, cases of "plan 45-15": 9 of 9 passed; `scripts/checkpoints.test.ts`, the whole file: 119 of 119 passed | none |

**D-06, with its exception.** Agents land tickets on the integration branch with the gate and the agent code review: `scripts/flow-guidance-text.test.ts`, cases of "plan 51-05; BRANCH-03": 27 of 27 passed. The exception is the ruling of 2026-12-27 on R-51-52: a ticket that changes a CI file is merged by a named human. Its cases: `scripts/flow-guidance-text.test.ts`, cases of "plan 51-16; R-51-52, R-51-10": 5 of 5 passed; `scripts/integration-branch-git.test.ts`, cases of "51-16; R-51-52, R-51-10": 5 of 5 passed; `scripts/install-docs.test.ts`, cases of "R-51-52": 1 of 1 passed.

The text cases show what the workflows say, not that an agent follows them. The git cases ran against a local remote. Nothing in this phase ran against a live git host.

## Success criteria of the phase

| Criterion in ROADMAP.md | Proof in this run | Still open |
|---|---|---|
| 1. The model question, its note, and the validator's refusals | BRANCH-01, BRANCH-02 and BRANCH-08 above | no check |
| 2. The host floor before the first push | BRANCH-03 above, with a stand-in for `gh` | a live host, in manual check 1 |
| 3. One pull request from a frozen batch, merged by a human, then the sync | BRANCH-04, BRANCH-05 and BRANCH-07 above, and the batch that plan 51-20 played (`51-20-RED-TEAM.md`, not part of this run) | manual check 1 |
| 4. The third delivery input, and no landing that changes the model's keys | BRANCH-02 and BRANCH-06 above | no check; the assumption PA-16 touches it |
| 5. The setup guide with its limits, and the bootstrap texts | BRANCH-09 and TIDY-02 above | manual check 2 |

## Manual checks for the phase UAT

Status of both: **open**. No agent ran them, and no result is written here. The steps stand in `51-14-CLOSING.md` under the same heading. The programs that they call have not changed since that file was written: the installer, the ask rules, the reading of `delivery` and the host check (`git diff --quiet 5a4afc24 b154c10c` on these files, exit 0).
