// adapters-freshness.ts — grugops role-adapter drift gate (SPAWN-02).
//
// The seventeen Claude Code sub-agent adapters under .claude/agents are generated, never
// hand-maintained: they are committed solely as the deterministic product of
// scripts/generate-role-adapters.js. That contract only holds if the committed adapters stay in sync
// with the role corpus they point at. This gate proves it: regenerate the whole adapter directory
// into a throwaway temp mirror, then compare the committed directory against the fresh regeneration.
//
//   node scripts/adapters-freshness.js   # exit 0 = the committed adapters are fresh
//                                        # exit 1 = drift detected OR the regeneration failed
//
// This gate is STANDALONE — it is NOT folded into scripts/check-foundation-guards.ts. The
// established precedent is that a domain freshness check is its own package.json entry
// (freshness:adapters), so a stale adapter fails the build red on its own. It is the fifth instance
// of the mirror-spawn pattern already working in this tree (build output, catalog, context, queue,
// traceability), and it is modelled near-verbatim on scripts/catalog-freshness.ts.
//
// WHO INVOKES IT (Phase 27 / SPAWN-02). Until plan 27-11 the answer was "nobody": the
// package.json entry existed, but the continuous-integration workflow's gate block named this
// gate's three siblings and not this one, and it was the only freshness gate in the tree without a
// test file. A gate nothing re-runs fails nothing closed — it was the single gate that would have
// caught either of the two reproduced hand-edit bypasses, and a committed hand-edit to an adapter
// passed every gate. It is now wired at BOTH ends, deliberately:
//   • .github/workflows/ci.yml — the "Freshness gates + foundation guards (ubuntu only)" block runs
//     `npm run freshness:adapters` alongside its three siblings, so drift turns the build red;
//   • scripts/adapters-freshness.test.ts — spawns this committed .js directly, so the drift lane
//     survives a workflow refactor that drops or renames the step.
//
// TWO HALVES, not one. The analogs compare a single file; this gate compares a DIRECTORY, so it
// checks both:
//   • BYTES — every committed adapter against its regenerated counterpart;
//   • SET   — the two directory listings for exact set equality, reporting which members are EXTRA
//             and which are MISSING rather than only that the sets differ.
// Without the set half an orphaned adapter left behind by a deleted role passes freshness because
// nothing regenerates over it, and a missing adapter passes because nothing compares against it.
// Neither is visible to a byte comparison alone.
//
// SET MEMBERS ARE RELATIVE PATHS, not bare names (Phase 27 / KIT-02). Both listings come from
// scripts/kit-model.ts's listAgentAdapters(), the ONE answer in this tree to "what is an agent
// adapter". That authority recurses, because Claude Code discovers .claude/agents recursively and
// takes agent identity only from frontmatter — so a NESTED file the generator never produced is a
// live adapter, and it is inside this comparison as a named EXTRA member. Comparing full relative
// paths is also what keeps a nested entry from ever being folded into a top-level entry that
// happens to share a basename. This file carries NO directory listing of its own: a second
// derivation of the adapter rule is exactly the drift this gate exists to refuse.
//
// The generator keeps its OUT_DIR a fixed literal (.claude/agents) as a path-traversal mitigation
// (ASVS V12, T-27-28) and accepts no output flag. The gate never overrides it; instead it
// mirror-spawns — cpSync the generator twin, the kit-model twin it imports and the kit sources into
// a temp tree, then spawnSync the mirrored generator so it writes to <tmp>/.claude/agents while
// OUT_DIR stays a fixed literal.
//
// The COMMITTED .js twins are copied, not the .ts sources, because the committed output is what
// hosts and continuous integration actually run.
//
// Fail-closed (T-27-31): if the mirrored regeneration cannot run cleanly the gate NEVER reports
// "fresh" — it prints the generator's own output and exits non-zero. A broken generator must never
// be mistaken for an up-to-date adapter directory. A committed adapter that cannot be READ likewise
// fails, naming the file and the regeneration command, rather than being treated as
// absent-and-therefore-fine.
//
// The verdict states WHAT WAS CHECKED, not a bare "fresh": the number of adapters compared and the
// number of byte differences found, so a run that compared zero adapters is visible as the anomaly
// it is rather than reading as success.
//
// THE MIRRORED RUN'S RESOLUTION IS ASSERTED FROM ITS OWN STDOUT, NEVER INFERRED FROM THE TWIN LIST
// (plan 29.1-03, D-04, T-29.1-09). This is the FIFTH property of this gate, and it is recorded here
// beside the other four because it is the one that is easiest to delete by accident.
//
// Until this plan the gate met D-04 — "the committed adapters are the ZERO-CONFIG output" — by pure
// ABSENCE: the twin list below copies agent-factory/roles and agent-factory/packaging into the
// regeneration mirror and no configuration directory, so a config-reading generator inside that
// mirror finds nothing to read. That is the right answer for the wrong reason, because it is a
// property of what was NOT COPIED rather than of the run. The comment above the twin list already
// justifies mirroring `packaging` although the generator does not open it, so adding a configuration
// directory beside it is a plausible, well-intentioned edit — and the day it lands, this gate
// silently begins comparing a CONFIGURED regeneration against the committed zero-config adapters
// while every case in the repository stays green. Absence is not a pin.
//
// So the generator ANNOUNCES what it resolved and this gate ASSERTS it, through the grammars both
// sites share in scripts/model-tiers.ts. Three outcomes, three findings: the line is ABSENT (a
// failure, never an agreement — a gate that reads a missing line as consent is the shape this
// repository has paid for repeatedly), the line NAMES SOMETHING ELSE (the comparison is then about a
// different artifact than the one the committed adapters claim to be), or the line agrees and the
// gate proceeds. A stream carrying MORE THAN ONE line is ambiguous and is refused too: two
// announcements that disagree cannot both be the resolution this run used.
//
// THIS GATE NOW ASSERTS THE RESOLUTION, NOT ONE OF ITS INPUTS (finding CR-01, plan 29.1-07). The
// first version of this property asserted the PRESET alone, and `resolveModels` takes two inputs — a
// preset AND a sparse override map. A mirrored run under `{"models":{"roles":{...}}}` with no
// `preset` key truthfully announces `none`, so the pin built to stop "a configured regeneration
// certified as the zero-config output" certified exactly that: reproduced end to end, this gate
// printed its zero-config verdict and exited 0 while two adapters carried `model: opus`. Four facts
// are therefore asserted, each its own finding:
//
//   • the announced PRESET is `none`                        — the original assertion, unchanged;
//   • the announced OVERRIDE COUNT is 0                     — the half the preset line cannot see;
//   • the announced DISTINCT ALIAS SET is the zero-config   — derived from the degrading-policy
//     alias and nothing else                                  authority, never spelled here;
//   • the announced MEMBER COUNT equals the adapter count THIS GATE derived through
//     listAgentAdapters() — because a vacuity floor catches an EMPTY resolution and never a
//     silently SHORT one, and an announcement checked only against itself is that same floor. This
//     one is asserted AFTER the set half, which names WHICH member is extra or missing and is the
//     better finding for the defect that also moves this number.
//
// A payload this gate cannot READ is its own fourth outcome, refused by name rather than folded
// into the absent case: "the run announced nothing" and "the run announced something unreadable"
// have different remedies.
//
// THIS PHASE INTRODUCES NO ENVIRONMENT VARIABLE, and the pin deliberately does not use one. The
// existing `CHECK_ROOT` deletion below stands unchanged and is the only environment rule here. If a
// future revision ever adds a variable able to override the resolution — an "assume zero config"
// switch, a config-path override, anything of that shape — IT MUST BE `delete`d FROM `childEnv` BY
// NAME ALONGSIDE `CHECK_ROOT`, for the reason already recorded at that deletion: an inherited
// override would point the fresh regeneration back at the very tree it is meant to be compared
// against, and the gate would compare a tree with itself and always pass.
//
// Node stdlib ONLY — node:child_process, node:fs, node:os, node:path. Zero npm dependencies.
//
// Findings are written in CLEAR PROFESSIONAL VOICE (CLAUDE.md hard rule — this is a build-safety
// surface, never caveman voice).

