// generate-role-adapters.test.ts — SPAWN-01 oracle for the Claude Code sub-agent adapter generator
// (Vitest harness for scripts/generate-role-adapters.js).
//
// Drives the COMMITTED compiled artifact (never the .ts), because the committed .js is what hosts,
// CI and the adapters freshness gate actually run.
//
// The generator's ROLES_DIR and OUT_DIR are FIXED literals joined to its own repo root (a
// path-traversal mitigation — never argv/env/content-derived), so every case that needs a different
// world MIRROR-SPAWNS: lay out <tmp>/scripts/{generate-role-adapters,kit-model}.js plus
// <tmp>/agent-factory/roles plus <tmp>/.claude/agents, then run the mirrored .js there. The live
// agent-factory/roles and .claude/agents directories are therefore NEVER mutated by this file — the
// live tree is read-only in the shape cases and untouched in the refusal cases.
//
// What is pinned here:
//   (1) DETERMINISM — two runs over one scratch tree are byte-identical, exactly one trailing
//       newline per file, and shuffling the directory read order changes nothing;
//   (2) THIN POINTER — every body names exactly one role file and carries none of that role's
//       section headings (a partial copy is invisible to a byte ceiling alone);
//   (3) RESOLVER (D-06) — the invariant marker, the self-heal variable and the installer's
//       materialization slot are present in all 17;
//   (4) GRANT ARITHMETIC (D-09/D-10) — one coordinator, a 16-name sorted grant, grant ∪ {coordinator}
//       == the generated set, both tiers present, and no other adapter carrying a spawn token;
//   (5) DESCRIPTION DERIVATION (D-12) — editing a role's `## One job` moves the adapter's
//       description, proving derivation rather than a stored string;
//   (6) BUILD-TIME REFUSAL (T-27-29/T-27-32) — six structural misses, each exiting non-zero, naming
//       the offending role file, and leaving the output directory byte-for-byte unchanged.

import { describe, it, expect, afterAll } from "vitest";
import { spawnSync, type SpawnSyncReturns } from "node:child_process";
import {
  mkdtempSync,
  mkdirSync,
  cpSync,
  rmSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  existsSync,
  statSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join, posix } from "node:path";
// The resolved-preset LINE grammar, imported rather than restated. This file asserts that the
// generator announces its resolution; spelling the marker here would make the assertion a second
// copy of the thing under test, and the copy would go on passing after the generator's own moved.
import {
  RESOLVED_PRESET_PREFIX,
  TIERED,
  readModelsConfig,
  resolveEfforts,
  resolveModels,
  resolvedAssignmentsIn,
  resolvedEffortAssignmentsIn,
  resolvedEffortPresetsIn,
  resolvedPresetsIn,
  type ResolvedAssignment,
  type ResolvedEffortAssignment,
} from "./model-tiers.js";
// 33-28 K5 reads the regenerated coordinator adapter through the canonical-form reader and the
// runner's own grant derivation — the consumers that actually decide a spawn verdict — rather than
// through this file's convenience helpers.
import {
  admit,
  admitRole,
  roleSkillsOf,
  admittedGrantedNames,
  admittedGrantValues,
} from "./canonical-frontmatter.js";
import { deriveGrant } from "./capture-live.js";
import { listAgentAdapterNames, listAgentAdapterSpecs, ROLE_COUNT } from "./kit-model.js";
// (Plan 47-02) The lens vocabulary, read from its one home so the planted lenses below are the real slots.
import { CONSULT_DYNAMIC_SLOT, CONSULT_LENS_SLOTS } from "./consult-model.js";
// Phase 34.1 D-01: the scratch install below names every registry agent, spelled by the registry (agent-flag census).
import { HOST_TOOLS, agentFlag } from "../install/host-tools.js";
// (Plan 47-07) The host sub-agent paths, asked of the one path function the generator uses.
import { subagentFileRel } from "./host-subagents.js";
import { makeRepoDir, piSubagentsEnv } from "../install/installer-paths.test-support.js";

const ROOT = join(import.meta.dirname, "..");
const GEN_JS = join(ROOT, "scripts", "generate-role-adapters.js");
const LIVE_ROLES = join(ROOT, "agent-factory", "roles");
const LIVE_AGENTS = join(ROOT, ".claude", "agents");

const tmpDirs: string[] = [];
afterAll(() => {
  for (const d of tmpDirs) rmSync(d, { recursive: true, force: true });
});

function out(r: SpawnSyncReturns<string>): string {
  return `${r.stdout ?? ""}${r.stderr ?? ""}`;
}

// ── The generator's in-repo import closure, DERIVED rather than hand-listed ─────────────────────
// The mirror must carry every in-repo `.js` the committed generator imports, transitively. That set was
// two hand-written cpSync calls until plan 27-23 moved the frontmatter read onto the shared authority
// (WR-03) and made it three — i.e. it was a set literal in a mirror, of exactly the kind this
// milestone deletes. It is now read out of the committed sources, so a new import needs no edit
// here. Members are repository-relative paths: since plan 47-07 the closure reaches
// `../install/host-tools.js` through scripts/host-subagents.js, so a relative import is resolved
// against the importing file's own directory. The walk throws on an unresolvable module and on a
// zero-length result, so it can never silently mirror nothing.
function importClosure(entry: string, seen = new Set<string>()): Set<string> {
  const src = readFileSync(join(ROOT, ...entry.split("/")), "utf8");
  for (const m of src.matchAll(/from\s+"(\.\.?\/[A-Za-z0-9._/-]+\.js)"/g)) {
    const rel = posix.normalize(posix.join(posix.dirname(entry), m[1]));
    if (seen.has(rel)) continue;
    seen.add(rel);
    importClosure(rel, seen);
  }
  return seen;
}
const GEN_MODULES = [...importClosure("scripts/generate-role-adapters.js")].sort();

// ── Scratch world ──────────────────────────────────────────────────────────────────────────────
// A mirror carrying the generator, every in-repo module it imports, a roles directory and an empty
// output directory. `roles` selects which live role files to copy; the coordinator role must always
// be among them or the generator refuses (correctly) on coordinator cardinality.
function scratch(roles: string[]): string {
  const m = mkdtempSync(join(tmpdir(), "grugops-adapters-"));
  tmpDirs.push(m);
  mkdirSync(join(m, "scripts"), { recursive: true });
  mkdirSync(join(m, "agent-factory", "roles"), { recursive: true });
  mkdirSync(join(m, ".claude", "agents"), { recursive: true });
  cpSync(GEN_JS, join(m, "scripts", "generate-role-adapters.js"));
  // Not vacuous: the generator imports at least kit-model and frontmatter, so an empty closure means
  // the derivation read the wrong file and every case below would be running a generator that cannot
  // start. Assert it here rather than letting seventeen cases fail with a module-resolution error.
  if (GEN_MODULES.length < 2) {
    throw new Error(
      `the generator's import closure came back as [${GEN_MODULES.join(", ")}] — the derivation is reading the wrong file`,
    );
  }
  for (const mod of GEN_MODULES) {
    cpSync(join(ROOT, ...mod.split("/")), join(m, ...mod.split("/")));
  }
  for (const r of roles) {
    cpSync(join(LIVE_ROLES, r), join(m, "agent-factory", "roles", r));
  }
  return m;
}

// A representative scratch corpus: the coordinator, both tiers, and the two roles carrying the
// awkward derived prose (a colon-space inside the description, and a `web` capability token).
// (Plan 39-07) Every role here yields exactly one adapter. software-engineer.md declares its levels
// now, so it left this list for system-analyst.md, another core-tier specialist; the levels cases
// below add the engineer to their own mirror (levelsScratch).
const SAMPLE_ROLES = [
  "orchestrator.md",
  "system-analyst.md",
  "qe-e2e.md",
  "agents-md-scribe.md", // description carries `routing matrix: "Need AGENTS.md"`
  "security-nfr.md", // `capabilities: read edit shell web`
  "release-manager.md", // enterprise tier
];

function runIn(m: string): SpawnSyncReturns<string> {
  return spawnSync("node", [join(m, "scripts", "generate-role-adapters.js")], {
    encoding: "utf8",
  });
}

const agentsDir = (m: string): string => join(m, ".claude", "agents");

/**
 * The ONE assignment the run announced, or a throw naming why there is not exactly one.
 *
 * Reads through the grammar's own reader (finding CR-01/WR-04: neither site spells the marker), and
 * refuses zero, two, or a refused payload rather than reaching for `[0]` — a case that silently read
 * the first of two disagreeing announcements would be asserting against an arbitrary one.
 */
function announcedAssignment(r: SpawnSyncReturns<string>): ResolvedAssignment {
  const results = resolvedAssignmentsIn(r.stdout ?? "");
  if (results.length !== 1) {
    throw new Error(
      `expected exactly ONE resolved-assignment line, found ${String(results.length)} in:\n${out(r)}`,
    );
  }
  if (!results[0].ok) throw new Error(results[0].reason);
  return results[0].value;
}

/**
 * What the WRITTEN adapters carry for one dial, keyed by adapter name (the file name without `.md`):
 * the `model:` value, or the `effort:` value with an absent line read as `inherit` (D-06). Read off
 * the bytes, so an announcement compared with it is compared member by member with what was written
 * (plan 34-19, D-24).
 */
function writtenDial(dir: string, key: "model" | "effort"): Record<string, string> {
  const written: Record<string, string> = {};
  for (const f of readdirSync(dir).sort()) {
    const lines = readFileSync(join(dir, f), "utf8")
      .split("\n")
      .filter((l) => l.startsWith(`${key}: `));
    if (lines.length > 1) throw new Error(`${f} carries ${String(lines.length)} \`${key}:\` lines`);
    written[f.slice(0, -".md".length)] =
      lines.length === 1 ? lines[0].slice(`${key}: `.length) : key === "effort" ? "inherit" : "";
  }
  return written;
}

// A stable fingerprint of an output directory: every filename mapped to its exact bytes.
function snapshot(dir: string): Record<string, string> {
  const snap: Record<string, string> = {};
  for (const f of readdirSync(dir).sort()) {
    snap[f] = readFileSync(join(dir, f), "utf8");
  }
  return snap;
}

// Frontmatter of a generated adapter: the lines between the two `---` fences.
function frontmatter(text: string): string {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error("generated adapter has no frontmatter fence at byte 0");
  return m[1];
}

function fmValue(text: string, key: string): string | undefined {
  for (const line of frontmatter(text).split("\n")) {
    const kv = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (kv && kv[1] === key) return kv[2];
  }
  return undefined;
}

// The enumerated names inside a `tools: Agent(...)` grant, in the order they appear.
function grantNames(text: string): string[] {
  const tools = fmValue(text, "tools") ?? "";
  const m = tools.match(/\bAgent\(([^)]*)\)/);
  if (!m) return [];
  return m[1].split(",").map((s) => s.trim()).filter((s) => s !== "");
}

// Is the filesystem backing tmpdir() case-sensitive? macOS APFS and Windows NTFS are not, so the
// case-collision fixture cannot even be BUILT there — the two role files collapse into one.
// W50-T115: measured, never read off the platform name; on Windows the case-collision case is a reported skip.
function tmpIsCaseSensitive(): boolean {
  const probe = mkdtempSync(join(tmpdir(), "grugops-case-"));
  tmpDirs.push(probe);
  writeFileSync(join(probe, "a.md"), "x");
  return !existsSync(join(probe, "A.md"));
}
const CASE_SENSITIVE = tmpIsCaseSensitive();

// ── (27-50, IN-04 / D-56 item 8) THE FENCE-STRIPPING FIXTURE, AND ITS PREMISE IS CHECKED ───────
//
// WHAT WAS WRONG. The unterminated-region case built its fixture with
// `lines.filter((l) => !l.startsWith("```"))` — it removed the fence DELIMITER lines and left
// everything that was INSIDE the fences live in a role file whose frontmatter region now runs to
// EOF. The only guard was `expect(noFences.length).toBeLessThan(lines.length)`: "at least one line
// was removed". That is a guard on the fixture having DONE something, never on it having done the
// RIGHT thing. The day a fenced example inside a SAMPLE_ROLES file gains a column-0 `---` or a
// column-0 key line, the case silently begins pinning a DIFFERENT refusal — or a successful parse —
// while staying green, and the sibling case below, which depends on the same fixture in the exactly
// OPPOSITE direction, drifts apart from it without either failing.
//
// THE RULE THIS APPLIES IS THE MODULE'S OWN. `stripFencedBlocks` in scripts/frontmatter.ts toggles
// on `/^```/`, never emits the delimiter line, and drops every line while the toggle is set. This
// helper states the same rule in the fixture's own terms. It is deliberately NOT an import of the
// module under test's neighbour: a fixture built by calling the production stripper would make the
// case's input a function of the code the suite is about, which is the circularity axis this
// repository has already found twice.
//
// THE COUNTS ARE DERIVED AND RETURNED AS DATA, never asserted as remembered literals — the caller
// asserts the properties it needs from them.
interface FenceStrip {
  readonly kept: string[];
  readonly linesRemoved: number;
  readonly blocksRemoved: number;
  /** True when a fence was opened and never closed — the toggle swallowed the tail. */
  readonly unterminatedFence: boolean;
}

function stripFencedBlockLines(lines: readonly string[]): FenceStrip {
  const kept: string[] = [];
  let inside = false;
  let blocksRemoved = 0;
  // (27-53, WR-03) COUNTED AS THE LINES ARE DROPPED, NEVER DERIVED FROM `kept.length`. Deriving it
  // makes `kept.length + linesRemoved === lines.length` an IDENTITY that holds for every
  // implementation, correct or broken — a second assertion that cannot fail, standing beside the
  // one this plan deleted. The counting is what gives the partition assertion something to see, and
  // the proof case measures the difference on a strip that drops an uncounted line.
  let linesRemoved = 0;
  for (const line of lines) {
    if (line.startsWith("```")) {
      if (!inside) blocksRemoved += 1;
      inside = !inside;
      linesRemoved += 1;
      continue; // the delimiter line is never kept
    }
    if (inside) {
      linesRemoved += 1;
      continue; // …and neither is anything between two delimiters
    }
    kept.push(line);
  }
  return {
    kept,
    linesRemoved,
    blocksRemoved,
    unterminatedFence: inside,
  };
}
// ── end stripFencedBlockLines ──────────────────────────────────────────────────────────────────
// (27-60, IN-03) A SECTION RULE IN THIS FILE'S OWN IDIOM THAT IS ALSO A SLICE BOUND. The WR-03
// source pin below reads this function's TEXT — a correct implementation is behaviourally identical
// whether it COUNTS removals or DERIVES them, so only the source tells the two apart. That pin used
// to bound its slice with `indexOf("\n}")`, which assumes no line in the body begins at column 0
// with a closing brace: true today, silently truncating tomorrow, and a truncated body makes the
// pin's POSITIVE assertion fail confusingly rather than informatively.
//
// The nearest pre-existing `// ──` rule sits 76 lines further down and would have swallowed two
// other helpers — including a comment that quotes the forbidden shape verbatim. So this rule is
// ADDED here rather than an existing one repurposed, and the pin ASSERTS it is present before it
// slices, with a message naming it. Moving or deleting this line reds that assertion by name; it is
// not decoration.

// The fixture's PREMISE, stated once and consulted twice — by the case that writes the file, and by
// the case that proves the premise can fire. A premise restated at its proof site proves something
// about the copy.
//
// WHAT IT ASSERTS AND WHY EACH HALF IS LOAD-BEARING:
//   • a fenced block really was removed        — the fixture is not a no-op on a role file that lost
//                                                its fences upstream;
//   • the fences were BALANCED                 — an unterminated fence means the toggle swallowed the
//                                                tail, so the file the case writes is not the file it
//                                                thinks it wrote;
//   • NO delimiter line survives after line 0  — this is the whole point. The case exists to make the
//                                                region genuinely run to EOF with nothing in it the
//                                                module cannot read. A surviving column-0 `---` or
//                                                `...` would close the region or land the case in a
//                                                different refusal.
function assertFenceStripPremise(strip: FenceStrip, where: string): void {
  expect(
    strip.blocksRemoved,
    `${where}: PREMISE — the fixture must really have carried a fenced block`,
  ).toBeGreaterThan(0);
  expect(
    strip.unterminatedFence,
    `${where}: PREMISE — the fences must be balanced, or the strip swallowed the file's tail`,
  ).toBe(false);
  const survivors = strip.kept
    .map((l, i) => [l, i] as const)
    .filter(([l, i]) => i > 0 && (l === "---" || l === "..."));
  expect(
    survivors,
    `${where}: PREMISE — no delimiter line may survive after line 0, or the region does not run to EOF and this case is pinning a different refusal`,
  ).toEqual([]);
}

