---
phase: 51-branching-model
fixed_at: 2026-12-30T23:50:45Z
review_path: .planning/phases/51-branching-model/51-REVIEW.md
iteration: 1
findings_in_scope: 3
fixed: 3
skipped: 0
status: all_fixed
---

# Phase 51: Code Review Fix Report

This report covers four rounds. The counts at the top are those of the fifth gap round, in which plans 51-33 and 51-34 fixed three findings. Their commit ids come from the table "Fixes of the fifth gap round" in `51-GAP-FIXES.md`, which also holds each attack before and after the fix, and what stays. "Fixed" means that the text changed and that the attack was repeated with git. No agent was seen to follow the new texts.

The gap G-51-05 of `51-VERIFICATION.md` is the gap behind WR-14. The same round fixed T-51-175 and W-5 of `51-SECURITY.md`. Neither is a review finding, so they have no entry here. Their rows are 51-T-175 and 51-W-5 in the same table.

IN-02 (D-29) and IN-03 (D-30) are out of scope and stay open.

## Fixed Issues

### WR-14: A record that is only staged reads as tracked, and the setup commits it

**Files modified:** `agent-factory/workflows/00-bootstrap-greenfield.md`
**Commit:** 371dbe4b, cabf3f99 (tests: 454f982f, 285fdc7c)
**Applied fix:** The setup asks `HEAD` beside the index. A record that is only staged leaves the index before any commit and is ignored, also when its file is gone from the folder. In a folder without a commit the agent saves the staged texts that no file holds, empties the index, and then the switch goes through.

### WR-15: The commit guard passes while no branch is checked out, and the new steps leave the folder in that state

**Files modified:** `agent-factory/_commit-convention.md`, `CHANGELOG.md`
**Commit:** e6ec5b0a (test: 11179a45)
**Applied fix:** The commit guard treats a folder without a checked-out branch like a protected branch. A repository without a commit and a rebase that the agent started on a working branch go on.

### WR-16: With a deleted integration branch that tracks the record, "as in case (d)" fetches first, and a pruning fetch removes the work it is to save

**Files modified:** `agent-factory/workflows/21-integration-branch.md`
**Commit:** 8198115b (test: 327b8f71)
**Applied fix:** Workflow 21 names the human's own commands for the work of a deleted integration branch in place of "as in case (d)", and says that they run no fetch before the merge. When one of the two copies tracks the record, they do it in a new folder.

**The five entries below are those of the fourth gap round.** The five findings were fixed by plans 51-30 and 51-31. Their commit ids come from the table "Fixes of the fourth gap round" in `51-GAP-FIXES.md`. That round also fixed W-3 of `51-SECURITY.md`, with the row 51-W-3 there.

### WR-09: The branch guard no longer protects the host's default branch when the remote also has a `main`

**Files modified:** `agent-factory/_commit-convention.md`, `CHANGELOG.md`
**Commit:** 7fe6316e (test: 3cc9202d)
**Applied fix:** The commit guard adds the repository's default branch to its protected set, read from the copy in this clone, also when work lands on another branch. The ticket's own working branch and a name that starts with `grugops/` do not count.

### WR-10: The first-commit question makes a `main` with no shared history when the remote already has commits

**Files modified:** `agent-factory/workflows/00-bootstrap-greenfield.md`, `CHANGELOG.md`
**Commit:** f7ee2393 (tests: 6fb3f431, 0130f349)
**Applied fix:** In a folder without a commit the setup asks each remote before it makes a branch or a commit. When a remote has commits, the working branch is cut from the fetched copy, and a human makes a first commit only when no remote has one.

### WR-11: The setup's own last step overwrites and deletes the installer's record when an existing `develop` tracks it

**Files modified:** `agent-factory/workflows/21-integration-branch.md`, `agent-factory/workflows/00-bootstrap-greenfield.md`, `install/README.md`, `CHANGELOG.md`
**Commit:** 9b83add7, 0452bf13 (tests: c2148d09, 0d4468b0)
**Applied fix:** Workflow 21 asks each branch whether it tracks the installer's record before anything moves, and it makes and moves the local integration branch without a checkout. When the fast-forward does not take the file out, a named human does it in a new folder, so the person's own file stays.

### WR-12: Under `github-flow`, `trunk` and without an answer, the unignored record is a missing check at the landing

**Files modified:** `agent-factory/workflows/00-bootstrap-greenfield.md`, `agent-factory/workflows/01-bootstrap-brownfield.md`, `install/README.md`, `CHANGELOG.md`
**Commit:** 1986ee9f (test: ce48b80d)
**Applied fix:** The setup settles the installer's record after every answer and without one, before its first commit: when git does not track the file, git ignores it, so it no longer stops the first landing. A file that git tracks already is taken out after the answer `integration-branch` only, and the guide tells the person how to do it under another model.

### WR-13: `pr_base` from the integration branch's own copy reaches `git fetch` without a check of the name

**Files modified:** `agent-factory/workflows/05-pr-quality-gate.md`, `agent-factory/workflows/21-integration-branch.md`
**Commit:** 7fe6316e (tests: 3cc9202d, 7a7b98ba)
**Applied fix:** A `target` or a `pr_base` that breaks the `target` rule of the config reference is a stop or a missing check, and no command holds it. That goes for the landing in Workflow 05 step 7 and for the setup in Workflow 21.

**The three entries below are those of the third gap round.** The three findings were fixed by plans 51-27 and 51-28. Their commit ids come from the table "Fixes of the third gap round" in `51-GAP-FIXES.md`. That round also fixed W-1 and W-2 of `51-SECURITY.md`, with the rows 51-W-1 and 51-W-2 there.

### WR-06: The setup commits `.grugops/install.json`, which the install guide says to keep out of git