import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, cpSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { listAgentAdapters, listAgentAdapterSpecs, type AgentAdapterSpec } from "./kit-model.js";
// (Plan 47-07) The host registry and the one lister of a host's committed role sub-agent files.
import { HOST_TOOLS } from "../install/host-tools.js";
import { srcHostSubagentFiles } from "../install/kit-source.js";
import {
  zeroConfigAssignments,
  mirroredResolvedEffortPresetLine,
  mirroredResolvedPresetLine,
  resolvedAssignmentsIn,
  resolvedEffortAssignmentsIn,
  resolvedEffortPresetsIn,
  resolvedPresetsIn,
  type EffortPresetName,
  type PresetName,
} from "./model-tiers.js";

// TWO ROOTS, deliberately separated (Phase 27 / SPAWN-02). They were implicitly one before, which
// is what made this gate impossible to point at a hermetic mirror.
//
// SCRIPT_ROOT stays fixed and script-relative: it is where the committed compiled twins the
// mirror-spawn copies (generate-role-adapters.js and the modules it imports) actually live, and those
// must be the ones continuous integration and host machines run — never a copy from an arbitrary
// mirror.
const SCRIPT_ROOT = join(import.meta.dirname, "..");

// KIT_ROOT is the tree whose adapters are being judged: the role and packaging sources fed to the
// mirrored generator, and the committed .claude/agents directory read back for comparison. It
// honors the SAME CHECK_ROOT override that check-foundation-guards.ts and check-kit-refs.ts already
// honor. Reusing the existing gate convention rather than inventing a fourth root variable is the
// point: the planted-bypass cases in scripts/adapters-freshness.test.ts mutate a temporary mirror
// and never the committed tree.
const KIT_ROOT = process.env.CHECK_ROOT
  ? process.env.CHECK_ROOT
  : SCRIPT_ROOT;

// The generator's fixed-literal output directory, mirrored here as a fixed literal too.
const ADAPTER_DIR = ".claude/agents";
const REGEN_CMD = "npm run generate:adapters";

// Unique temp mirror per run; cleaned up on EVERY exit path, including an uncaught throw.
const tmp = mkdtempSync(join(tmpdir(), "grugops-adapters-fresh-"));

function cleanup(): void {
  rmSync(tmp, { recursive: true, force: true });
}

// Registered IMMEDIATELY after the directory exists, so there is no window in which a throw can
// escape without removing it (IN-01). Everything below runs at module top level: the three cpSync
// calls and the rebuilt-adapter read are all unguarded, and an absent `agent-factory/packaging` in a
// CHECK_ROOT mirror threw past every handler and left <tmpdir>/grugops-adapters-fresh-* behind —
// reproduced before this line was added. A gate that accumulates state outside its own lifetime is a
// slow denial of service on the host (T-27-117).
//
// The exit HANDLER rather than a try/finally around the module body: this file is top-level script
// code, and wrapping it would re-indent every declaration for a two-line fix, burying the diff.
//
// The explicit cleanup() calls in die() and in the two tails are KEPT. rmSync with `force` is
// idempotent, so removing twice is harmless, and deleting them would leave the module depending
// entirely on a handler — 'exit' does not fire on a signal, on process.abort(), or when the process
// is torn down by the host, so the direct calls remain the primary path and this is the backstop.
process.on("exit", cleanup);

function die(message: string): never {
  cleanup();
  console.log(message);
  process.exit(1);
}

