// run-bounded.ts — the host bounded runner (phase 49, plan 49-01, BOUND-01, BOUND-02, D-01..D-07).
//
// WHAT IT IS. A kit-shipped runnable in the shape of claim.ts and upstream.ts: authored here, compiled to a committed
// run-bounded.js, installed to tools/grugops/run-bounded.js and run on a host with only Node present. An agent runs
// every probe, fuzzer, stress loop, benchmark or one-off script through it, and any command it expects might outlast
// the host's tool timeout (D-05), so a runaway run ends at a wall-clock limit with every process it started:
//   node run-bounded.js [--time <seconds>] [--memory <N>K|M|G|<P>%] -- <command> [args...]
// `--time` is whole seconds; with none the limit is `bounded_run.time_default_seconds` (600 s by default) and a value
// above `bounded_run.time_ceiling_seconds` (3600 s by default) is refused (D-01, D-02). `--memory` is a byte size in
// binary units or a percent of total RAM; with none the cap is `bounded_run.memory_default_percent` (25% by default)
// and a value above `bounded_run.memory_ceiling_percent` (50% by default) is refused (D-03). The four numbers are read
// at each run from the `bounded_run` object of the factory.config.json in the first `.grugops` directory found walking
// up from the working directory; with none the built-in numbers apply (D-04).
//   `--` is required, and everything after it is the command and its arguments, passed as an argument array to an
// exec-form spawn with the shell option off. run-bounded never joins them into a command string, never reads, parses
// or classifies the command, and starts no shell unless the caller names one after `--` (CLAUDE.md, 33.1 D-17).
//
// THE MEMORY CAP. This build enforces the time limit only, and its first stderr line says so (`memory: not
// enforced`, D-06); the memory value is still checked against its ceiling.
//
// THE EXIT CONTRACT (D-07). run-bounded does not promise exit 2: a child's own exit 2 passes through.
//   child's code → no limit fired: the command's own exit code, or 128 plus the signal number when a signal ended it.
//   exit 124     → the time limit fired (as GNU `timeout`): the process tree was killed.
//   exit 123     → the memory limit fired (reserved for the memory cap, D-07).
//   exit 125     → run-bounded could not run: a bad argument, a limit above its ceiling, a config it cannot read, or
//                  an unexpected error. Nothing starts.
//   exit 126/127 → the command was found but is not executable / was not found.
// Its own lines go to stderr, so the command's stdout stays the caller's to pipe. The first line names the limits that
// apply, such as `run-bounded: time 600 s enforced; memory: not enforced`. A config note follows as
// `run-bounded: note: <note>`. The last line is one of `run-bounded: finished with exit <code>`,
// `run-bounded: stopped at time limit <s> s (process tree killed)` or `run-bounded: refused: <reason>`, or, for an
// unexpected error, one line starting `Error: `. Every printed value has each C0, C1 and DEL code point removed by the
// embedded stripControlChars.
//
// THE KILL. On POSIX the command is spawned detached, so it leads its own process group, and the time limit sends
// SIGKILL to that whole group, and only while run-bounded's own child has not been reaped, so the group id cannot have
// been reused (T-49-03). Nothing is ever stopped by its name or by matching a command line. A process that leaves the
// group with setsid escapes the group kill: a documented residual (T-49-02).
//
// BUILTINS ONLY. A host runs this file with no kit and no node_modules, so it imports `node:` builtins and nothing
// else, as namespaces, so the names the generated region imports never collide with its own.
//
// NOTHING HERE IS RETYPED. The defaults, the ceilings, the config parser, the argument rules, the byte arithmetic and
// the exit codes sit in the generated region, copied verbatim from scripts/bounded-run-model.ts (with the state
// directory name from install/state-layout.ts and the sanitizer from scripts/state-rules.ts) by
// scripts/generate-runnable-embeds.ts. scripts/runnable-embeds-freshness.ts fails CI when the region differs from a
// fresh derivation. The part below holds only argv, the config walk, the spawn, the kill and the output lines.
//
// Voice: clear professional voice (CLAUDE.md hard rule): this program bounds what an agent may run.

