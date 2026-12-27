// config-governance-consistency.test.ts — Phase-25 cross-surface consistency oracle for the two
// governance config dials: `context.human_admission` (GOV-01) and `context.audit_retention` (GOV-02).
//
// Both keys live on the same 3-surface atomic dial every grugops config field follows, and MUST stay
// consistent:
//   1. agent-factory/config/factory.config.json        — the live kit config
//   2. agent-factory/seed/.grugops/factory.config.json — the seed the installer copies into a repo
//   3. agent-factory/config/factory.config.md          — the human-readable twin (documents every key)
//
// This is the GOV-02 SC2 lockstep check (modeled on config-queue-consistency.test.ts):
//   - both governance keys are present under the `context` object on both JSON surfaces and the whole
//     `context` object is DEEP-EQUAL across them (the seed must match the kit; the foundation guard
//     separately asserts the two JSONs stay byte-identical);
//   - the keys carry the locked lean defaults human_admission="off" / audit_retention="git";
//   - the pre-existing `context.compaction` is still present (the two keys are ADDED, not a replacement);
//   - the twin documents each new key by name;
//   - the twin crisply states the D-09 distinction — audit_retention (governance-record durability) is
//     distinct from compaction (note-body verbosity) and never duplicates compaction:retain-raw;
//   - the twin documents the lean default-on-absent for each new key (D-11).
//
// Drives the COMMITTED config files on disk (no .ts build). Vitest globals:false → import explicitly.

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = join(import.meta.dirname, "..");
const KIT_JSON = join(ROOT, "agent-factory/config/factory.config.json");
const SEED_JSON = join(ROOT, "agent-factory/seed/.grugops/factory.config.json");
const TWIN_MD = join(ROOT, "agent-factory/config/factory.config.md");

function loadJson(p: string): Record<string, unknown> {
  return JSON.parse(readFileSync(p, "utf8"));
}

// The roster, the dispositions, the defaults and the legacy grade table are IMPORTED from the one
// module that declares them. Every expectation below is derived from that import; nothing in this
// file writes a checkpoint id, a disposition or a grade mapping down a second time.
const cp: typeof import("./checkpoints.js") = await import(
  pathToFileURL(join(ROOT, "scripts", "checkpoints.js")).href
);
const am: typeof import("./audit-model.js") = await import(
  pathToFileURL(join(ROOT, "scripts", "audit-model.js")).href
);

describe("governance config dials — 3-surface consistency (GOV-01/GOV-02)", () => {
  const kit = loadJson(KIT_JSON);
  const seed = loadJson(SEED_JSON);
  const kitContext = kit.context as Record<string, unknown>;

  it("the `context` object is deep-equal across the kit config and the seed (lockstep, GOV-02 SC2)", () => {
    expect(kit.context).toEqual(seed.context);
  });

  it("both governance keys carry the lean defaults human_admission='off' / audit_retention='git'", () => {
    expect(kitContext.human_admission).toBe("off");
    expect(kitContext.audit_retention).toBe("git");
  });

  it("the pre-existing `context.compaction` is still present — the keys are ADDED, not a replacement", () => {
    expect(kitContext.compaction).toBe("aggressive");
  });
});

