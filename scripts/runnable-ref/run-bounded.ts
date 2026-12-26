// run-bounded.ts — the host bounded runner (phase 49, plan 49-01, BOUND-01, BOUND-02, D-01..D-07).
//
// WHAT IT IS. A kit-shipped runnable in the shape of claim.ts and upstream.ts: authored here, compiled to a committed
// run-bounded.js, installed to tools/grugops/run-bounded.js and run on a host with only Node present. An agent runs
// every probe, fuzzer, stress loop, benchmark or one-off script through it, and any command it expects might outlast
// the host's tool timeout (D-05), so a runaway command ends at a wall-clock limit. While the command runs, the time
// limit stops it with its process tree; the residuals under THE KILL name what can outlive that stop. A command that
// ends by itself may leave processes running; run-bounded stops none of them, but names them with a handle that the
// two modes below take (LEFT RUNNING, D-25):
//   node run-bounded.js [--time <seconds>] [--memory <N>K|M|G|<P>%] -- <command> [args...]
//   node run-bounded.js --check-left <handle>
//   node run-bounded.js --stop-left <handle>
// `--time` is whole seconds; with none the limit is `bounded_run.time_default_seconds` (600 s by default) and a value
// above `bounded_run.time_ceiling_seconds` (3600 s by default) is refused (D-01, D-02). No time value may be above
// 2147483 s (about 24.8 days), the longest a Node timer holds (BOUNDED_RUN_MAX_SECONDS, plan 49-14, WR-08). `--memory` is a byte size in
// binary units or a percent of total RAM; with none the cap is `bounded_run.memory_default_percent` (25% by default)
// and a value above `bounded_run.memory_ceiling_percent` (50% by default) is refused (D-03). The four numbers are read
// at each run from the `bounded_run` object of the factory.config.json in the first `.grugops` directory found walking
// up from the working directory; with none the built-in numbers apply (D-04). An unusable default falls back to its
// built-in number with a note; a file that is not valid JSON, a top level or `bounded_run` that is not an object, and an
// unusable ceiling are refused with exit 125, so a damaged file never raises a ceiling a human set (plan 49-14, WR-07).
//   `--` is required, and everything after it is the command and its arguments, passed as an argument array to an
// exec-form spawn with the shell option off. run-bounded never joins them into a command string, never reads, parses
// or classifies the command, and starts no shell unless the caller names one after `--` (CLAUDE.md, 33.1 D-17).
//
// THE MEMORY CAP (D-06). On Linux, run-bounded first probes for a systemd user scope by running `true` through
// `systemd-run --user --scope --expand-environment=no` with the very properties the run will use (`MemoryMax=<bytes>`,
// `MemorySwapMax=0`, `RuntimeMaxSec=<seconds>`, `OOMPolicy=stop`), because systemd-run's own failure is exit 1, like a
// child's (49-RESEARCH.md M6). `--expand-environment=no` keeps systemd-run from expanding `$NAME` in the command's
// arguments, so they reach the command verbatim; a systemd without that flag fails the probe and gets no scope. On exit 0 the command runs in its own transient scope, `grugops-bounded-<pid>-<8 hex>.scope`, so a runaway
// command is ended by the kernel inside that scope and never takes the caller's scope with it. The cap printed is the
// exact byte count passed to `MemoryMax`, shown in GiB with one decimal. Anywhere else (macOS, Windows, Linux without a
// user systemd, or any probe failure) the run keeps the time limit, prints `memory: not enforced` and still runs the
// command: run-bounded never polls a process's memory and never refuses to run for want of a cap.
//   On the scope route run-bounded resolves the command through PATH itself before the scope starts, so a command
// that is not found or not executable is still exit 127 or 126 and never systemd-run's own exit 1. After the command
// ends, it reads the scope's `Result`: `oom-kill` is the memory limit and `timeout` the time limit (RuntimeMaxSec).
// After every kill (the time limit, the memory limit, a forwarded signal, an unexpected error) and after a run that
// left nothing running, it runs `systemctl --user stop` and then `reset-failed` on the scope until systemd no longer
// lists it (plan 49-15, IN-01), so failed units do not pile up. A scope that still holds what a finished command left
// is kept for the Orchestrator's `--check-left` or `--stop-left`, which clear it. Every systemd call is exec form with
// the shell option off and a short timeout; a status it cannot read leaves the command's own code to pass through.

// THE EXIT CONTRACT (D-07). run-bounded does not promise exit 2: a child's own exit 2 passes through.
//   child's code → no limit fired: the command's own exit code, or 128 plus the signal number when a signal ended it.
//   exit 124     → the time limit fired (as GNU `timeout`): the kill is sent, and the last line says if it is known.
//   exit 123     → the memory limit fired inside the systemd scope: the kill is sent, and the last line says if it is
//                  known.
//   exit 125     → run-bounded could not run: a bad argument, a handle the grammar refuses or a mode beside anything
//                  else, a limit above its ceiling, a config it cannot read, a damaged config (not valid JSON, a top
//                  level or `bounded_run` that is not an object, or an unusable ceiling; the line names the file), a
//                  bare `.cmd` or `.bat` command on Windows, or an unexpected error. Nothing starts; when
//                  an unexpected error comes after the start, the kill is sent first and the last line says if it is
//                  known.
//   exit 0       → for --check-left and --stop-left: `nothing left H` or `stopped H (N processes)` on stdout.
//   exit 1       → for --check-left and --stop-left, two meanings: a `left running:` line or `refused H: REASON`.
//                  The stdout line tells them apart: a `left running:` line means something still runs; a
//                  `refused H: REASON` line means the handle was refused and nothing was signalled.
//   exit 126/127 → the command was found but is not executable / was not found.
// Its own lines go to stderr, so the command's stdout stays the caller's to pipe. The first line names the limits that
// apply, such as `run-bounded: time 600 s enforced; memory 7.4 GiB enforced (systemd scope)` or
// `run-bounded: time 600 s enforced; memory: not enforced`. A config note follows as `run-bounded: note: <note>`. When
// the command ended and left processes running, `run-bounded: left running: ...` comes just before the last line. The
// last line is one of `run-bounded: finished with exit <code>`, `run-bounded: stopped at time limit <s> s (<tree>)`,
// `run-bounded: stopped at memory limit <x.y> GiB (<tree>)`, `run-bounded: stopped by <SIGNAL> (<tree>)` or
// `run-bounded: refused: <reason>`, or, for an unexpected error, one line starting `Error: `. `<tree>` says that the stop
// worked only when that is known (THE KILL), and names what was checked: `systemd scope killed` in a systemd scope,
// where only the run's own scope was checked (50-REVIEW WR-09); `process group killed` on POSIX with no scope, where
// only the command's process group was checked (plan 50-23, review WR-06); and `process tree killed` on Windows.
// Otherwise it is `the process tree may still run, pid <pid>`, or, when the command itself was seen to end, `pid <pid>
// ended, but the rest of its process tree may still run`; on Windows either may end with `; ` and what taskkill
// answered, such as `taskkill exited 128`. The `Error: ` line says the same in a sentence. Every printed value has
// each C0, C1 and DEL code point removed by the embedded stripControlChars.
//
// THE KILL. On POSIX the command is spawned detached, so it leads its own process group, and a stop sends SIGKILL to
// that whole group, only while run-bounded's own child has not been reaped, so the group id cannot have been reused
// (T-49-03). On the scope route a stop also runs `systemctl --user kill --signal=SIGKILL` on the scope, which reaches a
// process that left the group (49-RESEARCH.md M4). On Windows the command is spawned with windowsHide and not detached,
// and a stop runs `taskkill /PID <pid> /T /F` in exec form, started by its absolute path under the Windows system folder
// (`%SystemRoot%\System32\taskkill.exe`, TASKKILL_EXE), never by a PATH lookup; Node cannot spawn a `.cmd` or `.bat` file
// without a shell, so such a command is refused with a line telling the caller to pass `cmd.exe /d /c <file> ...`
// explicitly. Nothing is ever stopped by its name or by matching a command line. run-bounded's own stops never signal
// after the reap; the only signal after it is `--stop-left`, which proves the group first (LEFT RUNNING).
//   After a stop run-bounded reads, for at most half a second (LEFTOVER_GRACE_MS), whether the tree is gone; it only
// reads, and sends nothing (treeAfterStop, plan 50-18, review WR-02). To say killed, it needs the command itself to have
// ended and, by route: in a group, no member of the group left that is not a zombie, or, when the process list cannot be
// read, signal 0 answering that no such group exists; in a scope, systemd showing it gone or with 0 processes; on
// Windows, taskkill having exited 0. What this check does not see: on the scope route, a process that moved to another
// systemd unit and left the command's process group, which is why the line names only the scope there; on the group
// route, a process that called setsid, which is why the line names only the group there; on Windows, a grandchild
// whose parent had already ended (all are residuals below).
//   On POSIX, SIGINT, SIGTERM and SIGHUP sent to run-bounded stop the command's tree (and the scope), then
// run-bounded prints `stopped by <SIGNAL>` and exits 128 plus the signal number. It listens for them before it prints
// its first line, so a signal sent as soon as that line appears is handled the same way.
//   Residuals, recorded rather than hidden: off the scope route a process that calls setsid leaves the group and
// escapes the group kill (T-49-02). A systemd-run that fails after the probe passed exits 1, which passes through as the
// command's 1. On Windows a grandchild whose parent already exited is not in the `/T` tree. On the scope route a
// process that moved to another systemd unit and left the command's process group is not stopped (50-REVIEW WR-09).
//   On POSIX the command of a nested run-bounded, one that the command itself starts, can outlive the stop on both
// routes (50-REVIEW WR-09). The inner run gives its command a process group of its own, and a scope of its own where
// it can, and the stop ends the inner run with SIGKILL before it can stop that command. In a scope the inner run's own
// time and memory limits still end the inner command, because systemd holds them; with no scope no limit applies to it
// any more. The two cases `the command of a nested run-bounded outlives the stop` in run-bounded.test.ts show it.
//   On POSIX a SIGKILL of run-bounded itself cannot be forwarded, so it leaves the command unbounded; on the scope route
// RuntimeMaxSec still ends it (M5).
//   On Windows, when another program ends the run-bounded process, as Node's `child.kill()` does, Windows ends it at
// once and run-bounded has no chance to run its own stop. The command itself ends with it, because Node puts a child
// that is not detached in a job object that ends with its parent (libuv src/win/process.c). A process the command
// started can keep running, and the time limit no longer applies to it. The case `an outside SIGKILL of run-bounded`
// in run-bounded.test.ts shows both. Ctrl-C in run-bounded's own console, or closing that console window, should reach
// the SIGINT and SIGHUP listeners, which run its own stop, by the Node documentation (process, "Signal events"); no
// live run is on record, so that is `UNKNOWN - verify`. The time limit and the tree kill still work on Windows; this
// repository's tests run them on windows-latest CI.

