// recover-model.ts — the one grammar of salvage: the git environment, the salvage branch name and commit message, the
// `status --porcelain=v1 -z` parser and the factory-state rule (phase 49, plan 49-04, RECOV-02, D-14..D-18).
//
// WHAT IT IS. The authority module for the host recovery runnable. scripts/runnable-ref/recover.ts receives every
// declaration here through its generated `<runnable-embeds>` region (scripts/generate-runnable-embeds.ts), so the host
// program restates none of these rules.
//
// IT IS PURE. It imports only isSafeQueueName from ./claim.js, the queue's one name rule, and never throws on content:
// git output and task ids are data, so every function returns a value or null.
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
// Voice: clear professional voice (CLAUDE.md hard rule): these rules keep work a dead agent left behind.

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
