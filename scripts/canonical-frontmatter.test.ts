// canonical-frontmatter.test.ts — the two-sided cardinality pins and the refusal-vocabulary
// completeness pins for `scripts/canonical-frontmatter.ts` (plan 27-62, D-64 Part A).
//
// A GREEN RUN OF THIS FILE IS A FLOOR AND IS NOT CLOSURE EVIDENCE. Eleven consecutive review rounds
// of this phase ended with a live bypass while the suite was green, and two of them shipped a
// regression inside the fix for the previous one. What this file can prove is narrow and stated
// plainly: the live kit is ADMITTED, the admitted grammar has not drifted away from the corpus it
// governs, and every enumerated refusal code is reachable by a construct-specific document. It
// cannot prove that no unenumerated construct exists.
//
// EVERY CASE IMPORTS THE COMMITTED `.js`, never the `.ts`. That is this repository's resolution
// behaviour and it is deliberate: the artifact a gate will execute is the artifact under test. A
// change to the `.ts` that has not been rebuilt changes nothing any case here can see.
//
// EVERY CASE READS ITS CORPUS THROUGH `spawnGrantScan` FROM `scripts/kit-model.js`, the ONE
// authority for what is scanned. There is deliberately no directory listing in this file: a second
// derivation of the scan rule is precisely the drift this phase exists to refuse, and it would also
// let the admission side and the guard side disagree about what was checked.

import { describe, it, expect, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, posix } from "node:path";

import {
  listAgentAdapterNames,
  listAgentAdapters,
  listRoleDirEntries,
  listRoles,
  ROLE_COUNT,
  spawnGrantScan,
  SPAWN_GRANT_SCAN_PARTS,
  SPAWN_GRANT_SCAN_COUNT,
} from "./kit-model.js";

import {
  admit,
  admitRole,
  roleSkillsOf,
  ROLE_SCHEMA,
  admittedGrantedNames,
  admittedGrantValues,
  admittedHasSpawnGrant,
  admittedValuesFor,
  CANONICAL_SCHEMA,
  DOUBLE_QUOTED_KEYS,
  GRANT_KEYS,
  LINE_PRODUCTIONS,
  PLAIN_SCALAR_ALPHABET,
  REFUSAL_CODES,
  type AdmittedDocument,
  type RefusalCode,
} from "./canonical-frontmatter.js";

const ROOT = join(import.meta.dirname, "..");

// The measured baseline, from the premise measurement recorded in 27-62-PLAN.md and re-measured at
// execution time. These are per-PART pins, not a single total: three integer comparisons all pass
// while a decoy displaces a real member inside one part, and a swap BETWEEN parts nets out to the
// right total. `SPAWN_GRANT_SCAN_PARTS` supplies the prefixes so the partition is taken with the
// same literals the composition was built from.
//
// (Plan 39-05, TIER-06) The agent part is asked of the adapter-identity derivation, so a new role moves
// it with no hand edit; the other three parts stay measured pins.
const EXPECTED_PART_COUNTS: Readonly<Record<string, number>> = {
  agent: listAgentAdapterNames(ROOT).length,
  skill: 7,
  "plugin-skill": 7,
  packaging: 2,
};

const SCAN = spawnGrantScan(ROOT);

type Admitted = { rel: string; doc: AdmittedDocument };

// Admit the whole live scan once, so every derivation below reads the SAME admitted image rather
// than re-admitting (and possibly re-deriving) its own.
function admitLiveScan(): { admitted: Admitted[]; refusals: string[] } {
  const admitted: Admitted[] = [];
  const refusals: string[] = [];
  for (const rel of SCAN) {
    const text = readFileSync(join(ROOT, rel), "utf8");
    const a = admit(text);
    if (a.ok) admitted.push({ rel, doc: a.value });
    else refusals.push(`${rel}: [${a.code}] ${a.reason}`);
  }
  return { admitted, refusals };
}

// ── THE CONFIGURED HALF OF THE MEASURING CORPUS (plan 34-05, decision D-15) ─────────────────────
//
// `effort` joined `CANONICAL_SCHEMA` by recorded decision D-15. Under D-06 an `inherit` effort writes
// no `effort:` line, so on a zero-configuration tree NO live file carries the key, and a corpus of
// live files alone would report the schema as drifted. The schema stays MEASURED rather than guessed
// by widening the corpus, not by exempting the key: the corpus is the live scan PLUS every adapter a
// real run of the committed generator emits, in a scratch mirror, under a configured effort.
//
// The mirror carries the generator's own IMPORT CLOSURE, read out of the committed sources (the
// derivation scripts/generate-role-adapters.test.ts uses), never a hand list of modules; the live
// role and packaging trees; and the configuration below. Built once, lazily, and removed afterwards.
const CONFIGURED_EFFORT_CONFIG = {
  models: { effort: { preset: "tiered", roles: { orchestrator: "max" } } },
};

const scratchDirs: string[] = [];
afterAll(() => {
  for (const d of scratchDirs) rmSync(d, { recursive: true, force: true });
});

/** The committed generator plus every in-repo `.js` it imports, transitively, as repository-relative paths. Throws on a vacuous walk. */
function generatorImportClosure(): string[] {
  // Repository-relative members: since plan 47-07 the closure reaches `../install/host-tools.js`
  // through scripts/host-subagents.js, so each relative import is resolved against its own file.
  const seen = new Set<string>(["scripts/generate-role-adapters.js"]);
  const walk = (entry: string): void => {
    const src = readFileSync(join(ROOT, ...entry.split("/")), "utf8");
    for (const hit of src.matchAll(/from\s+"(\.\.?\/[A-Za-z0-9._/-]+\.js)"/g)) {
      const rel = posix.normalize(posix.join(posix.dirname(entry), hit[1]));
      if (seen.has(rel)) continue;
      seen.add(rel);
      walk(rel);
    }
  };
  walk("scripts/generate-role-adapters.js");
  if (seen.size < 3) {
    throw new Error(
      `the generator's import closure came back as [${[...seen].join(", ")}] — the derivation is reading the wrong file`,
    );
  }
  return [...seen].sort();
}

type ConfiguredCorpus = { root: string; files: { rel: string; text: string }[] };
let configuredCorpus: ConfiguredCorpus | undefined;

