// recover-model.ts — the one grammar of recovery. For salvage: the git environment, the salvage branch name and commit
// message, the `status --porcelain=v1 -z` parser and the factory-state rule (phase 49, plan 49-04, RECOV-02,
// D-14..D-18); the snapshot plan, which says from `git status` what a snapshot reads, removes and leaves out, the rule
// that names every change the written tree does not hold, and the `ls-files -s -v -z` parser
// (plan 49-09, CR-01, CR-03); the match of a worktree folder to the one record git keeps for it, so a worktree whose
// `.git` file is lost can still be salvaged (plan 49-10, WR-03, D-24). For the worktree offer: the `worktree list --porcelain -z` parser, the removal verdict,
// the list fingerprint and the answer grammar (plan 49-05, RECOV-03, D-19..D-23).
//
// WHAT IT IS. The authority module for the host recovery runnable. scripts/runnable-ref/recover.ts receives every
// declaration here through its generated `<runnable-embeds>` region (scripts/generate-runnable-embeds.ts), so the host
// program restates none of these rules.
//
// IT IS PURE. It imports only isSafeQueueName from ./claim.js, the queue's one name rule, and sha256 from node:crypto,
// and never throws on content: git output, task ids and a human's answer are data, so every function returns a value,
// null or a refusal with its reason.
//
// THE SALVAGE BRANCH (D-15, T-49-18). `grugops/salvage/<task-id>-<yyyymmdd in UTC>-<first 7 of the tree id>`. The
// tree id makes a second session start over the same edits find the same snapshot, and two checkouts salvaged on one
// day get two names. A task id outside the queue's name rule gives no name; the runnable then asks
// `git check-ref-format --branch` too, because a name the queue allows (such as one holding `..`) can still be an
// invalid ref.
//
// THE IDENTITY (49-RESEARCH.md A5, planner's call). The salvage commit is authored and committed by the fixed
// `grugops salvage <salvage@grugops.invalid>`, never by the human's git identity: the commit shows an agent tool made
// it, and a host with no git identity configured can still salvage. The `.invalid` domain can receive no mail.
//
// THE REMOVAL VERDICT (D-21, T-49-22, T-49-23). `git worktree remove` deletes ignored files without a word
// (49-RESEARCH.md M11), and so does an edit under an assume-unchanged or skip-worktree mark. So a worktree is removable
// only when it is unlocked, holds no ignored file, no uncommitted change and no such marked file, another local branch
// or remote-tracking ref contains its commit, and every commit its reflog names is contained by a local branch or a
// remote-tracking ref (WR-05; tags do not count). An amended or rebased commit stays in the reflog too, so such a
// worktree is refused as well: the safe direction, and a human can look and remove it by hand. Every other one is
// refused with one reason and gets no number, so no answer reaches it. The fingerprint names the numbered list a human
// answered, so an answer to a list that has changed since is refused whole (T-49-25).
//
// Voice: clear professional voice (CLAUDE.md hard rule): these rules keep work a dead agent left behind.

import { createHash } from "node:crypto";
import { isSafeQueueName } from "./claim.js";

/** The namespace every salvage branch lives under. */
export const SALVAGE_BRANCH_PREFIX = "grugops/salvage/";

/** The fixed author and committer of every salvage commit (49-RESEARCH.md A5). */
export const SALVAGE_IDENTITY = Object.freeze({ name: "grugops salvage", email: "salvage@grugops.invalid" });

/**
 * The environment every recovery git call runs under: a copy of `base` without any `GIT_*` name (an inherited
 * GIT_DIR, GIT_WORK_TREE or GIT_INDEX_FILE would point git at another repository or the real index, T-49-17), plus
 * four switches. GIT_OPTIONAL_LOCKS=0 keeps a status read from rewriting the real index; GIT_LITERAL_PATHSPECS=1
 * reads every path as itself; GIT_TERMINAL_PROMPT=0 never waits on a prompt; GIT_NO_REPLACE_OBJECTS=1 reads the
 * objects as stored. `base` is not changed.
 */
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

/** The environment variables that make SALVAGE_IDENTITY the author and committer of a commit-tree call. */
export function salvageIdentityEnv(): Record<string, string> {
  return {
    GIT_AUTHOR_NAME: SALVAGE_IDENTITY.name,
    GIT_AUTHOR_EMAIL: SALVAGE_IDENTITY.email,
    GIT_COMMITTER_NAME: SALVAGE_IDENTITY.name,
    GIT_COMMITTER_EMAIL: SALVAGE_IDENTITY.email,
  };
}

/**
 * The salvage branch name for `task` on the UTC day of `date`, from the tree id `tree`:
 * `grugops/salvage/<task>-<yyyymmdd>-<tree7>`. Null when `task` is outside the queue's name rule, `date` is not a
 * date, or `tree` is not a hex object id of at least seven characters.
 */
