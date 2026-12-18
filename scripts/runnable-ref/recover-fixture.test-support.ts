// recover-fixture.test-support.ts — synthetic git checkouts for the recovery runnable's tests (phase 49, plan 49-04,
// RECOV-02, D-14..D-18; plan 49-05, RECOV-03, D-19..D-23).
//
// WHAT IT IS. Builders that make, at test time and in a scratch directory, the git repositories
// scripts/runnable-ref/recover.test.ts salvages with the committed recover.js: one commit, a tracked edit, untracked
// files, an ignored file under a `.gitignore` rule, an unborn-HEAD variant, and agent worktrees under
// `.claude/worktrees/<name>`, which a case can lock, give an unmerged commit, or delete by hand, and a worktree a human
// made elsewhere; and (plan 49-09) a committed ignore rule. Nothing here is a committed repository, and no salvage
// or removal ever runs against this repository.
//
// ISOLATED GIT. Every git call runs under fixtureEnv from upstream-fixture.test-support.ts: a scratch HOME, no system
// config, an empty global config, fixed names and dates, and no inherited GIT_* variable.
//
// TEST HARNESS, NOT TOOLING. The `.test-support.ts` suffix keeps this file out of emit (tsconfig.json).
//
// Voice: clear professional voice (CLAUDE.md hard rule).

import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fixtureGit } from "./upstream-fixture.test-support.js";

/** The committed files of every salvage fixture. */
export const SALVAGE_COMMITTED: Readonly<Record<string, string>> = Object.freeze({
  "a.txt": "line one\n",
  "docs/adr.md": "# ADR\n\nAccepted.\n",
  ".gitignore": "*.env\nbuild/\n",
});

/** What a salvage fixture holds on disk beyond its commit. */
export type SalvageEdits = {
  /** Tracked files rewritten (repository-relative path to new text). */
  readonly tracked?: Readonly<Record<string, string>>;
  /** Untracked files written (repository-relative path to text). */
  readonly untracked?: Readonly<Record<string, string>>;
  /** Files written under an ignore rule (repository-relative path to text). */
  readonly ignored?: Readonly<Record<string, string>>;
};

