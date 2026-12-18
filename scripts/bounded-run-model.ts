// bounded-run-model.ts — the one grammar of the `bounded_run` config object, the `--time` and `--memory` argument rules
// of run-bounded.js and its exit codes (phase 49, plan 49-01, BOUND-01, BOUND-02, D-01..D-04, D-07).
//
// WHAT IT IS. The authority module for bounded runs. scripts/runnable-ref/run-bounded.ts receives every declaration
// here through its generated `<runnable-embeds>` region (scripts/generate-runnable-embeds.ts), and the structure
// validator imports boundedRunFindings, so the host runnable and the validator apply one rule set and neither restates
// it.
//
// IT IMPORTS ONE RULE AND NEVER THROWS ON CONTENT. A host runs the embedded copy with bare Node, and the config file and
// a process's own name are content that may be malformed, so every parser here returns a value or a refusal and never
// throws. The one import is the output sanitizer stripControlChars from scripts/state-rules.ts, which imports nothing
// and sits before this module in run-bounded.ts's embed row.
//
// THE NUMBERS (D-01..D-04). With no `bounded_run` object, or a key missing from it, a run gets 600 s of wall clock (at
// most 3600 s) and a memory cap of 25% of total RAM (at most 50%). A missing key is never an error and prints no note.
// A default above its ceiling is lowered to the ceiling at run time, never the ceiling raised, so a bound a human set
// in the config is never loosened; the structure validator refuses that config by name.
//   Which values fall back and which are refused (plan 49-14, WR-07): an unusable default (not a positive whole
// number, a percent above 100, or a time above the maximum below) falls back to its built-in number with a note,
// because a default is only the start of a run an agent may shorten or lengthen up to the ceiling. A file that is not valid JSON, a top level or a
// `bounded_run` that is not an object, and a ceiling that is present and unusable are refused, and run-bounded exits
// 125 before anything starts: each may hold a ceiling a human set that cannot be read, and the built-in ceiling could
// be looser than that one.
//   No time value is above BOUNDED_RUN_MAX_SECONDS, 2147483 s (about 24.8 days), the whole seconds a Node timer can hold
// (plan 49-14, WR-08): Node runs a longer timer after 1 ms, so a longer limit would stop the command at once. The
// argument rule refuses a longer `--time`, the parser refuses a longer ceiling and lets a longer default fall back, and
// the structure validator reports either key.
//
// THE EXIT CODES (D-07). 124 for the time limit, as GNU `timeout`; 123 for the memory limit; 125 when run-bounded
// itself could not run (a bad argument, a limit above its ceiling, a config it cannot read or that is damaged, an
// unexpected error). A child's own exit code passes through when no limit fired, so none of these may be 1 or 2.
//
// LEFT RUNNING (plan 49-15, D-25, WR-09). A command may end and leave processes running. run-bounded stops none of
// them: it prints one line naming them and a handle, and the Orchestrator decides whether to check on them or stop them
// with that handle. This module holds the parts of that which are pure text: the /proc and `ps` row parsers, the
// handle grammar and the line. A handle is either the systemd scope's unit name, `grugops-bounded-<pid>-<8 hex>`, or
// `group-<pgid>-<pid>.<start>[-<pid>.<start>]...`, which names the process group and one to five witnesses, each a
// process of that group with its start time. Every number is digits only, a group or pid of 1 or 0 is refused (a
// signal to group 1 would reach every process), and a handle is at most 160 characters. Every name printed goes
// through stripControlChars and is cut to 32 characters, because a process chooses its own name.
//
// Voice: clear professional voice (CLAUDE.md hard rule): these rules bound what an agent may run.

import { stripControlChars } from "./state-rules.js";

/** The built-in bounds, used for a missing config, object or key (D-01..D-04). */
export const BOUNDED_RUN_DEFAULTS = Object.freeze({
  time_default_seconds: 600,
  time_ceiling_seconds: 3600,
  memory_default_percent: 25,
  memory_ceiling_percent: 50,
});

