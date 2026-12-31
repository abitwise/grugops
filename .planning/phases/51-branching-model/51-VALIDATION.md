---
phase: "51"
slug: "branching-model"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-26"
---

# Phase 51 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Source: 51-RESEARCH.md § Validation Architecture.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.1.8 |
| **Config file** | `vitest.config.ts` (`fileParallelism: false`, one worker) |
| **Quick run command** | `npx vitest run <named files>` (one vitest process at a time) |
| **Full suite command** | `npx vitest run --exclude '**/scripts/e2e/**'` (compare failures by test name against a baseline; a full `/tmp` quota gives false failures) |
| **Estimated runtime** | full: 49 minutes in the last closing run; quick: under 120 s for each file named for a requirement, except `install/install.test.ts` with 218 s |

---

## Sampling Rate

- **After every task commit:** the named test files for the changed surface; after a `.ts` edit also `npm run build`, `npm run typecheck` and `npm run freshness`
- **After every plan wave:** the guard commands in 51-RESEARCH.md § Guards and what trips them, then the full suite once
- **Before `/gsd-verify-work`:** full suite green, or every failure matched by name to the baseline
- **Max feedback latency:** 180 seconds per named file (`testTimeout` in `vitest.config.ts`)

---

## Per-Requirement Verification Map

**Source of every result.** The report `/var/tmp/grugops-w51/closing-gap5.json` of the closing run after the fifth gap round (`51-35-CLOSING.md`): 17421 tests, 17401 passed, 0 failed, 20 skipped, on Linux. This audit read the results by test name and started no vitest. The run took place on e731c8c3. No file outside `.planning/` changed after 8198115b, so the results hold for this text. Against the run before it (`closing-gap4.json`, 17352 tests), no file has fewer tests. One test name is gone; `51-35-CLOSING.md` says which case took it over.

**What the tests show.** The product is mostly text. A text case pins sentences and their order. A git case runs the commands that the text gives, against a local remote or in a scratch repository. The git cases follow the text through helpers in the test file. Filters such as the one on branch names live in those helpers, and only the text cases tie them to the workflows. **No test shows that an agent follows the text.** That holds for BRANCH-02 to BRANCH-08 and TIDY-02.

