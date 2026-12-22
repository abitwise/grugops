// recover.test.ts — the host recovery runnable's `salvage` (phase 49, plan 49-04, RECOV-02, D-14..D-18), and its
// `worktrees` and `worktrees remove` (plan 49-05, RECOV-03, D-19..D-23).
//
// Every case runs the COMMITTED recover.js copied alone into one empty temporary directory beside only a package.json,
// with no node_modules and no sibling script reachable: the host emulation. Every repository is synthetic and built at
// test time in a scratch directory by scripts/runnable-ref/recover-fixture.test-support.ts, under a scratch HOME, so
// neither the developer's git config nor this repository reaches it. No case salvages this repository,
// and no case lists or removes a worktree of it.
//
// THE CHECKOUT IS UNTOUCHED (D-15, T-49-16). Each salvage is bracketed by a digest of the working tree (every file and
// link, `.git` skipped), the bytes of the real index, the HEAD file, the commit HEAD names and the checked-out branch.
// A salvage that changed one of them fails, and so does a stash entry.

import { describe, it, expect, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  truncateSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { hostCapabilityOrSkip, skipLine } from "../check-platform-shapes.js";
import { fixtureEnv, fixtureGit } from "./upstream-fixture.test-support.js";
import {
  addAgentWorktree,
  addOutsideWorktree,
  commitFiles,
  commitIgnoreRule,
  deleteWorktreeDirectory,
  dropTreeObject,
  lockWorktree,
  makeSalvageRepo,
  SALVAGE_COMMITTED,
  worktreeDigest,
  writeFiles,
} from "./recover-fixture.test-support.js";

const tmpRoots: string[] = [];
afterAll(() => {
  for (const d of tmpRoots) rmSync(d, { recursive: true, force: true });
});

function mkTmp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  tmpRoots.push(d);
  return d;
}

let hostMemo: string | undefined;

/** The committed recover.js, copied alone into an empty directory beside only a package.json. */
function hostProgram(): string {
  if (hostMemo !== undefined) return hostMemo;
  const host = mkTmp("grugops-recover-host-");
  const committed = join(import.meta.dirname, "recover.js");
  expect(existsSync(committed), "the committed program recover.js exists").toBe(true);
  copyFileSync(committed, join(host, "recover.js"));
  writeFileSync(join(host, "package.json"), '{"type":"module"}\n');
  hostMemo = join(host, "recover.js");
  return hostMemo;
}

interface Ran {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/** The committed recover.js run with its working directory in `cwd`, under `env`. */
function recover(cwd: string, env: NodeJS.ProcessEnv, ...args: string[]): Ran {
  const r = spawnSync(process.execPath, [hostProgram(), ...args], { encoding: "utf8", cwd, env, timeout: 120_000 });
  expect(r.error, "the program did not finish in bounded time").toBeUndefined();
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** A scratch tree with a fixture home: `<tmp>/home`, and the directory `<tmp>` the repository sits in. */
function scratch(): { readonly base: string; readonly env: NodeJS.ProcessEnv } {
  const base = mkTmp("grugops-recover-");
  return { base, env: fixtureEnv(join(base, "home")) };
}

/** What a salvage must leave exactly as it was (D-15). */
interface CheckoutState {
  readonly tree: string;
  readonly index: string;
  readonly headFile: string;
  readonly head: string;
  readonly branch: string;
}

/** The state of the checkout at `dir`, whose git directory is `gitDir`. */
function checkoutState(dir: string, gitDir: string, env: NodeJS.ProcessEnv): CheckoutState {
  const indexPath = join(gitDir, "index");
  return {
    tree: worktreeDigest(dir),
    index: existsSync(indexPath) ? readFileSync(indexPath).toString("base64") : "(no index)",
    headFile: readFileSync(join(gitDir, "HEAD"), "utf8"),
    head: spawnSync("git", ["rev-parse", "--verify", "-q", "HEAD"], { cwd: dir, env, encoding: "utf8" }).stdout.trim(),
    branch: fixtureGit(dir, ["symbolic-ref", "HEAD"], env),
  };
}

/** The `salvaged` line of a run, split into its fields; fails when there is none. */
function salvagedLine(stdout: string): { task: string; branch: string; commit: string; where: string } {
  const line = stdout.split("\n").find((l) => l.startsWith("salvaged "));
  expect(line, `a salvaged line\n${stdout}`).toBeDefined();
  const [, task, branch, commit, where] = (line as string).split(" ");
  return { task: task as string, branch: branch as string, commit: commit as string, where: where as string };
}

/** The paths the commit `commit` holds, in `dir`. */
function commitPaths(dir: string, commit: string, env: NodeJS.ProcessEnv): string[] {
  return fixtureGit(dir, ["ls-tree", "-r", "--name-only", commit], env).split("\n").filter((p) => p !== "");
}

const EDITS = {
  tracked: { "docs/adr.md": "# ADR\n\nAccepted, with an amendment the agent never committed.\n" },
  untracked: { "notes/draft.md": "A draft the agent wrote.\n" },
  ignored: { "secret.env": "TOKEN=fixture-not-a-secret\n" },
} as const;

describe("salvage of the main checkout (RECOV-02, D-14..D-16)", () => {
  it("snapshots a tracked edit and an untracked file to a local salvage branch, and leaves the checkout as it was", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: EDITS });
    const head = fixtureGit(repo, ["rev-parse", "HEAD"], env);
    const before = checkoutState(repo, join(repo, ".git"), env);

    const r = recover(repo, env, "salvage", "ABC-7.t2", "--by", "grugops-engineer-mid");
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    expect(r.stderr).toBe("");
    const s = salvagedLine(r.stdout);
    expect(s.task).toBe("ABC-7.t2");
    expect(s.where).toBe("main-checkout");
    expect(s.branch).toMatch(/^grugops\/salvage\/ABC-7\.t2-\d{8}-[0-9a-f]{7}$/);
    expect(s.commit).toMatch(/^[0-9a-f]{40}$/);

    // The branch exists, points at the commit, and the commit holds both edits on HEAD's parent.
    expect(fixtureGit(repo, ["rev-parse", `refs/heads/${s.branch}`], env)).toBe(s.commit);
    expect(fixtureGit(repo, ["rev-parse", `${s.commit}^`], env)).toBe(head);
    expect(fixtureGit(repo, ["show", `${s.commit}:docs/adr.md`], env)).toBe(EDITS.tracked["docs/adr.md"].trimEnd());
    expect(fixtureGit(repo, ["show", `${s.commit}:notes/draft.md`], env)).toBe(EDITS.untracked["notes/draft.md"].trimEnd());
    expect(fixtureGit(repo, ["log", "-1", "--format=%s", s.commit], env)).toBe("grugops salvage: ABC-7.t2 (grugops-engineer-mid), unverified");
    expect(fixtureGit(repo, ["log", "-1", "--format=%an <%ae>|%cn <%ce>", s.commit], env)).toBe(
      "grugops salvage <salvage@grugops.invalid>|grugops salvage <salvage@grugops.invalid>",
    );
    expect(fixtureGit(repo, ["branch", "--show-current"], env)).toBe("main");

    // Nothing the human or the next agent sees moved.
    expect(checkoutState(repo, join(repo, ".git"), env)).toEqual(before);
    expect(fixtureGit(repo, ["stash", "list"], env)).toBe("");
    expect(readFileSync(join(repo, "secret.env"), "utf8")).toBe(EDITS.ignored["secret.env"]);
  });

  it("never copies an ignored file into the commit, and names it on an ignored line", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, {
      edits: { ...EDITS, ignored: { "secret.env": "TOKEN=x\n", "build/out.bin": "bytes\n" } },
    });
    const r = recover(repo, env, "salvage", "t1", "--by", "grugops-engineer-junior");
    expect(r.status, r.stderr).toBe(0);
    const s = salvagedLine(r.stdout);
    const paths = commitPaths(repo, s.commit, env);
    expect(paths).toContain("notes/draft.md");
    expect(paths).not.toContain("secret.env");
    expect(paths.some((p) => p.startsWith("build/"))).toBe(false);
    const lines = r.stdout.trimEnd().split("\n");
    expect(lines).toContain("ignored main-checkout secret.env");
    expect(lines).toContain("ignored main-checkout build/");
  });

  it("names at most 20 ignored paths, then counts the rest", () => {
    const { base, env } = scratch();
    const ignored: Record<string, string> = {};
    for (let i = 0; i < 23; i++) ignored[`k${String(i).padStart(2, "0")}.env`] = "x\n";
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: { untracked: { "n.md": "n\n" }, ignored } });
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, r.stderr).toBe(0);
    const lines = r.stdout.trimEnd().split("\n").filter((l) => l.startsWith("ignored "));
    expect(lines).toHaveLength(21);
    expect(lines[20]).toBe("ignored main-checkout ... and 3 more");
  });

  it("a clean checkout prints `nothing to salvage` and makes no branch", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const before = checkoutState(repo, join(repo, ".git"), env);
    const r = recover(repo, env, "salvage", "t1", "--by", "grugops-qe-e2e");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toBe("nothing to salvage t1 main-checkout\n");
    expect(fixtureGit(repo, ["for-each-ref", "refs/heads/grugops/"], env)).toBe("");
    expect(checkoutState(repo, join(repo, ".git"), env)).toEqual(before);
  });

  it("a checkout whose only edits are under .grugops/ prints `nothing to salvage`", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, {
      edits: { untracked: { ".grugops/queue/pending/t1.md": "# subtask t1\nref: .grugops/context/t1/\n" } },
    });
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toBe("nothing to salvage t1 main-checkout\n");
    expect(fixtureGit(repo, ["for-each-ref", "refs/heads/grugops/"], env)).toBe("");
  });

  it("a second run over the same edits prints `already salvaged` naming the same branch, and makes no new one", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: EDITS });
    const first = salvagedLine(recover(repo, env, "salvage", "t1", "--by", "grugops-engineer-mid").stdout);
    const before = checkoutState(repo, join(repo, ".git"), env);
    const again = recover(repo, env, "salvage", "t1", "--by", "grugops-engineer-mid");
    expect(again.status, again.stderr).toBe(0);
    expect(again.stdout.split("\n")[0]).toBe(`already salvaged t1 ${first.branch} ${first.commit} main-checkout`);
    expect(again.stdout).toContain("ignored main-checkout secret.env");
    expect(fixtureGit(repo, ["for-each-ref", "--format=%(refname)", "refs/heads/grugops/"], env)).toBe(`refs/heads/${first.branch}`);
    expect(checkoutState(repo, join(repo, ".git"), env)).toEqual(before);
  });

  it("an ambient GIT_DIR and GIT_INDEX_FILE pointing elsewhere change nothing (T-49-17)", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: EDITS });
    const other = makeSalvageRepo(join(base, "other"), env);
    const otherIndex = readFileSync(join(other, ".git", "index"));
    const r = recover(repo, { ...env, GIT_DIR: join(other, ".git"), GIT_INDEX_FILE: join(other, ".git", "index"), GIT_WORK_TREE: other }, "salvage", "t1");
    expect(r.status, r.stderr).toBe(0);
    const s = salvagedLine(r.stdout);
    expect(fixtureGit(repo, ["rev-parse", `refs/heads/${s.branch}`], env)).toBe(s.commit);
    expect(fixtureGit(other, ["for-each-ref", "refs/heads/grugops/"], env)).toBe("");
    expect(readFileSync(join(other, ".git", "index")).equals(otherIndex)).toBe(true);
  });

  it("--root names the checkout from another working directory", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: EDITS });
    const elsewhere = join(base, "elsewhere");
    mkdirSync(elsewhere);
    const r = recover(elsewhere, env, "salvage", "t1", "--root", repo);
    expect(r.status, r.stderr).toBe(0);
    expect(salvagedLine(r.stdout).where).toBe("main-checkout");
  });
});

/** The line D-18 asks for after a main-checkout snapshot. */
const HUMAN_LINE = "main-checkout may hold a human's own work in progress";

/** The git directory of the linked worktree at `path`, as git names it. */
function worktreeGitDir(path: string, env: NodeJS.ProcessEnv): string {
  return fixtureGit(path, ["rev-parse", "--absolute-git-dir"], env);
}