// LEFT RUNNING (plan 49-15, D-25, WR-09). When the command ends with no limit fired and no signal forwarded,
// run-bounded looks every 50 ms, for at most half a second (LEFTOVER_GRACE_MS), for processes it left: off the scope
// route the members of the command's process group that are not zombies, read from /proc on Linux and from `ps -A`
// elsewhere; on the scope route the pids in the scope's `cgroup.procs`, or the count in TasksCurrent alone when that
// file cannot be read. A process that ends by itself in that time is not reported, and a run that left nothing is not
// held. Otherwise one line comes before the last line, and the exit code stays the command's own (D-07):
//   run-bounded: left running: N processes (pid P NAME, ... and K more); <limit>; handle H
// It names at most five, each name with its control characters removed and cut to 32 characters. `<limit>` is `systemd
// ends them at the time limit` on the scope route and `no limit applies to them now` off it. When the process list
// cannot be read, signal 0 to the group alone decides and the line ends `no handle`. Nothing is stopped on this path.
//   A handle is either the scope's unit name, `grugops-bounded-<pid>-<8 hex>`, or `group-<pgid>-<pid>.<start>`, with one
// to five `-<pid>.<start>` witnesses: processes of that group with their start times. `--check-left H` and
// `--stop-left H` each run alone; anything beside them, or a handle the grammar refuses, is exit 125. They answer on
// stdout: `nothing left H` (exit 0), `stopped H (N processes)` (exit 0), the `left running:` line with a fresh handle
// (exit 1), or `refused H: REASON` (exit 1, nothing signalled).
//   Before any signal to a group, the proof: a group that is the caller's own is refused; a group whose leader (the
// process whose pid is the group id) still runs in it is refused, because a finished command's group has no leader; and
// the group is refused unless at least one witness still runs in it with the same start time, which proves the group
// never emptied, so its id was never free for reuse. An empty group is `nothing left` and is never signalled. Only then
// does `--stop-left` send SIGKILL to the group. A scope handle asks only this user's systemd manager: a unit that is not
// found, inactive or failed is cleared and is `nothing left`; `--stop-left` is refused while the run-bounded pid in the
// unit name still runs, and otherwise kills, stops and clears the scope.
//   Residuals, in plain words: off the scope route a leftover has no limit until the Orchestrator acts on its handle; a
// process that called setsid is neither seen nor stopped off the scope route (T-49-02); a leftover that holds the
// command's output open keeps a caller that reads that output waiting; a scope that systemd ended at its time limit
// stays listed as failed until a check or a stop; a witness that left the group and joined it again, or a pid reused in
// the moment between the proof and the signal, is not caught; on Windows nothing left running is looked for, by design;
// and the listing through `ps` on macOS is `UNKNOWN - verify`.

// BUILTINS ONLY. A host runs this file with no kit and no node_modules, so it imports `node:` builtins and nothing
// else, as namespaces, so the names the generated region imports never collide with its own.
//
// NOTHING HERE IS RETYPED. The defaults, the ceilings, the config parser, the argument rules, the byte arithmetic and
// the exit codes sit in the generated region, copied verbatim from scripts/bounded-run-model.ts (with the state
// directory name from install/state-layout.ts and the sanitizer from scripts/state-rules.ts) by
// scripts/generate-runnable-embeds.ts. scripts/runnable-embeds-freshness.ts fails CI when the region differs from a
// fresh derivation. The process-list parsers, the handle grammar and the `left running:` line come from there too. The
// part below holds only argv, the config walk, the spawn, the kill, the leftover listing, the modes and the output
// lines.
//
// Voice: clear professional voice (CLAUDE.md hard rule): this program bounds what an agent may run.

import * as nodeChild from "node:child_process";
import * as nodeCrypto from "node:crypto";
import * as nodeFs from "node:fs";
import * as nodeOs from "node:os";
import * as nodePath from "node:path";

// <runnable-embeds> GENERATED — do not edit by hand; run `npm run generate:runnable-embeds`
export const RUNNABLE_SET_STAMP = "sha256:45ebe7630ac59c5a89dcefde4f01345e14ff57b8f3e29a8a4f492594c81478de";
export const RUNNABLE_SET = Object.freeze(["claim.js", "note.js", "recover.js", "run-bounded.js", "state-check.js", "state-roll.js", "trace-render.js", "upstream.js"] as const);
export const RUNNABLE_SELF = "run-bounded.js";
// from install/state-layout.ts
export const GRUGOPS_DIR_REL = ".grugops";
// from scripts/state-rules.ts
export function stripControlChars(text: string, multiLine: boolean): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    const control = c < 0x20 || (c >= 0x7f && c <= 0x9f);
    if (!control || (multiLine && (c === 0x09 || c === 0x0a))) out += text[i];
  }
  return out;
}
// from scripts/bounded-run-model.ts
export const BOUNDED_RUN_DEFAULTS = Object.freeze({
  time_default_seconds: 600,
  time_ceiling_seconds: 3600,
  memory_default_percent: 25,
  memory_ceiling_percent: 50,
});
export type BoundedRunKey = keyof typeof BOUNDED_RUN_DEFAULTS;
export const BOUNDED_RUN_MAX_SECONDS = 2147483;
export const RUN_BOUNDED_EXIT = Object.freeze({ time: 124, memory: 123, couldNotRun: 125 });
export type BoundedRunConfig = {
  readonly time_default_seconds: number;
  readonly time_ceiling_seconds: number;
  readonly memory_default_percent: number;
  readonly memory_ceiling_percent: number;
  readonly notes: readonly string[];
};
export type BoundedRunConfigResult =
  | ({ readonly kind: "ok" } & BoundedRunConfig)
  | { readonly kind: "refused"; readonly reason: string };
