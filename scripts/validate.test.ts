// validate.test.ts — VAL-01 / VAL-02 self-test for scripts/validate-agent-factory.js
// (Vitest port of validate.test.sh).
//
// Proves the structure validator both PASSES and FAILS — the no-fabrication contract demands a
// gate that can actually fail. It drives the COMPILED validator (.js) with VALIDATE_KIT_ROOT /
// VALIDATE_ROOT set separately (the two-root contract) and asserts:
//   (a) grugops's OWN tree (D-42 self-test)          → GREEN bare AND --strict
//   (b) a minimal GOOD fixture tree                    → exit 0
//   (c) six one-mutation BAD fixture trees             → nonzero + the finding naming the defect
//   (d) the warn-only fixture                          → exit 0 bare, nonzero under --strict (D-44)
//   (e) TWO-ROOT split (VAL-02): GOOD split passes; BAD missing-kit fails naming a missing role;
//       BAD UNSET-kit errors with the literal (C3) message (the no-`.`-fallback / SC4 proof)
//   (g) NULL-LITERAL fail-closed regression (CR-03): null-literal config + plugin.json each
//       degrade to a 'not a JSON object' finding, NOT a TypeError crash
//   (h) OPTIONAL-ENUM recognition (D-14): bad asvs_level / test_integrity=off /
//       production_requires_human_confirmation=false each fail red + name the key; absent keys pass
//   (i) DERIVED KIT SETS (KIT-02 / D-19, Phase 27): the role and workflow name lists follow the
//       FILESYSTEM through kit-model, not a frozen array. Plant an 18th role and a 20th workflow
//       into a temp kit and the validator must SEE them; pin the extension shape so no path join
//       can produce a doubled `.md`; and prove an unreadable kit directory still degrades to a
//       'missing required' finding rather than an unhandled kit-model throw.
//   (j) PHASE 30 (D-05 / D-08 / AUTO-07): the `autonomy` scalar is RETIRED — its presence is now
//       the refusal and its absence is clean — and the `checkpoints` matrix is FORM-CHECKED against
//       the imported roster: an unknown id or a non-canonical disposition is refused by name, while
//       an absent object and an absent id stay the lean default. The shipped and fixture config
//       surfaces are scanned, over a DISCOVERED set with an asserted count, for the retired key.
//
// Two-root resolution (VAL-02 / D-08): KIT_ROOT comes ONLY from VALIDATE_KIT_ROOT (no default);
// STATE_ROOT from VALIDATE_ROOT (else repo root). The single-tree fixtures point BOTH roots at the
// same tree; the split fixtures are built hermetically in a temp dir from scripts/fixtures/good.
// NOTHING outside the temp dir is mutated. Spawns the COMMITTED compiled .js (never the .ts).

import { describe, it, expect, afterAll } from "vitest";
import { execFileSync, spawnSync, type SpawnSyncReturns } from "node:child_process";
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, win32 } from "node:path";
import ts from "typescript";
import { TICKET_KEYS } from "./board-model.js";
// THE ONE published-path normalizer (plan 33-03). Imported for the census below, NOT because the
// census is published — it is a test-internal comparison against `git ls-files`, and the file
// would otherwise carry a second definition of the same one-liner (RESEARCH Pitfall 3, D-15).
import { toPosixWith } from "./posix-path.js";
import { pathToFileURL } from "node:url";
// (Plan 34-06, D-11) The host registry the validator's dispatch-map check reads. The kits below
// generate their dispatch table FROM it, so no host name is typed in this file.
import { HOST_TOOLS } from "../install/host-tools.js";
import { DELIVERY_OPEN_PR_RETIRED } from "../install/delivery.js";
import { CONSULT_PIN_RISK_LENS, consultRiskPinLine } from "../install/consult-pin.js";
import { CONSULT_RISK_LENS } from "./consult-model.js";
import {
  BOARD_REL,
  BUDGET_COUNT,
  BUDGETS,
  BUILD_REQUESTS_REL,
  CONTEXT_ARCHIVE_REL,
  CONTEXT_REL,
  LAYOUT_MARKER_CONTENT,
  LAYOUT_MARKER_REL,
  NFR_CATALOG_REL,
  NFR_DIR_REL,
  PROGRESS_REL,
  STATE_ROOT_REL,
  TICKETS_REL,
  TRACE_DIR_REL,
  TRACEABILITY_REL,
} from "../install/state-layout.js";
import { formatSkipEntry, hostCapabilityOrSkip, skipLine, stageShapeOrSkip, stageSymlinkOrSkip } from "./check-platform-shapes.js";
// (Plan 45-08) Synthetic upstream checkouts and the recording git, for the citation cases.
import {
  SYNTHETIC_ENTRY,
  SYNTHETIC_MANIFEST,
  commitMore,
  fixtureEnv,
  fixtureGit,
  makeUpstream,
  manifestPlus,
  recordingGitDir,
  syntheticFiles,
} from "./runnable-ref/upstream-fixture.test-support.js";
// THE SHARED SYMBOL-RESOLVING INSTRUMENT (Phase 32.1, D-01..D-03). Imported rather than
// re-implemented: "which declaration does this name resolve to" has exactly ONE authority on this
// tree, and a second implementation of it is the defect this phase exists to delete, not a
// duplication. The module is test-only and un-emitted — see its header for why it may never become
// a committed build output.
import {
  createScriptsProgram,
  declarationOf,
  trackedScriptSources,
  walkedScriptSources,
  type TsProgram,
  type TsProgramApi,
  type TsTypeChecker,
} from "./ts-symbols.test-support.js";

const ROOT = join(import.meta.dirname, "..");
const VALIDATOR_JS = join(ROOT, "scripts", "validate-agent-factory.js");

/** The ticket tree escaped for a regular expression, so a message pattern follows the state-layout authority. */
const TICKETS_RE = TICKETS_REL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const FIX = join(ROOT, "scripts", "fixtures");