describe("salvage of agent worktrees under .claude/worktrees/ (D-15, D-18, D-20; plan 49-04 Task 2)", () => {
  it("salvages a dirty worktree after the main checkout, names it by its path, and leaves its files and index as they were", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const w1 = addAgentWorktree(repo, "w1", env, EDITS);
    const gitDir = worktreeGitDir(w1, env);
    const before = checkoutState(w1, gitDir, env);
    const r = recover(repo, env, "salvage", "t1", "--by", "grugops-engineer-mid");
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    const lines = r.stdout.trimEnd().split("\n");
    expect(lines[0]).toBe("nothing to salvage t1 main-checkout");
    const s = salvagedLine(r.stdout);
    expect(s.where).toBe(".claude/worktrees/w1");
    expect(lines).toContain("ignored .claude/worktrees/w1 secret.env");
    expect(lines, "no main-checkout warning for a worktree-only salvage").not.toContain(HUMAN_LINE);
    expect(fixtureGit(repo, ["rev-parse", `refs/heads/${s.branch}`], env)).toBe(s.commit);
    expect(fixtureGit(repo, ["show", `${s.commit}:notes/draft.md`], env)).toBe("A draft the agent wrote.");
    expect(checkoutState(w1, gitDir, env)).toEqual(before);
    expect(checkoutState(repo, join(repo, ".git"), env).branch).toBe("refs/heads/main");

    const again = recover(repo, env, "salvage", "t1", "--by", "grugops-engineer-mid");
    expect(again.status, again.stderr).toBe(0);
    expect(again.stdout).toContain(`already salvaged t1 ${s.branch} ${s.commit} .claude/worktrees/w1`);
  });

  it("salvages a dirty main checkout and two dirty worktrees in path order, and no snapshot holds a worktree", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: { untracked: { "main.md": "m\n" } } });
    addAgentWorktree(repo, "w2", env, { untracked: { "two.md": "2\n" } });
    addAgentWorktree(repo, "w1", env, { tracked: { "a.txt": "line one\nedited in w1\n" } });
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, r.stderr).toBe(0);
    const salvaged = r.stdout.split("\n").filter((l) => l.startsWith("salvaged "));
    expect(salvaged.map((l) => l.split(" ")[4])).toEqual(["main-checkout", ".claude/worktrees/w1", ".claude/worktrees/w2"]);
    for (const line of salvaged) {
      const paths = commitPaths(repo, line.split(" ")[3] as string, env);
      expect(paths.filter((p) => p.startsWith(".claude/")), line).toEqual([]);
    }
  });

  it("a worktree outside .claude/worktrees/ is neither salvaged nor named (D-20)", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const outside = join(base, "outside-wt");
    fixtureGit(repo, ["worktree", "add", "-q", "-b", "human-work", outside], env);
    writeFileSync(join(outside, "human.md"), "a human's worktree\n");
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toBe("nothing to salvage t1 main-checkout\n");
    expect(fixtureGit(repo, ["for-each-ref", "refs/heads/grugops/"], env)).toBe("");
  });

  it("a locked worktree is still snapshotted, and one whose directory is gone is skipped", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const locked = addAgentWorktree(repo, "locked", env, { untracked: { "l.md": "l\n" } });
    fixtureGit(repo, ["worktree", "lock", "--reason", "agent x", locked], env);
    const gone = addAgentWorktree(repo, "gone", env, { untracked: { "g.md": "g\n" } });
    rmSync(gone, { recursive: true, force: true });
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, r.stderr).toBe(0);
    expect(salvagedLine(r.stdout).where).toBe(".claude/worktrees/locked");
    expect(r.stdout).not.toContain("gone");
  });

  for (const linked of [".claude/worktrees", ".claude"]) {
    it(`a symbolic link at ${linked} is refused by name, exit 1, after the main checkout is salvaged`, () => {
      const { base, env } = scratch();
      const repo = makeSalvageRepo(join(base, "repo"), env, { edits: { untracked: { "main.md": "m\n" } } });
      const store = join(base, "store");
      mkdirSync(join(store, "worktrees"), { recursive: true });
      if (linked === ".claude") symlinkSync(store, join(repo, ".claude"));
      else {
        mkdirSync(join(repo, ".claude"));
        symlinkSync(join(store, "worktrees"), join(repo, ".claude", "worktrees"));
      }
      const target = join(store, "worktrees", "w1");
      fixtureGit(repo, ["worktree", "add", "-q", "-b", "agent-w1", target], env);
      writeFileSync(join(target, "hidden.md"), "h\n");
      const r = recover(repo, env, "salvage", "t1");
      expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
      const lines = r.stdout.trimEnd().split("\n");
      expect(lines[0]).toMatch(/^salvaged t1 grugops\/salvage\/t1-\d{8}-[0-9a-f]{7} [0-9a-f]{40} main-checkout$/);
      expect(lines).toContain("refused .claude/worktrees is a symbolic link; worktrees there were not salvaged");
      expect(r.stdout).not.toContain("w1");
    });
  }

  it("an unborn HEAD with an untracked file gets a salvage commit with no parent (49-RESEARCH.md A6)", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { unborn: true, edits: { untracked: { "draft.md": "d\n" } } });
    const before = checkoutState(repo, join(repo, ".git"), env);
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, r.stderr).toBe(0);
    const s = salvagedLine(r.stdout);
    expect(fixtureGit(repo, ["log", "-1", "--format=%P", s.commit], env)).toBe("");
    expect(commitPaths(repo, s.commit, env)).toEqual([".gitignore", "draft.md"]);
    expect(checkoutState(repo, join(repo, ".git"), env)).toEqual(before);
    expect(before.head, "PREMISE: HEAD names no commit").toBe("");
  });

  it("the line after a main-checkout snapshot says it may hold a human's own work (D-18)", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: EDITS });
    const first = recover(repo, env, "salvage", "t1").stdout.split("\n");
    expect(first[0]).toMatch(/^salvaged t1 /);
    expect(first[1]).toBe(HUMAN_LINE);
    const again = recover(repo, env, "salvage", "t1").stdout.split("\n");
    expect(again[0]).toMatch(/^already salvaged t1 /);
    expect(again[1]).toBe(HUMAN_LINE);
    const clean = makeSalvageRepo(join(base, "clean"), env);
    expect(recover(clean, env, "salvage", "t1").stdout).not.toContain(HUMAN_LINE);
  });
});

/** The `salvaged` lines of a run, each split into its fields. */
function salvagedLines(stdout: string): { branch: string; commit: string; where: string }[] {
  return stdout
    .split("\n")
    .filter((l) => l.startsWith("salvaged "))
    .map((l) => {
      const [, , branch, commit, where] = l.split(" ");
      return { branch: branch as string, commit: commit as string, where: where as string };
    });
}

/** The salvage branches of the repository at `repo`. */
function salvageBranches(repo: string, env: NodeJS.ProcessEnv): string[] {
  return fixtureGit(repo, ["for-each-ref", "--format=%(refname:short)", "refs/heads/grugops/salvage/"], env).split("\n").filter((b) => b !== "");
}

/**
 * Overwrite a worktree's `.git` file with `text`. Git for Windows marks a worktree's `.git` file hidden
 * (core.hideDotFiles), and Windows refuses to open an existing hidden file with the `w` flag (EPERM; Node's fs docs,
 * "File system flags"), so the file is truncated and written with `r+`, which works on every platform (plan 50-05).
 */
function overwriteGitFile(path: string, text: string): void {
  truncateSync(path, 0);
  writeFileSync(path, text, { flag: "r+" });
}

/** Replace the folder `dir` with a regular file, so a worktree path that runs through it gives ENOTDIR. */
function folderToFile(dir: string): void {
  rmSync(dir, { recursive: true, force: true });
  writeFileSync(dir, "a regular file where a folder was\n");
}

describe("each checkout gets its own outcome (49-REVIEW.md WR-01, WR-02, WR-06; plan 49-10)", () => {
  it("a worktree git cannot snapshot is refused by name, the next worktree is still salvaged, exit 1 (WR-01)", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const w1 = addAgentWorktree(repo, "w1", env);
    commitFiles(w1, env, { "w1.md": "w1\n" });
    writeFiles(w1, { "w1-draft.md": "d\n" });
    dropTreeObject(w1, "HEAD", env);
    addAgentWorktree(repo, "w2", env, { untracked: { "two.md": "2\n" } });
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
    expect(r.stderr).toBe("");
    const lines = r.stdout.trimEnd().split("\n");
    expect(lines.filter((l) => l.startsWith("refused ")), r.stdout).toEqual([expect.stringMatching(/^refused t1 \.claude\/worktrees\/w1: \S/)]);
    expect(salvagedLines(r.stdout).map((s) => s.where), r.stdout).toEqual([".claude/worktrees/w2"]);

    const again = recover(repo, env, "salvage", "t1");
    expect(again.status).toBe(1);
    expect(again.stdout.split("\n").filter((l) => l.startsWith("refused ")), "the same refusal on a second run").toEqual(
      lines.filter((l) => l.startsWith("refused ")),
    );
    expect(again.stdout).toContain("already salvaged t1 ");
    expect(salvageBranches(repo, env), "no second branch").toHaveLength(1);
  });

  it("a main checkout git cannot snapshot is refused by name, and both worktrees are still salvaged (WR-01)", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: { untracked: { "main.md": "m\n" } } });
    const w1 = addAgentWorktree(repo, "w1", env);
    const w2 = addAgentWorktree(repo, "w2", env);
    commitFiles(w1, env, { "one.md": "1\n" });
    commitFiles(w2, env, { "two.md": "2\n" });
    writeFiles(w1, { "one-draft.md": "d1\n" });
    writeFiles(w2, { "two-draft.md": "d2\n" });
    dropTreeObject(repo, "HEAD", env);
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
    expect(r.stderr).toBe("");
    expect(r.stdout.split("\n")[0]).toMatch(/^refused t1 main-checkout: \S/);
    const salvaged = salvagedLines(r.stdout);
    expect(salvaged.map((s) => s.where), r.stdout).toEqual([".claude/worktrees/w1", ".claude/worktrees/w2"]);
    expect(commitPaths(repo, salvaged[0]?.commit as string, env)).toContain("one-draft.md");
    expect(commitPaths(repo, salvaged[1]?.commit as string, env)).toContain("two-draft.md");
  });

  it("a human's worktree outside .claude/worktrees/ whose path cannot be read stops no command and is never named (WR-02)", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    addAgentWorktree(repo, "w1", env);
    const outside = join(base, "outside");
    addOutsideWorktree(repo, join(outside, "wt"), "human-work", env);
    folderToFile(outside);

    const salvaged = recover(repo, env, "salvage", "t1");
    expect(salvaged.status, `${salvaged.stdout}\n${salvaged.stderr}`).toBe(0);
    expect(salvaged.stdout).toBe("nothing to salvage t1 main-checkout\nnothing to salvage t1 .claude/worktrees/w1\n");

    const listed = recover(repo, env, "worktrees");
    expect(listed.status, `${listed.stdout}\n${listed.stderr}`).toBe(0);
    const fp = listFingerprint(listed.stdout);
    expect(listed.stdout).toBe(`1 .claude/worktrees/w1 agent-w1 removable\nlist ${fp}\n`);

    const none = recover(repo, env, "worktrees", "remove", "none", "--list", fp);
    expect(none.status, `${none.stdout}\n${none.stderr}`).toBe(0);
    expect(none.stdout).toBe("removed nothing\n");
    for (const out of [salvaged.stdout, listed.stdout, none.stdout]) expect(out).not.toContain("outside");
  });

  it("a worktree below .claude/worktrees/ whose path cannot be read is refused by name in salvage and in the listing (WR-02)", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    addAgentWorktree(repo, "grp/w1", env, { untracked: { "lost.md": "l\n" } });
    addAgentWorktree(repo, "w2", env, { untracked: { "two.md": "2\n" } });
    folderToFile(join(repo, ".claude", "worktrees", "grp"));
    const line = "refused .claude/worktrees/grp/w1: its path cannot be read (ENOTDIR)";

    const salvaged = recover(repo, env, "salvage", "t1");
    expect(salvaged.status, `${salvaged.stdout}\n${salvaged.stderr}`).toBe(1);
    expect(salvaged.stdout.split("\n")).toContain("refused t1 .claude/worktrees/grp/w1: its path cannot be read (ENOTDIR)");
    expect(salvagedLines(salvaged.stdout).map((s) => s.where)).toContain(".claude/worktrees/w2");

    const listed = recover(repo, env, "worktrees");
    expect(listed.status, `${listed.stdout}\n${listed.stderr}`).toBe(0);
    const fp = listFingerprint(listed.stdout);
    expect(listed.stdout).toBe(`${line}\nrefused .claude/worktrees/w2: uncommitted changes\nlist ${fp}\n`);
  });

  it("the same tree on a moved HEAD prints `already salvaged` with the first branch, exit 0, and makes no second branch (WR-06)", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: EDITS });
    const first = recover(repo, env, "salvage", "t1");
    expect(first.status, first.stderr).toBe(0);
    const s = salvagedLine(first.stdout);
    fixtureGit(repo, ["add", "--", "docs/adr.md"], env);
    fixtureGit(repo, ["commit", "-q", "-m", "part of the edits"], env);
    const again = recover(repo, env, "salvage", "t1");
    expect(again.status, `${again.stdout}\n${again.stderr}`).toBe(0);
    expect(again.stdout.split("\n")[0]).toBe(`already salvaged t1 ${s.branch} ${s.commit} main-checkout`);
    expect(salvageBranches(repo, env)).toEqual([s.branch]);
  });
});

/** The line for a worktree folder no git call may run in (49-REVIEW.md WR-03). */
const LOST_GIT_LINE = (where: string): string => `refused t1 ${where}: its .git file is missing or damaged, so git cannot work in it`;

/** The state of a worktree folder git cannot work in: its files, its `.git` entry, and the index and HEAD of its record. */
function damagedState(dir: string, admin: string): Record<string, string> {
  const read = (path: string): string => (existsSync(path) ? readFileSync(path).toString("base64") : "(none)");
  return { tree: worktreeDigest(dir), dotGit: read(join(dir, ".git")), index: read(join(admin, "index")), head: read(join(admin, "HEAD")) };
}

/** The lines of a second run over the same state: each `salvaged` line reads `already salvaged`, every other line stays. */
function againLines(lines: readonly string[]): string[] {
  return lines.map((l) => (l.startsWith("salvaged ") ? `already ${l}` : l));
}

