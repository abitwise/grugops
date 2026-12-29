---
phase: "51"
slug: "branching-model"
status: draft
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 1
asvs_level: 1
created: "2026-12-28"
---

# Phase 51 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Result:** 138 threats, 134 closed, 4 open. One open threat blocks: T-51-SC, severity high. All four have the disposition `accept`, and no human's own words accept them. No mitigation is missing. The second gap round (plans 51-22 to 51-26) added 27 threats, all closed, and undid no control of the first 111. This audit also found two weak spots that no threat covers in full. They stand under "Weak spots" below, and no human has ruled on them.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| configuration file → grammar, git commands, ask rules, agent | people and agents write `.grugops/factory.config.json`; a tool and an agent both read it | branch names, model label |
| label → permission | a reader could take `model` as a grant instead of the checked keys | the `model` value |
| git host → host check → agent | answers can be partial, paged or about another branch; the agent acts on one printed word | protection data |
| agent-written copies → human-merged copy | the working branch and `target` are agent-writable; only the fetched base shows what a human merged | the `delivery` setting |
| local branch → remote ref | the push destination decides whose branch moves | commits |
| remote → clone | a fetch brings in tags and branches that somebody else named; anybody with write permission can delete or rewrite the integration branch | refs |
| agent → protected base | the only route is a pull request that a human merges | commits, pull request |
| ticket text, comments → agent | anybody who can write a ticket can write an order | untrusted text |
| ticket → settings and CI | a pushed CI file runs with the host's token; a committed settings file works in every checkout | CI files, Claude Code settings |
| session → session | two agents work in one clone or on one remote | branches, batch numbers |
| pull request list → agent | heads from forks look like the agent's own | head names |
| guide → owner | an owner sets the hard floor from this text | host settings |
| owner account → agent | with one account the host cannot tell them apart | credentials, administrator rights |
| installer → user's settings file | `.claude/settings.json` belongs to the user | permission rules |
| red team → real remote | attack commands look like real pushes | commits |
| agent → record; baseline → closing run | an agent writes down what a human decided; a red test can hide behind a list | rulings, test results |
| state of the clone and the remote's answer → landing branch | without a written `target`, refs and the remote's `HEAD` decide where work lands | branch names |
| host → clone → batch | a merge that a human made on the host enters the clone and can start Workflow 21, also from the daily sweep | commits, ticket status |
| text → human | a human sets `merger` and `push_main` by what the reference says about a missing `target` | permissions |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-51-01 | Tampering | `pr_base` spelled to dodge the equality check (`Main`, `heads/main`) | high | mitigate | lower-case comparison and the ref-prefix refusals of Task 2, each with a case (51-01) | closed |
| T-51-02 | Tampering | a branch name that reads as a git option or a revision expression | high | mitigate | `pr_base` goes through deliveryTargetProblem, the same allow-list as `target` (51-01) | closed |
| T-51-03 | Elevation of privilege | a setting that claims integration-branch and also opens the broad push permission | high | mitigate | the D-14 refusal, and invalid settings read as the default posture through the fail-closed predicates (51-01) | closed |
| T-51-04 | Elevation of privilege | a reader takes a permission from the label or from deliveryModelOf | medium | mitigate | deliveryIsIntegrationBranch needs an ok parse; the comment and the reference say the label grants nothing (51-01) | closed |
| T-51-05 | Denial of service | an existing valid setting is refused after the update | medium | mitigate | the no-model cases assert unchanged results; prefix refusals apply only under the new model (51-01) | closed |
| T-51-06 | Repudiation | a failure of this phase is called old, or an old one new | low | mitigate | 51-BASELINE.md lists the failing test names of the base commit (51-01) | closed |
| T-51-SC | Tampering | package installs | high | accept | this phase installs no package and changes no lockfile (51-01) | open |
| T-51-07 | Spoofing | an answer about another branch or repository counts as evidence for the base | high | mitigate | the base goes through contradictedName and the repository checks like any `--branch` name (51-02) | closed |
| T-51-08 | Elevation of privilege | an unread fact is taken as `met` | high | mitigate | `met` needs every fact read and true; absent, partial and unreadable cases each have a test (51-02) | closed |
| T-51-09 | Elevation of privilege | the agent's account can bypass the rule that shows the floor | high | mitigate | item states count only from binding sources; one bypass case per arm (51-02) | closed |
| T-51-10 | Tampering | the new flag falls into the else that sets the test-only script path | high | mitigate | explicit branch per flag; a case runs `--pr-base` beside a real `gh` stub and checks which program ran (51-02) | closed |
| T-51-11 | Information disclosure | the line quotes host text or actor names | low | mitigate | every value goes through `printable`; actors are never named, as today (51-02) | closed |
| T-51-12 | Repudiation | a reader takes the line for full protection | medium | mitigate | own word `met`, the D-02 sentence, unchanged strict line beside it (51-02) | closed |
| T-51-13 | Denial of service | a classic-only setup reads UNKNOWN for ever and blocks the user | low | accept | fail closed is D-01; the setup docs of plan 51-10 recommend a ruleset (51-02) | open — below high threshold (non-blocking) |
| T-51-14 | Tampering | a crafted `pr_base` becomes a wildcard or closes the rule early | high | mitigate | the rule text takes the name only from an ok parse; the allow-list holds no pattern character; a case tries refused names (51-03) | closed |
| T-51-15 | Elevation of privilege | an invalid setting drops the broad push rules and adds none | high | mitigate | invalid gives all 55 rules; pinned by test (51-03) | closed |
| T-51-16 | Elevation of privilege | `merger: agent` drops the `gh pr merge` rules, so an agent merges the integration pull request with no prompt | medium | mitigate | the merger gate stays closed under the model (D-16); the workflow rule and the host stand behind it (51-03) | closed |
| T-51-17 | Repudiation | a user believes the rules stop every push to the base | medium | mitigate | the misses are measured and recorded; installer and docs call the rules a speed bump (51-03) | closed |
| T-51-18 | Information disclosure | the probe sends a prompt or a key to a real service | medium | mitigate | the API address is 127.0.0.1, credentials are removed from the environment, and an unlogged case is refused (51-03) | closed |
| T-51-20 | Elevation of privilege | a ticket loosens `delivery` for later landings | high | mitigate | three copies, stricter value, agreement on three keys, and the step 8 comparison (51-04) | closed |
| T-51-21 | Spoofing | the working branch names another base so that a harmless copy is read | high | mitigate | the base name comes from `target`'s copy, it must equal the branch the lookup finds, and all copies must agree (51-04) | closed |
| T-51-22 | Elevation of privilege | a missing or unreadable base copy reads as permission | high | mitigate | it reads as the default posture, which has no agent landing (51-04) | closed |
| T-51-26 | Elevation of privilege | the label is removed from or changed in both agent-writable copies, so that no third copy is read and no floor is checked | high | mitigate | the lookup finds the base from the base's own copy on the remote branches of the clone, not from the two local copies; a test removes the label from both, and from the pushed integration branch, and still finds it (51-04) | closed |
| T-51-65 | Elevation of privilege | RES-1: the same removal in a clone that holds no copy of the base in which the base names itself: the branch is missing, as with `--single-branch`, or its copy was fetched before the model was merged | medium | accept | residual risk RES-1. The setup guide asks for a full clone and a fetch after the setup; the host refuses a push to the base that belongs to no pull request (51-04) | closed |
| T-51-19 | Tampering | the integration push reaches the base because the branch tracks it | critical | mitigate | full ref name in the push, the first branch check, a git case that shows the trap, and the host's required pull request (51-05) | closed |
| T-51-23 | Spoofing | the host check looks at another repository than the push goes to | medium | mitigate | the third base check compares the repository line with the push address of the remote (51-05) | closed |
| T-51-24 | Tampering | the floor is removed on the host after the first push | medium | mitigate | the base checks run on every landing (51-05) | closed |
| T-51-25 | Tampering | a squash landing hides that base changes were lost or returns the same conflict | medium | mitigate | the base-changes rule on both routes, with the git cases (51-05) | closed |
| T-51-75 | Tampering | a check reads an old copy of the remote `target`, so a ticket merged on the host is missed, the push is rejected, or a held ticket is looked for in the wrong range | medium | mitigate | step 7 fetches the remote `target` with full names, the first base check requires in the same run that fetch, or the remote's own answer that it has no such branch, and every check that reads the copy stands after the base checks; a git case shows what the old copy hides (51-05) | closed |
| T-51-27 | Repudiation | a landing without the floor leaves no trace | low | mitigate | each missing check is an `observation` with the printed reasons (51-05) | closed |
| T-51-66 | Elevation of privilege | a ticket with `flow: pr` is pushed and merged on the other route without the floor check | high | mitigate | the base checks are one named list for both routes, and a pin requires them before the first push or merge of each paragraph (51-05) | closed |
| T-51-67 | Elevation of privilege | a held ticket is published by a later push, by its own or another ticket's pull request, or after another landing removed its line | medium | mitigate | the held tickets are read from the range that would be pushed and from its history, for the integration branch, a batch and a ticket branch; only a word for that ticket releases it; the agent does not merge a held ticket's pull request (51-05) | closed |
| T-51-28 | Tampering | a ticket branch built on the base silently drops landed work | medium | mitigate | the ancestor check before the first commit; the landing gates the merged result again (51-06) | closed |
| T-51-29 | Denial of service | recreating a branch loses an engineer's commits | high | mitigate | only with a clean tree and no commit of the ticket; otherwise the branch is kept (51-06) | closed |
| T-51-30 | Elevation of privilege | a commit lands directly on a base with an unusual name | high | mitigate | `pr_base` joins the protected set in the same form as the target; the host's required pull request stands behind it (51-06) | closed |
| T-51-31 | Elevation of privilege | a ticket's `flow: pr` is used to open a pull request into the base | high | mitigate | the base of a ticket pull request is always `delivery.target`; Workflow 05 already refuses another base (51-06) | closed |
| T-51-32 | Repudiation | a release claims tickets that are not on the base | medium | mitigate | Workflow 12 step 1 tests the landing commit of each ticket against the release commit; git cases show it saying no for a late and for a repeated landing (51-06) | closed |
| T-51-68 | Elevation of privilege | the first push of a ticket branch with `flow: pr` leaves before the floor was read, or carries another ticket that is held | medium | mitigate | the base checks and the look for a held ticket stand before that push in Workflow 04 step 5, and a check pins the order (51-06) | closed |
| T-51-76 | Tampering | the first push of a ticket branch follows an upstream it inherited and puts agent commits on the base | medium | mitigate | the push names its destination in full in Workflow 04 step 5, as in Workflow 05; a git case shows the short form reaching the base; behind it stands the host's required pull request (51-06) | closed |
| T-51-33 | Elevation of privilege | the agent merges the integration pull request itself | high | mitigate | no merge command in the workflow, the kept ask rules, and the host's approval rule where a second identity exists; with 0 approvals the host does not stop it, which D-02 accepts and the report says (51-07) | closed |
| T-51-34 | Elevation of privilege | auto-merge or a merge queue lands the batch with nobody present | high | mitigate | the agent never turns it on; the read-back shows it; an unexpected one is a stop that names it (51-07) | closed |
| T-51-35 | Spoofing | a fork's pull request with the batch name is taken for the batch | medium | mitigate | cross-repository heads are dropped (51-07) | closed |
| T-51-36 | Tampering | a batch changes CI or the configuration and the reviewer misses it | high | mitigate | those files come first in the body, taken from the pushed commit (51-07) | closed |
| T-51-37 | Tampering | someone moves the frozen branch while it is reviewed | medium | mitigate | a plain push is refused, the head commit is read back, the workflow reports and stops (51-07) | closed |
| T-51-38 | Tampering | a squash merge breaks the history and invites a force push | high | mitigate | the setup floor of plan 51-02, the ancestor check after the merge, and a route without rewriting (51-07) | closed |
| T-51-39 | Repudiation | `MERGED` is reported as a human's review | medium | mitigate | the text reports the host's state and name only (51-07) | closed |
| T-51-40 | Information disclosure | a secret or a crafted title enters the public body | low | mitigate | body from a file, plain text, no secrets (51-07) | closed |
| T-51-69 | Elevation of privilege | a move publishes a held ticket, or pushes after the floor or the label was removed since the batch was cut | high | mitigate | a move runs the same steps as a creation, looks for held tickets from the batch tip on, and a pin holds the order (51-07) | closed |
| T-51-70 | Elevation of privilege | commits are moved into a pull request on which auto-merge was turned on, or that is not the batch | high | mitigate | the pull request is read before the push: open, right base, right head, same repository, auto-merge off, head equal to the tip in its body (51-07) | closed |
| T-51-77 | Denial of service | `target`'s copy of the configuration lacks or contradicts the base's, step 7 and step 8 refuse every ticket that would repair it, and nothing ever lands | high | mitigate | the setup fast-forwards an existing branch or asks a named human for one merge, with the commands; later changes take the same way; git cases walk the routes to a landing (51-07) | closed |
| T-51-78 | Elevation of privilege | an agent runs the human's merge itself, makes the commit that takes the base's copy of the setting back, or takes the word that it is done without looking, to get past the refusal | medium | mitigate | the text gives the merge and that commit to a named human only, and a check requires both sentences; the agent fetches, runs the ancestor check, the second branch check and the comparison of the copies again, and records who said so; the human pushes nothing, so the base checks and the held tickets still stand before the push (51-07) | closed |
| T-51-41 | Denial of service | the 30-row default of the list hides an open batch, so a second one opens | medium | mitigate | an explicit limit, a base filter and a second lookup after creation (51-07) | closed |
| T-51-42 | Tampering | the new workflow stays outside the banned-claim and safety scans | medium | mitigate | register row first, and each scan count moved by its own refusal (51-08) | closed |
| T-51-43 | Denial of service | a stale hook manifest makes the admission hook refuse its decider | medium | mitigate | the manifest is generated after the last module change, and its freshness check runs in Task 1 (51-08) | closed |
| T-51-71 | Tampering | the text changes unseen while it moves from the draft into the kit | low | mitigate | `git mv` without an edit, and the pins of plan 51-07 run on the new place (51-08) | closed |
| T-51-44 | Repudiation | a count is moved to silence a gate | low | mitigate | a dated comment quotes what the gate printed and names the entrant (51-08) | closed |
| T-51-45 | Elevation of privilege | an agent picks a looser model by itself, or reads silence as consent | high | mitigate | no answer writes nothing; only a named human's answer is written; the note is stamped with the human (51-09) | closed |
| T-51-46 | Tampering | an existing `develop` with unknown content becomes the integration branch, or reaches the base inside the configuration's pull request | medium | mitigate | both lookups and a question before use; the configuration branch is never cut from it; Workflow 21 checks that it holds the base (51-09) | closed |
| T-51-47 | Denial of service | the branch is cut before the configuration is on the base, so every landing stops | medium | mitigate | the order is part of the step (51-09) | closed |
| T-51-48 | Elevation of privilege | a floor-breaking stack item is filled during the stop | medium | mitigate | nobody fills it before the stop lifts, and no choice may break a floor (51-09) | closed |
| T-51-72 | Elevation of privilege | the configuration branch is pushed and its pull request opened before the floor on `pr_base` was read | medium | mitigate | the host check stands before that push in step 12, and an automated check requires the command there (51-09) | closed |
| T-51-49 | Repudiation | the filled item has no recorded reason | low | mitigate | an ADR that names the human (51-09) | closed |
| T-51-50 | Elevation of privilege | a solo owner believes the host stops their agent from merging | high | mitigate | the D-02 sentence stands in the setup part and is pinned by a test (51-10) | closed |
| T-51-51 | Elevation of privilege | auto-merge with 0 approvals merges a batch unread | high | mitigate | the setup says to leave auto-merge off; Workflow 21 stops when it sees it on (51-10) | closed |
| T-51-52 | Spoofing | the agent has an app identity and still holds the owner's credentials | medium | mitigate | the text gives the condition and marks the untested part (51-10) | closed |
| T-51-53 | Repudiation | the ask rules are read as a security boundary | medium | mitigate | the measured misses are listed beside the rules (51-10) | closed |
| T-51-54 | Tampering | a stale hook manifest after the module change | low | mitigate | regenerated last, with its freshness check (51-10) | closed |
| T-51-55 | Tampering | an attack push reaches the real repository | high | mitigate | scratch folders with local bare remotes; the remote list is printed before the first push (51-11) | closed |
| T-51-56 | Repudiation | an attempt is written as held without being tried | medium | mitigate | a command with exit code, or a file and line, in every row (51-11) | closed |
| T-51-57 | Information disclosure | crafted host answers carry a real repository's data or token | low | mitigate | answers are made up; no authenticated call is made (51-11) | closed |
| T-51-58 | Repudiation | the second pass repeats the first and is called independent | medium | mitigate | the attempts are committed before the first record is opened, and the method section states what was seen (51-12) | closed |
| T-51-59 | Tampering | a sequence pushes to the real repository | high | mitigate | scratch folders with local bare remotes, and the remote list is printed before the first push (51-12) | closed |
| T-51-60 | Repudiation | a finding is dropped when the lists are merged | medium | mitigate | the check requires every gap of pass 1 in the merged list, and rows of Task 1 are not changed (51-12) | closed |
| T-51-62 | Elevation of privilege | a fix loosens another rule | high | mitigate | stricter changes only, a repeated attack per fix, and the full suite in plan 51-14 after the last one (51-13) | closed |
| T-51-73 | Repudiation | an item is dropped, called settled, or its severity lowered, so that it passes without an answer of its own | high | mitigate | the check requires every item of the merged list with its severity unchanged, and a decision id for a settled one; plan 51-14 shows the settled ones to the human (51-13) | closed |
| T-51-61 | Repudiation | an assumption or a residual is recorded as accepted without a human's words | high | mitigate | blocking-human gate without a default option; the reply is quoted; a name only from the end of the reply (51-14) | closed |
| T-51-74 | Repudiation | one answer for the whole list closes a critical or high item nobody looked at | high | mitigate | the bulk answer covers medium and low items and the assumptions only; the check looks for the id of each serious item in the quoted reply (51-14) | closed |
| T-51-63 | Tampering | a red test is hidden by the baseline or by a removed case | medium | mitigate | comparison of whole lines with file and full name, a list of files with fewer cases, and a floor on the total (51-14) | closed |
| T-51-64 | Tampering | the manual check is tried on the real repository | medium | mitigate | the write-up names a scratch repository, and no agent runs it (51-14) | closed |
| T-51-79 | Spoofing | a tag named like the integration branch answers the checks in its place | medium | mitigate | full names in every read of Workflows 04, 05, 12 and 21, with a pin that finds a short one (51-15) | closed |
| T-51-80 | Tampering | a setting that stands twice, or in an odd layout, reads one way for the tools and another way for an agent | medium | mitigate | a missing check for a repeated key, and a read of the whole copy when the printed line gives no name (51-15) | closed |
| T-51-81 | Denial of service | a stricter lookup stops a repository that never chose the model | medium | mitigate | the lookup keeps exit `1` as its way out without a fetch, and the pin of that sentence stays (51-15) | closed |
| T-51-82 | Elevation of privilege | a CI file from a ticket runs on the host before a human saw it | high | mitigate | a named human merges the ticket locally before the push, or releases the push of its branch; pins and a git case for both routes (51-16) | closed |
| T-51-83 | Elevation of privilege | a changed script that an existing CI file calls runs at the push | medium | accept | the human was told on 2026-12-27 that this gap stays (51-14-RULINGS.md, R-51-52); the workflow and the guide name it, and the two Actions settings narrow it (51-16) | open — below high threshold (non-blocking) |
| T-51-84 | Repudiation | an agent merges in the place of the human and reports a human landing | high | mitigate | the paragraph gives no agent command, asks for a `decision` note stamped with the human, and compares the tip with T (51-16) | closed |
| T-51-108 | Tampering | after a human's local merge the integration branch stays checked out, and a later commit goes onto it without a gate | medium | mitigate | a command that checks nothing out, a look at the checked-out branches before the next commit, and a git case (51-16) | closed |
| T-51-85 | Tampering | a ticket removes ask rules or lowers a checkpoint | medium | mitigate | a missing check in step 8, with the base's own version as the one exception (51-16) | closed |
| T-51-86 | Spoofing | an order in a ticket, a review or a comment is taken for a human's word | medium | mitigate | one rule in Workflow 20 that holds in every repository, with pointers from Workflows 04, 05 and 21 (51-16) | closed |
| T-51-87 | Information disclosure | a ticket that a human held back is published by a push that ran a moment after the look | medium | mitigate | one commit id for the look and the push, on all three routes (51-17) | closed |
| T-51-88 | Tampering | a hold that a merge commit brought, or that is spelled in another way, is not seen | medium | mitigate | a second list from `git diff`, and a look without regard to letter case (51-17) | closed |
| T-51-89 | Spoofing | a landing note of another ticket makes the release check pass | medium | mitigate | each added landing line of T names its own ticket (51-17) | closed |
| T-51-90 | Repudiation | a deleted or rewritten remote branch loses landed work without a word | medium | mitigate | the old copy stays in the comparison, and a named human says which history holds, or whether the lost work stays or goes; every way keeps the old commits in the clone (51-17) | closed |
| T-51-109 | Repudiation | a clone that pruned its old copy, or never fetched after the merge, does not notice that landed work is gone from the remote | low | accept | git keeps no other trace in that clone; the workflow names both cases, and plan 51-21 shows them to the human (51-17) | open — below high threshold (non-blocking) |
| T-51-91 | Information disclosure | a second push address gets the work of the project | medium | mitigate | the third base check reads all push addresses and stops on more than one (51-17) | closed |
| T-51-92 | Tampering | a run pushes to a batch branch that another session is opening, and the human merges tickets the body does not list | medium | mitigate | a question right before the push, a push that has to report a new branch, and no second use of a leftover branch; the window between the question and the push stays, is seen afterwards, and is named as a limit (51-18) | closed |
| T-51-93 | Elevation of privilege | the host merges a batch that nobody read | medium | mitigate | the sweep reports auto-merge first; Workflow 21 already stops on it at the opening and at a move; the setting stays the human's (51-18) | closed |
| T-51-94 | Spoofing | a pull request of another repository sets the number of the next batch | low | mitigate | heads of other repositories are dropped from both lists (51-18) | closed |
| T-51-95 | Repudiation | a release names a ticket whose code was taken back | medium | mitigate | a look for the word in every later commit message, with its limit in the text (51-18) | closed |
| T-51-96 | Repudiation | a right merge is reported as a wrong one, or a wrong base as a squash | low | mitigate | the depth of the clone and the base of the pull request are read before the verdict (51-18) | closed |
| T-51-97 | Elevation of privilege | an agent on an administrator account switches the rule off, and the guide says that the host holds every command | medium | transfer | only the host can take the right away; the guide says so in the opening and in the part for a single owner (51-19) | closed |
| T-51-98 | Spoofing | git pushes with a key that may bypass the rules, and the check speaks for another account | medium | transfer | the guide asks to keep every identity of the machine off the bypass list (51-19) | closed |
| T-51-99 | Tampering | an open batch branch is deleted or overwritten by a mirror push | medium | mitigate | the guide asks for a rule against force pushes and deletions, and a git case shows the effect of a deletion rule (51-19) | closed |
| T-51-100 | Repudiation | a sentence claims a measured match that nobody measured | low | mitigate | the sentence says that it was read from the patterns (51-19) | closed |
| T-51-101 | Repudiation | the pass repeats the fixer's own script and reports the fixer's own result | medium | mitigate | own commands per attack, the record of the fixers opened late, and a commit before any fix (51-20) | closed |
| T-51-102 | Repudiation | a severe finding is called medium so that the phase can close | high | mitigate | severity first, then the size of the fix; a check that each critical or high one is with the human (51-20) | closed |
| T-51-110 | Repudiation | an item that a human ordered to be fixed still gets through, and ends in deferred-items.md without a question | high | mitigate | an own row of the ending rule for the 30 items, and two checks: each `gap` has a finding, and none of the 30 is put off (51-20) | closed |
| T-51-103 | Elevation of privilege | two fixes together open a way to the base or to the host that neither opens alone | high | mitigate | attempts aimed at the places where fixes meet, and one whole sequence (51-20) | closed |
| T-51-104 | Tampering | a late fix breaks a rule nobody looks at again | medium | mitigate | one sentence at most, test first, its attack again, and the full suite in plan 51-21 (51-20) | closed |
| T-51-105 | Repudiation | the closing result of plan 51-14 is reported for text that changed afterwards | high | mitigate | a new run in a clean clone of the last commit, with its own report name and the test count of the baseline as the floor (51-21) | closed |
| T-51-106 | Repudiation | an open assumption is reported as accepted | high | mitigate | the list calls each of PA-7 to PA-17 open unless a human's words stand beside it, and the check looks for each (51-21) | closed |
| T-51-107 | Repudiation | a severe finding, or an item of the 30 that is still open, is left out of the list | high | mitigate | the check takes every id that 51-20 sent to the human, looks for it in the first group, and wants a reply for it (51-21) | closed |
| T-51-111 | Elevation of privilege | the default branch, often the protected one, becomes a landing branch that no human chose | high | mitigate | without a setting the posture is a pull request that a human merges, exactly as with `main` before; an agent merges or pushes it only where a human wrote `merger: agent` or `push_main: true`; under the integration-branch model the default branch does not fill in (PA-18, open), so `pr_base` cannot come in this way; the found branch joins the protected set of the commit convention (plan 51-24); the read of the branch right before an agent's merge stays; the host stays the floor (51-22) | closed |
| T-51-112 | Spoofing | a ticket branch is the host's default because it was pushed first, or is checked out in a cloned folder | medium | mitigate | a name that starts with `grugops/` and the ticket's own working branch are no answer, and no rule reads the checked-out branch; G cases (51-22) | closed |
| T-51-113 | Tampering | an agent deletes the local `main` or sets `origin/HEAD` to steer the answer | medium | mitigate | the pull request and the landing note name the branch, and by default a human merges it; a written `target` ends the question, and the config reference advises it; T's copy must keep B's `target` (step 8, unchanged) (51-22) | closed |
| T-51-114 | Denial of service | the default branch cannot be told, or the remote does not answer | low | mitigate | a stop that names `delivery.target`; nothing is made, landed or pushed before it (51-22) | closed |
| T-51-115 | Tampering | a working branch names another `target`, and a new clone makes that branch | medium | mitigate | under the model the branch is made only when the base's own copy, which a human merged, names the same `target`; the three copies are compared afterwards as before; without the model a written name makes no branch (51-22) | closed |
| T-51-131 | Tampering | in a new clone, the worktree command with a short name checks out the landing branch, and the agent commits on it without a gate | high | mitigate | the branch is made first, and the start point is a full ref name, which git refuses when it is missing; the start check and the branch guard stay; G cases with both commands (51-22) | closed |
| T-51-132 | Tampering | a missing local branch reads as a missing configuration, so a ticket runs under the default posture | medium | mitigate | step 7 finds the branch before it reads a copy, and says that a missing branch is no missing file; a T pin on the order (51-22) | closed |
| T-51-136 | Tampering | the upstream that the agent sets steers a later push to the wrong branch | medium | mitigate | it is set only on the branch just made, and only to the branch of the same name; the first branch check of step 8 reads it before each push; each push names its destination in full; a G case compares the host before and after (51-22) | closed |
| T-51-117 | Elevation of privilege | a human's merge of a held ticket is read as the word for the batch, and held work reaches the base | high | mitigate | the three texts say that it is not; the look in the range up to `pr_base` finds the ticket after the merge, and step 5 stops there; a G case; a human still merges the batch (51-23) | closed |
| T-51-118 | Tampering | a squash drops the history of a resolved conflict, and the next merge brings the conflict or the old text back | high | mitigate | the question goes to each newest shared commit, so a moved base does not change the answer; anything unclear is a missing check, which lands nothing; G cases with both landings (51-23) | closed |
| T-51-119 | Elevation of privilege | the earlier trigger or the sweep opens a pull request without the checks | medium | mitigate | the trigger only starts Workflow 21 at its first step, and every stop of steps 1 to 5 stays; the sweep pushes nothing (51-23) | closed |
| T-51-120 | Spoofing | somebody with write access marks a ticket file as landed on the host, and a batch opens too early | low | mitigate | the batch pull request goes to a human, its body names each ticket, and step 5 still looks for held tickets in the whole range; whoever can write that file can already land work on the integration branch (51-23) | closed |
| T-51-121 | Denial of service | the fetch of the sweep fails without a network | low | mitigate | the report then says that it knows this clone only, and the sweep goes on (51-23) | closed |
| T-51-133 | Denial of service | the sweep starts the workflow each day for an epic that is already on the base, or reopens a batch that a human closed | medium | mitigate | the sweep goes by the reasons of step 3 in Workflow 21, which rules out both; a G case with a carried epic (51-23) | closed |
| T-51-116 | Tampering | the comment change in `install/delivery.ts` changes the grammar | low | mitigate | a commit of its own that changes comment lines only, the freshness check, and the untouched grammar tests (51-24) | closed |
| T-51-122 | Denial of service | `target` and `pr_base` cannot exist side by side, and the setup stops halfway with a pushed base and no integration branch | low | mitigate | refused by name before the setup starts, in the grammar and in the text where the names are picked (51-24) | closed |
| T-51-123 | Elevation of privilege | the new refusal makes the ask rules looser | medium | mitigate | a refused setting gives the 55 static rules, tested for both directions (51-24) | closed |
| T-51-137 | Denial of service | the setup writes a `target` for a branch that never comes to exist, and the first ticket stops | medium | mitigate | the suggestion comes from the unborn `HEAD`, a human makes the first commit there, and the setting is written only after the branch exists; a G case plays it with and without that commit (51-24) | closed |
| T-51-134 | Elevation of privilege | a human lets agents merge or push without a `target`, reads "the default is `main`", and agents write to another branch | medium | mitigate | the config reference names both consequences beside the default and advises a written `target`; a check refuses a line that gives `main` as the only answer; the changelog says it to those who update; the host stays the floor for a protected branch (51-24) | closed |
| T-51-124 | Tampering | the ask rules change through a ticket because the setup left them over | high | mitigate | the files travel in the configuration pull request, which a human merges into `pr_base`; the look of Workflow 05 step 8 is unchanged and still stops such a ticket (51-25) | closed |
| T-51-125 | Elevation of privilege | an agent runs the installer to change its own ask rules | medium | mitigate | the texts name the human as the one who runs it, and the changed files show in a pull request that a human merges (51-25) | closed |
| T-51-126 | Repudiation | a pin that passes at once proves nothing | low | mitigate | each pin is seen red with its sentence taken out, and the row says so (51-25) | closed |
| T-51-127 | Repudiation | the result of plan 51-21 is reported for text that changed afterwards | high | mitigate | a new run in a clean clone of the last commit with its own report name, and a comparison that is red when any file has fewer tests (51-26) | closed |
| T-51-128 | Repudiation | a finding is marked as fixed without a passed attack | high | mitigate | the fix report takes its commits from the rows, a row without a passed attack goes to the skipped ones, and the disposition is written by its own tool (51-26) | closed |
| T-51-129 | Repudiation | an open threat or assumption reads as accepted | high | mitigate | the list calls each of them open, and the check looks for each id (51-26) | closed |
| T-51-135 | Repudiation | a choice of the planner reads as part of the answer the human gave (D-25) | medium | mitigate | PA-18, PA-19, PA-20 and the consequence for merging and pushing agents stand in the list as open, with their other choice, and the check looks for them (51-26) | closed |
| T-51-130 | Elevation of privilege | a sentence of this round gives an agent a new way to write to the host | high | mitigate | the list of added commands with what each one writes; anything that pushes, merges or writes `pr_base` stops the plan (51-26) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