// ── What counts as a validator fixture REPOSITORY ────────────────────────────────────────────────
//
// `scripts/fixtures/` used to hold nothing but validator fixture repositories, so "every directory
// under it" and "every fixture repository" were the same set and the two discoveries below read
// `readdirSync` directly. Plan 32-04 added `board-replay/`, which carries two trimmed markdown
// boards and no `agent-factory/` tree at all — it is a replay corpus for the board grammar, not a
// repository the validator can be pointed at. Running the validator on it, or looking for a
// `factory.config.json` inside it, asks a question it has no answer to.
//
// So the set is derived by the PROPERTY that makes a member a member — it carries the config file
// every fixture repository carries — and BOTH halves of the split are pinned. A new fixture
// repository still fails the two-sided intent check below; a new non-repository directory has to be
// named here with its reason, so neither can be added silently.
const fixtureEntries = readdirSync(FIX, { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .sort();

const fixtureConfigOf = (name: string): string =>
  join(FIX, name, "agent-factory/config/factory.config.json");

const fixtureAgentsOf = (name: string): string => join(FIX, name, "AGENTS.md");

/**
 * Directories under `scripts/fixtures/` carrying a factory config, whatever else they are.
 *
 * This is the CONFIG-SURFACE set, and it is deliberately wider than the repository set below: the
 * retired-key sweep at the foot of this file asks "does any committed config carry `autonomy`",
 * which is a question about every config on disk rather than about the ones the validator can be
 * pointed at. Narrowing that sweep to the repository set would have quietly stopped scanning a
 * config the moment a non-repository fixture grew one.
 */
const FIXTURE_CONFIG_DIRS = fixtureEntries.filter((name) => existsSync(fixtureConfigOf(name)));

/**
 * Directories under `scripts/fixtures/` that ARE validator fixture repositories.
 *
 * THE PROPERTY WIDENED IN PLAN 32-05, AND THE REASON IS ON DISK. Until then the discriminator was
 * "carries `agent-factory/config/factory.config.json`", because every fixture repository carried
 * one and nothing else did. `board-snapshot` broke that: it is a board-projector fixture whose
 * config is read by `scripts/board-read.ts` for its `wip_limits` and `id_prefix`, and pointing the
 * validator at it asks a question it has no answer to — it has no `AGENTS.md`, no role corpus and
 * no packaging, and its ticket files deliberately disagree with its board. So the property is now
 * BOTH marks a validator run needs: the config it reads and the `AGENTS.md` it requires.
 */
const FIXTURE_REPOS = FIXTURE_CONFIG_DIRS.filter((name) => existsSync(fixtureAgentsOf(name)));

/** Directories under `scripts/fixtures/` that are NOT, each named with the reason it is not. */
const NON_REPO_FIXTURE_DIRS: ReadonlyArray<readonly [string, string]> = [
  [
    "board-replay",
    "plan 32-04's trimmed transcriptions of the two real agent-written boards, replayed by " +
      "scripts/board-corpus.test.ts. Two markdown files and no agent-factory/ tree.",
  ],
  [
    "board-snapshot",
    "plan 32-05's miniature repository, read by scripts/board-read.ts and frozen by the committed " +
      "golden expected-snapshot.json. It carries a factory config because the projector reads one, " +
      "and no AGENTS.md, no roles and no packaging, so the validator has nothing to check in it.",
  ],
];

describe("scripts/fixtures/ splits into validator repositories and everything else", () => {
  it("accounts for every directory on disk, in both halves, with no overlap", () => {
    expect(
      [...FIXTURE_REPOS, ...NON_REPO_FIXTURE_DIRS.map(([n]) => n)].sort(),
      "a directory in neither half is a directory nobody classified; a directory in both is a " +
        "classification that contradicts itself",
    ).toEqual(fixtureEntries);
    expect(
      FIXTURE_REPOS.filter((n) => NON_REPO_FIXTURE_DIRS.some(([m]) => m === n)),
      "no directory may sit in both halves",
    ).toEqual([]);
  });

  it("pins each half's size, so a silent entrant moves a number rather than nothing", () => {
    // 8 until plan 32-12, which adds the three ticket-grammar DISAGREEMENT repositories
    // (bad-ticket-body-column, bad-ticket-no-region, bad-ticket-duplicate-key) — one per point
    // where the validator's deleted local reader and `parseTicketDocument` answered differently.
    expect(FIXTURE_REPOS.length, "validator fixture repositories").toBe(11);
    expect(NON_REPO_FIXTURE_DIRS.length, "directories that are deliberately not repositories").toBe(2);
    expect(
      FIXTURE_CONFIG_DIRS.length,
      "directories carrying a factory config — one more than the repository set, because " +
        "board-snapshot carries a config the board projector reads and no AGENTS.md",
    ).toBe(12);
  });

  it("gives every declared non-repository a REASON, not merely a name", () => {
    for (const [name, reason] of NON_REPO_FIXTURE_DIRS) {
      expect(existsSync(join(FIX, name)), `${name} is declared but not on disk`).toBe(true);
      // A non-repository must genuinely LACK one of the two marks a validator run needs. Asserting
      // the derived membership alone would let this loop agree with itself; asserting the marks
      // makes the exemption checkable against the disk.
      expect(
        existsSync(fixtureConfigOf(name)) && existsSync(fixtureAgentsOf(name)),
        `${name} carries BOTH a fixture config and an AGENTS.md, so it belongs in the repository half`,
      ).toBe(false);
      expect(reason.length, `${name} is exempted with no reason recorded`).toBeGreaterThan(40);
    }
  });
});

const tmpDirs: string[] = [];
afterAll(() => {
  for (const d of tmpDirs) rmSync(d, { recursive: true, force: true });
});

// run the validator with explicit kit + state roots (+ optional flag); capture status + output.
function runSplit(
  kitRoot: string,
  stateRoot: string,
  flag?: string,
): SpawnSyncReturns<string> {
  const args = flag ? [VALIDATOR_JS, flag] : [VALIDATOR_JS];
  return spawnSync("node", args, {
    encoding: "utf8",
    env: { ...process.env, VALIDATE_KIT_ROOT: kitRoot, VALIDATE_ROOT: stateRoot },
  });
}

// run a single-tree fixture: both roots point at the same tree (Discretion 4 back-compat).
function runFixture(root: string, flag?: string): SpawnSyncReturns<string> {
  return runSplit(root, root, flag);
}

function out(r: SpawnSyncReturns<string>): string {
  return `${r.stdout ?? ""}${r.stderr ?? ""}`;
}

// Build a hermetic kit copy from fixtures/good (agent-factory + AGENTS.md + .claude-plugin),
// optionally including the state tree at STATE_ROOT_REL. Returns the new temp root.
// (Plan 45-08) `into` copies into a given directory instead of a new temp root, so a case can place an upstream
// checkout beside the product; the caller owns its cleanup.
function copyGoodKit(includePlans: boolean, into?: string): string {
  const d = into ?? mkdtempSync(join(tmpdir(), "grugops-val-"));
  if (into === undefined) tmpDirs.push(d);
  else mkdirSync(d, { recursive: true });
  cpSync(join(FIX, "good", "agent-factory"), join(d, "agent-factory"), {
    recursive: true,
  });
  cpSync(join(FIX, "good", "AGENTS.md"), join(d, "AGENTS.md"));
  if (existsSync(join(FIX, "good", ".claude-plugin"))) {
    cpSync(join(FIX, "good", ".claude-plugin"), join(d, ".claude-plugin"), {
      recursive: true,
    });
  }
  if (includePlans) {
    cpSync(join(FIX, "good", STATE_ROOT_REL), join(d, STATE_ROOT_REL), { recursive: true });
  }
  return d;
}

describe("validate-agent-factory.js (VAL-01 / VAL-02 self-test)", () => {
  // (a) D-42 — GREEN on grugops's own tree (bare AND --strict; zero tickets). The kit root IS the
  // repo root here. Supply VALIDATE_KIT_ROOT explicitly (no default).
  it("validator GREEN on grugops's own tree (bare)", () => {
    const r = spawnSync("node", [VALIDATOR_JS], {
      encoding: "utf8",
      env: { ...process.env, VALIDATE_KIT_ROOT: ROOT },
    });
    expect(r.status).toBe(0);
  });

  it("validator GREEN on own tree --strict (zero tickets → zero warnings)", () => {
    const r = spawnSync("node", [VALIDATOR_JS, "--strict"], {
      encoding: "utf8",
      env: { ...process.env, VALIDATE_KIT_ROOT: ROOT },
    });
    expect(r.status).toBe(0);
  });

  // (b) GOOD fixture → exit 0.
  it("GOOD fixture → exit 0", () => {
    const r = runFixture(join(FIX, "good"));
    expect(r.status).toBe(0);
  });

  // (b2) Plan 40-08, D-09: every role must carry `## Activates when` and `## Stop when`. A copy of the
  // `good` fixture with one heading deleted from one role fails naming that role and that heading.
  // The heading must have been present before the deletion (asserted last), so the case cannot pass
  // over a fixture that never carried it.
  it.each([["## Stop when"], ["## Activates when"]])(
    "D-09: GOOD copy with %s deleted from one role → nonzero naming the role and the heading",
    (heading) => {
      const kit = copyGoodKit(true);
      const p = join(kit, "agent-factory/roles/software-engineer.md");
      const before = readFileSync(p, "utf8");
      writeFileSync(
        p,
        before
          .split("\n")
          .filter((l) => l !== heading)
          .join("\n"),
      );
      const r = runFixture(kit);
      expect(r.status, out(r)).not.toBe(0);
      expect(out(r)).toContain(`agent-factory/roles/software-engineer.md: missing required role section "${heading}"`);
      expect(before.split("\n")).toContain(heading);
    },
  );

  // (c) BAD fixtures → nonzero + the finding naming the defect.
  it.each([
    ["bad-role-missing-section", /Hard limits/i],
    ["bad-config-no-mode", /mode/i],
    ["bad-plugin-noname", /name/i],
    ["bad-ticket-mismatch", /status/i],
    ["bad-ticket-bad-column", /not a board column/i],
    ["bad-workflow-no-commit", /Commit/i],
  ])("BAD %s → nonzero + finding", (fixture, finding) => {
    const r = runFixture(join(FIX, fixture as string));
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(finding as RegExp);
  });

  // (d) warn-only-no-trace → exit 0 bare, nonzero under --strict (D-44 promotion).
  it("WARN warn-only-no-trace bare → exit 0", () => {
    const r = runFixture(join(FIX, "warn-only-no-trace"));
    expect(r.status).toBe(0);
  });

  it("WARN warn-only-no-trace --strict → nonzero (promotion proven)", () => {
    const r = runFixture(join(FIX, "warn-only-no-trace"), "--strict");
    expect(r.status).not.toBe(0);
    // (Plan 34-06) The fixture's adapters.md carries no per-host table, so the run now ALSO carries
    // the dispatch-map warning, and --strict would go non-zero on that alone. Asserting the
    // traceability warning keeps this case proving the promotion it was written for.
    expect(out(r)).toContain("no traceability row for ticket");
  });

  // (e) TWO-ROOT split (VAL-02 / D-08, SC3/SC4).
  it("SPLIT good (kit + state separate) → exit 0", () => {
    const kit = copyGoodKit(false);
    const state = mkdtempSync(join(tmpdir(), "grugops-val-state-"));
    tmpDirs.push(state);
    cpSync(join(FIX, "good", STATE_ROOT_REL), join(state, STATE_ROOT_REL), { recursive: true });
    const r = runSplit(kit, state);
    expect(r.status).toBe(0);
  });

  it("SPLIT bad-missing-kit (VALIDATE_KIT_ROOT→nonexistent) → nonzero + 'missing required'", () => {
    const state = mkdtempSync(join(tmpdir(), "grugops-val-state-"));
    tmpDirs.push(state);
    cpSync(join(FIX, "good", STATE_ROOT_REL), join(state, STATE_ROOT_REL), { recursive: true });
    const r = runSplit(join(state, "no-such-kit-dir"), state);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/missing required/i);
  });

  it("SPLIT bad-unset-kit → nonzero + 'VALIDATE_KIT_ROOT is unset' + '(C3)' (no '.'-fallback)", () => {
    // Genuinely UNSET the env var so the no-`.`-fallback C3 guard fires. The env override OMITS
    // VALIDATE_KIT_ROOT entirely (it is not in the merged env passed to the child).
    const env = { ...process.env };
    delete env.VALIDATE_KIT_ROOT;
    const r = spawnSync("node", [VALIDATOR_JS], { encoding: "utf8", env });
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("VALIDATE_KIT_ROOT is unset");
    expect(out(r)).toContain("(C3)");
  });

  // (g) NULL-LITERAL fail-closed regression (CR-03 / GAP-3). JSON.parse("null") returns null
  // without throwing; the validator must degrade it to a finding, NOT a TypeError crash.
  it("null-literal factory.config.json → 'not a JSON object' finding, not a TypeError (CR-03)", () => {
    const kit = copyGoodKit(false);
    writeFileSync(
      join(kit, "agent-factory/config/factory.config.json"),
      "null",
    );
    const r = runFixture(kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/not a JSON object/i);
    expect(out(r)).not.toContain("TypeError");
  });

  it("null-literal plugin.json → 'not a JSON object' finding, not a TypeError (CR-03)", () => {
    const kit = copyGoodKit(false);
    mkdirSync(join(kit, ".claude-plugin"), { recursive: true });
    writeFileSync(join(kit, ".claude-plugin/plugin.json"), "null");
    const r = runFixture(kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/not a JSON object/i);
    expect(out(r)).not.toContain("TypeError");
  });

  // (h) OPTIONAL-ENUM recognition of the v1.2 dial keys (SDLC-03 / D-14 / TINT-03).
  it("ENUM bad-asvs (security.asvs_level=L4) → nonzero + 'asvs_level'", () => {
    const kit = copyGoodKit(true);
    const p = join(kit, "agent-factory/config/factory.config.json");
    const c = JSON.parse(readFileSync(p, "utf8"));
    c.security = { asvs_level: "L4" };
    writeFileSync(p, JSON.stringify(c, null, 2));
    const r = runFixture(kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/asvs_level/i);
  });

  it("ENUM bad-tint (quality.test_integrity=off) → nonzero + 'test_integrity' (TINT-03)", () => {
    const kit = copyGoodKit(true);
    const p = join(kit, "agent-factory/config/factory.config.json");
    const c = JSON.parse(readFileSync(p, "utf8"));
    c.quality = { ...c.quality, test_integrity: "off" };
    writeFileSync(p, JSON.stringify(c, null, 2));
    const r = runFixture(kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/test_integrity/i);
  });

  it("WR-01 prod-confirm=false → nonzero + 'production_requires_human_confirmation' (safety floor)", () => {
    const kit = copyGoodKit(true);
    const p = join(kit, "agent-factory/config/factory.config.json");
    const c = JSON.parse(readFileSync(p, "utf8"));
    c.production_requires_human_confirmation = false;
    writeFileSync(p, JSON.stringify(c, null, 2));
    const r = runFixture(kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/production_requires_human_confirmation/i);
  });

  it("ENUM absent-keys (fixtures/good has none of the 8) → exit 0 (SC4)", () => {
    const r = runFixture(join(FIX, "good"));
    expect(r.status).toBe(0);
  });

  // ── (i) DERIVED KIT SETS — the D-19 per-consumer assertion for KIT-02 ────────────────────────
  // Before Phase 27 this validator froze a 14-name workflow array and a 16-name role array. Both
  // had rotted: five workflows and one role were never validated and nothing said so. These cases
  // fail if either derivation is reverted to a literal, because a frozen array cannot name a file
  // it was written before.
  //
  // The kit here is a copy of the REAL kit (17 roles + 19 workflows), so planting one more of each
  // gives a genuine 18-role / 20-workflow tree. Both planted files are deliberately INCOMPLETE —
  // they carry no required sections — so a validator that can SEE them must report them, while a
  // validator reading a frozen list stays silent and green.
  function copyRealKitPlusExtras(): { kit: string; role: string; workflow: string } {
    const d = mkdtempSync(join(tmpdir(), "grugops-val-derived-"));
    tmpDirs.push(d);
    cpSync(join(ROOT, "agent-factory"), join(d, "agent-factory"), { recursive: true });
    cpSync(join(ROOT, "AGENTS.md"), join(d, "AGENTS.md"));
    cpSync(join(ROOT, ".claude-plugin"), join(d, ".claude-plugin"), { recursive: true });
    // Role #18 — a plain `.md` that is not `_`-prefixed, so kit-model counts it as a role.
    const role = "zz-derived-probe-role";
    writeFileSync(
      join(d, "agent-factory/roles", `${role}.md`),
      "# Derived probe role\n\nNo required sections on purpose.\n",
    );
    // Workflow #20 — the `NN-` numeric prefix is what kit-model's workflow filter keys on.
    const workflow = "19-derived-probe-workflow";
    writeFileSync(
      join(d, "agent-factory/workflows", `${workflow}.md`),
      "# Derived probe workflow\n\nNo required sections on purpose.\n",
    );
    return { kit: d, role, workflow };
  }

  it("DERIVED roles+workflows: an 18th role and a 20th workflow are SEEN (frozen lists could not)", () => {
    const { kit, role, workflow } = copyRealKitPlusExtras();
    const r = runSplit(kit, ROOT);
    expect(r.status).not.toBe(0);
    // Named by path — the derivation followed the filesystem into files no frozen array knew.
    expect(out(r)).toContain(`agent-factory/roles/${role}.md`);
    expect(out(r)).toContain(`agent-factory/workflows/${workflow}.md`);
  });

  it("DERIVED shape: names are extension-stripped at the call site — no path carries a doubled .md", () => {
    const { kit } = copyRealKitPlusExtras();
    const r = runSplit(kit, ROOT);
    // kit-model returns filenames WITH `.md`; this validator's consumers append `.md` themselves.
    // If the strip were dropped, every derived path join would carry two extensions and every
    // existence check would fail as a bogus finding. Assert on the OUTPUT, which is full of paths.
    expect(out(r)).not.toMatch(/\.md\.md/);
    // And the paths it does print are well-formed single-extension kit paths.
    expect(out(r)).toMatch(/agent-factory\/(roles|workflows)\/[^\s:]+\.md:/);
  });

  it("DERIVED vacuity floor: an unreadable kit role/workflow dir → 'missing required' finding, not a throw", () => {
    // kit-model THROWS on an unreadable or empty directory (its tier-1 fail-closed posture). This
    // validator must convert that into an ordinary finding — its own contract is that a missing or
    // garbled input becomes a finding, never an unhandled exception.
    const kit = mkdtempSync(join(tmpdir(), "grugops-val-emptykit-"));
    tmpDirs.push(kit);
    mkdirSync(join(kit, "agent-factory"), { recursive: true });
    const r = runSplit(kit, ROOT);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/missing required role directory/i);
    expect(out(r)).toMatch(/missing required workflow directory/i);
    // Fail-closed, not fail-loud: no stack trace escaped.
    expect(out(r)).not.toContain("kit-model: cannot read kit directory");
    expect(out(r)).not.toContain("at Object.");
  });

  // (h.4) config byte-identity (the tri-file dial edit must not drift).
  it("config JSONs byte-identical (config/ == seed/.grugops/) via Buffer.equals", () => {
    const a = readFileSync(
      join(ROOT, "agent-factory/config/factory.config.json"),
    );
    const b = readFileSync(
      join(ROOT, "agent-factory/seed/.grugops/factory.config.json"),
    );
    expect(a.equals(b)).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// (j) PHASE 30 — the retired `autonomy` scalar and the `checkpoints` matrix (D-05 / D-08 / AUTO-07).
//
// THE POLARITY FLIP. Until this phase the validator refused the ABSENCE of `autonomy`; it now
// refuses its PRESENCE, and the refusal names the replacement so a reader can act without opening a
// document. `mode` and `cadence` stay required — the flip is one key wide.
//
// THE FORM CHECK, AND THE CONTRACT IT INHERITS. The `checkpoints` object follows the same
// ACTIVE-WHEN-PRESENT / LENIENT-WHEN-ABSENT contract the v1.2 dial keys already carry: an absent
// object and an absent individual id are the documented lean default and never an error (AUTO-07),
// and only a PRESENT invalid declaration is refused. It differs from the quality block in one
// respect the cases below pin: the legal KEY set is the imported roster, so an unknown id is itself
// a refusal — a checkpoint the roster does not carry cannot be gated, and silently accepting it
// would let a typo read as a configured stop that never fires.
//
// The roster is IMPORTED here for the same reason the validator imports it: a second array of
// checkpoint ids in either file is the set-literal drift this milestone exists to close, and a
// stale copy would keep passing while the roster grew past it.
// ─────────────────────────────────────────────────────────────────────────────────────────────

const cp: typeof import("./checkpoints.js") = await import(
  pathToFileURL(join(ROOT, "scripts", "checkpoints.js")).href
);

/** A good-kit copy whose config has been mutated in place. Returns the temp kit root. */
function kitWithConfig(mutate: (c: Record<string, unknown>) => void): string {
  const kit = copyGoodKit(true);
  const p = join(kit, "agent-factory/config/factory.config.json");
  const c = JSON.parse(readFileSync(p, "utf8")) as Record<string, unknown>;
  mutate(c);
  writeFileSync(p, JSON.stringify(c, null, 2));
  return kit;
}

/** Every roster id at one disposition — built from the IMPORTED roster, never from a list here. */
function wholeMatrix(d: string): Record<string, string> {
  return Object.fromEntries(cp.CHECKPOINTS.map((id) => [id, d]));
}

describe("validate-agent-factory.js — the retired `autonomy` scalar (D-05)", () => {
  it("REFUSES a config that carries `autonomy`, naming the replacement key", () => {
    const kit = kitWithConfig((c) => {
      c.autonomy = "pr";
    });
    const r = runFixture(kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/autonomy/);
    // The message must name the replacement, not merely say "no".
    expect(out(r)).toMatch(/checkpoints/);
  });

  it("REFUSES `autonomy` at every legacy grade value, not only the shipped one", () => {
    for (const grade of Object.keys(cp.LEGACY_AUTONOMY_GRADES)) {
      const kit = kitWithConfig((c) => {
        c.autonomy = grade;
      });
      const r = runFixture(kit);
      expect(r.status, `autonomy="${grade}" was accepted`).not.toBe(0);
      expect(out(r)).toMatch(/autonomy/);
    }
  });

  it("a config WITHOUT `autonomy` validates clean — its absence is no longer an error", () => {
    const kit = kitWithConfig((c) => {
      delete c.autonomy;
    });
    expect(runFixture(kit).status).toBe(0);
  });

  it("`mode` and `cadence` remain required (the flip is exactly one key wide)", () => {
    for (const key of ["mode", "cadence"]) {
      const kit = kitWithConfig((c) => {
        delete c[key];
      });
      const r = runFixture(kit);
      expect(r.status, `deleting "${key}" was accepted`).not.toBe(0);
      expect(out(r)).toMatch(new RegExp(key));
    }
  });
});

describe("validate-agent-factory.js — the `checkpoints` matrix form check (D-08 / AUTO-07)", () => {
  it("an ABSENT `checkpoints` object → exit 0 (the lean default, never an error)", () => {
    const kit = kitWithConfig((c) => {
      delete c.checkpoints;
    });
    expect(runFixture(kit).status).toBe(0);
  });

  it("a PARTIAL `checkpoints` object → exit 0 (an omitted id is never an error)", () => {
    const kit = kitWithConfig((c) => {
      c.checkpoints = { commit_to_branch: "notify" };
    });
    expect(runFixture(kit).status).toBe(0);
  });

  it("an UNKNOWN checkpoint id → nonzero, and the message names the offending id", () => {
    const kit = kitWithConfig((c) => {
      c.checkpoints = { commit_to_branch: "block", not_a_real_checkpoint: "block" };
    });
    const r = runFixture(kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/not_a_real_checkpoint/);
  });

  it("a NON-CANONICAL disposition → nonzero, naming the key and listing the allowed values", () => {
    const kit = kitWithConfig((c) => {
      c.checkpoints = { commit_to_branch: "warn" };
    });
    const r = runFixture(kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/checkpoints\.commit_to_branch/);
    for (const d of cp.DISPOSITIONS) expect(out(r)).toMatch(new RegExp(d));
  });

  it.each([
    ["null", null],
    ["an array", []],
    ["a string", "block"],
    ["a number", 3],
    ["a boolean", true],
  ])("a `checkpoints` value that is %s → nonzero, naming the key", (_label, value) => {
    const kit = kitWithConfig((c) => {
      c.checkpoints = value;
    });
    const r = runFixture(kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/checkpoints/);
  });

  it("the TINT-03 carve-out: `checkpoints.test_integrity: off` is refused by name", () => {
    const kit = kitWithConfig((c) => {
      c.checkpoints = { test_integrity: "off" };
    });
    const r = runFixture(kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/test_integrity/);
    expect(out(r)).toMatch(/TINT-03/);
  });

  // NON-VACUITY. The three runs below drive the WHOLE imported roster through the validator, so a
  // hand-copied thirteen-id list inside the validator (the roster grew to fourteen in plan 30-04)
  // would refuse the fourteenth and go red here. A per-id loop would spawn 42 processes for the
  // same information; three whole-matrix runs cover every id at every canonical value.
  it("EVERY roster id is accepted at `block` and at `notify` (the imported set, not a copy)", () => {
    for (const d of ["block", "notify"]) {
      const kit = kitWithConfig((c) => {
        c.checkpoints = wholeMatrix(d);
      });
      const r = runFixture(kit);
      expect(r.status, `whole matrix at "${d}" was refused: ${out(r)}`).toBe(0);
    }
  });

  it("EVERY roster id except the carved-out one is accepted at `off`", () => {
    const kit = kitWithConfig((c) => {
      const m = wholeMatrix("off");
      m.test_integrity = "block"; // the one cell TINT-03 excludes
      c.checkpoints = m;
    });
    const r = runFixture(kit);
    expect(r.status, out(r)).toBe(0);
  });

  it("the roster the cases above drive is the THIRTEEN-member imported one, not a stale twelve", () => {
    // Guards the guard: if `wholeMatrix` were ever fed a shrunken roster the runs above would pass
    // while covering less. The count is read from the module, and the floor is the roster size plan
    // 30-04 settled — a shrink is red here rather than silently narrowing the coverage above.
    // Plan 47.1-05 (D-12): 14 -> 13, because `open_pr` was retired into `delivery.merger`.
    expect(cp.CHECKPOINTS.length).toBeGreaterThanOrEqual(13);
    expect(new Set(cp.CHECKPOINTS).size).toBe(cp.CHECKPOINTS.length);
  });
});

describe("each deliberately-broken fixture still fails for EXACTLY its own reason (Pitfall 3)", () => {
  // A bare non-zero exit cannot tell "fails for its one defect" from "fails for its one defect AND
  // a config-key finding the retirement introduced". A fixture that has quietly started failing for
  // a second reason has stopped testing the thing it was built to test, which is a silently deleted
  // test. So each row asserts the FINDING SET, not the exit status: the intended finding is present,
  // and the count of configuration findings is exactly the number that fixture exists to produce.
  //
  // `bad-config-no-mode` is the one fixture whose OWN defect is a configuration key, so its expected
  // configuration-finding count is 1 and the others' is 0. Stating that per row — rather than
  // exempting the fixture from the check — keeps the assertion honest for all eleven.
  const INTENT: ReadonlyArray<readonly [string, RegExp, number, number]> = [
    // [fixture, its intended finding, expected config findings, expected bare exit status]
    ["bad-role-missing-section", /Hard limits/i, 0, 1],
    ["bad-config-no-mode", /missing or empty required key "mode"/, 1, 1],
    ["bad-plugin-noname", /name/i, 0, 1],
    ["bad-ticket-mismatch", /status/i, 0, 1],
    ["bad-ticket-bad-column", /not a board column/i, 0, 1],
    ["bad-workflow-no-commit", /Commit/i, 0, 1],
    // The three plan 32-12 disagreement repositories, at their POST-CUTOVER answers. Each row
    // MOVED when `checkTickets()` stopped reading tickets with its own regex pair and started
    // asking `parseTicketDocument`, and the move is the deliverable rather than a fixed-up
    // expectation — 32-12-RED-baseline.txt records the value each row held before it moved.
    // Note that one of the three moved TOWARD exit 0: body text stopped deciding a verdict.
    ["bad-ticket-body-column", /ALL CHECKS PASSED/i, 0, 0],
    ["bad-ticket-no-region", /refused by the ticket grammar \(no-opening-delimiter\)/, 0, 1],
    ["bad-ticket-duplicate-key", /refused by the ticket grammar \(duplicate-key\)/, 0, 1],
    // `good` has no defect: its intent is that NOTHING is found, so its row asserts the absence of
    // any finding rather than the presence of one. `warn-only-no-trace` exits 0 bare but must still
    // EMIT its warning — asserting only its exit status would pass over a run that found nothing.
    ["good", /ALL CHECKS PASSED/i, 0, 0],
    ["warn-only-no-trace", /WARN/, 0, 0],
  ];

  it("the intent table names EVERY fixture repository on disk, and no other", () => {
    // Two-sided, so neither a fixture added without a row nor a row naming a deleted fixture can
    // hide. The disk side is discovered; the table side is written. Equality is the assertion.
    expect(INTENT.map(([f]) => f).sort()).toEqual(FIXTURE_REPOS);
    expect(FIXTURE_REPOS.length).toBe(11);
  });

  it.each(INTENT)(
    "%s: its own finding is present and it produces exactly the configuration findings it should",
    (fixture, intended, configFindings, exitStatus) => {
      const r = runFixture(join(FIX, fixture));
      expect(r.status, `${fixture} exit status`).toBe(exitStatus);
      expect(out(r), `${fixture} did not emit its intended finding`).toMatch(intended);
      if (fixture === "good") expect(out(r)).not.toMatch(/^\s*(ERROR|WARN)\b/m);
      const configLines = out(r)
        .split("\n")
        .filter((l) => l.includes("agent-factory/config/factory.config.json:"));
      expect(
        configLines,
        `${fixture} produced ${configLines.length} configuration finding(s), expected ${configFindings}`,
      ).toHaveLength(configFindings);
    },
  );
});

// ── Plan 34-06 (D-10 validator coverage, D-11): the kit's dispatch map against the host registry. ──
//
// The validator reads the kit's agent-factory/packaging/adapters.md and holds its bold host rows to
// install/host-tools.ts: exactly one row per registry host, and no bold row naming anything else. A
// kit with no bold host row at all is REPORTED (a warning, promoted by --strict), never passed
// silently. Every table below is generated from HOST_TOOLS, so a host added to the registry is
// covered here with no edit.
describe("validate-agent-factory.js — the dispatch map is checked against the host registry (plan 34-06)", () => {
  const ROW = (name: string): string => `| **${name}** | \`AGENTS.md\` | Sequential role-load — no spawn |`;
  // Write a good kit whose adapters.md carries a dispatch table built from `names`.
  function kitWithTable(names: readonly string[]): string {
    const kit = copyGoodKit(true);
    const table = ["| Tool | Entry file it reads | Dispatch mode |", "| ---- | ---- | ---- |", ...names.map(ROW)];
    writeFileSync(
      join(kit, "agent-factory", "packaging", "adapters.md"),
      ["# Adapters (generated in test)", "", ...table, ""].join("\n"),
    );
    return kit;
  }
  const ALL = HOST_TOOLS.map((t) => t.name);
  const PI = HOST_TOOLS.find((t) => t.id === "pi")!.name;
  const hostFinding = /host registry|per-host dispatch/;

  it("one bold row per registry host → exit 0 with no host finding", () => {
    expect(ALL.length).toBe(HOST_TOOLS.length);
    const r = runFixture(kitWithTable(ALL));
    expect(r.status, out(r)).toBe(0);
    expect(out(r)).not.toMatch(hostFinding);
  });

  it("the Pi row removed → nonzero, naming Pi", () => {
    const r = runFixture(kitWithTable(ALL.filter((n) => n !== PI)));
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(new RegExp(`ERROR .*0 row\\(s\\) for registry host "${PI}"`));
  });

  it("an extra bold row `**Foo CLI**` → nonzero, naming it", () => {
    const r = runFixture(kitWithTable([...ALL, "Foo CLI"]));
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/ERROR .*"Foo CLI" is not a registry host/);
  });

  it("a duplicated host row → nonzero, naming it", () => {
    const dup = HOST_TOOLS.find((t) => t.dispatch === "sequential")!.name;
    const r = runFixture(kitWithTable([...ALL, dup]));
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(new RegExp(`ERROR .*2 row\\(s\\) for registry host "${dup}"`));
  });

  it("no bold host row at all → exit 0 bare with a WARNING naming the missing table; nonzero under --strict", () => {
    // The good fixture's adapters.md is a one-line placeholder with no table: exactly this shape.
    const kit = copyGoodKit(true);
    expect(readFileSync(join(kit, "agent-factory", "packaging", "adapters.md"), "utf8")).not.toMatch(/^\|/m);
    const bare = runFixture(kit);
    expect(bare.status, out(bare)).toBe(0);
    expect(out(bare)).toMatch(/WARNING .*carries no per-host dispatch table/);
    const strict = runFixture(kit, "--strict");
    expect(strict.status).not.toBe(0);
    expect(out(strict)).toMatch(/carries no per-host dispatch table/);
  });

  it("the repository's own tree passes bare and --strict with no host finding", () => {
    for (const flag of [undefined, "--strict"]) {
      const r = spawnSync("node", flag ? [VALIDATOR_JS, flag] : [VALIDATOR_JS], {
        encoding: "utf8",
        env: { ...process.env, VALIDATE_KIT_ROOT: ROOT },
      });
      expect(r.status, out(r)).toBe(0);
      expect(out(r)).not.toMatch(hostFinding);
    }
  });
});

describe("validate-agent-factory.ts — the legal key set is IMPORTED, never restated", () => {
  it("no roster id is written as a literal in the validator except the two that are ALSO config keys", () => {
    const src = readFileSync(join(ROOT, "scripts", "validate-agent-factory.ts"), "utf8");
    const spelled = cp.CHECKPOINTS.filter((id) => src.includes(id)).sort();
    // `test_integrity` is also the legacy `quality.test_integrity` enum key AND the TINT-03
    // carve-out this file states by name; `production_requires_human_confirmation` is also the
    // top-level WR-01 safety-floor boolean. Every OTHER roster id must reach this file only through
    // the import — a third spelling means an array of ids was written back in.
    expect(spelled).toEqual(
      ["production_requires_human_confirmation", "test_integrity"].sort(),
    );
    expect(src).toMatch(/from "\.\/checkpoints\.js"/);
  });
});

describe("the retired key is gone from every shipped and fixture config surface (D-05)", () => {
  // The surface set is DISCOVERED, never listed: the two shipped JSON twins plus one JSON per
  // fixture repository found by reading the fixture directory. The count is asserted so a
  // thirteenth fixture added later cannot slip through un-scanned.
  const fixtureDirs = FIXTURE_CONFIG_DIRS;

  const surfaces = [
    join(ROOT, "agent-factory/config/factory.config.json"),
    join(ROOT, "agent-factory/seed/.grugops/factory.config.json"),
    ...fixtureDirs.map((d) => fixtureConfigOf(d)),
  ];

  it("the discovered surface set is the twelve fixture configs plus the two shipped twins", () => {
    expect(fixtureDirs.length).toBe(12);
    expect(surfaces.length).toBe(fixtureDirs.length + 2);
    for (const s of surfaces) expect(existsSync(s), `${s} is missing`).toBe(true);
  });

  it("not one of those config surfaces carries the retired `autonomy` key", () => {
    const carriers = surfaces.filter((s) =>
      Object.prototype.hasOwnProperty.call(JSON.parse(readFileSync(s, "utf8")), "autonomy"),
    );
    expect(carriers).toEqual([]);
  });

  it("the human-readable twin documents no `autonomy` field row", () => {
    const twin = readFileSync(join(ROOT, "agent-factory/config/factory.config.md"), "utf8");
    // A field row is a table line beginning with the key in backticks. The legacy GRADE table is
    // deliberately allowed to name the retired scalar — that table is the migration path — so the
    // scan is for a FIELD ROW, not for the word.
    expect(twin).not.toMatch(/^\|\s*`autonomy`\s*\|/m);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// PLAN 30-10 (RED-TEAM SURFACE B, ROUND 1) — FINDING B-1: THE FORM CHECK IS ASKED AT THE WRONG FILE.
//
// `readGovernanceConfig` (scripts/context-io.ts) resolves the governance configuration from TWO
// locations, IN ORDER: the repo-dropped `.grugops/factory.config.json` FIRST, then the in-kit
// `agent-factory/config/factory.config.json`. `checkConfig` read only the second one. So every
// finding this validator can produce about a governance configuration — the required-key loop, the
// retired-`autonomy` refusal, the `checkpoints` form check, the TINT-03 carve-out, the WR-01
// boolean and the dial enums — was asked at the file the reader consults SECOND and never at the
// file that actually governs. Measured pre-fix: 9 of 9 must-refuse payloads written to
// `.grugops/factory.config.json` produced `ALL CHECKS PASSED`, exit 0, while the SAME bytes in the
// kit config exit 1.
//
// This is P27 round 10's shape — a predicate that accepts the right characters and is never
// consulted at the position that matters — and it is invisible in this repository because this
// repository carries no `.grugops/factory.config.json`, so the shadowed file has never existed here.
//
// THE FIX IS POSITIONAL, NOT A WIDER PATTERN: one form-check authority, asked at EVERY position the
// governance reader would consult, with the candidate list exported from the reader so the two
// cannot come to disagree about which file governs.
// ─────────────────────────────────────────────────────────────────────────────────────────────

const cio: typeof import("./context-io.js") = await import(
  pathToFileURL(join(ROOT, "scripts", "context-io.js")).href
);

/** A good-kit copy carrying a raw repo-dropped `.grugops/factory.config.json`. */
function kitWithDroppedConfig(body: string): string {
  const kit = copyGoodKit(true);
  mkdirSync(join(kit, ".grugops"), { recursive: true });
  writeFileSync(join(kit, ".grugops", "factory.config.json"), body);
  return kit;
}

describe("30-10 B-1 — the config form check is asked at EVERY position the reader would consult", () => {
  // Every payload the validator refuses in the kit config. Written to the SHADOWING file instead.
  // The list is the finding set of `checkConfig` itself, one payload per arm, so a single arm left
  // unreachable at the governing position still reds here.
  //
  // ROUND 3 REMOVED ONE ROW FROM THIS LIST, AND THE REMOVAL IS RECORDED RATHER THAN QUIET.
  // `["a missing required key", '{"cadence":"kanban"}', /"mode"/]` was here, asserting that a
  // `.grugops` drop omitting `mode` is refused. Reviewer 4's observation 4 established that this was
  // F1 over-reaching: nothing reads `mode` or `cadence` out of that file — every consumer of those
  // two keys reads the in-kit config by its own fixed path — so refusing a checkpoints-only override,
  // the most natural use of the position, was a false red on the position F1 had just repaired. The
  // required-key arm now runs only at the in-kit config, which has its own case, and the
  // checkpoints-only override has one too. Every OTHER arm below still runs at every position.
  const mustRefuse: readonly (readonly [string, string, RegExp])[] = [
    ["the retired autonomy scalar", '{"mode":"m","cadence":"c","autonomy":"pr"}', /autonomy/],
    [
      "an unknown checkpoint id",
      '{"mode":"m","cadence":"c","checkpoints":{"not_a_real_checkpoint":"off"}}',
      /not_a_real_checkpoint/,
    ],
    [
      "a non-canonical disposition",
      '{"mode":"m","cadence":"c","checkpoints":{"commit_to_branch":"OFF"}}',
      /commit_to_branch/,
    ],
    [
      "a checkpoints value a matrix cannot come out of",
      '{"mode":"m","cadence":"c","checkpoints":"not-an-object"}',
      /checkpoints/,
    ],
    [
      "the TINT-03 carve-out",
      '{"mode":"m","cadence":"c","checkpoints":{"test_integrity":"off"}}',
      /test_integrity/,
    ],
    [
      "the WR-01 deploy boolean",
      '{"mode":"m","cadence":"c","production_requires_human_confirmation":false}',
      /production_requires_human_confirmation/,
    ],
    ["an out-of-enum dial", '{"mode":"m","cadence":"c","security":{"asvs_level":"L4"}}', /asvs_level/],
    ["bytes that are not JSON at all", "not json at all", /not valid JSON/],
  ];

  it.each(mustRefuse)(
    "%s written to the SHADOWING .grugops config is refused",
    (_label, body, finding) => {
      const kit = kitWithDroppedConfig(body);
      const r = runSplit(kit, kit);
      expect(r.status, `exit status for ${body}`).not.toBe(0);
      expect(out(r)).toMatch(finding);
      // …and the finding names the file it is about, so a reader can act on it.
      expect(out(r)).toContain(".grugops/factory.config.json");
    },
  );

  it("the SAME payload is still refused in the kit config — the kit arm is not traded away", () => {
    const kit = kitWithConfig((c) => {
      (c as Record<string, unknown>).checkpoints = { test_integrity: "off" };
    });
    const r = runSplit(kit, kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("agent-factory/config/factory.config.json");
  });

  it("an ABSENT .grugops config changes nothing — the lean default is untouched (AUTO-07)", () => {
    const kit = copyGoodKit(true);
    expect(existsSync(join(kit, ".grugops", "factory.config.json"))).toBe(false);
    expect(runSplit(kit, kit).status).toBe(0);
  });

  it("a VALID .grugops config passes, so the new arm is not a blanket refusal", () => {
    const kit = kitWithDroppedConfig(
      JSON.stringify({ mode: "lean", cadence: "kanban", checkpoints: wholeMatrix("notify") }),
    );
    const r = runSplit(kit, kit);
    expect(out(r)).toContain("ALL CHECKS PASSED");
    expect(r.status).toBe(0);
  });

  it("the checked positions EQUAL the reader's candidate list — derived on both sides", () => {
    // The anti-drift half. The reader owns "which files are governance configuration"; the
    // validator must ask its form check at exactly those positions and at no invented third one.
    // Both sides are DERIVED here: the left from the reader's exported candidate function, the
    // right from the paths the validator actually names when every one of them is poisoned.
    const kit = kitWithDroppedConfig('{"mode":"m","cadence":"c","autonomy":"pr"}');
    const p = join(kit, "agent-factory/config/factory.config.json");
    const c = JSON.parse(readFileSync(p, "utf8")) as Record<string, unknown>;
    c.autonomy = "pr";
    writeFileSync(p, JSON.stringify(c, null, 2));

    const r = runSplit(kit, kit);
    const named = new Set(
      out(r)
        .split("\n")
        .flatMap((l) => {
          const m = l.match(/ERROR\s+(\S+?):/);
          return m ? [m[1]] : [];
        })
        .filter((f) => f.endsWith("factory.config.json")),
    );
    const expected = new Set(
      cio.governanceConfigCandidates(kit).map((abs) => abs.slice(kit.length + 1).split("\\").join("/")),
    );
    expect(expected.size).toBeGreaterThan(1);
    expect([...named].sort()).toEqual([...expected].sort());
  });

  it("one file checked once — a state candidate that IS the kit config produces ONE finding", () => {
    // In this repository the two roots coincide and the second candidate resolves to the file the
    // kit arm already checked. A form check applied twice to one file would double every finding,
    // which is how a positional fix turns into a reporting defect.
    const kit = kitWithConfig((c) => {
      (c as Record<string, unknown>).autonomy = "pr";
    });
    const lines = out(runSplit(kit, kit))
      .split("\n")
      .filter((l) => l.includes("the retired \"autonomy\" key is present"));
    expect(lines).toHaveLength(1);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// PLAN 30-10 ROUND 2 — F1 (R1-1 ≡ R2-2, HIGH) and F3 (R1-3 ≡ R2-5, LOW).
//
// F1 — ROUND 1'S OWN FIX INTRODUCED THIS. B-1 took the POSITIONS from the reader and left the BASE
// hand-chosen: `checkConfig` iterated `governanceConfigCandidates(STATE_ROOT)` and one fixed kit
// relpath. `readGovernanceConfig(repoRoot?)` has TWO bases — the caller's, and, when the caller
// passes nothing, its own module-relative `ROOT`, which in the shipped shared-install IS THE KIT
// ROOT. That fallback is the declared default of `admit()`, `admitAndAppend()` and the
// `context-io.js admit` CLI. So `<KIT_ROOT>/.grugops/factory.config.json` is the reader's FIRST
// candidate under its fallback base and was form-checked at no position.
//
// AND THE HARNESS PREMISE FAILED. Every case in round 1's B-1 block — including the one titled
// "the checked positions EQUAL the reader's candidate list" — ran `runSplit(kit, kit)`. With the two
// roots coinciding there is exactly one base, so the equality was trivially true and the fixture
// never exhibited the condition the case exists to bound. The two-root split is the documented
// shared-install shape, and it is what these cases drive now.
//
// F3 — THE SAME REPAIR CLOSES IT. `kitRead` conflated ABSENT with UNREADABLE (both `null`), the kit
// arm treated `null` as absence, and round 1's resolved-path dedupe then skipped the state arm —
// the only one that knows how to say "exists but could not be read" — for exactly that path. So an
// unreadable governing config produced `ALL CHECKS PASSED`: a gate reporting a verdict for a check
// it did not perform, which is the Phase 28 AP-1 anti-pattern this phase carries forward.
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** Two DISTINCT roots: a kit tree and a state tree, the documented shared-install arrangement. */
function twoRoots(): { kit: string; state: string } {
  const kit = copyGoodKit(false);
  const state = mkdtempSync(join(tmpdir(), "grugops-val-state2-"));
  tmpDirs.push(state);
  cpSync(join(FIX, "good", STATE_ROOT_REL), join(state, STATE_ROOT_REL), { recursive: true });
  return { kit, state };
}

/** The payload carrying one instance of every finding `checkConfigForm` can produce. */
const SIX_ERROR_PAYLOAD = JSON.stringify({
  mode: "lean",
  cadence: "kanban",
  autonomy: "pr",
  checkpoints: { test_integrity: "off", commit_to_branch: "OFF", not_a_real_checkpoint: "off" },
  production_requires_human_confirmation: false,
  security: { asvs_level: "L4" },
});

describe("30-10 R2 F1 — the form check is asked under EVERY base the reader can resolve against", () => {
  it("the two-root control still passes with no governance config dropped anywhere", () => {
    const { kit, state } = twoRoots();
    const r = runSplit(kit, state);
    expect(out(r)).toContain("ALL CHECKS PASSED");
    expect(r.status).toBe(0);
  });

  it("the SAME bytes are refused at the STATE base — the positive control", () => {
    const { kit, state } = twoRoots();
    mkdirSync(join(state, ".grugops"), { recursive: true });
    writeFileSync(join(state, ".grugops", "factory.config.json"), SIX_ERROR_PAYLOAD);
    const r = runSplit(kit, state);
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain(".grugops/factory.config.json");
    expect(out(r)).toMatch(/test_integrity/);
  });

  it("…and at the KIT base, which the reader consults FIRST under its fallback root", () => {
    const { kit, state } = twoRoots();
    mkdirSync(join(kit, ".grugops"), { recursive: true });
    writeFileSync(join(kit, ".grugops", "factory.config.json"), SIX_ERROR_PAYLOAD);
    const r = runSplit(kit, state);
    expect(r.status, `kit-base payload was accepted:\n${out(r)}`).not.toBe(0);
    expect(out(r)).toContain(".grugops/factory.config.json");
    expect(out(r)).toMatch(/test_integrity/);
    expect(out(r)).toMatch(/autonomy/);
    expect(out(r)).toMatch(/not_a_real_checkpoint/);
  });

  it("every finding checkConfigForm can produce fires at the KIT base, not just one", () => {
    const { kit, state } = twoRoots();
    mkdirSync(join(kit, ".grugops"), { recursive: true });
    writeFileSync(join(kit, ".grugops", "factory.config.json"), SIX_ERROR_PAYLOAD);
    const lines = out(runSplit(kit, state))
      .split("\n")
      .filter((l) => l.includes(".grugops/factory.config.json:"));
    // Six independent arms: the retired scalar, the TINT-03 carve-out, the unknown id, the
    // non-canonical disposition, the WR-01 boolean and the out-of-enum dial. A repair that reached
    // the position but only ran one arm would satisfy the case above and fail this one.
    expect(lines.length, lines.join("\n")).toBeGreaterThanOrEqual(6);
  });

  it("the BASE set comes from the reader, and the checked positions are bases × candidates", () => {
    // ROUND 1'S CASE, REPAIRED. It ran over coinciding roots, where "the positions equal the
    // reader's candidate list" holds for one base and says nothing about the split it names. It is
    // driven over DISTINCT roots now, and the expected set is the cross product of the reader's
    // published bases and its published candidates — both derived, neither typed here.
    const { kit, state } = twoRoots();
    // DISTINCT payloads per base. Both positions render the same repo-relative LABEL
    // (`.grugops/factory.config.json`), so a case keyed on labels alone cannot tell which base was
    // checked — it would pass on a repair that reached only one of them. The unknown-id arm quotes
    // the offending id back, so the ids are the discriminator.
    for (const [base, id] of [[kit, "kit_base_only_id"], [state, "state_base_only_id"]] as const) {
      mkdirSync(join(base, ".grugops"), { recursive: true });
      writeFileSync(
        join(base, ".grugops", "factory.config.json"),
        JSON.stringify({ mode: "lean", cadence: "kanban", checkpoints: { [id]: "off" } }),
      );
    }
    const p = join(kit, "agent-factory/config/factory.config.json");
    const c = JSON.parse(readFileSync(p, "utf8")) as Record<string, unknown>;
    c.autonomy = "pr";
    writeFileSync(p, JSON.stringify(c, null, 2));

    const r = runSplit(kit, state);
    const named = new Set(
      out(r)
        .split("\n")
        .flatMap((l) => {
          const m = l.match(/ERROR\s+(\S+?):/);
          return m ? [m[1]] : [];
        })
        .filter((f) => f.endsWith("factory.config.json")),
    );
    // The three positions that EXIST in this arrangement: both drops, plus the kit's in-kit config.
    expect([...named].sort()).toEqual(
      [".grugops/factory.config.json", "agent-factory/config/factory.config.json"].sort(),
    );
    // Non-vacuity of the two-root premise itself: the roots really are distinct, and BOTH bases'
    // own payloads are named, so a repair that reached only one of them fails here.
    expect(kit).not.toBe(state);
    expect(out(r)).toMatch(/autonomy/);
    expect(out(r), "the STATE base was not checked").toMatch(/state_base_only_id/);
    expect(out(r), "the KIT base was not checked").toMatch(/kit_base_only_id/);
  });
});

describe("30-10 R2 F3 — a governance config that EXISTS and cannot be READ is named, never passed over", () => {
  it("an unreadable in-kit config is reported by name rather than treated as absent", () => {
    const kit = copyGoodKit(true);
    const p = join(kit, "agent-factory/config/factory.config.json");
    rmSync(p);
    mkdirSync(p); // a directory where a file belongs: existsSync true, readFileSync throws EISDIR
    const r = runSplit(kit, kit);
    expect(r.status, `an unreadable governing config passed:\n${out(r)}`).not.toBe(0);
    expect(out(r)).toMatch(/agent-factory\/config\/factory\.config\.json: exists but could not be read/);
  });

  it("an unreadable repo-dropped config is reported by name too — one rule, every position", () => {
    const kit = copyGoodKit(true);
    mkdirSync(join(kit, ".grugops", "factory.config.json"), { recursive: true });
    const r = runSplit(kit, kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/\.grugops\/factory\.config\.json: exists but could not be read/);
  });

  it("an ABSENT config is still not a form finding — absence and unreadability stay different facts", () => {
    const kit = copyGoodKit(true);
    expect(existsSync(join(kit, ".grugops", "factory.config.json"))).toBe(false);
    const r = runSplit(kit, kit);
    expect(r.status).toBe(0);
    expect(out(r)).not.toMatch(/could not be read/);
  });
});

describe("30-10 R2 F1 — the fallback base is a KIT root BY CONSTRUCTION, asserted not argued", () => {
  it("`GOVERNANCE_FALLBACK_BASE` is the parent of the running reader module, i.e. a kit root", () => {
    // WHY THIS CASE EXISTS. The validator's base set is its own two documented roots. The reader has
    // a THIRD base — its own module-relative fallback — and the claim that covering `KIT_ROOT`
    // covers it rests entirely on that fallback being `<kit>`. That is a fact about the filesystem,
    // so it is measured here rather than asserted in a comment: the base must carry the reader's own
    // module and the kit tree beside it.
    const fallback = cio.GOVERNANCE_FALLBACK_BASE;
    expect(existsSync(join(fallback, "scripts", "context-io.js")), `${fallback} carries no reader`).toBe(true);
    expect(existsSync(join(fallback, "agent-factory")), `${fallback} is not a kit root`).toBe(true);
    // …and the candidate list under it is the same relative set, so "which files" cannot differ
    // between bases even though "which base" can.
    expect(
      cio.governanceConfigCandidates(fallback).map((p) => p.slice(fallback.length + 1).split("\\").join("/")),
    ).toEqual([...cio.GOVERNANCE_CONFIG_RELPATHS]);
  });

  it("the validator declares NO base beyond its own two documented roots", () => {
    // The new degree of freedom this repair introduces is a BASE SET, and a hand-listed set is this
    // repository's founding defect class. It is bounded by construction — the members are the two
    // env-var-resolved root constants and nothing else — and that is what this source scan asserts:
    // a third base cannot enter without a third root literal appearing beside them.
    const src = readFileSync(join(ROOT, "scripts", "validate-agent-factory.ts"), "utf8");
    const decl = src.match(/const GOVERNANCE_BASES:[^=]*=\s*\[([^\]]*)\]/);
    expect(decl, "GOVERNANCE_BASES is not declared as an array literal").not.toBeNull();
    const members = (decl?.[1] ?? "")
      .split(",")
      .map((m) => m.trim())
      .filter((m) => m.length > 0);
    expect(members).toEqual(["KIT_ROOT", "STATE_ROOT"]);
    // And the two roots are the two documented env vars, spelled once each.
    expect((src.match(/process\.env\.VALIDATE_KIT_ROOT/g) ?? []).length).toBeGreaterThan(0);
    expect((src.match(/process\.env\.VALIDATE_ROOT/g) ?? []).length).toBeGreaterThan(0);
    // No candidate path literal was written back into `checkConfig` by the repair. The scan is
    // bounded by that function's OWN closing brace rather than run file-wide: the required-file
    // existence loop elsewhere legitimately names the in-kit config, and a file-wide scan would be
    // asserting about a different predicate — the axis this project has recorded losing before.
    const from = src.indexOf("function checkConfig(): void {");
    expect(from, "checkConfig not found").toBeGreaterThan(-1);
    const to = src.indexOf("\n}\n", from);
    expect(to, "checkConfig has no closing brace").toBeGreaterThan(from);
    const body = src.slice(from, to);
    for (const rel of cio.GOVERNANCE_CONFIG_RELPATHS) {
      expect(body.includes(`"${rel}"`), `${rel} is spelled as a literal inside checkConfig`).toBe(false);
    }
    // …and the body genuinely contains the loop, so the slice is not empty-by-accident.
    expect(body).toContain("GOVERNANCE_BASES");
    expect(body).toContain("governanceConfigCandidates");
  });
});

describe("30-10 R4-3 — the run NAMES the governance positions it examined", () => {
  it("the SCOPE line names every governance config the run form-checked", () => {
    const { kit, state } = twoRoots();
    for (const [base, id] of [[kit, "kit_scope_id"], [state, "state_scope_id"]] as const) {
      mkdirSync(join(base, ".grugops"), { recursive: true });
      writeFileSync(
        join(base, ".grugops", "factory.config.json"),
        JSON.stringify({ mode: "lean", cadence: "kanban", checkpoints: { [id]: "off" } }),
      );
    }
    const o = out(runSplit(kit, state));
    expect(o).toMatch(/SCOPE\s+governance configurations examined:/);
    expect(o).toContain(".grugops/factory.config.json");
    expect(o).toContain("agent-factory/config/factory.config.json");
  });

  it("with NO state root supplied the run SAYS which class it did not examine", () => {
    // R4-3's own shape: the state root defaults to this script's tree, both bases resolve to it, and
    // a repository-level config elsewhere is checked at no base. The run no longer reports a clean
    // verdict without naming that — which is the property the finding is about.
    const r = spawnSync("node", [VALIDATOR_JS], {
      encoding: "utf8",
      env: (() => {
        const e: NodeJS.ProcessEnv = { ...process.env, VALIDATE_KIT_ROOT: ROOT };
        delete e.VALIDATE_ROOT;
        return e;
      })(),
    });
    expect(r.status).toBe(0);
    expect(out(r)).toMatch(/VALIDATE_ROOT was not supplied/);
    expect(out(r)).toMatch(/was NOT examined/);
    expect(out(r)).toMatch(/Pass VALIDATE_ROOT=<repo>/);
  });

  it("with a DISTINCT state root supplied the run makes no such statement", () => {
    // The other arm, two-sided: the caveat is about the DEFAULT, so an operator who supplied a state
    // root must not be told their repository was skipped.
    const { kit, state } = twoRoots();
    const o = out(runSplit(kit, state));
    expect(o).toMatch(/SCOPE\s+governance configurations examined:/);
    expect(o).not.toMatch(/VALIDATE_ROOT was not supplied/);
  });

  it("a run that examined NO governance config says so rather than listing nothing", () => {
    const kit = mkdtempSync(join(tmpdir(), "grugops-val-nocfg-"));
    tmpDirs.push(kit);
    mkdirSync(join(kit, "agent-factory"), { recursive: true });
    const o = out(runSplit(kit, kit));
    expect(o).toMatch(/governance configurations examined: none/);
  });
});

describe("30-10 R3 — reviewer 4 obs. 4: a checkpoints-only repo override is not a malformed config", () => {
  it("a `.grugops` drop carrying only `checkpoints` passes — mode/cadence are not read from it", () => {
    // F1 applied the WHOLE per-file predicate at a position that previously had no predicate at all,
    // so the most natural use of the first candidate — a repository dropping a checkpoints-only
    // override — was refused for `missing or empty required key "mode"`. The reader reads such a
    // file happily and governs from it, and NOTHING reads `mode` or `cadence` out of it: every
    // consumer of those two keys reads the in-kit config by its own fixed path. A false red on the
    // position's natural use is exactly the pressure that gets a repair widened back out.
    const kit = copyGoodKit(true);
    mkdirSync(join(kit, ".grugops"), { recursive: true });
    writeFileSync(
      join(kit, ".grugops", "factory.config.json"),
      JSON.stringify({ checkpoints: { commit_to_branch: "notify" } }),
    );
    const r = runSplit(kit, kit);
    expect(out(r), "a checkpoints-only override was refused").toContain("ALL CHECKS PASSED");
    expect(r.status).toBe(0);
  });

  it("…and the KIT config still owes mode and cadence — the requirement moved, it did not vanish", () => {
    const kit = kitWithConfig((c) => {
      delete (c as Record<string, unknown>).mode;
    });
    const r = runSplit(kit, kit);
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/agent-factory\/config\/factory\.config\.json: missing or empty required key "mode"/);
  });

  it("every OTHER arm still runs at the repo-drop position — only the required-key loop is scoped", () => {
    // The bound on the new freedom: exactly one arm differs by position. All six form checks are
    // driven at the drop position and each must still fire.
    const kit = copyGoodKit(true);
    mkdirSync(join(kit, ".grugops"), { recursive: true });
    writeFileSync(join(kit, ".grugops", "factory.config.json"), SIX_ERROR_PAYLOAD);
    const lines = out(runSplit(kit, kit))
      .split("\n")
      .filter((l) => l.includes(".grugops/factory.config.json:"));
    expect(lines.length, lines.join("\n")).toBeGreaterThanOrEqual(6);
  });
});

describe("30-10 R4 — R6-1 and R6-2: one supplied-root expression, one base identity", () => {
  it("R6-1 — an EMPTY VALIDATE_ROOT takes the same branch the caveat reports", () => {
    // Two tests over one variable: STATE_ROOT branched on TRUTHINESS while the caveat tested
    // `!== undefined`. `VALIDATE_ROOT=""` — the ordinary shape of a CI wrapper exporting an unset
    // variable — took the fallback branch (state root = the kit, bases collapsed, the repository's
    // governing config form-checked at no base) while the caveat was suppressed. Both read one value.
    for (const value of ["", "   "]) {
      const r = spawnSync("node", [VALIDATOR_JS], {
        encoding: "utf8",
        env: { ...process.env, VALIDATE_KIT_ROOT: ROOT, VALIDATE_ROOT: value },
      });
      expect(r.status, JSON.stringify(value)).toBe(0);
      expect(out(r), `VALIDATE_ROOT=${JSON.stringify(value)} suppressed the caveat`).toMatch(
        /VALIDATE_ROOT was not supplied/,
      );
    }
  });

  it("R6-1 — a REAL state root still suppresses the caveat, and an unset one still raises it", () => {
    const { kit, state } = twoRoots();
    expect(out(runSplit(kit, state))).not.toMatch(/VALIDATE_ROOT was not supplied/);
    const r = spawnSync("node", [VALIDATOR_JS], {
      encoding: "utf8",
      env: (() => {
        const e: NodeJS.ProcessEnv = { ...process.env, VALIDATE_KIT_ROOT: ROOT };
        delete e.VALIDATE_ROOT;
        return e;
      })(),
    });
    expect(out(r)).toMatch(/VALIDATE_ROOT was not supplied/);
  });

  it("R6-2 — a SYMLINK-spelled kit root does not make one tree look like two", () => {
    // `resolve()` normalises `.` and `..` and does not follow symlinks, so the operator's spelling of
    // the kit compared unequal to a realpath-resolved `import.meta.dirname`: the caveat vanished from
    // the exact invocation it was written for and the SCOPE line double-listed the in-kit config.
    // The kit runs its OWN validator, which is the shipped shared-install shape and the shape
    // reviewer 6 measured: `SCRIPT_DIR/..` is then the kit itself, so the two bases are one tree and
    // only the SPELLING of the path differs between the two runs.
    const real = realpathSync(mkdtempSync(join(tmpdir(), "grugops-val-real-")));
    tmpDirs.push(real);
    execFileSync("bash", ["-c", `git archive HEAD | tar -x -C ${JSON.stringify(real)}`], { cwd: ROOT });
    // …and overwrite the compiled scripts with the WORKING TREE's, so the fixture drives the
    // artifact under test rather than the one at HEAD. Without this the case silently measures the
    // pre-fix build and passes or fails for the wrong reason — the mutation-that-never-landed class.
    cpSync(join(ROOT, "scripts"), join(real, "scripts"), { recursive: true });
    const linkDir = realpathSync(mkdtempSync(join(tmpdir(), "grugops-val-link-")));
    tmpDirs.push(linkDir);
    const link = join(linkDir, "kitlink");
    symlinkSync(real, link);

    const spawnKit = (kitPath: string): SpawnSyncReturns<string> =>
      spawnSync("node", [join(kitPath, "scripts", "validate-agent-factory.js")], {
        encoding: "utf8",
        env: (() => { const e: NodeJS.ProcessEnv = { ...process.env, VALIDATE_KIT_ROOT: kitPath }; delete e.VALIDATE_ROOT; return e; })(),
      });
    const viaReal = spawnKit(real);
    const viaLink = spawnKit(link);
    // The only variable is the spelling of the kit path, so the SCOPE line must not differ in kind.
    const scope = (o: string): string => (o.split("\n").find((l) => l.includes("SCOPE")) ?? "").trim();
    expect(scope(out(viaLink))).not.toMatch(
      /factory\.config\.json,\s*.*factory\.config\.json/,
    );
    expect(scope(out(viaReal)).includes("VALIDATE_ROOT was not supplied")).toBe(
      scope(out(viaLink)).includes("VALIDATE_ROOT was not supplied"),
    );
  });

  it("reviewer 6 obs. 1 — the SCOPE line says precedence is REPLACE when it lists more than one", () => {
    // `readGovernanceConfig` takes the FIRST candidate ENTIRELY, so a repository-level file that
    // mentions no checkpoints voids a kit-level tightening with no refusal anywhere. Listing two
    // files as "examined" told a reader two files were consulted where one governs.
    const { kit, state } = twoRoots();
    mkdirSync(join(state, ".grugops"), { recursive: true });
    writeFileSync(join(state, ".grugops", "factory.config.json"), JSON.stringify({ cadence: "kanban" }));
    const o = out(runSplit(kit, state));
    expect(o).toMatch(/the FIRST is the one that governs/);
    expect(o).toMatch(/replace, not merge/);
  });
});

// ── Plan 32-08 (DASH-01 / D-06): the validator reads the ONE board grammar ───────────────────────
//
// `checkTickets()` used to carry its own two-line column parser. That made `scripts/board-model.ts`
// the authority for the projector and `validate-agent-factory.ts` the authority for the validator —
// two spellings of one grammar, free to disagree, and a disagreement between two parsers is
// invisible until it has already misreported the board. The helper is deleted and the validator
// imports `boardHasColumn` / `parseBoard` / `kebab` from `./board-model.js`.
//
// The extraction is not a byte-for-byte port. D-06 says "semantics preserved, defects fixed,
// deviations NAMED", and the two named deviations are the two RED cases below. Each one changes
// what the validator reports, so each is asserted end to end against the spawned validator rather
// than against the module in isolation — the module already has its own pins in
// scripts/board-tracer.test.ts, and a pin there would not have noticed the validator still holding
// its own copy.
describe("validate-agent-factory.js — one board grammar (plan 32-08, DASH-01 / D-06)", () => {
  /** A hermetic kit whose board and single ticket are exactly the shapes a case names. */
  function kitWithBoardAndTicket(board: string, ticket: string): string {
    const d = copyGoodKit(true);
    writeFileSync(join(d, BOARD_REL), board);
    writeFileSync(join(d, TICKETS_REL, "TST-001.md"), ticket);
    return d;
  }

  // DEVIATION 1 — the suffix strip widens from the single `(WIP …)` form to D-05's three forms.
  //
  // Before: `boardColumnName` stripped `\s*\(WIP[^)]*\)\s*$`, which does not match
  // `(visible, time-tracked)`, so the column name stayed `Blocked (visible, time-tracked)` and a
  // ticket in the Blocked column was reported as being in no board column at all. The kit's OWN
  // board carries that heading, so the defect was live on every repository the kit installs.
  it("DEVIATION 1: `## Blocked (visible, time-tracked)` names the column `Blocked`", () => {
    const kit = kitWithBoardAndTicket(
      "# Board (fixture)\n\n## Ready (WIP 0/8)\n\n## Blocked (visible, time-tracked)\n",
      "---\ncolumn: Blocked\nstatus: blocked\n---\n# TST-001\n",
    );
    const r = runFixture(kit);
    expect(
      out(r),
      "the Blocked heading must normalize to `Blocked`, so a ticket in it is IN a board column",
    ).not.toMatch(/not a board column/i);
    expect(r.status, "a traceability WARNING is the only finding, so the bare exit is 0").toBe(0);
  });

  // DEVIATION 2 — a `##` heading whose suffix is none of the three forms opens NO column.
  //
  // Before: the strip removed nothing from `## Columns (spec §6.1)` and the trim left the whole
  // string, so the validator believed in a phantom column literally named `Columns (spec §6.1)`.
  // A ticket could claim it and pass membership. The kit's own board carries that heading too.
  it("DEVIATION 2: `## Columns (spec §6.1)` opens no column, so a ticket claiming it is refused", () => {
    const kit = kitWithBoardAndTicket(
      "# Board (fixture)\n\n## Ready (WIP 0/8)\n\n## Columns (spec §6.1)\n",
      "---\ncolumn: Columns (spec §6.1)\nstatus: columns-spec-6-1\n---\n# TST-001\n",
    );
    const r = runFixture(kit);
    expect(out(r), "a non-canonical suffix must not create a phantom column").toMatch(
      /column "Columns \(spec §6\.1\)" is not a board column/,
    );
    expect(r.status).not.toBe(0);
  });

  // The WR-03 counterexample, pinned through the IMPORT PATH rather than through the deleted
  // helper. This case was already green before the extraction — it is a regression pin, not a
  // discrimination, and 32-08-GREEN-proof.txt records it as such.
  it("WR-03 stays pinned: column `In` does not match `## In Development (WIP 0/3)`", () => {
    const kit = kitWithBoardAndTicket(
      "# Board (fixture)\n\n## In Development (WIP 0/3)\n",
      "---\ncolumn: In\nstatus: in\n---\n# TST-001\n",
    );
    const r = runFixture(kit);
    expect(out(r), "a bare prefix match would have accepted `In`").toMatch(
      /column "In" is not a board column/,
    );
    expect(r.status).not.toBe(0);
  });

  // The source-shape half. A behavioural case proves the validator AGREES with board-model today;
  // it cannot prove the validator has no second copy that merely happens to agree. These two
  // negative greps do, and they are run over the COMMENT-STRIPPED source so the explanatory prose
  // above the import (which necessarily quotes the deleted spelling) cannot satisfy them.
  describe("no second spelling of the grammar survives in the validator source", () => {
    const VALIDATOR_TS = join(ROOT, "scripts", "validate-agent-factory.ts");
    const codeOf = (p: string): string =>
      readFileSync(p, "utf8")
        .split("\n")
        .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
        .join("\n");

    it("declares no local `boardColumnName` — the helper is imported, not restated", () => {
      expect(codeOf(VALIDATOR_TS)).not.toMatch(/const boardColumnName\s*=/);
    });

    it("carries no bare prefix-match membership spelling", () => {
      // `startsWith("## " + col + " ")` is the pre-WR-03 defect. Asserting the STEM rather than the
      // full expression refuses the whole family, including a re-spelling with different spacing.
      expect(codeOf(VALIDATOR_TS)).not.toContain('startsWith("## "');
    });

    it("imports the grammar from ./board-model.js", () => {
      const code = codeOf(VALIDATOR_TS);
      expect(code).toMatch(/import\s*{[^}]*\bboardHasColumn\b[^}]*}\s*from\s*"\.\/board-model\.js"/s);
      expect(code).toMatch(/import\s*{[^}]*\bparseBoard\b[^}]*}\s*from\s*"\.\/board-model\.js"/s);
      expect(code).toMatch(/import\s*{[^}]*\bkebab\b[^}]*}\s*from\s*"\.\/board-model\.js"/s);
    });

    it("`kebab` has exactly ONE declaration across the validator and board-model", () => {
      // The rule `kebab(column) === status` is what joins a board column to a ticket status. Two
      // spellings of it is the set-literal drift class this milestone exists to close.
      const decls = [VALIDATOR_TS, join(ROOT, "scripts", "board-model.ts")]
        .map((p) => (codeOf(p).match(/const kebab\s*=/g) ?? []).length)
        .reduce((a, b) => a + b, 0);
      expect(decls, "one grammar, one spelling of its kebab rule").toBe(1);
    });
  });

  // The two board↔ticket message strings are a published surface: two cases in this file assert
  // their text, and a reworded message is a behaviour change nobody asked for. Pinning them here
  // makes the requirement explicit rather than incidental to the fixture cases.
  it("keeps both board↔ticket messages byte-identical through the extraction", () => {
    const bad = runFixture(join(FIX, "bad-ticket-bad-column"));
    expect(out(bad)).toContain(
      `${TICKETS_REL}/ABC-001.md: column "Nonexistent Column" is not a board column`,
    );
    const mismatch = runFixture(join(FIX, "bad-ticket-mismatch"));
    expect(out(mismatch)).toContain(
      `${TICKETS_REL}/ABC-001.md: status "in-review" does not match column "In Development" (expected kebab "in-development")`,
    );
  });
});

// ── The three points where the two ticket-frontmatter readers disagreed (plan 32-12, CR-06) ──────
//
// Phase 32's verification found that plan 32-08's cutover was only half done: `board-model.ts`'s
// docblock said the validator's own `column:`/`status:` regex pair had been deleted in favour of
// `parseTicketDocument`, and the pair was still there, used by `checkTickets()`. Two readers of one
// ticket key is the drift class DASH-01 exists to close — `npm run` validation and the dashboard
// could report different columns for the same ticket.
//
// The two readers disagreed by CONSTRUCTION on exactly three inputs, and each of the three is a
// fixture repository carrying one ticket that isolates it. These cases pin the validator's verdict
// on each; `.planning/phases/32-board-projector-cli-dashboard/32-12-RED-baseline.txt` records both
// readers' answers on the same three documents, measured before anything was deleted.
describe("validate-agent-factory.js — the ticket grammar's three disagreement points (plan 32-12)", () => {
  // DISAGREEMENT 1 — a `column:` line in the PROSE BODY, and a second inside a fenced block.
  //
  // The region is well formed and carries no `column:` key at all. The deleted reader's
  // `/^column:\s*(.+)$/m` had no region bound, so it walked past the closing `---` and answered
  // with the first key line it met anywhere in the file — a value the ticket's author wrote as
  // prose. `parseTicketDocument` reads only between the first two delimiters, so it answers
  // `column: null` and the membership rule has nothing to run against.
  //
  // AUTHORITATIVE ANSWER: the frontmatter region. A ticket's column is what its region says, and
  // this region says nothing, so the validator has nothing to report. Before the cutover this
  // fixture exited 1 on `Phantom Column` — a value read out of the ticket's prose.
  it("BODY MATCH: prose and fenced `column:` lines no longer decide the verdict", () => {
    const r = runFixture(join(FIX, "bad-ticket-body-column"));
    expect(
      out(r),
      "`Phantom Column` appears only in the ticket's prose body and in a fenced example, and the " +
        "grammar reads neither",
    ).not.toMatch(/Phantom Column/);
    expect(r.status, "the region names no column, so no rule runs and nothing is found").toBe(0);
  });

  // DISAGREEMENT 2 — no frontmatter region at all.
  //
  // The document is plain markdown with two key lines in its prose. The deleted reader accepted it
  // and found both values legitimate, so the validator passed a document that has no frontmatter.
  //
  // AUTHORITATIVE ANSWER: refusal by name. A value read out of a document the grammar refused is a
  // guess, so neither the membership rule nor the kebab rule is evaluated against one (D-07:
  // refuse outside the form, never widen the parser). Before the cutover this fixture exited 0.
  it("NO REGION: a document with no frontmatter is refused by code, not read anyway", () => {
    const r = runFixture(join(FIX, "bad-ticket-no-region"));
    expect(out(r), "the refusal names its CODE and its reason, so the finding is actionable").toMatch(
      new RegExp(`${TICKETS_RE}/ABC-001\\.md: refused by the ticket grammar \\(no-opening-delimiter\\): `),
    );
    expect(r.status).not.toBe(0);
    expect(
      out(r),
      "the column and status rules must not run against a guess read out of a refused document",
    ).not.toMatch(/is not a board column|does not match column/);
  });

  // DISAGREEMENT 3 — the `column:` key written twice, with different values.
  //
  // The deleted reader's `.match()` returned the FIRST match and discarded the rest, so the
  // document was read as though its second column line did not exist.
  //
  // AUTHORITATIVE ANSWER: refusal by name. A document expressing two values for one key does not
  // have a column; picking one of the two is the validator deciding what the author meant. Before
  // the cutover this fixture exited 0 on `In Development`, silently.
  it("DUPLICATE KEY: two values for one key are refused, not silently halved", () => {
    const r = runFixture(join(FIX, "bad-ticket-duplicate-key"));
    expect(out(r)).toMatch(
      new RegExp(`${TICKETS_RE}/ABC-001\\.md: refused by the ticket grammar \\(duplicate-key\\): `),
    );
    expect(r.status).not.toBe(0);
  });

  // The refusal message is a NEW published surface this plan introduces, so it is pinned the same
  // way the two board↔ticket messages are: by its bytes, not by a regex that would survive a
  // reword. It names the path, the refusal CODE and the grammar's own sentence.
  it("pins the refusal message's shape: path, code, and the grammar's own reason", () => {
    const r = runFixture(join(FIX, "bad-ticket-duplicate-key"));
    expect(out(r)).toContain(
      `${TICKETS_REL}/ABC-001.md: refused by the ticket grammar (duplicate-key): ` +
        "`column` is written twice, so the document expresses two values for one key",
    );
  });
});

// ── ONE TICKET-FRONTMATTER READER IN THE TREE, DERIVED (plan 32-12, DASH-01 / D-06) ──────────────
//
// The behavioural cases above prove the validator AGREES with the grammar today. They cannot prove
// no THIRD reader exists somewhere else in `scripts/`, and a hand-typed list of files to check is
// the set-literal drift class this repository has already paid for: a list rots while it stays
// green. So the scanned set is the DIRECTORY LISTING at test time, and the count of carriers is
// derived from it.
//
// WHAT COUNTS AS A TICKET-FRONTMATTER READER — THE CAPABILITY, NOT THE SPELLING (plan 32-21, WR-01).
//
// The first version of this census asked two SYNTACTIC questions: does the file carry a regular
// expression LITERAL anchored at one of the keys, and does it declare a function whose parameter
// carries a literal `string` type annotation. Round 1 measured three ordinary rewrites of the very
// reader this block exists to catch — the patterns hoisted to module scope as `new RegExp(...)`, the
// parameter typed `string | undefined`, a `split`/`indexOf` scan with the key names concatenated —
// and every one of them reported ZERO carriers while the count below still asserted one authority.
// The derivation caught a BYTE SEQUENCE, not a capability.
//
// Round 2 widened the PRIMITIVE half into a named five-member table and left the KEY half a
// syntactic-POSITION rule — the key had to be preceded by a start-of-string, a `^` or a newline.
// Round 3 measured four more ordinary rewrites (`32-36-RED-baseline.txt`) and every one reported
// ZERO carriers again: an alternation group puts `(` and `|` in front of the key, and `.matchAll`
// and `.replace` were in no table. A position is not the property being claimed, and an
// enumeration's complement is whatever nobody thought of. Both halves now ask about the property.
//
// So the subject of the question is the capability, and it is a PAIR:
//
//   • the file NAMES BOTH ticket key spellings — as a WORD anywhere in a resolved static text: a
//     string literal, a no-substitution template literal, a regular-expression literal,
//     `+`-concatenated pieces, or an array of resolvable pieces passed through `.join(...)`. The
//     subject is PRESENCE, not position: `"column"`, `/^column:/`, `/^(column|status):/` and
//     `["c","o","l","u","m","n"].join("")` all name the key, because each of them contains it; AND
//   • the file REACHES A TEXT-SCANNING PRIMITIVE, decided by a REFUSED COMPLEMENT rather than by
//     an enumeration: any member call whose member name belongs to `String.prototype` or
//     `RegExp.prototype` — the set derived from the LANGUAGE at test time, so a text-scanning call
//     this pass has never met is admitted automatically — minus the members named in
//     `NOT_A_TEXT_PRIMITIVE`. `TEXT_SCAN_PRIMITIVES` survives as the written record of the
//     spellings this repository actually uses, and a case asserts the complement admits every one
//     of them, so the record and the decider cannot disagree.
//
// WHAT BOUNDS THIS CENSUS'S INPUT — stated here because the absence of this paragraph IS the
// finding. Every boundary below has a case of its own at the foot of this block.
//
//   FILE SET      every `*.ts` under `scripts/` AT TEST TIME, RECURSIVELY. Never a literal array
//                 and never depth-one. Floored against `git ls-files`, so a tracked file the glob
//                 never opened is a red rather than a silently narrower scan.
//   NODE KINDS    `StringLiteral`, `NoSubstitutionTemplateLiteral`, `RegularExpressionLiteral`,
//                 `BinaryExpression` over `+` whose operands resolve, and an `ArrayLiteral.join()`
//                 whose elements and separator resolve — for the key spelling; a property-access
//                 CALL for the member primitives and a `new` expression for the constructor. It
//                 runs over the AST, so a comment quoting a deleted pattern (this file carries
//                 several) names nothing.
//   UNRESOLVABLE  a key spelling this pass cannot resolve STATICALLY — assembled from a variable,
//                 from `String.fromCharCode`, or through a template with substitutions — is NOT
//                 counted, and the file is NOT reported. That is a real blind spot, not a claim of
//                 absence; it is measured by a case below rather than left to be discovered.
//   SCOPE         the pair is FILE-scoped, not function-scoped. A file that names the keys in one
//                 place and scans text in another is a carrier even if the two never meet. The
//                 imprecision runs in the direction of OVER-detection, which is the only direction
//                 a census like this may be imprecise in, and it is paid for by the named
//                 exemptions below rather than by narrowing the question again. Asking about
//                 PRESENCE rather than position widened that over-detection considerably: the two
//                 keys are also ordinary English words, so a test description or an error message
//                 that happens to say "column" names the key. Five files became detected when
//                 round 3 landed and each one is an entry in `NOT_A_SECOND_AUTHORITY` with its own
//                 reason. That is the price, it is paid in decisions somebody wrote down, and it
//                 is the right way round: over-detection costs an entry, under-detection cost this
//                 repository two whole rounds.
//   ORDER         the carrier list is derived from a file set sorted by name, so two runs over one
//                 tree print the same list and a reader comparing runs compares SETS rather than
//                 whatever order the directory walk happened to return.
describe("exactly ONE ticket-frontmatter reader exists in scripts/ (32-12, widened 32-21, 32-36)", () => {
  const SCRIPTS_DIR = join(ROOT, "scripts");

  /** The two ticket keys the validator's two ticket rules consume. */
  const TICKET_TEXT_KEYS = ["column", "status"] as const;
  const KEY_SPELLINGS: readonly string[] = TICKET_TEXT_KEYS;

  // Derived, not assumed: both spellings must be members of the grammar's own closed key set. If
  // `TICKET_KEYS` were ever renamed or narrowed, this census would be scanning for keys the
  // grammar no longer has, and that is a red here rather than a silently narrower scan.
  it("both scanned key spellings are members of the grammar's closed ticket key set", () => {
    for (const k of KEY_SPELLINGS) {
      expect(
        (TICKET_KEYS as readonly string[]).includes(k),
        `\`${k}\` is not in TICKET_KEYS, so this census is scanning for a key the grammar dropped`,
      ).toBe(true);
    }
  });

  /**
   * THE TEXT-SCANNING SPELLINGS THIS REPOSITORY ACTUALLY USES — a RECORD, no longer the decider.
   *
   * Round 2 made this table the primitive half's whole subject, and round 3 measured what that
   * costs: `.matchAll` and `.replace` are ordinary ways to scan text, neither was in the table, and
   * a second reader using either measured at zero carriers. An enumeration decides about its
   * members and says nothing about its complement, and the complement is where the next author is.
   *
   * So the table stays as the written record of the five spellings in use here, and
   * `looksLikeTextScan` below does the deciding. The case
   * "every recorded spelling is admitted by the complement" is what stops the two from disagreeing:
   * the record cannot drift away from the decider without a red.
   */
  const TEXT_SCAN_PRIMITIVES = Object.freeze([
    { spelling: ".match", kind: "member", name: "match" },
    { spelling: ".exec", kind: "member", name: "exec" },
    { spelling: ".split", kind: "member", name: "split" },
    { spelling: ".indexOf", kind: "member", name: "indexOf" },
    { spelling: "new RegExp", kind: "constructor", name: "RegExp" },
  ] as const);

  /** Derived from the table above, never a second literal list. */
  const CONSTRUCTOR_PRIMITIVES: readonly string[] = TEXT_SCAN_PRIMITIVES.filter(
    (p) => p.kind === "constructor",
  ).map((p) => p.name);

  /**
   * THE COMPLEMENT, DERIVED FROM THE LANGUAGE RATHER THAN FROM AN AUTHOR.
   *
   * A member call is evidence that this pass believes the receiver is TEXT when the member being
   * called is one `String.prototype` or `RegExp.prototype` defines — you do not call `.matchAll` or
   * `.exec` on anything else and mean something by it. The set is read out of the running engine at
   * test time, so every string and pattern method that exists is in it, including the ones nobody
   * here has written yet. That is the whole point: a text-scanning call this pass has never met
   * makes a planted second reader visible, instead of passing because nobody listed it.
   *
   * The imprecision runs toward OVER-detection — `.slice`, `.includes`, `.indexOf` and `.concat`
   * are also array methods, so an array operation reads as a text one. That is the direction a
   * census like this may be imprecise in, and the cost is a named exemption below.
   */
  const TEXT_CAPABLE_MEMBERS: ReadonlySet<string> = new Set([
    ...Object.getOwnPropertyNames(String.prototype),
    ...Object.getOwnPropertyNames(RegExp.prototype),
  ]);

  /**
   * THE REFUSAL SET: members the two prototypes own that carry NO information about the receiver.
   *
   * Each of these is an own property of `String.prototype` only because every prototype re-declares
   * what `Object.prototype` already provides. A call to one of them is made on every kind of value
   * in the language, so admitting it would make "reaches a text-scanning primitive" true of any
   * file at all — which is a predicate that has stopped discriminating rather than one that has
   * been widened. A FOURTH entry is somebody judging that a string method is not evidence of
   * scanning text, and that judgment belongs here with its reason, never as a quiet narrowing.
   */
  const NOT_A_TEXT_PRIMITIVE: Readonly<Record<string, string>> = Object.freeze({
    constructor:
      "every prototype in the language owns a `constructor`, so `.constructor(…)` is a call made " +
      "on every kind of value and says nothing whatever about the receiver being text",
    toString:
      "every prototype in the language owns a `toString`, and `.toString()` is how any value at " +
      "all is rendered; admitting it would make the primitive half true of every file in the tree",
    valueOf:
      "every prototype in the language owns a `valueOf`, and it is called by coercion on numbers, " +
      "dates and plain objects far more often than on strings; it distinguishes nothing",
  });

  /** The cardinality of the refusal set — a decision, not a constant to bump. */
  const NOT_A_TEXT_PRIMITIVE_COUNT = 3;

  /** Does calling this member mean the pass believes the receiver is text? */
  const looksLikeTextScan = (member: string): boolean =>
    TEXT_CAPABLE_MEMBERS.has(member) && NOT_A_TEXT_PRIMITIVE[member] === undefined;

  /**
   * A regex-source SKELETON: the spellings that denote a single literal character reduced to that
   * character, so `^column[:]` and `^column\:` both read as `^column:`. Without it the anchored
   * test catches one author's habit and not the next one's — which is the whole of WR-01 E2.
   */
  const skeleton = (t: string): string =>
    t.replace(/\[(\\?.)\]/g, "$1").replace(/\\([^A-Za-z0-9])/g, "$1");

  /**
   * Does this resolved static text NAME the key?
   *
   * PRESENCE, NOT POSITION. The rule this replaced asked what came BEFORE the key — a start of
   * text, a `^`, or a newline — and that is a property of the author's habit rather than of the
   * text naming the key. Inside `/^(column|status):/` the key is preceded by `(` and by `|`, so
   * the old rule said the pattern named neither key while it matched both; round 3 measured three
   * separate second readers walking through on exactly that (`32-36-RED-baseline.txt` § 3).
   *
   * A word boundary either side is what keeps this from matching `columns` or `statuses` while
   * admitting every ordinary way of writing the key down. `skeleton` stays in front of it because
   * it is what makes `^column[:]` and `^column\:` read alike — that is a NORMALIZATION of two
   * spellings of one literal character, not a position rule.
   */
  const namesKey = (text: string, k: string): boolean =>
    new RegExp(String.raw`\b` + k + String.raw`\b`).test(skeleton(text));

  interface ReaderFinding {
    readonly kind: "key" | "primitive";
    readonly line: number;
    readonly detail: string;
  }

  /**
   * The static text a node denotes, or `null` when this pass cannot resolve it. `+` recurses, which
   * is what makes `"col" + "umn"` resolve to the spelling it assembles (WR-01 E3).
   *
   * `.join(…)` over an array literal recurses for the same reason one register over: `+` and
   * `[...].join("")` are the two ordinary ways to build a string out of pieces, and a census that
   * resolved one and not the other would be asking about a spelling again. `.planning/WINDOWS.md`
   * ledger row 184 named the join form as a stated blind spot; this arm closes the STATIC half of
   * it. The runtime half — a spelling that does not exist until the program runs — is still
   * outside a static pass and still has its own case below saying so.
   */
  const staticText = (n: ts.Node): string | null => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
    if (ts.isRegularExpressionLiteral(n)) return n.text;
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      const l = staticText(n.left);
      const r = staticText(n.right);
      return l !== null && r !== null ? l + r : null;
    }
    if (
      ts.isCallExpression(n) &&
      ts.isPropertyAccessExpression(n.expression) &&
      n.expression.name.text === "join" &&
      ts.isArrayLiteralExpression(n.expression.expression)
    ) {
      const parts = n.expression.expression.elements.map(staticText);
      if (parts.some((p) => p === null)) return null;
      if (n.arguments.length === 0) return parts.join(",");
      if (n.arguments.length !== 1) return null;
      const sep = staticText(n.arguments[0] as ts.Node);
      return sep === null ? null : parts.join(sep);
    }
    return null;
  };

  // Takes a PARSED SourceFile rather than document text, deliberately: a function that took the
  // text would itself be a text-scanning reader of both key spellings, and this census would name
  // its own analyzer. The analyzer consumes an AST, which is precisely why it is not a reader of
  // ticket documents — this file is still a carrier for other reasons, and says so by name below.
  function findTicketReaders(sf: ts.SourceFile): ReaderFinding[] {
    const lineOf = (n: ts.Node): number =>
      sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;

    const keyRows = new Map<string, ReaderFinding>();
    const primitiveRows = new Map<string, ReaderFinding>();

    const brief = (t: string): string =>
      (t.length > 60 ? `${t.slice(0, 60)}…` : t).replace(/\n/g, "\\n");

    const walk = (n: ts.Node): void => {
      const text = staticText(n);
      if (text !== null) {
        for (const k of KEY_SPELLINGS) {
          if (!keyRows.has(k) && namesKey(text, k)) {
            keyRows.set(k, { kind: "key", line: lineOf(n), detail: `${k} via "${brief(text)}"` });
          }
        }
      }
      if (
        ts.isCallExpression(n) &&
        ts.isPropertyAccessExpression(n.expression) &&
        looksLikeTextScan(n.expression.name.text)
      ) {
        const name = n.expression.name.text;
        if (!primitiveRows.has(name)) {
          primitiveRows.set(name, {
            kind: "primitive",
            line: lineOf(n),
            detail: `.${name}(${brief(n.expression.expression.getText(sf))})`,
          });
        }
      }
      if (
        ts.isNewExpression(n) &&
        ts.isIdentifier(n.expression) &&
        CONSTRUCTOR_PRIMITIVES.includes(n.expression.text)
      ) {
        const name = n.expression.text;
        if (!primitiveRows.has(name)) {
          primitiveRows.set(name, { kind: "primitive", line: lineOf(n), detail: `new ${name}(…)` });
        }
      }
      ts.forEachChild(n, walk);
    };
    walk(sf);

    // THE PAIR. Either half alone is ordinary: half the repository splits a string, and a file may
    // mention a key without reading one. Only the conjunction is the capability.
    const namesBothKeys = KEY_SPELLINGS.every((k) => keyRows.has(k));
    if (!namesBothKeys || primitiveRows.size === 0) return [];
    return [...keyRows.values(), ...primitiveRows.values()].sort((a, b) => a.line - b.line);
  }

  /**
   * THE TWO HALVES, UNCONJOINED — the input the split-reader join below needs (review WR-04).
   *
   * `findTicketReaders` answers about ONE parsed file, so a genuine second authority whose key
   * spellings live in `scripts/a.ts` and whose text scan lives in `scripts/b.ts`, joined by an
   * ordinary `import`, is never detected — while the census's whole claim is "exactly one authority
   * on what a ticket says". 32-36 pinned the over-detection direction and left the converse neither
   * pinned nor stated; the round's own self-review measured the split-file plant as a WORKING
   * authority at exit 0.
   *
   * IT NO LONGER COLLECTS IMPORT SPECIFIERS (plan 32.1-04, D-01). It used to return the module
   * specifier text and the named-binding spellings of every import, and the join compared those
   * spellings to a table of identifier TEXT. That is the enumeration F-15 walked through: the
   * collection saw `import { TICKET_KEYS }` and `import { TICKET_KEYS as K }`, and saw NOTHING at
   * all for `import * as m` or for a two-hop re-export. The join now asks the type checker which
   * DECLARATION a binding resolves to, so the shape of the import stopped being a question.
   */
  function readerHalves(sf: ts.SourceFile): {
    readonly namesBothKeys: boolean;
    readonly scans: boolean;
  } {
    const findings = new Set<string>();
    const scanNames = new Set<string>();
    const walk = (n: ts.Node): void => {
      const text = staticText(n);
      if (text !== null) {
        for (const k of KEY_SPELLINGS) if (namesKey(text, k)) findings.add(k);
      }
      if (
        ts.isCallExpression(n) &&
        ts.isPropertyAccessExpression(n.expression) &&
        looksLikeTextScan(n.expression.name.text)
      ) {
        scanNames.add(n.expression.name.text);
      }
      if (
        ts.isNewExpression(n) &&
        ts.isIdentifier(n.expression) &&
        CONSTRUCTOR_PRIMITIVES.includes(n.expression.text)
      ) {
        scanNames.add(n.expression.text);
      }
      ts.forEachChild(n, walk);
    };
    walk(sf);
    return {
      namesBothKeys: KEY_SPELLINGS.every((k) => findings.has(k)),
      scans: scanNames.size > 0,
    };
  }

  const parse = (name: string, text: string): ts.SourceFile =>
    ts.createSourceFile(name, text, ts.ScriptTarget.ES2022, true);

  /**
   * The walked side's relative name, in the spelling git uses. `readdirSync` hands back entries the
   * host joins with ITS separator; `git ls-files` (the floor below) always emits `/`. On a Windows
   * host every nested entry — the 26 tracked sources under `scripts/e2e/` and
   * `scripts/runnable-ref/` — read as unscanned for that spelling alone (33-RESEARCH § Class A),
   * and there is no publishing boundary to fix because this set is never published: it is a
   * test-internal comparison, so the normalization belongs here and not in a production module
   * (RESEARCH Pitfall 3, D-15). The normalizer is plan 33-03's one authority, not a second
   * one-liner; the separator is a parameter so a case on this POSIX host can hand it the other
   * platform's and watch the spelling change — `join` already spells `/` here, so the live census
   * alone could never tell the normalizer from a function that does nothing.
   */
  const scannedName = (absolute: string, scriptsDir: string, separator?: string): string =>
    toPosixWith(absolute.slice(scriptsDir.length + 1), separator);

  /**
   * The scanned set: every `.ts` file under the directory AT TEST TIME, RECURSIVELY. Never a
   * literal array, and never depth-one — `scripts/` carries subdirectories, and a second reader
   * placed in one of them would sit outside a depth-one glob without anything going red.
   */
  const SCANNED = readdirSync(SCRIPTS_DIR, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith(".ts"))
    .map((e) => scannedName(join(e.parentPath, e.name), SCRIPTS_DIR))
    .sort();

  /**
   * The git side: every tracked `.ts` under scripts/, sliced to the same relative form. Derived
   * ONCE, beside the walked side, so the two derivations of "the scripts sources" sit next to each
   * other and their difference is a set of names rather than two numbers. `scripts/*.ts` is the
   * pathspec that returns the whole tree (`scripts/**\/*.ts` returns a sixth of it — see CASE 1
   * below); git spells `/` on every host, which is what the walked side is normalized TO.
   */
  const TRACKED = execFileSync("git", ["ls-files", "scripts/*.ts"], {
    cwd: ROOT,
    encoding: "utf8",
  })
    .split("\n")
    .filter(Boolean)
    .map((p) => p.slice("scripts/".length));

  /** One scanned file: a name and the text to parse. Planted rows use the same shape. */
  interface ScannedFile {
    readonly name: string;
    readonly text: string;
  }

  const LIVE_ROWS: readonly ScannedFile[] = SCANNED.map((name) => ({
    name,
    text: readFileSync(join(SCRIPTS_DIR, name), "utf8"),
  }));

  /**
   * THE FILES THE WIDENED QUESTION NAMES THAT ARE NOT SECOND AUTHORITIES — each with the one-line
   * reason that makes it a DECISION rather than a hole, in the register `STEM_FALSE_POSITIVES` in
   * `scripts/board-readonly.test.ts` already uses.
   *
   * Widening the subject from a syntax shape to a capability necessarily names files that plant a
   * ticket document as fixture text and also scan text somewhere — and that is the right trade:
   * over-detection costs a named entry here, under-detection cost this repository a whole round.
   * A FURTHER entry is somebody judging that a file naming both ticket keys beside a text scan is
   * not an authority, and that judgment belongs here with its reason, never in a bumped constant.
   *
   * EVERY REASON IS STATED IN TERMS THE CENSUS ACTUALLY READS (plan 32.1-04, D-04). The whole set
   * was RE-DERIVED under the checker cutover and each entry re-measured before a word of it moved;
   * the per-entry measurement is recorded in `32.1-04-RED-baseline.txt`. The correction that forced
   * the rewrite: the census's key half resolves STRING LITERALS — string and no-substitution
   * template literals, regex literals, `+` concatenations and `[…].join(sep)` — and it does NOT see
   * comments, which are trivia rather than nodes. A reason arguing about what a file INTENDS says
   * nothing a later reader can re-check; a reason naming the literal the census resolved can be
   * re-measured in one command. So each reason below names the literals, and the entry stands or
   * falls on whether those literals are still there.
   *
   * AND THE CHECKER CUTOVER DOES NOT RETIRE THESE. D-01's instrument moved the split-reader JOIN —
   * which file's binding resolves to which file's declaration. `namesBothKeys` is a whole-file
   * literal census, and no amount of symbol resolution changes which literals a file contains. Eight
   * of the nine entries survive for exactly that reason, measured rather than assumed.
   */
  const NOT_A_SECOND_AUTHORITY: Readonly<Record<string, string>> = Object.freeze({
    "board-model.test.ts":
      "the grammar's own behavioural suite. The census resolves both key spellings out of PLANTED " +
      "TICKET DOCUMENTS held as fixture text (`status:` and `column:` lines inside the documents it " +
      "hands to parseTicketDocument) and out of its own test descriptions; the scanning half is its " +
      "fixture assembly. No literal it carries is a key table this file reads a document WITH — " +
      "every parse it asserts over is the one authority's",
    "board-read.test.ts":
      "the read seam's suite. The census resolves `column` out of a test description about a " +
      "two-column board and `status` out of a planted ticket document handed to readSnapshot; the " +
      "scanning half is fixture assembly and path arithmetic. The parsing it asserts over is the " +
      "grammar's, so neither literal is a key table this file reads documents with",
    "validate.test.ts":
      "this census itself. It must name both key spellings as literals in order to SCAN for them " +
      "(KEY_SPELLINGS, the fixture names, the `/status/i` pattern) and must reach the text " +
      "primitives in order to build its own patterns and its own planted rows. A census that " +
      "exempted itself silently would be the hole; this entry is what makes the self-reference a " +
      "recorded decision",
    // ── The five the PRESENCE rule added in round 3 (32-36). Each one names a key because the two
    //    ticket keys are also ordinary English words, and each one was read before it was exempted.
    "audit-model.test.ts":
      "the audit register's suite. The census resolves `column` out of the regex literal `/column/i` " +
      "— a pattern over an AUDIT-REGISTER table heading — and `status` out of a test description " +
      "about CLAIM_STATUSES. Neither literal is about a ticket document, and this file hands no " +
      "document text to a ticket parser at all",
    "board-dashboard.test.ts":
      "the dashboard renderer's suite. The census resolves `column` out of a test description about " +
      "a rendered WIP-COUNT heading and `status` out of a bare `\"status\"` dial-key literal it " +
      "asserts over. The ticket fields it works with arrive ALREADY PARSED, as TicketRecord values " +
      "the one grammar produced, so no literal here is a key table it reads documents with",
    "check-banned-claims.test.ts":
      "the banned-claims gate's suite. The census resolves `status` out of the planted frontmatter " +
      "fixture literal `- status: true` — a fixture for THAT gate's own subject — and `column` out " +
      "of a test description about a file:line:column citation. The gate reads claims out of " +
      "markdown prose; neither literal is a ticket key it parses a document with",
    // THE `check-diff-disposition.ts` ENTRY WAS DELETED HERE — ledger row 194, closed (plan
    // 32.1-04). It was the ONLY production-code entry in this register, and its reason read: "the
    // diff-disposition gate: `status` is one of the keys of ITS OWN disposition register and
    // `column` names a `safety_surface` table heading in an operator message. It reads the audit
    // register and the git diff, never a ticket document". Row 194's standing risk was that a
    // genuine second ticket reader added to that one PRODUCTION file later would be exempted along
    // with it.
    //
    // THE MEASUREMENT THAT RETIRED IT. Row 194 and CONTEXT.md D-15 both describe the remedy as
    // removing the two ticket key words from that module's PROSE. That framing is wrong about the
    // mechanism, and a reader who follows it literally goes after a git subcommand. What this
    // census resolves is STRING LITERALS — comments are trivia and invisible to it — and the module
    // supplied each spelling through exactly ONE literal: `status` as the subcommand argument
    // inside the working-tree dirty check, which cannot move without changing behaviour, and
    // `column` as one word inside one operator message. Because `namesBothKeys` is an EVERY-key
    // conjunction, rewording that one word to `field` drops the module's findings to a single
    // spelling and the conjunction fails. The module is no longer detected, so the exemption has no
    // subject and standing would make it a hole. The reword and this deletion are ONE commit: the
    // liveness case reds on a reword whose entry still stands, and the derived-members and count
    // cases red on a deletion whose reword never happened — both measured, in
    // `32.1-04-RED-baseline.txt`.
    "compactor.test.ts":
      "the thread compactor's suite. The census resolves `column` out of a test description naming " +
      "a `column-0` empty verified_by finding and `status` out of a test description about " +
      "composeThreadNote's writer order. Both literals are DESCRIPTIONS; the compactor's subject " +
      "is a thread note and no literal here is a ticket key it parses a document with",
    // ── The one plan 32-38 added, READ BEFORE IT WAS EXEMPTED. The file already named `column` (in
    //    a WIP-count test DESCRIPTION) and already scanned text; plan 32-38's duplicate-identifier
    //    fixture supplied the `status` spelling that tipped the conjunction.
    "board-tracer.test.ts":
      "the phase tracer's suite — ledger row 210, RE-HOMED WITH THIS FILE AS ITS NAMED OWNER rather " +
      "than closed (plan 32.1-04, D-21). MEASURED under the re-derived census: it names `column` in " +
      "TWELVE distinct string literals — eleven test descriptions about board columns, plus the " +
      "planted ticket fixture `\"status: ready\\ncolumn: Backlog\\n---\\n\"`, which is also the ONE " +
      "literal supplying `status`. A declaration-resolving join moves which FILE a scanning half is " +
      "attributed to; it does not move a whole-file literal census, so this entry survives the " +
      "checker cutover by measurement, not by oversight. It PLANTS ticket documents as fixture TEXT " +
      "and asserts what the spawned CLI publishes about them, exactly as board-model.test.ts and " +
      "board-read.test.ts do — every ticket field it reasons about arrives already parsed, inside " +
      "the --json document the one grammar produced",
    // ── The two plan 44-10 added, READ BEFORE THEY WERE EXEMPTED. Both files already named `status`;
    //    44-10's positional manifest reasons ("the Path cell (column 3) of …") supplied the `column`
    //    spelling that tipped the conjunction (commit 070d4efe). Neither file reads a ticket.
    "runnable-ref/upstream.test.ts":
      "the upstream reader's suite. The census resolves `status` out of the git SUBCOMMAND argument " +
      "in `fixtureGit(dir, [\"status\", \"--porcelain\"])`, a premise that an upstream working tree " +
      "is dirty, and `column` out of the expected reader message `the file listed for DEC-9 " +
      "(manifest line 9, column 3) is not a regular file at the pin`, where column 3 is an UPSTREAM " +
      "ENTRY-MANIFEST table column. Its subject is an upstream manifest and a pinned git tree; it " +
      "hands no ticket document to any parser",
    "upstream-model.test.ts":
      "the upstream manifest model's suite. The census resolves `column` out of expected positional " +
      "reasons such as `the ID cell (column 1) does not match the upstream ID grammar` and `status` " +
      "out of the test description `manifest: status %j is malformed`. Both name the Status column " +
      "and cell positions of an UPSTREAM ENTRY MANIFEST (locked / superseded), not a ticket key; " +
      "the file parses manifests with parseManifest and never reads a ticket document",
    // ── The one plan 45-01 added, READ BEFORE IT WAS EXEMPTED. The host reader already named `column`
    //    in its generated copy of the upstream manifest reasons; plan 45-01 embedded the build-request
    //    grammar, whose key list supplies `status`, and that tipped the conjunction. It reads no ticket.
    "runnable-ref/upstream.ts":
      "the host upstream reader. The census resolves `column` out of the generated region's copies of " +
      "the upstream manifest reasons (`the ID cell (column 1) does not match the upstream ID grammar`, " +
      "`the Path cell (column 3) of …`, and the moved git read's `(manifest line …, column 3)`), where " +
      "each column is an UPSTREAM ENTRY-MANIFEST table column, and `status` out of the generated copy of " +
      "BUILD_REQUEST_KEYS (`id, status, source, pin, raised`) and the build-request grammar's own " +
      "`status` key checks, where status is a BUILD-REQUEST lifecycle key (open / carried / answered / " +
      "withdrawn). Every one of those literals sits inside the generated region, copied from " +
      "scripts/upstream-model.ts, scripts/upstream-git.ts and scripts/build-request-model.ts; the file " +
      "hands no ticket document to any parser",
  });

  /**
   * The cardinality of the exemption set — a DECISION that moved because the derived set moved,
   * never a constant somebody bumped to make a red test green.
   *
   * 9 → 8 (plan 32.1-04, ledger row 194): `check-diff-disposition.ts` stopped supplying both key
   * spellings, so the census stopped naming it and its entry was deleted in the same commit as the
   * reword that retired it. See the deletion note above for the measurement.
   *
   * 8 → 10 (phase 44 gap-closure round 1): plan 44-10's positional manifest reasons put the word
   * `column` into `runnable-ref/upstream.test.ts` and `upstream-model.test.ts`, which already named
   * `status`, so the census started naming both. Each was read before it was exempted; see their
   * entries for what supplies each spelling.
   *
   * 10 → 11 (plan 45-01, BR-04, 2026-11-26): `runnable-ref/upstream.ts` embeds the build-request grammar,
   * whose BUILD_REQUEST_KEYS literal supplies `status` beside the `column` its upstream manifest reasons
   * already carried, so the census started naming it. It was read before it was exempted; see its entry.
   */
  const NOT_A_SECOND_AUTHORITY_COUNT = 11;

  /**
   * THE CENSUS AS A FUNCTION OF ITS INPUT, so the boundary and degenerate cases below are asked the
   * SAME question the live tree is asked rather than a re-implementation of it.
   *
   * The rows are sorted by name before anything else happens. That is what makes the carrier list
   * ORDER-STABLE: without it the list comes out in whatever order the directory walk returned, and
   * two runs over one tree can print the same SET in two different orders — measured in
   * `32-36-RED-baseline.txt` § 4 against a shuffled input.
   */
  const censusOver = (
    rows: readonly ScannedFile[],
  ): {
    readonly detected: readonly (readonly [string, readonly ReaderFinding[]])[];
    readonly carriers: readonly (readonly [string, readonly ReaderFinding[]])[];
  } => {
    const detected = [...rows]
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
      .map((r) => [r.name, findTicketReaders(parse(r.name, r.text))] as const)
      .filter(([, f]) => f.length > 0);
    return {
      detected,
      // `Object.hasOwn`, NOT a raw property read (review WR-04). `Object.freeze` does not remove
      // `Object.prototype`, so `NOT_A_SECOND_AUTHORITY["toString"]` is a FUNCTION and a file named
      // `scripts/toString.ts` was exempted with no reason recorded and without moving
      // NOT_A_SECOND_AUTHORITY_COUNT — an exemption granted by a FILENAME rather than by a
      // decision, which is the class this whole census exists to prevent.
      carriers: detected.filter(([name]) => !Object.hasOwn(NOT_A_SECOND_AUTHORITY, name)),
    };
  };

  const LIVE_CENSUS = censusOver(LIVE_ROWS);

  /** Everything the WIDENED derivation names, BEFORE any exemption is applied. */
  const DETECTED = LIVE_CENSUS.detected;

  const CARRIERS = LIVE_CENSUS.carriers;

  /** TWO-SIDED. A second carrier is a second authority on what a ticket says. */
  const TICKET_FRONTMATTER_READER_COUNT = 1;

  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // REVIEW WR-04 — THE CENSUS'S SUBJECT IS A FILE, SO A READER SPLIT ACROSS TWO IS INVISIBLE.
  //
  // `findTicketReaders` returns `[]` unless `namesBothKeys && primitiveRows.size > 0` WITHIN ONE
  // parsed source file. A genuine second authority whose key spellings live in one file and whose
  // text scan lives in another, joined by an ordinary `import`, is therefore never detected —
  // while the census's whole claim is "exactly one authority on what a ticket says".
  //
  // THE SCOPE IS STATED AS A REFUSAL rather than widened to the import-joined unit, which is this
  // repository's posture for a question a syntactic pass cannot decide in general: the split shape
  // is refused BY NAME instead of being invisible.
  //
  // WHAT THE JOIN DECIDES, AND WHAT IT DOES NOT (plan 32.1-04, D-01 — replacing a totality claim).
  // Until this plan these lines said "the only way to assemble the pair across files is for the key
  // spellings to reach the scanning file through an import". That sentence was FALSE, and review
  // WR-04 disproved it with a working two-file plant running the import the other way: the key
  // spellings stay in the importing file and the SCANNING half is what arrives. So the claim is
  // deleted rather than qualified, and what stands in its place is a boundary.
  //
  //   DECIDED: whether a file's cross-file BINDING resolves, through the type checker, to a
  //   DECLARATION that is a key table (the scanner took the key half) or to a DECLARATION that
  //   reaches a text-scanning primitive in a file that itself scans (the key-namer took the
  //   scanning half). Both directions are asked, of one loop, by DECLARATION — so a named import,
  //   a renamed named import, a namespace member access and a two-hop re-export are ONE offender
  //   rather than one caught and three invisible (finding F-15).
  //
  //   NOT DECIDED: whether the keys actually FLOW into that scanner at run time. That is a
  //   data-flow question a syntactic pass cannot answer in general, so a file that names both keys
  //   and imports any scanning declaration is NAMED, and the answer to a false positive is a
  //   recorded exemption with its reason — the same posture NOT_A_SECOND_AUTHORITY already takes.
  // ═══════════════════════════════════════════════════════════════════════════════════════════

  /** The census unit for the split-reader join: one program, its checker, and the files it decides over. */
  interface SplitCensusInput {
    readonly program: TsProgram;
    readonly checker: TsTypeChecker;
    /** Absolute file names, in the compiler's own spelling. */
    readonly files: readonly string[];
    /** Prefix stripped from a file name before it is reported or looked up in the exemption registry. */
    readonly reportRoot: string;
  }

  /**
   * The compiler's own path spelling, normalized so a Windows separator compares equal. TypeScript
   * spells every `fileName` with `/`; a `join`-built name on Windows does not. Bound to plan 33-03's
   * one normalizer with the Windows separator given explicitly, rather than a second one-liner
   * (this file must not define the helper twice).
   */
  const posix = (p: string): string => toPosixWith(p, win32.sep);

  /**
   * Every place the ticket-reading pair is assembled ACROSS two files — asked in BOTH directions.
   *
   * Written over a supplied program rather than over the live one directly, so the planted cases
   * below can prove the rule DISCRIMINATES. A rule only ever measured against a clean tree is a
   * rule nobody has watched refuse anything.
   */
  const splitReaderOffenders = (input: SplitCensusInput): readonly string[] => {
    const api = ts as unknown as TsProgramApi;
    const files = input.files.map(posix);
    const inCensus = new Set(files);
    const shortName = (abs: string): string =>
      abs.startsWith(input.reportRoot) ? abs.slice(input.reportRoot.length) : abs;

    /** Does any node in this subtree reach a text-scanning primitive? */
    const reachesTextScan = (node: ts.Node): boolean => {
      let found = false;
      const visit = (n: ts.Node): void => {
        if (found) return;
        if (
          ts.isCallExpression(n) &&
          ts.isPropertyAccessExpression(n.expression) &&
          looksLikeTextScan(n.expression.name.text)
        ) {
          found = true;
          return;
        }
        if (
          ts.isNewExpression(n) &&
          ts.isIdentifier(n.expression) &&
          CONSTRUCTOR_PRIMITIVES.includes(n.expression.text)
        ) {
          found = true;
          return;
        }
        ts.forEachChild(n, visit);
      };
      visit(node);
      return found;
    };

    /**
     * THE TWO SUPPLIER SETS, KEYED BY DECLARATION rather than by identifier text.
     *
     * A key table is the only thing an import can carry that completes the pair in direction one;
     * a text-scanning declaration is the only thing that completes it in direction two. A module
     * that merely CONTAINS a key table is not a supplier of one: `validate-agent-factory.ts`
     * imports `parseBoard` and `parseTicketDocument` from the one grammar precisely SO THAT it is
     * not a second authority, and redding that would invert the rule this census enforces.
     */
    const keyTableDecls = new Set<string>();
    const scanningDecls = new Set<string>();
    const halves = new Map<string, { namesBothKeys: boolean; scans: boolean }>();
    const declKey = (fileName: string, name: string): string => `${posix(fileName)}#${name}`;

    for (const abs of files) {
      const sf = input.program.getSourceFile(abs) as ts.SourceFile | undefined;
      if (sf === undefined) continue;
      halves.set(abs, { ...readerHalves(sf) });
      const visit = (n: ts.Node): void => {
        if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer !== undefined) {
          const text = n.initializer.getText(sf);
          if (KEY_SPELLINGS.every((k) => namesKey(text, k))) {
            keyTableDecls.add(declKey(abs, n.name.text));
          }
          if (reachesTextScan(n.initializer)) scanningDecls.add(declKey(abs, n.name.text));
        }
        if (ts.isFunctionDeclaration(n) && n.name !== undefined && reachesTextScan(n)) {
          scanningDecls.add(declKey(abs, n.name.text));
        }
        ts.forEachChild(n, visit);
      };
      visit(sf);
    }

    /**
     * The REFERENCE SITES a cross-file binding can enter this file through — collected as nodes and
     * handed to the checker, never matched as text.
     *
     * Named and default import bindings, and `export { X } from …` re-export specifiers, are asked
     * at their own name node: `followAlias` walks the whole re-export chain, so a two-hop barrel
     * lands on the declaration the ORIGINAL module writes. A namespace import declares a LOCAL
     * name, so its local spelling is read off this file's own syntax (exact, not a cross-file text
     * match) and every `local.member` access under it is asked of the checker.
     */
    const referenceSites = (sf: ts.SourceFile): ts.Node[] => {
      const sites: ts.Node[] = [];
      const namespaceLocals = new Set<string>();
      const collect = (n: ts.Node): void => {
        if (ts.isImportDeclaration(n) && n.importClause !== undefined) {
          const clause = n.importClause;
          if (clause.name !== undefined) sites.push(clause.name);
          const bindings = clause.namedBindings;
          if (bindings !== undefined) {
            if (ts.isNamespaceImport(bindings)) namespaceLocals.add(bindings.name.text);
            else for (const el of bindings.elements) sites.push(el.name);
          }
        }
        if (
          ts.isExportDeclaration(n) &&
          n.moduleSpecifier !== undefined &&
          n.exportClause !== undefined &&
          ts.isNamedExports(n.exportClause)
        ) {
          for (const el of n.exportClause.elements) sites.push(el.name);
        }
        ts.forEachChild(n, collect);
      };
      collect(sf);
      if (namespaceLocals.size > 0) {
        const visit = (n: ts.Node): void => {
          if (
            ts.isPropertyAccessExpression(n) &&
            ts.isIdentifier(n.expression) &&
            namespaceLocals.has(n.expression.text)
          ) {
            sites.push(n.name);
          }
          ts.forEachChild(n, visit);
        };
        visit(sf);
      }
      return sites;
    };

    const offenders: string[] = [];
    for (const abs of files) {
      const sf = input.program.getSourceFile(abs) as ts.SourceFile | undefined;
      const h = halves.get(abs);
      if (sf === undefined || h === undefined) continue;
      if (Object.hasOwn(NOT_A_SECOND_AUTHORITY, shortName(abs))) continue;
      // ONE loop, BOTH directions. A second loop for the converse is a second place for the two
      // directions to drift apart, which is the shape of the defect being closed here.
      for (const site of referenceSites(sf)) {
        const decl = declarationOf(api, input.checker, site);
        if (decl === null) continue;
        const target = posix(decl.fileName);
        if (target === abs || !inCensus.has(target)) continue;
        const key = declKey(target, decl.name);
        if (h.scans && !h.namesBothKeys && keyTableDecls.has(key)) {
          offenders.push(
            `${shortName(abs)} SCANS text and takes the KEY half from ${shortName(target)} as ` +
              `\`${decl.name}\``,
          );
        }
        if (
          h.namesBothKeys &&
          !h.scans &&
          scanningDecls.has(key) &&
          halves.get(target)?.scans === true
        ) {
          offenders.push(
            `${shortName(abs)} NAMES both key spellings and takes the SCANNING half from ` +
              `${shortName(target)} as \`${decl.name}\``,
          );
        }
      }
    }
    return [...offenders].sort();
  };

  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // REVIEW WR-04 — THE CENSUS'S SUBJECT IS A FILE, SO A READER SPLIT ACROSS TWO IS INVISIBLE.
  //
  // `findTicketReaders` returns `[]` unless `namesBothKeys && primitiveRows.size > 0` WITHIN ONE
  // parsed source file. A genuine second authority whose key spellings live in one file and whose
  // text scan lives in another, joined by an ordinary `import`, is therefore never detected —
  // while the census's whole claim is "exactly one authority on what a ticket says". 32-36 pinned
  // the over-detection direction and left the converse neither pinned nor stated; the round's own
  // self-review measured the split-file plant as a WORKING authority at exit 0.
  //
  // THE SCOPE IS STATED AS A REFUSAL rather than widened to the import-joined unit, which is this
  // repository's posture for a question a syntactic pass cannot decide in general: the split shape
  // is refused BY NAME instead of being invisible. What the join DECIDES is whether a cross-file
  // BINDING resolves, through the type checker, to a key-table declaration or to a text-scanning
  // declaration — in either import direction. What it does NOT decide is whether the keys reach
  // that scanner at run time; that is data flow, and it is left to a recorded exemption. The
  // sentence that used to stand here claiming the converse direction was impossible is DELETED:
  // review WR-04 disproved it with a working two-file plant (plan 32.1-04, D-01).
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  it("the exemption lookup is an OWN-property test, not a raw read of a frozen object", () => {
    // REVIEW WR-04, second defect — RECORDED WITH ITS REAL REACH, which is narrower than the review
    // states. `Object.freeze({…})` does not remove `Object.prototype`, so the raw read
    // `NOT_A_SECOND_AUTHORITY[name] === undefined` answers "exempt" for `toString`, `valueOf` and
    // `__proto__`. But every name the census ever looks up is a FILENAME ending in `.ts`, and
    // `"toString.ts"` is not a prototype member — so the defect is UNREACHABLE on the live scan set
    // for exactly the structural reason the review gives for IN-03, not for a reason anybody chose.
    //
    // It is fixed and pinned anyway, because "unreachable" here rests on a property of the scanned
    // set (that it is filtered to `.ts`) rather than on the lookup being correct — and that is a
    // premise a future change to the scan set can retire silently.
    const carrier =
      'const KEYS = ["column", "status"];\n' +
      "export const read = (t: string): string[] => t.split('\\n').filter((l) => " +
      "KEYS.some((k) => l.startsWith(k)));\n";

    // THE LOOKUP ITSELF, exercised at the bare names the raw read would have mis-answered.
    for (const inherited of ["toString", "valueOf", "__proto__", "constructor"]) {
      expect(
        Object.hasOwn(NOT_A_SECOND_AUTHORITY, inherited),
        `PREMISE: ${inherited} is a RECORDED exemption, so this case is about a decision rather ` +
          "than an inherited property",
      ).toBe(false);
      const { detected, carriers } = censusOver([{ name: inherited, text: carrier }]);
      expect(
        detected.map(([n]) => n),
        `PREMISE: ${inherited} was not detected as a reader at all, so "it is not exempted" is ` +
          "true of a file the census never saw",
      ).toEqual([inherited]);
      expect(
        carriers.map(([n]) => n),
        `${inherited} was exempted from the one-authority census by its NAME. No line of ` +
          "NOT_A_SECOND_AUTHORITY says so and NOT_A_SECOND_AUTHORITY_COUNT did not move",
      ).toEqual([inherited]);
    }

    // THE CONVERSE: a genuinely recorded exemption still exempts.
    const recorded = Object.keys(NOT_A_SECOND_AUTHORITY)[0] as string;
    expect(
      censusOver([{ name: recorded, text: carrier }]).carriers,
      "a file named in NOT_A_SECOND_AUTHORITY is no longer exempt, so the lookup now refuses the " +
        "decisions it is supposed to honour",
    ).toEqual([]);

    // AND THE PREMISE THE UNREACHABILITY RESTS ON, asserted rather than assumed: every live name
    // carries an extension, which is what keeps it off Object.prototype.
    expect(
      LIVE_ROWS.filter((r) => !r.name.endsWith(".ts")),
      "a scanned name without a `.ts` extension can collide with an Object.prototype member, which " +
        "is the premise that made this defect unreachable",
    ).toEqual([]);
  });

  /** The live census's input: the shared program, its checker, and every tracked `scripts/` source. */
  const liveSplitCensus = (): SplitCensusInput | null => {
    const built = scriptsProgram();
    if (!built.ok) return null;
    return {
      program: built.context.program,
      checker: built.context.checker,
      files: trackedScriptSources(ROOT)
        .filter((rel) => !rel.startsWith("scripts/runnable-ref/fixtures/"))
        .map((rel) => posix(join(ROOT, rel))),
      reportRoot: `${posix(SCRIPTS_DIR)}/`,
    };
  };

  it("no scanning file reaches the key spellings through an IMPORT from another scanned file", () => {
    const census = liveSplitCensus();
    expect(
      census,
      "PREMISE: the shared program could not be built, so the join below decided nothing at all",
    ).not.toBeNull();
    if (census === null) return;
    expect(
      census.files.length,
      "PREMISE: nothing was scanned, so the refusal below refused nothing",
    ).toBeGreaterThan(100);

    const offenders = splitReaderOffenders(census);
    expect(
      offenders,
      `the ticket-reading pair is assembled ACROSS two files: ${offenders.join(" | ")}. The ` +
        "one-authority census asks its question of a single parsed file, so a reader assembled " +
        "across two files satisfies every check it makes while being a second authority on what a " +
        "ticket says. Either fold the reader back into the one authority, or record the join here " +
        "as a named decision the way NOT_A_SECOND_AUTHORITY records a file",
    ).toEqual([]);
  });

  // ── THE JOIN DISCRIMINATES, ON FOUR SHAPES AND IN BOTH DIRECTIONS (plan 32.1-04) ───────────────
  //
  // Every plant is GENERATED into a temp mirror whose key-table half is the LIVE
  // `scripts/board-model.ts` and whose converse half is the LIVE `scripts/board-corpus.ts`, read off
  // disk at test time — never an authored fixture, so a plant cannot drift away from the thing it
  // copies. The seeded lines are the mutation, in the shape
  // `scripts/context-io-writer-set.test.ts` established for its own derivation.
  //
  // Measured against the PRE-CUTOVER rule and recorded in `32.1-04-RED-baseline.txt`: the namespace
  // import, the two-hop re-export and the converse direction all walked through at exit 0, and only
  // the renamed named import — the control — was refused. All four are refused here.

  /** The compiler options a plant mirror is read under: NodeNext, so `./x.js` resolves to `x.ts`. */
  const PLANT_OPTIONS: ts.CompilerOptions = {
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    target: ts.ScriptTarget.ES2022,
    noEmit: true,
    skipLibCheck: true,
  };

  const PLANT_MIRRORS: string[] = [];
  afterAll(() => {
    for (const dir of PLANT_MIRRORS) rmSync(dir, { recursive: true, force: true });
  });

  /**
   * Write a plant mirror and build a census input over exactly its files.
   *
   * The program is built HERE rather than through `createScriptsProgram` because that function is
   * pinned, by design, to this repository's own tracked `scripts/` set — and a plant is by
   * construction not tracked. What is NOT rebuilt here is the RESOLUTION: `splitReaderOffenders`
   * asks `declarationOf` either way, so the one authority over "which declaration is this name"
   * still answers for the plants.
   */
  const plantCensus = (files: Readonly<Record<string, string>>): SplitCensusInput => {
    const dir = mkdtempSync(join(tmpdir(), "split-reader-plant-"));
    PLANT_MIRRORS.push(dir);
    writeFileSync(join(dir, "package.json"), '{"type":"module"}\n');
    const abs: string[] = [];
    for (const [name, text] of Object.entries(files)) {
      writeFileSync(join(dir, name), text);
      abs.push(posix(join(dir, name)));
    }
    const host = ts.createCompilerHost(PLANT_OPTIONS, true);
    const program = ts.createProgram({ rootNames: abs, options: PLANT_OPTIONS, host });
    return {
      program: program as unknown as TsProgram,
      checker: program.getTypeChecker() as unknown as TsTypeChecker,
      files: abs,
      reportRoot: `${posix(dir)}/`,
    };
  };

  /** A reader that scans ticket text with whatever key table the expression names. */
  const scanningReader = (keyExpression: string): string =>
    "export function readTicket(text: string): Record<string, string> {\n" +
    "  const out: Record<string, string> = {};\n" +
    '  for (const line of text.split("\\n")) {\n' +
    `    for (const f of ${keyExpression}) {\n` +
    "      if (line.startsWith(`${f}:`)) out[f] = line.slice(f.length + 1).trim();\n" +
    "    }\n" +
    "  }\n" +
    "  return out;\n" +
    "}\n";

  const liveBoardModel = (): string => readFileSync(join(SCRIPTS_DIR, "board-model.ts"), "utf8");

  it("PLANT 1 — a NAMESPACE import of the live key table is refused, and NAMES the offender (F-15)", () => {
    // F-15's first reproduction. The old join collected NamedImports only, so `import * as model`
    // carried no binding names at all and this working reader was invisible — measured at exit 0.
    const census = plantCensus({
      "board-model.ts": liveBoardModel(),
      "plant-namespace-reader.ts":
        'import * as model from "./board-model.js";\n' + scanningReader("model.TICKET_KEYS"),
    });
    expect(
      splitReaderOffenders(census),
      "a namespace-imported key table walked through the join, so the shape enumeration is still " +
        "there under a new name",
    ).toEqual([
      "plant-namespace-reader.ts SCANS text and takes the KEY half from board-model.ts as " +
        "`TICKET_KEYS`",
    ]);
  });

  it("PLANT 2 — a TWO-HOP re-export of the live key table is refused, and NAMES the offender (F-15)", () => {
    // F-15's second reproduction. The old join asked whether the IMMEDIATE module declared a key
    // table; a barrel declares nothing, so the pair reassembled one hop away — measured at exit 0.
    // `followAlias` walks the whole chain, so the offender is named against the ORIGINAL declaration.
    const census = plantCensus({
      "board-model.ts": liveBoardModel(),
      "plant-barrel.ts": 'export { TICKET_KEYS } from "./board-model.js";\n',
      "plant-reexport-reader.ts":
        'import { TICKET_KEYS } from "./plant-barrel.js";\n' + scanningReader("TICKET_KEYS"),
    });
    expect(
      splitReaderOffenders(census),
      "a key table re-exported through a barrel walked through the join, so the alias chain is not " +
        "being followed to the declaration",
    ).toEqual([
      "plant-reexport-reader.ts SCANS text and takes the KEY half from board-model.ts as " +
        "`TICKET_KEYS`",
    ]);
  });

  it("PLANT 3 — the RENAMED named import stays refused: the control keeps redding", () => {
    // THE CONTROL. This is the one shape the pre-cutover rule caught (measured at exit 1), and it
    // must keep redding — a cutover that closes three shapes and drops the fourth has moved the
    // blind spot rather than closed it.
    const census = plantCensus({
      "board-model.ts": liveBoardModel(),
      "plant-renamed-reader.ts":
        'import { TICKET_KEYS as K } from "./board-model.js";\n' + scanningReader("K"),
    });
    expect(
      splitReaderOffenders(census),
      "the renamed named import — the one shape the OLD rule caught — is no longer refused",
    ).toEqual([
      "plant-renamed-reader.ts SCANS text and takes the KEY half from board-model.ts as " +
        "`TICKET_KEYS`",
    ]);
  });

  it("PLANT 4 — the CONVERSE direction is refused, and the message states which way the import runs (WR-04)", () => {
    // WR-04's working two-file plant, seeded onto the live `board-corpus.ts` — which already names
    // both key spellings and does not scan, so the seed adds only the import and the call. The old
    // guard clause `if (!h.scans || h.namesBothKeys) continue;` skipped exactly this file, which is
    // why its banner could claim the direction was impossible. Measured at exit 0 before the cutover.
    const census = plantCensus({
      "plant-scanner.ts":
        "export const valuesFor = (t: string, keys: readonly string[]): Record<string, string> =>\n" +
        "  Object.fromEntries(\n" +
        '    t.split("\\n").flatMap((l) => {\n' +
        '      const [k, v] = l.split(":");\n' +
        "      return k !== undefined && keys.includes(k) ? [[k, (v ?? \"\").trim()]] : [];\n" +
        "    }),\n" +
        "  );\n",
      "board-corpus.ts":
        readFileSync(join(SCRIPTS_DIR, "board-corpus.ts"), "utf8") +
        '\nimport { valuesFor } from "./plant-scanner.js";\n' +
        "export const seededReadTicket = (t: string): Record<string, string> =>\n" +
        '  valuesFor(t, ["column", "status"]);\n',
    });
    expect(
      splitReaderOffenders(census),
      "the converse assembly — the key spellings stay put and the SCANNING half arrives through " +
        "the import — walked through the join, so only one direction is being asked",
    ).toEqual([
      "board-corpus.ts NAMES both key spellings and takes the SCANNING half from plant-scanner.ts " +
        "as `valuesFor`",
    ]);
  });

  it("the legitimate shape is NOT refused: importing a non-key binding from the one authority", () => {
    // THE CONVERSE OF THE RULE, and the reason the BINDING is the subject rather than the module:
    // importing the one grammar's own functions is the CORRECT shape — `validate-agent-factory.ts`
    // deleted its private parser to do exactly that — and redding it would invert this census.
    //
    // The importer SCANS (`t.trim()`) and names no key, so it is squarely inside direction one's
    // subject: the only thing keeping it out of the offender list is that `parseTicketDocument` is
    // not a key-table DECLARATION. A rule that asked about the module instead would red here.
    const census = plantCensus({
      "board-model.ts": liveBoardModel(),
      "plant-user.ts":
        'import { parseTicketDocument } from "./board-model.js";\n' +
        "export const use = (t: string): unknown => parseTicketDocument(t.trim());\n",
    });
    expect(
      splitReaderOffenders(census),
      "importing a NON-key binding from the module that declares the one key table was refused. " +
        "That inverts the rule: using the one authority is the shape this census wants",
    ).toEqual([]);
  });


  /**
   * THE VERDICT, AS A FUNCTION OF THE COUNT — so that ZERO is a NAMED failure rather than a number
   * that happens to trip an equality.
   *
   * A census whose subject vanished reports zero, and zero satisfies every "at most one" reading of
   * "exactly one authority". Writing the verdict down on both sides of one is what makes the claim
   * a two-sided measurement: zero means the authority is GONE (a deletion, a rename, or a scan that
   * stopped finding anything), one is the live tree, and two or more is a second authority.
   */
  type CarrierVerdict = "vanished-authority" | "exactly-one-authority" | "second-authority";
  const carrierVerdict = (n: number): CarrierVerdict =>
    n === 0
      ? "vanished-authority"
      : n === TICKET_FRONTMATTER_READER_COUNT
        ? "exactly-one-authority"
        : "second-authority";

  it("the scan is non-vacuous: the glob found files, and every tracked scripts/*.ts is among them", () => {
    // BOUNDARY 1 — the FILE SET. A census over an empty glob reports one-of-nothing as success, so
    // the denominator is asserted BEFORE the count of one is claimed — and against an independently
    // derived set (git's index) rather than against itself.
    //
    // THE VACUITY FLOOR, per side and by name. An EMPTY denominator and a SILENTLY SHORT one are
    // two different facts, and this floor catches only the first: it refuses when either derived
    // side is empty and says WHICH, instead of comparing two empty arrays and passing. The second
    // fact is caught below by comparing the two derivations in BOTH directions — a short git side
    // leaves walked entries git never named, a short walked side leaves tracked entries the walk
    // never opened — and the element count on each side is read from the derived array itself,
    // before the comparison loops run, never from a counter inside the loop that consumes it.
    const walkedCount = SCANNED.length;
    const trackedCount = TRACKED.length;
    console.log(
      `ticket-frontmatter census: scanned ${walkedCount} .ts file(s) under scripts/; git tracks ${trackedCount}`,
    );
    expect(
      walkedCount,
      "REFUSED: the WALKED side is empty — the glob found no TypeScript at all under scripts/, " +
        "so the census would be vacuous",
    ).toBeGreaterThan(0);
    expect(
      trackedCount,
      "REFUSED: the TRACKED side is empty — git reported no tracked scripts/*.ts, so the floor " +
        "is vacuous",
    ).toBeGreaterThan(0);
    const unscanned = TRACKED.filter((t) => !SCANNED.includes(t));
    expect(unscanned, "a tracked TypeScript file the census never opened").toEqual([]);
    const unnamed = SCANNED.filter((s) => !TRACKED.includes(s));
    expect(
      unnamed,
      "a .ts the walk opened that git never named — either a scratch file sits under scripts/, " +
        "or the git side came back SHORT and the floor above could not see it",
    ).toEqual([]);
  });

  it("the walked side and the git side agree on every NESTED entry — the 26-file class, both sides counted", () => {
    // The Windows shape of the census defect, isolated: a nested entry is the only kind whose
    // spelling carries a separator at all. Both sides are filtered by the SAME predicate — "contains
    // the git separator" — so a walked side spelled with the host's other separator has ZERO members
    // here while the git side has all of them, and the two counts are printed beside each other.
    const nestedTracked = TRACKED.filter((t) => t.includes("/"));
    const nestedScanned = SCANNED.filter((s) => s.includes("/"));
    expect(
      nestedTracked.length,
      "PREMISE: git tracks no nested .ts under scripts/, so this case would compare nothing",
    ).toBeGreaterThan(0);
    expect(
      nestedScanned,
      `nested walked ${nestedScanned.length} vs nested tracked ${nestedTracked.length}: the walked ` +
        "side renders a subdirectory entry in a spelling git never uses",
    ).toEqual(nestedTracked);
  });

  it("a nested entry the host joins with a BACKSLASH renders in git's spelling — the mutation case", () => {
    // On this POSIX host `join` already spells `/`, so neither case above can tell the normalizer
    // from a function that does nothing. The other platform's separator is handed in explicitly,
    // over the exact shape `readdirSync` + `path.win32.join` produce; deleting the normalization
    // from `scannedName` reds THIS case, on this host.
    const scriptsDir = win32.join("C:\\repo", "scripts");
    const oneDeep = win32.join(scriptsDir, "e2e", "uat-live.test.ts");
    expect(scannedName(oneDeep, scriptsDir, win32.sep)).toBe("e2e/uat-live.test.ts");
    const twoDeep = win32.join(scriptsDir, "runnable-ref", "fixtures", "sample.uat.spec.ts");
    expect(scannedName(twoDeep, scriptsDir, win32.sep)).toBe("runnable-ref/fixtures/sample.uat.spec.ts");
    // A top-level entry has no separator to rewrite; the name passes through untouched.
    expect(scannedName(win32.join(scriptsDir, "validate.test.ts"), scriptsDir, win32.sep)).toBe(
      "validate.test.ts",
    );
    // The live set is built under the HOST separator (no third argument): on this host that is the
    // identity for a `/`-joined name, and it must equal the git spelling of the same entry.
    expect(scannedName(join(SCRIPTS_DIR, "e2e", "uat-live.test.ts"), SCRIPTS_DIR)).toBe(
      "e2e/uat-live.test.ts",
    );
  });

  it("TICKET_FRONTMATTER_READER_COUNT is 1, and the carrier is scripts/board-model.ts", () => {
    const report = CARRIERS.map(
      ([name, f]) => `scripts/${name}: ${f.map((x) => `${x.kind} line ${x.line} — ${x.detail}`).join("; ")}`,
    ).join("\n");
    expect(
      CARRIERS.length,
      "a ticket's `column:` and `status:` are read by ONE authority. A second carrier means the " +
        "validator and the board projector can report different columns for the same ticket — the " +
        "drift DASH-01 exists to close, and the exact defect CR-06 found surviving plan 32-08.\n" +
        `Carriers found:\n${report}`,
    ).toBe(TICKET_FRONTMATTER_READER_COUNT);
    // The same number, read through the verdict — so the live tree is judged by the instrument the
    // boundary rows below are judged by, rather than by an equality standing on its own.
    expect(
      carrierVerdict(CARRIERS.length),
      `the live tree's verdict is not "exactly one authority":\n${report}`,
    ).toBe("exactly-one-authority");
    // The right NUMBER in the wrong FILE is still wrong: the one reader must be the grammar.
    expect(
      CARRIERS.map(([name]) => name),
      `the single carrier must be board-model.ts, and it is:\n${report}`,
    ).toEqual(["board-model.ts"]);
  });

  // ── THE EXEMPTIONS ARE DECISIONS, AND EACH ONE MUST STILL BE DOING SOMETHING ────────────────────

  it("every named exemption is actually detected by the widened derivation", () => {
    // An exemption for a file the derivation no longer names is an exemption silently doing
    // nothing — and it would sit there as a permanent hole, ready to cover a reader that appears
    // in that file later. Either the file stopped naming the keys or the derivation narrowed;
    // either way the entry below is describing something that is not there.
    const detectedNames = DETECTED.map(([name]) => name);
    for (const [name, reason] of Object.entries(NOT_A_SECOND_AUTHORITY)) {
      expect(
        detectedNames,
        `the exemption for "${name}" matches nothing the census names. It is a standing hole with ` +
          `no live reason: ${reason}`,
      ).toContain(name);
      expect(reason.length, `${name}'s exemption gives no reason`).toBeGreaterThan(40);
    }
  });

  // TWO CASES, NEVER ONE (plan 32.1-04, D-04). The MEMBERS and the CARDINALITY are separate
  // questions asked separately, in the shape `scripts/context-io-writer-set.test.ts` established
  // for its own derivation: one case can fail while the other passes, and which one failed says
  // which mistake was made. A single case doing both reports "not equal" for two different defects.

  it("the exemption set has exactly the DERIVED members: everything the census names but the one authority", () => {
    // THE SET IS DERIVED, NOT TYPED. `DETECTED` is what the census names on this tree; exactly one
    // of those is the authority, and every other one is an exemption somebody decided. Asserting
    // the registry equal to that difference pins BOTH directions at once: an entry describing a
    // file the census no longer names, and a file the census names with no entry, are each a
    // failure of this equality rather than something a reader has to notice.
    const derived = DETECTED.map(([name]) => name)
      .filter((name) => name !== "board-model.ts")
      .sort();
    expect(
      derived.length,
      "PREMISE: the census named nothing besides the one authority, so the equality below would " +
        "hold against an EMPTY derivation and say nothing about the registry",
    ).toBeGreaterThan(0);
    expect(
      Object.keys(NOT_A_SECOND_AUTHORITY).sort(),
      "the exemption registry and the census's own derivation have drifted apart. An entry the " +
        "derivation does not name is a standing hole with no live subject; a file the derivation " +
        "names with no entry is a carrier that walked through. Re-measure, then either delete the " +
        "entry with a note saying what retired it or write the new entry's reason out",
    ).toEqual(derived);
  });

  it("ROW 194 — the gate module names ONE key spelling, and putting the other back makes it a carrier again", () => {
    // WHAT THIS PINS, AND WHY IT IS NOT A RESTATEMENT OF THE DELETION NOTE. The entry for this
    // PRODUCTION module was deleted because one word in one operator message was reworded. Prose
    // saying so can rot; this case re-measures it. It also watches the retirement REFUSE something:
    // put the word back and the module is a carrier again, which is what makes the deletion a
    // measurement rather than an assertion nobody has seen fail.
    const MODULE = "check-diff-disposition.ts";
    const live = readFileSync(join(SCRIPTS_DIR, MODULE), "utf8");

    expect(
      DETECTED.map(([name]) => name),
      `${MODULE} is named by the census again. Its exemption was DELETED on the measurement that ` +
        "it supplies only one key spelling, so a second spelling arriving in this production " +
        "module now needs a decision — either reword it out again, or record a new entry with its " +
        "reason (ledger row 194)",
    ).not.toContain(MODULE);
    expect(
      Object.hasOwn(NOT_A_SECOND_AUTHORITY, MODULE),
      `PREMISE: ${MODULE} is exempt again, so the silence above is a registry lookup rather than ` +
        "the literal's doing and this case measures nothing",
    ).toBe(false);

    // The module still supplies ONE spelling — the git subcommand argument in the working-tree
    // dirty check — and still scans text. It is the EVERY-key conjunction that fails, not the
    // primitive half, and that is the whole mechanism row 194 closes by.
    const halves = readerHalves(parse(MODULE, live));
    expect(
      halves.scans,
      `PREMISE: ${MODULE} no longer reaches a text primitive at all, so the conjunction fails for ` +
        "a reason that has nothing to do with the reword and this case has stopped measuring it",
    ).toBe(true);
    expect(
      halves.namesBothKeys,
      `${MODULE} names BOTH key spellings again — the conjunction is back`,
    ).toBe(false);

    // THE PLANT, generated from the LIVE module by putting the reworded word back — never an
    // authored fixture, so it cannot drift away from the file it copies.
    // The backticks are ESCAPED in the module's source — the sentence lives inside a template
    // literal — so the search text carries them escaped too. A search that dropped the escapes
    // would match nothing and the PREMISE below is what says so out loud.
    const planted = live.replace(
      "\\`safety_surface\\` field before moving",
      "\\`safety_surface\\` column before moving",
    );
    expect(
      planted,
      "PREMISE: the reworded sentence was not found in the live module, so the plant below planted " +
        "nothing and its silence would mean nothing",
    ).not.toBe(live);

    const replanted = censusOver([{ name: MODULE, text: planted }]);
    expect(
      replanted.detected.map(([name]) => name),
      "putting the reworded spelling back did NOT make the census name the module, so the " +
        "retirement of its exemption rests on something other than that literal",
    ).toEqual([MODULE]);
    expect(
      replanted.carriers.map(([name]) => name),
      "the module is named by the census and still not a carrier, which would mean an exemption " +
        "for it survived the deletion somewhere",
    ).toEqual([MODULE]);
  });

  it("the exemption set has exactly the pinned number of members", () => {
    expect(
      Object.keys(NOT_A_SECOND_AUTHORITY).length,
      "a further exemption is a DECISION: it asserts that a file naming both ticket keys beside a " +
        "text scan is not a second authority on what a ticket says. That judgment belongs beside " +
        "the others with its reason written out, not in a bumped constant. And this number is a " +
        "DECISION in the same sense: it moves when the DERIVED set above moves and a human has " +
        "written down why, never on its own to make a red case green",
    ).toBe(NOT_A_SECOND_AUTHORITY_COUNT);
  });

  // ── THE PRIMITIVE HALF IS A COMPLEMENT, AND ITS REFUSALS ARE DECISIONS TOO ─────────────────────

  it("the derived text-member set is non-vacuous and admits every spelling this repo records", () => {
    // A complement derived from an EMPTY set would refuse everything and the pair would never fire,
    // which is the vacuity shape this repository has recorded six instances of. The floor is
    // asserted before anything is claimed about what the complement admits.
    expect(
      TEXT_CAPABLE_MEMBERS.size,
      "String.prototype and RegExp.prototype between them define dozens of members; a set this " +
        "small means the derivation is reading something other than the language",
    ).toBeGreaterThan(40);
    // The RECORD and the DECIDER cannot disagree: every spelling the table writes down must be one
    // the complement admits. If a later author narrows the complement, this is what reds.
    for (const p of TEXT_SCAN_PRIMITIVES) {
      if (p.kind === "member") {
        expect(
          looksLikeTextScan(p.name),
          `\`${p.spelling}\` is in TEXT_SCAN_PRIMITIVES as a spelling this repository uses, and the ` +
            "complement refuses it — the record and the decider have drifted apart",
        ).toBe(true);
      } else {
        expect(
          CONSTRUCTOR_PRIMITIVES.includes(p.name),
          `\`${p.spelling}\` is recorded as a constructor primitive and the constructor arm does ` +
            "not carry it",
        ).toBe(true);
      }
    }
    // And the spellings round 3 measured walking through the ENUMERATION are admitted by the
    // complement without anybody having added them: that is what "refused complement" buys.
    for (const m of ["matchAll", "replace", "replaceAll", "search", "test", "startsWith", "slice"]) {
      expect(
        looksLikeTextScan(m),
        `\`.${m}\` is an ordinary way to scan text and the complement refuses it`,
      ).toBe(true);
    }
  });

  it("every refused member carries a reason, and the refusal set equals its pinned count", () => {
    for (const [name, reason] of Object.entries(NOT_A_TEXT_PRIMITIVE)) {
      expect(
        TEXT_CAPABLE_MEMBERS.has(name),
        `\`${name}\` is refused as a text primitive but neither prototype defines it — the ` +
          "refusal is describing something that is not there",
      ).toBe(true);
      expect(reason.length, `${name}'s refusal gives no reason`).toBeGreaterThan(40);
      expect(looksLikeTextScan(name), `${name} is refused and admitted at once`).toBe(false);
    }
    expect(
      Object.keys(NOT_A_TEXT_PRIMITIVE).length,
      "an exemption added to silence a red is a number somebody has to look at. A fourth refusal " +
        "asserts that a string method is not evidence of scanning text, which is the narrowing " +
        "that produced this finding twice",
    ).toBe(NOT_A_TEXT_PRIMITIVE_COUNT);
  });

  // ── DISCRIMINATION. BOUNDARY 2 — THE NODE KINDS, ONE ROW PER SPELLING ──────────────────────────
  //
  // Without these the two cases above could be green over a derivation that names nothing at all.
  // The first row is the reader plan 32-12 deleted from `scripts/validate-agent-factory.ts`, kept
  // verbatim; the next three are that same reader rewritten the way an ordinary author would write
  // it, taken from the round-1 review, each measured at ZERO carriers before this widening.

  /**
   * THE FOUR ORDINARY SECOND READERS ROUND 3 MEASURED, PLUS THE CONTROL — held as DATA.
   *
   * Every row is a real, semantically complete module that reads both ticket keys out of a
   * document's text. Every one of them measured at ZERO added carriers before this plan
   * (`32-36-RED-baseline.txt` § 2), and the `half` column records which side of the pair let it
   * through — which is what makes these four findings rather than four spellings of one.
   *
   * The control is the reader plan 32-12 DELETED, replanted verbatim. Without it a baseline cannot
   * tell a census that misses these four from a census that misses everything.
   */
  const SECOND_READER_PLANTS = Object.freeze([
    {
      id: "A",
      name: "plant-a-alternation-matchall.ts",
      half: "key and primitive" as const,
      source: [
        "const PAIR = /^(column|status):\\s*(.+)$/gm;",
        "export function ticketFields(text: string): Record<string, string> {",
        "  const out: Record<string, string> = {};",
        "  for (const m of text.matchAll(PAIR)) out[m[1] as string] = (m[2] as string).trim();",
        "  return out;",
        "}",
      ].join("\n"),
    },
    {
      id: "B",
      name: "plant-b-alternation-exec.ts",
      half: "key" as const,
      source: [
        "const PAIR = /^(column|status):\\s*(.+)$/gm;",
        "export function ticketFields(text: string): Record<string, string> {",
        "  const out: Record<string, string> = {};",
        "  let m: RegExpExecArray | null;",
        "  while ((m = PAIR.exec(text)) !== null) out[m[1] as string] = (m[2] as string).trim();",
        "  return out;",
        "}",
      ].join("\n"),
    },
    {
      id: "C",
      name: "plant-c-literals-replace.ts",
      half: "primitive" as const,
      source: [
        'const COLUMN_KEY = "column";',
        'const STATUS_KEY = "status";',
        "export function ticketFields(text: string): Record<string, string> {",
        "  const out: Record<string, string> = {};",
        "  text.replace(/([a-z]+):[ \\t]*(.+)/g, (_all: string, k: string, v: string) => {",
        "    if (k === COLUMN_KEY || k === STATUS_KEY) out[k] = v.trim();",
        '    return "";',
        "  });",
        "  return out;",
        "}",
      ].join("\n"),
    },
    {
      id: "D",
      name: "plant-d-joined-split.ts",
      half: "key" as const,
      source: [
        'const COLUMN_KEY = ["c", "o", "l", "u", "m", "n"].join("");',
        'const STATUS_KEY = ["s", "t", "a", "t", "u", "s"].join("");',
        "export function ticketFields(text: string): Record<string, string> {",
        "  const out: Record<string, string> = {};",
        '  for (const line of text.split("\\n")) {',
        '    const i = line.indexOf(":");',
        "    if (i < 0) continue;",
        "    const k = line.slice(0, i).trim();",
        "    if (k === COLUMN_KEY || k === STATUS_KEY) out[k] = line.slice(i + 1).trim();",
        "  }",
        "  return out;",
        "}",
      ].join("\n"),
    },
    {
      id: "CONTROL",
      name: "plant-control-deleted-reader.ts",
      half: "none — this one was always caught" as const,
      source: [
        "interface FrontMatter {",
        "  column: string | null;",
        "  status: string | null;",
        "}",
        "function frontMatter(text: string): FrontMatter {",
        "  const col = text.match(/^column:\\s*(.+)$/m);",
        "  const status = text.match(/^status:\\s*(.+)$/m);",
        "  return {",
        "    column: col ? col[1].trim() : null,",
        "    status: status ? status[1].trim() : null,",
        "  };",
        "}",
      ].join("\n"),
    },
  ] as const);

  /** Four measured rewrites plus one control — a row added here is a measurement somebody made. */
  const SECOND_READER_PLANT_COUNT = 5;

  const plantById = (id: string): (typeof SECOND_READER_PLANTS)[number] => {
    const row = SECOND_READER_PLANTS.find((p) => p.id === id);
    expect(row, `no plant row with id ${id}`).toBeDefined();
    return row as (typeof SECOND_READER_PLANTS)[number];
  };

  it("the plant table has exactly the pinned number of rows", () => {
    expect(
      SECOND_READER_PLANTS.length,
      "each row is a second reader somebody wrote and MEASURED against this census; the count is " +
        "pinned so a row cannot be dropped to make a red go away",
    ).toBe(SECOND_READER_PLANT_COUNT);
    expect(
      SECOND_READER_PLANTS.filter((p) => p.id === "CONTROL").length,
      "without the control this table cannot distinguish a blind census from a blind spot",
    ).toBe(1);
  });

  it("EVERY planted second reader raises the carrier count above one (32-36 § 2)", () => {
    // The census asked the SAME way the live tree is asked: the plant goes into the scanned set and
    // the whole census runs over it. Four of these five measured at zero added carriers before this
    // plan, with the block still asserting "exactly ONE ticket-frontmatter reader".
    for (const p of SECOND_READER_PLANTS) {
      const { carriers } = censusOver([...LIVE_ROWS, { name: p.name, text: p.source }]);
      expect(
        carriers.length,
        `plant ${p.id} (${p.name}) is a complete second reader of both ticket keys and the census ` +
          `does not see it. The half it defeats: ${p.half}. Measured at zero added carriers in ` +
          "32-36-RED-baseline.txt § 2 — if this reds again the predicate has been narrowed back",
      ).toBeGreaterThan(TICKET_FRONTMATTER_READER_COUNT);
      expect(
        carriers.map(([name]) => name),
        `plant ${p.id} must appear in the carrier list by name`,
      ).toContain(p.name);
    }
  });

  it("with NO plant, the carrier count is exactly one — the converse of the row above", () => {
    // A derivation that said yes to everything would pass all five rows above and prove nothing.
    expect(carrierVerdict(censusOver(LIVE_ROWS).carriers.length)).toBe("exactly-one-authority");
  });

  // ── THE CARRIER BOUNDARY, ONE STEP EITHER SIDE, AS CASES RATHER THAN AS ASSUMPTIONS ────────────

  /**
   * Zero, one and two carriers, each with the verdict it must produce.
   *
   * The count case above is an equality, and an equality tells you a number is wrong without
   * telling you WHICH WAY. Zero carriers is not a satisfied upper bound on "at most one authority"
   * — it is a census whose subject has vanished, and it must be as loud as a second authority.
   */
  const CARRIER_BOUNDARY_ROWS = Object.freeze([
    {
      carriers: 0,
      verdict: "vanished-authority" as const,
      why: "the one authority is GONE — deleted, renamed, or the scan stopped finding it. This is " +
        "NOT a satisfied upper bound and must never read as success",
    },
    {
      carriers: 1,
      verdict: "exactly-one-authority" as const,
      why: "the live tree: one grammar answers what a ticket says",
    },
    {
      carriers: 2,
      verdict: "second-authority" as const,
      why: "a second reader means the validator and the board projector can report different " +
        "columns for the same ticket — the drift DASH-01 exists to close",
    },
  ]);

  it("the carrier boundary is a case on BOTH sides of one, and zero REDS", () => {
    const control = plantById("CONTROL");
    const oneCarrier = LIVE_ROWS.filter((r) => r.name === "board-model.ts");
    const zeroCarriers = LIVE_ROWS.filter((r) => Object.hasOwn(NOT_A_SECOND_AUTHORITY, r.name));
    const twoCarriers = [...oneCarrier, { name: control.name, text: control.source }];
    const measured: Record<number, readonly ScannedFile[]> = {
      0: zeroCarriers,
      1: oneCarrier,
      2: twoCarriers,
    };
    for (const row of CARRIER_BOUNDARY_ROWS) {
      const input = measured[row.carriers] as readonly ScannedFile[];
      const n = censusOver(input).carriers.length;
      expect(n, `the ${row.carriers}-carrier input did not produce ${row.carriers} carriers`).toBe(
        row.carriers,
      );
      expect(carrierVerdict(n), `${row.carriers} carriers: ${row.why}`).toBe(row.verdict);
    }
    // And the live claim is the MIDDLE row, not an upper bound: both neighbours are failures.
    expect(carrierVerdict(0), "zero carriers must never read as a satisfied bound").not.toBe(
      "exactly-one-authority",
    );
    expect(carrierVerdict(2), "two carriers must never read as a satisfied bound").not.toBe(
      "exactly-one-authority",
    );
  });

  it("ADJACENCY: two readers differing only in key spelling count as TWO, not as one", () => {
    // A duplicated reader must not hide behind its sibling. The two sources below are identical
    // except that one writes `^column:` and the other `^column[:]` — two spellings `skeleton`
    // normalizes to the same text, which is exactly the pair most likely to be merged by a
    // derivation that deduplicated on content instead of on file.
    const control = plantById("CONTROL");
    const a = control.source;
    const b = a.replace("^column:", "^column[:]").replace("^status:", "^status[:]");
    expect(b, "the adjacency fixture did not actually change — the probe would be vacuous").not.toBe(a);
    const { carriers } = censusOver([
      ...LIVE_ROWS,
      { name: "adjacent-1.ts", text: a },
      { name: "adjacent-2.ts", text: b },
    ]);
    expect(
      carriers.length,
      "two near-identical readers were counted as one; a census that merges duplicates lets the " +
        "second copy of an authority ride along for free",
    ).toBe(TICKET_FRONTMATTER_READER_COUNT + 2);
    expect(carriers.map(([n]) => n)).toEqual([
      "adjacent-1.ts",
      "adjacent-2.ts",
      "board-model.ts",
    ]);
  });

  it("EMPTY INPUT: an empty scanned set reds the premise, and a one-file set is still asked", () => {
    // The census over nothing reports zero carriers, and zero is not "exactly one authority".
    expect(censusOver([]).carriers.length).toBe(0);
    expect(
      carrierVerdict(censusOver([]).carriers.length),
      "a census over an empty scanned set must red its non-vacuity premise rather than pass as " +
        "one-authority-over-nothing",
    ).toBe("vanished-authority");
    // A single-element scanned set is not a special case: the same question is asked of it.
    const one = LIVE_ROWS.filter((r) => r.name === "board-model.ts");
    expect(one.length, "board-model.ts is not in the scanned set — the probe is vacuous").toBe(1);
    expect(carrierVerdict(censusOver(one).carriers.length)).toBe("exactly-one-authority");
  });

  it("ORDERING: two runs over the same tree print the same carrier LIST, not the same set", () => {
    // Measured before the fix: the carrier list came out in the order the scanned set arrived in,
    // so a caller handing the census a differently-ordered set got a differently-ordered list of
    // the same carriers (32-36-RED-baseline.txt § 4). The sort now lives inside `censusOver`.
    const control = plantById("CONTROL");
    const planted: readonly ScannedFile[] = [
      ...LIVE_ROWS,
      { name: "order-probe-1.ts", text: control.source },
      { name: "order-probe-2.ts", text: control.source },
    ];
    const forwards = censusOver(planted).carriers.map(([n]) => n);
    const backwards = censusOver([...planted].reverse()).carriers.map(([n]) => n);
    expect(
      backwards,
      "the carrier list depends on the order the files arrived in, so two runs over one tree " +
        "report the same SET as two different LISTS and a reader comparing them compares traversal " +
        "order",
    ).toEqual(forwards);
    expect(forwards, "and the order is the sorted one").toEqual([...forwards].sort());
    expect(forwards.length, "the ordering probe must have more than one carrier to order").toBeGreaterThan(1);
    // The live scanned set is sorted too, so the two derivations agree about order.
    expect(SCANNED, "the scanned file set is not sorted").toEqual([...SCANNED].sort());
  });

  it("goes RED on the deleted reader: the exact source that was removed is still caught", () => {
    const deleted = plantById("CONTROL").source;
    const found = findTicketReaders(parse("planted-second-reader.ts", deleted));
    expect(
      found.length,
      "the widened question must be a SUPERSET of the old one: the reader the byte-for-byte arms " +
        "caught is still caught, so nothing was traded away for the three spellings below",
    ).toBeGreaterThan(0);
    expect(
      found.filter((f) => f.kind === "key").map((f) => f.detail.split(" ")[0]).sort(),
      "both key spellings must be named, not one",
    ).toEqual(["column", "status"]);
    expect(
      found.some((f) => f.kind === "primitive"),
      "the text-scanning primitive must be reached",
    ).toBe(true);
  });

  // ── THE THREE ORDINARY REWRITES (WR-01, round 1) ───────────────────────────────────────────────
  // Each is the deleted reader again, with no change in behaviour, written the way an ordinary
  // author would write it. Measured against the pre-32-21 derivation: all three reported ZERO
  // carriers while the count above still claimed one authority.
  const REWRITE_E1 = [
    'const COLUMN_RE = new RegExp("^column:\\\\s*(.+)$", "m");',
    'const STATUS_RE = new RegExp("^status:\\\\s*(.+)$", "m");',
    "export function ticketFields(text: string) {",
    "  const c = COLUMN_RE.exec(text);",
    "  const s = STATUS_RE.exec(text);",
    "  return { column: c ? c[1] : null, status: s ? s[1] : null };",
    "}",
  ].join("\n");

  const REWRITE_E2 = [
    "export function frontMatter2(text: string | undefined) {",
    "  if (text === undefined) return null;",
    "  const c = text.match(/^column[:]\\s*(.+)$/m);",
    "  const s = text.match(/^status[:]\\s*(.+)$/m);",
    "  return { column: c ? c[1] : null, status: s ? s[1] : null };",
    "}",
  ].join("\n");

  const REWRITE_E3 = [
    'const KEY_A = "col" + "umn";',
    'const KEY_B = "sta" + "tus";',
    "export function scanTicket(text) {",
    "  const out = {};",
    '  for (const line of text.split("\\n")) {',
    '    const i = line.indexOf(":");',
    "    if (i < 0) continue;",
    "    const k = line.slice(0, i);",
    "    if (k === KEY_A || k === KEY_B) out[k] = line.slice(i + 1).trim();",
    "  }",
    "  return out;",
    "}",
  ].join("\n");

  it("goes RED on a pattern built from a string (WR-01 E1)", () => {
    expect(
      findTicketReaders(parse("rewrite-e1.ts", REWRITE_E1)).length,
      "a second authority hoisted to module scope as `new RegExp(...)` is a second authority",
    ).toBeGreaterThan(0);
  });

  it("goes RED on a reader whose text parameter carries no `string` annotation (WR-01 E2)", () => {
    expect(
      findTicketReaders(parse("rewrite-e2.ts", REWRITE_E2)).length,
      "a reader typed `string | undefined` reads ticket text exactly as one typed `string` does",
    ).toBeGreaterThan(0);
  });

  it("goes RED on a hand-rolled scan with the key names concatenated (WR-01 E3)", () => {
    expect(
      findTicketReaders(parse("rewrite-e3.ts", REWRITE_E3)).length,
      "splitting on newlines and looking up a colon reads the two keys out of text just as a " +
        "pattern does; assembling the key names by concatenation changes nothing about that",
    ).toBeGreaterThan(0);
  });

  it("stays SILENT on each half of the pair alone, so the conjunction is what decides", () => {
    // The converse of the three rows above. A derivation that said yes to everything would pass
    // them all and prove nothing; these two show the pair is a conjunction rather than a formality.
    const keysOnly = [
      'export const TICKET_COLUMNS = ["column", "status"] as const;',
      "export type Key = (typeof TICKET_COLUMNS)[number];",
    ].join("\n");
    expect(
      findTicketReaders(parse("keys-only.ts", keysOnly)),
      "naming the two keys without scanning any text is a key set, not a reader",
    ).toEqual([]);
    const scanOnly = [
      "export function fields(text: string) {",
      '  return text.split("\\n").map((l) => l.indexOf(":"));',
      "}",
    ].join("\n");
    expect(
      findTicketReaders(parse("scan-only.ts", scanOnly)),
      "scanning text without naming either key is half the repository, not a reader",
    ).toEqual([]);
  });

  // ── BOUNDARY 3 — THE UNRESOLVABLE KEY SPELLING, MEASURED RATHER THAN CLAIMED ABSENT ────────────

  it("does NOT see a reader whose key spellings are assembled at RUNTIME — the stated blind spot", () => {
    // This is a real hole and it is written down rather than discovered. A key spelling that only
    // exists once the program runs cannot be resolved by a static pass, and the honest thing for a
    // census to do about a boundary it cannot cross is to STATE it and pin it, so that a later
    // reader arguing "the census would have caught it" is arguing against a measurement.
    //
    // It is not a live bypass: nothing in `scripts/` builds a ticket key this way, and the count of
    // one above is derived over the live tree. It is the next thing to close if this census is ever
    // asked to carry more weight than it does today.
    const runtimeAssembled = [
      "const parts = [[99, 111, 108, 117, 109, 110], [115, 116, 97, 116, 117, 115]];",
      "const KEYS = parts.map((p) => String.fromCharCode(...p));",
      "export function fields(text) {",
      "  const out = {};",
      '  for (const line of text.split("\\n")) {',
      '    const i = line.indexOf(":");',
      "    if (i >= 0 && KEYS.includes(line.slice(0, i))) out[line.slice(0, i)] = line.slice(i + 1);",
      "  }",
      "  return out;",
      "}",
    ].join("\n");
    expect(
      findTicketReaders(parse("runtime-assembled.ts", runtimeAssembled)),
      "STATED BOUNDARY: a key spelling that does not exist until the program runs is outside a " +
        "static pass. If this ever becomes a live shape in scripts/, the census needs a different " +
        "instrument — not one more condition",
    ).toEqual([]);
  });

  // ── BOUNDARY 4 — THE PAIR IS FILE-SCOPED, AND THAT IS A CHOICE ─────────────────────────────────

  it("names a file whose key spellings and text scan never meet — over-detection, by choice", () => {
    // The imprecision, pinned in the direction it runs. Narrowing the pair to "the same function"
    // would let a reader split across two functions — a `KEYS` constant here, a scan there — walk
    // straight through, which is one refactor away from the shape WR-01 measured. The cost is paid
    // by the three named exemptions above, not by a narrower question.
    const split = [
      'export const KEYS = ["column", "status"] as const;',
      "export function unrelated(csv: string): string[] {",
      '  return csv.split(",");',
      "}",
    ].join("\n");
    expect(
      findTicketReaders(parse("split-across-file.ts", split)).length,
      "STATED BOUNDARY: the pair is file-scoped. A carrier here may be a false positive, and the " +
        "answer to a false positive is a named exemption with a reason",
    ).toBeGreaterThan(0);
  });

  // ── THE SHARED INSTRUMENT, PROVEN ON ITS FIRST CONSUMER (Phase 32.1, plan 32.1-01) ─────────────
  //
  // Three cases, in the order a reader has to believe them: the FILE SET the instrument is built
  // over, the instrument's own PREMISE, and one end-to-end resolution. Every later plan in this
  // phase cuts an enumeration-shaped rule over to `declarationOf`, and none of those cutovers means
  // anything if the program was built over a sixth of its subject or if the checker resolved
  // nothing. So the floors are asserted here, once, at the instrument rather than at each consumer.

  /**
   * ONE program for the whole block. Building it is the expensive part (a full `ts.Program` over
   * every tracked `scripts/*.ts`), and three cases asking three different questions of ONE program
   * is also the only way case 2's PREMISE floor governs case 3's resolution rather than a second,
   * separately-built program that might differ.
   */
  let sharedProgram: ReturnType<typeof createScriptsProgram> | null = null;
  const scriptsProgram = (): ReturnType<typeof createScriptsProgram> => {
    sharedProgram ??= createScriptsProgram(ROOT, ts as unknown as TsProgramApi);
    return sharedProgram;
  };

  const VALIDATE_TEST_ABS = join(ROOT, "scripts", "validate.test.ts");

  /** Every identifier node in a parsed file, in source order — the reference sites a checker is asked about. */
  const identifiersIn = (sf: ts.SourceFile): ts.Identifier[] => {
    const found: ts.Identifier[] = [];
    const visit = (node: ts.Node): void => {
      if (ts.isIdentifier(node)) found.push(node);
      ts.forEachChild(node, visit);
    };
    visit(sf);
    return found;
  };

  it("CASE 1 — the tracked file set is FLOORED, and a `.ts` the walk finds untracked is NAMED", () => {
    // THE PATHSPEC IS THE HIGHEST-RISK LINE IN THIS PHASE, AND THIS IS WHAT MAKES IT VISIBLE.
    // `git ls-files 'scripts/**/*.ts'` — the spelling an author reaches for first — returns 26 of
    // the 151 files on this tree, because git's default pathspec matching has no `WM_PATHNAME` and
    // a bare `*` crosses `/`, so `**/` demands an extra directory level. A program built over those
    // 26 makes every census in plans 04..09 pass while covering a sixth of its subject, and nothing
    // else on this tree would say so. The floor does not merely make the correct spelling correct:
    // it makes the WRONG spelling fail, at 26, by name.
    const tracked = trackedScriptSources(ROOT);
    expect(
      tracked.length,
      "PREMISE: the tracked set under scripts/ is SHORT. Its own shortness is what it would hide — " +
        "a census over a sixth of the sources passes exactly like a census over all of them, and " +
        "the usual cause is the `scripts/**/*.ts` pathspec, which returns 26 of 151 here",
    ).toBeGreaterThan(100);

    // THE CONVERSE, over the same walk `SCANNED` above uses: a file ON DISK that git does not track
    // is neither scanned by a git-derived census nor reported by it. Silence about it is the failure
    // mode, so it is named rather than skipped.
    const walked = walkedScriptSources(ROOT);
    const untracked = walked.filter((rel) => !tracked.includes(rel));
    expect(
      untracked,
      `${untracked.join(", ")} — a .ts file is on disk under scripts/ and is NOT tracked. A ` +
        "git-derived census neither scans it nor reports it, so this suite says nothing at all " +
        "about it. Track it, or delete it if it is a scratch file — do not narrow the question",
    ).toEqual([]);
    expect(
      tracked.filter((rel) => !walked.includes(rel)),
      "a TRACKED .ts under scripts/ is absent from the disk walk. The two derivations disagree, " +
        "so one of them is measuring something other than 'the scripts sources'",
    ).toEqual([]);
  });

  it("CASE 2 — the instrument's own PREMISE: the program builds and the checker resolves something", () => {
    const built = scriptsProgram();
    expect(
      built.ok,
      `PREMISE: the program could not be built — ${built.ok ? "" : built.cause}. A could-not-run ` +
        "is a NAMED cause here rather than an empty result, because an empty result is exactly " +
        "what every census below would read as 'nothing to refuse'",
    ).toBe(true);
    if (!built.ok) return;

    const sf = built.context.program.getSourceFile(VALIDATE_TEST_ABS) as ts.SourceFile | undefined;
    expect(
      sf,
      `PREMISE: ${VALIDATE_TEST_ABS} is not in the program. tsconfig.json EXCLUDES **/*.test.ts, so ` +
        "a program built from the config's file list alone carries ZERO of the 73 test files this " +
        "phase's censuses are about — the root names must be a UNION, never an intersection",
    ).toBeDefined();
    if (sf === undefined) return;

    const resolved = identifiersIn(sf).filter(
      (node) => declarationOf(ts as unknown as TsProgramApi, built.context.checker, node) !== null,
    );
    expect(
      resolved.length,
      "PREMISE: the checker resolved ZERO of this file's identifiers to a declaration. A checker " +
        "that resolves nothing makes every census built on it true over nothing — which is the " +
        "vacuity this instrument was introduced to remove, arriving by a different door",
    ).toBeGreaterThan(0);
  });

  it("CASE 3 — one real key-table reference resolves, through the checker, to its DECLARATION", () => {
    // THE END-TO-END PROOF, and the reason this task is a tracer rather than a foundation. One
    // reference, resolved the whole way: `git ls-files` -> the program build -> the type checker ->
    // a named declaration in a named file. Nothing below is stubbed and no fixture is involved; the
    // subject is this file's own source, read by the same instrument plans 04..09 will ask.
    const built = scriptsProgram();
    expect(built.ok, "PREMISE: the program could not be built, so nothing was resolved").toBe(true);
    if (!built.ok) return;
    const sf = built.context.program.getSourceFile(VALIDATE_TEST_ABS) as ts.SourceFile | undefined;
    expect(sf, "PREMISE: this file is not in the program").toBeDefined();
    if (sf === undefined) return;

    const api = ts as unknown as TsProgramApi;
    const idents = identifiersIn(sf);

    // (a) A LOCAL declaration. `KEY_SPELLINGS` is referenced several times in this block and
    //     declared exactly once, in this file. Its resolution must land on THIS file.
    const localRefs = idents.filter(
      (node) => node.text === "KEY_SPELLINGS" && !ts.isVariableDeclaration(node.parent),
    );
    expect(
      localRefs.length,
      "PREMISE: no non-declaration reference to KEY_SPELLINGS was found in this file, so the " +
        "resolution below was asked about nothing",
    ).toBeGreaterThan(0);
    const localDecl = declarationOf(api, built.context.checker, localRefs[0]!);
    expect(
      localDecl,
      "the checker could not resolve a reference to KEY_SPELLINGS, a constant declared in this very " +
        "file. The instrument is not resolving, so no census built on it decides anything",
    ).not.toBeNull();
    expect(localDecl?.name).toBe("KEY_SPELLINGS");
    expect(
      localDecl?.fileName.split("\\").join("/"),
      "KEY_SPELLINGS resolved to a declaration in some OTHER file than the one that declares it",
    ).toBe(VALIDATE_TEST_ABS.split("\\").join("/"));

    // (b) THROUGH AN IMPORT ALIAS — the half that answers F-19 / WR-04. `TICKET_KEYS` is IMPORTED
    //     here from ./board-model.js. Resolved by identifier TEXT it looks like a local; resolved
    //     by SYMBOL, after `followAlias`, it lands on the single declaration board-model.ts writes.
    //     This is the property that makes a renamed, namespace or re-exported import land on the
    //     same declaration as a directly-named one, and it is the whole reason for the instrument.
    const importRefs = idents.filter(
      (node) => node.text === "TICKET_KEYS" && !ts.isImportSpecifier(node.parent),
    );
    expect(
      importRefs.length,
      "PREMISE: no non-import reference to TICKET_KEYS was found, so the alias half was asked about " +
        "nothing",
    ).toBeGreaterThan(0);
    const aliased = declarationOf(api, built.context.checker, importRefs[0]!);
    expect(
      aliased,
      "the checker could not resolve an imported TICKET_KEYS reference to a declaration",
    ).not.toBeNull();
    expect(aliased?.name).toBe("TICKET_KEYS");
    expect(
      aliased?.fileName.split("\\").join("/"),
      "TICKET_KEYS resolved to a declaration OUTSIDE scripts/board-model.ts. Either the alias was " +
        "not followed — in which case the declaration is this file's own import specifier and every " +
        "census keyed on declarations counts the consumer as its own authority — or the module " +
        "resolution landed somewhere unexpected",
    ).toBe(join(ROOT, "scripts", "board-model.ts").split("\\").join("/"));
  });
});

// ── State budgets and the layout marker (plan 37-02, SPLIT-04, D-04, D-05, D-10, D-11, D-14) ────────
//
// Every tree below is a temp copy of the whole good fixture. Every budget number comes from BUDGETS and the
// marker from LAYOUT_MARKER_REL and LAYOUT_MARKER_CONTENT, so nothing here retypes a budget or a path.

/** A temp copy of the whole good fixture, as one tree holding both the kit and the state. */
function budgetTree(): string {
  const d = mkdtempSync(join(tmpdir(), "grugops-budget-"));
  tmpDirs.push(d);
  cpSync(join(FIX, "good"), d, { recursive: true });
  return d;
}

/** Grow the tree's board to exactly `bytes` UTF-8 bytes with one trailing line of `x`. */
function growBoardTo(dir: string, bytes: number): void {
  const p = join(dir, BOARD_REL);
  const text = readFileSync(p, "utf8");
  const pad = bytes - Buffer.byteLength(text, "utf8");
  if (pad < 2) throw new Error("PREMISE: the fixture board is already at the requested size");
  writeFileSync(p, `${text}${"x".repeat(pad - 1)}\n`);
}

function writeMarker(dir: string, content: string): void {
  writeFileSync(join(dir, LAYOUT_MARKER_REL), content);
}

/** The stderr lines that carry a given severity tag. */
function tagged(r: SpawnSyncReturns<string>, tag: "ERROR" | "WARNING" | "LAYOUT"): string[] {
  return (r.stderr ?? "").split("\n").filter((l) => l.startsWith(`  ${tag} `));
}

describe("validate-agent-factory.js — state budgets and the layout marker (plan 37-02, SPLIT-04)", () => {
  // Digits grouped by commas, as the finding prints them, without asking the host locale.
  const BOARD_FINDING = `${BOARD_REL}: ${String(BUDGETS.boardBytes + 1).replace(/(\d)(?=(\d{3})+$)/g, "$1,")} bytes`;

  it("an over-budget board with no marker: exit 0, a WARNING naming the board and BUDGETS.boardBytes, one LAYOUT line", () => {
    const d = budgetTree();
    growBoardTo(d, BUDGETS.boardBytes + 1);
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(0);
    const warns = tagged(r, "WARNING").filter((l) => l.includes("(BUDGETS.boardBytes)"));
    expect(warns, out(r)).toHaveLength(1);
    expect(warns[0]).toContain(BOARD_FINDING);
    expect(tagged(r, "ERROR"), out(r)).toEqual([]);
    const layout = tagged(r, "LAYOUT");
    expect(layout, out(r)).toHaveLength(1);
    expect(layout[0]).toContain(LAYOUT_MARKER_REL);
  });

  it("the LAYOUT line is informational: it is not counted as a warning under --strict", () => {
    const d = budgetTree();
    growBoardTo(d, BUDGETS.boardBytes + 1);
    const strict = runFixture(d, "--strict");
    // --strict counts every WARNING line and nothing else.
    expect(strict.stderr ?? "", out(strict)).toContain(`${tagged(strict, "WARNING").length} ERROR(S)`);
  });

  it.each([
    ["without a line ending", LAYOUT_MARKER_CONTENT],
    ["with one trailing newline", `${LAYOUT_MARKER_CONTENT}\n`],
  ])("the same tree with a valid marker (%s): exit 1 and an ERROR line for the same finding", (_l, content) => {
    const d = budgetTree();
    growBoardTo(d, BUDGETS.boardBytes + 1);
    writeMarker(d, content);
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(1);
    const errs = tagged(r, "ERROR").filter((l) => l.includes("(BUDGETS.boardBytes)"));
    expect(errs, out(r)).toHaveLength(1);
    expect(errs[0]).toContain(BOARD_FINDING);
    expect(tagged(r, "WARNING").filter((l) => l.includes("BUDGETS.")), out(r)).toEqual([]);
    expect(tagged(r, "LAYOUT"), out(r)).toEqual([]);
  });

  it("the same tree with an invalid marker: exit 0, a WARNING naming the marker as not recognized, the board finding a WARNING", () => {
    const d = budgetTree();
    growBoardTo(d, BUDGETS.boardBytes + 1);
    writeMarker(d, "layout: v4\n");
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(0);
    const warns = tagged(r, "WARNING");
    expect(warns.filter((l) => l.includes(LAYOUT_MARKER_REL) && l.includes("not recognized")), out(r)).toHaveLength(1);
    expect(warns.filter((l) => l.includes("(BUDGETS.boardBytes)")), out(r)).toHaveLength(1);
    expect(tagged(r, "ERROR"), out(r)).toEqual([]);
    expect(tagged(r, "LAYOUT"), out(r)).toEqual([]);
  });

  it("an invalid marker is a WARNING even when no budget is broken (D-05), so --strict fails on it", () => {
    const d = budgetTree();
    writeMarker(d, "");
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(0);
    expect(tagged(r, "WARNING").filter((l) => l.includes(LAYOUT_MARKER_REL)), out(r)).toHaveLength(1);
  });

  it("a directory at the marker path is reported by name as not recognized, never read", () => {
    const d = budgetTree();
    mkdirSync(join(d, LAYOUT_MARKER_REL));
    growBoardTo(d, BUDGETS.boardBytes + 1);
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(0);
    const warns = tagged(r, "WARNING");
    expect(warns.filter((l) => l.includes(LAYOUT_MARKER_REL) && l.includes("not a regular file")), out(r)).toHaveLength(1);
    expect(warns.filter((l) => l.includes("(BUDGETS.boardBytes)")), out(r)).toHaveLength(1);
  });

  it("CONTROL: a valid marker with no broken budget prints no budget line and no LAYOUT line", () => {
    const d = budgetTree();
    writeMarker(d, LAYOUT_MARKER_CONTENT);
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(0);
    expect(out(r)).not.toContain("BUDGETS.");
    expect(tagged(r, "ERROR"), out(r)).toEqual([]);
    expect(tagged(r, "LAYOUT"), out(r)).toEqual([]);
  });

  it("CONTROL: a board of exactly BUDGETS.boardBytes bytes is no finding", () => {
    const d = budgetTree();
    growBoardTo(d, BUDGETS.boardBytes);
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(0);
    expect(out(r)).not.toContain("BUDGETS.");
    expect(tagged(r, "LAYOUT"), out(r)).toEqual([]);
  });

  it.each([[undefined], ["--strict"]])(
    "grugops's own tree (%s): exit 0, no budget line, no marker line and no LAYOUT line",
    (flag) => {
      const args = flag ? [VALIDATOR_JS, flag] : [VALIDATOR_JS];
      const r = spawnSync("node", args, { encoding: "utf8", env: { ...process.env, VALIDATE_KIT_ROOT: ROOT } });
      expect(r.status, out(r)).toBe(0);
      expect(out(r)).not.toContain("BUDGETS.");
      expect(out(r)).not.toContain(LAYOUT_MARKER_REL);
      expect(tagged(r, "WARNING"), out(r)).toEqual([]);
      expect(tagged(r, "LAYOUT"), out(r)).toEqual([]);
    },
  );

  // FAIL mode on a REAL tree (plan 37-19, D-04, D-06, T-37-26). The fixture cases above prove the switch on
  // a planted tree; these copy grugops's own memory-bank/, whose marker D-06 placed by hand, so the claim
  // that CI runs the validator in FAIL mode on the own tree is exercised, not assumed.
  /** A temp state root holding a copy of grugops's own memory-bank/, marker included. */
  function ownStateCopy(): string {
    const d = mkdtempSync(join(tmpdir(), "grugops-own-state-"));
    tmpDirs.push(d);
    cpSync(join(ROOT, "memory-bank"), join(d, "memory-bank"), { recursive: true });
    return d;
  }

  it("PREMISE: grugops's own memory-bank/ carries a valid layout marker, so the copies below start migrated", () => {
    expect(readFileSync(join(ROOT, LAYOUT_MARKER_REL), "utf8").replace(/\n$/, "")).toBe(LAYOUT_MARKER_CONTENT);
    expect(statSync(join(ROOT, BOARD_REL)).size).toBeLessThanOrEqual(BUDGETS.boardBytes);
  });

  it("a copy of the own state with the board grown past BUDGETS.boardBytes: exit 1 and an ERROR naming BUDGETS.boardBytes", () => {
    const d = ownStateCopy();
    growBoardTo(d, BUDGETS.boardBytes + 1);
    const r = runSplit(ROOT, d);
    expect(r.status, out(r)).toBe(1);
    const errs = tagged(r, "ERROR").filter((l) => l.includes("(BUDGETS.boardBytes)"));
    expect(errs, out(r)).toHaveLength(1);
    expect(errs[0]).toContain(BOARD_FINDING);
    expect(tagged(r, "WARNING").filter((l) => l.includes("BUDGETS.")), out(r)).toEqual([]);
    expect(tagged(r, "LAYOUT"), out(r)).toEqual([]);
  });

  it("the same grown copy with the own marker removed: exit 0 and a WARNING for the same finding", () => {
    const d = ownStateCopy();
    rmSync(join(d, LAYOUT_MARKER_REL));
    growBoardTo(d, BUDGETS.boardBytes + 1);
    const r = runSplit(ROOT, d);
    expect(r.status, out(r)).toBe(0);
    const warns = tagged(r, "WARNING").filter((l) => l.includes("(BUDGETS.boardBytes)"));
    expect(warns, out(r)).toHaveLength(1);
    expect(warns[0]).toContain(BOARD_FINDING);
    expect(tagged(r, "ERROR"), out(r)).toEqual([]);
    expect(tagged(r, "LAYOUT"), out(r)).toHaveLength(1);
  });
});

// ── Every budget, with coverage that cannot shrink silently (plan 37-02 task 2, D-10, D-11) ─────────

/** Write `rel` under `dir`, creating its parent directories. */
function plant(dir: string, rel: string, text: string): void {
  const p = join(dir, rel);
  mkdirSync(join(p, ".."), { recursive: true });
  writeFileSync(p, text);
}

/** Append text to a file of the tree. */
function appendTo(dir: string, rel: string, text: string): void {
  const p = join(dir, rel);
  writeFileSync(p, `${readFileSync(p, "utf8")}${text}`);
}

/** `text` padded with one trailing line of `x` to exactly `bytes` UTF-8 bytes. */
function paddedTo(text: string, bytes: number): string {
  const pad = bytes - Buffer.byteLength(text, "utf8");
  if (pad < 2) throw new Error("PREMISE: the text is already at the requested size");
  return `${text}${"x".repeat(pad - 1)}\n`;
}

/** A ticket document the ticket grammar admits, sitting in the fixture board's Ready column. */
const READY_TICKET = "---\ncolumn: Ready\nstatus: ready\n---\n# ABC-001 budget fixture ticket\n";

/**
 * A build request the build-request grammar admits (plan 45-04, BR-07), of exactly `bytes` UTF-8 bytes: the question
 * line is padded with `q`, so only the byte budget can break. Every id, pin and sentence is invented (DEC-12,
 * ABC-014), as in scripts/build-request-fixture.test-support.ts, whose forms this text copies inline.
 */
function buildRequestOfBytes(bytes: number, id = "BR-1"): string {
  const text = (question: string): string =>
    "---\n" +
    `id: ${id}\nstatus: open\nsource: design\npin: 0123456789abcdef0123456789abcdef01234567\nraised: 2026-12-01\n` +
    "---\n" +
    `# ${id}: Which store owns the session token\n\n` +
    `## Question\n\n${question}\n\n` +
    "## Upstream IDs\n\n- DEC-12\n\n" +
    "## Options\n\n- (recommended) The server store owns it.\n- The client store owns it.\n\n" +
    "## Blocks\n\n- ABC-014\n\n" +
    "## History\n\n- 2026-12-01: open, by BA/PM\n\n" +
    "## Answer\n";
  const pad = bytes - Buffer.byteLength(text("Q"), "utf8");
  if (pad < 0) throw new Error("PREMISE: the build request is already larger than the requested size");
  const out = text(`Q${"q".repeat(pad)}`);
  expect(Buffer.byteLength(out, "utf8")).toBe(bytes);
  return out;
}

/**
 * One planter per BUDGETS key. Each breaks ONLY its own budget in a temp copy of the good fixture. Typed as a
 * Record over the BUDGETS keys, so a tenth key without a planter fails typecheck, and counted against
 * BUDGET_COUNT below, so the table cannot shrink either.
 */
const planters: Record<keyof typeof BUDGETS, (dir: string) => void> = {
  boardBytes: (d) => growBoardTo(d, BUDGETS.boardBytes + 1),
  boardRowChars: (d) => {
    const head = "- [ABC-901] ";
    appendTo(d, BOARD_REL, `\n${head}${"t".repeat(BUDGETS.boardRowChars + 1 - head.length)}\n`);
  },
  boardUpdatedLines: (d) =>
    appendTo(d, BOARD_REL, "\n_Updated: 2026-10-21 by qe\n_Updated: 2026-10-22 by qe\n"),
  indexEntryBytes: (d) => appendTo(d, TRACEABILITY_REL, `${"e".repeat(BUDGETS.indexEntryBytes + 1)}\n`),
  ticketBytes: (d) => {
    plant(d, `${TICKETS_REL}/ABC-001.md`, paddedTo(READY_TICKET, BUDGETS.ticketBytes + 1));
    appendTo(d, TRACEABILITY_REL, "| ABC-001 | t | | | | | | | | |\n");
  },
  nfrBytes: (d) => plant(d, `${NFR_DIR_REL}/NFR-001.md`, paddedTo("# NFR-001\n", BUDGETS.nfrBytes + 1)),
  traceBytes: (d) => plant(d, `${TRACE_DIR_REL}/ABC-083.md`, paddedTo("# ABC-083\n", BUDGETS.traceBytes + 1)),
  // Plan 45-04 (2026-11-26, BR-07): one admitted build request one byte over its per-file budget.
  buildRequestBytes: (d) => plant(d, `${BUILD_REQUESTS_REL}/BR-1.md`, buildRequestOfBytes(BUDGETS.buildRequestBytes + 1)),
  progressBytes: (d) => plant(d, PROGRESS_REL, paddedTo("# Progress\n", BUDGETS.progressBytes + 1)),
  doneRows: (d) =>
    appendTo(
      d,
      BOARD_REL,
      `\n${Array.from({ length: BUDGETS.doneRows + 1 }, (_v, i) => `- [ABC-${700 + i}] done row`).join("\n")}\n`,
    ),
};

/** The stderr lines that name any budget constant. */
function budgetLines(r: SpawnSyncReturns<string>): string[] {
  return (r.stderr ?? "").split("\n").filter((l) => l.includes("(BUDGETS."));
}

describe("validate-agent-factory.js — every BUDGETS key is checked (plan 37-02, D-10, D-11)", () => {
  it("the planter table covers every BUDGETS key: its size equals BUDGET_COUNT", () => {
    expect(Object.keys(planters).length).toBe(BUDGET_COUNT);
    expect(Object.keys(planters).sort()).toEqual(Object.keys(BUDGETS).sort());
  });

  it.each(Object.keys(BUDGETS) as (keyof typeof BUDGETS)[])(
    "a tree with only BUDGETS.%s broken reports a finding naming it, and nothing else",
    (key) => {
      const d = budgetTree();
      planters[key](d);
      const r = runFixture(d);
      expect(r.status, out(r)).toBe(0);
      const lines = budgetLines(r);
      expect(lines.length, out(r)).toBeGreaterThan(0);
      for (const l of lines) {
        expect(l, out(r)).toContain(`(BUDGETS.${key})`);
        expect(l.startsWith("  WARNING "), out(r)).toBe(true);
      }
      expect(tagged(r, "ERROR"), out(r)).toEqual([]);
      expect(tagged(r, "LAYOUT"), out(r)).toHaveLength(1);
    },
  );

  it.each(Object.keys(BUDGETS) as (keyof typeof BUDGETS)[])(
    "with a valid marker, the broken BUDGETS.%s is an ERROR and the run exits 1",
    (key) => {
      const d = budgetTree();
      planters[key](d);
      writeMarker(d, LAYOUT_MARKER_CONTENT);
      const r = runFixture(d);
      expect(r.status, out(r)).toBe(1);
      const lines = budgetLines(r);
      expect(lines.length, out(r)).toBeGreaterThan(0);
      for (const l of lines) expect(l.startsWith("  ERROR "), out(r)).toBe(true);
    },
  );

  it("a trace-file finding names the ticket and says to split its work, not to edit the generated file", () => {
    const d = budgetTree();
    planters.traceBytes(d);
    const lines = budgetLines(runFixture(d));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(`${TRACE_DIR_REL}/ABC-083.md`);
    expect(lines[0]).toMatch(/ABC-083.*split/);
  });

  it("an index line over budget is reported for the NFR catalog as well as the trace index", () => {
    const d = budgetTree();
    appendTo(d, NFR_CATALOG_REL, `${"e".repeat(BUDGETS.indexEntryBytes + 1)}\n`);
    const lines = budgetLines(runFixture(d));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(`${NFR_CATALOG_REL}:`);
    expect(lines[0]).toContain("(BUDGETS.indexEntryBytes)");
  });

  it("a .gitkeep in each of the ticket, NFR and trace directories of a clean fixture is no finding", () => {
    const d = budgetTree();
    for (const dir of [TICKETS_REL, NFR_DIR_REL, TRACE_DIR_REL]) plant(d, `${dir}/.gitkeep`, "");
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(0);
    expect(budgetLines(r), out(r)).toEqual([]);
    expect(tagged(r, "LAYOUT"), out(r)).toEqual([]);
  });

  it("an over-budget dot-prefixed .md file is not a record, so it is never measured (the record rule, not an exemption)", () => {
    const d = budgetTree();
    plant(d, `${NFR_DIR_REL}/.hidden.md`, paddedTo("# hidden\n", BUDGETS.nfrBytes + 100));
    plant(d, `${TRACE_DIR_REL}/.hidden.md`, paddedTo("# hidden\n", BUDGETS.traceBytes + 100));
    plant(d, `${TICKETS_REL}/.hidden.md`, paddedTo(READY_TICKET, BUDGETS.ticketBytes + 100));
    const r = runFixture(d);
    expect(budgetLines(r), out(r)).toEqual([]);
  });

  it("CONTROL: the same file under a record name IS measured, whatever its name (D-11)", () => {
    const d = budgetTree();
    plant(d, `${NFR_DIR_REL}/notes.md`, paddedTo("# notes\n", BUDGETS.nfrBytes + 100));
    const lines = budgetLines(runFixture(d));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(`${NFR_DIR_REL}/notes.md`);
  });

  it("a directory ending .md in the ticket or trace directory is reported by name, never opened", () => {
    const d = budgetTree();
    mkdirSync(join(d, TICKETS_REL, "ABC-002.md"));
    mkdirSync(join(d, TRACE_DIR_REL, "ABC-002.md"), { recursive: true });
    const lines = budgetLines(runFixture(d));
    expect(lines.filter((l) => l.includes(`${TICKETS_REL}/ABC-002.md`) && l.includes("not a regular file"))).toHaveLength(1);
    expect(lines.filter((l) => l.includes(`${TRACE_DIR_REL}/ABC-002.md`) && l.includes("not a regular file"))).toHaveLength(1);
  });

  it("a FIFO ending .md in the NFR directory is reported by name in bounded time, never opened", (ctx) => {
    const d = budgetTree();
    mkdirSync(join(d, NFR_DIR_REL), { recursive: true });
    const fifo = join(d, NFR_DIR_REL, "NFR-009.md");
    const skipped = stageShapeOrSkip("FIFO", fifo, "scripts/validate.test.ts: a FIFO in the NFR directory (plan 37-02)");
    if (skipped !== null) {
      ctx.skip(`W50-T195: ${skipLine(skipped, "the directory-ending-.md case beside this one (the same lstat rule)")}`);
    }
    const r = spawnSync("node", [VALIDATOR_JS], {
      encoding: "utf8",
      timeout: 20_000,
      env: { ...process.env, VALIDATE_KIT_ROOT: d, VALIDATE_ROOT: d },
    });
    expect(r.error, "the validator did not answer in bounded time: it opened the FIFO").toBeUndefined();
    const lines = budgetLines(r);
    expect(lines.filter((l) => l.includes(`${NFR_DIR_REL}/NFR-009.md`) && l.includes("not a regular file")), out(r)).toHaveLength(1);
  });

  it("two runs over one unchanged tree print byte-identical stderr, budget findings sorted by path, key and line", () => {
    const d = budgetTree();
    for (const key of Object.keys(planters) as (keyof typeof BUDGETS)[]) planters[key](d);
    const first = runFixture(d);
    const second = runFixture(d);
    expect(second.stderr).toBe(first.stderr);
    const lines = budgetLines(first);
    expect(lines.length, out(first)).toBeGreaterThanOrEqual(BUDGET_COUNT);
    const keyed = lines.map((l) => {
      const m = /^ {2}WARNING {2}(.+?)(?::(\d+))?: .*\(BUDGETS\.(\w+)\)/.exec(l);
      if (m === null) throw new Error(`unparsed budget line: ${l}`);
      return { rel: m[1] as string, line: Number(m[2] ?? 0), key: m[3] as string };
    });
    const sorted = [...keyed].sort((a, b) =>
      a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : a.key < b.key ? -1 : a.key > b.key ? 1 : a.line - b.line,
    );
    expect(keyed).toEqual(sorted);
    expect(new Set(keyed.map((k) => k.key)).size, "every key appears").toBe(BUDGET_COUNT);
  });
});

// ── The build-request folder's per-file byte budget (plan 45-04, BR-07, T-45-11, T-45-12) ─────────────────────────
//
// Each `.md` record in memory-bank/plans/build-requests/ is measured against BUDGETS.buildRequestBytes from its lstat
// size, never opened for the measure. A keeper is not a record; a folder that is absent holds nothing to measure; a
// folder that is not a directory, and a record that is not a regular file, are findings by name.

describe("validate-agent-factory.js — the build-request byte budget (plan 45-04, BR-07)", () => {
  const BR_1 = `${BUILD_REQUESTS_REL}/BR-1.md`;
  const grouped = (n: number): string => String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1,");

  it("a build request of exactly BUDGETS.buildRequestBytes bytes is no budget finding", () => {
    const d = budgetTree();
    plant(d, BR_1, buildRequestOfBytes(BUDGETS.buildRequestBytes));
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(0);
    expect(budgetLines(r), out(r)).toEqual([]);
  });

  it("one byte over is one budget finding naming the file, the measure and the budget", () => {
    const d = budgetTree();
    plant(d, BR_1, buildRequestOfBytes(BUDGETS.buildRequestBytes + 1));
    const lines = budgetLines(runFixture(d));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(
      `${BR_1}: ${grouped(BUDGETS.buildRequestBytes + 1)} bytes, budget ${grouped(BUDGETS.buildRequestBytes)} bytes (BUDGETS.buildRequestBytes)`,
    );
  });

  it("a .gitkeep and an over-budget dot-named file in the folder are never measured", () => {
    const d = budgetTree();
    plant(d, `${BUILD_REQUESTS_REL}/.gitkeep`, "");
    plant(d, `${BUILD_REQUESTS_REL}/.draft.md`, paddedTo("# draft\n", BUDGETS.buildRequestBytes + 100));
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(0);
    expect(budgetLines(r), out(r)).toEqual([]);
    expect(tagged(r, "LAYOUT"), out(r)).toEqual([]);
  });

  it("a file where the folder should be is an unmeasured finding naming the folder", () => {
    const d = budgetTree();
    plant(d, BUILD_REQUESTS_REL, "not a folder\n");
    const lines = budgetLines(runFixture(d));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(`${BUILD_REQUESTS_REL}: not measured`);
    expect(lines[0]).toContain("(BUDGETS.buildRequestBytes)");
  });

  it("a FIFO named BR-2.md in the folder is reported as not a regular file in bounded time, never opened", (ctx) => {
    const d = budgetTree();
    mkdirSync(join(d, BUILD_REQUESTS_REL), { recursive: true });
    const fifo = join(d, BUILD_REQUESTS_REL, "BR-2.md");
    const skipped = stageShapeOrSkip("FIFO", fifo, "scripts/validate.test.ts: a FIFO in the build-request folder (plan 45-04)");
    if (skipped !== null) {
      ctx.skip(`W50-T195: ${skipLine(skipped, "the NFR FIFO case of plan 37-02 (the same lstat rule)")}`);
    }
    const r = spawnSync("node", [VALIDATOR_JS], {
      encoding: "utf8",
      timeout: 20_000,
      env: { ...process.env, VALIDATE_KIT_ROOT: d, VALIDATE_ROOT: d },
    });
    expect(r.error, "the validator did not answer in bounded time: it opened the FIFO").toBeUndefined();
    const lines = budgetLines(r);
    expect(lines.filter((l) => l.includes(`${BUILD_REQUESTS_REL}/BR-2.md`) && l.includes("not a regular file")), out(r)).toHaveLength(1);
  });
});

// ── Every build-request file passes through the one grammar (plan 45-04, D-05, T-45-12, T-45-13) ─────────────────
//
// The validator asks scripts/build-request-model.ts, the one authority, and never re-reads a build request itself. A
// refusal is an ERROR whatever the layout marker says, like the ticket grammar's, and it names the file and the code;
// the grammar's reasons quote no file text. A record that is not a regular file is the budget pass's finding by name
// and is never opened; a name that is not `BR-<n>.md` is refused by its name without being opened.

/**
 * The text of one build-request file (plan 45-04, D-05), invented throughout (DEC-12, ABC-014, `human:jane.example`),
 * in the forms of scripts/build-request-fixture.test-support.ts. Each option plants one defect; none gives an
 * admitted `open` request.
 */
type BuildRequestTextOptions = {
  readonly id?: string;
  readonly status?: string;
  readonly extraFrontmatter?: string;
  readonly question?: string;
  readonly withoutOptions?: boolean;
  readonly history?: string;
  readonly answer?: string;
};
function buildRequestDoc(o: BuildRequestTextOptions = {}): string {
  const id = o.id ?? "BR-1";
  return (
    "---\n" +
    `id: ${id}\nstatus: ${o.status ?? "open"}\nsource: design\npin: 0123456789abcdef0123456789abcdef01234567\nraised: 2026-12-01\n` +
    (o.extraFrontmatter ?? "") +
    "---\n" +
    `# ${id}: Which store owns the session token\n\n` +
    `## Question\n\n${o.question ?? "Which store owns the session token after sign-out?"}\n\n` +
    "## Upstream IDs\n\n- DEC-12\n\n" +
    (o.withoutOptions === true ? "" : "## Options\n\n- (recommended) The server store owns it.\n- The client store owns it.\n\n") +
    "## Blocks\n\n- ABC-014\n\n" +
    `## History\n\n${o.history ?? "- 2026-12-01: open, by BA/PM"}\n\n` +
    `## Answer\n${o.answer ?? ""}`
  );
}

/** The marker a refused file carries; no output of either program may quote it (T-45-13). */
const PLANTED_MARKER = "PLANTED-INJECTION-MARKER-45-04";

/** One refused build-request file per planned defect: its file name, its text and the code the one grammar gives. */
const REFUSED_BUILD_REQUESTS: readonly { readonly what: string; readonly name: string; readonly text: string; readonly code: string }[] = [
  { what: "an unknown frontmatter key", name: "BR-1.md", text: buildRequestDoc({ extraFrontmatter: `${PLANTED_MARKER}: x\n` }), code: "unknown-key" },
  { what: "a missing section", name: "BR-1.md", text: buildRequestDoc({ withoutOptions: true }), code: "bad-section" },
  {
    what: "a History line outside the closed forms",
    name: "BR-1.md",
    text: buildRequestDoc({ history: `- 2026-12-01: opened by BA/PM ${PLANTED_MARKER}` }),
    code: "bad-history-line",
  },
  {
    what: "an `answered` entry by BA/PM",
    name: "BR-1.md",
    text: buildRequestDoc({
      status: "answered",
      history:
        "- 2026-12-01: open, by BA/PM\n- 2026-12-03: carried, by human:jane.example\n" +
        "- 2026-12-09: answered, by BA/PM, pin 89abcdef0123456789abcdef0123456789abcdef",
      answer: "\nDEC-12 at the new pin says the server store owns it.\n",
    }),
    code: "bad-transition",
  },
  { what: "a file named notes.md", name: "notes.md", text: buildRequestDoc(), code: "bad-file-name" },
  { what: "a file named BR-01.md", name: "BR-01.md", text: buildRequestDoc(), code: "bad-file-name" },
  { what: "a frontmatter id that differs from the file name", name: "BR-1.md", text: buildRequestDoc({ id: "BR-2" }), code: "id-mismatch" },
];

describe("validate-agent-factory.js — every build-request file passes through the one grammar (plan 45-04, D-05)", () => {
  it("an admitted build request gives no finding", () => {
    const d = budgetTree();
    plant(d, `${BUILD_REQUESTS_REL}/BR-1.md`, buildRequestDoc());
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(0);
    expect(r.stdout, out(r)).toBe("ALL CHECKS PASSED\n");
    expect(out(r)).not.toContain(BUILD_REQUESTS_REL);
  });

  it.each(REFUSED_BUILD_REQUESTS)("$what is one build-request grammar ERROR ($code) naming the file, with no marker", ({ name, text, code }) => {
    const d = budgetTree();
    const rel = `${BUILD_REQUESTS_REL}/${name}`;
    plant(d, rel, text);
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(1);
    const errs = tagged(r, "ERROR").filter((l) => l.includes(BUILD_REQUESTS_REL));
    expect(errs, out(r)).toHaveLength(1);
    expect(untagged(errs[0] as string).startsWith(`${rel}: refused by the build-request grammar (${code}): `), out(r)).toBe(true);
    expect(out(r)).not.toContain(PLANTED_MARKER);
  });

  it(`the refusal quotes no file text: a refused build-request file whose line is ${PLANTED_MARKER} never shows it`, () => {
    const d = budgetTree();
    plant(d, `${BUILD_REQUESTS_REL}/BR-1.md`, buildRequestDoc({ extraFrontmatter: `${PLANTED_MARKER}\n` }));
    const r = runFixture(d);
    expect(r.status, out(r)).toBe(1);
    expect(tagged(r, "ERROR").filter((l) => l.includes(`${BUILD_REQUESTS_REL}/BR-1.md: refused by the build-request grammar (`)), out(r)).toHaveLength(1);
    expect(out(r)).not.toContain(PLANTED_MARKER);
  });

  it("a FIFO named `pipe` in the build-request folder is refused by its name in bounded time, never opened", (ctx) => {
    const d = budgetTree();
    mkdirSync(join(d, BUILD_REQUESTS_REL), { recursive: true });
    const skipped = stageShapeOrSkip("FIFO", join(d, BUILD_REQUESTS_REL, "pipe"), "scripts/validate.test.ts: a FIFO in the build-request folder (plan 45-04)");
    if (skipped !== null) {
      ctx.skip(`W50-T195: ${skipLine(skipped, "the build-request FIFO case of the byte budget (the same lstat rule)")}`);
    }
    const r = spawnSync("node", [VALIDATOR_JS], {
      encoding: "utf8",
      timeout: 20_000,
      env: { ...process.env, VALIDATE_KIT_ROOT: d, VALIDATE_ROOT: d },
    });
    expect(r.error, "the validator did not answer in bounded time: it opened the FIFO").toBeUndefined();
    const errs = tagged(r, "ERROR").filter((l) => l.includes(BUILD_REQUESTS_REL));
    expect(errs, out(r)).toHaveLength(1);
    expect(untagged(errs[0] as string).startsWith(`${BUILD_REQUESTS_REL}/pipe: refused by the build-request grammar (bad-file-name): `)).toBe(true);
  });

  it("a symbolic link named BR-3.md is the budget pass's not-a-regular-file finding and is never parsed", (ctx) => {
    const d = budgetTree();
    plant(d, `${STATE_ROOT_REL}/elsewhere/BR-3.md`, buildRequestDoc({ id: "BR-3" }));
    mkdirSync(join(d, BUILD_REQUESTS_REL), { recursive: true });
    const skipped = stageSymlinkOrSkip(
      join(d, STATE_ROOT_REL, "elsewhere", "BR-3.md"),
      join(d, BUILD_REQUESTS_REL, "BR-3.md"),
      "symlink to a regular file",
      "scripts/validate.test.ts: a link in the build-request folder (plan 45-04)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T195: ${skipLine(skipped, "the FIFO case beside this one (the same lstat rule)")}`);
    }
    const r = runFixture(d);
    expect(tagged(r, "ERROR"), out(r)).toEqual([]);
    const lines = budgetLines(r);
    expect(lines.filter((l) => l.includes(`${BUILD_REQUESTS_REL}/BR-3.md`) && l.includes("not a regular file")), out(r)).toHaveLength(1);
    expect(out(r)).not.toContain("build-request grammar");
  });
});

// ── IN-03: an unreachable state directory or layout marker is named, never read as absent (plan 37-26, D-17) ──
//
// The validator answered "does it exist" with existsSync, which is false for EACCES on a parent component as well as
// for ENOENT. So a budget directory behind a mode-000 directory was read as absent and got no finding at all, and a
// layout marker behind one read as absent, which turns a migrated tree's budget errors into warnings. Only ENOENT is
// absence now, as state-check's `locate` decides; every other failure is a finding by name (37-GAP-PLANNING-BRIEF.md
// READ-1). Each case puts the path behind a symbolic link into a mode-000 directory, so the link itself is reachable
// and only the target is not.

/**
 * Why a mode-000 directory denies nothing here, or null when the cases can run. W50-T173 (Phase 50, D-05): measured once
 * by the platform-shape corpus's "chmod 000 enforcement" probe, which finds a mode-0 file still read and a mode-0
 * directory still listed as root, and on Windows, which maps chmod onto a read-only attribute. Each case that asks is
 * then a real skip with this reason, never a pass.
 */
let mode000Measured: string | null | undefined;
function mode000SkipReason(): string | null {
  if (mode000Measured === undefined) {
    const s = hostCapabilityOrSkip("chmod 000 enforcement", "scripts/validate.test.ts: a path behind a mode-000 directory (plan 37-26)");
    mode000Measured = s === null ? null : formatSkipEntry(s);
  }
  return mode000Measured;
}

/** Run `body` with `dir` at mode 000. The mode is given back in a `finally`, so a failed case leaves a removable tree. */
function withMode000<T>(dir: string, body: () => T): T {
  chmodSync(dir, 0o000);
  try {
    return body();
  } finally {
    chmodSync(dir, 0o755);
  }
}

/**
 * Replace `rel` in the tree `d` with a symbolic link to the same name inside `memory-bank/plans/locked`, after
 * `makeTarget` has created the target. Returns the locked directory, which the case puts at mode 000.
 */
function linkIntoLocked(d: string, rel: string, makeTarget: (abs: string) => void): string {
  const locked = join(d, STATE_ROOT_REL, "locked");
  mkdirSync(locked, { recursive: true });
  const target = join(locked, rel.split("/").pop() as string);
  makeTarget(target);
  rmSync(join(d, rel), { recursive: true, force: true });
  symlinkSync(target, join(d, rel));
  return locked;
}

/** A budget tree whose NFR directory, holding one NFR file, sits behind a link into the locked directory. */
function nfrBehindLock(withMarker: boolean): { d: string; locked: string } {
  const d = budgetTree();
  if (withMarker) writeMarker(d, LAYOUT_MARKER_CONTENT);
  const locked = linkIntoLocked(d, NFR_DIR_REL, (t) => {
    mkdirSync(t);
    writeFileSync(join(t, "NFR-001.md"), "# NFR-001\n");
  });
  return { d, locked };
}

/** The text of a tagged stderr line after its tag. */
function untagged(line: string): string {
  return line.replace(/^ {2}(ERROR|WARNING|LAYOUT) +/, "");
}

describe("IN-03: an unreachable state directory or layout marker is a named finding, never absent (plan 37-26, D-17)", () => {
  it("with the D-14 marker, an NFR directory behind a mode-000 directory: exit 1, an ERROR naming it and EACCES", (ctx) => {
    const skip = mode000SkipReason();
    if (skip !== null) ctx.skip(`W50-T173: plan 37-26 IN-03: ${skip}`);
    const { d, locked } = nfrBehindLock(true);
    const r = withMode000(locked, () => {
      expect(existsSync(join(d, NFR_DIR_REL)), "PREMISE: an existence test reads the unreachable directory as absent").toBe(false);
      return runFixture(d);
    });
    expect(r.status, out(r)).toBe(1);
    const errs = tagged(r, "ERROR").filter((l) => l.includes(`${NFR_DIR_REL}:`) && l.includes("EACCES"));
    expect(errs, out(r)).toHaveLength(1);
    expect(errs[0], out(r)).toContain("(BUDGETS.nfrBytes)");
    expect(r.stdout ?? "", out(r)).not.toContain("ALL CHECKS PASSED");
  });

  it("without the marker, the same finding is a WARNING with the same text, and the run exits 0 bare (D-04, D-05)", (ctx) => {
    const skip = mode000SkipReason();
    if (skip !== null) ctx.skip(`W50-T173: plan 37-26 IN-03: ${skip}`);
    const marked = nfrBehindLock(true);
    const bare = nfrBehindLock(false);
    const withMarker = withMode000(marked.locked, () => runFixture(marked.d));
    const r = withMode000(bare.locked, () => runFixture(bare.d));
    expect(r.status, out(r)).toBe(0);
    const warns = tagged(r, "WARNING").filter((l) => l.includes(`${NFR_DIR_REL}:`) && l.includes("EACCES"));
    expect(warns, out(r)).toHaveLength(1);
    expect(tagged(r, "ERROR"), out(r)).toEqual([]);
    const errs = tagged(withMarker, "ERROR").filter((l) => l.includes(`${NFR_DIR_REL}:`));
    expect(errs, out(withMarker)).toHaveLength(1);
    expect(untagged(warns[0] as string)).toBe(untagged(errs[0] as string));
  });

  it("a layout marker behind a mode-000 directory: exit 1, an ERROR naming the marker, so a broken budget is never passed as a warning", (ctx) => {
    const skip = mode000SkipReason();
    if (skip !== null) ctx.skip(`W50-T173: plan 37-26 IN-03: ${skip}`);
    const d = budgetTree();
    const locked = linkIntoLocked(d, LAYOUT_MARKER_REL, (t) => writeFileSync(t, LAYOUT_MARKER_CONTENT));
    growBoardTo(d, BUDGETS.boardBytes + 1);
    const r = withMode000(locked, () => runFixture(d));
    expect(r.status, out(r)).toBe(1);
    const errs = tagged(r, "ERROR").filter((l) => l.includes(`${LAYOUT_MARKER_REL}:`) && l.includes("EACCES"));
    expect(errs, out(r)).toHaveLength(1);
    expect(errs[0], out(r)).toContain("the layout could not be decided");
    expect(tagged(r, "LAYOUT"), "an unreadable marker is not reported as an absent one").toEqual([]);
    expect(r.stdout ?? "", out(r)).not.toContain("ALL CHECKS PASSED");
  });

  it("CONTROLS: an absent NFR directory and an absent marker keep today's output, with and without the marker", () => {
    const bare = budgetTree();
    expect(existsSync(join(bare, NFR_DIR_REL)), "PREMISE: the good fixture has no NFR directory").toBe(false);
    expect(existsSync(join(bare, LAYOUT_MARKER_REL)), "PREMISE: the good fixture has no marker").toBe(false);
    const marked = budgetTree();
    writeMarker(marked, LAYOUT_MARKER_CONTENT);
    // The good fixture's whole output before plan 37-26, measured with the validator at e6a0f780: the scope line and
    // the fixture's one dispatch-table warning. Absence must not move a byte of it.
    const TODAY_STDERR =
      "  SCOPE    governance configurations examined: agent-factory/config/factory.config.json\n" +
      "  WARNING  agent-factory/packaging/adapters.md: carries no per-host dispatch table (no table row whose first " +
      "cell is a bold host name), so no host row could be checked against the host registry\n";
    for (const d of [bare, marked]) {
      const r = runFixture(d);
      expect(r.status, out(r)).toBe(0);
      expect(r.stdout, out(r)).toBe("ALL CHECKS PASSED\n");
      expect(r.stderr, out(r)).toBe(TODAY_STDERR);
    }
  });
});

// ── READ-1 outside the budget pass: a read the checks could not make is an ERROR by path (plan 37-26, D-17) ──
//
// Before plan 37-26 the helpers caught every read error to an empty list or null: an unlistable tickets directory was
// zero tickets (checkTickets passed vacuously, D-43), and an unreadable role file was skipped by its section check.
// These are not budget facts, so they are ERRORS whatever the layout marker says; the trees below carry no marker.

describe("READ-1: an unlistable tickets directory and an unreadable role file are ERRORS by path, never skipped (plan 37-26, D-17)", () => {
  it("a tickets directory at mode 000: exit 1, an ERROR saying the directory could not be listed (EACCES)", (ctx) => {
    const skip = mode000SkipReason();
    if (skip !== null) ctx.skip(`W50-T173: plan 37-26 READ-1: ${skip}`);
    const d = budgetTree();
    writeFileSync(join(d, TICKETS_REL, "ABC-001.md"), READY_TICKET);
    const r = withMode000(join(d, TICKETS_REL), () => runFixture(d));
    expect(r.status, out(r)).toBe(1);
    const errs = tagged(r, "ERROR").filter((l) => untagged(l) === `${TICKETS_REL}: the directory could not be listed (EACCES)`);
    expect(errs, out(r)).toHaveLength(1);
    expect(r.stdout ?? "", out(r)).not.toContain("ALL CHECKS PASSED");
  });

  it("a role file at mode 000 in a scratch kit: exit 1, an ERROR saying it exists but could not be read (EACCES)", (ctx) => {
    const skip = mode000SkipReason();
    if (skip !== null) ctx.skip(`W50-T173: plan 37-26 READ-1: ${skip}`);
    const kit = copyGoodKit(true);
    const rel = "agent-factory/roles/qe-e2e.md";
    expect(existsSync(join(kit, rel)), "PREMISE: the good kit carries the role file").toBe(true);
    const r = withMode000(join(kit, rel), () => runSplit(kit, kit));
    expect(r.status, out(r)).toBe(1);
    const errs = tagged(r, "ERROR").filter((l) => untagged(l) === `${rel}: exists but could not be read (EACCES)`);
    expect(errs, out(r)).toHaveLength(1);
    expect(r.stdout ?? "", out(r)).not.toContain("ALL CHECKS PASSED");
  });
});

// ── IN-03 (plan 40-15): fixture role headers type no section count ───────────────────────────────
//
// Every fixture role file opens with a comment saying it carries "just enough to satisfy the
// validator's prefix-matched section checks". That comment used to type how many checks there
// were, and ROLE_SECTIONS grew past it. A typed count is the drift this repo keeps paying for, so
// the count is gone, and this case refuses one coming back: for every occurrence of the phrase,
// the word before it must not be a number (digits or a number word). The walk must check at least
// the 176 files measured when the count was removed, so an empty walk cannot pass.
describe("fixture role headers type no section count (IN-03)", () => {
  it("no word before 'prefix-matched section checks' in any fixture role file is a number", () => {
    const PHRASE = "prefix-matched section checks";
    const NUMBER_WORD =
      /^(?:\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)$/i;
    const offenders: string[] = [];
    let checked = 0;
    for (const name of fixtureEntries) {
      const rolesDir = join(FIX, name, "agent-factory", "roles");
      if (!existsSync(rolesDir)) continue;
      const files = (readdirSync(rolesDir, { recursive: true }) as string[])
        .filter((rel) => rel.endsWith(".md"))
        .sort();
      for (const rel of files) {
        const text = readFileSync(join(rolesDir, rel), "utf8");
        if (!text.includes(PHRASE)) continue;
        checked += 1;
        for (const m of text.matchAll(/(\S+)\s+prefix-matched section checks/g)) {
          if (NUMBER_WORD.test(m[1].replace(/[^\w]/g, ""))) offenders.push(`${name}/agent-factory/roles/${rel}: "${m[0]}"`);
        }
      }
    }
    expect(checked, "PREMISE: the walk reached the fixture role headers").toBeGreaterThanOrEqual(176);
    expect(offenders, offenders.join("\n")).toEqual([]);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// (Plan 44-04, UP-01) THE `upstream` DECLARATION, FORM-CHECKED THROUGH THE ONE AUTHORITY.
//
// The validator imports parseUpstreamConfig and sourcePathFindings from scripts/upstream-model.ts,
// the same module the host runnable embeds, so the cases below drive the grammar that module owns
// through the validator's exit code and output. An absent `upstream` key is the zero-config default
// and passes; a present but malformed declaration is refused and the finding names the key path.
// Every value here is synthetic: no real repository, commit or user path is named.
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** One well-formed source; each case below changes one thing. */
function upstreamSource(): Record<string, unknown> {
  return {
    id: "design",
    path: "../design-package",
    commit: "c".repeat(40),
    entry: "export/MANIFEST.md",
    entry_blob: "b".repeat(40),
    owns: { areas: ["product", "ux"], prefixes: ["DEC", "Q"] },
  };
}

/** A good kit whose in-kit config carries `upstream` set to `value`. */
function kitWithUpstream(value: unknown): string {
  return kitWithConfig((c) => {
    c.upstream = value;
  });
}

/** A good kit whose one source has `mutate` applied. */
function kitWithSource(mutate: (s: Record<string, unknown>) => void): string {
  const s = upstreamSource();
  mutate(s);
  return kitWithUpstream({ sources: [s] });
}

describe("validate-agent-factory.js — the upstream declaration (UP-01, D-01, D-02, D-19)", () => {
  it("a config with no upstream key passes (zero-config)", () => {
    const r = runFixture(kitWithConfig(() => {}));
    expect(out(r)).toContain("ALL CHECKS PASSED");
    expect(r.status).toBe(0);
  });

  it("a config with one valid upstream source passes", () => {
    const r = runFixture(kitWithUpstream({ sources: [upstreamSource()] }));
    expect(out(r)).toContain("ALL CHECKS PASSED");
    expect(r.status).toBe(0);
  });

  it("refuses upstream: null, naming upstream", () => {
    const r = runFixture(kitWithUpstream(null));
    expect(r.status).not.toBe(0);
    expect(out(r)).toMatch(/upstream must be an object/);
  });

  it("refuses an empty sources array, naming upstream.sources", () => {
    const r = runFixture(kitWithUpstream({ sources: [] }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("upstream.sources must be a non-empty array");
  });

  it("refuses an unknown source key by name and quotes the allowed set", () => {
    const r = runFixture(kitWithSource((s) => {
      s.pinned = true;
    }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("upstream.sources[0].pinned");
    // The allowed set is quoted back; compared as a set, so the case does not pin the order.
    const m = /upstream\.sources\[0\]\.pinned is not a known key; the allowed keys are: ([^\n]+)/.exec(out(r));
    expect(m, out(r)).not.toBeNull();
    expect(m![1].split(", ").sort()).toEqual(["commit", "entry", "entry_blob", "id", "owns", "path"]);
  });

  it("refuses a short commit, naming upstream.sources[0].commit", () => {
    const r = runFixture(kitWithSource((s) => {
      s.commit = "c".repeat(7);
    }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("upstream.sources[0].commit");
  });

  it("refuses an uppercase entry_blob, naming upstream.sources[0].entry_blob", () => {
    const r = runFixture(kitWithSource((s) => {
      s.entry_blob = "B".repeat(40);
    }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("upstream.sources[0].entry_blob");
  });

  it("refuses an area outside the closed vocabulary, naming the area", () => {
    const r = runFixture(kitWithSource((s) => {
      s.owns = { areas: ["marketing"], prefixes: ["DEC"] };
    }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("upstream.sources[0].owns.areas");
    expect(out(r)).toContain("marketing");
  });

  // Moved 2026-11-26 (plan 45-06, 44 D-06): phase 44 refused `escalation_days` as unknown; phase 45 reads it, so a
  // declared threshold passes and only a value outside its domain (a safe integer of at least 1) is refused.
  it("a config declaring upstream.escalation_days: 10 passes (D-06)", () => {
    const r = runFixture(kitWithUpstream({ sources: [upstreamSource()], escalation_days: 10 }));
    expect(out(r)).toContain("ALL CHECKS PASSED");
    expect(r.status).toBe(0);
  });

  it("refuses upstream.escalation_days: 0 with one ERROR naming upstream.escalation_days (D-06)", () => {
    const r = runFixture(kitWithUpstream({ sources: [upstreamSource()], escalation_days: 0 }));
    expect(r.status).not.toBe(0);
    const errors = out(r).split("\n").filter((l) => /^\s*ERROR\b/.test(l) && l.includes("upstream.escalation_days"));
    expect(errors, out(r)).toHaveLength(1);
  });

  for (const [why, path] of [
    ["an absolute path", "/abs/design"],
    ["a ~ path", "~/design"],
    ["a backslash path", "..\\design"],
    ["a path inside the repository", "sub/inside"],
    ["an ancestor of the repository", ".."],
  ] as const) {
    it(`refuses ${why} (${JSON.stringify(path)}), naming upstream.sources[0].path`, () => {
      const r = runFixture(kitWithSource((s) => {
        s.path = path;
      }));
      expect(r.status, out(r)).not.toBe(0);
      expect(out(r)).toContain("upstream.sources[0].path");
    });
  }

  it("refuses the same malformed bytes at the state base, under that label", () => {
    const { kit, state } = twoRoots();
    const s = upstreamSource();
    s.pinned = true;
    mkdirSync(join(state, ".grugops"), { recursive: true });
    writeFileSync(join(state, ".grugops", "factory.config.json"), JSON.stringify({ upstream: { sources: [s] } }));
    const r = runSplit(kit, state);
    expect(r.status).not.toBe(0);
    const lines = out(r).split("\n").filter((l) => l.includes(".grugops/factory.config.json:"));
    expect(lines.join("\n")).toContain("upstream.sources[0].pinned");
  });

  it("resolves the path against the base that holds .grugops/: a path inside the state root is refused there", () => {
    const { kit, state } = twoRoots();
    const s = upstreamSource();
    s.path = "sub/inside";
    mkdirSync(join(state, ".grugops"), { recursive: true });
    writeFileSync(join(state, ".grugops", "factory.config.json"), JSON.stringify({ upstream: { sources: [s] } }));
    const r = runSplit(kit, state);
    expect(r.status).not.toBe(0);
    const lines = out(r).split("\n").filter((l) => l.includes(".grugops/factory.config.json:"));
    expect(lines.join("\n")).toContain("upstream.sources[0].path");
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// (Plan 47-01, CON-02, CON-06, CON-07) THE `consult` DIAL, FORM-CHECKED THROUGH THE ONE AUTHORITY.
//
// The validator imports parseConsultConfig from scripts/consult-model.ts and restates no rule, so the cases below drive
// the grammar that module owns through the validator's exit code and output. An absent `consult` key is the lean
// `single` mode, on request only, and changes nothing; a present but malformed declaration is refused and the finding
// names the offending key or value.
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** A good kit whose in-kit config carries `consult` set to `value`. */
function kitWithConsult(value: unknown): string {
  return kitWithConfig((c) => {
    c.consult = value;
  });
}

/** The validator output with the temp kit root replaced, so two runs on two copies compare byte for byte. */
function outAt(kit: string, r: SpawnSyncReturns<string>): string {
  return out(r).split(kit).join("<KIT>");
}

describe("consult config arm (47-01)", () => {
  it("the shipped good-fixture config carries no consult key, so absence is the default", () => {
    const c = JSON.parse(
      readFileSync(join(FIX, "good", "agent-factory/config/factory.config.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("consult" in c).toBe(false);
  });

  it("an absent consult key gives exactly the no-consult baseline output (CON-02)", () => {
    const baseKit = kitWithConfig(() => {});
    const base = runFixture(baseKit);
    const absentKit = kitWithConfig((c) => {
      delete c.consult;
    });
    const absent = runFixture(absentKit);
    expect(absent.status).toBe(base.status);
    expect(outAt(absentKit, absent)).toBe(outAt(baseKit, base));
    expect(out(absent)).toContain("ALL CHECKS PASSED");
    expect(out(absent)).not.toMatch(/consult/);
  });

  for (const mode of ["single", "panel"] as const) {
    it(`a config declaring consult.mode: ${mode} passes (CON-06)`, () => {
      const r = runFixture(kitWithConsult({ mode }));
      expect(out(r)).toContain("ALL CHECKS PASSED");
      expect(r.status).toBe(0);
    });
  }

  it("a present consult object with no mode passes (it resolves to single)", () => {
    const r = runFixture(kitWithConsult({}));
    expect(out(r)).toContain("ALL CHECKS PASSED");
    expect(r.status).toBe(0);
  });

  it("a config declaring consult.lenses.allow and consult.lenses.pin passes (D-07)", () => {
    const r = runFixture(
      kitWithConsult({ mode: "panel", lenses: { allow: ["customer", "finance", "risk"], pin: ["customer"] } }),
    );
    expect(out(r)).toContain("ALL CHECKS PASSED");
    expect(r.status).toBe(0);
  });

  for (const [why, value] of [
    ["null", null],
    ["an array", ["panel"]],
    ["a string", "panel"],
  ] as const) {
    it(`refuses consult as ${why}, naming consult`, () => {
      const r = runFixture(kitWithConsult(value));
      expect(r.status).not.toBe(0);
      expect(out(r)).toContain("consult must be an object with the optional keys: mode, lenses");
    });
  }

  it("refuses an unknown consult key by name and quotes the allowed set", () => {
    const r = runFixture(kitWithConsult({ mode: "single", cap: 4 }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("consult.cap is not a known key; the allowed keys are: mode, lenses");
  });

  for (const [why, mode] of [
    ["an unknown mode", "council"],
    ["a non-string mode", 2],
  ] as const) {
    it(`refuses ${why}, naming consult.mode and quoting the allowed modes`, () => {
      const r = runFixture(kitWithConsult({ mode }));
      expect(r.status).not.toBe(0);
      expect(out(r)).toContain(`consult.mode ${JSON.stringify(mode)} is not a known mode`);
      expect(out(r)).toContain("the allowed modes are: single, panel");
    });
  }

  it("refuses consult.lenses that is not an object, naming consult.lenses", () => {
    const r = runFixture(kitWithConsult({ mode: "panel", lenses: ["customer"] }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("consult.lenses must be an object with the optional keys: allow, pin");
  });

  it("refuses an unknown consult.lenses key by name and quotes the allowed set", () => {
    const r = runFixture(kitWithConsult({ mode: "panel", lenses: { deny: ["risk"] } }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("consult.lenses.deny is not a known key; the allowed keys are: allow, pin");
  });

  for (const [why, allow] of [
    ["an empty array", []],
    ["a string", "customer"],
  ] as const) {
    it(`refuses consult.lenses.allow as ${why}, naming consult.lenses.allow`, () => {
      const r = runFixture(kitWithConsult({ mode: "panel", lenses: { allow } }));
      expect(r.status).not.toBe(0);
      expect(out(r)).toContain("consult.lenses.allow must be a non-empty array of fixed lens names");
    });
  }

  it("refuses consult.lenses.pin that is not an array, naming consult.lenses.pin", () => {
    const r = runFixture(kitWithConsult({ mode: "panel", lenses: { pin: "customer" } }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("consult.lenses.pin must be an array of fixed lens names");
  });

  it("refuses a non-string entry in consult.lenses.pin, naming the value", () => {
    const r = runFixture(kitWithConsult({ mode: "panel", lenses: { pin: [7] } }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("consult.lenses.pin holds 7, which is not a lens name");
  });

  for (const [field, lens] of [
    ["allow", "legal"],
    ["pin", "dynamic"],
  ] as const) {
    it(`refuses the lens ${JSON.stringify(lens)} in consult.lenses.${field} and says dynamic lenses are never configured`, () => {
      const r = runFixture(kitWithConsult({ mode: "panel", lenses: { [field]: [lens] } }));
      expect(r.status).not.toBe(0);
      expect(out(r)).toContain(`consult.lenses.${field} names the lens "${lens}", which is not a fixed lens`);
      expect(out(r)).toContain("the fixed lenses are: customer, finance, regulator, risk");
      expect(out(r)).toContain("Dynamic lenses are chosen by the routing pass, never configured");
    });
  }

  it("refuses a lens repeated in one array, naming the lens", () => {
    const r = runFixture(kitWithConsult({ mode: "panel", lenses: { allow: ["finance", "finance"] } }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain(`consult.lenses.allow names the lens "finance" more than once`);
  });

  it("refuses a pin lens that consult.lenses.allow does not allow, quoting the allow set", () => {
    const r = runFixture(kitWithConsult({ mode: "panel", lenses: { allow: ["customer"], pin: ["finance"] } }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain(
      `consult.lenses.pin names the lens "finance", which consult.lenses.allow does not allow; the allowed lenses are: customer`,
    );
  });

  it("refuses risk in consult.lenses.pin: the risk lens is never always-on (CON-07, S-08)", () => {
    const r = runFixture(kitWithConsult({ mode: "panel", lenses: { pin: ["risk"] } }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain(`consult.lenses.pin names "risk", which can never be pinned`);
    expect(out(r)).toContain("(CON-07)");
    // Plan 47-24 (GAP-47-15-R07): the line comes from install/consult-pin.ts, which the installer and the host state
    // checker print too; the validator prints it whole, after the config file's path.
    expect(out(r)).toContain(`factory.config.json: ${consultRiskPinLine()}`);
  });

  it("binds the risk lens of install/consult-pin.ts to CONSULT_RISK_LENS (plan 47-24, CON-07)", () => {
    // install/ cannot import scripts/ (D-18, D-28), so install/consult-pin.ts names the risk lens itself. This binding
    // keeps the two names one: a rename on either side fails here.
    expect(CONSULT_PIN_RISK_LENS).toBe(CONSULT_RISK_LENS);
  });

  it("refuses consult.lenses.pin longer than 3, naming the cap", () => {
    const r = runFixture(
      kitWithConsult({ mode: "panel", lenses: { pin: ["customer", "finance", "regulator", "risk"] } }),
    );
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("consult.lenses.pin names 4 lenses; it holds at most 3");
  });

  it("does not refuse a misspelled top-level consul key: the top-level key set is open", () => {
    const r = runFixture(kitWithConfig((c) => {
      c.consul = { mode: "council" };
    }));
    expect(out(r)).toContain("ALL CHECKS PASSED");
    expect(r.status).toBe(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// (Plan 47.1-01, DLV-01, 47.1 D-10, D-11, D-16) THE `delivery` SETTING, FORM-CHECKED THROUGH THE ONE AUTHORITY.
//
// The validator imports parseDeliveryConfig from install/delivery.ts and restates no rule, so the cases below drive
// that module's grammar through the validator's exit code and output, at the kit config and at the repository's own
// `.grugops/factory.config.json`. An absent `delivery` key is today's posture and changes nothing (D-11); a present but
// malformed setting is refused and the finding names the offending key or value (D-10).
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** A good kit whose in-kit config carries `delivery` set to `value`. */
function kitWithDelivery(value: unknown): string {
  return kitWithConfig((c) => {
    c.delivery = value;
  });
}

describe("delivery config arm (47.1-01)", () => {
  it("the shipped good-fixture config carries no delivery key, so absence is the default", () => {
    const c = JSON.parse(
      readFileSync(join(FIX, "good", "agent-factory/config/factory.config.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("delivery" in c).toBe(false);
  });

  it("an absent delivery key gives exactly the baseline output (D-11)", () => {
    const baseKit = kitWithConfig(() => {});
    const base = runFixture(baseKit);
    const absentKit = kitWithConfig((c) => {
      delete c.delivery;
    });
    const absent = runFixture(absentKit);
    expect(absent.status).toBe(base.status);
    expect(outAt(absentKit, absent)).toBe(outAt(baseKit, base));
    expect(out(absent)).toContain("ALL CHECKS PASSED");
    expect(out(absent)).not.toMatch(/delivery/);
  });

  it("local-main with no merger in the repository's .grugops config is refused, naming the file and the keys", () => {
    const kit = kitWithDroppedConfig(
      JSON.stringify({ mode: "lean", cadence: "kanban", delivery: { flow: "local-main" } }),
    );
    const r = runSplit(kit, kit);
    expect(r.status).not.toBe(0);
    const lines = out(r).split("\n").filter((l) => l.includes(".grugops/factory.config.json:"));
    const line = lines.find((l) => l.includes("delivery.flow"));
    expect(line, out(r)).toBeDefined();
    expect(line).toContain('delivery.flow "local-main" needs delivery.merger "agent"');
    expect(line).toContain("delivery.merger");
    expect(line).toContain('Set delivery.merger to "agent", or set delivery.flow to "pr"');
  });

  it("local-main with merger human in the kit config is refused, naming the kit config", () => {
    const r = runFixture(kitWithDelivery({ flow: "local-main", merger: "human" }));
    expect(r.status).not.toBe(0);
    const lines = out(r).split("\n").filter((l) => l.includes("agent-factory/config/factory.config.json:"));
    expect(lines.join("\n")).toContain('delivery.flow "local-main" needs delivery.merger "agent"');
  });

  it("local-main with merger agent passes, in the kit config and in the .grugops config", () => {
    const kitR = runFixture(kitWithDelivery({ flow: "local-main", merger: "agent" }));
    expect(out(kitR)).toContain("ALL CHECKS PASSED");
    expect(kitR.status).toBe(0);
    const dropped = kitWithDroppedConfig(
      JSON.stringify({ mode: "lean", cadence: "kanban", delivery: { flow: "local-main", merger: "agent" } }),
    );
    const droppedR = runSplit(dropped, dropped);
    expect(out(droppedR)).toContain("ALL CHECKS PASSED");
    expect(droppedR.status).toBe(0);
  });

  it("enterprise mode with a compliance regime and local-main with an agent merger passes: no mode limits it (D-16)", () => {
    const kit = kitWithConfig((c) => {
      c.mode = "enterprise";
      c.compliance_regime = ["SOC2", "GDPR"];
      c.delivery = { flow: "local-main", merger: "agent", review: "agent", merge_style: "squash", push_main: true, target: "main" };
    });
    const r = runFixture(kit);
    expect(out(r)).toContain("ALL CHECKS PASSED");
    expect(out(r)).not.toMatch(/delivery/);
    expect(r.status).toBe(0);
  });

  // (Plan 51-01, BRANCH-01, BRANCH-02) `delivery.model` is a checked label and `delivery.pr_base` names the branch the
  // git host protects. The first case is the one right shape of integration-branch, the second the pairing it refuses.
  it("an integration-branch setting with its protected base passes (51-01)", () => {
    const r = runFixture(
      kitWithDelivery({ model: "integration-branch", flow: "local-main", merger: "agent", target: "develop", pr_base: "main" }),
    );
    expect(out(r)).toContain("ALL CHECKS PASSED");
    expect(r.status).toBe(0);
  });

  it("integration-branch with push_main true is refused by one line naming delivery.model and delivery.push_main (51-01)", () => {
    const r = runFixture(
      kitWithDelivery({
        model: "integration-branch",
        flow: "local-main",
        merger: "agent",
        push_main: true,
        target: "develop",
        pr_base: "main",
      }),
    );
    expect(r.status).not.toBe(0);
    const lines = out(r)
      .split("\n")
      .filter((l) => l.includes("agent-factory/config/factory.config.json:") && l.includes("delivery."));
    expect(lines, out(r)).toHaveLength(1);
    expect(lines[0]).toContain("delivery.model");
    expect(lines[0]).toContain("delivery.push_main");
  });

  it.each([
    [
      "trunk with flow pr",
      { model: "trunk", flow: "pr", merger: "agent" },
      ["delivery.model", "delivery.flow"],
    ],
    [
      "pr_base equal to target in another letter case",
      { model: "integration-branch", flow: "local-main", merger: "agent", target: "main", pr_base: "Main" },
      ["delivery.pr_base", "delivery.target"],
    ],
    ["pr_base with no model", { pr_base: "main" }, ["delivery.pr_base", "delivery.model"]],
  ] as const)("refuses %s by one line naming both keys (51-01)", (_why, setting, keys) => {
    const r = runFixture(kitWithDelivery(setting));
    expect(r.status).not.toBe(0);
    const lines = out(r)
      .split("\n")
      .filter((l) => l.includes("agent-factory/config/factory.config.json:") && l.includes("delivery."));
    expect(lines, out(r)).toHaveLength(1);
    for (const key of keys) expect(lines[0]).toContain(key);
  });

  // (2026-12-28, plan 51-24) A person who picks these names hears it here, and not from git in the middle of the setup.
  it("51-IN-01: refuses a target that starts with the protected base and a slash by one line naming both keys", () => {
    const r = runFixture(
      kitWithDelivery({ model: "integration-branch", flow: "local-main", merger: "agent", target: "main/next", pr_base: "main" }),
    );
    expect(r.status, "exit code of the validator").not.toBe(0);
    const lines = out(r)
      .split("\n")
      .filter((l) => l.includes("agent-factory/config/factory.config.json:") && l.includes("delivery."));
    expect(lines, out(r)).toHaveLength(1);
    for (const text of ['delivery.pr_base "main"', 'delivery.target is "main/next"']) expect(lines[0]).toContain(text);
  });

  // (2026-12-27, plan 51-01) the quoted list grew from six keys to eight: `model` first, `pr_base` last.
  it("refuses an unknown delivery key by name and quotes the eight allowed keys", () => {
    const r = runFixture(kitWithDelivery({ flow: "pr", flow_mode: "fast" }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain(
      "delivery.flow_mode is not a known key; the allowed keys are: model, flow, merger, review, merge_style, push_main, target, pr_base",
    );
  });

  it("refuses an option-shaped target by name in the .grugops config (threat T-47.1-01)", () => {
    const kit = kitWithDroppedConfig(
      JSON.stringify({ mode: "lean", cadence: "kanban", delivery: { target: "--force" } }),
    );
    const r = runSplit(kit, kit);
    expect(r.status).not.toBe(0);
    const lines = out(r).split("\n").filter((l) => l.includes(".grugops/factory.config.json:"));
    expect(lines.join("\n")).toContain('delivery.target "--force" is not an allowed branch name: it starts with "-"');
  });

  // (Plan 47.1-05, DLV-02, 47.1 D-12, D-29) `checkpoints.open_pr` is retired into `delivery.merger`. An install seeded
  // before this phase carries `"open_pr": "block"` in `.grugops/factory.config.json`, so the refusal is driven at that
  // position. No value is mapped: `off` and `notify` are refused exactly like `block`, because no `open_pr` value ever
  // let an agent merge and reading `off` as `merger: agent` would loosen silently (threat T-47.1-13).
  it.each(["block", "off", "notify"])(
    "refuses checkpoints.open_pr %s in the .grugops config by name, once, with the fix quoted (47.1-05)",
    (value) => {
      const kit = kitWithDroppedConfig(
        JSON.stringify({ mode: "lean", cadence: "kanban", checkpoints: { open_pr: value } }),
      );
      const r = runSplit(kit, kit);
      expect(r.status).not.toBe(0);
      const lines = out(r)
        .split("\n")
        .filter((l) => l.includes(".grugops/factory.config.json:") && l.includes("open_pr"));
      expect(lines, out(r)).toHaveLength(1);
      const line = lines[0];
      expect(line).toContain("checkpoints.open_pr");
      expect(line).toContain("retired");
      expect(line).toContain("delete");
      expect(line).toContain("delivery.merger");
      expect(line).toContain('"human"');
      // the one message, never also the generic unknown-id or invalid-value finding
      expect(out(r)).not.toMatch(/unknown checkpoint id "checkpoints\.open_pr"/);
      expect(out(r)).not.toMatch(/invalid "checkpoints\.open_pr" value/);
    },
  );

  // (Plan 47.1-06, D-29) One sentence, two readers: the refusal is install/delivery.ts DELIVERY_OPEN_PR_RETIRED, the
  // same words the installer prints in its `retired-key` report (install/install.test.ts drives that side).
  it("the open_pr refusal is the shared sentence from install/delivery.ts, word for word (47.1-06)", () => {
    const kit = kitWithDroppedConfig(
      JSON.stringify({ mode: "lean", cadence: "kanban", checkpoints: { open_pr: "block" } }),
    );
    const r = runSplit(kit, kit);
    expect(r.status).not.toBe(0);
    const line = out(r)
      .split("\n")
      .find((l) => l.includes(".grugops/factory.config.json:") && l.includes("open_pr"));
    expect(line, out(r)).toBeDefined();
    expect(line).toContain(`.grugops/factory.config.json: ${DELIVERY_OPEN_PR_RETIRED}`);
  });

  it("refuses checkpoints.open_pr in the kit config too, beside a legal checkpoint id (47.1-05)", () => {
    const r = runFixture(
      kitWithConfig((c) => {
        c.checkpoints = { commit_to_branch: "block", open_pr: "off" };
      }),
    );
    expect(r.status).not.toBe(0);
    const lines = out(r).split("\n").filter((l) => l.includes("agent-factory/config/factory.config.json:"));
    expect(lines.join("\n")).toContain("checkpoints.open_pr");
    expect(lines.join("\n")).toContain("delivery.merger");
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// (Plan 47-06, HOST-03, D-22) THE `models.hosts` MAP, FORM-CHECKED THROUGH THE ONE AUTHORITY.
//
// The validator imports parseModelsHosts from scripts/host-subagents.ts and restates no rule. An absent `models.hosts`
// writes no model line off Claude Code and is never a finding; a present but malformed map is refused and the finding
// names the offending token.
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** A good kit whose in-kit config carries `models.hosts` set to `hosts`. */
function kitWithModelsHosts(hosts: unknown): string {
  return kitWithConfig((c) => {
    const models = (c.models !== null && typeof c.models === "object" ? c.models : {}) as Record<string, unknown>;
    models.hosts = hosts;
    c.models = models;
  });
}

describe("bounded_run config arm (49-01)", () => {
  // Plan 49-01 (BOUND-01, BOUND-02, D-04): ACTIVE-WHEN-PRESENT and LENIENT-WHEN-ABSENT, like the consult and delivery
  // arms. The grammar is scripts/bounded-run-model.ts boundedRunFindings, imported by the validator and embedded into
  // run-bounded.js, so these cases pin what the validator reports, not a second copy of the rule.
  it("the shipped good-fixture config carries no bounded_run key, so absence is the default", () => {
    const c = JSON.parse(
      readFileSync(join(FIX, "good", "agent-factory/config/factory.config.json"), "utf8"),
    ) as Record<string, unknown>;
    expect("bounded_run" in c).toBe(false);
  });

  it("an absent bounded_run key gives exactly the baseline output and passes", () => {
    const baseKit = kitWithConfig(() => {});
    const base = runFixture(baseKit);
    const absentKit = kitWithConfig((c) => {
      delete c.bounded_run;
    });
    const absent = runFixture(absentKit);
    expect(absent.status).toBe(base.status);
    expect(outAt(absentKit, absent)).toBe(outAt(baseKit, base));
    expect(out(absent)).toContain("ALL CHECKS PASSED");
    expect(out(absent)).not.toMatch(/bounded_run/);
  });

  it("a time default above the 3600 s ceiling is refused, naming the kit config and the key", () => {
    const r = runFixture(kitWithConfig((c) => {
      c.bounded_run = { time_default_seconds: 4000 };
    }));
    expect(r.status).not.toBe(0);
    const lines = out(r).split("\n").filter((l) => l.includes("agent-factory/config/factory.config.json:"));
    expect(lines.join("\n"), out(r)).toContain("bounded_run.time_default_seconds (4000) is above bounded_run.time_ceiling_seconds (3600)");
  });

  it("a time default above its ceiling in the repository's .grugops config is refused, naming that file", () => {
    const kit = kitWithDroppedConfig(
      JSON.stringify({ mode: "lean", cadence: "kanban", bounded_run: { time_default_seconds: 4000 } }),
    );
    const r = runSplit(kit, kit);
    expect(r.status).not.toBe(0);
    const lines = out(r).split("\n").filter((l) => l.includes(".grugops/factory.config.json:"));
    expect(lines.join("\n"), out(r)).toContain("bounded_run.time_default_seconds");
  });

  for (const [label, value, key] of [
    ["a zero ceiling", { memory_ceiling_percent: 0 }, "bounded_run.memory_ceiling_percent"],
    ["a string ceiling", { time_ceiling_seconds: "60" }, "bounded_run.time_ceiling_seconds"],
    ["a percent of 101", { memory_default_percent: 101 }, "bounded_run.memory_default_percent"],
    ["an unknown key", { time_limit: 60 }, "bounded_run.time_limit"],
  ] as const) {
    it(`${label} is refused, naming ${key}`, () => {
      const r = runFixture(kitWithConfig((c) => {
        c.bounded_run = value;
      }));
      expect(r.status).not.toBe(0);
      const lines = out(r).split("\n").filter((l) => l.includes("agent-factory/config/factory.config.json:"));
      expect(lines.join("\n"), out(r)).toContain(key);
    });
  }

  it("a time ceiling above 2147483 is refused naming the key and the maximum, and 2147483 passes (WR-08; plan 49-14)", () => {
    const over = runFixture(kitWithConfig((c) => {
      c.bounded_run = { time_ceiling_seconds: 2147484 };
    }));
    expect(over.status).not.toBe(0);
    const lines = out(over).split("\n").filter((l) => l.includes("agent-factory/config/factory.config.json:"));
    expect(lines.join("\n"), out(over)).toContain(
      "bounded_run.time_ceiling_seconds must be at most 2147483 (about 24.8 days); it is 2147484",
    );
    const at = runFixture(kitWithConfig((c) => {
      c.bounded_run = { time_ceiling_seconds: 2147483 };
    }));
    expect(out(at)).toContain("ALL CHECKS PASSED");
    expect(at.status).toBe(0);
  });

  it("a bounded_run that is not an object is refused", () => {
    const r = runFixture(kitWithConfig((c) => {
      c.bounded_run = "fast";
    }));
    expect(r.status).not.toBe(0);
    expect(out(r)).toContain("bounded_run must be an object");
  });

  it("a full good bounded_run passes, at the kit config and at the repository's .grugops config", () => {
    const good = { time_default_seconds: 300, time_ceiling_seconds: 900, memory_default_percent: 10, memory_ceiling_percent: 40 };
    const kitR = runFixture(kitWithConfig((c) => {
      c.bounded_run = good;
    }));
    expect(out(kitR)).toContain("ALL CHECKS PASSED");
    expect(kitR.status).toBe(0);
    const dropped = kitWithDroppedConfig(JSON.stringify({ mode: "lean", cadence: "kanban", bounded_run: good }));
    const droppedR = runSplit(dropped, dropped);
    expect(out(droppedR)).toContain("ALL CHECKS PASSED");
    expect(droppedR.status).toBe(0);
  });
});

describe("models.hosts arm (47-06)", () => {
  it("a config with no models.hosts names nothing about models.hosts", () => {
    const r = runFixture(kitWithConfig(() => {}));
    expect(out(r)).toContain("ALL CHECKS PASSED");
    expect(out(r)).not.toMatch(/models\.hosts/);
  });

  it("a valid map passes", () => {
    const r = runFixture(
      kitWithModelsHosts({
        codex: { opus: "provider-model@2026", haiku: "small-model" },
        opencode: { opus: "provider/model#high", sonnet: "provider/model" },
        antigravity: { opus: "pro", haiku: "flash", sonnet: "inherit" },
        copilot: {},
        pi: { sonnet: "provider/model:tag" },
      }),
    );
    expect(out(r)).toContain("ALL CHECKS PASSED");
    expect(r.status).toBe(0);
  });

  for (const [why, hosts, token] of [
    ["an unknown host gemini", { gemini: { opus: "x" } }, "models.hosts.gemini"],
    ["the claude host", { claude: { opus: "x" } }, "models.hosts.claude"],
    ["an unknown alias fable", { codex: { fable: "x" } }, "models.hosts.codex.fable"],
    ["the inherit alias", { codex: { inherit: "x" } }, "models.hosts.codex.inherit"],
    ["a value with a space", { opencode: { opus: "my model" } }, '"my model"'],
    ["an Antigravity value gemini-2.5-pro", { antigravity: { opus: "gemini-2.5-pro" } }, '"gemini-2.5-pro"'],
    ["a non-object host map", { pi: "model" }, "models.hosts.pi"],
    ["a non-object hosts value", ["codex"], "models.hosts must be an object"],
  ] as const) {
    it(`refuses ${why}, naming ${token}`, () => {
      const r = runFixture(kitWithModelsHosts(hosts));
      expect(r.status).not.toBe(0);
      const lines = out(r).split("\n").filter((l) => l.includes("factory.config.json:"));
      expect(lines.join("\n")).toContain(token);
    });
  }
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// (Plan 45-08, TRC-01, TRC-03, 45 D-01..D-04) THE `## Upstream` STATEMENT AND THE CITATION CHECK.
//
// Both checks run only when the state root's own `.grugops/factory.config.json` declares `upstream`; with no such key
// the validator reads no note and runs no git (v3.0.0 behavior). The decisions are upstreamStatementOf and
// upstreamCitationFindings in scripts/upstream-model.ts; these cases drive them through the validator's exit code and
// output. Notes are written sealed, as scripts/runnable-ref/trace-render.test.ts writes them. Every ID, ticket, path
// and commit here is invented (ABC-001, DEC-1), as in scripts/runnable-ref/upstream-fixture.test-support.ts.
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** A product repository in its own parent directory, so an upstream checkout can sit beside it at `../design`. */
function citationProduct(): { parent: string; root: string } {
  const parent = mkdtempSync(join(tmpdir(), "grugops-val-cite-"));
  tmpDirs.push(parent);
  const root = copyGoodKit(true, join(parent, "product"));
  // The fixture board has no Backlog column; a ticket there is the plan's case of open work not yet started.
  appendTo(root, BOARD_REL, "\n## Backlog (WIP unlimited)\n");
  // One dispatch row per registry host, so the good kit's one baseline WARNING (no per-host table) is gone and every
  // WARNING a case counts is its own.
  appendTo(root, "agent-factory/packaging/adapters.md", `\n${HOST_TOOLS.map((t) => `| **${t.name}** | x |`).join("\n")}\n`);
  return { parent, root };
}

/** One ticket the ticket grammar admits, with a traceability row so the trace warning stays out of the count. */
function citeTicket(root: string, id: string, column: string, body = ""): void {
  const status = column.toLowerCase().replace(/\s+/g, "-");
  plant(root, `${TICKETS_REL}/${id}.md`, `---\ncolumn: ${column}\nstatus: ${status}\n---\n# ${id} citation fixture ticket\n${body}`);
  appendTo(root, TRACEABILITY_REL, `| ${id} | t | | | | | | | | |\n`);
}

/** The text of a sealed note carrying `refs` (the trace-render.test.ts noteText form, with `supersedes` and `at`). */
function citeNoteText(name: string, refs: readonly string[], o: { supersedes?: string; at?: string } = {}): string {
  const fence =
    `id: ${name}\n` +
    "kind: artifact-ref\n" +
    "by: ba-pm\n" +
    `at: ${o.at ?? "2026-10-22T10:00:00Z"}\n` +
    "verified_by: \n" +
    "confidence: high\n" +
    "refs:\n" +
    refs.map((r) => `  - ${r}`).join("\n") +
    "\n" +
    `supersedes: ${o.supersedes ?? ""}\n`;
  const rest = "---\n\n" + "a ticket note carrying citation refs.\n";
  return "---\n" + fence + `${cio.NOTE_SEAL_KEY}: ${cio.noteSeal("---\n" + fence + rest)}\n` + rest;
}

/** Plant a sealed note under `<root>/<contextRel>/<task>/notes/<name>.md`. */
function citeNote(
  root: string,
  task: string,
  name: string,
  refs: readonly string[],
  o: { supersedes?: string; at?: string; contextRel?: string } = {},
): void {
  plant(root, `${o.contextRel ?? CONTEXT_REL}/${task}/notes/${name}.md`, citeNoteText(name, refs, o));
}

/** The state root's own config, declaring `sources` (or no `upstream` key when null). */
function declareUpstream(root: string, sources: readonly Record<string, unknown>[] | null): void {
  const config = sources === null ? { checkpoints: {} } : { upstream: { sources } };
  plant(root, ".grugops/factory.config.json", `${JSON.stringify(config, null, 2)}\n`);
}

/** A declared source whose checkout is never read in the statement cases (the commit and blob are invented). */
function inventedSource(): Record<string, unknown> {
  return {
    id: "design",
    path: "../design",
    commit: "c".repeat(40),
    entry: "export/manifest.md",
    entry_blob: "b".repeat(40),
    owns: { areas: ["product", "ux"], prefixes: ["DEC", "Q"] },
  };
}

/** Run the validator over one tree with `env` added to the environment. */
function runCitation(root: string, flag?: string, env: NodeJS.ProcessEnv = {}): SpawnSyncReturns<string> {
  const args = flag ? [VALIDATOR_JS, flag] : [VALIDATOR_JS];
  return spawnSync("node", args, {
    encoding: "utf8",
    env: { ...process.env, ...env, VALIDATE_KIT_ROOT: root, VALIDATE_ROOT: root },
  });
}

/** The output lines carrying `tag` (ERROR or WARNING), untagged. */
function citationLines(r: SpawnSyncReturns<string>, tag: "ERROR" | "WARNING"): string[] {
  return out(r)
    .split("\n")
    .filter((l) => new RegExp(`^\\s*${tag}\\s`).test(l))
    .map((l) => l.replace(new RegExp(`^\\s*${tag}\\s+`), ""));
}

const NO_ERRORS_LINE = (n: number): string => `NO ERRORS, ${n} UNKNOWN - verify: an unread source is not a pass\n`;

describe("ticket delivery section (47.1-09, DLV-09, D-14)", () => {
  // A ticket may make its own landing stricter than the project `delivery`, never looser. The four legal lines are
  // install/delivery.ts TICKET_DELIVERY_LINES; checkTickets reports every other line as an ERROR naming the ticket.
  it("ticket delivery: `merger: agent` under `## Delivery` is one ERROR naming the ticket file, the line and the heading", () => {
    const { root } = citationProduct();
    declareUpstream(root, null);
    citeTicket(root, "ABC-001", "Backlog", "\n## Delivery\nmerger: agent\n");
    const r = runCitation(root);
    const errors = citationLines(r, "ERROR");
    expect(errors, out(r)).toHaveLength(1);
    expect(errors[0]).toContain(`${TICKETS_REL}/ABC-001.md`);
    expect(errors[0]).toContain("merger: agent");
    expect(errors[0]).toContain("## Delivery");
    expect(errors[0]).toContain("flow: pr, merger: human, review: manual, push_main: false");
    expect(r.status).not.toBe(0);
  });

  it("ticket delivery: `merger: human` and `review: manual` pass with no finding", () => {
    const { root } = citationProduct();
    declareUpstream(root, null);
    citeTicket(root, "ABC-001", "Backlog", "\n## Delivery\nmerger: human\nreview: manual\n");
    const r = runCitation(root);
    expect(r.stdout, out(r)).toBe("ALL CHECKS PASSED\n");
    expect(r.status).toBe(0);
  });

  for (const line of ["flow: local-main", "push_main: true", "target: dev", "merge_style: ff"]) {
    it(`ticket delivery: \`${line}\` is one ERROR naming the ticket and the line`, () => {
      const { root } = citationProduct();
      declareUpstream(root, null);
      citeTicket(root, "ABC-001", "Backlog", `\n## Delivery\n${line}\n`);
      const r = runCitation(root);
      const errors = citationLines(r, "ERROR");
      expect(errors, out(r)).toHaveLength(1);
      expect(errors[0]).toContain("ABC-001.md");
      expect(errors[0]).toContain(line);
      expect(r.status).toBe(1);
    });
  }
});

describe("upstream statement (plan 45-08, TRC-01)", () => {
  it("no upstream key: tickets, notes and a stray entry change nothing, and no git process runs", () => {
    const { parent, root } = citationProduct();
    declareUpstream(root, null);
    citeTicket(root, "ABC-001", "Backlog");
    citeTicket(root, "ABC-002", "In Development", "\n## Upstream\nnone (build-internal)\nextra\n");
    citeNote(root, "task-a", "n1", ["ABC-001", "upstream:design:DEC-9@" + "c".repeat(40)]);
    plant(root, `${CONTEXT_REL}/stray.txt`, "not a task\n");
    const env: NodeJS.ProcessEnv = {};
    const log = join(parent, "git-calls.log");
    // W50-T201 (Phase 50, D-05): the recording git is a POSIX shell script named `git`, which Windows cannot run
    // directly (as W50-T174), so on win32 this case asserts the output only, not that no git process ran.
    if (process.platform !== "win32") env.PATH = `${recordingGitDir(log)}:${process.env.PATH ?? ""}`;
    const withNotes = runCitation(root, undefined, env);
    expect(withNotes.stdout, out(withNotes)).toBe("ALL CHECKS PASSED\n");
    expect(withNotes.status).toBe(0);
    if (process.platform !== "win32") expect(readFileSync(log, "utf8"), "git calls").toBe("");
    rmSync(join(root, CONTEXT_REL), { recursive: true, force: true });
    const withoutNotes = runCitation(root, undefined, env);
    expect(withNotes.stdout).toBe(withoutNotes.stdout);
    expect(withNotes.stderr).toBe(withoutNotes.stderr);
  });

  it("declared: a Backlog ticket with no ref and no section is one WARNING naming it and Workflow 03 step 8", () => {
    const { root } = citationProduct();
    declareUpstream(root, [inventedSource()]);
    citeTicket(root, "ABC-001", "Backlog");
    const r = runCitation(root);
    const warnings = citationLines(r, "WARNING");
    expect(warnings, out(r)).toHaveLength(1);
    expect(warnings[0]).toContain("ABC-001");
    expect(warnings[0]).toContain("Workflow 03 step 8");
    expect(citationLines(r, "ERROR"), out(r)).toEqual([]);
    expect(r.status).toBe(0);
    expect(runCitation(root, "--strict").status).toBe(1);
  });

  it("declared: the same ticket stating `none (build-internal)` under `## Upstream` has no finding", () => {
    const { root } = citationProduct();
    declareUpstream(root, [inventedSource()]);
    citeTicket(root, "ABC-001", "Backlog", "\n## Upstream\nnone (build-internal)\n");
    const r = runCitation(root);
    expect(r.stdout, out(r)).toBe("ALL CHECKS PASSED\n");
    expect(r.status).toBe(0);
  });

  it("declared: an upstream ref on a current note together with the statement is one ERROR", () => {
    const { root } = citationProduct();
    declareUpstream(root, [inventedSource()]);
    citeTicket(root, "ABC-001", "Backlog", "\n## Upstream\nnone (build-internal)\n");
    citeNote(root, "task-a", "n1", ["ABC-001", "upstream:design:DEC-1@" + "c".repeat(40)]);
    const r = runCitation(root);
    const errors = citationLines(r, "ERROR");
    expect(errors, out(r)).toHaveLength(1);
    expect(errors[0]).toContain("ABC-001");
    expect(errors[0]).toContain("keep one of the two");
    expect(r.status).toBe(1);
  });

  for (const [why, body, rule] of [
    ["two `## Upstream` headings", "\n## Upstream\nnone (build-internal)\n\n## Upstream\nnone (build-internal)\n", "appears more than once"],
    ["`none` with extra text", "\n## Upstream\nnone (build-internal)\nand more\n", "holds other text"],
  ] as const) {
    it(`declared: ${why} is one ERROR naming the rule`, () => {
      const { root } = citationProduct();
      declareUpstream(root, [inventedSource()]);
      citeTicket(root, "ABC-001", "Backlog", body);
      const r = runCitation(root);
      const errors = citationLines(r, "ERROR");
      expect(errors, out(r)).toHaveLength(1);
      expect(errors[0]).toContain("ABC-001");
      expect(errors[0]).toContain(rule);
    });
  }

  it("declared: a `## Upstream` line inside a fenced block counts as absent", () => {
    const { root } = citationProduct();
    declareUpstream(root, [inventedSource()]);
    citeTicket(root, "ABC-001", "Backlog", "\n```\n## Upstream\nnone (build-internal)\n```\n");
    const r = runCitation(root);
    const warnings = citationLines(r, "WARNING");
    expect(warnings, out(r)).toHaveLength(1);
    expect(warnings[0]).toContain("ABC-001");
    expect(warnings[0]).toContain("Workflow 03 step 8");
  });

  it("declared: a Done ticket with neither a ref nor the statement has no finding", () => {
    const { root } = citationProduct();
    declareUpstream(root, [inventedSource()]);
    citeTicket(root, "ABC-001", "Done");
    const r = runCitation(root);
    expect(r.stdout, out(r)).toBe("ALL CHECKS PASSED\n");
    expect(r.status).toBe(0);
  });

  it("declared: a regular file in the context root is one UNKNOWN line naming it, and suppresses the missing-statement warning", () => {
    const { root } = citationProduct();
    declareUpstream(root, [inventedSource()]);
    citeTicket(root, "ABC-001", "Backlog");
    plant(root, `${CONTEXT_REL}/stray.txt`, "not a task\n");
    const r = runCitation(root);
    const warnings = citationLines(r, "WARNING");
    expect(warnings, out(r)).toHaveLength(1);
    expect(warnings[0]).toMatch(/^UNKNOWN - verify notes: the notes of task stray\.txt could not be read \(.+\)$/);
    expect(citationLines(r, "ERROR"), out(r)).toEqual([]);
    expect(r.stdout).toBe(NO_ERRORS_LINE(1));
    expect(r.status).toBe(0);
    const strict = runCitation(root, "--strict");
    expect(strict.stdout, out(strict)).toBe(NO_ERRORS_LINE(1));
    expect(strict.status).toBe(0);
  });
});

/** A product with a synthetic upstream checkout `design` beside it, and the declared source at `commit` (default: the pin). */
function citationWorld(): {
  readonly parent: string;
  readonly root: string;
  readonly env: NodeJS.ProcessEnv;
  readonly design: string;
  readonly pin: string;
  readonly sourceAt: (commit: string) => Record<string, unknown>;
} {
  const { parent, root } = citationProduct();
  const env = fixtureEnv(join(parent, "home"));
  const design = join(parent, "design");
  const up = makeUpstream(design, { files: syntheticFiles(), objectFormat: "sha1", env });
  const sourceAt = (commit: string): Record<string, unknown> => ({
    id: "design",
    path: "../design",
    commit,
    entry: SYNTHETIC_ENTRY,
    entry_blob: fixtureGit(design, ["rev-parse", `${commit}:${SYNTHETIC_ENTRY}`], env),
    owns: { areas: ["product", "ux"], prefixes: ["DEC", "Q"] },
  });
  declareUpstream(root, [sourceAt(up.commit)]);
  return { parent, root, env, design, pin: up.commit, sourceAt };
}

/** The git calls a recording git logged, each as its argument list. */
function loggedGitCalls(log: string): string[][] {
  return readFileSync(log, "utf8")
    .split("\n")
    .filter((l) => l !== "")
    .map((l) => l.split("\u001f"));
}

describe("citation (plan 45-08, TRC-03)", () => {
  it("a ticket in In Development citing DEC-1 at the pin has no citation finding", () => {
    const w = citationWorld();
    citeTicket(w.root, "ABC-001", "In Development");
    citeNote(w.root, "task-a", "n1", ["ABC-001", `upstream:design:DEC-1@${w.pin}`]);
    const r = runCitation(w.root);
    expect(r.stdout, out(r)).toBe("ALL CHECKS PASSED\n");
    expect(r.status).toBe(0);
  });

  it("citing an unlisted DEC-9 is one ERROR naming the ticket, the ID and the commit, and exit 1", () => {
    const w = citationWorld();
    citeTicket(w.root, "ABC-001", "In Development");
    citeNote(w.root, "task-a", "n1", ["ABC-001", `upstream:design:DEC-9@${w.pin}`]);
    const r = runCitation(w.root);
    const errors = citationLines(r, "ERROR");
    expect(errors, out(r)).toHaveLength(1);
    expect(errors[0]).toContain("ABC-001");
    expect(errors[0]).toContain("DEC-9");
    expect(errors[0]).toContain(w.pin);
    expect(r.status).toBe(1);
  });

  it("a ref with a 39-hex commit is one ERROR", () => {
    const w = citationWorld();
    citeTicket(w.root, "ABC-001", "In Development");
    citeNote(w.root, "task-a", "n1", ["ABC-001", `upstream:design:DEC-1@${w.pin.slice(0, 39)}`]);
    const r = runCitation(w.root);
    const errors = citationLines(r, "ERROR");
    expect(errors, out(r)).toHaveLength(1);
    expect(errors[0]).toContain("ABC-001");
    expect(r.status).toBe(1);
  });

  it("a malformed ref `upstream:design:dec-1@x` is one ERROR that does not quote it", () => {
    const w = citationWorld();
    citeTicket(w.root, "ABC-001", "In Development");
    citeNote(w.root, "task-a", "n1", ["ABC-001", "upstream:design:dec-1@x"]);
    const r = runCitation(w.root);
    const errors = citationLines(r, "ERROR");
    expect(errors, out(r)).toHaveLength(1);
    expect(errors[0]).toContain("malformed upstream ref");
    expect(out(r)).not.toContain("dec-1@x");
    expect(r.status).toBe(1);
  });

  it("citing DEC-2, superseded at the pin, is one WARNING naming DEC-3 for a ticket not Done", () => {
    const w = citationWorld();
    citeTicket(w.root, "ABC-001", "In Development");
    citeNote(w.root, "task-a", "n1", ["ABC-001", `upstream:design:DEC-2@${w.pin}`]);
    const r = runCitation(w.root);
    const warnings = citationLines(r, "WARNING");
    expect(warnings, out(r)).toHaveLength(1);
    expect(warnings[0]).toContain("DEC-3");
    expect(citationLines(r, "ERROR"), out(r)).toEqual([]);
    expect(r.status).toBe(0);
  });

  it("citing DEC-2 from a Done ticket has no finding", () => {
    const w = citationWorld();
    citeTicket(w.root, "ABC-001", "Done");
    citeNote(w.root, "task-a", "n1", ["ABC-001", `upstream:design:DEC-2@${w.pin}`]);
    const r = runCitation(w.root);
    expect(r.stdout, out(r)).toBe("ALL CHECKS PASSED\n");
    expect(r.status).toBe(0);
  });

  it("a citation made at pin A still resolves at A after the config moves to pin B", () => {
    const w = citationWorld();
    const b = commitMore(w.design, { [SYNTHETIC_ENTRY]: manifestPlus([["DEC-4", "locked", "decisions/dec-4.md", ""]]), "decisions/dec-4.md": "# DEC-4\n\nA later decision.\n" }, w.env);
    declareUpstream(w.root, [w.sourceAt(b)]);
    citeTicket(w.root, "ABC-001", "In Development");
    citeNote(w.root, "task-a", "n1", ["ABC-001", `upstream:design:DEC-1@${w.pin}`]);
    const r = runCitation(w.root);
    expect(r.stdout, out(r)).toBe("ALL CHECKS PASSED\n");
    expect(r.status).toBe(0);
  });

  it("when DEC-1 is gone at the new pin B, a citation at A is one WARNING for a ticket not Done", () => {
    const w = citationWorld();
    const without = SYNTHETIC_MANIFEST.replace("| DEC-1 | locked | decisions/dec-1.md | |\n", "");
    expect(without, "PREMISE: the DEC-1 row was removed").not.toContain("DEC-1");
    const b = commitMore(w.design, { [SYNTHETIC_ENTRY]: without }, w.env);
    declareUpstream(w.root, [w.sourceAt(b)]);
    citeTicket(w.root, "ABC-001", "In Development");
    citeNote(w.root, "task-a", "n1", ["ABC-001", `upstream:design:DEC-1@${w.pin}`]);
    const r = runCitation(w.root);
    const warnings = citationLines(r, "WARNING");
    expect(warnings, out(r)).toHaveLength(1);
    expect(warnings[0]).toContain("no longer lists");
    expect(citationLines(r, "ERROR"), out(r)).toEqual([]);
    expect(r.status).toBe(0);
  });

  it("with the checkout removed the citation is one UNKNOWN - verify line: exit 0 bare and under --strict, never a pass", () => {
    const w = citationWorld();
    citeTicket(w.root, "ABC-001", "In Development");
    citeNote(w.root, "task-a", "n1", ["ABC-001", `upstream:design:DEC-1@${w.pin}`]);
    rmSync(w.design, { recursive: true, force: true });
    for (const flag of [undefined, "--strict"]) {
      const r = runCitation(w.root, flag);
      const warnings = citationLines(r, "WARNING");
      expect(warnings, out(r)).toHaveLength(1);
      expect(warnings[0]).toMatch(new RegExp(`^UNKNOWN - verify design@${w.pin}: .+ \\(1 upstream ref not checked\\)$`));
      expect(citationLines(r, "ERROR"), out(r)).toEqual([]);
      expect(r.stdout, out(r)).toBe(NO_ERRORS_LINE(1));
      expect(r.status, out(r)).toBe(0);
    }
  });

  it("a bad ref fixed by a correcting note that supersedes it clears the ERROR, with no sealed note edited", () => {
    const w = citationWorld();
    citeTicket(w.root, "ABC-001", "In Development");
    citeNote(w.root, "task-a", "n1", ["ABC-001", `upstream:design:DEC-9@${w.pin}`]);
    expect(citationLines(runCitation(w.root), "ERROR"), "PREMISE: the bad ref alone is an ERROR").toHaveLength(1);
    citeNote(w.root, "task-a", "n2", ["ABC-001", `upstream:design:DEC-1@${w.pin}`], { supersedes: "n1", at: "2026-10-23T10:00:00Z" });
    const r = runCitation(w.root);
    expect(r.stdout, out(r)).toBe("ALL CHECKS PASSED\n");
    expect(r.status).toBe(0);
  });

  it("a Done ticket's note under the archive context root citing an unlisted ID is one ERROR", () => {
    const w = citationWorld();
    citeTicket(w.root, "ABC-001", "Done");
    citeNote(w.root, "task-a", "n1", ["ABC-001", `upstream:design:DEC-9@${w.pin}`], { contextRel: CONTEXT_ARCHIVE_REL });
    const r = runCitation(w.root);
    const errors = citationLines(r, "ERROR");
    expect(errors, out(r)).toHaveLength(1);
    expect(errors[0]).toContain("DEC-9");
    expect(r.status).toBe(1);
  });

  // W50-T174 (Phase 50, D-05): the case counts git calls through recordingGitDir, a POSIX shell script named `git` put
  // first on PATH (joined with `:`); Windows runs no shell script directly as a command, so the case cannot run there.
  it.skipIf(process.platform === "win32")("two tickets citing refs at one commit read the manifest once", () => {
    const w = citationWorld();
    citeTicket(w.root, "ABC-001", "In Development");
    citeTicket(w.root, "ABC-002", "In Development");
    citeNote(w.root, "task-a", "n1", ["ABC-001", `upstream:design:DEC-1@${w.pin}`]);
    citeNote(w.root, "task-b", "n2", ["ABC-002", `upstream:design:DEC-3@${w.pin}`]);
    const log = join(w.parent, "git-calls.log");
    const r = runCitation(w.root, undefined, { PATH: `${recordingGitDir(log)}:${process.env.PATH ?? ""}` });
    expect(r.stdout, out(r)).toBe("ALL CHECKS PASSED\n");
    const entryBlob = fixtureGit(w.design, ["rev-parse", `${w.pin}:${SYNTHETIC_ENTRY}`], w.env);
    const calls = loggedGitCalls(log);
    expect(calls.length, "CONTROL: the recorder saw the git calls").toBeGreaterThan(0);
    const manifestReads = calls.filter((c) => c.includes("cat-file") && c.includes("blob") && c.includes(entryBlob));
    expect(manifestReads, calls.map((c) => c.join(" ")).join("\n")).toHaveLength(1);
  });
});
