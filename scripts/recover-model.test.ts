// recover-model.test.ts — the salvage grammar: the git environment, the branch name, the commit message, the porcelain
// parser and the factory-state rule (phase 49, plan 49-04, RECOV-02, D-14..D-18); and the worktree offer's rules: the
// worktree list parser, the removal verdict, the list fingerprint and the answer grammar (plan 49-05, RECOV-03,
// D-19..D-23).
//
// Every rule recover.js applies lives in scripts/recover-model.ts and reaches the host runnable through its generated
// region, so these unit cases are the one place the rules are pinned. The runnable's own behaviour (the snapshot, the
// untouched checkout, the worktree removal, the printed lines) is pinned in scripts/runnable-ref/recover.test.ts.

import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { DiskKind, PorcelainEntry } from "./recover-model.js";
import {
  LEFT_OUT_REASON,
  SALVAGE_BRANCH_PREFIX,
  REFUSED_REASON,
  SALVAGE_IDENTITY,
  classifyWorktreeRemoval,
  onlyFactoryState,
  parsePorcelainZ,
  parseRemovalAnswer,
  parseIndexEntriesZ,
  parseWorktreeListZ,
  planSnapshot,
  recoverGitEnv,
  salvageBranchName,
  salvageCommitMessage,
  salvageIdentityEnv,
  salvageLeftLines,
  unheldChanges,
  worktreeListFingerprint,
  worktreeRecordFor,
} from "./recover-model.js";

const TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";

describe("recoverGitEnv (T-49-16, T-49-17)", () => {
  it("drops every GIT_* name, in any case, and keeps every other name", () => {
    const base = { PATH: "/bin", HOME: "/h", GIT_DIR: "/elsewhere/.git", GIT_INDEX_FILE: "/x/index", git_work_tree: "/w", GITHUB_TOKEN: "t" };
    const env = recoverGitEnv(base);
    expect(env.PATH).toBe("/bin");
    expect(env.HOME).toBe("/h");
    expect(env.GITHUB_TOKEN, "GITHUB_ is not GIT_").toBe("t");
    expect(env.GIT_DIR).toBeUndefined();
    expect(env.GIT_INDEX_FILE).toBeUndefined();
    expect(env.git_work_tree).toBeUndefined();
  });

  it("adds the four switches, and GIT_OPTIONAL_LOCKS=0 keeps a status read off the real index", () => {
    const env = recoverGitEnv({});
    expect(env).toEqual({
      GIT_OPTIONAL_LOCKS: "0",
      GIT_LITERAL_PATHSPECS: "1",
      GIT_TERMINAL_PROMPT: "0",
      GIT_NO_REPLACE_OBJECTS: "1",
    });
  });

  it("an inherited switch is replaced, not kept, and the base is not changed", () => {
    const base = { GIT_OPTIONAL_LOCKS: "1", GIT_TERMINAL_PROMPT: "1" };
    const env = recoverGitEnv(base);
    expect(env.GIT_OPTIONAL_LOCKS).toBe("0");
    expect(env.GIT_TERMINAL_PROMPT).toBe("0");
    expect(base).toEqual({ GIT_OPTIONAL_LOCKS: "1", GIT_TERMINAL_PROMPT: "1" });
  });
});

describe("the salvage identity (49-RESEARCH.md A5)", () => {
  it("is the fixed grugops salvage name at an .invalid address, frozen", () => {
    expect(SALVAGE_IDENTITY).toEqual({ name: "grugops salvage", email: "salvage@grugops.invalid" });
    expect(Object.isFrozen(SALVAGE_IDENTITY)).toBe(true);
  });

  it("salvageIdentityEnv sets author and committer to it", () => {
    expect(salvageIdentityEnv()).toEqual({
      GIT_AUTHOR_NAME: "grugops salvage",
      GIT_AUTHOR_EMAIL: "salvage@grugops.invalid",
      GIT_COMMITTER_NAME: "grugops salvage",
      GIT_COMMITTER_EMAIL: "salvage@grugops.invalid",
    });
  });
});