// ── Mirror-spawn regeneration ────────────────────────────────────────────────────
// Lay out <tmp>/scripts/{generate-role-adapters,kit-model,frontmatter}.js +
// <tmp>/agent-factory/{roles,packaging} + <tmp>/.claude/agents, then run the mirrored generator so
// its fixed-literal OUT_DIR resolves inside the mirror.
//
// THE TWIN LIST BELOW IS THE GENERATOR'S IMPORT CLOSURE AND MUST TRACK IT. It is hand-written rather
// than derived, and that is a deliberate trade: deriving it would mean writing a grammar for "what
// does this module import" inside a build-safety gate, which is a second grammar of exactly the kind
// finding WR-03 exists to delete. The trade is only acceptable because the failure direction is LOUD:
// an unmirrored import makes the mirrored generator fail to resolve it and exit non-zero, which the
// fail-closed branch below reports as "did not run cleanly" and the gate goes red. It can never pass
// while one file short. `frontmatter.js` joined the list in plan 27-23, when WR-03 moved the
// generator's frontmatter read onto the shared authority. `model-tiers.js` joined it in plan
// 29.1-01, when the generator stopped emitting `model: inherit` as a literal and began asking that
// module for each role's resolved alias — it is in the list for exactly one reason, that the
// generator now imports it, and the same reason is recorded in the generator's own import block.
// Plan 47-07 added four more, because the generator now also writes every other host's role
// sub-agent set: `host-subagents.js` (the renderer), `generate-host-entries.js` and `is-entry.js`
// (its imports), and `install/host-tools.js` (the host registry), mirrored into `<tmp>/install/`
// so the generator's `../install/host-tools.js` import resolves. The list is the same eight members
// as install/install.ts GENERATOR_TWINS, and install/install.test.ts holds the two equal.
//
// agent-factory/packaging is mirrored although the generator does not currently OPEN it: it is the
// declared upstream source for both adapter body shapes and for the capability vocabulary, so a
// future revision that consults it finds it here. Note that omitting an input would not have been
// silently unsafe either — an absent input makes the mirrored generator exit non-zero, which this
// gate reports as "did not run cleanly" rather than as fresh.
//
// The SCRIPT twins come from SCRIPT_ROOT (the committed compiled output under test); the KIT
// sources come from KIT_ROOT (the tree being judged, which may be a hermetic mirror).
mkdirSync(join(tmp, "scripts"), { recursive: true });
mkdirSync(join(tmp, "install"), { recursive: true });
mkdirSync(join(tmp, ADAPTER_DIR), { recursive: true });
cpSync(
  join(SCRIPT_ROOT, "scripts", "generate-role-adapters.js"),
  join(tmp, "scripts", "generate-role-adapters.js"),
);
cpSync(
  join(SCRIPT_ROOT, "scripts", "kit-model.js"),
  join(tmp, "scripts", "kit-model.js"),
);
cpSync(
  join(SCRIPT_ROOT, "scripts", "frontmatter.js"),
  join(tmp, "scripts", "frontmatter.js"),
);
cpSync(
  join(SCRIPT_ROOT, "scripts", "model-tiers.js"),
  join(tmp, "scripts", "model-tiers.js"),
);
cpSync(
  join(SCRIPT_ROOT, "scripts", "host-subagents.js"),
  join(tmp, "scripts", "host-subagents.js"),
);
cpSync(
  join(SCRIPT_ROOT, "scripts", "generate-host-entries.js"),
  join(tmp, "scripts", "generate-host-entries.js"),
);
cpSync(
  join(SCRIPT_ROOT, "scripts", "is-entry.js"),
  join(tmp, "scripts", "is-entry.js"),
);
cpSync(
  join(SCRIPT_ROOT, "install", "host-tools.js"),
  join(tmp, "install", "host-tools.js"),
);
cpSync(join(KIT_ROOT, "agent-factory", "roles"), join(tmp, "agent-factory", "roles"), {
  recursive: true,
});
cpSync(
  join(KIT_ROOT, "agent-factory", "packaging"),
  join(tmp, "agent-factory", "packaging"),
  { recursive: true },
);

// CHECK_ROOT is stripped from the child's environment on purpose. The mirrored generator resolves
// its own fixed-literal paths against its own location inside <tmp>, and it must keep doing so: if
// a future revision ever learned the same override, an inherited CHECK_ROOT would silently point
// the "fresh regeneration" back at the very tree it is meant to be compared against, and the gate
// would compare a tree with itself and always pass.
const childEnv = { ...process.env };
delete childEnv.CHECK_ROOT;

const r = spawnSync("node", [join(tmp, "scripts", "generate-role-adapters.js")], {
  encoding: "utf8",
  env: childEnv,
});

// ── Fail-closed: a non-zero regeneration NEVER falls through to "fresh" ──────────
if (r.status !== 0) {
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.stderr) process.stderr.write(r.stderr);
  die(
    "Adapter freshness check FAILED: the generator did not run cleanly — refusing to report the adapters as fresh.",
  );
}

// ── The D-04 pin: the mirrored run must say it resolved `none`, and be believed only then ────────
// Read out of the SAME stdout the fail-closed branch above already captures — an assertion added to
// an existing capture, not a new channel. Placed BEFORE the listing and the byte comparison on
// purpose: a configured regeneration also moves bytes, so a gate that let this fall through to the
// drift report would produce a finding that looks like ordinary staleness and says nothing about
// which resolution it compared.
const ZERO_CONFIG_PRESET: PresetName = "none";
const WHY_ZERO_CONFIG =
  "This gate's comparison is a statement about the ZERO-CONFIG output: the committed adapters are " +
  "the adapters the generator produces when nothing is configured (D-04). A mirrored run that " +
  "resolved anything else is comparing a different artifact than the one the committed adapters " +
  "claim to be, so its verdict — pass or fail — would carry no information about freshness.";