const CONFIG_REFUSAL_CAUSE = "a limit a human set cannot be read, so fix the file first";
function isTimeKey(key: string): boolean {
  return key === "time_default_seconds" || key === "time_ceiling_seconds";
}
function isCeilingKey(key: string): boolean {
  return key === "time_ceiling_seconds" || key === "memory_ceiling_percent";
}
function isPercentKey(key: string): boolean {
  return key === "memory_default_percent" || key === "memory_ceiling_percent";
}
function isPositiveWhole(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}
const BOUNDED_RUN_PAIRS: readonly (readonly [BoundedRunKey, BoundedRunKey])[] = [
  ["time_default_seconds", "time_ceiling_seconds"],
  ["memory_default_percent", "memory_ceiling_percent"],
];
export function parseBoundedRunConfig(text: string | null): BoundedRunConfigResult {
  const refused = (why: string): BoundedRunConfigResult => ({ kind: "refused", reason: `${why}; ${CONFIG_REFUSAL_CAUSE}` });
  let config: unknown = {};
  if (text !== null) {
    try {
      config = JSON.parse(text);
    } catch {
      return refused("the config is not valid JSON");
    }
  }
  if (typeof config !== "object" || config === null || Array.isArray(config)) return refused("the config is not an object");
  const block: unknown = (config as { bounded_run?: unknown }).bounded_run;
  if (block !== undefined && (typeof block !== "object" || block === null || Array.isArray(block))) {
    return refused("bounded_run is not an object");
  }
  const values = (block ?? {}) as Record<string, unknown>;
  const notes: string[] = [];
  const resolved: Record<BoundedRunKey, number> = { ...BOUNDED_RUN_DEFAULTS };
  for (const key of Object.keys(BOUNDED_RUN_DEFAULTS) as BoundedRunKey[]) {
    const fallback = BOUNDED_RUN_DEFAULTS[key];
    const value = values[key];
    if (value === undefined) continue;
    let problem: string | null = null;
    if (!isPositiveWhole(value)) problem = `bounded_run.${key} is not a positive whole number`;
    else if (isPercentKey(key) && value > 100) problem = `bounded_run.${key} is above 100`;
    else if (isTimeKey(key) && value > BOUNDED_RUN_MAX_SECONDS) problem = `bounded_run.${key} is above ${BOUNDED_RUN_MAX_SECONDS}`;
    if (problem !== null) {
      if (isCeilingKey(key)) return refused(problem);
      notes.push(`${problem}, default ${fallback}`);
      continue;
    }
    resolved[key] = value as number;
  }
  for (const [def, ceil] of BOUNDED_RUN_PAIRS) {
    if (resolved[def] > resolved[ceil]) {
      notes.push(
        `bounded_run.${def} (${resolved[def]}) is above bounded_run.${ceil} (${resolved[ceil]}), default lowered to ${resolved[ceil]}`,
      );
      resolved[def] = resolved[ceil];
    }
  }
  return { kind: "ok", ...resolved, notes };
}
export type BoundedArg<K extends string> = { readonly kind: "ok" } & { readonly [P in K]: number } | { readonly kind: "refused"; readonly reason: string };
const WHOLE_DIGITS_RE = /^[0-9]+$/;
export function parseTimeArg(raw: string, ceilingSeconds: number): BoundedArg<"seconds"> {
  if (!WHOLE_DIGITS_RE.test(raw)) {
    return { kind: "refused", reason: `--time takes whole seconds (digits only, at least 1); it was given ${JSON.stringify(raw)}` };
  }
  const seconds = Number(raw);
  if (!Number.isSafeInteger(seconds)) {
    return { kind: "refused", reason: `--time ${raw} is not a whole number of seconds this program can hold` };
  }
  if (seconds < 1) return { kind: "refused", reason: `--time must be at least 1 second; it was given ${raw}` };
  if (seconds > BOUNDED_RUN_MAX_SECONDS) {
    return {
      kind: "refused",
      reason: `--time ${seconds} is above ${BOUNDED_RUN_MAX_SECONDS} s (about 24.8 days), the longest a Node timer can hold`,
    };
  }
  if (seconds > ceilingSeconds) {
    return {
      kind: "refused",
      reason:
        `--time ${seconds} is above the ceiling of ${ceilingSeconds} s (bounded_run.time_ceiling_seconds); ` +
        "a longer run is for a named human to start, not an agent",
    };
  }
  return { kind: "ok", seconds };
}
const MEMORY_UNIT_BYTES: Readonly<Record<string, number>> = Object.freeze({ K: 1024, M: 1024 * 1024, G: 1024 * 1024 * 1024 });
const MEMORY_ARG_RE = /^([0-9]+)([KMG%])$/;
export function memoryBytesFromPercent(percent: number, totalBytes: number): number {
  return Math.floor((totalBytes * percent) / 100);
}
export function formatGiB(bytes: number): string {
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GiB`;
}
export function parseMemoryArg(raw: string, totalBytes: number, ceilingPercent: number): BoundedArg<"bytes"> {
  const m = MEMORY_ARG_RE.exec(raw);
  if (m === null) {
    return {
      kind: "refused",
      reason: `--memory takes a whole number followed by K, M, G or % (such as 512M or 25%); it was given ${JSON.stringify(raw)}`,
    };
  }
  const n = Number(m[1]);
  const unit = m[2] as string;
  if (!Number.isSafeInteger(n) || n < 1) {
    return { kind: "refused", reason: `--memory must be a whole number of at least 1; it was given ${JSON.stringify(raw)}` };
  }
  const bytes = unit === "%" ? memoryBytesFromPercent(n, totalBytes) : n * (MEMORY_UNIT_BYTES[unit] as number);
  if (!Number.isSafeInteger(bytes)) {
    return { kind: "refused", reason: `--memory ${raw} is larger than this program can hold` };
  }
  if (bytes < 1) return { kind: "refused", reason: `--memory ${raw} is less than one byte of this machine's memory` };
  const ceilingBytes = memoryBytesFromPercent(ceilingPercent, totalBytes);
  if (bytes > ceilingBytes) {
    return {
      kind: "refused",
      reason:
        `--memory ${raw} is above the ceiling of ${ceilingPercent}% of total RAM, ${formatGiB(ceilingBytes)} ` +
        "(bounded_run.memory_ceiling_percent); a larger run is for a named human to start, not an agent",
    };
  }
  return { kind: "ok", bytes };
}
export type ProcStat = {
  readonly pid: number;
  readonly comm: string;
  readonly state: string;
  readonly pgid: number;
  readonly start: number;
};
const CANONICAL_DIGITS_RE = /^(0|[1-9][0-9]*)$/;
function wholeOrNull(text: string | undefined): number | null {
  if (text === undefined || !CANONICAL_DIGITS_RE.test(text)) return null;
  const n = Number(text);
  return Number.isSafeInteger(n) ? n : null;
}
export function parseProcStat(text: string): ProcStat | null {
  const open = text.indexOf(" (");
  const close = text.lastIndexOf(")");
  if (open < 1 || close < open + 1 || text[close + 1] !== " ") return null;
  const pid = wholeOrNull(text.slice(0, open));
  const rest = text.slice(close + 2).split(" ");
  const state = rest[0] ?? "";
  const pgid = wholeOrNull(rest[2]);
  const start = wholeOrNull(rest[19]);
  if (pid === null || pgid === null || start === null || !/^[A-Za-z]$/.test(state)) return null;
  return { pid, comm: text.slice(open + 2, close), state, pgid, start };
}
const LSTART_MONTHS = Object.freeze(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]);
export function parsePsLine(line: string): ProcStat | null {
  const f = line.trim().split(/\s+/);
  if (f.length < 9) return null;
  const pid = wholeOrNull(f[0]);
  const pgid = wholeOrNull(f[1]);
  const state = (f[2] ?? "").slice(0, 1);
  const month = LSTART_MONTHS.indexOf(f[4] ?? "");
  const day = wholeOrNull(f[5]);
  const clock = /^([0-9]{2}):([0-9]{2}):([0-9]{2})$/.exec(f[6] ?? "");
  const year = wholeOrNull(f[7]);
  if (pid === null || pgid === null || !/^[A-Za-z]$/.test(state) || month < 0 || day === null || clock === null || year === null) {
    return null;
  }
  const ms = new Date(year, month, day, Number(clock[1]), Number(clock[2]), Number(clock[3])).getTime();
  if (!Number.isSafeInteger(ms)) return null;
  return { pid, comm: f.slice(8).join(" "), state, pgid, start: Math.floor(ms / 1000) };
}
export const LEFT_SHOWN = 5;
const LEFT_HANDLE_MAX_CHARS = 160;
const LEFT_NAME_MAX_CHARS = 32;
export type LeftWitness = { readonly pid: number; readonly start: number };
export type LeftHandle =
  | { readonly kind: "scope"; readonly unit: string; readonly pid: number }
  | { readonly kind: "group"; readonly pgid: number; readonly witnesses: readonly LeftWitness[] };