describe("a worktree folder git cannot work in is never read as the checkout above it (49-REVIEW.md WR-03, D-24; plan 49-10)", () => {
  const variants = [
    { label: "without its .git file", locked: false, relativePaths: false, damage: "remove" },
    { label: "without its .git file, locked", locked: true, relativePaths: false, damage: "remove" },
    { label: "without its .git file, made under worktree.useRelativePaths", locked: false, relativePaths: true, damage: "remove" },
    { label: "with garbage in its .git file", locked: false, relativePaths: false, damage: "garbage" },
  ] as const;
  for (const v of variants) {
    it(`a worktree ${v.label}: its files are saved through git's record of it, at their own paths on its HEAD, and it is still refused, exit 1`, () => {
      const { base, env } = scratch();
      const repo = makeSalvageRepo(join(base, "repo"), env);
      const w1 = addAgentWorktree(repo, "w1", env, {}, { relativePaths: v.relativePaths });
      const w1Head = commitFiles(w1, env, { "w1-base.md": "b\n" });
      writeFiles(w1, { "a.txt": "line one\nedited in w1\n", "new/w1.md": "n\n" });
      addAgentWorktree(repo, "w2", env, { untracked: { "two.md": "2\n" } });
      if (v.locked) lockWorktree(repo, w1, env, "agent x");
      if (v.damage === "remove") rmSync(join(w1, ".git"));
      else overwriteGitFile(join(w1, ".git"), "not a gitfile\n");
      const admin = join(repo, ".git", "worktrees", "w1");
      const before = damagedState(w1, admin);
      const mainBefore = checkoutState(repo, join(repo, ".git"), env);

      const r = recover(repo, env, "salvage", "t1");
      expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
      expect(r.stderr).toBe("");
      const lines = r.stdout.trimEnd().split("\n");
      expect(lines[0], "the main checkout never holds the worktree's files").toBe("nothing to salvage t1 main-checkout");
      const salvaged = salvagedLines(r.stdout);
      expect(salvaged.map((s) => s.where), r.stdout).toEqual([".claude/worktrees/w1", ".claude/worktrees/w2"]);
      const w1Line = lines.findIndex((l) => l.startsWith("salvaged ") && l.endsWith(" .claude/worktrees/w1"));
      expect(lines.slice(w1Line + 1), r.stdout).toContain(LOST_GIT_LINE(".claude/worktrees/w1"));
      expect(lines.indexOf(LOST_GIT_LINE(".claude/worktrees/w1")), "the refusal comes before the next checkout").toBeLessThan(
        lines.findIndex((l) => l.endsWith(" .claude/worktrees/w2")),
      );
      const commit = salvaged[0]?.commit as string;
      expect(fixtureGit(repo, ["log", "-1", "--format=%P", commit], env), "the parent is w1's HEAD").toBe(w1Head);
      const paths = commitPaths(repo, commit, env);
      expect(paths.filter((p) => p.startsWith(".claude/")), "no path under .claude/worktrees/w1/").toEqual([]);
      expect(paths).toEqual(expect.arrayContaining(["a.txt", "new/w1.md", "w1-base.md"]));
      expect(fixtureGit(repo, ["show", `${commit}:a.txt`], env)).toBe("line one\nedited in w1");
      expect(damagedState(w1, admin), "the worktree folder and its record are as they were").toEqual(before);
      expect(checkoutState(repo, join(repo, ".git"), env)).toEqual(mainBefore);

      const again = recover(repo, env, "salvage", "t1");
      expect(again.status, again.stderr).toBe(1);
      expect(again.stdout.trimEnd().split("\n")).toEqual(againLines(lines));
      expect(salvageBranches(repo, env), "no second branch").toHaveLength(2);
    });
  }

  for (const record of ["names another folder", "is gone"] as const) {
    it(`a .claude/worktrees folder without .git whose record ${record} is refused with nothing saved, and no commit holds its files`, () => {
      const { base, env } = scratch();
      const repo = makeSalvageRepo(join(base, "repo"), env, { edits: { untracked: { "main.md": "m\n" } } });
      const w3 = addAgentWorktree(repo, "w3", env, { untracked: { "w3.md": "3\n" } });
      const admin = join(repo, ".git", "worktrees", "w3");
      if (record === "is gone") rmSync(admin, { recursive: true, force: true });
      else writeFileSync(join(admin, "gitdir"), `${join(repo, ".claude", "worktrees", "elsewhere", ".git")}\n`);
      rmSync(join(w3, ".git"));

      const r = recover(repo, env, "salvage", "t1");
      expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
      const lines = r.stdout.trimEnd().split("\n");
      expect(lines).toContain(LOST_GIT_LINE(".claude/worktrees/w3"));
      const salvaged = salvagedLines(r.stdout);
      expect(salvaged.map((s) => s.where), r.stdout).toEqual(["main-checkout"]);
      expect(commitPaths(repo, salvaged[0]?.commit as string, env).filter((p) => p.includes("w3"))).toEqual([]);
      expect(existsSync(join(w3, "w3.md")), "its files stay on disk").toBe(true);

      const listed = recover(repo, env, "worktrees");
      expect(listed.status, listed.stderr).toBe(0);
      expect(listed.stdout.split("\n")).toContain("refused .claude/worktrees/w3: its .git file is missing or damaged, so git cannot work in it");
      expect(listed.stdout).not.toMatch(/^\d+ \.claude\/worktrees\/w3 /m);
    });
  }

  it("a worktree with garbage in its .git file is refused in the listing with git's words, never read as the checkout above it", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const kept = addAgentWorktree(repo, "kept", env);
    addAgentWorktree(repo, "ok", env);
    overwriteGitFile(join(kept, ".git"), "not a gitfile\n");
    const r = recover(repo, env, "worktrees");
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    const lines = r.stdout.split("\n");
    expect(lines[0]).toBe("1 .claude/worktrees/ok agent-ok removable");
    expect(lines[1]).toMatch(/^refused \.claude\/worktrees\/kept: git rev-parse failed: fatal: invalid gitfile format/);
  });
});

/** Write bytes git cannot read as an index over the real index of the checkout at `repo`. */
function garbleIndex(repo: string): void {
  writeFileSync(join(repo, ".git", "index"), "garbage bytes, not an index at all\n");
}

const INDEX_REFUSED = /^refused t1 main-checkout: git cannot read its index, so what only the index held is not saved \(\S.*\)$/;

describe("a checkout whose index git cannot read still has its files on disk saved (D-24, D-15; plan 49-10)", () => {
  it("the edits and new files on disk are saved from HEAD, a force-added ignored file is not, the index is unchanged, and it is refused, exit 1", () => {
    const { r, repo, env, lines, commit } = salvageAfter((repo, env) => {
      addAgentWorktree(repo, "w1", env, { untracked: { "w1.md": "w\n" } });
      writeFiles(repo, { "a.txt": "line one\nedited\n", "notes/new.md": "n\n", "secret.env": "TOKEN=fixture\n" });
      fixtureGit(repo, ["add", "-f", "--", "secret.env"], env);
      garbleIndex(repo);
    });
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
    expect(r.stderr).toBe("");
    expect(lines[0]).toMatch(/^salvaged t1 grugops\/salvage\/t1-\d{8}-[0-9a-f]{7} [0-9a-f]{40} main-checkout$/);
    const paths = commitPaths(repo, commit as string, env);
    expect(paths).toEqual(expect.arrayContaining(["a.txt", "notes/new.md"]));
    expect(paths, "a force-added ignored file is never read (D-16, D-27)").not.toContain("secret.env");
    expect(fixtureGit(repo, ["show", `${commit as string}:a.txt`], env)).toBe("line one\nedited");
    expect(lines).toContain("ignored main-checkout secret.env");
    const refusal = lines.findIndex((l) => INDEX_REFUSED.test(l));
    expect(refusal, r.stdout).toBeGreaterThan(0);
    expect(refusal, "the refusal closes the main checkout's lines").toBeLessThan(lines.findIndex((l) => l.endsWith(" .claude/worktrees/w1")));
    expect(salvagedLines(r.stdout).map((s) => s.where)).toEqual(["main-checkout", ".claude/worktrees/w1"]);

    const again = recover(repo, env, "salvage", "t1");
    expect(again.status).toBe(1);
    expect(again.stdout.trimEnd().split("\n")).toEqual(againLines(lines));
    expect(salvageBranches(repo, env), "no second branch").toHaveLength(2);
  });

  it("with nothing changed on disk it prints the refusal and no `nothing to salvage` line", () => {
    const { r, repo, env, lines } = salvageAfter((repo) => garbleIndex(repo));
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
    // 2026-12-18, plan 49-13 (D-24): the run now ends with its `salvage-left:` line.
    expect(lines).toEqual([expect.stringMatching(INDEX_REFUSED), "salvage-left: t1: git cannot read its index"]);
    expect(salvageBranches(repo, env)).toEqual([]);
    expect(recover(repo, env, "salvage", "t1").stdout.trimEnd().split("\n")).toEqual(lines);
  });

  it("under a sparse checkout it is refused with nothing saved, so no file off the disk reads as deleted", () => {
    const { r, repo, env, lines } = salvageAfter((repo, env) => {
      fixtureGit(repo, ["sparse-checkout", "set", "--no-cone", "/docs/"], env);
      expect(existsSync(join(repo, "a.txt")), "PREMISE: a.txt left the disk").toBe(false);
      writeFiles(repo, { "docs/adr.md": "# ADR\n\nSparse edit.\n" });
      garbleIndex(repo);
    });
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
    // 2026-12-18, plan 49-13 (D-24): the run now ends with its `salvage-left:` line.
    expect(lines).toEqual([
      expect.stringMatching(
        /^refused t1 main-checkout: git cannot read its index, and a sparse checkout leaves files off the disk that would read as deleted \(\S.*\)$/,
      ),
      "salvage-left: t1: git cannot read its index",
    ]);
    expect(salvageBranches(repo, env)).toEqual([]);
  });
});

/** The rules a Claude Code setup may use to ignore `.claude/worktrees` (49-REVIEW.md CR-01), and the control. */
const WORKTREE_IGNORE_RULES = [
  ".claude/worktrees/",
  ".claude/worktrees",
  "/.claude/worktrees/",
  ".claude/",
  ".claude",
  ".claude/*",
  "worktrees/",
  ".claude/worktrees/*",
] as const;

describe("salvage with `.claude/worktrees` ignored (CR-01; plan 49-09)", () => {
  const cases: { readonly rule: string; readonly where: "gitignore" | "info/exclude" }[] = [
    ...WORKTREE_IGNORE_RULES.map((rule) => ({ rule, where: "gitignore" as const })),
    { rule: ".claude/worktrees/", where: "info/exclude" },
  ];
  for (const { rule, where } of cases) {
    for (const withWorktree of [true, false]) {
      const label = `${rule} in ${where === "gitignore" ? "the committed .gitignore" : ".git/info/exclude"}`;
      it(`${label}, ${withWorktree ? "with a dirty worktree w1" : "with an empty .claude/worktrees folder"}: both checkouts are salvaged, exit 0`, () => {
        const { base, env } = scratch();
        const repo = makeSalvageRepo(join(base, "repo"), env);
        if (where === "gitignore") commitIgnoreRule(repo, env, rule);
        else writeFileSync(join(repo, ".git", "info", "exclude"), `${rule}\n`, { flag: "a" });
        let w1: string | null = null;
        if (withWorktree) w1 = addAgentWorktree(repo, "w1", env, { tracked: { "a.txt": "line one\nedited in w1\n" }, untracked: { "w1.md": "w\n" } });
        else mkdirSync(join(repo, ".claude", "worktrees"), { recursive: true });
        writeFiles(repo, { "docs/adr.md": "# ADR\n\nAmended in the main checkout.\n", "notes/main.md": "m\n" });
        const before = checkoutState(repo, join(repo, ".git"), env);
        const beforeW1 = w1 === null ? null : checkoutState(w1, worktreeGitDir(w1, env), env);

        const r = recover(repo, env, "salvage", "t1", "--by", "grugops-engineer-mid");
        expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
        expect(r.stderr).toBe("");
        const salvaged = r.stdout.split("\n").filter((l) => l.startsWith("salvaged "));
        expect(salvaged.map((l) => l.split(" ")[4]), r.stdout).toEqual(withWorktree ? ["main-checkout", ".claude/worktrees/w1"] : ["main-checkout"]);
        const mainPaths = commitPaths(repo, salvaged[0]?.split(" ")[3] as string, env);
        expect(mainPaths).toContain("notes/main.md");
        expect(mainPaths.filter((p) => p.startsWith(".claude/worktrees/")), "the main commit holds no worktree path").toEqual([]);
        if (withWorktree) {
          const w1Commit = salvaged[1]?.split(" ")[3] as string;
          expect(fixtureGit(repo, ["show", `${w1Commit}:w1.md`], env)).toBe("w");
          expect(fixtureGit(repo, ["show", `${w1Commit}:a.txt`], env)).toBe("line one\nedited in w1");
        }
        expect(checkoutState(repo, join(repo, ".git"), env)).toEqual(before);
        if (w1 !== null) expect(checkoutState(w1, worktreeGitDir(w1, env), env)).toEqual(beforeW1);
      });
    }
  }
});

/**
 * The skip of the two mode-0 cases, or null when this account is denied a mode-0 file and folder. Measured, not assumed:
 * root reads every file, and Windows maps chmod onto a read-only attribute, so no permission-denied precondition can be
 * made there (W50-T188, W50-T189: platform, no POSIX mode bits).
 */
const CHMOD_SKIP = hostCapabilityOrSkip("chmod 000 enforcement", "scripts/runnable-ref/recover.test.ts: a file and a folder at mode 000 (plan 49-09)");
if (CHMOD_SKIP !== null) console.log(`W50-T188, W50-T189: ${skipLine(CHMOD_SKIP, "the two mode-0 salvage cases of scripts/runnable-ref/recover.test.ts")}`);

/**
 * A salvage of the main checkout of a fresh fixture after `plant` changed it, with the checkout's state taken after the
 * plant and again after the run, which must be equal (D-15). The run's exit code and stdout are returned with the
 * salvage commit, when there is one.
 */
function salvageAfter(plant: (repo: string, env: NodeJS.ProcessEnv) => void): {
  readonly r: Ran;
  readonly repo: string;
  readonly env: NodeJS.ProcessEnv;
  readonly lines: readonly string[];
  readonly commit: string | null;
} {
  const { base, env } = scratch();
  const repo = makeSalvageRepo(join(base, "repo"), env);
  plant(repo, env);
  const before = checkoutState(repo, join(repo, ".git"), env);
  const r = recover(repo, env, "salvage", "t1");
  expect(checkoutState(repo, join(repo, ".git"), env), "the checkout is as it was").toEqual(before);
  expect(r.stdout, "a change is never reported as nothing to salvage").not.toContain("nothing to salvage");
  const line = r.stdout.split("\n").find((l) => l.startsWith("salvaged "));
  return { r, repo, env, lines: r.stdout.trimEnd().split("\n"), commit: line === undefined ? null : (line.split(" ")[3] as string) };
}

