// target-rules.test.ts — where the installer installs, and the folders it refuses (phase 46, plan 46-02, INST-04,
// D-13, D-14, D-15).
//
// npx keeps the caller's folder, so a user who runs the README command from a subfolder of a repository, or from the
// home folder, would install in the wrong place. The rules held here:
//   - D-13: with no --target and no TARGET, the default target is the git top level of the current folder, found by
//     user-file.ts findRepoTop (a walk-up, chosen at the plan 46-02 decision checkpoint, option-a);
//   - D-14: install and --migrate refuse a target outside every git work tree, before any write, with or without
//     DRY_RUN; --check, --update and --prune-old-kit are not refused for it (D-15);
//   - the git-equivalence table: findRepoTop gives the folder `git rev-parse --show-toplevel` gives, compared by real
//     path, for a plain repository, a subfolder, a linked worktree, a submodule and a nested repository, and null
//     where git has no work tree (inside `.git`, a bare repository, a plain folder).
//
// The installer runs are the COMMITTED install/install.js (run `npm run build` first), hermetic: a scratch HOME and
// USERPROFILE, PATH set to an empty folder (so no git is reachable from the child: the detector needs none), and every
// scratch folder under one realpath'd mkdtemp root, removed by afterAll. The equivalence table runs real git in the
// test process with a scratch global config and every GIT_* variable removed.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect, afterAll } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { findRepoTop, markerFoldersBelowTop, realTargetPath } from "./user-file.js";
import { skipLine, stageShapeOrSkip } from "../scripts/check-platform-shapes.js";
import { NPX_VERSION_ENV } from "./npx-marker.js";
import { HOST_TOOLS, agentFlag } from "./host-tools.js";
import {
  INSTALL_JS,
  MARKER_REL,
  REPO_ROOT,
  UNINSTALL_JS,
  hermeticEnv,
  lineNamesPath,
  makeRepoMarker,
  pathText,
  printedCommand,
  printedCommands,
  runPrintedCommand,
  shellWords,
  snapshotTree,
  spawnBin,
  withAgentFlags,
} from "./installer-paths.test-support.js";

const ROOT = realpathSync(mkdtempSync(join(tmpdir(), "grugops-target-rules-")));
afterAll(() => rmSync(ROOT, { recursive: true, force: true }));

let seq = 0;
/** A fresh empty folder under ROOT. */
function scratch(name: string): string {
  const d = join(ROOT, `${String(seq++).padStart(2, "0")}-${name}`);
  mkdirSync(d, { recursive: true });
  return d;
}

/** A scratch HOME, an empty PATH folder and a kit home path that does not exist yet. */
interface Row {
  readonly home: string;
  readonly bin: string;
  readonly kitHome: string;
}
function row(): Row {
  const base = scratch("row");
  const home = join(base, "home");
  const bin = join(base, "bin");
  mkdirSync(home);
  mkdirSync(bin);
  return { home, bin, kitHome: join(base, "kit-home") };
}

const REFUSAL = "is not inside a git repository";

describe("the OS temp folder is outside every work tree (so every case below is meaningful)", () => {
  it("findRepoTop of the real temp folder is null", () => {
    const top = findRepoTop(realpathSync(tmpdir()));
    expect(top, "the OS temp folder is inside a git work tree; set TMPDIR to a folder outside one").toBeNull();
  });
});

describe("D-13: the default target is the git top level of the current folder (plan 46-02)", () => {
  it("tracer: from a subfolder, an install with no --target and no TARGET lands at the top level", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("repo"));
    const sub = join(repo, "sub");
    mkdirSync(sub);
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], repo, r.kitHome, {
      home: r.home,
      cwd: sub,
      env: { ...hermeticEnv(r.home, r.bin), TARGET: undefined },
    });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(existsSync(join(repo, MARKER_REL)), run.stdout).toBe(true);
    expect(existsSync(join(sub, ".grugops")), run.stdout).toBe(false);
    const targetLines = run.stdout.split("\n").filter((l) => l.startsWith("target:"));
    expect(targetLines.length, run.stdout).toBeGreaterThan(0);
    for (const l of targetLines) expect(lineNamesPath(l, repo), l).toBe(true);
  });

  it("a named target in a subfolder of a work tree is accepted (decision checkpoint option-a)", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("monorepo"));
    const pkg = join(repo, "packages", "app");
    mkdirSync(pkg, { recursive: true });
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], pkg, r.kitHome, { home: r.home, env: hermeticEnv(r.home, r.bin), dryRun: true });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(run.stderr).not.toContain(REFUSAL);
  });
});

