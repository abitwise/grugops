// bounded-run-model.ts — the one grammar of the `bounded_run` config object, the `--time` and `--memory` argument rules
// of run-bounded.js and its exit codes (phase 49, plan 49-01, BOUND-01, BOUND-02, D-01..D-04, D-07).
//
// WHAT IT IS. The authority module for bounded runs. scripts/runnable-ref/run-bounded.ts receives every declaration
// here through its generated `<runnable-embeds>` region (scripts/generate-runnable-embeds.ts), and the structure
// validator imports boundedRunFindings, so the host runnable and the validator apply one rule set and neither restates
// it.
//
// IT IMPORTS NOTHING AND NEVER THROWS ON CONTENT. A host runs the embedded copy with bare Node, and the config file is
// user content that may be malformed, so every parser here returns a value or a refusal and never throws.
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
// Voice: clear professional voice (CLAUDE.md hard rule): these rules bound what an agent may run.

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
