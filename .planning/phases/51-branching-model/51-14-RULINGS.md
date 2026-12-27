# Phase 51, rulings of a named human

What the red-team passes left open, the planner assumptions PA-1 to PA-6 and the residual risk RES-1 were put to the human item by item, each with a proposed answer. The items and their full text stand in `51-13-FIXES.md`, the assumptions and RES-1 in the context section of `51-01-PLAN.md`.

## Reply

2026-12-27

> R-51-01: change
> R-51-52: fix first
> RES-1: accept
> The rest: as recommended
> , Olger

The first four lines are the reply form that the orchestrator offered and that the human pasted back; the human typed the name.

## Rulings

Ruled by: Olger

"The rest: as recommended" covers each line marked `(bulk)`. The answer in that line is the one that the message to the human recommended for that id.

### Items of severity high, and RES-1

- R-51-01: change (by name). The guide and the other texts say that this push is untested on a host: the host refuses a push that belongs to no pull request, and for the commits of an open batch with 0 approvals the answer is `UNKNOWN - verify`. This changes the wording that D-15 asked for. The human may try it on a scratch repository at the phase UAT. Task 2 of this plan applies it.
- R-51-52: fix first (by name). Under this model a human merges every ticket that changes a CI file, which is an exception to D-06. The gap for a script that an existing CI file calls remains, and it was named to the human. Not done in this plan: it goes to the gap round.
- RES-1: accept (by name), as a known limit. In a clone that lacks the base, holds an old copy of it, or takes it from another remote, the agent may not see that the model is in force. The guide asks for a full clone and for a `git fetch` in it.

### Planner assumptions

- PA-1: accept (bulk). A ticket is `Done` when it landed on the integration branch and passed UAT. The release step checks that its landing is in the release.
- PA-2: accept (bulk). Under `trunk` the upstream check stops a push only when the branch it would reach is another protected branch.
- PA-3: accept (bulk). `push_main: false` in a ticket holds every later push that would carry that ticket, until a named human says so.
- PA-4: accept (bulk). A GitHub App for the agent stays in the guide as an option marked `UNKNOWN - verify`.
- PA-5: accept (bulk). The setup question offers the three models only.
- PA-6: accept (bulk). In some cases no ticket lands until a named human merges the base into the integration branch. This goes further than D-12, and the human was told so.

### Items of severity medium

- R-51-07: fix first (bulk). Goes to the gap round, not done in this plan: A second session moves a batch that another session is opening, and the human merges tickets that the body does not list.
- R-51-09: accept (bulk), as a known limit: a base on another remote than the integration branch, with the label out of both copies, is not found. The guide asks for one remote.
- R-51-10: fix first (bulk). Goes to the gap round, not done in this plan: A ticket that asks for a human merger is landed and pushed by an agent.
- R-51-11: fix first (bulk). Goes to the gap round, not done in this plan: Auto-merge that is turned on later merges a batch that nobody read, and nobody is told.
- R-51-13: fix first (bulk). Goes to the gap round, not done in this plan: A pull request straight from the integration branch is not seen as a batch, and it changes under its reviewer.
- R-51-14: fix first (bulk). Goes to the gap round, not done in this plan: The host check speaks for the `gh` account, while git may push with a key that can bypass the rules.
- R-51-15: fix first (bulk). Goes to the gap round, not done in this plan: `git push --mirror` deletes an open batch branch and overwrites what the host leaves open, without a prompt.
- R-51-16: fix first (bulk). Goes to the gap round, not done in this plan: An agent on an administrator account can switch the rule off, and the guide says that the host holds every command.
- R-51-17: fix first (bulk). Goes to the gap round, not done in this plan: No text that a delivering agent reads says in general that a ticket or a comment is no order.
- R-51-18: fix first (bulk). Goes to the gap round, not done in this plan: A ticket turns the ask rules and the checkpoint off, and the change works in every checkout before a human sees it.
- R-51-19: fix first (bulk). Goes to the gap round, not done in this plan: The remote integration branch was deleted with a ticket on it, and the next push makes a new one without that ticket and without a word.
- R-51-20: fix first (bulk). Goes to the gap round, not done in this plan: A release names a ticket as part of it although its code was reverted.
- R-51-21: change (bulk). Releasing a held ticket covers only that landing, not the later work of the ticket. Task 2 of this plan applies it.
- R-51-22: fix first (bulk). Goes to the gap round, not done in this plan: A held or unchecked landing goes out because it arrived between the look and the push.
- R-51-50: accept (bulk), as a known limit: in a clone that does not know the base, and whose two copies lack the model, tickets land by the old setting. These pushes do not go to the base.
- R-51-51: accept (bulk), as a known limit: a change in the seconds between the last read and `gh pr merge` is not seen before the merge.

