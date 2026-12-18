// bounded-run-model.test.ts — the `bounded_run` grammar, the `--time`/`--memory` argument rules and the exit codes
// (phase 49, plan 49-01, BOUND-01, BOUND-02, D-01..D-04, D-07).
//
// Every rule run-bounded.js applies and the structure validator reports lives in scripts/bounded-run-model.ts and
// reaches the host runnable through its generated region, so these unit cases are the one place the rules are pinned.
// The runnable's own behaviour (spawn, kill, the printed lines) is pinned in scripts/runnable-ref/run-bounded.test.ts.

import { describe, expect, it } from "vitest";
import {
  BOUNDED_RUN_DEFAULTS,
  BOUNDED_RUN_MAX_SECONDS,
  LEFT_SHOWN,
  RUN_BOUNDED_EXIT,
  boundedRunFindings,
  formatGiB,
  formatLeftHandle,
  leftRunningLine,
  memoryBytesFromPercent,
  parseBoundedRunConfig,
  parseLeftHandle,
  parseMemoryArg,
  parseProcStat,
  parsePsLine,
  parseTimeArg,
} from "./bounded-run-model.js";

const GIB = 1024 * 1024 * 1024;

describe("the built-in numbers (D-01..D-04, D-07)", () => {
  it("defaults are 600 s, 3600 s, 25% and 50%, and the object is frozen", () => {
    expect(BOUNDED_RUN_DEFAULTS).toEqual({
      time_default_seconds: 600,
      time_ceiling_seconds: 3600,
      memory_default_percent: 25,
      memory_ceiling_percent: 50,
    });
    expect(Object.isFrozen(BOUNDED_RUN_DEFAULTS)).toBe(true);
  });

  it("exit codes are 124 time (as GNU timeout), 123 memory and 125 could-not-run", () => {
    expect(RUN_BOUNDED_EXIT).toEqual({ time: 124, memory: 123, couldNotRun: 125 });
    expect(Object.isFrozen(RUN_BOUNDED_EXIT)).toBe(true);
  });
});

