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
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fixtureEnv, fixtureGit } from "./upstream-fixture.test-support.js";
import { addAgentWorktree, makeSalvageRepo, worktreeDigest } from "./recover-fixture.test-support.js";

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

  it("a snapshot git cannot make exits 2, names the cause, and leaves no temporary index behind", () => {
    const { base, env } = scratch();
    const repo = makeSalvageRepo(join(base, "repo"), env, { edits: EDITS });
    // `git add` refuses a nested repository that has no commit, so the run stops between the index and the tree.
    mkdirSync(join(repo, "nested"));
    fixtureGit(join(repo, "nested"), ["init", "-q"], env);
    const temp = join(base, "temp");
    mkdirSync(temp);
    const r = recover(repo, { ...env, TMPDIR: temp, TEMP: temp, TMP: temp }, "salvage", "ABC-7");
    expect(r.status).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toMatch(/^Error: git add failed in /);
    expect(readdirSync(temp)).toEqual([]);
    expect(fixtureGit(repo, ["branch", "--list", "grugops/salvage/*"], env)).toBe("");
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
    expect(left).toEqual([`worktree ${realpathSync(repo)}`]);
  });
});
