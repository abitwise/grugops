// recover.ts — the host recovery runnable: salvage (phase 49, plan 49-04, RECOV-02, D-14..D-18) and the worktree offer
// (plan 49-05, RECOV-03, D-19..D-23).
//
// WHAT IT IS. A kit-shipped runnable in the shape of claim.ts and upstream.ts: authored here, compiled to a committed
// recover.js, installed to tools/grugops/recover.js and run on a host with only Node and git present. Workflow 17 runs
// it at session start, before anything is re-spawned (D-13, D-19): `salvage` for each claim the sweep printed `dead` or
// `reclaimed`, then `worktrees` once, then `worktrees remove` only on a human's answer:
//   - `salvage TASK [--by ADAPTER] [--root DIR]` keeps what a dead agent left uncommitted without touching it (D-14,
//     D-15). For the checkout at the git top level of the root (the current directory, or `--root DIR`), and then for
//     each agent worktree under its `.claude/worktrees/` in path order, it builds a snapshot from what `git status`
//     names there (plan 49-09): in a temporary index (`GIT_INDEX_FILE` in a fresh directory under the system temporary
//     folder) started from HEAD's tree, it removes each path status names as deleted and reads each changed or new
//     path from disk, through `update-index` with the paths NUL-ended on stdin, never as a pathspec, so no ignore rule
//     can stop it. The real index is never copied or written. It writes a tree from that index, and, when the tree
//     differs from HEAD's outside `.grugops/`, builds a commit with `commit-tree` and creates the local branch
//     `grugops/salvage/<TASK>-<yyyymmdd>-<tree7>` at it with `update-ref` and an empty old value, which only creates.
//     The working tree, the real index, HEAD and the checked-out branch stay exactly as they were. Ignored files are
//     never read into the snapshot (D-16); each one is named on an `ignored` line instead. Each change the snapshot does
//     not hold is named on a `not salvaged` line. `ADAPTER` is the adapter the claim named in `by`; it goes into the
//     commit subject, and `unknown` stands in when it is not given.
//   - `worktrees [--root DIR]` lists the leftover agent worktrees under `.claude/worktrees/` and changes nothing. Each
//     removable one gets a number, in path order; each refused one is listed apart with its reason and gets none (D-21),
//     so no answer reaches it. A worktree whose reflog names a commit no local branch or remote-tracking ref contains
//     is refused (`commits only its reflog holds (SHORT)`, WR-05), also after an amend or a rebase: the safe direction.
//     The last line is the fingerprint of the numbered list.
//   - `worktrees remove ANSWER --list FINGERPRINT [--root DIR]` removes what a human chose from that list: `all`,
//     `none`, or numbers such as `1,3` (D-22). It lists again first, and refuses the whole answer when the fingerprint
//     differs (T-49-25). Each chosen worktree is read once more just before `git worktree remove`, and its branch is
//     then deleted with `git branch -d`, which keeps a branch git does not see as merged (D-23).
// A second run over the same edits finds the branch whose commit has the same tree and names it (`already salvaged`),
// also when HEAD has moved since, because the content is what D-14 and D-15 keep (49-REVIEW.md WR-06); so session
// start never piles up branches. The factory's own state alone (a queue move under
// `.grugops/`) is never salvaged.
//
// WHICH CHECKOUTS (D-18, D-20). The main checkout first, because an agent on the sequential path or on a host with no
// worktree isolation edits there; its snapshot line is followed by `main-checkout may hold a human's own work in
// progress`, since those edits may be the human's and not the dead agent's. Then each worktree `git worktree list
// --porcelain -z` names whose real path lies under the real path of `.claude/worktrees/`, the one folder grugops knows
// an agent host uses today; a worktree anywhere else is a human's and is neither salvaged nor named. A locked worktree
// is still snapshotted, because a snapshot changes nothing. A worktree whose directory is missing is skipped; git can
// also call a worktree prunable while its directory stands (its `.git` file is lost), and that one goes through the
// own-checkout check below like any other. A record
// whose path cannot be resolved (EACCES, ENOTDIR, a loop of links) is judged by its listed path as text: below
// `.claude/worktrees` it gets a `refused` line and is never salvaged, listed as removable or removed; anywhere else it
// is a human's and is passed over without a word, so it never stops a command (49-REVIEW.md WR-02). When
// `.claude` or `.claude/worktrees` is a symbolic link, no worktree there is salvaged and a `refused` line says so
// (T-49-20). A snapshot passes over every path inside a worktree git lists below the checkout (an agent's, or a human's
// own), because that is a checkout of its own, and so the main snapshot never holds a worktree's files, whatever
// ignore rule names `.claude/worktrees` (49-REVIEW.md CR-01). A folder right below `.claude/worktrees/` that holds
// files, no `.git` entry and no worktree git lists is a worktree whose record is gone or names another folder: it is
// refused with the WR-03 line, the main snapshot passes over it, and nothing of it is saved, because no record says
// whose files they are (an empty folder is left alone). Any other file under `.claude/worktrees/` is an ordinary
// untracked file and is read. A worktree carries no link to the task that made it, so a live agent's worktree from
// another session can be snapshotted under this task's name; the snapshot changes nothing, and the note Workflow 17
// records calls it unverified.
//
// WHAT A SNAPSHOT HOLDS (plan 49-09; 49-REVIEW.md CR-03, WR-04; D-16, D-24, D-27). The invariant: every path `git
// status` names outside `.grugops/` is either in the salvage commit or on its own `not salvaged WHERE PATH (REASON)`
// line, and any such line makes the exit code 1. After the tree is written, every status entry its diff against HEAD
// does not name is left out too, so the invariant holds for a case no rule lists. The reasons:
//   - `git ignores it, so it is never copied`: a staged new file an ignore rule names, also one the dead agent staged
//     with `git add -f` (D-16, D-27). It stays where it is; only staged new files are asked about, never a file HEAD
//     already holds, which keeps being tracked.
//   - `only the staging area holds this version, object SHORT`: a staged version that is not on disk (a file staged
//     and then deleted, or a staged change reverted on disk). SHORT is the first seven characters of the staged object
//     id; the object stays in the repository while the index names it, and `git cat-file -p SHORT` reads it back (D-24).
//   - `a submodule; only its commit id is kept`: the submodule's current commit id is in the tree, its own edits are not.
//   - `a git repository of its own; its files stay in it`: a nested repository inside the checkout.
//   - `this user cannot read it`: a regular file this user may not read; the other edits are still salvaged.
//   - `git could not open the folder`: a folder git skipped with a warning and exit 0.
//   - `the snapshot does not hold this change`: any other change the written tree does not hold.
// A file staged and then edited again is held as it is on disk; its staged version stays in the real index, which
// nothing here changes. A file an assume-unchanged or skip-worktree mark hides from status is read when it is on disk,
// so an edit there is held; a sparse checkout's files that are not on disk are never read, so they are never deletions.
// A snapshot reads only the files status names or a mark hides, so a clean filter never runs over an unchanged tracked
// file, and its cost grows with the changes, not with the repository.
//
// GIT MUST WORK IN THE WORKTREE ITSELF (49-REVIEW.md WR-03). In a worktree folder whose `.git` file is missing or
// damaged, git runs in the checkout above it, so a snapshot would store that checkout's view of the files under the
// worktree's name. Before any other git call there, `rev-parse --show-toplevel` must answer the folder itself, by real
// path; `worktrees` asks the same after the lock and prunable checks. A folder that fails it is refused with
// `its .git file is missing or damaged, so git cannot work in it`, or with git's own words.
//
// TWO SECOND TRIES (D-24). Before a damaged checkout is refused, what git itself can still read is saved, so no
// Orchestrator has to improvise git commands. Each try changes only the variables every git call of that checkout
// lays over recoverGitEnv, and neither writes, repairs, replaces or deletes the real index, a `.git` file or a
// worktree record (D-15).
//   - A lost `.git` file: git's records are read from the folders under the common git directory's `worktrees/`
//     (`rev-parse --git-common-dir`), each reached with lstat, so a symbolic link or a non-folder is no record, and
//     each `gitdir` file through a bounded read. When exactly one record's `gitdir` names `FOLDER/.git` (resolved
//     against the record's folder when relative, as `worktree.useRelativePaths` writes it; worktreeRecordFor), GIT_DIR
//     is set to that record and GIT_WORK_TREE to the folder, and the own-checkout check must then pass. The snapshot
//     runs, with the worktree's HEAD as parent and its files at their own paths, and the folder is still refused with
//     the WR-03 line after its snapshot lines, because no agent may work in it. No record, a record that names another
//     folder, or two that name this one: refused with nothing saved; its files stay on disk.
//   - An index git cannot read: when the first status call fails, HEAD names a commit and a lookup in the index fails
//     too, a temporary index is built from HEAD and every call runs with GIT_INDEX_FILE on it. The edits and new files
//     on disk are saved; the index marks, the staged versions and the ignore check of staged files are skipped, since
//     no staged entry can be read, and a force-added ignored file is never read, because status against an index built
//     from HEAD lists it as ignored (D-16, D-27). The checkout is then refused with `git cannot read its index, so what
//     only the index held is not saved (GIT'S WORDS)`. Under a sparse checkout (`core.sparseCheckout` true) there is no
//     second try: the files it leaves off the disk would read as deleted, so it is refused with `git cannot read its
//     index, and a sparse checkout leaves files off the disk that would read as deleted (GIT'S WORDS)` and nothing is
//     saved.
// So a `refused` line can follow a `salvaged` or `already salvaged` line for the same checkout: its files were saved,
// and it is still one no agent works in. A submodule that lost its own `.git` file shows no change in `git status`, so
// a salvage cannot see it (a residual).
//
// ONE LINE PER TASK AND REASON (D-24, plan 49-13). A salvage run that leaves something unsaved ends with one
// `salvage-left: TASK: REASON` line per distinct reason, sorted, after all other lines of the run. REASON is a fixed
// text: a reason of a `not salvaged` line without its `, object SHORT` part, or one fixed text per kind of `refused`
// line (`git cannot read its index`, `its .git file is missing or damaged`, `its path cannot be read`, `git could not
// snapshot it` for a refusal that carries git's own words, `the branch already exists with other content`, `worktrees
// there were not salvaged`). It holds no path, no object id, no WHERE and no word git chose, so the same task and
// reason print the same line on every run, and Workflow 17 can count the notes that open with it. `ignored` lines give
// none: D-16 leaves ignored files out by design.
//
// ONE CHECKOUT, ONE OUTCOME (49-REVIEW.md WR-01). A git call inside one checkout's salvage that fails, times out or
// cannot start, and any other error there, gives that checkout a `refused TASK WHERE: REASON` line with git's own
// words; the run goes on to the next checkout, and the exit code is 1 at the end. So one damaged checkout never stops
// the salvage of the others.
//
// WHAT IT NEVER DOES (D-15, D-23, T-49-16). No command here stashes, resets, cleans, checks out, forces, prunes, unlocks,
// pushes or merges anything. `salvage` and `worktrees` delete nothing, and `salvage` never writes the real index or the
// working tree: its only writes are git objects, one new branch per salvage, and the temporary index, whose directory it
// removes when the snapshot is written. `worktrees remove` deletes only the worktrees the answer names and their merged
// branches, never with a force flag, so git's own refusals stand and are printed. Every git call is exec
// form with the shell option off, a 20 s timeout (10 minutes for each call that builds a snapshot, SNAPSHOT_TIMEOUT_MS,
// because a large repository or a slow clean filter can pass 20 s; 10 minutes for a removal, because a stop halfway
// would leave half a worktree), and the embedded recoverGitEnv, which drops every inherited `GIT_*` variable and sets
// GIT_OPTIONAL_LOCKS=0, so a status read never rewrites the real index (T-49-17). The salvage
// commit's author and committer are the fixed `grugops salvage <salvage@grugops.invalid>` (49-RESEARCH.md A5), and its
// subject ends in `unverified` (T-49-21). A salvage branch stays local; Workflow 17 forbids an agent to push or merge it.
//
// THE D-12 CONTRACT.
//   exit 0 → the work is done.
//            `salvage`: stdout holds one line per checkout, `salvaged TASK BRANCH COMMIT WHERE`,
//            `already salvaged TASK BRANCH COMMIT WHERE` or `nothing to salvage TASK WHERE`, where WHERE is
//            `main-checkout` for the git top level and the path below it for a worktree, such as
//            `.claude/worktrees/w1`. After a `salvaged` or `already salvaged` line comes, for the main checkout,
//            `main-checkout may hold a human's own work in progress`, then up to 20 `ignored WHERE PATH` lines, one
//            per ignored path git reports there, then `ignored WHERE ... and N more` when there are more.
//            `nothing to salvage` is printed only for a checkout where no change is left out.
//            `worktrees`: `N WHERE BRANCH removable` lines (`detached` stands in for no branch), then
//            `refused WHERE: REASON` lines, then `gone WHERE (its directory is missing; pruning it is the human's call)`
//            lines, or `no agent worktrees under .claude/worktrees` when there are none of the three; last
//            `list FINGERPRINT`. A refused worktree is a listing's normal content, so it does not move the exit code.
//            `worktrees remove`: for each chosen worktree `removed WHERE`, then `deleted branch BRANCH` or
//            `kept branch BRANCH: GIT'S WORDS`; or `removed nothing` for the answer `none`.
//   exit 1 → an outcome to act on, never an error: a `not salvaged ...` line or a `refused ...` line. After a
//            checkout's `salvaged` or `already salvaged` line and its human-work line, and before its `ignored` lines,
//            comes one `not salvaged WHERE PATH (REASON)` line per change the snapshot does not hold, with a reason from
//            WHAT A SNAPSHOT HOLDS, up to 20 per checkout, then `not salvaged WHERE ... and N more` when there are more.
//            When nothing else changed there, those lines stand alone and no `nothing to salvage` line is printed. `refused .claude/worktrees is a symbolic
//            link; worktrees there were not salvaged` leaves the worktrees out after the main checkout is salvaged;
//            `refused TASK WHERE: the branch BRANCH already exists with other content (...)` changed nothing there.
//            `refused TASK WHERE: REASON` names a checkout git could not snapshot, or a worktree below
//            `.claude/worktrees` whose path cannot be read (`its path cannot be read (CODE)`); the other checkouts
//            were still salvaged (WR-01, WR-02). `refused TASK WHERE: its .git file is missing or damaged, so git
//            cannot work in it` and `refused TASK WHERE: git cannot read its index, so what only the index held is not
//            saved (...)` close that checkout's lines, after its snapshot lines when a second try saved its files
//            (WR-03, D-24).
//            Last come the `salvage-left: TASK: REASON` lines of ONE LINE PER TASK AND REASON, one per distinct reason
//            of the run's `not salvaged` and `refused` lines.
//            `refused .claude/worktrees is a symbolic link; worktrees there are not listed` is the whole output of
//            `worktrees` and `worktrees remove` then, with no list line. `refused the list changed since it was shown;
//            run recover.js worktrees again` and `refused the answer: REASON` removed nothing. `refused WHERE: REASON`
//            left that one chosen worktree in place; the others are still removed.
//   exit 2 → could not run: a bad argument, a task id or adapter outside the queue's name rule, a task id that makes
//            no valid branch name, a root that is not in a git work tree, or a worktree list git cannot give, all found
//            before anything is written; or a git call outside one checkout's salvage that fails, times out or cannot
//            start. A snapshot git cannot make is exit 1 (a `refused` line), never exit 2. Exit 2 prints nothing on
//            stdout and one `Error: ` line on stderr, which names each salvage branch this run already made and each
//            worktree it already removed, so a message never denies what it did. An unexpected error is exit 2 too.
//
// OUTPUT IS SANITIZED. Every value this program prints has each C0, C1 and DEL code point removed by the embedded
// stripControlChars (V7), and stdout is written once, at the end.
//
// BUILTINS ONLY. A host runs this file with no kit and no node_modules, so it imports `node:` builtins and nothing
// else, as namespaces, so the names the generated region imports never collide with its own.
//
// NOTHING HERE IS RETYPED. The git environment, the salvage identity, the branch name, the commit message, the
// porcelain parser, the factory-state rule, the snapshot plan, the reason texts, the unheld-change rule, the index
// entry parser, the worktree list parser, the removal verdict, the list fingerprint and the answer grammar sit in the
// generated region, copied verbatim from scripts/recover-model.ts
// (with the queue's name rule from scripts/claim.ts and the sanitizer from scripts/state-rules.ts) by
// scripts/generate-runnable-embeds.ts. scripts/runnable-embeds-freshness.ts fails CI when the region differs from a
// fresh derivation. The part below holds only argv, the git calls, the exit codes and the output lines.
//
// Voice: clear professional voice (CLAUDE.md hard rule): this program keeps work a dead agent left behind.