describe("salvageBranchName (D-15, T-49-18)", () => {
  it("is grugops/salvage/<task>-<yyyymmdd>-<tree7>", () => {
    expect(salvageBranchName("ABC-12.t3", new Date("2026-12-17T08:00:00Z"), TREE)).toBe("grugops/salvage/ABC-12.t3-20261217-4b825dc");
    expect(SALVAGE_BRANCH_PREFIX).toBe("grugops/salvage/");
  });

  it("takes the day in UTC across midnight, whatever the local zone", () => {
    expect(salvageBranchName("t1", new Date("2026-12-17T23:59:59.999Z"), TREE)).toBe("grugops/salvage/t1-20261217-4b825dc");
    expect(salvageBranchName("t1", new Date("2026-12-18T00:00:00.000Z"), TREE)).toBe("grugops/salvage/t1-20261218-4b825dc");
    expect(salvageBranchName("t1", new Date("2026-12-17T23:30:00-05:00"), TREE)).toBe("grugops/salvage/t1-20261218-4b825dc");
  });

  it("refuses a task outside the queue's name rule", () => {
    for (const task of ["", ".", "..", "a/b", "../x", "a b", "a\nb", "/abs", "a:b", "a~1", "a^b"]) {
      expect(salvageBranchName(task, new Date("2026-12-17T00:00:00Z"), TREE), JSON.stringify(task)).toBeNull();
    }
  });

  it("refuses a date that is not a date and a tree that is not a hex id of seven or more", () => {
    expect(salvageBranchName("t1", new Date("not a date"), TREE)).toBeNull();
    for (const tree of ["", "abc123", "ABCDEF0", "zzzzzzz", "4b825dc 4"]) {
      expect(salvageBranchName("t1", new Date("2026-12-17T00:00:00Z"), tree), tree).toBeNull();
    }
    expect(salvageBranchName("t1", new Date("2026-12-17T00:00:00Z"), "abcdef0")).toBe("grugops/salvage/t1-20261217-abcdef0");
  });
});

describe("salvageCommitMessage (D-17, T-49-21)", () => {
  it("its subject names the task and adapter and says unverified", () => {
    const message = salvageCommitMessage("t1", "grugops-engineer-mid");
    expect(message.split("\n")[0]).toBe("grugops salvage: t1 (grugops-engineer-mid), unverified");
    expect(message).toMatch(/Nobody verified these edits/);
    expect(message).toMatch(/never pushes or merges this branch/);
    expect(message.endsWith("\n")).toBe(true);
  });
});

describe("parsePorcelainZ", () => {
  it("reads modified, untracked and ignored entries", () => {
    expect(parsePorcelainZ(" M a.txt\0?? new file.txt\0!! secret.env\0!! node_modules/\0")).toEqual([
      { xy: " M", path: "a.txt", from: null },
      { xy: "??", path: "new file.txt", from: null },
      { xy: "!!", path: "secret.env", from: null },
      { xy: "!!", path: "node_modules/", from: null },
    ]);
  });

  it("reads a rename and a copy with their old path as the next field", () => {
    expect(parsePorcelainZ("R  new.txt\0old.txt\0 M b.txt\0C  c2.txt\0c.txt\0")).toEqual([
      { xy: "R ", path: "new.txt", from: "old.txt" },
      { xy: " M", path: "b.txt", from: null },
      { xy: "C ", path: "c2.txt", from: "c.txt" },
    ]);
  });

  it("an empty text is no entry", () => {
    expect(parsePorcelainZ("")).toEqual([]);
  });

  it("a text outside the grammar is null", () => {
    expect(parsePorcelainZ(" M a.txt"), "no closing NUL").toBeNull();
    expect(parsePorcelainZ("M\0"), "too short").toBeNull();
    expect(parsePorcelainZ(" Ma.txt\0"), "no space").toBeNull();
    expect(parsePorcelainZ("R  new.txt\0"), "a rename with no old path").toBeNull();
  });
});