describe("parseBoundedRunConfig: read at use, never throws, refuses a damaged file, falls back per default", () => {
  type Parsed = ReturnType<typeof parseBoundedRunConfig>;

  /** The kept bounds of a result; a refusal fails the case and prints its reason. */
  function kept(r: Parsed): Extract<Parsed, { kind: "ok" }> {
    if (r.kind === "refused") throw new Error(`refused: ${r.reason}`);
    return r as Extract<Parsed, { kind: "ok" }>;
  }

  /** The reason of a refusal; a result that is not refused fails the case. */
  function refusal(r: Parsed): string {
    expect(r.kind, JSON.stringify(r)).toBe("refused");
    return (r as { readonly reason: string }).reason;
  }

  /** The words every refusal ends with: why the run does not start, and what to do. */
  const CAUSE = "a limit a human set cannot be read, so fix the file first";

  const values = (c: Parsed) => {
    const k = kept(c);
    return {
      time_default_seconds: k.time_default_seconds,
      time_ceiling_seconds: k.time_ceiling_seconds,
      memory_default_percent: k.memory_default_percent,
      memory_ceiling_percent: k.memory_ceiling_percent,
    };
  };

  it("no config file gives the defaults and no note", () => {
    const c = parseBoundedRunConfig(null);
    expect(values(c)).toEqual(BOUNDED_RUN_DEFAULTS);
    expect(kept(c).notes).toEqual([]);
  });

  it("a config with no bounded_run gives the defaults and no note (a missing key is never an error)", () => {
    const c = parseBoundedRunConfig('{"mode":"lean","queue":{"wip_limit":3}}');
    expect(values(c)).toEqual(BOUNDED_RUN_DEFAULTS);
    expect(kept(c).notes).toEqual([]);
  });

  it("an empty bounded_run gives the defaults and no note (D-04)", () => {
    const c = parseBoundedRunConfig('{"bounded_run":{}}');
    expect(values(c)).toEqual(BOUNDED_RUN_DEFAULTS);
    expect(kept(c).notes).toEqual([]);
  });

  // Changed 2026-12-18 by plan 49-14 (WR-07): this case expected the defaults and a note per key. Invalid JSON may hold
  // a ceiling a human set that cannot be read, so the file is refused and the run never starts under 3600 s.
  it("invalid JSON is refused, never read as the defaults", () => {
    const reason = refusal(parseBoundedRunConfig("{not json"));
    expect(reason).toBe(`the config is not valid JSON; ${CAUSE}`);
  });

  it("a trailing comma is invalid JSON and is refused (the reviewer's second input, WR-07)", () => {
    const reason = refusal(parseBoundedRunConfig('{"bounded_run":{"time_ceiling_seconds":60},}'));
    expect(reason).toBe(`the config is not valid JSON; ${CAUSE}`);
  });

  // Changed 2026-12-18 by plan 49-14 (WR-07): this case expected the defaults and a note per key.
  for (const raw of ['"fast"', "[]", "null", "5"]) {
    it(`a bounded_run of ${raw}, not an object, is refused`, () => {
      const reason = refusal(parseBoundedRunConfig(`{"bounded_run":${raw}}`));
      expect(reason).toBe(`bounded_run is not an object; ${CAUSE}`);
    });
  }

  it("a missing key falls back silently while the set keys are kept", () => {
    const c = parseBoundedRunConfig('{"bounded_run":{"time_default_seconds":300,"time_ceiling_seconds":900}}');
    expect(values(c)).toEqual({ ...BOUNDED_RUN_DEFAULTS, time_default_seconds: 300, time_ceiling_seconds: 900 });
    expect(kept(c).notes).toEqual([]);
  });

  const UNUSABLE = [
    ["a zero", "0"],
    ["a negative", "-5"],
    ["a string", '"60"'],
    ["a decimal", "1.5"],
    ["null", "null"],
  ] as const;

  // Changed 2026-12-18 by plan 49-14 (WR-07): these five values were tested on time_ceiling_seconds, where they fell
  // back to 3600 with a note. A default may still fall back; the twin loop below refuses them on a ceiling.
  for (const [label, raw] of UNUSABLE) {
    it(`${label} as a default falls back to the built-in default with a note naming the key`, () => {
      const c = kept(parseBoundedRunConfig(`{"bounded_run":{"time_default_seconds":${raw}}}`));
      expect(c.time_default_seconds).toBe(600);
      expect(c.notes).toEqual(["bounded_run.time_default_seconds is not a positive whole number, default 600"]);
    });
  }

  for (const [label, raw] of UNUSABLE) {
    it(`${label} as a ceiling is refused naming the key (the reviewer's first input is the string, WR-07)`, () => {
      const reason = refusal(parseBoundedRunConfig(`{"bounded_run":{"time_ceiling_seconds":${raw}}}`));
      expect(reason).toBe(`bounded_run.time_ceiling_seconds is not a positive whole number; ${CAUSE}`);
    });
  }

  it("a memory ceiling of 0 is refused naming the key", () => {
    const reason = refusal(parseBoundedRunConfig('{"bounded_run":{"memory_ceiling_percent":0}}'));
    expect(reason).toBe(`bounded_run.memory_ceiling_percent is not a positive whole number; ${CAUSE}`);
  });

  // Changed 2026-12-18 by plan 49-14 (WR-07): this case tested 101 on memory_ceiling_percent, where it fell back to 50
  // with a note. Split: a default of 101 still falls back, a ceiling of 101 is refused.
  it("a percent default of 101 falls back to the default with a note", () => {
    const c = kept(parseBoundedRunConfig('{"bounded_run":{"memory_default_percent":101}}'));
    expect(c.memory_default_percent).toBe(25);
    expect(c.notes).toEqual(["bounded_run.memory_default_percent is above 100, default 25"]);
  });

  it("a percent ceiling of 101 is refused naming the key", () => {
    const reason = refusal(parseBoundedRunConfig('{"bounded_run":{"memory_ceiling_percent":101}}'));
    expect(reason).toBe(`bounded_run.memory_ceiling_percent is above 100; ${CAUSE}`);
  });

  it("a time default above its ceiling is lowered to the ceiling, never the ceiling raised (the safe direction)", () => {
    const c = kept(parseBoundedRunConfig('{"bounded_run":{"time_default_seconds":900,"time_ceiling_seconds":300}}'));
    expect(c.time_ceiling_seconds).toBe(300);
    expect(c.time_default_seconds).toBe(300);
    expect(c.notes).toEqual([
      "bounded_run.time_default_seconds (900) is above bounded_run.time_ceiling_seconds (300), default lowered to 300",
    ]);
  });

  it("a ceiling set below the built-in default keeps the ceiling and lowers the default", () => {
    const c = kept(parseBoundedRunConfig('{"bounded_run":{"time_ceiling_seconds":5}}'));
    expect(c.time_ceiling_seconds).toBe(5);
    expect(c.time_default_seconds).toBe(5);
    expect(c.notes).toHaveLength(1);
  });

  it("a memory default above its ceiling is lowered to the ceiling", () => {
    const c = kept(parseBoundedRunConfig('{"bounded_run":{"memory_default_percent":40,"memory_ceiling_percent":30}}'));
    expect(c.memory_ceiling_percent).toBe(30);
    expect(c.memory_default_percent).toBe(30);
    expect(c.notes).toEqual([
      "bounded_run.memory_default_percent (40) is above bounded_run.memory_ceiling_percent (30), default lowered to 30",
    ]);
  });

  // Changed 2026-12-18 by plan 49-14 (WR-07): the first assertion stays for every value; the second expected 600 and now
  // expects a refusal, because a file whose top level is not an object holds no readable limit.
  it("never throws on any JSON value at the top, and refuses each that is not an object", () => {
    for (const text of ["null", "[]", "42", '"x"', "true", '{"bounded_run":[]}', '{"bounded_run":null}']) {
      expect(() => parseBoundedRunConfig(text)).not.toThrow();
      expect(parseBoundedRunConfig(text).kind, text).toBe("refused");
    }
    for (const text of ["null", "[]", "42", '"x"', "true"]) {
      expect(refusal(parseBoundedRunConfig(text))).toBe(`the config is not an object; ${CAUSE}`);
    }
  });
});
describe("BOUNDED_RUN_MAX_SECONDS: no time limit is longer than a Node timer holds (WR-08; plan 49-14)", () => {
  const CAUSE = "a limit a human set cannot be read, so fix the file first";

  it("is 2147483, the whole seconds in the largest Node timer delay of 2147483647 ms", () => {
    expect(BOUNDED_RUN_MAX_SECONDS).toBe(2147483);
    expect(BOUNDED_RUN_MAX_SECONDS * 1000).toBeLessThanOrEqual(2147483647);
    expect((BOUNDED_RUN_MAX_SECONDS + 1) * 1000).toBeGreaterThan(2147483647);
  });

  it("--time 2147483 is accepted under a ceiling of 2147483", () => {
    expect(parseTimeArg("2147483", 2147483)).toEqual({ kind: "ok", seconds: 2147483 });
  });

  for (const ceiling of [2147484, 3000000, 99999999]) {
    it(`--time 2147484 is refused under a ceiling of ${ceiling}, naming the maximum`, () => {
      const r = parseTimeArg("2147484", ceiling);
      expect(r.kind).toBe("refused");
      if (r.kind !== "refused") throw new Error("unreachable");
      expect(r.reason).toContain("2147483");
      expect(r.reason).toContain("about 24.8 days");
    });
  }

  it("a time ceiling of 2147483 in the config is kept", () => {
    const c = parseBoundedRunConfig('{"bounded_run":{"time_ceiling_seconds":2147483}}');
    expect(c.kind).toBe("ok");
    if (c.kind !== "ok") throw new Error("unreachable");
    expect(c.time_ceiling_seconds).toBe(2147483);
    expect(c.notes).toEqual([]);
  });

  it("a time ceiling of 2147484 in the config is refused naming the key and the maximum", () => {
    const c = parseBoundedRunConfig('{"bounded_run":{"time_ceiling_seconds":2147484}}');
    expect(c.kind, JSON.stringify(c)).toBe("refused");
    if (c.kind !== "refused") throw new Error("unreachable");
    expect(c.reason).toBe(`bounded_run.time_ceiling_seconds is above 2147483; ${CAUSE}`);
  });

  it("a time default of 2147484 in the config falls back to 600 with a note", () => {
    const c = parseBoundedRunConfig('{"bounded_run":{"time_default_seconds":2147484}}');
    expect(c.kind, JSON.stringify(c)).toBe("ok");
    if (c.kind !== "ok") throw new Error("unreachable");
    expect(c.time_default_seconds).toBe(600);
    expect(c.notes).toEqual(["bounded_run.time_default_seconds is above 2147483, default 600"]);
  });

  it("the validator reports a time value above 2147483, naming the key, and accepts 2147483", () => {
    for (const key of ["time_ceiling_seconds", "time_default_seconds"]) {
      const f = boundedRunFindings({ [key]: 2147484 });
      expect(f).toHaveLength(1);
      expect(f[0]).toContain(`bounded_run.${key} must be at most 2147483 (about 24.8 days)`);
    }
    expect(boundedRunFindings({ time_ceiling_seconds: 2147483 })).toEqual([]);
    expect(boundedRunFindings({ time_default_seconds: 2147483, time_ceiling_seconds: 2147483 })).toEqual([]);
  });
});