/** The four keys of `bounded_run`, in documentation order. */
export type BoundedRunKey = keyof typeof BOUNDED_RUN_DEFAULTS;

/**
 * The largest time limit, in whole seconds, that a Node timer can hold: setTimeout takes at most 2147483647 ms and runs
 * a longer delay after 1 ms (plan 49-14, WR-08). About 24.8 days.
 */
export const BOUNDED_RUN_MAX_SECONDS = 2147483;

/** The exit codes run-bounded.js owns (D-07). Every other code is the child's own. */
export const RUN_BOUNDED_EXIT = Object.freeze({ time: 124, memory: 123, couldNotRun: 125 });

/** The bounds a run applies, with one note per value it did not use. */
export type BoundedRunConfig = {
  readonly time_default_seconds: number;
  readonly time_ceiling_seconds: number;
  readonly memory_default_percent: number;
  readonly memory_ceiling_percent: number;
  readonly notes: readonly string[];
};

/** The config parser's answer: the bounds to apply, or why the file is refused and nothing may start (WR-07). */
export type BoundedRunConfigResult =
  | ({ readonly kind: "ok" } & BoundedRunConfig)
  | { readonly kind: "refused"; readonly reason: string };

/** The cause every config refusal ends with. */
const CONFIG_REFUSAL_CAUSE = "a limit a human set cannot be read, so fix the file first";

/** The keys that are seconds, so at most BOUNDED_RUN_MAX_SECONDS. */
function isTimeKey(key: string): boolean {
  return key === "time_default_seconds" || key === "time_ceiling_seconds";
}

/** True for the two ceiling keys, whose unusable value is refused, never replaced by the built-in one. */
function isCeilingKey(key: string): boolean {
  return key === "time_ceiling_seconds" || key === "memory_ceiling_percent";
}

/** The keys that are a percent of total RAM, so at most 100. */
function isPercentKey(key: string): boolean {
  return key === "memory_default_percent" || key === "memory_ceiling_percent";
}

/** True for a positive safe integer, the only value a `bounded_run` key may hold. */
function isPositiveWhole(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

/** The (default, ceiling) pairs, each with the unit its note prints. */
const BOUNDED_RUN_PAIRS: readonly (readonly [BoundedRunKey, BoundedRunKey])[] = [
  ["time_default_seconds", "time_ceiling_seconds"],
  ["memory_default_percent", "memory_ceiling_percent"],
];

/**
 * Read the `bounded_run` object from the text of factory.config.json (D-04). `text` is null when there is no file. A
 * value is kept only when it is a positive safe integer, at most 100 for a percent key and at most
 * BOUNDED_RUN_MAX_SECONDS for a time key. A missing file, object or
 * key gives the built-in number with no note. An unusable default falls back to BOUNDED_RUN_DEFAULTS with a note naming
 * `bounded_run.<key>`; a default above its resolved ceiling is lowered to the ceiling, with a note. Text that is not
 * valid JSON, a top level or `bounded_run` that is not an object, and an unusable ceiling are refused (plan 49-14,
 * WR-07), because each may hide a ceiling a human set. Never throws.
 */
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

/**
 * The structure validator's findings for the value of `bounded_run` (D-04): a non-object, a key that is not one of the
 * four, a value that is not a positive whole number, a percent above 100, a time value above BOUNDED_RUN_MAX_SECONDS,
 * and a default above its ceiling (a missing
 * side read at its built-in value). Each finding names `bounded_run.<key>` and the fix. An empty list means the value
 * is good. A value already refused is not compared with its pair.
 */
export function boundedRunFindings(value: unknown): string[] {
  const keys = Object.keys(BOUNDED_RUN_DEFAULTS) as BoundedRunKey[];
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    const kind = value === null ? "null" : Array.isArray(value) ? "an array" : `a ${typeof value}`;
    return [`bounded_run must be an object with the optional keys ${keys.join(", ")}; it is ${kind}. Make it an object or remove it`];
  }
  const findings: string[] = [];
  const record = value as Record<string, unknown>;
  const good: Partial<Record<BoundedRunKey, number>> = {};
  for (const key of Object.keys(record)) {
    if (!(keys as string[]).includes(key)) {
      findings.push(`bounded_run.${key} is not a known key; the keys are ${keys.join(", ")}. Remove it`);
      continue;
    }
    const v = record[key];
    if (!isPositiveWhole(v)) {
      findings.push(`bounded_run.${key} must be a positive whole number; it is ${JSON.stringify(v) ?? String(v)}. Set a whole number of at least 1`);
      continue;
    }
    if (isPercentKey(key) && v > 100) {
      findings.push(`bounded_run.${key} must be at most 100 (a percent of total RAM); it is ${v}. Set 100 or less`);
      continue;
    }
    if (isTimeKey(key) && v > BOUNDED_RUN_MAX_SECONDS) {
      findings.push(
        `bounded_run.${key} must be at most ${BOUNDED_RUN_MAX_SECONDS} (about 24.8 days); it is ${v}. ` +
          `Set ${BOUNDED_RUN_MAX_SECONDS} or less, because a Node timer holds no longer limit`,
      );
      continue;
    }
    good[key as BoundedRunKey] = v;
  }
  for (const [def, ceil] of BOUNDED_RUN_PAIRS) {
    const refused = (k: BoundedRunKey): boolean => record[k] !== undefined && good[k] === undefined;
    if (refused(def) || refused(ceil)) continue;
    const d = good[def] ?? BOUNDED_RUN_DEFAULTS[def];
    const c = good[ceil] ?? BOUNDED_RUN_DEFAULTS[ceil];
    if (d > c) {
      findings.push(`bounded_run.${def} (${d}) is above bounded_run.${ceil} (${c}). Set ${def} at or below ${ceil}`);
    }
  }
  return findings;
}

