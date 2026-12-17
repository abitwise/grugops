// bounded-run-model.test.ts — the `bounded_run` grammar, the `--time`/`--memory` argument rules and the exit codes
// (phase 49, plan 49-01, BOUND-01, BOUND-02, D-01..D-04, D-07).
//
// Every rule run-bounded.js applies and the structure validator reports lives in scripts/bounded-run-model.ts and
// reaches the host runnable through its generated region, so these unit cases are the one place the rules are pinned.
// The runnable's own behaviour (spawn, kill, the printed lines) is pinned in scripts/runnable-ref/run-bounded.test.ts.

import { describe, expect, it } from "vitest";
import {
  BOUNDED_RUN_DEFAULTS,
  RUN_BOUNDED_EXIT,
  boundedRunFindings,
  formatGiB,
  memoryBytesFromPercent,
  parseBoundedRunConfig,
  parseMemoryArg,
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

describe("parseBoundedRunConfig: read at use, never throws, falls back per key", () => {
  const values = (c: ReturnType<typeof parseBoundedRunConfig>) => ({
    time_default_seconds: c.time_default_seconds,
    time_ceiling_seconds: c.time_ceiling_seconds,
    memory_default_percent: c.memory_default_percent,
    memory_ceiling_percent: c.memory_ceiling_percent,
  });

  it("no config file gives the defaults and no note", () => {
    const c = parseBoundedRunConfig(null);
    expect(values(c)).toEqual(BOUNDED_RUN_DEFAULTS);
    expect(c.notes).toEqual([]);
  });

  it("a config with no bounded_run gives the defaults and no note (a missing key is never an error)", () => {
    const c = parseBoundedRunConfig('{"mode":"lean","queue":{"wip_limit":3}}');
    expect(values(c)).toEqual(BOUNDED_RUN_DEFAULTS);
    expect(c.notes).toEqual([]);
  });

  it("invalid JSON gives the defaults and a note per key naming bounded_run.<key>", () => {
    const c = parseBoundedRunConfig("{not json");
    expect(values(c)).toEqual(BOUNDED_RUN_DEFAULTS);
    expect(c.notes).toHaveLength(4);
    for (const key of Object.keys(BOUNDED_RUN_DEFAULTS)) {
      expect(c.notes.some((n) => n.startsWith(`bounded_run.${key} not read`) && n.includes("not valid JSON"))).toBe(true);
    }
  });

  it("a bounded_run that is not an object gives the defaults and a note per key", () => {
    const c = parseBoundedRunConfig('{"bounded_run":"fast"}');
    expect(values(c)).toEqual(BOUNDED_RUN_DEFAULTS);
    expect(c.notes).toHaveLength(4);
    expect(c.notes[0]).toContain("bounded_run is not an object");
  });

  it("a missing key falls back silently while the set keys are kept", () => {
    const c = parseBoundedRunConfig('{"bounded_run":{"time_default_seconds":300,"time_ceiling_seconds":900}}');
    expect(values(c)).toEqual({ ...BOUNDED_RUN_DEFAULTS, time_default_seconds: 300, time_ceiling_seconds: 900 });
    expect(c.notes).toEqual([]);
  });

  for (const [label, raw] of [
    ["a zero", "0"],
    ["a negative", "-5"],
    ["a string", '"60"'],
    ["a decimal", "1.5"],
    ["null", "null"],
  ] as const) {
    it(`${label} falls back to the default with a note naming the key`, () => {
      const c = parseBoundedRunConfig(`{"bounded_run":{"time_ceiling_seconds":${raw}}}`);
      expect(c.time_ceiling_seconds).toBe(3600);
      expect(c.notes).toEqual(["bounded_run.time_ceiling_seconds is not a positive whole number, default 3600"]);
    });
  }

  it("a percent of 101 falls back to the default with a note", () => {
    const c = parseBoundedRunConfig('{"bounded_run":{"memory_ceiling_percent":101}}');
    expect(c.memory_ceiling_percent).toBe(50);
    expect(c.notes).toEqual(["bounded_run.memory_ceiling_percent is above 100, default 50"]);
  });

  it("a time default above its ceiling is lowered to the ceiling, never the ceiling raised (the safe direction)", () => {
    const c = parseBoundedRunConfig('{"bounded_run":{"time_default_seconds":900,"time_ceiling_seconds":300}}');
    expect(c.time_ceiling_seconds).toBe(300);
    expect(c.time_default_seconds).toBe(300);
    expect(c.notes).toEqual([
      "bounded_run.time_default_seconds (900) is above bounded_run.time_ceiling_seconds (300), default lowered to 300",
    ]);
  });

  it("a ceiling set below the built-in default keeps the ceiling and lowers the default", () => {
    const c = parseBoundedRunConfig('{"bounded_run":{"time_ceiling_seconds":5}}');
    expect(c.time_ceiling_seconds).toBe(5);
    expect(c.time_default_seconds).toBe(5);
    expect(c.notes).toHaveLength(1);
  });

  it("a memory default above its ceiling is lowered to the ceiling", () => {
    const c = parseBoundedRunConfig('{"bounded_run":{"memory_default_percent":40,"memory_ceiling_percent":30}}');
    expect(c.memory_ceiling_percent).toBe(30);
    expect(c.memory_default_percent).toBe(30);
    expect(c.notes).toEqual([
      "bounded_run.memory_default_percent (40) is above bounded_run.memory_ceiling_percent (30), default lowered to 30",
    ]);
  });

  it("never throws on any JSON value at the top", () => {
    for (const text of ["null", "[]", "42", '"x"', "true", '{"bounded_run":[]}', '{"bounded_run":null}']) {
      expect(() => parseBoundedRunConfig(text)).not.toThrow();
      expect(parseBoundedRunConfig(text).time_default_seconds).toBe(600);
    }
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