describe("boundedRunFindings: the validator's findings, each naming bounded_run.<key>", () => {
  it("a full good object has no finding", () => {
    expect(
      boundedRunFindings({ time_default_seconds: 300, time_ceiling_seconds: 900, memory_default_percent: 10, memory_ceiling_percent: 40 }),
    ).toEqual([]);
  });

  it("an empty object has no finding", () => {
    expect(boundedRunFindings({})).toEqual([]);
  });

  it("a non-object is one finding", () => {
    for (const v of [null, [], "x", 3]) {
      const f = boundedRunFindings(v);
      expect(f).toHaveLength(1);
      expect(f[0]).toMatch(/^bounded_run must be an object/);
    }
  });

  it("an unknown key is a finding naming it", () => {
    const f = boundedRunFindings({ time_limit: 5 });
    expect(f).toHaveLength(1);
    expect(f[0]).toContain("bounded_run.time_limit is not a known key");
  });

  it("a zero, a string and a decimal are each a finding naming the key", () => {
    expect(boundedRunFindings({ memory_ceiling_percent: 0 })[0]).toContain("bounded_run.memory_ceiling_percent must be a positive whole number");
    expect(boundedRunFindings({ time_ceiling_seconds: "60" })[0]).toContain("bounded_run.time_ceiling_seconds must be a positive whole number");
    expect(boundedRunFindings({ time_default_seconds: 1.5 })[0]).toContain("bounded_run.time_default_seconds must be a positive whole number");
  });

  it("a percent above 100 is a finding", () => {
    const f = boundedRunFindings({ memory_default_percent: 101 });
    expect(f.some((x) => x.includes("bounded_run.memory_default_percent must be at most 100"))).toBe(true);
  });

  it("a default above its ceiling is a finding, the missing side read at its built-in value", () => {
    const f = boundedRunFindings({ time_default_seconds: 4000 });
    expect(f).toHaveLength(1);
    expect(f[0]).toContain("bounded_run.time_default_seconds (4000) is above bounded_run.time_ceiling_seconds (3600)");
    const g = boundedRunFindings({ memory_default_percent: 30, memory_ceiling_percent: 20 });
    expect(g).toHaveLength(1);
    expect(g[0]).toContain("bounded_run.memory_default_percent (30) is above bounded_run.memory_ceiling_percent (20)");
  });

  it("an invalid value is not compared with its pair (one finding, not two)", () => {
    expect(boundedRunFindings({ time_default_seconds: "x", time_ceiling_seconds: 5 })).toHaveLength(1);
  });
});

