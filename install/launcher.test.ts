// install/launcher.test.ts — the npm bin's contract (phase 46, plan 46-04, D-08, D-09).
//
// install/grugops.js is copied with its import closure (scripts/js-import-closure.js jsImportClosure, which follows the
// launcher's `await import(...)` calls as well as its one static import) into a scratch package whose
// install/install.js and install/uninstall.js are stubs. Each stub appends one JSON line with its argv,
// GRUGOPS_SRC and GRUGOPS_NPX_VERSION to the file STUB_OUT names, then exits with STUB_EXIT, or kills itself with
// STUB_SIGNAL. The cases pin the dispatch (a first argument of `uninstall` goes to uninstall.js with the rest, every
// other argument list to install.js unchanged), the two environment entries (always the package's own, overriding
// exported values), the exit and signal pass-through, the refusal over an unusable package.json, and that the launcher
// writes no file.

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { REPO_ROOT, pathText, snapshotTree } from "./installer-paths.test-support.js";
import { jsImportClosure } from "../scripts/js-import-closure.js";
import { NPX_VERSION_ENV } from "./npx-marker.js";
import { formatSkipEntry, hostCapabilityOrSkip } from "../scripts/check-platform-shapes.js";

/**
 * W50-T090: why a child cannot end by a signal here, or null when it can; measured once by the platform-shape corpus's
 * `signal-terminated child` capability, not read off the platform name (Windows has no POSIX signal delivery: a child
 * that signals itself ends with an exit status and no signal).
 */
const SIGNAL_SKIP: string | null = (() => {
  const s = hostCapabilityOrSkip("signal-terminated child", "install/launcher.test.ts: a child killed by SIGTERM");
  return s === null ? null : `W50-T090: ${formatSkipEntry(s)}`;
})();
const LAUNCHER_REL = "install/grugops.js";
const VERSION = "9.9.9-test";
const STUB = `import { appendFileSync } from "node:fs";
appendFileSync(process.env.STUB_OUT, JSON.stringify({
  script: import.meta.filename.endsWith("uninstall.js") ? "uninstall" : "install",
  argv: process.argv.slice(2),
  src: process.env.GRUGOPS_SRC,
  npx: process.env.${NPX_VERSION_ENV},
}) + "\\n");
if (process.env.STUB_SIGNAL) process.kill(process.pid, process.env.STUB_SIGNAL);
process.exit(Number(process.env.STUB_EXIT ?? 0));
`;

let SCRATCH = "";
beforeAll(() => {
  SCRATCH = realpathSync(mkdtempSync(join(tmpdir(), "grugops-launcher-")));
});
afterAll(() => {
  if (SCRATCH !== "") rmSync(SCRATCH, { recursive: true, force: true });
});

let packageSeq = 0;
/** A scratch package: the launcher's import closure, a package.json (unless `pkgJson` is null) and the two stubs. */
function makePackage(pkgJson: string | null = JSON.stringify({ name: "grugops", version: VERSION, type: "module" })): string {
  const root = join(SCRATCH, `pkg-${++packageSeq}`);
  for (const rel of jsImportClosure(REPO_ROOT, LAUNCHER_REL)) {
    mkdirSync(join(root, dirname(rel)), { recursive: true });
    cpSync(join(REPO_ROOT, rel), join(root, rel));
  }
  if (pkgJson !== null) writeFileSync(join(root, "package.json"), pkgJson);
  writeFileSync(join(root, "install", "install.js"), STUB);
  writeFileSync(join(root, "install", "uninstall.js"), STUB);
  return root;
}

interface StubRecord {
  script: "install" | "uninstall";
  argv: string[];
  src: string;
  npx: string;
}
interface LauncherRun {
  status: number | null;
  signal: NodeJS.Signals | null;
  stderr: string;
  records: StubRecord[];
}

/** Run the scratch package's launcher with `args`; `env` entries are added to (or, when undefined, removed from) the parent's. */
function runLauncher(root: string, args: readonly string[], env: Record<string, string | undefined> = {}): LauncherRun {
  const out = join(SCRATCH, `out-${++packageSeq}.jsonl`);
  const childEnv: NodeJS.ProcessEnv = { ...process.env, STUB_OUT: out };
  delete childEnv.STUB_EXIT;
  delete childEnv.STUB_SIGNAL;
  for (const [k, v] of Object.entries(env)) {
    if (v === undefined) delete childEnv[k];
    else childEnv[k] = v;
  }
  const r = spawnSync(process.execPath, [join(root, LAUNCHER_REL), ...args], { encoding: "utf8", env: childEnv, cwd: SCRATCH });
  const records = existsSync(out)
    ? readFileSync(out, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as StubRecord)
    : [];
  return { status: r.status, signal: r.signal, stderr: r.stderr ?? "", records };
}