const SCOPE_HANDLE_RE = /^grugops-bounded-([1-9][0-9]{0,9})-[0-9a-f]{8}$/;
const GROUP_HANDLE_RE = /^group-([1-9][0-9]{0,9})((?:-[1-9][0-9]{0,9}\.(?:0|[1-9][0-9]{0,19})){1,5})$/;
export function parseLeftHandle(text: string): LeftHandle | null {
  if (text.length > LEFT_HANDLE_MAX_CHARS) return null;
  const scope = SCOPE_HANDLE_RE.exec(text);
  if (scope !== null) {
    const pid = wholeOrNull(scope[1]);
    return pid === null || pid < 2 ? null : { kind: "scope", unit: text, pid };
  }
  const group = GROUP_HANDLE_RE.exec(text);
  if (group === null) return null;
  const pgid = wholeOrNull(group[1]);
  if (pgid === null || pgid < 2) return null;
  const witnesses: LeftWitness[] = [];
  for (const pair of (group[2] as string).slice(1).split("-")) {
    const [pidText, startText] = pair.split(".");
    const pid = wholeOrNull(pidText);
    const start = wholeOrNull(startText);
    if (pid === null || pid < 2 || start === null) return null;
    witnesses.push({ pid, start });
  }
  return { kind: "group", pgid, witnesses };
}
export function formatLeftHandle(handle: LeftHandle): string | null {
  const text =
    handle.kind === "scope"
      ? handle.unit
      : `group-${handle.pgid}${handle.witnesses.map((w) => `-${w.pid}.${w.start}`).join("")}`;
  return parseLeftHandle(text) === null ? null : text;
}
export function leftRunningLine(
  processes: readonly { readonly pid: number; readonly name: string }[],
  limitApplies: boolean,
  handle: string | null,
  total: number | null = processes.length,
): string {
  const shown = processes.slice(0, LEFT_SHOWN).map((p) => {
    const name = stripControlChars(p.name, false).slice(0, LEFT_NAME_MAX_CHARS);
    return name === "" ? `pid ${p.pid}` : `pid ${p.pid} ${name}`;
  });
  const count = total === null ? null : Math.max(total, processes.length);
  const more = count === null ? 0 : count - shown.length;
  const named = shown.length === 0 ? "" : ` (${shown.join(", ")}${more > 0 ? ` and ${more} more` : ""})`;
  const what = count === null ? "an unknown number of processes" : `${count} ${count === 1 ? "process" : "processes"}`;
  const limit = limitApplies ? "systemd ends them at the time limit" : "no limit applies to them now";
  return `left running: ${what}${named}; ${limit}; ${handle === null ? "no handle" : `handle ${handle}`}`;
}
// </runnable-embeds>


/** How the command runs: inside a systemd user scope, in its own POSIX process group, or under Windows. */
type Route = { readonly kind: "scope"; readonly unit: string } | { readonly kind: "group" } | { readonly kind: "windows" };

/** The route once chosen; null before. */
let route: Route | null = null;

/** The child once spawned, so the handlers below can stop its tree; null before the spawn. */
let child: nodeChild.ChildProcess | null = null;

/** True once the child has exited and been reaped: its pid and group id may then be reused, so nothing is sent. */
let childReaped = false;

/**
 * What taskkill answered to the last stop on the Windows route: null when it exited 0, otherwise the words for the last
 * line. An exit 0 is not enough to call the tree killed: treeAfterStop also needs the command to have ended.
 */
let taskkillAnswer: string | null = "taskkill was not started";

/** How long every systemd and taskkill call may take, in milliseconds. */
const CONTROL_TIMEOUT_MS = 10_000;

/**
 * The Windows stop program, by its absolute path under the Windows system folder (Phase 50, WIN-03). Started by bare
 * name it was looked up on the caller's PATH, so with PATH set to an empty folder it was not found and the command kept
 * running while the last line said the tree was killed, and a PATH entry could put another program of that name first.
 */
const TASKKILL_EXE = nodePath.win32.join(process.env.SystemRoot || process.env.windir || "C:\\Windows", "System32", "taskkill.exe");

// EXIT-1 (plan 37-20): a throw that escapes every inner catch is could-not-run, never the command's code. Registered
// before argv is read, and every binding the handler reads is declared above it.
process.on("uncaughtException", (e) => stoppedUnexpectedly(e));

/**
 * run-bounded stopped on an unexpected throw: the child's tree is stopped if one runs, then one sanitized `Error: `
 * line on stderr, nothing on stdout, exit 125. The line says whether the tree is known to be gone (treeAfterStop).
 */
function stoppedUnexpectedly(e: unknown): never {
  const message = e instanceof Error ? e.message : String(e);
  const started = child?.pid !== undefined;
  const running = started && !childReaped;
  if (running) stopTree();
  if (route?.kind === "scope") {
    if (running) endScope(route.unit);
    else resetFailed(route.unit);
  }
  let outcome = "No command was started.";
  if (started) {
    const tree = treeAfterStop();
    if (tree !== killedWords()) outcome = `The command's process tree was not seen to end: ${tree}.`;
    else outcome = `The command's ${checkedPart()} ${running ? "was killed" : "had already ended"}.`;
  }
  process.stderr.write(`Error: run-bounded stopped unexpectedly (${printable(message)}). ${outcome}\n`);
  process.exit(RUN_BOUNDED_EXIT.couldNotRun);
}

/**
 * The part of the command's processes that the route stops and checks. Both places that word a known stop, killedWords
 * and stoppedUnexpectedly, take the name from here, so they cannot differ (50-REVIEW WR-09).
 */
function checkedPart(): string {
  if (route?.kind === "scope") return "systemd scope";
  return route?.kind === "group" ? "process group" : "process tree";
}

/** The words for a stop whose result is known, by what the route checked; treeAfterStop decides when they are used. */
function killedWords(): string {
  return `${checkedPart()} killed`;
}

/** One value made safe to print on one line: the embedded rule removes every C0, C1 and DEL code point. */
function printable(value: string): string {
  return stripControlChars(value.replace(/\s*[\r\n]+\s*/g, " "), false);
}

/** One run-bounded line on stderr. */
function say(line: string): void {
  process.stderr.write(`run-bounded: ${printable(line)}\n`);
}

/** run-bounded refuses to run: one line on stderr, exit 125, and nothing is started. */
function refuse(reason: string): never {
  say(`refused: ${reason}`);
  process.exit(RUN_BOUNDED_EXIT.couldNotRun);
}

/** The errno code of a thrown filesystem error, for a message. */
function codeOf(e: unknown): string {
  return (e as NodeJS.ErrnoException).code ?? "unknown error";
}