// (27-53, WR-03 — round 9's own code review) THE STRIP'S OWN PROPERTIES, STATED ONCE AND PROVEN
// ABLE TO FAIL. What stood here before was, in the unterminated-region case:
//
//     expect(stripFencedBlockLines(lines).kept.join("\n")).toBe(strip.kept.join("\n"));
//
// two calls of a PURE function on the same unmutated `readonly string[]`, compared to each other.
// That is `f(x) === f(x)`: it is green for every implementation, correct or catastrophic, and it
// carries no information at all into CI while reading exactly like a check that does. Its stated
// purpose — keeping the two sibling fixtures from drifting apart — was not met either, because the
// sibling case never calls this function. Decoration that reads like a floor is worse than no floor
// (D-56 item 3), so it is deleted and these three properties take its place. Each is proven capable
// of failing against a deliberately broken variant, in the case named for it below.
//
//   • something really was removed  — a fixture the strip no-ops on pins nothing;
//   • kept + removed == input       — the strip PARTITIONS its input: no line lost, none duplicated;
//   • no delimiter line survives    — the operation the whole fixture depends on actually happened.
//
// THE SECOND ONE IS ONLY A REAL ASSERTION BECAUSE `linesRemoved` IS COUNTED AS THE LINES ARE
// DROPPED. Deriving it as `lines.length - kept.length` — the shape this helper shipped with — makes
// the equality an IDENTITY that no implementation can violate, i.e. a second `f(x) === f(x)` in the
// same breath as the first. The counting is pinned on the source in the proof case below, because a
// CORRECT implementation is behaviourally identical either way and only the source tells them apart.
function assertStripPartitionsInput(
  strip: FenceStrip,
  input: readonly string[],
  where: string,
): void {
  expect(
    strip.linesRemoved,
    `${where}: the strip must really have removed lines — a fixture the strip no-ops on pins nothing`,
  ).toBeGreaterThan(0);
  expect(
    strip.kept.length + strip.linesRemoved,
    `${where}: the strip must PARTITION its input — kept plus removed is the input length, so no line is lost and none is duplicated`,
  ).toBe(input.length);
  expect(
    strip.kept.filter((l) => l.startsWith("```")),
    `${where}: no fence delimiter line may survive the strip`,
  ).toEqual([]);
}

// ── Refusal helper: assert non-zero exit, the named role file, and an UNCHANGED output dir ─────
function expectRefusal(m: string, needle: string): void {
  const before = snapshot(agentsDir(m));
  const r = runIn(m);
  expect(r.status).not.toBe(0);
  expect(out(r)).toContain(needle);
  // T-27-32: build everything, then write. A structural miss must leave NOTHING behind.
  expect(snapshot(agentsDir(m))).toEqual(before);
}

// ── (27-53, WR-03) THE SHARED SPLICE THE TWO SIBLING FIXTURES ARE BUILT FROM ───────────────────
// Two cases below — the unterminated-region one and the code-fence-in-region one — depend on the
// SAME operation on the SAME generated file: delete the closing `---` at index 4 of qe-e2e.md, so
// the frontmatter region runs on into the body. One writes the result STRIPPED of its fenced
// blocks; the other writes it RAW. They were joined by a comment saying they were siblings, and by
// a `f(x) === f(x)` comparison that could not check anything, while each rebuilt the splice for
// itself with its own hard-coded index. A pair pinned by prose is not a pair: the day the generator
// emits one more frontmatter line, one case's `lines[4]` assertion fires and the other's fixture
// silently becomes a different document.
//
// So the splice lives here, once, and both cases call it. The index assertion travels with it, so
// there is exactly one place that believes anything about where the closing delimiter is.
//
// (Plan 40-01, PLAIN-01) THE SPLICE NOW PLANTS THE BODY FENCE BOTH SIBLINGS NEED. Both cases were
// measured against the fenced `## Caveman prompt` block the live qe-e2e.md carried under `## One job`;
// PLAIN-01 deleted it, so neither sibling would meet a fence any more. The splice therefore inserts
// that block into the mirror copy's lines at the position the live block occupied, ONCE, here — so
// the two siblings still share one construction and the stripped one still has a fenced block to
// strip. The block is planted in memory only; each case writes the array it is handed.
function spliceClosingDelimiter(m: string): {
  readonly path: string;
  readonly lines: string[];
} {
  const path = join(m, "agent-factory", "roles", "qe-e2e.md");
  const lines = readFileSync(path, "utf8").split("\n");
  if (!lines.some((l) => l.startsWith("```"))) {
    const oneJob = lines.indexOf("## One job");
    expect(oneJob, "the fixture must carry `## One job` to plant the body fence after").toBeGreaterThan(-1);
    lines.splice(oneJob + 3, 0, "## Caveman prompt", "```", "You find the bug.", "```", "");
  }
  expect(
    lines[4],
    "the closing delimiter must be where BOTH sibling fixtures believe it is",
  ).toBe("---");
  lines.splice(4, 1);
  return { path, lines };
}