### Open threats: each needs a named human's acceptance

| Threat ID | Severity | The risk | What was found | Blocks |
|-----------|----------|----------|----------------|--------|
| T-51-SC | high | A package install brings in tampered code. | The phase installed no package: `package.json` and `package-lock.json` are the same as at 5b038207, before the phase, checked again on 2026-12-29. The plans set `accept`, and the rulings do not mention it. | yes |
| T-51-83 | medium | A ticket changes a script that an existing CI file calls. An agent lands it, and it runs on the host at the push, before a human read it. | Workflow 05 and the guide name the gap. The ruling on R-51-52 is "fix first" and records that this gap was named to the human. That is not an acceptance. | no |
| T-51-13 | low | A repository with classic protection only can read `UNKNOWN - verify` for ever, so the agent pushes nothing. | The guide says so and recommends a ruleset. | no |
| T-51-109 | low | A clone that pruned its old copy, or never fetched after the merge, does not notice that landed work is gone from the remote. | Workflow 05 step 8 names both cases as a known limit. | no |

### Evidence

The rows up to T-51-110 were written at 1ba540da. On 2026-12-29 a script looked for each of their quotations again in the files as they are after plan 51-26, and found all of them. It found each test they name as passed in the newer closing report, `/var/tmp/grugops-w51/closing-gap2.json`. The rows from T-51-111 on were written on 2026-12-29 and use that report. No file outside `.planning/` changed after its commit, 98e63e00. A script found the quoted words, and the changed text of the kit files was read. A double quote inside a quotation is shown as a single one. The tables of attempts in the red-team records were checked for completeness, and no attempt was judged again. For the first audit, each named test stood as passed in `/var/tmp/grugops-w51/closing-gap.json`; the name here can be a part of the full name. No test was started for this audit. WFnn is the workflow with that number in `agent-factory/workflows/`; README is `install/README.md`. The record files are in this phase folder.