/** The `salvage-left:` line of a run of task t1 that left a staged-only version unsaved (D-24, plan 49-13). */
const STAGED_ONLY_LEFT = "salvage-left: t1: only the staging area holds this version";

/** The staged object id of `path` in the real index of `repo`. */
function stagedObject(repo: string, path: string, env: NodeJS.ProcessEnv): string {
  return fixtureGit(repo, ["ls-files", "-s", "--", path], env).split(" ")[1] as string;
}

describe("salvage keeps or names every uncommitted change (CR-03, D-16, D-24, D-27; plan 49-09)", () => {
  it("an ignored file staged with `git add -f` is not in the commit and is named, exit 1 (D-27)", () => {
    const { r, repo, env, lines, commit } = salvageAfter((repo, env) => {
      commitIgnoreRule(repo, env, "*.ign");
      writeFiles(repo, { "x.ign": "TOKEN=fixture\n", "notes/n.md": "n\n" });
      fixtureGit(repo, ["add", "-f", "--", "x.ign"], env);
    });
    expect(r.status, r.stdout).toBe(1);
    expect(lines).toContain("not salvaged main-checkout x.ign (git ignores it, so it is never copied)");
    expect(commitPaths(repo, commit as string, env)).toContain("notes/n.md");
    expect(commitPaths(repo, commit as string, env)).not.toContain("x.ign");
  });

  it("an ignored file staged with `git add -f` and nothing else prints only its line, exit 1", () => {
    const { r } = salvageAfter((repo, env) => {
      writeFiles(repo, { "x.env": "TOKEN=fixture\n" });
      fixtureGit(repo, ["add", "-f", "--", "x.env"], env);
    });
    expect(r.status, r.stdout).toBe(1);
    // 2026-12-18, plan 49-13 (D-24): the run now ends with its `salvage-left:` line.
    expect(r.stdout).toBe(
      "not salvaged main-checkout x.env (git ignores it, so it is never copied)\nsalvage-left: t1: git ignores it, so it is never copied\n",
    );
  });

  it("a file staged and then deleted from disk (AD) is named with its staged object, which reads back, exit 1 (D-24)", () => {
    let object = "";
    const { r, repo, env } = salvageAfter((repo, env) => {
      writeFiles(repo, { "s.txt": "staged only\n" });
      fixtureGit(repo, ["add", "--", "s.txt"], env);
      object = stagedObject(repo, "s.txt", env);
      rmSync(join(repo, "s.txt"));
    });
    expect(r.status, r.stdout).toBe(1);
    // 2026-12-18, plan 49-13 (D-24): the run now ends with its `salvage-left:` line.
    expect(r.stdout).toBe(
      `not salvaged main-checkout s.txt (only the staging area holds this version, object ${object.slice(0, 7)})\n${STAGED_ONLY_LEFT}\n`,
    );
    expect(fixtureGit(repo, ["cat-file", "-p", object.slice(0, 7)], env)).toBe("staged only");
  });

  it("a staged change reverted on disk (MM, disk equal to HEAD) is named with its staged object, exit 1", () => {
    let object = "";
    const { r, repo, env } = salvageAfter((repo, env) => {
      writeFiles(repo, { "a.txt": "staged edit\n" });
      fixtureGit(repo, ["add", "--", "a.txt"], env);
      object = stagedObject(repo, "a.txt", env);
      writeFiles(repo, { "a.txt": "line one\n" });
      expect(fixtureGit(repo, ["status", "--porcelain"], env), "PREMISE: MM").toBe("MM a.txt");
    });
    expect(r.status, r.stdout).toBe(1);
    // 2026-12-18, plan 49-13 (D-24): the run now ends with its `salvage-left:` line.
    expect(r.stdout).toBe(
      `not salvaged main-checkout a.txt (only the staging area holds this version, object ${object.slice(0, 7)})\n${STAGED_ONLY_LEFT}\n`,
    );
    expect(fixtureGit(repo, ["cat-file", "-p", object.slice(0, 7)], env)).toBe("staged edit");
  });

  it("a file staged and edited again is held as it is on disk", () => {
    const { r, repo, env, commit } = salvageAfter((repo, env) => {
      writeFiles(repo, { "a.txt": "staged\n" });
      fixtureGit(repo, ["add", "--", "a.txt"], env);
      writeFiles(repo, { "a.txt": "on disk\n" });
    });
    expect(r.status, r.stdout).toBe(0);
    expect(fixtureGit(repo, ["show", `${commit as string}:a.txt`], env)).toBe("on disk");
  });

  /** A submodule `sub` committed in `repo` as a gitlink, from a repository with one commit. */
  function addSubmodule(repo: string, env: NodeJS.ProcessEnv): string {
    const sub = join(repo, "sub");
    mkdirSync(sub);
    fixtureGit(sub, ["init", "-q", "-b", "main"], env);
    writeFiles(sub, { "s.txt": "s\n" });
    fixtureGit(sub, ["add", "-A"], env);
    fixtureGit(sub, ["commit", "-q", "-m", "sub base"], env);
    fixtureGit(repo, ["add", "--", "sub"], env);
    fixtureGit(repo, ["commit", "-q", "-m", "add sub"], env);
    return sub;
  }

  it("an edit inside a submodule is named, exit 1", () => {
    const { r } = salvageAfter((repo, env) => {
      const sub = addSubmodule(repo, env);
      writeFiles(sub, { "s.txt": "edited in the submodule\n" });
    });
    expect(r.status, r.stdout).toBe(1);
    // 2026-12-18, plan 49-13 (D-24): the run now ends with its `salvage-left:` line.
    expect(r.stdout).toBe("not salvaged main-checkout sub (a submodule; only its commit id is kept)\nsalvage-left: t1: a submodule; only its commit id is kept\n");
  });

  it("a moved submodule commit is in the tree, and the submodule is named, exit 1", () => {
    let moved = "";
    const { r, repo, env, lines, commit } = salvageAfter((repo, env) => {
      const sub = addSubmodule(repo, env);
      moved = commitFiles(sub, env, { "s.txt": "moved\n" });
    });
    expect(r.status, r.stdout).toBe(1);
    expect(lines).toContain("not salvaged main-checkout sub (a submodule; only its commit id is kept)");
    expect(fixtureGit(repo, ["ls-tree", commit as string, "sub"], env)).toBe(`160000 commit ${moved}\tsub`);
  });

  it("a nested repository with a commit stores no commit pointer and is named, exit 1", () => {
    const { r, repo, env, lines, commit } = salvageAfter((repo, env) => {
      const n = join(repo, "n");
      mkdirSync(n);
      fixtureGit(n, ["init", "-q"], env);
      commitFiles(n, env, { "inner.md": "i\n" });
      writeFiles(repo, { "outer.md": "o\n" });
    });
    expect(r.status, r.stdout).toBe(1);
    expect(lines).toContain("not salvaged main-checkout n/ (a git repository of its own; its files stay in it)");
    expect(commitPaths(repo, commit as string, env).filter((p) => p.startsWith("n"))).toEqual([]);
  });

  // W50-T188: platform, Windows has no POSIX mode bits (chmod sets only a read-only attribute); measured by CHMOD_SKIP.
  it.skipIf(CHMOD_SKIP !== null)("a file this user cannot read is named, and the other edits are still salvaged (skipped as root)", () => {
    const { r, repo, env, lines, commit } = salvageAfter((repo) => {
      writeFiles(repo, { "locked.txt": "secret\n", "notes/n.md": "n\n" });
      chmodSync(join(repo, "locked.txt"), 0o000);
    });
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
    expect(lines).toContain("not salvaged main-checkout locked.txt (this user cannot read it)");
    expect(commitPaths(repo, commit as string, env)).toContain("notes/n.md");
    expect(commitPaths(repo, commit as string, env)).not.toContain("locked.txt");
  });

  // W50-T189: platform, Windows has no POSIX mode bits (chmod sets only a read-only attribute); measured by CHMOD_SKIP.
  it.skipIf(CHMOD_SKIP !== null)("a folder git cannot open is named (skipped as root)", () => {
    let closed = "";
    try {
      const { r, lines } = salvageAfter((repo) => {
        writeFiles(repo, { "closed/inner.md": "i\n", "notes/n.md": "n\n" });
        closed = join(repo, "closed");
        chmodSync(closed, 0o000);
      });
      expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
      expect(lines).toContain("not salvaged main-checkout closed/ (git could not open the folder)");
    } finally {
      if (closed !== "") chmodSync(closed, 0o755);
    }
  });

  for (const flag of ["--assume-unchanged", "--skip-worktree"]) {
    it(`an edit in a file marked ${flag} is in the commit`, () => {
      const { r, repo, env, commit } = salvageAfter((repo, env) => {
        fixtureGit(repo, ["update-index", flag, "a.txt"], env);
        writeFiles(repo, { "a.txt": "line one\nhidden edit\n" });
        expect(fixtureGit(repo, ["status", "--porcelain"], env), "PREMISE: git status reports nothing").toBe("");
      });
      expect(r.status, r.stdout).toBe(0);
      expect(fixtureGit(repo, ["show", `${commit as string}:a.txt`], env)).toBe("line one\nhidden edit");
    });
  }

  it("a marked file that did not change is not mentioned, and the clean checkout prints `nothing to salvage`", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    fixtureGit(repo, ["update-index", "--assume-unchanged", "a.txt"], env);
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout).toBe("nothing to salvage t1 main-checkout\n");
  });

  it("a sparse checkout's missing files are not deletions, and a file outside the cone is read", () => {
    const { r, repo, env, commit } = salvageAfter((repo, env) => {
      fixtureGit(repo, ["sparse-checkout", "set", "--no-cone", "/docs/"], env);
      expect(existsSync(join(repo, "a.txt")), "PREMISE: a.txt left the disk").toBe(false);
      writeFiles(repo, { "docs/adr.md": "# ADR\n\nSparse edit.\n", "outside.md": "o\n" });
    });
    expect(r.status, r.stdout).toBe(0);
    const paths = commitPaths(repo, commit as string, env);
    expect(paths).toEqual(expect.arrayContaining(["a.txt", ".gitignore", "docs/adr.md", "outside.md"]));
    expect(fixtureGit(repo, ["show", `${commit as string}:a.txt`], env)).toBe("line one");
  });

  it("20 left-out paths print 20 lines and no count; 21 print 20 lines and `... and 1 more`", () => {
    for (const count of [20, 21]) {
      const { r } = salvageAfter((repo, env) => {
        const files: Record<string, string> = {};
        for (let i = 0; i < count; i++) files[`f${String(i).padStart(2, "0")}.env`] = "x\n";
        writeFiles(repo, files);
        fixtureGit(repo, ["add", "-f", "--", ...Object.keys(files)], env);
      });
      expect(r.status, r.stdout).toBe(1);
      const lines = r.stdout.trimEnd().split("\n");
      expect(lines.filter((l) => / \(git ignores it, so it is never copied\)$/.test(l)), String(count)).toHaveLength(20);
      // 2026-12-18, plan 49-13 (D-24): the run now ends with its `salvage-left:` line. It counts the 21st path's reason too.
      const left = "salvage-left: t1: git ignores it, so it is never copied";
      if (count === 20) expect(lines, "no count line").toEqual([...lines.slice(0, 20), left]);
      else expect(lines).toEqual([...lines.slice(0, 20), "not salvaged main-checkout ... and 1 more", left]);
    }
  });
});

describe("a salvage reads only the files that changed (WR-04; plan 49-09)", () => {
  it("a clean filter runs over no unchanged tracked file, and over each changed file at least once", () => {
    const { base, env } = scratch();
    const repo = join(base, "repo");
    const log = join(base, "filter.log");
    mkdirSync(repo);
    fixtureGit(repo, ["init", "-q", "-b", "main", "."], env);
    fixtureGit(repo, ["config", "filter.count.clean", `printf '%s\\n' %f >> '${log}'; cat`], env);
    const committed = { ...SALVAGE_COMMITTED, ".gitattributes": "* filter=count\n", "docs/other.md": "o\n" };
    writeFiles(repo, committed);
    // git re-reads a file as new as its index, so the committed files get an old modified time before they are added.
    const old = new Date("2001-01-01T00:00:00Z");
    for (const path of Object.keys(committed)) utimesSync(join(repo, ...path.split("/")), old, old);
    fixtureGit(repo, ["add", "-A"], env);
    fixtureGit(repo, ["commit", "-q", "-m", "fixture base"], env);
    writeFiles(repo, { "a.txt": "line one\nchanged\n", "new.md": "new\n" });
    writeFileSync(log, "");

    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    const named = readFileSync(log, "utf8").split("\n").filter((l) => l !== "");
    const unchanged = Object.keys(committed).filter((p) => p !== "a.txt");
    expect(named.filter((p) => unchanged.includes(p)), `the filter ran over unchanged files: ${named.join(", ")}`).toEqual([]);
    expect(named).toEqual(expect.arrayContaining(["a.txt", "new.md"]));
  });
});