describe("onlyFactoryState", () => {
  it("is true when every path is under .grugops/, and for no path", () => {
    expect(onlyFactoryState([".grugops/queue/pending/t1.md", ".grugops/queue/now-running.md"])).toBe(true);
    expect(onlyFactoryState([])).toBe(true);
  });

  it("is false when one path is outside .grugops/, including a look-alike", () => {
    expect(onlyFactoryState([".grugops/queue/pending/t1.md", "docs/adr.md"])).toBe(false);
    expect(onlyFactoryState([".grugops-old/x"])).toBe(false);
    expect(onlyFactoryState([".grugops"])).toBe(false);
  });
});

describe("parseWorktreeListZ (49-RESEARCH.md M11; plan 49-05)", () => {
  const HEAD = "a".repeat(40);

  it("reads each record: branch, detached, bare, lock and prunable with and without a reason", () => {
    const text =
      `worktree /r\0HEAD ${HEAD}\0branch refs/heads/main\0\0` +
      `worktree /r/.claude/worktrees/w 1\0HEAD ${HEAD}\0branch refs/heads/agent/x\0locked agent x\nline two\0\0` +
      `worktree /r/w2\0HEAD ${HEAD}\0detached\0locked\0\0` +
      `worktree /r/w3\0HEAD ${HEAD}\0detached\0prunable gitdir file points to non-existent location\0\0` +
      "worktree /bare\0bare\0\0";
    const none = { detached: false, bare: false, locked: null, prunable: null };
    expect(parseWorktreeListZ(text)).toEqual([
      { ...none, path: "/r", head: HEAD, branch: "main" },
      { ...none, path: "/r/.claude/worktrees/w 1", head: HEAD, branch: "agent/x", locked: "agent x\nline two" },
      { ...none, path: "/r/w2", head: HEAD, branch: null, detached: true, locked: "" },
      { ...none, path: "/r/w3", head: HEAD, branch: null, detached: true, prunable: "gitdir file points to non-existent location" },
      { ...none, path: "/bare", head: null, branch: null, bare: true },
    ]);
  });

  it("an empty text is no record, and an attribute it does not know is passed over", () => {
    expect(parseWorktreeListZ("")).toEqual([]);
    expect(parseWorktreeListZ(`worktree /r\0HEAD ${HEAD}\0detached\0later-git x\0\0`)).toHaveLength(1);
  });

  it("a text outside the grammar is null", () => {
    expect(parseWorktreeListZ("worktree /r\0detached\0"), "a record with no end").toBeNull();
    expect(parseWorktreeListZ("worktree /r"), "no closing NUL").toBeNull();
    expect(parseWorktreeListZ("HEAD abc\0worktree /r\0\0"), "a record that does not open on its path").toBeNull();
    expect(parseWorktreeListZ("worktree\0\0"), "an empty path").toBeNull();
    expect(parseWorktreeListZ("worktree /r\0detached\0\0\0"), "an empty record").toBeNull();
  });
});

