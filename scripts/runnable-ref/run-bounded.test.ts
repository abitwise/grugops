// run-bounded.test.ts — the host bounded runner against its COMMITTED .js (phase 49, plan 49-01, BOUND-01, BOUND-02,
// D-01..D-07).
//
// Every run uses the committed run-bounded.js copied alone into a scratch directory beside only a package.json (the
// hostCopy pattern of claim.test.ts), so the file is proven to need nothing but `node:` builtins. Each command it
// bounds is `process.execPath -e <script>`, so no PATH lookup is needed, and the no-scope cases set PATH to an empty
// folder. Every working directory is a scratch directory, never this repository, so this repository's own .grugops
// config never applies. The grammar itself is pinned by unit cases in scripts/bounded-run-model.test.ts.

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import {
  chmodSync,
  closeSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir, totalmem } from "node:os";
import { delimiter, join } from "node:path";
import { pathToFileURL } from "node:url";
import { formatGiB, memoryBytesFromPercent } from "../bounded-run-model.js";
import { skipLine, stageShapeOrSkip } from "../check-platform-shapes.js";

const HERE = import.meta.dirname;
const RUN_BOUNDED_JS = join(HERE, "run-bounded.js");

const tmpRoots: string[] = [];
afterAll(() => {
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
  /** The pid of the run-bounded process this run started, which its scope unit name carries (WR-13). */
  readonly pid: number;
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
  return { pid: r.pid, status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "", ms: Date.now() - start };
}

/** The stderr lines of a run, in order. */
function lines(r: Ran): string[] {
  return r.stderr.split("\n").filter((l) => l !== "");
}

/**
 * The words a run with this stderr uses for a stop whose result is known. Each phrase names what that route checked:
 * the process tree on Windows, the run's own scope in a systemd scope (50-REVIEW WR-09), and the command's process
 * group with no scope (review WR-06).
 */
function killedWords(stderr: string): string {
  if (process.platform === "win32") return "process tree killed";
  const first = stderr.split("\n")[0] ?? "";
  return first.endsWith("(systemd scope)") ? "systemd scope killed" : "process group killed";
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

/** Wait until `pid` is gone, up to `ms`. A pid seen gone is forgotten, so no cleanup signals that number later (WR-07). */
async function goneWithin(pid: number, ms: number): Promise<boolean> {
  const until = Date.now() + ms;
  while (alive(pid)) {
    if (Date.now() >= until) return false;
    await new Promise((r) => setTimeout(r, 50));
  }
  forget(pid);
  return true;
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
    expect(out[out.length - 1]).toBe(`run-bounded: stopped at time limit 2 s (${killedWords(r.stderr)})`);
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
    track(pid);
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

describe("a damaged config is refused before anything starts (WR-07; plan 49-14)", () => {
  /** A scratch working directory whose .grugops/factory.config.json holds `text`, with the config's real path. */
  function withConfig(prefix: string, text: string): { readonly cwd: string; readonly config: string } {
    const cwd = mkTmp(prefix);
    mkdirSync(join(cwd, ".grugops"));
    const config = join(cwd, ".grugops", "factory.config.json");
    writeFileSync(config, text);
    return { cwd, config: realpathSync(config) };
  }

  /** A command that leaves a marker file when it runs. */
  function marked(cwd: string): { readonly marker: string; readonly argv: readonly string[] } {
    const marker = join(cwd, "ran");
    return { marker, argv: [process.execPath, "-e", `require('node:fs').writeFileSync(${JSON.stringify(marker)}, 'x')`] };
  }

  for (const [label, text, reason] of [
    ["a ceiling of \"60\" (the reviewer's first input)", '{"bounded_run":{"time_ceiling_seconds":"60"}}\n', "bounded_run.time_ceiling_seconds is not a positive whole number"],
    ["a trailing comma (the reviewer's second input)", '{"bounded_run":{"time_ceiling_seconds":60},}\n', "the config is not valid JSON"],
    ["text that is not JSON", "{not json\n", "the config is not valid JSON"],
    ["a top level that is an array", "[]\n", "the config is not an object"],
    ["a bounded_run that is a string", '{"bounded_run":"fast"}\n', "bounded_run is not an object"],
    ["a bounded_run that is null", '{"bounded_run":null}\n', "bounded_run is not an object"],
    ["a ceiling of 0", '{"bounded_run":{"time_ceiling_seconds":0}}\n', "bounded_run.time_ceiling_seconds is not a positive whole number"],
    ["a memory ceiling of 101", '{"bounded_run":{"memory_ceiling_percent":101}}\n', "bounded_run.memory_ceiling_percent is above 100"],
  ] as const) {
    it(`${label}: --time 3600 gives exit 125, one refused line naming the file, and the command never starts`, () => {
      const { cwd, config } = withConfig("grugops-run-bounded-damaged-", text);
      const { marker, argv } = marked(cwd);
      const r = run(cwd, ["--time", "3600", "--", ...argv]);
      expect(r.status, r.stderr).toBe(125);
      expect(r.stdout).toBe("");
      const out = lines(r);
      expect(out, r.stderr).toHaveLength(1);
      expect(out[0]).toMatch(/^run-bounded: refused: /);
      expect(out[0]).toContain(config);
      expect(out[0]).toContain(reason);
      expect(existsSync(marker), "the command never started").toBe(false);
    });
  }

  it("a time ceiling of 2147484 is refused with exit 125 naming the maximum (WR-08)", () => {
    const { cwd, config } = withConfig("grugops-run-bounded-over-max-", '{"bounded_run":{"time_ceiling_seconds":2147484}}\n');
    const { marker, argv } = marked(cwd);
    const r = run(cwd, ["--time", "5", "--", ...argv]);
    expect(r.status, r.stderr).toBe(125);
    const out = lines(r);
    expect(out, r.stderr).toHaveLength(1);
    expect(out[0]).toContain(config);
    expect(out[0]).toContain("bounded_run.time_ceiling_seconds is above 2147483");
    expect(existsSync(marker), "the command never started").toBe(false);
  });

  it("--time 2147483 under a ceiling of 2147483 runs a short command to its own exit 0 (WR-08)", () => {
    const { cwd } = withConfig("grugops-run-bounded-at-max-", '{"bounded_run":{"time_ceiling_seconds":2147483}}\n');
    const { marker, argv } = marked(cwd);
    const r = run(cwd, ["--time", "2147483", "--", ...argv]);
    expect(r.status, r.stderr).toBe(0);
    expect(lines(r)[0]).toMatch(/^run-bounded: time 2147483 s enforced; memory/);
    expect(lines(r).at(-1)).toBe("run-bounded: finished with exit 0");
    expect(existsSync(marker)).toBe(true);
  });

  it("an unusable default is kept with a note and the built-in number, and the command runs (D-04)", () => {
    const { cwd } = withConfig("grugops-run-bounded-bad-default-", '{"bounded_run":{"time_default_seconds":"60"}}\n');
    const { marker, argv } = marked(cwd);
    const r = run(cwd, ["--", ...argv]);
    expect(r.status, r.stderr).toBe(0);
    const out = lines(r);
    expect(out[0]).toMatch(/^run-bounded: time 600 s enforced; memory/);
    expect(out).toContain("run-bounded: note: bounded_run.time_default_seconds is not a positive whole number, default 600");
    expect(existsSync(marker)).toBe(true);
  });

  it("an empty bounded_run prints no note and runs under the built-in numbers (D-04)", () => {
    const { cwd } = withConfig("grugops-run-bounded-empty-", '{"bounded_run":{}}\n');
    const { marker, argv } = marked(cwd);
    const r = run(cwd, ["--", ...argv]);
    expect(r.status, r.stderr).toBe(0);
    expect(lines(r).some((l) => l.startsWith("run-bounded: note: "))).toBe(false);
    expect(existsSync(marker)).toBe(true);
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

  // Phase 50, WIN-03, T-50-10: a bare `taskkill` is looked up on the caller's PATH, so it can be missing (an empty
  // PATH) or another program of that name. The Windows stop program is started only through one absolute path under
  // the Windows system folder.
  it("taskkill is started only by its absolute path under the Windows system folder, never by its bare name", () => {
    for (const ext of [".ts", ".js"]) {
      const src = readFileSync(join(HERE, `run-bounded${ext}`), "utf8");
      expect(/spawn(Sync)?\(\s*["'`]taskkill/.test(src), `run-bounded${ext}: a bare-name taskkill start`).toBe(false);
      expect(
        /const TASKKILL_EXE = nodePath\.win32\.join\(process\.env\.SystemRoot \|\| process\.env\.windir \|\| "C:\\\\Windows", "System32", "taskkill\.exe"\);/.test(src),
        `run-bounded${ext}: the absolute taskkill path`,
      ).toBe(true);
      const starts = src.match(/spawn(Sync)?\(\s*TASKKILL_EXE,/g) ?? [];
      expect(starts.length, `run-bounded${ext}: taskkill starts through TASKKILL_EXE`).toBe(1);
    }
  });
});

// ── Task 2: the memory cap through a systemd user scope, signal forwarding (BOUND-02, D-06, D-07) ─────────────────

/**
 * The memory cases need a systemd user scope. The probe is the one run-bounded makes, with the same properties
 * (49-RESEARCH.md M1, M6), so a case skips only for the reason run-bounded itself would print `memory: not enforced`,
 * and the skip names that reason. On this project's Linux machine the probe exits 0 and the cases run.
 */
const SCOPE_PROBE =
  process.platform === "linux"
    ? spawnSync(
        "systemd-run",
        ["--user", "--scope", "--quiet", "--expand-environment=no", "-p", "MemoryMax=67108864", "-p", "MemorySwapMax=0", "-p", "RuntimeMaxSec=60", "-p", "OOMPolicy=stop", "true"],
        { stdio: "ignore", timeout: 10_000 },
      )
    : null;
const MEMORY_SKIP =
  process.platform !== "linux"
    ? `not Linux (${process.platform}), so no systemd user scope`
    : SCOPE_PROBE?.status === 0
      ? null
      : `the systemd-run --user --scope probe did not exit 0 (status ${String(SCOPE_PROBE?.status)}, ` +
        `${SCOPE_PROBE?.error?.message ?? "no spawn error"}), so this machine has no systemd user scope`;
if (MEMORY_SKIP !== null) {
  // The ids of the skipIf(MEMORY_SKIP !== null) cases below, each at its own site too.
  console.warn(
    "W50-T127, W50-T128, W50-T129, W50-T137, W50-T138, W50-T139, W50-T140, W50-T141, W50-T268: " +
      `SKIP scripts/runnable-ref/run-bounded.test.ts memory-cap cases: ${MEMORY_SKIP}.`,
  );
}

/**
 * The units systemd still lists for this user that the run-bounded process `pid` started, by name: run-bounded names
 * its scope `grugops-bounded-<pid>-<8 hex>.scope`, so a unit of any other run (an agent's probe, a parallel install
 * test, a unit an earlier run left) never counts here (plan 49-14, WR-13).
 */
function unitsOfRun(pid: number): string[] {
  const prefix = `grugops-bounded-${pid}-`;
  const r = spawnSync("systemctl", ["--user", "list-units", "--all", "--no-legend", "--plain", `${prefix}*`], {
    encoding: "utf8",
    timeout: 10_000,
  });
  return (r.stdout ?? "")
    .split("\n")
    .map((l) => l.trim().split(/\s+/)[0] ?? "")
    .filter((n) => n.startsWith(prefix));
}

/**
 * An empty scratch folder to stand as PATH, so no systemd-run is found and the run takes the no-scope route on any
 * machine, also where Node sits beside systemd-run in /usr/bin. run-bounded and its command are started by full path,
 * so nothing else needs PATH (plan 49-14, WR-13).
 */
function emptyPath(): string {
  return mkTmp("grugops-run-bounded-empty-path-");
}

/** A node script that holds 512 MiB in filled Buffers, then waits forever. */
const ALLOCATE_512M =
  "const keep = []; for (let i = 0; i < 64; i++) keep.push(Buffer.alloc(8 * 1024 * 1024, 1)); setInterval(() => {}, 1000);";

describe("the memory cap in a systemd user scope (BOUND-02, D-06, D-07)", () => {
  // W50-T127: platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run
  it.skipIf(MEMORY_SKIP !== null)("the first stderr line names the applied cap: 25% of total RAM as GiB with one decimal", () => {
    const cwd = mkTmp("grugops-run-bounded-scope-");
    const r = run(cwd, ["--", process.execPath, "-e", "process.exit(0)"]);
    expect(r.status, r.stderr).toBe(0);
    const cap = formatGiB(memoryBytesFromPercent(25, totalmem()));
    expect(lines(r)[0]).toBe(`run-bounded: time 600 s enforced; memory ${cap} enforced (systemd scope)`);
  });

  // W50-T128: platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run
  it.skipIf(MEMORY_SKIP !== null)("--memory 64M on a command holding 512 MiB exits 123 with the named last line, and no unit is left", () => {
    const cwd = mkTmp("grugops-run-bounded-oom-");
    const r = run(cwd, ["--time", "60", "--memory", "64M", "--", process.execPath, "-e", ALLOCATE_512M]);
    expect(r.status, r.stderr).toBe(123);
    const out = lines(r);
    expect(out[0]).toBe("run-bounded: time 60 s enforced; memory 0.1 GiB enforced (systemd scope)");
    expect(out[out.length - 1]).toBe("run-bounded: stopped at memory limit 0.1 GiB (systemd scope killed)");
    expect(r.ms, "the cap fired well before the time limit").toBeLessThan(30_000);
    expect(unitsOfRun(r.pid), "reset-failed leaves no grugops-bounded-* unit of this run behind").toEqual([]);
  });

  // W50-T129: platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run
  it.skipIf(MEMORY_SKIP !== null)("a command found but not executable is exit 126 inside the scope path, never systemd-run's own 1", () => {
    const cwd = mkTmp("grugops-run-bounded-noexec-");
    const file = join(cwd, "not-executable");
    writeFileSync(file, "#!/bin/sh\nexit 0\n");
    chmodSync(file, 0o644);
    const r = run(cwd, ["--", file]);
    expect(r.status, r.stderr).toBe(126);
    expect(unitsOfRun(r.pid)).toEqual([]);
  });
});

describe("no systemd user scope: the time limit only (D-06)", () => {
  it("with systemd-run off PATH, the first line ends `memory: not enforced` and the command still runs", () => {
    const cwd = mkTmp("grugops-run-bounded-noscope-");
    const marker = join(cwd, "ran");
    const env = { ...process.env, PATH: emptyPath() };
    const r = run(cwd, ["--", process.execPath, "-e", `require('node:fs').writeFileSync(${JSON.stringify(marker)}, 'x')`], env);
    expect(r.status, r.stderr).toBe(0);
    expect(lines(r)[0]).toBe("run-bounded: time 600 s enforced; memory: not enforced");
    expect(existsSync(marker), "the command ran with no memory cap").toBe(true);
  });

  // Phase 50, WIN-03: with PATH an empty folder, a stop program started by bare name is not found. On Windows that left
  // the command running while the last line said the tree was killed, and the run ended only through the reap grace
  // (7072 ms in ci run 50643252681). So the command's own pid must be gone, and on win32 the run must end before 2 s
  // plus REAP_GRACE_MS, read from the committed run-bounded.js.
  it("with systemd-run off PATH, --time 2 still stops the command with exit 124", async () => {
    const cwd = mkTmp("grugops-run-bounded-noscope-time-");
    const pidFile = join(cwd, "child.pid");
    const script = `require('node:fs').writeFileSync(process.env.PID_FILE, String(process.pid)); ${NEVER_ENDS}`;
    const env = { ...process.env, PATH: emptyPath(), PID_FILE: pidFile };
    const r = run(cwd, ["--time", "2", "--", process.execPath, "-e", script], env);
    expect(existsSync(pidFile), `PREMISE: the command started and wrote its pid\n${r.stderr}`).toBe(true);
    const pid = Number(readFileSync(pidFile, "utf8"));
    track(pid);
    expect(Number.isSafeInteger(pid) && pid > 1, "PREMISE: a real pid").toBe(true);
    expect(r.status, r.stderr).toBe(124);
    expect(lines(r).at(-1)).toBe(`run-bounded: stopped at time limit 2 s (${killedWords(r.stderr)})`);
    expect(await goneWithin(pid, 3000), `command ${pid} still runs after the time stop`).toBe(true);
    if (process.platform === "win32") {
      const grace = /const REAP_GRACE_MS = ([0-9_]+);/.exec(readFileSync(RUN_BOUNDED_JS, "utf8"))?.[1];
      expect(grace, "PREMISE: run-bounded.js defines REAP_GRACE_MS").toBeDefined();
      const reapGraceMs = Number((grace as string).replace(/_/g, ""));
      expect(r.ms, "the run ended through the reap grace, so the stop did not end the command").toBeLessThan(2000 + reapGraceMs);
    }
  });
});

describe("a termination signal to run-bounded stops the child's tree (D-07)", () => {
  // On Windows these two cases skip (decided by the named human at the 50-03 checkpoint, option option-a): Windows has
  // no SIGTERM a process can listen for, and Node ends the target at once, so run-bounded's listener never runs. What
  // that leaves is shown by the case `an outside SIGKILL of run-bounded` below: the command itself ends with run-bounded,
  // and a process it started can keep running. It is recorded in the run-bounded.ts header, in docs/usage.md and in
  // .planning/todos/pending/windows-run-bounded-external-stop.md.
  for (const [label, triageId, env] of [
    ["the default route", "W50-T184", (): NodeJS.ProcessEnv => ({ ...process.env })],
    ["the no-scope route", "W50-T185", (): NodeJS.ProcessEnv => ({ ...process.env, PATH: emptyPath() })],
  ] as const) {
    it(`${label}: SIGTERM kills the child and run-bounded exits 143 with the named last line`, async (ctx) => {
      ctx.skip(
        process.platform === "win32",
        `${triageId}: Windows has no SIGTERM listener; Node ends the target at once (child_process docs)`,
      );
      const cwd = mkTmp("grugops-run-bounded-sigterm-");
      const pidFile = join(cwd, "child.pid");
      const script = `require('node:fs').writeFileSync(process.env.PID_FILE, String(process.pid)); ${NEVER_ENDS}`;
      const p = spawn(process.execPath, [HOST_JS, "--", process.execPath, "-e", script], {
        cwd,
        env: { ...env(), PID_FILE: pidFile },
        stdio: ["ignore", "ignore", "pipe"],
      });
      let stderr = "";
      p.stderr.on("data", (d: Buffer) => (stderr += d.toString("utf8")));
      const exited = new Promise<number | null>((resolve) => p.on("exit", (code) => resolve(code)));
      const until = Date.now() + 10_000;
      while (!existsSync(pidFile) && Date.now() < until) await new Promise((r) => setTimeout(r, 50));
      expect(existsSync(pidFile), `PREMISE: the child started and wrote its pid\n${stderr}`).toBe(true);
      const pid = Number(readFileSync(pidFile, "utf8"));
      track(pid);
      p.kill("SIGTERM");
      const code = await Promise.race([exited, new Promise<"hung">((r) => setTimeout(() => r("hung"), 10_000))]);
      await new Promise((r) => setTimeout(r, 100));
      expect(code, stderr).toBe(143);
      expect(stderr.split("\n").filter((l) => l !== "").at(-1)).toBe(`run-bounded: stopped by SIGTERM (${killedWords(stderr)})`);
      expect(await goneWithin(pid, 3000), `child ${pid} still runs after SIGTERM`).toBe(true);
    });
  }

  // One case for every OS (plan 50-23, review WR-08). The command and the detached member it starts each count up in a
  // file of their own, so a reused pid cannot answer for either: what counts as running is a counter that still rises
  // two seconds after run-bounded has ended. No output goes to a pipe that a survivor would hold open.
  it("an outside SIGKILL of run-bounded: what keeps running is what the header says (review WR-08)", async () => {
    const cwd = mkTmp("grugops-run-bounded-outside-stop-");
    const file = (name: string): string => join(cwd, name);
    const beat = (name: string): string =>
      `let n = 0; setInterval(() => { n += 1; try { require('node:fs').writeFileSync(process.env.${name}, String(n)); } catch {} }, 100);`;
    const script =
      "const { spawn } = require('node:child_process'); const fs = require('node:fs');" +
      `const m = spawn(process.execPath, ['-e', ${JSON.stringify(beat("MEMBER_BEAT"))}], { stdio: 'ignore', windowsHide: true, detached: true });` +
      "fs.writeFileSync(process.env.MEMBER_FILE, String(m.pid)); fs.writeFileSync(process.env.PID_FILE, String(process.pid));" +
      beat("COMMAND_BEAT");
    const count = (name: string): number => (existsSync(file(name)) ? Number(readFileSync(file(name), "utf8")) : 0);
    /** True once the counter in `name` is above `from`, false when it is not within `ms`. */
    const rises = async (name: string, from: number, ms: number): Promise<boolean> => {
      const until = Date.now() + ms;
      while (count(name) <= from) {
        if (Date.now() >= until) return false;
        await new Promise((r) => setTimeout(r, 50));
      }
      return true;
    };
    const err = openSync(file("err"), "w");
    const p = spawn(process.execPath, [HOST_JS, "--time", "60", "--", process.execPath, "-e", script], {
      cwd,
      env: {
        ...process.env,
        PATH: emptyPath(),
        PID_FILE: file("command.pid"),
        MEMBER_FILE: file("member.pid"),
        COMMAND_BEAT: file("command.beat"),
        MEMBER_BEAT: file("member.beat"),
      },
      stdio: ["ignore", "ignore", err],
    });
    closeSync(err);
    const exited = new Promise<true>((resolve) => p.on("exit", () => resolve(true)));
    const tracked: number[] = [];
    try {
      const started = (await rises("command.beat", 0, 20_000)) && (await rises("member.beat", 0, 20_000));
      for (const name of ["command.pid", "member.pid"]) {
        const pid = pidIn(file(name));
        if (pid !== null) tracked.push(pid);
      }
      for (const pid of tracked) track(pid);
      const stderr = readFileSync(file("err"), "utf8");
      expect(started && tracked.length === 2, `PREMISE: the command and its member run\n${stderr}`).toBe(true);
      expect(stderr, "PREMISE: the no-scope route").toContain("memory: not enforced");

      p.kill("SIGKILL");
      const ended = await Promise.race([exited, new Promise<false>((r) => setTimeout(() => r(false), 10_000))]);
      expect(ended, "PREMISE: run-bounded ended").toBe(true);
      // A pid seen gone in these two seconds is forgotten, so the cleanup below sends it nothing.
      await Promise.all([new Promise((r) => setTimeout(r, 2000)), ...tracked.map((pid) => goneWithin(pid, 2000))]);
      const [command, member] = await Promise.all(
        ["command.beat", "member.beat"].map((name) => rises(name, count(name), 3000)),
      );
      expect({ command, member }).toEqual({ command: process.platform !== "win32", member: true });
    } finally {
      if (p.exitCode === null && p.signalCode === null) p.kill("SIGTERM");
      for (const pid of tracked) await endPid(pid);
    }
  });

  // A caller may signal as soon as the first line appears. A listener registered after that line leaves a gap in which
  // Node's default action ends run-bounded with no exit code at all; on a busy machine the gap is hit often enough to
  // fail the SIGTERM-on-the-first-line case below now and then. The order is pinned here, so the gap fails every time.
  it("the SIGINT, SIGTERM and SIGHUP listeners are registered before the first line is printed, in run-bounded.ts and .js", () => {
    for (const ext of [".ts", ".js"]) {
      const src = readFileSync(join(HERE, `run-bounded${ext}`), "utf8");
      const registrations = src.split("process.on(sig,").length - 1;
      expect(registrations, `run-bounded${ext}: signal listener registrations`).toBe(1);
      const listenersAt = src.indexOf("process.on(sig,");
      const firstLineAt = src.indexOf("`time ${seconds} s enforced");
      expect(firstLineAt, `PREMISE: run-bounded${ext} prints the limits line`).toBeGreaterThan(-1);
      expect(listenersAt, `run-bounded${ext}: the listeners are registered before the first line is printed`).toBeLessThan(firstLineAt);
    }
  });
});

// ── plan 49-15 (D-25, WR-09): a finished command's leftovers are reported with a handle, left alone, and can be ──────
// checked and stopped later by that handle. Every process a case makes is recorded by its pid and start time and, when
// an assertion failed before `--stop-left` ran, stopped by that pid in afterEach. Nothing is ever stopped by name.
//   A freed pid can be given to another process, so the cleanup signals a pid only while it is known to be the same
// process (review WR-07). A pid seen gone is forgotten on every system. On Linux the start time must still match, so a
// reused pid is not signalled. Elsewhere no start time can be read: there a pid is known only by being alive and never
// having been seen gone. That leaves a small chance off Linux: a process that ended unseen, its pid already reused.

/** The start time of `pid` from /proc (field 22), or null off Linux or once it has ended. */
function startOf(pid: number): string | null {
  try {
    const text = readFileSync(`/proc/${pid}/stat`, "utf8");
    return text.slice(text.lastIndexOf(")") + 2).split(" ")[19] ?? null;
  } catch {
    return null;
  }
}

/** Processes a case made, by pid and start time, for afterEach to stop if the case did not. */
const made: { readonly pid: number; readonly start: string | null }[] = [];

/**
 * True while `entry` is known to be the process that was recorded. With a start time, that time must still match. With
 * none, on Linux the process had ended when it was recorded; elsewhere it counts while its pid is alive.
 */
function stillSame({ pid, start }: { readonly pid: number; readonly start: string | null }): boolean {
  if (start !== null) return startOf(pid) === start;
  return process.platform !== "linux" && alive(pid);
}

/** Record `pid` as made by this case, unless it is no usable pid or has ended already. */
function track(pid: number): void {
  if (Number.isSafeInteger(pid) && pid > 1 && alive(pid)) made.push({ pid, start: startOf(pid) });
}

/** `pid` was seen gone: that number may now be another process's, so no cleanup may signal it. */
function forget(pid: number): void {
  for (let i = made.length - 1; i >= 0; i -= 1) if (made[i]?.pid === pid) made.splice(i, 1);
}

/** Stop what the case left running: only processes known to be the ones it made. */
function stopMade(): void {
  for (const entry of made.splice(0)) {
    if (!stillSame(entry)) continue;
    try {
      process.kill(entry.pid, "SIGKILL");
    } catch {
      // ended between the look and the signal
    }
  }
}

afterEach(() => stopMade());

describe("the cleanup of this file signals only what this file still has running (review WR-07)", () => {
  /** A child that never ends, held by the case, and its exit. */
  function held(): { readonly p: ChildProcess; readonly pid: number; readonly exited: Promise<unknown> } {
    const p = spawn(process.execPath, ["-e", NEVER_ENDS], { stdio: "ignore", windowsHide: true });
    const exited = new Promise((resolve) => p.on("exit", resolve));
    expect(p.pid, "PREMISE: the child started").toBeDefined();
    return { p, pid: p.pid as number, exited };
  }

  /** The pids stopMade() sends a signal other than 0 to. The signals still go out. */
  function signalledByCleanup(): number[] {
    const spy = vi.spyOn(process, "kill");
    try {
      stopMade();
      return spy.mock.calls.filter(([, signal]) => signal !== 0).map(([pid]) => pid);
    } finally {
      spy.mockRestore();
    }
  }

  it("a tracked child that goneWithin saw gone: the cleanup signals nothing", async () => {
    const { p, pid, exited } = held();
    track(pid);
    p.kill("SIGKILL");
    await exited;
    expect(await goneWithin(pid, 5000), "PREMISE: the child is gone").toBe(true);
    expect(signalledByCleanup()).toEqual([]);
  });

  it("a tracked entry with no start time whose process has ended: the cleanup signals nothing", async () => {
    const { p, pid, exited } = held();
    p.kill("SIGKILL");
    await exited;
    made.push({ pid, start: null });
    expect(signalledByCleanup()).toEqual([]);
  });

  it("a tracked entry whose start time is not that of the process with its pid: the cleanup signals nothing", async () => {
    const { p, pid, exited } = held();
    made.push({ pid, start: "0" });
    try {
      expect(signalledByCleanup()).toEqual([]);
      expect(alive(pid), "the process with that pid still runs").toBe(true);
    } finally {
      p.kill("SIGKILL");
      await exited;
    }
  });

  it("a tracked child that still runs: the cleanup ends it", async () => {
    const { pid, exited } = held();
    track(pid);
    expect(signalledByCleanup()).toContain(pid);
    const ended = await Promise.race([exited.then(() => true), new Promise((resolve) => setTimeout(() => resolve(false), 5000))]);
    expect(ended, `child ${pid} still runs after the cleanup`).toBe(true);
  });
});

/** A node script that starts `count` children in its own group (output ignored), writes their pids, and exits `code`. */
function leaveScript(count: number, code: number, childScript: string = NEVER_ENDS): string {
  return (
    "const { spawn } = require('node:child_process'); const pids = [];" +
    `for (let i = 0; i < ${count}; i++) pids.push(spawn(process.execPath, ['-e', ${JSON.stringify(childScript)}], { stdio: 'ignore' }).pid);` +
    "require('node:fs').writeFileSync(process.env.PID_FILE, pids.join(' '));" +
    `process.exit(${code});`
  );
}

/** The pids a command wrote to `pidFile`, each tracked for cleanup. */
function madePids(pidFile: string): number[] {
  expect(existsSync(pidFile), "PREMISE: the command started its children and wrote their pids").toBe(true);
  const pids = readFileSync(pidFile, "utf8").split(" ").filter((t) => t !== "").map(Number);
  for (const pid of pids) track(pid);
  return pids;
}

/** The `left running:` line of a run's stderr, which must be the line before the last. */
function leftLine(r: Ran): string {
  const out = lines(r);
  const line = out.at(-2) ?? "";
  expect(line, r.stderr).toMatch(/^run-bounded: left running: /);
  return line;
}

/** The handle a `left running:` line ends with. */
function handleOf(line: string): string {
  const m = /; handle (\S+)$/.exec(line);
  expect(m, line).not.toBeNull();
  return (m as RegExpExecArray)[1] as string;
}

/** `--check-left` or `--stop-left` run through the host copy in a scratch directory. */
function leftMode(mode: "--check-left" | "--stop-left", handle: string): Ran {
  return run(mkTmp("grugops-run-bounded-mode-"), [mode, handle], { ...process.env, PATH: emptyPath() });
}

/** Windows has no process groups or systemd scopes, so run-bounded refuses --check-left and --stop-left there. */
const POSIX_SKIP =
  process.platform === "win32"
    ? "W50-T145: Windows has no process groups or systemd scopes, so run-bounded refuses --check-left and --stop-left there"
    : null;
const LINUX_SKIP = process.platform !== "linux" ? `not Linux (${process.platform}), so no /proc to read start times from` : null;

describe("left running off the scope route: reported with a handle, never stopped by the run (plan 49-15, D-25, WR-09)", () => {
  // W50-T130: platform: no /proc start times or process groups off Linux; on Windows --check-left/--stop-left are refused
  it.skipIf(LINUX_SKIP !== null)("tracer: a child left in the command's group is named with a handle, still runs, and --check-left / --stop-left act on it", async () => {
    const cwd = mkTmp("grugops-run-bounded-left-");
    const pidFile = join(cwd, "children.pid");
    const r = run(cwd, ["--", process.execPath, "-e", leaveScript(1, 0)], { ...process.env, PATH: emptyPath(), PID_FILE: pidFile });
    const [pid] = madePids(pidFile) as [number];
    expect(r.status, r.stderr).toBe(0);
    expect(lines(r).at(-1)).toBe("run-bounded: finished with exit 0");
    const line = leftLine(r);
    expect(line).toMatch(new RegExp(`^run-bounded: left running: 1 process \\(pid ${pid} [^)]+\\); no limit applies to them now; handle group-\\d+-${pid}\\.\\d+$`));
    expect(alive(pid), "the run stops nothing it reports").toBe(true);
    const handle = handleOf(line);

    const checked = leftMode("--check-left", handle);
    expect(checked.status, checked.stderr).toBe(1);
    expect(checked.stdout).toMatch(new RegExp(`^left running: 1 process \\(pid ${pid} [^)]+\\); no limit applies to them now; handle group-\\d+-${pid}\\.\\d+\n$`));
    expect(alive(pid), "a check stops nothing").toBe(true);

    const stopped = leftMode("--stop-left", handle);
    expect(stopped.status, stopped.stderr).toBe(0);
    expect(stopped.stdout).toBe(`stopped ${handle} (1 process)\n`);
    expect(await goneWithin(pid, 3000), `child ${pid} still runs after --stop-left`).toBe(true);

    const after = leftMode("--check-left", handle);
    expect(after.status, after.stderr).toBe(0);
    expect(after.stdout).toBe(`nothing left ${handle}\n`);
  });

  // W50-T131: platform: no /proc start times or process groups off Linux; on Windows --check-left/--stop-left are refused
  it.skipIf(LINUX_SKIP !== null)("the command's own exit 3 passes through, with the same line before the last", async () => {
    const cwd = mkTmp("grugops-run-bounded-left-3-");
    const pidFile = join(cwd, "children.pid");
    const r = run(cwd, ["--", process.execPath, "-e", leaveScript(1, 3)], { ...process.env, PATH: emptyPath(), PID_FILE: pidFile });
    const [pid] = madePids(pidFile) as [number];
    expect(r.status, r.stderr).toBe(3);
    expect(lines(r).at(-1)).toBe("run-bounded: finished with exit 3");
    const line = leftLine(r);
    expect(line).toMatch(new RegExp(`^run-bounded: left running: 1 process \\(pid ${pid} [^)]+\\); no limit applies to them now; handle `));
    expect(leftMode("--stop-left", handleOf(line)).status).toBe(0);
    expect(await goneWithin(pid, 3000)).toBe(true);
  });

  it("a child that ends by itself about 200 ms after the command gives no line", () => {
    const cwd = mkTmp("grugops-run-bounded-left-short-");
    const pidFile = join(cwd, "children.pid");
    const r = run(cwd, ["--", process.execPath, "-e", leaveScript(1, 0, "setTimeout(() => {}, 200)")], {
      ...process.env,
      PATH: emptyPath(),
      PID_FILE: pidFile,
    });
    madePids(pidFile);
    expect(r.status, r.stderr).toBe(0);
    expect(lines(r).some((l) => l.includes("left running")), r.stderr).toBe(false);
    expect(lines(r).at(-1)).toBe("run-bounded: finished with exit 0");
  });

  it("a command that leaves nothing gives no line and takes no longer than before, within two seconds", () => {
    const cwd = mkTmp("grugops-run-bounded-left-none-");
    const r = run(cwd, ["--", process.execPath, "-e", "process.exit(0)"], { ...process.env, PATH: emptyPath() });
    expect(r.status, r.stderr).toBe(0);
    expect(lines(r)).toEqual(["run-bounded: time 600 s enforced; memory: not enforced", "run-bounded: finished with exit 0"]);
    expect(r.ms).toBeLessThan(2000);
  });

  // W50-T134: platform: no /proc start times or process groups off Linux; on Windows --check-left/--stop-left are refused
  it.skipIf(LINUX_SKIP !== null)("six children: the line names five and says `and 1 more`, and --stop-left stops all six", async () => {
    const cwd = mkTmp("grugops-run-bounded-left-six-");
    const pidFile = join(cwd, "children.pid");
    const r = run(cwd, ["--", process.execPath, "-e", leaveScript(6, 0)], { ...process.env, PATH: emptyPath(), PID_FILE: pidFile });
    const pids = madePids(pidFile);
    expect(pids).toHaveLength(6);
    const line = leftLine(r);
    expect(line).toMatch(/^run-bounded: left running: 6 processes \((pid \d+ [^,)]+, ){4}pid \d+ [^,)]+ and 1 more\); no limit applies to them now; handle /);
    const handle = handleOf(line);
    expect(handle.split("-").length - 2, "five witnesses").toBe(5);
    const stopped = leftMode("--stop-left", handle);
    expect(stopped.stdout).toBe(`stopped ${handle} (6 processes)\n`);
    for (const pid of pids) expect(await goneWithin(pid, 3000), `child ${pid} still runs`).toBe(true);
  });

  // W50-T135: platform: no /proc start times or process groups off Linux; on Windows --check-left/--stop-left are refused
  it.skipIf(LINUX_SKIP !== null)("a child whose name holds a control character is printed without it", async (ctx) => {
    const cwd = mkTmp("grugops-run-bounded-left-name-");
    const fifo = join(cwd, "ff");
    // 2026-12-18, plan 49-17: the FIFO is staged through the corpus constructor, as every test-side FIFO is (plan 33-05).
    const skipped = stageShapeOrSkip("FIFO", fifo, "scripts/runnable-ref/run-bounded.test.ts: a FIFO the leftover child reads (plan 49-15)");
    if (skipped !== null) {
      ctx.skip(`W50-T135: ${skipLine(skipped, "the other left-running cases of this block, whose children need no FIFO")}`);
    }
    const script = join(cwd, "sl\u0001eep");
    writeFileSync(script, `#!/bin/sh\nread x < ${JSON.stringify(fifo)}\n`, { mode: 0o755 });
    const pidFile = join(cwd, "children.pid");
    const command =
      "const { spawn } = require('node:child_process');" +
      `const c = spawn(${JSON.stringify(script)}, [], { stdio: 'ignore' });` +
      "require('node:fs').writeFileSync(process.env.PID_FILE, String(c.pid)); setTimeout(() => process.exit(0), 100);";
    const r = run(cwd, ["--", process.execPath, "-e", command], { ...process.env, PATH: emptyPath(), PID_FILE: pidFile });
    const [pid] = madePids(pidFile) as [number];
    const line = leftLine(r);
    expect(line).toContain(`(pid ${pid} sleep)`);
    expect(line).not.toMatch(/[\u0000-\u001f\u007f-\u009f]/);
    const checked = leftMode("--check-left", handleOf(line));
    expect(checked.stdout).toContain(`(pid ${pid} sleep)`);
    expect(checked.stdout.slice(0, -1)).not.toMatch(/[\u0000-\u001f\u007f-\u009f]/);
    expect(leftMode("--stop-left", handleOf(line)).status).toBe(0);
    expect(await goneWithin(pid, 3000)).toBe(true);
  });

  // W50-T136: platform: no /proc start times or process groups off Linux; on Windows --check-left/--stop-left are refused
  it.skipIf(LINUX_SKIP !== null)("the reviewer's `bash -c 'sleep 12 & echo started'` under --time 3: exit 0, the sleep named, and --stop-left stops it", async () => {
    const onPath = (name: string): string | undefined =>
      (process.env.PATH ?? "")
        .split(delimiter)
        .map((d) => join(d, name))
        .find((p) => existsSync(p));
    const bash = onPath("bash");
    const sleep = onPath("sleep");
    expect(bash !== undefined && sleep !== undefined, "PREMISE: bash and sleep are on PATH").toBe(true);
    const cwd = mkTmp("grugops-run-bounded-left-reviewer-");
    const bin = mkTmp("grugops-run-bounded-left-bin-");
    symlinkSync(sleep as string, join(bin, "sleep"));
    // The sleep holds the command's output open, so a caller that read it through a pipe would wait (a named residual):
    // the run's output goes to files here.
    const outFile = join(cwd, "out");
    const errFile = join(cwd, "err");
    const fdOut = openSync(outFile, "w");
    const fdErr = openSync(errFile, "w");
    // `echo $!` only records the sleep's pid, so the case can stop it by pid should an assertion fail.
    const pidFile = join(cwd, "sleep.pid");
    const r = spawnSync(process.execPath, [HOST_JS, "--time", "3", "--", bash as string, "-c", 'sleep 12 & echo $! > "$PID_FILE"; echo started'], {
      cwd,
      env: { ...process.env, PATH: bin, PID_FILE: pidFile },
      stdio: ["ignore", fdOut, fdErr],
      timeout: 30_000,
    });
    closeSync(fdOut);
    closeSync(fdErr);
    const [sleepPid] = madePids(pidFile) as [number];
    const stderr = readFileSync(errFile, "utf8");
    const out = stderr.split("\n").filter((l) => l !== "");
    const m = /^run-bounded: left running: 1 process \(pid (\d+) sleep\); no limit applies to them now; handle (group-\S+)$/.exec(out.at(-2) ?? "");
    expect(Number(m?.[1]), stderr).toBe(sleepPid);
    expect(r.status, stderr).toBe(0);
    expect(readFileSync(outFile, "utf8")).toBe("started\n");
    expect(out.at(-1)).toBe("run-bounded: finished with exit 0");
    expect(m, stderr).not.toBeNull();
    const pid = Number((m as RegExpExecArray)[1]);
    expect(alive(pid)).toBe(true);
    const stopped = leftMode("--stop-left", (m as RegExpExecArray)[2] as string);
    expect(stopped.stdout).toBe(`stopped ${(m as RegExpExecArray)[2] as string} (1 process)\n`);
    expect(await goneWithin(pid, 3000)).toBe(true);
  });

  it("a refusal's usage names both modes", () => {
    const r = run(mkTmp("grugops-run-bounded-usage-"), ["--time", "2"]);
    expect(r.status).toBe(125);
    expect(r.stderr).toContain("--check-left <handle>");
    expect(r.stderr).toContain("--stop-left <handle>");
  });
});

// ── plan 49-15 Task 2 (D-25, IN-01): the scope route reports and stops by unit, a forged handle stops nothing, and a ───
// kill leaves no unit behind. Units are only ever listed by the pid of a run this file started (WR-13).

/** The run-bounded pids of the scope runs this file started; afterAll lists their units and expects none. */
const scopeRuns: number[] = [];

afterAll(() => {
  if (MEMORY_SKIP !== null) return;
  const left = scopeRuns.flatMap((pid) => unitsOfRun(pid));
  for (const unit of left) {
    // Only units of runs this file started: stop them so none outlives the suite, then fail below.
    spawnSync("systemctl", ["--user", "stop", unit], { stdio: "ignore", timeout: 10_000 });
    spawnSync("systemctl", ["--user", "reset-failed", unit], { stdio: "ignore", timeout: 10_000 });
  }
  expect(left, "no unit of a run this file started is left").toEqual([]);
});

/** `--check-left` or `--stop-left` with the caller's own PATH, so systemctl is found. */
function scopeMode(mode: "--check-left" | "--stop-left", handle: string): Ran {
  return run(mkTmp("grugops-run-bounded-scope-mode-"), [mode, handle]);
}

describe("left running on the scope route: the unit is the handle (plan 49-15, D-25, IN-01)", () => {
  // W50-T137: platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run
  it.skipIf(MEMORY_SKIP !== null)("a leftover in the group and one started detached are both named with the unit as handle; --stop-left stops both and no unit is left", async () => {
    const cwd = mkTmp("grugops-run-bounded-scope-left-");
    const pidFile = join(cwd, "children.pid");
    const command =
      "const { spawn } = require('node:child_process');" +
      `const a = spawn(process.execPath, ['-e', ${JSON.stringify(NEVER_ENDS)}], { stdio: 'ignore' });` +
      `const b = spawn(process.execPath, ['-e', ${JSON.stringify(NEVER_ENDS)}], { stdio: 'ignore', detached: true });` +
      "require('node:fs').writeFileSync(process.env.PID_FILE, a.pid + ' ' + b.pid); process.exit(0);";
    const r = run(cwd, ["--time", "60", "--", process.execPath, "-e", command], { ...process.env, PID_FILE: pidFile });
    scopeRuns.push(r.pid);
    const [a, b] = madePids(pidFile) as [number, number];
    expect(r.status, r.stderr).toBe(0);
    expect(lines(r).at(-1)).toBe("run-bounded: finished with exit 0");
    const line = leftLine(r);
    expect(line).toMatch(new RegExp(`^run-bounded: left running: 2 processes \\(pid \\d+ [^,]+, pid \\d+ [^)]+\\); systemd ends them at the time limit; handle grugops-bounded-${r.pid}-[0-9a-f]{8}$`));
    expect(line).toContain(`pid ${a} `);
    expect(line).toContain(`pid ${b} `);
    expect(alive(a) && alive(b), "the run stops nothing it reports").toBe(true);
    const handle = handleOf(line);
    expect(unitsOfRun(r.pid), "the unit is left for the Orchestrator").toEqual([`${handle}.scope`]);

    const checked = scopeMode("--check-left", handle);
    expect(checked.status, checked.stderr).toBe(1);
    expect(checked.stdout).toMatch(new RegExp(`^left running: 2 processes .*; systemd ends them at the time limit; handle ${handle}\n$`));

    const stopped = scopeMode("--stop-left", handle);
    expect(stopped.status, stopped.stderr).toBe(0);
    expect(stopped.stdout).toBe(`stopped ${handle} (2 processes)\n`);
    expect(await goneWithin(a, 3000), `leftover ${a} still runs`).toBe(true);
    expect(await goneWithin(b, 3000), `detached leftover ${b} still runs`).toBe(true);
    expect(unitsOfRun(r.pid)).toEqual([]);
  });

  // W50-T138: platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run
  it.skipIf(MEMORY_SKIP !== null)("--check-left after systemd ended the scope at its time limit prints nothing left, exits 0 and clears the failed unit", async () => {
    const cwd = mkTmp("grugops-run-bounded-scope-timeout-");
    const pidFile = join(cwd, "children.pid");
    const r = run(cwd, ["--time", "2", "--", process.execPath, "-e", leaveScript(1, 0)], { ...process.env, PID_FILE: pidFile });
    scopeRuns.push(r.pid);
    const [pid] = madePids(pidFile) as [number];
    expect(r.status, r.stderr).toBe(0);
    const handle = handleOf(leftLine(r));
    expect(await goneWithin(pid, 8000), "systemd ended the leftover at RuntimeMaxSec").toBe(true);
    const checked = scopeMode("--check-left", handle);
    expect(checked.status, checked.stderr).toBe(0);
    expect(checked.stdout).toBe(`nothing left ${handle}\n`);
    expect(unitsOfRun(r.pid)).toEqual([]);
  });

  // W50-T139: platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run
  it.skipIf(MEMORY_SKIP !== null)("a SIGTERM as soon as the first line appears ends with no unit of this run listed (IN-01)", async () => {
    const cwd = mkTmp("grugops-run-bounded-scope-early-");
    const p = spawn(process.execPath, [HOST_JS, "--", process.execPath, "-e", NEVER_ENDS], { cwd, stdio: ["ignore", "ignore", "pipe"] });
    const runPid = p.pid as number;
    scopeRuns.push(runPid);
    let stderr = "";
    const exited = new Promise<number | null>((resolve) => p.on("exit", (code) => resolve(code)));
    p.stderr.on("data", (d: Buffer) => {
      const first = stderr === "";
      stderr += d.toString("utf8");
      if (first) p.kill("SIGTERM");
    });
    const code = await Promise.race([exited, new Promise<"hung">((r) => setTimeout(() => r("hung"), 15_000))]);
    expect(code, stderr).toBe(143);
    expect(unitsOfRun(runPid), stderr).toEqual([]);
  });

  // W50-T140: platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run
  it.skipIf(MEMORY_SKIP !== null)("a run that leaves nothing ends with no unit of this run listed", () => {
    const cwd = mkTmp("grugops-run-bounded-scope-none-");
    const r = run(cwd, ["--", process.execPath, "-e", "process.exit(0)"]);
    scopeRuns.push(r.pid);
    expect(r.status, r.stderr).toBe(0);
    expect(lines(r).some((l) => l.includes("left running"))).toBe(false);
    expect(unitsOfRun(r.pid)).toEqual([]);
  });

  // W50-T141: platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run
  it.skipIf(MEMORY_SKIP !== null)("the time limit still kills the whole tree on the scope route, and no unit is left (D-01, IN-01)", () => {
    const cwd = mkTmp("grugops-run-bounded-scope-time-");
    const r = run(cwd, ["--time", "2", "--", process.execPath, "-e", NEVER_ENDS]);
    scopeRuns.push(r.pid);
    expect(r.status, r.stderr).toBe(124);
    expect(unitsOfRun(r.pid)).toEqual([]);
  });
});

describe("a forged or stale handle stops nothing (plan 49-15, D-25, T-49-69)", () => {
  /** A detached node process that never ends, leading its own group, tracked for cleanup. */
  function leader(): number {
    const p = spawn(process.execPath, ["-e", NEVER_ENDS], { detached: true, stdio: "ignore" });
    p.unref();
    const pid = p.pid as number;
    track(pid);
    return pid;
  }

  /** Wait until /proc shows `pid` (its start time is readable), up to 5 s. */
  async function started(pid: number): Promise<string> {
    const until = Date.now() + 5000;
    while (startOf(pid) === null && Date.now() < until) await new Promise((r) => setTimeout(r, 20));
    const start = startOf(pid);
    expect(start, `PREMISE: process ${pid} started`).not.toBeNull();
    return start as string;
  }

  // W50-T142: platform: no /proc start times or process groups off Linux; on Windows --check-left/--stop-left are refused
  it.skipIf(LINUX_SKIP !== null)("the caller's own group is refused, and the process the handle names still runs", async () => {
    // A detached wrapper W leads a new group, starts a witness S and a waiter X in it, and exits. X waits until W has
    // ended, then runs `--stop-left group-W-S.<start>`, so run-bounded's own group is the handle's group, which has no
    // leader and holds a witness with the right start time: only the caller's-own-group rule refuses it. Were that rule
    // missing, the signal would reach group W only, never this test's own group.
    const cwd = mkTmp("grugops-run-bounded-own-group-");
    const witnessFile = join(cwd, "witness.pid");
    const handleFile = join(cwd, "handle");
    const resultFile = join(cwd, "result.json");
    const waiter =
      "const fs = require('node:fs'); const { spawnSync } = require('node:child_process');" +
      "const w = Number(process.env.WRAPPER);" +
      "const ended = () => { try { const t = fs.readFileSync(`/proc/${w}/stat`, 'utf8'); return t.slice(t.lastIndexOf(')') + 2)[0] === 'Z'; } catch { return true; } };" +
      "const until = Date.now() + 10000; while (!ended() && Date.now() < until) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);" +
      "const r = spawnSync(process.execPath, [process.env.HOST_JS, '--stop-left', fs.readFileSync(process.env.HANDLE_FILE, 'utf8')], { encoding: 'utf8', timeout: 20000 });" +
      "fs.writeFileSync(process.env.RESULT_FILE, JSON.stringify({ status: r.status, stdout: r.stdout, stderr: r.stderr }));";
    const wrapper =
      "const fs = require('node:fs'); const { spawn } = require('node:child_process');" +
      `const s = spawn(process.execPath, ['-e', ${JSON.stringify(NEVER_ENDS)}], { stdio: 'ignore' });` +
      "fs.writeFileSync(process.env.WITNESS_FILE, String(s.pid));" +
      "let t = ''; const until = Date.now() + 5000; while (Date.now() < until) { try { t = fs.readFileSync(`/proc/${s.pid}/stat`, 'utf8'); break; } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20); } }" +
      "const start = t.slice(t.lastIndexOf(')') + 2).split(' ')[19];" +
      "fs.writeFileSync(process.env.HANDLE_FILE, `group-${process.pid}-${s.pid}.${start}`);" +
      `spawn(process.execPath, ['-e', ${JSON.stringify(waiter)}], { stdio: 'ignore', env: { ...process.env, WRAPPER: String(process.pid) } });` +
      "process.exit(0);";
    const w = spawn(process.execPath, ["-e", wrapper], {
      detached: true,
      stdio: "ignore",
      env: { ...process.env, HOST_JS, WITNESS_FILE: witnessFile, HANDLE_FILE: handleFile, RESULT_FILE: resultFile },
    });
    await new Promise((resolve) => w.on("exit", resolve));
    const [witness] = madePids(witnessFile) as [number];
    const until = Date.now() + 20_000;
    while (!existsSync(resultFile) && Date.now() < until) await new Promise((r) => setTimeout(r, 50));
    expect(existsSync(resultFile), "PREMISE: the waiter ran run-bounded and wrote its result").toBe(true);
    const handle = readFileSync(handleFile, "utf8");
    const result = JSON.parse(readFileSync(resultFile, "utf8")) as { status: number; stdout: string; stderr: string };
    expect(result.status, result.stderr).toBe(1);
    expect(result.stdout).toBe(`refused ${handle}: it is the caller's own process group\n`);
    expect(alive(witness), "the witness still runs").toBe(true);
  });

  // W50-T143: platform: no /proc start times or process groups off Linux; on Windows --check-left/--stop-left are refused
  it.skipIf(LINUX_SKIP !== null)("a group whose leader still runs is refused, and the leader still runs", async () => {
    const pid = leader();
    const handle = `group-${pid}-${pid}.${await started(pid)}`;
    for (const mode of ["--check-left", "--stop-left"] as const) {
      const r = leftMode(mode, handle);
      expect(r.status, r.stderr).toBe(1);
      expect(r.stdout).toBe(`refused ${handle}: its leader still runs, so it is not the group of a finished command\n`);
    }
    expect(alive(pid)).toBe(true);
  });

  // W50-T144: platform: no /proc start times or process groups off Linux; on Windows --check-left/--stop-left are refused
  it.skipIf(LINUX_SKIP !== null)("witnesses that all ended, or a start time that differs, are refused, and the members still run", async () => {
    const cwd = mkTmp("grugops-run-bounded-forged-");
    const pidFile = join(cwd, "children.pid");
    const r = run(cwd, ["--", process.execPath, "-e", leaveScript(1, 0)], { ...process.env, PATH: emptyPath(), PID_FILE: pidFile });
    const [pid] = madePids(pidFile) as [number];
    const real = handleOf(leftLine(r));
    const m = /^group-(\d+)-(\d+)\.(\d+)$/.exec(real) as RegExpExecArray;
    expect(m, real).not.toBeNull();
    const [pgid, start] = [m[1] as string, m[3] as string];
    // The command itself (pid = the group id) has ended, so it no longer witnesses the group.
    const ended = `group-${pgid}-${pgid}.${start}`;
    const otherStart = `group-${pgid}-${pid}.${Number(start) + 1}`;
    for (const handle of [ended, otherStart]) {
      for (const mode of ["--check-left", "--stop-left"] as const) {
        const f = leftMode(mode, handle);
        expect(f.status, f.stderr).toBe(1);
        expect(f.stdout).toMatch(new RegExp(`^refused ${handle.replace(/\./g, "\\.")}: no process it names still runs in that group`));
      }
    }
    expect(alive(pid), "the member still runs").toBe(true);
    expect(leftMode("--stop-left", real).status).toBe(0);
    expect(await goneWithin(pid, 3000)).toBe(true);
  });

  // W50-T145: platform: no process groups or systemd scopes on Windows; --check-left/--stop-left are refused there
  it.skipIf(POSIX_SKIP !== null)("a scope handle whose run-bounded pid still runs is refused for --stop-left", async () => {
    const pid = leader();
    await started(pid).catch(() => "");
    const handle = `grugops-bounded-${pid}-0a1b2c3d`;
    const r = leftMode("--stop-left", handle);
    expect(r.status, r.stderr).toBe(1);
    expect(r.stdout).toBe(`refused ${handle}: its run is still going, and run-bounded's own limits end it\n`);
    expect(alive(pid)).toBe(true);
  });

  for (const [label, args] of [
    ["a malformed handle", ["--stop-left", "group-1-2.3"]],
    ["another unit's name", ["--check-left", "user@1000.service"]],
    ["two modes", ["--check-left", "group-4200-4242.1", "--stop-left", "group-4200-4242.1"]],
    ["a mode with `--`", ["--stop-left", "group-4200-4242.1", "--", process.execPath, "-e", "0"]],
    ["a mode with no value", ["--stop-left"]],
    ["a mode beside --time", ["--time", "5", "--check-left", "group-4200-4242.1"]],
  ] as const) {
    it(`${label} is refused with exit 125 and one line`, () => {
      const r = run(mkTmp("grugops-run-bounded-mode-bad-"), args);
      expect(r.status, r.stderr).toBe(125);
      expect(r.stdout).toBe("");
      expect(lines(r)).toHaveLength(1);
      expect(r.stderr).toMatch(/^run-bounded: refused: /);
    });
  }
});

// ── plan 50-18 (review WR-02, WIN-03): the last line says killed only when that is known. It names what was checked: ──
// the systemd scope in a scope (50-REVIEW WR-09), the process group on the group route (plan 50-23, review WR-06), and
// the process tree on Windows.
// A stop can fail: taskkill can be missing, refused or too slow, a group kill can be refused, and a scope can be
// unreadable. Each case stages one such stop with a preload file (`node --import <file URL> run-bounded.js ...`), so
// run-bounded itself has no test switch. A command that survives a stop keeps run-bounded's output open, so these cases
// read that output from files, never through pipes, and end what they left running before they return.

/**
 * What every preload file starts with. `written` waits for a pid file, so no stop comes before its command has started.
 * As run-bounded exits, right after its last line, the pids that still run are written to ALIVE_FILE. That is the moment
 * the line speaks of, and on Windows it is the last one: there Node ends a child that is not detached when its parent
 * exits (a kill-on-close job object, libuv src/win/process.c; seen in windows-probe run 51623453604).
 */
const SEAM_HEAD = `
import cp from "node:child_process";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
const written = (name) => {
  const until = Date.now() + 10_000;
  while (Date.now() < until) {
    try { if (fs.readFileSync(process.env[name], "utf8") !== "") return; } catch {}
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
  }
};
process.on("exit", () => {
  const alive = [];
  for (const name of ["PID_FILE", "MEMBER_FILE"]) {
    try {
      const pid = Number(fs.readFileSync(process.env[name], "utf8"));
      process.kill(pid, 0);
      alive.push(pid);
    } catch {}
  }
  fs.writeFileSync(process.env.ALIVE_FILE, JSON.stringify(alive));
});
`;

/** The Windows route on every OS: taskkill is never started, and `answer` (a function body) stands for its result. */
function taskkillSeam(answer: string): string {
  return `${SEAM_HEAD}
const spawnSync = cp.spawnSync;
cp.spawnSync = (file, args, options) => {
  if (!String(file).endsWith("taskkill.exe")) return spawnSync(file, args, options);
  written("PID_FILE");
  ${answer}
};
syncBuiltinESMExports();
if (process.platform !== "win32") Object.defineProperty(process, "platform", { value: "win32" });
`;
}

/** `process.kill` of a group with a signal other than 0 does `body` instead; signal 0 only asks, and passes through. */
function groupKillSeam(body: string): string {
  return `${SEAM_HEAD}
const kill = process.kill.bind(process);
process.kill = (pid, signal) => {
  if (pid >= 0 || signal === 0) return kill(pid, signal);
  written("PID_FILE");
  ${body}
};
`;
}

const REFUSE_THE_KILL = 'throw Object.assign(new Error("kill EPERM"), { code: "EPERM" });';
const KILL_ONLY_THE_LEADER = 'return kill(-pid, "SIGKILL");';
const LET_THE_KILL_PASS = "return kill(pid, signal);";

/** Added to a seam: the process list cannot be read. An empty PATH already hides `ps`, which run-bounded uses off Linux. */
const NO_PROCESS_LIST = `
const readdirSync = fs.readdirSync;
fs.readdirSync = (dir, ...rest) => {
  if (dir === "/proc") throw Object.assign(new Error("EACCES"), { code: "EACCES" });
  return readdirSync(dir, ...rest);
};
syncBuiltinESMExports();
`;

/** Added to a seam: `statement` runs in run-bounded as soon as the command has written its pid. */
function onceStarted(statement: string): string {
  return `
const poll = setInterval(() => {
  try { if (fs.readFileSync(process.env.PID_FILE, "utf8") === "") return; } catch { return; }
  clearInterval(poll);
  ${statement}
}, 20);
`;
}

const THROW_UNEXPECTEDLY = onceStarted('throw new Error("staged fault");');

/**
 * The command: it starts one member, writes both pids, the member's first, and never ends. `detached` is a JavaScript
 * expression: when it is true, Node calls setsid for the member on POSIX.
 */
const commandWithAMember = (detached: string): string =>
  "const { spawn } = require('node:child_process'); const fs = require('node:fs');" +
  `const m = spawn(process.execPath, ['-e', ${JSON.stringify(NEVER_ENDS)}], { stdio: 'ignore', windowsHide: true, detached: ${detached} });` +
  "fs.writeFileSync(process.env.MEMBER_FILE, String(m.pid)); fs.writeFileSync(process.env.PID_FILE, String(process.pid));" +
  NEVER_ENDS;

/**
 * The member stays in the command's own group or tree. On Windows it is detached, or the job object above would end it
 * with the command; it is still the command's child.
 */
const COMMAND_WITH_A_MEMBER = commandWithAMember("process.platform === 'win32'");

/** The member calls setsid, so on POSIX it has left the command's group and a kill of that group does not reach it. */
const COMMAND_WITH_A_SETSID_MEMBER = commandWithAMember("true");

/**
 * The command starts a nested run-bounded, and the member is the command of that inner run (50-REVIEW WR-09). The inner
 * run gives it a process group of its own, and a scope of its own where it can, so the stop of the outer run ends the
 * inner run-bounded but not the member. The two nested cases below exist because the last line once said that the whole
 * process tree was killed while such a member still ran.
 * The member ends by itself after 60 s, so it never runs on without end. The command writes its own pid only once the
 * member's pid is there, so a written PID_FILE proves that the nested command runs.
 */
const COMMAND_WITH_A_NESTED_RUN =
  "const { spawn } = require('node:child_process'); const fs = require('node:fs');" +
  `const inner = ${JSON.stringify(
    "require('node:fs').writeFileSync(process.env.MEMBER_FILE, String(process.pid)); setTimeout(() => {}, 60_000);",
  )};` +
  `spawn(process.execPath, [${JSON.stringify(HOST_JS)}, '--time', '60', '--', process.execPath, '-e', inner], { stdio: 'ignore', windowsHide: true });` +
  "const poll = setInterval(() => {" +
  " try { if (fs.readFileSync(process.env.MEMBER_FILE, 'utf8') === '') return; } catch { return; }" +
  " clearInterval(poll); fs.writeFileSync(process.env.PID_FILE, String(process.pid)); }, 20);" +
  NEVER_ENDS;

/** The seam of the two nested cases: a SIGTERM to run-bounded once the nested command runs, so no time limit can miss it. */
const SIGTERM_ONCE_STARTED = SEAM_HEAD + onceStarted('process.kill(process.pid, "SIGTERM");');

/** The pid written to `file`, or null when there is none. */
function pidIn(file: string): number | null {
  const pid = existsSync(file) ? Number(readFileSync(file, "utf8")) : 0;
  return Number.isSafeInteger(pid) && pid > 1 ? pid : null;
}

/** The pids run-bounded saw running as it exited (SEAM_HEAD), or null when it did not get to write them. */
function aliveIn(file: string): number[] | null {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as number[];
  } catch {
    return null;
  }
}

/** End the tracked process `pid` and wait until it is gone. A pid that is no longer tracked was seen gone: no signal. */
async function endPid(pid: number): Promise<void> {
  const entry = made.find((m) => m.pid === pid);
  if (entry === undefined) return;
  if (!stillSame(entry)) return forget(pid);
  try {
    process.kill(pid, "SIGKILL");
  } catch {
    // ended between the look and the signal
  }
  expect(await goneWithin(pid, 5000), `process ${pid} of this case still runs after its cleanup`).toBe(true);
}

/** A stop that was staged: what run-bounded printed, its last line, the two pids, and which of them ran as it exited. */
interface StagedStop {
  readonly r: Ran;
  readonly last: string;
  readonly pid: number;
  readonly member: number;
  readonly aliveAtExit: readonly number[];
}

/**
 * run-bounded with the preload `seam` around `command`, its output captured in two files, then `check`.
 * Both processes are ended before this returns, also when an assertion fails. One that had ended as run-bounded exited
 * is never tracked, so it gets no signal.
 */
async function withStagedStop(
  seam: string,
  check: (s: StagedStop) => void | Promise<void>,
  { time = 1, path = emptyPath() as string | undefined, command = COMMAND_WITH_A_MEMBER } = {},
): Promise<void> {
  const cwd = mkTmp("grugops-run-bounded-staged-");
  const file = (name: string): string => join(cwd, name);
  const tracked: number[] = [];
  writeFileSync(file("seam.mjs"), seam);
  try {
    const out = openSync(file("out"), "w");
    const err = openSync(file("err"), "w");
    const start = Date.now();
    const r = spawnSync(
      process.execPath,
      ["--import", pathToFileURL(file("seam.mjs")).href, HOST_JS, "--time", String(time), "--", process.execPath, "-e", command],
      {
        cwd,
        env: { ...process.env, PATH: path, PID_FILE: file("command.pid"), MEMBER_FILE: file("member.pid"), ALIVE_FILE: file("alive.json") },
        stdio: ["ignore", out, err],
        timeout: 30_000,
      },
    );
    const ms = Date.now() - start;
    closeSync(out);
    closeSync(err);
    const ran: Ran = { pid: r.pid, status: r.status, stdout: readFileSync(file("out"), "utf8"), stderr: readFileSync(file("err"), "utf8"), ms };
    const pids = [pidIn(file("command.pid")), pidIn(file("member.pid"))];
    const aliveAtExit = aliveIn(file("alive.json"));
    for (const pid of pids) if (pid !== null && (aliveAtExit === null || aliveAtExit.includes(pid))) tracked.push(pid);
    for (const pid of tracked) track(pid);
    expect(r.error, `run-bounded did not finish in bounded time\n${ran.stderr}`).toBeUndefined();
    expect(pids, `PREMISE: the command and its member started and wrote their pids\n${ran.stderr}`).not.toContain(null);
    const [pid, member] = pids as [number, number];
    if (aliveAtExit === null) throw new Error(`PREMISE: run-bounded wrote which of the two still ran\n${ran.stderr}`);
    expect(
      made.map((m) => m.pid).filter((p) => !aliveAtExit.includes(p)),
      "a pid that had ended as run-bounded exited is not tracked",
    ).toEqual([]);
    await check({ r: ran, last: lines(ran).at(-1) ?? "", pid, member, aliveAtExit });
  } finally {
    // On Windows the job object ends the command once run-bounded is gone, so it gets a second to end by itself.
    const commandPid = pidIn(file("command.pid"));
    if (process.platform === "win32" && commandPid !== null && tracked.includes(commandPid)) await goneWithin(commandPid, 1000);
    for (const pid of tracked) await endPid(pid);
  }
}

describe("the last line says killed only when that is known (review WR-02)", () => {
  const KILL_THE_COMMAND = 'process.kill(Number(args[1]), "SIGKILL");';
  const NO_GROUPS = "W50-T267: Windows has no process groups, so run-bounded takes the taskkill route there";

  it("Windows route: taskkill cannot start: exit 124, and the line says the tree may still run", async () => {
    const seam = taskkillSeam('return { status: null, signal: null, error: Object.assign(new Error("spawnSync ENOENT"), { code: "ENOENT" }) };');
    await withStagedStop(seam, ({ r, last, pid, aliveAtExit }) => {
      expect(r.status, r.stderr).toBe(124);
      expect(last).toBe(`run-bounded: stopped at time limit 1 s (the process tree may still run, pid ${pid}; taskkill did not run (ENOENT))`);
      expect(aliveAtExit, "PREMISE: the command outlived the stop").toContain(pid);
    });
  });

  it("Windows route: taskkill exits 0 but the command does not end: the line says the tree may still run", async () => {
    await withStagedStop(taskkillSeam("return { status: 0, signal: null };"), ({ r, last, pid, aliveAtExit }) => {
      expect(r.status, r.stderr).toBe(124);
      expect(last).toBe(`run-bounded: stopped at time limit 1 s (the process tree may still run, pid ${pid})`);
      expect(aliveAtExit, "PREMISE: the command outlived the stop").toContain(pid);
    });
  });

  for (const [label, answer, words] of [
    ["exits 128 because the command had just ended", "return { status: 128, signal: null };", "taskkill exited 128"],
    [
      "does not finish in its 10 s",
      'return { status: null, signal: "SIGTERM", error: Object.assign(new Error("spawnSync ETIMEDOUT"), { code: "ETIMEDOUT" }) };',
      "taskkill did not finish in 10 s",
    ],
  ] as const) {
    it(`Windows route: taskkill ${label}: the line says the rest of the tree may still run`, async () => {
      await withStagedStop(taskkillSeam(`${KILL_THE_COMMAND} ${answer}`), ({ r, last, pid, member, aliveAtExit }) => {
        expect(r.status, r.stderr).toBe(124);
        expect(last).toBe(`run-bounded: stopped at time limit 1 s (pid ${pid} ended, but the rest of its process tree may still run; ${words})`);
        expect(aliveAtExit, "PREMISE: only the rest of the tree outlived the stop").toEqual([member]);
      });
    });
  }

  it("Windows route: taskkill exits 0 and the command ended: the line says killed", async () => {
    await withStagedStop(taskkillSeam(`${KILL_THE_COMMAND} return { status: 0, signal: null };`), ({ r, last }) => {
      expect(r.status, r.stderr).toBe(124);
      expect(last).toBe("run-bounded: stopped at time limit 1 s (process tree killed)");
    });
  });

  it("group route: the kill is refused (EPERM): the line says the tree may still run", async (ctx) => {
    ctx.skip(process.platform === "win32", NO_GROUPS);
    await withStagedStop(groupKillSeam(REFUSE_THE_KILL), ({ r, last, pid, aliveAtExit }) => {
      expect(r.status, r.stderr).toBe(124);
      expect(last).toBe(`run-bounded: stopped at time limit 1 s (the process tree may still run, pid ${pid})`);
      expect(aliveAtExit, "PREMISE: the command outlived the stop").toContain(pid);
    });
  });

  it("group route: the command ended but a member of its group still runs: the line says the rest may still run", async (ctx) => {
    ctx.skip(process.platform === "win32", NO_GROUPS);
    await withStagedStop(groupKillSeam(KILL_ONLY_THE_LEADER), ({ r, last, pid, member, aliveAtExit }) => {
      expect(r.status, r.stderr).toBe(124);
      expect(last).toBe(`run-bounded: stopped at time limit 1 s (pid ${pid} ended, but the rest of its process tree may still run)`);
      expect(aliveAtExit, "PREMISE: only the group member outlived the stop").toEqual([member]);
    });
  });

  it("group route: a forwarded SIGTERM is worded the same way, with exit 143", async (ctx) => {
    ctx.skip(process.platform === "win32", NO_GROUPS);
    const seam = groupKillSeam(KILL_ONLY_THE_LEADER) + onceStarted('kill(process.pid, "SIGTERM");');
    await withStagedStop(seam, ({ r, last, pid }) => {
      expect(r.status, r.stderr).toBe(143);
      expect(last).toBe(`run-bounded: stopped by SIGTERM (pid ${pid} ended, but the rest of its process tree may still run)`);
    }, { time: 20 });
  });

  it("group route: with no process list, a member that still runs is seen by signal 0", async (ctx) => {
    ctx.skip(process.platform === "win32", NO_GROUPS);
    await withStagedStop(groupKillSeam(KILL_ONLY_THE_LEADER) + NO_PROCESS_LIST, ({ r, last, pid }) => {
      expect(r.status, r.stderr).toBe(124);
      expect(last).toBe(`run-bounded: stopped at time limit 1 s (pid ${pid} ended, but the rest of its process tree may still run)`);
    });
  });

  it("group route: with no process list, a group that is gone is known killed by signal 0", async (ctx) => {
    ctx.skip(process.platform === "win32", NO_GROUPS);
    await withStagedStop(groupKillSeam(LET_THE_KILL_PASS) + NO_PROCESS_LIST, ({ r, last }) => {
      expect(r.status, r.stderr).toBe(124);
      expect(last).toBe("run-bounded: stopped at time limit 1 s (process group killed)");
    });
  });

  it("group route: a process that called setsid outlives the stop, and the line names only the group (review WR-06)", async (ctx) => {
    ctx.skip(
      process.platform === "win32",
      "W50-T270: Windows has no setsid and no process group, so run-bounded takes the taskkill route there",
    );
    await withStagedStop(groupKillSeam(LET_THE_KILL_PASS), ({ r, last, member, aliveAtExit }) => {
      expect(r.status, r.stderr).toBe(124);
      expect(last).toBe("run-bounded: stopped at time limit 1 s (process group killed)");
      expect(aliveAtExit, "the command is gone, and the member that called setsid still runs").toEqual([member]);
    }, { command: COMMAND_WITH_A_SETSID_MEMBER });
  });

  it("group route: an unexpected error whose kill is refused says so in the Error line, with exit 125", async (ctx) => {
    ctx.skip(process.platform === "win32", NO_GROUPS);
    await withStagedStop(groupKillSeam(REFUSE_THE_KILL) + THROW_UNEXPECTEDLY, ({ r, last, pid, aliveAtExit }) => {
      expect(r.status, r.stderr).toBe(125);
      expect(last).toBe(
        "Error: run-bounded stopped unexpectedly (staged fault). " +
          `The command's process tree was not seen to end: the process tree may still run, pid ${pid}.`,
      );
      expect(aliveAtExit, "PREMISE: the command outlived the stop").toContain(pid);
    }, { time: 20 });
  });

  it("group route: an unexpected error after the command had ended names what may still run, never `No command was started`", async (ctx) => {
    ctx.skip(process.platform === "win32", NO_GROUPS);
    const throwOnTheLastLine = `
const write = process.stderr.write.bind(process.stderr);
let thrown = false;
process.stderr.write = (text, ...rest) => {
  if (!thrown && String(text).includes("stopped at time limit")) { thrown = true; throw new Error("staged fault"); }
  return write(text, ...rest);
};
`;
    await withStagedStop(groupKillSeam(KILL_ONLY_THE_LEADER) + throwOnTheLastLine, ({ r, last, pid }) => {
      expect(r.status, r.stderr).toBe(125);
      expect(last).toBe(
        "Error: run-bounded stopped unexpectedly (staged fault). " +
          `The command's process tree was not seen to end: pid ${pid} ended, but the rest of its process tree may still run.`,
      );
    });
  });

  it("group route: the command of a nested run-bounded outlives the stop, and the line names only the group (50-REVIEW WR-09)", async (ctx) => {
    ctx.skip(process.platform === "win32", NO_GROUPS);
    // The inner run inherits the empty PATH, so it has no scope either.
    await withStagedStop(SIGTERM_ONCE_STARTED, ({ r, last, member, aliveAtExit }) => {
      expect(r.status, r.stderr).toBe(143);
      expect(last).toBe("run-bounded: stopped by SIGTERM (process group killed)");
      expect(aliveAtExit, "the command is gone, and the command of the nested run still runs").toEqual([member]);
    }, { time: 20, command: COMMAND_WITH_A_NESTED_RUN });
  });

  for (const [route, pathOf] of [
    ["the default route", () => process.env.PATH],
    ["the no-scope route", () => emptyPath()],
  ] as const) {
    it(`every OS, ${route}: an unexpected error whose stop works names what was stopped, and it is gone`, async () => {
      await withStagedStop(SEAM_HEAD + THROW_UNEXPECTEDLY, async ({ r, last, pid, member }) => {
        if (lines(r)[0]?.endsWith("(systemd scope)")) scopeRuns.push(r.pid);
        const what = killedWords(r.stderr).replace(" killed", "");
        expect(r.status, r.stderr).toBe(125);
        expect(last).toBe(`Error: run-bounded stopped unexpectedly (staged fault). The command's ${what} was killed.`);
        expect(await goneWithin(pid, 3000), `command ${pid} still runs`).toBe(true);
        expect(await goneWithin(member, 3000), `its member ${member} still runs`).toBe(true);
      }, { time: 20, path: pathOf() });
    });
  }

  // W50-T268: platform: no systemd user scope off Linux, so the scope route cannot run
  it.skipIf(MEMORY_SKIP !== null)("scope route: the scope cannot be read after the stop: the line does not say killed", async () => {
    const seam = `${SEAM_HEAD}
const spawnSync = cp.spawnSync;
let killed = false;
cp.spawnSync = (file, args, options) => {
  if (file === "systemctl" && args.includes("show") && killed) return { status: 1, signal: null, stdout: "", stderr: "" };
  if (file === "systemctl" && args.includes("kill")) { written("PID_FILE"); killed = true; }
  return spawnSync(file, args, options);
};
syncBuiltinESMExports();
`;
    await withStagedStop(seam, ({ r, last, pid }) => {
      scopeRuns.push(r.pid);
      expect(r.status, r.stderr).toBe(124);
      expect(lines(r)[0]).toContain("(systemd scope)");
      expect(last).toBe(`run-bounded: stopped at time limit 1 s (pid ${pid} ended, but the rest of its process tree may still run)`);
    }, { path: process.env.PATH });
  });

  // W50-T268: platform: no systemd user scope off Linux, so the scope route cannot run
  it.skipIf(MEMORY_SKIP !== null)("scope route: the command of a nested run-bounded outlives the stop, and the line names only the scope (50-REVIEW WR-09)", async () => {
    await withStagedStop(SIGTERM_ONCE_STARTED, async ({ r, last, member, aliveAtExit }) => {
      scopeRuns.push(r.pid);
      // The member's scope is the inner run's own: its name carries the inner run's pid, and it still holds that run's limits.
      const cgroup = readFileSync(`/proc/${member}/cgroup`, "utf8");
      const innerRun = Number(/grugops-bounded-(\d+)-[0-9a-f]{8}\.scope/.exec(cgroup)?.[1] ?? 0);
      if (innerRun > 0) scopeRuns.push(innerRun);
      expect(r.status, r.stderr).toBe(143);
      expect(lines(r)[0]).toContain("(systemd scope)");
      expect(last).toBe("run-bounded: stopped by SIGTERM (systemd scope killed)");
      expect(aliveAtExit, "the command is gone, and the command of the nested run still runs").toEqual([member]);
      expect(innerRun, `the member runs in a scope of run-bounded: ${cgroup}`).toBeGreaterThan(0);
      expect(innerRun, "that scope is the inner run's, not the outer run's").not.toBe(r.pid);
      // The scope ends with its last process, a moment later; wait for it, so the unit check after all cases cannot race.
      await endPid(member);
      const until = Date.now() + 5000;
      while (unitsOfRun(innerRun).length > 0 && Date.now() < until) await new Promise((done) => setTimeout(done, 50));
      expect(unitsOfRun(innerRun), "the inner run's scope is gone once its command ended").toEqual([]);
    }, { time: 20, path: process.env.PATH, command: COMMAND_WITH_A_NESTED_RUN });
  });
});