export function salvageBranchName(task: string, date: Date, tree: string): string | null {
  if (!isSafeQueueName(task)) return null;
  if (Number.isNaN(date.getTime())) return null;
  if (!/^[0-9a-f]{7,}$/.test(tree)) return null;
  const day = date.toISOString().slice(0, 10).replace(/-/g, "");
  return `${SALVAGE_BRANCH_PREFIX}${task}-${day}-${tree.slice(0, 7)}`;
}

/**
 * The salvage commit's message. Its subject is `grugops salvage: <task> (<adapter>), unverified`; the body says
 * nobody verified the edit and that the branch is never pushed or merged by an agent (D-15, D-17, T-49-21).
 */
export function salvageCommitMessage(task: string, adapter: string): string {
  return (
    `grugops salvage: ${task} (${adapter}), unverified\n` +
    "\n" +
    "A snapshot of uncommitted edits found after the agent's process was gone. Nobody verified these edits, and in\n" +
    "the main checkout they may include a human's own work in progress. An agent never pushes or merges this branch.\n"
  );
}

/** One entry of `git status --porcelain=v1 -z`: its two status letters, its path, and for a rename or copy the old path. */
export type PorcelainEntry = { readonly xy: string; readonly path: string; readonly from: string | null };

/**
 * The entries of `git status --porcelain=v1 -z [--ignored]` output. Each entry is `XY PATH` ended by a NUL; a rename
 * or copy (R or C in either letter) carries its old path as the next NUL-ended field. Ignored entries read `!!`.
 * Null when the text does not follow that grammar.
 */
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

/**
 * True when every path in `paths` lies under `.grugops/`: the factory's own state (a queue move by the sweep) is
 * never a dead agent's edit, so it alone never makes a salvage branch. An empty list is true: nothing changed.
 */
export function onlyFactoryState(paths: readonly string[]): boolean {
  return paths.every((p) => p.startsWith(".grugops/"));
}

/** What is on disk at a path: a regular file or a symbolic link (`file`), a folder, or nothing. */
export type DiskKind = "file" | "directory" | "absent";

/** A change the snapshot does not hold, with the reason a `not salvaged` line gives. */
export type LeftOut = { readonly path: string; readonly reason: string };

/**
 * The plan of one snapshot (D-15, D-16): the paths read from disk into the temporary index, the paths removed from
 * it, and the changes left out with their reasons. A path in none of the three is a checkout of its own.
 */
export type SnapshotPlan = { readonly read: readonly string[]; readonly remove: readonly string[]; readonly left: readonly LeftOut[] };

/**
 * The one text of each reason a change is left out of a snapshot. A `stagedOnly` line gets `, object SHORT` from the
 * runnable, the first seven characters of the staged object id, so a person can read the version back (D-24).
 */
export const LEFT_OUT_REASON = Object.freeze({
  nestedRepository: "a git repository of its own; its files stay in it",
  ignored: "git ignores it, so it is never copied",
  submodule: "a submodule; only its commit id is kept",
  unreadable: "this user cannot read it",
  stagedOnly: "only the staging area holds this version",
  unopened: "git could not open the folder",
  notHeld: "the snapshot does not hold this change",
});

/**
 * The one fixed text of each reason a `refused` line of a salvage can carry (D-24, plan 49-13). A `salvage-left:` line
 * gives this text in place of the refusal's own, which can hold a path, an error code or git's own words, so the same
 * task and reason print the same line on every run.
 */
export const REFUSED_REASON = Object.freeze({
  unreadableIndex: "git cannot read its index",
  lostGitFile: "its .git file is missing or damaged",
  pathUnreadable: "its path cannot be read",
  gitFailed: "git could not snapshot it",
  branchTaken: "the branch already exists with other content",
  linkedWorktrees: "worktrees there were not salvaged",
});

/**
 * The `salvage-left: TASK: REASON` lines of a salvage run of `task` (D-24, plan 49-13): one per distinct reason in
 * `reasons`, sorted. Each reason is a fixed text, from LEFT_OUT_REASON or REFUSED_REASON, so a line holds no path, no
 * object id and no word git chose, and the Orchestrator can count the notes that open with it across runs.
 */
export function salvageLeftLines(task: string, reasons: readonly string[]): string[] {
  return [...new Set(reasons)].sort().map((reason) => `salvage-left: ${task}: ${reason}`);
}

/**
 * What planSnapshot asks about the checkout: the kind of a path on disk, whether a path is another checkout, the paths
 * git ignores among the staged new ones (D-16, D-27), and whether this user can read a path.
 */
export type SnapshotFacts = {
  readonly kindOf: (path: string) => DiskKind;
  readonly otherCheckout: (path: string) => boolean;
  readonly ignored: ReadonlySet<string>;
  readonly readable: (path: string) => boolean;
};

/** The status pairs of an unmerged path. */
const UNMERGED_PAIRS: ReadonlySet<string> = new Set(["DD", "AU", "UD", "UA", "DU", "AA", "UU"]);