/** The adapters one configured generator run emits. Built once; throws if the generator refuses. */
function configuredGeneratorCorpus(): ConfiguredCorpus {
  if (configuredCorpus !== undefined) return configuredCorpus;
  const m = mkdtempSync(join(tmpdir(), "grugops-canon-effort-"));
  scratchDirs.push(m);
  mkdirSync(join(m, "scripts"), { recursive: true });
  for (const mod of generatorImportClosure()) {
    cpSync(join(ROOT, ...mod.split("/")), join(m, ...mod.split("/")));
  }
  cpSync(join(ROOT, "agent-factory/roles"), join(m, "agent-factory/roles"), { recursive: true });
  cpSync(join(ROOT, "agent-factory/packaging"), join(m, "agent-factory/packaging"), {
    recursive: true,
  });
  mkdirSync(join(m, ".grugops"), { recursive: true });
  writeFileSync(
    join(m, ".grugops/factory.config.json"),
    JSON.stringify(CONFIGURED_EFFORT_CONFIG),
    "utf8",
  );
  const r = spawnSync("node", [join(m, "scripts", "generate-role-adapters.js")], {
    encoding: "utf8",
  });
  if (r.status !== 0) {
    throw new Error(
      `the configured generator run refused (exit ${String(r.status)}):\n${r.stdout ?? ""}${r.stderr ?? ""}`,
    );
  }
  const files = listAgentAdapters(m).map((rel) => ({
    rel: `.claude/agents/${rel}`,
    text: readFileSync(join(m, ".claude/agents", rel), "utf8"),
  }));
  configuredCorpus = { root: m, files };
  return configuredCorpus;
}