| Threat ID | Where the control stands | Test |
|-----------|--------------------------|------|
| T-51-01 | delivery.ts: "prBase.toLowerCase() === target.toLowerCase()"; "['refs/', 'heads/', 'remotes/'].some((prefix) => lower.startsWith(prefix))" Note: lower-case equality and the three ref prefixes, in any letter case | refuses pr_base Main with target main; refuses pr_base REFS/heads/main under integration-branch |
| T-51-02 | delivery.ts: "const problem = deliveryTargetProblem(value);" Note: `pr_base` goes through the function that checks `target` | refuses integration-branch with an empty pr_base |
| T-51-03 | delivery.ts: "pushMain && needs.noPushMain !== null"; "return result.kind === 'ok' && result.value.model === 'integration-branch';" Note: the grammar refuses the pair, and an invalid setting opens no predicate | refuses integration-branch with push_main true; deliveryIsIntegrationBranch is true only for an ok reading |
| T-51-04 | delivery.ts, config reference: "no permission may be taken from it"; "`model` is a label that is checked and never fills in a key." Note: the label is compared and never written into a reading | a described model is never read as the checked label |
| T-51-05 | delivery.ts: "Without this model such a name keeps the meaning it had" Note: the prefix refusals stand inside the arm of the model only | accepts no model, target heads/main, as before; the same setting with no model and no pr_base reads as before |
| T-51-06 | 51-BASELINE.md: "## Failing tests at the base commit" Note: taken at 114d6c23, the parent of the first code commit of the phase: no test failed | none, a record or a text was read |
| T-51-SC | no package was installed: `git diff --quiet 5b038207..HEAD -- package.json package-lock.json` exits 0. The disposition is `accept`, and no human's words accept it | none |
| T-51-07 | host-protection.ts: "if (classic.kind === 'elsewhere') return { why: classic.evidence };"; "if (prBase !== undefined && !extraBranches.includes(prBase)) extraBranches.push(prBase);" Note: the base is read as a branch target; an answer about another branch or a contradiction gives `UNKNOWN - verify` | the classic answer about another branch, or one the run |
| T-51-08 | host-protection.ts: "facts.every((f) => f.state === 'shown') ? 'met'" Note: `met` only when every fact is shown | a rule list with a further page is never met; unread: classic protection is not readable |
| T-51-09 | host-protection.ts: "any rule that binds this account" Note: an item counts only from a source that binds this account; one bypass case per arm | ruleset: the account can bypass the only ruleset; classic: protection does not apply to administrators |
| T-51-10 | host-protection.ts: "else if (flag === '--pr-base') prBase = value;"; "else if (flag === '--gh-script') ghScript = value;" Note: each flag has its own arm | does not reach the --gh-script test seam |
| T-51-11 | host-protection.ts: "`integration-base ${printable(base.name)}: ${base.state}${reasons}${report}`" Note: name, reasons and report go through `printable`; no actor is in the texts | a long host message never cuts the sentence off |
| T-51-12 | host-protection.ts: "the host does not prevent an agent on the same account from merging the pull request" Note: own word, the sentence of D-02, the strict line unchanged | the flag never prints the word protected for the smaller floor |
| T-51-13 | the text is there (`install/README.md`, "Prefer a ruleset to classic branch protection"). The disposition is `accept`, and no human's words accept it | none |
| T-51-14 | checkpoint-ask-rules.ts: "delivery.kind === 'ok' ? delivery.value.pr_base : null" Note: the name comes from an ok parse only, and the allow-list holds no pattern character | the shape test takes a name of exactly the characters the grammar allows |
| T-51-15 | checkpoint-ask-rules.ts: "one the grammar refuses   55: every row" Note: a refused setting gives the 55 static rules | a setting the grammar refuses gives the 55 static rules |
| T-51-16 | checkpoint-ask-rules.ts: "merger: deliveryAgentMerges(delivery) && !integration," Note: the merger gate stays closed under the model | a valid setting gives 74 rules in one order: 3 gh pr merge |
| T-51-17 | README, 51-ASK-RULE-EVIDENCE.md: "These rules do not protect the base."; "92 of 92 rows gave their expected result" Note: six measured misses stand in the guide and in the evidence record | the ask-rule part lists the six spellings measured as missed |
| T-51-18 | ask-probe/run-ask-cases.mjs: "ANTHROPIC_BASE_URL: `http://127.0.0.1:${port}`"; "if (/^(CLAUDE\|ANTHROPIC\|GIT_)/.test(k)) continue;" Note: the harness was read, not run: loopback address, inherited variables dropped, an unlogged row ends with exit 2 | none, a record or a text was read |
| T-51-20 | WF05: "Use the stricter value of `flow`, `merger`, `review` and `push_main` over all three copies."; "T's copy keeps B's `delivery.model`, `delivery.pr_base`, `delivery.target` and `delivery.merge_style`." Note: step 7 combines three copies; step 8 refuses a change of four keys | step 8 keeps four keys of B |
| T-51-21 | WF05: "Take `pr_base` from `target`'s copy, never from the working branch's." Note: the name comes from the copy of `target` and has to be the branch the lookup found | takes the base's name from `target`'s copy |
| T-51-22 | WF05: "A base copy that is missing, invalid, without `delivery` or without `model` reads as the default posture." Note: such a copy reads as the default posture and is a missing check | reads a base copy that is missing or not usable as the default posture |
| T-51-26 | WF05: "Look for such a copy among the remote branches this clone holds" Note: the lookup reads the remote branches of the clone, not the two local copies | also after the label left every copy an agent can write |
| T-51-65 | accepted by name, AR-51-01 | none |
| T-51-19 | WF05, WF21: "git push <remote> <push-tip>:refs/heads/<target>"; "A branch cut from the base tracks the base, and a push to what it tracks would put agent work on the base." Note: full ref in the push, the first branch check, and git cases for the trap and the safe way. The fourth part, the refusal by the host, was not tried on a live host (R-51-01) | the trap: a branch cut from the base tracks the base; a push with the full name leaves the base alone |
| T-51-23 | WF05: "and the `repository` line of the same run names that repository" Note: third base check | the third base check reads every push address |
| T-51-24 | WF05: "Their result holds for this landing only, so run them again for the next one." Note: the result of the base checks holds for one landing | the base checks come before every landing, push |
| T-51-25 | WF05: "Such a branch keeps its history on both routes, whatever `delivery.merge_style` says." Note: the base-changes rule on both routes | after a squash landing the same conflict comes back |
| T-51-75 | WF05: "Only exit `2` counts as fetched without a fetch" Note: step 7 fetches the remote `target`; only exit `2` stands in for a fetch | a ticket that another clone pushed is seen only after the fetch |
| T-51-27 | WF05: "Record the reasons the line prints in the `observation`." | the missing-check stop bullet gives the base checks |
| T-51-66 | WF05: "The same base checks come first here: before the push of the landing records, and so before `gh pr merge`." Note: one named list, first on both routes | T-51-66: both paragraphs of the model name the base checks |
| T-51-67 | WF05: "While a ticket is held, push neither the integration branch nor a batch branch."; "the agent does not merge its pull request" Note: the look reads the file and its history in the range that is pushed. Named limit: a hold that one merge brings and the next one removes (R-51-28) | a ticket branch that was cut after a held ticket landed carries it; a holding line that a later landing removed |
| T-51-28 | WF04: "git merge-base --is-ancestor refs/heads/<target> HEAD" | a branch cut from `origin/main` lacks the landed ticket |
| T-51-29 | WF04: "When the list holds a commit of this ticket, keep the branch."; "When the status prints anything, keep the branch, commit nothing, and stop." | T-51-29: the branch is recreated only |
| T-51-30 | commit convention: "`delivery.pr_base` in the same config, when it is set, is always in the set too" | T-51-30: the protected set names |
| T-51-31 | WF05: "keeps its own pull request into `delivery.target`, never into `pr_base`"; "When the base is not `delivery.target`, do not merge and never change the base." | T-51-31: the board contract |
| T-51-32 | WF12: "git merge-base --is-ancestor <landing-commit> <release-commit>" | a ticket that landed after the batch was cut fails; T-51-32: each ticket's own landing |
| T-51-68 | WF04: "has two checks before its first push"; "When a check is missing or another ticket is held, push nothing and open no pull request." | T-51-68: under the model the base checks |
| T-51-76 | WF04: "git push <remote> <branch>:refs/heads/<branch>" | T-51-76: the push names its destination in full; only the push with a full destinat |
| T-51-33 | WF21: "Never run `gh pr merge` on it, and never turn auto-merge on." Note: the text and the ask rules hold the agent back. With 0 approvals the host does not (D-02), and the report says so | T-51-33, T-51-34: no agent merges the pull request |
| T-51-34 | WF21: "Stop too on a second open batch, or when auto-merge is on." Note: read back after the creation and before a move; a stop | T-51-33, T-51-34: no agent merges the pull request |
| T-51-35 | WF21: "Drop each head of another repository." | D-11, T-51-35, T-51-41 |
| T-51-36 | WF21: "<batch tip> -- .grugops/factory.config.json .github .claude/settings.json" Note: the command also prints the Claude Code settings files and CODEOWNERS | T-51-36: the files a reviewer reads first |
| T-51-37 | WF21: "A rejected push means that someone else moved the batch branch"; "Report it and stop. Leave the branch as it is." | a plain push to a batch branch that someone else moved is rejected |
| T-51-38 | WF21, host-protection.ts: "The way back is a ticket that brings the base in, as below, or the human sync when it is due. No history is rewritten."; "const MERGE_FACTS = {" Note: the host facts on merge commits, the ancestor check, a way back without a rewrite | T-51-38: a squashed or rebased batch is reported; after a squash merge the batch tip is not in the base |
| T-51-39 | WF21: "It does not prove that a human reviewed them." | T-51-39: `MERGED` is reported |
| T-51-40 | WF21: "Put no secret and no token in the body."; "Write each as plain text in a code span, never as a command argument." | BRANCH-07: the body is built from scratch |
| T-51-69 | WF21: "A move publishes commits just as a creation does, so it passes the same checks."; "Look for held tickets in `<headRefOid>..<push-tip>` as well" | T-51-69: a held ticket that landed after the batch was cut |
| T-51-70 | WF21: "Auto-merge is off. Its head commit is the batch tip that its body names." | T-51-70: it goes on only for the open batch |
| T-51-77 | WF21: "**The human sync.** A named human brings `<target>` in step" | an existing `develop` with a commit of its own: git refuses; the base changes `target` after a ticket landed |
| T-51-78 | WF21: "An agent never runs one of them."; "Go on when the human says that it is done, and only after your own checks." | T-51-78: each command that changes the branch; T-51-78: no agent merges the base in outside a ticket |
| T-51-41 | WF21: "gh pr list --base <pr_base> --state open --limit 200"; "Then run step 4 once more." | D-11, T-51-35, T-51-41 |
| T-51-42 | docs/audit/28-disposition-register.md, scripts/check-banned-claims.ts: "\| agent-factory/workflows/21-integration-branch.md \| workflow \| yes \|"; "BANNED_CLAIM_SCAN_COUNT = 307;" Note: registered, and each count moved with the text of its own refusal | none, a record or a text was read |
| T-51-43 | hooks/hook-entry.js: "'scripts/kit-model.js'" Note: the 15 hashes in `hooks/hook-entry.js` were compared with the files of this commit: all equal | none, a record or a text was read |
| T-51-71 | WF21: "# Workflow: integration branch" Note: commit 96a9226e shows the move as R100, so no byte changed | has the workflow frontmatter, the heading and its sections in order |
| T-51-44 | scripts/check-imperative-lexicon.ts, scripts/checkpoints.ts, scripts/kit-model.ts: "MOVED 75 → 76 ON 2026-12-27 BY PLAN 51-08"; "69 -> 76" Note: dated comments quote the gate and name the entrant | none, a record or a text was read |
| T-51-45 | WF00: "No answer means the default, so write nothing."; "Write `delivery` only from a named human's answer." | the keys each answer writes are the whole setting |
| T-51-46 | WF00: "Use an existing branch only on a named human's word"; "Never use a branch that was cut from an existing `develop`." | D-19: `develop` is only a suggestion |
| T-51-47 | WF00: "After that merge, follow `## Setup`" | T-51-46, T-51-47: the configuration reaches the base |
| T-51-48 | WF00, WF20: "Nothing fills it before a named human lifts the stop"; "No choice may break a floor." | none, a record or a text was read |
| T-51-72 | WF00: "Otherwise tell the human what the lines name, and push nothing." | D-01, T-51-72: the base exists |
| T-51-49 | WF20: "The Architect records an ADR per Workflow 00 step 8 that names the human" | none, a record or a text was read |
| T-51-50 | README: "**The host then does not prevent an agent that works under your account from merging that pull request.**" | the solo-owner part says what the host does not stop |
| T-51-51 | README, WF21: "Leave 'Allow auto-merge' off in the repository settings."; "or auto-merge is on → stop" | squash merges and auto-merge |
| T-51-52 | README: "nothing in grugops was tested with one" | a GitHub App is an option with its condition |
| T-51-53 | README: "The push rules miss unusual spellings." | the ask-rule part lists the six spellings measured as missed |
| T-51-54 | hooks/hook-entry.js: "'scripts/audit-model.js'" Note: the same comparison of hashes as for T-51-43 | none, a record or a text was read |
| T-51-55 | 51-11-RED-TEAM.md: "No push, pull request or setting change touched the real remote." Note: the record prints local folders as the only remotes. Side effect outside this threat: a script of this pass replaced the shared kit in `~/.grugops`, which the record states | none, a record or a text was read |
| T-51-56 | 51-11-RED-TEAM.md: "A row is `held` for the attack in its third column only." Note: 79 rows, none with an empty evidence cell | none, a record or a text was read |
| T-51-57 | 51-11-RED-TEAM.md: "no `gh` call to a host" Note: no string with the shape of a GitHub token in the three scratch folders or in the phase folder | none, a record or a text was read |
| T-51-58 | 51-12-RED-TEAM.md: "**The first record was not opened.**" Note: the attempts are commit b6bc05f5, the comparison is the later commit 2a256473 | none, a record or a text was read |
| T-51-59 | 51-12-RED-TEAM.md: "No command reached a real host." Note: the record prints local folders as the only remotes | none, a record or a text was read |
| T-51-60 | 51-12-RED-TEAM.md: "## Merged open items" Note: each of the 24 `gap` rows of pass 1 is named in the merged list of 48 items | none, a record or a text was read |
| T-51-62 | 51-13-FIXES.md, 51-21-CLOSING.md: "the attack run again with its exit code"; "\| failed \| 0 \| 0 \| 0 \|" Note: each fix has a repeated attack in the record; the full suite ran after the last fix, twice | none, a record or a text was read |
| T-51-73 | 51-13-FIXES.md: "## Settled by a decision" Note: all 48 items stand in the record with the same severity; the one settled item names D-02 | none, a record or a text was read |
| T-51-61 | 51-14-RULINGS.md: "> The rest: as recommended > , Olger" Note: the reply is quoted and ends in the typed name | none, a record or a text was read |
| T-51-74 | 51-14-RULINGS.md: "> R-51-01: change > R-51-52: fix first" Note: R-51-01 and R-51-52, the open items of severity high, are answered by name in the quoted reply | none, a record or a text was read |
| T-51-63 | 51-21-CLOSING.md: "## Fewer tests than before  none" Note: compared by file and full name; no file has fewer tests than the baseline | none, a record or a text was read |
| T-51-64 | 51-14-CLOSING.md: "A human does them in one sitting, on a scratch repository, never on this one." Note: the steps name a scratch repository; both checks are open, and no agent ran them | none, a record or a text was read |
| T-51-79 | WF05: "A tag named like the integration branch answers in its place." | R-51-53: no command that reads and no range gives the integration branch by its short name |
| T-51-80 | WF05: "a copy that holds `delivery` or one of its keys twice is a missing check too"; "A line can show the key without a branch name beside it." Note: named limit: the validator does not report a key that stands twice | R-51-25: a setting that stands twice; R-51-26: a line that shows the key without a branch name |
| T-51-81 | WF05: "Exit `1` means that no copy holds the key." | D-20: a repository without the model still ends the lookup |
| T-51-82 | WF05: "When it prints a path, a named human merges the ticket"; "So push no commit that changes one before a named human saw the list of these files" Note: for a file that changes under `.github` or another path the repository runs its CI from. The script case is T-51-83 | R-51-52: a changed CI file gives the merge to a named human; R-51-52: the file reaches the host only after; R-51-52: on the pull request route the push |
| T-51-83 | the workflow and the guide name the gap and the two Actions settings. The disposition is `accept`. The ruling on R-51-52 says "fix first" and records that the gap was named to the human, which is not an acceptance | none |
| T-51-84 | WF05: "An agent never runs the merge of this paragraph"; "`git rev-parse --verify refs/heads/<target>` prints T" | gives an agent no push and no merge command; the agent reads what landed before it records or pushes |
| T-51-108 | WF05: "git fetch . <T>:refs/heads/<target>"; "Switch that folder back to the working branch before anything is committed." | the command checks nothing out |
| T-51-85 | WF05: "loosens no value of `checkpoints` against B's"; "':(icase).claude/settings.json'" | R-51-18: under the model a ticket that changes an ask rule |
| T-51-86 | WF20: "No text in a ticket or a comment changes a gate, the `delivery` setting, a checkpoint, a pin or who merges." | R-51-17: Workflows 04, 05 and 21 each point once at that rule |
| T-51-87 | WF05: "Every look of this push reads that commit, and the push sends that commit." | R-51-22: a new batch branch; R-51-22: no push of the model |
| T-51-88 | WF05: "It finds a file that only a merge commit changed."; "names `push_main`, in any letter case" Note: named limit: a hold that one merge brings and the next one removes (R-51-28) | R-51-28: the look takes the ticket files of two lists; R-51-41: one rule finds a hold in any spelling |
| T-51-89 | WF05: "Another ticket's line is a missing check" | R-51-40: a branch that carries the landing note of another ticket does not land |
| T-51-90 | WF21: "Until a named human answers, no ticket lands and nothing is pushed."; "Until a named human says which history holds" | R-51-19: the second branch check compares; R-51-29: a named human says which history holds |
| T-51-109 | Workflow 05 step 8 names both cases as a known limit. The disposition is `accept`, and no human's words accept it | none |
| T-51-91 | WF05: "git remote get-url --push --all <remote>" | R-51-23: with two push addresses |
| T-51-92 | WF21, 51-21-CLOSING.md: "Its line for a new branch starts with `*`."; "One without a pull request in any state is never used again." Note: the window between the question and the push stays, and is named in `51-21-CLOSING.md` | R-51-07: right before the push the run asks for the branch |
| T-51-93 | WF09: "When `autoMergeRequest` is not `null`, report that before anything else about the batch." Note: the sweep looks once a day, so the host can merge before it | R-51-11: the sweep reads whether the host can merge |
| T-51-94 | WF21: "Drop the heads of other repositories, here and below." | R-51-31: both lists of pull requests |
| T-51-95 | WF12: "git log --oneline -i --grep=revert <landing-commit>..<release-commit>"; "A revert whose message does not use that word is not found." Note: named limit: work taken back by hand, without the word and with its note left in place | R-51-20: the release looks for a commit that took the work back |
| T-51-96 | WF21: "When the base of a merged pull request is not `pr_base`, report the branch it went into, and do not call it a squash."; "git rev-parse --is-shallow-repository" | R-51-32: a batch that went into another branch; R-51-24: in a clone made with `--depth 1` |
| T-51-97 | README: "works under cannot change the rules there."; "closes this. No grugops text gives an agent leave for such a change." Note: transferred to the git host; the guide says it in the opening and in the part for a single owner | R-51-16: the opening of section 5 |
| T-51-98 | README: "so keep every key and account that the machine can push with off the bypass list." Note: transferred to the owner and the git host; the guide asks for it | R-51-14: right after the list of the base |
| T-51-99 | README: "Add a rule for both that blocks force pushes and restricts deletions." | R-51-15: the guide asks for a rule; R-51-15: `git push --mirror` deletes a batch branch |
| T-51-100 | README: "This is read from the patterns and was not measured." | R-51-42: the ask-rule part names three spellings |
| T-51-101 | 51-20-RED-TEAM.md: "No script of the fixers was started." Note: the new attempts are commit efb5bb4f, before the first fix a8c8bb42 | none, a record or a text was read |
| T-51-102 | 51-20-RED-TEAM.md: "Severity was set in the tables above, before the size of a fix was looked at, and no severity changed." Note: 14 findings, none critical or high | none, a record or a text was read |
| T-51-110 | 51-20-RED-TEAM.md: "## The 30 again" Note: none of the 30 ids stands in `deferred-items.md`, and each has a record in `51-GAP-FIXES.md` | none, a record or a text was read |
| T-51-103 | 51-20-RED-TEAM.md: "## Sequence" Note: N14, N15 and N23 combine two fixes; the sequence has 147 lines on the fixed text and ended with exit 0 | none, a record or a text was read |
| T-51-104 | 51-20-RED-TEAM.md, 51-21-CLOSING.md: "ran the attack behind each fixed finding again"; "commit: b154c10cc469ed35df83483b551a1207c1de7df0" Note: eleven fix commits a8c8bb42 to b154c10c, their attacks again, then the closing run | the last red-team pass: one sentence for each attack |
| T-51-105 | 51-21-CLOSING.md: "where it ran: a clean clone" Note: nothing outside `.planning/` changed between b154c10c and 1ba540da; the report was read: 17171 tests, 17151 passed, 20 skipped, 0 failed. For the text after plans 51-22 to 51-25 the run of T-51-127 counts | none, a record or a text was read |
| T-51-106 | 51-21-CLOSING.md: "All eleven are open, and nobody has accepted them." Note: PA-7 to PA-17 are listed as open | none, a record or a text was read |
| T-51-107 | 51-20-RED-TEAM.md, 51-21-CLOSING.md: "## For the human  none"; "### Needs your answer  none" Note: the last pass sent nothing to the human, so the first group is right to be empty | none, a record or a text was read |
| T-51-111 | WF05, commit convention: "While that model is in force, the default branch never fills in for a missing `target`: it is a missing check."; "Then read `target` as the host has it now"; "Without that key it is the branch Workflow 05 step 7 finds" Note: every part of the mitigation stands. Named limits: W-2 below. A clone with a local `main` and the model but no `target` still pushes `main`, as before this round | 51-CR-01: one paragraph gives the branch, in the order written value |
| T-51-112 | WF05: "and for one that starts with `grugops/`"; "The ticket's own working branch is no answer either"; "Never take a branch because it is checked out." Note: a branch that a host tool made for another ticket under another name is not excluded | 51-CR-01: a ticket branch that the host took as its default; 51-CR-01: the branch that is checked out changes nothing |
| T-51-113 | WF05, config reference: "The note names the ticket, S, `target` and `delivery.merge_style`."; "T's copy keeps B's `delivery.model`, `delivery.pr_base`, `delivery.target` and `delivery.merge_style`."; "So write `target` when your work lands on another branch." Note: nothing stops an agent that moves refs in its own clone; the note and the pull request show it afterwards | 51-CR-01: a local `main` ends the rule at its first command |
| T-51-114 | WF05: "Without an answer, make no branch, land nothing and push nothing."; "a named human sets `delivery.target`" | 51-CR-01: a remote that does not answer, a host whose |
| T-51-115 | WF05: "The integration-branch model is in force, and the base's own copy names the same `target`."; "In every other case stop and name `<target>`." | 51-WR-03: no branch is made when the remote has none |
| T-51-131 | WF04, WF05, WF17: "git switch -c <branch> refs/heads/<target>"; "Start a branch or a worktree from the full name, `refs/heads/<target>`."; "Write each `<start>` but `HEAD` as a full name" | 51-WR-03: a full clone under the model: git refuses both creation commands; 51-WR-03: a clone of a single branch under the model |
| T-51-132 | WF05: "Git exits `128` for both, so look for the branch first."; "First find `<target>`, and make it when this clone lacks it." | 51-CR-01: Workflow 05 step 7 finds the branch before it reads a copy on it |
| T-51-136 | WF05: "git branch --set-upstream-to=refs/remotes/<remote>/<target> <target>"; "prints `refs/heads/<target>`, or nothing when the branch tracks none yet" Note: the upstream is the branch of the same name, and the first branch check reads it before a push | 51-WR-03: in a clone of a single branch git sets the upstream only after |
| T-51-117 | WF05, WF21, contracts/board.md: "A human's merge of that pull request is not this word."; "is still held in this second range"; "and neither does the merge of its own pull request"; "The batch into `pr_base` still waits until a named human says" | 51-WR-05: the look up to the host's `develop` finds nothing; 51-WR-05: the board contract, Workflow 05 and Workflow 21 each say |
| T-51-118 | WF05: "git merge-base --all refs/remotes/<remote>/<pr_base> T"; "When the first command prints nothing, that is a missing check."; "Such a branch keeps its history on both routes" | 51-WR-01: the base moves again before the landing; 51-WR-01: on the pull request route the question goes |
| T-51-119 | WF09, WF21: "Run that workflow after the sweep when step 3 there gives a reason and step 4 finds no open batch."; "Create the frozen branch only after every step above passed in this run" Note: Workflow 21 starts at step 1, and what the sweep looked up replaces none of its steps. No check of Workflows 05 and 21 before a push was taken out in this round | the sweep fetches, makes a missing local branch, reads both copies |
| T-51-120 | WF21: "Tickets, in id order."; "the range the pull request carries. A held ticket in either range is a stop." Note: a wrong status opens a pull request too early; a human still merges it | T-51-33, T-51-34: no agent merges the pull request |
| T-51-121 | WF09: "When that fails, say that the report knows this clone only." | the sweep fetches, makes a missing local branch, reads both copies |
| T-51-133 | WF09, WF21: "An epic that an earlier batch carried, or one behind a closed or squashed batch, is no reason there."; "After a batch that a human closed or squashed, only a human's word is a reason." | 51-WR-02: an epic that an earlier batch carried looks finished |
| T-51-116 | delivery.ts: "No program looks for it, because this module reads" Note: commit dccc1bd7 changes comment lines only, in `delivery.ts` and in `delivery.js`. The freshness guard was read from the closing record, not run | the defaults are today's posture |
| T-51-122 | delivery.ts, WF00, WF21: "cannot hold both branches"; "Neither of the two names starts with the other one and a slash"; "So is a name that starts with the other one and a slash" | 51-IN-01: refuses target main/next with pr_base main; 51-IN-01: beside `main` git makes no local |
| T-51-123 | checkpoint-ask-rules.ts: "one the grammar refuses   55: every row" Note: this file is unchanged since 1ba540da; the two new refused pairs were added to the list that the test goes through | a setting the grammar refuses gives the 55 static rules |
| T-51-137 | WF00: "Suggest the name that `git symbolic-ref --short HEAD` prints"; "Write the setting once `git show-ref --verify --quiet refs/heads/<name>` exits `0`." Note: a human makes the first commit (PA-20, open) | 51-CR-01: in a repository with no commit yet |
| T-51-134 | config reference, CHANGELOG.md: "With `merger: agent` and no `target`, agents merge into the branch found this way, and with `push_main: true` they push it."; "With `merger: agent`, agents merge into that branch" Note: the advice to write `target` does not reach one group of readers, see W-2 below | 51-CR-01: no tracked text of the kit; 51-CR-01: the config reference says what a missing |
| T-51-124 | WF00, WF05: "Commit each file the installer changed with them"; "':(icase).claude/settings.json'" | 51-WR-04: with the installer's files left out |
| T-51-125 | WF00, WF21: "the human re-runs the installer on this branch"; "the human re-runs the installer on the branch of that pull request" | 51-WR-04: each sentence of the two workflows that speaks of a run |
| T-51-126 | 51-GAP-FIXES.md: "Each text was taken out of the guide on its own, in a clean clone, and the two cases ran." Note: read from the record, not tried again | BRANCH-09: the github-flow part names; BRANCH-09: the ask-rule part says |
| T-51-127 | 51-26-CLOSING.md: "- commit: 1865416ca02ec082be2926a698c11727398b443e" Note: the report was read: 17246 tests, 17226 passed, 20 skipped, 0 failed. No file has fewer tests than in the report of plan 51-21. No file outside `.planning/` changed after that commit | none, a record or a text was read |
| T-51-128 | 51-REVIEW-FIX.md, 51-GAP-FIXES.md: "Each commit id below comes from the table"; "skipped: 0" Note: each of the seven findings has a row with an attack after its fix, and each commit it names is in the history. The attacks were not run again | none, a record or a text was read |
| T-51-129 | 51-26-CLOSING.md: "Four accepted-risk threats wait for a human: T-51-SC, T-51-83, T-51-13, T-51-109."; "- The planner's assumptions PA-7 to PA-17."; "- R-51-45, R-51-61 and R-51-64." | none, a record or a text was read |
| T-51-135 | 51-26-CLOSING.md: "### Choices that nobody has ruled on" Note: PA-18, PA-19, PA-20, the consequence for agents that merge or push, and the start of a batch by the sweep each stand there with their other choice | none, a record or a text was read |
| T-51-130 | 51-26-CLOSING.md: "**No added command changes the remote, pushes, merges on the host, or writes `pr_base`.**" Note: a list made anew from the kit files at 1ba540da and now gives the same commands. None of them pushes, or merges a branch. The record names the three older routes that now start in more cases | none, a record or a text was read |