/** Write each of `files` under `dir`, creating parent directories. */
export function writeFiles(dir: string, files: Readonly<Record<string, string>>): void {
  for (const [path, text] of Object.entries(files)) {
    const file = join(dir, ...path.split("/"));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
}

/** Apply `edits` to the checkout at `dir`. */
export function applyEdits(dir: string, edits: SalvageEdits): void {
  writeFiles(dir, edits.tracked ?? {});
  writeFiles(dir, edits.untracked ?? {});
  writeFiles(dir, edits.ignored ?? {});
}

/**
 * A git repository at `dir` on branch `main`. With `unborn` it has no commit and holds only `.gitignore` on disk,
 * untracked; otherwise SALVAGE_COMMITTED is its one commit. `edits` are then applied. Returns `dir`.
 */
export function makeSalvageRepo(
  dir: string,
  env: NodeJS.ProcessEnv,
  options: { readonly unborn?: boolean; readonly edits?: SalvageEdits } = {},
): string {
  mkdirSync(dir, { recursive: true });
  fixtureGit(dir, ["init", "-q", "-b", "main", "."], env);
  if (options.unborn === true) {
    writeFiles(dir, { ".gitignore": SALVAGE_COMMITTED[".gitignore"] as string });
  } else {
    writeFiles(dir, SALVAGE_COMMITTED);
    fixtureGit(dir, ["add", "-A"], env);
    fixtureGit(dir, ["commit", "-q", "-m", "fixture base"], env);
  }
  applyEdits(dir, options.edits ?? {});
  return dir;
}

/**
 * An agent worktree of the repository `top` at `<top>/.claude/worktrees/<name>`, on a new branch `agent-<name>` from
 * HEAD, with `edits` applied. With `relativePaths` git records it under `worktree.useRelativePaths=true`, so its `.git`
 * file and its `gitdir` record hold relative paths (plan 49-10). Returns its path.
 */
export function addAgentWorktree(
  top: string,
  name: string,
  env: NodeJS.ProcessEnv,
  edits: SalvageEdits = {},
  options: { readonly relativePaths?: boolean } = {},
): string {
  const path = join(top, ".claude", "worktrees", name);
  mkdirSync(dirname(path), { recursive: true });
  const relative = options.relativePaths === true ? ["-c", "worktree.useRelativePaths=true"] : [];
  fixtureGit(top, [...relative, "worktree", "add", "-q", "-b", `agent-${name}`, path], env);
  applyEdits(path, edits);
  return path;
}

/**
 * Append the ignore rule `rule` to the committed `.gitignore` of the checkout at `repo` and commit that one file
 * (plan 49-09, CR-01: Claude Code setups usually ignore `.claude/worktrees`).
 */
export function commitIgnoreRule(repo: string, env: NodeJS.ProcessEnv, rule: string): void {
  const file = join(repo, ".gitignore");
  writeFileSync(file, `${readFileSync(file, "utf8")}${rule}\n`);
  fixtureGit(repo, ["add", "--", ".gitignore"], env);
  fixtureGit(repo, ["commit", "-q", "-m", `fixture ignore rule ${rule}`], env);
}

/** Lock the worktree at `path` of the repository `top`, with `reason` when given. */
export function lockWorktree(top: string, path: string, env: NodeJS.ProcessEnv, reason?: string): void {
  fixtureGit(top, ["worktree", "lock", ...(reason === undefined ? [] : ["--reason", reason]), path], env);
}

/** Commit `files` in the checkout at `dir`, on its own branch or detached HEAD; returns the commit id. */
export function commitFiles(dir: string, env: NodeJS.ProcessEnv, files: Readonly<Record<string, string>>): string {
  writeFiles(dir, files);
  fixtureGit(dir, ["add", "-A"], env);
  fixtureGit(dir, ["commit", "-q", "-m", "fixture worktree commit"], env);
  return fixtureGit(dir, ["rev-parse", "HEAD"], env);
}

/**
 * Delete the loose object file of the root tree of `rev` in the checkout at `dir`, so a later `git status` there exits
 * 128 with `bad tree object` while `git worktree list` still reads (plan 49-10, 49-REVIEW.md WR-01). Fails when the
 * tree is not a loose object.
 */
export function dropTreeObject(dir: string, rev: string, env: NodeJS.ProcessEnv): string {
  const tree = fixtureGit(dir, ["rev-parse", `${rev}^{tree}`], env);
  const file = fixtureGit(dir, ["rev-parse", "--path-format=absolute", "--git-path", `objects/${tree.slice(0, 2)}/${tree.slice(2)}`], env);
  if (!lstatSync(file, { throwIfNoEntry: false })?.isFile()) throw new Error(`PREMISE: the tree ${tree} of ${rev} is not a loose object at ${file}`);
  rmSync(file, { force: true });
  return tree;
}

/** Delete the directory of the worktree at `path` by hand, so git still lists it. */
export function deleteWorktreeDirectory(path: string): void {
  rmSync(path, { recursive: true, force: true });
}

/** A clean worktree of the repository `top` at `path`, outside `.claude/worktrees/`, on a new branch `branch`. */
export function addOutsideWorktree(top: string, path: string, branch: string, env: NodeJS.ProcessEnv): string {
  fixtureGit(top, ["worktree", "add", "-q", "-b", branch, path], env);
  return path;
}

/**
 * A sha256 digest of the working tree at `dir`: every relative path in sorted order with its kind and, for a regular
 * file, its bytes, for a symbolic link its target. The `.git` entry is skipped, because a salvage writes objects and a
 * ref there by design; the real index and HEAD are compared on their own.
 */
export function worktreeDigest(dir: string): string {
  const entries: string[] = [];
  // A file or folder this user cannot read (plan 49-09's unreadable cases) is recorded by its kind and mode alone.
  const denied = (e: unknown): boolean => (e as NodeJS.ErrnoException).code === "EACCES";
  const walk = (abs: string, rel: string): void => {
    let names: string[];
    try {
      names = readdirSync(abs).sort();
    } catch (e) {
      if (!denied(e)) throw e;
      entries.push(`${rel}\0unreadable dir\0${lstatSync(abs).mode}`);
      return;
    }
    for (const name of names) {
      if (rel === "" && name === ".git") continue;
      const child = join(abs, name);
      const r = rel === "" ? name : `${rel}/${name}`;
      const st = lstatSync(child);
      if (st.isDirectory()) {
        entries.push(`${r}\0dir`);
        walk(child, r);
      } else if (st.isSymbolicLink()) {
        entries.push(`${r}\0link\0${readlinkSync(child)}`);
      } else if (st.isFile()) {
        let bytes: Buffer | null = null;
        try {
          bytes = readFileSync(child);
        } catch (e) {
          if (!denied(e)) throw e;
        }
        entries.push(bytes === null ? `${r}\0unreadable file\0${st.mode}\0${st.size}` : `${r}\0file\0${createHash("sha256").update(bytes).digest("hex")}`);
      } else {
        entries.push(`${r}\0other`);
      }
    }
  };
  walk(dir, "");
  return createHash("sha256").update(entries.join("\n")).digest("hex");
}