describe("generate-role-adapters.js (SPAWN-01 adapter generator)", () => {
  // ── (1) Determinism — the property the freshness gate depends on, asserted directly ──────────
  it("two runs over the same scratch tree are byte-identical", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const first = snapshot(agentsDir(m));
    expect(runIn(m).status).toBe(0);
    const second = snapshot(agentsDir(m));
    expect(second).toEqual(first);
    expect(Object.keys(first)).toHaveLength(SAMPLE_ROLES.length);
  });

  it("every generated file ends in exactly one trailing newline", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    for (const [name, body] of Object.entries(snapshot(agentsDir(m)))) {
      expect(body.endsWith("\n"), `${name} must end with a newline`).toBe(true);
      expect(body.endsWith("\n\n"), `${name} must not end with a blank line`).toBe(false);
    }
  });

  it("directory read order does not change a single output byte (roles are sorted before emit)", () => {
    // Two scratch trees whose role files are CREATED in opposite orders. On the filesystems that
    // return readdir entries in creation order this is the only way to catch a missing sort.
    const forward = scratch([]);
    const reverse = scratch([]);
    for (const r of SAMPLE_ROLES) {
      cpSync(join(LIVE_ROLES, r), join(forward, "agent-factory", "roles", r));
    }
    for (const r of [...SAMPLE_ROLES].reverse()) {
      cpSync(join(LIVE_ROLES, r), join(reverse, "agent-factory", "roles", r));
    }
    expect(runIn(forward).status).toBe(0);
    expect(runIn(reverse).status).toBe(0);
    expect(snapshot(agentsDir(reverse))).toEqual(snapshot(agentsDir(forward)));
  });

  it("the scratch coordinator's grant is emitted in sorted order, whatever order the roles arrive in", () => {
    // The ONLY order-sensitive bytes the generator produces are the coordinator's enumerated grant
    // (every other adapter's content is independent of how many siblings there are and in what
    // order they were read). This case therefore targets the grant sort directly rather than
    // inferring it from whole-directory equality, which would still pass if the grant were emitted
    // in whatever order the role corpus happened to arrive.
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const granted = grantNames(
      readFileSync(join(agentsDir(m), "grugops-orchestrator.md"), "utf8"),
    );
    expect(granted).toHaveLength(SAMPLE_ROLES.length - 1);
    expect(granted).toEqual([...granted].sort());
    // Not vacuous: the sample corpus is deliberately NOT in sorted order, so an unsorted emission
    // would produce a different sequence.
    expect(SAMPLE_ROLES).not.toEqual([...SAMPLE_ROLES].sort());
  });

  // ── (2) Thin pointer — a copied role body is the failure this contract exists to prevent ────
  it("every adapter names exactly one role file and tells the agent to act as that role", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    for (const role of SAMPLE_ROLES) {
      const name = `grugops-${role.replace(/\.md$/, "")}`;
      const body = readFileSync(join(agentsDir(m), `${name}.md`), "utf8");
      const refs = body.match(/agent-factory\/roles\/[a-z0-9._-]+\.md/g) ?? [];
      // The coordinator also cites _role-switch-protocol.md in its degraded-tier bullet; the role
      // it is told to BECOME must still be exactly one, and it must be its own.
      expect(refs).toContain(`agent-factory/roles/${role}`);
      expect(new Set(refs.filter((x) => !x.includes("_role-switch-protocol"))).size).toBe(1);
      expect(body).toContain("act as that role");
    }
  });

  it("no adapter carries a section heading copied from its source role", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    for (const role of SAMPLE_ROLES) {
      const roleText = readFileSync(join(LIVE_ROLES, role), "utf8");
      const headings = (roleText.match(/^## .+$/gm) ?? []).map((h) => h.trim());
      expect(headings.length).toBeGreaterThan(3); // the fixture must actually have headings to miss
      const name = `grugops-${role.replace(/\.md$/, "")}`;
      const body = readFileSync(join(agentsDir(m), `${name}.md`), "utf8");
      for (const h of headings) {
        expect(body, `${name} must not copy "${h}" from ${role}`).not.toContain(h);
      }
    }
  });

  // ── (3) Resolver contract (D-06) — a spawned session holds only its own body ─────────────────
  it("every adapter carries the invariant marker, the self-heal variable and the installer slot", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    for (const [name, body] of Object.entries(snapshot(agentsDir(m)))) {
      expect(body, `${name} marker`).toContain("If the kit dir is absent, STOP — do not hunt.");
      expect(body, `${name} self-heal`).toContain(
        'KIT="${GRUGOPS_HOME:-$HOME/.grugops}/agent-factory"',
      );
      // install/install.ts MAT_SLOT — the line the installer writes the absolute kit path above.
      expect(body, `${name} materialization slot`).toContain(
        "# 1. (installed) the absolute kit path the installer wrote above this line.",
      );
    }
  });

  // ── (3b) The Safety line (plan 47.1-02, D-15) — one generator constant, every adapter ────────
  // The D-15 text is written here in full rather than imported: the generator writes its adapters when
  // imported, so it exports nothing, and a copy read from the generator would move with the generator.
  it("every adapter, scratch and live, ends with the D-15 Safety text on one line and none says `always hold merge` (47.1-02)", () => {
    const D15 =
      "Agents merge only where the delivery setting a named human chose allows them to, and never merge a branch " +
      "that setting leaves protected. Agents never deploy to production without named human confirmation. The git " +
      "host is the hard floor for every branch and environment protected there.";
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const bodies: [string, string][] = [
      ...Object.entries(snapshot(agentsDir(m))).map(([n, b]): [string, string] => [`scratch ${n}`, b]),
      ...readdirSync(LIVE_AGENTS)
        .filter((f) => f.endsWith(".md"))
        .map((f): [string, string] => [`live ${f}`, readFileSync(join(LIVE_AGENTS, f), "utf8")]),
    ];
    expect(bodies.length, "PREMISE: adapters to check").toBeGreaterThan(SAMPLE_ROLES.length);
    for (const [name, body] of bodies) {
      expect(body.split(D15).length - 1, `${name}: the D-15 Safety text occurs exactly once`).toBe(1);
      expect(body, `${name}: the old Safety line survives`).not.toContain("always hold merge");
      expect(body.trimEnd().endsWith(D15), `${name}: the D-15 Safety text is the adapter's last line`).toBe(true);
    }
  });

  // ── (3c) The bounded-run pointer (plan 49-02, 2026-12-17, BOUND-03, D-05) ─────────────────────
  // The pointer text is written here in full, for the reason the D-15 case above gives.
  it("every adapter, scratch and live, carries the bounded-run pointer exactly once, as its own paragraph directly before the Safety line (49-02)", () => {
    const PROBE =
      "Before you run a probe, fuzzer, stress loop, benchmark, one-off script or long command, and before every " +
      "hand-back, follow `## Bounded runs and hand-back` in `agent-factory/roles/_role-switch-protocol.md`.";
    const D15_HEAD = "Agents merge only where the delivery setting a named human chose allows them to";
    const PUBLISH = "Publish your typed notes per `agent-factory/workflows/16-context-read-write.md`.";
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const bodies: [string, string][] = [
      ...Object.entries(snapshot(agentsDir(m))).map(([n, b]): [string, string] => [`scratch ${n}`, b]),
      ...readdirSync(LIVE_AGENTS)
        .filter((f) => f.endsWith(".md"))
        .map((f): [string, string] => [`live ${f}`, readFileSync(join(LIVE_AGENTS, f), "utf8")]),
    ];
    expect(bodies.length, "PREMISE: adapters to check").toBeGreaterThan(SAMPLE_ROLES.length);
    let lensBodies = 0;
    let plainBodies = 0;
    for (const [name, body] of bodies) {
      expect(body.split(PROBE).length - 1, `${name}: the pointer occurs exactly once`).toBe(1);
      const paras = body.trimEnd().split("\n\n");
      const last = paras[paras.length - 1] as string;
      expect(last.startsWith(D15_HEAD), `${name}: the Safety line stays the last paragraph`).toBe(true);
      expect(paras[paras.length - 2], `${name}: the pointer is its own paragraph directly before the Safety line`).toBe(PROBE);
      if (/^coordinator:\s*true\b/m.test(body)) continue;
      // A specialist: the publish-notes line, then the pointer, then the Safety line.
      expect((paras[paras.length - 3] as string).startsWith(PUBLISH), `${name}: the publish-notes line sits directly before the pointer`).toBe(true);
      if (body.includes("read `## Lenses` in `agent-factory/workflows/19-consult.md`")) lensBodies += 1;
      else plainBodies += 1;
    }
    expect(lensBodies, "PREMISE: at least one lens adapter carries the pointer").toBeGreaterThan(0);
    expect(plainBodies, "PREMISE: at least one adapter without a lens carries the pointer").toBeGreaterThan(0);
  });

  // ── (4) Grant arithmetic (D-09/D-10) — asserted against the LIVE committed adapters ──────────
  it("exactly one live adapter carries the coordinator marker and its grant closes over the set", () => {
    const files = readdirSync(LIVE_AGENTS).filter((f) => f.endsWith(".md")).sort();
    const names = files.map((f) => f.replace(/\.md$/, "")).sort();
    const coordinators = files.filter((f) =>
      /^coordinator:\s*true\b/m.test(frontmatter(readFileSync(join(LIVE_AGENTS, f), "utf8"))),
    );
    expect(coordinators).toEqual(["grugops-orchestrator.md"]);

    const coordText = readFileSync(join(LIVE_AGENTS, coordinators[0]), "utf8");
    const granted = grantNames(coordText);
    expect(granted).toHaveLength(names.length - 1);
    // (Plan 39-03, TIER-06) The second source is the adapter-identity derivation over the role files,
    // independent of the adapter directory `names` was read from: every adapter but the coordinator.
    expect(granted).toHaveLength(listAgentAdapterNames(ROOT).length - 1);
    // grant ∪ {coordinator} == the generated adapter set, with no exception list.
    expect([...granted, "grugops-orchestrator"].sort()).toEqual(names);
    // Sorted emission (the byte-determinism the freshness gate depends on).
    expect(granted).toEqual([...granted].sort());
  });

  it("the grant carries both tiers — capability is not filtered by policy (D-10)", () => {
    const coordText = readFileSync(join(LIVE_AGENTS, "grugops-orchestrator.md"), "utf8");
    const granted = grantNames(coordText);
    // The five enterprise-tier roles, read from the kit rather than hand-listed here. (Plan 39-02)
    // Their adapter names come from the adapter-identity derivation, never rebuilt from role files.
    const enterprise = listAgentAdapterSpecs(ROOT)
      .filter((s) => /^tier:\s*enterprise\b/m.test(readFileSync(join(LIVE_ROLES, s.roleFile), "utf8")))
      .map((s) => s.name)
      .sort();
    expect(enterprise).toHaveLength(5);
    for (const e of enterprise) expect(granted).toContain(e);
  });

  it("no non-coordinator adapter carries a spawn token on its tools line (SPAWN-04)", () => {
    for (const f of readdirSync(LIVE_AGENTS).filter((x) => x.endsWith(".md"))) {
      const text = readFileSync(join(LIVE_AGENTS, f), "utf8");
      if (/^coordinator:\s*true\b/m.test(frontmatter(text))) continue;
      const tools = fmValue(text, "tools") ?? "";
      expect(tools, `${f} tools line`).not.toMatch(/\b(Agent|Task)\b/);
      expect(tools.length).toBeGreaterThan(0);
    }
  });

  // ── (5) Description derivation (D-12) — not a stored string ──────────────────────────────────
  it("editing a role's `## One job` first sentence moves the adapter's description", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const before = fmValue(
      readFileSync(join(agentsDir(m), "grugops-qe-e2e.md"), "utf8"),
      "description",
    );
    expect(before).toContain("Break the feature");

    const rolePath = join(m, "agent-factory", "roles", "qe-e2e.md");
    const edited = readFileSync(rolePath, "utf8").replace(
      /^## One job\n.*$/m,
      "## One job\nSentinel derivation probe for the adapter description. Second sentence stays out.",
    );
    writeFileSync(rolePath, edited);
    expect(runIn(m).status).toBe(0);
    const after = fmValue(
      readFileSync(join(agentsDir(m), "grugops-qe-e2e.md"), "utf8"),
      "description",
    );
    expect(after).toContain("Sentinel derivation probe for the adapter description.");
    expect(after).not.toContain("Second sentence stays out");
    expect(after).not.toContain("Break the feature");
    // The use-when clause still derives from the untouched `## Activates when` section.
    expect(after).toContain("Use when: Need tests.");
    expect(after).not.toBe(before);
  });

  it("the description is emitted as a double-quoted YAML scalar (the derived prose carries `: `)", () => {
    const text = readFileSync(join(LIVE_AGENTS, "grugops-agents-md-scribe.md"), "utf8");
    const raw = fmValue(text, "description") ?? "";
    // A plain scalar containing a colon-space does not parse; the value must be quoted and its
    // inner quotes escaped.
    expect(raw.startsWith('"')).toBe(true);
    expect(raw.endsWith('"')).toBe(true);
    expect(raw).toContain("Use when: ");
    expect(raw).toContain('\\"Need AGENTS.md\\"');
  });

  // ── (6) Build-time refusal — six structural misses, each fail-closed and naming the role ─────
  it("refuses an empty `capabilities:` value, naming the role file", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0); // establish a populated output dir first
    const p = join(m, "agent-factory", "roles", "qe-e2e.md");
    writeFileSync(p, readFileSync(p, "utf8").replace(/^capabilities:.*$/m, "capabilities:"));
    expectRefusal(m, "qe-e2e.md: `capabilities:` is absent or empty");
  });

  it("refuses a capability token outside the closed vocabulary, naming the role file", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const p = join(m, "agent-factory", "roles", "qe-e2e.md");
    writeFileSync(
      p,
      readFileSync(p, "utf8").replace(/^capabilities:.*$/m, "capabilities: read edit deploy"),
    );
    expectRefusal(m, 'qe-e2e.md: capability token "deploy" is outside the closed vocabulary');
  });

  it("refuses a missing `## One job` section, naming the role file", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const p = join(m, "agent-factory", "roles", "qe-e2e.md");
    writeFileSync(p, readFileSync(p, "utf8").replace(/^## One job$/m, "## Purpose"));
    expectRefusal(m, "qe-e2e.md: no `## One job` section");
  });

  it("refuses a missing `## Activates when` section, naming the role file", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const p = join(m, "agent-factory", "roles", "qe-e2e.md");
    writeFileSync(p, readFileSync(p, "utf8").replace(/^## Activates when$/m, "## Triggers"));
    expectRefusal(m, "qe-e2e.md: no `## Activates when` section");
  });

  it("refuses a non-ASCII role filename — adapter names are byte-compared", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    cpSync(
      join(LIVE_ROLES, "qe-e2e.md"),
      join(m, "agent-factory", "roles", "qé-probe.md"),
    );
    expectRefusal(m, "non-ASCII byte in a role filename");
  });

  // The collision fixture requires two role files whose names differ only by case. On a
  // case-insensitive filesystem (macOS APFS, Windows NTFS) the two files collapse into one and the
  // fixture cannot be built at all — which is precisely the platform the guard protects. Skipped
  // rather than faked; it runs for real on case-sensitive CI.
  it.skipIf(!CASE_SENSITIVE)(
    "refuses two roles whose adapter names differ only by case, naming both",
    () => {
      const m = scratch(SAMPLE_ROLES);
      expect(runIn(m).status).toBe(0);
      cpSync(
        join(LIVE_ROLES, "qe-e2e.md"),
        join(m, "agent-factory", "roles", "QE-E2E.md"),
      );
      // (Plan 39-02) Refused by the adapter-spec derivation, which names both role files.
      expectRefusal(m, "collides with an adapter name from role file");
      expectRefusal(m, "QE-E2E.md");
      expectRefusal(m, "qe-e2e.md");
    },
  );

  // ── WR-03 — the three shapes the DELETED local frontmatter grammar got wrong ──────────────────
  // These are RED cases for the deleted duplicate, not restatements of the authority's own oracle:
  // each was measured against the pre-change committed .js on a scratch mirror, and the recorded
  // pre-change behaviour is in the case comment. The first two EMITTED an adapter and exited 0 —
  // the finding expected every divergence to land in a fail-closed branch, and two did not.
  it("refuses `capabilities:` written with NO space after the colon, naming the role file", () => {
    // PRE-CHANGE: the local grammar's `\s*` matched zero whitespace, so `capabilities:read edit shell`
    // read as a mapping entry and the generator emitted `tools: Read, Grep, Glob, Edit, Write, Bash`
    // and exited 0 — a shipped spawn-posture line built from a key the platform does not see. YAML
    // calls a colon with no following space a plain scalar, so `scripts/frontmatter.ts` refuses the
    // line, and the two shapes are now adjacent inputs with opposite verdicts (SPAWN-01 adjacency).
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const p = join(m, "agent-factory", "roles", "qe-e2e.md");
    const before = readFileSync(p, "utf8");
    // The whitespace-bearing twin must be there to remove, or the plant is a silent no-op.
    expect(before).toContain("capabilities: read edit shell");
    writeFileSync(p, before.replace(/^capabilities: .*$/m, "capabilities:read edit shell"));
    // (Plan 39-02) The adapter-spec derivation reads every role's frontmatter before the generator's
    // own parse, so the refusal is now that derivation's sentence, naming the same file.
    expectRefusal(m, "cannot read the frontmatter of role file");
    expectRefusal(m, "qe-e2e.md: ");
    expectRefusal(m, "capabilities:read edit shell");
  });

  it("refuses two `capabilities:` keys, naming the count rather than keeping the last", () => {
    // PRE-CHANGE: the local grammar wrote each key into a plain object, so the SECOND occurrence
    // silently overwrote the first — `capabilities: read` followed by `capabilities: shell` shipped
    // `tools: Bash` and exited 0, with the first declaration discarded and nothing said about it.
    // The authority retains every occurrence in document order precisely because discarding one is a
    // bypass, so a count other than exactly one is a refusal here and the count is in the message.
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const p = join(m, "agent-factory", "roles", "qe-e2e.md");
    writeFileSync(
      p,
      readFileSync(p, "utf8").replace(
        /^capabilities: .*$/m,
        "capabilities: read\ncapabilities: shell",
      ),
    );
    expectRefusal(m, "qe-e2e.md: 2 `capabilities:` keys in one role frontmatter, expected exactly 1");
    // The refusal must NOT be the empty-value finding: last-wins would have produced a perfectly
    // usable single value, so a message about an empty key would mean the duplicate went unnoticed.
    const r = runIn(m);
    expect(out(r)).not.toContain("is absent or empty");
  });

  it("refuses an unterminated frontmatter block as UNREADABLE, not as empty capabilities", () => {
    // PRE-CHANGE: the local grammar's `/^---\n([\s\S]*?)\n---\n/` simply failed to match and it
    // returned an EMPTY map, so the generator reported "`capabilities:` is absent or empty" about a
    // file whose frontmatter could not be read at all. "I cannot read this" and "this declares no
    // capabilities" are different facts and only one of them tells the author what to fix; the
    // authority's `ok: false` arm is branched on explicitly so they stay distinct.
    //
    // (Plan 27-45, D-53 — WR-02) THE FIXTURE NOW REMOVES THE BODY'S CODE FENCES TOO, AND THAT IS A
    // REAL CHANGE IN THE MODULE RATHER THAN A TEST BEING MADE TO PASS. `parseFrontmatter` used to
    // fence-strip the whole document BEFORE locating the region, so this role file's fenced body
    // vanished and the region ran to EOF unterminated. It now locates the region first and REFUSES a
    // code-fence delimiter line found inside it — so leaving the fences in place would exercise the
    // FENCE refusal, not the unterminated one. Both are the failure arm; they are different findings
    // and each gets its own case. This one keeps pinning the UNTERMINATED diagnosis, byte-for-byte as
    // before, by making the region genuinely run to EOF with nothing else in it the module cannot
    // read. The sibling case below pins the fence refusal.
    // (27-50, IN-04 — 27-REVIEW-GAPS-8 § IN-04, round 9 — D-56 item 8) THE FIXTURE NOW REMOVES
    // FENCED BLOCKS WITH THEIR CONTENTS, AND ITS PREMISE IS ASSERTED BEFORE THE FILE IS WRITTEN.
    // The delimiter-only filter left every fenced line live in the region, guarded by nothing more
    // than "at least one line was removed" — see the helper above for the full statement of what
    // that could not see.
    // (27-53, WR-03) THE FIXTURE IS BUILT BY THE SHARED SPLICE, AND THE SIBLING RELATIONSHIP IS
    // ASSERTED RATHER THAN CLAIMED. What used to stand where the two assertions below stand was a
    // comparison of two calls of a pure function on one unmutated array — see the helper's header
    // for why that could not fail and why it did not guard the pair it named.
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const { path: p, lines } = spliceClosingDelimiter(m);
    const strip = stripFencedBlockLines(lines);
    assertFenceStripPremise(strip, "the unterminated-region fixture");
    assertStripPartitionsInput(strip, lines, "the unterminated-region fixture");
    // THE PAIR, JOINED BY A CONSTRUCTION. The sibling case below writes THIS array raw; asserting
    // that an independently built mirror yields byte-identical splice output is what makes "the
    // same splice of the same source file" a measured property instead of a sentence.
    const siblingMirror = scratch(SAMPLE_ROLES);
    expect(runIn(siblingMirror).status).toBe(0);
    expect(
      spliceClosingDelimiter(siblingMirror).lines,
      "the two sibling fixtures must be the SAME splice of the SAME source file",
    ).toEqual(lines);
    writeFileSync(p, strip.kept.join("\n"));
    // (Plan 39-02) The adapter-spec derivation reads every role's frontmatter before the generator's
    // own parse, so the refusal is now that derivation's sentence, naming the same file.
    expectRefusal(m, "cannot read the frontmatter of role file");
    expectRefusal(m, "qe-e2e.md: ");
    expectRefusal(m, "is never closed by a `---` delimiter");
    // This case pins the UNTERMINATED diagnosis and NOT the fence one — asserted on the text, so a
    // fixture that silently began exercising the sibling's refusal fails here rather than passing on
    // the shared "is unreadable" prefix.
    const r = runIn(m);
    expect(out(r)).not.toContain("is absent or empty");
    expect(out(r)).not.toContain("carries the code-fence delimiter line");
  });

  it("IN-04 — the fixture's PREMISE is LOAD-BEARING: a fenced example carrying a column-0 delimiter is REFUSED by it (27-50, D-56 item 8)", () => {
    // The day this fires for real, the fixture above would have silently started pinning a different
    // refusal. Constructed here so the premise is proven capable of failing rather than asserted to
    // be, and constructed as the two shapes that actually threaten it.
    const withDelimiterInsideFence = [
      "---",
      "name: x",
      "---",
      "",
      "## Example",
      "```",
      "---",
      "a: b",
      "```",
      "",
      "tail",
    ];
    const strip = stripFencedBlockLines(withDelimiterInsideFence);
    // The block IS removed with its contents, so this premise holds on the STRIPPED text…
    expect(strip.blocksRemoved).toBe(1);
    expect(strip.linesRemoved).toBe(4);
    // …and the surviving line-2 `---` is a real delimiter of the document, which the premise names.
    expect(() =>
      assertFenceStripPremise(strip, "a constructed input"),
    ).toThrow(/no delimiter line may survive after line 0/);

    // The second threat: an UNBALANCED fence. The toggle swallows the tail, so the file written is
    // not the file the case believes it wrote.
    const unbalanced = ["---", "name: x", "```", "body", "more"];
    const open = stripFencedBlockLines(unbalanced);
    expect(open.unterminatedFence).toBe(true);
    expect(() => assertFenceStripPremise(open, "an unbalanced fence")).toThrow(
      /fences must be balanced/,
    );

    // And the third: a file carrying NO fence at all, where the fixture would be a silent no-op.
    const noFence = ["---", "name: x", "---", "body"];
    expect(() =>
      assertFenceStripPremise(stripFencedBlockLines(noFence), "no fence"),
    ).toThrow(/must really have carried a fenced block/);

    // Non-vacuity: the premise is a DISCRIMINATOR, not a refusal of everything. The shape the
    // unterminated-region case actually builds passes it.
    const good = ["---", "name: x", "", "## Example", "```", "prose", "```"];
    assertFenceStripPremise(stripFencedBlockLines(good), "the good shape");
  });

  it("WR-03 — the three replacement assertions are each PROVEN ABLE TO FAIL against a deliberately broken strip (27-53)", () => {
    // The assertion these replaced could not fail for ANY implementation. Replacing it with three
    // that also cannot fail would be the same defect with more words, so each is run against a
    // variant built to violate exactly one of them, and the variants are written as their own loops
    // rather than as mutations of the real result — a failure caused by tampering with the output
    // proves nothing about the implementation.
    const input = ["---", "name: x", "", "## Example", "```", "prose", "```", "tail"];

    // THE CONTROL FIRST: the real strip satisfies all three, so a red below is the variant's doing.
    assertStripPartitionsInput(
      stripFencedBlockLines(input),
      input,
      "the real strip",
    );

    // VARIANT 1 — a silent no-op: it never removes anything.
    const noOp = (lines: readonly string[]): FenceStrip => ({
      kept: [...lines],
      linesRemoved: 0,
      blocksRemoved: 0,
      unterminatedFence: false,
    });
    expect(() =>
      assertStripPartitionsInput(noOp(input), input, "variant 1"),
    ).toThrow(/really have removed lines/);

    // VARIANT 2 — it keeps the fence delimiter lines and accounts for them honestly, so ONLY the
    // survivor assertion may fire. That the partition assertion stays green here is the point: the
    // three properties are independent, not three spellings of one.
    const keepsDelimiters = (lines: readonly string[]): FenceStrip => {
      const kept: string[] = [];
      let inside = false;
      let blocksRemoved = 0;
      let linesRemoved = 0;
      for (const line of lines) {
        if (line.startsWith("```")) {
          if (!inside) blocksRemoved += 1;
          inside = !inside;
          kept.push(line); // the defect: the delimiter line survives
          continue;
        }
        if (inside) {
          linesRemoved += 1;
          continue;
        }
        kept.push(line);
      }
      return { kept, linesRemoved, blocksRemoved, unterminatedFence: inside };
    };
    expect(() =>
      assertStripPartitionsInput(keepsDelimiters(input), input, "variant 2"),
    ).toThrow(/no fence delimiter line may survive/);

    // VARIANT 3 — it drops one extra line after each closing fence and never accounts for it.
    const dropsAnExtraLine = (lines: readonly string[]): FenceStrip => {
      const kept: string[] = [];
      let inside = false;
      let blocksRemoved = 0;
      let linesRemoved = 0;
      let skipNext = false;
      for (const line of lines) {
        if (skipNext) {
          skipNext = false;
          continue; // the defect: dropped, and never counted
        }
        if (line.startsWith("```")) {
          if (!inside) blocksRemoved += 1;
          else skipNext = true;
          inside = !inside;
          linesRemoved += 1;
          continue;
        }
        if (inside) {
          linesRemoved += 1;
          continue;
        }
        kept.push(line);
      }
      return { kept, linesRemoved, blocksRemoved, unterminatedFence: inside };
    };
    expect(() =>
      assertStripPartitionsInput(dropsAnExtraLine(input), input, "variant 3"),
    ).toThrow(/must PARTITION its input/);

    // AND THE REASON VARIANT 3 IS DETECTABLE AT ALL, stated as a measurement rather than trusted.
    // A strip that DERIVES its removal count from `kept.length` satisfies the partition equality
    // identically — for the correct implementation and for the broken one alike. Same defect, same
    // input, derived accounting: the assertion goes green.
    const derivedAccounting = (lines: readonly string[]): FenceStrip => {
      const broken = dropsAnExtraLine(lines);
      return { ...broken, linesRemoved: lines.length - broken.kept.length };
    };
    expect(
      derivedAccounting(input).kept.length +
        derivedAccounting(input).linesRemoved,
      "the derived shape makes the partition equality an IDENTITY — this is why the real strip counts",
    ).toBe(input.length);

    // So the real strip's accounting is pinned ON THE SOURCE. A correct implementation is
    // behaviourally identical under both shapes, so nothing but the source can tell them apart.
    const src = readFileSync(
      join(ROOT, "scripts", "generate-role-adapters.test.ts"),
      "utf8",
    );
    const start = src.indexOf("function stripFencedBlockLines(");
    expect(
      start,
      "PREMISE — the pin must find the function it claims to read",
    ).toBeGreaterThan(0);

    // (27-60, IN-03 (a)) THE SLICE IS BOUNDED BY AN EXPLICIT MARKER, AND THE MARKER IS ASSERTED
    // BEFORE THE SLICE IS USED. The old bound was `indexOf("\n}")` — an assumption that no line in
    // the body begins at column 0 with a closing brace. True today; the day it stops being true the
    // body truncates and the POSITIVE assertion below fails saying "linesRemoved += 1 not found",
    // which sends a reader hunting for a deleted counter that is still there. A missing bound must
    // say it is a missing bound.
    const END_MARKER = "\n// ── end stripFencedBlockLines";
    const end = src.indexOf(END_MARKER, start);
    expect(
      end,
      `PREMISE — the stripFencedBlockLines body must be bounded by its own section rule \`${END_MARKER.trim()}\`; without it this pin does not know where the function ends and every assertion below is about an arbitrary slice`,
    ).toBeGreaterThan(start);
    const body = src.slice(start, end);

    // (27-60, IN-03) …AND THE SLICE IS ASSERTED TO **BE** THE FUNCTION BEFORE ANY NEGATIVE RUNS.
    // The discipline this phase has now applied three times: a `not.toContain` over a slice that is
    // not what it claims to be passes VACUOUSLY, and passing vacuously is indistinguishable from
    // passing correctly. Head, tail and no-overrun, so neither a truncated nor an over-long slice
    // can reach the negative.
    expect(body.startsWith("function stripFencedBlockLines(")).toBe(true);
    expect(
      body,
      "IDENTITY — the slice must reach the function's own return, or it is a prefix of it",
    ).toContain("unterminatedFence: inside,");
    expect(
      body.split("\nfunction ").length - 1,
      "IDENTITY — the slice must not overrun into a following top-level function",
    ).toBe(0);

    // (27-60, IN-03 (b)) THE NEGATIVE RUNS OVER **CODE** ONLY. The claim is about what the function
    // DOES, and a comment explaining why the derived shape is wrong is documentation — exactly the
    // documentation the block above this function carries. A gate that reds on it teaches an author
    // to delete the explanation, which this project records as the worse direction. This is the same
    // comment-versus-code confusion `codeLinesOf` was introduced to solve in frontmatter.test.ts,
    // twinned locally rather than imported, because a test importing another test's helper would
    // make the two files' pins a single point of failure.
    const codeOnly = body
      .split("\n")
      .filter((l) => !l.trimStart().startsWith("//"))
      .join("\n");
    expect(
      codeOnly,
      "stripFencedBlockLines must COUNT removals as it makes them, never derive them from kept.length — deriving turns the partition assertion into a second thing that cannot fail",
    ).not.toContain("lines.length - kept.length");
    expect(codeOnly).toContain("linesRemoved += 1");
    // The strip really is load-bearing: dropping comments must not have dropped the whole body.
    expect(
      codeOnly.length,
      "the comment strip must leave the function's CODE behind — a strip that eats everything makes the negative vacuous",
    ).toBeGreaterThan(200);
  });

  it("refuses a CODE FENCE inside the located frontmatter region as UNREADABLE — the lines are never deleted and a shorter value never reported (27-45, D-53, WR-02)", () => {
    // The discriminating sibling of the case above, and the whole of WR-02 at the aggregator level.
    // Delete the closing delimiter and LEAVE the body's fences in place: the region now runs into the
    // body and meets a column-0 fence. The pre-fix module deleted those lines and every line between
    // them, then reported whatever remained; this module refuses, names the fence line and names its
    // line number IN THE DOCUMENT (not in a stripped text the author cannot see).
    // (27-53, WR-03) BUILT BY THE SAME SHARED SPLICE the sibling above strips — one construction,
    // one place that believes anything about the closing delimiter's index.
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const { path: p, lines } = spliceClosingDelimiter(m);
    expect(lines.some((l) => l.startsWith("```"))).toBe(true);
    writeFileSync(p, lines.join("\n"));
    // (Plan 39-02) The adapter-spec derivation reads every role's frontmatter before the generator's
    // own parse, so the refusal is now that derivation's sentence, naming the same file.
    expectRefusal(m, "cannot read the frontmatter of role file");
    expectRefusal(m, "qe-e2e.md: ");
    expectRefusal(m, "carries the code-fence delimiter line");
    expectRefusal(
      m,
      "not a legal node in a top-level block mapping",
    );
    const r = runIn(m);
    // The failure arm, never the silent one: a truncated value is exactly what WR-02 was.
    expect(out(r)).not.toContain("is absent or empty");
  });

  it("refuses a kit with no coordinator role, rather than emitting a grantless adapter set", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    rmSync(join(m, "agent-factory", "roles", "orchestrator.md"));
    expectRefusal(m, 'expected exactly one role whose basename is "orchestrator.md"');
  });

  // ── (7) THE SECTION-EXTENT UNIFICATION, HELD ON BOTH AXES (plan 29-35, LANG-07 / WR-08) ──────
  //
  // This generator used to bound `## <heading>` with a private `new RegExp` lookahead over the whole
  // document. Plan 29-35 deleted it and asked `unfencedHeadingIndex` + `sectionEndIndex` instead.
  // Live reachability of the old defect over the committed kit was ZERO on both axes on the day of
  // the change (0 fenced level-two heading lines, 0 level-one headings inside a read section's old
  // extent, over 17 roles and 19 workflows), so every generated byte is unchanged — which means
  // nothing in the artifact distinguishes that change from a rename. These two cases are what does.
  //
  // EACH ONE FIRST ESTABLISHES THAT THE PRE-FIX GRAMMAR ANSWERS DIFFERENTLY. The control below is the
  // deleted pattern, reconstructed here and NOWHERE ELSE. Without that, a case asserting the correct
  // answer passes on a fix and on a coincidence alike, and this phase has recorded four rounds of
  // assertions that passed for the wrong reason.

  /**
   * THE HISTORICAL GRAMMAR — A FIXTURE, NOT A LIVE SECOND GRAMMAR.
   *
   * This is the exact pattern plan 29-35 DELETED from this generator. It is declared inside a test
   * file, called only by the two cases below, imported by nothing and exported to nothing. It exists
   * for one purpose: to show that the planted documents DISCRIMINATE — that the shipped path and the
   * grammar it replaced give different answers on them. Reading it as a live second opinion would be
   * the exact defect LANG-07 exists to delete; it is here as evidence that the defect was real.
   */
  const HISTORICAL_LOOKAHEAD_GRAMMAR = (
    text: string,
    heading: string,
  ): string | null => {
    const re = new RegExp(
      `^## ${heading}\\n([\\s\\S]*?)(?=\\n## |$(?![\\s\\S]))`,
      "m",
    );
    const m = text.match(re);
    return m ? m[1] : null;
  };

  it("a fenced level-two heading INSIDE the document does not steal the section — the FENCE axis", () => {
    const m = scratch(SAMPLE_ROLES);
    // CONTROL FIRST: the unplanted mirror produces the real description, so any movement below is
    // caused by the plant and not by the mirror.
    expect(runIn(m).status).toBe(0);
    const rolePath = join(m, "agent-factory", "roles", "qe-e2e.md");
    const original = readFileSync(rolePath, "utf8");
    expect(
      fmValue(readFileSync(join(agentsDir(m), "grugops-qe-e2e.md"), "utf8"), "description"),
    ).toBe('"Break the feature with tests and report the gaps. Use when: Need tests."');

    // THE PLANT: the role QUOTES its own `## One job` heading inside a fenced example, above the
    // real section. This is the WR-01 document — a role showing documentation, not declaring a
    // second section.
    const planted = original.replace(
      "# Role: QE/E2E\n",
      "# Role: QE/E2E\n\n```md\n## One job\nThis block is an EXAMPLE, not the section.\n```\n",
    );
    expect(planted, "the plant must really have been applied").not.toBe(original);
    writeFileSync(rolePath, planted);

    // THE DISCRIMINATION, BEFORE THE CLAIM: the deleted grammar matches the FENCED heading first and
    // captures the example, terminating at the real section's own heading.
    expect(
      HISTORICAL_LOOKAHEAD_GRAMMAR(planted, "One job"),
      "the deleted grammar must answer DIFFERENTLY on this document, or the case cannot fail",
    ).toEqual("This block is an EXAMPLE, not the section.\n```\n");

    // THE SHIPPED PATH, asserted as the exact emitted value — a literal, never a containment, because
    // a containment assertion is satisfied by a truncated capture that happens to include the
    // fragment.
    expect(runIn(m).status).toBe(0);
    const description = fmValue(
      readFileSync(join(agentsDir(m), "grugops-qe-e2e.md"), "utf8"),
      "description",
    );
    expect(description).toBe(
      '"Break the feature with tests and report the gaps. Use when: Need tests."',
    );
    // …and it is NOT what the deleted grammar would have shipped, stated as its own literal so the
    // bypass this case closes is on the record rather than merely excluded.
    expect(description).not.toBe(
      '"This block is an EXAMPLE, not the section. Use when: Need tests."',
    );
  });

  it("a level-ONE heading after the section CLOSES it — the LEVEL axis", () => {
    const m = scratch(SAMPLE_ROLES);
    expect(runIn(m).status).toBe(0);
    const rolePath = join(m, "agent-factory", "roles", "qe-e2e.md");
    const original = readFileSync(rolePath, "utf8");

    // THE PLANT: an EMPTY `## One job` followed immediately by a level-ONE heading with content.
    // The deleted terminator named level two only, so a `# ` heading did not close the section and
    // the capture ran on into the next top-level section — byte-for-byte the defect voice-model.ts
    // shipped at exit 0, which cost this phase plans 29-14 and 29-20 one module over.
    const planted = original.replace(
      "## One job\nBreak the feature with tests and report the gaps.\n",
      "## One job\n\n# Appendix\nThis paragraph belongs to the appendix, not to the role's one job.\n",
    );
    expect(planted, "the plant must really have been applied").not.toBe(original);
    writeFileSync(rolePath, planted);

    // THE DISCRIMINATION, BEFORE THE CLAIM: the deleted grammar walks straight past the level-one
    // heading and adopts the appendix, so it reports a NON-EMPTY body and this generator would have
    // exited 0 with `# Appendix` as the routing description.
    expect(
      HISTORICAL_LOOKAHEAD_GRAMMAR(planted, "One job"),
      "the deleted grammar must answer DIFFERENTLY on this document, or the case cannot fail",
    ).toEqual(
      "\n# Appendix\nThis paragraph belongs to the appendix, not to the role's one job.\n",
    );

    // THE SHIPPED PATH sees an EMPTY section, which is what it is, and fails closed by name.
    const r = runIn(m);
    expect(r.status).toBe(1);
    expect(out(r)).toContain(
      "qe-e2e.md: no `## One job` section — refusing to emit an adapter with an empty description",
    );
    // AND THE BYPASS IS NAMED: the description the deleted grammar would have shipped never appears.
    expect(out(r)).not.toContain("# Appendix");
  });

  // ── Live-tree hygiene — this file must never mutate the kit or the committed adapters ────────
  it("the live roles and adapter directories are untouched by this suite", () => {
    // A cheap structural assertion (counts + mtime-independent byte totals) that would trip if any
    // case above had written into the real tree instead of its scratch mirror.
    // (Plan 39-03, TIER-06) The counts are the kit authority's, not typed: ROLE_COUNT for the role
    // directory and the adapter-identity derivation for the adapter directory.
    const roles = readdirSync(LIVE_ROLES).filter((f) => f.endsWith(".md") && !f.startsWith("_"));
    expect(roles).toHaveLength(ROLE_COUNT);
    const adapters = readdirSync(LIVE_AGENTS).filter((f) => f.endsWith(".md"));
    expect(adapters).toHaveLength(listAgentAdapterNames(ROOT).length);
    for (const a of adapters) {
      expect(statSync(join(LIVE_AGENTS, a)).size).toBeGreaterThan(0);
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// THE `model:` EMIT (MODEL-01 / MODEL-02, phase 29.1 plan 29.1-01)
//
// The generator used to push the string `model: inherit` as a LITERAL. It now pushes the value
// `scripts/model-tiers.js` resolved for that role. Two facts have to hold at once, and only one of
// them is what a byte comparison against the committed adapters can see:
//
//   (1) THE ZERO-CONFIG BYTES DID NOT MOVE — with nothing configured the resolver answers
//       `inherit`, so the emitted line is the same seven bytes in the same slot. This is MODEL-01,
//       and scripts/adapter-byte-baseline.test.ts decides it against a frozen pre-phase commit.
//   (2) THE EMIT READS THE FIELD RATHER THAN A CONSTANT — which byte-identity CANNOT show, because
//       a generator that ignored the resolver entirely and kept its literal would satisfy (1)
//       perfectly. That is what the SUBSTITUTED-TWIN cases below are for: the mirror carries a
//       model-tiers twin that answers something other than `inherit`, and the emitted bytes have to
//       follow it.
//
// WHY A SUBSTITUTED TWIN RATHER THAN CALLING `render()` DIRECTLY. generate-role-adapters.js is
// top-level script code — importing it WRITES SEVENTEEN FILES and then calls process.exit — so
// `render` cannot be imported by a test at all. The mirror-spawn is the only way to observe its
// output, and it observes the SHIPPED path end to end rather than an exported fragment of it.
// Nothing here touches the live tree: the substitution is written into the scratch mirror's own
// scripts directory, over the copy `scratch()` placed there.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

/**
 * Overwrite the mirror's model-tiers twin with a stub whose resolution the case controls.
 *
 * THE REAL MODULE IS PRESERVED BESIDE IT AND RE-EXPORTED, and the stub overrides only the names it
 * means to control. Writing a whole hand-authored twin — which is what this helper did in plan
 * 29.1-01 — makes the stub a HAND-MAINTAINED COPY of the generator's import surface: the day the
 * generator imports one more name from model-tiers, every substituted-twin case dies at link time
 * with a module-resolution error that says nothing about what actually changed. An `export *` of the
 * preserved copy tracks that surface automatically, and an explicitly exported local name shadows
 * the star export, so the override still wins.
 */
function substituteResolver(m: string, body: string): void {
  const twin = join(m, "scripts", "model-tiers.js");
  const preserved = join(m, "scripts", "model-tiers.real.js");
  cpSync(twin, preserved);
  writeFileSync(twin, `export * from "./model-tiers.real.js";\n${body}`, "utf8");
}

// (Plan 39-02) The generator resolves through `resolveAdapterAssignments`, keyed by adapter stem, so
// that is the name the stubs override. Overriding `resolveModels` would no longer reach the emit: the
// real per-adapter resolver calls its own module-local binding.

/** A stub that RESOLVES every adapter to one alias (effort `inherit`, so no effort line moves). */
const resolverAnswering = (alias: string): string =>
  [
    "export function resolveAdapterAssignments(specs) {",
    "  const models = new Map();",
    "  const efforts = new Map();",
    "  for (const s of [...specs].map((x) => x.adapterStem).sort()) {",
    "    models.set(s, " + JSON.stringify(alias) + ");",
    '    efforts.set(s, "inherit");',
    "  }",
    "  return { ok: true, value: { models, efforts } };",
    "}",
    "",
  ].join("\n");

/** A stub that REFUSES, so the generator's fail-closed posture can be observed. */
const resolverRefusing = (reason: string): string =>
  [
    "export function resolveAdapterAssignments() {",
    "  return { ok: false, reason: " + JSON.stringify(reason) + " };",
    "}",
    "",
  ].join("\n");

/** Every line of the file that IS a top-level `model:` frontmatter key, counted over the whole file. */
const modelLines = (text: string): string[] =>
  text.split("\n").filter((l) => l.startsWith("model: "));

describe("generate-role-adapters.js — the resolved `model:` emit (plan 29.1-01)", () => {
  it("emits EXACTLY ONE `model:` line per adapter, after `tools:` and immediately before the closing fence", () => {
    const m = scratch(SAMPLE_ROLES);
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);

    const snap = snapshot(agentsDir(m));
    const names = Object.keys(snap);
    // The premise: the run really produced the adapters this case is about to judge.
    expect(names, "the generator wrote nothing, so the slot assertion below would be vacuous").toHaveLength(
      SAMPLE_ROLES.length,
    );

    const findings: string[] = [];
    for (const name of names) {
      const text = snap[name];
      const found = modelLines(text);
      if (found.length !== 1) {
        findings.push(`${name} — ${String(found.length)} \`model:\` line(s), expected exactly 1`);
        continue;
      }
      // THE SLOT, not merely the presence. The byte layout is what MODEL-01 pins, so the line has to
      // sit where the literal sat: last inside the frontmatter, directly beneath `tools:`.
      const fm = frontmatter(text).split("\n");
      if (!fm[fm.length - 1].startsWith("model: ")) {
        findings.push(`${name} — the \`model:\` line is not the last frontmatter line`);
      }
      if (!fm[fm.length - 2].startsWith("tools: ")) {
        findings.push(`${name} — the line above \`model:\` is not \`tools:\``);
      }
    }
    expect(findings, "the emitted `model:` line moved out of the slot the literal occupied").toEqual([]);
  });

  it("ZERO-CONFIG: every emitted adapter carries `model: inherit` — the bytes the literal produced", () => {
    const m = scratch(SAMPLE_ROLES);
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);

    const snap = snapshot(agentsDir(m));
    expect(Object.keys(snap)).toHaveLength(SAMPLE_ROLES.length);
    for (const [name, text] of Object.entries(snap)) {
      expect(modelLines(text), `${name}`).toEqual(["model: inherit"]);
      expect(fmValue(text, "model"), `${name}`).toBe("inherit");
    }
  });

  it("THE EMIT READS THE RESOLVED FIELD, not a constant — a twin answering `opus` moves the bytes", () => {
    // This is the case byte-identity cannot decide. A generator still holding its literal passes
    // every zero-config assertion above and fails here.
    const m = scratch(SAMPLE_ROLES);
    substituteResolver(m, resolverAnswering("opus"));
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);

    const snap = snapshot(agentsDir(m));
    expect(
      Object.keys(snap),
      "the substituted-resolver run produced no adapters, so nothing below was actually observed",
    ).toHaveLength(SAMPLE_ROLES.length);
    for (const [name, text] of Object.entries(snap)) {
      // EXACTLY `model: opus`, on its own line, exactly once — not merely "contains opus".
      expect(modelLines(text), `${name}`).toEqual(["model: opus"]);
      // …and still in its slot, so following the field cannot have cost the layout.
      const fm = frontmatter(text).split("\n");
      expect(fm[fm.length - 1], `${name}`).toBe("model: opus");
      expect(fm[fm.length - 2].startsWith("tools: "), `${name}`).toBe(true);
    }
  });

  it("A REFUSED resolution exits 1 carrying the reason and writes NOTHING (T-27-32)", () => {
    // The resolution is taken BEFORE the build-everything loop precisely so a refusal cannot leave a
    // partial adapter directory behind. That is the property this case pins.
    const m = scratch(SAMPLE_ROLES);
    const reason = "model-tiers: a deliberately planted refusal for the fail-closed case";
    substituteResolver(m, resolverRefusing(reason));

    const before = snapshot(agentsDir(m));
    expect(Object.keys(before), "the fixture must start with an EMPTY output directory").toEqual([]);

    const r = runIn(m);
    expect(r.status, out(r)).toBe(1);
    expect(out(r)).toContain(reason);
    // Byte-for-byte unchanged: no partial artifact, not even one file.
    expect(snapshot(agentsDir(m))).toEqual(before);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// THE CONFIGURATION IS RESOLVED ONCE, ABOVE THE BUILD LOOP (plan 29.1-03, T-27-32 / MODEL-04)
//
// The generator's posture is ALL-OR-NOTHING: a structural miss prints a finding and exits 1 having
// written nothing, so a partial or garbled adapter directory never ships. Reading a user-authored
// `models` block is a new way for a run to be refused, and where that refusal is RAISED is the whole
// question. `render()` runs inside `adapters.map()`, so a refusal raised there breaks the posture.
//
// THE PROOF IS THE FILESYSTEM, NOT THE EXIT CODE. An exit code says the process failed; it says
// nothing about what the process left behind. Every refusal case below captures a map of filename to
// sha256 BEFORE the refused run and compares it after, and it asserts its own premise first — a
// pre-run map that is empty makes "nothing changed" a vacuous pass, so the case throws rather than
// passing.
//
// THE RESOLVED PRESET IS ANNOUNCED. Every successful run prints the preset it resolved, so the
// resolution is an observable property of the RUN rather than an inference from the tree. That line
// is what scripts/adapters-freshness.ts asserts to hold D-04; both sites read the grammar out of
// scripts/model-tiers.js, which is why this file imports it rather than spelling it.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

/** Write a `models` block into the mirror's in-kit configuration location. */
function writeModelsConfig(m: string, models: unknown): void {
  const dir = join(m, "agent-factory", "config");
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, "factory.config.json"),
    `${JSON.stringify({ models }, null, 2)}\n`,
    "utf8",
  );
}

/**
 * Filename → sha256 of its bytes, over an output directory that may not exist.
 *
 * A DIGEST rather than the file text, because this map is the evidence for "nothing was written":
 * a hash names a changed file without the diff of a 1.5 KB adapter drowning the finding, and an
 * ABSENT directory is a legal input that answers with the empty map rather than throwing.
 */
function digestMap(dir: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!existsSync(dir)) return out;
  for (const rel of readdirSync(dir, { recursive: true, encoding: "utf8" }).sort()) {
    const p = join(dir, rel);
    if (!statSync(p).isFile()) continue;
    out[rel] = createHash("sha256").update(readFileSync(p)).digest("hex");
  }
  return out;
}

/**
 * Plant a `models` block into a POPULATED mirror, run, and assert all three facts at once: a
 * non-zero exit, the refusal text naming the offending member, and an output directory whose every
 * file is byte-unchanged.
 *
 * THE PREMISE IS ASSERTED BEFORE THE CLAIM. "Nothing changed in an empty directory" is true of every
 * implementation, correct or catastrophic, so an empty pre-run map THROWS here rather than passing.
 */
function expectConfigRefusal(models: unknown, needle: string): void {
  const m = scratch(SAMPLE_ROLES);
  const first = runIn(m);
  expect(first.status, out(first)).toBe(0);

  writeModelsConfig(m, models);

  const before = digestMap(agentsDir(m));
  if (Object.keys(before).length === 0) {
    throw new Error(
      "PREMISE: the pre-run digest map is EMPTY — a byte-unchanged assertion over an empty directory passes without observing anything",
    );
  }
  expect(
    Object.keys(before),
    "the populating run must have written one adapter per mirrored role",
  ).toHaveLength(SAMPLE_ROLES.length);

  const r = runIn(m);
  expect(r.status, out(r)).not.toBe(0);
  expect(out(r)).toContain(needle);
  expect(
    digestMap(agentsDir(m)),
    "T-27-32: the resolution is taken ABOVE the build loop, so a refused run must leave every adapter byte-for-byte unchanged",
  ).toEqual(before);
}

describe("generate-role-adapters.js — the `models` configuration is resolved above the build loop (plan 29.1-03)", () => {
  // ── The six refusal shapes. Each names a DIFFERENT member and prints a DIFFERENT sentence. ────
  it("refuses an ILLEGAL ALIAS for one role, naming the role, the value and the legal set", () => {
    expectConfigRefusal({ roles: { "qe-e2e": "gpt-4" } }, 'assigns role "qe-e2e" the value "gpt-4"');
  });

  it("refuses an UNKNOWN PRESET NAME, naming the value and the legal set", () => {
    expectConfigRefusal({ preset: "cost" }, "sets `models.preset` to \"cost\"");
  });

  it("refuses an UNKNOWN `roles` KEY, naming the key and the valid stem set", () => {
    expectConfigRefusal(
      { roles: { "qe-e2eee": "opus" } },
      "sets `models.roles` for \"qe-e2eee\"",
    );
  });

  it("refuses a NON-STRING alias, quoting the value it found rather than coercing it", () => {
    expectConfigRefusal({ roles: { "qe-e2e": 3 } }, 'assigns role "qe-e2e" the value 3');
  });

  it("refuses the EMPTY STRING as an alias — a blank is not a legal member of the closed set", () => {
    expectConfigRefusal({ roles: { "qe-e2e": "" } }, 'assigns role "qe-e2e" the value ""');
  });

  it("refuses `null` as an alias — distinct from an absent key, and never folded into it", () => {
    expectConfigRefusal({ roles: { "qe-e2e": null } }, 'assigns role "qe-e2e" the value null');
  });

  // ── Each of the six prints its OWN sentence: a shared blur would name no offender. ────────────
  it("the six refusals are six DISTINCT sentences, not one message with six causes", () => {
    const shapes: unknown[] = [
      { roles: { "qe-e2e": "gpt-4" } },
      { preset: "cost" },
      { roles: { "qe-e2eee": "opus" } },
      { roles: { "qe-e2e": 3 } },
      { roles: { "qe-e2e": "" } },
      { roles: { "qe-e2e": null } },
    ];
    const messages = shapes.map((models) => {
      const m = scratch(SAMPLE_ROLES);
      writeModelsConfig(m, models);
      const r = runIn(m);
      expect(r.status, out(r)).not.toBe(0);
      return out(r).trim();
    });
    expect(messages, "the premise: six shapes were actually run").toHaveLength(shapes.length);
    expect(
      new Set(messages).size,
      "each refusal must state its own fact — a shared sentence tells the author to go looking",
    ).toBe(shapes.length);
  });

  // ── The refusal happens before the directory is even created. ─────────────────────────────────
  it("a refused run does not CREATE the output directory that did not exist before it", () => {
    // The strongest form of "writes nothing": not merely unchanged files, but no directory at all.
    // Its premise is a CONTROL run — with nothing planted, the same removal is recreated — so
    // "absent afterwards" cannot pass for the trivial reason that the generator never gets that far.
    const control = scratch(SAMPLE_ROLES);
    rmSync(agentsDir(control), { recursive: true, force: true });
    const c = runIn(control);
    expect(c.status, out(c)).toBe(0);
    expect(
      existsSync(agentsDir(control)),
      "PREMISE: a clean run must RECREATE the removed output directory, or its later absence proves nothing",
    ).toBe(true);

    const m = scratch(SAMPLE_ROLES);
    rmSync(agentsDir(m), { recursive: true, force: true });
    writeModelsConfig(m, { preset: "cost" });
    const r = runIn(m);
    expect(r.status, out(r)).not.toBe(0);
    expect(existsSync(agentsDir(m))).toBe(false);
  });

  // ── The announced resolution. ─────────────────────────────────────────────────────────────────
  it("ZERO-CONFIG: exits 0, writes every adapter, and ANNOUNCES the resolved preset as `none`", () => {
    const m = scratch(SAMPLE_ROLES);
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    expect(Object.keys(digestMap(agentsDir(m)))).toHaveLength(SAMPLE_ROLES.length);
    expect(
      resolvedPresetsIn(r.stdout ?? ""),
      `the run must print exactly one "${RESOLVED_PRESET_PREFIX}" line — the D-04 pin scripts/adapters-freshness.ts asserts`,
    ).toEqual(["none"]);
  });

  it("A CONFIGURED PRESET: announces the preset it was given, and the emitted aliases follow it", () => {
    const m = scratch(SAMPLE_ROLES);
    writeModelsConfig(m, { preset: "tiered" });
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    expect(resolvedPresetsIn(r.stdout ?? "")).toEqual(["tiered"]);

    // The announcement is not decoration: the bytes moved with it. The coordinator sits on the
    // strong tier under `tiered`, and NOTHING may still read `inherit` under a non-`none` preset.
    const snap = snapshot(agentsDir(m));
    expect(Object.keys(snap)).toHaveLength(SAMPLE_ROLES.length);
    expect(fmValue(snap["grugops-orchestrator.md"], "model")).toBe("opus");
    const inherited = Object.entries(snap)
      .filter(([, text]) => fmValue(text, "model") === "inherit")
      .map(([name]) => name);
    expect(
      inherited,
      "under a configured preset no adapter may still carry the zero-config answer",
    ).toEqual([]);
  });

  it("the announcement follows the CONFIG, not a constant — `none` and `tiered` disagree", () => {
    // A generator that printed a hard-coded `none` would satisfy the zero-config case above and
    // every assertion the freshness gate makes. This is the pair that tells the two apart.
    const zero = scratch(SAMPLE_ROLES);
    const tiered = scratch(SAMPLE_ROLES);
    writeModelsConfig(tiered, { preset: "tiered" });
    const a = resolvedPresetsIn(runIn(zero).stdout ?? "");
    const b = resolvedPresetsIn(runIn(tiered).stdout ?? "");
    expect(a).toEqual(["none"]);
    expect(b).toEqual(["tiered"]);
    expect(a).not.toEqual(b);
  });

  it("a per-role OVERRIDE announces preset none AND an override count of 1 with two distinct aliases", () => {
    // THIS CASE USED TO CERTIFY THE BLIND SPOT (finding CR-01). Its former title was "…is announced
    // as `none`…", and its only announcement assertion was that the preset line read `none` while
    // `grugops-qe-e2e.md` emitted `haiku`. Both halves were true, and together they recorded
    // announcement-versus-emission divergence AS EXPECTED BEHAVIOUR — which is exactly the state
    // that let a configured regeneration be certified as the zero-config output.
    //
    // The preset assertion STAYS: the preset genuinely is `none` on this run, and the preset line
    // was never the line that was supposed to catch this. What is added is the assertion on the
    // line that IS: the resolution's own output.
    const m = scratch(SAMPLE_ROLES);
    writeModelsConfig(m, { roles: { "qe-e2e": "haiku" } });

    // ── THE FIXTURE'S OWN PREMISE, read back through the reader the generator uses. A typo in the
    // planted block would otherwise leave the run resolving zero overrides and this case passing
    // for a reason that has nothing to do with what it claims.
    const planted = readModelsConfig(m, SAMPLE_ROLES.map((f) => f.slice(0, -".md".length)));
    expect(planted.ok, planted.ok ? "" : planted.reason).toBe(true);
    if (!planted.ok) return;
    expect(planted.value.preset, "PREMISE: no preset key was planted").toBe("none");
    expect(planted.value.overrides.size, "PREMISE: exactly one override was planted").toBe(1);

    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    expect(resolvedPresetsIn(r.stdout ?? "")).toEqual(["none"]);
    expect(announcedAssignment(r), "one override, two distinct aliases").toEqual({
      roles: SAMPLE_ROLES.length,
      overrides: 1,
      aliases: ["haiku", "inherit"],
      // Plan 34-19 (D-24): every written adapter, by name, with the alias its bytes carry.
      byAdapter: writtenDial(agentsDir(m), "model"),
    });

    const snap = snapshot(agentsDir(m));
    expect(fmValue(snap["grugops-qe-e2e.md"], "model")).toBe("haiku");
    for (const [name, text] of Object.entries(snap)) {
      if (name === "grugops-qe-e2e.md") continue;
      expect(fmValue(text, "model"), name).toBe("inherit");
    }
  });

  it("TWO per-role OVERRIDES with NO preset key: the preset line says `none` and the assignment line says 2", () => {
    // THE CR-01 SHAPE ITSELF. This is the configuration the verifier planted into the freshness
    // gate's mirror: a `roles` block naming two roles and no `preset` key. The preset line
    // truthfully reads `none` — the zero-config answer — while the run emits two `opus` adapters.
    // The two lines DISAGREE, and that disagreement is what makes the defect visible to a gate.
    const m = scratch(SAMPLE_ROLES);
    writeModelsConfig(m, { roles: { orchestrator: "opus", "security-nfr": "opus" } });

    const planted = readModelsConfig(m, SAMPLE_ROLES.map((f) => f.slice(0, -".md".length)));
    expect(planted.ok, planted.ok ? "" : planted.reason).toBe(true);
    if (!planted.ok) return;
    expect(planted.value.preset, "PREMISE: no preset key was planted").toBe("none");
    expect(planted.value.overrides.size, "PREMISE: exactly two overrides were planted").toBe(2);

    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    expect(
      resolvedPresetsIn(r.stdout ?? ""),
      "the preset input genuinely IS `none` — which is why announcing it alone was half-blind",
    ).toEqual(["none"]);
    expect(announcedAssignment(r)).toEqual({
      roles: SAMPLE_ROLES.length,
      overrides: 2,
      aliases: ["inherit", "opus"],
      byAdapter: writtenDial(agentsDir(m), "model"),
    });

    // The announcement is not decoration: the bytes moved with it.
    const snap = snapshot(agentsDir(m));
    expect(fmValue(snap["grugops-orchestrator.md"], "model")).toBe("opus");
    expect(fmValue(snap["grugops-security-nfr.md"], "model")).toBe("opus");
  });

  it("ZERO-CONFIG: the assignment line announces the whole corpus, 0 overrides and only `inherit`", () => {
    // The shape the freshness gate asserts. Every number here is DERIVED from the run rather than
    // restated: the member count is the corpus the mirror carries, and the alias list is what the
    // adapters actually got.
    const m = scratch(SAMPLE_ROLES);
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    expect(announcedAssignment(r)).toEqual({
      roles: SAMPLE_ROLES.length,
      overrides: 0,
      aliases: ["inherit"],
      byAdapter: writtenDial(agentsDir(m), "model"),
    });

    const snap = snapshot(agentsDir(m));
    for (const [name, text] of Object.entries(snap)) {
      expect(fmValue(text, "model"), name).toBe("inherit");
    }
  });

  it("THE SHIPPED PRESET: 0 overrides, and the distinct-alias list carries the preset's two aliases", () => {
    // The third arm. A run under `tiered` sets no override at all — the tiers come from the table —
    // so an implementation that announced `overrides` as "how many adapters are not `inherit`"
    // would go red here rather than passing the two override cases above for the wrong reason.
    const m = scratch(SAMPLE_ROLES);
    writeModelsConfig(m, { preset: "tiered" });

    const planted = readModelsConfig(m, SAMPLE_ROLES.map((f) => f.slice(0, -".md".length)));
    expect(planted.ok, planted.ok ? "" : planted.reason).toBe(true);
    if (!planted.ok) return;
    expect(planted.value.preset, "PREMISE: the tiered preset was planted").toBe("tiered");
    expect(planted.value.overrides.size, "PREMISE: no override was planted").toBe(0);

    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    expect(resolvedPresetsIn(r.stdout ?? "")).toEqual(["tiered"]);
    const announced = announcedAssignment(r);
    expect(announced.roles).toBe(SAMPLE_ROLES.length);
    expect(announced.overrides).toBe(0);
    // Derived from the EMITTED bytes rather than written out, so the case cannot pin a tier map it
    // did not observe. `tiered` reaches for two of the three aliases (D-09 assigns no `haiku`).
    const snap = snapshot(agentsDir(m));
    const emitted = [
      ...new Set(Object.values(snap).map((t) => fmValue(t, "model") ?? "")),
    ].sort();
    expect(announced.aliases).toEqual(emitted);
    expect(announced.aliases, "the shipped preset reaches for two aliases").toHaveLength(2);
    expect(announced.aliases).not.toContain("inherit");
  });

  it("the generator's own OUT_DIR is still a fixed literal — no argv and no env on that path", () => {
    // T-29.1-01 / T-27-28, asserted on the COMMITTED source rather than by reading it once. The
    // config reader introduced a new untrusted input; the path surface must not have moved with it.
    const src = readFileSync(GEN_JS, "utf8");
    const outDirLines = src.split("\n").filter((l) => l.includes("const OUT_DIR"));
    expect(outDirLines, "OUT_DIR must be assigned exactly once").toHaveLength(1);
    expect(outDirLines[0]).toContain("join(ROOT,");
    expect(outDirLines[0]).not.toContain("process.argv");
    expect(outDirLines[0]).not.toContain("process.env");
    // And the whole module takes no output flag and reads no environment variable at all.
    expect(src).not.toContain("process.argv");
    expect(src).not.toContain("process.env");
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// THE `effort:` EMIT (plan 34-01, D-02, D-04, D-06)
//
// `models.effort` is read by the one reader (`readModelsConfig`), resolved by `resolveEfforts` above
// the build loop, and emitted as one `effort:` line directly after `model:` — and ONLY when the
// resolved level is not `inherit`, so a zero-config mirror emits no such line anywhere. Every
// expectation below is derived: the adapter set from the mirrored roles, the `tiered` split from the
// imported TIERED table. No stem-to-level list is typed here.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

/** Every line of the file that IS a top-level `effort:` frontmatter key, counted over the whole file. */
const effortLines = (text: string): string[] =>
  text.split("\n").filter((l) => l.startsWith("effort: "));

/** The role stem an emitted adapter filename belongs to: `grugops-<stem>.md`. */
const adapterStem = (name: string): string => name.slice("grugops-".length, -".md".length);

describe("generate-role-adapters.js — the resolved `effort:` emit (plan 34-01)", () => {
  it("(a) ZERO-CONFIG: no adapter carries an `effort:` line, and one adapter is written per mirrored role", () => {
    const m = scratch(SAMPLE_ROLES);
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);

    const snap = snapshot(agentsDir(m));
    expect(
      Object.keys(snap),
      "PREMISE: the run must have written one adapter per mirrored role, or 'no effort line' is vacuous",
    ).toHaveLength(SAMPLE_ROLES.length);
    const carrying = Object.entries(snap)
      .filter(([, text]) => effortLines(text).length > 0)
      .map(([name]) => name);
    expect(carrying, "an `inherit` effort must emit NO line (D-06)").toEqual([]);
  });

  it("(b) a `models.effort.roles` override reaches exactly ONE adapter, on the line directly after `model:`", () => {
    const m = scratch(SAMPLE_ROLES);
    const victim = SAMPLE_ROLES[0].slice(0, -".md".length);
    writeModelsConfig(m, { effort: { roles: { [victim]: "max" } } });
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);

    const snap = snapshot(agentsDir(m));
    expect(Object.keys(snap)).toHaveLength(SAMPLE_ROLES.length);
    const victimFile = `grugops-${victim}.md`;
    expect(Object.keys(snap), "PREMISE: the configured role's adapter must exist").toContain(victimFile);

    const findings: string[] = [];
    for (const [name, text] of Object.entries(snap)) {
      const found = effortLines(text);
      if (name !== victimFile) {
        if (found.length !== 0) findings.push(`${name} — carries ${found.join(" | ")}, expected none`);
        continue;
      }
      if (found.length !== 1 || found[0] !== "effort: max") {
        findings.push(`${name} — effort lines [${found.join(" | ")}], expected exactly ["effort: max"]`);
        continue;
      }
      const fm = frontmatter(text).split("\n");
      const at = fm.indexOf("effort: max");
      if (at < 1 || !fm[at - 1].startsWith("model: ")) {
        findings.push(`${name} — the \`effort:\` line is not directly after the \`model:\` line`);
      }
      if (at !== fm.length - 1) {
        findings.push(`${name} — the \`effort:\` line is not the last frontmatter line`);
      }
    }
    expect(findings).toEqual([]);
  });

  it("(c) the `tiered` effort preset gives EVERY adapter one `effort:` line computed from TIERED's alias column", () => {
    const m = scratch(SAMPLE_ROLES);
    writeModelsConfig(m, { effort: { preset: "tiered" } });
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);

    const snap = snapshot(agentsDir(m));
    expect(Object.keys(snap)).toHaveLength(SAMPLE_ROLES.length);

    const findings: string[] = [];
    for (const [name, text] of Object.entries(snap)) {
      const stem = adapterStem(name);
      const row = TIERED.find((t) => t.stem === stem);
      if (row === undefined) {
        findings.push(`${name} — no TIERED row for "${stem}", so no expectation can be derived`);
        continue;
      }
      // D-04, computed from the table rather than typed: a judgment role (model `opus`) is `high`,
      // every other role is `medium`.
      const expected = row.alias === "opus" ? "high" : "medium";
      const found = effortLines(text);
      if (found.length !== 1 || found[0] !== `effort: ${expected}`) {
        findings.push(`${name} — effort lines [${found.join(" | ")}], expected exactly ["effort: ${expected}"]`);
      }
    }
    expect(findings).toEqual([]);
  });
});

/**
 * The ONE effort assignment the run announced, or a throw naming why there is not exactly one.
 * Read through the grammar's own reader; zero, two, or a refused payload all throw.
 */
function announcedEffortAssignment(r: SpawnSyncReturns<string>): ResolvedEffortAssignment {
  const results = resolvedEffortAssignmentsIn(r.stdout ?? "");
  if (results.length !== 1) {
    throw new Error(
      `expected exactly ONE resolved effort assignment line, found ${String(results.length)} in:\n${out(r)}`,
    );
  }
  if (!results[0].ok) throw new Error(results[0].reason);
  return results[0].value;
}

describe("generate-role-adapters.js — the effort resolution is ANNOUNCED (plan 34-03, D-06)", () => {
  it("ZERO-CONFIG: announces effort preset `none` and an assignment over every mirrored role with 0 overrides and only `inherit`", () => {
    const m = scratch(SAMPLE_ROLES);
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);

    expect(resolvedEffortPresetsIn(r.stdout)).toEqual(["none"]);
    const a = announcedEffortAssignment(r);
    expect(a.roles, "the announced count must equal the adapters the run wrote").toBe(
      Object.keys(snapshot(agentsDir(m))).length,
    );
    expect(a.roles).toBe(SAMPLE_ROLES.length);
    expect(a.overrides).toBe(0);
    expect(a.levels).toEqual(["inherit"]);
    // Plan 34-19 (D-24): every written adapter, by name, at `inherit`.
    expect(a.byAdapter).toEqual(writtenDial(agentsDir(m), "effort"));
    expect(new Set(Object.values(a.byAdapter))).toEqual(new Set(["inherit"]));
  });

  it("an effort-only `roles` override announces effort preset `none`, 1 override, and levels `inherit` and `max`", () => {
    const m = scratch(SAMPLE_ROLES);
    const victim = SAMPLE_ROLES[0].slice(0, -".md".length);
    writeModelsConfig(m, { effort: { roles: { [victim]: "max" } } });
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);

    // The preset line alone reads exactly as it does under zero config — the CR-01 shape — so the
    // assignment line is what tells the two runs apart.
    expect(resolvedEffortPresetsIn(r.stdout)).toEqual(["none"]);
    const a = announcedEffortAssignment(r);
    expect(a.roles).toBe(SAMPLE_ROLES.length);
    expect(a.overrides).toBe(1);
    expect(a.levels).toEqual(["inherit", "max"]);
    // The MODEL announcements are untouched by an effort-only config.
    expect(resolvedPresetsIn(r.stdout)).toEqual(["none"]);
    expect(announcedAssignment(r).overrides).toBe(0);
    expect(announcedAssignment(r).aliases).toEqual(["inherit"]);
  });

  // ── THE PER-ADAPTER MAP (plan 34-19, D-24) ──────────────────────────────────────────────────
  //
  // Both announcements carry `byAdapter`: the value the generator resolved for each adapter it
  // wrote, keyed by the ADAPTER NAME (the written file's name without `.md`). The expectation below
  // is built from two independent sources: its KEYS from the files the run wrote, and its VALUES from
  // the resolver run over the mirrored stems with the planted configuration. Neither comes from the
  // announcement under test, and neither comes from the bytes' dial lines.

  /** The expected per-adapter map: keys from the written files, values from the resolution by stem. */
  function expectedByAdapter(m: string, resolved: ReadonlyMap<string, string>): Record<string, string> {
    const expected: Record<string, string> = {};
    for (const f of Object.keys(snapshot(agentsDir(m)))) {
      const value = resolved.get(adapterStem(f));
      if (value === undefined) throw new Error(`no resolved value for the written adapter ${f}`);
      expected[f.slice(0, -".md".length)] = value;
    }
    return expected;
  }

  it("CONFIGURED effort (tiered plus one override): the effort announcement states each written adapter's level, keyed by adapter name", () => {
    const m = scratch(SAMPLE_ROLES);
    const stems = SAMPLE_ROLES.map((f) => f.slice(0, -".md".length));
    const tiered = resolveEfforts(stems, { preset: "tiered" });
    if (!tiered.ok) throw new Error(tiered.reason);
    // The override goes to a stem whose tiered level is not `max`, so it is visible.
    const victim = stems.find((s) => tiered.value.get(s) !== "max");
    if (victim === undefined) throw new Error("no mirrored stem resolves to a level other than max");
    writeModelsConfig(m, { effort: { preset: "tiered", roles: { [victim]: "max" } } });
    const expected = resolveEfforts(stems, { preset: "tiered", overrides: new Map([[victim, "max" as const]]) });
    if (!expected.ok) throw new Error(expected.reason);
    // PREMISE: the configured resolution is not the zero-config one, and it uses more than one level,
    // so a map built from anything but the resolution disagrees with it somewhere.
    expect(new Set(expected.value.values()).size).toBeGreaterThan(1);

    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    const a = announcedEffortAssignment(r);
    expect(a.byAdapter, "announced levels per adapter").toEqual(expectedByAdapter(m, expected.value));
    // ...and the announcement agrees with the bytes the run wrote, member by member.
    expect(a.byAdapter).toEqual(writtenDial(agentsDir(m), "effort"));
    expect(a.overrides).toBe(1);
  });

  it("CONFIGURED model and effort (both tiered): each byAdapter's keys are exactly the written adapter names, for both dials", () => {
    const m = scratch(SAMPLE_ROLES);
    const stems = SAMPLE_ROLES.map((f) => f.slice(0, -".md".length));
    writeModelsConfig(m, { preset: "tiered", effort: { preset: "tiered" } });
    const models = resolveModels(stems, { preset: "tiered" });
    if (!models.ok) throw new Error(models.reason);
    const efforts = resolveEfforts(stems, { preset: "tiered" });
    if (!efforts.ok) throw new Error(efforts.reason);

    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    const written = Object.keys(snapshot(agentsDir(m)))
      .map((f) => f.slice(0, -".md".length))
      .sort();
    // PREMISE: one adapter per mirrored role, or "keys equal the written names" is vacuous.
    expect(written).toHaveLength(SAMPLE_ROLES.length);
    const model = announcedAssignment(r);
    const effort = announcedEffortAssignment(r);
    expect(Object.keys(model.byAdapter).sort(), "model byAdapter keys = the written adapter names").toEqual(written);
    expect(Object.keys(effort.byAdapter).sort(), "effort byAdapter keys = the written adapter names").toEqual(written);
    expect(model.byAdapter).toEqual(expectedByAdapter(m, models.value));
    expect(effort.byAdapter).toEqual(expectedByAdapter(m, efforts.value));
    expect(model.byAdapter).toEqual(writtenDial(agentsDir(m), "model"));
    expect(effort.byAdapter).toEqual(writtenDial(agentsDir(m), "effort"));
  });
});