describe("canonical-frontmatter: two-sided cardinality over the live spawn-grant scan", () => {
  // THE NON-EMPTY FLOOR IS ITS OWN NAMED CASE, AND IT COMES FIRST.
  //
  // A scan that derived nothing makes "all files admitted" true and meaningless. Every other case in
  // this describe block loops over `SCAN`, and a loop over an empty array passes. Making the floor a
  // separate named case is what turns a vacuous run into a visible anomaly instead of a green line.
  it("floor: the derived spawn-grant scan is non-empty before any admission loop runs", () => {
    expect(SCAN.length).toBeGreaterThan(0);
    // eslint-disable-next-line no-console
    console.log(
      `canonical-frontmatter: derived spawn-grant scan = ${SCAN.length} member(s)`,
    );
  });

  it("the composition is agents + 7 + 7 + 2 = SPAWN_GRANT_SCAN_COUNT, per part and equal to the derived scan length", () => {
    const breakdown: string[] = [];
    let total = 0;
    for (const part of SPAWN_GRANT_SCAN_PARTS) {
      const members = SCAN.filter((f) => f.startsWith(part.prefix));
      breakdown.push(`${part.name} ${members.length}`);
      total += members.length;
      expect(
        members.length,
        `spawn-grant scan part \`${part.name}\` (prefix \`${part.prefix}\`) derived ${members.length} member(s), expected ${EXPECTED_PART_COUNTS[part.name]}`,
      ).toBe(EXPECTED_PART_COUNTS[part.name]);
    }
    // The parts must ACCOUNT FOR the whole composition: a member under no known prefix would
    // otherwise be scanned by the guard and counted by nobody.
    expect(
      total,
      `the four parts account for ${total} of the ${SCAN.length} derived members`,
    ).toBe(SCAN.length);
    expect(SCAN.length).toBe(SPAWN_GRANT_SCAN_COUNT);
    // eslint-disable-next-line no-console
    console.log(
      `canonical-frontmatter: composition = ${breakdown.join(" + ")} = ${total} (SPAWN_GRANT_SCAN_COUNT ${SPAWN_GRANT_SCAN_COUNT})`,
    );
  });

  it("every live scanned file is ADMITTED, named per part", () => {
    const { admitted, refusals } = admitLiveScan();
    expect(
      refusals,
      `the canonical-form reader REFUSED live kit file(s):\n${refusals.join("\n")}`,
    ).toEqual([]);
    expect(admitted.length).toBe(SCAN.length);

    const breakdown = SPAWN_GRANT_SCAN_PARTS.map(
      (p) =>
        `${p.name} ${admitted.filter((a) => a.rel.startsWith(p.prefix)).length}`,
    ).join(" + ");
    // eslint-disable-next-line no-console
    console.log(
      `canonical-frontmatter: ADMITTED ${admitted.length}/${SCAN.length} live files — ${breakdown}`,
    );
  });

  // (Plan 34-05, D-15) THE CORPUS IS THE LIVE SCAN PLUS A CONFIGURED GENERATOR RUN.
  //
  // Both halves are admitted by the same `admit()`, and the union of their keys must equal the
  // exported schema in BOTH directions, with the original two messages. The configured half's
  // premise is asserted first: every emitted adapter is admitted, the emitted set has ROLE_COUNT
  // members, and it carries exactly ONE effort value per adapter — counted through the admitted
  // image, never a regular expression. A configured run that wrote no effort line would make the
  // `effort` member look unmeasured for a reason having nothing to do with the schema.
  it("the key union across the live corpus plus a configured generator run equals CANONICAL_SCHEMA, in both directions", () => {
    const { admitted } = admitLiveScan();
    expect(admitted.length).toBe(SCAN.length);

    // PREMISE of the configuration itself: the one override names a stem the role authority derives.
    const derivedStems = listRoles().map((n) => n.replace(/\.md$/, ""));
    expect(derivedStems).toContain("orchestrator");

    const configured = configuredGeneratorCorpus();
    // (Plan 39-04) One adapter per derived adapter NAME, not per role: a leveled role emits one
    // adapter per level, so ROLE_COUNT stops being the emitted count as soon as a role has levels.
    expect(
      configured.files.length,
      "the configured generator run must emit one adapter per derived adapter name",
    ).toBe(listAgentAdapterNames().length);
    const configuredAdmitted: Admitted[] = [];
    const configuredRefusals: string[] = [];
    for (const f of configured.files) {
      const a = admit(f.text);
      if (a.ok) configuredAdmitted.push({ rel: f.rel, doc: a.value });
      else configuredRefusals.push(`${f.rel}: [${a.code}] ${a.reason}`);
    }
    expect(
      configuredRefusals,
      `the canonical-form reader REFUSED adapter(s) a configured generator run emits:\n${configuredRefusals.join("\n")}`,
    ).toEqual([]);
    const effortLineCount = configuredAdmitted.filter((a) => a.doc.has("effort")).length;
    const effortValueCounts = configuredAdmitted.map(
      (a) => admittedValuesFor(a.doc, "effort").length,
    );
    expect(
      effortValueCounts.every((n) => n === 1),
      `PREMISE: every adapter of the configured run must carry exactly one effort value, measured ${JSON.stringify(effortValueCounts)}`,
    ).toBe(true);
    expect(
      effortLineCount,
      "PREMISE: the configured run's effort line count must equal its emitted adapter count",
    ).toBe(configured.files.length);

    const used = new Set<string>();
    for (const a of [...admitted, ...configuredAdmitted]) for (const k of a.doc.keys()) used.add(k);

    const notInSchema = [...used].filter((k) => !CANONICAL_SCHEMA.includes(k));
    const notInCorpus = CANONICAL_SCHEMA.filter((k) => !used.has(k));
    expect(
      notInSchema,
      `live file(s) carry key(s) the exported schema does not admit: ${notInSchema.join(", ")}`,
    ).toEqual([]);
    expect(
      notInCorpus,
      `the exported schema carries key(s) no live file uses: ${notInCorpus.join(", ")} — the schema has drifted away from the corpus it governs`,
    ).toEqual([]);
    expect(used.size).toBe(CANONICAL_SCHEMA.length);
    expect(used.has("effort"), "the measured union must include `effort` (D-15)").toBe(true);
    // eslint-disable-next-line no-console
    console.log(
      `canonical-frontmatter: key union (live ${admitted.length} + configured ${configuredAdmitted.length}) = ${[...used].sort().join(", ")} (${used.size})`,
    );
  });

  it("the line productions used across the live corpus equal LINE_PRODUCTIONS, in both directions", () => {
    const { admitted } = admitLiveScan();
    expect(admitted.length).toBe(SCAN.length);
    // The productions are derived from the ADMITTED image, never re-read from the raw region: a
    // scalar value was written `key: value`, and a sequence value was written `key:` followed by one
    // or more `  - item` lines. Re-deriving them from the bytes would be a second region grammar in
    // the file whose whole subject is that there must be one.
    const used = new Set<string>();
    for (const a of admitted) {
      for (const v of a.doc.values()) {
        if (v.kind === "scalar") used.add(LINE_PRODUCTIONS[0]);
        else {
          used.add(LINE_PRODUCTIONS[1]);
          expect(v.items.length).toBeGreaterThan(0);
          used.add(LINE_PRODUCTIONS[2]);
        }
      }
    }
    expect([...used].sort()).toEqual([...LINE_PRODUCTIONS].sort());
    // eslint-disable-next-line no-console
    console.log(
      `canonical-frontmatter: line productions in use = ${[...used].sort().map((p) => `\`${p}\``).join(", ")}`,
    );
  });

  it("the keys carrying a double-quoted value equal DOUBLE_QUOTED_KEYS exactly", () => {
    const { admitted } = admitLiveScan();
    expect(admitted.length).toBe(SCAN.length);
    const quotedKeys = new Set<string>();
    let quotedCount = 0;
    for (const a of admitted) {
      for (const [k, v] of a.doc) {
        if (v.kind === "scalar") {
          if (v.quoted) {
            quotedKeys.add(k);
            quotedCount += 1;
          }
        } else {
          for (const q of v.quotedItems) {
            if (q) {
              quotedKeys.add(k);
              quotedCount += 1;
            }
          }
        }
      }
    }
    const unexpected = [...quotedKeys].filter(
      (k) => !DOUBLE_QUOTED_KEYS.includes(k),
    );
    const unused = DOUBLE_QUOTED_KEYS.filter((k) => !quotedKeys.has(k));
    expect(
      unexpected,
      `key(s) carry a double-quoted value outside the exported permitted pair: ${unexpected.join(", ")}`,
    ).toEqual([]);
    expect(
      unused,
      `the exported permitted pair carries key(s) no live file quotes: ${unused.join(", ")}`,
    ).toEqual([]);
    // eslint-disable-next-line no-console
    console.log(
      `canonical-frontmatter: ${quotedCount} double-quoted scalar(s) on exactly ${quotedKeys.size} key(s): ${[...quotedKeys].sort().join(", ")}`,
    );
  });

  it("ZERO grant-key values across the live corpus are quoted", () => {
    const { admitted } = admitLiveScan();
    expect(admitted.length).toBe(SCAN.length);
    const offenders: string[] = [];
    let grantValueCount = 0;
    for (const a of admitted) {
      for (const k of GRANT_KEYS) {
        const v = a.doc.get(k);
        if (v === undefined) continue;
        if (v.kind === "scalar") {
          grantValueCount += 1;
          if (v.quoted) offenders.push(`${a.rel}:${k}`);
        } else {
          grantValueCount += v.items.length;
          if (v.quotedItems.some((q) => q)) offenders.push(`${a.rel}:${k}`);
        }
      }
    }
    expect(
      offenders,
      `grant-key value(s) are quoted: ${offenders.join(", ")} — the grant keys admit plain scalars only, which is what keeps the double-quoted escape alphabet outside the spawn-verdict path`,
    ).toEqual([]);
    expect(grantValueCount).toBeGreaterThan(0);
    // eslint-disable-next-line no-console
    console.log(
      `canonical-frontmatter: ${grantValueCount} grant-key value(s) across the live corpus, 0 quoted`,
    );
  });

  it("the coordinator is the one live file carrying a spawn grant, and its names enumerate", () => {
    const { admitted } = admitLiveScan();
    expect(admitted.length).toBe(SCAN.length);
    const granters = admitted.filter((a) => admittedHasSpawnGrant(a.doc));
    expect(granters.map((g) => g.rel)).toEqual([
      ".claude/agents/grugops-orchestrator.md",
    ]);
    const names = admittedGrantedNames((granters[0] as Admitted).doc);
    expect(names.length).toBeGreaterThan(0);
    expect(admittedGrantValues((granters[0] as Admitted).doc).length).toBe(1);
    // eslint-disable-next-line no-console
    console.log(
      `canonical-frontmatter: 1 grant-carrying live file, ${names.length} enumerated name(s)`,
    );
  });

  // THE NON-VACUITY FLOOR FOR THE ALL-ADMITTED RESULT.
  //
  // "All 33 admitted" is only informative if the loop that produced it was CAPABLE of refusing. This
  // case narrows a COPY of the schema by one member and re-runs the same loop over the same live
  // corpus, asserting it then REFUSES — with the code `unknown-key` and the dropped key named in the
  // reason. The copy is constructed here rather than by mutating the module, so the proof is
  // hermetic and the production constant is untouched; `admit` intersects whatever it is given with
  // `CANONICAL_SCHEMA`, so the option can only ever narrow.
  it("floor: narrowing a COPY of the schema by one member makes the same loop REFUSE live files", () => {
    const dropped = "model";
    expect(CANONICAL_SCHEMA).toContain(dropped);
    const narrowed = CANONICAL_SCHEMA.filter((k) => k !== dropped);
    // The narrowing is asserted to be real BEFORE it is used: a no-op narrowing would produce a
    // perfectly convincing green over a corpus nothing was changed about.
    expect(narrowed.length).toBe(CANONICAL_SCHEMA.length - 1);
    expect(narrowed).not.toContain(dropped);

    const refused: string[] = [];
    for (const rel of SCAN) {
      const a = admit(readFileSync(join(ROOT, rel), "utf8"), {
        schema: narrowed,
      });
      if (!a.ok) {
        expect(a.code).toBe("unknown-key");
        expect(a.reason).toContain(dropped);
        refused.push(rel);
      }
    }
    expect(
      refused.length,
      `narrowing the schema by \`${dropped}\` refused nothing — the all-admitted result above is vacuous`,
    ).toBeGreaterThan(0);
    // eslint-disable-next-line no-console
    console.log(
      `canonical-frontmatter: narrowed-schema floor — dropping \`${dropped}\` REFUSES ${refused.length}/${SCAN.length} live files by \`unknown-key\``,
    );
  });
});