import * as nodeChild from "node:child_process";
import * as nodeFs from "node:fs";
import * as nodeOs from "node:os";
import * as nodePath from "node:path";

// <runnable-embeds> GENERATED — do not edit by hand; run `npm run generate:runnable-embeds`
import { createHash } from "node:crypto";
import { realpathSync } from "node:fs";
export const RUNNABLE_SET_STAMP = "sha256:e084fbe767c869ab175a8b1fc97c58f6a4c667d21883a7fcc53f2f03035b2b52";
export const RUNNABLE_SET = Object.freeze(["claim.js", "note.js", "recover.js", "run-bounded.js", "state-check.js", "state-roll.js", "trace-render.js", "upstream.js"] as const);
export const RUNNABLE_SELF = "recover.js";
// from scripts/state-rules.ts
export function stripControlChars(text: string, multiLine: boolean): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    const control = c < 0x20 || (c >= 0x7f && c <= 0x9f);
    if (!control || (multiLine && (c === 0x09 || c === 0x0a))) out += text[i];
  }
  return out;
}
// from scripts/claim.ts
export const QUEUE_TASK_NAME_RE = /^[A-Za-z0-9._-]+$/;
export function isSafeQueueName(name: string): boolean {
  // Reject empty, `.`/`..`, path separators, absolute paths, and anything outside the allowlist.
  return QUEUE_TASK_NAME_RE.test(name) && name !== "." && name !== "..";
}
// from scripts/context-io.ts
export function realPathNative(p: string): string {
  const native = (realpathSync as { native?: (q: string) => string }).native;
  return typeof native === "function" ? native(p) : realpathSync(p);
}
// from scripts/recover-model.ts
export const SALVAGE_BRANCH_PREFIX = "grugops/salvage/";
export const SALVAGE_IDENTITY = Object.freeze({ name: "grugops salvage", email: "salvage@grugops.invalid" });
export function recoverGitEnv(base: Readonly<Record<string, string | undefined>>): Record<string, string | undefined> {
  const env: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(base)) {
    if (!/^GIT_/i.test(key)) env[key] = value;
  }
  env.GIT_OPTIONAL_LOCKS = "0";
  env.GIT_LITERAL_PATHSPECS = "1";
  env.GIT_TERMINAL_PROMPT = "0";
  env.GIT_NO_REPLACE_OBJECTS = "1";
  return env;
}
export function salvageIdentityEnv(): Record<string, string> {
  return {
    GIT_AUTHOR_NAME: SALVAGE_IDENTITY.name,
    GIT_AUTHOR_EMAIL: SALVAGE_IDENTITY.email,
    GIT_COMMITTER_NAME: SALVAGE_IDENTITY.name,
    GIT_COMMITTER_EMAIL: SALVAGE_IDENTITY.email,
  };
}
export function salvageBranchName(task: string, date: Date, tree: string): string | null {
  if (!isSafeQueueName(task)) return null;
  if (Number.isNaN(date.getTime())) return null;
  if (!/^[0-9a-f]{7,}$/.test(tree)) return null;
  const day = date.toISOString().slice(0, 10).replace(/-/g, "");
  return `${SALVAGE_BRANCH_PREFIX}${task}-${day}-${tree.slice(0, 7)}`;
}
export function salvageCommitMessage(task: string, adapter: string): string {
  return (
    `grugops salvage: ${task} (${adapter}), unverified\n` +
    "\n" +
    "A snapshot of uncommitted edits found after the agent's process was gone. Nobody verified these edits, and in\n" +
    "the main checkout they may include a human's own work in progress. An agent never pushes or merges this branch.\n"
  );
}
export type PorcelainEntry = { readonly xy: string; readonly path: string; readonly from: string | null };
export function parsePorcelainZ(text: string): readonly PorcelainEntry[] | null {
  if (text === "") return [];
  if (!text.endsWith("\0")) return null;
  const fields = text.slice(0, -1).split("\0");
  const out: PorcelainEntry[] = [];
  for (let i = 0; i < fields.length; i++) {
    const field = fields[i] as string;
    if (field.length < 4 || field[2] !== " ") return null;
    const xy = field.slice(0, 2);
    const path = field.slice(3);
    if (/[RC]/.test(xy)) {
      const from = fields[i + 1];
      if (from === undefined || from === "") return null;
      out.push({ xy, path, from });
      i++;
    } else {
      out.push({ xy, path, from: null });
    }
  }
  return out;
}
export function onlyFactoryState(paths: readonly string[]): boolean {
  return paths.every((p) => p.startsWith(".grugops/"));
}
export type DiskKind = "file" | "directory" | "absent";
export type LeftOut = { readonly path: string; readonly reason: string };
export type SnapshotPlan = { readonly read: readonly string[]; readonly remove: readonly string[]; readonly left: readonly LeftOut[] };
export const LEFT_OUT_REASON = Object.freeze({
  nestedRepository: "a git repository of its own; its files stay in it",
  ignored: "git ignores it, so it is never copied",
  submodule: "a submodule; only its commit id is kept",
  unreadable: "this user cannot read it",
  stagedOnly: "only the staging area holds this version",
  unopened: "git could not open the folder",
  notHeld: "the snapshot does not hold this change",
});
export const REFUSED_REASON = Object.freeze({
  unreadableIndex: "git cannot read its index",
  lostGitFile: "its .git file is missing or damaged",
  pathUnreadable: "its path cannot be read",
  gitFailed: "git could not snapshot it",
  branchTaken: "the branch already exists with other content",
  linkedWorktrees: "worktrees there were not salvaged",
});
export function salvageLeftLines(task: string, reasons: readonly string[]): string[] {
  return [...new Set(reasons)].sort().map((reason) => `salvage-left: ${task}: ${reason}`);
}
export type SnapshotFacts = {
  readonly kindOf: (path: string) => DiskKind;
  readonly otherCheckout: (path: string) => boolean;
  readonly ignored: ReadonlySet<string>;
  readonly readable: (path: string) => boolean;
};
const UNMERGED_PAIRS: ReadonlySet<string> = new Set(["DD", "AU", "UD", "UA", "DU", "AA", "UU"]);
export function planSnapshot(entries: readonly PorcelainEntry[], facts: SnapshotFacts): SnapshotPlan {
  const read: string[] = [];
  const remove: string[] = [];
  const left: LeftOut[] = [];
  const leave = (path: string, reason: string): void => {
    if (!path.startsWith(".grugops/")) left.push({ path, reason });
  };
  for (const e of entries) {
    if (facts.otherCheckout(e.path)) continue;
    if (e.from !== null) remove.push(e.from);
    if (e.xy === "??" && e.path.endsWith("/")) leave(e.path, LEFT_OUT_REASON.nestedRepository);
    else if (UNMERGED_PAIRS.has(e.xy)) (facts.kindOf(e.path) === "absent" ? remove : read).push(e.path);
    else if (e.xy[1] === "D" || e.xy === "D ") {
      remove.push(e.path);
      if (e.xy[0] !== " " && e.xy[0] !== "D") leave(e.path, LEFT_OUT_REASON.stagedOnly);
    } else if (facts.ignored.has(e.path)) leave(e.path, LEFT_OUT_REASON.ignored);
    else if (facts.kindOf(e.path) === "directory") {
      read.push(e.path);
      leave(e.path, LEFT_OUT_REASON.submodule);
    } else if (!facts.readable(e.path)) leave(e.path, LEFT_OUT_REASON.unreadable);
    else read.push(e.path);
  }
  return { read, remove, left };
}
export function unheldChanges(entries: readonly PorcelainEntry[], changed: readonly string[], plan: SnapshotPlan): LeftOut[] {
  const held = new Set(changed);
  const taken = new Set([...plan.read, ...plan.remove]);
  const named = new Set(plan.left.map((l) => l.path));
  const out: LeftOut[] = [];
  for (const e of entries) {
    if (e.path.startsWith(".grugops/") || named.has(e.path) || !taken.has(e.path) || held.has(e.path)) continue;
    named.add(e.path);
    out.push({ path: e.path, reason: e.xy[0] !== " " && e.xy[0] !== "?" ? LEFT_OUT_REASON.stagedOnly : LEFT_OUT_REASON.notHeld });
  }
  return out;
}
export type IndexEntry = { readonly tag: string; readonly mode: string; readonly object: string; readonly stage: number; readonly path: string };
export function parseIndexEntriesZ(text: string): readonly IndexEntry[] | null {
  if (text === "") return [];
  if (!text.endsWith("\0")) return null;
  const out: IndexEntry[] = [];
  for (const field of text.slice(0, -1).split("\0")) {
    const m = /^(\S) ([0-7]{6}) ([0-9a-f]{40}|[0-9a-f]{64}) ([0-3])\t(.+)$/s.exec(field);
    if (m === null) return null;
    out.push({ tag: m[1] as string, mode: m[2] as string, object: m[3] as string, stage: Number(m[4]), path: m[5] as string });
  }
  return out;
}
export type WorktreeRecord = {
  readonly path: string;
  readonly head: string | null;
  readonly branch: string | null;
  readonly detached: boolean;
  readonly bare: boolean;
  readonly locked: string | null;
  readonly prunable: string | null;
};
export function parseWorktreeListZ(text: string): readonly WorktreeRecord[] | null {
  if (text === "") return [];
  if (!text.endsWith("\0\0")) return null;
  const out: WorktreeRecord[] = [];
  for (const block of text.slice(0, -2).split("\0\0")) {
    const attributes = new Map<string, string>();
    for (const field of block.split("\0")) {
      const space = field.indexOf(" ");
      attributes.set(space < 0 ? field : field.slice(0, space), space < 0 ? "" : field.slice(space + 1));
    }
    const path = attributes.get("worktree");
    if (!block.startsWith("worktree ") || path === undefined || path === "" || attributes.has("")) return null;
    out.push({
      path,
      head: attributes.get("HEAD") ?? null,
      branch: attributes.get("branch")?.replace(/^refs\/heads\//, "") ?? null,
      detached: attributes.has("detached"),
      bare: attributes.has("bare"),
      locked: attributes.get("locked") ?? null,
      prunable: attributes.get("prunable") ?? null,
    });
  }
  return out;
}
export type WorktreeAdminRecord = { readonly admin: string; readonly gitdir: string };
function normalizedPath(path: string): string {
  const parts: string[] = [];
  const text = path.replace(/\\/g, "/");
  for (const part of text.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === ".." && parts.length > 0 && parts[parts.length - 1] !== "..") parts.pop();
    else parts.push(part);
  }
  const root = text.startsWith("/") ? "/" : "";
  return root + parts.join("/");
}
function isAbsolutePath(path: string): boolean {
  return path.startsWith("/") || /^[A-Za-z]:[\\/]/.test(path);
}
export function worktreeRecordFor(folder: string, records: readonly WorktreeAdminRecord[]): string | null {
  const want = normalizedPath(`${folder.replace(/[\\/]+$/, "")}/.git`);
  const found: string[] = [];
  for (const record of records) {
    const text = record.gitdir.replace(/\r?\n$/, "");
    if (text === "") continue;
    const named = normalizedPath(isAbsolutePath(text) ? text : `${record.admin}/${text}`);
    if (named === want) found.push(record.admin);
  }
  return found.length === 1 ? (found[0] as string) : null;
}
export type WorktreeFacts = {
  readonly locked: string | null;
  readonly ignored: readonly string[];
  readonly uncommitted: boolean;
  readonly unchecked: readonly string[];
  readonly containedElsewhere: boolean;
  /**
   * One commit the worktree's reflog names that no local branch or remote-tracking ref contains, or null (49-REVIEW.md
   * WR-05). Removing the worktree removes its reflog, so git may then delete that commit.
   */
  readonly reflogOnly: string | null;
};
export type RemovalVerdict = { readonly kind: "removable" } | { readonly kind: "refused"; readonly reason: string };
export function classifyWorktreeRemoval(facts: WorktreeFacts): RemovalVerdict {
  const refused = (reason: string): RemovalVerdict => ({ kind: "refused", reason });
  if (facts.locked !== null) return refused(facts.locked === "" ? "locked" : `locked (${facts.locked})`);
  const named = (paths: readonly string[]): string =>
    `(${paths.slice(0, 3).join(", ")}${paths.length > 3 ? ` and ${paths.length - 3} more` : ""})`;
  if (facts.ignored.length > 0) return refused(`ignored files ${named(facts.ignored)}`);
  if (facts.uncommitted) return refused("uncommitted changes");
  if (facts.unchecked.length > 0) return refused(`files git does not check for changes ${named(facts.unchecked)}`);
  if (!facts.containedElsewhere) return refused("commits no other branch contains");
  if (facts.reflogOnly !== null) return refused(`commits only its reflog holds (${facts.reflogOnly.slice(0, 7)})`);
  return { kind: "removable" };
}
export function worktreeListFingerprint(relPaths: readonly string[]): string {
  return createHash("sha256").update(relPaths.join("\n")).digest("hex").slice(0, 12);
}
export type RemovalAnswer =
  | { readonly kind: "chosen"; readonly numbers: readonly number[] }
  | { readonly kind: "none" }
  | { readonly kind: "invalid"; readonly reason: string };