describe("parseTimeArg: whole seconds, at least 1, at most the ceiling (D-02)", () => {
  it("1 and the ceiling are accepted", () => {
    expect(parseTimeArg("1", 3600)).toEqual({ kind: "ok", seconds: 1 });
    expect(parseTimeArg("3600", 3600)).toEqual({ kind: "ok", seconds: 3600 });
  });

  it("one second above the ceiling is refused naming bounded_run.time_ceiling_seconds and the named human", () => {
    const r = parseTimeArg("3601", 3600);
    expect(r.kind).toBe("refused");
    if (r.kind !== "refused") throw new Error("unreachable");
    expect(r.reason).toContain("bounded_run.time_ceiling_seconds");
    expect(r.reason).toContain("3600");
    expect(r.reason).toContain("named human");
  });

  for (const raw of ["0", "-5", "1.5", "1e3", "", " 5", "5s", "+5", "0x10", "99999999999999999999"]) {
    it(`${JSON.stringify(raw)} is refused`, () => {
      expect(parseTimeArg(raw, 3600).kind).toBe("refused");
    });
  }
});

describe("parseMemoryArg: <N>K|M|G or <P>%, whole numbers, at most the ceiling (D-03)", () => {
  const total = 16 * GIB;

  it("units are binary", () => {
    expect(parseMemoryArg("64M", total, 50)).toEqual({ kind: "ok", bytes: 64 * 1024 * 1024 });
    expect(parseMemoryArg("2K", total, 50)).toEqual({ kind: "ok", bytes: 2048 });
    expect(parseMemoryArg("1G", total, 50)).toEqual({ kind: "ok", bytes: GIB });
  });

  it("exactly the ceiling percent is accepted, and is the floor of percent times total over 100", () => {
    expect(parseMemoryArg("50%", total, 50)).toEqual({ kind: "ok", bytes: 8 * GIB });
    expect(parseMemoryArg("50%", 1001, 50)).toEqual({ kind: "ok", bytes: 500 });
  });

  it("a byte size at the ceiling is accepted and one byte above it is refused", () => {
    const k2048 = 2048 * 1024;
    expect(parseMemoryArg("2048K", 2 * k2048, 50)).toEqual({ kind: "ok", bytes: k2048 });
    const r = parseMemoryArg("2048K", 2 * k2048 - 2, 50);
    expect(r.kind).toBe("refused");
    if (r.kind !== "refused") throw new Error("unreachable");
    expect(r.reason).toContain("bounded_run.memory_ceiling_percent");
  });

  it("51% is refused naming bounded_run.memory_ceiling_percent", () => {
    const r = parseMemoryArg("51%", total, 50);
    expect(r.kind).toBe("refused");
    if (r.kind !== "refused") throw new Error("unreachable");
    expect(r.reason).toContain("bounded_run.memory_ceiling_percent");
  });

  for (const raw of ["0M", "0%", "2X", "64", "1.5G", "-1G", "", "G", "64 M", "99999999999999999999G"]) {
    it(`${JSON.stringify(raw)} is refused`, () => {
      expect(parseMemoryArg(raw, total, 50).kind).toBe("refused");
    });
  }
});