// ---------------------------------------------------------------------------
// The refusal vocabulary: complete, named, construct-specific, and catch-all-free
// ---------------------------------------------------------------------------

const doc = (...lines: string[]): string => `${lines.join("\n")}\n`;

// Every invisible or control byte below is written as a SOURCE ESCAPE, never as a literal. A raw NUL
// byte checked into a test file of this phase was found once already, and a literal control
// character also makes `grep` classify the file as binary and silently report zero matches.
const TAB = String.fromCharCode(0x09);
const BOM = String.fromCharCode(0xfeff);
const NUL = String.fromCharCode(0x00);

// ONE DOCUMENT PER EXPORTED REFUSAL CODE, filed under the code it must produce.
//
// The reachability case below is a DERIVATION over `REFUSAL_CODES`, never a hand-kept list walked in
// parallel: it iterates the exported array and looks each member up here, failing BY NAME on any
// code with no document and on any document whose actual code differs from the code it is filed
// under. A code added to the module without a document fails by name — that is the set-literal drift
// failure class this repository has already paid for once, with seven granted names and zero
// resolving files.
const REFUSAL_DOCUMENTS: Readonly<Record<RefusalCode, string>> = {
  "no-opening-delimiter": doc(`${BOM}---`, "name: r", "---"),
  "no-closing-delimiter": doc("---", "name: r"),
  "empty-region": doc("---", "---"),
  "tab-in-region": doc("---", `name:${TAB}r`, "---"),
  "control-character": doc("---", `name: r${NUL}`, "---"),
  // CR-01 row A, verbatim from 27-REVIEW.md (round 11, CR-01) — the round-11 regression document.
  "block-scalar": doc(
    "---",
    "name: r",
    "tools:",
    "  -",
    "    >-2",
    "      Read,",
    "     # x, Agent(grugops-orchestrator)",
    "---",
  ),
  // CR-02's row, verbatim from 27-REVIEW.md (round 11, CR-02) — the alias reaching a grant through
  // a sequence item's compact mapping.
  "node-property": doc(
    "---",
    "name: r",
    "_x:",
    "  - k: &a Agent(grugops-orchestrator)",
    "allowed-tools:",
    "  - j: *a",
    "---",
  ),
  "flow-collection": doc("---", "tools: [Read]", "---"),
  "single-quoted": doc("---", "description: 'x'", "---"),
  "reserved-indicator": doc("---", "name: %x", "---"),
  "bad-indentation": doc("---", "name: r", "   model: inherit", "---"),
  "unrecognized-line": doc("---", "name: r", "tools:", "  -", "---"),
  "unknown-key": doc("---", "foo: bar", "---"),
  "duplicate-key": doc("---", "name: r", "name: s", "---"),
  "dangling-empty-key": doc("---", "tools:", "name: r", "---"),
  "orphan-sequence-item": doc("---", "name: r", "  - Read", "---"),
  "scalar-padding": doc("---", "name:  r", "---"),
  "plain-scalar-charset": doc("---", "name: r#x", "---"),
  "unbalanced-parentheses": doc("---", "tools: Agent(a", "---"),
  "quoted-on-plain-only-key": doc("---", 'tools: "Read"', "---"),
  "unterminated-double-quote": doc("---", 'description: "abc', "---"),
  "embedded-double-quote": doc("---", 'description: "a"b"', "---"),
  "disallowed-escape": doc("---", 'description: "a\\nb"', "---"),
};

// The four documents 27-REVIEW.md's two critical findings turn on, cited by round and finding id.
// These four are the MINIMUM here: plan 27-63 owns the full historical corpus of every bypass shape
// from rounds 1 through 11, and it must not be pre-empted or duplicated in this file.
const REVIEW_ROWS: readonly {
  label: string;
  text: string;
  code: RefusalCode;
}[] = [
  {
    label:
      "27-REVIEW round 11 CR-01 row A — `>-2` at a bare header under a dash (the regression)",
    text: REFUSAL_DOCUMENTS["block-scalar"],
    code: "block-scalar",
  },
  {
    label:
      "27-REVIEW round 11 CR-01 row B — bare `>-` under a dash, no explicit digit",
    text: doc(
      "---",
      "name: r",
      "tools:",
      "  -",
      "    >-",
      "   Read,",
      "   # x, Agent(grugops-orchestrator)",
      "---",
    ),
    code: "block-scalar",
  },
  {
    label:
      "27-REVIEW round 11 CR-02 — an alias reaching a grant through a sequence item's compact mapping",
    text: REFUSAL_DOCUMENTS["node-property"],
    code: "node-property",
  },
  {
    label:
      "27-REVIEW round 11 CR-02 control — the identical alias one spelling over, no dash",
    text: doc(
      "---",
      "name: r",
      "_x:",
      "  - k: &a Agent(grugops-orchestrator)",
      "allowed-tools:",
      "  j: *a",
      "---",
    ),
    code: "node-property",
  },
];

