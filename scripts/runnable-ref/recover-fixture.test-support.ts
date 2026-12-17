// recover-fixture.test-support.ts — synthetic git checkouts for the recovery runnable's tests (phase 49, plan 49-04,
// RECOV-02, D-14..D-18).
//
// WHAT IT IS. Builders that make, at test time and in a scratch directory, the git repositories
// scripts/runnable-ref/recover.test.ts salvages with the committed recover.js: one commit, a tracked edit, untracked
// files, an ignored file under a `.gitignore` rule, an unborn-HEAD variant, and agent worktrees under
// `.claude/worktrees/<name>`. Nothing here is a committed repository, and no salvage ever runs against this repository.
//
// ISOLATED GIT. Every git call runs under fixtureEnv from upstream-fixture.test-support.ts: a scratch HOME, no system
// config, an empty global config, fixed names and dates, and no inherited GIT_* variable.
//
// TEST HARNESS, NOT TOOLING. The `.test-support.ts` suffix keeps this file out of emit (tsconfig.json).
//
// Voice: clear professional voice (CLAUDE.md hard rule).

import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, writeFileSync } from "node:fs";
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
 * HEAD, with `edits` applied. Returns its path.
 */
export function addAgentWorktree(top: string, name: string, env: NodeJS.ProcessEnv, edits: SalvageEdits = {}): string {
  const path = join(top, ".claude", "worktrees", name);
  mkdirSync(dirname(path), { recursive: true });
  fixtureGit(top, ["worktree", "add", "-q", "-b", `agent-${name}`, path], env);
  applyEdits(path, edits);
  return path;
}

/**
 * A sha256 digest of the working tree at `dir`: every relative path in sorted order with its kind and, for a regular
 * file, its bytes, for a symbolic link its target. The `.git` entry is skipped, because a salvage writes objects and a
 * ref there by design; the real index and HEAD are compared on their own.
 */
export function worktreeDigest(dir: string): string {
  const entries: string[] = [];
  const walk = (abs: string, rel: string): void => {
    for (const name of readdirSync(abs).sort()) {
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
        entries.push(`${r}\0file\0${createHash("sha256").update(readFileSync(child)).digest("hex")}`);
      } else {
        entries.push(`${r}\0other`);
      }
    }
  };
  walk(dir, "");
  return createHash("sha256").update(entries.join("\n")).digest("hex");
}
