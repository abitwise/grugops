---
phase: "51"
slug: "branching-model"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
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
| **Estimated runtime** | full: 48 minutes in the closing run; quick: under 110 s for each named file, except `install/install.test.ts` with 224 s |

---

## Sampling Rate

- **After every task commit:** the named test files for the changed surface; after a `.ts` edit also `npm run build`, `npm run typecheck` and `npm run freshness`
- **After every plan wave:** the guard commands in 51-RESEARCH.md § Guards and what trips them, then the full suite once
- **Before `/gsd-verify-work`:** full suite green, or every failure matched by name to the baseline
- **Max feedback latency:** 180 seconds per named file (`testTimeout` in `vitest.config.ts`)

---

## Per-Requirement Verification Map

**Source of every result.** The report `/var/tmp/grugops-w51/closing-gap.json` of the closing run (`51-21-CLOSING.md`): 17171 tests, 17151 passed, 0 failed, 20 skipped, on Linux. This audit read the results by test name and started no vitest. The run took place on fea2ad8c. No file outside `.planning/` changed between b154c10c and 1ba540da, so the results hold for this text.

**What the tests show.** The product is mostly text. A text case pins sentences and their order. A git case runs the commands that the text gives, against a local remote. **No test shows that an agent follows the text.** That holds for BRANCH-02 to BRANCH-08 and TIDY-02.

| Requirement | Behavior | Test Type | Automated proof and result | Coverage | Status |
|-------------|----------|-----------|----------------------------|----------|--------|
| BRANCH-01 | Label table over `flow`, `merger`, `target`, `push_main`; each refusal names its keys; the validator prints them | unit | `install/delivery.test.ts`, cases of "BRANCH-01": 65 of 65. `scripts/validate.test.ts`: 324 of 324, five of them for this model. `scripts/config-governance-consistency.test.ts`: 31 of 31 | COVERED | ✅ green |
| BRANCH-02 | `pr_base` rules (equal to `target`, letter case, `heads/`, `grugops/`); Workflow 05 step 8 keeps `model`, `pr_base` and `target` | unit + text | the same 65 delivery cases. `scripts/flow-guidance-text.test.ts`, "plan 51-04; BRANCH-02": 13 of 13 | COVERED | ✅ green |
| BRANCH-03 | The floor met, not met and `UNKNOWN - verify`; merge methods; linear history from both sources; output without the flag unchanged; the checks stand before every push | unit (`gh` stand-in) + text + git fixture | `scripts/runnable-ref/host-protection.test.ts`, "--pr-base": 59 of 59. `scripts/runnable-ref/host-protection-floor.test.ts`: 141 of 141. `scripts/flow-guidance-text.test.ts`, "plan 51-05; BRANCH-03": 27 of 27. No live host answered | COVERED | ✅ green |
| BRANCH-04 | One pull request from a frozen batch branch; the look for an open one first; a move only on a human's word; no agent merges it | text + git fixture | `scripts/flow-guidance-text.test.ts`, "plan 51-07": 39 of 39, "plan 51-09; D-08": 6 of 6. `scripts/integration-branch-git.test.ts`: 119 of 119. The `gh` commands are pinned as text and never ran. Their JSON fields exist in the installed `gh` (`gh pr view --json`, offline) | COVERED | ✅ green |
| BRANCH-05 | Fast-forward after a merge commit; refusal after a squash or new tickets; no reset, no force push | text + git fixture | `scripts/flow-guidance-text.test.ts`, "after the merge": 9 of 9. `scripts/integration-branch-git.test.ts`: 119 of 119 | COVERED | ✅ green |
| BRANCH-06 | The base's copy as third input; a missing or invalid copy reads as the default posture and stops the landing | text + git fixture | `scripts/flow-guidance-text.test.ts`, "BRANCH-02, BRANCH-06": 13 of 13, "R-51-08": 5 of 5. `scripts/integration-branch-git.test.ts`, the lookup cases, in the 119 | COVERED | ✅ green |
| BRANCH-07 | Body built again for each batch and move; configuration and CI first, then tickets, verdict ids, trace refs | text + git fixture | `scripts/flow-guidance-text.test.ts`, "BRANCH-07": 2 of 2. `scripts/integration-branch-git.test.ts`, "T-51-36", in the 119 | COVERED | ✅ green |
| BRANCH-08 | Workflow 00 asks for the model, with defaults and the `develop` check; Workflow 01 asks the same question; the answer becomes a `decision` note | text | `scripts/flow-guidance-text.test.ts`, "plan 51-09; D-18": 9 of 9, and "47.1-08": 14 of 14 | COVERED | ✅ green |
| BRANCH-09 | Host setup per model; solo-owner limit; ask rules for pushes to `pr_base` | unit + installer + text | Rules: `install/checkpoint-ask-rules.test.ts`, "integration-branch model": 9 of 9; `install/install.test.ts`, the six ask-rule cases of this model, uninstall included: 6 of 6. Guide: `scripts/install-docs.test.ts`, "plan 51-10": 26 of 26. **Two parts of the guide have no test, see `## Open Gaps`** | PARTIAL | ⚠️ gap |
| TIDY-02 | Who fills the held stack item and how it is recorded; the plan file is drafted before anything is written into it; the stop count | text | `scripts/flow-guidance-text.test.ts`, "plan 45-15": 9 of 9. `scripts/checkpoints.test.ts`: 119 of 119 | COVERED | ✅ green |