describe("D-14: install and --migrate refuse a folder outside every work tree, before any write (plan 46-02)", () => {
  for (const [label, dryRun] of [
    ["install", false],
    ["install under DRY_RUN", true],
  ] as const) {
    it(`${label}: exit 1, one stderr sentence naming the folder and git init, nothing on stdout, nothing written`, () => {
      const r = row();
      const plain = scratch("plain");
      writeFileSync(join(plain, "notes.txt"), "user notes\n");
      const before = snapshotTree(plain);
      const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], plain, r.kitHome, { home: r.home, env: hermeticEnv(r.home, r.bin), dryRun });
      expect(run.status, run.stdout + run.stderr).toBe(1);
      expect(run.stdout).toBe("");
      expect(run.stderr).toContain(REFUSAL);
      expect(run.stderr).toContain("git init");
      expect(lineNamesPath(run.stderr.trim(), plain), run.stderr).toBe(true);
      expect(snapshotTree(plain)).toBe(before);
      expect(existsSync(r.kitHome)).toBe(false);
    });
  }

  for (const dryRun of [false, true]) {
    it(`--migrate${dryRun ? " under DRY_RUN" : ""} is refused the same way`, () => {
      const r = row();
      const plain = scratch("plain-migrate");
      const before = snapshotTree(plain);
      const run = spawnBin(INSTALL_JS, ["--migrate", "--claude", "--yes"], plain, r.kitHome, { home: r.home, env: hermeticEnv(r.home, r.bin), dryRun });
      expect(run.status, run.stdout + run.stderr).toBe(1);
      expect(run.stdout).toBe("");
      expect(run.stderr).toContain(REFUSAL);
      expect(snapshotTree(plain)).toBe(before);
      expect(existsSync(r.kitHome)).toBe(false);
    });
  }

  it("an inherited GIT_DIR naming another real repository does not make the plain folder pass", () => {
    const r = row();
    const other = makeRepoMarker(scratch("other-repo"));
    const plain = scratch("plain-gitdir");
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], plain, r.kitHome, {
      home: r.home,
      env: { ...hermeticEnv(r.home, r.bin), GIT_DIR: join(other, ".git"), GIT_WORK_TREE: plain },
    });
    expect(run.status, run.stdout + run.stderr).toBe(1);
    expect(run.stderr).toContain(REFUSAL);
    expect(existsSync(r.kitHome)).toBe(false);
  });

  it("a FIFO named .git does not hang the detector", (ctx) => {
    const r = row();
    const dir = scratch("fifo");
    // 2026-11-28, plan 46-03: the FIFO is staged through stageShapeOrSkip, as scripts/uat-gate-exit-contract.test.ts
    // requires of every test-side FIFO, so on a host that cannot make one (win32) the case is reported skipped (W50-T256).
    const skipped = stageShapeOrSkip("FIFO", join(dir, ".git"), "D-14 FIFO .git case");
    if (skipped !== null) {
      ctx.skip(`W50-T256: ${skipLine(skipped, "the GIT_DIR case above")}`);
    }
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], dir, r.kitHome, { home: r.home, env: hermeticEnv(r.home, r.bin), timeoutMs: 60_000 });
    expect(run.signal, "the installer was killed: the detector blocked on the FIFO").toBeNull();
    expect(run.status, run.stdout + run.stderr).toBe(1);
    expect(run.stderr).toContain(REFUSAL);
    // The child returned, so the in-process call cannot block either.
    expect(findRepoTop(dir)).toBeNull();
  });

  it("--check is not refused for a folder outside every work tree (D-15)", () => {
    const r = row();
    const plain = scratch("plain-check");
    const run = spawnBin(INSTALL_JS, ["--check"], plain, r.kitHome, { home: r.home, env: hermeticEnv(r.home, r.bin) });
    expect(run.stderr).not.toContain(REFUSAL);
    expect(run.stdout).not.toBe("");
  });
});

// ── D-15: the home directory is refused in every mode that acts on a target ────────────────────────────────────────

const HOME_REFUSAL = "is your home directory";

describe("D-15: install, --migrate, --check, --prune-old-kit and uninstall refuse the home directory (plan 46-02)", () => {
  // The scratch home is made a repository, so the D-14 refusal cannot answer for the home refusal: only the home rule
  // stops these runs.
  for (const [label, bin, args] of [
    ["install", INSTALL_JS, ["--claude", "--yes"]],
    ["--migrate", INSTALL_JS, ["--migrate", "--claude", "--yes"]],
    ["--check", INSTALL_JS, ["--check"]],
    ["--prune-old-kit", INSTALL_JS, ["--prune-old-kit"]],
    ["uninstall", UNINSTALL_JS, []],
  ] as const) {
    it(`${label} --target <home>: exit 1, stderr names the home directory, nothing on stdout, nothing written in it`, () => {
      const r = row();
      makeRepoMarker(r.home);
      const before = snapshotTree(r.home);
      const run =
        bin === INSTALL_JS
          ? spawnBin(INSTALL_JS, withAgentFlags([...args, "--target", r.home]), r.home, r.kitHome, { home: r.home, env: hermeticEnv(r.home, r.bin) })
          : spawnBin(UNINSTALL_JS, ["--target", r.home], r.home, r.kitHome, { home: r.home, env: hermeticEnv(r.home, r.bin) });
      expect(run.status, run.stdout + run.stderr).toBe(1);
      expect(run.stdout).toBe("");
      expect(run.stderr).toContain(HOME_REFUSAL);
      expect(lineNamesPath(run.stderr.trim(), r.home), run.stderr).toBe(true);
      expect(snapshotTree(r.home)).toBe(before);
    });
  }

  it("a dotfiles home: from <home>/Downloads with no target, install is refused and says the top level found is the home directory", () => {
    const r = row();
    makeRepoMarker(r.home);
    const downloads = join(r.home, "Downloads");
    mkdirSync(downloads);
    const before = snapshotTree(r.home);
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], r.home, r.kitHome, {
      home: r.home,
      cwd: downloads,
      env: { ...hermeticEnv(r.home, r.bin), TARGET: undefined },
    });
    expect(run.status, run.stdout + run.stderr).toBe(1);
    expect(run.stdout).toBe("");
    expect(run.stderr).toContain("the git top level found from");
    expect(run.stderr).toContain(HOME_REFUSAL);
    expect(lineNamesPath(run.stderr.trim(), downloads), run.stderr).toBe(true);
    expect(snapshotTree(r.home)).toBe(before);
    expect(existsSync(r.kitHome)).toBe(false);
  });

  it("a dotfiles home: from <home>/Downloads with no target, uninstall is refused and says the top level found is the home directory (review IN-10)", () => {
    const r = row();
    makeRepoMarker(r.home);
    const downloads = join(r.home, "Downloads");
    mkdirSync(downloads);
    const before = snapshotTree(r.home);
    const run = spawnBin(UNINSTALL_JS, [], r.home, r.kitHome, {
      home: r.home,
      cwd: downloads,
      env: { ...hermeticEnv(r.home, r.bin), TARGET: undefined },
    });
    expect(run.status, run.stdout + run.stderr).toBe(1);
    expect(run.stdout).toBe("");
    expect(run.stderr).toContain("the git top level found from");
    expect(run.stderr).toContain(HOME_REFUSAL);
    expect(run.stderr).toContain("uninstall acts on a repository");
    expect(lineNamesPath(run.stderr.trim(), downloads), run.stderr).toBe(true);
    expect(snapshotTree(r.home)).toBe(before);
  });

  it("--update started from the home folder with no target is not refused: exit 0, the kit home refreshed (option-a)", () => {
    const r = row();
    const run = spawnBin(INSTALL_JS, ["--update"], r.home, r.kitHome, {
      home: r.home,
      cwd: r.home,
      env: { ...hermeticEnv(r.home, r.bin), TARGET: undefined },
    });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(run.stderr).not.toContain(HOME_REFUSAL);
    expect(existsSync(join(r.kitHome, "agent-factory")), run.stdout).toBe(true);
  });
});

