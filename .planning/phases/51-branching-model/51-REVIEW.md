---
phase: 51-branching-model
reviewed: 2026-12-31T00:52:00Z
depth: standard
files_reviewed: 10
files_reviewed_list:
  - CHANGELOG.md
  - agent-factory/_commit-convention.md
  - agent-factory/workflows/00-bootstrap-greenfield.md
  - agent-factory/workflows/04-ticket-to-pr.md
  - agent-factory/workflows/05-pr-quality-gate.md
  - agent-factory/workflows/21-integration-branch.md
  - docs/audit/29-style-dispositions/51-33.md
  - docs/audit/29-style-dispositions/51-34.md
  - scripts/flow-guidance-text.test.ts
  - scripts/integration-branch-git.test.ts
findings:
  critical: 0
  warning: 2
  info: 4
  total: 6
  necessity: 0
status: issues_found
---

# Phase 51: Code Review Report, fifth gap round

**Reviewed:** 2026-12-31T00:52:00Z
**Depth:** standard
**Files Reviewed:** 10
**Status:** issues_found

## Summary

**Scope: the fifth gap round only**, plans 51-33 to 51-35, `ff58687d..HEAD` without `.planning`. The review of the fourth gap round is the version of this file at commit `ff58687d`. The ids go on from there: CR-01, WR-01 to WR-16 and IN-01 to IN-03 always mean the findings of the earlier reviews.

The fixes for WR-14, WR-15, WR-16, W-5 and T-51-175 hold in the states that their findings described. I found no blocker, no new path on which the person's `.grugops/install.json` is committed, and no new path on which an agent merges into `pr_base` or pushes it. Two new warnings are both in the new paragraph of Workflow 05 step 7 on older branches. In both, git keeps every file, but in a commit on the wrong branch.

- **WR-17:** "commit the open work" also takes the plan, the notes and the claim of the ticket that is about to start. They end on the older branch, and the new ticket starts without them.
- **WR-18:** the paragraph asks the index alone, so a record that a person only staged reads as tracked. In a project where no branch tracks it, the person's open files then move to another branch.

IN-02 and IN-03 are carried over as open (D-29, D-30, D-32). IN-04 and IN-05 are new. The limits that `51-33-SUMMARY.md`, `51-34-SUMMARY.md` and `51-35-CLOSING.md` name are not repeated as findings, and neither are PA-7 to PA-31, on which nobody has ruled.

How the files were read:

- **In full:** Workflows 00 and 21, the commit convention, Workflow 04 step 5, Workflow 05 step 7, the two disposition records, and the diff of the four workflows and the convention.
- **Partly:** Workflow 05 step 8 and Workflow 17 for the sentences on worktrees, records and landings, the changelog's open section, and the added lines of `flow-guidance-text.test.ts`. In `integration-branch-git.test.ts` I read the helpers `settle`, `indexLook`, `guard` and `agentIn`, the cases of WR-15, WR-16 and W-5, most cases of T-51-175, and state A of WR-14. The other cases of WR-14 only by name.

What was run: git experiments in scratch repositories with local bare remotes (no network), below `/var/tmp/grugops-w51/review-gap5`. One of them also ran a copy of the kit's `claim.js`. No test and no installer ran. The test numbers are those of `closing-gap5.json`: 17421 tests, 0 failed.

The necessity rubric was read. No necessity finding.

## Verdict on the fixes of this round

| Item | Verdict | Reason |
|---|---|---|
| WR-14 (G-51-05) | Closed | The two questions tell a staged file from a tracked one. In an unborn repository `git ls-tree` exits `128`, which the text names, and `git rm -f --cached` keeps the file. `--no-overwrite-ignore` also names a file in an ignored folder, and an ignored file where the project has a folder (both tried). Workflow 05 did not get the same distinction (WR-18). |
| WR-15 | Closed | The guard stops on `HEAD` with exit `0`. A repository without a commit and the agent's own rebase go on. |
| WR-16 | Closed | No fetch stands between the answer and the merge. A neighbour state is IN-05. |
| W-5 | Closed for a commit that follows the convention | The look prints a new record, a changed one and a conflicted one, and no removal. |
| T-51-175 | The person's file stays | True for each state of the paragraph that I tried. The way off a checkout has the side effect of WR-17. |

**The tests.** The helpers read their commands and conditions from the text, and a missing sentence makes them throw or go the old way, so they can fail. Two places are easier than the text or than the ordinary state:

