// run-bounded.test.ts — the host bounded runner against its COMMITTED .js (phase 49, plan 49-01, BOUND-01, BOUND-02,
// D-01..D-07).
//
// Every run uses the committed run-bounded.js copied alone into a scratch directory beside only a package.json (the
// hostCopy pattern of claim.test.ts), so the file is proven to need nothing but `node:` builtins. Each command it
// bounds is `process.execPath -e <script>`, so no PATH lookup is needed. Every working directory is a scratch
// directory, never this repository, so this repository's own .grugops config never applies. The grammar itself is
// pinned by unit cases in scripts/bounded-run-model.test.ts.

import { afterAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const HERE = import.meta.dirname;
const RUN_BOUNDED_JS = join(HERE, "run-bounded.js");

const tmpRoots: string[] = [];
/** Pids a case started that must not outlive the suite, even when a case fails. */
const leftovers: number[] = [];
afterAll(() => {
  for (const pid of leftovers) {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      // already gone, which is the expected state
    }
  }
  for (const d of tmpRoots) rmSync(d, { recursive: true, force: true });
});

function mkTmp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  tmpRoots.push(d);
  return d;
}

/** The committed .js, copied alone into an empty directory beside only a package.json. */
function hostCopy(): string {
  const host = mkTmp("grugops-run-bounded-host-");
  const js = join(host, "run-bounded.js");
  copyFileSync(RUN_BOUNDED_JS, js);
  writeFileSync(join(host, "package.json"), '{"type":"module"}\n');
  return js;
}

const HOST_JS = hostCopy();

interface Ran {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
  readonly ms: number;
}

/** The host copy run in `cwd` with `args`, bounded by the test itself. */
function run(cwd: string, args: readonly string[], env: NodeJS.ProcessEnv = process.env): Ran {
  const start = Date.now();
  const r = spawnSync(process.execPath, [HOST_JS, ...args], { encoding: "utf8", cwd, env, timeout: 30_000 });
  expect(r.error, "run-bounded did not finish in bounded time").toBeUndefined();
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "", ms: Date.now() - start };
}

/** The stderr lines of a run, in order. */
function lines(r: Ran): string[] {
  return r.stderr.split("\n").filter((l) => l !== "");
}

/** True while `pid` names a live process this user may signal. */
function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code !== "ESRCH";
  }
}

/** Wait until `pid` is gone, up to `ms`. */
async function goneWithin(pid: number, ms: number): Promise<boolean> {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (!alive(pid)) return true;
    await new Promise((r) => setTimeout(r, 50));
  }
  return !alive(pid);
}

const NEVER_ENDS = "setInterval(() => {}, 1000)";

describe("the time limit stops the whole tree (BOUND-01, D-01, D-07)", () => {
  it("--time 2 on a command that never ends exits 124 with the named last line, within 10 s", () => {
    const cwd = mkTmp("grugops-run-bounded-cwd-");
    const r = run(cwd, ["--time", "2", "--", process.execPath, "-e", NEVER_ENDS]);
    expect(r.status, r.stderr).toBe(124);
    expect(r.stdout).toBe("");
    const out = lines(r);
    expect(out[0]).toMatch(/^run-bounded: time 2 s enforced; memory/);
    expect(out[out.length - 1]).toBe("run-bounded: stopped at time limit 2 s (process tree killed)");
    expect(r.ms).toBeGreaterThanOrEqual(1900);
    expect(r.ms).toBeLessThan(10_000);
  });

  it("a grandchild the command started is gone after the stop (the group is killed, nothing by name)", async () => {
    const cwd = mkTmp("grugops-run-bounded-tree-");
    const pidFile = join(cwd, "grandchild.pid");
    const script =
      "const { spawn } = require('node:child_process');" +
      `const g = spawn(process.execPath, ['-e', ${JSON.stringify(NEVER_ENDS)}], { stdio: 'ignore' });` +
      "require('node:fs').writeFileSync(process.env.PID_FILE, String(g.pid));" +
      NEVER_ENDS;
    const r = run(cwd, ["--time", "2", "--", process.execPath, "-e", script], { ...process.env, PID_FILE: pidFile });
    expect(r.status, r.stderr).toBe(124);
    expect(existsSync(pidFile), "PREMISE: the grandchild started and wrote its pid").toBe(true);
    const pid = Number(readFileSync(pidFile, "utf8"));
    leftovers.push(pid);
    expect(Number.isSafeInteger(pid) && pid > 1, "PREMISE: a real pid").toBe(true);
    expect(await goneWithin(pid, 3000), `grandchild ${pid} still runs after the time stop`).toBe(true);
  });
});

describe("no limit fired: the command's own code passes through (D-07)", () => {
  it("process.exit(3) gives exit 3 and a finished line", () => {
    const cwd = mkTmp("grugops-run-bounded-pass-");
    const r = run(cwd, ["--", process.execPath, "-e", "process.exit(3)"]);
    expect(r.status, r.stderr).toBe(3);
    const out = lines(r);
    expect(out[0]).toMatch(/^run-bounded: time 600 s enforced; memory/);
    expect(out[out.length - 1]).toBe("run-bounded: finished with exit 3");
  });

  it("the command's stdout is the caller's, untouched", () => {
    const cwd = mkTmp("grugops-run-bounded-stdout-");
    const r = run(cwd, ["--", process.execPath, "-e", "process.stdout.write('probe output\\n')"]);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toBe("probe output\n");
  });

  it("a command that is not found is exit 127", () => {
    const cwd = mkTmp("grugops-run-bounded-enoent-");
    const r = run(cwd, ["--", join(cwd, "no-such-command")]);
    expect(r.status, r.stderr).toBe(127);
  });

  it("arguments reach the command as an array, never joined into a shell string", () => {
    const cwd = mkTmp("grugops-run-bounded-argv-");
    const marker = join(cwd, "injected");
    const r = run(cwd, [
      "--",
      process.execPath,
      "-e",
      "process.stdout.write(JSON.stringify(process.argv.slice(1)))",
      `x; touch ${marker}`,
      "$(id)",
    ]);
    expect(r.status, r.stderr).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual([`x; touch ${marker}`, "$(id)"]);
    expect(existsSync(marker), "no shell ran the argument").toBe(false);
  });
});