describe("generate-role-adapters.js — the MODEL preset `tiered` leaves effort alone (plan 34-03, D-05)", () => {
  it("a mirror under `{\"models\":{\"preset\":\"tiered\"}}` emits the tiered `model:` lines and ZERO `effort:` lines", () => {
    const m = scratch(SAMPLE_ROLES);
    writeModelsConfig(m, { preset: "tiered" });
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);

    const snap = snapshot(agentsDir(m));
    expect(
      Object.keys(snap),
      "PREMISE: one adapter per mirrored role, or 'zero effort lines' is vacuous",
    ).toHaveLength(SAMPLE_ROLES.length);

    const findings: string[] = [];
    let tieredModelLines = 0;
    for (const [name, text] of Object.entries(snap)) {
      const stem = adapterStem(name);
      const row = TIERED.find((t) => t.stem === stem);
      if (row === undefined) {
        findings.push(`${name} — no TIERED row for "${stem}", so no expectation can be derived`);
        continue;
      }
      // The model preset DID apply: the tiered alias, taken from the imported table.
      const models = modelLines(text);
      if (models.length !== 1 || models[0] !== `model: ${row.alias}`) {
        findings.push(`${name} — model lines [${models.join(" | ")}], expected ["model: ${row.alias}"]`);
      } else {
        tieredModelLines += 1;
      }
      // …and it changed no effort (D-05).
      const efforts = effortLines(text);
      if (efforts.length !== 0) findings.push(`${name} — carries ${efforts.join(" | ")}, expected none`);
    }
    expect(findings).toEqual([]);
    expect(tieredModelLines).toBe(SAMPLE_ROLES.length);

    // The announcements agree: the model preset is `tiered`, the effort resolution is zero-config.
    expect(resolvedPresetsIn(r.stdout)).toEqual(["tiered"]);
    expect(resolvedEffortPresetsIn(r.stdout)).toEqual(["none"]);
    const a = announcedEffortAssignment(r);
    expect(a.overrides).toBe(0);
    expect(a.levels).toEqual(["inherit"]);
  });
});