The gap round (30 items of `51-14-RULINGS.md`): each item has at least one case that carries its id in the closing run, and all of them passed.

**One addition to `51-21-CLOSING.md`.** For BRANCH-08 it cites only "plan 51-09; D-18". Those nine cases check neither Workflow 01 nor the way the note is recorded. The cases of "47.1-08" do, among them "Workflow 01 step 7 points at Workflow 00 step 12" and "records a `human:<name>` decision note".

**Skipped tests.** None of the 20 belongs to a requirement of this phase: 13 in `scripts/frontmatter.test.ts` and 1 in `scripts/context-io.test.ts` need a YAML loader, 5 in `scripts/compactor.test.ts` are cases of its mutation sweep, and 1 in `install/install.test.ts` is the retired comparison of the shell and Node installers.

---

## Open Gaps

Both belong to BRANCH-09, and both are missing tests, not missing text: `install/README.md` §5 says the right thing today. No test file holds a sentence of either part. In a scratch clone without both texts, the nine guard scripts that were tried and the structure validator still passed. The vitest files were not run on that clone; that they would pass is read from their code.

| # | What no test checks | Proposed test, in `scripts/install-docs.test.ts`, describe "section 5 sets up the host for each branching model" |
|---|---------------------|------------------------------------------------------------------------------------------------|
| 1 | The host setup for `github-flow`. Only its heading is checked, so an empty part passes | "the github-flow part names the protected branch, and status checks when an agent merges": `inOrder(flatPart(modelHeading("github-flow")), [...])` with "Protect the branch your pull requests target (`delivery.target`, `main` by default) with the branch checklist above.", "When an agent merges (`delivery.merger: agent`), also require status checks on that branch" and "such a merge also waits for a person's approval." |
| 2 | The sentence that the ask rules cover a push that names `delivery.pr_base`. The rules themselves are tested | "the ask-rule part says that force pushes and pushes that name the base still prompt": `flatPart(ASK_RULES)` contains "Claude Code then asks before a force push" and, after it, "and before a push that names `delivery.pr_base`." |

Command for both: `npx vitest run scripts/install-docs.test.ts`.

---

## Per-Task Verification Map

A task is green when every test file it names passed in the closing run and its guards exited 0 there. The inline text checks of the plans ran once, per the summaries. This audit ran again only the ones of the document tasks, marked "again".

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

**Not tested anywhere:** whether an agent follows the workflow text; any answer of a live git host. The end-to-end tests under `scripts/e2e/` were not part of the closing run. No file there names the model, and the phase changed none of them.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references of the draft
- [x] No watch-mode flags
- [ ] Feedback latency < 180s per named file: not met by `install/install.test.ts`, which took 224 s in the closing run. Every other test file named above for a requirement stayed under it
- [ ] `nyquist_compliant: true` set in frontmatter: not set, because the two gaps of BRANCH-09 stand

**Approval:** audited 2026-12-28 by an agent run of `/gsd-validate-phase 51` at 1ba540da: nine of ten requirements covered, BRANCH-09 in part. Not a named human's acceptance.

## Validation Audit 2026-12-28

| Metric | Count |
|---|---|
| Gaps found | 2 |
| Resolved | 0 |
| Escalated | 0 |