/** An argument rule's answer: the value to apply, or the reason it is refused. */
export type BoundedArg<K extends string> = { readonly kind: "ok" } & { readonly [P in K]: number } | { readonly kind: "refused"; readonly reason: string };

/** A non-empty run of ASCII digits, and nothing else: no sign, no decimal point, no exponent, no space. */
const WHOLE_DIGITS_RE = /^[0-9]+$/;

/**
 * The `--time` value (D-02): whole decimal seconds, at least 1 and at most `ceilingSeconds`. A value above
 * BOUNDED_RUN_MAX_SECONDS is refused first, whatever the ceiling (WR-08). A value above the ceiling is refused naming
 * `bounded_run.time_ceiling_seconds`, because a longer run is for a named human to start.
 */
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

/** The byte multiplier of each `--memory` unit (binary units). */
const MEMORY_UNIT_BYTES: Readonly<Record<string, number>> = Object.freeze({ K: 1024, M: 1024 * 1024, G: 1024 * 1024 * 1024 });

/** A `--memory` value: whole digits, then one unit K, M, G or %. */
const MEMORY_ARG_RE = /^([0-9]+)([KMG%])$/;

/** `percent` of `totalBytes`, floored to whole bytes: the scope's `MemoryMax`. */
export function memoryBytesFromPercent(percent: number, totalBytes: number): number {
  return Math.floor((totalBytes * percent) / 100);
}