export function parseRemovalAnswer(answer: string, count: number): RemovalAnswer {
  const text = answer.trim();
  if (text === "none" || (text === "all" && count === 0)) return { kind: "none" };
  if (text === "all") return { kind: "chosen", numbers: Array.from({ length: count }, (_, i) => i + 1) };
  const numbers = new Set<number>();
  for (const token of text.split(/\s*,\s*|\s+/)) {
    const n = Number(token);
    if (!/^[1-9]\d*$/.test(token) || n > count) {
      const range = count === 0 ? "the list has no number to choose" : `choose all, none, or numbers from 1 to ${count}`;
      return { kind: "invalid", reason: `"${token}" is not an answer to this list; ${range}` };
    }
    numbers.add(n);
  }
  return { kind: "chosen", numbers: [...numbers].sort((a, b) => a - b) };
}
// </runnable-embeds>

/** Every salvage branch this run created, so a could-not-run message never denies one that stands. */
const made: string[] = [];

/** Every worktree this run removed, for the same reason; null until `worktrees remove` runs. */
let removed: string[] | null = null;

/** True once the command is `worktrees`, which makes no salvage branch. */
let offering = false;

// EXIT-1 (plan 37-20): a throw that escapes every inner catch is could-not-run, never the outcome code. Registered
// before argv is read, and every binding the handler reads is declared above it.
process.on("uncaughtException", (e) => stoppedUnexpectedly(e));