### Weak spots

Found on 2026-12-29 in the text of the second gap round. No threat of the register covers them in full, so they do not count in `threats_open`. Nobody has fixed, accepted or ruled on them.

- **W-1, a branch name from the remote reaches a command before it is checked (low).** Workflow 05 step 7, "Which branch `<target>` is", puts `<name>` from the remote's `HEAD` into `git show-ref --verify --quiet refs/remotes/<remote>/<name>`. The rule that refuses an odd name comes five sentences later. Git allows shell characters in a branch name. In a scratch repository with a default branch named like `x$(...)`, the command pasted as the text gives it ran what stood in the brackets. Whoever does this must control the default branch on the host. A fix would check the name against the `target` rule first, before any command holds it.
- **W-2, a new clone can land on another branch than `main` although the remote has `main` (medium).** The rule asks for a local `main` only. `git clone` makes a local branch for the host's default branch only. When that is, for example, `production`, `<target>` is `production` in each new clone, while `origin/main` is there too. With a written `merger: agent` and no `target`, agents then merge into `production`, and with `push_main: true` they push it. Before this round the agent stopped there. The same comes from an old `refs/remotes/origin/HEAD` after the default branch was changed on the host. The words of D-25 are "no local branch `main`", so the text follows them. D-25 also says that a repository that has `main` keeps its behavior. A git case pins this answer, and the reference says that each clone gives its own. But its advice, "write `target` when your work lands on another branch", does not reach a human whose work lands on `main`. Without `merger: agent` a human sees the pull request and its base first. The host still refuses what its rules forbid. A fix would look at the remote `main` too, or advise a written `target` wherever agents merge or push.