describe("generate-role-adapters.js — an illegal `models.effort` is refused above the build loop (plan 34-01, D-03)", () => {
  // The stem is taken from the mirrored role list, never typed.
  const stem = (): string => SAMPLE_ROLES[2].slice(0, -".md".length);

  it("refuses an ILLEGAL effort LEVEL, naming the value, and leaves every adapter byte-unchanged", () => {
    expectConfigRefusal(
      { effort: { roles: { [stem()]: "ultra" } } },
      `assigns role "${stem()}" the effort level "ultra"`,
    );
  });

  it("refuses an UNKNOWN effort KEY by name, and leaves every adapter byte-unchanged", () => {
    expectConfigRefusal({ effort: { presets: "tiered" } }, "sets `models.effort.presets`, which is not a key");
  });

  it("refuses a DEGENERATE effort block by its shape, and leaves every adapter byte-unchanged", () => {
    expectConfigRefusal({ effort: null }, "the `models.effort` key in");
  });

  it("refuses an ILLEGAL effort PRESET, and leaves every adapter byte-unchanged", () => {
    expectConfigRefusal({ effort: { preset: "Tiered" } }, 'sets `models.effort.preset` to "Tiered"');
  });
});

// ---------------------------------------------------------------------------
// 33-28 K4/K5/K6 — the `admit` capability token: the coordinator's grant carries the sanctioned
// admission route on the spawn path, through the generator, with every moved pin derived
// ---------------------------------------------------------------------------
//
// 33-DIAGNOSIS § 1.3 (i): on the `--agent` path the session's tool list is exactly the adapter's
// `tools:` line (round-1 init frame B:11 listed seven), so the plugin's MCP admission tool
// `mcp__plugin_grugops_grugops__propose_note` (A:11) was absent by construction of the grant. The
// human's direction (WINDOWS.md row 255) is to carry it in the grant. CLAUDE.md single-source: the
// adapter is generated, so the grant flows from a capability token the ROLE declares through the
// generator's closed vocabulary — never from a hand edit of the generated file.
//
// ON THE BASE (before the token existed) K4's scratch run refused:
//   `orchestrator.md: capability token "admit" is outside the closed vocabulary (read, edit, shell,
//    web, plan) — see agent-factory/packaging/subagent.frontmatter.md`
// — that sentence is the RED this case was written against.