describe("the launcher's dispatch (D-08)", () => {
  it("the import closure holds the launcher's dynamic imports", () => {
    expect(jsImportClosure(REPO_ROOT, LAUNCHER_REL)).toEqual(
      expect.arrayContaining(["install/grugops.js", "install/node-floor.js", "install/npx-marker.js", "install/user-file.js"]),
    );
  });

  it("`--claude --dry-run` reaches install.js as exactly those two arguments", () => {
    const r = runLauncher(makePackage(), ["--claude", "--dry-run"]);
    expect(r.status, r.stderr).toBe(0);
    expect(r.records.map((x) => [x.script, x.argv])).toEqual([["install", ["--claude", "--dry-run"]]]);
  });

  it("`uninstall --codex --dry-run` reaches uninstall.js as `--codex --dry-run`", () => {
    const r = runLauncher(makePackage(), ["uninstall", "--codex", "--dry-run"]);
    expect(r.status, r.stderr).toBe(0);
    expect(r.records.map((x) => [x.script, x.argv])).toEqual([["uninstall", ["--codex", "--dry-run"]]]);
  });

  it("`--check uninstall` reaches install.js unchanged (only a FIRST argument of `uninstall` dispatches)", () => {
    const r = runLauncher(makePackage(), ["--check", "uninstall"]);
    expect(r.status, r.stderr).toBe(0);
    expect(r.records.map((x) => [x.script, x.argv])).toEqual([["install", ["--check", "uninstall"]]]);
  });
});

describe("the launcher's environment for the child (D-09)", () => {
  it("GRUGOPS_SRC is the package root and the npx marker is the package version", () => {
    const root = makePackage();
    const r = runLauncher(root, ["--claude"], { GRUGOPS_SRC: undefined, [NPX_VERSION_ENV]: undefined });
    expect(r.status, r.stderr).toBe(0);
    expect(r.records).toHaveLength(1);
    // The launcher hands the child the package root in the installer's one spelling (canonicalPathSpelling, through
    // pathText): forward slashes on Windows (Phase 50, W50-T014).
    expect(r.records[0].src).toBe(pathText(root));
    expect(r.records[0].npx).toBe(VERSION);
  });

  it("exported GRUGOPS_SRC and GRUGOPS_NPX_VERSION are overridden", () => {
    const root = makePackage();
    const r = runLauncher(root, ["uninstall"], { GRUGOPS_SRC: "/elsewhere", [NPX_VERSION_ENV]: "0.0.0" });
    expect(r.status, r.stderr).toBe(0);
    expect(r.records).toHaveLength(1);
    expect(r.records[0].src).toBe(pathText(root));
    expect(r.records[0].npx).toBe(VERSION);
  });
});

describe("the launcher's exit (D-08)", () => {
  it("a child exiting 3 makes the launcher exit 3", () => {
    const r = runLauncher(makePackage(), ["--claude"], { STUB_EXIT: "3" });
    expect(r.records).toHaveLength(1);
    expect(r.status).toBe(3);
  });

  if (SIGNAL_SKIP !== null) {
    process.stdout.write(`SKIP launcher SIGTERM case: ${SIGNAL_SKIP}\n`);
  }
  it.skipIf(SIGNAL_SKIP !== null)("a child killed by SIGTERM makes the launcher end by SIGTERM", () => {
    const r = runLauncher(makePackage(), ["--claude"], { STUB_SIGNAL: "SIGTERM" });
    expect(r.records).toHaveLength(1);
    expect(r.status).toBeNull();
    expect(r.signal).toBe("SIGTERM");
  });

  it("the launcher writes no file of its own", () => {
    const root = makePackage();
    const before = snapshotTree(root);
    const r = runLauncher(root, ["--claude"]);
    expect(r.status, r.stderr).toBe(0);
    expect(r.records).toHaveLength(1);
    expect(snapshotTree(root)).toBe(before);
  });
});

describe("the launcher refuses an unusable package.json and starts no child", () => {
  const cases: ReadonlyArray<readonly [string, (root: string) => void, string | null]> = [
    ["no version", () => undefined, JSON.stringify({ name: "grugops", type: "module" })],
    ["a name other than grugops", () => undefined, JSON.stringify({ name: "other", version: VERSION, type: "module" })],
    ["a version that is not SemVer", () => undefined, JSON.stringify({ name: "grugops", version: "latest", type: "module" })],
    // With package.json a directory there is no `type: module` to read, so Node loads the copied modules by its
    // module-syntax detection, on by default since Node 22.7 (CI's `node-version: 22` takes the latest 22.x).
    ["a directory", (root) => mkdirSync(join(root, "package.json")), null],
  ];
  for (const [label, plant, pkgJson] of cases) {
    it(`package.json with ${label}: exit 1, one sentence, no child`, () => {
      const root = makePackage(pkgJson);
      plant(root);
      const r = runLauncher(root, ["--claude"]);
      expect(r.status).toBe(1);
      expect(r.stderr).toMatch(/^grugops: cannot read the package version from .+package\.json \(.+\); the package is incomplete\. Nothing was written\.\n$/);
      expect(r.records).toEqual([]);
    });
  }
});