- No case that cuts a new ticket has that ticket's own records in the folder, although Workflow 04 steps 2 to 4 write them first. `commitOpenWork` commits everything, and no case asks where the records went (WR-17).
- No case asks the two questions of Workflow 05 while the record is only staged (WR-18).

## Narrative Findings (AI reviewer)

## Warnings

### WR-17: The way off an older checkout commits the new ticket's plan, notes and claim onto the older branch

**File:** `agent-factory/workflows/05-pr-quality-gate.md:77`
**Also:** `agent-factory/workflows/04-ticket-to-pr.md:33`

**State:** The main checkout stands on a branch that still tracks the record, such as an older ticket or a local `main` that was not pulled. A clone of a teammate who did not run the setup is an ordinary case. `<target>` does not track the record. An agent starts ticket T-9.

**Failure:** Workflow 04 steps 2 to 4 come before the branch. They write the Tech Lead plan into the ticket file, a `decision` note, and the claim. Nothing commits them there. Step 5 then sends to the new paragraph, which says "commit the open work without that file" and then `git switch --detach <ref>`.

1. The records of T-9 go into a commit on the older ticket's branch.
2. The branch of T-9 is cut from `<target>`, and the folder holds no plan, no note and no claim of T-9. `claim.js free` counts the slot as free, and `claim.js done T-9` exits `2`.
3. When the older ticket lands, the integration branch gets a claim for T-9 that nobody holds.
4. On a protected or detached checkout, the guard asks for a working branch first. An agent that takes the name `grugops/ticket-to-pr-T-9` for it cannot cut the ticket afterwards, because git exits `128`.

Uncommitted edits of the person go the same way, and no sentence tells the person. Nothing is lost in git, and no path leaks. The new ticket stops or is planned a second time.

**Caused by this round.** Before it, a plain `git switch -c` took these files along when the record was equal to the tracked copy, and it deleted the record. With a record that differs, git refused the switch. No "Known limits" list names this.

**Evidence:** experiments `e1.sh` and `e1b.sh`:

```
claim.js claim T-9 --by grugops-software-engineer-senior     -> claimed
git commit "open work" on grugops/ticket-to-pr-T-0           -> T-9.md, context/T-9, queue/claimed/T-9
git switch --detach refs/heads/develop; git switch -c grugops/ticket-to-pr-T-9 refs/heads/develop
grep -c "Tech Lead plan" memory-bank/plans/tickets/T-9.md    -> 0
claim.js free                                                -> free 3
claim.js done T-9                                            -> no claim directory, exit 2
T-0 lands on develop; claim.js free                          -> free 2
```

**Fix:** keep the records of the new ticket out of that commit. Git carries them along:

```
When only the checkout tracks it, commit the open work of its branch without that file, and tell the
human what you committed. The ticket you start keeps its records out of that commit: its ticket file,
its notes and its queue files go along with the switch. When git refuses the switch over one of them,
stop and name it.
```

I tried this from an older ticket and from an old local `main`. The new branch then stands on `<target>` with the plan, the note and the claim, the record has its text, and the older branch holds only its own work. When both tickets changed `board.md`, git refuses with exit `1` and changes nothing. Workflow 05 has one word left under its limit, so the limit has to move or another sentence has to go. Add the records of the new ticket to the two cases that cut a ticket beside an older checkout.

### WR-18: Workflow 05 reads a record that is only staged as tracked, and moves the person's open work to another branch

**File:** `agent-factory/workflows/05-pr-quality-gate.md:77`
**Also:** `agent-factory/workflows/04-ticket-to-pr.md:33`

**State:** A project in which no branch tracks the record and git has no ignore line for it, for example one that was set up before the setup added that line. The person has open edits and ran `git add .`. Then an agent starts a ticket. This can be any model, not only `integration-branch`.

**Failure:** The first question is `git ls-files .grugops/install.json`. It also prints a file that is only staged. Workflow 00 step 12 says so since this round, and this paragraph does not. It says that each question "prints the name when its side tracks the file".

1. The checkout seems to track the record, and `<target>` does not.
2. The agent commits all open work. On `main` the guard makes it open another branch for that.
3. The ticket's branch is cut from `<target>`. The person's edits and new files are gone from the folder, and the ticket's own plan too, as in WR-17. The text names no word to the human.

The look at the index keeps the record out of the commit, so no path leaks. The files are in a commit on the other branch. A person who does not know that branch sees lost work.