describe("governance config dials — the twin documents every key (GOV-01/GOV-02)", () => {
  const twin = readFileSync(TWIN_MD, "utf8");

  it("the twin documents each new governance key by name", () => {
    expect(twin).toMatch(/`human_admission`/);
    expect(twin).toMatch(/`audit_retention`/);
  });

  it("the twin states the D-09 distinction — audit_retention is distinct from compaction, never retain-raw", () => {
    expect(twin).toMatch(/distinct|independent|not.*compaction|never.*retain-raw/i);
  });

  it("the twin documents the lean default-on-absent for each new governance key (D-11)", () => {
    // A missing human_admission reads as off; a missing audit_retention reads as git.
    expect(twin).toMatch(/human_admission.*\boff\b/i);
    expect(twin).toMatch(/audit_retention.*\bgit\b/i);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// The `checkpoints` matrix — the same 3-surface dial contract, plus a derivation check (Phase 30).
//
// The two JSON twins must agree, and the human-readable twin must document the roster the module
// actually declares. Both halves are DERIVED: the expected id set, the expected floor subset, the
// expected defaults and the expected legacy translation are read from scripts/checkpoints.ts and
// scripts/audit-model.ts, so a member added to the roster without a row in the reference document
// is red here rather than at review time.
// ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * The `checkpoints` sub-fields ROSTER table, parsed out of the twin: id → { tier, default }.
 *
 * THE SLICE IS BOUNDED AT BOTH ENDS, DELIBERATELY. The first draft of this reader ran the row
 * pattern over the whole document and picked up three extra "ids" — `diff`, `branch` and `pr` —
 * because the legacy grade table further down has the same column shape. A section reader that
 * starts at a heading and runs to end-of-file adopts whatever unrelated block comes later; that is
 * the Phase 29 lesson, and the answer is an explicit CLOSING bound plus a non-vacuity check on the
 * slice, not a cleverer row pattern.
 */
const ROSTER_TABLE_OPEN = "### `checkpoints` sub-fields";
const ROSTER_TABLE_CLOSE = "#### Translating a retired `autonomy` value";

function rosterTableSlice(twin: string): string {
  const from = twin.indexOf(ROSTER_TABLE_OPEN);
  const to = twin.indexOf(ROSTER_TABLE_CLOSE);
  if (from < 0 || to < 0 || to <= from) {
    throw new Error(
      `the checkpoints roster section is not bounded by ${ROSTER_TABLE_OPEN} … ${ROSTER_TABLE_CLOSE} ` +
        `(open at ${from}, close at ${to}) — refusing to parse an unbounded slice`,
    );
  }
  return twin.slice(from, to);
}

function twinRosterRows(twin: string): Map<string, { tier: string; def: string }> {
  const rows = new Map<string, { tier: string; def: string }>();
  const re = /^\|\s*`([a-z_]+)`\s*\|\s*([^|]*?)\s*\|\s*`(block|notify|off)`\s*\|/gm;
  for (const m of rosterTableSlice(twin).matchAll(re)) {
    rows.set(m[1], { tier: m[2].trim(), def: m[3] });
  }
  return rows;
}

describe("the `checkpoints` matrix — 3-surface consistency (Phase 30, D-05/D-08)", () => {
  const kit = loadJson(KIT_JSON);
  const seed = loadJson(SEED_JSON);
  const shipped = kit.checkpoints as Record<string, string>;

  it("the `checkpoints` object is deep-equal across the kit config and the seed (lockstep)", () => {
    expect(kit.checkpoints).toEqual(seed.checkpoints);
  });

  it("neither JSON twin carries the retired `autonomy` scalar", () => {
    for (const [label, o] of [["kit", kit], ["seed", seed]] as const) {
      expect(Object.prototype.hasOwnProperty.call(o, "autonomy"), `${label} config`).toBe(false);
    }
  });

  it("every shipped cell names a roster member and carries a canonical disposition", () => {
    const roster = new Set<string>(cp.CHECKPOINTS);
    for (const [id, value] of Object.entries(shipped)) {
      expect(roster.has(id), `shipped cell "${id}" is not a roster member`).toBe(true);
      expect(cp.DISPOSITIONS as readonly string[]).toContain(value);
    }
  });

  it("no shipped cell lowers a SAFETY_FLOORS member below `block`", () => {
    // The floor ids are imported, never listed. A shipped configuration that lowered one of them
    // would ship the lowered posture to every repository the installer seeds.
    for (const f of am.SAFETY_FLOORS) {
      if (!(f.id in shipped)) continue;
      expect(shipped[f.id], `shipped ${f.id} is lowered in the kit's own default config`).toBe("block");
    }
  });
});

describe("the `checkpoints` matrix — the twin documents the roster the module declares", () => {
  const twin = readFileSync(TWIN_MD, "utf8");
  const rows = twinRosterRows(twin);

  it("the parsed slice is a bounded, non-empty part of the document — not the whole file", () => {
    const slice = rosterTableSlice(twin);
    expect(slice.length).toBeGreaterThan(0);
    expect(slice.length).toBeLessThan(twin.length);
    // The legacy grade table has the same column shape and MUST be outside the slice; if it were
    // inside, `diff`/`branch`/`pr` would read as roster members.
    expect(slice).not.toContain(ROSTER_TABLE_CLOSE);
  });

  it("every tier cell is one of the two legal markers — a mis-parse cannot read as a pass", () => {
    for (const [id, v] of rows) {
      expect(["floor", "—"], `tier cell for ${id}`).toContain(v.tier);
    }
  });

  it("the twin's roster table names EVERY roster member and no id outside the roster", () => {
    // Two-sided set equality. An id the module gained without a row here, and a row naming an id
    // the module dropped, are separately red — the direction is in the diff.
    expect([...rows.keys()].sort()).toEqual([...cp.CHECKPOINTS].sort());
    expect(rows.size).toBe(cp.CHECKPOINTS.length);
  });

  it("every documented default is the default the module declares", () => {
    for (const id of cp.CHECKPOINTS) {
      expect(rows.get(id)?.def, `documented default for ${id}`).toBe(cp.CHECKPOINT_DEFAULTS[id]);
    }
  });

  it("the rows marked `floor` are EXACTLY the SAFETY_FLOORS ids", () => {
    // The floor column is compared to the canonical claim-floor list itself. (Until 33.1 it was
    // compared to a floor subset the checkpoints module derived for the two-key rule; that subset
    // was retired with the rule, D-26.)
    const documented = [...rows.entries()].filter(([, v]) => v.tier === "floor").map(([k]) => k).sort();
    expect(documented).toEqual(am.SAFETY_FLOORS.map((f) => f.id).sort());
    // Non-vacuity: an empty floor column would satisfy an equality against an empty derivation.
    expect(documented.length).toBeGreaterThan(0);
  });

  it("the legacy grade table reproduces LEGACY_AUTONOMY_GRADES cell for cell", () => {
    let checked = 0;
    for (const [grade, cells] of Object.entries(cp.LEGACY_AUTONOMY_GRADES)) {
      const row = twin.match(new RegExp(`^\\|\\s*\`${grade}\`\\s*\\|(.+)$`, "m"));
      expect(row, `the legacy table has no row for "${grade}"`).toBeTruthy();
      for (const disposition of Object.values(cells as Record<string, string>)) {
        expect(row?.[1]).toContain(`\`${disposition}\``);
      }
      // The row's cells, read left to right, must be the mapping's values in declaration order.
      const got = [...(row?.[1] ?? "").matchAll(/`(block|notify|off)`/g)].map((m) => m[1]);
      expect(got, `legacy row "${grade}"`).toEqual(Object.values(cells as Record<string, string>));
      checked += 1;
    }
    // The denominator comes from the imported table, not from counting the rows just parsed.
    expect(checked).toBe(Object.keys(cp.LEGACY_AUTONOMY_GRADES).length);
    expect(checked).toBeGreaterThan(0);
  });

  it("the twin states that no hook reads a checkpoint cell (33.1 D-26)", () => {
    // The two-key rule and its session variables were retired with the Bash command guard. The twin
    // must say so rather than keep describing a mechanism nothing runs.
    expect(twin).toContain("no hook reads");
    expect(twin).toContain("33.1 D-26");
    expect(twin).not.toMatch(/two keys, not one/i);
  });

  it("the twin records that a non-blocking disposition is advisory where no hook enforces it", () => {
    expect(twin).toMatch(/advisory/i);
    expect(twin).toMatch(/no equivalent pre-tool hook/i);
  });

  it("the twin documents absence as the lean default, never as an error (AUTO-07)", () => {
    expect(twin).toMatch(/Absence is the lean default, and it is never an error/i);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// (Plan 47.1-01, DLV-01, 47.1 D-10, D-11, D-28) THE `delivery` OBJECT — the twin documents the grammar the module
// declares. install/delivery.ts is the one authority on the eight keys, their closed values and their defaults; the
// `### delivery sub-fields` table in the twin is compared to it in both directions, so a key, a value or a default
// added on one side alone is red here. The slice is bounded by an explicit closing heading and checked non-vacuous,
// the Phase 29 lesson the roster comparison above also follows.
// ─────────────────────────────────────────────────────────────────────────────────────────────

const dl: typeof import("../install/delivery.js") = await import(
  pathToFileURL(join(ROOT, "install", "delivery.js")).href
);

const DELIVERY_TABLE_OPEN = "### delivery sub-fields";
const DELIVERY_TABLE_CLOSE = "## Config-dial contract";

function deliverySlice(twin: string): string {
  const from = twin.indexOf(DELIVERY_TABLE_OPEN);
  const to = twin.indexOf(DELIVERY_TABLE_CLOSE);
  if (from < 0 || to < 0 || to <= from) {
    throw new Error(
      `the delivery section is not bounded by ${DELIVERY_TABLE_OPEN} … ${DELIVERY_TABLE_CLOSE} ` +
        `(open at ${from}, close at ${to}) — refusing to parse an unbounded slice`,
    );
  }
  return twin.slice(from, to);
}

/** The rows of the delivery table: key → the allowed-values cell and the default cell, as written. */
function deliveryRows(twin: string): Map<string, { allowed: string; def: string }> {
  const rows = new Map<string, { allowed: string; def: string }>();
  const re = /^\|\s*`([a-z_]+)`\s*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|/gm;
  for (const m of deliverySlice(twin).matchAll(re)) rows.set(m[1], { allowed: m[2], def: m[3] });
  return rows;
}

/** The backticked tokens of one cell, in order. */
function ticked(cell: string): string[] {
  return [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
}

describe("the delivery object — the twin documents the grammar the module declares (47.1-01)", () => {
  const twin = readFileSync(TWIN_MD, "utf8");
  const rows = deliveryRows(twin);

  it("the parsed slice is a bounded, non-empty part of the document — not the whole file", () => {
    const slice = deliverySlice(twin);
    expect(slice.length).toBeGreaterThan(0);
    expect(slice.length).toBeLessThan(twin.length);
    expect(slice).not.toContain(DELIVERY_TABLE_CLOSE);
    // The roster table above has the same row shape and must be outside the slice.
    expect(slice).not.toContain("`protected_branch_merge`");
    expect(rows.size).toBeGreaterThan(0);
  });

  it("the table names exactly DELIVERY_KEYS, no more and no fewer", () => {
    expect([...rows.keys()].sort()).toEqual([...dl.DELIVERY_KEYS].sort());
    expect(rows.size).toBe(dl.DELIVERY_KEYS.length);
  });

  // (2026-12-27, plan 51-01) `model` and `pr_base` have no default: the module says null and the table says none, with
  // no code mark, because `none` is not a value either key takes. Every other key is still compared with its default.
  it("every documented default is DELIVERY_DEFAULTS for that key, and model and pr_base have none", () => {
    for (const key of dl.DELIVERY_KEYS) {
      if (key === "model" || key === "pr_base") {
        expect(rows.get(key)?.def, `documented default for ${key}`).toBe("none");
        expect(dl.DELIVERY_DEFAULTS[key], `module default for ${key}`).toBeNull();
        continue;
      }
      expect(ticked(rows.get(key)?.def ?? ""), `documented default for ${key}`).toEqual([
        String(dl.DELIVERY_DEFAULTS[key]),
      ]);
    }
  });

  // (2026-12-27, plan 51-01) `model` has the closed set DELIVERY_MODELS; `pr_base` is open like `target`.
  it("every allowed-values cell names exactly the module's closed set", () => {
    const sets: Record<string, readonly string[]> = {
      model: dl.DELIVERY_MODELS,
      flow: dl.DELIVERY_FLOWS,
      merger: dl.DELIVERY_MERGERS,
      review: dl.DELIVERY_REVIEWS,
      merge_style: dl.DELIVERY_MERGE_STYLES,
      push_main: ["true", "false"],
    };
    // Every key but the two branch names has a closed set; the denominator is the module's key list, not the rows parsed.
    const open = ["target", "pr_base"];
    expect(Object.keys(sets).sort()).toEqual(dl.DELIVERY_KEYS.filter((k) => !open.includes(k)).sort());
    for (const [key, set] of Object.entries(sets)) {
      expect(ticked(rows.get(key)?.allowed ?? ""), `allowed values for ${key}`).toEqual([...set]);
    }
    for (const key of open) {
      const cell = rows.get(key)?.allowed ?? "";
      expect(cell, `allowed values for ${key}`).toContain("a branch name");
      expect(ticked(cell), `allowed values for ${key}`).toEqual([]);
    }
  });

  it("the section names the cross-key rule, the one module, and no mode limit (D-10, D-16)", () => {
    const slice = deliverySlice(twin);
    expect(slice).toContain("`install/delivery.ts`");
    expect(slice).toMatch(/`flow: local-main` needs `merger: agent`/);
    expect(slice).toMatch(/No mode or compliance setting limits/);
  });

  it("the section discloses the prose-tier residual, as the checkpoint tiers do (D-28)", () => {
    const slice = deliverySlice(twin);
    expect(slice).toMatch(/agent that can write the configuration can change the delivery setting/i);
    expect(slice).toContain("`human:<name>`");
    expect(slice).toMatch(/not on a mechanism/);
  });

  it("neither JSON twin carries a delivery key: delivery is seeded as absent (DLV-01)", () => {
    for (const [label, p] of [["kit", KIT_JSON], ["seed", SEED_JSON]] as const) {
      expect(Object.prototype.hasOwnProperty.call(loadJson(p), "delivery"), `${label} config`).toBe(false);
    }
  });

  it("the zero-config defaults name the absent delivery reading (D-11)", () => {
    const from = twin.indexOf("## Zero-config defaults");
    expect(from).toBeGreaterThan(0);
    expect(twin.slice(from)).toMatch(/A missing `delivery` object means/);
  });
});

const COMMIT_CONVENTION_MD = join(ROOT, "agent-factory/_commit-convention.md");

describe("the merge floor cell narrows only the speed bump (47.1-15; R-02, R-07)", () => {
  const twin = readFileSync(TWIN_MD, "utf8");
  const rosterLine = (id: string): string => {
    const line = rosterTableSlice(twin)
      .split("\n")
      .find((l) => l.startsWith(`| \`${id}\` |`));
    if (line === undefined) throw new Error(`no roster row for ${id}`);
    return line;
  };

  it("the roster row names both agent landings into delivery.target and the lowering limit (R-07, R-02)", () => {
    const row = rosterLine("protected_branch_merge");
    expect(row).toContain("`delivery.flow: local-main`");
    expect(row).toContain("`delivery.merger: agent`");
    expect(row).toContain("`delivery.flow: pr`");
    expect(row).toContain("drops only the speed bump and the record");
    expect(row).toContain("never permits a merge or a push that `delivery` does not allow");
  });

  it("the gate_enforcement row says advisory mode never lands a change whose gate did not pass (R-13, D-17)", () => {
    const row = twin.split("\n").find((l) => l.startsWith("| `gate_enforcement` |"));
    expect(row).toBeDefined();
    expect(row).toContain("Advisory mode never lands a change whose gate did not pass");
  });

  it("the roster row keeps its floor tier and block default", () => {
    expect(twinRosterRows(twin).get("protected_branch_merge")).toEqual({ tier: "floor", def: "block" });
  });

  it("_commit-convention.md §(c) states the lowering limit after the D-15 rule and before the deploy sentence (R-02)", () => {
    const conv = readFileSync(COMMIT_CONVENTION_MD, "utf8").replace(/\n/g, " ");
    const lowering =
      "Lowering `checkpoints.protected_branch_merge` drops only the speed bump and the record.";
    const never = "It never permits a merge or a push that `delivery` does not allow.";
    expect(conv).toContain(`${lowering} ${never}`);
    const d15 = conv.indexOf("**Agents merge only where the delivery setting a named human chose allows them to");
    const at = conv.indexOf(lowering);
    const deploy = conv.indexOf("A named human (or a human-confirmed pipeline) deploys to production.");
    expect(d15).toBeGreaterThan(0);
    expect(at).toBeGreaterThan(d15);
    expect(deploy).toBeGreaterThan(at);
  });
});
