// adapters-freshness.test.ts — behavioral oracle for the SPAWN-02 adapter drift gate.
//
// Drives the COMMITTED compiled artifact scripts/adapters-freshness.js as a child process (never
// the .ts) and asserts the exit-code-as-signal contract:
//   exit 0 = the committed .claude/agents directory matches a fresh regeneration, byte for byte
//            and member for member
//   exit 1 = drift (byte, extra member or missing member), OR the regeneration itself failed
//
// WHY THIS FILE EXISTS AT ALL (Phase 27 / plan 27-11). Every other freshness gate in this tree has
// a test that spawns it; this one did not, and the continuous-integration workflow did not name it
// either. It was therefore a gate invoked by nothing — the single gate that would have caught
// either of the two hand-edit bypasses reproduced in 27-REVIEW.md, while a committed hand-edit to
// an adapter passed every gate in the repository. Plan 27-11 wires the workflow step AND this file,
// deliberately at both ends: the workflow makes drift turn the build red today, and this file makes
// the drift lane survive a workflow refactor that drops or renames the step (threat T-27-51).
//
// EVERY PLANT LANDS IN A HERMETIC MIRROR, never in the committed tree (threat T-27-52). The gate
// honors the CHECK_ROOT override that scripts/check-foundation-guards.ts and scripts/check-kit-refs.ts
// already honor, so each case builds its own temp mirror of the kit inputs, mutates that, and points
// the gate at it. No case can leave the repository dirty if it throws, and no case can interfere
// with a concurrently running test file. Vitest globals:false → import explicitly.

