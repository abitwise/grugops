// install.test.ts — the TOOL-01 installer-contract Vitest harness.
//
// This single Vitest suite FOLDS the two former shell harnesses — install/install.test.sh and
// install/install.two-root.test.sh — into one suite that asserts the SINGLE installer's contract:
// additive, idempotent, DRY_RUN-safe, reversible, and never-overwrite/never-delete-user-content.
// It drives the COMMITTED install/install.js + install/uninstall.js (never the .ts) via spawnSync
// into throwaway mkdtemp host fixtures, snapshots BOTH $TARGET and $GRUGOPS_HOME (the two-root
// extension), and diffs content-addressed tree manifests so two states compare regardless of inode.
//
// ─────────────────────────────────────────────────────────────────────────────────────────────
// D-08 — RETIRED sh-vs-Node BYTE-PARITY CHECK (the old install.test.sh "Check 4")
// ─────────────────────────────────────────────────────────────────────────────────────────────
// The old install.test.sh Check 4 asserted "install.sh tree == install.mjs tree" — a sh-vs-Node
// byte-parity check. That check is INTENTIONALLY RETIRED per D-08: with D-07 the dual installer
// collapsed into a single install.ts (compiled install.js), so there is NO POSIX installer left to
// keep in parity. The dual sh/Node byte-parity install contract no longer exists. This suite
// asserts the single installer's CONTRACT (additive / idempotent / DRY_RUN / reversible /
// never-overwrite) instead. The ABSENCE of the parity test is NOT a regression — it is the direct,
// ruled-on consequence of D-07/D-08 (RESEARCH Pitfall 6). A dedicated it.skip below restates this
// so the intent is greppable in the suite itself and the verifier does not flag the missing check.
// The literal token D-08 appears in this file by design.
// ─────────────────────────────────────────────────────────────────────────────────────────────
//
// Hermetic: every install runs under mkdtempSync(tmpdir()) with INSTALL_MODE=copy (deterministic
// bytes) plus GRUGOPS_SRC / GRUGOPS_HOME / TARGET overrides; the real repo, $HOME, and any real
// $GRUGOPS_HOME are NEVER mutated. afterEach removes every temp dir created in the test.
//
// Vitest globals:false (the repo default) → import test fns explicitly.

import { describe, it, expect, afterEach, afterAll, type TestContext } from "vitest";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import {
  accessSync,
  constants as fsConstants,
  appendFileSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readdirSync,
  readFileSync,
  rmSync,
  renameSync,
  existsSync,
  lstatSync,
  realpathSync,
  statSync,
  chmodSync,
  symlinkSync,
  cpSync,
  readlinkSync,
  linkSync,
} from "node:fs";
import { basename, join, relative, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { createServer } from "node:net";

// THE SHARED ADAPTER AUTHORITY — imported HERE, IN THE TEST ONLY (KIT-02 / D-18 as amended by
// D-28).
//
// THE REASON IS THE LAYOUT, NOT A FILE COUNT (WR-03). install.ts deliberately does not import
// scripts/kit-model.ts, and the locked reason is D-18's actual rationale: the installer stays
// decoupled from the `scripts/` LAYOUT, so a host can run the committed installer without the
// CI-side tree existing at all. It is emphatically NOT that the installer is a single file — as of
// D-28 the installer side is TWO files, the compiled entry point plus the shared install/
// kit-source.ts derivation module that both binaries import. This comment used to give the
// file-count reason, and it went stale the moment D-28 landed. The false version is deleted rather
// than softened: the only place a future reader finds the argument for answering one predicate in
// two implementations is right here, and a rationale that no longer holds is exactly how a
// deliberate exception quietly becomes an accident.
//
// WHAT BUYS THE EXCEPTION BACK. Three things, all in this file:
//   1. this import, which puts the authority's real answer in reach of the installer's cases;
//   2. the `source derivation` conformance case below, asserting the installer's REAL installed set
//      equals the authority's set over the same fixture, cardinality asserted as a NUMBER so a
//      derivation that silently shrinks fails the count and not only the comparison;
//   3. the THREE WR-03 equality cases below, which pin the NESTED walks against each other — member
//      equality over the two-path fixture (part 1), same-path-named refusal over the cycle fixture
//      (part 2), and same-directory-named refusal over the UNREADABLE fixture (part 3) — because
//      D-36 gives each side its own documented floor and one of them throws.
//
// THAT LIST WAS TWO PARTS LONG AND THE TWINS DIVERGED ON THE THIRD (D-41, CR-02). Part 3 is not an
// enrichment; it is the arm the divergence was actually on. The authority threw naming an unreadable
// directory while the installer's walk returned an empty set naming nothing, and both existing parts
// stayed green because neither of them looked at that arm. This list is kept CURRENT for the same
// reason the paragraph above deletes rather than softens its own stale rationale: a record of what
// buys a deliberate exception back is worth nothing once it stops describing the cases that exist.
// If the locked decision is ever revisited, this import and those cases are what to delete along
// with the duplicate. Drives the COMMITTED .js — the repo idiom.
import {
  AGENT_ADAPTER_PREFIX,
  listAgentAdapterNames,
  listAgentAdapterSpecs,
  listAgentAdapters,
  listSkillAdapters,
} from "../scripts/kit-model.js";

// THE CLOSED ALIAS VOCABULARY, IMPORTED HERE FOR THE SAME REASON AND UNDER THE SAME EXCEPTION
// (29.2-01). The model-delivery cases below assert that every alias an installed adapter carries is
// a member of the legal set, and that a refusal names that whole set. Both facts are ABOUT the
// vocabulary scripts/model-tiers.ts closes, so the test reads them from that module rather than
// restating four strings — a restated copy would keep passing after the set moved, which is the
// drift class this repository names as its second systemic failure. install.ts itself still imports
// nothing from scripts/; that boundary is about the INSTALLER's module graph, and this is the test.
import {
  MODEL_ALIASES,
  RESOLVED_PRESET_PREFIX,
  RESOLVED_ASSIGNMENT_PREFIX,
  // Plan 34-15: the effort arm's refusal cases and the no-prefix-copy case read the effort
  // announcement prefixes from the module that owns them, under the same test-side exception.
  RESOLVED_EFFORT_PRESET_PREFIX,
  RESOLVED_EFFORT_ASSIGNMENT_PREFIX,
  resolvedPresetsIn,
  resolvedAssignmentsIn,
  // Plan 34-19: the relay pins and the patched-twin announcements are built with the module's OWN
  // emitters over a per-adapter map, so no payload is hand-typed here (same test-side exception).
  resolvedAssignmentLine,
  resolvedEffortAssignmentLine,
  type ModelAlias,
  // Plan 34-10: the effort delivery cases derive every expected `effort:` line from the ONE effort
  // resolver and its closed level tuple, under the same test-side exception as the alias set above.
  EFFORT_LEVELS,
  // (Plan 39-07, D-3, D-14, D-16) the per-adapter resolver the generator uses, so a level adapter's
  // pin is part of every expectation; resolveModels and resolveEfforts cover role stems only.
  resolveAdapterAssignments,
  type AdapterAssignments,
  type EffortLevel,
} from "../scripts/model-tiers.js";

// THE INSTALLER-SIDE WALK, IMPORTED DIRECTLY (D-35/D-36). The boundary cases below need to examine
// MAX_WALK_ENTRIES+1 directory entries; driving that through a full installer subprocess would
// print ten thousand verification lines to prove one threshold. The cycle-REPORT case still runs
// the compiled installer end to end, because what it pins is the reporting channel and the banner.
// Sized FROM the constant, never from a restated number. Drives the COMMITTED .js — the repo idiom.
import { srcNestedAdapterFiles, srcHostSubagentFiles, MAX_WALK_ENTRIES, SOURCE_MARKERS, SHIPPED_DOCS_ROOTS, hasSourceMarkers } from "./kit-source.js";

// THE ONE PLATFORM-SHAPE SKIP FORMAT (plan 33-05, D-16), imported in the test only, under the same
// exception as the two imports above: install.ts keeps importing nothing from scripts/. The skip helpers
// stage the two symlink fixtures this file used to build with `ln -s`, so a host that refuses the link
// prints one counted SKIPPED row instead of running the case's assertions over a copy that `ln` left
// behind (plan 33-06, CAP-02). The expected kit root is spelled by canonicalPath below, which since plan
// 34-12 delegates to the installer's own install/user-file.ts realTargetPath, not to scripts/posix-path.ts
// toPosix (a second spelling that did not upper-case a drive letter).
// W50-T193 (Phase 50, D-04, D-05): a case whose fixture this host refuses calls ctx.skip with that row, so vitest reports
// it skipped, never passed (it printed the row and returned before); each such note starts with the id.
import { formatSkipEntry, hostCapabilityOrSkip, stageSymlinkOrSkip, stageShapeOrSkip, skipLine, type SkipEntry } from "../scripts/check-platform-shapes.js";
// The installer's one spelling of a real path (plan 34-12): canonicalPath below delegates to it.
import { realTargetPath } from "./user-file.js";
// Plan 34.1-06 (D-23): the adapter kinds every install before this phase wrote, the one statement of the legacy rule.
import { LEGACY_ADAPTER_KINDS, contentRecord, readInstallMarker } from "./install-marker.js";
// Comparing a path the product PRINTED in that one spelling (plan 34-12, D-19, WIN-1).
import { ALL_AGENT_FLAGS, MARKER_REL, commandContextFor, insideCheckout, printedTarget, lineNamesPath, makePreV3ChessFixture, makeRepoMarker, makePreV3StateFixture, pathText, piSubagentsEnv, printedCommand, printedInvocation, runPrintedCommand, spawnBin, statedModeWords, statedSpelling, statedWords, withAgentFlags } from "./installer-paths.test-support.js";
/** Whether any line of `text` names `absPath` (lineNamesPath, one line at a time). */
const namesPath = (text: string, absPath: string): boolean => text.split("\n").some((l) => lineNamesPath(l, absPath));

// THE DISPOSITION CANONICALIZER, IMPORTED HERE UNDER THE SAME TEST-ONLY EXCEPTION (plan 33.1-03,
// D-18). install/checkpoint-ask-rules.ts restates scripts/checkpoints.ts canonicalizeDisposition
// rather than importing it, because install/ imports nothing from scripts/. Two implementations of
// one predicate are only safe while something proves them equal: the `ask rules: canonicalizer
// cross-check` case below feeds both the same derived input set, asserts equal outputs AND the input
// count. install.ts itself still imports nothing from scripts/ (the spawn-not-import case pins it).
import { canonicalizeDisposition } from "../scripts/checkpoints.js";
import { allAskRules, askRulesFor, canonicalizeCheckpointDisposition, rulesToWrite } from "./checkpoint-ask-rules.js";
import { DELIVERY_OPEN_PR_RETIRED } from "./delivery.js";
// THE ONE INSTALL LEDGER, TEST SIDE (plan 33.1-36, D-33 (b)): the marker carries one `ledger` list in
// place of six records. These views read and forge it from the marker JSON itself (no production
// reader), and return the shapes the retired records had, so each converted assertion keeps its intent.
import { LEGACY_MERGED_BEFORE, askRecord, dirList, fileRecords, geminiRecord, plantLegacyGemini, withLedger, markerLedger, readMarkerObject, withoutAgentsField, type RawEntry } from "./ledger.test-support.js";
// The one spelling of the Pi prompt template path (plan 34-02 registry module; plan 34-04 cases).
import { HOST_TOOLS, HOST_TOOL_COUNT, OPENCODE_CONFIG_REL, PI_PROMPT_REL, agentCommand, agentFlag, entryOwners, hostPointers, scriptCommand } from "./host-tools.js";
// Plan 36-01 (LAYOUT-03): the one protected root list both removal paths read; the runnable-removal decoys are planted
// under every root of it, so a root added to the list is covered here with no edit. Plan 36-02 (LAYOUT-01): the
// seeded state paths, so the seed assertions name the v3 state root only through the authority.
import {
  ARCHIVE_REL,
  BOARD_REL,
  BUILD_REQUESTS_REL,
  CONTEXT_REL,
  EPICS_REL,
  FEATURES_REL,
  LAYOUT_MARKER_CONTENT,
  LAYOUT_MARKER_REL,
  LEGACY_HANDOFFS_REL,
  LEGACY_STATE_ROOT_REL,
  MEMORY_BANK_REL,
  METRICS_REL,
  NFR_DIR_REL,
  PROGRESS_REL,
  PRE_V3_BOARD_REL,
  STATE_ROOT_REL,
  TRACE_DIR_REL,
  NFR_CATALOG_REL,
  RELEASES_REL,
  SPRINTS_REL,
  STATE_ROOTS,
  TICKETS_REL,
  TRACEABILITY_REL,
  UAT_REL,
} from "./state-layout.js";
/** The marker key order install writes since plan 33.1-36; `agents` (the installed set, D-04) since plan 34.1-06. */
const MARKER_KEY_ORDER = ["kitVersion", "grugopsHome", "kitRoot", "installMode", "target", "agents", "ledger"];

// The repo root (install/ is one level under it) and the committed compiled installer/uninstaller.
const REPO_ROOT = resolve(import.meta.dirname, "..");
const INSTALL_JS = join(import.meta.dirname, "install.js");
const UNINSTALL_JS = join(import.meta.dirname, "uninstall.js");

// Track every mkdtemp dir so afterEach can clean them all up (nothing leaks outside tmpdir).
// 2026-11-28, plan 46-03 (D-14): install and --migrate refuse a target outside every work tree, so every scratch
// folder this file makes is a subfolder of REPO_SCRATCH, an empty repository under tmpdir() (makeRepoMarker). A
// target is therefore inside a repository (accepted under 46-02's option-a), and no target's own tree holds a `.git`
// that a listing or snapshot would see. afterAll removes REPO_SCRATCH.
const REPO_SCRATCH = makeRepoMarker(mkdtempSync(join(tmpdir(), "grugops-repo-")));
afterAll(() => rmSync(REPO_SCRATCH, { recursive: true, force: true }));
const tmpDirs: string[] = [];
function mkTmp(): string {
  const d = mkdtempSync(join(REPO_SCRATCH, "grugops-"));
  tmpDirs.push(d);
  return d;
}

// ── Canonical temporary-directory comparison (plan 33-06, CAP-02) ────────────────────────────────
//
// TWO DISTINCT CLASSES, TWO DISTINCT FIXES — a later reader must not replace one with the other.
//
// (1) IDENTITY. A host can report ONE temporary directory under TWO names. On windows-latest
//     `os.tmpdir()` hands back the 8.3 short form (`C:\Users\RUNNER~1\AppData\Local\Temp`) while
//     another call over the same directory hands back its long form (`C:\Users\runneradmin\…`); on
//     macOS `mkdtempSync(tmpdir())` returns `/var/folders/…`, whose real path is
//     `/private/var/folders/…`. Only the platform's canonical real-path call — `realpathSync.native`
//     — collapses those pairs. A separator rewrite cannot: both spellings are already
//     single-separator strings and differ in a path COMPONENT, not in a separator.
// (2) SEPARATOR. The installer PUBLISHES its kit path forward-slashed (user-file.ts `canonicalPathSpelling`, so the
//     materialized KIT= line is byte-identical to what the former sh installer wrote), while
//     `join(home, "agent-factory")` in this file is host-separated. That, and not class (1), is
//     what every one of this file's three KIT-path reds on windows-latest run 35394268365 measured:
//     BOTH sides of each carried `RUNNER~1`, and they disagreed on `\` versus `/` alone. 33-03's
//     normalizer is that fix; `realpathSync.native` does not address it, because it returns the
//     host's own separator.
//
// canonicalPath resolves through the real-path call FIRST (it needs the on-disk spelling, and it
// accepts either separator on every platform), THEN spells the result in the one canonical spelling, so
// two strings that name one directory compare equal whichever name and separator each side arrived in.
// BOTH sides of every temporary-directory comparison in this file go through it. No host branch.
// THE ONE AUTHORITY (plan 34-12, D-19, WIN-1): both steps are install/user-file.ts realTargetPath
// (realpathSync.native, then canonicalPathSpelling), the function the installer records a path with.
// This file used to do them itself with scripts/posix-path.ts toPosix, a second spelling that did not
// upper-case a drive letter; install/path-spelling-census.test.ts now holds the only declaration named
// canonicalPath to this delegation.
function canonicalPath(p: string): string {
  const real = realTargetPath(p);
  if (real === null) throw new Error(`canonicalPath: the real path of ${p} could not be read`);
  return real;
}

// materializedKit — the value of the KIT="…" line inside an adapter body's grugops:materialized-kit
// block, or "" when there is none: the same fail-closed reading install.ts's readAdapterKit takes
// over a file. The cases below compare THIS value canonically, rather than searching the body for a
// host-spelled string, because the published spelling is forward-slash by contract and a
// host-separated expectation disagrees with a CORRECT publication (class (2) above).
function materializedKit(body: string): string {
  let inblk = false;
  let line = "";
  for (const l of body.split("\n")) {
    if (l === "# <!-- grugops:materialized-kit -->") {
      inblk = true;
      continue;
    }
    if (l === "# <!-- /grugops:materialized-kit -->") {
      inblk = false;
      continue;
    }
    if (inblk && l.startsWith('KIT="')) line = l;
  }
  return line === "" ? "" : line.slice('KIT="'.length).replace(/"$/, "");
}

// expectMaterializedKit — the published kit root of an adapter body names the kit under `home`.
// Two facts, asserted separately so a failure names which one broke: the SPELLING is the
// forward-slash form the installer publishes (no backslash anywhere in it, on any host), and the
// IDENTITY holds canonically on both sides (class (1) and class (2) together).
function expectMaterializedKit(body: string, home: string): void {
  const published = materializedKit(body);
  expect(published, "no KIT= line inside the grugops:materialized-kit block").not.toBe("");
  expect(published.includes("\\"), `the published KIT= is not forward-slash spelled: ${published}`).toBe(false);
  expect(canonicalPath(published)).toBe(canonicalPath(join(home, "agent-factory")));
}
afterEach(() => {
  while (tmpDirs.length) {
    const d = tmpDirs.pop()!;
    rmSync(d, { recursive: true, force: true });
  }
});

// plantSourceMarkers — make a throwaway directory read as a grugops source checkout, by writing
// EVERY entry of the imported SOURCE_MARKERS set (D-37). Derived, never restated: the marker paths
// appear in exactly one place in the tree (install/kit-source.ts) and every fixture below reads
// them from there, so a later change to the marker moves these stubs with it instead of leaving
// them manufacturing a stub for a marker nobody checks any more — which is the shape that let a
// marker naming a file deleted in f9dab9f survive about a hundred commits (CR-04, WR-02).
//
// `only` restricts the plant to a single entry, for the negative half: either marker ALONE must not
// read as a checkout, because agent-factory/VERSION legitimately appears in an ordinary target.
// NEVER call this on REPO_ROOT — every marker probe below runs on a mkTmp throwaway.
function plantSourceMarkers(dir: string, note: string, only?: string): void {
  for (const rel of SOURCE_MARKERS) {
    if (only !== undefined && rel !== only) continue;
    const p = join(dir, ...rel.split("/"));
    mkdirSync(dirname(p), { recursive: true });
    // A VERSION file is read back as a version STRING by the installer's marker writer, so it gets
    // a version-shaped body; anything else in the set is inert to every code path here.
    writeFileSync(p, rel.endsWith("VERSION") ? `0.0.0-${note}\n` : `// throwaway source-marker stub — ${note}\n`);
  }
}

// make_fixture — a minimal fake user repo: a user-owned CLAUDE.md (to prove additive installs),
// plus a stand-in "frozen core" under agent-factory/ (to prove uninstall never deletes it) and a
// user-owned board at BOARD_REL (to prove user data survives). Mirrors install.test.sh's make_fixture.
// 2026-10-21, plan 36-02: the board moved to the v3 state root (BOARD_REL) ahead of plan 36-12's
// old-layout install refusal, so these installs keep running once the refusal lands.
function makeFixture(): string {
  const d = mkTmp();
  mkdirSync(join(d, "agent-factory", "roles"), { recursive: true });
  mkdirSync(dirname(join(d, BOARD_REL)), { recursive: true });
  writeFileSync(join(d, "CLAUDE.md"), "# User Project\n\nMy own dev instructions — must be preserved.\n");
  writeFileSync(join(d, "agent-factory", "roles", "orchestrator.md"), "FROZEN CORE — uninstall must never delete this.\n");
  writeFileSync(join(d, BOARD_REL), "user board\n");
  return d;
}

// make_old_layout_fixture — the v1.0 migrate-FROM shape (the one genuinely new Wave-0 helper,
// Plan 17-01). Produces the old in-repo layout that --migrate (Plan 02) converts to the two-root
// split: a vendored in-repo agent-factory/ (so detection's hasInRepoKit is true), an old
// user-edited config inside the vendored kit at agent-factory/config/factory.config.json (the
// v1.0 location, VERIFIED from git v1.0 in 17-RESEARCH Old-Layout Forensics) and OPTIONALLY a
// repo-root factory.config.json variant (opts.rootConfig — the CONTEXT D-04 location; Plan 02
// must handle both), repo-relative .claude adapters that reference agent-factory/… with NO
// grugops:materialized-kit block, and NO .grugops/install.json marker. With opts.symlink the
// orchestrator adapter is a SYMLINK pointing at a planted source-clone file carrying a SENTINEL —
// the Plan-02 LANDMINE case (writeFileSync through a live symlink dest would corrupt the source).
function makeOldLayoutFixture(opts?: { symlink?: boolean; rootConfig?: boolean }): string {
  const d = mkTmp();
  // In-repo vendored kit — the hasInRepoKit detection signal (D-03).
  mkdirSync(join(d, "agent-factory", "roles"), { recursive: true });
  mkdirSync(join(d, "agent-factory", "config"), { recursive: true });
  mkdirSync(join(d, "agent-factory", "workflows"), { recursive: true });
  writeFileSync(join(d, "agent-factory", "roles", "orchestrator.md"), "FROZEN CORE — old in-repo vendored kit.\n");
  // Old user-edited config at the v1.0 in-repo location (recognizable edited token).
  writeFileSync(
    join(d, "agent-factory", "config", "factory.config.json"),
    '{ "_edited": "OLD-USER-EDITED-CONFIG-KIT-LOCATION" }\n',
  );
  // Optional repo-root config variant (CONTEXT D-04 location — Plan 02 handles both).
  if (opts?.rootConfig) {
    writeFileSync(join(d, "factory.config.json"), '{ "_edited": "OLD-USER-EDITED-CONFIG-ROOT-LOCATION" }\n');
  }
  // Repo-relative .claude adapters — reference agent-factory/… with NO materialized-kit block.
  mkdirSync(join(d, ".claude", "skills", "grugops"), { recursive: true });
  mkdirSync(join(d, ".claude", "agents"), { recursive: true });
  writeFileSync(
    join(d, ".claude", "skills", "grugops", "SKILL.md"),
    "> read `agent-factory/roles/orchestrator.md` and act as the Orchestrator.\n" +
      "> config: `agent-factory/config/factory.config.json`; workflows: `agent-factory/workflows/`.\n",
  );
  if (opts?.symlink) {
    // LANDMINE: the orchestrator adapter is a symlink into a planted source clone carrying a
    // SENTINEL. A naive writeFileSync(dest) would follow the link and clobber the clone. The clone
    // is planted HERE; the link itself is staged by the CASE through stageOldLayoutSymlinkAdapter,
    // because a host that refuses the link (D-16) must be answered where the case can print the
    // skip row and return — a builder cannot.
    mkdirSync(join(d, "source-clone"), { recursive: true });
    writeFileSync(
      join(d, "source-clone", "orchestrator-src.md"),
      "SENTINEL-SOURCE-CLONE — a writeFileSync through the live symlink dest would corrupt this.\n",
    );
  } else {
    writeFileSync(
      join(d, ".claude", "agents", "grugops-orchestrator.md"),
      "> read `agent-factory/roles/orchestrator.md` and act as the Orchestrator (repo-relative).\n",
    );
  }
  // NO .grugops/install.json marker — the second detection signal (D-03 old-layout = no marker).
  return d;
}

// stageOldLayoutSymlinkAdapter — the LANDMINE link of a `{ symlink: true }` old-layout fixture:
// .claude/agents/grugops-orchestrator.md → ../../source-clone/orchestrator-src.md (relative to the
// link's OWN directory, so it climbs back to the fixture root before descending). Staged through
// the D-16 helper rather than `spawnSync("ln", ["-s", …])`: on windows-latest run 35394268365 the
// MSYS `ln` in PATH exited 0 and left a COPY, so `isSymbolicLink()` read false and the case failed
// over a fixture it never had. `symlinkSync` either stages the link or is refused by name (EPERM
// for want of SeCreateSymbolicLink), and the refusal is the returned skip entry — one counted row,
// never a silent pass. No host branch: the measurement decides.
function stageOldLayoutSymlinkAdapter(d: string, position: string): SkipEntry | null {
  return stageSymlinkOrSkip(
    join("..", "..", "source-clone", "orchestrator-src.md"),
    join(d, ".claude", "agents", "grugops-orchestrator.md"),
    "symlink adapter into a planted source clone (old layout)",
    position,
  );
}

// snapshot — a stable, content-addressed manifest of a tree (sorted "path hash|LINK" lines) so two
// states diff regardless of inode/symlink details. An absent dir snapshots to "" (a legitimate,
// diffable "never created" state for the DRY_RUN two-root assertion). Mirrors the sh `find … |
// LC_ALL=C sort` + per-file cksum, generalized to BOTH roots.
function snapshot(dir: string): string {
  if (!existsSync(dir)) return "";
  const rows: string[] = [];
  const walk = (rel: string): void => {
    const abs = join(dir, rel);
    for (const ent of readdirSync(abs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const childRel = rel ? `${rel}/${ent.name}` : ent.name;
      const childAbs = join(dir, childRel);
      if (ent.isSymbolicLink()) {
        rows.push(`${childRel} LINK`);
      } else if (ent.isDirectory()) {
        walk(childRel);
      } else if (ent.isFile()) {
        const h = createHash("sha256").update(readFileSync(childAbs)).digest("hex");
        rows.push(`${childRel} ${h}`);
      }
    }
  };
  walk("");
  // LC_ALL=C byte order over the full "path hash" lines.
  return rows.sort().join("\n");
}

// runInstall — drive the COMMITTED install.js hermetically into an isolated target + kit-home with
// INSTALL_MODE=copy (deterministic bytes). Always --yes (unattended). Extra args pass through.
function runInstall(target: string, home: string, ...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync("node", [INSTALL_JS, "--yes", ...withAgentFlags(args)], {
    encoding: "utf8",
    env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
  });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

// runUninstall — drive the COMMITTED uninstall.js hermetically over the same target + home.
function runUninstall(target: string, home: string, ...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync("node", [UNINSTALL_JS, ...args], {
    encoding: "utf8",
    env: { ...process.env, INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
  });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// KIT-02 synthetic kit source (Plan 27-02). The derived-install / derived-uninstall cases below
// drive the installer from a SYNTHETIC $GRUGOPS_SRC carrying seventeen adapters, never from this
// repo's live .claude/agents directory — so they assert the derivation itself and do not depend on
// plan 27-07 having landed the real seventeen.
// ─────────────────────────────────────────────────────────────────────────────────────────────

// MAT_SLOT — byte-identical to install.ts's resolver slot line. Its presence in a source body is
// the ONLY routing signal the installer uses to decide materialize-vs-plain-copy (D-06).
const MAT_SLOT = "# 1. (installed) the absolute kit path the installer wrote above this line.";

// THE SYNTHETIC ADAPTER SET IS DERIVED FROM THE REAL ONE (29.2-01, D-01).
//
// It used to be seventeen invented names — `grugops-synthetic-role-01.md` and friends — so the
// derived-install cases asserted the DERIVATION and depended on no real adapter existing. Phase
// 29.2 makes the installer render each agent adapter by spawning the committed generator inside a
// temp mirror, and the generator derives its output names from `agent-factory/roles`. The install
// SET stays `srcAdapterFiles($GRUGOPS_SRC)` and the mirror is only the per-member BYTE source, so
// the two are cross-checked for SET EQUALITY IN BOTH DIRECTIONS before anything is written; an
// invented name is a member the render cannot produce, and under R-5 (no fallback byte source) that
// disagreement installs nothing at all.
//
// So the fixture is COUPLED TO THE REAL ROLES CORPUS ON PURPOSE, where it was deliberately
// decoupled before. What the derived-install cases lose is independence from the role corpus; what
// they keep — and what every one of them actually asserts — is that the installer's set comes from
// reading $GRUGOPS_SRC at run time and carries no adapter name literal anywhere in install.ts. The
// names below are still never written down here: they are read from the ONE authority for "what is
// an adapter", exactly as the conformance case reads them.
//
// grugops-orchestrator.md is a member of the real set too, so the 17-adapter update case can still
// pre-seed exactly the single-adapter v2.0 layout it needs.
const SYNTH_ADAPTERS: string[] = listAgentAdapters(REPO_ROOT).slice().sort();

// (Plan 39-03, TIER-06) THE LIVE KIT'S AGENT ADAPTER COUNT, asked of the adapter-identity derivation
// over the role files rather than typed. Every install below renders from the real role corpus (a
// synthetic source copies it, see SYNTH_ADAPTERS above), so the adapter count each case pins is the
// live kit's. It comes from a source independent of the adapter directories the set comparisons read,
// so a listing that silently shrinks still fails the count. The two-sided integer pins (ROLE_COUNT,
// SPAWN_GRANT_SCAN_COUNT) live in scripts/kit-model.test.ts and move only by recorded decision.
const LIVE_ADAPTER_COUNT: number = listAgentAdapterNames(REPO_ROOT).length;

// (Plan 39-07, D-3, D-14 as amended on 2026-10-30, G-39-5) THE ENGINEER LEVEL PINS AT ZERO CONFIG,
// as literals (never read from LEVELS). software-engineer.md declares `levels: junior mid senior`, so
// a zero-config install is `inherit` everywhere except these three adapters.
const LEVEL_PINS: Readonly<Record<string, { model: ModelAlias; effort: EffortLevel }>> = {
  "grugops-software-engineer-junior": { model: "haiku", effort: "xhigh" },
  "grugops-software-engineer-mid": { model: "sonnet", effort: "high" },
  "grugops-software-engineer-senior": { model: "opus", effort: "medium" },
};
/** The zero-config model of an adapter, by name (no `.md`). */
const zeroModelOf = (name: string): ModelAlias => LEVEL_PINS[name]?.model ?? "inherit";
/** The zero-config effort of an adapter, by name (no `.md`). */
const zeroEffortOf = (name: string): EffortLevel => LEVEL_PINS[name]?.effort ?? "inherit";
/** The distinct aliases a zero-config install carries, sorted. */
const ZERO_CONFIG_ALIAS_SET: readonly string[] = ["haiku", "inherit", "opus", "sonnet"];
/** The level adapters' file names, sorted: the only adapters with an `effort:` line at zero config. */
const LEVEL_ADAPTER_FILES: readonly string[] = Object.keys(LEVEL_PINS).map((n) => `${n}.md`).sort();

/**
 * The per-adapter answer the generator resolves for a `models` block, keyed by ADAPTER stem
 * (`software-engineer-junior`, never `software-engineer`), through the one per-adapter resolver.
 */
function adapterAssignments(models: {
  preset?: "none" | "tiered";
  roles?: Record<string, ModelAlias>;
  effort?: { preset?: "none" | "tiered"; roles?: Record<string, EffortLevel> };
} = {}): AdapterAssignments {
  const r = resolveAdapterAssignments(listAgentAdapterSpecs(REPO_ROOT), {
    preset: models.preset ?? "none",
    overrides: new Map(Object.entries(models.roles ?? {})),
    effort: {
      preset: models.effort?.preset ?? "none",
      overrides: new Map(Object.entries(models.effort?.roles ?? {})),
    },
    source: null,
  });
  if (!r.ok) throw new Error(r.reason);
  return r.value;
}

// THE GENERATOR'S IMPORT CLOSURE AND KIT INPUTS, MIRRORED INTO EVERY SYNTHETIC SOURCE (29.2-01).
//
// A synthetic $GRUGOPS_SRC must now be RENDERABLE: the installer copies these same paths out of
// $GRUGOPS_SRC into its own temp mirror and spawns the generator there. A source missing them
// produces no adapter at all (R-5), which would turn every derived-install case below into an
// assertion about a fail-closed branch instead of about the derivation it was written for.
//
// THE MEMBERSHIP IS PINNED AGAINST install.ts's OWN LIST by a case in this file, so this fixture
// cannot silently fall one file behind the installer's closure. It is not a second authority — it
// is a fixture asserted equal to the authority.
const SYNTH_GENERATOR_TWINS: string[] = [
  "scripts/generate-role-adapters.js",
  "scripts/kit-model.js",
  "scripts/frontmatter.js",
  "scripts/model-tiers.js",
  // Plan 47-07: the host sub-agent renderer and its import closure.
  "scripts/host-subagents.js",
  "scripts/generate-host-entries.js",
  "scripts/is-entry.js",
  "install/host-tools.js",
];
const SYNTH_GENERATOR_KIT_SOURCES: string[] = ["agent-factory/roles", "agent-factory/packaging"];

// plantRenderInputs — make a throwaway $GRUGOPS_SRC renderable by the install-time mirror spawn.
// Copies the four committed generator twins file-wise and the two kit source trees recursively, all
// out of the real repository. It plants NO `agent-factory/config`: the installer never copies that
// into its mirror either (D-06), and a fixture that shipped one would be asserting against a shape
// the installer cannot produce.
// plantShippedDocsRoots — give a throwaway $GRUGOPS_SRC the shipped docs roots (kit-source.ts SHIPPED_DOCS_ROOTS),
// empty. Since plan 43-06 (D-11, D-27) install copies the shipped docs beside the kit, and a kit source whose docs
// roots cannot be read is a verify finding (the run ends INCOMPLETE, exit 3), because the kit's `../docs/` links would
// be dead in the kit home. The real kit source always carries them, so a synthetic source carries them too, empty:
// the cases that use one are about the adapters, the kit or the doctor, not about the shipped pages. The roots come
// from the import, never typed here.
function plantShippedDocsRoots(src: string): void {
  for (const root of SHIPPED_DOCS_ROOTS) mkdirSync(join(src, root), { recursive: true });
}

function plantRenderInputs(src: string): void {
  mkdirSync(join(src, "scripts"), { recursive: true });
  for (const rel of SYNTH_GENERATOR_TWINS) {
    cpSync(join(REPO_ROOT, ...rel.split("/")), join(src, ...rel.split("/")));
  }
  for (const rel of SYNTH_GENERATOR_KIT_SOURCES) {
    cpSync(join(REPO_ROOT, ...rel.split("/")), join(src, ...rel.split("/")), { recursive: true });
  }
}

// Seven synthetic skills; only the resolver skill carries the slot line (mirrors the real kit).
const SYNTH_SKILLS = [
  "grugops",
  "grugops-gate",
  "grugops-map",
  "grugops-plan",
  "grugops-release",
  "grugops-ticket",
  "grugops-uat",
];

// makeSyntheticSrc — a throwaway $GRUGOPS_SRC the installer can copy + materialize from: a minimal
// agent-factory/ (kit + seed + VERSION), seventeen resolver adapters each carrying MAT_SLOT, and
// the seven skills. Nothing here reads the live repo.
// makeSymlinkDag — the WR-01 shape: a CROSS-LINKED DIRECTORY DAG WITH NO CYCLE ANYWHERE.
//
// `d0 .. dn` are real sibling directories under `dir`; each `di` holds TWO forward symlinks (`a`
// and `b`) pointing at `d(i+1)`, and `dn` holds one leaf `.md` file. Every link points FORWARD, so
// no directory ever repeats on a recursion path and the per-path ancestor stack correctly answers
// "no cycle" at every single step. The number of DISTINCT RELATIVE PATHS to the leaf nevertheless
// DOUBLES with each added directory. That is the entire WR-01 argument in one fixture: a correct
// cycle answer is not a work bound, and only a separate work bound bounds this.
//
// scripts/kit-model.test.ts carries a helper of the same name and shape. The two test files share
// no helper module today; adding one is out of scope for this round.
function makeSymlinkDag(dir: string, n: number): void {
  for (let i = 0; i <= n; i++) mkdirSync(join(dir, `d${i}`), { recursive: true });
  for (let i = 0; i < n; i++) {
    symlinkSync(join("..", `d${i + 1}`), join(dir, `d${i}`, "a"));
    symlinkSync(join("..", `d${i + 1}`), join(dir, `d${i}`, "b"));
  }
  writeFileSync(join(dir, `d${n}`, "leaf.md"), "---\nname: leaf\n---\n");
}

function makeSyntheticSrc(): string {
  const src = mkTmp();
  // The render inputs FIRST: the roles corpus this plants is what decides the rendered adapter
  // names, and SYNTH_ADAPTERS is derived from the same corpus in the real repository.
  plantRenderInputs(src);
  plantShippedDocsRoots(src);
  mkdirSync(join(src, "agent-factory", "seed", ".grugops"), { recursive: true });
  mkdirSync(join(src, ".claude", "agents"), { recursive: true });
  writeFileSync(join(src, "agent-factory", "VERSION"), "0.0.0-synthetic\n");
  writeFileSync(join(src, "agent-factory", "seed", ".grugops", "factory.config.json"), '{"seed":true}\n');
  for (const a of SYNTH_ADAPTERS) {
    // Every adapter is a self-sufficient resolver (D-06): its body carries the slot line, so the
    // installer materializes it WITHOUT any filename appearing in the installer's code path.
    writeFileSync(
      join(src, ".claude", "agents", a),
      `> synthetic resolver adapter ${a}\n` +
        "# resolve the kit root:\n" +
        `${MAT_SLOT}\n` +
        "# 2. fall back to the repo-relative kit.\n",
    );
  }
  for (const s of SYNTH_SKILLS) {
    mkdirSync(join(src, ".claude", "skills", s), { recursive: true });
    writeFileSync(
      join(src, ".claude", "skills", s, "SKILL.md"),
      s === "grugops"
        ? `> synthetic resolver skill ${s}\n# resolve the kit root:\n${MAT_SLOT}\n`
        : `> synthetic delegating skill ${s}\n`,
    );
  }
  return src;
}

// linkifyMember — REPLACE an existing source adapter with a SYMLINK to ANOTHER existing member of
// the same directory. The set is unchanged in NAME and in CARDINALITY; what changes is one member's
// REPRESENTATION, which is exactly what WR-02 is about: readdirSync(withFileTypes) reports a symlink
// as isSymbolicLink() — NEITHER isFile() NOR isDirectory() — so a Dirent-flag filter drops it while
// a statSync filter (which FOLLOWS the link, as the platform does) keeps it. A derivation that
// diverges on that flag still installs a member the reversal cannot see, or the other way round.
//
// WHY IT REPLACES RATHER THAN ADDS (29.2-01). These plants used to ADD an eighteenth adapter. The
// installer now cross-checks its install set against the mirror's RENDERED set for equality in both
// directions, and the render produces exactly the names the roles corpus defines — so an added
// eighteenth is a member no render can produce, and the run would refuse the whole adapter class
// instead of exercising the derivation these cases are about. Replacing an existing member keeps the
// forcing function intact and removes the false disagreement: the link and its target remain two
// DISTINCT members of one directory, which is the KIT-01 adjacency edge the cases pin.
function linkifyMember(src: string, linkName: string, targetName: string): void {
  const agents = join(src, ".claude", "agents");
  rmSync(join(agents, linkName), { force: true });
  symlinkSync(join(agents, targetName), join(agents, linkName));
}

// ── THE CR-02 UNREADABLE-NEST FIXTURE, BUILT ONCE AND SHARED (D-41) ──────────────────────────
//
// TWO cases need this exact shape — the harness case that pins the installer's behaviour and WR-03
// part 3 that pins the two derivations against each other over it — so it is built by ONE builder.
// A second copy of a fixture is the same drift class as a second copy of a predicate: the two
// would diverge, and the case that noticed would be whichever one was read last.
//
// `rel` is the nested directory's relative path as the installer names it, and `member` is the
// adapter inside it — the member that vanished. Neither is restated at a call site.
const UNREADABLE_NEST_REL = "nested";
const UNREADABLE_NEST_MEMBER = "nested/hidden.md";
function makeUnreadableNestFixture(): { src: string; nest: string } {
  const src = makeSyntheticSrc();
  const nest = join(src, ".claude", "agents", UNREADABLE_NEST_REL);
  mkdirSync(nest, { recursive: true });
  writeFileSync(join(nest, "hidden.md"), `> synthetic nested adapter\n${MAT_SLOT}\n`);
  return { src, nest };
}

// restrictAndProbe — apply `mode` to `dir` and then PROBE whether this process can still read it.
//
// A CASE THAT CANNOT BUILD ITS FIXTURE ASSERTS NOTHING, and a chmod-based fixture is the kind that
// silently stops being a fixture: root bypasses the mode bits and Windows does not honour them at
// all, so `chmod 000` there leaves a perfectly readable directory and every assertion below it
// becomes a statement about nothing. So the restriction is VERIFIED rather than assumed, and the
// caller is handed the reason to PRINT when it did not take. A silently skipping case is worse
// than no case; a case that names why it skipped is honest.
function restrictAndProbe(dir: string, mode: number): { restricted: boolean; reason: string } {
  chmodSync(dir, mode); // mode-census: access-denial
  try {
    readdirSync(dir);
  } catch {
    return { restricted: true, reason: `${dir} is unreadable at mode ${mode.toString(8)}` };
  }
  return {
    restricted: false,
    reason:
      `SKIP: ${dir} is STILL READABLE after chmod ${mode.toString(8)} — the runner is privileged ` +
      `(uid ${typeof process.getuid === "function" ? process.getuid() : "n/a"}) or platform ` +
      `${process.platform} does not honour POSIX mode bits. The fixture does not exist here, so ` +
      `this case asserts nothing rather than asserting vacuously.`,
  };
}

// MODE FIXTURES ON A HOST THAT IGNORES THEM (Phase 50, D-04, D-05, D-06). A case whose fixture is a POSIX mode is a
// real skip with its reason, never a pass, where this process can still do what the mode forbids: as root, and on
// Windows, where chmod sets only a file's read-only attribute. Each answer is measured, not read off the platform name.
//
// W50-T196: a directory or file at mode 000 still read or listed, measured once by the platform-shape corpus's
// `chmod 000 enforcement` capability; null when the mode denies.
const MODE_000_SKIP: string | null = (() => {
  const s = hostCapabilityOrSkip("chmod 000 enforcement", "install/install.test.ts: an unreadable source directory");
  return s === null ? null : `W50-T196: ${formatSkipEntry(s)}`;
})();

/**
 * Whether this process may still write `path` after the case set its mode (W50-T199 for a mode-0555 directory, W50-T200
 * for a mode-0444 file): the PREMISE of an unwritable-destination case, asked after its own chmod. accessSync answers
 * for the account (root may write) and for Windows, whose access check reads only a file's read-only attribute, never a
 * directory's.
 */
function stillWritable(path: string): boolean {
  try {
    accessSync(path, fsConstants.W_OK);
    return true;
  } catch {
    return false;
  }
}

// runInstallFrom / runUninstallFrom — the runInstall/runUninstall pair with an explicit
// $GRUGOPS_SRC so a case can drive a synthetic kit instead of this repo.
function runInstallFrom(src: string, target: string, home: string, ...args: string[]) {
  const r = spawnSync("node", [INSTALL_JS, "--yes", ...withAgentFlags(args)], {
    encoding: "utf8",
    // spawnSync's default maxBuffer is 1 MB, and exceeding it KILLS the child and reports
    // `status: null` — an outcome indistinguishable from a crash. The D-35 DAG case legitimately
    // produces thousands of by-name refusals before the work bound trips, so the cap is raised to
    // keep a truthful exit code readable. This changes what the HARNESS can capture, never what the
    // installer does.
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: home, TARGET: target },
  });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}
function runUninstallFrom(src: string, target: string, home: string, ...args: string[]) {
  const r = spawnSync("node", [UNINSTALL_JS, ...args], {
    encoding: "utf8",
    env: { ...process.env, INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: home, TARGET: target },
  });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

describe("install.js / uninstall.js — single-installer contract (folds install.test.sh + install.two-root.test.sh)", () => {
  // ── D-08: the retired sh-vs-Node parity check, restated as a greppable skipped case ─────────
  // The old install.test.sh "Check 4" asserted install.sh tree == install.mjs tree. It is
  // intentionally retired per D-08 — there is no POSIX installer left to keep in parity. This
  // suite asserts the single installer's contract (additive/idempotent/DRY_RUN/reversible/
  // never-overwrite) instead. Its absence is NOT a regression (RESEARCH Pitfall 6).
  it.skip("D-08: sh-vs-Node byte-parity check is intentionally retired (no POSIX installer remains; not a regression)", () => {
    // Intentionally empty + skipped. The single installer's behavior is asserted by the contract
    // cases below; there is no second installer to diff against.
  });

  // ── Check 1 — idempotent zero-diff: install twice → snapshots equal (both roots) ────────────
  // (install.test.sh Check 1 + install.two-root.test.sh [5], folded.)
  it("idempotent: a second install produces ZERO diff in both $TARGET and $GRUGOPS_HOME", () => {
    const target = makeFixture();
    const home = mkTmp();

    expect(runInstall(target, home).status).toBe(0);
    const t1 = snapshot(target);
    const h1 = snapshot(home);

    expect(runInstall(target, home).status).toBe(0);
    const t2 = snapshot(target);
    const h2 = snapshot(home);

    expect(t2).toBe(t1); // $TARGET idempotent (materialized adapters + marker stable)
    expect(h2).toBe(h1); // $GRUGOPS_HOME idempotent (kit copy stable)

    // The user's CLAUDE.md keeps its own content + EXACTLY ONE grugops sentinel block (additive).
    const claude = readFileSync(join(target, "CLAUDE.md"), "utf8");
    expect(claude).toContain("My own dev instructions");
    const sentinelCount = (claude.match(/<!-- GSD:grugops-start-here -->/g) ?? []).length;
    expect(sentinelCount).toBe(1);
  });

  // ── Check 2 — DRY_RUN no-mutation: DRY_RUN=1 leaves BOTH roots byte-unchanged ───────────────
  // (install.test.sh Check 2 + install.two-root.test.sh [6], folded.)
  it("DRY_RUN: DRY_RUN=1 mutates neither $TARGET nor $GRUGOPS_HOME", () => {
    const target = makeFixture();
    const home = mkTmp();
    rmSync(home, { recursive: true, force: true }); // start with the home ABSENT (empty manifest)

    const tPre = snapshot(target);
    const hPre = snapshot(home); // "" — absent

    const r = spawnSync("node", [INSTALL_JS, "--yes", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(r.status).toBe(0);

    const tPost = snapshot(target);
    const hPost = snapshot(home);

    expect(tPost).toBe(tPre); // target byte-for-byte unchanged
    expect(hPost).toBe(hPre); // home never created
    expect(existsSync(home)).toBe(false); // DRY_RUN created neither root
  });

  // ── Check 3 — install → uninstall round-trip (reversible, never-overwrite) ──────────────────
  // (install.test.sh Check 3 + install.two-root.test.sh [11], folded.) grugops-OWNED wiring is
  // removed; the SEEDED user state plane + the frozen core + the shared kit ALL survive (D-06).
  it("uninstall round-trip: grugops-owned wiring removed; seeded user state + frozen core + shared kit survive", () => {
    const target = makeFixture();
    const home = mkTmp();

    expect(runInstall(target, home).status).toBe(0);
    expect(runUninstall(target, home).status).toBe(0);

    // REMOVED — the grugops-owned .claude adapters the installer added.
    expect(existsSync(join(target, ".claude", "agents", "grugops-orchestrator.md"))).toBe(false);
    expect(existsSync(join(target, ".claude", "skills", "grugops", "SKILL.md"))).toBe(false);

    // REMOVED — the CLAUDE.md grugops sentinel block; the user's own content SURVIVES.
    const claude = readFileSync(join(target, "CLAUDE.md"), "utf8");
    expect(claude).toContain("My own dev instructions");
    expect(claude).not.toContain("<!-- GSD:grugops-start-here -->");

    // REMOVED — the grugops-owned install marker.
    expect(existsSync(join(target, ".grugops", "install.json"))).toBe(false);

    // SURVIVES — the seeded user state plane (D-06: seeded state is user content).
    expect(existsSync(join(target, ".grugops", "factory.config.json"))).toBe(true);
    expect(existsSync(join(target, "memory-bank", "00-index.md"))).toBe(true);

    // SURVIVES — the frozen core + the user's own board at BOARD_REL (never deleted).
    const core = readFileSync(join(target, "agent-factory", "roles", "orchestrator.md"), "utf8");
    expect(core).toContain("FROZEN CORE");
    expect(readFileSync(join(target, BOARD_REL), "utf8")).toContain("user board");

    // SURVIVES — the shared kit at $GRUGOPS_HOME is never removed by uninstall (D-06).
    expect(existsSync(join(home, "agent-factory"))).toBe(true);
  });

  // ── Two-root: kit copy lands under $GRUGOPS_HOME/agent-factory (two-root [1]) ────────────────
  it("two-root: the shared kit is copied to $GRUGOPS_HOME/agent-factory", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(existsSync(join(home, "agent-factory", "roles", "orchestrator.md"))).toBe(true);
  });

  // ── Two-root: the 2 resolver adapters materialize the resolved ABSOLUTE kit path (two-root [2]) ─
  it("two-root: the resolver adapters materialize the resolved absolute kit path", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    // The published kit root is compared canonically on both sides, and its forward-slash spelling
    // is asserted separately — see canonicalPath / expectMaterializedKit above (plan 33-06).
    const agent = readFileSync(join(target, ".claude", "agents", "grugops-orchestrator.md"), "utf8");
    expect(agent).toContain("grugops:materialized-kit");
    expectMaterializedKit(agent, home);
    const skill = readFileSync(join(target, ".claude", "skills", "grugops", "SKILL.md"), "utf8");
    expect(skill).toContain("grugops:materialized-kit");
    expectMaterializedKit(skill, home);
  });

  // ── Two-root: the per-repo state plane is seeded under the v3 state root, and no pre-v3 root is created (two-root [3]) ─
  // MIGR-02 (Phase 24): the old relay's runtime handoffs dir is no longer seeded — the note-native trace replaces the
  // handoff relay. LAYOUT-01 (plan 36-02, D-17): every seeded state path lands under memory-bank/plans/, uat/ included,
  // and a fresh install creates no top-level pre-v3 state directory at all, so the handoffs dir under it cannot exist
  // either. Every path is named through install/state-layout.ts, so a state path added to the seed without a constant,
  // or a constant whose seed entry is dropped, fails here (T-36-05).
  const SEEDED_STATE_FILES = [BOARD_REL, NFR_CATALOG_REL, TRACEABILITY_REL, METRICS_REL];
  const SEEDED_STATE_DIRS = [TICKETS_REL, EPICS_REL, FEATURES_REL, SPRINTS_REL, RELEASES_REL, UAT_REL];
  const seedBytes = (rel: string): Buffer => readFileSync(join(REPO_ROOT, "agent-factory", "seed", rel));
  function expectSeededStatePlane(target: string): void {
    for (const rel of SEEDED_STATE_FILES) expect(statSync(join(target, rel)).isFile(), rel).toBe(true);
    for (const rel of SEEDED_STATE_DIRS) expect(statSync(join(target, rel)).isDirectory(), rel).toBe(true);
    // D-17: the UAT subpath is seeded through its .gitkeep, like the other trees.
    expect(statSync(join(target, UAT_REL, ".gitkeep")).isFile()).toBe(true);
    expect(existsSync(join(target, LEGACY_STATE_ROOT_REL))).toBe(false);
  }
  it("two-root: the per-repo state plane is seeded under memory-bank/plans/ and no pre-v3 state root is created (config + marker + memory-bank/; MIGR-02, LAYOUT-01)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(existsSync(join(target, ".grugops", "factory.config.json"))).toBe(true);
    expect(existsSync(join(target, ".grugops", "install.json"))).toBe(true);
    expect(existsSync(join(target, "memory-bank", "00-index.md"))).toBe(true);
    expectSeededStatePlane(target);
    // Never-overwrite at the new path: the fixture's user-owned board keeps its bytes.
    expect(readFileSync(join(target, BOARD_REL), "utf8")).toBe("user board\n");
  });

  // Edge LAYOUT-01 empty (plan 36-02): a target with no state at all, and a target holding only an empty
  // memory-bank/ directory, both receive the full memory-bank/plans/ set from ONE install.
  it("two-root: an empty target and a target holding only an empty memory-bank/ both get the full memory-bank/plans/ set from one install (LAYOUT-01)", () => {
    const bare = mkTmp();
    const withEmptyBank = mkTmp();
    mkdirSync(join(withEmptyBank, "memory-bank"));
    for (const target of [bare, withEmptyBank]) {
      expect(runInstall(target, mkTmp()).status).toBe(0);
      expectSeededStatePlane(target);
      for (const rel of SEEDED_STATE_FILES) expect(readFileSync(join(target, rel)), rel).toEqual(seedBytes(rel));
    }
  });

  // Edge LAYOUT-01 concurrency (plan 36-02): an install interrupted during seeding, run again, seeds only the
  // missing memory-bank/plans/ files and overwrites none (the existing never-overwrite seed contract, new path).
  it("two-root: a re-run after an interrupted seed restores only the missing memory-bank/plans/ files and overwrites none (LAYOUT-01)", () => {
    const target = mkTmp();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    // Stand in for an interruption: one seeded file and the uat/ tree never landed; one seeded file the user edited.
    rmSync(join(target, METRICS_REL));
    rmSync(join(target, UAT_REL), { recursive: true });
    writeFileSync(join(target, TRACEABILITY_REL), "user-edited traceability\n");
    expect(runInstall(target, home).status).toBe(0);
    expectSeededStatePlane(target);
    expect(readFileSync(join(target, METRICS_REL))).toEqual(seedBytes(METRICS_REL));
    expect(readFileSync(join(target, TRACEABILITY_REL), "utf8")).toBe("user-edited traceability\n");
  });

  // Edge LAYOUT-01 ordering (plan 36-02): the seed report lists the memory-bank/plans/ files in one deterministic
  // order (listSeedFiles sorts), so two DRY_RUN previews of one target print identical seed lines.
  it("two-root: two DRY_RUN previews of one target print identical memory-bank/plans/ seed lines (LAYOUT-01)", () => {
    const target = makeFixture();
    const home = mkTmp();
    const preview = (): string[] => {
      const r = spawnSync("node", [INSTALL_JS, "--yes", ...withAgentFlags([])], {
        encoding: "utf8",
        env: { ...process.env, ...piSubagentsEnv(), DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
      });
      expect(r.status).toBe(0);
      return (r.stdout ?? "").split("\n").filter((line) => line.includes(`${dirname(BOARD_REL)}/`));
    };
    const first = preview();
    expect(first.length).toBeGreaterThan(0);
    expect(preview()).toEqual(first);
  });

  // ── the layout marker: a fresh repository is born migrated, an existing one never is (plan 37-13, D-04) ─────────
  // The seed carries the marker at LAYOUT_MARKER_REL holding LAYOUT_MARKER_CONTENT, and the installer re-seeds a
  // missing seed file on every install (research Pitfall 1). So seedState writes the marker only when stateLayout()
  // is `fresh`: a repository that already holds planning state (a board at either root) is never switched to FAIL
  // severity by an install, whatever its board's size. Every run sets GRUGOPS_HOME and HOME to scratch directories.
  const markerRun = (target: string, kitHome: string, args: string[] = [], dryRun = false) => {
    const scratchHome = mkTmp();
    const r = spawnSync("node", [INSTALL_JS, "--yes", ...withAgentFlags(args)], {
      encoding: "utf8",
      env: {
        ...process.env, ...piSubagentsEnv(),
        INSTALL_MODE: "copy",
        GRUGOPS_SRC: REPO_ROOT,
        GRUGOPS_HOME: kitHome,
        HOME: scratchHome,
        USERPROFILE: scratchHome,
        TARGET: target,
        DRY_RUN: dryRun ? "1" : "",
      },
    });
    return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
  };
  const markerAt = (target: string): string => join(target, ...LAYOUT_MARKER_REL.split("/"));
  /** The report lines carrying `label` (report's `  <label padded to 14> <msg>` shape). */
  const labelledLines = (out: string, label: string): string[] =>
    out.split("\n").filter((l) => l.startsWith(`  ${label.padEnd(14)} `));
  /** Every report line that names the marker path. */
  const markerLines = (out: string): string[] => out.split("\n").filter((l) => l.includes(LAYOUT_MARKER_REL));
  /** The one `skipped` line a non-fresh layout prints for the marker, asserted to be exactly one. */
  function expectOneMarkerSkip(out: string): string {
    const lines = labelledLines(out, "skipped").filter((l) => l.includes(LAYOUT_MARKER_REL));
    expect(lines, out).toHaveLength(1);
    expect(lines[0]).toContain("not seeded");
    expect(lines[0]).toContain("migrated");
    expect(markerLines(out), out).toEqual(lines);
    return lines[0];
  }
  const runNode = (args: string[], cwd: string) =>
    spawnSync("node", args, { encoding: "utf8", cwd, env: { PATH: process.env.PATH ?? "" } });

  it("layout marker: a fresh install writes LAYOUT_MARKER_CONTENT, and the installed state-check (marker valid, no finding) and trace-render --check pass (D-04, SPLIT-05)", () => {
    const target = mkTmp();
    const r = markerRun(target, mkTmp());
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(existsSync(markerAt(target)), r.stdout).toBe(true);
    expect(readFileSync(markerAt(target), "utf8")).toBe(LAYOUT_MARKER_CONTENT);
    expect(labelledLines(r.stdout, "created").filter((l) => l.includes(LAYOUT_MARKER_REL)), r.stdout).toHaveLength(1);
    // The seed's keepers are present, so a keeper reported as a record would turn the check below red.
    // Plan 45-05 (BR-07): the build-request folder's keeper is seeded too, and state-check reads it as no record.
    for (const dir of [NFR_DIR_REL, TRACE_DIR_REL, ARCHIVE_REL, BUILD_REQUESTS_REL]) {
      expect(lstatSync(join(target, ...dir.split("/"), ".gitkeep")).isFile(), dir).toBe(true);
    }
    const check = runNode([join(target, "tools", "grugops", "state-check.js"), target, "--json"], target);
    expect(check.error).toBeUndefined();
    expect(check.status, check.stdout + check.stderr).toBe(0);
    const report = JSON.parse(check.stdout) as { ok: boolean; marker: string; enforced: boolean; findings: unknown[]; trace: { findings: unknown[] } };
    expect(report.marker).toBe("valid");
    expect(report.enforced).toBe(true);
    expect(report.findings).toEqual([]);
    expect(report.trace.findings).toEqual([]);
    expect(report.ok).toBe(true);
    const text = runNode([join(target, "tools", "grugops", "state-check.js"), target], target);
    expect(text.status, text.stdout + text.stderr).toBe(0);
    // The text form: report lines (MOVE-ONLY counts, the TRACE freshness line), no FINDING or WARN line, and the
    // closing "No findings." line.
    const textLines = text.stdout.trimEnd().split("\n");
    expect(textLines.at(-1), text.stdout).toBe("No findings.");
    expect(textLines.filter((l) => /^(FINDING|WARN|LAYOUT) /.test(l)), text.stdout).toEqual([]);
    const render = runNode([join(target, "tools", "grugops", "trace-render.js"), target, "--check"], target);
    expect(render.error).toBeUndefined();
    expect(render.status, render.stdout + render.stderr).toBe(0);
  });

  // Plan 45-05 (BR-07, T-45-14): a repository installed before the build-request folder existed gains the folder's
  // keeper on a re-install, and a request already in the folder is left byte for byte (seedState skips a file that
  // exists). Two targets: one with the folder removed, one where the folder holds only a request.
  it("re-install seeds the build-request folder and never overwrites a request (plan 45-05, BR-07)", () => {
    const keeperAt = (target: string): string => join(target, ...BUILD_REQUESTS_REL.split("/"), ".gitkeep");
    const requestAt = (target: string): string => join(target, ...BUILD_REQUESTS_REL.split("/"), "BR-1.md");
    const requestBytes = Buffer.from("# a request written by a user before the re-install\n\nbytes the installer must keep\n", "utf8");
    // Target 1: installed, then the whole folder removed (the shape a 3.0.0 install leaves).
    const bare = mkTmp();
    const bareHome = mkTmp();
    expect(markerRun(bare, bareHome).status).toBe(0);
    rmSync(join(bare, ...BUILD_REQUESTS_REL.split("/")), { recursive: true });
    expect(existsSync(join(bare, ...BUILD_REQUESTS_REL.split("/")))).toBe(false);
    // Target 2: installed, the folder removed, then recreated holding only BR-1.md.
    const holding = mkTmp();
    const holdingHome = mkTmp();
    expect(markerRun(holding, holdingHome).status).toBe(0);
    rmSync(join(holding, ...BUILD_REQUESTS_REL.split("/")), { recursive: true });
    mkdirSync(join(holding, ...BUILD_REQUESTS_REL.split("/")), { recursive: true });
    writeFileSync(requestAt(holding), requestBytes);
    expect(existsSync(keeperAt(holding))).toBe(false);

    const again1 = markerRun(bare, bareHome);
    expect(again1.status, again1.stdout + again1.stderr).toBe(0);
    expect(lstatSync(keeperAt(bare)).isFile(), again1.stdout).toBe(true);
    expect(readFileSync(keeperAt(bare))).toEqual(seedBytes(`${BUILD_REQUESTS_REL}/.gitkeep`));

    const again2 = markerRun(holding, holdingHome);
    expect(again2.status, again2.stdout + again2.stderr).toBe(0);
    expect(lstatSync(keeperAt(holding)).isFile(), again2.stdout).toBe(true);
    expect(readFileSync(requestAt(holding))).toEqual(requestBytes);
    // The request is never named in a write line of the report.
    expect(again2.stdout.split("\n").filter((l) => l.includes(`${BUILD_REQUESTS_REL}/BR-1.md`) && /^\s+(created|updated|overwrote)\s/.test(l)), again2.stdout).toEqual([]);
  });

  // Plan 47.1-23 (UAT gap G-47.1-1, maintainer ruling "registry yes", 2026-12-09): Workflow 05 step 3 runs the
  // installed skip-integrity checker against .grugops/test-skips.md, and a missing registry exits 2, which stops the
  // gate before any landing. The seed now carries an empty registry (header and separator, no data row). A fresh
  // install writes it, the installed checker accepts it at a skip count of 0 and refuses a skip count of 1, a re-install
  // keeps a registry a human wrote byte for byte, and a target that lost the file gets it back on the next install.
  it("a fresh install seeds an empty test skip registry that the installed checker accepts, and a re-install keeps a human's registry (plan 47.1-23, G-47.1-1)", () => {
    const registryAt = (target: string): string => join(target, ".grugops", "test-skips.md");
    const checkerAt = (target: string): string => join(target, "tools", "grugops", "skip-integrity.js");
    const seeded = seedBytes(".grugops/test-skips.md");
    // Fresh: the install writes the seed's bytes.
    const fresh = mkTmp();
    const freshHome = mkTmp();
    const first = markerRun(fresh, freshHome);
    expect(first.status, first.stdout + first.stderr).toBe(0);
    expect(lstatSync(registryAt(fresh)).isFile(), first.stdout).toBe(true);
    expect(readFileSync(registryAt(fresh))).toEqual(seeded);
    // Accepted: the installed checker finds nothing to report when the run skipped no test...
    const clean = runNode([checkerAt(fresh), registryAt(fresh), "--skip-count", "0"], fresh);
    expect(clean.error).toBeUndefined();
    expect(clean.status, clean.stdout + clean.stderr).toBe(0);
    expect(clean.stdout.trimEnd().split("\n").at(-1), clean.stdout).toBe("No findings.");
    // ...and refuses one skip, because an empty registry justifies no skip.
    const oneSkip = runNode([checkerAt(fresh), registryAt(fresh), "--skip-count", "1"], fresh);
    expect(oneSkip.error).toBeUndefined();
    expect(oneSkip.status, oneSkip.stdout + oneSkip.stderr).toBe(1);
    // Kept: a registry a human wrote survives a re-install byte for byte, and no write line names it.
    const kept = mkTmp();
    const keptHome = mkTmp();
    expect(markerRun(kept, keptHome).status).toBe(0);
    const humanBytes = Buffer.from(
      "| Test ID | Reason | Owner | Ticket/REQ | Expiry (YYYY-MM-DD) | Category |\n" +
        "|---------|--------|-------|------------|---------------------|----------|\n" +
        "| tests/net.test.ts > fetches the feed | upstream sandbox is down | Jane Doe | TKT-7 | 2099-01-31 | external-dependency |\n",
      "utf8",
    );
    writeFileSync(registryAt(kept), humanBytes);
    const again = markerRun(kept, keptHome);
    expect(again.status, again.stdout + again.stderr).toBe(0);
    expect(readFileSync(registryAt(kept))).toEqual(humanBytes);
    const writeLines = [...labelledLines(again.stdout, "created"), ...labelledLines(again.stdout, "updated"), ...labelledLines(again.stdout, "overwrote")];
    expect(writeLines.filter((l) => l.includes("test-skips.md")), again.stdout).toEqual([]);
    // Restored: a target that lost the registry gets the seed back on the next install.
    rmSync(registryAt(fresh));
    expect(existsSync(registryAt(fresh))).toBe(false);
    const restored = markerRun(fresh, freshHome);
    expect(restored.status, restored.stdout + restored.stderr).toBe(0);
    expect(readFileSync(registryAt(fresh))).toEqual(seeded);
  });

  it("layout marker: an install into a target that holds the board and no marker leaves the marker absent and prints one skipped line naming it (research Pitfall 1)", () => {
    const target = makeFixture();
    const kitHome = mkTmp();
    const r = markerRun(target, kitHome);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(existsSync(markerAt(target))).toBe(false);
    expectOneMarkerSkip(r.stdout);
    // A re-run decides the same way: the marker never arrives through a second install either.
    const again = markerRun(target, kitHome);
    expect(again.status, again.stdout + again.stderr).toBe(0);
    expect(existsSync(markerAt(target))).toBe(false);
    expectOneMarkerSkip(again.stdout);
  });

  // Plan 38-03 (2026-10-28, D-07, D-17): the pre-v3 half used to assert that a --migrate run over the pre-v3 layout
  // never writes the marker (the run then left the state where it was). The v3 state migrate now moves that state, and
  // the marker is written once, by the state migrate after its proofs, never by the seed, which finds it there.
  it("layout marker: a both layout never writes the marker, and a pre-v3 --migrate writes it only through the state migrate (T-37-21)", () => {
    const both = makeFixture();
    makePreV3StateFixture(both);
    const b = markerRun(both, mkTmp());
    expect(b.status, b.stdout + b.stderr).toBe(0);
    expect(existsSync(markerAt(both))).toBe(false);
    expectOneMarkerSkip(b.stdout);

    const preV3 = makeOldLayoutFixture();
    makePreV3StateFixture(preV3);
    const m = markerRun(preV3, mkTmp(), ["--migrate", "--backup-edited-kit"]);
    expect(m.status, m.stdout + m.stderr).toBe(0);
    expect(readFileSync(markerAt(preV3), "utf8")).toBe(`${LAYOUT_MARKER_CONTENT}\n`);
    expect(existsSync(join(preV3, LEGACY_STATE_ROOT_REL))).toBe(false);
    expect(readFileSync(join(preV3, ...PRE_V3_BOARD_REL.split("/")), "utf8")).toContain("USER PRE-V3 BOARD");
    expect(labelledLines(m.stdout, "created").filter((l) => l.includes(LAYOUT_MARKER_REL)), m.stdout).toEqual([
      `  ${"created".padEnd(14)} ${LAYOUT_MARKER_REL} (${LAYOUT_MARKER_CONTENT})`,
    ]);
    expect(labelledLines(m.stdout, "skipped").filter((l) => l.includes(LAYOUT_MARKER_REL)), m.stdout).toEqual([
      `  ${"skipped".padEnd(14)} ${LAYOUT_MARKER_REL} (target already has it)`,
    ]);
  });

  it("layout marker: a second install over a fresh-installed target changes no seed byte (never-overwrite)", () => {
    const target = mkTmp();
    const kitHome = mkTmp();
    expect(markerRun(target, kitHome).status).toBe(0);
    const before = snapshot(join(target, "memory-bank"));
    expect(before).toContain(LAYOUT_MARKER_REL.slice("memory-bank/".length));
    const again = markerRun(target, kitHome);
    expect(again.status, again.stdout + again.stderr).toBe(0);
    expect(snapshot(join(target, "memory-bank"))).toBe(before);
    const seededAgain = again.stdout.split("\n").filter((l) => /^ {2}(created|would-add)\s/.test(l) && l.includes("memory-bank/"));
    expect(seededAgain, again.stdout).toEqual([]);
    const lines = markerLines(again.stdout);
    expect(lines, again.stdout).toEqual([`  ${"skipped".padEnd(14)} ${LAYOUT_MARKER_REL} (target already has it)`]);
    expect(readFileSync(markerAt(target), "utf8")).toBe(LAYOUT_MARKER_CONTENT);
  });

  it("layout marker: the seed trace index is byte-identical to what the committed trace-render runnable writes for an empty repository (SPLIT-03)", () => {
    const repo = mkTmp();
    mkdirSync(join(repo, ...STATE_ROOT_REL.split("/")), { recursive: true });
    const render = runNode([join(REPO_ROOT, "scripts", "runnable-ref", "trace-render.js"), repo], repo);
    expect(render.error).toBeUndefined();
    expect(render.status, render.stdout + render.stderr).toBe(0);
    const written = join(repo, ...TRACEABILITY_REL.split("/"));
    expect(lstatSync(written).isFile()).toBe(true);
    expect(readFileSync(written)).toEqual(seedBytes(TRACEABILITY_REL));
  });

  it("layout marker: DRY_RUN previews the decision the real run makes, and writes nothing", () => {
    // A fresh target: the preview would add the marker, the real run creates it.
    const fresh = mkTmp();
    const preview = markerRun(fresh, mkTmp(), [], true);
    expect(preview.status, preview.stdout + preview.stderr).toBe(0);
    expect(labelledLines(preview.stdout, "would-add").filter((l) => l.includes(LAYOUT_MARKER_REL)), preview.stdout).toHaveLength(1);
    expect(existsSync(markerAt(fresh))).toBe(false);
    expect(snapshot(fresh)).toBe("");
    // A target with a board: the preview prints the same skipped line the real run prints.
    const current = makeFixture();
    const before = snapshot(current);
    const dry = markerRun(current, mkTmp(), [], true);
    expect(dry.status, dry.stdout + dry.stderr).toBe(0);
    const dryLine = expectOneMarkerSkip(dry.stdout);
    expect(snapshot(current)).toBe(before);
    const real = markerRun(current, mkTmp());
    expect(real.status, real.stdout + real.stderr).toBe(0);
    expect(expectOneMarkerSkip(real.stdout)).toBe(dryLine);
  });

  // ── never-overwrite: a pre-existing seeded file is left byte-untouched (two-root [4], D-04) ──
  it("never-overwrite: a pre-existing .grugops/factory.config.json survives the install (D-04)", () => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".grugops"), { recursive: true });
    // THE SENTINEL IS VALID JSON (29.2-01). It used to be a bare token, which was fine when nothing
    // read this file during an install. The adapter render now hands the target's own configuration
    // to the mirrored generator, and a present-but-unparseable configuration is a NAMED REFUSAL by
    // design (D-03) — "a user who edited that file meant something by it" — so a garbage body would
    // make this case assert the refusal path rather than the never-overwrite contract it is for.
    // The contract asserted is unchanged: the exact bytes present before the run are present after.
    writeFileSync(
      join(target, ".grugops", "factory.config.json"),
      '{ "_sentinel": "SENTINEL-USER-CONFIG-DO-NOT-CLOBBER" }\n',
    );
    const preConfig = readFileSync(join(target, ".grugops", "factory.config.json"), "utf8");
    expect(runInstall(target, home).status).toBe(0);
    expect(readFileSync(join(target, ".grugops", "factory.config.json"), "utf8")).toBe(preConfig);
    expect(readFileSync(join(target, ".grugops", "factory.config.json"), "utf8")).toContain("SENTINEL-USER-CONFIG-DO-NOT-CLOBBER");
  });

  // ── RETIRED CONFIGURATION KEY: report, never rewrite (Phase 30, D-05 / T-30-22) ───────────────
  //
  // The threat this pins is the installer editing a user's declared intent. The assertion is
  // therefore made from the OUTSIDE, on bytes: the configuration file is captured before the run
  // and compared after it. A test that only checked for the printed line would pass over a run that
  // printed the line AND rewrote the file.
  it("retired key: a target carrying `autonomy` is REPORTED by name and its config is left byte-identical", () => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".grugops"), { recursive: true });
    const cfgPath = join(target, ".grugops", "factory.config.json");
    const body = '{\n  "mode": "lean",\n  "cadence": "kanban",\n  "autonomy": "pr"\n}\n';
    writeFileSync(cfgPath, body);
    const pre = readFileSync(cfgPath);

    const r = runInstall(target, home);
    expect(r.status).toBe(0);

    // The report names the key, the file, and where the translation lives.
    expect(r.stdout).toContain("retired-key");
    expect(r.stdout).toContain('carries the retired "autonomy" key');
    expect(r.stdout).toContain("agent-factory/config/factory.config.md");
    expect(r.stdout).toContain("left the file untouched");

    // …and the file itself did not move one byte.
    expect(readFileSync(cfgPath).equals(pre)).toBe(true);
    expect(readFileSync(cfgPath, "utf8")).toBe(body);
  });

  it("retired key: a target whose config carries NO retired key produces no retired-key line", () => {
    // The negative control. Without it the case above could pass against an installer that printed
    // the line unconditionally, which would make the report meaningless.
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".grugops"), { recursive: true });
    writeFileSync(
      join(target, ".grugops", "factory.config.json"),
      '{ "mode": "lean", "cadence": "kanban" }\n',
    );
    const r = runInstall(target, home);
    expect(r.status).toBe(0);
    expect(r.stdout).not.toContain("retired-key");
  });

  it("retired key: an UNPARSEABLE config says the check was NOT performed, never nothing", () => {
    // A silent skip is indistinguishable from a clean result. The installer must say which of the
    // two happened, because a no-fabrication contract forbids a run implying a check it skipped.
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".grugops"), { recursive: true });
    const cfgPath = join(target, ".grugops", "factory.config.json");
    writeFileSync(cfgPath, "{ this is not json\n");
    const pre = readFileSync(cfgPath);
    const r = runInstall(target, home);
    expect(r.stdout).toContain("retired-key check");
    expect(r.stdout).toMatch(/NOT performed/);
    expect(readFileSync(cfgPath).equals(pre)).toBe(true);
  });

  // (Plan 47.1-06, DLV-02, 47.1 D-12, D-29) The retired key one level down: `checkpoints.open_pr`. Every install seeded
  // before phase 47.1 carries `"open_pr": "block"`. The installer prints the validator's own sentence, taken from
  // install/delivery.ts, and the same two guarantees as the `autonomy` case hold: the file keeps its bytes, and the exit
  // code is the one the same install gives without the key (threat T-47.1-16).
  it("retired key: a target carrying `checkpoints.open_pr` hears the validator's words, keeps its exit code and its bytes (47.1-06)", () => {
    const run = (checkpoints: Record<string, string>) => {
      const target = makeFixture();
      const home = mkTmp();
      mkdirSync(join(target, ".grugops"), { recursive: true });
      const cfgPath = join(target, ".grugops", "factory.config.json");
      const body = JSON.stringify({ mode: "lean", cadence: "kanban", checkpoints }, null, 2) + "\n";
      writeFileSync(cfgPath, body);
      const pre = readFileSync(cfgPath);
      const r = runInstall(target, home);
      return { r, cfgPath, pre, body };
    };
    const withKey = run({ commit_to_branch: "block", open_pr: "block" });
    const without = run({ commit_to_branch: "block" });

    const lines = withKey.r.stdout.split("\n").filter((l) => l.includes("retired-key"));
    const keyLine = lines.find((l) => l.includes(DELIVERY_OPEN_PR_RETIRED));
    expect(keyLine, withKey.r.stdout).toBeDefined();
    expect(keyLine).toContain(withKey.cfgPath);
    expect(withKey.r.stdout).toContain("This installer left the file untouched. Edit it yourself.");
    // one report for the key, never also the top-level `autonomy` line
    expect(lines.filter((l) => l.includes("checkpoints.open_pr"))).toHaveLength(1);
    expect(withKey.r.stdout).not.toContain('carries the retired "autonomy" key');

    // the same exit code as the same install without the key
    expect(withKey.r.status).toBe(without.r.status);
    expect(without.r.stdout).not.toContain("retired-key");

    // the file did not move one byte
    expect(readFileSync(withKey.cfgPath).equals(withKey.pre)).toBe(true);
    expect(readFileSync(withKey.cfgPath, "utf8")).toBe(withKey.body);
  });

  it("retired key: a `checkpoints` value that is not an object gives no open_pr report (47.1-06)", () => {
    // The validator refuses that shape; the installer reads only an object, so it neither crashes nor invents a key.
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".grugops"), { recursive: true });
    const cfgPath = join(target, ".grugops", "factory.config.json");
    writeFileSync(cfgPath, '{ "mode": "lean", "cadence": "kanban", "checkpoints": ["open_pr"] }\n');
    const pre = readFileSync(cfgPath);
    const r = runInstall(target, home);
    expect(r.stdout).not.toContain("checkpoints.open_pr");
    expect(readFileSync(cfgPath).equals(pre)).toBe(true);
  });

  // ── A `risk` pin in consult.lenses.pin: a counted verify, never a rewrite (plan 47-24, GAP-47-15-R07, CON-07) ─
  //
  // A host used to accept a config that makes the risk lens always-on; only the structure validator refused it. The
  // installer now prints the validator's own CON-07 line as a counted verify item and ends INCOMPLETE (exit 3), on a
  // plain run and a --dry-run alike. The config's bytes are compared across the run, because the threat beside the
  // missing line is an installer that "fixes" the user's declared intent.
  const RISK_PIN_LINE =
    '.grugops/factory.config.json: consult.lenses.pin names "risk", which can never be pinned: the risk lens joins ' +
    "only when the routing pass says the question calls for it (CON-07)";
  const riskPinTarget = (body: string): { target: string; home: string; cfgPath: string; pre: Buffer } => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".grugops"), { recursive: true });
    const cfgPath = join(target, ".grugops", "factory.config.json");
    writeFileSync(cfgPath, body);
    return { target, home, cfgPath, pre: readFileSync(cfgPath) };
  };
  const RISK_PIN_BODY = '{\n  "consult": { "mode": "panel", "lenses": { "pin": ["finance", "risk"] } }\n}\n';

  it("risk pin: a plain run prints the CON-07 line as a verify item, exits 3 and leaves the config byte-identical", () => {
    const { target, home, cfgPath, pre } = riskPinTarget(RISK_PIN_BODY);
    const r = runInstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(3);
    const lines = r.stdout.split("\n").filter((l) => l.includes("(CON-07)"));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^ {2}verify {9}/);
    expect(lines[0]).toContain(RISK_PIN_LINE);
    expect(r.stdout).toContain("== install INCOMPLETE");
    expect(readFileSync(cfgPath).equals(pre)).toBe(true);
  });

  it("risk pin: a --dry-run prints the same verify line, exits 3 and leaves the config byte-identical", () => {
    const { target, home, cfgPath, pre } = riskPinTarget(RISK_PIN_BODY);
    const r = runInstall(target, home, "--dry-run");
    expect(r.status, r.stdout + r.stderr).toBe(3);
    const lines = r.stdout.split("\n").filter((l) => l.includes("(CON-07)"));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^ {2}verify {9}/);
    expect(lines[0]).toContain(RISK_PIN_LINE);
    expect(r.stdout).toContain("DRY_RUN");
    expect(readFileSync(cfgPath).equals(pre)).toBe(true);
  });

  it("risk pin: a pin without risk, and a config with no consult, give no CON-07 line and exit 0", () => {
    // The negative control: without it the cases above could pass against an installer that printed the line always.
    for (const body of ['{ "consult": { "mode": "panel", "lenses": { "pin": ["finance"] } } }\n', '{ "mode": "lean" }\n']) {
      const { target, home, cfgPath, pre } = riskPinTarget(body);
      const r = runInstall(target, home);
      expect(r.status, r.stdout + r.stderr).toBe(0);
      expect(r.stdout).not.toContain("(CON-07)");
      expect(readFileSync(cfgPath).equals(pre)).toBe(true);
    }
  });

  // ── copy-default: a default install (no INSTALL_MODE override) leaves NO symlinks (two-root [7], D-05) ─
  it("copy-default: a default install creates no symlinks in either root (copy is the default, D-05)", () => {
    const target = makeFixture();
    const home = mkTmp();
    // Intentionally NO INSTALL_MODE override — prove the new default is copy.
    const r = spawnSync("node", [INSTALL_JS, "--yes", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(r.status).toBe(0);
    const hasSymlink = (dir: string): boolean => {
      const stack = [dir];
      while (stack.length) {
        const cur = stack.pop()!;
        for (const ent of readdirSync(cur, { withFileTypes: true })) {
          const abs = join(cur, ent.name);
          if (ent.isSymbolicLink()) return true;
          if (ent.isDirectory()) stack.push(abs);
        }
      }
      return false;
    };
    expect(hasSymlink(target)).toBe(false);
    expect(hasSymlink(home)).toBe(false);
  });

  // ── INSTALL-03: --target from an arbitrary CWD lands adapters in the named target (two-root [8]) ─
  it("--target: an install run from an unrelated CWD lands adapters in the named target", () => {
    const target = mkTmp();
    // give the named target a fixture shape
    mkdirSync(join(target, "agent-factory", "roles"), { recursive: true });
    writeFileSync(join(target, "agent-factory", "roles", "orchestrator.md"), "FROZEN CORE\n");
    const home = mkTmp();
    const elsewhere = mkTmp();
    const r = spawnSync("node", [INSTALL_JS, "--target", target, "--yes", ...ALL_AGENT_FLAGS], {
      cwd: elsewhere,
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home },
    });
    expect(r.status).toBe(0);
    expect(existsSync(join(target, ".claude", "agents", "grugops-orchestrator.md"))).toBe(true);
  });

  // ── D-07 self-checkout guard: refuse-by-default; --allow-self overrides (two-root [10]) ──────
  it("D-07 self-checkout guard: refuses a source-shaped target by default; --allow-self overrides", () => {
    // Build a THROWAWAY clone-shaped fixture that trips the source-marker predicate WITHOUT being
    // the real repo. NEVER point at REPO_ROOT.
    // CR-04: the planted marker was `install/install.sh` until the pair was corrected — a file
    // deleted in f9dab9f with the POSIX installer, so this fixture asserted a marker half that
    // could not fire and the case passed on the path-equality half alone (TARGET === GRUGOPS_SRC
    // here). D-37 goes further: the plant is now DERIVED from the imported SOURCE_MARKERS set, so
    // it cannot go stale against the guard the way the literal did. The marker half itself gets its
    // own cases below, on targets that are NOT the source root.
    //
    // D-16 (29.2): THIS CASE IS ALSO THE PIN FOR "THE KIT'S OWN COMMITTED ADAPTERS STAY `inherit`".
    // Phase 29.1 D-04 fixed the kit's seventeen committed adapters at `model: inherit`, and phase
    // 29.2 gave the installer a render that resolves a TARGET's models block into the adapters it
    // lays down. The thing that keeps those two facts from colliding is THIS guard: install refuses
    // a source-shaped target BEFORE any render happens, so a models block in a target configuration
    // can never be rendered into the kit's own committed adapters through this path. The fixture
    // below therefore carries a models block as well as the source markers.
    const fake = mkTmp();
    plantSourceMarkers(fake, "fake");
    mkdirSync(join(fake, ".grugops"), { recursive: true });
    writeFileSync(join(fake, ".grugops", "factory.config.json"), '{"models":{"preset":"tiered"}}\n');
    const home = mkTmp();

    // (a) refuse by default — installing INTO the clone must exit nonzero and name --allow-self.
    const refused = spawnSync("node", [INSTALL_JS, "--yes", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), GRUGOPS_SRC: fake, GRUGOPS_HOME: home, TARGET: fake },
    });
    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain("--allow-self");
    // D-16: the refusal fired BEFORE any render — nothing was written into the source-shaped target
    // and the run never reached the adapter class at all.
    expect(`the refused run rendered adapters: ${refused.stdout?.includes("-- adapters --") ?? false}`).toBe(
      "the refused run rendered adapters: false",
    );
    expect(`the refused run materialized anything: ${(refused.stdout ?? "").includes("materialized")}`).toBe(
      "the refused run materialized anything: false",
    );
    expect(existsSync(join(fake, ".claude", "agents"))).toBe(false);

    // (b) --allow-self overrides — the same invocation PROCEEDS PAST THE GUARD.
    const allowed = spawnSync("node", [INSTALL_JS, "--yes", "--allow-self", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), GRUGOPS_SRC: fake, GRUGOPS_HOME: mkTmp(), TARGET: fake },
    });
    // WHAT THIS ARM PINS IS THE GUARD, NOT COMPLETENESS (27-21, WR-01). The throwaway fixture is a
    // source-SHAPED stub: it carries the two source markers and nothing else, so it has no
    // .claude/agents and no .claude/skills and the run is legitimately INCOMPLETE (exit 3) for a
    // reason that has nothing to do with the guard. Before the exit code was conditional this
    // asserted 0, which passed only because 0 was returned unconditionally — the assertion never
    // distinguished "the guard let it through" from "the install finished". It does now:
    //   - status 3, NOT 1  → the guard did not refuse (1 is the refusal code),
    //   - no --allow-self hint on stderr → the refusal message was not printed,
    //   - the banner tail was reached → the run got all the way through the install classes.
    // The fixture is left exactly as written; only the assertion is made honest about it.
    //
    // D-16'S FLAGGED ITEM, RECORDED RATHER THAN FABRICATED (R-4, 29.2). `--allow-self` is a
    // deliberate reach-around: it bypasses the guard by design. `--allow-self --target <the real
    // checkout>` is a USER ACTION outside any test's reach — this suite never points a binary at
    // REPO_ROOT, and a case that pretended to prove the arm safe would be a false claim in the file
    // whose job is true ones. So NO assertion below claims that arm is proven. What actually
    // catches a moved committed adapter is the CI backstop, and it is named here so a future reader
    // does not have to reconstruct it: `npm run freshness:adapters` (pinned to the zero-config
    // resolution by 29.1 D-04, so a committed adapter that stopped saying `inherit` reds it) together
    // with the `guard_model_assignment` foundation guard. Neither is weakened by this phase.
    expect(allowed.status).toBe(3);
    expect(allowed.status).not.toBe(1);
    expect(allowed.stderr ?? "").not.toContain("--allow-self");
    expect(allowed.stdout ?? "").toContain("install INCOMPLETE");
  });

  // ── CR-04: the SAME self-checkout guard on the UNINSTALLER — the refusal install/README.md's ──
  // exit-code table publishes for BOTH binaries. Before this guard existed, uninstall.js had no
  // exit-1 path at all (only 2 for bad usage and 3 for incomplete), and pointing it at a grugops
  // checkout removed the kit's own 17 committed adapters and 7 committed skills under
  // `== uninstall complete ==` and exit 0 — isProtected() covers agent-factory/, the pre-v3 state
  // root, .planning/, .grugops/, docs/ and src/, but not .claude/, which is where they live.
  it("CR-04 self-checkout guard: uninstall.js refuses a source-shaped target (exit 1, nothing removed); --allow-self overrides", () => {
    // A THROWAWAY source-shaped stub — NEVER REPO_ROOT. Carries the source markers (derived from
    // the imported set, D-37) so it reads as a checkout, and is passed as BOTH src and target so
    // the path-equality half fires too.
    const fake = mkTmp();
    plantSourceMarkers(fake, "fake");
    // Plant the shapes the reproduction destroyed, so "nothing was removed" is a claim with
    // something behind it rather than a snapshot of an empty tree.
    mkdirSync(join(fake, ".claude", "agents"), { recursive: true });
    mkdirSync(join(fake, ".claude", "skills", "grugops"), { recursive: true });
    writeFileSync(join(fake, ".claude", "agents", "grugops-orchestrator.md"), "COMMITTED KIT ADAPTER\n");
    writeFileSync(join(fake, ".claude", "skills", "grugops", "SKILL.md"), "COMMITTED KIT SKILL\n");
    const before = snapshot(fake);

    // (a) refuse by default — exit 1 exactly (the code the README's refusal row publishes), the
    //     refusal names the override on stderr, and the target is BYTE-IDENTICAL afterwards.
    const refused = runUninstallFrom(fake, fake, mkTmp());
    expect(refused.status).toBe(1);
    expect(refused.stderr).toContain("--allow-self");
    expect(refused.stderr).toContain("refusing");
    // Nothing on stdout: a refused run never reaches the banner, so there is no completion line
    // for a script to misread (the reproduced defect printed "== uninstall complete ==").
    expect(refused.stdout).toBe("");
    expect(snapshot(fake)).toBe(before);
    expect(existsSync(join(fake, ".claude", "agents", "grugops-orchestrator.md"))).toBe(true);
    expect(existsSync(join(fake, ".claude", "skills", "grugops", "SKILL.md"))).toBe(true);

    // (b) --allow-self overrides — the flag REACHES the argument loop and the run PROCEEDS PAST
    //     THE GUARD. WHAT THIS ARM PINS IS THE GUARD, NOT COMPLETENESS — the installer arm's
    //     hard-won lesson (27-21, WR-01), applied here rather than re-learned. The assertions are
    //     deliberately guard-shaped and NOT `toBe(0)`: a success code would couple this arm to
    //     whatever the throwaway stub happens to make the removal sequence conclude, which has
    //     nothing to do with whether the override worked.
    //       - status is NOT 1  → the guard did not refuse (1 is the refusal code),
    //       - status is NOT 2  → the flag was recognised, not rejected as an unknown argument.
    //                            This is the load-bearing one: uninstall.js exits 2 on ANY
    //                            unparsed argument, so an override missing from the loop would be
    //                            rejected as bad usage before the guard it overrides ever ran,
    //       - no refusal on stderr → the refusal message was not printed,
    //       - the run banner was reached → it got into the removal sequence.
    const allowed = runUninstallFrom(fake, fake, mkTmp(), "--allow-self");
    expect(allowed.status).not.toBe(1);
    expect(allowed.status).not.toBe(2);
    expect(allowed.stderr).not.toContain("refusing");
    expect(allowed.stdout).toContain("== grugops uninstall ==");
  });

  // ── CR-04, the MARKER half — the direction the path-equality half cannot cover, and the one the ─
  // dead `install/install.sh` marker made unreachable. The target is NOT the source root (a second
  // checkout, named by --target from a first), but it carries the SOURCE_MARKERS set, so it must
  // still be refused.
  it("CR-04 marker half: a NON-source-root target carrying the source markers is refused (exit 1)", () => {
    const src = makeSyntheticSrc(); // a real, readable kit source — NOT the target
    const marked = mkTmp();
    plantSourceMarkers(marked, "second-checkout");
    const before = snapshot(marked);

    const r = runUninstallFrom(src, marked, mkTmp());
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("--allow-self");
    expect(snapshot(marked)).toBe(before);

    // Prove the refusal is the PAIR, not either half alone: agent-factory/VERSION on its own is a
    // shape an ordinary repo legitimately has (install/README.md §1's minimal path tells users to
    // copy agent-factory/ into their own repo), so refusing on it would break a real reversal.
    const halfOnly = mkTmp();
    plantSourceMarkers(halfOnly, "users-own-copy", "agent-factory/VERSION");
    const half = runUninstallFrom(src, halfOnly, mkTmp());
    expect(half.status).not.toBe(1);
    expect(half.stderr).not.toContain("refusing");
  });

  // ── D-37 / WR-02: THE FORCING FUNCTION. Read-only, over the REAL repository, NO fixture. ──────
  //
  // This is the case whose ABSENCE is WR-02. Every other assertion about the self-checkout guard in
  // this file — all three above — manufactures its own stub, so each one asserts something about
  // the PREDICATE over a FIXTURE and every one of them stays green when the real file moves. That
  // is precisely how a marker naming `install/install.sh` survived about a hundred commits after
  // f9dab9f deleted it (D-09): the guard's condition could not fire, and nothing anywhere asked
  // whether the file it named was real. Round 3 corrected the literal and added no forcing
  // function, which is the same defect one rename away.
  //
  // So: walk the IMPORTED constant over the ACTUAL repo root and require every entry to be there.
  // Importing rather than restating is load-bearing — a restated copy would pass while the guard
  // pointed at a ghost, which is the bug. The LENGTH is asserted as a number alongside the loop,
  // per this repository's derive-the-set-assert-the-count rule: an empty or shortened set makes the
  // `every`-shaped loop vacuously green, so the count is what catches a member silently dropped.
  //
  // Nothing here writes, and REPO_ROOT is never passed to a binary as a target — this case reads.
  it("SOURCE_MARKERS: every marker EXISTS in the real repository, and the set is exactly two (D-37, WR-02)", () => {
    for (const rel of SOURCE_MARKERS) {
      // Interpolated so a failure NAMES the missing marker instead of reporting `false !== true`.
      expect(`${rel}: ${existsSync(join(REPO_ROOT, ...rel.split("/")))}`).toBe(`${rel}: true`);
    }
    // The count, as a number — a dropped member fails HERE even when the loop above is vacuous.
    expect(SOURCE_MARKERS.length).toBe(2);
    // And the predicate itself, over the real checkout it exists to recognise.
    expect(hasSourceMarkers(REPO_ROOT)).toBe(true);
  });

  // ── D-37: the marker half is the SHARED predicate, and BOTH binaries answer it identically ────
  //
  // Until D-37 each binary carried its own byte-identical copy of the marker strings. The pair is
  // now one imported predicate, so this case pins the consequence: a throwaway carrying ONLY the
  // markers (no path equality with the source root) is refused with exit 1 by install.js AND by
  // uninstall.js, and a throwaway carrying exactly ONE marker is refused by neither.
  //
  // The negative half loops over EVERY member rather than testing one, which also pins that the
  // membership test is order-independent: no single entry can decide the answer, whichever it is.
  it("D-37: the shared marker predicate refuses BOTH binaries on the full set, and neither on a half", () => {
    const src = makeSyntheticSrc(); // a real, readable kit source — never the target

    // (a) the FULL set on a target that is NOT the source root → both binaries refuse with 1.
    const marked = mkTmp();
    plantSourceMarkers(marked, "marker-only");
    const before = snapshot(marked);

    const inst = spawnSync("node", [INSTALL_JS, "--yes", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: mkTmp(), TARGET: marked },
    });
    expect(`install.js: ${inst.status}`).toBe("install.js: 1");
    expect(inst.stderr).toContain("--allow-self");

    const unin = runUninstallFrom(src, marked, mkTmp());
    expect(`uninstall.js: ${unin.status}`).toBe("uninstall.js: 1");
    expect(unin.stderr).toContain("--allow-self");

    // Neither refusal touched the target — a refused run changes nothing, in either direction.
    expect(snapshot(marked)).toBe(before);

    // (b) EXACTLY ONE marker, for every member in turn → neither binary refuses on the marker half.
    for (const only of SOURCE_MARKERS) {
      const halfOnly = mkTmp();
      plantSourceMarkers(halfOnly, "half", only);
      expect(hasSourceMarkers(halfOnly)).toBe(false);

      const i = spawnSync("node", [INSTALL_JS, "--yes", ...ALL_AGENT_FLAGS], {
        encoding: "utf8",
        env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: mkTmp(), TARGET: halfOnly },
      });
      expect(`install.js/${only}: ${i.status === 1}`).toBe(`install.js/${only}: false`);
      expect(i.stderr ?? "").not.toContain("--allow-self");

      const u = runUninstallFrom(src, halfOnly, mkTmp());
      expect(`uninstall.js/${only}: ${u.status === 1}`).toBe(`uninstall.js/${only}: false`);
      expect(u.stderr ?? "").not.toContain("refusing");
    }
  }, 60_000);

  // ── CR-04 NEGATIVE CONTROL — without this, the guard could be satisfied by refusing everything. ─
  // A normal installed repository must uninstall exactly as it did before the guard landed: same
  // exit code, adapters and skills actually removed, user content preserved.
  it("CR-04 negative control: a normal installed target is NOT refused and still uninstalls (exit 0)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(existsSync(join(target, ".claude", "agents"))).toBe(true);

    const r = runUninstall(target, home);
    // The previous exit code, unchanged — the guard buys safety without breaking the reversal.
    expect(r.status).toBe(0);
    expect(r.stderr).not.toContain("refusing");
    expect(r.stdout).toContain("== uninstall complete ==");
    // The reversal still happened...
    expect(existsSync(join(target, ".claude", "agents"))).toBe(false);
    expect(existsSync(join(target, ".claude", "skills"))).toBe(false);
    // ...and the user's own content is untouched, as always.
    expect(existsSync(join(target, "agent-factory", "roles", "orchestrator.md"))).toBe(true);
    expect(existsSync(join(target, BOARD_REL))).toBe(true);
    expect(readFileSync(join(target, "CLAUDE.md"), "utf8")).toContain("must be preserved");
  });

  // ── never-delete: uninstall preserves a USER-owned AGENTS.md symlink (install.test.sh Check 5, CR-01) ─
  it("never-delete: uninstall preserves a user-owned AGENTS.md symlink, and a grugops-source one it has no install record of", (ctx) => {
    // Both links are staged through the D-16 helper, not `spawnSync("ln", ["-s", …])`: on
    // windows-latest run 35394268365 the MSYS `ln` in PATH exited 0 and left a COPY, so
    // `isSymbolicLink()` read false over a fixture the case never had. `symlinkSync` either stages
    // the link or is refused by name (EPERM for want of SeCreateSymbolicLink); a refusal prints one
    // counted SKIPPED row and the case returns — never a pass over a copy. No host branch.
    const POSITION = "install/install.test.ts: never-delete user-owned AGENTS.md symlink";
    const PINNED_BY =
      "the never-delete cases over REGULAR user files beside this one (the link-specific half is unmeasured on this host)";

    // user-owned symlink into the user's own content → must survive uninstall
    const userT = makeFixture();
    writeFileSync(join(userT, "my-real-agents.md"), "USER-OWNED AGENTS — uninstall must never delete this.\n");
    const skippedUser = stageSymlinkOrSkip("my-real-agents.md", join(userT, "AGENTS.md"), "symlink AGENTS.md (user-owned)", POSITION);
    if (skippedUser !== null) {
      ctx.skip(`W50-T193: ${skipLine(skippedUser, PINNED_BY)}`);
    }
    // PREMISE: the link exists as a link, or the assertions below measure a regular file.
    expect(lstatSync(join(userT, "AGENTS.md")).isSymbolicLink(), "PREMISE: the user-owned link was not staged").toBe(true);
    expect(runUninstall(userT, mkTmp()).status).toBe(0);
    expect(lstatSync(join(userT, "AGENTS.md")).isSymbolicLink()).toBe(true);
    expect(readFileSync(join(userT, "AGENTS.md"), "utf8")).toContain("USER-OWNED AGENTS");

    // A link to the grugops source in a target grugops was never installed into is NOT install's:
    // there is no install record of it (plan 33.1-28, brief DC-2), so it survives. The removal of the
    // link install itself made is covered by the "file ownership" and uninstall-removal cases.
    const grugT = makeFixture();
    const skippedGrug = stageSymlinkOrSkip(join(REPO_ROOT, "AGENTS.md"), join(grugT, "AGENTS.md"), "symlink AGENTS.md (grugops-source)", POSITION);
    if (skippedGrug !== null) {
      ctx.skip(`W50-T193: ${skipLine(skippedGrug, PINNED_BY)}`);
    }
    expect(lstatSync(join(grugT, "AGENTS.md")).isSymbolicLink(), "PREMISE: the grugops-source link was not staged").toBe(true);
    expect(runUninstall(grugT, mkTmp()).status).toBe(0);
    expect(lstatSync(join(grugT, "AGENTS.md"), { throwIfNoEntry: false })?.isSymbolicLink(), "a never-installed target's AGENTS.md link was removed").toBe(true);
  });

  // ── distinct Copilot sentinel: the Copilot block round-trips on its own sentinel (install.test.sh Check 6, WR-05) ─
  it("WR-05: the Copilot pointer uses a distinct sentinel; round-trips without touching user content", () => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".github"), { recursive: true });
    writeFileSync(join(target, ".github", "copilot-instructions.md"), "# Copilot Instructions\n\nUser-owned Copilot guidance — must be preserved.\n");

    expect(runInstall(target, home).status).toBe(0);
    const after = readFileSync(join(target, ".github", "copilot-instructions.md"), "utf8");
    const copilotSentinels = (after.match(/<!-- GSD:grugops-copilot-start-here -->/g) ?? []).length;
    const claudeSentinelLines = after.split("\n").filter((l) => l === "<!-- GSD:grugops-start-here -->").length;
    expect(copilotSentinels).toBe(1); // exactly one Copilot block added
    expect(claudeSentinelLines).toBe(0); // no CLAUDE.md sentinel collision

    expect(runUninstall(target, home).status).toBe(0);
    const reverted = readFileSync(join(target, ".github", "copilot-instructions.md"), "utf8");
    expect(reverted).toContain("User-owned Copilot guidance");
    expect(reverted).not.toContain("GSD:grugops-copilot-start-here");
  });

  // ── doctor exit-code matrix (install.test.sh Checks 7/8/10) ──────────────────────────────────
  it("doctor: a good split install → --check exits 0 (ALL CHECKS PASSED)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const doc = spawnSync("node", [INSTALL_JS, "--check"], {
      encoding: "utf8",
      env: { ...process.env, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(doc.status).toBe(0);
    expect(doc.stdout).toContain("ALL CHECKS PASSED");
  });

  it("doctor: a missing kit → --check FAILS naming the kit + its referencing file", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    rmSync(join(home, "agent-factory"), { recursive: true, force: true });
    const doc = spawnSync("node", [INSTALL_JS, "--check"], {
      encoding: "utf8",
      env: { ...process.env, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(doc.status).not.toBe(0);
    expect(doc.stdout).toContain("agent-factory");
    expect(doc.stdout).toContain("referenced by");
  });

  it("doctor: WARN-only exits 0 bare but nonzero under --strict (kit-version skew)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    writeFileSync(join(home, "agent-factory", "VERSION"), "9.9.9-skew\n"); // induce a WARN
    const bare = spawnSync("node", [INSTALL_JS, "--check"], {
      encoding: "utf8",
      env: { ...process.env, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(bare.status).toBe(0);
    expect(bare.stdout).toMatch(/WARN/i);
    const strict = spawnSync("node", [INSTALL_JS, "--check", "--strict"], {
      encoding: "utf8",
      env: { ...process.env, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(strict.status).not.toBe(0);
  });

  // ── doctor read-only (install.test.sh Check 12, T-09-02) ────────────────────────────────────
  it("doctor: a double --check is read-only (target snapshot unchanged)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const pre = snapshot(target);
    for (let i = 0; i < 2; i++) {
      spawnSync("node", [INSTALL_JS, "--check"], {
        encoding: "utf8",
        env: { ...process.env, GRUGOPS_HOME: home, TARGET: target },
      });
    }
    expect(snapshot(target)).toBe(pre);
  });

  // ─────────────────────────────────────────────────────────────────────────────────────────────
  // THE STALENESS VERDICT (29.2 plan 02, D-09 / D-10). `--check` can now say that a configuration
  // edit has not reached the adapters yet.
  //
  // It renders from GRUGOPS_SRC (R-3), because the remedy the finding names is a re-run of install
  // FROM THIS CHECKOUT — so the question the comparison answers is "would that re-run change this
  // file?", which is a checkout question and not a kit-home one. It compares WHOLE FILES: no
  // frontmatter is parsed anywhere in the doctor, and the render is put through the same transform
  // an install would apply, so the two sides are like-for-like.
  //
  // These cases drive the REAL repository as $GRUGOPS_SRC (the default when the variable is unset),
  // which is what the existing doctor cases above already do.
  // ─────────────────────────────────────────────────────────────────────────────────────────────

  // runCheck — a --check run over an installed target, optionally from a different kit checkout and
  // with extra flags. The doctor's own default for GRUGOPS_SRC is the checkout install.js lives in,
  // which is the repository under test.
  function runCheck(
    target: string,
    home: string,
    opts: { src?: string; args?: string[] } = {},
  ): { status: number | null; stdout: string } {
    const env: NodeJS.ProcessEnv = { ...process.env, GRUGOPS_HOME: home, TARGET: target };
    if (opts.src !== undefined) env.GRUGOPS_SRC = opts.src;
    const r = spawnSync("node", [INSTALL_JS, "--check", ...(opts.args ?? [])], {
      encoding: "utf8",
      env,
    });
    return { status: r.status, stdout: r.stdout ?? "" };
  }

  it("doctor: a --check run immediately after a clean install reports NO staleness line at all (D-09)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    // PREMISE: the install really did lay adapters down, so the comparison below has something to
    // compare. A clean verdict over an empty set would be vacuous.
    expect(installedAdapters(target).length).toBe(LIVE_ADAPTER_COUNT);

    const doc = runCheck(target, home);
    expect(`status=${doc.status}`).toBe("status=0");
    expect(doc.stdout).toContain("ALL CHECKS PASSED");
    expect(`names a stale adapter: ${doc.stdout.includes("stale adapter")}`).toBe(
      "names a stale adapter: false",
    );
    // ...and it is a VERDICT, not an absence of one.
    expect(`claims no verdict: ${doc.stdout.includes("NO VERDICT on adapter staleness")}`).toBe(
      "claims no verdict: false",
    );
  });

  it("doctor: a configuration edited AFTER install names every stale adapter and the re-run remedy — WARN bare, FAIL under --strict (D-09, D-10)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const rels = installedAdapters(target);
    expect(rels.length).toBe(LIVE_ADAPTER_COUNT);
    // PREMISE 1: before the edit, the doctor really is clean about staleness. Without this the
    // warning below could be an artefact of the fixture rather than of the edit.
    expect(runCheck(target, home).stdout.includes("stale adapter")).toBe(false);

    // PREMISE 2: the edit landed on disk, at the path the render reads.
    const configPath = writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    expect(existsSync(configPath)).toBe(true);
    expect(readFileSync(configPath, "utf8")).toContain('"tiered"');
    // ...and it has NOT been applied: the installed adapters still carry the old resolution.
    expect([...new Set(targetModelLines(target))].sort()).toEqual(ZERO_CONFIG_ALIAS_SET);

    const bare = runCheck(target, home);
    // D-10: a WARN, so the exit stays 0 and the banner carries a warning count.
    expect(`status=${bare.status}`).toBe("status=0");
    expect(bare.stdout).toContain("ALL CHECKS PASSED");
    expect(bare.stdout).toMatch(/warning\(s\)/);
    expect(bare.stdout).toContain("stale adapter");
    // EVERY stale file is NAMED — a count with no names is a finding a reader cannot act on.
    // (Plan 39-07, D-16) `tiered` never moves the three engineer level adapters, so they are not
    // stale; every other adapter is, because its alias moves from `inherit` to the preset's tier.
    const tieredModels = adapterAssignments({ preset: "tiered" }).models;
    const stale = rels.filter((rel) => {
      const name = rel.slice(0, -".md".length);
      return tieredModels.get(name.slice(AGENT_ADAPTER_PREFIX.length)) !== zeroModelOf(name);
    });
    expect(stale.length, "PREMISE: the edit makes adapters stale").toBe(rels.length - LEVEL_ADAPTER_FILES.length);
    for (const rel of stale) {
      expect(`${rel} named: ${bare.stdout.includes(rel)}`).toBe(`${rel} named: true`);
    }
    // ...and the remedy is the re-run, named as such. The script word is quoted where its path needs it (a Windows
    // path, Phase 50 W50-T005), so the quote may stand between the file name and --target.
    expect(bare.stdout).toMatch(/install\.js'? --target /);
    // Nothing was written into the target while it looked.
    expect(targetModelLines(target)).toEqual(rels.map((rel) => zeroModelOf(rel.slice(0, -".md".length))));

    // D-10's other half: --strict promotes it to a failure.
    const strict = runCheck(target, home, { args: ["--strict"] });
    expect(`status=${strict.status}`).toBe("status=1");
    expect(strict.stdout).toContain("promoted to failure");
    expect(strict.stdout).toContain("stale adapter");
  });

  // DI-08 (phase 34.1 gap round 2, D-33, D-31; brief §4 and WR-19's rule): the stale-adapter remedy is the builder's
  // command, and it is tested by running it the way a user would: from a directory that is not the checkout, with no
  // GRUGOPS_HOME in the environment unless the printed text sets one, and HOME a scratch directory. The expected command
  // is built with agentCommand, so two builder-independent facts are asserted too: the literal words of the span (the
  // kit home assignment, `node`, the absolute script path, `--target <target>`, no agent flag, no mode) and the effect
  // of running it (the next --check names no stale adapter, and the adapters carry the new resolution).
  it("DI-08 (D-33): the stale-adapter remedy, run as printed, refreshes the adapters", () => {
    const target = realpathSync(makeFixture());
    const home = realpathSync(mkTmp());
    const userHome = realpathSync(mkTmp());
    expect(runInstall(target, home).status).toBe(0);
    expect(installedAdapters(target).length).toBe(LIVE_ADAPTER_COUNT);
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    // PREMISE: the edit has not reached the adapters, so the remedy has something to do.
    expect([...new Set(targetModelLines(target))].sort()).toEqual(ZERO_CONFIG_ALIAS_SET);

    const bare = runCheck(target, home);
    const warn = bare.stdout.split("\n").filter((l) => l.includes("stale adapter(s) under"));
    expect(warn.length, `premise: one stale-adapter WARN line\n${bare.stdout}`).toBe(1);
    const want = agentCommand("install.js", printedTarget(target), [], commandContextFor({ grugopsHome: home }));
    expect(warn[0], "the WARN does not print the builder's command in backticks").toContain("`" + want + "`");
    expect(warn[0], "the hand-built relative command is still printed").not.toContain("node install/install.js");
    // Builder-independent: the span's words, read off the printed line. Routed through the tests' statement of the rule
    // by plan 34.1-48 (2026-10-13, D-38): the span's assignments are the stated ones for this run's kit home (statedWords),
    // its words are read after them (printedInvocation), and its arguments after the stated mode words.
    const { assigned, words } = printedInvocation(printedCommand(warn[0]));
    expect(statedSpelling(assigned), "the span's assignments are not the stated ones for the kit home this run used").toEqual(statedWords("install.js", { kitHome: home, home: process.env.HOME ?? "" }));
    expect(assigned.GRUGOPS_HOME, "the span does not set the kit home this run used").toBe(pathText(home)); // the installer's spelling (Phase 50, W50-T005)
    expect(words[0], "the span's interpreter word").toBe("node");
    expect(words[1], "the span's script word is not the absolute install.js of this checkout").toBe(pathText(join(REPO_ROOT, "install", "install.js")));
    const mode = statedModeWords("install.js", { kitHome: home, home: process.env.HOME ?? "" });
    expect(words.slice(2, 2 + mode.length), "the span does not state the install mode the rule gives").toEqual(mode);
    expect(words.slice(2 + mode.length).join(" "), "the span's arguments: the target only, no agent flag and no mode").toBe(`--target ${printedTarget(target)}`);

    const fin = runPrintedCommand(warn[0], { home: userHome, timeoutMs: 180_000 });
    expect(!insideCheckout(fin.premise.cwd), `premise: the printed command ran from ${fin.premise.cwd}, inside the checkout`).toBe(true);
    expect(fin.premise.grugopsHome, "premise: the kit home is the one the printed text sets").toBe(pathText(home));
    expect(fin.status, fin.stdout + fin.stderr).toBe(0);

    const after = runCheck(target, home);
    expect(`status=${after.status}`).toBe("status=0");
    expect(`names a stale adapter: ${after.stdout.includes("stale adapter")}`, after.stdout).toBe("names a stale adapter: false");
    expect([...new Set(targetModelLines(target))].sort()).toEqual(["haiku", "opus", "sonnet"]);
  });

  // WR-23 (phase 34.1 gap round 3, D-36; brief §5, MSG-1): with GRUGOPS_SRC set to another kit checkout S, the doctor
  // compares the adapters against a render of S, so its remedy must render from S too. The context carries `src` (a path,
  // the running script's own checkout included since plan 34.1-48, D-38), and the printed command states `GRUGOPS_SRC=<S>`. The row is
  // builder-independent: it reads the WARN's checkout paths and the span's words off the printed line, runs the span as
  // printed from outside the checkout with GRUGOPS_SRC set only by the printed text (runPrintedCommand's `expectSrc`
  // names S; plan 34.1-48, D-38), and then re-checks against S.
  //
  // Staleness setup (plan 34.1-37, recorded in its SUMMARY): install from this repository, then `--check` with S. S is
  // a copy of this checkout's kit inputs (copyCheckoutWithEditedRole) whose Orchestrator role has another `## One job`
  // sentence, so S renders grugops-orchestrator.md differently from this checkout. makeSyntheticSrc() could not serve:
  // its render inputs are copies of this repository's (no stale verdict), and its kit has no workflows/ (installed from
  // it, the doctor FAILs the kit cross-check and never reaches the staleness block); both measured at execution.
  // Because S's render differs from this checkout's, a remedy that rendered from this checkout would leave the adapter
  // stale against S, and the kit it copied would not carry S's role text.
  function copyCheckoutWithEditedRole(): { src: string; role: string } {
    const src = realpathSync(mkTmp());
    for (const rel of ["agent-factory", ".claude", "AGENTS.md", "scripts/runnable-ref", ...SYNTH_GENERATOR_TWINS]) {
      cpSync(join(REPO_ROOT, ...rel.split("/")), join(src, ...rel.split("/")), { recursive: true });
    }
    plantShippedDocsRoots(src);
    const rolePath = join(src, "agent-factory", "roles", "orchestrator.md");
    const before = readFileSync(rolePath, "utf8");
    const after = before.replace(/(## One job\n)(\S)/, "$1In checkout S: $2");
    expect(after, "premise: the Orchestrator role of the copy has a `## One job` sentence to change").not.toBe(before);
    writeFileSync(rolePath, after);
    return { src, role: after };
  }

  it("WR-23 (D-36): with GRUGOPS_SRC set to another checkout, the stale-adapter remedy renders from the checkout it compared", () => {
    const { src, role } = copyCheckoutWithEditedRole();
    // PREMISE: S is another checkout from the running script's, by spelling and by realpath, and the test process does
    // not itself set GRUGOPS_SRC to S (so only the printed text can give it to the child).
    expect(pathText(src), "premise: S is this checkout by its spelling").not.toBe(pathText(REPO_ROOT));
    expect(realpathSync(src), "premise: S is this checkout by realpath").not.toBe(realpathSync(REPO_ROOT));
    expect(pathText(process.env.GRUGOPS_SRC ?? ""), "premise: the test process sets GRUGOPS_SRC to S").not.toBe(pathText(src));
    const target = realpathSync(makeFixture());
    const home = realpathSync(mkTmp());
    const userHome = realpathSync(mkTmp());
    expect(runInstall(target, home).status).toBe(0);
    expect(installedAdapters(target).length).toBe(LIVE_ADAPTER_COUNT);
    // PREMISE: against this checkout the install is current, so the verdict below is S's difference.
    expect(runCheck(target, home).stdout.includes("stale adapter"), "premise: stale against this checkout").toBe(false);

    const bare = runCheck(target, home, { src });
    const warn = bare.stdout.split("\n").filter((l) => l.includes("stale adapter(s) under"));
    expect(warn.length, `premise: one stale-adapter WARN line\n${bare.stdout}`).toBe(1);
    // One checkout, spelled once: every "checkout at <path>" in the WARN (the one compared, and the one the remedy
    // renders from) names S.
    const checkouts = [...warn[0].matchAll(/checkout at (\S+?)[.,]?(?=\s|$)/g)].map((m) => pathText(m[1]));
    expect(warn[0], "the WARN does not say which checkout it compared").toContain("kit checkout at ");
    expect(warn[0], "the WARN does not say which checkout the remedy renders from").toContain("renders from the checkout at ");
    expect(checkouts.length, `the WARN names fewer than two checkout paths\n${warn[0]}`).toBeGreaterThanOrEqual(2);
    expect([...new Set(checkouts)], `the WARN names more than one checkout\n${warn[0]}`).toEqual([pathText(src)]);
    // The span's words, read off the printed line. Routed through the tests' statement of the rule by plan 34.1-48
    // (2026-10-13, D-38): the span's assignments are the stated ones for this run's kit home and the checkout S the
    // doctor compared (statedWords), its words are read after them, and its arguments after the stated mode words.
    const { assigned, words } = printedInvocation(printedCommand(warn[0]));
    expect(statedSpelling(assigned), "the span's assignments are not the stated ones for this run's kit home and S").toEqual(statedWords("install.js", { kitHome: home, home: process.env.HOME ?? "", src }));
    // Each printed path in the one spelling the installer gives a command (canonicalPathSpelling, through pathText and
    // printedTarget): Phase 50, W50-T005.
    expect(assigned.GRUGOPS_HOME, "the span does not set the kit home this run used").toBe(pathText(home));
    expect(assigned.GRUGOPS_SRC, "the span does not set the checkout the doctor compared").toBe(pathText(src));
    expect(words[0], "the span's interpreter word").toBe("node");
    expect(words[1], "the span's script word is not the absolute install.js of this checkout").toBe(pathText(join(REPO_ROOT, "install", "install.js")));
    const mode = statedModeWords("install.js", { kitHome: home, home: process.env.HOME ?? "", src });
    expect(words.slice(2, 2 + mode.length), "the span does not state the install mode the rule gives").toEqual(mode);
    expect(words.slice(2 + mode.length).join(" "), "the span's arguments: the target only, no agent flag and no mode").toBe(`--target ${printedTarget(target)}`);

    // Re-pinned by plan 34.1-48 (2026-10-13, D-38): `expectSrc` names the checkout S this row set, not an opt-in.
    const fin = runPrintedCommand(warn[0], { home: userHome, timeoutMs: 180_000, expectSrc: src });
    expect(!insideCheckout(fin.premise.cwd), `premise: the printed command ran from ${fin.premise.cwd}, inside the checkout`).toBe(true);
    expect(fin.premise.grugopsSrc, "premise: the child saw no GRUGOPS_SRC").toBeDefined();
    expect(pathText(fin.premise.grugopsSrc ?? ""), "premise: the child's GRUGOPS_SRC is not the printed S").toBe(pathText(src));
    expect(fin.premise.grugopsHome, "premise: the kit home is the one the printed text sets").toBe(pathText(home));
    expect(fin.status, fin.stdout + fin.stderr).toBe(0);
    // The remedy rendered from S: the kit it copied carries S's role text.
    expect(readFileSync(join(home, "agent-factory", "roles", "orchestrator.md"), "utf8"), "the printed remedy copied the kit from another checkout than S").toBe(role);

    const after = runCheck(target, home, { src });
    expect(`names a stale adapter: ${after.stdout.includes("stale adapter")}`, after.stdout).toBe("names a stale adapter: false");
    expect(after.stdout, "the re-check reached no staleness verdict").not.toContain("NO VERDICT");
    expect(after.stdout).toContain("ALL CHECKS PASSED");
  });

  it("doctor: a --check run over a STALE target leaves the target byte-identical (T-29.2-10)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    const pre = snapshot(target);
    // PREMISE: this run is the one that actually renders — a read-only claim over a run that never
    // reached the render would prove nothing.
    const doc = runCheck(target, home);
    expect(doc.stdout).toContain("stale adapter");
    expect(snapshot(target)).toBe(pre);
  });

  it("doctor: a checkout MISSING a generator module states that NO VERDICT on adapter staleness was produced, and never a clean one (D-09)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);

    // Every twin in turn, so the case cannot pass by covering whichever one is checked first.
    for (const twin of SYNTH_GENERATOR_TWINS) {
      const partial = makeSyntheticSrc();
      rmSync(join(partial, ...twin.split("/")), { force: true });
      expect(existsSync(join(partial, ...twin.split("/")))).toBe(false);

      const doc = runCheck(target, home, { src: partial });
      // A WARNING, matching the tier D-10 sets for the whole feature...
      expect(`${twin}: status=${doc.status}`).toBe(`${twin}: status=0`);
      expect(`${twin}: named=${doc.stdout.includes(twin)}`).toBe(`${twin}: named=true`);
      // ...stating the ABSENCE OF A VERDICT rather than a clean one.
      expect(doc.stdout).toContain("NO VERDICT on adapter staleness");
      expect(`${twin}: claims a clean compare: ${doc.stdout.includes("stale adapter")}`).toBe(
        `${twin}: claims a clean compare: false`,
      );
      // ...and --strict escalates it, like every other warning.
      const strict = runCheck(target, home, { src: partial, args: ["--strict"] });
      expect(`${twin}: strict status=${strict.status}`).toBe(`${twin}: strict status=1`);
    }
  });

  it("doctor: a fresh render producing members the kit's adapter set does not carry states that NO VERDICT was produced for them (D-09)", () => {
    // THE BYPASS, REPRODUCED 2026-09-04 AGAINST THE COMMITTED install.js. The doctor iterates the
    // set it derives from the checkout's own adapter directory and compares each member against the
    // fresh render. It catches a member it has that the render does not produce. It never asks the
    // OTHER direction — a member the render produces that its set does not carry — so a checkout
    // whose adapter directory is SHORT reports a clean verdict over a subset and says nothing about
    // the members it never asked about. Measured: a checkout carrying ONE of the seventeen adapters,
    // against a target whose seventeen were all stale, printed `ALL CHECKS PASSED (1 warning(s))` at
    // exit 0, naming exactly one file.
    //
    // A VACUITY FLOOR CATCHES AN EMPTY DENOMINATOR AND NEVER A SILENTLY SHORT ONE. The doctor's
    // `docNames.length > 0` guard is that floor; this case is the short one it cannot see. The
    // second listing is not a new derivation — the render helper already returns its own output
    // listing, and this side simply has to ask it.
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    // PREMISE: the pre-damage doctor was clean, so every line below is caused by the damage.
    expect(runCheck(target, home).status).toBe(0);

    const short = makeSyntheticSrc();
    const keep = SYNTH_ADAPTERS[0];
    for (const a of SYNTH_ADAPTERS.slice(1)) rmSync(join(short, ".claude", "agents", a), { force: true });
    // PREMISE, ASSERTED: the checkout is short by sixteen while its roles corpus is complete, so
    // the render still produces every member. A fixture that shortened BOTH sides would make this
    // case pass for the reason it exists to refuse.
    expect(readdirSync(join(short, ".claude", "agents")).sort()).toEqual([keep]);
    expect(SYNTH_ADAPTERS.length).toBeGreaterThan(1);

    const doc = runCheck(target, home, { src: short });
    expect(doc.stdout).toContain("NO VERDICT on adapter staleness");
    // Every member the render produced but the set does not carry is NAMED — a count alone would
    // say the two disagree and never which member went unasked.
    const unnamed = SYNTH_ADAPTERS.slice(1).filter((a) => !doc.stdout.includes(a));
    expect(unnamed, `every unasked member must be named; stdout was:\n${doc.stdout}`).toEqual([]);
    // The tier is unchanged: a WARN by default, promoted under --strict like every other one.
    expect(`status=${doc.status}`).toBe("status=0");
    expect(runCheck(target, home, { src: short, args: ["--strict"] }).status).toBe(1);
  });

  it("doctor: a REFUSED configuration is relayed with the REAL configuration path, never only the temp mirror's (D-09)", () => {
    // FOUND BY AN INDEPENDENT REVIEW OF THIS PHASE'S DIFF (29.2-03 task 2). The install arm ends its
    // relay with a sentence naming TARGET/.grugops/factory.config.json and disclaiming any path
    // inside the relayed message; the doctor's arm relayed the same message without it. Reproduced
    // against the committed build: `--check` over a target carrying an illegal preset printed a
    // remedy naming a temp mirror directory that had already been removed when the line printed.
    // Nothing a reader is handed may name a path that does not exist on their machine.
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(runCheck(target, home).status).toBe(0);

    mkdirSync(join(target, ".grugops"), { recursive: true });
    writeFileSync(
      join(target, ".grugops", "factory.config.json"),
      JSON.stringify({ models: { preset: "turbo" } }) + "\n",
    );
    const doc = runCheck(target, home);
    expect(doc.stdout).toContain("NO VERDICT on adapter staleness");

    // THE ASSERTION IS BOUNDED TO THE FINDING, AND THAT BOUND IS THE WHOLE CASE. Written first as a
    // toContain over the WHOLE stdout, it passed against the UNFIXED build — because the doctor's
    // ordinary stat list already prints `ok  <target>/.grugops/factory.config.json` on its own line.
    // A green for a reason that has nothing to do with the claim. The finding block is a docWarn
    // line plus the continuation lines indented under its padded label, so it is sliced out and
    // asked about on its own.
    const lines = doc.stdout.split("\n");
    const at = lines.findIndex((l) => l.includes("NO VERDICT on adapter staleness"));
    expect(at, "PREMISE: the no-verdict finding must be present to be asked about").toBeGreaterThan(-1);
    let end = at + 1;
    while (end < lines.length && lines[end].startsWith("                 ")) end += 1;
    const block = lines.slice(at, end).join("\n");

    // PREMISE: the generator's own refusal really is relayed inside this block, and it really does
    // carry a temp-mirror path — without both, the leak this case exists for is not in the input.
    expect(block, "PREMISE: the generator's refusal must be relayed inside the finding").toContain("turbo");
    expect(block, "PREMISE: the relayed text must carry a temp-mirror path, or there is no leak to disclaim")
      .toContain("grugops-install-render-");

    // THE CLAIM: the real path on this machine is named inside the same finding.
    expect(namesPath(block, join(target, ".grugops", "factory.config.json")), block).toBe(true);
    expect(`status=${doc.status}`).toBe("status=0");
    expect(runCheck(target, home, { args: ["--strict"] }).status).toBe(1);
  });

  it("doctor: a target with a FAILING cross-check reports that primary defect and produces no staleness lines at all (D-09)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    // PREMISE: the pre-damage doctor was clean, so the absence below is caused by the damage.
    expect(runCheck(target, home).status).toBe(0);

    rmSync(join(home, "agent-factory"), { recursive: true, force: true });
    const doc = runCheck(target, home);
    expect(`status=${doc.status}`).toBe("status=1");
    expect(doc.stdout).toContain("FAIL");
    // The WARN tier — staleness included — runs only when the cross-check and the stats are clean,
    // so a broken target reports its primary defect rather than a wall of derived lines.
    expect(`stale lines: ${doc.stdout.includes("stale adapter")}`).toBe("stale lines: false");
    expect(`no-verdict lines: ${doc.stdout.includes("NO VERDICT on adapter staleness")}`).toBe(
      "no-verdict lines: false",
    );
  });

  it("doctor: the header sentence stops denying what the doctor now does, and states the invariant that IS true", () => {
    const src = readFileSync(join(import.meta.dirname, "install.ts"), "utf8");
    const start = src.indexOf("// Doctor (INSTALL-05)");
    expect(`the doctor header is locatable: ${start >= 0}`).toBe("the doctor header is locatable: true");
    const end = src.indexOf("// ---------------------------------------------------------------------------", start);
    expect(`the doctor header is bounded: ${end > start}`).toBe("the doctor header is bounded: true");
    const header = src.slice(start, end);

    // The old sentence enumerated the adapter materializer among the things the doctor never calls.
    // The doctor now runs that file's transform, so the enumeration became false the moment the
    // staleness verdict landed. A false sentence in the one file whose job is true ones is not left
    // standing.
    expect(
      `the old enumeration survives: ${header.includes("copyKit / materializeAdapter / seedState / writeMarker")}`,
    ).toBe("the old enumeration survives: false");
    // What replaced it is the invariant that actually holds and that the read-only case above
    // asserts behaviourally.
    expect(header).toContain("MUTATES NOTHING INSIDE THE TARGET");
    expect(header).toContain("transformAdapter");
  });

  it("doctor: the staleness verdict landed in the WARN tier only, and no frontmatter grammar came with it (D-09, D-10)", () => {
    const src = readFileSync(join(import.meta.dirname, "install.ts"), "utf8");
    const doctorStart = src.indexOf("function doctor(): number {");
    const doctorEnd = src.indexOf("\n// --- Doctor early-exit", doctorStart);
    expect(`the doctor body is bounded: ${doctorStart >= 0 && doctorEnd > doctorStart}`).toBe(
      "the doctor body is bounded: true",
    );
    const body = src.slice(doctorStart, doctorEnd);
    // No new severity mechanism: DOC_WARNS is already promoted by --strict in the exit matrix, so
    // D-10 is a PLACEMENT decision rather than a mechanism. The staleness lines are warnings.
    expect(body).toContain("docWarn");
    // NO FRONTMATTER GRAMMAR. The comparison is whole-file; the doctor parses no `model:` line and
    // no other frontmatter key. A second grammar over the same bytes is what D-09 exists to avoid.
    // Comment lines are filtered the way the mid-script-exit pin above filters them: prose about a
    // frontmatter key is not a grammar over one, and the scan would otherwise trip on the paragraph
    // that explains why there is no grammar. What is asserted is that no CODE line inside the
    // doctor so much as mentions the word — no regex, no string, no key lookup.
    const codeLines = body.split("\n").filter((l) => !/^\s*\/\//.test(l));
    const modelKeyMentions = codeLines.filter((l) => /model/i.test(l));
    expect(modelKeyMentions).toEqual([]);
    // ...and it writes nothing: no write call of any kind inside the doctor body.
    const writes = codeLines.filter((l) => /\b(writeFileSync|appendFileSync|copyFileSync|symlinkSync|renameSync|rmSync|mkdirSync|mkdirp)\s*\(/.test(l));
    expect(writes).toEqual([]);
  });

  // ─────────────────────────────────────────────────────────────────────────────────────────────
  // MODEL DELIVERY (Phase 29.2, D-01 … D-06). A `models` block written into a TARGET repository
  // reaches THAT repository's adapters.
  //
  // These cases drive the REAL repository as $GRUGOPS_SRC through runInstall, because the render is
  // performed by the committed generator against the real `agent-factory/roles` corpus and the
  // aliases asserted below are what that corpus resolves to. Each one asserts its FIXTURE PREMISE
  // before the effect — that the configuration file exists (or does not) at the exact path the
  // installer reads, and that the pre-state carries what the case claims — so a case can never pass
  // by observing a fixture it did not build.
  // ─────────────────────────────────────────────────────────────────────────────────────────────

  // targetConfigPath — the ONE location the installer hands to the render (D-06). Written once here
  // so no case spells the path twice and then asserts against its own second spelling.
  const targetConfigPath = (target: string): string => join(target, ".grugops", "factory.config.json");

  // writeTargetConfig — plant a configuration file at that location, creating the directory.
  function writeTargetConfig(target: string, body: string): string {
    const p = targetConfigPath(target);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, body);
    return p;
  }

  // targetModelLines — the alias every installed agent adapter carries, read off the bytes in the
  // TARGET. The set of adapters is DERIVED from the target listing, never written down, and each
  // file must carry EXACTLY ONE `model:` line: zero or two are different defects from a wrong
  // value, and folding them into "the first match" would hide both.
  function targetModelLines(target: string): string[] {
    return installedAdapters(target).map((rel) => {
      const found = readFileSync(join(target, ".claude", "agents", rel), "utf8")
        .split("\n")
        .filter((l) => l.startsWith("model: "));
      expect(`${rel}: model lines = ${found.length}`).toBe(`${rel}: model lines = 1`);
      return found[0].slice("model: ".length);
    });
  }

  it("model delivery: a target with NO configuration file installs adapters that ALL resolve `inherit` (D-05)", () => {
    const target = makeFixture();
    const home = mkTmp();
    // PREMISE: the file the installer reads does not exist yet — a fresh install has nothing to
    // resolve, and D-05 says the seed it writes afterwards would give the same answer anyway.
    expect(existsSync(targetConfigPath(target))).toBe(false);

    expect(runInstall(target, home).status).toBe(0);

    const models = targetModelLines(target);
    // The count is DERIVED from the target listing rather than written as a literal...
    expect(models.length).toBe(installedAdapters(target).length);
    // ...and pinned as an integer beside it, so a listing that silently shrinks fails the number
    // instead of making the set comparison vacuous.
    expect(models.length).toBe(LIVE_ADAPTER_COUNT);
    // (Plan 39-07, D-3) `inherit` for every adapter but the three engineer levels, which carry their
    // D-14 pins: compared per adapter, in the listing's order.
    expect(models).toEqual(installedAdapters(target).map((rel) => zeroModelOf(rel.slice(0, -".md".length))));
  });

  it("model delivery: a `tiered` target's adapters carry the aliases that preset resolves to (D-01, D-06)", () => {
    const target = makeFixture();
    const home = mkTmp();
    const configPath = writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    // PREMISE: the planted file is exactly where the installer will look for it.
    expect(existsSync(configPath)).toBe(true);

    expect(runInstall(target, home).status).toBe(0);

    const models = targetModelLines(target);
    expect(models.length).toBe(installedAdapters(target).length);
    expect(models.length).toBe(LIVE_ADAPTER_COUNT);
    // Both tallies in ONE assertion so a failure prints both numbers rather than the first to trip.
    const tally = (alias: string): number => models.filter((m) => m === alias).length;
    // (Plan 39-05, TIER-06) The expected split is the resolver's own answer over the derived role set,
    // never a typed pair: it was "opus=4 sonnet=13" until the Tech Lead's opus row (D-03). The
    // composition itself is pinned by name in scripts/model-tiers.test.ts.
    // (Plan 39-07, D-16) Asked of the per-adapter resolver: `tiered` governs every role but the
    // leveled engineer, whose three adapters keep their D-14 pins (one each of haiku, sonnet, opus).
    const want = adapterAssignments({ preset: "tiered" });
    const wantTally = (alias: string): number => [...want.models.values()].filter((v) => v === alias).length;
    expect(wantTally("opus"), "PREMISE: the tiered preset assigns opus somewhere").toBeGreaterThan(0);
    expect(`haiku=${tally("haiku")} opus=${tally("opus")} sonnet=${tally("sonnet")}`).toBe(
      `haiku=${String(wantTally("haiku"))} opus=${String(wantTally("opus"))} sonnet=${String(wantTally("sonnet"))}`,
    );
    expect([...new Set(models)].sort()).toEqual(["haiku", "opus", "sonnet"]);
    // Every value is a member of the closed vocabulary the resolver owns — never a full model id.
    for (const m of models) {
      expect(`${m}: legal alias = ${(MODEL_ALIASES as readonly string[]).includes(m)}`).toBe(
        `${m}: legal alias = true`,
      );
    }
    // The seeded config is USER content and survives untouched (D-04) — the render reads it, it
    // never rewrites it.
    expect(readFileSync(configPath, "utf8")).toBe('{"models":{"preset":"tiered"}}\n');
  });

  it("model delivery: an ILLEGAL `models` value refuses the adapter class by name; every other class completes (D-03, R-5)", () => {
    const badValue = "claude-opus-4-1-20250805";
    const badConfig = `{"models":{"roles":{"orchestrator":"${badValue}"}}}\n`;

    // ── ARM 1: A FRESH TARGET. No adapter is installed AT ALL, and the marker plus the seeded
    // memory-bank index still land — "report, don't abort" over a class the run could not do.
    const fresh = makeFixture();
    const freshHome = mkTmp();
    const freshConfig = writeTargetConfig(fresh, badConfig);
    expect(existsSync(freshConfig)).toBe(true);
    expect(existsSync(join(fresh, ".claude", "agents"))).toBe(false);

    const r = runInstall(fresh, freshHome);
    expect(r.status).toBe(3);
    expect(r.stdout).toContain("install INCOMPLETE");
    expect(r.stdout).not.toContain("== install complete");
    // R-5: no fallback byte source. Falling back to the kit's own adapters would silently downgrade
    // a configured target to `inherit`, which is the exact repudiation D-03 and D-11 both reject.
    expect(installedAdapters(fresh)).toEqual([]);
    // The generator's OWN refusal is relayed verbatim: the role, the offending value, the legal set.
    expect(r.stdout).toContain("orchestrator");
    expect(r.stdout).toContain(badValue);
    for (const alias of MODEL_ALIASES) {
      expect(`legal set names ${alias}: ${r.stdout.includes(`"${alias}"`)}`).toBe(
        `legal set names ${alias}: true`,
      );
    }
    // ...plus ONE installer-authored line naming the REAL file on this machine. The generator's
    // message names a temp mirror path that does not exist here, which is why this line exists.
    expect(r.stdout).toContain(freshConfig);
    // EVERY OTHER CLASS STILL COMPLETED (kit-source's report-don't-abort posture).
    expect(existsSync(join(fresh, ".grugops", "install.json"))).toBe(true);
    expect(existsSync(join(fresh, "memory-bank", "00-index.md"))).toBe(true);
    // ...except the rest of the KIT: the kit is written whole or not at all (plan 33.1-31, D-32), so
    // a refused render writes no skill either.
    expect(installedSkills(fresh)).toEqual([]);

    // ── ARM 2: A TARGET THAT WAS ALREADY INSTALLED. Every pre-existing adapter is BYTE-UNCHANGED —
    // a refused render never half-writes and never rewrites.
    const seeded = makeFixture();
    const seededHome = mkTmp();
    expect(runInstall(seeded, seededHome).status).toBe(0);
    const before = snapshot(join(seeded, ".claude", "agents"));
    expect(before).not.toBe("");
    writeTargetConfig(seeded, badConfig);

    const r2 = runInstall(seeded, seededHome);
    expect(r2.status).toBe(3);
    expect(r2.stdout).toContain("install INCOMPLETE");
    expect(snapshot(join(seeded, ".claude", "agents"))).toBe(before);
    expect(targetModelLines(seeded)).toEqual(installedAdapters(seeded).map((rel) => zeroModelOf(rel.slice(0, -".md".length))));
  });

  it("model delivery: a second install over an unchanged CONFIGURED target produces ZERO diff in both roots", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');

    expect(runInstall(target, home).status).toBe(0);
    const t1 = snapshot(target);
    const h1 = snapshot(home);

    expect(runInstall(target, home).status).toBe(0);
    expect(snapshot(target)).toBe(t1);
    expect(snapshot(home)).toBe(h1);
    // ...and the resolution did not drift between the two runs.
    expect([...new Set(targetModelLines(target))].sort()).toEqual(["haiku", "opus", "sonnet"]);
  });

  // ─────────────────────────────────────────────────────────────────────────────────────────────
  // THE IDEMPOTENT WRITE, THE TARGET-TRUE BANNER AND KIT OWNERSHIP (29.2 plan 02, D-11/D-13/D-14).
  //
  // A re-run must be a VISIBLE NO-OP and a refresh a VISIBLE CHANGE: before this plan every re-run
  // rewrote all seventeen adapters and reported `materialized` for each, so a run that changed a
  // model line and a run that changed nothing produced the same output and the same mtimes. The
  // comparison that fixes it is taken over the FINAL bytes — after both slots are materialized —
  // because a comparison taken between the SOURCE and the DESTINATION reports every re-run as a
  // rewrite (the destination carries an injected kit block the source never did), and one taken
  // against the wrong side reports a genuinely stale file as identical.
  // ─────────────────────────────────────────────────────────────────────────────────────────────

  // The banner block sentinels install.ts wraps its replacement in. Spelled here for the same reason
  // MAT_SLOT is spelled above: this file PINS the installer's sentinel rather than deriving it, so
  // an installer that changed the pair without changing these cases fails the strip cases below.
  const BAN_OPEN = "<!-- grugops:target-banner -->";
  const BAN_CLOSE = "<!-- /grugops:target-banner -->";

  // provenanceLiteral — the banner the GENERATOR emits, read out of its SOURCE TEXT. The module
  // cannot be imported: it writes seventeen files at load. Every banner assertion below is anchored
  // to this one reading, so no case spells the kit banner and then asserts against its own spelling.
  function provenanceLiteral(): string {
    const genSrc = readFileSync(join(REPO_ROOT, "scripts", "generate-role-adapters.ts"), "utf8");
    const m = /const PROVENANCE\s*=\s*\n?\s*"([^"]+)";/.exec(genSrc);
    if (!m) throw new Error("scripts/generate-role-adapters.ts: could not find the PROVENANCE literal");
    return m[1];
  }

  // bannerHead — the leading token of that literal, up to and including its em dash. A locator
  // DERIVED from the generator's own text rather than a second spelling, used to count how many
  // banner lines a file carries whatever the rest of the line says.
  function bannerHead(): string {
    const p = provenanceLiteral();
    const i = p.indexOf("—");
    expect(`the generator banner carries an em dash: ${i > 0}`).toBe("the generator banner carries an em dash: true");
    return p.slice(0, i + 1);
  }

  // identicalCopyVerbs — every report label install.ts prints beside the identical-copy note, read
  // out of the installer's own source. D-11 adopts "the identical wording linkOrCopy already uses",
  // so this file asserts the two sites agree rather than authoring a third spelling of the word.
  function identicalCopyVerbs(): string[] {
    const src = readFileSync(join(import.meta.dirname, "install.ts"), "utf8");
    const direct = [...src.matchAll(/report\("([^"]+)",\s*`\$\{label\} \(identical copy present\)`\)/g)].map((m) => m[1]);
    // Plan 33.1-37 Task 4: the kit's identical-copy answer is ONE helper, identicalKitDest, asked by both
    // routes of kitDestDecision. A CARRY (an earlier install recorded the file and it still holds that
    // record) returns `verb: "<verb>"` with the line `${e.label} (${what} present)`, and each kit writer
    // prints it through report(d.verb, d.line); an identical copy with no record is `left` instead.
    const carried = [...src.matchAll(/verb: "([^"]+)", line: `\$\{e\.label\} \(\$\{what\} present\)`/g)].map((m) => m[1]);
    return [...direct, ...carried];
  }

  // adapterMtimes — nanosecond mtimes of every installed adapter, DERIVED from the target listing.
  // A content snapshot proves the BYTES did not move; only an mtime proves no file was WRITTEN,
  // which is the actual D-11 claim.
  function adapterMtimes(target: string): string[] {
    return installedAdapters(target).map(
      (rel) => `${rel} ${statSync(join(target, ".claude", "agents", rel), { bigint: true }).mtimeNs}`,
    );
  }

  it("model delivery: a SECOND install over an unchanged target WRITES NOTHING and reports the identical-copy wording for every adapter (D-11)", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');

    const first = runInstall(target, home);
    expect(first.status).toBe(0);
    // PREMISE: the first run really did write every adapter, so the second run has something to
    // skip. Without this the case could pass over a target that was never installed at all.
    const count = installedAdapters(target).length;
    expect(count).toBe(LIVE_ADAPTER_COUNT);
    expect(adapterReportLines(first.stdout, "materialized").length).toBe(count);
    const beforeBytes = snapshot(join(target, ".claude", "agents"));
    const beforeMtimes = adapterMtimes(target);

    const second = runInstall(target, home);
    expect(second.status).toBe(0);
    // Nothing was written — bytes AND mtimes.
    expect(snapshot(join(target, ".claude", "agents"))).toBe(beforeBytes);
    expect(adapterMtimes(target)).toEqual(beforeMtimes);

    // ...and the run SAYS so, in the word linkOrCopy already uses for an identical copy. Two sites since
    // plan 33.1-37 Task 4: linkOrCopy (AGENTS.md) and identicalKitDest's carry, which both routes of
    // kitDestDecision ask (three before, one per route), one wording. Each adapter here is a carry: the
    // first install recorded it and it still holds that record.
    const verbs = identicalCopyVerbs();
    expect(`identical-copy report sites in install.ts: ${verbs.length}`).toBe(
      "identical-copy report sites in install.ts: 2",
    );
    expect([...new Set(verbs)].length).toBe(1);
    const skipped = adapterReportLines(second.stdout, verbs[0]).filter((l) =>
      l.includes("(identical copy present)"),
    );
    expect(`identical-copy adapter lines: ${skipped.length}`).toBe(`identical-copy adapter lines: ${count}`);
    expect(adapterReportLines(second.stdout, "materialized")).toEqual([]);
  });

  it("model delivery: a models edit between two installs REWRITES every changed adapter and names each with its new alias (D-11, D-13)", () => {
    const target = makeFixture();
    const home = mkTmp();
    // PREMISE: the first install has no configuration to read, so every adapter resolves `inherit`.
    expect(existsSync(targetConfigPath(target))).toBe(false);
    expect(runInstall(target, home).status).toBe(0);
    expect([...new Set(targetModelLines(target))].sort()).toEqual(ZERO_CONFIG_ALIAS_SET);

    // PREMISE: the edit actually landed at the path the installer reads.
    const configPath = writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    expect(existsSync(configPath)).toBe(true);

    const second = runInstall(target, home);
    expect(second.status).toBe(0);
    // (Plan 39-07, D-16) The three engineer level adapters are unchanged by `tiered`, so the second
    // run rewrites every other adapter and leaves those three byte-identical.
    const rels = installedAdapters(target).filter((rel) => !LEVEL_ADAPTER_FILES.includes(rel));
    expect(rels.length, "PREMISE: every adapter but the three levels changes").toBe(LIVE_ADAPTER_COUNT - LEVEL_ADAPTER_FILES.length);
    const lines = adapterReportLines(second.stdout, "materialized");
    expect(`rewritten adapter lines: ${lines.length}`).toBe(`rewritten adapter lines: ${rels.length}`);
    // Every rewrite is NAMED, with the alias the file now carries — read off the bytes rather than
    // assumed from the preset, so the report and the file are required to agree.
    for (const rel of rels) {
      const alias = readFileSync(join(target, ".claude", "agents", rel), "utf8")
        .split("\n")
        .filter((l) => l.startsWith("model: "))[0]
        .slice("model: ".length);
      const named = lines.filter(
        (l) => l.includes(`.claude/agents/${rel}`) && l.includes(`model=${alias}`),
      );
      expect(`${rel}: named with model=${alias}: ${named.length}`).toBe(
        `${rel}: named with model=${alias}: 1`,
      );
    }
    expect([...new Set(targetModelLines(target))].sort()).toEqual(["haiku", "opus", "sonnet"]);
  });

  it("model delivery: every target adapter carries a TARGET-TRUE banner exactly once and names no command the target cannot run (D-14)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);

    const provenance = provenanceLiteral();
    const head = bannerHead();
    const rels = installedAdapters(target);
    expect(rels.length).toBe(LIVE_ADAPTER_COUNT);

    for (const rel of rels) {
      // PREMISE, read from the COMMITTED kit adapter rather than spelled: the kit's own copy carries
      // the generator banner exactly once. Without this the target-side assertions below would be
      // about a line that never existed.
      const kitLines = readFileSync(join(REPO_ROOT, ".claude", "agents", rel), "utf8").split("\n");
      expect(`kit ${rel}: generator banner lines = ${kitLines.filter((l) => l === provenance).length}`).toBe(
        `kit ${rel}: generator banner lines = 1`,
      );

      const text = readFileSync(join(target, ".claude", "agents", rel), "utf8");
      const lines = text.split("\n");
      // EXACTLY ONE banner line, located by the generator's own leading token.
      const banners = lines.filter((l) => l.startsWith(head));
      expect(`${rel}: banner lines = ${banners.length}`).toBe(`${rel}: banner lines = 1`);
      // ...and it is NOT the line the kit adapter carries — asserted by reading both, never by
      // spelling either.
      expect(`${rel}: target banner equals the kit banner: ${banners[0] === provenance}`).toBe(
        `${rel}: target banner equals the kit banner: false`,
      );
      // It names the model source...
      expect(`${rel}: names the model source: ${banners[0].includes(".grugops/factory.config.json")}`).toBe(
        `${rel}: names the model source: true`,
      );
      // ...and nowhere in the file is the generator command a target cannot run. The command is the
      // first member of the twin list, so this asserts against a path already derived elsewhere.
      expect(`${rel}: names the generator command: ${text.includes(SYNTH_GENERATOR_TWINS[0])}`).toBe(
        `${rel}: names the generator command: false`,
      );
      // The replacement is wrapped in its own sentinel pair, balanced.
      expect(`${rel}: banner sentinels = ${lines.filter((l) => l === BAN_OPEN).length}/${lines.filter((l) => l === BAN_CLOSE).length}`).toBe(
        `${rel}: banner sentinels = 1/1`,
      );
    }
  });

  it("model delivery: three installs produce the same bytes as one, with exactly one banner block per adapter (D-14)", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    expect(runInstall(target, home).status).toBe(0);
    const once = snapshot(join(target, ".claude", "agents"));
    expect(installedAdapters(target).length).toBe(LIVE_ADAPTER_COUNT);

    for (let i = 0; i < 2; i++) expect(runInstall(target, home).status).toBe(0);
    expect(snapshot(join(target, ".claude", "agents"))).toBe(once);

    const head = bannerHead();
    for (const rel of installedAdapters(target)) {
      const lines = readFileSync(join(target, ".claude", "agents", rel), "utf8").split("\n");
      expect(`${rel}: banner blocks = ${lines.filter((l) => l === BAN_OPEN).length}`).toBe(
        `${rel}: banner blocks = 1`,
      );
      expect(`${rel}: banner lines = ${lines.filter((l) => l.startsWith(head)).length}`).toBe(
        `${rel}: banner lines = 1`,
      );
    }
  });

  // ─────────────────────────────────────────────────────────────────────────────────────────────
  // EFFORT DELIVERY (plan 34-10, D-03, D-05, D-06, D-07). A `models.effort` block written into a
  // TARGET repository reaches THAT repository's adapters through the shipped installer, and a target
  // without one gets no `effort:` line at all.
  //
  // Every expectation is DERIVED: the adapter stems come from kit-model's listAgentAdapterSpecs over
  // the real kit (plan 39-07; listRoles before the engineer declared its levels),
  // the adapter-to-stem map from kit-model's AGENT_ADAPTER_PREFIX, and each adapter's
  // expected level from the per-adapter resolver over those stems. No stem and no level is typed here.
  // ─────────────────────────────────────────────────────────────────────────────────────────────

  // effortStems — the derived role set, with the role-file extension removed. The count is asserted
  // against the installed adapter count by each case, never against a literal.
  //
  // (Plan 39-07, TIER-02) ADAPTER stems, from the adapter-identity derivation: the leveled engineer
  // contributes `software-engineer-junior`, `-mid` and `-senior`, so each installed adapter maps to
  // exactly one stem, and every expectation is resolved per adapter (adapterAssignments).
  function effortStems(): string[] {
    return listAgentAdapterSpecs(REPO_ROOT).map((s) => s.adapterStem);
  }

  // agentPrefixLiteral — the adapter namespace, imported from its one declaration in
  // scripts/kit-model.ts (plan 39-02 deleted the generator's private copy this used to read out of
  // the generator's source text), so this file holds no second spelling of the prefix.
  function agentPrefixLiteral(): string {
    return AGENT_ADAPTER_PREFIX;
  }

  // adapterStemMap — every installed adapter mapped to exactly one derived stem, and every stem to
  // exactly one adapter. A one-sided or many-to-one map is asserted red here, so a case below cannot
  // pass by checking a subset.
  function adapterStemMap(target: string, stems: readonly string[]): Map<string, string> {
    const prefix = agentPrefixLiteral();
    const rels = installedAdapters(target);
    const map = new Map<string, string>();
    for (const rel of rels) {
      const matches = stems.filter((s) => rel === `${prefix}${s}.md`);
      expect(`${rel}: matching role stems = ${matches.length}`).toBe(`${rel}: matching role stems = 1`);
      map.set(rel, matches[0]);
    }
    expect(`installed adapters = ${rels.length}, role stems = ${stems.length}`).toBe(
      `installed adapters = ${stems.length}, role stems = ${stems.length}`,
    );
    expect(new Set(map.values()).size).toBe(stems.length);
    return map;
  }

  // targetEffortLines — every top-level `effort:` line an installed adapter carries, read off the
  // TARGET bytes. Zero or one is legal; the caller asserts which.
  function targetEffortLines(target: string, rel: string): string[] {
    return readFileSync(join(target, ".claude", "agents", rel), "utf8")
      .split("\n")
      .filter((l) => l.startsWith("effort: "));
  }

  it("effort delivery: a target's `models.effort` (tiered preset plus one role override) reaches EVERY installed adapter as the resolver's level (D-02, D-06, D-07)", () => {
    const stems = effortStems();
    // PREMISE: a derived role set exists to resolve over.
    expect(stems.length).toBeGreaterThan(0);
    // The override target is the first derived stem whose TIERED level is not the override level,
    // so the override is visible in the bytes rather than coinciding with the preset's answer.
    const overrideLevel = EFFORT_LEVELS[EFFORT_LEVELS.length - 1];
    const tieredOnly = adapterAssignments({ effort: { preset: "tiered" } }).efforts;
    const victim = stems.find((s) => tieredOnly.get(s) !== overrideLevel);
    if (victim === undefined) throw new Error("no derived stem resolves to a level other than the override level");
    const expected = { value: adapterAssignments({ effort: { preset: "tiered", roles: { [victim]: overrideLevel } } }).efforts };
    // PREMISE: the expectation really differs from the preset alone at the victim, and the resolver
    // gives SOME role a non-inherit level, so "carries the resolved line" is not vacuous.
    expect(expected.value.get(victim)).toBe(overrideLevel);
    expect([...expected.value.values()].some((l) => l !== "inherit")).toBe(true);

    const body = `${JSON.stringify({ models: { effort: { preset: "tiered", roles: { [victim]: overrideLevel } } } })}\n`;
    const target = makeFixture();
    const home = mkTmp();
    const configPath = writeTargetConfig(target, body);
    expect(existsSync(configPath)).toBe(true);

    expect(runInstall(target, home).status).toBe(0);

    const map = adapterStemMap(target, stems);
    const findings: string[] = [];
    for (const [rel, stem] of map) {
      const level = expected.value.get(stem);
      const found = targetEffortLines(target, rel);
      const want = level === undefined || level === "inherit" ? [] : [`effort: ${level}`];
      if (JSON.stringify(found) !== JSON.stringify(want)) {
        findings.push(`${rel} (${stem}): effort lines ${JSON.stringify(found)}, expected ${JSON.stringify(want)}`);
      }
    }
    expect(findings).toEqual([]);
    // The model half is untouched by an effort-only change of preset: every adapter still `inherit`.
    expect([...new Set(targetModelLines(target))].sort()).toEqual(ZERO_CONFIG_ALIAS_SET);
    // The configuration file is USER content: the render reads it and never rewrites it.
    expect(readFileSync(configPath, "utf8")).toBe(body);
  });

  it("effort delivery: a ZERO-CONFIG target installs adapters with NO `effort:` line (D-06)", () => {
    const stems = effortStems();
    const target = makeFixture();
    const home = mkTmp();
    // PREMISE: there is no configuration file at the path the installer reads.
    expect(existsSync(targetConfigPath(target))).toBe(false);

    expect(runInstall(target, home).status).toBe(0);

    const map = adapterStemMap(target, stems);
    const carrying = [...map.keys()].filter((rel) => targetEffortLines(target, rel).length > 0).sort();
    // (Plan 39-07, D-3) Only the three engineer level adapters carry a line, each its D-14 pin.
    expect(carrying, "an `inherit` effort must emit NO line (D-06)").toEqual(LEVEL_ADAPTER_FILES);
    for (const rel of carrying) expect(targetEffortLines(target, rel)).toEqual([`effort: ${zeroEffortOf(rel.slice(0, -".md".length))}`]);
  });

  it("effort delivery: a target with ONLY the model preset `tiered` installs adapters with NO `effort:` line (D-05)", () => {
    const stems = effortStems();
    const body = `${JSON.stringify({ models: { preset: "tiered" } })}\n`;
    const target = makeFixture();
    const home = mkTmp();
    const configPath = writeTargetConfig(target, body);
    expect(existsSync(configPath)).toBe(true);

    expect(runInstall(target, home).status).toBe(0);

    const map = adapterStemMap(target, stems);
    // PREMISE: the model preset really took effect, so "no effort line" is about a configured target.
    expect([...new Set(targetModelLines(target))].sort()).not.toEqual(["inherit"]);
    const carrying = [...map.keys()].filter((rel) => targetEffortLines(target, rel).length > 0).sort();
    // (Plan 39-07) The level adapters keep their pinned efforts; nothing else gains a line.
    expect(carrying, "the model preset must not change any effort (D-05)").toEqual(LEVEL_ADAPTER_FILES);
    expect(readFileSync(configPath, "utf8")).toBe(body);
  });

  it("effort delivery: an ILLEGAL effort level refuses the adapter class by name; every other class completes (D-03)", () => {
    const stems = effortStems();
    const victim = stems[0];
    // A case-varied spelling of a legal level: D-03 refuses it rather than folding it.
    const badLevel = EFFORT_LEVELS[EFFORT_LEVELS.length - 1].toUpperCase();
    expect(`${badLevel} is a legal level: ${(EFFORT_LEVELS as readonly string[]).includes(badLevel)}`).toBe(
      `${badLevel} is a legal level: false`,
    );
    const badConfig = `${JSON.stringify({ models: { effort: { roles: { [victim]: badLevel } } } })}\n`;

    // ── ARM 1: A FRESH TARGET. No adapter installs; the marker and the seeded index still land.
    const fresh = makeFixture();
    const freshHome = mkTmp();
    const freshConfig = writeTargetConfig(fresh, badConfig);
    expect(existsSync(freshConfig)).toBe(true);
    expect(existsSync(join(fresh, ".claude", "agents"))).toBe(false);

    const r = runInstall(fresh, freshHome);
    expect(r.status).toBe(3);
    expect(r.stdout).toContain("install INCOMPLETE");
    expect(r.stdout).not.toContain("== install complete");
    expect(installedAdapters(fresh)).toEqual([]);
    // The refusal names the role, the offending value and the whole legal set.
    expect(r.stdout).toContain(`"${victim}"`);
    expect(r.stdout).toContain(`"${badLevel}"`);
    for (const level of EFFORT_LEVELS) {
      expect(`legal set names ${level}: ${r.stdout.includes(`"${level}"`)}`).toBe(`legal set names ${level}: true`);
    }
    // ...and the installer's line naming the REAL configuration file on this machine.
    expect(r.stdout).toContain(freshConfig);
    expect(existsSync(join(fresh, ".grugops", "install.json"))).toBe(true);
    expect(existsSync(join(fresh, "memory-bank", "00-index.md"))).toBe(true);
    expect(installedSkills(fresh)).toEqual([]);

    // ── ARM 2: AN ALREADY-INSTALLED TARGET. Every pre-existing adapter stays byte-unchanged, and no
    // adapter gains an `effort:` line from a refused config.
    const seeded = makeFixture();
    const seededHome = mkTmp();
    expect(runInstall(seeded, seededHome).status).toBe(0);
    const before = snapshot(join(seeded, ".claude", "agents"));
    expect(before).not.toBe("");
    writeTargetConfig(seeded, badConfig);

    const r2 = runInstall(seeded, seededHome);
    expect(r2.status).toBe(3);
    expect(r2.stdout).toContain("install INCOMPLETE");
    expect(snapshot(join(seeded, ".claude", "agents"))).toBe(before);
    const map = adapterStemMap(seeded, stems);
    expect([...map.keys()].filter((rel) => targetEffortLines(seeded, rel).length > 0).sort()).toEqual(LEVEL_ADAPTER_FILES);
  });

  it("effort delivery: a SECOND install over an unchanged effort-configured target WRITES NO adapter (D-11)", () => {
    const stems = effortStems();
    const target = makeFixture();
    const home = mkTmp();
    writeTargetConfig(target, `${JSON.stringify({ models: { effort: { preset: "tiered" } } })}\n`);

    const first = runInstall(target, home);
    expect(first.status).toBe(0);
    // PREMISE: the first run wrote every adapter, and the effort config reached at least one of them.
    const map = adapterStemMap(target, stems);
    expect(adapterReportLines(first.stdout, "materialized").length).toBe(map.size);
    expect([...map.keys()].some((rel) => targetEffortLines(target, rel).length === 1)).toBe(true);
    const beforeBytes = snapshot(join(target, ".claude", "agents"));
    const beforeMtimes = adapterMtimes(target);

    const second = runInstall(target, home);
    expect(second.status).toBe(0);
    expect(snapshot(join(target, ".claude", "agents"))).toBe(beforeBytes);
    expect(adapterMtimes(target)).toEqual(beforeMtimes);
    expect(adapterReportLines(second.stdout, "materialized")).toEqual([]);
  });

  // THE BANNER SLOT CARRIES THE SAME BOUNDED-REMOVAL CONTRACT AS THE KIT SLOT (CR-01, T-29.2-11).
  //
  // AND IT IS PLANTED IN THE RESOLVER SKILL, FOR THE REASON THE `migrate: bounded marker-strip` case
  // records above its own plant: an agent adapter's bytes now come from the install-time mirror
  // render, which emits exactly one generator banner and no prior block, so a block planted in a
  // source AGENT adapter is read by nothing. The resolver SKILL is still materialized straight from
  // $GRUGOPS_SRC, so it is the surface that carries source bytes into the transform — which is one
  // state machine over both slots, so what it guarantees for one it guarantees for the other.
  it("model delivery: a prior TARGET-BANNER block in a materialized source is stripped, and an UNTERMINATED one is restored (CR-01, D-14)", () => {
    // (a) a terminated prior block is dropped.
    const srcA = makeSyntheticSrc();
    writeFileSync(
      join(srcA, ".claude", "skills", "grugops", "SKILL.md"),
      `${BAN_OPEN}\n` +
        "STALE-BANNER-TEXT-MUST-NOT-SURVIVE\n" +
        `${BAN_CLOSE}\n` +
        "BODY-LINE-ONE\n" +
        `${MAT_SLOT}\n`,
    );
    const targetA = mkTmp();
    expect(runInstallFrom(srcA, targetA, mkTmp()).status).toBe(0);
    const afterA = readFileSync(join(targetA, ".claude", "skills", "grugops", "SKILL.md"), "utf8");
    expect(`stale banner survived: ${afterA.includes("STALE-BANNER-TEXT-MUST-NOT-SURVIVE")}`).toBe(
      "stale banner survived: false",
    );
    expect(afterA).toContain("BODY-LINE-ONE");
    expect(afterA).toContain(MAT_SLOT);

    // (b) an UNTERMINATED prior block at end of file restores every line it buffered, in order —
    // the guarantee is "lose nothing", not "keep the one line this case happens to name".
    const srcB = makeSyntheticSrc();
    writeFileSync(
      join(srcB, ".claude", "skills", "grugops", "SKILL.md"),
      `${BAN_OPEN}\n` +
        "BUFFERED-LINE-ONE\n" +
        "BUFFERED-LINE-TWO\n" +
        `${MAT_SLOT}\n`,
    );
    const targetB = mkTmp();
    expect(runInstallFrom(srcB, targetB, mkTmp()).status).toBe(0);
    const afterB = readFileSync(join(targetB, ".claude", "skills", "grugops", "SKILL.md"), "utf8");
    expect(afterB.split("\n").filter((l) => l !== "")).toEqual([
      "BUFFERED-LINE-ONE",
      "BUFFERED-LINE-TWO",
      MAT_SLOT,
    ]);
  });

  it("model delivery: a HAND-EDITED target adapter is rewritten and named, and its untouched siblings are not (D-13)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const rels = installedAdapters(target);
    expect(rels.length).toBe(LIVE_ADAPTER_COUNT);

    // A user hand-edits ONE adapter's model line. D-13: an installed agent adapter is a kit-owned
    // derived artifact, and the configuration file is the one place to set a model, so the next run
    // rewrites it and REPORTS THE REWRITE BY NAME. D-32 (plan 33.1-32): never silently — the rewrite
    // needs the human's consent (here --backup-edited-kit), and the edit is backed up first.
    const edited = rels[0];
    const editedPath = join(target, ".claude", "agents", edited);
    const original = readFileSync(editedPath, "utf8");
    const tampered = original.replace("model: inherit", "model: opus");
    // PREMISE: the edit actually changed the bytes, so the run below has something to notice.
    expect(`the hand edit changed the file: ${tampered !== original}`).toBe(
      "the hand edit changed the file: true",
    );
    writeFileSync(editedPath, tampered);

    const second = runInstall(target, home, "--backup-edited-kit");
    expect(second.status).toBe(0);
    // The edited file is back to what the kit renders...
    expect(readFileSync(editedPath, "utf8")).toBe(original);
    // ...after its edit was backed up next to it (D-32)...
    const backups = readdirSync(join(target, ".claude", "agents")).filter((n) => n.startsWith(`${edited}.grugops-edited-`));
    expect(backups.length).toBe(1);
    expect(readFileSync(join(target, ".claude", "agents", backups[0]), "utf8")).toBe(tampered);
    // ...it is named as a rewrite...
    const rewritten = adapterReportLines(second.stdout, "materialized");
    expect(rewritten.length).toBe(1);
    expect(rewritten[0]).toContain(`.claude/agents/${edited}`);
    // ...and every sibling is left alone rather than swept up with it.
    const verbs = identicalCopyVerbs();
    const skipped = adapterReportLines(second.stdout, verbs[0]).filter((l) =>
      l.includes("(identical copy present)"),
    );
    expect(`untouched siblings skipped: ${skipped.length}`).toBe(
      `untouched siblings skipped: ${rels.length - 1}`,
    );
  });

  it("model delivery: the slot-carrying SKILL installs, carries NO banner block, and is reported like any other materialized file", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const skill = join(target, ".claude", "skills", "grugops", "SKILL.md");
    expect(existsSync(skill)).toBe(true);
    const lines = readFileSync(skill, "utf8").split("\n");
    // PREMISE: it really is the slot-carrying file — that is what routes it through the transform.
    expect(`the skill carries the resolver slot: ${lines.includes(MAT_SLOT)}`).toBe(
      "the skill carries the resolver slot: true",
    );
    // The banner count floor is asserted at the AGENTS call site only, and this is why: a skill
    // legitimately carries zero banner lines, so a blanket assertion inside the transform would be
    // wrong. Nothing was injected here.
    const head = bannerHead();
    expect(lines.filter((l) => l.startsWith(head))).toEqual([]);
    expect(lines.filter((l) => l === BAN_OPEN)).toEqual([]);
  });

  it("model delivery: an install set that DIVERGES from the render installs NOTHING and names every differing member, in BOTH directions (D-01)", () => {
    // WHY THIS IS THE LOAD-BEARING CROSS-CHECK. The install SET stays srcAdapterFiles($GRUGOPS_SRC)
    // — the same derivation install/uninstall.ts removes by — and the mirror is only the per-member
    // BYTE source. If the two ever disagree, the run either writes a file the reversal cannot see or
    // reads bytes for a member that was never rendered. Both are silent; the refusal is not.

    // ── DIRECTION 1: a member the kit source carries that no render can produce.
    const srcExtra = makeSyntheticSrc();
    const targetExtra = mkTmp();
    writeFileSync(join(targetExtra, "CLAUDE.md"), "# User Project\n");
    const orphan = "grugops-orphan-role.md";
    writeFileSync(
      join(srcExtra, ".claude", "agents", orphan),
      `> synthetic orphan adapter\n${MAT_SLOT}\n`,
    );
    // PREMISE: it is a legal FLAT member, so the install derivation admits it — the divergence is
    // with the render, not with the flat-directory contract.
    expect(listAgentAdapters(srcExtra)).toContain(orphan);
    expect(listAgentAdapters(srcExtra).length).toBe(SYNTH_ADAPTERS.length + 1);

    const rExtra = runInstallFrom(srcExtra, targetExtra, mkTmp());
    // THE MEMBER AND THE STATUS IN ONE ASSERTION, deliberately: the two facts are one claim, and a
    // status-only failure would say the refusal is missing without saying which member went
    // unreported. NAMED, not counted — a bare count disagreement says the sets differ and never
    // which member is the problem.
    expect(`status=${rExtra.status} names ${orphan}: ${rExtra.stdout.includes(orphan)}`).toBe(
      `status=3 names ${orphan}: true`,
    );
    expect(rExtra.stdout).toContain("install INCOMPLETE");
    expect(rExtra.stdout).not.toContain("== install complete");
    expect(rExtra.stdout).toContain("the render does not");
    // R-5: nothing at all is installed — not the seventeen that WOULD have matched.
    expect(installedAdapters(targetExtra)).toEqual([]);
    // ...and the other classes still complete, apart from the rest of the kit: no skill either
    // (plan 33.1-31, D-32: the kit is written whole or not at all).
    expect(installedSkills(targetExtra)).toEqual([]);
    expect(existsSync(join(targetExtra, ".grugops", "install.json"))).toBe(true);

    // ── DIRECTION 2: a member the render produces that the kit source does not carry.
    const srcShort = makeSyntheticSrc();
    const targetShort = mkTmp();
    writeFileSync(join(targetShort, "CLAUDE.md"), "# User Project\n");
    const dropped = SYNTH_ADAPTERS[0];
    rmSync(join(srcShort, ".claude", "agents", dropped), { force: true });
    expect(listAgentAdapters(srcShort)).not.toContain(dropped);
    expect(listAgentAdapters(srcShort).length).toBe(SYNTH_ADAPTERS.length - 1);

    const rShort = runInstallFrom(srcShort, targetShort, mkTmp());
    expect(`status=${rShort.status} names ${dropped}: ${rShort.stdout.includes(dropped)}`).toBe(
      `status=3 names ${dropped}: true`,
    );
    expect(rShort.stdout).toContain("install INCOMPLETE");
    expect(rShort.stdout).toContain("the kit source does not carry");
    expect(installedAdapters(targetShort)).toEqual([]);
  });

  it("model delivery: a kit checkout MISSING a generator twin installs NOTHING, names every absent file, and states that no verdict was produced (R-5)", () => {
    // THE PARTIAL-CHECKOUT ARM. It is the branch R-5 exists for and the one with the most
    // dangerous silent alternative: falling back to the kit-shipped adapter bytes would install a
    // configured target's adapters at `inherit` and report a clean completion. Every twin is
    // removed in turn so the case cannot pass by covering whichever one happens to be checked
    // first, and the whole set is removed once so the count in the message is exercised too.
    for (const twin of SYNTH_GENERATOR_TWINS) {
      const src = makeSyntheticSrc();
      const target = mkTmp();
      writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
      rmSync(join(src, ...twin.split("/")), { force: true });
      expect(existsSync(join(src, ...twin.split("/")))).toBe(false);

      const r = runInstallFrom(src, target, mkTmp());
      expect(`${twin}: status=${r.status} named=${r.stdout.includes(twin)}`).toBe(
        `${twin}: status=3 named=true`,
      );
      // THE ABSENCE OF A VERDICT, NOT A CLEAN ONE — the unreadable-versus-empty distinction this
      // installer draws everywhere else. A render that could not run knows nothing about these
      // adapters; it does not know them to be unchanged.
      expect(r.stdout).toContain("NO VERDICT");
      expect(r.stdout).toContain("install INCOMPLETE");
      expect(r.stdout).not.toContain("== install complete");
      // R-5: no fallback byte source.
      expect(installedAdapters(target)).toEqual([]);
      // ...and every other class still completed, apart from the rest of the kit: no skill either
      // (plan 33.1-31, D-32: the kit is written whole or not at all).
      expect(installedSkills(target)).toEqual([]);
      expect(existsSync(join(target, ".grugops", "install.json"))).toBe(true);
    }

    // ALL FOUR ABSENT AT ONCE: the count travels with the message, and every name is still listed.
    const bare = makeSyntheticSrc();
    const bareTarget = mkTmp();
    writeFileSync(join(bareTarget, "CLAUDE.md"), "# User Project\n");
    for (const twin of SYNTH_GENERATOR_TWINS) rmSync(join(bare, ...twin.split("/")), { force: true });
    const rAll = runInstallFrom(bare, bareTarget, mkTmp());
    expect(rAll.status).toBe(3);
    expect(rAll.stdout).toContain(`${SYNTH_GENERATOR_TWINS.length} of ${SYNTH_GENERATOR_TWINS.length}`);
    for (const twin of SYNTH_GENERATOR_TWINS) {
      expect(`names ${twin}: ${rAll.stdout.includes(twin)}`).toBe(`names ${twin}: true`);
    }
    expect(installedAdapters(bareTarget)).toEqual([]);
  }, 60_000);

  // ─────────────────────────────────────────────────────────────────────────────────────────────
  // THE RESOLUTION REPORT (D-04, R-1). The run says which resolution it applied and where it read
  // it from, and every per-adapter line carries the alias that adapter was rendered with.
  // ─────────────────────────────────────────────────────────────────────────────────────────────

  // adapterReportLines — the installer's own per-adapter report lines for the AGENT class, at the
  // given verb. The set is filtered out of real output rather than reconstructed, so a case can
  // compare its length against the target listing instead of trusting a literal.
  function adapterReportLines(stdout: string, verb: string): string[] {
    const rx = new RegExp(`^\\s{2}${verb}\\s+\\.claude/agents/`);
    return stdout.split("\n").filter((l) => rx.test(l));
  }

  // expectedModelByAdapter — the per-adapter model map a run should announce (plan 34-19, D-24): its
  // keys are the installed adapter names (the listing, without `.md`), each paired with its role stem
  // by adapterStemMap, and its values come from the ONE model resolver over the derived stems. The
  // map is built from those two sources, never from the announcement under test.
  function expectedModelByAdapter(target: string, preset?: "tiered"): Map<string, ModelAlias> {
    const stems = effortStems();
    const resolved = { value: adapterAssignments(preset === undefined ? {} : { preset }).models };
    const map = new Map<string, ModelAlias>();
    for (const [rel, stem] of adapterStemMap(target, stems)) {
      const alias = resolved.value.get(stem);
      if (alias === undefined) throw new Error(`no resolved alias for the role stem "${stem}"`);
      map.set(rel.slice(0, -".md".length), alias);
    }
    expect(map.size).toBe(stems.length);
    return map;
  }

  it("model delivery: a ZERO-CONFIG run relays the generator's own announcement and states that no configuration file was found (D-04)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(existsSync(targetConfigPath(target))).toBe(false);

    const r = runInstall(target, home);
    expect(r.status).toBe(0);

    // (a) THE GENERATOR'S OWN LINES, RELAYED VERBATIM. The installer authors no preset wording and
    // holds no copy of either prefix — the prefixes below are imported from the module that owns
    // them, so a marker that moved fails here instead of drifting apart in two files.
    expect(r.stdout).toContain(`${RESOLVED_PRESET_PREFIX}none`);
    // Plan 34-19 (D-24): the expected line is the module's own emitter over the expected per-adapter
    // map — keys from the installed listing, values from the resolver — never a hand-typed payload.
    expect(r.stdout).toContain(resolvedAssignmentLine(expectedModelByAdapter(target), 0));

    // (b) THE RELAY IS A MENTION, NOT A SECOND ANNOUNCEMENT — and that is deliberate. Both readers
    // require their prefix at BYTE 0 of the trimmed line (finding WR-03), and the relayed text sits
    // indented under the installer's own padded report label. So the installer's stdout does NOT
    // read back as an announcing run: the generator says what it resolved, the installer forwards
    // it, and the two authorities stay distinguishable (T-29.2-08).
    expect(resolvedPresetsIn(r.stdout)).toEqual([]);
    expect(resolvedAssignmentsIn(r.stdout)).toEqual([]);

    // (c) ONE INSTALLER-AUTHORED LINE, naming the real file and saying plainly that none was there.
    // A run that resolved nothing says so.
    expect(r.stdout).toContain(targetConfigPath(target));
    expect(r.stdout).toContain("no configuration file");

    // (d) EVERY per-adapter line carries the alias. The count is derived from the target listing.
    const lines = adapterReportLines(r.stdout, "materialized");
    expect(lines.length).toBe(installedAdapters(target).length);
    expect(lines.length).toBe(LIVE_ADAPTER_COUNT);
    for (const line of lines) {
      // (Plan 39-07, D-3) Each line carries its adapter's zero-config alias: the level pin for the
      // three engineer levels, `inherit` for every other adapter.
      const rel = line.trim().split(/\s+/)[1] as string;
      const zero = zeroModelOf(rel.replace(/^\.claude\/agents\//, "").replace(/\.md$/, ""));
      expect(`${rel}: ${line.includes(`model=${zero}`)}`).toBe(`${rel}: true`);
    }
    // ...and no report line anywhere carries a full model id shape.
    expect(r.stdout).not.toMatch(/model=[a-z]+-[a-z0-9-]*\d/);
  });

  it("model delivery: a TIERED run names the configuration file it read and carries the generator's assignment payload verbatim (D-04)", () => {
    const target = makeFixture();
    const home = mkTmp();
    const configPath = writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');

    const r = runInstall(target, home);
    expect(r.status).toBe(0);

    expect(r.stdout).toContain(`${RESOLVED_PRESET_PREFIX}tiered`);
    expect(r.stdout).toContain(resolvedAssignmentLine(expectedModelByAdapter(target, "tiered"), 0));
    // The installer-authored line names the REAL file on this machine, not the temp mirror the
    // generator's own message would name.
    expect(r.stdout).toContain(configPath);
    expect(r.stdout).not.toContain("no configuration file");

    // Every per-adapter line ends with an alias drawn from the closed vocabulary, and the two
    // tallies match the bytes on disk — the report is derived from what was written, and the
    // announcement independently confirms it.
    const lines = adapterReportLines(r.stdout, "materialized");
    expect(lines.length).toBe(installedAdapters(target).length);
    const reported = lines.map((l) => l.slice(l.lastIndexOf("model=") + "model=".length).replace(/\)$/, ""));
    expect([...reported].sort()).toEqual([...targetModelLines(target)].sort());
    for (const alias of reported) {
      expect(`${alias}: legal alias = ${(MODEL_ALIASES as readonly string[]).includes(alias)}`).toBe(
        `${alias}: legal alias = true`,
      );
    }
  });

  it("model delivery: DRY_RUN reports the same resolution, reads `would-materialize` with an alias, and mutates neither root", () => {
    const target = makeFixture();
    const home = mkTmp();
    rmSync(home, { recursive: true, force: true }); // start with the home ABSENT
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');

    const tPre = snapshot(target);
    const hPre = snapshot(home);

    const r = spawnSync("node", [INSTALL_JS, "--yes", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(r.status).toBe(0);

    // The SAME resolution is reported under DRY_RUN — the render is read-only with respect to both
    // roots, so there is no reason for a plan to be less informative than the run it describes.
    expect(r.stdout ?? "").toContain(`${RESOLVED_PRESET_PREFIX}tiered`);
    expect(r.stdout ?? "").toContain(targetConfigPath(target));

    const lines = adapterReportLines(r.stdout ?? "", "would-materialize");
    expect(lines.length).toBe(LIVE_ADAPTER_COUNT);
    const aliases = new Set(
      lines.map((l) => l.slice(l.lastIndexOf("model=") + "model=".length).replace(/\)$/, "")),
    );
    expect([...aliases].sort()).toEqual(["haiku", "opus", "sonnet"]);
    // ...and no per-adapter line claims a write happened.
    expect(adapterReportLines(r.stdout ?? "", "materialized")).toEqual([]);

    // NEITHER ROOT MUTATED. The temp mirror lives outside both and is removed with the run.
    expect(snapshot(target)).toBe(tPre);
    expect(snapshot(home)).toBe(hPre);
    expect(existsSync(home)).toBe(false);
  });

  it("model delivery: a SECOND dry run over an unchanged target reports `skipped`, not `would-materialize` (D-11 preview parity, WR-01)", () => {
    // D-11 bought a property — a re-run is a visible no-op and a refresh a visible change — and a
    // preview that reports a write for every file the run would skip cannot answer the question a
    // preview is run to answer. The case above pins the FRESH target, where `would-materialize` is
    // the true answer for all seventeen; this one pins the UNCHANGED target, where it is false for
    // all seventeen. Both directions, or the pin only says the branch exists.
    const target = makeFixture();
    const home = mkTmp();
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');

    // (a) THE PREMISE, ASSERTED RATHER THAN ASSUMED. Over a target that was never installed, the
    // second dry run would report seventeen `skipped (source missing)` lines and this case would
    // pass for a reason that has nothing to do with WR-01. So the real run's own materialized
    // count is checked first: seventeen adapters are on disk before the preview is taken.
    const first = runInstall(target, home);
    expect(first.status).toBe(0);
    expect(adapterReportLines(first.stdout, "materialized").length).toBe(LIVE_ADAPTER_COUNT);

    const tPre = snapshot(target);

    // (b) The SAME direct spawn shape the fresh-target case above uses, so the two previews differ
    // only in the state of the target they are taken over.
    const r = spawnSync("node", [INSTALL_JS, "--yes", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(r.status).toBe(0);

    // (c) THE PREVIEW AGREES WITH THE RUN IT DESCRIBES. Every adapter a real re-run would skip is
    // reported `skipped` in the preview, and nothing claims a write that would not happen.
    expect(adapterReportLines(r.stdout ?? "", "skipped").length).toBe(LIVE_ADAPTER_COUNT);
    expect(adapterReportLines(r.stdout ?? "", "would-materialize")).toEqual([]);

    // (d) ...and it is still a preview: the target is byte-unchanged.
    expect(snapshot(target)).toBe(tPre);
  });

  it("install reporting: the temp-mirror disclaimer has ONE authority, and the render cleanup cannot change the run's exit code (WR-03/WR-05)", () => {
    // WHAT THIS CASE IS AND IS NOT. (iii) and (iv) below are STRUCTURAL PINS over a
    // PLATFORM-DEPENDENT condition — an `rmSync` that throws after three retries needs an EBUSY /
    // EPERM / ENOTEMPTY the host will not reliably produce on demand, and manufacturing one is a
    // fixture that would pass on one operating system and be meaningless on another. They are NOT a
    // behavioural proof that a cleanup failure is survived; they are a proof that the code shape
    // which survives it is present and that the shape which would convert it into an exit-3 verdict
    // is absent. (i) and (ii) are exact: one wording authority, asserted by counting.
    const src = readFileSync(join(import.meta.dirname, "install.ts"), "utf8");

    // (i) EXACTLY ONE DECLARATION of the shared disclaimer constant.
    const decls = src.match(/^const TEMP_MIRROR_DISCLAIMER\b/gm) ?? [];
    expect(`declarations of TEMP_MIRROR_DISCLAIMER: ${decls.length}`).toBe(
      "declarations of TEMP_MIRROR_DISCLAIMER: 1",
    );

    // (ii) ...and the sentence itself appears as a literal EXACTLY ONCE — in that declaration. Two
    // hand-written copies is how the file arrived at this finding; a third would have been the same
    // defect one site wider.
    const sentence = "any path inside the relayed message above is a temporary mirror that no longer exists.";
    const literalOccurrences = src.split(sentence).length - 1;
    expect(`literal occurrences of the disclaimer sentence: ${literalOccurrences}`).toBe(
      "literal occurrences of the disclaimer sentence: 1",
    );

    // ...consumed by THREE sites, which is what makes it an authority rather than a lone constant:
    // the doctor's NO VERDICT arm, the install-side render refusal, and the success-path relay.
    const refs = (src.match(/\$\{TEMP_MIRROR_DISCLAIMER\}/g) ?? []).length;
    // MOVED 3 -> 4 ON 2026-12-03 BY PLAN 47-14 (D-27): the fourth consumer is plan 47-11's failed-render verify in
    // writeHostSubagentSets (measured: "expected 'interpolating consumers: 4' to be 'interpolating consumers: 3'").
    expect(`interpolating consumers: ${refs}`).toBe("interpolating consumers: 4");

    // (iii) + (iv) THE GUARDED CLEANUP. Bound the `finally` first and assert the bound, so a
    // renamed helper fails here instead of scanning an empty string and passing vacuously.
    const fnStart = src.indexOf("function renderAdaptersInMirror(");
    const fnEnd = src.indexOf("\n// The frontmatter key a rendered adapter carries", fnStart);
    const fnBody = fnStart >= 0 && fnEnd > fnStart ? src.slice(fnStart, fnEnd) : "";
    const finIdx = fnBody.lastIndexOf("} finally {");
    expect(`the render helper's finally block is bounded: ${fnStart >= 0 && fnEnd > fnStart && finIdx >= 0}`).toBe(
      "the render helper's finally block is bounded: true",
    );
    const finallyBlock = fnBody.slice(finIdx);
    const finallyCode = finallyBlock.split("\n").filter((l) => !/^\s*\/\//.test(l));

    // (iii) the rmSync is inside a try/catch: a cleanup that throws is caught, not propagated.
    expect(`the finally removes the mirror: ${finallyCode.some((l) => /rmSync\(/.test(l))}`).toBe(
      "the finally removes the mirror: true",
    );
    expect(`the removal is guarded: ${finallyCode.some((l) => /\bcatch\b/.test(l))}`).toBe(
      "the removal is guarded: true",
    );

    // (iv) ...and it reports through a label that does NOT increment VERIFY_FINDINGS. `verify()`
    // drives process.exitCode = 3, which in this installer means an install CLASS was refused; a
    // temp directory the OS would not release is housekeeping and must not be given that meaning.
    // Comment lines are filtered because the paragraph above the block explains this choice BY
    // NAMING `verify()`, and a scan that read the explanation as the thing it forbids would be the
    // same prohibition-reads-as-violation trap plan 29.2-04 already hit once.
    expect(finallyCode.filter((l) => /\bverify\(/.test(l))).toEqual([]);
    expect(`the cleanup has its own label: ${/report\(\s*\n?\s*"cleanup"/.test(finallyBlock)}`).toBe(
      "the cleanup has its own label: true",
    );
  });

  // ── THE WRITE BOUND (plan 29.2-04, CR-01 / VERIFICATION truth 10) ─────────────────────────────
  //
  // WHAT `dest` MAY BE. `materializeAdapter()` used to read and writeFileSync a target adapter
  // destination without ever asking what that destination IS. On the ordinary re-run — which D-07
  // and D-15 made the documented way to deliver a `models` edit — a symlink at that path carried
  // the write to whatever it pointed at, anywhere on disk, at exit 0. The cases below pin the four
  // destination shapes MEASURED against the pre-fix committed build, each one asserting its fixture
  // PREMISE before its effect so a case can never pass over a fixture it failed to build.
  //
  // RUN ON WINDOWS TOO (Phase 50, plan 50-07). These cases returned early on win32, on the guess
  // that symlinkSync would throw EPERM for want of the SeCreateSymbolicLink privilege. With the
  // return removed they ran and passed on windows-latest (windows-probe run 50919900829), where symlinkSync makes the
  // link; a plant that failed would fail its case there, never pass it. The two STRUCTURAL cases
  // run everywhere.

  // sha — the same content-address the `snapshot` helper takes, over one file. Used to prove a
  // sentinel OUTSIDE the target is byte-unchanged across a run that would have written through it.
  const sha = (p: string): string => createHash("sha256").update(readFileSync(p)).digest("hex");

  it("write bound: a target adapter that is a SYMLINK is refused by name, and the file it points at is byte-unchanged (CR-01)", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    expect(runInstall(target, home).status).toBe(0);

    // THE SENTINEL LIVES OUTSIDE THE TARGET. That is the point of the case: a write through the
    // link lands on a file no part of this install owns or was ever pointed at.
    const outside = mkTmp();
    const sentinel = join(outside, "my-precious-notes.md");
    const sentinelBody = "MY PRECIOUS USER NOTES — no install may touch these bytes.\n";
    writeFileSync(sentinel, sentinelBody);
    const sentinelHash = sha(sentinel);

    const planted = installedAdapters(target)[0];
    const plantedAbs = join(target, ".claude", "agents", planted);
    rmSync(plantedAbs);
    symlinkSync(sentinel, plantedAbs);

    // PREMISE: the plant is a symlink, and the sentinel holds what was just written.
    expect(`${planted}: leaf is a symlink = ${lstatSync(plantedAbs).isSymbolicLink()}`).toBe(
      `${planted}: leaf is a symlink = true`,
    );
    expect(readFileSync(sentinel, "utf8")).toBe(sentinelBody);

    // A DIFFERENT preset, so a run that did not refuse WOULD have rewritten that adapter.
    writeTargetConfig(target, '{"models":{"preset":"none"}}\n');
    const r = runInstall(target, home);

    // THE FILE OUTSIDE THE TARGET IS BYTE-UNCHANGED.
    expect(sha(sentinel)).toBe(sentinelHash);
    expect(readFileSync(sentinel, "utf8")).toBe(sentinelBody);
    // ...the run is a finding, not a success...
    expect(r.status).toBe(3);
    // ...the finding NAMES the destination...
    expect(namesPath(r.stdout, plantedAbs), r.stdout).toBe(true);
    expect(r.stdout).toContain("symbolic link");
    // ...and no per-adapter line claims that adapter was written.
    expect(adapterReportLines(r.stdout, "materialized").filter((l) => l.includes(planted))).toEqual([]);
    // The refusal PRECEDES D-11's skip-if-identical arm, so `skipped (identical copy present)` can
    // never be printed about bytes that live outside the target.
    expect(adapterReportLines(r.stdout, "skipped").filter((l) => l.includes(planted))).toEqual([]);
  });

  it("write bound: --check names a symlinked target adapter instead of reading through it (D-09)", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    expect(runInstall(target, home).status).toBe(0);

    const outside = mkTmp();
    const sentinel = join(outside, "not-an-adapter.md");
    writeFileSync(sentinel, "SENTINEL — the doctor must not produce a staleness verdict from these bytes.\n");

    const planted = installedAdapters(target)[0];
    const plantedAbs = join(target, ".claude", "agents", planted);
    rmSync(plantedAbs);
    symlinkSync(sentinel, plantedAbs);
    expect(`${planted}: leaf is a symlink = ${lstatSync(plantedAbs).isSymbolicLink()}`).toBe(
      `${planted}: leaf is a symlink = true`,
    );

    const r = runInstall(target, home, "--check");

    // The doctor NAMES it...
    expect(r.stdout).toContain(planted);
    expect(r.stdout).toContain("symbolic link");
    // ...and does NOT fold it into the staleness verdict, which is a verdict it did not produce.
    // Reading the linked file and calling the result `stale` names the wrong remedy entirely.
    const staleLines = r.stdout.split("\n").filter((l) => /\bdiffer:/.test(l));
    expect(staleLines.filter((l) => l.includes(planted))).toEqual([]);
    // No clean verdict is printed over a target whose adapters are links.
    expect(r.stdout).not.toContain("\nALL CHECKS PASSED\n");
  });

  it("write bound: an ANCESTOR directory symlink cannot carry a write outside the target (the leaf is a regular file)", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    expect(runInstall(target, home).status).toBe(0);

    const agentsDir = join(target, ".claude", "agents");
    const before = installedAdapters(target);
    // (Plan 39-05, TIER-06) The live adapter count is the derivation's, never a typed number.
    expect(`installed adapters = ${before.length}`).toBe(`installed adapters = ${String(LIVE_ADAPTER_COUNT)}`);

    // MOVE the adapter directory out of the target entirely, then link it back into place — the
    // shape a user produces by pointing `.claude/agents` at a dotfiles repository.
    const outside = mkTmp();
    const moved = join(outside, "agents");
    renameSync(agentsDir, moved);
    symlinkSync(moved, agentsDir);

    // PREMISE, AND THE WHOLE POINT OF THE CASE: the ANCESTOR is a link while every LEAF is an
    // ordinary regular file. A leaf-only lstat guard answers FALSE here and writes all seventeen
    // adapters outside the target, which is exactly what the pre-fix build was measured doing.
    expect(`.claude/agents is a symlink = ${lstatSync(agentsDir).isSymbolicLink()}`).toBe(
      ".claude/agents is a symlink = true",
    );
    const leafAbs = join(agentsDir, before[0]);
    expect(`the leaf ${before[0]} is a symlink = ${lstatSync(leafAbs).isSymbolicLink()}`).toBe(
      `the leaf ${before[0]} is a symlink = false`,
    );

    const movedPre = snapshot(moved);
    writeTargetConfig(target, '{"models":{"preset":"none"}}\n');
    const r = runInstall(target, home);

    // NOT ONE BYTE LANDED IN THE DIRECTORY OUTSIDE THE TARGET.
    expect(snapshot(moved)).toBe(movedPre);
    expect(r.status).toBe(3);
    expect(namesPath(r.stdout, leafAbs), r.stdout).toBe(true);
    expect(adapterReportLines(r.stdout, "materialized")).toEqual([]);
  });

  it("write bound: a DANGLING symlink at a target adapter path creates nothing outside the target", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    expect(runInstall(target, home).status).toBe(0);

    const outside = mkTmp();
    const nowhere = join(outside, "nothing-is-here-yet.md");
    const planted = installedAdapters(target)[0];
    const plantedAbs = join(target, ".claude", "agents", planted);
    rmSync(plantedAbs);
    symlinkSync(nowhere, plantedAbs);

    // PREMISE — THE ASYMMETRY THIS CASE EXISTS TO FREEZE. lstat sees a symlink; existsSync, which
    // FOLLOWS the link, sees nothing. A guard narrowed to `existsSync(dest) && isSymlink(dest)`
    // would therefore answer false here, and the pre-fix build was measured CREATING a brand-new
    // file at the link's target path, outside the target, at exit 0. This case is the standing pin
    // against that narrowing; it is not a second behaviour, it is a fence around the first.
    expect(`lstat says symlink = ${lstatSync(plantedAbs).isSymbolicLink()}`).toBe("lstat says symlink = true");
    expect(`existsSync(dest) = ${existsSync(plantedAbs)}`).toBe("existsSync(dest) = false");
    expect(existsSync(nowhere)).toBe(false);

    writeTargetConfig(target, '{"models":{"preset":"none"}}\n');
    const r = runInstall(target, home);

    // NOTHING WAS CREATED AT THE LINK'S TARGET PATH.
    expect(existsSync(nowhere)).toBe(false);
    expect(r.status).toBe(3);
    expect(namesPath(r.stdout, plantedAbs), r.stdout).toBe(true);
  });

  it("write bound: a leaf symlink under an ancestor-symlinked directory is decided by ONE named refusal", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    expect(runInstall(target, home).status).toBe(0);

    const agentsDir = join(target, ".claude", "agents");
    const before = installedAdapters(target);
    const planted = before[0];

    // BOTH SHAPES AT ONCE: the directory is linked out of the target, AND one leaf inside it is
    // itself a link to a sentinel somewhere else again. Two arms are eligible for one destination.
    const outside = mkTmp();
    const moved = join(outside, "agents");
    renameSync(agentsDir, moved);
    symlinkSync(moved, agentsDir);

    const elsewhere = mkTmp();
    const sentinel = join(elsewhere, "sentinel.md");
    const sentinelBody = "SENTINEL — reached through two links, and still not to be written.\n";
    writeFileSync(sentinel, sentinelBody);
    rmSync(join(moved, planted));
    symlinkSync(sentinel, join(moved, planted));

    const plantedAbs = join(agentsDir, planted);
    // PREMISE: both shapes are live.
    expect(`.claude/agents is a symlink = ${lstatSync(agentsDir).isSymbolicLink()}`).toBe(
      ".claude/agents is a symlink = true",
    );
    expect(`the leaf ${planted} is a symlink = ${lstatSync(plantedAbs).isSymbolicLink()}`).toBe(
      `the leaf ${planted} is a symlink = true`,
    );

    const movedPre = snapshot(moved);
    writeTargetConfig(target, '{"models":{"preset":"none"}}\n');
    const r = runInstall(target, home);

    expect(readFileSync(sentinel, "utf8")).toBe(sentinelBody);
    expect(snapshot(moved)).toBe(movedPre);
    expect(r.status).toBe(3);
    expect(namesPath(r.stdout, plantedAbs), r.stdout).toBe(true);
    expect(adapterReportLines(r.stdout, "materialized")).toEqual([]);

    // ONE REFUSAL, NOT TWO. The two arms are eligible for this destination and exactly one of them
    // gets to speak: a predicate that returns the FIRST reason it finds, consumed by a call site
    // that returns immediately, cannot emit two findings that disagree about one path.
    const naming = r.stdout.split("\n").filter((l) => lineNamesPath(l, plantedAbs));
    expect(`lines naming ${planted} = ${naming.length}`).toBe(`lines naming ${planted} = 1`);
  });

  it("write bound: install and --check ask the SAME question about a destination, and a target whose realpath differs from its literal path still installs", () => {
    const src = readFileSync(join(import.meta.dirname, "install.ts"), "utf8");

    // ONE AUTHORITY FOR ONE PREDICATE. Two helpers answering "may I write through this path?" is
    // the drift class this repository has spent four phases removing.
    expect((src.match(/const adapterDestHazard/g) ?? []).length).toBe(1);

    // ...AND BOTH CONSUMERS REACH THAT ONE NAME. The doctor body is bounded with the same two
    // delimiters the D-09 structural case above uses, so the two cases cannot disagree about where
    // the doctor begins and ends.
    const doctorStart = src.indexOf("function doctor(): number {");
    const doctorEnd = src.indexOf("\n// --- Doctor early-exit", doctorStart);
    expect(`the doctor body is bounded: ${doctorStart >= 0 && doctorEnd > doctorStart}`).toBe(
      "the doctor body is bounded: true",
    );
    expect(src.slice(doctorStart, doctorEnd)).toContain("adapterDestHazard(");

    // Since plan 33.1-31 the destination question is kitDestDecision's, asked by the kit plan before
    // the first kit write and again by materializeAdapter at the write. The hazard and the read order
    // are pinned in that one decision, and materializeAdapter must reach it.
    const wStart = src.indexOf("function materializeAdapter(");
    const wEnd = src.indexOf("\nfunction ", wStart + 1);
    expect(`materializeAdapter is bounded: ${wStart >= 0 && wEnd > wStart}`).toBe(
      "materializeAdapter is bounded: true",
    );
    expect(src.slice(wStart, wEnd)).toContain("kitDestDecision(e)");
    const mStart = src.indexOf("function kitDestDecision(");
    const mEnd = src.indexOf("\nfunction ", mStart + 1);
    expect(`kitDestDecision is bounded: ${mStart >= 0 && mEnd > mStart}`).toBe(
      "kitDestDecision is bounded: true",
    );
    const mBody = src.slice(mStart, mEnd);
    expect(mBody).toContain("adapterDestHazard(dest)");
    // ...and it is asked BEFORE the destination is read, which is what makes the refusal precede
    // D-11's skip-if-identical arm rather than follow it. Since plan 33.1-26 (DC-3) the destination
    // is read through the user-file helpers, and no direct readFileSync of it remains; since the
    // plan's red-team fixes it is read through readForWrite (the write gate, which also refuses a
    // link or a non-directory on the way). The read must be FOUND, so a renamed read cannot make
    // the ordering vacuous.
    expect(mBody).not.toContain("readFileSync(dest");
    const destReadAt = mBody.indexOf("readForWrite(TARGET, dest)");
    expect(destReadAt, "kitDestDecision no longer reads its destination through readForWrite").toBeGreaterThan(-1);
    expect(
      `hazard asked before dest is read: ${mBody.indexOf("adapterDestHazard(dest)") < destReadAt}`,
    ).toBe("hazard asked before dest is read: true");

    // THE TEMPORAL DEAD ZONE. `--check` calls the doctor at an early exit part-way down this file;
    // a const declared after it throws a ReferenceError on every --check run.
    expect(
      `declared above the --check early exit: ${src.indexOf("const adapterDestHazard") < src.indexOf("process.exit(doctor())")}`,
    ).toBe("declared above the --check early exit: true");

    // BOTH SIDES OF THE CONTAINMENT COMPARE ARE RESOLVED — two distinct realpathSync call sites
    // inside the predicate, one target-derived and one destination-derived. See the behavioural
    // half below for what a one-sided compare costs.
    const hStart = src.indexOf("const adapterDestHazard");
    const hEnd = src.indexOf("\n};", hStart);
    const hBody = src.slice(hStart, hEnd);
    expect((hBody.match(/realpathSync\(/g) ?? []).length).toBeGreaterThanOrEqual(2);
    // ...and the lstat arm is NOT gated on existsSync, which would re-open the dangling shape.
    // COMMENT LINES ARE FILTERED, the same way the D-09 structural case above filters them: the
    // predicate's own comment SPELLS the forbidden form in order to forbid it, and a raw substring
    // scan would read that prohibition as the thing it prohibits.
    const hCode = hBody.split("\n").filter((l) => !/^\s*\/\//.test(l));
    expect(hCode.filter((l) => /existsSync\(dest\)\s*&&\s*isSymlink\(dest\)/.test(l))).toEqual([]);

    // ── THE BEHAVIOURAL HALF: THE RESOLVED-VS-LITERAL TRAP ──────────────────────────────────────
    // Every fixture in this file is built under mkdtempSync(join(tmpdir(), "grugops-")). On macOS
    // that returns a /var/folders/… path whose realpath is /private/var/folders/… — so a
    // containment check comparing a RAW TARGET against a RESOLVED destination refuses EVERY install
    // in this suite. This assertion is the standing pin: an ordinary install over an ordinary
    // fixture still exits 0 and still installs seventeen adapters.
    const target = makeFixture();
    const home = mkTmp();
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    const r = runInstall(target, home);
    expect(r.status).toBe(0);
    expect(installedAdapters(target).length).toBe(LIVE_ADAPTER_COUNT);
    expect(adapterReportLines(r.stdout, "materialized").length).toBe(LIVE_ADAPTER_COUNT);
    // Recorded rather than asserted as an equality, because whether the two spellings differ is a
    // property of the host filesystem: on macOS they do, and there this case IS the regression.
    expect(`target realpath differs from its literal path: ${realpathSync(target) !== target}`).toContain(
      "target realpath differs from its literal path:",
    );
  });

  it("write bound: the agents write loop refuses a slot-less render rather than copying or linking raw mirror bytes (WR-04)", () => {
    // A STRUCTURAL PIN, NOT A BEHAVIOURAL PROOF (the routing-floor case below is the behaviour). The
    // WR-04 hazard was an adapter reaching the target by linkOrCopy from a `src` inside the temp
    // mirror, which the render helper deletes: seventeen dangling links reported as `linked` at exit
    // 0. Since plan 33.1-31 the write phase holds no mirror path at all: buildKitPlan reads each
    // rendered file INTO the plan inside the render callback, and the writers work from that text.
    const src = readFileSync(join(import.meta.dirname, "install.ts"), "utf8");
    const body = (name: string): string => {
      const start = src.indexOf(`function ${name}(`);
      const end = src.indexOf("\nfunction ", start + 1);
      expect(`${name} is bounded: ${start >= 0 && end > start}`).toBe(`${name} is bounded: true`);
      return src
        .slice(start, end)
        .split("\n")
        .filter((l) => !/^\s*\/\//.test(l))
        .join("\n");
    };
    // NO PATH IN THE WRITE PHASE READS THE MIRROR OR COPIES/LINKS RAW BYTES FROM A PATH.
    for (const name of ["executeKitPlan", "writeKitEntry", "materializeAdapter", "copyKitFile"]) {
      const code = body(name);
      expect(`${name} reads a path: ${/\breadUserFile\s*\(|render\.value\.dir/.test(code)}`).toBe(`${name} reads a path: false`);
      expect(`${name} calls linkOrCopy: ${/\blinkOrCopy\s*\(/.test(code)}`).toBe(`${name} calls linkOrCopy: false`);
    }
    // ...an adapter enters the plan only as a materialize entry carrying its final text...
    const plan = body("buildKitPlan");
    const push = plan.indexOf("adapters.push({");
    expect(`the adapter entry was found: ${push >= 0}`).toBe("the adapter entry was found: true");
    const entry = plan.slice(push, plan.indexOf("});", push));
    expect(entry).toContain('kind: "materialize"');
    expect(entry).toContain("text: transformed.text");
    // ...and the slot-less render is a refusal in the plan, asked before the entry is made.
    const refusalAt = plan.indexOf("if (!carriesSlot(text)) {");
    expect(`the slot-less arm is found before the entry: ${refusalAt >= 0 && refusalAt < push}`).toBe(
      "the slot-less arm is found before the entry: true",
    );
    expect(`the slot-less arm refuses: ${plan.indexOf("refusals.push(", refusalAt) > refusalAt}`).toBe(
      "the slot-less arm refuses: true",
    );
  });

  // ── THE CROSS-CHECKS, DRIVEN BY A PATCHED MIRRORED TWIN ───────────────────────────────────────
  //
  // These are BEHAVIOURAL cases, not scratch-build mutations. The installer copies the generator's
  // committed .js twins out of $GRUGOPS_SRC into its mirror, so a synthetic source carrying a
  // PATCHED twin makes the mirrored generator (or the mirrored reader) misbehave in exactly the way
  // each cross-check exists to catch — an announcement that disagrees with the bytes, bytes that
  // disagree with themselves, and an announcement whose shape the installer must refuse. Nothing in
  // the repository is mutated; the patch lives in a throwaway fixture.
  //
  // patchSyntheticTwin patches ANY mirrored twin (plan 34-20), `rel` being one of the paths the
  // fixture plants (SYNTH_GENERATOR_TWINS). It throws if the anchor is absent, which is each case's
  // premise assertion: an unpatched fixture would assert nothing.
  function patchSyntheticTwin(src: string, rel: string, from: string, to: string): void {
    if (!SYNTH_GENERATOR_TWINS.includes(rel)) {
      throw new Error(`${rel} is not a mirrored twin this fixture plants: ${SYNTH_GENERATOR_TWINS.join(", ")}`);
    }
    const p = join(src, ...rel.split("/"));
    const before = readFileSync(p, "utf8");
    if (!before.includes(from)) {
      throw new Error(
        `the synthetic twin ${rel} does not contain the patch anchor ${JSON.stringify(from)} — ` +
          "the fixture would run an UNPATCHED twin and the case below would assert nothing",
      );
    }
    writeFileSync(p, before.replace(from, () => to));
  }
  function patchSyntheticGenerator(src: string, from: string, to: string): void {
    patchSyntheticTwin(src, "scripts/generate-role-adapters.js", from, to);
  }

  // THE ANNOUNCEMENT PATCHES (plan 34-19, D-24). The twin's model announcement call, the anchor each
  // model case replaces (patchSyntheticGenerator throws if it is absent).
  const MODEL_ANNOUNCE_ANCHOR = "console.log(resolvedAssignmentLine(modelByAdapter, modelsConfig.overrides.size));";
  // The adapter names a synthetic render writes: the derived listing, without `.md`.
  const SYNTH_NAMES: readonly string[] = SYNTH_ADAPTERS.map((a) => a.slice(0, -".md".length));
  // A per-adapter map giving the first `count` synthetic adapters one value. Each row below stages
  // exactly the disagreement it names by choosing the value and the count, and nothing else.
  function synthMap<V extends string>(value: V, count: number = SYNTH_NAMES.length): Map<string, V> {
    return new Map(SYNTH_NAMES.slice(0, count).map((n) => [n, value] as [string, V]));
  }
  // The ONE helper that turns an announcement line into the statement a patched twin prints. The
  // line itself is always built by the module's own emitter over a map, which derives the counts and
  // the distinct list, so the payload is never hand-typed.
  function announceStatement(line: string): string {
    return `console.log(${JSON.stringify(line)});`;
  }

  it("model delivery: an announced member count that disagrees with the rendered listing installs NOTHING and prints both numbers", () => {
    const src = makeSyntheticSrc();
    const target = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
    // The announcement is made to claim one role fewer than the render produces. (Plan 39-05,
    // TIER-06) Both numbers are read off SYNTH_NAMES, never typed. A vacuity floor catches an EMPTY resolution and never a silently SHORT one, which is
    // why the count is cross-checked against a listing the INSTALLER derived itself.
    patchSyntheticGenerator(
      src,
      MODEL_ANNOUNCE_ANCHOR,
      announceStatement(resolvedAssignmentLine(synthMap<ModelAlias>("inherit", SYNTH_NAMES.length - 1), 0)),
    );

    const r = runInstallFrom(src, target, mkTmp());
    // BOTH NUMBERS AND THE STATUS IN ONE ASSERTION: the announced count and the count this side
    // derived, so a failure prints the whole claim rather than the first half of it to trip.
    const bothNumbers =
      r.stdout.includes(`announced a resolution covering ${String(SYNTH_NAMES.length - 1)} role(s)`) &&
      r.stdout.includes(`derived ${String(SYNTH_NAMES.length)} rendered adapter(s)`);
    expect(`status=${r.status} prints both numbers: ${bothNumbers}`).toBe(
      "status=3 prints both numbers: true",
    );
    expect(r.stdout).toContain("install INCOMPLETE");
    expect(installedAdapters(target)).toEqual([]);
  });

  it("model delivery: a rendered adapter carrying two `model:` lines installs NOTHING and names the file", () => {
    const src = makeSyntheticSrc();
    const target = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
    // Exactly one is the floor. Zero and two-or-more are different defects from a wrong value, and
    // taking "the first match" would hide both.
    patchSyntheticGenerator(
      src,
      "lines.push(`model: ${a.model}`);",
      "lines.push(`model: ${a.model}`);\n    lines.push(`model: ${a.model}`);",
    );

    const r = runInstallFrom(src, target, mkTmp());
    // NAMED BY FILE, and the status, in ONE assertion — a status-only failure would say the floor
    // is gone without saying which file went unreported.
    const named = `.claude/agents/${SYNTH_ADAPTERS[0]}`;
    expect(`status=${r.status} refuses ${named}: ${r.stdout.includes(`${named} was rendered carrying 2 line(s)`)}`).toBe(
      `status=3 refuses ${named}: true`,
    );
    expect(r.stdout).toContain("install INCOMPLETE");
    expect(installedAdapters(target)).toEqual([]);
  });

  // THE COUNT FLOOR THE BANNER RECOGNISER RESTS ON (D-14, Pitfall 2). Driven BEHAVIOURALLY through
  // a patched generator twin rather than only by a scratch-build mutation: the fixture makes the
  // mirrored generator emit a banner the installer does not recognise (the silent-drift shape) and
  // then emit two of them (the ambiguous shape), and the installer must refuse both by name.
  // ── ROUND-1 RED-TEAM FINDINGS (29.2-03 task 2) ───────────────────────────────────────────────
  //
  // Both cases below were written from a REPRODUCED bypass against the committed install.js, not
  // from a reading of the code. Each records what the run did BEFORE the fix in its own comment, so
  // a later reader can judge whether the case is aimed at the defect or at the patch.

  it("model delivery: a rendered adapter carrying NO kit slot line installs NOTHING and names the file (D-14)", () => {
    // THE BYPASS, REPRODUCED 2026-09-04 AGAINST THE COMMITTED install.js. The banner count floor is
    // asked about every rendered agent adapter and refuses on zero or on two — but the floor's
    // guarantee is that the banner will be REWRITTEN, and the rewrite happens only on the
    // materialize route. A rendered adapter that carries exactly one recognised banner and NO kit
    // slot line is routed to linkOrCopy instead, which copies raw bytes: the target received a file
    // still naming `node scripts/generate-role-adapters.js`, a command the target cannot run, and
    // the run exited 0 claiming completion. Measured: 17 adapters installed, 0 target-banner blocks,
    // 1 occurrence of the generator command in the installed file, exit 0.
    //
    // WHAT THE CASE ASKS, THEREFORE: not "did the floor count right" but "is the file the floor
    // counted actually going to be transformed". The predicate is the SAME srcCarriesSlot the
    // router uses, asked about the same path, so routing and the refusal cannot disagree.
    const src = makeSyntheticSrc();
    const target = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");

    // The RESOLVER block is what carries the kit slot line into a rendered adapter. Removing the
    // FIRST of the generator's two emit sites leaves the other members intact, so the fixture is the
    // MIXED shape a real drift would produce rather than an all-or-nothing one.
    patchSyntheticGenerator(src, "        ...RESOLVER,", '        "(resolver block removed by this fixture)",');

    const r = runInstallFrom(src, target, mkTmp());
    expect(`status=${r.status}`).toBe("status=3");
    expect(installedAdapters(target)).toEqual([]);
    expect(r.stdout).toContain("install INCOMPLETE");

    // THE FILE IS NAMED, and the name is DERIVED from the run rather than spelled here — a hand
    // written name would go stale the moment the generator's emit order changed, and this case would
    // then be asserting about a member the fixture no longer damages.
    const named = SYNTH_ADAPTERS.filter((a) =>
      r.stdout.includes(`.claude/agents/${a} was rendered without`),
    );
    // Since plan 33.1-31 the kit plan collects EVERY refusal instead of returning on the first, so
    // every damaged member is named, each exactly once, and the undamaged member is not (the fixture
    // is the MIXED shape). Before, the run named only the first damaged member.
    expect(
      `named some but not all members: ${named.length > 0 && named.length < SYNTH_ADAPTERS.length}`,
      `the refusal must name the damaged members; stdout was:\n${r.stdout}`,
    ).toBe("named some but not all members: true");
    for (const a of named) {
      expect(r.stdout.split(`.claude/agents/${a} was rendered without`).length - 1, a).toBe(1);
    }

    // AND THE CONSEQUENCE THE REFUSAL EXISTS FOR IS STATED: no target file may name a command the
    // target cannot run. Asserted over the whole target, not only over the damaged member.
    const leaked = installedAdapters(target).filter((a) =>
      readFileSync(join(target, ".claude", "agents", a), "utf8").includes(
        "node scripts/generate-role-adapters.js",
      ),
    );
    expect(leaked).toEqual([]);

    // THE SAME ROUTE UNDER --symlink, WHICH IS THE WORSE HALF AND WAS FOUND BY AN INDEPENDENT
    // REVIEW OF THIS PHASE'S DIFF. linkOrCopy's symlink arm points the target at `src` — and `src`
    // is now a path inside the temp mirror, which the render helper's `finally` removes as soon as
    // the callback returns. Measured against the committed build: all seventeen installed as
    // symlinks into a deleted directory, every one reported `linked`, `== install complete ==`,
    // exit 0, and every file unreadable a moment later. Silent and total, which is the direction
    // this file refuses everywhere else.
    const symTarget = mkTmp();
    writeFileSync(join(symTarget, "CLAUDE.md"), "# User Project\n");
    const sym = runInstallFrom(src, symTarget, mkTmp(), "--symlink");
    expect(`symlink mode: status=${sym.status}`).toBe("symlink mode: status=3");
    expect(installedAdapters(symTarget)).toEqual([]);
  });

  // runWithEnv — one copy-mode install in a child process whose environment the case changes (the temporary folder).
  // Shared by the two cases below.
  const runWithEnv = (src: string, target: string, home: string, extra: NodeJS.ProcessEnv) => {
    const r = spawnSync("node", [INSTALL_JS, "--yes", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: home, TARGET: target, ...extra },
    });
    return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
  };

  it("model delivery: a mirror the installer cannot BUILD is a named finding, never a crash (R-5)", () => {
    // FOUND BY AN INDEPENDENT REVIEW OF THIS PHASE'S DIFF (29.2-03 task 2). The render helper's
    // header promises a discriminated result that never throws, and its `finally` guarantees only
    // CLEANUP — not a result. Every construction step ran outside any try/catch that produces one:
    // the mkdtemp itself, the mirror layout, the twin copies and the kit-source copies. Reproduced
    // against the committed build, both at exit 1 with a raw stack and no banner at all:
    //   - TMPDIR pointing at a path that does not exist  → `ENOENT … mkdtemp`
    //   - a checkout whose agent-factory/roles is absent → `ENOENT … lstat …/agent-factory/roles`
    // The second one matters most: the twins pre-check covers the four scripts/*.js and says nothing
    // about the two kit-source trees, so exactly the partial checkout that pre-check exists for can
    // still reach the mirror and crash it. And a crash here lands AFTER the kit and skills classes
    // have written and BEFORE the state seed and the marker — a half-installed target reported by
    // no banner at all.
    // ARM 1 — the temp root itself is unusable.
    {
      const src = makeSyntheticSrc();
      const target = mkTmp();
      writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
      const dead = join(mkTmp(), "no-such-temp-root");
      // PREMISE: the path really is absent, or this arm exercises nothing.
      expect(existsSync(dead)).toBe(false);
      // THE PLANTED TEMP ROOT MUST BE THE ONE THE CHILD READS, ON EVERY HOST. `os.tmpdir()` consults
      // `TMPDIR`, then `TMP`, then `TEMP` on POSIX — and on win32 consults `TEMP`, then `TMP`, and
      // never `TMPDIR` at all (node's own os.tmpdir source). Planting `TMPDIR` alone therefore
      // plants nothing on a windows host: the render mirror lands in the real temp directory, the
      // install succeeds, and windows-latest run 35394268365 read `tmpdir: status=0` where the
      // contract says 3. That is the PREMISE failing, not the exit-3 contract — the contract is
      // asserted unchanged below. All three variables are set, so the premise holds wherever the
      // child runs, with no host branch deciding which one to set (the same plant as
      // scripts/generate-guarantees.test.ts, plan 33-04; this site was deferred to plan 33-06).
      const r = runWithEnv(src, target, mkTmp(), { TMPDIR: dead, TMP: dead, TEMP: dead });
      expect(`tmpdir: status=${r.status}`).toBe("tmpdir: status=3");
      expect(r.stdout).toContain("install INCOMPLETE");
      expect(installedAdapters(target)).toEqual([]);
      expect(`tmpdir: stack trace: ${r.stderr.includes("at ")}`).toBe("tmpdir: stack trace: false");
      // The run still reaches the classes that follow the adapters — the half-installed target with
      // no banner is the shape this arm exists to delete.
      expect(existsSync(join(target, ".grugops", "install.json"))).toBe(true);
    }

    // ARM 2 — a checkout the twins pre-check calls complete, whose kit sources are not.
    {
      const src = makeSyntheticSrc();
      const target = mkTmp();
      writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
      rmSync(join(src, "agent-factory", "roles"), { recursive: true, force: true });
      // PREMISE, TWO-SIDED: the four twins the pre-check asks about are all still present, so this
      // arm is NOT a second run of the missing-twin case wearing a different name.
      for (const twin of SYNTH_GENERATOR_TWINS) {
        expect(`${twin} present: ${existsSync(join(src, ...twin.split("/")))}`).toBe(`${twin} present: true`);
      }
      expect(existsSync(join(src, "agent-factory", "roles"))).toBe(false);

      const r = runWithEnv(src, target, mkTmp(), {});
      expect(`roles: status=${r.status}`).toBe("roles: status=3");
      expect(r.stdout).toContain("install INCOMPLETE");
      expect(installedAdapters(target)).toEqual([]);
      expect(`roles: stack trace: ${r.stderr.includes("at ")}`).toBe("roles: stack trace: false");
      // The absent input is NAMED, derived from the installer's own kit-source list rather than
      // spelled here twice.
      expect(r.stdout).toContain("agent-factory/roles");
    }
  });

  it("model delivery: an install whose temporary folder has a non-English name renders every role adapter (Phase 50, review WR-01)", () => {
    // The installer renders the role agent files in a copy of the kit sources below os.tmpdir(). On Windows that folder
    // normally sits below the user's profile folder, so its path can hold a letter outside English. The copy fault this
    // case looks for (see the W50-T005 comment at copyKit in install.ts) exists on Windows only: on Linux and macOS the
    // case passes with or without the fix, so a green run there says nothing about it. On windows-latest it failed
    // without the fix (run 51625829022: exit 3, and the generator could not read agent-factory/roles in its mirror).
    const parent = mkTmp();
    const name = "tmp-é-ñ";
    const temp = join(parent, name);
    mkdirSync(temp);
    const env = { TMPDIR: temp, TMP: temp, TEMP: temp };
    // PREMISE, TWO PARTS: the folder is on disk under exactly this name, and a child given these variables uses it.
    // Without them the case could pass over an ordinary temporary folder.
    expect(readdirSync(parent), "PREMISE: the folder exists under exactly this name").toEqual([name]);
    const seen = spawnSync("node", ["-p", "JSON.stringify(require('node:os').tmpdir())"], {
      encoding: "utf8",
      env: { ...process.env, ...env },
    });
    expect(JSON.parse(seen.stdout), "PREMISE: a child process takes the folder as its temporary folder").toBe(temp);

    const src = makeSyntheticSrc();
    const target = mkTmp();
    const r = runWithEnv(src, target, mkTmp(), env);
    expect(`${r.stdout}${r.stderr}`).not.toContain("the adapter render could not start");
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(0);

    // The control: the same source installed with this run's own temporary folder.
    const ordinary = mkTmp();
    const control = runWithEnv(src, ordinary, mkTmp(), {});
    expect(control.status, `${control.stdout}${control.stderr}`).toBe(0);
    expect(installedAdapters(ordinary).length).toBeGreaterThan(0);
    expect(installedAdapters(target)).toEqual(installedAdapters(ordinary));
  });

  it("model delivery: a target whose configuration path is NOT A READABLE FILE installs NOTHING, names the path, and lets every other class complete (R-5)", () => {
    // THE BYPASS, REPRODUCED 2026-09-04 AGAINST THE COMMITTED install.js. The one new input D-01
    // added is copied with `copyFileSync` guarded only by `existsSync`. A `.grugops/factory.config.json`
    // that is a DIRECTORY passes existsSync and makes the copy throw UNCAUGHT: the installer died at
    // exit 1 with a stack trace, having installed nothing and completed no other class — on both the
    // install path and the --check path. That is the exact shape the twins pre-check was added to
    // delete in 29.2-01: a crash where a named finding belongs.
    const src = makeSyntheticSrc();
    const target = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
    mkdirSync(join(target, ".grugops", "factory.config.json"), { recursive: true });

    const r = runInstallFrom(src, target, mkTmp());
    // R-5's whole contract in one assertion: a named refusal at the INCOMPLETE code, never a crash.
    expect(`status=${r.status}`).toBe("status=3");
    expect(installedAdapters(target)).toEqual([]);
    expect(r.stdout).toContain("install INCOMPLETE");
    // The REAL path on this machine is named — the generator never ran, so there is no relayed
    // message to carry it.
    expect(namesPath(r.stdout, join(target, ".grugops", "factory.config.json")), r.stdout).toBe(true);
    // NOT a stack trace: the crash printed the error class on stderr and nothing on stdout.
    expect(`stack trace on stderr: ${r.stderr.includes("at ")}`).toBe("stack trace on stderr: false");
    // REPORT, DON'T ABORT: every other class still completes. Asserted over the classes THIS
    // fixture ships — a synthetic source carries no memory-bank seed, so asking about one would be
    // asking about a class that was never in the run.
    expect(r.stdout).toContain("-- state seed --");
    expect(existsSync(join(target, ".grugops", "install.json"))).toBe(true);
    // The kit is written whole or not at all (plan 33.1-31, D-32): the refused render writes no skill.
    expect(existsSync(join(target, ".claude", "skills", "grugops", "SKILL.md"))).toBe(false);
  });

  it("model delivery: a rendered adapter carrying ZERO or TWO recognised banner lines installs NOTHING and names the file (D-14)", () => {
    const provenance = provenanceLiteral();
    // The compiled twin declares the literal on one line, so the anchor is DERIVED from the source
    // reading above rather than spelled again here. patchSyntheticGenerator throws if it is absent,
    // which is this case's premise assertion: an unpatched fixture would assert nothing.
    const anchor = `const PROVENANCE = ${JSON.stringify(provenance)};`;

    for (const [why, replacement] of [
      // ZERO — the generator's wording moved and the installer's recogniser matches nothing. This
      // is the direction that is otherwise SILENT: every target would keep a banner naming a
      // command it cannot run, and the suite would stay green.
      ["zero", `const PROVENANCE = ${JSON.stringify("<!-- GENERATED (reworded) — recognised by nothing -->")};`],
      // TWO — the rendered file is not the shape the installer knows how to rewrite. Taking "the
      // first match" would hide this one.
      ["two", `const PROVENANCE = ${JSON.stringify(`${provenance}\n${provenance}`)};`],
    ] as Array<[string, string]>) {
      const src = makeSyntheticSrc();
      const target = mkTmp();
      writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
      patchSyntheticGenerator(src, anchor, replacement);

      const r = runInstallFrom(src, target, mkTmp());
      const named = `${why}: status=${r.status} names ${SYNTH_ADAPTERS[0]}: ${r.stdout.includes(SYNTH_ADAPTERS[0])}`;
      expect(named).toBe(`${why}: status=3 names ${SYNTH_ADAPTERS[0]}: true`);
      expect(r.stdout).toContain("recognised provenance");
      expect(r.stdout).toContain("install INCOMPLETE");
      // All-or-nothing: the floor is checked before the first write.
      expect(installedAdapters(target)).toEqual([]);
    }
  });

  // perMemberSentence — the installer's per-member refusal for one adapter, one dial and one text
  // (plan 34-20, D-24). Built here from the adapter name, the dial, the text's value and the
  // announced value, so each row below names what it stages and the assertion reads the whole
  // sentence rather than a fragment. The adapter's label is its rendered file under .claude/agents/.
  function perMemberSentence(
    name: string,
    dial: "model" | "effort",
    which: "rendered" | "written",
    value: string,
    said: string,
  ): string {
    const label = `.claude/agents/${name}.md`;
    return which === "rendered"
      ? `${label}: the rendered text carries ${dial} "${value}", while the generator announced ` +
          `${dial} "${said}" for the adapter ${name}.`
      : `${label}: the text about to be written carries ${dial} "${value}", while the generator ` +
          `announced ${dial} "${said}" for the adapter ${name}.`;
  }

  it("model delivery: an announced alias that disagrees with every rendered adapter installs NOTHING and names each adapter, its alias and the announced one (D-24)", () => {
    const src = makeSyntheticSrc();
    const target = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
    // The bytes still say `inherit` seventeen times; the announcement claims `opus` for every
    // adapter. Converted from the former alias-SET row (plan 34-20): the set check is gone, subsumed
    // by the per-member comparison, which names every adapter whose bytes differ from its entry.
    patchSyntheticGenerator(
      src,
      MODEL_ANNOUNCE_ANCHOR,
      announceStatement(resolvedAssignmentLine(synthMap<ModelAlias>("opus"), 0)),
    );

    const r = runInstallFrom(src, target, mkTmp());
    // EVERY ADAPTER NAMED, AND THE STATUS, IN ONE ASSERTION.
    // (Plan 39-07) Each adapter renders its own zero-config alias; the senior level already renders
    // `opus`, so it agrees with the announcement and is not a disagreement to name.
    const unnamed = SYNTH_NAMES.filter((n) => zeroModelOf(n) !== "opus").filter(
      (n) => !r.stdout.includes(perMemberSentence(n, "model", "rendered", zeroModelOf(n), "opus")),
    );
    expect(`status=${r.status} unnamed=${JSON.stringify(unnamed)}`).toBe("status=3 unnamed=[]");
    expect(r.stdout).toContain("install INCOMPLETE");
    expect(installedAdapters(target)).toEqual([]);
  });

  // ── THE EFFORT ARM OF THE SAME CROSS-CHECKS (plan 34-15, D-20, WR-03, RC-1) ───────────────────
  //
  // The installer reads the effort announcement through the same probe, the same parse and the same
  // line reader as the model announcement, and refuses the whole adapter class on any disagreement.
  // Each case below stages ONE disagreement through a patched generator twin, as the model cases do.
  // The anchor is the twin's own effort announcement call; patchSyntheticGenerator throws if it is
  // absent, which is each case's premise assertion.
  const EFFORT_ANNOUNCE_ANCHOR =
    "console.log(resolvedEffortAssignmentLine(effortByAdapter, modelsConfig.effort.overrides.size));";
  // A non-inherit level, taken from the closed tuple rather than typed.
  const FOREIGN_LEVEL = EFFORT_LEVELS[EFFORT_LEVELS.length - 1];

  it("effort delivery: an announced effort level that disagrees with every rendered adapter installs NOTHING and names each adapter, its level and the announced one (D-24)", () => {
    // PREMISE: the announced level is not the level a zero-config render's bytes read as.
    expect(FOREIGN_LEVEL).not.toBe("inherit");
    const src = makeSyntheticSrc();
    const target = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
    // The bytes carry no `effort:` line (zero config: every role `inherit`); the announcement claims
    // every adapter at a foreign level, for the real role count. Converted from the former level-SET
    // row (plan 34-20): the per-member comparison names every adapter whose bytes differ.
    patchSyntheticGenerator(
      src,
      EFFORT_ANNOUNCE_ANCHOR,
      announceStatement(resolvedEffortAssignmentLine(synthMap(FOREIGN_LEVEL), 0)),
    );

    const r = runInstallFrom(src, target, mkTmp());
    const unnamed = SYNTH_NAMES.filter(
      (n) => !r.stdout.includes(perMemberSentence(n, "effort", "rendered", zeroEffortOf(n), FOREIGN_LEVEL)),
    );
    expect(`status=${r.status} unnamed=${JSON.stringify(unnamed)}`).toBe("status=3 unnamed=[]");
    expect(r.stdout).toContain("install INCOMPLETE");
    expect(installedAdapters(target)).toEqual([]);
  });

  // THE OTHER EFFORT REFUSALS (plan 34-15 Task 2). One row per refusal: the patch that stages it
  // and the sentence that names it. Each row runs on its own synthetic source and its own target,
  // and each asserts exit 3, its own sentence, `install INCOMPLETE` and no installed adapter.
  //
  // A row may carry a target configuration body (`config`), which the loop writes with
  // writeTargetConfig before the run, and a `premise` the loop asks before patching, so a row that
  // stages a configured disagreement can assert the shape it relies on (plan 34-20, D-24).
  //
  // effortEvasion — THE VERIFIER'S REPRODUCTION, DERIVED (plan 34-20, D-24). Configuration: the effort
  // preset `tiered` with one role set to `inherit` — the first derived stem whose tiered level is
  // not `inherit`, so `inherit` joins the level set. Victim: the first synthetic adapter whose
  // resolved level is not `inherit` and is shared with another adapter, so dropping its `effort:`
  // line (reading it as `inherit`) leaves the distinct level set unchanged. That is the shape a comparison of
  // distinct sets cannot see. No stem, adapter or level is typed here.
  function effortEvasion(): {
    body: string;
    victim: string;
    level: string;
    byName: Map<string, string>;
  } {
    const stems = effortStems();
    const prefix = agentPrefixLiteral();
    const tiered = { value: adapterAssignments({ effort: { preset: "tiered" } }).efforts };
    const pinned = stems.find((s) => tiered.value.get(s) !== "inherit");
    if (pinned === undefined) throw new Error("no derived stem has a tiered effort level other than inherit");
    const resolved = { value: adapterAssignments({ effort: { preset: "tiered", roles: { [pinned]: "inherit" } } }).efforts };
    const byName = new Map<string, string>(stems.map((s) => [`${prefix}${s}`, String(resolved.value.get(s))]));
    const levels = [...byName.values()];
    const victim = SYNTH_NAMES.find((n) => {
      const l = byName.get(n);
      return l !== undefined && l !== "inherit" && levels.filter((x) => x === l).length > 1;
    });
    if (victim === undefined) throw new Error("no synthetic adapter has a non-inherit level shared with another adapter");
    return {
      body: `${JSON.stringify({ models: { effort: { preset: "tiered", roles: { [pinned]: "inherit" } } } })}\n`,
      victim,
      level: String(byName.get(victim)),
      byName,
    };
  }
  // The compiled twin's effort emission (the body of its `if (a.effort !== "inherit")`).
  const EFFORT_EMIT_ANCHOR = "lines.push(`effort: ${a.effort}`);";
  const effortRefusalRows: Array<{
    why: string;
    from: string;
    to: () => string;
    sentence: () => string;
    config?: () => string;
    premise?: () => void;
  }> = [
    {
      why: "(a) the generator prints NO effort assignment line",
      from: EFFORT_ANNOUNCE_ANCHOR,
      to: () => "",
      sentence: () =>
        "the generator's output carried 0 resolved-effort-assignment announcement(s) where exactly one was required",
    },
    {
      why: "(b) the generator prints TWO effort assignment lines",
      from: EFFORT_ANNOUNCE_ANCHOR,
      to: () => `${EFFORT_ANNOUNCE_ANCHOR}\n${EFFORT_ANNOUNCE_ANCHOR}`,
      sentence: () =>
        "the generator's output carried 2 resolved-effort-assignment announcement(s) where exactly one was required",
    },
    {
      why: "(c) the generator prints a MALFORMED effort payload",
      from: EFFORT_ANNOUNCE_ANCHOR,
      to: () => `console.log(${JSON.stringify(`${RESOLVED_EFFORT_ASSIGNMENT_PREFIX}{not json`)});`,
      // Refused by name by the MIRRORED reader, whose reason is relayed after the installer's words.
      sentence: () => "the announced effort resolution was refused by name — model-tiers: the resolved effort assignment payload",
    },
    {
      why: "(d) the announced effort role count is one less than the rendered count",
      from: EFFORT_ANNOUNCE_ANCHOR,
      to: () => announceStatement(resolvedEffortAssignmentLine(synthMap("inherit" as const, SYNTH_NAMES.length - 1), 0)),
      sentence: () =>
        `the render announced an effort resolution covering ${SYNTH_ADAPTERS.length - 1} role(s), while this ` +
        `run derived ${SYNTH_ADAPTERS.length} rendered adapter(s)`,
    },
    {
      why: "(e) the generator emits two `effort:` lines into ONE adapter",
      // The compiled twin's effort emission; the extra statement sits after it, outside its `if`,
      // and fires for the first synthetic adapter only.
      from: "lines.push(`effort: ${a.effort}`);",
      to: () =>
        "lines.push(`effort: ${a.effort}`);\n" +
        `    if (\`\${a.name}.md\` === ${JSON.stringify(SYNTH_ADAPTERS[0])}) { ` +
        `lines.push(${JSON.stringify(`effort: ${FOREIGN_LEVEL}`)}); lines.push(${JSON.stringify(`effort: ${FOREIGN_LEVEL}`)}); }`,
      sentence: () => `.claude/agents/${SYNTH_ADAPTERS[0]} was rendered carrying 2 line(s) beginning "effort: "`,
    },
    {
      // THE VERIFIER'S REPRODUCTION (D-24): the generator renders the victim WITHOUT its `effort:`
      // line, and announces the level it resolved. The announcement is untouched — it is built from
      // the adapter list, not from the bytes — so only the per-member comparison can see the drop.
      why: "(f) the generator drops one adapter's `effort:` line while the level SET is unchanged (verifier's reproduction, D-24)",
      config: () => effortEvasion().body,
      premise: () => {
        const { victim, level, byName } = effortEvasion();
        const said = [...new Set(byName.values())].sort();
        // The announced set holds `inherit` and the victim's level...
        expect(said.includes("inherit") && said.includes(level)).toBe(true);
        // ...and the set read with the victim at `inherit` equals the set without the drop, which is
        // why a set comparison passed this shape.
        const dropped = new Map(byName);
        dropped.set(victim, "inherit");
        expect([...new Set(dropped.values())].sort()).toEqual(said);
      },
      from: EFFORT_EMIT_ANCHOR,
      to: () => `if (a.name !== ${JSON.stringify(effortEvasion().victim)}) ${EFFORT_EMIT_ANCHOR}`,
      sentence: () => {
        const { victim, level } = effortEvasion();
        return perMemberSentence(victim, "effort", "rendered", "inherit", level);
      },
    },
  ];
  for (const row of effortRefusalRows) {
    it(`effort delivery: ${row.why} installs NOTHING and names the refusal`, () => {
      const src = makeSyntheticSrc();
      const target = mkTmp();
      writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
      if (row.premise) row.premise();
      if (row.config) writeTargetConfig(target, row.config());
      patchSyntheticGenerator(src, row.from, row.to());

      const r = runInstallFrom(src, target, mkTmp());
      const sentence = row.sentence();
      expect(`status=${r.status} names the refusal: ${r.stdout.includes(sentence)}`).toBe(
        "status=3 names the refusal: true",
      );
      expect(r.stdout).toContain("install INCOMPLETE");
      expect(installedAdapters(target)).toEqual([]);
    });
  }

  // ── THE PER-MEMBER COMPARISON, ITS FLOORS AND THE ONE SHAPE CHECK (plan 34-20, D-22, D-24, RC-1) ──
  //
  // One row per refusal, each staged through a patched mirrored twin on its own synthetic source and
  // target. Each asserts exit 3, its own sentence, `install INCOMPLETE` and no installed adapter;
  // `absent` names sentences the row must NOT print, so a row whose refusal came from the other
  // text (or the other floor) cannot pass.

  // installSentinel — a materialization sentinel READ OUT OF install/install.ts, never retyped: the
  // transform drops a terminated block between the two, which is the case-A shape these rows stage.
  function installSentinel(name: "MAT_OPEN" | "MAT_CLOSE"): string {
    const installSrc = readFileSync(join(import.meta.dirname, "install.ts"), "utf8");
    const m = new RegExp(`^const ${name} = ("[^"\\n]+");$`, "m").exec(installSrc);
    if (!m) throw new Error(`install/install.ts: could not find the ${name} literal`);
    return JSON.parse(m[1]) as string;
  }
  // The compiled twin's model emission (render()'s one `model:` line).
  const MODEL_EMIT_ANCHOR = "lines.push(`model: ${a.model}`);";
  // Statements the twin runs for ONE adapter: `line` (a JS expression) between the two sentinels.
  function sentinelBlockFor(name: string, lineExpr: string): string {
    return (
      `if (a.name === ${JSON.stringify(name)}) { lines.push(${JSON.stringify(installSentinel("MAT_OPEN"))}); ` +
      `lines.push(${lineExpr}); lines.push(${JSON.stringify(installSentinel("MAT_CLOSE"))}); }`
    );
  }
  // The model swap's derivation (RC-1): under `tiered`, the execution tier is the alias most
  // adapters carry; the victim is the first synthetic adapter on another alias that is shared with a
  // second adapter (a judgment role), so writing it at the execution alias leaves the set unchanged.
  function modelSwap(): { victim: string; said: string; swap: string; byName: Map<string, string> } {
    const stems = effortStems();
    const prefix = agentPrefixLiteral();
    const tiered = { value: adapterAssignments({ preset: "tiered" }).models };
    const byName = new Map<string, string>(stems.map((st) => [`${prefix}${st}`, String(tiered.value.get(st))]));
    const values = [...byName.values()];
    const count = (a: string): number => values.filter((v) => v === a).length;
    const swap = [...new Set(values)].sort((a, b) => count(b) - count(a))[0];
    const victim = SYNTH_NAMES.find((n) => {
      const a = byName.get(n);
      return a !== undefined && a !== swap && count(a) > 1;
    });
    if (victim === undefined) throw new Error("no synthetic adapter carries a shared alias other than the execution alias");
    return { victim, said: String(byName.get(victim)), swap, byName };
  }
  // The first synthetic adapter whose level under the effort preset `tiered` is not `inherit`.
  function tieredEffortVictim(): { victim: string; level: string } {
    const stems = effortStems();
    const prefix = agentPrefixLiteral();
    const tiered = { value: adapterAssignments({ effort: { preset: "tiered" } }).efforts };
    const byName = new Map<string, string>(stems.map((st) => [`${prefix}${st}`, String(tiered.value.get(st))]));
    const victim = SYNTH_NAMES.find((n) => byName.get(n) !== undefined && byName.get(n) !== "inherit");
    if (victim === undefined) throw new Error("no synthetic adapter has a tiered effort level other than inherit");
    return { victim, level: String(byName.get(victim)) };
  }
  // A name no adapter has, for the membership rows.
  const FOREIGN_ADAPTER = `${SYNTH_NAMES[0]}-not-an-adapter`;
  // The mirrored validator's declaration line, read out of the twin, so the shape rows can make the
  // mirrored readers return a payload UNCHECKED and reach the installer's own shape check.
  function payloadValidatorAnchor(): string {
    const twin = readFileSync(join(REPO_ROOT, "scripts", "model-tiers.js"), "utf8");
    const m = /^function readAssignmentPayload\([^)]*\) \{$/m.exec(twin);
    if (!m) throw new Error("scripts/model-tiers.js: could not find the readAssignmentPayload declaration");
    return m[0];
  }
  const UNCHECKED_VALIDATOR =
    "\n    { const o = JSON.parse(payload); return { ok: true, value: { roles: o.roles, overrides: o.overrides, " +
    "list: o[dial.listKey], byAdapter: o.byAdapter } }; }";
  // An announcement line the module's emitter builds over the zero-config map, then bent by `bend`
  // into a shape the emitter cannot produce (and the unchecked validator lets through).
  function bentAnnouncement(dial: "model" | "effort", bend: (o: Record<string, unknown>) => void): string {
    const line =
      dial === "model"
        ? resolvedAssignmentLine(synthMap<ModelAlias>("inherit"), 0)
        : resolvedEffortAssignmentLine(synthMap("inherit" as const), 0);
    const prefix = dial === "model" ? RESOLVED_ASSIGNMENT_PREFIX : RESOLVED_EFFORT_ASSIGNMENT_PREFIX;
    const o = JSON.parse(line.slice(prefix.length)) as Record<string, unknown>;
    bend(o);
    return announceStatement(`${prefix}${JSON.stringify(o)}`);
  }
  function shapeSentence(dial: "model" | "effort"): string {
    return (
      `${dial === "model" ? "the announced resolution" : "the announced effort resolution"} did not carry the ` +
      `declared shape (two non-negative integer counts, a list of strings under ` +
      `"${dial === "model" ? "aliases" : "levels"}" and a map of strings under "byAdapter")`
    );
  }

  const memberRefusalRows: Array<{
    why: string;
    patches: () => Array<{ rel: string; from: string; to: string }>;
    sentence: () => string;
    absent?: () => string[];
    config?: () => string;
    premise?: () => void;
  }> = [
    {
      // D-22, case A: the render matches the map; the transform drops the line. Same evasion
      // configuration as row (f), so the only difference between the two texts is the transform.
      why: "(1) the transform drops one adapter's `effort:` line placed between the kit-slot sentinels",
      config: () => effortEvasion().body,
      patches: () => {
        const { victim } = effortEvasion();
        return [
          {
            rel: "scripts/generate-role-adapters.js",
            from: EFFORT_EMIT_ANCHOR,
            to:
              `{ if (a.name === ${JSON.stringify(victim)}) { ${sentinelBlockFor(victim, "\`effort: ${a.effort}\`")} } ` +
              `else ${EFFORT_EMIT_ANCHOR} }`,
          },
        ];
      },
      sentence: () => {
        const { victim, level } = effortEvasion();
        return perMemberSentence(victim, "effort", "written", "inherit", level);
      },
      // The render carries the announced level, so the rendered text is NOT refused.
      absent: () => {
        const { victim, level } = effortEvasion();
        return [perMemberSentence(victim, "effort", "rendered", "inherit", level)];
      },
    },
    {
      // RC-1, case B on the model dial: one judgment role rendered at the execution alias.
      why: "(2) the generator renders one adapter with another alias while the alias SET is unchanged",
      config: () => `${JSON.stringify({ models: { preset: "tiered" } })}\n`,
      premise: () => {
        const { victim, swap, byName } = modelSwap();
        const said = [...new Set(byName.values())].sort();
        const swapped = new Map(byName);
        swapped.set(victim, swap);
        expect([...new Set(swapped.values())].sort()).toEqual(said);
        expect(byName.get(victim)).not.toBe(swap);
      },
      patches: () => {
        const { victim, swap } = modelSwap();
        return [
          {
            rel: "scripts/generate-role-adapters.js",
            from: MODEL_EMIT_ANCHOR,
            to: `lines.push(a.name === ${JSON.stringify(victim)} ? ${JSON.stringify(`model: ${swap}`)} : \`model: ${"$"}{a.model}\`);`,
          },
        ];
      },
      sentence: () => {
        const { victim, said, swap } = modelSwap();
        return perMemberSentence(victim, "model", "rendered", swap, said);
      },
    },
    ...(["model", "effort"] as const).map((dial) => ({
      // An announced map whose key for one adapter is a name no adapter has, size unchanged: the
      // mirrored validator accepts it (the size and the value set agree), and the installer must not.
      why: `(3) the announced ${dial} map names a foreign adapter in place of a rendered one`,
      premise: () => {
        expect(SYNTH_NAMES.includes(FOREIGN_ADAPTER)).toBe(false);
      },
      patches: () => [
        {
          rel: "scripts/generate-role-adapters.js",
          from: dial === "model" ? MODEL_ANNOUNCE_ANCHOR : EFFORT_ANNOUNCE_ANCHOR,
          to:
            `console.log(${dial === "model" ? "resolvedAssignmentLine" : "resolvedEffortAssignmentLine"}(new Map([...` +
            `${dial === "model" ? "modelByAdapter" : "effortByAdapter"}].map(([k, v]) => [k === ${JSON.stringify(SYNTH_NAMES[0])} ? ` +
            `${JSON.stringify(FOREIGN_ADAPTER)} : k, v])), 0));`,
        },
      ],
      sentence: () =>
        `.claude/agents/${SYNTH_NAMES[0]}.md: the render announced no ${dial} entry for the adapter ${SYNTH_NAMES[0]}`,
    })),
    {
      // The render's model floor: a second `model:` line, inside the sentinels, so the written text
      // still carries exactly one and only the render's floor can see it.
      why: "(4a) the render carries a second `model:` line between the kit-slot sentinels (render floor, model)",
      patches: () => [
        {
          rel: "scripts/generate-role-adapters.js",
          from: MODEL_EMIT_ANCHOR,
          to: `${MODEL_EMIT_ANCHOR} ${sentinelBlockFor(SYNTH_NAMES[0], "\`model: ${a.model}\`")}`,
        },
      ],
      sentence: () => `.claude/agents/${SYNTH_ADAPTERS[0]} was rendered carrying 2 line(s) beginning "model: "`,
      absent: () => [`.claude/agents/${SYNTH_ADAPTERS[0]} would be written carrying`],
    },
    {
      // The render's effort floor, under `tiered` so the victim carries a level line to duplicate.
      why: "(4b) the render carries a second `effort:` line between the kit-slot sentinels (render floor, effort)",
      config: () => `${JSON.stringify({ models: { effort: { preset: "tiered" } } })}\n`,
      patches: () => {
        const { victim } = tieredEffortVictim();
        return [
          {
            rel: "scripts/generate-role-adapters.js",
            from: EFFORT_EMIT_ANCHOR,
            to: `{ ${EFFORT_EMIT_ANCHOR} ${sentinelBlockFor(victim, "\`effort: ${a.effort}\`")} }`,
          },
        ];
      },
      sentence: () =>
        `.claude/agents/${tieredEffortVictim().victim}.md was rendered carrying 2 line(s) beginning "effort: "`,
      absent: () => [`.claude/agents/${tieredEffortVictim().victim}.md would be written carrying`],
    },
    {
      // The written text's floor: the one `model:` line placed inside the sentinels, so the render
      // carries exactly one and the text about to be written carries none.
      why: "(4c) the one `model:` line sits between the kit-slot sentinels (written floor, model)",
      patches: () => [
        {
          rel: "scripts/generate-role-adapters.js",
          from: MODEL_EMIT_ANCHOR,
          to: `if (a.name === ${JSON.stringify(SYNTH_NAMES[0])}) { ${sentinelBlockFor(SYNTH_NAMES[0], "\`model: ${a.model}\`")} } else ${MODEL_EMIT_ANCHOR}`,
        },
      ],
      sentence: () => `.claude/agents/${SYNTH_ADAPTERS[0]} would be written carrying 0 line(s) beginning "model: "`,
      absent: () => [`.claude/agents/${SYNTH_ADAPTERS[0]} was rendered carrying`],
    },
    ...(["model", "effort"] as const).flatMap((dial) =>
      (
        [
          ["(i) a non-integer count", (o: Record<string, unknown>) => { o.roles = SYNTH_NAMES.length + 0.5; }],
          ["(ii) a `byAdapter` that is an array", (o: Record<string, unknown>) => { o.byAdapter = Object.values(o.byAdapter as object); }],
        ] as Array<[string, (o: Record<string, unknown>) => void]>
      ).map(([what, bend]) => ({
        // The mirrored validator is patched to return the payload unchecked, so the announcement
        // reaches the installer's ONE shape check, which must refuse it and name the dial.
        why: `(5) the announced ${dial} resolution carries ${what} (installer shape check)`,
        patches: () => [
          { rel: "scripts/model-tiers.js", from: payloadValidatorAnchor(), to: `${payloadValidatorAnchor()}${UNCHECKED_VALIDATOR}` },
          {
            rel: "scripts/generate-role-adapters.js",
            from: dial === "model" ? MODEL_ANNOUNCE_ANCHOR : EFFORT_ANNOUNCE_ANCHOR,
            to: bentAnnouncement(dial, bend),
          },
        ],
        sentence: () => shapeSentence(dial),
      })),
    ),
  ];
  for (const row of memberRefusalRows) {
    it(`model and effort delivery: ${row.why} installs NOTHING and names the refusal`, () => {
      const src = makeSyntheticSrc();
      const target = mkTmp();
      writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
      if (row.premise) row.premise();
      if (row.config) writeTargetConfig(target, row.config());
      for (const patch of row.patches()) patchSyntheticTwin(src, patch.rel, patch.from, patch.to);

      const r = runInstallFrom(src, target, mkTmp());
      const sentence = row.sentence();
      expect(`status=${r.status} names the refusal: ${r.stdout.includes(sentence)}`).toBe(
        "status=3 names the refusal: true",
      );
      for (const not of row.absent ? row.absent() : []) {
        expect(`prints ${JSON.stringify(not)}: ${r.stdout.includes(not)}`).toBe(`prints ${JSON.stringify(not)}: false`);
      }
      expect(r.stdout).toContain("install INCOMPLETE");
      expect(installedAdapters(target)).toEqual([]);
    });
  }

  it("model delivery: the installer holds NO copy of either announcement prefix — it consults the module that owns them (R-1, D-04)", () => {
    const src = readFileSync(join(import.meta.dirname, "install.ts"), "utf8");
    // The two prefixes stay in scripts/model-tiers.ts. A copy here would be a hand-synced
    // cross-boundary literal whose drift direction is silent: the installer would stop finding the
    // line exactly when the generator stopped announcing it.
    // ALL FOUR PREFIXES, BOTH DIALS (plan 34-15, RC-1): the effort dial's two announcement prefixes
    // are held to the same rule as the model dial's two.
    for (const prefix of [
      RESOLVED_PRESET_PREFIX,
      RESOLVED_ASSIGNMENT_PREFIX,
      RESOLVED_EFFORT_PRESET_PREFIX,
      RESOLVED_EFFORT_ASSIGNMENT_PREFIX,
    ]) {
      expect(`install.ts spells ${JSON.stringify(prefix)}: ${src.includes(prefix)}`).toBe(
        `install.ts spells ${JSON.stringify(prefix)}: false`,
      );
    }
    // The grammar is reached by SPAWNING a probe against the MIRRORED module, so each reader's name
    // appears only inside the probe source literal and never in an import statement.
    for (const reader of ["resolvedAssignmentsIn", "resolvedEffortAssignmentsIn"]) {
      expect(src).toContain(reader);
      const importing = src.split("\n").filter((l) => l.includes(reader) && /^\s*import\b/.test(l));
      expect(importing).toEqual([]);
    }
    expect(src).toContain("RESOLUTION_PROBE_SOURCE");
  });

  // ── THE MIRROR'S INPUT LIST IS THE GENERATOR'S IMPORT CLOSURE, AND THE FIXTURE TRACKS IT ───────
  //
  // install.ts hand-writes the twin list (the same deliberate trade scripts/adapters-freshness.ts
  // records above its own copy: deriving it would mean writing a grammar for "what does this module
  // import" inside an installer). A hand-written list is a set literal, and a set literal that
  // nothing pins is this repository's named second systemic failure class — so the list is read out
  // of install.ts, compared against the one this suite plants into every synthetic source, and its
  // cardinality asserted as an integer so a pair that shrinks together still fails.
  //
  // The reader refuses rather than under-matches: it counts the string literals the AUTHOR wrote
  // inside the block and fails by name if the matcher recovered fewer, which is the WR-04 lesson
  // applied to a list of single strings rather than of tuples.
  function parseStringList(file: string, constName: string): string[] {
    const src = readFileSync(join(import.meta.dirname, file), "utf8");
    // Non-greedy to the FIRST closing bracket, so the same reader handles a one-line list and a
    // multi-line one. An anchor requiring a newline before `];` read a single-line declaration as
    // unterminated and ran on into the rest of the file — recovering strings from code that has
    // nothing to do with the constant, which is the under-match failure this reader exists to make
    // loud rather than the over-match one.
    const block = new RegExp(`const ${constName}: string\\[\\] = \\[([\\s\\S]*?)\\];`).exec(src);
    if (!block) throw new Error(`${file}: could not find the ${constName} list literal`);
    const body = block[1];
    const parsed = [...body.matchAll(/["'`]([^"'`]+)["'`]/g)].map((m) => m[1]);
    const declared = (body.match(/["'`][^"'`]+["'`]/g) ?? []).length;
    if (parsed.length !== declared) {
      throw new Error(
        `${file}: ${constName} declares ${declared} entr(ies) but only ${parsed.length} were parsed — ` +
          "an entry is in a shape this test cannot read, so the set derived here would cover less " +
          "than the source does while every count beside it still passed",
      );
    }
    return parsed;
  }

  it("model delivery: the installer's GENERATOR_TWINS is the eight-file import closure this suite plants, and names no canonical-frontmatter", () => {
    const twins = parseStringList("install.ts", "GENERATOR_TWINS");
    expect([...twins].sort()).toEqual([...SYNTH_GENERATOR_TWINS].sort());
    // The integer, so a pair that shrinks together still fails. EIGHT (plan 47-07, 2026-12-03: the
    // generator now imports scripts/host-subagents.js, which brings generate-host-entries.js,
    // is-entry.js and install/host-tools.js). The generator does not import
    // canonical-frontmatter.js, so mirroring it would be a file nothing reads.
    expect(twins.length).toBe(8);
    expect(SYNTH_GENERATOR_TWINS.length).toBe(8);
    expect(twins.filter((t) => t.includes("canonical-frontmatter"))).toEqual([]);

    const kitSources = parseStringList("install.ts", "GENERATOR_KIT_SOURCES");
    expect([...kitSources].sort()).toEqual([...SYNTH_GENERATOR_KIT_SOURCES].sort());
    expect(kitSources.length).toBe(2);
    // agent-factory/config is DELIBERATELY ABSENT: its absence inside the mirror is what makes D-06
    // true by construction, so a member naming it would be the decision being reversed in silence.
    expect(kitSources.filter((s) => s.includes("config"))).toEqual([]);
  });

  // ─────────────────────────────────────────────────────────────────────────────────────────────
  // THE STRUCTURAL PINS (29.2 plan 02, task 3). Each derives its set rather than listing it, and
  // each asserts its own premise before its effect.
  // ─────────────────────────────────────────────────────────────────────────────────────────────

  // parseTwinCopies — recover the generator-module copy calls out of scripts/adapters-freshness.ts's
  // SOURCE TEXT, with the declared-versus-parsed floor parseMappingBody established.
  //
  // "Declared" is the count of NON-COMMENT lines that name SCRIPT_ROOT together with the scripts
  // directory. That is the shape-INDEPENDENT count of copy sources the author wrote: a committed
  // twin can only be named by joining that root with that directory, whatever quoting or call shape
  // the line uses. Counting those lines rather than trusting the full matcher is what makes this a
  // floor the matcher cannot slip under — an entry written as an expression, or with the path
  // segments joined differently, fails LOUDLY by name instead of shrinking the set while every
  // integer beside it still passes.
  //
  // WHAT IT DOES NOT BOUND, stated rather than implied: a future copy that reaches the committed
  // twins WITHOUT naming SCRIPT_ROOT at all (a different root constant, say) is invisible to both
  // halves. What catches that is the set equality below — the install side would have gained a
  // member the freshness side did not, and the two sets would not be equal.
  //
  // Takes the text rather than reading it, so the refusal itself is testable against a synthetic
  // string without touching the real source.
  function parseTwinCopies(file: string, text: string): string[] {
    // Two twin directories since plan 47-07: scripts/ and install/ (the host registry twin).
    const parsed = [
      ...text.matchAll(/cpSync\(\s*join\(SCRIPT_ROOT,\s*["'`](scripts|install)["'`],\s*["'`]([^"'`]+)["'`]\s*\)/g),
    ].map((m) => `${m[1]}/${m[2]}`);
    const declared = text
      .split("\n")
      .filter(
        (l) => !/^\s*\/\//.test(l) && l.includes("SCRIPT_ROOT") && (l.includes("scripts") || l.includes("install")),
      ).length;
    if (parsed.length !== declared) {
      throw new Error(
        `${file}: the twin copy block declares ${declared} source(s) but only ${parsed.length} were parsed — ` +
          "an entry is in a shape this test cannot read, so the set derived here would cover less " +
          "than the source does while every count beside it still passed",
      );
    }
    return parsed;
  }

  it("model delivery: the install-side twin list and the freshness harness's twin list are the SAME modules (29.2 plan 02; eight since 47-07)", () => {
    // WHAT THIS EXISTS FOR. Two hand-maintained mirrors of one fact — the generator's import
    // closure — sit in two files that nothing else relates. A fifth generator import that reached
    // only one of them would leave the other's mirrored generator failing to resolve it in exactly
    // the situations neither file's own tests cover. This is the pairing the RUNNABLES /
    // RUNNABLES_MIRROR case established, applied to the second such pair on this tree.
    const installSide = parseStringList("install.ts", "GENERATOR_TWINS");
    const freshnessSrc = readFileSync(join(REPO_ROOT, "scripts", "adapters-freshness.ts"), "utf8");
    const freshnessSide = parseTwinCopies("scripts/adapters-freshness.ts", freshnessSrc);

    expect([...freshnessSide].sort()).toEqual([...installSide].sort());
    // BOTH integers, so a pair that shrinks together still fails.
    // Moved from 4 to 8 by plan 47-07 (2026-12-03), with the host sub-agent renderer's closure.
    expect(`install-side twins: ${installSide.length}`).toBe("install-side twins: 8");
    expect(`freshness-side twins: ${freshnessSide.length}`).toBe("freshness-side twins: 8");
  });

  it("model delivery: the twin-copy parser FAILS LOUDLY on a shape it cannot read, it does not shrink the set (WR-04 idiom)", () => {
    // Proven in the suite, against in-memory text — neither real source is touched by this case.
    const readable =
      '  cpSync(join(SCRIPT_ROOT, "scripts", "one.js"), join(tmp, "scripts", "one.js"));\n' +
      "  cpSync(join(SCRIPT_ROOT, 'scripts', 'two.js'), join(tmp, 'scripts', 'two.js'));\n";
    // Control: without this arm the refusal below would be vacuous.
    expect(parseTwinCopies("synthetic.ts", readable)).toEqual(["scripts/one.js", "scripts/two.js"]);

    // The refusal: a third source built from an EXPRESSION rather than a literal — a shape no amount
    // of quote-widening reaches, which is why the floor counts lines instead of trusting the matcher.
    const unreadable = readable + '  cpSync(join(SCRIPT_ROOT, "scripts", NAME + ".js"), join(tmp, "scripts", "three.js"));\n';
    let msg = "";
    try {
      parseTwinCopies("synthetic.ts", unreadable);
    } catch (e) {
      msg = (e as Error).message;
    }
    // The message must NAME things, or a future reader gets a count with no way to act on it.
    expect(msg).toContain("synthetic.ts"); // the file
    expect(msg).toContain("declares 3 source(s)"); // declared
    expect(msg).toContain("only 2 were parsed"); // parsed
    expect(msg).toContain("a shape this test cannot read"); // the cause
  });

  it("model delivery: the banner literal install.ts recognises is BYTE-EQUAL to the generator's own declaration (D-14)", () => {
    // The generator module cannot be imported — it writes seventeen files at load, which is the same
    // reason scripts/coordinator-resolution-precheck.ts restates its own copy of the materialization
    // sentinels. So the authority is read as SOURCE TEXT.
    const provenance = provenanceLiteral();
    const installSrc = readFileSync(join(import.meta.dirname, "install.ts"), "utf8");
    const m = /const KIT_BANNER\s*=\s*\n?\s*"([^"]+)";/.exec(installSrc);
    expect(`install.ts declares KIT_BANNER: ${m !== null}`).toBe("install.ts declares KIT_BANNER: true");
    // Byte equality, em dash included. A drift here is SILENT in the dangerous direction: the
    // installer's recogniser would stop matching and every target would keep a banner naming a
    // command it cannot run, with nothing going red.
    expect(m![1]).toBe(provenance);

    // ...AND ANCHORED TO THE REAL EMITTED BYTES, not only to two source spellings. Two spellings can
    // agree with each other while both have drifted away from what the generator actually writes.
    // The adapter set is DERIVED from the directory listing, never named.
    const adapters = listAgentAdapters(REPO_ROOT);
    // (Plan 39-05, TIER-06) Checked against the adapter-identity derivation, not a typed number.
    expect(`committed adapters: ${adapters.length}`).toBe(`committed adapters: ${String(LIVE_ADAPTER_COUNT)}`);
    for (const rel of adapters) {
      const lines = readFileSync(join(REPO_ROOT, ".claude", "agents", rel), "utf8").split("\n");
      expect(`${rel}: carries the literal ${lines.filter((l) => l === provenance).length} time(s)`).toBe(
        `${rel}: carries the literal 1 time(s)`,
      );
    }
  });

  it("model delivery: the run reports its classes in the pinned order — kit, then adapters, then state seed (D-05)", () => {
    // D-05 says the four-step sequence is NOT reordered, and this phase leaned on that: a fresh
    // install has no non-inherit answer to miss BECAUSE the seed carries no models key and is
    // written after the adapters. THE ORDERING WAS TREATED AS PINNED BEFORE THIS PHASE AND WAS NOT
    // — no assertion on the sequence or on report ordering existed anywhere in this file. It does
    // now, over a real run's stdout.
    const target = makeFixture();
    const home = mkTmp();
    const r = runInstall(target, home);
    expect(r.status).toBe(0);

    const kit = r.stdout.indexOf("-- kit --");
    const adapters = r.stdout.indexOf("-- adapters --");
    const seed = r.stdout.indexOf("-- state seed --");
    // Present first — an index comparison over two -1s would "pass" vacuously.
    expect(`kit/adapters/state-seed headings present: ${kit >= 0}/${adapters >= 0}/${seed >= 0}`).toBe(
      "kit/adapters/state-seed headings present: true/true/true",
    );
    expect(`kit before adapters: ${kit < adapters}`).toBe("kit before adapters: true");
    expect(`adapters before state seed: ${adapters < seed}`).toBe("adapters before state seed: true");
  });

  it("model delivery: the shipped seed carries NO `models` key, so a freshly seeded target resolves `inherit` everywhere (D-08)", () => {
    const raw = readFileSync(join(REPO_ROOT, "agent-factory", "seed", ".grugops", "factory.config.json"), "utf8");
    const parsed: unknown = JSON.parse(raw);
    // PREMISE: it parses to a real object...
    expect(`the seed parses to an object: ${parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)}`).toBe(
      "the seed parses to an object: true",
    );
    // ...and a NON-EMPTY one, so this case cannot pass vacuously over an unreadable or empty file.
    const keys = Object.keys(parsed as Record<string, unknown>);
    expect(`the seed carries ${keys.length > 0 ? "some" : "no"} keys`).toBe("the seed carries some keys");
    // The claim: absent resolves to `inherit`, which is the same answer an absent file gives — and
    // that identity is what makes the unchanged four-step ordering above safe.
    expect(`the seed declares a models block: ${keys.includes("models")}`).toBe(
      "the seed declares a models block: false",
    );
  });

  it("model delivery: a target installed with a NON-DEFAULT preset is still fully removed by the uninstaller", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeTargetConfig(target, '{"models":{"preset":"tiered"}}\n');
    expect(runInstall(target, home).status).toBe(0);

    // PREMISE: the adapters really did render with a NON-DEFAULT alias — otherwise this is the
    // ordinary uninstall case wearing a different name.
    const aliases = [...new Set(targetModelLines(target))].sort();
    expect(`the rendered aliases are the zero-config answer: ${aliases.join(",") === "inherit"}`).toBe(
      "the rendered aliases are the zero-config answer: false",
    );
    for (const a of aliases) expect(MODEL_ALIASES).toContain(a);
    const installed = installedAdapters(target);
    expect(installed.length).toBe(LIVE_ADAPTER_COUNT);

    expect(runUninstall(target, home).status).toBe(0);
    // WHY THIS HOLDS, AND WHY IT IS WORTH ASSERTING: removal is by DERIVED NAME over
    // srcAdapterFiles($GRUGOPS_SRC), never by content, so a per-target RENDERED adapter is still
    // inside the removal set even though its bytes were never in the kit. The failure this guards
    // against is the reversibility gap where install places a file uninstall cannot see.
    for (const rel of installed) {
      expect(`${rel} survives uninstall: ${existsSync(join(target, ".claude", "agents", rel))}`).toBe(
        `${rel} survives uninstall: false`,
      );
    }
    expect(existsSync(join(target, ".claude", "agents"))).toBe(false);
  });

  it("model delivery: the mirror declares its module type, so a bare `.js` twin cannot fail to parse on Node 22.0-22.11", () => {
    // WHY THIS IS PINNED. The committed twins are ES modules with a bare `.js` extension, and Node
    // decides that from the nearest package.json `type` field. A mkdtemp directory under the system
    // temp root has none above it, and implicit-ESM detection for a bare `.js` only became the
    // default in Node 22.12 — below that the mirrored generator dies with a syntax error about an
    // import statement, and R-5 turns that into an install that lays down no adapter at all. The
    // declaration is one file at the mirror root; this case is what stops it being deleted as
    // redundant on whichever Node the author happened to be running.
    for (const path of [join(import.meta.dirname, "install.ts"), INSTALL_JS]) {
      const src = readFileSync(path, "utf8");
      expect(`${path}: ${src.includes('{"type":"module"}')}`).toBe(`${path}: true`);
    }
  });

  it("model delivery: install.ts reaches the generator by SPAWNING it, never by importing anything under scripts/ (D-18/D-28)", () => {
    const src = readFileSync(join(import.meta.dirname, "install.ts"), "utf8");
    const scriptsImports = src
      .split("\n")
      .filter((l) => /^\s*(import|export)\b/.test(l) && /scripts\//.test(l));
    // Named rather than counted, so a failure prints the offending line instead of `1 !== 0`.
    expect(scriptsImports).toEqual([]);
    // ...and the spawn is by absolute interpreter path with no shell, so nothing target-derived can
    // reach a command line (T-29.2-01).
    expect(src).toContain("process.execPath");
    expect(`install.ts uses a shell: ${src.includes("shell: true")}`).toBe("install.ts uses a shell: false");
  });

  // ── unknown-arg exit-2 contract (install.mjs:80 / D-12) ─────────────────────────────────────
  it("unknown-arg: install.js and uninstall.js both exit 2 on an unknown flag (D-12 contract)", () => {
    // agent-flag-census: an unknown argument exits 2 in the argument loop, before any agent is selected
    const inst = spawnSync("node", [INSTALL_JS, "--bad-arg-xyz"], { encoding: "utf8", env: { ...process.env } });
    expect(inst.status).toBe(2);
    const unin = spawnSync("node", [UNINSTALL_JS, "--bad-arg-xyz"], { encoding: "utf8", env: { ...process.env } });
    expect(unin.status).toBe(2);
  });

  // ── unknown-arg: the 3 new Phase-17 flags are RECOGNIZED; any other unknown arg still exits 2 ─
  // Wave-0 foundation (Plan 17-01): --migrate / --update / --prune-old-kit are added to the
  // arg-parse loop so they are recognized (NOT exit 2), but they are NOT yet wired into any branch
  // (Plans 02/03 do that). The contract is purely "recognized, not rejected" here. A still-unknown
  // arg (--bad-arg-xyz) must continue to hit process.exit(2). Drive each flag under DRY_RUN so the
  // run is a no-op on the filesystem regardless of any future wiring — this case asserts arg-parse
  // recognition only, never mode behavior.
  it("unknown-arg: --migrate / --update / --prune-old-kit are recognized (not exit 2); a bad arg still exits 2", () => {
    const target = makeFixture();
    const home = mkTmp();
    const dryEnv = {
      ...process.env,
      ...piSubagentsEnv(),
      DRY_RUN: "1",
      INSTALL_MODE: "copy",
      GRUGOPS_SRC: REPO_ROOT,
      GRUGOPS_HOME: home,
      TARGET: target,
    };
    for (const flag of ["--migrate", "--update", "--prune-old-kit"]) {
      const r = spawnSync("node", [INSTALL_JS, "--yes", ...withAgentFlags([flag])], { encoding: "utf8", env: dryEnv });
      // Recognized: the unknown-arg branch exits 2; a recognized flag must NOT.
      expect(r.status).not.toBe(2);
    }
    // A genuinely unknown arg still exits 2 (the regression guard for T-17-01-AP).
    // agent-flag-census: an unknown argument exits 2 in the argument loop, before any agent is selected
    const bad = spawnSync("node", [INSTALL_JS, "--yes", "--bad-arg-xyz"], { encoding: "utf8", env: dryEnv });
    expect(bad.status).toBe(2);
  });

  // ── phase 34.1 D-01 / D-25: per-agent flags parse, and combining one with a mode flag is bad usage ──────
  // An agent flag chooses what install writes; --check, --update and --prune-old-kit write no agent's files. The
  // combination exits 2 through the one usage exit, names both flags on stderr, and changes zero bytes in the target
  // and in the kit home. The target and kit home hold a real install first, so "zero bytes changed" is asserted over
  // a populated tree rather than an empty one. The agent flag is derived from the registry, never typed.
  it("agent flag combined with --check, --update or --prune-old-kit exits 2, names both flags, writes nothing (D-25)", () => {
    const target = makeFixture();
    const home = mkTmp();
    const env = { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home };
    const seeded = spawnSync("node", [INSTALL_JS, "--yes", "--target", target, ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env,
    });
    expect(`seed install: ${seeded.status}`).toBe("seed install: 0");
    const agent = agentFlag(HOST_TOOLS[0]);
    let refused = 0;
    for (const mode of ["--check", "--update", "--prune-old-kit"]) {
      const targetBefore = snapshot(target);
      const homeBefore = snapshot(home);
      const r = spawnSync("node", [INSTALL_JS, "--target", target, agentFlag(HOST_TOOLS[0]), mode], { encoding: "utf8", env });
      expect(`${agent} ${mode}: ${r.status}`).toBe(`${agent} ${mode}: 2`);
      expect(r.stderr).toContain("install.js: ");
      expect(r.stderr).toContain(agent);
      expect(r.stderr).toContain(mode);
      expect(r.stdout, "a usage refusal prints nothing on stdout").toBe("");
      expect(snapshot(target), `${agent} ${mode} changed the target`).toBe(targetBefore);
      expect(snapshot(home), `${agent} ${mode} changed the kit home`).toBe(homeBefore);
      refused++;
    }
    expect(refused).toBe(3);
  }, 120_000);

  // Every registry flag at once is accepted by the argument loop and the run completes (exit 0) into an empty target.
  it("agent flag set: install.js --yes with every registry flag installs into an empty target (exit 0)", () => {
    const target = mkTmp();
    expect(ALL_AGENT_FLAGS).toEqual(HOST_TOOLS.map(agentFlag));
    expect(ALL_AGENT_FLAGS).toHaveLength(HOST_TOOL_COUNT);
    const r = spawnSync("node", [INSTALL_JS, "--yes", "--target", target, ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: mkTmp() },
    });
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain("== install complete ==");
  }, 60_000);

  // ── source-presence: the shared backup primitives exist in the committed compiled output ──────
  // The Wave-0 single-source helpers backupIfDiffers() + isoStamp() are the keystone Plans 02/03
  // build on. They must exist in install.ts AND in the committed install.js (the artifact the
  // harness drives + the freshness gate guards). A grep-level presence assertion is sufficient at
  // Wave 0 — the behavioral differs-only / timestamp cases land in Plans 02/03 via the real modes.
  it("source-presence: backupIfDiffers() and isoStamp() are present in the committed install.js", () => {
    const js = readFileSync(INSTALL_JS, "utf8");
    expect(js).toContain("backupIfDiffers");
    expect(js).toContain("isoStamp");
  });

  // ── migrate: the old-layout fixture builder is shaped like the v1.0 migrate-FROM layout ───────
  // RED-by-design (Plan 17-01): proves makeOldLayoutFixture() BEFORE Plan 02 consumes it. The
  // fixture must carry the three D-03 old-layout signals — in-repo vendored kit present, a
  // repo-relative adapter with NO grugops:materialized-kit block, and NO .grugops/install.json
  // marker — plus the symlink + rootConfig variants Plan 02's LANDMINE / D-04 cases need.
  it("migrate: old-layout fixture is shaped correctly (in-repo kit, repo-relative adapter, no marker)", (ctx) => {
    const d = makeOldLayoutFixture();
    // (1) in-repo vendored kit present → hasInRepoKit detection signal.
    expect(existsSync(join(d, "agent-factory", "roles", "orchestrator.md"))).toBe(true);
    expect(existsSync(join(d, "agent-factory", "config", "factory.config.json"))).toBe(true);
    // (2) the repo-relative adapter has NO materialized-kit block.
    const skill = readFileSync(join(d, ".claude", "skills", "grugops", "SKILL.md"), "utf8");
    const agent = readFileSync(join(d, ".claude", "agents", "grugops-orchestrator.md"), "utf8");
    expect(skill).toContain("agent-factory/roles/orchestrator.md");
    expect(skill).not.toContain("grugops:materialized-kit");
    expect(agent).not.toContain("grugops:materialized-kit");
    // (3) NO install marker → old-layout = unmigrated.
    expect(existsSync(join(d, ".grugops", "install.json"))).toBe(false);

    // rootConfig variant plants the CONTEXT D-04 repo-root config too.
    const dRoot = makeOldLayoutFixture({ rootConfig: true });
    expect(existsSync(join(dRoot, "factory.config.json"))).toBe(true);
    expect(existsSync(join(dRoot, "agent-factory", "config", "factory.config.json"))).toBe(true);

    // symlink variant: the orchestrator adapter is a symlink into a planted source clone (LANDMINE).
    // The clone is planted by the builder; the link is staged here through the D-16 helper, so a
    // host that refuses it prints one counted SKIPPED row rather than asserting over a copy.
    const dLink = makeOldLayoutFixture({ symlink: true });
    expect(existsSync(join(dLink, "source-clone", "orchestrator-src.md"))).toBe(true);
    const skipped = stageOldLayoutSymlinkAdapter(dLink, "install/install.test.ts: old-layout fixture shape, symlink variant");
    if (skipped !== null) {
      ctx.skip(`W50-T193: ${skipLine(skipped, "the plain and rootConfig arms of this same case, asserted above")}`);
    }
    expect(lstatSync(join(dLink, ".claude", "agents", "grugops-orchestrator.md")).isSymbolicLink()).toBe(true);
    expect(readFileSync(join(dLink, ".claude", "agents", "grugops-orchestrator.md"), "utf8")).toContain(
      "SENTINEL-SOURCE-CLONE",
    );
  });

  // ── --migrate (MIGR-01, Plan 17-02) — the 8 RED-by-design migrate cases ──────────────────────
  // --migrate converts an already-installed v1.0 in-repo layout to the two-root layout as
  // orchestration around the unchanged install run (D-02): migratePreSteps (config-move + backup +
  // symlink-unlink) then FALL THROUGH into the existing copyKit→materializeAdapter→seedState→
  // materializeRunnable→writeMarker sequence. Helper: glob the timestamped backups in a target.
  // D-32 (plan 33.1-32): an old layout's kit files carry no install record and differ from the kit
  // source, so they count as possibly edited, and a --migrate over one needs the human's consent.
  // These cases are about the migration, so each gives that consent with --backup-edited-kit; the
  // "kit re-install (D-32)" block covers the consent itself.
  const backupGlob = (dir: string, prefix: string): string[] => {
    if (!existsSync(dir)) return [];
    return readdirSync(dir).filter((n) => n.startsWith(`${prefix}.bak.`));
  };

  // SC1 / MIGR-01: convert old in-repo layout → two-root. After migrate the marker is present, the
  // kit is at $GRUGOPS_HOME/agent-factory, the resolver adapters carry the materialized KIT= block,
  // and the displaced in-repo agent-factory/ is renamed to a timestamped backup (never deleted).
  it("migrate: converts old in-repo layout to two-root", () => {
    const target = makeOldLayoutFixture();
    const home = mkTmp();
    const r = runInstall(target, home, "--migrate", "--backup-edited-kit");
    expect(r.status).toBe(0);

    // two-root: the shared kit is now under $GRUGOPS_HOME (fresh from source, D-01).
    expect(existsSync(join(home, "agent-factory", "roles", "orchestrator.md"))).toBe(true);
    // marker present — the repo is now migrated.
    expect(existsSync(join(target, ".grugops", "install.json"))).toBe(true);
    // the resolver adapters carry the materialized KIT= block pointing at the shared kit.
    const agent = readFileSync(join(target, ".claude", "agents", "grugops-orchestrator.md"), "utf8");
    expect(agent).toContain("grugops:materialized-kit");
    expectMaterializedKit(agent, home); // canonical on both sides; forward-slash spelling (plan 33-06)
    // never-delete-first: the displaced in-repo agent-factory/ is renamed to a timestamped backup.
    expect(backupGlob(target, "agent-factory").length).toBe(1);
  });

  // SC1 / D-09/D-12: a second migrate is a true no-op — the marker is now present, so the D-12 path
  // exits 0 without re-running install. Snapshot equality across two migrates AND a non-growing
  // backup glob count (D-08 differs-only; the second run creates no new artifact).
  it("migrate: a second migrate is a no-op", () => {
    const target = makeOldLayoutFixture();
    const home = mkTmp();
    expect(runInstall(target, home, "--migrate", "--backup-edited-kit").status).toBe(0);
    const t1 = snapshot(target);
    const h1 = snapshot(home);
    const bak1 = backupGlob(target, "agent-factory").length;

    const r2 = runInstall(target, home, "--migrate", "--backup-edited-kit");
    expect(r2.status).toBe(0);
    expect(snapshot(target)).toBe(t1); // target unchanged by the second migrate
    expect(snapshot(home)).toBe(h1); // home unchanged
    expect(backupGlob(target, "agent-factory").length).toBe(bak1); // backups did not grow (D-08)
  });

  // SC1 / D-11: --migrate on a clean repo (no old layout, no install) falls through to a normal
  // fresh install — the result equals a plain runInstall (no migrate pre-steps fire). A truly clean
  // repo has NO in-repo agent-factory/ and NO marker (makeFixture plants an in-repo kit, so it is
  // an old-layout shape, not clean — use a bare target here).
  it("migrate: clean repo falls through to fresh install", () => {
    const targetA = mkTmp(); // bare: no agent-factory/, no marker → isClean
    writeFileSync(join(targetA, "CLAUDE.md"), "# User Project\n");
    const homeA = mkTmp();
    expect(runInstall(targetA, homeA, "--migrate", "--backup-edited-kit").status).toBe(0);

    // A --migrate on a clean repo produces a plain-install target shape (no migrate backups fired).
    expect(backupGlob(targetA, "agent-factory").length).toBe(0);
    expect(existsSync(join(targetA, ".grugops", "install.json"))).toBe(true);
    expect(existsSync(join(targetA, ".claude", "agents", "grugops-orchestrator.md"))).toBe(true);
    // and the kit landed under home just like a plain install.
    expect(existsSync(join(homeA, "agent-factory", "roles", "orchestrator.md"))).toBe(true);
  });

  // SC1 / D-12: --migrate on an already-migrated repo that still has a leftover LIVE in-repo
  // agent-factory/ (half-state) is a no-op + warns (clear voice) that the leftover must be removed
  // BY HAND. prune cannot clear it (live, protected, non-.bak dir), so the guidance must NOT promise
  // prune removes it (WR-01). Install first (marker present), then --migrate must not re-mutate.
  it("migrate: half-state no-op + honest leftover guidance", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    // makeFixture already plants an in-repo agent-factory/roles/orchestrator.md (the leftover kit),
    // so after a normal install the repo is migrated (marker present) AND has a leftover in-repo kit.
    const t0 = snapshot(target);
    const h0 = snapshot(home);

    const r = runInstall(target, home, "--migrate", "--backup-edited-kit");
    expect(r.status).toBe(0);
    // Honest guidance (WR-01): tell the user to remove the live leftover by hand, and do NOT point
    // them at --prune-old-kit, which only clears timestamped .bak.<ISO> backups, never a live kit.
    expect(r.stdout).toContain("by hand");
    expect(r.stdout).toContain("never a live kit");
    expect(r.stdout).not.toContain("--prune-old-kit");
    expect(snapshot(target)).toBe(t0); // no re-mutation (D-12)
    expect(snapshot(home)).toBe(h0);

    // Prove the guidance is honest: --prune-old-kit must NOT remove the live leftover agent-factory/
    // (it is protected, non-.bak), so the leftover survives — exactly why the hint says "by hand".
    expect(runInstall(target, home, "--prune-old-kit").status).toBe(0);
    expect(existsSync(join(target, "agent-factory", "roles", "orchestrator.md"))).toBe(true);
  });

  // SC3 / D-04: a user-edited config survives migration — moved to .grugops/factory.config.json
  // with the edited content, original left as a .bak; BOTH legacy locations are handled (the v1.0
  // in-repo agent-factory/config/ location AND the CONTEXT repo-root factory.config.json location).
  it("migrate: user-edited config survives", () => {
    // (a) the v1.0 in-repo kit-config location. The edited config is carried forward to .grugops/;
    // the original is left as a .bak AND travels inside the wholesale agent-factory/ backup (the
    // in-repo kit is renamed aside by step 2), so the original content is preserved twice over.
    const targetK = makeOldLayoutFixture();
    const homeK = mkTmp();
    expect(runInstall(targetK, homeK, "--migrate", "--backup-edited-kit").status).toBe(0);
    // the edited config is carried forward to the two-root .grugops/ location.
    const seededK = readFileSync(join(targetK, ".grugops", "factory.config.json"), "utf8");
    expect(seededK).toContain("OLD-USER-EDITED-CONFIG-KIT-LOCATION");
    // the original is never lost — the displaced in-repo agent-factory/ is preserved as a
    // timestamped backup that carries the original config (renamed to a .bak inside it).
    const bakDirs = backupGlob(targetK, "agent-factory");
    expect(bakDirs.length).toBe(1);
    const bakConfigDir = join(targetK, bakDirs[0], "config");
    expect(backupGlob(bakConfigDir, "factory.config.json").length).toBe(1);

    // (b) the CONTEXT repo-root location. The repo-root config is carried forward; its .bak stays
    // at the repo root (it is NOT inside agent-factory/, so it does not travel with the kit backup).
    const targetR = makeOldLayoutFixture({ rootConfig: true });
    const homeR = mkTmp();
    expect(runInstall(targetR, homeR, "--migrate", "--backup-edited-kit").status).toBe(0);
    const seededR = readFileSync(join(targetR, ".grugops", "factory.config.json"), "utf8");
    // the repo-root config is the user-edited one carried forward (root checked too).
    expect(seededR).toMatch(/OLD-USER-EDITED-CONFIG-(ROOT|KIT)-LOCATION/);
    // a .bak of the repo-root original exists at the repo root.
    expect(backupGlob(targetR, "factory.config.json").length).toBe(1);
  });

  // SC3 / CR-01: bounded marker-strip — migrate re-materializes the resolver files via
  // materializeAdapter, which strips a prior grugops:materialized-kit block from the SOURCE file
  // before injecting the fresh KIT line. CR-01 guarantees that an UNTERMINATED open marker (no close)
  // in that source loses NO following lines (it buffers the block and restores it at EOF rather than
  // swallowing the rest of the file).
  //
  // THE PLANT MOVED FROM THE AGENT ADAPTER TO THE RESOLVER SKILL (29.2-01), AND THAT IS WHERE THE
  // MECHANISM NOW LIVES. materializeAdapter is unchanged and its bounded-removal loop is unchanged;
  // what changed is which BYTES reach it. An agent adapter's bytes now come from the install-time
  // mirror render (D-01), so an unterminated marker written into a source AGENT adapter is never
  // read by anything and a case planting one there would assert nothing. The resolver SKILL is still
  // materialized straight from $GRUGOPS_SRC — routing is by the slot line in the body (D-06), not by
  // directory — so it is the surface that still carries source bytes into that loop, and the CR-01
  // invariant is asserted over it unchanged: the line after an unterminated open survives.
  it("migrate: bounded marker-strip", () => {
    const src = makeSyntheticSrc();
    // The resolver SKILL source carries an UNTERMINATED grugops:materialized-kit open marker (no
    // close) followed by a sentinel line and the MAT_SLOT line. CR-01: the unterminated block is
    // restored verbatim at EOF rather than swallowing every following line.
    writeFileSync(
      join(src, ".claude", "skills", "grugops", "SKILL.md"),
      "# <!-- grugops:materialized-kit -->\n" +
        'KIT="/will/be/stripped"\n' +
        "SENTINEL-AFTER-UNTERMINATED-OPEN-MUST-SURVIVE\n" +
        `${MAT_SLOT}\n`,
    );

    const target = makeOldLayoutFixture();
    const home = mkTmp();
    const r = spawnSync("node", [INSTALL_JS, "--yes", "--migrate", "--backup-edited-kit", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(r.status).toBe(0);
    const after = readFileSync(join(target, ".claude", "skills", "grugops", "SKILL.md"), "utf8");
    // the line following the unterminated open is preserved (CR-01 bounded removal — no loss).
    expect(after).toContain("SENTINEL-AFTER-UNTERMINATED-OPEN-MUST-SURVIVE");
    // ...and so is EVERY line the never-closed block buffered, in order: the guarantee is "lose
    // nothing", not "keep the one line this case happens to name".
    expect(after.split("\n").filter((l) => l !== "")).toEqual([
      'KIT="/will/be/stripped"',
      "SENTINEL-AFTER-UNTERMINATED-OPEN-MUST-SURVIVE",
      MAT_SLOT,
    ]);
  });

  // ── MIGR-04 (Phase 24, D-18/D-20) — the 4 legacy handoffs directory backup cases ─────────────
  // --migrate backs up a user's runtime-accumulated legacy handoffs directory (LEGACY_HANDOFFS_REL,
  // the old relay's dir, which keeps its pre-v3 location) to a timestamped
  // LEGACY_HANDOFFS_REL.bak.<ISO> via the never-delete-first backupDir primitive: rename,
  // never delete-first; abort on a backup-name collision without clobbering (D-18); no content
  // conversion (D-19 — the dir is only relocated); DRY_RUN mutates nothing + a second run with no
  // dir is a clean no-op (D-20). The backup name matches the anchored GRUGOPS_BACKUP_SUFFIX shape.

  // Helper: glob the timestamped handoffs backups under a target's pre-v3 state root
  // (LEGACY_STATE_ROOT_REL, the directory that holds LEGACY_HANDOFFS_REL).
  const handoffsBackupGlob = (target: string): string[] => {
    const legacyRoot = join(target, LEGACY_STATE_ROOT_REL);
    if (!existsSync(legacyRoot)) return [];
    return readdirSync(legacyRoot).filter((n) => /^handoffs\.bak\.\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}\.\d{3}Z$/.test(n));
  };

  // (1) BACKUP — a target with LEGACY_HANDOFFS_REL present: --migrate renames it to
  // LEGACY_HANDOFFS_REL.bak.<ISO>; the original is gone, the backup is present + correctly shaped, and a
  // backed-up report line is printed (D-18 never-delete-first rename).
  it(`migrate: ${LEGACY_HANDOFFS_REL}/ is backed up to a timestamped .bak (MIGR-04, never-delete-first)`, () => {
    const target = makeFixture();
    const home = mkTmp();
    // Seed a runtime-accumulated handoffs dir with a user file (the old relay's leftover state).
    mkdirSync(join(target, LEGACY_HANDOFFS_REL), { recursive: true });
    writeFileSync(join(target, LEGACY_HANDOFFS_REL, "T-001-implementation.md"), "user handoff — must be preserved\n");

    const r = runInstall(target, home, "--migrate", "--backup-edited-kit");
    expect(r.status).toBe(0);
    // The original is RENAMED aside, not deleted — the dir is gone but the backup exists.
    expect(existsSync(join(target, LEGACY_HANDOFFS_REL))).toBe(false);
    const baks = handoffsBackupGlob(target);
    expect(baks.length).toBe(1);
    // The user's content survives verbatim inside the backup (no conversion — D-19).
    expect(readFileSync(join(target, LEGACY_STATE_ROOT_REL, baks[0], "T-001-implementation.md"), "utf8")).toContain("must be preserved");
    expect(r.stdout).toMatch(/backed-up/); // a backed-up report line is printed
  });

  // (2) IDEMPOTENT — a second --migrate with no LEGACY_HANDOFFS_REL is a clean no-op: exit 0, a
  // "nothing to migrate" line, and NO new backup artifact (D-20 idempotent).
  it(`migrate: a second --migrate with no ${LEGACY_HANDOFFS_REL}/ is a nothing-to-migrate no-op (MIGR-04, D-20)`, () => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, LEGACY_HANDOFFS_REL), { recursive: true });
    writeFileSync(join(target, LEGACY_HANDOFFS_REL, "T-002-qe.md"), "handoff\n");
    expect(runInstall(target, home, "--migrate", "--backup-edited-kit").status).toBe(0);
    expect(handoffsBackupGlob(target).length).toBe(1); // first migrate made exactly one backup

    // Second migrate: LEGACY_HANDOFFS_REL is gone now → nothing to migrate, no new backup.
    const r2 = runInstall(target, home, "--migrate", "--backup-edited-kit");
    expect(r2.status).toBe(0);
    expect(r2.stdout).toMatch(/nothing to migrate/);
    expect(handoffsBackupGlob(target).length).toBe(1); // count did NOT grow
  });

  // (3) DRY_RUN — DRY_RUN=1 --migrate prints a would-backup line and the filesystem is UNCHANGED:
  // LEGACY_HANDOFFS_REL is still present and NO .bak is created (D-20 dry-run never mutates).
  it("migrate: DRY_RUN --migrate narrates a would-backup and creates no .bak (MIGR-04, D-20)", () => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, LEGACY_HANDOFFS_REL), { recursive: true });
    writeFileSync(join(target, LEGACY_HANDOFFS_REL, "T-003-uat.md"), "handoff\n");

    const r = spawnSync("node", [INSTALL_JS, "--yes", "--migrate", "--backup-edited-kit", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/would-backup/); // the backup is narrated, not executed
    // The filesystem is byte-for-byte unchanged: original present, no backup made.
    expect(existsSync(join(target, LEGACY_HANDOFFS_REL))).toBe(true);
    expect(existsSync(join(target, LEGACY_HANDOFFS_REL, "T-003-uat.md"))).toBe(true);
    expect(handoffsBackupGlob(target).length).toBe(0);
  });

  // (4) NEVER-CLOBBER — a pre-existing LEGACY_HANDOFFS_REL.bak.<that exact ISO> collision makes --migrate
  // ABORT the handoffs-backup step with a clear message, leaving BOTH the original LEGACY_HANDOFFS_REL
  // AND the existing backup untouched (D-18 never-clobber). To force the EXACT-name collision
  // deterministically we drive the committed installer through a tiny ESM wrapper that pins
  // Date.prototype.toISOString to a fixed instant, so isoStamp() resolves to a known stamp and we
  // can pre-create the colliding backup name ahead of the run.
  it("migrate: a backup-name collision aborts without clobbering (MIGR-04, D-18 never-clobber)", () => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, LEGACY_HANDOFFS_REL), { recursive: true });
    writeFileSync(join(target, LEGACY_HANDOFFS_REL, "T-004.md"), "original handoff\n");

    // isoStamp() replaces ':' with '-', so the fixed instant 2026-06-22T12:00:00.000Z becomes the
    // backup-name stamp 2026-06-22T12-00-00.000Z. Pre-create that EXACT colliding backup.
    const collidingBak = join(target, `${LEGACY_HANDOFFS_REL}.bak.2026-06-22T12-00-00.000Z`);
    mkdirSync(collidingBak, { recursive: true });
    writeFileSync(join(collidingBak, "SENTINEL.md"), "PRE-EXISTING BACKUP — MUST NOT BE CLOBBERED\n");

    // A throwaway ESM wrapper: pin the clock, then run the committed installer with correct argv.
    // The import specifier is a file:// URL, never the bare path: an ESM `import()` of a Windows
    // absolute path reads its drive letter as a URL scheme and refuses it before any module loads
    // (`ERR_UNSUPPORTED_ESM_URL_SCHEME … Received protocol 'd:'`, reproduced on darwin with a
    // `D:\…` string; measured on windows-latest run 35394268365 as an EMPTY stdout, exit 1). That
    // was the wrapper failing to reach the installer, not the installer failing to abort.
    const wrapperDir = mkTmp();
    const wrapper = join(wrapperDir, "pin-clock.mjs");
    writeFileSync(
      wrapper,
      `Date.prototype.toISOString = function () { return "2026-06-22T12:00:00.000Z"; };\n` +
        `await import(${JSON.stringify(pathToFileURL(INSTALL_JS).href)});\n`,
    );
    const r = spawnSync("node", [wrapper, "--yes", ...withAgentFlags(["--migrate", "--backup-edited-kit"])], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    // PREMISE: the wrapper reached the installer at all — a failure here names the wrapper's layer
    // (its stderr) instead of reading as "the installer did not abort".
    expect(r.stdout !== "", `the wrapper printed nothing; stderr: ${r.stderr}`).toBe(true);
    // The handoffs-backup step aborts in clear voice; the original is preserved untouched and the
    // pre-existing backup is never overwritten (D-18 never-clobber).
    expect(r.stdout).toMatch(/aborted/);
    expect(existsSync(join(target, LEGACY_HANDOFFS_REL, "T-004.md"))).toBe(true); // original untouched
    expect(readFileSync(join(collidingBak, "SENTINEL.md"), "utf8")).toContain("MUST NOT BE CLOBBERED");
  });

  // LANDMINE (Pitfall 1): a symlink .claude adapter migrate does NOT write through the symlink and
  // corrupt the source clone (HIGH-severity). Since plan 33.1-31 install replaces only its OWN link
  // (readlink equals the kit source path, the predicate uninstall uses), on every run; this link points
  // into a source clone, so it may be the user's, and it is a refusal: left in place, not followed, not
  // unlinked, and the whole kit write is refused (D-32), and so is the whole migration (red-team B1).
  // The own-link unlink-and-materialize path is pinned in "kit write all-or-nothing (plan 33.1-31, D-32)".
  it("migrate: symlink adapter does not corrupt source clone", (ctx) => {
    const target = makeOldLayoutFixture({ symlink: true });
    // The LANDMINE link is staged through the D-16 helper; a host that refuses it prints one
    // counted SKIPPED row and the through-the-link write stays unmeasured here, by name.
    const skipped = stageOldLayoutSymlinkAdapter(target, "install/install.test.ts: migrate symlink adapter LANDMINE");
    if (skipped !== null) {
      ctx.skip(`W50-T193: ${skipLine(skipped, "the plain-adapter migrate cases beside this one (the through-the-link write is unmeasured on this host)")}`);
    }
    // PREMISE: the adapter IS a link, or the case below measures a regular-file migrate twice.
    const adapter = join(target, ".claude", "agents", "grugops-orchestrator.md");
    expect(lstatSync(adapter).isSymbolicLink(), "PREMISE: the LANDMINE link was not staged").toBe(true);
    const linkBefore = readlinkSync(adapter);
    const home = mkTmp();
    const srcClone = join(target, "source-clone", "orchestrator-src.md");
    const before = readFileSync(srcClone, "utf8");
    expect(before).toContain("SENTINEL-SOURCE-CLONE");

    const r = runInstall(target, home, "--migrate", "--backup-edited-kit");
    expect(r.status, r.stdout).toBe(3);
    // Red-team B1 of plan 33.1-31: install replaces only its own link, on every run, and a --migrate
    // whose pre-check refuses changes nothing at all.
    expect(r.stdout).toContain("Install replaces only its own link");
    expect(r.stdout).toContain("nothing was migrated");

    // THE PROOF: the planted source-clone file is byte-unchanged — the write never followed the link.
    expect(readFileSync(srcClone, "utf8")).toBe(before);
    // ...and the link is still there, pointing where it did (a refusal, not an unlink).
    expect(lstatSync(adapter).isSymbolicLink()).toBe(true);
    expect(readlinkSync(adapter)).toBe(linkBefore);
  });

  // DRY_RUN: --migrate / --update / --prune-old-kit mutate nothing and narrate would-* lines.
  it("DRY_RUN: new modes mutate nothing", () => {
    // (a) --migrate arm: an old-layout target under DRY_RUN is narrated, never executed.
    const target = makeOldLayoutFixture();
    const home = mkTmp();
    rmSync(home, { recursive: true, force: true }); // start with home ABSENT
    const tPre = snapshot(target);

    const r = spawnSync("node", [INSTALL_JS, "--yes", "--migrate", "--backup-edited-kit", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(r.status).toBe(0);
    expect(snapshot(target)).toBe(tPre); // target byte-for-byte unchanged
    expect(existsSync(home)).toBe(false); // home never created
    expect(r.stdout).toMatch(/would-/); // the migrate plan is narrated, not executed

    // (b) --update arm: install a real two-root pair, snapshot both roots, then DRY_RUN --update —
    // it narrates would-* and mutates NEITHER root (kit-home-only and DRY_RUN-safe).
    const uTarget = makeFixture();
    const uHome = mkTmp();
    expect(runInstall(uTarget, uHome).status).toBe(0);
    // induce a differing installed kit so a NON-dry --update would have retained a backup.
    writeFileSync(join(uHome, "agent-factory", "VERSION"), "9.9.9-displaced\n");
    const utPre = snapshot(uTarget);
    const uhPre = snapshot(uHome);
    const ru = spawnSync("node", [INSTALL_JS, "--yes", "--update"], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: uHome, TARGET: uTarget },
    });
    expect(ru.status).toBe(0);
    expect(ru.stdout).toMatch(/would-/); // the update plan is narrated
    expect(snapshot(uTarget)).toBe(utPre); // per-repo state untouched
    expect(snapshot(uHome)).toBe(uhPre); // kit home unchanged (no real copy, no backup)
    expect(homeBackupGlob(uHome).length).toBe(0); // DRY_RUN created no backup

    // (c) --prune-old-kit arm: plant grugops-shaped backups in both roots, DRY_RUN --prune-old-kit
    // deletes NOTHING. Since plan 33.1-40 (review CR-02) a backup install did not record is named `left`
    // ("not recorded by install"), never `would-remove`: prune removes only what install recorded
    // (install/installer-prune.test.ts covers the recorded arm, real and DRY_RUN).
    const pTarget = makeFixture();
    const pHome = mkTmp();
    expect(runInstall(pTarget, pHome).status).toBe(0);
    // plant a grugops-shaped backup in each root.
    mkdirSync(join(pHome, `agent-factory.bak.${"2026-06-15T00-00-00.000Z"}`), { recursive: true });
    mkdirSync(join(pTarget, `agent-factory.bak.${"2026-06-15T00-00-00.000Z"}`), { recursive: true });
    const ptPre = snapshot(pTarget);
    const phPre = snapshot(pHome);
    const rp = spawnSync("node", [INSTALL_JS, "--yes", "--prune-old-kit"], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: pHome, TARGET: pTarget },
    });
    expect(rp.status).toBe(0);
    expect(rp.stdout).toMatch(/not recorded by install/); // each unrecorded backup-shaped name is named
    expect(rp.stdout).not.toMatch(/would-remove/); // and none would be removed
    expect(snapshot(pTarget)).toBe(ptPre); // nothing deleted in the target
    expect(snapshot(pHome)).toBe(phPre); // nothing deleted in the kit home
    // The planted backups are EMPTY directories, which snapshot() records no row for, so the two
    // lines above cannot see them vanish (noted by plan 33.1-18). Ask for each one directly.
    expect(existsSync(join(pTarget, `agent-factory.bak.${"2026-06-15T00-00-00.000Z"}`))).toBe(true);
    expect(existsSync(join(pHome, `agent-factory.bak.${"2026-06-15T00-00-00.000Z"}`))).toBe(true);
  });

  // SC3: uninstall-after-migrate + the DOCUMENTED manual .bak rename restores the pre-migrate state.
  // migrate relocates the user's in-repo kit to a timestamped backup and carries the edited config
  // forward; uninstall removes ONLY the grugops-owned wiring + marker (leaving the backups + seeded
  // config — D-06); then the documented manual restore (README ### Migrating an existing install)
  // renames agent-factory.bak.<ISO>/ back to agent-factory/, restores the config .bak inside it, and
  // removes the migrate-seeded .grugops/factory.config.json — yielding the pre-migrate user content.
  // uninstall.ts needs NO new automated migrate-rollback logic for this to hold (the restore is the
  // user's documented manual step), so this case locks the README steps to the actual file shapes.
  // The snapshot is scoped to the user-owned agent-factory/ tree (the grugops-owned .claude adapters
  // are wiring that uninstall removes by design in both layouts, so they are not part of the
  // restored user state).
  it("migrate: uninstall-after-migrate restores pre-migrate state", () => {
    const target = makeOldLayoutFixture();
    const home = mkTmp();
    // pre-migrate snapshot of the user-owned in-repo kit (the content migrate backs up + restore renames back).
    const pre = snapshot(join(target, "agent-factory"));
    expect(pre).toContain("config/factory.config.json"); // the edited config is part of pre-migrate state

    expect(runInstall(target, home, "--migrate", "--backup-edited-kit").status).toBe(0);
    expect(runUninstall(target, home).status).toBe(0);

    // DOCUMENTED MANUAL RESTORE (exactly the README ### Migrating an existing install rollback steps):
    // 1. find the timestamped in-repo-kit backup.
    const bakDirs = backupGlob(target, "agent-factory");
    expect(bakDirs.length).toBe(1);
    const bak = join(target, bakDirs[0]);
    // 2. restore the original config .bak inside the backup (rename it back over its original name).
    const cfgBaks = backupGlob(join(bak, "config"), "factory.config.json");
    expect(cfgBaks.length).toBe(1);
    renameSync(join(bak, "config", cfgBaks[0]), join(bak, "config", "factory.config.json"));
    // 3. rename the whole backup back to agent-factory/.
    renameSync(bak, join(target, "agent-factory"));
    // 4. remove the migrate-seeded .grugops/factory.config.json (it was created by migrate).
    rmSync(join(target, ".grugops", "factory.config.json"), { force: true });

    // The restored user-owned in-repo kit equals the pre-migrate snapshot exactly.
    expect(snapshot(join(target, "agent-factory"))).toBe(pre);
    // The edited config content survived the whole round-trip.
    expect(readFileSync(join(target, "agent-factory", "config", "factory.config.json"), "utf8")).toContain(
      "OLD-USER-EDITED-CONFIG-KIT-LOCATION",
    );
    // The grugops-owned wiring + marker are gone (uninstall removed them).
    expect(existsSync(join(target, ".claude", "agents", "grugops-orchestrator.md"))).toBe(false);
    expect(existsSync(join(target, ".grugops", "install.json"))).toBe(false);
  });

  // ── --update (UPD-01, Plan 17-03) — the 3 RED-by-design update cases (D-05/D-06/D-07) ─────────
  // --update refreshes the central $GRUGOPS_HOME kit in place via copyKit(retainBackup=true): it is
  // kit-home-only (D-05, never touches a repo's per-repo state — no --target write), retains the
  // displaced kit as a timestamped backup when it differs (D-06), is a true no-op when identical
  // (D-09), and warns-then-proceeds on a downgrade (D-07). The doctor's "name the unresolved path"
  // case (doctor: a missing kit) stays green — --update does not regress SC2.
  //
  // Helper: glob the timestamped kit backups under a kit home (agent-factory.bak.<ISO>).
  const homeBackupGlob = (home: string): string[] => {
    if (!existsSync(home)) return [];
    return readdirSync(home).filter((n) => n.startsWith("agent-factory.bak."));
  };

  // D-05: --update refreshes the kit at $GRUGOPS_HOME and leaves the per-repo state UNTOUCHED.
  // Install a target (seeds .grugops/, the state under STATE_ROOT_REL, adapters), snapshot the whole target, run --update,
  // and assert the target snapshot is byte-identical (kit-home-only — no target write) while the
  // shared kit at home is still present and real (refreshed in place).
  it("update: refreshes kit, leaves per-repo state untouched", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);

    const tPre = snapshot(target); // the full per-repo state after install
    expect(tPre).toContain(".grugops/install.json"); // a real installed per-repo state

    const r = runInstall(target, home, "--update");
    expect(r.status).toBe(0);

    // kit-home-only (D-05): the per-repo state is byte-for-byte unchanged by --update.
    expect(snapshot(target)).toBe(tPre);
    // the shared kit at home is refreshed in place (still a real kit).
    expect(existsSync(join(home, "agent-factory", "roles", "orchestrator.md"))).toBe(true);
  });

  // D-06: --update retains the displaced kit as a timestamped backup when it DIFFERS, and creates
  // NO backup when identical (D-09 no-op). Install first (home now carries a kit), then induce a
  // DIFFERING installed kit by editing a file inside the installed home kit (its VERSION, the way
  // the doctor-skew case does), so copyKit's dirsSameContent(old, new) is false. --update renames
  // the displaced kit to agent-factory.bak.<ISO>. A second --update with an unchanged source is a
  // true no-op → no new backup.
  it("update: displaced kit retained as backup", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(homeBackupGlob(home).length).toBe(0); // install never retains a kit backup

    // induce a DIFFERING installed kit (edit the installed home kit's VERSION).
    writeFileSync(join(home, "agent-factory", "VERSION"), "9.9.9-displaced\n");

    const r = runInstall(target, home, "--update");
    expect(r.status).toBe(0);
    // D-06: the displaced (differing) kit is renamed aside to a timestamped backup.
    expect(homeBackupGlob(home).length).toBe(1);
    // the backup carries the edited content (it is the displaced kit, never deleted).
    const bak = homeBackupGlob(home)[0];
    expect(readFileSync(join(home, bak, "VERSION"), "utf8")).toContain("9.9.9-displaced");

    // D-09: a second --update with an UNCHANGED source kit is a true no-op → no new backup.
    const r2 = runInstall(target, home, "--update");
    expect(r2.status).toBe(0);
    expect(homeBackupGlob(home).length).toBe(1); // the count did not grow
  });

  // D-07: --update on a downgrade (the running checkout VERSION is OLDER than the installed kit
  // VERSION) warns in clear voice naming BOTH versions, then PROCEEDS (exit 0, no refusal —
  // SKEW-01 deferred). Install first, write a NEWER VERSION into the installed home kit, run
  // --update from the (older) source, and assert exit 0 + a stdout warning carrying both versions.
  it("update: downgrade warns then proceeds", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);

    // make the INSTALLED kit a newer version than the running source checkout → a downgrade.
    const installedVer = "99.0.0-installed";
    writeFileSync(join(home, "agent-factory", "VERSION"), installedVer + "\n");
    // the source VERSION is whatever the repo ships (older than 99.0.0). Compared TRIMMED: the
    // repository pins every tracked text file to line feeds (.gitattributes — VERSION itself since
    // plan 33-05), and the installer prints the version as a token, so an expectation that keeps a
    // line ending asserts the opposite of the repository's own rule. On windows-latest run
    // 35394268365, before the VERSION pin, `split("\n")[0]` over a CRLF checkout carried a trailing
    // carriage return (`'2.1.0\r'`) that no installer output could contain.
    const sourceVer = readFileSync(join(REPO_ROOT, "agent-factory", "VERSION"), "utf8").trim();
    expect(sourceVer, "PREMISE: the source VERSION is a bare token").toMatch(/^[0-9A-Za-z.+-]+$/);

    const r = runInstall(target, home, "--update");
    expect(r.status).toBe(0); // proceeds (no refusal — D-07)
    // the warning names BOTH versions (the delta).
    expect(r.stdout).toContain(installedVer);
    expect(r.stdout).toContain(sourceVer);
    // and the kit was refreshed (the source version is now installed).
    expect(readFileSync(join(home, "agent-factory", "VERSION"), "utf8")).toContain(sourceVer);
  });

  // ── --prune-old-kit (D-10, Plan 17-03) — the single, opt-in deletion path ────────────────────
  // --prune-old-kit removes ONLY backups install RECORDED making (plan 33.1-40, review CR-02: by record,
  // never by name), unchanged since, and NEVER runs on the default path (never-delete-first). A
  // backup-shaped name install did not record (here, a kit-home backup planted by hand) is named and left.
  // An isProtected()-style guard keeps every STATE_ROOTS root (the pre-v3 state root, memory-bank/,
  // .planning/, .grugops/ seeded state, docs/, src/, and the live agent-factory/) out of reach. install/installer-prune.test.ts holds the class test.
  it("prune: removes only grugops backups, default preserves", () => {
    const target = makeOldLayoutFixture();
    const home = mkTmp();
    // migrate creates the grugops backups: agent-factory.bak.<ISO> (the displaced in-repo kit) and
    // a config .bak (inside that backup, since the in-repo kit is renamed aside).
    expect(runInstall(target, home, "--migrate", "--backup-edited-kit").status).toBe(0);
    expect(backupGlob(target, "agent-factory").length).toBe(1); // the grugops kit backup exists

    // plant a USER-owned backup that is NOT grugops-shaped (no .bak.<ISO> stamp) — must survive.
    writeFileSync(join(target, "mine.bak"), "USER-OWNED BACKUP — prune must never delete this.\n");
    // also plant a grugops-shaped kit backup under the kit HOME (the --update displaced-kit shape).
    mkdirSync(join(home, "agent-factory.bak.2026-06-15T00-00-00.000Z"), { recursive: true });
    writeFileSync(join(home, "agent-factory.bak.2026-06-15T00-00-00.000Z", "VERSION"), "old\n");

    // (a) a DEFAULT (non-prune) run never deletes any backup (never-delete-first, D-10).
    expect(runInstall(target, home).status).toBe(0);
    expect(backupGlob(target, "agent-factory").length).toBe(1); // still there after a normal install
    expect(homeBackupGlob(home).length).toBe(1); // home backup still there too

    // (b) --prune-old-kit removes the recorded target backup; the hand-planted kit-home backup has no
    // record, so it is named and left (plan 33.1-40, CR-02).
    const r = runInstall(target, home, "--prune-old-kit");
    expect(r.status).toBe(0);
    expect(backupGlob(target, "agent-factory").length).toBe(0); // the recorded target backup is gone
    expect(homeBackupGlob(home).length).toBe(1); // the unrecorded home backup is left
    expect(readFileSync(join(home, "agent-factory.bak.2026-06-15T00-00-00.000Z", "VERSION"), "utf8")).toBe("old\n");
    expect(r.stdout).toMatch(/kit home: agent-factory\.bak\.2026-06-15T00-00-00\.000Z \(not recorded by install/);

    // (c) the user-owned non-grugops backup + the protected seeded state SURVIVE.
    expect(readFileSync(join(target, "mine.bak"), "utf8")).toContain("USER-OWNED BACKUP");
    expect(existsSync(join(target, ".grugops", "factory.config.json"))).toBe(true);
    expect(existsSync(join(target, BOARD_REL))).toBe(true);
    // the LIVE kit at home is untouched (only the backups were pruned).
    expect(existsSync(join(home, "agent-factory", "roles", "orchestrator.md"))).toBe(true);
  });

  // ── D-11 materializeRunnable(): the kit-shipped runnable lands at the committed host path ─────
  // The TOOL-02 install-side proof. install.js copies the compiled reference routine into the
  // host's committed tools/grugops/ path (additive/idempotent/never-overwrite); a second install
  // is a no-op; a user-edited copy is NOT clobbered; and the materialized routine runs from the
  // bare host fixture with ONLY Node (no node_modules) and exits 1 on the bad fixture — the D-11
  // end-to-end proof that Phase 16's checker materializes via this exact mechanism.
  const MATERIALIZED_REL = join("tools", "grugops", "reference-check.js");
  const BAD_FIXTURE = join(REPO_ROOT, "scripts", "runnable-ref", "fixtures", "bad.txt");

  it("D-11 materialize: the runnable lands at the committed tools/grugops/ host path", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const materialized = join(target, MATERIALIZED_REL);
    expect(existsSync(materialized)).toBe(true);
    // It is a byte-identical copy of the kit's committed runnable (the materialization source).
    expect(readFileSync(materialized, "utf8")).toBe(
      readFileSync(join(REPO_ROOT, "scripts", "runnable-ref", "reference-check.js"), "utf8"),
    );
  });

  it("D-11 materialize: a second install is idempotent (the materialized runnable is unchanged)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const first = readFileSync(join(target, MATERIALIZED_REL), "utf8");
    expect(runInstall(target, home).status).toBe(0);
    expect(readFileSync(join(target, MATERIALIZED_REL), "utf8")).toBe(first);
  });

  it("D-11 materialize: never-overwrite — a user-edited materialized runnable is preserved (T-15-05-Tamper)", () => {
    const target = makeFixture();
    const home = mkTmp();
    // Plant a user-edited routine at the materialization path BEFORE install.
    mkdirSync(join(target, "tools", "grugops"), { recursive: true });
    writeFileSync(join(target, MATERIALIZED_REL), "// USER-EDITED RUNNABLE — install must never clobber this.\n");
    expect(runInstall(target, home).status).toBe(0);
    expect(readFileSync(join(target, MATERIALIZED_REL), "utf8")).toContain("USER-EDITED RUNNABLE");
  });

  it("D-11 materialize: the materialized runnable runs in a bare-Node host (no node_modules) and exits 1 on the bad fixture", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const materialized = join(target, MATERIALIZED_REL);
    // The target fixture has NO node_modules — this is the D-11 host-CI emulation (kit absent).
    const r = spawnSync("node", [materialized, BAD_FIXTURE], { encoding: "utf8", cwd: target });
    expect(r.status).toBe(1); // 1 = findings on the bad fixture (the gate would block)
    expect(r.stdout).toContain("FORBIDDEN");
  });

  // ── D-19 (Phase 33.1) — the read-only git-host check is materialized like every runnable ────
  // tools/grugops/host-protection.js is what workflows 05 and 12 invoke, so the case that matters
  // runs the MATERIALIZED copy, not the kit source: an install that wrote a stale or truncated file
  // would pass a source-only test. The copy is driven through its --gh-script test seam by the Node
  // gh stub, so no real `gh` and no network are touched.
  const HOST_CHECK_REL = join("tools", "grugops", "host-protection.js");
  const HOST_CHECK_SRC = join(REPO_ROOT, "scripts", "runnable-ref", "host-protection.js");
  const GH_STUB = join(REPO_ROOT, "scripts", "runnable-ref", "fixtures", "gh-stub.mjs");

  it("D-19 host check: install materializes tools/grugops/host-protection.js byte-identical to its source", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(readFileSync(join(target, HOST_CHECK_REL))).toEqual(readFileSync(HOST_CHECK_SRC));
  });

  it("D-19 host check: a second install leaves it unchanged, and a user-edited copy is never overwritten", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const first = readFileSync(join(target, HOST_CHECK_REL));
    expect(runInstall(target, home).status).toBe(0);
    expect(readFileSync(join(target, HOST_CHECK_REL))).toEqual(first);

    const edited = makeFixture();
    mkdirSync(join(edited, "tools", "grugops"), { recursive: true });
    writeFileSync(join(edited, HOST_CHECK_REL), "// USER-EDITED HOST CHECK\n");
    expect(runInstall(edited, mkTmp()).status).toBe(0);
    expect(readFileSync(join(edited, HOST_CHECK_REL), "utf8")).toBe("// USER-EDITED HOST CHECK\n");
  });

  it("D-19 host check: uninstall removes the byte-identical copy it installed", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(existsSync(join(target, HOST_CHECK_REL))).toBe(true);
    const r = runUninstall(target, home);
    expect(r.status).toBe(0);
    expect(existsSync(join(target, HOST_CHECK_REL))).toBe(false);
    expect(r.stdout).toContain("tools/grugops/host-protection.js (grugops runnable, recorded in the install ledger)");
  });

  // The stub answers from the ONE all-protected fixture host-protection.test.ts also uses
  // (plan 33.1-17), so the installed copy is judged against the same branch floor as the source.
  const HOST_STRONG_FIXTURE = join(REPO_ROOT, "scripts", "runnable-ref", "fixtures", "host-strong.fixture.json");

  it("D-19 host check: the MATERIALIZED copy reports the default branch protected from ruleset evidence and exits 0", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const scratch = mkTmp();
    const fixture = join(scratch, "fixture.json");
    writeFileSync(fixture, readFileSync(HOST_STRONG_FIXTURE, "utf8"));
    // The installed kit config's last `environments` entry is `prod`, so the environment line is
    // named explicitly. The check does not read it (33.1 D-31 Q4): the line reads UNKNOWN - verify
    // by design and the summary counts branches only.
    const r = spawnSync("node", [join(target, HOST_CHECK_REL), "--gh-script", GH_STUB, "--env", "production"], {
      encoding: "utf8",
      cwd: target,
      env: { ...process.env, GH_STUB_FIXTURE: fixture, GH_STUB_LOG: join(scratch, "calls.log") },
    });
    expect(r.stdout).toContain("branch main: protected");
    expect(r.stdout).toContain("environment production: UNKNOWN - verify — not checked by design");
    expect(r.stdout).toMatch(/^HOST-PROTECTION: \d+ protected, 0 unprotected, 0 UNKNOWN - verify; production environment not checked \(UNKNOWN - verify by design\)$/m);
    expect(r.status).toBe(0);
  });

  // ── KIT-02 (Plan 27-02) — the derived install/uninstall sets ─────────────────────────────────
  // install.ts and uninstall.ts derive their adapter and skill sets by readdirSync of $GRUGOPS_SRC
  // (D-18) and route materialize-vs-copy by the resolver slot line in the source body (D-06). Both
  // cases drive a SYNTHETIC seventeen-adapter kit source, so they pin the derivation itself and are
  // independent of plan 27-07 landing the real seventeen adapters.

  // (1) THE 17-ADAPTER UPDATE. An already-installed repo carries the old single-adapter layout, so
  // this is an install-time DATA MIGRATION, not only a code change: the run must lay down all
  // seventeen over a target holding exactly one, materialize the resolved kit root into each, and
  // be idempotent ACROSS the migration (a second identical run leaves the target byte-identical).
  it("KIT-02: a 17-adapter kit source updates an old single-adapter install, and the update is idempotent", () => {
    const src = makeSyntheticSrc();
    const home = mkTmp();
    const target = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n\nMy own dev instructions — must be preserved.\n");

    // Pre-seed the OLD layout: ONE materialized adapter pointing at a stale kit, nothing else.
    mkdirSync(join(target, ".claude", "agents"), { recursive: true });
    writeFileSync(
      join(target, ".claude", "agents", "grugops-orchestrator.md"),
      "# <!-- grugops:materialized-kit -->\n" +
        'KIT="/stale/previous/kit/agent-factory"\n' +
        "# <!-- /grugops:materialized-kit -->\n" +
        `${MAT_SLOT}\n`,
    );
    expect(readdirSync(join(target, ".claude", "agents"))).toEqual(["grugops-orchestrator.md"]);

    // D-32 (plan 33.1-32): the old adapter has no install record and differs from the kit source, so
    // it counts as possibly edited; the update needs the human's consent, and backs it up first.
    expect(runInstallFrom(src, target, home, "--backup-edited-kit").status).toBe(0);

    // All SEVENTEEN destination paths are asserted — never a sampled subset.
    for (const a of SYNTH_ADAPTERS) {
      const p = join(target, ".claude", "agents", a);
      expect(existsSync(p)).toBe(true);
      const body = readFileSync(p, "utf8");
      expect(body).toContain("grugops:materialized-kit");
      // resolved kit root, materialized per adapter — canonical on both sides, forward-slash
      // spelled (plan 33-06; the windows red here was `KIT="C:/…"` against an expected `C:\…`).
      expectMaterializedKit(body, home);
    }
    expect(SYNTH_ADAPTERS.length).toBe(LIVE_ADAPTER_COUNT);
    // The target's adapter dir holds EXACTLY the derived set — nothing extra, nothing missing — plus
    // the one D-32 backup of the old adapter (plan 33.1-32), which is not an adapter (no `.md` end).
    const agentNames = readdirSync(join(target, ".claude", "agents")).sort();
    const backupNames = agentNames.filter((n) => n.includes(".grugops-edited-"));
    expect(backupNames.length).toBe(1);
    expect(backupNames[0].startsWith("grugops-orchestrator.md.grugops-edited-")).toBe(true);
    expect(readFileSync(join(target, ".claude", "agents", backupNames[0]), "utf8")).toContain("/stale/previous/kit");
    expect(agentNames.filter((n) => !backupNames.includes(n))).toEqual([...SYNTH_ADAPTERS].sort());
    // The stale KIT= the old layout carried is gone (strip-then-inject, not append).
    expect(readFileSync(join(target, ".claude", "agents", "grugops-orchestrator.md"), "utf8")).not.toContain(
      "/stale/previous/kit",
    );
    // D-06 routing by body content: the resolver skill materialized, the six delegators copied.
    expect(readFileSync(join(target, ".claude", "skills", "grugops", "SKILL.md"), "utf8")).toContain(
      "grugops:materialized-kit",
    );
    expect(readFileSync(join(target, ".claude", "skills", "grugops-map", "SKILL.md"), "utf8")).not.toContain(
      "grugops:materialized-kit",
    );

    // IDEMPOTENT ACROSS THE MIGRATION: a second identical run changes nothing in either root.
    const t1 = snapshot(target);
    const h1 = snapshot(home);
    expect(runInstallFrom(src, target, home).status).toBe(0);
    expect(snapshot(target)).toBe(t1);
    expect(snapshot(home)).toBe(h1);
  });

  // (2) USER-CONTENT SURVIVAL ON UNINSTALL (T-27-06). The fixture the suite lacked: a target whose
  // .claude/agents/ holds a file with NO counterpart in the kit source. An uninstall whose target
  // contains only grugops files can never catch the data-loss path where the removal set is derived
  // from the TARGET's own directory instead of the kit source.
  //
  // CR-02 (plan 27-25) — AND THE FIXTURE THAT COULD NOT SEE THE REVERSIBILITY GAP. This case
  // iterated only the FLAT synthetic adapter list, so every member was a plain file and the case
  // could not distinguish install.ts's statSync derivation from uninstall.ts's Dirent one. A Dirent
  // for a symlink is NEITHER isFile() NOR isDirectory(), so a symlinked source adapter was INSTALLED
  // and never REMOVED — `== uninstall complete ==`, exit 0, the file still in the target. The two
  // symlinked plants below are what make that shape reachable from the suite: they are the forcing
  // function the case was missing, not decoration.
  it("KIT-02/T-27-06: a user-authored .claude/agents file survives uninstall; all 17 grugops adapters are removed (CR-02: including SYMLINKED source shapes)", () => {
    const src = makeSyntheticSrc();
    const home = mkTmp();
    const target = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");

    // W50-T202 (Phase 50): the two symlinked PLANTS were skipped on win32, for the SeCreateSymbolicLink privilege; they
    // now run there too, and the case passed on windows-latest (windows-probe run 50919900829).

    // PLANT 1 — a symlinked ADAPTER inside the source .claude/agents. Flat and top-level, so the
    // flat-directory contract admits it: the correct outcome is installed, then removed. It REPLACES
    // an existing member rather than adding an eighteenth (29.2-01) — see linkifyMember for why the
    // representation, not the cardinality, is what this plant is for.
    const linkedAdapter = SYNTH_ADAPTERS[0];
    const linkTarget = SYNTH_ADAPTERS[1];
    // PLANT 2 — a symlinked SKILL DIRECTORY inside the source .claude/skills whose target holds a
    // real SKILL.md. The platform loads it as a skill, so the installer installs it and the reversal
    // must remove it. Skills are NOT rendered, so this one still ADDS a member.
    const linkedSkill = "grugops-linked-skill";
    linkifyMember(src, linkedAdapter, linkTarget);
    mkdirSync(join(src, "outside-skill"), { recursive: true });
    writeFileSync(join(src, "outside-skill", "SKILL.md"), "> synthetic linked skill\n");
    symlinkSync(join(src, "outside-skill"), join(src, ".claude", "skills", linkedSkill));

    expect(runInstallFrom(src, target, home).status).toBe(0);

    // The plants must actually be INSTALLED, or the removal assertions below would pass vacuously
    // over files that were never there. This is the half that keeps "removed" from meaning "absent
    // because it never arrived".
    expect(existsSync(join(target, ".claude", "agents", linkedAdapter))).toBe(true);
    // The link's TARGET is a distinct member and lands too — a symlink and its target in one
    // directory are two members, never one merged member (KIT-01 adjacency edge).
    expect(existsSync(join(target, ".claude", "agents", linkTarget))).toBe(true);
    expect(existsSync(join(target, ".claude", "skills", linkedSkill, "SKILL.md"))).toBe(true);

    // A user-authored adapter the kit source knows nothing about.
    const mine = join(target, ".claude", "agents", "my-own.md");
    const mineBody = "---\nname: my-own\n---\n\nMY OWN AGENT — uninstall must never delete this.\n";
    writeFileSync(mine, mineBody);

    const un = runUninstallFrom(src, target, home);
    expect(un.status).toBe(0);

    // All seventeen grugops adapters are gone (the derived ∩ target intersection was removed).
    for (const a of SYNTH_ADAPTERS) {
      expect(existsSync(join(target, ".claude", "agents", a))).toBe(false);
    }

    // CR-02, THE ASSERTION THE OLD FIXTURE COULD NOT MAKE. Both symlinked shapes are gone from the
    // target, and the uninstall NAMED each one it removed — a reversal that is silent about a member
    // is the repudiation half of the same defect (T-27-120).
    expect(existsSync(join(target, ".claude", "agents", linkedAdapter))).toBe(false);
    expect(existsSync(join(target, ".claude", "agents", linkTarget))).toBe(false);
    expect(existsSync(join(target, ".claude", "skills", linkedSkill))).toBe(false);
    expect(un.stdout).toContain(`.claude/agents/${linkedAdapter}`);
    expect(un.stdout).toContain(`.claude/skills/${linkedSkill}/SKILL.md`);
    // The user's own file survives with UNCHANGED bytes, and the directory survives because it is
    // not empty (rmdirIfEmpty never removes a directory holding user content).
    expect(existsSync(mine)).toBe(true);
    expect(readFileSync(mine, "utf8")).toBe(mineBody);
    expect(existsSync(join(target, ".claude", "agents"))).toBe(true);
    expect(existsSync(join(target, ".claude"))).toBe(true);
    expect(readdirSync(join(target, ".claude", "agents"))).toEqual(["my-own.md"]);

    // The cheaper companion assertion: .claude IS removed when it holds nothing else. Same source,
    // a second target with no user-authored adapter — after uninstall the whole dir is gone.
    const bare = mkTmp();
    writeFileSync(join(bare, "CLAUDE.md"), "# User Project\n");
    expect(runInstallFrom(src, bare, mkTmp()).status).toBe(0);
    expect(existsSync(join(bare, ".claude"))).toBe(true);
    expect(runUninstallFrom(src, bare, home).status).toBe(0);
    expect(existsSync(join(bare, ".claude"))).toBe(false);
  });

  // ── KIT-02 (Plan 27-13) — `source derivation`: conformance + the three fail-loud states ───────
  //
  // The installer answers "what adapters and skills exist in the kit source" with its OWN
  // derivation (D-18: it never imports the scripts layer). These cases assert that answer is the
  // SAME answer scripts/kit-model.ts gives, and that each way the derivation can fail is REPORTED
  // rather than silently degrading into a zero-iteration loop under a completion banner.
  //
  // The installed set is read back off disk after a real run, so what is compared is the
  // installer's actual behaviour — never a re-implementation of its rule inside the test.

  // installedAdapters / installedSkills — the installer's derivation made observable, in the exact
  // shape kit-model returns (forward-slash relative paths, sorted by full relative path).
  function installedAdapters(target: string): string[] {
    const dir = join(target, ".claude", "agents");
    if (!existsSync(dir)) return [];
    const out: string[] = [];
    const walk = (base: string): void => {
      for (const ent of readdirSync(join(dir, base), { withFileTypes: true })) {
        const rel = base ? `${base}/${ent.name}` : ent.name;
        if (ent.isDirectory()) walk(rel);
        else if (ent.isFile() && ent.name.endsWith(".md")) out.push(rel);
      }
    };
    walk("");
    return out.sort();
  }
  function installedSkills(target: string): string[] {
    const dir = join(target, ".claude", "skills");
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true })
      .filter((ent) => ent.isDirectory() && existsSync(join(dir, ent.name, "SKILL.md")))
      .map((ent) => `${ent.name}/SKILL.md`)
      .sort();
  }

  it("source derivation: the installer's installed set equals kit-model's authority set, by member AND by count", () => {
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
    expect(runInstallFrom(src, target, home).status).toBe(0);

    // SET EQUALITY against the shared authority, over the same fixture source tree.
    const authorityAdapters = listAgentAdapters(src);
    const authoritySkills = listSkillAdapters(src);
    expect(installedAdapters(target)).toEqual(authorityAdapters);
    expect(installedSkills(target)).toEqual(authoritySkills);

    // CARDINALITY AS A NUMBER. Set equality alone passes when BOTH sides shrink together; the
    // integer is what makes a silently shrinking derivation fail the count instead.
    expect(authorityAdapters.length).toBe(LIVE_ADAPTER_COUNT);
    expect(installedAdapters(target).length).toBe(LIVE_ADAPTER_COUNT);
    expect(authoritySkills.length).toBe(7);
    expect(installedSkills(target).length).toBe(7);

    // A clean run makes the completion claim; the fail-loud cases below prove it is withheld.
    // POSITIVE CONTROL FOR THE EXIT-CODE CONTRACT (27-21, WR-01): the banner and the status are
    // read off the SAME run, so this proves exit 3 is returned only on the INCOMPLETE branch and
    // never unconditionally. KIT-02 empty edge: zero verify findings exits 0; exactly one exits 3;
    // there is no threshold between them.
    const clean = runInstallFrom(src, target, home);
    expect(clean.stdout).toContain("== install complete");
    expect(clean.stdout).not.toContain("install INCOMPLETE");
    expect(clean.status).toBe(0);
  });

  it("source derivation: a SYMLINKED source adapter is a member of BOTH derivations, not silently dropped (WR-02)", () => {
    // Runs on every OS (Phase 50, plan 50-07): it returned early on win32 for the symlink privilege,
    // and with the return removed it ran and passed on windows-latest (windows-probe run 50919900829).
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");

    // THE SHAPE THAT SPLIT THE TWO DERIVATIONS (WR-02). readdirSync(withFileTypes) reports a
    // symlink as isSymbolicLink() — NEITHER isFile() NOR isDirectory() — so the installer's old
    // Dirent-flag filter dropped it, while kit-model's walkFilesRelative uses statSync, which
    // FOLLOWS the link, because that is how the platform resolves a symlinked adapter. The file
    // was therefore not installed, not refused by name, not counted, and the run still printed
    // `== install complete ==`: the exact silent disappearance srcNestedAdapterFiles exists to
    // prevent. This is a NEW case rather than an edit to the conformance case above, so that
    // case's seventeen-member cardinality pin survives untouched as its own forcing function.
    //
    // THE PLANT REPLACES A MEMBER RATHER THAN ADDING ONE (29.2-01). It used to add an eighteenth
    // adapter; the installer now refuses any install set that disagrees with the mirror's rendered
    // set, and no render can produce an invented name, so an added member would exercise that
    // refusal instead of the derivation split this case exists for. The SHAPE that split the two
    // derivations is a symlink, not an extra file, and the shape is what is planted.
    const linkName = SYNTH_ADAPTERS[0];
    const linkTarget = SYNTH_ADAPTERS[1];
    linkifyMember(src, linkName, linkTarget);

    // THE SKILL-SIDE PLANT (WR-02, plan 27-25). A symlinked skill DIRECTORY whose target holds a
    // real SKILL.md. Without it the skill assertion at the bottom of this case compared two
    // UNMODIFIED derivations over a fixture containing no symlinked skill — it would have passed
    // identically with the helper unchanged, which is to say it asserted nothing about the claim its
    // comment made. A fixture that cannot express the failure is not coverage.
    const linkedSkill = "grugops-linked-skill";
    mkdirSync(join(src, "outside-skill"), { recursive: true });
    writeFileSync(join(src, "outside-skill", "SKILL.md"), "> synthetic linked skill\n");
    symlinkSync(join(src, "outside-skill"), join(src, ".claude", "skills", linkedSkill));

    const r = runInstallFrom(src, target, home);
    // The link is a flat, top-level `.md` — the flat-directory contract admits it, so the correct
    // outcome is INSTALLED, and the run is complete.
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("== install complete");
    expect(r.stdout).not.toContain("install INCOMPLETE");

    // SET EQUALITY over the shape that used to split them, plus explicit membership on both sides
    // so a future regression that dropped the link from BOTH could not pass by shrinking together.
    const authorityAdapters = listAgentAdapters(src);
    expect(installedAdapters(target)).toEqual(authorityAdapters);
    expect(authorityAdapters).toContain(linkName);
    expect(installedAdapters(target)).toContain(linkName);
    // CARDINALITY AS A NUMBER, taken from the derived set rather than written as a literal — the
    // plant changes one member's representation and never the count, so the count is the SAME
    // seventeen on both sides and a derivation that dropped the symlink fails HERE.
    expect(SYNTH_ADAPTERS.length).toBe(LIVE_ADAPTER_COUNT);
    expect(authorityAdapters.length).toBe(LIVE_ADAPTER_COUNT);
    expect(installedAdapters(target).length).toBe(LIVE_ADAPTER_COUNT);
    // ...and the link is genuinely a link in the source, or the assertions above are a statement
    // about an ordinary file and this case has quietly stopped being the WR-02 fixture.
    expect(lstatSync(join(src, ".claude", "agents", linkName)).isSymbolicLink()).toBe(true);

    // The link's TARGET is still installed too — a symlink and its target in the same directory
    // are two distinct members of the set, never one merged member (KIT-01 adjacency edge).
    expect(installedAdapters(target)).toContain(linkTarget);

    // A symlinked SKILL directory is a skill for the same reason, and by the same test — and now
    // over a fixture that actually contains one. Set equality against the authority is kept, but it
    // is no longer the whole claim: MEMBERSHIP names the linked skill on both sides so a regression
    // that dropped it from BOTH could not pass by shrinking together, and CARDINALITY pins the count
    // as an integer — the unmodified fixture ships seven skills, so with the plant it is eight.
    const authoritySkills = listSkillAdapters(src);
    expect(installedSkills(target)).toEqual(authoritySkills);
    expect(authoritySkills).toContain(`${linkedSkill}/SKILL.md`);
    expect(installedSkills(target)).toContain(`${linkedSkill}/SKILL.md`);
    expect(SYNTH_SKILLS.length).toBe(7);
    expect(authoritySkills.length).toBe(8);
    expect(installedSkills(target).length).toBe(8);
  });

  it("source derivation: an UNREADABLE source adapter directory is reported and no completion is claimed", () => {
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");

    // Unreadable shape #1 — a FILE where the adapter directory should be (readdirSync → ENOTDIR).
    // Chosen over chmod as the primary fixture because it is deterministic on every platform and
    // does not silently stop being a fixture when the suite runs as root. It is also a real-world
    // shape: an archive that dropped a directory and left a file behind.
    rmSync(join(src, ".claude", "agents"), { recursive: true, force: true });
    writeFileSync(join(src, ".claude", "agents"), "not a directory\n");

    const r = runInstallFrom(src, target, home);
    // EXIT 3 = INCOMPLETE (27-21, WR-01). The pin moves WITH the contract: the machine-readable
    // signal must agree with the banner, so a fail-loud run no longer reports the success code.
    expect(r.status).toBe(3);
    expect(r.stdout).toContain("cannot read");
    expect(namesPath(r.stdout, join(src, ".claude", "agents")), r.stdout).toBe(true);
    expect(r.stdout).toContain("No adapter was installed");
    // RED DIRECTION: the run must NOT claim it finished, and must NOT have installed adapters.
    expect(r.stdout).not.toContain("== install complete");
    expect(r.stdout).toContain("install INCOMPLETE");
    expect(installedAdapters(target)).toEqual([]);
    // The skills are part of the same kit, and the kit is written whole or not at all (plan 33.1-31,
    // D-32): an unknown adapter set writes no skill either.
    expect(installedSkills(target)).toEqual([]);
  });

  it("source derivation: an unreadable-by-PERMISSIONS adapter directory is reported the same way", (ctx) => {
    // The second unreadable shape (EACCES). Skipped where the fixture cannot exist: Windows does
    // not honour POSIX mode bits, and root bypasses them — in either case a chmod 000 directory is
    // still readable and the case would assert nothing. Measured (W50-T196), and a real skip.
    if (MODE_000_SKIP !== null) ctx.skip(MODE_000_SKIP);

    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
    const agents = join(src, ".claude", "agents");
    chmodSync(agents, 0o000); // mode-census: access-denial
    try {
      const r = runInstallFrom(src, target, home);
      expect(r.status).toBe(3); // INCOMPLETE (27-21, WR-01)
      expect(r.stdout).toContain("cannot read");
      expect(r.stdout).toContain("No adapter was installed");
      expect(r.stdout).not.toContain("== install complete");
      expect(installedAdapters(target)).toEqual([]);
    } finally {
      chmodSync(agents, 0o755); // restore so afterEach can clean the fixture up (mode-census: restore)
    }
  });

  it("source derivation: an EMPTY source adapter directory is a DISTINCT condition from an unreadable one", () => {
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");

    rmSync(join(src, ".claude", "agents"), { recursive: true, force: true });
    mkdirSync(join(src, ".claude", "agents"), { recursive: true });

    const r = runInstallFrom(src, target, home);
    expect(r.status).toBe(3); // INCOMPLETE (27-21, WR-01)
    // The two failure states need different remedies, so they carry different wording. Both
    // substrings are asserted SEPARATELY: the empty message must appear and the unreadable
    // message must not, or the two conditions have been folded into one and the remedy is lost.
    expect(r.stdout).toContain("was read successfully but holds no adapter");
    expect(r.stdout).not.toContain("cannot read");
    expect(namesPath(r.stdout, join(src, ".claude", "agents")), r.stdout).toBe(true);
    expect(r.stdout).not.toContain("== install complete");
    expect(installedAdapters(target)).toEqual([]);
  });

  it("source derivation: a NESTED source adapter is refused by name, not silently skipped", () => {
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");

    // Claude Code discovers .claude/agents recursively, so this file WOULD be loaded by the
    // platform; the adapter directory is flat by contract, so the installer must say so out loud.
    mkdirSync(join(src, ".claude", "agents", "nested"), { recursive: true });
    writeFileSync(
      join(src, ".claude", "agents", "nested", "deep-adapter.md"),
      `> synthetic nested adapter\n${MAT_SLOT}\n`,
    );

    const r = runInstallFrom(src, target, home);
    // KIT-02 ADJACENCY: seventeen adapters installed and ONE nested source file refused is
    // INCOMPLETE, not complete — the two adjacent outcomes carry different banners AND different
    // exit codes (27-21, WR-01).
    expect(r.status).toBe(3);
    // Refused BY NAME, at its relative path.
    expect(r.stdout).toContain("nested/deep-adapter.md");
    expect(r.stdout).toContain("FLAT BY CONTRACT");
    expect(r.stdout).toContain("NOT installed");
    expect(r.stdout).not.toContain("== install complete");
    // The flat live adapters still install; only the nested plant is refused, and it never lands.
    expect(installedAdapters(target)).toEqual([...SYNTH_ADAPTERS].sort());
    expect(installedAdapters(target).length).toBe(LIVE_ADAPTER_COUNT);
    expect(existsSync(join(target, ".claude", "agents", "nested"))).toBe(false);

    // CONFORMANCE UNDER THE NESTED SHAPE: the authority SEES the nested file (it recurses, because
    // the platform does) while the installer's install set deliberately does not — so the two sets
    // differ by exactly the refused member, and nothing else. That difference is the contract, and
    // asserting it here is what stops a future "fix" from quietly installing nested adapters or
    // from teaching the authority to ignore them.
    const authority = listAgentAdapters(src);
    // (Plan 39-05, TIER-06) The live adapters plus the one nested plant; it was the literal 18.
    expect(authority.length).toBe(LIVE_ADAPTER_COUNT + 1);
    expect(authority.filter((m) => m.includes("/"))).toEqual(["nested/deep-adapter.md"]);
    expect(authority.filter((m) => !m.includes("/"))).toEqual(installedAdapters(target));
  });

  it("source derivation: a NESTED SYMLINKED source adapter is refused BY NAME, not silently skipped (WR-02)", () => {
    // Runs on every OS, as the top-level symlink case above (passed on windows-latest, windows-probe run 50919900829).
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");

    // The nested direction of WR-02: a symlinked FILE one level below `.claude/agents`, reached
    // through a symlinked DIRECTORY. The old walk tested `ent.isDirectory()` and `ent.isFile()`,
    // both false for a link, so BOTH levels were invisible — the plant could not even be reached,
    // let alone refused. The platform recurses into `.claude/agents`, so it would have loaded
    // this file; the installer must therefore say its name out loud rather than drop it.
    mkdirSync(join(src, "outside-nest"), { recursive: true });
    writeFileSync(join(src, "outside-nest", "real-deep.md"), `> synthetic deep adapter\n${MAT_SLOT}\n`);
    symlinkSync(join(src, "outside-nest"), join(src, ".claude", "agents", "linked-nest"));
    mkdirSync(join(src, ".claude", "agents", "nested"), { recursive: true });
    symlinkSync(
      join(src, ".claude", "agents", SYNTH_ADAPTERS[0]),
      join(src, ".claude", "agents", "nested", "linked-deep.md"),
    );

    const r = runInstallFrom(src, target, home);
    expect(r.status).toBe(3); // INCOMPLETE (27-21) — a refused member is not a complete run.
    // REFUSED BY NAME, at the relative path, for both the linked file and the file reached
    // through the linked directory. Matching the plain nested-refusal case's assertions exactly.
    expect(r.stdout).toContain("nested/linked-deep.md");
    expect(r.stdout).toContain("linked-nest/real-deep.md");
    expect(r.stdout).toContain("FLAT BY CONTRACT");
    expect(r.stdout).toContain("NOT installed");
    expect(r.stdout).not.toContain("== install complete");
    // The flat live adapters still install; neither plant lands in the target.
    expect(installedAdapters(target)).toEqual([...SYNTH_ADAPTERS].sort());
    expect(existsSync(join(target, ".claude", "agents", "nested"))).toBe(false);
    expect(existsSync(join(target, ".claude", "agents", "linked-nest"))).toBe(false);
  });

  it("source derivation: TWO paths to ONE directory produce TWO refusals, not one (CR-03, D-29)", () => {
    // Runs on every OS, as the symlink cases above (passed on windows-latest, windows-probe run 50919900829).
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");

    // ONE physical directory, reached two ways. The nested walk's cycle guard used to be a GLOBAL
    // realpath visited set, so whichever of these readdirSync returned second was silently dropped
    // — making the installer BLIND to a member the authority sees, the exact condition
    // kit-source.ts's header forbids ("a member it cannot see is a member it cannot refuse by
    // name"), and nondeterministic across filesystems because readdir order decided the victim.
    mkdirSync(join(src, ".claude", "agents", "real"), { recursive: true });
    writeFileSync(join(src, ".claude", "agents", "real", "x.md"), `> synthetic nested adapter\n${MAT_SLOT}\n`);
    symlinkSync(join(src, ".claude", "agents", "real"), join(src, ".claude", "agents", "alias"));

    const r = runInstallFrom(src, target, home);
    expect(r.status).toBe(3); // INCOMPLETE (27-21) — a refused member is not a complete run.
    // BOTH relative paths named. Asserted separately so dropping either one fails.
    expect(r.stdout).toContain("alias/x.md");
    expect(r.stdout).toContain("real/x.md");
    expect(r.stdout).toContain("FLAT BY CONTRACT");
    expect(r.stdout).toContain("NOT installed");
    expect(r.stdout).not.toContain("== install complete");

    // The authority sees both, and the installer's refusal set now covers both. The INSTALL set is
    // unchanged: the refusal is the contract, and NEITHER member may be installed.
    const authority = listAgentAdapters(src);
    expect(authority.filter((m) => m.includes("/"))).toEqual(["alias/x.md", "real/x.md"]);
    expect(installedAdapters(target)).toEqual([...SYNTH_ADAPTERS].sort());
    expect(installedAdapters(target).length).toBe(LIVE_ADAPTER_COUNT);
    expect(existsSync(join(target, ".claude", "agents", "real"))).toBe(false);
    expect(existsSync(join(target, ".claude", "agents", "alias"))).toBe(false);
  });

  // ── D-36 / WR-04: the cycle arm NAMES the path it declined to descend into ───────────────────
  //
  // D-29 gave this walk a correct cycle ANSWER and left it with no cycle VOICE: it stopped
  // descending and said nothing at all — no name, no count, no verification line, and the run went
  // on to whatever banner the other classes earned. Measured against the pre-fix committed .js over
  // exactly this fixture: srcNestedAdapterFiles returned `["real/x.md"]` and `real/loop` appeared
  // nowhere in the installer's output. That is the silent disappearance kit-source.ts's header
  // forbids twice in its own words, so the arm now records the declined path and the installer
  // names it through the SAME single `verify` channel every other refusal uses.
  //
  // SCOPED HONESTLY (and this scoping is part of what the case pins): both walk sites decline the
  // SAME set on a cycle, so this is NOT the installer being blind to a member the authority sees,
  // and install/uninstall stay symmetric because they share this one derivation. It is strictly
  // weaker than CR-03 and is closed as an honesty fix. Whether the platform LOADS the paths
  // reachable only through such a cycle is `UNKNOWN - verify`; nothing here rests on it.
  it("source derivation: a symlink CYCLE is reported BY NAME and blocks the completion banner (WR-04, D-36)", () => {
    // Runs on every OS, as the symlink cases above (passed on windows-latest, windows-probe run 50919900829).
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");

    // The WR-04 reproduction: a leaf adapter under `real/`, plus a link in that same directory
    // pointing at its own parent. Walking `real/loop` arrives back at `.claude/agents`, which is
    // already on this recursion path — a genuine cycle, not a mere alias.
    mkdirSync(join(src, ".claude", "agents", "real"), { recursive: true });
    writeFileSync(join(src, ".claude", "agents", "real", "x.md"), `> synthetic nested adapter\n${MAT_SLOT}\n`);
    symlinkSync("..", join(src, ".claude", "agents", "real", "loop"));

    const r = runInstallFrom(src, target, home);
    expect(r.status).toBe(3); // INCOMPLETE (27-21) — a declined subtree is not a complete run.
    // THE NAME. `real/loop` is the exact relative path the walk declined, and it must appear.
    expect(r.stdout).toContain("real/loop");
    expect(r.stdout).toContain("DECLINED TO DESCEND");
    expect(r.stdout).not.toContain("== install complete");
    // The leaf below the cycle's own directory is still seen and still refused by name — the cycle
    // arm stops the DESCENT, it does not narrow the rest of the walk.
    expect(r.stdout).toContain("real/x.md");
    // ALL OR NOTHING (red-team (c) of plan 33.1-31, D-32): a subtree the walk declined to descend
    // into leaves the kit source not fully examined, so the kit plan refuses the whole kit before the
    // first write. No flat adapter and no skill is installed; neither planted path lands.
    expect(installedAdapters(target)).toEqual([]);
    expect(installedSkills(target)).toEqual([]);
    expect(existsSync(join(target, ".claude", "agents", "real"))).toBe(false);

    // THE TWO SIDES NAME THE SAME PATH THROUGH THEIR OWN FLOORS — reported here, thrown there.
    // Member-set equality is unavailable once one side throws, so the equality asserted is "both
    // name the same relative path and NEITHER is silent". Recorded for the WR-03 equality case.
    const walk = srcNestedAdapterFiles(src);
    expect(walk.cycles).toEqual(["real/loop"]);
    expect(walk.files).toEqual(["real/x.md"]);
    expect(walk.overflow).toBeNull();
    let thrown = "";
    try {
      listAgentAdapters(src);
    } catch (e) {
      thrown = (e as Error).message;
    }
    expect(thrown).toContain("real/loop");
    expect(thrown).toMatch(/^kit-model: symlink cycle at real\/loop/);
  });

  // ── D-41 / CR-02: AN UNREADABLE NESTED DIRECTORY IS REFUSED BY NAME, NOT SILENTLY COMPLETED ───
  //
  // THE DEFECT WAS AN INVERSION, WHICH IS WHY THIS CASE CARRIES ITS CONTROL. srcNestedAdapterFiles
  // had two bare `catch { return; }` arms and a result type with three channels, so a directory it
  // could not read produced no member, no channel and no finding — and the installer went on to
  // claim a completion. Reproduced against the pre-fix committed .js over the fixture below:
  //
  //   [restricted] walk.files = []            installer status = 0   banner `== install complete ==`
  //               'nested' appears in the installer's whole output: false
  //   [readable]   walk.files = ["nested/hidden.md"]  status = 3      banner `== install INCOMPLETE`
  //
  // MAKING THE DIRECTORY LESS READABLE MADE THE INSTALLER MORE CONFIDENT. That is the fact this
  // case pins, and it is why asserting a non-zero exit over the restricted arm ALONE would not pin
  // it: exit 3 on one arm says nothing about the relationship between the arms. The control is not
  // decoration, it is half the assertion.
  it("source derivation: an UNREADABLE nested directory is named at exit 3 — the less-readable/more-confident inversion is dead (CR-02, D-41)", () => {
    const { src, nest } = makeUnreadableNestFixture();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");

    try {
      // ── ARM 1: RESTRICTED. Built, then PROBED — never asserted over a restriction that did not
      // take. The reason is printed on the skip so the case is never silently vacuous.
      const probe = restrictAndProbe(nest, 0o000);
      if (!probe.restricted) {
        // W50-T196 (Phase 50): only this arm is skipped, with its reason printed; the control arm below still runs.
        console.log(`W50-T196: ${probe.reason}`);
      } else {
        const walk = srcNestedAdapterFiles(src);
        // The channel exists and the walk WRITES to it. Asserted before the installer's output,
        // because a finding printed without a channel behind it would be a message, not a report.
        expect(walk.unreadable).toEqual([UNREADABLE_NEST_REL]);
        // ...and the member is still gone from `files`, which is exactly why the channel is needed:
        // the walk genuinely cannot see it, so the honest answer is "I could not look", not "none".
        expect(walk.files).toEqual([]);

        const r = runInstallFrom(src, target, home);
        expect(r.status).toBe(3); // INCOMPLETE — a directory never read is not a complete run.
        expect(r.stdout).toContain(`.claude/agents/${UNREADABLE_NEST_REL}`);
        expect(r.stdout).toContain("COULD NOT READ this directory");
        // THE REMEDY FOLLOWS FROM A READ FAILURE, and the message says out loud that this is not an
        // empty directory — conflating the two is the defect wearing a different spelling.
        expect(r.stdout).toContain("NOT the same fact as an empty directory");
        expect(r.stdout).toContain("Fix the permissions");
        expect(r.stdout).not.toContain("== install complete");
        // ALL OR NOTHING (red-team (c) of plan 33.1-31, D-32): a directory never read leaves the kit
        // source not fully examined, so the kit plan refuses the whole kit before the first write.
        expect(installedAdapters(target)).toEqual([]);
        expect(installedSkills(target)).toEqual([]);
      }

      // ── ARM 2: THE READABLE CONTROL, over the IDENTICAL tree. It also exits 3, but for the
      // pre-existing flat-by-contract reason and naming the MEMBER rather than the directory — so
      // the two arms are DISTINGUISHABLE rather than merely both non-zero, and the inversion is
      // what is pinned rather than a bare exit code.
      chmodSync(nest, 0o755); // mode-census: restore
      const walkOk = srcNestedAdapterFiles(src);
      expect(walkOk.unreadable).toEqual([]);
      expect(walkOk.files).toEqual([UNREADABLE_NEST_MEMBER]);

      const target2 = mkTmp();
      const home2 = mkTmp();
      writeFileSync(join(target2, "CLAUDE.md"), "# User Project\n");
      const r2 = runInstallFrom(src, target2, home2);
      expect(r2.status).toBe(3);
      expect(r2.stdout).toContain(UNREADABLE_NEST_MEMBER);
      expect(r2.stdout).toContain("FLAT BY CONTRACT");
      // The control must NOT report the read failure — it read the directory fine.
      expect(r2.stdout).not.toContain("COULD NOT READ this directory");
      expect(r2.stdout).not.toContain("== install complete");
    } finally {
      // ALWAYS restore, on every path including a failed assertion, so a red case cannot leave an
      // unremovable temporary tree behind for afterEach to trip over.
      chmodSync(nest, 0o755); // mode-census: restore
    }
  });

  it("source derivation: a readable but genuinely EMPTY nested directory produces NO unreadable finding (CR-02, D-41)", () => {
    // THE CHANNEL REPORTS A READ FAILURE AND NEVER AN ABSENCE. If "could not read" and "held
    // nothing" collapsed into one finding, the fix would have reinstated the fabricated completion
    // claim in a new spelling — a remedy pointing at permissions on a directory whose permissions
    // are fine. The two conditions have different remedies, so they must stay two conditions.
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
    mkdirSync(join(src, ".claude", "agents", "empty-nest"), { recursive: true });

    const walk = srcNestedAdapterFiles(src);
    expect(walk.unreadable).toEqual([]);
    expect(walk.files).toEqual([]);
    expect(walk.cycles).toEqual([]);

    const r = runInstallFrom(src, target, home);
    // A readable empty nested directory is a COMPLETE run: everything below it was examined and
    // there was nothing there. Exit 0 is the honest answer and the case pins it.
    expect(r.status).toBe(0);
    expect(r.stdout).not.toContain("COULD NOT READ this directory");
    expect(r.stdout).toContain("== install complete");
    expect(installedAdapters(target)).toEqual([...SYNTH_ADAPTERS].sort());
  });

  // ── WR-03: THE EQUALITY BOTH WALK HEADERS PROMISE, WRITTEN DOWN AS A CASE ─────────────────────
  //
  // install/kit-source.ts and scripts/kit-model.ts both concede ONE PREDICATE, TWO SITES, NO IMPORT
  // in the same words, and both discharge it the same way: "the equality is bought by CASES". Until
  // now the only case that existed compared the installer's INSTALL set (the flat top level) with
  // the authority's set. The NESTED walks — the two recursive implementations that have between
  // them produced every defect this phase has fixed — were compared by nothing. A promise in two
  // headers is not a forcing function; this is.
  //
  // It is in TWO PARTS because after D-36 the two sides answer a cycle DIFFERENTLY BY DESIGN, each
  // through its own documented floor: the installer REPORTS so it can finish its other classes, the
  // CI authority THROWS so a vacuous scan set cannot pass a guard. Member-set equality is therefore
  // structurally unavailable over a cycle, and asserting it anyway would only be satisfiable by
  // weakening one of the two floors — which is the opposite of what these cases are for. So the
  // honest formulation is: equal MEMBERS where the two agree, and the same PATH NAMED where they
  // deliberately differ.
  it("WR-03 part 1: over the two-path fixture the installer's NESTED walk equals the authority's nested subset, by member AND by count", () => {
    // Runs on every OS, as every symlink case here (passed on windows-latest, windows-probe run 50919900829).
    const src = makeSyntheticSrc();

    // The CR-03 shape: ONE physical directory holding a leaf, reached by TWO relative paths. No
    // cycle anywhere, so both sides are on their normal arm and full member equality is available.
    mkdirSync(join(src, ".claude", "agents", "real"), { recursive: true });
    writeFileSync(join(src, ".claude", "agents", "real", "x.md"), `> synthetic nested adapter\n${MAT_SLOT}\n`);
    symlinkSync(join(src, ".claude", "agents", "real"), join(src, ".claude", "agents", "alias"));

    // The authority answers "what is an adapter" for the WHOLE tree; the installer's nested walk
    // answers it for everything BELOW the top level. Narrow the authority's set at the CALL SITE
    // rather than re-deriving it — a second derivation of "nested" here would be a third
    // implementation of the predicate these cases exist to keep down to two.
    const authorityNested = listAgentAdapters(src).filter((m) => m.includes("/"));
    const walk = srcNestedAdapterFiles(src);

    expect(walk.files).toEqual(authorityNested);
    // Cardinality as a NUMBER, on both sides: two empty arrays are `toEqual`, so without this a
    // derivation that silently shrinks to nothing would pass the comparison above.
    expect(walk.files.length).toBe(2);
    expect(authorityNested.length).toBe(2);
    // ...and this is the non-cycle arm on both sides, which is why the equality above is available.
    expect(walk.cycles).toEqual([]);
    expect(walk.overflow).toBeNull();
  });

  it("WR-03 part 2: over the CYCLE fixture the two sides name the SAME declined path and neither is silent (D-36)", () => {
    const src = makeSyntheticSrc();

    // The WR-04 reproduction: a leaf under `real/`, plus a link in that directory pointing at its
    // own parent, so walking `real/loop` arrives back at a directory already on the recursion path.
    mkdirSync(join(src, ".claude", "agents", "real"), { recursive: true });
    writeFileSync(join(src, ".claude", "agents", "real", "x.md"), `> synthetic nested adapter\n${MAT_SLOT}\n`);
    symlinkSync("..", join(src, ".claude", "agents", "real", "loop"));

    const walk = srcNestedAdapterFiles(src);
    let thrown = "";
    try {
      listAgentAdapters(src);
    } catch (e) {
      thrown = (e as Error).message;
    }

    // NEITHER SIDE IS SILENT. Asserted before the equality, because two silences are trivially
    // "equal" and that is the exact failure both floors exist to prevent.
    expect(`installer named a cycle: ${walk.cycles.length > 0}`).toBe("installer named a cycle: true");
    expect(`authority threw: ${thrown !== ""}`).toBe("authority threw: true");

    // THE SAME PATH, EXTRACTED FROM EACH SIDE RATHER THAN RESTATED INTO BOTH. The authority's name
    // is pulled out of its message by capture, so if either side stops naming the path this fails —
    // which is the difference between asserting the naming and asserting a literal twice.
    const reported = walk.cycles[0];
    const m = /^kit-model: symlink cycle at (.+?) while walking /.exec(thrown);
    expect(`authority message names a path: ${m !== null}`).toBe("authority message names a path: true");
    const namedByAuthority = m![1];
    expect(`authority=${namedByAuthority} installer=${reported}`).toBe(`authority=${reported} installer=${reported}`);

    // Only NOW pin the observed literal, as a sanity check on the fixture rather than as the
    // equality itself. `real/loop` is the value measured against the committed .js in 27-31.
    expect(reported).toBe("real/loop");
    expect(walk.cycles.length).toBe(1);
    // The rest of the walk is unaffected on both sides: the cycle arm stops a DESCENT, it does not
    // narrow anything else, and the work bound did not fire.
    expect(walk.files).toEqual(["real/x.md"]);
    expect(walk.overflow).toBeNull();
  });

  // WHY THERE IS A PART 3, AND WHY ITS ABSENCE IS THE POINT (D-41, CR-02). Parts 1 and 2 cover the
  // TWO-PATH arm and the CYCLE arm. The twins diverged on the THIRD arm — the one where a directory
  // cannot be read — and a case whose entire purpose is asserting that the twins agree stayed green
  // through it, because the arm it diverged on was not one of the arms it looked at. The authority
  // threw and named the directory; the installer returned an empty set and named nothing. Two
  // implementations of one predicate, one of them silent, and the equality case that exists to catch
  // exactly that reported PASS.
  //
  // THE HONEST EQUALITY HERE IS "BOTH NAME THE SAME MEMBER AND NEITHER IS SILENT", NOT "BOTH RETURN
  // THE SAME VALUE" — the same formulation part 2 uses and for the same reason. The two sides have
  // deliberately DIFFERENT documented floors: the CI authority throws so a vacuous scan set cannot
  // pass a guard, the installer reports so it can finish its other classes. Member-set equality is
  // structurally unavailable once one side throws, and asserting it anyway would only be satisfiable
  // by weakening one of the two floors — the opposite of what these cases are for.
  it("WR-03 part 3: over the UNREADABLE fixture the two sides name the SAME directory and neither is silent (CR-02, D-41)", (ctx) => {
    const { src, nest } = makeUnreadableNestFixture();
    try {
      const probe = restrictAndProbe(nest, 0o000);
      if (!probe.restricted) ctx.skip(`W50-T196: ${probe.reason}`);

      const walk = srcNestedAdapterFiles(src);
      let thrown = "";
      let threw = false;
      try {
        listAgentAdapters(src);
      } catch (e) {
        threw = true;
        thrown = (e as Error).message;
      }

      // NEITHER SIDE IS SILENT — ASSERTED FIRST, in this order, because two silences are trivially
      // "equal" and that is precisely how this case's two existing parts stayed green while one
      // side said nothing. The equality below is worthless without these two lines above it.
      expect(`authority threw: ${threw}`).toBe("authority threw: true");
      expect(`installer named an unreadable directory: ${walk.unreadable.length > 0}`).toBe(
        "installer named an unreadable directory: true",
      );

      // THE SAME DIRECTORY, EXTRACTED FROM EACH SIDE RATHER THAN RESTATED INTO BOTH — the precedent
      // part 2 sets. The authority names an ABSOLUTE path and the installer a RELATIVE one, so the
      // substance asserted is that the authority's path ENDS at the member the installer recorded,
      // inside the same tree. A naked `includes(rel)` would pass on a temp path that happened to
      // contain the word; extraction plus a suffix cannot.
      const reported = walk.unreadable[0];
      const m = /^kit-model: cannot read kit directory (.+)$/.exec(thrown);
      expect(`authority message names a path: ${m !== null}`).toBe("authority message names a path: true");
      const namedByAuthority = m![1];
      const expectedSuffix = join(".claude", "agents", reported);
      expect(`authority path ends at the installer's member: ${pathText(namedByAuthority).endsWith(pathText(expectedSuffix))}`).toBe(
        "authority path ends at the installer's member: true",
      );
      expect(`authority path is inside the fixture: ${namedByAuthority.startsWith(src)}`).toBe(
        "authority path is inside the fixture: true",
      );

      // Only NOW pin the observed literals, as a sanity check on the FIXTURE rather than as the
      // equality itself. Both measured against the committed .js while writing this case.
      expect(reported).toBe(UNREADABLE_NEST_REL);
      expect(walk.unreadable.length).toBe(1);
      expect(thrown).toMatch(/^kit-model: cannot read kit directory /);
      // The rest of the walk is unaffected: the unreadable arm stops a DESCENT and narrows nothing
      // else, and neither of the other two failure channels fired.
      expect(walk.cycles).toEqual([]);
      expect(walk.overflow).toBeNull();
    } finally {
      chmodSync(nest, 0o755); // mode-census: restore
    }
  });

  // ── D-35 / WR-01: the WORK bound, pinned on BOTH sides of its threshold ──────────────────────
  //
  // The ancestor stack answers "is this a cycle on THIS path" and answers nothing about cost. A
  // symlink DAG has NO cycle and still yields exponentially many distinct relative paths. Measured
  // against the pre-fix committed .js over a 15-directory forward-linked DAG: 32,767 members in
  // 11.3 seconds, doubling per added directory, from a tree the cycle answer correctly calls
  // cycle-free at every step. The installer walks a USER-SUPPLIED source root, so that shape is
  // reachable from outside.
  //
  // Both fixtures are sized FROM the imported MAX_WALK_ENTRIES constant, never from a restated
  // number: a later change to the bound moves them with it rather than leaving them asserting
  // against a stale threshold.

  it(`source derivation: a walk examining EXACTLY MAX_WALK_ENTRIES (${MAX_WALK_ENTRIES}) entries succeeds — the bound does not narrow membership (D-35)`, () => {
    const src = mkTmp();
    const dir = join(src, ".claude", "agents", "nest");
    mkdirSync(dir, { recursive: true });
    // Top-level `.claude/agents` contributes ONE examined entry (`nest`), so the nested directory
    // holds one fewer than the bound and the walk examines exactly the bound's worth.
    for (let i = 0; i < MAX_WALK_ENTRIES - 1; i++) {
      writeFileSync(join(dir, `a${String(i).padStart(6, "0")}.md`), "x\n");
    }
    const walk = srcNestedAdapterFiles(src);
    expect(walk.overflow).toBeNull();
    expect(walk.cycles).toEqual([]);
    expect(walk.files.length).toBe(MAX_WALK_ENTRIES - 1);
    expect(walk.files).toEqual([...walk.files].sort());
  }, 60_000);

  it(`source derivation: a walk examining ONE entry beyond MAX_WALK_ENTRIES (${MAX_WALK_ENTRIES + 1}) refuses, naming the bound (D-35)`, () => {
    const src = mkTmp();
    const dir = join(src, ".claude", "agents", "nest");
    mkdirSync(dir, { recursive: true });
    for (let i = 0; i < MAX_WALK_ENTRIES; i++) {
      writeFileSync(join(dir, `a${String(i).padStart(6, "0")}.md`), "x\n");
    }
    const walk = srcNestedAdapterFiles(src);
    // REPORTED, never a silent truncation: the marker carries the bound and the directory reached.
    expect(walk.overflow).not.toBeNull();
    expect(walk.overflow!.limit).toBe(MAX_WALK_ENTRIES);
    expect(walk.overflow!.at).toBe("nest");
  }, 60_000);

  it("source derivation: a CYCLE-FREE cross-linked DAG is refused by the WORK bound, not by the cycle answer, and the installer says so (D-35, WR-01)", () => {
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");

    // Every link points FORWARD, so no directory ever repeats on a recursion path: the cycle answer
    // is correct and reports nothing, which is exactly why it cannot be what bounds this walk. The
    // refusal below must therefore come from the WORK bound and the cycle list must stay EMPTY —
    // that assertion is what keeps the two mechanisms from being collapsed back into one.
    makeSymlinkDag(join(src, ".claude", "agents"), 12);

    const walk = srcNestedAdapterFiles(src);
    expect(walk.cycles).toEqual([]);
    expect(walk.overflow).not.toBeNull();
    expect(walk.overflow!.limit).toBe(MAX_WALK_ENTRIES);

    const t0 = Date.now();
    const r = runInstallFrom(src, target, home);
    // Bounded: pre-fix this fixture grew by a factor of two per added directory. The wall-clock
    // assertion pins BOUNDEDNESS, not a performance number that would go flaky on a loaded runner.
    expect(Date.now() - t0).toBeLessThan(60_000);
    expect(r.status).toBe(3); // INCOMPLETE — a directory not fully examined is not a complete run.
    expect(r.stdout).toContain(`MAX_WALK_ENTRIES=${MAX_WALK_ENTRIES}`);
    expect(r.stdout).toContain("NOT fully examined");
    expect(r.stdout).not.toContain("== install complete");
    // ALL OR NOTHING (red-team (c) of plan 33.1-31, D-32): a walk stopped by the work bound leaves
    // the kit source not fully examined, so the kit plan refuses the whole kit before the first write.
    expect(installedAdapters(target)).toEqual([]);
    expect(installedSkills(target)).toEqual([]);
  }, 120_000);

  // ── THE REPORT ABOVE MUST SURVIVE THE EXIT THAT FOLLOWS IT (D-35, WR-01) ──────────────────────
  //
  // The case above asserts the installer SAYS `MAX_WALK_ENTRIES=…`. It said it, and then threw it
  // away. `process.exit()` discards anything still queued on an ASYNCHRONOUS stdout — which is what
  // stdout IS when it is a pipe — and this branch is reached only after the by-name refusals, which
  // on this fixture run to ~1 MB. Reproduced against the committed install.js: 8 runs, 2 truncated
  // at 223102 and 520729 bytes against a full 1065689, `status` 3 in all eight. The machine-readable
  // half survived; the human-readable half — the work-bound line, the INCOMPLETE banner, three whole
  // sections — vanished. Only on a pipe, so CI and `install.js | tee` were exposed and a TTY was not.
  //
  // WHY THIS ASSERTION IS STRUCTURAL AND NOT A REPEAT-RUN LOOP. The truncation is a RACE: the case
  // above passed 11 of 12 runs against the broken build, so a behavioural probe is a coin that lands
  // green most times and would have to be run dozens of times to be load-bearing — the definition of
  // a flaky gate, and the reason this defect survived a green suite in the first place. The exit
  // shape is not a race. `process.exit(3)` occurred EXACTLY ONCE in each file, so its absence is an
  // exact anchor rather than a heuristic, and the paired positive assertion stops the fix from being
  // "deleted" instead of "corrected". Both files are asserted because the committed .js is what runs
  // on a host and the freshness gate cannot tell a faithful build of a WRONG source from a right one.
  //
  // AND THAT LAST SENTENCE IS AN ARGUMENT FOR FOUR PATHS, NOT TWO (D-41, WR-01). The scan covered
  // install.ts and install.js while install/uninstall.ts kept the immediate-exit form for a whole
  // round — under a comment asserting the two signals could not diverge. "The committed .js is what
  // runs on a host" is exactly as true of the uninstaller as of the installer, so the loop now runs
  // over BOTH binaries in BOTH forms: source and committed artifact, installer and uninstaller. The
  // uninstaller's banner is the same banner, its pipe is the same pipe, and it was left out of the
  // scan for no reason anyone wrote down.
  it("every INCOMPLETE exit sets exitCode so an async stdout pipe FLUSHES — install AND uninstall, source AND committed (D-35, D-41, WR-01)", () => {
    for (const [label, path] of [
      ["install.ts", join(import.meta.dirname, "install.ts")],
      ["install.js", INSTALL_JS],
      ["uninstall.ts", join(import.meta.dirname, "uninstall.ts")],
      ["uninstall.js", UNINSTALL_JS],
    ] as const) {
      const src = readFileSync(path, "utf8");
      // The defect, by name: exit(3) is the INCOMPLETE branch's exit and nothing else's.
      expect(`${label}: ${src.includes("process.exit(3)")}`).toBe(`${label}: false`);
      // The fix, by name: the code is still SET, so a chained `install.js && next-step` still stops.
      // BOTH halves are kept for every path so the fix cannot be "deleted" instead of "corrected".
      expect(`${label}: ${src.includes("process.exitCode = 3")}`).toBe(`${label}: true`);
    }
  });

  // THE PRECHECK'S TAIL NEEDS ITS OWN ASSERTION, BECAUSE THE EXACT-SUBSTRING ANCHOR DOES NOT REACH
  // IT (D-41, WR-01). The loop above works because `process.exit(3)` is a LITERAL that occurred
  // exactly once per file, which makes its absence an exact anchor. The precheck's tail carried a
  // VARIABLE — the code is computed from the run's outcome — so there is no single literal to anchor
  // on and the same scan would say nothing about it. Asserted separately, in both its forms, for the
  // same reason the loop asserts both of the installer's: the committed .js is what runs on a host.
  it("the precheck's tail sets exitCode too — source AND committed (D-41, WR-01)", () => {
    for (const [label, path] of [
      ["coordinator-resolution-precheck.ts", join(REPO_ROOT, "scripts", "coordinator-resolution-precheck.ts")],
      ["coordinator-resolution-precheck.js", join(REPO_ROOT, "scripts", "coordinator-resolution-precheck.js")],
    ] as const) {
      const src = readFileSync(path, "utf8");
      expect(`${label}: ${src.includes("process.exit(code)")}`).toBe(`${label}: false`);
      expect(`${label}: ${src.includes("process.exitCode = code")}`).toBe(`${label}: true`);
    }
  });

  // THE SIX MID-SCRIPT SITES ARE PINNED AS A COUNT, BECAUSE THE RESIDUAL NOTE NO LONGER LISTS THEM
  // (D-41). install.ts's known-residual note used to name them by LINE NUMBER — "~111, 509, 528,
  // 544, 576, 1386" — and every one of the six had drifted by the time it was read: measured at 112,
  // 510, 529, 545, 572 and 1382, with 576 drifting in the OPPOSITE direction to the rest. A
  // hand-maintained list of line numbers inside a comment is a set literal that rots exactly like the
  // ones this milestone deletes, so the list is gone and the COUNT is pinned here instead. A silent
  // sweep of those six to `exitCode` — which would let the script run on past a refusal, a worse
  // defect than the one being fixed — now fails loudly rather than passing.
  //
  // THE COUNT IS TAKEN OVER COMMENT-FILTERED LINES, DELIBERATELY. A raw count returns SEVEN, because
  // the residual note's own prose must spell the call once to describe what it is describing. The
  // filtered count is the one that means "call sites", and it is the one asserted.
  it("the twelve MID-SCRIPT exit sites are NOT swept — the residual is a pinned count, not a rotted line list (D-41)", () => {
    const src = readFileSync(join(import.meta.dirname, "install.ts"), "utf8");
    const codeLines = src.split("\n").filter((l) => !/^\s*\/\//.test(l));
    const callSites = codeLines.filter((l) => l.includes("process.exit(")).length;
    // SIX, the MEASURED pre-task number, plus ONE added by the red-team fixes of plan 33.1-31: a
    // --migrate whose pre-check refuses must stop before the handoffs backup and the install run
    // (red-team B1). SEVEN, all mid-script and relying on stop-here semantics. EIGHT since the red-team
    // fixes of plan 33.1-33 (B2): an INSTALL_MODE other than copy or symlink is bad usage, refused with
    // exit 2 while the arguments are read, before anything is written. NINE since plan 33.1-37 (review
    // CR-01): a kit home that overlaps the target is refused with exit 1, after the self-checkout guard
    // and before anything reaches stdout or anything is written. TEN since plan 34.1-06 (D-03): refuseSelection, the one
    // exit for every agent-selection refusal, exits 1 before the run banner and before any write. ELEVEN since plan
    // 34.1-59 (2026-10-14, D-45, DI-25): install refuses before any write over a marker it cannot record into
    // (refuseOverMarker, exit 3 after its report, before the --migrate branch and the run banner). TWELVE since plan 36-12
    // (2026-10-21, D-05): a pre-v3 state layout is refused with exit 1 before any write (and an unreadable layout through
    // the same call site), after the kit-home overlap guard and before the --migrate branch and the agent list.
    // THIRTEEN since plan 46-02 (2026-11-28, D-14): install and --migrate refuse a target outside every git work tree
    // with exit 1, after the --check, --update and --prune-old-kit branches and before the self-checkout guard.
    // FOURTEEN since plan 46-02 (2026-11-28, D-15): every mode but --update refuses the home directory as its target
    // with exit 1, right after TARGET is resolved and before the --check marker read.
    // FIFTEEN since plan 46-05 (2026-11-29, D-09): a GRUGOPS_NPX_VERSION that does not equal the running package's
    // version is refused with exit 2 right after INSTALL_MODE is read, before the target is resolved and before any write.
    // SIXTEEN since plan 46-05 (2026-11-29, D-11): symlink mode under npx is refused with exit 2 right after that, before
    // the target is resolved and before any write.
    // SEVENTEEN since plan 46-11 (2026-11-29, review WR-01): install and --migrate refuse a target that is not an existing
    // folder with exit 1, immediately before the D-14 not-a-repository refusal.
    // EIGHTEEN since plan 47-11 (2026-12-03, D-25): a run that names Pi when the pi-subagents package is not declared
    // is refused with exit 1 (refusePiWithoutPackage), right after the pre-write marker refusal and before any write.
    expect(`mid-script exit sites: ${callSites}`).toBe("mid-script exit sites: 18");
    // ...and the raw count is one more, which is the fact that makes the filter necessary rather than
    // cosmetic. Pinned so a future author who deletes the filter sees why it was there.
    const raw = src.split("\n").filter((l) => l.includes("process.exit(")).length;
    // Re-pinned 2026-10-14 by plan 34.1-59 (D-45, DI-25): 11 -> 12, refuseOverMarker's exit (the prose line is unchanged).
    // Re-pinned 2026-10-21 by plan 36-12 (D-05): 12 -> 13, the pre-v3 state-layout refusal's exit (the prose line is unchanged).
    // Re-pinned 2026-11-28 by plan 46-02 (D-14): 13 -> 14, the not-a-repository refusal's exit (the prose line is unchanged).
    // Re-pinned 2026-11-28 by plan 46-02 (D-15): 14 -> 15, the home-directory refusal's exit (the prose line is unchanged).
    // Re-pinned 2026-11-29 by plan 46-05 (D-09): 15 -> 16, the npx-marker refusal's exit (the prose line is unchanged).
    // Re-pinned 2026-11-29 by plan 46-05 (D-11): 16 -> 17, the npx symlink refusal's exit (the prose line is unchanged).
    // Re-pinned 2026-11-29 by plan 46-11 (review WR-01): 17 -> 18, the existing-folder refusal's exit (the prose line is unchanged).
    // Re-pinned 2026-12-03 by plan 47-11 (D-25): 18 -> 19, the Pi pi-subagents refusal's exit (the prose line is unchanged).
    expect(`raw occurrences including prose: ${raw}`).toBe("raw occurrences including prose: 19");
    // THE ROTTED LIST IS GONE, NOT SOFTENED — and not quoted back as evidence either. A note that
    // reprints the stale numbers to explain why it deleted them still puts numbers in front of a
    // reader who may trust them. The measurement lives in 27-35-SUMMARY.md; this asserts that no
    // run of three or more line-number-shaped integers survives anywhere in install.ts.
    const numberList = /\b\d{2,4}, ~?\d{2,4}, ~?\d{2,4}/.test(src);
    expect(`install.ts still carries a line-number list: ${numberList}`).toBe(
      "install.ts still carries a line-number list: false",
    );
  });

  // THE BEHAVIOURAL PIN FOR THE UNINSTALLER: THE BANNER SURVIVES A PIPE (D-41, WR-01). The scan
  // above asserts the SHAPE; this asserts the OUTCOME the shape exists for. spawnSync gives the
  // child a PIPE for stdout — which is the exact condition under which the discarded-output failure
  // occurs and a terminal does not — so this case runs the committed uninstaller over a throwaway
  // target that produces a verification finding and asserts BOTH signals arrive: the status AND the
  // banner. The banner is the half the immediate-exit form was measured to drop.
  it("the committed uninstaller through a PIPE delivers BOTH signals: exit 3 AND the INCOMPLETE banner (D-41, WR-01)", () => {
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
    // Install first, so there is something to reverse and the run is a realistic one.
    expect(runInstallFrom(src, target, home).status).toBe(0);

    // Now make the install ledger malformed, which the uninstaller must report as a verify and act on
    // nothing — the documented way this binary reaches its INCOMPLETE branch. (An unreadable kit SOURCE
    // used to be the way; since plan 33.1-38 removal is decided by the ledger, and an unreadable source
    // only skips the report of unrecorded paths, with a `note`.)
    const markerPath = join(target, ".grugops", "install.json");
    const marker = JSON.parse(readFileSync(markerPath, "utf8")) as Record<string, unknown>;
    writeFileSync(markerPath, JSON.stringify({ ...marker, ledger: "not a list" }, null, 2) + "\n");

    const r = runUninstallFrom(src, target, home);
    // BOTH HALVES, ASSERTED SEPARATELY. The status alone always survived — that is precisely why
    // the defect was invisible — so asserting it without the banner would restate the bug's own
    // best-case reading.
    expect(r.status).toBe(3);
    expect(r.stdout).toContain("== uninstall INCOMPLETE");
    expect(r.stdout).toContain("item(s) need verification");
    expect(r.stdout).not.toContain("== uninstall complete");
  });

  // ── WR-04 (Plan 27-13) — `runnable removal`: every installed file has a removal counterpart ───
  //
  // install.ts's materializeRunnable() writes tools/grugops/*.js into the user's repository.
  // uninstall.ts never mentioned tools/ at all, so those files were installed and never removed —
  // a reversibility gap against the CLAUDE.md installer constraint. These cases pin the three
  // states of the guarded removal pass that closes it.

  // DERIVE THE SET, ASSERT THE COUNT. RUNNABLES (install.ts) and RUNNABLES_MIRROR (uninstall.ts) are
  // a hand-maintained PAIR — dispositioned as a source→dest mapping rather than a discovery set in
  // the check-foundation-guards.ts inventory, entry 15 — and a hand-maintained pair is exactly the
  // thing that rots while the suite stays green. So this test does NOT keep a third hand-copy of the
  // list: it reads both literals out of the two sources, asserts they AGREE, and drives every case
  // below off the result. An entry added to one file and not the other fails here, and an entry
  // added to both is automatically covered by the round-trip case.
  //
  // WR-04 (plan 27-22) — AND THEN THE DERIVE-THE-SET IDIOM WAS CAUGHT WITH ITS OWN DERIVATION
  // BLIND. Refusing the third hand-copy was right. But the list is recovered by a REGEX OVER
  // TYPESCRIPT SOURCE, and a regex over source is a PARSER — one that can silently under-match.
  // The old pair matcher read DOUBLE-QUOTED pairs only, and the count beside it was a hardcoded
  // literal. So a third runnable added TO BOTH FILES in any other shape left both derived sets at
  // the same two members, `toBe(2)` still passed, and the new runnable was covered by NONE of the
  // five cases below that are driven off RUNNABLE_RELS. Reproduced exactly that way before this
  // change, whole suite green; transcript in 27-22-SUMMARY.md.
  //
  // THE REMEDY IS TO DERIVE THE CARDINALITY, NOT TO ADD A SECOND MATCHER. Widening the matcher
  // alone just moves the blind spot to the next shape nobody thought of. Counting the entries the
  // AUTHOR wrote and comparing that against the entries the matcher RECOVERED turns every future
  // unreadable shape from a silent coverage loss into a loud parse failure naming the file, the
  // constant, both counts and the cause. The matcher IS also widened to single quotes and
  // backticks — but as a convenience, not as the guarantee.
  //
  // BOTH THE DERIVED CARDINALITY AND THE LITERAL INTEGER ARE WANTED; neither replaces the other.
  // The derived cardinality closes the blind spot (the matcher missed an entry that IS there); the
  // `toBe(2)` in the case below is the somebody-added-one forcing function (an entry was
  // legitimately added and the humans reading this test must be told). The literals are therefore
  // left exactly as written.

  // parseMappingBody — the ONE place a `[source, dest]` mapping literal is recovered from source
  // text, and the one place the declared-versus-parsed refusal lives. Takes the block body rather
  // than a file so the refusal itself is testable against a synthetic string.
  //
  // "Declared" is the count of `[` openings inside the block. That is the shape-INDEPENDENT count
  // of entries the author wrote: every entry is a tuple literal, so every entry opens exactly one
  // bracket, whatever quoting or spelling it uses. Counting brackets rather than commas or lines is
  // what makes this a floor the matcher cannot slip under. It errs toward failing: a stray `[`
  // inside a comment in the block would also trip it, which is the safe direction for a coverage
  // claim.
  function parseMappingBody(file: string, constName: string, body: string): Array<[string, string]> {
    const pairs = [...body.matchAll(/\[\s*["'`]([^"'`]+)["'`]\s*,\s*["'`]([^"'`]+)["'`]\s*\]/g)].map(
      (m) => [m[1], m[2]] as [string, string],
    );
    const declared = (body.match(/\[/g) ?? []).length;
    if (pairs.length !== declared) {
      throw new Error(
        `${file}: ${constName} declares ${declared} entr(ies) but only ${pairs.length} were parsed — ` +
          "an entry is in a shape this test cannot read, so the set derived here would cover less " +
          "than the source does while every count beside it still passed",
      );
    }
    return pairs;
  }
  function parseMapping(file: string, constName: string): Array<[string, string]> {
    const src = readFileSync(join(import.meta.dirname, file), "utf8");
    const block = new RegExp(`const ${constName}: Array<\\[string, string\\]> = \\[([\\s\\S]*?)\\n\\];`).exec(src);
    if (!block) throw new Error(`${file}: could not find the ${constName} mapping literal`);
    return parseMappingBody(file, constName, block[1]);
  }
  function mappingDests(file: string, constName: string): string[] {
    return parseMapping(file, constName).map(([, dest]) => dest).sort();
  }
  // The source half of the same mapping. ROUTED THROUGH THE SAME HELPER rather than given a
  // parallel declared-versus-parsed check of its own: the source side had the identical blind spot
  // in a second place (its own hand-written regex plus its own hardcoded `2`), and a second
  // implementation of one predicate is the failure class this phase exists to delete. One parser,
  // one refusal, two projections.
  function mappingSources(file: string, constName: string): string[] {
    return parseMapping(file, constName).map(([source]) => source).sort();
  }
  const RUNNABLE_RELS = mappingDests("install.ts", "RUNNABLES");
  // PROGRAM_RELS: the rows that are grugops programs (a `.js` destination). Since quick task 261018-hs8
  // (Task 4, 2026-10-18) one row of the mapping is not a program: `tools/grugops/LICENSE`, the MIT license
  // text for the programs copied there. The cases below that inspect a destination AS A PROGRAM (its
  // "grugops runnable" removal label, a planted `.js` body) take their row from PROGRAM_RELS, so the
  // license row neither stands in for a program nor drops out of the whole-mapping cases.
  const PROGRAM_RELS = RUNNABLE_RELS.filter((rel) => rel.endsWith(".js"));
  const LICENSE_REL = "tools/grugops/LICENSE";
  // The package file that makes Node load the programs above as ES modules whatever the host's own package.json
  // says (plan 37-40, D-21, G-37-2); the second non-program row.
  const PACKAGE_REL = "tools/grugops/package.json";

  it("runnable removal: the installer's RUNNABLES and the uninstaller's RUNNABLES_MIRROR are the same mapping", () => {
    const mirror = mappingDests("uninstall.ts", "RUNNABLES_MIRROR");
    expect(mirror).toEqual(RUNNABLE_RELS);
    // The integer, so a pair that shrinks together still fails. Four kit-shipped runnables:
    // reference-check, skip-integrity (installed under its source name until plan 43.1-02, D66),
    // uat-spec-integrity (Phase 31, D-13) and host-protection, the read-only git-host check (Phase 33.1, D-19), plus, since quick task
    // 261018-hs8 (Task 4, 2026-10-18), the MIT license for them: 4 -> 5. 5 -> 8 on 2026-10-22 (plan 37-13,
    // SPLIT-05): the three state runnables state-check, trace-render and state-roll, so seven programs.
    // 8 -> 9 on 2026-10-27, plan 37-40 (D-21, G-37-2): tools/grugops/package.json, the `{"type":"module"}`
    // file that lets Node load the programs on a commonjs host. Still seven programs; two non-program rows.
    // 9 -> 10 on 2026-11-04, plan 41-03 (RUN-05): tools/grugops/claim.js, the host queue tool, so eight programs.
    // 10 -> 11 on 2026-11-05, plan 41-09 (RUN-05, D-35): tools/grugops/note.js, the host note writer, so nine programs.
    // 11 -> 12 on 2026-11-25, plan 44-03 (UP-02, D-08): tools/grugops/upstream.js, the host upstream reader, so ten programs.
    // 12 -> 14 on 2026-12-17, plan 49-07 (BOUND-01, RECOV-02, RECOV-03): tools/grugops/run-bounded.js, the bounded runner, and
    // tools/grugops/recover.js, the recovery tool, so twelve programs. Measured by this test's failing run (expected 14).
    expect(RUNNABLE_RELS.length).toBe(14);
    expect(mirror.length).toBe(14);
    expect(PROGRAM_RELS.length).toBe(12);
    // Sources too — a mirrored dest removed on the strength of the WRONG source's bytes would be a
    // byte-identity check that proves nothing. Through the same declared-versus-parsed helper, so
    // this half can no longer come back short while its own integer still passes.
    const srcSideInstall = mappingSources("install.ts", "RUNNABLES");
    const srcSideUninstall = mappingSources("uninstall.ts", "RUNNABLES_MIRROR");
    expect(srcSideUninstall).toEqual(srcSideInstall);
    // 8 -> 9 on 2026-10-27, plan 37-40 (D-21, G-37-2): the package file's kit source install/runnable-package.json.
    // 9 -> 10 on 2026-11-04, plan 41-03 (RUN-05): the host queue tool's kit source scripts/runnable-ref/claim.js.
    // 10 -> 11 on 2026-11-05, plan 41-09 (RUN-05, D-35): the host note writer's kit source scripts/runnable-ref/note.js.
    // 11 -> 12 on 2026-11-25, plan 44-03 (UP-02, D-08): the host upstream reader's kit source scripts/runnable-ref/upstream.js.
    // 12 -> 14 on 2026-12-17, plan 49-07 (BOUND-01, RECOV-02, RECOV-03): the kit sources scripts/runnable-ref/run-bounded.js
    // and scripts/runnable-ref/recover.js.
    expect(srcSideInstall.length).toBe(14);
    // The path SHAPES the old hand-written source-side regex used to encode inline. Kept as
    // explicit assertions so routing both halves through one parser lost none of what it checked:
    // every program source lives under the runnable reference directory and every dest under the one
    // directory grugops owns inside the user's repo. The two non-program rows are pinned exactly: the
    // root LICENSE, copied to tools/grugops/LICENSE (quick task 261018-hs8, Task 4), and, since plan 37-40
    // (2026-10-27, D-21), install/runnable-package.json, copied to tools/grugops/package.json.
    const rows = parseMapping("install.ts", "RUNNABLES");
    const programRows = rows.filter(([, d]) => d.endsWith(".js"));
    // 7 -> 8 on 2026-11-04, plan 41-03 (RUN-05): tools/grugops/claim.js.
    // 8 -> 9 on 2026-11-05, plan 41-09 (RUN-05, D-35): tools/grugops/note.js.
    // 9 -> 10 on 2026-11-25, plan 44-03 (UP-02, D-08): tools/grugops/upstream.js, the host upstream reader.
    // 10 -> 12 on 2026-12-17, plan 49-07 (BOUND-01, RECOV-02, RECOV-03): tools/grugops/run-bounded.js and tools/grugops/recover.js.
    expect(programRows.length).toBe(12);
    for (const [s] of programRows) expect(s.startsWith("scripts/runnable-ref/")).toBe(true);
    expect(rows.filter(([, d]) => !d.endsWith(".js")).sort()).toEqual([
      ["LICENSE", LICENSE_REL],
      ["install/runnable-package.json", PACKAGE_REL],
    ]);
    for (const d of RUNNABLE_RELS) expect(d.startsWith("tools/grugops/")).toBe(true);
  });

  it("runnable removal: an entry in a shape the mapping parser cannot read FAILS LOUDLY, it does not shrink the set (WR-04)", () => {
    // THE REFUSAL IS PROVEN HERE, IN THE SUITE — not by a one-off manual edit to the real sources.
    // The check runs against in-memory block bodies, so neither install.ts nor uninstall.ts is
    // touched by this case.

    // Control: the shapes the matcher CAN read parse cleanly, including the widened ones. If this
    // arm ever went red the refusal below would be vacuous.
    const readable =
      '  ["a/one.js", "b/one.js"],\n' +
      "  ['a/two.js', 'b/two.js'],\n" +
      "  [`a/three.js`, `b/three.js`],\n";
    expect(parseMappingBody("synthetic.ts", "RUNNABLES", readable).map(([, d]) => d)).toEqual([
      "b/one.js",
      "b/two.js",
      "b/three.js",
    ]);

    // The refusal: a third entry whose first element is an EXPRESSION rather than a literal — a
    // shape no amount of quote-widening reaches, which is the whole point of counting declared
    // entries instead of trusting the matcher.
    const unreadable = readable + '  [REF_DIR + "four.js", "b/four.js"],\n';
    expect(() => parseMappingBody("synthetic.ts", "RUNNABLES", unreadable)).toThrow(
      /synthetic\.ts: RUNNABLES declares 4 entr\(ies\) but only 3 were parsed/,
    );
    // The message must NAME things, or a future reader gets a count with no way to act on it.
    let msg = "";
    try {
      parseMappingBody("synthetic.ts", "RUNNABLES", unreadable);
    } catch (e) {
      msg = (e as Error).message;
    }
    expect(msg).toContain("synthetic.ts"); // the file
    expect(msg).toContain("RUNNABLES"); // the constant
    expect(msg).toContain("4"); // declared
    expect(msg).toContain("3"); // parsed
    expect(msg).toContain("a shape this test cannot read"); // the cause

    // And the second half of the finding: a trailing comment inside the brackets, the other shape
    // the review named, is refused rather than silently dropped.
    expect(() =>
      parseMappingBody("synthetic.ts", "RUNNABLES", '  ["a/one.js" /* why */, "b/one.js"],\n'),
    ).toThrow(/declares 1 entr\(ies\) but only 0 were parsed/);
  });

  it("runnable removal: a scratch install followed by a scratch uninstall leaves no runnable behind", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    // Precondition: the install really did materialize them (else the uninstall proves nothing).
    for (const rel of RUNNABLE_RELS) expect(existsSync(join(target, rel))).toBe(true);

    const r = runUninstall(target, home);
    expect(r.status).toBe(0);
    for (const rel of RUNNABLE_RELS) expect(existsSync(join(target, rel))).toBe(false);
    // The removal label names a program as a "grugops runnable" (uninstall.ts keys it on the `.js`
    // destination); the license row is removed on the same record with the plain label.
    for (const rel of PROGRAM_RELS) expect(r.stdout).toContain(`${rel} (grugops runnable, recorded in the install ledger)`);
    expect(r.stdout).toContain(`${LICENSE_REL} (recorded in the install ledger)`);
    // Asserted by LISTING the destination directory, not only by per-file existence: the directory
    // is gone because it is empty, and tools/ itself (the user's directory) is left alone.
    expect(existsSync(join(target, "tools", "grugops"))).toBe(false);
    // tools/ itself survives — grugops owns tools/grugops/, not the generic tools/ directory — and
    // the run SAYS SO rather than leaving the one un-reversed artifact to be discovered later.
    expect(readdirSync(join(target, "tools"))).toEqual([]);
    expect(r.stdout).toContain("tools/ (grugops owns tools/grugops/ only");
  });

  it("runnable removal: a user-modified runnable is PRESERVED and the skip is reported with its reason", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);

    // Edit one helper after install; leave the other untouched as the in-case control.
    // A program row (PROGRAM_RELS): the case is about a user-edited helper program.
    const edited = join(target, PROGRAM_RELS[0]);
    const editedBody = "// USER-EDITED RUNNABLE — an uninstall must never destroy this.\n";
    writeFileSync(edited, editedBody);

    const r = runUninstall(target, home);
    expect(r.status).toBe(0);
    // Preserved with UNCHANGED bytes, and the skip names the file and says why.
    expect(existsSync(edited)).toBe(true);
    expect(readFileSync(edited, "utf8")).toBe(editedBody);
    // Red-team L3 of plan 33.1-34: the line says what the record shows (install recorded other bytes
    // there), not "user-modified", which nothing proved.
    expect(r.stdout).toContain(`${PROGRAM_RELS[0]} (it does not hold what the install ledger records install wrote there`);
    // The untouched one is still removed, so the guard is per-file and not a blanket bail-out.
    expect(existsSync(join(target, PROGRAM_RELS[1]))).toBe(false);
    // The directory survives because it still holds the user's file (rmdirIfEmpty never forces).
    expect(existsSync(join(target, "tools", "grugops"))).toBe(true);
  });

  it("runnable removal: no protected path is reachable — identical copies under every denylisted dir survive", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);

    // Byte-identical decoys of the real runnable planted in every isProtected() directory. If the
    // pass ever discovered its work by scanning the target instead of mirroring the installer's
    // fixed mapping, or if the denylist stopped gating it, these are what would be destroyed.
    const sourceBytes = readFileSync(join(REPO_ROOT, "scripts", "runnable-ref", "reference-check.js"));
    const decoys = STATE_ROOTS.map((d) => {
      const p = join(target, d, "reference-check.js");
      mkdirSync(join(target, d), { recursive: true });
      writeFileSync(p, sourceBytes);
      return p;
    });

    const r = runUninstall(target, home);
    expect(r.status).toBe(0);

    // Every decoy survives BYTE-IDENTICAL; only the mapped destination is removed.
    for (const p of decoys) {
      expect(existsSync(p)).toBe(true);
      expect(readFileSync(p)).toEqual(sourceBytes);
    }
    for (const rel of RUNNABLE_RELS) expect(existsSync(join(target, rel))).toBe(false);
    // The pre-existing frozen-core and user-data guarantees still hold alongside the new pass.
    expect(readFileSync(join(target, "agent-factory", "roles", "orchestrator.md"), "utf8")).toContain("FROZEN CORE");
    expect(readFileSync(join(target, BOARD_REL), "utf8")).toBe("user board\n");
  });

  it("runnable removal: a recorded runnable whose SOURCE this kit no longer ships is removed by its record (plan 33.1-36)", () => {
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");
    expect(runInstallFrom(src, target, home).status).toBe(0);

    // The synthetic source ships no runnables, so materializeRunnable() skipped them on install.
    // Plant one at the destination anyway — the shape of a repo installed from a complete kit and
    // then uninstalled against an incomplete one. It used to be left with a verify (byte identity with
    // the source could not be established); since plan 33.1-36 the install ledger's file entry decides.
    mkdirSync(join(target, "tools", "grugops"), { recursive: true });
    // A program row (PROGRAM_RELS): the planted body is a `.js` program.
    const planted = join(target, PROGRAM_RELS[0]);
    writeFileSync(planted, "// installed earlier from a complete kit\n");
    // Red-team B2 of plan 33.1-34: a runnable with no install record is left without a verify, so the
    // earlier complete-kit install is represented by its record for the planted file.
    const plantedMarkerPath = join(target, ".grugops", "install.json");
    const plantedMarker = JSON.parse(readFileSync(plantedMarkerPath, "utf8"));
    const plantedRecord = `sha256:${createHash("sha256").update(readFileSync(planted)).digest("hex")};mode=${(statSync(planted).mode & 0o7777).toString(8).padStart(4, "0")}`;
    const rebound = withLedger(plantedMarker, (l) => {
      l.push({ path: PROGRAM_RELS[0], kind: "file", content: plantedRecord, kit: false });
    });
    writeFileSync(plantedMarkerPath, JSON.stringify(rebound, null, 2) + "\n");

    // Plan 33.1-36 (D-33 (b), review WR-01): the record is the authority. A runnable whose file entry
    // still holds is removed even though this kit source does not ship it; the source is not asked.
    const r = runUninstallFrom(src, target, home);
    expect(existsSync(planted), r.stdout).toBe(false);
    expect(r.stdout).not.toContain("cannot read the source it was installed from");
    expect(r.stdout.split("\n").some((l) => /^ {2}removed\s/.test(l) && l.includes(PROGRAM_RELS[0])), r.stdout).toBe(true);
  });

  it("runnable removal: DRY_RUN narrates the removal and deletes nothing", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const before = snapshot(target);

    const r = spawnSync("node", [UNINSTALL_JS], {
      encoding: "utf8",
      env: { ...process.env, INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target, DRY_RUN: "1" },
    });
    expect(r.status).toBe(0);
    expect(r.stdout ?? "").toContain("would-remove");
    // A program row: its dry-run line carries the "grugops runnable" label (PROGRAM_RELS).
    expect(r.stdout ?? "").toContain(`${PROGRAM_RELS[0]} (grugops runnable, recorded in the install ledger)`);
    expect(snapshot(target)).toBe(before);
  });

  // ── the state runnables (phase 37, plan 37-13, 2026-10-22, D-01, D-08, SPLIT-05) ──────────────────────────
  // state-check, trace-render and state-roll reach a host repository through the same RUNNABLES rows as the
  // other programs. Named here, not derived, so a row dropped from both mappings together still fails: these
  // cases are what the host's own `node tools/grugops/<name>.js` relies on (state-check names
  // `node tools/grugops/trace-render.js <root>` as the remedy for a stale trace).
  // 2026-11-04, plan 41-03 (RUN-05): claim.js joined the list; Workflow 17 runs each queue step through its path.
  // 2026-11-05, plan 41-09 (RUN-05, D-35): note.js joined the list; Workflow 16 writes each note through its path.
  const STATE_RUNNABLES = ["state-check.js", "trace-render.js", "state-roll.js", "claim.js", "note.js"] as const;
  const stateRunnableRel = (name: string): string => `tools/grugops/${name}`;

  it("state runnables: a fresh install materializes state-check, trace-render, state-roll, claim and note byte-identical to scripts/runnable-ref/ (SPLIT-05, RUN-05)", () => {
    const target = mkTmp();
    const home = mkTmp();
    const r = runInstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const name of STATE_RUNNABLES) {
      const rel = stateRunnableRel(name);
      expect(RUNNABLE_RELS, rel).toContain(rel);
      expect(lstatSync(join(target, ...rel.split("/"))).isFile(), rel).toBe(true);
      expect(readFileSync(join(target, ...rel.split("/"))), rel).toEqual(
        readFileSync(join(REPO_ROOT, "scripts", "runnable-ref", name)),
      );
      expect(r.stdout, rel).toContain(rel);
    }
  });

  it("state runnables: the installed state-check runs with Node alone on the freshly installed target and exits 0 (SPLIT-05)", () => {
    const target = mkTmp();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const check = spawnSync("node", [join(target, "tools", "grugops", "state-check.js"), target], {
      encoding: "utf8",
      cwd: target,
      env: { PATH: process.env.PATH ?? "" },
    });
    expect(check.error).toBeUndefined();
    expect(check.status, check.stdout + check.stderr).toBe(0);
  });

  it("claim.js: a fresh install lays down the queue tool, and `claim` runs on the host and renders the row (plan 41-03, RUN-05, D-02)", () => {
    const target = mkTmp();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const rel = stateRunnableRel("claim.js");
    expect(existsSync(join(target, ...rel.split("/"))), `${rel} was not installed`).toBe(true);
    expect(readFileSync(join(target, ...rel.split("/")))).toEqual(readFileSync(join(REPO_ROOT, "scripts", "runnable-ref", "claim.js")));
    mkdirSync(join(target, ".grugops", "queue", "pending"), { recursive: true });
    writeFileSync(join(target, ".grugops", "queue", "pending", "t1.md"), "# subtask t1\nref: .grugops/context/t1/\n");
    const claim = spawnSync("node", [join("tools", "grugops", "claim.js"), "claim", "t1", "--by", "grugops-qe-e2e"], {
      encoding: "utf8",
      cwd: target,
      env: { PATH: process.env.PATH ?? "" },
    });
    expect(claim.error).toBeUndefined();
    expect(claim.status, claim.stdout + claim.stderr).toBe(0);
    expect(claim.stdout).toBe("claimed t1 by grugops-qe-e2e\n");
    expect(readFileSync(join(target, ".grugops", "queue", "now-running.md"), "utf8")).toContain("| t1 | grugops-qe-e2e |");
  });

  it("claim.js: uninstall keeps and reports a user-edited copy (plan 41-03, T-41-10)", () => {
    const target = mkTmp();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const rel = stateRunnableRel("claim.js");
    const body = "// USER-EDITED claim — an uninstall must never destroy this.\n";
    writeFileSync(join(target, ...rel.split("/")), body);
    const u = runUninstall(target, home);
    expect(u.status, u.stdout).toBe(0);
    expect(readFileSync(join(target, ...rel.split("/")), "utf8")).toBe(body);
    expect(u.stdout).toContain(`${rel} (it does not hold what the install ledger records install wrote there`);
  });

  // CR-01 (41-VERIFICATION.md): `done` passes only on a sealed note, and a spawned role has no other route to the
  // writer on a host with no MCP tool. So the whole path runs here, on the installed programs, with `PATH` alone.
  it("note.js: a fresh install lays down the note writer, and Node alone takes a claimed task from not-done to done (plan 41-09, RUN-02, RUN-05, D-35)", () => {
    const target = mkTmp();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const rel = stateRunnableRel("note.js");
    expect(existsSync(join(target, ...rel.split("/"))), `${rel} was not installed`).toBe(true);
    expect(readFileSync(join(target, ...rel.split("/")))).toEqual(readFileSync(join(REPO_ROOT, "scripts", "runnable-ref", "note.js")));
    mkdirSync(join(target, ".grugops", "queue", "pending"), { recursive: true });
    writeFileSync(join(target, ".grugops", "queue", "pending", "t1.md"), "# subtask t1\nref: .grugops/context/t1/\n");
    const host = (program: string, ...args: string[]) =>
      spawnSync("node", [join("tools", "grugops", program), ...args], {
        encoding: "utf8",
        cwd: target,
        env: { PATH: process.env.PATH ?? "" },
      });

    const claim = host("claim.js", "claim", "t1", "--by", "grugops-qe-e2e");
    expect(claim.status, claim.stdout + claim.stderr).toBe(0);

    // Before the note: the outcome line, exit 1, and the claim stays where it was.
    const early = host("claim.js", "done", "t1");
    expect(early.status, early.stdout + early.stderr).toBe(1);
    expect(early.stdout).toContain("not-done t1:");
    expect(existsSync(join(target, ".grugops", "queue", "done", "t1.md"))).toBe(false);

    const note = host("note.js", "add", "t1", "--kind", "observation", "--by", "qe-e2e", "--confidence", "high", "--ref", "ABC-1", "--body", "x");
    expect(note.status, note.stdout + note.stderr).toBe(0);
    expect(note.stdout).toMatch(/^noted t1 \S+\n$/);

    const done = host("claim.js", "done", "t1");
    expect(done.status, done.stdout + done.stderr).toBe(0);
    expect(existsSync(join(target, ".grugops", "queue", "done", "t1.md"))).toBe(true);
  });

  it("note.js: uninstall keeps and reports a user-edited copy, and removes an untouched one (plan 41-09, T-41-42)", () => {
    const target = mkTmp();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const rel = stateRunnableRel("note.js");
    const body = "// USER-EDITED note — an uninstall must never destroy this.\n";
    writeFileSync(join(target, ...rel.split("/")), body);
    const u = runUninstall(target, home);
    expect(u.status, u.stdout).toBe(0);
    expect(readFileSync(join(target, ...rel.split("/")), "utf8")).toBe(body);
    expect(u.stdout).toContain(`${rel} (it does not hold what the install ledger records install wrote there`);

    const untouched = mkTmp();
    const home2 = mkTmp();
    expect(runInstall(untouched, home2).status).toBe(0);
    expect(existsSync(join(untouched, ...rel.split("/"))), `${rel} was not installed`).toBe(true);
    const v = runUninstall(untouched, home2);
    expect(v.status, v.stdout).toBe(0);
    expect(existsSync(join(untouched, ...rel.split("/"))), `${rel} survived an untouched uninstall`).toBe(false);
    expect(v.stdout).toContain(`${rel} (grugops runnable, recorded in the install ledger)`);
  });

  it("state runnables: uninstall removes untouched copies of all five, and keeps and reports a user-edited one (SPLIT-05, RUN-05)", () => {
    const untouched = mkTmp();
    const home = mkTmp();
    expect(runInstall(untouched, home).status).toBe(0);
    const u = runUninstall(untouched, home);
    expect(u.status, u.stdout).toBe(0);
    for (const name of STATE_RUNNABLES) {
      const rel = stateRunnableRel(name);
      expect(existsSync(join(untouched, ...rel.split("/"))), `${rel} survived an untouched uninstall`).toBe(false);
      expect(u.stdout).toContain(`${rel} (grugops runnable, recorded in the install ledger)`);
    }

    const edited = mkTmp();
    const home2 = mkTmp();
    expect(runInstall(edited, home2).status).toBe(0);
    const editedRel = stateRunnableRel("state-roll.js");
    const editedBody = "// USER-EDITED state-roll — an uninstall must never destroy this.\n";
    writeFileSync(join(edited, ...editedRel.split("/")), editedBody);
    const v = runUninstall(edited, home2);
    expect(v.status, v.stdout).toBe(0);
    expect(readFileSync(join(edited, ...editedRel.split("/")), "utf8")).toBe(editedBody);
    expect(v.stdout).toContain(`${editedRel} (it does not hold what the install ledger records install wrote there`);
    for (const name of ["state-check.js", "trace-render.js", "claim.js", "note.js"]) {
      expect(existsSync(join(edited, "tools", "grugops", name)), name).toBe(false);
    }
  });

  // ── tools/grugops/LICENSE (quick task 261018-hs8, Task 4, LICENSE-SHIP-01) ──────────────────────────
  // Install copies grugops program files into the user's repository (the runnables above), and MIT asks
  // that its notice go with every copy. So the RUNNABLES mapping carries one more row, the root LICENSE
  // to tools/grugops/LICENSE, under the same rule: written only where nothing is, recorded, removed only
  // while it holds what install wrote, never written over a user's file. NOTICE is not copied into the
  // repository, and no other license file is. These runs set HOME as well as GRUGOPS_HOME to scratch
  // directories.
  // `dryRun` (plan 37-40, the package-file DRY_RUN case) sets DRY_RUN=1; every other caller leaves it off.
  const licenseInstall = (target: string, home: string, scratchHome: string, dryRun = false) =>
    spawnSync("node", [INSTALL_JS, "--yes", ...withAgentFlags([])], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, HOME: scratchHome, USERPROFILE: scratchHome, TARGET: target, DRY_RUN: dryRun ? "1" : "" },
    });
  const licenseUninstall = (target: string, home: string, scratchHome: string) =>
    spawnSync("node", [UNINSTALL_JS], {
      encoding: "utf8",
      env: { ...process.env, INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, HOME: scratchHome, USERPROFILE: scratchHome, TARGET: target, DRY_RUN: "" },
    });
  /** Every path under `dir` whose name is a license or notice file, repo-relative, sorted. */
  function licenseLikeFiles(dir: string): string[] {
    const out: string[] = [];
    const walk = (d: string): void => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name);
        if (e.isDirectory()) walk(p);
        else if (/^(licen[cs]e|notice|copying)(\.[^/]*)?$/i.test(e.name)) out.push(pathText(relative(dir, p)));
      }
    };
    walk(dir);
    return out.sort();
  }

  it("tools/grugops/LICENSE: install writes the root LICENSE there byte for byte, records it kit-false, and a flag-less uninstall removes it", () => {
    const target = makeFixture();
    const home = mkTmp();
    const scratchHome = mkTmp();
    const r = licenseInstall(target, home, scratchHome);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    const at = join(target, LICENSE_REL);
    expect(existsSync(at), r.stdout).toBe(true);
    expect(readFileSync(at).equals(readFileSync(join(REPO_ROOT, "LICENSE")))).toBe(true);
    const entries = markerLedger(target).filter((e) => e.path === LICENSE_REL);
    expect(entries.length, JSON.stringify(entries)).toBe(1);
    expect(entries[0]).toMatchObject({ kind: "file", kit: false });
    expect(String(entries[0].content)).toMatch(/^sha256:[0-9a-f]{64};mode=/);
    const u = licenseUninstall(target, home, scratchHome);
    expect(u.status, `${u.stdout}\n${u.stderr}`).toBe(0);
    expect(existsSync(at)).toBe(false);
    expect(u.stdout).toContain(`${LICENSE_REL} (recorded in the install ledger)`);
  });

  it("tools/grugops/LICENSE: a user's own file at that path is left byte for byte, gets no ledger entry, and survives uninstall", () => {
    const target = makeFixture();
    const home = mkTmp();
    const scratchHome = mkTmp();
    mkdirSync(join(target, "tools", "grugops"), { recursive: true });
    const mine = "The user's own license text for their own tools.\n";
    writeFileSync(join(target, LICENSE_REL), mine);
    const r = licenseInstall(target, home, scratchHome);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    expect(readFileSync(join(target, LICENSE_REL), "utf8")).toBe(mine);
    // Re-pinned 2026-10-19 by quick task 261019-mq1 (261018-hs8 review IN-06): the report states only what the run saw
    // (the bytes differ), never that a different copy of grugops's file is there.
    expect(r.stdout).toContain(`${LICENSE_REL} (a file that differs from this kit version's is already there — left untouched, never-overwrite)`);
    expect(r.stdout).not.toContain("copy (");
    expect(markerLedger(target).filter((e) => e.path === LICENSE_REL)).toEqual([]);
    const u = licenseUninstall(target, home, scratchHome);
    expect(u.status, `${u.stdout}\n${u.stderr}`).toBe(0);
    expect(readFileSync(join(target, LICENSE_REL), "utf8")).toBe(mine);
  });

  it("tools/grugops/LICENSE: after an install the target holds no NOTICE, no root LICENSE and no other license file it did not hold before", () => {
    const target = makeFixture();
    const home = mkTmp();
    const scratchHome = mkTmp();
    const before = licenseLikeFiles(target);
    expect(before, "premise: the fixture holds no license file").toEqual([]);
    const r = licenseInstall(target, home, scratchHome);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    expect(licenseLikeFiles(target)).toEqual([LICENSE_REL]);
    expect(existsSync(join(target, "NOTICE"))).toBe(false);
    expect(existsSync(join(target, "LICENSE"))).toBe(false);
  });

  // ── tools/grugops/package.json (phase 37, plan 37-40, 2026-10-27, D-21, G-37-2) ─────────────────────
  // The programs install copies into tools/grugops/ are ES modules with a bare `.js` name. Node takes a bare
  // `.js` file's module type from the nearest package.json, so a host whose own package.json says
  // `"type": "commonjs"` (what `npm init -y` writes on npm 11) makes Node parse each program as CommonJS. The
  // program then throws at its first import, before any of its own code runs, and Node exits 1: the finding
  // code, so WF05 and WF09 read a program that never ran as a finding or a refusal (37-UAT.md G-37-2). The
  // fix is one more RUNNABLES row: install/runnable-package.json, `{"type":"module"}` and one LF, copied to
  // tools/grugops/package.json beside the programs, under the same rule as the license (written only where
  // nothing is, recorded, removed by record, never written over a user's file).
  //
  // THE TABLE IS MEASURED, NOT GUESSED. Each row is the program's own-body outcome on a freshly installed,
  // otherwise empty target (Node 26.11.1, measured at planning and again on 2026-10-27): the four checkers
  // that need an input reach their own usage or could-not-run line (exit 2), and the three state programs
  // run to their success line (exit 0). The keys are checked two-sided against PROGRAM_RELS, so a new program
  // without a row is red, and so is a stale row. claim.js joined on 2026-11-04 (plan 41-03): it takes no
  // positional root, so its row passes `--root`. note.js joined on 2026-11-05 (plan 41-09, D-35): `add` with no
  // folder reaches its own usage line, exit 2, before it reads anything. upstream.js joined on 2026-11-25 (plan 44-03,
  // UP-02): `check --root` on a target whose seeded config declares no source prints its none-declared line, exit 0
  // (measured on Node 26.12.1; with the package file removed it throws at its first import, exit 1, like the rest).
  // run-bounded.js and recover.js joined on 2026-12-17 (plan 49-07, BOUND-01, RECOV-02, RECOV-03): with no argument each
  // reaches its own refusal, run-bounded with its could-not-run exit 125 and recover with its usage line, exit 2 (measured
  // on an installed target). Neither starts a command, runs git or changes a file.
  const PACKAGE_KIT_REL = "install/runnable-package.json";
  const COMMONJS_HOST = '{"name":"host","version":"1.0.0","type":"commonjs"}\n';
  const TYPELESS_HOST = '{"name":"host","version":"1.0.0"}\n';
  const LOAD_FAILURES = ["SyntaxError", "Cannot use import statement outside a module", "MODULE_TYPELESS_PACKAGE_JSON", "ERR_REQUIRE_ESM"] as const;
  const OWN_BODY: Record<string, { args: (target: string) => string[]; status: number; text: string }> = {
    "reference-check.js": { args: () => [], status: 2, text: "no input file path was provided" },
    "skip-integrity.js": { args: () => [], status: 2, text: "no registry file path was provided" },
    "uat-spec-integrity.js": { args: (t) => [t], status: 2, text: "ZERO uat specs were visited" },
    // Refused before any gh call: an unknown argument is bad usage.
    "host-protection.js": { args: () => ["--brnach", "x"], status: 2, text: "unknown argument: --brnach" },
    "state-check.js": { args: (t) => [t], status: 0, text: "No findings." },
    "trace-render.js": { args: (t) => [t], status: 0, text: "Rendered the trace" },
    "state-roll.js": { args: (t) => [t, "--dry-run"], status: 0, text: "Nothing to roll" },
    "claim.js": { args: (t) => ["now-running", "--root", t], status: 0, text: "rendered" },
    "note.js": { args: () => ["add"], status: 2, text: "Usage: node note.js add" },
    "upstream.js": { args: (t) => ["check", "--root", t], status: 0, text: "no upstream sources declared" },
    "run-bounded.js": { args: () => [], status: 125, text: "run-bounded: refused: the command must follow" },
    "recover.js": { args: () => [], status: 2, text: "Usage: node recover.js salvage" },
  };
  /** Each program of PROGRAM_RELS run with Node alone (cwd the target, PATH only), in the table's order. */
  function runPrograms(target: string): Array<{ rel: string; name: string; status: number | null; out: string }> {
    return PROGRAM_RELS.map((rel) => {
      const name = basename(rel);
      const row = OWN_BODY[name];
      if (row === undefined) throw new Error(`${rel}: no row in OWN_BODY, so this program's own-body outcome is not asserted`);
      const r = runNode([join(target, ...rel.split("/")), ...row.args(target)], target);
      expect(r.error, rel).toBeUndefined();
      return { rel, name, status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
    });
  }
  /** An empty target (mkTmp, not makeFixture: its planted `user board` is not a v3 board) holding `hostJson` as its own package.json, installed. */
  function installedHost(hostJson: string): { target: string; home: string; scratchHome: string; install: { status: number | null; stdout: string } } {
    const target = mkTmp();
    const home = mkTmp();
    const scratchHome = mkTmp();
    writeFileSync(join(target, "package.json"), hostJson);
    const r = licenseInstall(target, home, scratchHome);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    return { target, home, scratchHome, install: { status: r.status, stdout: r.stdout ?? "" } };
  }

  it("tools/grugops/package.json: the invocation table has one row per program of RUNNABLES, two-sided", () => {
    expect(Object.keys(OWN_BODY).sort()).toEqual(PROGRAM_RELS.map((rel) => basename(rel)).sort());
    // 7 -> 8 on 2026-11-04, plan 41-03 (RUN-05): tools/grugops/claim.js.
    // 8 -> 9 on 2026-11-05, plan 41-09 (RUN-05, D-35): tools/grugops/note.js.
    // 9 -> 10 on 2026-11-25, plan 44-03 (UP-02, D-08): tools/grugops/upstream.js.
    // 10 -> 12 on 2026-12-17, plan 49-07 (BOUND-01, RECOV-02, RECOV-03): tools/grugops/run-bounded.js and tools/grugops/recover.js.
    expect(PROGRAM_RELS.length).toBe(12);
  });

  it("tools/grugops/package.json: an install into a commonjs host writes the kit file there, leaves the host's package.json byte for byte, and every program runs its own body (D-21, G-37-2)", () => {
    const { target } = installedHost(COMMONJS_HOST);
    expect(readFileSync(join(target, PACKAGE_REL)).equals(readFileSync(join(REPO_ROOT, PACKAGE_KIT_REL))), "tools/grugops/package.json is not the kit file").toBe(true);
    for (const run of runPrograms(target)) {
      const row = OWN_BODY[run.name];
      expect(run.status, `${run.rel}\n${run.out}`).toBe(row.status);
      expect(run.out, run.rel).toContain(row.text);
      for (const failure of LOAD_FAILURES) expect(run.out, `${run.rel} printed ${failure}`).not.toContain(failure);
    }
    expect(readFileSync(join(target, "package.json"), "utf8")).toBe(COMMONJS_HOST);
  });

  it("tools/grugops/package.json: premise: the same commonjs host with the package file removed reproduces the crash, exit 1, for every program", () => {
    const { target } = installedHost(COMMONJS_HOST);
    rmSync(join(target, PACKAGE_REL));
    for (const run of runPrograms(target)) {
      expect(run.status, `${run.rel}\n${run.out}`).toBe(1);
      expect(run.out, run.rel).toContain("Cannot use import statement outside a module");
    }
  });

  it("tools/grugops/package.json: on a host whose package.json has no type field, no program prints MODULE_TYPELESS_PACKAGE_JSON while the file is there, and the measured premise programs do without it", () => {
    const { target } = installedHost(TYPELESS_HOST);
    for (const run of runPrograms(target)) {
      expect(run.status, `${run.rel}\n${run.out}`).toBe(OWN_BODY[run.name].status);
      expect(run.out, run.rel).not.toContain("MODULE_TYPELESS_PACKAGE_JSON");
    }
    // The premise: Node does warn on this host when the package file is not there. It is asserted only for the two
    // programs that end by setting `process.exitCode`, state-check.js and claim.js, measured to print the warning on
    // Node v22.23.5 and v26.12.1 (plan 43.1-02, 2026-11-19). The cause: Node 22 queues this warning and loses it when a
    // program calls `process.exit()` during module evaluation, which the other seven programs do (trace-render.js and
    // state-roll.js included, though they exit 0); Node 26 prints it first. An every-program premise therefore held on
    // a local Node 26 and failed on CI's Node 22 (the 20th CI red, RESEARCH Item 3). The shipped programs do not change.
    const PREMISE_PROGRAMS = ["state-check.js", "claim.js"];
    expect(PREMISE_PROGRAMS.length, "premise set").toBeGreaterThan(0);
    for (const name of PREMISE_PROGRAMS) expect(Object.keys(OWN_BODY), `${name} is not a row of OWN_BODY`).toContain(name);
    rmSync(join(target, PACKAGE_REL));
    const premiseRuns = runPrograms(target).filter((run) => PREMISE_PROGRAMS.includes(run.name));
    expect(premiseRuns.map((run) => run.name).sort()).toEqual([...PREMISE_PROGRAMS].sort());
    for (const run of premiseRuns) expect(run.out, run.rel).toContain("MODULE_TYPELESS_PACKAGE_JSON");
    expect(readFileSync(join(target, "package.json"), "utf8")).toBe(TYPELESS_HOST);
  });

  // D66 (plan 43.1-02): until this plan the skip-integrity checker was installed as tools/grugops/test-skip-integrity.js,
  // which Node's default `node --test` glob `**/test-*.js` matches, so a host's own plain `node --test` ran it and
  // failed. This case runs the real default globs of the Node that runs the suite (22 in CI) instead of a copied
  // pattern list, so a later destination that any default glob matches is red here.
  it("runnable names: a host's plain `node --test` after a fresh install finds no grugops file (D66)", () => {
    const { target } = installedHost(COMMONJS_HOST);
    expect(existsSync(join(target, "tools", "grugops", "skip-integrity.js")), "the checker was not installed at its new name").toBe(true);
    const r = spawnSync(process.execPath, ["--test"], { cwd: target, encoding: "utf8", env: { PATH: process.env.PATH ?? "" } });
    expect(r.error).toBeUndefined();
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(0);
    expect(r.stdout, r.stderr).toMatch(/tests 0/);
    expect(r.stdout).not.toContain("tools/grugops/");
  });

  // ── D66: the old runnable name on a target an earlier kit installed (plan 43.1-02, D-02) ───────────────────────
  // A target installed before plan 43.1-02 holds the checker at tools/grugops/test-skip-integrity.js, recorded in its
  // install ledger. writeMarker carries a held kit-false record forward, so a destination-only rename would leave that
  // file installed and the host's `node --test` still red (RESEARCH Pitfall 3). By D-02 (the human, 2026-11-19) install
  // and --migrate remove it while the ledger holds it and the path still holds that record, through the one ownership
  // answer (install-marker.ts owns, the rule uninstall's reverseFile applies). An edited copy, a file with no record, a
  // record whose way passes through a link, and a target with no ledger are each left and named. Each world is what an
  // earlier install left: a fresh install whose checker file and ledger record are renamed to the old name.
  describe("D66 — the old runnable name (plan 43.1-02, D-02)", () => {
    const NEW_REL = "tools/grugops/skip-integrity.js";
    const OLD_REL = "tools/grugops/test-skip-integrity.js";
    type World = { target: string; home: string; scratchHome: string };
    const at = (w: World, rel: string): string => join(w.target, ...rel.split("/"));
    /** One install run over `w` with `args`, DRY_RUN when `dryRun` (the licenseInstall environment, plus arguments). */
    const d66Install = (w: World, args: string[] = [], dryRun = false) => {
      const r = spawnSync("node", [INSTALL_JS, "--yes", ...withAgentFlags(args)], {
        encoding: "utf8",
        timeout: 180_000,
        env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: w.home, HOME: w.scratchHome, USERPROFILE: w.scratchHome, TARGET: w.target, DRY_RUN: dryRun ? "1" : "" },
      });
      expect(r.error).toBeUndefined();
      return { status: r.status, stdout: r.stdout ?? "", out: `${r.stdout ?? ""}\n${r.stderr ?? ""}` };
    };
    /** Move the ledger's kit-false file entry at `from` to `to`, written back as install writes the marker. */
    function moveRecord(w: World, from: string, to: string): void {
      const marker = readMarkerObject(w.target);
      expect(fileRecords(marker, false)[from], `PREMISE: the ledger has no kit-false record at ${from}`).toBeDefined();
      const next = withLedger(marker, (l) => l.map((e) => (e.kind === "file" && e.path === from ? { ...e, path: to } : e)));
      writeFileSync(join(w.target, ".grugops", "install.json"), JSON.stringify(next, null, 2) + "\n");
    }
    /** What an install before plan 43.1-02 left: the checker at the old name, and the ledger's record of it there. */
    function heldOldName(): World {
      const w = installedHost(COMMONJS_HOST);
      renameSync(at(w, NEW_REL), at(w, OLD_REL));
      moveRecord(w, NEW_REL, OLD_REL);
      return w;
    }
    const linesNaming = (out: string, label: string, rel: string): string[] => labelledLines(out, label).filter((l) => l.includes(rel));
    const recordAt = (w: World, rel: string): string | undefined => fileRecords(readMarkerObject(w.target))[rel];

    it("held: a re-install removes the old-name runnable it recorded, reports it removed, drops its record, and the host's node --test then runs nothing", () => {
      const w = heldOldName();
      const r = d66Install(w);
      expect(r.status, r.out).toBe(0);
      expect(existsSync(at(w, OLD_REL)), r.out).toBe(false);
      const removed = linesNaming(r.stdout, "removed", OLD_REL);
      expect(removed, r.out).toHaveLength(1);
      expect(removed[0]).toContain("node --test");
      expect(existsSync(at(w, NEW_REL))).toBe(true);
      expect(recordAt(w, OLD_REL), "the next ledger still records the removed file").toBeUndefined();
      expect(recordAt(w, NEW_REL)).toBeDefined();
      const t = spawnSync(process.execPath, ["--test"], { cwd: w.target, encoding: "utf8", env: { PATH: process.env.PATH ?? "" } });
      expect(t.status, `${t.stdout}${t.stderr}`).toBe(0);
      expect(t.stdout).toMatch(/tests 0/);
    });

    it("DRY_RUN: the same target prints would-remove naming the old path, and no byte of the target changes", () => {
      const w = heldOldName();
      const before = snapshot(w.target);
      const r = d66Install(w, [], true);
      expect(r.status, r.out).toBe(0);
      expect(linesNaming(r.stdout, "would-remove", OLD_REL), r.out).toHaveLength(1);
      expect(linesNaming(r.stdout, "removed", OLD_REL)).toEqual([]);
      expect(existsSync(at(w, OLD_REL))).toBe(true);
      expect(snapshot(w.target)).toBe(before);
    });

    it("edited: an old-name runnable the user changed is left byte for byte, named in a counted verify that names node --test (exit 3), and its record is dropped", () => {
      const w = heldOldName();
      writeFileSync(at(w, OLD_REL), `${readFileSync(at(w, OLD_REL), "utf8")}// a line the user added\n`);
      const edited = readFileSync(at(w, OLD_REL));
      const r = d66Install(w);
      expect(r.status, r.out).toBe(3);
      expect(readFileSync(at(w, OLD_REL)).equals(edited), "the user's edited file changed").toBe(true);
      const v = linesNaming(r.stdout, "verify", OLD_REL);
      expect(v, r.out).toHaveLength(1);
      expect(v[0]).toContain("node --test");
      expect(v[0]).toContain("left in place");
      expect(linesNaming(r.stdout, "removed", OLD_REL)).toEqual([]);
      expect(recordAt(w, OLD_REL)).toBeUndefined();
    });

    it("unrecorded: a .js file directly under tools/grugops/ that this kit does not ship and the ledger does not record is left, with one note and no exit change", () => {
      const w = installedHost(COMMONJS_HOST);
      const own = "// a user's own program\n";
      writeFileSync(at(w, OLD_REL), own);
      const r = d66Install(w);
      expect(r.status, r.out).toBe(0);
      expect(readFileSync(at(w, OLD_REL), "utf8")).toBe(own);
      const notes = linesNaming(r.stdout, "note", OLD_REL);
      expect(notes, r.out).toHaveLength(1);
      expect(notes[0]).toContain("has no record of it");
      expect(r.stdout.split("\n").filter((l) => l.includes(OLD_REL))).toEqual(notes);
    });

    it("--migrate: on a pre-v3 layout the held old-name runnable is removed and the next ledger drops its record", { timeout: 300_000 }, () => {
      const w = heldOldName();
      for (const rel of [STATE_ROOT_REL, PROGRESS_REL, CONTEXT_REL]) rmSync(join(w.target, ...rel.split("/")), { recursive: true, force: true });
      makePreV3ChessFixture(w.target);
      expect(existsSync(join(w.target, ...LEGACY_STATE_ROOT_REL.split("/"))), "PREMISE: the target is on the pre-v3 layout").toBe(true);
      const r = d66Install(w, ["--migrate"]);
      expect(r.status, r.out).toBe(0);
      expect(existsSync(join(w.target, ...LEGACY_STATE_ROOT_REL.split("/"))), "the state migrate did not run").toBe(false);
      expect(existsSync(at(w, OLD_REL)), r.out).toBe(false);
      expect(linesNaming(r.stdout, "removed", OLD_REL), r.out).toHaveLength(1);
      expect(recordAt(w, OLD_REL)).toBeUndefined();
      expect(existsSync(at(w, NEW_REL))).toBe(true);
    });

    it("uninstall: a target still holding the old-name runnable under its record has it removed through the ledger walk", () => {
      const w = heldOldName();
      const u = licenseUninstall(w.target, w.home, w.scratchHome);
      expect(u.status, `${u.stdout}\n${u.stderr}`).toBe(0);
      expect(existsSync(at(w, OLD_REL))).toBe(false);
      expect(u.stdout).toContain(`${OLD_REL} (grugops runnable, recorded in the install ledger`);
    });

    it("[LAYOUT-03] link on the way: a record whose path passes through a link into memory-bank/ is not install's; nothing under the state root is removed or changed", (ctx) => {
      const POSITION = "install/install.test.ts: D66 link on the way";
      const PINNED_BY = "the held, edited and unrecorded D66 cases beside this one (the link half is unmeasured on this host)";
      const w = installedHost(COMMONJS_HOST);
      const parked = `${MEMORY_BANK_REL}/parked-tools`;
      renameSync(join(w.target, "tools", "grugops"), at(w, parked));
      renameSync(at(w, `${parked}/skip-integrity.js`), at(w, `${parked}/test-skip-integrity.js`));
      moveRecord(w, NEW_REL, OLD_REL);
      const skipped = stageSymlinkOrSkip(join("..", MEMORY_BANK_REL, "parked-tools"), join(w.target, "tools", "grugops"), "symlink tools/grugops into a state root (D66)", POSITION);
      if (skipped !== null) {
        ctx.skip(`W50-T193: ${skipLine(skipped, PINNED_BY)}`);
      }
      expect(lstatSync(join(w.target, "tools", "grugops")).isSymbolicLink(), "PREMISE: the link was not staged").toBe(true);
      const before = snapshot(at(w, MEMORY_BANK_REL));
      const bytes = readFileSync(at(w, `${parked}/test-skip-integrity.js`));
      const r = d66Install(w);
      expect(snapshot(at(w, MEMORY_BANK_REL)), r.out).toBe(before);
      expect(readFileSync(at(w, `${parked}/test-skip-integrity.js`)).equals(bytes)).toBe(true);
      expect(linesNaming(r.stdout, "removed", OLD_REL), r.out).toEqual([]);
      const v = linesNaming(r.stdout, "verify", OLD_REL);
      expect(v, r.out).toHaveLength(1);
      expect(v[0]).toContain("so it is yours and was left in place");
    });

    it("[LAYOUT-03] no previous ledger: an old-name file in a target with no install marker is never removed; only the presence note names it", () => {
      const w: World = { target: mkTmp(), home: mkTmp(), scratchHome: mkTmp() };
      writeFileSync(join(w.target, "package.json"), COMMONJS_HOST);
      mkdirSync(join(w.target, "tools", "grugops"), { recursive: true });
      const planted = "// planted before any install\n";
      writeFileSync(at(w, OLD_REL), planted);
      const r = d66Install(w);
      expect(r.status, r.out).toBe(0);
      expect(readFileSync(at(w, OLD_REL), "utf8")).toBe(planted);
      expect(linesNaming(r.stdout, "removed", OLD_REL)).toEqual([]);
      expect(linesNaming(r.stdout, "verify", OLD_REL)).toEqual([]);
      const notes = linesNaming(r.stdout, "note", OLD_REL);
      expect(notes, r.out).toHaveLength(1);
      expect(notes[0]).toContain("is absent");
    });

    it("[LAYOUT-03] ordering: stale-runnable lines are printed in byte order of their paths, the same in a preview and a run", () => {
      const w = installedHost(COMMONJS_HOST);
      const moves: Array<[string, string]> = [
        ["tools/grugops/note.js", "tools/grugops/zz-note.js"],
        ["tools/grugops/claim.js", "tools/grugops/aa-claim.js"],
      ];
      for (const [from, to] of moves) {
        renameSync(at(w, from), at(w, to));
        moveRecord(w, from, to);
      }
      const named = (out: string, label: string): string[] =>
        labelledLines(out, label).flatMap((l) => /tools\/grugops\/(?:aa-claim|zz-note)\.js/.exec(l)?.[0] ?? []);
      const expected = ["tools/grugops/aa-claim.js", "tools/grugops/zz-note.js"];
      const dry = d66Install(w, [], true);
      expect(named(dry.stdout, "would-remove"), dry.out).toEqual(expected);
      const real = d66Install(w);
      expect(real.status, real.out).toBe(0);
      expect(named(real.stdout, "removed"), real.out).toEqual(expected);
    });
  });

  it("tools/grugops/package.json: uninstall removes it by its record and leaves the host's own package.json byte for byte", () => {
    const { target, home, scratchHome } = installedHost(COMMONJS_HOST);
    expect(existsSync(join(target, PACKAGE_REL))).toBe(true);
    const u = licenseUninstall(target, home, scratchHome);
    expect(u.status, `${u.stdout}\n${u.stderr}`).toBe(0);
    expect(existsSync(join(target, PACKAGE_REL))).toBe(false);
    expect(u.stdout).toContain(`${PACKAGE_REL} (recorded in the install ledger)`);
    expect(readFileSync(join(target, "package.json"), "utf8")).toBe(COMMONJS_HOST);
  });

  // ── tools/grugops/package.json: the installer contract, one case per clause (plan 37-40 Task 2, D-21) ─────────
  // Idempotent, additive, dry-run-capable, reversible, recorded, never written over a user's file: the rules every
  // file install writes into a user's repository follows (CLAUDE.md "Installers"), here for the package file. The
  // report wording is materializeRunnable's (install.ts) and reportUnrecordedFile's (uninstall.ts), read from runs.
  /** The report lines of install's `-- runnables --` section (from its heading to the next blank line). */
  function runnablesSection(stdout: string): string[] {
    const lines = stdout.split("\n");
    const start = lines.indexOf("-- runnables --");
    if (start === -1) throw new Error(`the install run printed no "-- runnables --" section:\n${stdout}`);
    const end = lines.findIndex((l, i) => i > start && l.trim() === "");
    return lines.slice(start + 1, end === -1 ? undefined : end);
  }
  /** Rewrite `target`'s install marker without the ledger entry for `rel` (the shape of an install that never recorded it). */
  function dropLedgerEntry(target: string, rel: string): void {
    const markerPath = join(target, ".grugops", "install.json");
    const marker = readMarkerObject(target);
    const before = markerLedger(target).filter((e) => e.path === rel).length;
    expect(before, `premise: the ledger records ${rel} once`).toBe(1);
    writeFileSync(markerPath, JSON.stringify(withLedger(marker, (l) => l.filter((e) => e.path !== rel)), null, 2) + "\n");
    expect(markerLedger(target).filter((e) => e.path === rel)).toEqual([]);
  }

  it("tools/grugops/package.json: a user's own file at that path is left byte for byte, is reported left untouched, gets no ledger entry, and survives uninstall", () => {
    const target = mkTmp();
    const home = mkTmp();
    const scratchHome = mkTmp();
    writeFileSync(join(target, "package.json"), COMMONJS_HOST);
    mkdirSync(join(target, "tools", "grugops"), { recursive: true });
    const mine = '{"type":"commonjs","private":true}\n';
    writeFileSync(join(target, PACKAGE_REL), mine);
    const r = licenseInstall(target, home, scratchHome);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    expect(readFileSync(join(target, PACKAGE_REL), "utf8")).toBe(mine);
    expect(r.stdout).toContain(`${PACKAGE_REL} (a file that differs from this kit version's is already there — left untouched, never-overwrite)`);
    expect(markerLedger(target).filter((e) => e.path === PACKAGE_REL)).toEqual([]);
    const u = licenseUninstall(target, home, scratchHome);
    expect(u.status, `${u.stdout}\n${u.stderr}`).toBe(0);
    expect(readFileSync(join(target, PACKAGE_REL), "utf8")).toBe(mine);
    expect(readFileSync(join(target, "package.json"), "utf8")).toBe(COMMONJS_HOST);
  });

  it("tools/grugops/package.json: install records it once, kind file, kit false, with its sha256 content record", () => {
    const { target } = installedHost(COMMONJS_HOST);
    const entries = markerLedger(target).filter((e) => e.path === PACKAGE_REL);
    expect(entries.length, JSON.stringify(entries)).toBe(1);
    expect(entries[0]).toMatchObject({ kind: "file", kit: false });
    expect(String(entries[0].content)).toMatch(/^sha256:[0-9a-f]{64};mode=/);
    const digest = createHash("sha256").update(readFileSync(join(REPO_ROOT, PACKAGE_KIT_REL))).digest("hex");
    expect(String(entries[0].content)).toContain(`sha256:${digest};`);
  });

  it("tools/grugops/package.json: a second install reports it already there and changes neither its bytes nor its mtime", () => {
    const { target, home, scratchHome } = installedHost(COMMONJS_HOST);
    const at = join(target, PACKAGE_REL);
    const bytes = readFileSync(at);
    const mtimeMs = statSync(at).mtimeMs;
    const r = licenseInstall(target, home, scratchHome);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    expect(runnablesSection(r.stdout ?? "")).toContain(`  ${"skipped".padEnd(14)} ${PACKAGE_REL} (target already has it)`);
    expect(readFileSync(at).equals(bytes)).toBe(true);
    expect(statSync(at).mtimeMs).toBe(mtimeMs);
  });

  it("tools/grugops/package.json: DRY_RUN=1 on a fresh target prints a would-add line for it and writes nothing there", () => {
    const target = mkTmp();
    writeFileSync(join(target, "package.json"), COMMONJS_HOST);
    const r = licenseInstall(target, mkTmp(), mkTmp(), true);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    expect(runnablesSection(r.stdout ?? "")).toContain(`  ${"would-add".padEnd(14)} ${PACKAGE_REL}`);
    expect(existsSync(join(target, PACKAGE_REL))).toBe(false);
    expect(existsSync(join(target, "tools"))).toBe(false);
    expect(readFileSync(join(target, "package.json"), "utf8")).toBe(COMMONJS_HOST);
  });

  it("tools/grugops/package.json: a copy the ledger does not record survives uninstall and is reported left, with the reason", () => {
    const { target, home, scratchHome } = installedHost(COMMONJS_HOST);
    dropLedgerEntry(target, PACKAGE_REL);
    const u = licenseUninstall(target, home, scratchHome);
    expect(u.status, `${u.stdout}\n${u.stderr}`).toBe(0);
    expect(readFileSync(join(target, PACKAGE_REL)).equals(readFileSync(join(REPO_ROOT, PACKAGE_KIT_REL)))).toBe(true);
    const left = (u.stdout ?? "").split("\n").filter((l) => l.startsWith(`  ${"left".padEnd(14)} ${PACKAGE_REL} `));
    expect(left, u.stdout).toEqual([
      `  ${"left".padEnd(14)} ${PACKAGE_REL} (it is byte-identical to its source, but install has no record of writing it — it is not in the install ledger; left in place)`,
    ]);
    expect(readFileSync(join(target, "package.json"), "utf8")).toBe(COMMONJS_HOST);
  });

  it("tools/grugops/package.json: a plain re-run over a pre-fix install creates it, and only it among the RUNNABLES rows, records it, and every program then runs its own body", () => {
    const { target, home, scratchHome } = installedHost(COMMONJS_HOST);
    // The shape an install from before this fix leaves: the seven programs and the license, no package file, no record.
    rmSync(join(target, PACKAGE_REL));
    dropLedgerEntry(target, PACKAGE_REL);
    const premise = runPrograms(target);
    for (const run of premise) expect(run.status, `premise: ${run.rel} loads on the pre-fix shape\n${run.out}`).toBe(1);
    const r = licenseInstall(target, home, scratchHome);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    const section = runnablesSection(r.stdout ?? "");
    const expected = parseMapping("install.ts", "RUNNABLES").map(([, dest]) =>
      dest === PACKAGE_REL ? `  ${"created".padEnd(14)} ${dest}` : `  ${"skipped".padEnd(14)} ${dest} (target already has it)`,
    );
    expect(section, r.stdout).toEqual(expected);
    expect(markerLedger(target).filter((e) => e.path === PACKAGE_REL && e.kind === "file").length).toBe(1);
    for (const run of runPrograms(target)) {
      const row = OWN_BODY[run.name];
      expect(run.status, `${run.rel}\n${run.out}`).toBe(row.status);
      expect(run.out, run.rel).toContain(row.text);
      for (const failure of LOAD_FAILURES) expect(run.out, `${run.rel} printed ${failure}`).not.toContain(failure);
    }
  });

  it("tools/grugops/package.json: AUTH-1: install.ts's MIRROR_PACKAGE_JSON and install/runnable-package.json spell the same bytes, `{\"type\":\"module\"}` and one LF", () => {
    // `{"type":"module"}` plus one LF is spelled twice in install/: MIRROR_PACKAGE_JSON (the generator's temp mirror)
    // and the kit file the RUNNABLES row copies. This case holds the two equal (37-GAP-PLANNING-BRIEF.md §1.3).
    // scripts/host-entries-freshness.ts spells its own copy for a grugops-only CI mirror; it is not a host file and
    // stays outside D-21, so it is not held here.
    const source = readFileSync(join(import.meta.dirname, "install.ts"), "utf8");
    const decls = [...source.matchAll(/^const MIRROR_PACKAGE_JSON = '([^'\n]*)';$/gm)];
    if (decls.length !== 1) {
      throw new Error(`install.ts: expected exactly one single-quoted \`const MIRROR_PACKAGE_JSON = '...';\` declaration, found ${decls.length}`);
    }
    const mirror = decls[0][1].replaceAll("\\n", "\n");
    const kit = readFileSync(join(REPO_ROOT, PACKAGE_KIT_REL), "utf8");
    expect(mirror).toBe(kit);
    expect(JSON.parse(kit)).toEqual({ type: "module" });
    expect(Object.keys(JSON.parse(kit) as object)).toEqual(["type"]);
    expect(kit.endsWith("\n") && !kit.endsWith("\n\n")).toBe(true);
    expect(kit.split("\n").length).toBe(2);
  });

  it("source derivation: an UNREADABLE source skill directory is reported and no completion is claimed", () => {
    const src = makeSyntheticSrc();
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n");

    rmSync(join(src, ".claude", "skills"), { recursive: true, force: true });
    writeFileSync(join(src, ".claude", "skills"), "not a directory\n");

    const r = runInstallFrom(src, target, home);
    expect(r.status).toBe(3); // INCOMPLETE (27-21, WR-01)
    expect(r.stdout).toContain("No skill was installed");
    expect(namesPath(r.stdout, join(src, ".claude", "skills")), r.stdout).toBe(true);
    expect(r.stdout).not.toContain("== install complete");
    expect(installedSkills(target)).toEqual([]);
    // The two derivations still fail independently (only the skills refusal is named), but the kit is
    // written whole or not at all (plan 33.1-31, D-32): no adapter either.
    expect(r.stdout).not.toContain(`cannot read ${join(src, ".claude", "agents")}`);
    expect(installedAdapters(target)).toEqual([]);
  });
  // ── R-04 (plan 31-30) — THE INSTALLER ROUND-TRIP ON A PRE-EXISTING HOST INSTALL ───────────────
  //
  // `R-04` was carried as a HUMAN item through five verification rounds, on the stated reason that
  // it "requires a second scratch repository with a prior grugops install at an earlier release;
  // not exercised by the unit suite". That is a description of a HARNESS, not of a human judgement.
  // A temporary home, an install, a home reshaped to the PRIOR release, a second install, an
  // idempotence assertion, a materialization assertion and an uninstall are all mechanical. It was
  // a human item because nobody had written the harness, and the harness is written here.
  //
  // WHAT "THE PRIOR SHAPE" MEANS, AND WHY IT IS CONSTRUCTED RATHER THAN CHECKED OUT. The release
  // before Phase 31 shipped two runnables; Phase 31 added `tools/grugops/uat-spec-integrity.js` as
  // the third. A host installed at that earlier release therefore carries the other two and not this
  // one. Constructing that state by REMOVING the third from a completed install produces exactly the
  // filesystem the question is about, without pinning the suite to a git tag that will move.
  //
  // THE SET IS COMPARED AS A SET, WITH ITS CARDINALITY (edge probe 3). Two installs must produce the
  // same MEMBERS; the order `readdirSync` returns them in is not part of the contract, and asserting
  // a sequence would make the case fail on a filesystem detail rather than on the property.
  const PHASE31_RUNNABLE = RUNNABLE_RELS.find((r) => r.endsWith("uat-spec-integrity.js"))!;

  /** The materialized runnable SET, read from the destination directory rather than from the map. */
  function materializedSet(target: string): string[] {
    const dir = join(target, "tools", "grugops");
    return existsSync(dir) ? readdirSync(dir).sort() : [];
  }

  it("R-04 (1): an install into an EMPTY temporary home succeeds and materializes the whole set", () => {
    const target = makeFixture();
    const home = mkTmp(); // empty: nothing has ever been installed here
    expect(readdirSync(home)).toEqual([]);
    const r = runInstall(target, home);
    expect(r.status).toBe(0);
    const set = materializedSet(target);
    expect(set.length).toBe(RUNNABLE_RELS.length);
    expect(set).toEqual(RUNNABLE_RELS.map((rel) => rel.split("/").pop()!).sort());
    expect(existsSync(join(target, PHASE31_RUNNABLE))).toBe(true);
  });

  it("R-04 (2): a second install is idempotent as a SET, and the cardinality is asserted", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const first = materializedSet(target);
    const firstBytes = readFileSync(join(target, PHASE31_RUNNABLE));
    expect(first.length).toBe(RUNNABLE_RELS.length);

    expect(runInstall(target, home).status).toBe(0);
    const second = materializedSet(target);
    // SET equality in both directions plus the cardinality, so a derivation that silently shrank
    // fails the count and not only the comparison.
    expect(new Set(second)).toEqual(new Set(first));
    expect(second.length).toBe(first.length);
    expect(readFileSync(join(target, PHASE31_RUNNABLE))).toEqual(firstBytes);
  });

  it("R-04 (3): an install over the PRIOR shape materializes the Phase-31 runnable (the whole point)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);

    // Reshape the host to the release BEFORE Phase 31: the third runnable was never written there.
    rmSync(join(target, PHASE31_RUNNABLE), { force: true });
    const prior = materializedSet(target);
    expect(prior.length, "PREMISE: the prior shape must be one runnable SHORT").toBe(
      RUNNABLE_RELS.length - 1,
    );
    expect(prior).not.toContain(PHASE31_RUNNABLE.split("/").pop());

    const r = runInstall(target, home);
    expect(r.status).toBe(0);
    expect(
      existsSync(join(target, PHASE31_RUNNABLE)),
      "a host installed before this release re-ran the installer and did NOT pick up the runnable " +
        "the §14 gate invokes — which is exactly the question R-04 asks",
    ).toBe(true);
    // …and it is a byte-identical copy of the kit's committed source, not an empty placeholder.
    expect(readFileSync(join(target, PHASE31_RUNNABLE), "utf8")).toBe(
      readFileSync(join(REPO_ROOT, "scripts", "runnable-ref", "uat-spec-integrity.js"), "utf8"),
    );
    // The other two were left alone rather than rewritten — the run is additive, not a re-lay.
    expect(materializedSet(target).length).toBe(RUNNABLE_RELS.length);
    // The run SAYS which one it created and which two it left alone — a materialization nobody can
    // read in the output is a materialization a host operator cannot confirm.
    expect(r.stdout).toMatch(new RegExp(`created\\s+${PHASE31_RUNNABLE.replace(/[./]/g, "\\$&")}`));
    for (const rel of RUNNABLE_RELS.filter((x) => x !== PHASE31_RUNNABLE)) {
      expect(r.stdout).toContain(`${rel} (target already has it)`);
    }
  });

  it("R-04 (4): the uninstaller removes the Phase-31 runnable it materialized", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(existsSync(join(target, PHASE31_RUNNABLE))).toBe(true);

    const r = runUninstall(target, home);
    expect(r.status).toBe(0);
    expect(existsSync(join(target, PHASE31_RUNNABLE))).toBe(false);
    expect(materializedSet(target)).toEqual([]);
    expect(r.stdout).toContain(`${PHASE31_RUNNABLE} (grugops runnable, recorded in the install ledger)`);
    // The user's own content is untouched — reversibility that destroys user data is not
    // reversibility (CLAUDE.md installer constraint).
    expect(readFileSync(join(target, "CLAUDE.md"), "utf8")).toContain("My own dev instructions");
    expect(readFileSync(join(target, BOARD_REL), "utf8")).toBe("user board\n");
  });

  it("R-04 (5): an uninstall from a home with NOTHING installed is a clean no-op (edge probe 2)", () => {
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "# User Project\n\nNothing was ever installed here.\n");
    const before = snapshot(target);
    expect(materializedSet(target)).toEqual([]);

    const r = runUninstall(target, home);
    // A no-op, not an error: an uninstall of nothing removes nothing and destroys nothing.
    expect(r.status).toBe(0);
    expect(snapshot(target)).toBe(before);
    expect(readFileSync(join(target, "CLAUDE.md"), "utf8")).toContain("Nothing was ever installed here.");
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// CLAUDE CODE ASK RULES (plan 33.1-03, D-18 / D-29 / D-20 part (c)).
//
// The installer translates the checkpoints configuration into `permissions.ask` rules in the
// target's .claude/settings.json. These rules are a speed bump that covers the usual command
// spellings, not a security boundary; the git host is the hard floor. What these cases pin is the
// installer contract around the write: additive, idempotent (settings file AND marker), dry-run-safe,
// fail-closed on configuration, never touching a settings file it cannot read, and reversible by a
// ledger carried forward across re-installs. Every case drives the COMMITTED installer.
// ─────────────────────────────────────────────────────────────────────────────────────────────
const settingsFile = (t: string): string => join(t, ".claude", "settings.json");
const readAsk = (t: string): string[] => JSON.parse(readFileSync(settingsFile(t), "utf8")).permissions.ask;
const readAskLedger = (t: string): { added: string[]; createdFile: boolean; createdPermissions: boolean; createdAsk: boolean } =>
  askRecord(JSON.parse(readFileSync(join(t, ".grugops", "install.json"), "utf8"))) as { added: string[]; createdFile: boolean; createdPermissions: boolean; createdAsk: boolean };
function writeCheckpointConfig(t: string, checkpoints: Record<string, unknown>): void {
  mkdirSync(join(t, ".grugops"), { recursive: true });
  writeFileSync(join(t, ".grugops", "factory.config.json"), JSON.stringify({ checkpoints }, null, 2) + "\n");
}
const MERGE_RULES = askRulesFor("protected_branch_merge");
// The two delivery-gated rows' rules (47.1 D-13).
const GH_MERGE_RULES = MERGE_RULES.filter((rule) => rule.startsWith("Bash(gh "));
const GIT_PUSH_RULES = MERGE_RULES.filter((rule) => rule.startsWith("Bash(git "));
function writeFactoryConfig(t: string, config: Record<string, unknown>): void {
  mkdirSync(join(t, ".grugops"), { recursive: true });
  writeFileSync(join(t, ".grugops", "factory.config.json"), JSON.stringify(config, null, 2) + "\n");
}
const USER_SETTINGS =
  '{"model":"x","permissions":{"ask":["Bash(git push *)","Bash(rm -rf *)"],"deny":["Read(.env)"]}}';

describe("ask rules: install side (D-18)", () => {
  it("ask rules: canonicalizer cross-check — the installer's canonicalizer equals scripts/checkpoints.js over a derived input set", () => {
    const inputs: unknown[] = ["block", "notify", "off", "OFF", "Block", true, false, 1, 0, null, [], {}, undefined, ""];
    // The input count as a NUMBER, so a shrunken input set cannot pass the equality below vacuously.
    expect(inputs.length).toBe(14);
    const installerSide = inputs.map((v) => canonicalizeCheckpointDisposition(v));
    const authoritySide = inputs.map((v) => canonicalizeDisposition(v));
    expect(installerSide).toEqual(authoritySide);
    // Both sides actually exercise all three outputs, so the equality is not over a constant.
    expect(new Set(authoritySide)).toEqual(new Set(["block", "notify", "off"]));
  });

  it("ask rules: a fresh install writes all 55 rules and a sorted ledger of 55 with createdFile", () => {
    const target = makeFixture();
    const home = mkTmp();
    const r = runInstall(target, home);
    expect(r.status).toBe(0);
    expect(readAsk(target)).toEqual(allAskRules());
    expect(readAsk(target).length).toBe(55);
    const ledger = readAskLedger(target);
    expect(ledger.added.length).toBe(55);
    expect(ledger.added).toEqual([...allAskRules()].sort());
    expect(ledger.createdFile).toBe(true);
    expect(ledger.createdPermissions).toBe(true);
    expect(ledger.createdAsk).toBe(true);
    // The marker keeps a fixed field order with the one ledger last (plan 33.1-36).
    const markerKeys = Object.keys(JSON.parse(readFileSync(join(target, ".grugops", "install.json"), "utf8")));
    expect(markerKeys).toEqual(MARKER_KEY_ORDER);
    expect(r.stdout).toContain("-- permission rules --");
    expect(r.stdout).toContain("speed bump");
    expect(r.stdout).toContain("not a security boundary");
  });

  it("ask rules: install twice — the target snapshot (settings file and marker included) is identical", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const s1 = readFileSync(settingsFile(target));
    const m1 = readFileSync(join(target, ".grugops", "install.json"));
    const t1 = snapshot(target);
    expect(runInstall(target, home).status).toBe(0);
    expect(snapshot(target)).toBe(t1);
    expect(readFileSync(settingsFile(target)).equals(s1)).toBe(true);
    // The pitfall this pins: a second run finds every rule present, adds nothing, and must NOT
    // overwrite the ledger with an empty list.
    expect(readFileSync(join(target, ".grugops", "install.json")).equals(m1)).toBe(true);
    expect(readAskLedger(target).added.length).toBe(55);
  });

  it("ask rules: pre-existing user rules, keys and order survive; the ledger omits the user's identical rule", () => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".claude"), { recursive: true });
    writeFileSync(settingsFile(target), USER_SETTINGS);
    const r = runInstall(target, home);
    expect(r.status).toBe(0);
    const json = JSON.parse(readFileSync(settingsFile(target), "utf8"));
    expect(Object.keys(json)).toEqual(["model", "permissions"]);
    expect(json.model).toBe("x");
    expect(Object.keys(json.permissions)).toEqual(["ask", "deny"]);
    expect(json.permissions.deny).toEqual(["Read(.env)"]);
    expect(json.permissions.ask.slice(0, 2)).toEqual(["Bash(git push *)", "Bash(rm -rf *)"]);
    expect(json.permissions.ask.length).toBe(56);
    expect(json.permissions.ask.filter((x: string) => x === "Bash(git push *)").length).toBe(1);
    const ledger = readAskLedger(target);
    expect(ledger.added).not.toContain("Bash(git push *)");
    expect(ledger.added.length).toBe(54);
    expect(ledger.createdFile).toBe(false);
    expect(ledger.createdPermissions).toBe(false);
    expect(ledger.createdAsk).toBe(false);
    expect(r.stdout).toMatch(/Bash\(git push \*\) \(already present/);
  });

  it("ask rules: protected_branch_merge set to off writes no merge rule and says so", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeCheckpointConfig(target, { protected_branch_merge: "off" });
    const r = runInstall(target, home);
    expect(r.status).toBe(0);
    const ask = readAsk(target);
    expect(ask.length).toBe(49);
    for (const rule of MERGE_RULES) expect(ask).not.toContain(rule);
    expect(r.stdout).toMatch(/protected_branch_merge is set to off in the factory configuration — no ask rule was written for it/);
  });

  it("ask rules: delivery.merger agent writes no gh pr merge rule, every other rule, and a skipped line naming delivery.merger (47.1 D-13)", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeFactoryConfig(target, { delivery: { merger: "agent" } });
    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(0);
    const ask = readAsk(target);
    expect(ask).toEqual(allAskRules().filter((rule) => !GH_MERGE_RULES.includes(rule)));
    expect(ask.length).toBe(52);
    for (const rule of GH_MERGE_RULES) expect(ask).not.toContain(rule);
    expect(r.stdout).toMatch(/skipped\s+delivery\.merger is "agent" in the factory configuration, so no `gh pr merge` ask rule was written/);
  });

  it("ask rules: OFF, true and null are not a lowering — the merge rules are written (fail closed)", () => {
    for (const value of ["OFF", true, null]) {
      const target = makeFixture();
      const home = mkTmp();
      writeCheckpointConfig(target, { protected_branch_merge: value });
      const r = runInstall(target, home);
      expect(r.status).toBe(0);
      const ask = readAsk(target);
      expect(`${String(value)}: ${ask.length}`).toBe(`${String(value)}: 55`);
      for (const rule of MERGE_RULES) expect(ask).toContain(rule);
      expect(r.stdout).not.toContain("no ask rule was written for it");
    }
  });

  it("ask rules: an unparseable or wrongly typed settings file is left byte-identical, a verify line, exit 3", () => {
    for (const body of ["{not json", "[]", '{"permissions":"x"}', '{"permissions":{"ask":{}}}']) {
      const target = makeFixture();
      const home = mkTmp();
      mkdirSync(join(target, ".claude"), { recursive: true });
      writeFileSync(settingsFile(target), body);
      const pre = readFileSync(settingsFile(target));
      const r = runInstall(target, home);
      expect(`${body}: ${r.status}`).toBe(`${body}: 3`);
      expect(readFileSync(settingsFile(target)).equals(pre)).toBe(true);
      expect(r.stdout).toMatch(/verify\s+\.claude\/settings\.json/);
      expect(r.stdout).toContain("install INCOMPLETE");
    }
  });

  it("ask rules: DRY_RUN=1 writes no settings file and no marker, and names the rule count", () => {
    const target = makeFixture();
    const home = mkTmp();
    const r = spawnSync("node", [INSTALL_JS, "--yes", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(r.status).toBe(0);
    expect(existsSync(settingsFile(target))).toBe(false);
    expect(existsSync(join(target, ".grugops", "install.json"))).toBe(false);
    expect(r.stdout).toMatch(/would-add\s+\.claude\/settings\.json \(55 ask rule\(s\)/);
  });

  it("ask rules: re-install after lowering to off keeps the earlier rules and their ledger, and says uninstall removes them", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    writeCheckpointConfig(target, { protected_branch_merge: "off" });
    const r = runInstall(target, home);
    expect(r.status).toBe(0);
    const ask = readAsk(target);
    for (const rule of MERGE_RULES) expect(ask).toContain(rule);
    expect(readAskLedger(target).added.length).toBe(55);
    expect(r.stdout).toMatch(/6 ask rule\(s\) an earlier install added for protected_branch_merge remain/);
    expect(r.stdout).toContain("uninstall");
  });

  it("ask rules: delivery loosened after an install (merger agent, push_main true) — a re-run removes nothing and a left line per row names the key and the uninstall (47.1 D-13)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    writeFactoryConfig(target, { delivery: { merger: "agent", push_main: true } });
    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(readAsk(target)).toEqual(allAskRules());
    expect(readAskLedger(target).added.length).toBe(55);
    const left = r.stdout.split("\n").filter((l) => /^ {2}left\s/.test(l) && l.includes("ask rule(s) an earlier install added for"));
    expect(left.length, r.stdout).toBe(2);
    expect(left[0]).toMatch(/3 ask rule\(s\) an earlier install added for `gh pr merge` \(delivery\.merger is "agent" in the factory configuration, so this run did not write them\) remain in \.claude\/settings\.json;/);
    expect(left[1]).toMatch(/3 ask rule\(s\) an earlier install added for `git push` \(delivery\.push_main is true in the factory configuration, so this run did not write them\) remain in \.claude\/settings\.json;/);
    for (const line of left) {
      expect(line).toContain("the installer never removes a rule");
      expect(line).toMatch(/uninstall\.js/);
    }
  });

  it("ask rules: delivery tightened after an install (push_main removed) — a re-run adds the 3 git push rules (47.1 D-13)", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeFactoryConfig(target, { delivery: { push_main: true } });
    const r1 = runInstall(target, home);
    expect(r1.status, r1.stdout).toBe(0);
    expect(readAsk(target).length).toBe(52);
    for (const rule of GIT_PUSH_RULES) expect(readAsk(target)).not.toContain(rule);
    expect(r1.stdout).toMatch(/skipped\s+delivery\.push_main is true in the factory configuration, so no `git push` ask rule was written/);
    writeFactoryConfig(target, {});
    const r2 = runInstall(target, home);
    expect(r2.status, r2.stdout).toBe(0);
    const ask = readAsk(target);
    expect(ask.length).toBe(55);
    for (const rule of GIT_PUSH_RULES) expect(ask).toContain(rule);
    expect(readAskLedger(target).added.length).toBe(55);
    expect(r2.stdout).toMatch(/created\s+\.claude\/settings\.json \(3 ask rule\(s\) added to permissions\.ask\)/);
    expect(r2.stdout).not.toContain("delivery.push_main");
  });

  // THE INTEGRATION-BRANCH MODEL (plan 51-03, BRANCH-09; 51 D-14, D-15, D-16): the model writes 22 narrower push rules in
  // place of the 3 broad ones. The installer never removes a rule, so a change of the model or of the base leaves the
  // earlier rules; each case below reads what the run says about them, then uninstalls and reads what is left.
  const integrationDelivery = (prBase: string): Record<string, unknown> => ({
    delivery: { model: "integration-branch", flow: "local-main", merger: "agent", target: "develop", pr_base: prBase },
  });
  const OWN_RULE = "Bash(rm -rf *)";
  /** A target whose settings file already holds the user's own rule, in the installer's own formatting. */
  function targetWithOwnRule(): string {
    const target = makeFixture();
    mkdirSync(join(target, ".claude"), { recursive: true });
    writeFileSync(settingsFile(target), JSON.stringify({ permissions: { ask: [OWN_RULE] } }, null, 2) + "\n");
    return target;
  }
  const linesOf = (out: string, label: string, text: string): string[] =>
    out.split("\n").filter((l) => new RegExp(`^ {2}${label}\\s`).test(l) && l.includes(text));
  const leftLines = (out: string): string[] => linesOf(out, "left", "ask rule(s) an earlier install added for");
  /** Uninstall removes every rule the ledger records and leaves the user's own. */
  function expectUninstallLeavesOwnRule(target: string, home: string): void {
    const recorded = readAskLedger(target).added;
    expect([OWN_RULE, ...recorded].sort()).toEqual([...readAsk(target)].sort());
    const r = runUninstall(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(readAsk(target)).toEqual([OWN_RULE]);
    expect(r.stdout).not.toContain("not in the install ledger");
  }

  it("ask rules: integration-branch writes 74 rules, keeps gh pr merge and names delivery.model for the broad push rules; a second install adds nothing (51 D-15, D-16)", () => {
    const target = targetWithOwnRule();
    const home = mkTmp();
    const config = integrationDelivery("main");
    writeFactoryConfig(target, config);
    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(readAsk(target)).toEqual([OWN_RULE, ...rulesToWrite(config).rules]);
    expect(readAsk(target).length).toBe(1 + 74);
    for (const rule of GH_MERGE_RULES) expect(readAsk(target)).toContain(rule);
    for (const rule of GIT_PUSH_RULES) expect(readAsk(target)).not.toContain(rule);
    expect(r.stdout).toMatch(/created\s+\.claude\/settings\.json \(74 ask rule\(s\) added to permissions\.ask\)/);
    const skipped = linesOf(r.stdout, "skipped", "delivery.");
    expect(skipped.length, r.stdout).toBe(1);
    expect(skipped[0]).toContain('delivery.model is "integration-branch" in the factory configuration');
    expect(skipped[0]).toContain("the 3 broad `git push` ask rules were not written");
    expect(skipped[0]).toContain("narrower push rules");
    expect(skipped[0]).toContain("delivery.pr_base");
    expect(skipped[0]).not.toMatch(/\btrue\b/);
    expect(r.stdout).not.toMatch(/no `gh pr merge` ask rule was written/);
    expect(leftLines(r.stdout)).toEqual([]);

    const before = snapshot(target);
    const again = runInstall(target, home);
    expect(again.status, again.stdout).toBe(0);
    expect(snapshot(target)).toBe(before);
    expect(again.stdout).toContain("74 ask rule(s) from an earlier install already present");
    expect(leftLines(again.stdout)).toEqual([]);
    expectUninstallLeavesOwnRule(target, home);
  });

  it("ask rules: a switch to integration-branch keeps the 3 broad push rules, says so in one left line, and adds the 22 narrower ones", () => {
    const target = targetWithOwnRule();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const config = integrationDelivery("main");
    writeFactoryConfig(target, config);
    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(0);
    const narrow = rulesToWrite(config).rules.filter((rule) => !allAskRules().includes(rule));
    expect(narrow.length).toBe(22);
    expect(readAsk(target)).toEqual([OWN_RULE, ...allAskRules(), ...narrow]);
    const left = leftLines(r.stdout);
    expect(left.length, r.stdout).toBe(1);
    expect(left[0]).toMatch(/left\s+3 ask rule\(s\) an earlier install added for `git push` \(delivery\.model is "integration-branch" in the factory configuration, so this run did not write them/);
    expect(left[0]).toContain("every push still prompts");
    expect(left[0]).toContain("the installer never removes a rule");
    expect(left[0]).toMatch(/uninstall\.js/);
    expectUninstallLeavesOwnRule(target, home);
  });

  it("ask rules: a changed delivery.pr_base keeps the 12 push rules of the old base, says so in one left line, and adds 12 new ones", () => {
    const target = targetWithOwnRule();
    const home = mkTmp();
    writeFactoryConfig(target, integrationDelivery("main"));
    expect(runInstall(target, home).status).toBe(0);
    const first = readAsk(target);
    writeFactoryConfig(target, integrationDelivery("release"));
    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(0);
    const added = rulesToWrite(integrationDelivery("release")).rules.filter((rule) => !first.includes(rule));
    expect(added.length).toBe(12);
    expect(readAsk(target)).toEqual([...first, ...added]);
    const left = leftLines(r.stdout);
    expect(left.length, r.stdout).toBe(1);
    expect(left[0]).toMatch(/left\s+12 ask rule\(s\) an earlier install added for an earlier base branch or branching model/);
    expect(left[0]).toContain("push rules");
    expect(left[0]).toContain("delivery.pr_base");
    expect(left[0]).toContain("the installer never removes a rule");
    expectUninstallLeavesOwnRule(target, home);
  });

  it("ask rules: leaving integration-branch keeps the 22 narrower push rules, says so in one left line, and adds the 3 broad ones", () => {
    const target = targetWithOwnRule();
    const home = mkTmp();
    writeFactoryConfig(target, integrationDelivery("main"));
    expect(runInstall(target, home).status).toBe(0);
    const first = readAsk(target);
    writeFactoryConfig(target, {});
    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(readAsk(target)).toEqual([...first, ...GIT_PUSH_RULES]);
    const left = leftLines(r.stdout);
    expect(left.length, r.stdout).toBe(1);
    expect(left[0]).toMatch(/left\s+22 ask rule\(s\) an earlier install added for an earlier base branch or branching model/);
    expectUninstallLeavesOwnRule(target, home);
  });

  it("ask rules: integration-branch, then the merge checkpoint off — the 25 rules left are named for the checkpoint, not for an earlier base", () => {
    const target = targetWithOwnRule();
    const home = mkTmp();
    writeFactoryConfig(target, integrationDelivery("main"));
    expect(runInstall(target, home).status).toBe(0);
    const first = readAsk(target);
    writeFactoryConfig(target, { ...integrationDelivery("main"), checkpoints: { protected_branch_merge: "off" } });
    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(readAsk(target)).toEqual(first);
    const left = leftLines(r.stdout);
    expect(left.length, r.stdout).toBe(1);
    expect(left[0]).toMatch(/left\s+25 ask rule\(s\) an earlier install added for protected_branch_merge remain/);
    expectUninstallLeavesOwnRule(target, home);
  });

  it("ask rules: a user's own copy of a narrower push rule is never claimed, and uninstall reports it and leaves it", () => {
    const target = makeFixture();
    const home = mkTmp();
    const own = "Bash(git push * main)";
    mkdirSync(join(target, ".claude"), { recursive: true });
    writeFileSync(settingsFile(target), JSON.stringify({ permissions: { ask: [own] } }, null, 2) + "\n");
    writeFactoryConfig(target, integrationDelivery("main"));
    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(readAsk(target).length).toBe(74);
    expect(readAskLedger(target).added).not.toContain(own);
    expect(linesOf(r.stdout, "skipped", `${own} (already present`).length).toBe(1);
    const u = runUninstall(target, home);
    expect(u.status, u.stdout).toBe(0);
    expect(readAsk(target)).toEqual([own]);
    expect(linesOf(u.stdout, "left", `${own} (present in .claude/settings.json but not in the install ledger`).length, u.stdout).toBe(1);
  });

  it("ask rules: both merge rows dropped by delivery and the deploy checkpoint lowered — no rule written, and the notes do not blame the checkpoints (47.1 D-13)", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeFactoryConfig(target, {
      checkpoints: { production_requires_human_confirmation: "off" },
      delivery: { flow: "local-main", merger: "agent", push_main: true },
    });
    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(existsSync(settingsFile(target))).toBe(false);
    expect(r.stdout).not.toContain("no checkpoint is at block");
    expect(r.stdout).toMatch(/No ask rule was written: the delivery setting drops the merge rules, and no other checkpoint is at block/);
    expect(r.stdout).toContain("the git host is the only floor");
  });

  it("ask rules: the closing line follows the delivery rule, not 'only a human merges' (47.1 D-15)", () => {
    const target = makeFixture();
    const home = mkTmp();
    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout).not.toContain("Only a human merges to a protected branch");
    expect(r.stdout).toContain("Agents merge only where the delivery setting a named human chose allows them to;");
    expect(r.stdout).toContain("only a named human approves a production deploy.");
  });

  it("ask rules: --check reports each ledger rule present or absent and writes nothing", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const env = { ...process.env, GRUGOPS_HOME: home, TARGET: target, GRUGOPS_SRC: REPO_ROOT };
    const before = snapshot(target);
    const doc = spawnSync("node", [INSTALL_JS, "--check"], { encoding: "utf8", env });
    expect(doc.status).toBe(0);
    expect(snapshot(target)).toBe(before);
    expect(doc.stdout.split("\n").filter((l) => l.includes("ask rule present:")).length).toBe(55);

    // Remove one grugops rule by hand: the doctor names it absent and does not repair it.
    const json = JSON.parse(readFileSync(settingsFile(target), "utf8"));
    json.permissions.ask = json.permissions.ask.filter((x: string) => x !== "Bash(git push *)");
    writeFileSync(settingsFile(target), JSON.stringify(json, null, 2) + "\n");
    const edited = snapshot(target);
    const doc2 = spawnSync("node", [INSTALL_JS, "--check"], { encoding: "utf8", env });
    expect(snapshot(target)).toBe(edited);
    expect(doc2.stdout.split("\n").filter((l) => l.includes("ask rule present:")).length).toBe(54);
    expect(doc2.stdout).toMatch(/WARN\s+ask rule absent from \.claude\/settings\.json: Bash\(git push \*\)/);
  });

  it("ask rules: --check on an install ledger with no ask-rules entry says it records no ask rules", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const markerPath = join(target, ".grugops", "install.json");
    const marker = withLedger(JSON.parse(readFileSync(markerPath, "utf8")), (l) => l.filter((e) => e.kind !== "ask-rules"));
    writeFileSync(markerPath, JSON.stringify(marker, null, 2) + "\n");
    const doc = spawnSync("node", [INSTALL_JS, "--check"], {
      encoding: "utf8",
      env: { ...process.env, GRUGOPS_HOME: home, TARGET: target, GRUGOPS_SRC: REPO_ROOT },
    });
    expect(doc.stdout).toContain("the install ledger records no ask rules for .claude/settings.json");
    expect(doc.stdout).not.toContain("ask rule present:");
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// CLAUDE CODE ASK RULES — THE REVERSAL (plan 33.1-03, D-18 / D-20 part (c)).
//
// Uninstall removes exactly (ledger ∩ present) from permissions.ask, and removes a container (the
// ask array, the permissions object, the file) only when install created it and it is empty again.
// It never decides removal by string presence alone: a user may hold a rule identical to ours.
// ─────────────────────────────────────────────────────────────────────────────────────────────
describe("ask rules: uninstall side (D-18)", () => {
  // A user settings file in the installer's own output formatting (2-space JSON, trailing newline),
  // so the install → uninstall round trip can be compared as raw bytes. A file in another formatting
  // keeps every value and key order across the round trip, but is re-serialized by the merge.
  const USER_SETTINGS_FORMATTED = JSON.stringify(JSON.parse(USER_SETTINGS), null, 2) + "\n";
  const grugopsRulesIn = (t: string): string[] => {
    if (!existsSync(settingsFile(t))) return [];
    const ours = new Set(allAskRules());
    return readAsk(t).filter((r) => ours.has(r));
  };

  it("ask rules reversal: install then uninstall on a fresh target removes the created settings file", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(existsSync(settingsFile(target))).toBe(true);
    const r = runUninstall(target, home);
    expect(r.status).toBe(0);
    expect(existsSync(settingsFile(target))).toBe(false);
    expect(existsSync(join(target, ".claude"))).toBe(false);
    expect(r.stdout).toMatch(/removed\s+\.claude\/settings\.json/);
  });

  it("ask rules reversal: pre-existing user rules and keys — the settings file is byte-identical after install then uninstall", () => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".claude"), { recursive: true });
    writeFileSync(settingsFile(target), USER_SETTINGS_FORMATTED);
    const pre = readFileSync(settingsFile(target));
    expect(runInstall(target, home).status).toBe(0);
    expect(readFileSync(settingsFile(target)).equals(pre)).toBe(false); // the install did write
    const r = runUninstall(target, home);
    expect(r.status).toBe(0);
    expect(readFileSync(settingsFile(target)).equals(pre)).toBe(true);
    expect(r.stdout).toMatch(/left\s+Bash\(git push \*\) \(present in \.claude\/settings\.json but not in the install ledger/);
  });

  it("ask rules reversal: a user edit after install is respected — the user's key stays, a removed rule is not recreated", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const json = JSON.parse(readFileSync(settingsFile(target), "utf8"));
    json.permissions.ask = json.permissions.ask.filter((x: string) => x !== "Bash(npm publish *)");
    json.theme = "dark";
    writeFileSync(settingsFile(target), JSON.stringify(json, null, 2) + "\n");
    const r = runUninstall(target, home);
    expect(r.status).toBe(0);
    // Every other ledger rule is gone, the containers install created are gone, the user's key stays.
    expect(JSON.parse(readFileSync(settingsFile(target), "utf8"))).toEqual({ theme: "dark" });
    expect(r.stdout).toMatch(/Bash\(npm publish \*\) \(in the install ledger but not present/);
  });

  it("ask rules reversal: install, install, uninstall leaves zero grugops rules", () => {
    for (const withUserFile of [false, true]) {
      const target = makeFixture();
      const home = mkTmp();
      if (withUserFile) {
        mkdirSync(join(target, ".claude"), { recursive: true });
        writeFileSync(settingsFile(target), USER_SETTINGS_FORMATTED);
      }
      expect(runInstall(target, home).status).toBe(0);
      expect(runInstall(target, home).status).toBe(0);
      expect(runUninstall(target, home).status).toBe(0);
      // With the user file, the one rule left is the user's own identical rule, and nothing else of ours.
      expect(`${withUserFile}: ${JSON.stringify(grugopsRulesIn(target))}`).toBe(
        `${withUserFile}: ${JSON.stringify(withUserFile ? ["Bash(git push *)"] : [])}`,
      );
    }
  });

  it("ask rules reversal: an unparseable settings file is untouched with a verify line; a marker without the ledger removes nothing", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    writeFileSync(settingsFile(target), "{not json");
    const r = runUninstall(target, home);
    expect(r.status).toBe(3);
    expect(readFileSync(settingsFile(target), "utf8")).toBe("{not json");
    expect(r.stdout).toMatch(/verify\s+\.claude\/settings\.json/);

    const target2 = makeFixture();
    const home2 = mkTmp();
    expect(runInstall(target2, home2).status).toBe(0);
    const markerPath = join(target2, ".grugops", "install.json");
    const marker = withLedger(JSON.parse(readFileSync(markerPath, "utf8")), (l) => l.filter((e) => e.kind !== "ask-rules"));
    writeFileSync(markerPath, JSON.stringify(marker, null, 2) + "\n");
    const pre = readFileSync(settingsFile(target2));
    const r2 = runUninstall(target2, home2);
    expect(r2.status).toBe(0);
    expect(readFileSync(settingsFile(target2)).equals(pre)).toBe(true);
    expect(r2.stdout).toMatch(/skipped\s+\.claude\/settings\.json ask rules \(the install ledger has no ask-rules entry/);
  });

  it("ask rules reversal: DRY_RUN=1 uninstall names what it would remove and changes no byte", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const pre = readFileSync(settingsFile(target));
    const r = spawnSync("node", [UNINSTALL_JS], {
      encoding: "utf8",
      env: { ...process.env, DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(r.status).toBe(0);
    expect(readFileSync(settingsFile(target)).equals(pre)).toBe(true);
    expect(r.stdout).toMatch(/would-remove\s+\.claude\/settings\.json \(55 ask rule\(s\)/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// DIRECTORY OWNERSHIP (plan 33.1-21, CR-02 ownership half / D-18 / D-20 part (c)).
//
// Uninstall removes an empty directory only when grugops owns it: the install ledger has a `dir`
// entry for it (a directory install itself created). Its name is not evidence
// (plan 33.1-28 removed the `grugops`-name rule, brief DC-2 carry #7). An empty `.github/`,
// `.gemini/`, `.claude/` or `.claude/agents/` the user made survives and is reported `left`. The expected removals below are DERIVED from the
// ledger's dir entries and the uninstaller's fixed candidate shape, never hard-coded as a list.
// ─────────────────────────────────────────────────────────────────────────────────────────────
describe("directory ownership (CR-02, plan 33.1-21)", () => {
  const markerPathOf = (t: string): string => join(t, ".grugops", "install.json");
  const readMarkerJson = (t: string): Record<string, unknown> => JSON.parse(readFileSync(markerPathOf(t), "utf8"));
  const writeMarkerJson = (t: string, m: Record<string, unknown>): void =>
    writeFileSync(markerPathOf(t), JSON.stringify(m, null, 2) + "\n");
  // The paths a run printed under one report label (label padded to 14 columns after two spaces).
  const linesUnder = (stdout: string, label: string): string[] =>
    stdout
      .split("\n")
      .map((l) => /^ {2}(\S+)\s+(.+)$/.exec(l))
      .filter((m): m is RegExpExecArray => m !== null && m[1] === label)
      .map((m) => m[2]);
  const leftFor = (stdout: string, target: string, rel: string): string[] =>
    linesUnder(stdout, "left").filter((l) =>
      lineNamesPath(l, join(target, ...rel.split("/"))),
    );
  // The uninstaller's rmdir candidates, by SHAPE: the fixed shared-name set plus every
  // `.claude/skills/<name>` skill directory and `tools/grugops`.
  const SHARED_NAME_DIRS = [".claude", ".claude/skills", ".claude/agents", ".gemini", ".github"];
  // The shared-name directories an install creates in an empty target. Phase 34.1 D-12 (plan 34.1-03): install no
  // longer creates `.gemini/` (it made it for the Gemini settings file it no longer writes), so `.gemini` left this
  // set; uninstall still removes a `.gemini/` an earlier install recorded (install/uninstall-removal.test.ts, "legacy
  // Gemini entry (D-12)"), so it stays an rmdir candidate above.
  const INSTALL_SHARED_DIRS = SHARED_NAME_DIRS.filter((rel) => rel !== ".gemini");
  const isRmdirCandidate = (rel: string): boolean =>
    SHARED_NAME_DIRS.includes(rel) || rel === "tools/grugops" || /^\.claude\/skills\/[^/]+$/.test(rel);
  const isEmptyDir = (p: string): boolean => existsSync(p) && lstatSync(p).isDirectory() && readdirSync(p).length === 0;

  it("directory ownership: a user's empty .github/, .gemini/ and .claude/agents/ survive a real uninstall and are reported left", () => {
    const target = makeFixture();
    const home = mkTmp();
    const USER_DIRS = [".github", ".gemini", ".claude/agents"];
    for (const rel of USER_DIRS) mkdirSync(join(target, ...rel.split("/")), { recursive: true });
    expect(runInstall(target, home).status).toBe(0);
    // This case reads the ownership behaviour of the dir entries install wrote.
    const created = dirList(readMarkerJson(target));
    for (const rel of [...USER_DIRS, ".claude"]) expect(created, `install did not create ${rel}`).not.toContain(rel);

    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const rel of USER_DIRS) {
      const p = join(target, ...rel.split("/"));
      expect(existsSync(p), `${rel} (user-created) was removed`).toBe(true);
      if (isEmptyDir(p)) expect(leftFor(r.stdout, target, rel).length, `no left line for ${rel}`).toBe(1);
    }
    expect(isEmptyDir(join(target, ".github"))).toBe(true); // non-vacuous: the grugops file inside was removed
  });

  it("directory ownership: every directory install created and recorded is removed once empty; tools/ is left", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const marker = readMarkerJson(target);
    const created = dirList(marker);
    expect(Array.isArray(created)).toBe(true);
    expect(created).toEqual([...created].sort());
    for (const rel of created) expect(lstatSync(join(target, ...rel.split("/"))).isDirectory(), rel).toBe(true);
    const expectedRemoved = created.filter(isRmdirCandidate);
    // non-vacuous: every shared-name directory install creates, at least one skill directory and tools/grugops
    for (const rel of [...INSTALL_SHARED_DIRS, "tools/grugops", "tools"]) expect(created, rel).toContain(rel);
    expect(created, "install recorded a .gemini/ it no longer creates (D-12)").not.toContain(".gemini");
    expect(expectedRemoved.some((rel) => rel.startsWith(".claude/skills/grugops"))).toBe(true);

    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const rel of expectedRemoved) expect(existsSync(join(target, ...rel.split("/"))), `${rel} still exists`).toBe(false);
    expect(existsSync(join(target, "tools"))).toBe(true);
    expect(r.stdout).toMatch(/left\s+tools\/ \(/);
  });

  it("directory ownership: an install ledger with no dir entries removes no empty directory, grugops-named ones included, and says why each is left", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const marker = readMarkerJson(target);
    // Derived from the tree, not from the ledger this case deletes.
    const skillDirs = readdirSync(join(target, ".claude", "skills"))
      .filter((n) => n.startsWith("grugops"))
      .map((n) => `.claude/skills/${n}`);
    expect(skillDirs.length).toBeGreaterThan(0);
    writeMarkerJson(target, withLedger(marker, (l) => l.filter((e) => e.kind !== "dir")));

    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    // Plan 33.1-28 (carry #7): a grugops-named directory needs the record too; with none, it is left.
    for (const rel of skillDirs) {
      const p = join(target, ...rel.split("/"));
      expect(existsSync(p), `${rel} was removed by its name alone`).toBe(true);
      expect(isEmptyDir(p), `${rel} is not empty — the case measures nothing`).toBe(true);
      const lines = leftFor(r.stdout, target, rel);
      expect(lines.length, `no left line for ${rel}`).toBe(1);
      expect(lines[0]).toMatch(/not in the install ledger as a directory/);
    }
    for (const rel of INSTALL_SHARED_DIRS) {
      const p = join(target, ...rel.split("/"));
      expect(existsSync(p), `${rel} was removed without ledger evidence`).toBe(true);
      if (isEmptyDir(p)) {
        const lines = leftFor(r.stdout, target, rel);
        expect(lines.length, `no left line for ${rel}`).toBe(1);
        expect(lines[0]).toMatch(/not in the install ledger as a directory/);
      }
    }
  });

  it("directory ownership: a malformed dir entry (or a ledger that is not a list) is a verify finding on both sides; install writes the ledger back verbatim and uninstall removes no shared-name directory", () => {
    // A malformed dir entry appended to the real ledger, or a `ledger` value that is not a list.
    const MALFORMED: Array<{ entry?: unknown; ledger?: unknown }> = [
      { ledger: "x" },
      { entry: { path: 1, kind: "dir" } },
      ...["../outside", "/abs", "a//b", "a\\b", "c:x", ".", ""].map((path) => ({ entry: { path, kind: "dir" } })),
      { entry: { path: "a", kind: "dir", extra: true } },
      { ledger: null },
      { ledger: {} },
    ];
    for (const bad of MALFORMED) {
      const target = makeFixture();
      const home = mkTmp();
      expect(runInstall(target, home).status).toBe(0);
      const marker = readMarkerJson(target);
      const forged = "ledger" in bad ? { ...marker, ledger: bad.ledger } : withLedger(marker, (l) => [...l, bad.entry]);
      writeMarkerJson(target, forged);

      const ri = runInstall(target, home);
      const tag = JSON.stringify(bad);
      expect(ri.status, `${tag}: install ${ri.stdout}`).toBe(3);
      expect(linesUnder(ri.stdout, "verify").filter((l) => /install\.json — the install ledger is malformed/.test(l)).length, tag).toBe(1);
      expect(readMarkerJson(target).ledger, tag).toEqual(forged.ledger);

      const ru = runUninstall(target, home);
      expect(ru.status, `${tag}: uninstall ${ru.stdout}`).toBe(3);
      expect(linesUnder(ru.stdout, "verify").filter((l) => /malformed install ledger/.test(l)).length, tag).toBe(1);
      for (const rel of INSTALL_SHARED_DIRS) expect(existsSync(join(target, ...rel.split("/"))), `${tag}: ${rel}`).toBe(true);
    }
  });

  it("directory ownership: the marker keeps a fixed key order, always writes the ledger, and a second install is byte-identical", () => {
    const first = makeFixture();
    const home = mkTmp();
    expect(runInstall(first, home).status).toBe(0);
    expect(Object.keys(readMarkerJson(first))).toEqual(MARKER_KEY_ORDER);
    const m1 = readFileSync(markerPathOf(first));
    expect(runInstall(first, home).status).toBe(0);
    expect(readFileSync(markerPathOf(first)).equals(m1)).toBe(true);

    // A target that already holds every directory the first install created: install creates none,
    // and records no dir entry.
    const second = makeFixture();
    for (const rel of dirList(JSON.parse(m1.toString("utf8")))) {
      mkdirSync(join(second, ...rel.split("/")), { recursive: true });
    }
    expect(runInstall(second, home).status).toBe(0);
    expect(dirList(readMarkerJson(second))).toEqual([]);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// FILE OWNERSHIP (plan 33.1-28, Gap B / re-review WR-05, brief DC-2, D-18).
//
// Uninstall deletes a file only on an install record: the install ledger has a kit-false `file`
// entry for it (install created it), and, for a file that held a sentinel block, THIS run removed a
// block from it and the file is blank afterwards. Presence or shape is never proof: a blank
// `.github/copilot-instructions.md` in a repository grugops never installed into is the user's, and
// survives byte-identical. The expected ledger entries are read from the marker a real install
// wrote, never typed as a list.
// ─────────────────────────────────────────────────────────────────────────────────────────────
describe("file ownership (Gap B, WR-05, plan 33.1-28)", () => {
  const COPILOT = ".github/copilot-instructions.md";
  // The kit-false file entries, as path → the content record of what install wrote (red-team of plan
  // 33.1-28; fileRecords); these cases ask which paths they list.
  const fileKeys = (v: unknown): string[] => {
    expect(v !== null && typeof v === "object" && !Array.isArray(v), `the file records are not an object: ${JSON.stringify(v)}`).toBe(true);
    return Object.keys(v as Record<string, unknown>);
  };
  const markerPathOf = (t: string): string => join(t, ".grugops", "install.json");
  const readMarkerJson = (t: string): Record<string, unknown> => JSON.parse(readFileSync(markerPathOf(t), "utf8"));
  const copilotPath = (t: string): string => join(t, ...COPILOT.split("/"));
  const isBlank = (s: string): boolean => /^[ \t\r\n]*$/.test(s);
  // The messages a run printed under one report label (label padded to 14 columns after two spaces).
  const linesUnder = (stdout: string, label: string): string[] =>
    stdout
      .split("\n")
      .map((l) => /^ {2}(\S+)\s+(.+)$/.exec(l))
      .filter((m): m is RegExpExecArray => m !== null && m[1] === label)
      .map((m) => m[2]);
  // The messages under `label` that name `rel` itself (not `rel pointer`, the sentinel-block line).
  const naming = (stdout: string, label: string, rel: string): string[] =>
    linesUnder(stdout, label).filter((l) => l === rel || l.startsWith(`${rel} (`) || l.startsWith(`${rel}:`));
  const runUninstallDry = (target: string, home: string): { status: number | null; stdout: string } => {
    const r = spawnSync("node", [UNINSTALL_JS], {
      encoding: "utf8",
      env: { ...process.env, DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    return { status: r.status, stdout: r.stdout ?? "" };
  };

  it("file ownership: a never-installed target keeps its blank .github/copilot-instructions.md byte-identical (real and DRY_RUN)", () => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".github"));
    writeFileSync(copilotPath(target), "\n");
    const before = readFileSync(copilotPath(target));
    expect(existsSync(markerPathOf(target)), "PREMISE: the target was never installed into").toBe(false);

    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(existsSync(copilotPath(target)), "the user's blank Copilot file was deleted").toBe(true);
    expect(readFileSync(copilotPath(target)).equals(before), "the user's blank Copilot file changed").toBe(true);
    expect(naming(r.stdout, "removed", COPILOT), r.stdout).toEqual([]);
    expect(r.stdout).not.toContain("grugops-created");

    // The preview decides as the real run does: it names no removal of the user's file.
    const dryTarget = makeFixture();
    mkdirSync(join(dryTarget, ".github"));
    writeFileSync(copilotPath(dryTarget), "\n");
    const dry = runUninstallDry(dryTarget, home);
    expect(dry.status, dry.stdout).toBe(0);
    expect(naming(dry.stdout, "would-remove", COPILOT), dry.stdout).toEqual([]);
    expect(readFileSync(copilotPath(dryTarget), "utf8")).toBe("\n");
  });

  it("file ownership: a never-installed target keeps a Copilot file with user text byte-identical", () => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".github"));
    writeFileSync(copilotPath(target), "# Copilot\n\nThe user's own guidance.\n");
    const before = readFileSync(copilotPath(target));
    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(readFileSync(copilotPath(target)).equals(before)).toBe(true);
  });

  it("file ownership: a Copilot file install created is recorded as a file entry and reversed, then .github/", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(existsSync(join(target, ".github")), "PREMISE: the fixture has no .github/").toBe(false);
    expect(runInstall(target, home).status).toBe(0);
    expect(fileKeys(fileRecords(readMarkerJson(target), false))).toContain(COPILOT);

    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(existsSync(copilotPath(target)), "the Copilot file install created was not reversed").toBe(false);
    const removed = naming(r.stdout, "removed", COPILOT);
    expect(removed.some((l) => /install created it/.test(l) && /recorded in the install ledger/.test(l)), r.stdout).toBe(true);
    expect(existsSync(join(target, ".github")), ".github/ (install created it) was not removed").toBe(false);
    expect(r.stdout).not.toContain("grugops-created");
  });

  it("file ownership: a blank Copilot file the user had before install keeps existing after uninstall, reported left", () => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".github"));
    writeFileSync(copilotPath(target), "\n");
    expect(runInstall(target, home).status).toBe(0);
    expect(fileKeys(fileRecords(readMarkerJson(target), false))).not.toContain(COPILOT);
    expect(readFileSync(copilotPath(target), "utf8")).toContain("GSD:grugops-copilot-start-here"); // non-vacuous

    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(existsSync(copilotPath(target)), "the user's pre-existing Copilot file was deleted").toBe(true);
    const after = readFileSync(copilotPath(target), "utf8");
    expect(isBlank(after), JSON.stringify(after)).toBe(true);
    const left = naming(r.stdout, "left", COPILOT);
    expect(left.length, r.stdout).toBe(1);
    expect(left[0]).toMatch(/there is no record that install created it/);
  });

  it("file ownership: the marker keys are in fixed order ending with the ledger; a second install is byte-identical; a run that creates no file records no kit-false file entry", () => {
    const first = makeFixture();
    const home = mkTmp();
    expect(runInstall(first, home).status).toBe(0);
    const m = readMarkerJson(first);
    expect(Object.keys(m)).toEqual(MARKER_KEY_ORDER);
    const created = fileKeys(fileRecords(m, false));
    expect(created).toEqual([...created].sort());
    expect(created.length).toBeGreaterThan(0);
    // Each value is the record of what install wrote there: the sha256 of the file's bytes now and,
    // since red-team L1 of plan 33.1-34, the file's mode.
    for (const rel of created) {
      const p = join(first, ...rel.split("/"));
      const sha = createHash("sha256").update(readFileSync(p)).digest("hex");
      expect(fileRecords(m, false)[rel], rel).toBe(`sha256:${sha};mode=${(statSync(p).mode & 0o7777).toString(8).padStart(4, "0")}`);
    }
    const m1 = readFileSync(markerPathOf(first));
    expect(runInstall(first, home).status).toBe(0);
    expect(readFileSync(markerPathOf(first)).equals(m1), "a second install changed the marker").toBe(true);

    // A target that already holds every file the first install created (the same bytes): install
    // creates none, and records no kit-false file entry (a fresh install is the whole history).
    const second = makeFixture();
    for (const rel of created) {
      const dest = join(second, ...rel.split("/"));
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, readFileSync(join(first, ...rel.split("/"))));
    }
    expect(runInstall(second, home).status).toBe(0);
    expect(fileRecords(readMarkerJson(second), false)).toEqual({});
  });
  // ── Task 2: every file install creates goes through the same record (plan 33.1-28) ──────────
  const writeMarkerJson = (t: string, m: Record<string, unknown>): void =>
    writeFileSync(markerPathOf(t), JSON.stringify(m, null, 2) + "\n");
  const verifyLinesMatching = (stdout: string, re: RegExp): string[] => linesUnder(stdout, "verify").filter((l) => re.test(l));
  /** A fixture with no CLAUDE.md, so install creates it (and the Copilot file). */
  const fixtureWithoutClaude = (): string => {
    const t = makeFixture();
    rmSync(join(t, "CLAUDE.md"));
    return t;
  };
  // A tree listing that includes directories (snapshot() lists files and links only), so an empty
  // directory removed by name shows up as a difference.
  const treeOf = (dir: string): string => {
    const rows: string[] = [];
    const walk = (rel: string): void => {
      for (const ent of readdirSync(join(dir, rel), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        const childRel = rel ? `${rel}/${ent.name}` : ent.name;
        const abs = join(dir, childRel);
        if (ent.isSymbolicLink()) rows.push(`${childRel} LINK ${readlinkSync(abs)}`);
        else if (ent.isDirectory()) {
          rows.push(`${childRel}/`);
          walk(childRel);
        } else rows.push(`${childRel} ${createHash("sha256").update(readFileSync(abs)).digest("hex")}`);
      }
    };
    walk("");
    return rows.sort().join("\n");
  };
  // install's own record of what it creates, from a real install into a target with no CLAUDE.md.
  const installRecord = (() => {
    let memo: { files: string[]; dirs: string[]; source: string } | null = null;
    return (): { files: string[]; dirs: string[]; source: string } => {
      if (memo !== null) return memo;
      const t = fixtureWithoutClaude();
      expect(runInstall(t, mkTmp()).status).toBe(0);
      const m = readMarkerJson(t);
      memo = { files: fileKeys(fileRecords(m, false)), dirs: dirList(m), source: t };
      return memo;
    };
  })();

  it("file ownership: CLAUDE.md install created is recorded and deleted by uninstall, never left as a 0-byte file (carry #8)", () => {
    const target = fixtureWithoutClaude();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(fileKeys(fileRecords(readMarkerJson(target), false))).toContain("CLAUDE.md");
    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(existsSync(join(target, "CLAUDE.md")), "the CLAUDE.md install created was left behind").toBe(false);
    expect(naming(r.stdout, "removed", "CLAUDE.md").some((l) => /install created it/.test(l)), r.stdout).toBe(true);
  });

  it("file ownership: a CLAUDE.md that was blank before install is kept after uninstall and reported left", () => {
    const target = makeFixture();
    const home = mkTmp();
    writeFileSync(join(target, "CLAUDE.md"), "\n");
    expect(runInstall(target, home).status).toBe(0);
    expect(fileKeys(fileRecords(readMarkerJson(target), false))).not.toContain("CLAUDE.md");
    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(existsSync(join(target, "CLAUDE.md")), "the user's pre-existing blank CLAUDE.md was deleted").toBe(true);
    expect(readFileSync(join(target, "CLAUDE.md"), "utf8")).not.toContain("GSD:grugops-start-here");
    const left = naming(r.stdout, "left", "CLAUDE.md");
    expect(left.length, r.stdout).toBe(1);
    expect(left[0]).toMatch(/there is no record that install created it/);
  });

  it("file ownership: an install ledger with no kit-false file entries removes both blocks, deletes neither created file, and says why", () => {
    const target = fixtureWithoutClaude();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const m = readMarkerJson(target);
    expect(fileKeys(fileRecords(m, false))).toEqual(expect.arrayContaining(["CLAUDE.md", COPILOT])); // non-vacuous
    writeMarkerJson(target, withLedger(m, (l) => l.filter((e) => !(e.kind === "file" && e.kit === false))));
    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const rel of ["CLAUDE.md", COPILOT]) {
      const p = join(target, ...rel.split("/"));
      expect(existsSync(p), `${rel} was deleted without a file entry`).toBe(true);
      const text = readFileSync(p, "utf8");
      expect(isBlank(text), `${rel}: ${JSON.stringify(text)}`).toBe(true);
      const left = naming(r.stdout, "left", rel);
      expect(left.length, `${rel}\n${r.stdout}`).toBe(1);
      expect(left[0]).toMatch(/not in the install ledger as a file/);
    }
  });

  // Plan 33.1-36, category (iii): "an absent record stays absent — a re-install over a legacy marker
  // that creates nothing leaves both ledgers absent" was deleted. The one ledger is always written, so
  // there is no partial ledger whose absence a re-install could keep; the round-2 six-record marker is
  // covered by the class test over RETIRED_RECORDS in install/ledger.test.ts.

  it("file ownership: a malformed file entry is a verify finding on both sides; install writes the ledger back verbatim and uninstall deletes neither created file", () => {
    // A file entry with no content record proves nothing (red-team of plan 33.1-28; the plan-28 bare
    // path), and neither does a bad path, a bad record value or a wrong-typed one. Each replaces the
    // real CLAUDE.md file entry; "x" and null replace the whole ledger.
    const z = `sha256:${"0".repeat(64)}`;
    const MALFORMED: Array<{ entry?: Record<string, unknown>; ledger?: unknown }> = [
      { ledger: "x" },
      { entry: { path: "CLAUDE.md", kind: "file", content: 1, kit: false } },
      { entry: { path: "CLAUDE.md", kind: "file", kit: false } },
      { ledger: null },
      { entry: { path: "../outside", kind: "file", content: z, kit: false } },
      { entry: { path: "CLAUDE.md", kind: "file", content: "sha256:XYZ", kit: false } },
      { entry: { path: "CLAUDE.md", kind: "file", content: z } },
    ];
    for (const bad of MALFORMED) {
      const target = fixtureWithoutClaude();
      const home = mkTmp();
      expect(runInstall(target, home).status).toBe(0);
      const m = readMarkerJson(target);
      const forged =
        "ledger" in bad
          ? { ...m, ledger: bad.ledger }
          : withLedger(m, (l) => [...l.filter((e) => !(e.kind === "file" && e.path === "CLAUDE.md")), bad.entry]);
      writeMarkerJson(target, forged);
      const tag = JSON.stringify(bad);

      const ri = runInstall(target, home);
      expect(ri.status, `${tag}: install ${ri.stdout}`).toBe(3);
      expect(verifyLinesMatching(ri.stdout, /install\.json — the install ledger is malformed/).length, `${tag}\n${ri.stdout}`).toBe(1);
      expect(readMarkerJson(target).ledger, tag).toEqual(forged.ledger);

      const ru = runUninstall(target, home);
      expect(ru.status, `${tag}: uninstall ${ru.stdout}`).toBe(3);
      expect(verifyLinesMatching(ru.stdout, /malformed install ledger/).length, `${tag}\n${ru.stdout}`).toBe(1);
      for (const rel of ["CLAUDE.md", COPILOT]) expect(existsSync(join(target, ...rel.split("/"))), `${tag}: ${rel}`).toBe(true);
    }
  });

  it("file ownership: a created file that is no longer a file loses its file entry at the next install", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(fileKeys(fileRecords(readMarkerJson(target), false))).toContain(COPILOT);
    rmSync(copilotPath(target));
    mkdirSync(copilotPath(target)); // the path now holds a directory, which install refuses (exit 3)
    expect(runInstall(target, home).status).toBe(3);
    expect(fileKeys(fileRecords(readMarkerJson(target), false))).not.toContain(COPILOT);
  });

  it("file ownership: a created Copilot file whose block the user removed, leaving it blank, is kept (this run removed no block)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(fileKeys(fileRecords(readMarkerJson(target), false))).toContain(COPILOT);
    writeFileSync(copilotPath(target), "\n");
    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(existsSync(copilotPath(target)), "a blank file this run removed no block from was deleted").toBe(true);
    expect(readFileSync(copilotPath(target), "utf8")).toBe("\n");
  });

  it("file ownership: a never-installed target is changed by zero bytes — blank sentinel files, byte-identical AGENTS.md and runnables, empty grugops-named directories (carry #2, #7; real and DRY_RUN)", () => {
    const rec = installRecord();
    // install's own record: the sentinel files, AGENTS.md, the four runnables and, since plan 34-04
    // (2026-10-06, D-17), the Pi prompt template `.pi/prompts/grugops.md`. Pinned count: 7 -> 8, the
    // derived list being [".github/copilot-instructions.md", ".pi/prompts/grugops.md", "AGENTS.md",
    // "CLAUDE.md", and the four tools/grugops runnables]. The plant below takes the template's exact bytes.
    // 8 -> 10 on 2026-10-11 (plan 34.1-01, D-08, D-11): install writes the whole-file host entry of each chosen
    // agent, and this record's install chooses every agent (runInstall's withAgentFlags), so
    // `.agents/skills/grugops/SKILL.md` and `.opencode/commands/grugops.md` entered the derived list;
    // the plant takes their exact bytes too.
    // 10 -> 11 on 2026-10-18 (quick task 261018-hs8, Task 1): install writes the launch agent of each chosen agent
    // that has one (HostTool.launchAgent), so `.agents/agents/grugops-orchestrator.md` entered the derived list; the
    // plant takes its exact bytes too.
    // 11 -> 14 on 2026-10-18 (quick task 261018-hs8, Task 2): the launch agents of OpenCode, Copilot CLI and Pi
    // (`.opencode/agents/grugops-orchestrator.md`, `.github/agents/grugops-orchestrator.agent.md`,
    // `.pi/grugops-orchestrator.md`) entered the derived list; Antigravity CLI's joined in Task 1, and Codex CLI has none. The plant takes their bytes too.
    // 14 -> 15 on 2026-10-18 (quick task 261018-hs8, Task 4): install copies the root LICENSE to `tools/grugops/LICENSE`
    // beside the runnables (a fifth RUNNABLES row), so it entered the derived list; the plant takes its exact bytes too.
    // 15 -> 18 on 2026-10-22 (plan 37-13, SPLIT-05): the three state runnables `tools/grugops/state-check.js`,
    // `tools/grugops/trace-render.js` and `tools/grugops/state-roll.js` entered the derived list; the plant takes their bytes too.
    // 18 -> 19 on 2026-10-27, plan 37-40 (D-21, G-37-2): install copies install/runnable-package.json to
    // `tools/grugops/package.json` beside the programs (a ninth RUNNABLES row), so it entered the derived list; the plant
    // takes its exact bytes too.
    // 19 -> 20 on 2026-11-04, plan 41-03 (RUN-05): the host queue tool `tools/grugops/claim.js` entered the derived
    // list; the plant takes its bytes too. Measured by this test's failing run (expected 20).
    // 20 -> 21 on 2026-11-05, plan 41-09 (RUN-05, D-35): the host note writer `tools/grugops/note.js` entered the derived
    // list; the plant takes its bytes too. Measured by this test's failing run (expected 21).
    // 21 -> 22 on 2026-11-25, plan 44-03 (UP-02, D-08): the host upstream reader `tools/grugops/upstream.js` entered the
    // derived list; the plant takes its bytes too. Measured by this test's failing run (expected 22).
    // MOVED 22 -> 153 ON 2026-12-03 BY PLAN 47-14 (D-27): `.gitignore` (plan 47-09's threads rule block, which install
    // creates in an empty target) and the 130 committed host role sub-agent files (26 under each of `.codex/agents/`,
    // `.agents/agents/`, `.opencode/agents/`, `.github/agents/` and `.pi/agents/`) entered the derived list; the plant
    // takes their bytes too. Measured by this test's failing run (expected 153).
    // 153 -> 155 on 2026-12-17, plan 49-07 (BOUND-01, RECOV-02, RECOV-03): `tools/grugops/run-bounded.js` and `tools/grugops/recover.js`
    // entered the derived list; the plant takes their bytes too. Measured by this test's failing run (expected 155).
    expect(rec.files.length, JSON.stringify(rec.files)).toBe(155);
    const grugopsNamedDirs = rec.dirs.filter((d) => d.split("/").pop()!.startsWith("grugops"));
    expect(grugopsNamedDirs.length).toBeGreaterThan(1); // tools/grugops and the skill directories
    const plant = (): string => {
      const t = fixtureWithoutClaude();
      for (const d of grugopsNamedDirs) mkdirSync(join(t, ...d.split("/")), { recursive: true });
      for (const rel of rec.files) {
        const p = join(t, ...rel.split("/"));
        mkdirSync(dirname(p), { recursive: true });
        // A sentinel file (install appends a block to it) is planted blank, the WR-05 shape; every
        // other file with the exact bytes install writes, the minimal-copy-path shape.
        const installed = readFileSync(join(rec.source, ...rel.split("/")));
        writeFileSync(p, installed.toString("utf8").includes("<!-- GSD:grugops-") ? " \n\t\n" : installed);
      }
      // tools/grugops holds the runnables here; an EMPTY grugops-named directory is planted too.
      return t;
    };
    for (const dry of [false, true]) {
      const target = plant();
      const home = mkTmp();
      const before = treeOf(target);
      const r = dry ? runUninstallDry(target, home) : runUninstall(target, home);
      expect(r.status, r.stdout).toBe(0);
      expect(treeOf(target), `${dry ? "DRY_RUN " : ""}uninstall changed a never-installed target\n${r.stdout}`).toBe(before);
      for (const rel of rec.files) {
        expect(naming(r.stdout, dry ? "would-remove" : "removed", rel), `${rel}\n${r.stdout}`).toEqual([]);
      }
    }
  });

  it("file ownership: a never-installed target keeps an AGENTS.md link to the kit source; an installed one's own link is removed", (ctx) => {
    const POSITION = "install/install.test.ts: file ownership AGENTS.md link";
    const neverT = makeFixture();
    const s1 = stageSymlinkOrSkip(join(REPO_ROOT, "AGENTS.md"), join(neverT, "AGENTS.md"), "symlink AGENTS.md (kit source)", POSITION);
    if (s1 !== null) {
      ctx.skip(`W50-T193: ${skipLine(s1, "the never-installed AGENTS.md copy case above")}`);
    }
    const r = runUninstall(neverT, mkTmp());
    expect(r.status, r.stdout).toBe(0);
    expect(lstatSync(join(neverT, "AGENTS.md"), { throwIfNoEntry: false })?.isSymbolicLink(), "a never-installed target's AGENTS.md link was removed").toBe(true);
    expect(naming(r.stdout, "left", "AGENTS.md").some((l) => /there is no install marker/.test(l)), r.stdout).toBe(true);

    const installedT = makeFixture();
    const home = mkTmp();
    // Red-team of plan 33.1-28: the record says what install made. A --symlink install links
    // AGENTS.md and records the link's target; its uninstall removes that link.
    expect(runInstall(installedT, home, "--symlink").status).toBe(0);
    expect(lstatSync(join(installedT, "AGENTS.md")).isSymbolicLink(), "PREMISE: the --symlink install linked AGENTS.md").toBe(true);
    expect(fileRecords(readMarkerJson(installedT), false)["AGENTS.md"]).toBe(`link:${join(REPO_ROOT, "AGENTS.md")}`);
    expect(runUninstall(installedT, home).status).toBe(0);
    expect(lstatSync(join(installedT, "AGENTS.md"), { throwIfNoEntry: false }), "install's own AGENTS.md link was not removed").toBeUndefined();
  });

  it("file ownership: a CLAUDE.md whose grugops open marker has no close marker is left byte-identical and reported (carry #5, real and DRY_RUN)", () => {
    for (const dry of [false, true]) {
      const target = makeFixture();
      const home = mkTmp();
      expect(runInstall(target, home).status).toBe(0);
      // The user deleted the close marker by hand: an open marker with no close, then user lines and
      // trailing blank lines, which must all survive.
      const claude = join(target, "CLAUDE.md");
      const edited = readFileSync(claude, "utf8").replace("<!-- GSD:grugops-start-here-end -->\n", "") + "User line after the block.\n\n\n";
      writeFileSync(claude, edited);
      const r = dry ? runUninstallDry(target, home) : runUninstall(target, home);
      expect(r.status, r.stdout).toBe(0);
      expect(readFileSync(claude, "utf8"), `${dry ? "DRY_RUN " : ""}uninstall rewrote an unterminated block`).toBe(edited);
      expect(naming(r.stdout, dry ? "would-remove" : "removed", "CLAUDE.md start-here pointer"), r.stdout).toEqual([]);
      const left = naming(r.stdout, "left", "CLAUDE.md start-here pointer");
      expect(left.length, r.stdout).toBe(1);
      // Red-team B1 of plan 33.1-33: one true reason for every way a block stops matching the record.
      expect(left[0]).toMatch(/no longer matches the block install recorded appending/);
    }
  });

  it("file ownership (IN-01): a directory left for want of a ledger entry says there is no record, never 'install did not create it'; tools/ is left even when recorded", () => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".gemini")); // the user's own, empty before install
    expect(runInstall(target, home).status).toBe(0);
    expect(dirList(readMarkerJson(target))).toContain("tools");
    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(existsSync(join(target, ".gemini"))).toBe(true);
    const gemini = linesUnder(r.stdout, "left").filter((l) => lineNamesPath(l, join(target, ".gemini")));
    expect(gemini.length, r.stdout).toBe(1);
    expect(gemini[0]).toMatch(/there is no record that install created it/);
    expect(r.stdout).not.toMatch(/install did not create it/);
    const tools = linesUnder(r.stdout, "left").filter((l) => l.startsWith("tools/ (grugops owns tools/grugops/ only"));
    expect(tools.length, r.stdout).toBe(1);
    expect(tools[0]).toMatch(/even when the install marker records that install created it/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// GEMINI SETTINGS OWNERSHIP (Gap B, re-review CR-03, plan 33.1-29; brief DC-2; red-team carry #1).
//
// Uninstall used to edit or delete `.gemini/settings.json` by substring presence and shape: any file
// holding the text "AGENTS.md" anywhere was parsed and its context.fileName rewritten, and a file of
// the shape CLAUDE.md itself recommends was deleted outright, in a repository grugops was never
// installed into. Install now records what it did to the file in the `gemini` entry of the install
// ledger, and uninstall reverses only that. A file with no record is left untouched and reported.
// Every pre-existing file in the round-trip cases is written as JSON.stringify(v, null, 2) + "\n",
// the installer's own formatting, so the round trip is compared as raw bytes.
// ─────────────────────────────────────────────────────────────────────────────────────────────
describe("Gemini settings ownership (Gap B, CR-03, plan 33.1-29)", () => {
  const GEM = ".gemini/settings.json";
  const gemPath = (t: string): string => join(t, ".gemini", "settings.json");
  const markerPathOf = (t: string): string => join(t, ".grugops", "install.json");
  const readMarkerJson = (t: string): Record<string, unknown> => JSON.parse(readFileSync(markerPathOf(t), "utf8"));
  const asInstaller = (v: unknown): string => JSON.stringify(v, null, 2) + "\n";
  const plant = (t: string, text: string): Buffer => {
    mkdirSync(join(t, ".gemini"), { recursive: true });
    writeFileSync(gemPath(t), text);
    return readFileSync(gemPath(t));
  };
  const linesUnder = (stdout: string, label: string): string[] =>
    stdout
      .split("\n")
      .map((l) => /^ {2}(\S+)\s+(.+)$/.exec(l))
      .filter((m): m is RegExpExecArray => m !== null && m[1] === label)
      .map((m) => m[2]);
  const naming = (stdout: string, label: string): string[] =>
    linesUnder(stdout, label).filter((l) => l === GEM || l.startsWith(`${GEM} `) || l.startsWith(`${GEM}:`));
  const runUninstallDry = (target: string, home: string): { status: number | null; stdout: string; stderr: string } => {
    const r = spawnSync("node", [UNINSTALL_JS], {
      encoding: "utf8",
      env: { ...process.env, DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
  };
  const RECOMMENDED = { context: { fileName: ["AGENTS.md", "GEMINI.md"] } };

  // The never-installed bodies: the shape CLAUDE.md recommends, the review's string fileName with a
  // note naming AGENTS.md, the red-team's user fileName with "see AGENTS.md" elsewhere, a user's own
  // AGENTS.md entry beside a key, and a file that does not parse.
  const NEVER_INSTALLED: ReadonlyArray<{ readonly name: string; readonly body: string }> = [
    { name: "the recommended shape (compact)", body: JSON.stringify(RECOMMENDED) + "\n" },
    { name: "the recommended shape (installer formatting)", body: asInstaller(RECOMMENDED) },
    { name: "a string fileName with a note naming AGENTS.md", body: '{"context":{"fileName":"GEMINI.md"},"notes":"we also keep AGENTS.md"}\n' },
    { name: "the user's own fileName, with see AGENTS.md elsewhere", body: '{"context":{"fileName":"CONTEXT.md"},"help":"see AGENTS.md"}\n' },
    { name: "the user's own AGENTS.md entry beside a key", body: asInstaller({ context: { fileName: ["AGENTS.md"] }, theme: "dark" }) },
    { name: "a file that does not parse", body: "{not json" },
  ];
  for (const c of NEVER_INSTALLED) {
    it(`Gemini settings ownership: never-installed target, ${c.name}: real and DRY_RUN uninstall leave it byte-identical with a left line and no removed line`, () => {
      const home = mkTmp();
      for (const dry of [false, true]) {
        const target = makeFixture();
        const before = plant(target, c.body);
        expect(existsSync(markerPathOf(target)), "PREMISE: the target was never installed into").toBe(false);
        const r = dry ? runUninstallDry(target, home) : runUninstall(target, home);
        const what = `${dry ? "DRY_RUN " : ""}uninstall`;
        expect(r.status, `${what}\n${r.stdout}${r.stderr}`).toBe(0);
        expect(existsSync(gemPath(target)), `${what}: the user's settings file was deleted\n${r.stdout}`).toBe(true);
        expect(readFileSync(gemPath(target)).equals(before), `${what}: the user's settings file changed\n${r.stdout}`).toBe(true);
        expect(naming(r.stdout, "left").length, `${what}: no left line names ${GEM}\n${r.stdout}`).toBe(1);
        expect(naming(r.stdout, "left")[0]).toMatch(/no install marker/);
        for (const label of ["removed", "would-remove", "would-edit"]) {
          expect(naming(r.stdout, label), `${what}: a ${label} line names ${GEM}`).toEqual([]);
        }
      }
    });
  }

  // ── Phase 34.1 D-12: install no longer reads, creates or edits the file ──
  // The rows that asserted what INSTALL did to `.gemini/settings.json` (created it, merged into six shapes, recorded
  // an already-listed or refused claim, refused bad shapes and an unreadable marker, superseded, reset or carried a
  // claim, refused a hard link) were deleted with the merge. The rows about what UNINSTALL does with a recorded gemini
  // entry are kept, seeded from the legacy fixture (ledger.test-support.ts plantLegacyGemini), because no install run
  // can produce that state now. A fresh install creates no `.gemini/` (install/uninstall-removal.test.ts holds it).
  const writeMarkerJson = (t: string, m: Record<string, unknown>): void =>
    writeFileSync(markerPathOf(t), JSON.stringify(m, null, 2) + "\n");
  const gemBytes = (t: string): Buffer => readFileSync(gemPath(t));
  const install = (t: string, home: string): void => {
    const r = runInstall(t, home);
    expect(r.status, `install: exit ${r.status}\n${r.stdout}${r.stderr}`).toBe(0);
  };
  // The labels a run printed for the settings file, in order.
  const gemLabels = (stdout: string): string[] =>
    stdout
      .split("\n")
      .map((l) => /^ {2}(\S+)\s+(.+)$/.exec(l))
      .filter((m): m is RegExpExecArray => m !== null && (m[2] === GEM || m[2].startsWith(`${GEM} `) || m[2].startsWith(`${GEM}:`)))
      .map((m) => m[1]);
  // Uninstall twice over the same tree: DRY_RUN first (it must change nothing, and name would-edit or
  // would-remove exactly where the real run edits or removes), then the real run, which is returned.
  const uninstallBoth = (t: string, home: string): { status: number | null; stdout: string; stderr: string } => {
    const pre = snapshot(t);
    const dry = runUninstallDry(t, home);
    expect(snapshot(t), `DRY_RUN changed the tree\n${dry.stdout}`).toBe(pre);
    const r = runUninstall(t, home);
    expect(dry.status, `DRY_RUN exit ${dry.status}, real exit ${r.status}\n${dry.stdout}`).toBe(r.status);
    const want = gemLabels(r.stdout).map((l) => (l === "removed" ? (existsSync(gemPath(t)) ? "would-edit" : "would-remove") : l));
    expect(gemLabels(dry.stdout), `the preview decided differently from the real run\nDRY:\n${dry.stdout}\nREAL:\n${r.stdout}`).toEqual(want);
    return r;
  };
  /** An installed target holding the legacy state `shape` (the file and its gemini entry an earlier install wrote). */
  const legacy = (shape: "created" | "merged"): { target: string; home: string } => {
    const target = makeFixture();
    const home = mkTmp();
    install(target, home);
    expect(existsSync(join(target, ".gemini")), "PREMISE: install created no .gemini/ (D-12)").toBe(false);
    plantLegacyGemini(target, shape);
    return { target, home };
  };

  it("Gemini settings ownership: a legacy created file (unchanged) is deleted by uninstall, and then .gemini/ (re-seeded, D-12)", () => {
    const { target, home } = legacy("created");
    expect(gemBytes(target).toString("utf8")).toBe(asInstaller(RECOMMENDED));
    const r = uninstallBoth(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(existsSync(gemPath(target)), "the settings file install created was not removed").toBe(false);
    const removed = naming(r.stdout, "removed");
    expect(removed.length, r.stdout).toBe(1);
    expect(removed[0]).toMatch(/install created it and it is unchanged/);
    expect(existsSync(join(target, ".gemini")), ".gemini/ (install created it) was not removed").toBe(false);
  });

  it("Gemini settings ownership: the marker keys end with the one ledger (plan 33.1-36); a re-install over a legacy entry leaves the marker and the settings file byte-identical (re-seeded, D-12)", () => {
    const { target, home } = legacy("created");
    expect(Object.keys(readMarkerJson(target))).toEqual(MARKER_KEY_ORDER);
    const g1 = readFileSync(gemPath(target));
    install(target, home);
    const m1 = readFileSync(markerPathOf(target));
    expect(Object.keys(readMarkerJson(target))).toEqual(MARKER_KEY_ORDER);
    install(target, home);
    expect(readFileSync(markerPathOf(target)).equals(m1), "a second install changed the marker").toBe(true);
    expect(readFileSync(gemPath(target)).equals(g1), "a re-install changed the settings file").toBe(true);
  });

  it("Gemini settings ownership: a legacy merged entry — uninstall (real and DRY_RUN) removes only the AGENTS.md entry it records (re-seeded, D-12)", () => {
    const { target, home } = legacy("merged");
    const r = uninstallBoth(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(gemBytes(target).toString("utf8")).toBe(LEGACY_MERGED_BEFORE);
    expect(naming(r.stdout, "removed").some((l) => /AGENTS\.md entry/.test(l) && /recorded in the install ledger/.test(l)), r.stdout).toBe(true);
  });

  // Plan 33.1-39, review WR-03: the list install wrote into a file it created is install's whole, so with the
  // record holding, uninstall removes `context` (nothing else is in it) and keeps the user's key. It used to
  // remove only the AGENTS.md element and leave install's own `"fileName": ["GEMINI.md"]`.
  it("Gemini settings ownership: created by install, then the user adds a key — uninstall removes the context install wrote and keeps the file with the user's key", () => {
    const { target, home } = legacy("created");
    writeFileSync(gemPath(target), asInstaller({ ...RECOMMENDED, theme: "dark" }));
    const r = uninstallBoth(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(JSON.parse(gemBytes(target).toString("utf8"))).toEqual({ theme: "dark" });
  });

  it("Gemini settings ownership: created by install, then the user removes GEMINI.md — context.fileName no longer holds the record, so uninstall leaves the file byte-identical (red-team B1 of plan 33.1-29)", () => {
    const { target, home } = legacy("created");
    const users = plant(target, asInstaller({ context: { fileName: ["AGENTS.md"] } }));
    const r = uninstallBoth(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(gemBytes(target).equals(users), r.stdout).toBe(true);
    expect(naming(r.stdout, "left").some((l) => /not the list install recorded/.test(l) && /by hand/.test(l)), r.stdout).toBe(true);
  });

  it("Gemini settings ownership: created by install, then the user writes invalid JSON — uninstall exits 3 with a verify and the file byte-identical", () => {
    const { target, home } = legacy("created");
    writeFileSync(gemPath(target), "{not json");
    const r = uninstallBoth(target, home);
    expect(r.status, r.stdout).toBe(3);
    expect(linesUnder(r.stdout, "verify").filter((l) => l.includes(GEM)).length, r.stdout).toBe(1);
    expect(naming(r.stdout, "removed"), r.stdout).toEqual([]);
    expect(gemBytes(target).toString("utf8")).toBe("{not json");
  });

  it("Gemini settings ownership: a recorded append whose fileName the user turned back into a string is left byte-identical", () => {
    const { target, home } = legacy("merged");
    const edited = plant(target, asInstaller({ context: { fileName: "GEMINI.md" } }));
    const r = uninstallBoth(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(gemBytes(target).equals(edited), r.stdout).toBe(true);
    // Red-team B1 of plan 33.1-29: the fileName is not the list install recorded, and it does not list
    // AGENTS.md, so there is nothing to remove.
    expect(naming(r.stdout, "skipped").some((l) => /no longer lists AGENTS\.md/.test(l)), r.stdout).toBe(true);
  });

  it("Gemini settings ownership: two AGENTS.md entries (the user's own added) — the list is not the one install recorded, so uninstall leaves it byte-identical (red-team B1 of plan 33.1-29)", () => {
    const { target, home } = legacy("merged");
    const users = plant(target, asInstaller({ context: { fileName: ["AGENTS.md", "GEMINI.md", "AGENTS.md"] } }));
    const r = uninstallBoth(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(gemBytes(target).equals(users), r.stdout).toBe(true);
  });

  it("Gemini settings ownership: a user's settings file and a ledger with no gemini entry — a re-install writes no entry, and uninstall leaves the file byte-identical with the no-record line, exit 0 (re-seeded, D-12)", () => {
    const target = makeFixture();
    const home = mkTmp();
    const before = plant(target, asInstaller({ theme: "dark" }));
    install(target, home);
    install(target, home);
    expect(geminiRecord(readMarkerJson(target)), "an install wrote a gemini entry").toBeUndefined();
    expect(gemBytes(target).equals(before), "install changed the user's settings file").toBe(true);
    const r = uninstallBoth(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(gemBytes(target).equals(before)).toBe(true);
    expect(naming(r.stdout, "left").some((l) => /the install ledger has no gemini entry/.test(l) && /remove that entry by hand/.test(l)), r.stdout).toBe(true);
    expect(r.stdout).not.toMatch(/install did not add/);
  });

  const MALFORMED: ReadonlyArray<{ readonly name: string; readonly value: unknown }> = [
    { name: "a string", value: "x" },
    { name: "an empty object", value: {} },
    { name: "createdFile alone", value: { createdFile: true } },
    { name: "createdFile without addedEntry", value: { createdFile: true, addedEntry: false, fileNameContent: null, fileContent: `sha256:${"0".repeat(64)}` } },
    { name: "addedEntry without its shape", value: { createdFile: false, addedEntry: true, fileNameContent: `sha256:${"0".repeat(64)}` } },
    { name: "an extra key", value: { createdFile: false, addedEntry: false, noEntryReason: "reset", fileNameContent: null, extra: 1 } },
    // Red-team B2 of plan 33.1-29: a record that claims nothing says why; without the reason, or with
    // one outside the four, or with a reason beside a claimed entry, it is malformed (fail closed).
    { name: "no noEntryReason", value: { createdFile: false, addedEntry: false, fileNameContent: null } },
    { name: "a bad noEntryReason", value: { createdFile: false, addedEntry: false, noEntryReason: "maybe", fileNameContent: null } },
    {
      name: "a noEntryReason beside a claimed entry",
      value: { createdFile: false, addedEntry: true, createdContext: false, fileNameBefore: "array", noEntryReason: "reset", fileNameContent: `sha256:${"0".repeat(64)}` },
    },
    { name: "no fileNameContent", value: { createdFile: false, addedEntry: false } },
    { name: "a bad fileNameBefore", value: { createdFile: false, addedEntry: true, createdContext: false, fileNameBefore: "object", fileNameContent: `sha256:${"0".repeat(64)}` } },
  ];
  for (const c of MALFORMED) {
    it(`Gemini settings ownership: a malformed gemini entry (${c.name}) is one verify on uninstall, which edits nothing; install leaves the file alone and writes the ledger back as found`, () => {
      // The malformed value becomes the gemini entry's fields (an object), or the entry itself (a string).
      const forge = (m: Record<string, unknown>): Record<string, unknown> =>
        withLedger(m, (l) => [
          ...l.filter((e) => e.kind !== "gemini"),
          typeof c.value === "object" && c.value !== null ? { path: GEM, kind: "gemini", ...(c.value as object) } : c.value,
        ]);
      const target = makeFixture();
      const home = mkTmp();
      const before = plant(target, asInstaller({ theme: "dark" }));
      install(target, home);
      writeMarkerJson(target, forge(readMarkerJson(target)));
      const r = uninstallBoth(target, home);
      expect(r.status, r.stdout).toBe(3);
      expect(linesUnder(r.stdout, "verify").filter((l) => /malformed install ledger/.test(l)).length, r.stdout).toBe(1);
      expect(gemBytes(target).equals(before), r.stdout).toBe(true);

      // Install over the same kind of marker: the settings file is not touched (D-12), and the malformed ledger is
      // written back as found (WR-05's rule), with a counted verify (writeAskRules reports the malformed ledger).
      const t2 = makeFixture();
      const pre = plant(t2, asInstaller({ theme: "light" }));
      install(t2, home);
      const forged = forge(readMarkerJson(t2));
      writeMarkerJson(t2, forged);
      const i = runInstall(t2, home);
      expect(i.status, i.stdout).toBe(3);
      expect(linesUnder(i.stdout, "verify").length, i.stdout).toBeGreaterThanOrEqual(1);
      expect(gemLabels(i.stdout), `install printed a line about ${GEM}`).toEqual([]);
      expect(gemBytes(t2).equals(pre), "install changed the settings file").toBe(true);
      expect(readMarkerJson(t2).ledger).toEqual(forged.ledger);
    });
  }
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// ONE ASK-RULE LEDGER READER FOR BOTH BINARIES (plan 33.1-21, WR-05 and IN-02 / D-18).
//
// WR-05: install used to read a malformed or unreadable ledger as "no previous install", relabel
// every grugops rule as the user's own and overwrite the ledger with an empty one, while uninstall
// refused on the same input. Both now read through install/install-marker.ts and both fail closed.
// IN-02: uninstall removes one occurrence per ledger rule, so a later copy the user added stays.
// ─────────────────────────────────────────────────────────────────────────────────────────────
describe("ask rules: one ledger reader, fail closed on both sides (WR-05, IN-02, plan 33.1-21)", () => {
  const markerPathOf = (t: string): string => join(t, ".grugops", "install.json");
  const verifyLines = (stdout: string): string[] => stdout.split("\n").filter((l) => /^ {2}verify\s/.test(l));

  // Reshaped 2026-10-17 by plan 34.1-59 Task 3 (D-45, D-46): over a malformed install ledger install now refuses before
  // any write (installRefusal), so writeAskRules' verify (`.claude/settings.json — the install ledger ... malformed`) is
  // not reached; the one verify is the refusal's about .grugops/install.json, in writeMarker's cause wording. WR-05's
  // rule holds unchanged: no rule added, none relabelled, the settings file and the ledger byte for byte as before.
  it("ask rules WR-05: a malformed ledger makes install refuse before any write with one verify about the marker, add no rule, relabel none, and leave the field verbatim", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    // A malformed ask-rules entry (createdAsk missing) makes the one install ledger malformed.
    const marker = withLedger(JSON.parse(readFileSync(markerPathOf(target), "utf8")), (l) => {
      for (const e of l) if (e.kind === "ask-rules") delete (e as RawEntry).createdAsk;
    });
    const malformed = marker.ledger;
    writeFileSync(markerPathOf(target), JSON.stringify(marker, null, 2) + "\n");
    const settingsPre = readFileSync(settingsFile(target));

    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(3);
    expect(verifyLines(r.stdout).filter((l) => /\.grugops\/install\.json — the install ledger is malformed \(/.test(l) && /so nothing was installed/.test(l)).length, r.stdout).toBe(1);
    expect(verifyLines(r.stdout).filter((l) => /\.claude\/settings\.json/.test(l)).length, r.stdout).toBe(0);
    expect(r.stdout).not.toContain("kept as the user's own rule");
    expect(readFileSync(settingsFile(target)).equals(settingsPre)).toBe(true);
    expect(JSON.parse(readFileSync(markerPathOf(target), "utf8")).ledger).toEqual(malformed);

    // Uninstall's fail-closed refusal: the one verify for the malformed ledger, and no ask rule removed.
    const u = runUninstall(target, home);
    expect(u.status, u.stdout).toBe(3);
    expect(u.stdout).toMatch(/verify\s+\.grugops\/install\.json holds a malformed install ledger/);
    expect(u.stdout).toMatch(/left\s+\.claude\/settings\.json ask rules \(the install ledger could not be used/);
    expect(readFileSync(settingsFile(target)).equals(settingsPre)).toBe(true);
  });

  it("ask rules WR-05: an unreadable marker makes install report verify, add no rule, and leave the marker byte-identical", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    writeFileSync(markerPathOf(target), "{not json");
    const settingsPre = readFileSync(settingsFile(target));

    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(3);
    expect(verifyLines(r.stdout).filter((l) => /install\.json/.test(l) && /could not be read/.test(l)).length).toBeGreaterThan(0);
    expect(r.stdout).not.toContain("kept as the user's own rule");
    expect(readFileSync(markerPathOf(target), "utf8")).toBe("{not json");
    expect(readFileSync(settingsFile(target)).equals(settingsPre)).toBe(true);
  });

  // Red-team B1 of plan 33.1-34: a malformed ledger is now a FAIL (exit 1) naming it, counted once;
  // the ask-rule section adds an info line saying the rules were not checked.
  it("ask rules --check: a malformed ledger is a FAIL naming the malformed ledger, not 'predates'", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const marker = withLedger(JSON.parse(readFileSync(markerPathOf(target), "utf8")), (l) => {
      for (const e of l) if (e.kind === "ask-rules") (e as RawEntry).added = "not-an-array";
    });
    writeFileSync(markerPathOf(target), JSON.stringify(marker, null, 2) + "\n");
    const doc = spawnSync("node", [INSTALL_JS, "--check"], {
      encoding: "utf8",
      env: { ...process.env, GRUGOPS_HOME: home, TARGET: target, GRUGOPS_SRC: REPO_ROOT },
    });
    expect(doc.status, doc.stdout).toBe(1);
    expect(doc.stdout).toMatch(/FAIL\s+.*malformed install ledger \(entry \d+: added is not a list of strings\)/);
    expect(doc.stdout).toMatch(/info\s+.*install ledger.*malformed/);
    expect(doc.stdout).not.toContain("predates the Claude Code ask rules");
    expect(doc.stdout).not.toContain("ask rule present:");
  });

  it("ask rules IN-02: uninstall removes one copy per ledger rule, so a later copy the user added stays and is reported", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const rule = readAskLedger(target).added[0];
    const json = JSON.parse(readFileSync(settingsFile(target), "utf8"));
    json.permissions.ask.push(rule);
    writeFileSync(settingsFile(target), JSON.stringify(json, null, 2) + "\n");

    const r = runUninstall(target, home);
    expect(r.status, r.stdout).toBe(0);
    expect(existsSync(settingsFile(target)), "the settings file holding the user's copy was deleted").toBe(true);
    expect(readAsk(target).filter((x) => x === rule)).toEqual([rule]);
    expect(readAsk(target)).toEqual([rule]);
    const esc = rule.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    expect(r.stdout).toMatch(new RegExp(`left\\s+${esc} \\(.*the user's own copy`));
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// DC-3 (brief 33.1-GAP-PLANNING-BRIEF.md §1): an unbounded read of a user-controlled path, plan
// 33.1-26. install/user-file.ts readUserFile is the one reader of a user path in install.js. Its own
// cases drive the COMMITTED install/user-file.js in a CHILD process with a timeout, so a regression
// that blocks (a FIFO read, a /dev/zero read) fails the case instead of hanging the test runner.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

const USER_FILE_JS = join(import.meta.dirname, "user-file.js");

interface ChildRead {
  readonly timedOut: boolean;
  readonly status: number | null;
  readonly stderr: string;
  /** The helper's result, with `bytes` replaced by its length so it survives JSON. */
  readonly result: { state?: string; kind?: string; size?: number; code?: string; text?: string; bytes?: number } | null;
}

/** `preload`, when given, is a module file node loads before the script (plan 50-22). */
function readUserFileInChild(path: string, maxBytes?: number, preload?: string): ChildRead {
  const script =
    `import(${JSON.stringify(pathToFileURL(USER_FILE_JS).href)}).then((m) => {` +
    `const a = process.argv[2];` +
    `const r = a === "" ? m.readUserFile(process.argv[1]) : m.readUserFile(process.argv[1], Number(a));` +
    `const o = { ...r };` +
    `if (o.bytes !== undefined) o.bytes = o.bytes.length;` +
    `process.stdout.write(JSON.stringify(o));` +
    `});`;
  const nodeArgs = preload === undefined ? [] : ["--import", pathToFileURL(preload).href];
  const r = spawnSync("node", [...nodeArgs, "--input-type=module", "-e", script, path, maxBytes === undefined ? "" : String(maxBytes)], {
    encoding: "utf8",
    timeout: 10_000,
  });
  let result: ChildRead["result"] = null;
  try {
    result = JSON.parse(r.stdout ?? "");
  } catch {
    result = null;
  }
  return { timedOut: r.error !== undefined || r.signal !== null, status: r.status, stderr: r.stderr ?? "", result };
}

/**
 * A preload that stages the file ids readUserFile sees (plan 50-22, W50-T269): a stat of `at`, spelled as the case
 * spells it, answers `pathId`, and a stat of any descriptor answers `openedId`. The id is set on the real result, as a bigint when the caller asked for one, else as
 * the plain number of the same id. Everything else, errors included, is left alone, so the product has no test switch.
 */
function stagedFileIds(at: string, pathId: bigint, openedId: bigint): string {
  const preload = join(mkTmp(), "staged-file-ids.mjs");
  writeFileSync(
    preload,
    `import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
const at = ${JSON.stringify(at)};
const { statSync, fstatSync } = fs;
const withId = (st, id, options) => {
  if (st !== undefined) st.ino = options?.bigint === true ? id : Number(id);
  return st;
};
fs.statSync = (path, options) => {
  const st = statSync(path, options);
  return path === at ? withId(st, ${pathId}n, options) : st;
};
fs.fstatSync = (fd, options) => withId(fstatSync(fd, options), ${openedId}n, options);
syncBuiltinESMExports();
`,
  );
  return preload;
}

// A writer blocked in open(2) on a FIFO until some reader opens it. The helper must decide the type
// BEFORE opening (red-team B2 of plan 33.1-25): opening a FIFO to read, even non-blocking, releases
// this writer, so a writer that has exited after the read is proof the path was opened.
function startBlockedFifoWriter(fifo: string): ChildProcess {
  return spawn("node", ["-e", "require('node:fs').writeFileSync(process.argv[1], 'x')", fifo], { stdio: "ignore" });
}
const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const stillRunning = (c: ChildProcess): boolean => c.exitCode === null && c.signalCode === null;

describe("readUserFile: the one bounded reader of a user path (DC-3, plan 33.1-26)", () => {
  // Red-team of plan 33.1-26: `absent` means nothing is at the path. A path under a regular file
  // (ENOTDIR) and a dangling symlink both name SOMETHING, and a caller that read either as absent
  // wrote through it (the dangling link) or crashed on the write (ENOTDIR).
  it("readUserFile: an absent path is `absent`; a path under a regular file and a dangling symlink are not", (ctx) => {
    const d = mkTmp();
    expect(readUserFileInChild(join(d, "nope")).result).toEqual({ state: "absent" });
    writeFileSync(join(d, "file"), "x");
    expect(readUserFileInChild(join(d, "file", "under")).result).toEqual({ state: "unreadable", code: "ENOTDIR" });
    const skip = stageSymlinkOrSkip(join(d, "missing-target"), join(d, "dangling"), "dangling symlink", "readUserFile case");
    if (skip !== null) {
      ctx.skip(`W50-T193: ${skipLine(skip, "the absent-path assertion above")}`);
    }
    expect(readUserFileInChild(join(d, "dangling")).result).toEqual({ state: "not-regular", kind: "dangling symbolic link" });
  });

  it("readUserFile: a regular file, and a symlink to one, are `ok` with their bytes and text", (ctx) => {
    const d = mkTmp();
    writeFileSync(join(d, "f.md"), "hello — grug\n");
    // `mode` since red-team L1 of plan 33.1-34: the permission bits a file record is compared with.
    const want = { state: "ok", text: "hello — grug\n", bytes: Buffer.byteLength("hello — grug\n"), mode: statSync(join(d, "f.md")).mode & 0o7777 };
    expect(readUserFileInChild(join(d, "f.md")).result).toEqual(want);
    const skip = stageSymlinkOrSkip(join(d, "f.md"), join(d, "link.md"), "symlink to a regular file", "readUserFile case");
    if (skip !== null) {
      ctx.skip(`W50-T193: ${skipLine(skip, "the regular-file assertion above")}`);
    }
    expect(readUserFileInChild(join(d, "link.md")).result).toEqual(want);
  });

  it("readUserFile: a directory is `not-regular` (directory)", () => {
    const d = mkTmp();
    mkdirSync(join(d, "dir"));
    expect(readUserFileInChild(join(d, "dir")).result).toEqual({ state: "not-regular", kind: "directory" });
  });

  it("readUserFile: a FIFO is `not-regular` (fifo) without blocking", (ctx) => {
    const d = mkTmp();
    const fifo = join(d, "fifo");
    const skip = stageShapeOrSkip("FIFO", fifo, "readUserFile case");
    if (skip !== null) {
      ctx.skip(`W50-T193: ${skipLine(skip, "the directory case above")}`);
    }
    const r = readUserFileInChild(fifo);
    expect(r.timedOut, "readUserFile blocked on a FIFO").toBe(false);
    expect(r.result).toEqual({ state: "not-regular", kind: "fifo" });
  });

  it("readUserFile: a FIFO with a writer blocked on it is never opened, so the writer stays blocked", async (ctx) => {
    const d = mkTmp();
    const fifo = join(d, "fifo");
    const skip = stageShapeOrSkip("FIFO", fifo, "readUserFile case");
    if (skip !== null) {
      ctx.skip(`W50-T193: ${skipLine(skip, "the directory case above")}`);
    }
    const writer = startBlockedFifoWriter(fifo);
    try {
      await pause(400);
      expect(stillRunning(writer), "the writer did not block (premise)").toBe(true);
      const r = readUserFileInChild(fifo);
      expect(r.result).toEqual({ state: "not-regular", kind: "fifo" });
      await pause(400);
      expect(stillRunning(writer), "readUserFile opened the FIFO: the blocked writer was released").toBe(true);
    } finally {
      writer.kill("SIGKILL");
    }
  });

  it("readUserFile: a character device, directly and through a symlink to /dev/zero, is `not-regular`", (ctx) => {
    // W50-T197 (Phase 50, D-05): the case needs character devices at /dev/null and /dev/zero. Windows has neither (the
    // paths name missing files on the current drive), so there it is a real skip, measured, never a pass.
    const noDevice = ["/dev/null", "/dev/zero"].filter((p) => !(statSync(p, { throwIfNoEntry: false })?.isCharacterDevice() ?? false));
    if (noDevice.length > 0) ctx.skip(`W50-T197: readUserFile character-device case: no character device at ${noDevice.join(" or ")} on this host`);
    expect(readUserFileInChild("/dev/null").result).toEqual({ state: "not-regular", kind: "character device" });
    const d = mkTmp();
    const skip = stageSymlinkOrSkip("/dev/zero", join(d, "zero"), "symlink to /dev/zero", "readUserFile case");
    if (skip !== null) {
      ctx.skip(`W50-T193: ${skipLine(skip, "the /dev/null assertion above")}`);
    }
    const r = readUserFileInChild(join(d, "zero"));
    expect(r.timedOut, "readUserFile read /dev/zero without end").toBe(false);
    expect(r.result).toEqual({ state: "not-regular", kind: "character device" });
  });

  it("readUserFile: a symlink loop is `unreadable` (ELOOP)", (ctx) => {
    const d = mkTmp();
    const a = stageSymlinkOrSkip(join(d, "b"), join(d, "a"), "symlink loop", "readUserFile case");
    const b = a === null ? stageSymlinkOrSkip(join(d, "a"), join(d, "b"), "symlink loop", "readUserFile case") : a;
    if (b !== null) {
      ctx.skip(`W50-T193: ${skipLine(b, "the dangling-symlink case above")}`);
    }
    expect(readUserFileInChild(join(d, "a")).result).toEqual({ state: "unreadable", code: "ELOOP" });
  });

  it("readUserFile: a unix socket is `not-regular` (socket)", async (ctx) => {
    // W50-T198 (Phase 50, D-05): on Windows node:net binds a listening path as a named pipe, which must be named under
    // the pipe namespace (node:net, IPC support), so no socket can sit at a filesystem path there. A real skip.
    if (process.platform === "win32") ctx.skip("W50-T198: readUserFile socket case: Windows binds a listening path as a named pipe, so no socket sits at a filesystem path");
    const d = mkTmp();
    const at = join(d, "sock");
    const server = createServer();
    await new Promise<void>((res) => server.listen(at, () => res()));
    try {
      expect(readUserFileInChild(at).result).toEqual({ state: "not-regular", kind: "socket" });
    } finally {
      await new Promise<void>((res) => server.close(() => res()));
    }
  });

  it("readUserFile: a file above the size bound is `too-large`, and one at the bound is `ok`", () => {
    const d = mkTmp();
    writeFileSync(join(d, "big"), "y".repeat(100));
    expect(readUserFileInChild(join(d, "big"), 99).result).toEqual({ state: "too-large", size: 100 });
    expect(readUserFileInChild(join(d, "big"), 100).result).toEqual({ state: "ok", text: "y".repeat(100), bytes: 100, mode: statSync(join(d, "big")).mode & 0o7777 });
  });

  it("readUserFile: an empty file is `ok` with no bytes", () => {
    const at = join(mkTmp(), "empty");
    writeFileSync(at, "");
    expect(readUserFileInChild(at).result).toEqual({ state: "ok", text: "", bytes: 0, mode: statSync(at).mode & 0o7777 });
  });

  // Phase 50, plan 50-22 (W50-T269): a Windows file id has 64 bits and a plain number is exact only to 2^53, so ids read
  // as plain numbers can make a swapped file look like the one the path named.
  it("readUserFile: a file swapped for one whose id rounds to the same number is CHANGED (W50-T269)", () => {
    const [first, second] = [2n ** 60n, 2n ** 60n + 1n];
    expect(Number(first), "PREMISE: one plain number").toBe(Number(second));
    const at = join(mkTmp(), "f.md");
    writeFileSync(at, "kept\n");
    const ok = { state: "ok", text: "kept\n", bytes: 5, mode: statSync(at).mode & 0o7777 };
    expect(readUserFileInChild(at, undefined, stagedFileIds(at, first, first)).result, "CONTROL: one id for both looks").toEqual(ok);
    expect(readUserFileInChild(at, undefined, stagedFileIds(at, first, second)).result).toEqual({ state: "unreadable", code: "CHANGED" });
  });
});

// runInstallBounded — runInstall with a timeout, returning the raw spawnSync fields a hang shows in.
function runInstallBounded(target: string, home: string, timeoutMs: number, ...args: string[]) {
  return spawnSync("node", [INSTALL_JS, "--yes", ...withAgentFlags(args)], {
    encoding: "utf8",
    timeout: timeoutMs,
    env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
  });
}

describe("special file at a user path: install neither hangs on it nor writes to it (DC-3, D-18, plan 33.1-26)", () => {
  it("special file: a FIFO at CLAUDE.md does not hang install, stays a FIFO, and is reported `verify`", (ctx) => {
    const target = makeFixture();
    const home = mkTmp();
    const at = join(target, "CLAUDE.md");
    rmSync(at);
    const skip = stageShapeOrSkip("FIFO", at, "install CLAUDE.md case");
    if (skip !== null) {
      ctx.skip(`W50-T193: ${skipLine(skip, "the directory-at-CLAUDE.md case")}`);
    }
    const r = runInstallBounded(target, home, 30_000);
    expect(r.error, "install hung on a FIFO at CLAUDE.md").toBeUndefined();
    expect(r.signal).toBeNull();
    expect(lstatSync(at).isFIFO(), "the FIFO at CLAUDE.md was replaced").toBe(true);
    expect(r.stdout).toMatch(/verify\s+.*CLAUDE\.md.*is not a regular file/);
    expect(r.status, r.stdout + r.stderr).toBe(3);
  });

  it("special file: a FIFO at CLAUDE.md with a writer blocked on it is never opened", async (ctx) => {
    const target = makeFixture();
    const home = mkTmp();
    const at = join(target, "CLAUDE.md");
    rmSync(at);
    const skip = stageShapeOrSkip("FIFO", at, "install CLAUDE.md case");
    if (skip !== null) {
      ctx.skip(`W50-T193: ${skipLine(skip, "the directory-at-CLAUDE.md case")}`);
    }
    const writer = startBlockedFifoWriter(at);
    try {
      await pause(400);
      expect(stillRunning(writer), "the writer did not block (premise)").toBe(true);
      const r = runInstallBounded(target, home, 30_000);
      expect(r.error, "install hung").toBeUndefined();
      await pause(400);
      expect(stillRunning(writer), "install opened the FIFO at CLAUDE.md: the blocked writer was released").toBe(true);
      expect(r.stdout).toMatch(/verify\s+.*CLAUDE\.md.*is not a regular file/);
    } finally {
      writer.kill("SIGKILL");
    }
  });

  it("special file: a directory at CLAUDE.md is left as it was and reported `verify`", () => {
    const target = makeFixture();
    const home = mkTmp();
    const at = join(target, "CLAUDE.md");
    rmSync(at);
    mkdirSync(at);
    const r = runInstallBounded(target, home, 30_000);
    expect(r.error).toBeUndefined();
    expect(r.signal).toBeNull();
    expect(lstatSync(at).isDirectory()).toBe(true);
    expect(readdirSync(at)).toEqual([]);
    expect(r.stdout).toMatch(/verify\s+.*CLAUDE\.md.*is not a regular file/);
    expect(r.status, r.stdout + r.stderr).toBe(3);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// DC-3, every install.js user-path read (plan 33.1-26 Task 2). One case per routed read site, with a
// FIFO (a writer blocked on it must stay blocked, so the path was never opened, and the run must
// finish, so it was never written) and with a directory (the run must not crash). The site list is
// the plan's sibling search, by name; plan 33.1-27 replaces it with a set derived from the census.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

interface SpecialPathCase {
  /** The user path, relative to the target. */
  readonly rel: string;
  /** The install.ts read site(s) it drives. */
  readonly sites: string;
  /** Run a normal install first, then plant the special file and run `--check` (the doctor). */
  readonly doctor?: boolean;
}

const SPECIAL_PATH_CASES: readonly SpecialPathCase[] = [
  { rel: ".github/copilot-instructions.md", sites: "ensureBlock (Copilot)" },
  { rel: ".gemini/settings.json", sites: "mergeGemini" },
  { rel: ".claude/settings.json", sites: "writeAskRules" },
  { rel: ".claude/agents/grugops-orchestrator.md", sites: "materializeAdapter" },
  // Not AGENTS.md: the installer skips an AGENTS.md the target already has on an existsSync check
  // before linkOrCopy, so a special file there reaches no read. A copied skill reaches linkOrCopy.
  { rel: ".claude/skills/grugops-gate/SKILL.md", sites: "linkOrCopy / sameContent" },
  { rel: "tools/grugops/reference-check.js", sites: "materializeRunnable / sameContent" },
  { rel: ".grugops/factory.config.json", sites: "the adapter-render mirror copy, reportRetiredConfigKeys, readCheckpointConfig" },
  { rel: ".claude/settings.json", sites: "the doctor's ask-rule read", doctor: true },
  { rel: ".claude/agents/grugops-orchestrator.md", sites: "the doctor's adapter byte-compare and readAdapterKit", doctor: true },
  { rel: ".grugops/factory.config.json", sites: "the doctor's adapter-render mirror copy", doctor: true },
];

function plantSpecial(at: string, shape: "FIFO" | "directory", position: string): SkipEntry | null {
  rmSync(at, { recursive: true, force: true });
  mkdirSync(dirname(at), { recursive: true });
  return stageShapeOrSkip(shape, at, position);
}

// The special file at `rel`, or where the run moved its parent (the in-repo agent-factory/ backup),
// never renamed itself: no sibling named `<basename>.bak.<ISO>` may exist.
function expectSpecialUntouched(target: string, rel: string, shape: "FIFO" | "directory"): void {
  const at = join(target, rel);
  const st = lstatSync(at);
  expect(shape === "FIFO" ? st.isFIFO() : st.isDirectory(), `${rel} is no longer a ${shape}`).toBe(true);
  if (shape === "directory") expect(readdirSync(at), `something was written into the directory at ${rel}`).toEqual([]);
  const base = rel.split("/").pop()!;
  const renamed = readdirSync(dirname(at)).filter((n) => n.startsWith(`${base}.bak.`));
  expect(renamed, `${rel} was renamed aside`).toEqual([]);
}

const NO_STACK = /^\s+at .+\(.+:\d+:\d+\)$/m;

describe("special file at every install.js user-path read site (DC-3, D-18, plan 33.1-26)", () => {
  it("special file: the site table is the plan's twelve-site sibling search, by count", () => {
    // Ten table rows plus CLAUDE.md (Task 1) and the two --migrate legacy configs below reach every
    // one of the twelve routed read sites at least once.
    expect(SPECIAL_PATH_CASES.length).toBe(10);
  });

  for (const c of SPECIAL_PATH_CASES) {
    const mode = c.doctor ? "--check" : "install";
    it(`special file: a FIFO at ${c.rel} (${c.sites}) — ${mode} finishes, never opens it, leaves it a FIFO`, async (ctx) => {
      const target = makeFixture();
      const home = mkTmp();
      if (c.doctor) expect(runInstall(target, home).status).toBe(0);
      const at = join(target, c.rel);
      const skip = plantSpecial(at, "FIFO", `install ${c.rel} case`);
      if (skip !== null) {
        ctx.skip(`W50-T193: ${skipLine(skip, `the directory case for ${c.rel}`)}`);
      }
      const writer = startBlockedFifoWriter(at);
      try {
        await pause(300);
        expect(stillRunning(writer), "the writer did not block (premise)").toBe(true);
        const r = c.doctor ? runInstallBounded(target, home, 60_000, "--check") : runInstallBounded(target, home, 60_000);
        expect(r.error, `${mode} hung on a FIFO at ${c.rel}`).toBeUndefined();
        expect(r.signal).toBeNull();
        await pause(300);
        expect(stillRunning(writer), `${mode} opened the FIFO at ${c.rel}: the blocked writer was released`).toBe(true);
        expectSpecialUntouched(target, c.rel, "FIFO");
        expect(r.stderr).not.toMatch(NO_STACK);
      } finally {
        writer.kill("SIGKILL");
      }
    });

    it(`special file: a directory at ${c.rel} (${c.sites}) — ${mode} finishes without a crash and leaves it empty`, () => {
      const target = makeFixture();
      const home = mkTmp();
      if (c.doctor) expect(runInstall(target, home).status).toBe(0);
      plantSpecial(join(target, c.rel), "directory", `install ${c.rel} case`);
      const r = c.doctor ? runInstallBounded(target, home, 60_000, "--check") : runInstallBounded(target, home, 60_000);
      expect(r.error).toBeUndefined();
      expect(r.signal).toBeNull();
      expect(r.stderr, r.stderr).not.toMatch(NO_STACK);
      if (!c.doctor) expect([0, 3], r.stdout + r.stderr).toContain(r.status);
      expectSpecialUntouched(target, c.rel, "directory");
    });
  }

  it("special file: the render reports its existing refusal for a FIFO at .grugops/factory.config.json, on install and --check", (ctx) => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const rel = ".grugops/factory.config.json";
    const skip = plantSpecial(join(target, rel), "FIFO", "render refusal case");
    if (skip !== null) {
      ctx.skip(`W50-T193: ${skipLine(skip, "the directory render case")}`);
    }
    for (const args of [[], ["--check"]]) {
      const r = runInstallBounded(target, home, 60_000, ...args);
      expect(r.error, `hung: ${args.join(" ")}`).toBeUndefined();
      expect(r.stdout).toContain(`the model configuration at ${join(target, rel)} exists but could not be read as a file`);
      expectSpecialUntouched(target, rel, "FIFO");
    }
  });
});

describe("special file at a --migrate legacy config (DC-3, D-18, plan 33.1-26)", () => {
  const LEGACY = [
    { rel: "factory.config.json", rootConfig: true },
    { rel: "agent-factory/config/factory.config.json", rootConfig: false },
  ] as const;

  for (const leg of LEGACY) {
    for (const shape of ["FIFO", "directory"] as const) {
      it(`special file: --migrate with a ${shape} at ${leg.rel} finishes, leaves it in place, and does not seed from it`, async (ctx) => {
        const target = makeOldLayoutFixture({ rootConfig: leg.rootConfig });
        const home = mkTmp();
        const at = join(target, leg.rel);
        const skip = plantSpecial(at, shape, `--migrate ${leg.rel} case`);
        if (skip !== null) {
          ctx.skip(`W50-T193: ${skipLine(skip, `the directory case for ${leg.rel}`)}`);
        }
        const writer = shape === "FIFO" ? startBlockedFifoWriter(at) : null;
        try {
          if (writer) await pause(300);
          const r = runInstallBounded(target, home, 60_000, "--migrate", "--backup-edited-kit");
          expect(r.error, `--migrate hung on a ${shape} at ${leg.rel}`).toBeUndefined();
          expect(r.signal).toBeNull();
          expect(r.stderr, r.stderr).not.toMatch(NO_STACK);
          // The printed path is compared in the product's one spelling (lineNamesPath, plan 34-12, WIN-1).
          expect(
            r.stdout.split("\n").some((l) => /verify\s+user config /.test(l) && lineNamesPath(l, join(target, leg.rel)) && l.includes(" is not a regular file")),
            r.stdout,
          ).toBe(true);
          if (writer) {
            await pause(300);
            expect(stillRunning(writer), `--migrate opened the FIFO at ${leg.rel}: the blocked writer was released`).toBe(true);
          }
          // The special file itself was never renamed to `.bak`. The in-repo agent-factory/ may have
          // been backed up whole (migrate step 2), carrying the special file inside it untouched.
          const moved = readdirSync(target).filter((n) => n.startsWith("agent-factory.bak."));
          const where = existsSync(at) ? leg.rel : leg.rel.replace(/^agent-factory\//, `${moved[0]}/`);
          expectSpecialUntouched(target, where, shape);
          // `.grugops/factory.config.json` was not made from it: if it exists it is a regular file
          // whose bytes are not a copy of the special file (it has none) — the kit-location config
          // (root case) or the kit seed (kit-location case).
          const seeded = join(target, ".grugops", "factory.config.json");
          if (existsSync(seeded)) {
            expect(lstatSync(seeded).isFile()).toBe(true);
            if (leg.rootConfig) expect(readFileSync(seeded, "utf8")).toContain("OLD-USER-EDITED-CONFIG-KIT-LOCATION");
          }
          expect(r.status, r.stdout).toBe(3);
        } finally {
          writer?.kill("SIGKILL");
        }
      });
    }
  }

  it("special file: a regular legacy config still migrates exactly as before (control)", () => {
    const target = makeOldLayoutFixture({ rootConfig: true });
    const home = mkTmp();
    const r = runInstallBounded(target, home, 60_000, "--migrate", "--backup-edited-kit");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(readFileSync(join(target, ".grugops", "factory.config.json"), "utf8")).toBe(
      '{ "_edited": "OLD-USER-EDITED-CONFIG-ROOT-LOCATION" }\n',
    );
    expect(readdirSync(target).some((n) => n.startsWith("factory.config.json.bak."))).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// DC-3 for uninstall.js and the marker reader (plan 33.1-27 Task 1, IN-04). The marker reader and
// every uninstall read of a user path go through readUserFile: a FIFO, a directory or a symlink to a
// FIFO at `.grugops/install.json` is `unreadable`, and install, uninstall and `--check` finish with
// their existing unreadable-marker finding. A FIFO at a file uninstall edits or compares is never
// opened (a writer blocked on it stays blocked) and never written.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

function runUninstallBounded(target: string, home: string, timeoutMs: number, extraEnv: NodeJS.ProcessEnv = {}) {
  const env: NodeJS.ProcessEnv = { ...process.env, INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target, ...extraEnv };
  if (extraEnv.DRY_RUN === undefined) delete env.DRY_RUN;
  return spawnSync("node", [UNINSTALL_JS], { encoding: "utf8", timeout: timeoutMs, env });
}

// The unreadable-marker finding each binary prints for a garbled marker: install (writeAskRules) and
// uninstall (the directory-ledger verify) say the marker "could not be read as a JSON object". The
// doctor's FAIL says the marker is present but could not be read (red-team of plan 33.1-27: it used
// to say "grugops not installed", which claims the marker is absent when it is there).
const MARKER_UNREADABLE = /\.grugops\/install\.json could not be read as a JSON object/;
const DOCTOR_MARKER_UNREADABLE = /^ {2}FAIL\s+the install marker \S*\.grugops\/install\.json is present but could not be read/m;

type MarkerShape = "FIFO" | "directory" | "symlink to a FIFO";
const MARKER_SHAPES: readonly MarkerShape[] = ["FIFO", "directory", "symlink to a FIFO"];

// Replace the installed marker with `shape`. Returns the FIFO a writer should block on (the marker
// itself, or the FIFO the link names), or a skip line.
function plantMarker(target: string, shape: MarkerShape): { fifo: string | null; skip: string | null } {
  const at = join(target, ".grugops", "install.json");
  rmSync(at, { recursive: true, force: true });
  if (shape === "directory") {
    mkdirSync(at);
    return { fifo: null, skip: null };
  }
  const fifo = shape === "FIFO" ? at : join(target, ".grugops", "marker-fifo");
  const s = stageShapeOrSkip("FIFO", fifo, `IN-04 marker ${shape} case`);
  if (s !== null) return { fifo: null, skip: skipLine(s, "the directory marker case") };
  if (shape === "symlink to a FIFO") {
    const l = stageSymlinkOrSkip(fifo, at, "symlink to a FIFO", "IN-04 marker case");
    if (l !== null) return { fifo: null, skip: skipLine(l, "the FIFO marker case") };
  }
  return { fifo, skip: null };
}

function expectMarkerUntouched(target: string, shape: MarkerShape): void {
  const at = join(target, ".grugops", "install.json");
  const st = lstatSync(at);
  if (shape === "FIFO") expect(st.isFIFO(), "the FIFO marker was replaced or removed").toBe(true);
  if (shape === "directory") {
    expect(st.isDirectory(), "the directory marker was replaced or removed").toBe(true);
    expect(readdirSync(at)).toEqual([]);
  }
  if (shape === "symlink to a FIFO") {
    expect(st.isSymbolicLink(), "the symlinked marker was replaced or removed").toBe(true);
    expect(lstatSync(join(target, ".grugops", "marker-fifo")).isFIFO()).toBe(true);
  }
}

describe("IN-04: a special file at .grugops/install.json hangs nothing (DC-3, plan 33.1-27)", () => {
  for (const shape of MARKER_SHAPES) {
    for (const run of ["install --yes", "uninstall", "install --check"] as const) {
      it(`IN-04: a ${shape} at the marker — ${run} finishes with the unreadable-marker finding and leaves it as it was`, async (ctx) => {
        const target = makeFixture();
        const home = mkTmp();
        expect(runInstall(target, home).status).toBe(0);
        const planted = plantMarker(target, shape);
        if (planted.skip !== null) {
          ctx.skip(`W50-T193: ${planted.skip}`);
        }
        const writer = planted.fifo !== null ? startBlockedFifoWriter(planted.fifo) : null;
        try {
          if (writer) {
            await pause(300);
            expect(stillRunning(writer), "the writer did not block (premise)").toBe(true);
          }
          const r =
            run === "uninstall"
              ? runUninstallBounded(target, home, 20_000)
              : run === "install --check"
                ? runInstallBounded(target, home, 20_000, "--check")
                : runInstallBounded(target, home, 20_000);
          expect(r.error, `${run} hung on a ${shape} at the marker`).toBeUndefined();
          expect(r.signal).toBeNull();
          expect(r.stderr, r.stderr).not.toMatch(NO_STACK);
          // Matched in the product's one spelling (pathText, plan 34-12, WIN-1): the doctor prints the marker's
          // absolute path in the host spelling (`C:\…\.grugops\install.json` on Windows).
          expect(pathText(r.stdout), r.stdout).toMatch(run === "install --check" ? DOCTOR_MARKER_UNREADABLE : MARKER_UNREADABLE);
          if (writer) {
            await pause(300);
            expect(stillRunning(writer), `${run} opened the FIFO: the blocked writer was released`).toBe(true);
          }
          expectMarkerUntouched(target, shape);
        } finally {
          writer?.kill("SIGKILL");
        }
      });
    }
  }
});

describe("uninstall reads every user path through readUserFile (DC-3, plan 33.1-27)", () => {
  // The four files uninstall edits (removeSentinelBlock x2, unmergeGemini, removeAskRules, and the
  // empty-file remover on the Copilot file) and a runnable it byte-compares (sameFileBytes).
  const EDITED = [
    "CLAUDE.md",
    ".gemini/settings.json",
    ".claude/settings.json",
    ".github/copilot-instructions.md",
    "tools/grugops/reference-check.js",
  ];
  for (const rel of EDITED) {
    it(`uninstall: a FIFO at ${rel} on an installed target — the run finishes, the writer stays blocked, the FIFO stays, and the path is reported`, async (ctx) => {
      const target = makeFixture();
      const home = mkTmp();
      expect(runInstall(target, home).status).toBe(0);
      const at = join(target, ...rel.split("/"));
      const skip = plantSpecial(at, "FIFO", `uninstall ${rel} case`);
      if (skip !== null) {
        ctx.skip(`W50-T193: ${skipLine(skip, "the directory cases")}`);
      }
      const writer = startBlockedFifoWriter(at);
      try {
        await pause(300);
        expect(stillRunning(writer), "the writer did not block (premise)").toBe(true);
        const r = runUninstallBounded(target, home, 20_000);
        expect(r.error, `uninstall hung on a FIFO at ${rel}`).toBeUndefined();
        expect(r.signal).toBeNull();
        expect(r.stderr, r.stderr).not.toMatch(NO_STACK);
        await pause(300);
        expect(stillRunning(writer), `uninstall opened the FIFO at ${rel}: the blocked writer was released`).toBe(true);
        expect(lstatSync(at).isFIFO(), `the FIFO at ${rel} was replaced or removed`).toBe(true);
        const named = (r.stdout ?? "").split("\n").filter((l) => /^ {2}(skipped|verify|left)\s/.test(l) && l.includes(rel));
        expect(named.length, `no skipped/verify/left line names ${rel}\n${r.stdout}`).toBeGreaterThan(0);
        expect([0, 3], r.stdout + r.stderr).toContain(r.status);
      } finally {
        writer.kill("SIGKILL");
      }
    });
  }

  for (const rel of [".claude/skills/grugops-gate/SKILL.md", ".claude/agents/grugops-orchestrator.md", ...EDITED]) {
    it(`uninstall: a directory at ${rel} on an installed target — no crash, left as it was`, () => {
      const target = makeFixture();
      const home = mkTmp();
      expect(runInstall(target, home).status).toBe(0);
      const at = join(target, ...rel.split("/"));
      plantSpecial(at, "directory", `uninstall ${rel} case`);
      for (const dry of ["1", undefined]) {
        const r = runUninstallBounded(target, home, 20_000, dry === undefined ? {} : { DRY_RUN: dry });
        expect(r.error).toBeUndefined();
        expect(r.signal).toBeNull();
        expect(r.stderr, r.stderr).not.toMatch(NO_STACK);
        expect([0, 3], r.stdout + r.stderr).toContain(r.status);
        expect(lstatSync(at).isDirectory(), `the directory at ${rel} was removed`).toBe(true);
        expect(readdirSync(at)).toEqual([]);
      }
    });
  }

  it("uninstall: a regular installed target still uninstalls completely (control)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const r = runUninstallBounded(target, home, 60_000);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain("CLAUDE.md start-here pointer (sentinel block only; rest of file preserved)");
    expect(existsSync(join(target, ".grugops", "install.json"))).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// KIT-FILE OWNERSHIP (plan 33.1-30, Gap B completed, brief DC-2, D-18).
//
// Uninstall used to remove every grugops skill and adapter file at a kit-derived path without
// comparing its content, so a user's edit to one of them was deleted with it. Install now records
// in the install ledger (a kit-true `file` entry) what it wrote to each kit file: the sha256 of the bytes, or the link
// target of a --symlink install. Uninstall removes a kit file only while it still holds that record.
// The kit-file set is derived from the target tree a real install wrote, never typed as a list.
// ─────────────────────────────────────────────────────────────────────────────────────────────
describe("kit-file ownership (Gap B, plan 33.1-30)", () => {
  const markerPathOf = (t: string): string => join(t, ".grugops", "install.json");
  const readMarkerJson = (t: string): Record<string, unknown> => JSON.parse(readFileSync(markerPathOf(t), "utf8"));
  const writeMarkerJson = (t: string, m: Record<string, unknown>): void =>
    writeFileSync(markerPathOf(t), JSON.stringify(m, null, 2) + "\n");
  const sha = (b: string | Buffer): string => `sha256:${createHash("sha256").update(b).digest("hex")}`;
  const linesUnder = (stdout: string, label: string): string[] =>
    stdout
      .split("\n")
      .map((l) => /^ {2}(\S+)\s+(.+)$/.exec(l))
      .filter((m): m is RegExpExecArray => m !== null && m[1] === label)
      .map((m) => m[2]);
  const naming = (stdout: string, label: string, rel: string): string[] =>
    linesUnder(stdout, label).filter((l) => l === rel || l.startsWith(`${rel} `) || l.startsWith(`${rel}:`));
  // Every kit file in a target: .claude/skills/<name>/SKILL.md and .claude/agents/<file>.md, read from
  // the tree (lstat, so a link counts as the file it is). A fresh fixture has no .claude/, so after a
  // fresh install every one of these is install's.
  const kitFilesIn = (t: string): string[] => {
    const out: string[] = [];
    const skills = join(t, ".claude", "skills");
    if (existsSync(skills)) {
      for (const s of readdirSync(skills)) {
        const p = join(skills, s, "SKILL.md");
        try {
          lstatSync(p);
          out.push(`.claude/skills/${s}/SKILL.md`);
        } catch {
          // no SKILL.md in this directory
        }
      }
    }
    const agents = join(t, ".claude", "agents");
    if (existsSync(agents)) for (const a of readdirSync(agents)) if (a.endsWith(".md")) out.push(`.claude/agents/${a}`);
    return out.sort();
  };
  const at = (t: string, rel: string): string => join(t, ...rel.split("/"));
  const present = (t: string, rel: string): boolean => {
    try {
      lstatSync(at(t, rel));
      return true;
    } catch {
      return false;
    }
  };
  const EDIT = "\n<!-- the user's own line, added after install -->\n";

  it("kit-file ownership: a copy-mode install records every kit file as a kit-true file entry with the sha256 of its bytes", () => {
    const target = makeFixture();
    const home = mkTmp();
    const r = runInstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const kit = kitFilesIn(target);
    // The skills and the agent adapters; the set itself comes from the tree. (Plan 39-05, TIER-06)
    // The count is read off the derivations too; it was the literal 24 at 17 adapters.
    expect(kit.length).toBe(LIVE_ADAPTER_COUNT + listSkillAdapters(REPO_ROOT).length);
    const m = readMarkerJson(target);
    expect(Array.isArray(m.ledger), "the marker has no install ledger").toBe(true);
    const rec = fileRecords(m, true);
    expect(Object.keys(rec)).toEqual(kit);
    // The file record carries the file's mode since red-team L1 of plan 33.1-34.
    for (const rel of kit) expect(rec[rel], rel).toBe(`${sha(readFileSync(at(target, rel)))};mode=${(statSync(at(target, rel)).mode & 0o7777).toString(8).padStart(4, "0")}`);
  });

  it("kit-file ownership: an edited adapter and an edited skill survive a real uninstall byte-identical and are reported left; every other kit file is removed", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const kit = kitFilesIn(target);
    const adapter = ".claude/agents/grugops-orchestrator.md";
    const skill = ".claude/skills/grugops-plan/SKILL.md";
    expect(kit).toContain(adapter);
    expect(kit).toContain(skill);
    for (const rel of [adapter, skill]) writeFileSync(at(target, rel), readFileSync(at(target, rel), "utf8") + EDIT);
    const edited = new Map([adapter, skill].map((rel) => [rel, readFileSync(at(target, rel))]));

    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const [rel, bytes] of edited) {
      expect(present(target, rel), `${rel} (edited by the user) was deleted`).toBe(true);
      expect(readFileSync(at(target, rel)).equals(bytes), `${rel} changed`).toBe(true);
      const left = naming(r.stdout, "left", rel);
      expect(left.length, `no left line for ${rel}\n${r.stdout}`).toBe(1);
      // The one authority's wording (owns, plan 33.1-38): every recorded file is left with the same reason.
      expect(left[0]).toMatch(/it does not hold what the install ledger records install wrote there \(it was edited or replaced since\)/);
    }
    for (const rel of kit.filter((k) => !edited.has(k))) expect(present(target, rel), `${rel} was not removed`).toBe(false);
    // The skill's directory keeps the user's file, so it stays.
    expect(existsSync(join(target, ".claude", "skills", "grugops-plan"))).toBe(true);
  });

  it("kit-file ownership: an unedited install then a real uninstall removes every kit file (the round trip is unchanged)", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const kit = kitFilesIn(target);
    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const rel of kit) {
      expect(present(target, rel), `${rel} was not removed`).toBe(false);
      expect(naming(r.stdout, "removed", rel).length, `${rel}\n${r.stdout}`).toBe(1);
    }
    expect(kitFilesIn(target)).toEqual([]);
  });

  it("kit-file ownership: the marker keys end with the one ledger, and a second install leaves the marker byte-identical", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(Object.keys(readMarkerJson(target))).toEqual(MARKER_KEY_ORDER);
    const m1 = readFileSync(markerPathOf(target));
    expect(runInstall(target, home).status).toBe(0);
    expect(readFileSync(markerPathOf(target)).equals(m1), "a second install changed the marker").toBe(true);
  });

  // ── Task 2: no kit-file entries, no marker, --symlink, malformed records, DRY_RUN, special files ──
  const srcOf = (rel: string): string => join(REPO_ROOT, ...rel.split("/"));
  const sameAsSource = (t: string, rel: string): boolean => {
    try {
      return readFileSync(at(t, rel)).equals(readFileSync(srcOf(rel)));
    } catch {
      return false;
    }
  };
  // A directory-aware snapshot: every directory, file (sha256) and link (its target), by path.
  const treeOf = (root: string): string => {
    if (!existsSync(root)) return "";
    const rows: string[] = [];
    const walk = (rel: string): void => {
      for (const name of readdirSync(join(root, rel)).sort()) {
        const r = rel === "" ? name : `${rel}/${name}`;
        const st = lstatSync(join(root, r));
        if (st.isSymbolicLink()) rows.push(`L ${r} -> ${readlinkSync(join(root, r))}`);
        else if (st.isDirectory()) {
          rows.push(`D ${r}`);
          walk(r);
        } else if (st.isFile()) rows.push(`F ${r} ${sha(readFileSync(join(root, r)))}`);
        else rows.push(`S ${r}`);
      }
    };
    walk("");
    return rows.join("\n");
  };
  const runUninstallDry = (target: string, home: string): { status: number | null; stdout: string; stderr: string } => {
    const r = spawnSync("node", [UNINSTALL_JS], {
      encoding: "utf8",
      env: { ...process.env, DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
  };
  // An install ledger with every kit-true file entry taken out (plan 33.1-36: the one ledger has no
  // partial form, so this is the closest shape to the retired "marker without kitFiles").
  const dropKitFiles = (t: string): void => {
    writeMarkerJson(t, withLedger(readMarkerJson(t), (l) => l.filter((e) => !(e.kind === "file" && e.kit === true))));
  };
  // A copy of the kit's own skill and adapter sources (all uninstall derives its kit set from), for the
  // cases that need a second checkout or a special file in the kit source.
  const kitCopy = (): string => {
    const k = mkTmp();
    cpSync(join(REPO_ROOT, ".claude", "skills"), join(k, ".claude", "skills"), { recursive: true });
    cpSync(join(REPO_ROOT, ".claude", "agents"), join(k, ".claude", "agents"), { recursive: true });
    return k;
  };

  it("kit-file ownership: an install ledger with no kit-file entries — uninstall removes no kit file, byte-identical copies included (the byte-identity fallback is gone, plan 33.1-36), exit 0", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    dropKitFiles(target);
    const kit = kitFilesIn(target);
    const identical = kit.filter((rel) => sameAsSource(target, rel));
    const differing = kit.filter((rel) => !identical.includes(rel));
    // PREMISE: the verbatim-copied skills are identical, and every rendered file (all adapters and the
    // resolver skill) differs, because install writes the kit path into it.
    expect(identical.length, "no kit file is a verbatim copy").toBeGreaterThan(0);
    expect(differing).toContain(".claude/skills/grugops/SKILL.md");
    expect(differing.filter((rel) => rel.startsWith(".claude/agents/")).length).toBe(LIVE_ADAPTER_COUNT);
    const before = new Map(differing.map((rel) => [rel, readFileSync(at(target, rel))]));

    for (const rel of identical) before.set(rel, readFileSync(at(target, rel)));
    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const [rel, bytes] of before) {
      expect(present(target, rel), `${rel} was removed with no record`).toBe(true);
      expect(readFileSync(at(target, rel)).equals(bytes), `${rel} changed`).toBe(true);
      const left = naming(r.stdout, "left", rel);
      expect(left.length, `no left line for ${rel}\n${r.stdout}`).toBe(1);
      expect(left[0]).toMatch(/install has no record of writing it — it is not in the install ledger/);
    }
    expect(r.stdout).not.toMatch(/no install record of what was written/);
  });

  it("kit-file ownership: no marker at all — a kit file byte-identical to the kit source and one with user text are both left, and the target changes by zero bytes (never-installed, brief DC-2)", () => {
    const target = makeFixture();
    const home = mkTmp();
    const skill = ".claude/skills/grugops-plan/SKILL.md";
    const adapter = ".claude/agents/grugops-orchestrator.md";
    mkdirSync(dirname(at(target, skill)), { recursive: true });
    mkdirSync(dirname(at(target, adapter)), { recursive: true });
    writeFileSync(at(target, skill), readFileSync(srcOf(skill)));
    writeFileSync(at(target, adapter), "# my own orchestrator notes\n");
    const before = treeOf(target);
    for (const dry of [true, false]) {
      const r = dry ? runUninstallDry(target, home) : runUninstall(target, home);
      expect(r.status, r.stdout + r.stderr).toBe(0);
      expect(treeOf(target), `${dry ? "DRY_RUN " : ""}uninstall changed a never-installed target\n${r.stdout}`).toBe(before);
      for (const rel of [skill, adapter]) {
        const left = naming(r.stdout, "left", rel);
        expect(left.length, `${rel}\n${r.stdout}`).toBe(1);
        expect(left[0]).toMatch(/there is no install marker/);
      }
    }
  });

  it("kit-file ownership (brief DC-2 class): a never-installed target with a user file, or a verbatim kit copy, at EVERY kit path changes by zero bytes, real and DRY_RUN", () => {
    // The kit path set comes from a real install's own record, never typed.
    const probe = makeFixture();
    const home = mkTmp();
    expect(runInstall(probe, home).status).toBe(0);
    const paths = Object.keys(fileRecords(readMarkerJson(probe), true));
    // (Plan 39-05, TIER-06) Derived, not typed; it was the literal 24 at 17 adapters.
    expect(paths.length).toBe(LIVE_ADAPTER_COUNT + listSkillAdapters(REPO_ROOT).length);
    for (const variant of ["user text", "verbatim kit source"] as const) {
      const target = makeFixture();
      for (const rel of paths) {
        mkdirSync(dirname(at(target, rel)), { recursive: true });
        writeFileSync(at(target, rel), variant === "user text" ? `user file at ${rel}\n` : readFileSync(srcOf(rel)));
      }
      const before = treeOf(target);
      for (const dry of [true, false]) {
        const r = dry ? runUninstallDry(target, home) : runUninstall(target, home);
        const tag = `${variant}, ${dry ? "DRY_RUN" : "real"}`;
        expect(r.status, `${tag}\n${r.stdout}${r.stderr}`).toBe(0);
        expect(treeOf(target), `${tag}: uninstall changed a never-installed target\n${r.stdout}`).toBe(before);
        for (const rel of paths) expect(naming(r.stdout, "left", rel).length, `${tag}: ${rel}`).toBe(1);
      }
    }
  });

  it("kit-file ownership (brief DC-2 class): install, edit EVERY kit file, uninstall — every edit survives byte-identical and is reported left", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const kit = kitFilesIn(target);
    // (Plan 39-05, TIER-06) Derived, not typed; it was the literal 24 at 17 adapters.
    expect(kit.length).toBe(LIVE_ADAPTER_COUNT + listSkillAdapters(REPO_ROOT).length);
    for (const rel of kit) writeFileSync(at(target, rel), readFileSync(at(target, rel), "utf8") + EDIT);
    const edited = new Map(kit.map((rel) => [rel, readFileSync(at(target, rel))]));
    const r = runUninstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const [rel, bytes] of edited) {
      expect(present(target, rel) && readFileSync(at(target, rel)).equals(bytes), `${rel} was not kept byte-identical`).toBe(true);
      expect(naming(r.stdout, "left", rel).length, `${rel}\n${r.stdout}`).toBe(1);
    }
  });

  it("kit-file ownership: a --symlink install records link:<target> for each linked skill and sha256 for each rendered file; uninstall removes the links; a link the user re-pointed is left and its file untouched", (ctx) => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home, "--symlink").status).toBe(0);
    const rec = fileRecords(readMarkerJson(target), true);
    const kit = kitFilesIn(target);
    expect(Object.keys(rec)).toEqual(kit);
    const links = kit.filter((rel) => lstatSync(at(target, rel)).isSymbolicLink());
    if (links.length === 0) {
      ctx.skip("W50-T193: SKIP: install/install.test.ts --symlink made no link on this host (symlink creation refused)");
    }
    for (const rel of kit) {
      if (links.includes(rel)) expect(rec[rel], rel).toBe(`link:${readlinkSync(at(target, rel))}`);
      else expect(rec[rel], rel).toBe(`${sha(readFileSync(at(target, rel)))};mode=${(statSync(at(target, rel)).mode & 0o7777).toString(8).padStart(4, "0")}`);
    }
    // The user re-points one skill link to another file of theirs.
    const repointed = links[0];
    const theirs = join(target, "my-notes.md");
    writeFileSync(theirs, "the user's own notes\n");
    rmSync(at(target, repointed));
    symlinkSync(theirs, at(target, repointed));
    const r = runUninstall(target, home);
    expect([0, 3], r.stdout + r.stderr).toContain(r.status);
    expect(lstatSync(at(target, repointed)).isSymbolicLink(), "the re-pointed link was removed").toBe(true);
    expect(readlinkSync(at(target, repointed))).toBe(theirs);
    expect(readFileSync(theirs, "utf8")).toBe("the user's own notes\n");
    for (const rel of kit.filter((k) => k !== repointed)) expect(present(target, rel), `${rel} was not removed`).toBe(false);
  });

  it("kit-file ownership: a link re-pointed to another checkout's copy of the same kit file is left and counted when uninstall runs from that checkout (the record names the link install made)", (ctx) => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home, "--symlink").status).toBe(0);
    const rec = fileRecords(readMarkerJson(target), true);
    const link = Object.keys(rec).find((rel) => rec[rel].startsWith("link:"));
    if (link === undefined) {
      ctx.skip("W50-T193: SKIP: install/install.test.ts --symlink made no link on this host (symlink creation refused)");
      return; // unreached: ctx.skip throws; it narrows `link` for the compiler
    }
    const other = kitCopy();
    rmSync(at(target, link));
    symlinkSync(join(other, ...link.split("/")), at(target, link));
    const r = runUninstallFrom(other, target, home);
    expect(lstatSync(at(target, link)).isSymbolicLink(), `${link} was removed although it is not the link install recorded`).toBe(true);
    // Plan 33.1-38: which link install made is read from the entry's own `link:` record, never from the kit
    // source of the checkout running uninstall. The re-pointed link is not that link, so it is a link
    // install did not make: left, never followed, and counted (the B1/B2 rule of uninstall-removal.test.ts).
    // It used to be called install's own link because it pointed into the uninstalling checkout.
    expect(r.status, r.stdout + r.stderr).toBe(3);
    const counted = naming(r.stdout, "verify", link);
    expect(counted.length, r.stdout).toBe(1);
    expect(counted[0]).toMatch(/is a symbolic link that is not the one install makes \(the link install makes here points at /);
    expect(naming(r.stdout, "removed", link), r.stdout).toEqual([]);
  });

  // A malformed kit-file entry: an entry that is not an object, a path outside the target, or a content
  // record outside the grammar. Each replaces the real orchestrator adapter entry.
  const ORCH = ".claude/agents/grugops-orchestrator.md";
  const MALFORMED_KIT: ReadonlyArray<readonly [string, unknown]> = [
    ["a string entry", "x"],
    ["an array entry", []],
    ["a path outside the target", { path: "../x", kind: "file", content: `sha256:${"a".repeat(64)}`, kit: true }],
    ["an md5 value", { path: ORCH, kind: "file", content: "md5:1", kit: true }],
    ["upper-case hex", { path: ORCH, kind: "file", content: "sha256:ABC", kit: true }],
  ];
  for (const [what, bad] of MALFORMED_KIT) {
    it(`kit-file ownership: a malformed kit-file entry (${what}) — uninstall exits 3 with one verify and removes no kit file; install over it exits 3 and writes the ledger back unchanged`, () => {
      const target = makeFixture();
      const home = mkTmp();
      expect(runInstall(target, home).status).toBe(0);
      const kit = kitFilesIn(target);
      const forged = withLedger(readMarkerJson(target), (l) => [...l.filter((e) => !(e.kind === "file" && e.path === ORCH)), bad]);
      writeMarkerJson(target, forged);
      const ri = runInstall(target, home);
      expect(ri.status, ri.stdout).toBe(3);
      expect(linesUnder(ri.stdout, "verify").filter((l) => /install\.json — the install ledger is malformed/.test(l)).length, ri.stdout).toBe(1);
      expect(readMarkerJson(target).ledger).toEqual(forged.ledger);
      const before = new Map(kit.map((rel) => [rel, readFileSync(at(target, rel))]));
      const ru = runUninstall(target, home);
      expect(ru.status, ru.stdout).toBe(3);
      expect(linesUnder(ru.stdout, "verify").filter((l) => /malformed install ledger/.test(l)).length, ru.stdout).toBe(1);
      for (const [rel, bytes] of before) {
        expect(present(target, rel) && readFileSync(at(target, rel)).equals(bytes), `${rel} was removed or changed`).toBe(true);
        expect(naming(ru.stdout, "left", rel).length, `${rel}\n${ru.stdout}`).toBe(1);
      }
      // The marker holds a ledger nobody could use, so it is kept.
      expect(existsSync(markerPathOf(target))).toBe(true);
      expect(readMarkerJson(target).ledger).toEqual(forged.ledger);
    });
  }

  it("kit-file ownership: DRY_RUN after install with one adapter edited changes neither root; the real run removes exactly what the preview named", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const kit = kitFilesIn(target);
    const edited = ".claude/agents/grugops-orchestrator.md";
    writeFileSync(at(target, edited), readFileSync(at(target, edited), "utf8") + EDIT);
    const t0 = treeOf(target);
    const h0 = treeOf(home);
    const dry = runUninstallDry(target, home);
    expect(dry.status, dry.stdout).toBe(0);
    expect(treeOf(target)).toBe(t0);
    expect(treeOf(home)).toBe(h0);
    const previewed = kit.filter((rel) => naming(dry.stdout, "would-remove", rel).length === 1);
    expect(previewed).toEqual(kit.filter((rel) => rel !== edited));
    expect(naming(dry.stdout, "left", edited).length, dry.stdout).toBe(1);
    const real = runUninstall(target, home);
    expect(real.status, real.stdout).toBe(0);
    expect(kit.filter((rel) => !present(target, rel))).toEqual(previewed);
    expect(naming(real.stdout, "left", edited).length).toBe(1);
  });

  // Changed by the red-team fixes of plan 33.1-32 (B1): this used to assert that the entry is DROPPED.
  // A directory at a kit path refuses the whole kit, so this run wrote no kit file, and a run that
  // writes no kit file writes kitFiles back verbatim: dropping the entry was a staleness proof that is
  // wrong once the user removes the directory (the record is what install last wrote there). Keeping it
  // is still not a carry by presence at uninstall: uninstall removes a kit path only while it holds
  // its record, so the directory is left.
  it("kit-file ownership: a re-install that could not write a kit path (a directory there) writes no kit file and keeps the kit-file entries verbatim; uninstall still leaves the directory", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const rel = ".claude/agents/grugops-orchestrator.md";
    const before = fileRecords(readMarkerJson(target), true);
    expect(Object.keys(before)).toContain(rel);
    rmSync(at(target, rel));
    mkdirSync(at(target, rel));
    const r = runInstall(target, home);
    expect(r.status, r.stdout).toBe(3);
    expect(fileRecords(readMarkerJson(target), true)).toEqual(before);
    const u = runUninstall(target, home);
    expect(lstatSync(at(target, rel)).isDirectory(), u.stdout).toBe(true);
  });

  // Plan 33.1-36, category (iii), three tests deleted here:
  //   - "over a legacy marker (no kitFiles), a re-install that writes no kit file leaves kitFiles absent,
  //     never {}": the one ledger is always written, so there is no absent record to keep absent;
  //   - "a marker kept for another malformed ledger drops the kit files this run removed and keeps the
  //     one it left": there is no other ledger; a malformed entry makes the one ledger malformed, and it
  //     is written back verbatim (the kept-marker rewrite applies again once plan 33.1-39 keeps a marker
  //     with left entries);
  //   - "(red-team RT1) a kept legacy marker records kitFiles {} after its one use": the byte-identity
  //     fallback it spent is gone; "an install ledger with no kit-file entries" above shows no kit file
  //     is removed without a record.
  // ── Red-team of plan 33.1-30 (brief §3) ──────────────────────────────────────────────────────────
  // RT2: a hard link at a kit path was removed by the legacy arm (byte identity read through a reader
  // that allows a second name) and left by the recorded arm with a false reason ("it has changed since
  // install wrote it"). One content check now decides, for a kit file and a file entry (a runnable) the
  // same way: left, with a reason that names the hard link. Plan 33.1-36, category (iii): the legacy arm
  // (a marker without kitFiles, read by the byte-identity fallback) is gone with the fallback, so only
  // the recorded arm is run.
  it("kit-file ownership (red-team RT2): a hard-linked kit file is left on the recorded arm, and a hard-linked runnable too, each with a reason naming the hard link; DRY_RUN decides alike", () => {
    const skill = ".claude/skills/grugops-gate/SKILL.md";
    const runnable = "tools/grugops/reference-check.js";
    for (const legacy of [false]) {
      for (const dry of [true, false]) {
        const what = `${legacy ? "legacy marker" : "kit-file entry"}, ${dry ? "DRY_RUN" : "real run"}`;
        const target = makeFixture();
        const home = mkTmp();
        expect(runInstall(target, home).status).toBe(0);
        expect(sameAsSource(target, skill), "premise: the skill is a verbatim copy").toBe(true);
        const outside = mkTmp();
        const outsideOf = new Map<string, string>();
        for (const rel of [skill, runnable]) {
          const out = join(outside, rel.split("/").join("__"));
          writeFileSync(out, readFileSync(at(target, rel)));
          rmSync(at(target, rel));
          linkSync(out, at(target, rel));
          outsideOf.set(rel, out);
        }
        const bytes = new Map([...outsideOf].map(([rel, out]) => [rel, readFileSync(out)]));
        const r = dry ? runUninstallDry(target, home) : runUninstall(target, home);
        expect(r.status, `${what}\n${r.stdout}`).toBe(0);
        for (const [rel, out] of outsideOf) {
          expect(present(target, rel), `${what}: the hard-linked ${rel} was removed\n${r.stdout}`).toBe(true);
          expect(lstatSync(at(target, rel)).nlink, `${what}: ${rel}`).toBe(2);
          expect(readFileSync(out).equals(bytes.get(rel)!), `${what}: ${out} changed`).toBe(true);
          const left = naming(r.stdout, "left", rel);
          expect(left.length, `${what}: no left line for ${rel}\n${r.stdout}`).toBe(1);
          expect(left[0], what).toMatch(/hard link/);
          expect(left[0], what).not.toMatch(/changed since|edited or replaced|differs from/);
        }
      }
    }
  });

  // RT3: duplicate keys in the marker were resolved by JSON.parse (the last one wins) instead of refused.
  // The marker is install's own file, written by JSON.stringify, so a duplicate key is a hand edit and
  // which value is the record is not known: the marker is refused as unreadable (fail closed).
  it("kit-file ownership (red-team RT3): a marker with a duplicate key is refused as unreadable — uninstall removes no kit file and leaves the marker byte-identical; install over it leaves it unchanged", () => {
    const gate = ".claude/skills/grugops-gate/SKILL.md";
    const SHAPES: ReadonlyArray<readonly [string, (text: string) => string]> = [
      ["a second ledger key (the first claims nothing)", (t) => t.replace('"ledger": [', '"ledger": [],\n  "ledger": [')],
      ["a duplicate key inside a kit-file entry", (t) => t.replace(`"path": "${gate}",`, `"path": "${gate}",\n      "path": "${gate}",`)],
      ["a duplicate key inside the gemini entry", (t) => t.replace('"kind": "gemini",', '"kind": "gemini",\n      "createdFile": true,')],
    ];
    for (const [what, edit] of SHAPES) {
      const target = makeFixture();
      const home = mkTmp();
      expect(runInstall(target, home).status).toBe(0);
      // Phase 34.1 D-12: install writes no gemini entry now, so the gemini shape is seeded from the legacy fixture
      // (the entry an earlier install wrote when it created the settings file).
      if (what.includes("gemini entry")) plantLegacyGemini(target, "created");
      const text = readFileSync(markerPathOf(target), "utf8");
      const forged = edit(text);
      expect(forged, `premise (${what}): the edit applied`).not.toBe(text);
      expect(() => JSON.parse(forged), `premise (${what}): JSON.parse accepts it`).not.toThrow();
      writeFileSync(markerPathOf(target), forged);
      const kit = kitFilesIn(target);
      const before = new Map(kit.map((rel) => [rel, readFileSync(at(target, rel))]));
      const ru = runUninstall(target, home);
      expect(ru.status, `${what}\n${ru.stdout}`).toBe(3);
      // The marker-wide verify and the ask-rule pass's own verify both name the reason.
      expect(linesUnder(ru.stdout, "verify").filter((l) => /duplicate key/.test(l)).length, `${what}\n${ru.stdout}`).toBeGreaterThan(0);
      for (const [rel, b] of before) {
        expect(present(target, rel) && readFileSync(at(target, rel)).equals(b), `${what}: ${rel} was removed or changed\n${ru.stdout}`).toBe(true);
      }
      expect(readFileSync(markerPathOf(target), "utf8"), `${what}: the marker changed`).toBe(forged);
      const ri = runInstall(target, home);
      expect(ri.status, `${what}\n${ri.stdout}`).toBe(3);
      expect(readFileSync(markerPathOf(target), "utf8"), `${what}: install rewrote the marker`).toBe(forged);
    }
  });

  // ── special files: never read, never a hang (brief DC-3, plan 33.1-26's mkfifo-or-skip precedent) ──
  const finishedWith = (r: ReturnType<typeof spawnSync>, rel: string, what: string): void => {
    expect(r.error, `${what}: uninstall did not finish (${r.error?.message})`).toBeUndefined();
    expect(r.signal, what).toBeNull();
    const out = String(r.stdout ?? "");
    const named = out.split("\n").filter((l) => /^ {2}(left|skipped|verify)\s/.test(l) && l.includes(rel));
    expect(named.length, `${what}: no left/skipped/verify line names ${rel}\n${out}`).toBeGreaterThan(0);
  };
  const withBlockedWriter = async (fifo: string, body: () => void): Promise<void> => {
    const writer = startBlockedFifoWriter(fifo);
    try {
      await pause(300);
      expect(stillRunning(writer), "the writer did not block (premise)").toBe(true);
      body();
      await pause(300);
      expect(stillRunning(writer), `the FIFO at ${fifo} was opened: the blocked writer was released`).toBe(true);
      expect(lstatSync(fifo).isFIFO(), `the FIFO at ${fifo} was replaced or removed`).toBe(true);
    } finally {
      writer.kill("SIGKILL");
    }
  };
  const SPECIAL_CASES: ReadonlyArray<{ readonly name: string; readonly rel: string; readonly shape: "FIFO" | "directory"; readonly legacy: boolean }> = [
    { name: "(1) a ledger with no kit-file entries, a FIFO at an adapter", rel: ".claude/agents/grugops-orchestrator.md", shape: "FIFO", legacy: true },
    { name: "(2) a ledger with no kit-file entries, a directory at a skill", rel: ".claude/skills/grugops-plan/SKILL.md", shape: "directory", legacy: true },
    { name: "(3) a kit-file entry, the recorded adapter replaced by a FIFO", rel: ".claude/agents/grugops-orchestrator.md", shape: "FIFO", legacy: false },
    { name: "(5) a FIFO at a runnable", rel: "tools/grugops/host-protection.js", shape: "FIFO", legacy: false },
  ];
  for (const c of SPECIAL_CASES) {
    it(`kit-file ownership special file ${c.name}: uninstall finishes, the special file stays, and its path is reported`, async (ctx) => {
      const target = makeFixture();
      const home = mkTmp();
      expect(runInstall(target, home).status).toBe(0);
      if (c.legacy) dropKitFiles(target);
      const p = at(target, c.rel);
      const skip = plantSpecial(p, c.shape, `kit-file ownership ${c.name}`);
      if (skip !== null) {
        ctx.skip(`W50-T193: ${skipLine(skip, "the directory cases")}`);
      }
      if (c.shape === "directory") {
        const r = runUninstallBounded(target, home, 20_000);
        finishedWith(r, c.rel, c.name);
        expect(lstatSync(p).isDirectory()).toBe(true);
        return;
      }
      await withBlockedWriter(p, () => finishedWith(runUninstallBounded(target, home, 20_000), c.rel, c.name));
    });
  }

  it("kit-file ownership special file (4) AGENTS.md is a symlink to a FIFO: uninstall finishes and never opens it", async (ctx) => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const fifo = join(target, "a-fifo");
    const skip = plantSpecial(fifo, "FIFO", "kit-file ownership (4)");
    if (skip !== null) {
      ctx.skip(`W50-T193: ${skipLine(skip, "the directory cases")}`);
    }
    rmSync(join(target, "AGENTS.md"), { force: true });
    symlinkSync(fifo, join(target, "AGENTS.md"));
    await withBlockedWriter(fifo, () => finishedWith(runUninstallBounded(target, home, 20_000), "AGENTS.md", "(4)"));
    expect(lstatSync(join(target, "AGENTS.md")).isSymbolicLink()).toBe(true);
  });

  it("kit-file ownership special file (6) a ledger with no kit-file entries, the KIT SOURCE of a skill is a FIFO: it is never opened, and the skill is left", async (ctx) => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    dropKitFiles(target);
    const rel = ".claude/skills/grugops-plan/SKILL.md";
    expect(sameAsSource(target, rel), "premise: the installed skill is a verbatim copy").toBe(true);
    const other = kitCopy();
    const fifo = join(other, ...rel.split("/"));
    const skip = plantSpecial(fifo, "FIFO", "kit-file ownership (6)");
    if (skip !== null) {
      ctx.skip(`W50-T193: ${skipLine(skip, "the directory cases")}`);
    }
    await withBlockedWriter(fifo, () => {
      const r = spawnSync("node", [UNINSTALL_JS], {
        encoding: "utf8",
        timeout: 20_000,
        env: { ...process.env, INSTALL_MODE: "copy", GRUGOPS_SRC: other, GRUGOPS_HOME: home, TARGET: target },
      });
      finishedWith(r, rel, "(6)");
      const left = naming(String(r.stdout), "left", rel);
      expect(left.length, String(r.stdout)).toBe(1);
      expect(left[0]).toMatch(/install has no record of writing it/);
    });
    expect(present(target, rel), "the skill was removed although install has no record of it").toBe(true);
  });
});

// ── The kit write is all-or-nothing (plan 33.1-31, D-32, D-18) ──────────────────────────────────
//
// D-32's reason, in the human's words: it "would be risky if some kit files are updated and the ones
// that were edited are not". Before this plan the skills loop wrote first and the adapters block
// could then refuse (a render refusal, a routing-floor refusal, an unreadable source directory, a
// blocked destination), leaving new skills beside old adapters. install now builds the whole kit
// plan (every skill and every adapter destination with the exact bytes or link target, and every
// check that can refuse) before its first kit write, and writes only when nothing refused.
//
// Every case drives the committed install.js over a synthetic kit source. A "kit update" is an edit
// to every skill source between two installs, so a run that wrote any skill before refusing is seen
// as a changed skill.
describe("kit write all-or-nothing (plan 33.1-31, D-32)", () => {
  const BAD_MODEL = "claude-opus-4-1-20250805";
  const BAD_CONFIG = `{"models":{"roles":{"orchestrator":"${BAD_MODEL}"}}}\n`;
  const atRel = (t: string, rel: string): string => join(t, ...rel.split("/"));
  // Every line that says a kit file was (or would be) written, linked or unlinked.
  const KIT_WRITE_LINE = /^ {2}(materialized|copied\(verify\)|linked|unlinked|would-materialize|would-copy|would-link|would-unlink)\s/;
  const kitWriteLines = (out: string): string[] =>
    out.split("\n").filter((l) => KIT_WRITE_LINE.test(l) && /\.claude\/(skills|agents)\b/.test(l));
  const verifyLines = (out: string): string[] => out.split("\n").filter((l) => /^ {2}verify\s/.test(l));
  // The kit tree by lstat, never following a link: every directory, file (sha256 and name count),
  // link (its target) and special file under .claude/skills and .claude/agents.
  const kitState = (t: string): string => {
    const rows: string[] = [];
    const walk = (rel: string): void => {
      const abs = atRel(t, rel);
      const st = lstatSync(abs, { throwIfNoEntry: false });
      if (st === undefined) return;
      if (st.isSymbolicLink()) rows.push(`${rel} LINK ${readlinkSync(abs)}`);
      else if (st.isDirectory()) {
        rows.push(`${rel}/ DIR`);
        for (const n of readdirSync(abs).sort()) walk(`${rel}/${n}`);
      } else if (st.isFile()) {
        rows.push(`${rel} ${createHash("sha256").update(readFileSync(abs)).digest("hex")} nlink=${st.nlink}`);
      } else rows.push(`${rel} ${st.isFIFO() ? "FIFO" : "SPECIAL"}`);
    };
    walk(".claude/skills");
    walk(".claude/agents");
    return rows.join("\n");
  };
  // The kit-true file entries of the install ledger, as path → content record, serialized.
  const kitFilesOf = (t: string): string => {
    const m = JSON.parse(readFileSync(atRel(t, ".grugops/install.json"), "utf8")) as Record<string, unknown>;
    return JSON.stringify(fileRecords(m, true));
  };
  const kitUpdate = (src: string): void => {
    for (const s of SYNTH_SKILLS) {
      const p = join(src, ".claude", "skills", s, "SKILL.md");
      writeFileSync(p, readFileSync(p, "utf8") + "> kit update (plan 33.1-31 fixture)\n");
    }
  };
  const writeConfig = (t: string, body: string): void => {
    mkdirSync(join(t, ".grugops"), { recursive: true });
    writeFileSync(join(t, ".grugops", "factory.config.json"), body);
  };
  const patchGenerator = (src: string, from: string, to: string): void => {
    const p = join(src, "scripts", "generate-role-adapters.js");
    const text = readFileSync(p, "utf8");
    if (!text.includes(from)) throw new Error(`the generator twin has no patch anchor ${JSON.stringify(from)}`);
    writeFileSync(p, text.replace(from, to));
  };
  const run = (
    src: string,
    target: string,
    home: string,
    args: string[] = [],
    extra: Record<string, string> = {},
  ): { status: number | null; stdout: string; stderr: string } => {
    const r = spawnSync("node", [INSTALL_JS, "--yes", ...withAgentFlags(args)], {
      encoding: "utf8",
      timeout: 120_000,
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: home, TARGET: target, ...extra },
    });
    expect(r.error, `install did not finish: ${r.error?.message}`).toBeUndefined();
    return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
  };
  // An installed synthetic target, and its kit state and kitFiles right after that install.
  const installed = (): { src: string; target: string; home: string; kit: string; kitFiles: string } => {
    const src = makeSyntheticSrc();
    const target = makeFixture();
    const home = mkTmp();
    const r0 = run(src, target, home);
    expect(r0.status, r0.stdout).toBe(0);
    const kitFiles = kitFilesOf(target);
    expect(Object.keys(JSON.parse(kitFiles) as object).length, "premise: every kit file is recorded").toBe(
      SYNTH_ADAPTERS.length + SYNTH_SKILLS.length,
    );
    return { src, target, home, kit: kitState(target), kitFiles };
  };

  // ── Task 1: the render refusal (the tracer) ───────────────────────────────────────────────────
  it("a render refusal on a re-install after a kit update leaves every installed kit file byte-identical and the kit-file entries unchanged", () => {
    const { src, target, home, kit, kitFiles } = installed();
    kitUpdate(src);
    writeConfig(target, BAD_CONFIG);
    const r = run(src, target, home);
    expect(r.status, r.stdout).toBe(3);
    expect(r.stdout).toContain(BAD_MODEL);
    expect(verifyLines(r.stdout).some((l) => l.includes(".claude/agents/")), r.stdout).toBe(true);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(kitState(target)).toBe(kit);
    expect(kitFilesOf(target)).toBe(kitFiles);
  });

  it("the same render refusal on a fresh install writes no kit file at all, and the non-kit steps still run", () => {
    const src = makeSyntheticSrc();
    const target = makeFixture();
    const home = mkTmp();
    writeConfig(target, BAD_CONFIG);
    const r = run(src, target, home);
    expect(r.status, r.stdout).toBe(3);
    expect(r.stdout).toContain(BAD_MODEL);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(kitState(target)).toBe("");
    // The non-kit steps: the pointer block, the marker (claiming no kit file), the runnables' step.
    expect(readFileSync(join(target, "CLAUDE.md"), "utf8")).toContain("<!-- GSD:grugops-start-here -->");
    expect(kitFilesOf(target)).toBe("{}");
  });

  it("a slot-less render (the routing floor) on a re-install after a kit update leaves every kit file byte-identical", () => {
    const { src, target, home, kit, kitFiles } = installed();
    kitUpdate(src);
    patchGenerator(src, "        ...RESOLVER,", '        "(resolver block removed by this fixture)",');
    const r = run(src, target, home);
    expect(r.status, r.stdout).toBe(3);
    expect(r.stdout).toContain("was rendered without the installer's kit slot line");
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(kitState(target)).toBe(kit);
    expect(kitFilesOf(target)).toBe(kitFiles);
  });

  // ── Task 2: every other refusal on the kit path ───────────────────────────────────────────────
  for (const which of ["agents", "skills"] as const) {
    it(`an unreadable ${which} source directory: no kit file is written or changed, and a verify names the directory`, (ctx) => {
      if (MODE_000_SKIP !== null) ctx.skip(MODE_000_SKIP); // chmod 000 is not a fixture there (measured)
      const { src, target, home, kit, kitFiles } = installed();
      kitUpdate(src);
      const dir = join(src, ".claude", which);
      chmodSync(dir, 0o000); // mode-census: access-denial
      try {
        let readable = true;
        try {
          readdirSync(dir);
        } catch {
          readable = false;
        }
        expect(readable, "premise: chmod 000 made the directory unreadable").toBe(false);
        const r = run(src, target, home);
        expect(r.status, r.stdout).toBe(3);
        expect(verifyLines(r.stdout).some((l) => l.includes(`cannot read ${dir}`)), r.stdout).toBe(true);
        expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
        expect(kitState(target)).toBe(kit);
        expect(kitFilesOf(target)).toBe(kitFiles);
        // A fresh target: nothing of the kit at all.
        const fresh = makeFixture();
        const rf = run(src, fresh, mkTmp());
        expect(rf.status, rf.stdout).toBe(3);
        expect(kitState(fresh)).toBe("");
      } finally {
        chmodSync(dir, 0o755); // mode-census: restore
      }
    });
  }

  // The --migrate symlink step (Pitfall 1). Install's own link at a resolver adapter is the link an
  // install made before the render: readlink equals this checkout's adapter source (uninstall's
  // removeKitAdapters names the same path). It is unlinked in the write phase, just before the file
  // is materialized, and only when nothing refused.
  const migrateFixture = (ctx: TestContext): { src: string; target: string; home: string; dest: string; own: string } => {
    const src = makeSyntheticSrc();
    const target = makeOldLayoutFixture();
    const home = mkTmp();
    const adapter = SYNTH_ADAPTERS.includes("grugops-orchestrator.md") ? "grugops-orchestrator.md" : SYNTH_ADAPTERS[0];
    const dest = join(target, ".claude", "agents", adapter);
    const own = join(src, ".claude", "agents", adapter);
    rmSync(dest, { force: true });
    const skip = stageSymlinkOrSkip(own, dest, "install's own link at a resolver adapter", "plan 33.1-31 --migrate cases");
    if (skip !== null) ctx.skip(`W50-T193: ${skipLine(skip, "the --migrate all-or-nothing cases")}`);
    return { src, target, home, dest, own };
  };

  it("--migrate: install's own link at a resolver adapter is unlinked and re-materialized on success", (ctx) => {
    const f = migrateFixture(ctx);
    const ownBefore = readFileSync(f.own, "utf8");
    const r = run(f.src, f.target, f.home, ["--migrate", "--backup-edited-kit"]);
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout.split("\n").some((l) => /^ {2}unlinked\s/.test(l) && l.includes(f.dest)), r.stdout).toBe(true);
    expect(lstatSync(f.dest).isSymbolicLink()).toBe(false);
    expect(readFileSync(f.dest, "utf8")).toContain("grugops:materialized-kit");
    expect(readFileSync(f.own, "utf8")).toBe(ownBefore);
  });

  it("--migrate with a render refusal: install's own link is NOT unlinked, and no kit file changes", (ctx) => {
    const f = migrateFixture(ctx);
    // The legacy config is carried forward to .grugops/factory.config.json by pre-step 1, and the
    // render then refuses its models value.
    writeFileSync(join(f.target, "agent-factory", "config", "factory.config.json"), BAD_CONFIG);
    const kit = kitState(f.target);
    const ownBefore = readFileSync(f.own, "utf8");
    const r = run(f.src, f.target, f.home, ["--migrate", "--backup-edited-kit"]);
    expect(r.status, r.stdout).toBe(3);
    expect(r.stdout).toContain(BAD_MODEL);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(lstatSync(f.dest).isSymbolicLink()).toBe(true);
    expect(readlinkSync(f.dest)).toBe(f.own);
    expect(kitState(f.target)).toBe(kit);
    expect(readFileSync(f.own, "utf8")).toBe(ownBefore);
  });

  it("--migrate: a link at a resolver adapter that is not install's own is a refusal — nothing is unlinked, nothing is written through it, and no kit file changes", (ctx) => {
    const src = makeSyntheticSrc();
    const target = makeOldLayoutFixture({ symlink: true });
    const skip = stageOldLayoutSymlinkAdapter(target, "plan 33.1-31: a foreign link under --migrate");
    if (skip !== null) {
      ctx.skip(`W50-T193: ${skipLine(skip, "the --migrate all-or-nothing cases")}`);
    }
    const dest = join(target, ".claude", "agents", "grugops-orchestrator.md");
    const clone = join(target, "source-clone", "orchestrator-src.md");
    const cloneBefore = readFileSync(clone, "utf8");
    const linkBefore = readlinkSync(dest);
    const kit = kitState(target);
    const r = run(src, target, mkTmp(), ["--migrate", "--backup-edited-kit"]);
    expect(r.status, r.stdout).toBe(3);
    expect(verifyLines(r.stdout).some((l) => lineNamesPath(l, dest)), r.stdout).toBe(true);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(readlinkSync(dest)).toBe(linkBefore);
    expect(readFileSync(clone, "utf8")).toBe(cloneBefore);
    expect(kitState(target)).toBe(kit);
  });

  it("DRY_RUN with a refusal: the preview reports the refusal and names no would-write line for any kit file", () => {
    const { src, target, home, kit } = installed();
    kitUpdate(src);
    writeConfig(target, BAD_CONFIG);
    const r = run(src, target, home, [], { DRY_RUN: "1" });
    expect(r.stdout).toContain(BAD_MODEL);
    expect(r.status, r.stdout).toBe(3);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(kitState(target)).toBe(kit);
    // A fresh target's preview too.
    const fresh = makeFixture();
    writeConfig(fresh, BAD_CONFIG);
    const rf = run(src, fresh, mkTmp(), [], { DRY_RUN: "1" });
    expect(kitWriteLines(rf.stdout), rf.stdout).toEqual([]);
  });

  // ── THE CLASS CASE: a refusal at ANY kit destination refuses the whole kit write ─────────────────
  //
  // The kit paths come from the baseline install's own record (kitFiles), never typed here, and the
  // count is asserted. At each path, one shape at a time: a FIFO, a dangling link, a link to a file
  // outside the target, and a hard link to a file outside the target. On the way: each skill
  // directory replaced by a regular file, .claude/skills replaced by a FIFO, and .claude/agents
  // replaced by a link to a directory outside the target. Every run must exit 3 with a verify naming
  // the path, write or unlink no kit file, and leave the whole kit tree (the planted object included)
  // and every outside file exactly as it was.
  it("a link, FIFO, hard link or non-directory at or on the way to ANY kit path refuses the whole kit write", () => {
    const { src, target: base, home, kitFiles } = installed();
    const paths = Object.keys(JSON.parse(kitFiles) as object).sort();
    expect(paths.length).toBe(SYNTH_ADAPTERS.length + SYNTH_SKILLS.length);
    kitUpdate(src);
    const outside = mkTmp();
    const failures: string[] = [];
    const skips: string[] = [];
    let n = 0;
    const one = (name: string, named: string, plant: (t: string) => string | null): void => {
      const t = mkTmp();
      cpSync(base, t, { recursive: true });
      const skipped = plant(t);
      if (skipped !== null) {
        skips.push(`${name}: ${skipped}`);
        return;
      }
      n += 1;
      const before = kitState(t);
      const outBefore = kitStateOf(outside);
      const r = run(src, t, home);
      const problems: string[] = [];
      if (r.status !== 3) problems.push(`exit ${r.status}`);
      if (!verifyLines(r.stdout).some((l) => l.includes(named))) problems.push(`no verify names ${named}`);
      const writes = kitWriteLines(r.stdout);
      if (writes.length > 0) problems.push(`kit write lines: ${writes.length} (first: ${writes[0].trim()})`);
      if (kitState(t) !== before) problems.push("the kit tree changed");
      if (kitStateOf(outside) !== outBefore) problems.push("a file outside the target changed");
      if (/\n\s+at .+\(.+:\d+:\d+\)/.test(r.stderr)) problems.push("a stack trace");
      if (problems.length > 0) failures.push(`${name}: ${problems.join("; ")}`);
    };
    for (const [i, rel] of paths.entries()) {
      one(`${rel} FIFO`, rel, (t) => {
        rmSync(atRel(t, rel), { force: true });
        const s = stageShapeOrSkip("FIFO", atRel(t, rel), "plan 33.1-31 kit class case");
        return s === null ? null : s.reason;
      });
      one(`${rel} dangling link`, rel, (t) => {
        rmSync(atRel(t, rel), { force: true });
        symlinkSync(join(outside, `nothing-${i}`), atRel(t, rel));
        return null;
      });
      one(`${rel} link to an outside file`, rel, (t) => {
        writeFileSync(join(outside, `victim-${i}.md`), `outside file ${i}\n`);
        rmSync(atRel(t, rel), { force: true });
        symlinkSync(join(outside, `victim-${i}.md`), atRel(t, rel));
        return null;
      });
      one(`${rel} hard link`, rel, (t) => {
        const other = join(outside, `hard-${i}-${n}.md`);
        writeFileSync(other, readFileSync(atRel(t, rel)));
        rmSync(atRel(t, rel), { force: true });
        linkSync(other, atRel(t, rel));
        return null;
      });
    }
    for (const s of SYNTH_SKILLS) {
      const dir = `.claude/skills/${s}`;
      one(`${dir} is a regular file`, dir, (t) => {
        rmSync(atRel(t, dir), { recursive: true, force: true });
        writeFileSync(atRel(t, dir), "not a directory\n");
        return null;
      });
    }
    one(".claude/skills is a FIFO", ".claude/skills", (t) => {
      rmSync(atRel(t, ".claude/skills"), { recursive: true, force: true });
      const s = stageShapeOrSkip("FIFO", atRel(t, ".claude/skills"), "plan 33.1-31 kit class case");
      return s === null ? null : s.reason;
    });
    one(".claude/agents is a link to an outside directory", ".claude/agents", (t) => {
      const moved = join(outside, `agents-${n}`);
      cpSync(atRel(t, ".claude/agents"), moved, { recursive: true });
      rmSync(atRel(t, ".claude/agents"), { recursive: true, force: true });
      symlinkSync(moved, atRel(t, ".claude/agents"));
      return null;
    });
    // W50-T193 (Phase 50): an arm whose fixture this host refuses is printed here and the other arms still run (a
    // partial case, not an early return).
    for (const s of skips) console.warn(`W50-T193: SKIPPED ${s}`);
    expect(n, "no case ran").toBeGreaterThan(0);
    expect(failures, failures.join("\n")).toEqual([]);
  }, 900_000);

  // ── RED-TEAM FIXES OF PLAN 33.1-31 (brief §3) ────────────────────────────────────────────────────
  //
  // The whole target by lstat (never following a link): every directory, file (sha256), link (its
  // target) and special file. A refused --migrate must leave it exactly as it was.
  const treeState = (t: string): string => {
    const rows: string[] = [];
    const walk = (rel: string): void => {
      const abs = rel === "" ? t : atRel(t, rel);
      for (const n of readdirSync(abs).sort()) {
        const r = rel === "" ? n : `${rel}/${n}`;
        const st = lstatSync(atRel(t, r));
        if (st.isSymbolicLink()) rows.push(`${r} LINK ${readlinkSync(atRel(t, r))}`);
        else if (st.isDirectory()) {
          rows.push(`${r}/ DIR`);
          walk(r);
        } else if (st.isFile()) rows.push(`${r} ${createHash("sha256").update(readFileSync(atRel(t, r))).digest("hex")}`);
        else rows.push(`${r} SPECIAL`);
      }
    };
    walk("");
    return rows.join("\n");
  };
  // An old in-repo layout whose every adapter is install's OWN link (the link a pre-render --symlink
  // install made: readlink equals this checkout's adapter source), as the red-team built it.
  const ownLinkOldLayout = (ctx: TestContext): { src: string; target: string; home: string } => {
    const src = makeSyntheticSrc();
    const target = makeOldLayoutFixture();
    rmSync(join(target, ".claude", "agents", "grugops-orchestrator.md"), { force: true });
    for (const a of SYNTH_ADAPTERS) {
      const skip = stageSymlinkOrSkip(join(src, ".claude", "agents", a), join(target, ".claude", "agents", a), "install's own adapter link", "red-team B1 of plan 33.1-31");
      if (skip !== null) ctx.skip(`W50-T193: ${skipLine(skip, "the B1 fix-and-re-run cases")}`);
    }
    return { src, target, home: mkTmp() };
  };
  const everyAdapterMaterialized = (t: string): string[] => {
    const bad: string[] = [];
    for (const a of SYNTH_ADAPTERS) {
      const p = join(t, ".claude", "agents", a);
      const st = lstatSync(p, { throwIfNoEntry: false });
      if (st === undefined || !st.isFile()) bad.push(`${a}: ${st === undefined ? "absent" : "not a regular file"}`);
      else if (!readFileSync(p, "utf8").includes("grugops:materialized-kit")) bad.push(`${a}: not materialized`);
    }
    return bad;
  };
  const sourceAdapters = (src: string): string => kitStateOf(join(src, ".claude", "agents"));
  const LEGACY = "agent-factory/config/factory.config.json";
  const GOOD_LEGACY = '{ "_edited": "FIXED-BY-THE-USER" }\n';

  for (const dry of [false, true]) {
    it(`B1: a --migrate whose kit plan refuses (a bad legacy models value) changes NOTHING${dry ? " (DRY_RUN)" : ""}, and after the fix a re-run of --migrate completes`, (ctx) => {
      const f = ownLinkOldLayout(ctx);
      writeFileSync(atRel(f.target, LEGACY), BAD_CONFIG);
      const before = treeState(f.target);
      const srcBefore = sourceAdapters(f.src);
      const r = run(f.src, f.target, f.home, ["--migrate", "--backup-edited-kit"], dry ? { DRY_RUN: "1" } : {});
      expect(r.status, r.stdout).toBe(3);
      expect(r.stdout).toContain(BAD_MODEL);
      expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
      // Nothing of the migration happened: the legacy config is where it was (no .bak), the in-repo
      // agent-factory/ was not renamed, no marker was written, every own link is still in place.
      expect(treeState(f.target), r.stdout).toBe(before);
      expect(readdirSync(f.home), "the kit home was not written").toEqual([]);
      expect(sourceAdapters(f.src)).toBe(srcBefore);
      if (dry) return;
      // The fix, then --migrate again: the full migration runs.
      writeFileSync(atRel(f.target, LEGACY), GOOD_LEGACY);
      const r2 = run(f.src, f.target, f.home, ["--migrate", "--backup-edited-kit"]);
      expect(r2.status, r2.stdout).toBe(0);
      expect(r2.stdout).not.toContain("already migrated");
      expect(everyAdapterMaterialized(f.target), r2.stdout).toEqual([]);
      expect(readFileSync(atRel(f.target, ".grugops/factory.config.json"), "utf8")).toBe(GOOD_LEGACY);
      expect(existsSync(atRel(f.target, LEGACY)), "the legacy config was renamed aside").toBe(false);
      expect(existsSync(atRel(f.target, ".grugops/install.json"))).toBe(true);
      expect(sourceAdapters(f.src)).toBe(srcBefore);
    });
  }

  it("B1: a --migrate whose kit plan refuses (a foreign link at one adapter path) changes NOTHING, and after the link is removed a re-run of --migrate completes", (ctx) => {
    const f = ownLinkOldLayout(ctx);
    const outside = mkTmp();
    writeFileSync(join(outside, "victim.md"), "outside file\n");
    const foreign = join(f.target, ".claude", "agents", SYNTH_ADAPTERS[0]);
    rmSync(foreign);
    symlinkSync(join(outside, "victim.md"), foreign);
    const before = treeState(f.target);
    const r = run(f.src, f.target, f.home, ["--migrate", "--backup-edited-kit"]);
    expect(r.status, r.stdout).toBe(3);
    expect(verifyLines(r.stdout).some((l) => lineNamesPath(l, foreign)), r.stdout).toBe(true);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(treeState(f.target), r.stdout).toBe(before);
    expect(readFileSync(join(outside, "victim.md"), "utf8")).toBe("outside file\n");
    rmSync(foreign);
    const r2 = run(f.src, f.target, f.home, ["--migrate", "--backup-edited-kit"]);
    expect(r2.status, r2.stdout).toBe(0);
    expect(everyAdapterMaterialized(f.target), r2.stdout).toEqual([]);
    expect(readFileSync(join(outside, "victim.md"), "utf8")).toBe("outside file\n");
  });

  it("B1: a plain re-install replaces install's own link at every resolver path (one rule, not only under --migrate); a foreign link among them still refuses the whole kit", () => {
    // The state the committed build left after a refused --migrate: a marker, and install's own
    // links at every adapter and at the resolver skill.
    const { src, target, home } = installed();
    const own = (rel: string): string => join(src, ...rel.split("/"));
    const resolverRels = [...SYNTH_ADAPTERS.map((a) => `.claude/agents/${a}`), ".claude/skills/grugops/SKILL.md"];
    for (const rel of resolverRels) {
      rmSync(atRel(target, rel));
      symlinkSync(own(rel), atRel(target, rel));
    }
    const srcBefore = kitStateOf(join(src, ".claude"));
    // A foreign link among them: the whole kit is refused, every own link stays.
    const outside = mkTmp();
    writeFileSync(join(outside, "victim.md"), "outside file\n");
    const t2 = mkTmp();
    cpSync(target, t2, { recursive: true, verbatimSymlinks: true });
    rmSync(atRel(t2, resolverRels[0]));
    symlinkSync(join(outside, "victim.md"), atRel(t2, resolverRels[0]));
    const kit2 = kitState(t2);
    const rf = run(src, t2, home);
    expect(rf.status, rf.stdout).toBe(3);
    expect(kitWriteLines(rf.stdout), rf.stdout).toEqual([]);
    expect(kitState(t2)).toBe(kit2);
    // Own links only: each is unlinked and materialized, and the kit source is untouched. D-32 (plan
    // 33.1-32): the marker records the regular files install wrote here, so a link now is possibly
    // edited, and the run needs consent (each backup is a link with the same target).
    const r = run(src, target, home, ["--backup-edited-kit"]);
    expect(r.status, r.stdout).toBe(0);
    const unlinked = r.stdout.split("\n").filter((l) => /^ {2}unlinked\s/.test(l));
    expect(unlinked.length, r.stdout).toBe(resolverRels.length);
    expect(everyAdapterMaterialized(target), r.stdout).toEqual([]);
    expect(lstatSync(atRel(target, ".claude/skills/grugops/SKILL.md")).isFile()).toBe(true);
    expect(kitStateOf(join(src, ".claude"))).toBe(srcBefore);
    const kf = JSON.parse(kitFilesOf(target)) as Record<string, string>;
    for (const rel of resolverRels) expect(kf[rel], rel).toMatch(/^sha256:/);
  });

  it("B1: a plain install over an old layout with install's own links completes (no dead end outside --migrate)", (ctx) => {
    const f = ownLinkOldLayout(ctx);
    const srcBefore = sourceAdapters(f.src);
    // D-32 (plan 33.1-32): the old layout's regular kit files have no record and differ from the kit
    // source, so the run needs consent.
    const r = run(f.src, f.target, f.home, ["--backup-edited-kit"]);
    expect(r.status, r.stdout).toBe(0);
    expect(everyAdapterMaterialized(f.target), r.stdout).toEqual([]);
    expect(sourceAdapters(f.src)).toBe(srcBefore);
  });

  // B3: the DRY_RUN preview of --migrate renders with exactly the configuration the real run renders
  // with (the legacy config --migrate carries forward), so its decisions are the real run's.
  const modelsOf = (out: string, verb: RegExp): string[] =>
    out
      .split("\n")
      .map((l) => new RegExp(`^ {2}${verb.source}\\s+(\\.claude/agents/\\S+) \\(KIT=.*, model=([^)]+)\\)`).exec(l))
      .filter((m): m is RegExpExecArray => m !== null)
      .map((m) => `${m[1]} ${m[2]}`)
      .sort();
  it("B3: DRY_RUN --migrate previews the adapters with the models the real --migrate installs (a valid legacy preset)", () => {
    const a = makeOldLayoutFixture();
    writeFileSync(atRel(a, LEGACY), '{"models":{"preset":"tiered"}}\n');
    const b = mkTmp();
    cpSync(a, b, { recursive: true });
    const src = makeSyntheticSrc();
    const dry = run(src, a, mkTmp(), ["--migrate", "--backup-edited-kit"], { DRY_RUN: "1" });
    const real = run(src, b, mkTmp(), ["--migrate", "--backup-edited-kit"]);
    expect(real.status, real.stdout).toBe(0);
    expect(dry.status, dry.stdout).toBe(0);
    const realModels = modelsOf(real.stdout, /materialized/);
    expect(realModels.length, real.stdout).toBe(SYNTH_ADAPTERS.length);
    expect(realModels.some((l) => !l.endsWith(" inherit")), "premise: the preset resolves some role to a non-inherit model").toBe(true);
    expect(modelsOf(dry.stdout, /would-materialize/)).toEqual(realModels);
  });

  it("B3: DRY_RUN --migrate with a legacy models value the render refuses exits 3, as the real run does", () => {
    const a = makeOldLayoutFixture();
    writeFileSync(atRel(a, LEGACY), BAD_CONFIG);
    const b = mkTmp();
    cpSync(a, b, { recursive: true });
    const src = makeSyntheticSrc();
    const dry = run(src, a, mkTmp(), ["--migrate", "--backup-edited-kit"], { DRY_RUN: "1" });
    const real = run(src, b, mkTmp(), ["--migrate", "--backup-edited-kit"]);
    expect(real.status, real.stdout).toBe(3);
    expect(dry.status, dry.stdout).toBe(3);
    expect(dry.stdout).toContain(BAD_MODEL);
    expect(kitWriteLines(dry.stdout), dry.stdout).toEqual([]);
  });

  // B2, end to end. Two kit names that differ only by case name one file on a case-insensitive
  // target. The pure predicate is tested in install/kit-plan-limits.test.ts; this runs only where the
  // local filesystem holds two such names (so the synthetic kit source can carry both). Elsewhere the
  // case is reported skipped (W50-T255, T-50-33).
  it("B2: two kit skills whose names differ only by case refuse the whole kit (copy, --symlink and DRY_RUN)", (ctx) => {
    const probe = mkTmp();
    writeFileSync(join(probe, "a"), "a");
    let caseSensitive = false;
    try {
      writeFileSync(join(probe, "A"), "A", { flag: "wx" });
      caseSensitive = readdirSync(probe).length === 2;
    } catch {
      caseSensitive = false;
    }
    if (!caseSensitive) {
      ctx.skip(
        `W50-T255: SKIPPED B2 end-to-end: the temporary filesystem at ${tmpdir()} is case-insensitive, so a synthetic kit ` +
          `source cannot hold two names that differ only by case. The collision predicate is covered by ` +
          `install/kit-plan-limits.test.ts.`,
      );
    }
    const src = makeSyntheticSrc();
    mkdirSync(join(src, ".claude", "skills", "GRUGOPS-GATE"), { recursive: true });
    writeFileSync(join(src, ".claude", "skills", "GRUGOPS-GATE", "SKILL.md"), "> a second gate skill\n");
    for (const [label, args, extra] of [
      ["copy", [], {}],
      ["--symlink", ["--symlink"], { INSTALL_MODE: "symlink" }],
      ["DRY_RUN", [], { DRY_RUN: "1" }],
    ] as const) {
      const t = makeFixture();
      const r = run(src, t, mkTmp(), [...args], { ...extra });
      expect(r.status, `${label}: ${r.stdout}`).toBe(3);
      expect(verifyLines(r.stdout).some((l) => l.includes("GRUGOPS-GATE") && l.includes("grugops-gate")), `${label}: ${r.stdout}`).toBe(true);
      expect(kitWriteLines(r.stdout), label).toEqual([]);
      expect(kitState(t), label).toBe("");
    }
  });

  // Borderline (a): a target so deep that some kit destinations are over the platform path limit.
  // The limit is PATH_MAX including the terminating NUL (install/kit-plan-limits.test.ts pins the
  // constant install uses to this value).
  it("borderline (a): a kit destination over the platform path limit refuses the whole kit before the first write", () => {
    const pathMax = process.platform === "linux" ? 4096 : 1024;
    const longest = [...SYNTH_ADAPTERS].sort((x, y) => y.length - x.length)[0];
    const tail = `/.claude/agents/${longest}`;
    const base = mkTmp();
    // Deep enough that the longest adapter path is exactly one byte over, while every skill path
    // (shorter) still fits: the case a per-write refusal would turn into a mixed kit.
    let t = base;
    const want = pathMax - Buffer.byteLength(tail); // the target length that puts `tail` at PATH_MAX bytes
    while (Buffer.byteLength(t) < want - 120) t = join(t, "d".repeat(100));
    t = join(t, "e".repeat(want - Buffer.byteLength(t) - 1));
    expect(Buffer.byteLength(t + tail)).toBe(pathMax);
    expect(Buffer.byteLength(t + "/.claude/skills/grugops/SKILL.md")).toBeLessThan(pathMax);
    mkdirSync(t, { recursive: true });
    const src = makeSyntheticSrc();
    for (const dry of [false, true]) {
      const r = run(src, t, mkTmp(), [], dry ? { DRY_RUN: "1" } : {});
      expect(r.status, r.stdout).toBe(3);
      expect(verifyLines(r.stdout).some((l) => l.includes(longest) && /path limit/.test(l)), r.stdout).toBe(true);
      expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
      expect(existsSync(join(t, ".claude", "skills")), "no skill was written").toBe(false);
    }
  });

  // Borderline (b): a kit destination this process cannot write. The plan checks writability (the
  // nearest existing directory for a create, the file for a rewrite) before the first write.
  it("borderline (b): an unwritable existing .claude/agents (a create) or an unwritable skill file (a rewrite) refuses the whole kit", (ctx) => {
    // Each half asks its PREMISE after its own chmod (stillWritable): a half whose mode does not take on this host is
    // skipped with its reason (W50-T199, W50-T200), and the case is then reported skipped, never passed.
    const skipped: string[] = [];
    // A create into a directory mode 555.
    const src = makeSyntheticSrc();
    const t = makeFixture();
    mkdirSync(join(t, ".claude", "agents"), { recursive: true });
    chmodSync(join(t, ".claude", "agents"), 0o555); // mode-census: access-denial
    try {
      if (stillWritable(join(t, ".claude", "agents"))) {
        skipped.push(`W50-T199: the create half: a directory at mode 0555 still takes a write on this host (${process.platform})`);
      } else {
        const r = run(src, t, mkTmp());
        expect(r.status, r.stdout).toBe(3);
        expect(verifyLines(r.stdout).some((l) => lineNamesPath(l, join(t, ".claude", "agents")) && /not writable/.test(l)), r.stdout).toBe(true);
        expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
        expect(existsSync(join(t, ".claude", "skills")), "no skill was written").toBe(false);
      }
    } finally {
      chmodSync(join(t, ".claude", "agents"), 0o755); // mode-census: restore
    }
    // A rewrite of a skill file mode 444 after a kit update.
    const { src: s2, target, home, kit, kitFiles } = installed();
    kitUpdate(s2);
    const ro = join(target, ".claude", "skills", "grugops-gate", "SKILL.md");
    chmodSync(ro, 0o444); // mode-census: access-denial
    const kitRo = kitState(target);
    try {
      if (stillWritable(ro)) {
        skipped.push(`W50-T200: the rewrite half: a file at mode 0444 still takes a write on this host (${process.platform})`);
      } else {
        const r = run(s2, target, home);
        expect(r.status, r.stdout).toBe(3);
        expect(verifyLines(r.stdout).some((l) => lineNamesPath(l, ro) && /not writable/.test(l)), r.stdout).toBe(true);
        expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
        expect(kitState(target)).toBe(kitRo);
        expect(kitRo, "premise: kitState does not see the mode, so the 444 file reads as the installed one").toBe(kit);
        expect(kitFilesOf(target)).toBe(kitFiles);
      }
    } finally {
      chmodSync(ro, 0o644); // mode-census: restore
    }
    if (skipped.length > 0) ctx.skip(skipped.join("; "));
  });

  // The state of a directory outside the target (files, links, special files), by lstat.
  function kitStateOf(dir: string): string {
    const rows: string[] = [];
    const walk = (rel: string): void => {
      const abs = rel === "" ? dir : join(dir, rel);
      for (const n of readdirSync(abs).sort()) {
        const r = rel === "" ? n : `${rel}/${n}`;
        const st = lstatSync(join(dir, r));
        if (st.isSymbolicLink()) rows.push(`${r} LINK ${readlinkSync(join(dir, r))}`);
        else if (st.isDirectory()) walk(r);
        else if (st.isFile()) rows.push(`${r} ${createHash("sha256").update(readFileSync(join(dir, r))).digest("hex")}`);
        else rows.push(`${r} SPECIAL`);
      }
    };
    walk("");
    return rows.join("\n");
  }
});

// ── kit re-install (D-32, plan 33.1-32) ───────────────────────────────────────────────────────────
//
// D-32, the human's answer on the install-side kit overwrite: re-install never silently overwrites a
// grugops kit file (`.claude/agents/grugops-*.md`, `.claude/skills/grugops*/SKILL.md`) the user
// edited. Before any kit write a pre-flight finds every edited kit file: one that no longer holds its
// `kitFiles` record, or, with no usable record, one that differs from the current kit source. Then
// install either backs up every edited file and writes the whole kit, or writes no kit file at all.
// Only a terminal answer or `--backup-edited-kit` consents; `--yes` never does.
//
// Every case drives the committed install.js over a synthetic kit source. A "kit update" changes
// every skill source, every role's `One job` line (so every rendered adapter's description changes)
// and the kit VERSION, so a run that refreshed any unedited kit file is seen as a changed file.
describe("kit re-install (D-32, plan 33.1-32)", () => {
  const atRel = (t: string, rel: string): string => join(t, ...rel.split("/"));
  const BACKUP_MARK = ".grugops-edited-";
  const KIT_WRITE_LINE = /^ {2}(materialized|copied\(verify\)|linked|unlinked|would-materialize|would-copy|would-link|would-unlink)\s/;
  const kitWriteLines = (out: string): string[] =>
    out.split("\n").filter((l) => KIT_WRITE_LINE.test(l) && /\.claude\/(skills|agents)\b/.test(l));
  const verifyLines = (out: string): string[] => out.split("\n").filter((l) => /^ {2}verify\s/.test(l));
  // The kit tree by lstat, never following a link. Backups are listed separately (withBackups).
  const kitState = (t: string, withBackups = false): string => {
    const rows: string[] = [];
    const walk = (rel: string): void => {
      const abs = atRel(t, rel);
      const st = lstatSync(abs, { throwIfNoEntry: false });
      if (st === undefined) return;
      if (!withBackups && rel.includes(BACKUP_MARK)) return;
      if (st.isSymbolicLink()) rows.push(`${rel} LINK ${readlinkSync(abs)}`);
      else if (st.isDirectory()) {
        rows.push(`${rel}/ DIR`);
        for (const n of readdirSync(abs).sort()) walk(`${rel}/${n}`);
      } else if (st.isFile()) {
        rows.push(`${rel} ${createHash("sha256").update(readFileSync(abs)).digest("hex")} nlink=${st.nlink}`);
      } else rows.push(`${rel} ${st.isFIFO() ? "FIFO" : "SPECIAL"}`);
    };
    walk(".claude/skills");
    walk(".claude/agents");
    return rows.join("\n");
  };
  // Every backup install made under the kit directories (relative paths, sorted).
  const backupsIn = (t: string): string[] => {
    const out: string[] = [];
    const walk = (rel: string): void => {
      const st = lstatSync(atRel(t, rel), { throwIfNoEntry: false });
      if (st === undefined) return;
      if (rel.includes(BACKUP_MARK)) out.push(rel);
      else if (st.isDirectory() && !st.isSymbolicLink()) for (const n of readdirSync(atRel(t, rel))) walk(`${rel}/${n}`);
    };
    walk(".claude");
    return out.sort();
  };
  const markerOf = (t: string): Record<string, unknown> =>
    JSON.parse(readFileSync(atRel(t, ".grugops/install.json"), "utf8")) as Record<string, unknown>;
  const writeMarkerJson = (t: string, m: Record<string, unknown>): void =>
    writeFileSync(atRel(t, ".grugops/install.json"), JSON.stringify(m, null, 2) + "\n");
  // The kit-true file entries of the install ledger, as path → content record.
  const kitFilesOf = (t: string): Record<string, string> | null => fileRecords(markerOf(t), true);
  const V1 = "0.0.0-synthetic";
  const V2 = "0.0.1-synthetic";
  // A kit update: every skill source, every role's `One job` line, and the kit VERSION.
  const kitUpdate = (src: string): void => {
    for (const s of SYNTH_SKILLS) {
      const p = join(src, ".claude", "skills", s, "SKILL.md");
      writeFileSync(p, readFileSync(p, "utf8") + "> kit update (plan 33.1-32 fixture)\n");
    }
    const roles = join(src, "agent-factory", "roles");
    let changed = 0;
    for (const n of readdirSync(roles)) {
      if (!n.endsWith(".md")) continue;
      const p = join(roles, n);
      const text = readFileSync(p, "utf8");
      // Prefixed, so the first sentence (the adapter description) changes.
      const next = text.replace(/(## One job\n)([^\n]+)/, "$1Updated: $2");
      if (next !== text) {
        writeFileSync(p, next);
        changed += 1;
      }
    }
    expect(changed, "premise: the kit update changed role files").toBeGreaterThan(0);
    writeFileSync(join(src, "agent-factory", "VERSION"), `${V2}\n`);
  };
  const EDITED = SYNTH_ADAPTERS[0];
  const EDITED_REL = `.claude/agents/${EDITED}`;
  const EDIT_LINE = "> my own note, kept by D-32\n";
  const editAdapter = (t: string, rel = EDITED_REL): Buffer => {
    const p = atRel(t, rel);
    writeFileSync(p, readFileSync(p, "utf8") + EDIT_LINE);
    return readFileSync(p);
  };
  type Run = { status: number | null; stdout: string; stderr: string };
  const run = (src: string, target: string, home: string, args: string[] = [], extra: Record<string, string> = {}): Run => {
    const r = spawnSync("node", [INSTALL_JS, "--yes", ...withAgentFlags(args)], {
      encoding: "utf8",
      timeout: 120_000,
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: home, TARGET: target, ...extra },
    });
    expect(r.error, `install did not finish: ${r.error?.message}`).toBeUndefined();
    return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
  };
  // An installed synthetic target (kit v1).
  const installed = (): { src: string; target: string; home: string } => {
    const src = makeSyntheticSrc();
    const target = makeFixture();
    const home = mkTmp();
    const r0 = run(src, target, home);
    expect(r0.status, r0.stdout).toBe(0);
    expect(Object.keys(kitFilesOf(target) ?? {}).length, "premise: every kit file is recorded").toBe(
      SYNTH_ADAPTERS.length + SYNTH_SKILLS.length,
    );
    expect(markerOf(target).kitVersion).toBe(V1);
    return { src, target, home };
  };
  // What a fresh install of `src` writes (the reference for "the whole kit is the updated render").
  const freshKit = (src: string, home: string): { kit: string; kitRecords: Record<string, string> | null } => {
    const t = makeFixture();
    const r = run(src, t, home);
    expect(r.status, r.stdout).toBe(0);
    return { kit: kitState(t), kitRecords: kitFilesOf(t) };
  };

  // ── Task 1: the tracer ────────────────────────────────────────────────────────────────────────
  it("no terminal, --yes: an edited adapter over a kit update → exit 3, a verify naming it and --backup-edited-kit, and NO kit file changes (no mixed kit)", () => {
    const { src, target, home } = installed();
    const before = kitFilesOf(target);
    kitUpdate(src);
    const edited = editAdapter(target);
    const kit = kitState(target);
    const r = run(src, target, home);
    expect(r.status, r.stdout).toBe(3);
    const v = verifyLines(r.stdout).filter((l) => l.includes("--backup-edited-kit"));
    expect(v.length, r.stdout).toBe(1);
    expect(v[0]).toContain(EDITED_REL);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    // Every kit file, edited and unedited, is byte-identical to its state before the re-install.
    expect(kitState(target)).toBe(kit);
    expect(readFileSync(atRel(target, EDITED_REL)).equals(edited)).toBe(true);
    expect(backupsIn(target)).toEqual([]);
    // kitFiles is unchanged: every entry still holds, and the edited file keeps its record (what
    // install last wrote there), so restoring the file is a true remedy (see the restore case).
    expect(kitFilesOf(target)).toEqual(before);
    // The non-kit steps still ran: the marker was rewritten, and the CLAUDE.md pointer is there.
    expect(r.stdout).toMatch(/\.grugops\/install\.json \(marker\)/);
    expect(readFileSync(join(target, "CLAUDE.md"), "utf8")).toContain("<!-- GSD:grugops-start-here -->");
  });

  it("the remedy 'restore them first' is true: after a refusal, the file restored to what install wrote holds its record again, and the next run refreshes the whole kit with no flag", () => {
    const { src, target, home } = installed();
    const original = readFileSync(atRel(target, EDITED_REL));
    kitUpdate(src);
    editAdapter(target);
    const r = run(src, target, home);
    expect(r.status, r.stdout).toBe(3);
    writeFileSync(atRel(target, EDITED_REL), original);
    const r2 = run(src, target, home);
    expect(r2.status, r2.stdout).toBe(0);
    expect(r2.stdout).not.toMatch(/edited-kit|--backup-edited-kit/);
    expect(backupsIn(target)).toEqual([]);
    const fresh = freshKit(src, home);
    expect(kitState(target)).toBe(fresh.kit);
    expect(kitFilesOf(target)).toEqual(fresh.kitRecords);
  });

  it("--backup-edited-kit: the edited adapter is backed up byte-for-byte BEFORE the first kit write, then the whole kit is the updated render", () => {
    const { src, target, home } = installed();
    kitUpdate(src);
    const edited = editAdapter(target);
    const r = run(src, target, home, ["--backup-edited-kit"]);
    expect(r.status, r.stdout).toBe(0);
    const backups = backupsIn(target);
    expect(backups.length, r.stdout).toBe(1);
    expect(backups[0].startsWith(`${EDITED_REL}${BACKUP_MARK}`)).toBe(true);
    expect(backups[0]).toMatch(/\.grugops-edited-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}\.\d{3}Z$/);
    expect(backups[0].endsWith(".md")).toBe(false);
    expect(readFileSync(atRel(target, backups[0])).equals(edited)).toBe(true);
    const fresh = freshKit(src, home);
    expect(kitState(target)).toBe(fresh.kit);
    expect(kitFilesOf(target)).toEqual(fresh.kitRecords);
    const lines = r.stdout.split("\n");
    const firstBackup = lines.findIndex((l) => /^ {2}backed-up\s/.test(l));
    const firstWrite = lines.findIndex((l) => KIT_WRITE_LINE.test(l) && /\.claude\/(skills|agents)\b/.test(l));
    expect(firstBackup, r.stdout).toBeGreaterThanOrEqual(0);
    expect(lines[firstBackup]).toContain(`${EDITED_REL} → ${backups[0]}`);
    expect(firstWrite, r.stdout).toBeGreaterThan(firstBackup);
    expect(markerOf(target).kitVersion).toBe(V2);
  });

  it("no edit: a re-install over a kit update refreshes the whole kit with no flag and no backup (exit 0)", () => {
    const { src, target, home } = installed();
    kitUpdate(src);
    const r = run(src, target, home);
    expect(r.status, r.stdout).toBe(0);
    // Premise: the kit update reaches every adapter and every skill, so a run that skipped any file
    // would leave a mixed kit.
    const written = kitWriteLines(r.stdout);
    expect(written.filter((l) => l.includes(".claude/agents/")).length, r.stdout).toBe(SYNTH_ADAPTERS.length);
    expect(written.filter((l) => l.includes(".claude/skills/")).length, r.stdout).toBe(SYNTH_SKILLS.length);
    expect(backupsIn(target)).toEqual([]);
    expect(r.stdout).not.toContain("--backup-edited-kit");
    const fresh = freshKit(src, home);
    expect(kitState(target)).toBe(fresh.kit);
    expect(kitFilesOf(target)).toEqual(fresh.kitRecords);
  });

  for (const how of ["install ledger malformed", "marker unreadable"] as const) {
    it(`untrusted record (${how}): an UNEDITED install from an older kit is treated as possibly edited — no kit write, a verify naming the flag`, () => {
      const { src, target, home } = installed();
      if (how === "install ledger malformed") writeMarkerJson(target, { ...markerOf(target), ledger: "garbage" });
      else writeFileSync(atRel(target, ".grugops/install.json"), "{ not json\n");
      kitUpdate(src);
      const kit = kitState(target);
      const r = run(src, target, home);
      expect(r.status, r.stdout).toBe(3);
      // Reshaped 2026-10-14 by plan 34.1-59 (D-45, DI-25) for "marker unreadable", and 2026-10-17 by plan 34.1-59 Task 3
      // (D-45, D-46) for "install ledger malformed": over a marker install cannot record into (an unreadable marker, or
      // an `ok` marker whose install ledger is malformed, D-46), install refuses before any write, so the kit check is
      // never reached and no --backup-edited-kit verify is printed; the one verify is the marker's, in the owner's
      // never-remove wording (for the malformed ledger, writeMarker's cause wording). The kit is still not written and
      // nothing is backed up.
      expect(verifyLines(r.stdout).some((l) => l.includes("--backup-edited-kit")), r.stdout).toBe(false);
      expect(verifyLines(r.stdout).filter((l) => l.includes(".grugops/install.json") && l.includes("never delete the marker")).length, r.stdout).toBe(1);
      if (how === "install ledger malformed") {
        expect(verifyLines(r.stdout).filter((l) => l.includes(".grugops/install.json — the install ledger is malformed (")).length, r.stdout).toBe(1);
      }
      expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
      expect(kitState(target)).toBe(kit);
      expect(backupsIn(target)).toEqual([]);
    });
  }

  it("the marker after a refusal keeps the previous kitVersion, and --check reports the target's kit behind the kit home", () => {
    // The doctor reaches its kit-version check only when every kit path an adapter names resolves, so
    // this source carries the real kit tree (with the synthetic VERSION).
    const src = makeSyntheticSrc();
    cpSync(join(REPO_ROOT, "agent-factory"), join(src, "agent-factory"), { recursive: true });
    writeFileSync(join(src, "agent-factory", "VERSION"), `${V1}\n`);
    const target = makeFixture();
    const home = mkTmp();
    expect(run(src, target, home).status).toBe(0);
    expect(markerOf(target).kitVersion).toBe(V1);
    const c0 = run(src, target, home, ["--check"]);
    expect(c0.stdout, "premise: the doctor reaches the kit-version check").not.toMatch(/FAILURE\(S\)/);
    kitUpdate(src);
    editAdapter(target);
    const r = run(src, target, home);
    expect(r.status, r.stdout).toBe(3);
    expect(markerOf(target).kitVersion).toBe(V1);
    expect(readFileSync(join(home, "agent-factory", "VERSION"), "utf8").trim(), "premise: the kit home is at V2").toBe(V2);
    const c = run(src, target, home, ["--check"]);
    expect(c.stdout).toContain(`kit-version skew: marker=${V1} kit VERSION=${V2}`);
  });

  // Plan 33.1-36, category (iii): "a refused re-install over a legacy marker (no kitFiles) keeps kitFiles
  // ABSENT, and the next uninstall applies the legacy fallback" was deleted. There is no partial ledger
  // to keep absent, and the byte-identity fallback is gone; the round-2 six-record marker is covered by
  // the class test over RETIRED_RECORDS in install/ledger.test.ts.

  // ── Task 2: the prompt, DRY_RUN, legacy installs, hazards, failed backups, uninstall ─────────────

  // A directory-aware state of a whole tree by lstat (files by sha256, links by target, special files
  // by kind), for the "nothing changed" cases.
  const treeState = (dir: string): string => {
    const rows: string[] = [];
    const walk = (rel: string): void => {
      const abs = rel === "" ? dir : join(dir, rel);
      const st = lstatSync(abs, { throwIfNoEntry: false });
      if (st === undefined) return;
      if (st.isSymbolicLink()) rows.push(`${rel} LINK ${readlinkSync(abs)}`);
      else if (st.isDirectory()) {
        rows.push(`${rel}/ DIR`);
        for (const n of readdirSync(abs).sort()) walk(rel === "" ? n : `${rel}/${n}`);
      } else if (st.isFile()) rows.push(`${rel} ${createHash("sha256").update(readFileSync(abs)).digest("hex")}`);
      else rows.push(`${rel} SPECIAL`);
    };
    walk("");
    return rows.join("\n");
  };

  // THE PSEUDO-TERMINAL DRIVER. install asks D-32's question only with a terminal on stdin AND
  // stdout, so these cases run the committed install.js under script(1): `script -q /dev/null <cmd>`
  // on darwin, `script -qec "<cmd>" /dev/null` on linux. script(1) needs a real pipe on its stdin (a
  // Node pipe is a socket, which darwin's script refuses), so a shell pipeline feeds it: the feeder
  // waits until the prompt `[y/N]` appears in the output (or the run ended), then types the answer,
  // and keeps the pipe open a moment so the answer is read before end of input. No --yes: --yes never
  // consents. `--target` is given, so the target question is not asked.
  // W50-T078 (Phase 50, D-05): a case that needs this driver is a real skip, never a pass, when it returns a reason:
  // script(1) has a BSD form and a util-linux form and Windows has neither, so win32 takes the no-form arm below.
  const ptyUnavailable = (): string | null => {
    if (process.platform !== "darwin" && process.platform !== "linux") return `no script(1) form known for ${process.platform}`;
    const w = spawnSync("sh", ["-c", "command -v script"], { encoding: "utf8" });
    return w.status === 0 && (w.stdout ?? "").trim() !== "" ? null : "script(1) is not installed";
  };
  const shq = (a: string): string => `'${a.replace(/'/g, `'\\''`)}'`;
  // `answer` is typed when `[y/N]` appears. `steps` (optional) types earlier answers first, each when
  // its fixed string appears (the target question, for a run without --target).
  const runPty = (
    src: string,
    target: string,
    home: string,
    answer: string,
    args: string[] = [],
    steps: ReadonlyArray<readonly [string, string]> = [],
    withTarget = true,
  ): Run => {
    const log = join(mkTmp(), "pty.log");
    const cmd = ["node", INSTALL_JS, ...(withTarget ? ["--target", target] : []), ...withAgentFlags(args)];
    const scriptCmd =
      process.platform === "darwin"
        ? `script -q /dev/null ${cmd.map(shq).join(" ")}`
        : `script -qec ${shq(cmd.map(shq).join(" "))} /dev/null`;
    const ended = `grep -Eq '^== (install|migrate) (complete|INCOMPLETE)' ${shq(log)} 2>/dev/null`;
    const waitFor = (fixed: string, ans: string): string =>
      `i=0; while [ $i -lt 600 ]; do ` +
      `if grep -Fq ${shq(fixed)} ${shq(log)} 2>/dev/null; then printf '%s\\n' ${shq(ans)}; break; fi; ` +
      `if ${ended}; then exit 0; fi; sleep 0.1; i=$((i+1)); done; `;
    const feeder = `( ${steps.map(([f, a]) => waitFor(f, a)).join("")}${waitFor("[y/N]", answer)}sleep 1 )`;
    const r = spawnSync("sh", ["-c", `${feeder} | ${scriptCmd} > ${shq(log)} 2>&1`], {
      encoding: "utf8",
      timeout: 120_000,
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(r.error, `the pty run did not finish: ${r.error?.message}`).toBeUndefined();
    const out = existsSync(log) ? readFileSync(log, "utf8").replace(/\r/g, "") : "";
    return { status: r.status, stdout: out, stderr: r.stderr ?? "" };
  };

  // The shared fixture: installed at v1, kit updated to v2, one adapter edited.
  const editedOverUpdate = (): { src: string; target: string; home: string; edited: Buffer; kit: string; kitFiles: Record<string, string> | null } => {
    const { src, target, home } = installed();
    const kitFiles = kitFilesOf(target);
    kitUpdate(src);
    const edited = editAdapter(target);
    return { src, target, home, edited, kit: kitState(target), kitFiles };
  };

  for (const [answer, label] of [
    ["y", "y"],
    ["YES", "YES"],
    ["n", "n"],
    ["", "an empty answer"],
  ] as const) {
    it(`interactive (pseudo-terminal), answer ${label}: the prompt lists every edited file and ends [y/N]; the result equals the ${
      answer.toLowerCase().startsWith("y") ? "--backup-edited-kit" : "no-terminal"
    } case`, (ctx) => {
      const why = ptyUnavailable();
      if (why !== null) ctx.skip(`W50-T078: interactive D-32 case: ${why}`);
      const { src, target, home, edited, kit, kitFiles } = editedOverUpdate();
      const r = runPty(src, target, home, answer);
      expect(r.stdout, "premise: the run saw a terminal and asked").toContain("[y/N]");
      const prompt = r.stdout.slice(r.stdout.indexOf("These grugops kit files"), r.stdout.indexOf("[y/N]") + 5);
      expect(prompt, r.stdout).toContain(EDITED_REL);
      expect(prompt.trimEnd().endsWith("[y/N]")).toBe(true);
      if (answer.toLowerCase().startsWith("y")) {
        expect(r.status, r.stdout).toBe(0);
        const backups = backupsIn(target);
        expect(backups.length, r.stdout).toBe(1);
        expect(readFileSync(atRel(target, backups[0])).equals(edited)).toBe(true);
        const fresh = freshKit(src, home);
        expect(kitState(target)).toBe(fresh.kit);
        expect(kitFilesOf(target)).toEqual(fresh.kitRecords);
      } else {
        expect(r.status, r.stdout).toBe(3);
        expect(verifyLines(r.stdout).some((l) => l.includes("--backup-edited-kit") && l.includes(EDITED_REL)), r.stdout).toBe(true);
        expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
        expect(kitState(target)).toBe(kit);
        expect(backupsIn(target)).toEqual([]);
        expect(kitFilesOf(target)).toEqual(kitFiles);
      }
    });
  }

  it("interactive without --target: the target question and then D-32's question are both answered at the terminal (a non-blocking stdin is waited on, not read as no answer)", (ctx) => {
    const why = ptyUnavailable();
    if (why !== null) ctx.skip(`W50-T078: interactive D-32 case: ${why}`);
    const { src, target, home, edited } = editedOverUpdate();
    // TARGET is the default the target question offers; an empty answer takes it.
    const r = runPty(src, target, home, "y", [], [["Install grugops into which repo?", ""]], false);
    expect(r.stdout, "premise: the target question was asked").toContain("Install grugops into which repo?");
    expect(r.stdout, "premise: D-32's question was asked").toContain("[y/N]");
    expect(r.status, r.stdout).toBe(0);
    const backups = backupsIn(target);
    expect(backups.length, r.stdout).toBe(1);
    expect(readFileSync(atRel(target, backups[0])).equals(edited)).toBe(true);
    expect(kitState(target)).toBe(freshKit(src, home).kit);
  });

  it("--yes at a terminal never consents: the prompt is not shown and nothing in the kit changes", (ctx) => {
    const why = ptyUnavailable();
    if (why !== null) ctx.skip(`W50-T078: interactive D-32 case: ${why}`);
    const { src, target, home, kit } = editedOverUpdate();
    const r = runPty(src, target, home, "y", ["--yes"]);
    expect(r.stdout).not.toContain("[y/N]");
    expect(r.status, r.stdout).toBe(3);
    expect(verifyLines(r.stdout).some((l) => l.includes("--backup-edited-kit") && l.includes("--yes answers only the target question")), r.stdout).toBe(true);
    expect(kitState(target)).toBe(kit);
    expect(backupsIn(target)).toEqual([]);
  });

  it("DRY_RUN over an edited adapter: both roots unchanged, a would-back-up line per edited file, and the ask-or-flag sentence", () => {
    const { src, target, home } = editedOverUpdate();
    const t0 = treeState(target);
    const h0 = treeState(home);
    for (const flag of [[], ["--backup-edited-kit"]]) {
      const r = run(src, target, home, flag, { DRY_RUN: "1" });
      expect(treeState(target), r.stdout).toBe(t0);
      expect(treeState(home), r.stdout).toBe(h0);
      const would = r.stdout.split("\n").filter((l) => /^ {2}would-back-up\s/.test(l));
      expect(would.length, r.stdout).toBe(1);
      expect(would[0]).toMatch(
        new RegExp(`${EDITED_REL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} → ${EDITED_REL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.grugops-edited-\\d{4}-\\d{2}-\\d{2}T\\d{2}-\\d{2}-\\d{2}\\.\\d{3}Z$`),
      );
      if (flag.length === 0) {
        expect(r.status, r.stdout).toBe(3);
        expect(verifyLines(r.stdout).some((l) => /DRY_RUN asks nothing/.test(l) && /asks at a terminal/.test(l) && l.includes("--backup-edited-kit")), r.stdout).toBe(true);
        expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
      } else {
        expect(r.status, r.stdout).toBe(0);
        // The preview then names the whole kit write, as the real run would do it.
        expect(kitWriteLines(r.stdout).length, r.stdout).toBe(SYNTH_ADAPTERS.length + SYNTH_SKILLS.length);
      }
    }
  });

  it("an install ledger with no kit-file entries over an adapter update: every materialized adapter and the resolver skill are possibly edited; with the flag they are backed up and the next re-install asks nothing", () => {
    const { src, target, home } = installed();
    writeMarkerJson(target, withLedger(markerOf(target), (l) => l.filter((e) => !(e.kind === "file" && e.kit === true))));
    // An update of what is materialized: every role (so every adapter) and the resolver skill. The
    // verbatim skills are unchanged, so they are identical to their source and not asked about.
    const roles = join(src, "agent-factory", "roles");
    for (const n of readdirSync(roles)) {
      if (!n.endsWith(".md")) continue;
      const p = join(roles, n);
      writeFileSync(p, readFileSync(p, "utf8").replace(/(## One job\n)([^\n]+)/, "$1Updated: $2"));
    }
    const resolver = join(src, ".claude", "skills", "grugops", "SKILL.md");
    writeFileSync(resolver, readFileSync(resolver, "utf8") + "> resolver update\n");
    const kit = kitState(target);
    const r = run(src, target, home);
    expect(r.status, r.stdout).toBe(3);
    const listed = r.stdout
      .split("\n")
      .filter((l) => /^ {2}edited-kit\s/.test(l))
      .map((l) => l.replace(/^ {2}edited-kit\s+(\S+).*$/, "$1"))
      .sort();
    const expected = [...SYNTH_ADAPTERS.map((a) => `.claude/agents/${a}`), ".claude/skills/grugops/SKILL.md"].sort();
    expect(listed, r.stdout).toEqual(expected);
    expect(r.stdout).toMatch(/the install ledger has no kit-file entry for it/);
    expect(verifyLines(r.stdout).some((l) => l.includes("--backup-edited-kit")), r.stdout).toBe(true);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(kitState(target)).toBe(kit);
    // With the flag: every one backed up, the whole kit refreshed, and a record written.
    const r2 = run(src, target, home, ["--backup-edited-kit"]);
    expect(r2.status, r2.stdout).toBe(0);
    expect(backupsIn(target).map((b) => b.replace(/\.grugops-edited-.*$/, "")).sort()).toEqual(expected);
    // The record holds what this run wrote: every adapter and the resolver skill. The verbatim skills were
    // identical to their source and had no record, so this run did not write them and records nothing for
    // them; it reports each `left` (plan 33.1-37 Task 4: byte identity with the kit source is not a record).
    expect(Object.keys(kitFilesOf(target) ?? {}).sort()).toEqual(expected);
    const verbatim = SYNTH_SKILLS.map((sk) => `.claude/skills/${sk}/SKILL.md`).filter((rel) => !expected.includes(rel));
    expect(verbatim.length, "PREMISE: the synthetic kit has verbatim skills").toBeGreaterThan(0);
    for (const rel of verbatim) expect(r2.stdout.split("\n").some((l) => /^ {2}left\s/.test(l) && l.includes(rel)), `${rel}: no left line\n${r2.stdout}`).toBe(true);
    // The next re-install has a record: nothing is asked, nothing is backed up.
    const r3 = run(src, target, home);
    expect(r3.status, r3.stdout).toBe(0);
    expect(r3.stdout).not.toMatch(/edited-kit|--backup-edited-kit/);
    expect(backupsIn(target).length).toBe(expected.length);
  });

  for (const shape of ["FIFO", "directory"] as const) {
    it(`hazard: a ${shape} at one adapter path (another adapter edited) — finishes, writes no kit file, a verify names the path, no prompt`, (ctx) => {
      const { src, target, home } = editedOverUpdate();
      const at = atRel(target, `.claude/agents/${SYNTH_ADAPTERS[1]}`);
      const skip = plantSpecial(at, shape, `D-32 hazard at ${SYNTH_ADAPTERS[1]}`);
      if (skip !== null) {
        ctx.skip(`W50-T193: ${skipLine(skip, "the D-32 hazard case")}`);
      }
      const kit = kitState(target);
      const t0 = Date.now();
      const r = run(src, target, home, ["--backup-edited-kit"]);
      expect(Date.now() - t0, "the run took longer than 60 s").toBeLessThan(60_000);
      expect(r.status, r.stdout).toBe(3);
      expect(verifyLines(r.stdout).some((l) => lineNamesPath(l, at)), r.stdout).toBe(true);
      expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
      expect(r.stdout).not.toContain("[y/N]");
      expect(backupsIn(target)).toEqual([]);
      expect(kitState(target)).toBe(kit);
      const pty = ptyUnavailable();
      if (pty === null) {
        const rp = runPty(src, target, home, "y");
        expect(rp.stdout, "a hazard is refused before the question").not.toContain("[y/N]");
        expect(rp.status, rp.stdout).toBe(3);
        expect(kitState(target)).toBe(kit);
      } else ctx.skip(`W50-T078: the pseudo-terminal half, after the no-terminal half passed: ${pty}`);
    });
  }

  it("failed backup: an unwritable adapter directory with --backup-edited-kit → exit 3, a verify naming the backup, every kit file as it was, and the completed backup kept and reported", (ctx) => {
    const { src, target, home, edited } = editedOverUpdate();
    // A second edited file in another directory, backed up first (skills precede adapters).
    const skillRel = ".claude/skills/grugops-gate/SKILL.md";
    const skillEdited = editAdapter(target, skillRel);
    const kit = kitState(target);
    const agents = atRel(target, ".claude/agents");
    chmodSync(agents, 0o555); // mode-census: access-denial
    let r: Run;
    try {
      // PREMISE (W50-T199): a directory at mode 0555 refuses a write here; as root, and on Windows, it does not.
      if (stillWritable(agents)) ctx.skip(`W50-T199: failed-backup case: a directory at mode 0555 still takes a write on this host (${process.platform})`);
      r = run(src, target, home, ["--backup-edited-kit"]);
    } finally {
      chmodSync(agents, 0o755); // mode-census: restore
    }
    expect(r.status, r.stdout).toBe(3);
    expect(
      verifyLines(r.stdout).some((l) => pathText(l).includes(pathText(`${atRel(target, EDITED_REL)}${BACKUP_MARK}`)) && /could not be written/.test(l)),
      r.stdout,
    ).toBe(true);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(kitState(target)).toBe(kit);
    expect(readFileSync(atRel(target, EDITED_REL)).equals(edited)).toBe(true);
    const backups = backupsIn(target);
    expect(backups.length, r.stdout).toBe(1);
    expect(backups[0].startsWith(`${skillRel}${BACKUP_MARK}`)).toBe(true);
    expect(readFileSync(atRel(target, backups[0])).equals(skillEdited)).toBe(true);
    expect(r.stdout.split("\n").some((l) => /^ {2}backed-up\s/.test(l) && l.includes(`${skillRel} → ${backups[0]}`)), r.stdout).toBe(true);
    expect(markerOf(target).kitVersion).toBe(V1);
  });

  // The backup path is taken (red-team shapes at `<file>.grugops-edited-<stamp>`): the clock is pinned
  // with the wrapper pattern the handoffs-backup case uses, so the stamp is known before the run.
  for (const shape of ["regular file", "dangling link", "FIFO"] as const) {
    it(`backup path taken by a ${shape}: no backup, no kit write, a verify naming it, and the ${shape} untouched`, (ctx) => {
      const { src, target, home, kit } = editedOverUpdate();
      const at = `${atRel(target, EDITED_REL)}${BACKUP_MARK}2026-06-22T12-00-00.000Z`;
      if (shape === "regular file") writeFileSync(at, "the user's own file\n");
      else if (shape === "dangling link") symlinkSync(join(mkTmp(), "nowhere"), at);
      else {
        const skip = stageShapeOrSkip("FIFO", at, "D-32 backup path");
        if (skip !== null) {
          ctx.skip(`W50-T193: ${skipLine(skip, "the D-32 backup-path FIFO case")}`);
        }
      }
      const planted = treeState(atRel(target, ".claude"));
      const wrapper = join(mkTmp(), "pin-clock.mjs");
      writeFileSync(
        wrapper,
        `Date.prototype.toISOString = function () { return "2026-06-22T12:00:00.000Z"; };\n` +
          `await import(${JSON.stringify(pathToFileURL(INSTALL_JS).href)});\n`,
      );
      const r = spawnSync("node", [wrapper, "--yes", ...withAgentFlags(["--backup-edited-kit"])], {
        encoding: "utf8",
        timeout: 60_000,
        env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: home, TARGET: target },
      });
      expect(r.error, `the run did not finish: ${r.error?.message}`).toBeUndefined();
      expect(r.stdout !== "", `the wrapper printed nothing; stderr: ${r.stderr}`).toBe(true);
      expect(r.status, r.stdout).toBe(3);
      expect(verifyLines(r.stdout).some((l) => lineNamesPath(l, at) && /backup path is taken/.test(l)), r.stdout).toBe(true);
      expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
      expect(r.stdout).not.toMatch(/^ {2}backed-up\s/m);
      expect(kitState(target)).toBe(kit);
      expect(treeState(atRel(target, ".claude"))).toBe(planted);
    });
  }

  it("a backup path over the platform path limit (the adapter path itself fits) refuses before any backup or kit write", () => {
    const pathMax = process.platform === "linux" ? 4096 : 1024;
    const longest = [...SYNTH_ADAPTERS].sort((x, y) => y.length - x.length)[0];
    const tail = `/.claude/agents/${longest}`;
    const suffix = `${BACKUP_MARK}2026-06-22T12-00-00.000Z`;
    const base = mkTmp();
    // The adapter path is 10 bytes under PATH_MAX; its backup is over it.
    const want = pathMax - 10 - Buffer.byteLength(tail);
    let t = base;
    while (Buffer.byteLength(t) < want - 120) t = join(t, "d".repeat(100));
    t = join(t, "e".repeat(want - Buffer.byteLength(t) - 1));
    expect(Buffer.byteLength(t + tail)).toBe(pathMax - 10);
    expect(Buffer.byteLength(t + tail + suffix)).toBeGreaterThanOrEqual(pathMax);
    mkdirSync(t, { recursive: true });
    const src = makeSyntheticSrc();
    const home = mkTmp();
    const r0 = run(src, t, home);
    expect(r0.status, r0.stdout).toBe(0);
    kitUpdate(src);
    editAdapter(t, `.claude/agents/${longest}`);
    const kit = kitState(t);
    const r = run(src, t, home, ["--backup-edited-kit"]);
    expect(r.status, r.stdout).toBe(3);
    expect(verifyLines(r.stdout).some((l) => l.includes(longest) && /path limit/.test(l) && /backup/.test(l)), r.stdout).toBe(true);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(kitState(t)).toBe(kit);
  });

  it("uninstall after a flagged re-install: every backup is still present and reported left, and the skill directory holding one is not removed", () => {
    const { src, target, home } = editedOverUpdate();
    const skillRel = ".claude/skills/grugops-gate/SKILL.md";
    editAdapter(target, skillRel);
    const r = run(src, target, home, ["--backup-edited-kit"]);
    expect(r.status, r.stdout).toBe(0);
    const backups = backupsIn(target);
    expect(backups.length).toBe(2);
    const before = backups.map((b) => readFileSync(atRel(target, b)));
    // Plan 33.1-40: install records each backup it makes (a `backup` entry, origin edited-kit-file), so
    // uninstall names it from the record, with its origin. (Before, install recorded no backup and the line
    // said only that the name matched, red-team L3 of plan 33.1-34; a name with no record still gets that line.)
    const leftLine = (out: string, b: string): boolean =>
      out
        .split("\n")
        .some(
          (l) =>
            /^ {2}left\s/.test(l) &&
            l.includes(b) &&
            l.includes("install's backup of your content: a kit file you edited") &&
            !l.includes("its name matches the name install gives a backup"),
        );
    // DRY_RUN first: it reports each backup left and changes nothing.
    const t0 = treeState(target);
    const udry = spawnSync("node", [UNINSTALL_JS], {
      encoding: "utf8",
      env: { ...process.env, INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: home, TARGET: target, DRY_RUN: "1" },
    });
    expect(treeState(target)).toBe(t0);
    for (const b of backups) expect(leftLine(udry.stdout ?? "", b), udry.stdout).toBe(true);
    // The real uninstall: every backup kept byte-for-byte and reported, its directory kept.
    const u = runUninstallFrom(src, target, home);
    for (const [i, b] of backups.entries()) {
      expect(existsSync(atRel(target, b)), `${b}: ${u.stdout}`).toBe(true);
      expect(readFileSync(atRel(target, b)).equals(before[i])).toBe(true);
      expect(leftLine(u.stdout, b), u.stdout).toBe(true);
    }
    expect(existsSync(atRel(target, ".claude/skills/grugops-gate"))).toBe(true);
    expect(existsSync(atRel(target, ".claude/agents"))).toBe(true);
  });

  // ── Red-team fixes of plan 33.1-32 (brief §3) ─────────────────────────────────────────────────
  //
  // B1 (DC-2): a run that writes NO kit file, for any reason, writes the previous `kitFiles` back
  // exactly as it read it. The red-team's break: an edited adapter plus a directory at another adapter
  // → the kit plan refused, the pre-flight never ran, and kitFiles lost both entries (24 → 22); after
  // the user removed the directory and restored the edit, uninstall left the restored file with "no
  // record". A refused run's staleness proof can be wrong about a file the user will restore, so it is
  // not asked at all (this replaces plan 31's "drop only entries proved stale" for a refused run).
  // B2 (DC-1): such a run claims no kit version, kit root, kit home or install mode it has no evidence
  // for: it keeps the previous marker's values, and with no string kitVersion to keep it writes none,
  // and --check warns that the kit version is unknown.
  // W1 (D-18): a backup that fails partway leaves no partial file under a backup name.

  // The kit-true file entries as the marker holds them, serialized in the order the marker lists them
  // (plan 33.1-36: one ledger; a verbatim carry keeps every kit entry, so this does not change).
  // undefined when the marker has no ledger list.
  const kitFilesBytes = (t: string): string | undefined => {
    const m = JSON.parse(readFileSync(atRel(t, ".grugops/install.json"), "utf8")) as Record<string, unknown>;
    if (!Array.isArray(m.ledger)) return undefined;
    return JSON.stringify((m.ledger as RawEntry[]).filter((e) => e.kind === "file" && e.kit === true));
  };
  // An unedited kit file the user deleted: its record no longer holds (the proved-stale case).
  const GONE_REL = ".claude/skills/grugops-map/SKILL.md";
  const OTHER_REL = `.claude/agents/${SYNTH_ADAPTERS[1]}`;
  // Runs install.js with the clock pinned (the wrapper pattern of the backup-path cases above), so
  // the backup stamp is known before the run.
  const PINNED_STAMP = "2026-06-22T12-00-00.000Z";
  const runPinned = (src: string, target: string, home: string, args: string[], preload: string[] = [], extra: Record<string, string> = {}): Run => {
    const wrapper = join(mkTmp(), "pin-clock.mjs");
    writeFileSync(
      wrapper,
      `Date.prototype.toISOString = function () { return "2026-06-22T12:00:00.000Z"; };\n` +
        `await import(${JSON.stringify(pathToFileURL(INSTALL_JS).href)});\n`,
    );
    const r = spawnSync("node", [...preload.flatMap((p) => ["--import", pathToFileURL(p).href]), wrapper, "--yes", ...withAgentFlags(args)], {
      encoding: "utf8",
      timeout: 120_000,
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: home, TARGET: target, ...extra },
    });
    expect(r.error, `the run did not finish: ${r.error?.message}`).toBeUndefined();
    expect(r.stdout !== "", `the wrapper printed nothing; stderr: ${r.stderr}`).toBe(true);
    return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
  };

  // Each arm that writes no kit file, over the same fixture: installed at v1, the kit updated to v2,
  // one adapter edited, and one unedited skill deleted by the user.
  type Arm = {
    readonly name: string;
    readonly setup: (x: { target: string }) => string | null; // a skip reason carrying its W50 id, or null
    readonly go: (x: { src: string; target: string; home: string }) => Run;
    readonly cleanup?: (x: { target: string }) => void;
  };
  const ARMS: readonly Arm[] = [
    {
      name: "kit-plan refusal: a directory at another adapter",
      setup: ({ target }) => {
        const s = plantSpecial(atRel(target, OTHER_REL), "directory", "B1 arm");
        return s === null ? null : `W50-T193: ${skipLine(s, "B1 directory arm")}`;
      },
      go: ({ src, target, home }) => run(src, target, home),
    },
    {
      name: "kit-plan refusal: a symbolic link to a file outside the target at another adapter",
      setup: ({ target }) => {
        const outside = join(mkTmp(), "hosts");
        writeFileSync(outside, "127.0.0.1 localhost\n");
        rmSync(atRel(target, OTHER_REL), { force: true });
        const s = stageSymlinkOrSkip(outside, atRel(target, OTHER_REL), "symlink at an adapter (outside file)", "B1 link arm");
        return s === null ? null : `W50-T193: ${skipLine(s, "B1 link arm")}`;
      },
      go: ({ src, target, home }) => run(src, target, home, ["--backup-edited-kit"]),
    },
    {
      name: "kit-plan refusal: a FIFO at another adapter",
      setup: ({ target }) => {
        const s = plantSpecial(atRel(target, OTHER_REL), "FIFO", "B1 arm");
        return s === null ? null : `W50-T193: ${skipLine(s, "B1 FIFO arm")}`;
      },
      go: ({ src, target, home }) => run(src, target, home, ["--backup-edited-kit"]),
    },
    {
      name: "kit-plan refusal: a read-only unedited adapter the kit update must rewrite",
      setup: ({ target }) => {
        chmodSync(atRel(target, OTHER_REL), 0o444); // mode-census: access-denial
        // PREMISE (W50-T200): a file at mode 0444 refuses a write here; as root it does not.
        return stillWritable(atRel(target, OTHER_REL)) ? `W50-T200: a file at mode 0444 still takes a write on this host (${process.platform})` : null;
      },
      go: ({ src, target, home }) => run(src, target, home, ["--backup-edited-kit"]),
      cleanup: ({ target }) => chmodSync(atRel(target, OTHER_REL), 0o644), // mode-census: restore
    },
    {
      name: "pre-flight hazard: the backup path is taken",
      setup: ({ target }) => {
        writeFileSync(`${atRel(target, EDITED_REL)}${BACKUP_MARK}${PINNED_STAMP}`, "the user's own file\n");
        return null;
      },
      go: ({ src, target, home }) => runPinned(src, target, home, ["--backup-edited-kit"]),
    },
    {
      name: "consent refused: no terminal (--yes)",
      setup: () => null,
      go: ({ src, target, home }) => run(src, target, home),
    },
    {
      name: "a failed backup: an unwritable adapter directory, with the flag",
      setup: ({ target }) => {
        chmodSync(atRel(target, ".claude/agents"), 0o555); // mode-census: access-denial
        // PREMISE (W50-T199): a directory at mode 0555 refuses a write here; as root, and on Windows, it does not.
        return stillWritable(atRel(target, ".claude/agents")) ? `W50-T199: a directory at mode 0555 still takes a write on this host (${process.platform})` : null;
      },
      go: ({ src, target, home }) => run(src, target, home, ["--backup-edited-kit"]),
      cleanup: ({ target }) => chmodSync(atRel(target, ".claude/agents"), 0o755), // mode-census: restore
    },
  ];
  for (const arm of ARMS) {
    it(`B1 (${arm.name}): exit 3, no kit write, and the kit-file entries are written back as they were read`, (ctx) => {
      const { src, target, home } = installed();
      const before = kitFilesBytes(target);
      expect(before, "premise: the install recorded kit-file entries").toBeDefined();
      kitUpdate(src);
      editAdapter(target);
      rmSync(atRel(target, GONE_REL));
      const skip = arm.setup({ target });
      if (skip !== null) {
        arm.cleanup?.({ target });
        ctx.skip(`${skip} (B1 arm "${arm.name}")`);
      }
      let r: Run;
      try {
        r = arm.go({ src, target, home });
      } finally {
        arm.cleanup?.({ target });
      }
      expect(r.status, r.stdout).toBe(3);
      expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
      expect(r.stdout, "premise: the marker was rewritten").toMatch(/\.grugops\/install\.json \(marker\)/);
      expect(kitFilesBytes(target), r.stdout).toBe(before);
    });
  }

  it("B1 (consent refused at a terminal, answer n): the kit-file entries are written back as they were read", (ctx) => {
    const why = ptyUnavailable();
    if (why !== null) ctx.skip(`W50-T078: interactive B1 case: ${why}`);
    const { src, target, home } = installed();
    const before = kitFilesBytes(target);
    kitUpdate(src);
    editAdapter(target);
    rmSync(atRel(target, GONE_REL));
    const r = runPty(src, target, home, "n");
    expect(r.stdout, "premise: the run asked").toContain("[y/N]");
    expect(r.status, r.stdout).toBe(3);
    expect(kitFilesBytes(target)).toBe(before);
  });

  it("B1: a refused run over a target with no marker records no kit-file entry (this run is the whole history, and it wrote no kit file)", () => {
    const { src, target, home } = installed();
    rmSync(atRel(target, ".grugops/install.json"));
    kitUpdate(src);
    const r = run(src, target, home);
    expect(r.status, r.stdout).toBe(3);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(kitFilesOf(target)).toEqual({});
  });

  for (const shape of ["directory", "symbolic link to a file outside the target"] as const) {
    for (const next of ["uninstall", "re-install"] as const) {
      it(`B1 remedy (${shape} at another adapter, then ${next}): after the refusal, removing the ${shape} and restoring the edit is enough`, (ctx) => {
        const { src, target, home } = installed();
        const before = kitFilesBytes(target);
        const original = readFileSync(atRel(target, EDITED_REL));
        editAdapter(target);
        const other = atRel(target, OTHER_REL);
        rmSync(other, { force: true });
        if (shape === "directory") mkdirSync(other);
        else {
          const outside = join(mkTmp(), "hosts");
          writeFileSync(outside, "127.0.0.1 localhost\n");
          const s = stageSymlinkOrSkip(outside, other, "symlink at an adapter (outside file)", "B1 remedy link");
          if (s !== null) {
            ctx.skip(`W50-T193: ${skipLine(s, "B1 remedy link case")}`);
          }
        }
        const r = run(src, target, home);
        expect(r.status, r.stdout).toBe(3);
        expect(kitFilesBytes(target), r.stdout).toBe(before);
        // The user's remedy: remove what they put there, and restore the edited file exactly.
        rmSync(other, { recursive: true, force: true });
        writeFileSync(atRel(target, EDITED_REL), original);
        if (next === "uninstall") {
          const u = runUninstallFrom(src, target, home);
          expect(existsSync(atRel(target, EDITED_REL)), `the restored file was left: ${u.stdout}`).toBe(false);
          expect(u.stdout.split("\n").filter((l) => l.includes(EDITED_REL) && /no record/.test(l)), u.stdout).toEqual([]);
        } else {
          const r2 = run(src, target, home);
          expect(r2.status, r2.stdout).toBe(0);
          expect(r2.stdout).not.toMatch(/edited-kit|--backup-edited-kit/);
          expect(existsSync(other)).toBe(true);
          expect(Object.keys(kitFilesOf(target) ?? {}).length).toBe(SYNTH_ADAPTERS.length + SYNTH_SKILLS.length);
        }
      });
    }
  }

  // B2: the doctor reaches its kit-version check only when every kit path an adapter names resolves,
  // so this source carries the real kit tree (with the synthetic VERSION), as the kitVersion case does.
  const realKitInstalled = (): { src: string; target: string; home: string } => {
    const src = makeSyntheticSrc();
    cpSync(join(REPO_ROOT, "agent-factory"), join(src, "agent-factory"), { recursive: true });
    writeFileSync(join(src, "agent-factory", "VERSION"), `${V1}\n`);
    const target = makeFixture();
    const home = mkTmp();
    const r0 = run(src, target, home);
    expect(r0.status, r0.stdout).toBe(0);
    const c0 = run(src, target, home, ["--check"]);
    expect(c0.stdout, "premise: the doctor reaches the kit-version check").not.toMatch(/FAILURE\(S\)/);
    expect(c0.stdout, "premise: no unknown-version warning on a clean install").not.toMatch(/kit-version unknown/);
    return { src, target, home };
  };
  const hasKey = (o: Record<string, unknown>, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

  it("B2: a refused run over a target with NO marker claims no kitVersion, and --check warns that the kit version is unknown", () => {
    const { src, target, home } = realKitInstalled();
    rmSync(atRel(target, ".grugops/install.json"));
    kitUpdate(src);
    const r = run(src, target, home);
    expect(r.status, r.stdout).toBe(3);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(readFileSync(join(home, "agent-factory", "VERSION"), "utf8").trim(), "premise: the kit home is at V2").toBe(V2);
    const m = markerOf(target);
    expect(m.kitVersion, "the marker claims the new kit version").not.toBe(V2);
    expect(hasKey(m, "kitVersion"), "a kit version with no evidence is not written").toBe(false);
    const c = run(src, target, home, ["--check"]);
    expect(c.status, c.stdout).toBe(0);
    expect(c.stdout.split("\n").some((l) => /WARN/.test(l) && /kit-version unknown/.test(l)), c.stdout).toBe(true);
    const cs = run(src, target, home, ["--check", "--strict"]);
    expect(cs.status, "--strict turns the warning into a failing exit").not.toBe(0);
  });

  for (const bad of [5, null, ["2.1.0"], ""] as const) {
    it(`B2: a previous kitVersion of ${JSON.stringify(bad)} (no usable version): a refused run does not claim the new one`, () => {
      const { src, target, home } = bad === 5 ? realKitInstalled() : installed();
      writeMarkerJson(target, { ...markerOf(target), kitVersion: bad });
      kitUpdate(src);
      editAdapter(target);
      const r = run(src, target, home);
      expect(r.status, r.stdout).toBe(3);
      const m = markerOf(target);
      expect(m.kitVersion).not.toBe(V2);
      if (bad === "") expect(m.kitVersion, "an empty string claims nothing and is kept").toBe("");
      else {
        // Red-team B2 of plan 33.1-33: a kitVersion that is not a string is not a value install writes,
        // so the marker is not install's own (the one reader, readInstallMarker). Install leaves it byte
        // for byte and writes no marker over it; the run is still refused (exit 3) and claims nothing.
        // Plan 34.1-33 (D-35, 34.1 review CR-04): its install ledger is still well formed, so install-marker.ts
        // markerRemedy keeps it install's record with a field to fix by hand, and the skipped line no longer says it is
        // not install's. Re-pinned by plan 34.1-44 (2026-10-13, D-37, 34.1 review IN-33): the line words the read's
        // defect through install-marker.ts markerDefectText; a kitVersion install never writes is a field problem.
        expect(m.kitVersion, r.stdout).toEqual(bad);
        expect(r.stdout).toMatch(/^ {2}skipped\s+\.grugops\/install\.json \(left unchanged — a field in it holds a value install never writes, or a field install writes is missing; see the verify line above\)/m);
        expect(r.stdout).not.toMatch(/^ {2}skipped\s+\.grugops\/install\.json .*not install's/m);
      }
      if (bad === 5) {
        const c = run(src, target, home, ["--check"]);
        expect(c.stdout, c.stdout).toMatch(/FAIL\s+the install marker .* is a JSON object but could not be used as install's marker \(.*kitVersion is not a string/);
        expect(c.stdout).not.toMatch(/kit-version skew: marker=/);
      }
    });
  }

  for (const bad of [5, null, "", "   ", ["2.1.0"]] as const) {
    it(`B2 (doctor, DC-1): a marker whose kitVersion is ${JSON.stringify(bad)} is no verdict: --check warns kit-version unknown, never a skew against a stringified value`, () => {
      const { src, target, home } = realKitInstalled();
      writeMarkerJson(target, { ...markerOf(target), kitVersion: bad });
      const c = run(src, target, home, ["--check"]);
      if (typeof bad === "string") {
        expect(c.status, c.stdout).toBe(0);
        expect(c.stdout.split("\n").some((l) => /WARN/.test(l) && /kit-version unknown/.test(l)), c.stdout).toBe(true);
      } else {
        // Red-team B2 of plan 33.1-33: not a value install writes, so not install's marker — a FAIL that
        // names the field, and still never a skew against a stringified value.
        expect(c.status, c.stdout).toBe(1);
        expect(c.stdout, c.stdout).toMatch(/FAIL\s+the install marker .* could not be used as install's marker \(.*kitVersion is not a string/);
      }
      expect(c.stdout).not.toMatch(/kit-version skew: marker=/);
    });
  }

  it("B2: a refused run keeps the previous kitRoot, grugopsHome and installMode (the kit in the target is still the previous one)", () => {
    const { src, target } = installed();
    const m0 = markerOf(target);
    kitUpdate(src);
    editAdapter(target);
    const home2 = mkTmp();
    const r = run(src, target, home2, ["--symlink"]);
    expect(r.status, r.stdout).toBe(3);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    const m = markerOf(target);
    for (const k of ["kitVersion", "grugopsHome", "kitRoot", "installMode"]) expect(m[k], k).toEqual(m0[k]);
    expect(m.installMode).toBe("copy");
    // A run that does write the kit records this run's values.
    const r2 = run(src, target, home2, ["--symlink", "--backup-edited-kit"]);
    expect(r2.status, r2.stdout).toBe(0);
    const m2 = markerOf(target);
    expect(m2.installMode).toBe("symlink");
    expect(m2.grugopsHome).not.toEqual(m0.grugopsHome);
    expect(m2.kitVersion).toBe(V2);
  });

  // W1: the partial-write failure is injected through a preload module (node --import) that wraps
  // node:fs's exports and calls syncBuiltinESMExports, so install.js's own named imports see the
  // wrapper. It fails only the backup whose path holds the edited adapter's name: it writes the first
  // half of the bytes (with the caller's flags) and then throws ENOSPC from `write`, which is what a
  // nearly full volume does. A real full volume is exercised in the scratch replay (disk image).
  const writeSeam = (opts: { failUnlink?: boolean }): string => {
    const p = join(mkTmp(), "fs-seam.mjs");
    writeFileSync(
      p,
      [
        `import fs from "node:fs";`,
        `import { syncBuiltinESMExports } from "node:module";`,
        `const MATCH = ${JSON.stringify(`${EDITED}${BACKUP_MARK}`)};`,
        `const hit = (p) => String(p).includes(MATCH);`,
        `const err = (code, syscall, p) => Object.assign(new Error(code + ": injected, " + syscall + " '" + p + "'"), { code, syscall, path: String(p) });`,
        `const origWrite = fs.writeFileSync;`,
        `fs.writeFileSync = function (p, data, o) {`,
        `  if (!hit(p)) return origWrite.apply(this, arguments);`,
        `  const b = Buffer.from(data);`,
        `  origWrite(p, b.subarray(0, Math.floor(b.length / 2)), o);`,
        `  throw err("ENOSPC", "write", p);`,
        `};`,
        opts.failUnlink
          ? `const origUnlink = fs.unlinkSync; fs.unlinkSync = function (p) { if (hit(p)) throw err("EACCES", "unlink", p); return origUnlink.apply(this, arguments); };`
          : ``,
        `syncBuiltinESMExports();`,
      ].join("\n") + "\n",
    );
    return p;
  };
  // A seam that fails only the link step (the write succeeds): a filesystem without hard links.
  const linkOnlySeam = (): string => {
    const p = join(mkTmp(), "fs-seam-link.mjs");
    writeFileSync(
      p,
      `import fs from "node:fs";\nimport { syncBuiltinESMExports } from "node:module";\n` +
        `const origLink = fs.linkSync;\n` +
        `fs.linkSync = function (a, b) { if (String(a).includes(${JSON.stringify(BACKUP_MARK)})) throw Object.assign(new Error("ENOTSUP: injected"), { code: "ENOTSUP", syscall: "link" }); return origLink.apply(this, arguments); };\n` +
        `syncBuiltinESMExports();\n`,
    );
    return p;
  };
  const leftUnderBackupNames = (t: string, rel: string): string[] => backupsIn(t).filter((b) => b.startsWith(`${rel}${BACKUP_MARK}`));

  it("W1: a backup that fails partway (ENOSPC) leaves no partial file under a backup name; the completed backup is kept; no kit write", () => {
    const { src, target, home, edited } = editedOverUpdate();
    const skillRel = ".claude/skills/grugops-gate/SKILL.md";
    const skillEdited = editAdapter(target, skillRel);
    const kit = kitState(target);
    const r = runPinned(src, target, home, ["--backup-edited-kit"], [writeSeam({})]);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(3);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(kitState(target)).toBe(kit);
    expect(readFileSync(atRel(target, EDITED_REL)).equals(edited)).toBe(true);
    // No partial copy of the adapter's edit under any backup-shaped name.
    expect(leftUnderBackupNames(target, EDITED_REL), r.stdout).toEqual([]);
    // The skill's backup, made first, is complete and kept.
    const skillBackups = leftUnderBackupNames(target, skillRel);
    expect(skillBackups, r.stdout).toEqual([`${skillRel}${BACKUP_MARK}${PINNED_STAMP}`]);
    expect(readFileSync(atRel(target, skillBackups[0])).equals(skillEdited)).toBe(true);
    const v = verifyLines(r.stdout).filter((l) => l.includes(EDITED_REL));
    expect(v.some((l) => /ENOSPC/.test(l) && /incomplete/i.test(l) && /removed/.test(l)), r.stdout).toBe(true);
  });

  it("W1: when the incomplete copy cannot be removed either, the verify names it incomplete, and uninstall never calls it a backup of the edit", () => {
    const { src, target, home, edited } = editedOverUpdate();
    const kit = kitState(target);
    const r = runPinned(src, target, home, ["--backup-edited-kit"], [writeSeam({ failUnlink: true })]);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(3);
    expect(kitState(target)).toBe(kit);
    expect(readFileSync(atRel(target, EDITED_REL)).equals(edited)).toBe(true);
    const left = leftUnderBackupNames(target, EDITED_REL);
    expect(left.length, r.stdout).toBe(1);
    // The file holds half the edit: whatever its name, it must not read as a complete backup.
    expect(readFileSync(atRel(target, left[0])).length).toBeLessThan(edited.length);
    expect(left[0], "an incomplete copy keeps a name that says so").toMatch(/incomplete/);
    // The verify names the copy by its full path in the host's spelling (Phase 50, W50-T005), so lineNamesPath reads it.
    const v = verifyLines(r.stdout).filter((l) => lineNamesPath(l, atRel(target, left[0])));
    expect(v.some((l) => /INCOMPLETE/.test(l) && /not a (full|complete) copy/.test(l)), r.stdout).toBe(true);
    const u = runUninstallFrom(src, target, home);
    const lines = u.stdout.split("\n").filter((l) => l.includes(left[0]));
    expect(lines.length, u.stdout).toBe(1);
    expect(lines[0]).toMatch(/^ {2}left\s/);
    expect(lines[0]).toMatch(/incomplete/);
    expect(lines[0]).not.toContain("(a backup install made of your edited kit file)");
    expect(existsSync(atRel(target, left[0])), "uninstall never removes it").toBe(true);
  });

  it("W1: on a filesystem without hard links the backup is still made whole (a rename after the write), and nothing incomplete is left", () => {
    const { src, target, home, edited } = editedOverUpdate();
    const r = runPinned(src, target, home, ["--backup-edited-kit"], [linkOnlySeam()]);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    expect(backupsIn(target), r.stdout).toEqual([`${EDITED_REL}${BACKUP_MARK}${PINNED_STAMP}`]);
    expect(readFileSync(atRel(target, `${EDITED_REL}${BACKUP_MARK}${PINNED_STAMP}`)).equals(edited)).toBe(true);
  });

  it("W1: a file that appears at the incomplete name after the pre-flight (the exclusive create fails at open) is never removed", () => {
    const { src, target, home, kit } = editedOverUpdate();
    const staged = `${atRel(target, EDITED_REL)}${BACKUP_MARK}${PINNED_STAMP}.incomplete`;
    const seam = join(mkTmp(), "fs-seam-race.mjs");
    writeFileSync(
      seam,
      `import fs from "node:fs";\nimport { syncBuiltinESMExports } from "node:module";\n` +
        `const orig = fs.writeFileSync;\n` +
        `fs.writeFileSync = function (p, data, o) { if (String(p) === ${JSON.stringify(staged)}) orig(p, "a file made in the race\\n"); return orig.apply(this, arguments); };\n` +
        `syncBuiltinESMExports();\n`,
    );
    const r = runPinned(src, target, home, ["--backup-edited-kit"], [seam]);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(3);
    expect(verifyLines(r.stdout).some((l) => l.includes(EDITED_REL) && /EEXIST/.test(l)), r.stdout).toBe(true);
    expect(readFileSync(staged, "utf8")).toBe("a file made in the race\n");
    expect(kitState(target)).toBe(kit);
    expect(leftUnderBackupNames(target, EDITED_REL), r.stdout).toEqual([`${EDITED_REL}${BACKUP_MARK}${PINNED_STAMP}.incomplete`]);
  });

  it("W1: a user file where the backup's incomplete copy would be written is a pre-flight hazard: no backup, no kit write, the file untouched", () => {
    const { src, target, home, kit } = editedOverUpdate();
    const staged = `${atRel(target, EDITED_REL)}${BACKUP_MARK}${PINNED_STAMP}.incomplete`;
    writeFileSync(staged, "the user's own file\n");
    const planted = treeState(atRel(target, ".claude"));
    const r = runPinned(src, target, home, ["--backup-edited-kit"]);
    expect(r.status, r.stdout).toBe(3);
    expect(verifyLines(r.stdout).some((l) => lineNamesPath(l, staged) && /backup path is taken/.test(l)), r.stdout).toBe(true);
    expect(kitWriteLines(r.stdout), r.stdout).toEqual([]);
    expect(r.stdout).not.toMatch(/^ {2}backed-up\s/m);
    expect(kitState(target)).toBe(kit);
    expect(treeState(atRel(target, ".claude"))).toBe(planted);
  });
});

// IN-02 (plan 33.1-39, review IN-02): writeAskRules decides its text-splice oracle BEFORE its DRY_RUN
// return, as mergeGemini and uninstall's removeAskRules do, so the preview and the real run reach the same
// answer. No failing input is known, so the order itself is held: in the function's source (and in the
// committed build users run), the oracle comparison comes before the one `if (DRY_RUN)`. The behavioural
// half (DRY_RUN and the real run report the same outcome over the settings corpus) is in
// install/settings-json-provenance.test.ts.
describe("IN-02: writeAskRules decides its splice oracle before its DRY_RUN return (plan 33.1-39)", () => {
  for (const file of ["install.ts", "install.js"]) {
    it(`${file}: in writeAskRules, the oracle comparison (sameJsonValue) comes before the one DRY_RUN branch`, () => {
      const src = readFileSync(join(import.meta.dirname, file), "utf8");
      const start = src.indexOf("function writeAskRules(");
      expect(start, `writeAskRules is not in ${file}`).toBeGreaterThan(-1);
      const end = src.indexOf("\n}\n", start);
      expect(end).toBeGreaterThan(start);
      const body = src.slice(start, end);
      const oracle = body.indexOf("sameJsonValue(");
      const dry = body.indexOf("if (DRY_RUN)");
      expect(oracle, "writeAskRules has no oracle comparison").toBeGreaterThan(-1);
      expect(dry, "writeAskRules has no DRY_RUN branch").toBeGreaterThan(-1);
      expect(body.split("if (DRY_RUN)").length - 1, "writeAskRules has more than one DRY_RUN branch").toBe(1);
      expect(oracle < dry, "the DRY_RUN return comes before the splice oracle, so a preview can disagree with the real run").toBe(true);
    });
  }
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Pi prompt template (plan 34-04, D-10, D-13, D-16, D-17). Every install creates `.pi/prompts/grugops.md`
// when nothing is at that path: pointer text only (frontmatter, the existing start-here sentence,
// `$ARGUMENTS`), recorded in the install ledger as a kit-false file entry with the `.pi` and
// `.pi/prompts` directories install made, and reversed by uninstall through the ledger walk alone.
// Paths on disk are built with `join`; ledger paths are compared as POSIX strings (D-09).
// ─────────────────────────────────────────────────────────────────────────────────────────────
describe("Pi prompt template (plan 34-04)", () => {
  const piFile = (target: string): string => join(target, ...PI_PROMPT_REL.split("/"));
  // PI_RELS — the files install writes under `.pi/` for Pi: the Pi row's hostPointers (its prompt template, then its
  // launch file, quick task 261018-hs8), with the `.pi/` prefix stripped, sorted. Derived, never typed.
  const PI_ROW = HOST_TOOLS.find((h) => h.id === "pi")!;
  const PI_RELS: readonly string[] = hostPointers(PI_ROW)
    .filter((rel) => rel.startsWith(".pi/"))
    .map((rel) => rel.slice(".pi/".length))
    .sort();
  // 2026-12-03, plan 47-14 (D-27): this repository now commits Pi's role sub-agent set under `.pi/agents/` (the row's
  // `subagents.adapterDir`), and install copies it for Pi, so `.pi/` also holds those files and `.pi/agents` is a
  // directory install made (measured: "expected [ …(28) ] to deeply equal [ 'grugops-orchestrator.md', …(1) ]"). The
  // set is read from the committed folder, not listed.
  const PI_AGENTS_DIR = PI_ROW.subagents.adapterDir.replace(/\/$/, "");
  const PI_AGENT_RELS: readonly string[] = readdirSync(join(REPO_ROOT, ...PI_AGENTS_DIR.split("/")))
    .map((name) => `${PI_AGENTS_DIR.slice(".pi/".length)}/${name}`)
    .sort();

  // filesUnder — every regular file below `dir`, as POSIX paths relative to it, sorted.
  const filesUnder = (dir: string): string[] => {
    const out: string[] = [];
    const walk = (rel: string): void => {
      for (const ent of readdirSync(join(dir, ...(rel === "" ? [] : rel.split("/"))), { withFileTypes: true })) {
        const child = rel === "" ? ent.name : `${rel}/${ent.name}`;
        if (ent.isDirectory()) walk(child);
        else out.push(child);
      }
    };
    walk("");
    return out.sort();
  };

  // expectedTemplate — built here from the literal frontmatter lines and the start-here sentence read
  // back from the Copilot pointer install wrote (the one line between its two sentinel comments), so
  // the test does not retype the sentence and a drift between the two pointers goes red.
  const expectedTemplate = (target: string): string => {
    const copilot = readFileSync(join(target, ".github", "copilot-instructions.md"), "utf8").split("\n");
    const open = copilot.indexOf("<!-- GSD:grugops-copilot-start-here -->");
    const close = copilot.indexOf("<!-- GSD:grugops-copilot-start-here-end -->");
    expect(open, "the Copilot pointer has no open sentinel").toBeGreaterThan(-1);
    expect(close - open, "the Copilot block is not exactly one line").toBe(2);
    return [
      "---",
      "description: Route a software-delivery request through the grugops Orchestrator.",
      'argument-hint: "<request>"',
      "---",
      copilot[open + 1],
      "Request: $ARGUMENTS",
    ].join("\n") + "\n";
  };

  // emptyTarget — an empty scratch git repository.
  const emptyTarget = (): string => {
    const t = mkTmp();
    spawnSync("git", ["init", "-q", t], { encoding: "utf8" });
    return t;
  };

  it("lifecycle: install writes the exact pointer bytes and ledger entries; uninstall removes `.pi` entirely", () => {
    const target = emptyTarget();
    const home = mkTmp();
    const r = runInstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);

    expect(existsSync(piFile(target))).toBe(true);
    expect(readFileSync(piFile(target), "utf8")).toBe(expectedTemplate(target));
    // Exactly the Pi row's hostPointers files under .pi/ (the prompt template and, since quick task 261018-hs8, the
    // launch file): no SYSTEM.md, APPEND_SYSTEM.md, settings.json, mcp.json, skill or extension (D-10; 261018-hs8 D-02).
    expect(PI_RELS, "premise: the Pi row's pointers are the template and the launch file").toHaveLength(2);
    expect(PI_RELS).toContain(PI_PROMPT_REL.slice(".pi/".length));
    expect(PI_AGENT_RELS.length, "premise: the committed Pi sub-agent set is not empty").toBeGreaterThan(0);
    expect(filesUnder(join(target, ".pi"))).toEqual([...PI_RELS, ...PI_AGENT_RELS].sort());
    for (const name of ["SYSTEM.md", "APPEND_SYSTEM.md", "settings.json"]) {
      expect(existsSync(join(target, ".pi", name)), `.pi/${name} was written (D-02)`).toBe(false);
    }

    const ledger = markerLedger(target);
    const fileEntry = ledger.filter((e) => e.kind === "file" && e.path === PI_PROMPT_REL);
    expect(fileEntry.length).toBe(1);
    expect(fileEntry[0].kit).toBe(false);
    const dirs = new Set(ledger.filter((e) => e.kind === "dir").map((e) => e.path));
    expect(dirs.has(".pi")).toBe(true);
    expect(dirs.has(".pi/prompts")).toBe(true);

    const u = runUninstall(target, home);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    expect(existsSync(join(target, ".pi"))).toBe(false);
  });

  // ── Task 3 behaviour cases: never overwrite, DRY_RUN writes nothing, re-run idempotent, a user's own
  // `.pi/` never claimed (D-13). The DRY_RUN uninstall preview is flow 10 in installer-dry-run.test.ts
  // (FLOW10_CREATED carries PI_PROMPT_REL).

  // reportedPaths — the subjects of the report lines under `label` (two-space indent, label, path).
  const reportedPaths = (stdout: string, label: string): string[] =>
    stdout
      .split(/\r?\n/)
      .map((l) => /^ {2}(\S+)\s+(\S+)/.exec(l))
      .filter((m): m is RegExpExecArray => m !== null && m[1] === label)
      .map((m) => m[2]);
  const piFileEntries = (target: string): RawEntry[] => markerLedger(target).filter((e) => e.kind === "file" && e.path === PI_PROMPT_REL);
  const piDirEntries = (target: string): string[] =>
    markerLedger(target)
      .filter((e) => e.kind === "dir" && (e.path === ".pi" || e.path.startsWith(".pi/")))
      .map((e) => e.path)
      .sort();
  const bytesOf = (p: string): string => readFileSync(p).toString("base64");

  it("a user-authored template already at the path is skipped, keeps its bytes, gets no ledger entry, and survives uninstall unchanged", () => {
    const target = emptyTarget();
    const home = mkTmp();
    mkdirSync(join(target, ".pi", "prompts"), { recursive: true });
    const mine = "---\ndescription: my own grugops prompt\n---\nDo it my way: $ARGUMENTS\n";
    writeFileSync(piFile(target), mine);
    const before = bytesOf(piFile(target));

    const r = runInstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(reportedPaths(r.stdout, "skipped"), r.stdout).toContain(PI_PROMPT_REL);
    expect(reportedPaths(r.stdout, "created"), r.stdout).not.toContain(PI_PROMPT_REL);
    expect(bytesOf(piFile(target))).toBe(before);
    expect(piFileEntries(target), "the user's template was claimed in the ledger").toEqual([]);
    // Plan 47-14 (D-27): `.pi/agents` is a directory install made for Pi's sub-agent set, not one of the user's.
    expect(piDirEntries(target), "the user's .pi directories were claimed in the ledger").toEqual([PI_AGENTS_DIR]);

    const u = runUninstall(target, home);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    expect(bytesOf(piFile(target))).toBe(before);
    expect(filesUnder(join(target, ".pi"))).toEqual(["prompts/grugops.md"]);
  });

  it("a DRY_RUN install of an empty target names the template `would-add` and creates no `.pi`", () => {
    const target = emptyTarget();
    const home = mkTmp();
    const r = spawnSync("node", [INSTALL_JS, "--yes", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), DRY_RUN: "1", INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(reportedPaths(r.stdout, "would-add"), r.stdout).toContain(PI_PROMPT_REL);
    expect(existsSync(join(target, ".pi"))).toBe(false);
  });

  it("a second install is a no-op for the template (skipped, bytes unchanged) and keeps its ledger entry; uninstall still removes it", () => {
    const target = emptyTarget();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const bytes = bytesOf(piFile(target));
    const entry = piFileEntries(target);
    expect(entry.length).toBe(1);

    const again = runInstall(target, home);
    expect(again.status, again.stdout + again.stderr).toBe(0);
    expect(reportedPaths(again.stdout, "skipped"), again.stdout).toContain(PI_PROMPT_REL);
    expect(bytesOf(piFile(target))).toBe(bytes);
    expect(piFileEntries(target), "the re-install dropped or changed the ledger claim on an unchanged template").toEqual(entry);
    expect(piDirEntries(target)).toEqual([".pi", PI_AGENTS_DIR, ".pi/prompts"].sort());

    const u = runUninstall(target, home);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    expect(existsSync(join(target, ".pi"))).toBe(false);
  });

  it("a user edit to the installed template is kept by uninstall and reported `left`", () => {
    const target = emptyTarget();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    writeFileSync(piFile(target), readFileSync(piFile(target), "utf8") + "Also: run the gate first.\n");
    const edited = bytesOf(piFile(target));

    const u = runUninstall(target, home);
    expect([0, 3], u.stdout + u.stderr).toContain(u.status);
    expect(reportedPaths(u.stdout, "left"), u.stdout).toContain(PI_PROMPT_REL);
    expect(reportedPaths(u.stdout, "removed"), u.stdout).not.toContain(PI_PROMPT_REL);
    expect(bytesOf(piFile(target))).toBe(edited);
  });

  it("a re-install after a user edit drops the ledger claim on the template, and leaves the edit", () => {
    const target = emptyTarget();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    expect(piFileEntries(target).length).toBe(1);
    writeFileSync(piFile(target), readFileSync(piFile(target), "utf8") + "Also: run the gate first.\n");
    const edited = bytesOf(piFile(target));

    const again = runInstall(target, home);
    expect(again.status, again.stdout + again.stderr).toBe(0);
    expect(reportedPaths(again.stdout, "skipped"), again.stdout).toContain(PI_PROMPT_REL);
    expect(bytesOf(piFile(target))).toBe(edited);
    expect(piFileEntries(target), "the edited template is still claimed in the ledger").toEqual([]);

    const u = runUninstall(target, home);
    expect([0, 3], u.stdout + u.stderr).toContain(u.status);
    expect(bytesOf(piFile(target))).toBe(edited);
  });

  it("a user's own `.pi/` gets only the Pi row's pointer files added; uninstall removes them and `.pi/prompts` and leaves `.pi/` and its settings byte-identical", () => {
    const target = emptyTarget();
    const home = mkTmp();
    mkdirSync(join(target, ".pi"));
    const settings = '{\n  "theme": "dark"\n}\n';
    writeFileSync(join(target, ".pi", "settings.json"), settings);

    const r = runInstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    // The Pi row's hostPointers files (the template and the launch file, quick task 261018-hs8) beside the user's own.
    expect(filesUnder(join(target, ".pi"))).toEqual([...PI_RELS, ...PI_AGENT_RELS, "settings.json"].sort());
    expect(readFileSync(join(target, ".pi", "settings.json"), "utf8")).toBe(settings);
    expect(piDirEntries(target), "the user's .pi was claimed, or .pi/prompts was not recorded").toEqual([PI_AGENTS_DIR, ".pi/prompts"].sort());
    expect(piFileEntries(target).length).toBe(1);

    const u = runUninstall(target, home);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    expect(existsSync(join(target, ".pi", "prompts"))).toBe(false);
    expect(filesUnder(join(target, ".pi"))).toEqual(["settings.json"]);
    expect(readFileSync(join(target, ".pi", "settings.json"), "utf8")).toBe(settings);
  });
});

// ── LAUNCH AGENTS SET NO DEFAULT (quick task 261018-hs8, D-02) ──────────────────────────────────────────────────────
// A launch agent takes effect only when the user starts or picks it. An install for every agent writes no file Pi
// loads on its own and no OpenCode setting that makes an agent the session default.
describe("launch agents: install sets no default agent on any host (quick task 261018-hs8, D-02)", () => {
  it("an install for every agent writes no `.pi/SYSTEM.md`, `.pi/APPEND_SYSTEM.md` or `.pi/settings.json`, and opencode.json has no `default_agent` or `agent` key", () => {
    const target = mkTmp();
    spawnSync("git", ["init", "-q", target], { encoding: "utf8" });
    // A scratch HOME with the kit home under it: install writes opencode.json (the OpenCode external_directory rule)
    // only when the kit home is under HOME, so this is the install that writes it.
    const home = mkTmp();
    const r = spawnSync("node", [INSTALL_JS, "--yes", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, HOME: home, USERPROFILE: home, GRUGOPS_HOME: join(home, ".grugops"), TARGET: target },
    });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const name of ["SYSTEM.md", "APPEND_SYSTEM.md", "settings.json"]) {
      expect(existsSync(join(target, ".pi", name)), `.pi/${name} was written`).toBe(false);
    }
    const configPath = join(target, ...OPENCODE_CONFIG_REL.split("/"));
    expect(existsSync(configPath), `premise: the OpenCode install wrote ${OPENCODE_CONFIG_REL}\n${r.stdout}`).toBe(true);
    const config = JSON.parse(readFileSync(configPath, "utf8")) as Record<string, unknown>;
    expect(Object.prototype.hasOwnProperty.call(config, "default_agent"), JSON.stringify(config)).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(config, "agent"), JSON.stringify(config)).toBe(false);
    // Every launch file is written, so the absences above are not the absence of the launch install itself.
    for (const h of HOST_TOOLS.filter((x) => x.launchAgent !== null)) {
      expect(existsSync(join(target, ...h.launchAgent!.split("/"))), `${h.id}: ${h.launchAgent}`).toBe(true);
    }
  });
});

// ── upstream reader on a host (plan 44-03, 2026-11-25, UP-02, D-08, D-20) ────────────────────────────────────────
// The sanctioned upstream reader reaches a host repository through its RUNNABLES row, runs there with Node alone, and
// leaves with its ledger record. The installer is never a second access path to a declared source: D-20 says the
// reader is the only one, so no host permission, read or external-directory rule may name the source's path.
describe("upstream reader on a host (UP-02, D-20)", () => {
  const UPSTREAM_REL = "tools/grugops/upstream.js";
  const SOURCE_PATH = "../design-x";

  it("a fresh install lays down tools/grugops/upstream.js byte-identical to its source, and `check` runs on the host with Node alone", () => {
    const target = makeFixture();
    const home = mkTmp();
    const r = runInstall(target, home, "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const installed = join(target, ...UPSTREAM_REL.split("/"));
    expect(existsSync(installed), `${UPSTREAM_REL} was not installed\n${r.stdout}`).toBe(true);
    expect(readFileSync(installed)).toEqual(readFileSync(join(REPO_ROOT, "scripts", "runnable-ref", "upstream.js")));
    const check = spawnSync("node", [join("tools", "grugops", "upstream.js"), "check"], {
      encoding: "utf8",
      cwd: target,
      env: { PATH: process.env.PATH ?? "" },
    });
    expect(check.error).toBeUndefined();
    expect(check.stderr).toBe("");
    expect(check.stdout).toBe("no upstream sources declared\n");
    expect(check.status).toBe(0);
  });

  it("uninstall removes an unedited tools/grugops/upstream.js", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home, "--claude").status).toBe(0);
    const installed = join(target, ...UPSTREAM_REL.split("/"));
    expect(existsSync(installed), "premise: the reader was installed").toBe(true);
    const u = runUninstall(target, home);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    expect(existsSync(installed), `${UPSTREAM_REL} survived the uninstall\n${u.stdout}`).toBe(false);
  });

  it("an install for every agent writes no rule naming a declared upstream source: opencode.json keeps only the kit-path external_directory entry (D-20)", () => {
    const target = mkTmp();
    spawnSync("git", ["init", "-q", target], { encoding: "utf8" });
    // A synthetic declaration; the source need not exist, because the installer must not act on it at all.
    const configRel = ".grugops/factory.config.json";
    mkdirSync(join(target, ".grugops"), { recursive: true });
    const declaration = {
      upstream: {
        sources: [
          {
            id: "design",
            path: SOURCE_PATH,
            commit: "0123456789abcdef0123456789abcdef01234567",
            entry: "export/manifest.md",
            entry_blob: "89abcdef0123456789abcdef0123456789abcdef",
            owns: { areas: ["product"], prefixes: ["DEC"] },
          },
        ],
      },
    };
    writeFileSync(join(target, ...configRel.split("/")), `${JSON.stringify(declaration, null, 2)}\n`);
    // A scratch HOME with the kit home under it, so the OpenCode install writes its external_directory rule.
    const home = mkTmp();
    const r = spawnSync("node", [INSTALL_JS, "--yes", ...ALL_AGENT_FLAGS], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, HOME: home, USERPROFILE: home, GRUGOPS_HOME: join(home, ".grugops"), TARGET: target },
    });
    expect(r.status, r.stdout + r.stderr).toBe(0);

    const configPath = join(target, ...OPENCODE_CONFIG_REL.split("/"));
    expect(existsSync(configPath), `premise: the OpenCode install wrote ${OPENCODE_CONFIG_REL}\n${r.stdout}`).toBe(true);
    const config = JSON.parse(readFileSync(configPath, "utf8")) as { permission?: { external_directory?: Record<string, unknown> } };
    const external = config.permission?.external_directory ?? {};
    expect(Object.keys(external), JSON.stringify(config)).toHaveLength(1);
    expect(Object.keys(external)[0]).not.toContain("design-x");

    // Every file in the target (but .git) and in the scratch HOME, the installer's whole writing reach.
    const walk = (root: string, rel = ""): string[] => {
      const out: string[] = [];
      for (const ent of readdirSync(join(root, rel), { withFileTypes: true })) {
        const childRel = rel === "" ? ent.name : `${rel}/${ent.name}`;
        if (rel === "" && ent.name === ".git") continue;
        if (ent.isDirectory()) out.push(...walk(root, childRel));
        else if (ent.isFile()) out.push(childRel);
      }
      return out;
    };
    const naming: string[] = [];
    for (const [root, label] of [[target, "target"], [home, "home"]] as const) {
      for (const rel of walk(root)) {
        if (root === target && rel === configRel) continue;
        if (readFileSync(join(root, ...rel.split("/")), "utf8").includes("design-x")) naming.push(`${label}:${rel}`);
      }
    }
    expect(naming).toEqual([]);
    // The control: the declaration itself still names the source, so the absence above is not a blind search.
    expect(readFileSync(join(target, ...configRel.split("/")), "utf8")).toContain("design-x");
  });
});

// ── bounded runner and recovery tool on a host (plan 49-07, 2026-12-17, BOUND-01, RECOV-02, RECOV-03) ─────────────
// The role-switch protocol sends every probe through `node tools/grugops/run-bounded.js`, and Workflow 17's session
// start runs `node tools/grugops/recover.js`. Both reach a host repository through their RUNNABLES rows, run there with
// Node and git alone, are recorded in the install ledger, and leave with uninstall.
describe("bounded runner and recovery tool on a host (BOUND-01, RECOV-02, RECOV-03)", () => {
  const BOUNDED_REL = "tools/grugops/run-bounded.js";
  const RECOVER_REL = "tools/grugops/recover.js";

  it("a fresh install lays down run-bounded.js and recover.js, they run from the target, and uninstall removes both", () => {
    const target = mkTmp();
    const git = spawnSync("git", ["init", "-q", target], { encoding: "utf8" });
    expect(git.status, git.stderr).toBe(0);
    const home = mkTmp();
    const r = runInstall(target, home, "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const ledger = (JSON.parse(readFileSync(join(target, ".grugops", "install.json"), "utf8")) as { ledger: Array<{ path: string; kind: string }> }).ledger;
    for (const rel of [BOUNDED_REL, RECOVER_REL]) {
      const installed = join(target, ...rel.split("/"));
      expect(existsSync(installed), `${rel} was not installed\n${r.stdout}`).toBe(true);
      expect(readFileSync(installed), rel).toEqual(readFileSync(join(REPO_ROOT, "scripts", "runnable-ref", basename(rel))));
      expect(ledger.filter((e) => e.path === rel).map((e) => e.kind), `${rel} in the install ledger`).toEqual(["file"]);
    }

    // A command that never ends is stopped at the limit it was given, with the fixed time code and the named last line.
    const bounded = spawnSync("node", [join("tools", "grugops", "run-bounded.js"), "--time", "1", "--", process.execPath, "-e", "setInterval(()=>{},1000)"], {
      encoding: "utf8",
      cwd: target,
      timeout: 60_000,
    });
    expect(bounded.error).toBeUndefined();
    expect(bounded.status, bounded.stderr).toBe(124);
    // The words name what the route checked: the process tree on Windows, the systemd scope in a scope (50-REVIEW
    // WR-09), else the process group (review WR-06).
    const boundedLines = bounded.stderr.trimEnd().split("\n");
    const inScope = boundedLines[0]?.endsWith("(systemd scope)") === true;
    const what = process.platform === "win32" ? "process tree" : inScope ? "systemd scope" : "process group";
    expect(boundedLines.at(-1)).toBe(`run-bounded: stopped at time limit 1 s (${what} killed)`);

    const worktrees = spawnSync("node", [join("tools", "grugops", "recover.js"), "worktrees"], { encoding: "utf8", cwd: target, timeout: 60_000 });
    expect(worktrees.error).toBeUndefined();
    expect(worktrees.status, worktrees.stdout + worktrees.stderr).toBe(0);
    expect(worktrees.stdout).toContain("no agent worktrees under .claude/worktrees");

    const u = runUninstall(target, home);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    for (const rel of [BOUNDED_REL, RECOVER_REL]) {
      expect(existsSync(join(target, ...rel.split("/"))), `${rel} survived the uninstall\n${u.stdout}`).toBe(false);
    }
  });

  // 2026-12-18, plan 49-17 (CR-01, CR-02, WR-09, WR-10, D-25, D-26): the round's fixes shown together, in the order a
  // session meets them, through the copies a scripted install lays down under tools/grugops/ and nothing from scripts/.
  // Every program runs with its working directory in a mkTmp fixture. Git runs with a scratch HOME, no system config and
  // an empty global config, so no setting of this machine reaches the fixture.

  /** Processes the leftover case made, by pid and start time, for afterEach to stop when the case failed first. */
  const made: { readonly pid: number; readonly start: string | null }[] = [];
  /** The start time of `pid` from /proc (field 22), or null once it has ended. */
  const startOf = (pid: number): string | null => {
    try {
      const text = readFileSync(`/proc/${pid}/stat`, "utf8");
      return text.slice(text.lastIndexOf(")") + 2).split(" ")[19] ?? null;
    } catch {
      return null;
    }
  };
  afterEach(() => {
    for (const { pid, start } of made.splice(0)) {
      if (start === null || startOf(pid) !== start) continue;
      try {
        process.kill(pid, "SIGKILL");
      } catch {
        // already gone, which is the expected state
      }
    }
  });
  /** True while `pid` names a live process this user may signal. */
  const alive = (pid: number): boolean => {
    try {
      process.kill(pid, 0);
      return true;
    } catch (e) {
      return (e as NodeJS.ErrnoException).code !== "ESRCH";
    }
  };

  /** This process's environment without any GIT_* name and without the two names claim.js reads for a claim's origin. */
  function hostBaseEnv(): NodeJS.ProcessEnv {
    const gitHome = mkTmp();
    writeFileSync(join(gitHome, "gitconfig-empty"), "");
    const env: NodeJS.ProcessEnv = {};
    for (const [key, value] of Object.entries(process.env)) {
      if (!/^GIT_/i.test(key) && key !== "CLAUDE_PID" && key !== "CLAUDE_CODE_SESSION_ID") env[key] = value;
    }
    return {
      ...env,
      HOME: gitHome,
      XDG_CONFIG_HOME: gitHome,
      GIT_CONFIG_NOSYSTEM: "1",
      GIT_CONFIG_GLOBAL: join(gitHome, "gitconfig-empty"),
      GIT_AUTHOR_NAME: "Fixture Author",
      GIT_AUTHOR_EMAIL: "author@fixture.invalid",
      GIT_COMMITTER_NAME: "Fixture Committer",
      GIT_COMMITTER_EMAIL: "committer@fixture.invalid",
    };
  }

  it("a dead session's task goes from sweep to salvage, adoption, done and state-check through the installed programs, with no step by hand (CR-01, CR-02, WR-10)", () => {
    const target = mkTmp();
    const home = mkTmp();
    const base = hostBaseEnv();
    const git = (cwd: string, ...args: string[]): string => {
      const g = spawnSync("git", args, { cwd, env: base, encoding: "utf8", timeout: 30_000 });
      expect(g.status, `git ${args.join(" ")}\n${g.stderr}`).toBe(0);
      return g.stdout.trim();
    };
    git(target, "init", "-q", "-b", "main", ".");
    writeFileSync(join(target, ".gitignore"), ".claude/worktrees/\n");
    writeFileSync(join(target, "notes.txt"), "committed line\n");
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "fixture base");
    const r = runInstall(target, home, "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    mkdirSync(join(target, ".grugops", "queue", "pending"), { recursive: true });
    writeFileSync(join(target, ".grugops", "queue", "pending", "T1.md"), "# subtask T1\nref: .grugops/context/T1/\n");
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "install and one pending subtask");

    // Session A's process has ended: a child started and awaited. B is this test process, and C another session of it.
    const sessionA = { ...base, CLAUDE_PID: String(spawnSync(process.execPath, ["-e", ""]).pid), CLAUDE_CODE_SESSION_ID: "s-a" };
    const sessionB = { ...base, CLAUDE_PID: String(process.pid), CLAUDE_CODE_SESSION_ID: "s-b" };
    const sessionC = { ...base, CLAUDE_PID: String(process.pid), CLAUDE_CODE_SESSION_ID: "s-c" };
    const host = (env: NodeJS.ProcessEnv, program: string, ...args: string[]) => {
      const h = spawnSync(process.execPath, [join("tools", "grugops", program), ...args], { cwd: target, env, encoding: "utf8", timeout: 60_000 });
      expect(h.error, `${program} ${args.join(" ")} did not finish in bounded time`).toBeUndefined();
      return { status: h.status, stdout: h.stdout ?? "", stderr: h.stderr ?? "", all: `${h.stdout ?? ""}${h.stderr ?? ""}` };
    };

    const claimed = host(sessionA, "claim.js", "claim", "T1", "--by", "grugops-qe-e2e");
    expect(claimed.status, claimed.all).toBe(0);
    expect(claimed.stdout).toBe("claimed T1 by grugops-qe-e2e\n");

    // Session A's agent edits a tracked file of the main checkout and leaves an untracked file in its own worktree.
    const planted = "committed line\nedited by the agent of session A\n";
    writeFileSync(join(target, "notes.txt"), planted);
    const w1 = join(target, ".claude", "worktrees", "w1");
    mkdirSync(dirname(w1), { recursive: true });
    git(target, "worktree", "add", "-q", "-b", "agent-w1", w1);
    writeFileSync(join(w1, "draft.md"), "draft of session A\n");
    const indexOf = (cwd: string): string => resolve(cwd, git(cwd, "rev-parse", "--git-path", "index"));
    const indexes = [indexOf(target), indexOf(w1)];
    const indexBytes = indexes.map((p) => readFileSync(p));

    const sweptB = host(sessionB, "claim.js", "sweep");
    expect(sweptB.status, sweptB.all).toBe(0);
    expect(sweptB.stdout).toBe("swept 0\ndead T1 (this machine; its process is gone)\n");

    const salvage = host(sessionB, "recover.js", "salvage", "T1");
    expect(salvage.status, salvage.all).toBe(0);
    const salvaged = salvage.stdout.split("\n").filter((l) => l.startsWith("salvaged T1 "));
    expect(salvaged.map((l) => l.split(" ")[4]), salvage.stdout).toEqual(["main-checkout", ".claude/worktrees/w1"]);
    expect(salvage.stdout.split("\n").filter((l) => l.startsWith("salvage-left:")), salvage.stdout).toEqual([]);
    expect(git(target, "show", `${salvaged[0]?.split(" ")[3]}:notes.txt`)).toBe(planted.trimEnd());
    expect(git(target, "show", `${salvaged[1]?.split(" ")[3]}:draft.md`)).toBe("draft of session A");

    const listed = host(sessionB, "recover.js", "worktrees");
    expect(listed.status, listed.all).toBe(0);
    expect(listed.stdout.split("\n"), listed.stdout).toContain("refused .claude/worktrees/w1: uncommitted changes");

    const adopted = host(sessionB, "claim.js", "adopt", "T1");
    expect(adopted.status, adopted.all).toBe(0);
    expect(adopted.stdout).toBe("adopted T1 by grugops-qe-e2e\n");

    const sweptC = host(sessionC, "claim.js", "sweep");
    expect(sweptC.status, sweptC.all).toBe(0);
    expect(sweptC.stdout).toBe("swept 0\nlive T1 (this machine; its process is still running; a named human decides)\n");
    expect(sweptC.stdout.split("\n").filter((l) => l.startsWith("dead "))).toEqual([]);

    const note = host(sessionB, "note.js", "add", "T1", "--kind", "observation", "--by", "qe-e2e", "--confidence", "low", "--ref", "ABC-1", "--body", "finished after adoption");
    expect(note.status, note.all).toBe(0);
    const done = host(sessionB, "claim.js", "done", "T1");
    expect(done.status, done.all).toBe(0);
    expect(done.stdout).toBe("done T1\n");
    expect(existsSync(join(target, ".grugops", "queue", "done", "T1.md"))).toBe(true);

    expect(host(sessionB, "trace-render.js", ".").status).toBe(0);
    const checked = host(sessionB, "state-check.js", ".");
    expect(checked.all.split("\n").filter((l) => l.includes("UNQUEUED")), checked.all).toEqual([]);
    expect(checked.status, checked.all).toBe(0);

    // D-15: the planted bytes are where they were, and neither checkout's real index moved.
    expect(readFileSync(join(target, "notes.txt"), "utf8")).toBe(planted);
    expect(readFileSync(join(w1, "draft.md"), "utf8")).toBe("draft of session A\n");
    indexes.forEach((p, i) => expect(readFileSync(p).equals(indexBytes[i] as Buffer), `the index ${p} changed`).toBe(true));
  }, 180_000);

  /** The code spans of one line of text, in order. */
  const codeSpans = (line: string): string[] => [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1] as string);
  /**
   * The arguments after `git` of the one `git worktree add` span in Workflow 17 session start step 6, with its three
   * placeholders filled (plan 49-18, WR-01; shared with plan 49-19's reclaimed case). Plan 49-22 (G-49-5, CR-01, D-34)
   * added `<start>`, the ticket's working branch the worktree starts from.
   */
  const step6WorktreeAdd = (wf17: string[], branch: string, name: string, startRef: string): string[] => {
    const start = wf17.findIndex((l) => l.startsWith("## Session start"));
    const s6 = wf17.findIndex((l, i) => i > start && l.startsWith("6. "));
    const s7 = wf17.findIndex((l, i) => i > s6 && l.startsWith("7. "));
    expect(s6 > start && s7 > s6, "PREMISE: session start has a step 6 and a step 7").toBe(true);
    const commands = wf17
      .slice(s6, s7)
      .flatMap(codeSpans)
      .filter((c) => c.startsWith("git worktree add"));
    expect(commands.length, "session start step 6 holds exactly one `git worktree add` command").toBe(1);
    const filled = (commands[0] as string).replace("<new-branch>", branch).replace("<name>", name).replace("<start>", startRef);
    expect(filled).not.toContain("<");
    const [cmd, ...args] = filled.split(" ");
    expect(cmd).toBe("git");
    return args;
  };
  /**
   * The arguments after `git` of the one span in Workflow 17 session start step 6 that opens `git rev-parse --verify -q`,
   * with `<id>` filled: the check that git has the ticket's `grugops/ticket-to-pr-` branch (plan 49-22, G-49-5, CR-01, D-34).
   */
  const step6StartCheck = (wf17: string[], id: string): string[] => {
    const start = wf17.findIndex((l) => l.startsWith("## Session start"));
    const s6 = wf17.findIndex((l, i) => i > start && l.startsWith("6. "));
    const s7 = wf17.findIndex((l, i) => i > s6 && l.startsWith("7. "));
    expect(s6 > start && s7 > s6, "PREMISE: session start has a step 6 and a step 7").toBe(true);
    const checks = wf17
      .slice(s6, s7)
      .flatMap(codeSpans)
      .filter((c) => c.startsWith("git rev-parse --verify -q"));
    expect(checks.length, "session start step 6 holds exactly one `git rev-parse --verify -q` span").toBe(1);
    const filled = (checks[0] as string).replaceAll("<id>", id);
    expect(filled).not.toContain("<");
    const [cmd, ...args] = filled.split(" ");
    expect(cmd).toBe("git");
    return args;
  };
  /** Workflow 05 `## Steps` step 8, its numbered line (plan 49-22, G-49-5, CR-01, D-34). */
  const step8Line = (wf05: string[]): string => {
    const steps = wf05.findIndex((l) => l.startsWith("## Steps"));
    const at = wf05.findIndex((l, i) => i > steps && l.startsWith("8. "));
    expect(steps >= 0 && at > steps, "PREMISE: Workflow 05 `## Steps` has a step 8").toBe(true);
    return wf05[at] as string;
  };
  /** The sentences of Workflow 05 step 8 (plan 49-22, D-34). */
  const step8Sentences = (wf05: string[]): string[] => step8Line(wf05).replace(/^8\. /, "").split(/(?<=\.) /);
  /** One `:(exclude)` pathspec per record of step 8's records sentence, `<ID>` filled (plan 49-22, CR-01). */
  const step8Excludes = (wf05: string[], id: string): string[] => {
    const line = step8Line(wf05);
    const from = line.indexOf("The gate's records are");
    const to = line.indexOf("Commit them on the working branch", from);
    expect(from >= 0 && to > from, "PREMISE: step 8 names the gate's records").toBe(true);
    const records = codeSpans(line.slice(from, to)).map((r) => r.replaceAll("<ID>", id));
    expect(records.length, "PREMISE: step 8 names seven records").toBe(7);
    return records.map((r) => `:(exclude)${r}`);
  };
  /**
   * The step-8 spans that open `opening`, a span repeated word for word counted once. Empty when the kit lost the
   * check, so a case that models the landing from the kit lands without it and fails on its landing note (plan 49-22).
   */
  const step8Spans = (wf05: string[], opening: string): string[] => {
    const hits = [...new Set(codeSpans(step8Line(wf05)).filter((c) => c.startsWith(opening)))];
    expect(hits.length, `step 8 holds at most one distinct span that opens "${opening}"`).toBeLessThanOrEqual(1);
    return hits;
  };
  /** A gate records commit on `tree`'s branch at `memory-bank/plans/board.md`, one of step 8's records: S before, T after. */
  const gateRecordsCommit = (tree: string, task: string, env: NodeJS.ProcessEnv): { S: string; T: string } => {
    const run = (...args: string[]): string => {
      const g = spawnSync("git", args, { cwd: tree, env, encoding: "utf8", timeout: 30_000 });
      expect(g.status, `git ${args.join(" ")}\n${g.stderr}`).toBe(0);
      return g.stdout.trim();
    };
    const S = run("rev-parse", "HEAD");
    const record = join(tree, ...BOARD_REL.split("/"));
    mkdirSync(dirname(record), { recursive: true });
    appendFileSync(record, `| ${task} | gate result recorded |\n`);
    run("add", "--", "memory-bank/plans/board.md");
    run("commit", "-q", "-m", `chore(${task}): gate records`);
    return { S, T: run("rev-parse", "HEAD") };
  };
  /** The code spans of Workflow 17 session start step 6, its numbered line and its sub-bullets (plan 49-20, CR-01). */
  const step6Spans = (wf17: string[]): string[] => {
    const start = wf17.findIndex((l) => l.startsWith("## Session start"));
    const s6 = wf17.findIndex((l, i) => i > start && l.startsWith("6. "));
    const s7 = wf17.findIndex((l, i) => i > s6 && l.startsWith("7. "));
    expect(s6 > start && s7 > s6, "PREMISE: session start has a step 6 and a step 7").toBe(true);
    return wf17.slice(s6, s7).flatMap(codeSpans);
  };
  /** The first body line of each note in `note.js read` output, in the order the notes print (plan 49-20, CR-01). */
  const firstBodyLinesOf = (readOut: string): string[] => {
    const lines = readOut.split("\n");
    return lines.flatMap((l, i) => (l === "  body:" ? [(lines[i + 1] ?? "").replace(/^ {4}/, "")] : []));
  };
  /** Every body line of every note in `note.js read` output, indent removed (plan 49-20, D-32). */
  const bodyLinesOf = (readOut: string): string[] => {
    const out: string[] = [];
    let inBody = false;
    for (const l of readOut.split("\n")) {
      if (l === "  body:") inBody = true;
      else if (inBody && l.startsWith("    ")) out.push(l.slice(4));
      else inBody = false;
    }
    return out;
  };
  /**
   * The ignore rule of Workflow 17 session start step 6 (plan 49-20, WR-04, D-33): `check` is the arguments after `git`
   * of the `git check-ignore` span, `line` the span right after "add the line", and `file` the span right after its "to".
   */
  const step6IgnoreRule = (wf17: string[]): { check: string[]; line: string; file: string } => {
    const start = wf17.findIndex((l) => l.startsWith("## Session start"));
    const s6 = wf17.findIndex((l, i) => i > start && l.startsWith("6. "));
    const s7 = wf17.findIndex((l, i) => i > s6 && l.startsWith("7. "));
    expect(s6 > start && s7 > s6, "PREMISE: session start has a step 6 and a step 7").toBe(true);
    const bullet = wf17.slice(s6, s7).find((l) => l.startsWith("   - Run `git check-ignore -q .claude/worktrees/` before that command."));
    expect(bullet, "PREMISE: session start step 6 lost its `git check-ignore` sub-bullet").toBeDefined();
    const b = bullet as string;
    const checkSpan = codeSpans(b).find((c) => c.startsWith("git check-ignore"));
    expect(checkSpan, "PREMISE: the step-6 ignore bullet lost its `git check-ignore` span").toBeDefined();
    const [cmd, ...check] = (checkSpan as string).split(" ");
    expect(cmd).toBe("git");
    const addAt = b.indexOf("add the line `");
    expect(addAt, "PREMISE: the step-6 ignore bullet lost its `add the line` span").toBeGreaterThanOrEqual(0);
    const afterAdd = b.slice(addAt + "add the line ".length);
    const line = codeSpans(afterAdd)[0];
    expect(line, "PREMISE: no span after `add the line`").toBeDefined();
    const toAt = `\`${line}\``.length;
    expect(afterAdd.startsWith(" to `", toAt), "PREMISE: the step-6 ignore bullet lost the file its line goes to").toBe(true);
    const file = codeSpans(afterAdd.slice(toAt))[0];
    expect(file, "PREMISE: no span after the line's `to`").toBeDefined();
    return { check, line: line as string, file: file as string };
  };

  // 2026-12-18, plan 49-18 (G-49-1, D-31, WR-01): the UAT run's path. A complete salvage of the main checkout prints a
  // `salvaged ... main-checkout` line and no `salvage-left:` line, yet the dead agent's edits stay in that checkout
  // (salvage copies, D-15). Workflow 17 now sends the new agent to a fresh worktree at HEAD, made in session start step 6
  // after the step-5 offer, and the agent runs claim.js and note.js from the main checkout. Every program is an installed
  // copy under tools/grugops/, run with its working directory in a mkTmp fixture; nothing from scripts/ runs here.
  it("after a complete salvage of the main checkout, the new agent starts in a fresh worktree at HEAD and finishes through the main checkout (G-49-1, D-31)", () => {
    const target = mkTmp();
    const home = mkTmp();
    const base = hostBaseEnv();
    const git = (cwd: string, ...args: string[]): string => {
      const g = spawnSync("git", args, { cwd, env: base, encoding: "utf8", timeout: 30_000 });
      expect(g.status, `git ${args.join(" ")}\n${g.stderr}`).toBe(0);
      return g.stdout.trim();
    };
    git(target, "init", "-q", "-b", "main", ".");
    writeFileSync(join(target, ".gitignore"), ".claude/worktrees/\n");
    writeFileSync(join(target, "notes.txt"), "committed line\n");
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "fixture base");
    const r = runInstall(target, home, "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    mkdirSync(join(target, ".grugops", "queue", "pending"), { recursive: true });
    writeFileSync(join(target, ".grugops", "queue", "pending", "T1.md"), "# subtask T1\nref: .grugops/context/T1/\n");
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "install and one pending subtask");

    // Session A's process has ended: a child started and awaited. B is this test process.
    const sessionA = { ...base, CLAUDE_PID: String(spawnSync(process.execPath, ["-e", ""]).pid), CLAUDE_CODE_SESSION_ID: "s-a" };
    const sessionB = { ...base, CLAUDE_PID: String(process.pid), CLAUDE_CODE_SESSION_ID: "s-b" };
    /** Runs the installed `tools/grugops/<program>` with `cwd` as its working directory, the only root either program reads. */
    const host = (cwd: string, env: NodeJS.ProcessEnv, program: string, ...args: string[]) => {
      const h = spawnSync(process.execPath, [join("tools", "grugops", program), ...args], { cwd, env, encoding: "utf8", timeout: 60_000 });
      expect(h.error, `${program} ${args.join(" ")} did not finish in bounded time`).toBeUndefined();
      return { status: h.status, stdout: h.stdout ?? "", stderr: h.stderr ?? "", all: `${h.stdout ?? ""}${h.stderr ?? ""}` };
    };

    const claimed = host(target, sessionA, "claim.js", "claim", "T1", "--by", "grugops-qe-e2e");
    expect(claimed.status, claimed.all).toBe(0);
    expect(claimed.stdout).toBe("claimed T1 by grugops-qe-e2e\n");

    // Session A's agent edits a tracked file of the main checkout and leaves an untracked test file beside it.
    const planted = "committed line\nedited by the agent of session A\n";
    const plantedTest = "test('dead agent', () => {});\n";
    writeFileSync(join(target, "notes.txt"), planted);
    writeFileSync(join(target, "sub.test.js"), plantedTest);
    const stagedBefore = git(target, "ls-files", "--stage");
    const headBefore = git(target, "rev-parse", "HEAD");
    const branchBefore = git(target, "symbolic-ref", "HEAD");

    const swept = host(target, sessionB, "claim.js", "sweep");
    expect(swept.status, swept.all).toBe(0);
    expect(swept.stdout).toBe("swept 0\ndead T1 (this machine; its process is gone)\n");

    const salvage = host(target, sessionB, "recover.js", "salvage", "T1", "--by", "grugops-qe-e2e");
    expect(salvage.status, salvage.all).toBe(0);
    const salvageLines = salvage.stdout.split("\n");
    const salvaged = salvageLines.filter((l) => l.startsWith("salvaged T1 "));
    expect(salvaged.length, salvage.stdout).toBe(1);
    const salvagedLine = salvaged[0] as string;
    expect(salvagedLine.split(" ")[4], salvage.stdout).toBe("main-checkout");
    expect(salvageLines.filter((l) => l.startsWith("salvage-left:")), salvage.stdout).toEqual([]);
    const warning = salvageLines[salvageLines.indexOf(salvagedLine) + 1] ?? "";
    expect(warning).toBe("main-checkout may hold a human's own work in progress");
    const dirty = git(target, "status", "--porcelain");
    expect(dirty, "PREMISE (G-49-1): the complete salvage left the dead edits in the main checkout").toContain("notes.txt");
    expect(dirty, "PREMISE (G-49-1): the complete salvage left the dead edits in the main checkout").toContain("sub.test.js");

    // The written rule fires on this output: Workflow 17 step 4's trigger names the `salvaged` line and `main-checkout`.
    const wf17 = readFileSync(join(REPO_ROOT, "agent-factory", "workflows", "17-task-claim.md"), "utf8").split("\n");
    const trigger = wf17.find((l) => l.startsWith("   - The new agent needs a fresh worktree when a"));
    expect(trigger, "Workflow 17 step 4 lost its fresh-worktree trigger bullet").toBeDefined();
    const spans = codeSpans(trigger as string);
    expect(spans).toContain("salvaged");
    expect(spans).toContain("main-checkout");

    // Step 4: the salvage note, recorded from the main checkout, opens its body with the `salvaged` line.
    const step4Body = [salvagedLine, warning, "dead adapter: grugops-qe-e2e", "Nobody verified the edit."].join("\n");
    const step4Note = host(target, sessionB, "note.js", "add", "T1", "--kind", "observation", "--by", "orchestrator", "--confidence", "low", "--body", step4Body);
    expect(step4Note.status, step4Note.all).toBe(0);
    expect(step4Note.stdout.startsWith("noted T1 "), step4Note.all).toBe(true);

    // Step 5: no worktree exists yet, so the offer has nothing of the new agent's to list (WR-01).
    const listed = host(target, sessionB, "recover.js", "worktrees");
    expect(listed.status, listed.all).toBe(0);
    expect(listed.stdout).toContain("no agent worktrees under .claude/worktrees");

    // Step 6: adopt, then run the one `git worktree add` command of step 6's block with its placeholders filled.
    const adopted = host(target, sessionB, "claim.js", "adopt", "T1");
    expect(adopted.status, adopted.all).toBe(0);
    expect(adopted.stdout).toBe("adopted T1 by grugops-qe-e2e\n");
    // Plan 49-22 (G-49-5, CR-01, D-34): this case tests step 6's mechanics, not its start, so `<start>` is `HEAD`.
    const added = spawnSync("git", step6WorktreeAdd(wf17, "grugops/retry/T1-1", "T1-retry-1", "HEAD"), { cwd: target, env: base, encoding: "utf8", timeout: 30_000 });
    expect(added.status, added.stderr).toBe(0);

    // The fresh worktree is at HEAD and holds none of the dead agent's edits.
    const fresh = join(target, ".claude", "worktrees", "T1-retry-1");
    expect(git(fresh, "status", "--porcelain")).toBe("");
    expect(git(fresh, "rev-parse", "HEAD")).toBe(git(target, "rev-parse", "HEAD"));
    expect(readFileSync(join(fresh, "notes.txt"), "utf8")).toBe("committed line\n");
    expect(existsSync(join(fresh, "sub.test.js"))).toBe(false);

    // 2026-12-19, plan 49-20 (CR-01, D-32): step 6 records the worktree in an `observation` note from the main checkout,
    // its body opening with the one `worktree: ` span of step 6's block, placeholders filled as `step6WorktreeAdd` does.
    const worktreeSpans = step6Spans(wf17).filter((c) => c.startsWith("worktree: "));
    expect(worktreeSpans.length, "PREMISE: session start step 6 holds exactly one span that opens `worktree: `").toBe(1);
    const worktreeLine = (worktreeSpans[0] as string).replace("<name>", "T1-retry-1").replace("<new-branch>", "grugops/retry/T1-1");
    expect(worktreeLine).not.toContain("<");
    const worktreeBody = `${worktreeLine}\nthe new agent grugops-qe-e2e works there`;
    const worktreeNote = host(target, sessionB, "note.js", "add", "T1", "--kind", "observation", "--by", "orchestrator", "--confidence", "high", "--body", worktreeBody);
    expect(worktreeNote.status, worktreeNote.all).toBe(0);
    expect(worktreeNote.stdout.startsWith("noted T1 "), worktreeNote.all).toBe(true);

    // The new agent works in the fresh worktree.
    const agentText = "committed line\nwritten by the new agent\n";
    writeFileSync(join(fresh, "notes.txt"), agentText);

    // Control: from the worktree both programs read the worktree's own `.grugops/`, so the main-checkout rule is needed.
    const doneThere = host(fresh, sessionB, "claim.js", "done", "T1");
    expect(doneThere.status, doneThere.all).toBe(2);
    expect(doneThere.stderr).toContain("no claim directory");
    expect(existsSync(join(target, ".grugops", "queue", "claimed", "T1"))).toBe(true);
    const readThere = host(fresh, sessionB, "note.js", "read", "T1");
    expect(readThere.all.includes(salvagedLine), readThere.all).toBe(false);

    // CR-01 (plan 49-20, D-32): the agent returned without `done`, so its task is still in `claimed/`. The re-spawn rule
    // read from the kit's Workflow 17 sends the second spawn to the folder the task's newest `worktree:` note names.
    const keepAt = wf17.findIndex((l) => l.startsWith("## Keep capacity full"));
    const keepEnd = wf17.findIndex((l, i) => i > keepAt && l.startsWith("## "));
    expect(keepAt >= 0 && keepEnd > keepAt, "PREMISE: Workflow 17 has a `## Keep capacity full` section").toBe(true);
    const respawnRule = wf17.slice(keepAt, keepEnd).find((l) => l.startsWith("- When an agent returned and its task is still in `claimed/`"));
    expect(respawnRule, "`## Keep capacity full` lost its bullet for a returned task still in `claimed/`").toBeDefined();
    expect(respawnRule, "the CR-01 re-spawn rule is gone").toContain("A re-spawn works in the folder the task's newest `worktree:` note names, when one exists.");
    expect(codeSpans(respawnRule as string)).toContain("worktree:");
    // Apply it from the main checkout: the last note whose first body line opens `worktree: ` names the folder and branch.
    const readNotes = host(target, sessionB, "note.js", "read", "T1");
    expect(readNotes.status, readNotes.all).toBe(0);
    const worktreeFirsts = firstBodyLinesOf(readNotes.stdout).filter((f) => f.startsWith("worktree: "));
    expect(worktreeFirsts.length, readNotes.stdout).toBeGreaterThanOrEqual(1);
    const fields = (worktreeFirsts.at(-1) as string).split(" ");
    expect(fields[1]).toBe(".claude/worktrees/T1-retry-1");
    expect(fields[2]).toBe("grugops/retry/T1-1");
    // Both sides by the installer's real path (realTargetPath, realpathSync.native), Phase 50 W50-T005: git lists the
    // long name of the runner's temp directory (runneradmin), and realpathSync keeps the 8.3 short name (RUNNER~1).
    const respawnAt = realpathSync(join(target, fields[1] as string));
    const listedTrees = git(target, "worktree", "list", "--porcelain")
      .split("\n")
      .filter((l) => l.startsWith("worktree "))
      .map((l) => realTargetPath(l.slice("worktree ".length)));
    expect(listedTrees, "the note names an existing worktree").toContain(realTargetPath(respawnAt));
    expect(respawnAt, "the re-spawn folder is not the main checkout").not.toBe(realpathSync(target));
    expect(git(respawnAt, "rev-parse", "--abbrev-ref", "HEAD")).toBe(fields[2]);
    expect(readFileSync(join(respawnAt, "notes.txt"), "utf8"), "the folder holds the first new agent's work").toBe(agentText);

    // Per `## Steps`, from the main checkout: read the salvage note, write the agent's note, finish the claim.
    const readMain = host(target, sessionB, "note.js", "read", "T1");
    expect(readMain.status, readMain.all).toBe(0);
    const readLines = readMain.stdout.split("\n");
    const opens = readLines.some((l, i) => l === "  body:" && readLines[i + 1] === `    ${salvagedLine}`);
    expect(opens, readMain.stdout).toBe(true);
    const agentNote = host(target, sessionB, "note.js", "add", "T1", "--kind", "observation", "--by", "qe-e2e", "--confidence", "low", "--ref", "ABC-1", "--body", "finished in the fresh worktree");
    expect(agentNote.status, agentNote.all).toBe(0);
    expect(agentNote.stdout.startsWith("noted T1 "), agentNote.all).toBe(true);
    const done = host(target, sessionB, "claim.js", "done", "T1");
    expect(done.status, done.all).toBe(0);
    expect(done.stdout).toBe("done T1\n");
    expect(existsSync(join(target, ".grugops", "queue", "done", "T1.md"))).toBe(true);

    // D-15: the old checkout keeps its bytes, staged entries, HEAD and branch; the salvage commit holds the dead edit.
    expect(readFileSync(join(target, "notes.txt"), "utf8")).toBe(planted);
    expect(readFileSync(join(target, "sub.test.js"), "utf8")).toBe(plantedTest);
    expect(git(target, "ls-files", "--stage")).toBe(stagedBefore);
    expect(git(target, "rev-parse", "HEAD")).toBe(headBefore);
    expect(git(target, "symbolic-ref", "HEAD")).toBe(branchBefore);
    expect(git(target, "show", `${salvagedLine.split(" ")[3]}:notes.txt`)).toBe(planted.trimEnd());
    expect(readFileSync(join(fresh, "notes.txt"), "utf8")).toBe(agentText);
  }, 180_000);

  // 2026-12-18, plan 49-19 (G-49-1, D-31, WR-05): the second path of D-31. A claim past `queue.stale_ttl_minutes` is
  // reclaimed by the sweep: the subtask returns to `pending/` with a `returned:` line and has no claim to adopt, so
  // `## Keep capacity full` starts it, not session start step 6. The refill reads the folder first, and the salvage note
  // that opens with a `salvaged ... main-checkout` line sends the new agent to a fresh worktree at HEAD, made after the
  // claim. Every program is an installed copy under tools/grugops/, run in a mkTmp fixture; nothing from scripts/ runs.
  it("a reclaimed task whose salvage named the main checkout is claimed by the refill and started in a fresh worktree at HEAD (G-49-1, D-31, WR-05)", () => {
    const target = mkTmp();
    const home = mkTmp();
    const base = hostBaseEnv();
    const git = (cwd: string, ...args: string[]): string => {
      const g = spawnSync("git", args, { cwd, env: base, encoding: "utf8", timeout: 30_000 });
      expect(g.status, `git ${args.join(" ")}\n${g.stderr}`).toBe(0);
      return g.stdout.trim();
    };
    git(target, "init", "-q", "-b", "main", ".");
    writeFileSync(join(target, ".gitignore"), ".claude/worktrees/\n");
    writeFileSync(join(target, "notes.txt"), "committed line\n");
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "fixture base");
    const r = runInstall(target, home, "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    mkdirSync(join(target, ".grugops", "queue", "pending"), { recursive: true });
    writeFileSync(join(target, ".grugops", "queue", "pending", "T1.md"), "# subtask T1\nref: .grugops/context/T1/\n");
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "install and one pending subtask");

    // Session A's process has ended: a child started and awaited. B is this test process.
    const sessionA = { ...base, CLAUDE_PID: String(spawnSync(process.execPath, ["-e", ""]).pid), CLAUDE_CODE_SESSION_ID: "s-a" };
    const sessionB = { ...base, CLAUDE_PID: String(process.pid), CLAUDE_CODE_SESSION_ID: "s-b" };
    /** Runs the installed `tools/grugops/<program>` with `cwd` as its working directory, the only root either program reads. */
    const host = (cwd: string, env: NodeJS.ProcessEnv, program: string, ...args: string[]) => {
      const h = spawnSync(process.execPath, [join("tools", "grugops", program), ...args], { cwd, env, encoding: "utf8", timeout: 60_000 });
      expect(h.error, `${program} ${args.join(" ")} did not finish in bounded time`).toBeUndefined();
      return { status: h.status, stdout: h.stdout ?? "", stderr: h.stderr ?? "", all: `${h.stdout ?? ""}${h.stderr ?? ""}` };
    };

    const claimed = host(target, sessionA, "claim.js", "claim", "T1", "--by", "grugops-qe-e2e");
    expect(claimed.status, claimed.all).toBe(0);
    expect(claimed.stdout).toBe("claimed T1 by grugops-qe-e2e\n");

    // The claim is older than the installed TTL: its `at:` line moves back 31 minutes, past `queue.stale_ttl_minutes`.
    const config = JSON.parse(readFileSync(join(target, ".grugops", "factory.config.json"), "utf8")) as { queue?: { stale_ttl_minutes?: unknown } };
    expect(config.queue?.stale_ttl_minutes, "PREMISE: the installed queue.stale_ttl_minutes is 30, so 31 minutes is past it").toBe(30);
    const claimRecord = join(target, ".grugops", "queue", "claimed", "T1", "claim.md");
    const record = readFileSync(claimRecord, "utf8");
    const at = /^at: (.+)$/m.exec(record)?.[1];
    expect(at, `PREMISE: the claim record has an \`at:\` line\n${record}`).toBeDefined();
    const aged = new Date(Date.parse(at as string) - 31 * 60_000).toISOString();
    writeFileSync(claimRecord, record.replace(/^at: .+$/m, `at: ${aged}`));

    // Session A's agent edits a tracked file of the main checkout and leaves an untracked test file beside it.
    const planted = "committed line\nedited by the agent of session A\n";
    const plantedTest = "test('dead agent', () => {});\n";
    writeFileSync(join(target, "notes.txt"), planted);
    writeFileSync(join(target, "sub.test.js"), plantedTest);
    const stagedBefore = git(target, "ls-files", "--stage");

    // The sweep reclaims the stale dead claim: the subtask returns to `pending/` with one `returned:` line.
    const swept = host(target, sessionB, "claim.js", "sweep");
    expect(swept.status, swept.all).toBe(0);
    const sweptLines = swept.stdout.split("\n");
    expect(sweptLines, swept.stdout).toContain("swept 1");
    expect(sweptLines.filter((l) => l.startsWith("reclaimed T1")), swept.stdout).toHaveLength(1);
    expect(existsSync(join(target, ".grugops", "queue", "claimed", "T1")), "the reclaimed claim directory was left").toBe(false);
    const pendingLines = readFileSync(join(target, ".grugops", "queue", "pending", "T1.md"), "utf8").trimEnd().split("\n");
    expect(pendingLines[pendingLines.length - 1] ?? "", pendingLines.join("\n")).toMatch(/^returned: /);

    // Step 4: salvage saves the dead edits in a commit and leaves them in the main checkout (D-15).
    const salvage = host(target, sessionB, "recover.js", "salvage", "T1", "--by", "grugops-qe-e2e");
    expect(salvage.status, salvage.all).toBe(0);
    const salvageLines = salvage.stdout.split("\n");
    const salvaged = salvageLines.filter((l) => l.startsWith("salvaged T1 "));
    expect(salvaged.length, salvage.stdout).toBe(1);
    const salvagedLine = salvaged[0] as string;
    expect(salvagedLine.endsWith(" main-checkout"), salvage.stdout).toBe(true);
    expect(salvageLines.filter((l) => l.startsWith("salvage-left:")), salvage.stdout).toEqual([]);
    const warning = salvageLines[salvageLines.indexOf(salvagedLine) + 1] ?? "";
    const dirty = git(target, "status", "--porcelain");
    expect(dirty, "PREMISE (WR-05): the complete salvage left the dead edits in the main checkout").toContain("notes.txt");
    expect(dirty, "PREMISE (WR-05): the complete salvage left the dead edits in the main checkout").toContain("sub.test.js");

    // Step 4's note, recorded from the main checkout, opens its body with the `salvaged` line.
    const step4Body = [salvagedLine, warning, "dead adapter: grugops-qe-e2e", "Nobody verified the edit."].join("\n");
    const step4Note = host(target, sessionB, "note.js", "add", "T1", "--kind", "observation", "--by", "orchestrator", "--confidence", "low", "--body", step4Body);
    expect(step4Note.status, step4Note.all).toBe(0);
    expect(step4Note.stdout.startsWith("noted T1 "), step4Note.all).toBe(true);

    // The refill's two bullets in `## Keep capacity full`, read from the kit's own Workflow 17.
    const wf17 = readFileSync(join(REPO_ROOT, "agent-factory", "workflows", "17-task-claim.md"), "utf8").split("\n");
    const keepAt = wf17.findIndex((l) => l.startsWith("## Keep capacity full"));
    const keepEnd = wf17.findIndex((l, i) => i > keepAt && l.startsWith("## "));
    expect(keepAt >= 0 && keepEnd > keepAt, "PREMISE: Workflow 17 has a `## Keep capacity full` section").toBe(true);
    const keep = wf17.slice(keepAt, keepEnd);
    const before = keep.find((l) => l.startsWith("- Before claiming a subtask with a `returned:` line"));
    expect(before, "`## Keep capacity full` lost its bullet for a subtask with a `returned:` line").toBeDefined();
    for (const span of ["returned:", "pending/", "decision", "salvage-left:"]) expect(codeSpans(before as string), span).toContain(span);
    const fresh = keep.find((l) => l.startsWith("- Start such a subtask's agent in a fresh worktree when a note opens"));
    expect(fresh, "`## Keep capacity full` lost its fresh-worktree bullet").toBeDefined();
    const freshSpans = codeSpans(fresh as string);
    for (const span of ["salvaged", "already salvaged", "main-checkout", "salvage-left:"]) expect(freshSpans, span).toContain(span);

    /** The first body line of each note `note.js read <folder>` prints from the main checkout. */
    const firstBodyLines = (folder: string): string[] => {
      const read = host(target, sessionB, "note.js", "read", folder);
      expect(read.status, read.all).toBe(0);
      const lines = read.stdout.split("\n");
      return lines.flatMap((l, i) => (l === "  body:" ? [(lines[i + 1] ?? "").replace(/^ {4}/, "")] : []));
    };
    /** The second bullet applied to a folder: a note opens with a salvage line for `main-checkout`, or a `salvage-left:` line. */
    const needsFreshWorktree = (firsts: string[]): boolean =>
      firsts.some(
        (f) =>
          ((f.startsWith("salvaged ") || f.startsWith("already salvaged ")) && f.endsWith(" main-checkout")) ||
          f.startsWith("salvage-left:"),
      );
    const t1Firsts = firstBodyLines("T1");
    expect(t1Firsts, "the salvage note opens with the `salvaged` line").toContain(salvagedLine);
    expect(needsFreshWorktree(t1Firsts), t1Firsts.join("\n")).toBe(true);
    // The first bullet: no note opens with a `salvage-left:` line, so the count of three does not hold the task.
    expect(t1Firsts.filter((f) => f.startsWith("salvage-left:"))).toEqual([]);
    // Control: a folder whose one note opens with other text calls for no fresh worktree.
    const control = host(target, sessionB, "note.js", "add", "T2", "--kind", "observation", "--by", "orchestrator", "--confidence", "low", "--body", "finished after adoption");
    expect(control.status, control.all).toBe(0);
    const t2Firsts = firstBodyLines("T2");
    expect(t2Firsts).toEqual(["finished after adoption"]);
    expect(needsFreshWorktree(t2Firsts)).toBe(false);

    // The refill claims the returned subtask, then makes the worktree after the claim, per step 6's one command.
    const reclaimed = host(target, sessionB, "claim.js", "claim", "T1", "--by", "grugops-qe-e2e");
    expect(reclaimed.status, reclaimed.all).toBe(0);
    expect(reclaimed.stdout).toBe("claimed T1 by grugops-qe-e2e\n");
    // Plan 49-22 (G-49-5, CR-01, D-34): this case tests step 6's mechanics, not its start, so `<start>` is `HEAD`.
    const added = spawnSync("git", step6WorktreeAdd(wf17, "grugops/retry/T1-1", "T1-retry-1", "HEAD"), { cwd: target, env: base, encoding: "utf8", timeout: 30_000 });
    expect(added.status, added.stderr).toBe(0);

    // The fresh worktree is at HEAD and holds none of the dead agent's edits.
    const tree = join(target, ".claude", "worktrees", "T1-retry-1");
    expect(git(tree, "status", "--porcelain")).toBe("");
    expect(git(tree, "rev-parse", "HEAD")).toBe(git(target, "rev-parse", "HEAD"));
    expect(readFileSync(join(tree, "notes.txt"), "utf8")).toBe("committed line\n");
    expect(existsSync(join(tree, "sub.test.js"))).toBe(false);

    // The new agent finishes through the main checkout, per `## Steps`.
    const agentNote = host(target, sessionB, "note.js", "add", "T1", "--kind", "observation", "--by", "qe-e2e", "--confidence", "low", "--ref", "ABC-1", "--body", "finished the reclaimed task in the fresh worktree");
    expect(agentNote.status, agentNote.all).toBe(0);
    expect(agentNote.stdout.startsWith("noted T1 "), agentNote.all).toBe(true);
    const done = host(target, sessionB, "claim.js", "done", "T1");
    expect(done.status, done.all).toBe(0);
    expect(done.stdout).toBe("done T1\n");
    expect(existsSync(join(target, ".grugops", "queue", "done", "T1.md"))).toBe(true);

    // D-15: the old checkout keeps its bytes and staged entries; the salvage commit holds the dead edit.
    expect(readFileSync(join(target, "notes.txt"), "utf8")).toBe(planted);
    expect(readFileSync(join(target, "sub.test.js"), "utf8")).toBe(plantedTest);
    expect(git(target, "ls-files", "--stage")).toBe(stagedBefore);
    expect(git(target, "show", `${salvagedLine.split(" ")[3]}:notes.txt`)).toBe(planted.trimEnd());
  }, 180_000);

  // 2026-12-19, plan 49-20 (D-32, WR-01, WR-04, D-33): after a salvage that names the main checkout, every new agent of
  // the session starts in a fresh worktree, the refill's ordinary dispatch of another task included. With no ignore rule
  // planted, step 6 checks with `git check-ignore` and adds the folder to `.git/info/exclude`, a local file, so the main
  // checkout's status, `.gitignore` and staged entries stay as they were. Every program is an installed copy under
  // tools/grugops/, run with its working directory in a mkTmp fixture; nothing from scripts/ runs here.
  it("with no ignore rule planted, the step-6 commands leave the main checkout's status unchanged, and a refill dispatch after a main-checkout salvage starts in a fresh worktree (D-32, WR-04)", () => {
    const target = mkTmp();
    const home = mkTmp();
    const base = hostBaseEnv();
    const git = (cwd: string, ...args: string[]): string => {
      const g = spawnSync("git", args, { cwd, env: base, encoding: "utf8", timeout: 30_000 });
      expect(g.status, `git ${args.join(" ")}\n${g.stderr}`).toBe(0);
      return g.stdout.trim();
    };
    /** `git status --porcelain` of the main checkout, untrimmed, so a leading space of the first line is kept. */
    const status = (): string => {
      const g = spawnSync("git", ["status", "--porcelain"], { cwd: target, env: base, encoding: "utf8", timeout: 30_000 });
      expect(g.status, g.stderr).toBe(0);
      return g.stdout;
    };
    git(target, "init", "-q", "-b", "main", ".");
    // No `.gitignore` is written: only `notes.txt` is committed before the install.
    writeFileSync(join(target, "notes.txt"), "committed line\n");
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "fixture base");
    const r = runInstall(target, home, "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    mkdirSync(join(target, ".grugops", "queue", "pending"), { recursive: true });
    writeFileSync(join(target, ".grugops", "queue", "pending", "T1.md"), "# subtask T1\nref: .grugops/context/T1/\n");
    writeFileSync(join(target, ".grugops", "queue", "pending", "T2.md"), "# subtask T2\nref: .grugops/context/T2/\n");
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "install and two pending subtasks");
    const ignoreCheck = (): number | null =>
      spawnSync("git", ["check-ignore", "-q", ".claude/worktrees/"], { cwd: target, env: base, encoding: "utf8", timeout: 30_000 }).status;
    expect(ignoreCheck(), "PREMISE (WR-04): no ignore rule covers `.claude/worktrees/` in the main checkout").toBe(1);

    // Session A's process has ended: a child started and awaited. B is this test process.
    const sessionA = { ...base, CLAUDE_PID: String(spawnSync(process.execPath, ["-e", ""]).pid), CLAUDE_CODE_SESSION_ID: "s-a" };
    const sessionB = { ...base, CLAUDE_PID: String(process.pid), CLAUDE_CODE_SESSION_ID: "s-b" };
    /** Runs the installed `tools/grugops/<program>` with `cwd` as its working directory, the only root either program reads. */
    const host = (cwd: string, env: NodeJS.ProcessEnv, program: string, ...args: string[]) => {
      const h = spawnSync(process.execPath, [join("tools", "grugops", program), ...args], { cwd, env, encoding: "utf8", timeout: 60_000 });
      expect(h.error, `${program} ${args.join(" ")} did not finish in bounded time`).toBeUndefined();
      return { status: h.status, stdout: h.stdout ?? "", stderr: h.stderr ?? "", all: `${h.stdout ?? ""}${h.stderr ?? ""}` };
    };

    const claimed = host(target, sessionA, "claim.js", "claim", "T1", "--by", "grugops-qe-e2e");
    expect(claimed.status, claimed.all).toBe(0);
    expect(claimed.stdout).toBe("claimed T1 by grugops-qe-e2e\n");

    // Session A's agent edits a tracked file of the main checkout and leaves an untracked test file beside it.
    const planted = "committed line\nedited by the agent of session A\n";
    const plantedTest = "test('dead agent', () => {});\n";
    writeFileSync(join(target, "notes.txt"), planted);
    writeFileSync(join(target, "sub.test.js"), plantedTest);
    const stagedBefore = git(target, "ls-files", "--stage");
    const headBefore = git(target, "rev-parse", "HEAD");
    const branchBefore = git(target, "symbolic-ref", "HEAD");
    const gitignorePath = join(target, ".gitignore");
    const gitignoreBefore = existsSync(gitignorePath) ? readFileSync(gitignorePath) : null;

    const swept = host(target, sessionB, "claim.js", "sweep");
    expect(swept.status, swept.all).toBe(0);
    expect(swept.stdout.split("\n"), swept.stdout).toContain("dead T1 (this machine; its process is gone)");

    const salvage = host(target, sessionB, "recover.js", "salvage", "T1", "--by", "grugops-qe-e2e");
    expect(salvage.status, salvage.all).toBe(0);
    const salvageLines = salvage.stdout.split("\n");
    const salvaged = salvageLines.filter((l) => l.startsWith("salvaged T1 "));
    expect(salvaged.length, salvage.stdout).toBe(1);
    const salvagedLine = salvaged[0] as string;
    expect(salvagedLine.endsWith(" main-checkout"), salvage.stdout).toBe(true);
    const warning = salvageLines[salvageLines.indexOf(salvagedLine) + 1] ?? "";
    const step4Body = [salvagedLine, warning, "dead adapter: grugops-qe-e2e", "Nobody verified the edit."].join("\n");
    const step4Note = host(target, sessionB, "note.js", "add", "T1", "--kind", "observation", "--by", "orchestrator", "--confidence", "low", "--body", step4Body);
    expect(step4Note.status, step4Note.all).toBe(0);
    expect(step4Note.stdout.startsWith("noted T1 "), step4Note.all).toBe(true);

    const adopted = host(target, sessionB, "claim.js", "adopt", "T1");
    expect(adopted.status, adopted.all).toBe(0);
    expect(adopted.stdout).toBe("adopted T1 by grugops-qe-e2e\n");

    // Step 6, WR-04: the ignore check, the exclude line on exit 1, then the one `git worktree add` command.
    const wf17 = readFileSync(join(REPO_ROOT, "agent-factory", "workflows", "17-task-claim.md"), "utf8").split("\n");
    const { check, line, file } = step6IgnoreRule(wf17);
    const excludePath = join(target, ...file.split("/"));
    const excludeBefore = existsSync(excludePath) ? readFileSync(excludePath) : null;
    const status0 = status();
    const first = spawnSync("git", check, { cwd: target, env: base, encoding: "utf8", timeout: 30_000 });
    expect(first.status, first.stderr).toBe(1);
    appendFileSync(excludePath, `${line}\n`);
    // Plan 49-22 (G-49-5, CR-01, D-34): this case tests step 6's mechanics, not its start, so `<start>` is `HEAD`.
    const addedT1 = spawnSync("git", step6WorktreeAdd(wf17, "grugops/retry/T1-1", "T1-retry-1", "HEAD"), { cwd: target, env: base, encoding: "utf8", timeout: 30_000 });
    expect(addedT1.status, addedT1.stderr).toBe(0);
    expect(status(), "the step-6 commands left the main checkout's status as it was").toBe(status0);
    expect(status()).not.toContain(".claude");
    expect(existsSync(gitignorePath) ? readFileSync(gitignorePath) : null).toEqual(gitignoreBefore);
    expect(git(target, "ls-files", "--stage")).toBe(stagedBefore);
    expect(ignoreCheck(), "the exclude line makes git ignore the folder").toBe(0);

    // D-32: the rule read from the kit's Workflow 17 has three pieces, and the case fails when any is gone.
    const s4Start = wf17.findIndex((l) => l.startsWith("## Session start"));
    const d32Bullet = wf17.find((l, i) => i > s4Start && l.startsWith("   - While a salvage note of this session names `main-checkout`"));
    expect(d32Bullet, "session start step 4 lost its D-32 sub-bullet").toBeDefined();
    for (const span of ["main-checkout", "already salvaged"]) expect(codeSpans(d32Bullet as string), span).toContain(span);
    const stepsAt = wf17.findIndex((l) => l.startsWith("## Steps"));
    const stepsEnd = wf17.findIndex((l, i) => i > stepsAt && l.startsWith("## "));
    const spawnStep = wf17.slice(stepsAt, stepsEnd).find((l) => l.startsWith("4. "));
    expect(spawnStep, "PREMISE: `## Steps` has a step 4").toBeDefined();
    expect(spawnStep, "`## Steps` step 4 lost its D-32 sentence").toContain(
      "Start it in a fresh worktree while `## Session start` step 4 sends every new agent to one.",
    );
    const keepAt = wf17.findIndex((l) => l.startsWith("## Keep capacity full"));
    const keepEnd = wf17.findIndex((l, i) => i > keepAt && l.startsWith("## "));
    const keepBullet = wf17.slice(keepAt, keepEnd).find((l) => l.startsWith("- While `## Session start` step 4 sends every new agent to a fresh worktree"));
    expect(keepBullet, "`## Keep capacity full` lost its D-32 bullet").toBeDefined();
    // Apply it from the main checkout: this session's salvage note names `main-checkout`, so the rule fires.
    const d32Fires = (folder: string): boolean => {
      const read = host(target, sessionB, "note.js", "read", folder);
      expect(read.status, read.all).toBe(0);
      return bodyLinesOf(read.stdout).some((l) => l.includes("main-checkout"));
    };
    expect(d32Fires("T1"), "the D-32 rule fires on this session's `main-checkout` salvage note").toBe(true);
    // Control: a folder whose notes never name `main-checkout` does not fire it.
    const control = host(target, sessionB, "note.js", "add", "T9", "--kind", "observation", "--by", "orchestrator", "--confidence", "low", "--body", "finished after adoption");
    expect(control.status, control.all).toBe(0);
    expect(d32Fires("T9")).toBe(false);

    // Plan 49-23 (G-49-5, D-34): ABC-2's Architect answer, planted before T2's claim, so plan 49-22's start rule gives T2
    // `HEAD`. The case models only that task's records (its queue file and its folder), not its agent or its worktree.
    writeFileSync(join(target, ".grugops", "queue", "pending", "ABC-2-branch.md"), "# subtask ABC-2-branch\nref: .grugops/context/ABC-2-branch/\n");
    const claimArch = host(target, sessionB, "claim.js", "claim", "ABC-2-branch", "--by", "grugops-architect-design");
    expect(claimArch.status, claimArch.all).toBe(0);
    const archNote = host(target, sessionB, "note.js", "add", "ABC-2-branch", "--kind", "observation", "--by", "architect-design", "--confidence", "low", "--ref", "ABC-2", "--body", "working-branch: none");
    expect(archNote.status, archNote.all).toBe(0);
    const archDone = host(target, sessionB, "claim.js", "done", "ABC-2-branch");
    expect(archDone.status, archDone.all).toBe(0);
    expect(existsSync(join(target, ".grugops", "queue", "done", "ABC-2-branch.md"))).toBe(true);
    const ticketBranch = spawnSync("git", step6StartCheck(wf17, "ABC-2"), { cwd: target, env: base, encoding: "utf8", timeout: 30_000 });
    expect(ticketBranch.status, "PREMISE: git has no `grugops/ticket-to-pr-ABC-2`, so the `none` answer decides the start").toBe(1);

    // The refill dispatches T2, an ordinary pending task: claim, then step 6's commands. The folder is already ignored.
    const claimT2 = host(target, sessionB, "claim.js", "claim", "T2", "--by", "grugops-qe-e2e");
    expect(claimT2.status, claimT2.all).toBe(0);
    expect(claimT2.stdout).toBe("claimed T2 by grugops-qe-e2e\n");
    const statusT2 = status();
    const second = spawnSync("git", check, { cwd: target, env: base, encoding: "utf8", timeout: 30_000 });
    expect(second.status, "a second worktree finds the folder ignored").toBe(0);
    expect(readFileSync(excludePath, "utf8").split("\n").filter((l) => l === line), "no second exclude line").toHaveLength(1);
    // Plan 49-23 (D-34): the Architect's `working-branch: none` note planted above is why T2's `<start>` is `HEAD`.
    const addedT2 = spawnSync("git", step6WorktreeAdd(wf17, "grugops/work/T2-1", "T2-1", "HEAD"), { cwd: target, env: base, encoding: "utf8", timeout: 30_000 });
    expect(addedT2.status, addedT2.stderr).toBe(0);
    expect(status(), "T2's step-6 commands left the main checkout's status as it was").toBe(statusT2);

    // T2's worktree is clean at HEAD and holds none of the dead agent's edits.
    const t2Tree = join(target, ".claude", "worktrees", "T2-1");
    expect(git(t2Tree, "status", "--porcelain")).toBe("");
    expect(git(t2Tree, "rev-parse", "HEAD")).toBe(git(target, "rev-parse", "HEAD"));
    expect(readFileSync(join(t2Tree, "notes.txt"), "utf8")).toBe("committed line\n");
    expect(existsSync(join(t2Tree, "sub.test.js"))).toBe(false);

    // 2026-12-19, plan 49-20 (WR-05, D-33): the rule read from the kit. Workflow 17 `## Steps` names who commits a
    // worktree agent's records and where, and Workflow 05's landing records hold the one command that checks a note.
    // Plan 49-23 (G-49-5, WR-03, D-34): those records go through the agent's worktree, never in the main checkout.
    expect(stepsAt >= 0 && stepsEnd > stepsAt, "PREMISE: Workflow 17 has a `## Steps` section").toBe(true);
    expect(wf17.slice(stepsAt, stepsEnd).join("\n"), "PREMISE: Workflow 17 `## Steps` lost the WR-03 commit sentence").toContain(
      "The Orchestrator commits that agent's queue and note records through its worktree after each return, per `## Commit`.",
    );
    const wf05 = readFileSync(join(REPO_ROOT, "agent-factory", "workflows", "05-pr-quality-gate.md"), "utf8").split("\n");
    const landingRecords = wf05.find((l) => l.startsWith("   **The landing records.**"));
    expect(landingRecords, "PREMISE: Workflow 05 lost its landing-records paragraph").toBeDefined();
    const noteChecks = codeSpans(landingRecords as string).filter((c) => c.startsWith("git log -1 --format=%h -- "));
    expect(noteChecks.length, "PREMISE: the landing records hold exactly one `git log -1 --format=%h -- ` span").toBe(1);

    // T2's agent writes a note from the main checkout, per `## Steps`; it is not yet committed.
    const t2Note = host(target, sessionB, "note.js", "add", "T2", "--kind", "observation", "--by", "qe-e2e", "--confidence", "low", "--ref", "ABC-2", "--body", "gate result for T2, written from .claude/worktrees/T2-1");
    expect(t2Note.status, t2Note.all).toBe(0);
    const noted = /^noted T2 (\S+)$/m.exec(t2Note.stdout);
    expect(noted, t2Note.all).not.toBeNull();
    const filledCheck = (noteChecks[0] as string).replace("<folder>", "T2").replace("<id>", (noted as RegExpExecArray)[1] as string);
    expect(filledCheck).not.toContain("<");
    const [logCmd, ...logArgs] = filledCheck.split(" ");
    expect(logCmd).toBe("git");
    const noteCommit = (cwd: string) => spawnSync("git", logArgs, { cwd, env: base, encoding: "utf8", timeout: 30_000 });
    const uncommitted = noteCommit(target);
    expect(uncommitted.status, uncommitted.stderr).toBe(0);
    expect(uncommitted.stdout, "an uncommitted note reads as a missing check in the main checkout").toBe("");
    expect(noteCommit(t2Tree).stdout, "T holds none of the records").toBe("");

    // Plan 49-23 (WR-04, D-34): the branch guard of `_commit-convention.md` section (a), run in the main checkout.
    const convention = readFileSync(join(REPO_ROOT, "agent-factory", "_commit-convention.md"), "utf8");
    expect(convention, "PREMISE: section (a) reads the branch with `git rev-parse --abbrev-ref HEAD`").toContain("\ngit rev-parse --abbrev-ref HEAD\n");
    const configPath = join(target, ".grugops", "factory.config.json");
    const config = existsSync(configPath) ? (JSON.parse(readFileSync(configPath, "utf8")) as { delivery?: { target?: string } }) : {};
    expect(config.delivery?.target, "PREMISE: no `delivery.target`, so the default `main` joins the protected set").toBeUndefined();
    const protectedSet = new Set(["main", "master", config.delivery?.target ?? "main"]);
    const guarded = git(target, "rev-parse", "--abbrev-ref", "HEAD");
    expect(guarded).toBe("main");
    expect(protectedSet.has(guarded), "the main checkout is on a protected branch").toBe(true);

    // Workflow 17 `## Commit` (plan 49-23, WR-03, D-34): the four `git -C <worktree> ` spans of the route, one of each.
    const commitAt = wf17.findIndex((l) => l.startsWith("## Commit"));
    expect(commitAt, "PREMISE: Workflow 17 has a `## Commit` section").toBeGreaterThanOrEqual(0);
    const commitEnd = wf17.findIndex((l, i) => i > commitAt && l.startsWith("## "));
    const commitText = wf17.slice(commitAt + 1, commitEnd === -1 ? undefined : commitEnd).join("\n");
    const routeSpans = codeSpans(commitText).filter((c) => c.startsWith("git -C <worktree> "));
    const routeSpan = (opening: string): string => {
      const hits = routeSpans.filter((c) => c.startsWith(`git -C <worktree> ${opening}`));
      expect(hits.length, `\`## Commit\` holds exactly one \`git -C <worktree> ${opening}\` span`).toBe(1);
      return hits[0] as string;
    };
    const [rmSpan, addSpan, quietSpan, commitSpan] = ["rm -q --", "add -- .grugops", "diff --cached --quiet", "commit"].map(routeSpan);
    /** Runs one route span with `<worktree>` and `<path>` filled, the main checkout as its working directory. */
    const route = (span: string, extra: string[] = [], path = "") => {
      const filled = span.replace("<worktree>", ".claude/worktrees/T2-1").replace("<path>", path);
      expect(filled).not.toContain("<");
      const [cmd, ...args] = filled.split(" ");
      expect(cmd).toBe("git");
      return spawnSync("git", [...args, ...extra], { cwd: target, env: base, encoding: "utf8", timeout: 30_000 });
    };
    // The one `## Commit` sentence that opens "Copy folder ", and its `<id>-branch` span, `<id>` filled (D-34).
    const copyFolder = commitText.split(/(?<=\.)\s+/).filter((t) => t.startsWith("Copy folder "));
    expect(copyFolder.length, "`## Commit` holds exactly one sentence that opens \"Copy folder \"").toBe(1);
    const branchSpans = codeSpans(copyFolder[0] as string).filter((c) => c.endsWith("-branch"));
    expect(branchSpans).toEqual(["<id>-branch"]);
    const archFolder = (branchSpans[0] as string).replace("<id>", "ABC-2");
    /** The queue file of `task` in the main checkout, relative, in whichever queue folder holds it. */
    const queueFileOf = (task: string): string => {
      const found = [`pending/${task}.md`, `claimed/${task}/${task}.md`, `done/${task}.md`]
        .map((q) => `.grugops/queue/${q}`)
        .filter((q) => existsSync(join(target, ...q.split("/"))));
      expect(found.length, `one queue file of ${task} in the main checkout`).toBe(1);
      return found[0] as string;
    };
    /** The copies the route names: T2's folder and queue file, the stale copy removed, then the Architect task's. */
    const copyRecords = (): void => {
      for (const task of ["T2", archFolder]) {
        const folder = `.grugops/context/${task}`;
        if (existsSync(join(target, ...folder.split("/")))) cpSync(join(target, ...folder.split("/")), join(t2Tree, ...folder.split("/")), { recursive: true });
        const file = queueFileOf(task);
        mkdirSync(dirname(join(t2Tree, ...file.split("/"))), { recursive: true });
        cpSync(join(target, ...file.split("/")), join(t2Tree, ...file.split("/")));
        const tracked = git(t2Tree, "ls-files", ".grugops/queue").split("\n");
        for (const stale of tracked.filter((l) => l.endsWith(`/${task}.md`) && l !== file)) {
          const removed = route(rmSpan, [], stale);
          expect(removed.status, removed.stderr).toBe(0);
        }
      }
    };

    // The Orchestrator's commit per Workflow 17 `## Commit`, through T2's worktree, on its unprotected branch.
    copyRecords();
    const added = route(addSpan);
    expect(added.status, added.stderr).toBe(0);
    expect(route(quietSpan).status, "the copied records are staged in the worktree").toBe(1);
    const committed = route(commitSpan, ["-q", "-m", "chore(queue): record T2 notes"]);
    expect(committed.status, committed.stderr).toBe(0);
    const committedNote = noteCommit(t2Tree);
    expect(committedNote.status, committedNote.stderr).toBe(0);
    expect(committedNote.stdout.trim(), "the note check finds the commit in T2's worktree").toMatch(/^[0-9a-f]{7,}$/);
    expect(noteCommit(target).stdout, "the main checkout made no commit of the note").toBe("");
    const t2Branch = git(t2Tree, "rev-parse", "--abbrev-ref", "HEAD");
    expect(t2Branch).toBe("grugops/work/T2-1");
    expect(protectedSet.has(t2Branch), "the records commit sits on an unprotected branch").toBe(false);
    expect(git(t2Tree, "rev-parse", "HEAD~1"), "the records commit sits on T2's start").toBe(headBefore);
    const committedPaths = git(t2Tree, "show", "--name-only", "--format=", "HEAD").split("\n").filter((l) => l !== "");
    expect(committedPaths.filter((l) => !l.startsWith(".grugops/")), "the commit holds only `.grugops/` paths").toEqual([]);
    expect(committedPaths.some((l) => l.startsWith(`.grugops/context/${archFolder}/`)), committedPaths.join("\n")).toBe(true);
    expect(committedPaths, "the Architect task's queue file travels with T2's records").toContain(`.grugops/queue/done/${archFolder}.md`);
    const trackedT2 = git(t2Tree, "ls-files", ".grugops/queue").split("\n").filter((l) => l.endsWith("/T2.md"));
    expect(trackedT2, "the worktree tracks T2's queue file once").toEqual([".grugops/queue/claimed/T2/T2.md"]);

    // A second run with nothing new stages nothing, so no commit is made.
    const t2Head = git(t2Tree, "rev-parse", "HEAD");
    copyRecords();
    const addedAgain = route(addSpan);
    expect(addedAgain.status, addedAgain.stderr).toBe(0);
    expect(route(quietSpan).status, "a second run with nothing new stages nothing").toBe(0);
    expect(git(t2Tree, "rev-parse", "HEAD")).toBe(t2Head);

    const afterCommit = status();
    expect(afterCommit, "the dead agent's tracked edit stays uncommitted").toContain("notes.txt");
    expect(afterCommit, "the dead agent's untracked file stays").toContain("sub.test.js");
    expect(afterCommit.split("\n").some((l) => l.startsWith("?? .claude/")), afterCommit).toBe(false);
    const noteId = (noted as RegExpExecArray)[1] as string;
    expect(
      git(target, "ls-files", "--others", "--exclude-standard", "--", ".grugops/context/T2").split("\n"),
      "the main checkout keeps T2's note copy, uncommitted",
    ).toContain(`.grugops/context/T2/notes/${noteId}.md`);

    // Control for WR-04: with the exclude file back at its earlier bytes, the worktrees show as untracked.
    const statusBeforeControl = status();
    if (excludeBefore === null) rmSync(excludePath);
    else writeFileSync(excludePath, excludeBefore);
    expect(status().split("\n").some((l) => l.startsWith("?? .claude/")), status()).toBe(true);
    appendFileSync(excludePath, `${line}\n`);
    expect(status()).toBe(statusBeforeControl);

    // D-15: the planted bytes, the staged entries, `.gitignore`, HEAD and the branch of the main checkout are as kept.
    // The main checkout made no commit and switched no branch. claim.js moves queue files by rename on disk and never
    // writes the index, so the staged entries compare whole.
    expect(readFileSync(join(target, "notes.txt"), "utf8")).toBe(planted);
    expect(readFileSync(join(target, "sub.test.js"), "utf8")).toBe(plantedTest);
    expect(git(target, "ls-files", "--stage")).toBe(stagedBefore);
    expect(existsSync(gitignorePath) ? readFileSync(gitignorePath) : null).toEqual(gitignoreBefore);
    expect(git(target, "rev-parse", "HEAD")).toBe(headBefore);
    expect(git(target, "symbolic-ref", "HEAD")).toBe(branchBefore);
  }, 180_000);

  // 2026-12-19, plan 49-22 (G-49-5, CR-01, D-34): after a main-checkout salvage, D-32 starts every new agent in a fresh
  // worktree. Workflow 17 session start step 6 now starts that worktree from the ticket's working branch, so the gate of a
  // ticket whose engineer committed on `grugops/ticket-to-pr-<id>` before the salvage works on a tree with that commit.
  // Every program is an installed copy under tools/grugops/, run with its working directory in a mkTmp fixture.
  it("after a main-checkout salvage, the gate agent of a ticket starts from the ticket's working branch, and a landing whose S lacks that branch records no landing (G-49-5, CR-01, D-34)", () => {
    const target = mkTmp();
    const home = mkTmp();
    const base = hostBaseEnv();
    const git = (cwd: string, ...args: string[]): string => {
      const g = spawnSync("git", args, { cwd, env: base, encoding: "utf8", timeout: 30_000 });
      expect(g.status, `git ${args.join(" ")}\n${g.stderr}`).toBe(0);
      return g.stdout.trim();
    };
    const gitRun = (cwd: string, args: string[]) => spawnSync("git", args, { cwd, env: base, encoding: "utf8", timeout: 30_000 });
    /** `git status --porcelain` of the main checkout without the queue and note records, untrimmed. */
    const statusOutsideRecords = (): string => {
      const g = gitRun(target, ["status", "--porcelain"]);
      expect(g.status, g.stderr).toBe(0);
      return g.stdout
        .split("\n")
        .filter((l) => !l.slice(3).startsWith(".grugops/"))
        .join("\n");
    };
    git(target, "init", "-q", "-b", "main", ".");
    writeFileSync(join(target, "notes.txt"), "committed line\n");
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "fixture base");
    const r = runInstall(target, home, "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    mkdirSync(join(target, ".grugops", "queue", "pending"), { recursive: true });
    for (const t of ["T1", "T3", "T4"]) writeFileSync(join(target, ".grugops", "queue", "pending", `${t}.md`), `# subtask ${t}\nref: .grugops/context/${t}/\n`);
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "install and three pending subtasks");

    // The engineer of ABC-2, before the salvage: one commit on the ticket's working branch, then back to `main`.
    const featureBytes = "feature of ABC-2\n";
    git(target, "switch", "-q", "-c", "grugops/ticket-to-pr-ABC-2");
    writeFileSync(join(target, "feature.txt"), featureBytes);
    git(target, "add", "--", "feature.txt");
    git(target, "commit", "-q", "-m", "feat(ABC-2): add feature.txt");
    const engineerSha = git(target, "rev-parse", "HEAD");
    git(target, "switch", "-q", "main");
    expect(existsSync(join(target, "feature.txt")), "PREMISE: the main checkout is back on `main`").toBe(false);

    const sessionA = { ...base, CLAUDE_PID: String(spawnSync(process.execPath, ["-e", ""]).pid), CLAUDE_CODE_SESSION_ID: "s-a" };
    const sessionB = { ...base, CLAUDE_PID: String(process.pid), CLAUDE_CODE_SESSION_ID: "s-b" };
    const host = (cwd: string, env: NodeJS.ProcessEnv, program: string, ...args: string[]) => {
      const h = spawnSync(process.execPath, [join("tools", "grugops", program), ...args], { cwd, env, encoding: "utf8", timeout: 60_000 });
      expect(h.error, `${program} ${args.join(" ")} did not finish in bounded time`).toBeUndefined();
      return { status: h.status, stdout: h.stdout ?? "", stderr: h.stderr ?? "", all: `${h.stdout ?? ""}${h.stderr ?? ""}` };
    };

    const claimed = host(target, sessionA, "claim.js", "claim", "T1", "--by", "grugops-qe-e2e");
    expect(claimed.status, claimed.all).toBe(0);

    // Session A's agent edits a tracked file of the main checkout and leaves an untracked test file beside it.
    const planted = "committed line\nedited by the agent of session A\n";
    const plantedTest = "test('dead agent', () => {});\n";
    writeFileSync(join(target, "notes.txt"), planted);
    writeFileSync(join(target, "sub.test.js"), plantedTest);
    const stagedBefore = git(target, "ls-files", "--stage");
    const headBefore = git(target, "rev-parse", "HEAD");
    const branchBefore = git(target, "symbolic-ref", "HEAD");

    const swept = host(target, sessionB, "claim.js", "sweep");
    expect(swept.status, swept.all).toBe(0);
    expect(swept.stdout.split("\n"), swept.stdout).toContain("dead T1 (this machine; its process is gone)");
    const salvage = host(target, sessionB, "recover.js", "salvage", "T1", "--by", "grugops-qe-e2e");
    expect(salvage.status, salvage.all).toBe(0);
    const salvageLines = salvage.stdout.split("\n");
    const salvaged = salvageLines.filter((l) => l.startsWith("salvaged T1 "));
    expect(salvaged.length, salvage.stdout).toBe(1);
    const salvagedLine = salvaged[0] as string;
    expect(salvagedLine.endsWith(" main-checkout"), salvage.stdout).toBe(true);
    const warning = salvageLines[salvageLines.indexOf(salvagedLine) + 1] ?? "";
    const step4Body = [salvagedLine, warning, "dead adapter: grugops-qe-e2e", "Nobody verified the edit."].join("\n");
    const step4Note = host(target, sessionB, "note.js", "add", "T1", "--kind", "observation", "--by", "orchestrator", "--confidence", "low", "--body", step4Body);
    expect(step4Note.status, step4Note.all).toBe(0);

    // Step 6's ignore rule, as the D-32 case applies it, so the worktrees never show in the main checkout's status.
    const wf17 = readFileSync(join(REPO_ROOT, "agent-factory", "workflows", "17-task-claim.md"), "utf8").split("\n");
    const { check, line, file } = step6IgnoreRule(wf17);
    const ignored = gitRun(target, check);
    expect([0, 1], ignored.stderr).toContain(ignored.status);
    if (ignored.status === 1) appendFileSync(join(target, ...file.split("/")), `${line}\n`);
    const statusBefore = statusOutsideRecords();
    const worktreeSpans = step6Spans(wf17).filter((c) => c.startsWith("worktree: "));
    expect(worktreeSpans.length, "PREMISE: session start step 6 holds exactly one span that opens `worktree: `").toBe(1);
    const worktreeLine = (name: string, branch: string): string => {
      const filled = (worktreeSpans[0] as string).replace("<name>", name).replace("<new-branch>", branch);
      expect(filled).not.toContain("<");
      return filled;
    };
    const worktreeFirsts = (folder: string): string[] => {
      const read = host(target, sessionB, "note.js", "read", folder);
      expect(read.status, read.all).toBe(0);
      return firstBodyLinesOf(read.stdout).filter((f) => f.startsWith("worktree: "));
    };

    // T3, the gate of ABC-2, has no `worktree:` note, so step 6 starts it from the ticket's branch when git has it.
    const claimT3 = host(target, sessionB, "claim.js", "claim", "T3", "--by", "grugops-qe-e2e");
    expect(claimT3.status, claimT3.all).toBe(0);
    expect(claimT3.stdout).toBe("claimed T3 by grugops-qe-e2e\n");
    expect(worktreeFirsts("T3"), "PREMISE: T3 has no `worktree:` note").toEqual([]);
    const startCheck = gitRun(target, step6StartCheck(wf17, "ABC-2"));
    expect(startCheck.status, `git has the ticket's branch\n${startCheck.stderr}`).toBe(0);
    const addedT3 = gitRun(target, step6WorktreeAdd(wf17, "grugops/work/T3-1", "T3-1", "grugops/ticket-to-pr-ABC-2"));
    expect(addedT3.status, addedT3.stderr).toBe(0);
    const t3Tree = join(target, ".claude", "worktrees", "T3-1");
    expect(existsSync(join(t3Tree, "feature.txt")), "the gate's worktree lacks the engineer's commit (G-49-5)").toBe(true);
    expect(readFileSync(join(t3Tree, "feature.txt"), "utf8")).toBe(featureBytes);
    expect(gitRun(t3Tree, ["merge-base", "--is-ancestor", engineerSha, "HEAD"]).status, "the engineer's commit is in T3's tree").toBe(0);
    const t3Note = host(target, sessionB, "note.js", "add", "T3", "--kind", "observation", "--by", "orchestrator", "--confidence", "high", "--ref", "ABC-2", "--body", `${worktreeLine("T3-1", "grugops/work/T3-1")}\nthe gate agent grugops-qe-e2e works there`);
    expect(t3Note.status, t3Note.all).toBe(0);

    // Control: the same command filled with `HEAD` gives a worktree without the engineer's commit, so the start decides.
    const claimT4 = host(target, sessionB, "claim.js", "claim", "T4", "--by", "grugops-qe-e2e");
    expect(claimT4.status, claimT4.all).toBe(0);
    const addedT4 = gitRun(target, step6WorktreeAdd(wf17, "grugops/work/T4-1", "T4-1", "HEAD"));
    expect(addedT4.status, addedT4.stderr).toBe(0);
    const t4Tree = join(target, ".claude", "worktrees", "T4-1");
    expect(existsSync(join(t4Tree, "feature.txt"))).toBe(false);
    expect(gitRun(t4Tree, ["merge-base", "--is-ancestor", engineerSha, "HEAD"]).status).toBe(1);
    const t4Note = host(target, sessionB, "note.js", "add", "T4", "--kind", "observation", "--by", "orchestrator", "--confidence", "high", "--ref", "ABC-2", "--body", `${worktreeLine("T4-1", "grugops/work/T4-1")}\nthe control agent works there`);
    expect(t4Note.status, t4Note.all).toBe(0);
    expect(worktreeFirsts("T3").at(-1)).toBe(worktreeLine("T3-1", "grugops/work/T3-1"));
    expect(worktreeFirsts("T4").at(-1)).toBe(worktreeLine("T4-1", "grugops/work/T4-1"));

    // Plan 49-22 (CR-01, D-34): the landing, modelled from Workflow 05 step 8. After a gate records commit (S before it,
    // T after), the step-8 `git cherry T <b>` span runs for each branch the ticket's `worktree:` notes name, and for
    // `grugops/ticket-to-pr-ABC-2` because git has it. The landing writes its `Ready for UAT` note only when every run
    // exits 0 with no `+` line. T3's chain holds the engineer's commit; T4's, started from `HEAD`, does not.
    const wf05 = readFileSync(join(REPO_ROOT, "agent-factory", "workflows", "05-pr-quality-gate.md"), "utf8").split("\n");
    const excludes = step8Excludes(wf05, "ABC-2");
    expect(excludes, "PREMISE: `memory-bank/plans/board.md` is one of step 8's records").toContain(":(exclude)memory-bank/plans/board.md");
    const cherrySpans = step8Spans(wf05, "git cherry T ");
    const prSentence = step8Sentences(wf05).find((x) => x.startsWith("The same holds for `grugops/ticket-to-pr-"));
    const ticketBranches = (): string[] => {
      const named = [...worktreeFirsts("T3"), ...worktreeFirsts("T4")].map((f) => f.split(" ")[2] as string);
      if (prSentence !== undefined && gitRun(target, step6StartCheck(wf17, "ABC-2")).status === 0) {
        named.push((codeSpans(prSentence)[0] as string).replaceAll("<ID>", "ABC-2"));
      }
      return [...new Set(named)];
    };
    const cherry = (span: string, tree: string, t: string, b: string) => {
      const [cmd, ...args] = span.split(" ").map((w) => (w === "T" ? t : w === "<b>" ? b : w));
      expect(cmd).toBe("git");
      expect(args.join(" ")).not.toContain("<");
      return gitRun(tree, args);
    };
    const landingFirsts = (folder: string): string[] => {
      const read = host(target, sessionB, "note.js", "read", folder);
      expect(read.status, read.all).toBe(0);
      return firstBodyLinesOf(read.stdout).filter((f) => f.startsWith("Ready for UAT"));
    };
    const land = (task: string, tree: string): { S: string; T: string; plus: string[] } => {
      const chain = gateRecordsCommit(tree, task, base);
      const diff = gitRun(tree, ["diff", "--name-only", chain.S, chain.T, "--", ...excludes]);
      expect(diff.status, diff.stderr).toBe(0);
      expect(diff.stdout, `${task}'s commits after S change only the gate's records`).toBe("");
      const runs = cherrySpans.flatMap((span) => ticketBranches().map((b) => cherry(span, tree, chain.T, b)));
      const plus = runs.flatMap((r) => r.stdout.split("\n").filter((l) => l.startsWith("+")));
      if (runs.every((r) => r.status === 0) && plus.length === 0) {
        const body = `Ready for UAT: ABC-2 landed, S ${chain.S}, target main\nthe landing of ${task}`;
        const noted = host(target, sessionB, "note.js", "add", task, "--kind", "observation", "--by", "qe-e2e", "--confidence", "high", "--ref", "ABC-2", "--body", body);
        expect(noted.status, noted.all).toBe(0);
      }
      return { ...chain, plus };
    };
    expect(ticketBranches().sort(), "the ticket's branches").toEqual(["grugops/ticket-to-pr-ABC-2", "grugops/work/T3-1", "grugops/work/T4-1"]);
    const t3Landing = land("T3", t3Tree);
    expect(t3Landing.plus, "S of T3 holds every commit of the ticket's branches").toEqual([]);
    expect(landingFirsts("T3"), "T3's landing writes its `Ready for UAT` note").toHaveLength(1);
    const t4Landing = land("T4", t4Tree);
    expect(t4Landing.plus, "S of T4 lacks the engineer's commit, a missing check (CR-01)").toContain(`+ ${engineerSha}`);
    expect(landingFirsts("T4"), "T4's landing writes no landing note").toEqual([]);
    // A branch git does not have makes the span exit non-zero, which counts as missing (T-49-103).
    expect(cherrySpans.length, "step 8 holds the `git cherry T` check").toBe(1);
    expect(cherry(cherrySpans[0] as string, t3Tree, t3Landing.T, "grugops/no-such-branch").status).not.toBe(0);

    // D-15: the main checkout's bytes, status, staged entries, HEAD and branch are as before the worktrees.
    expect(readFileSync(join(target, "notes.txt"), "utf8")).toBe(planted);
    expect(readFileSync(join(target, "sub.test.js"), "utf8")).toBe(plantedTest);
    expect(statusOutsideRecords()).toBe(statusBefore);
    const outsideQueue = (stage: string): string => stage.split("\n").filter((l) => !l.split("\t")[1]?.startsWith(".grugops/")).join("\n");
    expect(outsideQueue(git(target, "ls-files", "--stage"))).toBe(outsideQueue(stagedBefore));
    expect(git(target, "rev-parse", "HEAD")).toBe(headBefore);
    expect(git(target, "symbolic-ref", "HEAD")).toBe(branchBefore);
  }, 180_000);

  // 2026-12-19, plan 49-22 (G-49-5, D-34): a ticket whose branch has no `worktree:` note and no conventional name. Per the
  // user's decision of 2026-12-19, the Orchestrator asks the Architect, not a human, and makes the waiting task's worktree
  // only after the Architect's `working-branch:` note in folder `<id>-branch`. Every program is an installed copy under
  // tools/grugops/, run with its working directory in a mkTmp fixture; the Architect's search is modelled with git.
  it("after a main-checkout salvage, a ticket with no worktree note and no conventional branch waits for the Architect's working-branch note before its worktree (G-49-5, D-34)", () => {
    const target = mkTmp();
    const home = mkTmp();
    const base = hostBaseEnv();
    const git = (cwd: string, ...args: string[]): string => {
      const g = spawnSync("git", args, { cwd, env: base, encoding: "utf8", timeout: 30_000 });
      expect(g.status, `git ${args.join(" ")}\n${g.stderr}`).toBe(0);
      return g.stdout.trim();
    };
    const gitRun = (cwd: string, args: string[]) => spawnSync("git", args, { cwd, env: base, encoding: "utf8", timeout: 30_000 });
    /** `git status --porcelain` of the main checkout without the queue and note records, untrimmed. */
    const statusOutsideRecords = (): string => {
      const g = gitRun(target, ["status", "--porcelain"]);
      expect(g.status, g.stderr).toBe(0);
      return g.stdout
        .split("\n")
        .filter((l) => !l.slice(3).startsWith(".grugops/"))
        .join("\n");
    };
    git(target, "init", "-q", "-b", "main", ".");
    writeFileSync(join(target, "notes.txt"), "committed line\n");
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "fixture base");
    const r = runInstall(target, home, "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const pendingDir = join(target, ".grugops", "queue", "pending");
    mkdirSync(pendingDir, { recursive: true });
    for (const t of ["T1", "T6", "T8"]) writeFileSync(join(pendingDir, `${t}.md`), `# subtask ${t}\nref: .grugops/context/${t}/\n`);
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "install and three pending subtasks");

    // The engineer of ABC-3, before the salvage: one commit on a branch with no conventional name. ABC-4 gets none.
    const feature3Bytes = "feature of ABC-3\n";
    git(target, "switch", "-q", "-c", "feat/abc-3");
    writeFileSync(join(target, "feature3.txt"), feature3Bytes);
    git(target, "add", "--", "feature3.txt");
    git(target, "commit", "-q", "-m", "feat(ABC-3): add feature3.txt");
    const engineerSha3 = git(target, "rev-parse", "HEAD");
    git(target, "switch", "-q", "main");

    const sessionA = { ...base, CLAUDE_PID: String(spawnSync(process.execPath, ["-e", ""]).pid), CLAUDE_CODE_SESSION_ID: "s-a" };
    const sessionB = { ...base, CLAUDE_PID: String(process.pid), CLAUDE_CODE_SESSION_ID: "s-b" };
    const host = (cwd: string, env: NodeJS.ProcessEnv, program: string, ...args: string[]) => {
      const h = spawnSync(process.execPath, [join("tools", "grugops", program), ...args], { cwd, env, encoding: "utf8", timeout: 60_000 });
      expect(h.error, `${program} ${args.join(" ")} did not finish in bounded time`).toBeUndefined();
      return { status: h.status, stdout: h.stdout ?? "", stderr: h.stderr ?? "", all: `${h.stdout ?? ""}${h.stderr ?? ""}` };
    };
    const claimed = host(target, sessionA, "claim.js", "claim", "T1", "--by", "grugops-qe-e2e");
    expect(claimed.status, claimed.all).toBe(0);

    // Session A's agent edits a tracked file of the main checkout and leaves an untracked test file beside it.
    const planted = "committed line\nedited by the agent of session A\n";
    const plantedTest = "test('dead agent', () => {});\n";
    writeFileSync(join(target, "notes.txt"), planted);
    writeFileSync(join(target, "sub.test.js"), plantedTest);
    const stagedBefore = git(target, "ls-files", "--stage");
    const headBefore = git(target, "rev-parse", "HEAD");
    const branchBefore = git(target, "symbolic-ref", "HEAD");

    const swept = host(target, sessionB, "claim.js", "sweep");
    expect(swept.status, swept.all).toBe(0);
    expect(swept.stdout.split("\n"), swept.stdout).toContain("dead T1 (this machine; its process is gone)");
    const salvage = host(target, sessionB, "recover.js", "salvage", "T1", "--by", "grugops-qe-e2e");
    expect(salvage.status, salvage.all).toBe(0);
    const salvageLines = salvage.stdout.split("\n");
    const salvaged = salvageLines.filter((l) => l.startsWith("salvaged T1 "));
    expect(salvaged.length, salvage.stdout).toBe(1);
    const salvagedLine = salvaged[0] as string;
    expect(salvagedLine.endsWith(" main-checkout"), salvage.stdout).toBe(true);
    const warning = salvageLines[salvageLines.indexOf(salvagedLine) + 1] ?? "";
    const step4Body = [salvagedLine, warning, "dead adapter: grugops-qe-e2e", "Nobody verified the edit."].join("\n");
    const step4Note = host(target, sessionB, "note.js", "add", "T1", "--kind", "observation", "--by", "orchestrator", "--confidence", "low", "--body", step4Body);
    expect(step4Note.status, step4Note.all).toBe(0);

    const wf17 = readFileSync(join(REPO_ROOT, "agent-factory", "workflows", "17-task-claim.md"), "utf8").split("\n");
    const { check, line, file } = step6IgnoreRule(wf17);
    const ignored = gitRun(target, check);
    expect([0, 1], ignored.stderr).toContain(ignored.status);
    if (ignored.status === 1) appendFileSync(join(target, ...file.split("/")), `${line}\n`);
    const statusBefore = statusOutsideRecords();

    // The readers over step 6's block, each asserting exactly one match.
    const s6Start = wf17.findIndex((l) => l.startsWith("## Session start"));
    const s6 = wf17.findIndex((l, i) => i > s6Start && l.startsWith("6. "));
    const s7 = wf17.findIndex((l, i) => i > s6 && l.startsWith("7. "));
    expect(s6 > s6Start && s7 > s6, "PREMISE: session start has a step 6 and a step 7").toBe(true);
    const block = wf17.slice(s6, s7);
    const oneBullet = (opening: string): { at: number; text: string } => {
      const hits = block.flatMap((l, i) => (l.startsWith(`   - ${opening}`) ? [i] : []));
      expect(hits.length, `step 6 holds exactly one sub-bullet that opens "${opening}"`).toBe(1);
      return { at: hits[0] as number, text: block[hits[0] as number] as string };
    };
    /** The one distinct span of `text` that `pred` takes; a span repeated word for word counts once. */
    const oneSpan = (text: string, pred: (s: string) => boolean, what: string): string => {
      const hits = [...new Set(codeSpans(text).filter(pred))];
      expect(hits.length, `exactly one distinct span ${what}`).toBe(1);
      return hits[0] as string;
    };
    const oneSentence = (text: string, opening: string): string => {
      const hits = text.split(/(?<=\.) /).filter((s) => s.startsWith(opening));
      expect(hits.length, `exactly one sentence that opens "${opening}"`).toBe(1);
      return hits[0] as string;
    };
    const route = oneBullet("When a ticket has none of these");
    const adapter = oneSpan(route.text, (s) => s === "grugops-architect-design", "naming the Architect's adapter");
    const folderSpan = oneSpan(route.text, (s) => s === "<id>-branch", "naming folder `<id>-branch`");
    const askSpan = oneSpan(route.text, (s) => s.startsWith("find-branch: "), "that opens `find-branch: `");
    // 2026-12-27, plan 51-06 (51 D-23): both fallbacks of a ticket start from `<target>`, the landing branch, which is
    // `main` here: the fixture has no `delivery` setting.
    const landingBranch = "main";
    expect(oneSentence(route.text, "Its worktree starts from")).toBe("Its worktree starts from `<target>`.");
    const answerBullet = block[route.at + 1] ?? "";
    expect(answerBullet.startsWith("   - The Architect "), "the Architect's sub-bullet follows the route sub-bullet").toBe(true);
    const answerSpan = oneSpan(answerBullet, (s) => s === "working-branch: <b>", "`working-branch: <b>`");
    const noneSpan = oneSpan(answerBullet, (s) => s === "working-branch: none", "`working-branch: none`");
    const startBullet = oneBullet("`<start>` is the ticket's working branch.");
    const sourceSentence = oneSentence(startBullet.text, "Without either, it is the branch the newest `working-branch:` note");
    const sourceFolder = oneSpan(sourceSentence, (s) => s.endsWith("-branch"), "naming the answer's folder");
    expect(sourceFolder, "step 6 reads the answer from the folder the Architect writes").toBe(folderSpan);
    oneSentence(startBullet.text, "Use that branch only when the same `rev-parse` check exits `0` for it.");
    const noneStart = oneSentence(startBullet.text, "A task of a ticket starts from `<target>`");
    expect(codeSpans(noneStart), "the `none` start").toContain("none");

    const worktreeSpans = step6Spans(wf17).filter((c) => c.startsWith("worktree: "));
    expect(worktreeSpans.length, "PREMISE: session start step 6 holds exactly one span that opens `worktree: `").toBe(1);
    const worktreeLine = (name: string, branch: string): string => {
      const filled = (worktreeSpans[0] as string).replace("<name>", name).replace("<new-branch>", branch);
      expect(filled).not.toContain("<");
      return filled;
    };
    const firstsOf = (folder: string, opening: string): string[] => {
      const read = host(target, sessionB, "note.js", "read", folder);
      expect(read.status, read.all).toBe(0);
      return firstBodyLinesOf(read.stdout).filter((f) => f.startsWith(opening));
    };
    const fill = (span: string, id: string, task = ""): string => {
      const filled = span.replaceAll("<id>", id).replaceAll("<task>", task);
      expect(filled).not.toContain("<");
      return filled;
    };

    /**
     * The Orchestrator's part and the modelled Architect's part for ticket `id` whose task `task` waits. Returns the
     * branch the newest `working-branch:` note in folder `<id>-branch` names.
     */
    const askArchitect = (id: string, task: string, answer: (sha: string | null) => string, sha: string | null): string => {
      const folder = fill(folderSpan, id);
      expect(existsSync(join(target, ".grugops", "context", folder)), `PREMISE: folder ${folder} does not exist yet`).toBe(false);
      const asked = host(target, sessionB, "note.js", "add", folder, "--kind", "observation", "--by", "orchestrator", "--confidence", "low", "--ref", id, "--body", `${fill(askSpan, id, task)}\nthe task's worktree waits for the Architect's answer`);
      expect(asked.status, asked.all).toBe(0);
      writeFileSync(join(pendingDir, `${folder}.md`), `# subtask ${folder}\nref: .grugops/context/${folder}/\n`);
      const claimA = host(target, sessionB, "claim.js", "claim", folder, "--by", adapter);
      expect(claimA.status, claimA.all).toBe(0);
      expect(claimA.stdout).toBe(`claimed ${folder} by ${adapter}\n`);
      const addedA = gitRun(target, step6WorktreeAdd(wf17, `grugops/work/${folder}-1`, `${folder}-1`, landingBranch));
      expect(addedA.status, addedA.stderr).toBe(0);
      const aNote = host(target, sessionB, "note.js", "add", folder, "--kind", "observation", "--by", "orchestrator", "--confidence", "high", "--ref", id, "--body", `${worktreeLine(`${folder}-1`, `grugops/work/${folder}-1`)}\nthe Architect works there`);
      expect(aNote.status, aNote.all).toBe(0);
      // The Architect's answer, modelled: the branch that holds the ticket's commit, outside `grugops/salvage/`.
      const body = answer(sha);
      const answered = host(target, sessionB, "note.js", "add", folder, "--kind", "observation", "--by", "architect-design", "--confidence", "medium", "--ref", id, "--body", `${body}\nfound by the Architect's search of the notes and git`);
      expect(answered.status, answered.all).toBe(0);
      const doneA = host(target, sessionB, "claim.js", "done", folder);
      expect(doneA.status, doneA.all).toBe(0);
      expect(existsSync(join(target, ".grugops", "queue", "done", `${folder}.md`))).toBe(true);
      const answers = firstsOf(fill(sourceFolder, id), "working-branch: ");
      expect(answers.length, "the answer folder holds the Architect's note").toBeGreaterThanOrEqual(1);
      return (answers.at(-1) as string).slice("working-branch: ".length);
    };
    const branchHolding = (sha: string | null): string => {
      expect(sha).not.toBeNull();
      const holders = git(target, "branch", "--format=%(refname:short)", "--contains", sha as string)
        .split("\n")
        .filter((b) => b !== "" && !b.startsWith("grugops/salvage/"));
      expect(holders, "the Architect's search finds exactly one branch").toEqual(["feat/abc-3"]);
      return answerSpan.replace("<b>", holders[0] as string);
    };

    // T6, the gate of ABC-3: no `worktree:` note, no `grugops/ticket-to-pr-ABC-3` branch, no answer folder.
    const claimT6 = host(target, sessionB, "claim.js", "claim", "T6", "--by", "grugops-qe-e2e");
    expect(claimT6.status, claimT6.all).toBe(0);
    expect(firstsOf("T6", "worktree: "), "PREMISE: T6 has no `worktree:` note").toEqual([]);
    expect(gitRun(target, step6StartCheck(wf17, "ABC-3")).status, "PREMISE: git has no `grugops/ticket-to-pr-ABC-3`").not.toBe(0);
    expect(existsSync(join(target, ".claude", "worktrees", "T6-1")), "no worktree is made for T6 yet").toBe(false);
    const b6 = askArchitect("ABC-3", "T6", branchHolding, engineerSha3);
    expect(b6).toBe("feat/abc-3");
    const startArgs = step6StartCheck(wf17, "ABC-3");
    const checkB6 = gitRun(target, [...startArgs.slice(0, -1), `refs/heads/${b6}`]);
    expect(checkB6.status, `the same rev-parse check passes for ${b6}\n${checkB6.stderr}`).toBe(0);
    const addedT6 = gitRun(target, step6WorktreeAdd(wf17, "grugops/work/T6-1", "T6-1", b6));
    expect(addedT6.status, addedT6.stderr).toBe(0);
    const t6Tree = join(target, ".claude", "worktrees", "T6-1");
    expect(existsSync(join(t6Tree, "feature3.txt")), "T6's worktree lacks the engineer's commit (G-49-5, D-34)").toBe(true);
    expect(readFileSync(join(t6Tree, "feature3.txt"), "utf8")).toBe(feature3Bytes);
    expect(gitRun(t6Tree, ["merge-base", "--is-ancestor", engineerSha3, "HEAD"]).status).toBe(0);
    const t6Note = host(target, sessionB, "note.js", "add", "T6", "--kind", "observation", "--by", "orchestrator", "--confidence", "high", "--ref", "ABC-3", "--body", `${worktreeLine("T6-1", "grugops/work/T6-1")}\nthe gate agent grugops-qe-e2e works there`);
    expect(t6Note.status, t6Note.all).toBe(0);
    expect((firstsOf("T6", "worktree: ").at(-1) as string).split(" ")[2], "T6's newest `worktree:` note names T6's own branch").toBe("grugops/work/T6-1");

    // T8, the gate of ABC-4: no commit names ABC-4, so the answer is `none`, and T8 starts from `<target>`.
    const claimT8 = host(target, sessionB, "claim.js", "claim", "T8", "--by", "grugops-qe-e2e");
    expect(claimT8.status, claimT8.all).toBe(0);
    expect(firstsOf("T8", "worktree: ")).toEqual([]);
    expect(gitRun(target, step6StartCheck(wf17, "ABC-4")).status).not.toBe(0);
    const b8 = askArchitect(
      "ABC-4",
      "T8",
      () => {
        expect(git(target, "log", "--all", "--format=%H", "--grep", "ABC-4"), "no commit names ABC-4").toBe("");
        return noneSpan;
      },
      null,
    );
    expect(b8).toBe("none");
    const addedT8 = gitRun(target, step6WorktreeAdd(wf17, "grugops/work/T8-1", "T8-1", landingBranch));
    expect(addedT8.status, addedT8.stderr).toBe(0);
    const t8Tree = join(target, ".claude", "worktrees", "T8-1");
    expect(existsSync(join(t8Tree, "feature3.txt"))).toBe(false);
    const t8Note = host(target, sessionB, "note.js", "add", "T8", "--kind", "observation", "--by", "orchestrator", "--confidence", "high", "--ref", "ABC-4", "--body", `${worktreeLine("T8-1", "grugops/work/T8-1")}\nthe gate agent grugops-qe-e2e works there`);
    expect(t8Note.status, t8Note.all).toBe(0);

    // Plan 49-22 (D-34): the landing, modelled from Workflow 05 step 8. After a gate records commit (S before it, T after)
    // and with B from `git merge-base main T`, a ticket whose folder `<ID>-branch` holds a `working-branch:` note lands
    // only when the step-8 `git diff --quiet B S` span with the records excluded exits 1. T6's S holds the engineer's
    // change; T8's, started from `<target>` after `working-branch: none`, holds only records.
    const wf05 = readFileSync(join(REPO_ROOT, "agent-factory", "workflows", "05-pr-quality-gate.md"), "utf8").split("\n");
    const changeSpans = step8Spans(wf05, "git diff --quiet B S");
    const changeSentence = step8Sentences(wf05).find((x) => x.includes("`git diff --quiet B S`"));
    const changeFolder = changeSentence === undefined ? undefined : codeSpans(changeSentence).find((c) => c.endsWith("-branch"));
    const landingFirsts = (folder: string): string[] => firstsOf(folder, "Ready for UAT");
    const land = (task: string, tree: string, id: string): number | null => {
      const excludes = step8Excludes(wf05, id);
      const chain = gateRecordsCommit(tree, task, base);
      const diff = gitRun(tree, ["diff", "--name-only", chain.S, chain.T, "--", ...excludes]);
      expect(diff.status, diff.stderr).toBe(0);
      expect(diff.stdout, `${task}'s commits after S change only the gate's records`).toBe("");
      const b = git(tree, "merge-base", "main", chain.T);
      let changeExit: number | null = null;
      if (changeSpans.length === 1 && changeFolder !== undefined && firstsOf(changeFolder.replaceAll("<ID>", id), "working-branch: ").length > 0) {
        const [cmd, ...args] = (changeSpans[0] as string).split(" ").map((w) => (w === "B" ? b : w === "S" ? chain.S : w));
        expect(cmd).toBe("git");
        changeExit = gitRun(tree, [...args, "--", ...excludes]).status;
      }
      if (changeExit === null || changeExit === 1) {
        const body = `Ready for UAT: ${id} landed, S ${chain.S}, target main\nthe landing of ${task}`;
        const noted = host(target, sessionB, "note.js", "add", task, "--kind", "observation", "--by", "qe-e2e", "--confidence", "high", "--ref", id, "--body", body);
        expect(noted.status, noted.all).toBe(0);
      }
      return changeExit;
    };
    const t6Exit = land("T6", t6Tree, "ABC-3");
    const t8Exit = land("T8", t8Tree, "ABC-4");
    // T8's landing note first: without the step-8 change check, the records-only landing would write one.
    expect(landingFirsts("T8"), "T8's records-only landing writes no landing note (D-34)").toEqual([]);
    expect(t8Exit, "S of T8 holds only the gate's records, a missing check").toBe(0);
    expect(t6Exit, "S of T6 carries a change besides the gate's records").toBe(1);
    expect(landingFirsts("T6"), "T6's landing writes its `Ready for UAT` note").toHaveLength(1);

    // D-15: the main checkout's bytes, status, staged entries, HEAD and branch are as before the worktrees.
    expect(readFileSync(join(target, "notes.txt"), "utf8")).toBe(planted);
    expect(readFileSync(join(target, "sub.test.js"), "utf8")).toBe(plantedTest);
    expect(statusOutsideRecords()).toBe(statusBefore);
    const outsideQueue = (stage: string): string => stage.split("\n").filter((l) => !l.split("\t")[1]?.startsWith(".grugops/")).join("\n");
    expect(outsideQueue(git(target, "ls-files", "--stage"))).toBe(outsideQueue(stagedBefore));
    expect(git(target, "rev-parse", "HEAD")).toBe(headBefore);
    expect(git(target, "symbolic-ref", "HEAD")).toBe(branchBefore);
  }, 180_000);

  // 2026-12-19, plan 49-24 (G-49-5, WR-03, D-34): under `delivery.flow: pr`, the default, the pull request's head is the
  // ticket's first branch. After a main-checkout salvage, D-32 starts every new agent in a fresh worktree on a new
  // branch, and plan 49-23 commits each agent's records through that worktree. Workflow 05 step 8 now pushes the
  // landing's tip T with `git push <remote> HEAD:<branch>` to the ticket's first branch, a fast-forward that never forces,
  // so the pull request carries every later agent's commits and records. A bare repository stands for the git host.
  // Every program is an installed copy under tools/grugops/, run with its working directory in a mkTmp fixture.
  it("under flow:pr after a main-checkout salvage, the landing pushes T to the ticket's pull-request branch, and target holds the change, the gate's note and the landing note (G-49-5, WR-03, D-34)", () => {
    const target = mkTmp();
    const home = mkTmp();
    const bare = mkTmp();
    const base = hostBaseEnv();
    const git = (cwd: string, ...args: string[]): string => {
      const g = spawnSync("git", args, { cwd, env: base, encoding: "utf8", timeout: 30_000 });
      expect(g.status, `git ${args.join(" ")}\n${g.stderr}`).toBe(0);
      return g.stdout.trim();
    };
    const gitRun = (cwd: string, args: string[]) => spawnSync("git", args, { cwd, env: base, encoding: "utf8", timeout: 30_000 });
    git(bare, "init", "-q", "--bare", "-b", "main", ".");
    git(target, "init", "-q", "-b", "main", ".");
    writeFileSync(join(target, "notes.txt"), "committed line\n");
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "fixture base");
    const r = runInstall(target, home, "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    mkdirSync(join(target, ".grugops", "queue", "pending"), { recursive: true });
    for (const t of ["T1", "T3", "T4"]) writeFileSync(join(target, ".grugops", "queue", "pending", `${t}.md`), `# subtask ${t}\nref: .grugops/context/${t}/\n`);
    git(target, "add", "-A");
    git(target, "commit", "-q", "-m", "install and three pending subtasks");
    git(target, "remote", "add", "origin", bare);
    git(target, "push", "-q", "-u", "origin", "main");

    // The engineer of ABC-2, before the salvage: one commit on the ticket's branch, pushed as the pull request's head.
    const prBranch = "grugops/ticket-to-pr-ABC-2";
    const featureBytes = "feature of ABC-2\n";
    git(target, "switch", "-q", "-c", prBranch);
    writeFileSync(join(target, "feature.txt"), featureBytes);
    git(target, "add", "--", "feature.txt");
    git(target, "commit", "-q", "-m", "feat(ABC-2): add feature.txt");
    const engineerSha = git(target, "rev-parse", "HEAD");
    git(target, "push", "-q", "-u", "origin", prBranch);
    git(target, "switch", "-q", "main");
    expect(git(bare, "rev-parse", prBranch), "PREMISE: the remote ticket branch is at the engineer's commit").toBe(engineerSha);

    const sessionA = { ...base, CLAUDE_PID: String(spawnSync(process.execPath, ["-e", ""]).pid), CLAUDE_CODE_SESSION_ID: "s-a" };
    const sessionB = { ...base, CLAUDE_PID: String(process.pid), CLAUDE_CODE_SESSION_ID: "s-b" };
    const host = (cwd: string, env: NodeJS.ProcessEnv, program: string, ...args: string[]) => {
      const h = spawnSync(process.execPath, [join("tools", "grugops", program), ...args], { cwd, env, encoding: "utf8", timeout: 60_000 });
      expect(h.error, `${program} ${args.join(" ")} did not finish in bounded time`).toBeUndefined();
      return { status: h.status, stdout: h.stdout ?? "", stderr: h.stderr ?? "", all: `${h.stdout ?? ""}${h.stderr ?? ""}` };
    };
    const claimed = host(target, sessionA, "claim.js", "claim", "T1", "--by", "grugops-qe-e2e");
    expect(claimed.status, claimed.all).toBe(0);

    // Session A's agent edits a tracked file of the main checkout and leaves an untracked test file beside it.
    const planted = "committed line\nedited by the agent of session A\n";
    const plantedTest = "test('dead agent', () => {});\n";
    writeFileSync(join(target, "notes.txt"), planted);
    writeFileSync(join(target, "sub.test.js"), plantedTest);
    const headBefore = git(target, "rev-parse", "HEAD");
    const branchBefore = git(target, "symbolic-ref", "HEAD");

    const swept = host(target, sessionB, "claim.js", "sweep");
    expect(swept.status, swept.all).toBe(0);
    expect(swept.stdout.split("\n"), swept.stdout).toContain("dead T1 (this machine; its process is gone)");
    const salvage = host(target, sessionB, "recover.js", "salvage", "T1", "--by", "grugops-qe-e2e");
    expect(salvage.status, salvage.all).toBe(0);
    const salvageLines = salvage.stdout.split("\n");
    const salvaged = salvageLines.filter((l) => l.startsWith("salvaged T1 "));
    expect(salvaged.length, salvage.stdout).toBe(1);
    const salvagedLine = salvaged[0] as string;
    expect(salvagedLine.endsWith(" main-checkout"), salvage.stdout).toBe(true);
    const warning = salvageLines[salvageLines.indexOf(salvagedLine) + 1] ?? "";
    const step4Body = [salvagedLine, warning, "dead adapter: grugops-qe-e2e", "Nobody verified the edit."].join("\n");
    const step4Note = host(target, sessionB, "note.js", "add", "T1", "--kind", "observation", "--by", "orchestrator", "--confidence", "low", "--body", step4Body);
    expect(step4Note.status, step4Note.all).toBe(0);

    // Step 6's ignore rule, as the D-32 case applies it, so the worktrees never show in the main checkout's status.
    const wf17 = readFileSync(join(REPO_ROOT, "agent-factory", "workflows", "17-task-claim.md"), "utf8").split("\n");
    const { check, line, file } = step6IgnoreRule(wf17);
    const ignored = gitRun(target, check);
    expect([0, 1], ignored.stderr).toContain(ignored.status);
    if (ignored.status === 1) appendFileSync(join(target, ...file.split("/")), `${line}\n`);
    const worktreeSpans = step6Spans(wf17).filter((c) => c.startsWith("worktree: "));
    expect(worktreeSpans.length, "PREMISE: session start step 6 holds exactly one span that opens `worktree: `").toBe(1);
    const worktreeLine = (name: string, branch: string): string => {
      const filled = (worktreeSpans[0] as string).replace("<name>", name).replace("<new-branch>", branch);
      expect(filled).not.toContain("<");
      return filled;
    };
    const firstsOf = (folder: string, opening: string): string[] => {
      const read = host(target, sessionB, "note.js", "read", folder);
      expect(read.status, read.all).toBe(0);
      return firstBodyLinesOf(read.stdout).filter((f) => f.startsWith(opening));
    };
    /** Adds an `observation` note to `folder` from the main checkout, and returns its id. */
    const noteId = (folder: string, by: string, body: string): string => {
      const added = host(target, sessionB, "note.js", "add", folder, "--kind", "observation", "--by", by, "--confidence", "high", "--ref", "ABC-2", "--body", body);
      expect(added.status, added.all).toBe(0);
      const m = new RegExp(`^noted ${folder} (\\S+)$`, "m").exec(added.stdout);
      expect(m, added.all).not.toBeNull();
      return (m as RegExpExecArray)[1] as string;
    };

    // Workflow 17 `## Commit` (plan 49-23, WR-03, D-34): the route spans, one of each, run for any worktree.
    const commitAt = wf17.findIndex((l) => l.startsWith("## Commit"));
    expect(commitAt, "PREMISE: Workflow 17 has a `## Commit` section").toBeGreaterThanOrEqual(0);
    const commitEnd = wf17.findIndex((l, i) => i > commitAt && l.startsWith("## "));
    const commitText = wf17.slice(commitAt + 1, commitEnd === -1 ? undefined : commitEnd).join("\n");
    const routeSpans = codeSpans(commitText).filter((c) => c.startsWith("git -C <worktree> "));
    const routeSpan = (opening: string): string => {
      const hits = routeSpans.filter((c) => c.startsWith(`git -C <worktree> ${opening}`));
      expect(hits.length, `\`## Commit\` holds exactly one \`git -C <worktree> ${opening}\` span`).toBe(1);
      return hits[0] as string;
    };
    const [rmSpan, addSpan, quietSpan, commitSpan] = ["rm -q --", "add -- .grugops", "diff --cached --quiet", "commit"].map(routeSpan);
    /** Copies `task`'s records into the worktree `name` and commits them there, per Workflow 17 `## Commit`. */
    const commitThrough = (task: string, name: string): void => {
      const rel = `.claude/worktrees/${name}`;
      const tree = join(target, ...rel.split("/"));
      const route = (span: string, extra: string[] = [], path = "") => {
        const filled = span.replace("<worktree>", rel).replace("<path>", path);
        expect(filled).not.toContain("<");
        const [cmd, ...args] = filled.split(" ");
        expect(cmd).toBe("git");
        return gitRun(target, [...args, ...extra]);
      };
      const folder = `.grugops/context/${task}`;
      cpSync(join(target, ...folder.split("/")), join(tree, ...folder.split("/")), { recursive: true });
      const found = [`pending/${task}.md`, `claimed/${task}/${task}.md`, `done/${task}.md`]
        .map((q) => `.grugops/queue/${q}`)
        .filter((q) => existsSync(join(target, ...q.split("/"))));
      expect(found.length, `one queue file of ${task} in the main checkout`).toBe(1);
      const queueFile = found[0] as string;
      mkdirSync(dirname(join(tree, ...queueFile.split("/"))), { recursive: true });
      cpSync(join(target, ...queueFile.split("/")), join(tree, ...queueFile.split("/")));
      for (const stale of git(tree, "ls-files", ".grugops/queue").split("\n").filter((l) => l.endsWith(`/${task}.md`) && l !== queueFile)) {
        const removed = route(rmSpan, [], stale);
        expect(removed.status, removed.stderr).toBe(0);
      }
      const added = route(addSpan);
      expect(added.status, added.stderr).toBe(0);
      expect(route(quietSpan).status, `${task}'s copied records are staged in ${rel}`).toBe(1);
      const committed = route(commitSpan, ["-q", "-m", `chore(queue): record ${task} notes`]);
      expect(committed.status, committed.stderr).toBe(0);
    };

    // T3, the gate of ABC-2: step 6 starts its worktree from the ticket's branch. Its notes are written from the main
    // checkout, then committed through its worktree.
    const claimT3 = host(target, sessionB, "claim.js", "claim", "T3", "--by", "grugops-qe-e2e");
    expect(claimT3.status, claimT3.all).toBe(0);
    expect(gitRun(target, step6StartCheck(wf17, "ABC-2")).status, "git has the ticket's branch").toBe(0);
    const addedT3 = gitRun(target, step6WorktreeAdd(wf17, "grugops/work/T3-1", "T3-1", prBranch));
    expect(addedT3.status, addedT3.stderr).toBe(0);
    noteId("T3", "orchestrator", `${worktreeLine("T3-1", "grugops/work/T3-1")}\nthe gate agent grugops-qe-e2e works there`);
    const gateNote = noteId("T3", "qe-e2e", `gate result for ABC-2: READY_FOR_HUMAN_REVIEW, S ${engineerSha}`);
    const doneT3 = host(target, sessionB, "claim.js", "done", "T3");
    expect(doneT3.status, doneT3.all).toBe(0);
    commitThrough("T3", "T3-1");

    // T4, the landing of ABC-2: the newest `worktree:` note of ABC-2's tasks names T3's branch, so step 6 starts T4's
    // worktree there, and that worktree holds the gate's note.
    const claimT4 = host(target, sessionB, "claim.js", "claim", "T4", "--by", "grugops-qe-e2e");
    expect(claimT4.status, claimT4.all).toBe(0);
    const newest = (firstsOf("T3", "worktree: ").at(-1) as string).split(" ")[2] as string;
    expect(newest, "the newest `worktree:` note of ABC-2 names T3's branch").toBe("grugops/work/T3-1");
    const addedT4 = gitRun(target, step6WorktreeAdd(wf17, "grugops/work/T4-1", "T4-1", newest));
    expect(addedT4.status, addedT4.stderr).toBe(0);
    const t4Tree = join(target, ".claude", "worktrees", "T4-1");
    noteId("T4", "orchestrator", `${worktreeLine("T4-1", "grugops/work/T4-1")}\nthe landing agent grugops-qe-e2e works there`);

    // The landing's checks, read from Workflow 05 step 8 and its landing-records paragraph, run in T4's worktree.
    const wf05 = readFileSync(join(REPO_ROOT, "agent-factory", "workflows", "05-pr-quality-gate.md"), "utf8").split("\n");
    const landingRecords = wf05.find((l) => l.startsWith("   **The landing records.**"));
    expect(landingRecords, "PREMISE: Workflow 05 lost its landing-records paragraph").toBeDefined();
    const recordSpans = codeSpans(landingRecords as string);
    const oneSpan = (opening: string): string => {
      const hits = [...new Set(recordSpans.filter((c) => c.startsWith(opening)))];
      expect(hits.length, `the landing records hold exactly one span that opens "${opening}"`).toBe(1);
      return hits[0] as string;
    };
    const runSpan = (span: string, fill: Record<string, string>, cwd: string) => {
      let filled = span;
      for (const [k, v] of Object.entries(fill)) filled = filled.replaceAll(k, v);
      expect(filled).not.toContain("<");
      const [cmd, ...args] = filled.split(" ").map((w) => w.replace(/^'(.*)'$/, "$1").replace(/='(.*)'$/, "=$1"));
      expect(cmd).toBe("git");
      return gitRun(cwd, args);
    };
    const noteCheck = runSpan(oneSpan("git log -1 --format=%h -- "), { "<folder>": "T3", "<id>": gateNote }, t4Tree);
    expect(noteCheck.status, noteCheck.stderr).toBe(0);
    expect(noteCheck.stdout.trim(), "the note check finds the gate's note in T4's worktree").toMatch(/^[0-9a-f]{7,}$/);
    const excludes = step8Excludes(wf05, "ABC-2");
    const tipBefore = git(t4Tree, "rev-parse", "HEAD");
    const diff = gitRun(t4Tree, ["diff", "--name-only", engineerSha, tipBefore, "--", ...excludes]);
    expect(diff.status, diff.stderr).toBe(0);
    expect(diff.stdout, "the commits after S change only the gate's records").toBe("");
    const cherrySpans = step8Spans(wf05, "git cherry T ");
    expect(cherrySpans.length, "PREMISE: step 8 holds the `git cherry T` check").toBe(1);
    for (const b of ["grugops/work/T3-1", "grugops/work/T4-1", prBranch]) {
      const [cmd, ...args] = (cherrySpans[0] as string).split(" ").map((w) => (w === "T" ? tipBefore : w === "<b>" ? b : w));
      expect(cmd).toBe("git");
      const cherry = gitRun(t4Tree, args);
      expect(cherry.status, cherry.stderr).toBe(0);
      expect(cherry.stdout.split("\n").filter((l) => l.startsWith("+")), `S holds every commit of ${b}`).toEqual([]);
    }

    // The landing records: the note and `done` from the main checkout, then the landing's own copy into its worktree.
    const landingNote = noteId("T4", "qe-e2e", `Ready for UAT: ABC-2 landed, S ${engineerSha}, target main, merge_style squash\nthe landing of T4`);
    const doneT4 = host(target, sessionB, "claim.js", "done", "T4");
    expect(doneT4.status, doneT4.all).toBe(0);
    commitThrough("T4", "T4-1");
    const T = git(t4Tree, "rev-parse", "HEAD");
    expect(git(t4Tree, "rev-parse", "--abbrev-ref", "HEAD")).toBe("grugops/work/T4-1");

    // The push: the remote `target` tracks, then the push span filled with it and the ticket's first branch, per step 8.
    const remote = runSpan(oneSpan("git for-each-ref --format="), { "<target>": "main" }, t4Tree);
    expect(remote.status, remote.stderr).toBe(0);
    expect(remote.stdout.trim(), "`main` tracks `origin`").toBe("origin");
    const firstBranch = step8Sentences(wf05).find((x) => x.startsWith("It is `grugops/ticket-to-pr-"));
    expect(firstBranch, "PREMISE: step 8 names the ticket's first branch").toBeDefined();
    const branch = (codeSpans(firstBranch as string)[0] as string).replaceAll("<ID>", "ABC-2");
    expect(branch).toBe(prBranch);
    const pushSpans = [...new Set(recordSpans.filter((c) => c.startsWith("git push ")))];
    expect(pushSpans.length, "the landing records hold exactly one `git push` span").toBe(1);
    expect(pushSpans[0], "the landing never force-pushes").not.toMatch(/--force|-f\b|\+/);
    const pushed = runSpan(pushSpans[0] as string, { "<remote>": "origin", "<branch>": branch }, t4Tree);
    expect(pushed.status, pushed.stderr).toBe(0);

    // The host's merge of the pull request, modelled as a fast-forward of the bare `main`. This stands for a human's merge
    // on the git host under `delivery.merger: human`; no agent writes `target`.
    expect(gitRun(bare, ["merge-base", "--is-ancestor", "main", prBranch]).status, "the pull request fast-forwards `main`").toBe(0);
    git(bare, "update-ref", "refs/heads/main", git(bare, "rev-parse", prBranch));
    for (const path of ["feature.txt", `.grugops/context/T3/notes/${gateNote}.md`, `.grugops/context/T4/notes/${landingNote}.md`]) {
      expect(git(bare, "log", "-1", "--format=%h", "main", "--", path), `the remote \`main\` holds ${path}`).toMatch(/^[0-9a-f]{7,}$/);
    }
    expect(git(bare, "rev-parse", "main"), "the pull request's head was T, so the merge landed T (WR-03)").toBe(T);

    // D-15: the main checkout's HEAD, branch and planted bytes are as before; it never moved.
    expect(readFileSync(join(target, "notes.txt"), "utf8")).toBe(planted);
    expect(readFileSync(join(target, "sub.test.js"), "utf8")).toBe(plantedTest);
    expect(git(target, "rev-parse", "HEAD")).toBe(headBefore);
    expect(git(target, "symbolic-ref", "HEAD")).toBe(branchBefore);
  }, 180_000);

  // 2026-12-19, plan 49-24 (G-49-5, D-34): under `delivery.flow: local-main`, step 8 writes the landing records and then
  // switches to `target`. In a linked worktree, git refuses that switch while another worktree has `target` checked out
  // (checked with git 2.53.0 on 2026-12-19), so the records would say `Ready for UAT` for a change that never merged.
  // Step 8 now counts that state as a missing check, read with `git worktree list --porcelain`. The control fixture has
  // the main checkout on another branch, which is a human's state, not an agent's step.
  it("under local-main, a landing while another worktree has target checked out is a missing check and records no landing (G-49-5, D-34)", () => {
    const base = hostBaseEnv();
    const gitRun = (cwd: string, args: string[]) => spawnSync("git", args, { cwd, env: base, encoding: "utf8", timeout: 30_000 });
    const git = (cwd: string, ...args: string[]): string => {
      const g = gitRun(cwd, args);
      expect(g.status, `git ${args.join(" ")}\n${g.stderr}`).toBe(0);
      return g.stdout.trim();
    };
    const wf17 = readFileSync(join(REPO_ROOT, "agent-factory", "workflows", "17-task-claim.md"), "utf8").split("\n");
    const wf05 = readFileSync(join(REPO_ROOT, "agent-factory", "workflows", "05-pr-quality-gate.md"), "utf8").split("\n");
    // The step-8 sentence that holds the porcelain span, and the line span after it, `<target>` filled. Absent when the
    // kit lost the check, so the modelled landing lands without it and fails on its landing note.
    const porcelain = step8Sentences(wf05).filter((x) => x.includes("`git worktree list --porcelain`"));
    expect(porcelain.length, "step 8 holds at most one sentence with the porcelain span").toBeLessThanOrEqual(1);
    const checkSpans = porcelain.length === 1 ? codeSpans(porcelain[0] as string) : [];
    const lineSpan = checkSpans.find((c) => c.startsWith("branch refs/heads/"));
    /** A fixture with the kit installed and one worktree made by step 6; `side` puts the main checkout on another branch first. */
    const fixture = (side: boolean): { target: string; tree: string } => {
      const target = mkTmp();
      git(target, "init", "-q", "-b", "main", ".");
      writeFileSync(join(target, "notes.txt"), "committed line\n");
      git(target, "add", "-A");
      git(target, "commit", "-q", "-m", "fixture base");
      const r = runInstall(target, mkTmp(), "--claude");
      expect(r.status, r.stdout + r.stderr).toBe(0);
      if (side) git(target, "switch", "-q", "-c", "side");
      const added = gitRun(target, step6WorktreeAdd(wf17, "grugops/work/T5-1", "T5-1", "HEAD"));
      expect(added.status, added.stderr).toBe(0);
      return { target, tree: join(target, ".claude", "worktrees", "T5-1") };
    };
    /** Step 8's check, run in the landing's worktree: true when the porcelain output holds the line for `main`. */
    const targetCheckedOut = (tree: string): boolean => {
      if (lineSpan === undefined) return false;
      const out = gitRun(tree, ["worktree", "list", "--porcelain"]);
      expect(out.status, out.stderr).toBe(0);
      return out.stdout.split("\n").includes(lineSpan.replace("<target>", "main"));
    };

    // The main checkout has `main` checked out: the check is missing, and git refuses the switch the landing needs.
    const held = fixture(false);
    const host = (cwd: string, program: string, ...args: string[]) => {
      const h = spawnSync(process.execPath, [join("tools", "grugops", program), ...args], { cwd, env: base, encoding: "utf8", timeout: 60_000 });
      expect(h.error, `${program} ${args.join(" ")} did not finish in bounded time`).toBeUndefined();
      return { status: h.status, stdout: h.stdout ?? "", all: `${h.stdout ?? ""}${h.stderr ?? ""}` };
    };
    const worktreeNote = host(held.target, "note.js", "add", "T5", "--kind", "observation", "--by", "orchestrator", "--confidence", "high", "--ref", "ABC-5", "--body", "worktree: T5-1 grugops/work/T5-1\nthe landing agent works there");
    expect(worktreeNote.status, worktreeNote.all).toBe(0);
    const heldCheck = targetCheckedOut(held.tree);
    // The modelled landing writes its landing note only when no check is missing.
    if (!heldCheck) {
      const landed = host(held.target, "note.js", "add", "T5", "--kind", "observation", "--by", "qe-e2e", "--confidence", "high", "--ref", "ABC-5", "--body", "Ready for UAT: ABC-5 landed, target main\nthe landing of T5");
      expect(landed.status, landed.all).toBe(0);
    }
    const read = host(held.target, "note.js", "read", "T5");
    expect(read.status, read.all).toBe(0);
    expect(firstBodyLinesOf(read.stdout).filter((f) => f.startsWith("Ready for UAT")), "the landing records no `Ready for UAT` (D-34)").toEqual([]);
    expect(heldCheck, "step 8's porcelain check finds `main` checked out in another worktree").toBe(true);
    const refused = gitRun(held.tree, ["switch", "main"]);
    expect(refused.status, "git refuses the switch to `main` in the landing's worktree").not.toBe(0);
    // git names the worktree by its long path in forward slashes: realTargetPath's spelling (Phase 50, W50-T005).
    expect(refused.stderr, refused.stderr).toContain(realTargetPath(held.target) ?? held.target);

    // Control: the main checkout is on `side` before the worktree is made. The check holds, and git allows the switch.
    const free = fixture(true);
    expect(targetCheckedOut(free.tree), "no worktree has `main` checked out").toBe(false);
    expect(lineSpan, "PREMISE: step 8 names the line it looks for").toBeDefined();
    const switched = gitRun(free.tree, ["switch", "-q", "main"]);
    expect(switched.status, switched.stderr).toBe(0);
  }, 180_000);

  // W50-T079 (Phase 50, D-05): run-bounded.js refuses --stop-left on Windows by design ("run-bounded looks for nothing left
  // running" there, run-bounded.ts leftMode), so the case cannot run on win32. The !== "linux" part is not Windows-only.
  it.skipIf(process.platform !== "linux")("the installed run-bounded.js, off the scope route, reports a leftover with a handle, leaves it running, and --stop-left stops it (WR-09, D-25)", async () => {
    const target = mkTmp();
    expect(spawnSync("git", ["init", "-q", target], { encoding: "utf8" }).status).toBe(0);
    const r = runInstall(target, mkTmp(), "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const bounded = join(target, ...BOUNDED_REL.split("/"));
    const pidFile = join(mkTmp(), "child.pid");
    // An empty folder as PATH, so no systemd-run is found; Node and the command are given by full path.
    const env = { ...process.env, PATH: mkTmp(), PID_FILE: pidFile };
    const leave =
      "const { spawn } = require('node:child_process');" +
      "const c = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });" +
      "require('node:fs').writeFileSync(process.env.PID_FILE, String(c.pid)); process.exit(3);";
    const run = spawnSync(process.execPath, [bounded, "--", process.execPath, "-e", leave], { cwd: target, env, encoding: "utf8", timeout: 60_000 });
    expect(existsSync(pidFile), "PREMISE: the command started its child and wrote its pid").toBe(true);
    const pid = Number(readFileSync(pidFile, "utf8"));
    made.push({ pid, start: startOf(pid) });
    expect(run.error).toBeUndefined();
    expect(run.status, run.stderr).toBe(3);
    const out = run.stderr.split("\n").filter((l) => l !== "");
    expect(out.at(-1)).toBe("run-bounded: finished with exit 3");
    const m = new RegExp(`^run-bounded: left running: 1 process \\(pid ${pid} [^)]+\\); no limit applies to them now; handle (group-\\S+)$`).exec(out.at(-2) ?? "");
    expect(m, run.stderr).not.toBeNull();
    expect(alive(pid), "the run stops nothing it reports").toBe(true);

    const handle = (m as RegExpExecArray)[1] as string;
    const stopped = spawnSync(process.execPath, [bounded, "--stop-left", handle], { cwd: target, env, encoding: "utf8", timeout: 60_000 });
    expect(stopped.status, stopped.stderr).toBe(0);
    expect(stopped.stdout).toBe(`stopped ${handle} (1 process)\n`);
    const until = Date.now() + 3000;
    while (alive(pid) && Date.now() < until) await new Promise((res) => setTimeout(res, 50));
    expect(alive(pid), `child ${pid} still runs 3 s after --stop-left`).toBe(false);
  }, 180_000);
});

// ── the closing notes name the settings file (plan 49-07, 2026-12-17, TIDY-01) ─────────────────────────────────────
// Every install ends by naming the one settings file and the field reference, with the kit root the marker records, so
// the path is the one the host's own route leads to. The no-kit-root wording is held in install/kit-route.test.ts, case 1
// (a run whose install record cannot be written), which already stages that run.
describe("the closing notes name the settings file and its field reference (TIDY-01)", () => {
  const kitRootOf = (home: string): string => pathText(join(home, "agent-factory"));
  const settingsLine = (kitRoot: string): string =>
    `  Settings: edit .grugops/factory.config.json; every field is described in ${kitRoot}/config/factory.config.md (replaced on each update, so do not edit it).`;
  /** Every settings line of the notes block, and the notes' own order around it. */
  function settingsLines(stdout: string): string[] {
    const notes = stdout.slice(stdout.indexOf("\n-- notes --\n"));
    const at = notes.indexOf("  Settings: ");
    if (at >= 0) expect(at, "the settings line follows the safety lines").toBeGreaterThan(notes.indexOf("only a named human approves a production deploy."));
    return stdout.split("\n").filter((l) => l.trimStart().startsWith("Settings: "));
  }

  it("a normal install prints the settings file and the field reference under the recorded kit root, and both files are there", () => {
    const target = makeFixture();
    const home = mkTmp();
    const r = runInstall(target, home, "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(readMarkerObject(target).kitRoot).toBe(kitRootOf(home));
    expect(settingsLines(r.stdout)).toEqual([settingsLine(kitRootOf(home))]);
    expect(existsSync(join(target, ".grugops", "factory.config.json"))).toBe(true);
    expect(existsSync(join(home, "agent-factory", "config", "factory.config.md"))).toBe(true);
  });

  it("a DRY_RUN prints the same line, for the kit root a real run would record", () => {
    const target = makeFixture();
    const home = mkTmp();
    const r = runInstall(target, home, "--claude", "--dry-run");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(existsSync(join(target, ".grugops", "install.json")), "premise: nothing was written").toBe(false);
    expect(settingsLines(r.stdout)).toEqual([settingsLine(kitRootOf(home))]);
  });

  it("a re-install that kept the previous kit root prints that kit root, not this run's", () => {
    const target = makeFixture();
    const first = mkTmp();
    const second = mkTmp();
    expect(runInstall(target, first, "--claude").status).toBe(0);
    const r = runInstall(target, second, "--codex");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(readMarkerObject(target).kitRoot, "premise: the previous kit root was kept").toBe(kitRootOf(first));
    expect(settingsLines(r.stdout)).toEqual([settingsLine(kitRootOf(first))]);
  });

  it("a kit home path with a space and letters outside ASCII prints unchanged", () => {
    const target = makeFixture();
    const home = join(mkTmp(), "kit home \u00f5\u00fc");
    const r = runInstall(target, home, "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(settingsLines(r.stdout)).toEqual([settingsLine(kitRootOf(home))]);
  });

  // W50-T080 (Phase 50, D-05): Windows file names cannot hold a character below 0x20 (Win32 file naming rules), so a kit
  // home whose name carries ESC cannot be made there.
  it.skipIf(process.platform === "win32")("an escape character in the kit home path is taken out of the line (win32 file names cannot hold one)", () => {
    const target = makeFixture();
    const home = join(mkTmp(), "kit\u001b[31mhome");
    const r = runInstall(target, home, "--claude");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(settingsLines(r.stdout)).toEqual([settingsLine(kitRootOf(home).replace("\u001b", ""))]);
  });
});

// ── agent selection (phase 34.1, D-03, D-04; plan 34.1-06) ─────────────────────────────────────────────────────────
// With no agent flag, `--yes` (or no terminal) chooses the agents recorded in the target's marker, else the agents
// detected in it, else refuses with exit 1 before the banner and before any write, naming every per-agent flag. The
// flags are derived from the registry (HOST_TOOLS.map(agentFlag)), never typed. Every flag-less run goes through
// runUnattended, the one install.js spawn here that names no agent on purpose.
describe("agent selection (D-03)", () => {
  const FLAGS = HOST_TOOLS.map(agentFlag);
  const hostOf = (id: string): (typeof HOST_TOOLS)[number] => {
    const h = HOST_TOOLS.find((t) => t.id === id);
    if (h === undefined) throw new Error(`no registry row ${id}`);
    return h;
  };
  const nameOf = (id: string): string => hostOf(id).name;
  const flagOf = (id: string): string => agentFlag(hostOf(id));
  const agentsLine = (stdout: string): string => stdout.split("\n").find((l) => l.startsWith("agents: ")) ?? "(no agents: line)";
  const recordedAgents = (t: string): unknown => readMarkerObject(t).agents;
  const runUnattended = (target: string, home: string) =>
    // agent-flag-census: the D-03 selection cases run install.js with no agent flag on purpose, to drive the unattended chain
    spawnBin(INSTALL_JS, ["--yes", "--target", target], target, home, { timeoutMs: 120_000 });

  it("(a) --yes with no agent flag into an empty target exits 1, names every agent flag, and writes nothing in the target or the kit home", () => {
    const target = mkTmp();
    const home = join(mkTmp(), "kit-home");
    expect(FLAGS).toHaveLength(HOST_TOOL_COUNT);
    const r = runUnattended(target, home);
    expect(`exit ${r.status}`, r.stdout + r.stderr).toBe("exit 1");
    for (const f of FLAGS) expect(r.stderr, `the refusal does not name ${f}`).toContain(f);
    expect(r.stderr).toContain(`none is recorded in ${MARKER_REL}`);
    expect(r.stdout, "the refusal comes before the run banner").toBe("");
    expect(readdirSync(target), "the empty target was written to").toEqual([]);
    expect(existsSync(home), "a kit home that did not exist was created").toBe(false);
  }, 120_000);

  it("(b) an install with --codex, then --yes with no flag: the recorded agent is chosen and stays recorded", () => {
    const target = mkTmp();
    const home = mkTmp();
    const first = runInstall(target, home, flagOf("codex"));
    expect(first.status, first.stdout + first.stderr).toBe(0);
    expect(agentsLine(first.stdout)).toBe(`agents: ${nameOf("codex")} (named by flag)`);
    expect(recordedAgents(target)).toEqual(["codex"]);
    const again = runUnattended(target, home);
    expect(again.status, again.stdout + again.stderr).toBe(0);
    expect(agentsLine(again.stdout)).toBe(`agents: ${nameOf("codex")} (recorded in ${MARKER_REL})`);
    expect(recordedAgents(target)).toEqual(["codex"]);
  }, 240_000);

  it("(c) recorded [claude], then --codex: install only adds, the record is [claude, codex] (D-04)", () => {
    const target = mkTmp();
    const home = mkTmp();
    const first = runInstall(target, home, flagOf("claude"));
    expect(first.status, first.stdout + first.stderr).toBe(0);
    expect(recordedAgents(target)).toEqual(["claude"]);
    const second = runInstall(target, home, flagOf("codex"));
    expect(second.status, second.stdout + second.stderr).toBe(0);
    expect(agentsLine(second.stdout)).toBe(`agents: ${nameOf("codex")} (named by flag)`);
    expect(recordedAgents(target)).toEqual(["claude", "codex"]);
  }, 240_000);

  // D-23: a marker written before this phase (a usable ledger, no `agents` field) counts as the hosts of
  // LEGACY_ADAPTER_KINDS; its gemini ledger entry (and the .gemini/ it planted) selects nothing. The fixture has the
  // shape a pre-release install left: entries of the legacy agents only, plus the unowned gemini entry. (Plan 34.1-30,
  // D-31, IN-26: install records again every owner of a held ledger entry, so a ledger holding Codex CLI, Antigravity
  // CLI or OpenCode files, which no pre-release install wrote, would record them too.)
  it("(d) a legacy marker with a gemini entry: --yes chooses Claude Code, Copilot and Pi, records them, and not Antigravity", () => {
    const target = mkTmp();
    const home = mkTmp();
    const legacy = HOST_TOOLS.filter((h) => LEGACY_ADAPTER_KINDS.includes(h.adapter));
    expect(legacy.map((h) => h.id)).toEqual(["claude", "copilot", "pi"]);
    const first = runInstall(target, home, ...legacy.map((h) => agentFlag(h)));
    expect(first.status, first.stdout + first.stderr).toBe(0);
    withoutAgentsField(target);
    plantLegacyGemini(target, "merged");
    expect(existsSync(join(target, ".gemini")), "PREMISE: the legacy Gemini wiring is in the target").toBe(true);
    const ledger = markerLedger(target);
    expect(ledger.some((e) => e.kind === "gemini"), "PREMISE: the ledger records the legacy gemini entry").toBe(true);
    const foreign = ledger.filter((e) => entryOwners(e).some((id) => !legacy.some((h) => h.id === id)));
    expect(foreign.map((e) => `${e.path}#${e.kind}`), "PREMISE: no ledger entry is owned by an agent no pre-release install wrote for").toEqual([]);
    const r = runUnattended(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const reason = `installed before this release (${legacy[0].shortName}, ${legacy[1].shortName} and ${legacy[2].shortName}; see "Which agents an unattended install is for" in install/README.md)`;
    expect(agentsLine(r.stdout)).toBe(`agents: ${legacy.map((h) => `${h.name} (${reason})`).join(", ")}`);
    expect(recordedAgents(target)).toEqual(legacy.map((h) => h.id));
    expect(recordedAgents(target)).not.toContain("antigravity");
  }, 240_000);

  // D-23: a v2.1.0 marker kept no install ledger, so it reads unbound and the selection falls to detection.
  it("(e) a v2.1.0-shaped marker with no ledger in a target holding .claude and .gemini: claude and antigravity by detection", () => {
    const target = mkTmp();
    const home = mkTmp();
    mkdirSync(join(target, ".claude"));
    mkdirSync(join(target, ".gemini"));
    mkdirSync(join(target, ".grugops"));
    const v210 = { kitVersion: "2.1.0", grugopsHome: canonicalPath(home), kitRoot: `${canonicalPath(home)}/agent-factory`, installMode: "copy", target: realTargetPath(target) };
    writeFileSync(join(target, ...MARKER_REL.split("/")), JSON.stringify(v210, null, 2) + "\n");
    const r = runUnattended(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const want = HOST_TOOLS.filter((h) => h.detect === ".claude" || h.detect === ".gemini");
    expect(want.map((h) => h.id)).toEqual(["claude", "antigravity"]);
    expect(agentsLine(r.stdout)).toBe(`agents: ${want.map((h) => `${h.name} (detected: ${h.detect})`).join(", ")}`);
    expect(recordedAgents(target)).toEqual(["claude", "antigravity"]);
  }, 240_000);

  // D-24: a bare .github selects nothing; the Copilot instructions file selects Copilot.
  it("(f) a target holding only .github/ refuses; holding .github/copilot-instructions.md chooses Copilot", () => {
    const home = mkTmp();
    const bare = mkTmp();
    mkdirSync(join(bare, ".github"));
    const refused = runUnattended(bare, home);
    expect(`exit ${refused.status}`, refused.stdout + refused.stderr).toBe("exit 1");
    expect(readdirSync(bare)).toEqual([".github"]);
    expect(readdirSync(join(bare, ".github"))).toEqual([]);
    const copilot = hostOf("copilot");
    expect(copilot.detect).toBe(".github/copilot-instructions.md");
    const withFile = mkTmp();
    mkdirSync(join(withFile, ".github"));
    writeFileSync(join(withFile, ".github", "copilot-instructions.md"), "# The user's own Copilot instructions\n");
    const chosen = runUnattended(withFile, home);
    expect(chosen.status, chosen.stdout + chosen.stderr).toBe(0);
    expect(agentsLine(chosen.stdout)).toBe(`agents: ${copilot.name} (detected: ${copilot.detect})`);
    expect(recordedAgents(withFile)).toEqual(["copilot"]);
  }, 240_000);

  // T-34.1-10: a recorded id the registry does not know is kept in the record, named in a note, and never acted on.
  it("(g) recorded [claude, zed]: Claude Code is chosen, zed is named in a note and kept in agents", () => {
    const target = mkTmp();
    const home = mkTmp();
    const first = runInstall(target, home, flagOf("claude"));
    expect(first.status, first.stdout + first.stderr).toBe(0);
    const marker = readMarkerObject(target);
    marker.agents = ["claude", "zed"];
    writeFileSync(join(target, ...MARKER_REL.split("/")), JSON.stringify(marker, null, 2) + "\n");
    const r = runUnattended(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(agentsLine(r.stdout)).toBe(`agents: ${nameOf("claude")} (recorded in ${MARKER_REL})`);
    const note = r.stdout.split("\n").filter((l) => /^ {2}note\s/.test(l) && l.includes('"zed"'));
    expect(note, r.stdout).toHaveLength(1);
    expect(note[0]).toContain("neither installs nor removes anything");
    expect(recordedAgents(target)).toEqual(["claude", "zed"]);
  }, 240_000);
});

// ── INSTALL ONLY ADDS (plan 34.1-08, D-04, D-06) ─────────────────────────────────────────────────────────────────────
// Naming fewer agents than are installed keeps every other agent's files byte for byte and their ledger entries (the
// ask-rules entry included, carried verbatim when Claude Code is not chosen), and the closing notes name the agents
// left installed and the uninstall command that removes one. A run that does not choose Claude Code writes the
// marker's kit fields for the kit home it copied, and a --migrate for another agent writes no Claude Code file.
describe("install only adds (D-04)", () => {
  const hostOf = (id: string): (typeof HOST_TOOLS)[number] => {
    const h = HOST_TOOLS.find((t) => t.id === id);
    if (h === undefined) throw new Error(`no registry row ${id}`);
    return h;
  };
  const codex = (): string => agentFlag(hostOf("codex"));
  /** The target's snapshot with the marker's own row removed: everything a run must leave byte for byte. */
  const withoutMarker = (t: string): string =>
    snapshot(t)
      .split("\n")
      .filter((row) => !row.startsWith(`${MARKER_REL} `))
      .join("\n");
  /** The `kit:` banner line's path: the kit root this run copied, in the product's own spelling. */
  const bannerKit = (stdout: string): string => {
    const line = stdout.split("\n").find((l) => l.startsWith("kit:    "));
    if (line === undefined) throw new Error(`no kit: banner line in\n${stdout}`);
    return line.slice("kit:    ".length);
  };

  it("(a) every agent installed, then --codex: every other path and the whole ledger (the ask-rules entry included) are kept byte for byte, agents is unchanged, and the notes name the other agents and their uninstall flags", () => {
    const target = mkTmp();
    const home = mkTmp();
    const all = runInstall(target, home);
    expect(all.status, all.stdout + all.stderr).toBe(0);
    const treeBefore = withoutMarker(target);
    const markerBefore = readMarkerObject(target);
    const askBefore = markerLedger(target).filter((e) => e.kind === "ask-rules");
    expect(askBefore, "premise: the all-agent install recorded an ask-rules entry").toHaveLength(1);

    const r = runInstall(target, home, codex());
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(withoutMarker(target), "a file of an agent not named changed").toBe(treeBefore);
    const markerAfter = readMarkerObject(target);
    expect(JSON.stringify(markerLedger(target).filter((e) => e.kind === "ask-rules")), "the ask-rules entry").toBe(JSON.stringify(askBefore));
    expect(JSON.stringify(markerAfter.ledger), "the install ledger").toBe(JSON.stringify(markerBefore.ledger));
    expect(markerAfter.agents).toEqual(markerBefore.agents);
    expect(markerAfter.agents).toEqual(HOST_TOOLS.map((h) => h.id));

    const out = r.stdout.split("\n");
    expect(out, "the notes say why no ask rule was written").toContain("          No ask rule was written in this run: Claude Code is not chosen.");
    const left = out.filter((l) => l.startsWith("  Left installed, not chosen in this run"));
    expect(left, r.stdout).toHaveLength(1);
    const others = HOST_TOOLS.filter((h) => h.id !== "codex");
    expect(others).toHaveLength(HOST_TOOL_COUNT - 1);
    for (const h of others) {
      expect(left[0], `the note does not name ${h.name}`).toContain(h.name);
      expect(left[0], `the note does not give ${agentFlag(h)}`).toContain(agentFlag(h));
    }
    expect(left[0]).toContain("install never removes an agent's files");
    expect(left[0]).toContain(`${scriptCommand("uninstall.js", commandContextFor({ grugopsHome: home }))} --target `);
    expect(left[0], "Codex was chosen, so it is not left").not.toContain(codex());
  }, 240_000);

  it("(b) --codex with one kit home, then --codex with another: the marker's kit fields name the second kit home and kitVersion is the kit's VERSION", () => {
    const target = mkTmp();
    const homeA = mkTmp();
    const homeB = mkTmp();
    const first = runInstall(target, homeA, codex());
    expect(first.status, first.stdout + first.stderr).toBe(0);
    const second = runInstall(target, homeB, codex());
    expect(second.status, second.stdout + second.stderr).toBe(0);
    const marker = readMarkerObject(target);
    expect(bannerKit(second.stdout), "premise: the two runs copied different kit homes").not.toBe(bannerKit(first.stdout));
    expect(marker.kitRoot).toBe(bannerKit(second.stdout));
    const homeLine = second.stdout.split("\n").find((l) => l.startsWith("home:   "));
    expect(marker.grugopsHome).toBe(homeLine?.slice("home:   ".length));
    const version = readFileSync(join(REPO_ROOT, "agent-factory", "VERSION"), "utf8").split(/\r?\n/)[0];
    expect(version.length, "premise: the kit VERSION has a first line").toBeGreaterThan(0);
    expect(marker.kitVersion).toBe(version);
    expect(second.stdout, "no kitVersion-kept note while Claude Code is not installed").not.toContain("kitVersion kept at");
  }, 240_000);

  it("(c) --migrate --codex over the old layout: no .claude/ file is written or changed, no CLAUDE.md is created, and the in-repo kit is backed up as before", () => {
    const target = makeOldLayoutFixture();
    const home = mkTmp();
    const claudeBefore = snapshot(join(target, ".claude"));
    expect(claudeBefore, "premise: the old layout has .claude files").not.toBe("");
    const r = runInstall(target, home, "--migrate", codex());
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(snapshot(join(target, ".claude")), "a .claude/ file was written or changed").toBe(claudeBefore);
    expect(existsSync(join(target, "CLAUDE.md")), "CLAUDE.md was created").toBe(false);
    expect(readdirSync(target).filter((n) => n.startsWith("agent-factory.bak.")).length, "the in-repo kit backup").toBe(1);
    expect(existsSync(join(target, "agent-factory")), "the in-repo kit was not moved aside").toBe(false);
    expect(readMarkerObject(target).agents).toEqual(["codex"]);
  }, 240_000);

  it("(d) --codex over the user's own AGENTS.md without the kit route: no route note names an agent that is not installed", () => {
    const target = mkTmp();
    const home = mkTmp();
    writeFileSync(join(target, "AGENTS.md"), "# My own agents file\n");
    const r = runInstall(target, home, codex());
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const routeNotes = r.stdout.split("\n").filter((l) => /^ {2}note\s/.test(l) && l.includes("without a route to the kit"));
    const notInstalled = HOST_TOOLS.filter((h) => h.id !== "codex");
    expect(notInstalled).toHaveLength(HOST_TOOL_COUNT - 1);
    for (const l of routeNotes) for (const h of notInstalled) expect(l, `a route note names ${h.name}, which is not installed`).not.toContain(h.name);
    expect(readFileSync(join(target, "AGENTS.md"), "utf8"), "the user's AGENTS.md").toBe("# My own agents file\n");
  }, 240_000);
});

// ── the agent checkbox list at a real terminal (phase 34.1, D-02; plan 34.1-12) ──────────────────────────────────────
// With standard input and standard output both terminals, no agent flag and no `--yes`, install asks the checkbox list
// (install.ts pickAgents over install/agent-picker.ts). These cases give the installer a real pseudo-terminal through
// script(1) and type into it; the pure key, step and frame cases are install/agent-picker.test.ts. No environment
// variable or file feeds the list keys (a hidden input channel): the bytes reach it only through the terminal.
//
// THE TWO script(1) FORMS. BSD (macOS) takes `script -q /dev/null <command...>`; util-linux takes
// `script -qec "<command>" /dev/null`. Each is probed on a command that prints a token only when both its standard
// input and output are terminals, BSD first; the first that prints it is used. When neither does, every case is
// skipped with the reason printed (no platform conditional). BSD script refuses a socket as its standard input (the
// pipe a spawn hands it), so the command reads its input through `cat |`, a real pipe, on both forms. The input is
// kept open until the shell inside the terminal has finished, because closing it makes BSD script type Ctrl-D.
//
// TERMINAL RESTORE. Inside the same terminal the shell prints `stty -a` before and after the install. The flags the
// raw mode changes (libuv's raw mode: brkint icrnl inpck istrip ixon off, echo icanon iexten isig off, cs8 on, onlcr
// kept) must read the same after as before. A byte-for-byte `stty -g` comparison is not used: macOS sets PENDIN
// ("retype pending input") whenever a terminal returns to canonical mode, which is the kernel's doing, not a mode the
// installer left behind (measured 2026-10-12: lflag 5cb before, 200005cb after, under script -q on darwin).
describe("agent picker at a terminal (D-02)", () => {
  const q = (s: string): string => `'${s.replace(/'/g, `'\\''`)}'`;
  const PTY_FORMS: readonly { readonly name: string; readonly wrap: (inner: string) => string }[] = [
    { name: "BSD script -q /dev/null", wrap: (inner) => `cat | script -q /dev/null sh -c ${q(inner)}` },
    { name: "util-linux script -qec", wrap: (inner) => `cat | script -qec ${q(inner)} /dev/null` },
  ];
  const PTY_TOKEN = "PTY-OK";
  const PTY = PTY_FORMS.find((form) => {
    const r = spawnSync("sh", ["-c", form.wrap(`test -t 0 && test -t 1 && echo ${PTY_TOKEN}`)], { input: "", encoding: "utf8", timeout: 15_000 });
    return (r.stdout ?? "").includes(PTY_TOKEN);
  });
  const NO_PTY = "script(1) is not available to give the installer a terminal";
  if (PTY === undefined) console.log(`agent picker at a terminal (D-02): skipped: ${NO_PTY}`);
  else console.log(`agent picker at a terminal (D-02): using ${PTY.name}`);
  // W50-T183 (Phase 50, D-05): measured, no platform conditional. No script(1) form gives a terminal on Windows (Git for
  // Windows ships neither the BSD nor the util-linux script), so all 7 cases are real skips there, with NO_PTY printed.
  const ptyIt = PTY === undefined ? it.skip : it;

  /** The flags libuv's raw mode changes, as stty spells them. */
  const RAW_FLAGS = ["brkint", "icrnl", "inpck", "istrip", "ixon", "echo", "icanon", "iexten", "isig", "cs8", "onlcr"];
  const flagStates = (sttyA: string): Map<string, boolean> => {
    const tokens = new Set(sttyA.split(/[\s;]+/));
    const out = new Map<string, boolean>();
    for (const f of RAW_FLAGS) {
      if (tokens.has(f)) out.set(f, true);
      else if (tokens.has(`-${f}`)) out.set(f, false);
    }
    return out;
  };

  interface PtyRun {
    readonly out: string;
    readonly exit: string;
    readonly before: Map<string, boolean>;
    readonly after: Map<string, boolean>;
    readonly afterPicker: string;
  }

  const LIST_ON_SCREEN = "Choose the coding agents";
  /**
   * Runs install.js inside a pseudo-terminal and reads what happened. `answers` are typed in order: each one's keys once
   * its text has appeared on screen after the previous answer was typed.
   */
  const runAtTerminal = (
    target: string,
    home: string,
    answers: readonly (readonly [string, string])[],
    timeoutMs = 150_000,
    columns = 0,
  ): Promise<PtyRun> =>
    new Promise((resolveRun, rejectRun) => {
      if (PTY === undefined) throw new Error(NO_PTY);
      const env: NodeJS.ProcessEnv = { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home };
      delete env.DRY_RUN;
      delete env.TARGET;
      const child = spawn(
        "sh",
        // agent-flag-census: the D-02 picker cases run install.js at a terminal with no agent flag on purpose, because the list is what they test
        ["-c", PTY.wrap(`${columns > 0 ? `stty cols ${columns} rows 40; ` : ""}stty -a; echo @@BEFORE; ${q(process.execPath)} ${q(INSTALL_JS)} --target ${q(target)}; echo "@@EXIT=$?"; stty -a; echo @@AFTER`)],
        { env },
      );
      let out = "";
      let next = 0;
      let seenUpTo = 0;
      let ended = false;
      const timer = setTimeout(() => {
        child.kill("SIGKILL");
        rejectRun(new Error(`the terminal run did not finish in ${timeoutMs}ms; output so far:\n${out}`));
      }, timeoutMs);
      const onData = (d: Buffer): void => {
        out += d.toString("utf8");
        while (next < answers.length) {
          const at = out.indexOf(answers[next][0], seenUpTo);
          if (at === -1) break;
          child.stdin.write(answers[next][1]);
          seenUpTo = at + answers[next][0].length;
          next += 1;
        }
        if (!ended && out.includes("@@AFTER")) {
          ended = true;
          child.stdin.end();
        }
      };
      child.stdout.on("data", onData);
      child.stderr.on("data", onData);
      child.on("error", (e) => {
        clearTimeout(timer);
        rejectRun(e);
      });
      child.on("close", () => {
        clearTimeout(timer);
        const text = out.replace(/\r/g, "");
        const exit = /@@EXIT=(\d+)/.exec(text)?.[1] ?? "(no exit status printed)";
        const beforeText = text.slice(0, text.indexOf("@@BEFORE"));
        const afterText = text.slice(text.indexOf("@@EXIT="), text.indexOf("@@AFTER"));
        const hidden = text.lastIndexOf("\x1b[?25l");
        resolveRun({ out: text, exit, before: flagStates(beforeText), after: flagStates(afterText), afterPicker: hidden === -1 ? "" : text.slice(hidden) });
      });
    });

  /** The terminal came back as it was: every raw-mode flag read the same before and after, and the cursor is shown. */
  const expectRestored = (r: PtyRun): void => {
    expect([...r.before.keys()].sort(), `stty -a did not show every raw-mode flag before the run:\n${r.out}`).toEqual([...RAW_FLAGS].sort());
    expect(r.before.get("icanon") && r.before.get("echo"), "PREMISE: the terminal starts in canonical mode with echo").toBe(true);
    expect(Object.fromEntries(r.after), "the terminal was not restored").toEqual(Object.fromEntries(r.before));
    expect(r.afterPicker, "the list hid the cursor and never showed it again").toContain("\x1b[?25h");
  };

  const agentsLine = (out: string): string => out.split("\n").find((l) => l.startsWith("agents: ")) ?? "(no agents: line)";

  ptyIt("down, space, Enter into an empty target installs exactly the second registry agent, chosen at the prompt; the terminal is restored", async () => {
    const target = mkTmp();
    const home = mkTmp();
    const second = HOST_TOOLS[1];
    const r = await runAtTerminal(target, home, [[LIST_ON_SCREEN, "\x1b[B \r"]]);
    expect(`exit ${r.exit}`, r.out).toBe("exit 0");
    expect(r.out).toContain("Choose the coding agents to install grugops for");
    for (const h of HOST_TOOLS) expect(r.out, `the list does not show ${h.name}`).toContain(`[ ] ${h.name}`);
    expect(agentsLine(r.out)).toBe(`agents: ${second.name} (chosen at the prompt)`);
    expect(readMarkerObject(target).agents).toEqual([second.id]);
    expectRestored(r);
  }, 180_000);

  ptyIt("a detected agent starts checked and labelled; Enter alone installs it", async () => {
    const target = mkTmp();
    const home = mkTmp();
    const claude = HOST_TOOLS.find((h) => h.id === "claude");
    if (claude === undefined) throw new Error("no claude registry row");
    mkdirSync(join(target, ...claude.detect.split("/")), { recursive: true });
    const r = await runAtTerminal(target, home, [[LIST_ON_SCREEN, "\r"]]);
    expect(`exit ${r.exit}`, r.out).toBe("exit 0");
    expect(r.out).toContain(`[x] ${claude.name}  (detected: ${claude.detect})`);
    expect(agentsLine(r.out)).toBe(`agents: ${claude.name} (chosen at the prompt)`);
    expect(readMarkerObject(target).agents).toEqual([claude.id]);
    expectRestored(r);
  }, 180_000);

  ptyIt("Ctrl-C at the list exits 1, says the list was cancelled, writes nothing, and restores the terminal", async () => {
    const target = mkTmp();
    const home = join(mkTmp(), "kit-home");
    const r = await runAtTerminal(target, home, [[LIST_ON_SCREEN, "\x1b[B \x03"]]);
    expect(`exit ${r.exit}`, r.out).toBe("exit 1");
    expect(r.out).toContain("install.js: the agent list was cancelled, so nothing was installed.");
    expect(r.out).not.toContain("== grugops install ==");
    expect(readdirSync(target), "the target was written to").toEqual([]);
    expect(existsSync(home), "a kit home that did not exist was created").toBe(false);
    expectRestored(r);
  }, 180_000);

  ptyIt("Enter with nothing checked exits 1 through the D-03 refusal, naming every agent flag, writes nothing, and restores the terminal", async () => {
    const target = mkTmp();
    const home = join(mkTmp(), "kit-home");
    const r = await runAtTerminal(target, home, [[LIST_ON_SCREEN, "\r"]]);
    expect(`exit ${r.exit}`, r.out).toBe("exit 1");
    expect(r.out).toContain("install.js: no agent was checked at the agent list, so nothing was installed. Name the agents to install for with one or more of: ");
    for (const f of HOST_TOOLS.map(agentFlag)) expect(r.out, `the refusal does not name ${f}`).toContain(f);
    expect(readdirSync(target), "the target was written to").toEqual([]);
    expect(existsSync(home), "a kit home that did not exist was created").toBe(false);
    expectRestored(r);
  }, 180_000);

  // THE AGENT LIST OVER A MARKER INSTALL CANNOT USE (plan 34.1-61, 2026-10-17, D-47, 34.1 review WR-41, WR-42). The list
  // stays where it is, before the pre-write refusal. Its cancel and empty-confirm arms used to exit 1 through the selection
  // refusal's sentence and print no verify about the marker; now they refuse through the pre-write refusal (exit 3, the
  // never-remove verify) with the install command naming no agent. An agent checked at the list is named by the user, so
  // the refusal's closing names it ("installs for the same agents again").
  ptyIt("the agent list over a marker install cannot use (D-47, WR-41, WR-42): an empty confirm and Ctrl-C exit 3 with the never-remove verify and the install command with no agent flag; the second agent checked exits 3 and names it; each writes nothing and restores the terminal", async () => {
    const target = mkTmp();
    const home = mkTmp();
    const second = HOST_TOOLS[1];
    const first = runInstall(target, home, agentFlag(second));
    expect(first.status, first.stdout + first.stderr).toBe(0);
    const markerAt = join(target, ...MARKER_REL.split("/"));
    const text = readFileSync(markerAt, "utf8");
    const key = text.indexOf('"agents"');
    const close = text.indexOf("]", text.indexOf("[", key));
    expect(key > 0 && close > key, `PREMISE: the marker install wrote has an agents array\n${text}`).toBe(true);
    let last = close - 1;
    while (/\s/.test(text[last])) last--;
    expect(text[last], `PREMISE: the agents array ends with a string element\n${text}`).toBe('"');
    writeFileSync(markerAt, text.slice(0, last + 1) + "," + text.slice(last + 1));
    const read = readInstallMarker(target);
    expect(read.state === "unreadable" ? read.defect : read.state, "PREMISE: one trailing comma inside agents reads unreadable, not-json").toBe("not-json");
    // 2026-12-03, plan 47-14 (D-27): an install for Codex CLI now writes its role sub-agent set under `.codex/agents/`,
    // and `.codex` is its detect path (measured: "PREMISE: Codex CLI is detected, so the list would pre-check it"). The
    // folder is taken away here, as a user deleting it would, so nothing is pre-checked on the list.
    rmSync(join(target, ...second.detect.split("/")), { recursive: true, force: true });
    for (const h of HOST_TOOLS) expect(existsSync(join(target, ...h.detect.split("/"))), `PREMISE: ${h.name} is detected, so the list would pre-check it`).toBe(false);
    const markerBytes = readFileSync(markerAt);
    const before = snapshot(target);
    const kitBefore = snapshot(home);
    const ctx = commandContextFor({ grugopsHome: home });
    const arms: readonly { readonly name: string; readonly keys: string; readonly check: (out: string) => void }[] = [
      {
        name: "an empty confirm",
        keys: "\r",
        check: (out) => {
          expect(out, "PREMISE: nothing is pre-checked on the list").not.toContain("[x]");
          expect(out).toContain(`\`${agentCommand("install.js", printedTarget(target), [], ctx)}\` installs again; `);
          expect(out).not.toContain("no agent was checked");
          expect(out).not.toContain("the same agents");
        },
      },
      {
        name: "Ctrl-C",
        keys: "\x03",
        check: (out) => {
          expect(out).toContain(`\`${agentCommand("install.js", printedTarget(target), [], ctx)}\` installs again; `);
          expect(out).not.toContain("the agent list was cancelled");
          expect(out).not.toContain("the same agents");
        },
      },
      {
        name: "the second agent checked",
        keys: "\x1b[B \r",
        check: (out) => {
          expect(out).toContain(`\`${agentCommand("install.js", printedTarget(target), [second], ctx)}\` installs for the same agents again`);
        },
      },
    ];
    for (const arm of arms) {
      const r = await runAtTerminal(target, home, [[LIST_ON_SCREEN, arm.keys]]);
      expect(`${arm.name}: exit ${r.exit}`, r.out).toBe(`${arm.name}: exit 3`);
      expect(r.out, `${arm.name}: no never-remove verify about the marker`).toContain("never delete the marker");
      arm.check(r.out);
      expect(readFileSync(markerAt).equals(markerBytes), `${arm.name}: the marker's bytes changed`).toBe(true);
      expect(snapshot(target), `${arm.name}: the target changed`).toBe(before);
      expect(snapshot(home), `${arm.name}: the kit home changed`).toBe(kitBefore);
      expectRestored(r);
    }
  }, 600_000);

  // RAW MODE IS OFF AGAIN WHILE THE RUN GOES ON. Node resets the terminal when the process exits, so the restore at the
  // end of the run (expectRestored) cannot tell whether pickAgents turned raw mode off; this case can. After the list,
  // the edited-kit question reads a typed line: "y" then CR. Only a terminal back in canonical mode echoes the "y" and
  // turns the CR into the newline the line read waits for; left raw, the question never gets its answer.
  ptyIt("a question after the list reads a typed line: raw mode is off again while the run continues", async () => {
    const target = mkTmp();
    const home = mkTmp();
    const claude = HOST_TOOLS.find((h) => h.id === "claude");
    if (claude === undefined) throw new Error("no claude registry row");
    const first = runInstall(target, home, agentFlag(claude));
    expect(first.status, first.stdout + first.stderr).toBe(0);
    const kitFile = (readMarkerObject(target).ledger as { path: string; kind: string; kit?: boolean }[]).find((e) => e.kind === "file" && e.kit === true);
    if (kitFile === undefined) throw new Error("PREMISE: the Claude Code install recorded no kit file");
    const abs = join(target, ...kitFile.path.split("/"));
    writeFileSync(abs, readFileSync(abs, "utf8") + "\nThe user's own edit.\n");
    const question = "Back up these files and overwrite the whole grugops kit? [y/N] ";
    const r = await runAtTerminal(target, home, [[LIST_ON_SCREEN, "\r"], [question, "y\r"]], 60_000);
    expect(`exit ${r.exit}`, r.out).toBe("exit 0");
    expect(r.out, "the installed agent (whose install made its detect path) does not start checked and labelled as both").toContain(`[x] ${claude.name}  (installed; detected: ${claude.detect})`);
    expect(r.out, "the typed answer was not echoed: the terminal was still raw").toContain(`${question}y\n`);
    expect(readFileSync(abs, "utf8"), "the answer was not read as yes").not.toContain("The user's own edit.");
    const backups = readdirSync(dirname(abs)).filter((n) => n !== basename(abs) && n.startsWith(basename(abs)));
    expect(backups, "the edited kit file was not backed up").toHaveLength(1);
    expectRestored(r);
  }, 180_000);

  // THE REPAINT COUNTS WRAPPED LINES. The header is longer than an 80-column terminal, so it takes two screen lines
  // there; a repaint that moved up one line per text line would strand a copy of the header's first line on every key.
  // Here the terminal is set to 80 columns, `j` moves the cursor (one repaint), and Ctrl-C ends the list.
  ptyIt("on an 80-column terminal the repaint moves up every screen line the wrapped header takes", async () => {
    const target = mkTmp();
    const home = join(mkTmp(), "kit-home");
    const columns = 80;
    const r = await runAtTerminal(target, home, [[LIST_ON_SCREEN, "j"], [`> [ ] ${HOST_TOOLS[1].name}`, "\x03"]], 60_000, columns);
    expect(`exit ${r.exit}`, r.out).toBe("exit 1");
    const header = "Choose the coding agents to install grugops for (arrows or j/k move, space toggles, Enter confirms, Ctrl-C cancels):";
    expect(header.length, "PREMISE: the header is wider than the terminal").toBeGreaterThan(columns);
    const screenLines = Math.ceil(header.length / columns) + HOST_TOOLS.length;
    expect(r.out, "the repaint did not move up every screen line of the previous frame").toContain(`\x1b[${screenLines}A\x1b[J`);
    expectRestored(r);
  }, 180_000);
});

// ── MSG-1 on the install side (phase 34.1 gap round 1, D-26; 34.1-GAP-PLANNING-BRIEF.md §1) ─────────────────────────
// Every install-side message that names a command builds it with host-tools.ts agentCommand, the one builder that
// spells the agent flags, and each case below builds its expected command with the same builder, so the printed text
// is checked against it. No printed message cites a planning decision ID, and the malformed-ledger reason names no
// position. install/message-references.test.ts holds the class over every fragment; these are the targeted cases.
describe("MSG-1: install-side messages name a command or a README section (D-26)", () => {
  const hostOf = (id: string): (typeof HOST_TOOLS)[number] => {
    const h = HOST_TOOLS.find((t) => t.id === id);
    if (h === undefined) throw new Error(`no registry row ${id}`);
    return h;
  };
  const DECISION_ID = /\bD-\d{2}\b/;
  /** The lines of `out` with the target and kit-home paths removed, that still match a decision ID. */
  const decisionIdLines = (out: string, ...paths: string[]): string[] =>
    out
      .split("\n")
      .map((l) => paths.reduce((acc, p) => acc.split(p).join("<path>"), l))
      .filter((l) => DECISION_ID.test(l));
  // agent-flag-census: T1 runs install.js with no agent flag on purpose: the refusal it prints is what it tests
  const refused = (target: string, home: string) => spawnBin(INSTALL_JS, ["--yes", "--target", target], target, home, { timeoutMs: 120_000 });
  /** The banner line after "Each `verify` line above names ...", or "(none)". */
  const bannerCommandLine = (stdout: string): string => {
    const lines = stdout.split("\n");
    const at = lines.findIndex((l) => l.startsWith("  Each `verify` line above names"));
    return at === -1 ? "(none)" : (lines[at + 1] ?? "(none)");
  };
  /** Install --claude over a `.claude/settings.json` holding `[]`: the ask rules' verify, exit 3. */
  const claudeOverArraySettings = (dryRun: boolean): { target: string; home: string; r: { status: number | null; stdout: string; stderr: string } } => {
    const target = makeFixture();
    const home = mkTmp();
    mkdirSync(join(target, ".claude"), { recursive: true });
    writeFileSync(settingsFile(target), "[]\n");
    const r = spawnSync("node", [INSTALL_JS, "--yes", agentFlag(hostOf("claude"))], {
      encoding: "utf8",
      env: { ...process.env, ...piSubagentsEnv(), ...(dryRun ? { DRY_RUN: "1" } : {}), INSTALL_MODE: "copy", GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: home, TARGET: target },
    });
    return { target, home, r: { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" } };
  };

  it("T1: the agent-selection refusal's example is agentCommand(\"install.js\", target, [the first registry row])", () => {
    const target = mkTmp();
    const home = join(mkTmp(), "kit-home");
    const r = refused(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stderr).toContain(`for example \`${agentCommand("install.js", printedTarget(target), [HOST_TOOLS[0]], commandContextFor({ grugopsHome: home }))}\`.`);
    expect(decisionIdLines(r.stdout + r.stderr, target, home), "T6: a decision ID in the refusal").toEqual([]);
  }, 120_000);

  it("T2: the left-installed note gives, for each agent left, `agentCommand(\"uninstall.js\", target, [h])` (its name)", () => {
    const target = mkTmp();
    const home = mkTmp();
    const all = runInstall(target, home);
    expect(all.status, all.stdout + all.stderr).toBe(0);
    const r = runInstall(target, home, agentFlag(hostOf("codex")));
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const left = r.stdout.split("\n").filter((l) => l.startsWith("  Left installed, not chosen in this run"));
    expect(left, r.stdout).toHaveLength(1);
    const others = HOST_TOOLS.filter((h) => h.id !== "codex");
    expect(others.length, "premise: some agent is left").toBeGreaterThan(0);
    const ctx = commandContextFor({ grugopsHome: home });
    for (const h of others) expect(left[0], `${h.name}'s command`).toContain(`\`${agentCommand("uninstall.js", printedTarget(target), [h], ctx)}\` (${h.name})`);
  }, 240_000);

  it("T3: the ask-rules `left` line names the per-agent uninstall of the agents that own the ask rules (Claude Code), and what else it removes", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    writeCheckpointConfig(target, { protected_branch_merge: "off" });
    const r = runInstall(target, home);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const left = r.stdout.split("\n").filter((l) => /^ {2}left\s/.test(l) && l.includes("ask rule(s) an earlier install added for protected_branch_merge"));
    expect(left, r.stdout).toHaveLength(1);
    expect(left[0]).toContain(`\`${agentCommand("uninstall.js", printedTarget(target), [hostOf("claude")], commandContextFor({ grugopsHome: home }))}\` removes every rule install added`);
    expect(left[0]).toContain("with the rest of what install wrote for that agent here");
    expect(left[0]).not.toContain("run install/uninstall.js,");
  }, 240_000);

  it("T4: --check over a marker uninstall cannot use names the flag-less uninstall command and says it removes every agent", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home, agentFlag(hostOf("claude"))).status).toBe(0);
    const m = readMarkerObject(target);
    delete m.target;
    writeFileSync(join(target, ...MARKER_REL.split("/")), JSON.stringify(m, null, 2) + "\n");
    const doc = spawnSync("node", [INSTALL_JS, "--check"], { encoding: "utf8", env: { ...process.env, GRUGOPS_HOME: home, TARGET: target, GRUGOPS_SRC: REPO_ROOT } });
    const warn = (doc.stdout ?? "").split("\n").filter((l) => /^ {2}WARN\s/.test(l) && l.includes("is not a record uninstall can use"));
    expect(warn, doc.stdout).toHaveLength(1);
    const ctx = commandContextFor({ grugopsHome: home });
    expect(warn[0]).toContain(`\`${agentCommand("uninstall.js", printedTarget(target), [], ctx)}\` with no agent flag removes every agent`);
    expect(warn[0]).toContain(`\`${agentCommand("uninstall.js", printedTarget(target), [HOST_TOOLS[0]], ctx)}\`) it removes only those agents`);
  }, 240_000);

  for (const dryRun of [false, true]) {
    it(`T5${dryRun ? " (DRY_RUN)" : ""}: the install INCOMPLETE banner prints agentCommand("install.js", target, the chosen agents) after its verify line`, () => {
      const { target, home, r } = claudeOverArraySettings(dryRun);
      expect(r.status, r.stdout + r.stderr).toBe(3);
      expect(r.stdout).toContain("install INCOMPLETE");
      expect(bannerCommandLine(r.stdout)).toBe(
        `  Once each is fixed, \`${agentCommand("install.js", printedTarget(target), [hostOf("claude")], commandContextFor({ grugopsHome: home }))}\` installs for the same agents again (add any other option this run was given).`,
      );
      expect(decisionIdLines(r.stdout + r.stderr, target, home), "T6: a decision ID in the run").toEqual([]);
    }, 240_000);
  }

  it("T6: no line of an install that keeps runnables, or of a legacy unattended run, carries a decision ID", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home).status).toBe(0);
    const again = runInstall(target, home);
    expect(again.status, again.stdout + again.stderr).toBe(0);
    expect(again.stdout, "premise: the run says a runnable is kept").toContain("(target already has it)");
    expect(decisionIdLines(again.stdout + again.stderr, target, home)).toEqual([]);
    withoutAgentsField(target);
    // agent-flag-census: T6 runs install.js with no agent flag on purpose, to reach the legacy selection reason
    const legacy = spawnBin(INSTALL_JS, ["--yes", "--target", target], target, home, { timeoutMs: 120_000 });
    expect(legacy.status, legacy.stdout + legacy.stderr).toBe(0);
    expect(legacy.stdout, "premise: the legacy reason was printed").toContain('see "Which agents an unattended install is for" in install/README.md');
    expect(decisionIdLines(legacy.stdout + legacy.stderr, target, home)).toEqual([]);
  }, 240_000);

  it("T7: a malformed ledger's reason names no position: --check's carrier line says this run reports why on its own line", () => {
    const target = makeFixture();
    const home = mkTmp();
    expect(runInstall(target, home, agentFlag(hostOf("pi"))).status).toBe(0);
    writeFileSync(join(target, ...PI_PROMPT_REL.split("/")), "my own prompt\n");
    const m = withLedger(readMarkerObject(target), (entries) => [...entries, { path: "x", kind: "bogus" }]);
    writeFileSync(join(target, ...MARKER_REL.split("/")), JSON.stringify(m, null, 2) + "\n");
    const doc = spawnSync("node", [INSTALL_JS, "--check"], { encoding: "utf8", env: { ...process.env, GRUGOPS_HOME: home, TARGET: target, GRUGOPS_SRC: REPO_ROOT } });
    const lines = (doc.stdout ?? "").split("\n").filter((l) => l.includes("could not be used"));
    expect(lines.length, doc.stdout).toBeGreaterThan(0);
    for (const l of lines) {
      expect(l).toContain("the install ledger in .grugops/install.json could not be used (this run reports why on its own line)");
      expect(l).not.toMatch(/\b(above|below)\b/);
    }
  }, 240_000);
});

// ── THE ADAPTER A NEWER KIT NO LONGER SHIPS (plan 39-10, D-13, T-39-18..20) ──────────────────────
//
// Phase 39 retired `.claude/agents/grugops-software-engineer.md`. A host repository installed before
// it keeps that file: the generator only writes, and install's adapter set comes from the kit source,
// so nothing named it. Claude Code still loads it, and on the Reduced tier the coordinator can spawn it.
// install, `--dry-run` and `--check` now name every kit-true adapter the previous install ledger
// records and this kit source does not ship. They never delete it; a still-held record is carried, so
// uninstall can still remove it.
//
// THE OLDER KIT IS REAL, NOT FORGED. `retiredProbeSource` copies this checkout's kit inputs and adds
// one role, `retired-probe.md` (system-analyst.md with its title changed), and its adapter. The
// install-time render then really produces `grugops-retired-probe.md`, so the first install writes
// and records it exactly as an older kit wrote the retired engineer adapter. No ledger is edited by
// hand. The stale set is derived by the installer; the probe name lives only in this fixture.
//
// HOME is a scratch directory on every run, beside GRUGOPS_HOME and TARGET.
describe("install.js — an adapter this kit version no longer ships (plan 39-10, D-13)", () => {
  const PROBE_REL = ".claude/agents/grugops-retired-probe.md";

  function retiredProbeSource(): string {
    const src = realpathSync(mkTmp());
    for (const rel of ["agent-factory", ".claude", "AGENTS.md", "scripts/runnable-ref", ...SYNTH_GENERATOR_TWINS]) {
      cpSync(join(REPO_ROOT, ...rel.split("/")), join(src, ...rel.split("/")), { recursive: true });
    }
    const role = readFileSync(join(REPO_ROOT, "agent-factory", "roles", "system-analyst.md"), "utf8");
    const probeRole = role.replace("# Role: System Analyst", "# Role: Retired Probe");
    expect(probeRole, "premise: the copied role has a title to change").not.toBe(role);
    writeFileSync(join(src, "agent-factory", "roles", "retired-probe.md"), probeRole);
    const adapter = readFileSync(join(REPO_ROOT, ".claude", "agents", "grugops-system-analyst.md"), "utf8");
    const probeAdapter = adapter.replaceAll("grugops-system-analyst", "grugops-retired-probe").replaceAll("roles/system-analyst.md", "roles/retired-probe.md");
    expect(probeAdapter, "premise: the copied adapter has a name to change").not.toBe(adapter);
    writeFileSync(join(src, ...PROBE_REL.split("/")), probeAdapter);
    plantShippedDocsRoots(src);
    return src;
  }

  type Run = { status: number | null; stdout: string; stderr: string };
  function run(bin: string, src: string, target: string, home: string, userHome: string, args: readonly string[]): Run {
    const r = spawnSync("node", [bin, ...args], {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, ...piSubagentsEnv(), INSTALL_MODE: "copy", GRUGOPS_SRC: src, GRUGOPS_HOME: home, HOME: userHome, USERPROFILE: userHome, TARGET: target },
    });
    return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
  }
  const install = (src: string, t: { target: string; home: string; userHome: string }, ...args: string[]): Run =>
    run(INSTALL_JS, src, t.target, t.home, t.userHome, ["--yes", ...withAgentFlags(args)]);
  const uninstall = (t: { target: string; home: string; userHome: string }): Run => run(UNINSTALL_JS, REPO_ROOT, t.target, t.home, t.userHome, []);
  const check = (t: { target: string; home: string; userHome: string }): Run => run(INSTALL_JS, REPO_ROOT, t.target, t.home, t.userHome, ["--check"]);
  const recordOf = (target: string, rel: string): RawEntry[] => markerLedger(target).filter((e) => e.path === rel && e.kind === "file");
  const findingLines = (out: string): string[] => out.split("\n").filter((l) => l.includes("no longer ships"));

  // The older install: the probe kit installed into a fresh target, with its premises checked.
  function olderInstall(): { target: string; home: string; userHome: string; probe: string; bytes: Buffer } {
    const t = { target: realpathSync(makeFixture()), home: realpathSync(mkTmp()), userHome: realpathSync(mkTmp()) };
    const first = install(retiredProbeSource(), t);
    expect(first.status, `premise: the older kit installs cleanly\n${first.stdout}${first.stderr}`).toBe(0);
    const probe = join(t.target, ...PROBE_REL.split("/"));
    expect(existsSync(probe), "premise: the older kit wrote the probe adapter").toBe(true);
    expect(recordOf(t.target, PROBE_REL).map((e) => e.kit), "premise: the older install recorded the probe as a kit file").toEqual([true]);
    expect(findingLines(first.stdout), "premise: the older kit ships the probe, so it names nothing").toEqual([]);
    return { ...t, probe, bytes: readFileSync(probe) };
  }

  it("re-installing the current kit names the adapter it no longer ships, keeps it and its record, ends INCOMPLETE (exit 3), and uninstall still removes it", () => {
    const t = olderInstall();
    const second = install(REPO_ROOT, t);
    expect(second.status, second.stdout + second.stderr).toBe(3);
    const lines = findingLines(second.stdout);
    expect(lines.length, second.stdout).toBe(1);
    expect(lines[0]).toMatch(/^\s+verify\s/);
    expect(lines[0]).toContain(PROBE_REL);
    expect(lines[0]).toContain("Claude Code still loads it");
    expect(lines[0]).toContain("Reduced tier");
    expect(lines[0]).toContain("delete it by hand");
    expect(lines[0]).toContain("uninstall removes it while it is unchanged");
    expect(second.stdout).toContain("INCOMPLETE");
    expect(readFileSync(t.probe).equals(t.bytes), "install changed the bytes of the adapter it no longer ships").toBe(true);
    expect(recordOf(t.target, PROBE_REL).map((e) => e.kit), "the new ledger dropped the still-held record").toEqual([true]);

    const removed = uninstall(t);
    expect(removed.status, removed.stdout + removed.stderr).toBe(0);
    expect(existsSync(t.probe), `uninstall left the recorded, unchanged adapter\n${removed.stdout}`).toBe(false);
  }, 300_000);

  it("--dry-run names the adapter the kit no longer ships and changes nothing in the target", () => {
    const t = olderInstall();
    const before = snapshot(t.target);
    const dry = install(REPO_ROOT, t, "--dry-run");
    const lines = findingLines(dry.stdout);
    expect(lines.length, dry.stdout + dry.stderr).toBe(1);
    expect(lines[0]).toContain(PROBE_REL);
    expect(snapshot(t.target), "--dry-run changed the target").toBe(before);
  }, 300_000);

  it("an adapter the kit no longer ships that the user edited is reported as theirs, left byte for byte and not recorded", () => {
    const t = olderInstall();
    writeFileSync(t.probe, `${t.bytes.toString("utf8")}\nmy own note\n`);
    const edited = readFileSync(t.probe);
    const second = install(REPO_ROOT, t);
    expect(second.status, second.stdout + second.stderr).toBe(3);
    const lines = findingLines(second.stdout);
    expect(lines.length, second.stdout).toBe(1);
    expect(lines[0]).toContain(PROBE_REL);
    expect(lines[0]).toContain("so it is yours");
    expect(readFileSync(t.probe).equals(edited), "install changed the user's edited adapter").toBe(true);
    expect(recordOf(t.target, PROBE_REL), "the new ledger still records the user's edited file as install's").toEqual([]);
  }, 300_000);

  it("control: two installs of this kit name no adapter the kit no longer ships, and the second ends complete (exit 0)", () => {
    const t = { target: realpathSync(makeFixture()), home: realpathSync(mkTmp()), userHome: realpathSync(mkTmp()) };
    const first = install(REPO_ROOT, t);
    expect(first.status, first.stdout + first.stderr).toBe(0);
    const second = install(REPO_ROOT, t);
    expect(second.status, second.stdout + second.stderr).toBe(0);
    expect(findingLines(first.stdout + second.stdout)).toEqual([]);
  }, 300_000);

  it("--check over the upgraded target reports the adapter the kit no longer ships as a FAIL with install's remedy", () => {
    const t = olderInstall();
    expect(install(REPO_ROOT, t).status, "premise: the re-install ends INCOMPLETE over the stale adapter").toBe(3);
    const doc = check(t);
    expect(doc.status, doc.stdout + doc.stderr).toBe(1);
    const lines = findingLines(doc.stdout);
    expect(lines.length, doc.stdout).toBe(1);
    expect(lines[0]).toMatch(/^\s+FAIL\s/);
    expect(lines[0]).toContain(PROBE_REL);
    expect(lines[0]).toContain("delete it by hand");
    expect(lines[0]).toContain("uninstall removes it while it is unchanged");
    expect(readFileSync(t.probe).equals(t.bytes), "--check changed the adapter").toBe(true);
  }, 300_000);

  it("control: --check over a clean install of this kit prints no `no longer ships` line", () => {
    const t = { target: realpathSync(makeFixture()), home: realpathSync(mkTmp()), userHome: realpathSync(mkTmp()) };
    expect(install(REPO_ROOT, t).status).toBe(0);
    const doc = check(t);
    expect(findingLines(doc.stdout), doc.stdout).toEqual([]);
  }, 300_000);

  // ── THE LEDGER CANNOT ANSWER (plan 39-13, review WR-06, T-39-29/T-39-30) ──────────────────────
  //
  // A repository last installed before the install ledger recorded kit files, or one whose ledger is
  // absent or unreadable, holds `.claude/agents/grugops-<name>.md` files the ledger has no record of.
  // The ledger path above never sees them. install, `--dry-run` and `--check` name each unshipped one
  // in a `note` (presence only: no ownership claim, no exit change) and never touch it.
  //
  // The probe here is PLANTED, not installed: a fresh target with no install marker, holding a copy
  // of a shipped adapter under a name this kit does not ship. The name lives only in this fixture.
  const NOTE = "cannot tell whether an earlier install wrote it";
  const noteLines = (out: string): string[] => out.split("\n").filter((l) => l.includes(NOTE));
  const SECOND_PROBE_REL = ".claude/agents/grugops-Zz-probe.md";
  function plantedTarget(): { target: string; home: string; userHome: string; probe: string; bytes: Buffer } {
    const t = { target: realpathSync(makeFixture()), home: realpathSync(mkTmp()), userHome: realpathSync(mkTmp()) };
    const adapter = readFileSync(join(REPO_ROOT, ".claude", "agents", "grugops-system-analyst.md"), "utf8");
    const planted = adapter.replace("name: grugops-system-analyst", "name: grugops-retired-probe");
    expect(planted, "premise: the copied adapter has a name line to change").not.toBe(adapter);
    const probe = join(t.target, ...PROBE_REL.split("/"));
    mkdirSync(dirname(probe), { recursive: true });
    writeFileSync(probe, planted);
    expect(existsSync(join(t.target, ".grugops", "install.json")), "premise: the target has no install marker").toBe(false);
    return { ...t, probe, bytes: readFileSync(probe) };
  }
  const cleanTarget = (): { target: string; home: string; userHome: string } => ({
    target: realpathSync(makeFixture()),
    home: realpathSync(mkTmp()),
    userHome: realpathSync(mkTmp()),
  });

  it("an unshipped adapter in a target with no install ledger (no longer ships, ledger cannot answer): install names it in a note, leaves it byte for byte, records nothing and keeps the clean install's exit status", () => {
    const t = plantedTarget();
    // A second unshipped name, a file outside the kit's namespace, and a byte-order pair: the noted paths sort by
    // byte order ("Z" < "r"), and only `grugops-*.md` names are noted.
    writeFileSync(join(t.target, ...SECOND_PROBE_REL.split("/")), t.bytes);
    writeFileSync(join(t.target, ".claude", "agents", "my-own-agent.md"), t.bytes);
    const planted = install(REPO_ROOT, t);
    const clean = install(REPO_ROOT, cleanTarget());
    expect(planted.status, planted.stdout + planted.stderr).toBe(clean.status);
    const lines = noteLines(planted.stdout);
    expect(lines.length, planted.stdout).toBe(2);
    expect(lines[0]).toMatch(/^\s+note\s/);
    expect(lines[0]).toContain(SECOND_PROBE_REL);
    expect(lines[1]).toContain(PROBE_REL);
    expect(lines[1]).toContain("install ledger is absent");
    expect(lines[1]).toContain("Claude Code still loads every file in `.claude/agents/`");
    expect(lines[1]).toContain("install never deletes it");
    expect(planted.stdout).not.toContain("my-own-agent.md");
    expect(findingLines(planted.stdout), "the presence note is not the ledger path's finding").toEqual([]);
    expect(readFileSync(t.probe).equals(t.bytes), "install changed the planted adapter").toBe(true);
    expect(recordOf(t.target, PROBE_REL), "install recorded a file it did not write").toEqual([]);
  }, 300_000);

  it("--dry-run over a target with no install ledger names the unshipped adapter the kit no longer ships in the same note and writes nothing", () => {
    const t = plantedTarget();
    const before = snapshot(t.target);
    const dry = install(REPO_ROOT, t, "--dry-run");
    const lines = noteLines(dry.stdout);
    expect(lines.length, dry.stdout + dry.stderr).toBe(1);
    expect(lines[0]).toMatch(/^\s+note\s/);
    expect(lines[0]).toContain(PROBE_REL);
    expect(snapshot(t.target), "--dry-run changed the target").toBe(before);
  }, 300_000);

  it("--check after an install over an unrecorded adapter the kit no longer ships names it in a note and keeps the clean --check exit status", () => {
    const t = plantedTarget();
    const first = install(REPO_ROOT, t);
    expect(noteLines(first.stdout).length, `premise: the install named the probe\n${first.stdout}`).toBe(1);
    const c = cleanTarget();
    expect(install(REPO_ROOT, c).status, "premise: the control installs").toBe(0);
    const doc = check(t);
    const control = check(c);
    expect(doc.status, doc.stdout + doc.stderr).toBe(control.status);
    const lines = noteLines(doc.stdout);
    expect(lines.length, doc.stdout).toBe(1);
    expect(lines[0]).toMatch(/^\s+note\s/);
    expect(lines[0]).toContain(PROBE_REL);
    expect(lines[0]).toContain("has no record of it");
    expect(findingLines(doc.stdout), "the presence note is not the ledger path's FAIL").toEqual([]);
    expect(readFileSync(t.probe).equals(t.bytes), "--check changed the adapter").toBe(true);
  }, 300_000);

  it("a second install over an unrecorded adapter the kit no longer ships names it again (the first install recorded only the kit's own adapters)", () => {
    const t = plantedTarget();
    const first = install(REPO_ROOT, t);
    const second = install(REPO_ROOT, t);
    expect(second.status, second.stdout + second.stderr).toBe(first.status);
    const lines = noteLines(second.stdout);
    expect(lines.length, second.stdout).toBe(1);
    expect(lines[0]).toContain(PROBE_REL);
    expect(lines[0]).toContain("has no record of it");
    expect(readFileSync(t.probe).equals(t.bytes), "the second install changed the adapter").toBe(true);
    expect(recordOf(t.target, PROBE_REL), "an install recorded a file it did not write").toEqual([]);
  }, 300_000);

  it("control: a clean install and --check of this kit print no unrecorded-adapter note (no longer ships: nothing to name)", () => {
    const t = cleanTarget();
    const first = install(REPO_ROOT, t);
    expect(first.status, first.stdout + first.stderr).toBe(0);
    const doc = check(t);
    expect(noteLines(first.stdout + doc.stdout), first.stdout + doc.stdout).toEqual([]);
  }, 300_000);

  it("a ledger-recorded adapter the kit no longer ships keeps its verify and FAIL lines and gets no second (note) line", () => {
    const t = olderInstall();
    const second = install(REPO_ROOT, t);
    expect(findingLines(second.stdout).length, second.stdout).toBe(1);
    expect(noteLines(second.stdout), second.stdout).toEqual([]);
    const doc = check(t);
    expect(findingLines(doc.stdout).length, doc.stdout).toBe(1);
    expect(noteLines(doc.stdout), doc.stdout).toEqual([]);
  }, 300_000);
});

// ── The vetted pi-subagents package in each documented source form (plan 47-28, WR-05) ─────────────────────────────
// Pi package sources (https://docs.pi.dev/latest/packages, retrieved 2026-12-05): npm with an optional version, `git:`
// with an optional ref, an https URL treated as a git source, and a local path. install counts the one package the human
// checked (47-16-LIVE-RUNS.md, "pi-subagents legitimacy"): the unscoped npm name and the github.com/nicobailon
// repository in its git and https forms. Every case runs with its own scratch HOME, opts out of the harness's seeded Pi
// agent directory and deletes PI_CODING_AGENT_DIR, so no case reads the developer's real ~/.pi.
describe("pi-subagents source forms (47-28)", () => {
  const PI_REMEDY = "pi install npm:pi-subagents";
  const piFlag = (): string => agentFlag(HOST_TOOLS.find((h) => h.id === "pi")!);
  /** A target, a kit home and a scratch HOME whose `.pi/agent/settings.json` declares `packages: [entry]`. */
  const piRow = (entry: string): { target: string; kitHome: string; home: string } => {
    const home = mkTmp();
    mkdirSync(join(home, ".pi", "agent"), { recursive: true });
    writeFileSync(join(home, ".pi", "agent", "settings.json"), `{"packages":[${entry}]}\n`);
    return { target: mkTmp(), kitHome: join(mkTmp(), "kit"), home };
  };
  /** Every file of Pi's committed role set is in `target`. */
  const expectPiSetWritten = (target: string): void => {
    const set = srcHostSubagentFiles(REPO_ROOT, "pi");
    expect(set !== null && set.length > 0, "premise: the kit source carries a Pi role set").toBe(true);
    for (const rel of set!) expect(existsSync(join(target, ...rel.split("/"))), `${rel} was not written`).toBe(true);
  };
  const runNamedPi = (row: { target: string; kitHome: string; home: string }): ReturnType<typeof spawnBin> =>
    spawnBin(INSTALL_JS, ["--yes", ...withAgentFlags([piFlag()])], row.target, row.kitHome, {
      home: row.home,
      piSubagents: false,
      env: { PI_CODING_AGENT_DIR: undefined },
    });

  it("git:github.com/nicobailon/pi-subagents declares the vetted package, so --pi writes Pi's role set", () => {
    const row = piRow('"git:github.com/nicobailon/pi-subagents"');
    const r = runNamedPi(row);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout + r.stderr).not.toContain(PI_REMEDY);
    expectPiSetWritten(row.target);
  }, 240_000);

  // Each vetted source form, as a string entry and as an object `source`.
  const VETTED = [
    "npm:pi-subagents",
    "npm:pi-subagents@0.90.0",
    "git:github.com/nicobailon/pi-subagents",
    "git:github.com/nicobailon/pi-subagents@v0.90.0",
    "https://github.com/nicobailon/pi-subagents",
  ];
  for (const source of VETTED) {
    for (const [form, entry] of [
      ["string", JSON.stringify(source)],
      ["object", JSON.stringify({ source })],
    ] as const) {
      it(`${source} as a ${form} entry declares the vetted package: --pi exits 0 and writes Pi's role set`, () => {
        const row = piRow(entry);
        const r = runNamedPi(row);
        expect(r.status, r.stdout + r.stderr).toBe(0);
        expect(r.stdout + r.stderr).not.toContain(PI_REMEDY);
        expect(r.stdout + r.stderr).not.toContain("another source");
        expectPiSetWritten(row.target);
      }, 240_000);
    }
  }

  /** The named-Pi refusal: exit 1, the remedy on its own line, nothing in the target, no entry text printed. */
  const expectRefusedNamed = (r: ReturnType<typeof spawnBin>, row: { target: string; home: string }, before: string): void => {
    expect(r.status, r.stdout + r.stderr).toBe(1);
    const out = r.stdout + r.stderr;
    expect(out.split("\n").map((l) => l.trim()), out).toContain(PI_REMEDY);
    expect(snapshot(row.target), "the refused run changed the target").toBe(before);
  };
  /** The line that names the file holding a pi-subagents package from another source. */
  const otherSourceLine = (out: string, home: string): string | undefined =>
    out
      .split("\n")
      .find((l) => l.includes("names a pi-subagents package from another source") && namesPath(l, join(home, ".pi", "agent", "settings.json")));

  // Sources that end in pi-subagents but are not the checked package: a scoped fork, a local path, another repository.
  for (const source of ["npm:@tintinweb/pi-subagents", "./pi-subagents", "git:github.com/someone/pi-subagents"]) {
    it(`${source} is a pi-subagents package from another source: --pi refuses with exit 1, names the file and prints no entry`, () => {
      const row = piRow(JSON.stringify(source));
      const before = snapshot(row.target);
      const r = runNamedPi(row);
      expectRefusedNamed(r, row, before);
      const out = r.stdout + r.stderr;
      expect(otherSourceLine(out, row.home), out).toBeDefined();
      expect(out, "the refusal printed the packages entry").not.toContain(source);
      expect(out).not.toContain("@tintinweb");
      expect(out).not.toContain("someone");
    }, 240_000);
  }

  it("npm:pi-subagents-extra is another package: --pi refuses with exit 1 and no other-source line", () => {
    const row = piRow('"npm:pi-subagents-extra"');
    const before = snapshot(row.target);
    const r = runNamedPi(row);
    expectRefusedNamed(r, row, before);
    expect(r.stdout + r.stderr).not.toContain("another source");
    expect(r.stdout + r.stderr).not.toContain("pi-subagents-extra");
  }, 240_000);

  it("Pi detected but not named, with only a fork declared, exits 3 and the Pi verify line carries the other-source sentence", () => {
    const row = piRow('{"source":"npm:@tintinweb/pi-subagents"}');
    mkdirSync(join(row.target, ".pi"), { recursive: true });
    mkdirSync(join(row.target, ".claude"), { recursive: true });
    // agent-flag-census: the detected Pi case runs install.js with no agent flag on purpose, so Pi is selected without being named (D-25)
    const r = spawnBin(INSTALL_JS, ["--yes"], row.target, row.kitHome, { home: row.home, piSubagents: false, env: { PI_CODING_AGENT_DIR: undefined } });
    expect(r.status, r.stdout + r.stderr).toBe(3);
    expect(r.stdout).toContain("== install INCOMPLETE");
    expect(r.stdout).toContain(".pi/agents/ (Pi sub-agents): not written");
    expect(r.stdout.split("\n").map((l) => l.trim()), r.stdout).toContain(PI_REMEDY);
    expect(otherSourceLine(r.stdout, row.home), r.stdout).toBeDefined();
    expect(r.stdout + r.stderr).not.toContain("@tintinweb");
    expect(existsSync(join(row.target, ".pi", "agents")), "a Pi sub-agent file was written").toBe(false);
  }, 240_000);
});

// ── Retiring an Antigravity role removes its empty folder (plan 47-28, IN-02) ───────────────────────────────────────
// Antigravity CLI keeps each role in its own folder, `.agents/agents/grugops-<name>/agent.md`. A role an earlier kit
// shipped and this one does not is planted as an earlier install would have left it: the file, its folder, and the
// ledger's file entry (with the file's content record) and dir entry. The re-run retires the file; the folder goes with
// it only when nothing else is in it.
describe("retired Antigravity role folder (47-28)", () => {
  const STALE_DIR = ".agents/agents/grugops-old";
  const STALE_FILE = `${STALE_DIR}/agent.md`;
  const agFlag = (): string => agentFlag(HOST_TOOLS.find((h) => h.id === "antigravity")!);
  const run = (target: string, kitHome: string, flag: string, dryRun = false): ReturnType<typeof spawnBin> =>
    spawnBin(INSTALL_JS, ["--yes", ...withAgentFlags([flag])], target, kitHome, { dryRun });
  /** Install `flag`, then plant `fileRel` (and `dirRel` when given) as install's own from an earlier kit. */
  const staleInstall = (flag: string, fileRel: string, dirRel: string | null): { target: string; kitHome: string } => {
    const target = mkTmp();
    const kitHome = join(mkTmp(), "kit");
    const first = run(target, kitHome, flag);
    expect(first.status, first.stdout + first.stderr).toBe(0);
    const bytes = "---\nname: grugops-old\n---\nA role an earlier kit shipped.\n";
    mkdirSync(join(target, ...fileRel.split("/").slice(0, -1)), { recursive: true });
    writeFileSync(join(target, ...fileRel.split("/")), bytes);
    const marker = withLedger(readMarkerObject(target), (entries) => {
      entries.push({ path: fileRel, kind: "file", content: contentRecord(bytes), kit: false });
      if (dirRel !== null) entries.push({ path: dirRel, kind: "dir" });
    });
    writeFileSync(join(target, ".grugops", "install.json"), JSON.stringify(marker, null, 2) + "\n");
    return { target, kitHome };
  };
  /** The report lines of `label` that name `rel`. */
  const lineOf = (out: string, label: string, rel: string): string | undefined =>
    out.split("\n").find((l) => l.trimStart().startsWith(`${label} `) && l.includes(rel));

  it("an unedited stale agent.md is removed with its now-empty grugops-old/ folder, and both are reported removed", () => {
    const { target, kitHome } = staleInstall(agFlag(), STALE_FILE, STALE_DIR);
    const r = run(target, kitHome, agFlag());
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(lineOf(r.stdout, "removed", STALE_FILE), r.stdout).toBeDefined();
    expect(lineOf(r.stdout, "removed", `${STALE_DIR}/ `), r.stdout).toBeDefined();
    expect(existsSync(join(target, ...STALE_DIR.split("/"))), "the empty role folder was left").toBe(false);
    expect(existsSync(join(target, ".agents", "agents")), "the agents folder itself went").toBe(true);
    expect(dirList(readMarkerObject(target)), "the removed folder is still recorded").not.toContain(STALE_DIR);
  }, 300_000);

  it("a role folder that still holds another file keeps the folder and the other file", () => {
    const { target, kitHome } = staleInstall(agFlag(), STALE_FILE, STALE_DIR);
    const other = join(target, ...STALE_DIR.split("/"), "notes.txt");
    writeFileSync(other, "the user's own note\n");
    const r = run(target, kitHome, agFlag());
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(lineOf(r.stdout, "removed", STALE_FILE), r.stdout).toBeDefined();
    expect(existsSync(join(target, ...STALE_FILE.split("/"))), "the stale file was kept").toBe(false);
    expect(lineOf(r.stdout, "removed", `${STALE_DIR}/ `), r.stdout).toBeUndefined();
    expect(lstatSync(join(target, ...STALE_DIR.split("/"))).isDirectory(), "the folder with a file in it was removed").toBe(true);
    expect(readFileSync(other, "utf8")).toBe("the user's own note\n");
  }, 300_000);

  it("under --dry-run nothing is removed and both the file and the folder are reported would-remove", () => {
    const { target, kitHome } = staleInstall(agFlag(), STALE_FILE, STALE_DIR);
    const before = snapshot(target);
    const r = run(target, kitHome, agFlag(), true);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(lineOf(r.stdout, "would-remove", STALE_FILE), r.stdout).toBeDefined();
    expect(lineOf(r.stdout, "would-remove", `${STALE_DIR}/ `), r.stdout).toBeDefined();
    expect(snapshot(target), "the dry run changed the target").toBe(before);
  }, 300_000);

  it("a role folder install has no record of creating is kept, even when it is empty once the file is retired", () => {
    const { target, kitHome } = staleInstall(agFlag(), STALE_FILE, null);
    const r = run(target, kitHome, agFlag());
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(lineOf(r.stdout, "removed", STALE_FILE), r.stdout).toBeDefined();
    expect(lineOf(r.stdout, "removed", `${STALE_DIR}/ `), r.stdout).toBeUndefined();
    expect(lstatSync(join(target, ...STALE_DIR.split("/"))).isDirectory(), "an unrecorded folder was removed").toBe(true);
  }, 300_000);

  it("a host whose role files are flat (OpenCode) removes the stale file and no folder", () => {
    const opencode = agentFlag(HOST_TOOLS.find((h) => h.id === "opencode")!);
    const stale = ".opencode/agents/grugops-old.md";
    const { target, kitHome } = staleInstall(opencode, stale, null);
    const r = run(target, kitHome, opencode);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(lineOf(r.stdout, "removed", stale), r.stdout).toBeDefined();
    expect(r.stdout.split("\n").filter((l) => l.trimStart().startsWith("removed ")).length, r.stdout).toBe(1);
    expect(lstatSync(join(target, ".opencode", "agents")).isDirectory()).toBe(true);
  }, 300_000);
});