const announced = resolvedPresetsIn(r.stdout ?? "");
if (announced.length === 0) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration printed NO resolved-preset line, so this gate cannot tell which model resolution it compared. It requires "${ZERO_CONFIG_PRESET}".\n` +
      "An absent line is a FAILURE here and never an agreement: reading silence as consent would " +
      "make this pin stop working precisely when the generator stops announcing.\n" +
      `${WHY_ZERO_CONFIG}\nRun \`${REGEN_CMD}\` and confirm the generator still announces its resolved preset.`,
  );
}
if (announced.length > 1) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration printed ${announced.length} resolved-preset lines (${announced.map((p) => `"${p}"`).join(", ")}) — an ambiguous answer, refused rather than resolved by taking one of them. This gate requires exactly one, naming "${ZERO_CONFIG_PRESET}".\n${WHY_ZERO_CONFIG}`,
  );
}
const announcedPreset = announced[0];
if (announcedPreset !== ZERO_CONFIG_PRESET) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration resolved the model preset as "${announcedPreset}", and this gate requires "${ZERO_CONFIG_PRESET}".\n` +
      `${WHY_ZERO_CONFIG}\n` +
      "The likely cause is a configuration file reaching the regeneration mirror — check the twin " +
      "list in this script, and check the tree under judgement for a `models` block.",
  );
}

// ── The SECOND half of the same pin: the RESOLUTION, not one of its two inputs (CR-01) ───────────
//
// The preset assertion above observes ONE of `resolveModels`'s two inputs. A mirrored run under
// `{"models":{"roles":{...}}}` with no `preset` key truthfully announces `none` — the zero-config
// answer — while emitting adapters that are not the zero-config output. That was reproduced end to
// end against the committed .js: this gate printed the zero-config verdict and exited 0 with two
// adapters carrying `model: opus`, and `guard_model_assignment` passed green beside it. Every gate
// in the repository agreed while D-04 was false.
//
// So the same three-outcome discipline the preset pin uses is applied to the assignment line, and
// extended to a FOURTH outcome the preset grammar does not have: the reader returns no result, more
// than one result, or a single REFUSED result — each its own finding — and only then is the payload
// read. A refused payload is deliberately not folded into the absent case: "the run announced
// nothing" and "the run announced something this gate cannot read" have different remedies.
//
// THE REQUIRED VALUES ARE DERIVED PER ADAPTER FROM THE ZERO-CONFIG AUTHORITY, never spelled here
// (plan 39-02, D-3, D-14). `zeroConfigAssignments` over the adapter specs of the tree under judgement
// is the one implementation of "what does nothing configured resolve to": `inherit` for every
// non-level adapter and the LEVELS pin for every level adapter. There is no longer ONE zero-config
// alias: a leveled role's adapters are pinned at zero config, so a level adapter carrying `inherit`
// is stale here, and one carrying its pin is fresh. Keyed by the adapter name the spec derivation
// built, so this gate never builds a name from a stem.
let ZERO_CONFIG_SPECS: AgentAdapterSpec[] = [];
let ZERO_CONFIG_MODEL_BY_ADAPTER: Record<string, string> = {};
let ZERO_CONFIG_EFFORT_BY_ADAPTER: Record<string, string> = {};
try {
  ZERO_CONFIG_SPECS = listAgentAdapterSpecs(KIT_ROOT);
  const zero = zeroConfigAssignments(ZERO_CONFIG_SPECS);
  for (const spec of ZERO_CONFIG_SPECS) {
    const model = zero.models.get(spec.adapterStem);
    const effort = zero.efforts.get(spec.adapterStem);
    if (model === undefined || effort === undefined) {
      throw new Error(`the zero-config answer has no value for the adapter stem "${spec.adapterStem}"`);
    }
    ZERO_CONFIG_MODEL_BY_ADAPTER[spec.name] = model;
    ZERO_CONFIG_EFFORT_BY_ADAPTER[spec.name] = effort;
  }
} catch (e) {
  die(
    `Adapter freshness check FAILED: the zero-config answer could not be derived for the tree under judgement, so this gate has no value to require of any adapter — ${e instanceof Error ? e.message : String(e)}`,
  );
}
const ZERO_CONFIG_ALIASES = [...new Set(Object.values(ZERO_CONFIG_MODEL_BY_ADAPTER))].sort();
if (ZERO_CONFIG_ALIASES.length === 0) {
  die(
    "Adapter freshness check FAILED: the zero-config alias set derived from the adapter specs is EMPTY, so this gate has no alias to require. This is a defect in scripts/kit-model.ts or scripts/model-tiers.ts, not in the adapters.",
  );
}

const assignments = resolvedAssignmentsIn(r.stdout ?? "");
if (assignments.length === 0) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration printed NO resolved-assignment line, so this gate can see which PRESET the run was handed but not what the run RESOLVED. Announcing the preset alone is the half-blind pin finding CR-01 named.\n` +
      "An absent line is a FAILURE here and never an agreement, for the same reason the absent " +
      "preset line is.\n" +
      `${WHY_ZERO_CONFIG}\nRun \`${REGEN_CMD}\` and confirm the generator still announces its resolved assignment.`,
  );
}
if (assignments.length > 1) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration printed ${assignments.length} resolved-assignment lines — an ambiguous answer, refused rather than resolved by taking one of them. This gate requires exactly one.\n${WHY_ZERO_CONFIG}`,
  );
}
const assignment = assignments[0];
if (!assignment.ok) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration's resolved-assignment line could not be read.\n${assignment.reason}\n${WHY_ZERO_CONFIG}`,
  );
}