import { describe, it, expect, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  mkdtempSync,
  mkdirSync,
  cpSync,
  existsSync,
  rmSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { listAgentAdapterSpecs, listRoles } from "./kit-model.js";
// (Plan 47-07) The host registry, the renderer's own paths and the one lister of a host's set.
import { HOST_TOOLS } from "../install/host-tools.js";
import { srcHostSubagentFiles } from "../install/kit-source.js";
import { subagentFileRel } from "./host-subagents.js";
import * as modelTiers from "./model-tiers.js";
import {
  MIRRORED_RESOLVED_EFFORT_PRESET_PREFIX,
  MIRRORED_RESOLVED_PRESET_PREFIX,
  mirroredResolvedEffortPresetLine,
  mirroredResolvedEffortPresetsIn,
  mirroredResolvedPresetLine,
  mirroredResolvedPresetsIn,
  readModelsConfig,
  resolvedEffortPresetsIn,
  resolvedPresetsIn,
} from "./model-tiers.js";

const ROOT = join(import.meta.dirname, "..");
const GATE_JS = join(ROOT, "scripts", "adapters-freshness.js");

// The gate's own temp-mirror prefix, RECOVERED from the committed .js rather than restated here. A
// hand-copied prefix would make the IN-01 leftover assertion vacuously true the moment the gate
// renamed its directory — the failure mode Case 7 of coordinator-resolution-precheck.test.ts guards
// against by asserting its prefix is live. Recovering it is the stronger form of the same idea.
const GATE_TMP_PREFIX = ((): string => {
  const m = readFileSync(GATE_JS, "utf8").match(
    /mkdtempSync\(join\(tmpdir\(\),\s*"([^"]+)"\)\)/,
  );
  if (m === null) {
    throw new Error(
      "scripts/adapters-freshness.js: could not recover the temp-mirror prefix — the IN-01 leftover assertion would be filtering on nothing",
    );
  }
  return m[1];
})();

// Every entry in the system temp directory carrying the gate's prefix, right now.
const tempEntries = (): string[] =>
  readdirSync(tmpdir()).filter((n) => n.startsWith(GATE_TMP_PREFIX));

// The kit inputs the gate reads from its KIT root: the two generator sources it mirror-spawns over,
// and the committed adapter directory it compares. The compiled script twins deliberately do NOT
// appear here — the gate always takes those from its own script-relative root, because the
// committed compiled output is what continuous integration and host machines run.
const KIT_INPUTS = [
  "agent-factory/roles",
  "agent-factory/packaging",
  ".claude/agents",
];

const tmpDirs: string[] = [];

// (Plan 47-07) Copy every committed compiled module under scripts/ and install/ into `m`, so the
// generator (whose import closure reaches ../install/host-tools.js) and the gate can run there.
function copyCompiled(m: string): void {
  for (const dir of ["scripts", "install"]) {
    mkdirSync(join(m, dir), { recursive: true });
    const compiled = readdirSync(join(ROOT, dir)).filter((n) => n.endsWith(".js"));
    if (compiled.length === 0) {
      throw new Error(`PREMISE: no compiled .js under ${dir}/ — the mirror would carry no runnable module there`);
    }
    for (const f of compiled) cpSync(join(ROOT, dir, f), join(m, dir, f));
  }
}

// (Plan 47-07) Regenerate the mirror's adapters and host sub-agent sets with the committed generator
// run inside the mirror, so the mirror starts FRESH. The committed tree does not carry the host sets
// until plan 47-14 commits them (D-27), so a mirror of the committed adapters alone would be stale by
// construction, and every planted-drift case below would be red for a reason other than its plant.
function regenerateIn(m: string): void {
  const g = spawnSync("node", [join(m, "scripts", "generate-role-adapters.js")], { encoding: "utf8" });
  if (g.status !== 0) throw new Error(`PREMISE: the mirrored generator refused the mirror:\n${g.stdout}${g.stderr}`);
}

// Build a hermetic mirror carrying every kit input, regenerated fresh (see regenerateIn). Returns the
// mirror dir.
function mirror(): string {
  const m = mkdtempSync(join(tmpdir(), "grugops-adapters-fresh-test-"));
  tmpDirs.push(m);
  for (const rel of KIT_INPUTS) {
    cpSync(join(ROOT, rel), join(m, rel), { recursive: true });
  }
  copyCompiled(m);
  regenerateIn(m);
  return m;
}

afterAll(() => {
  for (const d of tmpDirs) rmSync(d, { recursive: true, force: true });
});

// Spawn the committed gate. With no argument it judges the real tree; with a mirror it judges that.
function runGate(kitRoot?: string) {
  const env = { ...process.env };
  if (kitRoot) env.CHECK_ROOT = kitRoot;
  else delete env.CHECK_ROOT;
  return spawnSync("node", [GATE_JS], { cwd: ROOT, encoding: "utf8", env });
}

// The success-only wording. Kept as one constant because two cases key on it in opposite
// directions, and a fail-closed message must never be allowed to contain it.
const FRESH_MARKER = "Adapters fresh:";

describe("adapters-freshness.js (SPAWN-02 adapter drift gate)", () => {
  it("Case 1 (green): exits 0 over the real tree, reporting zero byte differences", () => {
    const r = runGate();
    expect(r.status).toBe(0);
    expect(r.stdout).toContain(FRESH_MARKER);
    expect(r.stdout).toContain("0 byte difference(s)");
  });

  it("Case 2 (RED, byte drift): exits non-zero and names the hand-edited adapter", () => {
    // THIS is the case that would have caught both bypasses reproduced in 27-REVIEW.md § CR-01 and
    // § CR-02. Both were byte-level hand edits of a COMMITTED adapter — a shape invisible to every
    // other gate, because the adapter's own content is what the platform loads and the generator's
    // output is only a claim about it.
    const m = mirror();
    const victim = "grugops-qe-e2e.md";
    const target = join(m, ".claude/agents", victim);
    writeFileSync(
      target,
      Buffer.concat([
        readFileSync(target),
        Buffer.from("\n<!-- hand-edited, never regenerated -->\n"),
      ]),
    );

    const r = runGate(m);
    expect(r.status).not.toBe(0);
    expect(r.stdout).toContain("STALE:");
    expect(r.stdout).toContain(victim);
    expect(r.stdout).not.toContain(FRESH_MARKER);
  });

  it("Case 3 (RED, top-level orphan): exits non-zero naming an extra adapter the generator does not produce", () => {
    // The orphan shape: an adapter left behind by a deleted role. A byte comparison alone cannot
    // see it, because nothing regenerates over it.
    const m = mirror();
    const orphan = "zz-orphan-adapter.md";
    writeFileSync(
      join(m, ".claude/agents", orphan),
      "---\nname: zz-orphan-adapter\ndescription: not produced by the generator\n---\n",
    );

    const r = runGate(m);
    expect(r.status).not.toBe(0);
    expect(r.stdout).toContain("EXTRA");
    expect(r.stdout).toContain(orphan);
    expect(r.stdout).not.toContain(FRESH_MARKER);
  });

  it("Case 4 (RED, nested orphan): exits non-zero naming the plant at its FULL relative path", () => {
    // Only possible because the set half compares relative paths derived from the shared authority.
    // The former non-recursive listing filtered on `.md`, so a subdirectory was dropped outright and
    // a nested adapter — which Claude Code DOES load, taking identity only from frontmatter — was
    // invisible to this gate. The assertion keys on the full relative path, not the basename, so it
    // also pins that a nested member is never folded into a top-level one.
    const m = mirror();
    const nestedRel = "nested/zz-nested-orphan.md";
    mkdirSync(join(m, ".claude/agents", "nested"), { recursive: true });
    writeFileSync(
      join(m, ".claude/agents", nestedRel),
      "---\nname: zz-nested-orphan\ndescription: a nested adapter the generator never wrote\n---\n",
    );

    const r = runGate(m);
    expect(r.status).not.toBe(0);
    expect(r.stdout).toContain("EXTRA");
    expect(r.stdout).toContain(nestedRel);
    expect(r.stdout).not.toContain(FRESH_MARKER);
  });

  it("Case 5 (fail-closed): exits non-zero without the success wording when the mirrored regeneration fails", () => {
    // Plant a non-conforming role file into the MIRROR's role corpus. The gate cpSyncs the kit
    // root's agent-factory/roles into its temp regeneration mirror, so the mirrored generator
    // rejects it and exits non-zero. A broken generator must never be mistaken for an up-to-date
    // adapter directory (T-27-31 / T-27-50).
    //
    // The filename must NOT start with `_`: the generator's D-03 underscore filter would silently
    // drop it, and the regeneration would then SUCCEED over a smaller role set — passing this case
    // for entirely the wrong reason, by never exercising the fail-closed branch at all.
    const m = mirror();
    writeFileSync(
      join(m, "agent-factory/roles", "zzz-adapters-freshness-badrole.md"),
      "---\nkind: role\ntier: core\n---\n\nNo H1 here.\n",
    );

    const r = runGate(m);
    expect(r.status).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    expect(r.stdout).toContain("did not run cleanly");
  });

  it("Case 6 (IN-01, no leftovers): a run that throws before any handler still removes its temp mirror", () => {
    // The review's named input: a CHECK_ROOT mirror with agent-factory/packaging ABSENT. The gate
    // cpSyncs that directory at module top level, so the throw escapes both die() paths and both
    // tails. Before the exit handler was registered this run left <tmpdir>/<prefix>* behind every
    // time — reproduced, then re-run green. A gate that accumulates state outside its own lifetime
    // is a slow denial of service on the host and on CI runners (T-27-117).
    //
    // The mirror deliberately does NOT use mirror(): that helper copies every kit input, and the
    // whole point here is that one of them is missing. Its prefix is deliberately distinct from the
    // gate's, so this case's own scaffolding can never be counted as the gate's leak.
    const m = mkdtempSync(join(tmpdir(), "grugops-adapters-in01-"));
    tmpDirs.push(m);
    for (const rel of KIT_INPUTS.filter((r) => r !== "agent-factory/packaging")) {
      cpSync(join(ROOT, rel), join(m, rel), { recursive: true });
    }

    // Set difference, not a count: a concurrently running gate with its own mirror cannot influence
    // the verdict, and neither can an entry left by something outside this suite.
    const before = tempEntries();
    const r = runGate(m);
    const added = tempEntries().filter((n) => !before.includes(n));
    expect(added).toEqual([]);

    // ...and the run must still FAIL. A gate that cleaned up by quietly succeeding would satisfy the
    // assertion above for entirely the wrong reason, so the exit code is asserted beside it.
    expect(r.status).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);

    // Anti-vacuity: the assertion above is a set difference over a FILTER, and a filter that matches
    // nothing passes forever. Prove the filter can actually see a directory carrying the gate's
    // prefix before trusting its silence.
    const sentinel = mkdtempSync(join(tmpdir(), GATE_TMP_PREFIX));
    try {
      expect(tempEntries()).toContain(basename(sentinel));
    } finally {
      rmSync(sentinel, { recursive: true, force: true });
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// THE D-04 ZERO-CONFIG PIN, MADE OBSERVABLE (plan 29.1-03, RESEARCH.md Pitfall 3)
//
// Until this plan the gate satisfied D-04 by ABSENCE. Its twin list copies agent-factory/roles and
// agent-factory/packaging into the regeneration mirror and no configuration directory, so a
// config-reading generator running inside that mirror resolves nothing and answers `inherit`. That
// is the right answer for the wrong reason: it is a property of what was NOT copied.
//
// Absence is not a pin. The comment above that twin list already justifies mirroring `packaging`
// "although the generator does not currently OPEN it", so adding a configuration directory beside it
// is a plausible, well-intentioned edit — and the day it lands the gate silently begins comparing a
// CONFIGURED regeneration against the committed zero-config adapters while every case stays green.
//
// The remedy is that the mirrored run ANNOUNCES the preset it resolved and the gate ASSERTS it reads
// `none`. The cases below drive that from both ends, and the load-bearing one performs exactly the
// future edit described above — it adds the configuration directory to a COPY of the gate's twin
// list and plants a non-default `models` block — so the pin is proven to hold against the change it
// exists to survive, rather than against the tree as it happens to stand today.
//
// EVERY MUTATION LANDS IN A SCRIPT-ROOT MIRROR, never in the committed tree. The gate takes its
// twins from its OWN script-relative root, so a case that needs a different generator or a different
// twin list must run a COPY of the gate from a scratch scripts directory. That copy is derived —
// every compiled .js under scripts/ is mirrored — rather than hand-listed, because a hand-listed
// twin set inside a test for a hand-listed twin list is the same rot with one more copy of it.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

/**
 * A scratch SCRIPT root: every compiled `scripts/*.js`, plus the kit inputs the gate judges.
 *
 * Running the gate from here makes BOTH of its roots the mirror, so a case may substitute the
 * generator twin or the gate's own twin list without touching the repository.
 */
function scriptRootMirror(): string {
  const m = mkdtempSync(join(tmpdir(), "grugops-adapters-scriptroot-"));
  tmpDirs.push(m);
  // Every compiled module under scripts/ and (plan 47-07) install/, where the gate's host lister and
  // the generator's host registry live.
  copyCompiled(m);
  for (const rel of KIT_INPUTS) cpSync(join(ROOT, rel), join(m, rel), { recursive: true });
  regenerateIn(m);
  return m;
}

/** Run the gate that lives INSIDE a script-root mirror, with CHECK_ROOT explicitly absent. */
function runMirroredGate(m: string) {
  const env = { ...process.env };
  delete env.CHECK_ROOT;
  return spawnSync("node", [join(m, "scripts", "adapters-freshness.js")], {
    cwd: ROOT,
    encoding: "utf8",
    env,
  });
}

/** Delete the mirrored generator's announcement, so its stdout carries no resolved-preset line. */
function stripAnnouncement(m: string): void {
  const p = join(m, "scripts", "generate-role-adapters.js");
  const lines = readFileSync(p, "utf8").split("\n");
  const at = lines
    .map((l, i) => [l, i] as const)
    .filter(([l]) => l.includes("resolvedPresetLine(") && l.includes("console.log"));
  if (at.length !== 1) {
    throw new Error(
      `PREMISE: expected exactly one announcement line in the mirrored generator, found ${String(at.length)} — this case would otherwise be deleting the wrong line, or nothing`,
    );
  }
  lines.splice(at[0][1], 1);
  writeFileSync(p, lines.join("\n"), "utf8");
}

/**
 * Perform THE FUTURE EDIT: add a configuration directory to the mirrored gate's twin list.
 *
 * Anchored on the `childEnv` declaration, which is the line immediately after the twin list and is
 * itself pinned by a case below. The anchor count is asserted, so a rename cannot make this helper
 * silently insert nothing and leave the case passing for the wrong reason.
 */
function mirrorConfigDirectoryIntoTheTwinList(m: string): void {
  const p = join(m, "scripts", "adapters-freshness.js");
  const text = readFileSync(p, "utf8");
  const anchor = "const childEnv = { ...process.env };";
  const hits = text.split(anchor).length - 1;
  if (hits !== 1) {
    throw new Error(
      `PREMISE: expected exactly one \`${anchor}\` to anchor the twin-list insertion on, found ${String(hits)}`,
    );
  }
  const inserted =
    'cpSync(join(KIT_ROOT, "agent-factory", "config"), join(tmp, "agent-factory", "config"), { recursive: true });\n';
  writeFileSync(p, text.replace(anchor, `${inserted}${anchor}`), "utf8");
}

/**
 * Delete the mirrored generator's ASSIGNMENT announcement, leaving its preset line intact.
 *
 * A separate helper from `stripAnnouncement` on purpose: "the run announced no preset" and "the run
 * announced no assignment" are different facts with different findings, and a helper that removed
 * both would make one case unable to tell which branch it exercised.
 */
function stripAssignmentAnnouncement(m: string): void {
  const p = join(m, "scripts", "generate-role-adapters.js");
  const lines = readFileSync(p, "utf8").split("\n");
  const at = lines
    .map((l, i) => [l, i] as const)
    .filter(([l]) => l.includes("resolvedAssignmentLine(") && l.includes("console.log"));
  if (at.length !== 1) {
    throw new Error(
      `PREMISE: expected exactly one assignment announcement in the mirrored generator, found ${String(at.length)} — this case would otherwise be deleting the wrong line, or nothing`,
    );
  }
  lines.splice(at[0][1], 1);
  writeFileSync(p, lines.join("\n"), "utf8");
}

/**
 * Make the mirrored generator announce a member count ONE SHORT of the map it actually resolved.
 *
 * The whole point of the member count is that a vacuity floor catches an EMPTY resolution and never
 * a silently SHORT one, so the shortness must be planted into the ANNOUNCEMENT while the emitted
 * adapters stay complete — otherwise the set/byte halves would catch it and the cross-check would
 * be passing on someone else's work.
 */
function shortenAnnouncedMemberCount(m: string): void {
  const p = join(m, "scripts", "generate-role-adapters.js");
  const text = readFileSync(p, "utf8");
  // Plan 34-19: the generator's call now passes the per-adapter map it announces.
  const anchor = "resolvedAssignmentLine(modelByAdapter, modelsConfig.overrides.size)";
  const hits = text.split(anchor).length - 1;
  if (hits !== 1) {
    throw new Error(
      `PREMISE: expected exactly one \`${anchor}\` call to shorten, found ${String(hits)}`,
    );
  }
  const shortened =
    "resolvedAssignmentLine(new Map([...modelByAdapter].slice(1)), modelsConfig.overrides.size)";
  writeFileSync(p, text.replace(anchor, shortened), "utf8");
}

/** Plant a `models` block at the in-kit configuration location of a mirror. */
function plantModelsConfig(m: string, models: unknown): void {
  const dir = join(m, "agent-factory", "config");
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, "factory.config.json"),
    `${JSON.stringify({ models }, null, 2)}\n`,
    "utf8",
  );
}

describe("adapters-freshness.js — the D-04 zero-config pin is asserted, not inherited (plan 29.1-03)", () => {
  it("Case 7 (green): the verdict states that the mirrored generator resolved the preset as `none`", () => {
    const r = runGate();
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain(FRESH_MARKER);
    expect(r.stdout).toContain("0 byte difference(s)");
    // The pin itself: the run says which resolution it compared, rather than leaving a reader to
    // deduce it from a directory listing the gate happens not to have copied.
    //
    // PARSED THROUGH THE MIRRORED GRAMMAR'S OWN READER, not the generator's (finding WR-04). This
    // is THIS GATE'S verdict — a different speaker making a different claim — and on the success
    // path the child's stdout is not forwarded, so this line is all there is. Reading it with the
    // generator's reader is what let a HAND-WRITTEN LITERAL in the gate stand in for the
    // generator's announcement while this case reported a round trip.
    expect(mirroredResolvedPresetsIn(r.stdout)).toEqual(["none"]);
    expect(
      resolvedPresetsIn(r.stdout),
      "the two grammars must not be conflated: this stdout carries no GENERATOR announcement",
    ).toEqual([]);
  });

  it("Case 8 (PREMISE): the script-root mirror harness itself runs the gate GREEN before anything is mutated", () => {
    // Without this, every RED below could be caused by the harness rather than by its mutation.
    const m = scriptRootMirror();
    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain(FRESH_MARKER);
    expect(mirroredResolvedPresetsIn(r.stdout)).toEqual(["none"]);
  });

  it("Case 9 (RED, absent line): a child that announces NOTHING fails the gate closed, naming the absence", () => {
    // An absent line is a FAILURE, never an agreement. A gate that read silence as consent would go
    // green the moment the generator stopped announcing — which is the one change that makes the pin
    // stop working at all.
    const m = scriptRootMirror();
    stripAnnouncement(m);

    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    expect(r.stdout).toMatch(/no resolved-preset line|printed NO resolved-preset/i);
    // The finding must state the requirement, so the reader knows what the gate wanted.
    expect(r.stdout).toContain('"none"');
  });

  it("Case 10 (RED, the FUTURE EDIT): a configuration mirrored into the regeneration makes the gate name the preset it found", () => {
    const m = scriptRootMirror();
    plantModelsConfig(m, { preset: "tiered" });

    // ── THE PLANT'S OWN PREMISE, asserted through the reader the generator uses. A typo in the
    // fixture would otherwise leave the mirrored run resolving `none` and this case passing for a
    // reason that has nothing to do with what it claims.
    const stems = listRoles(m).map((f) => f.slice(0, -".md".length));
    expect(stems.length, "the mirror must carry a role corpus to validate the plant against")
      .toBeGreaterThan(0);
    const planted = readModelsConfig(m, stems);
    expect(planted.ok, planted.ok ? "" : planted.reason).toBe(true);
    if (!planted.ok) return;
    expect(
      planted.value.preset,
      "PREMISE: the planted configuration must really resolve to a NON-DEFAULT preset",
    ).toBe("tiered");

    // The future edit itself: the configuration directory joins the twin list.
    mirrorConfigDirectoryIntoTheTwinList(m);

    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    // NAMING both sides: what the run resolved, and what this gate requires.
    expect(r.stdout).toContain('"tiered"');
    expect(r.stdout).toContain('"none"');
    // …and it must be the PRESET finding, not a byte-difference count. A configured regeneration
    // also moves bytes, so a gate that only reported drift would look correct while proving nothing
    // about which resolution it compared.
    expect(
      r.stdout,
      "the preset assertion must fire BEFORE the byte comparison — otherwise the pin is indistinguishable from ordinary drift",
    ).not.toContain("STALE:");
  });

  it("Case 11 (source pin): the committed gate still DELETES CHECK_ROOT from the child environment", () => {
    // T-29.1-04. If a future revision of the generator ever learned the same override, an inherited
    // CHECK_ROOT would point the "fresh regeneration" back at the tree it is compared against and
    // the gate would compare a tree with itself and always pass. The strip is asserted by a case
    // rather than by reading, so it cannot be removed silently.
    const src = readFileSync(GATE_JS, "utf8");
    expect(src).toContain("delete childEnv.CHECK_ROOT");
    const spawnAt = src.indexOf("spawnSync(");
    const deleteAt = src.indexOf("delete childEnv.CHECK_ROOT");
    expect(deleteAt, "the strip must be present").toBeGreaterThan(-1);
    expect(
      deleteAt,
      "the strip must happen BEFORE the child is spawned — a deletion afterwards strips nothing",
    ).toBeLessThan(spawnAt);
  });

  // ═════════════════════════════════════════════════════════════════════════════════════════════
  // THE `roles` HALF OF THE SAME HOLE (plan 29.1-07, finding CR-01)
  //
  // Case 10 above performs the future edit with a `preset` key and the gate goes red. The `roles`
  // half had NO case, and that is not a coverage gap in the abstract: the verifier performed
  // exactly this edit against the committed .js and watched the gate print the zero-config answer
  // and exit 0 while two committed adapters carried `model: opus`. `resolveModels` takes two inputs
  // and the pin observed one of them.
  //
  // The cases below are numbered from 12 because Case 11 is already taken by the CHECK_ROOT source
  // pin above; renumbering a committed case to match a plan's numbering would move a name other
  // work keys on for no behavioural gain.
  // ═════════════════════════════════════════════════════════════════════════════════════════════

  it("Case 12 (RED, the roles HALF of the future edit): a mirrored roles block with NO preset key makes the gate name the override count", () => {
    const m = scriptRootMirror();
    plantModelsConfig(m, { roles: { orchestrator: "opus", "security-nfr": "opus" } });

    // ── THE PLANT'S OWN PREMISE, asserted through the reader the generator uses. A typo in the
    // fixture would leave the mirrored run resolving zero overrides and this case passing for a
    // reason that has nothing to do with what it claims. BOTH halves are asserted: two overrides,
    // and the DEFAULT preset — because a plant that accidentally set a preset would be re-running
    // Case 10 under a new name.
    const stems = listRoles(m).map((f) => f.slice(0, -".md".length));
    expect(stems.length, "the mirror must carry a role corpus to validate the plant against")
      .toBeGreaterThan(0);
    const planted = readModelsConfig(m, stems);
    expect(planted.ok, planted.ok ? "" : planted.reason).toBe(true);
    if (!planted.ok) return;
    expect(
      planted.value.preset,
      "PREMISE: the plant must carry NO preset key — that is what makes this the `roles` half",
    ).toBe("none");
    expect(planted.value.overrides.size, "PREMISE: exactly two overrides were planted").toBe(2);

    // The future edit itself: the configuration directory joins the twin list.
    mirrorConfigDirectoryIntoTheTwinList(m);

    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    // The finding must be about the OVERRIDE COUNT, naming what it found and what it requires. A
    // preset finding would be wrong here: the preset genuinely is `none`, which is exactly why the
    // preset pin alone certified this run.
    //
    // ASSERT THE SENTENCE, NOT THE DIGIT (finding R2-IN-03). This used to read
    // `expect(r.stdout).toContain("2")`, and a multi-paragraph refusal satisfies a single-digit
    // substring almost unconditionally — a temp path, a line number, an unrelated count — so it told
    // a reader nothing about WHICH refusal fired, and the case's whole discrimination was carried by
    // the `/override/i` match below it. The fragment now carries the count in the POSITION the gate
    // interpolates it and the required value the gate names beside it, so what is asserted is the
    // override refusal rather than a number that appeared somewhere. The count is still DERIVED —
    // it is the same run-time `planted.value.overrides.size` this case asserted as its premise
    // above — because replacing a derived number with a literal to gain specificity would trade this
    // finding for this repository's named first failure class.
    expect(r.stdout).toContain(
      `applied ${String(planted.value.overrides.size)} per-role model override(s), and this gate requires 0`,
    );
    // Kept as a second, weaker assertion. It is not wrong — it was only carrying the whole case.
    expect(r.stdout).toMatch(/override/i);
    // …and it must fire BEFORE the byte comparison, or the pin is indistinguishable from ordinary
    // staleness.
    expect(
      r.stdout,
      "the assignment assertion must precede the byte comparison",
    ).not.toContain("STALE:");
  });

  it("Case 13 (RED): a mirrored run whose announced member count disagrees with the derived adapter count fails closed", () => {
    // A VACUITY FLOOR CATCHES AN EMPTY RESOLUTION AND NEVER A SILENTLY SHORT ONE. The announced
    // member count is therefore cross-checked against a count THIS GATE derived itself through
    // listAgentAdapters(); an announcement that only agreed with itself would prove nothing.
    const m = scriptRootMirror();
    shortenAnnouncedMemberCount(m);

    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    // BOTH numbers must be named, or the reader cannot tell which side is wrong — and they must be
    // named IN THE SENTENCE THAT REPORTS THEM (finding R2-IN-03). This used to be two bare
    // `toContain(String(n))` calls, which a multi-paragraph refusal satisfies for reasons that have
    // nothing to do with the disagreement being reported: either number could have come from a temp
    // path, a line number or the alias listing. The assertion below is the gate's own
    // member-count refusal with all three cardinalities in the positions the gate writes them, so it
    // identifies the refusal rather than finding digits in it.
    //
    // NO LITERAL IS INTRODUCED. Both numbers still come from the SAME directory listing this case
    // already read: the announced count is one short by construction — `shortenAnnouncedMemberCount`
    // drops the first member of the resolved map — and the derived and committed counts are the full
    // listing.
    const committed = readdirSync(join(ROOT, ".claude/agents")).filter((n) => n.endsWith(".md"));
    expect(committed.length, "PREMISE: the committed adapter set must be non-empty")
      .toBeGreaterThan(0);
    expect(r.stdout).toContain(
      `announced a resolution covering ${String(committed.length - 1)} role(s), while this gate ` +
        `derived ${String(committed.length)} regenerated adapter(s) through the shared adapter ` +
        `authority (set-equal to the ${String(committed.length)} committed adapter(s) by the check ` +
        "above). The two numbers must agree.",
    );
  });

  it("Case 14 (RED): a mirrored run that announces NO assignment line at all fails closed", () => {
    // Silence is not consent here either — the same direction Case 9 pins for the preset line. The
    // preset line is left INTACT so this case cannot pass through the preset-absent branch.
    const m = scriptRootMirror();
    stripAssignmentAnnouncement(m);

    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    expect(r.stdout).toMatch(/assignment/i);
  });

  it("Case 15 (PREMISE): the gate's own verdict line is parsed through the mirrored grammar's reader, not a hand-written literal", () => {
    // FINDING WR-04. This gate used to spell its own verdict marker, inside the file that argues the
    // marker must never be hand-spelled — and it was load-bearing rather than cosmetic, because
    // Cases 7 and 8 parse THIS gate's stdout, so they were reading that literal rather than
    // anything the generator emits.
    const src = readFileSync(GATE_JS, "utf8");
    expect(
      src.includes(MIRRORED_RESOLVED_PRESET_PREFIX),
      "the gate must SPELL no announcement marker of its own",
    ).toBe(false);
    expect(
      src.includes("mirroredResolvedPresetLine"),
      "the gate must produce its verdict through the exported emitter",
    ).toBe(true);

    // COMPARED, NOT EYEBALLED: the live verdict line must be byte-identical to what the emitter
    // produces for the preset this gate requires.
    const r = runGate();
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const verdict = r.stdout
      .split("\n")
      .map((l) => l.trimEnd())
      .filter((l) => l.startsWith(MIRRORED_RESOLVED_PRESET_PREFIX));
    expect(verdict).toHaveLength(1);
    expect(verdict[0]).toBe(mirroredResolvedPresetLine("none"));
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// THE EFFORT HALF OF THE SAME PIN (plan 34-03, D-06, RESEARCH Pitfall 3)
//
// Cases 7-15 pin the MODEL resolution. The generator performs a second resolution, `resolveEfforts`,
// whose output reaches the adapters as `effort:` lines, so a gate reading only the model
// announcements certifies an effort-configured regeneration as the zero-config output — finding
// CR-01 one dial over. The cases below are the effort twins of Cases 7, 9, 10, 12 and 14, plus one
// case over the whole announcement grammar family: no prefix may be a prefix of another.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

/**
 * Delete the ONE line of the mirrored generator that prints the announcement built by `builder`.
 *
 * The builder name is matched as `<builder>(` on a `console.log` line, and the match count is
 * asserted, so a rename cannot make this helper delete nothing and leave a case passing for the
 * wrong reason. `resolvedPresetLine(` is not a substring of `resolvedEffortPresetLine(` (the word
 * `Effort` sits between them), so the model helpers above and this one cannot hit each other's line.
 */
function stripGeneratorAnnouncement(m: string, builder: string): void {
  const p = join(m, "scripts", "generate-role-adapters.js");
  const lines = readFileSync(p, "utf8").split("\n");
  const at = lines
    .map((l, i) => [l, i] as const)
    .filter(([l]) => l.includes(`${builder}(`) && l.includes("console.log"));
  if (at.length !== 1) {
    throw new Error(
      `PREMISE: expected exactly one \`${builder}\` announcement in the mirrored generator, found ${String(at.length)}`,
    );
  }
  lines.splice(at[0][1], 1);
  writeFileSync(p, lines.join("\n"), "utf8");
}

describe("adapters-freshness.js — the EFFORT resolution is pinned to zero config too (plan 34-03, D-06)", () => {
  it("Case 16 (green): the verdict states that the mirrored generator resolved the effort preset as `none`", () => {
    const r = runGate();
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain(FRESH_MARKER);
    // Parsed through the mirrored effort grammar's own reader, and byte-compared to its emitter.
    expect(mirroredResolvedEffortPresetsIn(r.stdout)).toEqual(["none"]);
    const verdict = r.stdout
      .split("\n")
      .map((l) => l.trimEnd())
      .filter((l) => l.startsWith(MIRRORED_RESOLVED_EFFORT_PRESET_PREFIX));
    expect(verdict).toEqual([mirroredResolvedEffortPresetLine("none")]);
    // The gate spells no effort marker of its own (the WR-04 rule, for the effort grammar).
    expect(readFileSync(GATE_JS, "utf8").includes(MIRRORED_RESOLVED_EFFORT_PRESET_PREFIX)).toBe(false);
    expect(
      resolvedEffortPresetsIn(r.stdout),
      "the gate's verdict and the generator's announcement are different grammars",
    ).toEqual([]);
  });

  it("Case 17 (RED, absent effort preset line): a child that announces no effort preset fails closed, naming the absence", () => {
    const m = scriptRootMirror();
    stripGeneratorAnnouncement(m, "resolvedEffortPresetLine");

    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    expect(r.stdout).toContain("printed NO resolved effort preset line");
    expect(r.stdout).toContain('It requires "none"');
  });

  it("Case 18 (RED, absent effort assignment line): a child that announces no effort assignment fails closed, naming it", () => {
    // The effort PRESET line is left intact, so this case cannot pass through the preset-absent branch.
    const m = scriptRootMirror();
    stripGeneratorAnnouncement(m, "resolvedEffortAssignmentLine");

    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    expect(r.stdout).toContain("printed NO resolved effort assignment line");
  });

  it("Case 19 (RED, the FUTURE EDIT with an effort preset): a mirrored `models.effort.preset` makes the gate name effort preset `tiered`", () => {
    const m = scriptRootMirror();
    plantModelsConfig(m, { effort: { preset: "tiered" } });

    // THE PLANT'S OWN PREMISE, through the reader the generator uses: the MODEL resolution is the
    // zero-config one (so the model pins pass and cannot be what fires), and the EFFORT preset is not.
    const stems = listRoles(m).map((f) => f.slice(0, -".md".length));
    expect(stems.length).toBeGreaterThan(0);
    const planted = readModelsConfig(m, stems);
    expect(planted.ok, planted.ok ? "" : planted.reason).toBe(true);
    if (!planted.ok) return;
    expect(planted.value.preset, "PREMISE: the model preset stays `none`").toBe("none");
    expect(planted.value.overrides.size, "PREMISE: no model override was planted").toBe(0);
    expect(planted.value.effort.preset, "PREMISE: the effort preset is non-default").toBe("tiered");

    mirrorConfigDirectoryIntoTheTwinList(m);

    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    expect(r.stdout).toContain(
      'resolved the effort preset as "tiered", and this gate requires "none"',
    );
    expect(r.stdout, "the effort pin must fire BEFORE the byte comparison").not.toContain("STALE:");
  });

  it("Case 20 (RED, the roles HALF with no effort preset key): a mirrored effort override makes the gate name the override count", () => {
    const m = scriptRootMirror();
    // The stem is DERIVED from the mirror's own role corpus, never typed.
    const stems = listRoles(m).map((f) => f.slice(0, -".md".length));
    expect(stems.length).toBeGreaterThan(0);
    const victim = stems[0];
    plantModelsConfig(m, { effort: { roles: { [victim]: "max" } } });

    const planted = readModelsConfig(m, stems);
    expect(planted.ok, planted.ok ? "" : planted.reason).toBe(true);
    if (!planted.ok) return;
    expect(planted.value.preset, "PREMISE: the model preset stays `none`").toBe("none");
    expect(planted.value.effort.preset, "PREMISE: NO effort preset key — this is the roles half").toBe(
      "none",
    );
    expect(planted.value.effort.overrides.size, "PREMISE: exactly one effort override").toBe(1);

    mirrorConfigDirectoryIntoTheTwinList(m);

    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    // The sentence, with the derived count in the position the gate interpolates it.
    expect(r.stdout).toContain(
      `applied ${String(planted.value.effort.overrides.size)} per-role effort override(s), and this gate requires 0`,
    );
    expect(r.stdout).not.toContain("STALE:");
  });

  it("Case 21 (grammar family): no announcement prefix exported by model-tiers.js is a prefix of another, and no reader reads a sibling's line", () => {
    // DERIVED, both sides. The prefixes are every exported `*_PREFIX` string of the module; the
    // expected count is the number of exported anchored READERS (`*In` functions), since each grammar
    // is one prefix plus one reader. A grammar added without its reader, or a reader without its
    // prefix, moves one count and not the other.
    const exported = Object.entries(modelTiers as Record<string, unknown>);
    const prefixes = exported
      .filter(([k, v]) => k.endsWith("_PREFIX") && typeof v === "string")
      .map(([k, v]) => [k, v as string] as const)
      .sort(([a], [b]) => a.localeCompare(b));
    const readers = exported
      .filter(([k, v]) => /^[a-zA-Z]+sIn$/.test(k) && typeof v === "function")
      .map(([k, v]) => [k, v as (output: string) => unknown[]] as const);

    expect(
      prefixes.length,
      `compared ${String(prefixes.length)} announcement prefixes (${prefixes.map(([k]) => k).join(", ")}) against ${String(readers.length)} anchored readers`,
    ).toBe(readers.length);
    // Not vacuous: at least the three model grammars and the three effort grammars.
    expect(prefixes.length, "PREMISE: the family must hold the model AND effort grammars").toBeGreaterThanOrEqual(6);

    const collisions: string[] = [];
    for (const [ka, a] of prefixes) {
      for (const [kb, b] of prefixes) {
        if (ka === kb) continue;
        if (b.startsWith(a)) collisions.push(`${ka} is a prefix of ${kb}`);
      }
    }
    expect(collisions, `over ${String(prefixes.length)} prefixes`).toEqual([]);

    // The behavioural form of the same property: a stream carrying ONE line per prefix gives every
    // reader exactly ONE result, so no reader also reads a sibling grammar's line.
    const stream = prefixes.map(([, p]) => `${p}x`).join("\n");
    const counts = readers.map(([k, read]) => `${k}=${String(read(stream).length)}`);
    expect(counts).toEqual(readers.map(([k]) => `${k}=1`));
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// THE PER-ADAPTER MAPS (plan 34-19, D-24): the gate holds both dials' `byAdapter` to the adapters it
// compared, read through the ONE validator in scripts/model-tiers.ts and no second parse.
//
// Each row patches the mirrored generator's announcement CALL for one dial and leaves the render
// alone, so the adapter bytes stay the zero-config bytes and only the announcement disagrees. Every
// row runs for BOTH dials (RC-1).
// ═══════════════════════════════════════════════════════════════════════════════════════════════

/** The two dials' announcement calls as the compiled generator twin spells them. */
const ANNOUNCE_CALLS = [
  {
    dial: "model",
    call: "resolvedAssignmentLine(modelByAdapter, modelsConfig.overrides.size)",
    map: "modelByAdapter",
    prefix: modelTiers.RESOLVED_ASSIGNMENT_PREFIX,
    line: (m: ReadonlyMap<string, string>): string =>
      modelTiers.resolvedAssignmentLine(m as ReadonlyMap<string, modelTiers.ModelAlias>, 0),
    // A legal value other than the zero-config one, taken from the closed set rather than typed.
    other: modelTiers.MODEL_ALIASES.find((a) => a !== "inherit") as string,
  },
  {
    dial: "effort",
    call: "resolvedEffortAssignmentLine(effortByAdapter, modelsConfig.effort.overrides.size)",
    map: "effortByAdapter",
    prefix: modelTiers.RESOLVED_EFFORT_ASSIGNMENT_PREFIX,
    line: (m: ReadonlyMap<string, string>): string =>
      modelTiers.resolvedEffortAssignmentLine(m as ReadonlyMap<string, modelTiers.EffortLevel>, 0),
    other: modelTiers.EFFORT_LEVELS.find((l) => l !== "inherit") as string,
  },
] as const;

/** Replace one dial's announcement call in a script-root mirror's generator twin; the anchor must occur once. */
function replaceAnnouncementCall(m: string, from: string, to: string): void {
  const p = join(m, "scripts", "generate-role-adapters.js");
  const text = readFileSync(p, "utf8");
  const hits = text.split(from).length - 1;
  if (hits !== 1) {
    throw new Error(`PREMISE: expected exactly one \`${from}\` in the mirrored generator, found ${String(hits)}`);
  }
  writeFileSync(p, text.split(from).join(to), "utf8");
}

/** The adapter names the gate compares on the real tree: the committed listing, without `.md`. */
const committedAdapterNames = (): string[] =>
  readdirSync(join(ROOT, ".claude", "agents"))
    .filter((n) => n.endsWith(".md"))
    .map((n) => n.slice(0, -".md".length))
    .sort();

describe("adapters-freshness.js — the announced per-adapter maps (plan 34-19, D-24)", () => {
  for (const a of ANNOUNCE_CALLS) {
    it(`Case 22 (i) ${a.dial}: an announced map with ONE adapter renamed is refused, naming both key sets`, () => {
      const names = committedAdapterNames();
      expect(names.length, "PREMISE: the gate compares a non-empty listing").toBeGreaterThan(0);
      const victim = names[0];
      const renamed = `${victim}-renamed`;
      const m = scriptRootMirror();
      // The map keeps its size and its values, so the validator's count and agreement rules pass and
      // only the gate's key-set check can see the rename.
      replaceAnnouncementCall(
        m,
        a.call,
        a.call.replace(
          a.map,
          `new Map([...${a.map}].map(([n, v]) => [n === ${JSON.stringify(victim)} ? ${JSON.stringify(renamed)} : n, v]))`,
        ),
      );

      const r = runMirroredGate(m);
      expect(r.status, r.stdout + r.stderr).not.toBe(0);
      expect(r.stdout).not.toContain(FRESH_MARKER);
      expect(r.stdout).toContain(
        `announced ${a.dial} map names ${names.length} adapter(s), and they are not the ${names.length} adapter(s) this gate compared`,
      );
      // BOTH key sets are printed, and the difference is named on each side.
      const announced = names.map((n) => (n === victim ? renamed : n)).sort();
      expect(r.stdout).toContain(`  announced: ${announced.join(", ")}`);
      expect(r.stdout).toContain(`  compared:  ${names.join(", ")}`);
      expect(r.stdout).toContain(`  announced only: ${renamed}`);
      expect(r.stdout).toContain(`  compared only: ${victim}`);
      expect(r.stdout, "the map check must fire BEFORE the byte comparison").not.toContain("STALE:");
    });

    it(`Case 23 (ii) ${a.dial}: a map value other than zero-config while the list stays zero-config is refused by the reader's agreement rule, its reason relayed`, () => {
      const names = committedAdapterNames();
      const victim = names[0];
      // The payload the emitter would write for the zero-config tree, with ONE map value changed and
      // the list left at the zero-config set. The emitter cannot write this disagreement (it derives
      // the list from the map), so the one changed value is applied to its output.
      const zero = a.line(new Map(names.map((n) => [n, "inherit"])));
      const payload = JSON.parse(zero.slice(a.prefix.length)) as { byAdapter: Record<string, string> };
      payload.byAdapter[victim] = a.other;
      const line = `${a.prefix}${JSON.stringify(payload)}`;
      const m = scriptRootMirror();
      replaceAnnouncementCall(m, a.call, JSON.stringify(line));

      const r = runMirroredGate(m);
      expect(r.status, r.stdout + r.stderr).not.toBe(0);
      expect(r.stdout).not.toContain(FRESH_MARKER);
      // The gate's own sentence for an unreadable announcement, then the reader's reason, relayed.
      expect(r.stdout).toContain(
        a.dial === "model"
          ? "resolved-assignment line could not be read"
          : "resolved effort assignment line could not be read",
      );
      expect(r.stdout).toContain(`model-tiers: the resolved ${a.dial} assignment payload`);
      expect(r.stdout).toContain("must be the same set");
      expect(r.stdout).not.toContain("STALE:");
    });

    it(`Case 24 (iii) ${a.dial}: an announced map one SHORT of the adapters written is refused by the count cross-check`, () => {
      const m = scriptRootMirror();
      replaceAnnouncementCall(m, a.call, a.call.replace(a.map, `new Map([...${a.map}].slice(1))`));

      const r = runMirroredGate(m);
      expect(r.status, r.stdout + r.stderr).not.toBe(0);
      expect(r.stdout).not.toContain(FRESH_MARKER);
      const names = committedAdapterNames();
      expect(r.stdout).toContain(
        `announced ${a.dial === "model" ? "a" : "an effort"} resolution covering ${names.length - 1} role(s), while this gate derived ${names.length} regenerated adapter(s)`,
      );
    });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// ENGINEER LEVELS (plan 39-02, TIER-02, D-3, D-14). A leveled role's adapters are PINNED at zero
// config, so the freshness gate's zero-config expectation is per adapter: the LEVELS pin for a level
// adapter, `inherit` for every other one. A tree whose software-engineer.md declares levels and whose
// adapters were regenerated by the committed generator must therefore be fresh.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

/**
 * A script-root mirror whose software-engineer.md declares `levels: junior mid senior`, with its
 * committed adapter directory regenerated by the mirrored (committed) generator and no base engineer
 * adapter, so the mirror is the tree a correct levels commit leaves. (Plan 39-07) The live tree is
 * that tree now, so the mirror asserts the declaration and the missing base adapter as premises
 * rather than planting them.
 */
function levelsScriptRootMirror(): string {
  const m = scriptRootMirror();
  const role = join(m, "agent-factory", "roles", "software-engineer.md");
  const text = readFileSync(role, "utf8");
  if (!/^levels: junior mid senior$/m.test(text)) throw new Error("PREMISE: software-engineer.md declares `levels: junior mid senior`");
  if (existsSync(join(m, ".claude", "agents", "grugops-software-engineer.md"))) {
    throw new Error("PREMISE: the mirrored adapter directory carries no base grugops-software-engineer.md (D-13)");
  }
  const g = spawnSync("node", [join(m, "scripts", "generate-role-adapters.js")], { encoding: "utf8" });
  if (g.status !== 0) throw new Error(`PREMISE: the mirrored generator refused the levels mirror:\n${g.stdout}${g.stderr}`);
  return m;
}

describe("adapters-freshness.js — engineer levels are fresh at their zero-config pins (plan 39-02)", () => {
  it("levels: a regenerated levels mirror passes the gate, three level adapters in, the base adapter out", () => {
    const m = levelsScriptRootMirror();
    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain(FRESH_MARKER);
    // (Plan 47-14, 2026-12-03, D-08) plus the consultant's five lens adapters, which the mirror's consultant.md declares.
    expect(r.stdout).toContain(`${listRoles(ROOT).length - 1 + 3 + 5} adapter(s) compared`);
    expect(r.stdout).toContain("0 byte difference(s)");
  });

  it("levels RED: a committed junior adapter carrying `model: inherit` is stale, named by file", () => {
    const m = levelsScriptRootMirror();
    const p = join(m, ".claude", "agents", "grugops-software-engineer-junior.md");
    const text = readFileSync(p, "utf8");
    expect(text, "PREMISE: the junior adapter carries its D-14 pin").toContain("\nmodel: haiku\n");
    writeFileSync(p, text.replace("\nmodel: haiku\n", "\nmodel: inherit\n"), "utf8");
    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    expect(r.stdout).toContain("grugops-software-engineer-junior");
  });

  it("levels RED: a regeneration that ANNOUNCES junior at `inherit` is refused against junior's own zero-config value", () => {
    // The generator twin is made to announce junior at `inherit` and the coordinator at `haiku`
    // while the bytes stay pinned. The swap keeps the DISTINCT alias set unchanged, so only the
    // per-adapter zero-config expectation can see it: `inherit` is the zero-config value of every
    // non-level adapter and the wrong one for a level adapter.
    const m = levelsScriptRootMirror();
    const call = ANNOUNCE_CALLS[0];
    replaceAnnouncementCall(
      m,
      call.call,
      call.call.replace(
        call.map,
        `new Map([...${call.map}].map(([n, v]) => [n, n === "grugops-software-engineer-junior" ? "inherit" : n === "grugops-orchestrator" ? "haiku" : v]))`,
      ),
    );
    const r = runMirroredGate(m);
    expect(r.status, r.stdout + r.stderr).not.toBe(0);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    expect(r.stdout).toContain(
      'announced model map gives 2 adapter(s) a value other than its own zero-config value: grugops-orchestrator="haiku" (zero-config "inherit"), grugops-software-engineer-junior="inherit" (zero-config "haiku")',
    );
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// HOST SETS (plan 47-07, D-20, T-47-16)
//
// The gate compares every other host's committed role sub-agent set with a mirrored regeneration, by
// set (EXTRA and MISSING named by path) and by bytes, listed on both sides by
// install/kit-source.ts srcHostSubagentFiles. Every plant lands in a regenerated mirror.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

const HOST_ROWS = HOST_TOOLS.filter((h) => h.id !== "claude");

describe("host sets (47-07)", () => {
  it("the lister equals the renderer's own paths over a regenerated tree, for every host, launch agent excluded", () => {
    const m = mirror();
    const roles = listAgentAdapterSpecs(m).filter((s) => s.name !== "grugops-orchestrator");
    expect(roles.length, "PREMISE: role adapters exist").toBeGreaterThan(10);
    for (const h of HOST_ROWS) {
      expect(srcHostSubagentFiles(m, h.id), h.id).toEqual(roles.map((s) => subagentFileRel(h.id, s.name)).sort());
    }
    // A launch agent in the same directory is never a member.
    mkdirSync(join(m, ".opencode", "agents"), { recursive: true });
    writeFileSync(join(m, ".opencode", "agents", "grugops-orchestrator.md"), "launch\n", "utf8");
    expect(srcHostSubagentFiles(m, "opencode")).not.toContain(".opencode/agents/grugops-orchestrator.md");
    // An absent directory is the empty set; a host id that is not a non-Claude row is a caller defect.
    const empty = mkdtempSync(join(tmpdir(), "grugops-adapters-fresh-test-empty-"));
    tmpDirs.push(empty);
    for (const h of HOST_ROWS) expect(srcHostSubagentFiles(empty, h.id), h.id).toEqual([]);
    expect(() => srcHostSubagentFiles(m, "claude")).toThrow(/not a registry host other than claude/);
  });

  it("green: a mirror whose host sets were regenerated exits 0 with one PASS line per host", () => {
    const m = mirror();
    const r = runGate(m);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain(FRESH_MARKER);
    for (const h of HOST_ROWS) {
      const n = srcHostSubagentFiles(m, h.id)?.length ?? 0;
      expect(n, `PREMISE: the ${h.id} set is not empty`).toBeGreaterThan(0);
      expect(r.stdout).toContain(`PASS ${h.id}: ${n} role sub-agent file(s) compared in ${h.subagents.adapterDir}, 0 byte difference(s), set-equal.`);
    }
  });

  it("RED: a hand edit to one OpenCode file exits 1 naming it", () => {
    const m = mirror();
    const rel = ".opencode/agents/grugops-qe-e2e.md";
    const p = join(m, ...rel.split("/"));
    expect(existsSync(p), "PREMISE: the regenerated OpenCode file exists").toBe(true);
    writeFileSync(p, readFileSync(p, "utf8") + "<!-- hand-edited -->\n", "utf8");
    const r = runGate(m);
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    expect(r.stdout).toMatch(/STALE: 1 of \d+ committed opencode sub-agent file\(s\) differ/);
    expect(r.stdout).toContain(rel);
  });

  it("RED: an extra .pi/agents/grugops-stray.md exits 1 naming it as EXTRA", () => {
    const m = mirror();
    writeFileSync(join(m, ".pi", "agents", "grugops-stray.md"), "---\nname: grugops-stray\n---\n", "utf8");
    const r = runGate(m);
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    const line = r.stdout.split("\n").find((l) => l.includes("EXTRA")) ?? "";
    expect(line).toContain(".pi/agents/grugops-stray.md");
  });

  it("RED: a deleted Copilot file exits 1 naming it as MISSING", () => {
    const m = mirror();
    const rel = ".github/agents/grugops-security-nfr.agent.md";
    expect(existsSync(join(m, ...rel.split("/"))), "PREMISE: the regenerated Copilot file exists").toBe(true);
    rmSync(join(m, ...rel.split("/")));
    const r = runGate(m);
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).not.toContain(FRESH_MARKER);
    const line = r.stdout.split("\n").find((l) => l.includes("MISSING")) ?? "";
    expect(line).toContain(rel);
  });

  it("a user's own .github/agents/my-own.agent.md is ignored", () => {
    const m = mirror();
    writeFileSync(join(m, ".github", "agents", "my-own.agent.md"), "---\nname: my-own\n---\nmine\n", "utf8");
    const r = runGate(m);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain(FRESH_MARKER);
    expect(r.stdout).not.toContain("my-own");
  });

  it("fail-closed: a committed host directory that cannot be read fails by path, never as empty", (ctx) => {
    const m = mirror();
    const dir = join(m, ".codex", "agents");
    chmodSync(dir, 0o000);
    let readable = false;
    try {
      readdirSync(dir);
      readable = true;
    } catch {
      readable = false;
    }
    try {
      if (readable) {
        // The unreadable state cannot be made here: a user the mode does not stop (root), or Windows, where the
        // mode maps to the read-only attribute and the directory is still listed.
        ctx.skip("W50-T251: SKIPPED host sets (47-07): the unreadable-directory assertion — chmod 000 did not stop this user reading");
      }
      const r = runGate(m);
      expect(r.status, r.stdout + r.stderr).toBe(1);
      expect(r.stdout).not.toContain(FRESH_MARKER);
      expect(r.stdout).toContain("FAILED: .codex/agents/ (codex) exists in the tree under judgement but could not be read");
    } finally {
      chmodSync(dir, 0o755);
    }
  });
});