describe("memoryBytesFromPercent and formatGiB", () => {
  it("floors percent times total over 100", () => {
    expect(memoryBytesFromPercent(25, 31642238976)).toBe(7910559744);
    expect(memoryBytesFromPercent(33, 10)).toBe(3);
  });

  it("formats GiB with one decimal", () => {
    expect(formatGiB(7910559744)).toBe("7.4 GiB");
    expect(formatGiB(64 * 1024 * 1024)).toBe("0.1 GiB");
    expect(formatGiB(GIB)).toBe("1.0 GiB");
    expect(formatGiB(0)).toBe("0.0 GiB");
  });
});

// ── plan 49-15 (D-25, WR-09): what a finished command left running, its handle and its line ─────────────────────────

describe("parseProcStat: one /proc/PID/stat text (plan 49-15, D-25)", () => {
  /** A stat text with `comm` and the given state, group and start time, every other field a plain number. */
  function stat(pid: number, comm: string, state: string, pgid: number, start: number): string {
    // Fields 4 to 21 (ppid .. itrealvalue) are 18 numbers; field 5 (pgrp) is the second of them; field 22 is starttime.
    const middle = [1, pgid, pgid, 0, -1, 4194304, 0, 0, 0, 0, 1, 0, 0, 0, 20, 0, 1, 0];
    return `${pid} (${comm}) ${state} ${middle.join(" ")} ${start} 1000 200 18446744073709551615 0 0\n`;
  }

  it("reads pid, comm, state, process group (field 5) and start time (field 22)", () => {
    expect(parseProcStat(stat(4242, "sleep", "S", 4200, 424570951))).toEqual({
      pid: 4242,
      comm: "sleep",
      state: "S",
      pgid: 4200,
      start: 424570951,
    });
  });

  it("splits at the last `)`, so a comm with spaces and parentheses is read whole", () => {
    const p = parseProcStat(stat(7, "a) (b c) S 9", "Z", 7, 12));
    expect(p).toEqual({ pid: 7, comm: "a) (b c) S 9", state: "Z", pgid: 7, start: 12 });
  });

  for (const [label, text] of [
    ["empty text", ""],
    ["no parentheses", "12 sleep S 1 12 12"],
    ["a pid that is not digits", "1x (sleep) S 1 12 12 0 -1 0 0 0 0 0 1 0 0 0 20 0 1 0 99 1 2"],
    ["too few fields", "12 (sleep) S 1 12"],
    ["a group that is not digits", stat(12, "sleep", "S", 12, 99).replace(" 1 12 12 ", " 1 1a 12 ")],
  ] as const) {
    it(`${label} is null`, () => {
      expect(parseProcStat(text)).toBeNull();
    });
  }
});