if (assignment.value.overrides !== 0) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration applied ${assignment.value.overrides} per-role model override(s), and this gate requires 0.\n` +
      `${WHY_ZERO_CONFIG}\n` +
      "THIS IS THE HALF THE PRESET ASSERTION ABOVE CANNOT SEE (finding CR-01): a `models.roles` " +
      "block with no `preset` key resolves the preset as \"none\" while overriding individual roles, " +
      "so the preset line reads exactly as it does under zero configuration.\n" +
      "The likely cause is a configuration file reaching the regeneration mirror — check the twin " +
      "list in this script, and check the tree under judgement for a `models.roles` block.",
  );
}

const announcedAliases = [...assignment.value.aliases].sort();
if (
  announcedAliases.length !== ZERO_CONFIG_ALIASES.length ||
  announcedAliases.some((a, i) => a !== ZERO_CONFIG_ALIASES[i])
) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration emitted the model alias(es) ${announcedAliases.map((a) => `"${a}"`).join(", ")}, and this gate requires exactly ${ZERO_CONFIG_ALIASES.map((a) => `"${a}"`).join(", ")}.\n` +
      `${WHY_ZERO_CONFIG}\n` +
      "The alias set is asserted BESIDE the counts because it is the one that survives a resolution " +
      "reached by a route this gate did not anticipate: whatever produced them, an adapter carrying " +
      "anything other than the zero-config alias is not the zero-config output.",
  );
}

// ── The EFFORT half of the same pin (plan 34-03, D-06, RESEARCH Pitfall 3) ───────────────────────
//
// The model pins above observe the MODEL resolution only. The generator performs a second
// resolution — `resolveEfforts`, over `models.effort.preset` and `models.effort.roles` — whose output
// reaches the adapters as `effort:` lines. A mirrored run under `{"models":{"effort":{...}}}`
// announces the zero-config MODEL resolution truthfully while emitting adapters that are not the
// zero-config output, which is finding CR-01 again one dial over. So the effort announcements are
// asserted with the same discipline: no line, more than one, a refused payload and a wrong value are
// each their own finding, and an absent line is never read as agreement (DC-1).
//
// The required level set is DERIVED from the same per-adapter zero-config answer as the alias set
// above, never spelled here. The role-count cross-check sits beside the model one, after the set half
// below, for the reason recorded there.
const ZERO_CONFIG_EFFORT_PRESET: EffortPresetName = "none";
const ZERO_CONFIG_EFFORT_LEVELS = [...new Set(Object.values(ZERO_CONFIG_EFFORT_BY_ADAPTER))].sort();
if (ZERO_CONFIG_EFFORT_LEVELS.length === 0) {
  die(
    "Adapter freshness check FAILED: the zero-config effort level set derived from the adapter specs is EMPTY, so this gate has no level to require. This is a defect in scripts/kit-model.ts or scripts/model-tiers.ts, not in the adapters.",
  );
}

const announcedEfforts = resolvedEffortPresetsIn(r.stdout ?? "");
if (announcedEfforts.length === 0) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration printed NO resolved effort preset line, so this gate cannot tell which effort resolution it compared. It requires "${ZERO_CONFIG_EFFORT_PRESET}".\n` +
      "An absent line is a FAILURE here and never an agreement, for the same reason the absent " +
      "model preset line is.\n" +
      `${WHY_ZERO_CONFIG}\nRun \`${REGEN_CMD}\` and confirm the generator still announces its resolved effort preset.`,
  );
}
if (announcedEfforts.length > 1) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration printed ${announcedEfforts.length} resolved effort preset lines (${announcedEfforts.map((p) => `"${p}"`).join(", ")}) — an ambiguous answer, refused rather than resolved by taking one of them. This gate requires exactly one, naming "${ZERO_CONFIG_EFFORT_PRESET}".\n${WHY_ZERO_CONFIG}`,
  );
}
const announcedEffortPreset = announcedEfforts[0];
if (announcedEffortPreset !== ZERO_CONFIG_EFFORT_PRESET) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration resolved the effort preset as "${announcedEffortPreset}", and this gate requires "${ZERO_CONFIG_EFFORT_PRESET}".\n` +
      `${WHY_ZERO_CONFIG}\n` +
      "The likely cause is a configuration file reaching the regeneration mirror — check the twin " +
      "list in this script, and check the tree under judgement for a `models.effort` block.",
  );
}

const effortAssignments = resolvedEffortAssignmentsIn(r.stdout ?? "");
if (effortAssignments.length === 0) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration printed NO resolved effort assignment line, so this gate can see which effort PRESET the run was handed but not what its effort resolution PRODUCED.\n` +
      "An absent line is a FAILURE here and never an agreement.\n" +
      `${WHY_ZERO_CONFIG}\nRun \`${REGEN_CMD}\` and confirm the generator still announces its resolved effort assignment.`,
  );
}
if (effortAssignments.length > 1) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration printed ${effortAssignments.length} resolved effort assignment lines — an ambiguous answer, refused rather than resolved by taking one of them. This gate requires exactly one.\n${WHY_ZERO_CONFIG}`,
  );
}
const effortAssignment = effortAssignments[0];
if (!effortAssignment.ok) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration's resolved effort assignment line could not be read.\n${effortAssignment.reason}\n${WHY_ZERO_CONFIG}`,
  );
}

if (effortAssignment.value.overrides !== 0) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration applied ${effortAssignment.value.overrides} per-role effort override(s), and this gate requires 0.\n` +
      `${WHY_ZERO_CONFIG}\n` +
      "This is the half the effort preset assertion above cannot see: a `models.effort.roles` " +
      "block with no `preset` key resolves the effort preset as \"none\" while overriding " +
      "individual roles.\n" +
      "The likely cause is a configuration file reaching the regeneration mirror — check the twin " +
      "list in this script, and check the tree under judgement for a `models.effort.roles` block.",
  );
}

const announcedLevels = [...effortAssignment.value.levels].sort();
if (
  announcedLevels.length !== ZERO_CONFIG_EFFORT_LEVELS.length ||
  announcedLevels.some((l, i) => l !== ZERO_CONFIG_EFFORT_LEVELS[i])
) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration resolved the effort level(s) ${announcedLevels.map((l) => `"${l}"`).join(", ")}, and this gate requires exactly ${ZERO_CONFIG_EFFORT_LEVELS.map((l) => `"${l}"`).join(", ")}.\n` +
      `${WHY_ZERO_CONFIG}\n` +
      "Whatever produced them, an adapter carrying an effort level other than the zero-config one " +
      "is not the zero-config output.",
  );
}