describe("canonical-frontmatter: the refusal vocabulary is complete, named and catch-all-free", () => {
  it("every exported refusal code is REACHABLE by a construct-specific document", () => {
    expect(REFUSAL_CODES.length).toBeGreaterThan(0);
    const missing: string[] = [];
    const misfiled: string[] = [];
    const produced = new Set<string>();
    for (const code of REFUSAL_CODES) {
      const text = REFUSAL_DOCUMENTS[code];
      if (text === undefined) {
        missing.push(code);
        continue;
      }
      const a = admit(text);
      if (a.ok) {
        misfiled.push(`${code}: the document filed under it was ADMITTED`);
        continue;
      }
      if (a.code !== code) {
        misfiled.push(
          `${code}: the document filed under it refused as \`${a.code}\``,
        );
        continue;
      }
      produced.add(a.code);
      // eslint-disable-next-line no-console
      console.log(`  [${a.code}] ${a.reason}`);
    }
    expect(
      missing,
      `exported refusal code(s) reached by no document: ${missing.join(", ")}`,
    ).toEqual([]);
    expect(
      misfiled,
      `document(s) do not produce the code they are filed under:\n${misfiled.join("\n")}`,
    ).toEqual([]);
    // ONTO AND ONE-TO-ONE. Every member is produced, and one distinct document produces each — which
    // a catch-all member could not satisfy, because a catch-all is by definition the code several
    // unrelated constructs would share.
    expect([...produced].sort()).toEqual([...REFUSAL_CODES].sort());
    expect(produced.size).toBe(REFUSAL_CODES.length);
    expect(Object.keys(REFUSAL_DOCUMENTS).length).toBe(REFUSAL_CODES.length);
    // eslint-disable-next-line no-console
    console.log(
      `canonical-frontmatter: ${produced.size}/${REFUSAL_CODES.length} refusal codes reached by a construct-specific document`,
    );
  });

  it("no refusal produced by any document in this file carries a code outside the exported set", () => {
    const texts = [
      ...Object.values(REFUSAL_DOCUMENTS),
      ...REVIEW_ROWS.map((r) => r.text),
    ];
    expect(texts.length).toBeGreaterThan(0);
    const outside: string[] = [];
    for (const text of texts) {
      const a = admit(text);
      if (a.ok) continue;
      if (!(REFUSAL_CODES as readonly string[]).includes(a.code)) {
        outside.push(`${a.code}: ${a.reason}`);
      }
    }
    expect(
      outside,
      `refusal(s) carry a code outside REFUSAL_CODES:\n${outside.join("\n")}`,
    ).toEqual([]);
  });

  for (const row of REVIEW_ROWS) {
    it(`REFUSES: ${row.label}`, () => {
      const a = admit(row.text);
      expect(a.ok, "this document was ADMITTED — it must be refused").toBe(
        false,
      );
      if (a.ok) return;
      expect(a.code).toBe(row.code);
      // The refusal TEXT is printed, not merely the code: "it failed" and "it failed for the right
      // reason" are different claims, and this phase has confused them before.
      // eslint-disable-next-line no-console
      console.log(`  [${a.code}] ${a.reason}`);
      expect(a.reason.length).toBeGreaterThan(40);
    });
  }

  // THE BOUNDED, COMMENT-STRIPPED SOURCE ASSERTION FOR THE ABSENCE OF A CATCH-ALL.
  //
  // Follows the idiom 27-59 established for the `stripComment` call sites and 27-60 for the bounded
  // source slice: read the module at run time, bound the inspected region by an explicit section
  // marker asserted present BEFORE the slice is used, strip comments so the negative reads code and
  // not prose, and assert a non-vacuity floor on the length of what was scanned. A negative
  // assertion over an unbounded or comment-bearing slice is the brittleness round-10 IN-03 named,
  // and it is not reintroduced here.
  it("source: the admission core assigns an enumerated code on every decline, with no default branch", () => {
    const src = readFileSync(
      join(ROOT, "scripts", "canonical-frontmatter.ts"),
      "utf8",
    );
    const BEGIN = "<<< ADMISSION-CORE BEGIN >>>";
    const END = "<<< ADMISSION-CORE END >>>";
    // The markers are asserted present and UNIQUE before the slice is taken, so a moved, renamed or
    // duplicated marker fails by name instead of silently narrowing what was scanned to nothing.
    expect(src.split(BEGIN).length - 1, `marker \`${BEGIN}\``).toBe(1);
    expect(src.split(END).length - 1, `marker \`${END}\``).toBe(1);
    const region = src.slice(
      src.indexOf(BEGIN) + BEGIN.length,
      src.indexOf(END),
    );

    // Strip block comments then line comments, so every assertion below reads CODE.
    const code = region
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .split("\n")
      .map((l) => l.replace(/\/\/.*$/, ""))
      .join("\n");

    // NON-VACUITY FLOOR, stated rather than assumed: the slice must still contain the entry point
    // and a substantial amount of code, or a negative over it proves nothing.
    expect(code).toContain("export function admit(");
    expect(code).toContain("function admitKeyName(");
    const scanned = code.replace(/\s+/g, "").length;
    expect(
      scanned,
      "the comment-stripped admission core slice is too small to be the admission core",
    ).toBeGreaterThan(3000);

    // Every decline routes through `refuse`, so the literal `ok: false` appears exactly once in the
    // whole core — inside `refuse` itself. A second occurrence is a path that constructs a refusal
    // without going through the one place a code is required.
    expect(
      code.split("ok: false").length - 1,
      "the literal `ok: false` must appear exactly once in the admission core — inside `refuse`",
    ).toBe(1);

    // No default branch anywhere in the core: a `default:` is where an unenumerated construct would
    // acquire a code nobody chose for it.
    expect(code).not.toContain("default:");

    // A CODE IS ASSIGNED IN THE CORE IN EXACTLY TWO WAYS, AND BOTH ARE DERIVED FROM THE SOURCE.
    //
    // The first draft of this case looked only at `refuse("...")` literals and FAILED, naming the
    // five codes the node-start sigil table assigns — the pass-2 call site passes a variable, so
    // those five appear at no literal call site. That failure is the reason the table now lives
    // inside the marked region: a refusal decided by DATA is still a refusal decided by the core,
    // and a completeness claim that silently omits a whole assignment mechanism is the shape this
    // phase keeps paying for.
    const called = [...code.matchAll(/refuse\(\s*"([a-z-]+)"/g)].map(
      (m) => m[1] as string,
    );
    expect(called.length).toBeGreaterThan(0);

    // The sigil table, bounded by its own declaration and asserted present before it is sliced.
    const TABLE = "const REFUSED_NODE_SIGILS";
    expect(code.split(TABLE).length - 1, `declaration \`${TABLE}\``).toBe(1);
    const tableStart = code.indexOf(TABLE);
    const tableEnd = code.indexOf("]);", tableStart);
    expect(tableEnd, "the sigil table declaration is never closed").toBeGreaterThan(
      tableStart,
    );
    const tabled = [
      ...code
        .slice(tableStart, tableEnd)
        .matchAll(/,\s*"([a-z-]+)"\s*\]/g),
    ].map((m) => m[1] as string);
    expect(
      tabled.length,
      "the node-start sigil table yielded no code assignments",
    ).toBeGreaterThan(0);

    const assigned = [...called, ...tabled];
    const unknown = [...new Set(assigned)].filter(
      (c) => !(REFUSAL_CODES as readonly string[]).includes(c),
    );
    expect(
      unknown,
      `the admission core assigns code(s) outside REFUSAL_CODES: ${unknown.join(", ")}`,
    ).toEqual([]);
    // And every exported member is actually assigned somewhere in the core — an exported code no
    // assignment site produces is dead vocabulary.
    const unassigned = REFUSAL_CODES.filter((c) => !assigned.includes(c));
    expect(
      unassigned,
      `exported refusal code(s) assigned by no site in the admission core: ${unassigned.join(", ")}`,
    ).toEqual([]);
    // eslint-disable-next-line no-console
    console.log(
      `canonical-frontmatter: admission core scanned = ${scanned} non-space chars, ${called.length} refuse() literal site(s) + ${tabled.length} sigil-table site(s) = ${assigned.length} assignments over ${new Set(assigned).size} distinct codes, 1 \`ok: false\`, 0 default branches`,
    );
  });
});