describe("refusals start nothing and exit 125 (D-02)", () => {
  /** A command that leaves a marker file when it runs, so a refusal can be shown to have started nothing. */
  function markerCommand(cwd: string): { readonly marker: string; readonly argv: readonly string[] } {
    const marker = join(cwd, "ran");
    return { marker, argv: [process.execPath, "-e", `require('node:fs').writeFileSync(${JSON.stringify(marker)}, 'x')`] };
  }

  it("--time 3601 is refused naming bounded_run.time_ceiling_seconds, and the command never starts", () => {
    const cwd = mkTmp("grugops-run-bounded-ceiling-");
    const { marker, argv } = markerCommand(cwd);
    const r = run(cwd, ["--time", "3601", "--", ...argv]);
    expect(r.status, r.stderr).toBe(125);
    expect(r.stdout).toBe("");
    expect(lines(r)).toHaveLength(1);
    expect(r.stderr).toMatch(/^run-bounded: refused: /);
    expect(r.stderr).toContain("bounded_run.time_ceiling_seconds");
    expect(existsSync(marker)).toBe(false);
  });

  it("--time 3600 (the ceiling) runs", () => {
    const cwd = mkTmp("grugops-run-bounded-at-ceiling-");
    const { marker, argv } = markerCommand(cwd);
    const r = run(cwd, ["--time", "3600", "--", ...argv]);
    expect(r.status, r.stderr).toBe(0);
    expect(existsSync(marker)).toBe(true);
  });

  it("a scratch .grugops/factory.config.json ceiling of 5 s refuses --time 6 and admits --time 5", () => {
    const cwd = mkTmp("grugops-run-bounded-config-");
    mkdirSync(join(cwd, ".grugops"));
    writeFileSync(join(cwd, ".grugops", "factory.config.json"), '{"bounded_run":{"time_ceiling_seconds":5}}\n');
    const sub = join(cwd, "deep", "er");
    mkdirSync(sub, { recursive: true });
    const { marker, argv } = markerCommand(sub);
    const r = run(sub, ["--time", "6", "--", ...argv]);
    expect(r.status, r.stderr).toBe(125);
    expect(r.stderr).toContain("bounded_run.time_ceiling_seconds");
    expect(existsSync(marker)).toBe(false);
    const ok = run(sub, ["--time", "5", "--", ...argv]);
    expect(ok.status, ok.stderr).toBe(0);
    expect(existsSync(marker)).toBe(true);
  });

  for (const [label, args] of [
    ["no `--`", ["--time", "2", process.execPath, "-e", "0"]],
    ["nothing after `--`", ["--time", "2", "--"]],
    ["an unknown flag", ["--timeout", "2", "--", process.execPath, "-e", "0"]],
    ["a repeated flag", ["--time", "2", "--time", "3", "--", process.execPath, "-e", "0"]],
    ["a flag with no value", ["--time", "--", process.execPath, "-e", "0"]],
    ["--time 0", ["--time", "0", "--", process.execPath, "-e", "0"]],
    ["--time 1.5", ["--time", "1.5", "--", process.execPath, "-e", "0"]],
    ["--memory 51%", ["--memory", "51%", "--", process.execPath, "-e", "0"]],
  ] as const) {
    it(`${label} is refused with exit 125 and one line`, () => {
      const cwd = mkTmp("grugops-run-bounded-bad-");
      const r = run(cwd, args);
      expect(r.status, r.stderr).toBe(125);
      expect(r.stdout).toBe("");
      expect(lines(r)).toHaveLength(1);
      expect(r.stderr).toMatch(/^run-bounded: refused: /);
    });
  }

  it("--memory 51% names bounded_run.memory_ceiling_percent", () => {
    const cwd = mkTmp("grugops-run-bounded-mem-");
    const r = run(cwd, ["--memory", "51%", "--", process.execPath, "-e", "0"]);
    expect(r.stderr).toContain("bounded_run.memory_ceiling_percent");
  });
});

describe("EXIT-1 census for run-bounded (plan 49-01)", () => {
  it('process.on("uncaughtException" appears once, before the first process.argv, in run-bounded.ts and .js', () => {
    for (const ext of [".ts", ".js"]) {
      const src = readFileSync(join(HERE, `run-bounded${ext}`), "utf8");
      const registrations = src.split('process.on("uncaughtException"').length - 1;
      expect(registrations, `run-bounded${ext}: handler registrations`).toBe(1);
      const handlerAt = src.indexOf('process.on("uncaughtException"');
      const argvAt = src.indexOf("process.argv");
      expect(argvAt, `PREMISE: run-bounded${ext} reads process.argv`).toBeGreaterThan(-1);
      expect(handlerAt, `run-bounded${ext}: the handler is registered before argv is read`).toBeLessThan(argvAt);
    }
  });

  it("the source stops nothing by name and spawns no shell", () => {
    for (const ext of [".ts", ".js"]) {
      const src = readFileSync(join(HERE, `run-bounded${ext}`), "utf8");
      expect(src, `run-bounded${ext}`).not.toMatch(/pkill|killall|taskkill \/IM|shell: true/);
    }
  });
});