describe("salvage refuses what it cannot do safely (D-12 exit 2)", () => {
  /** One `Error: ` line on stderr, nothing on stdout, exit 2. */
  function expectCouldNotRun(r: Ran): void {
    const all = `status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;
    expect(r.status, all).toBe(2);
    expect(r.stdout, all).toBe("");
    expect(r.stderr.startsWith("Error: "), all).toBe(true);
    expect(r.stderr.split("\n").filter((l) => l !== ""), all).toHaveLength(1);
  }

  it("an unsafe task name exits 2 with one Error line and makes no branch", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: EDITS });
    for (const task of ["../x", "a/b", ".."]) {
      expectCouldNotRun(recover(repo, env, "salvage", task));
    }
    expect(fixtureGit(repo, ["for-each-ref", "refs/heads/grugops/"], env)).toBe("");
  });

  it("a task id the queue allows but git refuses as a ref exits 2 before any snapshot", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: EDITS });
    const r = recover(repo, env, "salvage", "a..b");
    expectCouldNotRun(r);
    expect(r.stderr).toContain("makes no branch name git accepts");
    expect(fixtureGit(repo, ["for-each-ref", "refs/heads/grugops/"], env)).toBe("");
  });

  it("an unsafe adapter, an unknown verb, a missing task and a stray flag each exit 2", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: EDITS });
    expectCouldNotRun(recover(repo, env, "salvage", "t1", "--by", "a/b"));
    expectCouldNotRun(recover(repo, env, "sweep", "t1"));
    expectCouldNotRun(recover(repo, env, "salvage"));
    expectCouldNotRun(recover(repo, env, "salvage", "t1", "--force"));
    expectCouldNotRun(recover(repo, env, "salvage", "t1", "--by", "x", "--by", "y"));
    expect(fixtureGit(repo, ["for-each-ref", "refs/heads/grugops/"], env)).toBe("");
  });

  // 2026-12-18, plan 49-09 (49-REVIEW.md WR-01, CR-03): this case pinned exit 2 for a nested repository with no commit,
  // which stopped the whole salvage. The snapshot now passes the nested repository over and names it, so the other
  // edits are salvaged and the run exits 1.
  it("a nested repository with no commit is named on a `not salvaged` line, the other edits are salvaged, exit 1, and no temporary index is left", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: EDITS });
    mkdirSync(join(repo, "nested"));
    fixtureGit(join(repo, "nested"), ["init", "-q"], env);
    const temp = join(base, "temp");
    mkdirSync(temp);
    const r = recover(repo, { ...env, TMPDIR: temp, TEMP: temp, TMP: temp }, "salvage", "ABC-7");
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
    expect(r.stderr).toBe("");
    const s = salvagedLine(r.stdout);
    expect(fixtureGit(repo, ["show", `${s.commit}:notes/draft.md`], env)).toBe("A draft the agent wrote.");
    expect(commitPaths(repo, s.commit, env).some((p) => p.startsWith("nested"))).toBe(false);
    expect(r.stdout.split("\n")).toContain("not salvaged main-checkout nested/ (a git repository of its own; its files stay in it)");
    expect(readdirSync(temp)).toEqual([]);
  });

  it("a root outside any git work tree exits 2", () => {
    const { base, env } = scratch();
    const plain = join(base, "plain");
    mkdirSync(plain);
    expectCouldNotRun(recover(plain, env, "salvage", "t1"));
  });
});

/** The fingerprint on the last line of a `worktrees` listing. */
function listFingerprint(stdout: string): string {
  const last = stdout.trimEnd().split("\n").at(-1) as string;
  expect(last, `the listing ends on its list line\n${stdout}`).toMatch(/^list [0-9a-f]{12}$/);
  return last.slice("list ".length);
}

describe("the worktree offer: list, choose by number, remove (RECOV-03, D-20, D-22, D-23; plan 49-05 Task 1)", () => {
  it("lists one leftover worktree as number 1, and removing 1 removes it and its merged branch", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const w1 = addAgentWorktree(repo, "w1", env);

    const listed = recover(repo, env, "worktrees");
    expect(listed.status, `${listed.stdout}\n${listed.stderr}`).toBe(0);
    expect(listed.stderr).toBe("");
    const fp = listFingerprint(listed.stdout);
    expect(listed.stdout).toBe(`1 .claude/worktrees/w1 agent-w1 removable\nlist ${fp}\n`);
    expect(existsSync(w1), "a listing removes nothing").toBe(true);

    const removed = recover(repo, env, "worktrees", "remove", "1", "--list", fp);
    expect(removed.status, `${removed.stdout}\n${removed.stderr}`).toBe(0);
    expect(removed.stdout).toBe("removed .claude/worktrees/w1\ndeleted branch agent-w1\n");
    expect(existsSync(w1)).toBe(false);
    expect(fixtureGit(repo, ["for-each-ref", "--format=%(refname)", "refs/heads"], env)).toBe("refs/heads/main");
    const left = fixtureGit(repo, ["worktree", "list", "--porcelain"], env).split("\n").filter((l) => l.startsWith("worktree "));
    // git prints the main worktree in its own spelling (the long name, `/`, on windows-latest); compared by native real path.
    expect(left.map((l) => realpathSync.native(l.slice("worktree ".length)))).toEqual([realpathSync.native(repo)]);
  });
});

/** The branch names of the repository at `repo`, in name order. */
function branches(repo: string, env: NodeJS.ProcessEnv): string[] {
  return fixtureGit(repo, ["for-each-ref", "--format=%(refname:short)", "refs/heads"], env).split("\n");
}

describe("a refused worktree gets a reason, no number, and survives `all` (D-21, T-49-22, T-49-23; plan 49-05 Task 2)", () => {
  /**
   * One removable worktree `ok` beside the worktree `kept`, which `plant` has made refusable. `kept` is listed with
   * `reason`, only `ok` is numbered, `remove all` removes only `ok`, and every file, the HEAD and the branch of `kept`
   * still stand.
   */
  function expectRefused(reason: string | (() => string), plant: (repo: string, kept: string, env: NodeJS.ProcessEnv) => void): void {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const kept = addAgentWorktree(repo, "kept", env);
    const ok = addAgentWorktree(repo, "ok", env);
    plant(repo, kept, env);
    const before = checkoutState(kept, worktreeGitDir(kept, env), env);

    const listed = recover(repo, env, "worktrees");
    expect(listed.status, listed.stderr).toBe(0);
    const fp = listFingerprint(listed.stdout);
    const why = typeof reason === "function" ? reason() : reason;
    expect(listed.stdout).toBe(`1 .claude/worktrees/ok agent-ok removable\nrefused .claude/worktrees/kept: ${why}\nlist ${fp}\n`);

    const removed = recover(repo, env, "worktrees", "remove", "all", "--list", fp);
    expect(removed.status, removed.stderr).toBe(0);
    expect(removed.stdout).toBe("removed .claude/worktrees/ok\ndeleted branch agent-ok\n");
    expect(existsSync(ok)).toBe(false);
    expect(checkoutState(kept, worktreeGitDir(kept, env), env)).toEqual(before);
    expect(branches(repo, env)).toContain("agent-kept");
  }

  it("a lock, with no reason given", () => {
    expectRefused("locked", (repo, kept, env) => lockWorktree(repo, kept, env));
  });

  it("a lock, with the reason git holds", () => {
    expectRefused("locked (agent x)", (repo, kept, env) => lockWorktree(repo, kept, env, "agent x"));
  });

  it("an ignored file, which `git worktree remove` would delete without a word (M11)", () => {
    expectRefused("ignored files (secret.env)", (_repo, kept) => writeFiles(kept, { "secret.env": "TOKEN=fixture-not-a-secret\n" }));
  });

  it("an edit to a tracked file", () => {
    expectRefused("uncommitted changes", (_repo, kept) => writeFiles(kept, { "a.txt": "line one\nedited\n" }));
  });

  it("an untracked file", () => {
    expectRefused("uncommitted changes", (_repo, kept) => writeFiles(kept, { "draft.md": "d\n" }));
  });

  it("an untracked file that the repository's config hides from `git status`", () => {
    expectRefused("uncommitted changes", (repo, kept, env) => {
      fixtureGit(repo, ["config", "status.showUntrackedFiles", "no"], env);
      writeFiles(kept, { "draft.md": "d\n" });
    });
  });

  for (const flag of ["--assume-unchanged", "--skip-worktree"]) {
    it(`an edit in a file marked ${flag}, which \`git status\` never reports`, () => {
      expectRefused("files git does not check for changes (a.txt)", (_repo, kept, env) => {
        fixtureGit(kept, ["update-index", flag, "a.txt"], env);
        writeFiles(kept, { "a.txt": "line one\nedited\n" });
        expect(fixtureGit(kept, ["status", "--porcelain"], env), "PREMISE: git status reports nothing").toBe("");
      });
    });
  }

  it("a sparse checkout's missing files are no reason to refuse", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const w1 = addAgentWorktree(repo, "w1", env);
    fixtureGit(w1, ["update-index", "--skip-worktree", "a.txt"], env);
    rmSync(join(w1, "a.txt"));
    expect(recover(repo, env, "worktrees").stdout.split("\n")[0]).toBe("1 .claude/worktrees/w1 agent-w1 removable");
  });

  it("a commit that no other ref contains", () => {
    expectRefused("commits no other branch contains", (_repo, kept, env) => void commitFiles(kept, env, { "work.md": "w\n" }));
  });

  it("a detached commit that no ref contains", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const kept = addAgentWorktree(repo, "kept", env);
    fixtureGit(kept, ["checkout", "-q", "--detach"], env);
    const clean = recover(repo, env, "worktrees").stdout;
    expect(clean.split("\n")[0], "PREMISE: detached at a commit `main` holds").toBe("1 .claude/worktrees/kept detached removable");
    commitFiles(kept, env, { "work.md": "w\n" });
    const r = recover(repo, env, "worktrees");
    expect(r.stdout.split("\n")[0]).toBe("refused .claude/worktrees/kept: commits no other branch contains");
  });

  /** A commit made in `kept` on a detached HEAD, after which `kept` switches back to its branch: only the reflog names it. */
  function reflogOnlyCommit(kept: string, env: NodeJS.ProcessEnv): string {
    fixtureGit(kept, ["checkout", "-q", "--detach"], env);
    const commit = commitFiles(kept, env, { "detached.md": "d\n" });
    fixtureGit(kept, ["checkout", "-q", "agent-kept"], env);
    return commit;
  }

  // 2026-12-18, plan 49-10 (49-REVIEW.md WR-05): the reviewer's case, a commit on a detached HEAD and a switch back.
  it("a commit only the worktree's reflog holds", () => {
    let commit = "";
    expectRefused(
      () => `commits only its reflog holds (${commit.slice(0, 7)})`,
      (_repo, kept, env) => void (commit = reflogOnlyCommit(kept, env)),
    );
  });

  it("an amended commit, whose old version only the reflog holds", () => {
    let old = "";
    expectRefused(
      () => `commits only its reflog holds (${old.slice(0, 7)})`,
      (repo, kept, env) => {
        old = commitFiles(kept, env, { "work.md": "w\n" });
        fixtureGit(kept, ["commit", "-q", "--amend", "-m", "amended"], env);
        fixtureGit(repo, ["branch", "keeper", "agent-kept"], env);
      },
    );
  });

  for (const holder of ["a local branch", "a remote-tracking ref"] as const) {
    it(`a commit the reflog names is no reason to refuse once ${holder} contains it`, () => {
      const { base, env } = scratch();
      const repo = makeSalvageRepo(join(base, "repo"), env);
      const kept = addAgentWorktree(repo, "kept", env);
      const commit = reflogOnlyCommit(kept, env);
      expect(recover(repo, env, "worktrees").stdout.split("\n")[0], "PREMISE: refused while only the reflog holds it").toMatch(/^refused /);
      if (holder === "a local branch") fixtureGit(repo, ["branch", "keeper", commit], env);
      else fixtureGit(repo, ["update-ref", "refs/remotes/origin/keeper", commit], env);
      expect(recover(repo, env, "worktrees").stdout.split("\n")[0]).toBe("1 .claude/worktrees/kept agent-kept removable");
    });
  }

  it("a reflog entry whose object git has already deleted is no reason to refuse", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const kept = addAgentWorktree(repo, "kept", env);
    const commit = reflogOnlyCommit(kept, env);
    const file = fixtureGit(repo, ["rev-parse", "--path-format=absolute", "--git-path", `objects/${commit.slice(0, 2)}/${commit.slice(2)}`], env);
    rmSync(file, { force: true });
    expect(recover(repo, env, "worktrees").stdout.split("\n")[0]).toBe("1 .claude/worktrees/kept agent-kept removable");
  });

  it("a worktree whose reflog git cannot read is refused with git's own words", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const kept = addAgentWorktree(repo, "kept", env);
    addAgentWorktree(repo, "ok", env);
    // A corrupt object only the reflog names: `git log -g` exits 128, and no branch walk reaches it.
    const commit = reflogOnlyCommit(kept, env);
    const file = fixtureGit(repo, ["rev-parse", "--path-format=absolute", "--git-path", `objects/${commit.slice(0, 2)}/${commit.slice(2)}`], env);
    rmSync(file, { force: true });
    writeFileSync(file, "not a git object");
    const r = recover(repo, env, "worktrees");
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    const lines = r.stdout.split("\n");
    expect(lines[0]).toBe("1 .claude/worktrees/ok agent-ok removable");
    expect(lines[1]).toMatch(/^refused \.claude\/worktrees\/kept: git (log|rev-list) failed: \S/);
  });

  it("a worktree git cannot read is refused by name, and the others are still listed", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const kept = addAgentWorktree(repo, "kept", env);
    addAgentWorktree(repo, "ok", env);
    writeFileSync(join(worktreeGitDir(kept, env), "index"), "not an index\n");
    const r = recover(repo, env, "worktrees");
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    const lines = r.stdout.split("\n");
    expect(lines[0]).toBe("1 .claude/worktrees/ok agent-ok removable");
    expect(lines[1]).toMatch(/^refused \.claude\/worktrees\/kept: git status failed: \S/);
  });

  it("a directory that stands but has lost its .git file is refused, never called missing", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const kept = addAgentWorktree(repo, "kept", env);
    rmSync(join(kept, ".git"));
    const r = recover(repo, env, "worktrees");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout.split("\n")[0]).toMatch(/^refused \.claude\/worktrees\/kept: git calls it prunable \(.+\), but its directory is there$/);
    expect(existsSync(join(kept, "a.txt"))).toBe(true);
  });

  it("a commit only another local branch or a remote-tracking ref contains counts as contained, and git keeps an unmerged branch", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const w1 = addAgentWorktree(repo, "w1", env);
    const w2 = addAgentWorktree(repo, "w2", env);
    fixtureGit(repo, ["branch", "keeper", commitFiles(w1, env, { "one.md": "1\n" })], env);
    fixtureGit(repo, ["update-ref", "refs/remotes/origin/agent-w2", commitFiles(w2, env, { "two.md": "2\n" })], env);
    const fp = listFingerprint(recover(repo, env, "worktrees").stdout);
    const r = recover(repo, env, "worktrees", "remove", "all", "--list", fp);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    const lines = r.stdout.trimEnd().split("\n");
    expect(lines[0]).toBe("removed .claude/worktrees/w1");
    expect(lines[1]).toMatch(/^kept branch agent-w1: \S/);
    expect(lines[2]).toBe("removed .claude/worktrees/w2");
    expect(lines[3]).toMatch(/^kept branch agent-w2: \S/);
    expect(branches(repo, env)).toEqual(["agent-w1", "agent-w2", "keeper", "main"]);
  });
});