describe("D-15: uninstall with no target acts on the git top level, or on the current folder outside a work tree (plan 46-02)", () => {
  it("from <repo>/sub, uninstall removes the install recorded at <repo>", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("un-repo"));
    const sub = join(repo, "sub");
    mkdirSync(sub);
    const inst = spawnBin(INSTALL_JS, ["--claude", "--yes"], repo, r.kitHome, { home: r.home, env: hermeticEnv(r.home, r.bin) });
    expect(inst.status, inst.stdout + inst.stderr).toBe(0);
    expect(existsSync(join(repo, MARKER_REL))).toBe(true);
    const run = spawnBin(UNINSTALL_JS, [], repo, r.kitHome, { home: r.home, cwd: sub, env: { ...hermeticEnv(r.home, r.bin), TARGET: undefined } });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(existsSync(join(repo, MARKER_REL)), run.stdout).toBe(false);
  });

  it("in a former repository whose .git was removed, uninstall acts on the current folder", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("un-former"));
    const inst = spawnBin(INSTALL_JS, ["--claude", "--yes"], repo, r.kitHome, { home: r.home, env: hermeticEnv(r.home, r.bin) });
    expect(inst.status, inst.stdout + inst.stderr).toBe(0);
    rmSync(join(repo, ".git"), { recursive: true, force: true });
    const run = spawnBin(UNINSTALL_JS, [], repo, r.kitHome, { home: r.home, cwd: repo, env: { ...hermeticEnv(r.home, r.bin), TARGET: undefined } });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(existsSync(join(repo, MARKER_REL)), run.stdout).toBe(false);
  });
});

// ── WR-01: a target that is not an existing folder is refused, never created (plan 46-11, gap G-46-6) ──────────────
//
// Review WR-01: install.ts defaultTarget() reads the TARGET environment variable before the git top-level walk-up, and
// findRepoTop used to walk up through folders that do not exist. So a stray TARGET (a common name in Makefiles,
// cross-compilation setups and CI images), or a mistyped --target, naming a missing folder inside a repository passed
// the D-14 refusal, and the write path created that folder and installed into it without a word. The rule held here:
// a target that is not an existing folder is refused by name with exit 1, before the D-14 check and before any write,
// with or without DRY_RUN; the refusal says when the value came from the TARGET environment variable.

const MISSING_REFUSAL = "is not an existing folder";
const ENV_CLAUSE = "TARGET environment variable";
const NPX_NOTE = "comes from the TARGET environment variable";
/** The running package's version, the value the npx launcher sets as GRUGOPS_NPX_VERSION (as npx-mode.test.ts reads it). */
const NPX_RUN_VERSION = String((JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as { version?: unknown }).version);