**Caused by this round.** Before it, `git switch -c` carried all of it onto the ticket's branch, and the record stayed. It is the misreading of WR-14 in a second place. No "Known limits" list names it.

**Evidence:** experiment `e2.sh`:

```
git ls-files .grugops/install.json                               -> .grugops/install.json
git ls-tree --name-only refs/heads/main -- .grugops/install.json -> nothing
after the steps of the text: the edit of app.txt is gone, draft.md is gone, the plan is gone
before this round, git switch -c <branch> refs/heads/main         -> all three there, the record too
```

**Fix:** one sentence before the two questions:

```
A record that is only staged is not tracked: first do what "The installer's record" in Workflow 00
step 12 says.
```

I tried it. `git rm -f --cached` takes the record out of the index, `git ls-files` prints nothing, both answers are then the same, and the plain cut keeps the edits, the new file, the plan and the record. It also works in a repository without a commit, and it does not bring `HEAD` into this paragraph, which a text case forbids. Add a git case that stages everything before `cut`.

## Info

### IN-02: A word given before the merge does not release a held ticket when its pull request is squashed

**File:** `agent-factory/workflows/05-pr-quality-gate.md:84`

**Issue:** Open by the user's decision (D-29, D-30, D-32). The text did not change in this round; only its line number did. A named human says that a held ticket may be pushed, and then its pull request is squashed. The command that looks for a later landing prints the squash commit, so the released ticket reads as held again. The batch asks for a second word. In this case the error is on the safe side.

**Evidence:** the experiment of an earlier review. It was not repeated here.

**Fix:** when the point is taken up again: a commit that this command prints is no later landing when its `Landing: <ID> <S>` line names the same S as the landing the word covered.

### IN-03: The human's answer at setup is lost when nobody makes the first commit

**File:** `agent-factory/workflows/00-bootstrap-greenfield.md:53`

**Issue:** Open by the user's decision (D-30, D-32). The paragraph did not change in this round. In a repository with no commit yet, the human answers `trunk` or `github-flow`, and nobody runs the two commands. The text says to go on with the setup. It also says to write the setting only once the branch exists. So the setup ends without the setting, and the `decision` note is written only with the setting. Later the first ticket stops, and the human makes `main` with the command of Workflow 05. Work then goes on under the default posture, and no text brings the answer back. The default is the stricter posture, so this is only an info item.

**Evidence:** by reading. No other sentence of Workflow 00 or 05 writes the answer later.

**Fix:** record the answer in the `decision` note at once, and add to the way out in Workflow 05: "When a `decision` note holds an answer of the setup that is not written yet, write that setting now."

### IN-04: The changelog ties the new stop to one kind of repository, and does not name the new look at the index

**File:** `CHANGELOG.md:107-108`

**Issue:** The sentence "It also stops a commit while no branch is checked out" stands at the end of the entry that starts "In a repository without `delivery.target` and without a local branch `main`". The stop holds in every repository. The look at the index before each commit (W-5) also holds in every repository, and a ticket can now carry a new line in `.gitignore` because of it (PA-29). No entry says so. A reader is misled, and nothing breaks. This round caused both.

**Evidence:** by reading. The text case of WR-15 pins the sentence at that place.

**Fix:** an entry of its own under "Changed": "In every repository, an agent commits nothing while no branch is checked out. Before each commit it also checks that `.grugops/install.json` is not in it, and it adds the ignore line when git has none." Then move the pin.

### IN-05: The human's switch for a deleted integration branch does not ask what the checkout tracks

**File:** `agent-factory/workflows/21-integration-branch.md:72`

**Issue:** The new folder is used when "one of the two" copies of `<target>` tracks the record. The branch that is checked out here is not asked. Workflow 05 step 8 sends to this section directly, without the question on `HEAD` that `## Setup` has. When the folder stands on an old local `main` that tracks the record, and neither copy of `<target>` does, `git switch <target>` deletes the person's file. That happens only when the file is equal to the tracked copy, because git refuses the switch otherwise. So the text is still in a commit, and the installer writes a new one. The state is narrow. It is older than this round, which reworded the sentence beside it. No "Known limits" list names it.

**Evidence:** experiment `e3.sh`: `git switch develop` exits `0`, and `.grugops/install.json` is gone.

**Fix:** "When `HEAD` or one of the two tracks the installer's record, they work in a new folder ...". I tried it: the merge in the new folder keeps the ticket, and the file stays.

---

_Reviewed: 2026-12-31T00:52:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