describe("classifyWorktreeRemoval (D-21, T-49-22, T-49-23; plan 49-05)", () => {
  // 2026-12-18, plan 49-10 (49-REVIEW.md WR-05): WorktreeFacts gained reflogOnly; these facts name no reflog-only commit.
  const CLEAN = { locked: null, ignored: [], uncommitted: false, unchecked: [], containedElsewhere: true, reflogOnly: null };
  const reason = (facts: Parameters<typeof classifyWorktreeRemoval>[0]): string => {
    const v = classifyWorktreeRemoval(facts);
    return v.kind === "refused" ? v.reason : "(removable)";
  };

  it("a clean, unlocked worktree whose commit another ref contains is removable", () => {
    expect(classifyWorktreeRemoval(CLEAN)).toEqual({ kind: "removable" });
  });

  it("refuses each case by its own reason", () => {
    expect(reason({ ...CLEAN, locked: "" })).toBe("locked");
    expect(reason({ ...CLEAN, locked: "agent x" })).toBe("locked (agent x)");
    expect(reason({ ...CLEAN, ignored: ["secret.env"] })).toBe("ignored files (secret.env)");
    expect(reason({ ...CLEAN, uncommitted: true })).toBe("uncommitted changes");
    expect(reason({ ...CLEAN, unchecked: ["a.txt"] })).toBe("files git does not check for changes (a.txt)");
    expect(reason({ ...CLEAN, containedElsewhere: false })).toBe("commits no other branch contains");
  });

  it("names at most three ignored paths, then counts the rest", () => {
    expect(reason({ ...CLEAN, ignored: ["a", "b", "c"] })).toBe("ignored files (a, b, c)");
    expect(reason({ ...CLEAN, ignored: ["a", "b", "c", "d", "e"] })).toBe("ignored files (a, b, c and 2 more)");
  });

  it("gives the first reason in the order lock, ignored files, uncommitted changes, unchecked files, commits", () => {
    const all = { locked: "x", ignored: ["i"], uncommitted: true, unchecked: ["u"], containedElsewhere: false, reflogOnly: null };
    expect(reason(all)).toBe("locked (x)");
    expect(reason({ ...all, locked: null })).toBe("ignored files (i)");
    expect(reason({ ...all, locked: null, ignored: [] })).toBe("uncommitted changes");
    expect(reason({ ...all, locked: null, ignored: [], uncommitted: false })).toBe("files git does not check for changes (u)");
    expect(reason({ ...all, locked: null, ignored: [], uncommitted: false, unchecked: [] })).toBe("commits no other branch contains");
  });
});

describe("worktreeListFingerprint (T-49-25; plan 49-05)", () => {
  it("is the first 12 hex of sha256 over the paths joined by newlines, and moves with the list and its order", () => {
    const paths = [".claude/worktrees/w1", ".claude/worktrees/w2"];
    expect(worktreeListFingerprint(paths)).toBe(createHash("sha256").update(paths.join("\n")).digest("hex").slice(0, 12));
    expect(worktreeListFingerprint([])).toBe("e3b0c44298fc");
    expect(new Set([paths, [...paths].reverse(), paths.slice(0, 1), []].map(worktreeListFingerprint)).size).toBe(4);
  });
});

describe("parseRemovalAnswer (D-22, T-49-26; plan 49-05)", () => {
  it("`all` is every number, `none` is no removal", () => {
    expect(parseRemovalAnswer("all", 3)).toEqual({ kind: "chosen", numbers: [1, 2, 3] });
    expect(parseRemovalAnswer(" none ", 3)).toEqual({ kind: "none" });
    expect(parseRemovalAnswer("all", 0), "nothing is numbered").toEqual({ kind: "none" });
    expect(parseRemovalAnswer("none", 0)).toEqual({ kind: "none" });
  });

  it("numbers are separated by commas or spaces, and duplicates collapse", () => {
    for (const answer of ["1,3", "1, 3", "1 3", "3,1", "3 1,3", " 1 ,3 "]) {
      expect(parseRemovalAnswer(answer, 3), answer).toEqual({ kind: "chosen", numbers: [1, 3] });
    }
    expect(parseRemovalAnswer("2", 2)).toEqual({ kind: "chosen", numbers: [2] });
  });

  it("anything else is invalid with a reason", () => {
    const refused = ["", " ", "0", "3", "1-2", "yes", "ALL", "all,1", "1,none", "1,,2", ",1", "1,", "-1", "+1", "01", "1.0", "1e0", "1;2", "99999999999999999999"];
    for (const answer of refused) {
      const v = parseRemovalAnswer(answer, 2);
      expect(v.kind, JSON.stringify(answer)).toBe("invalid");
      expect(v.kind === "invalid" && v.reason.length > 0, JSON.stringify(answer)).toBe(true);
    }
    expect(parseRemovalAnswer("1", 0).kind).toBe("invalid");
  });
});

/** Status entries from `XY PATH` pairs, as parsePorcelainZ gives them under `--no-renames`. */
const statusOf = (...pairs: readonly string[]): PorcelainEntry[] => pairs.map((p) => ({ xy: p.slice(0, 2), path: p.slice(3), from: null }));

/**
 * Facts where every path is a readable file on disk unless `kinds` says otherwise, no path is another checkout unless
 * `others` names it, none is ignored unless `ignored` names it, and only `unreadable` cannot be read.
 */