// The platform's scoped name for the plugin's bundled server, read from the ROUND-1 INIT FRAME at
// its held commit rather than typed: the spelling under test is the platform's, and a typed copy
// would go on matching itself after the platform's moved. Bounded, as every spawn in this tree is.
const HELD_SHA = "c7be6d0d";
const HELD_A = ".planning/phases/33-live-capture-windows-portability/33-CAPTURE-A.jsonl";
function scopedAdmissionToolFromInitFrame(): string {
  const r = spawnSync("git", ["show", `${HELD_SHA}:${HELD_A}`], {
    cwd: ROOT,
    encoding: "utf8",
    input: "",
    maxBuffer: 64 * 1024 * 1024,
    timeout: 60_000,
  });
  if (r.status !== 0 || !r.stdout) {
    throw new Error(`git cannot show the held capture A: ${(r.stderr ?? "").trim()}`);
  }
  const init = JSON.parse(r.stdout.split("\n")[10] as string) as { type: string; subtype?: string; tools: string[] };
  if (init.type !== "system" || init.subtype !== "init") {
    throw new Error(`A:11 is not the system/init frame (type=${init.type} subtype=${String(init.subtype)})`);
  }
  const names = init.tools.filter((t) => /^mcp__.*grugops.*propose_note$/.test(t));
  if (names.length !== 1) {
    throw new Error(`A:11 lists ${names.length} grugops propose_note tool name(s), expected exactly 1: ${names.join(", ")}`);
  }
  return names[0] as string;
}