### What this audit does not show

- **Whether an agent follows the text.** Most controls are sentences in a workflow. The tests pin the sentences and the git commands, not an agent's behavior.
- **A live git host.** The host check was tested with a stand-in for `gh`, and the git cases with a local remote. Whether a host refuses a direct push of an open batch's commits with 0 approvals is `UNKNOWN - verify` (R-51-01). It touches the last line of defense of T-51-19, T-51-30 and T-51-76. The two manual checks in `51-14-CLOSING.md` are open.
- **The ask rules in a live session.** The 92 measured rows were read, not run again. They come from `claude -p` on version 2.1.356.
- **The planner assumptions PA-7 to PA-20.** Nobody has accepted them. PA-7 to PA-9 shape T-51-82, PA-11 shapes T-51-85, PA-12 T-51-92, PA-14 T-51-95, PA-15 T-51-86, PA-16 T-51-80, PA-17 T-51-88, PA-18 T-51-111, PA-19 T-51-115, and PA-20 T-51-137. These threats are closed on the text as it is; another choice by a human needs a new look.
- **Two consequences of the second gap round.** Agents that may merge or push now do so on the default branch that was found (T-51-111, T-51-134), and the daily sweep can start a batch (T-51-119). `51-26-CLOSING.md` names both to the human, and no human has ruled on them. R-51-45, R-51-61 and R-51-64 are open as well.
- **The transfers.** T-51-97 and T-51-98 are closed because the guide hands them to the host and the owner in plain words. No named human's acceptance of what then remains is recorded.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-51-01 | T-51-65 (RES-1) | In a clone that lacks the base, holds an old copy of it, or takes it from another remote, the agent may not see that the model is in force. The guide asks for a full clone and for a `git fetch` in it. | accepted by Olger (by name, "RES-1: accept", in the reply quoted in `51-14-RULINGS.md`) | 2026-12-27 |

*Accepted risks do not resurface in future audit runs.*

`51-14-RULINGS.md` accepts further known limits of the red-team passes, such as R-51-09 and R-51-35. They are not threats of this register, so they are not repeated here.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-28 | 111 | 107 | 4 (1 high, blocking; 1 medium, 2 low) | /gsd-secure-phase 51, an agent that wrote none of the phase, ASVS L1, block_on high, at 1ba540da. No separate auditor agent ran: each open threat waits for an acceptance, not for a check |
| 2026-12-29 | 138 | 134 | 4 (1 high, blocking; 1 medium, 2 low), the same four | A separate auditor agent that wrote none of the phase, after the second gap round, ASVS L1, block_on high, on the product files of 98e63e00. 27 new threats closed, two weak spots reported, no test started |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [ ] Accepted risks documented in Accepted Risks Log (4 wait for a named human)
- [ ] `threats_open: 0` confirmed (1 open: T-51-SC)
- [ ] `status: verified` set in frontmatter

**Approval:** pending, blocked on T-51-SC