describe("what the offer leaves out (D-20, T-49-24; plan 49-05 Task 2)", () => {
  const EMPTY = "no agent worktrees under .claude/worktrees\nlist e3b0c44298fc\n";

  it("no .claude/worktrees folder, and an empty one, print the empty list; `all` then removes nothing", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const r = recover(repo, env, "worktrees");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toBe(EMPTY);
    mkdirSync(join(repo, ".claude", "worktrees"), { recursive: true });
    expect(recover(repo, env, "worktrees").stdout).toBe(EMPTY);
    const all = recover(repo, env, "worktrees", "remove", "all", "--list", "e3b0c44298fc");
    expect(all.status, all.stderr).toBe(0);
    expect(all.stdout).toBe("removed nothing\n");
  });

  it("a worktree outside .claude/worktrees/ is never printed, and `all` leaves it", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const sibling = addOutsideWorktree(repo, join(base, "human-wt"), "human-work", env);
    const inRepo = addOutsideWorktree(repo, join(repo, ".claude", "worktrees-mine"), "human-two", env);
    expect(recover(repo, env, "worktrees").stdout).toBe(EMPTY);
    addAgentWorktree(repo, "w1", env);
    const listed = recover(repo, env, "worktrees").stdout;
    expect(listed).not.toContain("human");
    expect(listed).not.toContain("worktrees-mine");
    const r = recover(repo, env, "worktrees", "remove", "all", "--list", listFingerprint(listed));
    expect(r.stdout).toBe("removed .claude/worktrees/w1\ndeleted branch agent-w1\n");
    expect([existsSync(sibling), existsSync(inRepo)]).toEqual([true, true]);
    expect(branches(repo, env)).toEqual(["human-two", "human-work", "main"]);
  });

  it("a worktree whose directory was deleted by hand prints a `gone` line, gets no number, and is never pruned", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    deleteWorktreeDirectory(addAgentWorktree(repo, "a-gone", env));
    addAgentWorktree(repo, "ok", env);
    const listed = recover(repo, env, "worktrees");
    expect(listed.status, listed.stderr).toBe(0);
    const fp = listFingerprint(listed.stdout);
    expect(listed.stdout).toBe(
      "1 .claude/worktrees/ok agent-ok removable\n" +
        `gone .claude/worktrees/a-gone (its directory is missing; pruning it is the human's call)\nlist ${fp}\n`,
    );
    expect(recover(repo, env, "worktrees", "remove", "all", "--list", fp).status).toBe(0);
    expect(fixtureGit(repo, ["worktree", "list", "--porcelain"], env)).toContain("a-gone");
    expect(branches(repo, env)).toEqual(["agent-a-gone", "main"]);
  });

  for (const linked of [".claude/worktrees", ".claude"]) {
    it(`a symbolic link at ${linked} is refused by name with no list line, and nothing is removed`, () => {
      const { base, env } = scratch();
      const repo = makeSalvageRepo(join(base, "repo"), env);
      const store = join(base, "store");
      mkdirSync(join(store, "worktrees"), { recursive: true });
      if (linked === ".claude") symlinkSync(store, join(repo, ".claude"));
      else {
        mkdirSync(join(repo, ".claude"));
        symlinkSync(join(store, "worktrees"), join(repo, ".claude", "worktrees"));
      }
      const target = addOutsideWorktree(repo, join(store, "worktrees", "w1"), "agent-w1", env);
      const line = "refused .claude/worktrees is a symbolic link; worktrees there are not listed\n";
      for (const args of [["worktrees"], ["worktrees", "remove", "all", "--list", "e3b0c44298fc"]]) {
        const r = recover(repo, env, ...args);
        expect(r.status, r.stderr).toBe(1);
        expect(r.stdout).toBe(line);
      }
      expect(existsSync(target)).toBe(true);
    });
  }
});

describe("the answer and the list it answers (D-22, T-49-25, T-49-26; plan 49-05 Task 2)", () => {
  /** A repository with the clean worktrees w1 and w2, added in the reverse order, and the fingerprint of its list. */
  function twoWorktrees(): { repo: string; env: NodeJS.ProcessEnv; fp: string; paths: string[] } {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const w2 = addAgentWorktree(repo, "w2", env);
    const w1 = addAgentWorktree(repo, "w1", env);
    const listed = recover(repo, env, "worktrees").stdout;
    const fp = listFingerprint(listed);
    expect(listed, "numbered in path order").toBe(
      `1 .claude/worktrees/w1 agent-w1 removable\n2 .claude/worktrees/w2 agent-w2 removable\nlist ${fp}\n`,
    );
    expect(recover(repo, env, "worktrees").stdout, "the same tree gives the same list").toBe(listed);
    return { repo, env, fp, paths: [w1, w2] };
  }

  for (const answer of [["2,1,2"], ["2", "1"], ["1, 2"], ["all"]]) {
    it(`\`remove ${answer.join(" ")}\` removes each chosen worktree once`, () => {
      const { repo, env, fp, paths } = twoWorktrees();
      const r = recover(repo, env, "worktrees", "remove", ...answer, "--list", fp);
      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toBe(
        "removed .claude/worktrees/w1\ndeleted branch agent-w1\nremoved .claude/worktrees/w2\ndeleted branch agent-w2\n",
      );
      expect(paths.map((p) => existsSync(p))).toEqual([false, false]);
    });
  }

  it("`0`, `3` of 2, `1-2` and `yes` exit 1 with a reason and remove nothing; `none` prints `removed nothing`", () => {
    const { repo, env, fp, paths } = twoWorktrees();
    for (const answer of ["0", "3", "1-2", "yes", "1,3"]) {
      const r = recover(repo, env, "worktrees", "remove", answer, "--list", fp);
      expect(r.status, answer).toBe(1);
      expect(r.stdout, answer).toMatch(/^refused the answer: ".+" is not an answer to this list; choose all, none, or numbers from 1 to 2\n$/);
    }
    const none = recover(repo, env, "worktrees", "remove", "none", "--list", fp);
    expect(none.status, none.stderr).toBe(0);
    expect(none.stdout).toBe("removed nothing\n");
    expect(paths.map((p) => existsSync(p))).toEqual([true, true]);
    expect(branches(repo, env)).toEqual(["agent-w1", "agent-w2", "main"]);
  });

  it("after `remove 1` the rest is renumbered under a new fingerprint, and the old one is refused whole", () => {
    const { repo, env, fp, paths } = twoWorktrees();
    expect(recover(repo, env, "worktrees", "remove", "1", "--list", fp).status).toBe(0);
    const next = recover(repo, env, "worktrees").stdout;
    const nextFp = listFingerprint(next);
    expect(nextFp).not.toBe(fp);
    expect(next).toBe(`1 .claude/worktrees/w2 agent-w2 removable\nlist ${nextFp}\n`);
    const stale = recover(repo, env, "worktrees", "remove", "1", "--list", fp);
    expect(stale.status).toBe(1);
    expect(stale.stdout).toBe("refused the list changed since it was shown; run recover.js worktrees again\n");
    expect(paths.map((p) => existsSync(p))).toEqual([false, true]);
  });

  it("a worktree that another session added, or wrote an ignored file into, since the listing refuses the whole answer", () => {
    const { repo, env, fp, paths } = twoWorktrees();
    const changed = "refused the list changed since it was shown; run recover.js worktrees again\n";
    writeFiles(paths[1] as string, { "secret.env": "x\n" });
    expect(recover(repo, env, "worktrees", "remove", "all", "--list", fp).stdout).toBe(changed);
    rmSync(join(paths[1] as string, "secret.env"));
    addAgentWorktree(repo, "w0", env);
    expect(recover(repo, env, "worktrees", "remove", "1", "--list", fp).stdout).toBe(changed);
    expect(paths.map((p) => existsSync(p))).toEqual([true, true]);
  });

  it("a removal with no answer, no fingerprint or a force flag is exit 2 and removes nothing", () => {
    const { repo, env, fp, paths } = twoWorktrees();
    const bad = [
      ["worktrees", "remove"],
      ["worktrees", "remove", "all"],
      ["worktrees", "remove", "--list", fp],
      ["worktrees", "remove", "all", "--list", fp, "--force", "1"],
      ["worktrees", "prune"],
    ];
    for (const args of bad) {
      const r = recover(repo, env, ...args);
      expect(r.status, args.join(" ")).toBe(2);
      expect(r.stdout).toBe("");
      expect(r.stderr).toMatch(/^Error: Usage: node recover\.js /);
    }
    expect(paths.map((p) => existsSync(p))).toEqual([true, true]);
  });
});

// ── the salvage-left lines (plan 49-13, D-24, T-49-43, T-49-66) ─────────────────────────────────────

/** The `salvage-left:` lines of a run. */
function salvageLeft(stdout: string): string[] {
  return stdout.split("\n").filter((l) => l.startsWith("salvage-left: "));
}

/** The committed note.js, copied beside the host recover.js copy so both run as a host runs them. */
function hostNote(): string {
  const js = join(hostProgram(), "..", "note.js");
  if (!existsSync(js)) copyFileSync(join(import.meta.dirname, "note.js"), js);
  return js;
}

/** The host note.js run in `cwd`, under `env` without the names that would point its governance root elsewhere. */
function note(cwd: string, env: NodeJS.ProcessEnv, ...args: string[]): Ran {
  const clean = Object.fromEntries(
    Object.entries(env).filter(([name]) => !["CLAUDE_PROJECT_DIR", "GRUGOPS_PROJECT_DIR", "GRUGOPS_HOST_DELIVERED_ROOT"].includes(name)),
  );
  const r = spawnSync(process.execPath, [hostNote(), ...args], { encoding: "utf8", cwd, env: clean, timeout: 60_000 });
  expect(r.error, "the program did not finish in bounded time").toBeUndefined();
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** Stage `path` with `text` in the checkout at `dir` and delete it from disk, so only the staging area holds it. */
function stageThenDelete(dir: string, path: string, text: string, env: NodeJS.ProcessEnv): void {
  writeFiles(dir, { [path]: text });
  fixtureGit(dir, ["add", "--", path], env);
  rmSync(join(dir, path));
}

describe("salvage-left lines (D-24; plan 49-13)", () => {
  it("(a) three runs over the same unsaved version each end with the same one line, with no path, object id or WHERE", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    stageThenDelete(repo, "s.txt", "staged only\n", env);
    const object = stagedObject(repo, "s.txt", env).slice(0, 7);
    const seen: string[] = [];
    for (const n of [1, 2, 3]) {
      writeFiles(repo, { "a.txt": `line one\nedit ${n}\n` });
      const r = recover(repo, env, "salvage", "t1");
      expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
      const lines = r.stdout.trimEnd().split("\n");
      expect(salvageLeft(r.stdout)).toEqual([STAGED_ONLY_LEFT]);
      expect(lines.at(-1), "the line comes after all other lines of the run").toBe(STAGED_ONLY_LEFT);
      expect(lines).toContain(`not salvaged main-checkout s.txt (only the staging area holds this version, object ${object})`);
      for (const word of ["s.txt", object, "main-checkout", "object"]) expect(lines.at(-1)).not.toContain(word);
      seen.push(lines.at(-1) as string);
    }
    expect(new Set(seen).size, "the same bytes each time").toBe(1);
    expect(salvageBranches(repo, env), "each run saved its new edit").toHaveLength(3);
  });

  it("(b) three `observation` notes that open with the line read back through the committed note.js", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    mkdirSync(join(repo, ".grugops"), { recursive: true });
    stageThenDelete(repo, "s.txt", "staged only\n", env);
    for (const n of [1, 2, 3]) {
      writeFiles(repo, { "a.txt": `line one\nedit ${n}\n` });
      const r = recover(repo, env, "salvage", "t1");
      expect(r.status, r.stdout).toBe(1);
      const left = salvageLeft(r.stdout);
      expect(left).toEqual([STAGED_ONLY_LEFT]);
      const copied = r.stdout.split("\n").filter((l) => l.startsWith("not salvaged "));
      const body = [left[0] as string, ...copied].join("\n");
      const added = note(repo, env, "add", "t1", "--kind", "observation", "--by", "orchestrator", "--confidence", "high", "--body", body);
      expect(added.status, `${added.stdout}\n${added.stderr}`).toBe(0);
    }
    const read = note(repo, env, "read", "t1");
    expect(read.status, `${read.stdout}\n${read.stderr}`).toBe(0);
    expect(read.stdout).toMatch(/^read t1: 3 current, 0 superseded, 0 skipped\n/);
    const out = read.stdout.split("\n");
    const openings = out.flatMap((l, i) => (l === "  body:" ? [(out[i + 1] ?? "").trim()] : []));
    expect(openings, read.stdout).toEqual([STAGED_ONLY_LEFT, STAGED_ONLY_LEFT, STAGED_ONLY_LEFT]);
  });

  it("(c) a run that leaves nothing out prints no line and keeps exit 0", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: { tracked: { "a.txt": "line one\nedited\n" } } });
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, r.stdout).toBe(0);
    expect(salvageLeft(r.stdout)).toEqual([]);
    expect(r.stdout).not.toContain("salvage-left");
  });

  it("(d) two reasons in two checkouts print two lines, sorted, and a reason that occurs twice prints once", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    stageThenDelete(repo, "s.txt", "staged only\n", env);
    const w1 = addAgentWorktree(repo, "w1", env);
    stageThenDelete(w1, "s2.txt", "staged in w1\n", env);
    writeFiles(w1, { "x.env": "TOKEN=fixture\n" });
    fixtureGit(w1, ["add", "-f", "--", "x.env"], env);
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, r.stdout).toBe(1);
    expect(salvageLeft(r.stdout)).toEqual(["salvage-left: t1: git ignores it, so it is never copied", STAGED_ONLY_LEFT]);
    expect(r.stdout.trimEnd().split("\n").slice(-2)).toEqual(salvageLeft(r.stdout));
  });

  it("(e) an `ignored` line gives no line", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: EDITS });
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout).toContain("ignored main-checkout secret.env");
    expect(salvageLeft(r.stdout)).toEqual([]);
  });

  it("a refusal gives its fixed reason without git's own words", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    garbleIndex(repo);
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout.trimEnd().split("\n")).toEqual([expect.stringMatching(INDEX_REFUSED), "salvage-left: t1: git cannot read its index"]);
  });
});

