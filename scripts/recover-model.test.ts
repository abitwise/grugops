// recover-model.test.ts — the salvage grammar: the git environment, the branch name, the commit message, the porcelain
// parser and the factory-state rule (phase 49, plan 49-04, RECOV-02, D-14..D-18).
//
// Every rule recover.js applies lives in scripts/recover-model.ts and reaches the host runnable through its generated
// region, so these unit cases are the one place the rules are pinned. The runnable's own behaviour (the snapshot, the
// untouched checkout, the printed lines) is pinned in scripts/runnable-ref/recover.test.ts.

import { describe, expect, it } from "vitest";
import {
  SALVAGE_BRANCH_PREFIX,
  SALVAGE_IDENTITY,
  onlyFactoryState,
  parsePorcelainZ,
  recoverGitEnv,
  salvageBranchName,
  salvageCommitMessage,
  salvageIdentityEnv,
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