function facts(
  kinds: Readonly<Record<string, DiskKind>> = {},
  others: readonly string[] = [],
  ignored: readonly string[] = [],
  unreadable: readonly string[] = [],
) {
  return {
    kindOf: (p: string): DiskKind => kinds[p] ?? "file",
    otherCheckout: (p: string): boolean => others.includes(p),
    ignored: new Set(ignored),
    readable: (p: string): boolean => !unreadable.includes(p),
  };
}

describe("planSnapshot: what a snapshot reads, removes and leaves out (D-15, D-16; plan 49-09)", () => {
  it("a path inside another checkout is passed over: it is neither read, removed nor left out", () => {
    const plan = planSnapshot(statusOf("?? .claude/worktrees/w1/", "?? notes.md"), facts({}, [".claude/worktrees/w1/"]));
    expect(plan).toEqual({ read: ["notes.md"], remove: [], left: [] });
  });

  it("an untracked path that ends in `/` is a git repository of its own and is left out with its reason", () => {
    const plan = planSnapshot(statusOf("?? nested/"), facts({ "nested/": "directory" }));
    expect(plan).toEqual({ read: [], remove: [], left: [{ path: "nested/", reason: LEFT_OUT_REASON.nestedRepository }] });
    expect(LEFT_OUT_REASON.nestedRepository).toBe("a git repository of its own; its files stay in it");
  });

  it("an unmerged pair is read when its path is on disk and removed when it is not", () => {
    for (const xy of ["DD", "AU", "UD", "UA", "DU", "AA", "UU"]) {
      expect(planSnapshot(statusOf(`${xy} c.txt`), facts()).read, xy).toEqual(["c.txt"]);
      expect(planSnapshot(statusOf(`${xy} c.txt`), facts({ "c.txt": "absent" })).remove, xy).toEqual(["c.txt"]);
    }
  });

  it("a pair whose second letter is D, or `D` then a space, is removed", () => {
    for (const xy of [" D", "MD", "AD", "RD", "D "]) {
      expect(planSnapshot(statusOf(`${xy} gone.txt`), facts({ "gone.txt": "absent" })).remove, xy).toEqual(["gone.txt"]);
    }
  });

  it("everything else is read: a tracked edit, a staged change, a new file, an untracked file, a type change", () => {
    const plan = planSnapshot(statusOf(" M a.txt", "M  b.txt", "MM c.txt", "A  d.txt", "?? e.txt", " T f.txt"), facts());
    expect(plan).toEqual({ read: ["a.txt", "b.txt", "c.txt", "d.txt", "e.txt", "f.txt"], remove: [], left: [] });
  });

  it("a staged deletion with the same path untracked on disk is removed and read again", () => {
    expect(planSnapshot(statusOf("D  x.txt", "?? x.txt"), facts())).toEqual({ read: ["x.txt"], remove: ["x.txt"], left: [] });
  });

  it("a path under .grugops/ is never left out", () => {
    expect(planSnapshot(statusOf("?? .grugops/nested/"), facts()).left).toEqual([]);
  });
});