// ── the fresh worktree of Workflow 17 session start (plan 49-13, D-29, D-30, T-49-65, T-49-74) ─────────────
// 2026-12-18, plan 49-18 (D-31, WR-01): the `git worktree add` command moved from step 4 to step 6's sub-bullets, so
// the worktree is made after the adoption and after the step-5 offer. The reader below now reads step 6's block.

/** The code spans of Workflow 17 `## Session start` step 6, its line and its sub-bullets, that open `git worktree add`. */
function stepSixWorktreeSpans(): string[] {
  const text = readFileSync(join(import.meta.dirname, "..", "..", "agent-factory", "workflows", "17-task-claim.md"), "utf8");
  const lines = text.split("\n");
  const start = lines.findIndex((l) => l.startsWith("## Session start"));
  expect(start, "Workflow 17 has a session start section").toBeGreaterThanOrEqual(0);
  const six = lines.findIndex((l, i) => i > start && l.startsWith("6. "));
  const seven = lines.findIndex((l, i) => i > six && l.startsWith("7. "));
  expect(six, "session start has a step 6").toBeGreaterThan(start);
  expect(seven, "session start has a step 7 after step 6").toBeGreaterThan(six);
  const step = lines.slice(six, seven).join("\n");
  return [...step.matchAll(/`(git worktree add[^`]*)`/g)].map((m) => m[1] as string);
}

/** The bytes of each of `paths` in `dir`, or `(absent)`. */
function plantedBytes(dir: string, paths: readonly string[]): Record<string, string> {
  return Object.fromEntries(paths.map((p) => [p, existsSync(join(dir, p)) ? readFileSync(join(dir, p)).toString("base64") : "(absent)"]));
}

describe("the fresh worktree of Workflow 17 step 6 (D-29, D-30; plan 49-13, moved by plan 49-18, D-31, WR-01)", () => {
  it("gives the new agent a new working tree on a new branch at HEAD, leaves the old checkout as it was, and is refused the second time", () => {
    const spans = stepSixWorktreeSpans();
    expect(spans, "session start step 6 holds exactly one `git worktree add` command").toHaveLength(1);
    // Plan 49-22 (G-49-5, CR-01, D-34): this fixture has no ticket, so step 6 starts its worktree from `HEAD`.
    const command = (spans[0] as string).replaceAll("<new-branch>", "grugops/retry/t1-1").replaceAll("<name>", "t1-retry-1").replaceAll("<start>", "HEAD");
    expect(command, "no placeholder is left").not.toContain("<");
    const [program, ...args] = command.split(" ");
    expect(program).toBe("git");

    // The fixture of the salvage-left case (a): a salvage left a staged-only version unsaved, and refused nothing.
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    stageThenDelete(repo, "s.txt", "staged only\n", env);
    writeFiles(repo, { "a.txt": "line one\nedit 1\n" });
    const salvaged = recover(repo, env, "salvage", "t1");
    expect(salvaged.status, salvaged.stdout).toBe(1);
    expect(salvaged.stdout).toContain("not salvaged main-checkout s.txt ");
    expect(salvageLeft(salvaged.stdout)).toEqual([STAGED_ONLY_LEFT]);
    expect(salvaged.stdout, "no line refused the main checkout").not.toMatch(/^refused /m);

    const planted = ["a.txt", "docs/adr.md", ".gitignore", "s.txt"];
    const { tree: _tree, ...before } = checkoutState(repo, join(repo, ".git"), env);
    const bytesBefore = plantedBytes(repo, planted);
    const worktreesBefore = fixtureGit(repo, ["worktree", "list", "--porcelain"], env).split("\n").filter((l) => l.startsWith("worktree "));

    const made = spawnSync("git", args, { cwd: repo, env, encoding: "utf8", shell: false });
    expect(made.status, `${made.stdout}\n${made.stderr}`).toBe(0);
    const folder = join(repo, ".claude", "worktrees", "t1-retry-1");
    expect(existsSync(folder), "the folder lies under .claude/worktrees/").toBe(true);
    const top = fixtureGit(folder, ["rev-parse", "--show-toplevel"], env);
    // git prints the long name; the JS realpathSync keeps an 8.3 short one on windows-latest, so both sides are native (C4).
    expect(realpathSync.native(top)).toBe(realpathSync.native(folder));
    expect(realpathSync.native(top), "the new agent's working tree is not the old checkout").not.toBe(realpathSync.native(repo));
    expect(fixtureGit(folder, ["symbolic-ref", "HEAD"], env)).toBe("refs/heads/grugops/retry/t1-1");
    expect(fixtureGit(folder, ["rev-parse", "HEAD"], env)).toBe(before.head);

    const { tree: _after, ...after } = checkoutState(repo, join(repo, ".git"), env);
    expect(after, "the old checkout's index, HEAD and branch are as they were").toEqual(before);
    expect(plantedBytes(repo, planted), "the planted files are as they were").toEqual(bytesBefore);

    const listed = recover(repo, env, "worktrees");
    expect(listed.status, listed.stdout).toBe(0);
    expect(listed.stdout, "a later session offers it on a numbered line (D-20, D-22)").toMatch(
      /^\d+ \.claude\/worktrees\/t1-retry-1 grugops\/retry\/t1-1 removable$/m,
    );

    const again = spawnSync("git", args, { cwd: repo, env, encoding: "utf8", shell: false });
    expect(again.status, "git refuses a branch and a folder that exist (D-30)").not.toBe(0);
    const { tree: _again, ...afterAgain } = checkoutState(repo, join(repo, ".git"), env);
    expect(afterAgain).toEqual(before);
    expect(plantedBytes(repo, planted)).toEqual(bytesBefore);
    const worktreesAfter = fixtureGit(repo, ["worktree", "list", "--porcelain"], env).split("\n").filter((l) => l.startsWith("worktree "));
    expect(worktreesAfter, "only one worktree was added").toHaveLength(worktreesBefore.length + 1);
  });
});

// ── the D-31 trigger of Workflow 17 step 4, run against real salvage output (plan 49-18, G-49-1, D-31, WR-01) ──────
// In the UAT run a complete salvage of the main checkout printed `salvaged ... main-checkout` and no `salvage-left:`
// line, so the D-29 rule made no worktree and the new agent built on the dead agent's edits. The rule now lives in the
// step-4 bullet that opens "The new agent needs a fresh worktree when a"; its code spans are the trigger set, so a
// reworded or narrowed bullet makes a case below fail. The cases run the committed recover.js in host emulation.

const TRIGGER_OPENING = "The new agent needs a fresh worktree when a";

/** The backtick code spans of Workflow 17 session start step 4's trigger bullet; fails with a PREMISE when it is absent. */
function triggerSpans(): Set<string> {
  const text = readFileSync(join(import.meta.dirname, "..", "..", "agent-factory", "workflows", "17-task-claim.md"), "utf8");
  const lines = text.split("\n");
  const start = lines.findIndex((l) => l.startsWith("## Session start"));
  const four = lines.findIndex((l, i) => i > start && l.startsWith("4. "));
  const five = lines.findIndex((l, i) => i > four && l.startsWith("5. "));
  expect(start >= 0 && four > start && five > four, "PREMISE: Workflow 17 session start has a step 4 and a step 5").toBe(true);
  const bullet = lines.slice(four + 1, five).find((l) => l.startsWith(`   - ${TRIGGER_OPENING}`));
  expect(bullet, `PREMISE: session start step 4 holds a sub-bullet opening "${TRIGGER_OPENING}"`).toBeDefined();
  return new Set([...(bullet as string).matchAll(/`([^`]+)`/g)].map((m) => m[1] as string));
}

/**
 * True when the written trigger fires on a salvage run's stdout: a `salvaged ` or `already salvaged ` line whose last
 * field is `main-checkout`, each kind only when the set names it and `main-checkout`, or a `salvage-left: ` line when
 * the set names `salvage-left:`. A `not salvaged ...` line never matches the `salvaged ` prefix.
 */
function triggerFires(stdout: string, spans: ReadonlySet<string>): boolean {
  return stdout.split("\n").some((line) => {
    if (line.startsWith("salvage-left: ")) return spans.has("salvage-left:");
    const kind = line.startsWith("salvaged ") ? "salvaged" : line.startsWith("already salvaged ") ? "already salvaged" : null;
    if (kind === null || !spans.has(kind)) return false;
    return line.split(" ").at(-1) === "main-checkout" && spans.has("main-checkout");
  });
}

describe("Workflow 17 never starts a new agent on a salvaged checkout (G-49-1, D-31, WR-01; plan 49-18)", () => {
  const COMPLETE = { tracked: { "a.txt": "line one\nedit by the dead agent\n" }, untracked: { "new.txt": "a file the dead agent left\n" } };

  it("fires on a complete salvage of the main checkout, which leaves the checkout as it was", () => {
    const spans = triggerSpans();
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: COMPLETE });
    const statusBefore = fixtureGit(repo, ["status", "--porcelain"], env);
    const r = recover(repo, env, "salvage", "t1", "--by", "grugops-qe-e2e");
    expect(r.status, r.stderr).toBe(0);
    expect(salvagedLine(r.stdout).where).toBe("main-checkout");
    expect(salvageLeft(r.stdout), r.stdout).toEqual([]);
    expect(fixtureGit(repo, ["status", "--porcelain"], env), "PREMISE: salvage copies and leaves the edits in place (D-15)").toBe(statusBefore);
    expect(triggerFires(r.stdout, spans), r.stdout).toBe(true);
  });

  it("fires on a repeated salvage of the same checkout, which prints `already salvaged`", () => {
    const spans = triggerSpans();
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: COMPLETE });
    expect(recover(repo, env, "salvage", "t1").status).toBe(0);
    const again = recover(repo, env, "salvage", "t1");
    expect(again.status, again.stderr).toBe(0);
    const line = again.stdout.split("\n").find((l) => l.startsWith("already salvaged t1 "));
    expect(line, again.stdout).toBeDefined();
    expect((line as string).split(" ").at(-1)).toBe("main-checkout");
    expect(again.stdout.split("\n").some((l) => l.startsWith("salvaged ")), again.stdout).toBe(false);
    expect(triggerFires(again.stdout, spans), again.stdout).toBe(true);
  });

  it("fires on a partial salvage, which leaves a `salvage-left:` line", () => {
    const spans = triggerSpans();
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    stageThenDelete(repo, "s.txt", "staged only\n", env);
    writeFiles(repo, { "a.txt": "line one\nedit 1\n" });
    const r = recover(repo, env, "salvage", "t1");
    expect(r.status, r.stdout).toBe(1);
    expect(salvageLeft(r.stdout)).toEqual([STAGED_ONLY_LEFT]);
    expect(triggerFires(r.stdout, spans), r.stdout).toBe(true);
  });

  it("does not fire on a clean checkout, so the trigger is not `always`", () => {
    const spans = triggerSpans();
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const r = recover(repo, env, "salvage", "t1", "--by", "grugops-qe-e2e");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toBe("nothing to salvage t1 main-checkout\n");
    expect(triggerFires(r.stdout, spans), r.stdout).toBe(false);
  });

  it("after a complete salvage, the step-6 command gives a clean worktree at HEAD, the old checkout keeps everything, and only a changed worktree is refused for removal", () => {
    const spans = stepSixWorktreeSpans();
    expect(spans, "session start step 6 holds exactly one `git worktree add` command").toHaveLength(1);
    // Plan 49-22 (G-49-5, CR-01, D-34): this fixture has no ticket, so step 6 starts its worktree from `HEAD`.
    const command = (spans[0] as string).replaceAll("<new-branch>", "grugops/retry/t1-1").replaceAll("<name>", "t1-retry-1").replaceAll("<start>", "HEAD");
    expect(command, "no placeholder is left").not.toContain("<");
    const [program, ...args] = command.split(" ");
    expect(program).toBe("git");

    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: COMPLETE });
    const salvaged = recover(repo, env, "salvage", "t1");
    expect(salvaged.status, salvaged.stderr).toBe(0);
    expect(salvagedLine(salvaged.stdout).where).toBe("main-checkout");
    const planted = ["a.txt", "new.txt", "docs/adr.md", ".gitignore"];
    const { tree: _tree, ...before } = checkoutState(repo, join(repo, ".git"), env);
    const bytesBefore = plantedBytes(repo, planted);

    const made = spawnSync("git", args, { cwd: repo, env, encoding: "utf8", shell: false });
    expect(made.status, `${made.stdout}\n${made.stderr}`).toBe(0);
    const folder = join(repo, ".claude", "worktrees", "t1-retry-1");
    expect(fixtureGit(folder, ["status", "--porcelain"], env), "the new worktree holds no edit").toBe("");
    expect(fixtureGit(folder, ["rev-parse", "HEAD"], env)).toBe(before.head);
    expect(readFileSync(join(folder, "a.txt"), "utf8"), "the committed a.txt").toBe(SALVAGE_COMMITTED["a.txt"]);
    expect(existsSync(join(folder, "new.txt")), "no untracked file of the dead agent").toBe(false);

    const { tree: _after, ...after } = checkoutState(repo, join(repo, ".git"), env);
    expect(after, "the old checkout's index, HEAD and branch are as they were (D-15)").toEqual(before);
    expect(plantedBytes(repo, planted), "the planted files are as they were (D-15)").toEqual(bytesBefore);

    // T-49-74: a second session at the same time lists the worktree as removable until its agent changes a file.
    const unchanged = recover(repo, env, "worktrees");
    expect(unchanged.status, unchanged.stdout).toBe(0);
    expect(unchanged.stdout).toMatch(/^\d+ \.claude\/worktrees\/t1-retry-1 grugops\/retry\/t1-1 removable$/m);
    writeFiles(folder, { "a.txt": "line one\nthe new agent's edit\n" });
    const changed = recover(repo, env, "worktrees");
    expect(changed.status, changed.stdout).toBe(0);
    expect(changed.stdout.split("\n"), changed.stdout).toContain("refused .claude/worktrees/t1-retry-1: uncommitted changes");
    expect(changed.stdout).not.toMatch(/^\d+ \.claude\/worktrees\/t1-retry-1 /m);
  });
});