// ── List both sides through the ONE adapter authority ────────────────────────────
// listAgentAdapters() is asked twice with two explicit roots: the tree under judgement, and the
// fresh regeneration. It THROWS rather than returning an empty array on a missing, unreadable or
// zero-entry directory, so each call is wrapped to keep this gate's own fail-closed wording — which
// names the directory and tells the reader what to run — while CARRYING the thrown message through
// rather than discarding the one piece of information that says which directory failed and why.
const listAdapters = (root: string, what: string): string[] => {
  try {
    return listAgentAdapters(root);
  } catch (e) {
    die(
      `Adapter freshness check FAILED: cannot read the ${what} adapter directory ${join(root, ADAPTER_DIR)} — ${e instanceof Error ? e.message : String(e)}\nRun \`${REGEN_CMD}\` and commit the result.`,
    );
  }
};

const committedNames = listAdapters(KIT_ROOT, "committed");
const rebuiltNames = listAdapters(tmp, "regenerated");

// A regeneration that produced nothing is the anomaly, never "nothing to compare, therefore fine".
// This branch is KEPT even though the authority's own vacuity refusal normally fires first: that
// refusal covers "the directory is unreadable or holds no adapters", while this covers the distinct
// condition of a generator that exited 0 and emitted nothing into a directory this gate itself
// created. Both directions fail closed, and a run that compared zero adapters is reported as the
// anomaly it is rather than reading as success.
if (rebuiltNames.length === 0) {
  die(
    `Adapter freshness check FAILED: the generator ran cleanly but produced no adapters in ${ADAPTER_DIR} — refusing to report an empty regeneration as fresh.`,
  );
}

// ── Half one: SET equality, reporting extras and missing by RELATIVE PATH ────────
// An orphan left behind by a deleted role is invisible to a byte comparison (nothing regenerates
// over it) and so is a deleted adapter (nothing compares against it). Both are named here.
// Members are FULL relative paths, so a nested orphan is its own named member and can never be
// folded into a top-level entry sharing its basename.
const extra = committedNames.filter((n) => !rebuiltNames.includes(n));
const missing = rebuiltNames.filter((n) => !committedNames.includes(n));
if (extra.length > 0 || missing.length > 0) {
  let why = `STALE: ${ADAPTER_DIR} — the committed adapter set differs from a fresh regeneration (${committedNames.length} committed, ${rebuiltNames.length} regenerated).`;
  if (extra.length > 0) {
    why += `\n  ${extra.length} EXTRA committed adapter(s) that the generator does not produce (an orphan left by a deleted role): ${extra.join(", ")}`;
  }
  if (missing.length > 0) {
    why += `\n  ${missing.length} MISSING adapter(s) that the generator produces but the tree does not carry: ${missing.join(", ")}`;
  }
  die(`${why}\nRun \`${REGEN_CMD}\` and commit the result.`);
}

// ── The MEMBER-COUNT cross-check, against a listing THIS GATE derived itself ──────
//
// PLACED AFTER THE SET HALF, DELIBERATELY. An orphan or a missing adapter also moves this number,
// and the set half names WHICH member is extra or missing — a strictly better finding for the same
// defect. A cross-check placed above it would preempt that finding and report an arithmetic
// disagreement instead. By this line the two listings are provably set-equal, so the number below
// is the one the announcing run actually produced.
//
// Still BEFORE the byte comparison, so a short resolution is never reported as ordinary staleness.
//
// WHY IT IS CHECKED AGAINST A DERIVATION OF THIS GATE'S OWN. A vacuity floor catches an EMPTY
// resolution and never a silently SHORT one, and an announcement cross-checked against nothing but
// itself is exactly that vacuity floor with more arithmetic. The expected number is therefore read
// off `listAgentAdapters()` — the one authority in this tree for what an adapter is — rather than
// off a constant or off the announcement. The same discipline is recorded on `tieredCorpusRefusals`
// in scripts/model-tiers.ts, which derives its row count independently of the loop that consumes it.
if (assignment.value.roles !== rebuiltNames.length) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration announced a resolution covering ${assignment.value.roles} role(s), while this gate derived ${rebuiltNames.length} regenerated adapter(s) through the shared adapter authority (set-equal to the ${committedNames.length} committed adapter(s) by the check above). The two numbers must agree.\n` +
      `${WHY_ZERO_CONFIG}\n` +
      "The count is cross-checked against a derivation this gate made itself precisely because an " +
      "announcement that only agreed with itself would catch an EMPTY resolution and never a " +
      "silently SHORT one.\n" +
      `Run \`${REGEN_CMD}\` and commit the result.`,
  );
}

// The EFFORT member count, cross-checked against the same derived listing for the same reason
// (plan 34-03). An effort announcement covering fewer roles than the adapters the run wrote is a
// silently short resolution, not a zero-config one.
if (effortAssignment.value.roles !== rebuiltNames.length) {
  die(
    `Adapter freshness check FAILED: the mirrored regeneration announced an effort resolution covering ${effortAssignment.value.roles} role(s), while this gate derived ${rebuiltNames.length} regenerated adapter(s) through the shared adapter authority (set-equal to the ${committedNames.length} committed adapter(s) by the check above). The two numbers must agree.\n` +
      `${WHY_ZERO_CONFIG}\n` +
      `Run \`${REGEN_CMD}\` and commit the result.`,
  );
}