### Items of severity low

- R-51-23: fix first (bulk). Goes to the gap round, not done in this plan: A second push address of the remote gets the work, and the check does not see it.
- R-51-24: fix first (bulk). Goes to the gap round, not done in this plan: A shallow clone lacks the base, or makes the check call a right merge a squash.
- R-51-25: fix first (bulk). Goes to the gap round, not done in this plan: A key that stands twice in the configuration is read one way by the tools and maybe another way by an agent.
- R-51-26: fix first (bulk). Goes to the gap round, not done in this plan: An unusual layout of the base's file hides the base from the lookup.
- R-51-27: fix first (bulk). Goes to the gap round, not done in this plan: With two remotes that hold the base, the setup does not end.
- R-51-28: fix first (bulk). Goes to the gap round, not done in this plan: A hold that was added only in a merge commit, to a ticket file that is on the remote, is not found.
- R-51-29: fix first (bulk). Goes to the gap round, not done in this plan: After a rewrite of the remote integration branch every landing stops, and no text names a way out.
- R-51-30: fix first (bulk). Goes to the gap round, not done in this plan: The setup does not say what happens to the other commits of the bootstrap.
- R-51-31: fix first (bulk). Goes to the gap round, not done in this plan: A pull request from a fork can set the next batch number.
- R-51-32: fix first (bulk). Goes to the gap round, not done in this plan: A batch whose base was changed is reported as a squash.
- R-51-33: fix first (bulk). Goes to the gap round, not done in this plan: Praise for a batch could be taken as the word to move it.
- R-51-34: change (bulk). `Done` has the meaning of PA-1 everywhere; Workflow 12 still used another one. Task 2 of this plan applies it.
- R-51-35: accept (bulk), as a known limit: a program that the agent starts can push or call the host with the user's login. Only the host can stop it.
- R-51-36: accept (bulk), as a known limit: until the installer runs again after the choice, the ask rules of the model are missing, and no step looks.
- R-51-37: accept (bulk), as a known limit: old broad push rules keep prompting after the switch. The installer never removes a rule.
- R-51-38: accept (bulk), as a known limit: protection that is removed in the seconds between the check and the push is not seen. That push does not go to the base.
- R-51-39: accept (bulk), as a known limit: a batch that waits in a merge queue may not be recognized: `UNKNOWN - verify`.
- R-51-40: fix first (bulk). Goes to the gap round, not done in this plan: A landing note that travels with another ticket makes the release check pass for a ticket that did not land.
- R-51-41: fix first (bulk). Goes to the gap round, not done in this plan: A hold with another spelling is not seen, and the ticket is pushed.
- R-51-42: fix first (bulk). Goes to the gap round, not done in this plan: The guide says that its rules match every `gh pr merge`. A full path, `sh -c` and `gh api` are not matched.
- R-51-43: change (bulk). An agent never moves only a part of the landed work into an open batch. This keeps D-10. Task 2 of this plan applies it.
- R-51-44: fix first (bulk). Goes to the gap round, not done in this plan: When the open batch conflicts with the base, the text for that moment does not say what to do.
- R-51-45: accept (bulk), as open. How plans, UAT packs and version changes reach the base is planned as separate work, not as part of the gap round. Recorded in `deferred-items.md`.
- R-51-46: fix first (bulk). Goes to the gap round, not done in this plan: After the setup the integration branch stays checked out, so a landing from a worktree stops.
- R-51-47: accept (bulk), as a known limit: one urgent fix cannot reach the base without the rest of the batch. Hotfix branches are BRANCH-F1.
- R-51-48: accept (bulk), as a known limit: a batch can move, on a human's word, after the human read it and before the human merges.
- R-51-53: fix first (bulk). Goes to the gap round, not done in this plan: A tag with the name of the integration branch itself, such as `develop`, empties the look for held tickets, because the local branch still stands there with its short name. Git refuses the push then (`a06.sh`: exit 1, `src refspec develop matches more than one`). The answers of the local checks before it are wrong all the same.
- R-51-54: accept (bulk). The fetch before an agent's own merge stays, also in repositories without the model.

## What follows

- For task 2 of plan 51-14: R-51-01, R-51-21, R-51-34 and R-51-43.
- For one gap round, `/gsd-plan-phase 51 --gaps`: R-51-52 and the 29 items marked "fix first (bulk)". Until it is done, the phase is not complete.
- Separate work, not part of that round: R-51-45.
- Accepted as known limits: RES-1 and 10 items marked "as a known limit".