describe("parsePsLine: one `ps -o pid= -o pgid= -o stat= -o lstart= -o comm=` line (plan 49-15; macOS UNKNOWN - verify)", () => {
  it("reads pid, group, the state letter, lstart as epoch seconds and a comm with spaces", () => {
    const p = parsePsLine("  812   800 S+   Fri Dec 18 11:03:50 2026     my tool");
    expect(p).not.toBeNull();
    expect(p?.pid).toBe(812);
    expect(p?.pgid).toBe(800);
    expect(p?.state).toBe("S");
    expect(p?.comm).toBe("my tool");
    expect(p?.start).toBe(Math.floor(new Date(2026, 11, 18, 11, 3, 50).getTime() / 1000));
  });

  it("a line it cannot read is null", () => {
    expect(parsePsLine("")).toBeNull();
    expect(parsePsLine("812 800 S not a date at all x")).toBeNull();
  });
});

describe("the left-running handle grammar (plan 49-15, D-25)", () => {
  it("LEFT_SHOWN is five", () => {
    expect(LEFT_SHOWN).toBe(5);
  });

  it("a scope handle is the unit name and round-trips", () => {
    const h = parseLeftHandle("grugops-bounded-31337-0a1b2c3d");
    expect(h).toEqual({ kind: "scope", unit: "grugops-bounded-31337-0a1b2c3d", pid: 31337 });
    expect(formatLeftHandle(h as NonNullable<typeof h>)).toBe("grugops-bounded-31337-0a1b2c3d");
  });

  it("a group handle names the group and one to five witnesses, and round-trips", () => {
    const one = "group-4200-4242.424570951";
    expect(parseLeftHandle(one)).toEqual({ kind: "group", pgid: 4200, witnesses: [{ pid: 4242, start: 424570951 }] });
    const five = "group-4200-4201.1-4202.2-4203.3-4204.4-4205.5";
    const h = parseLeftHandle(five);
    expect(h?.kind).toBe("group");
    expect(formatLeftHandle(h as NonNullable<typeof h>)).toBe(five);
    expect(formatLeftHandle({ kind: "group", pgid: 4200, witnesses: [{ pid: 4242, start: 424570951 }] })).toBe(one);
  });

  for (const [label, text] of [
    ["a letter in the group", "group-42a0-4242.1"],
    ["a letter in a witness pid", "group-4200-42x2.1"],
    ["a letter in a start time", "group-4200-4242.1e3"],
    ["an empty witness list", "group-4200"],
    ["an empty witness", "group-4200-"],
    ["six witnesses", "group-4200-4201.1-4202.2-4203.3-4204.4-4205.5-4206.6"],
    ["group 1, which would signal every process", "group-1-4242.1"],
    ["group 0", "group-0-4242.1"],
    ["a leading zero", "group-04200-4242.1"],
    ["a negative group", "group--4200-4242.1"],
    ["a scope with 7 hex", "grugops-bounded-31337-0a1b2c3"],
    ["a scope with upper-case hex", "grugops-bounded-31337-0A1B2C3D"],
    ["a scope with a .scope suffix", "grugops-bounded-31337-0a1b2c3d.scope"],
    ["another unit", "user@1000.service"],
    ["a space", "group-4200-4242.1 "],
    ["a control character", "group-4200-4242.1\u0007"],
    ["an empty string", ""],
  ] as const) {
    it(`${label} is refused`, () => {
      expect(parseLeftHandle(text)).toBeNull();
    });
  }

  it("a handle longer than its cap is refused both ways", () => {
    const long = `group-4200${"-4194304000.99999999999999999999".repeat(5)}`;
    expect(long.length).toBeGreaterThan(160);
    expect(parseLeftHandle(long)).toBeNull();
    const witnesses = Array.from({ length: 5 }, () => ({ pid: 4194304, start: Number.MAX_SAFE_INTEGER }));
    const built = formatLeftHandle({ kind: "group", pgid: 4194304, witnesses });
    if (built !== null) expect(built.length).toBeLessThanOrEqual(160);
    expect(formatLeftHandle({ kind: "group", pgid: 4200, witnesses: [] })).toBeNull();
  });
});