// ── The PER-ADAPTER MAPS, both dials (plan 34-19, D-24) ──────────────────────────
//
// Each assignment announcement now carries `byAdapter`: the value the generator resolved for every
// adapter it wrote, keyed by adapter name. The announcements were read above through the ONE
// validator in scripts/model-tiers.ts, which already proved that each map has `roles` entries and
// that its distinct values are the announced list; this gate does not parse the payload a second
// time. What only this gate can check is the map against the adapters IT compared, so two more
// findings are asked here, per dial, each its own failure and never an agreement:
//
//   1. the announced key set equals the names of the adapters this gate compared (the regenerated
//      listing above, set-equal to the committed one, each name without `.md`) — a map keyed by
//      anything else, or naming an adapter the run did not write, describes some other artifact;
//   2. every announced value is THAT ADAPTER'S OWN zero-config value, which this gate already derived
//      (`ZERO_CONFIG_MODEL_BY_ADAPTER`, `ZERO_CONFIG_EFFORT_BY_ADAPTER`, plan 39-02) — the list check
//      above sees only the distinct set, and this is the per-member statement of the same
//      requirement. A level adapter's zero-config value is its LEVELS pin, so `inherit` there is
//      stale, and a non-level adapter's is `inherit`, so a pin there is stale.
//
// The compared names are derived from the listing this gate already compares, and their count is
// asserted against it, so the expected key set cannot be shorter than the comparison it stands for.
const comparedAdapterNames = rebuiltNames.map((n) => (n.endsWith(".md") ? n.slice(0, -".md".length) : n)).sort();
if (
  comparedAdapterNames.length !== rebuiltNames.length ||
  new Set(comparedAdapterNames).size !== rebuiltNames.length
) {
  die(
    `Adapter freshness check FAILED: the ${rebuiltNames.length} regenerated adapter file(s) yielded ${new Set(comparedAdapterNames).size} distinct adapter name(s), so this gate has no key set to require of the announced maps. This is a defect in this gate, not in the adapters.`,
  );
}

// The zero-config record must cover exactly the adapters this gate compared: a spec the generator did
// not write, or an adapter no spec derives, leaves an adapter with no expected value or an expected
// value for nothing, and neither is fresh (plan 39-02).
const zeroConfigNames = Object.keys(ZERO_CONFIG_MODEL_BY_ADAPTER).sort();
if (
  zeroConfigNames.length !== comparedAdapterNames.length ||
  zeroConfigNames.some((n, i) => n !== comparedAdapterNames[i])
) {
  die(
    `Adapter freshness check FAILED: the adapter specs derived from the tree under judgement name ${zeroConfigNames.length} adapter(s), and they are not the ${comparedAdapterNames.length} adapter(s) the mirrored regeneration wrote. The two sets must be equal before any zero-config value means anything.\n` +
      `  derived:     ${zeroConfigNames.join(", ")}\n` +
      `  regenerated: ${comparedAdapterNames.join(", ")}\n` +
      `Run \`${REGEN_CMD}\` and commit the result.`,
  );
}

/** The two map findings for one dial. Each mismatch prints both sides. */
function checkAnnouncedMap(
  dial: "model" | "effort",
  byAdapter: Readonly<Record<string, string>>,
  zeroConfig: Readonly<Record<string, string>>,
): void {
  const announcedNames = Object.keys(byAdapter).sort();
  const onlyAnnounced = announcedNames.filter((n) => !comparedAdapterNames.includes(n));
  const onlyCompared = comparedAdapterNames.filter((n) => !announcedNames.includes(n));
  if (
    announcedNames.length !== comparedAdapterNames.length ||
    onlyAnnounced.length > 0 ||
    onlyCompared.length > 0
  ) {
    die(
      `Adapter freshness check FAILED: the mirrored regeneration's announced ${dial} map names ${announcedNames.length} adapter(s), and they are not the ${comparedAdapterNames.length} adapter(s) this gate compared. The two key sets must be equal.\n` +
        `  announced: ${announcedNames.join(", ")}\n` +
        `  compared:  ${comparedAdapterNames.join(", ")}\n` +
        (onlyAnnounced.length > 0 ? `  announced only: ${onlyAnnounced.join(", ")}\n` : "") +
        (onlyCompared.length > 0 ? `  compared only: ${onlyCompared.join(", ")}\n` : "") +
        `${WHY_ZERO_CONFIG}\nRun \`${REGEN_CMD}\` and commit the result.`,
    );
  }
  // Every key is in the zero-config record: the key set was proven equal to the compared adapters
  // just above, and the compared adapters were proven equal to the derived spec names before this
  // function is called. A missing expectation is still named rather than compared silently.
  const offZero = announcedNames.filter((n) => byAdapter[n] !== zeroConfig[n]);
  if (offZero.length > 0) {
    die(
      `Adapter freshness check FAILED: the mirrored regeneration's announced ${dial} map gives ${offZero.length} adapter(s) a value other than its own zero-config value: ${offZero.map((n) => `${n}=${JSON.stringify(byAdapter[n])} (zero-config ${zeroConfig[n] === undefined ? "UNDEFINED — no adapter spec derives this name" : JSON.stringify(zeroConfig[n])})`).join(", ")}. This gate requires every adapter at its own zero-config value: \`inherit\` for a non-level adapter and the LEVELS pin for a level adapter.\n` +
        `${WHY_ZERO_CONFIG}`,
    );
  }
}
checkAnnouncedMap("model", assignment.value.byAdapter, ZERO_CONFIG_MODEL_BY_ADAPTER);
checkAnnouncedMap("effort", effortAssignment.value.byAdapter, ZERO_CONFIG_EFFORT_BY_ADAPTER);

// ── Half two: BYTE comparison over the (now provably equal) member set ───────────
// Both sides are read by the SAME relative path, so a nested member is byte-compared at its own
// depth rather than by basename.
const differing: string[] = [];
for (const name of committedNames) {
  let committed: Buffer;
  try {
    committed = readFileSync(join(KIT_ROOT, ADAPTER_DIR, name));
  } catch {
    // Fail-closed: an unreadable committed adapter is never treated as absent-and-therefore-fine.
    die(
      `Adapter freshness check FAILED: ${ADAPTER_DIR}/${name} could not be read — run \`${REGEN_CMD}\` and commit it.`,
    );
  }
  const rebuilt = readFileSync(join(tmp, ADAPTER_DIR, name));
  if (!committed.equals(rebuilt)) differing.push(name);
}