| Requirement | Behavior | Test Type | Automated proof and result | Coverage | Status |
|-------------|----------|-----------|----------------------------|----------|--------|
| BRANCH-01 | Label table over `flow`, `merger`, `target`, `push_main`; each refusal names its keys; the validator prints them | unit | `install/delivery.test.ts`, cases of "BRANCH-01": 71 of 71. `scripts/validate.test.ts`: 325 of 325. `scripts/config-governance-consistency.test.ts`: 31 of 31 | COVERED | ✅ green |
| BRANCH-02 | `pr_base` rules (equal to `target`, letter case, `heads/`, `grugops/`); Workflow 05 step 8 keeps `model`, `pr_base` and `target` | unit + text | `install/delivery.test.ts`: 189 of 189, with the refusal of two names that git cannot hold together ("51-IN-01", six cases there and one in `scripts/validate.test.ts`). `scripts/flow-guidance-text.test.ts`, "plan 51-04; BRANCH-02": 13 of 13. The branch without a written `target` (51 D-25): cases of "51-CR-01", 12 git, 23 text. The same rule after the host changed ("51-WR-07", "51-W-2"): 12 git, 5 text, 1 guide. The commit guard names the host's default branch ("51-WR-09"): 2 git, 1 text. A written `target` that breaks the name rule stops the run ("51-WR-13"), see BRANCH-06. No commit while no branch is checked out ("51-WR-15"): 3 git, 1 text | COVERED | ✅ green |
| BRANCH-03 | The floor met, not met and `UNKNOWN - verify`; merge methods; linear history from both sources; output without the flag unchanged; the checks stand before every push | unit (`gh` stand-in) + text + git fixture | `scripts/runnable-ref/host-protection.test.ts`, "--pr-base": 59 of 59. `scripts/runnable-ref/host-protection-floor.test.ts`: 141 of 141. `scripts/flow-guidance-text.test.ts`, "plan 51-05; BRANCH-03": 27 of 27. A new clone makes its integration branch first: git cases of "51-WR-03", 8 of 8. No branch from an old copy ("51-WR-07"), and no local `main` from the remote under the model without a `target` ("51-W-2"). No live host answered | COVERED | ✅ green |
| BRANCH-04 | One pull request from a frozen batch branch; the look for an open one first; a move only on a human's word; no agent merges it | text + git fixture | `scripts/flow-guidance-text.test.ts`, "plan 51-07": 39 of 39, "plan 51-09; D-08": 6 of 6. `scripts/integration-branch-git.test.ts`: 296 of 296. The batch after a merge on the host: "51-WR-02", 3 git and 3 text. A merged held ticket is not the word for the batch: "51-WR-05", 2 git and 2 text. The next batch number counts exact names only: "51-W-1", one git case and a text case. The `gh` commands are pinned as text and never ran. Their JSON fields were checked in the installed `gh` (`gh pr view --json`, offline) by the audit of 2026-12-28 | COVERED | ✅ green |
| BRANCH-05 | Fast-forward after a merge commit; refusal after a squash or new tickets; no reset, no force push | text + git fixture | `scripts/flow-guidance-text.test.ts`, "after the merge": 10 of 10. `scripts/integration-branch-git.test.ts`: 296 of 296, among them the seven cases of "51-WR-01" on a conflict that stays resolved when the base moves again. An existing integration branch that tracks the installer's record (G-51-04, "51-WR-11"): the branch moves by a fast-forward or by a human's commit only, 17 git, 7 text. A branch from before the setup that tracks the record takes the integration branch in outside the person's folder ("51-T-175"): 30 git, 2 text. The work of a deleted integration branch stays ("51-WR-16"): 5 git, 1 text | COVERED | ✅ green |
| BRANCH-06 | The base's copy as third input; a missing or invalid copy reads as the default posture and stops the landing | text + git fixture | `scripts/flow-guidance-text.test.ts`, "BRANCH-02, BRANCH-06": 20 of 20, "R-51-08": 5 of 5. `scripts/integration-branch-git.test.ts`, the lookup cases, in the 296. A pushed branch with shell text in its name does not count as a base ("51-W-1"). A `target` or `pr_base` from a branch's copy that breaks the name rule reaches no command ("51-WR-13"): 3 git, 1 text | COVERED | ✅ green |
| BRANCH-07 | Body built again for each batch and move; configuration and CI first, then tickets, verdict ids, trace refs | text + git fixture | `scripts/flow-guidance-text.test.ts`, "BRANCH-07": 2 of 2. `scripts/integration-branch-git.test.ts`, "T-51-36", in the 296 | COVERED | ✅ green |
| BRANCH-08 | Workflow 00 asks for the model, with defaults and the `develop` check; Workflow 01 asks the same question; the answer becomes a `decision` note | text | `scripts/flow-guidance-text.test.ts`, "plan 51-09; D-18": 9 of 9, and "47.1-08": 14 of 14. A repository with no commit yet ("51-CR-01", one git case) and the installer's files in the pull request of the setting ("51-WR-04", 2 git and 3 text). A setup without an answer ("51-WR-08"): 4 git, 2 text. A folder without a commit continues the commits of the remote ("51-WR-10"): 7 git, 1 text. Files staged before the agent started ("51-WR-14", G-51-05): 20 git, 1 text. No commit holds the record in a project set up earlier ("51-W-5"): 5 git, 1 text | COVERED | ✅ green |
| BRANCH-09 | Host setup per model; solo-owner limit; ask rules for pushes to `pr_base` | unit + installer + text | Rules: `install/checkpoint-ask-rules.test.ts`, "integration-branch model": 9 of 9; `install/install.test.ts`, the six ask-rule cases of this model, uninstall included: 6 of 6. Guide: `scripts/install-docs.test.ts`: 114 of 114, of them "plan 51-10" 35 of 35, with the two "BRANCH-09:" cases that close the gaps below, and one case each for "51-WR-03" and "51-WR-04". The installer's record stays out of git ("51-WR-06"): 9 git, 2 text, 1 guide; from the first commit on ("51-W-3"): 1 git; after every answer ("51-WR-12"): 20 git, 4 text, 1 guide; with an older integration branch that tracks it ("51-WR-11"): 1 guide, and the cases under BRANCH-05 | COVERED | ✅ green |
| TIDY-02 | Who fills the held stack item and how it is recorded; the plan file is drafted before anything is written into it; the stop count | text | `scripts/flow-guidance-text.test.ts`, "plan 45-15": 9 of 9. `scripts/checkpoints.test.ts`: 119 of 119 | COVERED | ✅ green |