describe("WR-01: install and --migrate refuse a target that is not an existing folder (plan 46-11)", () => {
  for (const dryRun of [false, true]) {
    it(`a stray TARGET naming a missing folder inside a repository${dryRun ? " under DRY_RUN" : ""}: exit 1, named, nothing created`, () => {
      const r = row();
      const repo = makeRepoMarker(scratch("wr01-env"));
      const missing = join(repo, "x86_64-unknown-linux-gnu");
      const before = snapshotTree(repo);
      // The relative name arrives through the TARGET environment variable, resolved against the current folder.
      const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], "x86_64-unknown-linux-gnu", r.kitHome, {
        home: r.home,
        cwd: repo,
        env: hermeticEnv(r.home, r.bin),
        dryRun,
      });
      expect(run.status, run.stdout + run.stderr).toBe(1);
      expect(run.stdout).toBe("");
      expect(run.stderr).toContain(MISSING_REFUSAL);
      expect(run.stderr).toContain(ENV_CLAUSE);
      expect(lineNamesPath(run.stderr.trim(), missing), run.stderr).toBe(true);
      expect(existsSync(missing)).toBe(false);
      expect(existsSync(r.kitHome)).toBe(false);
      expect(snapshotTree(repo)).toBe(before);
    });
  }

  it("--target naming a missing folder inside a repository: exit 1, named, no environment clause, nothing created", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("wr01-flag"));
    const missing = join(repo, "sbu");
    const before = snapshotTree(repo);
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes", "--target", missing], repo, r.kitHome, {
      home: r.home,
      env: { ...hermeticEnv(r.home, r.bin), TARGET: undefined },
    });
    expect(run.status, run.stdout + run.stderr).toBe(1);
    expect(run.stdout).toBe("");
    expect(run.stderr).toContain(MISSING_REFUSAL);
    expect(run.stderr).not.toContain("environment variable");
    expect(lineNamesPath(run.stderr.trim(), missing), run.stderr).toBe(true);
    expect(existsSync(missing)).toBe(false);
    expect(existsSync(r.kitHome)).toBe(false);
    expect(snapshotTree(repo)).toBe(before);
  });

  it("--migrate --target naming a missing folder is refused the same way", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("wr01-migrate"));
    const missing = join(repo, "missing");
    const before = snapshotTree(repo);
    const run = spawnBin(INSTALL_JS, ["--migrate", "--claude", "--yes", "--target", missing], repo, r.kitHome, {
      home: r.home,
      env: { ...hermeticEnv(r.home, r.bin), TARGET: undefined },
    });
    expect(run.status, run.stdout + run.stderr).toBe(1);
    expect(run.stdout).toBe("");
    expect(run.stderr).toContain(MISSING_REFUSAL);
    expect(existsSync(missing)).toBe(false);
    expect(existsSync(r.kitHome)).toBe(false);
    expect(snapshotTree(repo)).toBe(before);
  });

  it("--target naming an existing regular file is refused", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("wr01-file"));
    const file = join(repo, "notes.txt");
    writeFileSync(file, "user notes\n");
    const before = snapshotTree(repo);
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes", "--target", file], repo, r.kitHome, {
      home: r.home,
      env: { ...hermeticEnv(r.home, r.bin), TARGET: undefined },
    });
    expect(run.status, run.stdout + run.stderr).toBe(1);
    expect(run.stdout).toBe("");
    expect(run.stderr).toContain(MISSING_REFUSAL);
    expect(lineNamesPath(run.stderr.trim(), file), run.stderr).toBe(true);
    expect(existsSync(r.kitHome)).toBe(false);
    expect(snapshotTree(repo)).toBe(before);
  });

  it("control: --target naming an existing subfolder of a repository is still accepted", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("wr01-control"));
    const pkg = join(repo, "packages", "app");
    mkdirSync(pkg, { recursive: true });
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes", "--target", pkg], repo, r.kitHome, {
      home: r.home,
      env: { ...hermeticEnv(r.home, r.bin), TARGET: undefined },
      dryRun: true,
    });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(run.stderr).not.toContain(MISSING_REFUSAL);
    expect(run.stderr).not.toContain(REFUSAL);
  });

  // uninstall: the same existing-folder rule. D-15's exemption from the not-a-repository refusal is unchanged; this rule
  // is about the folder existing, not about `.git`.
  it("uninstall --target naming a missing folder: exit 1, named, no environment clause, nothing on stdout", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("wr01-un-flag"));
    const missing = join(repo, "sbu");
    const run = spawnBin(UNINSTALL_JS, ["--target", missing], repo, r.kitHome, {
      home: r.home,
      env: { ...hermeticEnv(r.home, r.bin), TARGET: undefined },
    });
    expect(run.status, run.stdout + run.stderr).toBe(1);
    expect(run.stdout).toBe("");
    expect(run.stdout).not.toContain("uninstall complete");
    expect(run.stderr).toContain(MISSING_REFUSAL);
    expect(run.stderr).not.toContain("environment variable");
    expect(lineNamesPath(run.stderr.trim(), missing), run.stderr).toBe(true);
    expect(existsSync(missing)).toBe(false);
  });

  it("uninstall with a stray TARGET naming a missing folder: exit 1, the environment clause", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("wr01-un-env"));
    const run = spawnBin(UNINSTALL_JS, [], "x86_64-unknown-linux-gnu", r.kitHome, { home: r.home, cwd: repo, env: hermeticEnv(r.home, r.bin) });
    expect(run.status, run.stdout + run.stderr).toBe(1);
    expect(run.stdout).toBe("");
    expect(run.stderr).toContain(MISSING_REFUSAL);
    expect(run.stderr).toContain(ENV_CLAUSE);
    expect(lineNamesPath(run.stderr.trim(), join(repo, "x86_64-unknown-linux-gnu")), run.stderr).toBe(true);
  });

  // The npx note: under npx (the launcher sets GRUGOPS_NPX_VERSION, D-09) a run whose target came from the TARGET
  // environment variable says so on stderr. A checkout run never prints it: every installer test passes TARGET through
  // the environment.
  const npxEnv = (r: Row, extra: Readonly<Record<string, string | undefined>> = {}): Readonly<Record<string, string | undefined>> => ({
    ...hermeticEnv(r.home, r.bin),
    [NPX_VERSION_ENV]: NPX_RUN_VERSION,
    ...extra,
  });
  const noteLine = (stderr: string): string | undefined => stderr.split("\n").find((l) => l.includes(NPX_NOTE));

  it("install under npx with TARGET naming an existing repository: one stderr note naming it, exit 0", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("wr01-npx-env"));
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], repo, r.kitHome, { home: r.home, env: npxEnv(r), dryRun: true });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    const line = noteLine(run.stderr);
    expect(line, run.stderr).toBeDefined();
    expect(lineNamesPath(line ?? "", repo), line).toBe(true);
    expect(run.stderr.split("\n").filter((l) => l.includes(NPX_NOTE)).length).toBe(1);
  });

  it("install under npx given --target, TARGET unset: no note", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("wr01-npx-flag"));
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes", "--target", repo], repo, r.kitHome, { home: r.home, env: npxEnv(r, { TARGET: undefined }), dryRun: true });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(run.stderr).not.toContain(NPX_NOTE);
  });

  it("a checkout run with TARGET set: no note", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("wr01-checkout-env"));
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], repo, r.kitHome, { home: r.home, env: hermeticEnv(r.home, r.bin), dryRun: true });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(run.stderr).not.toContain(NPX_NOTE);
  });

  it("uninstall under npx with TARGET naming an existing repository: the note", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("wr01-npx-un"));
    const run = spawnBin(UNINSTALL_JS, [], repo, r.kitHome, { home: r.home, env: npxEnv(r), dryRun: true });
    const line = noteLine(run.stderr);
    expect(line, run.stdout + run.stderr).toBeDefined();
    expect(lineNamesPath(line ?? "", repo), line).toBe(true);
  });

  // findRepoTop agrees with git for a start path that is not an existing folder: git cannot run there, so the answer is
  // null. Before plan 46-11 the walk went up through missing folders.
  it("findRepoTop: a missing path or a regular file inside a repository gives null; an existing subfolder gives the repository", () => {
    const repo = makeRepoMarker(scratch("wr01-detector"));
    const sub = join(repo, "sub");
    mkdirSync(sub);
    const file = join(repo, "notes.txt");
    writeFileSync(file, "user notes\n");
    expect(`missing: ${String(findRepoTop(join(repo, "missing")))}`).toBe("missing: null");
    expect(`missing, two deep: ${String(findRepoTop(join(repo, "a", "b")))}`).toBe("missing, two deep: null");
    expect(`regular file: ${String(findRepoTop(file))}`).toBe("regular file: null");
    expect(`subfolder: ${String(findRepoTop(sub))}`).toBe(`subfolder: ${repo}`);
  });
});