/**
 * The snapshot plan for the entries of `git status --porcelain=v1 -z --untracked-files=all --no-renames`. Rules, in
 * this order for each entry: a path `otherCheckout` answers true for is passed over, because this run judges that
 * checkout on its own; an untracked path that ends in `/` is a git repository of its own and is left out; an unmerged
 * pair is read when its path is on disk and removed when it is not; a pair whose second letter is D, or `D` then a
 * space, is removed, and is also left out as a version only the staging area holds when its first letter is neither a
 * space nor D; a path in `ignored` is left out and never read; a folder is a submodule, whose commit id is read and
 * which is also left out; a path this user cannot read is left out; everything else is read. A path under `.grugops/`
 * is never left out. The removals are applied first, because git refuses a path that lies beyond a symbolic link that
 * replaced its folder.
 */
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

/**
 * The status entries the written tree does not hold (CR-03): each entry that is not under `.grugops/`, not passed over
 * by `plan`, not already left out, and whose path is not among `changed`, the paths the tree's diff against HEAD
 * names. Its reason is a version only the staging area holds when its first letter is neither a space nor `?`, and
 * otherwise that the snapshot does not hold the change. Each path is named once. This rule makes `nothing to salvage`
 * impossible while `git status` names a change, also for a case no other rule lists.
 */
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

/** One entry of `git ls-files -s -v -z`: its tag (lower case for assume-unchanged, S for skip-worktree), mode, object id, stage and path. */
export type IndexEntry = { readonly tag: string; readonly mode: string; readonly object: string; readonly stage: number; readonly path: string };

/**
 * The entries of `git ls-files -s -v -z` output: `TAG MODE OBJECT STAGE`, a tab and the path, each ended by a NUL.
 * Null when the text does not follow that grammar.
 */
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

/** One record of `git worktree list --porcelain -z`. `locked` and `prunable` are git's reason, "" when it gave none, or null. */
export type WorktreeRecord = {
  readonly path: string;
  readonly head: string | null;
  readonly branch: string | null;
  readonly detached: boolean;
  readonly bare: boolean;
  readonly locked: string | null;
  readonly prunable: string | null;
};

/**
 * The records of `git worktree list --porcelain -z` output. Each is a run of NUL-ended attributes that opens on
 * `worktree <path>` and is closed by an empty field. `branch` is the name below `refs/heads/`. An attribute a later git
 * adds is passed over. Null when the text does not follow that grammar.
 */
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

/** One admin folder under the common git directory's `worktrees/`, and the text of its `gitdir` file. */
export type WorktreeAdminRecord = { readonly admin: string; readonly gitdir: string };

/** `path` with `/` separators, without `.` parts, with each `..` taken against the part before it, and no trailing `/`. */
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

/** True for `/x` and for a Windows drive path `C:/x` or `C:\\x`. */
function isAbsolutePath(path: string): boolean {
  return path.startsWith("/") || /^[A-Za-z]:[\\/]/.test(path);
}

/**
 * The admin folder of the one record whose `gitdir` text names `FOLDER/.git`, or null when no record or more than one
 * does (49-REVIEW.md WR-03, D-24, T-49-62). The text loses the one line end git writes; a relative text is resolved
 * against its admin folder, as git resolves it under `worktree.useRelativePaths`; `.` and `..` are resolved in both
 * paths before they are compared. This is the record a second try may hand to git as GIT_DIR, so a record that names
 * another folder, or a folder two records name, is never used.
 */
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

/**
 * What the removal verdict reads about one worktree: git's lock reason ("" when it gave none) or null when unlocked,
 * its ignored paths, whether it holds any other change, the files on disk that an assume-unchanged or skip-worktree mark
 * keeps out of git's check, and whether a ref other than its own branch contains its commit.
 */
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

/** Whether a worktree may be offered for removal, or the one reason it may not. */
export type RemovalVerdict = { readonly kind: "removable" } | { readonly kind: "refused"; readonly reason: string };

/**
 * The removal verdict (D-21). The first reason wins, in the order lock, ignored files, uncommitted changes, files git
 * does not check, commits no other ref contains, commits only its reflog holds (WR-05, named by the first 7 characters
 * of one such commit). A reason names at most three paths, then counts the rest.
 */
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

/** The fingerprint of a numbered list: the first 12 hex of sha256 over its paths, in order, joined by newlines. */
export function worktreeListFingerprint(relPaths: readonly string[]): string {
  return createHash("sha256").update(relPaths.join("\n")).digest("hex").slice(0, 12);
}

/** A human's answer to the numbered list: the chosen numbers in rising order, no removal, or a refusal with its reason. */
export type RemovalAnswer =
  | { readonly kind: "chosen"; readonly numbers: readonly number[] }
  | { readonly kind: "none" }
  | { readonly kind: "invalid"; readonly reason: string };

/**
 * The answer grammar of the offer (D-22): `all`, `none`, or one or more numbers from 1 to `count` separated by commas
 * or spaces, duplicates collapsed. `all` of an empty list is no removal. Anything else is invalid and removes nothing.
 */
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