// The plain (non-grant) tools on a `tools:` line: the scoped `Agent(...)` group removed, the rest
// split on the comma the document wrote. Reads an ADMITTED value only.
function plainTools(toolsValue: string): string[] {
  return toolsValue
    .replace(/\bAgent\([^)]*\),?\s*/, "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s !== "");
}

describe("33-28 K4/K5/K6 — the `admit` capability token flows from the role through the generator into the coordinator's grant", () => {
  it("K4: a role declaring `admit` renders the scoped MCP admission tool LAST, once, in vocabulary order — and `admit read` renders the same bytes as `read admit`", () => {
    const scoped = scopedAdmissionToolFromInitFrame();

    // (a) The coordinator declaring `read edit shell admit`.
    const m = scratch(SAMPLE_ROLES);
    const p = join(m, "agent-factory", "roles", "orchestrator.md");
    const before = readFileSync(p, "utf8");
    expect(before).toContain("capabilities: read edit shell");
    writeFileSync(p, before.replace(/^capabilities: .*$/m, "capabilities: read edit shell admit"));
    const r = runIn(m);
    expect(r.status, `the generator refused a role declaring \`admit\`:\n${out(r)}`).toBe(0);
    const text = readFileSync(join(agentsDir(m), "grugops-orchestrator.md"), "utf8");
    const tools = fmValue(text, "tools") ?? "";
    const plain = plainTools(tools);
    // The built-ins first, in the table's order, then the admit token's tools — and nothing after.
    expect(plain).toEqual(["Read", "Grep", "Glob", "Edit", "Write", "Bash", scoped]);
    expect(tools.split(scoped).length - 1, "the scoped tool is emitted exactly once").toBe(1);
    // The grant itself did not move: the spawn derivation reads only the Agent(...) list.
    expect(grantNames(text)).toHaveLength(SAMPLE_ROLES.length - 1);

    // (b) Declaration order cannot change the bytes: `admit read` == `read admit`.
    const m2 = scratch(SAMPLE_ROLES);
    const p2 = join(m2, "agent-factory", "roles", "orchestrator.md");
    writeFileSync(p2, readFileSync(p2, "utf8").replace(/^capabilities: .*$/m, "capabilities: admit read"));
    expect(runIn(m2).status).toBe(0);
    const t2 = fmValue(readFileSync(join(agentsDir(m2), "grugops-orchestrator.md"), "utf8"), "tools") ?? "";
    const m3 = scratch(SAMPLE_ROLES);
    const p3 = join(m3, "agent-factory", "roles", "orchestrator.md");
    writeFileSync(p3, readFileSync(p3, "utf8").replace(/^capabilities: .*$/m, "capabilities: read admit"));
    expect(runIn(m3).status).toBe(0);
    const t3 = fmValue(readFileSync(join(agentsDir(m3), "grugops-orchestrator.md"), "utf8"), "tools") ?? "";
    expect(t2).toBe(t3);
    expect(plainTools(t2)).toEqual(["Read", "Grep", "Glob", scoped]);

    // (c) A non-coordinator declaring `admit` also renders it last — the token is not special-cased
    // to the coordinator by the generator; the ROLE FILES are where only the coordinator declares it.
    const m4 = scratch(SAMPLE_ROLES);
    const p4 = join(m4, "agent-factory", "roles", "qe-e2e.md");
    writeFileSync(p4, readFileSync(p4, "utf8").replace(/^capabilities: .*$/m, "capabilities: admit shell"));
    expect(runIn(m4).status).toBe(0);
    const t4 = fmValue(readFileSync(join(agentsDir(m4), "grugops-qe-e2e.md"), "utf8"), "tools") ?? "";
    expect(t4).toBe(`Bash, ${scoped}`);
  });

  it("K5: the regenerated live coordinator adapter admits under the canonical form; its enumerated names are the sixteen roles; its plain tools end in the scoped MCP name; deriveGrant over a scratch install agrees and census = grant + 1", () => {
    const scoped = scopedAdmissionToolFromInitFrame();
    const live = readFileSync(join(LIVE_AGENTS, "grugops-orchestrator.md"), "utf8");
    const a = admit(live);
    expect(a.ok, `the live coordinator adapter is REFUSED by the canonical-form reader: ${a.ok ? "" : `[${a.code}] ${a.reason}`}`).toBe(true);
    if (!a.ok) return;

    // The grant names, DERIVED from the adapter-identity derivation (every adapter except the
    // coordinator's), never typed and never rebuilt from role file names (plan 39-02). The count is
    // the derivation's own length less the one coordinator (plan 39-03, TIER-06), so the filter is
    // proven to remove exactly one name.
    const expectedGrant = listAgentAdapterNames(ROOT)
      .filter((n) => n !== "grugops-orchestrator")
      .sort();
    expect(expectedGrant).toHaveLength(listAgentAdapterNames(ROOT).length - 1);
    expect(admittedGrantedNames(a.value)).toEqual(expectedGrant);

    const values = admittedGrantValues(a.value);
    expect(values).toHaveLength(1);
    const plain = plainTools(values[0] as string);
    expect(plain[plain.length - 1]).toBe(scoped);
    expect(plain.filter((t) => t === scoped)).toHaveLength(1);
    expect(plain.slice(0, -1)).toEqual(["Read", "Grep", "Glob", "Edit", "Write", "Bash"]);

    // The runner's own derivation over a SCRATCH INSTALL — the precheck's idiom: an isolated target
    // and an isolated kit home, the committed installer, nothing outside them written.
    // 2026-11-28, plan 46-03 (D-14): the target is a repository (makeRepoDir), since install refuses one outside every
    // work tree; deriveGrant reads the installed adapters, never the target's whole tree.
    const target = makeRepoDir("grugops-33-28-target-");
    const home = mkdtempSync(join(tmpdir(), "grugops-33-28-home-"));
    tmpDirs.push(target, home);
    const r = spawnSync("node", [join(ROOT, "install", "install.js"), "--target", target, "--yes", ...HOST_TOOLS.map(agentFlag)], {
      cwd: ROOT,
      encoding: "utf8",
      input: "",
      timeout: 120_000,
      // Plan 47-11 (D-25): every agent is named, Pi included, so the seeded Pi agent directory declares pi-subagents.
      env: { ...process.env, ...piSubagentsEnv(), GRUGOPS_HOME: home },
    });
    expect(r.status, `the scratch install did not complete:\n${out(r)}`).toBe(0);
    const derived = deriveGrant(target);
    expect(derived.reasons).toEqual([]);
    expect(derived.granted).toEqual(expectedGrant);
    expect(derived.coordinator).toBe("grugops-orchestrator");
    expect(derived.adapterNames).toHaveLength(derived.granted.length + 1);
    // And the installed coordinator adapter's GRANT is the committed one's: the installer spawns the
    // same generator, so a checkout and a target agree on the `tools:` line by construction. (The
    // body is not byte-identical — the installer restates the provenance banner and materializes
    // the kit path — so the comparison is over the admitted grant value, which is what a session's
    // tool list is built from.)
    const installed = admit(readFileSync(join(target, ".claude", "agents", "grugops-orchestrator.md"), "utf8"));
    expect(installed.ok, `the installed coordinator adapter is REFUSED: ${installed.ok ? "" : `[${installed.code}] ${installed.reason}`}`).toBe(true);
    if (!installed.ok) return;
    expect(admittedGrantValues(installed.value)).toEqual(values);
    expect(admittedGrantedNames(installed.value)).toEqual(expectedGrant);
  });

  it("K6: the coordinator is the ONLY adapter carrying an MCP tool, and a full-corpus regeneration reproduces every live adapter byte for byte", () => {
    const scoped = scopedAdmissionToolFromInitFrame();
    const files = readdirSync(LIVE_AGENTS).filter((f) => f.endsWith(".md")).sort();
    expect(files).toHaveLength(listAgentAdapterNames(ROOT).length);
    const carriers = files.filter((f) => readFileSync(join(LIVE_AGENTS, f), "utf8").includes(scoped));
    expect(carriers).toEqual(["grugops-orchestrator.md"]);
    for (const f of files) {
      if (f === "grugops-orchestrator.md") continue;
      const tools = fmValue(readFileSync(join(LIVE_AGENTS, f), "utf8"), "tools") ?? "";
      expect(tools, `${f} tools line carries an MCP tool`).not.toMatch(/\bmcp__/);
    }

    // Every live role into one scratch mirror; the generator's output there must equal the live
    // adapter directory file for file — the adapters-freshness property, asserted in-process.
    const allRoles = readdirSync(LIVE_ROLES).filter((f) => f.endsWith(".md") && !f.startsWith("_"));
    expect(allRoles).toHaveLength(ROLE_COUNT);
    const m = scratch(allRoles);
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    const regenerated = readdirSync(agentsDir(m)).filter((f) => f.endsWith(".md")).sort();
    expect(regenerated).toEqual(files);
    const differing = files.filter(
      (f) => readFileSync(join(agentsDir(m), f), "utf8") !== readFileSync(join(LIVE_AGENTS, f), "utf8"),
    );
    expect(differing, "live adapter(s) differ from what the committed generator renders").toEqual([]);
  });
});

// ── Engineer levels: one role, several adapters (plan 39-02, TIER-02, TIER-06; D-13, D-14) ──────
//
// A mirror whose software-engineer.md declares `levels:` must regenerate one adapter per level, with
// no base adapter, each carrying its D-14 zero-config pin, the level in its description and body,
// and a place in the coordinator's grant. The model and effort values are written here as test
// LITERALS on purpose: they are the D-14 decision, and reading them back from the LEVELS table would
// make this case agree with whatever the table says.

/** The live software-engineer.md, which declares its levels (plan 39-07). */
const LEVELED_ROLE = "software-engineer.md";

/**
 * The sample mirror plus software-engineer.md, whose `levels:` line is set to `<value>`. The live
 * file declares `levels: junior mid senior` (plan 39-07), so the line is replaced rather than added.
 */
function levelsScratch(value = "junior mid senior"): string {
  const m = scratch([...SAMPLE_ROLES, LEVELED_ROLE]);
  const p = join(m, "agent-factory", "roles", LEVELED_ROLE);
  const text = readFileSync(p, "utf8");
  const next = text.replace(/^levels: .*$/m, `levels: ${value}`);
  if (!/^levels: .*$/m.test(text)) {
    throw new Error("PREMISE: the live software-engineer.md carries a `levels:` line to set");
  }
  writeFileSync(p, next, "utf8");
  return m;
}

/** The sample mirror plus software-engineer.md with its `levels:` line removed: the unleveled role. */
function unleveledScratch(): string {
  const m = scratch([...SAMPLE_ROLES, LEVELED_ROLE]);
  const p = join(m, "agent-factory", "roles", LEVELED_ROLE);
  const text = readFileSync(p, "utf8");
  const next = text.replace(/^levels: .*\n/m, "");
  if (next === text) throw new Error("PREMISE: the live software-engineer.md carries a `levels:` line to remove");
  writeFileSync(p, next, "utf8");
  return m;
}

// The D-14 level pins as literals; efforts as re-decided by the human on 2026-10-30 (G-39-5).
const LEVEL_PINS = {
  junior: { model: "haiku", effort: "xhigh" },
  mid: { model: "sonnet", effort: "high" },
  senior: { model: "opus", effort: "medium" },
} as const;

describe("generate-role-adapters.js — engineer levels (plan 39-02, D-13, D-14)", () => {
  it("Phase 41 D-31: the three engineer adapters differ only in name, description, model and effort", () => {
    const m = levelsScratch();
    expect(runIn(m).status).toBe(0);
    const stripped = Object.keys(LEVEL_PINS).map((level) =>
      readFileSync(join(agentsDir(m), `grugops-software-engineer-${level}.md`), "utf8")
        .split("\n")
        .filter((l) => !/^(name|description|model|effort): /.test(l))
        .join("\n"),
    );
    expect(stripped[0]).toContain("Work at senior level: read the `## Levels` section of that role file.");
    expect(stripped[0]).not.toContain("Work at the");
    expect(stripped[1] === stripped[0], "the mid body equals the junior body").toBe(true);
    expect(stripped[2] === stripped[0], "the senior body equals the junior body").toBe(true);
  });

  it("levels: a leveled role emits one adapter per level and no base adapter, each pinned, described, pointed and granted", () => {
    // The unleveled mirror's software-engineer description is the base every level suffixes.
    const plain = unleveledScratch();
    expect(runIn(plain).status).toBe(0);
    const baseDescription =
      fmValue(readFileSync(join(agentsDir(plain), "grugops-software-engineer.md"), "utf8"), "description") ?? "";
    expect(baseDescription.startsWith('"') && baseDescription.endsWith('"'), baseDescription).toBe(true);

    const m = levelsScratch();
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    const files = readdirSync(agentsDir(m)).sort();
    expect(files).toContain("grugops-software-engineer-junior.md");
    expect(files).toContain("grugops-software-engineer-mid.md");
    expect(files).toContain("grugops-software-engineer-senior.md");
    expect(files, "a leveled role keeps NO base adapter (D-13)").not.toContain("grugops-software-engineer.md");
    expect(files).toHaveLength(SAMPLE_ROLES.length + 3);

    const tools =
      fmValue(readFileSync(join(agentsDir(plain), "grugops-software-engineer.md"), "utf8"), "tools") ?? "";
    for (const [level, pin] of Object.entries(LEVEL_PINS)) {
      const text = readFileSync(join(agentsDir(m), `grugops-software-engineer-${level}.md`), "utf8");
      expect(fmValue(text, "name")).toBe(`grugops-software-engineer-${level}`);
      expect(fmValue(text, "tools"), "a level adapter carries the role's tools").toBe(tools);
      expect(modelLines(text)).toEqual([`model: ${pin.model}`]);
      expect(effortLines(text)).toEqual([`effort: ${pin.effort}`]);
      // Gap plan 39-11 (WR-03): the use-when clause names the level adapter itself, so a main thread
      // cannot auto-route unscored code work to it. The clause is typed here (second opinion), never
      // imported from the generator.
      const useWhen = "Use when: ";
      expect(baseDescription.split(useWhen).length - 1, `PREMISE: one use-when clause in ${baseDescription}`).toBe(1);
      expect(fmValue(text, "description")).toBe(
        `${baseDescription.slice(0, baseDescription.indexOf(useWhen) + useWhen.length)}` +
          `the Tech Lead's plan names grugops-software-engineer-${level}; never for unscored work. Level: ${level}."`,
      );
      expect(text).toContain(
        "Read `agent-factory/roles/software-engineer.md` now and act as that role. The role file does the\n" +
          "thinking; this adapter only points at it.\n\n" +
          "Work at senior level: read the `## Levels` section of that role file.\n\n",
      );
      expect(fmValue(text, "skills"), "a level adapter never carries a `skills:` line").toBeUndefined();
      expect(fmValue(text, "coordinator")).toBeUndefined();
    }

    // The grant is generated from the emitted adapters minus the coordinator, sorted (D-13, TIER-06).
    const coord = readFileSync(join(agentsDir(m), "grugops-orchestrator.md"), "utf8");
    const granted = grantNames(coord);
    const expected = files
      .map((f) => f.slice(0, -".md".length))
      .filter((n) => n !== "grugops-orchestrator")
      .sort();
    expect(granted).toEqual(expected);
    for (const level of Object.keys(LEVEL_PINS)) {
      expect(granted).toContain(`grugops-software-engineer-${level}`);
    }

    // The announcement carries each level adapter at its pin, and every other adapter at inherit.
    const a = announcedAssignment(r);
    expect(a.byAdapter["grugops-software-engineer-junior"]).toBe("haiku");
    expect(a.byAdapter["grugops-software-engineer-mid"]).toBe("sonnet");
    expect(a.byAdapter["grugops-software-engineer-senior"]).toBe("opus");
    expect(a.byAdapter["grugops-orchestrator"]).toBe("inherit");
    expect(a.overrides).toBe(0);
  });

  it("levels: the three level descriptions differ pairwise and none carries the role's own use-when sentence (WR-03, TIER-02 adjacency)", () => {
    const m = levelsScratch();
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    // Read the role's `## Activates when` sentence from the mirror's role file, never typed here.
    const roleLines = readFileSync(join(m, "agent-factory", "roles", LEVELED_ROLE), "utf8").split("\n");
    const at = roleLines.indexOf("## Activates when");
    expect(at, "PREMISE: software-engineer.md has a `## Activates when` section").toBeGreaterThanOrEqual(0);
    const activates = (roleLines.slice(at + 1).find((l) => l.trim() !== "") ?? "").trim();
    expect(activates.length, "PREMISE: the `## Activates when` section is not empty").toBeGreaterThan(0);

    const descriptions = Object.keys(LEVEL_PINS).map(
      (level) => fmValue(readFileSync(join(agentsDir(m), `grugops-software-engineer-${level}.md`), "utf8"), "description") ?? "",
    );
    expect(new Set(descriptions).size, descriptions.join("\n")).toBe(descriptions.length);
    for (const d of descriptions) {
      expect(d, "a level adapter must not invite routing by the role's own trigger").not.toContain(activates);
      expect(d).toContain("never for unscored work");
    }
  });

  it("levels: an adapter of a role that declares no `levels` keeps `<One job> Use when: <Activates when>` unchanged (TIER-02 empty edge)", () => {
    const m = unleveledScratch();
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    for (const role of [LEVELED_ROLE, "qe-e2e.md"]) {
      const lines = readFileSync(join(m, "agent-factory", "roles", role), "utf8").split("\n");
      const firstLineOf = (heading: string): string => {
        const at = lines.indexOf(`## ${heading}`);
        expect(at, `PREMISE: ${role} has a \`## ${heading}\` section`).toBeGreaterThanOrEqual(0);
        return (lines.slice(at + 1).find((l) => l.trim() !== "") ?? "").trim();
      };
      const adapter = readFileSync(join(agentsDir(m), `grugops-${role.slice(0, -".md".length)}.md`), "utf8");
      expect(fmValue(adapter, "description")).toBe(`"${firstLineOf("One job")} Use when: ${firstLineOf("Activates when")}"`);
    }
  });

  it("levels: the declaration order of `levels` tokens cannot change any emitted byte (TIER-02 ordering)", () => {
    const sorted = levelsScratch("junior mid senior");
    const shuffled = levelsScratch("senior junior mid");
    const rs = runIn(sorted);
    const rx = runIn(shuffled);
    expect(rs.status, out(rs)).toBe(0);
    expect(rx.status, out(rx)).toBe(0);
    expect(snapshot(agentsDir(shuffled))).toEqual(snapshot(agentsDir(sorted)));
    // The announcements too, after the run-specific output directory is removed from the summary.
    const strip = (r: SpawnSyncReturns<string>, m: string): string => (r.stdout ?? "").split(m).join("<mirror>");
    expect(strip(rx, shuffled)).toBe(strip(rs, sorted));
  });

  it("levels: a coordinator role that declares `levels` is refused naming the file, and nothing is written", () => {
    const m = scratch(SAMPLE_ROLES);
    const p = join(m, "agent-factory", "roles", "orchestrator.md");
    const text = readFileSync(p, "utf8");
    const next = text.replace(/^capabilities: .*$/m, (line) => `${line}\nlevels: junior`);
    expect(next, "PREMISE: orchestrator.md carries a `capabilities:` line").not.toBe(text);
    writeFileSync(p, next, "utf8");
    expectRefusal(m, "orchestrator.md: the coordinator role declares `levels`");
    expectRefusal(m, "belong to exactly one adapter");
  });
});