**Files modified:** `agent-factory/workflows/00-bootstrap-greenfield.md`, `agent-factory/workflows/21-integration-branch.md`, `install/README.md`, `CHANGELOG.md`
**Commit:** 669d9990 (test: 2bb145ef)
**Applied fix:** Under `integration-branch` the setup takes the installer's record out of the index, asks git about that very file, and adds the ignore line when git does not ignore it. It commits only once git ignores the file, so the record stays in the folder and out of the pull request.

### WR-07: An old clone takes the former default branch, because the rule trusts a stale `origin/HEAD`

**Files modified:** `agent-factory/workflows/05-pr-quality-gate.md`
**Commit:** ebd60ea7 (test: fae97cda)
**Applied fix:** Without a written `delivery.target` and without a local `main`, Workflow 05 step 7 asks the remote first, and the copies in the clone count only when it does not answer. A missing branch is made only after the question and the fetch both exit `0`.

### WR-08: A new repository without an answer at setup still stops at its first ticket, and the way out it names does not work

**Files modified:** `agent-factory/workflows/00-bootstrap-greenfield.md`, `agent-factory/workflows/05-pr-quality-gate.md`, `CHANGELOG.md`
**Commit:** dc0099d2 (test: be15b5b5)
**Applied fix:** In a repository with no commit yet, the setup gives a human the two commands for the first commit also after a mix and without an answer. The stop in Workflow 05 names a branch this clone has, and the one command that makes it.

**The seven entries below are those of the second gap round.** The seven findings were fixed by plans 51-22 to 51-25. Each commit id below comes from the table "Fixes of the second gap round" in `51-GAP-FIXES.md`, which also holds each attack before and after the fix. "Fixed" means that the text or the code changed and that the attack was repeated with git, the parser or the installer. No agent was seen to follow the new texts.

### CR-01: A repository without the setting and without a local `main` can no longer start a ticket

**Files modified:** `agent-factory/workflows/00-bootstrap-greenfield.md`, `agent-factory/workflows/04-ticket-to-pr.md`, `agent-factory/workflows/05-pr-quality-gate.md`, `agent-factory/workflows/12-release.md`, `agent-factory/workflows/21-integration-branch.md`, `agent-factory/_commit-convention.md`, `agent-factory/config/factory.config.md`, `install/README.md`
**Commit:** d5be401b, 02453443, 25b965a6 (tests: a1b3aabb, 966a96d2, f7f1d620)
**Applied fix:** Without a written `delivery.target` and without a local `main`, `<target>` is the repository's own default branch, by one rule in Workflow 05 step 7 (the user's answer D-25). When that branch cannot be told, the agent stops and names `delivery.target` as the way out.

### WR-01: A ticket that brings the base in is squashed when the base moves before it lands

**Files modified:** `agent-factory/workflows/05-pr-quality-gate.md`, `agent-factory/workflows/21-integration-branch.md`
**Commit:** 489c0a66 (test: 2aee6299)
**Applied fix:** Workflow 05 asks about each newest commit that the base and the ticket share, and no longer about the newest commit of the base. A ticket that resolved a base conflict keeps its history also when the base moved on.

### WR-02: The last ticket of an epic that lands through its own pull request does not make the batch due

**Files modified:** `agent-factory/workflows/05-pr-quality-gate.md`, `agent-factory/workflows/09-daily-sweep.md`, `agent-factory/workflows/21-integration-branch.md`
**Commit:** 9c9cfc99 (test: 770523c0)
**Applied fix:** Workflow 21 runs the first two branch checks before step 3 reads the ticket files, so a merge on the host counts. The daily sweep reads both copies and starts Workflow 21 when its step 3 gives a reason and no batch is open.

### WR-03: A new clone under the model stops at its first ticket, and no text leads on

**Files modified:** `agent-factory/workflows/05-pr-quality-gate.md`, `agent-factory/workflows/12-release.md`, `agent-factory/workflows/17-task-claim.md`, `agent-factory/workflows/21-integration-branch.md`, `install/README.md`
**Commit:** 99546a2f, 02453443 (tests: dcde4f3d, 966a96d2)
**Applied fix:** A clone that lacks the local integration branch makes it from the remote copy before anything reads it or starts from it. Branches and worktrees start from the full name, so git refuses a missing branch and does not check it out.

### WR-04: The setup leaves the changed ask rules out of the configuration pull request, and they block the first landing

**Files modified:** `agent-factory/workflows/00-bootstrap-greenfield.md`, `agent-factory/workflows/21-integration-branch.md`, `install/README.md`
**Commit:** 4ed02855 (test: e32a87c9)
**Applied fix:** The human re-runs the installer on the branch of the setting, before the commit. The files that the installer changed go into the same pull request, at the setup and at a later change.

### WR-05: Two texts disagree on whether merging a held ticket's own pull request ends its hold

**Files modified:** `agent-factory/contracts/board.md`, `agent-factory/workflows/05-pr-quality-gate.md`, `agent-factory/workflows/21-integration-branch.md`
**Commit:** d64ec153 (test: 1235b7f8)
**Applied fix:** All three texts now say that the merge ends the hold for the integration branch only, and that the batch waits for a named human's word (the user's answer D-26).

### IN-01: The setting accepts a `target` and a `pr_base` that git cannot hold together

**Files modified:** `install/delivery.ts`, `install/delivery.js`, `agent-factory/config/factory.config.md`, `agent-factory/workflows/00-bootstrap-greenfield.md`, `agent-factory/workflows/21-integration-branch.md`
**Commit:** 24c02ff5, 69cfb5d0 (tests: 9ed0d77c, 170c3bbb)
**Applied fix:** The parser refuses the pair when one name starts with the other one and a slash, in both directions and in any letter case. The texts in which a human picks the names say the same rule.