/** The sentence that names what this run already did: the salvage branches it made, or the worktrees it removed. */
function madeSentence(): string {
  if (removed !== null && removed.length > 0) return ` It already removed: ${removed.join(", ")}.`;
  if (offering) return " It removed nothing.";
  return made.length === 0 ? " It made no salvage branch." : ` The salvage branches it made stand: ${made.join(", ")}.`;
}

/** The command stopped on an unexpected throw: one sanitized line on stderr, nothing on stdout, exit 2. */
function stoppedUnexpectedly(e: unknown): never {
  const message = e instanceof Error ? e.message : String(e);
  process.stderr.write(
    `Error: the recovery tool stopped unexpectedly (${printable(message)}).${printable(madeSentence())} The command did not finish.\n`,
  );
  process.exit(2);
}

/** One value made safe to print on one line: the embedded rule removes every C0, C1 and DEL code point. */
function printable(value: string): string {
  return stripControlChars(value.replace(/\s*[\r\n]+\s*/g, " "), false);
}

/** The command could not run: one sanitized message on stderr, nothing on stdout, exit 2. Never a pass. */
function couldNotRun(message: string): never {
  process.stderr.write(`Error: ${printable(message)}${made.length === 0 && (removed ?? []).length === 0 ? "" : printable(madeSentence())}\n`);
  process.exit(2);
}

const USAGE =
  "Usage: node recover.js salvage <task-id> [--by <adapter>] [--root <dir>]" +
  " | node recover.js worktrees [--root <dir>]" +
  " | node recover.js worktrees remove <all|none|numbers> --list <fingerprint> [--root <dir>]";

/** How long one git call may run, in milliseconds. */
const GIT_TIMEOUT_MS = 20_000;

/**
 * How long one git call of a snapshot may run, in milliseconds (49-REVIEW.md WR-04): a large repository or a slow clean
 * filter such as Git LFS can pass 20 s, and a salvage that can never finish keeps nothing.
 */
const SNAPSHOT_TIMEOUT_MS = 10 * 60_000;

/** How long one worktree removal may run, in milliseconds: a stop halfway would leave half a worktree behind. */
const REMOVE_TIMEOUT_MS = 10 * 60_000;

/** The most output one git call may give, in bytes. */
const GIT_MAX_BUFFER = 64 * 1024 * 1024;

/** How many ignored paths a checkout's report names before it counts the rest. */
const IGNORED_SHOWN = 20;

/** How many `not salvaged` lines a checkout's report prints before it counts the rest. */
const NOT_SALVAGED_SHOWN = 20;

/** The name the main checkout's lines use. */
const MAIN_CHECKOUT = "main-checkout";

/** The line after each main-checkout snapshot (D-18). */
const HUMAN_WORK_LINE = `${MAIN_CHECKOUT} may hold a human's own work in progress`;

/**
 * The folder, below the git top level, that agent worktrees live in (D-20): Claude Code's. Another host's folder is
 * added only once it is verified.
 */
const AGENT_WORKTREES_REL = ".claude/worktrees";

/** What one git call gave; `stopped` says why it has no exit status: it could not start, timed out or was killed. */
type GitRun = { readonly status: number | null; readonly stdout: string; readonly stderr: string; readonly stopped: string | null };

/** What a git call may add: variables laid over recoverGitEnv, text for its stdin, and its time limit. */
type GitOptions = { readonly env?: Readonly<Record<string, string>>; readonly input?: string; readonly timeout?: number };

/** The git verb of `args`, past any leading `-c NAME=VALUE` pairs: the name a complaint uses. */
function verbOf(args: readonly string[]): string {
  let i = 0;
  while (args[i] === "-c") i += 2;
  return args[i] ?? "";
}

/**
 * Runs `git -C <dir> <args>`: exec form with the shell option off, a timeout, the embedded recoverGitEnv with the
 * options' variables laid over it, and the options' stdin text. A launch failure, a timeout or a signal is reported in
 * `stopped`, for the caller to judge.
 */
function tryGit(dir: string, args: readonly string[], options: GitOptions = {}): GitRun {
  const r = nodeChild.spawnSync("git", ["-C", dir, ...args], {
    shell: false,
    timeout: options.timeout ?? GIT_TIMEOUT_MS,
    maxBuffer: GIT_MAX_BUFFER,
    windowsHide: true,
    encoding: "utf8",
    env: { ...recoverGitEnv(process.env), ...(options.env ?? {}) },
    ...(options.input === undefined ? {} : { input: options.input }),
  });
  const verb = verbOf(args);
  let stopped: string | null = null;
  if (r.error !== undefined) stopped = `git ${verb} could not run in ${dir}: ${r.error.message}`;
  else if (r.signal !== null) stopped = `git ${verb} was stopped by ${r.signal} in ${dir}`;
  return { status: stopped === null ? r.status : null, stdout: r.stdout ?? "", stderr: r.stderr ?? "", stopped };
}

/** tryGit, where a launch failure, a timeout or a signal is could-not-run. */
function git(dir: string, args: readonly string[], options: GitOptions = {}): GitRun {
  const run = tryGit(dir, args, options);
  if (run.stopped !== null) couldNotRun(run.stopped);
  return run;
}

/** Why a git call failed: why it stopped, else the first non-empty line of its stderr, else its exit status. */
function complaint(run: GitRun): string {
  return run.stopped ?? run.stderr.split("\n").map((l) => l.trim()).find((l) => l !== "") ?? `exit status ${run.status}`;
}

/** `git -C <dir> <args>` that must exit 0; its stdout. Any other status is could-not-run, naming git's complaint. */
function gitOk(dir: string, args: readonly string[], options: GitOptions = {}): string {
  const run = git(dir, args, options);
  if (run.status !== 0) couldNotRun(`git ${verbOf(args)} failed in ${dir}: ${complaint(run)}`);
  return run.stdout;
}

/**
 * One checkout a salvage reads: its directory, and the variables every git call there lays over recoverGitEnv, before
 * the call's own. They are empty, except in a second try (D-24), which changes them and nothing else: GIT_DIR and
 * GIT_WORK_TREE from git's record of a worktree whose `.git` file is lost, or GIT_INDEX_FILE naming an index built
 * from HEAD when git cannot read the real one.
 */
type Checkout = { readonly dir: string; readonly env: Readonly<Record<string, string>> };

/** A git call inside one checkout that failed: git's own words, and the message that names the verb. */
class GitFailure extends Error {
  constructor(
    readonly verb: string,
    readonly words: string,
  ) {
    super(`git ${verb} failed: ${words}`);
  }
}

/**
 * `git -C <dir> <args>` inside one checkout's salvage, under the checkout's environment, where `ok` lists the exit
 * statuses that are answers (0 unless given). Any other status, a launch failure, a timeout or a signal throws a
 * GitFailure holding git's own words, which salvageCheckout turns into that checkout's `refused` line, so one checkout
 * never stops the others (49-REVIEW.md WR-01).
 */
function checkoutGit(c: Checkout, args: readonly string[], options: GitOptions = {}, ok: readonly number[] = [0]): GitRun {
  const run = tryGit(c.dir, args, { ...options, env: { ...c.env, ...(options.env ?? {}) } });
  if (run.stopped !== null || !ok.includes(run.status as number)) throw new GitFailure(verbOf(args), complaint(run));
  return run;
}

/** The NUL-separated fields of `text`, without the empty field after the last NUL. */
function nulFields(text: string): string[] {
  return text.split("\0").filter((f) => f !== "");
}

/** HEAD's commit id in `dir`, or null when HEAD names no commit yet (an unborn branch, 49-RESEARCH.md A6). */
function headCommit(c: Checkout): string | null {
  const run = checkoutGit(c, ["rev-parse", "--verify", "-q", "HEAD^{commit}"], {}, [0, 1]);
  if (run.status === 0) return run.stdout.trim();
  if (run.stdout.trim() === "") return null;
  throw new Error(`git rev-parse failed: ${complaint(run)}`);
}

/**
 * The settings every call that builds a snapshot passes with `-c`: a sparse checkout must never read as deletions,
 * and a line-ending warning must not stop a snapshot.
 */
const SNAPSHOT_SETTINGS: readonly string[] = ["-c", "core.sparseCheckout=false", "-c", "index.sparse=false", "-c", "core.safecrlf=false"];

/** The options of every git call a snapshot makes: the longer limit (WR-04). */
const SNAPSHOT_CALL: GitOptions = { timeout: SNAPSHOT_TIMEOUT_MS };

/**
 * The entries `git status` gives for `dir` on its real index (every untracked file, submodules never hidden, no rename
 * pairing), and the folders it could not open. git leaves such a folder out of its answer with exit 0 and names it
 * only in a warning, so the call runs with LC_ALL=C and each `warning: could not open directory 'PATH'` line is read.
 * GIT_OPTIONAL_LOCKS=0 (recoverGitEnv) keeps the read from rewriting the index.
 */
function statusEntries(c: Checkout): { readonly entries: readonly PorcelainEntry[]; readonly unopened: readonly string[] } {
  const run = checkoutGit(c, ["status", "--porcelain=v1", "-z", "--untracked-files=all", "--ignore-submodules=none", "--no-renames"], {
    ...SNAPSHOT_CALL,
    env: { LC_ALL: "C" },
  });
  const entries = parsePorcelainZ(run.stdout);
  if (entries === null) throw new Error("git status gave output this program cannot read");
  const unopened: string[] = [];
  for (const line of run.stderr.split("\n")) {
    const m = /^warning: could not open directory '(.+)': /.exec(line);
    if (m !== null) unopened.push(m[1] as string);
  }
  return { entries, unopened };
}

/** The entries of the real index of `dir`, read once with `ls-files -s -v -z`. */
function indexEntries(c: Checkout): readonly IndexEntry[] {
  const entries = parseIndexEntriesZ(checkoutGit(c, ["ls-files", "-s", "-v", "-z"], SNAPSHOT_CALL).stdout);
  if (entries === null) throw new Error("git ls-files gave output this program cannot read");
  return entries;
}

/**
 * The paths among the staged new entries (first letter A, R or C) that git ignores (D-16, D-27). A file HEAD already
 * holds keeps being tracked and is never asked about. `check-ignore` fails under the literal pathspec setting
 * recoverGitEnv uses, so this one call sets it to 0, and each path goes in as `./PATH`, so a path that opens with a
 * colon is never read as pathspec magic. Exit 0 and 1 are answers; anything else is a failed git call.
 */