describe("generate-role-adapters.js — a role's skills declaration never reaches an adapter (plan 39-04, TIER-07, D-28)", () => {
  // Claude Code preloads the skill text named by an adapter's `skills:` field into the sub-agent,
  // which Phase 42 forbids. So a role may declare skills, and the generator must not copy them.
  it("a scratch software-engineer.md declaring skills generates, and no adapter carries a skills line", () => {
    const m = scratch([...SAMPLE_ROLES, LEVELED_ROLE]);
    const se = join(m, "agent-factory", "roles", "software-engineer.md");
    const text = readFileSync(se, "utf8");
    const planted = text.replace(/^(capabilities: .*)$/m, "$1\nskills: frontend-design");
    expect(planted, "the plant must land in the frontmatter").not.toBe(text);
    writeFileSync(se, planted, "utf8");

    // PREMISE: the planted role really declares the skill under the role grammar.
    const a = admitRole(planted);
    expect(a.ok, a.ok ? "" : `[${a.code}] ${a.reason}`).toBe(true);
    if (a.ok) expect(roleSkillsOf(a.value)).toEqual({ ok: true, value: ["frontend-design"] });

    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    const written = readdirSync(agentsDir(m)).filter((f) => f.endsWith(".md")).sort();
    expect(written).toEqual(listAgentAdapterNames(m).map((n) => `${n}.md`).sort());
    for (const f of written) {
      const adapter = readFileSync(join(agentsDir(m), f), "utf8");
      expect(adapter, `${f} must carry no skills line`).not.toMatch(/^skills:/m);
      const ad = admit(adapter);
      expect(ad.ok, ad.ok ? "" : `${f}: [${ad.code}] ${ad.reason}`).toBe(true);
    }
  });
});

// ── Lens adapters: one role, a base adapter plus one adapter per lens (plan 47-02, D-08, D-09) ───
//
// A mirror carrying a planted role whose frontmatter declares `lenses:` must regenerate the base
// adapter AND one adapter per lens, each at `model: inherit` with no `effort:` line at zero config,
// each lens adapter pointing at its lens, and all of them in the coordinator's grant. The lens tokens
// are the real slots (CONSULT_LENS_SLOTS), so this case is the consultant's shape without the
// consultant (which registers in plan 47-14).

const PLANTED_LENS_ROLE = "planted-panel.md";
const PLANTED_LENS_STEM = "planted-panel";

/** The sample mirror plus a planted role copied from system-analyst.md with lens frontmatter. */
function lensScratch(): string {
  const m = scratch(SAMPLE_ROLES);
  const source = readFileSync(join(LIVE_ROLES, "system-analyst.md"), "utf8");
  const body = source.replace(/^---\n[\s\S]*?\n---\n/, "");
  if (body === source) throw new Error("PREMISE: system-analyst.md opens with a frontmatter block");
  // PREMISE: the copied body carries the role headings the generator and the role grammar read.
  for (const heading of ["## One job", "## Activates when"]) {
    if (!body.split("\n").includes(heading)) throw new Error(`PREMISE: system-analyst.md carries ${heading}`);
  }
  const fm = [
    "---",
    "kind: role",
    "tier: core",
    "capabilities: read shell web",
    `lenses: ${CONSULT_LENS_SLOTS.join(" ")}`,
    "---",
    "",
  ].join("\n");
  writeFileSync(join(m, "agent-factory", "roles", PLANTED_LENS_ROLE), fm + body, "utf8");
  return m;
}

const lensAdapterNames = (): string[] => [
  `grugops-${PLANTED_LENS_STEM}`,
  ...CONSULT_LENS_SLOTS.map((lens) => `grugops-${PLANTED_LENS_STEM}-${lens}`),
];

describe("generate-role-adapters.js — lens adapters (47-02)", () => {
  it("PREMISE: the planted lens slots are the five the plan names, and the dynamic slot is the generator's literal", () => {
    expect([...CONSULT_LENS_SLOTS]).toEqual(["customer", "finance", "regulator", "risk", "dynamic"]);
    // The generator spells `dynamic` as a literal (its import closure cannot grow in this plan); this
    // ties that literal to the vocabulary's one home.
    expect(CONSULT_DYNAMIC_SLOT).toBe("dynamic");
    expect(readFileSync(GEN_JS, "utf8")).toContain(`const DYNAMIC_LENS = "${CONSULT_DYNAMIC_SLOT}";`);
  });

  it("lenses: a planted lens role emits its base adapter plus one adapter per lens, each at inherit, pointed and granted", () => {
    const m = lensScratch();
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    const files = readdirSync(agentsDir(m)).sort();
    for (const name of lensAdapterNames()) expect(files).toContain(`${name}.md`);
    expect(files, "the base adapter is kept beside the lens adapters (D-09)").toContain(`grugops-${PLANTED_LENS_STEM}.md`);
    expect(files).toHaveLength(SAMPLE_ROLES.length + 1 + CONSULT_LENS_SLOTS.length);

    const base = readFileSync(join(agentsDir(m), `grugops-${PLANTED_LENS_STEM}.md`), "utf8");
    const baseDescription = fmValue(base, "description") ?? "";
    expect(baseDescription.startsWith('"') && baseDescription.endsWith('"'), baseDescription).toBe(true);
    expect(base, "the base adapter carries no lens line").not.toContain("Answer as the");

    for (const name of lensAdapterNames()) {
      const text = readFileSync(join(agentsDir(m), `${name}.md`), "utf8");
      expect(modelLines(text), name).toEqual(["model: inherit"]);
      expect(effortLines(text), `${name}: inherit is written as no effort line (D-06)`).toEqual([]);
      expect(fmValue(text, "coordinator")).toBeUndefined();
      expect(text).toContain(
        `Read \`agent-factory/roles/${PLANTED_LENS_ROLE}\` now and act as that role. The role file does the\n` +
          "thinking; this adapter only points at it.\n",
      );
    }

    for (const lens of CONSULT_LENS_SLOTS) {
      const name = `grugops-${PLANTED_LENS_STEM}-${lens}`;
      const text = readFileSync(join(agentsDir(m), `${name}.md`), "utf8");
      // Typed here as a second opinion, never imported from the generator.
      const line =
        lens === "dynamic"
          ? "Answer as the dynamic lens your task names: read `## Lenses` in `agent-factory/workflows/19-consult.md`."
          : `Answer as the ${lens} lens: read \`## Lenses\` in \`agent-factory/workflows/19-consult.md\`.`;
      expect(text, name).toContain(`thinking; this adapter only points at it.\n\n${line}\n\n`);
      expect(text.split("Answer as the").length - 1, `${name} carries exactly one lens line`).toBe(1);
      // The description is the base description with the lens named at the end.
      expect(fmValue(text, "description")).toBe(`${baseDescription.slice(0, -1)} Lens: ${lens}."`);
      expect(fmValue(text, "tools"), "a lens adapter carries the role's tools").toBe(fmValue(base, "tools"));
    }

    // Every lens adapter's routing text differs from every other and from the base.
    const descriptions = lensAdapterNames().map(
      (n) => fmValue(readFileSync(join(agentsDir(m), `${n}.md`), "utf8"), "description") ?? "",
    );
    expect(new Set(descriptions).size).toBe(descriptions.length);

    // The grant is derived from the emitted adapters minus the coordinator; it names all six.
    const granted = grantNames(readFileSync(join(agentsDir(m), "grugops-orchestrator.md"), "utf8"));
    for (const name of lensAdapterNames()) expect(granted).toContain(name);
    expect(granted).toEqual(
      files.map((f) => f.slice(0, -".md".length)).filter((n) => n !== "grugops-orchestrator").sort(),
    );

    // The announcement carries every one of the six at inherit.
    const a = announcedAssignment(r);
    for (const name of lensAdapterNames()) expect(a.byAdapter[name], name).toBe("inherit");
  });

  it("lenses: `models.roles[\"<stem>-risk\"]` moves ONLY the risk lens adapter (CON-08)", () => {
    const m = lensScratch();
    writeModelsConfig(m, { roles: { [`${PLANTED_LENS_STEM}-risk`]: "opus" } });
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    for (const name of lensAdapterNames()) {
      const text = readFileSync(join(agentsDir(m), `${name}.md`), "utf8");
      const want = name === `grugops-${PLANTED_LENS_STEM}-risk` ? "opus" : "inherit";
      expect(modelLines(text), name).toEqual([`model: ${want}`]);
    }
  });

  it("lenses: `models.roles[\"<stem>\"]` moves ONLY the base adapter and never cascades to a lens (D-09)", () => {
    const m = lensScratch();
    writeModelsConfig(m, { roles: { [PLANTED_LENS_STEM]: "opus" } });
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);
    for (const name of lensAdapterNames()) {
      const text = readFileSync(join(agentsDir(m), `${name}.md`), "utf8");
      const want = name === `grugops-${PLANTED_LENS_STEM}` ? "opus" : "inherit";
      expect(modelLines(text), name).toEqual([`model: ${want}`]);
    }
  });

  it("lenses: a coordinator role that declares `lenses` is refused naming the file, and nothing is written", () => {
    const m = scratch(SAMPLE_ROLES);
    const p = join(m, "agent-factory", "roles", "orchestrator.md");
    const text = readFileSync(p, "utf8");
    const next = text.replace(/^capabilities: .*$/m, (line) => `${line}\nlenses: risk`);
    expect(next, "PREMISE: orchestrator.md carries a `capabilities:` line").not.toBe(text);
    writeFileSync(p, next, "utf8");
    expectRefusal(m, "orchestrator.md: the coordinator role declares `lenses`");
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// HOST SUB-AGENT SETS (plan 47-07, D-20, D-22, HOST-01)
//
// One generator run writes the Claude adapters AND every other host's role sub-agent set, from the
// same adapter list and the same resolved aliases. Every case runs in a mirror; the repository's own
// host directories are never written by this file.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

/** The registry rows whose role sub-agent sets this generator writes: every row but `claude`. */
const HOST_ROWS = HOST_TOOLS.filter((h) => h.id !== "claude");

/** Every file under `dir` (recursively), as POSIX paths relative to `root`; [] when `dir` is absent. */
function filesUnder(root: string, dir: string): string[] {
  const abs = join(root, ...dir.split("/"));
  if (!existsSync(abs)) return [];
  return readdirSync(abs, { recursive: true, encoding: "utf8" })
    .filter((rel) => statSync(join(abs, rel)).isFile())
    .map((rel) => `${dir}${rel.split("\\").join("/")}`)
    .sort();
}

/** A mirror carrying every live role, so its adapter list is the live kit's. */
function fullScratch(): string {
  return scratch(readdirSync(LIVE_ROLES).filter((f) => f.endsWith(".md")));
}

/** The model lines of a host file: `model = ...` in TOML, `model: ...` in markdown frontmatter. */
const hostModelLines = (text: string): string[] => text.split("\n").filter((l) => /^model\s*[:=]/.test(l));

describe("host sub-agent sets (47-07)", () => {
  it("PREMISE: five host rows, each with its own sub-agent directory", () => {
    expect(HOST_ROWS.map((h) => h.id).sort()).toEqual(["antigravity", "codex", "copilot", "opencode", "pi"]);
    for (const h of HOST_ROWS) expect(h.subagents.adapterDir, h.id).toMatch(/^\.[a-z]+\/agents\/$/);
  });

  it("zero config: each host gets one file per non-coordinator adapter, no file carries a model, and the launch agents are not written", () => {
    const m = fullScratch();
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);

    const specs = listAgentAdapterSpecs(m);
    const roles = specs.filter((s) => s.name !== "grugops-orchestrator");
    expect(roles.length, "PREMISE: the coordinator is one of the specs").toBe(specs.length - 1);
    expect(roles.length, "PREMISE: the live kit has role adapters to render").toBeGreaterThan(10);

    for (const h of HOST_ROWS) {
      const files = filesUnder(m, h.subagents.adapterDir);
      expect(files, `${h.id}: one file per non-coordinator adapter spec`).toHaveLength(roles.length);
      expect(files, h.id).toEqual(roles.map((s) => subagentFileRel(h.id, s.name)).sort());
      for (const f of files) {
        expect(hostModelLines(readFileSync(join(m, f), "utf8")), `${f}: no model line at zero config (D-22)`).toEqual([]);
        expect(f, "the coordinator is never a host sub-agent (D-21)").not.toContain("grugops-orchestrator");
      }
    }
    expect(existsSync(join(m, ".opencode", "agents", "grugops-orchestrator.md"))).toBe(false);
    expect(existsSync(join(m, ".agents", "agents", "grugops-orchestrator.md"))).toBe(false);

    // The per-host counts are announced on a second line; the first line keeps its text.
    expect(r.stdout).toContain(`generate-role-adapters: wrote ${specs.length} adapters to `);
    expect(r.stdout).toContain(
      `generate-role-adapters: wrote host sub-agent sets: ${HOST_ROWS.map((h) => `${h.id} ${roles.length}`).join(", ")}\n`,
    );
  });

  it("models.hosts: under the tiered preset only the OpenCode files of adapters resolved to `opus` carry the mapped model", () => {
    const m = fullScratch();
    writeModelsConfig(m, { preset: "tiered", hosts: { opencode: { opus: "p/m-x" } } });
    const r = runIn(m);
    expect(r.status, out(r)).toBe(0);

    const byAdapter = announcedAssignment(r).byAdapter;
    const opus = Object.keys(byAdapter)
      .filter((n) => n !== "grugops-orchestrator" && byAdapter[n] === "opus")
      .sort();
    expect(opus.length, "PREMISE: the tiered preset resolves at least one role adapter to opus").toBeGreaterThan(0);
    expect(
      Object.keys(byAdapter).some((n) => n !== "grugops-orchestrator" && byAdapter[n] !== "opus"),
      "PREMISE: some role adapter resolves to another alias",
    ).toBe(true);

    for (const h of HOST_ROWS) {
      for (const f of filesUnder(m, h.subagents.adapterDir)) {
        const lines = hostModelLines(readFileSync(join(m, f), "utf8"));
        const name = opus.find((n) => f === subagentFileRel(h.id, n));
        if (h.id === "opencode" && name !== undefined) expect(lines, f).toEqual(['model: "p/m-x"']);
        else expect(lines, f).toEqual([]);
      }
    }
    const withModel = filesUnder(m, ".opencode/agents/").filter((f) => hostModelLines(readFileSync(join(m, f), "utf8")).length > 0);
    expect(withModel).toEqual(opus.map((n) => subagentFileRel("opencode", n)).sort());
  });

  it("models.hosts: a refused map exits 1 naming the key, and no file is written under any host or Claude directory", () => {
    const m = fullScratch();
    writeModelsConfig(m, { hosts: { gemini: {} } });
    const r = runIn(m);
    expect(r.status, out(r)).toBe(1);
    expect(out(r)).toContain("models.hosts.gemini");
    for (const h of HOST_ROWS) expect(filesUnder(m, h.subagents.adapterDir), h.id).toEqual([]);
    expect(readdirSync(agentsDir(m)), "build-everything-then-write (T-27-32)").toEqual([]);
  });
});