/** A byte count in GiB with one decimal, as the run prints its cap: `7.4 GiB`. */
export function formatGiB(bytes: number): string {
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GiB`;
}

/**
 * The `--memory` value (D-03): `<N>K`, `<N>M`, `<N>G` (binary units) or `<P>%` of `totalBytes`, a whole number of at
 * least 1. Returns bytes. A value above `ceilingPercent` of total RAM is refused naming
 * `bounded_run.memory_ceiling_percent`. Below the default is allowed.
 */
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

// ── plan 49-15 (D-25, WR-09): what a finished command left running ─────────────────────────────────────────────────

/** One process as the system lists it: its pid, name, state letter, process group and start time. */
export type ProcStat = {
  readonly pid: number;
  readonly comm: string;
  readonly state: string;
  readonly pgid: number;
  readonly start: number;
};

/** A non-empty run of ASCII digits with no leading zero, or a single zero. */
const CANONICAL_DIGITS_RE = /^(0|[1-9][0-9]*)$/;

/** `text` as a safe integer when it is canonical digits, else null. */
function wholeOrNull(text: string | undefined): number | null {
  if (text === undefined || !CANONICAL_DIGITS_RE.test(text)) return null;
  const n = Number(text);
  return Number.isSafeInteger(n) ? n : null;
}

/**
 * Read one `/proc/PID/stat` text: pid (field 1), comm (field 2, between the first ` (` and the LAST `)`, since a name
 * may hold spaces and parentheses), state (field 3), process group (field 5) and start time in clock ticks since boot
 * (field 22). Null for any text it cannot read. Never throws.
 */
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

/** The three-letter month names `ps -o lstart=` prints in the C locale. */
const LSTART_MONTHS = Object.freeze(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]);

/**
 * Read one line of `ps -A -o pid= -o pgid= -o stat= -o lstart= -o comm=` in the C locale: pid, process group, the
 * state letter (the first of `stat`), `lstart` as five fields such as `Fri Dec 18 11:03:50 2026` turned into epoch
 * seconds in local time, and the rest as the name. Used off Linux, where there is no /proc; that listing is
 * `UNKNOWN - verify` on macOS. Null for any line it cannot read. Never throws.
 */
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

/** How many leftover processes the line names, and how many witnesses a group handle holds at most. */
export const LEFT_SHOWN = 5;

/** The longest handle, in characters. */
const LEFT_HANDLE_MAX_CHARS = 160;

/** The longest process name the line prints, in characters, after control characters are removed. */
const LEFT_NAME_MAX_CHARS = 32;

/** One process a group handle names: its pid and its start time, which a reused pid does not share. */
export type LeftWitness = { readonly pid: number; readonly start: number };

/** A handle: the systemd scope a run used (with the run-bounded pid its name holds), or a process group and witnesses. */
export type LeftHandle =
  | { readonly kind: "scope"; readonly unit: string; readonly pid: number }
  | { readonly kind: "group"; readonly pgid: number; readonly witnesses: readonly LeftWitness[] };

/** A scope handle: the unit name run-bounded gives its scope, without `.scope`. */
const SCOPE_HANDLE_RE = /^grugops-bounded-([1-9][0-9]{0,9})-[0-9a-f]{8}$/;

/** A group handle: the group, then one to five `<pid>.<start>` witnesses, digits only. */
const GROUP_HANDLE_RE = /^group-([1-9][0-9]{0,9})((?:-[1-9][0-9]{0,9}\.(?:0|[1-9][0-9]{0,19})){1,5})$/;

/**
 * Read a handle run-bounded printed, or null when it is not one: another unit name, a letter or a leading zero in a
 * number, no witness or more than five, a group or pid below 2, a number too large to hold, or more than 160
 * characters. Never throws.
 */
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

/** The text of `handle`, or null when the grammar would refuse it (no witness, too many, too long). */
export function formatLeftHandle(handle: LeftHandle): string | null {
  const text =
    handle.kind === "scope"
      ? handle.unit
      : `group-${handle.pgid}${handle.witnesses.map((w) => `-${w.pid}.${w.start}`).join("")}`;
  return parseLeftHandle(text) === null ? null : text;
}

/**
 * The line that reports what a finished command left running, without the `run-bounded: ` prefix:
 * `left running: N process(es) (pid P NAME, ... and K more); <limit>; handle H`, where `<limit>` is `systemd ends them
 * at the time limit` on the scope route and `no limit applies to them now` off it, and the end is `no handle` when none
 * could be built. At most LEFT_SHOWN processes are named. `total` is the count when it differs from the processes
 * named (a count systemd gave without names), or null when the number is unknown. Every name has its control
 * characters removed and is cut to 32 characters.
 */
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