// ── the refill's hold at three or more `salvage-left:` notes (plan 49-21, WR-02, WR-03, WR-06, D-24, D-33) ──────────
// Round-3 WR-03: the refill bullet held a returned task "while three notes ... open with the same `salvage-left:`
// line", so a fourth note released it with no human answer. WR-06: the only behaviour check was an empty case. The rule
// below is read from the Workflow 17 text, from the refill bullet and from session start step 4's count bullet, and the
// two must agree. The cases write real partial-salvage notes through the committed note.js and count them as the
// refill reads them, in `note.js read` order after the last `decision` note.

const WF17_TEXT_PATH = join(import.meta.dirname, "..", "..", "agent-factory", "workflows", "17-task-claim.md");
const REFILL_HOLD_OPENING = "- Before claiming a subtask with a `returned:` line";
const STEP4_COUNT_OPENING = "   - Count the notes in that folder";

/** `n >= 3` when `text` says "or more", `n === 3` when it says the plain count; anything else is a PREMISE failure. */
function thresholdOf(text: string, more: string, plain: string, where: string): (count: number) => boolean {
  if (text.includes(more)) return (count) => count >= 3;
  if (text.includes(plain)) return (count) => count === 3;
  throw new Error(`PREMISE: ${where} says neither "${more}" nor "${plain}"\n${text}`);
}

/** The hold rule of Workflow 17's refill bullet; fails when it or session start step 4's count bullet is absent or they disagree. */
function refillHoldRule(): (count: number) => boolean {
  const lines = readFileSync(WF17_TEXT_PATH, "utf8").split("\n");
  const keep = lines.findIndex((l) => l.startsWith("## Keep capacity full"));
  expect(keep, "PREMISE: Workflow 17 has a `## Keep capacity full` section").toBeGreaterThanOrEqual(0);
  const refill = lines.slice(keep).find((l) => l.startsWith(REFILL_HOLD_OPENING));
  expect(refill, `PREMISE: \`## Keep capacity full\` holds a bullet opening "${REFILL_HOLD_OPENING}"`).toBeDefined();
  const spans = new Set([...(refill as string).matchAll(/`([^`]+)`/g)].map((m) => m[1] as string));
  expect(spans.has("salvage-left:") && spans.has("decision"), `PREMISE: the refill bullet names \`salvage-left:\` and \`decision\`\n${refill}`).toBe(true);
  const start = lines.findIndex((l) => l.startsWith("## Session start"));
  const four = lines.findIndex((l, i) => i > start && l.startsWith("4. "));
  const five = lines.findIndex((l, i) => i > four && l.startsWith("5. "));
  expect(start >= 0 && four > start && five > four, "PREMISE: Workflow 17 session start has a step 4 and a step 5").toBe(true);
  const count = lines.slice(four + 1, five).find((l) => l.startsWith(STEP4_COUNT_OPENING));
  expect(count, `PREMISE: session start step 4 holds a sub-bullet opening "${STEP4_COUNT_OPENING.trim()}"`).toBeDefined();
  const refillRule = thresholdOf(refill as string, "three or more notes", "three notes", "the refill bullet");
  const countRule = thresholdOf(count as string, "At three or more,", "At three,", "session start step 4's count bullet");
  for (let n = 0; n <= 6; n++) {
    expect(refillRule(n), `the refill bullet and step 4's count bullet disagree at ${n} notes`).toBe(countRule(n));
  }
  return refillRule;
}

/** How many notes after the last `decision` note (all of them when there is none) have `line` as their first body line. */
function heldCount(readStdout: string, line: string): number {
  const notes: { kind: string; first: string | null }[] = [];
  const out = readStdout.split("\n");
  out.forEach((l, i) => {
    const current = notes.at(-1);
    if (l.startsWith("note ")) notes.push({ kind: "", first: null });
    else if (current !== undefined && l.startsWith("  kind: ")) current.kind = l.slice("  kind: ".length).trim();
    else if (current !== undefined && l === "  body:" && current.first === null) current.first = (out[i + 1] ?? "").replace(/^ {4}/, "");
  });
  const lastDecision = notes.map((n) => n.kind).lastIndexOf("decision");
  return notes.slice(lastDecision + 1).filter((n) => n.first === line).length;
}

/** One more partial salvage of t1 in `repo`, and the `observation` note step 4 records for its `salvage-left:` line. */
function writeLeftNote(repo: string, env: NodeJS.ProcessEnv, n: number): void {
  writeFiles(repo, { "a.txt": `line one\nedit ${n}\n` });
  const r = recover(repo, env, "salvage", "t1");
  expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(1);
  const left = salvageLeft(r.stdout);
  expect(left).toEqual([STAGED_ONLY_LEFT]);
  const copied = r.stdout.split("\n").filter((l) => l.startsWith("not salvaged "));
  const body = [left[0] as string, ...copied].join("\n");
  const added = note(repo, env, "add", "t1", "--kind", "observation", "--by", "orchestrator", "--confidence", "high", "--body", body);
  expect(added.status, `${added.stdout}\n${added.stderr}`).toBe(0);
}

/** A fresh fixture whose every salvage run leaves the same `salvage-left:` line. */
function heldFixture(): { readonly repo: string; readonly env: NodeJS.ProcessEnv } {
  const { base, env } = scratch();
  const repo = makeSalvageRepo(join(base, "repo"), env);
  mkdirSync(join(repo, ".grugops"), { recursive: true });
  stageThenDelete(repo, "s.txt", "staged only\n", env);
  return { repo, env };
}

/** The count the refill reads for t1 in `repo`, through the committed note.js. */
function readHeldCount(repo: string, env: NodeJS.ProcessEnv): number {
  const read = note(repo, env, "read", "t1");
  expect(read.status, `${read.stdout}\n${read.stderr}`).toBe(0);
  return heldCount(read.stdout, STAGED_ONLY_LEFT);
}

describe("the refill holds a returned task at three or more `salvage-left:` notes until a `decision` note (WR-03, WR-06; plan 49-21)", () => {
  it("two notes do not hold the task", () => {
    const rule = refillHoldRule();
    const { repo, env } = heldFixture();
    for (const n of [1, 2]) writeLeftNote(repo, env, n);
    const count = readHeldCount(repo, env);
    expect(count).toBe(2);
    expect(rule(count), "the rule is not `always`").toBe(false);
  });

  it("three notes hold it", () => {
    const rule = refillHoldRule();
    const { repo, env } = heldFixture();
    for (const n of [1, 2, 3]) writeLeftNote(repo, env, n);
    const count = readHeldCount(repo, env);
    expect(count).toBe(3);
    expect(rule(count)).toBe(true);
  });

  it("a fourth note still holds it (WR-03)", () => {
    const rule = refillHoldRule();
    const { repo, env } = heldFixture();
    for (const n of [1, 2, 3, 4]) writeLeftNote(repo, env, n);
    const count = readHeldCount(repo, env);
    expect(count).toBe(4);
    expect(rule(count), "a fourth note never releases the task without a human's answer").toBe(true);
  });

  it("a `decision` note releases it, and one more note keeps it released", () => {
    const rule = refillHoldRule();
    const { repo, env } = heldFixture();
    for (const n of [1, 2, 3]) writeLeftNote(repo, env, n);
    expect(rule(readHeldCount(repo, env)), "PREMISE: three notes hold the task").toBe(true);
    const decided = note(repo, env, "add", "t1", "--kind", "decision", "--by", "orchestrator", "--confidence", "high", "--body", "human:Fixture said go on");
    expect(decided.status, `${decided.stdout}\n${decided.stderr}`).toBe(0);
    const afterDecision = readHeldCount(repo, env);
    expect(afterDecision).toBe(0);
    expect(rule(afterDecision)).toBe(false);
    writeLeftNote(repo, env, 4);
    const afterOneMore = readHeldCount(repo, env);
    expect(afterOneMore).toBe(1);
    expect(rule(afterOneMore)).toBe(false);
  });
});

/**
 * A preload for the spawned recover.js that gives it the Windows real-path pair (Phase 50, plan 50-05, C4). On
 * windows-latest the JS `fs.realpathSync` keeps an 8.3 short name (`C:\Users\RUNNER~1\...`) while
 * `fs.realpathSync.native` expands it, and git prints the long name. Linux has no short names, so the preload stands a
 * directory link in for one: under it the JS resolver keeps the link's spelling, as Windows keeps `RUNNER~1`, and
 * `.native` is left as Node's own. Nothing in the value under test is rewritten; the program's own calls are.
 */
function shortNamePreload(dir: string): string {
  const file = join(dir, "short-name-preload.mjs");
  writeFileSync(
    file,
    [
      'import fs from "node:fs";',
      'import { sep } from "node:path";',
      'import { syncBuiltinESMExports } from "node:module";',
      "const alias = process.env.W50_SHORT_SPELLING;",
      "const target = fs.realpathSync.native(alias);",
      "const portable = fs.realpathSync;",
      "const keepsShort = function realpathSync(p, options) {",
      "  const real = portable(p, options);",
      "  const text = String(p);",
      "  if (text !== alias && !text.startsWith(alias + sep)) return real;",
      "  if (real === target) return alias;",
      "  return real.startsWith(target + sep) ? alias + real.slice(target.length) : real;",
      "};",
      "keepsShort.native = portable.native;",
      "fs.realpathSync = keepsShort;",
      "syncBuiltinESMExports();",
      "",
    ].join("\n"),
  );
  return file;
}

describe("an 8.3 short spelling cannot split recover's real-path compares (Phase 50, plan 50-05, C4, D-06)", () => {
  it("with its working directory and the worktree folder reached through a short spelling, the retry worktree is still its own checkout and its git file intact: the listing is the long-spelling one", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env);
    const folder = addAgentWorktree(repo, "t1-retry-1", env);
    const longListing = recover(repo, env, "worktrees");
    expect(longListing.status, `${longListing.stdout}\n${longListing.stderr}`).toBe(0);
    expect(longListing.stdout, "PREMISE: by the long spelling it is offered").toMatch(/^1 \.claude\/worktrees\/t1-retry-1 agent-t1-retry-1 removable$/m);

    // The short spelling: a directory link to the repository (a junction on win32, which needs no privilege).
    const short = join(base, "SHORT~1");
    symlinkSync(repo, short, process.platform === "win32" ? "junction" : "dir");
    // git keeps the worktree's path as it was given when the worktree was added from a short-spelled directory.
    const gitTop = fixtureGit(repo, ["rev-parse", "--show-toplevel"], env);
    const gitdirFile = join(repo, ".git", "worktrees", "t1-retry-1", "gitdir");
    const record = readFileSync(gitdirFile, "utf8");
    expect(record.startsWith(`${gitTop}/`), `PREMISE: git recorded the worktree below its top: ${record}`).toBe(true);
    writeFileSync(gitdirFile, `${short}${record.slice(gitTop.length)}`);
    const listed = fixtureGit(repo, ["worktree", "list", "--porcelain"], env).split("\n").filter((l) => l.startsWith("worktree "));
    expect(listed, "PREMISE: git lists the worktree by the short spelling").toContain(`worktree ${short}${record.slice(gitTop.length).trim().replace(/\/\.git$/, "")}`);
    expect(realpathSync.native(join(short, ".claude", "worktrees", "t1-retry-1")), "PREMISE: both spellings are one folder").toBe(realpathSync.native(folder));

    const shortEnv = {
      ...env,
      W50_SHORT_SPELLING: short,
      NODE_OPTIONS: `--import=${pathToFileURL(shortNamePreload(base)).href}`,
    };
    const shortListing = recover(short, shortEnv, "worktrees");
    expect(shortListing.stderr).toBe("");
    // Compared as one JSON line each, so a report shows both outcomes whole.
    expect(
      JSON.stringify({ status: shortListing.status, stdout: shortListing.stdout }),
      "the short spelling gives the long spelling's outcome: offered, not hidden and not refused as a lost .git file",
    ).toBe(JSON.stringify({ status: longListing.status, stdout: longListing.stdout }));
  });
});