// ── WR-02: an install an earlier version wrote into a subfolder (plan 46-12, gap G-46-6) ─────────────────────────────
//
// Review WR-02: before phase 46 a run with no target installed into the current folder, so an older install may sit in
// `repo/sub` with no marker at `repo`. Since D-13 both binaries default to the git top level, so from `repo/sub` such an
// install was never looked at: uninstall printed `uninstall complete` and exited 0 having removed nothing, and install
// laid down a second copy at `repo` without a word. D-13 stays (the maintainer chose to warn, UAT test 6): the rules held
// here are that uninstall never reports complete over an install it did not find (a counted verify, the INCOMPLETE
// banner and exit 3), that the command it prints for that install works, and that every printed command is the
// agentCommand form. The check applies only when the target came from the walk-up.

/** The footprint an install from `repo/sub` had before phase 46: the marker at `repo/sub`, none at `repo`. */
function olderSubfolderInstall(name: string): { readonly r: Row; readonly repo: string; readonly sub: string } {
  const r = row();
  const repo = makeRepoMarker(scratch(name));
  const sub = join(repo, "sub");
  mkdirSync(sub);
  const inst = spawnBin(INSTALL_JS, ["--claude", "--yes", "--target", sub], repo, r.kitHome, {
    home: r.home,
    env: { ...hermeticEnv(r.home, r.bin), TARGET: undefined },
  });
  expect(inst.status, inst.stdout + inst.stderr).toBe(0);
  expect(existsSync(join(sub, MARKER_REL)), "premise: the older install's marker is in repo/sub").toBe(true);
  expect(existsSync(join(repo, MARKER_REL)), "premise: there is no marker at repo").toBe(false);
  return { r, repo, sub };
}
/** The `verify` lines of a run that name `folder`'s install marker. */
const verifyLinesNaming = (stdout: string, folder: string): string[] =>
  stdout.split("\n").filter((l) => /^ {2}verify\s/.test(l) && lineNamesPath(l, join(folder, MARKER_REL)));
/** A walk-up run from `cwd`: no --target, TARGET unset. */
const walkUpEnv = (r: Row, extra: Readonly<Record<string, string | undefined>> = {}): Readonly<Record<string, string | undefined>> => ({
  ...hermeticEnv(r.home, r.bin),
  TARGET: undefined,
  ...extra,
});

/** The words of a printed command after its leading NAME=value assignments, as shellWords reads its quoting. */
const commandWords = (command: string): string[] => {
  const words = shellWords(command);
  let i = 0;
  while (i < words.length && /^[A-Z_][A-Z0-9_]*=/.test(words[i] ?? "")) i++;
  return words.slice(i);
};
/**
 * Whether a printed command runs `node <dir>/<binary> --target <folder>`, read word by word (Phase 50, W50-T027). The
 * text was matched before (`uninstall.js --target`, lineNamesPath): on Windows the script and the target are quoted
 * words, so a quote stood between the file name and `--target` and after the path, and the text never matched.
 */
const runsWithTarget = (command: string, binary: "install.js" | "uninstall.js", folder: string): boolean => {
  const w = commandWords(command);
  return w[0] === "node" && basename(w[1] ?? "") === binary && w[2] === "--target" && w[3] !== undefined && pathText(w[3]) === pathText(folder);
};

/** Every agent flag (agentFlag of each HOST_TOOLS row) that a printed command holds as a word, in registry order. */
const agentFlagsIn = (command: string): string[] => {
  const words = command.split(/\s+/);
  return HOST_TOOLS.map(agentFlag).filter((f) => words.includes(f));
};