describe("leftRunningLine (plan 49-15, D-25)", () => {
  it("names one process with no limit and the handle", () => {
    expect(leftRunningLine([{ pid: 4242, name: "sleep" }], false, "group-4200-4242.1")).toBe(
      "left running: 1 process (pid 4242 sleep); no limit applies to them now; handle group-4200-4242.1",
    );
  });

  it("names the scope's limit on the scope route", () => {
    expect(leftRunningLine([{ pid: 1, name: "a" }, { pid: 2, name: "b" }], true, "grugops-bounded-9-0a1b2c3d")).toBe(
      "left running: 2 processes (pid 1 a, pid 2 b); systemd ends them at the time limit; handle grugops-bounded-9-0a1b2c3d",
    );
  });

  it("names five and counts the rest", () => {
    const six = [1, 2, 3, 4, 5, 6].map((pid) => ({ pid, name: `p${pid}` }));
    expect(leftRunningLine(six, false, "group-9-1.1")).toBe(
      "left running: 6 processes (pid 1 p1, pid 2 p2, pid 3 p3, pid 4 p4, pid 5 p5 and 1 more); no limit applies to them now; handle group-9-1.1",
    );
  });

  it("removes control characters from a name and cuts it to 32 characters", () => {
    const line = leftRunningLine([{ pid: 7, name: `sl\u0001eep\u001b[31m${"x".repeat(40)}` }], false, null);
    expect(line).not.toMatch(/[\u0000-\u001f\u007f-\u009f]/);
    expect(line).toContain(`(pid 7 sleep[31m${"x".repeat(23)});`);
    expect(line.endsWith("; no handle")).toBe(true);
  });

  it("with no names, gives the count alone, or says the number is unknown", () => {
    expect(leftRunningLine([], true, "grugops-bounded-9-0a1b2c3d", 3)).toBe(
      "left running: 3 processes; systemd ends them at the time limit; handle grugops-bounded-9-0a1b2c3d",
    );
    expect(leftRunningLine([], false, null, null)).toBe(
      "left running: an unknown number of processes; no limit applies to them now; no handle",
    );
  });
});