The first gap round (30 items of `51-14-RULINGS.md`): the audit of 2026-12-28 found at least one passing case for each item, and no such case is gone. The second gap round (plans 51-22 to 51-26): each of the seven review findings (51-CR-01, 51-WR-01 to 51-WR-05, 51-IN-01) has cases that carry its id, and all of them passed. The third gap round (plans 51-27 to 51-29): each of its five items (51-WR-06, 51-WR-07, 51-WR-08, 51-W-1, 51-W-2) has cases that carry its id, and all of them passed. The fourth gap round (plans 51-30 to 51-32): each of its six items (G-51-04 with 51-WR-11, 51-W-3, 51-WR-09, 51-WR-10, 51-WR-12, 51-WR-13) has cases that carry its id, and all of them passed. The fifth gap round (plans 51-33 to 51-35): each of its five items (G-51-05 with 51-WR-14, T-51-175 as 51-T-175, 51-WR-15, 51-WR-16, 51-W-5) has cases that carry its id, and all of them passed. Some conditions of these git cases are coded in the helpers; the text cases tie them to the sentences. Counts per id are of titles that start with it. The changelog sentences on 51-WR-07 and 51-WR-08 have no test of their own; the plans checked them once, inline.

**One addition to the closing records.** For BRANCH-08, `51-21-CLOSING.md` and `51-26-CLOSING.md` cite only "plan 51-09; D-18". Those nine cases check neither Workflow 01 nor the way the note is recorded. The cases of "47.1-08" do, among them "Workflow 01 step 7 points at Workflow 00 step 12" and "records a `human:<name>` decision note".

**Skipped tests.** None of the 20 belongs to a requirement of this phase: 13 in `scripts/frontmatter.test.ts` and 1 in `scripts/context-io.test.ts` need a YAML loader, 5 in `scripts/compactor.test.ts` are cases of its mutation sweep, and 1 in `install/install.test.ts` is the retired comparison of the shell and Node installers.

---

## Open Gaps

None. The two gaps of the audit of 2026-12-28, both on BRANCH-09, are closed by plan 51-25 (commit 1865416c). Both cases stand in `scripts/install-docs.test.ts` and passed in the closing run. They passed again in the closing runs after the third, the fourth and the fifth gap round.

| # | What had no test | Case that holds it now | Would it fail without the text? |
|---|------------------|------------------------|---------------------------------|
| 1 | The host setup for `github-flow` | "BRANCH-09: the github-flow part names the protected branch, and status checks when an agent merges" | Yes. It asks for three sentences in order inside the `github-flow` part only. Each stands there exactly once, so taking one out, or emptying the part, fails it |
| 2 | The sentence that the ask rules still cover a push that names `delivery.pr_base` | "BRANCH-09: the ask-rule part says that force pushes and pushes that name the base still prompt" | Yes. It asks for two phrases in order inside the ask-rule part. Each stands there exactly once. It does not pin the words between them, the list of force flags |

This audit judged this from the assertions and from a count of each phrase in the guide. It ran no test. `51-GAP-FIXES.md` records that plan 51-25 took each of the five texts out in a clean clone and that the case failed each time.

---

## Per-Task Verification Map

A task is green when every test file it names passed in the closing run and its guards exited 0 there. The inline text checks of the plans ran once, per the summaries. The audits ran again only the ones of the document and record tasks, marked "again". A row of an earlier round keeps the result of its own audit; the test files it names had no failure in the last closing run.