describe("planSnapshot: what git ignores, a submodule, an unreadable file and a staged-only version (CR-03, D-16, D-27; plan 49-09)", () => {
  it("a path in `ignored` is left out and never read", () => {
    const plan = planSnapshot(statusOf("A  x.ign", "?? n.md"), facts({}, [], ["x.ign"]));
    expect(plan).toEqual({ read: ["n.md"], remove: [], left: [{ path: "x.ign", reason: LEFT_OUT_REASON.ignored }] });
    expect(LEFT_OUT_REASON.ignored).toBe("git ignores it, so it is never copied");
  });

  it("a folder is a submodule: its commit id is read, and it is also left out", () => {
    const plan = planSnapshot(statusOf(" M sub"), facts({ sub: "directory" }));
    expect(plan).toEqual({ read: ["sub"], remove: [], left: [{ path: "sub", reason: LEFT_OUT_REASON.submodule }] });
    expect(LEFT_OUT_REASON.submodule).toBe("a submodule; only its commit id is kept");
  });

  it("a file this user cannot read is left out and never read", () => {
    const plan = planSnapshot(statusOf("?? locked.txt", " M a.txt"), facts({}, [], [], ["locked.txt"]));
    expect(plan).toEqual({ read: ["a.txt"], remove: [], left: [{ path: "locked.txt", reason: LEFT_OUT_REASON.unreadable }] });
    expect(LEFT_OUT_REASON.unreadable).toBe("this user cannot read it");
  });

  it("a removal whose first letter is neither a space nor D is a version only the staging area holds", () => {
    const plan = planSnapshot(statusOf("AD s.txt", "MD m.txt", " D w.txt", "D  d.txt"), facts({ "s.txt": "absent", "m.txt": "absent", "w.txt": "absent", "d.txt": "absent" }));
    expect(plan.remove).toEqual(["s.txt", "m.txt", "w.txt", "d.txt"]);
    expect(plan.left).toEqual([
      { path: "s.txt", reason: LEFT_OUT_REASON.stagedOnly },
      { path: "m.txt", reason: LEFT_OUT_REASON.stagedOnly },
    ]);
    expect(LEFT_OUT_REASON.stagedOnly).toBe("only the staging area holds this version");
  });

  it("every reason is held once, in the frozen LEFT_OUT_REASON", () => {
    expect(Object.isFrozen(LEFT_OUT_REASON)).toBe(true);
    expect(LEFT_OUT_REASON.unopened).toBe("git could not open the folder");
    expect(LEFT_OUT_REASON.notHeld).toBe("the snapshot does not hold this change");
    expect(new Set(Object.values(LEFT_OUT_REASON)).size).toBe(Object.keys(LEFT_OUT_REASON).length);
  });
});

describe("unheldChanges: every status entry the written tree does not hold is named (CR-03; plan 49-09)", () => {
  it("an entry whose path the tree's diff lacks is left out: staged-only when its first letter is not a space or ?, else not held", () => {
    const entries = statusOf("MM a.txt", " M b.txt", "?? c.txt", "A  d.txt");
    const plan = planSnapshot(entries, facts());
    expect(unheldChanges(entries, ["d.txt"], plan)).toEqual([
      { path: "a.txt", reason: LEFT_OUT_REASON.stagedOnly },
      { path: "b.txt", reason: LEFT_OUT_REASON.notHeld },
      { path: "c.txt", reason: LEFT_OUT_REASON.notHeld },
    ]);
  });

  it("an entry under .grugops/, one passed over, and one already left out are not named again", () => {
    const entries = statusOf("?? .grugops/q.md", "?? .claude/worktrees/w1/", "?? nested/", "AD s.txt");
    const plan = planSnapshot(entries, facts({ "s.txt": "absent" }, [".claude/worktrees/w1/"]));
    expect(unheldChanges(entries, [], plan)).toEqual([]);
  });

  it("names each path once", () => {
    const entries = statusOf("D  x.txt", "?? x.txt");
    expect(unheldChanges(entries, [], planSnapshot(entries, facts()))).toEqual([{ path: "x.txt", reason: LEFT_OUT_REASON.stagedOnly }]);
  });

  it("a tree that holds every entry names nothing", () => {
    const entries = statusOf(" M a.txt", "?? c.txt");
    expect(unheldChanges(entries, ["a.txt", "c.txt"], planSnapshot(entries, facts()))).toEqual([]);
  });
});