// ── Every other host's role sub-agent set: SET, then BYTES (plan 47-07, D-20, T-47-16) ──────────
// The generator writes one role sub-agent file per non-coordinator adapter for each registry row
// other than `claude`. Each committed set is compared with the mirror's regenerated set, both listed
// by install/kit-source.ts srcHostSubagentFiles (the one lister; a user's own agent file and the
// launch agent are never members). The two halves are the ones above: an EXTRA or MISSING file is
// named by path, and a file whose bytes differ is named with both byte lengths. A listing that comes
// back null (a directory that exists and cannot be read) fails closed by path, and a regeneration that
// wrote no file for a host is the anomaly, never "nothing to compare". Every host is compared before
// the verdict, so one run names every stale set and the Claude result together.
const hostFindings: string[] = [];
const hostPass: string[] = [];
for (const row of HOST_TOOLS) {
  if (row.id === "claude") continue;
  const dir = row.subagents.adapterDir;
  const committedHost = srcHostSubagentFiles(KIT_ROOT, row.id);
  const rebuiltHost = srcHostSubagentFiles(tmp, row.id);
  if (committedHost === null) {
    hostFindings.push(
      `FAILED: ${dir} (${row.id}) exists in the tree under judgement but could not be read, so its sub-agent set is unknown, which is not the same as empty — make it readable, run \`${REGEN_CMD}\` and commit the result.`,
    );
    continue;
  }
  if (rebuiltHost === null || rebuiltHost.length === 0) {
    hostFindings.push(
      `FAILED: the generator ran cleanly but the regenerated ${dir} (${row.id}) ${rebuiltHost === null ? "could not be read" : "holds no role sub-agent file"} — refusing to report the ${row.id} set as fresh.`,
    );
    continue;
  }
  const hostExtra = committedHost.filter((f) => !rebuiltHost.includes(f));
  const hostMissing = rebuiltHost.filter((f) => !committedHost.includes(f));
  if (hostExtra.length > 0 || hostMissing.length > 0) {
    let why = `STALE: ${dir} (${row.id}) — the committed role sub-agent set differs from a fresh regeneration (${committedHost.length} committed, ${rebuiltHost.length} regenerated).`;
    if (hostExtra.length > 0) {
      why += `\n  ${hostExtra.length} EXTRA committed file(s) that the generator does not produce: ${hostExtra.join(", ")}`;
    }
    if (hostMissing.length > 0) {
      why += `\n  ${hostMissing.length} MISSING file(s) that the generator produces but the tree does not carry: ${hostMissing.join(", ")}`;
    }
    hostFindings.push(why);
    continue;
  }
  const hostDiffering: string[] = [];
  for (const rel of committedHost) {
    let committed: Buffer;
    try {
      committed = readFileSync(join(KIT_ROOT, ...rel.split("/")));
    } catch {
      hostDiffering.push(`${rel} (committed file could not be read)`);
      continue;
    }
    const rebuilt = readFileSync(join(tmp, ...rel.split("/")));
    if (!committed.equals(rebuilt)) {
      hostDiffering.push(`${rel} (committed ${committed.length} byte(s), regenerated ${rebuilt.length} byte(s))`);
    }
  }
  if (hostDiffering.length > 0) {
    hostFindings.push(
      `STALE: ${hostDiffering.length} of ${committedHost.length} committed ${row.id} sub-agent file(s) differ from a fresh regeneration: ${hostDiffering.join(", ")}`,
    );
    continue;
  }
  hostPass.push(`PASS ${row.id}: ${committedHost.length} role sub-agent file(s) compared in ${dir}, 0 byte difference(s), set-equal.`);
}

cleanup();

if (differing.length > 0 || hostFindings.length > 0) {
  if (differing.length > 0) {
    console.log(
      `STALE: ${differing.length} of ${committedNames.length} committed adapter(s) differ from a fresh regeneration: ${differing.join(", ")}`,
    );
  }
  for (const line of [...hostPass, ...hostFindings]) console.log(line);
  console.log(`Run \`${REGEN_CMD}\` and commit the result.`);
  process.exit(1);
}

// The verdict states the RESOLUTION it compared beside what it compared. `announcedPreset` is the
// value this run read off the child's stdout and asserted above — the same value, not a restatement
// of the requirement — so the line cannot claim a resolution the gate did not actually observe.
//
// THE SECOND LINE IS EMITTED, NOT SPELLED (finding WR-04). This file used to hand-write that
// marker, in the same file whose header argues the marker must never be hand-written, and it was
// load-bearing rather than cosmetic: on the success path the child's stdout is not forwarded, so
// this gate's own oracle was parsing that literal instead of anything the generator emits. The line
// now comes from `mirroredResolvedPresetLine`, declared in scripts/model-tiers.ts beside the reader
// that parses it, so the marker has ONE owner and neither consumer spells it.
//
// The reason the line ends without a full stop SURVIVES that change, because the line is still
// parsed: trailing punctuation would become part of the parsed value and turn `none` into `none.`.
// Measured, not assumed — that is exactly how the first draft of this line failed its own case. It
// is enforced at the emitter now rather than here.
//
// The THIRD line is the effort verdict (plan 34-03), emitted through its own grammar for the same
// reason, and carrying `announcedEffortPreset`, the value this run read and asserted above.
for (const line of hostPass) console.log(line);
console.log(
  `Adapters fresh: ${committedNames.length} adapter(s) compared in ${ADAPTER_DIR}, 0 byte difference(s), directory listings set-equal.\n${mirroredResolvedPresetLine(announcedPreset)}\n${mirroredResolvedEffortPresetLine(announcedEffortPreset)}`,
);
process.exit(0);