describe("WR-02: uninstall does not report complete over an install in a subfolder it did not act on (plan 46-12)", () => {
  for (const dryRun of [false, true]) {
    it(`from repo/sub with no target${dryRun ? " under DRY_RUN" : ""}: a verify line names repo/sub and its uninstall command, INCOMPLETE, exit 3, repo/sub untouched`, () => {
      const { r, sub } = olderSubfolderInstall(`wr02-un${dryRun ? "-dry" : ""}`);
      const before = snapshotTree(sub);
      const run = spawnBin(UNINSTALL_JS, [], sub, r.kitHome, { home: r.home, cwd: sub, env: walkUpEnv(r), dryRun });
      expect(run.status, run.stdout + run.stderr).toBe(3);
      expect(run.stdout).toContain("uninstall INCOMPLETE");
      expect(run.stdout).not.toContain("== uninstall complete");
      if (dryRun) expect(run.stdout).toContain("(DRY_RUN — nothing changed)");
      const lines = verifyLinesNaming(run.stdout, sub);
      expect(lines.length, run.stdout).toBe(1);
      expect(runsWithTarget(printedCommand(lines[0]), "uninstall.js", sub), lines[0]).toBe(true);
      expect(existsSync(join(sub, MARKER_REL))).toBe(true);
      expect(snapshotTree(sub)).toBe(before);
    });
  }

  it("the uninstall command that verify line prints, run as printed, removes the install in repo/sub and exits 0", () => {
    const { r, sub } = olderSubfolderInstall("wr02-remedy");
    const run = spawnBin(UNINSTALL_JS, [], sub, r.kitHome, { home: r.home, cwd: sub, env: walkUpEnv(r) });
    expect(run.status, run.stdout + run.stderr).toBe(3);
    const lines = verifyLinesNaming(run.stdout, sub);
    expect(lines.length, run.stdout).toBe(1);
    const ran = runPrintedCommand(lines[0], { home: r.home, timeoutMs: 180_000 });
    expect(ran.status, ran.stdout + ran.stderr).toBe(0);
    expect(existsSync(join(sub, MARKER_REL)), ran.stdout).toBe(false);
    expect(ran.premise.conflictingTargetEmpty).toBe(true);
  });

  // Review IN-14 (plan 46-16, UAT gap G-46-4): the command printed for the install in repo/sub names no agent flag, as
  // install's warning does, because an uninstall with no agent flag removes every agent that install records. Built from
  // this run's agents, `uninstall --codex` printed a --codex command that, run, left repo/sub's Claude Code install in
  // place. The arguments are written as literals at the spawn site, so the agent-flag census sees each flag.
  it("IN-14: uninstall --claude from repo/sub: the printed command names no agent flag", () => {
    const { r, sub } = olderSubfolderInstall("in14-un-claude");
    const run = spawnBin(UNINSTALL_JS, ["--claude"], sub, r.kitHome, { home: r.home, cwd: sub, env: walkUpEnv(r) });
    expect(run.status, run.stdout + run.stderr).toBe(3);
    const lines = verifyLinesNaming(run.stdout, sub);
    expect(lines.length, run.stdout).toBe(1);
    expect(agentFlagsIn(printedCommand(lines[0])).join(" "), lines[0]).toBe("");
  });

  it("IN-14: uninstall --codex from repo/sub under DRY_RUN (a Claude Code install there): the printed command names no agent flag and, run as printed, removes that install and exits 0", () => {
    const { r, sub } = olderSubfolderInstall("in14-un-codex");
    const run = spawnBin(UNINSTALL_JS, ["--codex"], sub, r.kitHome, { home: r.home, cwd: sub, env: walkUpEnv(r), dryRun: true });
    expect(run.status, run.stdout + run.stderr).toBe(3);
    const lines = verifyLinesNaming(run.stdout, sub);
    expect(lines.length, run.stdout).toBe(1);
    const command = printedCommand(lines[0]);
    expect(runsWithTarget(command, "uninstall.js", sub), command).toBe(true);
    expect(existsSync(join(sub, MARKER_REL)), "premise: the dry run left repo/sub's marker").toBe(true);
    // Run first, so a command that removes nothing fails on the marker the review reported, not only on the flag.
    const ran = runPrintedCommand(lines[0], { home: r.home, timeoutMs: 180_000 });
    expect(ran.status, ran.stdout + ran.stderr).toBe(0);
    expect(existsSync(join(sub, MARKER_REL)), `${command} | ${ran.stdout.split("\n").join(" | ")}`).toBe(false);
    expect(agentFlagsIn(command).join(" "), command).toBe("");
  });

  it("IN-14: under npx, the command printed for repo/sub is the npx grugops@<version> uninstall form and names no agent flag", () => {
    const { r, sub } = olderSubfolderInstall("in14-un-npx");
    const run = spawnBin(UNINSTALL_JS, ["--codex"], sub, r.kitHome, {
      home: r.home,
      cwd: sub,
      env: walkUpEnv(r, { [NPX_VERSION_ENV]: NPX_RUN_VERSION }),
      dryRun: true,
    });
    expect(run.status, run.stdout + run.stderr).toBe(3);
    const lines = verifyLinesNaming(run.stdout, sub);
    expect(lines.length, run.stdout).toBe(1);
    // printedCommand reads only the `node <script>` form, so the npx command is the line's one backtick span.
    const command = /`([^`]*)`/.exec(lines[0])?.[1] ?? "";
    expect(command).toContain(`npx grugops@${NPX_RUN_VERSION} uninstall --target `);
    const npxWords = commandWords(command);
    expect(npxWords.slice(0, 4), command).toEqual(["npx", `grugops@${NPX_RUN_VERSION}`, "uninstall", "--target"]);
    expect(pathText(npxWords[4] ?? ""), command).toBe(pathText(sub));
    expect(command).not.toMatch(/\/(un)?install\.js\b/);
    expect(agentFlagsIn(command).join(" "), command).toBe("");
  });

  it("control: uninstall --target <repo> from repo/sub (a named target) prints no verify line about repo/sub", () => {
    const { r, repo, sub } = olderSubfolderInstall("wr02-un-named");
    const run = spawnBin(UNINSTALL_JS, ["--target", repo], repo, r.kitHome, { home: r.home, cwd: sub, env: walkUpEnv(r) });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(verifyLinesNaming(run.stdout, sub)).toEqual([]);
    expect(run.stdout).toContain("== uninstall complete");
    expect(existsSync(join(sub, MARKER_REL))).toBe(true);
  });

  it("markerFoldersBelowTop: the folders from the start up to, not including, the top level that hold the entry, nearest first", () => {
    const repo = makeRepoMarker(scratch("wr02-helper"));
    const sub = join(repo, "sub");
    const deep = join(sub, "deep");
    mkdirSync(deep, { recursive: true });
    mkdirSync(join(sub, ".grugops"));
    writeFileSync(join(sub, MARKER_REL), "{}\n");
    mkdirSync(join(repo, ".grugops"));
    writeFileSync(join(repo, MARKER_REL), "{}\n");
    expect(markerFoldersBelowTop(deep, MARKER_REL)).toEqual([sub]);
    expect(markerFoldersBelowTop(sub, MARKER_REL)).toEqual([sub]);
    expect(markerFoldersBelowTop(repo, MARKER_REL)).toEqual([]);
    const outside = scratch("wr02-helper-outside");
    mkdirSync(join(outside, ".grugops"));
    writeFileSync(join(outside, MARKER_REL), "{}\n");
    expect(markerFoldersBelowTop(outside, MARKER_REL)).toEqual([]);
  });
});

/** The stderr lines of a run that warn about `folder`'s install marker. */
const warningLinesNaming = (stderr: string, folder: string): string[] =>
  stderr.split("\n").filter((l) => l.startsWith("warning:") && lineNamesPath(l, join(folder, MARKER_REL)));
/** Whether a printed command (a backtick span of `line`) names `binary` with `--target <folder>`. */
const namesCommandFor = (line: string, binary: "install.js" | "uninstall.js", folder: string): boolean =>
  printedCommands(line).some((c) => runsWithTarget(c, binary, folder));

describe("WR-02: install warns about an install in a subfolder, and keeps the top level as the target (plan 46-12)", () => {
  for (const dryRun of [true, false]) {
    it(`install --claude --yes from repo/sub${dryRun ? " under DRY_RUN" : ""}: target repo, one stderr warning naming repo/sub with its install and uninstall commands`, () => {
      const { r, repo, sub } = olderSubfolderInstall(`wr02-in${dryRun ? "-dry" : ""}`);
      const before = snapshotTree(sub);
      const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], sub, r.kitHome, { home: r.home, cwd: sub, env: walkUpEnv(r), dryRun });
      expect(run.status, run.stdout + run.stderr).toBe(0);
      const targetLines = run.stdout.split("\n").filter((l) => l.startsWith("target:"));
      expect(targetLines.length, run.stdout).toBe(1);
      expect(lineNamesPath(targetLines[0], repo), targetLines[0]).toBe(true);
      const lines = warningLinesNaming(run.stderr, sub);
      expect(lines.length, run.stderr).toBe(1);
      expect(namesCommandFor(lines[0], "install.js", sub), lines[0]).toBe(true);
      expect(namesCommandFor(lines[0], "uninstall.js", sub), lines[0]).toBe(true);
      expect(snapshotTree(sub)).toBe(before);
      if (!dryRun) expect(existsSync(join(repo, MARKER_REL)), run.stdout).toBe(true);
    });
  }

  it("the install command that warning prints, run as printed, exits 0 with its target at repo/sub", () => {
    const { r, sub } = olderSubfolderInstall("wr02-in-remedy");
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], sub, r.kitHome, { home: r.home, cwd: sub, env: walkUpEnv(r), dryRun: true });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    const lines = warningLinesNaming(run.stderr, sub);
    expect(lines.length, run.stderr).toBe(1);
    const install = printedCommands(lines[0]).find((c) => runsWithTarget(c, "install.js", sub));
    expect(install, lines[0]).toBeDefined();
    const ran = runPrintedCommand("`" + (install ?? "") + "`", { home: r.home, timeoutMs: 180_000 });
    expect(ran.status, ran.stdout + ran.stderr).toBe(0);
    const targetLines = ran.stdout.split("\n").filter((l) => l.startsWith("target:"));
    expect(targetLines.length, ran.stdout).toBe(1);
    expect(lineNamesPath(targetLines[0], sub), targetLines[0]).toBe(true);
    expect(ran.premise.conflictingTargetEmpty).toBe(true);
  });

  // The arguments are written as literals at the spawn site, so the agent-flag census sees the mode flag each one names.
  for (const mode of ["check", "prune-old-kit", "migrate"] as const) {
    it(`install.js --${mode} from repo/sub: the same warning on stderr`, () => {
      const { r, sub } = olderSubfolderInstall(`wr02-mode-${mode}`);
      const run = spawnBin(
        INSTALL_JS,
        mode === "check" ? ["--check"] : mode === "prune-old-kit" ? ["--prune-old-kit"] : ["--migrate", "--claude", "--yes"],
        sub,
        r.kitHome,
        { home: r.home, cwd: sub, env: walkUpEnv(r), dryRun: true },
      );
      const lines = warningLinesNaming(run.stderr, sub);
      expect(lines.length, run.stdout + run.stderr).toBe(1);
      expect(namesCommandFor(lines[0], "install.js", sub), lines[0]).toBe(true);
      expect(namesCommandFor(lines[0], "uninstall.js", sub), lines[0]).toBe(true);
    });
  }

  it("install.js --update from repo/sub: no warning", () => {
    const { r, sub } = olderSubfolderInstall("wr02-update");
    const run = spawnBin(INSTALL_JS, ["--update"], sub, r.kitHome, { home: r.home, cwd: sub, env: walkUpEnv(r), dryRun: true });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(warningLinesNaming(run.stderr, sub)).toEqual([]);
  });

  it("markers at both repo and repo/sub: uninstall from repo/sub removes the install at repo, warns about repo/sub, exit 0", () => {
    const { r, repo, sub } = olderSubfolderInstall("wr02-both");
    const top = spawnBin(INSTALL_JS, ["--claude", "--yes", "--target", repo], repo, r.kitHome, { home: r.home, env: walkUpEnv(r) });
    expect(top.status, top.stdout + top.stderr).toBe(0);
    expect(existsSync(join(repo, MARKER_REL))).toBe(true);
    const run = spawnBin(UNINSTALL_JS, [], sub, r.kitHome, { home: r.home, cwd: sub, env: walkUpEnv(r) });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(existsSync(join(repo, MARKER_REL)), run.stdout).toBe(false);
    expect(existsSync(join(sub, MARKER_REL)), run.stdout).toBe(true);
    expect(verifyLinesNaming(run.stdout, sub)).toEqual([]);
    const lines = warningLinesNaming(run.stderr, sub);
    expect(lines.length, run.stderr).toBe(1);
    expect(namesCommandFor(lines[0], "uninstall.js", sub), lines[0]).toBe(true);
  });

  it("IN-14: markers at both repo and repo/sub: uninstall --claude from repo/sub warns with a command that names no agent flag and, run as printed, removes repo/sub's install and exits 0", () => {
    const { r, repo, sub } = olderSubfolderInstall("in14-both");
    const top = spawnBin(INSTALL_JS, ["--claude", "--yes", "--target", repo], repo, r.kitHome, { home: r.home, env: walkUpEnv(r) });
    expect(top.status, top.stdout + top.stderr).toBe(0);
    const run = spawnBin(UNINSTALL_JS, ["--claude"], sub, r.kitHome, { home: r.home, cwd: sub, env: walkUpEnv(r) });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(existsSync(join(repo, MARKER_REL)), run.stdout).toBe(false);
    expect(existsSync(join(sub, MARKER_REL)), run.stdout).toBe(true);
    const lines = warningLinesNaming(run.stderr, sub);
    expect(lines.length, run.stderr).toBe(1);
    const uninstall = printedCommands(lines[0]).find((c) => runsWithTarget(c, "uninstall.js", sub));
    expect(uninstall, lines[0]).toBeDefined();
    expect(agentFlagsIn(uninstall ?? "").join(" "), lines[0]).toBe("");
    const ran = runPrintedCommand("`" + (uninstall ?? "") + "`", { home: r.home, timeoutMs: 180_000 });
    expect(ran.status, ran.stdout + ran.stderr).toBe(0);
    expect(existsSync(join(sub, MARKER_REL)), ran.stdout).toBe(false);
  });

  it("control: install --claude --yes --target <repo> from repo/sub (a named target) prints no warning", () => {
    const { r, repo, sub } = olderSubfolderInstall("wr02-in-named");
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes", "--target", repo], repo, r.kitHome, { home: r.home, cwd: sub, env: walkUpEnv(r), dryRun: true });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(warningLinesNaming(run.stderr, sub)).toEqual([]);
  });

  it("control: no marker in any folder below the top level, so no warning (the D-13 tracer case)", () => {
    const r = row();
    const repo = makeRepoMarker(scratch("wr02-none"));
    const sub = join(repo, "sub");
    mkdirSync(sub);
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], sub, r.kitHome, { home: r.home, cwd: sub, env: walkUpEnv(r), dryRun: true });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(run.stderr.split("\n").filter((l) => l.startsWith("warning:"))).toEqual([]);
  });

  it("under npx, the warning's commands are the npx grugops@<version> form", () => {
    const { r, sub } = olderSubfolderInstall("wr02-npx");
    const run = spawnBin(INSTALL_JS, ["--claude", "--yes"], sub, r.kitHome, {
      home: r.home,
      cwd: sub,
      env: walkUpEnv(r, { [NPX_VERSION_ENV]: NPX_RUN_VERSION }),
      dryRun: true,
    });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    const lines = warningLinesNaming(run.stderr, sub);
    expect(lines.length, run.stderr).toBe(1);
    expect(lines[0]).toContain(`npx grugops@${NPX_RUN_VERSION} --target `);
    expect(lines[0]).toContain(`npx grugops@${NPX_RUN_VERSION} uninstall --target `);
    expect(lines[0]).not.toMatch(/\/(un)?install\.js\b/);
  });
});

// ── the git-equivalence table (D-13) ───────────────────────────────────────────────────────────────────────────────

const GIT_HOME = scratch("git-home");
const GIT_GLOBAL = join(GIT_HOME, "gitconfig");
writeFileSync(GIT_GLOBAL, "");
/** The test process's environment with every GIT_* variable removed and a scratch, empty global config. */
function gitEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {};
  for (const [k, v] of Object.entries(process.env)) if (!k.startsWith("GIT_")) env[k] = v;
  env.GIT_CONFIG_GLOBAL = GIT_GLOBAL;
  env.GIT_CONFIG_NOSYSTEM = "1";
  return env;
}
const GIT_CFG = ["-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "init.defaultBranch=main", "-c", "protocol.file.allow=always"];
function git(cwd: string, ...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync("git", [...GIT_CFG, ...args], { cwd, encoding: "utf8", env: gitEnv() });
  if (r.error) throw new Error(`git could not be run (the equivalence table needs real git on PATH): ${r.error.message}`);
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}
function mustGit(cwd: string, ...args: string[]): void {
  const r = git(cwd, ...args);
  if (r.status !== 0) throw new Error(`git ${args.join(" ")} failed in ${cwd}: ${r.stderr}`);
}
// Both answers by the installer's own real path (user-file.ts realTargetPath, realpathSync.native), Phase 50 W50-T027:
// on Windows realpathSync keeps the 8.3 short name the runner's temp directory is reached by (RUNNER~1), while git
// answers the long name (runneradmin), so the JS realpath of the two named one directory in two spellings.
/** git's answer: the real path of `git rev-parse --show-toplevel`, or null on a non-zero exit. */
function gitTop(dir: string): string | null {
  const r = git(dir, "rev-parse", "--show-toplevel");
  return r.status === 0 ? realTargetPath(r.stdout.trim()) : null;
}
/** findRepoTop's answer by real path. */
function ourTop(dir: string): string | null {
  const top = findRepoTop(dir);
  return top === null ? null : realTargetPath(top);
}

describe("findRepoTop agrees with git rev-parse --show-toplevel (D-13, plan 46-02 decision option-a)", () => {
  it("eight rows: plain, subfolder, linked worktree, submodule, nested, inside .git, bare, plain folder", () => {
    const base = scratch("git-table");
    const repo = join(base, "repo");
    mkdirSync(repo);
    mustGit(repo, "init", "-q");
    mustGit(repo, "commit", "-q", "--allow-empty", "-m", "first");
    const sub = join(repo, "sub", "deeper");
    mkdirSync(sub, { recursive: true });

    const wt = join(base, "wt");
    mustGit(repo, "worktree", "add", "-q", wt);

    const modSrc = join(base, "mod-src");
    mkdirSync(modSrc);
    mustGit(modSrc, "init", "-q");
    mustGit(modSrc, "commit", "-q", "--allow-empty", "-m", "mod");
    mustGit(repo, "submodule", "add", "-q", modSrc, "mod");
    const mod = join(repo, "mod");

    const nested = join(repo, "nested");
    mkdirSync(nested);
    mustGit(nested, "init", "-q");
    const nestedSub = join(nested, "inner");
    mkdirSync(nestedSub);

    const bare = join(base, "bare.git");
    mustGit(base, "init", "-q", "--bare", bare);

    const plain = join(base, "plain");
    mkdirSync(plain);

    const rows: readonly [string, string, boolean][] = [
      ["plain repository", repo, true],
      ["subfolder", sub, true],
      ["linked worktree", wt, true],
      ["submodule", mod, true],
      ["nested repository", nestedSub, true],
      ["the repository's .git folder", join(repo, ".git"), false],
      ["bare repository", bare, false],
      ["plain folder", plain, false],
    ];
    const seen: string[] = [];
    for (const [label, dir, hasTop] of rows) {
      const g = gitTop(dir);
      const o = ourTop(dir);
      expect(`${label}: git ${g === null ? "none" : "top"}`).toBe(`${label}: git ${hasTop ? "top" : "none"}`);
      expect(`${label}: ${o === null ? "null" : pathText(o)}`).toBe(`${label}: ${g === null ? "null" : pathText(g)}`);
      seen.push(label);
    }
    expect(seen.length).toBe(8);
  });
});