/** Block this thread for `ms` milliseconds (a short, bounded wait between two systemd status reads). */
function pause(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

const USAGE =
  "Usage: node run-bounded.js [--time <seconds>] [--memory <N>K|M|G|<P>%] -- <command> [args...], " +
  "or node run-bounded.js --check-left <handle>, or node run-bounded.js --stop-left <handle>";

/** The config file under .grugops/. install/state-layout.ts has no constant for it, so it is typed here, once. */
const CONFIG_NAME = "factory.config.json";

/** The largest config this program reads, in bytes: a reader ceiling, as the config is a few hundred bytes. */
const CONFIG_CEILING_BYTES = 1024 * 1024;

/** How long run-bounded waits for its killed child to be reaped before it exits anyway, in milliseconds. */
const REAP_GRACE_MS = 5_000;

/** How many times, 50 ms apart, the scope's Result is read while systemd settles it after a signal death. */
const RESULT_READS = 20;

/** A config file found and read: its path, for a refusal to name, and its text. */
type FoundConfig = { readonly file: string; readonly text: string };

/**
 * The path and text of factory.config.json in the first `.grugops` directory found walking up from `start`, or null
 * when no `.grugops` directory or no config file exists (the built-in numbers apply, D-04). A `.grugops` entry that is
 * not a real directory, or a config that is a symbolic link, not a regular file, too large or unreadable, is refused: a
 * ceiling a human set must never be silently replaced by the built-in one.
 */
function configText(start: string): FoundConfig | null {
  let dir = start;
  for (;;) {
    const grugops = nodePath.join(dir, GRUGOPS_DIR_REL);
    let st: nodeFs.Stats | null = null;
    try {
      st = nodeFs.lstatSync(grugops);
    } catch (e) {
      if (codeOf(e) !== "ENOENT" && codeOf(e) !== "ENOTDIR") refuse(`${grugops} cannot be inspected (${codeOf(e)})`);
    }
    if (st !== null) {
      if (!st.isDirectory()) refuse(`${grugops} is not a directory (a symbolic link or a file), so its bounds cannot be read`);
      return readConfigIn(grugops);
    }
    const up = nodePath.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

/** The config path and text in the `.grugops` directory `grugops`, or null when it has no config file. */
function readConfigIn(grugops: string): FoundConfig | null {
  const file = nodePath.join(grugops, CONFIG_NAME);
  let st: nodeFs.Stats;
  try {
    st = nodeFs.lstatSync(file);
  } catch (e) {
    if (codeOf(e) === "ENOENT") return null;
    return refuse(`${file} cannot be inspected (${codeOf(e)})`);
  }
  if (!st.isFile()) refuse(`${file} is not a regular file (a symbolic link, a directory or another kind), so its bounds cannot be read`);
  if (st.size > CONFIG_CEILING_BYTES) refuse(`${file} is larger than ${CONFIG_CEILING_BYTES} bytes, so its bounds are not read`);
  try {
    return { file, text: nodeFs.readFileSync(file, "utf8") };
  } catch (e) {
    return refuse(`${file} cannot be read (${codeOf(e)})`);
  }
}

/**
 * The systemd-run flags of the probe and the run. `--expand-environment=no` stops systemd-run from expanding `$NAME`
 * and `${NAME}` inside the command's arguments, so every argument reaches the command verbatim (T-49-01). A systemd
 * that does not know the flag fails the probe, so the run falls back to `memory: not enforced` and never has an
 * argument rewritten.
 */
const SCOPE_FLAGS: readonly string[] = ["--user", "--scope", "--quiet", "--expand-environment=no"];

/** The systemd properties of a bounded scope: the probe and the run use exactly these (M6). */
function scopeProperties(bytes: number, secs: number): string[] {
  return ["-p", `MemoryMax=${bytes}`, "-p", "MemorySwapMax=0", "-p", `RuntimeMaxSec=${secs}`, "-p", "OOMPolicy=stop"];
}

/** True when a systemd user scope with `props` can be made here: `systemd-run ... true` exits 0 (M1, M6). */
function scopeAvailable(props: readonly string[]): boolean {
  if (process.platform !== "linux") return false;
  const r = nodeChild.spawnSync("systemd-run", [...SCOPE_FLAGS, ...props, "true"], {
    stdio: "ignore",
    shell: false,
    timeout: CONTROL_TIMEOUT_MS,
  });
  return r.error === undefined && r.status === 0;
}

/**
 * `file` resolved as execvp would find it: the path itself when it holds a `/`, else the first PATH entry holding an
 * executable regular file of that name. `missing` maps to exit 127 and `not-executable` to 126. It names the file
 * only; it never reads or classifies what the command is.
 */
function resolveCommand(
  file: string,
): { readonly kind: "ok"; readonly path: string } | { readonly kind: "missing" } | { readonly kind: "not-executable" } {
  const candidates = file.includes("/")
    ? [file]
    : (process.env.PATH ?? "")
        .split(nodePath.delimiter)
        .filter((d) => d !== "")
        .map((d) => nodePath.join(d, file));
  let found = false;
  for (const candidate of candidates) {
    let st: nodeFs.Stats;
    try {
      st = nodeFs.statSync(candidate);
    } catch {
      continue;
    }
    found = true;
    if (!st.isFile()) continue;
    try {
      nodeFs.accessSync(candidate, nodeFs.constants.X_OK);
    } catch {
      continue;
    }
    return { kind: "ok", path: nodePath.resolve(candidate) };
  }
  return found ? { kind: "not-executable" } : { kind: "missing" };
}

/** Send SIGKILL to every process in `unit`'s scope: it reaches a process that left the group (M4). */
function killScope(unit: string): void {
  nodeChild.spawnSync("systemctl", ["--user", "kill", "--signal=SIGKILL", `${unit}.scope`], {
    stdio: "ignore",
    shell: false,
    timeout: CONTROL_TIMEOUT_MS,
  });
}

/** Clear `unit`'s failed state, so stopped scopes do not pile up (Pitfall 6, T-49-05). A unit already gone is fine. */
function resetFailed(unit: string): void {
  nodeChild.spawnSync("systemctl", ["--user", "reset-failed", `${unit}.scope`], {
    stdio: "ignore",
    shell: false,
    timeout: CONTROL_TIMEOUT_MS,
  });
}

/**
 * Stop `unit`'s scope and clear its failed state, then read again, briefly, until systemd no longer lists it, so no unit
 * is left behind after a kill or after a run that left nothing (plan 49-15, IN-01, T-49-05). A stop of a unit that is
 * already gone exits 5 and does no harm; every status here is ignored.
 */
function endScope(unit: string): void {
  for (let i = 0; i < RESULT_READS; i += 1) {
    nodeChild.spawnSync("systemctl", ["--user", "stop", `${unit}.scope`], { stdio: "ignore", shell: false, timeout: CONTROL_TIMEOUT_MS });
    resetFailed(unit);
    const fields = unitFields(unit, ["LoadState"]);
    if (fields === null || fields.get("LoadState") !== "loaded") return;
    pause(50);
  }
}

/** The properties `names` of `unit`'s scope as this user's systemd shows them, or null when it cannot be asked. */
function unitFields(unit: string, names: readonly string[]): Map<string, string> | null {
  const r = nodeChild.spawnSync("systemctl", ["--user", "show", `${unit}.scope`, ...names.flatMap((n) => ["-p", n])], {
    encoding: "utf8",
    shell: false,
    stdio: ["ignore", "pipe", "ignore"],
    timeout: CONTROL_TIMEOUT_MS,
  });
  if (r.error !== undefined || r.status !== 0) return null;
  return new Map(
    (r.stdout ?? "")
      .split("\n")
      .filter((l) => l.includes("="))
      .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()] as const),
  );
}

/**
 * The scope's `Result` once systemd has settled it: `oom-kill`, `timeout`, another value, or null when it cannot be
 * read. After a signal death systemd may still be stopping the scope, so it is read again, briefly, until it names a
 * limit or the scope is no longer active or deactivating.
 */
function scopeResult(unit: string, settle: boolean): string | null {
  for (let i = 0; i < RESULT_READS; i += 1) {
    const fields = unitFields(unit, ["ActiveState", "Result"]);
    if (fields === null) return null;
    const result = fields.get("Result") ?? null;
    const state = fields.get("ActiveState") ?? "";
    if (result === "oom-kill" || result === "timeout") return result;
    if (!settle || (state !== "active" && state !== "deactivating")) return result;
    pause(50);
  }
  return null;
}

/**
 * Stop the child's whole tree by the route's means, only while the child is unreaped (T-49-03); the scope always. A stop
 * can fail, so this claims nothing: treeAfterStop reads what is left.
 */
function stopTree(): void {
  const pid = child?.pid;
  const unreaped = child !== null && !childReaped && pid !== undefined;
  if (route?.kind === "windows") {
    if (unreaped) {
      const r = nodeChild.spawnSync(TASKKILL_EXE, ["/PID", String(pid), "/T", "/F"], {
        stdio: "ignore",
        shell: false,
        windowsHide: true,
        timeout: CONTROL_TIMEOUT_MS,
      });
      if (r.error === undefined) taskkillAnswer = r.status === 0 ? null : `taskkill exited ${r.status ?? r.signal}`;
      else if (codeOf(r.error) === "ETIMEDOUT") taskkillAnswer = `taskkill did not finish in ${CONTROL_TIMEOUT_MS / 1000} s`;
      else taskkillAnswer = `taskkill did not run (${codeOf(r.error)})`;
    }
    return;
  }
  if (unreaped) {
    try {
      process.kill(-(pid as number), "SIGKILL");
    } catch {
      // ESRCH: the group is already gone. Any other error: it was not signalled, and treeAfterStop sees it still runs.
    }
  }
  if (route?.kind === "scope") killScope(route.unit);
}

// ── left running (plan 49-15, D-25, WR-09) ──────────────────────────────────────────────────────────────

/** How long run-bounded watches, after the command ended, for processes it left, in milliseconds (D-25). */
const LEFTOVER_GRACE_MS = 500;

/** How often it looks in that time, and while `--stop-left` waits, in milliseconds. */
const LEFTOVER_POLL_MS = 50;

/** How long `--stop-left` waits for the group or scope it stopped to empty, in milliseconds. */
const STOP_LEFT_WAIT_MS = 1_000;

/** A /proc entry that names a process. */
const PROC_PID_RE = /^[0-9]+$/;

/**
 * Every process the system lists now, or null when the listing cannot be read: on Linux from `/proc/<pid>/stat`, a
 * process that ends while it is read left out; elsewhere from `ps -A` in the C locale (`UNKNOWN - verify` on macOS).
 */
function processTable(): ProcStat[] | null {
  if (process.platform === "linux") {
    let entries: string[];
    try {
      entries = nodeFs.readdirSync("/proc");
    } catch {
      return null;
    }
    const table: ProcStat[] = [];
    for (const entry of entries) {
      if (!PROC_PID_RE.test(entry)) continue;
      const p = procStatOf(Number(entry));
      if (p !== null) table.push(p);
    }
    return table;
  }
  const r = nodeChild.spawnSync("ps", ["-A", "-o", "pid=", "-o", "pgid=", "-o", "stat=", "-o", "lstart=", "-o", "comm="], {
    encoding: "utf8",
    shell: false,
    stdio: ["ignore", "pipe", "ignore"],
    env: { ...process.env, LC_ALL: "C" },
    timeout: CONTROL_TIMEOUT_MS,
  });
  if (r.error !== undefined || r.status !== 0) return null;
  return (r.stdout ?? "")
    .split("\n")
    .map(parsePsLine)
    .filter((p): p is ProcStat => p !== null);
}

/** The process `pid` as the system lists it, or null once it has ended or when it cannot be read. */
function procStatOf(pid: number): ProcStat | null {
  if (process.platform !== "linux") return processTable()?.find((p) => p.pid === pid) ?? null;
  try {
    return parseProcStat(nodeFs.readFileSync(`/proc/${pid}/stat`, "utf8"));
  } catch {
    return null;
  }
}

/** The members of process group `pgid` that still run (a zombie has ended), or null when the list cannot be read. */
function groupMembers(pgid: number): ProcStat[] | null {
  const table = processTable();
  return table === null ? null : table.filter((p) => p.pgid === pgid && p.state !== "Z");
}

/** True while `target` (a pid, or a group as its negative) names any process, a zombie included; signal 0 sends nothing. */
function exists(target: number): boolean {
  try {
    process.kill(target, 0);
    return true;
  } catch (e) {
    return codeOf(e) !== "ESRCH";
  }
}

/** The pids and names of `members`, for the line. */
function named(members: readonly ProcStat[]): { readonly pid: number; readonly name: string }[] {
  return members.map((m) => ({ pid: m.pid, name: m.comm }));
}

/** A fresh group handle naming the first LEFT_SHOWN of `members` with their start times, or null. */
function groupHandle(pgid: number, members: readonly ProcStat[]): string | null {
  if (members.length === 0) return null;
  const witnesses = members.slice(0, LEFT_SHOWN).map((m) => ({ pid: m.pid, start: m.start }));
  return formatLeftHandle({ kind: "group", pgid, witnesses });
}

/**
 * Off the scope route, after the command ended with no limit fired and no signal forwarded: the line naming what it
 * left running in its process group (the command's pid), or null when nothing is left. It looks every
 * LEFTOVER_POLL_MS for at most LEFTOVER_GRACE_MS, so a process that ends by itself in that time is not reported, and a
 * run that left nothing is not held. It signals nothing (D-25). When the process list cannot be read, signal 0 to the
 * group alone decides, and the line ends `no handle`. A process that called setsid has left the group and is not seen.
 */
function groupLeftovers(pgid: number): string | null {
  const until = Date.now() + LEFTOVER_GRACE_MS;
  for (;;) {
    const members = groupMembers(pgid);
    if (members === null ? !exists(-pgid) : members.length === 0) return null;
    if (Date.now() >= until) {
      return members === null
        ? leftRunningLine([], false, null, null)
        : leftRunningLine(named(members), false, groupHandle(pgid, members));
    }
    pause(LEFTOVER_POLL_MS);
  }
}

/** A mode's answer: one line on stdout, which the caller asked for, then `code`. */
function answer(line: string, code: number): never {
  process.stdout.write(`${printable(line)}\n`);
  process.exit(code);
}

/** The handle `raw` is refused and nothing was signalled: `refused H: REASON`, exit 1. */
function refuseHandle(raw: string, reason: string): never {
  return answer(`refused ${raw}: ${reason}`, 1);
}

/** `N process` or `N processes`. */
function processCount(n: number): string {
  return `${n} ${n === 1 ? "process" : "processes"}`;
}

/** This process's own process group, or null when it cannot be read. */
function ownGroup(): number | null {
  if (process.platform !== "linux") return procStatOf(process.pid)?.pgid ?? null;
  try {
    return parseProcStat(nodeFs.readFileSync("/proc/self/stat", "utf8"))?.pgid ?? null;
  } catch {
    return null;
  }
}

/**
 * `--check-left` or `--stop-left` on a group handle. The proof comes first, and each failure is `refused H: REASON`
 * with nothing signalled: the caller's own group is refused; a group whose leader (the process whose pid is the group
 * id) still runs in it is refused, because a finished command's group has no leader; and the group is refused unless at
 * least one witness still runs in it with the same start time, which proves the group never emptied, so its id was
 * never free for reuse. An empty group is `nothing left H`, exit 0, and is never signalled. Check then prints the
 * `left running:` line with a fresh handle, exit 1. Stop sends SIGKILL to the group, waits up to STOP_LEFT_WAIT_MS for
 * it to empty, and prints `stopped H (N processes)`, exit 0, or the `left running:` line, exit 1. A witness that left
 * the group and joined it again, or a reuse in the moment between the proof and the signal, is a named residual.
 */
function groupMode(stop: boolean, raw: string, handle: { readonly pgid: number; readonly witnesses: readonly LeftWitness[] }): never {
  const pgid = handle.pgid;
  const own = ownGroup();
  if (own === null) refuseHandle(raw, "this process's own group cannot be read, so the handle cannot be proved");
  if (own === pgid) refuseHandle(raw, "it is the caller's own process group");
  const leader = procStatOf(pgid);
  if (leader !== null && leader.pgid === pgid && leader.state !== "Z") {
    refuseHandle(raw, "its leader still runs, so it is not the group of a finished command");
  }
  const members = groupMembers(pgid);
  if (members === null) refuseHandle(raw, "the process list cannot be read, so the handle cannot be proved");
  if (members.length === 0) answer(`nothing left ${raw}`, 0);
  const proved = members.some((m) => handle.witnesses.some((w) => w.pid === m.pid && w.start === m.start));
  if (!proved) {
    refuseHandle(raw, "no process it names still runs in that group with the same start time, so the group id may now be another's");
  }
  if (!stop) answer(leftRunningLine(named(members), false, groupHandle(pgid, members)), 1);
  try {
    process.kill(-pgid, "SIGKILL");
  } catch {
    // ESRCH: the group emptied after the proof.
  }
  const until = Date.now() + STOP_LEFT_WAIT_MS;
  for (;;) {
    const now = exists(-pgid) ? groupMembers(pgid) : [];
    if (now !== null && now.length === 0) answer(`stopped ${raw} (${processCount(members.length)})`, 0);
    if (Date.now() >= until) {
      answer(now === null ? leftRunningLine([], false, null, null) : leftRunningLine(named(now), false, groupHandle(pgid, now)), 1);
    }
    pause(LEFTOVER_POLL_MS);
  }
}

/** What a scope holds now: systemd cannot be asked, the unit has ended, or it runs with `count` processes. */
type ScopeState =
  | { readonly kind: "unreadable" }
  | { readonly kind: "gone" }
  | { readonly kind: "running"; readonly members: readonly ProcStat[] | null; readonly count: number; readonly counted: boolean };

/**
 * The state of `unit`'s scope. An active scope's members are the pids in `cgroup.procs` under its ControlGroup that
 * still run, named from /proc; when that file cannot be read, the count is TasksCurrent alone, with no names. `counted`
 * is false when neither could be read, and the count of 0 is then not a reading.
 */
function scopeState(unit: string): ScopeState {
  const f = unitFields(unit, ["LoadState", "ActiveState", "ControlGroup", "TasksCurrent"]);
  if (f === null) return { kind: "unreadable" };
  const active = f.get("ActiveState") ?? "";
  if (f.get("LoadState") !== "loaded" || active === "inactive" || active === "failed") return { kind: "gone" };
  const cgroup = f.get("ControlGroup") ?? "";
  let members: ProcStat[] | null = null;
  if (cgroup.startsWith("/") && !cgroup.split("/").includes("..")) {
    try {
      members = nodeFs
        .readFileSync(`/sys/fs/cgroup${cgroup}/cgroup.procs`, "utf8")
        .split("\n")
        .filter((t) => PROC_PID_RE.test(t))
        .map((t) => procStatOf(Number(t)))
        .filter((p): p is ProcStat => p !== null && p.state !== "Z");
    } catch {
      members = null;
    }
  }
  const tasks = f.get("TasksCurrent") ?? "";
  const counted = members !== null || PROC_PID_RE.test(tasks);
  const count = members !== null ? members.length : counted ? Number(tasks) : 0;
  return { kind: "running", members, count, counted };
}

/** True once the command itself, `pid`, is known to have ended: reaped, a zombie, or no longer there. */
function commandEnded(pid: number): boolean {
  if (childReaped) return true;
  const p = route?.kind === "windows" ? null : procStatOf(pid);
  return p === null ? !exists(pid) : p.state === "Z";
}

/** True when what the route can see of the command's tree is known to be gone. An unreadable state is not known. */
function treeGone(pid: number): boolean {
  if (route?.kind === "windows") return taskkillAnswer === null;
  if (route?.kind === "scope") {
    const s = scopeState(route.unit);
    return s.kind === "gone" || (s.kind === "running" && s.counted && s.count === 0);
  }
  const members = groupMembers(pid);
  return members === null ? !exists(-pid) : members.length === 0;
}

/**
 * The words for the parentheses of a last line that reports a stop (plan 50-18, review WR-02): killedWords() only when
 * the command has ended and treeGone() holds, otherwise that it may still run, with the command's pid. It looks
 * every LEFTOVER_POLL_MS for at most LEFTOVER_GRACE_MS and only reads: no signal but 0 is sent, so an id reused after the
 * reap is never signalled (T-49-03). On the scope route it is called after endScope. With no command started there was
 * nothing to kill.
 */
function treeAfterStop(): string {
  const pid = child?.pid;
  if (pid === undefined) return killedWords();
  const until = Date.now() + LEFTOVER_GRACE_MS;
  for (;;) {
    const ended = commandEnded(pid);
    if (ended && treeGone(pid)) return killedWords();
    // Nothing more can be learned on the Windows route once the command ended: taskkill's answer does not change.
    if (Date.now() >= until || (ended && route?.kind === "windows")) {
      const words = ended ? `pid ${pid} ended, but the rest of its process tree may still run` : `the process tree may still run, pid ${pid}`;
      return route?.kind === "windows" && taskkillAnswer !== null ? `${words}; ${taskkillAnswer}` : words;
    }
    pause(LEFTOVER_POLL_MS);
  }
}

/** The `left running:` line for a scope that still runs: systemd ends its processes at the time limit. */
function scopeLine(unit: string, members: readonly ProcStat[] | null, count: number | null): string {
  return leftRunningLine(members === null ? [] : named(members), true, unit, count);
}

/**
 * On the scope route, after the command ended with no limit fired and no signal forwarded: the line naming what is
 * still in the scope (a process that called setsid included), or null when the scope holds nothing. It looks every
 * LEFTOVER_POLL_MS for at most LEFTOVER_GRACE_MS and signals nothing (D-25); the scope's own time and memory limits
 * still apply to what is left.
 */
function scopeLeftovers(unit: string): string | null {
  const until = Date.now() + LEFTOVER_GRACE_MS;
  for (;;) {
    const s = scopeState(unit);
    if (s.kind === "unreadable") return scopeLine(unit, null, null);
    if (s.kind === "gone" || s.count === 0) return null;
    if (Date.now() >= until) return scopeLine(unit, s.members, s.count);
    pause(LEFTOVER_POLL_MS);
  }
}

/**
 * `--check-left` or `--stop-left` on a scope handle, asking only this user's systemd manager. A unit that is not found
 * or has ended (inactive, or failed when systemd ended it at its time limit) is cleared and gives `nothing left H`, exit
 * 0. Check prints the `left running:` line, exit 1. Stop is refused while the run-bounded pid the unit name holds still
 * runs (`its run is still going`); otherwise it sends SIGKILL to the scope, stops it, clears it, checks again, and
 * prints `stopped H (N processes)`, exit 0, or the `left running:` line, exit 1.
 */
function scopeMode(stop: boolean, raw: string, handle: { readonly unit: string; readonly pid: number }): never {
  const unit = handle.unit;
  const going = exists(handle.pid);
  if (stop && going) refuseHandle(raw, "its run is still going, and run-bounded's own limits end it");
  const s = scopeState(unit);
  if (s.kind === "unreadable") refuseHandle(raw, "this user's systemd manager cannot be asked about the unit");
  if (s.kind === "gone" || s.count === 0) {
    if (!going) endScope(unit);
    answer(`nothing left ${raw}`, 0);
  }
  if (!stop) answer(scopeLine(unit, s.members, s.count), 1);
  killScope(unit);
  endScope(unit);
  const until = Date.now() + STOP_LEFT_WAIT_MS;
  for (;;) {
    const now = scopeState(unit);
    if (now.kind === "gone" || (now.kind === "running" && now.count === 0)) {
      endScope(unit);
      answer(`stopped ${raw} (${processCount(s.count)})`, 0);
    }
    if (Date.now() >= until) answer(now.kind === "running" ? scopeLine(unit, now.members, now.count) : scopeLine(unit, null, null), 1);
    pause(LEFTOVER_POLL_MS);
  }
}

/** The two modes, each alone with one value: `--check-left <handle>` and `--stop-left <handle>` (D-25). */
function leftMode(argv: readonly string[]): never {
  const mode = argv[0];
  if (argv.length !== 2 || (mode !== "--check-left" && mode !== "--stop-left")) {
    refuse(`--check-left and --stop-left each take exactly one handle and nothing else. ${USAGE}`);
  }
  const raw = argv[1] as string;
  const handle = parseLeftHandle(raw);
  if (handle === null) {
    refuse(
      `${JSON.stringify(raw.slice(0, 200))} is not a handle run-bounded prints ` +
        "(grugops-bounded-<pid>-<8 hex>, or group-<pgid>-<pid>.<start> with one to five witnesses)",
    );
  }
  if (process.platform === "win32") {
    refuse("--check-left and --stop-left do not run on Windows, where run-bounded looks for nothing left running");
  }
  if (handle.kind === "group") groupMode(mode === "--stop-left", raw, handle);
  return scopeMode(mode === "--stop-left", raw, handle);
}

// ── argv ────────────────────────────────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const dashes = args.indexOf("--");
// A mode is any `--check-left` or `--stop-left` before `--`; after `--` they are the command's own arguments.
if ((dashes === -1 ? args : args.slice(0, dashes)).some((a) => a === "--check-left" || a === "--stop-left")) leftMode(args);
if (dashes === -1) refuse(`the command must follow \`--\`. ${USAGE}`);
const own = args.slice(0, dashes);
const command = args.slice(dashes + 1);
if (command.length === 0 || command[0] === "") refuse(`no command follows \`--\`. ${USAGE}`);

const flags = new Map<string, string>();
for (let i = 0; i < own.length; i += 1) {
  const arg = own[i] as string;
  if (arg !== "--time" && arg !== "--memory") refuse(`unknown argument ${JSON.stringify(arg)} before \`--\`. ${USAGE}`);
  if (flags.has(arg)) refuse(`${arg} was given more than once. ${USAGE}`);
  const value = own[i + 1];
  if (value === undefined) refuse(`${arg} needs a value. ${USAGE}`);
  flags.set(arg, value);
  i += 1;
}

// ── the bounds ──────────────────────────────────────────────────────────────────────────────────────────

const found = configText(nodeFs.realpathSync(process.cwd()));
const parsed = parseBoundedRunConfig(found === null ? null : found.text);
// A damaged config is refused before anything starts (plan 49-14, WR-07); only a file that was read can be refused.
if (parsed.kind === "refused") refuse(`${found === null ? CONFIG_NAME : found.file}: ${parsed.reason}`);
const bounds = parsed;
const totalBytes = nodeOs.totalmem();

const timeRaw = flags.get("--time");
let seconds = bounds.time_default_seconds;
if (timeRaw !== undefined) {
  const t = parseTimeArg(timeRaw, bounds.time_ceiling_seconds);
  if (t.kind === "refused") refuse(t.reason);
  seconds = t.seconds;
}

const memoryRaw = flags.get("--memory");
let memoryBytes = memoryBytesFromPercent(bounds.memory_default_percent, totalBytes);
if (memoryRaw !== undefined) {
  const m = parseMemoryArg(memoryRaw, totalBytes, bounds.memory_ceiling_percent);
  if (m.kind === "refused") refuse(m.reason);
  memoryBytes = m.bytes;
}

const file = command[0] as string;
if (process.platform === "win32" && /\.(cmd|bat)$/i.test(file)) {
  refuse(
    `${JSON.stringify(file)} is a .cmd or .bat file, which Node cannot start without a shell, and run-bounded never ` +
      `builds a command string. Pass the shell yourself: -- cmd.exe /d /c ${file} ...`,
  );
}

// ── the route ───────────────────────────────────────────────────────────────────────────────────────────

const props = scopeProperties(memoryBytes, seconds);
if (process.platform === "win32") route = { kind: "windows" };
else if (scopeAvailable(props)) route = { kind: "scope", unit: `grugops-bounded-${process.pid}-${nodeCrypto.randomBytes(4).toString("hex")}` };
else route = { kind: "group" };

let spawnFile = file;
let spawnArgs = command.slice(1);
if (route.kind === "scope") {
  const resolved = resolveCommand(file);
  if (resolved.kind === "missing") {
    say(`could not start ${JSON.stringify(file)}: the command was not found`);
    process.exit(127);
  }
  if (resolved.kind === "not-executable") {
    say(`could not start ${JSON.stringify(file)}: the command is not executable`);
    process.exit(126);
  }
  spawnFile = "systemd-run";
  spawnArgs = [...SCOPE_FLAGS, `--unit=${route.unit}`, ...props, "--", resolved.path, ...command.slice(1)];
}

// ── the run ─────────────────────────────────────────────────────────────────────────────────────────────

/** Which limit stopped the run, once run-bounded's own timer fired. */
let stoppedBy: "time" | null = null;

/** The termination signal run-bounded received and forwarded, once one arrived. */
let forwarded: NodeJS.Signals | null = null;

/**
 * The scope is stopped and cleared (IN-01), then the run ends with `code` after `line`. `keepUnit` leaves a scope that
 * still holds what the command left running to the Orchestrator's `--check-left` or `--stop-left` (D-25).
 */
function finish(line: string, code: number, keepUnit = false): never {
  if (route?.kind === "scope" && !keepUnit) endScope(route.unit);
  say(line);
  process.exit(code);
}

/** A stop ended the run: on the scope route the scope is ended first, then the last line says what is known of the tree. */
function finishStopped(what: string, code: number): never {
  if (route?.kind === "scope") endScope(route.unit);
  return finish(`${what} (${treeAfterStop()})`, code, true);
}

/** The time limit fired: the last line, exit 124. */
function finishTime(): never {
  return finishStopped(`stopped at time limit ${seconds} s`, RUN_BOUNDED_EXIT.time);
}

/** A forwarded signal: the last line, exit 128 plus its number. */
function finishSignal(): never {
  const sig = forwarded ?? "SIGTERM";
  return finishStopped(`stopped by ${sig}`, 128 + (nodeOs.constants.signals[sig] ?? 0));
}

for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"] as const) {
  process.on(sig, () => {
    if (forwarded !== null) return;
    forwarded = sig;
    stopTree();
    if (child === null || childReaped) finishSignal();
    // The killed child is reaped below; should that never be reported, run-bounded still keeps its promise.
    setTimeout(() => finishSignal(), REAP_GRACE_MS).unref();
  });
}