// ---------------------------------------------------------------------------
// 33-28 K1/K2 — the alphabet admits `_` (decision D-33-R3-02), and every byte it exists to refuse
// is still refused, by GENERATED proof
// ---------------------------------------------------------------------------
//
// THE ONE WIDENING OF P27'S CLOSED FORM, AND WHY. The platform exposes a plugin's bundled MCP server
// under the scoped name `mcp__plugin_PLUGIN_SERVER__TOOL` (the round-1 init frame A:11 lists
// `mcp__plugin_grugops_grugops__propose_note`), and an adapter `tools:` line carrying that name is
// the only way the coordinator holds the sanctioned admission route on the `--agent` path
// (33-DIAGNOSIS § 1.3 (i)). `_` is not a YAML-significant byte, so admitting it widens the alphabet
// a spawn verdict is computed over by exactly one member that no YAML construct is spelled with.
// The docblock on `PLAIN_SCALAR_ALPHABET` says widening is a deliberate, loud act; K1 is the loud
// part and K2 is the proof that nothing else moved.
//
// ON THE BASE (before the widening) K1 refused with `plain-scalar-charset`:
//   "line 3: the plain value of `tools` carries `_` (U+005F), which is outside the enumerated
//    plain-scalar alphabet; the alphabet states what this module can vouch for, and every byte
//    outside it is refused rather than interpreted"
// — that sentence is the RED this case was written against.

// The YAML-significant bytes the `PLAIN_SCALAR_ALPHABET` docblock enumerates as DELIBERATELY ABSENT,
// in the docblock's own order. K2 is generated from this list — one case per member, never typed
// per byte — and its count is asserted against the list's length so a member silently dropped from
// the loop is a visible red rather than a quiet gap.
const YAML_SIGNIFICANT_BYTES: readonly string[] = [
  ":",
  "#",
  "&",
  "*",
  "!",
  "|",
  ">",
  "[",
  "]",
  "{",
  "}",
  "'",
  '"',
  "%",
  "@",
  "`",
  "?",
  "\\",
];

// "Every whitespace character other than the single SPACE" — DERIVED from the runtime's own
// whitespace class over the Basic Multilingual Plane, never typed: a hand-kept list of invisible
// characters is the set-literal drift this repository has already paid for, and a literal invisible
// byte in a test file is a byte `grep` classifies as binary.
const NON_SPACE_WHITESPACE: readonly string[] = (() => {
  const out: string[] = [];
  for (let cp = 0; cp <= 0xffff; cp += 1) {
    const c = String.fromCharCode(cp);
    if (c !== " " && /^\s$/.test(c)) out.push(c);
  }
  return out;
})();

const label = (c: string): string =>
  `U+${(c.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`;