describe("parseIndexEntriesZ: `git ls-files -s -v -z` (plan 49-09)", () => {
  const O = "5626abf0f72e58d7a153368ba57db4c673c0e171";
  it("reads TAG MODE OBJECT STAGE, a tab and the path, per NUL-ended entry", () => {
    expect(parseIndexEntriesZ(`H 100644 ${O} 0\ta.txt\0h 100755 ${O} 0\tdir/run me.sh\0S 120000 ${O} 0\tlink\0`)).toEqual([
      { tag: "H", mode: "100644", object: O, stage: 0, path: "a.txt" },
      { tag: "h", mode: "100755", object: O, stage: 0, path: "dir/run me.sh" },
      { tag: "S", mode: "120000", object: O, stage: 0, path: "link" },
    ]);
  });

  it("reads the stages of an unmerged path and a SHA-256 id", () => {
    const long = "a".repeat(64);
    expect(parseIndexEntriesZ(`M 100644 ${long} 1\tc.txt\0M 100644 ${O} 3\tc.txt\0`)?.map((e) => [e.stage, e.object.length])).toEqual([
      [1, 64],
      [3, 40],
    ]);
  });

  it("empty output is no entry, and text outside the grammar is null", () => {
    expect(parseIndexEntriesZ("")).toEqual([]);
    for (const bad of [`H 100644 ${O} 0\ta.txt`, `H 100644 ${O} 0 a.txt\0`, `H 100644 xyz 0\ta.txt\0`, `H 100644 ${O} 4\ta.txt\0`, `H 100644 ${O} 0\t\0`]) {
      expect(parseIndexEntriesZ(bad), JSON.stringify(bad)).toBeNull();
    }
  });
});

describe("worktreeRecordFor: the one admin folder whose `gitdir` names this folder's `.git` (WR-03, D-24, T-49-62; plan 49-10)", () => {
  const C = "/r/.git/worktrees";
  it("an absolute `gitdir` that names FOLDER/.git answers its admin folder; the line end git writes is no part of it", () => {
    const records = [
      { admin: `${C}/w1`, gitdir: "/r/.claude/worktrees/w1/.git\n" },
      { admin: `${C}/w2`, gitdir: "/r/.claude/worktrees/w2/.git\n" },
    ];
    expect(worktreeRecordFor("/r/.claude/worktrees/w2", records)).toBe(`${C}/w2`);
    expect(worktreeRecordFor("/r/.claude/worktrees/w1", [{ admin: `${C}/w1`, gitdir: "/r/.claude/worktrees/w1/.git\r\n" }])).toBe(`${C}/w1`);
  });

  it("a relative `gitdir` (worktree.useRelativePaths) is resolved against its admin folder", () => {
    const records = [{ admin: `${C}/w2`, gitdir: "../../../.claude/worktrees/w2/.git\n" }];
    expect(worktreeRecordFor("/r/.claude/worktrees/w2", records)).toBe(`${C}/w2`);
    expect(worktreeRecordFor("/r/.claude/worktrees/w2/", records), "a trailing separator on the folder").toBe(`${C}/w2`);
    expect(worktreeRecordFor("/r/.claude/worktrees/w1", records)).toBeNull();
  });

  it("`.` and `..` in either path are resolved before the paths are compared", () => {
    const records = [{ admin: `${C}/w1`, gitdir: "/r/.claude/./worktrees/x/../w1/.git" }];
    expect(worktreeRecordFor("/r/.claude/worktrees/sub/../w1", records)).toBe(`${C}/w1`);
  });

  it("no record, a record that names another folder, and two records that name this one all answer null", () => {
    expect(worktreeRecordFor("/r/.claude/worktrees/w3", [])).toBeNull();
    expect(worktreeRecordFor("/r/.claude/worktrees/w3", [{ admin: `${C}/w3`, gitdir: "/r/.claude/worktrees/elsewhere/.git\n" }])).toBeNull();
    const twice = [
      { admin: `${C}/w3`, gitdir: "/r/.claude/worktrees/w3/.git\n" },
      { admin: `${C}/w3a`, gitdir: "../../../.claude/worktrees/w3/.git\n" },
    ];
    expect(worktreeRecordFor("/r/.claude/worktrees/w3", twice)).toBeNull();
  });

  it("a `gitdir` that names the folder itself, its parent, or the folder with no `.git` is no match", () => {
    for (const gitdir of ["/r/.claude/worktrees/w1", "/r/.claude/worktrees/.git", "/r/.claude/worktrees/w1/.git/x", "", "\n"]) {
      expect(worktreeRecordFor("/r/.claude/worktrees/w1", [{ admin: `${C}/w1`, gitdir }]), JSON.stringify(gitdir)).toBeNull();
    }
  });

  it("a Windows drive path with either separator compares as one path", () => {
    const records = [{ admin: "C:/r/.git/worktrees/w1", gitdir: "C:/r/.claude/worktrees/w1/.git\n" }];
    expect(worktreeRecordFor("C:\\r\\.claude\\worktrees\\w1", records)).toBe("C:/r/.git/worktrees/w1");
  });
});