// The first line comes only after the listeners above are in place. A caller may send a signal as soon as that line
// appears; a signal that came before the listeners would end run-bounded by Node's default action, with no `stopped
// by` line and no exit 128 plus the signal number. From here on a signal is only queued, and its listener runs once
// this file's top level has finished, after the spawn below.
say(
  route.kind === "scope"
    ? `time ${seconds} s enforced; memory ${formatGiB(memoryBytes)} enforced (systemd scope)`
    : `time ${seconds} s enforced; memory: not enforced`,
);
for (const note of bounds.notes) say(`note: ${note}`);

child =
  route.kind === "windows"
    ? nodeChild.spawn(spawnFile, spawnArgs, { stdio: "inherit", shell: false, windowsHide: true })
    : nodeChild.spawn(spawnFile, spawnArgs, { stdio: "inherit", shell: false, detached: true });

const deadline = setTimeout(() => {
  stoppedBy = "time";
  stopTree();
  // The killed child is reaped below; should that never be reported, run-bounded still keeps its promise.
  setTimeout(() => finishTime(), REAP_GRACE_MS).unref();
}, seconds * 1000);

child.on("error", (e: NodeJS.ErrnoException) => {
  childReaped = true;
  clearTimeout(deadline);
  if (e.code === "ENOENT") finish(`could not start ${JSON.stringify(file)}: the command was not found`, 127);
  if (e.code === "EACCES") finish(`could not start ${JSON.stringify(file)}: the command is not executable`, 126);
  finish(`could not start ${JSON.stringify(file)} (${e.code ?? e.message})`, RUN_BOUNDED_EXIT.couldNotRun);
});