describe("33-28 K1/K2 — the plain-scalar alphabet admits `_` and nothing else new (D-33-R3-02)", () => {
  it("K1: an adapter `tools:` line carrying the platform's scoped MCP tool name is ADMITTED, and the MCP token stays outside the spawn derivation", () => {
    // The scoped spelling is the one the round-1 init frame listed (A:11), which is also the one
    // the `admit` capability token renders — the generator's row and this literal must agree, and
    // Task 2's K5 reads the regenerated adapter itself.
    const text = doc(
      "---",
      "name: r",
      "tools: Agent(grugops-installer, grugops-security-nfr), Read, Grep, Glob, Edit, Write, Bash, mcp__plugin_grugops_grugops__propose_note",
      "---",
    );
    const a = admit(text);
    expect(
      a.ok,
      `the widened alphabet REFUSED the scoped MCP tool name: ${a.ok ? "" : `[${a.code}] ${a.reason}`}`,
    ).toBe(true);
    if (!a.ok) return;
    expect(PLAIN_SCALAR_ALPHABET.has("_")).toBe(true);
    // The MCP token is a plain tool, not a scoped grant: the spawn derivation reads ONLY the
    // `Agent(...)` list, so the two role names are the whole enumeration.
    expect(admittedGrantedNames(a.value)).toEqual([
      "grugops-installer",
      "grugops-security-nfr",
    ]);
    expect(admittedHasSpawnGrant(a.value)).toBe(true);
    expect(admittedGrantValues(a.value)).toEqual([
      "Agent(grugops-installer, grugops-security-nfr), Read, Grep, Glob, Edit, Write, Bash, mcp__plugin_grugops_grugops__propose_note",
    ]);
    // eslint-disable-next-line no-console
    console.log(
      "canonical-frontmatter 33-28 K1: the scoped MCP tool name is ADMITTED on `tools:`; enumerated names = grugops-installer, grugops-security-nfr (the MCP token enters no spawn derivation)",
    );
  });

  it("K2: every YAML-significant byte the docblock lists, and every non-SPACE whitespace character, is STILL refused in a plain scalar — generated, counted, and outside the alphabet", () => {
    expect(YAML_SIGNIFICANT_BYTES.length).toBeGreaterThan(0);
    expect(NON_SPACE_WHITESPACE.length).toBeGreaterThan(0);
    // The runtime's whitespace class must contain the bytes the docblock names in words (TAB, the
    // line terminators) — a derivation that quietly lost them would still be "non-empty".
    for (const cp of [0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0xa0, 0x2028, 0x2029, 0x3000]) {
      expect(
        NON_SPACE_WHITESPACE,
        `the derived whitespace class lost U+${cp.toString(16).toUpperCase().padStart(4, "0")}`,
      ).toContain(String.fromCharCode(cp));
    }

    const bytes = [...YAML_SIGNIFICANT_BYTES, ...NON_SPACE_WHITESPACE];
    // No duplicate between the two halves, so the count below is a count of DISTINCT bytes.
    expect(new Set(bytes).size).toBe(bytes.length);

    const admitted: string[] = [];
    const inAlphabet: string[] = [];
    const codes = new Map<string, number>();
    let cases = 0;
    for (const c of bytes) {
      cases += 1;
      if (PLAIN_SCALAR_ALPHABET.has(c)) inAlphabet.push(label(c));
      // The byte sits INSIDE the value, never at its node start and never at its edges, so the
      // node-start sigil table and the padding rule cannot be the reason it is refused — only the
      // alphabet (or the control/tab rules that run before it) can be.
      const a = admit(doc("---", `name: r${c}x`, "---"));
      if (a.ok) {
        admitted.push(label(c));
        continue;
      }
      expect(
        (REFUSAL_CODES as readonly string[]).includes(a.code),
        `${label(c)} refused with a code outside REFUSAL_CODES: ${a.code}`,
      ).toBe(true);
      codes.set(a.code, (codes.get(a.code) ?? 0) + 1);
    }

    expect(
      cases,
      "the generated case count does not equal the length of the two lists it was generated from",
    ).toBe(YAML_SIGNIFICANT_BYTES.length + NON_SPACE_WHITESPACE.length);
    expect(
      inAlphabet,
      `YAML-significant or whitespace byte(s) ENTERED the plain-scalar alphabet: ${inAlphabet.join(", ")}`,
    ).toEqual([]);
    expect(
      admitted,
      `a plain scalar carrying a YAML-significant or whitespace byte was ADMITTED: ${admitted.join(", ")}`,
    ).toEqual([]);

    // AND THE WIDENING IS EXACTLY ONE MEMBER. The alphabet is the union of the two case classes
    // (letters, digits), SPACE, the six measured punctuation marks, EM DASH, and `_` — nothing else.
    const expected = new Set(
      [
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        "abcdefghijklmnopqrstuvwxyz",
        "0123456789",
        " ",
        "(),-.;",
        "\u2014",
        "_",
      ].join(""),
    );
    const extra = [...PLAIN_SCALAR_ALPHABET].filter((c) => !expected.has(c));
    const missing = [...expected].filter((c) => !PLAIN_SCALAR_ALPHABET.has(c));
    expect(extra.map(label), "member(s) beyond the one-character widening").toEqual([]);
    expect(missing.map(label), "member(s) the alphabet lost").toEqual([]);
    expect(PLAIN_SCALAR_ALPHABET.size).toBe(expected.size);

    // eslint-disable-next-line no-console
    console.log(
      `canonical-frontmatter 33-28 K2: ${cases} generated case(s) = ${YAML_SIGNIFICANT_BYTES.length} YAML-significant byte(s) + ${NON_SPACE_WHITESPACE.length} derived non-SPACE whitespace character(s); 0 admitted, 0 in the alphabet; refusal codes: ${[...codes].map(([k, v]) => `${k} ${v}`).join(", ")}; alphabet size ${PLAIN_SCALAR_ALPHABET.size} = 26 + 26 + 10 + 1 + 6 + 1 + 1`,
    );
  });
});

// ---------------------------------------------------------------------------
// Plan 39-04 (TIER-07, D-28, D-29) — role frontmatter and the `skills` key
// ---------------------------------------------------------------------------
//
// A role file is admitted by the same grammar as an adapter, under ROLE_SCHEMA, through admitRole.
// Its `skills:` value is read by roleSkillsOf. No shipped role declares a value (D-29), so the
// declared form is measured on scripts/fixtures/role-skills.md, which is a fixture, not a role.

const ROLE_SKILLS_FIXTURE = "scripts/fixtures/role-skills.md";
// (Plan 47-02, D-08) The `lenses` key's measured example until a shipped role declares it (plan 47-14).
const ROLE_LENSES_FIXTURE = "scripts/fixtures/role-lenses.md";

// The live roles-directory corpus: every entry listRoleDirEntries returns that ends with `.md`, the
// same set guard_role_frontmatter admits.
function liveRoleDirFiles(): { rel: string; text: string }[] {
  return listRoleDirEntries(ROOT)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const rel = `agent-factory/roles/${f}`;
      return { rel, text: readFileSync(join(ROOT, rel), "utf8") };
    });
}