describe("classifyWorktreeRemoval: commits only its reflog holds (WR-05; plan 49-10)", () => {
  const clean = { locked: null, ignored: [], uncommitted: false, unchecked: [], containedElsewhere: true, reflogOnly: null } as const;
  it("a commit only the reflog names is refused last, by its first seven characters", () => {
    expect(classifyWorktreeRemoval({ ...clean, reflogOnly: "1234567890abcdef1234567890abcdef12345678" })).toEqual({
      kind: "refused",
      reason: "commits only its reflog holds (1234567)",
    });
    expect(classifyWorktreeRemoval(clean)).toEqual({ kind: "removable" });
  });

  it("the reason order is lock, ignored files, uncommitted changes, unchecked files, commits no other branch contains, reflog", () => {
    const all = { locked: "x", ignored: ["i"], uncommitted: true, unchecked: ["u"], containedElsewhere: false, reflogOnly: "abcdef0123" };
    const reasons: string[] = [];
    let facts: typeof all | typeof clean = all;
    const steps: ((f: typeof all) => typeof all)[] = [
      (f) => ({ ...f, locked: null as unknown as string }),
      (f) => ({ ...f, ignored: [] }),
      (f) => ({ ...f, uncommitted: false }),
      (f) => ({ ...f, unchecked: [] }),
      (f) => ({ ...f, containedElsewhere: true }),
      (f) => ({ ...f, reflogOnly: null as unknown as string }),
    ];
    for (const step of steps) {
      const v = classifyWorktreeRemoval(facts);
      reasons.push(v.kind === "refused" ? v.reason : v.kind);
      facts = step(facts as typeof all);
    }
    reasons.push(classifyWorktreeRemoval(facts).kind);
    expect(reasons).toEqual([
      "locked (x)",
      "ignored files (i)",
      "uncommitted changes",
      "files git does not check for changes (u)",
      "commits no other branch contains",
      "commits only its reflog holds (abcdef0)",
      "removable",
    ]);
  });
});

// 2026-12-18, plan 49-13 (D-24, T-49-43, T-49-66): one fixed line per task and reason, which the Orchestrator records in
// an `observation` note and counts. It holds fixed text only, never a path, an object id or git's own words.
describe("salvageLeftLines (D-24; plan 49-13)", () => {
  it("gives one `salvage-left: TASK: REASON` line per distinct reason, sorted", () => {
    expect(
      salvageLeftLines("t1", [LEFT_OUT_REASON.stagedOnly, REFUSED_REASON.unreadableIndex, LEFT_OUT_REASON.stagedOnly]),
    ).toEqual(["salvage-left: t1: git cannot read its index", "salvage-left: t1: only the staging area holds this version"]);
  });

  it("gives no line when nothing was left out", () => {
    expect(salvageLeftLines("t1", [])).toEqual([]);
  });

  it("gives the same lines for the same reasons in any order", () => {
    const reasons = [REFUSED_REASON.lostGitFile, LEFT_OUT_REASON.submodule, REFUSED_REASON.gitFailed];
    expect(salvageLeftLines("t1", [...reasons].reverse())).toEqual(salvageLeftLines("t1", reasons));
  });

  it("holds one fixed text per refusal salvage can print", () => {
    expect(REFUSED_REASON).toEqual({
      unreadableIndex: "git cannot read its index",
      lostGitFile: "its .git file is missing or damaged",
      pathUnreadable: "its path cannot be read",
      gitFailed: "git could not snapshot it",
      branchTaken: "the branch already exists with other content",
      linkedWorktrees: "worktrees there were not salvaged",
    });
    expect(Object.isFrozen(REFUSED_REASON)).toBe(true);
  });
});