child.on("exit", (code, signal) => {
  childReaped = true;
  clearTimeout(deadline);
  if (forwarded !== null) finishSignal();
  if (stoppedBy === "time") finishTime();
  if (route?.kind === "scope") {
    const result = scopeResult(route.unit, signal !== null || (code ?? 0) >= 128);
    if (result === "oom-kill" || result === "timeout") killScope(route.unit);
    if (result === "oom-kill") finishStopped(`stopped at memory limit ${formatGiB(memoryBytes)}`, RUN_BOUNDED_EXIT.memory);
    if (result === "timeout") finishTime();
  }
  // What the command left running is reported, never stopped (D-25); the line comes before the last line, and a scope
  // that holds it is left for the Orchestrator. Windows looks for nothing, by design.
  const pid = child?.pid;
  let left: string | null = null;
  if (route?.kind === "group" && pid !== undefined) left = groupLeftovers(pid);
  if (route?.kind === "scope") left = scopeLeftovers(route.unit);
  if (left !== null) say(left);
  if (signal !== null) {
    const number = nodeOs.constants.signals[signal] ?? 0;
    finish(`finished with exit ${128 + number} (the command was ended by ${signal})`, 128 + number, left !== null);
  }
  finish(`finished with exit ${code ?? 0}`, code ?? 0, left !== null);
});