| Task ID | Wave | Requirement | Automated Command | Status |
|---------|------|-------------|-------------------|--------|
| 51-01-01 | 1 | BRANCH-01, BRANCH-02 | `npx vitest run install/delivery.test.ts scripts/validate.test.ts scripts/config-governance-consistency.test.ts` | ✅ green |
| 51-01-02 | 1 | BRANCH-01, BRANCH-02 | `npx vitest run install/delivery.test.ts scripts/validate.test.ts scripts/config-governance-consistency.test.ts`, typecheck | ✅ green |
| 51-01-03 | 1 | all (baseline) | `51-clean-check.sh` with three guards; the baseline file | ✅ green |
| 51-02-01 | 2 | BRANCH-03 | `npx vitest run scripts/runnable-ref/host-protection.test.ts scripts/runnable-ref/host-protection-floor.test.ts scripts/runnable-ref/runnable-exit-contract.test.ts scripts/nonblocking-reader-parity.test.ts` | ✅ green |
| 51-02-02 | 2 | BRANCH-03 | `npx vitest run scripts/runnable-ref/host-protection.test.ts scripts/runnable-ref/host-protection-floor.test.ts scripts/runnable-ref/runnable-exit-contract.test.ts scripts/nonblocking-reader-parity.test.ts`, `freshness:runnable-embeds` | ✅ green |
| 51-03-01 | 3 | BRANCH-09 | `npx vitest run install/checkpoint-ask-rules.test.ts install/delivery.test.ts` | ✅ green |
| 51-03-02 | 3 | BRANCH-09 | `npx vitest run install/checkpoint-ask-rules.test.ts install/installer-dry-run.test.ts install/message-references.test.ts install/closing-claims.test.ts install/uninstall-removal.test.ts install/settings-json-provenance.test.ts`, then `install/install.test.ts` | ✅ green |
| 51-03-03 | 3 | BRANCH-09 | `node ask-probe/run-ask-cases.mjs`: 92 of 92 rows on 2026-12-27 (`51-ASK-RULE-EVIDENCE.md`); only a comment of the rule file changed since | ✅ green |
| 51-04-01 | 4 | BRANCH-05 | `npx vitest run scripts/integration-branch-git.test.ts scripts/check-platform-shapes.test.ts` | ✅ green |
| 51-04-02 | 4 | BRANCH-02, BRANCH-06 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts scripts/checkpoints.test.ts scripts/check-imperative-lexicon.test.ts`, two guards | ✅ green |
| 51-05-01 | 5 | BRANCH-03 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts scripts/checkpoints.test.ts`, three guards | ✅ green |
| 51-05-02 | 5 | BRANCH-03, BRANCH-05 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts`, three guards | ✅ green |
| 51-06-01 | 6 | BRANCH-03 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts scripts/check-imperative-lexicon.test.ts`, two guards | ✅ green |
| 51-06-02 | 6 | BRANCH-02, BRANCH-03 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/config-governance-consistency.test.ts scripts/board-model.test.ts`, two guards | ✅ green |
| 51-06-03 | 6 | BRANCH-04 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts scripts/checkpoints.test.ts`, three guards | ✅ green |
| 51-07-01 | 7 | BRANCH-03, BRANCH-04, BRANCH-07 | `npx vitest run scripts/flow-guidance-text.test.ts` | ✅ green |
| 51-07-02 | 7 | BRANCH-04, BRANCH-05, BRANCH-07 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts` | ✅ green |
| 51-08-01 | 8 | BRANCH-04, BRANCH-05, BRANCH-07 | twelve test files, among them `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts scripts/kit-model.test.ts scripts/checkpoints.test.ts`, two freshness checks | ✅ green |
| 51-08-02 | 8 | BRANCH-04 | `npx vitest run scripts/check-diff-disposition.test.ts scripts/generate-safety-surface.test.ts scripts/check-banned-claims.test.ts`, all guards in a clean clone | ✅ green |
| 51-09-01 | 9 | BRANCH-03, BRANCH-08 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/check-imperative-lexicon.test.ts`, three guards | ✅ green |
| 51-09-02 | 9 | TIDY-02 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/checkpoints.test.ts scripts/kit-model.test.ts`, three guards | ✅ green |
| 51-09-03 | 9 | BRANCH-04 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/check-kit-refs.test.ts`, three guards | ✅ green |
| 51-10-01 | 10 | BRANCH-09 | `npx vitest run scripts/install-docs.test.ts scripts/runnable-ref/host-protection.test.ts install/host-entry-docs.test.ts install/host-tools-prose.test.ts`, `check-claim-anchors` | ✅ green |
| 51-10-02 | 10 | BRANCH-03, BRANCH-09 | `npx vitest run scripts/audit-model.test.ts scripts/generate-guarantees.test.ts scripts/floor-invariance.test.ts`, three freshness checks | ✅ green |
| 51-11-01 | 11 | BRANCH-02 to BRANCH-06 | form check of `51-11-RED-TEAM.md` (again, exit 0) | ✅ green |
| 51-11-02 | 11 | BRANCH-02 to BRANCH-06 | form check of `51-11-RED-TEAM.md` (again, exit 0) | ✅ green |
| 51-12-01 | 12 | BRANCH-03, BRANCH-04, BRANCH-06 | form check of `51-12-RED-TEAM.md` (again on its commit b6bc05f5, exit 0; task 2 then filled the part that had to be empty) | ✅ green |
| 51-12-02 | 12 | BRANCH-03, BRANCH-04, BRANCH-06 | form check of `51-12-RED-TEAM.md` (again, exit 0) | ✅ green |
| 51-13-01 | 13 | BRANCH-02 to BRANCH-07 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts scripts/runnable-ref/host-protection.test.ts install/delivery.test.ts install/checkpoint-ask-rules.test.ts`, guards | ✅ green |
| 51-13-02 | 13 | BRANCH-02 to BRANCH-07 | form check of `51-13-FIXES.md` (again, exit 0) | ✅ green |
| 51-14-01 | 14 | all | form check of `51-14-RULINGS.md`, the reply of a named human (again, exit 0) | ✅ green |
| 51-14-02 | 14 | all | comparison of `closing.json` with the baseline (again, exit 0), guards | ✅ green |
| 51-15-01 | 15 | BRANCH-05 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts`, two guards | ✅ green |
| 51-15-02 | 15 | BRANCH-02, BRANCH-06 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts`, two guards | ✅ green |
| 51-16-01 | 16 | BRANCH-02, BRANCH-03, BRANCH-09 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts scripts/install-docs.test.ts`, two guards | ✅ green |
| 51-16-02 | 16 | BRANCH-02, BRANCH-03 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts`, three guards | ✅ green |
| 51-17-01 | 17 | BRANCH-05 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts`, two guards | ✅ green |
| 51-17-02 | 17 | BRANCH-03, BRANCH-04 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts`, two guards | ✅ green |
| 51-18-01 | 18 | BRANCH-04, BRANCH-09 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts scripts/install-docs.test.ts`, two guards | ✅ green |
| 51-18-02 | 18 | BRANCH-05, BRANCH-09 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts scripts/install-docs.test.ts`, two guards | ✅ green |
| 51-18-03 | 18 | BRANCH-07, BRANCH-08 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/integration-branch-git.test.ts`, two guards | ✅ green |
| 51-19-01 | 19 | BRANCH-09 | `npx vitest run scripts/install-docs.test.ts scripts/integration-branch-git.test.ts install/checkpoint-ask-rules.test.ts`, two guards | ✅ green |
| 51-19-02 | 19 | BRANCH-09 | a test per gap item; guards in a clean clone | ✅ green |
| 51-20-01 | 20 | BRANCH-02 to BRANCH-09 | form check of `51-20-RED-TEAM.md` (again, exit 0) | ✅ green |
| 51-20-02 | 20 | BRANCH-02 to BRANCH-09 | form check of `51-20-RED-TEAM.md` (again, exit 0); vitest on the changed files; guards | ✅ green |
| 51-21-01 | 21 | all | comparison of `closing-gap.json` with the baseline (again, exit 0), guards in a clean clone | ✅ green |
| 51-21-02 | 21 | all | form check of the list for the human (again, exit 0) | ✅ green |
| 51-22-01 | 22 | BRANCH-02, BRANCH-03 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts`, three guards | ✅ green |
| 51-22-02 | 22 | BRANCH-03 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts scripts/runnable-ref/recover.test.ts`, two guards | ✅ green |
| 51-22-03 | 22 | BRANCH-02, BRANCH-03, BRANCH-09 | the test files that name the changed texts (41 at 3209f7dc), by `git grep` in the plan | ✅ green |
| 51-23-01 | 23 | BRANCH-05 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts`, two guards | ✅ green |
| 51-23-02 | 23 | BRANCH-04 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts`, two guards | ✅ green |
| 51-23-03 | 23 | BRANCH-03, BRANCH-04 | the test files that name the changed texts (33 at 3209f7dc), by `git grep` in the plan | ✅ green |
| 51-24-01 | 24 | BRANCH-02, BRANCH-08 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts scripts/config-governance-consistency.test.ts`, two guards | ✅ green |
| 51-24-02 | 24 | BRANCH-02 | build, `freshness`, typecheck, `npx vitest run install/delivery.test.ts install/checkpoint-ask-rules.test.ts scripts/validate.test.ts scripts/config-governance-consistency.test.ts install/message-references.test.ts` | ✅ green |
| 51-24-03 | 24 | BRANCH-02, BRANCH-08 | the test files that name the changed texts (25 at 3209f7dc), by `git grep` in the plan | ✅ green |
| 51-25-01 | 25 | BRANCH-08, BRANCH-09 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts scripts/install-docs.test.ts`, two guards | ✅ green |
| 51-25-02 | 25 | BRANCH-09 | the test files that name the changed texts (32 at 3209f7dc), by `git grep` in the plan | ✅ green |
| 51-26-01 | 26 | BRANCH-02 to BRANCH-05, BRANCH-08, BRANCH-09 | comparison of `closing-gap2.json` with `closing-gap.json` (again, exit 0), guards in a clean clone | ✅ green |
| 51-26-02 | 26 | BRANCH-02 to BRANCH-05, BRANCH-08, BRANCH-09 | checks of the review records and of the list for the human (again, exit 0) | ✅ green |
| 51-27-01 | 27 | BRANCH-02, BRANCH-03 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts`, three guards | ✅ green |
| 51-27-02 | 27 | BRANCH-04, BRANCH-06 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts`, two guards | ✅ green |
| 51-27-03 | 27 | BRANCH-02, BRANCH-08, BRANCH-09 | the test files that name the changed texts (48 per the summary), by `git grep` in the plan | ✅ green |
| 51-28-01 | 28 | BRANCH-08 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts`, three guards | ✅ green |
| 51-28-02 | 28 | BRANCH-09 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts scripts/install-docs.test.ts`, two guards; neighbour tests | ✅ green |
| 51-29-01 | 29 | BRANCH-02 to BRANCH-04, BRANCH-06, BRANCH-08, BRANCH-09 | comparison of `closing-gap3.json` with `closing-gap2.json` (again, exit 0), guards in a clean clone | ✅ green |
| 51-29-02 | 29 | BRANCH-02 to BRANCH-04, BRANCH-06, BRANCH-08, BRANCH-09 | checks of the review records and of the list for the human (again, exit 0) | ✅ green |
| 51-30-01 | 30 | BRANCH-05, BRANCH-09 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts`, three guards | ✅ green |
| 51-30-02 | 30 | BRANCH-05, BRANCH-08, BRANCH-09 | the same two files and `scripts/install-docs.test.ts`, two guards; the test files that name the changed texts (35 per the summary), by `git grep` in the plan | ✅ green |
| 51-31-01 | 31 | BRANCH-08, BRANCH-09 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts scripts/install-docs.test.ts`, three guards | ✅ green |
| 51-31-02 | 31 | BRANCH-08 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts`, three guards | ✅ green |
| 51-31-03 | 31 | BRANCH-02, BRANCH-06 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts`, three guards; neighbour tests (42 files per the summary) | ✅ green |
| 51-32-01 | 32 | BRANCH-02, BRANCH-05, BRANCH-06, BRANCH-08, BRANCH-09 | comparison of `closing-gap4.json` with `closing-gap3.json` (again, exit 0), guards in a clean clone (again, exit 0) | ✅ green |
| 51-32-02 | 32 | BRANCH-02, BRANCH-05, BRANCH-06, BRANCH-08, BRANCH-09 | checks of the review records and of the list for the human (again, exit 0) | ✅ green |
| 51-33-01 | 33 | BRANCH-08 | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts`, three guards | ✅ green |
| 51-33-02 | 33 | BRANCH-02, BRANCH-08 | the same two files, three guards; neighbour tests (44 files per the summary) | ✅ green |
| 51-34-01 | 34 | BRANCH-05, BRANCH-06, BRANCH-08 | the same two files, three guards | ✅ green |
| 51-34-02 | 34 | BRANCH-08 | the same two files, three guards; neighbour tests (44 files per the summary) | ✅ green |
| 51-35-01 | 35 | BRANCH-02, BRANCH-05, BRANCH-06, BRANCH-08 | comparison of `closing-gap5.json` with `closing-gap4.json` and the check of the closing record (again, exit 0); guards in a clean clone, per the summary | ✅ green |
| 51-35-02 | 35 | BRANCH-02, BRANCH-05, BRANCH-06, BRANCH-08 | checks of the review records and of the list for the human (again, exit 0) | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky or gap*

---

## Wave 0 Requirements

- [x] `scripts/integration-branch-git.test.ts` — temporary bare remote: the upstream trap, squash against merge commit, sync landing, batch fast-forward and rejection; portable to Windows (BRANCH-04, BRANCH-05). The phase files record no Windows run of it
- [x] gh stub cases for `allow_merge_commit`, `allowed_merge_methods`, `required_linear_history` and `merge_queue` (BRANCH-03)
- [x] The ask-rule probe re-run as phase evidence, built from the committed 33.1 harness (BRANCH-09)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| A human merges a real integration pull request with a merge commit, and the integration branch then fast-forwards | BRANCH-04, BRANCH-05 | An agent never merges it; it needs a protected base on a real git host | In a scratch GitHub repository with the D-01 floor on `pr_base`: land two tickets, let the agent open the batch pull request, merge it as a human, then let the agent sync |
| The ask rules prompt in an interactive session | BRANCH-09 | The prompt appears only in a live interactive session | Install with `integration-branch`, then try an ordinary push, a force push and a push naming `pr_base` against a local bare remote |

Both rows are open. They belong to the phase UAT, and their steps stand in `51-14-CLOSING.md`.

**Not tested anywhere:** whether an agent follows the workflow text; any answer of a live git host; a `.grugops` that is a link; an ignore rule that only one machine has; the three states without a landing record that `51-29-CLOSING.md` names as open. T-51-175 has cases now, but the rule is a text, and git does not stop the switch. The limits that `51-35-CLOSING.md` and `51-34-SUMMARY.md` name stand, among them a host tool that checks out an old branch, `git merge --abort` by hand on an older branch, two branches that track the record with different texts, and a fetch with `fetch.prune` before the human's merge. The end-to-end tests under `scripts/e2e/` were not part of the closing run. No file there names the model, and the phase changed none of them.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references of the draft
- [x] No watch-mode flags
- [ ] Feedback latency < 180s per named file: not met by `install/install.test.ts`, which took 218 s in the last closing run. Every other test file named above for a requirement stayed under it. In the same run `install/installer-write-set.test.ts` took 473 s and `install/ledger-provenance.test.ts` 239 s; no requirement row names them
- [x] `nyquist_compliant: true` set in frontmatter: all ten requirements are covered. The two manual rows are open, and the limits above stand

**Approval:** audited 2026-12-28 at 1ba540da (nine of ten requirements covered, BRANCH-09 in part) and again 2026-12-29 at 06c2e6b6 after the second gap round (ten of ten covered), and 2026-12-30 at 5b2240f4 after the third gap round (ten of ten covered), at 8462bafb after the fourth (ten of ten covered) and 2026-12-31 at c965c121 after the fifth (ten of ten covered), each time by an agent run. Not a named human's acceptance.

## Validation Audit 2026-12-28

| Metric | Count |
|---|---|
| Gaps found | 2 |
| Resolved | 0 |
| Escalated | 0 |

## Validation Audit 2026-12-29

| Metric | Count |
|---|---|
| Gaps found | 2 |
| Resolved | 2 |
| Escalated | 0 |

## Validation Audit 2026-12-30

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |

## Validation Audit 2026-12-31

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