describe("canonical-frontmatter: role frontmatter and the skills key (TIER-07)", () => {
  it("skills: the fixture is admitted by admitRole and roleSkillsOf returns its two names in order", () => {
    const a = admitRole(readFileSync(join(ROOT, ROLE_SKILLS_FIXTURE), "utf8"));
    expect(a.ok, a.ok ? "" : `[${a.code}] ${a.reason}`).toBe(true);
    if (!a.ok) return;
    expect(admittedValuesFor(a.value, "levels")).toEqual(["junior mid senior"]);
    const s = roleSkillsOf(a.value);
    expect(s).toEqual({ ok: true, value: ["ui-ux-pro-max", "frontend-design"] });
  });

  it("skills: every live roles-directory file is admitted by admitRole, and none declares a skills value (D-29)", () => {
    const files = liveRoleDirFiles();
    expect(files.length, "the live roles-directory corpus must not be empty").toBeGreaterThanOrEqual(ROLE_COUNT);
    const refusals: string[] = [];
    const declaring: string[] = [];
    for (const f of files) {
      const a = admitRole(f.text);
      if (!a.ok) {
        refusals.push(`${f.rel}: [${a.code}] ${a.reason}`);
        continue;
      }
      const s = roleSkillsOf(a.value);
      if (!s.ok) refusals.push(`${f.rel}: ${s.reason}`);
      else if (s.value.length > 0) declaring.push(f.rel);
    }
    expect(refusals, `admitRole refused live role file(s):\n${refusals.join("\n")}`).toEqual([]);
    expect(declaring, "D-29: no shipped role declares a skills value in Phase 39").toEqual([]);
  });

  it("skills: the role key union over the live roles-directory corpus plus the fixture equals ROLE_SCHEMA, in both directions", () => {
    const corpus = [
      ...liveRoleDirFiles(),
      {
        rel: ROLE_SKILLS_FIXTURE,
        text: readFileSync(join(ROOT, ROLE_SKILLS_FIXTURE), "utf8"),
      },
      {
        rel: ROLE_LENSES_FIXTURE,
        text: readFileSync(join(ROOT, ROLE_LENSES_FIXTURE), "utf8"),
      },
    ];
    const used = new Set<string>();
    for (const f of corpus) {
      const a = admitRole(f.text);
      expect(a.ok, a.ok ? "" : `${f.rel}: [${a.code}] ${a.reason}`).toBe(true);
      if (a.ok) for (const k of a.value.keys()) used.add(k);
    }
    const notInSchema = [...used].filter((k) => !ROLE_SCHEMA.includes(k)).sort();
    const notInCorpus = ROLE_SCHEMA.filter((k) => !used.has(k));
    expect(notInSchema, `role file(s) carry key(s) ROLE_SCHEMA does not admit: ${notInSchema.join(", ")}`).toEqual([]);
    expect(notInCorpus, `ROLE_SCHEMA carries key(s) no role file or fixture uses: ${notInCorpus.join(", ")}`).toEqual([]);
    expect([...ROLE_SCHEMA]).toEqual([...ROLE_SCHEMA].sort());
    expect(Object.isFrozen(ROLE_SCHEMA)).toBe(true);
  });

  // ── (Task 2) The refusals. Each malformed declaration is refused BY NAME. ──────────────────────
  //
  // A minimal role document: the live role shape plus one planted line. The unplanted document is
  // admitted, so each refusal below is about the planted line and nothing else.
  const roleDoc = (planted: string[]): string =>
    ["---", "kind: role", "tier: core", "capabilities: read", ...planted, "---", "", "# Role: probe", ""].join("\n");

  it("skills: the unplanted probe role is admitted and declares no skills (the control for every refusal below)", () => {
    const a = admitRole(roleDoc([]));
    expect(a.ok).toBe(true);
    if (a.ok) expect(roleSkillsOf(a.value)).toEqual({ ok: true, value: [] });
  });

  it.each([
    ["a flow list", "skills: [a, b]", "flow-collection"],
    ["a plugin-namespaced name", "skills: superpowers:test-driven-development", "plain-scalar-charset"],
    ["a bare key", "skills:", "dangling-empty-key"],
    ["a double-quoted scalar", 'skills: "a b"', "quoted-on-plain-only-key"],
  ] as const)("skills: admitRole refuses %s with code %s", (_label, line, code) => {
    const a = admitRole(roleDoc([line]));
    expect(a.ok).toBe(false);
    if (!a.ok) expect(a.code).toBe(code);
  });

  // The accepted form, named in every roleSkillsOf refusal reason.
  const ACCEPTED_FORM = /one line, `skills: ` followed by lower-case kebab names separated by single spaces/;

  it.each([
    ["a repeated name", ["skills: a a"], /names `a` more than once/],
    ["a name that is not lower-case kebab", ["skills: Frontend-Design"], /`Frontend-Design`, which is not a lower-case kebab name/],
    ["two adjacent spaces (an empty name)", ["skills: a  b"], /carries ``, which is not a lower-case kebab name/],
    ["a block sequence", ["skills:", "  - a"], /written as a block sequence/],
  ] as const)("skills: roleSkillsOf refuses %s, naming the accepted form", (_label, lines, why) => {
    const a = admitRole(roleDoc([...lines]));
    expect(a.ok, a.ok ? "" : `the grammar must admit this shape so roleSkillsOf decides it: [${a.code}] ${a.reason}`).toBe(true);
    if (!a.ok) return;
    const s = roleSkillsOf(a.value);
    expect(s.ok).toBe(false);
    if (!s.ok) {
      expect(s.reason).toMatch(why);
      expect(s.reason).toMatch(ACCEPTED_FORM);
    }
  });

  it("skills: roleSkillsOf refuses a double-quoted value even when handed one directly, naming the accepted form", () => {
    // admitRole already refuses a quoted `skills` value (quoted-on-plain-only-key, above); the
    // projection refuses the shape on its own too, so it never depends on the grammar's quote table.
    const doc: AdmittedDocument = new Map([["skills", { kind: "scalar", value: "a b", quoted: true }]]);
    const s = roleSkillsOf(doc);
    expect(s.ok).toBe(false);
    if (!s.ok) {
      expect(s.reason).toMatch(/double-quoted scalar/);
      expect(s.reason).toMatch(ACCEPTED_FORM);
    }
  });

  // ── (Task 2, D-28) The adapter authority did not move. ─────────────────────────────────────────
  it("skills: CANONICAL_SCHEMA is still the eleven adapter keys, and admit() refuses an adapter carrying a skills line as unknown-key (D-28)", () => {
    expect([...CANONICAL_SCHEMA]).toEqual([
      "allowed-tools",
      "argument-hint",
      "coordinator",
      "description",
      "disable-model-invocation",
      "effort",
      "kind",
      "model",
      "name",
      "tier",
      "tools",
    ]);
    expect(CANONICAL_SCHEMA.includes("skills")).toBe(false);

    // A live adapter, admitted unplanted (the control), then with one `skills:` line planted after
    // the opening delimiter.
    const rel = listAgentAdapters(ROOT)[0] as string;
    expect(rel, "the live adapter corpus must not be empty").toBeDefined();
    const text = readFileSync(join(ROOT, ".claude", "agents", rel), "utf8");
    const control = admit(text);
    expect(control.ok, control.ok ? "" : `[${control.code}] ${control.reason}`).toBe(true);
    const planted = text.replace(/^---\n/, "---\nskills: frontend-design\n");
    expect(planted).not.toBe(text);
    const a = admit(planted);
    expect(a.ok).toBe(false);
    if (!a.ok) {
      expect(a.code).toBe("unknown-key");
      expect(a.reason).toContain("`skills`");
    }
    // The same line is admitted under the role key set, so the refusal above is the adapter
    // schema's doing and not the line's.
    const r = admitRole(roleDoc(["skills: frontend-design"]));
    expect(r.ok).toBe(true);
  });
});
