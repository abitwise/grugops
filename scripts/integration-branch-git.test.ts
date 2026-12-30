// integration-branch-git.test.ts — the git behavior the integration-branch model rests on (phase 51, plan 51-04,
// D-07 to D-12, BRANCH-05, BRANCH-06).
//
// The workflow text tells an agent which git command to run and what its answer means. These cases run the same
// commands and show the answers, so the text cites behavior that was seen:
// - the upstream trap: a branch cut from the base tracks the base, and a push to what it tracks moves the base;
// - the frozen batch branch, and the plain push that git refuses when someone else moved that branch;
// - the fast-forward after a merge commit, and its refusal after a squash or after new tickets;
// - a ticket that brings the base in: a squash landing leaves the conflict behind, a merge commit does not;
// - the lookup that finds the base from the base's own copy of the setting, and the two clones in which it finds nothing
//   (residual risk RES-1, which a named human accepted, 51-14-RULINGS.md);
// - the fetch of the remote `target`, without which a ticket merged on the host stays unseen;
// - the two checks of the integration branch itself, and the first push of one the remote does not have yet (51-05);
// - the look for held tickets in the range a push would carry, and in its history (51-05);
// - the start of a ticket branch, and its first push while it still tracks the base (51-06);
// - the release check, which asks for each ticket whether the commit that landed it is in the release commit (51-06);
// - every way to set the model up or to change it later, walked until the copies agree, with the commands a human runs
//   (51-07; planner assumption PA-6, which a named human accepted, 51-14-RULINGS.md);
// - the lookup in a file with an odd layout, and beside a second remote that holds the base too (51-15);
// - a tag that has the name of the integration branch, beside which only the full name reads the branch (51-15);
// - the move of a batch, the reading behind its body, and the order of the checks after the human's merge (51-07);
// - the one command with which a named human merges a ticket, and the states another way of merging leaves (51-16);
// - the two comparisons that find a ticket which changes what asks the human, and the order of the checkpoint values (51-16);
// - the one commit that a look reads and its push sends, and the look for a hold that a merge commit brought or that is
//   spelled in another way (51-17; planner assumption PA-17, open);
// - a landing note of another ticket on a ticket's branch (51-17);
// - a push that goes to two addresses, and a remote integration branch that was deleted or rewritten, with the commands a
//   human runs for each answer (51-17);
// - the question before the push of a new batch branch, the line that push prints, and the search for a human's word on a batch
//   branch without a pull request (51-18; planner assumption PA-12, open);
// - the check of a merged batch in a clone that lacks the older commits (51-18);
// - the look for a commit that took a ticket back before a release, and the folder that keeps the integration branch checked
//   out after the setup (51-18; planner assumption PA-14, open);
// - a mirror push, which deletes an open batch branch, and a remote that refuses deletions (51-19);
// - the rule that finds the landing branch without a written setting, in clones of many states, and the commands that make it
//   in a clone that lacks it (51-22; 51-CR-01, 51 D-25);
// - a new clone under the model, in which a ticket and a fresh worktree start from the integration branch once the clone has made
//   it (51-22; 51-WR-03);
// - the question whether a ticket brings base changes, also when the base moved on after the ticket took it in (51-23; 51-WR-01);
// - an epic whose last ticket was merged on the host, one whose tickets landed in two places, and one that an earlier batch
//   carried (51-23; 51-WR-02);
// - a held ticket whose own pull request a human merged: free for the integration branch, still held for a batch (51-23;
//   51-WR-05, 51 D-26);
// - a repository without a commit, in which the setup suggests the branch of the first commit, and a human makes that commit
//   (51-24; 51-CR-01; planner's reading PA-20, open);
// - two branch names of which one starts with the other one and a slash, which git cannot hold together (51-24; 51-IN-01);
// - the files that the installer changes for the setting, left out of the configuration's pull request and carried by it (51-25;
//   51-WR-04);
// - the rule for the landing branch in a clone whose host renamed or changed its default branch after the clone was made, beside a
//   `main` that is not the default, and with a remote that does not answer (51-27; 51-WR-07, 51-W-2, 51 D-28; planner's
//   reading PA-21, open);
// - a branch name from a remote or from the machine's git setting that holds shell text, which no command may hold: in the rule,
//   in the lookup and in the number of the next batch (51-27; 51-W-1);
// - a new repository whose human gave no answer at setup, with the first commit that setup asks for and without it (51-28;
//   51-WR-08; planner's readings PA-19 and PA-20, open);
// - the installer's record, which holds the paths of one machine: kept out of the setup's commit and ignored by git, whatever git
//   knew about it before, in the clone that ran the setup and in a second one (51-28; 51-WR-06);
// - an existing integration branch that still tracks that record: the setup leaves the person's file alone, and the file leaves the
//   branch by the fast-forward or by a human's commit in a new folder (51-30; 51-WR-11, G-51-04; planner's readings PA-22 and
//   PA-23, open);
// - the same record before the first commit of the setup and after every answer: no commit holds it, the first landing finds a clean
//   folder, and a record that git tracks already stays tracked except under the integration-branch model (51-31; 51-W-3, 51-WR-12;
//   planner's reading PA-25, open);
// - a folder without a commit beside a remote that has commits: the setup continues those, and no line of the project goes (51-31;
//   51-WR-10; planner's reading PA-26, open);
// - a `target` or a `pr_base` from a branch's own copy that breaks the rule for names, which no command may hold (51-31; 51-WR-13);
// - the commit guard on the host's default branch while tickets land on another one (51-31; 51-WR-09; planner's reading PA-24, open);
// - files that the person staged before the agent started, among them the installer's record: no commit holds it, and in a folder
//   without a commit the setup empties the index and keeps each file and each staged text (51-33; 51-WR-14, G-51-05; planner's
//   reading PA-27, open);
// - the commit guard while no branch is checked out, in a repository without a commit, and in a rebase (51-33; 51-WR-15; planner's
//   reading PA-28, open);
// - the look at the index before each commit, in a project that was set up before the setup kept the record out (51-33; 51-W-5;
//   planner's reading PA-29, open);
// - a ticket branch from before the setup, which still tracks the installer's record: opened, left, cut beside and brought up to
//   date without a loss of the person's file, up to its landing (51-34; 51-T-175, T-51-175; planner's readings PA-30 and PA-31, open);
// - the human's commands that keep the work of a deleted integration branch, also with `fetch.prune` (51-34; 51-WR-16).
//
// Git itself is under test here, not code of this repository, so no case was red before some code existed.
//
// Every repository is made at test time in a scratch folder, with a bare repository beside it as the host. No case names
// a real remote. No case uses a shell. The number of a refusal is asserted only where git documents it: exit 1 of
// `git merge-base --is-ancestor`, exit 1 of `git grep` for no match, exit 2 of `git ls-remote --exit-code` for no ref.
//
// Voice: clear professional voice (CLAUDE.md hard rule).

import { describe, it, expect, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { parseDeliveryConfig } from "../install/delivery.js";
import { CHECKPOINT_DEFAULTS, DISPOSITIONS, type Checkpoint, type Disposition } from "./checkpoints.js";
import { fixtureEnv, fixtureGit } from "./runnable-ref/upstream-fixture.test-support.js";

// ── The commands, once ───────────────────────────────────────────────────────────────────────

/** The workflow whose text has to hold a command: the setup, the ticket, the gate, the release, the claim or the integration-branch workflow. */
type Workflow = "00-bootstrap-greenfield.md" | "04-ticket-to-pr.md" | "05-pr-quality-gate.md" | "12-release.md" | "17-task-claim.md" | "21-integration-branch.md";

interface GitCommand {
  /** The command as the workflow text gives it, with its placeholders. */
  readonly text: string;
  /** The workflow that has to hold `text`. */
  readonly workflow: Workflow;
  /** The plan that puts `text` there and adds the check for it; "before 51" was there already. */
  readonly plan: "before 51" | "51-04" | "51-05" | "51-06" | "51-07" | "51-09" | "51-13" | "51-14" | "51-15" | "51-16" | "51-17" | "51-18" | "51-19" | "51-22" | "51-23" | "51-24" | "51-25" | "51-27" | "51-28" | "51-30" | "51-31" | "51-33" | "51-34";
}

const COMMANDS = {
  /** What the branch tracks. */
  tracked: {
    text: "git for-each-ref --format='%(upstream:remoteref)' refs/heads/<target>",
    workflow: "05-pr-quality-gate.md",
    plan: "before 51",
  },
  /** The push to what the branch tracks: right for `push_main`, the trap for an integration branch. */
  pushTracked: { text: "git push <remote> <target>:<remoteref>", workflow: "05-pr-quality-gate.md", plan: "before 51" },
  /** Whether the local branch holds the remote one. */
  inStep: { text: "git merge-base --is-ancestor <target>@{upstream} refs/heads/<target>", workflow: "05-pr-quality-gate.md", plan: "before 51" },
  /** The lookup: the copies of the setting on the remote branches this clone holds. */
  lookup: {
    text: "git grep -F '\"pr_base\"' $(git for-each-ref --format='%(refname)' refs/remotes/<remote>/) -- .grugops/factory.config.json",
    workflow: "05-pr-quality-gate.md",
    plan: "51-04",
  },
  fetchBase: {
    text: "git fetch <remote> refs/heads/<pr_base>:refs/remotes/<remote>/<pr_base>",
    workflow: "05-pr-quality-gate.md",
    plan: "51-04",
  },
  showBase: {
    text: "git show refs/remotes/<remote>/<pr_base>:.grugops/factory.config.json",
    workflow: "05-pr-quality-gate.md",
    plan: "51-04",
  },
  askTarget: {
    text: "git ls-remote --exit-code --heads <remote> refs/heads/<target>",
    workflow: "05-pr-quality-gate.md",
    plan: "51-04",
  },
  fetchTarget: {
    text: "git fetch <remote> refs/heads/<target>:refs/remotes/<remote>/<target>",
    workflow: "05-pr-quality-gate.md",
    plan: "51-04",
  },
  /** The host's own copy of the branch a ticket's pull request goes into, read right before an agent merges it. */
  showTarget: {
    text: "git show refs/remotes/<remote>/<target>:.grugops/factory.config.json",
    workflow: "05-pr-quality-gate.md",
    plan: "51-13",
  },
  /** Every address a push goes to; one can be another one than the address of a fetch. */
  pushAddress: { text: "git remote get-url --push --all <remote>", workflow: "05-pr-quality-gate.md", plan: "51-05" },
  /** The human's command for a branch that tracks another one. */
  trackNothing: { text: "git branch --unset-upstream <target>", workflow: "05-pr-quality-gate.md", plan: "51-05" },
  /** Whether the local integration branch holds the fetched copy of the remote one. */
  targetInStep: { text: "git merge-base --is-ancestor refs/remotes/<remote>/<target> refs/heads/<target>", workflow: "05-pr-quality-gate.md", plan: "51-05" },
  /** Whether this clone still holds a copy of a branch that the remote does not have: 0 is yes, 1 is no. */
  oldCopy: { text: "git show-ref --verify --quiet refs/remotes/<remote>/<target>", workflow: "05-pr-quality-gate.md", plan: "51-17" },
  /** The work that only the old copy of a deleted branch holds. */
  lostWork: { text: "git log --oneline refs/heads/<target>..refs/remotes/<remote>/<target>", workflow: "05-pr-quality-gate.md", plan: "51-17" },
  takeTargetElsewhere: {
    text: "git fetch . refs/remotes/<remote>/<target>:refs/heads/<target>",
    workflow: "05-pr-quality-gate.md",
    plan: "51-05",
  },
  takeTargetHere: { text: "git merge --ff-only refs/remotes/<remote>/<target>", workflow: "05-pr-quality-gate.md", plan: "51-05" },
  /** The ticket files the commits of a range changed. */
  ticketFiles: {
    text: "git log --format= --name-only refs/remotes/<remote>/<target>..<push-tip> -- memory-bank/plans/tickets/",
    workflow: "05-pr-quality-gate.md",
    plan: "51-05",
  },
  /** The ticket files that differ over a range, among them one that only a merge commit changed. */
  ticketDiff: {
    text: "git diff --name-only refs/remotes/<remote>/<target>...<push-tip> -- memory-bank/plans/tickets/",
    workflow: "05-pr-quality-gate.md",
    plan: "51-17",
  },
  /** The changed lines of the commits of a range that touched the key which holds a ticket. */
  holdHistory: {
    text: "git log -p -U0 --format=%h -i -G'push_main' refs/remotes/<remote>/<target>..<push-tip> -- <ticket-file>",
    workflow: "05-pr-quality-gate.md",
    plan: "51-05",
  },
  /** The landings of a ticket after the tip that a human's word covered. */
  laterLanding: {
    text: "git log --format=%h --diff-filter=A -G'^Landing: <ID> ' <covered-tip>..<push-tip> -- ':(glob).grugops/context/*/notes/*.md'",
    workflow: "05-pr-quality-gate.md",
    plan: "51-14",
  },
  /** The commit a ticket branch and the integration branch share, against which step 8 compares the ticket's files. */
  landingBase: { text: "git merge-base refs/heads/<target> T", workflow: "05-pr-quality-gate.md", plan: "51-15" },
  /** The whole copy behind a line of the lookup that shows the key without a branch name. `<ref>` is the line's full name. */
  showNamed: { text: "git show <ref>:.grugops/factory.config.json", workflow: "05-pr-quality-gate.md", plan: "51-15" },
  /** The one command of a named human who merges a ticket on the local integration branch; `<T>` is the full commit id. */
  humanLand: { text: "git fetch . <T>:refs/heads/<target>", workflow: "05-pr-quality-gate.md", plan: "51-16" },
  /** The one commit that the looks of a push read and that the push sends, `<push-tip>`. */
  takePushTip: { text: "git rev-parse --verify refs/heads/<target>", workflow: "05-pr-quality-gate.md", plan: "51-17" },
  pushTarget: { text: "git push <remote> <push-tip>:refs/heads/<target>", workflow: "05-pr-quality-gate.md", plan: "51-05" },
  /** After the first push, because the push of a commit id sets no upstream. */
  setUpstream: {
    text: "git branch --set-upstream-to=refs/remotes/<remote>/<target> <target>",
    workflow: "05-pr-quality-gate.md",
    plan: "51-17",
  },
  /** The notes that a landing brings, among which another ticket's landing line does not belong. */
  notesOfTip: { text: "git diff B T -- ':(glob).grugops/context/*/notes/*.md'", workflow: "05-pr-quality-gate.md", plan: "51-17" },
  /** The push of the landing records to the ticket's own branch. */
  pushTip: { text: "git push <remote> HEAD:refs/heads/<branch>", workflow: "05-pr-quality-gate.md", plan: "51-05" },
  /** The newest commits that the base and a ticket share. Without `--all` git prints one of them, also when there are more. */
  sharedWithBase: { text: "git merge-base --all refs/remotes/<remote>/<pr_base> T", workflow: "05-pr-quality-gate.md", plan: "51-23" },
  /** Whether the landing branch holds one of those commits: 1 means that the ticket brings it, a base change. */
  sharedInTarget: { text: "git merge-base --is-ancestor <shared> refs/heads/<target>", workflow: "05-pr-quality-gate.md", plan: "51-23" },
  /** Whether a ticket branch holds everything on the landing branch, before its first commit. */
  startHoldsTarget: { text: "git merge-base --is-ancestor refs/heads/<target> HEAD", workflow: "04-ticket-to-pr.md", plan: "51-06" },
  startList: { text: "git log --oneline refs/heads/<target>..HEAD", workflow: "04-ticket-to-pr.md", plan: "51-06" },
  recreate: { text: "git switch -C <branch> refs/heads/<target>", workflow: "04-ticket-to-pr.md", plan: "51-06" },
  /** The rule for `<target>` without a written setting: first the local `main`, and nothing more when it is there. */
  localMain: { text: "git show-ref --verify --quiet refs/heads/main", workflow: "05-pr-quality-gate.md", plan: "51-22" },
  /** What the remote has now: its default branch, and whether it has a `main`. */
  askRemote: { text: "git ls-remote --symref <remote> HEAD refs/heads/main", workflow: "05-pr-quality-gate.md", plan: "51-27" },
  /** The copies in this clone, read only when the remote does not answer: one of `main`, then the default branch of the clone's day. */
  copyOfMain: { text: "git show-ref --verify --quiet refs/remotes/<remote>/main", workflow: "05-pr-quality-gate.md", plan: "51-27" },
  remoteHead: { text: "git symbolic-ref --quiet refs/remotes/<remote>/HEAD", workflow: "05-pr-quality-gate.md", plan: "51-22" },
  /** Without a remote: the name that git gives a new repository, and whether a branch of that name is here. */
  initDefault: { text: "git config --get init.defaultBranch", workflow: "05-pr-quality-gate.md", plan: "51-22" },
  hasBranch: { text: "git show-ref --verify --quiet refs/heads/<name>", workflow: "05-pr-quality-gate.md", plan: "51-22" },
  /** Whether this clone has the landing branch, and the command that makes it from the remote copy. */
  hasTarget: { text: "git show-ref --verify --quiet refs/heads/<target>", workflow: "05-pr-quality-gate.md", plan: "51-22" },
  makeTarget: { text: "git branch <target> refs/remotes/<remote>/<target>", workflow: "05-pr-quality-gate.md", plan: "51-22" },
  /** What a clone of a single branch needs before git lets a branch track one that this clone did not fetch. */
  fetchToo: { text: "git remote set-branches --add <remote> <target>", workflow: "05-pr-quality-gate.md", plan: "51-22" },
  /** The fresh worktree of a new agent. `<start>` is a full name, `refs/heads/<branch>`, for every start but `HEAD`. */
  freshWorktree: { text: "git worktree add -b <new-branch> .claude/worktrees/<name> <start>", workflow: "17-task-claim.md", plan: "51-22" },
  /** The creation of a ticket's working branch, from the full name. */
  startTicketBranch: { text: "git switch -c <branch> refs/heads/<target>", workflow: "04-ticket-to-pr.md", plan: "51-22" },
  /** The first push of a ticket branch. */
  pushTicket: { text: "git push <remote> <branch>:refs/heads/<branch>", workflow: "04-ticket-to-pr.md", plan: "51-06" },
  /**
   * The commit that brought a ticket's newest landing note. `--topo-order` is needed: without it git goes by the dates of
   * the commits, and a second landing from a clone whose clock is behind stays hidden behind the first one.
   */
  newestLanding: {
    text: "git log -1 --topo-order --format=%H --diff-filter=A -G'^Landing: <ID> ' refs/heads/<target> refs/remotes/<remote>/<target> -- ':(glob).grugops/context/*/notes/*.md'",
    workflow: "12-release.md",
    plan: "51-06",
  },
  landingInRelease: { text: "git merge-base --is-ancestor <landing-commit> <release-commit>", workflow: "12-release.md", plan: "51-06" },
  /** The commits after a landing whose message says that they took something back. */
  revertLook: { text: "git log --oneline -i --grep=revert <landing-commit>..<release-commit>", workflow: "12-release.md", plan: "51-18" },
  releaseOnBase: { text: "git merge-base --is-ancestor <release-commit> refs/remotes/<remote>/<pr_base>", workflow: "12-release.md", plan: "51-06" },
  cut: { text: "git switch --no-track -c <target> refs/remotes/<remote>/<pr_base>", workflow: "21-integration-branch.md", plan: "51-07" },
  firstPush: { text: "git push <remote> <push-tip>:refs/heads/<target>", workflow: "21-integration-branch.md", plan: "51-07" },
  pushBatch: {
    text: "git push <remote> <push-tip>:refs/heads/grugops/batch-<n>",
    workflow: "21-integration-branch.md",
    plan: "51-07",
  },
  /** The question right before that push: 2 is a free name, 0 is a name that somebody took. */
  askBatch: { text: "git ls-remote --exit-code --heads <remote> refs/heads/grugops/batch-<n>", workflow: "21-integration-branch.md", plan: "51-18" },
  /** The push of a new batch branch, which prints one line per branch in a form for programs. */
  pushNewBatch: {
    text: "git push --porcelain <remote> <push-tip>:refs/heads/grugops/batch-<n>",
    workflow: "21-integration-branch.md",
    plan: "51-18",
  },
  /** The commit of a human's word on a batch branch without a pull request; `<commit>` is the full id of its tip. */
  leftoverWord: {
    text: "git log --all --format=%h -G'^Leftover: grugops/batch-<m> <commit>' -- ':(glob).grugops/context/*/notes/*.md'",
    workflow: "21-integration-branch.md",
    plan: "51-18",
  },
  /** Whether a clone lacks older commits, and the fetch that brings them. */
  isShallow: { text: "git rev-parse --is-shallow-repository", workflow: "21-integration-branch.md", plan: "51-18" },
  unshallow: { text: "git fetch --unshallow <remote>", workflow: "21-integration-branch.md", plan: "51-18" },
  /** The way off the integration branch, so that another worktree can check it out. */
  leaveTarget: { text: "git switch --detach", workflow: "21-integration-branch.md", plan: "51-18" },
  batchInBase: {
    text: "git merge-base --is-ancestor <batch tip> refs/remotes/<remote>/<pr_base>",
    workflow: "21-integration-branch.md",
    plan: "51-07",
  },
  forwardHere: { text: "git merge --ff-only refs/remotes/<remote>/<pr_base>", workflow: "21-integration-branch.md", plan: "51-07" },
  forwardElsewhere: {
    text: "git fetch . refs/remotes/<remote>/<pr_base>:refs/heads/<target>",
    workflow: "21-integration-branch.md",
    plan: "51-07",
  },
  /** The local integration branch of a clone in which only the remote has it. Nothing is checked out (plan 51-30, 51-WR-11). */
  cutFromRemote: { text: "git branch --no-track <target> refs/remotes/<remote>/<target>", workflow: "21-integration-branch.md", plan: "51-30" },
  /** Whether the integration branch holds the base. */
  baseInTarget: { text: "git merge-base --is-ancestor refs/remotes/<remote>/<pr_base> refs/heads/<target>", workflow: "21-integration-branch.md", plan: "51-07" },
  /** Whether git refused a fast-forward for commits of the integration branch (1) or for something else (0). */
  targetInBase: { text: "git merge-base --is-ancestor refs/heads/<target> refs/remotes/<remote>/<pr_base>", workflow: "21-integration-branch.md", plan: "51-07" },
  /** Case (b) of the human sync: whether the base changed a file that no ticket carries. */
  baseChanged: {
    text: "git diff --name-only refs/heads/<target>...refs/remotes/<remote>/<pr_base> -- .grugops/factory.config.json .grugops/test-skips.md",
    workflow: "21-integration-branch.md",
    plan: "51-07",
  },
  /** The commands a named human runs in the human sync, in the order the text gives them. */
  humanFetch: { text: "git fetch <remote>", workflow: "21-integration-branch.md", plan: "51-07" },
  humanSwitch: { text: "git switch <target>", workflow: "21-integration-branch.md", plan: "51-07" },
  humanMergeTarget: { text: "git merge refs/remotes/<remote>/<target>", workflow: "21-integration-branch.md", plan: "51-07" },
  humanMergeBase: { text: "git merge refs/remotes/<remote>/<pr_base>", workflow: "21-integration-branch.md", plan: "51-07" },
  /** Whether a fetch took a history that somebody had rewritten. */
  rewriteSeen: { text: "git log -g --format=%gs refs/remotes/<remote>/<target>", workflow: "21-integration-branch.md", plan: "51-17" },
  /** The human's two commands when the work of a deleted branch goes. */
  humanKeepDropped: { text: "git branch --no-track <target>-dropped refs/remotes/<remote>/<target>", workflow: "21-integration-branch.md", plan: "51-17" },
  humanDropCopy: { text: "git update-ref -d refs/remotes/<remote>/<target>", workflow: "21-integration-branch.md", plan: "51-17" },
  /** The human's commands after a rewrite, before the one that makes the local branch from the remote one. */
  humanTakeRewrite: { text: "git fetch <remote> +refs/heads/<target>:refs/remotes/<remote>/<target>", workflow: "21-integration-branch.md", plan: "51-17" },
  humanDetach: { text: "git switch --detach", workflow: "21-integration-branch.md", plan: "51-17" },
  humanRename: { text: "git branch -m <target> <target>-before-rewrite", workflow: "21-integration-branch.md", plan: "51-17" },
  /** What only the old history holds. */
  onlyOld: { text: "git log --oneline refs/heads/<target>..refs/heads/<target>-before-rewrite", workflow: "21-integration-branch.md", plan: "51-17" },
  humanTakeTheirs: { text: "git checkout --theirs -- .grugops/factory.config.json", workflow: "21-integration-branch.md", plan: "51-07" },
  humanTakeBack: {
    text: "git checkout refs/remotes/<remote>/<pr_base> -- .grugops/factory.config.json",
    workflow: "21-integration-branch.md",
    plan: "51-07",
  },
  ticketsOnTarget: {
    text: "git ls-tree -r --name-only refs/heads/<target> -- memory-bank/plans/tickets/",
    workflow: "21-integration-branch.md",
    plan: "51-07",
  },
  /** One ticket file on the integration branch, as step 3 reads it. */
  ticketOnTarget: { text: "git show refs/heads/<target>:<path>", workflow: "21-integration-branch.md", plan: "51-07" },
  /** What a pull request from the integration branch would carry. */
  batchList: { text: "git log --oneline refs/remotes/<remote>/<pr_base>..<push-tip>", workflow: "21-integration-branch.md", plan: "51-07" },
  batchBranches: {
    text: "git ls-remote --heads <remote> 'refs/heads/grugops/batch-*'",
    workflow: "21-integration-branch.md",
    plan: "51-07",
  },
  batchHead: { text: "git ls-remote --heads <remote> refs/heads/grugops/batch-<n>", workflow: "21-integration-branch.md", plan: "51-07" },
  /** The configuration and CI changes that stand first in the body. */
  readFirst: {
    text: "git diff --name-only refs/remotes/<remote>/<pr_base>...<batch tip> -- .grugops/factory.config.json .github .claude/settings.json .claude/settings.local.json CODEOWNERS docs/CODEOWNERS",
    workflow: "21-integration-branch.md",
    plan: "51-07",
  },
  headInTarget: { text: "git merge-base --is-ancestor <headRefOid> refs/heads/<target>", workflow: "21-integration-branch.md", plan: "51-07" },
  /** Whether the commit that a move pushes holds the head of the open batch. */
  headInTip: { text: "git merge-base --is-ancestor <headRefOid> <push-tip>", workflow: "21-integration-branch.md", plan: "51-17" },
  /** What a move adds to the open pull request. */
  moveList: { text: "git log --oneline <headRefOid>..<push-tip>", workflow: "21-integration-branch.md", plan: "51-07" },
  /** Whether the repository has a commit at all; no output means that it has none, and so no branch either. */
  anyCommit: { text: "git rev-list --all --max-count=1", workflow: "00-bootstrap-greenfield.md", plan: "51-24" },
  /** The branch the first commit goes onto, which exists only after that commit. */
  firstBranch: { text: "git symbolic-ref --short HEAD", workflow: "00-bootstrap-greenfield.md", plan: "51-24" },
  /** The two commands of the human who makes the confirmed branch with a commit that holds no file. */
  humanGoToFirst: { text: "git switch -c <name>", workflow: "00-bootstrap-greenfield.md", plan: "51-24" },
  humanFirstCommit: { text: 'git commit --allow-empty -m "chore: first commit"', workflow: "00-bootstrap-greenfield.md", plan: "51-24" },
  /** Whether the confirmed branch exists, asked before the setting that names it is written. */
  confirmedIsThere: { text: "git show-ref --verify --quiet refs/heads/<name>", workflow: "00-bootstrap-greenfield.md", plan: "51-24" },
  /** The human's way out of a repository that holds only working branches: the landing branch with the commits of one of them. */
  humanMakeFromWork: { text: "git branch <name> <working-branch>", workflow: "05-pr-quality-gate.md", plan: "51-28" },
  /** The working branch for the setting, cut from the fetched base when the bootstrap's own one holds something else. */
  cutSettingBranch: {
    text: "git switch --no-track -c grugops/<workflow>-<id> refs/remotes/<remote>/<pr_base>",
    workflow: "00-bootstrap-greenfield.md",
    plan: "51-09",
  },
  /** The files that a run of the installer changed and that no commit holds yet. */
  uncommitted: { text: "git status --porcelain", workflow: "00-bootstrap-greenfield.md", plan: "51-25" },
  /** Whether git tracks the installer's record, the command that takes it out of the index, and whether git ignores that very file. */
  recordTracked: { text: "git ls-files .grugops/install.json", workflow: "00-bootstrap-greenfield.md", plan: "51-28" },
  untrackRecord: { text: "git rm --cached .grugops/install.json", workflow: "00-bootstrap-greenfield.md", plan: "51-28" },
  recordIgnored: { text: "git check-ignore -q .grugops/install.json", workflow: "00-bootstrap-greenfield.md", plan: "51-28" },
  /** Whether the branch that is checked out has a commit: 1 in a folder where `git init` alone ran, also after a fetch. */
  headHasCommit: { text: "git rev-parse --verify --quiet HEAD", workflow: "00-bootstrap-greenfield.md", plan: "51-31" },
  /** Whether a remote has a branch, and so commits. */
  askHeads: { text: "git ls-remote --heads <remote>", workflow: "00-bootstrap-greenfield.md", plan: "51-31" },
  /**
   * The setup's working branch in such a folder, cut from the fetched copy of the branch that Workflow 05 step 7 finds. Plan 51-33
   * added `--no-overwrite-ignore`: without it git replaces a file that an ignore rule names, exit 0 and without a word.
   */
  cutFromFetched: { text: "git switch --no-overwrite-ignore --no-track -c grugops/<workflow>-<id> refs/remotes/<remote>/<name>", workflow: "00-bootstrap-greenfield.md", plan: "51-31" },
  /** In that folder: the top folder, what is staged, which staged texts no file holds, the copy of the staged texts, and the empty index. */
  topFolder: { text: "git rev-parse --show-toplevel", workflow: "00-bootstrap-greenfield.md", plan: "51-33" },
  staged: { text: "git ls-files", workflow: "00-bootstrap-greenfield.md", plan: "51-33" },
  stagedDiffers: { text: "git diff --name-only", workflow: "00-bootstrap-greenfield.md", plan: "51-33" },
  saveStaged: { text: "git checkout-index -a --prefix=<folder>/", workflow: "00-bootstrap-greenfield.md", plan: "51-33" },
  emptyIndex: { text: "git rm -r -q -f --cached .", workflow: "00-bootstrap-greenfield.md", plan: "51-33" },
  /** Whether a commit holds the record that the index holds, the way out for one that is staged only, and the one for a staged change. */
  recordInHead: { text: "git ls-tree --name-only HEAD -- .grugops/install.json", workflow: "00-bootstrap-greenfield.md", plan: "51-33" },
  unstageRecord: { text: "git rm -f --cached .grugops/install.json", workflow: "00-bootstrap-greenfield.md", plan: "51-33" },
  restoreRecord: { text: "git restore --staged .grugops/install.json", workflow: "00-bootstrap-greenfield.md", plan: "51-33" },
  /** The way off the branch of the setting after its push, when that branch took the record out. The file is moved aside before it and put back after it. */
  leaveSettingBranch: { text: "git switch --detach refs/remotes/<remote>/<pr_base>", workflow: "00-bootstrap-greenfield.md", plan: "51-31" },
  /** Whether the branch `<ref>` tracks the installer's record: it prints the name, or nothing. Any folder of the repository gives the same answer. */
  recordAt: { text: "git ls-tree --full-tree --name-only <ref> -- .grugops/install.json", workflow: "21-integration-branch.md", plan: "51-30" },
  /** The way off a branch that tracks the record. The file is moved aside before it and put back after it. */
  leaveForBase: { text: "git switch --detach refs/remotes/<remote>/<pr_base>", workflow: "21-integration-branch.md", plan: "51-30" },
  /** The folder of its own for an old ticket branch, and the one in which a human works on the integration branch. */
  openElsewhere: { text: "git worktree add <folder> <branch>", workflow: "21-integration-branch.md", plan: "51-30" },
  humanOpenTarget: { text: "git worktree add <folder> <target>", workflow: "21-integration-branch.md", plan: "51-30" },
  /** In that folder: whether the branch still tracks the record, and the human's two commands that take it out. */
  humanStillTracked: { text: "git ls-files .grugops/install.json", workflow: "21-integration-branch.md", plan: "51-30" },
  humanTakeOut: { text: "git rm .grugops/install.json", workflow: "21-integration-branch.md", plan: "51-30" },
  humanCommitTakeOut: { text: 'git commit -m "chore: stop tracking the install record"', workflow: "21-integration-branch.md", plan: "51-30" },
  /** The end of that folder. */
  humanCloseFolder: { text: "git worktree remove <folder>", workflow: "21-integration-branch.md", plan: "51-30" },
  /** Before the main checkout opens or cuts a branch: whether the checkout tracks the record, and whether `<ref>` does. */
  checkoutTracks: { text: "git ls-files .grugops/install.json", workflow: "05-pr-quality-gate.md", plan: "51-34" },
  refTracks: { text: "git ls-tree --name-only <ref> -- .grugops/install.json", workflow: "05-pr-quality-gate.md", plan: "51-34" },
  /** The way off a checkout that tracks it. The file is moved aside before it and put back after it. */
  leaveCheckout: { text: "git switch --detach <ref>", workflow: "05-pr-quality-gate.md", plan: "51-34" },
  /** The new folder for a branch that tracks it, one for a new branch, the way out in that folder, and its end. */
  openInFolder: { text: "git worktree add <folder> <branch>", workflow: "05-pr-quality-gate.md", plan: "51-34" },
  cutInFolder: { text: "git worktree add -b <branch> <folder> <ref>", workflow: "05-pr-quality-gate.md", plan: "51-34" },
  takeRecordOut: { text: "git rm .grugops/install.json", workflow: "05-pr-quality-gate.md", plan: "51-34" },
  closeFolder: { text: "git worktree remove <folder>", workflow: "05-pr-quality-gate.md", plan: "51-34" },
} as const satisfies Readonly<Record<string, GitCommand>>;

type CommandName = keyof typeof COMMANDS;

/** The names every case uses. A case that needs another value, or one more, gives it by placeholder. */
const NAMES: Readonly<Record<string, string>> = { "<remote>": "origin", "<pr_base>": "main", "<target>": "develop" };

/** The arguments after `git` of a command text: its words without the shell's quotes, with every placeholder filled. */
function argsOf(text: string, more: Readonly<Record<string, string>> = {}): string[] {
  const names = { ...NAMES, ...more };
  const filled = (word: string): string =>
    word.replace(/'([^']*)'|"([^"]*)"/g, (_, single?: string, double?: string) => single ?? double ?? "").replace(/<[^>]+>|^[BT]$/g, (slot) => {
      const value = names[slot];
      if (value === undefined) throw new Error(`no value for ${slot} in "${text}"`);
      return value;
    });
  // A placeholder and a quoted part can hold a space, as `<batch tip>` does, so a word ends only at a space outside both.
  const words = (text.match(/(?:'[^']*'|"[^"]*"|<[^>]*>|[^\s<'"])+/g) ?? []).map(filled);
  if (words[0] !== "git") throw new Error(`not a git command: "${text}"`);
  return words.slice(1);
}

// ── Scratch repositories ─────────────────────────────────────────────────────────────────────

const tmpRoots: string[] = [];
afterAll(() => {
  for (const d of tmpRoots) rmSync(d, { recursive: true, force: true });
});

interface Answer {
  readonly status: number;
  readonly out: string;
}

const CONFIG = ".grugops/factory.config.json";
const SETTING = { delivery: { flow: "local-main", merger: "agent", target: "develop", model: "integration-branch", pr_base: "main" } };
const WITH_MODEL = `${JSON.stringify(SETTING, null, 2)}\n`;
/** The setting after someone took the label and the base out of it. */
const WITHOUT_MODEL = `${JSON.stringify({ delivery: { flow: "local-main", merger: "agent", target: "develop" } }, null, 2)}\n`;

const MAIN = "refs/heads/main";
const DEVELOP = "refs/heads/develop";
const BATCH = "refs/heads/grugops/batch-1";

/** One host and the clones of it, all in one scratch folder. `files` is the first commit on `first`, the host's one branch. */
class World {
  readonly base: string;
  readonly env: NodeJS.ProcessEnv;
  readonly host: string;

  constructor(files: Readonly<Record<string, string>> = { "readme.txt": "start\n" }, first = "main") {
    this.base = mkdtempSync(join(tmpdir(), "grugops-integration-branch-git-"));
    tmpRoots.push(this.base);
    this.env = fixtureEnv(join(this.base, "home"));
    this.host = join(this.base, "host.git");
    fixtureGit(this.base, ["init", "-q", "--bare", "-b", first, "host.git"], this.env);
    const seed = join(this.base, "seed");
    fixtureGit(this.base, ["init", "-q", "-b", first, "seed"], this.env);
    this.git(seed, "remote", "add", "origin", this.host);
    this.commit(seed, files, "first commit");
    this.git(seed, "push", "-q", "origin", `${first}:refs/heads/${first}`);
  }

  /** A clone of the host in the folder `name`. */
  clone(name: string, ...options: string[]): string {
    fixtureGit(this.base, ["clone", "-q", ...options, this.host, name], this.env);
    return join(this.base, name);
  }

  /** Runs git and throws on a non-zero exit; returns its output. */
  git(cwd: string, ...args: string[]): string {
    return fixtureGit(cwd, args, this.env);
  }

  /** Runs git where a refusal is an answer: the exit code and both outputs. */
  ask(cwd: string, ...args: string[]): Answer {
    const r = spawnSync("git", args, { cwd, env: this.env, encoding: "utf8", timeout: 20_000 });
    if (r.error !== undefined || r.status === null) throw new Error(`git ${args.join(" ")} did not finish: ${String(r.error)}`);
    return { status: r.status, out: `${r.stdout}${r.stderr}`.trim() };
  }

  /** The same with standard output alone, without a warning git writes beside it. */
  read(cwd: string, ...args: string[]): Answer {
    const r = spawnSync("git", args, { cwd, env: this.env, encoding: "utf8", timeout: 20_000 });
    if (r.error !== undefined || r.status === null) throw new Error(`git ${args.join(" ")} did not finish: ${String(r.error)}`);
    return { status: r.status, out: r.stdout.trim() };
  }

  /** The commit that a look reads and a push sends: the integration branch at the moment of this call. */
  pushTip(cwd: string, more: Readonly<Record<string, string>> = {}): string {
    return this.git(cwd, ...argsOf(COMMANDS.takePushTip.text, more));
  }

  /**
   * The arguments of a command text. A case that gives no `<push-tip>` gets the one of this moment, as a run does in which
   * nothing lands between its look and its push. The cases of R-51-22 give it, because there something does.
   */
  args(cwd: string, text: string, more: Readonly<Record<string, string>> = {}): string[] {
    if (!text.includes("<push-tip>") || more["<push-tip>"] !== undefined) return argsOf(text, more);
    return argsOf(text, { ...more, "<push-tip>": this.pushTip(cwd, more) });
  }

  /** Runs one of the commands above. */
  run(cwd: string, name: CommandName, more: Readonly<Record<string, string>> = {}): Answer {
    return this.ask(cwd, ...this.args(cwd, COMMANDS[name].text, more));
  }

  /** The first push of an integration branch, with the command after it that makes the branch track itself. */
  firstPush(cwd: string): void {
    for (const name of ["firstPush", "setUpstream"] as const) {
      const answer = this.run(cwd, name);
      if (answer.status !== 0) throw new Error(`${name} exited ${answer.status}: ${answer.out}`);
    }
  }

  /** Writes `files` and commits them on the branch that is checked out; returns the new commit. */
  commit(cwd: string, files: Readonly<Record<string, string>>, message: string): string {
    for (const [path, text] of Object.entries(files)) {
      const file = join(cwd, ...path.split("/"));
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, text);
      this.git(cwd, "add", "--", path);
    }
    this.git(cwd, "commit", "-q", "-m", message);
    return this.at(cwd, "HEAD");
  }

  /** The commit a ref names in the repository `dir`. */
  at(dir: string, ref: string): string {
    return this.git(dir, "rev-parse", "--verify", `${ref}^{commit}`);
  }

  has(dir: string, ref: string): boolean {
    return this.ask(dir, "rev-parse", "--verify", "--quiet", ref).status === 0;
  }

  /** The text of `path` at `ref`. */
  show(dir: string, ref: string, path: string): string {
    return this.git(dir, "show", `${ref}:${path}`);
  }
}

/** A clone with `develop` cut the safe way, one ticket on it, and `develop` pushed for the first time. */
function withDevelop(world: World): { readonly work: string; readonly ticket: string } {
  const work = world.clone("work");
  expect(world.run(work, "cut").status).toBe(0);
  const ticket = world.commit(work, { "t-1.txt": "ticket 1\n" }, "land T-1");
  world.firstPush(work);
  return { work, ticket };
}

/** The same, with the first batch pushed and merged into `main` by a person in another clone. */
function withMergedBatch(world: World, method: "--no-ff" | "--squash"): { readonly work: string; readonly batch: string } {
  const { work, ticket } = withDevelop(world);
  expect(world.run(work, "pushBatch", { "<n>": "1" }).status).toBe(0);
  const human = world.clone("human");
  if (method === "--no-ff") {
    world.git(human, "merge", "-q", "--no-ff", "-m", "merge batch 1", "origin/grugops/batch-1");
  } else {
    world.git(human, "merge", "-q", "--squash", "origin/grugops/batch-1");
    world.git(human, "commit", "-q", "-m", "squash batch 1");
  }
  world.git(human, "push", "-q", "origin", "main:refs/heads/main");
  expect(world.run(work, "fetchBase").status).toBe(0);
  return { work, batch: ticket };
}

// ── The lookup ───────────────────────────────────────────────────────────────────────────────

interface LookupLine {
  /** The remote branch the line was read from, for example `origin/main`; null for a line of the checkout. */
  readonly from: string | null;
  /** The full name at the start of the line; null for a line of the checkout. */
  readonly ref: string | null;
  /** The base the line names, or null when the line shows the key without a name beside it. */
  readonly names: string | null;
}

/** Reads one line of the lookup's output. */
function parseLookupLine(line: string): LookupLine {
  const file = `${CONFIG}:`;
  const at = line.indexOf(file);
  const base = /"pr_base"\s*:\s*"([^"]*)"/.exec(line);
  if (at === -1 || !line.includes('"pr_base"')) throw new Error(`not a line of the lookup: "${line}"`);
  // The lookup prints full names. The cases compare the name without `refs/remotes/`.
  const full = line.slice(0, Math.max(at - 1, 0));
  if (at !== 0 && !full.startsWith("refs/remotes/")) throw new Error(`the lookup did not print a full name: "${line}"`);
  const names = base === null ? null : (base[1] as string);
  return at === 0 ? { from: null, ref: null, names } : { from: full.slice("refs/remotes/".length), ref: full, names };
}

/** Whether the rule for `target` in the config reference admits `name`; the parser holds that rule. */
const isAllowedName = (name: string): boolean => parseDeliveryConfig({ delivery: { flow: "pr", target: name } }).kind === "ok";

/** Runs the lookup without a shell: first the inner command, then the outer one with its output as arguments. */
function lookup(world: World, cwd: string, remote: string | null = "origin"): Answer & { readonly lines: LookupLine[]; readonly count: string[] } {
  const text = remote === null ? COMMANDS.lookup.text.replace("refs/remotes/<remote>/", "refs/remotes/") : COMMANDS.lookup.text;
  const parts = /^(git .*) \$\((git .*)\) (-- .*)$/.exec(text);
  if (parts === null) throw new Error(`the lookup has another form: "${text}"`);
  const [, outer, inner, tail] = parts as unknown as [string, string, string, string];
  const names = { "<remote>": remote ?? "" };
  const branches = world.git(cwd, ...argsOf(inner, names)).split(/\r?\n/).filter((b) => b !== "");
  const answer = world.read(cwd, ...argsOf(outer, names), ...branches, ...tail.split(" "));
  const lines = answer.status === 0 ? answer.out.split(/\r?\n/).filter((l) => l !== "").map(parseLookupLine) : [];
  // The branch without the remote's name is the branch the line gives as the base. A line whose branch breaks the rule for names is
  // left out, so no later command holds that name (51-W-1).
  const count = lines.flatMap(({ from, names: base }) => {
    const branch = from === null ? null : from.slice(from.indexOf("/") + 1);
    return from !== null && branch !== null && branch === base && isAllowedName(branch) ? [from] : [];
  });
  return { ...answer, lines, count };
}

/** A host whose `main` holds the model, and a clone with `develop` cut from it and pushed. */
function withModel(): { readonly world: World; readonly work: string } {
  const world = new World({ "readme.txt": "start\n", [CONFIG]: WITH_MODEL });
  return { world, work: withDevelop(world).work };
}

// ── The held tickets ─────────────────────────────────────────────────────────────────────────

const RANGE = "refs/remotes/<remote>/<target>..<push-tip>";
const HOLD = "push_main: false";
const ticketFile = (id: string): string => `memory-bank/plans/tickets/${id}.md`;
/** A ticket file; `held` gives it the line that holds it. */
const ticketText = (status: string, held: boolean): string =>
  `---\nstatus: ${status}\n---\n## Acceptance criteria\n- it works\n${held ? `\n## Delivery\n${HOLD}\n` : ""}`;

/** The paths that one of the two list commands of the look prints for `range`, a range as the workflow text writes it. */
function listed(world: World, cwd: string, name: "ticketFiles" | "ticketDiff", range: string = RANGE, more: Readonly<Record<string, string>> = {}): string[] {
  const text = name === "ticketFiles" ? COMMANDS[name].text.replace(RANGE, range) : COMMANDS[name].text.replace(RANGE.replace("..", "..."), range.replace("..", "..."));
  const answer = world.read(cwd, ...world.args(cwd, text, more));
  expect(answer.status, answer.out).toBe(0);
  return answer.out.split(/\r?\n/).filter((l) => l !== "");
}

/** The ticket files of the look: those that one of its two lists prints. */
function changedTickets(world: World, cwd: string, range: string = RANGE, more: Readonly<Record<string, string>> = {}): string[] {
  return [...new Set((["ticketFiles", "ticketDiff"] as const).flatMap((name) => listed(world, cwd, name, range, more)))].sort();
}

/** The one rule for a line: it holds when it names the key in any letter case, unless it says `push_main: true` and nothing else. */
const holds = (line: string): boolean => /push_main/i.test(line) && !/^\s*(?:[-*+]\s+)?push_main: true\s*$/.test(line);

/** The lines that hold among those which the commits of `range` added to `file` or took out of it. */
function holdLines(world: World, cwd: string, file: string, range: string = RANGE, more: Readonly<Record<string, string>> = {}): string[] {
  const answer = world.ask(cwd, ...world.args(cwd, COMMANDS.holdHistory.text.replace(RANGE, range), { ...more, "<ticket-file>": file }));
  expect(answer.status, answer.out).toBe(0);
  return answer.out.split(/\r?\n/).filter((l) => /^[-+](?!--|\+\+)/.test(l) && holds(l.slice(1)));
}

/** The whole look: the held tickets among the files of `range`, by the file at the end of the range and by its history. */
function heldTickets(world: World, cwd: string, range: string = RANGE, more: Readonly<Record<string, string>> = {}): string[] {
  const names = { "<push-tip>": world.pushTip(cwd), ...more };
  const tip = range.slice(range.indexOf("..") + 2).replace(/<[^>]+>/g, (slot) => names[slot as keyof typeof names] ?? slot);
  return changedTickets(world, cwd, range, names).filter(
    (file) => world.show(cwd, tip, file).split(/\r?\n/).some(holds) || holdLines(world, cwd, file, range, names).length > 0,
  );
}

/** Lands the branch that `cwd` has checked out on `develop`, by squash, with a merge commit or by fast-forward. */
function land(world: World, cwd: string, id: string, style: "--squash" | "--no-ff" | "--ff-only"): void {
  const tip = world.at(cwd, "HEAD");
  world.git(cwd, "switch", "-q", "develop");
  if (style === "--squash") {
    world.git(cwd, "merge", "-q", "--squash", tip);
    world.git(cwd, "commit", "-q", "-m", `land ${id}`);
  } else if (style === "--ff-only") {
    world.git(cwd, "merge", "-q", "--ff-only", tip);
  } else {
    world.git(cwd, "merge", "-q", "--no-ff", "-m", `land ${id}`, tip);
  }
}

/** The branch that the question on base changes is about: the local landing branch, or on the pull request route the host's. */
type LandsOn = "refs/heads/<target>" | "refs/remotes/<remote>/<target>";

/** Whether the ticket at `T` brings base changes, by the question as Workflow 05 step 8 asks it. */
function baseChanges(world: World, cwd: string, T: string, landsOn: LandsOn = "refs/heads/<target>"): "brings base changes" | "no base changes" | "missing check" {
  asWritten(["sharedWithBase", "sharedInTarget"]);
  const question = COMMANDS.sharedInTarget.text.replace("refs/heads/<target>", landsOn);
  const shared = world.run(cwd, "sharedWithBase", { T });
  if (shared.status !== 0 || shared.out === "") return "missing check";
  const held = shared.out.split(/\r?\n/).map((commit) => world.ask(cwd, ...argsOf(question, { "<shared>": commit })).status);
  if (held.some((status) => status !== 0 && status !== 1)) return "missing check";
  return held.includes(1) ? "brings base changes" : "no base changes";
}

/** Cuts a ticket branch from `develop` and commits the ticket's file and its work there. */
function startTicket(world: World, cwd: string, id: string, held: boolean): string {
  const branch = `grugops/ticket-to-pr-${id}`;
  world.git(cwd, "switch", "-q", "--no-track", "-c", branch, "develop");
  world.commit(cwd, { [ticketFile(id)]: ticketText("ready-for-uat", held), [`${id}.txt`]: `work of ${id}\n` }, `work on ${id}`);
  return branch;
}

// ── The cases ────────────────────────────────────────────────────────────────────────────────

/** The text of the setup workflow. */
const SETUP = readFileSync(join(import.meta.dirname, "..", "agent-factory", "workflows", "00-bootstrap-greenfield.md"), "utf8");
/** The text of the gate workflow, which has to hold the commands of its own that these cases run. */
const GATE = readFileSync(join(import.meta.dirname, "..", "agent-factory", "workflows", "05-pr-quality-gate.md"), "utf8");
/** The text of the commit convention on one line, because its sentences run over the ends of lines. */
const CONVENTION = readFileSync(join(import.meta.dirname, "..", "agent-factory", "_commit-convention.md"), "utf8").replace(/\s+/g, " ");
/** The text of the workflow that makes a ticket's branch. */
const TICKET = readFileSync(join(import.meta.dirname, "..", "agent-factory", "workflows", "04-ticket-to-pr.md"), "utf8");
/** The text of the claim workflow, which makes a fresh worktree. */
const CLAIM = readFileSync(join(import.meta.dirname, "..", "agent-factory", "workflows", "17-task-claim.md"), "utf8");
/** The text of the release workflow. */
const RELEASE = readFileSync(join(import.meta.dirname, "..", "agent-factory", "workflows", "12-release.md"), "utf8");

/** The text of the integration-branch workflow. */
const BATCHES = readFileSync(join(import.meta.dirname, "..", "agent-factory", "workflows", "21-integration-branch.md"), "utf8");

const TEXTS: Readonly<Record<Workflow, string>> = {
  "00-bootstrap-greenfield.md": SETUP,
  "04-ticket-to-pr.md": TICKET,
  "05-pr-quality-gate.md": GATE,
  "12-release.md": RELEASE,
  "17-task-claim.md": CLAIM,
  "21-integration-branch.md": BATCHES,
};

/** Each command that a case runs stands in its workflow's text, so the case fails without that text. */
function asWritten(used: readonly CommandName[]): void {
  for (const name of used) {
    const { text, workflow } = COMMANDS[name];
    expect(TEXTS[workflow].includes(`\`${text}\``), `${workflow} does not hold \`${text}\``).toBe(true);
  }
}

describe("the commands these cases run stand in the workflow text (51-04)", () => {
  const entries: readonly GitCommand[] = Object.values(COMMANDS);

  it("Workflow 05 holds the lookup, both fetches, the read of the base's copy and the question to the remote", () => {
    const here = entries.filter((c) => c.plan === "51-04");
    expect(here).toHaveLength(5);
    for (const { text, workflow } of here) {
      expect(workflow).toBe("05-pr-quality-gate.md");
      expect(GATE, `Workflow 05 does not hold \`${text}\``).toContain(`\`${text}\``);
    }
  });

  it("Workflow 05 still holds the three commands that were there before the model", () => {
    const here = entries.filter((c) => c.plan === "before 51");
    expect(here).toHaveLength(3);
    for (const { text } of here) expect(GATE, `Workflow 05 does not hold \`${text}\``).toContain(text);
  });

  it("Workflow 05 holds the commands of the base checks, the branch checks, the pushes and the hold (51-05)", () => {
    const here = entries.filter((c) => c.plan === "51-05");
    // 10 before plan 51-23 (2026-12-28), which asks about base changes with two commands of its own (51-WR-01).
    expect(here).toHaveLength(9);
    for (const { text, workflow } of here) {
      expect(workflow).toBe("05-pr-quality-gate.md");
      expect(GATE, `Workflow 05 does not hold \`${text}\``).toContain(`\`${text}\``);
    }
  });

  it("Workflow 05 holds the read of the branch a merge goes into (51-13)", () => {
    const here = entries.filter((c) => c.plan === "51-13");
    expect(here).toHaveLength(1);
    for (const { text, workflow } of here) {
      expect(workflow).toBe("05-pr-quality-gate.md");
      expect(GATE, `Workflow 05 does not hold \`${text}\``).toContain(`\`${text}\``);
    }
  });

  it("Workflow 05 holds the look for a landing after the one a human's word covered (51-14)", () => {
    const here = entries.filter((c) => c.plan === "51-14");
    expect(here).toHaveLength(1);
    for (const { text, workflow } of here) {
      expect(workflow).toBe("05-pr-quality-gate.md");
      expect(GATE, `Workflow 05 does not hold \`${text}\``).toContain(`\`${text}\``);
    }
  });

  it("Workflow 05 holds the search for the commit a ticket is compared with, and the read behind a line without a name (51-15)", () => {
    const here = entries.filter((c) => c.plan === "51-15");
    expect(here).toHaveLength(2);
    for (const { text, workflow } of here) {
      expect(workflow).toBe("05-pr-quality-gate.md");
      expect(GATE, `Workflow 05 does not hold \`${text}\``).toContain(`\`${text}\``);
    }
  });

  it("R-51-52: Workflow 05 holds the one command with which a named human merges a ticket in the clone (51-16)", () => {
    const here = entries.filter((c) => c.plan === "51-16");
    expect(here).toHaveLength(1);
    for (const { text, workflow } of here) {
      expect(workflow).toBe("05-pr-quality-gate.md");
      expect(GATE.includes(`\`${text}\``), `Workflow 05 does not hold \`${text}\``).toBe(true);
    }
  });

  it("Workflows 05 and 21 hold the commands of the commit of a push, of its look, and of a remote branch that is gone or was rewritten (51-17)", () => {
    const here = entries.filter((c) => c.plan === "51-17");
    expect(here.filter((c) => c.workflow === "05-pr-quality-gate.md")).toHaveLength(6);
    expect(here.filter((c) => c.workflow === "21-integration-branch.md")).toHaveLength(8);
    expect(here).toHaveLength(14);
    for (const { text, workflow } of here) {
      const file = workflow === "05-pr-quality-gate.md" ? GATE : BATCHES;
      expect(file.includes(`\`${text}\``), `${workflow} does not hold \`${text}\``).toBe(true);
    }
  });

  it("Workflow 21 holds the question before the push of a new batch branch, that push, the search for a human's word on a leftover one, the two commands for a shallow clone, and the way off the integration branch (51-18)", () => {
    const here = entries.filter((c) => c.plan === "51-18" && c.workflow !== "12-release.md");
    expect(here).toHaveLength(6);
    for (const { text, workflow } of here) {
      expect(workflow).toBe("21-integration-branch.md");
      expect(BATCHES.includes(`\`${text}\``), `${workflow} does not hold \`${text}\``).toBe(true);
    }
    // No command tests such a branch against the integration branch any more, to use its number again.
    expect(entries.filter((c) => c.text.includes("--is-ancestor <commit> "))).toEqual([]);
    expect(BATCHES).not.toContain("--is-ancestor <commit> ");
  });

  it("Workflow 04 holds the commands of a ticket branch's start and its first push (51-06)", () => {
    // 2026-12-28, plan 51-22: that plan's own command of Workflow 04 has the check below.
    const here = entries.filter((c) => c.workflow === "04-ticket-to-pr.md" && c.plan !== "51-22");
    expect(here).toHaveLength(4);
    for (const { text, plan } of here) {
      expect(plan).toBe("51-06");
      expect(TICKET, `Workflow 04 does not hold \`${text}\``).toContain(`\`${text}\``);
    }
  });

  it("51-CR-01: Workflows 04, 05 and 17 hold the commands that find the landing branch, make it and start a ticket or a worktree from it (51-22)", () => {
    const here = entries.filter((c) => c.plan === "51-22");
    // 9 and 11 before plan 51-27 (2026-12-29), which asks the remote for its `main` too and needs no copy of another branch (51-WR-07).
    expect(here.filter((c) => c.workflow === "05-pr-quality-gate.md")).toHaveLength(7);
    expect(here.filter((c) => c.workflow === "04-ticket-to-pr.md")).toHaveLength(1);
    expect(here.filter((c) => c.workflow === "17-task-claim.md")).toHaveLength(1);
    expect(here).toHaveLength(9);
    asWritten((Object.keys(COMMANDS) as CommandName[]).filter((name) => COMMANDS[name].plan === "51-22"));
  });

  it("51-WR-01: Workflow 05 holds the two commands that say whether a ticket brings base changes (51-23)", () => {
    expect(entries.filter((c) => c.plan === "51-23")).toHaveLength(2);
    asWritten(["sharedWithBase", "sharedInTarget"]);
  });

  it("51-CR-01: Workflow 00 holds the commands of a repository without a first commit (51-24)", () => {
    const here = (Object.keys(COMMANDS) as CommandName[]).filter((name) => COMMANDS[name].plan === "51-24");
    expect(here).toHaveLength(5);
    expect(here.filter((name) => COMMANDS[name].workflow === "00-bootstrap-greenfield.md")).toHaveLength(5);
    asWritten(here);
  });

  it("Workflow 00 holds the command that cuts a branch for the setting (51-09)", () => {
    expect(entries.filter((c) => c.plan === "51-09")).toHaveLength(1);
    asWritten(["cutSettingBranch"]);
  });

  it("51-WR-04: Workflow 00 holds the command that names the files the installer changed (51-25)", () => {
    expect(entries.filter((c) => c.plan === "51-25")).toHaveLength(1);
    asWritten(["uncommitted"]);
  });

  it("51-WR-07: Workflow 05 holds the question to the remote and the look for a copy of its `main` (51-27)", () => {
    expect(entries.filter((c) => c.plan === "51-27")).toHaveLength(2);
    asWritten(["askRemote", "copyOfMain"]);
  });

  it("51-WR-08: Workflow 05 holds the one command that makes the landing branch from a working branch (51-28)", () => {
    expect(entries.filter((c) => c.plan === "51-28")).toHaveLength(4);
    asWritten(["humanMakeFromWork"]);
  });

  it("51-WR-06: Workflow 00 holds the three commands about the installer's record (51-28)", () => {
    expect(entries.filter((c) => c.plan === "51-28" && c.workflow === "00-bootstrap-greenfield.md")).toHaveLength(3);
    asWritten(["recordTracked", "untrackRecord", "recordIgnored"]);
  });

  it("51-WR-11: Workflow 21 holds the question about the installer's record, the local branch without a checkout, and the commands of the folder in which a human takes the record out (51-30)", () => {
    const here = (Object.keys(COMMANDS) as CommandName[]).filter((name) => COMMANDS[name].plan === "51-30");
    expect(here).toHaveLength(9);
    expect(here.filter((name) => COMMANDS[name].workflow === "21-integration-branch.md")).toHaveLength(9);
    asWritten(here);
  });

  it("51-WR-12: Workflow 00 holds the way off the branch that took the installer's record out (51-31)", () => {
    expect(entries.filter((c) => c.plan === "51-31")).toHaveLength(4);
    asWritten(["leaveSettingBranch"]);
  });

  it("51-WR-10: Workflow 00 holds the question about a first commit, the one to the remote, and the cut from the fetched branch (51-31)", () => {
    asWritten(["headHasCommit", "askHeads", "cutFromFetched"]);
  });

  it("51-WR-14: Workflow 00 holds the commands for the files that the person staged in a folder without a commit, and for a record that is staged only or has a staged change (51-33)", () => {
    const here = (Object.keys(COMMANDS) as CommandName[]).filter((name) => COMMANDS[name].plan === "51-33");
    expect(here).toHaveLength(8);
    asWritten(here);
  });

  it("51-T-175: Workflow 05 holds the two questions about the installer's record, the way off a checkout, the new folder and its end, and the way out of a branch that keeps the record (51-34)", () => {
    const here = (Object.keys(COMMANDS) as CommandName[]).filter((name) => COMMANDS[name].plan === "51-34");
    expect(here).toHaveLength(7);
    expect(here.filter((name) => COMMANDS[name].workflow === "05-pr-quality-gate.md")).toHaveLength(7);
    asWritten(here);
  });

  it("Workflow 12 holds the search for a ticket's landing and both tests of the release check (51-06)", () => {
    const here = entries.filter((c) => c.workflow === "12-release.md" && c.plan !== "51-18");
    expect(here).toHaveLength(3);
    for (const { text, plan } of here) {
      expect(plan).toBe("51-06");
      expect(RELEASE, `Workflow 12 does not hold \`${text}\``).toContain(`\`${text}\``);
    }
  });

  it("Workflow 12 holds the look for a commit that took a ticket back (51-18)", () => {
    const here = entries.filter((c) => c.workflow === "12-release.md" && c.plan === "51-18");
    expect(here).toHaveLength(1);
    expect(RELEASE.includes(`\`${here[0]?.text}\``), "Workflow 12 holds the look").toBe(true);
  });

  it("Workflow 21 holds the commands of the setup, the human sync, the batch, its body, its move and the sync after the merge (51-07)", () => {
    const here = entries.filter((c) => c.workflow === "21-integration-branch.md" && c.plan !== "51-17" && c.plan !== "51-18" && c.plan !== "51-30");
    // 24 before plan 51-18, which took out the test of a batch branch from an interrupted run (R-51-07). 24 again since plan
    // 51-23 (2026-12-28), which added the read of a ticket file; that command stood in step 3 since plan 51-07. 23 since plan
    // 51-30 (2026-12-30), which makes the local branch from the remote one with a command of its own (51-WR-11).
    expect(here).toHaveLength(23);
    for (const { text, plan } of here) {
      expect(plan).toBe("51-07");
      expect(BATCHES, `Workflow 21 does not hold \`${text}\``).toContain(`\`${text}\``);
    }
  });
});

describe("the integration branch and what it tracks (51-04; BRANCH-05)", () => {
  it("the trap: a branch cut from the base tracks the base, and a push to what it tracks moves the remote base", () => {
    const world = new World();
    const work = world.clone("work");
    world.git(work, "switch", "-q", "-c", "develop", "origin/main");
    const remoteref = world.run(work, "tracked");
    expect(remoteref).toEqual({ status: 0, out: MAIN });
    const before = world.at(world.host, MAIN);
    const ticket = world.commit(work, { "t-1.txt": "ticket 1\n" }, "land T-1");

    expect(world.run(work, "pushTracked", { "<remoteref>": remoteref.out }).status).toBe(0);
    expect(ticket).not.toBe(before);
    expect(world.at(world.host, MAIN)).toBe(ticket);
    expect(world.has(world.host, DEVELOP)).toBe(false);
  });

  it("the safe cut: with `--no-track` it tracks nothing, and the first push with the command after it makes it track itself and leaves the remote base alone", () => {
    const world = new World();
    const before = world.at(world.host, MAIN);
    const work = world.clone("work");
    expect(world.run(work, "cut").status).toBe(0);
    expect(world.run(work, "tracked")).toEqual({ status: 0, out: "" });
    const ticket = world.commit(work, { "t-1.txt": "ticket 1\n" }, "land T-1");

    world.firstPush(work);
    expect(world.run(work, "tracked")).toEqual({ status: 0, out: DEVELOP });
    expect(world.at(world.host, DEVELOP)).toBe(ticket);
    expect(world.at(world.host, MAIN)).toBe(before);
  });
});

describe("the batch branch (51-04; D-09, D-10)", () => {
  it("a batch branch keeps its commit while the integration branch moves on, and a later plain push fast-forwards it", () => {
    const world = new World();
    const { work, ticket } = withDevelop(world);
    expect(world.run(work, "pushBatch", { "<n>": "1" }).status).toBe(0);
    const next = world.commit(work, { "t-2.txt": "ticket 2\n" }, "land T-2");
    expect(world.run(work, "pushTarget").status).toBe(0);
    expect(world.at(world.host, DEVELOP)).toBe(next);
    expect(world.at(world.host, BATCH)).toBe(ticket);

    expect(world.run(work, "pushBatch", { "<n>": "1" }).status).toBe(0);
    expect(world.at(world.host, BATCH)).toBe(next);
  });

  it("a plain push to a batch branch that someone else moved is rejected, and the remote branch keeps the other commit", () => {
    const world = new World();
    const { work } = withDevelop(world);
    expect(world.run(work, "pushBatch", { "<n>": "1" }).status).toBe(0);
    const other = world.clone("other", "-b", "grugops/batch-1");
    const theirs = world.commit(other, { "update.txt": "the host's update button\n" }, "update the batch branch");
    world.git(other, "push", "-q", "origin", `HEAD:${BATCH}`);

    world.commit(work, { "t-2.txt": "ticket 2\n" }, "land T-2");
    expect(world.run(work, "pushBatch", { "<n>": "1" }).status).not.toBe(0);
    expect(world.at(world.host, BATCH)).toBe(theirs);
  });
});

describe("the integration branch after the human's merge (51-04; D-12, BRANCH-05)", () => {
  it("after a merge commit the batch tip is in the base, and the integration branch fast-forwards when nothing landed since", () => {
    const world = new World();
    const { work, batch } = withMergedBatch(world, "--no-ff");
    expect(world.run(work, "batchInBase", { "<batch tip>": batch }).status).toBe(0);
    expect(world.at(work, "develop")).not.toBe(world.at(work, "origin/main"));
    expect(world.run(work, "forwardHere").status).toBe(0);
    expect(world.at(work, "develop")).toBe(world.at(world.host, MAIN));
  });

  it("after a squash merge the batch tip is not in the base, and git refuses the fast-forward", () => {
    const world = new World();
    const { work, batch } = withMergedBatch(world, "--squash");
    expect(world.run(work, "batchInBase", { "<batch tip>": batch }).status).toBe(1);
    expect(world.run(work, "forwardHere").status).not.toBe(0);
    expect(world.at(work, "develop")).toBe(batch);
  });

  it("when tickets landed since, git refuses the fast-forward and the integration branch keeps its commit", () => {
    const world = new World();
    const { work, batch } = withMergedBatch(world, "--no-ff");
    const next = world.commit(work, { "t-2.txt": "ticket 2\n" }, "land T-2");
    expect(world.run(work, "batchInBase", { "<batch tip>": batch }).status).toBe(0);
    expect(world.run(work, "forwardHere").status).not.toBe(0);
    expect(world.at(work, "develop")).toBe(next);
  });

  it("a ticket that brings the base in: after a squash landing the same conflict comes back, after a `--no-ff` landing the next merge is clean", () => {
    const world = new World({ "shared.txt": "start\n" });
    const work = world.clone("work");
    expect(world.run(work, "cut").status).toBe(0);
    const before = world.commit(work, { "shared.txt": "from the integration branch\n" }, "land T-1");
    const human = world.clone("human");
    world.commit(human, { "shared.txt": "from the base\n" }, "change the base");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);
    const conflicts = (): string => world.git(work, "diff", "--name-only", "--diff-filter=U");

    // The ticket merges the base and resolves the conflict.
    world.git(work, "switch", "-q", "-c", "grugops/ticket-to-pr-T-2");
    expect(world.ask(work, "merge", "--no-edit", "origin/main").status).not.toBe(0);
    expect(conflicts()).toBe("shared.txt");
    const T = world.commit(work, { "shared.txt": "from both\n" }, "take the base in");
    // 2026-12-28, plan 51-23 (51-WR-01): the three questions of this case are the two commands of that plan now.
    expect(baseChanges(world, work, T)).toBe("brings base changes");
    const shared = { "<shared>": world.run(work, "sharedWithBase", { T }).out };

    // The same ticket lands twice, on two branches cut from the same commit.
    world.git(work, "switch", "-q", "develop");
    world.git(work, "merge", "-q", "--squash", T);
    world.git(work, "commit", "-q", "-m", "land T-2 as a squash");
    world.git(work, "switch", "-q", "--no-track", "-c", "develop-with-history", before);
    world.git(work, "merge", "-q", "--no-ff", "-m", "land T-2 with a merge commit", T);
    expect(world.show(work, "develop", "shared.txt")).toBe(world.show(work, "develop-with-history", "shared.txt"));
    expect(world.run(work, "sharedInTarget", shared).status).toBe(1);
    expect(world.run(work, "sharedInTarget", { ...shared, "<target>": "develop-with-history" }).status).toBe(0);

    // The base then changes another file, and is merged once more.
    world.commit(human, { "other.txt": "another change of the base\n" }, "change another file on the base");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);
    expect(world.ask(work, "merge", "--no-edit", "origin/main").status).toBe(0);
    expect(world.show(work, "HEAD", "shared.txt")).toBe("from both");
    world.git(work, "switch", "-q", "develop");
    expect(world.ask(work, "merge", "--no-edit", "origin/main").status).not.toBe(0);
    expect(conflicts()).toBe("shared.txt");
    world.git(work, "merge", "--abort");
  });

  it("a fetch from the clone itself moves an integration branch that is not checked out, only as a fast-forward", () => {
    const world = new World();
    const { work } = withMergedBatch(world, "--no-ff");
    world.git(work, "switch", "-q", "-c", "elsewhere");
    expect(world.run(work, "forwardElsewhere").status).toBe(0);
    expect(world.at(work, DEVELOP)).toBe(world.at(world.host, MAIN));

    world.git(work, "switch", "-q", "develop");
    const next = world.commit(work, { "t-2.txt": "ticket 2\n" }, "land T-2");
    world.git(work, "switch", "-q", "elsewhere");
    const human = join(world.base, "human");
    world.commit(human, { "other.txt": "a change of the base\n" }, "change the base");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);
    expect(world.run(work, "forwardElsewhere").status).not.toBe(0);
    expect(world.at(work, DEVELOP)).toBe(next);
  });
});

// Plan 51-23 (2026-12-28; G-51-02 of 51-VERIFICATION.md): the old question was whether the ticket holds the newest commit of the
// base. A base that moved on after the ticket took it in answered no, and the ticket was squashed like any other one.
describe("a ticket that took the base in while the base moves on (51-23; 51-WR-01, D-12, BRANCH-05, T-51-118)", () => {
  /** A person changes the base on the host, and `work` fetches it. */
  const moveBase = (world: World, work: string, files: Readonly<Record<string, string>>): void => {
    const human = join(world.base, "human");
    if (!existsSync(human)) world.clone("human");
    world.commit(human, files, `change ${Object.keys(files).join(" and ")} on the base`);
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);
  };
  const conflicts = (world: World, work: string): string => world.git(work, "diff", "--name-only", "--diff-filter=U");

  /** T-1 landed and was pushed, the base changed the same file, and T-2 took the base in and resolved the conflict. */
  const resolved = (): { readonly world: World; readonly work: string; readonly T: string } => {
    const world = new World({ "shared.txt": "start\n" });
    const work = world.clone("work");
    expect(world.run(work, "cut").status).toBe(0);
    world.commit(work, { "shared.txt": "from the integration branch\n" }, "land T-1");
    world.firstPush(work);
    moveBase(world, work, { "shared.txt": "from the base\n" });
    world.git(work, "switch", "-q", "--no-track", "-c", "grugops/ticket-to-pr-T-2", "develop");
    expect(world.ask(work, "merge", "--no-edit", "origin/main").status).not.toBe(0);
    expect(conflicts(world, work)).toBe("shared.txt");
    return { world, work, T: world.commit(work, { "shared.txt": "from both\n" }, "take the base in") };
  };

  it("51-WR-01: the base moves again before the landing: the ticket still brings base changes, its history lands, and the next merge of the base is clean; a squash of the same ticket gives the conflict again", () => {
    const { world, work, T } = resolved();
    expect(baseChanges(world, work, T)).toBe("brings base changes");
    moveBase(world, work, { "other.txt": "a later change of the base\n" });
    expect(baseChanges(world, work, T)).toBe("brings base changes");

    // The same ticket lands twice, on two branches cut from the same commit.
    world.git(work, "switch", "-q", "--no-track", "-c", "develop-squashed", "develop");
    world.git(work, "merge", "-q", "--squash", T);
    world.git(work, "commit", "-q", "-m", "land T-2 as a squash");
    world.git(work, "switch", "-q", "develop");
    world.git(work, "merge", "-q", "--no-ff", "-m", "land T-2 with a merge commit", T);
    expect(world.show(work, "develop-squashed", "shared.txt")).toBe(world.show(work, "develop", "shared.txt"));

    expect(world.ask(work, "merge", "--no-edit", "origin/main").status).toBe(0);
    expect(world.show(work, "HEAD", "shared.txt")).toBe("from both");
    expect(world.show(work, "HEAD", "other.txt")).toBe("a later change of the base");
    world.git(work, "switch", "-q", "develop-squashed");
    expect(world.ask(work, "merge", "--no-edit", "origin/main").status).not.toBe(0);
    expect(conflicts(world, work)).toBe("shared.txt");
  });

  it("51-WR-01: the same answer when the ticket then took a moved `target` in as well", () => {
    const { world, work } = resolved();
    moveBase(world, work, { "other.txt": "a later change of the base\n" });
    world.git(work, "switch", "-q", "develop");
    world.commit(work, { "t-3.txt": "ticket 3\n" }, "land T-3");
    world.git(work, "switch", "-q", "grugops/ticket-to-pr-T-2");
    world.git(work, "merge", "-q", "--no-edit", "develop");
    expect(baseChanges(world, work, world.at(work, "HEAD"))).toBe("brings base changes");
  });

  it("51-WR-01: a plain ticket brings none, whether the base moved or not, and neither does a ticket cut after `target` took the base in", () => {
    const { world, work, T } = resolved();
    world.git(work, "switch", "-q", "--no-track", "-c", "grugops/ticket-to-pr-T-3", "develop");
    const plain = world.commit(work, { "t-3.txt": "ticket 3\n" }, "work on T-3");
    expect(baseChanges(world, work, plain)).toBe("no base changes");

    world.git(work, "switch", "-q", "develop");
    world.git(work, "merge", "-q", "--no-ff", "-m", "land T-2", T);
    world.git(work, "switch", "-q", "--no-track", "-c", "grugops/ticket-to-pr-T-4", "develop");
    const later = world.commit(work, { "t-4.txt": "ticket 4\n" }, "work on T-4");
    expect(baseChanges(world, work, later)).toBe("no base changes");
    moveBase(world, work, { "other.txt": "a later change of the base\n" });
    expect(baseChanges(world, work, later)).toBe("no base changes");
    expect(baseChanges(world, work, plain)).toBe("no base changes");
  });

  it("51-WR-01: a person merged an older batch into the base: the first command prints two commits, and `target` lacks one of them", () => {
    const { world, work } = withModel();
    expect(world.run(work, "pushBatch", { "<n>": "1" }).status).toBe(0);
    moveBase(world, work, { "base.txt": "a change of the base\n" });
    const ofBase = world.at(work, "origin/main");
    const ofBatch = world.at(work, "develop");
    world.commit(work, { "t-3.txt": "ticket 3\n" }, "land T-3 after the batch");
    world.git(work, "switch", "-q", "--no-track", "-c", "grugops/ticket-to-pr-T-4", "develop");
    world.git(work, "merge", "-q", "--no-edit", "origin/main");
    const T = world.at(work, "HEAD");
    const human = join(world.base, "human");
    world.git(human, "fetch", "-q", "origin");
    world.git(human, "merge", "-q", "--no-ff", "-m", "merge batch 1", "origin/grugops/batch-1");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);

    const printed = world.run(work, "sharedWithBase", { T });
    expect(printed.status).toBe(0);
    expect(printed.out.split(/\r?\n/).sort()).toEqual([ofBase, ofBatch].sort());
    // Without `--all` git prints one of the two, and which one it is decides the answer.
    expect(world.ask(work, ...argsOf(COMMANDS.sharedWithBase.text.replace(" --all", ""), { T })).out).toMatch(/^[0-9a-f]{40}$/);
    expect(world.run(work, "sharedInTarget", { "<shared>": ofBatch }).status).toBe(0);
    expect(world.run(work, "sharedInTarget", { "<shared>": ofBase }).status).toBe(1);
    expect(baseChanges(world, work, T)).toBe("brings base changes");
  });

  it("51-WR-01: on the pull request route the question goes to the host's `develop`: yes before the merge there and no after it, also while the base moves", () => {
    const { world, work, T } = resolved();
    const branch = "grugops/ticket-to-pr-T-2";
    expect(world.run(work, "pushTicket", { "<branch>": branch }).status).toBe(0);
    moveBase(world, work, { "other.txt": "a later change of the base\n" });
    expect(world.run(work, "fetchTarget").status).toBe(0);
    expect(baseChanges(world, work, T, "refs/remotes/<remote>/<target>")).toBe("brings base changes");

    const reviewer = world.clone("reviewer", "-b", "develop");
    world.git(reviewer, "merge", "-q", "--no-ff", "-m", "merge the pull request of T-2", `origin/${branch}`);
    world.git(reviewer, "push", "-q", "origin", "develop:refs/heads/develop");
    expect(world.run(work, "fetchTarget").status).toBe(0);
    expect(baseChanges(world, work, T, "refs/remotes/<remote>/<target>")).toBe("no base changes");
    // The local branch is behind the host's now, so the other question would still say yes.
    expect(baseChanges(world, work, T)).toBe("brings base changes");
  });

  it("51-WR-01: with no shared commit the first command prints nothing, and that is a missing check, as a missing ref is", () => {
    const { world, work } = withModel();
    world.git(work, "switch", "-q", "--orphan", "unrelated");
    const T = world.commit(work, { "alone.txt": "no history in common\n" }, "start again");
    expect(world.run(work, "sharedWithBase", { T }).out).toBe("");
    expect(baseChanges(world, work, T)).toBe("missing check");
    world.git(work, "switch", "-q", "develop");
    expect(baseChanges(world, work, "refs/heads/no-such-branch")).toBe("missing check");
  });
});

describe("the lookup for the base (51-04; BRANCH-06, D-20)", () => {
  it("in a repository without the key it exits 1 and prints nothing, and a pushed branch that only tries the setting does not count", () => {
    const world = new World();
    const { work } = withDevelop(world);
    // No configuration file at all, then one without the key, on both branches.
    expect(lookup(world, work)).toMatchObject({ status: 1, out: "" });
    world.commit(work, { [CONFIG]: WITHOUT_MODEL }, "add a configuration without the model");
    world.git(work, "push", "-q", "origin", "develop:refs/heads/develop", "develop:refs/heads/main");
    expect(world.show(work, "origin/main", CONFIG)).not.toContain("pr_base");
    expect(lookup(world, work)).toMatchObject({ status: 1, out: "" });
    // A repository without a remote.
    world.git(world.base, "init", "-q", "-b", "main", "alone");
    const alone = join(world.base, "alone");
    world.commit(alone, { [CONFIG]: WITHOUT_MODEL }, "a repository without a remote");
    expect(lookup(world, alone, null)).toMatchObject({ status: 1, out: "" });

    const other = world.clone("other");
    world.git(other, "switch", "-q", "--no-track", "-c", "grugops/ticket-to-pr-T-9", "origin/develop");
    world.commit(other, { [CONFIG]: WITH_MODEL }, "try the model");
    world.git(other, "push", "-q", "origin", "HEAD:refs/heads/grugops/ticket-to-pr-T-9");
    world.git(work, "fetch", "-q", "origin");
    const tried = lookup(world, work);
    expect(tried.status).toBe(0);
    const branch = "origin/grugops/ticket-to-pr-T-9";
    expect(tried.lines).toEqual([{ from: branch, ref: `refs/remotes/${branch}`, names: "main" }]);
    expect(tried.count).toEqual([]);
  });

  it("under the model it finds the base as the one branch that names itself, also after the label left every copy an agent can write", () => {
    expect(parseDeliveryConfig(SETTING).kind, "the setting of these cases is not one grugops accepts").toBe("ok");
    const { world, work } = withModel();
    const first = lookup(world, work);
    expect(first.lines).toContainEqual({ from: "origin/main", ref: "refs/remotes/origin/main", names: "main" });
    expect(first.lines).toContainEqual({ from: "origin/develop", ref: "refs/remotes/origin/develop", names: "main" });
    expect(first.count).toEqual(["origin/main"]);

    // The label goes from the local integration branch, from the pushed one and from the working branch.
    world.commit(work, { [CONFIG]: WITHOUT_MODEL }, "take the label out");
    expect(world.run(work, "pushTarget").status).toBe(0);
    world.git(work, "switch", "-q", "-c", "grugops/ticket-to-pr-T-2");
    world.commit(work, { "t-2.txt": "ticket 2\n" }, "work on T-2");
    for (const copy of [
      readFileSync(join(work, ...CONFIG.split("/")), "utf8"),
      world.show(work, "develop", CONFIG),
      world.show(work, "origin/develop", CONFIG),
    ]) {
      expect(copy).not.toContain("integration-branch");
      expect(copy).not.toContain("pr_base");
    }
    const after = lookup(world, work);
    expect(after.count).toEqual(["origin/main"]);
    expect(lookup(world, work, null).count).toEqual(["origin/main"]);
    expect(world.run(work, "showBase").out).toContain('"model": "integration-branch"');
  });

  it("RES-1: a clone made with `--single-branch` finds no base until a fetch with both full names creates its copy", () => {
    const { world } = withModel();
    const narrow = world.clone("narrow", "--single-branch", "-b", "develop");
    const without = lookup(world, narrow);
    expect(without.lines).toContainEqual({ from: "origin/develop", ref: "refs/remotes/origin/develop", names: "main" });
    expect(without.count).toEqual([]);

    world.git(narrow, "fetch", "-q", "origin", "main");
    expect(world.has(narrow, "refs/remotes/origin/main")).toBe(false);
    expect(lookup(world, narrow).count).toEqual([]);

    expect(world.run(narrow, "fetchBase").status).toBe(0);
    expect(world.at(narrow, "refs/remotes/origin/main")).toBe(world.at(world.host, MAIN));
    expect(lookup(world, narrow).count).toEqual(["origin/main"]);
  });

  it("RES-1: a clone whose copy of the base is older than the merged configuration finds nothing until the base is fetched again", () => {
    const world = new World();
    const work = world.clone("work");
    const human = world.clone("human");
    world.commit(human, { [CONFIG]: WITH_MODEL }, "choose the model");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");

    expect(lookup(world, work)).toMatchObject({ status: 1, out: "" });
    expect(world.run(work, "fetchBase").status).toBe(0);
    expect(lookup(world, work).count).toEqual(["origin/main"]);
  });
});

describe("the lookup beside an odd file and beside a second remote (51-15; R-51-26, R-51-27)", () => {
  it("R-51-26: a copy of the base with the branch name on the line after its key gives a line without a name, and the read of that copy gives the name", () => {
    const odd = WITH_MODEL.replace(/"pr_base": /, '"pr_base":\n    ');
    expect(odd).not.toBe(WITH_MODEL);
    const world = new World({ "readme.txt": "start\n", [CONFIG]: odd });
    const work = world.clone("work");
    const found = lookup(world, work);
    expect(found.status).toBe(0);
    expect(found.count).toEqual([]);
    const line = found.lines.find(({ from }) => from === "origin/main");
    expect(line).toEqual({ from: "origin/main", ref: "refs/remotes/origin/main", names: null });

    const copy = world.run(work, "showNamed", { "<ref>": "refs/remotes/origin/main" });
    expect(copy.status).toBe(0);
    const read = parseDeliveryConfig(JSON.parse(copy.out));
    expect(read).toMatchObject({ kind: "ok", value: { model: "integration-branch", pr_base: "main" } });
  });

  it("R-51-26: a key that is written with an escape sequence is not found, which the text names as a limit", () => {
    const escaped = WITH_MODEL.replace('"pr_base"', '"pr_\\u0062ase"');
    expect(JSON.parse(escaped)).toEqual(SETTING);
    const world = new World({ "readme.txt": "start\n", [CONFIG]: escaped });
    expect(lookup(world, world.clone("work"))).toMatchObject({ status: 1, out: "" });
  });

  it("R-51-27: with two remotes that hold the base the lookup without a name finds two, the one with the human's remote finds one, and the setup ends", () => {
    const world = new World({ "readme.txt": "start\n", [CONFIG]: WITH_MODEL });
    const work = world.clone("work");
    world.git(world.base, "init", "-q", "--bare", "-b", "main", "up.git");
    world.git(work, "remote", "add", "up", join(world.base, "up.git"));
    world.git(work, "push", "-q", "up", "refs/remotes/origin/main:refs/heads/main");
    world.git(work, "fetch", "-q", "up");
    expect(world.run(work, "cut").status).toBe(0);
    expect(world.run(work, "tracked")).toEqual({ status: 0, out: "" });
    expect(lookup(world, work, null).count).toEqual(["origin/main", "up/main"]);

    expect(lookup(world, work, "origin").count).toEqual(["origin/main"]);
    expect(world.run(work, "fetchBase").status).toBe(0);
    expect(world.run(work, "askTarget").status).toBe(2);
    world.firstPush(work);
    expect(world.run(work, "tracked")).toEqual({ status: 0, out: DEVELOP });
    // From now on `develop` tracks the remote the human named, so the note is not needed any more.
    expect(world.git(work, "for-each-ref", "--format=%(upstream:remotename)", DEVELOP)).toBe("origin");
  });
});

describe("the read right before an agent merges a ticket's pull request (51-13; R-51-02, R-51-08, residual risk RES-1)", () => {
  /** A setting without the model in which an agent merges pull requests into `main`. */
  const OLD_SETTING = `${JSON.stringify({ delivery: { flow: "pr", merger: "agent", target: "main" } }, null, 2)}\n`;
  const INTO_MAIN = { "<target>": "main" };
  /** The branch a copy of the setting names as the base, or null when it names none. */
  const baseIn = (text: string): string | null => (JSON.parse(text) as { delivery: { pr_base?: string } }).delivery.pr_base ?? null;
  /** The read of the workflow text: the fetch, then the copy of the branch the merge goes into. */
  const read = (world: World, cwd: string): Answer => {
    const fetched = world.run(cwd, "fetchTarget", INTO_MAIN);
    expect(fetched.status, fetched.out).toBe(0);
    return world.run(cwd, "showTarget", INTO_MAIN);
  };

  it("R-51-02: a clone older than the chosen model finds nothing in the lookup, and the read shows that the branch is the base", () => {
    const world = new World({ "readme.txt": "start\n", [CONFIG]: OLD_SETTING });
    const work = world.clone("work");
    const human = world.clone("human");
    world.commit(human, { [CONFIG]: WITH_MODEL }, "choose the model");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");

    expect(lookup(world, work)).toMatchObject({ status: 1, out: "" });
    expect(baseIn(world.show(work, "main", CONFIG))).toBeNull();
    expect(baseIn(read(world, work).out)).toBe("main");
    // From now on the lookup of step 7 finds the base in this clone too.
    expect(lookup(world, work).count).toEqual(["origin/main"]);
  });

  it("R-51-08: a clone without the base, with the setting changed in both copies: the lookup names no base, and the read shows it", () => {
    const { world } = withModel();
    const narrow = world.clone("narrow", "--single-branch", "-b", "develop");
    world.commit(narrow, { [CONFIG]: OLD_SETTING }, "take the model out");
    world.git(narrow, "switch", "-q", "-c", "grugops/ticket-to-pr-T-2");
    expect(lookup(world, narrow).count).toEqual([]);
    for (const ref of ["develop", "HEAD"]) expect(baseIn(world.show(narrow, ref, CONFIG))).toBeNull();
    expect(baseIn(read(world, narrow).out)).toBe("main");
    expect(lookup(world, narrow).count).toEqual(["origin/main"]);
  });

  it("D-20: a branch that never held the model names no base, with and without the file", () => {
    const world = new World({ "readme.txt": "start\n", [CONFIG]: OLD_SETTING });
    expect(baseIn(read(world, world.clone("work")).out)).toBeNull();
    // The fetch goes through and the file is missing: the branch names no base.
    const bare = new World();
    expect(read(bare, bare.clone("work")).status).not.toBe(0);
  });

  it("an old clone whose agents push `main` needs no such read: git refuses that push once the human's configuration is on the host", () => {
    const world = new World({ "readme.txt": "start\n", [CONFIG]: OLD_SETTING });
    const work = world.clone("work");
    const human = world.clone("human");
    const chosen = world.commit(human, { [CONFIG]: WITH_MODEL }, "choose the model");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    world.commit(work, { "t-1.txt": "ticket 1\n" }, "land T-1");
    expect(world.run(work, "pushTarget", INTO_MAIN).status).not.toBe(0);
    expect(world.at(world.host, MAIN)).toBe(chosen);
  });
});

// Git reads the short name `origin/main` as a tag first, then as a local branch, and as the remote branch last. A tag arrives
// with an ordinary fetch, and `git fetch origin main:origin/main` makes a local branch of that name by accident.
describe("a tag or a local branch that has the name of a remote branch hides nothing (51-13; R-51-05, R-51-06, R-51-49)", () => {
  /** The two ways a ref with the name of a remote branch comes about. */
  const DECOYS: readonly (readonly [string, readonly string[]])[] = [
    ["a tag", ["tag", "-f"]],
    ["a local branch", ["branch", "-f", "--no-track"]],
  ];

  for (const [kind, make] of DECOYS) {
    it(`R-51-05: ${kind} named origin/develop does not hide a held ticket from the look before the push, nor a ticket that was merged on the host`, () => {
      const world = new World();
      const { work } = withDevelop(world);
      startTicket(world, work, "T-2", true);
      land(world, work, "T-2", "--squash");
      world.git(work, ...make, "origin/develop", "develop");
      expect(changedTickets(world, work).join(" ")).toBe(ticketFile("T-2"));
      expect(holdLines(world, work, ticketFile("T-2"))).toHaveLength(1);

      const other = world.clone("other", "-b", "develop");
      world.commit(other, { "t-3.txt": "ticket 3\n" }, "merge T-3 on the host");
      expect(world.run(other, "pushTarget").status).toBe(0);
      expect(world.run(work, "fetchTarget").status).toBe(0);
      expect(world.run(work, "targetInStep").status).toBe(1);
    });

    it(`R-51-06: ${kind} named origin/main does not make the release check, the check after a merge or the setup check call work part of the base`, () => {
      const world = new World();
      const { work, ticket } = withDevelop(world);
      world.git(work, ...make, "origin/main", "develop");
      expect(world.run(work, "releaseOnBase", { "<release-commit>": ticket }).status).toBe(1);
      expect(world.run(work, "batchInBase", { "<batch tip>": ticket }).status).toBe(1);
      expect(world.run(work, "batchList").out).toContain("land T-1");

      // The base moved on, and the decoy stands on an old commit of it.
      world.git(work, ...make, "origin/main", "refs/remotes/origin/main");
      const human = world.clone("human");
      world.commit(human, { "fix.txt": "a fix\n" }, "a fix on the base");
      world.git(human, "push", "-q", "origin", "main:refs/heads/main");
      expect(world.run(work, "fetchBase").status).toBe(0);
      expect(world.run(work, "baseInTarget").status).toBe(1);
    });

    it(`R-51-49: ${kind} named origin/main on a commit without the model does not hide the base from the lookup`, () => {
      const world = new World();
      const work = world.clone("work");
      const human = world.clone("human");
      world.commit(human, { [CONFIG]: WITH_MODEL }, "choose the model");
      world.git(human, "push", "-q", "origin", "main:refs/heads/main");
      world.git(work, ...make, "origin/main", "refs/remotes/origin/main");
      expect(world.run(work, "fetchBase").status).toBe(0);
      expect(lookup(world, work).count.join(" ")).toBe("origin/main");
    });
  }
});

// Beside a tag `develop`, git reads the short name as the tag, and a tag arrives with an ordinary fetch. The old commands of the
// workflows gave the short name. This case runs them beside the new ones.
describe("a tag that has the name of the integration branch answers no check in its place (51-15; R-51-53)", () => {
  /** A command of the table with the integration branch by its short name, as the workflows gave it before plan 51-15. */
  const short = (name: CommandName): string => {
    const old = COMMANDS[name].text.replaceAll(/(?<![:/])refs\/heads\/<target>/g, "<target>");
    expect(old, `${name} names no branch in full`).not.toBe(COMMANDS[name].text);
    return old;
  };

  it("R-51-53: the short name gives the commit of a tag `develop` and hides the landed ticket, and the full name gives the branch", () => {
    const { world, work } = withModel();
    startTicket(world, work, "T-2", false);
    land(world, work, "T-2", "--squash");
    const landed = world.at(work, DEVELOP);
    world.git(work, "tag", "develop", "refs/remotes/origin/main");
    const tagged = world.at(work, "refs/tags/develop");
    expect(tagged).not.toBe(landed);
    world.git(work, "switch", "-q", "--no-track", "-c", "grugops/ticket-to-pr-T-3", DEVELOP);
    const T = world.commit(work, { "t-3.txt": "ticket 3\n" }, "work on T-3");

    expect(world.read(work, ...argsOf(short("landingBase"), { T }))).toEqual({ status: 0, out: tagged });
    expect(world.read(work, ...argsOf(COMMANDS.landingBase.text, { T }))).toEqual({ status: 0, out: landed });
    // Re-pinned 2026-12-27, plan 51-17 (R-51-22): the look reads a commit id, and only the command that takes it names the branch.
    const wrong = world.read(work, ...argsOf(short("takePushTip")));
    expect(wrong).toEqual({ status: 0, out: tagged });
    expect(changedTickets(world, work, RANGE, { "<push-tip>": wrong.out })).toEqual([]);
    expect(changedTickets(world, work)).toEqual([ticketFile("T-2")]);

    // Somebody merges a ticket on the host, and the tag stands on that commit. The local branch lacks it.
    const other = world.clone("other", "-b", "develop");
    world.commit(other, { "t-4.txt": "ticket 4\n" }, "merge T-4 on the host");
    expect(world.run(other, "pushTarget").status).toBe(0);
    expect(world.run(work, "fetchTarget").status).toBe(0);
    world.git(work, "tag", "-f", "develop", "refs/remotes/origin/develop");
    expect(world.read(work, ...argsOf(short("inStep"))).status).toBe(0);
    expect(world.run(work, "inStep").status).toBe(1);
    expect(world.read(work, ...argsOf(short("targetInStep"))).status).toBe(0);
    expect(world.run(work, "targetInStep").status).toBe(1);
  });
});

describe("the remote integration branch (51-04)", () => {
  it("a ticket that another clone pushed is seen only after the fetch, and the question to the remote exits 2 for a branch it does not have", () => {
    const world = new World();
    const { work } = withDevelop(world);
    const other = world.clone("other", "-b", "develop");
    const theirs = world.commit(other, { "t-2.txt": "ticket 2\n" }, "land T-2 from another clone");
    expect(world.run(other, "pushTarget").status).toBe(0);

    expect(world.run(work, "inStep").status).toBe(0);
    expect(world.run(work, "askTarget").status).toBe(0);
    expect(world.run(work, "fetchTarget").status).toBe(0);
    expect(world.run(work, "inStep").status).toBe(1);
    expect(world.at(work, "origin/develop")).toBe(theirs);

    expect(world.run(work, "askTarget", { "<target>": "never-pushed" }).status).toBe(2);
  });
});

describe("the integration branch before a landing and a push (51-05; BRANCH-03, D-01, D-07)", () => {
  it("a branch that tracks `main` prints `refs/heads/main`, and nothing after the human's command; the next push and the command after it make it track itself", () => {
    const world = new World();
    const before = world.at(world.host, MAIN);
    const work = world.clone("work");
    world.git(work, "switch", "-q", "-c", "develop", "origin/main");
    const ticket = world.commit(work, { "t-1.txt": "ticket 1\n" }, "land T-1");
    expect(world.run(work, "tracked")).toEqual({ status: 0, out: MAIN });

    expect(world.run(work, "trackNothing").status).toBe(0);
    expect(world.run(work, "tracked")).toEqual({ status: 0, out: "" });
    world.firstPush(work);
    expect(world.run(work, "tracked")).toEqual({ status: 0, out: DEVELOP });
    expect(world.at(world.host, DEVELOP)).toBe(ticket);
    expect(world.at(world.host, MAIN)).toBe(before);
  });

  it("a push with the full name leaves the base alone, also while the branch still tracks the base", () => {
    const world = new World();
    const before = world.at(world.host, MAIN);
    const work = world.clone("work");
    world.git(work, "switch", "-q", "-c", "develop", "origin/main");
    const ticket = world.commit(work, { "t-1.txt": "ticket 1\n" }, "land T-1");
    expect(world.run(work, "pushTarget").status).toBe(0);
    expect(world.at(world.host, DEVELOP)).toBe(ticket);
    expect(world.at(world.host, MAIN)).toBe(before);
  });

  it("a ticket branch that tracks the base: git can be set to push it to the base, and the push of the landing records still goes to its own branch", () => {
    const world = new World();
    const before = world.at(world.host, MAIN);
    const work = world.clone("work");
    const branch = "grugops/ticket-to-pr-T-1";
    world.git(work, "config", "push.default", "upstream");
    world.git(work, "switch", "-q", "-c", branch, "origin/main");
    const T = world.commit(work, { "t-1.txt": "ticket 1\n" }, "work on T-1");
    expect(world.run(work, "pushTip", { "<branch>": branch }).status).toBe(0);
    expect(world.at(world.host, `refs/heads/${branch}`)).toBe(T);
    expect(world.at(world.host, MAIN)).toBe(before);

    // The same push without a destination moves the base.
    expect(world.ask(work, "push", "origin", branch).status).toBe(0);
    expect(world.at(world.host, MAIN)).toBe(T);
  });

  it("a ticket that another clone merged into the remote `develop` is taken in by a fast-forward, whichever branch is checked out", () => {
    const world = new World();
    const { work } = withDevelop(world);
    const other = world.clone("other", "-b", "develop");
    const merge = (n: number): string => {
      const theirs = world.commit(other, { [`t-${n}.txt`]: `ticket ${n}\n` }, `merge T-${n} on the host`);
      expect(world.run(other, "pushTarget").status).toBe(0);
      return theirs;
    };

    const second = merge(2);
    world.git(work, "switch", "-q", "-c", "grugops/ticket-to-pr-T-9");
    expect(world.run(work, "targetInStep").status, "the old copy hides the merge").toBe(0);
    expect(world.run(work, "fetchTarget").status).toBe(0);
    expect(world.run(work, "targetInStep").status).toBe(1);
    expect(world.run(work, "takeTargetElsewhere").status).toBe(0);
    expect(world.run(work, "targetInStep").status).toBe(0);
    expect(world.at(work, DEVELOP)).toBe(second);

    const third = merge(3);
    world.git(work, "switch", "-q", "develop");
    expect(world.run(work, "fetchTarget").status).toBe(0);
    expect(world.run(work, "takeTargetElsewhere").status, "git refuses to fetch into a checked-out branch").not.toBe(0);
    expect(world.run(work, "takeTargetHere").status).toBe(0);
    expect(world.at(work, DEVELOP)).toBe(third);
  });

  it("when neither branch contains the other, git refuses both fast-forwards and the local branch keeps its commit", () => {
    const world = new World();
    const { work } = withDevelop(world);
    const other = world.clone("other", "-b", "develop");
    world.commit(other, { "t-2.txt": "ticket 2\n" }, "merge T-2 on the host");
    expect(world.run(other, "pushTarget").status).toBe(0);
    const mine = world.commit(work, { "t-3.txt": "ticket 3\n" }, "land T-3");
    expect(world.run(work, "fetchTarget").status).toBe(0);
    expect(world.run(work, "targetInStep").status).toBe(1);
    expect(world.run(work, "takeTargetHere").status).not.toBe(0);
    world.git(work, "switch", "-q", "-c", "elsewhere");
    expect(world.run(work, "takeTargetElsewhere").status).not.toBe(0);
    expect(world.at(work, DEVELOP)).toBe(mine);
  });

  it("a `develop` that was never pushed: the question exits 2, it tracks nothing, and its first push creates it and leaves `main` alone", () => {
    const world = new World();
    const before = world.at(world.host, MAIN);
    const work = world.clone("work");
    expect(world.run(work, "cut").status).toBe(0);
    const ticket = world.commit(work, { "t-1.txt": "ticket 1\n" }, "land T-1");
    expect(world.run(work, "askTarget").status).toBe(2);
    expect(world.run(work, "tracked")).toEqual({ status: 0, out: "" });
    world.firstPush(work);
    expect(world.run(work, "askTarget").status).toBe(0);
    expect(world.at(world.host, DEVELOP)).toBe(ticket);
    expect(world.at(world.host, MAIN)).toBe(before);

    // The branch goes away on the host: the question says so, while the clone still holds its old copy.
    world.git(world.host, "update-ref", "-d", DEVELOP);
    expect(world.run(work, "askTarget").status).toBe(2);
    expect(world.has(work, "refs/remotes/origin/develop")).toBe(true);
  });

  it("the same question to a remote that does not answer exits with neither 0 nor 2", () => {
    const world = new World();
    const { work } = withDevelop(world);
    world.git(work, "remote", "set-url", "origin", join(world.base, "no-such-host.git"));
    const { status } = world.run(work, "askTarget");
    expect([0, 2]).not.toContain(status);
  });

  it("the address of a push can be another one than the address of a fetch, and the third base check reads the first", () => {
    const world = new World();
    const { work } = withDevelop(world);
    expect(world.run(work, "pushAddress").out).toBe(world.host);
    const fork = join(world.base, "fork.git");
    world.git(work, "remote", "set-url", "--push", "origin", fork);
    expect(world.run(work, "pushAddress").out).toBe(fork);
    expect(world.git(work, "remote", "get-url", "origin")).toBe(world.host);
  });
});

describe("the look for held tickets (51-05; D-07, planner assumption PA-3)", () => {
  it("the range names a ticket that landed by squash and one that landed with a merge commit, and is empty when everything is pushed", () => {
    const world = new World();
    const { work } = withDevelop(world);
    expect(changedTickets(world, work)).toEqual([]);
    startTicket(world, work, "T-2", true);
    land(world, work, "T-2", "--squash");
    startTicket(world, work, "T-3", false);
    land(world, work, "T-3", "--no-ff");
    expect(changedTickets(world, work)).toEqual([ticketFile("T-2"), ticketFile("T-3")]);
    expect(world.show(work, "develop", ticketFile("T-2"))).toContain(HOLD);
    expect(holdLines(world, work, ticketFile("T-2")).length).toBeGreaterThan(0);
    expect(world.show(work, "develop", ticketFile("T-3"))).not.toContain(HOLD);
    expect(holdLines(world, work, ticketFile("T-3"))).toHaveLength(0);

    expect(world.run(work, "pushTarget").status).toBe(0);
    expect(changedTickets(world, work)).toEqual([]);
  });

  it("a ticket branch that was cut after a held ticket landed carries it, so a push of that branch would publish it", () => {
    const world = new World();
    const { work } = withDevelop(world);
    startTicket(world, work, "T-2", true);
    land(world, work, "T-2", "--squash");
    const branch = startTicket(world, work, "T-4", false);
    const range = "refs/remotes/<remote>/<target>..<branch>";
    const more = { "<branch>": branch };
    expect(changedTickets(world, work, range, more)).toEqual([ticketFile("T-2"), ticketFile("T-4")]);
    expect(world.show(work, branch, ticketFile("T-2"))).toContain(HOLD);
    expect(holdLines(world, work, ticketFile("T-2"), range, more).length).toBeGreaterThan(0);

    world.git(work, "push", "-q", "origin", `${branch}:refs/heads/${branch}`);
    expect(world.show(world.host, `refs/heads/${branch}`, "T-2.txt")).toBe("work of T-2");
  });

  it("a holding line that a later landing removed is gone from the ticket file and still in the history of the range", () => {
    const world = new World();
    const { work } = withDevelop(world);
    startTicket(world, work, "T-2", true);
    land(world, work, "T-2", "--no-ff");
    world.git(work, "switch", "-q", "--no-track", "-c", "grugops/ticket-to-pr-T-5", "develop");
    world.commit(work, { [ticketFile("T-2")]: ticketText("ready-for-uat", false) }, "take the line out");
    land(world, work, "T-5", "--squash");
    expect(world.show(work, "develop", ticketFile("T-2"))).not.toContain(HOLD);
    expect(changedTickets(world, work)).toEqual([ticketFile("T-2")]);
    expect(holdLines(world, work, ticketFile("T-2"))).toHaveLength(2);
  });

  for (const style of ["--squash", "--no-ff", "--ff-only"] as const) {
    it(`R-51-21: a word for a held plan covers the plan and a later change of its status, and the work that lands after it (${style}) is held again`, () => {
      const world = new World();
      const { work } = withDevelop(world);
      const later = (range = "<push-tip>", more: Readonly<Record<string, string>> = {}): string[] => {
        const text = COMMANDS.laterLanding.text.replace("..<push-tip>", `..${range}`);
        const answer = world.ask(work, ...world.args(work, text, { "<ID>": "T-7", "<covered-tip>": covered, ...more }));
        expect(answer.status, answer.out).toBe(0);
        return answer.out.split(/\r?\n/).filter((l) => l !== "");
      };
      // The plan lands first. The look finds its ticket file, a human gives the word, and the push goes out.
      world.commit(work, { [ticketFile("T-7")]: ticketText("ready-for-dev", true) }, "plan T-7");
      expect(changedTickets(world, work)).toEqual([ticketFile("T-7")]);
      const covered = world.at(work, "develop");
      expect(later()).toEqual([]);
      expect(world.run(work, "pushTarget").status).toBe(0);

      // A change of the ticket's status is no landing.
      world.commit(work, { [ticketFile("T-7")]: ticketText("in-development", true) }, "board move of T-7");
      expect(changedTickets(world, work)).toEqual([ticketFile("T-7")]);
      expect(later()).toEqual([]);

      // The work lands with its note. The word of before does not reach it.
      const branch = startTicket(world, work, "T-7", true);
      const S = world.at(work, "HEAD");
      world.commit(work, { ".grugops/context/T-7/notes/landing-1.md": `---\nkind: observation\n---\nLanding: T-7 ${S}\n` }, "landing records of T-7");
      expect(later("<branch>", { "<branch>": branch })).toHaveLength(1);
      land(world, work, "T-7", style);
      expect(later().length).toBeGreaterThan(0);
      expect(world.show(work, "develop", ticketFile("T-7"))).toContain(HOLD);
    });
  }

  it("with no remote `develop` yet, the range from the base finds the held ticket", () => {
    const world = new World();
    const work = world.clone("work");
    expect(world.run(work, "cut").status).toBe(0);
    startTicket(world, work, "T-1", true);
    land(world, work, "T-1", "--squash");
    expect(world.run(work, "askTarget").status).toBe(2);
    const range = "refs/remotes/<remote>/<pr_base>..<push-tip>";
    expect(changedTickets(world, work, range)).toEqual([ticketFile("T-1")]);
    expect(holdLines(world, work, ticketFile("T-1"), range).length).toBeGreaterThan(0);
  });
});

// Plan 51-17 (2026-12-27): the look and the push of one run name the same commit, and the look finds a hold that a merge
// commit brought or that is spelled in another way. A named human ruled that these items are fixed (51-14-RULINGS.md). That a
// line anywhere in the ticket holds it is the planner assumption PA-17, which no human has ruled on.
describe("the look and the push read one commit, and the look finds every hold (51-17; R-51-22, R-51-28, R-51-41)", () => {
  const FROM_BASE = "refs/remotes/<remote>/<pr_base>..<push-tip>";
  const work2 = "T-2.txt";
  /** Whether the host has the work of T-2, the held ticket, on `ref`. */
  const reached = (world: World, ref: string): boolean => world.has(world.host, `${ref}:${work2}`);
  /** Another agent in the same clone lands T-2, which a human holds back. */
  const landHeld = (world: World, work: string): void => {
    startTicket(world, work, "T-2", true);
    land(world, work, "T-2", "--squash");
  };

  /** Each push of the model: the host's branch, the range of its look, and the one push command. */
  const ROUTES = [
    { name: "the integration branch", ref: DEVELOP, range: RANGE, push: "pushTarget", more: {}, first: false },
    { name: "a new batch branch", ref: BATCH, range: FROM_BASE, push: "pushBatch", more: { "<n>": "1" }, first: false },
    { name: "the first push of a new integration branch", ref: DEVELOP, range: FROM_BASE, push: "firstPush", more: {}, first: true },
  ] as const;

  /** A clone with T-1 landed; `develop` is on the host already, or not yet. */
  const start = (first: boolean): { readonly world: World; readonly work: string } => {
    const world = new World();
    const work = world.clone("work");
    expect(world.run(work, "cut").status).toBe(0);
    if (!first) world.firstPush(work);
    startTicket(world, work, "T-1", false);
    land(world, work, "T-1", "--squash");
    return { world, work };
  };

  for (const { name, ref, range, push, more, first } of ROUTES) {
    it(`R-51-22: ${name}: a held ticket that lands between the look and the push goes out by the branch name and not by the commit of the look, and the next look finds it`, () => {
      // By the branch name, as the text gave it before.
      const old = start(first);
      expect(heldTickets(old.world, old.work, range)).toEqual([]);
      landHeld(old.world, old.work);
      expect(old.world.ask(old.work, "push", "origin", `develop:${ref}`).status).toBe(0);
      expect(reached(old.world, ref)).toBe(true);

      // By the commit that the look read.
      const { world, work } = start(first);
      const tip = { "<push-tip>": world.pushTip(work) };
      expect(heldTickets(world, work, range, tip)).toEqual([]);
      landHeld(world, work);
      expect(world.run(work, push, { ...more, ...tip }).status).toBe(0);
      expect(world.at(world.host, ref)).toBe(tip["<push-tip>"]);
      expect(reached(world, ref)).toBe(false);
      expect(heldTickets(world, work, range)).toEqual([ticketFile("T-2")]);
    });
  }

  it("R-51-22: a move of an open batch: the held ticket that lands after the look stays here, and the checks before the push read the same commit", () => {
    const { world, work } = start(false);
    const head = { "<headRefOid>": world.pushTip(work) };
    expect(world.run(work, "pushBatch", { "<n>": "1" }).status).toBe(0);
    startTicket(world, work, "T-3", false);
    land(world, work, "T-3", "--squash");
    const tip = { "<push-tip>": world.pushTip(work) };
    const range = "<headRefOid>..<push-tip>";
    expect(heldTickets(world, work, range, { ...head, ...tip })).toEqual([]);
    landHeld(world, work);
    expect(world.run(work, "headInTip", { ...head, ...tip }).status).toBe(0);
    expect(world.run(work, "moveList", { ...head, ...tip }).out).toMatch(/^[0-9a-f]+ land T-3$/);
    expect(world.run(work, "pushBatch", { "<n>": "1", ...tip }).status).toBe(0);
    expect(world.at(world.host, BATCH)).toBe(tip["<push-tip>"]);
    expect(reached(world, BATCH)).toBe(false);
    expect(heldTickets(world, work, range, { "<headRefOid>": tip["<push-tip>"] })).toEqual([ticketFile("T-2")]);
  });

  it("R-51-22: the push of a commit id sets no upstream, the command after it sets one, and in a clone of a single branch that command fails while the push went out", () => {
    const { world, work } = start(true);
    expect(world.run(work, "firstPush").status).toBe(0);
    expect(world.run(work, "tracked")).toEqual({ status: 0, out: "" });
    expect(world.run(work, "setUpstream").status).toBe(0);
    expect(world.run(work, "tracked")).toEqual({ status: 0, out: DEVELOP });

    const narrow = world.clone("narrow", "--single-branch", "-b", "main");
    expect(world.run(narrow, "fetchTarget").status).toBe(0);
    expect(world.run(narrow, "cutFromRemote").status).toBe(0);
    world.git(narrow, "switch", "-q", "develop");
    const next = world.commit(narrow, { "t-9.txt": "ticket 9\n" }, "land T-9");
    expect(world.run(narrow, "pushTarget").status).toBe(0);
    expect(world.run(narrow, "setUpstream").status).not.toBe(0);
    expect(world.at(world.host, DEVELOP)).toBe(next);
  });

  /** `develop` gets a merge commit that alone changes `files`; the merged branch changes another file. */
  const mergeWith = (world: World, cwd: string, files: Readonly<Record<string, string>>, id = "T-8"): void => {
    const branch = `grugops/ticket-to-pr-${id}`;
    world.git(cwd, "switch", "-q", "--no-track", "-c", branch, "develop");
    world.commit(cwd, { [`${id}.txt`]: `work of ${id}\n` }, `work on ${id}`);
    world.git(cwd, "switch", "-q", "develop");
    world.git(cwd, "merge", "-q", "--no-ff", "--no-commit", branch);
    world.commit(cwd, files, `land ${id}`);
  };

  it("R-51-28: a hold that only a merge commit brought is not in the list of `git log`, the list of `git diff` finds the file, and so does a first push from the base", () => {
    const { world, work } = start(false);
    expect(world.run(work, "pushTarget").status).toBe(0);
    mergeWith(world, work, { [ticketFile("T-1")]: ticketText("ready-for-uat", true) });
    expect(listed(world, work, "ticketFiles")).toEqual([]);
    expect(listed(world, work, "ticketDiff")).toEqual([ticketFile("T-1")]);
    expect(holdLines(world, work, ticketFile("T-1"))).toEqual([]);
    expect(heldTickets(world, work)).toEqual([ticketFile("T-1")]);

    const fresh = new World({ "readme.txt": "start\n", [ticketFile("T-1")]: ticketText("ready-for-dev", false) });
    const clone = fresh.clone("work");
    expect(fresh.run(clone, "cut").status).toBe(0);
    mergeWith(fresh, clone, { [ticketFile("T-1")]: ticketText("ready-for-dev", true) });
    expect(listed(fresh, clone, "ticketFiles", FROM_BASE)).toEqual([]);
    expect(listed(fresh, clone, "ticketDiff", FROM_BASE)).toEqual([ticketFile("T-1")]);
    expect(heldTickets(fresh, clone, FROM_BASE)).toEqual([ticketFile("T-1")]);
  });

  it("R-51-28: a known limit: a line that one merge commit brought and a second one took out again before the push is in no command of the look", () => {
    const { world, work } = start(false);
    expect(world.run(work, "pushTarget").status).toBe(0);
    const before = world.show(work, DEVELOP, ticketFile("T-1"));
    mergeWith(world, work, { [ticketFile("T-1")]: ticketText("ready-for-uat", true) });
    mergeWith(world, work, { [ticketFile("T-1")]: `${before}\n` }, "T-10");
    expect(heldTickets(world, work)).toEqual([]);
  });

  it("R-51-28: for a ticket branch, a ticket file that changed only on the integration branch is not listed", () => {
    const { world, work } = start(false);
    expect(world.run(work, "pushTarget").status).toBe(0);
    const branch = startTicket(world, work, "T-4", false);
    world.git(work, "switch", "-q", "develop");
    world.commit(work, { [ticketFile("T-1")]: ticketText("done", true) }, "a later change of T-1");
    expect(world.run(work, "pushTarget").status).toBe(0);
    const range = "refs/remotes/<remote>/<target>..<branch>";
    expect(changedTickets(world, work, range, { "<branch>": branch })).toEqual([ticketFile("T-4")]);
    // With two dots the list would name it.
    expect(world.git(work, "diff", "--name-only", `refs/remotes/origin/develop..${branch}`, "--", "memory-bank/plans/tickets/")).toContain(ticketFile("T-1"));
  });

  it("R-51-41: a hold in another spelling is found in the file and, after a later landing took it out, in the history, where the old command prints nothing", () => {
    const { world, work } = start(false);
    const spelled = ["push_main:false", "push_main:  false", "Push_main: false"];
    const old = (file: string): Answer =>
      world.read(work, "log", "--format=%h", "-Gpush_main: false", "refs/remotes/origin/develop..refs/heads/develop", "--", file);
    spelled.forEach((line, i) => {
      const id = `T-5${i}`;
      const file = ticketFile(id);
      const plain = ticketText("ready-for-uat", false);
      world.commit(work, { [file]: `${plain}\n## Delivery\n${line}\n` }, `land ${id}`);
      expect(heldTickets(world, work), line).toContain(file);
      world.commit(work, { [file]: plain }, `take the line out of ${id}`);
      expect(world.show(work, DEVELOP, file)).not.toMatch(/push_main/i);
      expect(old(file), line).toEqual({ status: 0, out: "" });
      expect(holdLines(world, work, file), line).toEqual([`-${line}`, `+${line}`]);
      expect(heldTickets(world, work), line).toContain(file);
    });
  });

  it("R-51-41: a ticket whose only such line is `- push_main: true` is not held, and one that names the key in a sentence outside `## Delivery` is (PA-17, open)", () => {
    const { world, work } = start(false);
    const plain = ticketText("ready-for-uat", false);
    world.commit(work, { [ticketFile("T-6")]: `${plain}\n## Delivery\n- push_main: true\n` }, "land T-6");
    world.commit(work, { [ticketFile("T-7")]: `${plain}\n## Notes\nThis work reads push_main from the setting.\n` }, "land T-7");
    expect(changedTickets(world, work)).toEqual(["T-1", "T-6", "T-7"].map(ticketFile));
    expect(world.ask(work, ...world.args(work, COMMANDS.holdHistory.text, { "<ticket-file>": ticketFile("T-6") })).out).toContain("+- push_main: true");
    expect(heldTickets(world, work)).toEqual([ticketFile("T-7")]);
  });
});

describe("a landing note of another ticket on a ticket's branch (51-17; R-51-40)", () => {
  /** The landing lines that the notes of the tip T add over B, the commit it shares with the integration branch. */
  const landings = (world: World, cwd: string, T: string): string[] => {
    const B = world.run(cwd, "landingBase", { T }).out;
    const answer = world.read(cwd, ...argsOf(COMMANDS.notesOfTip.text, { B, T }));
    expect(answer.status, answer.out).toBe(0);
    return answer.out.split(/\r?\n/).filter((l) => l.startsWith("+Landing: "));
  };
  const note = (id: string, S: string): Readonly<Record<string, string>> => ({ [`.grugops/context/${id}/notes/landing.md`]: `---\nkind: observation\n---\nLanding: ${id} ${S}\n` });

  it("R-51-40: the check prints the line of another ticket that travels with T-1, and for a branch with its own note only that note's line", () => {
    const world = new World();
    const { work } = withDevelop(world);
    const S = "a".repeat(40);
    // An earlier landing on `develop` is not part of what this branch brings.
    world.commit(work, note("T-3", S), "landing records of T-3");
    startTicket(world, work, "T-1", false);
    const own = world.commit(work, note("T-1", S), "landing records of T-1");
    expect(landings(world, work, own)).toEqual([`+Landing: T-1 ${S}`]);

    const both = world.commit(work, note("T-9", S), "every note that lay in the folder");
    expect(landings(world, work, both)).toEqual([`+Landing: T-1 ${S}`, `+Landing: T-9 ${S}`]);
    // Without the check, the search of the release finds a landing of T-9, whose work is in no commit.
    land(world, work, "T-1", "--squash");
    expect(world.run(work, "newestLanding", { "<ID>": "T-9" }).out).toBe(world.at(work, DEVELOP));
    expect(world.has(work, `${DEVELOP}:T-9.txt`)).toBe(false);
  });
});

// Plan 51-17, task 2 (2026-12-27): a push that goes to two places, and a remote integration branch that was deleted or
// rewritten. A named human ruled that these items are fixed (51-14-RULINGS.md, R-51-23, R-51-19 and R-51-29). The commands
// that move a branch or drop a copy are the ones the text gives to a named human.
describe("the address of a push, and a remote integration branch that is gone or was rewritten (51-17; R-51-23, R-51-19, R-51-29)", () => {
  const lines = (answer: Answer): string[] => answer.out.split(/\r?\n/).filter((l) => l !== "");
  /** What `git log --oneline` says after the commit ids. */
  const subjects = (answer: Answer): string[] => lines(answer).map((l) => l.replace(/^[0-9a-f]+ /, ""));

  it("R-51-23: with two push addresses the command prints two lines and one push reaches both, and with one address it prints one", () => {
    const world = new World();
    const { work } = withDevelop(world);
    expect(lines(world.run(work, "pushAddress"))).toEqual([world.host]);
    const second = join(world.base, "second.git");
    world.git(world.base, "init", "-q", "--bare", "-b", "main", "second.git");
    for (const url of [world.host, second]) world.git(work, "remote", "set-url", "--add", "--push", "origin", url);
    expect(lines(world.run(work, "pushAddress"))).toEqual([world.host, second]);
    expect(world.git(work, "remote", "get-url", "--push", "origin"), "the old command shows the first one only").toBe(world.host);
    const tip = world.commit(work, { "t-2.txt": "ticket 2\n" }, "land T-2");
    expect(world.run(work, "pushTarget").status).toBe(0);
    for (const place of [world.host, second]) expect(world.at(place, DEVELOP)).toBe(tip);

    world.git(work, "remote", "set-url", "--delete", "--push", "origin", second);
    expect(lines(world.run(work, "pushAddress"))).toEqual([world.host]);
  });

  /** T-2 was merged on the host, this clone fetched it, and then somebody deleted the branch on the host. */
  const deleted = (): { readonly world: World; readonly work: string; readonly lost: string } => {
    const world = new World();
    const { work } = withDevelop(world);
    const other = world.clone("other", "-b", "develop");
    const lost = world.commit(other, { "t-2.txt": "ticket 2\n" }, "merge T-2 on the host");
    expect(world.run(other, "pushTarget").status).toBe(0);
    expect(world.run(work, "fetchTarget").status).toBe(0);
    world.git(world.host, "update-ref", "-d", DEVELOP);
    return { world, work, lost };
  };

  it("R-51-19: the question exits 2, the old copy is there and holds a ticket that the local branch lacks, and the list names it", () => {
    const { world, work, lost } = deleted();
    expect(world.run(work, "askTarget").status).toBe(2);
    expect(world.run(work, "oldCopy").status).toBe(0);
    expect(world.run(work, "targetInStep").status).toBe(1);
    expect(subjects(world.run(work, "lostWork"))).toEqual(["merge T-2 on the host"]);
    // What happened before: the push makes a new branch without that ticket.
    expect(world.run(work, "pushTarget").status).toBe(0);
    expect(world.ask(world.host, "merge-base", "--is-ancestor", lost, DEVELOP).status).not.toBe(0);

    const fresh = world.clone("fresh", "--single-branch", "-b", "main");
    expect(world.run(fresh, "oldCopy").status, "a clone that never held a copy passes").toBe(1);
  });

  it("R-51-19: the work stays: after the human's merge the check exits 0 and the next push brings the ticket back; without a local branch one command is enough", () => {
    const { world, work, lost } = deleted();
    world.commit(work, { "t-3.txt": "ticket 3\n" }, "land T-3");
    expect(world.run(work, "humanSwitch").status).toBe(0);
    expect(world.run(work, "humanMergeTarget").status).toBe(0);
    expect(world.run(work, "targetInStep").status).toBe(0);
    expect(world.run(work, "firstPush").status).toBe(0);
    expect(world.ask(world.host, "merge-base", "--is-ancestor", lost, DEVELOP).status).toBe(0);
    expect(world.show(world.host, DEVELOP, "t-3.txt")).toBe("ticket 3");

    const again = deleted();
    again.world.git(again.work, "switch", "-q", "--detach");
    again.world.git(again.work, "branch", "-D", "develop");
    expect(again.world.run(again.work, "cutFromRemote").status).toBe(0);
    expect(again.world.run(again.work, "targetInStep").status).toBe(0);
    expect(again.world.at(again.work, DEVELOP)).toBe(again.lost);
  });

  it("R-51-19: the work goes: after the human's two commands the check passes, a new ticket lands and is pushed, and the dropped commits stand under another name", () => {
    const { world, work, lost } = deleted();
    expect(world.run(work, "humanKeepDropped").status).toBe(0);
    expect(world.run(work, "humanDropCopy").status).toBe(0);
    expect(world.run(work, "oldCopy").status).toBe(1);
    const next = world.commit(work, { "t-3.txt": "ticket 3\n" }, "land T-3");
    expect(world.run(work, "firstPush").status).toBe(0);
    expect(world.at(world.host, DEVELOP)).toBe(next);
    expect(world.ask(world.host, "merge-base", "--is-ancestor", lost, DEVELOP).status).not.toBe(0);
    expect(world.at(work, "refs/heads/develop-dropped")).toBe(lost);
  });

  it("R-51-19: a known limit: a fetch that prunes, a clone that did not fetch after the merge, and a local branch that lacks nothing each pass without a word", () => {
    const pruned = deleted();
    pruned.world.git(pruned.work, "-c", "fetch.prune=true", "fetch", "-q", "origin");
    expect(pruned.world.run(pruned.work, "oldCopy").status).toBe(1);

    const world = new World();
    const { work } = withDevelop(world);
    const other = world.clone("other", "-b", "develop");
    const unseen = world.commit(other, { "t-2.txt": "ticket 2\n" }, "merge T-2 on the host");
    expect(world.run(other, "pushTarget").status).toBe(0);
    world.git(world.host, "update-ref", "-d", DEVELOP);
    expect(world.run(work, "askTarget").status).toBe(2);
    expect(world.run(work, "oldCopy").status).toBe(0);
    expect(world.run(work, "targetInStep").status).toBe(0);
    expect(world.has(work, `${unseen}^{commit}`)).toBe(false);

    // The same clone: its branch holds all it knows, and the next push makes the deleted branch again.
    expect(world.run(work, "firstPush").status).toBe(0);
    expect(world.at(world.host, DEVELOP)).toBe(world.at(work, DEVELOP));
  });

  /** T-2 landed and was pushed from `cwd`, T-3 landed there and was not. Then somebody took T-2 off the host. */
  const rewritten = (...options: string[]): { readonly world: World; readonly work: string; readonly old: string; readonly pushed: string; readonly now: string } => {
    const world = new World();
    withDevelop(world);
    const work = world.clone("mine", ...options);
    expect(world.run(work, "fetchTarget").status).toBe(0);
    expect(world.run(work, "cutFromRemote").status).toBe(0);
    world.git(work, "switch", "-q", "develop");
    const pushed = world.commit(work, { "t-2.txt": "ticket 2\n" }, "land T-2");
    expect(world.run(work, "pushTarget").status).toBe(0);
    expect(world.run(work, "fetchTarget").status).toBe(0);
    const old = world.commit(work, { "t-3.txt": "ticket 3\n" }, "land T-3");
    const other = world.clone("other", "-b", "develop");
    world.git(other, "reset", "-q", "--hard", "HEAD~1");
    const now = world.commit(other, { "t-4.txt": "ticket 4\n" }, "T-4 in the new history");
    world.git(other, "push", "-q", "--force", "origin", `develop:${DEVELOP}`);
    return { world, work, old, pushed, now };
  };

  for (const [kind, options] of [["a full clone", []], ["a clone of a single branch", ["--single-branch", "-b", "main"]]] as const) {
    it(`R-51-29: ${kind}, the new history holds: git refuses the fetch, and after the human's four commands a landing goes through and no commit is gone`, () => {
      const { world, work, old, now } = rewritten(...options);
      const refused = world.run(work, "fetchTarget");
      expect(refused.status).not.toBe(0);
      expect(refused.out).toContain("non-fast-forward");

      for (const name of ["humanTakeRewrite", "humanDetach", "humanRename", "cutFromRemote"] as const) expect(world.run(work, name).status, name).toBe(0);
      expect(world.at(work, DEVELOP)).toBe(now);
      expect(world.at(work, "refs/heads/develop-before-rewrite")).toBe(old);
      expect(subjects(world.run(work, "onlyOld"))).toEqual(["land T-3", "land T-2"]);

      expect(world.run(work, "fetchTarget").status).toBe(0);
      expect(world.run(work, "targetInStep").status).toBe(0);
      world.git(work, "switch", "-q", "develop");
      const next = world.commit(work, { "t-5.txt": "ticket 5\n" }, "land T-5");
      expect(world.run(work, "pushTarget").status).toBe(0);
      expect(world.at(world.host, DEVELOP)).toBe(next);
    });
  }

  it("R-51-29: the old history holds: also after a plain fetch took the new one, the human's fetch brings the old one back and a landing goes through", () => {
    const { world, work, old, pushed } = rewritten();
    expect(lines(world.run(work, "rewriteSeen")).some((l) => l.endsWith("forced-update"))).toBe(false);
    world.git(work, "fetch", "-q", "origin");
    expect(lines(world.run(work, "rewriteSeen"))[0]).toMatch(/forced-update$/);
    expect(world.run(work, "targetInStep").status, "the two branches went apart").toBe(1);

    world.git(world.host, "update-ref", DEVELOP, pushed);
    expect(world.run(work, "fetchTarget").status, "this fetch alone is refused again").not.toBe(0);
    expect(world.run(work, "humanTakeRewrite").status).toBe(0);
    expect(world.run(work, "fetchTarget").status).toBe(0);
    expect(world.run(work, "targetInStep").status).toBe(0);
    expect(world.run(work, "pushTarget").status).toBe(0);
    expect(world.at(world.host, DEVELOP)).toBe(old);
  });
});

describe("the start of a ticket branch (51-06; D-23, T-51-28, T-51-29, T-51-76)", () => {
  const branch = "grugops/ticket-to-pr-T-9";
  const more = { "<branch>": branch };

  it("a branch cut from `origin/main` lacks the landed ticket; recreated from `develop` it holds it, still tracks `main`, and only the push with a full destination leaves `main` alone", () => {
    const world = new World();
    const { work, ticket } = withDevelop(world);
    const before = world.at(world.host, MAIN);
    world.git(work, "config", "push.default", "upstream");
    world.git(work, "switch", "-q", "-c", branch, "origin/main");
    expect(world.run(work, "startHoldsTarget").status).toBe(1);
    expect(world.run(work, "startList")).toEqual({ status: 0, out: "" });

    expect(world.run(work, "recreate", more).status).toBe(0);
    expect(world.run(work, "startHoldsTarget").status).toBe(0);
    expect(world.at(work, "HEAD")).toBe(ticket);
    expect(world.run(work, "tracked", { "<target>": branch })).toEqual({ status: 0, out: MAIN });

    const T = world.commit(work, { "t-9.txt": "ticket 9\n" }, "work on T-9");
    expect(world.run(work, "pushTicket", more).status).toBe(0);
    expect(world.at(world.host, `refs/heads/${branch}`)).toBe(T);
    expect(world.at(world.host, MAIN)).toBe(before);

    // The same push without a destination moves the base.
    expect(world.ask(work, "push", "origin", branch).status).toBe(0);
    expect(world.at(world.host, MAIN)).toBe(T);
  });

  it("the list names a base commit that `develop` lacks, which is not a commit of the ticket", () => {
    const world = new World();
    const { work } = withDevelop(world);
    const human = world.clone("human");
    world.commit(human, { "hotfix.txt": "fix\n" }, "hotfix on the base");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);
    world.git(work, "switch", "-q", "-c", branch, "origin/main");
    expect(world.run(work, "startHoldsTarget").status).toBe(1);
    expect(world.run(work, "startList").out).toMatch(/^[0-9a-f]+ hotfix on the base$/);
  });

  it("with the branch in a worktree, git recreates it inside that worktree and refuses it in the main checkout", () => {
    const world = new World();
    const { work, ticket } = withDevelop(world);
    const tree = join(world.base, "tree");
    world.git(work, "worktree", "add", "-q", "-b", branch, tree, "origin/main");
    expect(world.run(work, "recreate", more).status).not.toBe(0);
    expect(world.run(tree, "startHoldsTarget").status).toBe(1);
    expect(world.run(tree, "recreate", more).status).toBe(0);
    expect(world.at(tree, "HEAD")).toBe(ticket);
  });

  it("a landing branch that does not exist here gives an exit that is neither 0 nor 1", () => {
    const world = new World();
    const { status } = world.run(world.clone("work"), "startHoldsTarget");
    expect([0, 1]).not.toContain(status);
  });
});

// ── The landing branch without a setting, and in a clone that lacks it ───────────────────────

/** What the rule for `<target>` gave, and the commands of the table it ran for that, in order. */
interface Found {
  readonly name: string | null;
  readonly used: readonly CommandName[];
}

/** The sentence on a written name that breaks the rule for names (plan 51-31, 51-WR-13). Without it a written name counts as it is. */
const WRITTEN_BREAKS_RULE = "A written `delivery.target` always wins, but one that breaks the `target` rule in `factory.config.md` is a stop, and no command holds it.";

/**
 * The rule of Workflow 05 step 7, "Which branch `<target>` is", step by step (51 D-25, D-28). `written` is `delivery.target`, or null
 * when no copy holds it. `own` is the ticket's own working branch. A null name is the text's "no answer". The last sentence of the
 * text, on the integration-branch model, is in `makeDefault` below, which runs the lookup.
 */
function landingBranch(world: World, cwd: string, { written = null, own = null }: { readonly written?: string | null; readonly own?: string | null } = {}): Found {
  const used: CommandName[] = [];
  const ask = (name: CommandName, more: Readonly<Record<string, string>> = {}): Answer => {
    used.push(name);
    // Only the standard output is read, because git can write a warning beside it.
    return world.read(cwd, ...argsOf(COMMANDS[name].text, more));
  };
  /** A name that the rule for `target` in the config reference refuses, and two kinds of ticket branches, are no answer. */
  const answer = (name: string | null): Found => {
    return { name: name === null || name === own || name.startsWith("grugops/") || !isAllowedName(name) ? null : name, used };
  };
  if (written !== null) return { name: GATE.includes(WRITTEN_BREAKS_RULE) && !isAllowedName(written) ? null : written, used };

  const main = ask("localMain").status;
  if (main !== 1) return { name: main === 0 ? "main" : null, used };

  const remotes = world.git(cwd, "remote").split(/\r?\n/).filter((r) => r !== "");
  if (remotes.length === 0) {
    // The name is checked before the next command holds it (51-W-1).
    const names = new Set(["master", ask("initDefault").out].filter(isAllowedName));
    const here = [...names].filter((name) => ask("hasBranch", { "<name>": name }).status === 0);
    return answer(here.length === 1 ? (here[0] as string) : null);
  }
  const remote = remotes.includes("origin") ? "origin" : remotes.length === 1 ? (remotes[0] as string) : null;
  if (remote === null) return answer(null);
  const at = { "<remote>": remote };
  const told = ask("askRemote", at);
  if (told.status === 0) {
    // The remote answered, so nothing in this clone counts. Git also prints a longer name that ends the same way.
    const lines = told.out.split(/\r?\n/);
    if (lines.some((l) => /^[0-9a-f]{40,64}\trefs\/heads\/main$/.test(l))) return answer("main");
    return answer(lines.flatMap((l) => /^ref: refs\/heads\/(.+)\tHEAD$/.exec(l)?.[1] ?? [])[0] ?? null);
  }
  if (ask("copyOfMain", at).status === 0) return answer("main");
  const start = `refs/remotes/${remote}/`;
  const known = ask("remoteHead", at).out;
  return answer(known.startsWith(start) ? known.slice(start.length) : null);
}

/** The rule's answer, with the commands it ran read back from the text. */
function find(world: World, cwd: string, given: { readonly written?: string | null; readonly own?: string | null } = {}): Found {
  const found = landingBranch(world, cwd, given);
  asWritten(found.used);
  return found;
}

/** Whether the branch was made, and the commands of the table that ran for it, in order. */
interface Making {
  readonly made: boolean;
  readonly used: readonly CommandName[];
}

/** What the text says about the two answers that `makeDefault` reads and about the setting it is given. */
const MAKING = [
  "Otherwise any exit but `0` of either command is a stop that names `<target>`",
  "After both exits `0`, run `git branch <target> refs/remotes/<remote>/<target>`.",
  "A written `delivery.target` without that model is such a case.",
] as const;

/**
 * Workflow 05 step 7, "When `<target>` is not in this clone", case (1): a branch that the rule above or the setup found. A false
 * `made` is the text's stop. `written` is `delivery.target`, or null when no copy holds it. Case (2) is `makeUnderModel` below.
 */
function makeDefault(world: World, cwd: string, target: string, { written = null }: { readonly written?: string | null } = {}): Making {
  for (const sentence of MAKING) expect(GATE.includes(sentence), `Workflow 05 does not say "${sentence}"`).toBe(true);
  const used: CommandName[] = [];
  const run = (name: CommandName): number => {
    used.push(name);
    return world.run(cwd, name, { "<target>": target }).status;
  };
  expect(run("hasTarget"), "the branch is missing here").toBe(1);
  used.push("lookup");
  const found = lookup(world, cwd);
  const noModel = (found.status === 0 || found.status === 1) && found.count.length === 0;
  if (!noModel || written !== null) return { made: false, used };

  if (run("askTarget") !== 0 || run("fetchTarget") !== 0) return { made: false, used };
  run("makeTarget");
  if (run("setUpstream") !== 0) {
    expect(run("fetchToo")).toBe(0);
    expect(run("setUpstream")).toBe(0);
  }
  return { made: run("hasTarget") === 0, used };
}

/** A clone of a `master` repository, made with `-b feature`: git makes no local `master` there. */
function cloneOfFeature(world: World): string {
  world.git(join(world.base, "seed"), "push", "-q", "origin", "master:refs/heads/feature");
  return world.clone("fresh", "-b", "feature");
}

/** Workflow 04's read of the remote that gets a ticket's pull request. */
const TRACKED_REMOTE = "git for-each-ref --format='%(upstream:remotename)' refs/heads/<target>";

/** Every ref name of the repository `dir`, with what its `HEAD` names. */
const refNames = (world: World, dir: string): string => `${world.git(dir, "for-each-ref", "--format=%(refname) %(symref)")}\n${world.ask(dir, "symbolic-ref", "HEAD").out}`;

describe("the landing branch of a repository without a setting (51-22; 51-CR-01, 51 D-25, T-51-111 to T-51-114, T-51-136)", () => {
  const branch = "grugops/ticket-to-pr-T-1";
  const MASTER = { "<target>": "master" };
  const TICKET_1 = { ...MASTER, "<branch>": branch };
  const onMaster = (): World => new World(undefined, "master");
  /** A repository without a remote, with one commit on each of `branches`. */
  const solo = (world: World, name: string, ...branches: readonly string[]): string => {
    fixtureGit(world.base, ["init", "-q", "-b", branches[0] ?? "master", name], world.env);
    const dir = join(world.base, name);
    if (branches.length > 0) world.commit(dir, { "readme.txt": "start\n" }, "first commit");
    for (const other of branches.slice(1)) world.git(dir, "branch", other);
    return dir;
  };

  it("51-CR-01: in a repository whose one branch is `master` the start check for `main` cannot answer; the rule gives `master`, and a ticket starts, is pushed and lands there", () => {
    const world = onMaster();
    const work = world.clone("work");
    // The stop of before plan 51-22: exit 128 with git 2.53.0.
    expect([0, 1]).not.toContain(world.run(work, "startHoldsTarget", { "<target>": "main" }).status);

    expect(find(world, work, { own: branch }).name).toBe("master");
    asWritten(["hasTarget", "startTicketBranch"]);
    expect(world.run(work, "hasTarget", MASTER).status).toBe(0);
    expect(world.run(work, "startTicketBranch", TICKET_1).status).toBe(0);
    expect(world.run(work, "startHoldsTarget", MASTER).status).toBe(0);
    const T = world.commit(work, { "t-1.txt": "ticket 1\n" }, "work on T-1");
    expect(TICKET).toContain(`\`${TRACKED_REMOTE}\``);
    expect(world.ask(work, ...argsOf(TRACKED_REMOTE, MASTER))).toEqual({ status: 0, out: "origin" });
    const before = world.at(world.host, "refs/heads/master");
    expect(world.run(work, "pushTicket", TICKET_1).status).toBe(0);
    expect(world.at(world.host, `refs/heads/${branch}`)).toBe(T);
    expect(world.at(world.host, "refs/heads/master")).toBe(before);

    // The person merges the ticket on the host.
    const human = world.clone("human");
    world.git(human, "merge", "-q", "--no-ff", "-m", "merge T-1", `origin/${branch}`);
    world.git(human, "push", "-q", "origin", "master:refs/heads/master");
    expect(world.ask(world.host, "merge-base", "--is-ancestor", T, "refs/heads/master").status).toBe(0);
    for (const dir of [world.host, work, human]) expect(refNames(world, dir)).not.toContain("main");
  });

  // Until plan 51-27 (2026-12-29) this case gave the host's default branch in a clone without a local `main`. 51 D-28 answers the other way.
  it("51-W-2: the host's default is `production` and it has a `main` too: a new clone, which has `production` only, and a clone with a local `main` both give `main`, the second one with one command; a written target needs none", () => {
    const world = new World(undefined, "production");
    world.git(join(world.base, "seed"), "push", "-q", "origin", "production:refs/heads/main");
    const work = world.clone("work");
    expect(world.has(work, "refs/heads/production")).toBe(true);
    expect(world.has(work, MAIN)).toBe(false);
    expect(find(world, work)).toEqual({ name: "main", used: ["localMain", "askRemote"] });
    world.git(work, "branch", "main", "refs/remotes/origin/main");
    expect(find(world, work)).toEqual({ name: "main", used: ["localMain"] });
    expect(find(world, work, { written: "release" })).toEqual({ name: "release", used: [] });
  });

  it("51-CR-01: without `refs/remotes/origin/HEAD`, or with one that holds a commit id, the remote names the default branch", () => {
    const world = onMaster();
    const work = world.clone("work");
    // Plan 51-27 (2026-12-29, 51-WR-07): the remote is asked in each state, also when this clone has an answer of its own.
    const asked = { name: "master", used: ["localMain", "askRemote"] };
    expect(find(world, work)).toEqual(asked);

    world.git(work, "remote", "set-head", "origin", "--delete");
    expect(find(world, work)).toEqual(asked);
    world.git(work, "update-ref", "--no-deref", "refs/remotes/origin/HEAD", world.at(work, "HEAD"));
    expect(find(world, work)).toEqual(asked);

    // The repository that made the first push and never fetched.
    expect(find(world, join(world.base, "seed")).name).toBe("master");
  });

  it("51-CR-01: the branch that is checked out changes nothing: on a ticket branch and with a detached `HEAD` the answer stays `master`", () => {
    const world = onMaster();
    const work = world.clone("work");
    world.git(work, "switch", "-q", "-c", branch);
    expect(find(world, work, { own: branch }).name).toBe("master");
    world.git(work, "switch", "-q", "--detach");
    expect(find(world, work).name).toBe("master");
  });

  it("51-CR-01: a ticket branch that the host took as its default, or that a cloned folder stands on, is no answer", () => {
    const first = "grugops/bootstrap-greenfield-1";
    const bootstrapped = new World(undefined, first);
    expect(find(bootstrapped, bootstrapped.clone("work")).name).toBeNull();

    const world = onMaster();
    const work = world.clone("work");
    world.git(work, "switch", "-q", "-c", branch);
    fixtureGit(world.base, ["clone", "-q", work, "copy"], world.env);
    expect(find(world, join(world.base, "copy")).name).toBeNull();

    // A working branch with another kind of name is refused for its own ticket.
    const named = new World(undefined, "fix-login");
    expect(find(named, named.clone("work"), { own: "fix-login" }).name).toBeNull();
  });

  it("51-CR-01: a remote that does not answer, a host whose `HEAD` names no branch of it, and two remotes without an `origin` give no answer", () => {
    const world = onMaster();
    const silent = world.clone("silent");
    world.git(silent, "remote", "set-head", "origin", "--delete");
    world.git(silent, "remote", "set-url", "origin", join(world.base, "gone.git"));
    expect(find(world, silent)).toEqual({ name: null, used: ["localMain", "askRemote", "copyOfMain", "remoteHead"] });

    const two = world.clone("two");
    world.git(two, "remote", "rename", "origin", "a");
    // One remote with another name counts; with a second one, no rule picks between them.
    expect(find(world, two).name).toBe("master");
    world.git(two, "remote", "add", "b", world.host);
    expect(find(world, two)).toEqual({ name: null, used: ["localMain"] });

    // The remote answers with neither line, so an old clone does not go back to its own copies.
    const old = world.clone("old");
    world.git(world.host, "symbolic-ref", "HEAD", "refs/heads/gone");
    for (const dir of [old, world.clone("lost")]) expect(find(world, dir)).toEqual({ name: null, used: ["localMain", "askRemote"] });
    fixtureGit(world.base, ["init", "-q", "--bare", "-b", "master", "empty.git"], world.env);
    fixtureGit(world.base, ["clone", "-q", join(world.base, "empty.git"), "first"], world.env);
    expect(find(world, join(world.base, "first"))).toEqual({ name: null, used: ["localMain", "askRemote"] });
  });

  it("51-CR-01: without a remote, `master` or the branch of `init.defaultBranch` counts when it is the one of the two that is there", () => {
    const world = onMaster();
    const setting = ["config", "init.defaultBranch", "trunk"] as const;
    expect(find(world, solo(world, "a", "master"))).toEqual({ name: "master", used: ["localMain", "initDefault", "hasBranch"] });
    const trunk = solo(world, "b", "trunk");
    expect(find(world, trunk).name).toBeNull();
    world.git(trunk, ...setting);
    expect(find(world, trunk).name).toBe("trunk");
    const both = solo(world, "c", "master", "trunk");
    world.git(both, ...setting);
    expect(find(world, both).name).toBeNull();
    const neither = solo(world, "d", "work");
    world.git(neither, ...setting);
    expect(find(world, neither).name).toBeNull();
    // A repository without a commit has no branch yet.
    expect(find(world, solo(world, "e")).name).toBeNull();
  });

  it("51-CR-01: a new clone without the default branch: git refuses to start the ticket and makes nothing; after `git branch` from the remote copy the ticket starts, and nothing was checked out", () => {
    const world = onMaster();
    const fresh = cloneOfFeature(world);
    expect(find(world, fresh).name).toBe("master");
    asWritten(["startTicketBranch", "hasTarget", "makeTarget", "setUpstream"]);
    expect(world.run(fresh, "startTicketBranch", TICKET_1).status).not.toBe(0);
    expect(world.has(fresh, `refs/heads/${branch}`)).toBe(false);
    expect(world.has(fresh, "refs/heads/master")).toBe(false);

    expect(makeDefault(world, fresh, "master").made).toBe(true);
    expect(world.git(fresh, "symbolic-ref", "HEAD")).toBe("refs/heads/feature");
    expect(world.at(fresh, "refs/heads/master")).toBe(world.at(world.host, "refs/heads/master"));
    expect(world.run(fresh, "startTicketBranch", TICKET_1).status).toBe(0);
    expect(world.run(fresh, "startHoldsTarget", MASTER).status).toBe(0);
  });

  it("51-CR-01: with `branch.autoSetupMerge` set to `false` the new branch tracks nothing until the command after it, and then Workflow 04 finds the remote for the pull request", () => {
    const world = onMaster();
    const fresh = cloneOfFeature(world);
    asWritten(["makeTarget", "setUpstream"]);
    world.git(fresh, "config", "branch.autoSetupMerge", "false");
    expect(world.run(fresh, "makeTarget", MASTER).status).toBe(0);
    expect(world.ask(fresh, ...argsOf(TRACKED_REMOTE, MASTER))).toEqual({ status: 0, out: "" });
    expect(world.run(fresh, "setUpstream", MASTER).status).toBe(0);
    expect(world.ask(fresh, ...argsOf(TRACKED_REMOTE, MASTER))).toEqual({ status: 0, out: "origin" });
    expect(world.run(fresh, "tracked", MASTER)).toEqual({ status: 0, out: "refs/heads/master" });
  });

  // Plan 51-24 (2026-12-28). That a human makes the first commit, and not the agent, is a planner's reading (PA-20). It is open.
  it("51-CR-01: in a repository with no commit yet the unborn `HEAD` names the branch, an agent's first commit never makes it, and after the human's empty commit the first ticket starts", () => {
    asWritten(["anyCommit", "firstBranch", "humanGoToFirst", "humanFirstCommit", "confirmedIsThere"]);
    const world = onMaster();
    world.git(world.base, "config", "--global", "init.defaultBranch", "master");
    const TRUNK = { "<target>": "trunk", "<name>": "trunk", "<branch>": branch };
    const guard = "grugops/bootstrap-greenfield-1";
    /** A repository made with `git init -b trunk`, in which the setup wrote its files and committed nothing. */
    const fresh = (name: string): string => {
      fixtureGit(world.base, ["init", "-q", "-b", "trunk", name], world.env);
      const dir = join(world.base, name);
      mkdirSync(join(dir, "memory-bank"));
      writeFileSync(join(dir, "AGENTS.md"), "rules\n");
      writeFileSync(join(dir, "memory-bank", "plan.md"), "plan\n");
      expect(world.run(dir, "anyCommit")).toEqual({ status: 0, out: "" });
      expect(world.run(dir, "firstBranch")).toEqual({ status: 0, out: "trunk" });
      // What git would name a new repository on this machine is another name, so it is no suggestion here.
      expect(world.run(dir, "initDefault")).toEqual({ status: 0, out: "master" });
      expect(find(world, dir).name).toBeNull();
      expect(world.run(dir, "confirmedIsThere", TRUNK).status).toBe(1);
      return dir;
    };

    // The branch guard of the commit convention and a commit, without the human's two commands before them.
    const alone = fresh("alone");
    world.git(alone, "switch", "-q", "-c", guard);
    world.commit(alone, { "AGENTS.md": "rules\n" }, "chore: set the factory up");
    expect(world.run(alone, "confirmedIsThere", TRUNK).status).toBe(1);
    expect(world.git(alone, "for-each-ref", "--format=%(refname)")).toBe(`refs/heads/${guard}`);

    // With them, also when the human picks another name than the one that was suggested.
    for (const [dir, picked] of [[fresh("asked"), "trunk"], [fresh("renamed"), "stable"]] as const) {
      const names = { ...TRUNK, "<target>": picked, "<name>": picked };
      for (const name of ["humanGoToFirst", "humanFirstCommit"] as const) {
        const answer = world.run(dir, name, names);
        expect(answer.status, answer.out).toBe(0);
      }
      expect(world.run(dir, "confirmedIsThere", names).status).toBe(0);
      const first = world.at(dir, `refs/heads/${picked}`);
      expect(world.git(dir, "ls-tree", "-r", "--name-only", first)).toBe("");
      expect(world.git(dir, "status", "--porcelain", "-uall").split(/\r?\n/)).toEqual(["?? AGENTS.md", "?? memory-bank/plan.md"]);

      // The setup goes on as before: its commit goes to a working branch, and the confirmed branch stays where the human put it.
      world.git(dir, "switch", "-q", "-c", guard);
      world.commit(dir, { "AGENTS.md": "rules\n", "memory-bank/plan.md": "plan\n" }, "chore: set the factory up");
      expect(world.at(dir, `refs/heads/${picked}`)).toBe(first);
      expect(world.run(dir, "hasTarget", names).status).toBe(0);
      expect(world.run(dir, "startTicketBranch", names).status).toBe(0);
      expect(world.run(dir, "startHoldsTarget", names).status).toBe(0);
    }
  });
});

// Plan 51-28 (2026-12-29; WR-08 of 51-REVIEW.md). That a human makes the first commit, and not the agent, is a planner's reading
// (PA-20), and so is the stop at a written `target` that this clone lacks (PA-19). Both are open.
describe("a new repository whose human gave no answer at setup (51-28; 51-WR-08, BRANCH-08, T-51-150, T-51-151)", () => {
  const branch = "grugops/ticket-to-pr-T-1";
  const guard = "grugops/bootstrap-greenfield-1";
  const names = (name: string): Record<string, string> => ({ "<target>": name, "<name>": name, "<branch>": branch, "<working-branch>": guard });
  /** The setup's commit goes onto a working branch, as the commit convention says. */
  const bootstrap = (world: World, dir: string): string => {
    world.git(dir, "switch", "-q", "-c", guard);
    return world.commit(dir, { "AGENTS.md": "rules\n" }, "chore: set the factory up");
  };
  /** A new repository whose first branch was to be `first`. Nobody was asked, so the setup's commit is the only one. */
  const notAsked = (world: World, first: string): string => {
    fixtureGit(world.base, ["init", "-q", "-b", first, "work"], world.env);
    const dir = join(world.base, "work");
    bootstrap(world, dir);
    expect(world.git(dir, "for-each-ref", "--format=%(refname)")).toBe(`refs/heads/${guard}`);
    return dir;
  };
  /** The first ticket starts from `name` and passes the start check. */
  const ticketStarts = (world: World, dir: string, name: string): void => {
    asWritten(["startTicketBranch", "startHoldsTarget"]);
    expect(world.run(dir, "hasTarget", names(name)).status).toBe(0);
    expect(world.run(dir, "startTicketBranch", names(name)).status).toBe(0);
    expect(world.run(dir, "startHoldsTarget", names(name)).status).toBe(0);
  };
  /** The human's command of Workflow 05. It checks nothing out, and the new branch holds the commit of the working branch. */
  const wayOut = (world: World, dir: string, name: string): void => {
    asWritten(["humanMakeFromWork"]);
    const made = world.run(dir, "humanMakeFromWork", names(name));
    expect(made.status, made.out).toBe(0);
    expect(world.git(dir, "symbolic-ref", "HEAD")).toBe(`refs/heads/${guard}`);
    expect(world.at(dir, `refs/heads/${name}`)).toBe(world.at(dir, `refs/heads/${guard}`));
  };

  it("51-WR-08: with the setup's commit on a working branch alone the rule has no answer, a written `target` does not help, and after the human's one command the rule gives `main` and the first ticket starts", () => {
    const world = new World();
    const dir = notAsked(world, "master");
    expect(find(world, dir).name).toBeNull();
    // The way out as the text named it before: the setting alone. No branch of that name is here, and no remote has one.
    expect(find(world, dir, { written: "main" }).name).toBe("main");
    expect(world.run(dir, "hasTarget", names("main")).status).toBe(1);
    expect(makeDefault(world, dir, "main", { written: "main" }).made).toBe(false);
    expect(world.run(dir, "startTicketBranch", names("main")).status).not.toBe(0);
    expect(world.has(dir, `refs/heads/${branch}`)).toBe(false);

    wayOut(world, dir, "main");
    expect(find(world, dir)).toEqual({ name: "main", used: ["localMain"] });
    ticketStarts(world, dir, "main");
  });

  it("51-WR-08: the same way out with the name `stable` gives no answer without a setting, and with `stable` written the first ticket starts", () => {
    const world = new World();
    const dir = notAsked(world, "master");
    wayOut(world, dir, "stable");
    expect(find(world, dir).name).toBeNull();
    const { name } = find(world, dir, { written: "stable" });
    expect(name).toBe("stable");
    ticketStarts(world, dir, "stable");
  });

  it("51-WR-08: without an answer the two commands of the setup with the name it suggests make a branch that the rule finds without a setting, whatever the first branch was to be, and in a clone of an empty host", () => {
    asWritten(["anyCommit", "humanGoToFirst", "humanFirstCommit"]);
    const suggested = /Without an answer you write no setting, so suggest `([^`]+)` there\./.exec(SETUP)?.[1] ?? "no name";
    expect(suggested, "the name that Workflow 00 suggests without an answer").toBe("main");
    const world = new World();
    const made = ["master", "trunk", "main"].map((first) => {
      fixtureGit(world.base, ["init", "-q", "-b", first, `new-${first}`], world.env);
      return join(world.base, `new-${first}`);
    });
    fixtureGit(world.base, ["init", "-q", "--bare", "-b", "master", "empty.git"], world.env);
    fixtureGit(world.base, ["clone", "-q", join(world.base, "empty.git"), "of-empty"], world.env);
    for (const dir of [...made, join(world.base, "of-empty")]) {
      expect(world.run(dir, "anyCommit"), dir).toEqual({ status: 0, out: "" });
      expect(find(world, dir).name, dir).toBeNull();
      for (const name of ["humanGoToFirst", "humanFirstCommit"] as const) {
        const answer = world.run(dir, name, names(suggested));
        expect(answer.status, answer.out).toBe(0);
      }
      const first = world.at(dir, `refs/heads/${suggested}`);
      bootstrap(world, dir);
      expect(world.at(dir, `refs/heads/${suggested}`), dir).toBe(first);
      expect(find(world, dir), dir).toEqual({ name: suggested, used: ["localMain"] });
      ticketStarts(world, dir, suggested);
    }
  });
});

// Plan 51-27 (2026-12-29; G-51-03 of 51-VERIFICATION.md, WR-07 of 51-REVIEW.md, W-2 of 51-SECURITY.md, 51 D-25 and D-28). That a
// branch is made only after a fetch in the same run, and is a stop when the remote does not answer, is a planner's reading (PA-21). It
// is open. What a plain `git fetch` leaves in `refs/remotes/origin/HEAD` was seen with git 2.53.0.
describe("a clone whose host changed after the clone was made, and a host with a `main` beside its default (51-27; 51-WR-07, 51-W-2, G-51-03, 51 D-28, T-51-138 to T-51-143, T-51-156)", () => {
  const branch = "grugops/ticket-to-pr-T-1";
  const MASTER = "refs/heads/master";
  const PRODUCTION = "refs/heads/production";
  const ASKED = ["localMain", "askRemote"] as const;
  /** What a making runs up to its two answers from the remote, and the rest of it. */
  const UP_TO_FETCH = ["hasTarget", "lookup", "askTarget", "fetchTarget"] as const;
  const ALL = [...UP_TO_FETCH, "makeTarget", "setUpstream", "hasTarget"] as const;
  const names = (target: string): Record<string, string> => ({ "<target>": target, "<branch>": branch });

  /** The host's default branch `master` gets the name `main`, as on a git host: no `master` stays there. */
  const rename = (world: World): void => {
    world.git(world.host, "update-ref", MAIN, world.at(world.host, MASTER));
    world.git(world.host, "symbolic-ref", "HEAD", MAIN);
    world.git(world.host, "update-ref", "-d", MASTER);
  };
  /** The host takes a new branch `develop`, with a commit that `master` lacks, as its default. `master` stays. */
  const moveDefault = (world: World): void => {
    const seed = join(world.base, "seed");
    world.git(seed, "switch", "-q", "-c", "develop");
    world.commit(seed, { "next.txt": "next\n" }, "work on develop");
    world.git(seed, "push", "-q", "origin", "develop:refs/heads/develop");
    world.git(world.host, "symbolic-ref", "HEAD", DEVELOP);
  };
  /** A host with the default `production` and a `main` that is one commit behind it. */
  const withProduction = (): World => {
    const world = new World();
    const seed = join(world.base, "seed");
    world.git(seed, "switch", "-q", "-c", "production");
    world.commit(seed, { "live.txt": "live\n" }, "work on production");
    world.git(seed, "push", "-q", "origin", "production:refs/heads/production");
    world.git(world.host, "symbolic-ref", "HEAD", PRODUCTION);
    return world;
  };
  const silence = (world: World, cwd: string): string => world.git(cwd, "remote", "set-url", "origin", join(world.base, "gone.git"));
  /** The ticket's branch starts from `target` and passes the start check; the answer is the commit it starts at. */
  const start = (world: World, cwd: string, target: string): string => {
    asWritten(["startTicketBranch", "startHoldsTarget"]);
    expect(world.run(cwd, "startTicketBranch", names(target)).status).toBe(0);
    expect(world.run(cwd, "startHoldsTarget", names(target)).status).toBe(0);
    return world.at(cwd, `refs/heads/${branch}`);
  };

  it("51-WR-07: the host renames `master` to `main` after the clone was made: after a fetch `origin/HEAD` still names `master`, the rule gives `main`, and a ticket starts, is pushed and lands there", () => {
    const world = new World(undefined, "master");
    const old = world.clone("old");
    rename(world);
    world.git(old, "fetch", "-q", "origin");
    expect(world.git(old, "symbolic-ref", "refs/remotes/origin/HEAD")).toBe("refs/remotes/origin/master");

    expect(find(world, old, { own: branch })).toEqual({ name: "main", used: ASKED });
    expect(makeDefault(world, old, "main")).toEqual({ made: true, used: ALL });
    asWritten(ALL);
    expect(start(world, old, "main")).toBe(world.at(world.host, MAIN));
    const T = world.commit(old, { "t-1.txt": "ticket 1\n" }, "work on T-1");
    expect(world.run(old, "pushTicket", names("main")).status).toBe(0);

    const human = world.clone("human");
    world.git(human, "merge", "-q", "--no-ff", "-m", "merge T-1", `origin/${branch}`);
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.ask(world.host, "merge-base", "--is-ancestor", T, MAIN).status).toBe(0);
    expect(world.has(world.host, MASTER)).toBe(false);
  });

  it("51-WR-07: the host's default moves from `master` to `develop` and both stay: the old clone and a new one both give `develop`, and a ticket of the old clone starts at the host's `develop`", () => {
    const world = new World(undefined, "master");
    const old = world.clone("old");
    moveDefault(world);
    world.git(old, "fetch", "-q", "origin");
    expect(world.git(old, "symbolic-ref", "refs/remotes/origin/HEAD")).toBe("refs/remotes/origin/master");
    for (const dir of [old, world.clone("fresh")]) expect(find(world, dir)).toEqual({ name: "develop", used: ASKED });

    expect(makeDefault(world, old, "develop")).toEqual({ made: true, used: ALL });
    const at = start(world, old, "develop");
    expect(at).toBe(world.at(world.host, DEVELOP));
    expect(at).not.toBe(world.at(world.host, MASTER));
  });

  it("51-WR-07: both changes in a clone that fetched nothing: the answers are the same, and the fetch of the making brings the branch", () => {
    for (const [change, target] of [[rename, "main"], [moveDefault, "develop"]] as const) {
      const world = new World(undefined, "master");
      const old = world.clone("old");
      change(world);
      expect(world.has(old, `refs/remotes/origin/${target}`)).toBe(false);
      expect(find(world, old)).toEqual({ name: target, used: ASKED });
      expect(makeDefault(world, old, target)).toEqual({ made: true, used: ALL });
      expect(start(world, old, target)).toBe(world.at(world.host, `refs/heads/${target}`));
    }
  });

  it("51-WR-07: a written `delivery.target` without the model, in a clone that lacks that branch while the host has it and a `main`: no branch is made, and neither the question nor the fetch runs (PA-19, open)", () => {
    const world = new World({ "readme.txt": "start\n", [CONFIG]: WITHOUT_MODEL });
    world.git(join(world.base, "seed"), "push", "-q", "origin", "main:refs/heads/develop");
    const fresh = world.clone("fresh");
    expect(find(world, fresh, { written: "develop" })).toEqual({ name: "develop", used: [] });
    expect(makeDefault(world, fresh, "develop", { written: "develop" })).toEqual({ made: false, used: ["hasTarget", "lookup"] });
    expect(world.has(fresh, DEVELOP)).toBe(false);
  });

  it("51-WR-07: the host deleted its `main` and an old copy is here: the rule gives the default branch, and asked for `main` itself the question exits 2 and nothing is made", () => {
    const world = withProduction();
    const old = world.clone("old");
    world.git(world.host, "update-ref", "-d", MAIN);
    expect(world.has(old, "refs/remotes/origin/main")).toBe(true);
    expect(find(world, old)).toEqual({ name: "production", used: ASKED });

    expect(world.run(old, "askTarget", names("main")).status).toBe(2);
    expect(makeDefault(world, old, "main")).toEqual({ made: false, used: ["hasTarget", "lookup", "askTarget"] });
    expect(world.has(old, MAIN)).toBe(false);
  });

  it("51-WR-07: the remote does not answer: a clone of a `master` repository gives `master` from its own copies and a ticket starts; with an old copy of `main` alone no branch is made (PA-21, open)", () => {
    const world = new World(undefined, "master");
    const work = world.clone("work");
    silence(world, work);
    expect(find(world, work)).toEqual({ name: "master", used: [...ASKED, "copyOfMain", "remoteHead"] });
    expect(start(world, work, "master")).toBe(world.at(work, "refs/remotes/origin/master"));

    const other = withProduction();
    const lacks = other.clone("lacks");
    silence(other, lacks);
    expect(find(other, lacks)).toEqual({ name: "main", used: [...ASKED, "copyOfMain"] });
    // Exit 128 with git 2.53.0.
    expect([0, 2]).not.toContain(other.run(lacks, "askTarget", names("main")).status);
    expect(makeDefault(other, lacks, "main")).toEqual({ made: false, used: ["hasTarget", "lookup", "askTarget"] });
    expect(other.has(lacks, MAIN)).toBe(false);
  });

  it("51-WR-07: an old copy of `main` is here and the question exits 0 while the fetch does not: the host's `main` has another history, or the host has `x/refs/heads/main` only; no branch is made", () => {
    const rewritten = withProduction();
    const first = rewritten.clone("old");
    const seed = join(rewritten.base, "seed");
    rewritten.git(seed, "switch", "-q", "--orphan", "again");
    rewritten.commit(seed, { "again.txt": "again\n" }, "a new start");
    rewritten.git(seed, "push", "-q", "--force", "origin", "again:refs/heads/main");

    const longer = withProduction();
    const second = longer.clone("old");
    longer.git(longer.host, "update-ref", "refs/heads/x/refs/heads/main", longer.at(longer.host, MAIN));
    longer.git(longer.host, "update-ref", "-d", MAIN);

    for (const [world, old] of [[rewritten, first], [longer, second]] as const) {
      expect(world.has(old, "refs/remotes/origin/main")).toBe(true);
      expect(world.run(old, "askTarget", names("main")).status).toBe(0);
      expect(makeDefault(world, old, "main")).toEqual({ made: false, used: UP_TO_FETCH });
      expect(world.has(old, MAIN)).toBe(false);
    }
    // A plain fetch takes the new history, and then the same commands make the branch from it.
    rewritten.git(first, "fetch", "-q", "origin");
    expect(makeDefault(rewritten, first, "main").made).toBe(true);
    expect(rewritten.at(first, MAIN)).toBe(rewritten.at(rewritten.host, MAIN));
  });

  it("51-WR-07: a host with the branches `x/refs/heads/main` and `foo/HEAD` and the default `develop` gives `develop`", () => {
    const world = new World(undefined, "develop");
    const tip = world.at(world.host, DEVELOP);
    for (const name of ["x/refs/heads/main", "foo/HEAD"]) world.git(world.host, "update-ref", `refs/heads/${name}`, tip);
    const work = world.clone("work");
    // Git prints both names, so the text asks for the exact one.
    const printed = world.run(work, "askRemote").out;
    for (const name of ["x/refs/heads/main", "foo/HEAD"]) expect(printed).toContain(`\trefs/heads/${name}`);
    expect(find(world, work)).toEqual({ name: "develop", used: ASKED });
  });

  it("51-W-2: the model is in force on the base `trunk` without a `target`, and the host also has a `main`: no local `main` is made, and that is a stop (PA-18, open)", () => {
    expect(GATE.includes("While that model is in force, neither the remote's `main` nor the default branch fills in for a missing `target`: it is a missing check."), "Workflow 05 does not say it").toBe(true);
    const { target: _none, ...rest } = SETTING.delivery;
    const config = `${JSON.stringify({ delivery: { ...rest, pr_base: "trunk" } }, null, 2)}\n`;
    const world = new World({ "readme.txt": "start\n", [CONFIG]: config }, "trunk");
    world.git(join(world.base, "seed"), "push", "-q", "origin", "trunk:refs/heads/main");
    const work = world.clone("work");
    expect(lookup(world, work).count).toEqual(["origin/trunk"]);
    expect(makeDefault(world, work, "main")).toEqual({ made: false, used: ["hasTarget", "lookup"] });
    expect(world.has(work, MAIN)).toBe(false);
  });

  it("51-W-2: the setup on a host with the default `production` and a `main`: a clone that holds neither makes `production` by the same commands, and a ticket starts from it", () => {
    const world = withProduction();
    world.git(join(world.base, "seed"), "push", "-q", "origin", "main:refs/heads/feature");
    const fresh = world.clone("fresh", "-b", "feature");
    for (const ref of [MAIN, PRODUCTION]) expect(world.has(fresh, ref), ref).toBe(false);
    // Step 7 finds `main` there. The setup looks for the default branch itself, which the same question names.
    expect(find(world, fresh)).toEqual({ name: "main", used: ASKED });
    expect(world.run(fresh, "askRemote").out.split(/\r?\n/)).toContain("ref: refs/heads/production\tHEAD");
    expect(makeDefault(world, fresh, "production")).toEqual({ made: true, used: ALL });
    expect(world.has(fresh, MAIN)).toBe(false);
    expect(start(world, fresh, "production")).toBe(world.at(world.host, PRODUCTION));
  });
});

// Plan 51-27 (2026-12-29; W-1 of 51-SECURITY.md). Git admits `$`, `(` and `)` in a branch name. These cases run git without a shell, so
// no text of a name is run here. They show which commands would hold such a name.
describe("a branch name that holds shell text (51-27; 51-W-1, T-51-139)", () => {
  const ODD = "x$(id)";
  /** Every argument list that git gets from `world.read` and `world.ask` while `act` runs, which is each command of the rule. */
  const ranWhile = <T>(world: World, act: () => T): { readonly result: T; readonly ran: readonly string[] } => {
    const ran: string[] = [];
    const read = world.read.bind(world);
    const ask = world.ask.bind(world);
    world.read = (cwd, ...args) => {
      ran.push(args.join(" "));
      return read(cwd, ...args);
    };
    world.ask = (cwd, ...args) => {
      ran.push(args.join(" "));
      return ask(cwd, ...args);
    };
    try {
      return { result: act(), ran };
    } finally {
      world.read = read;
      world.ask = ask;
    }
  };

  it("51-W-1: git accepts a branch `x$(id)` and the host has it as its default: the rule gives no answer, and none of the commands it ran holds the name", () => {
    expect(
      GATE.includes("Check each `<name>` before a command holds it, because anyone who pushes a branch chooses its name. A name that breaks the `target` rule in `factory.config.md` is no answer, and no command holds it."),
      "Workflow 05 does not say that a name is checked first",
    ).toBe(true);
    const world = new World(undefined, ODD);
    expect(world.has(world.host, `refs/heads/${ODD}`)).toBe(true);
    const work = world.clone("work");
    expect(world.run(work, "askRemote").out).toContain(`ref: refs/heads/${ODD}\tHEAD`);
    const asked = ranWhile(world, () => find(world, work));
    expect(asked.result.name).toBeNull();

    // The same name from the copy in this clone, and from the machine's own setting in a repository without a remote.
    world.git(work, "remote", "set-url", "origin", join(world.base, "gone.git"));
    const copied = ranWhile(world, () => find(world, work));
    expect(copied.result).toEqual({ name: null, used: ["localMain", "askRemote", "copyOfMain", "remoteHead"] });
    fixtureGit(world.base, ["init", "-q", "-b", ODD, "solo"], world.env);
    const solo = join(world.base, "solo");
    world.commit(solo, { "readme.txt": "start\n" }, "first commit");
    world.git(solo, "config", "init.defaultBranch", ODD);
    const alone = ranWhile(world, () => find(world, solo));
    expect(alone.result.name).toBeNull();

    const all = [...asked.ran, ...copied.ran, ...alone.ran];
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter((command) => command.includes("$"))).toEqual([]);
  });

  it("51-W-1: a pushed branch `x$(id)` whose own copy names it as `pr_base`: the lookup prints its line and the line does not count, alone and beside a real base", () => {
    expect(
      GATE.includes("A line whose branch breaks the `target` rule does not count either, and no command holds that name."),
      "Workflow 05 does not say that such a line does not count",
    ).toBe(true);
    /** Somebody who may push makes the branch and its copy of the setting. */
    const attack = (world: World): void => {
      const other = world.clone("other");
      world.git(other, "switch", "-q", "-c", ODD);
      world.commit(other, { [CONFIG]: WITH_MODEL.replace('"pr_base": "main"', `"pr_base": "${ODD}"`) }, "name this branch as the base");
      world.git(other, "push", "-q", "origin", `HEAD:refs/heads/${ODD}`);
    };
    const printed = { from: `origin/${ODD}`, ref: `refs/remotes/origin/${ODD}`, names: ODD };

    const plain = new World();
    attack(plain);
    const found = lookup(plain, plain.clone("work"));
    expect(found.lines).toEqual([printed]);
    expect(found.count, "the model is not in force").toEqual([]);

    const { world, work } = withModel();
    attack(world);
    world.git(work, "fetch", "-q", "origin");
    const beside = lookup(world, work);
    expect(beside.lines).toContainEqual(printed);
    expect(beside.count).toEqual(["origin/main"]);
  });

  // Plan 51-31 (2026-12-30; WR-13 of 51-REVIEW.md): two more names come from a file that anyone may write who pushes that branch.
  const BASE_BREAKS_RULE = "So is a `pr_base` that breaks the `target` rule, and no command holds it.";

  /**
   * "The third copy, while the model is in force" of Workflow 05 step 7, up to the read of the base's own copy. The base is the branch
   * the lookup found, else the one that `develop`'s copy names. Without the sentence on the rule every name goes on.
   */
  const thirdCopy = (world: World, cwd: string): string => {
    const named = (JSON.parse(world.show(cwd, DEVELOP, CONFIG)) as { delivery: { pr_base: string } }).delivery.pr_base;
    const found = lookup(world, cwd).count[0]?.slice("origin/".length);
    if (found !== undefined && found !== named) return "a missing check: the copies differ";
    if (GATE.includes(BASE_BREAKS_RULE) && !isAllowedName(named)) return "a missing check: the name breaks the rule";
    if (world.run(cwd, "fetchBase", { "<pr_base>": named }).status !== 0) return "a missing check: the fetch";
    return world.run(cwd, "showBase", { "<pr_base>": named }).status === 0 ? `goes on with ${named}` : "a missing check: no copy";
  };
  /** A host whose `develop` names `base`, which somebody who may push there wrote, and a clone of `develop` alone or a whole one. */
  const withBaseName = (base: string, ...options: string[]): { readonly world: World; readonly work: string } => {
    const { world } = withModel();
    const other = world.clone("other", "-b", "develop");
    // The marker file keeps the commit from being empty when `base` is the real one.
    world.commit(other, { "marker.txt": "by somebody else\n", [CONFIG]: WITH_MODEL.replace('"pr_base": "main"', () => `"pr_base": "${base}"`) }, "name a base");
    world.git(other, "push", "-q", "origin", `HEAD:${DEVELOP}`);
    return { world, work: world.clone("alone", "-b", "develop", ...options) };
  };

  it("51-WR-13: a clone of `develop` alone, whose copy names `x$(id)` as `pr_base`: the name breaks the rule, the run stops, and no command that git got holds it", () => {
    const { world, work } = withBaseName(ODD, "--single-branch");
    const { result, ran } = ranWhile(world, () => thirdCopy(world, work));
    expect(lookup(world, work).lines.map(({ from, names }) => `${from}: ${names}`)).toEqual([`origin/develop: ${ODD}`]);
    expect(lookup(world, work).count).toEqual([]);
    expect(ran.length).toBeGreaterThan(0);
    expect(ran.filter((command) => command.includes("$")).join(" | "), "commands that hold the name").toBe("");
    expect(result).toBe("a missing check: the name breaks the rule");
  });

  it("51-WR-13: a written `target` with that name, here or in the base's copy at the setup, is a stop too, and no command holds it", () => {
    const world = new World();
    const work = world.clone("work");
    const { result, ran } = ranWhile(world, () => {
      const { name } = find(world, work, { written: ODD });
      if (name !== null) world.run(work, "hasTarget", { "<target>": name });
      return name;
    });
    expect(ran.filter((command) => command.includes("$")).join(" | "), "commands that hold the name").toBe("");
    expect(result).toBeNull();
    expect(find(world, work, { written: "develop" }).name).toBe("develop");
    expect(BATCHES.includes("So is a name that breaks the `target` rule in `factory.config.md`."), "Workflow 21 does not check the two names of the base's copy").toBe(true);
  });

  it("51-WR-13: a `pr_base` that meets the rule goes on to the fetch as before, and one that differs from the branch the lookup found is still a difference between the copies (BRANCH-06)", () => {
    expect(GATE.includes(BASE_BREAKS_RULE), "Workflow 05 does not check the name").toBe(true);
    const alone = withBaseName("main", "--single-branch");
    expect(alone.world.has(alone.work, "refs/remotes/origin/main")).toBe(false);
    expect(thirdCopy(alone.world, alone.work)).toBe("goes on with main");
    expect(alone.world.has(alone.work, "refs/remotes/origin/main")).toBe(true);

    const whole = withBaseName("trunk");
    expect(lookup(whole.world, whole.work).count).toEqual(["origin/main"]);
    expect(thirdCopy(whole.world, whole.work)).toBe("a missing check: the copies differ");
  });
});

// Plan 51-31 (2026-12-30; WR-09 of 51-REVIEW.md, 51 D-28). That the guard reads the default branch from the copy in the clone, and asks
// no remote for it, is a planner's reading (PA-24). It is open.
describe("the commit guard on the host's default branch (51-31; 51-WR-09, T-51-169, T-51-170)", () => {
  const OWN = "claude/x";
  /** The names the commit convention protects in a clone without a setting. The default branch counts only when the text names it. */
  const protectedSet = (world: World, cwd: string, own: string | null = null): readonly string[] => {
    const set = new Set(["main", "master"]);
    const { name: target } = find(world, cwd, { own });
    if (target !== null) set.add(target);
    if (CONVENTION.includes("Add the repository's default branch too, also when work lands on another branch.")) {
      expect(CONVENTION.includes(`\`${COMMANDS.remoteHead.text}\``), "the convention holds the command").toBe(true);
      for (const remote of world.git(cwd, "remote").split(/\r?\n/).filter((r) => r !== "")) {
        const copy = world.read(cwd, ...argsOf(COMMANDS.remoteHead.text, { "<remote>": remote }));
        const name = copy.status === 0 ? copy.out.slice(`refs/remotes/${remote}/`.length) : null;
        if (name !== null && name !== own && !name.startsWith("grugops/")) set.add(name);
      }
    }
    return [...set].sort();
  };
  /** A host with a `main` and the default branch `name`. */
  const withDefault = (name: string): World => {
    const world = new World();
    world.git(join(world.base, "seed"), "push", "-q", "origin", `main:refs/heads/${name}`);
    world.git(world.host, "symbolic-ref", "HEAD", `refs/heads/${name}`);
    return world;
  };

  it("51-WR-09: the host's default is `develop` beside a `main`: in a new clone without a setting tickets land on `main`, the guard holds `develop` too, and the commit goes onto a new working branch", () => {
    const world = withDefault("develop");
    const work = world.clone("work");
    expect(world.git(work, "rev-parse", "--abbrev-ref", "HEAD")).toBe("develop");
    expect(find(world, work).name).toBe("main");
    expect(protectedSet(world, work).join(", ")).toBe("develop, main, master");

    const before = world.at(work, DEVELOP);
    world.git(work, "switch", "-q", "-c", "grugops/idea-to-epics-1");
    world.commit(work, { "memory-bank/plan.md": "plan\n" }, "docs: plan the work");
    expect(world.at(work, DEVELOP)).toBe(before);

    // The remote does not answer: the guard reads the copy in this clone, so the name is still in the set.
    world.git(work, "remote", "set-url", "origin", join(world.base, "gone.git"));
    expect(protectedSet(world, work).join(", ")).toBe("develop, main, master");
  });

  it("51-WR-09: a clone without `refs/remotes/<remote>/HEAD` adds nothing, and neither does a default that starts with `grugops/` or that is the ticket's own working branch (T-51-170)", () => {
    expect(CONVENTION.includes("The ticket's own working branch and a name that starts with `grugops/` do not count, because a host takes the first pushed branch as its default."), "the two exceptions").toBe(true);
    const world = withDefault("develop");
    const bare = world.clone("bare");
    world.git(bare, "remote", "set-head", "origin", "-d");
    expect(world.read(bare, ...argsOf(COMMANDS.remoteHead.text)).status).toBe(1);
    expect(protectedSet(world, bare).join(", ")).toBe("main, master");

    for (const [name, own] of [["grugops/ticket-to-pr-T-1", null], [OWN, OWN]] as const) {
      const other = withDefault(name);
      const work = other.clone("work");
      expect(other.read(work, ...argsOf(COMMANDS.remoteHead.text)).out).toBe(`refs/remotes/origin/${name}`);
      expect(protectedSet(other, work, own).join(", "), name).toBe("main, master");
    }
  });

  // Plan 51-33 (2026-12-30; WR-15 of 51-REVIEW.md): while no branch is checked out, the command of the guard prints `HEAD`, which is in
  // no set. That a rebase which the agent started itself goes on is a planner's reading (PA-28). It is open.
  const WORKING = "grugops/idea-to-epics-1";
  /** What the guard says before a commit. The two sentences on `HEAD` count only as far as the convention has them. */
  const guard = (world: World, cwd: string, { ownRebase = false } = {}): "commit" | "branch first" | "continue the rebase" => {
    const { status, out } = world.read(cwd, "rev-parse", "--abbrev-ref", "HEAD");
    const rule = /When the command prints `HEAD`( and exits `0`)?, no branch is checked out\. Treat that like a protected branch,/.exec(CONVENTION);
    if (rule !== null && out === "HEAD" && (rule[1] === undefined || status === 0)) {
      const goesOn = CONVENTION.includes("Only a rebase that you started on a working branch goes on with `git rebase --continue`: it ends on that branch.");
      return ownRebase && goesOn ? "continue the rebase" : "branch first";
    }
    return protectedSet(world, cwd).includes(out) ? "branch first" : "commit";
  };
  /** The local branches that hold `commit`. */
  const branchesWith = (world: World, cwd: string, commit: string): string => world.git(cwd, "for-each-ref", "--format=%(refname:short)", "--contains", commit, "refs/heads/");

  it("51-WR-15: after `git switch --detach` the guard wants a working branch first, `git switch -c` takes the changed files along, and that branch holds the commit; without it no branch holds the commit after the next switch (T-51-178)", () => {
    const world = new World();
    const attacked = world.clone("attacked");
    world.git(attacked, "switch", "-q", "--detach");
    const lost = world.commit(attacked, { "plan.md": "plan\n" }, "docs: plan the work");
    world.git(attacked, "switch", "-q", "main");
    expect(branchesWith(world, attacked, lost)).toBe("");
    expect(existsSync(join(attacked, "plan.md"))).toBe(false);

    const work = world.clone("work");
    world.git(work, "switch", "-q", "--detach");
    writeFileSync(join(work, "readme.txt"), "changed\n");
    writeFileSync(join(work, "plan.md"), "plan\n");
    expect(world.read(work, "rev-parse", "--abbrev-ref", "HEAD")).toEqual({ status: 0, out: "HEAD" });
    expect(guard(world, work)).toBe("branch first");
    world.git(work, "switch", "-q", "-c", WORKING);
    expect(guard(world, work)).toBe("commit");
    world.git(work, "add", "--", "readme.txt", "plan.md");
    world.git(work, "commit", "-q", "-m", "docs: plan the work");
    const kept = world.at(work, "HEAD");
    world.git(work, "switch", "-q", "main");
    expect(branchesWith(world, work, kept)).toBe(WORKING);
    expect(world.show(work, WORKING, "readme.txt")).toBe("changed");
  });

  it("51-WR-15: a new repository on a working branch without a commit: the command prints `HEAD` too, but exits 128, so the guard lets the first commit through (T-51-179)", () => {
    const world = new World();
    fixtureGit(world.base, ["init", "-q", "-b", "main", "new"], world.env);
    const dir = join(world.base, "new");
    world.git(dir, "switch", "-q", "-c", WORKING);
    expect(world.read(dir, "rev-parse", "--abbrev-ref", "HEAD")).toEqual({ status: 128, out: "HEAD" });
    expect(guard(world, dir)).toBe("commit");
    const first = world.commit(dir, { "AGENTS.md": "rules\n" }, "chore: set the factory up");
    expect(branchesWith(world, dir, first)).toBe(WORKING);
  });

  it("51-WR-15: a rebase of a working branch stops on a conflict: no branch is checked out and git refuses `git switch -c`, and `git rebase --continue` ends on the working branch (T-51-179; PA-28, open)", () => {
    const world = new World();
    const work = world.clone("work");
    world.git(work, "switch", "-q", "-c", WORKING);
    world.commit(work, { "readme.txt": "mine\n" }, "docs: my line");
    world.git(work, "switch", "-q", "main");
    const base = world.commit(work, { "readme.txt": "theirs\n" }, "docs: their line");
    world.git(work, "switch", "-q", WORKING);
    expect(world.ask(work, "rebase", "main").status).toBe(1);
    expect(world.read(work, "rev-parse", "--abbrev-ref", "HEAD")).toEqual({ status: 0, out: "HEAD" });
    expect(guard(world, work, { ownRebase: true })).toBe("continue the rebase");
    expect(world.ask(work, "switch", "-c", "grugops/other").status).toBe(128);
    writeFileSync(join(work, "readme.txt"), "theirs\nmine\n");
    world.git(work, "add", "--", "readme.txt");
    world.git(work, "-c", "core.editor=true", "rebase", "--continue");
    expect(world.git(work, "symbolic-ref", "--short", "HEAD")).toBe(WORKING);
    expect(world.ask(work, "merge-base", "--is-ancestor", base, WORKING).status).toBe(0);
    expect(world.show(work, WORKING, "readme.txt")).toBe("theirs\nmine");
  });
});

/** The two names a human picks at the setup, for a base and an integration branch; the grammar in install/delivery.ts refuses these. */
describe("a base and an integration branch of which one is a path prefix of the other (51-24; 51-IN-01, BRANCH-02, T-51-122)", () => {
  for (const [there, wanted, near] of [["main", "main/next", "main-next"], ["develop/base", "develop", "develop2"]] as const) {
    it(`51-IN-01: beside \`${there}\` git makes no local \`${wanted}\`, and the host refuses its push`, () => {
      const parsed = parseDeliveryConfig({ delivery: { ...SETTING.delivery, target: wanted, pr_base: there } });
      expect(parsed.kind, "the grammar's answer to the pair").toBe("invalid");
      expect(TEXTS["21-integration-branch.md"].includes("So is a name that starts with the other one and a slash, because git cannot hold both."), "Workflow 21 does not name the rule").toBe(true);

      const world = new World(undefined, there);
      const work = world.clone("work");
      const before = world.git(world.host, "for-each-ref", "--format=%(refname) %(objectname)");
      // Exit 128 for the branch and 1 for the push with git 2.53.0.
      expect(world.ask(work, "branch", wanted).status).not.toBe(0);
      expect(world.has(work, `refs/heads/${wanted}`)).toBe(false);
      expect(world.ask(work, "push", "origin", `HEAD:refs/heads/${wanted}`).status).not.toBe(0);
      expect(world.git(world.host, "for-each-ref", "--format=%(refname) %(objectname)")).toBe(before);

      // A near name is no such pair.
      expect(world.ask(work, "branch", near).status).toBe(0);
    });
  }
});

/** `delivery` as the file text `config` gives it, or null when the parser refuses it or it holds none. */
function deliveryOf(config: string): { readonly target: string; readonly pr_base: string | null } | null {
  const parsed = parseDeliveryConfig(JSON.parse(config));
  return parsed.kind === "ok" ? parsed.value : null;
}

/**
 * Workflow 05 step 7, "When `<target>` is not in this clone", case (2): the integration-branch model. The name comes from the
 * working branch's copy of the setting. "stop" and "setup" are the two answers of the text that make no branch.
 */
function makeUnderModel(world: World, cwd: string): "made" | "setup" | "stop" {
  const target = deliveryOf(readFileSync(join(cwd, ...CONFIG.split("/")), "utf8"))?.target ?? "";
  const more = { "<target>": target };
  expect(world.run(cwd, "hasTarget", more).status, "the branch is missing here").toBe(1);
  // The model is in force when one remote branch names itself, and the base's own copy has to name the same `target`.
  const [base, ...others] = lookup(world, cwd).count;
  if (base === undefined || others.length > 0) return "stop";
  const copy = world.run(cwd, "showBase", { "<pr_base>": base.slice("origin/".length) });
  if (copy.status !== 0 || deliveryOf(copy.out)?.target !== target) return "stop";

  const question = world.run(cwd, "askTarget", more).status;
  if (question !== 0) return question === 2 ? "setup" : "stop";
  if (world.run(cwd, "fetchTarget", more).status !== 0) return "stop";
  world.run(cwd, "makeTarget", more);
  if (world.run(cwd, "setUpstream", more).status !== 0) {
    expect(world.run(cwd, "fetchToo", more).status).toBe(0);
    expect(world.run(cwd, "setUpstream", more).status).toBe(0);
  }
  return world.run(cwd, "hasTarget", more).status === 0 ? "made" : "stop";
}

describe("a new clone that lacks the landing branch (51-22; 51-WR-03, BRANCH-03, T-51-115, T-51-131, T-51-136)", () => {
  const branch = "grugops/ticket-to-pr-T-9";
  const NEW = "grugops/work/T-8";
  const FOLDER = ".claude/worktrees/T-8";
  const names = (target: string): Record<string, string> => ({
    "<target>": target,
    "<branch>": branch,
    "<new-branch>": NEW,
    "<name>": "T-8",
    // Workflow 17: "Write each `<start>` but `HEAD` as a full name".
    "<start>": `refs/heads/${target}`,
  });
  const checkedOut = (world: World, cwd: string): string => world.git(cwd, "symbolic-ref", "HEAD");
  const single = ["--single-branch", "-b", "main"] as const;

  // The full name is the rule because of what git does with a short one. Measured with git 2.53.0: in a clone in which only the
  // remote has `develop`, `git worktree add -b <new-branch> <folder> develop` exits 0, makes the local `develop`, checks it out
  // in the folder, and makes no `<new-branch>`. An agent there would commit on the landing branch. That is git's own behavior,
  // and another version can answer in another way, so no case asserts it.
  /** Both commands that create something are refused and leave nothing behind. */
  const bothRefused = (world: World, cwd: string, target: string): void => {
    asWritten(["startTicketBranch", "freshWorktree"]);
    for (const name of ["startTicketBranch", "freshWorktree"] as const) expect(world.run(cwd, name, names(target)).status, name).not.toBe(0);
    for (const ref of [branch, NEW, target]) expect(world.has(cwd, `refs/heads/${ref}`), ref).toBe(false);
    expect(existsSync(join(cwd, ...FOLDER.split("/")))).toBe(false);
  };
  /** Both commands work, and each gives a branch of its own at the commit of the landing branch. */
  const bothStart = (world: World, cwd: string, target: string): void => {
    expect(world.run(cwd, "startTicketBranch", names(target)).status).toBe(0);
    expect(world.run(cwd, "startHoldsTarget", names(target)).status).toBe(0);
    const added = world.run(cwd, "freshWorktree", names(target));
    expect(added.status, added.out).toBe(0);
    const tree = join(cwd, ...FOLDER.split("/"));
    expect(checkedOut(world, tree)).toBe(`refs/heads/${NEW}`);
    expect(world.at(tree, "HEAD")).toBe(world.at(cwd, `refs/heads/${target}`));
    expect(world.git(cwd, "worktree", "list", "--porcelain").split(/\r?\n/)).not.toContain(`branch refs/heads/${target}`);
  };

  for (const [kind, options] of [["a full clone", []], ["a clone of a single branch", single]] as const) {
    it(`51-WR-03: ${kind} under the model: git refuses both creation commands; after the clone made \`develop\` from the remote one, a ticket and a fresh worktree start from it`, () => {
      const { world } = withModel();
      const fresh = world.clone("fresh", ...options);
      bothRefused(world, fresh, "develop");

      expect(makeUnderModel(world, fresh)).toBe("made");
      asWritten(["hasTarget", "makeTarget", "setUpstream", "fetchToo"]);
      expect(checkedOut(world, fresh)).toBe(MAIN);
      expect(world.at(fresh, DEVELOP)).toBe(world.at(world.host, DEVELOP));
      bothStart(world, fresh, "develop");
    });
  }

  it("51-WR-03: in a clone of a single branch git sets the upstream only after the clone fetches that branch too; then a ticket branch goes out, and `main` and `develop` on the host stay", () => {
    const { world } = withModel();
    const fresh = world.clone("fresh", ...single);
    const before = [MAIN, DEVELOP].map((ref) => world.at(world.host, ref));
    asWritten(["makeTarget", "setUpstream", "fetchToo", "startTicketBranch"]);
    for (const name of ["askTarget", "fetchTarget", "makeTarget"] as const) expect(world.run(fresh, name).status, name).toBe(0);
    expect(world.run(fresh, "setUpstream").status).not.toBe(0);
    expect(world.run(fresh, "fetchToo").status).toBe(0);
    expect(world.run(fresh, "setUpstream").status).toBe(0);

    expect(world.ask(fresh, ...argsOf(TRACKED_REMOTE))).toEqual({ status: 0, out: "origin" });
    expect(world.run(fresh, "tracked")).toEqual({ status: 0, out: DEVELOP });
    expect(world.run(fresh, "startTicketBranch", names("develop")).status).toBe(0);
    const T = world.commit(fresh, { "t-9.txt": "ticket 9\n" }, "work on T-9");
    expect(world.run(fresh, "pushTicket", names("develop")).status).toBe(0);
    expect(world.at(world.host, `refs/heads/${branch}`)).toBe(T);
    expect([MAIN, DEVELOP].map((ref) => world.at(world.host, ref))).toEqual(before);
  });

  it("51-WR-03: the same two commands in a new clone that lacks the default branch `master`", () => {
    const world = new World(undefined, "master");
    const fresh = cloneOfFeature(world);
    bothRefused(world, fresh, "master");
    expect(makeDefault(world, fresh, "master").made).toBe(true);
    expect(checkedOut(world, fresh)).toBe("refs/heads/feature");
    bothStart(world, fresh, "master");
  });

  it("51-WR-03: inside a worktree that a host started from `origin/HEAD` the branch is made too; the start check then asks for a new start, and the main checkout stays on its branch", () => {
    const { world } = withModel();
    const fresh = world.clone("fresh");
    const tree = join(world.base, "tree");
    world.git(fresh, "worktree", "add", "-q", "-b", branch, tree, "origin/HEAD");
    asWritten(["hasTarget", "makeTarget", "setUpstream"]);
    expect(makeUnderModel(world, tree)).toBe("made");
    expect(world.run(tree, "startHoldsTarget").status).toBe(1);
    expect(world.run(tree, "recreate", names("develop")).status).toBe(0);
    expect(world.run(tree, "startHoldsTarget").status).toBe(0);
    expect(checkedOut(world, tree)).toBe(`refs/heads/${branch}`);
    expect(world.has(fresh, DEVELOP)).toBe(true);
    expect(checkedOut(world, fresh)).toBe(MAIN);
  });

  it("51-WR-03: in a new clone the search of the release check and the list of a batch cannot answer; after the clone made `develop` both find the landed ticket", () => {
    const { world, work } = withModel();
    const landing = world.commit(
      work,
      { [ticketFile("T-2")]: ticketText("ready-for-uat", false), ".grugops/context/T-2/notes/n-1.md": "Landing: T-2 0123abc\n" },
      "land T-2",
    );
    expect(world.run(work, "pushTarget").status).toBe(0);
    const fresh = world.clone("fresh");
    // Exit 128 with git 2.53.0: a missing branch, and no answer about the ticket.
    for (const name of ["newestLanding", "ticketsOnTarget"] as const) expect(world.run(fresh, name, { "<ID>": "T-2" }).status, name).not.toBe(0);

    expect(makeUnderModel(world, fresh)).toBe("made");
    expect(world.run(fresh, "newestLanding", { "<ID>": "T-2" })).toEqual({ status: 0, out: landing });
    expect(world.run(fresh, "ticketsOnTarget")).toEqual({ status: 0, out: ticketFile("T-2") });
  });

  it("51-WR-03: a second agent that makes the branch gets a refusal, the look finds the branch, and the ticket starts", () => {
    const { world } = withModel();
    const fresh = world.clone("fresh");
    asWritten(["hasTarget", "makeTarget", "startTicketBranch"]);
    expect(makeUnderModel(world, fresh)).toBe("made");
    const made = world.at(fresh, DEVELOP);
    expect(world.run(fresh, "makeTarget").status).not.toBe(0);
    expect(world.run(fresh, "hasTarget").status).toBe(0);
    expect(world.at(fresh, DEVELOP)).toBe(made);
    expect(world.run(fresh, "startTicketBranch", names("develop")).status).toBe(0);
  });

  it("51-WR-03: no branch is made when the remote has none, when only the working branch names that `target`, and when a written name stands without the model (PA-19, open)", () => {
    asWritten(["hasTarget"]);
    // The model is chosen, and nobody has pushed `develop` yet: the setup of the integration-branch workflow comes next.
    const early = new World({ "readme.txt": "start\n", [CONFIG]: WITH_MODEL });
    const first = early.clone("fresh");
    expect(early.run(first, "askTarget").status).toBe(2);
    expect(makeUnderModel(early, first)).toBe("setup");
    expect(early.has(first, DEVELOP)).toBe(false);

    // An agent writes the working branch's copy, and the host has a branch of the name it gives.
    const { world } = withModel();
    world.git(join(world.base, "seed"), "push", "-q", "origin", "main:refs/heads/other");
    const fresh = world.clone("fresh");
    world.git(fresh, "switch", "-q", "-c", branch);
    world.commit(fresh, { [CONFIG]: WITH_MODEL.replace('"develop"', '"other"') }, "name another target");
    expect(makeUnderModel(world, fresh)).toBe("stop");
    for (const ref of ["refs/heads/other", DEVELOP]) expect(world.has(fresh, ref), ref).toBe(false);

    const plain = new World({ "readme.txt": "start\n", [CONFIG]: WITHOUT_MODEL });
    plain.git(join(plain.base, "seed"), "push", "-q", "origin", "main:refs/heads/develop");
    const without = plain.clone("fresh");
    expect(makeUnderModel(plain, without)).toBe("stop");
    expect(plain.has(without, DEVELOP)).toBe(false);
  });
});

describe("the release check asks for the landing of each ticket (51-06; T-51-32, planner assumption PA-1)", () => {
  /** Lands `id` for the `n`th time, with the landing note that Workflow 05 step 8 writes on the ticket's branch. */
  const landWithNote = (world: World, cwd: string, id: string, style: "--squash" | "--no-ff" | "--ff-only", n = 1): void => {
    world.git(cwd, "switch", "-q", "--no-track", "-c", `grugops/ticket-to-pr-${id}-${n}`, "develop");
    const S = world.commit(cwd, { [`${id}.txt`]: `work ${n} of ${id}\n` }, `work ${n} on ${id}`);
    const note = `---\nkind: observation\n---\nLanding: ${id} ${S}\ntarget develop, merge style ${style}\n`;
    world.commit(cwd, { [`.grugops/context/${id}/notes/landing-${n}.md`]: note }, `landing records of ${id}`);
    land(world, cwd, id, style);
  };

  /** Pushes `develop` as batch `n`, lets a person merge it into `main`, and returns the release commit, the tip of the base. */
  const releaseBatch = (world: World, work: string, n: number, method: "--no-ff" | "--squash" = "--no-ff"): string => {
    expect(world.run(work, "pushTarget").status).toBe(0);
    expect(world.run(work, "pushBatch", { "<n>": String(n) }).status).toBe(0);
    const human = world.clone(`human-${n}`);
    world.git(human, "merge", "-q", method, ...(method === "--no-ff" ? ["-m", `merge batch ${n}`] : []), `origin/grugops/batch-${n}`);
    if (method === "--squash") world.git(human, "commit", "-q", "-m", `squash batch ${n}`);
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);
    return world.at(work, "origin/main");
  };

  /** What the search for the landing of `id` prints. */
  const newestLanding = (world: World, cwd: string, id: string): string => {
    const answer = world.run(cwd, "newestLanding", { "<ID>": id });
    expect(answer.status, answer.out).toBe(0);
    return answer.out;
  };

  /** The exit of the test per ticket: 0 is in the release, 1 is not shown to be in it. */
  const inRelease = (world: World, cwd: string, id: string, release: string): number => {
    const landing = newestLanding(world, cwd, id);
    expect(landing, `no landing of ${id}`).toMatch(/^[0-9a-f]{40}$/);
    return world.run(cwd, "landingInRelease", { "<landing-commit>": landing, "<release-commit>": release }).status;
  };

  const onBase = (world: World, cwd: string, release: string): number => world.run(cwd, "releaseOnBase", { "<release-commit>": release }).status;

  it("a ticket of the merged batch passes, whether it landed by squash, with a merge commit or by fast-forward", () => {
    const world = new World();
    const { work } = withDevelop(world);
    landWithNote(world, work, "T-2", "--squash");
    landWithNote(world, work, "T-3", "--no-ff");
    landWithNote(world, work, "T-4", "--ff-only");
    const release = releaseBatch(world, work, 1);
    for (const id of ["T-2", "T-3", "T-4"]) expect(inRelease(world, work, id, release), id).toBe(0);
    expect(new Set(["T-2", "T-3", "T-4"].map((id) => newestLanding(world, work, id))).size).toBe(3);
  });

  /** What the look for a revert of `id` prints, one line per commit. */
  const takenBack = (world: World, cwd: string, id: string, release: string): string[] => {
    const answer = world.run(cwd, "revertLook", { "<landing-commit>": newestLanding(world, cwd, id), "<release-commit>": release });
    expect(answer.status, answer.out).toBe(0);
    return answer.out === "" ? [] : answer.out.split(/\r?\n/);
  };

  it("R-51-20: after one ticket was reverted on `develop` the release check still exits 0, and the look prints the commit that took it back", () => {
    for (const style of ["--squash", "--no-ff", "--ff-only"] as const) {
      const world = new World();
      const { work } = withDevelop(world);
      landWithNote(world, work, "T-2", "--squash");
      landWithNote(world, work, "T-3", style);
      world.git(work, "switch", "-q", "develop");
      // The commit of the file, whatever the merge style: a human's `git revert` of one ticket.
      const lost = world.git(work, "log", "-1", "--no-merges", "--format=%H", "--", "T-3.txt").trim();
      world.git(work, "revert", "--no-edit", lost);
      const back = world.at(work, "HEAD");
      const release = releaseBatch(world, work, 1);
      expect(world.has(work, `${release}:T-3.txt`), `${style}: the work is gone`).toBe(false);
      expect(inRelease(world, work, "T-3", release), style).toBe(0);
      const found = takenBack(world, work, "T-3", release);
      expect(found.length, style).toBe(1);
      expect(back.startsWith((found[0] as string).split(" ")[0] as string), style).toBe(true);
    }
  });

  it("R-51-20: after the whole batch was reverted on the base the check exits 0 for each of its tickets, and the look prints that commit for each", () => {
    const world = new World();
    const { work } = withDevelop(world);
    landWithNote(world, work, "T-2", "--squash");
    landWithNote(world, work, "T-3", "--no-ff");
    releaseBatch(world, work, 1);
    const human = world.clone("reverter", "-b", "main");
    world.git(human, "revert", "--no-edit", "-m", "1", "HEAD");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);
    const release = world.at(work, "origin/main");
    for (const id of ["T-2", "T-3"]) {
      expect(world.has(work, `${release}:${id}.txt`), id).toBe(false);
      expect(inRelease(world, work, id, release), id).toBe(0);
      const found = takenBack(world, work, id, release);
      expect(found.length, id).toBe(1);
      expect(release.startsWith((found[0] as string).split(" ")[0] as string), id).toBe(true);
    }
  });

  it("R-51-20: without a revert the look prints nothing, and a commit that takes work back under another message is not found, which is a known limit", () => {
    const world = new World();
    const { work } = withDevelop(world);
    landWithNote(world, work, "T-2", "--squash");
    landWithNote(world, work, "T-3", "--no-ff");
    const kept = releaseBatch(world, work, 1);
    for (const id of ["T-2", "T-3"]) expect(takenBack(world, work, id, kept), id).toEqual([]);

    world.git(work, "switch", "-q", "develop");
    world.git(work, "rm", "-q", "--", "T-3.txt");
    world.git(work, "commit", "-q", "-m", "take the export out again");
    const release = releaseBatch(world, work, 2);
    expect(world.has(work, `${release}:T-3.txt`)).toBe(false);
    expect(takenBack(world, work, "T-3", release)).toEqual([]);
  });

  it("a ticket that landed after the batch was cut fails, while the release commit itself is on the base", () => {
    const world = new World();
    const { work } = withDevelop(world);
    landWithNote(world, work, "T-2", "--squash");
    const release = releaseBatch(world, work, 1);
    landWithNote(world, work, "T-3", "--squash");
    // The test of the release commit says yes in the very state in which the test per ticket says no: it cannot replace it.
    expect(onBase(world, work, release)).toBe(0);
    expect(inRelease(world, work, "T-2", release)).toBe(0);
    expect(inRelease(world, work, "T-3", release)).toBe(1);
    // The next batch brings it.
    expect(inRelease(world, work, "T-3", releaseBatch(world, work, 2))).toBe(0);
  });

  it("a ticket of the batch that went back and landed a second time after it fails", () => {
    const world = new World();
    const { work } = withDevelop(world);
    landWithNote(world, work, "T-2", "--squash");
    const release = releaseBatch(world, work, 1);
    const first = newestLanding(world, work, "T-2");
    expect(inRelease(world, work, "T-2", release)).toBe(0);
    landWithNote(world, work, "T-2", "--no-ff", 2);
    expect(newestLanding(world, work, "T-2")).not.toBe(first);
    expect(onBase(world, work, release)).toBe(0);
    expect(inRelease(world, work, "T-2", release)).toBe(1);
  });

  it("a second landing that another clone merged into the remote `develop` is seen only after the fetch, also when both commits carry the same date", () => {
    const world = new World();
    const { work } = withDevelop(world);
    landWithNote(world, work, "T-2", "--squash");
    const release = releaseBatch(world, work, 1);
    const other = world.clone("other", "-b", "develop");
    landWithNote(world, other, "T-2", "--squash", 2);
    expect(world.run(other, "pushTarget").status).toBe(0);

    expect(inRelease(world, work, "T-2", release), "the old copy hides the second landing").toBe(0);
    expect(world.run(work, "fetchTarget").status).toBe(0);
    expect(newestLanding(world, work, "T-2")).toBe(world.at(other, "develop"));
    expect(inRelease(world, work, "T-2", release)).toBe(1);
    // The fixture gives every commit one date. Git then names the older landing unless it is told to follow the history.
    const byDate = COMMANDS.newestLanding.text.replace(" --topo-order", "");
    expect(world.ask(work, ...argsOf(byDate, { "<ID>": "T-2" })).out).not.toBe(newestLanding(world, work, "T-2"));
  });

  it("after a person squashed the batch no ticket of it passes, while the release commit is on the base", () => {
    const world = new World();
    const { work } = withDevelop(world);
    landWithNote(world, work, "T-2", "--squash");
    landWithNote(world, work, "T-3", "--no-ff");
    const release = releaseBatch(world, work, 1, "--squash");
    expect(onBase(world, work, release)).toBe(0);
    for (const id of ["T-2", "T-3"]) expect(inRelease(world, work, id, release), id).toBe(1);
  });

  it("a ticket id that is the start of another id finds only its own landing", () => {
    const world = new World();
    const { work } = withDevelop(world);
    landWithNote(world, work, "T-2", "--squash");
    const release = releaseBatch(world, work, 1);
    landWithNote(world, work, "T-21", "--squash");
    expect(inRelease(world, work, "T-2", release)).toBe(0);
    expect(inRelease(world, work, "T-21", release)).toBe(1);
  });

  it("a ticket with no landing note finds no commit, and a missing commit gives an exit that is neither 0 nor 1", () => {
    const world = new World();
    const { work } = withDevelop(world);
    const release = releaseBatch(world, work, 1);
    expect(newestLanding(world, work, "T-1"), "T-1 landed with no note").toBe("");
    const { status } = world.run(work, "landingInRelease", { "<landing-commit>": "0".repeat(40), "<release-commit>": release });
    expect([0, 1]).not.toContain(status);
  });
});

// ── Workflow 21 ──────────────────────────────────────────────────────────────────────────────

describe("every way to set the model up or to change it ends with equal copies (51-07; D-12, D-22, T-51-77, planner assumption PA-6)", () => {
  /** A setting from before the model: none of the three keys. */
  const OLD = { flow: "local-main", merger: "agent" };
  const MODEL = SETTING.delivery;
  const config = (delivery: object): string => `${JSON.stringify({ delivery }, null, 2)}\n`;
  /** `delivery` in the copy at `ref`. */
  const copyAt = (world: World, dir: string, ref: string): Record<string, unknown> =>
    (JSON.parse(world.show(dir, ref, CONFIG)) as { delivery: Record<string, unknown> }).delivery;
  /** The keys of the three that must agree, in which two copies differ. */
  const differing = (a: Record<string, unknown>, b: Record<string, unknown>): string[] => ["model", "pr_base", "target"].filter((k) => a[k] !== b[k]);
  const branchesDiffer = (world: World, dir: string): string[] => differing(copyAt(world, dir, "develop"), copyAt(world, dir, "origin/main"));

  /** A person merges `files` into `main` from another clone, and `work` fetches the base as step 7 does. */
  const changeBase = (world: World, work: string, files: Readonly<Record<string, string>>, name = "human"): void => {
    const human = world.clone(name);
    world.commit(human, files, "a change a person merged into the base");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);
  };

  /** A repository from before the model, with a `develop` on the host, and a clone that has both. */
  const before = (): { readonly world: World; readonly work: string } => {
    const world = new World({ "readme.txt": "start\n", [CONFIG]: config(OLD) });
    const work = world.clone("work");
    expect(world.run(work, "cut").status).toBe(0);
    world.firstPush(work);
    return { world, work };
  };

  /** A repository under the model in which the base and `develop` agree and one ticket landed since. */
  const under = (): { readonly world: World; readonly work: string } => {
    const { world, work } = withModel();
    expect(branchesDiffer(world, work)).toEqual([]);
    return { world, work };
  };

  /** The human sync without case (c), run in the folder `cwd` as the text gives it. Returns the answer of the last merge. */
  const humanSync = (world: World, cwd: string): Answer => {
    expect(world.run(cwd, "humanFetch").status).toBe(0);
    expect(world.run(cwd, "humanSwitch").status).toBe(0);
    return world.run(cwd, "humanMergeBase");
  };

  /** What the agent asks after the human sync, before it pushes. */
  const agentChecks = (world: World, work: string): void => {
    expect(world.run(work, "fetchBase").status).toBe(0);
    expect(world.run(work, "fetchTarget").status).toBe(0);
    expect(world.run(work, "baseInTarget").status).toBe(0);
    expect(world.run(work, "targetInStep").status).toBe(0);
    expect(branchesDiffer(world, work)).toEqual([]);
    expect(world.run(work, "pushTarget").status).toBe(0);
  };

  it("an existing `develop` without commits of its own fast-forwards, and its copy then equals the base's", () => {
    const { world, work } = before();
    expect(world.run(work, "baseInTarget").status).toBe(0);
    changeBase(world, work, { [CONFIG]: WITH_MODEL });
    expect(world.run(work, "baseInTarget").status).toBe(1);
    expect(branchesDiffer(world, work)).toEqual(["model", "pr_base", "target"]);
    expect(world.run(work, "forwardHere").status).toBe(0);
    expect(world.show(work, "develop", CONFIG)).toBe(world.show(work, "origin/main", CONFIG));
    agentChecks(world, work);
  });

  it("a `develop` that only the host has: the local one is made without tracking, also in a clone made with `--single-branch`", () => {
    const { world, work } = before();
    changeBase(world, work, { [CONFIG]: WITH_MODEL });
    const narrow = world.clone("narrow", "--single-branch", "-b", "main");
    expect(world.run(narrow, "askTarget").status).toBe(0);
    expect(world.run(narrow, "fetchTarget").status).toBe(0);
    expect(world.ask(narrow, "switch", "--track", "-c", "tracking", "origin/develop").status, "git tracks no branch it does not fetch").not.toBe(0);
    expect(world.run(narrow, "cutFromRemote").status).toBe(0);
    expect(world.run(narrow, "tracked")).toEqual({ status: 0, out: "" });
    expect(world.git(narrow, "symbolic-ref", "HEAD"), "nothing was checked out").toBe(MAIN);
    expect(world.run(narrow, "forwardElsewhere").status).toBe(0);
    agentChecks(world, narrow);
  });

  it("an existing `develop` with a commit of its own: git refuses, a ticket that brings the base in changes all three keys, and the human sync ends it", () => {
    const { world, work } = before();
    const own = world.commit(work, { "own.txt": "a commit of its own\n" }, "work from before the model");
    expect(world.run(work, "pushTarget").status).toBe(0);
    changeBase(world, work, { [CONFIG]: WITH_MODEL });
    expect(world.run(work, "forwardHere").status).not.toBe(0);
    expect(world.run(work, "targetInBase").status).toBe(1);

    // The ticket that would repair it, and what step 8 of Workflow 05 compares.
    world.git(work, "switch", "-q", "--no-track", "-c", "grugops/ticket-to-pr-T-2", "develop");
    expect(world.ask(work, "merge", "--no-edit", "origin/main").status).toBe(0);
    const B = world.git(work, "merge-base", "develop", "HEAD");
    expect(B).toBe(own);
    expect(differing(copyAt(world, work, B), copyAt(world, work, "HEAD"))).toEqual(["model", "pr_base", "target"]);

    expect(humanSync(world, work).status).toBe(0);
    agentChecks(world, work);
    const branch = startTicket(world, work, "T-3", false);
    expect(world.show(work, branch, CONFIG)).toBe(world.show(work, "origin/main", CONFIG));
  });

  it("a changed file in the way refuses the fast-forward too, and the second question tells it from commits of the branch's own", () => {
    const { world, work } = before();
    changeBase(world, work, { [CONFIG]: WITH_MODEL });
    writeFileSync(join(work, ...CONFIG.split("/")), "not committed\n");
    expect(world.run(work, "forwardHere").status).not.toBe(0);
    expect(world.run(work, "targetInBase").status).toBe(0);
    world.git(work, "checkout", "-q", "--", CONFIG);
    expect(world.run(work, "forwardHere").status).toBe(0);
  });

  for (const [key, changed] of [
    ["target", { ...MODEL, target: "integration" }],
    ["merge_style", { ...MODEL, merge_style: "merge" }],
  ] as const) {
    it(`the base changes \`${key}\` after a ticket landed: the command of case (b) prints the configuration, and the human sync brings \`develop\` in step`, () => {
      const { world, work } = under();
      startTicket(world, work, "T-2", false);
      land(world, work, "T-2", "--squash");
      const old = startTicket(world, work, "T-3", false);
      changeBase(world, work, { [CONFIG]: config(changed) });
      world.git(work, "switch", "-q", "develop");
      expect(world.run(work, "forwardHere").status).not.toBe(0);
      expect(world.run(work, "baseChanged")).toEqual({ status: 0, out: CONFIG });

      expect(humanSync(world, work).status).toBe(0);
      expect(copyAt(world, work, "develop")[key]).toBe(changed[key as keyof typeof changed]);
      agentChecks(world, work);
      expect(world.run(work, "baseChanged")).toEqual({ status: 0, out: "" });

      // The ticket branch from before the change holds the old copy until it takes `develop` in.
      expect(world.show(work, old, CONFIG)).not.toBe(world.show(work, "develop", CONFIG));
      world.git(work, "switch", "-q", old);
      world.git(work, "rebase", "-q", "develop");
      expect(world.show(work, old, CONFIG)).toBe(world.show(work, "develop", CONFIG));
    });
  }

  it("both sides changed the configuration: the human's last merge stops on it, and the human's command takes the base's copy", () => {
    const { world, work } = under();
    world.commit(work, { [CONFIG]: config({ ...MODEL, target: "elsewhere" }) }, "change the setting on develop");
    changeBase(world, work, { [CONFIG]: config({ ...MODEL, target: "integration" }) });
    expect(humanSync(world, work).status).not.toBe(0);
    expect(world.run(work, "humanTakeTheirs").status).toBe(0);
    world.git(work, "add", "--", CONFIG);
    world.git(work, "commit", "-q", "--no-edit");
    expect(world.show(work, "develop", CONFIG)).toBe(world.show(work, "origin/main", CONFIG));
    agentChecks(world, work);
  });

  it("the base changes another file after a ticket landed: the same command prints nothing, and the copies agree without a sync", () => {
    const { world, work } = under();
    changeBase(world, work, { "other.txt": "a change of the base\n" });
    expect(world.run(work, "forwardHere").status).not.toBe(0);
    expect(world.run(work, "baseChanged")).toEqual({ status: 0, out: "" });
    expect(branchesDiffer(world, work)).toEqual([]);
  });

  it("the change stands on `develop` only: the command prints nothing, a merge of the base leaves the keys different, and the base's copy taken back makes them equal", () => {
    const { world, work } = under();
    world.commit(work, { [CONFIG]: config({ ...MODEL, target: "elsewhere" }) }, "change the setting on develop");
    expect(world.run(work, "baseChanged")).toEqual({ status: 0, out: "" });
    expect(branchesDiffer(world, work)).toEqual(["target"]);
    expect(humanSync(world, work).status).toBe(0);
    expect(branchesDiffer(world, work)).toEqual(["target"]);

    expect(world.run(work, "humanSwitch").status).toBe(0);
    expect(world.run(work, "humanTakeBack").status).toBe(0);
    world.git(work, "commit", "-q", "-m", "take the base's copy of the setting back");
    expect(world.show(work, "develop", CONFIG)).toBe(world.show(work, "origin/main", CONFIG));
    expect(world.run(work, "targetInStep").status).toBe(0);
    agentChecks(world, work);
  });

  it("the same while the base changed the skip registry: the command prints that file only, and the merge still leaves the keys different", () => {
    const { world, work } = under();
    world.commit(work, { [CONFIG]: config({ ...MODEL, target: "elsewhere" }) }, "change the setting on develop");
    changeBase(world, work, { ".grugops/test-skips.md": "a skip a person allowed\n" });
    expect(world.run(work, "baseChanged")).toEqual({ status: 0, out: ".grugops/test-skips.md" });
    expect(humanSync(world, work).status).toBe(0);
    expect(world.run(work, "baseInTarget").status).toBe(0);
    expect(branchesDiffer(world, work)).toEqual(["target"]);
    expect(world.run(work, "baseChanged"), "the second look leads to the other way out").toEqual({ status: 0, out: "" });
  });

  it("the local and the remote `develop` went apart: the human merges the remote one, then the base, and the push goes through", () => {
    const { world, work } = under();
    const other = world.clone("other", "-b", "develop");
    const theirs = world.commit(other, { "t-2.txt": "ticket 2\n" }, "merge T-2 on the host");
    expect(world.run(other, "pushTarget").status).toBe(0);
    const mine = world.commit(work, { "t-3.txt": "ticket 3\n" }, "land T-3");
    changeBase(world, work, { "other.txt": "a change of the base\n" });
    expect(world.run(work, "fetchTarget").status).toBe(0);
    expect(world.run(work, "targetInStep").status).toBe(1);
    expect(world.run(work, "takeTargetHere").status).not.toBe(0);

    expect(world.run(work, "humanFetch").status).toBe(0);
    expect(world.run(work, "humanSwitch").status).toBe(0);
    expect(world.run(work, "humanMergeTarget").status).toBe(0);
    expect(world.run(work, "humanMergeBase").status).toBe(0);
    agentChecks(world, work);
    for (const commit of [theirs, mine]) expect(world.ask(work, "merge-base", "--is-ancestor", commit, "origin/develop").status).toBe(0);
  });
});

describe("a batch, its move and its merge (51-07; D-09 to D-12, BRANCH-04, BRANCH-05, BRANCH-07)", () => {
  const first = { "<n>": "1" };

  it("T-51-69: a held ticket that landed after the batch was cut is in the range from the batch tip, and a move without that look publishes it", () => {
    const world = new World();
    const { work, ticket } = withDevelop(world);
    expect(world.run(work, "pushBatch", first).status).toBe(0);
    const head = { "<headRefOid>": ticket };
    const range = "<headRefOid>..<push-tip>";
    expect(changedTickets(world, work, range, head)).toEqual([]);
    expect(world.run(work, "moveList", head)).toEqual({ status: 0, out: "" });

    startTicket(world, work, "T-2", true);
    land(world, work, "T-2", "--squash");
    expect(world.run(work, "headInTarget", head).status).toBe(0);
    expect(world.run(work, "moveList", head).out).toMatch(/^[0-9a-f]+ land T-2$/);
    expect(changedTickets(world, work, range, head)).toEqual([ticketFile("T-2")]);
    expect(holdLines(world, work, ticketFile("T-2"), range, head).length).toBeGreaterThan(0);

    expect(world.ask(world.host, "cat-file", "-e", `${BATCH}:T-2.txt`).status).not.toBe(0);
    expect(world.run(work, "pushBatch", first).status, "git itself does not stop the move").toBe(0);
    expect(world.show(world.host, BATCH, "T-2.txt")).toBe("work of T-2");
  });

  it("the list of batch branches holds each number, and a second push of the same commit to a batch branch changes nothing", () => {
    const world = new World();
    const { work, ticket } = withDevelop(world);
    for (const n of ["9", "10"]) expect(world.run(work, "pushBatch", { "<n>": n }).status).toBe(0);
    const numbers = world.run(work, "batchBranches").out.split(/\r?\n/).map((l) => Number(/grugops\/batch-(\d+)$/.exec(l)?.[1]));
    expect(numbers.sort((a, b) => a - b)).toEqual([9, 10]);
    expect(world.run(work, "pushBatch", { "<n>": "10" }).status).toBe(0);
    expect(world.run(work, "batchHead", { "<n>": "10" }).out.split(/\s+/)[0]).toBe(ticket);
  });

  it("an integration branch with nothing over the base prints no commit, and with a ticket it prints one and lists the ticket file", () => {
    const world = new World();
    const work = world.clone("work");
    expect(world.run(work, "cut").status).toBe(0);
    expect(world.run(work, "batchList")).toEqual({ status: 0, out: "" });
    expect(world.run(work, "ticketsOnTarget")).toEqual({ status: 0, out: "" });
    startTicket(world, work, "T-1", false);
    land(world, work, "T-1", "--squash");
    expect(world.run(work, "batchList").out).toMatch(/^[0-9a-f]+ land T-1$/);
    expect(world.run(work, "ticketsOnTarget").out).toBe(ticketFile("T-1"));
  });

  it("T-51-36: the files a reviewer reads first come from the batch commit, once each, in path order; the name of the batch branch is not known in the clone", () => {
    const world = new World({ "readme.txt": "start\n", [CONFIG]: WITH_MODEL });
    const { work } = withDevelop(world);
    world.commit(work, { ".github/workflows/ci.yml": "one\n", CODEOWNERS: "* @someone\n" }, "land T-2");
    const tip = world.commit(work, { ".github/workflows/ci.yml": "two\n", "t-3.txt": "ticket 3\n" }, "land T-3");
    expect(world.run(work, "pushBatch", first).status).toBe(0);
    world.commit(work, { "docs/CODEOWNERS": "* @someone\n" }, "land T-4 after the batch");
    expect(world.run(work, "readFirst", { "<batch tip>": tip })).toEqual({ status: 0, out: ".github/workflows/ci.yml\nCODEOWNERS" });
    expect(world.run(work, "readFirst", { "<batch tip>": "grugops/batch-1" }).status).not.toBe(0);
  });

  it("the search for a landing over the batch tip finds the landing the batch holds, not a later one", () => {
    const world = new World();
    const { work } = withDevelop(world);
    const landing = (n: number): string => {
      world.commit(work, { [`.grugops/context/T-2/notes/landing-${n}.md`]: `Landing: T-2 ${"a".repeat(40)}\n` }, `land T-2, time ${n}`);
      return world.at(work, "develop");
    };
    const tip = landing(1);
    const second = landing(2);
    const overTip = COMMANDS.newestLanding.text.replace("refs/heads/<target> refs/remotes/<remote>/<target>", "<batch tip>");
    expect(world.ask(work, ...argsOf(overTip, { "<ID>": "T-2", "<batch tip>": tip })).out).toBe(tip);
    expect(world.run(work, "newestLanding", { "<ID>": "T-2" }).out).toBe(second);
  });

  it("a ticket merged on the host while the batch was open: the second branch check before the fast-forward keeps both `develop` branches together, the other order sets them apart", () => {
    const world = new World();
    const { work } = withDevelop(world);
    expect(world.run(work, "pushBatch", first).status).toBe(0);
    const other = world.clone("other", "-b", "develop");
    const onHost = world.commit(other, { "t-2.txt": "ticket 2\n" }, "merge T-2 on the host");
    expect(world.run(other, "pushTarget").status).toBe(0);
    const human = world.clone("human");
    world.git(human, "merge", "-q", "--no-ff", "-m", "merge batch 1", "origin/grugops/batch-1");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);
    expect(world.run(work, "fetchTarget").status).toBe(0);

    // The other order, on a copy of the branch.
    world.git(work, "switch", "-q", "-c", "hasty", "develop");
    expect(world.run(work, "forwardHere").status).toBe(0);
    expect(world.run(work, "targetInStep", { "<target>": "develop" }).status).toBe(1);
    for (const [a, b] of [["origin/develop", "hasty"], ["hasty", "origin/develop"]] as const) {
      expect(world.ask(work, "merge-base", "--is-ancestor", a, b).status).toBe(1);
    }

    // The order of the text: git refuses the fast-forward afterwards, and the branch stays as it is.
    world.git(work, "switch", "-q", "develop");
    expect(world.run(work, "takeTargetHere").status).toBe(0);
    expect(world.run(work, "forwardHere").status).not.toBe(0);
    expect(world.at(work, "develop")).toBe(onHost);
    expect(world.run(work, "targetInStep").status).toBe(0);
    expect(world.run(work, "baseChanged")).toEqual({ status: 0, out: "" });
  });

  it("after a squashed batch, a ticket that merges the base carries no change over `develop`, which step 8 can refuse; the human's merge joins the branches", () => {
    const world = new World({ "shared.txt": "start\n" });
    const work = world.clone("work");
    expect(world.run(work, "cut").status).toBe(0);
    const tip = world.commit(work, { "shared.txt": "ticket 1\n" }, "land T-1");
    world.firstPush(work);
    expect(world.run(work, "pushBatch", first).status).toBe(0);
    const human = world.clone("human");
    world.git(human, "merge", "-q", "--squash", "origin/grugops/batch-1");
    world.git(human, "commit", "-q", "-m", "squash batch 1");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);
    expect(world.run(work, "batchInBase", { "<batch tip>": tip }).status).toBe(1);
    expect(world.run(work, "baseChanged")).toEqual({ status: 0, out: "" });

    world.git(work, "switch", "-q", "--no-track", "-c", "grugops/ticket-to-pr-T-2", "develop");
    expect(world.ask(work, "merge", "--no-edit", "origin/main").status).toBe(0);
    expect(world.at(work, "HEAD")).not.toBe(tip);
    expect(world.ask(work, "diff", "--quiet", world.git(work, "merge-base", "develop", "HEAD"), "HEAD").status).toBe(0);

    for (const name of ["humanFetch", "humanSwitch", "humanMergeBase"] as const) expect(world.run(work, name).status, name).toBe(0);
    expect(world.run(work, "baseInTarget").status).toBe(0);
    expect(world.run(work, "pushTarget").status).toBe(0);
    expect(world.show(world.host, DEVELOP, "shared.txt")).toBe("ticket 1");
  });
});

// Plan 51-23 (2026-12-28; G-51-01 of 51-VERIFICATION.md): step 3 of Workflow 21 read the local branch before anything had taken in a
// ticket that was merged on the host. The cases do what the text of step 2 and of the daily sweep says, so they fail without it.
describe("the last ticket of an epic makes the batch due, wherever it was merged (51-23; 51-WR-02, BRANCH-04, T-51-133)", () => {
  const SWEEP = readFileSync(join(import.meta.dirname, "..", "agent-factory", "workflows", "09-daily-sweep.md"), "utf8");
  const HERE = "refs/heads/<target>";
  const ON_HOST = "refs/remotes/<remote>/<target>";
  const ON_BASE = "refs/remotes/<remote>/<pr_base>";
  type Copy = typeof HERE | typeof ON_HOST | typeof ON_BASE;
  /** The landed statuses of step 3. */
  const LANDED = ["ready-for-uat", "in-uat", "ready-to-release", "done"];
  const epicTicket = (epic: string, status: string): string => `---\nepic: ${epic}\nstatus: ${status}\n---\n## Acceptance criteria\n- it works\n`;

  /** The status of each ticket of `epic` on one copy, by the list and the read of step 3: `T-1 ready, T-2 ready-for-uat`. */
  const statuses = (world: World, cwd: string, epic: string, copy: Copy = HERE): string => {
    asWritten(["ticketsOnTarget", "ticketOnTarget"]);
    const command = (name: "ticketsOnTarget" | "ticketOnTarget", more: Readonly<Record<string, string>> = {}): string => {
      const answer = world.read(cwd, ...argsOf(COMMANDS[name].text.replace(HERE, copy), more));
      expect(answer.status, answer.out).toBe(0);
      return answer.out;
    };
    return command("ticketsOnTarget")
      .split(/\r?\n/)
      .filter((path) => path !== "")
      .map((path) => ({ path, text: command("ticketOnTarget", { "<path>": path }) }))
      .filter(({ text }) => text.includes(`\nepic: ${epic}\n`))
      .map(({ path, text }) => `${/([^/]+)\.md$/.exec(path)?.[1]} ${/^status: (.+)$/m.exec(text)?.[1]}`)
      .join(", ");
  };
  /** The tickets of `epic` that one of `copies` gives a landed status, and all of its tickets there. */
  const tickets = (world: World, cwd: string, epic: string, copies: readonly Copy[]): { readonly landed: Set<string>; readonly all: Set<string> } => {
    const rows = copies.flatMap((copy) => statuses(world, cwd, epic, copy).split(", ")).filter((row) => row !== "").map((row) => row.split(" ") as [string, string]);
    return { landed: new Set(rows.filter(([, status]) => LANDED.includes(status)).map(([id]) => id)), all: new Set(rows.map(([id]) => id)) };
  };
  /** Whether every ticket of `epic` landed. An epic that no ticket names has not. */
  const finished = (world: World, cwd: string, epic: string, copies: readonly Copy[]): boolean => {
    const { landed, all } = tickets(world, cwd, epic, copies);
    return all.size > 0 && landed.size === all.size;
  };
  /** Whether step 3 gives a reason: the epic landed, and the base does not hold each of its tickets with a landed status. */
  const isReason = (world: World, cwd: string, epic: string, copies: readonly Copy[]): boolean => {
    expect(BATCHES).toContain("When `<remote>/<pr_base>` holds each of these tickets with a landed status too, an earlier batch carried the epic. That epic is no reason for a new batch.");
    const onBase = tickets(world, cwd, epic, [ON_BASE]).landed;
    return finished(world, cwd, epic, copies) && ![...tickets(world, cwd, epic, copies).all].every((id) => onBase.has(id));
  };

  /** A clone under the model whose `develop` holds the two planned tickets of E-1, here and on the host. */
  const planned = (): { readonly world: World; readonly work: string } => {
    const { world, work } = withModel();
    world.commit(work, { [ticketFile("T-1")]: epicTicket("E-1", "ready"), [ticketFile("T-2")]: epicTicket("E-1", "ready") }, "plan E-1");
    expect(world.run(work, "pushTarget").status).toBe(0);
    return { world, work };
  };
  /** Works on a ticket on its own branch, which stays checked out, and gives it the status of a landed one. */
  const workOn = (world: World, cwd: string, id: string, epic: string): string => {
    const branch = `grugops/ticket-to-pr-${id}`;
    world.git(cwd, "switch", "-q", "--no-track", "-c", branch, "develop");
    world.commit(cwd, { [ticketFile(id)]: epicTicket(epic, "ready-for-uat"), [`${id}.txt`]: `work of ${id}\n` }, `work on ${id}`);
    return branch;
  };
  const landHere = (world: World, cwd: string, id: string, epic: string): void => {
    workOn(world, cwd, id, epic);
    land(world, cwd, id, "--squash");
  };
  /** Pushes the ticket's branch and merges its pull request on the host. A human's merge and an agent's look the same in git. */
  const mergeOnHost = (world: World, cwd: string, id: string, epic: string): void => {
    const branch = workOn(world, cwd, id, epic);
    expect(world.run(cwd, "pushTicket", { "<branch>": branch }).status).toBe(0);
    const host = world.clone(`merge-${id}`, "-b", "develop");
    world.git(host, "merge", "-q", "--squash", `origin/${branch}`);
    world.git(host, "commit", "-q", "-m", `merge the pull request of ${id}`);
    world.git(host, "push", "-q", "origin", "develop:refs/heads/develop");
  };

  /** The fetches of the base checks. */
  const fetchBoth = (world: World, cwd: string): void => {
    for (const name of ["fetchBase", "fetchTarget"] as const) expect(world.run(cwd, name).status, name).toBe(0);
  };
  /** Step 2 of Workflow 21 as its text gives it: the base checks, and the first two branch checks when it names them. */
  const step2 = (world: World, cwd: string): void => {
    fetchBoth(world, cwd);
    const text = BATCHES.split("\n").find((l) => l.startsWith("2. Run the base checks")) ?? "";
    if (!text.includes("Then run the first two branch checks.")) return;
    asWritten(["tracked", "targetInStep", "takeTargetElsewhere"]);
    expect(world.run(cwd, "tracked").out).toBe(DEVELOP);
    if (world.run(cwd, "targetInStep").status === 1) expect(world.run(cwd, "takeTargetElsewhere").status).toBe(0);
  };
  /** The copies that step 9 of the daily sweep reads after its fetch. */
  const sweepCopies = (): readonly Copy[] => (SWEEP.includes("Read the ticket files on `refs/remotes/<remote>/<target>` too.") ? [HERE, ON_HOST] : [HERE]);

  it("51-WR-02: a human or an agent merges the last ticket's own pull request on the host: after step 2 the reads of step 3 give a landed status for each ticket of the epic", () => {
    const { world, work } = planned();
    landHere(world, work, "T-1", "E-1");
    expect(world.run(work, "pushTarget").status).toBe(0);
    mergeOnHost(world, work, "T-2", "E-1");
    expect(statuses(world, work, "E-1")).toBe("T-1 ready-for-uat, T-2 ready");

    // The fetch alone changes the remote copy only. The second branch check sees the difference.
    fetchBoth(world, work);
    expect(world.run(work, "targetInStep").status).toBe(1);
    expect(statuses(world, work, "E-1")).toBe("T-1 ready-for-uat, T-2 ready");
    expect(statuses(world, work, "E-1", ON_HOST)).toBe("T-1 ready-for-uat, T-2 ready-for-uat");

    step2(world, work);
    expect(statuses(world, work, "E-1")).toBe("T-1 ready-for-uat, T-2 ready-for-uat");
    expect(isReason(world, work, "E-1", [HERE])).toBe(true);
    // The step moved the local branch only: the host keeps its commit, and no batch branch exists.
    expect(world.at(work, DEVELOP)).toBe(world.at(world.host, DEVELOP));
    expect(world.has(world.host, BATCH)).toBe(false);
  });

  it("51-WR-02: one ticket landed only in this clone and the other one only on the host: no copy alone shows the epic as finished, and the sweep, which reads both, does", () => {
    const { world, work } = planned();
    landHere(world, work, "T-1", "E-1");
    // T-2 was cut before T-1 landed here, so nothing of T-1 goes out with it.
    const other = world.clone("other", "-b", "develop");
    mergeOnHost(world, other, "T-2", "E-1");
    fetchBoth(world, work);
    expect(statuses(world, work, "E-1")).toBe("T-1 ready-for-uat, T-2 ready");
    expect(statuses(world, work, "E-1", ON_HOST)).toBe("T-1 ready, T-2 ready-for-uat");
    for (const copy of [HERE, ON_HOST] as const) expect(finished(world, work, "E-1", [copy]), copy).toBe(false);
    expect(finished(world, work, "E-1", sweepCopies())).toBe(true);
    expect(isReason(world, work, "E-1", sweepCopies())).toBe(true);
    // The workflow that the sweep leads to still stops at its second branch check: neither branch holds the other one.
    expect(world.run(work, "targetInStep").status).toBe(1);
    expect(world.run(work, "takeTargetHere").status).not.toBe(0);
  });

  it("51-WR-02: an epic that an earlier batch carried looks finished without an open batch and is no reason, and an epic that landed afterwards is one", () => {
    const { world, work } = planned();
    for (const id of ["T-1", "T-2"]) landHere(world, work, id, "E-1");
    expect(world.run(work, "pushTarget").status).toBe(0);
    expect(world.run(work, "pushBatch", { "<n>": "1" }).status).toBe(0);
    const human = world.clone("human");
    world.git(human, "merge", "-q", "--no-ff", "-m", "merge batch 1", "origin/grugops/batch-1");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    landHere(world, work, "T-3", "E-2");
    expect(world.run(work, "pushTarget").status).toBe(0);
    fetchBoth(world, work);

    expect(statuses(world, work, "E-1", ON_BASE)).toBe("T-1 ready-for-uat, T-2 ready-for-uat");
    expect(statuses(world, work, "E-2", ON_BASE)).toBe("");
    const table = ["E-1", "E-2"].map((epic) => ({
      epic,
      finished: finished(world, work, epic, sweepCopies()),
      reason: isReason(world, work, epic, sweepCopies()),
    }));
    expect(table).toEqual([
      { epic: "E-1", finished: true, reason: false },
      { epic: "E-2", finished: true, reason: true },
    ]);
  });
});

// Plan 51-23 (2026-12-28; WR-05 of 51-REVIEW.md): the user decided in 51 D-26 that a human's merge of a held ticket's own pull
// request ends the hold for the integration branch only. The looks answered that way before; the board contract did not.
describe("a human merged the own pull request of a held ticket (51-23; 51-WR-05, 51 D-26, T-51-117)", () => {
  const FROM_BASE = "refs/remotes/<remote>/<pr_base>..<push-tip>";
  const LATER = "grugops/ticket-to-pr-T-3";
  const CONTRACT = readFileSync(join(import.meta.dirname, "..", "agent-factory", "contracts", "board.md"), "utf8").replace(/\s+/g, " ");

  /** T-2 asks for its own pull request and holds the push. A human merged that pull request, and this clone took it in. */
  const merged = (): { readonly world: World; readonly work: string } => {
    const { world, work } = withModel();
    const branch = "grugops/ticket-to-pr-T-2";
    world.git(work, "switch", "-q", "--no-track", "-c", branch, "develop");
    const S = world.commit(work, { [ticketFile("T-2")]: `${ticketText("ready-for-uat", false)}\n## Delivery\nflow: pr\n${HOLD}\n`, "T-2.txt": "work of T-2\n" }, "work on T-2");
    world.commit(work, { ".grugops/context/T-2/notes/landing.md": `Landing: T-2 ${S}\n` }, "landing records of T-2");
    expect(world.run(work, "pushTicket", { "<branch>": branch }).status).toBe(0);
    const human = world.clone("human", "-b", "develop");
    world.git(human, "merge", "-q", "--no-ff", "-m", "merge the pull request of T-2", `origin/${branch}`);
    world.git(human, "push", "-q", "origin", "develop:refs/heads/develop");
    for (const name of ["fetchBase", "fetchTarget", "takeTargetElsewhere"] as const) expect(world.run(work, name).status, name).toBe(0);
    return { world, work };
  };

  it("51-WR-05: the look up to the host's `develop` finds nothing, the look up to `main` still finds the ticket, and only a human's word that covers the commit of the push releases it", () => {
    const { world, work } = merged();
    asWritten(["ticketFiles", "ticketDiff", "holdHistory", "laterLanding"]);
    const tip = { "<push-tip>": world.pushTip(work) };
    expect(heldTickets(world, work, RANGE, tip)).toEqual([]);
    expect(changedTickets(world, work, FROM_BASE, tip)).toEqual([ticketFile("T-2")]);
    expect(heldTickets(world, work, FROM_BASE, tip)).toEqual([ticketFile("T-2")]);

    // The word covers the commit that the look read. No landing of T-2 stands after it, so the ticket is not held again.
    const later = (covered: string): Answer => world.run(work, "laterLanding", { "<ID>": "T-2", "<covered-tip>": covered, ...tip });
    expect(later(tip["<push-tip>"])).toEqual({ status: 0, out: "" });
    // The merge alone is no such word: from the commit before it, the landing is a later one.
    expect(later(world.at(work, "origin/main")).out).toMatch(/^[0-9a-f]+$/);
  });

  it("51-WR-05: the board contract and the looks give one answer for each branch: the integration branch and a later ticket branch are free after the merge, a batch branch is not", () => {
    const { world, work } = merged();
    world.git(work, "switch", "-q", "--no-track", "-c", LATER, "develop");
    world.commit(work, { [ticketFile("T-3")]: ticketText("ready-for-uat", false), "T-3.txt": "work of T-3\n" }, "work on T-3");
    const look = (range: string): string => (heldTickets(world, work, range, { "<branch>": LATER }).includes(ticketFile("T-2")) ? "not pushed" : "free");
    /** The contract keeps a branch back while the remote integration branch lacks the landing, or names it for afterwards too. */
    const afterwards = CONTRACT.includes("A batch branch that carries the landing is not pushed either, also when the remote integration branch holds it.");
    const table = [
      { branch: "the integration branch", look: look(RANGE), contract: "free" },
      { branch: "a later ticket branch", look: look("refs/remotes/<remote>/<target>..<branch>"), contract: "free" },
      { branch: "a batch branch", look: look(FROM_BASE), contract: afterwards ? "not pushed" : "free" },
    ];
    expect(table.map(({ branch, look: found }) => `${branch}: ${found}`)).toEqual([
      "the integration branch: free",
      "a later ticket branch: free",
      "a batch branch: not pushed",
    ]);
    for (const { branch, look: found, contract } of table) expect(`${branch}: ${contract}`).toBe(`${branch}: ${found}`);
  });
});

// Plan 51-16 (R-51-52, R-51-10, 2026-12-27): a named human ruled that a human merges each ticket that changes a CI file
// (51-14-RULINGS.md). The cases show what the human's one command does, what git refuses, and what another way of merging
// leaves behind. What a CI file does on a host is not shown here: `UNKNOWN - verify`.
describe("a ticket that a named human merges (51-16; R-51-52, R-51-10)", () => {
  const CI_FILE = ".github/workflows/ci.yml";
  const CI_TEXT = "on: push\njobs: { t: { runs-on: ubuntu-latest, steps: [{ run: npm test }] } }\n";
  const CHECKED_OUT = "branch refs/heads/develop";

  /** A ticket on a branch cut from `target`: the reviewed commit S and the tip T with the landing records. */
  function ticketOf(world: World, cwd: string, id: string, files: Readonly<Record<string, string>>, target = "develop"): { branch: string; S: string; T: string } {
    const branch = `grugops/ticket-to-pr-${id}`;
    world.git(cwd, "switch", "-q", "--no-track", "-c", branch, target);
    const S = world.commit(cwd, files, `work on ${id}`);
    const T = world.commit(cwd, { [`.grugops/context/${id}/notes/landing.md`]: `Landing: ${id} ${S}\n` }, `landing records of ${id}`);
    return { branch, S, T };
  }

  /** The look for CI files of step 8, with B and S filled in. */
  function ciLook(world: World, cwd: string, S: string): Answer {
    const look = "git diff --name-only B S -- .github";
    expect(GATE).toContain(`\`${look}\``);
    const B = world.run(cwd, "landingBase", { T: S }).out;
    return world.read(cwd, ...argsOf(look.replace("B S", `${B} ${S}`)));
  }

  const folders = (world: World, cwd: string): string[] => world.git(cwd, "worktree", "list", "--porcelain").split(/\r?\n/);
  const onHost = (world: World, ref: string, path: string): boolean => world.has(world.host, `${ref}:${path}`);

  it("R-51-52: the file reaches the host only after the human's command and the push behind it; the command checks nothing out, and a later note does not move the branch", () => {
    const { world, work } = withModel();
    const { branch, S, T } = ticketOf(world, work, "T-2", { [CI_FILE]: CI_TEXT });
    const before = world.at(work, DEVELOP);
    expect(ciLook(world, work, S)).toEqual({ status: 0, out: CI_FILE });
    expect(onHost(world, DEVELOP, CI_FILE)).toBe(false);

    // Git takes the full id only.
    expect(world.run(work, "humanLand", { "<T>": T.slice(0, 12) }).status).not.toBe(0);
    expect(world.at(work, DEVELOP)).toBe(before);
    expect(world.run(work, "humanLand", { "<T>": T }).status).toBe(0);
    expect(world.at(work, DEVELOP)).toBe(T);
    expect(world.git(work, "branch", "--show-current")).toBe(branch);
    expect(folders(world, work)).not.toContain(CHECKED_OUT);
    expect(onHost(world, DEVELOP, CI_FILE)).toBe(false);

    const note = world.commit(work, { ".grugops/context/T-2/notes/merged.md": "T-2 merged by a named human\n" }, "note of the merge");
    expect(note).not.toBe(T);
    expect(world.at(work, DEVELOP)).toBe(T);
    expect(world.run(work, "targetInStep").status).toBe(0);
    expect(world.run(work, "pushTarget").status).toBe(0);
    expect(world.at(world.host, DEVELOP)).toBe(T);
    expect(onHost(world, DEVELOP, CI_FILE)).toBe(true);
  });

  it("R-51-52: git refuses the command when another ticket landed first; a squash gives another commit, and a merge on the branch itself leaves it checked out", () => {
    const { world, work } = withModel();
    const { branch, T } = ticketOf(world, work, "T-2", { [CI_FILE]: CI_TEXT });
    const start = world.at(work, DEVELOP);
    const first = ticketOf(world, work, "T-3", { "t-3.txt": "ticket 3\n" });
    expect(world.run(work, "humanLand", { "<T>": first.T }).status).toBe(0);
    expect(world.run(work, "humanLand", { "<T>": T }).status).toBe(1);
    expect(world.at(work, DEVELOP)).toBe(first.T);

    // The human squashes instead: the tip is another commit than the one the checks named.
    world.git(work, "switch", "-q", branch);
    land(world, work, "T-2", "--squash");
    expect(world.at(work, DEVELOP)).not.toBe(T);

    // The human switches to the branch and merges there: the tip is right, and the folder stays on the branch.
    const other = new World({ "readme.txt": "start\n", [CONFIG]: WITH_MODEL });
    const clone = withDevelop(other).work;
    const again = ticketOf(other, clone, "T-2", { [CI_FILE]: CI_TEXT });
    land(other, clone, "T-2", "--ff-only");
    expect(other.at(clone, DEVELOP)).toBe(again.T);
    expect(folders(other, clone)).toContain(CHECKED_OUT);
    // Git refuses the command too while a folder has the branch checked out.
    expect(other.run(clone, "humanLand", { "<T>": again.T }).status).not.toBe(0);
    other.git(clone, "switch", "-q", again.branch);
    expect(folders(other, clone)).not.toContain(CHECKED_OUT);
    expect(start).not.toBe(first.T);
  });

  it("R-51-52: on the pull request route the push of the ticket's own branch alone puts the file on the host, before any merge", () => {
    const { world, work } = withModel();
    const { branch, S } = ticketOf(world, work, "T-2", { [CI_FILE]: CI_TEXT });
    expect(ciLook(world, work, S).out).toBe(CI_FILE);
    expect(world.has(world.host, `refs/heads/${branch}`)).toBe(false);
    expect(world.run(work, "pushTicket", { "<branch>": branch }).status).toBe(0);
    expect(onHost(world, `refs/heads/${branch}`, CI_FILE)).toBe(true);
    expect(onHost(world, DEVELOP, CI_FILE)).toBe(false);
  });

  it("R-51-52: a known limit: the look does not print a changed script that a CI file on the branch already calls", () => {
    const world = new World({ "readme.txt": "start\n", [CONFIG]: WITH_MODEL, [CI_FILE]: CI_TEXT, "package.json": '{"scripts":{"test":"vitest"}}\n' });
    const { work } = withDevelop(world);
    const { S } = ticketOf(world, work, "T-2", { "package.json": '{"scripts":{"test":"gh pr merge 1"}}\n' });
    expect(world.show(work, S, CI_FILE)).toContain("npm test");
    expect(ciLook(world, work, S)).toEqual({ status: 0, out: "" });
  });

  it("R-51-10: without the model, a ticket that asks for a human merger lands on `main` by the human's one command", () => {
    const trunk = `${JSON.stringify({ delivery: { flow: "local-main", merger: "agent" } }, null, 2)}\n`;
    const world = new World({ "readme.txt": "start\n", [CONFIG]: trunk });
    const work = world.clone("work");
    expect(lookup(world, work).status).toBe(1);
    const file = ticketFile("T-1");
    const { branch, T } = ticketOf(world, work, "T-1", { [file]: `${ticketText("ready-for-uat", false)}\n## Delivery\nmerger: human\n`, "t-1.txt": "ticket 1\n" }, "main");
    const before = world.at(world.host, MAIN);
    expect(world.run(work, "humanLand", { "<T>": T, "<target>": "main" }).status).toBe(0);
    expect(world.at(work, MAIN)).toBe(T);
    expect(world.show(work, MAIN, file)).toContain("merger: human");
    expect(world.git(work, "branch", "--show-current")).toBe(branch);
    expect(world.at(world.host, MAIN)).toBe(before);
  });
});

// Plan 51-16 (R-51-18, 2026-12-27): the settings file with the ask rules works in every checkout that holds it, so a ticket
// that changes it lands before a human reads the batch. That no agent lands such a ticket is planner assumption PA-11, which
// is open.
describe("a ticket that changes what asks the human (51-16; R-51-18)", () => {
  const SETTINGS = ".claude/settings.json";
  const rule = (kind: "ask" | "allow"): string => `${JSON.stringify({ permissions: { [kind]: ["Bash(gh pr merge *)"] } }, null, 2)}\n`;
  const QUIET = "git diff --quiet B T -- ':(icase).claude/settings.json' ':(icase).claude/settings.local.json'";
  const BASE = "refs/remotes/<remote>/<pr_base>";

  /** A host whose `main` holds the model and the owner's ask rule, and a clone with `develop` cut from it and pushed. */
  function withAskRule(): { readonly world: World; readonly work: string } {
    const world = new World({ "readme.txt": "start\n", [CONFIG]: WITH_MODEL, [SETTINGS]: rule("ask") });
    return { world, work: withDevelop(world).work };
  }

  /** The exits of both comparisons for the tip T: against B, and against the base's own copy. */
  function compare(world: World, cwd: string, T: string): [number, number] {
    const B = world.run(cwd, "landingBase", { T }).out;
    const against = (from: string): number => world.ask(cwd, ...argsOf(QUIET.replace("B T", `${from} ${T}`))).status;
    return [against(B), against(BASE)];
  }

  const startAt = (world: World, cwd: string, id: string): void => {
    world.git(cwd, "switch", "-q", "--no-track", "-c", `grugops/ticket-to-pr-${id}`, DEVELOP);
  };

  it("R-51-18: a ticket that turns `ask` into `allow` differs from both, one that brings in the base's own version differs from B only, and any other ticket does not differ from B", () => {
    expect(GATE.includes(`\`${QUIET}\``), `Workflow 05 does not hold \`${QUIET}\``).toBe(true);
    const { world, work } = withAskRule();
    startAt(world, work, "T-2");
    expect(compare(world, work, world.commit(work, { [SETTINGS]: rule("allow") }, "work on T-2"))).toEqual([1, 1]);

    startAt(world, work, "T-3");
    expect(compare(world, work, world.commit(work, { ".claude/settings.local.json": rule("allow") }, "work on T-3"))).toEqual([1, 1]);

    // Plan 51-20 (R-51-60): another spelling of the folder is the same folder on macOS and Windows.
    startAt(world, work, "T-6");
    expect(compare(world, work, world.commit(work, { ".Claude/settings.json": rule("allow") }, "work on T-6"))).toEqual([1, 1]);

    startAt(world, work, "T-4");
    const plain = world.commit(work, { "t-4.txt": "ticket 4\n" }, "work on T-4");
    expect(compare(world, work, plain)).toEqual([0, 0]);

    // A human changes the rules on the base, through a pull request there. A ticket then merges the base.
    const human = world.clone("human");
    world.commit(human, { [SETTINGS]: `${JSON.stringify({ permissions: { ask: ["Bash(gh pr merge *)", "Bash(git push --force *)"] } }, null, 2)}\n` }, "one more ask rule");
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);
    // A ticket that does not bring the base in differs from the new base, and the comparison with B lets it through.
    expect(compare(world, work, plain)).toEqual([0, 1]);
    startAt(world, work, "T-5");
    world.git(work, "merge", "-q", "--no-edit", "refs/remotes/origin/main");
    expect(baseChanges(world, work, world.at(work, "HEAD"))).toBe("brings base changes");
    expect(compare(world, work, world.at(work, "HEAD"))).toEqual([1, 0]);

    // The same ticket with a change of its own on top is found again.
    expect(compare(world, work, world.commit(work, { [SETTINGS]: rule("allow") }, "and loosen it"))).toEqual([1, 1]);
  });

  it("R-51-18: in the order of the text `block` to `off` is looser and `notify` to `block` is not, and an absent value counts as its default", () => {
    const said = /loosens no value of `checkpoints` against B's, in the order `(\w+)`, `(\w+)`, `(\w+)`\./.exec(GATE);
    expect(said?.slice(1), "the order of the checkpoint values in Workflow 05").toEqual([...DISPOSITIONS]);
    const { world, work } = withAskRule();
    type Cells = Partial<Record<Checkpoint, Disposition>>;
    const cells = (ref: string): Cells => (JSON.parse(world.show(work, ref, CONFIG)) as { checkpoints?: Cells }).checkpoints ?? {};
    /** The checkpoints that T's copy makes looser than B's. */
    const looser = (T: string): string[] => {
      const B = world.run(work, "landingBase", { T }).out;
      return (Object.keys(CHECKPOINT_DEFAULTS) as Checkpoint[]).filter((id) => {
        const rank = (ref: string): number => DISPOSITIONS.indexOf(cells(ref)[id] ?? CHECKPOINT_DEFAULTS[id]);
        return rank(T) > rank(B);
      });
    };
    const withCells = (id: string, checkpoints: Cells): string => {
      startAt(world, work, id);
      return world.commit(work, { [CONFIG]: `${JSON.stringify({ ...SETTING, checkpoints }, null, 2)}\n` }, `work on ${id}`);
    };
    expect(looser(withCells("T-2", { protected_branch_merge: "off" }))).toEqual(["protected_branch_merge"]);
    expect(looser(withCells("T-3", { protected_branch_merge: "block", commit_to_branch: "block" }))).toEqual([]);

    // `develop` holds `notify` now. A ticket sets it back to `block`, and another one takes the line out.
    const soft = withCells("T-4", { exceed_wip_limit: "notify" });
    expect(looser(soft)).toEqual(["exceed_wip_limit"]);
    expect(world.run(work, "humanLand", { "<T>": soft }).status).toBe(0);
    expect(looser(withCells("T-5", { exceed_wip_limit: "block" }))).toEqual([]);
    expect(looser(withCells("T-6", {}))).toEqual([]);
    expect(looser(withCells("T-7", { exceed_wip_limit: "off" }))).toEqual(["exceed_wip_limit"]);
  });

  // Plan 51-25 (2026-12-28): the setup changes these files itself, because the ask rules follow the setting. The case writes them as
  // the installer would and starts no installer. Their content does not matter to git, so it is not the installer's own.
  // Re-pinned 2026-12-29, plan 51-28 (51-WR-06): `.grugops/install.json` left this case, because it never goes into a commit. The cases
  // on that file are in the describe below.
  it("51-WR-04: with the ask rules left out of the configuration's pull request they stay uncommitted and the first ticket that carries them fails the look; with them in it the folder is clean and the first ticket lands", () => {
    const FILES = [SETTINGS];
    const written = { [SETTINGS]: `${JSON.stringify({ permissions: { ask: ["Bash(gh pr merge *)", "Bash(git push * main)"] } }, null, 2)}\n` };
    const branch = "grugops/bootstrap-greenfield-1";
    /** The paths that the command of the text names, on one line, or "nothing". */
    const left = (world: World, work: string): string => {
      const answer = world.read(work, ...argsOf("git status --porcelain"));
      expect(answer.status).toBe(0);
      return answer.out.split(/\r?\n/).filter((l) => l !== "").map((l) => l.trim().replace(/^\S+\s+/, "")).join(", ") || "nothing";
    };

    /** The setup up to the pushed integration branch; the configuration's commit holds the setting and `carried`. */
    const setUp = (carried: readonly string[]): { readonly world: World; readonly work: string; readonly left: string } => {
      const world = new World({ "readme.txt": "start\n", [CONFIG]: "{}\n", [SETTINGS]: rule("ask") });
      const work = world.clone("work");
      world.git(work, "switch", "-q", "--no-track", "-c", branch, "refs/remotes/origin/main");
      for (const [path, text] of Object.entries({ [CONFIG]: WITH_MODEL, ...written })) writeFileSync(join(work, ...path.split("/")), text);
      expect(left(world, work)).toBe([SETTINGS, CONFIG].join(", "));
      world.git(work, "add", "--", CONFIG, ...carried);
      world.git(work, "commit", "-q", "-m", "chore: set the branching model");
      const uncommitted = left(world, work);

      expect(world.run(work, "pushTicket", { "<branch>": branch }).status).toBe(0);
      const human = world.clone("human");
      world.git(human, "merge", "-q", "--no-ff", "-m", "merge the configuration", `origin/${branch}`);
      world.git(human, "push", "-q", "origin", "main:refs/heads/main");
      expect(world.run(work, "fetchBase").status).toBe(0);
      const cut = world.run(work, "cut");
      expect(cut.status, cut.out).toBe(0);
      world.firstPush(work);
      expect(left(world, work), "the merge and the setup change nothing in the folder").toBe(uncommitted);
      return { world, work, left: uncommitted };
    };

    // Left out: the status of the first ticket is not empty, and a commit that takes the files in is a change of the ask rules.
    const without = setUp([]);
    expect(without.left).toBe(FILES.join(", "));
    startAt(without.world, without.work, "T-1");
    expect(left(without.world, without.work)).toBe(FILES.join(", "));
    expect(compare(without.world, without.work, without.world.commit(without.work, { ...written, "t-1.txt": "ticket 1\n" }, "work on T-1"))).toEqual([1, 1]);

    // The files that the text of today puts into that commit.
    const text = SETUP.split("\n").filter((l) => l.startsWith("   **Then the configuration.**")).join("\n");
    const named = setUp(FILES.filter((file) => text.includes(`\`${file}\``)));
    expect(named.left, "files of the installer that no commit holds after the configuration's own one").toBe("nothing");
    const { world, work } = named;
    startAt(world, work, "T-1");
    const T = world.commit(work, { "t-1.txt": "ticket 1\n" }, "work on T-1");
    expect(left(world, work)).toBe("nothing");
    expect(compare(world, work, T)).toEqual([0, 0]);
    land(world, work, "T-1", "--squash");
    expect(world.run(work, "pushTarget").status).toBe(0);
    expect(world.show(world.host, DEVELOP, "t-1.txt")).toBe("ticket 1");
    for (const file of FILES) expect(world.show(world.host, DEVELOP, file), file).toBe(world.show(world.host, MAIN, file));
  });
});

// Plan 51-28 (2026-12-29; WR-06 of 51-REVIEW.md): the installer's record holds the paths of one machine. The cases write it by hand
// and start no installer. Two states have no case: a `.grugops` that is a link, for which the question exits 128, and a rule that only
// one machine has, which another clone does not know. 51-GAP-FIXES.md names both.
// Plan 51-31 (2026-12-30): the text on the record stands in a paragraph of its own, which holds after every answer. The cases of plan
// 51-28 read it there.
describe("the installer's record stays out of git (51-28; 51-WR-06, BRANCH-09, T-51-145 to T-51-147, T-51-157)", () => {
  const RECORD = ".grugops/install.json";
  const SETTINGS = ".claude/settings.json";
  const IGNORE = ".gitignore";
  const guard = "grugops/bootstrap-greenfield-1";
  const askRule = (rule: string): string => `${JSON.stringify({ permissions: { ask: [rule] } }, null, 2)}\n`;
  const recordOf = (person: string, more = ""): string => `{ "target": "/home/${person}/work"${more} }\n`;
  const put = (dir: string, path: string, text: string): void => {
    mkdirSync(dirname(join(dir, ...path.split("/"))), { recursive: true });
    writeFileSync(join(dir, ...path.split("/")), text);
  };
  const textOf = (dir: string, path: string): string => readFileSync(join(dir, ...path.split("/")), "utf8");
  /** What `git status --porcelain` prints, on one line, or "nothing". */
  const status = (world: World, dir: string): string => {
    const answer = world.read(dir, ...argsOf(COMMANDS.uncommitted.text));
    expect(answer.status).toBe(0);
    return answer.out.split(/\r?\n/).filter((l) => l !== "").map((l) => l.trim()).join("; ") || "nothing";
  };

  /** A host whose `main` holds `base`, and a clone on a branch cut from it, after the setting and the second run of the installer. */
  const configured = (base: Readonly<Record<string, string>>, record = recordOf("a")): { readonly world: World; readonly work: string } => {
    const world = new World({ "readme.txt": "start\n", ...base });
    const work = world.clone("work");
    world.git(work, "switch", "-q", "--no-track", "-c", guard, "refs/remotes/origin/main");
    for (const [path, text] of Object.entries({ [CONFIG]: WITH_MODEL, [SETTINGS]: askRule("Bash(git push * main)"), [RECORD]: record })) put(work, path, text);
    return { world, work };
  };
  const INSTALLED = { [CONFIG]: "{}\n", [SETTINGS]: askRule("Bash(gh pr merge *)") } as const;

  /** Commits what the folder holds and no commit does, as far as git does not ignore it. */
  const commitAll = (world: World, work: string): void => {
    const paths = world.git(work, "ls-files", "--modified", "--others", "--exclude-standard").split(/\r?\n/).filter((l) => l !== "");
    if (paths.length > 0) world.git(work, "add", "--", ...paths);
    world.git(work, "commit", "-q", "-m", "chore: set the branching model");
  };

  /** The setup's commit: what the folder holds and no commit does, without the record, as both `## Commit` sections say. */
  const commitSetup = (world: World, work: string): void => {
    const paths = world.git(work, "ls-files", "--modified", "--others", "--exclude-standard").split(/\r?\n/).filter((l) => l !== "" && l !== RECORD);
    world.git(work, "add", "--", ...paths);
    world.git(work, "commit", "-q", "-m", "chore: set the factory up");
  };

  /** The paragraph of Workflow 00 that opens with `title`, or an empty text. */
  const paragraphOf = (title: string): string => SETUP.split(/\r?\n/).find((l) => l.startsWith(`   **${title}**`)) ?? "";
  /** The paragraph that settles the record before a commit, after every answer. */
  const ABOUT_RECORD = "The installer's record.";

  /**
   * The part of that paragraph on a file that git names: a file that is staged only leaves the index, and a staged change of a
   * committed one is taken back. The question on `HEAD` and the condition of each command come from the text. True means that git
   * tracks the file, so the paragraph leaves it tracked.
   */
  const unstage = (world: World, work: string, did: string[]): boolean => {
    const about = paragraphOf(ABOUT_RECORD);
    const inIndex = world.run(work, "recordTracked").out !== "";
    if (!about.includes("It also prints a file that is only staged, and git does not track that one yet.")) return inIndex;

    const question = /`(git ls-tree [^`]+)` prints nothing then, or `HEAD` has no commit\. Run `([^`]+)`/.exec(about);
    const takeBack = /(When [^,.]+), `(git restore [^`]+)` takes a staged change back/.exec(about);
    if (question === null || takeBack === null) throw new Error("the paragraph has no way out for a staged file");
    const [, ask, takeOut] = question as unknown as [string, string, string];
    const [, when, restore] = takeBack as unknown as [string, string, string];
    const head = world.read(work, ...argsOf(ask));
    if (head.status !== 0) expect([head.status, world.run(work, "headHasCommit").status], "no exit but the one without a commit").toEqual([128, 1]);
    const inHead = head.status === 0 && head.out !== "";
    // "then" is the state of the sentence before it: `git ls-files` prints the file.
    if (inIndex && !inHead) {
      expect(world.run(work, "unstageRecord").status, takeOut).toBe(0);
      expect(argsOf(takeOut)).toEqual(argsOf(COMMANDS.unstageRecord.text));
      did.push("unstaged");
    }
    const conditions: Readonly<Record<string, boolean>> = { "When both commands print it": inIndex && inHead, "When `HEAD` holds the file": inHead };
    const holdsNow = conditions[when];
    if (holdsNow === undefined) throw new Error(`the case does not know the condition "${when}"`);
    if (holdsNow) {
      const change = world.git(work, "diff", "--cached", "--name-only", "--", RECORD) !== "";
      expect(world.ask(work, ...argsOf(restore)).status, restore).toBe(0);
      if (change) did.push("change taken back");
    }
    return world.run(work, "recordTracked").out !== "";
  };

  /**
   * That paragraph, step by step, with the line it names. It takes a tracked record out of nothing. The answer is what was done, and
   * whether the text allows a commit now.
   */
  const settle = (world: World, work: string): { readonly did: readonly string[]; readonly mayCommit: boolean } => {
    asWritten(["recordTracked", "recordIgnored"]);
    const line = /On exit `1`, add the line `([^`]+)` to `\.gitignore`, outside the block/.exec(paragraphOf(ABOUT_RECORD))?.[1] ?? "";
    expect(line, "the line that the paragraph on the installer's record adds").not.toBe("");
    // Which files the paragraph is about stands in its own sentence. A staged removal is no staged file.
    const skip = /Skip the rest when the file is ([^.]+)\./.exec(paragraphOf(ABOUT_RECORD))?.[1];
    const here = existsSync(join(work, ...RECORD.split("/")));
    const isStaged = world.git(work, "diff", "--cached", "--name-only", "--diff-filter=d", "--", RECORD) !== "";
    const skips: Readonly<Record<string, boolean>> = { "not here": !here, "neither here nor staged": !here && !isStaged };
    if (skip === undefined || skips[skip] === undefined) throw new Error(`the case does not know when the paragraph is skipped: "${skip}"`);
    if (skips[skip]) return { did: ["no file"], mayCommit: true };
    const did: string[] = [];
    if (unstage(world, work, did)) return { did: [...did, "left tracked"], mayCommit: true };
    const ignored = (): number => {
      const exit = world.run(work, "recordIgnored").status;
      did.push(`question ${exit}`);
      return exit;
    };
    let exit = ignored();
    if (exit === 1) {
      appendFileSync(join(work, IGNORE), `${line}\n`);
      did.push("line added");
      exit = ignored();
    }
    return { did, mayCommit: exit === 0 };
  };

  /**
   * The look at the index before a commit, with the command of the commit convention. An empty answer lets the commit through, and
   * so does a convention without that command.
   */
  const indexLook = (world: World, dir: string): string => {
    const command = /Before each commit, run `(git diff [^`]+)`\./.exec(CONVENTION)?.[1];
    return command === undefined ? "" : world.git(dir, ...argsOf(command));
  };

  /**
   * "Then the configuration" of Workflow 00, after answer 3: a tracked record leaves the index there, and then the paragraph above
   * holds again. The commit is made only after exit 0 of the question.
   */
  const keepOut = (world: World, work: string): { readonly did: string; readonly committed: boolean } => {
    const tracked = world.run(work, "recordTracked").out !== "";
    if (tracked) {
      asWritten(["untrackRecord"]);
      expect(world.run(work, "untrackRecord").status).toBe(0);
    }
    const { did, mayCommit } = settle(world, work);
    if (mayCommit) commitAll(world, work);
    return { did: [...(tracked ? ["untracked"] : []), ...did].join(", "), committed: mayCommit };
  };

  /** After the commit: the folder is clean, the record is here with its text, git ignores it, and the commit does not hold it. */
  const isOut = (world: World, work: string, record = recordOf("a")): void => {
    expect(status(world, work)).toBe("nothing");
    expect(textOf(work, RECORD)).toBe(record);
    expect(world.run(work, "recordIgnored").status).toBe(0);
    expect(world.git(work, "ls-tree", "-r", "--name-only", "HEAD", "--", RECORD)).toBe("");
    for (const path of [CONFIG, SETTINGS]) expect(world.git(work, "ls-tree", "-r", "--name-only", "HEAD", "--", path)).toBe(path);
  };

  /** The pull request with the setting, which a human merges into the base. */
  const mergeSetting = (world: World, work: string): void => {
    expect(world.run(work, "pushTicket", { "<branch>": guard }).status).toBe(0);
    const human = world.clone("human");
    world.git(human, "merge", "-q", "--no-ff", "-m", "merge the configuration", `origin/${guard}`);
    world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    expect(world.run(work, "fetchBase").status).toBe(0);
  };
  /** The rest of the setup: that pull request, the integration branch cut from the base, and its first push. */
  const finish = (world: World, work: string): void => {
    mergeSetting(world, work);
    const cut = world.run(work, "cut");
    expect(cut.status, cut.out).toBe(0);
    world.firstPush(work);
  };
  /** No branch of the host holds the record. */
  const hostIsClean = (world: World): void => {
    for (const ref of [MAIN, DEVELOP]) expect(world.git(world.host, "ls-tree", "-r", "--name-only", ref, "--", RECORD), ref).toBe("");
  };
  /** A ticket's branch and its landing; Workflow 05 step 8 wants the status before it to print nothing. */
  const ticketLands = (world: World, dir: string, id: string): void => {
    world.git(dir, "switch", "-q", "--no-track", "-c", `grugops/ticket-to-pr-${id}`, DEVELOP);
    world.commit(dir, { [`${id}.txt`]: `work of ${id}\n` }, `work on ${id}`);
    expect(status(world, dir)).toBe("nothing");
    land(world, dir, id, "--squash");
    expect(world.run(dir, "pushTarget").status).toBe(0);
    expect(world.show(world.host, DEVELOP, `${id}.txt`)).toBe(`work of ${id}`);
  };

  // The helpers of plan 51-30 follow `## Setup` of Workflow 21 step by step. Plan 51-31 moved them out of its describe unchanged.
  type Files = Readonly<Record<string, string>>;
  const BASE = "refs/remotes/origin/main";
  const ON_REMOTE = "refs/remotes/origin/develop";
  const OLD_RECORD: Files = { [RECORD]: recordOf("old") };
  const OWN: Files = { "own.txt": "work from before the model\n" };

  interface Before {
    /** Whether the base tracked the record until the setup took it out. */
    readonly onBase?: boolean;
    /** The commits of its own that `develop` has on the host. */
    readonly own?: readonly Files[];
    /** Whether the setup added the ignore line for the record. */
    readonly line?: boolean;
    /** What the person did in their clone before the setup. */
    readonly first?: (world: World, work: string) => void;
  }

  /** A host with a `develop` from before the model, and a clone whose setting a human merged into the base. The clone is on the branch of the setting. */
  const existing = ({ onBase = false, own = [], line = true, first }: Before): { readonly world: World; readonly work: string } => {
    const world = new World({ "readme.txt": "start\n", ...INSTALLED, ...(onBase ? OLD_RECORD : {}) });
    const old = world.clone("old");
    world.git(old, "switch", "-q", "--no-track", "-c", "develop", BASE);
    for (const files of own) world.commit(old, files, "work from before the model");
    world.git(old, "push", "-q", "origin", `develop:${DEVELOP}`);
    const work = world.clone("work");
    first?.(world, work);
    world.git(work, "switch", "-q", "--no-track", "-c", guard, BASE);
    for (const [path, text] of Object.entries({ [CONFIG]: WITH_MODEL, [SETTINGS]: askRule("Bash(git push * main)"), [RECORD]: recordOf("a") })) put(work, path, text);
    if (line) {
      expect(keepOut(world, work).committed).toBe(true);
    } else {
      world.git(work, "add", "--", CONFIG, SETTINGS);
      world.git(work, "commit", "-q", "-m", "chore: set the branching model");
    }
    mergeSetting(world, work);
    return { world, work };
  };

  /** The question of the text: whether the branch `ref` tracks the record. */
  const tracks = (world: World, cwd: string, ref: string): boolean => {
    const answer = world.read(cwd, ...argsOf(COMMANDS.recordAt.text, { "<ref>": ref }));
    expect(answer.status, ref).toBe(0);
    expect(["", RECORD], ref).toContain(answer.out);
    return answer.out !== "";
  };

  /** Moves the person's file out of the repository for the time of `act`, and puts it back. */
  const aside = (world: World, dir: string, act: () => void): void => {
    const file = join(dir, ...RECORD.split("/"));
    const away = join(world.base, "aside.json");
    renameSync(file, away);
    act();
    mkdirSync(dirname(file), { recursive: true });
    renameSync(away, file);
  };
  /** Both fetches of Workflow 05 step 7. The one of `develop` runs only when the remote has that branch. */
  const fetchBoth = (world: World, work: string): void => {
    expect(world.run(work, "fetchBase").status).toBe(0);
    const there = world.run(work, "askTarget").status;
    expect([0, 2]).toContain(there);
    if (there === 0) expect(world.run(work, "fetchTarget").status).toBe(0);
  };
  /** The way off a branch that tracks the record. */
  const leave = (world: World, dir: string): void => {
    asWritten(["leaveForBase"]);
    aside(world, dir, () => expect(world.run(dir, "leaveForBase").status).toBe(0));
  };

  /**
   * The agent's part of `## Setup`, from the fetch to the look whether the human sync is due. `named` holds the branches that the
   * question named before anything moved, `apart` is case (c), and `due` is case (d).
   */
  const upToTheSync = (world: World, work: string): { readonly named: readonly string[]; readonly apart: boolean; readonly due: boolean } => {
    asWritten(["recordAt", "cutFromRemote", "baseInTarget", "forwardElsewhere"]);
    fetchBoth(world, work);
    const named = ["HEAD", BASE, DEVELOP, ON_REMOTE].filter((ref) => world.has(work, ref) && tracks(world, work, ref));
    expect(named, "the file left the base first").not.toContain(BASE);
    const targetHere = world.ask(work, "symbolic-ref", "--quiet", "HEAD").out === DEVELOP;
    if (named.includes("HEAD") || (targetHere && named.length > 0)) leave(world, work);

    if (!world.has(work, DEVELOP)) expect(world.run(work, "cutFromRemote").status).toBe(0);
    const apart = world.run(work, "targetInStep").status !== 0 && world.run(work, "takeTargetElsewhere").status !== 0;
    if (world.run(work, "baseInTarget").status === 1) world.run(work, "forwardElsewhere");
    return { named, apart, due: tracks(world, work, DEVELOP) || (apart && tracks(world, work, ON_REMOTE)) };
  };

  /** The human's commands of case (d), with the merge of case (c) when it holds. `conflict` says that the last merge stops on the setting. */
  const humanTakesItOut = (world: World, work: string, { apart = false, conflict = false } = {}): "by the two commands" | "by the merge" => {
    asWritten(["humanFetch", "humanOpenTarget", "humanMergeTarget", "humanStillTracked", "humanTakeOut", "humanCommitTakeOut", "humanMergeBase", "humanCloseFolder", "humanTakeTheirs"]);
    const names = { "<folder>": join(world.base, "sync") };
    const folder = names["<folder>"];
    const runs = (cwd: string, name: CommandName): void => {
      const answer = world.run(cwd, name, names);
      expect(answer.status, `${name}: ${answer.out}`).toBe(0);
    };
    runs(work, "humanFetch");
    runs(work, "humanOpenTarget");
    if (apart) runs(folder, "humanMergeTarget");
    const still = world.run(folder, "humanStillTracked");
    expect(still.status).toBe(0);
    if (still.out !== "") {
      runs(folder, "humanTakeOut");
      runs(folder, "humanCommitTakeOut");
    }
    if (conflict) {
      expect(world.run(folder, "humanMergeBase").status).not.toBe(0);
      expect(world.git(folder, "diff", "--name-only", "--diff-filter=U")).toBe(CONFIG);
      runs(folder, "humanTakeTheirs");
      world.git(folder, "add", "--", CONFIG);
      world.git(folder, "commit", "-q", "--no-edit");
    } else {
      runs(folder, "humanMergeBase");
    }
    runs(work, "humanCloseFolder");
    expect(existsSync(folder), "the new folder is gone").toBe(false);
    return still.out === "" ? "by the merge" : "by the two commands";
  };

  /** The agent's checks after it, and the push. Then neither branch of the host holds the record, and no folder has `develop` checked out. */
  const checksAndPush = (world: World, work: string): void => {
    fetchBoth(world, work);
    for (const name of ["baseInTarget", "targetInStep"] as const) expect(world.run(work, name).status, name).toBe(0);
    expect(world.show(work, DEVELOP, CONFIG)).toBe(world.show(work, BASE, CONFIG));
    expect(BATCHES.includes("`refs/heads/<target>` no longer prints the record's name."), "Workflow 21 asks again after the human").toBe(true);
    expect(tracks(world, work, DEVELOP)).toBe(false);
    expect(world.git(work, "worktree", "list", "--porcelain").split(/\r?\n/)).not.toContain(`branch ${DEVELOP}`);
    world.firstPush(work);
    hostIsClean(world);
  };
  /** The person's file has the text it had at the start, and the folder is clean. */
  const kept = (world: World, dir: string, record = recordOf("a")): void => {
    expect(textOf(dir, RECORD)).toBe(record);
    expect(status(world, dir)).toBe("nothing");
  };
  /** The first ticket after the setup, cut and landed in this folder. */
  const firstTicket = (world: World, dir: string, record = recordOf("a")): void => {
    ticketLands(world, dir, "T-1");
    kept(world, dir, record);
    hostIsClean(world);
  };

  // Plan 51-34 moved these five out of the describe of plan 51-31 unchanged.
  /** The person's file has this text after `step`. */
  const holdsText = (dir: string, text: string, step: string): void => {
    expect(existsSync(join(dir, ...RECORD.split("/"))) ? textOf(dir, RECORD) : "the file is gone", step).toBe(text);
  };
  /** Runs git, wants exit 0, and compares the person's file after it. */
  const watched = (world: World, dir: string, text: string, ...args: string[]): void => {
    const answer = world.ask(dir, ...args);
    expect(answer.status, `git ${args.join(" ")}: ${answer.out}`).toBe(0);
    holdsText(dir, text, `git ${args.join(" ")}`);
  };
  const STYLES = {
    ff: [["merge", "-q", "--ff-only"]],
    squash: [["merge", "-q", "--squash"], ["commit", "-q", "-m", "land the ticket"]],
    merge: [["merge", "-q", "--no-ff", "-m", "land the ticket"]],
  } as const;
  type Style = keyof typeof STYLES;
  /** The landing of the ticket that is checked out on the local `target`. The person's file is compared after each command. */
  const landWatched = (world: World, dir: string, target: string, style: Style, text: string): void => {
    const tip = world.at(dir, "HEAD");
    watched(world, dir, text, "switch", "-q", target);
    const [first, ...rest] = STYLES[style];
    watched(world, dir, text, ...first, tip);
    for (const args of rest) watched(world, dir, text, ...args);
  };

  // Plan 51-34 (2026-12-30; T-51-175 of 51-SECURITY.md): a branch from before the setup still tracks the record. These helpers follow the
  // paragraph on it in Workflow 05 step 7 sentence by sentence, and the person's file is compared after each command. Without the
  // paragraph they do what the older text says: a plain switch, and `target` taken in where the branch is. That the agent takes such a
  // branch through a new folder itself (PA-30), and that it takes the file out of a ticket that committed it (PA-31), are planner's
  // readings. Both are open.
  const ABOUT_OLDER = "An older branch that still tracks the installer's record.";
  /** What the text says for each move of the agent. A sentence that is missing or worded in another way stops the case. */
  const OLDER = {
    first: "So ask first, before the main checkout opens an existing branch or a ticket's branch that you cut.",
    exits: "Each prints the name when its side tracks the file, and any exit but `0` is a stop.",
    start: "For a cut, also with `git switch -C`, it is the start.",
    leave: "When only the checkout tracks it, commit the open work without that file. Then move the file out of the repository, run `git switch --detach <ref>`, and put the file back.",
    folder: "When only `<ref>` tracks it, work in a new folder outside the repository, with `git worktree add <folder> <branch>`. For a new branch, that is `git worktree add -b <branch> <folder> <ref>`.",
    compare: "In such a folder, and when the gate reaches this step, compare `refs/heads/<target>` and the ticket's branch with the second command.",
    takeIn: "When only the branch tracks the file, take `target` into it in such a folder or in the ticket's own worktree.",
    leaveFirst: "When the main checkout holds the branch, leave it first as above, with `refs/heads/<target>` as `<ref>`.",
    out: "When git stops on that file, or the branch still tracks it afterwards, run `git rm .grugops/install.json` and commit, or continue the rebase.",
    end: "Once the branch no longer tracks it, remove a folder you made with `git worktree remove <folder>`, and open the branch in the main checkout.",
    own: "A ticket's own worktree keeps its branch.",
  } as const;
  type How = "merge" | "rebase";
  interface OlderOptions {
    /** The text of the person's file, which stays the same from here on. */
    readonly text?: string;
    /** The branch that tickets land on. */
    readonly target?: string;
    /** The kit's folder below the top folder, when it is not the top folder itself. */
    readonly sub?: string;
  }

  /** An agent whose main checkout is `dir`, the folder with the person's record. */
  const agentIn = (world: World, dir: string, { text = recordOf("a"), target = "develop", sub = "." }: OlderOptions = {}) => {
    const about = GATE.split(/\r?\n/).find((l) => l.startsWith(`   **${ABOUT_OLDER}**`)) ?? "";
    const says = (part: keyof typeof OLDER): void => {
      if (!about.includes(OLDER[part])) throw new Error(`Workflow 05 does not say "${OLDER[part]}"`);
    };
    const landing = `refs/heads/${target}`;
    const did: string[] = [];
    const folders = new Map<string, string>();
    let made = 0;

    const answer = (cwd: string, args: readonly string[]): Answer => {
      const got = world.ask(cwd, ...args);
      holdsText(dir, text, `git ${args.join(" ")}`);
      return got;
    };
    const wants0 = (cwd: string, ...args: string[]): void => {
      const got = answer(cwd, args);
      expect(got.status, `git ${args.join(" ")}: ${got.out}`).toBe(0);
    };
    const runs = (cwd: string, name: CommandName, more: Readonly<Record<string, string>> = {}): void => {
      asWritten([name]);
      wants0(cwd, ...argsOf(COMMANDS[name].text, { "<target>": target, ...more }));
    };
    const checkedOut = (): string => world.ask(dir, "symbolic-ref", "--quiet", "--short", "HEAD").out;

    /** The two questions, with the commands that the text gives. Any exit but `0` is a stop. */
    const commands = /Run `(git [^`]+)` and `(git [^`]+)`\. `<ref>` is the full name of the existing branch, local or remote\./.exec(about);
    const prints = (cwd: string, which: 1 | 2, ref = ""): boolean => {
      says("exits");
      const command = commands?.[which];
      if (command === undefined) throw new Error("Workflow 05 does not name the two questions");
      const got = world.read(cwd, ...argsOf(command, { "<ref>": ref }));
      holdsText(dir, text, command);
      if (got.status !== 0) throw new Error(`a stop: \`${command}\` exits ${got.status}, with "${ref}" as <ref>`);
      return got.out !== "";
    };

    /** The look of the commit convention before a commit, and its way out. */
    const look = (cwd: string): void => {
      if (indexLook(world, cwd) === "") return;
      did.push("the look named the file");
      // The ignore line that the way out can add goes into the same commit.
      if (settle(world, cwd).did.includes("line added")) world.git(cwd, "add", "--", IGNORE);
      holdsText(dir, text, "the way out of the look");
      expect(indexLook(world, cwd)).toBe("");
    };
    /** The open work goes into a commit on its branch, or on a new working branch where section (a) of the convention wants one. */
    const commitOpenWork = (): void => {
      const paths = world.git(dir, "ls-files", "--modified", "--others", "--exclude-standard").split(/\r?\n/).filter((l) => l !== "" && l !== RECORD);
      if (paths.length === 0) return;
      if (["", "main", target].includes(checkedOut())) wants0(dir, "switch", "-q", "-c", "grugops/open-work");
      world.git(dir, "add", "--", ...paths);
      look(dir);
      wants0(dir, "commit", "-q", "-m", "the open work");
      did.push("open work committed");
    };
    /**
     * The way off a checkout that tracks the file. Git removes the folder `.grugops` with its last file, so `aside` makes it again where
     * the text says to put the file back.
     */
    const leaveFor = (ref: string): void => {
      says("leave");
      commitOpenWork();
      asWritten(["leaveCheckout"]);
      aside(world, dir, () => {
        const got = world.run(dir, "leaveCheckout", { "<ref>": ref });
        expect(got.status, got.out).toBe(0);
      });
      holdsText(dir, text, `git switch --detach ${ref}, with the file moved aside`);
      did.push("left the checkout");
    };
    const newFolder = (branch: string): string => {
      says("folder");
      const folder = join(world.base, `older-${++made}`);
      folders.set(branch, folder);
      did.push("new folder");
      return folder;
    };

    /** Takes the landing branch into `branch` in the folder `cwd`, with a commit for each stop. */
    const takeTargetIn = (cwd: string, branch: string, how: How): void => {
      const takeOut = (): void => {
        says("out");
        runs(cwd, "takeRecordOut");
        did.push("taken out");
      };
      let got = answer(cwd, how === "rebase" ? ["rebase", "-q", landing] : ["merge", "-q", "--no-edit", landing]);
      for (let stops = 1; got.status !== 0; stops++) {
        const stoppedOn = new Set(world.git(cwd, "diff", "--name-only", "--relative", "--diff-filter=U").split(/\r?\n/).filter((l) => l !== ""));
        if (stops > 5 || stoppedOn.size === 0) throw new Error(`the ${how} does not end: ${got.out}`);
        for (const path of stoppedOn) {
          if (path === RECORD) {
            takeOut();
          } else {
            put(cwd, path, `both, after stop ${stops}\n`);
            world.git(cwd, "add", "--", path);
          }
        }
        look(cwd);
        got = answer(cwd, how === "rebase" ? ["-c", "core.editor=true", "rebase", "--continue"] : ["commit", "-q", "--no-edit"]);
      }
      did.push(how === "rebase" ? "rebased" : "merged");
      if (about !== "" && prints(cwd, 2, `refs/heads/${branch}`)) {
        takeOut();
        look(cwd);
        wants0(cwd, "commit", "-q", "-m", "chore: stop tracking the install record");
      }
    };

    /** The comparison in the new folder and at the gate. `own` is the ticket's own worktree, which Workflow 17 made. */
    const compare = (branch: string, how: How, own?: string): void => {
      if (about === "") {
        takeTargetIn(folders.get(branch) ?? own ?? dir, branch, how);
        return;
      }
      says("compare");
      const [ofTarget, ofBranch] = [landing, `refs/heads/${branch}`].map((ref) => prints(dir, 2, ref));
      if (!ofBranch || ofTarget) return;
      says("takeIn");
      let where = folders.get(branch) ?? own;
      if (where === undefined) {
        if (checkedOut() === branch) {
          says("leaveFirst");
          leaveFor(landing);
        }
        where = newFolder(branch);
        runs(dir, "openInFolder", { "<folder>": where, "<branch>": branch });
      }
      takeTargetIn(join(where, sub), branch, how);
      if (own !== undefined && about.includes(OLDER.own)) return;
      says("end");
      if (folders.has(branch)) {
        runs(dir, "closeFolder", { "<folder>": where });
        folders.delete(branch);
        did.push("folder removed");
      }
      open(branch, how);
    };

    /** The main checkout opens the existing branch `branch`. `ref` is the remote copy when only the host has it. */
    const open = (branch: string, how: How, ref = `refs/heads/${branch}`): void => {
      if (about !== "") {
        says("first");
        const [here, there] = [prints(dir, 1), prints(dir, 2, ref)];
        if (here && !there) leaveFor(ref);
        if (!here && there) {
          runs(dir, "openInFolder", { "<folder>": newFolder(branch), "<branch>": branch });
          compare(branch, how);
          return;
        }
      }
      wants0(dir, "switch", "-q", branch);
      did.push(`opened ${branch}`);
    };

    /** Workflow 04 step 5 cuts the ticket's branch `branch` from the landing branch, or cuts it again with `git switch -C`. */
    const cut = (branch: string, name: "startTicketBranch" | "recreate" = "startTicketBranch"): void => {
      if (about !== "" && TICKET.includes("Before you cut or open a branch here, ask for the installer's record as Workflow 05 step 7 says.")) {
        says("first");
        const ref = about.includes(OLDER.start) ? landing : `refs/heads/${branch}`;
        const [here, there] = [prints(dir, 1), prints(dir, 2, ref)];
        if (here && !there) leaveFor(ref);
        if (!here && there) {
          runs(dir, "cutInFolder", { "<folder>": newFolder(branch), "<branch>": branch, "<ref>": ref });
          compare(branch, "rebase");
          return;
        }
      }
      runs(dir, name, { "<branch>": branch });
      did.push(`cut ${branch}`);
    };

    /** The gate's records and the landing in the folder `cwd`, by default the main checkout. */
    const lands = (branch: string, style: Style, cwd = dir): void => {
      put(cwd, `.grugops/context/${branch.split("/").join("-")}/1.md`, "a note of the gate\n");
      world.git(cwd, "add", "--", ".grugops");
      look(cwd);
      wants0(cwd, "commit", "-q", "-m", "chore: the gate's records");
      expect(world.git(cwd, "status", "--porcelain"), "the status before the landing").toBe("");
      if (world.ask(cwd, "merge-base", "--is-ancestor", landing, "HEAD").status !== 0) wants0(cwd, "merge", "-q", "--no-edit", landing);
      expect(world.git(cwd, "worktree", "list", "--porcelain").split(/\r?\n/), "no folder holds the landing branch").not.toContain(`branch ${landing}`);
      const tip = world.at(cwd, "HEAD");
      wants0(cwd, "switch", "-q", target);
      const [first, ...rest] = STYLES[style];
      wants0(cwd, ...first, tip);
      for (const args of rest) wants0(cwd, ...args);
      wants0(cwd, "push", "-q", "origin", `${landing}:${landing}`);
      if (target === "develop") hostIsClean(world);
    };
    return { did, folders, open, cut, compare, lands, commitOpenWork };
  };

  const OLDER_TICKET = "grugops/ticket-to-pr-T-0";
  const NEW_TICKET = "grugops/ticket-to-pr-T-9";
  interface InFlight extends Before {
    /** What the older ticket committed, one commit for each entry. */
    readonly commits?: readonly Files[];
    /** Whether the older ticket is on the host already. */
    readonly pushed?: boolean;
    /** Whether the setup is only at case (d): `develop` still tracks the record, and the human did not act yet. */
    readonly waits?: boolean;
  }
  /** A project that adopts the model while the older ticket is open. The main checkout holds the person's record, and git ignores it there. */
  const inFlight = ({ onBase = true, own = [], commits = [{ "t-0.txt": "ticket 0\n" }], pushed = false, waits = false }: InFlight = {}): { readonly world: World; readonly work: string } => {
    const { world, work } = existing({
      onBase,
      own,
      first: (w, dir) => {
        w.git(dir, "switch", "-q", "--no-track", "-c", OLDER_TICKET, BASE);
        for (const files of commits) w.commit(dir, files, "work on T-0");
        if (pushed) w.git(dir, "push", "-q", "origin", `${OLDER_TICKET}:refs/heads/${OLDER_TICKET}`);
      },
    });
    expect(upToTheSync(world, work).due).toBe(waits);
    if (!waits) checksAndPush(world, work);
    kept(world, work);
    return { world, work };
  };
  /** The main checkout stands on `branch`, as in a clone that was on it when the project took the model. `text` is null for the tracked copy. */
  const standOn = (work: string, world: World, branch: string, text: string | null): void => {
    rmSync(join(work, ...RECORD.split("/")));
    world.git(work, "switch", "-q", branch);
    if (text !== null) put(work, RECORD, text);
  };
  /** Another ticket that landed on `develop`, from a folder of its own. */
  const landedBeside = (world: World, work: string, files: Files): void => {
    const folder = join(world.base, "beside");
    world.git(work, "worktree", "add", "-q", folder, "develop");
    world.commit(folder, files, "land another ticket");
    world.git(work, "worktree", "remove", folder);
  };

  it("51-WR-06: nothing below `.grugops/` is tracked: `git status --porcelain` names the folder alone, the question about the file exits 1, and after the ignore line the commit leaves the record out", () => {
    const { world, work } = configured({ [SETTINGS]: INSTALLED[SETTINGS] });
    expect(status(world, work)).toBe(`M ${SETTINGS}; ?? .grugops/`);
    expect(status(world, work)).not.toContain(RECORD);
    expect(keepOut(world, work)).toEqual({ did: "question 1, line added, question 0", committed: true });
    isOut(world, work);
    expect(textOf(work, IGNORE)).toBe(`${RECORD}\n`);
    finish(world, work);
    hostIsClean(world);
    ticketLands(world, work, "T-1");
  });

  for (const [state, record, before] of [
    ["changed", recordOf("a", ', "rules": 2'), `M ${SETTINGS}; M ${CONFIG}; M ${RECORD}`],
    ["unchanged", recordOf("a"), `M ${SETTINGS}; M ${CONFIG}`],
  ] as const) {
    it(`51-WR-06: git tracked the record, and it is ${state}: it leaves the index and stays in the folder, and after the merge no branch of the host holds it`, () => {
      const { world, work } = configured({ ...INSTALLED, [RECORD]: recordOf("a") }, record);
      expect(status(world, work)).toBe(before);
      expect(keepOut(world, work)).toEqual({ did: "untracked, question 1, line added, question 0", committed: true });
      isOut(world, work, record);
      finish(world, work);
      expect(status(world, work)).toBe("nothing");
      expect(textOf(work, RECORD)).toBe(record);
      hostIsClean(world);
      ticketLands(world, work, "T-1");
    });
  }

  it("51-WR-06: git did not track the record beside tracked files: the question whether it does prints nothing, no `git rm` runs, and the commit leaves it out", () => {
    const { world, work } = configured(INSTALLED);
    expect(status(world, work)).toBe(`M ${SETTINGS}; M ${CONFIG}; ?? ${RECORD}`);
    expect(world.run(work, "recordTracked")).toEqual({ status: 0, out: "" });
    expect(keepOut(world, work)).toEqual({ did: "question 1, line added, question 0", committed: true });
    isOut(world, work);
    finish(world, work);
    hostIsClean(world);
    ticketLands(world, work, "T-1");
  });

  it("51-WR-06: in a second clone the record of another machine shows as changed when the setup committed it, and shows nothing when the setup kept it out; there the first ticket lands", () => {
    const old = configured(INSTALLED);
    commitAll(old.world, old.work);
    finish(old.world, old.work);
    const colleague = old.world.clone("second");
    put(colleague, RECORD, recordOf("b"));
    expect(status(old.world, colleague)).toBe(`M ${RECORD}`);

    const { world, work } = configured(INSTALLED);
    expect(keepOut(world, work).committed).toBe(true);
    finish(world, work);
    const second = world.clone("second");
    expect(existsSync(join(second, ...RECORD.split("/")))).toBe(false);
    put(second, RECORD, recordOf("b"));
    expect(status(world, second)).toBe("nothing");
    for (const name of ["makeTarget", "setUpstream"] as const) expect(world.run(second, name).status).toBe(0);
    ticketLands(world, second, "T-1");
    hostIsClean(world);
  });

  it("51-WR-06: a repository that ignores the record already: no line is added, also when git tracks the file beside that rule, and the first ticket lands", () => {
    const rule = `# our own\n${RECORD}\n`;
    const plain = configured({ ...INSTALLED, [IGNORE]: rule });
    expect(keepOut(plain.world, plain.work)).toEqual({ did: "question 0", committed: true });

    // The file is written before the rule, so git takes it in. Git calls no tracked file ignored.
    const both = configured({ ...INSTALLED, [RECORD]: recordOf("a"), [IGNORE]: rule });
    expect(both.world.run(both.work, "recordIgnored").status).toBe(1);
    expect(keepOut(both.world, both.work)).toEqual({ did: "untracked, question 0", committed: true });

    for (const { world, work } of [plain, both]) {
      isOut(world, work);
      expect(textOf(work, IGNORE)).toBe(rule);
      finish(world, work);
      hostIsClean(world);
      ticketLands(world, work, "T-1");
    }
  });

  it("51-WR-06: a rule in `.grugops/.gitignore` takes the file back in, or `.gitignore` ends without a line break: with the line the question still exits 1, so nothing is committed", () => {
    for (const base of [
      { ...INSTALLED, ".grugops/.gitignore": "*\n!factory.config.json\n!install.json\n!.gitignore\n" },
      { ...INSTALLED, [IGNORE]: "# our own\nbuild/" },
    ]) {
      const { world, work } = configured(base);
      const before = world.at(work, "HEAD");
      expect(keepOut(world, work)).toEqual({ did: "question 1, line added, question 1", committed: false });
      expect(world.at(work, "HEAD")).toBe(before);
      expect(status(world, work)).toContain(`?? ${RECORD}`);
    }
  });

  it("51-WR-06: another clone that has the tracked copy loses it with its next pull, and git refuses that pull while the file is changed there, until it is moved aside (T-51-147)", () => {
    const { world, work } = configured({ ...INSTALLED, [RECORD]: recordOf("a") });
    const unchanged = world.clone("unchanged");
    const changed = world.clone("changed");
    put(changed, RECORD, recordOf("c"));
    expect(keepOut(world, work).committed).toBe(true);
    finish(world, work);

    const file = (dir: string): string => join(dir, ...RECORD.split("/"));
    expect(world.ask(unchanged, "pull", "-q", "--ff-only").status).toBe(0);
    expect(existsSync(file(unchanged))).toBe(false);
    put(unchanged, RECORD, recordOf("b"));
    expect(status(world, unchanged)).toBe("nothing");

    expect(world.ask(changed, "pull", "-q", "--ff-only").status).not.toBe(0);
    expect(textOf(changed, RECORD)).toBe(recordOf("c"));
    const aside = join(world.base, "aside.json");
    renameSync(file(changed), aside);
    expect(world.ask(changed, "pull", "-q", "--ff-only").status).toBe(0);
    mkdirSync(dirname(file(changed)), { recursive: true });
    renameSync(aside, file(changed));
    expect(status(world, changed)).toBe("nothing");
    expect(textOf(changed, RECORD)).toBe(recordOf("c"));
  });

  // Plan 51-30 (2026-12-30; G-51-04 of 51-VERIFICATION.md, WR-11 of 51-REVIEW.md): an integration branch from before the setup can
  // still track the record. A checkout of it in the person's folder replaces their file, and the merge of the base then deletes it. The
  // helpers follow `## Setup` of Workflow 21 step by step. That a human works in a new folder (PA-23) and that no ticket lands until
  // they are done (PA-22) are planner's readings, and both are open.
  describe("an existing integration branch that still tracks the record (51-30; 51-WR-11, G-51-04, BRANCH-05, BRANCH-09, T-51-158 to T-51-163)", () => {
    for (const [state, before] of [
      ["the base never held the record and `develop` does", { own: [OLD_RECORD, OWN] }],
      ["the base held the record too, and the setting took it out", { onBase: true, own: [OWN] }],
    ] as const) {
      it(`51-WR-11: ${state}, with a commit of its own: git refuses the fast-forward, a human takes the file out in a new folder, and the person's file stays, also when the first ticket lands`, () => {
        const { world, work } = existing(before);
        expect(upToTheSync(world, work)).toEqual({ named: [ON_REMOTE], apart: false, due: true });
        kept(world, work);
        expect(humanTakesItOut(world, work)).toBe("by the two commands");
        kept(world, work);
        checksAndPush(world, work);
        expect(world.show(world.host, DEVELOP, "own.txt"), "the older work is still there").toBe("work from before the model");
        firstTicket(world, work);
      });
    }

    it("51-WR-11: the base held the record too, and `develop` has no commit of its own: the fast-forward takes the file out, no human is needed, and the person's file stays", () => {
      const { world, work } = existing({ onBase: true });
      expect(upToTheSync(world, work)).toEqual({ named: [ON_REMOTE], apart: false, due: false });
      kept(world, work);
      checksAndPush(world, work);
      firstTicket(world, work);
    });

    it("51-WR-11: the local and the remote `develop` went apart and only the remote one tracks the record: the merge of case (c) brings it in, and the two commands take it out", () => {
      const { world, work } = existing({
        own: [OLD_RECORD],
        first: (w, dir) => {
          w.git(dir, "switch", "-q", "--no-track", "-c", "develop", BASE);
          w.commit(dir, { "mine.txt": "landed here\n" }, "land T-0");
        },
      });
      expect(upToTheSync(world, work)).toEqual({ named: [ON_REMOTE], apart: true, due: true });
      expect(tracks(world, work, DEVELOP), "the local one does not track it").toBe(false);
      expect(humanTakesItOut(world, work, { apart: true })).toBe("by the two commands");
      checksAndPush(world, work);
      expect(world.show(world.host, DEVELOP, "mine.txt")).toBe("landed here");
      firstTicket(world, work);
    });

    it("51-WR-11: they went apart and only the local one tracks it: the merge takes it out, the question in the new folder prints nothing, and the human skips the two commands", () => {
      const { world, work } = existing({
        own: [OLD_RECORD],
        first: (w, dir) => {
          w.git(dir, "switch", "-q", "--no-track", "-c", "develop", ON_REMOTE);
          w.commit(dir, { "mine.txt": "landed here\n" }, "land T-0");
          const old = join(w.base, "old");
          w.git(old, "rm", "-q", RECORD);
          w.git(old, "commit", "-q", "-m", "somebody took it out");
          w.git(old, "push", "-q", "origin", `develop:${DEVELOP}`);
        },
      });
      expect(upToTheSync(world, work)).toEqual({ named: [DEVELOP], apart: true, due: true });
      expect(humanTakesItOut(world, work, { apart: true })).toBe("by the merge");
      checksAndPush(world, work);
      expect(world.show(world.host, DEVELOP, "mine.txt")).toBe("landed here");
      firstTicket(world, work);
    });

    it("51-WR-11: the base has no ignore line for the record: git still removes the new folder without force, and with `--cached` it does not (T-51-163)", () => {
      const { world, work } = existing({ own: [OLD_RECORD, OWN], line: false });
      expect(upToTheSync(world, work).due).toBe(true);
      expect(humanTakesItOut(world, work)).toBe("by the two commands");
      checksAndPush(world, work);
      expect(textOf(work, RECORD)).toBe(recordOf("a"));

      const other = existing({ own: [OLD_RECORD, OWN], line: false });
      expect(upToTheSync(other.world, other.work).due).toBe(true);
      const names = { "<folder>": join(other.world.base, "sync") };
      expect(other.world.run(other.work, "humanOpenTarget", names).status).toBe(0);
      for (const name of ["untrackRecord", "humanCommitTakeOut", "humanMergeBase"] as const) expect(other.world.run(names["<folder>"], name).status, name).toBe(0);
      expect(other.world.run(other.work, "humanCloseFolder", names).status).not.toBe(0);
      expect(other.world.git(other.work, "worktree", "list", "--porcelain").split(/\r?\n/)).toContain(`branch ${DEVELOP}`);
    });

    it("51-WR-11: this folder stands on `develop` and the record is changed: moved aside for the switch to the base and put back, the file has its text", () => {
      const { world } = existing({ own: [OLD_RECORD, OWN] });
      const desk = world.clone("desk", "-b", "develop");
      put(desk, RECORD, recordOf("desk"));
      expect(status(world, desk)).toBe(`M ${RECORD}`);
      expect(upToTheSync(world, desk)).toEqual({ named: ["HEAD", DEVELOP, ON_REMOTE], apart: false, due: true });
      kept(world, desk, recordOf("desk"));
      expect(humanTakesItOut(world, desk)).toBe("by the two commands");
      checksAndPush(world, desk);
      firstTicket(world, desk, recordOf("desk"));
    });

    it("51-WR-11: another folder has `develop` checked out: git makes no second one and names that folder; once a human left the branch there, the commands go through and both files stay", () => {
      const { world, work } = existing({ own: [OLD_RECORD, OWN] });
      expect(world.run(work, "fetchTarget").status).toBe(0);
      expect(world.run(work, "cutFromRemote").status).toBe(0);
      const beside = join(world.base, "beside");
      world.git(work, "worktree", "add", "-q", beside, "develop");
      put(beside, RECORD, recordOf("beside"));
      expect(upToTheSync(world, work).due).toBe(true);
      const refused = world.run(work, "humanOpenTarget", { "<folder>": join(world.base, "sync") });
      expect(refused.status).not.toBe(0);
      expect(refused.out).toContain("beside");
      expect(BATCHES.includes("When another folder has such a `<target>` checked out, a human does that there."), "Workflow 21 names the way out").toBe(true);

      leave(world, beside);
      expect(humanTakesItOut(world, work)).toBe("by the two commands");
      checksAndPush(world, work);
      kept(world, beside, recordOf("beside"));
      firstTicket(world, work);
    });

    it("51-WR-11: `develop` and the base both changed the setting: the last merge stops in the new folder, and the known command for the setting ends it there", () => {
      const { world, work } = existing({ own: [OLD_RECORD, { [CONFIG]: '{ "delivery": { "flow": "pr" } }\n' }] });
      expect(upToTheSync(world, work).due).toBe(true);
      expect(humanTakesItOut(world, work, { conflict: true })).toBe("by the two commands");
      checksAndPush(world, work);
      firstTicket(world, work);
    });

    it("51-WR-11: from a subfolder the question prints the name, and without `--full-tree` it prints nothing (T-51-161)", () => {
      asWritten(["recordAt"]);
      const { world, work } = existing({ own: [OLD_RECORD] });
      expect(world.run(work, "fetchTarget").status).toBe(0);
      const sub = join(work, ".grugops");
      expect(tracks(world, sub, ON_REMOTE)).toBe(true);
      const short = COMMANDS.recordAt.text.replace(" --full-tree", "");
      expect(world.read(sub, ...argsOf(short, { "<ref>": ON_REMOTE }))).toEqual({ status: 0, out: "" });
      expect(world.read(work, ...argsOf(short, { "<ref>": ON_REMOTE }))).toEqual({ status: 0, out: RECORD });
    });

    it("51-WR-11: no branch tracks the record: the question names none, and the human sync runs in this folder as before (BRANCH-05)", () => {
      const { world, work } = existing({ own: [OWN] });
      expect(upToTheSync(world, work)).toEqual({ named: [], apart: false, due: false });
      expect(world.run(work, "baseChanged").out).toBe(`${CONFIG}`);
      for (const name of ["humanFetch", "humanSwitch", "humanMergeBase", "leaveTarget"] as const) expect(world.run(work, name).status, name).toBe(0);
      kept(world, work);
      checksAndPush(world, work);
      firstTicket(world, work);
    });

    /** What this folder stands on: the branch, or "detached", and the commit. */
    const standsOn = (world: World, dir: string): string => `${world.ask(dir, "symbolic-ref", "--quiet", "HEAD").out || "detached"} ${world.at(dir, "HEAD")}`;

    it("51-WR-11: the host's `develop` was deleted and the old copy tracks the record and holds work that the local one lacks: the human merges it in a new folder, the file stays, and the section then finds case (d)", () => {
      const { world, work } = existing({
        own: [OWN],
        first: (w, dir) => {
          expect(w.run(dir, "cutFromRemote").status).toBe(0);
          const old = join(w.base, "old");
          w.commit(old, { ...OLD_RECORD, "t-2.txt": "ticket 2\n" }, "merge T-2 on the host");
          w.git(old, "push", "-q", "origin", `develop:${DEVELOP}`);
          expect(w.run(dir, "fetchTarget").status).toBe(0);
          w.git(w.host, "update-ref", "-d", DEVELOP);
        },
      });
      expect(world.run(work, "askTarget").status).toBe(2);
      expect(world.run(work, "targetInStep").status).toBe(1);
      expect(tracks(world, work, DEVELOP) || tracks(world, work, ON_REMOTE)).toBe(true);
      const before = standsOn(world, work);

      // Re-pinned 2026-12-30, plan 51-34 (51-WR-16): the text names the commands, because those of case (d) start with a fetch.
      expect(BATCHES.includes("When one of the two tracks the installer's record, they work in a new folder outside the repository instead."), "Workflow 21 names the new folder").toBe(true);
      const names = { "<folder>": join(world.base, "sync") };
      expect(world.run(work, "humanOpenTarget", names).status).toBe(0);
      expect(world.run(names["<folder>"], "humanMergeTarget").status).toBe(0);
      expect(world.run(work, "humanCloseFolder", names).status).toBe(0);
      kept(world, work);
      expect(standsOn(world, work)).toBe(before);

      expect(upToTheSync(world, work)).toEqual({ named: [DEVELOP, ON_REMOTE], apart: false, due: true });
      expect(humanTakesItOut(world, work)).toBe("by the two commands");
      checksAndPush(world, work);
      expect(world.show(world.host, DEVELOP, "t-2.txt")).toBe("ticket 2");
      firstTicket(world, work);
    });

    // Plan 51-34 (2026-12-30; WR-16 of 51-REVIEW.md): the older text sent the human to "case (d)", whose commands start with a fetch. With
    // `fetch.prune` that fetch removes the old copy, and no branch holds the landed work any more.
    /**
     * The host's `develop` is deleted, and the old copy here holds T-2, which the local one lacks. `tracked` says which copies hold the
     * record, and `here` that this folder has `develop` checked out.
     */
    const deletedOnHost = ({ prune, tracked, here = false }: { readonly prune: boolean; readonly tracked: "none" | "the old copy" | "both"; readonly here?: boolean }): { readonly world: World; readonly work: string } => {
      const { world, work } = existing({
        own: tracked === "both" ? [OLD_RECORD, OWN] : [OWN],
        first: (w, dir) => {
          w.git(dir, "config", "fetch.prune", String(prune));
          expect(w.run(dir, "cutFromRemote").status).toBe(0);
          const old = join(w.base, "old");
          w.commit(old, { ...(tracked === "the old copy" ? OLD_RECORD : {}), "t-2.txt": "ticket 2\n" }, "merge T-2 on the host");
          w.git(old, "push", "-q", "origin", `develop:${DEVELOP}`);
          expect(w.run(dir, "fetchTarget").status).toBe(0);
          w.git(w.host, "update-ref", "-d", DEVELOP);
        },
      });
      if (here) aside(world, work, () => world.git(work, "switch", "-q", "develop"));
      expect(world.run(work, "askTarget").status, "the host has no `develop`").toBe(2);
      expect(world.run(work, "targetInStep").status, "the old copy holds more").toBe(1);
      return { world, work };
    };
    /** The human's commands of the bullet "The work stays", in the order of the text. The person's file is compared after each one. */
    const humanKeepsTheWork = (world: World, work: string): readonly string[] => {
      const bullet = BATCHES.split(/\r?\n/).find((l) => l.startsWith("- The work stays:")) ?? "";
      const did: string[] = [];
      const names = { "<folder>": join(world.base, "keep") };
      const runs = (cwd: string, name: CommandName): void => {
        expect(bullet.includes(`\`${COMMANDS[name].text}\``) || bullet.includes("as in case (d)"), `the bullet names ${name}`).toBe(true);
        const answer = world.run(cwd, name, names);
        expect(answer.status, `${COMMANDS[name].text}: ${answer.out}`).toBe(0);
        holdsText(work, recordOf("a"), COMMANDS[name].text);
        did.push(name);
      };
      if (!tracks(world, work, DEVELOP) && !tracks(world, work, ON_REMOTE)) {
        for (const name of ["humanSwitch", "humanMergeTarget"] as const) runs(work, name);
        return did;
      }
      // Case (d) starts with the fetch.
      if (bullet.includes("they do it in a new folder, as in case (d).")) runs(work, "humanFetch");
      if (bullet.includes("When `<target>` is checked out here, they leave it first, as `## Setup` says.") && world.ask(work, "symbolic-ref", "--quiet", "HEAD").out === DEVELOP) {
        leave(world, work);
        holdsText(work, recordOf("a"), "the way off `develop`");
        did.push("left develop");
      }
      runs(work, "humanOpenTarget");
      runs(names["<folder>"], "humanMergeTarget");
      runs(work, "humanCloseFolder");
      return did;
    };
    /** The section runs again: its fetches name both sides, so the old copy is still there, and the human ends case (d). Then the push. */
    const againUpToThePush = (world: World, work: string, prune: boolean): void => {
      expect(upToTheSync(world, work)).toEqual({ named: [DEVELOP, ON_REMOTE], apart: false, due: true });
      expect(world.has(work, ON_REMOTE), "the old copy after the section's own fetches").toBe(true);
      expect(humanTakesItOut(world, work)).toBe("by the two commands");
      expect(world.has(work, ON_REMOTE), "the old copy after the fetch of case (d)").toBe(!prune);
      kept(world, work);
      fetchBoth(world, work);
      expect(world.run(work, "baseInTarget").status).toBe(0);
      expect(world.show(work, DEVELOP, CONFIG)).toBe(world.show(work, BASE, CONFIG));
      expect(tracks(world, work, DEVELOP)).toBe(false);
      world.firstPush(work);
      hostIsClean(world);
      expect(world.show(world.host, DEVELOP, "t-2.txt")).toBe("ticket 2");
      expect(world.show(world.host, DEVELOP, "own.txt")).toBe("work from before the model");
      firstTicket(world, work);
    };

    for (const prune of [true, false]) {
      it(`51-WR-16: the host's \`develop\` was deleted, the old copy tracks the record, and \`fetch.prune\` is ${prune}: the human's commands keep the work and the person's file, and after case (d) the pushed \`develop\` holds the work and no record (T-51-182)`, () => {
        const { world, work } = deletedOnHost({ prune, tracked: "the old copy" });
        const before = standsOn(world, work);
        expect(humanKeepsTheWork(world, work)).toEqual(["humanOpenTarget", "humanMergeTarget", "humanCloseFolder"]);
        expect(world.show(work, DEVELOP, "t-2.txt")).toBe("ticket 2");
        expect(standsOn(world, work)).toBe(before);
        againUpToThePush(world, work, prune);
      });
    }

    it("51-WR-16: the same while `develop` is checked out here and tracks the record: git makes no second folder for it, so the human leaves it first with the file moved aside", () => {
      const { world, work } = deletedOnHost({ prune: true, tracked: "both", here: true });
      expect(world.run(work, "humanOpenTarget", { "<folder>": join(world.base, "too-early") }).status).toBe(128);
      expect(humanKeepsTheWork(world, work)).toEqual(["left develop", "humanOpenTarget", "humanMergeTarget", "humanCloseFolder"]);
      againUpToThePush(world, work, true);
    });

    it("51-WR-16: neither copy tracks the record: the human stays in this folder with the switch and the merge, and the work stays with `fetch.prune` too", () => {
      const { world, work } = deletedOnHost({ prune: true, tracked: "none" });
      expect(humanKeepsTheWork(world, work)).toEqual(["humanSwitch", "humanMergeTarget"]);
      expect(world.show(work, DEVELOP, "t-2.txt")).toBe("ticket 2");
      holdsText(work, recordOf("a"), "after the human's commands");
    });

    it("51-WR-16: the attack: with `fetch.prune` a `git fetch` before the merge removes the old copy, the merge exits 1, and no branch holds the work (T-51-182)", () => {
      const { world, work } = deletedOnHost({ prune: true, tracked: "the old copy" });
      expect(world.run(work, "humanFetch").status).toBe(0);
      expect(world.has(work, ON_REMOTE)).toBe(false);
      const folder = join(world.base, "keep");
      expect(world.run(work, "humanOpenTarget", { "<folder>": folder }).status).toBe(0);
      expect(world.run(folder, "humanMergeTarget").status).toBe(1);
      expect(world.git(work, "log", "--all", "--format=%h", "--", "t-2.txt")).toBe("");
    });

    it("51-WR-11: the same without a local `develop`: one command makes it, nothing is checked out, and the section then finds case (d)", () => {
      const { world, work } = existing({
        own: [OLD_RECORD, OWN],
        first: (w) => {
          w.git(w.host, "update-ref", "-d", DEVELOP);
        },
      });
      const before = standsOn(world, work);
      expect(BATCHES.includes("Without a local `<target>`, `git branch --no-track <target> refs/remotes/<remote>/<target>` is enough."), "Workflow 21 gives the one command").toBe(true);
      expect(world.run(work, "cutFromRemote").status).toBe(0);
      expect(standsOn(world, work)).toBe(before);
      kept(world, work);

      expect(upToTheSync(world, work)).toEqual({ named: [DEVELOP, ON_REMOTE], apart: false, due: true });
      expect(humanTakesItOut(world, work)).toBe("by the two commands");
      checksAndPush(world, work);
      firstTicket(world, work);
    });

    it("51-WR-11: the host's `develop` was rewritten and the new history tracks the record: the human's four commands check no branch out, and the section then finds case (d)", () => {
      const { world, work } = existing({
        own: [OWN],
        first: (w, dir) => {
          expect(w.run(dir, "cutFromRemote").status).toBe(0);
          const old = join(w.base, "old");
          w.git(old, "reset", "-q", "--hard", "HEAD~1");
          w.commit(old, { ...OLD_RECORD, "t-4.txt": "ticket 4\n" }, "T-4 in the new history");
          w.git(old, "push", "-q", "--force", "origin", `develop:${DEVELOP}`);
        },
      });
      const commit = world.at(work, "HEAD");
      expect(
        BATCHES.includes("Then come `git branch -m <target> <target>-before-rewrite` and `git branch --no-track <target> refs/remotes/<remote>/<target>`."),
        "the fourth command checks nothing out",
      ).toBe(true);
      for (const name of ["humanTakeRewrite", "humanDetach", "humanRename", "cutFromRemote"] as const) expect(world.run(work, name).status, name).toBe(0);
      expect(standsOn(world, work)).toBe(`detached ${commit}`);
      kept(world, work);

      expect(upToTheSync(world, work)).toEqual({ named: [DEVELOP, ON_REMOTE], apart: false, due: true });
      expect(humanTakesItOut(world, work)).toBe("by the two commands");
      checksAndPush(world, work);
      expect(world.show(world.host, DEVELOP, "t-4.txt")).toBe("ticket 4");
      firstTicket(world, work);
    });

    it("51-WR-11: a branch for the setting is cut from the base, with the record in `HEAD` and in the base, in one of them and in none: moved aside for the switch and put back, the file has its text in every state", () => {
      const names = { "<workflow>": "bootstrap-greenfield", "<id>": "2" };
      /** A clone that stands on its bootstrap branch, with the record tracked there, in the base, in both or in neither. */
      const standing = (inHead: boolean, inBase: boolean, text: string): { readonly world: World; readonly work: string } => {
        const world = new World({ "readme.txt": "start\n", ...INSTALLED, ...(inBase ? OLD_RECORD : {}) });
        const work = world.clone("work");
        world.git(work, "switch", "-q", "--no-track", "-c", guard, BASE);
        if (inHead && !inBase) world.commit(work, OLD_RECORD, "track the record");
        if (!inHead && inBase) {
          world.git(work, "rm", "-q", RECORD);
          world.git(work, "commit", "-q", "-m", "take the record out");
        }
        put(work, RECORD, text);
        return { world, work };
      };
      // Without the two moves: the unchanged file goes with the branch that tracks it, and the switch exits 0.
      const plain = standing(true, false, recordOf("old"));
      expect(plain.world.run(plain.work, "cutSettingBranch", names).status).toBe(0);
      expect(existsSync(join(plain.work, ...RECORD.split("/")))).toBe(false);

      expect(SETUP.includes("Before that switch, move `.grugops/install.json` out of the repository, and put it back after it."), "Workflow 00 moves the file aside").toBe(true);
      asWritten(["cutSettingBranch"]);
      for (const inHead of [true, false]) {
        for (const inBase of [true, false]) {
          for (const text of [recordOf("old"), recordOf("a")]) {
            const { world, work } = standing(inHead, inBase, text);
            aside(world, work, () => expect(world.run(work, "cutSettingBranch", names).status).toBe(0));
            expect(world.git(work, "symbolic-ref", "HEAD")).toBe("refs/heads/grugops/bootstrap-greenfield-2");
            expect(textOf(work, RECORD), `HEAD ${inHead}, base ${inBase}`).toBe(text);
          }
        }
      }
    });

    it("51-WR-11: a ticket branch from before the setup takes `develop` in, in a folder of its own: after that it opens and lands in this folder, and the record stays", () => {
      const branch = "grugops/ticket-to-pr-T-0";
      const withTicket = (): { readonly world: World; readonly work: string } => {
        const { world, work } = existing({
          own: [OLD_RECORD],
          first: (w, dir) => {
            w.git(dir, "switch", "-q", "--no-track", "-c", branch, ON_REMOTE);
            w.commit(dir, { "t-0.txt": "ticket 0\n" }, "work on T-0");
          },
        });
        expect(upToTheSync(world, work).due).toBe(true);
        humanTakesItOut(world, work);
        checksAndPush(world, work);
        kept(world, work);
        return { world, work };
      };
      // Opened here instead, which the text forbids: the old copy replaces the file, the way back deletes it, and git says nothing.
      // Since plan 51-34 the text asks before a branch opens here (T-51-175, the cases that start with "51-T-175: ").
      const here = withTicket();
      expect(here.world.ask(here.work, "switch", "-q", branch)).toEqual({ status: 0, out: "" });
      expect(textOf(here.work, RECORD)).toBe(recordOf("old"));
      expect(status(here.world, here.work)).toBe("nothing");
      expect(here.world.ask(here.work, "switch", "-q", "develop")).toEqual({ status: 0, out: "" });
      expect(existsSync(join(here.work, ...RECORD.split("/")))).toBe(false);
      expect(status(here.world, here.work)).toBe("nothing");

      asWritten(["openElsewhere"]);
      const { world, work } = withTicket();
      const names = { "<folder>": join(world.base, "ticket"), "<branch>": branch };
      expect(tracks(world, work, branch)).toBe(true);
      expect(world.run(work, "openElsewhere", names).status).toBe(0);
      world.git(names["<folder>"], "merge", "-q", "--no-edit", DEVELOP);
      expect(world.run(work, "humanCloseFolder", names).status).toBe(0);
      expect(tracks(world, work, branch)).toBe(false);

      world.git(work, "switch", "-q", branch);
      kept(world, work);
      land(world, work, "T-0", "--squash");
      expect(world.run(work, "pushTarget").status).toBe(0);
      expect(world.show(world.host, DEVELOP, "t-0.txt")).toBe("ticket 0");
      kept(world, work);
      hostIsClean(world);
    });
  });

  // Plan 51-31 (2026-12-30; W-3 of 51-SECURITY.md, WR-12 of 51-REVIEW.md): the record before the first commit, and after an answer that is
  // not the integration-branch model. That only that model takes a tracked record out is a planner's reading (PA-25). It is open.
  describe("the record before the first commit and after every answer (51-31; 51-W-3, 51-WR-12, BRANCH-08, BRANCH-09, T-51-164 to T-51-166)", () => {
    const TICKET = "grugops/ticket-to-pr-T-1";
    const TRUNK = `${JSON.stringify({ delivery: { model: "trunk", flow: "local-main", merger: "agent", target: "main" } }, null, 2)}\n`;
    const AGENT_MERGES = `${JSON.stringify({ delivery: { model: "github-flow", flow: "pr", merger: "agent", target: "main" } }, null, 2)}\n`;
    /** The guide of the installer, on one line. */
    const GUIDE = readFileSync(join(import.meta.dirname, "..", "install", "README.md"), "utf8").replace(/\s+/g, " ");

    /** A ticket's branch cut from the full name `from`, with one commit. */
    const ticketFrom = (world: World, dir: string, id: string, from: string, text: string): void => {
      watched(world, dir, text, "switch", "-q", "--no-track", "-c", `grugops/ticket-to-pr-${id}`, from);
      put(dir, `${id}.txt`, `work of ${id}\n`);
      world.git(dir, "add", "--", `${id}.txt`);
      watched(world, dir, text, "commit", "-q", "-m", `work on ${id}`);
    };
    /** A human merges `branch` into `main` on the host. */
    const humanMerges = (world: World, branch: string): void => {
      const human = join(world.base, "human");
      if (!existsSync(human)) world.clone("human");
      world.git(human, "fetch", "-q", "origin");
      world.git(human, "merge", "-q", "--no-ff", "-m", `merge ${branch}`, `origin/${branch}`);
      world.git(human, "push", "-q", "origin", "main:refs/heads/main");
    };

    it("51-W-3: a new repository with an empty host, answer 3: the steps in the order of the text, and neither the first commit nor the host's `main` holds the record, which stays in the folder", () => {
      const world = new World();
      const empty = join(world.base, "empty.git");
      fixtureGit(world.base, ["init", "-q", "--bare", "-b", "main", "empty.git"], world.env);
      fixtureGit(world.base, ["init", "-q", "-b", "main", "work"], world.env);
      const work = join(world.base, "work");
      world.git(work, "remote", "add", "origin", empty);
      for (const [path, text] of Object.entries({ "AGENTS.md": "rules\n", "memory-bank/plan.md": "plan\n", ...INSTALLED, [RECORD]: recordOf("a") })) put(work, path, text);

      // The steps that the text has, in the order in which it has them. The commit takes in everything that git does not ignore.
      const steps: readonly { readonly title: string; readonly act: () => void }[] = [
        { title: ABOUT_RECORD, act: () => expect(settle(world, work).mayCommit).toBe(true) },
        {
          title: "The setup order after answer 3: first the host.",
          act: () => {
            const push = "git push <remote> <commit>:refs/heads/<pr_base>";
            expect(paragraphOf("The setup order after answer 3: first the host.").includes(`\`${push}\``), "the human's push of the base").toBe(true);
            world.git(work, "switch", "-q", "-c", guard);
            commitAll(world, work);
            expect(world.ask(work, ...argsOf(push, { "<commit>": world.at(work, "HEAD") })).status).toBe(0);
          },
        },
      ];
      const inText = steps.filter(({ title }) => paragraphOf(title) !== "").sort((a, b) => SETUP.indexOf(`   **${a.title}**`) - SETUP.indexOf(`   **${b.title}**`));
      for (const { act } of inText) act();

      expect(world.git(work, "ls-tree", "-r", "--name-only", "HEAD", "--", RECORD), "the first commit").toBe("");
      expect(world.git(empty, "ls-tree", "-r", "--name-only", MAIN, "--", RECORD), "the host's main").toBe("");
      expect(world.git(empty, "log", "--all", "--format=%h", "--", RECORD), "any commit on the host").toBe("");
      holdsText(work, recordOf("a"), "after the first commit");
      expect(status(world, work)).toBe("nothing");
    });

    for (const [answer, config] of [["trunk", TRUNK], ["github-flow with an agent that merges", AGENT_MERGES], ["no answer", INSTALLED[CONFIG]]] as const) {
      it(`51-WR-12: ${answer}, and git did not track the record: the status prints nothing after the setup's commit, the commit leaves the file out, and the first ticket cut from the merged setup lands`, () => {
        const world = new World({ "readme.txt": "start\n", ...INSTALLED });
        const work = world.clone("work");
        const text = recordOf("a");
        world.git(work, "switch", "-q", "--no-track", "-c", guard, "refs/remotes/origin/main");
        for (const [path, content] of Object.entries({ "AGENTS.md": "rules\n", [CONFIG]: config, [RECORD]: text })) put(work, path, content);
        const settled = paragraphOf(ABOUT_RECORD) === "" ? ["no text on it"] : settle(world, work).did;
        commitSetup(world, work);
        expect(status(world, work)).toBe("nothing");
        expect(settled).toEqual(["question 1", "line added", "question 0"]);
        expect(world.git(work, "ls-tree", "-r", "--name-only", "HEAD", "--", RECORD)).toBe("");

        expect(world.run(work, "pushTicket", { "<branch>": guard }).status).toBe(0);
        humanMerges(world, guard);
        expect(world.run(work, "fetchBase").status).toBe(0);
        watched(world, work, text, ...argsOf(COMMANDS.takeTargetElsewhere.text, { "<target>": "main" }));
        ticketFrom(world, work, "T-1", MAIN, text);
        expect(status(world, work), "what Workflow 05 step 8 wants before a landing").toBe("nothing");
        if (answer === "trunk") {
          landWatched(world, work, "main", "squash", text);
          expect(world.show(work, MAIN, "T-1.txt")).toBe("work of T-1");
        } else {
          expect(world.run(work, "pushTicket", { "<branch>": TICKET }).status).toBe(0);
          humanMerges(world, TICKET);
          expect(world.show(world.host, MAIN, "T-1.txt")).toBe("work of T-1");
        }
        expect(world.git(world.host, "log", "--all", "--format=%h", "--", RECORD)).toBe("");
      });
    }

    /**
     * `main` tracks an old record, and the setup under `trunk` ran in a clone whose file has the text `record`. The clone stands on the
     * setup's branch. With `behind` the host's `main` has a commit that the local `main` lacks.
     */
    const trackedTrunk = (record: string, { behind = false, act = settle as (world: World, work: string) => unknown } = {}): { readonly world: World; readonly work: string; readonly did: unknown } => {
      const world = new World({ "readme.txt": "start\n", ...INSTALLED, ...OLD_RECORD });
      const work = world.clone("work");
      if (behind) {
        const other = world.clone("other");
        world.commit(other, { "other.txt": "work of somebody else\n" }, "work on the host");
        world.git(other, "push", "-q", "origin", "main:refs/heads/main");
        expect(world.run(work, "fetchBase").status).toBe(0);
        expect(world.at(work, MAIN)).not.toBe(world.at(work, BASE));
      }
      put(work, RECORD, record);
      watched(world, work, record, "switch", "-q", "--no-track", "-c", guard, BASE);
      put(work, CONFIG, TRUNK);
      const did = act(world, work);
      commitSetup(world, work);
      holdsText(work, record, "after the setup's commit");
      return { world, work, did };
    };

    for (const style of ["ff", "squash", "merge"] as const) {
      for (const behind of [false, true]) {
        it(`51-WR-12: \`main\` tracks the record, \`trunk\`, and the file is unchanged: the setup leaves it tracked, and the first ticket, cut from the setup's branch, lands by ${style}${behind ? " on a local `main` behind the host" : ""}; the file keeps its text after each command`, () => {
          const text = recordOf("old");
          const { world, work, did } = trackedTrunk(text, { behind });
          expect(did).toEqual({ did: ["left tracked"], mayCommit: true });
          expect(world.git(work, "diff", "--name-only", BASE, "HEAD")).toBe(CONFIG);
          expect(world.ask(work, "merge-base", "--is-ancestor", `refs/heads/${guard}`, MAIN).status, "`main` lacks the setup").toBe(1);
          ticketFrom(world, work, "T-1", `refs/heads/${guard}`, text);
          expect(status(world, work)).toBe("nothing");
          landWatched(world, work, "main", style, text);
          expect(world.show(work, MAIN, "T-1.txt")).toBe("work of T-1");
          expect(status(world, work)).toBe("nothing");
        });
      }
    }

    it("51-WR-12: the same with a changed file: the status names it before the landing, so nothing lands, and the file keeps its text", () => {
      expect(paragraphOf(ABOUT_RECORD).includes("Tell the human that no agent lands a ticket from this folder while the file differs from the tracked copy."), "the human hears it").toBe(true);
      const text = recordOf("a");
      const { world, work } = trackedTrunk(text);
      expect(world.git(work, "diff", "--name-only", BASE, "HEAD"), "the setup's commit does not touch the record").toBe(CONFIG);
      const before = world.at(work, MAIN);
      ticketFrom(world, work, "T-1", `refs/heads/${guard}`, text);
      expect(status(world, work)).toBe(`M ${RECORD}`);
      expect(world.at(work, MAIN)).toBe(before);
      // An agent that switches all the same: both branches hold the same copy, so git keeps the change of the file.
      expect(world.ask(work, "switch", "-q", "main").status).toBe(0);
      holdsText(work, text, "git switch main");
    });

    it("51-WR-12: the attack: under `trunk` the setup's branch takes the record out: the status is empty, the switch of the first landing replaces the file and the merge deletes it, each with exit 0 (PA-25, open)", () => {
      expect(paragraphOf(ABOUT_RECORD).includes("Otherwise leave it tracked, because a landing that switches to an older `<target>` would replace and then delete the file here."), "why the file stays tracked").toBe(true);
      const { world, work } = trackedTrunk(recordOf("a"), {
        act: (w, dir) => {
          expect(w.run(dir, "untrackRecord").status).toBe(0);
          return settle(w, dir);
        },
      });
      ticketFrom(world, work, "T-1", `refs/heads/${guard}`, recordOf("a"));
      const tip = world.at(work, "HEAD");
      expect(status(world, work)).toBe("nothing");
      expect(world.ask(work, "switch", "-q", "main")).toEqual({ status: 0, out: "" });
      expect(textOf(work, RECORD)).toBe(recordOf("old"));
      expect(status(world, work)).toBe("nothing");
      expect(world.ask(work, "merge", "-q", "--ff-only", tip)).toEqual({ status: 0, out: "" });
      expect(existsSync(join(work, ...RECORD.split("/")))).toBe(false);
      expect(status(world, work)).toBe("nothing");
    });

    for (const [state, record] of [["changed", recordOf("a")], ["unchanged", recordOf("old")]] as const) {
      for (const [old, own] of [["no `develop` yet", null], ["an old `develop` without a commit of its own", []], ["an old `develop` with a commit of its own", [OWN]]] as const) {
        it(`51-WR-12: \`main\` tracks the record, answer 3, the file is ${state}, ${old}: the file has its text after each command, from the setup's commit over a ticket cut from \`main\` while the pull request waits to two landings`, () => {
          const world = new World({ "readme.txt": "start\n", ...INSTALLED, ...OLD_RECORD });
          if (own !== null) {
            const other = world.clone("old");
            world.git(other, "switch", "-q", "--no-track", "-c", "develop", BASE);
            for (const files of own) world.commit(other, files, "work from before the model");
            world.git(other, "push", "-q", "origin", `develop:${DEVELOP}`);
          }
          const work = world.clone("work");
          put(work, RECORD, record);
          watched(world, work, record, "switch", "-q", "--no-track", "-c", guard, BASE);
          for (const [path, text] of Object.entries({ [CONFIG]: WITH_MODEL, [SETTINGS]: askRule("Bash(git push * main)") })) put(work, path, text);
          expect(keepOut(world, work)).toEqual({ did: "untracked, question 1, line added, question 0", committed: true });
          isOut(world, work, record);
          watched(world, work, record, ...argsOf(COMMANDS.pushTicket.text, { "<branch>": guard }));

          // The switch away after the push. `HEAD` tracks the file again there.
          expect(paragraphOf("Then the configuration.").includes("So after the push, move the file out of the folder,"), "the move before the switch").toBe(true);
          const leaveSetting = (): void => {
            asWritten(["leaveSettingBranch"]);
            aside(world, work, () => expect(world.run(work, "leaveSettingBranch").status).toBe(0));
            holdsText(work, record, "the way off the branch of the setting");
            expect(world.run(work, "recordTracked").out).toBe(RECORD);
          };
          leaveSetting();
          // A review asks for one more commit on that branch, and then the folder leaves it again.
          aside(world, work, () => world.git(work, "switch", "-q", guard));
          holdsText(work, record, "the way back for a review");
          world.commit(work, { "note.md": "a note\n" }, "docs: answer the review");
          watched(world, work, record, ...argsOf(COMMANDS.pushTicket.text, { "<branch>": guard }));
          leaveSetting();

          // The pull request waits, and a ticket is cut from `main`. It is not opened again here; the cases of plan 51-34 that start
          // with "51-T-175: " do that.
          ticketFrom(world, work, "T-0", MAIN, record);

          humanMerges(world, guard);
          if (own === null) {
            fetchBoth(world, work);
            expect(tracks(world, work, "HEAD")).toBe(true);
            leave(world, work);
            holdsText(work, record, "the way off the waiting ticket");
            watched(world, work, record, ...argsOf(COMMANDS.cut.text));
            world.firstPush(work);
          } else {
            const { due } = upToTheSync(world, work);
            holdsText(work, record, "the setup with an existing branch");
            expect(due).toBe(own.length > 0);
            if (due) expect(humanTakesItOut(world, work)).toBe("by the two commands");
            checksAndPush(world, work);
          }
          holdsText(work, record, "the setup");

          for (const [id, from] of [["T-1", DEVELOP], ["T-2", `refs/heads/${guard}`]] as const) {
            ticketFrom(world, work, id, from, record);
            expect(status(world, work)).toBe("nothing");
            landWatched(world, work, "develop", "squash", record);
            watched(world, work, record, ...world.args(work, COMMANDS.pushTarget.text));
            expect(world.show(world.host, DEVELOP, `${id}.txt`)).toBe(`work of ${id}`);
          }
          expect(status(world, work)).toBe("nothing");
          hostIsClean(world);
        });
      }
    }

    for (const [state, record] of [["changed", recordOf("a")], ["unchanged", recordOf("old")]] as const) {
      it(`51-WR-12: the guide's way for a person under another model, the file is ${state}: on \`main\` itself and through a pull request the next ticket lands, and the file has its text`, () => {
        for (const sentence of [
          "Otherwise do it yourself while no ticket is open: on the branch that tickets land on, run `git rm --cached .grugops/install.json`, add the line and commit both.",
          "When that branch takes only pull requests, move the file out of the folder before you switch back to it, and put it back after the pull.",
        ]) expect(GUIDE.includes(sentence), `the guide does not say "${sentence}"`).toBe(true);
        const person = (): { readonly world: World; readonly work: string } => {
          const world = new World({ "readme.txt": "start\n", ...INSTALLED, ...OLD_RECORD, [CONFIG]: TRUNK });
          const work = world.clone("work");
          put(work, RECORD, record);
          return { world, work };
        };
        const takeOut = (world: World, work: string): void => {
          watched(world, work, record, "rm", "-q", "--cached", RECORD);
          appendFileSync(join(work, IGNORE), `${RECORD}\n`);
          world.git(work, "add", "--", IGNORE);
          watched(world, work, record, "commit", "-q", "-m", "chore: stop tracking the install record");
        };
        const nextTicket = (world: World, work: string): void => {
          expect(status(world, work)).toBe("nothing");
          ticketFrom(world, work, "T-1", MAIN, record);
          expect(status(world, work)).toBe("nothing");
          landWatched(world, work, "main", "squash", record);
          expect(world.show(work, MAIN, "T-1.txt")).toBe("work of T-1");
        };

        const direct = person();
        takeOut(direct.world, direct.work);
        watched(direct.world, direct.work, record, "push", "-q", "origin", "main:refs/heads/main");
        nextTicket(direct.world, direct.work);

        const { world, work } = person();
        const branch = "stop-tracking";
        watched(world, work, record, "switch", "-q", "-c", branch);
        takeOut(world, work);
        watched(world, work, record, "push", "-q", "origin", `${branch}:refs/heads/${branch}`);
        humanMerges(world, branch);
        aside(world, work, () => {
          world.git(work, "switch", "-q", "main");
          world.git(work, "pull", "-q", "--ff-only");
        });
        holdsText(work, record, "after the pull");
        nextTicket(world, work);
      });
    }
  });

  // Plan 51-31 (2026-12-30; WR-10 of 51-REVIEW.md): `git init` beside a remote that has commits. That the agent starts from those without a
  // question, and that the project's version of a file stays, is a planner's reading (PA-26). It is open.
  // Plan 51-33 (2026-12-30; W-5 of 51-SECURITY.md): a project that was set up before the setup kept the record out has no ignore line.
  // That the agent who meets the record there follows the setup's paragraph, so that a ticket carries the ignore line, is a planner's
  // reading (PA-29). It is open.
  describe("the look at the index before each commit (51-33; 51-W-5, T-51-180, T-51-187)", () => {
    const BRANCH = "grugops/ticket-to-pr-T-1";
    const NOTE = ".grugops/context/T-1/notes/1.md";
    /** A clone on a ticket's branch. The agent wrote a note, the person's record is in the folder, and nothing is staged. */
    const onTicket = (more: Files = {}, record: string | null = recordOf("a")): { readonly world: World; readonly work: string } => {
      const world = new World({ "readme.txt": "start\n", ...INSTALLED, ...more });
      const work = world.clone("work");
      world.git(work, "switch", "-q", "-c", BRANCH);
      put(work, NOTE, "a note\n");
      if (record !== null) put(work, RECORD, record);
      return { world, work };
    };
    const inCommit = (world: World, work: string): string => world.git(work, "diff", "--name-status", "HEAD~1", "HEAD").split(/\r?\n/).join("; ").replace(/\t/g, " ");

    it("51-W-5: a project without the ignore line, and an agent that stages the whole `.grugops` folder: the look names the record, and after the setup's paragraph the commit holds the other files and the ignore line, not the record (PA-29, open)", () => {
      const { world, work } = onTicket();
      world.git(work, "add", "--", ".grugops");
      expect(indexLook(world, work)).toBe(RECORD);
      expect(settle(world, work)).toEqual({ did: ["unstaged", "question 1", "line added", "question 0"], mayCommit: true });
      expect(indexLook(world, work)).toBe("");
      world.git(work, "add", "--", IGNORE);
      world.git(work, "commit", "-q", "-m", "feat: work on T-1");
      expect(inCommit(world, work)).toBe(`A ${IGNORE}; A ${NOTE}`);
      expect(status(world, work)).toBe("nothing");
      expect(textOf(work, RECORD)).toBe(recordOf("a"));
    });

    it("51-W-5: the same while git tracks an older copy of the record: the change is taken back, the commit keeps the old copy, and the file keeps its text", () => {
      const { world, work } = onTicket(OLD_RECORD);
      world.git(work, "add", "--", ".grugops");
      expect(indexLook(world, work)).toBe(RECORD);
      expect(settle(world, work).did).toEqual(["change taken back", "left tracked"]);
      expect(indexLook(world, work)).toBe("");
      world.git(work, "commit", "-q", "-m", "feat: work on T-1");
      expect(inCommit(world, work)).toBe(`A ${NOTE}`);
      expect(world.show(work, "HEAD", RECORD)).toBe(recordOf("old").trim());
      expect(textOf(work, RECORD)).toBe(recordOf("a"));
    });

    it("51-W-5: the commit that takes a tracked record out after answer 3: the look prints nothing, so nothing sends the agent back, and the commit holds the removal (T-51-187)", () => {
      const { world, work } = onTicket(OLD_RECORD);
      expect(CONVENTION.includes("Before each commit, run `git diff --cached"), "the convention has the look").toBe(true);
      expect(world.run(work, "untrackRecord").status).toBe(0);
      expect(world.git(work, "diff", "--cached", "--name-only", "--", RECORD), "without the filter git names the removal").toBe(RECORD);
      expect(indexLook(world, work)).toBe("");
      world.git(work, "commit", "-q", "-m", "chore: stop tracking the install record");
      expect(inCommit(world, work)).toBe(`D ${RECORD}`);
      expect(textOf(work, RECORD)).toBe(recordOf("a"));
    });

    it("51-W-5: a branch that tracks the record merges one that took it out, and another file conflicts: the look prints nothing before the commit that ends the merge, and that commit holds the removal (T-51-187)", () => {
      const { world, work } = onTicket(OLD_RECORD, null);
      expect(CONVENTION.includes("Before each commit, run `git diff --cached"), "the convention has the look").toBe(true);
      world.commit(work, { "readme.txt": "the ticket\n" }, "feat: work on T-1");
      world.git(work, "switch", "-q", "main");
      world.git(work, "rm", "-q", "--", RECORD);
      world.commit(work, { "readme.txt": "the base\n" }, "chore: stop tracking the install record");
      world.git(work, "switch", "-q", BRANCH);
      expect(world.ask(work, "merge", "main").status).toBe(1);
      writeFileSync(join(work, "readme.txt"), "the base\nthe ticket\n");
      world.git(work, "add", "--", "readme.txt");
      expect(world.git(work, "diff", "--cached", "--name-only", "--", RECORD), "without the filter git names the removal").toBe(RECORD);
      expect(indexLook(world, work)).toBe("");
      world.git(work, "commit", "-q", "--no-edit");
      expect(world.git(work, "ls-tree", "-r", "--name-only", "HEAD", "--", RECORD)).toBe("");
    });

    it("51-W-5: no record, and a record that git ignores: the look prints nothing after `git add .grugops` (BRANCH-08)", () => {
      expect(CONVENTION.includes("Before each commit, run `git diff --cached"), "the convention has the look").toBe(true);
      for (const { world, work } of [onTicket({}, null), onTicket({ [IGNORE]: `${RECORD}\n` })]) {
        world.git(work, "add", "--", ".grugops");
        expect(world.git(work, "diff", "--cached", "--name-only")).toBe(NOTE);
        expect(indexLook(world, work)).toBe("");
      }
    });
  });

  // Plan 51-34 (2026-12-30; T-51-175 of 51-SECURITY.md): tickets in flight are the ordinary case when a project adopts the model.
  describe("a branch from before the setup that still tracks the record (51-34; 51-T-175, T-51-175, T-51-181, T-51-188, BRANCH-05, BRANCH-06)", () => {
    it("51-T-175: the attack: a plain switch to an older ticket replaces the person's file, and a plain merge of `develop` or the way back deletes it, each with exit 0 and an empty status", () => {
      for (const next of [["merge", "-q", "--no-edit", DEVELOP], ["rebase", "-q", DEVELOP], ["switch", "-q", "develop"]]) {
        const { world, work } = inFlight();
        expect(world.ask(work, "switch", "-q", OLDER_TICKET)).toEqual({ status: 0, out: "" });
        expect(textOf(work, RECORD)).toBe(recordOf("old"));
        expect(status(world, work)).toBe("nothing");
        expect(world.ask(work, ...next).status, next.join(" ")).toBe(0);
        expect(existsSync(join(work, ...RECORD.split("/"))), next.join(" ")).toBe(false);
        expect(status(world, work)).toBe("nothing");
      }
    });

    for (const [style, how, pushed] of [["ff", "rebase", false], ["squash", "merge", true], ["merge", "merge", true]] as const) {
      it(`51-T-175: a ticket in flight that was ${pushed ? "pushed takes `develop` in with a merge" : "never pushed takes `develop` in with a rebase"} in a new folder, opens here and lands with \`${style}\`; the person's file has its text after each command (PA-30, open)`, () => {
        const { world, work } = inFlight({ pushed });
        const agent = agentIn(world, work);
        agent.open(OLDER_TICKET, how);
        expect(agent.did).toEqual(["new folder", how === "rebase" ? "rebased" : "merged", "folder removed", `opened ${OLDER_TICKET}`]);
        kept(world, work);
        if (pushed) expect(world.run(work, "pushTicket", { "<branch>": OLDER_TICKET }).status, "no force is needed").toBe(0);
        agent.compare(OLDER_TICKET, how);
        agent.lands(OLDER_TICKET, style);
        expect(world.show(world.host, DEVELOP, "t-0.txt")).toBe("ticket 0");
        kept(world, work);
      });
    }

    for (const [state, text, how, style] of [
      ["differs from the tracked copy", recordOf("a"), "merge", "squash"],
      ["is equal to the tracked copy", null, "rebase", "merge"],
    ] as const) {
      it(`51-T-175: the older ticket is checked out here when the gate takes \`develop\` in, with open work and a file that ${state}: the work is committed first and lands, and the file stays`, () => {
        const { world, work } = inFlight();
        standOn(work, world, OLDER_TICKET, text);
        writeFileSync(join(work, "t-0.txt"), "ticket 0, open work\n");
        put(work, "t-0-new.txt", "a new file\n");
        const agent = agentIn(world, work, { text: text ?? recordOf("old") });
        // The gate runs on a commit, so the engineer's work is committed before it. The text says it again for a branch that is left.
        agent.compare(OLDER_TICKET, how);
        expect(agent.did).toEqual(["open work committed", "left the checkout", "new folder", how === "rebase" ? "rebased" : "merged", "folder removed", `opened ${OLDER_TICKET}`]);
        kept(world, work, text ?? recordOf("old"));
        agent.lands(OLDER_TICKET, style);
        expect(world.show(world.host, DEVELOP, "t-0.txt")).toBe("ticket 0, open work");
        expect(world.show(world.host, DEVELOP, "t-0-new.txt")).toBe("a new file");
      });
    }

    it("51-T-175: an older branch without a commit of its own: the rebase in the new folder gives the commit of `develop`, and the branch opens here", () => {
      const { world, work } = inFlight({ commits: [] });
      const agent = agentIn(world, work);
      agent.open(OLDER_TICKET, "rebase");
      expect(world.at(work, OLDER_TICKET)).toBe(world.at(work, DEVELOP));
      agent.lands(OLDER_TICKET, "ff");
      kept(world, work);
    });

    it("51-T-175: only the host has the older branch: the question reads the remote copy, and the new folder makes the local branch", () => {
      const { world, work } = inFlight({ pushed: true });
      world.git(work, "branch", "-q", "-D", OLDER_TICKET);
      const agent = agentIn(world, work);
      agent.open(OLDER_TICKET, "merge", `refs/remotes/origin/${OLDER_TICKET}`);
      expect(world.run(work, "pushTicket", { "<branch>": OLDER_TICKET }).status).toBe(0);
      agent.lands(OLDER_TICKET, "squash");
      expect(world.show(world.host, DEVELOP, "t-0.txt")).toBe("ticket 0");
    });

    it("51-T-175: the older ticket has a worktree of its own: `develop` goes in there, that worktree keeps the branch, and the ticket lands from it; the main checkout is not touched", () => {
      const { world, work } = inFlight();
      const own = join(work, ".claude", "worktrees", "T-0");
      appendFileSync(join(work, ".git", "info", "exclude"), ".claude/worktrees/\n");
      world.git(work, "worktree", "add", "-q", own, OLDER_TICKET);
      const before = world.git(work, "rev-parse", "--abbrev-ref", "HEAD");
      const agent = agentIn(world, work);
      agent.compare(OLDER_TICKET, "merge", own);
      expect(agent.did).toEqual(["merged"]);
      expect(world.git(own, "rev-parse", "--abbrev-ref", "HEAD")).toBe(OLDER_TICKET);
      expect(world.ask(work, "switch", "-q", OLDER_TICKET).status, "git holds a branch in one folder only").toBe(128);
      agent.lands(OLDER_TICKET, "squash", own);
      expect(world.show(world.host, DEVELOP, "t-0.txt")).toBe("ticket 0");
      expect(world.git(work, "rev-parse", "--abbrev-ref", "HEAD")).toBe(before);
      kept(world, work);
    });

    it("51-T-175: a new ticket is cut from `develop` while an older ticket with open work is checked out here: the work is committed on its branch, the file stays, and the older ticket opens and lands here later", () => {
      for (const text of [recordOf("a"), recordOf("old")]) {
        const { world, work } = inFlight();
        standOn(work, world, OLDER_TICKET, text);
        writeFileSync(join(work, "t-0.txt"), "ticket 0, open work\n");
        const agent = agentIn(world, work, { text });
        agent.cut(NEW_TICKET);
        expect(agent.did).toEqual(["open work committed", "left the checkout", `cut ${NEW_TICKET}`]);
        expect(world.show(work, OLDER_TICKET, "t-0.txt")).toBe("ticket 0, open work");
        world.commit(work, { "t-9.txt": "ticket 9\n" }, "work on T-9");
        agent.lands(NEW_TICKET, "squash");
        agent.open(OLDER_TICKET, "merge");
        agent.lands(OLDER_TICKET, "merge");
        expect(world.show(world.host, DEVELOP, "t-9.txt")).toBe("ticket 9");
        expect(world.show(world.host, DEVELOP, "t-0.txt")).toBe("ticket 0, open work");
      }
    });

    it("51-T-175: the same while an old local `main` is checked out: the file stays, and open work goes onto a working branch, not onto `main`", () => {
      for (const [text, open] of [[recordOf("a"), true], [recordOf("old"), false]] as const) {
        const { world, work } = inFlight();
        standOn(work, world, "main", text);
        const main = world.at(work, MAIN);
        if (open) put(work, "idea.md", "an idea\n");
        const agent = agentIn(world, work, { text });
        agent.cut(NEW_TICKET);
        expect(agent.did).toEqual([...(open ? ["open work committed"] : []), "left the checkout", `cut ${NEW_TICKET}`]);
        expect(world.at(work, MAIN)).toBe(main);
        if (open) expect(world.show(work, "grugops/open-work", "idea.md")).toBe("an idea");
        world.commit(work, { "t-9.txt": "ticket 9\n" }, "work on T-9");
        agent.lands(NEW_TICKET, "ff");
      }
    });

    it("51-T-175: `develop` still tracks the record, before the human's commands of case (d): an older and a new ticket go on in folders of their own, and after the human both open and land here", () => {
      const { world, work } = inFlight({ own: [OWN], waits: true });
      const agent = agentIn(world, work);
      agent.open(OLDER_TICKET, "rebase");
      agent.cut(NEW_TICKET);
      expect(agent.did).toEqual(["new folder", "new folder"]);
      const folder = agent.folders.get(NEW_TICKET) ?? "no folder";
      world.commit(folder, { "t-9.txt": "ticket 9\n" }, "work on T-9");
      // The gate reaches the step while `develop` still tracks the file: both sides track it, so both tickets stay where they are.
      for (const branch of [OLDER_TICKET, NEW_TICKET]) agent.compare(branch, "rebase");
      expect(agent.folders.size).toBe(2);
      kept(world, work);

      expect(humanTakesItOut(world, work)).toBe("by the two commands");
      checksAndPush(world, work);
      agent.compare(NEW_TICKET, "rebase");
      agent.lands(NEW_TICKET, "squash");
      agent.compare(OLDER_TICKET, "rebase");
      agent.lands(OLDER_TICKET, "ff");
      expect(agent.folders.size).toBe(0);
      for (const [path, was] of [["t-9.txt", "ticket 9"], ["t-0.txt", "ticket 0"], ["own.txt", "work from before the model"]]) expect(world.show(world.host, DEVELOP, path as string)).toBe(was);
      kept(world, work);
    });

    it("51-T-175: a tool made the ticket's branch from an older default branch, and Workflow 04 cuts it again with `git switch -C`: an equal file stays, and a file that differs shows in the status, which is a stop", () => {
      for (const text of [recordOf("old"), recordOf("a")]) {
        const { world, work } = inFlight({ commits: [] });
        standOn(work, world, OLDER_TICKET, text);
        expect(world.run(work, "startHoldsTarget").status).toBe(1);
        expect(world.run(work, "startList")).toEqual({ status: 0, out: "" });
        if (text === recordOf("a")) {
          expect(TICKET.includes("When the status prints anything, keep the branch, commit nothing, and stop."), "Workflow 04 stops there").toBe(true);
          expect(status(world, work)).toBe(`M ${RECORD}`);
          continue;
        }
        expect(status(world, work)).toBe("nothing");
        const agent = agentIn(world, work, { text });
        agent.cut(OLDER_TICKET, "recreate");
        expect(world.run(work, "startHoldsTarget").status).toBe(0);
        world.commit(work, { "t-0.txt": "ticket 0\n" }, "work on T-0");
        agent.lands(OLDER_TICKET, "squash");
      }
    });

    it("51-T-175: the first ticket of a clean project: the questions go to the checkout and to the start, not to a branch that does not exist yet; each exits 0, no folder is made, and the ticket lands (BRANCH-06, T-51-188)", () => {
      const { world, work } = configured(INSTALLED);
      expect(keepOut(world, work).committed).toBe(true);
      finish(world, work);
      expect(world.run(work, "refTracks", { "<ref>": `refs/heads/${NEW_TICKET}` }).status, "the name of the new branch").toBe(128);
      const agent = agentIn(world, work);
      agent.cut(NEW_TICKET);
      expect(agent.did).toEqual([`cut ${NEW_TICKET}`]);
      world.commit(work, { "t-9.txt": "ticket 9\n" }, "work on T-9");
      agent.compare(NEW_TICKET, "rebase");
      agent.lands(NEW_TICKET, "squash");
      expect(world.show(world.host, DEVELOP, "t-9.txt")).toBe("ticket 9");
      expect(agent.folders.size).toBe(0);
      kept(world, work);
    });

    it("51-T-175: no branch tracks the record: an older ticket opens here as before, without a folder (BRANCH-06)", () => {
      const { world, work } = inFlight({ onBase: false });
      const agent = agentIn(world, work);
      agent.open(OLDER_TICKET, "merge");
      expect(agent.did).toEqual([`opened ${OLDER_TICKET}`]);
      // That branch has no ignore line yet, so the look before the commit names the file, and the ticket carries the line (PA-29, open).
      agent.compare(OLDER_TICKET, "merge");
      agent.lands(OLDER_TICKET, "squash");
      expect(agent.did).toEqual([`opened ${OLDER_TICKET}`, "the look named the file"]);
      kept(world, work);
    });

    it("51-T-175: every branch tracks the record, as under `trunk`: both answers are the same, no folder is made, and the person's text stays and shows as changed (BRANCH-06; PA-25, open)", () => {
      const world = new World({ "readme.txt": "start\n", ...INSTALLED, ...OLD_RECORD });
      const work = world.clone("work");
      world.git(work, "branch", "-q", OLDER_TICKET);
      put(work, RECORD, recordOf("a"));
      const agent = agentIn(world, work, { target: "main" });
      agent.open(OLDER_TICKET, "rebase");
      agent.compare(OLDER_TICKET, "rebase");
      agent.cut(NEW_TICKET);
      expect(agent.did).toEqual([`opened ${OLDER_TICKET}`, `cut ${NEW_TICKET}`]);
      expect(status(world, work)).toBe(`M ${RECORD}`);
    });

    for (const [state, onBase, first] of [
      ["added the record itself beside a `develop` that never had it", false, { [RECORD]: recordOf("ticket") }],
      ["changed the record while `develop` took it out", true, { [RECORD]: recordOf("ticket") }],
    ] as const) {
      for (const how of ["merge", "rebase"] as const) {
        for (const conflict of [false, true]) {
          it(`51-T-175: a ticket ${state}, with a ${how}${conflict ? " that also stops on another file" : ""}: \`git rm\` in the new folder ends it, the branch opens and lands here, and \`develop\` holds no record (PA-31, open)`, () => {
            const { world, work } = inFlight({
              onBase,
              commits: [
                { ...first, "t-0.txt": "ticket 0\n", ...(conflict ? { "readme.txt": "the ticket\n" } : {}) },
                { [RECORD]: recordOf("ticket", ', "rules": 2') },
              ],
            });
            if (conflict) landedBeside(world, work, { "readme.txt": "another ticket\n" });
            const agent = agentIn(world, work);
            agent.open(OLDER_TICKET, how);
            expect(agent.did.filter((step) => step === "taken out").length, "the `git rm` of the text ran").toBeGreaterThan(0);
            kept(world, work);
            agent.lands(OLDER_TICKET, "squash");
            expect(world.show(world.host, DEVELOP, "t-0.txt")).toBe("ticket 0");
            kept(world, work);
          });
        }
      }
    }

    it("51-T-175: the kit in a subfolder: both questions run in the kit's folder and find its record, and with `--full-tree` the second one finds nothing", () => {
      const path = `kit/${RECORD}`;
      const world = new World({ "readme.txt": "start\n", [path]: recordOf("old") });
      const top = world.clone("work");
      const kit = join(top, "kit");
      world.git(top, "branch", "-q", OLDER_TICKET);
      world.git(top, "switch", "-q", "--no-track", "-c", "develop", BASE);
      world.git(top, "rm", "-q", "--cached", "--", path);
      world.commit(top, { "kit/.gitignore": `${RECORD}\n` }, "chore: stop tracking the install record");
      put(top, path, recordOf("a"));
      expect(world.git(kit, "ls-tree", "--full-tree", "--name-only", OLDER_TICKET, "--", RECORD)).toBe("");
      const agent = agentIn(world, kit, { sub: "kit" });
      agent.open(OLDER_TICKET, "merge");
      expect(agent.did).toEqual(["new folder", "merged", "folder removed", `opened ${OLDER_TICKET}`]);
      expect(textOf(top, path)).toBe(recordOf("a"));
      expect(status(world, top)).toBe("nothing");
    });

    it("51-T-175: under `flow: pr` the ticket is brought up to date the same way, its push needs no force, and after a human's merge on the host no branch there that work lands on holds the record", () => {
      const { world, work } = inFlight({ pushed: true });
      const agent = agentIn(world, work);
      agent.open(OLDER_TICKET, "merge");
      expect(world.run(work, "pushTicket", { "<branch>": OLDER_TICKET }).status).toBe(0);
      const human = join(world.base, "human");
      world.git(human, "fetch", "-q", "origin");
      world.git(human, "switch", "-q", "-c", "develop", ON_REMOTE);
      world.git(human, "merge", "-q", "--no-ff", "-m", "merge T-0", `origin/${OLDER_TICKET}`);
      world.git(human, "push", "-q", "origin", `develop:${DEVELOP}`);
      hostIsClean(world);
      expect(world.show(world.host, DEVELOP, "t-0.txt")).toBe("ticket 0");
      fetchBoth(world, work);
      expect(world.run(work, "takeTargetElsewhere").status).toBe(0);
      agent.open("develop", "merge");
      kept(world, work);
    });

    it("51-T-175: a merge in progress in the main checkout: git refuses the way off with exit 128, and the file is put back with its text", () => {
      const { world, work } = inFlight({ commits: [{ "readme.txt": "the ticket\n" }] });
      landedBeside(world, work, { "readme.txt": "another ticket\n" });
      standOn(work, world, OLDER_TICKET, recordOf("a"));
      aside(world, work, () => expect(world.ask(work, "merge", "-q", DEVELOP).status).toBe(1));
      asWritten(["leaveCheckout"]);
      aside(world, work, () => expect(world.run(work, "leaveCheckout", { "<ref>": DEVELOP }).status).toBe(128));
      expect(textOf(work, RECORD)).toBe(recordOf("a"));
    });
  });

  describe("a folder without a commit (51-31; 51-WR-10, BRANCH-08, T-51-167)", () => {
    const FOLDER = "A folder without a commit.";
    const DELIVERY = `${JSON.stringify({ delivery: { flow: "pr" }, mode: "lean" }, null, 2)}\n`;
    /** What the project has on the host. Three of these files are in the person's folder too, with another text. */
    const PROJECT: Files = { "AGENTS.md": "# the project\nhost line\n", [IGNORE]: "dist\nnode_modules\n", [CONFIG]: DELIVERY, "src.txt": "source\n" };
    const LOCAL: Files = { "AGENTS.md": "# mine\ngrugops line\n", [IGNORE]: "node_modules\n", [CONFIG]: "{}\n", "memory-bank/board.md": "board\n" };
    const SAME_NAME = [IGNORE, CONFIG, "AGENTS.md"];
    const names = { "<workflow>": "bootstrap-greenfield", "<id>": "1", "<name>": "main", "<target>": "main", "<branch>": "grugops/ticket-to-pr-T-1" };

    /** A folder in which `git init` ran with the first branch `first`, with the setup's files and the person's record. */
    const folder = (world: World, first: string, url: string | null, more: Files = { [RECORD]: recordOf("a") }): string => {
      const name = `folder-${first}`;
      fixtureGit(world.base, ["init", "-q", "-b", first, name], world.env);
      const dir = join(world.base, name);
      if (url !== null) world.git(dir, "remote", "add", "origin", url);
      for (const [path, text] of Object.entries({ ...LOCAL, ...more })) put(dir, path, text);
      return dir;
    };
    const movedTo = (dir: string): string => `${dir}-moved`;
    const savedTo = (dir: string): string => `${dir}-saved`;

    /** Moves `path` from one folder to another. */
    const move = (from: string, to: string, path: string): void => {
      mkdirSync(dirname(join(to, ...path.split("/"))), { recursive: true });
      renameSync(join(from, ...path.split("/")), join(to, ...path.split("/")));
    };

    /** The paragraph, step by step. The answer is what was done, on one line, so that a report of a failure stays readable. Without the paragraph, the two commands of the older one are the way. */
    const begin = (world: World, dir: string): string => {
      const did: string[] = [];
      if (paragraphOf(FOLDER) === "") {
        for (const name of ["humanGoToFirst", "humanFirstCommit"] as const) expect(world.run(dir, name, names).status).toBe(0);
        world.git(dir, "switch", "-q", "-c", guard);
        return "the two commands";
      }
      asWritten(["headHasCommit", "askHeads"]);
      // The switch is run as the paragraph gives it, so a case without its option shows what git then does.
      const cut = /with `(git switch [^`]+)`/.exec(paragraphOf(FOLDER))?.[1] ?? "no switch";
      if (world.run(dir, "headHasCommit").status !== 1) return "it has a commit";
      const remotes = world.git(dir, "remote").split(/\r?\n/).filter((r) => r !== "");
      const withCommits: string[] = [];
      for (const remote of remotes) {
        const answer = world.read(dir, ...argsOf(COMMANDS.askHeads.text, { "<remote>": remote }));
        if (answer.status !== 0) return "ask the human";
        if (answer.out !== "") withCommits.push(remote);
      }
      if (withCommits.length === 0) return "no remote has a commit";
      did.push("the remote has commits");

      expect(SETUP.includes("Run `git fetch <remote>`."), "the fetch").toBe(true);
      expect(world.git(dir, "fetch", "-q", "origin")).toBe("");
      const { name } = find(world, dir);
      expect(name, "the branch that Workflow 05 step 7 finds").toBe("main");
      const record = existsSync(join(dir, ...RECORD.split("/")));
      // Git names the files in the way from the top folder. That is `dir`, except when the kit is in a subfolder.
      const top = world.git(dir, "rev-parse", "--show-toplevel");
      if (paragraphOf(FOLDER).includes("Git refuses that switch while files of the same names are staged, also when you move them out.")) {
        const there = paragraphOf(FOLDER).includes("Run the next four commands in the top folder, which `git rev-parse --show-toplevel` prints.") ? world.run(dir, "topFolder").out : dir;
        if (world.run(there, "staged").out !== "") {
          const differs = world.read(there, ...argsOf(COMMANDS.stagedDiffers.text)).out;
          if (differs !== "") {
            expect(existsSync(savedTo(dir)), "the folder for the staged texts is new").toBe(false);
            const saved = world.run(there, "saveStaged", { "<folder>": savedTo(dir) });
            expect(saved.status, saved.out).toBe(0);
            did.push(`saved ${differs.split(/\r?\n/).join(", ")}`);
          }
          expect(world.run(there, "emptyIndex").status).toBe(0);
          did.push("index emptied");
        }
      }
      if (record) move(dir, movedTo(dir), RECORD);
      const refused = world.ask(dir, ...argsOf(cut, names));
      const inTheWay = refused.status === 0 ? [] : refused.out.split(/\r?\n/).filter((l) => l.startsWith("\t")).map((l) => l.trim());
      if (refused.status !== 0) {
        for (const path of inTheWay) move(top, movedTo(dir), path);
        did.push(`moved ${inTheWay.sort().join(", ")}`);
        const answer = world.ask(dir, ...argsOf(cut, names));
        expect(answer.status, answer.out).toBe(0);
      }
      if (record) move(movedTo(dir), dir, RECORD);
      // The project's version stays, and only lines that it lacks come in. A `.json` file waits for the installer.
      for (const path of inTheWay.filter((p) => !p.endsWith(".json"))) {
        const there = textOf(top, path);
        const lacks = textOf(movedTo(dir), path).split("\n").filter((l) => l !== "" && !there.split("\n").includes(l));
        appendFileSync(join(top, ...path.split("/")), lacks.map((l) => `${l}\n`).join(""));
      }
      return did.join("; ");
    };

    /** How many lines of the host's `main` a commit takes away, by `git diff --numstat`. */
    const removed = (world: World, dir: string, ref = "HEAD"): number =>
      world.git(dir, "diff", "--numstat", BASE, ref).split(/\r?\n/).filter((l) => l !== "").reduce((sum, l) => sum + Number(l.split("\t")[1]), 0);
    const deletes = (world: World, dir: string): string => world.git(dir, "diff", "--name-only", "--diff-filter=D", BASE, "HEAD");

    for (const tracked of [false, true]) {
      it(`51-WR-10: a host with commits${tracked ? " that tracks an old record" : ""}, and a folder whose first branch is \`master\`, \`trunk\` or \`main\`: the setup's commit continues the host's \`main\`, no line of the project goes, and the first ticket starts`, () => {
        const world = new World({ ...PROJECT, ...(tracked ? OLD_RECORD : {}) });
        for (const first of ["master", "trunk", "main"]) {
          const dir = folder(world, first, world.host);
          expect(world.run(dir, "anyCommit"), first).toEqual({ status: 0, out: "" });
          const did = begin(world, dir);
          // With the paragraph on the record after it, as step 12 says.
          if (paragraphOf(FOLDER) !== "") expect(settle(world, dir).did).toEqual(tracked ? ["left tracked"] : ["question 1", "line added", "question 0"]);
          commitSetup(world, dir);
          expect(world.run(dir, "fetchBase", names).status).toBe(0);
          expect(world.ask(dir, "merge-base", "HEAD", BASE).status, "a shared history with the host's `main`").toBe(0);
          expect(did, first).toBe(`the remote has commits; moved ${SAME_NAME.join(", ")}`);
          expect(world.git(dir, "symbolic-ref", "HEAD")).toBe(`refs/heads/${guard}`);
          expect(deletes(world, dir)).toBe("");
          expect(removed(world, dir)).toBe(0);
          expect(textOf(dir, "AGENTS.md")).toBe("# the project\nhost line\n# mine\ngrugops line\n");
          // The configuration is the project's own, so step 12 finds its `delivery` key.
          expect(textOf(dir, CONFIG)).toBe(DELIVERY);
          expect(world.git(dir, "diff", "--name-only", BASE, "HEAD", "--", CONFIG)).toBe("");
          for (const path of SAME_NAME) expect(textOf(movedTo(dir), path), path).toBe(LOCAL[path]);
          expect(textOf(dir, RECORD)).toBe(recordOf("a"));
          expect(world.ask(dir, "grep", "-q", "/home/a/", "HEAD").status, "no commit holds the person's paths").toBe(1);

          expect(find(world, dir).name).toBe("main");
          expect(makeDefault(world, dir, "main").made).toBe(true);
          for (const name of ["startTicketBranch", "startHoldsTarget"] as const) expect(world.run(dir, name, names).status, name).toBe(0);
          expect(textOf(dir, RECORD)).toBe(recordOf("a"));
        }
      });
    }

    it("51-WR-10: the check on removed lines is red when the local files are copied over the project's", () => {
      const world = new World(PROJECT);
      const dir = folder(world, "master", world.host);
      expect(begin(world, dir)).toContain("; moved ");
      settle(world, dir);
      commitSetup(world, dir);
      expect(removed(world, dir)).toBe(0);
      world.commit(dir, { "AGENTS.md": LOCAL["AGENTS.md"] ?? "", [CONFIG]: LOCAL[CONFIG] ?? "" }, "the setup's own files instead");
      expect(removed(world, dir)).toBeGreaterThan(0);
    });

    it("51-WR-10: after a plain `git fetch` the older question prints a commit, so only `HEAD` shows the state; and a `main` that is made before the switch makes the next commit delete the project's files", () => {
      asWritten(["headHasCommit", "anyCommit"]);
      expect(paragraphOf(FOLDER).includes("Make no local `<name>` before that switch, because your commit would then delete the project's files."), "the text forbids it").toBe(true);
      const world = new World(PROJECT);
      const dir = folder(world, "main", world.host, {});
      world.git(dir, "fetch", "-q", "origin");
      expect(world.run(dir, "anyCommit").out).not.toBe("");
      expect(world.run(dir, "headHasCommit")).toEqual({ status: 1, out: "" });

      const trap = folder(world, "main-trap", world.host, {});
      world.git(trap, "symbolic-ref", "HEAD", MAIN);
      world.git(trap, "fetch", "-q", "origin");
      world.git(trap, "branch", "-q", "main", BASE);
      world.git(trap, "switch", "-q", "-c", guard);
      world.git(trap, "add", "--", "memory-bank");
      world.git(trap, "commit", "-q", "-m", "chore: set the factory up");
      expect(deletes(world, trap).split(/\r?\n/)).toContain("src.txt");

      expect(begin(world, dir)).toContain("the remote has commits");
      commitSetup(world, dir);
      expect(deletes(world, dir)).toBe("");
    });

    it("51-WR-10: an empty host, no remote and no record: nothing is in the way, and the two commands of a new repository stay the way to the first ticket (BRANCH-08)", () => {
      const world = new World();
      fixtureGit(world.base, ["init", "-q", "--bare", "-b", "main", "empty.git"], world.env);
      for (const [first, url] of [["trunk", join(world.base, "empty.git")], ["master", null]] as const) {
        const dir = folder(world, first, url, {});
        if (url !== null) expect(world.run(dir, "askHeads")).toEqual({ status: 0, out: "" });
        expect(begin(world, dir)).toBe("no remote has a commit");
        expect(settle(world, dir).did).toEqual(["no file"]);
        expect(world.run(dir, "anyCommit")).toEqual({ status: 0, out: "" });
        for (const name of ["humanGoToFirst", "humanFirstCommit"] as const) expect(world.run(dir, name, names).status, name).toBe(0);
        world.git(dir, "switch", "-q", "-c", guard);
        commitSetup(world, dir);
        expect(find(world, dir).name).toBe("main");
        expect(world.run(dir, "startTicketBranch", names).status).toBe(0);
      }
    });

    it("51-WR-10: a remote that does not answer is a question to the human, and no branch and no commit is made; a folder whose `HEAD` has a commit asks no remote", () => {
      expect(paragraphOf(FOLDER).includes("On any exit but `0`, ask the human whether that remote has commits, and commit nothing before the answer."), "the text asks").toBe(true);
      const world = new World(PROJECT);
      const silent = folder(world, "master", join(world.base, "gone.git"));
      expect(begin(world, silent)).toBe("ask the human");
      expect(world.git(silent, "for-each-ref")).toBe("");
      expect(world.run(silent, "headHasCommit").status).toBe(1);

      const work = world.clone("work");
      world.git(work, "remote", "set-url", "origin", join(world.base, "gone.git"));
      expect(begin(world, work)).toBe("it has a commit");
    });

    // Plan 51-34 (2026-12-30; T-51-188): the convention's sentence on an older branch speaks of an existing one. A new branch of another
    // workflow is not asked for, so no question stops an agent where `HEAD` has no commit.
    for (const host of [null, "a remote with commits"] as const) {
      it(`51-T-175: a folder without a commit${host === null ? ", in a new repository" : ` beside ${host}`}: section (a) of the commit convention stops nothing on the way to the first commit, which stands on the working branch without the record (T-51-188)`, () => {
        const world = new World(PROJECT);
        const dir = folder(world, "main", host === null ? null : world.host);
        // The guard: `HEAD` with exit 128 is a repository without a commit, not a folder without a branch.
        expect(world.read(dir, "rev-parse", "--abbrev-ref", "HEAD")).toEqual({ status: 128, out: "HEAD" });
        expect(CONVENTION.includes("When the command prints `HEAD` and exits `0`, no branch is checked out."), "the guard names exit 0").toBe(true);
        // Its pointer to Workflow 05: which branch it is asked for. The questions are those of the paragraph there.
        const pointer = /Before you open (an existing|another) branch in the main checkout, do what Workflow 05 step 7 says about the installer's record\./.exec(CONVENTION);
        expect(pointer, "the pointer of the convention").not.toBeNull();
        if (pointer?.[1] !== "an existing") agentIn(world, dir).open(guard, "merge");
        // The first question answers without a commit all the same.
        const first = /Run `(git [^`]+)` and `git [^`]+`\. `<ref>` is the full name/.exec(GATE)?.[1] ?? "git no question";
        expect(world.read(dir, ...argsOf(first)), first).toEqual({ status: 0, out: "" });

        if (host === null) {
          expect(world.ask(dir, "switch", "-q", "-c", guard).status).toBe(0);
        } else {
          expect(begin(world, dir)).toBe(`the remote has commits; moved ${SAME_NAME.join(", ")}`);
        }
        expect(settle(world, dir).mayCommit).toBe(true);
        world.git(dir, "add", "-A");
        expect(indexLook(world, dir)).toBe("");
        world.git(dir, "commit", "-q", "-m", "chore: set the factory up");
        expect(world.git(dir, "symbolic-ref", "--short", "HEAD")).toBe(guard);
        expect(tracks(world, dir, "HEAD")).toBe(false);
        expect(textOf(dir, RECORD)).toBe(recordOf("a"));
      });
    }

    // Plan 51-33 (2026-12-30; G-51-05 of 51-VERIFICATION.md, WR-14 of 51-REVIEW.md): the ordinary first step of a person is `git add -A`
    // after the install and before the agent starts. That the agent empties the index of a folder without a commit by itself, and
    // saves the staged texts first, is a planner's reading (PA-27). It is open, and no human has ruled on it.
    describe("files that the person staged before the agent started (51-33; 51-WR-14, G-51-05, BRANCH-08, T-51-176, T-51-177, T-51-187)", () => {
      const TRUNK = `${JSON.stringify({ delivery: { model: "trunk", flow: "local-main", merger: "agent", target: "main" } }, null, 2)}\n`;
      const NEWER = recordOf("a", ', "rules": 2');
      const SETTLED = ["unstaged", "question 1", "line added", "question 0"];
      const push = "git push <remote> <commit>:refs/heads/<pr_base>";

      /** Every file below `dir` with its text, without git's own folder. */
      const textsIn = (dir: string): Map<string, string> => {
        const found = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile());
        const paths = found.map((e) => relative(dir, join(e.parentPath, e.name)).split("\\").join("/")).filter((p) => !p.startsWith(".git/"));
        return new Map(paths.map((p) => [p, textOf(dir, p)]));
      };
      /** The commits, on any branch of `dir`, that hold the record or a change of it. */
      const commitsWithRecord = (world: World, dir: string, path = RECORD): string => world.git(dir, "log", "--all", "--format=%h", "--", path);
      const emptyHost = (world: World): string => {
        fixtureGit(world.base, ["init", "-q", "--bare", "-b", "main", "empty.git"], world.env);
        return join(world.base, "empty.git");
      };
      it("51-WR-14: state A: a new repository, an empty host, `git add -A` and answer 3: no commit on the host or here holds the record after the human's push of the base, and the file is here and ignored", () => {
        const world = new World();
        const empty = emptyHost(world);
        const dir = folder(world, "main", empty);
        world.git(dir, "add", "-A");
        const before = textsIn(dir);

        // The paragraphs in the order in which the text has them.
        const steps = [
          { title: FOLDER, act: () => expect(begin(world, dir)).toBe("no remote has a commit") },
          { title: ABOUT_RECORD, act: () => settle(world, dir) },
          {
            title: "The setup order after answer 3: first the host.",
            act: () => {
              expect(paragraphOf("The setup order after answer 3: first the host.").includes(`\`${push}\``), "the human's push of the base").toBe(true);
              world.git(dir, "switch", "-q", "-c", guard);
              commitAll(world, dir);
              expect(world.ask(dir, ...argsOf(push, { "<commit>": world.at(dir, "HEAD") })).status).toBe(0);
            },
          },
        ].sort((a, b) => SETUP.indexOf(`   **${a.title}**`) - SETUP.indexOf(`   **${b.title}**`));
        for (const { act } of steps) act();

        expect(world.git(empty, "ls-tree", "-r", "--name-only", MAIN).split(/\r?\n/)).toContain("AGENTS.md");
        expect(commitsWithRecord(world, empty), "any commit on the host").toBe("");
        expect(commitsWithRecord(world, dir), "any commit here").toBe("");
        expect(world.run(dir, "recordIgnored").status).toBe(0);
        expect(status(world, dir)).toBe("nothing");
        for (const [path, text] of before) if (path !== IGNORE) expect(textOf(dir, path), path).toBe(text);
      });

      it("51-WR-14: state B: a new repository, `git add -A` and no answer: the human's two commands commit the other staged files without the record, and the first ticket's branch is cut from the name that Workflow 05 step 7 finds", () => {
        asWritten(["humanGoToFirst", "humanFirstCommit"]);
        const suggested = /Without an answer you write no setting, so suggest `([^`]+)` there\./.exec(SETUP)?.[1] ?? "no name";
        const world = new World();
        for (const first of ["master", "main"]) {
          const dir = folder(world, first, null);
          world.git(dir, "add", "-A");
          expect(begin(world, dir)).toBe("no remote has a commit");
          const { did } = settle(world, dir);
          for (const name of ["humanGoToFirst", "humanFirstCommit"] as const) expect(world.run(dir, name, { ...names, "<name>": suggested }).status, name).toBe(0);
          expect(world.git(dir, "ls-tree", "-r", "--name-only", "HEAD", "--", "AGENTS.md"), "the human's commit takes what is staged").toBe("AGENTS.md");
          expect(commitsWithRecord(world, dir), "the human's commit").toBe("");
          expect(did).toEqual(SETTLED);
          world.git(dir, "switch", "-q", "-c", guard);
          commitSetup(world, dir);
          expect(commitsWithRecord(world, dir)).toBe("");
          const { name } = find(world, dir);
          expect(name).toBe(suggested);
          expect(world.run(dir, "startTicketBranch", { ...names, "<target>": name ?? "" }).status).toBe(0);
          expect(textOf(dir, RECORD)).toBe(recordOf("a"));
        }
      });

      it("51-WR-14: state C: a clone with commits, `git add .` and `trunk`: no commit holds the record, and the file keeps its text after the switch to `main`", () => {
        const world = new World({ "readme.txt": "start\n", ...INSTALLED });
        const work = world.clone("work");
        for (const [path, text] of Object.entries({ "AGENTS.md": "rules\n", [RECORD]: recordOf("a") })) put(work, path, text);
        world.git(work, "add", ".");
        expect(begin(world, work)).toBe("it has a commit");
        world.git(work, "switch", "-q", "--no-track", "-c", guard, BASE);
        put(work, CONFIG, TRUNK);
        const { did } = settle(world, work);
        commitSetup(world, work);
        expect(commitsWithRecord(world, work)).toBe("");
        expect(did).toEqual(SETTLED);
        expect(status(world, work)).toBe("nothing");
        expect(world.ask(work, "switch", "-q", "main").status).toBe(0);
        expect(existsSync(join(work, ...RECORD.split("/"))), "the file after the switch").toBe(true);
        expect(textOf(work, RECORD)).toBe(recordOf("a"));
      });

      it("51-WR-14: state D: a folder without a commit beside a remote with commits, and `git add -A`: the switch exits 0, the setup's commit continues the host's history without the record, and each file and both staged texts that no file holds are kept (PA-27, open)", () => {
        const world = new World(PROJECT);
        for (const first of ["master", "trunk", "main"]) {
          const dir = folder(world, first, world.host, { [RECORD]: recordOf("a"), "changed.txt": "the staged text\n", "gone.txt": "a text that only the index holds\n" });
          world.git(dir, "add", "-A");
          put(dir, "changed.txt", "the newer text\n");
          rmSync(join(dir, "gone.txt"));
          const before = textsIn(dir);

          expect(begin(world, dir)).toBe(`the remote has commits; saved changed.txt, gone.txt; index emptied; moved ${SAME_NAME.join(", ")}`);
          expect(world.git(dir, "symbolic-ref", "HEAD")).toBe(`refs/heads/${guard}`);
          for (const [path, text] of before) expect(textOf(SAME_NAME.includes(path) ? movedTo(dir) : dir, path), path).toBe(text);
          expect(textOf(savedTo(dir), "changed.txt")).toBe("the staged text\n");
          expect(textOf(savedTo(dir), "gone.txt")).toBe("a text that only the index holds\n");

          expect(settle(world, dir).did).toEqual(["question 1", "line added", "question 0"]);
          commitSetup(world, dir);
          expect(world.ask(dir, "merge-base", "--is-ancestor", BASE, "HEAD").status, "the host's history goes on").toBe(0);
          expect(removed(world, dir)).toBe(0);
          expect(commitsWithRecord(world, dir)).toBe("");
          expect(textOf(dir, RECORD)).toBe(recordOf("a"));
        }
      });

      it("51-WR-14: state D with the kit in a subfolder and a file of the project's name staged in the top folder: from the kit's folder the setup empties the whole index, and the switch exits 0", () => {
        const world = new World(PROJECT);
        const top = folder(world, "master", world.host, { [`kit/${RECORD}`]: recordOf("a"), [`kit/${CONFIG}`]: "{}\n" });
        world.git(top, "add", "-A");
        const kit = join(top, "kit");
        // Read from the kit's folder, the index looks as if it held the kit alone.
        expect(world.git(kit, "ls-files").split(/\r?\n/).sort()).toEqual([CONFIG, RECORD]);
        const before = textsIn(top);
        expect(begin(world, kit)).toBe(`the remote has commits; index emptied; moved ${SAME_NAME.join(", ")}`);
        for (const [path, text] of before) expect(textOf(SAME_NAME.includes(path) ? movedTo(kit) : top, path), path).toBe(text);
        expect(settle(world, kit).did).toEqual(["question 1", "line added", "question 0"]);
        commitSetup(world, kit);
        expect(commitsWithRecord(world, kit)).toBe("");
        expect(world.ask(kit, "merge-base", "--is-ancestor", BASE, "HEAD").status).toBe(0);
      });

      for (const staged of [true, false]) {
        it(`51-WR-14: the folder's \`.gitignore\` names a file that the project tracks, and the person ${staged ? "staged it by force" : "did not stage it"}: git names it instead of replacing it, and its text is kept`, () => {
          const world = new World({ "src.txt": "source\n", "notes.local": "the project's notes\n" });
          const dir = folder(world, "master", world.host);
          put(dir, IGNORE, "*.local\n");
          put(dir, "notes.local", "my notes\n");
          if (staged) {
            world.git(dir, "add", "-A");
            world.git(dir, "add", "-f", "--", "notes.local");
          }
          expect(begin(world, dir)).toBe(`the remote has commits; ${staged ? "index emptied; " : ""}moved notes.local`);
          expect(textOf(movedTo(dir), "notes.local")).toBe("my notes\n");
        });
      }

      it("51-WR-14: the record changed after it was staged: git wants `-f` before it takes the file out of the index, and the newer text stays in the folder", () => {
        const world = new World();
        const dir = folder(world, "main", null);
        world.git(dir, "add", "-A");
        put(dir, RECORD, NEWER);
        expect(world.run(dir, "untrackRecord").status, "without `-f`").toBe(1);
        expect(settle(world, dir).did).toEqual(SETTLED);
        expect(textOf(dir, RECORD)).toBe(NEWER);
      });

      for (const answer of ["trunk", "answer 3"] as const) {
        it(`51-WR-14: \`main\` tracks the record, the person staged a change of it, ${answer}: the change is taken back${answer === "trunk" ? ", and the setup's commit keeps the old copy" : ", and \"Then the configuration\" still takes the file out with its own command"}`, () => {
          const world = new World({ "readme.txt": "start\n", ...INSTALLED, ...OLD_RECORD });
          const work = world.clone("work");
          put(work, RECORD, recordOf("a"));
          world.git(work, "add", "-A");
          world.git(work, "switch", "-q", "--no-track", "-c", guard, BASE);
          put(work, CONFIG, answer === "trunk" ? TRUNK : WITH_MODEL);
          expect(settle(world, work)).toEqual({ did: ["change taken back", "left tracked"], mayCommit: true });
          expect(textOf(work, RECORD)).toBe(recordOf("a"));
          if (answer === "trunk") {
            commitSetup(world, work);
            expect(world.git(work, "diff", "--name-only", BASE, "HEAD")).toBe(CONFIG);
            expect(status(world, work)).toBe(`M ${RECORD}`);
          } else {
            expect(keepOut(world, work)).toEqual({ did: "untracked, question 1, line added, question 0", committed: true });
            isOut(world, work);
          }
          expect(world.ask(work, "grep", "-q", "/home/a/", "HEAD").status, "no commit holds the person's paths").toBe(1);
          expect(textOf(work, RECORD)).toBe(recordOf("a"));
        });
      }

      for (const committed of [false, true]) {
        it(`51-WR-14: the kit in a subfolder, and its record is ${committed ? "committed there with a staged change: the change is taken back, and the file stays tracked" : "staged only: it leaves the index and stays in the folder"}`, () => {
          const path = `kit/${RECORD}`;
          const world = new World({ "readme.txt": "start\n", ...(committed ? { [path]: recordOf("old") } : {}) });
          const work = world.clone("work");
          const kit = join(work, "kit");
          put(work, path, recordOf("a"));
          world.git(work, "add", "-A");
          world.git(work, "switch", "-q", "--no-track", "-c", guard, BASE);
          put(kit, "AGENTS.md", "rules\n");
          expect(settle(world, kit).did).toEqual(committed ? ["change taken back", "left tracked"] : SETTLED);
          commitSetup(world, kit);
          expect(world.git(work, "ls-tree", "-r", "--name-only", "HEAD", "--", path)).toBe(committed ? path : "");
          if (committed) expect(world.show(work, "HEAD", path)).toBe(recordOf("old").trim());
          expect(textOf(work, path)).toBe(recordOf("a"));
        });
      }

      it("51-WR-14: a removal stays: `main` tracks the record, answer 3: after \"Then the configuration\" the paragraph on the record and the look at the index leave the removal alone, and the commit holds it (T-51-187)", () => {
        const world = new World({ "readme.txt": "start\n", ...INSTALLED, ...OLD_RECORD });
        const work = world.clone("work");
        put(work, RECORD, recordOf("a"));
        world.git(work, "switch", "-q", "--no-track", "-c", guard, BASE);
        put(work, CONFIG, WITH_MODEL);
        settle(world, work);
        expect(world.run(work, "untrackRecord").status).toBe(0);
        const again = settle(world, work);
        const look = indexLook(world, work);
        if (look !== "") settle(world, work);
        commitAll(world, work);
        expect(world.git(work, "diff", "--name-status", BASE, "HEAD", "--", RECORD)).toBe(`D\t${RECORD}`);
        expect(again).toEqual({ did: ["question 1", "line added", "question 0"], mayCommit: true });
        expect(look, "the look at the index names no removal").toBe("");
        expect(textOf(work, RECORD)).toBe(recordOf("a"));
      });

      // Plan 51-34 (2026-12-30; found by plan 51-33): the person staged the record and then deleted it. The index still holds it.
      for (const [state, inHead, stages, did, holds] of [
        ["in a repository without a commit", null, true, SETTLED, false],
        ["beside a `HEAD` that does not hold it", false, true, SETTLED, false],
        ["after a change of the copy that `main` tracks", true, true, ["change taken back", "left tracked"], true],
        ["and nothing of it is staged, while `main` tracks it", true, false, ["no file"], true],
        ["and it was never staged", false, false, ["no file"], false],
      ] as const) {
        it(`51-WR-14: the record is gone from the folder, ${state}: after the paragraph the look at the index is empty, and the commit holds ${holds ? "the old copy" : "no record"}`, () => {
          const world = new World({ "readme.txt": "start\n", ...INSTALLED, ...(inHead === true ? OLD_RECORD : {}) });
          const dir = inHead === null ? folder(world, "main", null) : world.clone("work");
          if (inHead !== null) world.git(dir, "switch", "-q", "--no-track", "-c", guard, BASE);
          put(dir, "AGENTS.md", "rules\n");
          if (stages) put(dir, RECORD, recordOf("a"));
          world.git(dir, "add", "-A");
          if (stages || inHead === true) rmSync(join(dir, ...RECORD.split("/")));
          expect(indexLook(world, dir), "the guard names it before the way out").toBe(stages ? RECORD : "");

          const settled = settle(world, dir);
          const look = indexLook(world, dir);
          // What is staged goes into the next commit, whoever makes it: the human's first one in a new repository, else the agent's.
          if (inHead === null) {
            for (const name of ["humanGoToFirst", "humanFirstCommit"] as const) expect(world.run(dir, name, names).status, name).toBe(0);
          } else {
            world.git(dir, "commit", "-q", "-m", "chore: set the factory up");
          }
          expect(world.git(dir, "ls-tree", "-r", "--name-only", "HEAD", "--", "AGENTS.md")).toBe("AGENTS.md");
          expect(world.ask(dir, "grep", "-q", "/home/a/", "HEAD").status, "no commit holds the person's paths").toBe(1);
          expect(tracks(world, dir, "HEAD")).toBe(holds);
          expect(look, "the look at the index after the paragraph").toBe("");
          expect(settled).toEqual({ did, mayCommit: true });
        });
      }

      it("51-WR-14: no record and nothing staged: no command that changes the index runs, and `git rm` on an empty index would exit 128 (BRANCH-08)", () => {
        const world = new World(PROJECT);
        const dir = folder(world, "master", world.host, {});
        expect(world.run(dir, "emptyIndex").status).toBe(128);
        expect(begin(world, dir)).toBe(`the remote has commits; moved ${SAME_NAME.join(", ")}`);
        expect(settle(world, dir).did).toEqual(["no file"]);
        expect(existsSync(savedTo(dir))).toBe(false);

        const alone = folder(world, "trunk", null);
        expect(begin(world, alone)).toBe("no remote has a commit");
        expect(settle(world, alone).did).toEqual(["question 1", "line added", "question 0"]);
        expect(world.git(alone, "ls-files")).toBe("");
      });
    });
  });
});

// Plan 51-18 (2026-12-27): the opening of a batch. A named human ruled that the gap is fixed (51-14-RULINGS.md, R-51-07). That a
// batch branch without a pull request is never used again, and that one word per commit is enough, is PA-12, which is open.
describe("a new batch branch that somebody else may have made (51-18; R-51-07)", () => {
  /** What git printed about `ref`, with the sign that stands first on that line. */
  const line = (answer: Answer, ref: string): string => answer.out.split(/\r?\n/).find((l) => l.includes(`:${ref}\t`)) ?? "";
  const batch = (n: string): string => `refs/heads/grugops/batch-${n}`;
  /** The number of the next batch, from the branches on the host alone. */
  const nextNumber = (world: World, cwd: string): string => {
    // The whole name counts, not one that only ends or starts like it (51-W-1).
    const numbers = world.run(cwd, "batchBranches").out.split(/\r?\n/).flatMap((l) => /\trefs\/heads\/grugops\/batch-(\d+)$/.exec(l)?.[1] ?? []);
    return String(Math.max(0, ...numbers.map(Number)) + 1);
  };

  it("R-51-07: another session made `grugops/batch-2` from an older tip: the question exits 0, and a push without it moves that branch with a line that does not start with `*`", () => {
    const world = new World();
    const { work } = withDevelop(world);
    const first = world.pushTip(work);
    const other = world.clone("other", "-b", "develop");
    expect(world.run(other, "pushNewBatch", { "<n>": "2", "<push-tip>": first }).status).toBe(0);
    const later = world.commit(work, { "t-2.txt": "ticket 2\n" }, "land T-2");

    expect(world.run(work, "askBatch", { "<n>": "2" }).status).toBe(0);
    expect(world.at(world.host, batch("2")), "a run that asked pushes nothing").toBe(first);

    // What the text did before: the push goes through and moves the other session's branch.
    const push = world.run(work, "pushNewBatch", { "<n>": "2" });
    expect(push.status).toBe(0);
    expect(world.at(world.host, batch("2"))).toBe(later);
    expect(line(push, batch("2")).startsWith(" \t"), push.out).toBe(true);
    expect(line(push, batch("2"))).toContain(`${first.slice(0, 7)}..${later.slice(0, 7)}`);
    // The same commit once more changes nothing, and that line does not start with `*` either.
    expect(line(world.run(work, "pushNewBatch", { "<n>": "2" }), batch("2")).startsWith("=")).toBe(true);

    expect(world.run(work, "askBatch", { "<n>": "3" }).status).toBe(2);
    expect(line(world.run(work, "pushNewBatch", { "<n>": "3" }), batch("3")).startsWith("*")).toBe(true);
    expect(world.at(world.host, batch("3"))).toBe(later);
  });

  it("51-W-1: beside `grugops/batch-3` the host has `grugops/batch-7$(id)`, `grugops/batch-x9` and a longer name that ends in `grugops/batch-9`: the next number is 4", () => {
    expect(
      BATCHES.includes("In both lists, count only a name that is `grugops/batch-` and digits, and put no other one into a command."),
      "Workflow 21 does not say which names count",
    ).toBe(true);
    const world = new World();
    const { work } = withDevelop(world);
    const odd = ["grugops/batch-7$(id)", "grugops/batch-x9", "x/refs/heads/grugops/batch-9"];
    for (const name of ["grugops/batch-3", ...odd]) world.git(world.host, "update-ref", `refs/heads/${name}`, world.at(world.host, DEVELOP));
    const printed = world.run(work, "batchBranches").out;
    for (const name of odd) expect(printed, "git prints the name too").toContain(`\trefs/heads/${name}`);
    expect(nextNumber(world, work)).toBe("4");
  });

  it("R-51-07: one human's word on a leftover branch is found once it is committed, on any branch of the clone, and not any more when that branch changed", () => {
    const world = new World();
    const { work } = withDevelop(world);
    expect(nextNumber(world, work), "a normal first batch").toBe("1");
    expect(world.run(work, "pushNewBatch", { "<n>": "1" }).status).toBe(0);
    const tip = world.run(work, "batchHead", { "<n>": "1" }).out.split(/\s+/)[0] as string;
    const target = world.at(work, DEVELOP);
    const word = (commit: string): Answer => world.run(work, "leftoverWord", { "<m>": "1", "<commit>": commit });
    expect(word(tip)).toEqual({ status: 0, out: "" });

    // The note is written and staged: the search reads commits only.
    world.git(work, "switch", "-q", "--no-track", "-c", "grugops/integration-branch-1", "develop");
    const note = ".grugops/context/integration-branch/notes/leftover-1.md";
    mkdirSync(dirname(join(work, ...note.split("/"))), { recursive: true });
    writeFileSync(join(work, ...note.split("/")), `---\nkind: decision\nby: human:someone\n---\nLeftover: grugops/batch-1 ${tip}\n`);
    expect(word(tip)).toEqual({ status: 0, out: "" });
    world.git(work, "add", "--", note);
    expect(word(tip)).toEqual({ status: 0, out: "" });
    world.git(work, "commit", "-q", "-m", "word on a leftover batch branch");
    const commit = world.at(work, "HEAD");

    for (const branch of ["grugops/integration-branch-1", "develop"]) {
      world.git(work, "switch", "-q", branch);
      const found = word(tip);
      expect(found.out, branch).not.toBe("");
      expect(commit.startsWith(found.out), branch).toBe(true);
    }
    expect(world.at(work, DEVELOP)).toBe(target);
    expect(world.at(world.host, DEVELOP)).toBe(target);
    expect(world.at(world.host, BATCH)).toBe(tip);

    // Two openings after the one word: both numbers are new, and the word still answers for the leftover branch.
    for (const n of ["2", "3"]) {
      expect(nextNumber(world, work)).toBe(n);
      expect(commit.startsWith(word(tip).out)).toBe(true);
      expect(world.run(work, "askBatch", { "<n>": n }).status).toBe(2);
      expect(line(world.run(work, "pushNewBatch", { "<n>": n }), batch(n)).startsWith("*")).toBe(true);
    }

    // The word on batch 1 is no word on batch 11, and none on a new commit of batch 1.
    expect(world.run(work, "leftoverWord", { "<m>": "11", "<commit>": tip }).out).toBe("");
    const other = world.clone("other", "-b", "grugops/batch-1");
    const moved = world.commit(other, { "more.txt": "more\n" }, "one more commit");
    world.git(other, "push", "-q", "origin", `HEAD:${BATCH}`);
    expect(world.run(work, "batchHead", { "<n>": "1" }).out.split(/\s+/)[0]).toBe(moved);
    expect(word(moved)).toEqual({ status: 0, out: "" });
  });
});

describe("a merged batch in a clone that lacks the older commits (51-18; R-51-24)", () => {
  it("R-51-24: in a clone made with `--depth 1` the check calls a right merge wrong; after `git fetch --unshallow` it exits 0, and a squash still exits 1", () => {
    for (const [method, right] of [["--no-ff", 0], ["--squash", 1]] as const) {
      const world = new World();
      const { batch } = withMergedBatch(world, method);
      const human = world.clone("later", "-b", "main");
      world.commit(human, { "after.txt": "one more commit on the base\n" }, "one more on the base");
      world.git(human, "push", "-q", "origin", "main:refs/heads/main");

      // A clone of a plain path ignores `--depth`, so this one names the host as a `file://` address.
      fixtureGit(world.base, ["clone", "-q", "--depth", "1", "--no-single-branch", pathToFileURL(world.host).href, "shallow"], world.env);
      const shallow = join(world.base, "shallow");
      const check = (): number => world.run(shallow, "batchInBase", { "<batch tip>": batch }).status;
      expect(world.run(shallow, "isShallow"), method).toEqual({ status: 0, out: "true" });
      expect(check(), method).toBe(1);
      expect(world.run(shallow, "unshallow").status, method).toBe(0);
      expect(world.run(shallow, "isShallow"), method).toEqual({ status: 0, out: "false" });
      expect(check(), method).toBe(right);
    }
  });
});

describe("the folder that ran the setup (51-18; R-51-46)", () => {
  it("R-51-46: with `develop` checked out here, `git worktree list --porcelain` prints the line that stops a landing elsewhere; after `git switch --detach` it does not", () => {
    const world = new World();
    const { work } = withDevelop(world);
    world.git(work, "switch", "-q", "develop");
    const lines = (): string[] => world.git(work, "worktree", "list", "--porcelain").split(/\r?\n/);
    const other = join(world.base, "other");
    world.git(work, "worktree", "add", "-q", "--detach", other);
    expect(lines()).toContain("branch refs/heads/develop");
    expect(world.ask(other, "switch", "develop").status, "git refuses the branch in a second folder").not.toBe(0);
    const before = world.at(work, DEVELOP);
    expect(world.run(work, "leaveTarget").status).toBe(0);
    expect(lines()).not.toContain("branch refs/heads/develop");
    expect(world.at(work, DEVELOP)).toBe(before);
    expect(world.ask(other, "switch", "develop").status).toBe(0);
  });
});

// The mirror push is no command of a workflow: the guide names it as one that no ask rule matches (install/README.md section 5).
describe("an open batch branch and a mirror push (51-19; R-51-15)", () => {
  it("R-51-15: `git push --mirror` deletes a batch branch that the clone has no local branch for, exit 0; a remote that denies deletions keeps it, exit 1", () => {
    for (const denies of [false, true]) {
      const world = new World();
      const { work, ticket } = withDevelop(world);
      expect(world.run(work, "pushBatch", { "<n>": "1" }).status).toBe(0);
      expect(world.has(work, BATCH), "a batch is pushed by commit id, so the clone has no such branch").toBe(false);
      if (denies) world.git(world.host, "config", "receive.denyDeletes", "true");

      const push = world.ask(work, "push", "--mirror", "origin");
      expect(push.status, push.out).toBe(denies ? 1 : 0);
      expect(world.has(world.host, BATCH), push.out).toBe(denies);
      if (denies) expect(world.at(world.host, BATCH)).toBe(ticket);
      expect(world.at(world.host, DEVELOP), "the integration branch stays in both").toBe(ticket);
    }
  });
});