function ignoredAmong(c: Checkout, entries: readonly PorcelainEntry[]): ReadonlySet<string> {
  const asked = entries.filter((e) => /^[ARC]/.test(e.xy)).map((e) => e.path);
  if (asked.length === 0) return new Set();
  const run = checkoutGit(
    c,
    ["check-ignore", "--no-index", "-z", "--stdin"],
    { ...SNAPSHOT_CALL, env: { GIT_LITERAL_PATHSPECS: "0" }, input: asked.map((p) => `./${p}\0`).join("") },
    [0, 1],
  );
  return new Set(nulFields(run.stdout).map((p) => p.replace(/^\.\//, "")));
}

/**
 * The facts planSnapshot asks about the checkout at `dir`. A path is another checkout when it is, or lies below, the
 * directory of a worktree `records` names below `dir` (an agent's, or a human's own worktree inside the repository),
 * or when it is exactly `.claude/worktrees` and that is a symbolic link, which the `refused` line already names. A
 * listed path that cannot be resolved is compared as git wrote it.
 */
function snapshotFacts(dir: string, records: readonly WorktreeRecord[], ignored: ReadonlySet<string>): SnapshotFacts {
  // Both sides of the compare through the one native real path (plan 50-05, C4): `dir` and the paths git listed.
  const realDir = realPathNative(dir);
  const nested: string[] = [];
  for (const record of records) {
    let real: string;
    try {
      real = realPathOfMissing(record.path);
    } catch {
      real = record.path;
    }
    for (const candidate of new Set([real, record.path])) if (isBelow(realDir, candidate)) nested.push(candidate);
  }
  const onDisk = (path: string): string => nodePath.join(realDir, ...path.replace(/\/$/, "").split("/"));
  return {
    kindOf: (path) => {
      const st = lstatOrNull(onDisk(path));
      return st === null ? "absent" : st.isDirectory() ? "directory" : "file";
    },
    otherCheckout: (path) => {
      const abs = onDisk(path);
      if (path.replace(/\/$/, "") === AGENT_WORKTREES_REL && lstatOrNull(abs)?.isSymbolicLink() === true) return true;
      return nested.some((w) => abs === w || isBelow(w, abs));
    },
    ignored,
    // An access check for reading, on a regular file only: a symbolic link is never followed, git stores its target.
    readable: (path) => {
      const abs = onDisk(path);
      if (lstatOrNull(abs)?.isFile() !== true) return true;
      try {
        nodeFs.accessSync(abs, nodeFs.constants.R_OK);
        return true;
      } catch {
        return false;
      }
    },
  };
}

/**
 * The tree of the snapshot `plan` describes for `dir` (D-15, D-16), built in a temporary index from HEAD's tree, so
 * the real index is never copied or written and no pathspec ever reaches git: the removals and the paths to read go
 * to `update-index` on stdin, each ended by a NUL. Removals go first, because git refuses a path that lies beyond a
 * symbolic link that replaced its folder. Only the paths `git status` named are read, so a clean filter never runs
 * over an unchanged file.
 */
function snapshotTree(c: Checkout, head: string | null, plan: SnapshotPlan): string {
  const tmp = nodeFs.mkdtempSync(nodePath.join(nodeOs.tmpdir(), "grugops-salvage-"));
  // A git call that fails here throws (WR-01) and never ends the process, so the `finally` always removes the folder.
  try {
    const options: GitOptions = { ...SNAPSHOT_CALL, env: { GIT_INDEX_FILE: nodePath.join(tmp, "index") } };
    checkoutGit(c, [...SNAPSHOT_SETTINGS, "read-tree", head ?? "--empty"], options);
    // An empty index has nothing to remove; a record's zeros are as long as HEAD's id, so a SHA-256 repository works too.
    if (head !== null && plan.remove.length > 0) {
      const zeros = "0".repeat(head.length);
      const records = plan.remove.map((p) => `0 ${zeros}\t${p}\0`).join("");
      checkoutGit(c, [...SNAPSHOT_SETTINGS, "update-index", "-z", "--index-info"], { ...options, input: records });
    }
    if (plan.read.length > 0) {
      const paths = plan.read.map((p) => `${p}\0`).join("");
      checkoutGit(c, [...SNAPSHOT_SETTINGS, "update-index", "--add", "--remove", "--replace", "-z", "--stdin"], { ...options, input: paths });
    }
    return checkoutGit(c, [...SNAPSHOT_SETTINGS, "write-tree"], options).stdout.trim();
  } finally {
    nodeFs.rmSync(tmp, { recursive: true, force: true });
  }
}

/** The paths that differ between HEAD and `tree` (every path of `tree` when there is no HEAD). */
function changedPaths(c: Checkout, head: string | null, tree: string): string[] {
  const out =
    head === null
      ? checkoutGit(c, ["ls-tree", "-r", "-z", "--name-only", tree], SNAPSHOT_CALL)
      : checkoutGit(c, ["diff-tree", "-r", "-z", "--no-renames", "--name-only", head, tree], SNAPSHOT_CALL);
  return nulFields(out.stdout);
}

/**
 * The first salvage branch, in ref order, whose commit holds `tree`, with its commit; else null. The parent takes no
 * part: the content is what D-14 and D-15 keep, so the same edits on a moved HEAD are already safe (49-REVIEW.md WR-06).
 */
function existingSalvage(c: Checkout, tree: string): { branch: string; commit: string } | null {
  const out = checkoutGit(c, ["for-each-ref", "--format=%(refname)%00%(objectname)%00%(tree)", `refs/heads/${SALVAGE_BRANCH_PREFIX}`]).stdout;
  for (const line of out.split("\n")) {
    const [ref, commit, refTree] = line.split("\0");
    if (ref === undefined || commit === undefined || refTree !== tree) continue;
    return { branch: ref.slice("refs/heads/".length), commit };
  }
  return null;
}

/** Up to IGNORED_SHOWN `ignored WHERE PATH` lines for `dir`, then one count line for the rest (D-16). */
function ignoredLines(c: Checkout, where: string): string[] {
  const text = checkoutGit(c, ["status", "--porcelain=v1", "-z", "--ignored", "--untracked-files=normal"], SNAPSHOT_CALL).stdout;
  const entries = parsePorcelainZ(text);
  if (entries === null) throw new Error("git status gave output this program cannot read");
  const ignored = entries.filter((e) => e.xy === "!!").map((e) => e.path);
  const lines = ignored.slice(0, IGNORED_SHOWN).map((p) => `ignored ${where} ${p}`);
  if (ignored.length > IGNORED_SHOWN) lines.push(`ignored ${where} ... and ${ignored.length - IGNORED_SHOWN} more`);
  return lines;
}

/**
 * An agent worktree git lists: its real directory, the path below the top level its lines name it by, git's record of
 * it, whether its directory is missing, and why no git call may run in it (`problem`, null when none is known): a path
 * that cannot be read is refused by name and never salvaged or removed (49-REVIEW.md WR-02).
 */
type AgentWorktree = {
  readonly dir: string;
  readonly where: string;
  readonly record: WorktreeRecord;
  readonly gone: boolean;
  readonly problem: string | null;
};

/**
 * The lstat of `path`, or null when nothing is there. A path below a regular file throws ENOTDIR on every platform: POSIX
 * answers ENOTDIR itself, while Windows answers ENOENT, which would call a worktree whose folder became a file `gone`
 * instead of refusing it by name (plan 50-05, 49-REVIEW.md WR-02).
 */
function lstatOrNull(path: string): nodeFs.Stats | null {
  try {
    return nodeFs.lstatSync(path);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    if (fileOnTheWay(path)) {
      throw Object.assign(new Error(`ENOTDIR: not a directory, lstat '${path}'`), { code: "ENOTDIR", syscall: "lstat", path });
    }
    return null;
  }
}

/** True when the nearest existing folder above `path` is not a folder: a part on the way is a file. */
function fileOnTheWay(path: string): boolean {
  let dir = nodePath.dirname(nodePath.resolve(path));
  for (;;) {
    try {
      return !nodeFs.statSync(dir).isDirectory();
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") return false;
    }
    const up = nodePath.dirname(dir);
    if (up === dir) return false;
    dir = up;
  }
}

/** True when `path` lies strictly below `base`, both real paths. */
function isBelow(base: string, path: string): boolean {
  const rel = nodePath.relative(base, path);
  return rel !== "" && rel !== ".." && !rel.startsWith(`..${nodePath.sep}`) && !nodePath.isAbsolute(rel);
}

/**
 * The native real path of `path`, whose last parts may be missing: the native real path of the nearest part that exists,
 * plus the rest. Native, as on the other side of every compare it feeds (plan 50-05, C4): on Windows the JS
 * realpathSync keeps an 8.3 short name such as RUNNER~1, which git and the native resolver expand.
 */
function realPathOfMissing(path: string): string {
  const parent = nodePath.dirname(path);
  if (parent === path || lstatOrNull(path) !== null) return realPathNative(path);
  return nodePath.join(realPathOfMissing(parent), nodePath.basename(path));
}

/** Every worktree `git worktree list` names for the repository of `top`, the main one included. */
function worktreeRecords(top: string): readonly WorktreeRecord[] {
  const records = parseWorktreeListZ(gitOk(top, ["worktree", "list", "--porcelain", "-z"]));
  if (records === null) return couldNotRun(`git worktree list gave output this program cannot read in ${top}`);
  return records;
}

/** The record that stands for a folder git keeps no record of; no git call ever uses it. */
function strayRecord(dir: string): WorktreeRecord {
  return { path: dir, head: null, branch: null, detached: false, bare: false, locked: null, prunable: null };
}

/**
 * The folders right below `base` (the real `.claude/worktrees`) that hold files and no `.git` entry, and that no
 * worktree in `found` lies in or below: worktrees whose record is gone or names another folder. Each is refused with
 * LOST_GIT_FILE, and a snapshot passes over it, so no commit holds its files under another checkout's name (WR-03,
 * D-24). A folder whose entries cannot be read is refused with the error's code.
 */
function strayFolders(base: string, found: readonly AgentWorktree[]): Omit<AgentWorktree, "where">[] {
  const strays: Omit<AgentWorktree, "where">[] = [];
  let names: string[];
  try {
    names = nodeFs.readdirSync(base).sort();
  } catch {
    return strays;
  }
  for (const name of names) {
    const dir = nodePath.join(base, name);
    if (found.some((w) => w.dir === dir || isBelow(dir, w.dir))) continue;
    let problem: string | null;
    try {
      if (lstatOrNull(dir)?.isDirectory() !== true) continue;
      if (lstatOrNull(nodePath.join(dir, ".git")) !== null || nodeFs.readdirSync(dir).length === 0) continue;
      problem = LOST_GIT_FILE;
    } catch (e) {
      problem = `${PATH_UNREADABLE} (${(e as NodeJS.ErrnoException).code ?? (e as Error).message})`;
    }
    strays.push({ dir, record: strayRecord(dir), gone: false, problem });
  }
  return strays;
}

/**
 * The agent worktrees of the checkout at `top`, in path order (D-20), or null when `.claude` or `.claude/worktrees` is
 * a symbolic link (T-49-20). Each one's real path lies below the real path of `.claude/worktrees/`; a worktree anywhere
 * else is never returned. One whose directory is missing is marked `gone`. A record whose path cannot be resolved (an
 * EACCES, an ENOTDIR, a loop of links) is judged by its listed path as text, with `.` and `..` resolved: below
 * `.claude/worktrees` it is kept with a `problem`, anywhere else it is a human's and is skipped, so it never stops a
 * command (49-REVIEW.md WR-02).
 */
function agentWorktrees(top: string): AgentWorktree[] | null {
  // The top, the worktree folder and each listed worktree all through the one native real path (plan 50-05, C4).
  const realTop = realPathNative(top);
  let folder = realTop;
  for (const part of AGENT_WORKTREES_REL.split("/")) {
    folder = nodePath.join(folder, part);
    const st = lstatOrNull(folder);
    if (st === null) return [];
    if (st.isSymbolicLink()) return null;
    if (!st.isDirectory()) return [];
  }
  const base = realPathNative(folder);
  const relOf = (path: string): string => nodePath.relative(realTop, path).split(nodePath.sep).join("/");
  const found: AgentWorktree[] = [];
  for (const record of worktreeRecords(top)) {
    let real: string;
    let gone: boolean;
    try {
      real = realPathOfMissing(record.path);
      gone = lstatOrNull(record.path) === null;
    } catch (e) {
      const listed = nodePath.resolve(record.path);
      if (!isBelow(base, listed) && !isBelow(nodePath.join(realTop, ...AGENT_WORKTREES_REL.split("/")), listed)) continue;
      const code = (e as NodeJS.ErrnoException).code ?? (e as Error).message;
      found.push({ dir: listed, where: relOf(listed), record, gone: false, problem: `${PATH_UNREADABLE} (${code})` });
      continue;
    }
    if (!isBelow(base, real)) continue;
    found.push({ dir: real, where: relOf(real), record, gone, problem: null });
  }
  for (const stray of strayFolders(base, found)) found.push({ ...stray, where: relOf(stray.dir) });
  return found.sort((a, b) => (a.where < b.where ? -1 : a.where > b.where ? 1 : 0));
}

/**
 * What a salvage of one checkout gave: its lines, whether it is an outcome to act on (a refusal or a left-out change),
 * and the fixed reason of each thing it left unsaved, from LEFT_OUT_REASON or REFUSED_REASON, for the `salvage-left:`
 * lines (D-24, plan 49-13).
 */
type CheckoutReport = {
  readonly kind: "salvaged" | "already" | "nothing" | "left" | "refused";
  readonly lines: string[];
  readonly act: boolean;
  readonly reasons: readonly string[];
};

/**
 * An error inside one checkout's salvage whose refusal has a fixed reason other than REFUSED_REASON.gitFailed, which
 * every other error gets.
 */
class FixedRefusal extends Error {
  constructor(
    message: string,
    readonly fixed: string,
  ) {
    super(message);
  }
}

/** The fixed reason of a worktree's `problem`, which can hold an error code or git's own words. */
function problemReason(problem: string): string {
  if (problem === LOST_GIT_FILE) return REFUSED_REASON.lostGitFile;
  return problem.startsWith(PATH_UNREADABLE) ? REFUSED_REASON.pathUnreadable : REFUSED_REASON.gitFailed;
}

/**
 * Up to NOT_SALVAGED_SHOWN `not salvaged WHERE PATH (REASON)` lines, one per change the snapshot of `where` does not
 * hold, then `not salvaged WHERE ... and N more` for the rest.
 */
function notSalvagedLines(where: string, left: readonly LeftOut[]): string[] {
  const lines = left.slice(0, NOT_SALVAGED_SHOWN).map((l) => `not salvaged ${where} ${l.path} (${l.reason})`);
  if (left.length > NOT_SALVAGED_SHOWN) lines.push(`not salvaged ${where} ... and ${left.length - NOT_SALVAGED_SHOWN} more`);
  return lines;
}

/**
 * The snapshot plan of the checkout at `dir`: planSnapshot over its status entries, plus each file an
 * assume-unchanged or skip-worktree mark hides from status that is on disk as a file, because status never reports an
 * edit there; when such a file did not change, the tree does not differ and it is not mentioned. A sparse checkout's
 * files that are not on disk are never read, so they are never deletions.
 */
function checkoutPlan(entries: readonly PorcelainEntry[], index: readonly IndexEntry[], facts: SnapshotFacts): SnapshotPlan {
  const plan = planSnapshot(entries, facts);
  const taken = new Set([...plan.read, ...plan.remove, ...plan.left.map((l) => l.path)]);
  const read = [...plan.read];
  const left = [...plan.left];
  for (const e of index) {
    if (!/^[a-zS]$/.test(e.tag) || e.stage !== 0 || taken.has(e.path) || facts.otherCheckout(e.path)) continue;
    if (facts.kindOf(e.path) !== "file") continue;
    taken.add(e.path);
    if (facts.readable(e.path)) read.push(e.path);
    else if (!e.path.startsWith(".grugops/")) left.push({ path: e.path, reason: LEFT_OUT_REASON.unreadable });
  }
  return { read, remove: plan.remove, left };
}

/**
 * Each change left out, with `, object SHORT` after a version only the staging area holds: the first seven characters
 * of the lowest stage's object id in the real index, so a person can read it back while git keeps the object (D-24).
 */
function withStagedObjects(left: readonly LeftOut[], index: readonly IndexEntry[]): LeftOut[] {
  const lowest = new Map<string, IndexEntry>();
  for (const e of index) if ((lowest.get(e.path)?.stage ?? 4) > e.stage) lowest.set(e.path, e);
  return left.map((l) => {
    const object = lowest.get(l.path)?.object;
    return l.reason === LEFT_OUT_REASON.stagedOnly && object !== undefined ? { ...l, reason: `${l.reason}, object ${object.slice(0, 7)}` } : l;
  });
}

/** The refusal text for a worktree folder no git call may run in (49-REVIEW.md WR-03). */
const LOST_GIT_FILE = "its .git file is missing or damaged, so git cannot work in it";

/** How the refusal of a worktree whose path cannot be read opens (49-REVIEW.md WR-02). */
const PATH_UNREADABLE = "its path cannot be read";

/** The most bytes a `gitdir` record may hold; a longer one is no record (T-49-62). */
const GITDIR_MAX_BYTES = 4096;

/**
 * Why no git call may run in the worktree folder `dir` under the variables `env`, or null when git works there:
 * `rev-parse --show-toplevel` must answer `dir` itself, compared by real path. In a folder whose `.git` file is gone,
 * git answers the checkout above it, and every other call would read that checkout and label it as this one
 * (49-REVIEW.md WR-03). A failed call is answered with git's own words.
 */
function ownCheckoutProblem(dir: string, env: Readonly<Record<string, string>>): string | null {
  const run = tryGit(dir, ["rev-parse", "--show-toplevel"], { env });
  if (run.stopped !== null || run.status !== 0) return `git rev-parse failed: ${complaint(run)}`;
  try {
    // git's answer and the folder through the one native real path (plan 50-05, C4): git prints the long name.
    return realPathNative(run.stdout.trim()) === realPathNative(dir) ? null : LOST_GIT_FILE;
  } catch {
    return LOST_GIT_FILE;
  }
}

/** The text of the regular file `path`, read with at most `max` bytes, or null when it holds more. */
function readBounded(path: string, max: number): string | null {
  const fd = nodeFs.openSync(path, nodeFs.constants.O_RDONLY | (nodeFs.constants.O_NOFOLLOW ?? 0));
  try {
    const buffer = Buffer.alloc(max + 1);
    const n = nodeFs.readSync(fd, buffer, 0, max + 1, 0);
    return n > max ? null : buffer.toString("utf8", 0, n);
  } finally {
    nodeFs.closeSync(fd);
  }
}

/**
 * git's records of the worktrees of the repository at `top` (T-49-62): each folder under the common git directory's
 * `worktrees/`, reached with lstat, so a symbolic link or a non-folder is no record, paired with the text of its
 * `gitdir` file, a regular file read through a bounded read. Reads only.
 */
function adminRecords(top: string): WorktreeAdminRecord[] {
  const common = checkoutGit({ dir: top, env: {} }, ["rev-parse", "--git-common-dir"]).stdout.trim();
  const folder = nodePath.join(nodePath.resolve(top, common), "worktrees");
  if (lstatOrNull(folder)?.isDirectory() !== true) return [];
  const records: WorktreeAdminRecord[] = [];
  for (const name of nodeFs.readdirSync(folder).sort()) {
    const admin = nodePath.join(folder, name);
    if (lstatOrNull(admin)?.isDirectory() !== true) continue;
    const file = nodePath.join(admin, "gitdir");
    const st = lstatOrNull(file);
    if (st === null || !st.isFile() || st.size > GITDIR_MAX_BYTES) continue;
    const gitdir = readBounded(file, GITDIR_MAX_BYTES);
    if (gitdir !== null) records.push({ admin, gitdir });
  }
  return records;
}

/**
 * `report` closed by the refusal `line`, whose fixed reason is `fixed`; a `nothing to salvage` line gives way to it.
 * Always an outcome to act on.
 */
function withRefusal(report: CheckoutReport, line: string, fixed: string): CheckoutReport {
  const nothing = report.kind === "nothing";
  return { kind: nothing ? "refused" : report.kind, lines: [...(nothing ? [] : report.lines), line], act: true, reasons: [...report.reasons, fixed] };
}

/**
 * Salvage the checkout at `dir`, reported as `where`: the main checkout when `record` is null, else the agent worktree
 * git lists with `record`. `top` is the git top level and `records` the worktrees a snapshot passes over. Writes git
 * objects and at most one new branch, nothing else. Each change the snapshot does not hold is named on a `not salvaged`
 * line, and then the report is an outcome to act on; `nothing to salvage` is printed only when there is none. Any
 * failure is this checkout's `refused` line, and the run goes on (49-REVIEW.md WR-01).
 *
 * A worktree must first pass ownCheckoutProblem (WR-03). When it does not, the second try of D-24: when exactly one of
 * git's records names this folder's `.git` (worktreeRecordFor), the snapshot runs with GIT_DIR on that record and
 * GIT_WORK_TREE on the folder, once ownCheckoutProblem passes under them; the folder is then still refused with the
 * WR-03 line, because no agent may work in it. Nothing writes, repairs or replaces a `.git` file or a record (D-15).
 */
function salvageCheckout(
  top: string,
  dir: string,
  where: string,
  record: WorktreeRecord | null,
  task: string,
  adapter: string,
  records: readonly WorktreeRecord[],
): CheckoutReport {
  const refused = (reason: string, fixed: string): CheckoutReport => ({
    kind: "refused",
    lines: [`refused ${task} ${where}: ${reason}`],
    act: true,
    reasons: [fixed],
  });
  try {
    const problem = record === null ? null : ownCheckoutProblem(dir, {});
    if (problem === null || record === null) return snapshotCheckout({ dir, env: {} }, where, task, adapter, records);
    const admin = worktreeRecordFor(record.path, adminRecords(top));
    if (admin === null) return refused(problem, problemReason(problem));
    const env = { GIT_DIR: admin, GIT_WORK_TREE: dir };
    if (ownCheckoutProblem(dir, env) !== null) return refused(problem, problemReason(problem));
    const report = snapshotCheckout({ dir, env }, where, task, adapter, records);
    return withRefusal(report, `refused ${task} ${where}: ${LOST_GIT_FILE}`, REFUSED_REASON.lostGitFile);
  } catch (e) {
    return refused(e instanceof Error ? e.message : String(e), e instanceof FixedRefusal ? e.fixed : REFUSED_REASON.gitFailed);
  }
}

/** True unless git says it cannot read the index of `c`: a lookup in it answers found (0) or not found (1). */
function indexReadable(c: Checkout): boolean {
  const run = tryGit(c.dir, ["rev-parse", "--verify", "-q", ":0:.git"], { env: c.env });
  return run.stopped !== null || run.status === 0 || run.status === 1;
}

/**
 * salvageCheckout's work on `c`; a git call that fails throws, with git's words. When the first status call fails
 * because git cannot read the index and HEAD names a commit, the second try of D-24: a temporary index is built from
 * HEAD and every call runs with GIT_INDEX_FILE on it, so the edits and new files on disk are saved; the index marks,
 * the staged versions and the ignored check of staged files are skipped, because no staged entry can be read, and the
 * checkout is then refused with git's words. A force-added ignored file is never read, since status against an index
 * built from HEAD lists no ignored file (D-16, D-27). Under a sparse checkout there is no second try: the files it
 * leaves off the disk would read as deleted, so nothing is saved. The real index is never written, repaired or deleted.
 */
function snapshotCheckout(c: Checkout, where: string, task: string, adapter: string, records: readonly WorktreeRecord[]): CheckoutReport {
  const head = headCommit(c);
  let status: ReturnType<typeof statusEntries>;
  try {
    status = statusEntries(c);
  } catch (e) {
    if (!(e instanceof GitFailure) || head === null || indexReadable(c)) throw e;
    const sparse = checkoutGit(c, ["config", "--type=bool", "--get", "core.sparseCheckout"], {}, [0, 1]).stdout.trim() === "true";
    if (sparse) {
      const words = `git cannot read its index, and a sparse checkout leaves files off the disk that would read as deleted (${e.words})`;
      throw new FixedRefusal(words, REFUSED_REASON.unreadableIndex);
    }
    const tmp = nodeFs.mkdtempSync(nodePath.join(nodeOs.tmpdir(), "grugops-salvage-"));
    try {
      const fromHead: Checkout = { dir: c.dir, env: { ...c.env, GIT_INDEX_FILE: nodePath.join(tmp, "index") } };
      checkoutGit(fromHead, [...SNAPSHOT_SETTINGS, "read-tree", head], SNAPSHOT_CALL);
      const report = snapshotFrom(fromHead, head, statusEntries(fromHead), null, where, task, adapter, records);
      const line = `refused ${task} ${where}: git cannot read its index, so what only the index held is not saved (${e.words})`;
      return withRefusal(report, line, REFUSED_REASON.unreadableIndex);
    } finally {
      nodeFs.rmSync(tmp, { recursive: true, force: true });
    }
  }
  return snapshotFrom(c, head, status, indexEntries(c), where, task, adapter, records);
}

/**
 * The snapshot of `c` from its status `status` and its real index entries `index`, or null when git cannot read the
 * index (then no index mark, staged version or staged ignored file is looked at).
 */
function snapshotFrom(
  c: Checkout,
  head: string | null,
  status: ReturnType<typeof statusEntries>,
  index: readonly IndexEntry[] | null,
  where: string,
  task: string,
  adapter: string,
  records: readonly WorktreeRecord[],
): CheckoutReport {
  const { entries, unopened } = status;
  const ignored = index === null ? new Set<string>() : ignoredAmong(c, entries);
  const plan = checkoutPlan(entries, index ?? [], snapshotFacts(c.dir, records, ignored));
  const tree = snapshotTree(c, head, plan);
  const changed = changedPaths(c, head, tree);
  const folders = unopened.filter((p) => !p.startsWith(".grugops/")).map((path) => ({ path, reason: LEFT_OUT_REASON.unopened }));
  const leftOut = [...plan.left, ...folders, ...unheldChanges(entries, changed, plan)];
  const left = notSalvagedLines(where, withStagedObjects(leftOut, index ?? []));
  const act = left.length > 0;
  const reasons = leftOut.map((l) => l.reason);
  if (changed.length === 0 || onlyFactoryState(changed)) {
    return act ? { kind: "left", lines: left, act, reasons } : { kind: "nothing", lines: [`nothing to salvage ${task} ${where}`], act, reasons };
  }
  const found = existingSalvage(c, tree);
  if (found !== null) {
    return {
      kind: "already",
      lines: [`already salvaged ${task} ${found.branch} ${found.commit} ${where}`, ...snapshotLines(c, where, left)],
      act,
      reasons,
    };
  }
  const name = salvageBranchName(task, new Date(), tree);
  if (name === null) throw new Error(`no salvage branch name could be made for task ${task} and tree ${tree}`);
  if (checkoutGit(c, ["check-ref-format", "--branch", name], {}, [0, 1]).status !== 0) {
    throw new Error(`task id ${task} makes the branch name ${name}, which git does not accept`);
  }
  const parent = head === null ? [] : ["-p", head];
  const commit = checkoutGit(
    c,
    ["commit-tree", "--no-gpg-sign", tree, ...parent, "-m", salvageCommitMessage(task, adapter)],
    { env: salvageIdentityEnv() },
  ).stdout.trim();
  const created = tryGit(c.dir, ["update-ref", "-m", `grugops salvage ${task}`, `refs/heads/${name}`, commit, ""], { env: c.env });
  if (created.stopped !== null) throw new GitFailure("update-ref", complaint(created));
  if (created.status !== 0) {
    return {
      kind: "refused",
      lines: [`refused ${task} ${where}: the branch ${name} already exists with other content (${complaint(created)}); nothing was changed`],
      act: true,
      reasons: [REFUSED_REASON.branchTaken],
    };
  }
  made.push(name);
  return { kind: "salvaged", lines: [`salvaged ${task} ${name} ${commit} ${where}`, ...snapshotLines(c, where, left)], act, reasons };
}

/**
 * The lines after a snapshot: for the main checkout the human-work line (D-18), then the `not salvaged` lines `left`,
 * then the ignored paths (D-16).
 */
function snapshotLines(c: Checkout, where: string, left: readonly string[]): string[] {
  return [...(where === MAIN_CHECKOUT ? [HUMAN_WORK_LINE] : []), ...left, ...ignoredLines(c, where)];
}

/** The line that stands for every worktree when `.claude` or `.claude/worktrees` is a symbolic link (T-49-24). */
const LINKED_LINE = `refused ${AGENT_WORKTREES_REL} is a symbolic link; worktrees there are not listed`;

/** The ref of a local branch. */
const branchRef = (branch: string): string => `refs/heads/${branch}`;

/**
 * The removal verdict on `w`, from its lock, its status, its index marks and the refs that contain its commit (D-21).
 * Reads only. A worktree git cannot read is refused with git's words, so it never hides the rest of the list.
 *
 * The status call names its own options, because `git worktree remove` trusts the repository's config: under
 * `status.showUntrackedFiles=no` it would delete an untracked file without a word (T-49-22).
 */
function removalVerdict(top: string, w: AgentWorktree): RemovalVerdict {
  const refused = (reason: string): RemovalVerdict => ({ kind: "refused", reason });
  if (w.problem !== null) return refused(w.problem);
  const locked = w.record.locked;
  if (locked !== null) {
    return classifyWorktreeRemoval({ locked, ignored: [], uncommitted: false, unchecked: [], containedElsewhere: true, reflogOnly: null });
  }
  // In a directory without its .git file every git call would read the checkout above it instead.
  if (w.record.prunable !== null) return refused(`git calls it prunable (${w.record.prunable}), but its directory is there`);
  // Before any other answer is trusted: in a folder whose `.git` file is lost, git would read the checkout above (WR-03).
  const ownProblem = ownCheckoutProblem(w.dir, {});
  if (ownProblem !== null) return refused(ownProblem);
  const reads = {
    status: tryGit(w.dir, ["status", "--porcelain=v1", "-z", "--ignored", "--untracked-files=normal", "--ignore-submodules=none"]),
    "ls-files": tryGit(w.dir, ["ls-files", "-v", "-z"]),
    "for-each-ref": tryGit(top, ["for-each-ref", "--contains", w.record.head ?? "", "--format=%(refname)", "refs/heads", "refs/remotes"]),
  };
  for (const [name, read] of Object.entries(reads)) {
    if (read.status !== 0) return refused(`git ${name} failed: ${complaint(read)}`);
  }
  const entries = parsePorcelainZ(reads.status.stdout);
  if (entries === null) return refused("git status gave output this program cannot read");
  // WR-05: every commit the worktree's reflog names must be held by a local branch or a remote-tracking ref (D-21; tags
  // do not count), or its removal leaves a commit git may delete. `--ignore-missing` passes over an id whose object git
  // has already deleted, and an empty list is answered with nothing.
  const reflog = tryGit(w.dir, ["log", "-g", "--format=%H", "HEAD"]);
  if (reflog.status !== 0) return refused(`git log failed: ${complaint(reflog)}`);
  const unheld = tryGit(top, ["rev-list", "--max-count=1", "--ignore-missing", "--stdin", "--not", "--branches", "--remotes"], {
    input: reflog.stdout,
  });
  if (unheld.status !== 0) return refused(`git rev-list failed: ${complaint(unheld)}`);
  const own = w.record.branch === null ? null : branchRef(w.record.branch);
  return classifyWorktreeRemoval({
    locked,
    ignored: entries.filter((e) => e.xy === "!!").map((e) => e.path),
    uncommitted: entries.some((e) => e.xy !== "!!"),
    // `ls-files -v` prints `TAG PATH`: a lower-case tag is assume-unchanged, S is skip-worktree. A sparse checkout marks
    // files it leaves off the disk, so only a file that is there can hold a hidden edit.
    unchecked: nulFields(reads["ls-files"].stdout)
      .filter((f) => /^[a-zS] /.test(f) && lstatOrNull(nodePath.join(w.dir, f.slice(2))) !== null)
      .map((f) => f.slice(2)),
    containedElsewhere: reads["for-each-ref"].stdout.split("\n").some((ref) => ref !== "" && ref !== own),
    reflogOnly: unheld.stdout.split("\n")[0]?.trim() || null,
  });
}

/** The offer: the removable worktrees in the order of their numbers, the lines for the rest, and the list's fingerprint. */
type Offer = { readonly removable: readonly AgentWorktree[]; readonly apart: readonly string[]; readonly fingerprint: string };

/** The offer for the checkout at `top`, or null when its worktree folder is a symbolic link. Reads only. */
function worktreeOffer(top: string): Offer | null {
  const worktrees = agentWorktrees(top);
  if (worktrees === null) return null;
  const removable: AgentWorktree[] = [];
  const refused: string[] = [];
  const gone: string[] = [];
  for (const w of worktrees) {
    if (w.problem === null && w.gone) {
      gone.push(`gone ${w.where} (its directory is missing; pruning it is the human's call)`);
      continue;
    }
    const verdict = removalVerdict(top, w);
    if (verdict.kind === "removable") removable.push(w);
    else refused.push(`refused ${w.where}: ${verdict.reason}`);
  }
  return { removable, apart: [...refused, ...gone], fingerprint: worktreeListFingerprint(removable.map((w) => w.where)) };
}

/** What one command prints on stdout, and its exit code. */
type Outcome = { readonly lines: readonly string[]; readonly code: 0 | 1 };

/** `worktrees`: the numbered list, the refused and gone ones apart, and the list line. Changes nothing (D-22). */
function listWorktrees(top: string): Outcome {
  const offer = worktreeOffer(top);
  if (offer === null) return { lines: [LINKED_LINE], code: 1 };
  const numbered = offer.removable.map((w, i) => `${i + 1} ${w.where} ${w.record.branch ?? "detached"} removable`);
  const lines = [...numbered, ...offer.apart];
  if (lines.length === 0) lines.push(`no agent worktrees under ${AGENT_WORKTREES_REL}`);
  return { lines: [...lines, `list ${offer.fingerprint}`], code: 0 };
}

/**
 * Remove one chosen worktree and then its branch (D-23), after reading it again: the list, the lock, the status and the
 * refs, so a change since the listing is refused (T-49-25). Never forces; git's own refusal is printed and stands.
 */
function removeWorktree(top: string, where: string): Outcome {
  const w = agentWorktrees(top)?.find((x) => x.where === where && !x.gone);
  if (w === undefined) return { lines: [`refused ${where}: it is no longer there`], code: 1 };
  const verdict = removalVerdict(top, w);
  if (verdict.kind === "refused") return { lines: [`refused ${where}: ${verdict.reason}`], code: 1 };
  const run = tryGit(top, ["worktree", "remove", "--", w.dir], { timeout: REMOVE_TIMEOUT_MS });
  if (run.status !== 0) return { lines: [`refused ${where}: git said ${complaint(run)}`], code: 1 };
  removed?.push(where);
  const lines = [`removed ${where}`];
  const branch = w.record.branch;
  if (branch !== null) {
    const deleted = tryGit(top, ["branch", "-d", "--", branch]);
    lines.push(deleted.status === 0 ? `deleted branch ${branch}` : `kept branch ${branch}: ${complaint(deleted)}`);
  }
  return { lines, code: 0 };
}

/** `worktrees remove`: remove what `answer` chose from the list whose fingerprint is `fingerprint`, and nothing else. */
function removeWorktrees(top: string, answer: string, fingerprint: string): Outcome {
  const offer = worktreeOffer(top);
  if (offer === null) return { lines: [LINKED_LINE], code: 1 };
  if (fingerprint !== offer.fingerprint) {
    return { lines: ["refused the list changed since it was shown; run recover.js worktrees again"], code: 1 };
  }
  const chosen = parseRemovalAnswer(answer, offer.removable.length);
  if (chosen.kind === "invalid") return { lines: [`refused the answer: ${chosen.reason}`], code: 1 };
  if (chosen.kind === "none") return { lines: ["removed nothing"], code: 0 };
  const outcomes = chosen.numbers.map((n) => removeWorktree(top, (offer.removable[n - 1] as AgentWorktree).where));
  return { lines: outcomes.flatMap((o) => o.lines), code: outcomes.some((o) => o.code === 1) ? 1 : 0 };
}

/** `salvage`: the main checkout, then each agent worktree whose directory is there and that git can open. */
function salvage(top: string, task: string, adapter: string): Outcome {
  const probe = salvageBranchName(task, new Date(), "0000000");
  if (probe === null || git(top, ["check-ref-format", "--branch", probe]).status !== 0) {
    couldNotRun(`the task id ${task} makes no branch name git accepts under ${SALVAGE_BRANCH_PREFIX}`);
  }
  // The worktrees are listed before anything is written, so a list git cannot give stops the run with nothing made.
  const listed = worktreeRecords(top);
  const worktrees = agentWorktrees(top);
  // A snapshot passes over every worktree git lists and every folder agentWorktrees found without its record (WR-03).
  const records = [...listed, ...(worktrees ?? []).map((w) => w.record).filter((r) => !listed.includes(r))];
  const reports: CheckoutReport[] = [salvageCheckout(top, top, MAIN_CHECKOUT, null, task, adapter, records)];
  if (worktrees === null) {
    const line = `refused ${AGENT_WORKTREES_REL} is a symbolic link; worktrees there were not salvaged`;
    reports.push({ kind: "refused", lines: [line], act: true, reasons: [REFUSED_REASON.linkedWorktrees] });
  } else {
    for (const w of worktrees) {
      if (w.problem !== null) {
        reports.push({ kind: "refused", lines: [`refused ${task} ${w.where}: ${w.problem}`], act: true, reasons: [problemReason(w.problem)] });
      } else if (!w.gone) reports.push(salvageCheckout(top, w.dir, w.where, w.record, task, adapter, records));
    }
  }
  // The `salvage-left:` lines come after all other lines, one per distinct fixed reason (D-24, plan 49-13).
  const left = salvageLeftLines(task, reports.flatMap((r) => r.reasons));
  return { lines: [...reports.flatMap((r) => r.lines), ...left], code: reports.some((r) => r.act) ? 1 : 0 };
}

/** The `--flag value` pairs of `args`, each flag one of `allowed` and given once; anything else is could-not-run. */
function parseOptions(args: readonly string[], allowed: readonly string[]): ReadonlyMap<string, string> {
  const options = new Map<string, string>();
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i] as string;
    const value = args[i + 1];
    if (!allowed.includes(flag) || value === undefined || options.has(flag)) couldNotRun(USAGE);
    options.set(flag, value);
  }
  return options;
}

/** The git top level of the `--root` directory, or of the current one; could-not-run when there is none. */
function topLevel(root: string | undefined): string {
  let dir: string;
  try {
    dir = nodeFs.realpathSync(nodePath.resolve(root ?? process.cwd()));
  } catch (e) {
    return couldNotRun(`the root cannot be read: ${(e as Error).message}`);
  }
  const top = gitOk(dir, ["rev-parse", "--show-toplevel"]).trim();
  if (top === "") couldNotRun(`${dir} is not inside a git work tree`);
  return top;
}

/** Run the command `args` names, or stop with the usage line. */
function dispatch(args: readonly string[]): Outcome {
  if (args[0] === "salvage") {
    const task = args[1];
    if (task === undefined || task.startsWith("--")) return couldNotRun(USAGE);
    const options = parseOptions(args.slice(2), ["--by", "--root"]);
    if (!isSafeQueueName(task)) couldNotRun(`the task id ${task} is outside the queue's name rule ^[A-Za-z0-9._-]+$`);
    const adapter = options.get("--by") ?? "unknown";
    if (!isSafeQueueName(adapter)) couldNotRun(`the adapter ${adapter} is outside the queue's name rule ^[A-Za-z0-9._-]+$`);
    return salvage(topLevel(options.get("--root")), task, adapter);
  }
  if (args[0] !== "worktrees") return couldNotRun(USAGE);
  offering = true;
  if (args[1] !== "remove") return listWorktrees(topLevel(parseOptions(args.slice(1), ["--root"]).get("--root")));
  // The answer is every word up to the first flag, so `remove 1 3` and `remove "1 3"` read the same.
  const firstFlag = args.findIndex((a, i) => i > 1 && a.startsWith("--"));
  const answer = args.slice(2, firstFlag < 0 ? undefined : firstFlag).join(" ");
  const options = parseOptions(args.slice(firstFlag < 0 ? args.length : firstFlag), ["--list", "--root"]);
  const fingerprint = options.get("--list");
  if (answer === "" || fingerprint === undefined) return couldNotRun(USAGE);
  removed = [];
  return removeWorktrees(topLevel(options.get("--root")), answer, fingerprint);
}

const outcome = dispatch(process.argv.slice(2));
process.stdout.write(`${outcome.lines.map(printable).join("\n")}\n`);
process.exitCode = outcome.code;