import * as nodeChild from "node:child_process";
import * as nodeFs from "node:fs";
import * as nodeOs from "node:os";
import * as nodePath from "node:path";

// <runnable-embeds> GENERATED — do not edit by hand; run `npm run generate:runnable-embeds`
export const RUNNABLE_SET_STAMP = "sha256:040507316629722127d3b40625ae6c69a5fd63cca86dd658ef8d3ef4268482df";
export const RUNNABLE_SET = Object.freeze(["claim.js", "note.js", "run-bounded.js", "state-check.js", "state-roll.js", "trace-render.js", "upstream.js"] as const);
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
export const RUN_BOUNDED_EXIT = Object.freeze({ time: 124, memory: 123, couldNotRun: 125 });
export type BoundedRunConfig = {
  readonly time_default_seconds: number;
  readonly time_ceiling_seconds: number;
  readonly memory_default_percent: number;
  readonly memory_ceiling_percent: number;
  readonly notes: readonly string[];
};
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
export function parseBoundedRunConfig(text: string | null): BoundedRunConfig {
  let config: unknown = null;
  let invalidJson = false;
  if (text !== null) {
    try {
      config = JSON.parse(text);
    } catch {
      invalidJson = true;
    }
  }
  const block: unknown =
    typeof config === "object" && config !== null && !Array.isArray(config) ? (config as { bounded_run?: unknown }).bounded_run : undefined;
  const notObject = block !== undefined && (typeof block !== "object" || block === null || Array.isArray(block));
  const values = (!notObject && block !== undefined ? block : {}) as Record<string, unknown>;
  const notes: string[] = [];
  const resolved: Record<BoundedRunKey, number> = { ...BOUNDED_RUN_DEFAULTS };
  for (const key of Object.keys(BOUNDED_RUN_DEFAULTS) as BoundedRunKey[]) {
    const fallback = BOUNDED_RUN_DEFAULTS[key];
    if (invalidJson) {
      notes.push(`bounded_run.${key} not read, the config is not valid JSON, default ${fallback}`);
      continue;
    }
    if (notObject) {
      notes.push(`bounded_run.${key} not read, bounded_run is not an object, default ${fallback}`);
      continue;
    }
    const value = values[key];
    if (value === undefined) continue;
    if (!isPositiveWhole(value)) {
      notes.push(`bounded_run.${key} is not a positive whole number, default ${fallback}`);
      continue;
    }
    if (isPercentKey(key) && value > 100) {
      notes.push(`bounded_run.${key} is above 100, default ${fallback}`);
      continue;
    }
    resolved[key] = value;
  }
  for (const [def, ceil] of BOUNDED_RUN_PAIRS) {
    if (resolved[def] > resolved[ceil]) {
      notes.push(
        `bounded_run.${def} (${resolved[def]}) is above bounded_run.${ceil} (${resolved[ceil]}), default lowered to ${resolved[ceil]}`,
      );
      resolved[def] = resolved[ceil];
    }
  }
  return { ...resolved, notes };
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
// </runnable-embeds>


/** The child once spawned, so the handlers below can stop its tree; null before the spawn. */
let child: nodeChild.ChildProcess | null = null;

/** True once the child has exited and been reaped: its pid and group id may then be reused, so nothing is sent. */
let childReaped = false;

// EXIT-1 (plan 37-20): a throw that escapes every inner catch is could-not-run, never the command's code. Registered
// before argv is read, and every binding the handler reads is declared above it.
process.on("uncaughtException", (e) => stoppedUnexpectedly(e));

/**
 * run-bounded stopped on an unexpected throw: the child's tree is stopped if one runs, then one sanitized `Error: `
 * line on stderr, nothing on stdout, exit 125. A bound that could not be kept never leaves its command running.
 */
function stoppedUnexpectedly(e: unknown): never {
  const message = e instanceof Error ? e.message : String(e);
  const running = child !== null && !childReaped;
  if (running) stopTree();
  process.stderr.write(
    `Error: run-bounded stopped unexpectedly (${printable(message)}).` +
      `${running ? " The command's process tree was killed." : " No command was started."}\n`,
  );
  process.exit(RUN_BOUNDED_EXIT.couldNotRun);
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

const USAGE = "Usage: node run-bounded.js [--time <seconds>] [--memory <N>K|M|G|<P>%] -- <command> [args...]";

/** The config file under .grugops/. install/state-layout.ts has no constant for it, so it is typed here, once. */
const CONFIG_NAME = "factory.config.json";

/** The largest config this program reads, in bytes: a reader ceiling, as the config is a few hundred bytes. */
const CONFIG_CEILING_BYTES = 1024 * 1024;

/** How long run-bounded waits for its killed child to be reaped before it exits anyway, in milliseconds. */
const REAP_GRACE_MS = 5_000;

/**
 * The text of factory.config.json in the first `.grugops` directory found walking up from `start`, or null when no
 * `.grugops` directory or no config file exists (the built-in numbers apply, D-04). A `.grugops` entry that is not a
 * real directory, or a config that is a symbolic link, not a regular file, too large or unreadable, is refused: a
 * ceiling a human set must never be silently replaced by the built-in one.
 */
function configText(start: string): string | null {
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

/** The config text in the `.grugops` directory `grugops`, or null when it has no config file. */
function readConfigIn(grugops: string): string | null {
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
    return nodeFs.readFileSync(file, "utf8");
  } catch (e) {
    return refuse(`${file} cannot be read (${codeOf(e)})`);
  }
}

/** Stop the child's whole tree: SIGKILL to its process group, only while the child is unreaped (T-49-03). */
function stopTree(): void {
  if (child === null || childReaped || child.pid === undefined) return;
  try {
    process.kill(-child.pid, "SIGKILL");
  } catch {
    // ESRCH: the group is already gone. Nothing else to stop.
  }
}

// ── argv ────────────────────────────────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const dashes = args.indexOf("--");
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

const bounds = parseBoundedRunConfig(configText(nodeFs.realpathSync(process.cwd())));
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
void memoryBytes;

// ── the run ─────────────────────────────────────────────────────────────────────────────────────────────

say(`time ${seconds} s enforced; memory: not enforced`);
for (const note of bounds.notes) say(`note: ${note}`);

/** Which limit stopped the run, once one has fired. */
let stoppedBy: "time" | null = null;

const file = command[0] as string;
child = nodeChild.spawn(file, command.slice(1), { stdio: "inherit", shell: false, detached: true });

const deadline = setTimeout(() => {
  stoppedBy = "time";
  stopTree();
  // The killed child is reaped below; should that never be reported, run-bounded still keeps its promise.
  setTimeout(() => finishStopped(), REAP_GRACE_MS).unref();
}, seconds * 1000);

/** The time limit fired: the last line, exit 124. */
function finishStopped(): never {
  say(`stopped at time limit ${seconds} s (process tree killed)`);
  process.exit(RUN_BOUNDED_EXIT.time);
}

child.on("error", (e: NodeJS.ErrnoException) => {
  childReaped = true;
  clearTimeout(deadline);
  if (e.code === "ENOENT") {
    say(`could not start ${JSON.stringify(file)}: the command was not found`);
    process.exit(127);
  }
  if (e.code === "EACCES") {
    say(`could not start ${JSON.stringify(file)}: the command is not executable`);
    process.exit(126);
  }
  say(`could not start ${JSON.stringify(file)} (${e.code ?? e.message})`);
  process.exit(RUN_BOUNDED_EXIT.couldNotRun);
});

child.on("exit", (code, signal) => {
  childReaped = true;
  clearTimeout(deadline);
  if (stoppedBy === "time") finishStopped();
  if (signal !== null) {
    const number = nodeOs.constants.signals[signal] ?? 0;
    say(`finished with exit ${128 + number} (the command was ended by ${signal})`);
    process.exit(128 + number);
  }
  say(`finished with exit ${code ?? 0}`);
  process.exit(code ?? 0);
});
