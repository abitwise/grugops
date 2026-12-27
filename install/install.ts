// install.ts — grugops single TypeScript installer (TOOL-01, D-07).
//
// This is the SINGLE installer (D-07): it replaces the dual install/install.sh (POSIX) +
// install/install.mjs (Node) pair. Node is now a documented hard install prerequisite; the dual
// sh/Node byte-parity install contract is retired (D-08). This file is a behavior-preserving
// TypeScript port of install/install.mjs — every env-var name, sentinel string, exit code, regex,
// and fail-closed branch is carried byte-for-behavior. Only TypeScript types were added; nothing
// semantic changed (translate, never redesign — the installer's never-overwrite/never-delete
// safety contract is a CLAUDE.md hard constraint). The committed compiled output is
// install/install.js, which is what users run.
//
// Cross-platform (Windows / no-POSIX). Node stdlib ONLY: node:fs + node:path + node:os +
// node:child_process — ZERO npm dependencies; the shipped/compiled .js needs nothing installed on
// host machines (D-05). node:child_process joined that list in phase 29.2 for exactly one reason:
// the installer renders a target's adapters by SPAWNING the committed generator inside a temp
// mirror (D-01), which is what keeps the `model:` line rendered by its one owner instead of
// re-implemented here. The spawn is also the boundary that preserves D-18/D-28 — install/ still
// imports nothing from scripts/. Phase 42 (plan 42-02) added a second spawn of the same kind: `--check`
// reads the skills each role declares by spawning the committed scripts/role-skills-reader.js over the
// kit home it checks, so the one `skills:` parser (scripts/canonical-frontmatter.ts roleSkillsOf) stays
// the only one and install/ still imports nothing from scripts/. Phase 42 (plan 42-05) added the one spawn that is
// found through PATH rather than run with process.execPath: when Claude Code is an installed host, `--check` runs
// `claude --version` to compare its version with CLAUDE_CODE_LEVEL_FLOOR. host-tools.ts findClaudeOnPath finds it in
// the absolute PATH entries only (review CR-01: never the current folder, which is usually the target, and never an
// empty or relative entry), and it is run by that absolute path from the home folder. It is bounded too: only when
// Claude Code is installed, with no shell, the one argument `--version`, stdin ignored, a 5-second timeout and a 64 KiB
// output cap, and only the parsed version digits of its output are printed. install/README.md says that `--check` runs it.
//
// Contract (CLEAR PROFESSIONAL VOICE governs every report/warning/error string — safety surface):
//   - additive    — never overwrites or deletes user content; appends via unique sentinels
//   - idempotent  — running twice produces ZERO diff
//   - DRY_RUN=1   — prints the plan and changes NOTHING on the filesystem
//   - reversible  — install/uninstall.ts removes exactly what this added (and only that)
//   - D-30 symlink-with-copy-fallback (symlinkSync → copyFileSync on failure)
//   - NEVER touches agent-factory/, the per-repo state roots (STATE_ROOTS in state-layout.ts), or user data
//   - writes Claude Code ask rules for the governed command spellings (D-18) — a speed bump that is
//     not a security boundary; the git host (branch protection, deployment environments) is the
//     hard floor; agents merge only where the delivery setting a named human chose allows them to, and only a
//     named human approves a production deploy (47.1 D-15). Two merge rows follow `delivery` (47.1 D-13)
//
// Usage:
//   node install/install.js --target /path/to/repo
//   node install/install.js --yes
//   DRY_RUN=1 node install/install.js
//   node install/install.js --dry-run              (the same preview as DRY_RUN=1, for every mode)
//   INSTALL_MODE=symlink node install/install.js   (copy is the default, D-05; --symlink also opts in)
//   node install/install.js --allow-self            (override the D-07 self-checkout guard)
//   node install/install.js --check                 (doctor: verify a target install, mutate nothing)
//   node install/install.js --check --strict        (doctor: promote warnings to a nonzero exit)
//   node install/install.js --backup-edited-kit     (D-32: back up every kit file you edited, then
//                                                    refresh the whole kit, without a terminal prompt)
//   GRUGOPS_HOME=/path node install/install.js      (override the shared kit home; default ~/.grugops)
//   GRUGOPS_SRC=/path/to/grugops TARGET=/path/to/repo node install/install.js
//
// Two-root layout (INSTALL-03/04): the read-only kit is copied to resolve(os.homedir(),".grugops")
// (or $GRUGOPS_HOME), the resolved absolute kit path is materialized into every target resolver
// adapter, and the per-repo state plane is seeded into the target (skip-if-exists).
//
// KIT-02 / D-18: the adapter and skill sets are DERIVED at run time by reading $GRUGOPS_SRC — the
// installer carries no adapter or skill name literal, and whether a source file is materialized or
// plain-copied is decided by the resolver slot line in its own body (D-06), not by its filename.

// NO CONTENT READER IS IMPORTED HERE (red-team of plan 33.1-26, DC-3). Every read of a file's bytes,
// user path or kit path, goes through ./user-file.ts readUserFile, and every copy is written from
// its bytes: install/installer-fs-census.test.ts refuses readFileSync, copyFileSync,
// createReadStream and openSync in this module and in the committed install.js.
// D-16: the Node floor runs before any other module body, because ESM evaluates imports in order.
import "./node-floor.js";
import {
  accessSync,
  constants,
  existsSync,
  mkdirSync,
  writeFileSync,
  appendFileSync,
  symlinkSync,
  cpSync,
  rmSync,
  rmdirSync,
  unlinkSync,
  renameSync,
  linkSync,
  chmodSync,
  readSync,
  readdirSync,
  lstatSync,
  statSync,
  mkdtempSync,
  realpathSync,
} from "node:fs";
import { basename, delimiter, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { homedir, tmpdir } from "node:os";
// The mirror spawn (D-01). This is the ONLY import this file has ever needed beyond fs/path/os, and
// it buys the whole render path: the generator stays the single renderer of the `model:` line, and
// install/ reaches it as a child process rather than as a module.
import { spawnSync } from "node:child_process";
import { isatty } from "node:tty";
// KIT-02 / D-28: the ONE derivation of "what is in the kit source", shared with uninstall.ts. It
// used to be defined here and hand-synced into uninstall.ts; that pair drifted twice inside phase 27
// (CR-02), so it was collapsed into a single sibling module. kit-source.ts is inside install/ by
// design — D-18's decoupling of the installer from the scripts/ layout is unchanged, and the module
// still does NOT import scripts/kit-model.ts. Node stdlib only, so both binaries still run on a host
// with nothing installed. Every call passes the source root explicitly (D-22).
import {
  srcSkillNames,
  srcAdapterFiles,
  srcNestedAdapterFiles,
  // Phase 47, plan 47-11 (D-20): the one lister of a host's committed role sub-agent set (the SET install writes).
  srcHostSubagentFiles,
  // Plan 47-28 (IN-02): which hosts keep each role in its own folder, so a retired role's empty folder goes with it.
  HOST_SUBAGENT_FORMS,
  hasSourceMarkers,
  kitNameCollisions,
  // Plan 43-06 (D-11, D-27): the shipped user docs, declared once; copyKit stages them beside the kit.
  shippedDocs,
  SHIPPED_DOCS_ROOTS,
  MAX_WALK_ENTRIES,
} from "./kit-source.js";
// D-18 / D-29: the ONE declaration of the Claude Code ask rules the installer derives from the
// checkpoints configuration. A pure sibling module inside install/ (the kit-source.ts precedent), so
// install/ still imports nothing from scripts/. The rules are a speed bump, not a security boundary;
// the git host is the hard floor (see the module header).
import {
  ASK_RULE_CHECKPOINTS,
  askRulesFor,
  checkpointsToWrite,
  createdSettingsText,
  isIntegrationPushAskRule,
  rulesToWrite,
  type AskRuleOmission,
} from "./checkpoint-ask-rules.js";
// D-33 (b), plan 33.1-36: the ONE reader of the install marker and of the one install ledger it carries
// (readLedger), and the one serializer of that ledger (ledgerJson), shared with uninstall.ts so the two
// binaries cannot read one malformed record two ways again (WR-05). Node stdlib only, read-only, sibling
// module inside install/.
import {
  readInstallMarker,
  readLedger,
  ledgerJson,
  entryAt,
  entriesOfKind,
  geminiEntry,
  askRulesEntry,
  opencodePermissionEntry,
  createdOpenCodeText,
  GEMINI_SETTINGS_REL,
  ASK_RULES_REL,
  type LedgerEntry,
  type LedgerRead,
  type EntryOf,
  markerUnusableText,
  markerRemedy,
  markerFixText,
  markerDefectText,
  noMarkerRemedy,
  installRefusal,
  contentRecord,
  fileRecord,
  modeText,
  linkRecord,
  recordHolds,
  checkRecord,
  readOwnedContent,
  jsonValueRecord,
  owns,
  LEDGER_UNUSABLE_CAUSE,
  carriedKitRecord,
  readKitHomeRecord,
  KIT_ENTRY_PATH,
  KIT_ENTRY_PATHS,
  KIT_HOME_RECORD_REL,
  MARKER_REL,
  isLedgerPath,
  blockLineSpans,
  IGNORE_BLOCK_RELS,
  IGNORE_OPEN,
  IGNORE_CLOSE,
  backupContentRecord,
  outermostBackups,
  carriedBackups,
  type BackupEntry,
  type BackupOrigin,
  type LedgerScope,
  type AppendedBlock,
  type BlockSeparator,
  type AskRuleLedger,
  type GeminiLedger,
  type OpenCodePermissionLedger,
  installedAgents,
  agentsToRecord,
  entryHolds,
  wholeFileEntryRels,
  type InstalledAgents,
  type InstallMarkerRead,
  type KitHomeRecordRead,
  type MarkerDefect,
  type MarkerRemedy,
} from "./install-marker.js";
// Red-team B3 of plan 33.1-29 (D-18): the ONE way a JSON file the user owns is edited, as text. Only
// the value that changes is spliced into the original bytes; see the module header. No I/O.
import {
  readJsonText,
  keyCount,
  memberNamed,
  documentValue,
  appendElements,
  addMember,
  sameJsonValue,
  firstDuplicateKey,
  valueOf,
} from "./json-text.js";
// Phase 34 D-11: the one registry of supported host tools. Pure data, imports nothing, so this edge
// keeps install/ free of scripts/ imports (33.1 D-18/D-28).
import {
  CLAUDE_CODE_LEVEL_FLOOR,
  HOST_SKILL_DIRS,
  HOST_TOOLS,
  KIT_ROUTE,
  OPENCODE_CONFIG_REL,
  OPENCODE_RULE_SCOPE,
  POINTER_LINE,
  agentCommand,
  agentFlag,
  carriesKitRoute,
  commandContextFromRecord,
  entryOwners,
  findClaudeOnPath,
  hostFootprint,
  hostForFlag,
  hostPointers,
  launchInvoke,
  launchLiveNote,
  launchSession,
  routeCarriers,
  reachVia,
  scriptCommand,
  strandedBy,
  type HostAdapterKind,
  type HostTool,
  type LaunchHost,
  type RouteFacts,
} from "./host-tools.js";
// Phase 36 D-13: the one state path authority. Constants only, imports nothing, so this edge keeps install/
// free of scripts/ imports. STATE_ROOTS is the one protected root list isPruneProtected reads.
import {
  BOARD_DONE_ARCHIVE_REL,
  BOARD_REL,
  CONTEXT_ARCHIVE_REL,
  LAYOUT_MARKER_CONTENT,
  LAYOUT_MARKER_REL,
  LEGACY_BOARD_REL,
  LEGACY_HANDOFFS_REL,
  LEGACY_STATE_ROOT_REL,
  MEMORY_BANK_REL,
  CONTEXT_REL,
  CONTEXT_THREADS_IGNORE_RULE,
  MIGRATE_STAGING_REL,
  NFR_CATALOG_REL,
  PROGRESS_REL,
  QUEUE_CLAIMED_REL,
  QUEUE_PENDING_REL,
  STATE_ROOT_REL,
  STATE_ROOTS,
  TICKETS_REL,
  TRACEABILITY_REL,
  TRACE_DIR_REL,
  BUDGETS,
  FACTORY_CONFIG_REL,
} from "./state-layout.js";
// Phase 38 (plan 38-03, D-09, D-10, D-17): the v3 state migrate's planner and its proof. Pure functions over bytes the
// installer reads; the module imports nothing outside install/ and node:, so this edge keeps install/ free of scripts/.
import {
  budgetEntryNames,
  contextArchiveListing,
  contextFolderRel,
  contextTicketIds,
  fileBytesFinding,
  formatFinding,
  markerState,
  migrateListing,
  migratedContextTicketIds,
  movedRel,
  planContextArchive,
  planStateMigrate,
  proveStateMigrate,
  stripControlChars,
  type ContextArchivePlan,
  type ContextEntryKind,
  type ContextFolder,
  type ContextTicketIds,
  type LegacyFile,
  type MigrateInputs,
  type MigratePlan,
  type StateFinding,
} from "./state-migrate.js";
// Phase 34.1 D-02: the agent checkbox list as a pure state machine (key decoding, steps, frames, rows). It imports
// nothing and does no I/O; pickAgents below is its raw-mode reader.
import { HIDE_CURSOR, decodeKeys, initialPicker, pickerRows, render, restoreTerminal, step, type PickerRow, type PickerState } from "./agent-picker.js";
// DC-3 (brief 33.1-GAP-PLANNING-BRIEF.md): the ONE reader of a user-controlled path. Every read
// this file makes of a path in the user's repository goes through it, and so does every copy whose
// source is such a path (the copy is written from its bytes). It decides the file type before it
// opens anything, so a FIFO, directory, socket or device is never read, never written and never
// hangs the run. Node stdlib only, read-only, sibling module inside install/.
//
// readForWrite (red-team of plan 33.1-26) is the one question every write under TARGET asks first:
// it walks the path with lstat and answers `create`, `ok` (a regular file, never a link) or
// `blocked` (a link, a special file, or a non-directory on the way). directoryComponent is the same
// rule for the directories mkdirp creates, and unreadState is the one wording of an unread state.
import {
  readUserFile,
  readForWrite,
  wayTo,
  kindAt,
  isRecordedAbsolute,
  directoryComponent,
  unreadState,
  isOwnLink,
  gone,
  pathLimitProblem,
  writeAccessProblem,
  TREE_MAX_ENTRIES,
  USER_FILE_MAX_BYTES,
  realTargetPath,
  realPathThroughExisting,
  pathNodes,
  kitHomeOverlap,
  type PathNode,
  sameRecordedPath,
  treeRecord,
  canonicalPathSpelling,
  absoluteSpelling,
  findRepoTop,
  markerFoldersBelowTop,
  type UserFileRead,
  type UserWriteRead,
} from "./user-file.js";
// Phase 46 (plan 46-05, D-09, D-10): the npx-mode marker's name, its one validator and the source spelling an npx
// install records. Imports nothing, so install/ still imports nothing from scripts/.
import { NPX_VERSION_ENV, npxVersionProblem, npxSourceSpec } from "./npx-marker.js";
// Phase 47 (plan 47-24, GAP-47-15-R07, CON-07): the one CON-07 risk-pin line and its pure check. It imports nothing, and
// the structure validator and the host state checker print the same line from the same module, so install/ still
// imports nothing from scripts/.
import { consultRiskPinFindings } from "./consult-pin.js";
import { DELIVERY_OPEN_PR_RETIRED } from "./delivery.js";

// --- argument parsing (INSTALL-03), layered over the TARGET/INSTALL_MODE env overrides ---
//   --check    run the non-mutating doctor (INSTALL-05): verify every referenced path resolves,
//              name the FIRST failure with its referencing file, mutate nothing
//   --strict   (with --check) promote WARN findings to a nonzero exit
let ARG_TARGET = "";
let YES = false;
let ALLOW_SELF = false;
let ARG_SYMLINK = false;
let CHECK = false;
let STRICT = false;
// Phase-17 (Plan 17-01) mode flags. Recognized by the arg-parse loop here so any other unknown
// arg still exits 2; the modes themselves are NOT wired into a branch yet (Plans 02/03 do that).
let MIGRATE = false;
let UPDATE = false;
let PRUNE_OLD_KIT = false;
// D-32 (plan 33.1-32): the explicit, non-interactive consent to back up every grugops kit file the
// user edited and then refresh the whole kit. `--yes` is NOT this consent: it answers the target
// question, never the question of whether a user's edit may be overwritten.
let BACKUP_EDITED_KIT = false;
// Plan 38-09 (MIGRATE-01): `--dry-run` is the argument spelling of DRY_RUN=1. It sets DRY_RUN below for every mode
// (install, --migrate, --update, --prune-old-kit, --check), so `install --migrate --dry-run` previews the migrate and
// writes nothing. It is not an agent flag.
let ARG_DRY_RUN = false;
// Plan 38-10 (MIGRATE-06, D-14, D-20, D-22): `--archive-done-context` is the opt-in move of finished tickets' context
// folders from CONTEXT_REL to CONTEXT_ARCHIVE_REL, by rename only. It is part of a migrate, so it is valid only with
// --migrate; without it no context folder is listed or moved.
let ARCHIVE_DONE_CONTEXT = false;
// A VALUE-TAKING FLAG WITH NO VALUE IS BAD USAGE (red-team L4 of plan 33.1-34). `--target` is the one
// value-taking flag. With no value (the last argument, `--target=`, or followed by another flag) it used
// to leave ARG_TARGET empty, and resolveTarget then fell back to TARGET or the current directory: the
// run went ahead on a directory the human did not name. Every usage error reaches the one exit below.
let USAGE_ERROR: string | null = null;
// D-01 (phase 34.1): the agents named by per-agent flags, as registry ids in the order given. Each flag is spelled
// by host-tools.ts agentFlag and recognised only by hostForFlag, so there is no flag list here. SELECTION (plan
// 34.1-06, D-03) reads this set first; what install writes per agent follows SELECTION from plan 34.1-08.
const SELECTED_BY_FLAG = new Set<string>();
let flagHost: HostTool | null = null;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--target" || a.startsWith("--target=")) {
    const value = a === "--target" ? argv[++i] : a.slice("--target=".length);
    if (value === undefined || value === "" || (a === "--target" && value.startsWith("--"))) {
      USAGE_ERROR =
        "--target needs a directory (usage: node install/install.js --target <repo>, or --target=<path> for a " +
        "path that begins with --)";
      break;
    }
    ARG_TARGET = value;
  } else if (a === "--yes" || a === "-y") {
    YES = true;
  } else if (a === "--allow-self" || a === "--force") {
    ALLOW_SELF = true;
  } else if (a === "--symlink") {
    ARG_SYMLINK = true;
  } else if (a === "--check") {
    CHECK = true;
  } else if (a === "--strict") {
    STRICT = true;
  } else if (a === "--migrate") {
    MIGRATE = true;
  } else if (a === "--update") {
    UPDATE = true;
  } else if (a === "--prune-old-kit") {
    PRUNE_OLD_KIT = true;
  } else if (a === "--backup-edited-kit") {
    BACKUP_EDITED_KIT = true;
  } else if (a === "--dry-run") {
    ARG_DRY_RUN = true;
  } else if (a === "--archive-done-context") {
    ARCHIVE_DONE_CONTEXT = true;
  } else if ((flagHost = hostForFlag(a)) !== null) {
    SELECTED_BY_FLAG.add(flagHost.id);
  } else {
    USAGE_ERROR = `unknown argument: ${a}`;
    break;
  }
}
// D-25 (phase 34.1): an agent flag chooses what install writes. --check, --update and --prune-old-kit write no agent's
// files, so combining one of them with an agent flag is bad usage, refused through the one usage exit below before
// anything is read or written.
if (USAGE_ERROR === null && SELECTED_BY_FLAG.size > 0 && (CHECK || UPDATE || PRUNE_OLD_KIT)) {
  const given = HOST_TOOLS.filter((h) => SELECTED_BY_FLAG.has(h.id)).map(agentFlag).join(" ");
  const modes = [CHECK ? "--check" : "", UPDATE ? "--update" : "", PRUNE_OLD_KIT ? "--prune-old-kit" : ""]
    .filter((m) => m !== "")
    .join(" ");
  USAGE_ERROR =
    `agent flags (${given}) cannot be combined with ${modes}: agent flags choose what install writes, and ${modes} ` +
    `writes no agent's files` +
    (CHECK ? `; --check reads the agents from the install record (${MARKER_REL}), not from flags` : "");
}
if (USAGE_ERROR === null && ARCHIVE_DONE_CONTEXT && !MIGRATE) {
  USAGE_ERROR =
    "--archive-done-context is valid only with --migrate: it moves finished tickets' context folders as part of a " +
    "migrate, and without --migrate there is no migrate to be part of";
}
if (USAGE_ERROR !== null) {
  process.stderr.write(`install.js: ${USAGE_ERROR}\n`);
  process.exit(2);
}

// import.meta.dirname (Node 22+) replaces the .mjs's dirname(fileURLToPath(import.meta.url)).
const SCRIPT_DIR = import.meta.dirname;
const GRUGOPS_SRC = process.env.GRUGOPS_SRC
  ? resolve(process.env.GRUGOPS_SRC)
  : resolve(SCRIPT_DIR, "..");
// The argument loop above has run, so `--dry-run` (ARG_DRY_RUN) and DRY_RUN=1 set the one preview flag alike.
const DRY_RUN = process.env.DRY_RUN === "1" || ARG_DRY_RUN;
// D-05: default to COPY (symlink is opt-in via --symlink / INSTALL_MODE=symlink). Copy is the
// only mode that behaves identically on every platform; symlinks broke the dogfood.
//
// ONLY THE TWO MODES (red-team B2 of plan 33.1-33, brief DC-2). Any other value used to run as a
// link install and be recorded verbatim in the marker's installMode, so a marker holding "banana" was
// install's own. The marker's reader now accepts only "copy" or "symlink" (install-marker.ts
// installMarkerProblems), so any other value is refused here as bad usage, before anything is written.
const INSTALL_MODE: "copy" | "symlink" = (() => {
  if (ARG_SYMLINK) return "symlink";
  const env = process.env.INSTALL_MODE;
  if (env === undefined || env === "" || env === "copy") return "copy";
  if (env === "symlink") return "symlink";
  process.stderr.write(`install.js: INSTALL_MODE must be copy or symlink (it is ${JSON.stringify(env).slice(0, 80)})\n`);
  process.exit(2);
})();

// NPX_VERSION (phase 46, plan 46-05, D-09, threat T-46-11): the package version when the grugops npm bin
// (install/grugops.ts) started this run, else null. The bin sets GRUGOPS_NPX_VERSION (NPX_VERSION_ENV) to the version in
// its own package.json and GRUGOPS_SRC to its package root. An absent or empty value is a run from a checkout. Any other
// value is accepted only when npx-marker.ts npxVersionProblem finds it equal to the version in <GRUGOPS_SRC>/package.json
// under the name grugops; otherwise the run stops here with exit 2, before the target is resolved and before anything is
// read from it or written. Under npx mode every printed command is the `npx grugops@<v>` form (host-tools.ts
// scriptCommand), the `source:` banner lines name npxSourceSpec(NPX_VERSION), and writeMarker records it as `source`
// (D-10). Nothing guesses npx mode from npm's own variables or an `_npx` path (46-RESEARCH E1).
const NPX_VERSION: string | null = (() => {
  const marker = process.env[NPX_VERSION_ENV];
  if (marker === undefined || marker === "") return null;
  const pkg = readUserFile(join(GRUGOPS_SRC, "package.json"));
  const problem = npxVersionProblem(marker, pkg.state === "ok" ? pkg.text : null);
  if (problem === null) return marker;
  process.stderr.write(`install.js: ${problem}. The grugops npx launcher sets this variable; unset it to run from a checkout.\n`);
  process.exit(2);
})();
// SOURCE_LINE: what the `source:` banner lines name, the package spec under npx (never the npm cache path, which npm may
// delete) and the checkout path otherwise.
const SOURCE_LINE = NPX_VERSION === null ? GRUGOPS_SRC : npxSourceSpec(NPX_VERSION);
// D-11 (plan 46-05, threat T-46-13): under npx the kit source is a folder in npm's cache, which npm may delete, so a
// symlink install would leave links into it that later dangle. Symlink mode (--symlink or INSTALL_MODE=symlink) is
// therefore refused under npx with exit 2, before the target is resolved and before anything is read from it or
// written; a run from a checkout keeps it.
if (NPX_VERSION !== null && INSTALL_MODE === "symlink") {
  process.stderr.write(
    `install.js: symlink mode needs a grugops checkout; under npx grugops@${NPX_VERSION} the install is a copy. ` +
      `Drop --symlink and unset INSTALL_MODE or set it to copy.\n`,
  );
  process.exit(2);
}
// SOURCE_NAME and COMPLETE_SOURCE (plan 46-05, 46-RESEARCH Pattern 3): how a message names the kit source this run
// reads, and the complete source it asks the user to re-run from. From a checkout they are the wording every message
// used before (`the kit checkout at <GRUGOPS_SRC>`, `a complete kit checkout`), byte for byte; under npx they name the
// package (`the grugops@<v> package`, `a complete copy of the grugops@<v> package`), never the npm cache path.
const SOURCE_NAME = NPX_VERSION === null ? `the kit checkout at ${GRUGOPS_SRC}` : `the grugops@${NPX_VERSION} package`;
const COMPLETE_SOURCE = NPX_VERSION === null ? "a complete kit checkout" : `a complete copy of the grugops@${NPX_VERSION} package`;

// resolveGrugopsHome: mirror install.sh's resolve_grugops_home. Empty-string GRUGOPS_HOME must
// also fall back (the sh :- colon form). Resolve via os.homedir() so the Windows home (USERPROFILE)
// matches Git Bash $HOME. Spelled by user-file.ts canonicalPathSpelling, the one spelling of every path
// install records (plan 34-11, D-19, WIN-1): forward slashes on Windows so the materialized KIT= line is
// byte-identical to the sh side, and unchanged on POSIX, where a backslash is a filename byte and
// folding it would name another directory (full Windows parity is UNKNOWN - verify).
// GIVEN_KIT_HOME (plan 34.1-56, D-42, review WR-37): the kit home this run was given, the GRUGOPS_HOME it was started
// with when that is set and not blank, resolved and spelled by canonicalPathSpelling; null when none was given. It holds
// the three reads of process.env.GRUGOPS_HOME this module makes (no other read of it exists). GRUGOPS_HOME is this value,
// or the default `~/.grugops` when it is null. Under `--check` the doctor reads it in one place, to recognise a kit home
// moved by hand (the moved-kit FAIL in doctor()'s kit-root cross-check); its `given:` header line reads GRUGOPS_HOME.
// Null means no kit home was given, and then a moved kit home is not detected. A given kit home is reported as moved
// only when its own kit-home record was written for the recorded kit home and nothing is at the recorded path (plan
// 34.1-58, D-45, review CR-08): a deleted kit home, or one whose agent-factory alone is missing, gets the observed FAIL
// on the absent kit, never "moved" to a kit home another repository may use.
const GIVEN_KIT_HOME: string | null =
  process.env.GRUGOPS_HOME && process.env.GRUGOPS_HOME.trim() ? canonicalPathSpelling(resolve(process.env.GRUGOPS_HOME)) : null;
const GRUGOPS_HOME = GIVEN_KIT_HOME ?? canonicalPathSpelling(resolve(homedir(), ".grugops"));
const KIT_ROOT = canonicalPathSpelling(resolve(GRUGOPS_HOME, "agent-factory"));
// KIT_COPY_SOURCE: the directory copyKit copies to KIT_ROOT (copyKit spells the same join for the fs
// census). seedRoot reads a DRY_RUN's seed from it (red-team L2 of plan 33.1-34).
const KIT_COPY_SOURCE = join(GRUGOPS_SRC, "agent-factory");

// readlineSync: read a single line from stdin (fd 0) synchronously, byte by byte until newline or
// EOF. Used only for the interactive prompts (the target question, and D-32's edited-kit question);
// --yes / non-TTY never reach the first, and the second is asked only at a terminal.
//
// EAGAIN IS WAITED OUT, NOT READ AS END OF INPUT (plan 33.1-32). Once anything touches
// process.stdin, libuv puts a terminal's fd 0 into non-blocking mode, and a read with no key pressed
// yet throws EAGAIN. Before, that throw ended the loop, so the answer read as "" (the default) before
// the human typed anything. Measured under script(1) on darwin. The wait is a synchronous sleep on
// a private SharedArrayBuffer (Atomics.wait), so nothing else runs meanwhile.
//
// readStdin is THE ONE READ of standard input (the line prompts and the agent checkbox list, plan 34.1-12): it fills
// `buf` from fd 0 and returns the byte count, waiting out EAGAIN; 0 means end of input or a read error, which every
// caller treats as "no more input".
const STDIN_WAIT = new Int32Array(new SharedArrayBuffer(4));
function readStdin(buf: Buffer): number {
  for (;;) {
    try {
      return readSync(0, buf, 0, buf.length, null);
    } catch (e) {
      if ((e as { code?: unknown }).code === "EAGAIN") {
        Atomics.wait(STDIN_WAIT, 0, 0, 25);
        continue;
      }
      return 0;
    }
  }
}
function readlineSync(): string {
  const chunks: number[] = [];
  const buf = Buffer.alloc(1);
  for (;;) {
    const n = readStdin(buf);
    if (n <= 0) break;
    if (buf[0] === 0x0a) break; // newline
    chunks.push(buf[0]);
  }
  return Buffer.from(chunks).toString("utf8");
}

// pickAgents (phase 34.1, D-02): the raw-mode reader of the agent checkbox list. The list itself (keys, steps, frames)
// is install/agent-picker.ts; this shell only moves bytes. It hides the cursor, puts standard input in raw mode, reads
// it through readStdin (16 bytes at most per read, one key per read in practice), decodes each chunk, applies each key
// and repaints. It answers the confirmed checkbox list, or null when the list was cancelled: Ctrl-C (byte 0x03, which
// raises no SIGINT in raw mode) or the end of input. THE TERMINAL IS ALWAYS RESTORED on every exit this process
// controls (plan 34.1-16, review IN-18): the cursor is hidden as the first statement inside the try, and the finally
// block hands process.stdout.write and stdin.setRawMode, bound to their streams, to agent-picker.ts restoreTerminal,
// which shows the cursor (and a newline), then turns raw mode off, each step in its own try. A failure of one step never
// skips the other, and the restore never throws, so on confirm, cancel, end of input or a thrown error (setRawMode(true)
// included) the error that ended the list is the one the caller sees. RESIDUAL: a SIGTERM or SIGHUP while the list is
// open ends the process inside the synchronous read loop, where no JavaScript runs, so the cursor can stay hidden;
// whether Node turns raw mode off then is UNKNOWN - verify (review IN-18 says it does; this plan did not run it).
// install/README.md gives the remedy (`tput cnorm`). Nothing in the loop exits the process; the caller refuses through
// refuseSelection after this returns. Reached only when standard input and
// standard output are both terminals (the SELECTION_WHY gate below); no environment variable or file feeds it keys.
function pickAgents(rows: readonly PickerRow[], checked: readonly boolean[]): readonly boolean[] | null {
  const stdin = process.stdin;
  if (typeof stdin.setRawMode !== "function") return null;
  let state: PickerState = initialPicker(checked);
  let answer: readonly boolean[] | null = null;
  let carry = "";
  let lines = 0;
  const buf = Buffer.alloc(16);
  const paint = (): void => {
    const frame = render(state, rows, lines, process.stdout.columns);
    process.stdout.write(frame.text);
    lines = frame.lines;
  };
  try {
    process.stdout.write(HIDE_CURSOR);
    stdin.setRawMode(true);
    paint();
    read: for (;;) {
      const n = readStdin(buf);
      if (n <= 0) break; // end of input: cancelled
      const decoded = decodeKeys(buf.toString("latin1", 0, n), carry);
      carry = decoded.carry;
      for (const key of decoded.keys) {
        const next = step(state, key);
        if ("done" in next) {
          if (next.done === "confirm") answer = next.checked;
          break read;
        }
        state = next;
      }
      paint();
    }
  } finally {
    restoreTerminal({ write: process.stdout.write.bind(process.stdout), setRawMode: stdin.setRawMode.bind(stdin) });
  }
  return answer;
}

// --- resolve TARGET (INSTALL-03; phase 46, plan 46-02, D-13): --target flag > TARGET env > the git top level of the
// current folder (user-file.ts findRepoTop) > the current folder. The last three are the prompt's default; non-TTY or
// --yes takes the default without prompting (CI-safe). npx keeps the caller's folder, so without the top-level default
// a run from `repo/sub` installed into `repo/sub` (research E1). Resolved to absolute before any write. ---
// TARGET_FROM_WALK_UP: whether TARGET is the top level findRepoTop found from the current folder (no --target, no TARGET,
// and no typed answer at the prompt), so the D-15 home refusal below can say the top level found is the home directory
// rather than that the user named it.
let TARGET_FROM_WALK_UP = false;
// TARGET_FROM_ENV (plan 46-11, review WR-01): whether TARGET is the TARGET environment variable (no --target, and no
// typed answer at the prompt), so the existing-folder refusal and the npx note below can say where the value came from.
// TARGET is a common variable name in build tools and CI images, so it can be set without the user meaning it.
let TARGET_FROM_ENV = false;
function defaultTarget(): string {
  if (process.env.TARGET) {
    TARGET_FROM_ENV = true;
    return resolve(process.env.TARGET);
  }
  const top = findRepoTop(process.cwd());
  if (top === null) return process.cwd();
  TARGET_FROM_WALK_UP = true;
  return top;
}
function resolveTarget(): string {
  if (ARG_TARGET) return canonicalPathSpelling(resolve(ARG_TARGET));
  const def = defaultTarget();
  if (YES || !process.stdin.isTTY) return canonicalPathSpelling(def);
  // No-target modes never install INTO a repo (WR-02): --update is kit-home-only and
  // --prune-old-kit only removes backups install recorded (plan 33.1-40). Do NOT ask "install into which
  // repo?" for them. --update ignores the answer entirely, so take the default silently; prune
  // still needs a repo root to scan, so it asks its own mode-appropriate question.
  if (UPDATE) return canonicalPathSpelling(def);
  if (PRUNE_OLD_KIT) {
    process.stdout.write(`Prune grugops backups in which repo? [${canonicalPathSpelling(def)}] `);
    const pruneAns = readlineSync().trim();
    if (pruneAns) {
      TARGET_FROM_WALK_UP = false;
      TARGET_FROM_ENV = false;
    }
    return canonicalPathSpelling(pruneAns ? resolve(pruneAns) : def);
  }
  // Interactive confirm-the-default prompt (synchronous one-line read of stdin).
  process.stdout.write(`Install grugops into which repo? [${canonicalPathSpelling(def)}] `);
  const ans = readlineSync().trim();
  if (ans) {
    TARGET_FROM_WALK_UP = false;
    TARGET_FROM_ENV = false;
  }
  return canonicalPathSpelling(ans ? resolve(ans) : def);
}
const TARGET = resolveTarget();

// --- D-15 home-directory refusal (ALWAYS-ON; phase 46, plan 46-02): install, --migrate, --check and --prune-old-kit
// never act on the home directory. This is an explicit rule, not a side effect of the kit-home overlap guard below
// (which only sees the home when the kit home is under the target, and runs after --check and --prune-old-kit have
// already exited). It sits right after TARGET is resolved and before DOCTOR_MARKER_READ, so a refused run reads no
// marker in the home folder, prints nothing on stdout and writes nothing. TARGET and homedir() are compared by real path
// (realPathThroughExisting), falling back to their spelling when a real path cannot be read. Skipped only for --update,
// which never reads its target, so running it from ~ keeps working (decision checkpoint option-a, 2026-11-28). Neither
// DRY_RUN nor --allow-self exempts it. ---
if (!UPDATE) {
  const home = homedir();
  const realOrSpelling = (p: string): string => realPathThroughExisting(p) ?? canonicalPathSpelling(resolve(p));
  if (realOrSpelling(TARGET) === realOrSpelling(home)) {
    process.stderr.write(
      TARGET_FROM_WALK_UP
        ? `refusing: the git top level found from ${process.cwd()} is your home directory (${home}). grugops installs into a repository, not the home folder; pass --target <repo>.\n`
        : `refusing: the target is your home directory (${home}). grugops installs into a repository, not the home folder; pass --target <repo>.\n`,
    );
    process.exit(1);
  }
  // The npx note (plan 46-11, review WR-01): under npx (NPX_VERSION, D-09), a run whose target came from the TARGET
  // environment variable says so on stderr, because TARGET is a common variable name in build tools and CI images and can
  // be set without the user meaning it. Inside this `!UPDATE` scope because --update reads no target; uninstall.ts prints
  // the same note. A checkout run never prints it: every installer test passes TARGET through the environment, so a
  // checkout-mode note would add a stderr line to every one of those runs.
  if (NPX_VERSION !== null && TARGET_FROM_ENV) {
    process.stderr.write(
      `note: the target ${TARGET} comes from the TARGET environment variable, not from the git top level of the current folder; ` +
        `unset TARGET, or pass --target, to choose the folder.\n`,
    );
  }
}

// DOCTOR_MARKER_READ (phase 34.1 gap round 3, D-36, review WR-21): under `--check`, the one read of this target's install
// marker. The doctor checks it, and COMMAND_CONTEXT below takes the doctor's printed kit home and install mode from it,
// so the two read one marker. Null in every other mode: a run that chooses the kit home itself passes no record.
const DOCTOR_MARKER_READ: InstallMarkerRead | null = CHECK ? readInstallMarker(TARGET) : null;
// COMMAND_CONTEXT (phase 34.1 gap round 2, D-33, WR-19; gap round 3, D-36, WR-21): how a command this run prints is
// invoked, built once by host-tools.ts commandContextFromRecord (the one owner), for every command it prints
// (agentCommand's fourth argument, scriptCommand's second). The script directory is this script's own, so a printed
// command names install.js and uninstall.js by their absolute paths and runs from any directory. The kit home and the
// install mode come from:
//   --check: the marker the doctor checks (DOCTOR_MARKER_READ). When it reads `ok` (install's own record for this
//     directory), the printed install commands carry the kit home and install mode it records, whatever kit home or
//     mode the `--check` run was given, so following one writes the kit where the record says and does not move the
//     install (WR-21). A kit home moved by hand is the exception: the record then names a kit home that holds no kit,
//     and such a command copies a kit back there, so the doctor's moved-kit FAIL names that (plan 34.1-56, D-42, WR-37)
//     when the given kit home's own kit-home record was written for the recorded kit home and nothing is at the
//     recorded path (plan 34.1-58, D-45, review CR-08).
//     When there is no usable marker (absent, unreadable, or `unbound`, another directory's record, never read for
//     this), they carry this run's own GRUGOPS_HOME and INSTALL_MODE.
//   install, --migrate, --update, --prune-old-kit: this run's own GRUGOPS_HOME and INSTALL_MODE (no record is passed).
//     Such a run chooses the kit home itself, so its printed commands repeat the invocation the user gave. When it
//     writes the kit, writeMarker records this run's kit home and mode (kitFromThisRun), so the commands match the
//     marker it leaves; taking the kit home from the marker as it was before the run would print the old one, and
//     following that command would move the install back. One case does not match: when the run writes no kit file
//     and Claude Code stays installed after it (for example `--codex` with a new GRUGOPS_HOME over a Claude Code
//     install), writeMarker keeps the previous marker's installMode, and its grugopsHome and kitRoot while that kit root
//     still resolves (RECOV-04), so the marker can hold an older kit home than the one this run's printed commands carry.
// The kit home is a path, the default `~/.grugops` included (D-38, plan 34.1-47, review WR-25), so every printed
// command, of either binary, states `GRUGOPS_HOME=<dir>` and an exported GRUGOPS_HOME in the user's shell cannot change
// where it puts or reads the kit. A printed install command states its install mode as `INSTALL_MODE=<copy|symlink>`,
// the one spelling install.js accepts for both modes, and never carries `--symlink` (D-38, plan 34.1-48, review WR-25:
// an exported INSTALL_MODE turned a printed copy-mode remedy into a symlink install). Every path is in
// canonicalPathSpelling's one spelling. Declared after TARGET (the marker read needs it); no module-level statement
// above calls agentCommand, scriptCommand or the doctor's command helpers below, which run only from functions and
// branches after this line. The doctor's unbound-marker WARN names COMMAND_CONTEXT.kitHome, the kit home its printed
// install step copies the kit into (plan 34.1-41, D-36), so the user sees where that step puts the kit before running it.
// The kit checkout (plan 34.1-37, D-36, review WR-23; plan 34.1-48, D-38): `src` is this run's GRUGOPS_SRC (this
// script's own checkout when none was given), in the one spelling. Every printed command states it as
// `GRUGOPS_SRC=<src>`, this checkout included, so the doctor's stale-adapter remedy renders from the checkout the doctor
// compared, an install's printed commands use the checkout the install used, and an exported GRUGOPS_SRC in the user's
// shell cannot change either. The marker records no checkout, so this always comes from the run.
const COMMAND_CONTEXT = commandContextFromRecord(DOCTOR_MARKER_READ, {
  scriptDir: canonicalPathSpelling(SCRIPT_DIR),
  kitHome: GRUGOPS_HOME,
  installMode: INSTALL_MODE,
  src: canonicalPathSpelling(GRUGOPS_SRC),
  npxVersion: NPX_VERSION,
});
// --- an install in a folder between the current folder and the target (phase 46, plan 46-12, review WR-02, gap G-46-6):
// before phase 46 a run with no target installed into the current folder, so an install an earlier version wrote may sit
// in `repo/sub` while this run, from `repo/sub` with no --target and no TARGET, uses the git top level `repo` (D-13).
// Without a word, an install laid down a second copy at `repo`. When the target came from the walk-up
// (TARGET_FROM_WALK_UP), every folder from the current folder up to, not including, the top level that holds an install
// marker (user-file.ts markerFoldersBelowTop, an lstat probe that reads nothing) gets one stderr warning with the
// commands that update or remove that install (agentCommand with no agent flag: an install with no agent flag into a
// folder that holds a marker uses the agents that marker records, and an uninstall with none removes every agent). The
// run goes on and its exit code does not change: D-13 keeps the top level as the target, and the maintainer chose to
// warn. Install, --migrate, --check and --prune-old-kit print it, before their branches below; --update reads no target
// and prints none. A target named with --target, TARGET or a typed answer is the user's choice and is not checked. ---
if (!UPDATE && TARGET_FROM_WALK_UP) {
  for (const folder of markerFoldersBelowTop(process.cwd(), MARKER_REL)) {
    process.stderr.write(
      `warning: ${folder}/${MARKER_REL} records a grugops install in a folder inside the git top level ${TARGET}, which ` +
        `this run uses as its target. To update that install instead, run ` +
        `\`${agentCommand("install.js", canonicalPathSpelling(folder), [], COMMAND_CONTEXT)}\`; to remove that install, run ` +
        `\`${agentCommand("uninstall.js", canonicalPathSpelling(folder), [], COMMAND_CONTEXT)}\`.\n`,
    );
  }
}
// DOCTOR_KIT_HOME and DOCTOR_KIT_ROOT (plan 34.1-50, D-38, review WR-24): the one kit home a `--check` run reads, and
// its agent-factory in canonicalPathSpelling's one spelling. It is COMMAND_CONTEXT's, so the doctor's header (`home:`
// and `kit:`), the kit-root cross-check's rule source, the stat checks of the kit, the kit VERSION read, the
// stale-adapter wording and the stale-adapter render (transformAdapter's kit root) read the kit home its printed
// commands state: an `ok` marker's recorded kit home, else this run's own (an absent, unreadable or unbound marker).
// Before, the printed commands took the record's while every check took this run's GRUGOPS_HOME, so a plain `--check` on
// an install with a kit home other than the default FAILed "kit-root sources DISAGREE (stale/moved install)", and the
// printed remedy could not clear it. A kit home moved by hand FAILs as "kit home moved" when `--check` is given the new
// kit home (GRUGOPS_HOME, held in GIVEN_KIT_HOME), naming both, with a by-hand remedy that writes no kit (plan 34.1-56,
// D-42, review WR-37), and only when the given kit home's own kit-home record was written for the recorded kit home and
// nothing is at the recorded path (plan 34.1-58, D-45, review CR-08). A deleted kit home, or one whose agent-factory
// alone is missing, is not reported as moved: the kit stat line FAILs on the absent kit. It is not detected when
// `--check` is given no GRUGOPS_HOME: then the kit stat line FAILs on the absent kit and the printed install commands
// copy a kit to the recorded kit home. The DISAGREE FAILs fire when the
// marker's kitRoot or the adapter's KIT= line disagrees with the recorded kit home. The doctor names this run's own kit
// home in two places: one header line, when it differs, as not used, and the moved-kit FAIL. Outside `--check`
// COMMAND_CONTEXT is this run's, so both equal GRUGOPS_HOME and KIT_ROOT; only the doctor reads them. Held by the
// "WR-24 census" in install/agents-record.test.ts.
const DOCTOR_KIT_HOME = canonicalPathSpelling(COMMAND_CONTEXT.kitHome);
const DOCTOR_KIT_ROOT = canonicalPathSpelling(resolve(DOCTOR_KIT_HOME, "agent-factory"));

// THE DOCTOR'S COMMANDS (phase 34.1 gap round 2, D-33, D-31; DI-08). Every doctor remedy that asks the user to run
// install.js prints its command from the helpers below, so the command runs as printed from any directory, with the
// kit home and the install mode COMMAND_CONTEXT holds (host-tools.ts agentCommand with COMMAND_CONTEXT, the one
// builder): the ones install's own marker for this directory records when the doctor reads it `ok`, whatever this
// `--check` run was given, and this run's own otherwise (gap round 3, D-36, WR-21; see COMMAND_CONTEXT above).
//
// Why they are flag-less: `--check` takes no agent flag (D-25) and speaks for the agents the marker records. install.js
// with no agent flag chooses that same recorded set when it runs unattended (D-03), and at a terminal it shows the
// agent list with them checked (D-02). With no marker, or one the doctor cannot use, install detects the agents here
// or refuses and names the agent flags; the remedy text says so where that applies. The one doctor note that names a
// single agent (the nothing-installed note) keeps that agent's flag and does not use these.

/** The doctor's install command: `agentCommand("install.js", TARGET, [], COMMAND_CONTEXT)` (no agent flag). */
function doctorInstallCommand(): string {
  return agentCommand("install.js", TARGET, [], COMMAND_CONTEXT);
}

/** The doctor's check command: `agentCommand("install.js", TARGET, [], COMMAND_CONTEXT, ["--check"])` (D-25). */
function doctorCheckCommand(): string {
  return agentCommand("install.js", TARGET, [], COMMAND_CONTEXT, ["--check"]);
}

/**
 * THE --migrate SAME-RUN COMMAND (phase 34.1 gap round 2, D-31, DI-09; D-33): `agentCommand("install.js", TARGET,
 * agents, COMMAND_CONTEXT, ["--migrate"])`, the command that runs --migrate again for `agents`, with this run's kit home
 * and install mode. Every --migrate remedy that asks for a re-run prints it: the one migrate INCOMPLETE banner
 * (printMigrateIncomplete) and the handoffs backup's never-clobber abort. Called under MIGRATE, and by the pre-v3
 * state-layout refusal of a plain install (plan 36-12, 2026-10-21, D-05), which prints it as the remedy with the agents
 * named by flag.
 *
 * `agents` (plan 34.1-61, 2026-10-17, D-47, WR-43): the handoffs backup's abort and the migrate arms pass SELECTION; the
 * pre-write refusal of a --migrate run passes only the agents the user named (by flag or at the agent list), and none
 * otherwise, which gives the --migrate command with no agent flag. It takes them as a parameter and reads no selection
 * const, so it may run from inside the selection (refuseSelection). It reads one argv flag, ARCHIVE_DONE_CONTEXT, which
 * the argument parse assigns before any caller runs: a run given `--archive-done-context` prints it after `--migrate`,
 * so the command run as printed archives the context folders too.
 */
function migrateCommand(agents: readonly HostTool[]): string {
  return agentCommand("install.js", TARGET, agents, COMMAND_CONTEXT, [
    "--migrate",
    ...(ARCHIVE_DONE_CONTEXT ? (["--archive-done-context"] as const) : []),
  ]);
}

// DOCTOR_NO_FLAG_CLAUSE: what install does with no agent flag, printed after doctorInstallCommand() by the remedies
// whose marker is absent or not this directory's record (notInstalled, the unbound-marker WARN; markerUnreadable prints
// no install command, D-37), and (plan 34.1-61, 2026-10-17, D-47, WR-41, WR-42) after the flag-less install command of
// the pre-write refusal's closing when no agent flag and no agent list named the agents (printInstallIncomplete). It
// states SELECTION_WHY's chain in order: at a terminal the agent list (pickAgents); unattended, the agents a usable
// marker records (INSTALLED_BEFORE), else the agents detected here (detectedHosts), else refuseSelection, which names
// every agent flag.
const DOCTOR_NO_FLAG_CLAUSE =
  "with no agent flag, install shows the agent list at a terminal; unattended, it chooses the agents a usable marker " +
  "records, else the agents detected here, else it refuses and names the agent flags";

// NOTHING_WRITTEN_LINE (plan 34.1-61, 2026-10-17, D-47): the one line the install and the migrate INCOMPLETE banners
// (printInstallIncomplete, printMigrateIncomplete) print in place of a command when the only cause is a user's own file
// at the marker path (a foreign read, D-44, D-45: nothing to fix, so no step
// follows "leave it"). Declared here, above the agent selection, because the pre-write refusal can now run from inside
// it (refuseSelection), and a const declared later would still be in its temporal dead zone there.
const NOTHING_WRITTEN_LINE = "  Nothing was written in the target or the kit home.";

// Materialization sentinels — byte-identical to uninstall.ts. Declared HERE (before the doctor) so
// the doctor's adapter KIT= parser can reference them under --check; materializeAdapter on the
// install path below reuses these same definitions verbatim (mirrors install.sh's relocation).
const MAT_OPEN = "# <!-- grugops:materialized-kit -->";
const MAT_CLOSE = "# <!-- /grugops:materialized-kit -->";
const MAT_SLOT = "# 1. (installed) the absolute kit path the installer wrote above this line.";

// --- The SECOND materialization slot: the provenance banner (D-14) -------------------------------
//
// WHAT IS WRONG WITHOUT IT. Every rendered agent adapter opens its body with a banner naming
// `node scripts/generate-role-adapters.js`. That command exists in a grugops CHECKOUT and in no
// installed repository, so a target's own copy of the file tells its reader to run something the
// repository does not contain, and says nothing about where the model line actually comes from.
// Nothing in a target may name a command the target cannot run.
//
// KIT_BANNER IS THE GENERATOR'S OWN LINE, BYTE-EQUAL BY CONSTRUCTION. It is the value of
// `PROVENANCE` in scripts/generate-role-adapters.ts, em dash included. It is restated here rather
// than imported for the reason install/ restates every cross-boundary literal it needs: this module
// imports nothing from scripts/ (D-18/D-28), and the generator module cannot be imported by anything
// at all — it writes seventeen files at load. The restatement is a hand-synced literal, which is
// this repository's named second systemic failure class, so it carries TWO mechanical guards:
//   - a case in install/install.test.ts reads the generator's SOURCE TEXT and asserts byte equality
//     with this constant, and asserts the same literal appears exactly once in each committed kit
//     adapter, so the pin is anchored to the emitted bytes and not only to two source spellings;
//   - the agents loop below asserts EXACTLY ONE recognised banner per rendered adapter and refuses
//     by name on zero or on two or more, so a generator rewording that stops matching is loud
//     rather than silent. The silent direction — match nothing, leave every target naming a command
//     it cannot run, stay green — is the one this floor exists for.
// The sentinel is NOT added to the generator's output: scripts/adapter-byte-baseline.test.ts freezes
// the committed adapter bytes against a pinned commit, so moving them is a different decision from
// this one. It is not declared in agent-factory/packaging/subagent.frontmatter.md either: that file
// carries no such string today, nothing reads markdown at install time, and a declaration with no
// mechanical reader would be a sixth hand-synced copy rather than an authority.
const KIT_BANNER =
  "<!-- GENERATED — do not hand-edit. Re-run: node scripts/generate-role-adapters.js -->";

// The injected block's sentinel pair, in the same style as MAT_OPEN/MAT_CLOSE and handled by the
// same one state machine, so the strip-then-inject contract and its CR-01 bounded removal cover
// both slots identically. These are bare HTML comments because the banner sits in the document
// body, not inside the shell fence the kit block lives in.
const BAN_OPEN = "<!-- grugops:target-banner -->";
const BAN_CLOSE = "<!-- /grugops:target-banner -->";

// The replacement text, written to be TRUE IN A TARGET. It names the install re-run and states
// where that command is run from, and it names the configuration file the model line comes from.
// It names NO preset and NO alias (D-12: no provenance block is added to a target adapter, and the
// model line stays the only per-target byte the dial contributes), and it makes no claim about what
// any model costs.
const TARGET_BANNER =
  "<!-- GENERATED — do not hand-edit. This file is written by the grugops installer. To refresh " +
  "it, re-run `node install/install.js --target <this repository>` from the grugops checkout. The " +
  "model line comes from .grugops/factory.config.json in this repository — set it there, not here. -->";

// ---------------------------------------------------------------------------
// THE INSTALL-TIME ADAPTER RENDER (phase 29.2 — D-01, D-02, D-05, D-06).
//
// THE MIRROR'S INPUTS ARE DECLARED HERE, ABOVE THE DOCTOR, FOR THE REASON THE MATERIALIZATION
// SENTINELS ABOVE RECORD FOR THEMSELVES. `renderAdaptersInMirror` is a hoisted declaration and
// reaches its caller wherever that caller sits — but the constants its BODY reads are `const`
// bindings, and a `const` is in its temporal dead zone until the module reaches it. The `--check`
// doctor runs from an early-exit branch far above the install run, so leaving these beside the
// function would make the doctor's staleness comparison throw a reference error at the moment it
// first mattered. The function itself stays where it is; only its inputs moved.
//
// A target repository may carry a `models` block at .grugops/factory.config.json, and the seventeen
// sub-agent adapters that repository loads must carry the aliases that block resolves to. The
// `model:` line has exactly ONE renderer in this tree — scripts/generate-role-adapters — so the
// installer does not re-implement any part of it. It mirrors that generator's committed import
// closure into a temp tree, drops the TARGET's own configuration file in as the one new input,
// spawns the mirrored generator, and hands the rendered bytes to materializeAdapter() below.
//
// THE SPAWN IS THE BOUNDARY, AND IT IS WHAT PRESERVES D-18/D-28 RATHER THAN REVERSING IT. install/
// still imports nothing from scripts/: a path literal joined against GRUGOPS_SRC and handed to
// cpSync adds NO EDGE to this module's import graph, while an `import` statement naming a scripts/
// module would. A host still runs the committed installer with the scripts/ layer absent — it then
// gets a named refusal from the missing-twins branch below, never a silent wrong answer.
//
// THE RENDER RUNS FROM GRUGOPS_SRC, NEVER FROM THE KIT HOME (D-02). Install is invoked as
// `node install/install.js` out of a checkout, so GRUGOPS_SRC is always present; a target refresh
// is a re-run of install from that checkout. copyKit ships nothing new into $GRUGOPS_HOME and its
// contract is byte-unchanged.
//
// THE TWIN LIST IS THE GENERATOR'S IMPORT CLOSURE AND MUST TRACK IT. It is hand-written rather than
// derived, and that is the same deliberate trade scripts/adapters-freshness.ts records above its own
// copy: deriving it would mean writing a grammar for "what does this module import" inside an
// installer, which is a second grammar of exactly the kind this milestone exists to delete. The
// trade is acceptable only because the FAILURE DIRECTION IS LOUD — an unmirrored import makes the
// mirrored generator fail to resolve it and exit non-zero, the fail-closed branch below reports a
// render that did not run, and R-5 then installs NO adapter at all rather than a stale one. It can
// never quietly install while one file short.
//
// THE LIST IS EIGHT. The first four are the generator and the modules it has read through since
// phase 29.1. Plan 47-07 added four more, because the generator now also writes every other host's
// role sub-agent set: scripts/host-subagents.js renders those files, scripts/generate-host-entries.js
// is where host-subagents takes its frontmatter and path checks from, scripts/is-entry.js is that
// module's entry check, and install/host-tools.js is the host registry the generator and
// host-subagents both read. install/host-tools.js is a COPY into the mirror, never an import of this
// module, so the spawn boundary above is unchanged. canonical-frontmatter.js is still NOT in the
// closure — the generator reads frontmatter through frontmatter.js — so mirroring it would copy a
// file nothing in the mirror opens. install.test.ts pins both the membership and the integer.
const GENERATOR_TWINS: string[] = [
  "scripts/generate-role-adapters.js",
  "scripts/kit-model.js",
  "scripts/frontmatter.js",
  "scripts/model-tiers.js",
  "scripts/host-subagents.js",
  "scripts/generate-host-entries.js",
  "scripts/is-entry.js",
  "install/host-tools.js",
];

// The kit sources the mirrored generator reads. agent-factory/config is DELIBERATELY ABSENT, and
// that absence is load-bearing: it is what makes D-06 true BY CONSTRUCTION. The resolver tries
// .grugops/factory.config.json first and agent-factory/config/factory.config.json second, first
// existing file wins WHOLE — so a second candidate that cannot exist inside the mirror is a
// shadowing that cannot recur inside a target's render.
const GENERATOR_KIT_SOURCES: string[] = ["agent-factory/roles", "agent-factory/packaging"];

// The mirror's module-type declaration. The committed twins are ES modules with a BARE `.js`
// extension, and Node decides that from the nearest package.json `type` field. A mkdtemp directory
// under the system temp root has no package.json above it, and implicit-ESM detection for a bare
// `.js` only became the default in Node 22.12 — on 22.0 through 22.11 the mirrored generator would
// die with a syntax error about an import statement, and R-5 would turn that into an install that
// laid down no adapter at all. One file at the mirror root states the fact outright: no directory
// is added, no dependency is introduced, and the mirror stops depending on which Node minor the
// host happens to run.
const MIRROR_PACKAGE_JSON = '{"type":"module"}\n';

// THE RESOLUTION READER PROBE (R-1, D-04).
//
// D-04 wants the run to report the resolution, and the "derive the set, assert the count" rule wants
// the announced member count cross-checked against a listing this side derived itself. Both need the
// announced payload — and the grammar that payload is written in belongs to scripts/model-tiers.ts,
// which install/ does not import (D-18/D-28).
//
// THE TWO RULES ARE RECONCILED BY SPAWNING, NOT BY COPYING. This fixed source is written into the
// mirror beside the twins and run there with the generator's stdout on its stdin. It imports the
// MIRRORED ./model-tiers.js by a relative specifier — which resolves inside the mirror exactly as
// the generator's own imports do, with no file-URL conversion and no path interpolation — calls the
// module's own exported reader, and prints ONE JSON line back. install.ts parses that one line and
// nothing else, so the installer holds NO copy of either announcement prefix and this module's
// import graph is untouched. A second hand-synced spelling of a cross-boundary literal is this
// repository's named second systemic failure class, and its drift direction here is the worst one:
// the reader stops finding the line exactly when the emitter stops announcing.
//
// THE SOURCE IS A FIXED LITERAL WITH NO INTERPOLATION (T-29.2-06). Nothing derived from the target,
// from argv or from the environment reaches it; it is written into the 0700 mkdtemp directory and
// invoked by an absolute join()-built path with `shell` unset.
//
// The `.mjs` extension makes it unambiguously an ES module whatever any package.json says.
//
// BOTH DIALS, ONE PROBE, ONE LINE (plan 34-15, D-20, WR-03). The generator announces two
// resolutions: the MODEL assignment and the EFFORT assignment. The probe reads both through the
// module's own two readers and prints them on its one line as `results` (model) and `effortResults`
// (effort), so the installer reads both announcements the same way, at the same site, and still
// holds no copy of either prefix.
const RESOLUTION_PROBE_REL = "grugops-read-resolution.mjs";
const RESOLUTION_PROBE_SOURCE = [
  "// Written into a temp mirror by the grugops installer and removed with it. It exists so the",
  "// installer can read the resolution the generator announced without importing the module that",
  "// owns that grammar: the reader stays where it is declared, and the installer holds no copy of",
  "// the marker. Reads the generator's stdout from stdin; prints one JSON line.",
  'import { resolvedAssignmentsIn, resolvedEffortAssignmentsIn } from "./model-tiers.js";',
  'let input = "";',
  'process.stdin.setEncoding("utf8");',
  "for await (const chunk of process.stdin) input += chunk;",
  "process.stdout.write(",
  "  JSON.stringify({",
  "    results: resolvedAssignmentsIn(input),",
  "    effortResults: resolvedEffortAssignmentsIn(input),",
  '  }) + "\\n",',
  ");",
  "",
].join("\n");

// ---------------------------------------------------------------------------
// Kit-set derivation (KIT-02 / D-18, AMENDED BY D-28). The installer SELF-DERIVES the adapter and
// skill sets by reading $GRUGOPS_SRC at run time; it carries NO hand-listed adapter or skill name.
// Laying down seventeen adapters instead of one therefore requires no installer edit.
//
// THE DERIVATIONS THEMSELVES NOW LIVE IN ./kit-source.ts, AND ARE DEFINED THERE ONCE (D-28,
// closing CR-02). They used to be defined HERE and again, hand-synced, in install/uninstall.ts —
// the declared BYTE-IDENTICAL PAIR the foundation guards' set-literal inventory recorded. That pair
// drifted twice inside phase 27: round 1 re-synced it, then plan 27-22 moved this file onto statSync
// and left uninstall.ts on Dirent flags, so a symlinked source adapter installed here and was never
// removed there. The fix is structural — one authority per predicate — so the definitions moved out
// and both installers now ask the same module. Do not re-inline a copy; read kit-source.ts's header
// for the full contract (fail-loud null-versus-empty, the statSync file-ness rule, the
// flat-directory contract) and for why it still does NOT import scripts/kit-model.ts.
//
// The root is passed EXPLICITLY on every call (D-22): kit-source resolves no root of its own, so
// GRUGOPS_SRC as resolved above stays this file's single source of truth for where the kit is.
// Every call is taken AT ITS USE SITE rather than cached — the doctor and the install paths run at
// different points in the process, so a cached snapshot could go stale.
// ---------------------------------------------------------------------------

// carriesSlot: the ROUTING signal (D-06). Whether a source file is materialized or plain-copied is
// decided by the presence of the resolver slot line in its OWN body — never by a hard-coded filename.
// That is what makes all seventeen adapters resolvers with no name list anywhere, and it removes the
// by-name special case the old call site used to carve out for one skill. The test is whole-line
// equality, matching transformAdapter's own `line === MAT_SLOT` injection test exactly, so routing
// and injection can never disagree.
//
// It is asked over text already read (plan 33.1-31): the kit plan reads each source ONCE through
// readUserFile (red-team of plan 33.1-26, DC-3: GRUGOPS_SRC and the render mirror are paths the user
// controls too, so a FIFO or a /dev/zero link there must neither hang nor flood the read), and routes
// on those bytes. It replaced srcCarriesSlot(path), which read the source a second time.
function carriesSlot(text: string): boolean {
  return text.split("\n").includes(MAT_SLOT);
}

// targetAdapterFiles: the derived adapter set mapped into the TARGET's .claude/agents directory.
// Propagates the null (it is the same derivation wearing a different path prefix); each caller
// decides what an unknown set means for it, rather than the helper deciding for all of them.
function targetAdapterFiles(): string[] | null {
  const files = srcAdapterFiles(GRUGOPS_SRC);
  return files === null ? null : files.map((f) => join(TARGET, ".claude", "agents", f));
}

// STALE KIT ADAPTERS (plan 39-10, D-13; Phase 39 RESEARCH Open Question 3, threats T-39-18..20). A kit version can stop
// shipping an adapter: Phase 39 retired `.claude/agents/grugops-software-engineer.md` for the three engineer level
// adapters. The generator only writes and install's adapter set is srcAdapterFiles(GRUGOPS_SRC), so before this the
// retired file stayed in an upgraded target and nothing named it. Claude Code still loads every file in
// `.claude/agents/`, and on the Reduced tier (a default session, no runtime-enforced grant) the coordinator can spawn it.
//
// THE SET IS DERIVED, NEVER LISTED: every kit-true `file` entry of `ledger` at `.claude/agents/grugops-<name>.md` whose
// basename this kit source does not ship, and that is still present in the target (a file already gone loads nothing,
// and the next ledger drops its record by the carry rules). No retired name is written down anywhere. `held` is the one
// ownership answer (install-marker.ts owns): the path still holds what the record says install wrote.
//
// REPORT ONLY (the install contract: never delete user content). Nothing here removes, renames or writes the file.
// Install reports each member with a counted verify (exit 3) and the doctor with a FAIL; the human removes the file.
// A held record is carried into the next ledger (reportStaleKitAdapters), so a later uninstall still removes the file
// while it is unchanged; a file the user edited is reported as theirs and is not recorded. Null: the kit source's
// adapter directory could not be read, so no comparison was possible (each caller prints a note saying so).
//
// WHAT THIS KIT SHIPS IS THE ADAPTER DIRECTORY AND THE RENDER (plan 39-10, Rule 1 deviation). A name the kit source's
// adapter directory carries, or the install-time render of its role corpus produced in this run (RENDERED_ADAPTERS,
// recorded by buildKitPlan's and the doctor's render), is shipped. A checkout whose adapter directory is short while
// its role corpus is whole is a damaged checkout (the render-disagreement refusal and WARN name it), not a kit that
// retired those adapters: without the render half this check would tell the user to delete adapters the kit still
// makes. With no render in this run (it did not run, or failed) the adapter directory alone answers.
//
// THE PRESENCE PATH (plan 39-13, review WR-06; threats T-39-29, T-39-30). The ledger path above sees only what the
// ledger records, and a ledger can have nothing to say: a repository last installed before kit files entered the
// ledger, or an absent ledger. Such a target can still hold a retired adapter Claude Code loads. A malformed ledger
// reaches this path only from the doctor: install refuses over it first (INSTALL_REFUSAL) and prints no note. A
// marker that cannot be read stops install and the doctor alike before this path (review WR-11).
// unrecordedStaleAdapters names every `.claude/agents/grugops-<name>.md` file present in the target that this
// kit does not ship (the same shipped rule, shippedAdapter) and that the ledger, when `ok`, holds no kit-true record of.
// The set is derived from the target's directory, the ledger, the kit source and the render; no retired name is written
// down. Each member is a `note`, not a counted verify or a FAIL: install cannot tell whether an earlier install wrote
// the file, so it claims no ownership, and an upgrade keeps its exit status. The note repeats on every run until the
// file is gone. This path also only reads: nothing is removed, renamed, written or recorded for the file.
let RENDERED_ADAPTERS: readonly string[] | null = null;
// HOST_SET_RENDER (phase 47, plan 47-11, D-20, D-22): the bytes of every non-Claude host's role sub-agent set, as this
// run's mirror render produced them, keyed by the target-relative path. THE SET is never taken from here: it is
// srcHostSubagentFiles(GRUGOPS_SRC, id), the committed files, the same lister the freshness gate and uninstall use; the
// render supplies only each member's BYTES, so the target's `models.hosts` reaches the written files. Filled once per
// run by captureHostSets, inside a render's callback (the mirror exists only there): by buildKitPlan's render when
// Claude Code is chosen, else by writeHostSubagentSets' own render. Null: no render ran in this run yet. `problems`
// names each set member the render did not produce or that could not be read back. Declared above the doctor so no
// early branch meets it in its temporal dead zone; the doctor never reads it.
type HostSetRender =
  | { readonly ok: true; readonly bytes: ReadonlyMap<string, Buffer>; readonly problems: ReadonlyMap<string, string> }
  | { readonly ok: false; readonly reason: string };
let HOST_SET_RENDER: HostSetRender | null = null;
// ADAPTER_PATH: the one spelling of a kit adapter's repo-relative path in the target, for both paths.
const ADAPTER_PATH = /^\.claude\/agents\/(grugops-[^/]+\.md)$/;
// shippedAdapter: the one shipped rule (the kit source's adapter directory, or this run's render), for both paths.
const shippedAdapter = (shipped: readonly string[], name: string): boolean =>
  shipped.includes(name) || (RENDERED_ADAPTERS ?? []).includes(name);
interface StaleKitAdapter {
  readonly rel: string;
  readonly record: string;
  readonly held: boolean;
}
function staleKitAdapters(ledger: LedgerRead): readonly StaleKitAdapter[] | null {
  const shipped = srcAdapterFiles(GRUGOPS_SRC);
  if (shipped === null) return null;
  const out: StaleKitAdapter[] = [];
  for (const e of entriesOfKind(ledger, "file")) {
    if (!e.kit) continue;
    const name = ADAPTER_PATH.exec(e.path)?.[1];
    if (name === undefined || shippedAdapter(shipped, name)) continue;
    try {
      lstatSync(join(TARGET, ...e.path.split("/")));
    } catch (err) {
      const code = errCode(err);
      if (code === "ENOENT" || code === "ENOTDIR") continue;
    }
    out.push({ rel: e.path, record: e.content, held: owns(ledger, TARGET, e.path, "file").owned });
  }
  return out.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0));
}
// staleAdapterText: the ONE wording of a stale-adapter finding, for install's verify and the doctor's FAIL alike.
function staleAdapterText(s: StaleKitAdapter): string {
  if (s.held) {
    return (
      `${s.rel} — this kit version no longer ships ${s.rel}. Claude Code still loads it, and on the Reduced tier the ` +
      `coordinator can spawn it; delete it by hand when you no longer need it. Install never deletes it, and uninstall ` +
      `removes it while it is unchanged.`
    );
  }
  return (
    `${s.rel} is an adapter an earlier kit installed and you have since edited or replaced, so it is yours. This kit ` +
    `version no longer ships it, and Claude Code still loads it; review it and delete it by hand if you do not use it. ` +
    `Install never deletes it, and uninstall leaves it.`
  );
}
// staleAdaptersSkippedText: the note when the kit source's adapter directory could not be read (uninstall.ts
// reportUnrecordedKitPaths wording).
const staleAdaptersSkippedText = (): string =>
  `.claude/agents/ — cannot read ${join(GRUGOPS_SRC, ".claude", "agents")}, so the check for adapters an earlier ` +
  `install wrote that this kit version no longer ships is skipped. No adapter is deleted either way.`;

// unrecordedStaleAdapters: the presence path (see STALE KIT ADAPTERS). `paths` are repo-relative and sorted by byte
// order. An absent target adapter directory is an empty list (nothing there to load). A target directory that exists
// but cannot be listed is `unreadable` (its error code), never read as empty: nothing was read, so nothing is known.
// Null: the kit source's adapter directory could not be read, the same null staleKitAdapters returns.
interface UnrecordedStaleAdapters {
  readonly paths: readonly string[];
  readonly unreadable: string | null;
}
function unrecordedStaleAdapters(ledger: LedgerRead): UnrecordedStaleAdapters | null {
  const shipped = srcAdapterFiles(GRUGOPS_SRC);
  if (shipped === null) return null;
  const recorded = new Set<string>();
  if (ledger.state === "ok") {
    for (const e of entriesOfKind(ledger, "file")) if (e.kit) recorded.add(e.path);
  }
  let names: string[];
  try {
    names = readdirSync(join(TARGET, ".claude", "agents"));
  } catch (err) {
    const code = errCode(err);
    if (code === "ENOENT" || code === "ENOTDIR") return { paths: [], unreadable: null };
    return { paths: [], unreadable: code };
  }
  const paths: string[] = [];
  for (const n of names) {
    const rel = `.claude/agents/${n}`;
    const name = ADAPTER_PATH.exec(rel)?.[1];
    if (name === undefined || shippedAdapter(shipped, name) || recorded.has(rel)) continue;
    paths.push(rel);
  }
  return { paths: paths.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)), unreadable: null };
}
// ledgerSays: why the install ledger cannot vouch for a file, in the presence note's words.
const ledgerSays = (ledger: LedgerRead): string =>
  ledger.state === "absent" ? "is absent" : ledger.state === "malformed" ? "could not be read" : "has no record of it";
// unrecordedStaleAdapterText: the ONE wording of a presence note, for install and the doctor alike.
const unrecordedStaleAdapterText = (rel: string, why: string): string =>
  `${rel} — this kit version does not ship it, and the install ledger ${why}, so ` +
  `install cannot tell whether an earlier install wrote it. Claude Code still loads every file in \`.claude/agents/\`. ` +
  `Check it by hand and delete it if you do not use it; install never deletes it.`;
// unrecordedAdaptersUnreadableText: the note when the target's own adapter directory could not be listed.
const unrecordedAdaptersUnreadableText = (code: string): string =>
  `.claude/agents/ — cannot list ${join(TARGET, ".claude", "agents")} (${code}), so the check for unshipped grugops ` +
  `adapters the install ledger has no record of is skipped. No adapter is deleted either way.`;

// STALE RUNNABLES (plan 43.1-02, D-02, D66; threats T-43.1-03, T-43.1-04). A kit version can stop shipping a runnable
// destination: plan 43.1-02 gave the skip-integrity checker a destination no default `node --test` glob matches (see
// DESTINATION NAMES at RUNNABLES). writeMarker carries a held kit-false record forward, so before this an upgraded
// target kept the earlier file, still recorded, and a host's own plain `node --test` still ran it.
//
// THE SET IS DERIVED, NEVER LISTED: every kit-false `file` entry of the previous ledger whose path is a direct child of
// `tools/grugops/` (STALE_RUNNABLE_PATH: one name, never `.` or `..`, nothing deeper) that no RUNNABLES destination
// names, and that is still present in the target by lstat (a file already gone runs nothing, and the next ledger drops
// its record by the carry rules). No retired runnable name is written down anywhere. `held` is the one ownership answer
// (install-marker.ts owns): the path still holds exactly the bytes and mode the record says install wrote, no link is
// followed on the way, and a hard link is refused.
//
// WHY INSTALL MAY REMOVE HERE (D-02, the human's decision of 2026-11-19). Install never removed a file before this. A
// held member is install reversing its own recorded write, under the rule uninstall's reverseFile already applies to
// every recorded file: removed only while owns answers owned, and owns is asked again just before the removal. The
// bytes there are exactly what install wrote, so this removes no user content. DRY_RUN prints `would-remove` and
// changes nothing. Nothing is recorded here: once the file is gone, writeMarker's carry rule drops its entry (its record
// no longer holds). A removal that fails, or a file still present after it, is a counted verify and the file is left.
//
// WHAT IS LEFT. A member that is not held (edited, replaced, or reached through a link on the way) is the user's. It is
// left byte for byte and named in a counted verify (exit 3), and the same carry rule drops its record, so a later
// uninstall leaves it too. Only an `ok` previous ledger is asked: with no ledger nothing is removed (a malformed one
// stops install before this, INSTALL_REFUSAL).
//
// THE PRESENCE PATH (unrecordedStaleRunnables, the unrecordedStaleAdapters shape): every `.js` entry directly in
// `tools/grugops/` that no RUNNABLES destination names and that the ledger, when `ok`, holds no kit-false record of.
// Install cannot tell who wrote such a file, so it claims nothing: one `note` each, no verify, no exit change, and
// nothing removed or recorded. The note repeats on every run until the file is gone.
const STALE_RUNNABLE_PATH = /^tools\/grugops\/(?!\.\.?$)[^/]+$/;
// shippedRunnable: a repo-relative path this kit writes as a runnable (a RUNNABLES destination).
const shippedRunnable = (rel: string): boolean => RUNNABLES.some(([, dest]) => dest === rel);
const byRelPath = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
interface StaleRunnable {
  readonly rel: string;
  readonly held: boolean;
}
function staleRunnables(ledger: LedgerRead): readonly StaleRunnable[] {
  const out: StaleRunnable[] = [];
  for (const e of entriesOfKind(ledger, "file")) {
    if (e.kit || !STALE_RUNNABLE_PATH.test(e.path) || shippedRunnable(e.path)) continue;
    try {
      lstatSync(join(TARGET, ...e.path.split("/")));
    } catch (err) {
      const code = errCode(err);
      if (code === "ENOENT" || code === "ENOTDIR") continue;
    }
    out.push({ rel: e.path, held: owns(ledger, TARGET, e.path, "file").owned });
  }
  return out.sort((a, b) => byRelPath(a.rel, b.rel));
}
// staleRunnableText: the ONE wording of a stale runnable, for the removal (and its preview) and for the verify.
function staleRunnableText(s: StaleRunnable): string {
  if (s.held) {
    return (
      `${s.rel} (this kit version no longer ships it, and a plain \`node --test\` in this repository can run it when ` +
      `its name matches Node's default test globs; install wrote it, recorded it in the install ledger, and it still ` +
      `held exactly that)`
    );
  }
  return (
    `${s.rel} is a runnable an earlier kit installed, and it no longer holds what the install ledger records install ` +
    `wrote there (you have since edited or replaced it, or a link is on its way), so it is yours and was left in ` +
    `place. This kit version no longer ships it, and a plain \`node --test\` in this repository may run it; delete it ` +
    `by hand if you do not use it.`
  );
}
// staleRunnableNotRemovedText: the one wording of a held stale runnable whose removal did not take (`what` says how).
const staleRunnableNotRemovedText = (rel: string, what: string): string =>
  `${rel} ${what}. It was left in place; remove it by hand, since a plain \`node --test\` in this repository may run it.`;
// unrecordedStaleRunnableText: the one wording of a presence note (unrecordedStaleAdapterText's shape).
const unrecordedStaleRunnableText = (rel: string, why: string): string =>
  `${rel} — this kit version does not ship it, and the install ledger ${why}, so install cannot tell whether an ` +
  `earlier install wrote it. A plain \`node --test\` in this repository may run it when its name matches Node's ` +
  `default test globs. Check it by hand and delete it if you do not use it; install never deletes it.`;
// retireStaleRunnables (plan 43.1-02, D-02): install's half of STALE RUNNABLES, called in the install run directly after
// materializeRunnable(), so it covers a plain install and a --migrate that continues into the install run. Then, whatever
// the ledger's state, the presence path: one uncounted note per unrecorded `.js` entry this kit does not ship.
function retireStaleRunnables(): void {
  if (PREVIOUS_LEDGER.state === "ok") {
    for (const s of staleRunnables(PREVIOUS_LEDGER)) {
      if (!s.held) {
        verify(staleRunnableText(s));
        continue;
      }
      const path = join(TARGET, ...s.rel.split("/"));
      if (DRY_RUN) {
        report("would-remove", staleRunnableText(s));
        continue;
      }
      // Asked again at the removal: owned only while the path still holds the record, no link followed on the way.
      const own = owns(PREVIOUS_LEDGER, TARGET, s.rel, "file");
      if (!own.owned) {
        verify(staleRunnableText({ rel: s.rel, held: false }));
        continue;
      }
      try {
        unlinkSync(path);
      } catch (err) {
        verify(staleRunnableNotRemovedText(s.rel, `could not be removed (${errCode(err)})`));
        continue;
      }
      if (!gone(path)) {
        verify(staleRunnableNotRemovedText(s.rel, "is still present after its removal"));
        continue;
      }
      report("removed", staleRunnableText(s));
    }
  }
  const unrecorded = unrecordedStaleRunnables(PREVIOUS_LEDGER);
  if (unrecorded.unreadable !== null) {
    report(
      "note",
      `tools/grugops/ — cannot list ${join(TARGET, "tools", "grugops")} (${unrecorded.unreadable}), so the check for ` +
        `programs there that this kit version does not ship is skipped. Nothing is deleted either way.`,
    );
    return;
  }
  for (const rel of unrecorded.paths) report("note", unrecordedStaleRunnableText(rel, ledgerSays(PREVIOUS_LEDGER)));
}
// unrecordedStaleRunnables: the presence path (see STALE RUNNABLES). `paths` are repo-relative and sorted by byte order.
// An absent `tools/grugops/` is an empty list. One that exists but cannot be listed is `unreadable` (its error code),
// never read as empty. It only reads.
function unrecordedStaleRunnables(ledger: LedgerRead): { readonly paths: readonly string[]; readonly unreadable: string | null } {
  const recorded = new Set<string>();
  if (ledger.state === "ok") {
    for (const e of entriesOfKind(ledger, "file")) if (!e.kit) recorded.add(e.path);
  }
  let names: string[];
  try {
    names = readdirSync(join(TARGET, "tools", "grugops"));
  } catch (err) {
    const code = errCode(err);
    if (code === "ENOENT" || code === "ENOTDIR") return { paths: [], unreadable: null };
    return { paths: [], unreadable: code };
  }
  const paths = names
    .map((n) => `tools/grugops/${n}`)
    .filter((rel) => rel.endsWith(".js") && STALE_RUNNABLE_PATH.test(rel) && !shippedRunnable(rel) && !recorded.has(rel));
  return { paths: paths.sort(byRelPath), unreadable: null };
}

// report / mkdirp / sameContent / isoStamp: install-side helpers declared HERE (above the doctor +
// the early --update / --prune-old-kit / --migrate branches) so those early branches — which run
// before the original install run — can call them (transitively, via copyKit → dirsSameContent →
// sameContent) without tripping the const temporal dead zone (mirrors the MAT_* relocation above
// the doctor). copyKit is reached from the early --update branch, and it walks dirsSameContent
// (D-09 differs-only no-op), which calls sameContent — so sameContent MUST be initialized first.
const report = (label: string, msg: string): void => console.log(`  ${label.padEnd(14)} ${msg}`);

// verify (27-13): a `verify`-status finding — something the run could NOT do and the human must
// resolve. Mirrors uninstall.ts's `report("verify", ...)` shape exactly, and additionally COUNTS the
// findings so the closing banner cannot claim completion over a class the run silently installed
// nothing for (T-27-59). Declared here beside report/mkdirp/sameContent, above the doctor and the
// early --update / --prune-old-kit / --migrate branches, so those branches can call it without
// tripping the const temporal dead zone.
let VERIFY_FINDINGS = 0;
const verify = (msg: string): void => {
  VERIFY_FINDINGS += 1;
  report("verify", msg);
};

// unreadState (DC-3, plan 33.1-26) moved into ./user-file.ts with readForWrite, so the wording of an
// unread state has one home for both the reader and the write gate.

// errCode: the error code a thrown fs error carries, or "UNKNOWN".
const errCode = (e: unknown): string => {
  const code = (e as { code?: unknown }).code;
  return typeof code === "string" && code !== "" ? code : "UNKNOWN";
};

// THE STATE LAYOUT (phase 36, plan 36-12, 2026-10-21, D-01). The one probe of which state layout the target is on,
// decided by board-file presence alone; the layout marker is never read here (seedState writes it on a fresh layout
// only, plan 37-13; Phase 38's migrate writes it for a migrated repository).
//   current   a board at BOARD_REL and none at LEGACY_BOARD_REL (the v3 layout);
//   pre-v3    no board at BOARD_REL and one at LEGACY_BOARD_REL;
//   both      a board at each (D-02: the v3 layout wins; the pre-v3 root is stale);
//   fresh     neither;
//   { unreadable, code }  either board path could not be asked: its absolute path and the lstat error code.
// Each board path is asked ONE question with lstatSync. Success is present, whatever the entry is (a link or a FIFO
// included: something the user put there is state). ENOENT or ENOTDIR is absent (ENOTDIR: a regular file where a
// directory on the way should be holds no board). ANY OTHER CODE (EACCES, ELOOP, ...) is unreadable, never absent: a
// board that cannot be asked about is not shown to be missing, and reading it as missing would seed a second board
// beside it (the P32 CR-02 bare-catch fail-open class). existsSync is never used here, because it answers false for
// all of these alike.
//
// NAMING (research Pitfall 7): "old layout" already means the v1.0 vendored kit (detectOldLayout, the --migrate
// two-root arm), so this concept is the pre-v3 STATE layout. A function declaration, so it is hoisted: the doctor,
// which runs above the guards, can ask it too (plan 36-13). It reads TARGET and errCode, both initialized before the
// doctor's early exit.
type StateLayout = "current" | "pre-v3" | "both" | "fresh" | { readonly unreadable: string; readonly code: string };

function stateLayout(): StateLayout {
  const boardAt = (rel: string): "present" | "absent" | { readonly unreadable: string; readonly code: string } => {
    const p = join(TARGET, rel);
    try {
      lstatSync(p);
      return "present";
    } catch (e) {
      const code = errCode(e);
      return code === "ENOENT" || code === "ENOTDIR" ? "absent" : { unreadable: p, code };
    }
  };
  const current = boardAt(BOARD_REL);
  if (typeof current === "object") return current;
  const legacy = boardAt(LEGACY_BOARD_REL);
  if (typeof legacy === "object") return legacy;
  if (current === "present") return legacy === "present" ? "both" : "current";
  return legacy === "present" ? "pre-v3" : "fresh";
}

// CREATED_DIRS (CR-02, D-18): every directory under TARGET that mkdirp itself created in this run,
// as a POSIX path relative to TARGET. writeMarker() records each as a `dir` entry of the install ledger, and
// uninstall removes an empty shared-name directory (.claude/, .gemini/, .github/, ...) only when it
// is in that ledger — so an empty directory the user made before the install is never removed.
// Directories outside TARGET (the kit home) are not recorded. The DRY_RUN guard is unchanged: a
// preview creates nothing and records nothing.
const CREATED_DIRS = new Set<string>();

// CREATED_FILES (plan 33.1-28, Gap B / re-review WR-05, D-18): every file under TARGET that THIS run
// created where nothing was before, as a POSIX path relative to TARGET, mapped to the content record
// of what this run wrote there (install-marker.ts contentRecord / linkRecord): the files ensureBlock
// creates to hold a sentinel block (CLAUDE.md, .github/copilot-instructions.md), the AGENTS.md
// linkOrCopy lays down, and the runnables materializeRunnable writes. writeMarker() records it in the
// install ledger as kit-false `file` entries, and uninstall deletes one of those files only when the ledger lists it
// and the file still holds what the record says, so a file the user had before the install (a blank
// Copilot file, a byte-identical AGENTS.md from the minimal copy path) is never deleted. Only a
// successful create is recorded: an append, a skip and a DRY_RUN preview record nothing. The
// inside-TARGET test is mkdirp's.
const CREATED_FILES = new Map<string, string>();
const targetRel = (path: string): string | null => {
  const rel = relative(TARGET, path);
  if (rel === "" || isAbsolute(rel) || rel === ".." || rel.startsWith(`..${sep}`)) return null;
  return canonicalPathSpelling(rel);
};
const recordCreatedFile = (path: string, record: string): void => {
  const rel = targetRel(path);
  if (rel !== null) CREATED_FILES.set(rel, record);
};

// KIT_FILES (plan 33.1-30, Gap B completed, brief DC-2, D-18): what THIS run wrote to each grugops
// skill and adapter file (.claude/skills/<name>/SKILL.md, .claude/agents/<file>.md), as a POSIX path
// relative to TARGET mapped to the content record of what is there now because of this run:
// materializeAdapter records `sha256:` of the final bytes it wrote, and copyKitFile (a skill without the
// slot line; linkOrCopy's job before plan 33.1-31) records `sha256:` of a copy or `link:<source>` of the
// link install makes. A destination that already held exactly those bytes (or that link) is recorded only
// as a CARRY of the previous ledger's kit-true entry, while owns says it still holds (identicalKitDest,
// plan 33.1-37 Task 4); identity with the kit source alone records nothing. A user's edit to a kit file is user content: writeMarker() records this map in the
// install ledger as kit-true `file` entries, and uninstall removes a kit file only while it still holds its record. A DRY_RUN
// preview, a refusal (verify) and a skip of a link or file that is not install's record nothing.
const KIT_FILES = new Map<string, string>();
// KIT_WRITTEN (plan 33.1-32, D-32): true once executeKitPlan ran in this run. When the kit was not
// written, for any reason (no consent, a pre-flight hazard, a failed backup, a kit-plan refusal), the
// kit in the target is still the one the previous marker describes, so writeMarker writes every kit
// field back from that marker and learns nothing from this run (see A RUN THAT WROTE NO KIT FILE in
// writeMarker's header).
let KIT_WRITTEN = false;
// KIT_HOME_WOULD_COPY (plan 34-33): copyKit's own DRY_RUN decision, recorded where it is taken: true when a DRY_RUN
// reported `would-copy` for the kit home, so the real run would put the kit source at KIT_ROOT. Read only by
// adapterRouteAfterRun (install's route-note pass), never recomputed there.
let KIT_HOME_WOULD_COPY = false;
// PLANNED_BYTES (plan 34-33, D-27 point 2): under DRY_RUN, the bytes the real run would leave at a target-relative
// path (POSIX spelling, targetRel), recorded by each DRY_RUN branch that reports would-add, would-copy, would-link or
// would-refresh for a route carrier. A real run records nothing here: the files on disk
// are the state. In memory only; noteStrandingCarriers reads it, and nothing writes it to disk or to a record.
// Declared above the doctor's early exit so no early branch can reach a setPlanned call in its temporal dead zone;
// the doctor never reads it.
const PLANNED_BYTES = new Map<string, Buffer>();
function setPlanned(path: string, bytes: Buffer | string): void {
  const rel = targetRel(path);
  if (rel !== null) PLANNED_BYTES.set(rel, typeof bytes === "string" ? Buffer.from(bytes, "utf8") : bytes);
}
// The target's configuration file, and the two legacy locations --migrate carries one forward from
// (D-04). Declared here, above the doctor's early exit, because the doctor's render asks
// renderConfigInput (red-team B3 of plan 33.1-31); see THE LEGACY CONFIG CARRY below.
const SEEDED_CONFIG = join(TARGET, ".grugops", "factory.config.json");
const LEGACY_CONFIGS: readonly string[] = [
  join(TARGET, "factory.config.json"),
  join(TARGET, "agent-factory", "config", "factory.config.json"),
];
// MIGRATE_CARRY_PENDING: true in a --migrate run over an old layout, from before its kit plan is built.
// That run builds its kit plan ONCE, before its pre-steps move anything, so the configuration the
// render reads is the one planConfigCarry says will be carried (red-team B3 of plan 33.1-31: DRY_RUN
// moved nothing and rendered with no configuration, while the real run rendered with the moved one).
let MIGRATE_CARRY_PENDING = false;
// writtenFileRecord (red-team L1 of plan 33.1-34, brief DC-2): the record of a file THIS run has just
// written at `path`, fileRecord of the bytes it wrote and the mode the file has now (install-marker.ts
// THE FILE MODE), so uninstall treats a later chmod as a user edit. A path whose mode cannot be read back
// is recorded by its bytes alone, as a record from before this rule was, and uninstall says so.
function writtenFileRecord(path: string, bytes: Buffer | string): string {
  try {
    return fileRecord(bytes, lstatSync(path).mode);
  } catch {
    return contentRecord(bytes);
  }
}
const recordKitFile = (path: string, record: string): void => {
  if (DRY_RUN) return;
  const rel = targetRel(path);
  if (rel !== null) KIT_FILES.set(rel, record);
};

// BACKUPS (plan 33.1-40, D-33 (c), review CR-02, deferred row 45): every backup THIS run made in the
// target, by its final POSIX path relative to TARGET, as a `backup` entry of the install ledger: where it
// came from (`origin`), what it was made of (`of`), and its content record taken once the backup is in
// place (install-marker.ts backupContentRecord: a file record, a link record or a tree record, or null
// when it could not be read in full, which prune never removes). writeMarker() records each one. The
// origins: the in-repo agent-factory/ --migrate moves aside (in-repo-kit), a legacy config it renames
// (legacy-config), the legacy handoffs directory LEGACY_HANDOFFS_REL (handoffs) and a kit file the user
// edited, backed up before the kit is refreshed (edited-kit-file, D-32). Kit-home backups are recorded in the kit-home record (copyKit,
// plan 33.1-37), not here.
//
// ONLY THE OUTERMOST. A backup made of a path that holds an earlier backup of this run carries that one
// inside it (--migrate renames agent-factory/config/factory.config.json to a .bak, then moves the whole
// agent-factory/ aside), so the inner entry, whose path is gone, is dropped and the outer tree record
// covers it. A DRY_RUN preview, a path outside the target and a failed backup record nothing.
const BACKUPS = new Map<string, BackupEntry>();
function recordBackup(path: string, origin: Exclude<BackupOrigin, "kit-home">, of: string): void {
  if (DRY_RUN) return;
  const rel = targetRel(path);
  const ofRel = targetRel(of);
  // An entry readLedger would refuse would make the whole ledger malformed, so such a path is not recorded.
  if (rel === null || ofRel === null || rel === ofRel || !isLedgerPath(rel) || !isLedgerPath(ofRel)) return;
  // What this run recorded inside the path it just moved now lives inside this backup.
  for (const k of [...BACKUPS.keys()]) if (k === ofRel || k.startsWith(`${ofRel}/`)) BACKUPS.delete(k);
  BACKUPS.set(rel, { path: rel, kind: "backup", origin, of: ofRel, content: backupContentRecord(TARGET, rel) });
}

// APPENDED_FILES (red-team of plan 33.1-28, R1): every file ensureBlock APPENDED its block to in this
// run. The file was there without a grugops block when this run started, so it is the user's, whatever
// an earlier record says: a user who deleted a file install created and made their own at the same
// name has a file install did not create. writeMarker() drops such a path's kit-false file entry, and this
// rule does not depend on the bytes (appending the block to an empty file produces exactly the bytes a
// create writes, so a content record alone could not tell the two apart).
const APPENDED_FILES = new Set<string>();

// APPENDED_BLOCKS (plan 33.1-33, brief DC-2, red-team carry items 4, 6 and 11; red-team B1 of plan
// 33.1-33): what ensureBlock appended to each file in this run, by POSIX path relative to TARGET, on a
// create and on an append alike: the content record of the block LINES (`<open>\n<body>\n<close>\n`)
// and what the one newline written before them did (`blank-line` or `line-end`; install-marker.ts
// the `block` entry). writeMarker() records each as a `block` entry of the install ledger. Uninstall removes the block lines
// only on this record, and the newline before them only when the record and the bytes around it show
// it is install's, so a user's line inside the block, their trailing blank lines, their final newline
// and a file that held only blank lines all survive, and a repository with no record is left.
const APPENDED_BLOCKS = new Map<string, AppendedBlock>();

// mkdirp (red-team of plan 33.1-26, D-18): make `dir` and every missing directory on the way to it.
// Returns null on success, or a sentence naming the component that stopped it; it never throws.
//
// INSIDE THE TARGET IT WALKS ONE COMPONENT AT A TIME, FROM TARGET DOWN. Each existing component must
// be a real directory by lstat (directoryComponent, the same rule readForWrite applies). A FIFO or a
// regular file where a directory should be used to make every later write throw ENOTDIR, uncaught,
// after other files were already written; a symbolic link on the way used to carry every write
// under it out of the target. Each missing component is created with a NON-recursive mkdirSync,
// which fails on anything that appeared at that name since the check and never follows a link.
// Every directory it creates is recorded in CREATED_DIRS.
//
// OUTSIDE THE TARGET (the kit home) the behaviour is unchanged: one recursive mkdirSync.
const mkdirp = (dir: string): string | null => {
  const rel = relative(TARGET, dir);
  const inTarget = rel === "" || (!isAbsolute(rel) && rel !== ".." && !rel.startsWith(`..${sep}`));
  if (!inTarget) {
    if (!existsSync(dir) && !DRY_RUN) mkdirSync(dir, { recursive: true });
    return null;
  }
  if (DRY_RUN) return null;
  try {
    if (!existsSync(TARGET) && !DRY_RUN) mkdirSync(TARGET, { recursive: true });
  } catch (e) {
    return `${TARGET} could not be created (${errCode(e)})`;
  }
  let cur = TARGET;
  for (const part of rel === "" ? [] : rel.split(sep)) {
    cur = join(cur, part);
    const state = directoryComponent(cur);
    if (state === "fine") continue;
    if (state !== "absent") return `${cur} ${state}`;
    try {
      if (!DRY_RUN) mkdirSync(cur);
    } catch (e) {
      return `${cur} could not be created (${errCode(e)})`;
    }
    CREATED_DIRS.add(canonicalPathSpelling(relative(TARGET, cur)));
  }
  return null;
};

// blockedAt: the one wording of a readForWrite refusal, naming the component that refused and, when
// that component is a directory on the way, the path the write was for.
const blockedAt = (g: { readonly at: string; readonly reason: string }, path: string): string =>
  g.at === path ? `${path} ${g.reason}` : `${g.at} ${g.reason}, on the way to ${path}`;

// writeTargetFile (red-team of plan 33.1-26, D-18): the ONE writer of a whole file under TARGET.
// `how` is readForWrite's answer for `path`, asked by the caller before its DRY_RUN return:
//   `create` writes with an exclusive create (flag "wx"). It refuses anything at the path, a
//            dangling link included (measured on darwin: EEXIST for a dangling link, a link into a
//            missing directory and a link loop), so a create can never follow a link out of the
//            target, and a path that appeared since the gate asked is never overwritten.
//   `ok`     rewrites the regular file (not a link) the gate read. Between the gate and this write a
//            same-user process could swap the path; that window is the residual SUMMARY records.
// Missing directories are made by mkdirp. Every failure is a counted `verify`, never a throw.
function writeTargetFile(path: string, data: string | Uint8Array, how: "create" | "ok", label: string): boolean {
  const why = mkdirp(dirname(path));
  if (why !== null) {
    verify(`${label}: ${why}. Nothing was written to ${path}.`);
    return false;
  }
  try {
    writeFileSync(path, data, { flag: how === "create" ? "wx" : "w" });
    return true;
  } catch (e) {
    verify(`${label}: ${path} could not be written (${errCode(e)}). It was not written.`);
    return false;
  }
}

// isOwnLink (the link a --symlink install made: its readlink names the source path, compared with it
// through user-file.ts sameRecordedPath, the one spelling of a recorded path, since plan 34-21) moved
// into ./user-file.ts in the red-team fixes of plan 33.1-27, so install's "this link is mine" and
// uninstall's "this link may be removed" are one predicate.

// sameContent reads BOTH sides through readUserFile (DC-3, plan 33.1-26): one side is usually a path
// in the user's repository (a linkOrCopy or materializeRunnable destination, a file inside the
// in-repo agent-factory/ that --migrate compares). Anything but two readable regular files within
// the bound is "not the same", the existing fail-safe-to-differs answer, and nothing blocks.
const sameContent = (a: string, b: string): boolean => {
  const ra = readUserFile(a);
  const rb = readUserFile(b);
  return ra.state === "ok" && rb.state === "ok" && ra.text === rb.text;
};

// TEMP_MIRROR_DISCLAIMER (plan 29.2-05, WR-05) — ONE WORDING, THREE CONSUMERS.
//
// The generator's own stdout is relayed VERBATIM, and it names the temp render mirror it wrote
// into — a directory this run deletes before the closing banner prints. This repository's own rule
// is that nothing it hands a reader may name a path they cannot go and look at, and that rule was
// already applied to the doctor's NO VERDICT arm and to the install-side render refusal. It was NOT
// applied to the SUCCESS path, which is the one every user reads.
//
// THE FIX IS A THIRD CONSUMER, NOT A THIRD SPELLING. Two near-identical hand-written copies of this
// sentence already existed; adding a third would be the set-literal drift class this repository has
// spent several phases deleting. There is one declaration here, above the `--check` early exit —
// the same temporal-dead-zone rule `verify`, `isSymlink` and `adapterDestHazard` are placed by,
// because the doctor is one of the three consumers.
//
// IT CARRIES NO CAPITAL AND NO LEAD-IN. Every consumer supplies its own preceding clause and the
// `; ` that joins it, so each site keeps its own surrounding sentence and none of them re-authors
// the shared half.
const TEMP_MIRROR_DISCLAIMER =
  "any path inside the relayed message above is a temporary mirror that no longer exists.";

// isSymlink: lstat-based, so it answers TRUE for a DANGLING link as well as a live one. It lives
// HERE — and no longer beside the COPILOT_* constants where it used to — for the identical reason
// `verify` above gives: adapterDestHazard() below consumes it, the doctor consumes THAT, and the
// doctor is invoked at the `--check` early exit further down this file. A const declared after that
// exit is in the temporal dead zone when the doctor runs and would throw a ReferenceError on every
// --check. One declaration, one authority.
const isSymlink = (p: string): boolean => {
  try {
    return lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
};

// adapterDestHazard (plan 29.2-04, CR-01 / VERIFICATION truth 10) — THE ONE QUESTION BOTH THE WRITE
// PATH AND THE `--check` DOCTOR ASK ABOUT A TARGET ADAPTER DESTINATION: may bytes be read from, or
// written to, this path at all? It returns a REASON SENTENCE when they may not, and null otherwise.
//
// ONE PREDICATE, TWO CONSUMERS. materializeAdapter() calls it before its read and before its write;
// the doctor's byte-compare loop calls it before its read. A second helper answering the same
// question is the drift class this repository has spent four phases removing, so there is exactly
// one declaration of this and a structural case in install.test.ts pins that both consumers reach
// it. Nothing here writes: the doctor executes this body, and the doctor mutates nothing.
//
// WHY THIS BOUNDS D-13 RATHER THAN WITHDRAWING IT. D-13 says an installed `.claude/agents/grugops-*.md`
// is a kit-owned derived artifact that a re-run may rewrite. That claim is true of a REGULAR FILE
// INSIDE THE TARGET and false of everything else — a link, or a path that resolves outside the
// target, names bytes this installer never owned. A real file inside the target is still kit-owned
// and still rewritten; this refuses only the destinations that are not that.
const adapterDestHazard = (dest: string): string | null => {
  // ARM 1 — the LEAF IS A LINK. Measured against the pre-fix build: a leaf symlink to a file
  // outside the target had that file OVERWRITTEN and the run reported `materialized` at exit 0.
  //
  // DO NOT NARROW THIS TO `existsSync(dest) && isSymlink(dest)`. Also measured against the pre-fix
  // build: a DANGLING link at a target adapter path made the installer CREATE a brand-new 2024-byte
  // file at the link's target path, outside the target. existsSync is FALSE for that shape, so an
  // existsSync gate would re-open it. isSymlink is lstat-based and answers true for both.
  if (isSymlink(dest)) {
    return (
      `${dest} is a symbolic link, and writing the rendered adapter would follow it and overwrite ` +
      `whatever it points at. The file it points at was left untouched and nothing was written. ` +
      `Replace the link with a regular file (or remove it) and re-run; the installer never writes ` +
      `a target adapter through a link.`
    );
  }
  // ARM 2 — the DESTINATION RESOLVES OUTSIDE THE TARGET, through a symlinked ANCESTOR DIRECTORY.
  // A LEAF-ONLY CHECK DOES NOT CATCH THIS, and that is a measurement, not a worry: with
  // `.claude/agents` replaced by a link to a directory elsewhere, every leaf is an ordinary REGULAR
  // FILE — arm 1 above answers false — and the pre-fix build wrote all seventeen adapters outside
  // the target at exit 0. Watched RED against the leaf-only build before this arm was written: all
  // seventeen content hashes in the moved-out directory changed.
  //
  // BOTH SIDES ARE RESOLVED, AND THAT IS LOAD-BEARING. On macOS `mkdtempSync(tmpdir())` returns a
  // `/var/folders/…` path whose realpath is `/private/var/folders/…`. Comparing a RAW target
  // against a RESOLVED destination therefore refuses EVERY legitimate install; a standing case in
  // install.test.ts drives an ordinary install and asserts it still exits 0 with seventeen
  // adapters, so this trap cannot be reintroduced quietly.
  let resolvedTarget: string;
  try {
    resolvedTarget = realpathSync(TARGET);
  } catch {
    return (
      `${TARGET} could not be resolved to a real path, so this run cannot say whether ${dest} is ` +
      `inside it, and it will not write to a destination it cannot place. Nothing was written. ` +
      `Check that the target directory exists and is readable, then re-run.`
    );
  }
  // A FRESH INSTALL MUST NOT BE REFUSED. On the first run `.claude/agents` does not exist yet and
  // realpathSync throws ENOENT — so walk up to the nearest EXISTING ancestor and resolve THAT. The
  // question this arm asks is which real directory the path would be created under, not whether it
  // has been created yet.
  let probe = dirname(dest);
  while (!existsSync(probe)) {
    const up = dirname(probe);
    if (up === probe) break; // filesystem root reached — resolve it and let the compare decide.
    probe = up;
  }
  let resolvedDir: string;
  try {
    resolvedDir = realpathSync(probe);
  } catch {
    // ANY OTHER RESOLUTION FAILURE IS A REFUSAL, NOT A FALLTHROUGH. "We could not tell" is not
    // "it is fine", and a destination this run cannot place is not a destination it may write to.
    return (
      `the directory ${probe} that would hold ${dest} could not be resolved to a real path, so ` +
      `this run cannot say whether it is inside ${resolvedTarget}. Nothing was written.`
    );
  }
  // SEGMENT-WISE CONTAINMENT, NOT A BARE startsWith. A sibling directory whose name merely BEGINS
  // with the target's name — `/tmp/repo-backup` beside `/tmp/repo` — is not a descendant of it, and
  // a prefix compare would call it one.
  if (resolvedDir !== resolvedTarget && !resolvedDir.startsWith(resolvedTarget + sep)) {
    return (
      `${dest} resolves to ${join(resolvedDir, basename(dest))}, which is OUTSIDE the target ` +
      `${resolvedTarget} — a directory on the way to it is a symbolic link into somewhere else. ` +
      `Nothing was written there or anywhere else for this file. Replace the linked directory with ` +
      `a real one, or install into the directory the link points at, and re-run; the installer only ` +
      `writes adapters inside the target it was given.`
    );
  }
  // WHAT THIS PREDICATE DOES NOT REACH, STATED PLAINLY RATHER THAN LEFT TO BE INFERRED. A
  // destination that is ITSELF A DIRECTORY (EISDIR) or is UNWRITABLE (EACCES) is NOT caught here:
  // arm 2 resolves the destination's DIRECTORY, which for both of those shapes is an ordinary
  // directory inside the target. Since plan 33.1-26 (DC-3), materializeAdapter reads the
  // destination through readUserFile after this predicate, and refuses a directory, FIFO, socket or
  // device, or an unreadable or too-large file, with a counted `verify` and no write. A READABLE
  // regular file that is UNWRITABLE still reaches writeFileSync and still throws uncaught: that is a
  // loud crash, never a silent write, and `.planning/WINDOWS.md` ledger row 111 carries it.
  return null;
};

// isoStamp: a filesystem-safe, millisecond-precision ISO timestamp — every ':' replaced with '-'
// so the suffix is legal on every filesystem including Windows (D-08). Shape: YYYY-MM-DDTHH-MM-SS.mmmZ.
const isoStamp = (): string => new Date().toISOString().replace(/:/g, "-");

// The grugops backup name-shape: `.bak.` followed by an isoStamp() ISO timestamp
// (YYYY-MM-DDTHH-MM-SS.mmmZ, colons replaced by '-'), anchored to end-of-string. SINCE PLAN 33.1-40 IT
// DECIDES NO REMOVAL (review CR-02, brief DC-2): a user's `thesis.bak.<ISO>/` has this shape too, so a
// name is not evidence that install made it. pruneOldKit uses it only in its report-only scan, to name
// a backup-shaped path that has no record. Declared HERE (with the other early helpers) so the early
// --prune-old-kit branch reaches it without a const TDZ error.
const GRUGOPS_BACKUP_SUFFIX = /\.bak\.\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}\.\d{3}Z$/;

// ---------------------------------------------------------------------------
// Doctor (INSTALL-05) — a verifier that MUTATES NOTHING INSIDE THE TARGET. It never writes, links,
// seeds or marks any path under TARGET: it never calls copyKit, seedState or writeMarker, it never
// opens a file in the target for writing. It reads the Claude Code ask-rule ledger and settings
// file only to report which rules are present; it never repairs them.
//
// THAT SENTENCE USED TO SAY SOMETHING WIDER, AND PHASE 29.2 MADE THE WIDER VERSION FALSE. The
// staleness verdict below (D-09) RENDERS this checkout's adapters into a temp tree the render
// helper owns and removes, and puts the result through transformAdapter IN MEMORY so the comparison
// is like-for-like against what an install would write. Both the render and the transform happen
// OUTSIDE TARGET, and the doctor still opens nothing there for writing. A blanket denial that the
// doctor runs any part of the materialization path stopped being true the moment that verdict
// landed, and a false sentence in the one file whose job is producing true ones is rewritten, not
// left standing.
//
// It reads one kit home, DOCTOR_KIT_HOME / DOCTOR_KIT_ROOT (plan 34.1-50, D-38, review WR-24): the kit home its
// printed commands state, which is the one an `ok` marker records, else this run's GRUGOPS_HOME / KIT_ROOT. It is
// source (a) of the D-03 cross-check, the root of the kit stat checks and the kit VERSION read. Fail-closed parsing: a garbled or absent marker/adapter becomes a finding, never
// an unhandled throw. Findings are greppable lines; FAIL names the path + referencing file.
// ---------------------------------------------------------------------------

// docReport / docFail / docWarn: greppable finding lines (printf '  %-14s %s\n'). The counters
// live in module scope the doctor reads back.
let DOC_FAILS = 0;
let DOC_WARNS = 0;
const docReport = (label: string, msg: string): void => console.log(`  ${label.padEnd(14)} ${msg}`);
const docFail = (msg: string): void => {
  docReport("FAIL", msg);
  DOC_FAILS += 1;
};
const docWarn = (msg: string): void => {
  docReport("WARN", msg);
  DOC_WARNS += 1;
};

// Marker shape: the byte-stable .grugops/install.json the installer wrote (writeMarker schema).
interface InstallMarker {
  kitVersion?: string;
  grugopsHome?: string;
  kitRoot?: string;
  installMode?: string;
  // The package an npx run installed from, `npm:grugops@<v>` (phase 46, plan 46-05, D-10): written only by a run the
  // grugops npm bin started, between installMode and target. A later checkout install rewrites the marker without it,
  // and uninstall keeps it as found. install-marker.ts installMarkerProblems accepts any string here.
  source?: string;
  target?: string;
  // The agents chosen for this target and not yet removed (phase 34.1, D-03, D-04, D-26; install-marker.ts THE
  // `agents` FIELD): registry ids, registry order, then unknown ids verbatim; read only through install-marker.ts
  // installedAgents.
  agents?: string[];
  // The one install ledger (D-33 (b)); its shape, reader and serializer live in ./install-marker.ts.
  ledger?: unknown;
}

// The ledger's reader lives in ./install-marker.ts, shared with uninstall.ts (WR-05): a local reader
// here used to read a malformed ask-rule record as "no record" while uninstall refused on it.

// readMarker: fail-closed read of the byte-stable .grugops/install.json the installer wrote
// (writeMarker schema), for the callers that need only "a usable marker or none" (the doctor's
// version and kit checks, old-layout detection) — source (b) of D-03. It delegates to the shared
// reader in ./install-marker.ts, so the marker is parsed one way in both binaries: an absent,
// garbled or non-object marker returns null (never throws). The ledger callers use the tri-state
// directly, because for them "unreadable" and "absent" must not be the same answer (WR-05).
//
// An `unbound` marker (install's marker shape for another directory, or one written before markers
// carried `target`; red-team B2 of plan 33.1-33) still shows that an install laid this target out in
// the two-root form, so old-layout detection counts it as a marker. No ledger is read here.
function readMarker(): InstallMarker | null {
  const read = readInstallMarker(TARGET);
  if (read.state === "ok") return read.marker as InstallMarker;
  if (read.state === "unbound") return read.object as InstallMarker;
  return null;
}

// readAdapterKit: extract the materialized KIT="…" line from the grugops:materialized-kit
// sentinel block (source (c) of D-03). Split on "\n", track inblk between MAT_OPEN/MAT_CLOSE,
// capture the KIT= line, strip the quotes. Fail-closed: absent file / no KIT line → "".
//
// DC-3 (plan 33.1-26): the target adapter is read through readUserFile. Anything but a readable
// regular file within the bound is the same fail-closed "" an absent file was, never a blocking read.
function readAdapterKit(adapterFile: string): string {
  const read = readUserFile(adapterFile);
  if (read.state !== "ok") return "";
  const text = read.text;
  let inblk = false;
  let line = "";
  for (const l of text.split("\n")) {
    if (l === MAT_OPEN) {
      inblk = true;
      continue;
    }
    if (l === MAT_CLOSE) {
      inblk = false;
      continue;
    }
    if (inblk && /^KIT=/.test(l)) line = l;
  }
  if (line === "") return "";
  return line.replace(/^KIT="/, "").replace(/"$/, "");
}

// docAbspath: byte-parity twin of install.sh's abspath() — an absolute path is returned in the one
// recorded-path spelling but otherwise VERBATIM (no `.`/`..` collapsing, no trailing-slash trimming,
// unlike node:path resolve()); a relative path is prefixed with cwd. Used by the D-03 cross-check so a
// cosmetic-but-textually-different kitRoot classifies consistently (using resolve() here would
// over-normalize `…/agent-factory/.` to `…/agent-factory` and turn a WARN into a pass). The absolute test
// is user-file.ts isRecordedAbsolute, the one absoluteness rule for a recorded path (the host flavor's
// own isAbsolute), asked through absoluteSpelling (plan 34-11, D-19; plan 34-21, D-23): the earlier
// leading-`/` test read a Windows `C:/…` kitRoot as relative and prefixed the cwd to it.
const docAbspath = (p: string): string => absoluteSpelling(p, process.cwd());

// kitReal: a path resolves to a REAL kit iff agent-factory/roles/orchestrator.md exists under it.
// Used by the D-03 cross-check to distinguish a cosmetic diff (all real) from a true divergence.
const kitReal = (p: string): boolean => p !== "" && existsSync(join(p, "roles", "orchestrator.md"));

// recordNamesKitHome (plan 34.1-58, D-45, review CR-08): whether a kit home's own kit-home record (readKitHomeRecord of
// it) was written for the kit home `recorded`: the record is `unbound` (install wrote it for another kit home, and the
// kit home was then moved by hand, so the record no longer names where it now is) and its grugopsHome is `recorded`'s
// real path. install writes that grugopsHome as realTargetPath of the kit home (writeKitHomeRecord), a real path,
// while the marker records the kit home as GRUGOPS_HOME was spelled, so the two are compared through
// realPathThroughExisting of `recorded` (its deepest existing ancestor's real path, the rest appended): on a path that
// crosses a link (macOS's /tmp and /var/folders do) the spelled path would never match. A real path that cannot be read
// answers no. One read of the given kit home's record; nothing else of it is read.
const recordNamesKitHome = (read: KitHomeRecordRead, recorded: string): boolean => {
  if (read.state !== "unbound" || read.boundTo === null) return false;
  const real = realPathThroughExisting(recorded);
  return real !== null && sameRecordedPath(read.boundTo, real);
};

// nothingAt (plan 34.1-58, D-45, review CR-08): lstat finds no entry at `p` (ENOENT). Anything there, an empty
// directory or a symbolic link to nothing included, answers no, and so does any other error (the path could not be
// looked at, so it is not shown to be empty).
const nothingAt = (p: string): boolean => {
  try {
    lstatSync(p);
    return false;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "ENOENT";
  }
};

// isDangling: link present but its target is gone — mirror install.sh's [ -L ] && [ ! -e ]. lstat
// tests the link itself; existsSync follows it (false for a dangling link).
const isDangling = (p: string): boolean => {
  try {
    return lstatSync(p).isSymbolicLink() && !existsSync(p);
  } catch {
    return false;
  }
};

// notInstalled: the distinct, greppable "not installed" line.
function notInstalled(): void {
  docReport("FAIL", `grugops not installed in ${TARGET} — run install.js \`${doctorInstallCommand()}\` (then \`${doctorCheckCommand()}\`); ${DOCTOR_NO_FLAG_CLAUSE}`);
  console.log("\n1 FAILURE(S)");
}

// markerUnreadable (red-team of plan 33.1-27): the marker could not be read as this target's JSON
// object (a FIFO, a directory, a symbolic link, garbage, too large, or a link or a regular file on the
// way to it, where nothing may be at the marker path itself). "not installed" would claim no install
// was made here, which is false and hides the one file the human must look at. Still a FAIL with the same exit code, and still fail-closed: nothing else is checked.
//
// THE REMEDY NEVER REMOVES THE MARKER (phase 34.1 gap round 4, D-37, 34.1 review CR-05; amends D-35). Whatever the read
// (not JSON, not an object, a blocked read, a duplicate key, a byte the strict reader refuses, a field install never
// writes, a retired record next to the ledger), the marker is the one record install keeps of the agents installed
// here: removing it would leave every file install made with no record, so no uninstall could take them out. The FAIL
// names the cause the reader saw and its by-hand fix (install-marker.ts markerFixText of markerRemedy's answer, whose
// fix is the read's problems), and the check command as markerFixText's next step: once the file is fixed by hand the
// check re-reads the record. No install command is printed, so none names a kit home over a record this run could not
// read. A FOREIGN READ (D-40, DI-18) is the one exception: a JSON object holding none of install's fields was not written
// by install, so the FAIL's subject is "the file at <path>", not "the install marker", and the owner's wording says it
// was not written by install and, if it is yours, to leave it, with no check command after it.
// A READ BLOCKED ON THE WAY (plan 34.1-58, D-45, 34.1 review WR-39): when the reader stopped at a component on the way to
// the marker (read.onTheWay: `.grugops` a link, a regular file or a link to nothing), lstat may find nothing at the
// marker path, so the subject is "the install marker path <path>", never "is present". Every other read keeps the
// subject that says the marker is present: something is at its path.
function markerUnreadable(markerFile: string, read: Extract<InstallMarkerRead, { readonly state: "unreadable" }>): void {
  const remedy = markerRemedy(read) ?? noMarkerRemedy("markerUnreadable");
  docReport(
    "FAIL",
    `${read.defect === "foreign" ? `the file at ${markerFile} is present but ` : read.onTheWay === true ? `the install marker path ${markerFile} ` : `the install marker ${markerFile} is present but `}` +
      `${markerUnusableText(read)} — the install state of ${TARGET} is unknown, so nothing else was checked. ` +
      `${markerFixText(remedy, `run \`${doctorCheckCommand()}\``)}`,
  );
  console.log("\n1 FAILURE(S)");
}

// CLAUDE.md sentinel block — byte-identical to uninstall.ts (GSD:grugops-start-here).
const CLAUDE_OPEN = "<!-- GSD:grugops-start-here -->";
// CLAUDE_PTR (D-26 point 1, plan 34-28): the start-here sentence, one space, then KIT_ROUTE (host-tools.ts, the
// one authority for the route), still one line, like COPILOT_PTR below. Fixed text: no install-time value.
const CLAUDE_PTR =
  "**grugops — start here:** read `AGENTS.md`, then `agent-factory/roles/orchestrator.md`, and act as the Orchestrator. " + KIT_ROUTE;
const CLAUDE_CLOSE = "<!-- GSD:grugops-start-here-end -->";

// WR-05: the Copilot block has its OWN distinct sentinel (not the CLAUDE.md one), so the two
// blocks are removed independently by uninstall.ts — must match it exactly.
const COPILOT_REL = ".github/copilot-instructions.md";
const COPILOT_OPEN = "<!-- GSD:grugops-copilot-start-here -->";
// COPILOT_PTR (D-26; phase 34.1, D-09): POINTER_LINE (host-tools.ts, the one authority for the start-here sentence,
// one space, then KIT_ROUTE, on one line), the same line every whole-file entry carries. A scripted install puts the
// kit in a separate kit home, so the repository-relative `agent-factory/roles/orchestrator.md` alone never resolves
// for a host with no Claude Code adapter; the route names the marker field that does. Fixed text: no install-time
// value enters it.
const COPILOT_PTR = POINTER_LINE;
const COPILOT_CLOSE = "<!-- GSD:grugops-copilot-start-here-end -->";

// The whole-file entries (the agent skill, the OpenCode command, the Pi prompt template; phase 34.1, plan 34.1-01, D-11)
// are not built here. Each is a committed generated file in the kit (scripts/generate-host-entries.ts renders it from
// agent-factory/packaging/host-entry.pointer.md, whose body is POINTER_LINE), and install copies those bytes from the
// kit source (carrierSource, writeWholeFileEntry). The Pi template's bytes did not move: it is the text install built
// here before phase 34.1 (PI_PROMPT_TEXT, plan 34-04, D-10, D-16), now rendered by the generator. No entry carries a
// kit-root variable or a resolver slot (check-kit-refs Assertion 3), and no config, argv or environment value reaches
// one (T-34-13 holds; POINTER_LINE is fixed literal text).

// ROUTE_BLOCKS (plan 34-29, D-26 point 4): the route carriers install writes as a sentinel block appended to a
// file, with their sentinels. Its keys are the same two paths as BLOCK_RELS in install-marker.ts (CLAUDE.md and the
// Copilot pointer), the list wholeFileEntryRels leaves out. A carrier not
// listed here is a whole file install writes (AGENTS.md, and every whole-file entry wholeFileEntryRels names),
// owned through its `file` entry.
type BlockSentinels = ReadonlyMap<string, { readonly open: string; readonly close: string }>;
const ROUTE_BLOCKS: BlockSentinels = new Map([
  ["CLAUDE.md", { open: CLAUDE_OPEN, close: CLAUDE_CLOSE }],
  [COPILOT_REL, { open: COPILOT_OPEN, close: COPILOT_CLOSE }],
]);

// IGNORE_BLOCKS (phase 47, plan 47-09, D-28): the `.gitignore` block install appends, holding the local context threads
// rule (state-layout.ts CONTEXT_THREADS_IGNORE_RULE), with its sentinels from install-marker.ts (IGNORE_BLOCK_RELS,
// IGNORE_OPEN, IGNORE_CLOSE), the ones uninstall removes it by. It is NOT a route carrier, so it is kept out of
// ROUTE_BLOCKS: the route-note pass (noteStrandingCarriers), installWouldWrite's default and the doctor's KIT_ROUTE checks
// never see it. ensureBlock, refreshable and installWouldWrite take it as their sentinel map only for `.gitignore`.
const IGNORE_BLOCKS: BlockSentinels = new Map(IGNORE_BLOCK_RELS.map((rel) => [rel, { open: IGNORE_OPEN, close: IGNORE_CLOSE }]));
/** The label install's lines give the `.gitignore` block (plan 47-09). Above the doctor, which may name it. */
const THREADS_IGNORE_LABEL = ".gitignore (local context threads rule)";

// wholeFileEntryRels, the one derivation of the whole-file entries install writes for a set of hosts, lives in
// install-marker.ts (plan 34.1-25, D-33), so install writes them (writeWholeFileEntry) and uninstall reports an
// unrecorded one (reportUnrecordedHostEntries) from the same list.

// ENTRY_NOUN (phase 34.1, plan 34.1-01): what a whole-file entry of each adapter kind is called in install's lines,
// keyed by HostAdapterKind so a new kind is a compile error until it is named here; null for a kind that writes no
// whole-file entry. entryLabel puts the names of the hosts that read the entry before it ("Pi prompt template"). A
// host's launch file (HostTool.launchAgent, quick task 261018-hs8) is called by its row's LaunchForm.noun ("launch
// agent", or "launch file" for a file the host reads as text, Pi's; quick task 261019-mq1, 261018-hs8 review IN-05),
// not by a kind's noun, because it belongs to one row and not to a kind (D-05).
const ENTRY_NOUN: Readonly<Record<HostAdapterKind, string | null>> = {
  "claude-kit": null,
  "copilot-pointer": null,
  "pi-prompt-template": "prompt template",
  "agent-skill": "skill",
  "opencode-command": "command",
};

// entryLabel (phase 34.1, plan 34.1-01; quick task 261018-hs8): the label install's lines give the whole-file entry
// `rel`: the names of the HOST_TOOLS rows whose hostPointers include it, in registry order, joined with " and ", then
// that row's launchForm.noun when `rel` is the launchAgent of such a row ("Antigravity CLI launch agent", "Pi launch
// file"), else the noun of the first such row's adapter kind (ENTRY_NOUN).
function entryLabel(rel: string): string {
  const rows = HOST_TOOLS.filter((h) => hostPointers(h).includes(rel));
  // Narrowed on the launch pair, so the row's launchForm is not null (host-tools.ts LaunchPair).
  const launch = rows.find((h): h is LaunchHost => h.launchAgent === rel);
  if (launch !== undefined) return `${rows.map((h) => h.name).join(" and ")} ${launch.launchForm.noun}`;
  const noun = rows.length > 0 ? ENTRY_NOUN[rows[0].adapter] : null;
  return `${rows.map((h) => h.name).join(" and ")} ${noun ?? "entry"}`;
}

// ── "DOES HOST H READ ROUTE CARRIER X HERE" (plan 34-32, D-27 point 1, CR-01; classes VERDICT-1 and AUTH-1) ───
//
// hostReadsCarrier below is THE ONE OWNER of this answer; every verdict caller (the reach loop of kitRouteFindings,
// every `(read by …)` list of carrierFinding, and noteStrandingCarriers) asks it, and none reads entryFiles or
// routeCarriers itself (install/host-tools.test.ts holds this with a syntax-tree census of this file). The rule:
// a host reads every route carrier of its registry row (host-tools.ts routeCarriers) whenever the file is there;
// whether the file carries the route is carrierFinding's question. Plan 34-32 gave Gemini CLI's AGENTS.md an entry
// gate read from `.gemini/settings.json`; phase 34.1 D-12 deleted that gate together with the Gemini merge, so no
// carrier is read only sometimes.

/** One run's reader of a target-relative POSIX path (kitRouteFindings builds one, cached, per run). */
type ReadAt = (rel: string) => UserFileRead;

// hostReadsCarrier (plan 34-32; phase 34.1 D-12, D-17): whether `host` reads route carrier `rel`: `rel` is one of
// routeCarriers(host).
function hostReadsCarrier(host: HostTool, rel: string): boolean {
  return routeCarriers(host).includes(rel);
}

// ownBlockSpans (plan 34-28's block rule, made one function by plan 34-29): THE ONE ANSWER to "which copies of
// install's own block, unedited, does this file hold". owns(ledger, TARGET, rel, "block") gives the `block`
// entry; blockLineSpans (install-marker.ts, the one finder uninstall's removal uses too) finds every copy of the
// block lines in `bytes`, and only the spans whose bytes hash to the entry's record are kept. null when the
// ledger has no usable `block` entry for rel. ensureBlock refreshes a block only when exactly one span is kept,
// and the doctor calls a carrier install's own on the same answer, so the two cannot disagree. Pure over its
// arguments: no I/O.
function ownBlockSpans(
  ledger: LedgerRead,
  rel: string,
  bytes: Buffer,
  open: string,
  close: string,
): { readonly entry: EntryOf<"block">; readonly spans: Array<{ start: number; end: number }> } | null {
  const own = owns(ledger, TARGET, rel, "block");
  if (!own.owned || own.entry === null) return null;
  const record = own.entry.block;
  return { entry: own.entry, spans: blockLineSpans(bytes, open, close).filter((sp) => contentRecord(bytes.subarray(sp.start, sp.end)) === record) };
}

// carrierSource (phase 34.1, plan 34.1-01): THE ONE READ of the kit's current text for a whole-file route carrier
// install writes, one rule with no per-path branch: for AGENTS.md and for every path wholeFileEntryRels(HOST_TOOLS)
// names, the file at that path under the kit source, read through readUserFile (DC-3: bounded, never a FIFO or a
// device); for anything else, null. writeWholeFileEntry asks it for the state of the source (absent: skipped; any
// other unread state: a counted verify), and carrierWant for its bytes, so the two cannot read different sources.
function carrierSource(rel: string): UserFileRead | null {
  if (rel !== "AGENTS.md" && !wholeFileEntryRels(HOST_TOOLS).includes(rel)) return null;
  return readUserFile(join(GRUGOPS_SRC, ...rel.split("/")));
}

// carrierWant (plan 34-34, D-27 point 3): THE ONE SPELLING of the kit's current text for a whole-file route carrier
// install writes: carrierSource's bytes when that read is ok, else null. A function declaration over consts declared
// above the doctor (GRUGOPS_SRC, ROUTE_BLOCKS), so the doctor can ask it.
function carrierWant(rel: string): Buffer | null {
  const src = carrierSource(rel);
  return src !== null && src.state === "ok" ? src.bytes : null;
}

/** What linkOwnership answers: the path is a link a --symlink install made (with the one reason and the one remedy
 *  install and the doctor give for it), or it is not. */
type LinkOwnership = { readonly own: true; readonly reason: string; readonly remedy: string } | { readonly own: false };

// linkOwnership (phase 34.1, D-16, WR-16; class AUTH-1): THE ONE ANSWER to "whose link is this" for a route carrier
// `rel` (a POSIX path under TARGET): install's own exactly when owns(ledger, TARGET, rel, "file") answers owned (the
// ledger's record still holds: the path is the link it records, checkRecord) and that record is a `link:` content
// record, the record a --symlink install writes for the link it made. The reason and the remedy are the ones install's
// verify (the AGENTS.md step's blocked arm, writeWholeFileEntry, ensureBlock), install's route note
// (noteStrandingCarriers) and the doctor's carrier line all print, so the doctor and install never give two answers
// about the same link. The remedy is to remove the link in the target and re-run install.js, never to edit the file the
// link points to: that file is in a grugops checkout outside the target, where a `git pull` reverts the edit and every
// other target linked to it changes too. Before phase 34.1 the doctor said install made the link while the re-install's
// verify said "a link it did not create" (WR-16). Reads the ledger and lstat/readlink only; writes nothing. A function
// declaration over imports declared above the doctor, so the doctor can ask it.
function linkOwnership(ledger: LedgerRead, rel: string): LinkOwnership {
  const own = owns(ledger, TARGET, rel, "file");
  if (!own.owned || !own.entry.content.startsWith("link:")) return { own: false };
  return {
    own: true,
    reason: "it is a link a --symlink install made",
    remedy: `Remove the link at ${rel} and re-run install.js, which links or copies the current kit ${rel}: \`${doctorInstallCommand()}\``,
  };
}

/** What launchOwned answers: the launch file is install's own here, or it is not shown to be, with the whole reason
 *  (the path, then the cause owns found) that both callers print as it is. */
type LaunchOwnership = { readonly own: true } | { readonly own: false; readonly reason: string };

// launchOwned (quick task 261019-faq, 261018-vfm review WR-08; class AUTH-1): THE ONE ANSWER to "is the launch file at
// `rel` (a POSIX path under TARGET) install's own here", so "may the user start a session with this launch file" has
// one owner. Install's own exactly when the install record can be used and owns(ledger, TARGET, rel, "file") answers
// owned: the path still holds what the record says install wrote there (install's unedited copy; owns would also
// answer owned for a link a --symlink install made, but install writes each launch file as a copy in every mode,
// measured 2026-10-19). Its two callers are the doctor's launch-file lines (kitRouteFindings step (f)) and install's closing
// line (launchClosingClause). Before this fix the doctor said ok for any file at the launch path that held the route
// sentence, whoever wrote it, while the closing line offered the launch form only for a file install owns: two rules
// for one question, and on Pi the doctor endorsed someone else's system-prompt file.
// IT IS ALSO THE ONE PLACE FOR THE REASON (quick task 261019-i3g, review WR-09). The not-own answer carries the whole
// clause, `<rel> is not shown to be install's copy (<cause>)`, and both callers print it verbatim: the doctor as
// `launch file <reason>. --check cannot vouch ...`, the closing line as `; no launch form is offered, because <reason>`.
// So one state gives one bracketed cause in both. Before it, the closing line printed a fixed reason of its own
// ("install neither wrote nor owns"), false when this run wrote the file and could not record it or when the user
// edited install's copy; the doctor's head said the file "is not install's copy", which an unusable record cannot show;
// and two causes ended "so --check cannot show that it is", which is wrong in install's output.
// THE CAUSE IS ONLY WHAT owns FOUND, in four arms: the record could not be used (a malformed ledger,
// LEDGER_UNUSABLE_CAUSE, the sentence notRecordedReason words it with); no ledger this run can use (none, or an absent
// or unreadable marker); the record has an entry for the path but the path no longer holds it (owns answers
// `recorded`: changed or replaced since); or the record holds no entry for the path. It never says install did not
// write the file: a record with no entry does not show that (an earlier install's record can be lost, and a run whose
// record could not be written created the file), and saying it would state a cause the run did not establish. owns' own
// reasons end in uninstall's wording ("left in place"), so they are not printed here.
// Reads the ledger and lstat/readlink only; writes nothing. A function declaration over imports and TARGET, declared
// above the doctor, so the doctor can ask it.
function launchOwned(ledger: LedgerRead | null, rel: string): LaunchOwnership {
  let cause: string;
  if (ledger !== null && ledger.state === "malformed") {
    cause = LEDGER_UNUSABLE_CAUSE;
  } else if (ledger === null || ledger.state !== "ok") {
    cause = "there is no install ledger this run can use";
  } else {
    const o = owns(ledger, TARGET, rel, "file");
    if (o.owned) return { own: true };
    cause = o.recorded
      ? "the install record has an entry for it, but the file there was changed or replaced since install wrote it"
      : "the install record holds no entry for it";
  }
  // The one template of the reason; both callers print it verbatim.
  return { own: false, reason: `${rel} is not shown to be install's copy (${cause})` };
}

/** What refreshable answers: install would refresh the carrier (with the read and the bytes the refresh acts on), or
 *  why it would not, and whether the carrier's path is itself a symbolic link (the by-hand remedy then edits the file
 *  the link points to). */
type Refreshable =
  | {
      readonly ok: true;
      readonly kind: "file";
      readonly file: string;
      readonly cur: Extract<UserWriteRead, { state: "ok" }>;
      readonly want: Buffer;
    }
  | {
      readonly ok: true;
      readonly kind: "block";
      readonly file: string;
      readonly cur: Extract<UserWriteRead, { state: "ok" }>;
      readonly own: EntryOf<"block">;
      readonly span: { readonly start: number; readonly end: number };
    }
  | { readonly ok: false; readonly why: string; readonly link: boolean };

// refreshable (plan 34-34, D-27 point 3, WR-01; classes AUTH-1 and VERDICT-1): THE ONE OWNER of "would install refresh
// route carrier `rel` here". Install refreshes only when it answers ok (refreshOwnFile for a whole file, ensureBlock's
// refresh arm for a block), and the doctor calls a carrier install's own, stale, and names `Re-run install.js`, only
// when it answers ok (classifyCarrier). Before plan 34-34 the doctor decided on owns alone, so on a link install made it
// told the user to re-run install.js, install refused to write through the link, and the FAIL never cleared.
//   A whole file (rel not in ROUTE_BLOCKS), in refreshOwnFile's order of reads:
//     owns(ledger, TARGET, rel, "file") answers owned          else why = owns' reason (asked after linkOwnership)
//     linkOwnership answers not own                            else its reason (a link install made with --symlink:
//                                                               never refreshed)
//     the record is a `sha256:` file record                     else it is not the record of a file install wrote
//     `cur ?? readForWrite` is ok (a regular file, not a link,
//     not a hard link; DC-3: never a FIFO or a device)          else why = "is not present" or blockedAt's wording
//     carrierWant(rel) is not null                              else the kit's current text could not be read
//   A block (rel in ROUTE_BLOCKS):
//     `cur ?? readForWrite` is ok                               else as above
//     the text holds the open sentinel                          else it holds no install block
//     ownBlockSpans is not null                                 else the ledger has no record of install's block
//     exactly one span is kept                                  else it holds N unedited copies, not exactly one
// `cur` is the readForWrite answer the caller already holds (ensureBlock passes its own, so the decision and the splice
// are made on one read); without it the predicate reads through readForWrite itself. It never writes and never reports
// (DC-2: a write follows only on install's own record, whose content must still match). A function declaration over
// imports and consts declared above the doctor (ROUTE_BLOCKS, GRUGOPS_SRC, blockedAt, isSymlink).
function refreshable(ledger: LedgerRead, rel: string, cur?: UserWriteRead, blocks: BlockSentinels = ROUTE_BLOCKS): Refreshable {
  const file = join(TARGET, ...rel.split("/"));
  const no = (why: string): Refreshable => ({ ok: false, why, link: isSymlink(file) });
  const readNow = (): Extract<UserWriteRead, { state: "ok" }> | string => {
    const r = cur ?? readForWrite(TARGET, file);
    return r.state === "ok" ? r : r.state === "create" ? "is not present" : blockedAt(r, file);
  };
  const sentinels = blocks.get(rel);
  if (sentinels === undefined) {
    // A link a --symlink install made is never refreshed; linkOwnership is the one answer to whose link it is.
    const link = linkOwnership(ledger, rel);
    if (link.own) return no(link.reason);
    const own = owns(ledger, TARGET, rel, "file");
    if (!own.owned) return no(own.reason);
    if (!own.entry.content.startsWith("sha256:")) return no("install's record for it is not the record of a file it wrote");
    const now = readNow();
    if (typeof now === "string") return no(now);
    const want = carrierWant(rel);
    if (want === null) return no("the kit's current text for it could not be read");
    return { ok: true, kind: "file", file, cur: now, want };
  }
  const now = readNow();
  if (typeof now === "string") return no(now);
  if (!now.text.includes(sentinels.open)) return no("it holds no install block");
  const blk = ownBlockSpans(ledger, rel, now.bytes, sentinels.open, sentinels.close);
  if (blk === null) return no("the install ledger has no record of install's block in it");
  if (blk.spans.length !== 1) return no(`it holds ${blk.spans.length} unedited copies of install's recorded block, not exactly one`);
  return { ok: true, kind: "block", file, cur: now, own: blk.entry, span: blk.spans[0] };
}

/** What installWouldWrite answers: the write an install run on this state makes to the route carrier (a refresh
 *  carries refreshable's ok answer, so the decision and the splice are made on one read), or none, with the reason and
 *  whether the carrier's path is a link. */
type InstallWrite =
  | { readonly act: "refresh"; readonly how: Extract<Refreshable, { readonly ok: true }> }
  | { readonly act: "append" }
  | { readonly act: "create" }
  | { readonly act: "none"; readonly why: string; readonly link: boolean };

// installWouldWrite (phase 34.1, D-15, WR-13; classes AUTH-1 and VERDICT-1): THE ONE OWNER of what install would write
// into route carrier X here. Install writes a carrier only on its answer (ensureBlock for a block carrier,
// writeWholeFileEntry and refreshOwnFile for a whole file), and the doctor states a carrier's state and remedy only from
// it (classifyCarrier and the absent arm of kitRouteFindings), so the doctor names `Re-run install.js` exactly when an
// install run on that state writes the carrier. Before phase 34.1 the doctor asked only refreshable ("would install
// refresh X"), so a block carrier whose install block the user had removed was reported as one install leaves alone,
// while ensureBlock appended a fresh block, route included (WR-13).
//   refreshable (the refresh half, the one owner of "would install refresh X") answers ok   → refresh
//   `cur ?? readForWrite` is ok, the carrier is a ROUTE_BLOCKS carrier, and the text holds
//   no open sentinel (a regular file: not a link, not a hard link; DC-3)                  → append
//   readForWrite answers `create` (nothing there, no link or non-directory on the way),
//   and the carrier is a block, or carrierWant can read the kit's current text for it     → create
//   `create`, a whole file, and the kit's current text cannot be read                     → none, that reason
//   readForWrite answers `blocked` (a link, a hard link, a special file, a non-directory
//   on the way: install never writes through it)                                          → none, linkOwnership's
//                                                                                            reason for install's own
//                                                                                            --symlink link, else
//                                                                                            blockedAt's wording
//   anything else (a regular file install will not refresh and does not append to)        → none, refreshable's why
// `cur` is the readForWrite answer the caller already holds (ensureBlock and writeWholeFileEntry pass their own, so
// the decision and the write are made on one read); without it this reads through readForWrite itself. It never
// writes and never reports. A function declaration over consts declared above the doctor, so the doctor can ask it.
function installWouldWrite(ledger: LedgerRead, rel: string, cur?: UserWriteRead, blocks: BlockSentinels = ROUTE_BLOCKS): InstallWrite {
  const now = cur ?? readForWrite(TARGET, join(TARGET, ...rel.split("/")));
  const r = refreshable(ledger, rel, now, blocks);
  if (r.ok) return { act: "refresh", how: r };
  const sentinels = blocks.get(rel);
  if (now.state === "ok" && sentinels !== undefined && !now.text.includes(sentinels.open)) return { act: "append" };
  if (now.state === "create") {
    if (sentinels !== undefined || carrierWant(rel) !== null) return { act: "create" };
    return { act: "none", why: "the kit's current text for it could not be read", link: false };
  }
  if (now.state === "blocked") {
    // The reason install's write arm acts on: linkOwnership's for install's own --symlink link, else readForWrite's
    // refusal in blockedAt's wording, the words install's verify prints for the same path.
    const link = linkOwnership(ledger, rel);
    return { act: "none", why: link.own ? link.reason : blockedAt(now, join(TARGET, ...rel.split("/"))), link: r.link };
  }
  return { act: "none", why: r.why, link: r.link };
}

// blockedWriteText (phase 34.1, D-16): what install's verify says when installWouldWrite answers none on a blocked
// path: that answer's reason and, for install's own --symlink link, linkOwnership's remedy, so install's verify and the
// doctor's carrier line give one reason and one remedy for the same link.
function blockedWriteText(ledger: LedgerRead, rel: string, why: string): string {
  const link = linkOwnership(ledger, rel);
  return link.own ? `${why}, and install never writes through a link. ${link.remedy}` : why;
}

// routeCarrierSet (plan 34-29, D-26 point 4; the host set, phase 34.1 D-07): every file through which one of `hosts`
// can reach the kit route: the union of routeCarriers(host) (host-tools.ts, the one derivation) over the HOST_TOOLS
// rows in `hosts`, in first-seen registry order whatever order `hosts` is in. Derived, so a seventh host or a new
// pointer is asked about with no edit here. The doctor passes its installed set (doctorHosts) and install's route-note
// pass the agents installed after its run (hostsOf(AGENTS_AFTER)), so a carrier no installed agent reads is never
// classified, counted or noted.
function routeCarrierSet(hosts: readonly HostTool[]): readonly string[] {
  return [...new Set(HOST_TOOLS.filter((h) => hosts.includes(h)).flatMap((h) => [...routeCarriers(h)]))];
}

// hostsOf (phase 34.1, D-07; AUTH-1): THE ONE MAP from a list of agent ids to the registry rows they name, in registry
// order; an id the registry does not know names no row. The doctor's installed set (doctorHosts) and install's
// route-note pass (noteStrandingCarriers over AGENTS_AFTER) both map through it, so the two ask strandedBy and
// routeCarrierSet over the same kind of set. A function declaration: the doctor runs it above the `--check` early exit.
function hostsOf(ids: readonly string[]): readonly HostTool[] {
  return HOST_TOOLS.filter((h) => ids.includes(h.id));
}

/** The agents `--check` speaks for (doctorHosts): the rows, where they came from, the recorded ids no row names, and
 *  the recorded rows with nothing installed here (no reach line, one note each). */
interface DoctorHosts {
  readonly hosts: readonly HostTool[];
  readonly source: "recorded" | "legacy" | "detected";
  readonly unknown: readonly string[];
  readonly nothingInstalled: readonly HostTool[];
}

// doctorHosts (phase 34.1, D-07; VERDICT-1): THE AGENTS `--check` REPORTS ON. It never re-derives the recorded set:
// it asks install-marker.ts installedAgents over the doctor's own marker and ledger reads. Recorded or legacy: those
// ids, mapped through hostsOf (a recorded id the registry does not know is kept in `unknown`, for a note, and gets no
// reach line). None (no usable marker, or a marker written before the `agents` field with no usable ledger): the
// agents detected in the target (detectedHosts, the rule install's unattended selection falls back to), and the
// doctor says so in a note.
// NOTHING INSTALLED HERE (phase 34.1 D-26, IN-21). The `agents` field records the agents CHOSEN for this target and not
// yet removed (install-marker.ts, THE `agents` FIELD), so it can name an agent none of whose writes landed (D-04's
// retry). Of the recorded and legacy rows, the doctor speaks (`hosts`) for a row installedSplit (below, the one answer
// install's closing notes also ask) counts as installed: one that owns a holding ledger entry (agentsToRecord with
// keep [], the one ownership derivation, over the ledger read when it is ok) OR one of whose entry paths (hostPointers:
// its adapter kind's ROUTE_POINTERS, then its launch agent) holds something: kindAt, an lstat only, no content read
// (DC-3). The entry-path clause keeps the reach line and its WARN for an agent whose entry is the user's own file: that
// file can strand the
// agent, and the warning is what tells the user so. The other rows go to `nothingInstalled`: the doctor gives each one
// note with the command that writes its entry, and no reach line. This is NOT a presence-based installed set: it only
// decides whether the doctor speaks for a recorded agent; nothing is recorded, removed or chosen on it.
// Reads nothing but `detect` paths and the entry paths' lstat; writes nothing. A function declaration: the doctor runs
// it above the `--check` early exit, where module consts declared below are in their temporal dead zone.
function doctorHosts(markerRead: InstallMarkerRead, ledgerRead: LedgerRead): DoctorHosts {
  const installed = installedAgents(markerRead, ledgerRead);
  if (installed.source === "none") return { hosts: detectedHosts(), source: "detected", unknown: [], nothingInstalled: [] };
  // A malformed ledger (phase 34.1 gap round 2, D-31, IN-24): the doctor cannot tell what install wrote, and it already
  // FAILs on the ledger, so installedSplit is asked with null and no row goes to `nothingInstalled`: every recorded
  // agent keeps its reach line, and the Claude Code checks run when Claude Code is recorded. Any other state that is
  // not ok (no ledger) reads as an empty ledger, so only an entry path present counts.
  const split = installedSplit(
    hostsOf(installed.ids),
    ledgerRead.state === "ok" ? ledgerRead.entries : ledgerRead.state === "malformed" ? null : [],
  );
  return {
    hosts: split.installed,
    source: installed.source,
    unknown: installed.source === "recorded" ? installed.unknown : [],
    nothingInstalled: split.nothingInstalled,
  };
}

// installedSplit (phase 34.1 gap round 2, D-31, brief REC-1, review IN-23): THE ONE ANSWER to "is anything installed
// for this agent here", asked by the doctor (doctorHosts) and by install's closing notes (agentClosingLines). A row is
// installed when it owns a holding ledger entry (install-marker.ts agentsToRecord with keep [], the one ownership
// derivation, over `entries`), or when one of its entry paths (host-tools.ts hostPointers: its adapter kind's
// ROUTE_POINTERS, then its launch agent, quick task 261018-hs8) holds something: kindAt, an lstat only, never a content
// read (DC-3). The entry-path clause keeps a user's own file at the entry path on the
// installed side, where the doctor's reach line and its WARN tell the user it can strand the agent. `entries` null
// means the ledger could not be read: the reader cannot tell what install wrote, so every row counts as installed and
// none is called "nothing installed". It decides only what is said about an agent, never what is written, recorded or
// removed. A function declaration: the doctor runs it above the `--check` early exit.
function installedSplit(
  rows: readonly HostTool[],
  entries: readonly LedgerEntry[] | null,
): { readonly installed: HostTool[]; readonly nothingInstalled: HostTool[] } {
  if (entries === null) return { installed: [...rows], nothingInstalled: [] };
  const withEntry = agentsToRecord({ known: rows.map((h) => h.id), keep: [], unknown: [], entries });
  const has = (h: HostTool): boolean =>
    withEntry.includes(h.id) || hostPointers(h).some((rel) => kindAt(join(TARGET, ...rel.split("/"))) !== null);
  return { installed: rows.filter(has), nothingInstalled: rows.filter((h) => !has(h)) };
}

// The state of one route carrier, as the doctor found it (kitRouteFindings below), from installWouldWrite's act for a
// present carrier without the route: `own-stale` on refresh (install replaces its own unedited copy), `appendable` on
// append (a block carrier without install's block: install appends it, and the block carries the route), `user` on
// none (install does not write the route into the carrier, and leaves it as it is).
type CarrierState = "route" | "own-stale" | "appendable" | "user" | "absent" | "unread";
const CARRIER_STATE_TEXT: Readonly<Record<CarrierState, string>> = {
  route: "carries the kit route",
  "own-stale": "is install's own copy from an earlier install, without the kit route",
  appendable: "has no install block and no kit route; install appends its block, which carries the route",
  user: "has no kit route, and install will not write the route into it",
  absent: "is not present",
  unread: "could not be read, so no verdict was reached on it",
};

/** What classifyCarrier found for one route carrier: its state, the read it came from, and, for `user`,
 *  installWouldWrite's reason why install will not write the route into it (null for every other state). A
 *  discriminated union with one member per state (quick task 261019-i3g, review IN-13), so a `user` carrier always
 *  carries its reason, a reader needs no default for it, and an exhaustiveness check over `state` narrows to never. */
type CarrierClass =
  | { readonly state: "user"; readonly read: UserFileRead; readonly why: string }
  | { readonly [S in Exclude<CarrierState, "user">]: { readonly state: S; readonly read: UserFileRead; readonly why: null } }[Exclude<CarrierState, "user">];

// classifyCarrier (plan 34-29's carrierFinding, split by plan 34-33 so the doctor reads every file before it prints;
// plan 34-34 makes it ask refreshable; phase 34.1 D-15 makes it ask installWouldWrite): read one route carrier through
// the run's `readAt` (readUserFile under TARGET; DC-3: a FIFO, a directory, a device or an oversized file is never
// read, it is `unread`) and classify it. It prints nothing and writes nothing. The whole file is what a host reads, so
// the route test is carriesKitRoute over the whole text:
//   carries KIT_ROUTE                                                    → route
//   present without it, and installWouldWrite (over the doctor's ledger
//   read) answers refresh. INSTALL AND THE DOCTOR ASK THE SAME OWNER
//   (ensureBlock, writeWholeFileEntry and refreshOwnFile write only on its
//   answer), so the remedy "Re-run install.js" is one the next install
//   carries out (WR-01, WR-13)                                            → own-stale
//   present without it, and installWouldWrite answers append (a block
//   carrier without install's block: the re-install appends it)          → appendable
//   present without it, and installWouldWrite answers none               → user (why = its reason)
//   absent                                                               → absent
//   not a readable regular file                                          → unread
// A `create` answer for a path this read found present means the path changed between the two reads; the carrier is
// then `user`, with that reason, and no re-run is named.
function classifyCarrier(rel: string, ledger: LedgerRead, readAt: ReadAt): CarrierClass {
  const read = readAt(rel);
  if (read.state === "absent") return { state: "absent", read, why: null };
  if (read.state !== "ok") return { state: "unread", read, why: null };
  if (carriesKitRoute(read.text)) return { state: "route", read, why: null };
  const w = installWouldWrite(ledger, rel);
  if (w.act === "refresh") return { state: "own-stale", read, why: null };
  if (w.act === "append") return { state: "appendable", read, why: null };
  if (w.act === "none") return { state: "user", read, why: w.why };
  return { state: "user", read, why: `nothing was there when --check asked again, so run install.js --check again: \`${doctorCheckCommand()}\`` };
}

/** What a read found, as the doctor words it: `is not present`, or unreadState's text, or `is a readable file`. */
function readStateText(r: UserFileRead): string {
  return r.state === "ok" ? "is a readable file" : r.state === "absent" ? "is not present" : unreadState(r);
}

// adapterKitOnDisk (plan 34-33): the Claude Code adapters' KIT= line as the target holds it now, and the adapter it
// was read from. The adapter is DERIVED (KIT-02), never named: the first derived target adapter that carries a
// materialized KIT= line; if none does, the first derived destination, so a FAIL message still names a concrete
// path. `?? []` is the doctor's fail-closed posture: an unreadable source adapter directory leaves no candidate,
// the fallback still names a path, and the KIT= read is "". Shared by the doctor's D-03 cross-check and install's
// route-note pass (noteStrandingCarriers), so both read the adapter route the same way. A function declaration:
// the doctor runs it above the `--check` early exit.
function adapterKitOnDisk(): { readonly file: string; readonly kit: string } {
  const candidates = targetAdapterFiles() ?? [];
  const file = candidates.find((p) => readAdapterKit(p) !== "") ?? candidates[0] ?? join(TARGET, ".claude", "agents");
  return { file, kit: readAdapterKit(file) };
}

// kitRouteFindings (D-26, G-34-2; per host, plan 34-29; one derivation of the stranded hosts, plan 34-33): the doctor
// follows the kit route the way an agent obeying KIT_ROUTE does, asks every route carrier whether it names the route,
// and then says, for every registry host, whether that host reaches the Orchestrator. Before plan 34-27, --check
// asked only about the Claude Code adapters' KIT= agreement and printed ALL CHECKS PASSED while Pi's /grugops named
// a path that a scripted install never creates (34-UAT.md test 2); before plan 34-29 it asked only about the Pi
// template.
//
// THE COUNTING RULE (plan 34-33, D-27 point 2; classes VERDICT-1 and AUTH-1): a kit-route finding is counted
// exactly when some host cannot reach. A carrier without the route is counted only when it leaves a host without a
// route (strandedBy, host-tools.ts, the one derivation install's route notes ask too); a carrier that leaves no host
// without one is an uncounted `note`. Before plan 34-33 the WARN for a user's carrier, the absent-carrier arm and
// install's note each derived the hosts their own way, and `--check --strict` failed a target where every host
// reached (WR-03) while saying a host had no route beside a `reach` line saying it did (WR-02).
//
// It READS EVERYTHING FIRST AND PRINTS AFTERWARDS:
// (a) THE ROUTE. The marker's `kitRoot`, joined with roles/orchestrator.md, read through readUserFile: a link is
//     followed, as a host would follow it; a FIFO, a device or an oversized file is never read. A readable regular
//     file is `ok`; anything else is one FAIL naming the path and its state: an agent that follows the route does
//     not reach the Orchestrator. This is asked independently of the kit-root cross-check above: that check
//     compares three records with each other, this one follows the record an agent reads.
// (b) EACH CARRIER of routeCarrierSet, through classifyCarrier, over one cached read per path for the run.
// (c) THE FACTS strandedBy and reachVia take: reads is hostReadsCarrier's answer (the one owner: a host reads every
//     route carrier of its registry row; phase 34.1 D-12 deleted the one entry gate), asked once per host and
//     carrier; holds is the `route` state; adapterReaches is a `claude-kit` host whose adapter KIT= value (`adapterKit`, the one the
//     D-03 cross-check read) names a real kit (kitReal), whatever that cross-check concluded about the other two
//     sources (inside a Claude Code session the adapter resolves the kit, Phase 7 D-12).
// (d) ONE LINE PER CARRIER: `route` → ok. Otherwise, when strandedBy names hosts, the counted line (FAIL for
//     install's own stale copy, whose remedy is `Re-run install.js`; WARN for a block carrier install appends its
//     block to, for a carrier install will not write the route into, and for an absent or an unread one), naming the
//     stranded hosts in registry order; when it names none, an uncounted `note` naming each host that reads the
//     carrier here and how that host has the route. THE REMEDY (plan 34-34, D-27 point 3, WR-01; phase 34.1 D-15,
//     WR-13): `Re-run install.js` is named exactly when installWouldWrite, the one owner install asks, answers that an
//     install run on this state writes the carrier (refresh, append, or create for an absent one); otherwise the line
//     carries its reason and, for install's own --symlink link, linkOwnership's remedy (remove the link and re-run
//     install.js, D-16), else the by-hand remedy (add KIT_ROUTE, after the start-here sentence if the file has one,
//     D-17). The note for an absent or unread carrier speaks of the hosts that would read it (IN-16).
// (e) ONE `reach` LINE PER INSTALLED HOST (`hosts`, below), in registry order, under the uncounted label `reach`: the host reaches
//     when the route resolved (a) and reachVia names a carrier, or when its adapter reaches; the line names the
//     carriers and the adapter that gave the route, or, when the host cannot reach, each carrier's state and the
//     route's. So a host that cannot reach always has a counted finding behind it: the route FAIL of (a), or the
//     carrier lines of (d) (every carrier it reads lacks the route and nothing else gives it one); and a counted
//     kit-route finding always has a host that cannot reach behind it.
//     The reach loop walks routeCarrierSet and keeps the carriers hostReadsCarrier names for the host; for every
//     host that order is its routeCarriers order (install/host-tools.test.ts asserts it).
// (f) ONE LINE PER LAUNCH FILE (quick task 261018-hs8, D-06, human 2026-10-18 after review CR-01; it reverses planner
//     decision PD-1, which made each launch file a route carrier). A launch file (the row's launchAgent; host-tools.ts
//     launchCarriers derives the same set, and step (f) narrows the row on its launch pair instead, so its session
//     phrase has no default, quick task 261019-i3g, review IN-13) is read only by a session the user starts with it,
//     never by a default session, so it is in
//     no step above: it neither gives a host its reach line nor saves a carrier from being counted. Its own line is
//     worded by host-tools.ts launchSession (quick task 261018-vfm): "a session started with" the launch command for
//     a `command` form, "a session where you pick" the agent in the panel for a `panel` form. It is read through the
//     same classifyCarrier, and THE ORDER IS READ STATE, THEN OWNERSHIP, THEN THE ROUTE (quick task 261019-faq):
//       absent → an uncounted `note` with absentRemedy;
//       unread → WARN, no verdict (whose file it is cannot be judged for a file that was not read);
//       not install's own (launchOwned, THE ONE OWNER install's closing line asks too, review WR-08) → a counted WARN
//         whatever the file holds, printing launchOwned's reason ("<rel> is not shown to be install's copy (<cause>)",
//         the one the closing line prints too, review WR-09), telling the user to read the file before starting
//         a session with it, and the move-it-away remedy. Before this fix a file holding the route sentence was ok
//         whoever wrote it, while the closing line offered no launch form for the same file;
//       install's own, carrying the route, and step (a)'s route resolved → ok;
//       install's own, carrying the route, step (a)'s route not resolved → an uncounted `note` saying the session cannot
//         reach the Orchestrator (review WR-07: before it, step (f) printed ok for a session that cannot reach the role
//         files, the rule step (e) applies fixed in one arm only). Step (a)'s FAIL is the one counted finding for that
//         cause, as it is for step (e)'s reach lines;
//       install's own stale copy → FAIL with `Re-run install.js`;
//       install's own file in the `user` state (a copy without the route that install cannot refresh; install's own
//         link would land here too, though install writes launch files as copies in every mode) → WARN, with its
//         reason (CarrierClass carries one for `user`, so there is no default) and userRemedy (linkOwnership's remedy
//         for such a link, else the move-it-away remedy);
//       `appendable` → a thrown Error (quick task 261019-i3g, review IN-13): installWouldWrite answers append only for a
//         ROUTE_BLOCKS carrier and no launch file is one, so reaching it is a bug in that check, and step (f) fails
//         loudly rather than word an append as "install will not write it". An exhaustiveness check over the state
//         stops a new state from compiling until step (f) gives it an arm.
// THE AGENTS IT SPEAKS FOR (phase 34.1, D-07; VERDICT-1; D-26, IN-21): `hosts` is the doctor's doctorHosts answer, the
// agents recorded in this target as chosen (or by the legacy rule; the detected agents, announced in a note, when
// nothing is recorded) that have something installed here: a holding ledger entry they own, or a file at their entry
// path. Every step above asks about those agents only: (b) classifies routeCarrierSet(hosts), (c) builds the facts for
// them, (d) passes them to strandedBy and names only them as readers, and (e) prints one reach line per one of them, in
// registry order. A carrier none of them reads is not reported, and an agent nobody chose here, or a recorded agent
// with nothing installed here (its own note, with the command that writes its entry), gets no reach line and no
// counted finding.
// It writes nothing. Ownership comes from owns over the ledger the doctor reads, and what install would write from
// installWouldWrite over it, so install, uninstall and --check cannot disagree about whose file a carrier is or what
// install writes into it. Function declarations only, and the doctor's own
// ledger read: module consts declared below the `--check` early exit are in their temporal dead zone here.
function kitRouteFindings(marker: InstallMarker, ledger: LedgerRead, markerFile: string, adapterKit: string, hosts: readonly HostTool[]): void {
  // (a) Truthiness, as the kit-root cross-check reads the same field: a recorded path is never compared raw
  // here (WIN-1, path-spelling census); it is only joined and read.
  const kitRoot = typeof marker.kitRoot === "string" ? marker.kitRoot : "";
  let routeResolves = false;
  // The one wording of "step (a) did not reach a readable Orchestrator file": step (e)'s reach line and step (f)'s
  // launch note both print it (quick task 261019-faq, review WR-07), so one condition has one sentence.
  const routeUnresolved = "the kit route does not lead to a readable roles/orchestrator.md";
  if (!kitRoot) {
    docFail(
      `kit route: ${markerFile} records no \`kitRoot\`, so a host with no Claude Code adapter that follows the ` +
        `kit route cannot reach the Orchestrator. Re-run install.js \`${doctorInstallCommand()}\` (then \`${doctorCheckCommand()}\`)`,
    );
  } else if (nothingAt(kitRoot)) {
    // THE RECORDED KIT ROOT IS NOT HERE (plan 49-07, 2026-12-17, RECOV-04): one lstat that finds no entry (nothingAt). It
    // asks for existence only: nothing is read from how the path is spelled, and no operating system is guessed. Anything
    // at the path, and any other error, keeps the wording of the read below. The printed command states the recorded kit
    // home (COMMAND_CONTEXT, D-36), which may be one this machine cannot have, so the line says where that command copies
    // the kit and how to name another kit home. The recorded path is printed through printableLine.
    docFail(
      `kit route: the \`kitRoot\` field of ${markerFile} names ${printableLine(kitRoot)}, which does not exist on this machine; ` +
        `a re-install replaces it. A host with no Claude Code adapter that follows the route cannot reach the ` +
        `Orchestrator until then. Re-run install.js \`${doctorInstallCommand()}\` (then \`${doctorCheckCommand()}\`). That ` +
        `command copies the kit to ${printableLine(DOCTOR_KIT_HOME)}; if that is not your kit home on this machine, set its ` +
        `GRUGOPS_HOME to the one that is`,
    );
  } else {
    const orchestrator = join(kitRoot, "roles", "orchestrator.md");
    const read = readUserFile(orchestrator);
    if (read.state === "ok") {
      routeResolves = true;
      docReport(
        "ok",
        `kit route: the \`kitRoot\` field of .grugops/install.json leads to ${orchestrator}, a readable file — a ` +
          `host with no Claude Code adapter that follows the route reaches the Orchestrator`,
      );
    } else {
      docFail(
        `kit route: the \`kitRoot\` field of ${markerFile} leads to ${orchestrator}, which ` +
          `${read.state === "absent" ? "is not present" : unreadState(read)} — a host with no Claude Code adapter that ` +
          `follows the route cannot reach the Orchestrator. Re-run install.js \`${doctorInstallCommand()}\` (then \`${doctorCheckCommand()}\`)`,
      );
    }
  }
  // (b) One read per path for the whole run (plan 34-32): every carrier line and reach line of this run
  // states what the same read found.
  const cache = new Map<string, UserFileRead>();
  const readAt: ReadAt = (rel) => {
    let r = cache.get(rel);
    if (r === undefined) {
      r = readUserFile(join(TARGET, ...rel.split("/")));
      cache.set(rel, r);
    }
    return r;
  };
  const rels = routeCarrierSet(hosts);
  const classes = new Map<string, CarrierClass>();
  for (const rel of rels) classes.set(rel, classifyCarrier(rel, ledger, readAt));
  // (c) hostReadsCarrier, asked once per installed host and carrier.
  const answers = new Map<string, Map<string, boolean>>();
  for (const host of hosts) {
    const mine = new Map<string, boolean>();
    for (const rel of rels) mine.set(rel, hostReadsCarrier(host, rel));
    answers.set(host.id, mine);
  }
  const adapterReal = kitReal(adapterKit);
  const facts: RouteFacts = {
    reads: (h, rel) => answers.get(h.id)?.get(rel) === true,
    holds: (rel) => classes.get(rel)?.state === "route",
    adapterReaches: (h) => h.adapter === "claude-kit" && adapterReal,
  };
  const adapterText = `its adapters' KIT= line (${adapterKit})`;
  /** How `h` has the route here: the carriers reachVia names and its adapter, or null when nothing gives it one. */
  const hasRouteThrough = (h: HostTool): string | null => {
    const v = reachVia(h, facts);
    const through = [...v.carriers, ...(v.adapter ? [adapterText] : [])];
    return through.length > 0 ? through.join(", ") : null;
  };
  // The absent arm's remedy (plan 34-34, D-27 point 3; phase 34.1 D-15): from installWouldWrite, the one owner install
  // asks. `create` (readForWrite answers create: no link, non-directory or unreadable component on the way; and, for a
  // whole file, the kit's current text for it can be read) → `Re-run install.js`; none → the reason install will not
  // write it. A refresh or append answer for a path this read found absent means it changed between the two reads.
  const absentRemedy = (rel: string): string => {
    const w = installWouldWrite(ledger, rel);
    if (w.act === "create") return `Re-run install.js, which writes it where nothing is: \`${doctorInstallCommand()}\``;
    if (w.act === "none") return `Install will not write it: ${w.why}`;
    return `${join(TARGET, ...rel.split("/"))} is there now, so run install.js --check again: \`${doctorCheckCommand()}\``;
  };
  // The `user` remedy (phase 34.1, D-16, D-17): for install's own --symlink link, linkOwnership's remedy (remove the
  // link and re-run install.js), never an edit of the file the link points to (WR-16); otherwise the sentence to add
  // by hand, after the start-here sentence only when the file has one (IN-17). A launch file's line (f) passes its own
  // by-hand text as `otherwise`.
  const userRemedy = (rel: string, otherwise?: string): string => {
    const link = linkOwnership(ledger, rel);
    return link.own ? link.remedy : (otherwise ?? `Add this sentence (after the start-here sentence, if the file has one): ${KIT_ROUTE}`);
  };
  // Install's own stale copy: the remedy the carrier lines (d) and the launch-file lines (f) both print.
  const ownStaleRemedy = `Re-run install.js: it replaces install's own unedited copy with the current one: \`${doctorInstallCommand()}\``;
  // A launch file's one by-hand remedy (quick task 261019-faq, review WR-08): move the file away and let install write
  // its own. The launch-file lines (f) print it for a file not shown to be install's copy, and pass it as userRemedy's
  // `otherwise` for install's own file that lacks the route. The old second sentence (add KIT_ROUTE to the file you keep)
  // is gone: an edited launch file is no longer install's copy, so adding the sentence can never clear the line.
  const launchMoveRemedy = `To start grugops that way, move that file elsewhere and re-run install.js, which writes its launch file where nothing is: \`${doctorInstallCommand()}\``;
  // (d) One line per carrier.
  for (const rel of rels) {
    const cls = classes.get(rel) as CarrierClass;
    const readers = hosts.filter((h) => facts.reads(h, rel));
    const readBy = readers.length > 0 ? readers.map((h) => h.name).join(", ") : "no registry host here";
    if (cls.state === "route") {
      docReport("ok", `kit route carried by ${rel} (read by ${readBy})`);
      continue;
    }
    const remedy =
      cls.state === "own-stale"
        ? ownStaleRemedy
        : cls.state === "appendable"
          ? `Re-run install.js: it appends install's start-here block, which carries the route: \`${doctorInstallCommand()}\``
          : cls.state === "user"
            ? userRemedy(rel)
            : cls.state === "absent"
              ? absentRemedy(rel)
              : `It was not read, so NO VERDICT was reached on whether it carries the kit route`;
    const stranded = strandedBy(rel, facts, hosts);
    if (stranded.length === 0) {
      const how = readers.map((h) => `${h.name} through ${hasRouteThrough(h) ?? "nothing"}`);
      const what = cls.state === "unread" ? readStateText(cls.read) : CARRIER_STATE_TEXT[cls.state];
      docReport(
        "note",
        `kit route: ${rel} ${what}${cls.why === null ? "" : ` (${cls.why})`}; no host is left without a route by it` +
          `${how.length > 0 ? `: the hosts that ${cls.state === "absent" || cls.state === "unread" ? "would read it" : "read it here"} have the route another way (${how.join("; ")})` : ""}. ${remedy}`,
      );
      continue;
    }
    const leaves = `(it leaves ${stranded.map((h) => h.name).join(", ")} without a route to the Orchestrator)`;
    if (cls.state === "absent") {
      docWarn(`kit route: ${rel} ${leaves} is not present, so it gives those hosts no grugops pointer here. ${remedy}`);
    } else if (cls.state === "unread") {
      docWarn(`kit route: ${rel} ${leaves} ${readStateText(cls.read)} — it was not read, so NO VERDICT was reached on whether it carries the kit route`);
    } else if (cls.state === "own-stale") {
      docFail(
        `kit route missing from ${rel} ${leaves}: install wrote it in an earlier install and it still holds what ` +
          `install wrote, so it names no route to the kit, which a scripted install puts outside this repository. ${remedy}`,
      );
    } else if (cls.state === "appendable") {
      docWarn(`kit route missing from ${rel} ${leaves}: it holds no install block, and a re-install appends install's block, which carries the route. ${remedy}`);
    } else {
      docWarn(
        `kit route missing from ${rel} ${leaves}: install will not write the route into it (${cls.why}), so --check ` +
          `reports it and install leaves it as it is. ${remedy}`,
      );
    }
  }
  // (e): the reach line, per installed host.
  for (const host of hosts) {
    const read = rels.filter((rel) => facts.reads(host, rel));
    const v = reachVia(host, facts);
    const via = routeResolves ? v.carriers : [];
    if (via.length > 0 || v.adapter) {
      docReport("reach", `${host.name}: reaches the Orchestrator through ${[...via, ...(v.adapter ? [adapterText] : [])].join(", ")}`);
      continue;
    }
    const why = read.map((rel) => `${rel} ${CARRIER_STATE_TEXT[classes.get(rel)?.state ?? "unread"]}`);
    if (!routeResolves) why.push(routeUnresolved);
    if (host.adapter === "claude-kit") why.push("its adapters' KIT= line names no kit");
    if (why.length === 0) why.push("no file it reads here carries the kit route");
    docReport("reach", `${host.name}: CANNOT reach the Orchestrator: ${why.join("; ")}`);
  }
  // (f): one line per launch file of an installed host (D-06). The row is narrowed on its launch pair, so the session
  // phrase is a string with no default (quick task 261019-i3g, review IN-13).
  for (const host of hosts) {
    if (host.launchAgent === null) continue;
    const rel = host.launchAgent;
    const cls = classifyCarrier(rel, ledger, readAt);
    const session = launchSession(host);
    const aside = `A default ${host.name} session does not read it, so no reach line counts it`;
    if (cls.state === "absent") {
      docReport("note", `launch file ${rel} is not present, so ${session} has no grugops launch file here. ${aside}. ${absentRemedy(rel)}`);
      continue;
    }
    if (cls.state === "unread") {
      docWarn(`launch file ${rel} ${readStateText(cls.read)} — it was not read, so NO VERDICT was reached on whether ${session} gets the kit route. ${aside}`);
      continue;
    }
    const own = launchOwned(ledger, rel);
    if (!own.own) {
      docWarn(
        `launch file ${own.reason}. --check cannot vouch for what ${session} reads (${host.name}), ` +
          `so read that file before you start a session with it. ${aside}. ${launchMoveRemedy}`,
      );
    } else if (cls.state === "route" && routeResolves) {
      docReport("ok", `launch file ${rel} carries the kit route: ${session} reads it (${host.name}). ${aside}`);
    } else if (cls.state === "route") {
      docReport(
        "note",
        `launch file ${rel} carries the kit route, but ${routeUnresolved} (the kit-route FAIL says why), so ` +
          `${session} cannot reach the Orchestrator (${host.name}). ${aside}`,
      );
    } else if (cls.state === "own-stale") {
      docFail(
        `launch file ${rel} is install's own copy from an earlier install, without the kit route, so ${session} gets ` +
          `no route to the kit, which a scripted install puts outside this repository. ${aside}. ${ownStaleRemedy}`,
      );
    } else if (cls.state === "user") {
      const remedy = userRemedy(rel, launchMoveRemedy);
      docWarn(
        `launch file ${rel} has no kit route, and install will not write it (${cls.why}), ` +
          `so ${session} reads that file and gets no route to the Orchestrator. ${aside}. ${remedy}`,
      );
    } else if (cls.state === "appendable") {
      // Unreachable: installWouldWrite answers append only for a ROUTE_BLOCKS carrier, and no launch file is one. A
      // launch file reaching it is a bug in that check, so step (f) fails loudly rather than word an append it has
      // no words for (the old default called it "install will not write it"; review IN-13).
      throw new Error(
        `kitRouteFindings: launch file ${rel} is in the appendable state, but only a ROUTE_BLOCKS carrier can answer append and no launch file is one`,
      );
    } else {
      const unhandled: never = cls;
      throw new Error(`kitRouteFindings: launch file ${rel} has a carrier state step (f) does not handle: ${JSON.stringify(unhandled)}`);
    }
  }
}

// doctor: the INSTALL-05 verifier. Read-only by construction. Returns 0 on pass / WARN-only,
// nonzero on any FAIL (or WARN + --strict).
// --- THE DOCTOR'S DECLARED-SKILLS SECTION (phase 42, plan 42-02; SKILL-05, D-24 to D-26) -------------------------
// The declared skills come from ONE parser, scripts/canonical-frontmatter.ts roleSkillsOf behind admitRole, which
// install/ cannot import (33.1 D-18/D-28). So the doctor SPAWNS the committed reader scripts/role-skills-reader.js over
// the kit home it checks and reads its one line of JSON. The spawn is process.execPath and a fixed script path under
// GRUGOPS_SRC, with no shell, stdin ignored, a timeout and an output cap (T-42-06). Anything but exit 0 and one
// non-empty line of the report's shape fails closed to one `declared skills not checked` line, and every skill key and
// role name is checked against the kebab pattern before any path is joined (T-42-26). Presence is a stat of
// `<folder>/<skill>/SKILL.md` followed through links; no file content is read. Every line is uncounted (D-25).

/** The tail of every per-skill line: the skill is optional, and docs/skills.md says how to get it. */
const OPTIONAL_SKILL = "; optional, see docs/skills.md";

/** A role name or a skill name as the one grammar admits it: lower-case kebab, compared byte for byte (D-03). */
const KEBAB_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The bidirectional format characters: U+061C, U+200E, U+200F, U+202A to U+202E and U+2066 to U+2069. */
const BIDI_FORMAT = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

/**
 * `text` safe in one printed line (phase 42 review CR-02): C0 and C1 control characters and DEL taken out by
 * stripControlChars, and the bidirectional format characters too, so a role file, the reader's stderr, a plugin record or
 * an environment value cannot send an escape sequence to the terminal or reorder the line. Every line the declared-skills
 * section and the Claude Code version line print passes through it.
 */
function printableLine(text: string): string {
  return stripControlChars(text, false).replace(BIDI_FORMAT, "");
}

/** A parsed JSON value that is an object (not null, not an array). */
function isJsonObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

/**
 * The reader's report, checked: skill name -> declaring roles, in the reader's order (skills in first-declaration
 * order, roles sorted), and each role the reader refused with its reason.
 */
interface DeclaredSkills {
  readonly skills: ReadonlyMap<string, readonly string[]>;
  readonly refusals: readonly { readonly role: string; readonly reason: string }[];
  /**
   * The file stems the reader reported, refused or declaring, that are not lower-case kebab and so not role names (review
   * WR-03): a stray `NOTES.md` in the roles folder. Each is reported by itself, and its declarations are left out.
   */
  readonly strays: readonly string[];
}

/** Spawn the reader over DOCTOR_KIT_HOME. A string is the reason the declared skills could not be read. */
function readDeclaredSkills(): DeclaredSkills | string {
  const reader = join(GRUGOPS_SRC, "scripts", "role-skills-reader.js");
  const r = spawnSync(process.execPath, [reader, DOCTOR_KIT_HOME], {
    encoding: "utf8",
    timeout: 15000,
    maxBuffer: 1048576,
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  const firstErr = printableLine((r.stderr ?? "").trim().split("\n")[0] ?? "");
  const said = firstErr === "" ? "" : `: ${firstErr.length > 300 ? firstErr.slice(0, 300) + "..." : firstErr}`;
  if (r.error !== undefined) return `the role-skills reader ${reader} could not be run (${errCode(r.error)})`;
  if (r.signal !== null) return `the role-skills reader ${reader} was stopped by the signal ${r.signal}`;
  if (r.status !== 0) return `the role-skills reader ${reader} exited ${String(r.status)}${said}`;
  const out = r.stdout ?? "";
  const body = out.endsWith("\n") ? out.slice(0, -1) : out;
  if (body.trim() === "" || body.includes("\n")) {
    return `the role-skills reader ${reader} did not print exactly one line of output`;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return `the role-skills reader ${reader} printed a line that is not JSON`;
  }
  const notShape = `the role-skills reader ${reader} printed JSON that is not its report`;
  if (!isJsonObject(parsed) || !isJsonObject(parsed.skills) || !Array.isArray(parsed.refusals)) return notShape;
  const refusals: { role: string; reason: string }[] = [];
  const strays = new Set<string>();
  for (const ref of parsed.refusals) {
    if (!isJsonObject(ref) || typeof ref.role !== "string" || typeof ref.reason !== "string") return notShape;
    if (!KEBAB_NAME.test(ref.role)) {
      strays.add(ref.role);
      continue;
    }
    // One line on the report: whitespace runs collapse to one space, control and bidi characters are taken out (the
    // reason quotes role-file bytes, review CR-02) and a long reason is cut.
    const reason = printableLine(ref.reason.replace(/\s+/g, " ")).trim();
    refusals.push({ role: ref.role, reason: reason.length > 300 ? reason.slice(0, 300) + "..." : reason });
  }
  const skills = new Map<string, readonly string[]>();
  for (const [name, roles] of Object.entries(parsed.skills)) {
    if (!KEBAB_NAME.test(name) || !Array.isArray(roles) || roles.length === 0) return notShape;
    if (!roles.every((x): x is string => typeof x === "string")) return notShape;
    for (const x of roles) if (!KEBAB_NAME.test(x)) strays.add(x);
    const declaringRoles = roles.filter((x) => KEBAB_NAME.test(x));
    // A skill only stray files declare is not a declared skill of any role.
    if (declaringRoles.length > 0) skills.set(name, declaringRoles);
  }
  // A role the reader refused declares nothing here; the role-frontmatter guard reports the refusal as a failure.
  return { skills, refusals, strays: [...strays].sort() };
}

/**
 * Whether `<root>/<rel>/<skill>/SKILL.md` is a regular file, the path followed. `rel` is a POSIX path. A stat that fails
 * for any other reason than an absent entry (a file where a folder should be, no permission) reads as not present.
 */
function skillFileAt(root: string, rel: string, skill: string): boolean {
  return skillFileIn(join(root, ...rel.split("/")), skill);
}

/**
 * Whether `<folder>/<skill>/SKILL.md` is a regular file, the path followed. A name that is not lower-case kebab is never
 * joined into a path and reads as not present. Only a stat: no file content is read.
 */
function skillFileIn(folder: string, skill: string): boolean {
  if (!KEBAB_NAME.test(skill)) return false;
  try {
    return statSync(join(folder, skill, "SKILL.md"), { throwIfNoEntry: false })?.isFile() === true;
  } catch {
    return false;
  }
}

/**
 * The environment variables that move where a host keeps skills, each read by name (plan 42-08, D-24).
 * CLAUDE_CODE_PLUGIN_CACHE_DIR moves Claude Code's plugins root; the others are the HOST_SKILL_DIRS `userOverrides`
 * names (install/agents-record.test.ts pins this set to theirs). `read` is every name read; `set` holds the ones with a
 * value, a blank value counting as unset. The doctor only looks where they point, or says it did not look; they decide
 * no kit home, mode, checkout or target. A second consumer (plan 47-11, D-25): piSubagentsDeclared takes
 * PI_CODING_AGENT_DIR from `set` to find Pi's agent directory, so install keeps this one reader of the variables.
 */
function hostSkillEnv(): { readonly read: ReadonlySet<string>; readonly set: ReadonlyMap<string, string> } {
  const values: Readonly<Record<string, string | undefined>> = {
    CLAUDE_CODE_PLUGIN_CACHE_DIR: process.env.CLAUDE_CODE_PLUGIN_CACHE_DIR,
    CLAUDE_CONFIG_DIR: process.env.CLAUDE_CONFIG_DIR,
    CODEX_HOME: process.env.CODEX_HOME,
    OPENCODE_CONFIG_DIR: process.env.OPENCODE_CONFIG_DIR,
    XDG_CONFIG_HOME: process.env.XDG_CONFIG_HOME,
    COPILOT_HOME: process.env.COPILOT_HOME,
    PI_CODING_AGENT_DIR: process.env.PI_CODING_AGENT_DIR,
  };
  return {
    read: new Set(Object.keys(values)),
    set: new Map(Object.entries(values).filter((e): e is [string, string] => e[1] !== undefined && e[1] !== "")),
  };
}

// PI_SUBAGENTS_VETTED_SOURCES (plan 47-28, WR-05): the source strings that name the one package the human checked
// (47-16-LIVE-RUNS.md, "pi-subagents legitimacy": npm `pi-subagents`, repository github.com/nicobailon/pi-subagents).
// Pi's package sources (https://docs.pi.dev/latest/packages, retrieved 2026-12-05) are npm with an optional version
// (`npm:pkg@1.0.0`), `git:` with an optional ref (`git:github.com/owner/repo@v1`), an https URL treated as a git source
// (`https://github.com/owner/repo`), and a local path (`./pkg`). So the vetted package counts as the unscoped npm name
// with an optional `@<version>`, and as the nicobailon repository in its `git:` and https forms, each with an optional
// `.git` and an optional `@<ref>`. A local path does not count: nothing ties its contents to the checked package. A
// match on the name suffix alone (`pi-subagents` at the end of any source) is deliberately NOT used: it would count an
// unchecked fork, such as `npm:@tintinweb/pi-subagents` (47-SECURITY.md flag 1), as the package the human checked.
const PI_SUBAGENTS_VETTED_SOURCES: readonly RegExp[] = [
  /^npm:pi-subagents(?:@[^\s/@]+)?$/,
  /^git:github\.com\/nicobailon\/pi-subagents(?:\.git)?(?:@\S+)?$/,
  /^https:\/\/github\.com\/nicobailon\/pi-subagents(?:\.git)?(?:@\S+)?$/,
];
// A source that names a package called pi-subagents by its last path or name segment, vetted or not: the `npm:` scoped
// form, a local path, another repository. Used only to say that such an entry was seen and is not counted.
const PI_SUBAGENTS_NAMED_SOURCE = /(?:^|[:/])pi-subagents(?:\.git|\/)?(?:@[^/]*)?$/;
/**
 * Whether the `pi-subagents` package is declared where Pi reads package declarations (plan 47-11, D-25). Pi's
 * sub-agent files under `.pi/agents/` work only through that third-party package, and grugops never installs it.
 * Two files are read, read-only and bounded, through readUserFile: `settings.json` in Pi's agent directory (personal
 * installs; the directory is PI_CODING_AGENT_DIR when set and not blank, else `~/.pi/agent`: Pi
 * docs/environment-variables.md, retrieved 2026-12-03, and 34-RESEARCH from Pi source), and the target's
 * `.pi/settings.json` (`pi install --local`). A file declares the package when its top-level `packages` array holds a
 * source string of the vetted package (PI_SUBAGENTS_VETTED_SOURCES), or an object whose `source` string is one (both
 * forms, 47-RESEARCH Assumption A1). An absent file is no problem; a file that is not a regular file, cannot be read or
 * does not parse is a named problem, and nothing is printed from any file beyond its path and the problem (T-47-29).
 * `otherSource` names each file whose `packages` holds a source that ends in `pi-subagents` but is not the vetted
 * package (a scoped or forked npm name, a local path, another repository); the refusal names the file and never the
 * entry. No subprocess runs (`pi list` may be absent from PATH) and nothing is written. Called only when the selection
 * includes Pi.
 */
function piSubagentsDeclared(target: string): {
  readonly declared: boolean;
  readonly read: readonly string[];
  readonly problems: readonly string[];
  readonly otherSource: readonly string[];
} {
  const override = hostSkillEnv().set.get("PI_CODING_AGENT_DIR");
  const agentDir = override !== undefined && override.trim() !== "" ? override : join(homedir(), ".pi", "agent");
  const files = [join(agentDir, "settings.json"), join(target, ".pi", "settings.json")];
  const sourceOf = (p: unknown): unknown => (p !== null && typeof p === "object" && !Array.isArray(p) ? (p as Record<string, unknown>).source : p);
  const vetted = (v: unknown): boolean => typeof v === "string" && PI_SUBAGENTS_VETTED_SOURCES.some((re) => re.test(v));
  const otherNamed = (v: unknown): boolean => typeof v === "string" && !vetted(v) && PI_SUBAGENTS_NAMED_SOURCE.test(v);
  const problems: string[] = [];
  const otherSource: string[] = [];
  let declared = false;
  for (const file of files) {
    const r = readUserFile(file);
    if (r.state === "absent") continue;
    if (r.state !== "ok") {
      problems.push(`${file} ${unreadState(r)}`);
      continue;
    }
    const parsed = readJsonText(r.bytes);
    if (!parsed.ok) {
      problems.push(`${file} ${parsed.why}`);
      continue;
    }
    const doc = documentValue(parsed);
    const packages = doc !== null && typeof doc === "object" && !Array.isArray(doc) ? (doc as Record<string, unknown>).packages : undefined;
    if (!Array.isArray(packages)) continue;
    const sources = packages.map(sourceOf);
    if (sources.some(vetted)) declared = true;
    if (sources.some(otherNamed)) otherSource.push(file);
  }
  return { declared, read: files, problems, otherSource };
}

/**
 * The skill folders Claude Code plugin installs carry, listed once per run (plan 42-08, D-24). `folders` are absolute:
 * each installed plugin's `<installPath>/skills` and each `skills` path of its `.claude-plugin/plugin.json`.
 * `notChecked` says why some plugin's folders could not be listed; a skill none of `folders` holds is then `not
 * checked`, never `not found`. Found on disk is not the same as enabled in a session: `enabledPlugins`, synced plugins
 * and other plugin forms are not read.
 */
interface PluginSkillFolders {
  readonly folders: readonly string[];
  readonly notChecked: string | null;
}

/**
 * Read `<plugins root>/installed_plugins.json` and each plugin's manifest through readUserFile. The plugins root is
 * CLAUDE_CODE_PLUGIN_CACHE_DIR when set, else `<home>/.claude/plugins`. An absent record means no plugin is installed.
 * Anything else this check cannot read (an unreadable file, not JSON, another shape) makes the whole lookup not
 * checked (T-42-04). Whether CLAUDE_CODE_PLUGIN_CACHE_DIR and each recorded installPath are absolute is decided by
 * user-file.ts isRecordedAbsolute, the one absoluteness rule (install/path-spelling-census.test.ts rule (f)).
 */
function claudePluginSkillFolders(home: string, env: ReadonlyMap<string, string>): PluginSkillFolders {
  const given = env.get("CLAUDE_CODE_PLUGIN_CACHE_DIR");
  if (given !== undefined && !isRecordedAbsolute(given)) {
    return { folders: [], notChecked: `CLAUDE_CODE_PLUGIN_CACHE_DIR is ${given}, which is not an absolute path` };
  }
  const record = join(given ?? join(home, ".claude", "plugins"), "installed_plugins.json");
  const read = readUserFile(record);
  if (read.state === "absent") return { folders: [], notChecked: null };
  if (read.state !== "ok") return { folders: [], notChecked: `the plugin record ${record} ${readStateText(read)}` };
  let parsed: unknown;
  try {
    parsed = JSON.parse(read.text);
  } catch {
    return { folders: [], notChecked: `the plugin record ${record} is not JSON` };
  }
  const notShape = { folders: [], notChecked: `the plugin record ${record} is not in the shape this check reads` };
  if (!isJsonObject(parsed) || !isJsonObject(parsed.plugins)) return notShape;
  const folders: string[] = [];
  const refused: string[] = [];
  for (const [key, entries] of Object.entries(parsed.plugins)) {
    if (!Array.isArray(entries)) return notShape;
    for (const entry of entries) {
      if (!isJsonObject(entry) || typeof entry.installPath !== "string") return notShape;
      const installPath = entry.installPath;
      if (!isRecordedAbsolute(installPath)) {
        refused.push(`plugin ${key} has an installPath that is not an absolute path`);
        continue;
      }
      folders.push(join(installPath, "skills"));
      const listed = manifestSkillFolders(key, installPath);
      if (typeof listed === "string") refused.push(listed);
      else folders.push(...listed);
    }
  }
  const notChecked = refused.length === 0 ? null : refused.length === 1 ? refused[0] : `${refused[0]} (and ${refused.length - 1} more)`;
  return { folders, notChecked: notChecked ?? null };
}

/**
 * The absolute folders the `skills` field of `<installPath>/.claude-plugin/plugin.json` adds (a path or a list of
 * paths), or why they could not be listed. No manifest, or no `skills` field, adds none. A path that is absolute, has a
 * `..` segment or resolves outside installPath, links followed, is refused before anything under it is looked at
 * (T-42-05).
 */
function manifestSkillFolders(key: string, installPath: string): string[] | string {
  const manifest = join(installPath, ".claude-plugin", "plugin.json");
  const read = readUserFile(manifest);
  if (read.state === "absent") return [];
  if (read.state !== "ok") return `the manifest of plugin ${key}, ${manifest}, ${readStateText(read)}`;
  let parsed: unknown;
  try {
    parsed = JSON.parse(read.text);
  } catch {
    return `the manifest of plugin ${key}, ${manifest}, is not JSON`;
  }
  if (!isJsonObject(parsed)) return `the manifest of plugin ${key}, ${manifest}, is not a JSON object`;
  const skills = parsed.skills;
  if (skills === undefined) return [];
  const paths = typeof skills === "string" ? [skills] : Array.isArray(skills) && skills.every((x) => typeof x === "string") ? (skills as string[]) : null;
  if (paths === null) return `the manifest of plugin ${key} has a skills value that is not a path or a list of paths`;
  const out: string[] = [];
  for (const p of paths) {
    const inside = folderInsidePlugin(installPath, p);
    if (inside === null) {
      return `the manifest of plugin ${key} names the skills path ${JSON.stringify(p)}, which is absolute, has a .. segment or leaves the plugin folder (links followed)`;
    }
    out.push(inside);
  }
  return out;
}

/**
 * `p` resolved under `installPath`, or null when it is empty, absolute, has a `..` segment or lands outside it, links
 * followed. The first test refuses a path that is absolute or drive-qualified under either path flavor, whatever the
 * host; the other two are containment tests on a result relative() just computed, first lexical, then over the real
 * paths user-file.ts realPathThroughExisting gives (review WR-02: a link inside the plugin to a folder outside it is
 * refused); install/path-spelling-census.test.ts rule (f) classifies them with this reason.
 */
function folderInsidePlugin(installPath: string, p: string): string | null {
  if (p === "" || isAbsolute(p) || /^[A-Za-z]:/.test(p) || p.startsWith("/") || p.startsWith("\\")) return null;
  const segments = p.split(/[\\/]/);
  if (segments.includes("..")) return null;
  const abs = resolve(installPath, ...segments.filter((x) => x !== "" && x !== "."));
  const rel = relative(installPath, abs);
  if (rel === ".." || rel.startsWith(".." + sep) || isAbsolute(rel)) return null;
  // Links followed (review WR-02): skillFileIn's stat follows them, so the containment is decided on real paths too. A
  // path whose real location cannot be read (a dangling link, a component that cannot be searched) is refused.
  const realBase = realPathThroughExisting(installPath);
  const realAbs = realPathThroughExisting(abs);
  if (realBase === null || realAbs === null) return null;
  const realRel = relative(realBase, realAbs);
  if (realRel === ".." || realRel.startsWith(".." + sep) || isAbsolute(realRel)) return null;
  return abs;
}

/**
 * The skill folders of a host that keeps each plugin in its own folder under `<home>/<userRoot>` (Antigravity CLI):
 * `<child>/skills` for every child. An absent root means no plugin is installed; a root that cannot be listed makes the
 * lookup not checked. Only a directory listing: no file content is read.
 */
function pluginFolderSkillFolders(home: string, userRoot: string): PluginSkillFolders {
  const root = join(home, ...userRoot.split("/"));
  let names: string[];
  try {
    names = readdirSync(root);
  } catch (e) {
    const code = errCode(e);
    if (code === "ENOENT") return { folders: [], notChecked: null };
    return { folders: [], notChecked: `the plugin folder ${root} could not be listed (${code})` };
  }
  return { folders: names.sort().map((name) => join(root, name, "skills")), notChecked: null };
}

/**
 * Print the declared-skills lines for `hosts`: one line per declared skill per installed agent. `home` is the user's
 * home directory, the root of every HOST_SKILL_DIRS user folder. The per-skill, per-agent decision is made in this one
 * function, so the plugin lookups and the not-checked cases join it here.
 */
function doctorDeclaredSkills(hosts: readonly HostTool[], home: string): void {
  if (hosts.length === 0) return;
  // Every line through printableLine: a reason can quote the plugin record, a manifest or an environment value.
  const say = (label: "ok" | "advisory", msg: string): void => docReport(label, printableLine(msg));
  const declared = readDeclaredSkills();
  if (typeof declared === "string") {
    say("advisory", `declared skills not checked: ${declared}`);
    return;
  }
  for (const stray of declared.strays) {
    const name = stray.length > 100 ? stray.slice(0, 100) + "..." : stray;
    say(
      "advisory",
      `declared skills of ${name}.md in the roles folder not checked: the file name is not a role name, ` +
        "which is lower-case letters, digits and hyphens",
    );
  }
  for (const { role, reason } of declared.refusals) {
    say("advisory", `declared skills of ${role} not read: ${reason} (the role-frontmatter guard reports this)`);
  }
  const env = hostSkillEnv();
  // The plugin lookups read the filesystem, so each runs at most once per run and only when a skill needs it.
  let claudePlugins: PluginSkillFolders | undefined;
  const pluginFolders = new Map<string, PluginSkillFolders>();
  for (const [skill, roles] of declared.skills) {
    const who = `${skill} (${roles.join(", ")})`;
    for (const h of hosts) {
      const dirs = HOST_SKILL_DIRS[h.id];
      if (dirs === undefined) {
        say("advisory", `skill ${who} not checked for ${h.name}: this build lists no skill folders for it${OPTIONAL_SKILL}`);
        continue;
      }
      // A set override may move where the host reads user skills (review WR-01): then the default user folders, and for
      // Claude Code the default plugins root unless CLAUDE_CODE_PLUGIN_CACHE_DIR names one, are not where the host
      // looks, so a copy there is not counted as found. The project folders are always checked.
      const moved = dirs.userOverrides.filter((v) => env.set.has(v));
      const userRead = moved.length === 0;
      let found =
        dirs.project.some((rel) => skillFileAt(TARGET, rel, skill)) || (userRead && dirs.user.some((rel) => skillFileAt(home, rel, skill)));
      let pluginsNotChecked: string | null = null;
      const pluginsRead =
        dirs.plugins.kind === "claude-installed-plugins" ? userRead || env.set.has("CLAUDE_CODE_PLUGIN_CACHE_DIR") : userRead;
      if (!found && dirs.plugins.kind !== "unknown" && pluginsRead) {
        let lookup: PluginSkillFolders;
        if (dirs.plugins.kind === "claude-installed-plugins") {
          lookup = claudePlugins ??= claudePluginSkillFolders(home, env.set);
        } else {
          const userRoot = dirs.plugins.userRoot;
          lookup = pluginFolders.get(userRoot) ?? pluginFolderSkillFolders(home, userRoot);
          pluginFolders.set(userRoot, lookup);
        }
        found = lookup.folders.some((folder) => skillFileIn(folder, skill));
        pluginsNotChecked = lookup.notChecked;
      }
      if (found) {
        say("ok", `skill ${who} found for ${h.name}`);
        continue;
      }
      // A variable that may move the user folders: the doctor did not look where the host looks, so it does not guess.
      const unread = dirs.userOverrides.filter((v) => !env.read.has(v));
      if (unread.length > 0) {
        say("advisory", `skill ${who} not checked for ${h.name}: this build does not read ${unread.join(", ")}${OPTIONAL_SKILL}`);
        continue;
      }
      if (moved.length > 0) {
        const verb = moved.length === 1 ? "is" : "are";
        say(
          "advisory",
          `skill ${who} not checked for ${h.name}: ${moved.join(", ")} ${verb} set and may move where ${h.name} keeps user skills, ` +
            `which this check does not follow${OPTIONAL_SKILL}`,
        );
        continue;
      }
      if (pluginsNotChecked !== null) {
        say("advisory", `skill ${who} not checked for ${h.name}: ${pluginsNotChecked}${OPTIONAL_SKILL}`);
        continue;
      }
      const pluginClause = dirs.plugins.kind === "unknown" ? ` (plugin installs on ${h.name} are not checked: UNKNOWN - verify)` : "";
      say("advisory", `skill ${who} not found for ${h.name}${OPTIONAL_SKILL}${pluginClause}`);
    }
  }
}

/**
 * Whether `p` is a regular file this process may execute, the path followed: the `isFile` of findClaudeOnPath. A stat or
 * access that fails for any reason reads as no.
 */
function executableFile(p: string): boolean {
  try {
    if (statSync(p, { throwIfNoEntry: false })?.isFile() !== true) return false;
    accessSync(p, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * The Claude Code version check (phase 42, plan 42-05; SKILL-05). Runs `claude --version` once and compares the
 * version on the first line of its stdout with CLAUDE_CODE_LEVEL_FLOOR, the version the junior engineer level needs.
 * The caller runs it only when Claude Code is an installed host. Every line prints through docReport: below the floor
 * or not checked is `advisory`, at or above it is `ok`, and neither counter, --strict nor the exit status moves. Only
 * the parsed version digits reach the output, never the program's own text. A `claude` the doctor cannot run or read
 * gives "not checked" with the reason; the doctor never guesses a version.
 *
 * Review CR-01: `claude` is found by findClaudeOnPath in the absolute PATH entries only and run by that absolute path,
 * with `home` (the user's home folder) as its working folder, so neither the target nor a relative PATH entry can
 * supply it. On Windows the child also gets NoDefaultCurrentDirectoryInExePath=1. Review WR-04: on Windows an
 * npm-installed `claude` is usually a `.cmd` shim, which Node does not run without a shell, so that line says the shim
 * was found and not run. The Windows half was not run on a Windows host: `UNKNOWN - verify`.
 */
function doctorClaudeVersion(home: string): void {
  const notChecked = (reason: string): void => docReport("advisory", printableLine(`the Claude Code version was not checked: ${reason}`));
  const onPath = findClaudeOnPath(process.env.PATH, process.env.PATHEXT, { sep, delimiter, isAbsolute, join }, executableFile);
  if (onPath.kind === "absent") {
    const skipped = onPath.relativeSkipped ? "; PATH entries that are empty or not absolute are not searched" : "";
    notChecked(`\`claude\` was not found on PATH${skipped}`);
    return;
  }
  if (onPath.kind === "shim") {
    // Review WR-04: on Windows the first `claude` on PATH can be a `.cmd` shim (an npm install puts one there). It is
    // there and the user runs it, but this check runs no shell, so it says so instead of "not found".
    notChecked(`the first \`claude\` on PATH is ${onPath.path}, which is not a .com or .exe program; this check runs no shell, so it did not run it`);
    return;
  }
  const r = spawnSync(onPath.path, ["--version"], {
    encoding: "utf8",
    timeout: 5000,
    shell: false,
    cwd: home,
    // The whole environment, as the child inherits it anyway; on Windows also NoDefaultCurrentDirectoryInExePath=1.
    env: { ...process.env, ...(sep === "\\" ? { NoDefaultCurrentDirectoryInExePath: "1" } : {}) },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
    maxBuffer: 65536,
  });
  if (r.error !== undefined) {
    const code = errCode(r.error);
    if (code === "ETIMEDOUT") notChecked("`claude --version` did not finish within 5 seconds");
    else notChecked(`\`claude --version\` could not be run (${code})`);
    return;
  }
  if (r.signal !== null) {
    notChecked(`\`claude --version\` was stopped by the signal ${r.signal}`);
    return;
  }
  if (r.status !== 0) {
    notChecked(`\`claude --version\` exited ${String(r.status)}`);
    return;
  }
  const firstLine = (r.stdout ?? "").split("\n")[0] ?? "";
  const found = /^(\d+)\.(\d+)\.(\d+)\b/.exec(firstLine);
  const floor = /^(\d+)\.(\d+)\.(\d+)$/.exec(CLAUDE_CODE_LEVEL_FLOOR);
  if (found === null || floor === null) {
    notChecked("its first line does not start with a version number");
    return;
  }
  // Three integers, compared in order, so 2.1.1000 is above 2.1.293. BigInt keeps a long digit run exact.
  const have = [found[1], found[2], found[3]].map((d) => BigInt(d ?? "0"));
  const need = [floor[1], floor[2], floor[3]].map((d) => BigInt(d ?? "0"));
  let cmp = 0;
  for (let i = 0; i < 3 && cmp === 0; i += 1) {
    const a = have[i] ?? 0n;
    const b = need[i] ?? 0n;
    cmp = a < b ? -1 : a > b ? 1 : 0;
  }
  const version = `${String(found[1])}.${String(found[2])}.${String(found[3])}`;
  if (cmp < 0) {
    docReport(
      "advisory",
      `Claude Code ${version} is below v${CLAUDE_CODE_LEVEL_FLOOR}, the version the junior engineer level needs; ` +
        `see install/README.md "The engineer level adapters"`,
    );
    return;
  }
  docReport("ok", `Claude Code ${version} meets the v${CLAUDE_CODE_LEVEL_FLOOR} floor for the junior engineer level`);
}

function doctor(): number {
  DOC_FAILS = 0;
  DOC_WARNS = 0;
  console.log("== grugops doctor (--check) ==");
  console.log(`home:   ${DOCTOR_KIT_HOME}`);
  console.log(`kit:    ${DOCTOR_KIT_ROOT}`);
  // This run's own kit home, named here when it is not the one checked (plan 34.1-50, D-38, review WR-24). The doctor
  // reads it in one other place, the moved-kit FAIL in the kit-root cross-check below (GIVEN_KIT_HOME, plan 34.1-56,
  // D-42). Everything else below reads DOCTOR_KIT_HOME / DOCTOR_KIT_ROOT.
  if (canonicalPathSpelling(DOCTOR_KIT_HOME) !== canonicalPathSpelling(GRUGOPS_HOME)) {
    console.log(`given:  ${GRUGOPS_HOME} (this run's kit home, not used: --check reads the kit home install recorded for this repository)`);
  }
  console.log(`target: ${TARGET}`);
  console.log("");

  // Phase 50 (W50-T211): the marker path every doctor line names is in the product's one spelling, as TARGET on the
  // `target:` line above is; join alone spelled it with `\` on Windows beside that line's `/`.
  const markerFile = canonicalPathSpelling(join(TARGET, ".grugops", "install.json"));

  // --- not-installed fold-into-FAIL (RESEARCH Discretion §5) --------------------------------
  // Absent marker = a dev/uninstalled checkout; a marker that is there but unreadable is named as
  // such (red-team of plan 33.1-27), never as "not installed". Both fail closed BEFORE touching
  // adapters: print a distinct greppable line and return nonzero. Never crash, never
  // false-green (ties to C3 — the dev checkout has agent-factory/ but no marker).
  // The one marker read under --check (DOCTOR_MARKER_READ, D-36): the marker COMMAND_CONTEXT's kit home and install
  // mode were taken from is the marker checked here. It is null only outside --check, where the doctor never runs; a
  // null here fails closed rather than reading the marker a second time.
  if (DOCTOR_MARKER_READ === null) {
    docFail(`the doctor ran without its marker read (${markerFile}); this is an installer defect, nothing was checked`);
    return 1;
  }
  const markerRead: InstallMarkerRead = DOCTOR_MARKER_READ;
  if (markerRead.state === "unreadable") {
    markerUnreadable(markerFile, markerRead);
    return 1;
  }
  if (markerRead.state === "absent") {
    notInstalled();
    return 1;
  }
  // A MARKER FOR ANOTHER DIRECTORY (red-team B2 of plan 33.1-33, brief DC-2): install's marker shape, but
  // not bound to this directory (copied, moved, or written before markers carried `target`). Uninstall
  // uses none of its records here, so that is a WARN with the remedy; the kit checks below still read
  // its kit fields, which say which kit laid this target out.
  if (markerRead.state === "unbound") {
    docWarn(
      markerRead.unboundBy === "other-directory"
        ? `the install marker ${markerFile} is not this directory's record: ${markerRead.why}. Uninstall uses none of ` +
            `its records here and changes nothing. If this is the same repository moved or renamed, set "target" in ` +
            `the marker to ${JSON.stringify(markerRead.here ?? TARGET)}; otherwise re-run install.js here, \`${doctorInstallCommand()}\` ` +
            `(${DOCTOR_NO_FLAG_CLAUSE}), which copies the kit into ${COMMAND_CONTEXT.kitHome}, ` +
            `writes a marker for this directory and carries none of these records`
        : `the install marker ${markerFile} is not a record uninstall can use: ${markerRead.why}. Uninstall uses none of ` +
            `its records here and changes nothing. Re-run install.js here, \`${doctorInstallCommand()}\` (${DOCTOR_NO_FLAG_CLAUSE}), then ` +
            `uninstall: install copies the kit into ${COMMAND_CONTEXT.kitHome}, writes a ` +
            `marker with the install ledger for this directory and carries none of these records. \`${agentCommand("uninstall.js", TARGET, [], COMMAND_CONTEXT)}\` ` +
            `with no agent flag removes every agent and the shared files; with agent flags (for example ` +
            `\`${agentCommand("uninstall.js", TARGET, [HOST_TOOLS[0]], COMMAND_CONTEXT)}\`) it removes only those agents`,
    );
  }
  // A MALFORMED LEDGER IS A FAIL (red-team B1 of plan 33.1-34, brief DC-1). The doctor used to read the
  // marker through readInstallMarker and never ask whether its records could be read, so a marker holding
  // a record uninstall uses none of (install and uninstall both report a verify, exit 3, and uninstall
  // keeps the marker) printed ALL CHECKS PASSED at exit 0. It asks the one reader those two ask
  // (readLedger) and says why the install ledger is malformed in one FAIL line. The other checks still
  // run: the kit fields are not the ledger.
  // The doctor's one ledger read: the malformed FAIL below, the installed set (doctorHosts) and the kit route's
  // ownership answers all come from it.
  // D-37 (34.1 review CR-06, plan 34.1-43): install's own marker with a malformed install ledger is the record of every
  // agent installed here, so the FAIL's remedy is the owner's never-remove wording (install-marker.ts markerFixText of
  // markerRemedy's answer, whose fix names the ledger problem and the by-hand fix), then the check command. It never
  // offers removing the marker.
  const ledgerRead = readLedger(markerRead.state === "ok" ? markerRead.marker : null);
  if (markerRead.state === "ok") {
    if (ledgerRead.state === "malformed") {
      const remedy = markerRemedy(markerRead) ?? noMarkerRemedy("doctor");
      docFail(
        `the install marker ${markerFile} holds a malformed install ledger (${ledgerRead.why}) — install writes it ` +
          `back as found, uninstall uses none of it and keeps the marker, and both report a verify finding (exit 3). ` +
          `${markerFixText(remedy, `run \`${doctorCheckCommand()}\``)}`,
      );
    }
  }
  const marker = (markerRead.state === "ok" ? markerRead.marker : markerRead.object) as InstallMarker;

  // --- the agents this run reports on (phase 34.1, D-07; VERDICT-1) ---------------------------
  // doctorHosts asks installedAgents over the reads above and never re-derives the set. Every reach line, carrier line
  // and counted kit-route finding below is about these agents only. When nothing is recorded the detected agents stand
  // in, and the run says so; a recorded id this build does not know is named and gets no reach line.
  const installed = doctorHosts(markerRead, ledgerRead);
  const hosts = installed.hosts;
  if (installed.source === "detected") {
    docReport(
      "note",
      `no installed set is recorded in .grugops/install.json, so --check reports the agents detected here ` +
        `(${hosts.length > 0 ? hosts.map((h) => `${h.name}: ${h.detect}`).join(", ") : "none"})`,
    );
  }
  if (installed.unknown.length > 0) {
    docReport(
      "note",
      `.grugops/install.json records ${installed.unknown.map((id) => JSON.stringify(id)).join(", ")}, which this build ` +
        `does not know as an agent, so --check gives ${installed.unknown.length > 1 ? "them" : "it"} no reach line`,
    );
  }
  // A recorded agent with nothing installed here (doctorHosts' nothingInstalled; D-26, IN-21): one uncounted note each,
  // with the command that writes its entry, and no reach line. The note says where the agent set came from, and only
  // what was read (phase 34.1 gap round 2, D-31, IN-24): a `recorded` agent is in the marker's `agents` list as chosen;
  // a `legacy` one is counted from a marker with no `agents` list (LEGACY_ADAPTER_KINDS), so nothing records it as
  // chosen. doctorHosts puts no agent here when the ledger is malformed, so "records nothing" is always a read.
  for (const h of installed.nothingInstalled) {
    const entries = hostPointers(h);
    const from =
      installed.source === "legacy"
        ? `${h.name} is counted as installed by an install made before this release (its marker has no \`agents\` list)`
        : `${h.name} is recorded in .grugops/install.json as chosen`;
    docReport(
      "note",
      `${from}, but nothing is installed for it here (the install ` +
        `ledger records nothing of install's for it, and ${entries.join(", ")} ${entries.length > 1 ? "are" : "is"} not ` +
        `present), so --check gives it no reach line; \`${agentCommand("install.js", TARGET, [h], COMMAND_CONTEXT)}\` writes its entry, ` +
        `or says why it cannot`,
    );
  }
  // THE CLAUDE CODE CHECKS (phase 34.1, D-07; VERDICT-1) run only when Claude Code is installed here: the adapters'
  // KIT= source of the kit-root cross-check, the adapter-referenced stat lines, the adapter staleness block and the
  // ask-rule remedy. A target without Claude Code has no adapters to read, so nothing is said about them.
  const claudeInstalled = hosts.some((h) => h.adapter === "claude-kit");
  // The adapter the D-03 cross-check reads source (c) from is DERIVED (KIT-02), never named. Take
  // the first derived target adapter that actually carries a materialized KIT= line; if none does,
  // fall back to the first derived destination so the FAIL message still names a concrete path.
  // Fail-closed is preserved: an absent file or a missing KIT line still reads as "" below.
  // `?? []` here is the doctor's EXISTING fail-closed posture made explicit, not a swallowed null:
  // an unreadable source adapter directory leaves no candidate, the fallback below still names a
  // concrete path, and the KIT= cross-check still reads as "" → FAIL. The doctor is a read-only
  // reporter with its own FAIL surface, so it does not also emit the install path's verify finding.
  // Plan 34-33: the read is adapterKitOnDisk's, shared with install's route-note pass. Not read at all
  // when Claude Code is not installed (D-07).
  const adapterOnDisk = claudeInstalled ? adapterKitOnDisk() : null;
  const adapterFile = adapterOnDisk !== null ? adapterOnDisk.file : null;
  // A recorded agent with nothing installed here has its own note above and no counted finding (D-26, IN-21).
  if (hosts.length === 0 && installed.nothingInstalled.length === 0) {
    docWarn(
      `no agent is ${installed.source === "detected" ? "recorded or detected" : "recorded as installed that this build knows"} ` +
        `in ${TARGET}, so NO VERDICT was reached on any agent's route to the Orchestrator. Re-run install.js with the ` +
        `flag of each agent to install for: \`${doctorInstallCommand()}\` followed by the flag of each agent, for example ` +
        `\`${agentCommand("install.js", TARGET, [HOST_TOOLS[0]], COMMAND_CONTEXT)}\``,
    );
  }

  // --- D-03 three-source kit-root cross-check ------------------------------------------------
  // (a) the freshly re-resolved rule, (b) the marker kitRoot, (c) the adapter KIT=. Normalize all
  // three via docAbspath (mirrors the sh abspath); all-equal → pass; differ-but-all-real-and-
  // cosmetic → WARN; any unresolvable or genuinely different real kits → FAIL (name all three).
  // Bias to FAIL when unsure.
  // Source (a) is DOCTOR_KIT_ROOT (plan 34.1-50, D-38, review WR-24): the kit root of the kit home the printed commands
  // state, which an `ok` marker records, else this run's. It used to be this run's KIT_ROOT, so a plain `--check` on an
  // install with another kit home FAILed below although the install was neither stale nor moved. The DISAGREE FAILs now
  // fire when the marker's kitRoot, or the adapter's KIT= line, disagrees with the recorded kit home (or, with no usable
  // marker, with this run's).
  // A KIT HOME MOVED BY HAND (plan 34.1-56, D-42, review WR-37; narrowed by plan 34.1-58, D-45, review CR-08). All three
  // sources come from the record, so a kit home the user moved reads the same in each. When this `--check` run was given
  // a kit home (GIVEN_KIT_HOME, its GRUGOPS_HOME) other than the recorded one, the recorded kit root holds no kit
  // (kitReal), the given kit home's agent-factory holds one, the given kit home's own kit-home record was written for
  // the recorded kit home (readKitHomeRecord of it is `unbound` and names the recorded kit home's real path:
  // recordNamesKitHome) and nothing is at the recorded kit home (lstat finds no entry: nothingAt), the comparison is
  // skipped and one FAIL, "kit home moved", names both kit homes and that evidence. Each fact is needed: a recorded kit
  // home that was deleted while GRUGOPS_HOME names another repository's kit home (bound to itself) has the first two,
  // and following "move it back" would break that repository; so does a recorded kit home whose agent-factory alone was
  // removed, beside a copy of it. Both get the observed FAIL on the absent kit below. The record is read only after the
  // cheaper tests pass, so a `--check` given no GRUGOPS_HOME reads no kit-home record. Its remedy is by hand and
  // writes no kit: move the given kit home back to the recorded one, then run the printed check command
  // (doctorCheckCommand, the only command on the line). The line also says that the install commands the doctor prints
  // on its other lines copy a kit to the recorded kit home: they state the record's kit home (D-38), so following one
  // before the move back leaves a second kit. When `--check` is given no GRUGOPS_HOME a moved kit home is not detected:
  // the comparison agrees, the kit stat line below FAILs on the absent kit, and the install commands copy a kit to the
  // recorded kit home.
  // Without Claude Code (D-07) there is no adapter source: the rule and the marker are compared with the same three
  // outcomes, and the ok line says no adapter KIT= line was read because no Claude Code adapter is installed here.
  const a = DOCTOR_KIT_ROOT;
  const b = marker.kitRoot ? String(marker.kitRoot) : "";
  const na = docAbspath(a);
  const nb = b ? docAbspath(b) : "";
  if (
    markerRead.state === "ok" &&
    GIVEN_KIT_HOME !== null &&
    GIVEN_KIT_HOME !== DOCTOR_KIT_HOME &&
    !kitReal(DOCTOR_KIT_ROOT) &&
    kitReal(canonicalPathSpelling(resolve(GIVEN_KIT_HOME, "agent-factory"))) &&
    recordNamesKitHome(readKitHomeRecord(GIVEN_KIT_HOME), DOCTOR_KIT_HOME) &&
    nothingAt(DOCTOR_KIT_HOME)
  ) {
    docFail(
      `kit home moved: install recorded the kit home ${DOCTOR_KIT_HOME}, at which nothing is now, and this --check run ` +
        `was given the kit home ${GIVEN_KIT_HOME} (GRUGOPS_HOME), whose agent-factory holds a kit and whose kit-home ` +
        `record (${KIT_HOME_RECORD_REL}) was written for ${DOCTOR_KIT_HOME}. Move ` +
        `${GIVEN_KIT_HOME} back to ${DOCTOR_KIT_HOME}, then run \`${doctorCheckCommand()}\`; that step writes no kit. The ` +
        `install commands this check prints on its other lines copy a kit to ${DOCTOR_KIT_HOME}.`,
    );
  } else if (adapterOnDisk !== null) {
    const c = adapterOnDisk.kit;
    const nc = c ? docAbspath(c) : "";
    if (na === nb && nb === nc) {
      docReport("ok", `kit-root sources agree (${na})`);
    } else if (kitReal(na) && kitReal(nb) && kitReal(nc)) {
      docWarn(`kit-root sources differ cosmetically: rule=${na} marker=${nb} adapter=${nc}`);
    } else {
      docFail(
        `kit-root sources DISAGREE (stale/moved install): rule=${na} marker=${nb || "<unset>"} adapter=${nc || "<unset>"}  (referenced by ${markerFile} + ${adapterOnDisk.file})`,
      );
    }
  } else if (na === nb) {
    docReport("ok", `kit-root sources agree (rule and marker: ${na}); no Claude Code adapter is installed here, so no adapter KIT= line was read`);
  } else if (kitReal(na) && kitReal(nb)) {
    docWarn(`kit-root sources differ cosmetically: rule=${na} marker=${nb} (no Claude Code adapter is installed here)`);
  } else {
    docFail(`kit-root sources DISAGREE (stale/moved install): rule=${na} marker=${nb || "<unset>"}  (referenced by ${markerFile})`);
  }
  // The file each stat line below names as its reference: the adapter the cross-check read, or the marker when no
  // Claude Code adapter is installed here (D-07).
  const statRef = adapterFile ?? markerFile;

  // --- the state layout (phase 36, plan 36-13, 2026-10-21, D-07, D-02, LAYOUT-04) --------------------------------
  // One line, from the one probe (stateLayout(), D-01), printed whatever the lines above found. The board stat in the
  // set below reads its path from the same answer, so the layout line and the board line can never disagree. Never a
  // FAIL (D-07): a pre-v3 repository still works through the agents' fallback, so it is a WARN that names the
  // --migrate command, and --strict promotes it like any other WARN. It is never `ok` while the state is still under
  // the pre-v3 root, and it never claims a migration that has not happened.
  const layout = stateLayout();
  if (layout === "current") {
    docReport("ok", `state layout: ${STATE_ROOT_REL}/`);
  } else if (layout === "pre-v3") {
    docWarn(
      `state layout: pre-v3 (${LEGACY_BOARD_REL} exists, ${BOARD_REL} does not); run \`${migrateCommand([])}\` to ` +
        `migrate it`,
    );
  } else if (layout === "both") {
    docWarn(
      `state layout: ${STATE_ROOT_REL}/ is used; ${LEGACY_STATE_ROOT_REL}/ is stale (both boards exist; nothing was ` +
        `merged or deleted)`,
    );
  } else if (typeof layout === "object") {
    docWarn(`state layout: ${layout.unreadable} could not be read (${layout.code}), so NO VERDICT was reached on the layout`);
  }
  // A fresh layout (no board at either path) prints no layout line: the board stat below FAILs on the absent board.

  // --- deterministic ordered first-failure stat set (D-02 / D-05) ----------------------------
  // Fixed order, most-load-bearing first. Kit refs resolve under DOCTOR_KIT_ROOT (the kit home the printed commands
  // state; plan 34.1-50, D-38); state refs resolve
  // repo-relative (Phase-7 classification). A dangling symlink is a FAIL with a symlink-specific
  // message. On the FIRST stat failure, name path + referencing file and STOP. Each entry is
  // [path, referencing-file].
  //
  // PRESENCE IS NOT PROOF (red-team of plan 33.1-26, DC-1/DC-3). Each entry also says what it must BE.
  // A file entry is read through readUserFile, so a FIFO, a directory or a /dev/zero link at the
  // board (BOARD_REL) is never reported `ok` (it used to be, on existsSync alone, and the run printed
  // ALL CHECKS PASSED). A directory entry must stat as a directory. Anything else present is a WARN
  // that says no verdict was reached on it; absent stays the FAIL it always was.
  const refs: Array<[string, string, "dir" | "file"]> = [
    [DOCTOR_KIT_ROOT, markerFile, "dir"],
    [join(DOCTOR_KIT_ROOT, "roles", "orchestrator.md"), statRef, "file"],
    [join(DOCTOR_KIT_ROOT, "roles", "_role-switch-protocol.md"), statRef, "file"],
    [join(DOCTOR_KIT_ROOT, "workflows"), statRef, "dir"],
    [join(TARGET, ".grugops", "factory.config.json"), statRef, "file"],
    // The board: the pre-v3 board when the layout is pre-v3 (plan 36-13, D-07), the v3 board otherwise.
    [join(TARGET, layout === "pre-v3" ? LEGACY_BOARD_REL : BOARD_REL), statRef, "file"],
    // MIGR-02 (Phase 24): the legacy handoffs directory is no longer seeded (the note-native trace replaced
    // the handoff relay), so the doctor must NOT require it — checking it here would FAIL every clean
    // install. Removed deliberately in lockstep with the seedState mkdir removal.
  ];

  if (DOC_FAILS === 0) {
    for (const [p, ref, kind] of refs) {
      if (!p) continue;
      if (isDangling(p)) {
        docFail(`dangling symlink: ${p}  (referenced by ${ref})`);
        break;
      }
      if (!existsSync(p)) {
        docFail(`${p}  (referenced by ${ref})`);
        break;
      }
      let problem: string | null = null;
      if (kind === "file") {
        const read = readUserFile(p);
        if (read.state !== "ok") problem = read.state === "absent" ? "is not present" : unreadState(read);
      } else {
        try {
          if (!statSync(p).isDirectory()) problem = "is not a directory";
        } catch (e) {
          problem = `could not be read (${errCode(e)})`;
        }
      }
      if (problem !== null) {
        docWarn(`${p} ${problem} — it was not read, so NO VERDICT was reached on it  (referenced by ${ref})`);
        continue;
      }
      docReport("ok", p);
    }
  }

  // --- the kit route (D-26, G-34-2): follow it as an agent does, then ask each route carrier ------
  // Not gated on the stat set: it asks a different question (does the record an agent reads lead to the
  // Orchestrator, and do the pointers name it), so a FAIL above does not answer it. The ledger is the one
  // the doctor reads above; an unbound or malformed marker gives no ownership, so a carrier without the
  // route is then a WARN, never a FAIL claimed from a record uninstall would not use.
  kitRouteFindings(marker, ledgerRead, markerFile, adapterOnDisk !== null && adapterOnDisk.kit ? docAbspath(adapterOnDisk.kit) : "", hosts);

  // --- the local context threads rule in .gitignore (phase 47, plan 47-09, D-28) ------------------
  // Not a route carrier, so it is not one of the kit route's findings above. One line; it never writes.
  doctorThreadsIgnore(ledgerRead);

  // --- WARN tier (D-06, detect-only per D-07): only when the cross-check + stats are clean -----
  if (DOC_FAILS === 0) {
    // kit-version skew: marker kitVersion vs the installed kit's VERSION (read head -n 1 the way
    // writeMarker reads it). Unequal → warn (no negotiation; SKEW-01 is v1.2).
    //
    // The kit VERSION is read through readUserFile (red-team of plan 33.1-26, DC-3). The kit home is
    // a path the user controls ($HOME/.grugops or $GRUGOPS_HOME): a FIFO there used to hang this read,
    // or release a writer blocked on it and print the writer's bytes as the verdict, and a link to
    // /dev/zero grew memory without bound. Anything but a readable regular file is a WARN saying no
    // skew verdict was reached, never a version.
    //
    // A MARKER WITH NO USABLE kitVersion IS NO VERDICT, NEVER A PASS (red-team B2 of plan 33.1-32, brief
    // DC-1). Install writes no kitVersion when a run wrote no kit file and had no earlier version to
    // keep, and an empty one when the kit VERSION could not be read; a hand-edited marker can hold
    // anything. In each case the version of the kit files in the target is not known, which is a WARN.
    const mver = typeof marker.kitVersion === "string" ? marker.kitVersion : "";
    if (mver.trim() === "") {
      docWarn(
        `kit-version unknown: the install marker ${markerFile} records no kit version ` +
          `(${marker.kitVersion === undefined ? "the field is absent" : `it holds ${JSON.stringify(marker.kitVersion).slice(0, 60)}`}), so the ` +
          `version of ${claudeInstalled ? `the grugops kit files in ${join(TARGET, ".claude")}` : `the grugops kit this target uses (${nb || "<unset>"})`} is not known and NO VERDICT on kit-version skew was ` +
          `reached. A re-install that writes the kit records it`,
      );
    }
    const verFile = join(DOCTOR_KIT_ROOT, "VERSION");
    const kitVer = readKitVersion(verFile);
    const kver = kitVer.version;
    if (kitVer.problem !== null) {
      docWarn(
        `kit-version skew: the kit VERSION at ${verFile} ${kitVer.problem} — it was not read, so NO VERDICT on ` +
          `kit-version skew was reached`,
      );
    }
    if (mver.trim() !== "" && kver !== "" && mver !== kver) {
      docWarn(`kit-version skew: marker=${mver} kit VERSION=${kver}`);
    }
    // missing optional seed: a seed file the user may have pruned (e.g. memory-bank/00-index.md).
    const optionalSeed = join(TARGET, "memory-bank", "00-index.md");
    const optionalRead = readUserFile(optionalSeed);
    if (optionalRead.state === "absent") {
      docWarn(`missing optional seed: ${optionalSeed} (run install.js to re-seed: \`${doctorInstallCommand()}\`)`);
    } else if (optionalRead.state !== "ok") {
      docWarn(`optional seed ${optionalSeed} ${unreadState(optionalRead)} — it was not read, so NO VERDICT was reached on it`);
    }

    // --- ADAPTER STALENESS (D-09, D-10) -------------------------------------------------------
    //
    // THE QUESTION: has a configuration edit — or a kit-side adapter change — reached this
    // repository's adapters yet? Before this the answer could only be got by reading bytes by hand.
    //
    // PLACED INSIDE THIS BLOCK DELIBERATELY, AND THE PLACEMENT IS LOAD-BEARING. This block runs only
    // when the kit-root cross-check and the ordered stat set are clean, so a target with a missing
    // kit or a garbled marker reports THAT — its primary defect — rather than a wall of staleness
    // lines derived from a render that could not have been right anyway.
    //
    // WHICH KIT IT RENDERS FROM (R-3): GRUGOPS_SRC, the checkout this command is running out of.
    // The remedy the finding names is a re-run of install FROM THAT CHECKOUT, so the question the
    // comparison answers is "would that re-run change this file?" — a checkout question, not a
    // kit-home question. The finding says which root it used in its own words, so a reader meeting
    // it beside the kit-version line above can see that the two name two different roots on purpose.
    //
    // ONE RENDER AUTHORITY, ONE TRANSFORM AUTHORITY, WHOLE-FILE COMPARISON. The render is the same
    // helper the install path uses and the transform is the same pure function the writer uses, so
    // the doctor cannot drift into a second answer for "what would be written here". Nothing parses
    // frontmatter: a differing `model:` line and a differing kit-side body are the same fact to
    // this comparison, which is why it catches both.
    //
    // IT WRITES NOTHING INTO THE TARGET. The render goes into a temp tree the helper owns and
    // removes on every path out; the transform runs in memory; the target side of every comparison
    // is a read.
    //
    // THE TWINS PRE-CHECK IS NOT RESTATED HERE. renderAdaptersInMirror already refuses a partial
    // checkout by name, counting the absent members and naming each, and a second implementation of
    // that predicate inside the doctor is the duplicate-authority class this repository keeps
    // deleting. What this side adds is the SEVERITY and the sentence that makes the absence of a
    // verdict legible as such — never as a clean one.
    // Only when Claude Code is installed here (D-07): a target without it has no adapters to be stale.
    const docNames = claudeInstalled ? (srcAdapterFiles(GRUGOPS_SRC) ?? []) : [];
    if (docNames.length > 0) {
      renderAdaptersInMirror((res) => {
        if (!res.ok) {
          // THE RELAYED MESSAGE NAMES A TEMP MIRROR THAT NO LONGER EXISTS, so the real path on this
          // machine is named beside it — the same closing sentence the install arm carries, for the
          // same reason. Nothing this repository hands a reader may name a path they cannot go and
          // look at. (Found by an independent review of this phase's diff: `--check` over a target
          // carrying an illegal preset printed a remedy naming a directory already removed.)
          //
          // IT SAYS "configuration file" WHERE THE INSTALL ARM SAYS "model configuration", AND THE
          // DIFFERENCE IS DELIBERATE. A structural pin in install.test.ts asserts that no CODE line
          // inside this function mentions that word at all — the cheapest way to keep a frontmatter
          // grammar out of the doctor is to keep the word out of it, and the pin does not
          // distinguish a string literal from a parser. The pin caught this sentence on the way in,
          // which is the pin working; the sentence was reworded rather than the pin relaxed.
          docWarn(
            `adapter staleness: NO VERDICT on adapter staleness was produced by this run — ` +
              `${res.reason.split("\n").join("\n                 ")}\n` +
              `                 The configuration file this check reads is ` +
              `${join(TARGET, ".grugops", "factory.config.json")}; ${TEMP_MIRROR_DISCLAIMER}`,
          );
          return;
        }
        // THE OTHER DIRECTION OF THE SET QUESTION (29.2-03 task 2, found by reproduction).
        //
        // The loop below asks about every member of docNames. It never asked about a member the
        // RENDER produced that docNames does not carry — so a checkout whose adapter directory is
        // SHORT compared a subset and printed a clean verdict over it. Measured against the
        // committed build: a checkout carrying one of the seventeen, against a target whose
        // seventeen were all stale, printed `ALL CHECKS PASSED (1 warning(s))` at exit 0. A vacuity
        // floor catches an EMPTY denominator and never a silently short one, and `docNames.length >
        // 0` above is that floor.
        //
        // NO NEW DERIVATION IS INTRODUCED. The render helper already returns the listing it read out
        // of its own output directory; this side only has to ask it. The install path asks the same
        // question in both directions before its first write, and this makes the doctor's half of
        // the comparison say the same thing.
        RENDERED_ADAPTERS = res.value.files;
        const unlisted = res.value.files.filter((n) => !docNames.includes(n));
        if (unlisted.length > 0) {
          docWarn(
            `adapter staleness: the fresh render produced ${unlisted.length} member(s) that the ` +
              `kit's own adapter set does not carry — ${unlisted.join(", ")} — so NO VERDICT on ` +
              `adapter staleness was produced for them. Whatever this target holds under those ` +
              `names was never compared against anything. The adapter directory and the role corpus ` +
              `in ${SOURCE_NAME} disagree; re-run --check from ${COMPLETE_SOURCE}.`,
          );
        }

        const stale: string[] = [];
        const absent: string[] = [];
        const unrendered: string[] = [];
        // hazardous: a destination this doctor will NOT read through. It is deliberately its own
        // list rather than folded into `stale` or `absent`, because it is neither and both name
        // the wrong remedy: nothing was compared, so no staleness verdict exists to report, and the
        // file is emphatically not missing. See adapterDestHazard() — the SAME predicate the write
        // path calls, so install and --check cannot disagree about one destination.
        const hazardous: string[] = [];
        // ...and the reason the FIRST of them carries, taken VERBATIM from the predicate rather
        // than reworded here, so the sentence a reader meets on --check is the sentence they meet
        // on the install that refused. Two wordings for one fact is two authorities for one fact.
        //
        // ONE WORKED EXAMPLE, NOT SEVENTEEN. The per-file reasons differ only in the paths they
        // name, and those paths are already in the name list above; concatenating all of them
        // produced a single five-kilobyte line that buried the file list it was supposed to
        // explain. The line below says plainly that it is showing one of them.
        let hazardReason = "";
        // unreadable: present, but not readable as a file (IN-03). Its own list for the same reason
        // `hazardous` has one — `absent` must keep meaning genuinely absent.
        const unreadable: string[] = [];
        for (const name of docNames) {
          // The rendered file is read through readUserFile too (the mirror is this run's own temp
          // tree, so this is the census floor, not a live hazard): anything but a readable regular
          // file is "the render produced no file for it", as before.
          const renderedRead = readUserFile(join(res.value.dir, ".claude", "agents", name));
          if (renderedRead.state !== "ok") {
            unrendered.push(name);
            continue;
          }
          const expected = transformAdapter(renderedRead.text, DOCTOR_KIT_ROOT).text;
          const destPath = join(TARGET, ".claude", "agents", name);
          const destHazard = adapterDestHazard(destPath);
          if (destHazard !== null) {
            hazardous.push(name);
            if (hazardReason === "") hazardReason = `${name} — ${destHazard}`;
            continue;
          }
          // IN-03. Every read failure used to collapse to "absent from the target", which is only
          // true of ENOENT. A directory at that path, or an EACCES, is a PRESENT thing this run
          // could not read, and calling it missing names the wrong remedy — one says "re-install",
          // the other says "look at what is sitting there". `absent` keeps its narrow meaning and
          // everything else is reported separately. DC-3 (plan 33.1-26): the read goes through
          // readUserFile, so a FIFO, socket or device there is reported unreadable and never opened.
          const destRead = readUserFile(destPath);
          if (destRead.state !== "ok" && destRead.state !== "absent") {
            unreadable.push(name);
            continue;
          }
          const actual: string | null = destRead.state === "ok" ? destRead.text : null;
          if (actual === null) absent.push(name);
          else if (actual !== expected) stale.push(name);
        }
        if (unreadable.length > 0) {
          docWarn(
            `adapter staleness: ${unreadable.length} member(s) of the target's adapter set are ` +
              `present but could not be read — ${unreadable.join(", ")} — so NO VERDICT on ` +
              `adapter staleness was produced for them. Something IS at each of those paths under ` +
              `${join(TARGET, ".claude", "agents")}; it is not a file this run could open, so it ` +
              `is reported as absent or unreadable rather than as missing. Look at what is at each ` +
              `path — a directory and a permission denial need different remedies from a re-install.`,
          );
        }
        if (hazardous.length > 0) {
          docWarn(
            `adapter staleness: ${hazardous.length} member(s) of the target's adapter set sit at ` +
              `destinations this run will not read through — ${hazardous.join(", ")} — so NO ` +
              `VERDICT on adapter staleness was produced for them. Nothing under ` +
              `${join(TARGET, ".claude", "agents")} was compared for those names: a verdict taken ` +
              `by reading through a symbolic link would describe a file that is not the adapter, ` +
              `and calling that result stale or absent would name the wrong remedy.\n` +
              `                 The first of them, as an example — each of the others was refused ` +
              `the same way for its own path: ${hazardReason}`,
          );
        }
        if (unrendered.length > 0) {
          docWarn(
            `adapter staleness: the fresh render produced no file for ${unrendered.length} member(s) ` +
              `of the kit's adapter set — ${unrendered.join(", ")} — so NO VERDICT on adapter ` +
              `staleness was produced for them. The adapter directory and the role corpus in ` +
              `${SOURCE_NAME} disagree; re-run --check from ${COMPLETE_SOURCE}.`,
          );
        }
        if (stale.length > 0 || absent.length > 0) {
          const parts: string[] = [];
          if (stale.length > 0) parts.push(`${stale.length} differ: ${stale.join(", ")}`);
          if (absent.length > 0) {
            parts.push(`${absent.length} absent from the target: ${absent.join(", ")}`);
          }
          // ONE CHECKOUT (plan 34.1-37, D-36, review WR-23). The render compared above is of GRUGOPS_SRC, and the
          // remedy renders from the same checkout: doctorInstallCommand's context states `GRUGOPS_SRC=<dir>`, this
          // script's own checkout included (host-tools.ts scriptCommand, D-38). So both places name that one checkout,
          // in the one spelling (canonicalPathSpelling).
          // Under npx (plan 46-05, INST-05) the compared source is named as the package, never by its npm cache path.
          const comparedCheckout = canonicalPathSpelling(GRUGOPS_SRC);
          const compared = NPX_VERSION === null ? `the kit checkout at ${comparedCheckout}` : SOURCE_NAME;
          const comparedAgain = NPX_VERSION === null ? `the checkout at ${comparedCheckout}` : SOURCE_NAME;
          docWarn(
            `stale adapter(s) under ${join(TARGET, ".claude", "agents")} — ${parts.join("; ")}. ` +
              `Each was byte-compared, whole file, against a fresh render of ` +
              `${compared}, materialized exactly the way an install would materialize it — so ` +
              `what differs here is what a re-run would change. That ${NPX_VERSION === null ? "checkout" : "package"} is a DIFFERENT root ` +
              `from the installed kit at ${DOCTOR_KIT_ROOT} the version line reports on, and the remedy is ` +
              `\`${doctorInstallCommand()}\`, which renders from ${comparedAgain}, the one compared here`,
          );
        }
      });
    }
  }

  // --- An adapter this kit version no longer ships (plan 39-10, D-13) -----------------------------
  // The doctor's half of STALE KIT ADAPTERS (see staleKitAdapters): the same derived set, read from the doctor's one
  // ledger read, each member one FAIL with install's wording. Outside the clean-stat block above on purpose: the set
  // needs only the ledger and the kit source, and a retired adapter is loaded whatever else is wrong. Only when Claude
  // Code is installed here (D-07) and the ledger is install's own and readable (a malformed one already has its FAIL).
  // It reads; nothing is written, removed or renamed.
  // The presence path (plan 39-13, WR-06) follows whenever Claude Code is installed, over the same ledger read: one
  // uncounted note per unshipped adapter the ledger holds no kit-true record of. The skipped note prints once.
  let staleSkipped = false;
  if (claudeInstalled && markerRead.state === "ok" && ledgerRead.state === "ok") {
    const stale = staleKitAdapters(ledgerRead);
    if (stale === null) {
      docReport("note", staleAdaptersSkippedText());
      staleSkipped = true;
    } else for (const s of stale) docFail(staleAdapterText(s));
  }
  if (claudeInstalled && !staleSkipped) {
    const unrecorded = unrecordedStaleAdapters(ledgerRead);
    if (unrecorded === null) docReport("note", staleAdaptersSkippedText());
    else if (unrecorded.unreadable !== null) docReport("note", unrecordedAdaptersUnreadableText(unrecorded.unreadable));
    else for (const rel of unrecorded.paths) docReport("note", unrecordedStaleAdapterText(rel, ledgerSays(ledgerRead)));
  }

  // --- Claude Code ask rules (D-18): report each ledger rule present or absent; never repair ---
  // The rules are a speed bump, not a security boundary; the git host is the hard floor. A missing
  // rule is a WARN (someone removed it), not a FAIL, and the doctor writes nothing either way.
  // One marker read (D-40, DI-19, plan 34.1-53): this check reads the doctor's one marker read, DOCTOR_MARKER_READ,
  // through markerRead and the doctor's one ledger read, ledgerRead, so the ask rules are checked against the same
  // record as every other line the doctor prints. It never reads the marker again. An unreadable or absent marker never
  // reaches it: markerUnreadable and notInstalled return first, so the marker here is install's own (`ok`) or another
  // directory's (`unbound`). A malformed ledger is named, never read as "no ask rules" (WR-05).
  const askLedger = entryAt(ledgerRead, ASK_RULES_REL, "ask-rules") ?? null;
  if (markerRead.state === "unbound") {
    docReport(
      "info",
      "the install marker is not a record uninstall can use here (see the WARN above), so its ask-rule entry was not used and the ask rules were not checked",
    );
  } else if (ledgerRead.state === "malformed") {
    // Counted once, as the FAIL above (red-team B1 of plan 33.1-34); this line only says what was skipped.
    docReport(
      "info",
      "the install ledger in .grugops/install.json is malformed (see the FAIL above) — the ask rules " +
        "were not checked, and neither the installer nor the uninstaller will change them until the field is fixed",
    );
  } else if (!askLedger) {
    // The remedy is one install carries out only when Claude Code is chosen (plan 34.1-08: ask rules only for Claude
    // Code), so without it installed here the line says why no rules are expected instead (D-07).
    docReport(
      "info",
      claudeInstalled
        ? `the install ledger records no ask rules for .claude/settings.json — re-run the installer to write them: \`${doctorInstallCommand()}\``
        : "the install ledger records no ask rules for .claude/settings.json, and none are expected: Claude Code is not installed here",
    );
  } else {
    let presentAsk: string[] | null = null;
    const askFile = join(TARGET, ".claude", "settings.json");
    // DC-3 (plan 33.1-26): read through readUserFile. A settings file that is not a readable regular
    // file is reported by its state below; an absent one keeps the existing "could not be read" line.
    const settingsRead = readUserFile(askFile);
    const askUnread =
      settingsRead.state !== "ok" && settingsRead.state !== "absent" ? unreadState(settingsRead) : null;
    try {
      if (settingsRead.state !== "ok") throw new Error("not a readable regular file");
      const parsed: unknown = JSON.parse(settingsRead.text);
      const perms =
        parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)
          ? (parsed as Record<string, unknown>).permissions
          : undefined;
      const ask =
        perms !== null && typeof perms === "object" && !Array.isArray(perms)
          ? (perms as Record<string, unknown>).ask
          : undefined;
      presentAsk = Array.isArray(ask) ? ask.filter((x): x is string => typeof x === "string") : [];
    } catch {
      presentAsk = null;
    }
    if (askUnread !== null && askLedger.added.length > 0) {
      docWarn(
        `.claude/settings.json ${askUnread} — it was not read, and the ${askLedger.added.length} ask rule(s) in the ` +
          `install ledger could not be checked`,
      );
    } else if (presentAsk === null && askLedger.added.length > 0) {
      docWarn(
        `.claude/settings.json could not be read as JSON — the ${askLedger.added.length} ask rule(s) in the ` +
          `install ledger could not be checked`,
      );
    } else {
      for (const rule of askLedger.added) {
        if ((presentAsk ?? []).includes(rule)) docReport("ok", `ask rule present: ${rule}`);
        else docWarn(`ask rule absent from .claude/settings.json: ${rule} (re-run the installer to restore it: \`${doctorInstallCommand()}\`)`);
      }
    }
  }

  // --- Declared skills (phase 42, plan 42-02; SKILL-05) -------------------------------------------
  // A role may declare optional skills. This section says, for every installed agent, whether each declared skill is
  // present where that agent looks (HOST_SKILL_DIRS). It is advisory only: it prints through docReport and never
  // through docWarn or docFail, so neither counter, --strict nor the exit status moves, and it writes nothing.
  // The user's own home, whose skill folders the hosts read; never a kit home (the reader reads DOCTOR_KIT_HOME). It is
  // also the working folder of the Claude Code version probe below (review CR-01), so that probe never runs in the target.
  const userHome = homedir();
  doctorDeclaredSkills(hosts, userHome);

  // --- Claude Code version (phase 42, plan 42-05; SKILL-05) ---------------------------------------
  // Only when Claude Code is installed here: a target without it never runs `claude`. Advisory only, like the section
  // above: it prints through docReport, so the exit status and --strict do not move.
  if (claudeInstalled) doctorClaudeVersion(userHome);

  // --- exit-code matrix (SC2) ----------------------------------------------------------------
  console.log("");
  if (DOC_FAILS > 0) {
    console.log(`${DOC_FAILS} FAILURE(S)`);
    return 1;
  }
  if (DOC_WARNS > 0 && STRICT) {
    console.log(`${DOC_WARNS} WARNING(S) (--strict: promoted to failure)`);
    return 1;
  }
  if (DOC_WARNS > 0) {
    console.log(`ALL CHECKS PASSED (${DOC_WARNS} warning(s))`);
    return 0;
  }
  console.log("ALL CHECKS PASSED");
  return 0;
}

// --- Doctor early-exit (INSTALL-05) — the --check arm is a NON-MUTATING reader. It branches HERE,
// after GRUGOPS_HOME/KIT_ROOT and TARGET are resolved, but BEFORE the D-07 self-checkout guard's
// exit, the run banner, and every mutation (copyKit / materializeAdapter / seedState / writeMarker).
// So `--check` never writes, and it still runs on a dev/uninstalled checkout (folding the absent-
// marker case into a clean FAIL rather than tripping the self-checkout guard). ---
if (CHECK) {
  process.exit(doctor());
}

// --- --update branch (UPD-01, Plan 17-03) — wired EARLY: right after the doctor early-exit and
// BEFORE the D-07 self-checkout guard, because --update has NO target and only writes under
// $GRUGOPS_HOME (Pitfall 4 / A2). It must never reach the install run, the guard, or any target
// mutation — it prints a short banner and refreshes the kit home (kit-home-only, retain-backup,
// downgrade warn-then-proceed via updateKitHome()). The helper functions it calls (updateKitHome /
// copyKit) are hoisted declarations defined below.
// THE CLOSING (plan 34-26, D-25, the 27-13 class rule): the banner and the exit status are chosen on
// ONE branch from VERIFY_FINDINGS, as the --prune-old-kit branch below does. copyKit raises a verify
// for every way the kit was not copied, so a counted verify ends INCOMPLETE with status 3 and no
// --check hint (there is no refreshed kit to check against); only a run with none says complete.
// THE PRINTED COMMANDS (phase 34.1 gap round 2, D-31, D-33): the INCOMPLETE banner names the command that runs
// --update again, and the success hint its --check command, both from scriptCommand with COMMAND_CONTEXT (the absolute
// install.js, and this run's kit home, install mode and kit checkout stated as GRUGOPS_HOME, INSTALL_MODE and
// GRUGOPS_SRC, D-38), so each runs as printed from any directory against the kit home this run refreshed. --update takes no target and no agent flag (D-25), so neither command names one;
// the hint's `<repo>` is the placeholder for the repository to check. Printed under DRY_RUN too. ---
if (UPDATE) {
  console.log("== grugops update (--update) ==");
  console.log(`source: ${SOURCE_LINE}`);
  console.log(`home:   ${GRUGOPS_HOME}`);
  console.log(`kit:    ${KIT_ROOT}`);
  if (DRY_RUN) console.log("mode:   DRY_RUN (no filesystem changes)");
  console.log("\n-- kit refresh (kit-home-only; per-repo state untouched) --");
  updateKitHome();
  if (VERIFY_FINDINGS > 0) {
    console.log(`\n== update INCOMPLETE — ${VERIFY_FINDINGS} item(s) need verification ==`);
    console.log(`  Once each is fixed, \`${scriptCommand("install.js", COMMAND_CONTEXT)} --update\` refreshes the kit home again.`);
  } else {
    console.log(`\n  Run \`${scriptCommand("install.js", COMMAND_CONTEXT)} --check --target <repo>\` to verify a repo against the refreshed kit.`);
    console.log(`\n== update complete${DRY_RUN ? " (DRY_RUN — nothing changed)" : ""} ==`);
  }
  process.exit(VERIFY_FINDINGS > 0 ? 3 : 0);
}

// --- --prune-old-kit branch (D-10, Plan 17-03) — the SINGLE, opt-in deletion path. Wired EARLY
// (alongside --update, before the self-checkout guard) because it only deletes backups install
// recorded making, in the two known roots, and never mutates the live kit or any user content. It
// prints a banner, runs pruneOldKit() (by record, through owns, never by name: plan 33.1-40, review
// CR-02; DRY_RUN-safe), and exits 0, or 3 when a removal or a record rewrite needs verification.
// Pruning is reachable ONLY here — it never runs on the default install path (never-delete-first). ---
if (PRUNE_OLD_KIT) {
  console.log("== grugops prune (--prune-old-kit) ==");
  console.log(`home:   ${GRUGOPS_HOME}`);
  console.log(`target: ${TARGET}`);
  if (DRY_RUN) console.log("mode:   DRY_RUN (no filesystem changes)");
  // Plan 33.1-40 (review CR-02): a name shaped like a backup is not evidence that install made it, so prune
  // removes only what install's own records name, unchanged, and names everything else.
  console.log("\n-- removing the backups install recorded (by record, never by name; anything else is named and left) --");
  pruneOldKit();
  // Red-team of plan 33.1-27: a backup that could not be removed is a counted verify, so the banner
  // and the status say INCOMPLETE (3) rather than complete (0) over it. The banner names the command that prunes again
  // (phase 34.1 gap round 2, D-31, D-33): agentCommand with --prune-old-kit and no agent flag (prune takes none, D-25),
  // with this run's context, so it runs as printed from any directory with the kit home this run used. Printed under
  // DRY_RUN too.
  if (VERIFY_FINDINGS > 0) {
    console.log(`\n== prune INCOMPLETE — ${VERIFY_FINDINGS} item(s) need verification ==`);
    console.log(`  Once each is fixed, \`${agentCommand("install.js", TARGET, [], COMMAND_CONTEXT, ["--prune-old-kit"])}\` prunes again.`);
  } else {
    console.log(`\n== prune complete${DRY_RUN ? " (DRY_RUN — nothing changed)" : ""} ==`);
  }
  process.exit(VERIFY_FINDINGS > 0 ? 3 : 0);
}

// --- existing-folder refusal (ALWAYS-ON; phase 46, plan 46-11, review WR-01, gap G-46-6): install and --migrate act only
// on a target that is an existing folder; grugops never creates the target folder. The --check, --update and
// --prune-old-kit branches have already exited above and create nothing in the target, so this covers install and
// --migrate. It sits immediately before the D-14 check because a missing folder inside a repository used to pass D-14
// (findRepoTop walked up through folders that do not exist) and the write path then created it and installed into it
// without a word: a stray TARGET environment variable, or a mistyped --target, chose a folder the user did not mean.
// statSync follows a link, so a link to a folder passes; any error, or anything that is not a directory, is refused.
// The line names the folder and, when TARGET_FROM_ENV, that the value came from the TARGET environment variable. A
// refused run prints nothing on stdout and writes nothing in the target or the kit home. Neither DRY_RUN nor
// --allow-self exempts it. ---
{
  let isFolder = false;
  try {
    isFolder = statSync(TARGET).isDirectory();
  } catch {
    isFolder = false;
  }
  if (!isFolder) {
    process.stderr.write(
      `refusing: ${TARGET} is not an existing folder${TARGET_FROM_ENV ? " (it came from the TARGET environment variable)" : ""}. ` +
        `grugops does not create the target folder; create it, or pass --target <repo>.\n`,
    );
    process.exit(1);
  }
}

// --- D-14 not-a-repository refusal (ALWAYS-ON; phase 46, plan 46-02): install and --migrate write only into a git
// work tree. It sits here, after the --check, --update and --prune-old-kit early branches (D-15: those modes are not
// refused outside a work tree; --check must still diagnose a folder) and before the self-checkout guard, the kit-home
// overlap guard, the --migrate branch, the run banner and every write, so a refused run prints nothing on stdout and
// writes nothing in the target or the kit home. Neither DRY_RUN nor --allow-self exempts it. findRepoTop is the one
// detector (user-file.ts); TARGET may be the user's --target or TARGET, and any folder inside a work tree passes, its
// top level or a subfolder (decision checkpoint option-a, 2026-11-28). ---
if (findRepoTop(TARGET) === null) {
  process.stderr.write(`refusing: ${TARGET} is not inside a git repository. Run \`git init\` there first, then run the install again.\n`);
  process.exit(1);
}

// --- D-07 self-checkout guard (ALWAYS-ON): runs unconditionally after TARGET resolution, before
// any write, independent of TTY / --yes (Pitfall 3). Refuse when EITHER resolved TARGET ==
// resolved GRUGOPS_SRC, OR the target carries grugops SOURCE markers. --allow-self / --force
// overrides. ---
//
// THE MARKER HALF NO LONGER LIVES HERE (D-37, closing WR-02). It is hasSourceMarkers() in
// ./kit-source.ts, imported above, and uninstall.ts calls the SAME function — neither binary holds
// a path literal any more. Round 1 of this phase corrected the pair from the long-dead
// `install/install.sh` (deleted in f9dab9f with the POSIX installer, D-09) to a pair that exists,
// but left it a hand-synced byte-identical literal in two files with nothing asserting the named
// files are real. That is CR-04's root cause with a different filename waiting to happen, so the
// remedy is structural: ONE constant, and a case in install.test.ts that walks it over the ACTUAL
// repository root and fails when a named file is not there. The full choice-of-pair reasoning and
// the runtime-artifact argument live with the constant; do not restate either here.
//
// THE PATH-EQUALITY HALF STAYS HERE, DELIBERATELY. It is not shared, because this binary and
// uninstall.ts resolve the target differently on purpose (uninstall.ts normalises with resolve()
// first; see its guard). Merging the two halves would silently pick one behaviour for both.
if (!ALLOW_SELF) {
  const looksLikeSource = TARGET === canonicalPathSpelling(GRUGOPS_SRC) || hasSourceMarkers(TARGET);
  if (looksLikeSource) {
    process.stderr.write(
      "refusing: target looks like the grugops source checkout — you probably meant --target <your-repo>. Pass --allow-self to override.\n",
    );
    process.exit(1);
  }
}

// --- THE KIT HOME MUST NOT OVERLAP THE TARGET (plan 33.1-37, review CR-01, D-33 (b)). ALWAYS ON: it runs
// right after the self-checkout guard, before the --migrate branch, the run banner and every write, and
// neither --allow-self nor DRY_RUN exempts it (the self-checkout guard's rule). KIT_ROOT is
// `<GRUGOPS_HOME>/agent-factory`, and copyKit moves whatever is there aside before it puts the new kit in
// place. Nothing used to compare that with the target: with GRUGOPS_HOME set to the target, install moved
// the user's in-repo agent-factory/ aside and deleted it, exit 0, with no backup and no warning, and a
// DRY_RUN preview said only `would-copy`. So the three are compared by REAL path (realPathThroughExisting:
// a kit home that does not exist yet still has a real location, links on the way resolved), and the run
// is refused when the kit root is the target, when either lies inside the other, or when the kit home is
// the target or lies inside it. A path whose real location cannot be read is refused too, because the
// overlap cannot be ruled out. A target inside the kit home but outside the kit root
// (GRUGOPS_HOME=$HOME, target $HOME/code/repo) is not an overlap: install writes in the kit home only
// the kit entries, its record (.grugops-kit.json), its backups and its own mkdtemp directories.
// Since plan 43-06 the kit entries are the kit root and the shipped docs roots beside it (KIT_ENTRY_PATHS):
// a target at `<GRUGOPS_HOME>/docs`, inside it, or holding it is refused the same way. Since review CR-01 of
// phase 43 copyKit leaves an unowned docs entry as it is (it renames nothing there), but a recorded docs entry is
// still replaced, so a repository at or around one would still have install write into, or replace, it.
// Since plan 43.1-06 (2026-11-19, D739, red-team B1 of 33.1) the comparison is also by directory identity:
// user-file.ts pathNodes gives each of the kit root, the kit home, the target and every kit entry the device
// and inode of the existing part of its real path, plus the missing names after it, and kitHomeOverlap
// refuses when either the real-path string test (the rule above, moved there unchanged) or the identity test
// finds an overlap. A macOS firmlink keeps its spelling through realpath, so a kit home spelled under
// /System/Volumes/Data passed the string test and a re-install replaced the in-repo agent-factory/. A path
// whose identity cannot be read joins the could-not-be-read refusal below, with the same message.
//
// It does not run on --check, --update or --prune-old-kit, which branch off above. --check writes
// nothing. --update has no target, and the kit-home record (copyKit) keeps it from deleting anything
// install did not record writing at the kit root. Prune acts only on records (plan 33.1-40).
//
// The refusal is one stderr sentence and exit 1, before anything reaches stdout.
{
  const realKit = realPathThroughExisting(KIT_ROOT);
  const realHome = realPathThroughExisting(GRUGOPS_HOME);
  const realTarget = realPathThroughExisting(TARGET);
  // The identity of each (plan 43.1-06, D739): device and inode of the existing part of the real path, then
  // the missing names; null when it cannot be read, which refuses as an unread real path does.
  const homeNodes = pathNodes(GRUGOPS_HOME);
  const targetNodes = pathNodes(TARGET);
  // Every kit entry (plan 43-06): the kit root and the shipped docs roots beside it, each with its real path
  // and (plan 43.1-06) its identity.
  const kitEntries = KIT_ENTRY_PATHS.map((e) => {
    const at = e === KIT_ENTRY_PATH ? KIT_ROOT : join(GRUGOPS_HOME, e);
    return { entry: e, at, realAt: e === KIT_ENTRY_PATH ? realKit : realPathThroughExisting(at), nodes: pathNodes(at) };
  });
  const unreadEntry = (k: { readonly realAt: string | null; readonly nodes: PathNode[] | null }): boolean => k.realAt === null || k.nodes === null;
  let overlap: string | null = null;
  if (realHome === null || homeNodes === null || realTarget === null || targetNodes === null || kitEntries.some(unreadEntry)) {
    const unread = [
      ...kitEntries.filter(unreadEntry).map((k) => (k.entry === KIT_ENTRY_PATH ? `the kit root ${KIT_ROOT}` : `the kit entry ${k.at}`)),
      ...(realHome === null || homeNodes === null ? [`the kit home ${GRUGOPS_HOME}`] : []),
      ...(realTarget === null || targetNodes === null ? [`the target ${TARGET}`] : []),
    ];
    overlap =
      `install.js: the real path of ${unread.join(" and of ")} could not be read, so it cannot be shown that the kit ` +
      `home ${GRUGOPS_HOME} lies outside the target ${TARGET}; the kit could be written into, or replace, your ` +
      `repository. Set GRUGOPS_HOME to a directory outside the repository that can be resolved. Nothing was written.`;
  } else {
    // The kit entry that is the target, lies inside it or holds it; else, when the kit home is the target or lies
    // inside it, the kit root (every entry then lies inside the target). By real-path string or by identity
    // (user-file.ts kitHomeOverlap, plan 43.1-06); a hit by either is refused.
    const hit = kitHomeOverlap({
      entries: kitEntries.map((k) => ({ ...k, realAt: k.realAt as string, nodes: k.nodes as PathNode[] })),
      home: { realAt: realHome, nodes: homeNodes },
      target: { realAt: realTarget, nodes: targetNodes },
    });
    if (hit !== null) {
      overlap =
        `install.js: the kit home ${hit.at} overlaps the target ${TARGET} (real paths ${hit.realAt} and ${realTarget}); ` +
        `the kit would be written into, or replace, your repository. Set GRUGOPS_HOME to a directory outside the ` +
        `repository. Nothing was written.`;
    }
  }
  if (overlap !== null) {
    process.stderr.write(`${overlap}\n`);
    process.exit(1);
  }
}

// --- THE PRE-V3 STATE LAYOUT IS REFUSED ON A PLAIN INSTALL (phase 36, plan 36-12, 2026-10-21, D-01, D-05, D-06,
// LAYOUT-04). This kit keeps the per-repo state under STATE_ROOT_REL. A repository whose board is still at
// LEGACY_BOARD_REL, with none at BOARD_REL, keeps its state in the pre-v3 layout; a plain install there used to seed
// a second, empty board beside the user's. It is refused here, right after the kit-home overlap guard and before the
// --migrate branch, the agent list, the run banner and every write: one stderr sentence naming the pre-v3 board, the
// v3 state root and the --migrate command (migrateCommand over the agents named by flag, so a flag-less run prints
// the flag-less command), nothing on stdout, exit 1, the self-checkout and kit-home guards' convention. A layout that
// cannot be read (stateLayout answers `unreadable`) is refused the same way, naming the path and the error code,
// because it cannot be shown not to be pre-v3. DRY_RUN does not exempt it: a preview of a run that would seed a
// second board is the same wrong answer.
//
// --migrate skips it (the migrate arm is the remedy; plan 36-13 makes its seed skip a pre-v3 board). --check,
// --update and --prune-old-kit branch off above and never reach it. A `both` layout (D-02) is the v3 layout and is
// not refused. The wording is final now although the state-moving migrate arm lands in Phase 38 (D-06).
/** The file in the staging directory that lists the commit's renames, in order (runStateMigrate writes it). */
const MIGRATE_COMMIT_PLAN_NAME = "commit-plan.txt";
if (!MIGRATE) {
  const layout = stateLayout();
  let refusal: string | null = null;
  if (layout === "pre-v3") {
    const named = HOST_TOOLS.filter((h) => SELECTED_BY_FLAG.has(h.id));
    refusal =
      `install.js: this repository keeps its planning state in the pre-v3 layout (${LEGACY_BOARD_REL} exists and ` +
      `${BOARD_REL} does not); this kit keeps it under ${STATE_ROOT_REL}/. Run \`${migrateCommand(named)}\` to migrate ` +
      `it. Nothing was written.`;
  } else if (typeof layout === "object") {
    refusal =
      `install.js: the state layout could not be read (${layout.unreadable}: ${layout.code}), so it cannot be shown ` +
      `that this repository is not on the pre-v3 layout. Nothing was written.`;
  } else {
    // A LEFTOVER STAGING DIRECTORY (plan 38-08, MIGRATE-04, MIGRATE-02): an entry of any kind at MIGRATE_STAGING_REL,
    // asked by lstat (a link is not followed), means an earlier --migrate stopped before it finished, and its commit
    // plan may list renames that were made. A plain install over that state would seed and refresh beside a half-moved
    // tree, so it is refused here, before any write, with the same exit. The directory is never removed by the
    // installer: it sits inside the protected memory-bank root, which uninstall and --prune-old-kit leave alone too.
    const staging = join(TARGET, ...MIGRATE_STAGING_REL.split("/"));
    let code: string | null = null;
    try {
      lstatSync(staging);
    } catch (e) {
      code = errCode(e);
    }
    if (code !== null && code !== "ENOENT" && code !== "ENOTDIR") {
      refusal =
        `install.js: ${staging} could not be asked about (${code}), so it cannot be shown that no earlier ` +
        "`install --migrate` left its staging directory there. Nothing was written.";
    } else if (code === null) {
      refusal =
        `install.js: an earlier \`install --migrate\` stopped before it finished: its staging directory and ` +
        `${MIGRATE_COMMIT_PLAN_NAME} are at ${staging}. Read ${join(staging, MIGRATE_COMMIT_PLAN_NAME)} and put back ` +
        `any rename it lists that was made, then remove the directory once its contents are not needed and run ` +
        `\`${migrateCommand(HOST_TOOLS.filter((h) => SELECTED_BY_FLAG.has(h.id)))}\` again. Nothing was written.`;
    }
  }
  if (refusal !== null) {
    process.stderr.write(`${refusal}\n`);
    process.exit(1);
  }
}

// KIT-02 / D-18: the hand-listed SKILLS array and the single AGENT_REL adapter constant used to
// live here. Both are deleted — the adapter and skill sets are now derived at run time from
// $GRUGOPS_SRC by srcSkillNames() / srcAdapterFiles() above, so the installer carries no adapter
// or skill name literal and needs no edit when the kit grows a new adapter.

// The CLAUDE.md and Copilot pointer constants (CLAUDE_OPEN … COPILOT_CLOSE) MOVED (plan 34-29) up beside the
// doctor's kit-route findings, which read the block sentinels: a const declared below the `--check` early exit
// is in the temporal dead zone when the doctor runs. One authority: there is no copy left at this position.

// isSymlink MOVED (plan 29.2-04) up into the primitives block beside report / verify / mkdirp /
// sameContent. It used to be declared here; the doctor now needs adapterDestHazard, which needs it,
// and a const declared below the `--check` early exit is in the temporal dead zone when the doctor
// runs. One authority for one predicate: there is no copy left at this position.

// ---------------------------------------------------------------------------
// Phase-17 Wave-0 shared backup primitives (Plan 17-01, MIGR-01 / UPD-01).
// Single-source so Plans 02 (--migrate) and 03 (--update) do not each invent their own
// timestamp/backup logic (which would drift). Clear professional voice on every report
// string (safety surface — D-13: these run as `node install/install.js --migrate|--update`).
// ---------------------------------------------------------------------------

// dirsSameContent: recursive byte-equality of two directory trees. Compares the sorted set of
// relative file paths and each file's bytes (via sameContent). FAIL-SAFE-TO-DIFFERS: any read
// error, missing tree, or set mismatch returns false, so a true no-op (D-09 "no backup when
// identical") is declared ONLY when the two trees are provably identical. Symlinks are treated as
// differing (lstat is a file, not a regular file) — a conservative bias toward keeping a backup.
function dirsSameContent(a: string, b: string): boolean {
  try {
    if (!existsSync(a) || !existsSync(b)) return false;
    const la = treeFiles(a, "").sort();
    const lb = treeFiles(b, "").sort();
    if (la.length !== lb.length) return false;
    for (let i = 0; i < la.length; i++) {
      if (la[i] !== lb[i]) return false;
      if (!sameContent(join(a, la[i]), join(b, lb[i]))) return false;
    }
    return true;
  } catch {
    return false; // fail-safe-to-differs: never declare identical on an error
  }
}

// treeFiles: the relative POSIX paths of the regular files under `root`/`base` (Dirent flags, a link not followed),
// for dirsSameContent and shippedSameContent (plan 43-06 moved it out of dirsSameContent so the two compare one
// list). An unreadable directory adds nothing; a link or special file adds the impossible-path sentinel below,
// which forces a mismatch.
function treeFiles(root: string, base: string): string[] {
  const out: string[] = [];
  let ents;
  try {
    ents = readdirSync(join(root, base), { withFileTypes: true });
  } catch {
    return out;
  }
  for (const ent of ents) {
    const r = base ? `${base}/${ent.name}` : ent.name;
    if (ent.isDirectory()) out.push(...treeFiles(root, r));
    else if (ent.isFile()) out.push(r);
    // PRINTABLE impossible-path sentinel (27-13; closes deferred-items D1 / review IN-01). This
    // value used to be a literal NUL byte. It forced the mismatch correctly, but it also made
    // every byte-oriented tool classify install.ts as BINARY and suppress its output, silently
    // disabling grep-based verification over the installer. The replacement preserves the
    // guarantee without the byte: `<` and `>` are illegal in a Windows path element, and the
    // trailing `/` makes join(root, sentinel) unreadable as a file on POSIX (ENOENT if absent,
    // EISDIR if a directory, ENOTDIR if a file), so even when BOTH trees yield the sentinel the
    // sameContent() compare in dirsSameContent still fails and `identical` is never declared. VALUE ONLY —
    // the comparison itself is a load-bearing fail-safe and is deliberately NOT redesigned.
    else return ["<<grugops:dirs-differ>>/"]; // symlink/special → force a mismatch (fail-safe-to-differs)
  }
  return out;
}

// backupIfDiffers: the single rename-to-backup primitive (never-delete-first). If `target` does
// not exist there is nothing to back up → return false. If `target` is byte-identical to
// `replacement` (file: sameContent; dir: dirsSameContent), this is a true no-op (D-09) → report
// `skipped (identical — no backup)` (D-09) and return false (NO artifact created). Otherwise rename
// `target` aside to `${target}.bak.<ISO>` (filesystem-safe via isoStamp) and report `backed-up`,
// returning true. DRY_RUN mutates nothing and reports a `would-backup` line. Returns true iff a
// backup was (or would be) made.
//
// Plan 33.1-40: the backup is recorded (recordBackup, `origin` as the caller names it) once it has its name.
function backupIfDiffers(target: string, replacement: string, label: string, origin: Exclude<BackupOrigin, "kit-home">): boolean {
  if (!existsSync(target)) return false;
  let identical = false;
  try {
    identical = lstatSync(target).isDirectory()
      ? dirsSameContent(target, replacement)
      : sameContent(target, replacement);
  } catch {
    identical = false; // fail-safe-to-differs
  }
  if (identical) {
    report("skipped", `${label} (identical — no backup)`);
    return false;
  }
  const backup = `${target}.bak.${isoStamp()}`;
  if (DRY_RUN) {
    report("would-backup", `${label} → ${backup}`);
    return true;
  }
  renameSync(target, backup);
  recordBackup(backup, origin, target);
  report("backed-up", `${label} → ${backup}`);
  return true;
}

// backupDir: the Phase-24 MIGR-04 handoffs-backup primitive — a thinner sibling of backupIfDiffers
// with NO `replacement` argument (D-19: --migrate NEVER parses or converts legacy handoff content;
// it only relocates the directory, preserving the originals for the human). Never-delete-first
// (D-18): the directory is RENAMED aside to `${target}.bak.<isoStamp()>`, never removed. The backup
// name reuses isoStamp(), and the backup is recorded (origin handoffs, plan 33.1-40); --prune-old-kit
// never removes a handoffs backup, because it holds the user's handoffs. Safety contract:
//   - absent target  → "nothing to migrate" clean no-op, returns false (idempotent, D-20: a second
//                       run after the dir is already backed up changes nothing).
//   - backup-name collision (the `.bak.<ISO>` already exists) → ABORT: print a clear professional-
//     voice message naming the collision and leave the ORIGINAL untouched, never overwriting the
//     existing backup (D-18 never-clobber). Returns false; the original is preserved verbatim.
//   - DRY_RUN → print a `would-backup` line and mutate NOTHING (D-20). Returns true (a backup WOULD
//     have been made), so the caller can report intent.
//   - otherwise → renameSync the dir aside and report `backed-up`. Returns true.
// Clear professional voice on every string (installer safety surface — CLAUDE.md hard constraint).
// Plan 33.1-40: the backup is recorded (recordBackup, `origin` as the caller names it) once it has its name.
function backupDir(target: string, label: string, origin: Exclude<BackupOrigin, "kit-home">): boolean {
  // Red-team of plan 33.1-26 (D-18): the rename happens INSIDE the target or not at all. A symbolic
  // link or a non-directory on the way to `target` (the pre-v3 state root linked elsewhere, say) would
  // carry the rename out of the target, so it is refused and reported; the leaf itself is renamed as a name
  // (a link is renamed, never followed).
  const way = wayTo(TARGET, target);
  if (way !== null && way !== "absent") {
    verify(`${label}: ${blockedAt(way, target)}. Nothing was backed up and nothing was renamed.`);
    return false;
  }
  if (!existsSync(target)) {
    report("ok", `${label} (nothing to migrate — no ${target})`);
    return false;
  }
  const backup = `${target}.bak.${isoStamp()}`;
  if (existsSync(backup)) {
    // Never-clobber (D-18): a backup of this exact name already exists. Abort this step, leave the
    // original in place untouched, and tell the human plainly. (isoStamp millisecond precision makes
    // a routine collision unlikely; this abort is the safety floor, not the common path.)
    report(
      "aborted",
      `${label}: a backup named ${backup} already exists — leaving ${target} untouched to avoid overwriting it. ` +
        `Move or remove the existing backup, then re-run --migrate: \`${migrateCommand(SELECTION)}\`.`,
    );
    return false;
  }
  if (DRY_RUN) {
    report("would-backup", `${label} → ${backup}`);
    return true;
  }
  renameSync(target, backup);
  recordBackup(backup, origin, target);
  report("backed-up", `${label} → ${backup}`);
  return true;
}

// migrateHandoffs: the Phase-24 MIGR-04 step folded INTO the existing --migrate orchestration (D-17:
// EXTEND, never a colliding new flag). Backs up a user's runtime-accumulated legacy handoffs directory
// (LEGACY_HANDOFFS_REL, the old relay's directory, which keeps its pre-v3 location) to
// LEGACY_HANDOFFS_REL.bak.<ISO> via backupDir (never-delete-first, abort on collision, no content
// conversion, DRY_RUN/idempotent). Called on EVERY --migrate path (both the already-two-root isMigrated
// arm AND the old-layout path) because a user can have accumulated the legacy handoffs directory
// regardless of layout state (D-17 reconcile). The label and every message about it are built from
// LEGACY_HANDOFFS_REL, so each printed line is byte-identical to the one printed before plan 36-03.
// Returns backupDir's answer (plan 34-26, D-25): true when the backup was made, or under DRY_RUN would
// be, so the already-migrated arm's closing says what this run did to the legacy handoffs directory.
function migrateHandoffs(): boolean {
  return backupDir(join(TARGET, LEGACY_HANDOFFS_REL), `${LEGACY_HANDOFFS_REL}/`, "handoffs");
}

// recordBackupsInMarker (plan 33.1-40): an already-migrated --migrate stops before the install run, so
// writeMarker() never runs and the handoffs backup it made would have no record. It is added to the
// marker's install ledger here, through rewriteLedger. A marker this run cannot use (absent, not install's,
// not this directory's, a malformed ledger) is not written; the backup stays unrecorded and a note says so.
// Prune never removes a handoffs backup either way (it holds the user's handoffs).
// Returns whether the backups were recorded (plan 34-26, D-25): true only when rewriteLedger rewrote the
// marker (or, under DRY_RUN, would); false when there was nothing to record or the marker could not be used.
function recordBackupsInMarker(): boolean {
  if (BACKUPS.size === 0) return false;
  const made = [...BACKUPS.values()];
  const m = readInstallMarker(TARGET);
  const ledger = readLedger(m.state === "ok" ? m.marker : null);
  if (m.state !== "ok" || ledger.state !== "ok") {
    report(
      "note",
      `${made.map((e) => e.path).join(", ")}: not recorded, because ${MARKER_REL} is not a marker with an install ledger ` +
        `this run can use; uninstall and --prune-old-kit leave it, and it holds your content`,
    );
    return false;
  }
  return rewriteLedger(
    join(TARGET, ...MARKER_REL.split("/")),
    TARGET,
    "target",
    m.bytes,
    (entries) => [...entries.filter((e) => !(e.kind === "backup" && BACKUPS.has(e.path))), ...made],
    `record the backup(s) ${made.map((e) => e.path).join(", ")}`,
  );
}

// rewriteLedger (plan 33.1-40): THE ONE REWRITE of a record's install ledger outside writeMarker() and
// writeKitHomeRecord(): prune takes the backups it removed out of the record that held them
// (rewriteLedgerWithout), and an already-migrated --migrate adds the backup it made (recordBackupsInMarker).
// `holderPath` is the target's marker (scope "target") or the kit-home record (scope "kit-home"). It is
// rewritten only when readForWrite (no link followed, no special file opened) shows a regular file holding
// exactly `bytesAtStart`, the bytes the caller read its ledger from, and when that ledger is still well
// formed; every other key of the record is kept as it is, and the ledger is serialized by the one
// serializer (ledgerJson). The target's marker is written through writeTargetFile, the kit-home record by
// the one writeFileSync below. Any refusal or failure is a counted verify naming what was not done.
// DRY_RUN prints a would-edit line and changes nothing.
function rewriteLedger(
  holderPath: string,
  root: string,
  scope: LedgerScope,
  bytesAtStart: Buffer,
  next: (entries: readonly LedgerEntry[]) => LedgerEntry[],
  what: string,
): boolean {
  if (DRY_RUN) {
    report("would-edit", `${holderPath} (${what})`);
    return true;
  }
  const fail = (why: string): false => {
    verify(`${holderPath}: ${why}, so it was not rewritten and this was not done: ${what}. Re-run to finish it.`);
    return false;
  };
  const now = readForWrite(root, holderPath);
  if (now.state === "create") return fail("it is no longer there");
  if (now.state === "blocked") return fail(now.at === holderPath ? `it ${now.reason}` : `${now.at} ${now.reason}`);
  if (!now.bytes.equals(bytesAtStart)) return fail("it changed while this run was going");
  let parsed: unknown;
  try {
    parsed = JSON.parse(now.text);
  } catch {
    return fail("it is not valid JSON");
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return fail("it is not a JSON object");
  const holder = parsed as Record<string, unknown>;
  const ledger = readLedger(holder, scope);
  if (ledger.state !== "ok") return fail(`its install ledger could not be read (${ledger.why ?? "absent"})`);
  const text = JSON.stringify({ ...holder, ledger: ledgerJson(next(ledger.entries)) }, null, 2) + "\n";
  if (scope === "target") {
    if (!writeTargetFile(holderPath, text, "ok", `${holderPath} (${what})`)) return false;
  } else {
    try {
      writeFileSync(holderPath, text, { flag: "w" });
    } catch (e) {
      return fail(`it could not be written (${errCode(e)})`);
    }
  }
  report("edited", `${holderPath} (${what})`);
  return true;
}

// ---------------------------------------------------------------------------
// Phase-17 Plan 03 — `--prune-old-kit` (D-10): the SINGLE, opt-in deletion path. It NEVER runs on the
// default install path (never-delete-first). Every string is CLEAR PROFESSIONAL VOICE (safety surface;
// this runs as `node install/install.js --prune-old-kit`).
//
// PRUNE REMOVES BY RECORD, NEVER BY NAME (plan 33.1-40, D-33 (c), review CR-02, brief DC-2). It used to
// remove every name at the target root and in the kit home that ended in `.bak.<ISO>`, directories
// recursively, on the theory that only install makes such names. A name is not evidence of who made a
// file: the verifier's reproduction lost a user's `thesis.bak.<ISO>/` (with a chapter in it) and
// `budget.xlsx.bak.<ISO>`, exit 0. Install now records each backup it makes, with its content record (the
// target's install ledger: BACKUPS above; the kit-home record: copyKit), and prune removes a backup only
// when all of these hold:
//   - it is a `backup` entry of install's own record for that root: the target's bound marker with a
//     well-formed ledger (readInstallMarker, readLedger), or the bound kit-home record
//     (readKitHomeRecord). Both are read without following a link and without opening a special file
//     (brief DC-3);
//   - its origin is one prune has always removed: in-repo-kit and legacy-config in the target, kit-home in
//     the kit home. A handoffs backup and an edited-kit-file backup hold the user's own content, so prune
//     never removes them;
//   - it is not under a protected path (isPruneProtected, asked again in removeBackup);
//   - owns(ledger, root, path, "backup") answers owned: its content record is not null and the path still
//     holds exactly it (treeRecord: every file's bytes and mode, every link's target and every name in a
//     tree, no link followed, no special file opened, bounded). A backup changed since install made it,
//     even by one file added, is left.
// Everything else is left and named with the reason. The old name-shape scan stays, REPORT-ONLY: a name at
// either root shaped like a grugops backup that has no entry is named `left` (it may be the user's, or a
// backup made before install recorded them), and nothing is removed for its name. After the removals, the
// entries of the removed backups are taken out of the record that held them (rewriteLedgerWithout).
// Every decision is taken before the DRY_RUN branch, so the preview names what the real run does.
// ---------------------------------------------------------------------------

// isPruneProtected: the same denylist as uninstall.ts's isProtected(), read from the one exported
// STATE_ROOTS (install/state-layout.ts, plan 36-01), so prune can NEVER touch the live kit, the seeded
// state, or any user-owned tree — even if a recorded backup somehow named a path under one. Every
// STATE_ROOTS root (and the root itself) is off-limits, always. Checked against $TARGET.
function isPruneProtected(p: string): boolean {
  for (const d of STATE_ROOTS) {
    const base = `${TARGET}/${d}`;
    if (p === base || p.startsWith(`${base}/`)) return true;
  }
  if (p === TARGET || p === `${TARGET}/`) return true;
  return false;
}

// removeBackup: remove ONE recorded backup. Its one caller, pruneOldKit, calls it only after owns(...,
// "backup") answered owned for the entry (install/installer-fs-census.test.ts pins that order). It asks
// the protected paths again as a last gate before any removal (defense in depth). DRY_RUN narrates a
// `would-remove` line and deletes nothing. It returns what happened, so the caller knows which entries to
// take out of the record.
function removeBackup(path: string, name: string): "removed" | "would-remove" | "kept" {
  if (isPruneProtected(path)) {
    report("left", `${name} (under a protected path — never pruned; its entry is kept in the record)`);
    return "kept";
  }
  if (DRY_RUN) {
    report("would-remove", path);
    return "would-remove";
  }
  // Red-team of plan 33.1-27 (sibling of B2): a backup install made is a directory (a renamed kit) or
  // a regular file (a renamed config); a recorded link is removed as a link, never followed.
  // On Node 24 rmSync with force left a dangling link in place and threw nothing, so `removed` is
  // printed only when the path is gone, and a failure is a counted verify, never a throw.
  try {
    if (lstatSync(path).isDirectory()) rmSync(path, { recursive: true, force: true });
    else unlinkSync(path);
  } catch (e) {
    verify(`${path} could not be removed (${errCode(e)}). It was left in place and its entry is kept in the record; remove it by hand.`);
    return "kept";
  }
  if (!gone(path)) {
    verify(`${path} is still present after its removal, and its entry is kept in the record. Remove it by hand.`);
    return "kept";
  }
  report("removed", path);
  return "removed";
}

// The two records prune reads, each once, before anything is removed (see the header).
interface PruneRoot {
  readonly root: string;
  readonly label: string;
  readonly scope: LedgerScope;
  /** The record's path: the target's marker, or the kit-home record. */
  readonly holder: string;
  readonly ledger: LedgerRead;
  /** The record's bytes as read, for the same-bytes check before it is rewritten; null with no usable record. */
  readonly bytes: Buffer | null;
  /** Why there is no record this run can use, or null when there is. */
  readonly noRecord: string | null;
}
function pruneRoots(): PruneRoot[] {
  const marker = readInstallMarker(TARGET);
  const targetLedger = readLedger(marker.state === "ok" ? marker.marker : null);
  const kitHome = readKitHomeRecord(GRUGOPS_HOME);
  const targetWhy =
    marker.state === "absent"
      ? `there is no ${MARKER_REL}`
      : marker.state === "unreadable"
        ? `${MARKER_REL} ${markerUnusableText(marker)}`
        : marker.state === "unbound"
          ? `${MARKER_REL} is not this directory's record (${marker.why})`
          : targetLedger.state === "malformed"
            ? `the install ledger in ${MARKER_REL} is malformed (${targetLedger.why})`
            : targetLedger.state === "absent"
              ? `${MARKER_REL} holds no install ledger`
              : null;
  const kitWhy =
    kitHome.state === "absent" ? `there is no ${KIT_HOME_RECORD_REL}` : kitHome.state !== "ok" ? `${KIT_HOME_RECORD_REL}: ${kitHome.why}` : null;
  return [
    {
      root: TARGET,
      label: "target",
      scope: "target",
      holder: join(TARGET, ...MARKER_REL.split("/")),
      ledger: targetLedger,
      bytes: marker.state === "ok" && targetLedger.state === "ok" ? marker.bytes : null,
      noRecord: targetWhy,
    },
    {
      root: GRUGOPS_HOME,
      label: "kit home",
      scope: "kit-home",
      holder: join(GRUGOPS_HOME, KIT_HOME_RECORD_REL),
      ledger: kitHome.ledger,
      bytes: kitHome.state === "ok" ? kitHome.bytes : null,
      noRecord: kitWhy,
    },
  ];
}

// rewriteLedgerWithout: take the entries of the backups prune removed out of the record that held them,
// through the one rewrite (rewriteLedger: a same-bytes re-read, the one serializer, a verify naming the
// entries still listed when the rewrite is refused or fails). Used for both roots.
function rewriteLedgerWithout(holderPath: string, root: string, bytesAtStart: Buffer, removedPaths: readonly string[], scope: LedgerScope): void {
  rewriteLedger(
    holderPath,
    root,
    scope,
    bytesAtStart,
    (entries) => entries.filter((e) => !(e.kind === "backup" && removedPaths.includes(e.path))),
    `take out the entries of the pruned backup(s) ${removedPaths.join(", ")}, which it still lists`,
  );
}

// pruneOldKit: the ONLY deletion path (D-10), by record (see the header). Reachable ONLY from the
// --prune-old-kit branch; it never runs on the default install path.
function pruneOldKit(): void {
  // Declared here, not at module level: the --prune-old-kit branch runs above the module's later consts.
  const prunable: Readonly<Record<LedgerScope, readonly string[]>> = { target: ["in-repo-kit", "legacy-config"], "kit-home": ["kit-home"] };
  const roots = pruneRoots();
  let toRemove = 0;
  for (const r of roots) {
    if (r.noRecord !== null) report("note", `${r.label}: ${r.noRecord}, so no backup there is on install's record and prune removes nothing there`);
    const pruned: string[] = [];
    for (const e of entriesOfKind(r.ledger, "backup")) {
      const name = `${r.label}: ${e.path}`;
      if (!prunable[r.scope].includes(e.origin)) {
        report("left", `${name} (install's backup of your content (${e.origin}, from ${e.of}); prune never removes a backup of your content)`);
        continue;
      }
      const own = owns(r.ledger, r.root, e.path, "backup");
      if (!own.owned) {
        report("left", `${name} (${gone(`${r.root}/${e.path}`) ? "it is no longer there" : own.reason}; its entry is kept in the record)`);
        continue;
      }
      toRemove += 1;
      if (removeBackup(`${r.root}/${e.path}`, name) !== "kept") pruned.push(e.path);
    }
    if (pruned.length > 0 && r.bytes !== null) rewriteLedgerWithout(r.holder, r.root, r.bytes, pruned, r.scope);
  }
  // REPORT-ONLY (CR-02): a name at either root shaped like a grugops backup, with no entry in that root's
  // record, is named and never removed.
  for (const r of roots) {
    let names: string[];
    try {
      names = readdirSync(r.root);
    } catch {
      continue; // an absent root has nothing to name
    }
    const recorded = new Set(entriesOfKind(r.ledger, "backup").map((e) => e.path));
    for (const name of names.sort()) {
      if (recorded.has(name) || !GRUGOPS_BACKUP_SUFFIX.test(name)) continue;
      report(
        "left",
        `${r.label}: ${name} (not recorded by install, so prune does not remove it; remove it by hand if it is a grugops ` +
          `backup you no longer need)`,
      );
    }
  }
  if (toRemove === 0) report("ok", "no backup install recorded is there to remove (nothing to do)");
}

// ---------------------------------------------------------------------------
// Phase-17 Plan 02 — `--migrate` (MIGR-01): orchestration around the unchanged install run (D-02).
// detectOldLayout() classifies the target; migratePreSteps() runs the one-time relocation safety
// work (config-move + in-repo-kit backup + symlink-unlink LANDMINE fix); the --migrate BRANCH
// below wires them around the existing copyKit→materializeAdapter→seedState→writeMarker sequence —
// never forking that sequence (D-02 single-source). Every string is CLEAR PROFESSIONAL VOICE
// (safety surface; this runs as `node install/install.js --migrate`).
// ---------------------------------------------------------------------------

// Old-layout classification (D-03). The signals come from the same fail-closed readers the doctor
// uses, so detection can never throw on a garbled marker/adapter:
//   - hasInRepoKit       — a vendored in-repo agent-factory/roles/orchestrator.md is present
//   - marker             — the .grugops/install.json two-root marker (null when absent/garbled)
//   - adapterMaterialized — the resolver adapter already carries a materialized KIT= block
// Derived states (mutually exclusive for the branch's decision):
//   - isOldLayout = hasInRepoKit && marker === null && !adapterMaterialized  (the migrate-FROM shape)
//   - isMigrated  = marker !== null                                          (already two-root)
//   - isClean     = !hasInRepoKit && marker === null                         (fresh repo → D-11)
//   - leftoverKit = hasInRepoKit                                             (a stray in-repo kit)
interface OldLayout {
  isOldLayout: boolean;
  isMigrated: boolean;
  isClean: boolean;
  leftoverKit: boolean;
}
function detectOldLayout(): OldLayout {
  const hasInRepoKit = existsSync(join(TARGET, "agent-factory", "roles", "orchestrator.md"));
  const marker = readMarker();
  // KIT-02: probe the DERIVED adapter set rather than one hand-named file — the target counts as
  // materialized when ANY derived adapter carries a KIT= line. Fail-closed posture is unchanged: an
  // absent file, a missing KIT line, or an empty derived set all read as not-materialized.
  // `?? []` preserves the fail-closed posture stated directly above: an unreadable source, an absent
  // file, a missing KIT line and an empty derived set all read as NOT materialized.
  const adapterMaterialized = (targetAdapterFiles() ?? []).some((p) => readAdapterKit(p) !== "");
  return {
    isOldLayout: hasInRepoKit && marker === null && !adapterMaterialized,
    isMigrated: marker !== null,
    isClean: !hasInRepoKit && marker === null,
    leftoverKit: hasInRepoKit,
  };
}

// THE LEGACY CONFIG CARRY (D-04), DECIDED IN ONE PLACE (red-team B1/B3 of plan 33.1-31).
//
// BOTH legacy locations are checked (the v1.0 in-repo agent-factory/config/factory.config.json AND
// the repo-root factory.config.json — the planner resolved the CONTEXT/history discrepancy by
// HANDLING BOTH, D-04). For whichever exists, it is COPIED to .grugops/factory.config.json only if
// that seeded target does not already exist (never-overwrite seeded state, D-04), then the original
// is renamed aside to `${original}.bak.<ISO>`.
//
// configCarryStep is the one decision about one legacy config. Three callers ask it: migratePreSteps
// (which carries), planConfigCarry (which the --migrate pre-check and the render ask BEFORE anything
// moves), and so the DRY_RUN preview and the real run render with the same configuration bytes: the
// real run builds its kit plan before its pre-steps too.
//
// DC-3 / D-18 (plan 33.1-26): the legacy config is asked through readForWrite (it is RENAMED, so a
// link or a non-directory on the way would carry the rename out of the target, and a link at the path
// is not a config this run may move), and the copy is written from those bytes, never by a copy call
// that reopens the path. The destination is asked through readForWrite before anything moves (red-team
// finding 5 of plan 33.1-26): a destination that is not a readable regular file (a FIFO, a directory,
// a link) is not "already present — kept"; nothing is carried into it, and the legacy config is not
// renamed either.
// SEEDED_CONFIG and LEGACY_CONFIGS are declared above the doctor's early exit (the doctor's render
// asks renderConfigInput, below), with KIT_FILES.
type ConfigCarry =
  | { readonly act: "none" }
  | { readonly act: "refuse"; readonly at: "legacy" | "seeded"; readonly why: string }
  | { readonly act: "carry"; readonly bytes: Buffer; readonly text: string; readonly mode: number }
  | { readonly act: "keep" };
// `seededHeld`: an earlier legacy config of this same run is carried into the seeded path (asked by
// a caller that has not written it yet: the plan, or a DRY_RUN preview).
function configCarryStep(legacy: string, seededHeld: boolean): ConfigCarry {
  const legacyRead = readForWrite(TARGET, legacy);
  if (legacyRead.state === "create") return { act: "none" };
  if (legacyRead.state === "blocked") {
    return {
      act: "refuse",
      at: "legacy",
      why:
        `user config ${blockedAt(legacyRead, legacy)}. It was left in place: it was not copied to ` +
        `${SEEDED_CONFIG} and not renamed to a .bak. Replace it with a regular file (or remove it) and re-run --migrate.`,
    };
  }
  if (seededHeld) return { act: "keep" };
  const seeded = readForWrite(TARGET, SEEDED_CONFIG);
  if (seeded.state === "blocked") {
    return {
      act: "refuse",
      at: "seeded",
      why:
        `user config ${legacy} was not carried forward: ${blockedAt(seeded, SEEDED_CONFIG)}. Both were left ` +
        `in place and ${legacy} was not renamed to a .bak. Make ${SEEDED_CONFIG} a regular file (or remove it) ` +
        `and re-run --migrate.`,
    };
  }
  return seeded.state === "create" ? { act: "carry", bytes: legacyRead.bytes, text: legacyRead.text, mode: legacyRead.mode } : { act: "keep" };
}

// planConfigCarry: what the carry WILL do, asked before anything moves. `refusals` are the carry's
// verifies; `render` is the configuration the adapter render reads in this run: the legacy config
// that will be carried into an absent seeded path, or else whatever is at the seeded path.
interface RenderConfig {
  readonly label: string;
  readonly read: UserFileRead;
}
function planConfigCarry(): { readonly refusals: readonly string[]; readonly render: RenderConfig } {
  const refusals: string[] = [];
  let carried: { readonly legacy: string; readonly bytes: Buffer; readonly text: string; readonly mode: number } | null = null;
  for (const legacy of LEGACY_CONFIGS) {
    const step = configCarryStep(legacy, carried !== null);
    if (step.act === "refuse") refusals.push(step.why);
    else if (step.act === "carry") carried = { legacy, bytes: step.bytes, text: step.text, mode: step.mode };
  }
  return {
    refusals,
    render:
      carried === null
        ? { label: SEEDED_CONFIG, read: readUserFile(SEEDED_CONFIG) }
        : {
            label: `${carried.legacy} (the configuration this --migrate carries forward to ${SEEDED_CONFIG})`,
            read: { state: "ok", bytes: carried.bytes, text: carried.text, mode: carried.mode },
          },
  };
}

// MIGRATE_CARRY_PENDING is declared above the doctor's early exit, with KIT_FILES.

// renderConfigInput: THE ONE ANSWER to "which configuration does the adapter render read", for the
// install run (real and DRY_RUN alike) and the doctor. `label` is the path the bytes come from, as
// every finding and the resolution line name it.
function renderConfigInput(): RenderConfig {
  if (MIGRATE_CARRY_PENDING) return planConfigCarry().render;
  return { label: SEEDED_CONFIG, read: readUserFile(SEEDED_CONFIG) };
}

// migratePreSteps: the one-time relocation safety work, run ONLY when isOldLayout, and only after the
// --migrate pre-check (the config carry and the whole kit plan) refused nothing. After it the install
// run proceeds verbatim (D-02). Two steps, both never-delete-first and DRY_RUN-safe:
//   1. Carry the user's edited config forward (configCarryStep, above).
//   2. Back up the displaced in-repo agent-factory/ via backupIfDiffers (timestamped, differs-only,
//      D-08/D-09). The in-repo kit is NOT at KIT_ROOT, so copyKit's retainBackup does not cover it.
// The LANDMINE (Pitfall 1: never write through a live link at a resolver destination) is no longer a
// step here. Since plan 33.1-31 the kit plan (kitDestDecision) plans the unlink of install's OWN link
// for the write phase, on every run, and refuses any other link.
function migratePreSteps(): void {
  // 1. config-move (BOTH legacy locations, D-04). Each location is asked again here, live: the
  // pre-check asked before anything moved, and a step that changed since is reported, not trusted.
  let previewCarried = false;
  for (const legacy of LEGACY_CONFIGS) {
    const step = configCarryStep(legacy, DRY_RUN && previewCarried);
    if (step.act === "none") continue;
    if (step.act === "refuse") {
      verify(step.why);
      continue;
    }
    if (DRY_RUN) {
      if (step.act === "carry") {
        previewCarried = true;
        report("would-move", `user config ${legacy} → ${SEEDED_CONFIG} (original left as .bak)`);
      } else {
        report("would-move", `user config ${legacy} → .bak (.grugops/factory.config.json already present — kept)`);
      }
      continue;
    }
    if (step.act === "carry") {
      if (!writeTargetFile(SEEDED_CONFIG, step.bytes, "create", `user config ${legacy}`)) {
        // Not carried forward, so the original stays where it is, unrenamed (the verify says why).
        continue;
      }
      report("moved", `user config → ${SEEDED_CONFIG} (carried forward)`);
    } else {
      report("skipped", `user config (.grugops/factory.config.json already present — kept)`);
    }
    // Leave the original in place renamed to a timestamped .bak (never deleted, D-04).
    const bak = `${legacy}.bak.${isoStamp()}`;
    try {
      renameSync(legacy, bak);
    } catch (e) {
      verify(`user config ${legacy} could not be renamed to ${bak} (${errCode(e)}). It was left in place.`);
      continue;
    }
    recordBackup(bak, "legacy-config", legacy);
    report("backed-up", `original config → ${bak}`);
  }

  // 2. back up the displaced in-repo agent-factory/ (timestamped, differs-only — D-08/D-09).
  backupIfDiffers(
    join(TARGET, "agent-factory"),
    join(GRUGOPS_SRC, "agent-factory"),
    "in-repo agent-factory/",
    "in-repo-kit",
  );
}

// ensure_block: idempotent sentinel-delimited append to a user file. Never overwrites a user byte; creates
// the file if absent. Never `>`-truncates.
//
// DC-3 / D-18 (plan 33.1-26): the file is read before anything is written or appended. A FIFO,
// directory, socket or device at the path is neither read nor written; the run reports a counted
// `verify` and goes on.
//
// Red-team of plan 33.1-26: it is asked through readForWrite, not readUserFile. A dangling link used
// to read as absent and the create went through it, outside the target; a link to a regular file
// read as ok and the append went through it; a FIFO where .github/ should be made the create throw.
// Each is now left untouched and reported. An absent file is created with an exclusive create that
// already carries the block (the same bytes the old empty-create-then-append produced).
//
// WHAT IT WRITES (phase 34.1, D-15, WR-13): installWouldWrite's answer over this function's own readForWrite read,
// the one owner the doctor's carrier classification asks too, so `--check` names `Re-run install.js` exactly when
// this function writes the carrier:
//   append  → a regular file without the open sentinel: the block is appended (the user's bytes kept, a separator
//             before it), recorded through recordAppendedBlock. Reported `created`;
//   create  → nothing there: an exclusive create that already carries the block, recorded as a file install created
//             and a block. Reported `created`;
//   refresh → THE REFRESH (plan 34-28, D-26 point 2, brief DC-2; plan 34-34, D-27 point 3): refreshable's ok answer,
//             carried in the act. refreshable asks ownBlockSpans (plan 34-29): owns(ledger, TARGET, rel, "block")
//             gives the `block` entry; the spans of the block lines are found by blockLineSpans (install-marker.ts,
//             the one finder uninstall's removal uses too) and only the spans whose bytes hash to the entry's record
//             are kept. Exactly one such span, whose bytes are not the current block lines: that span is replaced by
//             the current lines and every other byte is written back unchanged (writeTargetFile with how `ok`; under
//             DRY_RUN a `would-refresh` line instead, decided before any write). The new lines are recorded through
//             recordAppendedBlock with the entry's separator (the span did not move, so the newline before it is what
//             it was). When the ledger's `file` entry for the same path held before this write (install created the
//             file and nobody edited it), the whole new file is recorded too, so uninstall still deletes the file it
//             created. Reported `refreshed`. A block that is already the current lines: skipped, nothing written;
//   none    → a blocked path (a link, a hard link, a special file, a non-directory on the way): a counted verify,
//             nothing written. A file holding the open sentinel that install will not refresh (no record, a record
//             that no span matches because a line inside was added, edited or removed, or two matching spans):
//             skipped, nothing written. When the file then carries no kit route and that leaves a host without one,
//             install's route-note pass (noteStrandingCarriers, after every carrier write) names it and those hosts
//             (D-26 point 3, D-27 point 2).
// `ledger` is the install ledger as this run found it (PREVIOUS_LEDGER); `rel` is a key of `blocks`, the sentinel map
// (plan 47-09: ROUTE_BLOCKS for the two route carriers, IGNORE_BLOCKS for `.gitignore`), whose sentinels are the map's
// (one source for the writer and the owner; the same map is handed to installWouldWrite and refreshable). Under
// DRY_RUN, each would-add and would-refresh records the bytes the real run would leave (setPlanned), so the route-note
// pass judges the state the real run would leave (it reads only route carriers, so a `.gitignore` plan is never judged).
function ensureBlock(ledger: LedgerRead, rel: string, body: string, label: string, blocks: BlockSentinels): void {
  const sentinels = blocks.get(rel);
  if (sentinels === undefined) throw new Error(`ensureBlock: ${rel} is not a key of the sentinel map it was given`);
  const { open, close } = sentinels;
  const file = join(TARGET, ...rel.split("/"));
  const cur = readForWrite(TARGET, file);
  const w = installWouldWrite(ledger, rel, cur, blocks);
  const newLines = `${open}\n${body}\n${close}\n`;
  if (w.act === "none") {
    if (cur.state === "blocked") {
      verify(`${label}: ${blockedWriteText(ledger, rel, w.why)}. It was left untouched and nothing was added to it.`);
    } else {
      report("skipped", `${label} (sentinel already present)`);
    }
    return;
  }
  if (w.act === "refresh") {
    const r = w.how;
    if (r.kind !== "block") throw new Error(`ensureBlock: ${rel} answered a whole-file refresh`);
    const newBytes = Buffer.from(newLines, "utf8");
    if (r.cur.bytes.subarray(r.span.start, r.span.end).equals(newBytes)) {
      report("skipped", `${label} (sentinel already present)`);
      return;
    }
    const next = Buffer.concat([r.cur.bytes.subarray(0, r.span.start), newBytes, r.cur.bytes.subarray(r.span.end)]);
    if (DRY_RUN) {
      setPlanned(file, next);
      report("would-refresh", `${label} (install's own block from an earlier install, unedited, is not the current text)`);
      return;
    }
    const createdHeld = owns(ledger, TARGET, rel, "file").owned;
    if (!writeTargetFile(file, next, "ok", label)) return;
    recordAppendedBlock(file, newLines, r.own.separator);
    if (createdHeld) recordCreatedFile(file, writtenFileRecord(file, next));
    report(
      "refreshed",
      `${label} (install's own block from an earlier install, unedited, held no kit route or was older; replaced with the current text, every other byte kept, and recorded)`,
    );
    return;
  }
  // append (cur is ok) or create (cur is create).
  if (cur.state === "blocked") throw new Error(`ensureBlock: ${rel} answered ${w.act} on a blocked read`);
  const block = `\n${newLines}`;
  if (DRY_RUN) {
    // What the real run leaves: the block alone on a create, else the current bytes with the block appended.
    setPlanned(file, cur.state === "create" ? block : Buffer.concat([cur.bytes, Buffer.from(block, "utf8")]));
    report("would-add", label);
    return;
  }
  // The separator install writes before the block lines (red-team B1 of plan 33.1-33): into an absent or
  // empty file, or after a final newline, it makes a blank line; after a last line with no newline it
  // ends that line. Recorded, so uninstall can tell which newline is install's.
  const separator: BlockSeparator =
    cur.state === "create" || cur.bytes.length === 0 || cur.bytes[cur.bytes.length - 1] === 0x0a ? "blank-line" : "line-end";
  if (cur.state === "create") {
    if (!writeTargetFile(file, block, "create", label)) return;
    // Plan 33.1-28: readForWrite said nothing was there and the exclusive create succeeded, so
    // install created this file. Uninstall deletes it only on this record (its file entry), and only
    // while the file still holds these bytes (red-team R1).
    recordCreatedFile(file, writtenFileRecord(file, block));
    recordAppendedBlock(file, newLines, separator);
  } else {
    try {
      appendFileSync(file, block);
    } catch (e) {
      verify(`${label}: ${file} could not be appended to (${errCode(e)}). Nothing was added to it.`);
      return;
    }
    // Red-team of plan 33.1-28 (R1): the file was there before this run, so it is not install's.
    const appendedRel = targetRel(file);
    if (appendedRel !== null) APPENDED_FILES.add(appendedRel);
    recordAppendedBlock(file, newLines, separator);
  }
  report("created", label);
}

// userIgnoresThreads (phase 47, plan 47-09, D-28): true when `text` (a `.gitignore`) holds a line, outside every
// grugops `.gitignore` block, that equals CONTEXT_THREADS_IGNORE_RULE once trailing spaces (and a CR) are trimmed: the
// user already ignores the local context threads, so install adds no block. A line inside a block is install's, never
// the user's, so it does not count; a block is an IGNORE_OPEN line through the next IGNORE_CLOSE line. Pure.
function userIgnoresThreads(text: string): boolean {
  let inBlock = false;
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    if (!inBlock && line === IGNORE_OPEN) inBlock = true;
    else if (inBlock && line === IGNORE_CLOSE) inBlock = false;
    else if (!inBlock && line === CONTEXT_THREADS_IGNORE_RULE) return true;
  }
  return false;
}

// doctorThreadsIgnore (phase 47, plan 47-09, D-28): the doctor's one line for the `.gitignore` block. It reads
// `.gitignore` through readForWrite (DC-3: a link, a FIFO or a directory there is never read) and never writes:
//   install's current block is there (a span whose bytes are exactly the open, rule and close lines) → ok, present;
//   a line of the user's, outside any grugops block, holds the rule (userIgnoresThreads)            → ok, the user's line;
//   a grugops block install would refresh (refreshable over IGNORE_BLOCKS: its own, unedited, older) → WARN, re-run install;
//   a grugops block edited by hand: install leaves it, so it is reported as edited; ok when a line in
//   the file still holds the rule, else a WARN that the rule is missing from it;
//   no block and no such line, or no `.gitignore` at all                                             → WARN, missing, with
//                                                                                                       the install command.
// A missing rule is a WARN, as kit-version skew is: a target installed before plan 47-09 has no block until install runs
// again, and --strict promotes the WARN to a nonzero exit like any other. It is written whether or not the target is a
// git repository, so no line here speaks of one. A function declaration over imports and consts declared above the
// doctor (IGNORE_BLOCKS, THREADS_IGNORE_LABEL, refreshable, blockedAt).
function doctorThreadsIgnore(ledger: LedgerRead): void {
  const rel = IGNORE_BLOCK_RELS[0];
  const file = join(TARGET, rel);
  const rule = CONTEXT_THREADS_IGNORE_RULE;
  const what = `the local context threads rule (${rule})`;
  // The one re-run remedy (the missing and the older-block arms): install appends, or refreshes, its own block only.
  const rerun = `re-run install.js, \`${doctorInstallCommand()}\`, which writes it in install's grugops block and changes no line of yours`;
  const cur = readForWrite(TARGET, file);
  if (cur.state === "blocked") {
    docWarn(`${rel}: ${blockedAt(cur, file)}, so it was not read and NO VERDICT was reached on ${what}`);
    return;
  }
  if (cur.state === "create") {
    docWarn(`${rel} is not present, so ${what} is missing; ${rerun}`);
    return;
  }
  const want = Buffer.from(`${IGNORE_OPEN}\n${rule}\n${IGNORE_CLOSE}\n`, "utf8");
  if (blockLineSpans(cur.bytes, IGNORE_OPEN, IGNORE_CLOSE).some((sp) => cur.bytes.subarray(sp.start, sp.end).equals(want))) {
    docReport("ok", `${rel} holds ${what}, in install's grugops block`);
    return;
  }
  if (userIgnoresThreads(cur.text)) {
    docReport("ok", `${rel} holds ${what}, as a line of your own`);
    return;
  }
  if (cur.text.includes(IGNORE_OPEN)) {
    if (refreshable(ledger, rel, cur, IGNORE_BLOCKS).ok) {
      docWarn(`${rel} holds install's grugops block from an earlier install, which is not the current text of ${what}; ${rerun}`);
      return;
    }
    const stillHolds = cur.text.split("\n").some((l) => l.trimEnd() === rule);
    if (stillHolds) {
      docReport("ok", `${rel}: the grugops block was edited by hand, so install leaves it as it is; the file still holds ${what}`);
    } else {
      docWarn(
        `${rel}: the grugops block was edited by hand and no longer holds ${what}; install leaves an edited block as it is, ` +
          `so add the line ${rule} back to it`,
      );
    }
    return;
  }
  docWarn(`${rel} does not hold ${what}; ${rerun}`);
}

// ensureThreadsIgnore (phase 47, plan 47-09, D-28; RESEARCH Pitfall 8): keep lens answers, the local context threads
// tier, out of the host repository's commits by adding CONTEXT_THREADS_IGNORE_RULE to the target's `.gitignore`. It is
// ensureBlock with the IGNORE_BLOCKS sentinel map, so the write follows the same rule as the route carriers': an absent
// `.gitignore` is created with an exclusive create that already holds the block (recorded as a file install created);
// a present one gets the block appended once, after a line end, and no user byte is rewritten, reordered or deleted;
// install's own unedited block is refreshed and an edited one is left; under DRY_RUN a `would-add` line and no write.
// The block is recorded in the install ledger (a `block` entry, install-marker.ts IGNORE_BLOCK_RELS), so uninstall
// removes exactly those bytes. One check comes first: when the user's own lines already hold the rule
// (userIgnoresThreads), nothing is written and the line says so. The read for that check is readForWrite, as
// ensureBlock's is (DC-3), so a link, a FIFO or a directory at `.gitignore` is never read here; ensureBlock then
// reports it as a counted verify. --update writes no target (it is kit-home-only, D-25), so it never reaches this.
function ensureThreadsIgnore(ledger: LedgerRead): void {
  const rel = IGNORE_BLOCK_RELS[0];
  const cur = readForWrite(TARGET, join(TARGET, rel));
  if (cur.state === "ok" && userIgnoresThreads(cur.text)) {
    report("skipped", `${THREADS_IGNORE_LABEL} (already ignores the local context threads — nothing was added)`);
    return;
  }
  ensureBlock(ledger, rel, CONTEXT_THREADS_IGNORE_RULE, THREADS_IGNORE_LABEL, IGNORE_BLOCKS);
}

// writeWholeFileEntry (phase 34.1, plan 34.1-01, D-08, D-09, D-11; it replaces writePiPromptTemplate, plan 34-04,
// D-10, D-13, D-16, D-17, and keeps its arms; the refresh, plan 34-28, D-26 point 2): create the whole-file entry
// `rel` (one of wholeFileEntryRels) when NOTHING is at that path, and refresh install's own unedited copy from an
// earlier install. Called for each whole-file entry of the chosen agents (wholeFileEntryRels(SELECTION), D-06, which
// amends Phase 34 D-17). The choice is by agent, never by what the target holds: a write gated on detection would
// escape the derived installer class tests (34-RESEARCH.md Pitfall 10). `ledger` is the target's install ledger as this
// run found it (PREVIOUS_LEDGER), passed in so the doctor can share the rule (a const below the `--check` exit is in its
// temporal dead zone).
//
// THE BYTES ARE THE KIT'S, NEVER BUILT HERE (D-11): carrierSource(rel), the committed generated file under the kit
// source (scripts/generate-host-entries.ts renders it from agent-factory/packaging/host-entry.pointer.md), read
// through readUserFile (DC-3). Fixed kit text: no install-time value reaches it (T-34-13). The source is asked first:
//   absent  → `skipped`, naming that the kit source has no such file (the AGENTS.md linkOrCopy precedent); nothing is
//             written.
//   any other unread state → a counted verify; nothing is written.
// Then the path in the target is asked through readForWrite (DC-3: a FIFO, a directory, a device or a link there is
// never read or written through), and what is written is installWouldWrite's answer over that read (phase 34.1, D-15:
// the one owner the doctor asks too; create on `create`, refresh on refreshable's ok, none otherwise):
//   blocked → a counted verify (blockedWriteText: for install's own --symlink link, linkOwnership's reason and remedy,
//             D-16); nothing is written.
//   ok      → a file is already there. refreshOwnFile acts on a refresh answer (plan 34-34; brief DC-2: a
//             write only on install's own record): when the previous ledger's `file` entry for the path still
//             holds (owns) as a `sha256:` record and the path is a regular file, the file is install's own and
//             unedited, so text that is not the kit's current text (an earlier install's entry, with no kit route
//             or older) is replaced and the new bytes recorded; text that is current is skipped. Anything else (the
//             user's own file, or install's edited since) is left untouched, never overwritten or appended to, and
//             install's route-note pass (noteStrandingCarriers) names it when it carries no kit route and that
//             leaves a host without one (D-26 point 3, D-27 point 2). An earlier install's ledger claim on a file
//             left untouched is carried forward by nextLedgerEntries only while the file still holds exactly the
//             recorded content (recordHolds), so a user edit drops the claim.
//   DRY_RUN → `would-add` (nothing there) or `would-refresh`, decided before any write; the bytes the real run
//             would leave are recorded (setPlanned) for the route-note pass.
//   create  → writeTargetFile with the exclusive create (flag "wx"); mkdirp records each directory on the way in
//             CREATED_DIRS only when this run made it, so a user's own directory is never claimed. Only a create
//             that succeeded is recorded, as a kit-false `file` entry; uninstall removes it through the ledger walk
//             (owns(path)) only while it still holds these bytes.
// grugops writes nothing else under a host's directory for these hosts beyond these entries and each host's launch
// agent (HostTool.launchAgent, quick task 261018-hs8): no settings, skills other than this one, or extensions (Phase
// 34 D-10), and no setting that makes a launch agent the session default (D-02).
function writeWholeFileEntry(ledger: LedgerRead, rel: string): void {
  const label = entryLabel(rel);
  const src = carrierSource(rel);
  if (src === null || src.state === "absent") {
    report("skipped", `${rel} (${label}: the kit source has no ${rel} — nothing was written)`);
    return;
  }
  if (src.state !== "ok") {
    verify(`${rel} (${label}): the kit source ${join(GRUGOPS_SRC, ...rel.split("/"))} ${unreadState(src)}. Nothing was written.`);
    return;
  }
  const file = join(TARGET, ...rel.split("/"));
  const cur = readForWrite(TARGET, file);
  // installWouldWrite (phase 34.1, D-15): the one owner of what install writes here, asked over this read.
  const w = installWouldWrite(ledger, rel, cur);
  if (w.act === "refresh") {
    if (refreshOwnFile(w, rel, label) === "left") report("skipped", `${rel} (${label}: a file is already there — left untouched)`);
    return;
  }
  if (w.act !== "create") {
    if (cur.state === "blocked") {
      verify(`${rel} (${label}): ${blockedWriteText(ledger, rel, w.act === "none" ? w.why : blockedAt(cur, file))}. It was left untouched and nothing was written.`);
    } else {
      report("skipped", `${rel} (${label}: ${cur.state === "ok" ? "a file is already there — left untouched" : `${w.act === "none" ? w.why : "nothing to write"} — nothing was written`})`);
    }
    return;
  }
  if (DRY_RUN) {
    setPlanned(file, src.bytes);
    report("would-add", `${rel} (${label})`);
    return;
  }
  if (writeTargetFile(file, src.bytes, "create", rel)) {
    recordCreatedFile(file, writtenFileRecord(file, src.bytes));
    report("created", `${rel} (${label})`);
  }
}

// refreshOwnFile (plan 34-28, D-26 point 2, brief DC-2 and DC-3; closes deferred IN-03; plan 34-34, D-27 point 3):
// refresh a whole-file route carrier install wrote in an earlier run (the Pi template, an AGENTS.md copy install
// created). `rel` is a POSIX path relative to TARGET; `w` is installWouldWrite's answer for it, asked by the caller over
// its own read (phase 34.1, D-15: the one owner the doctor asks too). It refreshes only on a `refresh` answer, which
// carries refreshable's: install's own `sha256:` file record still holds, the file is a regular file (readForWrite
// `ok`, DC-3), and the kit's current text (carrierWant) could be read. On refresh:
//   - its bytes equal the current text → `current` (skipped, nothing written);
//   - otherwise, under DRY_RUN → `would-refresh`, nothing written; the current text is recorded as the bytes the real
//     run would leave (setPlanned, plan 34-33);
//   - otherwise → writeTargetFile with how `ok`, then recordCreatedFile with writtenFileRecord of the new bytes (so
//     uninstall still removes exactly what install wrote) → `refreshed`.
// Every other case answers `left`: nothing is written or recorded, and the caller reports its own skipped line.
// The caller's readForWrite read comes first now (phase 34.1), then the ledger checks on it; the read-gate-write window
// (WR-05) is deferred by D-27 point 5 (not reopened, phase 34.1 D-18) and not widened here.
type RefreshOutcome = "refreshed" | "would-refresh" | "current" | "left";
function refreshOwnFile(w: InstallWrite, rel: string, label: string): RefreshOutcome {
  if (w.act !== "refresh" || w.how.kind !== "file") return "left";
  const r = w.how;
  if (r.cur.bytes.equals(r.want)) {
    report("skipped", `${rel} (${label}: install's own, already current)`);
    return "current";
  }
  if (DRY_RUN) {
    setPlanned(r.file, r.want);
    report("would-refresh", `${rel} (${label}: install's own copy from an earlier install, unedited, is not the current text)`);
    return "would-refresh";
  }
  if (!writeTargetFile(r.file, r.want, "ok", rel)) return "left";
  recordCreatedFile(r.file, writtenFileRecord(r.file, r.want));
  report(
    "refreshed",
    `${rel} (${label}: install's own copy from an earlier install, unedited, held no kit route or was older; replaced with the current text and recorded)`,
  );
  return "refreshed";
}

// ── HOST ROLE SUB-AGENT SETS (phase 47, plan 47-11, D-20, D-22) ───────────────────────────────────────────────────────
// Each chosen host other than Claude Code gets its role sub-agent set: one pointer-only file per non-coordinator
// adapter, under its registry row's `subagents.adapterDir` (scripts/host-subagents.ts renders them). THE SET is the
// committed files, srcHostSubagentFiles(GRUGOPS_SRC, id), the one lister uninstall and the freshness gate use too; THE
// BYTES are the mirror render's (HOST_SET_RENDER), the same generator run that renders `.claude/agents/`, so the
// target's `models.hosts` reaches the written files. Each file follows the whole-file entry rules: created only where
// nothing is, recorded in the install ledger as a kit-false `file` entry with its hash, refreshed only while it is
// install's own unedited copy, a user's file at the path left untouched and reported, and `would-add` with no write
// under DRY_RUN. The files are not route carriers (a host reads them only when its Orchestrator spawns a role), so the
// route-note pass and the doctor's carrier checks never see them.

// captureHostSets: read every non-Claude host's set out of a completed render, inside the render's callback. A render
// that did not complete records its reason, so every chosen host's set is refused with it.
function captureHostSets(render: MirrorResult): void {
  if (!render.ok) {
    HOST_SET_RENDER = { ok: false, reason: render.reason };
    return;
  }
  const bytes = new Map<string, Buffer>();
  const problems = new Map<string, string>();
  for (const h of HOST_TOOLS) {
    if (h.id === "claude") continue;
    for (const rel of srcHostSubagentFiles(GRUGOPS_SRC, h.id) ?? []) {
      const read = readUserFile(join(render.value.dir, ...rel.split("/")));
      if (read.state === "ok") bytes.set(rel, read.bytes);
      else problems.set(rel, read.state === "absent" ? "the render did not produce it" : `the rendered file ${unreadState(read)}`);
    }
  }
  HOST_SET_RENDER = { ok: true, bytes, problems };
}

// hostSetLabel: the label of every line about one host's sub-agent set or one of its files.
const hostSetLabel = (h: HostTool): string => `${h.shortName} sub-agent`;

// writeHostSubagentSets: the host-set step of an install run, for each chosen host but Claude Code, in registry order.
// A set the kit source does not carry (an empty listing) is a `skipped` line and needs no render. Every other refusal
// is a counted verify that writes no file of that host's set: the kit source's directory cannot be read, the render
// did not complete, or a member is missing from the render. `skipSet` names the hosts whose set this run must not
// touch at all (plan 47-11 Task 4: Pi without the `pi-subagents` package); their step is decided by the caller.
function writeHostSubagentSets(ledger: LedgerRead, skipSet: ReadonlySet<string>): void {
  for (const h of SELECTION) {
    if (h.id === "claude" || skipSet.has(h.id)) continue;
    const dir = h.subagents.adapterDir;
    const label = hostSetLabel(h);
    // INST-05 (plan 46-05): no line names the kit source's absolute path, which under npx is the npm cache that npm may
    // delete; the set is named by its target-relative folder "in the kit source" instead.
    const set = srcHostSubagentFiles(GRUGOPS_SRC, h.id);
    if (set === null) {
      verify(`${dir} (${label}s): cannot read ${dir} in the kit source, so the set to install is unknown. No file of this set was written.`);
      continue;
    }
    if (set.length === 0) {
      report("skipped", `${dir} (${label}s: the kit source has no role sub-agent file under ${dir} — nothing was written)`);
      continue;
    }
    if (HOST_SET_RENDER === null) renderAdaptersInMirror(captureHostSets);
    const render: HostSetRender | null = HOST_SET_RENDER;
    if (render === null || !render.ok) {
      verify(
        `${dir} (${label}s): ${render === null ? "the render did not run" : render.reason}\n` +
          `                 No file of this set was written, and every file already under ${dir} was left as it was. ` +
          `The model configuration this run reads is ${renderConfigInput().label}; ${TEMP_MIRROR_DISCLAIMER}`,
      );
      continue;
    }
    const missing = set.filter((rel) => !render.bytes.has(rel));
    if (missing.length > 0) {
      verify(
        `${dir} (${label}s): ${missing.length} member(s) of the set in the kit source were not produced by this run's ` +
          `render: ${missing.map((rel) => `${rel} (${render.problems.get(rel) ?? "not read"})`).join(", ")}. No file of ` +
          `this set was written. Re-run the installer from ${COMPLETE_SOURCE}.`,
      );
      continue;
    }
    for (const rel of set) {
      const want = render.bytes.get(rel);
      if (want !== undefined) writeHostSubagentFile(ledger, rel, want, label);
    }
    retireStaleHostSubagents(ledger, h, set);
  }
}

// writeHostSubagentFile: one file of a host's set, `want` its rendered bytes. The target path is read through
// readForWrite (DC-3: a link, a hard link, a FIFO, a directory or a non-directory on the way is never read or written
// through), then:
//   blocked → a counted verify; nothing is written;
//   ok      → a file is there. Install's own unedited copy (owns answers owned on a `sha256:` record of the previous
//             ledger) is skipped when current and otherwise refreshed and recorded (`would-refresh` under DRY_RUN);
//             anything else is the user's, left untouched and reported;
//   create  → `would-add` under DRY_RUN; otherwise an exclusive create (writeTargetFile "create", which records each
//             directory this run made in CREATED_DIRS), recorded as a kit-false `file` entry with its hash.
function writeHostSubagentFile(ledger: LedgerRead, rel: string, want: Buffer, label: string): void {
  const file = join(TARGET, ...rel.split("/"));
  const cur = readForWrite(TARGET, file);
  if (cur.state === "blocked") {
    verify(`${rel} (${label}): ${blockedAt(cur, file)}. It was left untouched and nothing was written.`);
    return;
  }
  if (cur.state === "ok") {
    const own = owns(ledger, TARGET, rel, "file");
    if (!own.owned || !own.entry.content.startsWith("sha256:")) {
      report("skipped", `${rel} (${label}: a file is already there that install did not write or that was edited since — left untouched)`);
      return;
    }
    if (cur.bytes.equals(want)) {
      report("skipped", `${rel} (${label}: install's own, already current)`);
      return;
    }
    if (DRY_RUN) {
      report("would-refresh", `${rel} (${label}: install's own copy from an earlier install, unedited, is not the current text)`);
      return;
    }
    if (!writeTargetFile(file, want, "ok", rel)) return;
    recordCreatedFile(file, writtenFileRecord(file, want));
    report("refreshed", `${rel} (${label}: install's own copy from an earlier install, unedited, was older; replaced with the current text and recorded)`);
    return;
  }
  if (DRY_RUN) {
    report("would-add", `${rel} (${label})`);
    return;
  }
  if (writeTargetFile(file, want, "create", rel)) {
    recordCreatedFile(file, writtenFileRecord(file, want));
    report("created", `${rel} (${label})`);
  }
}

// retireStaleHostSubagents: a file of host `h`'s set an earlier install recorded writing (a kit-false `file` entry of
// the previous ledger, named `grugops-…` under its sub-agent directory, not its launch agent or another whole-file
// entry) that this kit's set no longer holds. While it still holds the recorded bytes (owns) it is install's own and
// unedited, so it is removed (`would-remove` under DRY_RUN) and its record is dropped with it; a file changed since is
// the user's, kept and reported. Install removes nothing else: a file the ledger does not record is never touched.
// A host whose form keeps each role in its own folder (HOST_SUBAGENT_FORMS `folder`: Antigravity CLI's
// `grugops-<name>/agent.md`) also loses the retired role's folder, through retireRoleFolder, once the file is gone.
function retireStaleHostSubagents(ledger: LedgerRead, h: HostTool, set: readonly string[]): void {
  if (ledger.state !== "ok") return;
  const label = hostSetLabel(h);
  const folderForm = HOST_SUBAGENT_FORMS[h.id]?.folder === true;
  const prefix = `${h.subagents.adapterDir}grugops-`;
  const entries = wholeFileEntryRels(HOST_TOOLS);
  for (const e of entriesOfKind(ledger, "file")) {
    if (e.kit || !e.path.startsWith(prefix) || set.includes(e.path) || e.path === h.launchAgent || entries.includes(e.path)) continue;
    const path = join(TARGET, ...e.path.split("/"));
    if (gone(path)) continue;
    const own = owns(ledger, TARGET, e.path, "file");
    if (!own.owned) {
      report("left", `${e.path} (${label}: this kit version no longer ships it, and it was changed since install wrote it, so it is yours — kept)`);
      continue;
    }
    if (DRY_RUN) {
      report("would-remove", `${e.path} (${label}: this kit version no longer ships it; install's own unedited copy)`);
      if (folderForm) retireRoleFolder(ledger, h, e.path, label);
      continue;
    }
    try {
      unlinkSync(path);
    } catch (err) {
      verify(`${e.path} (${label}): this kit version no longer ships it, and install's own copy could not be removed (${errCode(err)}). It was left in place.`);
      continue;
    }
    if (!gone(path)) {
      verify(`${e.path} (${label}): this kit version no longer ships it, and install's own copy is still present after its removal.`);
      continue;
    }
    report("removed", `${e.path} (${label}: this kit version no longer ships it; install's own unedited copy was removed)`);
    if (folderForm) retireRoleFolder(ledger, h, e.path, label);
  }
}

// retireRoleFolder (plan 47-28, IN-02): the folder of a retired role file of a folder-form host, after the file was
// removed (or, under DRY_RUN, would be). Only the role's own folder is a candidate: `grugops-<name>/` directly under the
// host's sub-agent directory. It is removed only when all of these hold: the previous ledger records install creating
// it (a `dir` entry, as uninstall requires), it is a real directory with nothing but real directories on the way, and
// it is empty. The removal is one non-recursive rmdirSync, so a folder that holds anything is never removed: a folder
// that is not empty (ENOTEMPTY, or EEXIST where a platform spells it so) or already gone (ENOENT) is left silently;
// any other error is a counted verify. Under DRY_RUN nothing is removed, and the folder is reported would-remove when
// it holds nothing but the file that would be removed. A folder install has no record of creating is kept and reported.
function retireRoleFolder(ledger: LedgerRead, h: HostTool, fileRel: string, label: string): void {
  const rest = fileRel.slice(h.subagents.adapterDir.length).split("/");
  if (rest.length !== 2 || !rest[0].startsWith("grugops-")) return;
  const dirRel = `${h.subagents.adapterDir}${rest[0]}`;
  const dir = join(TARGET, ...dirRel.split("/"));
  if (wayTo(TARGET, dir) !== null || directoryComponent(dir) !== "fine") return;
  if (!owns(ledger, TARGET, dirRel, "dir").owned) {
    report("left", `${dirRel}/ (${label}: the folder of a role this kit version no longer ships; install has no record of creating it, so it was left in place)`);
    return;
  }
  if (DRY_RUN) {
    let names: string[];
    try {
      names = readdirSync(dir);
    } catch {
      return;
    }
    if (names.every((n) => n === rest[1])) {
      report("would-remove", `${dirRel}/ (${label}: the folder of a role this kit version no longer ships, empty once its file is removed)`);
    }
    return;
  }
  try {
    rmdirSync(dir);
  } catch (err) {
    const code = errCode(err);
    if (code === "ENOTEMPTY" || code === "EEXIST" || code === "ENOENT") return;
    verify(`${dirRel}/ (${label}): the folder of a role this kit version no longer ships is empty, and it could not be removed (${code}). It was left in place.`);
    return;
  }
  report("removed", `${dirRel}/ (${label}: the folder of a role this kit version no longer ships, empty once its file was removed)`);
}

// adapterRouteAfterRun (plan 34-33, D-27 point 2): whether the Claude Code adapters give a route to a real kit
// after this run. Under DRY_RUN with KIT_WRITTEN (the kit step's own decision that the adapters would be written,
// never recomputed here), the adapters would carry KIT_ROOT; the kit there is the one copyKit's DRY_RUN reported it
// would copy (KIT_HOME_WOULD_COPY, its own recorded decision: the kit source) or else what KIT_ROOT holds now.
// Otherwise the adapters on disk are the state: adapterKitOnDisk, the doctor's own read, and kitReal on it.
function adapterRouteAfterRun(): boolean {
  if (DRY_RUN && KIT_WRITTEN) return KIT_HOME_WOULD_COPY ? kitReal(KIT_COPY_SOURCE) : kitReal(KIT_ROOT);
  const kit = adapterKitOnDisk().kit;
  return kitReal(kit ? docAbspath(kit) : "");
}

// noteStrandingCarriers (plan 34-33, D-27 point 2; was noteMissingRoute, plan 34-28, D-26 point 3): THE INSTALL
// ROUTE-NOTE PASS. Called once, right after the last carrier write (the writeWholeFileEntry loop). It asks strandedBy
// (host-tools.ts), the one derivation of the hosts a carrier leaves without a route, which the doctor asks too, over
// the state this run leaves: each path is read from PLANNED_BYTES first (under DRY_RUN, what the real run would
// write there), else through readUserFile under TARGET. Its facts:
//   reads(h, rel)       = hostReadsCarrier (the one owner: `rel` is one of the host's routeCarriers), for a host installed
//                         here after this run (AGENTS_AFTER); no host outside it is named (plan 34.1-08);
//   holds(rel)          = an ok read whose whole text carriesKitRoute;
//   adapterReaches(h)   = a `claude-kit` host while adapterRouteAfterRun.
// For each carrier of routeCarrierSet that does not hold and whose strandedBy names hosts, one `note` names the file
// and those hosts in registry order. Its sentence makes no grammatical claim about how many hosts it names. A carrier
// left with text and no route quotes KIT_ROUTE as the sentence to add. An absent or unread carrier says so, and its
// remedy is chosen by whether a writer of THIS run visited the carrier (routeCarrierSet(SELECTION) holds it, phase
// 34.1 D-26, WR-17): if one did, that writer printed a line about the carrier, and the note points at that line; if
// none did (the carrier belongs only to agents installed earlier and not chosen now), no such line exists, so the note
// names the command that writes it instead, agentCommand("install.js", TARGET, stranded, COMMAND_CONTEXT). Before
// plan 34-33 the note named every host reading the file (for AGENTS.md, the hosts whose only carrier it was),
// including hosts another carrier or Claude Code's adapters gave the route (WR-02).
// It READS AND REPORTS ONLY: it writes nothing and records nothing, so an interrupted or concurrent install cannot
// leave a record derived from a note.
function noteStrandingCarriers(): void {
  const cache = new Map<string, UserFileRead>();
  const afterReadAt: ReadAt = (rel) => {
    let r = cache.get(rel);
    if (r === undefined) {
      const planned = PLANNED_BYTES.get(rel);
      r = planned !== undefined ? { state: "ok", bytes: planned, text: planned.toString("utf8"), mode: 0o644 } : readUserFile(join(TARGET, ...rel.split("/")));
      cache.set(rel, r);
    }
    return r;
  };
  // Only the agents installed here after this run (AGENTS_AFTER, plan 34.1-08, D-04, D-06) are asked about: an agent
  // that is neither chosen nor installed needs no route. AGENTS_AFTER also holds agents installed earlier and not
  // chosen now, whose carriers no writer of this run visited; the absent-or-unread arm below therefore asks `written`
  // and names the command for such a carrier rather than a line this run never printed (D-26, WR-17). THE SAME
  // DERIVATION THE DOCTOR ASKS (phase
  // 34.1, D-07; AUTH-1): the ids mapped through hostsOf, then routeCarrierSet and strandedBy over that host set, as the
  // doctor does over doctorHosts, so install and the doctor name the same carriers and the same stranded hosts.
  const hosts = hostsOf(AGENTS_AFTER);
  const rels = routeCarrierSet(hosts);
  const reads = new Map<string, boolean>();
  for (const h of hosts) for (const rel of rels) reads.set(`${h.id}\0${rel}`, hostReadsCarrier(h, rel));
  const adapterAfter = adapterRouteAfterRun();
  const facts: RouteFacts = {
    reads: (h, rel) => reads.get(`${h.id}\0${rel}`) === true,
    holds: (rel) => {
      const r = afterReadAt(rel);
      return r.state === "ok" && carriesKitRoute(r.text);
    },
    adapterReaches: (h) => h.adapter === "claude-kit" && adapterAfter,
  };
  for (const rel of rels) {
    const stranded = strandedBy(rel, facts, hosts);
    if (stranded.length === 0) continue;
    const names = stranded.map((h) => h.name).join(", ");
    const r = afterReadAt(rel);
    if (r.state === "ok") {
      // Phase 34.1, D-16 (WR-16): for install's own --symlink link, linkOwnership's reason and remedy, never an edit of
      // the file the link points to.
      const link = linkOwnership(PREVIOUS_LEDGER, rel);
      report(
        "note",
        `${rel} (left as it is, with no kit route in it: it leaves ${names} without a route to the kit after a scripted install; ` +
          (link.own ? `${link.reason}: ${link.remedy})` : `to give them one, add this sentence to it: "${KIT_ROUTE}")`),
      );
    } else {
      // `written` (D-26, WR-17): a writer of this run visited the carrier, so it printed the line about it. AGENTS.md is
      // always written (it is in every row's entry files and its step runs on every install).
      const written = routeCarrierSet(SELECTION).includes(rel);
      const remedy = written
        ? `the line above about ${rel} says why and what to do`
        : `\`${agentCommand("install.js", TARGET, stranded, COMMAND_CONTEXT)}\` writes it` + (r.state === "absent" ? "" : ", or says why it cannot");
      report(
        "note",
        `${rel} (${r.state === "absent" ? "is not present" : unreadState(r)}: it leaves ${names} without a route to the kit after a ` +
          `scripted install; ${remedy})`,
      );
    }
  }
}

// recordAppendedBlock (plan 33.1-33): APPENDED_BLOCKS gets the record of the block this run wrote to
// `file`. Called only after the write succeeded, never in DRY_RUN (ensureBlock returns before).
function recordAppendedBlock(file: string, lines: string, separator: BlockSeparator): void {
  const rel = targetRel(file);
  if (rel !== null) APPENDED_BLOCKS.set(rel, { block: contentRecord(lines), separator });
}

// link_or_copy: D-30 symlink-with-copy-fallback, idempotent. Never clobbers a non-grugops
// user file (destinations are all grugops-owned paths).
//
// Red-team of plan 33.1-26 (D-18, DC-3): the kit source is read through readUserFile and the copy is
// written from those bytes (no copy call reopens a path). The destination is asked through
// readForWrite: the one link it accepts is the link a --symlink install made to this exact source
// (isOwnLink); any other link, dangling or not, and any special file or non-directory on the way, is
// left untouched and reported. A new file is made with an exclusive create.
//
// Returns the content record of what THIS call created at `dest` where nothing was before (a new
// link: linkRecord(src); a new copy through the exclusive create: contentRecord of the bytes written),
// so a caller that records created files (the AGENTS.md step, plan 33.1-28) records exactly those,
// with what was written. Every other outcome returns null.
//
// Since plan 33.1-31 the only caller is the AGENTS.md step. The kit skills it used to lay down (with
// the plan 33.1-30 `isKitFile` recording) go through the kit plan's copyKitFile, which takes the same
// decisions before the first kit write (D-32).
function linkOrCopy(src: string, dest: string, label: string): string | null {
  const srcRead = readUserFile(src);
  if (srcRead.state === "absent") {
    report("skipped", `${label} (source missing: ${src})`);
    return null;
  }
  if (srcRead.state !== "ok") {
    verify(`${label}: the kit source ${src} ${unreadState(srcRead)}. Nothing was installed for it.`);
    return null;
  }
  if (isOwnLink(dest, src)) {
    report("skipped", `${label} (symlink present)`);
    return null;
  }
  // DC-3 / D-18 (plan 33.1-26): the destination is read before anything is written to it. A FIFO,
  // directory, socket or device there, or a file too large or unreadable, is left untouched.
  const destRead = readForWrite(TARGET, dest);
  if (destRead.state === "blocked") {
    verify(`${label}: ${blockedAt(destRead, dest)}. It was left untouched and nothing was copied over it.`);
    return null;
  }
  if (destRead.state === "ok" && destRead.text === srcRead.text) {
    report("skipped", `${label} (identical copy present)`);
    return null;
  }
  if (DRY_RUN) {
    // A copy or a link to src: either way a host reads src's bytes at dest after the real run (plan 34-33).
    setPlanned(dest, srcRead.bytes);
    report(INSTALL_MODE === "copy" ? "would-copy" : "would-link", label);
    return null;
  }
  if (INSTALL_MODE !== "copy" && destRead.state === "create") {
    const why = mkdirp(dirname(dest));
    if (why !== null) {
      verify(`${label}: ${why}. Nothing was linked or copied to ${dest}.`);
      return null;
    }
    try {
      symlinkSync(src, dest);
      if (isSymlink(dest)) {
        report("linked", label);
        return linkRecord(src);
      }
    } catch {
      // fall through to copy
    }
  }
  if (!writeTargetFile(dest, srcRead.bytes, destRead.state, label)) return null;
  report("copied(verify)", label);
  return destRead.state === "create" ? writtenFileRecord(dest, srcRead.bytes) : null;
}

// detectedHosts: the registry rows whose `detect` path is present in the target. Derived from HOST_TOOLS (phase 34,
// D-11), in registry order. Presence only, never content (T-34-05), and only target-root paths: no user-level
// location is consulted. It answers "which agents appear to be in use here", never "which are installed" (that is
// install-marker.ts installedAgents, from the record): the unattended selection falls to it only when nothing is
// recorded (D-03), and the banner says so.
function detectedHosts(): readonly HostTool[] {
  return HOST_TOOLS.filter((t) => existsSync(join(TARGET, ...t.detect.split("/"))));
}

// detectTools: the `tools detected:` banner text, from detectedHosts, so the existing hosts' output is byte-identical
// to the hand-written list this replaced.
function detectTools(): string {
  const found = detectedHosts().map((t) => t.id);
  return found.length ? found.join(" ") : "none-detected";
}

// copyKit: install the read-only kit at $GRUGOPS_HOME/agent-factory (INSTALL-04, D-05), always re-copied
// from the running checkout (no version negotiation), and since plan 43-06 the shipped user docs beside it.
//
// THE KIT ENTRIES (plan 43-06, D-11, D-27). The kit home holds one kit entry per member of KIT_ENTRY_PATHS
// (install-marker.ts): the kit root `agent-factory`, and each shipped docs root (kit-source.ts
// SHIPPED_DOCS_ROOTS: `docs`, `examples`) as its sibling, so `../docs/` from agent-factory/README.md and
// `../../../agent-factory/roles/x.md` from docs/reference/agents/x.md resolve in the kit home as they do in the
// checkout. A docs entry holds exactly the shippedDocs(GRUGOPS_SRC) pages under its root, staged file by file
// (copyKitDocs), never a copy of the whole source folder, so a checkout-only path can never reach a kit home.
// When shippedDocs cannot read the source (null), that is a verify naming the source, and the docs entries are
// left as they are. Every entry goes through the same arms, decided for every entry before anything is written.
// The kit is copied whatever the install mode: INSTALL_MODE=symlink links adapters into the target, never the kit
// home, and the docs entries follow the kit.
//
// THE KIT HOME KEEPS A RECORD, AND NOTHING AT A KIT ENTRY IS DELETED BY PRESENCE (plan 33.1-37, review
// CR-01's sibling, D-33 (b)). copyKit used to move whatever sat at the kit root aside and delete it. With
// GRUGOPS_HOME pointing at a directory that held someone's agent-factory/ (the target itself was CR-01; the
// overlap refusal above the run now stops that one), the user's directory was gone, with no backup and no
// warning. So the kit home keeps `.grugops-kit.json` (install-marker.ts THE KIT-HOME RECORD), and what is
// at each kit entry is decided by that record, read once, before anything is written:
//   absent         nothing at the entry: the entry is copied there;
//   recorded       owns(kitHome, GRUGOPS_HOME, <entry>, "kit") answers owned (a real directory the
//                  record names): it is REPLACED, and the displaced copy is removed. That is D-31 item 14's
//                  acceptance, the named human's decision of 2026-09-30: a re-install overwrites edits
//                  inside the shared kit install wrote, and a backup of kit-home edits is deferred. With
//                  retainBackup (--update, D-06) and a recorded entry that differs from what would be copied
//                  (dirsSameContent for the kit, shippedSameContent for a docs entry), it is kept as a
//                  recorded backup instead; an identical one is replaced with no backup (D-09);
//   anything else  no record, a record that does not hold, a link, a file, a FIFO: it is RENAMED aside to
//                  `<entry>.bak.<ISO>` and recorded as a `backup` entry (origin kit-home, `of` the entry)
//                  with its content record (treeRecord, taken before the rename), never deleted. A link is
//                  renamed as a name; what it points at is untouched. When the backup name already exists,
//                  nothing at that entry is renamed or copied (never-clobber) and a verify says so. This arm
//                  is the KIT ROOT's only;
//   unowned docs   anything else at a docs entry (`docs`, `examples`): it is LEFT AS IT IS, with a note, and
//                  nothing is copied there, renamed, backed up or recorded (review CR-01 of phase 43, human
//                  decision 2026-11-18, option A). The two names are common in a home directory and
//                  GRUGOPS_HOME=$HOME is a documented layout, so a backup there would put the user's own folder
//                  in reach of --prune-old-kit.
// Every kit home written before this release has no record, so its first re-install leaves one backup. A kit
// home written before plan 43-06 has a record naming only the kit: its docs entries take the absent arm, or,
// when the user already keeps something of that name there, the unowned docs arm.
//
// THE TEMPORARY DIRECTORIES ARE EXCLUSIVE mkdtemp DIRECTORIES (red-team rows D8 and D10 of plan 33.1-36). Each
// entry is staged in `<GRUGOPS_HOME>/.<entry>.tmp-XXXXXX/` (the kit in its `kit` subdirectory, a docs entry in
// its `<entry>` subdirectory) and renamed into place, and the empty staging directory is removed with rmdir.
// A displaced recorded entry is renamed into a second mkdtemp holder, `.<entry>.old-XXXXXX`, and that holder,
// which this run created, is removed only after owns answered owned for the entry it holds. Nothing is removed
// by a fixed name: the old code removed `.agent-factory.tmp.<pid>` by name before copying, and renamed onto
// `.old.<pid>`, which rename(2) is allowed to do over an empty directory someone else made.
//
// Every decision is taken before the DRY_RUN branch, so the preview (`would-copy`, plus `would-back-up` or
// `would-replace`, for each entry) names what the real run does. Every filesystem failure is a counted verify,
// never a throw; a failure at one entry leaves that entry as it is and the other entries still go ahead.
// Afterwards the record is written once (writeKitHomeRecord), when any entry got as far as a move.
interface KitHomeEntryPlan {
  /** The kit entry, relative to the kit home: a member of KIT_ENTRY_PATHS. */
  readonly entry: string;
  /** The entry's path in the kit home (KIT_ROOT for the kit). */
  readonly at: string;
  /** The name the report lines give it: `kit` for the kit root, else the entry. */
  readonly label: string;
  /** How a sentence names what is copied there: `the kit`, `the shipped docs`, `the shipped examples`. */
  readonly noun: string;
  /** The shipped pages under the entry (kit-source.ts shippedDocs), or null for the kit, which is copied whole. */
  readonly pages: readonly string[] | null;
  readonly arm: "fresh" | "replace" | "backup";
  readonly owned: boolean;
  readonly backup: string;
  readonly why: string;
  readonly content: string | null;
}
function copyKit(retainBackup = false): void {
  const source = join(GRUGOPS_SRC, "agent-factory");
  const kitHome = readKitHomeRecord(GRUGOPS_HOME);
  if (kitHome.state === "unreadable" || kitHome.state === "unbound") {
    report(
      "note",
      `${join(GRUGOPS_HOME, KIT_HOME_RECORD_REL)}: ${kitHome.why}, so it is read as no record; whatever is at ` +
        `${KIT_ROOT} is kept as a backup, not replaced, and whatever is at ` +
        `${SHIPPED_DOCS_ROOTS.map((e) => join(GRUGOPS_HOME, e)).join(" and ")} is left as it is`,
    );
  }
  // The shipped docs, derived once (kit-source.ts, D-11: listed once). Null leaves every docs entry as it is.
  const shipped = shippedDocs(GRUGOPS_SRC);
  if (shipped === null) {
    verify(
      `${GRUGOPS_SRC}: the shipped docs under ${SHIPPED_DOCS_ROOTS.join(" and ")} could not be read in full (a folder ` +
        `could not be read, or the walk passed ${MAX_WALK_ENTRIES} entries), so ` +
        `${SHIPPED_DOCS_ROOTS.map((e) => join(GRUGOPS_HOME, e)).join(" and ")} were left as they are and not copied.`,
    );
  }
  // The arms, decided for every entry before anything is written (see the header).
  const plans: KitHomeEntryPlan[] = [];
  const untouched: string[] = [];
  for (const entry of KIT_ENTRY_PATHS) {
    const isKit = entry === KIT_ENTRY_PATH;
    const at = isKit ? KIT_ROOT : canonicalPathSpelling(resolve(GRUGOPS_HOME, entry));
    const noun = isKit ? "the kit" : `the shipped ${entry}`;
    const pages = isKit ? null : shipped === null ? undefined : shipped.filter((p) => p.startsWith(`${entry}/`));
    if (pages === undefined) {
      untouched.push(entry);
      continue;
    }
    let atEntry: string | null;
    try {
      atEntry = kindAtKitEntry(at);
    } catch (e) {
      // Neither "nothing there" nor a kind: nothing is decided about what is there, so nothing is moved.
      verify(`${at} could not be read (${errCode(e)}), so it was left as it is and ${noun} was not copied.`);
      untouched.push(entry);
      continue;
    }
    const own = atEntry === null ? null : owns(kitHome.ledger, GRUGOPS_HOME, entry, "kit");
    const owned = own !== null && own.owned;
    // THE UNOWNED ARM OF A DOCS ENTRY (review CR-01 of phase 43; human decision 2026-11-18, option A). `docs` and
    // `examples` are common folder names, and GRUGOPS_HOME=$HOME is a documented layout, so whatever is at a docs
    // entry that the record does not own (a folder of the user's, a link, a file, a recorded entry that no longer
    // holds) is the user's: it is left exactly as it is, with a note, before any plan is made for it. It is never
    // renamed, backed up or recorded, so no later run (re-install, --update, --prune-old-kit) can move or remove it.
    // The note is reported here, before the DRY_RUN branch, so a preview says the same. The kit root keeps its
    // backup arm: `agent-factory` is a grugops-specific name.
    if (!isKit && atEntry !== null && !owned) {
      report(
        "note",
        `${at}: something install did not write is already there, so ${noun} were not copied there and it was left ` +
          `as it is (not renamed, not backed up, not recorded). Links from the kit to ../${entry}/ do not resolve in ` +
          `this kit home. To get ${noun}, move what is there to another name, or set GRUGOPS_HOME to a directory of its own; the next install then copies them.`,
      );
      untouched.push(entry);
      continue;
    }
    const same =(): boolean => (pages === null ? dirsSameContent(KIT_ROOT, source) : shippedSameContent(at, entry, pages));
    const arm: KitHomeEntryPlan["arm"] = atEntry === null ? "fresh" : owned ? (retainBackup && !same() ? "backup" : "replace") : "backup";
    const recorded = arm === "replace" || (arm === "backup" && owned);
    const why =
      arm === "backup"
        ? recorded
          ? `${noun} install recorded writing there differs from the new one (--update keeps it)`
          : atEntry === "directory"
            ? `no kit-home record names it as ${noun} install wrote, so it is kept`
            : `it is a ${atEntry}, not ${isKit ? "a kit" : noun} install wrote, so it is kept as it is (a link is moved, never followed)`
        : "";
    const content = arm === "backup" ? treeRecord(GRUGOPS_HOME, entry) : null;
    plans.push({ entry, at, label: isKit ? "kit" : entry, noun, pages, arm, owned, backup: `${at}.bak.${isoStamp()}`, why, content });
  }
  if (DRY_RUN) {
    for (const p of plans) {
      if (p.arm === "backup") report("would-back-up", `${p.at} → ${p.backup} (${p.why}; recorded in ${KIT_HOME_RECORD_REL})`);
      if (p.arm === "replace") report("would-replace", `${p.at} (${p.noun} install recorded writing there)`);
      report("would-copy", `${p.label} → ${p.at}`);
      if (p.entry === KIT_ENTRY_PATH) KIT_HOME_WOULD_COPY = true;
    }
    return;
  }
  const made: BackupEntry[] = [];
  const inPlace: string[] = [];
  let moved = false;
  for (const p of plans) {
    const Noun = p.noun.charAt(0).toUpperCase() + p.noun.slice(1);
    if (p.arm === "backup" && !gone(p.backup)) {
      verify(
        `${p.at}: a backup named ${p.backup} already exists, so ${p.at} was left untouched and ${p.noun} was not ` +
          `copied (never overwrite a backup). Move that backup and re-run.`,
      );
      untouched.push(p.entry);
      continue;
    }
    // Stage the new entry in an exclusive mkdtemp directory beside it.
    let tmp: string;
    try {
      mkdirp(GRUGOPS_HOME);
      tmp = mkdtempSync(join(GRUGOPS_HOME, `.${p.entry}.tmp-`));
    } catch (e) {
      verify(`${GRUGOPS_HOME}: a staging directory could not be made there (${errCode(e)}). ${Noun} was not copied.`);
      untouched.push(p.entry);
      continue;
    }
    const staged = join(tmp, p.pages === null ? "kit" : p.entry);
    try {
      if (p.pages === null) {
        // The source is spelled out (not KIT_COPY_SOURCE) because the fs census pins this read's source
        // expression as a kit path; the two are the same path.
        // The filter (it copies everything) keeps cpSync on Node's JS directory walk (Phase 50, W50-T005). With no
        // filter, Node 22 copies a directory in C++ (src/node_file.cc CpSyncCopyDir, v22.24.0), which hands the UTF-8
        // destination to std::filesystem as a narrow string; on Windows that is read in the ANSI code page, so a kit
        // home whose path holds a letter outside ASCII was created under another name and the move below met ENOENT.
        cpSync(join(GRUGOPS_SRC, "agent-factory"), staged, { recursive: true, filter: () => true });
      } else {
        copyKitDocs(tmp, staged, p.pages);
      }
    } catch (e) {
      verify(`${p.noun} could not be staged in ${tmp} (${errCode(e)}). ${Noun} was not copied; ${tmp} was left for you to remove.`);
      untouched.push(p.entry);
      continue;
    }
    let holder: string | null = null;
    if (p.arm === "replace") {
      try {
        holder = mkdtempSync(join(GRUGOPS_HOME, `.${p.entry}.old-`));
        renameSync(p.at, join(holder, p.entry));
      } catch (e) {
        verify(
          `${p.at} could not be moved aside (${errCode(e)}), so ${p.noun} was not replaced; the new copy was left staged ` +
            `in ${tmp}${holder === null ? "" : ` and the holder ${holder} was left`} for you to remove.`,
        );
        untouched.push(p.entry);
        continue;
      }
    } else if (p.arm === "backup") {
      try {
        renameSync(p.at, p.backup);
      } catch (e) {
        verify(`${p.at} could not be moved aside to ${p.backup} (${errCode(e)}), so ${p.noun} was not copied; the new copy was left staged in ${tmp} for you to remove.`);
        untouched.push(p.entry);
        continue;
      }
      made.push({ path: canonicalPathSpelling(relative(GRUGOPS_HOME, p.backup)), kind: "backup", origin: "kit-home", of: p.entry, content: p.content });
      report("backed-up", `${p.at} → ${p.backup} (${p.why}; recorded in ${KIT_HOME_RECORD_REL})`);
    }
    moved = true;
    try {
      renameSync(staged, p.at);
    } catch (e) {
      verify(
        `the staged copy ${staged} could not be moved to ${p.at} (${errCode(e)}). ${Noun} was not copied` +
          (holder === null ? "." : `; what it was to replace is in ${holder}, kept for you to move back.`),
      );
      continue;
    }
    inPlace.push(p.entry);
    try {
      rmdirSync(tmp);
    } catch (e) {
      verify(`the empty staging directory ${tmp} could not be removed (${errCode(e)}); remove it by hand.`);
    }
    // The displaced recorded entry goes only on owns' answer for it (asked above, before it was moved): the
    // holder is an mkdtemp directory this run made, and it holds only that entry.
    if (holder !== null && p.owned) {
      try {
        rmSync(holder, { recursive: true, force: true });
      } catch (e) {
        verify(`the replaced copy in ${holder} could not be removed (${errCode(e)}); remove it by hand.`);
      }
    }
    report("copied", `${p.label} → ${p.at}${p.arm === "replace" ? ` (replaced ${p.noun} install recorded writing there)` : ""}`);
  }
  if (moved) writeKitHomeRecord(kitHome, made, inPlace, untouched);
}

// copyKitDocs: stage a docs entry's shipped pages (plan 43-06, D-11). Each page, a POSIX path under the entry
// (`docs/faq.md`), is copied from the kit source to `<tmp>/<page>`, its folders made first, so `staged` (`<tmp>/<entry>`)
// holds exactly those pages; the folder exists even when the entry ships no page. The source is never copied whole,
// so a checkout-only path (kit-source.ts CHECKOUT_ONLY_DOCS) can never be staged. A page that is a link in the source
// is copied as the file it points at (dereference), because shippedDocs counts it as a page. Its one caller is
// copyKit, after copyKit's `if (DRY_RUN)` return. A failure throws to copyKit, which reports it as a verify.
function copyKitDocs(tmp: string, staged: string, pages: readonly string[]): void {
  mkdirp(staged);
  for (const rel of pages) {
    const dest = join(tmp, ...rel.split("/"));
    mkdirp(dirname(dest));
    cpSync(join(GRUGOPS_SRC, ...rel.split("/")), dest, { dereference: true, errorOnExist: true, force: false });
  }
}

// shippedSameContent: whether the docs entry at `dir` holds exactly the shipped pages under `entry`, byte for byte
// (plan 43-06): the --update test of "identical, so no backup" (D-09) for a docs entry, which dirsSameContent cannot
// answer against the source folder because that folder also holds checkout-only paths. The same file list as
// dirsSameContent (treeFiles) and the same fail-safe-to-differs rule: any read error, a link or a special file, or a
// set mismatch answers false.
function shippedSameContent(dir: string, entry: string, pages: readonly string[]): boolean {
  try {
    if (!existsSync(dir)) return false;
    const have = treeFiles(dir, "").sort();
    const want = pages.map((p) => p.slice(entry.length + 1)).sort();
    if (have.length !== want.length) return false;
    for (let i = 0; i < have.length; i++) {
      if (have[i] !== want[i]) return false;
      if (!sameContent(join(dir, have[i]), join(GRUGOPS_SRC, entry, ...want[i].split("/")))) return false;
    }
    return true;
  } catch {
    return false; // fail-safe-to-differs: never declare identical on an error
  }
}

// kindAtKitEntry: what is at a kit entry itself (lstat, a link not followed), or null when nothing is.
function kindAtKitEntry(at: string): string | null {
  try {
    const st = lstatSync(at);
    if (st.isSymbolicLink()) return "symbolic link";
    if (st.isDirectory()) return "directory";
    if (st.isFile()) return "regular file";
    return "special file";
  } catch (e) {
    if (errCode(e) === "ENOENT") return null;
    throw e;
  }
}

// writeKitHomeRecord: write `<GRUGOPS_HOME>/.grugops-kit.json` after copyKit (plans 33.1-37, 43-06). It holds a kit
// entry for each entry now in place (`inPlace`), the previous `ok` record's kit entry for each entry this run left
// as it was (`untouched`) while owns still answers owned for it, every backup entry of that record that still holds
// (owns), and the backups this run made (`made`). The binding is the kit home's real path, read now that the kit
// home exists. An absent record is created with an exclusive create; an `ok` or `unbound` one is rewritten only
// after readForWrite shows a regular file there. A record that is not install's (`unreadable`) is never written
// over: it is left as it is and a verify says why, and this run's backups then stay unrecorded (prune never removes
// them; remove them by hand).
function writeKitHomeRecord(
  previous: ReturnType<typeof readKitHomeRecord>,
  made: readonly BackupEntry[],
  inPlace: readonly string[],
  untouched: readonly string[],
): void {
  const path = join(GRUGOPS_HOME, KIT_HOME_RECORD_REL);
  if (previous.state === "unreadable") {
    verify(
      `${path}: ${previous.why}. It is not install's kit-home record, so it was left as it is and this run was not ` +
        `recorded there${made.length === 0 ? "" : ` (the backup(s) ${made.map((m) => join(GRUGOPS_HOME, m.path)).join(", ")} are unrecorded; remove them by hand when you no longer need them)`}.`,
    );
    return;
  }
  const here = realTargetPath(GRUGOPS_HOME);
  if (here === null) {
    verify(`${path}: the real path of ${GRUGOPS_HOME} could not be read, so the kit-home record was not written.`);
    return;
  }
  const entries: (BackupEntry | { readonly path: string; readonly kind: "kit" })[] = [];
  for (const entry of KIT_ENTRY_PATHS) {
    if (inPlace.includes(entry)) entries.push({ path: entry, kind: "kit" });
    else if (previous.state === "ok" && untouched.includes(entry) && owns(previous.ledger, GRUGOPS_HOME, entry, "kit").owned) {
      entries.push({ path: entry, kind: "kit" });
    }
  }
  if (previous.state === "ok") {
    for (const e of previous.ledger.entries) {
      if (e.kind !== "backup") continue;
      if (made.some((m) => m.path === e.path)) continue;
      if (owns(previous.ledger, GRUGOPS_HOME, e.path, "backup").owned) entries.push(e);
    }
  }
  entries.push(...made);
  const text = JSON.stringify({ grugopsHome: here, ledger: ledgerJson(entries) }, null, 2) + "\n";
  const gate = readForWrite(GRUGOPS_HOME, path);
  if (gate.state === "blocked" || (gate.state === "ok") !== (previous.state !== "absent")) {
    verify(`${path}: ${gate.state === "blocked" ? gate.reason : "it changed while install ran"}, so the kit-home record was not written.`);
    return;
  }
  try {
    writeFileSync(path, text, { flag: gate.state === "create" ? "wx" : "w" });
  } catch (e) {
    verify(`${path} could not be written (${errCode(e)}), so the kit-home record was not written.`);
  }
}

// ---------------------------------------------------------------------------
// THE INSTALL-TIME ADAPTER RENDER, CONTINUED. Its constants — the twin list, the kit sources, the
// mirror's module-type declaration and the resolution probe — are declared ABOVE THE DOCTOR, with
// the rationale for that placement beside them. Everything from here down is types and the hoisted
// function itself, neither of which a `--check` run can reach too early.
// ---------------------------------------------------------------------------

// The announced resolution, as this side reads it back off the probe's one line: the member count,
// how many members an override set, the sorted distinct aliases the run emitted, and `byAdapter`,
// the alias the generator resolved for EACH adapter, keyed by adapter name (the rendered file name
// without `.md`; plan 34-19 grammar, D-24). The map is what the agents loop compares every adapter's
// bytes with, member by member; the count is what the role-count check holds to the derived listing.
//
// `effort` is the EFFORT dial's announcement, read the same way (plan 34-15, D-20, WR-03): the
// member count, the override count, the sorted distinct levels the run emitted, `inherit` included
// (an adapter whose level is `inherit` carries no `effort:` line at all), and the per-adapter level
// map.
interface AnnouncedAssignment {
  readonly roles: number;
  readonly overrides: number;
  readonly aliases: string[];
  readonly byAdapter: Readonly<Record<string, string>>;
  readonly effort: {
    readonly roles: number;
    readonly overrides: number;
    readonly levels: string[];
    readonly byAdapter: Readonly<Record<string, string>>;
  };
}

// One dial's announcement after the installer's shape check: the four fields both dials carry, with
// the dial's list under one name.
interface AnnouncedDial {
  readonly roles: number;
  readonly overrides: number;
  readonly list: string[];
  readonly byAdapter: Readonly<Record<string, string>>;
}

// announcementShape: THE ONE SHAPE CHECK both dials' announcements pass (plan 34-20, IN-07, RC-1).
// The mirrored module's validator already refuses a malformed payload by name; this is the
// installer's own floor on what it reads back off the probe, so that nothing it trusts later (the
// counts, the list, the per-adapter map) is used before its type is known. The checks are the same
// for both dials: both counts non-negative integers (`isCount`), the list an array of strings, and
// `byAdapter` a non-null, non-array object whose values are strings. The list's KEY is the only
// per-dial difference (`aliases` or `levels`), and one sentence pattern names which announcement
// failed. Until this plan the model arm checked `typeof` and the effort arm `isCount`, so one dial
// accepted a count the other refused.
//
// Its words are chosen INSIDE the function, for the temporal-dead-zone reason oneAnnouncement gives.
function announcementShape(
  value: unknown,
  dial: "model" | "effort",
): { readonly ok: true; readonly value: AnnouncedDial } | { readonly ok: false; readonly problem: string } {
  const resolution = dial === "model" ? "the announced resolution" : "the announced effort resolution";
  const listKey = dial === "model" ? "aliases" : "levels";
  const v = (value ?? {}) as Record<string, unknown>;
  const list = v[listKey];
  const map = v.byAdapter;
  if (
    !isCount(v.roles) ||
    !isCount(v.overrides) ||
    !Array.isArray(list) ||
    list.some((x) => typeof x !== "string") ||
    map === null ||
    typeof map !== "object" ||
    Array.isArray(map) ||
    Object.values(map as object).some((x) => typeof x !== "string")
  ) {
    return {
      ok: false,
      problem:
        `${resolution} did not carry the declared shape (two non-negative integer counts, a list ` +
        `of strings under "${listKey}" and a map of strings under "byAdapter")`,
    };
  }
  return {
    ok: true,
    value: {
      roles: v.roles as number,
      overrides: v.overrides as number,
      list: list as string[],
      byAdapter: map as Record<string, string>,
    },
  };
}

// oneAnnouncement: the ONE reading of a dial's result list off the probe's line (plan 34-15, RC-1).
// Three named conditions, the same for both dials: the list is missing; it does not hold exactly
// one announcement (zero means the run announced nothing; two or more is a stream carrying two
// announcements, which is ambiguous rather than agreeable; neither is a default); or the one
// announcement was refused by name by the mirrored module that owns the grammar. The shape of the
// accepted value is the caller's to check, because the two dials carry different members.
//
// The words each refusal names the announcement by are chosen INSIDE the function, not held in
// module constants: the --check doctor reaches the render helper from a line above this
// declaration, and a module `const` read from there is in its temporal dead zone (a hoisted
// function is not). The model arm's sentences are the ones this installer has always printed; the
// effort arm's name the effort announcement, so a reader can tell which of the two was unreadable.
function oneAnnouncement(
  list: unknown,
  dial: "model" | "effort",
): { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly problem: string } {
  const words =
    dial === "model"
      ? {
          results: "results",
          announcements: "resolved-assignment announcement(s)",
          resolution: "the announced resolution",
        }
      : {
          results: "effort results",
          announcements: "resolved-effort-assignment announcement(s)",
          resolution: "the announced effort resolution",
        };
  if (!Array.isArray(list)) {
    return { ok: false, problem: `the reader's answer did not carry a list of ${words.results}` };
  }
  if (list.length !== 1) {
    return {
      ok: false,
      problem:
        `the generator's output carried ${list.length} ${words.announcements} ` +
        "where exactly one was required",
    };
  }
  const one = (list[0] ?? {}) as { ok?: unknown; value?: unknown; reason?: unknown };
  if (one.ok !== true) {
    return {
      ok: false,
      problem: `${words.resolution} was refused by name — ${String(one.reason ?? "no reason given")}`,
    };
  }
  return { ok: true, value: one.value ?? {} };
}

// A non-negative integer: the declared type of an announced count.
function isCount(n: unknown): boolean {
  return typeof n === "number" && Number.isInteger(n) && n >= 0;
}

// What a completed render produced. `dir` is the mirror root and is valid ONLY inside the callback;
// `files` are the adapter names read back out of the mirror's own output directory (derived, never
// listed); `stdout` is the generator's own announcement text, kept for verbatim relay; `configPath`
// is the REAL target file the mirror was given, or null when the target carries none; `assignment`
// is the resolution the generator announced, read back through the module that owns that grammar.
interface MirrorRender {
  readonly dir: string;
  readonly files: string[];
  readonly stdout: string;
  readonly configPath: string | null;
  readonly assignment: AnnouncedAssignment;
}

// A discriminated result that NEVER throws. A failure carries one reason string, already worded for
// the finding channel, so every caller reports the same sentence rather than re-authoring it.
type MirrorResult =
  | { readonly ok: true; readonly value: MirrorRender }
  | { readonly ok: false; readonly reason: string };

// renderAdaptersInMirror: build the mirror, run the generator in it, and hand the result to `use`.
//
// A HOISTED DECLARATION, NOT A CONST ARROW, and it takes ONE argument — a callback. Both are
// deliberate. The declaration form means the install run below and any later caller reach it without
// a temporal-dead-zone hazard, wherever they sit in the file. The callback means the mirror
// directory lives EXACTLY as long as the block that reads it: `use` is invoked inside this
// function's own `try`, the `finally` removes the tree on every path out including a throw, and no
// directory handle can escape to be read after cleanup.
function renderAdaptersInMirror(use: (result: MirrorResult) => void): void {
  // 1. The twins, checked BEFORE anything is created. An absent twin is the partial-checkout shape,
  //    and it is reported as the ABSENCE OF A VERDICT rather than as a clean one — the same
  //    unreadable-versus-empty distinction install/kit-source.ts draws for its own derivations.
  const missingTwins = GENERATOR_TWINS.filter(
    (rel) => !existsSync(join(GRUGOPS_SRC, ...rel.split("/"))),
  );
  if (missingTwins.length > 0) {
    use({
      ok: false,
      reason:
        `the adapter render could not start: ${missingTwins.length} of ${GENERATOR_TWINS.length} ` +
        `compiled generator file(s) are absent from ${SOURCE_NAME} — ` +
        `${missingTwins.join(", ")}. NO VERDICT on this target's adapters was produced, which is a ` +
        `different fact from a clean one: the render was never able to run, so what these adapters ` +
        `should contain is unknown rather than known to be unchanged. Re-run the installer from ` +
        `${COMPLETE_SOURCE}, or run the kit's build there so the committed .js twins exist.`,
    });
    return;
  }

  // 1b. THE TEMP ROOT ITSELF. `mkdtempSync` is the first thing that can fail and the one thing the
  //     `finally` below cannot clean up after, because there is no directory yet. A throw here used
  //     to be uncaught: the process died at exit 1 with a raw stack, AFTER the kit and skills
  //     classes had already written and BEFORE the state seed and the marker, and printed no banner
  //     at all. Found by an independent review of this phase's diff and reproduced with TMPDIR
  //     pointing at an absent path.
  let dir: string;
  try {
    dir = mkdtempSync(join(tmpdir(), "grugops-install-render-"));
  } catch (e) {
    use({
      ok: false,
      reason:
        `the adapter render could not start: no temporary directory could be created under ` +
        `${tmpdir()} (${e instanceof Error ? e.message : String(e)}), so the render had nowhere to ` +
        `run. NO VERDICT on this target's adapters was produced. Make the system temporary ` +
        `directory writable — or point TMPDIR at one that is — and re-run.`,
    });
    return;
  }
  try {
    // 2. The mirror layout. Only these directories are created here; agent-factory/roles and
    //    agent-factory/packaging arrive through cpSync below, and no agent-factory/config path is
    //    ever built inside the mirror (D-06).
    //
    //    AND THE WHOLE OF IT IS GUARDED, BECAUSE THE PRE-CHECK ABOVE DOES NOT COVER IT. That check
    //    asks about the compiled twins and says NOTHING about the two kit-source trees — so a
    //    checkout missing agent-factory/roles passes it and then makes `cpSync` throw. Uncaught,
    //    that was a stack trace at exit 1 with no banner: exactly the partial checkout the pre-check
    //    exists for, arriving through the door it does not watch. The absent input is named here
    //    rather than crashed on. (Found by an independent review of this phase's diff.)
    try {
      mkdirSync(join(dir, "scripts"), { recursive: true });
      // install/ holds the host registry twin (plan 47-07); the generator imports it as ../install/.
      mkdirSync(join(dir, "install"), { recursive: true });
      mkdirSync(join(dir, ".claude", "agents"), { recursive: true });
      writeFileSync(join(dir, "package.json"), MIRROR_PACKAGE_JSON);
      for (const rel of GENERATOR_TWINS) {
        cpSync(join(GRUGOPS_SRC, ...rel.split("/")), join(dir, ...rel.split("/")));
      }
      for (const rel of GENERATOR_KIT_SOURCES) {
        // The filter (it copies everything) keeps cpSync on Node's JS directory walk: see the W50-T005 comment at
        // copyKit. Here the path that can hold a letter outside ASCII is the temporary folder. Without the filter, on
        // windows-latest (run 51625829022) and with a temporary folder named tmp-é-ñ, the generator could not read
        // agent-factory/roles in this mirror and no adapter was installed (Phase 50, review WR-01).
        cpSync(join(GRUGOPS_SRC, ...rel.split("/")), join(dir, ...rel.split("/")), {
          recursive: true,
          filter: () => true,
        });
      }
      // The reader probe, beside the twins so its relative import of ./model-tiers.js resolves the
      // same way the generator's own imports do.
      writeFileSync(join(dir, "scripts", RESOLUTION_PROBE_REL), RESOLUTION_PROBE_SOURCE);
    } catch (e) {
      use({
        ok: false,
        reason:
          `the adapter render could not start: the render mirror could not be built from ` +
          `${SOURCE_NAME} (${e instanceof Error ? e.message : String(e)}). The ${GENERATOR_TWINS.length} ` +
          `compiled generator file(s) were all present, so this is a different condition from the ` +
          `absent-twin one: the inputs the generator READS — ${GENERATOR_KIT_SOURCES.join(", ")} — ` +
          `or the mirror's own layout could not be assembled. NO VERDICT on this target's adapters ` +
          `was produced. Re-run the installer from ${COMPLETE_SOURCE}.`,
      });
      return;
    }

    // 3. THE ONE NEW INPUT (D-05, D-06). The target's own configuration file, copied WHOLESALE and
    //    only when it already exists. Nothing is ever read out of it on this side and joined onto a
    //    path (T-29.2-03): the file crosses the boundary as bytes, and only the generator reads
    //    values from it. When the file is absent the generator takes its own zero-config path, which
    //    is the same answer the seed written later in this run would give, since the seed carries no
    //    `models` key — so a fresh install has no non-inherit answer to miss (D-05).
    //
    //    AND THE COPY IS GUARDED, BECAUSE existsSync ANSWERS A DIFFERENT QUESTION THAN THE ONE THE
    //    COPY ASKS. `existsSync` says a path resolves; it does not say the path is a readable file.
    //    A `.grugops/factory.config.json` that is a DIRECTORY (or a file this process cannot read)
    //    passes it and makes `copyFileSync` throw — and an uncaught throw here is a stack trace at
    //    exit 1 with no other install class completed, which is exactly the crash-where-a-finding-
    //    belongs shape the twins pre-check above was added to delete. Reproduced against the
    //    committed build before this guard existed, on both the install and the --check path.
    //
    //    DC-3 (plan 33.1-26): the configuration is read through readUserFile and the mirror copy is
    //    written from those bytes. A copy call would reopen the path by name, and on a FIFO it
    //    blocks. A path that is not a readable regular file within the bound gets the same refusal.
    //
    //    WHICH configuration is renderConfigInput's answer, the one authority (red-team B3 of plan
    //    33.1-31): the target's .grugops/factory.config.json, or, in a --migrate run over an old layout,
    //    the legacy configuration that run carries forward there. The real run and the DRY_RUN preview
    //    ask it at the same point (before the pre-steps move anything), so they render the same bytes.
    const renderConfig = renderConfigInput();
    const targetConfig = renderConfig.label;
    let configPath: string | null = null;
    const configRead = renderConfig.read;
    if (configRead.state !== "absent") {
      try {
        if (configRead.state !== "ok") throw new Error(`it ${unreadState(configRead)}`);
        mkdirSync(join(dir, ".grugops"), { recursive: true });
        writeFileSync(join(dir, ".grugops", "factory.config.json"), configRead.bytes);
      } catch (e) {
        use({
          ok: false,
          reason:
            `the adapter render could not start: the model configuration at ${targetConfig} exists ` +
            `but could not be read as a file (${e instanceof Error ? e.message : String(e)}). This ` +
            `is not the same fact as an absent configuration, which resolves every role to the ` +
            `generator's zero-config answer — this path resolves to something, so what it means is ` +
            `unknown rather than known to be nothing, and reading it as absent would silently ` +
            `install a resolution the file was never asked about. Make that path a readable JSON ` +
            `file, or remove it, and re-run.`,
        });
        return;
      }
      configPath = targetConfig;
    }

    // 4. The spawn. `process.execPath` rather than a bare launcher name, so there is no PATH or
    //    PATHEXT lookup and the interpreter is the one already running (T-29.2-01). NEVER a `shell`
    //    option, and no target-derived string appears in argv.
    //
    //    THE CHILD ENVIRONMENT IS INHERITED, AND THAT IS A STATEMENT ABOUT TODAY. The generator
    //    reads NO resolution-affecting environment variable: its ROOT and OUT_DIR are fixed literals
    //    resolved against its own location inside the mirror, and its configuration comes from the
    //    file copied in above. If one is ever added, it MUST be deleted from the child environment
    //    BY NAME here — the rule scripts/adapters-freshness.ts already applies to its own CHECK_ROOT
    //    override, and for the same reason: an inherited override would silently point the render at
    //    a different resolution than the one this run is reporting.
    const child = spawnSync(process.execPath, [join(dir, "scripts", "generate-role-adapters.js")], {
      encoding: "utf8",
      env: process.env,
    });

    // 5. Fail-closed. A non-zero status, or a spawn that produced no status at all, installs
    //    nothing. The generator's OWN message is relayed verbatim — it already names the role, the
    //    offending value and the legal set (D-03), and re-authoring that sentence here would be a
    //    second refusal grammar drifting away from the first.
    if (child.status !== 0) {
      const detail = `${child.stderr ?? ""}${child.stdout ?? ""}`.trim();
      use({
        ok: false,
        reason:
          `the adapter render did not complete: the mirrored generator exited ` +
          `${child.status === null ? "without a status" : String(child.status)}` +
          `${child.error ? ` (${child.error.message})` : ""}. Its own message follows verbatim:\n` +
          `${detail === "" ? "  (the generator produced no output)" : detail}`,
      });
      return;
    }

    // 6. The rendered set, DERIVED by reading the mirror's own output directory. An unreadable
    //    directory is its own condition with its own remedy, never folded into the branch above.
    let files: string[];
    try {
      files = readdirSync(join(dir, ".claude", "agents"))
        .filter((name) => name.endsWith(".md"))
        .sort();
    } catch (e) {
      use({
        ok: false,
        reason:
          `the adapter render ran cleanly but its output directory could not be read ` +
          `(${e instanceof Error ? e.message : String(e)}), so the rendered set is unknown. This is ` +
          `not the same fact as an empty render: nothing was read, so nothing is known. No adapter ` +
          `was installed. Check that the system temporary directory is writable and re-run.`,
      });
      return;
    }

    // 7. The announced resolution, read back through the module that owns the grammar. THREE
    //    DIFFERENT CONDITIONS, THREE DIFFERENT REMEDIES, each named: the probe could not run; it
    //    ran but did not print exactly one readable line; or it read something other than exactly
    //    one well-formed announcement.
    const generatorStdout = child.stdout ?? "";
    const probe = spawnSync(process.execPath, [join(dir, "scripts", RESOLUTION_PROBE_REL)], {
      encoding: "utf8",
      env: process.env,
      input: generatorStdout,
    });
    if (probe.status !== 0) {
      use({
        ok: false,
        reason:
          `the adapter render completed but the resolution could not be read back: the reader ` +
          `exited ${probe.status === null ? "without a status" : String(probe.status)}` +
          `${probe.error ? ` (${probe.error.message})` : ""}. Without it this run cannot cross-check ` +
          `what the generator announced against what it produced, and installing over an unchecked ` +
          `resolution would be installing a set it cannot vouch for. Its message follows:\n` +
          `${(probe.stderr ?? "").trim() || "  (the reader produced no output)"}`,
      });
      return;
    }
    const probeLines = (probe.stdout ?? "").split("\n").filter((l) => l.trim() !== "");
    if (probeLines.length !== 1) {
      use({
        ok: false,
        reason:
          `the adapter render completed but the resolution reader printed ${probeLines.length} ` +
          `line(s) where exactly one was required, so its answer cannot be read. No adapter was ` +
          `installed. Re-run the installer from ${COMPLETE_SOURCE}.`,
      });
      return;
    }
    let announced: AnnouncedAssignment | null = null;
    let announceProblem = "";
    try {
      const parsed = JSON.parse(probeLines[0]) as { results?: unknown; effortResults?: unknown };
      // BOTH DIALS THROUGH ONE CODE PATH, SHAPE INCLUDED (plan 34-15, plan 34-20, RC-1, IN-07). The
      // three named conditions — not a list, not exactly one announcement, refused by name — are
      // asked by ONE helper about each dial's list, and the accepted value's shape (counts, list,
      // per-adapter map) by ONE more, so the effort arm cannot drift from the model arm. The dial's
      // name is the only argument that differs.
      const model = oneAnnouncement(parsed.results, "model");
      const effort = oneAnnouncement(parsed.effortResults, "effort");
      if (!model.ok) {
        announceProblem = model.problem;
      } else if (!effort.ok) {
        announceProblem = effort.problem;
      } else {
        const m = announcementShape(model.value, "model");
        const e = announcementShape(effort.value, "effort");
        if (!m.ok) {
          announceProblem = m.problem;
        } else if (!e.ok) {
          announceProblem = e.problem;
        } else {
          announced = {
            roles: m.value.roles,
            overrides: m.value.overrides,
            aliases: m.value.list,
            byAdapter: m.value.byAdapter,
            effort: {
              roles: e.value.roles,
              overrides: e.value.overrides,
              levels: e.value.list,
              byAdapter: e.value.byAdapter,
            },
          };
        }
      }
    } catch (e) {
      announceProblem = `the reader's answer is not parseable JSON (${e instanceof Error ? e.message : String(e)})`;
    }
    if (announced === null) {
      use({
        ok: false,
        reason:
          `the adapter render completed but this run cannot read what it resolved: ` +
          `${announceProblem}. An unreadable announcement is not an agreement — reading silence as ` +
          `consent is exactly the failure the announcement exists to prevent — so no adapter was ` +
          `installed and every pre-existing target adapter was left as it was.`,
      });
      return;
    }

    use({
      ok: true,
      value: { dir, files, stdout: generatorStdout, configPath, assignment: announced },
    });
  } finally {
    // The installer has many exit paths and registers no exit handler, so cleanup is a `finally`
    // around the whole body rather than a process-level hook. `maxRetries` covers a Windows host
    // where a just-closed child still holds a handle for a moment (T-29.2-05).
    //
    // AND A CLEANUP FAILURE CANNOT AUTHOR THE RUN'S VERDICT (plan 29.2-05, WR-03). `rmSync` THROWS
    // after its retries on EBUSY / EPERM / ENOTEMPTY — documented Node behaviour, and the exact
    // shape a Windows antivirus or indexer produces over a just-written temp tree, which this phase
    // records as `UNKNOWN - verify`. Unguarded, that throw escaped this helper: on the install path
    // AFTER all seventeen adapters had been written and BEFORE seedState() / writeMarker(), so the
    // process died at exit 1 with a raw stack, no closing banner, and a target holding adapters and
    // no marker; on the `--check` path it killed the doctor mid-verdict. That is the
    // crash-where-a-finding-belongs shape R1 and F-D were already fixed for, sitting one line after
    // them.
    //
    // WHY `report` AND NOT `verify()` — DECIDED HERE RATHER THAN LEFT IMPLICIT, because the review
    // asked for the choice and not for a default. `verify()` increments VERIFY_FINDINGS, which
    // drives `process.exitCode = 3`, and exit 3 in this installer means an install CLASS was refused
    // and a human must resolve it (D-03). A temp directory the operating system would not release is
    // housekeeping on a run that already completed its work; making it exit 3 would tell every
    // downstream consumer that an install class failed when none did, and would give one exit code
    // two meanings. So it takes its OWN label — `cleanup` — and the line cannot be read as a
    // findings-tier verdict it deliberately is not.
    try {
      rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
    } catch (e) {
      report(
        "cleanup",
        `the render mirror at ${dir} could not be removed ` +
          `(${e instanceof Error ? e.message : String(e)}). It holds no target data, it changes ` +
          `nothing this run reported, and it can be deleted by hand.`,
      );
    }
  }
}

// The frontmatter key a rendered adapter carries its resolved alias on, and the key it carries its
// effort level on. Whole-line PREFIX tests, matching how the generator emits them (`model: ` then
// the alias, and `effort: ` then the level, each on its own line).
const RENDERED_MODEL_KEY = "model: ";
const RENDERED_EFFORT_KEY = "effort: ";

// The level an adapter carrying NO `effort:` line is installed at. The generator writes no line for
// `inherit` (scripts/generate-role-adapters.ts writes `effort:` "only when it is not `inherit`"),
// and that is the level its announcement gives such an adapter in its per-adapter map. Reading zero
// lines as this word is what makes the level read off each text comparable with the announced level
// for that adapter. It is the one effort level this installer spells, and it spells it only to read
// an absence.
const ABSENT_EFFORT_LEVEL = "inherit";

// readRenderedKeyLines: THE ONE LINE READER over a rendered adapter's text (plan 34-15, RC-1). Every
// line beginning with `key`. Both dials are read through it, over the same bytes, so the model arm
// and the effort arm cannot come to two different readings of one file.
function readRenderedKeyLines(text: string, key: string): string[] {
  return text.split("\n").filter((line) => line.startsWith(key));
}

// readRenderedDials: the alias and the effort level one text of a rendered adapter carries, or
// every named refusal (it replaces readRenderedAlias, which read the model dial alone).
//
// WHAT BOUNDS ITS INPUT, stated because the answer is not obvious from the signature. It is asked
// about exactly TWO texts of an AGENT adapter this run just rendered, both held in memory before any
// write: the RENDER (the bytes the generator wrote into the mirror, `which` = "rendered") and the
// TEXT ABOUT TO BE WRITTEN (the transformed text the plan entry carries, `which` = "written"). It is
// never asked about a skill file, a file already in the target, or arbitrary markdown. The floors
// below hold on BOTH texts (plan 34-20, D-22), and each refusal says which text it read.
//
// ITS VALUES DECIDE REFUSALS (plan 34-20, D-24). The agents loop compares the alias and the level
// each text carries with the value the generator announced for that adapter (`byAdapter`), through
// `dialDisagreements`; any difference refuses the whole adapter class. So a value this reader got
// wrong is not printed and passed: it is refused, because the announcement is an expectation built
// from the generator's own resolution, independent of the bytes. Each dial's line-count floor is
// decided here, before any value is compared:
//   - model: exactly one `model:` line. Zero or two-or-more is a different defect from a wrong
//     value, with a different remedy, and taking "the first match" would hide both.
//   - effort: zero lines (the `inherit` level) or one. Two or more is refused by name for the same
//     reason. The floors differ by design: the generator writes no `effort:` line for `inherit`
//     and always writes one `model:` line, so zero is a value on one dial and a defect on the other.
type RenderedDialsResult =
  | { readonly ok: true; readonly alias: string; readonly effort: string }
  | { readonly ok: false; readonly reasons: string[] };

function readRenderedDials(text: string, label: string, which: "rendered" | "written"): RenderedDialsResult {
  const reasons: string[] = [];
  // Which text the refusal names: the render, or the text about to be written. Spelled inside the
  // function for the temporal-dead-zone reason oneAnnouncement gives.
  const carrying = which === "rendered" ? `${label} was rendered carrying` : `${label} would be written carrying`;
  const models = readRenderedKeyLines(text, RENDERED_MODEL_KEY);
  if (models.length !== 1) {
    reasons.push(
      `${carrying} ${models.length} line(s) beginning "${RENDERED_MODEL_KEY}" ` +
        `where exactly one was required, so the model this adapter would be installed with cannot ` +
        `be stated. Zero and two are different defects from a wrong value and neither is read as ` +
        `the other; reporting the first match would hide both.`,
    );
  }
  const efforts = readRenderedKeyLines(text, RENDERED_EFFORT_KEY);
  if (efforts.length > 1) {
    reasons.push(
      `${carrying} ${efforts.length} line(s) beginning "${RENDERED_EFFORT_KEY}" ` +
        `where at most one was allowed, so the effort level this adapter would be installed with ` +
        `cannot be stated. No line is the ${ABSENT_EFFORT_LEVEL} level and one line names a level; ` +
        `two or more is neither, and reporting the first match would hide it.`,
    );
  }
  if (reasons.length > 0) return { ok: false, reasons };
  return {
    ok: true,
    alias: models[0].slice(RENDERED_MODEL_KEY.length),
    effort: efforts.length === 0 ? ABSENT_EFFORT_LEVEL : efforts[0].slice(RENDERED_EFFORT_KEY.length),
  };
}

// dialDisagreements: THE ONE PER-MEMBER COMPARISON (plan 34-20, D-22, D-24, RC-1). For one adapter,
// for BOTH dials, the value each of its two texts carries is compared with the value the generator
// announced for that adapter in its per-adapter map. Every difference is a named sentence: the
// adapter, the dial, which text, that text's value and the announced value.
//
// WHAT EACH COMPARISON CATCHES:
//   - the RENDERED value against the announced value: the generator rendered something other than
//     what it announced it resolved (case B — a dropped `effort:` line, or one adapter written with
//     another alias, even when the distinct set of values is unchanged);
//   - the WRITTEN value against the announced value: the install-time transform changed a line
//     between the render and the write (case A — for example a line placed inside the kit-slot
//     sentinels, which transformAdapter drops).
// A DIRECT rendered-versus-written comparison (D-22) is subsumed: if both texts equal the announced
// value they equal each other, and if they differ, at least one of them differs from the announced
// value and is named here.
//
// An adapter the announced map has NO entry for is refused by name on that dial: absence is not
// agreement. With the role-count check (the map's size equals the derived listing's size, through
// the mirrored validator's agreement rule) this makes the map's key set exactly the rendered names.
function dialDisagreements(
  label: string,
  name: string,
  texts: ReadonlyArray<{ readonly which: "rendered" | "written"; readonly alias: string; readonly effort: string }>,
  announced: AnnouncedAssignment,
): string[] {
  const found: string[] = [];
  for (const [dial, key, map] of [
    ["model", "alias", announced.byAdapter],
    ["effort", "effort", announced.effort.byAdapter],
  ] as const) {
    if (!Object.prototype.hasOwnProperty.call(map, name)) {
      found.push(
        `${label}: the render announced no ${dial} entry for the adapter ${name}, so the ${dial} it ` +
          `would be installed with cannot be checked against the generator's own resolution. An ` +
          `adapter missing from the announced map is not read as agreement.`,
      );
      continue;
    }
    const said = map[name];
    for (const t of texts) {
      if (t[key] === said) continue;
      found.push(
        t.which === "rendered"
          ? `${label}: the rendered text carries ${dial} "${t[key]}", while the generator announced ` +
              `${dial} "${said}" for the adapter ${name}. The generator rendered something other than ` +
              `what it announced it resolved.`
          : `${label}: the text about to be written carries ${dial} "${t[key]}", while the generator ` +
              `announced ${dial} "${said}" for the adapter ${name}. The install-time transform changed ` +
              `it between the render and the write.`,
      );
    }
  }
  return found;
}

// What the transform below produced: the FINAL text a materialized file would carry, and how many
// generator banner lines it recognised on the way.
interface AdapterTransform {
  readonly text: string;
  readonly banners: number;
}

// transformAdapter: the PURE half of materialization. Takes a source file's text and the kit root
// its KIT= line names, and returns the final text plus the recognised banner count. It writes
// nothing, reads nothing off disk and depends on nothing but its two arguments, which is what lets
// THREE callers share one authority: the writer below (the skills plan), the agents loop's pre-write
// banner floor, and the --check doctor's like-for-like staleness comparison.
//
// THE KIT ROOT IS A PARAMETER (plan 34.1-50, D-38, review WR-24). The two install callers pass
// KIT_ROOT, install's own kit root, the one the marker it writes records. The doctor passes
// DOCTOR_KIT_ROOT, the recorded kit root its printed commands state: it compares the target's
// adapters with what the printed re-install would write. It used to read KIT_ROOT itself, so under a
// plain --check on an install with another kit home every adapter read as stale (a FAIL under
// --strict) and the printed re-install, which writes the recorded kit root, could not clear it. The
// WR-24 census in install/agents-record.test.ts names any function the doctor reaches that reads
// this run's kit home. A second implementation of this transform anywhere would be
// two grammars over the same bytes, which is the failure class this milestone exists to delete.
//
// ONE STATE MACHINE OVER BOTH SLOTS, whole-line equality throughout and never a pattern — the same
// test carriesSlot uses to ROUTE a file here, so routing and injection cannot disagree:
//   - a line equal to either open sentinel starts a buffered block; the matching close drops the
//     buffer; anything else inside is buffered;
//   - a line equal to the kit slot line injects the kit block above it and keeps the slot line;
//   - a line equal to the generator banner is REPLACED by the banner block, and counted;
//   - CR-01 (bounded removal): an UNTERMINATED block at end of file restores its buffered lines
//     verbatim, so no content is ever swallowed — the guarantee is "lose nothing", and it now
//     covers the second slot because there is only one loop to give it.
//
// THE TWO SLOTS ARE NOT SYMMETRIC, AND D-14's "handled like `KIT=`" OVERSTATES IT (plan 29.2-05,
// IN-01). The kit slot PRESERVES its anchor: `MAT_SLOT` is re-emitted after the injected block, so
// feeding this function's own output back through it yields the same text — T(T(x)) = T(x). The
// banner slot CONSUMES its anchor: `KIT_BANNER` is REPLACED by the `BAN_OPEN…BAN_CLOSE` block, and
// that block is stripped on re-entry with nothing left behind to re-trigger the injection. So a
// materialized file fed back through this transform yields ZERO banners, not one.
//
// AND HERE IS THE REACHABILITY BOUND THAT MAKES THAT HARMLESS TODAY, stated rather than left to be
// inferred from the absence of a bug report. Nothing feeds this function its own output: agent
// sources are always FRESH RENDERS from the mirror, the one slot-carrying skill source is KIT TEXT,
// and `--migrate` runs its pre-steps and then the ordinary install over those same two sources. The
// banner floor that counts on exactly one banner is asked only about freshly rendered agent bytes,
// for the same reason. This is a CORRECTED CLAIM, not a behaviour change: making the banner slot
// anchor-preserving would move rendered bytes in every target, and that is not what this comment is
// for.
function transformAdapter(srcText: string, kitRoot: string): AdapterTransform {
  const out: string[] = [];
  let close: string | null = null;
  let buf: string[] = [];
  let banners = 0;
  for (const line of srcText.split("\n")) {
    if (close === null && (line === MAT_OPEN || line === BAN_OPEN)) {
      close = line === MAT_OPEN ? MAT_CLOSE : BAN_CLOSE;
      buf = [];
      continue;
    }
    if (close !== null) {
      if (line === close) {
        close = null; // terminated block → drop the buffer
      } else {
        buf.push(line); // buffer until we know it terminates
      }
      continue;
    }
    if (line === MAT_SLOT) {
      out.push(MAT_OPEN);
      out.push(`KIT="${kitRoot}"`);
      out.push(MAT_CLOSE);
      out.push(line);
      continue;
    }
    if (line === KIT_BANNER) {
      out.push(BAN_OPEN);
      out.push(TARGET_BANNER);
      out.push(BAN_CLOSE);
      banners += 1;
      continue;
    }
    out.push(line);
  }
  // Unterminated open at EOF: the block never closed → restore what we buffered (lose nothing).
  if (close !== null && buf.length > 0) {
    for (const line of buf) out.push(line);
  }
  return { text: out.join("\n"), banners };
}

// ── THE KIT WRITE PLAN (plan 33.1-31, D-32, D-18) ─────────────────────────────────────────────────
//
// The kit (every grugops skill and every rendered adapter under the target) is written WHOLE OR NOT AT
// ALL. D-32's reason, in the human's words: it "would be risky if some kit files are updated and the
// ones that were edited are not". Before this plan the skills loop wrote first, and the adapters block
// could then refuse (a render refusal, the routing floor, an unreadable source directory, a link or a
// special file at a destination), leaving new skills beside old adapters.
//
// So the write is two-phase. buildKitPlan() (in the run section below) reads every kit source, renders
// the adapters, captures each final text IN MEMORY while the render mirror still exists, and asks
// kitDestDecision() about every destination. It writes, links, unlinks and creates nothing. Only when
// it refused nothing does executeKitPlan() write, from memory, in the old order: skills, then the
// resolution lines, then adapters. A refusal is a counted `verify`, and no kit file changes.
//
// THE RESIDUAL, STATED: a filesystem error in the write phase (a permission error on the twelfth
// adapter) can still leave a partly written kit. A true transaction needs a staging directory and a
// rename over existing files, the Windows EPERM class D-15 keeps out of 33.1. Such an error is a
// counted `verify` naming the file, and the next run's pre-flight sees what is there.
//
// One entry per kit destination:
//   materialize  `text` is the FINAL text (transformAdapter already applied): every rendered adapter
//                and every skill whose source carries the resolver slot line. `src` is the kit source
//                path an install made BEFORE the render linked this destination to (uninstall's
//                removeKitAdapters names the same path); under --migrate that link, and only that link,
//                is unlinked in the write phase (`unlinkFirst`).
//   copy / link  a skill without the slot line: `bytes`/`srcText` are the kit source's bytes, and
//                `src` is the path a --symlink install links it to.
//   missing      a skill directory whose SKILL.md is absent: reported `skipped`, as before.
interface KitEntry {
  readonly dest: string;
  readonly label: string;
  readonly kind: "materialize" | "copy" | "link" | "missing";
  readonly src: string;
  readonly text?: string;
  readonly bytes?: Buffer;
  readonly srcText?: string;
  readonly alias?: string;
  readonly unlinkFirst?: boolean;
  // The kit plan's answer for this destination (kitDestDecision, asked once by buildKitPlan). D-32's
  // pre-flight (kitPreflight, plan 33.1-32) reads it and asks no second per-path question: only an
  // entry the plan will REPLACE (`write` over an existing file, or `unlink` of install's own link)
  // can hold an edit a write would lose.
  readonly planned?: KitDecision;
}

// What may happen at one kit destination. ONE decision, asked by the plan before any write and asked
// again by the writer at the write (the plan's answer is not trusted across the gap):
//   refuse  a counted verify, nothing written (the plan refuses the whole kit on any of these);
//   skip    the destination already holds what install writes there, or the source is missing (`record`
//           null). `record` is set only for a CARRY (carriedKitRecord, plan 33.1-37 Task 4): the previous
//           ledger's kit-true entry for the path, which owns says the path still holds. An identical copy
//           with no such entry is `left`: it is not install's, nothing is recorded, uninstall leaves it;
//   unlink  install's own link at a materialize destination, removed just before the file is
//           written (Pitfall 1: never write through a live link);
//   write   `how` is readForWrite's answer: `create` (exclusive) or `ok` (rewrite the regular file).
type KitDecision =
  | { readonly act: "refuse"; readonly why: string }
  | { readonly act: "skip"; readonly verb: "skipped" | "left"; readonly line: string; readonly record: string | null }
  | { readonly act: "unlink" }
  | { readonly act: "write"; readonly how: "create" | "ok" };

// kitDestDecision: the one question about a kit destination. THE WRITE BOUND (plan 29.2-04, CR-01) is
// asked first for a materialize destination: a link, or a path that resolves outside the target
// through a linked directory, is refused before the destination is read, so `skipped (identical copy
// present)` is never printed about bytes outside the target. Then the destination is read through
// readForWrite (DC-3 / D-18: a FIFO, a directory, a hard link, an unreadable or too-large file, or a
// link or non-directory on the way is refused), and only then compared (D-11: build, compare, write).
//
// INSTALL'S OWN LINK IS REPLACED, ON EVERY RUN (red-team B1 of plan 33.1-31). A materialize
// destination that is exactly the link an install made before the render (isOwnLink: its readlink names
// THIS checkout's kit source path for that file, compared through the one spelling of a recorded path,
// the predicate uninstall uses) is install's content, and the kit write replaces it: it is unlinked in
// the write phase, just before its file is written,
// and only in a run whose plan refused nothing. Before, only a --migrate over an old layout did this,
// so a target whose --migrate refused (and wrote its marker) could never be completed by any run.
// ANY OTHER LINK IS REFUSED, NEVER UNLINKED: it may be the user's, or point into another checkout.
//
// THE LIMITS ARE ASKED HERE TOO (red-team borderlines (a) and (b) of plan 33.1-31): a destination
// over the platform path limits, or one this process cannot write (the nearest existing directory
// for a create, the file for a rewrite, the holding directory for an unlink), is refused in the
// plan. Before, each failed in the write phase, after other kit files had been written.
function kitDestDecision(e: KitEntry): KitDecision {
  const dest = e.dest;
  if (e.kind === "missing") return { act: "skip", verb: "skipped", line: `${e.label} (source missing: ${e.src})`, record: null };
  const tooLong = pathLimitProblem(dest);
  if (tooLong !== null) return { act: "refuse", why: `${e.label} — ${dest} ${tooLong}. Nothing was written.` };
  const writable = (how: "create" | "ok" | "unlink"): string | null => {
    const why = writeAccessProblem(dest, how);
    return why === null ? null : `${e.label} — ${dest} ${why}. It was left untouched and nothing was written.`;
  };
  if (e.kind === "materialize") {
    const final = e.text ?? "";
    if (isOwnLink(dest, e.src)) {
      // The unlink happens inside the target or not at all: a link or non-directory on the way would
      // carry the removal out of it (red-team of plan 33.1-26).
      const way = wayTo(TARGET, dest);
      if (way !== null) {
        const where = way === "absent" ? `${dest} could not be reached` : blockedAt(way, dest);
        return { act: "refuse", why: `${e.label} — install's own link ${where}. Nothing was unlinked.` };
      }
      const cannot = writable("unlink");
      return cannot === null ? { act: "unlink" } : { act: "refuse", why: cannot };
    }
    if (isSymlink(dest)) {
      return {
        act: "refuse",
        why:
          `${e.label} — ${dest} is a symbolic link that is not the one install makes (install's own link here ` +
          `points at ${e.src}). Install replaces only its own link, so this one was left in place, not followed ` +
          `and not unlinked, and nothing was written. Replace it with a regular file (or remove it) and re-run.`,
      };
    }
    const hazard = adapterDestHazard(dest);
    if (hazard !== null) return { act: "refuse", why: `${e.label} — ${hazard}` };
    const destRead = readForWrite(TARGET, dest);
    if (destRead.state === "blocked") {
      return { act: "refuse", why: `${e.label} — ${blockedAt(destRead, dest)}. It was left untouched and nothing was written.` };
    }
    if (destRead.state === "ok" && destRead.text === final) {
      // The destination holds exactly what install writes there. That identity is not a record (plan 33.1-37
      // Task 4): it keeps a record only as a carry, otherwise it is left.
      return identicalKitDest(e, "identical copy");
    }
    const cannot = writable(destRead.state);
    return cannot === null ? { act: "write", how: destRead.state } : { act: "refuse", why: cannot };
  }
  // copy / link: a --symlink install's own link to this exact source holds install's content. It, too, keeps
  // a record only as a carry (plan 33.1-37 Task 4): a link a user made to the same path is not install's.
  if (isOwnLink(dest, e.src)) return identicalKitDest(e, "symlink");
  const destRead = readForWrite(TARGET, dest);
  if (destRead.state === "blocked") {
    return { act: "refuse", why: `${e.label}: ${blockedAt(destRead, dest)}. It was left untouched and nothing was copied over it.` };
  }
  if (destRead.state === "ok" && destRead.text === e.srcText) return identicalKitDest(e, "identical copy");
  const cannot = writable(destRead.state);
  return cannot === null ? { act: "write", how: destRead.state } : { act: "refuse", why: cannot };
}

// identicalKitDest: the ONE answer for a kit destination that already holds what install writes there (both
// identical-copy branches of kitDestDecision and the --symlink own-link branch; plan 33.1-37 Task 4). A carry
// keeps the earlier record and is `skipped`; anything else is `left`, unrecorded, so uninstall leaves it.
function identicalKitDest(e: KitEntry, what: "identical copy" | "symlink"): KitDecision {
  const rel = targetRel(e.dest);
  const carried = rel === null ? null : carriedKitRecord(PREVIOUS_LEDGER, TARGET, rel);
  if (carried !== null) return { act: "skip", verb: "skipped", line: `${e.label} (${what} present)`, record: carried };
  return {
    act: "skip",
    verb: "left",
    line:
      `${e.label} (${what === "symlink" ? "the link install makes is already there" : "an identical copy is already there"}, ` +
      `but the install ledger has no record that install wrote it, so it is not recorded and uninstall will leave it)`,
    record: null,
  };
}

// materializeAdapter: lay one materialize entry down from its FINAL text (captured in memory by
// buildKitPlan; nothing here reads the render mirror, which is gone by now), writing ONLY when the
// final bytes differ from what the destination already holds (D-11). The write bound, the
// identical-skip and the preview are kitDestDecision's, asked again here at the write.
//
// OWNERSHIP (D-13, D-32). A target's `.claude/agents/grugops-*.md` files are KIT-OWNED DERIVED
// ARTIFACTS, and the configuration file is the one place to set a model. A differing one is rewritten
// on re-run and reported by name, but never silently: D-32's edited-file pre-flight (kitPreflight,
// plan 33.1-32) runs over the finished plan before any of this, and a file that no longer holds what
// install wrote is rewritten only after the human consented and it was backed up.
//
// `alias` is reporting-only (D-04): an agent adapter's line names the model it was rendered with; a
// skill carries none and its line is byte-unchanged. The alias never reaches the written bytes.
//
// THE PREVIEW IS TAKEN FROM THE SAME DECISION AS THE RUN (plan 29.2-05, WR-01): `would-materialize` is
// printed only where the real run would write.
function materializeAdapter(e: KitEntry): void {
  const suffix = e.alias === undefined ? `(KIT=${KIT_ROOT})` : `(KIT=${KIT_ROOT}, model=${e.alias})`;
  let d: KitDecision = kitDestDecision(e);
  if (d.act === "unlink" && e.unlinkFirst !== true) {
    // The plan did not mark this destination: what is there changed since the plan asked.
    verify(`${e.label} — ${e.dest} became a symbolic link after the kit plan was built. It was left in place and nothing was written.`);
    return;
  }
  if (d.act === "unlink") {
    // Pitfall 1, in the write phase (plan 33.1-31): install's own link is removed just before its file
    // is written, and only in a run whose plan refused nothing. unlinkSync removes the link itself,
    // whatever it points at; a failure is a counted verify, and `unlinked` is printed only when the
    // link is gone (red-team of plan 33.1-27).
    if (DRY_RUN) {
      // The preview names both halves of what the run would do, and does neither.
      report("would-unlink", `symlink adapter ${e.dest} (never write through a live symlink — Pitfall 1)`);
      report("would-materialize", `${e.label} ${suffix}`);
      return;
    }
    try {
      unlinkSync(e.dest);
    } catch (err) {
      verify(`symlink adapter ${e.dest} could not be unlinked (${errCode(err)}). It was left in place and nothing was written through it.`);
      return;
    }
    if (!gone(e.dest)) {
      verify(`symlink adapter ${e.dest} is still present after it was unlinked. Nothing was written through it; remove it by hand.`);
      return;
    }
    report("unlinked", `symlink adapter ${e.dest} (re-materialized as a real file — Pitfall 1)`);
    d = kitDestDecision(e);
  }
  if (d.act === "unlink") {
    verify(`${e.label} — ${e.dest} is still a symbolic link after it was unlinked. Nothing was written through it.`);
    return;
  }
  if (d.act === "refuse") {
    verify(d.why);
    return;
  }
  if (d.act === "skip") {
    if (d.record !== null) recordKitFile(e.dest, d.record);
    report(d.verb, d.line);
    return;
  }
  if (DRY_RUN) {
    report("would-materialize", `${e.label} ${suffix}`);
    return;
  }
  const final = e.text ?? "";
  if (writeTargetFile(e.dest, final, d.how, e.label)) {
    // What install wrote to this kit file, so uninstall removes it only while it holds it (plan 33.1-30).
    recordKitFile(e.dest, writtenFileRecord(e.dest, final));
    report("materialized", `${e.label} ${suffix}`);
  }
}

// copyKitFile: lay one copy/link entry (a skill without the slot line) down from the kit source bytes
// buildKitPlan read, D-30 symlink-with-copy-fallback under a non-copy INSTALL_MODE. What linkOrCopy
// did for the skills before plan 33.1-31, with the decision taken by kitDestDecision: a --symlink
// install's own link is skipped as install's; any other link, special file or non-directory on the way
// is refused; a new file is made with an exclusive create. Every outcome that leaves install's content
// at the destination is recorded as a kit-true file entry (`link:<src>` or `sha256:` of the source bytes).
function copyKitFile(e: KitEntry): void {
  const d = kitDestDecision(e);
  if (d.act === "refuse") {
    verify(d.why);
    return;
  }
  if (d.act === "skip") {
    if (d.record !== null) recordKitFile(e.dest, d.record);
    report(d.verb, d.line);
    return;
  }
  if (d.act === "unlink") {
    verify(`${e.label} — ${e.dest}: an unlink was asked for a file that is copied, not materialized. Nothing was written.`);
    return;
  }
  if (DRY_RUN) {
    report(INSTALL_MODE === "copy" ? "would-copy" : "would-link", e.label);
    return;
  }
  const bytes = e.bytes ?? Buffer.alloc(0);
  if (e.kind === "link" && d.how === "create") {
    const why = mkdirp(dirname(e.dest));
    if (why !== null) {
      verify(`${e.label}: ${why}. Nothing was linked or copied to ${e.dest}.`);
      return;
    }
    try {
      symlinkSync(e.src, e.dest);
      if (isSymlink(e.dest)) {
        recordKitFile(e.dest, linkRecord(e.src));
        report("linked", e.label);
        return;
      }
    } catch {
      // fall through to copy
    }
  }
  if (!writeTargetFile(e.dest, bytes, d.how, e.label)) return;
  recordKitFile(e.dest, writtenFileRecord(e.dest, bytes));
  report("copied(verify)", e.label);
}

// executeKitPlan: the write phase. Only reached when buildKitPlan refused nothing. It writes the
// entries from memory in the order the installer always used: skills, then the render's resolution
// lines, then adapters. A filesystem error on one entry is a counted verify naming it, and the phase
// continues to the next entry (the residual stated above).
function executeKitPlan(plan: KitPlanReady): void {
  for (const e of plan.skills) writeKitEntry(e);
  for (const [label, msg] of plan.resolution) report(label, msg);
  for (const e of plan.adapters) writeKitEntry(e);
}
function writeKitEntry(e: KitEntry): void {
  if (e.kind === "materialize") materializeAdapter(e);
  else if (e.kind === "missing") report("skipped", `${e.label} (source missing: ${e.src})`);
  else copyKitFile(e);
}

interface KitPlanReady {
  readonly ok: true;
  readonly skills: readonly KitEntry[];
  readonly adapters: readonly KitEntry[];
  readonly resolution: ReadonlyArray<readonly [string, string]>;
}
type KitPlan = KitPlanReady | { readonly ok: false; readonly refusals: readonly string[] };

// ── D-32: THE EDITED-KIT PRE-FLIGHT, THE ONE KIT_WRITE DECISION, AND THE BACKUPS (plan 33.1-32) ────
//
// D-32, the human's answer: re-install must not silently overwrite a grugops kit file the user edited.
// Install asks whether to back up the edited files and then overwrite, and the choice is ALL OR
// NOTHING FOR THE KIT: "It would be risky if some kit files are updated and the ones that were edited
// are not." Where no human can answer, the answer is not assumed.
//
// kitPreflight runs ONCE over the finished kit plan (buildKitPlan), before any kit write. It asks no
// second per-path question: the plan's own answer (`planned`, kitDestDecision) says which entries the
// write would REPLACE, and only those can hold an edit the write would lose. For each, the kit-true file entry
// record decides (checkRecord, the one content-ownership read in install-marker.ts: no link followed,
// a hard link refused). An UNTRUSTED record (a malformed install ledger, an unreadable marker) is treated
// exactly as NO record, never as "nothing edited". With no record, a file is unedited only when its
// bytes equal the kit source file's (a link only when it is install's own link to that source), so
// the first re-install over an install with no kit-file record asks once: install renders the
// kit path into every adapter, so each one differs from its source.
//
// kitWriteDecision is the ONE decision that gates executeKitPlan (KIT_WRITE):
//   a hazard (the path changed since the plan read it, or a backup path that cannot be made) → a
//     counted verify for each, no prompt, and no kit write;
//   nothing edited → write;
//   edited and --backup-edited-kit → back up every edited file, then write;
//   edited, no --yes, and a terminal on stdin and stdout → the [y/N] prompt (default no);
//   otherwise (no terminal, and every --yes run) → no kit write, and a counted verify naming the
//     edited files and the flag.
// DRY_RUN asks nothing: it lists each backup it would make and says what a real run needs.
//
// backupEditedKitFiles runs before the first kit write and writes every backup first (D-18): a regular
// file's backup is written from the bytes kitPreflight read through the one reader, with an exclusive
// create ("wx": nothing at the backup path is ever followed or overwritten); a link's backup is a link
// with the same target. The name `<file>.grugops-edited-<UTC stamp>` is not a kit name and does not
// end in `.md`, so no tool loads it as an agent or a skill, and nothing records it: uninstall never
// removes or claims a backup (uninstall.ts reportKitBackups reports each one `left`). If any backup
// fails, no kit file is written, and every backup already made is kept and was reported.
//
// A BACKUP NAME ONLY EVER HOLDS A WHOLE COPY (red-team W1 of plan 33.1-32, D-18). A byte backup is first
// written, with the exclusive create, to `<backup>.incomplete`, and only when every byte is written is
// it given the backup name, by link(2), which refuses a name that exists (a filesystem without hard
// links falls back to rename(2) after checking the name is still free). A write that fails partway
// (ENOSPC on a nearly full volume) therefore never leaves a truncated file under a backup name: the
// incomplete copy is removed (discardIncompleteBackup: the exclusive create proves this run made it),
// and if that removal fails too, the verify names the file INCOMPLETE and its name still says so, so
// uninstall reports it as an incomplete copy, never as a backup of the edit. kitPreflight checks that
// both names are free and within the path limit.

interface EditedKitFile {
  readonly dest: string;
  readonly label: string;
  readonly backup: string;
  readonly why: string;
  /** What the backup is made from: the bytes read through readOwnedContent, or the link's target. */
  readonly bytes?: Buffer;
  /** The edited file's st_mode, read with its bytes (review IN-03: the backup keeps its permission bits). */
  readonly mode?: number;
  readonly linkTarget?: string;
}
interface KitPreflight {
  readonly edited: readonly EditedKitFile[];
  readonly hazards: readonly string[];
}
type KitWrite =
  | { readonly go: "write" }
  | { readonly go: "backup-then-write"; readonly files: readonly EditedKitFile[] }
  | { readonly go: "no"; readonly verifies: readonly string[] };

// One UTC stamp per run, from the stamp helper every other grugops backup uses (isoStamp).
const KIT_BACKUP_INFIX = ".grugops-edited-";
let KIT_BACKUP_STAMP: string | null = null;
const kitBackupPath = (dest: string): string => {
  KIT_BACKUP_STAMP ??= isoStamp();
  return `${dest}${KIT_BACKUP_INFIX}${KIT_BACKUP_STAMP}`;
};
// The name a byte backup is written under until it is whole (see A BACKUP NAME ONLY EVER HOLDS A WHOLE
// COPY above). uninstall.ts reports a name with this suffix as an incomplete copy.
const KIT_BACKUP_INCOMPLETE = ".incomplete";
const kitBackupStaging = (backup: string): string => `${backup}${KIT_BACKUP_INCOMPLETE}`;
// A path under TARGET as the report shows it (POSIX, relative), or the path itself outside TARGET.
const shownPath = (p: string): string => targetRel(p) ?? p;

function kitPreflight(plan: KitPlanReady): KitPreflight {
  const edited: EditedKitFile[] = [];
  const hazards: string[] = [];
  const marker = readInstallMarker(TARGET);
  const ledger = readLedger(marker.state === "ok" ? marker.marker : null);
  // D-32 reads each kit file's record from the one ledger: a `file` entry with `kit: true`.
  const records: ReadonlyMap<string, string> | null =
    ledger.state === "ok" ? new Map(entriesOfKind(ledger, "file").filter((e) => e.kit).map((e) => [e.path, e.content])) : null;
  // Why there is no record to tell an edit by. For a marker this run cannot read the reason is the owner's cause clause
  // (D-43, plan 34.1-55, the kitPreflight sibling of 34.1 review WR-38): `.grugops/install.json` plus markerUnusableText
  // of the read, as pruneRoots words the same read. It never says the marker is not install's: a field defect of
  // install's own marker is still the record of the agents installed here, and askRulesStep's verify says never to
  // delete it (a foreign read's clause says the file holds none of install's fields; its verify says leave it).
  // Its unreadable arm is reached only when the marker changed after this run's first read: over a marker that read
  // unusable then, install refused before any write (plan 34.1-59, D-45, DI-25, installRefusal); so is its
  // malformed-ledger arm (plan 34.1-59, 2026-10-17, D-46).
  const noRecord =
    marker.state === "unreadable"
      ? `${MARKER_REL} ${markerUnusableText(marker)}`
      : marker.state === "unbound"
        ? marker.unboundBy === "no-ledger"
          ? "the install marker has no install ledger (it was written before the one ledger)"
          : "the install marker is not this directory's record (it was written for another directory, or before markers were bound)"
        : marker.state === "absent"
          ? "there is no install marker"
          : ledger.state === "malformed"
            ? "the install ledger is malformed"
            : "the install ledger has no kit-file entry for it";
  for (const e of [...plan.skills, ...plan.adapters]) {
    if (e.kind === "missing") continue;
    const d = e.planned;
    if (d === undefined || d.act === "refuse") {
      hazards.push(`${e.label} — ${e.dest} has no kit-plan answer, so whether it holds an edit is unknown. No kit file was written.`);
      continue;
    }
    // Nothing is replaced: the destination already holds install's content, or nothing is there.
    if (d.act === "skip" || (d.act === "write" && d.how === "create")) continue;
    const rel = targetRel(e.dest);
    const record = records === null || rel === null ? null : (records.get(rel) ?? null);
    let why: string | null;
    let bytes: Buffer | undefined;
    let mode: number | undefined;
    let linkTarget: string | undefined;
    if (d.act === "unlink") {
      // The plan found install's own link here (isOwnLink against THIS checkout's kit source).
      if (!isOwnLink(e.dest, e.src)) {
        hazards.push(`${e.label} — ${e.dest} changed after the kit plan was built (it is no longer install's own link). No kit file was written.`);
        continue;
      }
      linkTarget = e.src;
      why =
        record === null || checkRecord(TARGET, e.dest, record).holds
          ? null
          : "it is a symbolic link where install recorded that it wrote something else";
    } else {
      // The plan will rewrite an existing regular file (readForWrite `ok`, not a hard link).
      const cur = readOwnedContent(TARGET, e.dest);
      if (cur.state !== "ok") {
        hazards.push(
          `${e.label} — ${e.dest} ${cur.why ?? "is no longer the regular file the kit plan read"}. It was left untouched and no kit file was written.`,
        );
        continue;
      }
      bytes = cur.bytes;
      mode = cur.mode;
      if (record !== null) {
        why = checkRecord(TARGET, e.dest, record).holds
          ? null
          : "it has changed since install wrote it: it does not hold what the install marker's kit-file ledger records";
      } else {
        // No usable record: unedited only when it is byte-identical to the kit source file.
        let srcBytes: Buffer | null = e.bytes ?? null;
        if (e.kind === "materialize") {
          const src = readUserFile(e.src);
          srcBytes = src.state === "ok" ? src.bytes : null;
        }
        why = srcBytes !== null && srcBytes.equals(cur.bytes) ? null : `${noRecord}, and it differs from the kit source`;
      }
    }
    if (why === null) continue;
    const backup = kitBackupPath(e.dest);
    // A byte backup is written under its incomplete name first (red-team W1), so both names must be free.
    const names = linkTarget === undefined ? [backup, kitBackupStaging(backup)] : [backup];
    const problem = ((): string | null => {
      for (const p of names) {
        const tooLong = pathLimitProblem(p);
        if (tooLong !== null) return `its backup ${p} ${tooLong}. Nothing was backed up and no kit file was written.`;
      }
      for (const p of names) {
        const at = readForWrite(TARGET, p);
        if (at.state === "create") continue;
        const what = at.state === "ok" ? `${p} already holds a file` : blockedAt(at, p);
        return `its backup path is taken: ${what}. It was left untouched, nothing was backed up and no kit file was written.`;
      }
      return null;
    })();
    if (problem !== null) {
      hazards.push(`${e.label} — ${problem}`);
      continue;
    }
    edited.push({ dest: e.dest, label: e.label, backup, why, bytes, mode, linkTarget });
  }
  return { edited, hazards };
}

// The one KIT_WRITE decision (see above). It prints the edited list, the DRY_RUN preview and the
// prompt; its refusals are returned as verify texts, so a --migrate pre-check can count them among
// its own refusals (the migration is whole or not at all) and the install run prints them the same.
function kitWriteDecision(plan: KitPlanReady): KitWrite {
  const pre = kitPreflight(plan);
  if (pre.hazards.length > 0) return { go: "no", verifies: pre.hazards };
  if (pre.edited.length === 0) return { go: "write" };
  for (const f of pre.edited) report("edited-kit", `${f.label} (${f.why})`);
  const n = pre.edited.length;
  const list = pre.edited.map((f) => f.label).join(", ");
  const remedy =
    "re-run with --backup-edited-kit to back them up and refresh the whole kit, or restore them first";
  const nothing = `No kit file was written: the whole kit, these files included, was left exactly as it was`;
  if (DRY_RUN) {
    for (const f of pre.edited) report("would-back-up", `${shownPath(f.dest)} → ${shownPath(f.backup)}`);
    if (BACKUP_EDITED_KIT) return { go: "backup-then-write", files: pre.edited };
    return {
      go: "no",
      verifies: [
        `${n} grugops kit file(s) hold edits install did not write: ${list}. DRY_RUN asks nothing. A real run ` +
          `asks at a terminal whether to back them up and overwrite the whole kit; without a terminal (or with ` +
          `--yes) it needs --backup-edited-kit, and without an answer it writes no kit file. To preview the ` +
          `backups and the kit write together, add --backup-edited-kit to this DRY_RUN.`,
      ],
    };
  }
  if (BACKUP_EDITED_KIT) return { go: "backup-then-write", files: pre.edited };
  if (!YES && isatty(0) && isatty(1)) {
    process.stdout.write(
      `\n  These grugops kit files hold edits install did not write. Each would be backed up next to itself ` +
        `as <file>${KIT_BACKUP_INFIX}<UTC stamp> before the whole kit is refreshed:\n` +
        pre.edited.map((f) => `    ${f.label}\n`).join("") +
        `Back up these files and overwrite the whole grugops kit? [y/N] `,
    );
    const ans = readlineSync().trim().toLowerCase();
    if (ans === "y" || ans === "yes") return { go: "backup-then-write", files: pre.edited };
    return {
      go: "no",
      verifies: [`${n} grugops kit file(s) hold edits install did not write: ${list}. You answered no. ${nothing}; ${remedy}.`],
    };
  }
  const why = YES
    ? "--yes answers only the target question, never whether an edit may be overwritten"
    : "there is no terminal on stdin and stdout to ask";
  return {
    go: "no",
    verifies: [
      `${n} grugops kit file(s) hold edits install did not write: ${list}. This run cannot ask whether to ` +
        `overwrite them (${why}), and the answer is not assumed. ${nothing}; ${remedy}.`,
    ],
  };
}

// backupEditedKitFiles: every backup, before the first kit write (see above). Returns false, after a
// counted verify, when any backup could not be made; the caller then writes no kit file.
function backupEditedKitFiles(files: readonly EditedKitFile[]): boolean {
  // DRY_RUN listed each backup in kitWriteDecision (`would-back-up`) and makes none.
  if (DRY_RUN) return true;
  let made = 0;
  for (const f of files) {
    const failed = (why: string, after = ""): false => {
      verify(
        `${f.label} — its backup ${f.backup} could not be written (${why}).${after} No kit file was written: the ` +
          `whole kit, this file included, was left as it was, and the ${made} complete backup(s) made before this one ` +
          `(listed above) were kept. Fix the cause and re-run with --backup-edited-kit, or restore the edited files first.`,
      );
      return false;
    };
    if (f.linkTarget !== undefined) {
      // symlink(2) makes the whole link or nothing, and refuses a name that exists.
      try {
        symlinkSync(f.linkTarget, f.backup);
      } catch (err) {
        return failed(errCode(err));
      }
    } else {
      const staging = kitBackupStaging(f.backup);
      // THE BACKUP KEEPS THE EDITED FILE'S PERMISSION BITS (review IN-03). The copy used to be created with
      // the default mode, so a 0600 file got a world-readable backup. The staging file is created with the
      // edited file's bits and then set to exactly those bits (the process umask narrows a create's mode),
      // before it gets the backup name. A file whose mode could not be read is given 0600, never wider.
      const bits = (f.mode ?? 0o600) & 0o7777;
      try {
        writeFileSync(staging, f.bytes ?? Buffer.alloc(0), { flag: "wx", mode: bits });
      } catch (err) {
        // An exclusive create that fails at open(2) created nothing (EEXIST is a file this run did not
        // make). A failure after it (a write or the close) is in a file this call created.
        if ((err as NodeJS.ErrnoException).syscall === "open") return failed(errCode(err));
        return failed(errCode(err), ` ${discardIncompleteBackup(staging)}`);
      }
      try {
        chmodSync(staging, bits);
      } catch (err) {
        return failed(`its permission bits could not be set: ${errCode(err)}`, ` ${discardIncompleteBackup(staging)}`);
      }
      // Give the whole copy its backup name. link(2) refuses a name that exists; where the filesystem
      // has no hard links, rename(2) is used only while the name is still free.
      try {
        try {
          linkSync(staging, f.backup);
        } catch (err) {
          if ((err as NodeJS.ErrnoException).code === "EEXIST" || !gone(f.backup)) throw err;
          renameSync(staging, f.backup);
        }
      } catch (err) {
        return failed(errCode(err), ` ${discardIncompleteBackup(staging)}`);
      }
      if (!gone(staging)) {
        try {
          unlinkSync(staging);
        } catch (err) {
          verify(
            `${shownPath(staging)} — the second name of the backup ${f.backup} could not be removed (${errCode(err)}). ` +
              `The backup is whole; this name holds the same bytes. Remove it by hand.`,
          );
        }
      }
    }
    made += 1;
    // Recorded once the backup has its name and its second name is gone (plan 33.1-40): a byte backup that
    // still has two names reads as a hard link, which backupContentRecord refuses (recorded null).
    recordBackup(f.backup, "edited-kit-file", f.dest);
    report("backed-up", `${shownPath(f.dest)} → ${shownPath(f.backup)}`);
  }
  return true;
}

// discardIncompleteBackup: remove the incomplete copy backupEditedKitFiles created with an exclusive
// create in this run (red-team W1 of plan 33.1-32). lstat never follows a link; only a regular file
// with one name is removed (anything else is no longer the file this run made). Returns the sentence
// the caller's verify carries: removed, or INCOMPLETE and left under its `.incomplete` name.
function discardIncompleteBackup(path: string): string {
  let why: string | null = null;
  try {
    const st = lstatSync(path);
    if (!st.isFile() || st.nlink !== 1) why = "it is no longer the single-name regular file this run created";
    else unlinkSync(path);
  } catch (err) {
    why = errCode(err);
  }
  if (why === null && gone(path)) return `The incomplete copy this run had started, ${path}, was removed.`;
  if (gone(path)) return `The incomplete copy this run had started, ${path}, is no longer there.`;
  return (
    `The incomplete copy this run had started, ${path}, could not be removed (${why ?? "it is still present"}): ` +
    `it is INCOMPLETE, not a full copy of the edit, and its name ends in ${KIT_BACKUP_INCOMPLETE} so that no later ` +
    `run reads it as a backup. Remove it by hand.`
  );
}

// seedFile: copy ONE bundled seed file into the target, skip-if-exists (D-04).
//
// Red-team of plan 33.1-26 (D-18, DC-3): "exists" used to be existsSync, which is false for a
// dangling link, so the copy went through the link and wrote OUTSIDE the target; and a FIFO where
// a state directory should be crashed the copy. The destination is now asked through readForWrite: a
// regular file is the user's and is skipped as before; nothing there is created with an exclusive create
// from the seed's readUserFile bytes; anything else (a link, a special file, a non-directory on the
// way) is left untouched and reported.
function seedFile(src: string, dest: string, label: string): void {
  const destRead = readForWrite(TARGET, dest);
  if (destRead.state === "blocked") {
    verify(`${label}: ${blockedAt(destRead, dest)}. It was left untouched and the seed was not written.`);
    return;
  }
  if (destRead.state === "ok") {
    report("skipped", `${label} (target already has it)`);
    return;
  }
  const srcRead = readUserFile(src);
  if (srcRead.state !== "ok") {
    verify(`${label}: the seed ${src} ${srcRead.state === "absent" ? "is missing" : unreadState(srcRead)}. Nothing was written.`);
    return;
  }
  if (DRY_RUN) {
    report("would-add", label);
    return;
  }
  if (writeTargetFile(dest, srcRead.bytes, "create", label)) report("created", label);
}

// listSeedFiles: every file under the seed subtree, relative + sorted (LC_ALL=C byte order) to
// match the sh `find … | LC_ALL=C sort` walk for identical report ordering.
function listSeedFiles(root: string, base = ""): string[] {
  const out: string[] = [];
  for (const ent of readdirSync(join(root, base), { withFileTypes: true })) {
    const rel = base ? `${base}/${ent.name}` : ent.name;
    if (ent.isDirectory()) out.push(...listSeedFiles(root, rel));
    else if (ent.isFile()) out.push(rel);
  }
  return out.sort();
}

// seedState: seed the full per-repo state plane from seedRoot()/** into $TARGET, per-file
// skip-if-exists (INSTALL-04, D-01/D-04). DRY_RUN mutates nothing. MIGR-02 (Phase 24): the old
// relay's runtime dir (the legacy handoffs directory, LEGACY_HANDOFFS_REL) is NO LONGER created — the
// note-native trace replaces the handoff relay, so fresh installs leave it absent (a user's accumulated
// dir is backed up by --migrate, never recreated here).
// seedRoot (red-team L2 of plan 33.1-34): the ONE answer to "where does this run's seed come from", for
// the real run and the DRY_RUN preview alike. The real run seeds from the kit it has just copied
// (copyKit runs first, unconditionally, and copies KIT_COPY_SOURCE to KIT_ROOT), so its seed is
// KIT_ROOT/seed. A DRY_RUN copies nothing, so on a first install KIT_ROOT does not exist yet: the
// preview used to read KIT_ROOT/seed, say "no seed subtree", and preview no seed file while the real
// run then wrote nineteen. The preview therefore reads the seed from the source the real run's copy
// would put there, which holds the same bytes the copy would.
function seedRoot(): string {
  return DRY_RUN ? join(KIT_COPY_SOURCE, "seed") : join(KIT_ROOT, "seed");
}

//
// THE STATE LAYOUT DECIDES THE STATE-ROOT SEED (phase 36, plan 36-13, 2026-10-21, D-02, D-05, D-06; research Pattern
// 4). seedState asks stateLayout() once. A plain install never reaches here on a pre-v3 or unreadable layout (the
// refusal above the --migrate branch, plan 36-12); --migrate does, because its two-root arm and its clean fall-through
// run the install run below. So:
//   pre-v3      every seed path under STATE_ROOT_REL/ is skipped, with ONE `skipped` line naming the pre-v3 state:
//               seeding there would put a second, empty board beside the user's (T-36-17). The state move itself
//               arrives with the v3 migrate arm (Phase 38, D-06); this run leaves the state where it is.
//   unreadable  the same paths are skipped, with ONE verify naming the path and the code: a board that cannot be asked
//               about is never treated as absent, and the run ends INCOMPLETE rather than claiming a seed.
//   both        seeds as always (never-overwrite) and prints ONE `note` that the pre-v3 root is stale (D-02). Never a
//               verify: the v3 layout is in use and nothing is wrong with this run, so it is not INCOMPLETE.
// Seed paths outside STATE_ROOT_REL/ (the factory configuration, the memory-bank pages) are seeded on every layout.
//
// THE LAYOUT MARKER IS SEEDED ON A FRESH LAYOUT ONLY (phase 37, plan 37-13, 2026-10-22, D-04; research Pitfall 1). The
// seed carries LAYOUT_MARKER_REL, so a fresh v3 install is migrated from birth and its budget findings fail. This loop
// re-seeds every missing seed file on every install, so without this gate an install over an existing repository
// (current, both, pre-v3 under --migrate, unreadable) would write the marker into state no migrate has checked and
// switch a large board to FAIL. On any layout but `fresh` the marker is never written: one `skipped` line names it,
// worded "target already has it" when a file is there (a re-install over a fresh install) and otherwise saying the
// marker comes with the state migrate. The DRY_RUN preview takes the same branch, so it previews the same decision.
function seedState(): void {
  const seed = seedRoot();
  if (!existsSync(seed)) {
    report("skipped", `state seed (no seed subtree at ${seed})`);
    return;
  }
  const layout = stateLayout();
  const skipStateRoot = layout === "pre-v3" || typeof layout === "object";
  if (STATE_MIGRATE_HALF_MOVED) {
    report(
      "skipped",
      `${MEMORY_BANK_REL}/ seed (this run's state migrate could not undo every rename; nothing was seeded there, so no ` +
        `seeded file takes a path that a rename left to put back by hand needs)`,
    );
  } else if (layout === "pre-v3") {
    report(
      "skipped",
      `${STATE_ROOT_REL}/ seed (this repository's planning state is still in the pre-v3 layout under ` +
        `${LEGACY_STATE_ROOT_REL}/; nothing was seeded beside it)`,
    );
  } else if (typeof layout === "object") {
    verify(
      `${STATE_ROOT_REL}/ seed: the state layout could not be read (${layout.unreadable}: ${layout.code}), so it cannot ` +
        `be shown that this repository is not on the pre-v3 layout. Nothing was seeded under ${STATE_ROOT_REL}/.`,
    );
  } else if (layout === "both") {
    report(
      "note",
      `${LEGACY_STATE_ROOT_REL}/ is stale: ${BOARD_REL} and ${LEGACY_BOARD_REL} both exist; this run uses ` +
        `${STATE_ROOT_REL}/ and merges or deletes nothing`,
    );
  }
  for (const rel of listSeedFiles(seed)) {
    if (STATE_MIGRATE_HALF_MOVED && (rel === MEMORY_BANK_REL || rel.startsWith(`${MEMORY_BANK_REL}/`))) continue;
    if (rel === LAYOUT_MARKER_REL && layout !== "fresh") {
      skipLayoutMarker(join(TARGET, rel));
      continue;
    }
    if (skipStateRoot && rel.startsWith(`${STATE_ROOT_REL}/`)) continue;
    seedFile(join(seed, rel), join(TARGET, rel), rel);
  }
  // MIGR-02 (Phase 24): the old relay's runtime dir (the legacy handoffs directory) is no longer
  // seeded. The clean note-native trace replaces the handoff relay, so a fresh install must NOT
  // recreate the dir — the former handoffs-mkdir block is removed deliberately (not an omission).
  // Existing users who accumulated it under the old relay back it up via `--migrate` (D-17).
}

// skipLayoutMarker: the one `skipped` line for the layout marker on a layout that is not fresh (see seedState). It
// writes nothing. readForWrite answers what is at the path without following a link; only a readable file there is
// "target already has it", and anything else gets the not-seeded line.
function skipLayoutMarker(dest: string): void {
  if (readForWrite(TARGET, dest).state === "ok") {
    report("skipped", `${LAYOUT_MARKER_REL} (target already has it)`);
    return;
  }
  report(
    "skipped",
    `${LAYOUT_MARKER_REL} (not seeded: this repository already had planning state when this run started, so this run ` +
      "does not mark it as on the v3 layout; the marker is written when that state is migrated to the v3 layout)",
  );
}

// materializeRunnable (D-11 — the kit-shipped-runnable convention): copy the compiled
// reference routine .js from the running kit checkout into the host's COMMITTED, namespaced
// path tools/grugops/ under $TARGET. This is the generic mechanism Phase 16's cross-platform
// test-integrity checker reuses (16-PRE-DECISIONS.md) — the reference routine is merely the
// FIRST materialized runnable; later checkers materialize the same way. The host then runs
// `node tools/grugops/<routine>.js <args>` with ONLY Node present (no ~/.grugops, no npm,
// no node_modules), which is exactly why a single committed .js — not the whole kit — is copied.
//
// Path choice (RESEARCH Open Q2 / D-11, RESOLVED): tools/grugops/ — committed, namespaced, not
// gitignore-adjacent like .grugops/ state, not colliding with a project's build bin/. The
// materialized file lands at a path the host's CI sees on a bare checkout (Pitfall 5).
//
// Shape (mirrors seedFile, additive/idempotent/never-overwrite — T-15-05-Tamper): skip if the
// source is missing; skip-if-identical (a re-run is a no-op); NEVER `>`-truncate an existing host
// file (a user-edited materialized routine is preserved verbatim); honor DRY_RUN (report only, no
// write). It writes ONLY under tools/grugops/ — it never touches a protected dir (T-15-05-EoP).
// Report strings are CLEAR PROFESSIONAL VOICE.
//
// RUNNABLES: each entry is [source-relative-to-GRUGOPS_SRC, dest-relative-to-TARGET]. Every row but two
// is a kit-shipped runnable program; the two other rows are the license text for those programs and the
// package file that makes Node load them as ES modules (plan 37-40, D-21).
//
// DESTINATION NAMES (plan 43.1-02, D66, 2026-11-19): a destination may differ from its source name, and no
// destination may match Node's default `node --test` globs (Node 22 docs: `**/*.test.*`, `**/*-test.*`,
// `**/*_test.*`, `**/test-*.*`, `**/test.*`, `**/test/**`), because a host's own plain `node --test` run would
// execute it. That is why the skip-integrity checker's source keeps its name and lands as skip-integrity.js.
//
// REVERSAL COUNTERPART (WR-04, plan 27-13): this mapping is MIRRORED by RUNNABLES_MIRROR in
// install/uninstall.ts, in the "removing grugops runnables" pass. Every file this loop writes into
// the user's repository has a removal counterpart there, guarded by the isProtected denylist and by
// a byte-identical-to-source check so a user-edited helper is preserved. An entry ADDED here without
// being added there is installed and never removable, which is exactly the reversibility gap that
// pass exists to close — edit the two together.
const RUNNABLES: Array<[string, string]> = [
  ["scripts/runnable-ref/reference-check.js", "tools/grugops/reference-check.js"],
  ["scripts/runnable-ref/test-skip-integrity.js", "tools/grugops/skip-integrity.js"],
  ["scripts/runnable-ref/uat-spec-integrity.js", "tools/grugops/uat-spec-integrity.js"],
  ["scripts/runnable-ref/host-protection.js", "tools/grugops/host-protection.js"],
  // The three state runnables (phase 37, plan 37-13, 2026-10-22, SPLIT-05): the read-only budget and index
  // check, the trace render, and the Done and progress roll. state-check names
  // `node tools/grugops/trace-render.js <root>` as the remedy for a stale trace, so each lands at this path.
  ["scripts/runnable-ref/state-check.js", "tools/grugops/state-check.js"],
  ["scripts/runnable-ref/trace-render.js", "tools/grugops/trace-render.js"],
  ["scripts/runnable-ref/state-roll.js", "tools/grugops/state-roll.js"],
  // The host queue tool (plan 41-03, 2026-11-04, RUN-05): Workflow 17 runs each queue step through this path.
  ["scripts/runnable-ref/claim.js", "tools/grugops/claim.js"],
  // The host note writer (plan 41-09, 2026-11-05, D-35): Workflow 16 writes each note through this path.
  ["scripts/runnable-ref/note.js", "tools/grugops/note.js"],
  // The host upstream reader (plan 44-03, 2026-11-25, UP-02, D-08): Workflow 20 and the Workflow 17 session
  // start run it through this path.
  ["scripts/runnable-ref/upstream.js", "tools/grugops/upstream.js"],
  // The bounded runner (plan 49-07, 2026-12-17, BOUND-01): the role-switch protocol's `## Bounded runs and hand-back`
  // runs every probe, and any command that may outlast the host's tool timeout, through this path.
  ["scripts/runnable-ref/run-bounded.js", "tools/grugops/run-bounded.js"],
  // The recovery tool (plan 49-07, 2026-12-17, RECOV-02, RECOV-03): Workflow 17 session start runs the salvage of a
  // dead agent's edits and the worktree offer through this path.
  ["scripts/runnable-ref/recover.js", "tools/grugops/recover.js"],
  // The MIT license asks that its notice go with every copy of the software. The programs above are
  // copies that stay in the user's repository, and a license in the kit home does not travel with it.
  // So the license goes next to them, by the same rule (quick task 261018-hs8, Task 4). NOTICE is not
  // copied here: MIT does not ask for it, and it travels with the kit.
  ["LICENSE", "tools/grugops/LICENSE"],
  // The programs above are ES modules with a bare `.js` name, and Node takes their module type from the
  // nearest package.json. A host whose own package.json says `"type": "commonjs"` (what `npm init -y` writes
  // on npm 11) makes Node parse each program as CommonJS: it throws at its first import, before any of its
  // own code runs, and exits 1, the finding code, so WF05 and WF09 read a program that never ran as a
  // finding or a refusal (37-UAT.md G-37-2, decision D-21, plan 37-40, 2026-10-27). This file beside them
  // is the nearer package.json, and it holds only `{"type":"module"}` and one LF (the same bytes as
  // MIRROR_PACKAGE_JSON above; install.test.ts holds the two equal). Same rule as the license: written only
  // where nothing is, recorded, removed by its record, never written over a user's file. The kit source is
  // not named package.json, so no tool in grugops's own tree reads it as a package scope.
  ["install/runnable-package.json", "tools/grugops/package.json"],
];

function materializeRunnable(): void {
  for (const [srcRel, destRel] of RUNNABLES) {
    const src = join(GRUGOPS_SRC, srcRel);
    const dest = join(TARGET, destRel);
    // Red-team of plan 33.1-26 (DC-3, D-18): the source is read through readUserFile and the copy is
    // written from its bytes; the destination is asked through readForWrite (the seedFile rule: a
    // dangling link is not "nothing there", and a link or a non-directory on the way is refused).
    const srcRead = readUserFile(src);
    if (srcRead.state === "absent") {
      report("skipped", `${destRel} (source missing: ${src})`);
      continue;
    }
    if (srcRead.state !== "ok") {
      verify(`${destRel}: the source ${src} ${unreadState(srcRead)}. Nothing was written.`);
      continue;
    }
    const destRead = readForWrite(TARGET, dest);
    if (destRead.state === "blocked") {
      verify(`${destRel}: ${blockedAt(destRead, dest)}. It was left untouched and nothing was written.`);
      continue;
    }
    // never-overwrite (T-15-05-Tamper): an existing host file is left untouched. If it is
    // byte-identical the re-run is a clean no-op; if it differs, it is preserved verbatim. The run
    // cannot tell who wrote a file that is already there, so the report states only that its bytes
    // differ from this kit version's, never that it is a copy of grugops's file (quick task
    // 261019-mq1, 261018-hs8 review IN-06; tools/grugops/LICENSE may be the user's own).
    if (destRead.state === "ok") {
      report(
        "skipped",
        destRead.text === srcRead.text
          ? `${destRel} (target already has it)`
          : `${destRel} (a file that differs from this kit version's is already there — left untouched, never-overwrite)`,
      );
      continue;
    }
    if (DRY_RUN) {
      report("would-add", destRel);
      continue;
    }
    if (writeTargetFile(dest, srcRead.bytes, "create", destRel)) {
      // Plan 33.1-28: a runnable install created is recorded with the bytes written; uninstall
      // removes one only on this record, while it still holds those bytes, and when it is still
      // byte-identical to its source.
      recordCreatedFile(dest, writtenFileRecord(dest, srcRead.bytes));
      report("created", destRel);
    }
  }
}

// writeMarker: write .grugops/install.json. Fields in fixed order: kitVersion (when written),
// grugopsHome, kitRoot, installMode, target, then `ledger`, the ONE install ledger (D-33 (b), plan
// 33.1-36; install-marker.ts states its kinds and their keys), serialized by the one serializer
// (ledgerJson). The install-time timestamp is deliberately OMITTED (RESOLVED Q1, Option b) — overwrite
// unconditionally, idempotent. The previous ledger's entries are carried forward by the rules below, so
// the unconditional overwrite cannot orphan rules, directories or files an earlier run recorded.
//
// A PREVIOUS ENTRY IS CARRIED ONLY WITH PROOF (red-team of plan 33.1-28, R1, brief DC-2). An entry
// names a path; the path can have been deleted and made again by the user since, so its presence is
// not proof. Each kind states what this run must see to carry an entry forward:
//   dir: the directories this run created (CREATED_DIRS), united with the previous ledger's dir entries
//     that were a real, non-empty directory when this run started (START_HELD_DIRS) and are still a
//     real directory now.
//   file, kit false: the files this run created (CREATED_FILES, with what this run wrote), united with
//     the previous ledger's kit-false file entries that still hold exactly their content record
//     (recordHolds) and that this run did not append a block to (APPENDED_FILES). A file the user
//     deleted, edited or replaced since is dropped.
//   file, kit true (plan 33.1-30): in a run that wrote the kit, what this run wrote to each kit file
//     (KIT_FILES), united with the previous ledger's kit-true entries this run did not write that still
//     hold exactly their record (recordHolds). Never by presence: a kit file this run could not write
//     (a directory, a FIFO, a link there) is dropped, and so is one the user edited since.
//   block (plan 33.1-33): the previous ledger's block entries, with this run's APPENDED_BLOCKS over
//     them (install appends only where no grugops block was, so an earlier entry for the same file
//     names a block that is gone). Entries are never added or dropped because of what is in a file
//     now: uninstall checks each record against the file before it removes anything.
//   gemini (plan 33.1-29; phase 34.1 D-12): an earlier install's entry, carried verbatim; see the gemini entry below.
//   ask-rules (D-18): ASK_LEDGER, as writeAskRules() computed it.
//   opencode-permission (phase 34.1, D-14): OPENCODE_LEDGER, as writeOpenCodePermission() decided it, or the earlier
//     entry verbatim when OpenCode is not chosen in this run.
//   backup (plan 33.1-40): the backups this run made (BACKUPS), united with the previous ledger's backup
//     entries whose path still holds something (carriedBackups), each with the content record taken when
//     install made it; only the outermost entries are kept. An entry whose path is gone is dropped.
// One path has at most one file entry: what this run wrote is kept over a carried entry.
//
// A RUN THAT WROTE NO KIT FILE (red-team B1/B2 of plan 33.1-32, brief DC-1/DC-2; plan 34.1-08). Two cases, told
// apart by whether Claude Code is installed here after this run (AGENTS_AFTER holds the `claude-kit` row's id):
//
// CLAUDE CODE IS INSTALLED AFTER THIS RUN. No consent, a pre-flight hazard, a failed backup, a kit-plan refusal, or a
// run that did not choose Claude Code (D-04): the kit in the target is still the one the previous marker describes,
// and this run learned nothing about it that the next run cannot learn again. So every kit field is written back
// from the previous marker, never from this run:
//   the kit-true file entries: carried VERBATIM, exactly as read (with no previous marker there are
//     none, because this run is the whole history and it wrote no kit file). Plan 31's rule for a
//     refused run ("drop only entries proved stale") is replaced: its staleness proof was wrong about a
//     file the user then restored. Dropping is safe only when the kit is written, because then the
//     entry is replaced.
//   kitVersion: the previous string, kept. With none (no previous marker, or a value that is not a
//     string) the field is NOT written: this run has no evidence of the version of the kit in the
//     target, and the kit home's version would be a claim about files it did not write. `--check`
//     warns that the kit version is unknown.
//   kitRoot, grugopsHome, installMode: the previous strings, kept (the adapters in the target still
//     name the previous kit root, and were made in the previous mode). With none, this run's values
//     are written: they are what the next kit write will use, and the doctor's three-source kit-root
//     cross-check (rule, marker, adapter KIT= line) reports any adapter that disagrees.
//     A KIT ROOT THAT DOES NOT RESOLVE IS NOT KEPT (plan 49-07, 2026-12-17, RECOV-04). kitRoot and grugopsHome are kept
//     as a pair, and only while `<kitRoot>/roles/orchestrator.md` can be read. When it cannot (the kit home was deleted,
//     or the marker came from another machine), keeping it would send every agent that follows the route to a folder that
//     is not there, so this run's pair is recorded and a note names the old and the new path. Only that read decides: no
//     path spelling is compared or guessed from.
//
// CLAUDE CODE IS NOT INSTALLED AFTER THIS RUN (plan 34.1-08). No adapter in the target names a kit, so the marker's
// kitRoot is the only route an agent has to the kit (KIT_ROUTE). The kit fields (grugopsHome, kitRoot, installMode)
// are this run's values and kitVersion is read from the kit home exactly as in a run that wrote the kit, so the route
// names the kit home this run copied. The kit-true file entries are still carried verbatim (nextLedgerEntries keys
// that on KIT_WRITTEN alone): a run that wrote no kit file drops no record of one.
//
// A MALFORMED LEDGER IS WRITTEN BACK VERBATIM (WR-05's rule, D-33 (b)). A previous ledger that is
// present but malformed (readLedger) is one `verify` finding naming why, and it is written back exactly
// as found; this run records nothing new in it. Install never replaces a ledger it could not read with
// one that forgets what it recorded.
//
// ONLY INSTALL'S OWN MARKER IS REPLACED, AND EVERY MARKER IS BOUND (red-team B2/B3 of plan 33.1-33,
// brief DC-2). The marker records `target`, the real path of this directory (user-file.ts
// realTargetPath), after installMode. What is at the path now decides the write, by the one reader
// both binaries ask (install-marker.ts readInstallMarker):
//   ok          install's own marker for this directory: carried as described above;
//   absent      a fresh marker;
//   unbound     install's marker shape that is not this directory's record: written for another
//               directory, before markers carried `target`, or before the one ledger (a copied
//               .grugops/, a moved repository, an earlier build): NONE of its records is carried, as if
//               there were no marker, and it is replaced by a marker bound to this directory with the
//               one ledger; a note says so. Carrying it would launder another directory's records into
//               this one's (a copied file entry for README §1's hand-copied AGENTS.md would then remove
//               the user's file);
//   unreadable  not a readable JSON object, or a JSON object that could not be used as install's marker:
//               one holding none of install's fields (a user's `{"mine":1}`, `{}`), which install never wrote
//               (`foreign`, D-40, DI-18: left, and if it is the user's, theirs to keep), or install's record
//               with a field to fix by hand (a field install never writes, or the one ledger mixed with a
//               retired record). It is never written over. It is left byte for byte, and
//               writeAskRules() has counted a verify for it (exit 3). It used to be replaced, every
//               key lost, and reported `created`.
/**
 * reportMarkerUnchanged (plan 34.1-59, D-45, DI-25): THE ONE `skipped` line for the marker over a read install cannot
 * use, printed by writeMarker and by the pre-write refusal (refuseOverMarker). It words the cause the reader saw
 * (install-marker.ts markerDefectText of the read's defect) and points at the verify the run printed before it.
 */
function reportMarkerUnchanged(defect: MarkerDefect): void {
  report("skipped", `${MARKER_REL} (left unchanged — ${markerDefectText(defect)}; see the verify line above)`);
}

// Returns the kit root the marker records (under DRY_RUN, the one a real run would record), or null when this run recorded
// none, so the closing notes name the field reference at that path and never at one it did not record (plan 49-07,
// 2026-12-17, TIDY-01).
function writeMarker(): string | null {
  const markerRel = ".grugops/install.json";
  const previousMarker = readInstallMarker(TARGET);
  // WR-05: a marker that exists but cannot be read holds records this run cannot see. Overwriting it
  // would forget them, so it is left exactly as it is; writeAskRules() reported the verify finding.
  // D-37 (34.1 review CR-05, IN-33): whatever the read, the marker is still the record of the agents installed here, so
  // the line never calls it "not install's". It words the cause the reader saw (install-marker.ts markerDefectText of the
  // read's defect) and points at the never-remove verify askRulesStep printed. The one exception is a foreign read (D-40,
  // DI-18): a JSON object holding none of install's fields, whose owner clause says it was not written by install and, if
  // it is yours, to leave it, and whose verify says the same.
  // Reached only when the marker changed after this run's first read (PREVIOUS_MARKER_READ): over a marker that read
  // unusable then, install refused before any write (plan 34.1-59, D-45, DI-25, installRefusal) and never gets here.
  if (previousMarker.state === "unreadable") {
    reportMarkerUnchanged(previousMarker.defect);
    return null;
  }
  const here = realTargetPath(TARGET);
  if (here === null) {
    verify(`${markerRel}: the real path of ${TARGET} could not be read, so the marker could not be bound to it and was not written.`);
    return null;
  }
  if (previousMarker.state === "unbound") {
    report(
      "note",
      previousMarker.unboundBy === "other-directory" && previousMarker.boundTo !== null
        ? `${markerRel}: the marker there was written for another directory (${previousMarker.boundTo}), so none of its ` +
            `records was carried; it is replaced by a marker for this directory (${here})`
        : previousMarker.unboundBy === "no-ledger"
          ? `${markerRel}: the marker there has no install ledger (${previousMarker.why}), so none of its records was ` +
              `carried; it is replaced by a marker for this directory (${here}) with the install ledger. What an earlier ` +
              `install made here has no record, and uninstall leaves it and says so`
          : `${markerRel}: the marker there was written before install bound its marker to a directory, so none of its ` +
              `records was carried; it is replaced by a marker for this directory (${here}). What an earlier install made ` +
              `here has no record, and uninstall leaves it and says so`,
    );
  }
  const previousLedger: LedgerRead = readLedger(previousMarker.state === "ok" ? previousMarker.marker : null);
  if (previousLedger.state === "malformed") {
    // Reached only when the marker changed after this run's first read: over a malformed install ledger then, install
    // refused before any write (plan 34.1-59, 2026-10-17, D-45, D-46, installRefusal).
    // D-37 (34.1 review CR-06, plan 34.1-43): the marker is still the record of every agent installed here; the remedy is
    // the owner's never-remove wording (markerFixText), which names the ledger problem and the by-hand fix.
    const remedy = markerRemedy(previousMarker) ?? noMarkerRemedy("writeMarker");
    verify(
      `${markerRel} — the install ledger is malformed (${previousLedger.why}), so it was written back unchanged and ` +
        `nothing this run did was recorded. Uninstall will remove and edit nothing on it; ` +
        `${markerFixText(remedy, "re-run the installer")}.`,
    );
  }
  // The kit VERSION is read through readUserFile (red-team of plan 33.1-26, DC-3): the kit home and
  // the checkout are user-controlled paths. An absent kit VERSION falls back to the checkout's, as
  // before; any other unread state is a counted verify and the marker records an empty version.
  //
  // A KIT NOT WRITTEN KEEPS ITS VERSION (plan 33.1-32, D-32; red-team B2). When this run wrote no kit
  // file, the target's kit is still at the previous marker's version, so that version is written back
  // and the kit home's is not claimed; `--check` then reports the skew. With no previous string to
  // keep, no version is claimed at all (`ver` null: the field is not written; see the header).
  const prevString = (k: "kitVersion" | "kitRoot" | "grugopsHome" | "installMode"): string | null =>
    previousMarker.state === "ok" && typeof previousMarker.marker[k] === "string" ? (previousMarker.marker[k] as string) : null;
  const prevVer = prevString("kitVersion");
  // kitFromThisRun (plan 34.1-08): whether the kit fields describe the kit home this run copied. True when this run
  // wrote the Claude Code kit, and also when Claude Code is not installed here after this run (claudeAfter false): then
  // no adapter in the target names a kit, and the marker's kitRoot is the route every agent without an adapter follows
  // (KIT_ROUTE), so it names the kit this run copied, never an earlier run's.
  const claudeAfter = HOST_TOOLS.some((h) => h.adapter === "claude-kit" && AGENTS_AFTER.includes(h.id));
  const kitFromThisRun = KIT_WRITTEN || !claudeAfter;
  let ver: string | null = "";
  if (!kitFromThisRun) {
    ver = prevVer;
    report(
      "note",
      prevVer !== null
        ? `${markerRel}: kitVersion kept at "${prevVer}", because this run wrote no kit file`
        : `${markerRel}: no kitVersion recorded, because this run wrote no kit file and there is no earlier ` +
            `kit version to keep, so the version of the kit files in .claude is not known (install.js --check warns)`,
    );
  } else {
    const kitVerFile = join(KIT_ROOT, "VERSION");
    const srcVerFile = join(GRUGOPS_SRC, "agent-factory", "VERSION");
    const kitVer = readKitVersion(kitVerFile);
    const useVer = kitVer.present ? kitVer : readKitVersion(srcVerFile);
    if (useVer.problem !== null) {
      verify(
        `${markerRel}: the kit VERSION at ${kitVer.present ? kitVerFile : srcVerFile} ${useVer.problem}. It was not read, ` +
          `so the marker records an empty kitVersion.`,
      );
    } else {
      ver = useVer.firstLine;
    }
  }
  // The marker path itself is asked through readForWrite (red-team of plan 33.1-26, D-18): a link
  // there, or a non-directory where .grugops/ should be, is never written through.
  const markerPath = join(TARGET, ".grugops", "install.json");
  const markerGate = readForWrite(TARGET, markerPath);
  if (markerGate.state === "blocked") {
    verify(`${markerRel}: ${blockedAt(markerGate, markerPath)}. The marker was not written.`);
    return null;
  }
  // The kit fields describe the kit in the target: from this run when it wrote the kit or when Claude Code is not
  // installed here after it, else from the previous marker (see A RUN THAT WROTE NO KIT FILE above), and kitRoot with
  // grugopsHome only while the recorded kit root still resolves (RECOV-04, same place).
  const prevKitRoot = kitFromThisRun ? null : prevString("kitRoot");
  const keptKitRoot = prevKitRoot !== null && readUserFile(join(prevKitRoot, "roles", "orchestrator.md")).state === "ok" ? prevKitRoot : null;
  if (prevKitRoot !== null && keptKitRoot === null && !sameRecordedPath(prevKitRoot, KIT_ROOT)) {
    report(
      "note",
      printableLine(
        `${markerRel}: kitRoot ${prevKitRoot} does not resolve on this machine, so this run's kit root ${KIT_ROOT} ` +
          `${DRY_RUN ? "would be" : "was"} recorded; the Claude Code adapters in .claude still name the old kit until a run ` +
          `with --claude writes them`,
      ),
    );
  }
  if (DRY_RUN) {
    report("would-add", ".grugops/install.json (marker)");
    return keptKitRoot ?? KIT_ROOT;
  }
  const markerDirWhy = mkdirp(join(TARGET, ".grugops"));
  if (markerDirWhy !== null) {
    verify(`${markerRel}: ${markerDirWhy}. The marker was not written.`);
    return null;
  }
  // The ledger this write records, computed once (after the mkdirp above, so a .grugops/ it created is recorded): the
  // next entries, or none of this run's when the previous ledger is malformed and is written back raw.
  const nextEntries: LedgerEntry[] | null = previousLedger.state === "malformed" ? null : nextLedgerEntries(previousLedger);
  const knownAfter = AGENTS_AFTER.filter((id) => HOST_TOOLS.some((h) => h.id === id));
  const marker: InstallMarker = {
    ...(ver === null ? {} : { kitVersion: ver }),
    // Field order is kept stable.
    grugopsHome: keptKitRoot === null ? GRUGOPS_HOME : (prevString("grugopsHome") ?? GRUGOPS_HOME),
    kitRoot: keptKitRoot ?? KIT_ROOT,
    installMode: kitFromThisRun ? INSTALL_MODE : (prevString("installMode") ?? INSTALL_MODE),
    // D-10 (plan 46-05): the package spec an npx run installed from; a checkout run writes no `source` key, so a
    // checkout install's key order is unchanged.
    ...(NPX_VERSION === null ? {} : { source: npxSourceSpec(NPX_VERSION) }),
    target: here,
    // D-04 (plan 34.1-06), D-26 (plan 34.1-14), D-31 (plan 34.1-30, IN-26): `agents`, between target and ledger, from
    // the one derivation every marker write that sets the field asks (install-marker.ts agentsToRecord), over the
    // ledger this write records (nextEntries). Install keeps every agent installed before the run and every agent
    // chosen in it (`keep` is AGENTS_AFTER's registry ids, D-04), so a chosen agent whose every write was refused stays
    // recorded for a later `--yes` to retry. It also records again any agent that owns an entry the ledger still holds
    // (`known` adds, in registry order, the owners of every holding entry of nextEntries), so `agents` never
    // contradicts the ledger the marker carries (brief REC-1): a hand edit, or a marker written by the unreleased
    // round-0 uninstall, can leave such an agent out. For a shared entry with no owner in `keep` (the agent skill
    // Codex CLI and Antigravity CLI share) every owner is recorded: the ledger cannot tell which one install wrote it
    // for (install-marker.ts WHY A RECORDED FIELD), and recording both keeps the file removable per agent. A malformed
    // previous ledger is written back raw (nextEntries is null), so no owner is added from it.
    agents: agentsToRecord({
      known: HOST_TOOLS.filter((h) => knownAfter.includes(h.id) || (nextEntries ?? []).some((e) => entryHolds(e) && entryOwners(e).includes(h.id))).map((h) => h.id),
      keep: knownAfter,
      unknown: AGENTS_AFTER.filter((id) => !knownAfter.includes(id)),
      entries: nextEntries ?? [],
    }),
  };
  if (previousLedger.state === "malformed") {
    marker.ledger = previousLedger.raw;
  } else {
    marker.ledger = ledgerJson(nextEntries ?? []);
  }
  if (!writeTargetFile(markerPath, JSON.stringify(marker, null, 2) + "\n", markerGate.state, markerRel)) return null;
  report("created", ".grugops/install.json (marker)");
  return keptKitRoot ?? KIT_ROOT;
}

// nextLedgerEntries: the entries writeMarker records, from this run's maps and the previous `ok` (or
// absent) ledger, by the carry rules in writeMarker's header. Computed after writeMarker's mkdirp, so a
// .grugops/ that call created is recorded too.
function nextLedgerEntries(previous: LedgerRead): LedgerEntry[] {
  const out: LedgerEntry[] = [];
  // dir
  const dirs = new Set<string>(CREATED_DIRS);
  for (const e of entriesOfKind(previous, "dir")) {
    if (!START_HELD_DIRS.has(e.path)) continue; // empty, gone or not a real directory at the start: no proof
    if (directoryComponent(join(TARGET, ...e.path.split("/"))) === "fine") dirs.add(e.path);
  }
  for (const path of dirs) out.push({ path, kind: "dir" });
  // file: what this run wrote first, then the carried entries for paths it did not write.
  const files = new Map<string, LedgerEntry & { kind: "file" }>();
  for (const [path, content] of CREATED_FILES) files.set(path, { path, kind: "file", content, kit: false });
  if (KIT_WRITTEN) for (const [path, content] of KIT_FILES) if (!files.has(path)) files.set(path, { path, kind: "file", content, kit: true });
  const holds = (e: { readonly path: string; readonly content: string }): boolean => recordHolds(TARGET, join(TARGET, ...e.path.split("/")), e.content);
  for (const e of entriesOfKind(previous, "file")) {
    if (files.has(e.path)) continue;
    if (e.kit) {
      // A run that wrote no kit file carries every kit entry verbatim; one that wrote the kit carries an
      // entry it did not write only while it still holds its record.
      if (!KIT_WRITTEN || holds(e)) files.set(e.path, e);
    } else if (!APPENDED_FILES.has(e.path) && holds(e)) {
      files.set(e.path, e);
    }
  }
  out.push(...files.values());
  // block
  const blocks = new Map<string, AppendedBlock>(entriesOfKind(previous, "block").map((e) => [e.path, { block: e.block, separator: e.separator }]));
  for (const [path, record] of APPENDED_BLOCKS) blocks.set(path, record);
  for (const [path, b] of blocks) out.push({ path, kind: "block", block: b.block, separator: b.separator });
  // gemini (plan 33.1-29; phase 34.1 D-12). Install no longer reads or writes .gemini/settings.json, so this run
  // learned nothing about the file and changed nothing in it. An earlier install's gemini entry (a created file or an
  // appended AGENTS.md entry) is therefore carried VERBATIM, field for field: that is not a carry by presence, because
  // no read here could prove or disprove the record, and only uninstall acts on it (it edits or deletes the file only
  // while the file still holds what the entry records, uninstall.ts unmergeGemini). A ledger with no gemini entry,
  // and a fresh marker, get none.
  const prevGemini: GeminiLedger | undefined = entryAt(previous, GEMINI_SETTINGS_REL, "gemini");
  if (prevGemini !== undefined) out.push(geminiEntry(prevGemini));
  // ask-rules (D-18): what writeAskRules() computed (null: no entry). When writeAskRules did not run (Claude Code is not
  // chosen in this run, plan 34.1-08), this run read and wrote nothing in .claude/settings.json and learned nothing
  // about it, so an earlier install's ask-rules entry is carried VERBATIM, as the gemini entry above is: an agent not
  // named keeps its record (D-04), and only uninstall acts on it.
  if (ASK_RULES_RAN) {
    if (ASK_LEDGER !== null) out.push(askRulesEntry(ASK_LEDGER));
  } else {
    const prevAsk: AskRuleLedger | undefined = entryAt(previous, ASK_RULES_REL, "ask-rules");
    if (prevAsk !== undefined) out.push(askRulesEntry(prevAsk));
  }
  // opencode-permission (phase 34.1, D-14): what writeOpenCodePermission() decided (null: no entry). When it did not run
  // (OpenCode is not chosen in this run), this run read and wrote nothing in opencode.json, so an earlier install's entry
  // is carried VERBATIM, as the ask-rules entry above is (D-04).
  if (OPENCODE_RAN) {
    if (OPENCODE_LEDGER !== null) out.push(opencodePermissionEntry(OPENCODE_LEDGER));
  } else {
    const prevOpenCode: OpenCodePermissionLedger | undefined = entryAt(previous, OPENCODE_CONFIG_REL, "opencode-permission");
    if (prevOpenCode !== undefined) out.push(opencodePermissionEntry(prevOpenCode));
  }
  // backup (plan 33.1-40): the previous ledger's backup entries whose path still holds something
  // (carriedBackups), with this run's BACKUPS over them, outermost only. A carried entry keeps its own
  // content record: prune compares the backup with what install recorded when it made it, never with what
  // is there now.
  const backups = new Map<string, BackupEntry>(carriedBackups(previous, TARGET).map((e) => [e.path, e]));
  for (const [path, e] of BACKUPS) backups.set(path, e);
  out.push(...outermostBackups([...backups.values()]));
  return out;
}

// ---------------------------------------------------------------------------
// Phase-17 Plan 03 — `--update` (UPD-01, D-05/D-06/D-07) + `--prune-old-kit` (D-10).
//
// `--update` refreshes the central $GRUGOPS_HOME kit IN PLACE and is KIT-HOME-ONLY (D-05): it never
// touches a repo's per-repo state (no --target write, no seedState / no materializeAdapter / no
// marker). It is single-source — it is copyKit(retainBackup=true), so the displaced kit is retained
// as a timestamped backup when it DIFFERS (D-06) and is a true no-op when identical (D-09). On a
// downgrade (the running checkout VERSION is older than the installed kit VERSION) it warns in clear
// voice naming BOTH versions, then PROCEEDS (no refusal/negotiation — D-07; SKEW-01 deferred). Every
// string is CLEAR PROFESSIONAL VOICE (safety surface; this runs as `node install/install.js --update`).
// ---------------------------------------------------------------------------

// readKitVersion: head -n 1 of a kit's VERSION file, the ONE reader writeMarker, the doctor and
// --update share. `version` is the trimmed first line ("" when absent or unread — an absent VERSION
// simply yields no version delta); `firstLine` is the untrimmed first line writeMarker records.
//
// Red-team of plan 33.1-26 (DC-3): the kit home is a user-controlled path, and this used to be a raw
// read. A FIFO at VERSION hung --check and --update (or released a writer blocked on it and printed
// the writer's bytes as the kit version), and a link to /dev/zero grew memory without bound. It now
// goes through readUserFile, and every state but `ok` and `absent` comes back as `problem`, worded
// once, for the caller to report as a warning or a verify.
interface KitVersionRead {
  readonly present: boolean;
  readonly version: string;
  readonly firstLine: string;
  readonly problem: string | null;
}
function readKitVersion(verFile: string): KitVersionRead {
  const read = readUserFile(verFile);
  if (read.state === "absent") return { present: false, version: "", firstLine: "", problem: null };
  if (read.state !== "ok") return { present: true, version: "", firstLine: "", problem: unreadState(read) };
  const firstLine = read.text.split("\n")[0];
  return { present: true, version: firstLine.trim(), firstLine, problem: null };
}

// isDowngrade: true ONLY when both versions parse as dotted numeric SemVer-ish triples AND the
// source (running checkout) is strictly numerically older than the installed kit. Conservative:
// any unparseable version, a pre-release/build suffix that does not parse, or equal versions →
// false (we do not warn-on-downgrade when we cannot prove a downgrade — D-07 SKEW-01 deferred).
function isDowngrade(installed: string, source: string): boolean {
  const parse = (v: string): number[] | null => {
    const core = v.split(/[-+]/, 1)[0]; // drop any -prerelease / +build suffix
    const parts = core.split(".");
    if (parts.length === 0) return null;
    const nums: number[] = [];
    for (const p of parts) {
      if (!/^\d+$/.test(p)) return null;
      nums.push(Number(p));
    }
    return nums;
  };
  const a = parse(installed);
  const b = parse(source);
  if (!a || !b) return false;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const ai = a[i] ?? 0;
    const bi = b[i] ?? 0;
    if (bi < ai) return true; // source older at the first differing component → downgrade
    if (bi > ai) return false; // source newer → not a downgrade
  }
  return false; // equal → not a downgrade
}

// updateKitHome: the kit-home-only refresh (D-05). Read the installed kit VERSION and the running
// source VERSION; on a proven downgrade warn (clear voice, naming both), then PROCEED. Then
// copyKit(true) — the retain path keeps the displaced kit as a timestamped backup when it differs
// (D-06) and is a no-op when identical (D-09). NOTHING else: no target write, no seed, no adapter,
// no marker. DRY_RUN-safe (copyKit short-circuits; the downgrade warning still prints the plan).
function updateKitHome(): void {
  const installedRead = readKitVersion(join(KIT_ROOT, "VERSION"));
  const sourceRead = readKitVersion(join(GRUGOPS_SRC, "agent-factory", "VERSION"));
  // Plan 46-05 (D-12): under npx the source is the running package, named by its spec, in the label and the sentence.
  const sourceLabel = NPX_VERSION === null ? "running checkout" : `running package grugops@${NPX_VERSION}`;
  for (const [what, file, r] of [
    ["installed kit", join(KIT_ROOT, "VERSION"), installedRead],
    [sourceLabel, join(GRUGOPS_SRC, "agent-factory", "VERSION"), sourceRead],
  ] as const) {
    if (r.problem !== null) {
      report(
        "warning",
        `the ${what} VERSION at ${file} ${r.problem}. It was not read, so no downgrade check was made; ` +
          `the refresh proceeds as it would with no VERSION.`,
      );
    }
  }
  const installedVer = installedRead.version;
  const sourceVer = sourceRead.version;
  if (installedVer !== "" && sourceVer !== "" && isDowngrade(installedVer, sourceVer)) {
    report(
      "warning",
      `the ${sourceLabel} (${sourceVer}) is OLDER than the installed kit (${installedVer}). ` +
        `Proceeding to refresh the kit to ${sourceVer} — the displaced kit is retained as a timestamped backup ` +
        `(remove it later with --prune-old-kit).`,
    );
  }
  copyKit(true);
}

// The kit sets, derived ONCE by readdirSync over $GRUGOPS_SRC (KIT-02 / D-18). Declared here, above
// the --migrate branch, because a --migrate over an old layout builds its kit plan before any
// migration step (red-team B1 of plan 33.1-31), and buildKitPlan reads these.
const SRC_SKILLS = srcSkillNames(GRUGOPS_SRC);
const SRC_ADAPTERS = srcAdapterFiles(GRUGOPS_SRC);
// The nested walk returns FOUR things, not one (D-35/D-36, and `unreadable` per D-41/CR-02): the
// member set, the paths it declined to descend into, the paths it could not READ, and whether it
// hit its work bound. All four are reported — a walk that reported only the first would be back to
// dropping members without naming them, and for three rounds `unreadable` was the one of the four
// that had no channel at all. The last three are kit-plan refusals (red-team (c) of plan 33.1-31).
const SRC_NESTED = srcNestedAdapterFiles(GRUGOPS_SRC);
const SRC_NESTED_ADAPTERS = SRC_NESTED.files;

// --- --migrate branch (MIGR-01, Plan 17-02) --------------------------------------------------
// Placed AFTER the always-on D-07 self-checkout guard and the doctor early-exit, BEFORE the run
// banner + the `-- kit --` block, so migrate operates on a real user repo and keeps the guard
// (Pitfall 4). It is pure orchestration around the unchanged install run (D-02): it never forks the
// copyKit→materializeAdapter→seedState→writeMarker sequence below.
//   - isMigrated → already two-root. Do NOT re-run install (D-12 no re-mutate). If a leftover
//     LIVE in-repo agent-factory/ remains (half-state) warn in clear voice that it must be removed
//     by hand — prune removes only backups install recorded, never a live kit (WR-01) — else report
//     already-migrated. Either way exit 0.
//   - isOldLayout → the pre-check first (the config carry and the whole kit plan; any refusal and
//     nothing is migrated, exit 3), then migratePreSteps() (config-move + in-repo-kit backup), then
//     FALL THROUGH into the existing install run (which copies the fresh kit, D-01).
//   - isClean (or anything else) → FALL THROUGH into the existing install run unchanged (D-11).
//
// START_HELD_DIRS (red-team of plan 33.1-28, R1, brief DC-2) is taken HERE, before this run's first
// change to the target (the --migrate pre-steps below are the earliest). It is the set of the previous
// ledger's dir entries that are, right now, a real directory (not a link, nothing but real
// directories on the way) holding at least one entry. writeMarker() carries a previous dir
// entry forward only when it is in this set. Install never leaves a directory it created empty, so
// one found empty at the start of a run was emptied, or deleted and made again, since the record was
// written; nothing is left to show it is still the directory install created, so the entry is
// dropped and uninstall leaves the directory (the safe direction). Taken later in the run, the answer
// would count what this run itself wrote into the directory.
//
// PREVIOUS_LEDGER (plan 33.1-37 Task 4) is the same read, kept: the target's install ledger as this run found
// it, before any change. kitDestDecision asks it (carriedKitRecord) whether an identical kit file is a carry.
// PREVIOUS_MARKER_READ (plan 34.1-06) is the one read of the marker both come from: the installed set (INSTALLED_BEFORE
// below) and the ledger are answered from the same bytes.
const PREVIOUS_MARKER_READ: InstallMarkerRead = readInstallMarker(TARGET);
const PREVIOUS_LEDGER: LedgerRead = readLedger(PREVIOUS_MARKER_READ.state === "ok" ? PREVIOUS_MARKER_READ.marker : null);
const START_HELD_DIRS: ReadonlySet<string> = (() => {
  const held = new Set<string>();
  const ledger = PREVIOUS_LEDGER;
  for (const { path: rel } of entriesOfKind(ledger, "dir")) {
    const p = join(TARGET, ...rel.split("/"));
    if (wayTo(TARGET, p) !== null || directoryComponent(p) !== "fine") continue;
    try {
      if (readdirSync(p).length > 0) held.add(rel);
    } catch {
      // unreadable: not shown to be held, so not carried
    }
  }
  return held;
})();

// --- which agents this run is for (phase 34.1, D-03, D-04) ---------------------------------------------------------
// THE CHAIN, first match wins:
//   1. the agents named by flag (SELECTED_BY_FLAG, D-01);
//   2. the agents installed here before this run, as the one derivation answers it (install-marker.ts
//      installedAgents over PREVIOUS_MARKER_READ and PREVIOUS_LEDGER: recorded in the marker's `agents` field);
//   3. the agents detected in the target (detectedHosts: each registry row's `detect` path is present);
//   4. none of these: refuseSelection, which exits 1 before the run banner and before any write in the target or the
//      kit home, naming every per-agent flag. An empty repository is never installed for every agent by default.
//      Over a marker install cannot use (INSTALL_REFUSAL below, plan 34.1-61, 2026-10-17, D-47, WR-42) refuseSelection
//      refuses through the pre-write refusal instead: exit 3, the marker's verify, and a closing that names no agent.
// Computed HERE, after the read-only guards and before the --migrate branch, whose pre-steps are this run's first
// change.
// AT A TERMINAL (D-02, plan 34.1-12): with standard input and standard output both terminals, no agent flag and no
// `--yes` (AGENT_LIST_AT_TERMINAL), steps 2 to 4 are replaced by the checkbox list (pickAgents over agent-picker.ts
// pickerRows): every registry agent, the installed (step 2) and detected (step 3) ones pre-checked and labelled why. The
// checked agents are chosen "chosen at the prompt". A cancelled list (Ctrl-C or end of input) and an empty confirmed list
// both refuse through refuseSelection, before anything is written: exit 1, or, over a marker install cannot use, exit 3
// through the pre-write refusal (plan 34.1-61, D-47, WR-42).
// Each chosen agent carries the reason it was chosen; the run banner prints both (research Pitfall 7), so a
// detection-driven choice is visible.
const INSTALLED_BEFORE: InstalledAgents = installedAgents(PREVIOUS_MARKER_READ, PREVIOUS_LEDGER);
const INSTALLED_IDS_BEFORE: readonly string[] = INSTALLED_BEFORE.ids;

// INSTALL_REFUSAL: the one decision of the pre-write refusal (install-marker.ts installRefusal, plan 34.1-59, D-45 item 3,
// D-46), asked ONCE, here, before the agents are chosen (plan 34.1-61, 2026-10-17, D-47, WR-42), so that a run whose
// agents cannot be chosen refuses through it too. See THE PRE-WRITE REFUSAL below for where it is printed.
const INSTALL_REFUSAL: MarkerRemedy | null = installRefusal(PREVIOUS_MARKER_READ);

// refuseSelection: THE ONE EXIT for every selection refusal (D-03; the checkbox list of plan 34.1-12 reuses it). It
// first asks INSTALL_REFUSAL (plan 34.1-61, 2026-10-17, D-47, WR-42): over a marker install cannot use it refuses
// through refuseOverMarker (exit 3, the marker's verify), naming no agent, because none was chosen; the run could not
// read the record, so it says nothing about what the record holds. Otherwise one stderr sentence, `why` followed by
// every per-agent flag, derived from the registry, then exit 1. Nothing has been written when it runs.
function refuseSelection(why: string): never {
  if (INSTALL_REFUSAL !== null) refuseOverMarker(PREVIOUS_MARKER_READ, INSTALL_REFUSAL, []);
  const flags = HOST_TOOLS.map(agentFlag);
  // The example is built by agentCommand (host-tools.ts), the one builder of a printed command that names agents (D-26,
  // brief MSG-1), for the first registry row, with this run's target.
  process.stderr.write(
    `install.js: ${why} Name the agents to install for with one or more of: ${flags.join(", ")}, for example ` +
      `\`${agentCommand("install.js", TARGET, [HOST_TOOLS[0]], COMMAND_CONTEXT)}\`.\n`,
  );
  process.exit(1);
}

// AGENT_LIST_AT_TERMINAL (plan 34.1-61, 2026-10-17, D-47, WR-41): the agent-list gate, the one copy of its condition. True
// when no agent flag was given, `--yes` was not given, and standard input and standard output are both terminals; then
// SELECTION_WHY's initializer shows the agent list (pickAgents) instead of steps 2 to 4 of the chain.
const AGENT_LIST_AT_TERMINAL: boolean = SELECTED_BY_FLAG.size === 0 && !YES && process.stdin.isTTY === true && process.stdout.isTTY === true;

const SELECTION_WHY: ReadonlyMap<string, string> = (() => {
  const why = new Map<string, string>();
  if (SELECTED_BY_FLAG.size > 0) {
    for (const h of HOST_TOOLS) if (SELECTED_BY_FLAG.has(h.id)) why.set(h.id, "named by flag");
    return why;
  }
  if (AGENT_LIST_AT_TERMINAL) {
    const detectedIds = new Set(detectedHosts().map((h) => h.id));
    const list = pickerRows(HOST_TOOLS, new Set(INSTALLED_IDS_BEFORE), detectedIds);
    const answer = pickAgents(list.rows, list.checked);
    if (answer === null) return refuseSelection("the agent list was cancelled, so nothing was installed.");
    HOST_TOOLS.forEach((h, i) => {
      if (answer[i] === true) why.set(h.id, "chosen at the prompt");
    });
    if (why.size > 0) return why;
    return refuseSelection("no agent was checked at the agent list, so nothing was installed.");
  }
  if (INSTALLED_BEFORE.ids.length > 0) {
    // A legacy install (a marker written before this phase, with a usable ledger and no `agents` field) counts as the
    // hosts of install-marker.ts LEGACY_ADAPTER_KINDS (D-23); the reason names them from the registry, so the banner
    // says on every such run that the choice came from that rule.
    const legacyNames = HOST_TOOLS.filter((h) => INSTALLED_IDS_BEFORE.includes(h.id)).map((h) => h.shortName);
    const legacyList =
      legacyNames.length > 1 ? `${legacyNames.slice(0, -1).join(", ")} and ${legacyNames[legacyNames.length - 1]}` : legacyNames.join("");
    const reason =
      INSTALLED_BEFORE.source === "legacy" ? `installed before this release (${legacyList}; see "Which agents an unattended install is for" in install/README.md)` : `recorded in ${MARKER_REL}`;
    for (const id of INSTALLED_BEFORE.ids) why.set(id, reason);
    return why;
  }
  for (const h of detectedHosts()) why.set(h.id, `detected: ${h.detect}`);
  if (why.size > 0) return why;
  return refuseSelection(
    `no agent was named, none is recorded in ${MARKER_REL} and none was detected in the target ${TARGET}, so ` +
      `nothing was installed.`,
  );
})();

/** The agents this run installs for, in registry order (D-03). */
const SELECTION: readonly HostTool[] = HOST_TOOLS.filter((h) => SELECTION_WHY.has(h.id));

// SELECTION_NAMED_BY_USER (plan 34.1-61, 2026-10-17, D-47, WR-41): whether the user named this run's agents, by agent flag
// or at the agent list. A run that got past the list has agents chosen at the prompt, because a cancelled or empty list
// already refused. Otherwise the agents came from the record or from detection, which are this run's own choice, and
// over a marker install cannot use the record was not read; so the pre-write refusal's closing names the agents only
// when this is true, and otherwise prints the install command with no agent flag.
const SELECTION_NAMED_BY_USER: boolean = SELECTED_BY_FLAG.size > 0 || AGENT_LIST_AT_TERMINAL;

// AGENTS_AFTER (D-04): install's `keep` input to install-marker.ts agentsToRecord, which gives the `agents` field
// writeMarker records (D-26, plan 34.1-14). The registry-ordered union of the agents installed before this run and the
// agents chosen in it, followed by the recorded ids the registry does not know, verbatim: install only adds, so naming
// fewer agents never removes one from the record, and an unknown id is kept, never acted on. Because install keeps
// every recorded agent (D-04), a chosen agent whose every write was refused stays recorded and a later `--yes`
// re-chooses it: the field means "chosen and not yet removed", as install-marker.ts THE `agents` FIELD and
// install/README.md "Which agents an unattended install is for" say (D-26).
const AGENTS_AFTER: readonly string[] = [
  ...HOST_TOOLS.filter((h) => INSTALLED_IDS_BEFORE.includes(h.id) || SELECTION.includes(h)).map((h) => h.id),
  ...(INSTALLED_BEFORE.source === "recorded" ? INSTALLED_BEFORE.unknown : []),
];

// SELECTED_KINDS (plan 34.1-08, D-06, D-10): the adapter kinds of the agents this run is for. THE ONE GATE of every
// per-agent write below: the Claude Code kit (skills and adapters), the CLAUDE.md start-here block and the Claude Code
// ask rules only for `claude-kit`; the Copilot pointer block only for `copilot-pointer`; each whole-file entry, a launch
// agent included, only for the chosen agents whose hostPointers name it (wholeFileEntryRels(SELECTION)). The shared footprint (the kit home, AGENTS.md
// by its own rules, the seeded state, tools/grugops/ and the marker) is written whatever is chosen. An agent not chosen
// in this run is never written to and never removed from (D-04): its files are left as they are, and its ledger
// entries are carried by nextLedgerEntries' rules.
const SELECTED_KINDS: ReadonlySet<HostAdapterKind> = new Set(SELECTION.map((h) => h.adapter));

// THE PRE-WRITE REFUSAL (plan 34.1-59, 2026-10-14, D-45 item 3, DI-25, UAT G-34.1-16). Install writes only what it can
// record in .grugops/install.json, so over a marker read it cannot record into it writes nothing at all. Until plan
// 34.1-59 install over such a marker (a user's own JSON object, a trailing comma, a link, a directory, and, by D-46,
// install's own marker whose install ledger is malformed) printed a verify, left the marker byte for byte and then wrote
// the whole footprint (the kit home, AGENTS.md, memory-bank/, the pre-v3 state root, tools/grugops/, the chosen agents'
// entries) with no record, so no later uninstall could take any of it out.
// install-marker.ts installRefusal is the one decision; it is decided ONCE, as INSTALL_REFUSAL, before the agents are
// chosen (plan 34.1-61, 2026-10-17, D-47, WR-42). It is printed in one of two places, both before the --migrate branch
// (whose pre-steps are this run's first change), the run banner, the kit copy and every write in the target:
//   - by refuseSelection, when no agent can be chosen (nothing recorded or detected unattended, the agent list cancelled
//     or confirmed empty): no agent was chosen, so the closing names none. Until plan 34.1-61 such a run exited 1 with
//     the selection refusal's sentence, which claimed "none is recorded" in a marker the run could not read, and printed
//     no verify about the marker;
//   - otherwise right after the selection, below, naming this run's agents only when the user named them
//     (SELECTION_NAMED_BY_USER: by agent flag or at the agent list, plan 34.1-61, D-47, WR-41). Agents chosen from the
//     record or by detection are not named: over a marker install cannot use the record was not read, so a command for
//     the detected agents installed an agent the repository never had, while the verify's "re-run the installer" picks
//     the record. The agent list stays where it is, before the refusal.
// DRY_RUN reports the same refusal. The later per-site arms for an unusable marker or a malformed install ledger
// (writeAskRules, askRulesStep, writeMarker, writeOpenCodePermission, kitPreflight) stay, for a marker that changes
// during the run; refuseOverMarker exits, so a run that reaches them read a usable marker here.
//
// refuseOverMarker prints the run header (target, and DRY_RUN's mode line), one verify in the owner's wording
// (`.grugops/install.json` plus markerUnusableText of the read, why nothing was written, then markerFixText's remedy:
// fix by hand and never delete, or for a foreign read "not written by install; if it is yours, leave it" with no next
// step), the marker's own skipped line (reportMarkerUnchanged), and the INCOMPLETE banner of the run's kind: for a
// `--migrate` run the migrate banner (printMigrateIncomplete) with the --migrate command, otherwise the install banner
// (printInstallIncomplete) with the install command (plan 34.1-61, 2026-10-17, D-47, WR-43). After every read but a
// foreign one the command names the agents passed as `named` and nothing else (an empty `named` gives the command with
// no agent flag); a foreign read's closing names no command (D-44, D-45: a user's own file has nothing to fix, so no
// step follows "leave it"). Then it halts, exit 3, as the --update branch does
// after its report: a mid-script exit, because the run must not go on to its first write. It may run from inside the
// selection (refuseSelection), so neither it nor anything it calls reads SELECTION, SELECTION_WHY, AGENTS_AFTER or
// SELECTED_KINDS: the agents reach it only as `named` (plan 34.1-61, D-47).
//
// D-46 (human, 2026-10-17, plan 34.1-59 Task 2, option-a): an `ok` marker whose install ledger is malformed is refused
// too, because install over it wrote the chosen agents' files with the ledger written back unchanged, so nothing it
// wrote was recorded. Its verify words the cause as writeMarker's malformed-ledger verify does ("the install ledger is
// malformed (<readLedger's why>)"), with the same "nothing was installed" clause and the owner's remedy after it.
function refuseOverMarker(read: InstallMarkerRead, remedy: MarkerRemedy, named: readonly HostTool[]): never {
  // readLedger's why, for an `ok` read (the one other read installRefusal answers, D-46).
  let ledgerWhy = "";
  if (read.state === "ok") {
    const ledger = readLedger(read.marker);
    if (ledger.state !== "malformed") {
      throw new Error("refuseOverMarker: installRefusal answered for an ok marker read whose install ledger is not malformed");
    }
    ledgerWhy = ledger.why ?? "";
  } else if (read.state !== "unreadable") {
    throw new Error(`refuseOverMarker: installRefusal answered for a ${read.state} marker read, which this site does not word`);
  }
  console.log("== grugops install ==");
  console.log(`target: ${TARGET}`);
  if (DRY_RUN) console.log("mode:   DRY_RUN (no filesystem changes)");
  console.log("\n-- install marker (read before any write) --");
  verify(
    `${read.state === "unreadable" ? `${MARKER_REL} ${markerUnusableText(read)}` : `${MARKER_REL} — the install ledger is malformed (${ledgerWhy})`}, ` +
      `so nothing was installed: install records every file it writes in ` +
      `${MARKER_REL} and cannot record into this one, so it wrote nothing in the target or the kit home. ` +
      `${markerFixText(remedy, "re-run the installer")}.`,
  );
  reportMarkerUnchanged(remedy.defect);
  // The closing by run kind (plan 34.1-61, 2026-10-17, D-47, WR-43): a run the user started as a migration gets the
  // migrate banner and the --migrate command, so the command run as printed migrates (an old layout's config carry and
  // agent-factory/ backup, the handoffs backup) instead of running an ordinary install.
  if (MIGRATE) printMigrateIncomplete(remedy.defect !== "foreign", named);
  else printInstallIncomplete(remedy.defect !== "foreign", named);
  // A MID-SCRIPT EXIT (plan 34.1-59, D-45, DI-25): nothing may run after the refusal. Its output is a few lines.
  process.exit(VERIFY_FINDINGS > 0 ? 3 : 0);
}
if (INSTALL_REFUSAL !== null) refuseOverMarker(PREVIOUS_MARKER_READ, INSTALL_REFUSAL, SELECTION_NAMED_BY_USER ? SELECTION : []);

// ── PI REQUIRES pi-subagents (phase 47, plan 47-11, D-25) ────────────────────────────────────────────────────────────
// Pi's role sub-agent files under `.pi/agents/` work only through the third-party `pi-subagents` package, which grugops
// never installs. When this run's selection includes Pi, piSubagentsDeclared reads the two files Pi reads package
// declarations from (read-only; no subprocess). When the package is not declared:
//   - the user named Pi (by `--pi` or at the agent list, SELECTION_NAMED_BY_USER): the whole run is refused here, before
//     any write, with exit 1 and the remedy (refusePiWithoutPackage), the same under DRY_RUN;
//   - Pi was selected without being named (detected, or recorded by an earlier run): the run goes on, because install is
//     additive and the user did not ask for Pi in this run, but no file of Pi's sub-agent set is written, refreshed or
//     retired (writeHostSubagentSets skips Pi), and one counted verify (PI_SET_VERIFY) says why, so the run ends
//     INCOMPLETE with exit 3. Pi's prompt template and launch file are still written.
const PI_CHECK: ReturnType<typeof piSubagentsDeclared> | null = SELECTION.some((h) => h.id === "pi") ? piSubagentsDeclared(TARGET) : null;
const PI_SET_UNDECLARED: boolean = PI_CHECK !== null && !PI_CHECK.declared;

/** The remedy and notes both arms print: the install command on its own line, the review note, the floor and trust. */
function piSubagentsRemedy(check: NonNullable<typeof PI_CHECK>, indent: string): string {
  const lines = [
    `Install the package yourself with:`,
    `    pi install npm:pi-subagents`,
    `Pi packages run code on your machine, so review the package source first ` +
      `(https://pi.dev/packages/pi-subagents, https://github.com/nicobailon/pi-subagents). grugops never installs it.`,
    `pi-subagents needs Pi 1.2.0 or later. Pi ignores project agents when project trust is declined.`,
    `Files read: ${check.read.join(", ")}.`,
    ...check.otherSource.map(
      (f) =>
        `A packages entry in ${f} names a pi-subagents package from another source, which install does not count: only ` +
        `npm:pi-subagents and github.com/nicobailon/pi-subagents (as a git: or https source) count.`,
    ),
    ...check.problems.map((p) => `Problem: ${p}.`),
  ];
  return lines.map((l) => `${indent}${l}`).join("\n");
}

// The refusal of a run that named Pi without the package (D-25). A MID-SCRIPT EXIT, like refuseSelection: nothing is
// written in the target or the kit home before it, and nothing runs after it.
function refusePiWithoutPackage(check: NonNullable<typeof PI_CHECK>): never {
  process.stderr.write(
    `install.js: the Pi sub-agents need the pi-subagents package, and it is not declared in the files install read, ` +
      `so nothing was installed.\n${piSubagentsRemedy(check, "  ")}\n`,
  );
  process.exit(1);
}
if (PI_CHECK !== null && PI_SET_UNDECLARED && SELECTION_NAMED_BY_USER) refusePiWithoutPackage(PI_CHECK);

// ── THE V3 STATE MIGRATE (phase 38, plan 38-03, 2026-10-28, D-07, D-10, D-11, D-17, D-21) ──────────────────────────
// A --migrate on a repository whose planning state is still in the pre-v3 layout (stateLayout() answers `pre-v3`)
// moves that state to the v3 layout in the same run. It is not run on an installed two-root repository (isMigrated):
// that one still stops at the already-migrated arm (plan 38-07 changes that gate).
//
// READ ONCE, BEFORE THE PRE-CHECK (readMigrateInputs). The pre-v3 root is walked with lstatSync and readdirSync only,
// following no link. Every regular file is read through readUserFile. A link, a special file, an entry that cannot
// be read, or an entry whose name holds a control character (CONTROL_CHAR_IN_NAME) is a refusal naming its path. The walk records treeRecord of the whole root and of each file, the progress
// file's bytes, the kit seed's NFR catalog and traceability bytes (from the kit source, the bytes copyKit puts at
// KIT_ROOT/seed), and the migration date, the UTC date of this run.
//
// ONE PRE-CHECK (D-11). planStateMigrate plans the split. Its refusals, its proof's reasons, an entry already at
// STATE_ROOT_REL and an existing staging directory join the --migrate pre-check, beside the vendored-kit arm's config
// carry and kit plan, so every refusal of either arm is found before the first change.
//
// STAGE, RE-PROVE, COMMIT, PROVE AGAIN, MARK (runStateMigrate, in the install run before the state seed, D-10, D-17):
//   (a) MEMORY_BANK_REL is made when absent, then MIGRATE_STAGING_REL with a non-recursive mkdir, so an existing
//       staging directory stops the run;
//   (b) each planned write is written inside the staging directory with an exclusive create;
//   (c) each staged file is read back through readUserFile and proveStateMigrate runs over the bytes read back;
//   (d) the pre-v3 root's treeRecord and the progress bytes are taken again, and a difference from the first read
//       stops the run;
//   (e) the staging directory gets MIGRATE_COMMIT_PLAN_NAME, one `{from} TAB {to}` line per rename, in commit order;
//   (f) the commit: the whole pre-v3 root is renamed to STATE_ROOT_REL, then each archive move, then each staged
//       write to its path, one call per step class so a failure names its class (plan 38-06). Every rename first asks lstat that its destination is absent (a POSIX rename replaces what
//       is there), and every directory and rename is recorded, in order, in the journal;
//   (g) the post-commit proof: every original file's content record, taken before the commit, equals the record at
//       the home the plan gives it (a `prefix` home begins with the original's bytes), and every written file holds
//       the planned bytes;
//   (g2) the trace render (plan 38-06, D-18, amending D-05): renderMigratedTrace runs the KIT-SOURCE trace renderer,
//       the RUNNABLES row whose destination is tools/grugops/trace-render.js joined to GRUGOPS_SRC, never the
//       repository's own copy (a file the repository controls, T-38-13), with process.execPath, the argument array
//       [script, TARGET] and no shell, against the committed target (trace-render reads only fixed folders under the
//       root and refuses links on them, so it cannot run against the staging directory). Only exit 0 is a pass. Exit 1
//       (a finding: the index would not be fresh), exit 2, a signal or a spawn error is a failure that undoes the
//       commit like any other in (f) to (h); the files the render added to TRACE_DIR_REL, and that directory when the
//       render made it, are taken away first, and the index and trace files it changed, removed or created are put
//       back from the bytes read just before it ran (discardRenderedTrace), so the undo finds the tree as the commit
//       left it. After a pass, every trace file budgetEntryNames keeps is measured
//       against BUDGETS.traceBytes and joins the D-07 closing list;
//   (h) LAYOUT_MARKER_REL is written with LAYOUT_MARKER_CONTENT and one LF, exclusive create, last;
//   (i) the commit plan file and the empty staging directories are taken away; anything left is a note, never an
//       undo.
// A failure in (a) to (d) takes away only the staging directory (and MEMORY_BANK_REL when this run made it). A
// failure in (f) to (h) undoes the journal in reverse (each rename back, each directory it made), then takes away the
// staging directory. Either is a verify naming the step and the reason, and no marker is written. An undo step that
// fails is its own verify naming both paths, and the staging directory with its commit plan is left for the human. A
// failed arm never exits: the run goes on, the state seed finds the pre-v3 layout again and seeds nothing beside it,
// and the closing is INCOMPLETE. No state file is recorded in the install ledger (the state seed records none either;
// uninstall keeps MEMORY_BANK_REL).

// MIGRATE_COMMIT_PLAN_NAME is declared above the plain-install refusal, which names it too (plan 38-08).

/** What readMigrateInputs read, once, before the pre-check. */
type MigrateRead = {
  readonly inputs: MigrateInputs;
  /** treeRecord of the pre-v3 root as it was read; null when it could not be recorded (then a refusal says so). */
  readonly treeBefore: string | null;
  /** treeRecord of each original file, by its target-relative POSIX path. */
  readonly records: ReadonlyMap<string, string | null>;
  /** The progress file's bytes as read, or null when there was none. */
  readonly progressBefore: Buffer | null;
  readonly refusals: readonly string[];
};

/**
 * The context archive alone (plan 38-10): planned by the --migrate pre-check on a state already on the v3 layout with a
 * valid marker, run in the state migrate section (runContextArchive). CONTEXT_MOVED counts the folders it moved.
 */
let CONTEXT_ARCHIVE: ContextArchiveRun | null = null;
let CONTEXT_MOVED = 0;

/** The planned v3 state migrate: made by the --migrate pre-check, executed by the install run (runStateMigrate). */
let STATE_MIGRATE: { readonly plan: MigratePlan; readonly read: MigrateRead; readonly context: ContextArchiveRun | null } | null = null;

/** `text` safe in one printed line: control characters taken out. */
const oneLine = (text: string): string => stripControlChars(text, false);

/** A C0 or C1 control character, or DEL: a pre-v3 entry whose name holds one is refused by readMigrateInputs. */
const CONTROL_CHAR_IN_NAME = /[\u0000-\u001f\u007f-\u009f]/;

/** The absolute path of a target-relative POSIX path. */
const targetPath = (rel: string): string => join(TARGET, ...rel.split("/"));

// readMigrateInputs: see READ ONCE, BEFORE THE PRE-CHECK above. It writes nothing.
function readMigrateInputs(): MigrateRead {
  const refusals: string[] = [];
  const legacy: LegacyFile[] = [];
  const records = new Map<string, string | null>();
  const rootAbs = targetPath(LEGACY_STATE_ROOT_REL);
  // THE BOUNDS (plan 38-08, T-38-21). The walk counts every entry below the pre-v3 root, as treeRecord does, and stops
  // with one refusal naming the bound once the count passes TREE_MAX_ENTRIES, because treeRecord could not record
  // such a tree and nothing past it is read. A regular file whose lstat size is over USER_FILE_MAX_BYTES is refused by
  // name with the bound before it is opened (readUserFile's own too-large answer is the backstop). An entry that is
  // neither a regular file nor a directory (a link, a FIFO, a socket, a device) is refused by its lstat kind and never
  // opened, so a FIFO cannot hang the run.
  let entries = 0;
  let overBound = false;
  const walk = (rel: string): void => {
    const abs = targetPath(rel);
    let names: string[];
    try {
      names = readdirSync(abs).sort();
    } catch (e) {
      refusals.push(`${oneLine(abs)} could not be listed (${errCode(e)}), so the pre-v3 state cannot be read whole`);
      return;
    }
    for (const name of names) {
      if (overBound) return;
      entries += 1;
      if (entries > TREE_MAX_ENTRIES) {
        overBound = true;
        refusals.push(
          `${rootAbs} holds more than ${TREE_MAX_ENTRIES} entries (the walk stopped at entry ${entries}), over the bound ` +
            `of ${TREE_MAX_ENTRIES} entries the state migrate can record and prove; move the bulk of it out of ` +
            `${LEGACY_STATE_ROOT_REL}/ first`,
        );
        return;
      }
      const childRel = `${rel}/${name}`;
      const childAbs = join(abs, name);
      // A name with a control character (a TAB, a line break, an escape) is refused and not read: the commit plan lists
      // one `{from} TAB {to}` line per rename for the human to follow, and a printed path must not drive the terminal.
      if (CONTROL_CHAR_IN_NAME.test(name)) {
        refusals.push(
          `${oneLine(childAbs)} has a control character in its name, so the state migrate cannot list or print its ` +
            `path unambiguously; rename it first (the path is shown with that character taken out)`,
        );
        continue;
      }
      let size = 0;
      let kind: string | null;
      try {
        const st = lstatSync(childAbs);
        size = st.size;
        kind = st.isDirectory() ? "directory" : st.isFile() ? "regular file" : kindAt(childAbs);
      } catch {
        kind = null;
      }
      if (kind === "directory") {
        walk(childRel);
        continue;
      }
      if (kind !== "regular file") {
        refusals.push(
          `${oneLine(childAbs)} is ${kind === null ? "an entry that could not be asked about" : `a ${kind}`}; the state ` +
            "migrate moves only regular files and directories and follows no link",
        );
        continue;
      }
      if (size > USER_FILE_MAX_BYTES) {
        refusals.push(
          `${oneLine(childAbs)} is ${size} bytes, over the size bound of ${USER_FILE_MAX_BYTES} bytes for a file ` +
            "read from the repository, so it cannot be moved with a proof; move it out of " +
            `${LEGACY_STATE_ROOT_REL}/ first`,
        );
        continue;
      }
      const r = readUserFile(childAbs);
      if (r.state !== "ok") {
        refusals.push(`${oneLine(childAbs)} ${r.state === "absent" ? "was gone when it was read" : unreadState(r)}, so it cannot be moved with a proof`);
        continue;
      }
      const record = treeRecord(TARGET, childRel);
      if (record === null) refusals.push(`${oneLine(childAbs)} could not be recorded, so its new home cannot be proven`);
      legacy.push({ rel: childRel, bytes: r.bytes });
      records.set(childRel, record);
    }
  };
  // THE ROOTS FIRST (plan 38-08, MIGRATE-04, T-38-20). Every root the migrate reads, renames or writes under is asked
  // before anything under it is read: the pre-v3 root, MEMORY_BANK_REL (the staging directory and the v3 state root
  // are made inside it), the progress file, and CONTEXT_REL. wayTo answers for the directories on the way (a link or a
  // non-directory there is refused in blockedAt's words), then lstat answers for the entry itself, which must be absent
  // or a real directory (a regular file for the progress file). A link is never followed, so no read and no rename is
  // carried out of the target. A root on the way to another is asked first, and a later root blocked at a path already
  // refused gets no second refusal. A refused root is not read.
  const refusedAt = new Set<string>();
  const rootRefused = (rel: string, want: "directory" | "regular file"): boolean => {
    const abs = targetPath(rel);
    const way = wayTo(TARGET, abs);
    if (way === "absent") return false;
    if (way !== null) {
      if (!refusedAt.has(way.at)) refusals.push(`${blockedAt(way, abs)}; the state migrate reads and renames nothing through it`);
      refusedAt.add(way.at);
      return true;
    }
    let kind: string;
    try {
      const st = lstatSync(abs);
      if (want === "directory" ? st.isDirectory() : st.isFile()) return false;
      kind = kindAt(abs) ?? "entry that could not be asked about";
    } catch (e) {
      const code = errCode(e);
      if (code === "ENOENT") return false;
      refusals.push(`${abs} could not be asked about (${code}), so the state migrate cannot show what it would read there`);
      refusedAt.add(abs);
      return true;
    }
    refusals.push(
      `${abs} is a ${kind}, not ${want === "directory" ? "a real directory" : "a regular file"}; the state migrate ` +
        "follows no link and reads only regular files and directories",
    );
    refusedAt.add(abs);
    return true;
  };
  const rootBlocked = rootRefused(LEGACY_STATE_ROOT_REL, "directory");
  rootRefused(MEMORY_BANK_REL, "directory");
  const progressBlocked = rootRefused(PROGRESS_REL, "regular file");
  rootRefused(CONTEXT_REL, "directory");

  if (!rootBlocked) {
    if (kindAt(rootAbs) === "directory") walk(LEGACY_STATE_ROOT_REL);
    else refusals.push(`${rootAbs} is not a directory the state migrate can rename`);
  }
  // ONE FILESYSTEM (plan 38-08, T-38-22). Every commit step is a rename, and a rename cannot cross filesystems, so the
  // pre-v3 root and MEMORY_BANK_REL (when it exists: the staging directory and the v3 state root are made in it) must be
  // on the filesystem of the target directory. A difference is refused here; the commit never falls back to copy and
  // delete, and an EXDEV at commit time is an I/O failure that undoes the journal. The target is asked with statSync
  // (the directory the roots are entries of); each root with lstatSync, after the root pass above found it a real
  // directory.
  let targetDev: number | null = null;
  try {
    targetDev = statSync(TARGET).dev;
  } catch (e) {
    refusals.push(`${TARGET} could not be asked about (${errCode(e)}), so it cannot be shown that the commit renames stay on one filesystem`);
  }
  for (const [rel, blocked] of [[LEGACY_STATE_ROOT_REL, rootBlocked], [MEMORY_BANK_REL, refusedAt.has(targetPath(MEMORY_BANK_REL))]] as const) {
    if (blocked || targetDev === null) continue;
    const abs = targetPath(rel);
    let dev: number;
    try {
      dev = lstatSync(abs).dev;
    } catch {
      continue; // absent: nothing there to rename across
    }
    if (dev !== targetDev) {
      refusals.push(
        `${abs} is on another filesystem than ${TARGET} (device ${dev}, not ${targetDev}), so the state migrate cannot ` +
          "rename it in one step, and it never copies and deletes instead; put it on the target's filesystem first",
      );
    }
  }
  const treeBefore = rootBlocked ? null : treeRecord(TARGET, LEGACY_STATE_ROOT_REL);
  // A walk refusal already names why the root cannot be recorded (an entry it could not read), so this one is added
  // only when nothing else was refused: the reason is printed once.
  if (treeBefore === null && refusals.length === 0) {
    refusals.push(`${rootAbs} could not be recorded whole, so it cannot be shown unchanged before the commit`);
  }

  const progressPath = targetPath(PROGRESS_REL);
  const progress: UserFileRead = progressBlocked ? { state: "absent" } : readUserFile(progressPath);
  if (progress.state !== "ok" && progress.state !== "absent") {
    refusals.push(`${progressPath} ${unreadState(progress)}, so it cannot be shown unchanged before the commit`);
  }
  // Plan 38-05: when the progress roll moves entries, the progress file is an original too, archived unchanged, so its
  // content record is taken here for the post-commit check of its new home.
  if (progress.state === "ok") {
    const record = treeRecord(TARGET, PROGRESS_REL);
    if (record === null) refusals.push(`${progressPath} could not be recorded, so its new home cannot be proven`);
    records.set(PROGRESS_REL, record);
  }
  const seedBytes = (rel: string): Buffer => {
    const p = join(KIT_COPY_SOURCE, "seed", ...rel.split("/"));
    const r = readUserFile(p);
    if (r.state === "ok") return r.bytes;
    refusals.push(`the kit seed ${p} ${r.state === "absent" ? "is missing" : unreadState(r)}, so the state migrate cannot be planned`);
    return Buffer.alloc(0);
  };
  const inputs: MigrateInputs = {
    date: new Date().toISOString().slice(0, 10),
    legacy,
    progress: progress.state === "ok" ? progress.bytes : null,
    seedNfrCatalog: seedBytes(NFR_CATALOG_REL),
    seedTraceability: seedBytes(TRACEABILITY_REL),
  };
  return { inputs, treeBefore, records, progressBefore: progress.state === "ok" ? progress.bytes : null, refusals };
}

/** An entry at `rel`, with up to ten of its entries named, or null when nothing is there. */
function occupiedEntry(rel: string): string | null {
  const p = targetPath(rel);
  try {
    lstatSync(p);
  } catch (e) {
    const code = errCode(e);
    return code === "ENOENT" || code === "ENOTDIR" ? null : `${p} could not be asked about (${code})`;
  }
  const kind = kindAt(p) ?? "entry";
  let held = "";
  if (kind === "directory") {
    try {
      const names = readdirSync(p).sort();
      held =
        names.length === 0
          ? ", empty"
          : `, holding ${names.slice(0, 10).map(oneLine).join(", ")}${names.length > 10 ? ` and ${names.length - 10} more` : ""}`;
    } catch (e) {
      held = `, which could not be listed (${errCode(e)})`;
    }
  }
  return `${p} already exists (a ${kind}${held})`;
}

// claimedQueueRefusal (plan 38-07, MIGRATE-04, MIGRATE-01): an entry in QUEUE_CLAIMED_REL is a task an agent has
// claimed and is working on, against the planning state, so the v3 arm does not move that state under it. The
// directory is asked by lstat first: an absent one holds no claim; a link or anything but a real directory there is a
// refusal too (the state migrate follows no link, and what it points at is not this repository's queue); an entry that
// cannot be asked about or listed is never read as empty. An empty directory holds no claim. Nothing here writes.
// A keeper (a name that begins with `.` and is a regular file, not a link, such as git's `.gitkeep`) is not a claim:
// that is the keeper rule the context and record listings already use, and a claim is a task directory. The plan
// 38-11 dogfood found it: a real repository keeps `.gitkeep` in the claimed directory, and every run was refused. A
// dot-named entry that is a directory or a link, or one that cannot be asked about, still counts as a claim.
function claimedQueueRefusal(): string | null {
  const p = targetPath(QUEUE_CLAIMED_REL);
  const unknown = "so it cannot be shown that no agent holds a claim on queued work";
  let isDirectory: boolean;
  try {
    isDirectory = lstatSync(p).isDirectory();
  } catch (e) {
    const code = errCode(e);
    return code === "ENOENT" || code === "ENOTDIR" ? null : `${p} could not be asked about (${code}), ${unknown}`;
  }
  if (!isDirectory) {
    return `${p} is a ${kindAt(p) ?? "entry that could not be asked about"}, not a directory, ${unknown}; the state migrate follows no link`;
  }
  let names: string[];
  try {
    names = readdirSync(p).sort();
  } catch (e) {
    return `${p} could not be listed (${errCode(e)}), ${unknown}`;
  }
  names = names.filter((n) => {
    if (!n.startsWith(".")) return true;
    try {
      return !lstatSync(join(p, n)).isFile();
    } catch {
      return true;
    }
  });
  if (names.length === 0) return null;
  return (
    `${p} holds ${names.slice(0, 10).map(oneLine).join(", ")}${names.length > 10 ? ` and ${names.length - 10} more` : ""}: ` +
    "an agent holds a claim on queued work, and the state migrate does not move the planning state while a task is " +
    `working on it. Let the claimed work finish, so that the directory is empty, or return it to ${QUEUE_PENDING_REL}/ ` +
    "once no agent is running"
  );
}

// migrateLayoutRefusal (plan 38-07, MIGRATE-04): a state layout --migrate cannot move from, refused on every kit arm in
// the one pre-check. `both`: a board at each path, and the run cannot choose which is the user's state. `unreadable`:
// a board path could not be asked about, so the layout is unknown and nothing that cannot be read is moved. Every other
// layout is null. Nothing here writes.
function migrateLayoutRefusal(state: StateLayout): string | null {
  if (state === "both") {
    return (
      `${targetPath(BOARD_REL)} and ${targetPath(LEGACY_BOARD_REL)} both exist, so the planning state is in two layouts ` +
      "and this run cannot choose between them. --migrate moves only a repository whose board is at one of the two " +
      `paths; move aside the one you do not use (a plain install uses ${BOARD_REL} and leaves ${LEGACY_STATE_ROOT_REL}/ ` +
      "as it is)"
    );
  }
  if (typeof state === "object") {
    return (
      `the state layout could not be read (${oneLine(state.unreadable)}: ${state.code}), so it cannot be shown which ` +
      "layout this repository's planning state is on, and --migrate moves nothing it cannot read. Make that path " +
      "readable to your user account"
    );
  }
  return null;
}

// currentLayoutNote (plan 38-07, MIGRATE-04): a --migrate over planning state already on the v3 layout (stateLayout()
// answers current) moves nothing. The layout marker is read through readUserFile and asked markerState: a valid marker
// gets one ok line; an absent or an invalid one gets one note and no marker is written, because this run did not
// migrate that state and the marker turns its budget findings into failures. The marker's content passes through
// stripControlChars (oneLine) before it is printed. Nothing here writes.
function currentLayoutNote(): void {
  const r = readUserFile(targetPath(LAYOUT_MARKER_REL));
  const tail = "This run does not mark state it did not migrate, so no marker was written and budget findings stay warnings";
  if (r.state !== "ok" && r.state !== "absent") {
    report("note", `${LAYOUT_MARKER_REL} ${unreadState(r)}, so whether the planning state is marked is unknown. ${tail}`);
    return;
  }
  const text = r.state === "ok" ? r.bytes.toString("utf8") : null;
  const m = markerState(text, LAYOUT_MARKER_CONTENT);
  if (m.state === "valid") {
    report("ok", `${STATE_ROOT_REL}/: the planning state is already on the v3 layout (${LAYOUT_MARKER_REL}); the state migrate has nothing to move`);
  } else if (m.state === "absent" || text === null) {
    report("note", `${LAYOUT_MARKER_REL} is absent: the planning state is at ${BOARD_REL}, on the v3 layout, and nothing marks it as migrated. ${tail}`);
  } else {
    const shown = oneLine(text.length > 200 ? `${text.slice(0, 200)}...` : text);
    report(
      "note",
      `${LAYOUT_MARKER_REL} holds ${JSON.stringify(shown)}, which is not recognized as a layout marker: ${m.reason}. ` +
        `${tail}, and the file was left as it is`,
    );
  }
}

// stateMigrateRefusals: the v3 arm's part of the one --migrate pre-check (D-11). Nothing here writes.
function stateMigrateRefusals(read: MigrateRead, plan: MigratePlan): string[] {
  const out = [...read.refusals];
  if (read.refusals.length === 0) {
    out.push(...plan.refusals);
    if (plan.refusals.length === 0 && !plan.proof.ok) {
      out.push(...plan.proof.reasons.map((r) => `the planned split of ${LEGACY_BOARD_REL} failed its proof: ${r}`));
    }
    if (plan.refusals.length === 0) out.push(...migratePathLimitRefusals(read, plan));
  }
  // MEMORY_BANK_REL (a link or a non-directory there) is asked by readMigrateInputs with the other roots (plan 38-08).
  const root = occupiedEntry(STATE_ROOT_REL);
  if (root !== null) {
    out.push(
      `${root}: the state migrate renames ${LEGACY_STATE_ROOT_REL}/ to ${STATE_ROOT_REL}/ whole, and a rename never ` +
        `replaces what is there. Move it aside, or merge it into ${LEGACY_STATE_ROOT_REL}/ by hand`,
    );
  }
  const claim = claimedQueueRefusal();
  if (claim !== null) out.push(claim);
  const staging = stagingRefusal();
  if (staging !== null) out.push(staging);
  return out;
}

// migratePathLimitRefusals (plan 38-08, MIGRATE-04): every path the migrate will create, asked of pathLimitProblem
// before the first write, because a path over this platform's limit fails with ENAMETOOLONG only once the run has
// started. The v3 state root is longer than the pre-v3 root, so an original that is under the limit where it is can be
// over it where the whole-root rename puts it. Asked: each original's moved path (movedRel), each archive move's
// destination, each planned write's destination and the path it is staged at inside MIGRATE_STAGING_REL. Each path is
// named once. Nothing here writes.
function migratePathLimitRefusals(read: MigrateRead, plan: MigratePlan): string[] {
  const staging = targetPath(MIGRATE_STAGING_REL);
  const asked: Array<readonly [string, string]> = [];
  for (const f of read.inputs.legacy) asked.push([targetPath(movedRel(f.rel)), `the new path of ${targetPath(f.rel)} after ${LEGACY_STATE_ROOT_REL}/ is renamed to ${STATE_ROOT_REL}/`]);
  for (const m of plan.archiveMoves) asked.push([targetPath(m.to), `the archive path of ${targetPath(m.from)}`]);
  for (const w of plan.writes) {
    asked.push([targetPath(w.rel), `a file the state migrate writes`]);
    asked.push([join(staging, ...w.rel.split("/")), `the staged copy of ${targetPath(w.rel)}`]);
  }
  const out: string[] = [];
  const seen = new Set<string>();
  for (const [p, what] of asked) {
    if (seen.has(p)) continue;
    seen.add(p);
    const tooLong = pathLimitProblem(p);
    if (tooLong !== null) out.push(`${oneLine(p)} (${what}) ${tooLong}; shorten the path under ${LEGACY_STATE_ROOT_REL}/ first`);
  }
  return out;
}

// stagingRefusal: an entry at MIGRATE_STAGING_REL means another --migrate is running here, or one was interrupted. Plan
// 38-07 (MIGRATE-01): asked on every state layout, not only a pre-v3 one, because a migrate interrupted after its first
// commit rename leaves the state looking current (or both) while its staging directory and commit plan remain; such a
// run is refused, never answered "already on the v3 layout". Nothing here writes.
function stagingRefusal(): string | null {
  const staging = occupiedEntry(MIGRATE_STAGING_REL);
  if (staging === null) return null;
  return (
    `${staging}: another --migrate is running here, or one was interrupted. Its renames, if it got that far, are listed ` +
    `in ${join(targetPath(MIGRATE_STAGING_REL), MIGRATE_COMMIT_PLAN_NAME)}. Once no migrate is running, put back what ` +
    "that list moved and move the staging directory aside"
  );
}

/** One entry of the commit journal: a directory this run made, or a rename it made. */
type MigrateJournalEntry =
  | { readonly kind: "mkdir"; readonly path: string }
  | { readonly kind: "rename"; readonly from: string; readonly to: string };

// migrateMkdirs: make each missing directory on the way to `dir` (inside TARGET), one non-recursive mkdir each, and
// journal each. A component that is not a real directory stops it. Reached only from runStateMigrate's real run.
function migrateMkdirs(journal: MigrateJournalEntry[], dir: string): string | null {
  const rel = relative(TARGET, dir);
  let cur = TARGET;
  for (const part of rel === "" ? [] : rel.split(sep)) {
    cur = join(cur, part);
    const state = directoryComponent(cur);
    if (state === "fine") continue;
    if (state !== "absent") return `${oneLine(cur)} ${state}`;
    try {
      mkdirSync(cur);
    } catch (e) {
      return `${oneLine(cur)} could not be made (${errCode(e)})`;
    }
    journal.push({ kind: "mkdir", path: cur });
  }
  return null;
}

// migrateRename: one commit rename, journaled. Its destination must be absent by lstat first (a POSIX rename replaces
// what is there, T-38-07). Reached only from runStateMigrate's real run.
function migrateRename(journal: MigrateJournalEntry[], from: string, to: string): string | null {
  const why = migrateMkdirs(journal, dirname(to));
  if (why !== null) return why;
  try {
    lstatSync(to);
    return `${oneLine(to)} already exists, and the rename of ${oneLine(from)} would replace it`;
  } catch (e) {
    if (errCode(e) !== "ENOENT") return `${oneLine(to)} could not be asked about (${errCode(e)})`;
  }
  try {
    renameSync(from, to);
  } catch (e) {
    return `${oneLine(from)} could not be renamed to ${oneLine(to)} (${errCode(e)})`;
  }
  journal.push({ kind: "rename", from, to });
  return null;
}

// undoStateMigrate: undo the journal in reverse: each rename back (its old path asked absent first), each directory
// it made with rmdirSync (which takes away only an empty directory). Returns one sentence per step that failed.
function undoStateMigrate(journal: readonly MigrateJournalEntry[]): string[] {
  const failed: string[] = [];
  for (const j of [...journal].reverse()) {
    if (j.kind === "mkdir") {
      try {
        rmdirSync(j.path);
      } catch (e) {
        failed.push(`${oneLine(j.path)}, a directory this run made, could not be taken away (${errCode(e)}); it was left`);
      }
      continue;
    }
    let free = false;
    try {
      lstatSync(j.from);
    } catch (e) {
      free = errCode(e) === "ENOENT";
    }
    if (!free) {
      failed.push(
        `${oneLine(j.to)} was not renamed back to ${oneLine(j.from)}, because something is at ${oneLine(j.from)} now; ` +
          "rename it back by hand",
      );
      continue;
    }
    try {
      renameSync(j.to, j.from);
    } catch (e) {
      failed.push(`${oneLine(j.to)} could not be renamed back to ${oneLine(j.from)} (${errCode(e)}); rename it back by hand`);
    }
  }
  return failed;
}

// discardMigrateStaging: take away this run's staging directory, which it made with a non-recursive mkdir and which
// holds only the files it staged and its commit plan. Reached only from runStateMigrate's real run.
function discardMigrateStaging(staging: string): string | null {
  try {
    rmSync(staging, { recursive: true });
    return null;
  } catch (e) {
    return `${oneLine(staging)} could not be taken away (${errCode(e)})`;
  }
}

// clearEmptyMigrateDirs: take away the directories under (and including) `dir` that hold nothing once the commit has
// renamed every staged file out. Only rmdirSync, so a file is never taken away; each entry left is returned.
function clearEmptyMigrateDirs(dir: string): string[] {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch (e) {
    return [`${dir} (${errCode(e)})`];
  }
  const left: string[] = [];
  for (const name of names) {
    const p = join(dir, name);
    if (kindAt(p) === "directory") left.push(...clearEmptyMigrateDirs(p));
    else left.push(p);
  }
  if (left.length === 0) {
    try {
      rmdirSync(dir);
    } catch (e) {
      left.push(`${dir} (${errCode(e)})`);
    }
  }
  return left;
}

// noteHandoffsMove: the handoffs step of a --migrate whose v3 arm will move the pre-v3 root. Nothing is backed up and
// nothing is written; one ok line says where the legacy handoffs directory goes. Returns false (no backup was made).
function noteHandoffsMove(): false {
  if (kindAt(targetPath(LEGACY_HANDOFFS_REL)) === null) {
    report("ok", `${LEGACY_HANDOFFS_REL}/ (nothing to migrate — no ${targetPath(LEGACY_HANDOFFS_REL)})`);
  } else {
    report(
      "ok",
      `${LEGACY_HANDOFFS_REL}/ is not backed up: it moves with the state, unchanged, to ${movedRel(LEGACY_HANDOFFS_REL)}/ ` +
        "by this run's state migrate",
    );
  }
  return false;
}

/**
 * The D-07 closing: every planned over-budget finding, each rendered trace file over BUDGETS.traceBytes (`rendered`,
 * plan 38-06), and that budgets do not block this migration.
 */
function printMigrateBudgets(plan: MigratePlan, rendered: readonly StateFinding[] = []): void {
  const all = [...plan.overBudget, ...rendered];
  for (const f of all) report("note", `over budget: ${oneLine(formatFinding(f))}`);
  report(
    "note",
    `${all.length} planned or rendered file(s) or row(s) are over a state budget; budgets do not block this migration, ` +
      `and ${LAYOUT_MARKER_REL} is written whatever the sizes (\`node tools/grugops/state-check.js\` reports them later)`,
  );
}

/** The materialized path of the trace renderer; its RUNNABLES row names the kit source the migrate runs (D-18). */
const TRACE_RENDER_DEST_REL = "tools/grugops/trace-render.js";

/** The kit-source trace renderer: the RUNNABLES row whose destination is TRACE_RENDER_DEST_REL, joined to GRUGOPS_SRC. */
function kitTraceRenderer(): string | null {
  const row = RUNNABLES.find(([, dest]) => dest === TRACE_RENDER_DEST_REL);
  return row === undefined ? null : join(GRUGOPS_SRC, row[0]);
}

/** The names directly under TRACE_DIR_REL, sorted; [] when it is absent, null when it cannot be listed. */
function traceDirNames(): string[] | null {
  try {
    return readdirSync(targetPath(TRACE_DIR_REL)).sort();
  } catch (e) {
    return errCode(e) === "ENOENT" ? [] : null;
  }
}

/**
 * What a trace render left in TRACE_DIR_REL that was not there before it: the names it added, and whether it made the
 * directory itself (the migrate plan need not stage one).
 */
/**
 * What a trace render changed, for its undo: `added` names the entries it left in TRACE_DIR_REL that were not there
 * before it, `madeDir` whether it made TRACE_DIR_REL, and `before` the bytes (and mode) of TRACEABILITY_REL and of each
 * regular file directly in TRACE_DIR_REL as they were just before it ran, by absolute path; null means the path was
 * absent. `unread` names each of those files that could not be read then, so the undo can say it was not put back.
 */
type RenderedTrace = {
  readonly added: readonly string[];
  readonly madeDir: boolean;
  readonly before: ReadonlyMap<string, { readonly bytes: Buffer; readonly mode: number } | null>;
  readonly unread: readonly string[];
};

/** A RenderedTrace for a render that never ran: nothing to undo. */
const NO_RENDER: RenderedTrace = { added: [], madeDir: false, before: new Map(), unread: [] };

/** What renderMigratedTrace found: a pass with the renderer's summary line, or the reason it is not one. */
type TraceRender = RenderedTrace &
  ({ readonly ok: true; readonly summary: string } | { readonly ok: false; readonly why: string });

/** Up to this many of the renderer's stderr lines go into the verify of a render that did not pass. */
const TRACE_RENDER_STDERR_LINES = 20;

// renderMigratedTrace: step (g2) above. It runs the kit-source renderer once and reports what it did; it undoes
// nothing itself. `added` names the entries the run left in TRACE_DIR_REL that were not there before it, so the
// caller can take them away when the commit is undone. A render that could not run is never a pass.
function renderMigratedTrace(): TraceRender {
  const script = kitTraceRenderer();
  if (script === null) {
    return { ok: false, why: `no kit runnable is mapped to ${TRACE_RENDER_DEST_REL}, so the trace render could not run`, ...NO_RENDER };
  }
  const traceDir = targetPath(TRACE_DIR_REL);
  const dirBefore = kindAt(traceDir) !== null;
  const before = traceDirNames();
  // The bytes the render may change or remove, read just before it runs, so a failed render can be undone whole: the
  // index, and each regular file already in the trace directory (the renderer rewrites changed ones and removes extra
  // ones). A file that cannot be read here is named in `unread`.
  const snapshot = new Map<string, { readonly bytes: Buffer; readonly mode: number } | null>();
  const unread: string[] = [];
  const indexPath = targetPath(TRACEABILITY_REL);
  for (const p of [indexPath, ...(before ?? []).map((n) => join(traceDir, n))]) {
    const kind = kindAt(p);
    if (kind === null) {
      if (p === indexPath) snapshot.set(p, null);
      continue;
    }
    if (kind !== "regular file") continue;
    const r = readUserFile(p);
    if (r.state === "ok") snapshot.set(p, { bytes: r.bytes, mode: r.mode & 0o777 });
    else unread.push(p);
  }
  const child = spawnSync(process.execPath, [script, TARGET], { encoding: "utf8" });
  const after = traceDirNames();
  const added = before === null || after === null ? [] : after.filter((n) => !before.includes(n));
  const madeDir = !dirBefore && kindAt(traceDir) === "directory";
  const outcome =
    child.error !== undefined
      ? `could not be run (${errCode(child.error)})`
      : child.signal !== null
        ? `was stopped by the signal ${child.signal}`
        : child.status !== 0
          ? `exited ${String(child.status)}`
          : null;
  if (outcome === null) {
    const summary = (child.stdout ?? "").split("\n").map((l) => oneLine(l).trim()).find((l) => l !== "") ?? "";
    return { ok: true, summary: summary === "" ? "the renderer printed no summary line" : summary, added, madeDir, before: snapshot, unread };
  }
  const lines = (child.stderr ?? "").split("\n").map((l) => oneLine(l).trim()).filter((l) => l !== "");
  const shown = lines.slice(0, TRACE_RENDER_STDERR_LINES);
  const stderr =
    lines.length === 0
      ? "it printed nothing on stderr"
      : `its stderr: ${shown.join(" | ")}${lines.length > shown.length ? ` (and ${lines.length - shown.length} more line(s))` : ""}`;
  return {
    ok: false,
    why: `the kit-source trace renderer ${script} ${outcome}, and only exit 0 is a pass, so the trace was not rendered; ${stderr}`,
    added,
    madeDir,
    before: snapshot,
    unread,
  };
}

// discardRenderedTrace: take away the regular files the render added to TRACE_DIR_REL (renderMigratedTrace's
// `added`), put back each file of `before` the render changed, removed or created (the index it created when there was
// none is taken away), then take away TRACE_DIR_REL itself when the render made it (rmdirSync, so only when it is empty
// again), so the undo finds the tree as the commit left it. A file is put back by taking away what is there (a regular
// file, asked by kindAt) and creating it again with an exclusive create, so no link is written through. Returns one
// sentence per entry it left. Reached only from runStateMigrate's commitFailed and runContextArchive's undo (plan
// 38-11), each after its `if (DRY_RUN)` return.
function discardRenderedTrace(rendered: RenderedTrace): string[] {
  const left: string[] = [];
  for (const [p, was] of rendered.before) {
    const kind = kindAt(p);
    if (kind === null && was === null) continue;
    if (kind !== null && kind !== "regular file") {
      left.push(`${oneLine(p)}, which the trace render left, is not a regular file and was not put back`);
      continue;
    }
    if (kind !== null && was !== null) {
      const now = readUserFile(p);
      if (now.state === "ok" && now.bytes.equals(was.bytes)) continue;
    }
    try {
      if (kind !== null) unlinkSync(p);
      if (was !== null) writeFileSync(p, was.bytes, { flag: "wx", mode: was.mode });
    } catch (e) {
      left.push(`${oneLine(p)}, changed by the trace render, could not be put back as it was (${errCode(e)})`);
    }
  }
  for (const p of rendered.unread) {
    left.push(`${oneLine(p)} could not be read before the trace render, so it was not put back if the render changed it`);
  }
  for (const name of rendered.added) {
    const p = join(targetPath(TRACE_DIR_REL), name);
    if (kindAt(p) !== "regular file") {
      left.push(`${oneLine(p)}, which the trace render left, is not a regular file and was not taken away`);
      continue;
    }
    try {
      unlinkSync(p);
    } catch (e) {
      left.push(`${oneLine(p)}, written by the trace render, could not be taken away (${errCode(e)})`);
    }
  }
  if (rendered.madeDir && left.length === 0) {
    try {
      rmdirSync(targetPath(TRACE_DIR_REL));
    } catch (e) {
      left.push(`${oneLine(targetPath(TRACE_DIR_REL))}, a directory the trace render made, could not be taken away (${errCode(e)})`);
    }
  }
  return left;
}

/** Each rendered trace file that budgetEntryNames keeps and that is over BUDGETS.traceBytes (D-07). */
function traceBudgetFindings(): StateFinding[] {
  const findings: StateFinding[] = [];
  const names = traceDirNames();
  if (names === null) {
    report("note", `${targetPath(TRACE_DIR_REL)} could not be listed, so the rendered trace files were not measured`);
    return findings;
  }
  for (const name of budgetEntryNames(names)) {
    const rel = `${TRACE_DIR_REL}/${name}`;
    const r = readUserFile(targetPath(rel));
    if (r.state !== "ok") {
      report("note", `${oneLine(targetPath(rel))} ${r.state === "absent" ? "was gone when it was measured" : unreadState(r)}, so it was not measured`);
      continue;
    }
    const finding = fileBytesFinding(rel, r.bytes.length, "traceBytes", BUDGETS);
    if (finding !== null) findings.push(finding);
  }
  return findings;
}

// noteMovedBackups (plan 38-07): a backup an earlier run recorded under the pre-v3 root (a handoffs backup, made by an
// already-migrated --migrate) moved with the state when the commit renamed the root. writeMarker keeps only the
// recorded backups whose path still holds something (carriedBackups), so the entry is no longer recorded; one note per
// entry names where it is now. Its new path is under the memory-bank root, which uninstall and --prune-old-kit never
// touch, so leaving it unrecorded changes nothing either does. Printed values pass through stripControlChars (oneLine).
function noteMovedBackups(): void {
  for (const e of entriesOfKind(PREVIOUS_LEDGER, "backup")) {
    if (!e.path.startsWith(`${LEGACY_STATE_ROOT_REL}/`)) continue;
    report(
      "note",
      `${oneLine(e.path)}: a backup an earlier run recorded; it moved with the state to ${oneLine(movedRel(e.path))}. ` +
        `It is no longer recorded in ${MARKER_REL}, and uninstall never touches the ${MEMORY_BANK_REL}/ root, so it stays ` +
        "where it is",
    );
  }
}

// ── THE CONTEXT ARCHIVE (plan 38-10, MIGRATE-06, D-14, D-20, D-22) ──────────────────────────────────────────────────
//
// `--migrate --archive-done-context` renames each finished ticket's context folder, unchanged, from CONTEXT_REL to
// CONTEXT_ARCHIVE_REL. state-migrate.ts planContextArchive chooses the folders, by their names only. Here:
//   READ, in the one --migrate pre-check, before any write: CONTEXT_REL, CONTEXT_ARCHIVE_REL and the two live queue
//   stages (QUEUE_PENDING_REL, QUEUE_CLAIMED_REL; D-22) are each asked with wayTo and lstat, then listed; each entry
//   under CONTEXT_REL is asked with lstat and never followed; the selection is made; and each folder that moves gets
//   its content record (treeRecord). A root that is a link or not a directory, a listing that fails, and a folder that
//   cannot be recorded are refusals. The ticket IDs come from the migrate plan (a pre-v3 state, the state as the
//   migrate leaves it) or from the files on disk (a state already on the v3 layout).
//   MOVE, in the state migrate after the post-commit proof (g) and before the trace render (g2): each folder is renamed
//   with migrateRename, which makes GRUGOPS_ARCHIVE_REL and CONTEXT_ARCHIVE_REL when they are absent, asks lstat that
//   the destination is absent, and journals every directory and rename it makes. The record at the new path is then
//   compared with the one taken in the pre-check. A difference or an I/O error undoes the journal with the rest of the
//   commit, so a failed render undoes the moves too. trace-render reads both context roots (Phase 37 D-03), so the
//   rendered trace is the same with or without the moves. Nothing inside a folder is read to choose, or changed.

/** The context archive's part of the --migrate pre-check: the selection, each moving folder's record, the refusals. */
type ContextArchiveRun = {
  readonly plan: ContextArchivePlan;
  readonly records: ReadonlyMap<string, string>;
  readonly refusals: readonly string[];
};

// contextDirNames: the names directly under the target-relative directory `rel`, sorted; [] when nothing is there. A
// link or a non-directory on the way or at `rel`, or a listing that fails, is a refusal naming `what` the run then
// cannot show, and the answer is null. Nothing here writes.
function contextDirNames(rel: string, what: string, refusals: string[]): string[] | null {
  const abs = targetPath(rel);
  const way = wayTo(TARGET, abs);
  if (way === "absent") return [];
  if (way !== null) {
    refusals.push(`${blockedAt(way, abs)}, so ${what} cannot be shown; the context archive reads and renames nothing through it`);
    return null;
  }
  let isDirectory: boolean;
  try {
    isDirectory = lstatSync(abs).isDirectory();
  } catch (e) {
    const code = errCode(e);
    if (code === "ENOENT") return [];
    refusals.push(`${abs} could not be asked about (${code}), so ${what} cannot be shown`);
    return null;
  }
  if (!isDirectory) {
    refusals.push(
      `${abs} is a ${kindAt(abs) ?? "entry that could not be asked about"}, not a real directory, so ${what} cannot be ` +
        "shown; the context archive follows no link",
    );
    return null;
  }
  try {
    return readdirSync(abs).sort();
  } catch (e) {
    refusals.push(`${abs} could not be listed (${errCode(e)}), so ${what} cannot be shown`);
    return null;
  }
}

/** The lstat kind of an entry under CONTEXT_REL in planContextArchive's words, or null when it cannot be asked. */
function contextEntryKind(abs: string): ContextEntryKind | null {
  const kind = kindAt(abs);
  if (kind === null) return null;
  return kind === "directory" || kind === "symbolic link" || kind === "regular file" ? kind : "special file";
}

// readContextArchive: READ above, for the ticket IDs `ids`. Nothing here writes.
function readContextArchive(ids: ContextTicketIds): ContextArchiveRun {
  const refusals: string[] = [];
  const names = contextDirNames(CONTEXT_REL, "which task folders are there", refusals);
  const archived = contextDirNames(CONTEXT_ARCHIVE_REL, "which task folders are archived already", refusals);
  const pending = contextDirNames(QUEUE_PENDING_REL, "that no queued task names a folder", refusals);
  const claimed = contextDirNames(QUEUE_CLAIMED_REL, "that no claimed task names a folder", refusals);
  const folders: ContextFolder[] = [];
  for (const name of names ?? []) {
    const abs = join(targetPath(CONTEXT_REL), name);
    const kind = contextEntryKind(abs);
    if (kind === null) {
      refusals.push(`${oneLine(abs)} could not be asked about, so whether it moves to ${CONTEXT_ARCHIVE_REL}/ cannot be shown`);
      continue;
    }
    folders.push({ name, kind });
  }
  const plan = planContextArchive({
    folders,
    knownIds: ids.known,
    doneIds: ids.done,
    queue: { pending: pending ?? [], claimed: claimed ?? [] },
    archived: new Set(archived ?? []),
  });
  const records = new Map<string, string>();
  for (const m of plan.moves) {
    const record = treeRecord(TARGET, contextFolderRel(m.name, false));
    if (record === null) {
      refusals.push(
        `${targetPath(contextFolderRel(m.name, false))} could not be recorded whole, so it cannot be shown unchanged after ` +
          `the move to ${CONTEXT_ARCHIVE_REL}/`,
      );
    } else {
      records.set(m.name, record);
    }
  }
  return { plan, records, refusals };
}

// moveContextFolders: MOVE above. Returns null when every selected folder moved and is unchanged at its new path, or
// the reason the first one did not; the caller undoes the journal. Reached only after a DRY_RUN return.
function moveContextFolders(journal: MigrateJournalEntry[], run: ContextArchiveRun): string | null {
  for (const m of run.plan.moves) {
    const from = targetPath(contextFolderRel(m.name, false));
    const to = targetPath(contextFolderRel(m.name, true));
    const why = migrateRename(journal, from, to);
    if (why !== null) return why;
    if (treeRecord(TARGET, contextFolderRel(m.name, true)) !== run.records.get(m.name)) {
      return `${to} is not ${from} unchanged: its content record differs from the one taken before the move`;
    }
  }
  return null;
}

/** The lines of a context archive that ran: one per folder, moved or kept with its reason, then the count. */
function reportContextArchive(run: ContextArchiveRun): void {
  for (const line of contextArchiveListing(run.plan, true)) console.log(line);
}

// layoutMarkerValid: LAYOUT_MARKER_REL holds the v3 layout marker, read through readUserFile and asked markerState, as
// currentLayoutNote reads it. Nothing here writes.
function layoutMarkerValid(): boolean {
  const r = readUserFile(targetPath(LAYOUT_MARKER_REL));
  return r.state === "ok" && markerState(r.bytes.toString("utf8"), LAYOUT_MARKER_CONTENT).state === "valid";
}

// currentContextTicketIds: the ticket IDs of a state already on the v3 layout (plan 38-10), from the files on disk:
// BOARD_REL, BOARD_DONE_ARCHIVE_REL (absent is no archive) and the names directly under TICKETS_REL. A board or an
// archive that cannot be read, or a tickets directory that cannot be listed, is a refusal. Nothing here writes.
function currentContextTicketIds(refusals: string[]): ContextTicketIds {
  const why = "so which tickets are Done cannot be shown";
  const board = readUserFile(targetPath(BOARD_REL));
  if (board.state !== "ok") refusals.push(`${targetPath(BOARD_REL)} ${board.state === "absent" ? "is absent" : unreadState(board)}, ${why}`);
  const archive = readUserFile(targetPath(BOARD_DONE_ARCHIVE_REL));
  if (archive.state !== "ok" && archive.state !== "absent") refusals.push(`${targetPath(BOARD_DONE_ARCHIVE_REL)} ${unreadState(archive)}, ${why}`);
  const tickets = contextDirNames(TICKETS_REL, "which ticket files there are", refusals) ?? [];
  return contextTicketIds(
    board.state === "ok" ? board.bytes.toString("utf8") : "",
    archive.state === "ok" ? archive.bytes.toString("utf8") : null,
    tickets,
  );
}

// runContextArchive: the context archive alone, on a state already on the v3 layout with a valid marker (plan 38-10):
// the moves, journaled, then the kit-source trace render, and on any failure the render's changes undone
// (discardRenderedTrace: its added files taken away, the files it changed or removed put back) and the journal undone. No marker is written. Returns how many folders moved, or would move under DRY_RUN.
// The render runs because the rendered trace depends on which root holds a task: the renderer reads the live root,
// then the archive root, and lists each ticket's refs in the order it first reads them. The plan 38-11 dogfood found
// it on the real repository: with no render here, 58 trace files differed from a fresh render after the moves, and
// trace-render --check and state-check both reported the trace stale. Plan 38-10 had left the render out on the
// premise that the trace does not change, which holds on the frozen fixture only.
function runContextArchive(run: ContextArchiveRun): number {
  if (DRY_RUN) {
    for (const line of contextArchiveListing(run.plan, false)) console.log(line);
    report("dry-run", "Dry run: the context archive was planned; nothing was written.");
    return run.plan.moves.length;
  }
  const journal: MigrateJournalEntry[] = [];
  const undone = (why: string, rendered: RenderedTrace): number => {
    const failed = [...discardRenderedTrace(rendered), ...undoStateMigrate(journal)];
    for (const f of failed) verify(`context archive (undo): ${f}.`);
    verify(
      `context archive: ${why}. ` +
        (failed.length === 0
          ? `Every move was undone; the context folders are where they were in ${CONTEXT_REL}/.`
          : "The undo is incomplete: each undo step that failed has its own verify line."),
    );
    return 0;
  };
  const why = moveContextFolders(journal, run);
  if (why !== null) return undone(why, NO_RENDER);
  if (run.plan.moves.length === 0) {
    reportContextArchive(run);
    return 0;
  }
  const render = renderMigratedTrace();
  if (!render.ok) return undone(render.why, render);
  reportContextArchive(run);
  report("ok", `trace render: ${render.summary}`);
  return run.plan.moves.length;
}

// STATE_MIGRATE_HALF_MOVED: set by runStateMigrate's commitFailed when the undo of a failed commit is incomplete (an
// undo step failed, or the staging directory could not be taken away). The renames left to put back by hand are listed
// in the commit plan, so seedState then writes nothing under MEMORY_BANK_REL: a seeded file would sit at a path one of
// those renames needs, as a plain install refuses to seed beside a leftover staging directory.
let STATE_MIGRATE_HALF_MOVED = false;

// runStateMigrate: see STAGE, RE-PROVE, COMMIT, PROVE AGAIN, MARK above. Returns true when the state is on the v3
// layout and the marker is written (under DRY_RUN: when the plan would run).
function runStateMigrate(plan: MigratePlan, read: MigrateRead, context: ContextArchiveRun | null): boolean {
  // Plan 38-09 (MIGRATE-01): the preview is migrateListing's lines, printed as they are, and nothing else. The listing
  // is built from the plan the real run executes, so the two cannot disagree. Nothing below this return runs.
  if (DRY_RUN) {
    for (const line of migrateListing(plan, context?.plan ?? null)) console.log(line);
    return true;
  }
  const staging = targetPath(MIGRATE_STAGING_REL);
  const memoryBank = targetPath(MEMORY_BANK_REL);
  const notMoved = `${LEGACY_STATE_ROOT_REL}/ was not moved and no layout marker was written`;
  let madeMemoryBank = false;
  let madeStaging = false;
  // A failure before the commit: only the staging directory (and MEMORY_BANK_REL when this run made it) is taken away.
  const stageFailed = (step: string, why: string): false => {
    const left: string[] = [];
    if (madeStaging) {
      const s = discardMigrateStaging(staging);
      if (s !== null) left.push(s);
    }
    if (madeMemoryBank && left.length === 0) left.push(...undoStateMigrate([{ kind: "mkdir", path: memoryBank }]));
    verify(`state migrate (${step}): ${why}. ${notMoved}; ${left.length === 0 ? "the target is as it was" : `left: ${left.join("; ")}`}.`);
    return false;
  };
  // (a)
  const mb = directoryComponent(memoryBank);
  if (mb === "absent") {
    try {
      mkdirSync(memoryBank);
      madeMemoryBank = true;
    } catch (e) {
      return stageFailed("staging", `${memoryBank} could not be made (${errCode(e)})`);
    }
  } else if (mb !== "fine") {
    return stageFailed("staging", `${memoryBank} ${mb}`);
  }
  try {
    mkdirSync(staging);
    madeStaging = true;
  } catch (e) {
    const code = errCode(e);
    return stageFailed(
      "staging",
      code === "EEXIST"
        ? `${staging} already exists: another --migrate is running here, or one was interrupted`
        : `${staging} could not be made (${code})`,
    );
  }
  // (b)
  const stagedAt = (rel: string): string => join(staging, ...rel.split("/"));
  for (const w of plan.writes) {
    const p = stagedAt(w.rel);
    try {
      mkdirSync(dirname(p), { recursive: true });
      writeFileSync(p, w.bytes, { flag: "wx" });
    } catch (e) {
      return stageFailed("staging", `${oneLine(p)} could not be written (${errCode(e)})`);
    }
  }
  // (c)
  const readBack = new Map<string, Uint8Array>();
  for (const w of plan.writes) {
    const r = readUserFile(stagedAt(w.rel));
    if (r.state !== "ok" || !r.bytes.equals(w.bytes)) {
      return stageFailed("staged proof", `${oneLine(stagedAt(w.rel))} does not read back as the bytes staged`);
    }
    readBack.set(w.rel, r.bytes);
  }
  const staged = proveStateMigrate(read.inputs, plan, readBack);
  if (!staged.ok) return stageFailed("staged proof", `the staged files failed the proof: ${staged.reasons.join("; ")}`);
  // (d)
  if (treeRecord(TARGET, LEGACY_STATE_ROOT_REL) !== read.treeBefore) {
    return stageFailed("staged proof", `${targetPath(LEGACY_STATE_ROOT_REL)} changed after it was read`);
  }
  const progressNow = readUserFile(targetPath(PROGRESS_REL));
  const progressSame =
    read.progressBefore === null
      ? progressNow.state === "absent"
      : progressNow.state === "ok" && progressNow.bytes.equals(read.progressBefore);
  if (!progressSame) return stageFailed("staged proof", `${targetPath(PROGRESS_REL)} changed after it was read`);
  // (e) The renames of the three commit step classes, in commit order.
  type MigrateRenameStep = { readonly from: string; readonly to: string };
  const rootRename: MigrateRenameStep = { from: targetPath(LEGACY_STATE_ROOT_REL), to: targetPath(STATE_ROOT_REL) };
  const archiveMoves: MigrateRenameStep[] = plan.archiveMoves.map((m) => ({ from: targetPath(m.from), to: targetPath(m.to) }));
  const stagedWrites: MigrateRenameStep[] = plan.writes.map((w) => ({ from: stagedAt(w.rel), to: targetPath(w.rel) }));
  // Plan 38-10: the context archive's moves come after the staged writes, in the order they run.
  const contextMoves: MigrateRenameStep[] = (context?.plan.moves ?? []).map((m) => ({
    from: targetPath(contextFolderRel(m.name, false)),
    to: targetPath(contextFolderRel(m.name, true)),
  }));
  const renames: MigrateRenameStep[] = [rootRename, ...archiveMoves, ...stagedWrites, ...contextMoves];
  const commitPlan = join(staging, MIGRATE_COMMIT_PLAN_NAME);
  try {
    writeFileSync(commitPlan, renames.map((r) => `${r.from}\t${r.to}\n`).join(""), { flag: "wx" });
  } catch (e) {
    return stageFailed("staging", `${commitPlan} could not be written (${errCode(e)})`);
  }
  // (f) to (h). A failure undoes the journal in reverse, then takes away the staging directory.
  const journal: MigrateJournalEntry[] = [];
  // What the trace render (g2) added to TRACE_DIR_REL, taken away before the journal is undone.
  let rendered: RenderedTrace = NO_RENDER;
  const commitFailed = (step: string, why: string): false => {
    const failed = [...discardRenderedTrace(rendered), ...undoStateMigrate(journal)];
    for (const f of failed) verify(`state migrate (undo): ${f}. ${oneLine(staging)} and ${oneLine(commitPlan)} were left for you.`);
    let left = failed.length > 0;
    if (!left) {
      const s = discardMigrateStaging(staging);
      if (s !== null) {
        verify(`state migrate (undo): ${s}; it was left.`);
        left = true;
      } else if (madeMemoryBank) {
        for (const f of undoStateMigrate([{ kind: "mkdir", path: memoryBank }])) verify(`state migrate (undo): ${f}.`);
      }
    }
    if (left) STATE_MIGRATE_HALF_MOVED = true;
    verify(
      `state migrate (${step}): ${why}. ` +
        (failed.length === 0 ? `Every rename was undone; ${notMoved}.` : `${notMoved}, and the undo is incomplete: each undo step that failed has its own verify line.`),
    );
    return false;
  };
  // (f) One call per step class, so a failed rename names the class of its step: the state root, then each archive
  // move, then each staged write.
  const rootWhy = migrateRename(journal, rootRename.from, rootRename.to);
  if (rootWhy !== null) return commitFailed("commit, the state root rename", rootWhy);
  for (const archiveMove of archiveMoves) {
    const moveWhy = migrateRename(journal, archiveMove.from, archiveMove.to);
    if (moveWhy !== null) return commitFailed("commit, an archive move", moveWhy);
  }
  for (const stagedWrite of stagedWrites) {
    const writeWhy = migrateRename(journal, stagedWrite.from, stagedWrite.to);
    if (writeWhy !== null) return commitFailed("commit, a staged write", writeWhy);
  }
  // (g)
  const homeProblems: string[] = [];
  for (const h of plan.originals) {
    const at = targetPath(h.at);
    if (h.match === "identical") {
      const before = read.records.get(h.original);
      if (before === undefined || before === null || treeRecord(TARGET, h.at) !== before) {
        homeProblems.push(`${oneLine(at)} is not ${oneLine(h.original)} unchanged`);
      }
      continue;
    }
    const original = read.inputs.legacy.find((f) => f.rel === h.original);
    const now = readUserFile(at);
    if (original === undefined || now.state !== "ok" || !now.bytes.subarray(0, original.bytes.length).equals(original.bytes)) {
      homeProblems.push(`${oneLine(at)} does not begin with the bytes of ${oneLine(h.original)}`);
    }
  }
  for (const w of plan.writes) {
    const now = readUserFile(targetPath(w.rel));
    if (now.state !== "ok" || !now.bytes.equals(w.bytes)) homeProblems.push(`${oneLine(targetPath(w.rel))} does not hold the planned bytes`);
  }
  if (homeProblems.length > 0) return commitFailed("post-commit proof", homeProblems.join("; "));
  // (g1) Plan 38-10: the context archive's moves, journaled with the commit, so a failed render undoes them too.
  if (context !== null) {
    const contextWhy = moveContextFolders(journal, context);
    if (contextWhy !== null) return commitFailed("context archive", contextWhy);
  }
  // (g2)
  const render = renderMigratedTrace();
  rendered = render;
  if (!render.ok) return commitFailed("trace render", render.why);
  // (h)
  const marker = targetPath(LAYOUT_MARKER_REL);
  try {
    writeFileSync(marker, `${LAYOUT_MARKER_CONTENT}\n`, { flag: "wx" });
  } catch (e) {
    return commitFailed("marker", `${marker} could not be written (${errCode(e)})`);
  }
  // (i) Nothing here is undone: the state is on the v3 layout and marked.
  try {
    unlinkSync(commitPlan);
  } catch (e) {
    report("note", `${commitPlan} could not be taken away (${errCode(e)}); it only lists this run's renames, none of which needs putting back`);
  }
  // A staging directory left after the marker blocks every later run: a plain install and every --migrate refuse while
  // anything is at MIGRATE_STAGING_REL. The note says the migrate completed and that the directory goes by hand.
  const left = clearEmptyMigrateDirs(staging);
  if (left.length > 0) {
    report(
      "note",
      `the staging directory ${staging} was left, holding ${left.map(oneLine).join(", ")}. The migrate completed and ` +
        "nothing in that directory is needed, but every later install and --migrate refuses while it exists: remove it " +
        "by hand before the next install",
    );
  }
  report("moved", `${LEGACY_STATE_ROOT_REL}/ → ${STATE_ROOT_REL}/ (${read.inputs.legacy.length} file(s), unchanged)`);
  const sizeOf = new Map(read.inputs.legacy.map((f) => [movedRel(f.rel), f.bytes.length] as const));
  if (read.inputs.progress !== null) sizeOf.set(PROGRESS_REL, read.inputs.progress.length);
  for (const m of plan.archiveMoves) report("archived", `${oneLine(m.from)} → ${oneLine(m.to)} (${sizeOf.get(m.from) ?? 0} bytes, unchanged)`);
  for (const w of plan.writes) report("created", `${oneLine(w.rel)} (${w.bytes.length} bytes; ${oneLine(w.source)})`);
  for (const n of plan.notes) report("note", oneLine(n));
  if (context !== null) reportContextArchive(context);
  report("ok", `trace render: ${render.summary}`);
  report("created", `${LAYOUT_MARKER_REL} (${LAYOUT_MARKER_CONTENT})`);
  printMigrateBudgets(plan, traceBudgetFindings());
  return true;
}

// MIGRATE_KIT_PLAN: the kit plan a --migrate over an old layout built before any migration step. The
// install run below executes it instead of building a second one (there is one render per run).
let MIGRATE_KIT_PLAN: KitPlan | null = null;
// MIGRATE_KIT_WRITE: that run's KIT_WRITE decision (D-32, plan 33.1-32), taken in the pre-check so a
// kit the human did not consent to refuses the whole migration, and so the prompt is asked once.
let MIGRATE_KIT_WRITE: KitWrite | null = null;
if (MIGRATE) {
  // THE MIGRATE SAME-RUN COMMAND (phase 34.1 gap round 2, D-31, DI-09; D-33). Both migrate arms that end INCOMPLETE (the
  // pre-check's refusal and the already-migrated arm) print the one migrate INCOMPLETE banner, printMigrateIncomplete
  // (plan 34.1-61, 2026-10-17, D-47, WR-43: it owns the banner and the line after it, which the pre-write refusal of a
  // --migrate run prints too), with SELECTION: its line runs --migrate again for the agents this run chose, by
  // migrateCommand (agentCommand with this run's context: the absolute script path, and this run's kit home, install
  // mode and kit checkout stated as GRUGOPS_HOME, INSTALL_MODE and GRUGOPS_SRC, D-38; no printed command carries
  // `--symlink`). A pre-check refusal changes nothing, so the target is still the old layout and this command, run as
  // printed once the cause is fixed, migrates it whole. Before, the banner said only "re-run --migrate", and a flag-less
  // --migrate over an old layout with no marker chooses its agents by detection, which may not be the agents this run
  // named. Printed under DRY_RUN too.
  const layout = detectOldLayout();
  // A --MIGRATE IS WHOLE OR NOT AT ALL, TOO (red-team B1 of plan 33.1-31, D-32, D-18). Everything the
  // migration can refuse before it changes anything is asked first: the legacy config carry and the
  // whole kit plan (built with the configuration the carry will put in place, so the DRY_RUN preview
  // renders what the real run renders, B3). If anything refuses, NOTHING is migrated: no handoffs
  // backup, no config moved, no agent-factory/ renamed, no kit written, no marker. The target is still
  // the old layout, so fixing what the verify lines name and re-running --migrate performs the whole
  // migration. Before, a refused kit plan still moved the config, renamed agent-factory/ and wrote the
  // marker, and the next --migrate said "already migrated. Nothing to do" over install's own links.
  // THE V3 STATE ARM (phase 38, plan 38-03, D-11): a repository whose planning state is in the pre-v3 layout moves that
  // state in this run. Its inputs are read and its plan made here, and its refusals join the one pre-check below, so a
  // refusal of any arm stops the run before any write. Plan 38-07 (D-19, Phase 36 WR-04): this holds for an installed
  // two-root repository (isMigrated) too. Every v2.x install seeded the pre-v3 board, so the already-migrated arm below
  // answers only a state layout that is not pre-v3; on a pre-v3 one the kit plan is built here as well and the run
  // continues into the install run, which refreshes the kit and the runnables to read the new layout.
  const state = stateLayout();
  const v3State = state === "pre-v3";
  // Plan 38-07 (MIGRATE-04, MIGRATE-01): a both or an unreadable state layout, and on a layout the v3 arm does not move a
  // staging directory left by another migrate, are refused on every kit arm, in the same pre-check. (When the v3 arm
  // runs, stateMigrateRefusals asks for the staging directory itself.)
  const layoutRefusal = migrateLayoutRefusal(state) ?? (v3State ? null : stagingRefusal());
  // Plan 38-10 (MIGRATE-06): on a state already on the v3 layout with a valid marker, --archive-done-context runs the
  // context archive alone. Its read, its selection and its refusals (a held claim among them, D-13) join this pre-check.
  const currentArchive = ARCHIVE_DONE_CONTEXT && state === "current" && layoutMarkerValid();
  if (layout.isOldLayout || v3State || layoutRefusal !== null || currentArchive) {
    const refusals: string[] = [];
    if (layoutRefusal !== null) refusals.push(layoutRefusal);
    if (currentArchive && layoutRefusal === null) {
      const ids = currentContextTicketIds(refusals);
      CONTEXT_ARCHIVE = readContextArchive(ids);
      refusals.push(...CONTEXT_ARCHIVE.refusals);
      const claim = claimedQueueRefusal();
      if (claim !== null) refusals.push(claim);
    }
    if (layout.isOldLayout) {
      MIGRATE_CARRY_PENDING = true;
      refusals.push(...planConfigCarry().refusals);
    }
    if (v3State) {
      const read = readMigrateInputs();
      const plan = planStateMigrate(read.inputs);
      refusals.push(...stateMigrateRefusals(read, plan));
      // Plan 38-10: the context archive's read and selection, over the ticket IDs of the state this migrate leaves.
      let context: ContextArchiveRun | null = null;
      if (ARCHIVE_DONE_CONTEXT && plan.refusals.length === 0) {
        context = readContextArchive(migratedContextTicketIds(read.inputs, plan));
        refusals.push(...context.refusals);
      }
      STATE_MIGRATE = { plan, read, context };
    }
    // The kit plan and its KIT_WRITE decision only when Claude Code is chosen (plan 34.1-08, D-06): a --migrate for
    // other agents writes no Claude Code kit file, so it neither builds a kit plan nor asks for kit consent; the
    // config carry and the in-repo kit backup run as they always did. When the v3 arm runs, the kit plan is built here
    // too (D-11, D-19), so a kit refusal stops the state move before any write.
    if ((layout.isOldLayout || v3State) && SELECTED_KINDS.has("claude-kit")) {
      MIGRATE_KIT_PLAN = buildKitPlan();
      if (!MIGRATE_KIT_PLAN.ok) refusals.push(...MIGRATE_KIT_PLAN.refusals);
      if (refusals.length === 0 && MIGRATE_KIT_PLAN.ok) {
        MIGRATE_KIT_WRITE = kitWriteDecision(MIGRATE_KIT_PLAN);
        if (MIGRATE_KIT_WRITE.go === "no") refusals.push(...MIGRATE_KIT_WRITE.verifies);
      }
    }
    if (refusals.length > 0) {
      console.log(
        v3State
          ? `== grugops migrate (pre-v3 state ${LEGACY_STATE_ROOT_REL}/ → ${STATE_ROOT_REL}/${layout.isOldLayout ? "; old in-repo layout → two-root" : ""}) ==`
          : layout.isOldLayout
            ? "== grugops migrate (old in-repo layout → two-root) =="
            : "== grugops migrate ==",
      );
      console.log(`target: ${TARGET}`);
      if (DRY_RUN) console.log("mode:   DRY_RUN (no filesystem changes)");
      console.log("\n-- migrate pre-check (before any change) --");
      for (const why of refusals) verify(why);
      report(
        "migrate",
        v3State
          ? `nothing was migrated: ${refusals.length} refusal(s) above were found before the first change, and ` +
              `--migrate changes a target whole or not at all. ${LEGACY_STATE_ROOT_REL}/ was not moved to ` +
              `${STATE_ROOT_REL}/, ` +
              (layout.isOldLayout ? "no configuration was moved, agent-factory/ was not backed up, " : "") +
              `no skill or adapter was written, linked or unlinked, and no marker was written: ${TARGET} is still on ` +
              `the pre-v3 layout. Resolve each verify above and re-run --migrate.`
          : !layout.isOldLayout
            ? `nothing was migrated: ${refusals.length} refusal(s) above were found before the first change, and ` +
              "--migrate changes a target whole or not at all. No planning state was moved, no skill or adapter was " +
              "written, linked or unlinked, and no marker was written: " +
              `${TARGET} is as it was. Resolve each verify above and re-run --migrate.`
          : `nothing was migrated: ${refusals.length} refusal(s) above were found before the first change, and ` +
              `--migrate changes a target whole or not at all. No configuration was moved, agent-factory/ was not ` +
              `backed up, ${LEGACY_HANDOFFS_REL}/ was not backed up, no skill or adapter was written, linked or unlinked, ` +
              `and no marker was written: ${TARGET} is still the old layout. Resolve each verify above and re-run --migrate.`,
      );
      printMigrateIncomplete(true, SELECTION);
      // A MID-SCRIPT EXIT, the seventh of the pinned count: the run must stop before the handoffs
      // backup and the install run below. Its output is a few kilobytes.
      process.exit(VERIFY_FINDINGS > 0 ? 3 : 0);
    }
  }
  // MIGR-04 (Phase 24, D-17 reconcile): back up a user's runtime-accumulated legacy handoffs
  // directory (LEGACY_HANDOFFS_REL) on EVERY --migrate path — the already-two-root isMigrated arm,
  // the old-layout path, AND the clean fall-through — because a user can have accumulated handoffs
  // under the old relay regardless of layout state. Folded into the existing orchestration here
  // (never a colliding new flag); the step is a clean no-op when that directory is absent (D-20
  // idempotent) and aborts without clobbering on a backup-name collision (D-18). It runs BEFORE the
  // isMigrated early-exit so an already-migrated repo still gets its handoffs backed up.
  console.log("\n-- handoffs backup (MIGR-04) --");
  // When the v3 arm will move the pre-v3 root (plan 38-03), the legacy handoffs directory inside it moves with it,
  // unchanged, so it is not backed up: one ok line says so.
  const handoffsBackedUp = STATE_MIGRATE === null ? migrateHandoffs() : noteHandoffsMove();
  // Plan 38-07 (MIGRATE-04): on a fresh or a current state layout the v3 arm has nothing to move. Its one line (fresh)
  // or the marker's line (current) is printed here, and the state is not written; the arms below run as before.
  if (state === "fresh" || state === "current") {
    console.log("\n-- state migrate --");
    if (state === "fresh") {
      report("ok", `no planning state to migrate: there is no board at ${BOARD_REL} or at ${LEGACY_BOARD_REL}, so the state migrate has nothing to move`);
    } else {
      currentLayoutNote();
    }
    // Plan 38-10: the context archive alone (a valid marker), or one line that the flag moves nothing here.
    if (CONTEXT_ARCHIVE !== null) {
      CONTEXT_MOVED = runContextArchive(CONTEXT_ARCHIVE);
    } else if (ARCHIVE_DONE_CONTEXT) {
      report(
        "note",
        `--archive-done-context moves nothing here: ` +
          (state === "fresh"
            ? "there is no planning state, so no ticket is Done"
            : `the planning state is on the v3 layout but ${LAYOUT_MARKER_REL} does not mark it as migrated`) +
          `, and the context archive runs only with a state migrate or on state that marker marks`,
      );
    }
  }
  if (layout.isMigrated && state !== "pre-v3") {
    // Plan 33.1-40: this arm writes no marker, so the backup it may have made is recorded here.
    const handoffsRecorded = recordBackupsInMarker();
    // THE CLOSING (plan 34-26, D-25, the 27-13 class rule): built from what this arm did (the handoffs
    // backup, its record, DRY_RUN) and chosen on the same branch as the exit status from VERIFY_FINDINGS.
    // A no-change sentence is printed only when this run changed nothing.
    if (VERIFY_FINDINGS > 0) {
      printMigrateIncomplete(true, SELECTION);
    } else {
      console.log(
        layout.leftoverKit
          ? "This repo is already migrated to the two-root layout, but a leftover LIVE in-repo agent-factory/ remains."
          : "This repo is already migrated to the two-root layout.",
      );
      if (handoffsBackedUp && DRY_RUN) {
        console.log(`DRY_RUN: this run would back up ${LEGACY_HANDOFFS_REL}/ (see the would-backup line above). Nothing was changed.`);
      } else if (handoffsBackedUp) {
        const made = [...BACKUPS.values()].find((e) => e.origin === "handoffs");
        const where = made === undefined ? "(see the backed-up line above)" : `to ${made.path}`;
        console.log(
          `This run backed up ${LEGACY_HANDOFFS_REL}/ ${where} and ` +
            (handoffsRecorded
              ? `recorded the backup in ${MARKER_REL}.`
              : `did not record the backup in ${MARKER_REL} (see the note above); uninstall and --prune-old-kit leave it.`),
        );
      }
      // Plan 38-10: the context archive moved (or, under DRY_RUN, would move) folders, so this run is not a no-op.
      if (CONTEXT_MOVED > 0) {
        console.log(
          DRY_RUN
            ? `DRY_RUN: this run would move ${CONTEXT_MOVED} context folder(s) to ${CONTEXT_ARCHIVE_REL}/. Nothing was changed.`
            : `This run moved ${CONTEXT_MOVED} context folder(s) to ${CONTEXT_ARCHIVE_REL}/, unchanged.`,
        );
      }
      const changed = handoffsBackedUp || CONTEXT_MOVED > 0;
      if (layout.leftoverKit) {
        console.log(
          `${changed ? "" : "Nothing was changed. "}Once you have confirmed the shared kit at ${GRUGOPS_HOME} is in use,`,
        );
        console.log(
          "back up and remove the leftover agent-factory/ by hand — prune removes only the backups install",
        );
        console.log("recorded making, never a live kit, so it cannot clear this one.");
      } else if (!changed) {
        console.log("Nothing to do.");
      }
    }
    process.exit(VERIFY_FINDINGS > 0 ? 3 : 0);
  }
  if (layout.isOldLayout) {
    console.log("== grugops migrate (old in-repo layout → two-root) ==");
    console.log(`target: ${TARGET}`);
    if (DRY_RUN) console.log("mode:   DRY_RUN (no filesystem changes)");
    console.log("\n-- migrate pre-steps --");
    migratePreSteps();
    // FALL THROUGH into the install run below (D-02): it copies the fresh kit from source (D-01),
    // re-materializes the resolver adapters, seeds state (incl. the carried-forward config), and
    // writes the marker.
  }
  // isClean (or any other non-old, non-migrated state): fall through to a normal fresh install (D-11).
}

// --- run -------------------------------------------------------------------
console.log("== grugops install ==");
console.log(`source: ${SOURCE_LINE}`);
console.log(`home:   ${GRUGOPS_HOME}`);
console.log(`kit:    ${KIT_ROOT}`);
console.log(`target: ${TARGET}`);
if (DRY_RUN) console.log("mode:   DRY_RUN (no filesystem changes)");
console.log(`tools detected: ${detectTools()}`);
console.log(`agents: ${SELECTION.map((h) => `${h.name} (${SELECTION_WHY.get(h.id)})`).join(", ")}`);
// A recorded id the registry does not know (a later build's agent, or a hand edit) is kept in the record and never
// acted on (T-34.1-10); the run says so.
if (INSTALLED_BEFORE.source === "recorded" && INSTALLED_BEFORE.unknown.length > 0) {
  report(
    "note",
    `${MARKER_REL} records ${INSTALLED_BEFORE.unknown.map((id) => JSON.stringify(id)).join(", ")}, which this build does ` +
      `not know as an agent: install neither installs nor removes anything for ${INSTALLED_BEFORE.unknown.length > 1 ? "them" : "it"} ` +
      `and keeps ${INSTALLED_BEFORE.unknown.length > 1 ? "them" : "it"} in the record`,
  );
}

// 0. Copy the read-only kit to $GRUGOPS_HOME (atomic) — first so the seed source + VERSION exist.
// Explicit default (retainBackup=false): the install path never retains a backup; Plans 02/03 pass
// the mode they need (--update retains).
console.log("\n-- kit --");
copyKit(false);

console.log("\n-- adapters --");

// 1. Lay down whatever skills and adapters the kit source carries (KIT-02 / D-18) — the sets are
// derived by readdirSync at this call site, so a kit that grows a new adapter needs no installer
// edit. Routing is per-file and by CONTENT (D-06): a source body carrying the resolver slot line is
// materialized (strip-then-inject of the absolute KIT path); anything else is plain-copied. That one
// rule replaces both the old hand-listed skill loop and its by-name skip of the single resolver
// skill, and it is what makes every adapter a resolver with no exception list.
//
// THREE STATES, BRANCHED EXPLICITLY (27-13). Each derivation is now taken ONCE here and branched on
// all three of its states, mirroring uninstall.ts's wording so a reader moving between the two files
// sees ONE contract rather than two. Before this the helpers returned [] on an unreadable directory,
// these loops ran zero times, and the run still printed a completion banner — a silent no-op install.
//
// ALL OR NOTHING (plan 33.1-31, D-32): buildKitPlan() finds every refusal before the first kit write,
// and executeKitPlan() runs only when there is none. See "THE KIT WRITE PLAN" above materializeAdapter.
// SRC_SKILLS, SRC_ADAPTERS and SRC_NESTED are derived above the --migrate branch (red-team B1 of plan
// 33.1-31): a --migrate over an old layout builds its kit plan before any migration step.

// buildKitPlan: phase one. Reads every kit source (through readUserFile), renders the adapters and
// reads each rendered file INSIDE the render callback, before the mirror is deleted, then asks
// kitDestDecision about every destination. It writes, links, unlinks and creates nothing; every
// refusal is collected rather than returned on, so one run names them all.
function buildKitPlan(): KitPlan {
  const refusals: string[] = [];
  const skills: KitEntry[] = [];
  const adapters: KitEntry[] = [];
  const resolution: Array<readonly [string, string]> = [];

  if (SRC_SKILLS === null) {
    refusals.push(
      `.claude/skills/ — cannot read ${join(GRUGOPS_SRC, ".claude", "skills")}, so the install set is ` +
        `unknown. No skill was installed. Re-run the installer from ${COMPLETE_SOURCE}.`,
    );
  } else if (SRC_SKILLS.length === 0) {
    refusals.push(
      `.claude/skills/ — ${join(GRUGOPS_SRC, ".claude", "skills")} was read successfully but holds no ` +
        `skill, so there was nothing to install. This is a different condition from an unreadable ` +
        `directory and needs a different remedy: check the kit source, not the checkout.`,
    );
  } else {
    for (const s of SRC_SKILLS) {
      const src = join(GRUGOPS_SRC, ".claude", "skills", s, "SKILL.md");
      const dest = join(TARGET, ".claude", "skills", s, "SKILL.md");
      const label = `.claude/skills/${s}/SKILL.md`;
      // The source is read ONCE, and the route is taken from those bytes (carriesSlot, the rule
      // the router applies everywhere), so routing and injection cannot disagree about one file.
      const read = readUserFile(src);
      if (read.state === "absent") {
        skills.push({ dest, label, kind: "missing", src });
      } else if (read.state !== "ok") {
        refusals.push(`${label}: the kit source ${src} ${unreadState(read)}. Nothing was installed for it.`);
      } else if (carriesSlot(read.text)) {
        skills.push({ dest, label, kind: "materialize", src, text: transformAdapter(read.text, KIT_ROOT).text });
      } else {
        skills.push({ dest, label, kind: INSTALL_MODE === "copy" ? "copy" : "link", src, bytes: read.bytes, srcText: read.text });
      }
    }
  }

  if (SRC_ADAPTERS === null) {
    refusals.push(
      `.claude/agents/ — cannot read ${join(GRUGOPS_SRC, ".claude", "agents")}, so the install set is ` +
        `unknown. No adapter was installed. Re-run the installer from ${COMPLETE_SOURCE}.`,
    );
  } else if (SRC_ADAPTERS.length === 0) {
    refusals.push(
      `.claude/agents/ — ${join(GRUGOPS_SRC, ".claude", "agents")} was read successfully but holds no ` +
        `adapter, so there was nothing to install. This is a different condition from an unreadable ` +
        `directory and needs a different remedy: check the kit source, not the checkout.`,
    );
  } else {
    // THE BYTE SOURCE IS THE RENDER; THE SET IS STILL srcAdapterFiles(GRUGOPS_SRC) (D-01, phase 29.2).
    //
    // Keeping SRC_ADAPTERS as the install SET is not a detail. install/uninstall.ts derives its
    // removal set from that SAME call, so an install set taken from the mirror instead would place a
    // file the reversal cannot see — the CR-02/D-28 defect that shipped once already. The mirror is
    // the per-member BYTE source and nothing more.
    //
    // EVERY RENDERED FILE IS READ INTO THE PLAN INSIDE THIS CALLBACK, so the mirror exists for exactly
    // the span that reads it, and the write phase never reads it: it is gone by then (plan 33.1-31).
    const adapterSet = SRC_ADAPTERS;
    renderAdaptersInMirror((render) => {
      // The same render produced every host's role sub-agent set (plan 47-11, D-22): its bytes are read here, while
      // the mirror exists, so a run that chose Claude Code and other hosts renders once.
      captureHostSets(render);
      // The REAL file on this machine. Named in every finding below because the generator's own
      // message names a temporary mirror path that does not exist on the user's filesystem.
      const targetConfigFile = renderConfigInput().label;

      if (!render.ok) {
        // R-5: NO FALLBACK BYTE SOURCE. Falling back to the kit-shipped adapter bytes would be a
        // second byte source and a silent downgrade of a configured target to `inherit` — the shape
        // D-03 and D-11 both reject. A render that did not complete installs nothing, names the
        // condition, lets every other install class finish, and the run reports itself INCOMPLETE.
        refusals.push(
          `.claude/agents/ — ${render.reason}\n` +
            `                 No adapter was installed, and every adapter already in ` +
            `${join(TARGET, ".claude", "agents")} was left exactly as it was. The model configuration ` +
            `this run reads is ${targetConfigFile}; ${TEMP_MIRROR_DISCLAIMER}`,
        );
        return;
      }

      // SET EQUALITY IN BOTH DIRECTIONS, BEFORE THE FIRST WRITE. Asserted with every extra and every
      // missing member NAMED: a bare count disagreement would say that the two sets differ and never
      // which member is the problem. The render runs to completion and is checked here, so rendering
      // and materializing are never interleaved.
      const rendered = render.value.files;
      RENDERED_ADAPTERS = rendered;
      const extra = adapterSet.filter((name) => !rendered.includes(name));
      const missing = rendered.filter((name) => !adapterSet.includes(name));
      if (extra.length > 0 || missing.length > 0) {
        let why =
          `.claude/agents/ — the install set derived from ${join(GRUGOPS_SRC, ".claude", "agents")} ` +
          `(${adapterSet.length} member(s)) is not the set the render produced ` +
          `(${rendered.length} member(s)), so this run cannot vouch for the bytes it would write.`;
        if (extra.length > 0) {
          why +=
            `\n                 ${extra.length} member(s) in the kit source that the render does not ` +
            `produce: ${extra.join(", ")}`;
        }
        if (missing.length > 0) {
          why +=
            `\n                 ${missing.length} member(s) the render produces that the kit source ` +
            `does not carry: ${missing.join(", ")}`;
        }
        refusals.push(
          `${why}\n` +
            `                 No adapter was installed and every pre-existing target adapter was left ` +
            `as it was. Re-run the installer from ${COMPLETE_SOURCE} whose adapter directory ` +
            `matches its role corpus.`,
        );
        return;
      }

      // THE MEMBER-COUNT CROSS-CHECK, AGAINST A LISTING THIS SIDE DERIVED ITSELF.
      //
      // PLACED AFTER THE SET HALF, DELIBERATELY. An extra or a missing member also moves this number,
      // and the set half names WHICH member — a strictly better finding for the same defect. By this
      // line the two listings are provably set-equal, so the number below is the one the announcing
      // run actually produced.
      //
      // AND IT IS CHECKED AGAINST A DERIVATION, NOT AGAINST THE ANNOUNCEMENT ALONE, because a vacuity
      // floor catches an EMPTY resolution and never a silently SHORT one.
      const announced = render.value.assignment;
      if (announced.roles !== rendered.length) {
        refusals.push(
          `.claude/agents/ — the render announced a resolution covering ${announced.roles} role(s), ` +
            `while this run derived ${rendered.length} rendered adapter(s) from the render's own ` +
            `output directory. The two numbers must agree: a run installing over a disagreement ` +
            `would be installing a set it cannot vouch for.\n` +
            `                 No adapter was installed and every pre-existing target adapter was left ` +
            `as it was. The model configuration this run reads is ${targetConfigFile}.`,
        );
        return;
      }
      // ...AND THE SAME CHECK FOR THE EFFORT DIAL, AT THE SAME SITE (plan 34-15, D-20, RC-1). The
      // effort announcement carries its own member count, and it is held to the same derived listing.
      if (announced.effort.roles !== rendered.length) {
        refusals.push(
          `.claude/agents/ — the render announced an effort resolution covering ` +
            `${announced.effort.roles} role(s), while this run derived ${rendered.length} rendered ` +
            `adapter(s) from the render's own output directory. The two numbers must agree: a run ` +
            `installing over a disagreement would be installing a set it cannot vouch for.\n` +
            `                 No adapter was installed and every pre-existing target adapter was left ` +
            `as it was. The model configuration this run reads is ${targetConfigFile}.`,
        );
        return;
      }

      // THE ALIAS AND THE EFFORT LEVEL EVERY RENDERED ADAPTER CARRIES, READ OUT OF BOTH ITS TEXTS — THE
      // RENDER AND THE TEXT ABOUT TO BE WRITTEN — for ALL members before any write: a refusal on the
      // last member still leaves the target untouched. Each value is compared with the value the
      // generator announced for that adapter (plan 34-20, D-22, D-24), so a line the generator wrote
      // wrong (case B) and a line the transform dropped or changed (case A) are both refused by name.
      let memberRefused = false;
      for (const f of adapterSet) {
        const label = `.claude/agents/${f}`;
        // Read through readUserFile (the census floor: install.js holds no raw content read). This is
        // the ONE read of the rendered file; the plan keeps its final text in memory.
        const renderedRead = readUserFile(join(render.value.dir, ".claude", "agents", f));
        if (renderedRead.state !== "ok") {
          refusals.push(
            `.claude/agents/ — ${label} was rendered but could not be read back ` +
              `(it ${renderedRead.state === "absent" ? "is missing" : unreadState(renderedRead)}), so the model it would be installed ` +
              `with is unknown. No adapter was installed and every pre-existing target adapter was ` +
              `left as it was.`,
          );
          memberRefused = true;
          continue;
        }
        const text = renderedRead.text;

        // THE ROUTING FLOOR, ASKED BEFORE THE BANNER FLOOR BECAUSE IT BOUNDS WHAT THAT FLOOR MEANS.
        //
        // FOUND BY REPRODUCTION, NOT BY READING (29.2-03 task 2). A rendered adapter carrying exactly
        // one recognised banner and NO kit slot line was once copied RAW, so the target received a
        // file still naming the generator command, and the run exited 0 claiming completion. Nothing
        // in a target may name a command the target cannot run, so a rendered agent adapter that
        // cannot be materialized is a refusal rather than a copy. Asked through the router's own rule
        // (carriesSlot) on the bytes that will be written, so the refusal and the routing cannot come
        // to two different answers about one file. RENDERED AGENT ADAPTERS ONLY: a skill without the
        // slot line is legitimately copied.
        if (!carriesSlot(text)) {
          refusals.push(
            `.claude/agents/ — ${label} was rendered without the installer's kit slot line, so it ` +
              `cannot be materialized: its provenance banner would not be rewritten and it would ` +
              `reach the target still naming a command the target cannot run. A rendered agent ` +
              `adapter that this installer cannot materialize is refused rather than copied raw.\n` +
              `                 No adapter was installed and every pre-existing target adapter was ` +
              `left as it was. Re-run the installer from a kit checkout whose generator and installer ` +
              `are the same version.`,
          );
          memberRefused = true;
          continue;
        }

        // THE BANNER COUNT FLOOR (D-14), ASKED HERE AND ONLY HERE: about bytes THIS RUN rendered for
        // an AGENT adapter. The one slot-carrying skill legitimately carries ZERO banner lines, so the
        // assertion belongs at the call site that knows what it is looking at. A COUNT, not a boolean:
        // zero (the generator's wording moved, so every target adapter would keep naming a command it
        // cannot run) and two-or-more (a shape this installer cannot rewrite) are different defects.
        const transformed = transformAdapter(text, KIT_ROOT);
        if (transformed.banners !== 1) {
          refusals.push(
            `.claude/agents/ — ${label} was rendered carrying ${transformed.banners} recognised provenance ` +
              `banner line(s) where exactly one was required, so the banner this installer would ` +
              `write into the target cannot be placed. Zero means the generator's wording moved away ` +
              `from the line this installer recognises, which would leave every target adapter naming ` +
              `a command the target cannot run; two or more means the rendered file is not the shape ` +
              `this installer knows how to rewrite.\n` +
              `                 No adapter was installed and every pre-existing target adapter was ` +
              `left as it was. Re-run the installer from a kit checkout whose generator and installer ` +
              `are the same version.`,
          );
          memberRefused = true;
          continue;
        }

        // BOTH DIALS, READ OUT OF BOTH TEXTS (plan 34-20, D-22, D-24, RC-1). The render is what the
        // generator wrote; the transformed text is what the plan entry below carries and what the
        // write phase writes, so this is the last point at which a dropped, duplicated or changed
        // `model:` or `effort:` line can be seen before it reaches the target. The floors hold on
        // both texts, each its own named refusal, the render's first.
        const renderedDials = readRenderedDials(text, label, "rendered");
        const writtenDials = readRenderedDials(transformed.text, label, "written");
        if (!renderedDials.ok || !writtenDials.ok) {
          for (const reason of [
            ...(renderedDials.ok ? [] : renderedDials.reasons),
            ...(writtenDials.ok ? [] : writtenDials.reasons),
          ]) {
            refusals.push(
              `.claude/agents/ — ${reason}\n` +
                `                 No adapter was installed and every pre-existing target adapter was ` +
                `left as it was.`,
            );
          }
          memberRefused = true;
          continue;
        }
        // EACH TEXT'S VALUES AGAINST THE VALUES THE GENERATOR ANNOUNCED FOR THIS ADAPTER, BOTH DIALS,
        // through the one comparison (dialDisagreements says what each comparison catches). The
        // adapter's name in the announced map is its rendered file name without `.md`.
        const disagreements = dialDisagreements(
          label,
          f.slice(0, -".md".length),
          [
            { which: "rendered", alias: renderedDials.alias, effort: renderedDials.effort },
            { which: "written", alias: writtenDials.alias, effort: writtenDials.effort },
          ],
          announced,
        );
        if (disagreements.length > 0) {
          for (const reason of disagreements) {
            refusals.push(
              `.claude/agents/ — ${reason}\n` +
                `                 No adapter was installed and every pre-existing target adapter was ` +
                `left as it was.`,
            );
          }
          memberRefused = true;
          continue;
        }
        adapters.push({
          dest: join(TARGET, ".claude", "agents", f),
          label,
          kind: "materialize",
          // Today every adapter is rendered to a regular file; an install made before the render
          // linked it to exactly this kit source path, so that link is install's own.
          src: join(GRUGOPS_SRC, ".claude", "agents", f),
          text: transformed.text,
          alias: writtenDials.alias,
        });
      }
      if (memberRefused) return;

      // THE RESOLUTION REPORT (D-04), CAPTURED FOR THE WRITE PHASE. The generator's own announcement
      // lines are relayed VERBATIM — the installer authors no preset wording of its own and holds no
      // copy of either marker. They are relayed through the padded report channel, so the relayed text
      // is a MENTION rather than a second announcement (T-29.2-08). executeKitPlan prints them between
      // the skills and the adapters, where this callback used to.
      for (const line of render.value.stdout.split("\n")) {
        if (line.trim() === "") continue;
        resolution.push(["render", line]);
      }
      // ...followed by the SAME disclaimer the doctor's NO VERDICT arm and the render-refusal arm
      // carry (WR-05): the relayed lines name the temp mirror, which this run deletes. THE GENERATOR'S
      // OWN LINE IS NOT REWRITTEN; the disclaimer is added BESIDE it, from the one wording authority.
      resolution.push([
        "resolution",
        `the adapters were written to ${join(TARGET, ".claude", "agents")}; ${TEMP_MIRROR_DISCLAIMER}`,
      ]);
      // ...plus ONE line of the installer's own, naming the configuration file it read, or stating
      // plainly that none was found. A run that resolved nothing says so.
      resolution.push([
        "resolution",
        render.value.configPath === null
          ? `no configuration file was found at ${targetConfigFile}, so every role took the ` +
              `generator's zero-config answer and this run resolved nothing of its own`
          : `read from ${render.value.configPath}`,
      ]);
    });
  }

  // THE NESTED WALK'S THREE UNKNOWN-SET ARMS ARE KIT REFUSALS (red-team (c) of plan 33.1-31, D-32).
  // A subtree the walk declined to descend into (a cycle), could not read, or stopped in at its work
  // bound leaves the kit source NOT FULLY EXAMINED, the same fact as an unreadable source directory,
  // which refuses the kit. Before, these were reported after the kit write, so a run that named them
  // had already written the whole flat kit. A nested adapter the walk DID read (the flat-by-contract
  // refusal after the kit step) is different: it is a known file the contract keeps out of the install
  // set, so it cannot make the kit a mix of versions, and it stays a per-file verify.
  for (const rel of SRC_NESTED.cycles) {
    refusals.push(
      `.claude/agents/${rel} — the nested-adapter walk DECLINED TO DESCEND here: this directory ` +
        `already appears on its own recursion path, so following it would not terminate. Anything ` +
        `below it was therefore neither installed nor refused by name, so the kit source was not fully ` +
        `examined and no skill or adapter was installed. Break the symlink cycle under the adapter ` +
        `directory and re-run.`,
    );
  }
  for (const rel of SRC_NESTED.unreadable) {
    const at = rel === "" ? "" : `/${rel}`;
    refusals.push(
      `.claude/agents${at} — the nested-adapter walk COULD NOT READ this directory, so anything below ` +
        `it was NEITHER installed NOR refused by name. This is NOT the same fact as an empty ` +
        `directory: an empty directory was read and held nothing, while this one was never read at ` +
        `all, so its contents are unknown rather than known to be none, and no skill or adapter was ` +
        `installed. Fix the permissions on it or restore the checkout, then re-run.`,
    );
  }
  if (SRC_NESTED.overflow !== null) {
    const at = SRC_NESTED.overflow.at === "" ? "" : `/${SRC_NESTED.overflow.at}`;
    refusals.push(
      `.claude/agents${at} — the nested-adapter walk stopped after examining ` +
        `MAX_WALK_ENTRIES=${SRC_NESTED.overflow.limit} directory entries, so the adapter directory ` +
        `was NOT fully examined and anything past that point was neither installed nor refused by ` +
        `name, and no skill or adapter was installed. A symlink DAG with no cycle at all can expand ` +
        `into exponentially many distinct relative paths, which is what this bound exists to stop. ` +
        `Remove the cross-linked symlinks under the adapter directory and re-run.`,
    );
  }

  // TWO DESTINATIONS THAT FOLD TO ONE NAME (red-team B2 of plan 33.1-31). On a case-insensitive or a
  // normalisation-insensitive target the second write would land on the first file. kitNameCollisions
  // (kit-source.ts) folds every destination per component; any pair refuses the whole kit.
  const planned = [...skills, ...adapters].filter((e) => e.kind !== "missing");
  const relOf = (dest: string): string => canonicalPathSpelling(relative(TARGET, dest));
  for (const [a, b] of kitNameCollisions(planned.map((e) => relOf(e.dest)))) {
    refusals.push(
      a === b
        ? `${a} — the kit plan holds this destination twice, so two kit files would be written to one ` +
            `path. Re-run the installer from a kit checkout whose skill and adapter names are distinct.`
        : `${a} and ${b} — these two kit names differ only by letter case or Unicode normalisation, so on ` +
            `a case-insensitive or normalisation-insensitive filesystem (the macOS and Windows defaults) ` +
            `they are ONE path, and the second write would overwrite the first. Re-run the installer from ` +
            `a kit checkout whose skill and adapter names are distinct after case folding.`,
    );
  }

  // EVERY DESTINATION IS ASKED BEFORE THE FIRST WRITE, with the decision the writer asks again at the
  // write: a link, a FIFO, a hard link, a directory, or a link or non-directory on the way to any kit
  // path refuses the whole kit. Under --migrate, install's own link at a materialize destination is
  // marked to be unlinked in the write phase, never here.
  const decide = (e: KitEntry): KitEntry => {
    const d = kitDestDecision(e);
    if (d.act === "refuse") refusals.push(d.why);
    return d.act === "unlink" ? { ...e, unlinkFirst: true, planned: d } : { ...e, planned: d };
  };
  const plannedSkills = skills.map(decide);
  const plannedAdapters = adapters.map(decide);
  if (refusals.length > 0) return { ok: false, refusals };
  return { ok: true, skills: plannedSkills, adapters: plannedAdapters, resolution };
}

// The Claude Code kit is written only when Claude Code is chosen (plan 34.1-08, D-06, D-10): otherwise no kit plan is
// built, KIT_WRITTEN stays false, and every file already in .claude/ is left as it is (D-04).
if (!SELECTED_KINDS.has("claude-kit")) {
  report(
    "skipped",
    "Claude Code skills and adapters (Claude Code is not chosen in this run; every file already in .claude/ is left as it is)",
  );
} else {
  const kitPlan = MIGRATE_KIT_PLAN ?? buildKitPlan();
  if (kitPlan.ok) {
    // KIT_WRITE (D-32, plan 33.1-32): the one decision, taken once. A --migrate over an old layout
    // took it in its pre-check (the prompt is never asked twice).
    const go = MIGRATE_KIT_WRITE ?? kitWriteDecision(kitPlan);
    if (go.go === "no") {
      for (const why of go.verifies) verify(why);
      report(
        "kit",
        `no skill or adapter was written, linked or unlinked: the kit is written whole or not at all, and ` +
          `every kit file already in ${join(TARGET, ".claude")} was left exactly as it was. Resolve each verify above and re-run.`,
      );
    } else if (go.go === "write" || backupEditedKitFiles(go.files)) {
      KIT_WRITTEN = true;
      executeKitPlan(kitPlan);
    } else {
      report(
        "kit",
        `no skill or adapter was written, linked or unlinked: a backup failed, and no kit file is written until every ` +
          `edited file is backed up. Every kit file in ${join(TARGET, ".claude")} was left exactly as it was.`,
      );
    }
  } else {
    for (const why of kitPlan.refusals) verify(why);
    report(
      "kit",
      `no skill or adapter was written, linked or unlinked: ${kitPlan.refusals.length} refusal(s) above ` +
        `were found before the first kit write, and the kit is written whole or not at all. ` +
        `Every kit file already in ${join(TARGET, ".claude")} was left exactly as it was. Resolve each ` +
        `verify above and re-run.`,
    );
  }
  reportStaleKitAdapters();
}

// reportStaleKitAdapters (plan 39-10, D-13): install's half of STALE KIT ADAPTERS (see staleKitAdapters). Asked over the
// previous ledger, whatever the kit write decided, so a refused or previewed run names the same files a written one
// does. A held record is recorded in KIT_FILES as a carry (identicalKitDest's rule: the earlier record, never one
// learned from these bytes), so the next ledger keeps it and uninstall can still remove the file; recordKitFile records
// nothing under DRY_RUN. The file itself is never removed, renamed or written.
// Then, whatever the ledger's state, the presence path (plan 39-13, WR-06): one uncounted note per unshipped adapter
// the ledger holds no kit-true record of. No verify, no record, no exit change; the skipped note prints once.
function reportStaleKitAdapters(): void {
  if (PREVIOUS_LEDGER.state === "ok") {
    const stale = staleKitAdapters(PREVIOUS_LEDGER);
    if (stale === null) {
      report("note", staleAdaptersSkippedText());
      return;
    }
    for (const s of stale) {
      // IN-03: nextLedgerEntries already carries every held kit-true record of the previous ledger. This call states
      // the stale path's own carry on purpose, so the rule that keeps uninstall able to remove the file is visible here.
      if (s.held) recordKitFile(join(TARGET, ...s.rel.split("/")), s.record);
      verify(staleAdapterText(s));
    }
  }
  const unrecorded = unrecordedStaleAdapters(PREVIOUS_LEDGER);
  if (unrecorded === null) {
    report("note", staleAdaptersSkippedText());
    return;
  }
  if (unrecorded.unreadable !== null) {
    report("note", unrecordedAdaptersUnreadableText(unrecorded.unreadable));
    return;
  }
  for (const rel of unrecorded.paths) report("note", unrecordedStaleAdapterText(rel, ledgerSays(PREVIOUS_LEDGER)));
}

// The flat-directory contract, refused BY NAME rather than silently skipped (T-27-62). See
// srcNestedAdapterFiles() for why the install set stays flat while the platform recurses. A Claude Code adapter, so it
// is asked only when Claude Code is chosen (plan 34.1-08): a run that installs no adapter refuses none.
for (const rel of SELECTED_KINDS.has("claude-kit") ? SRC_NESTED_ADAPTERS : []) {
  verify(
    `.claude/agents/${rel} — the adapter directory is FLAT BY CONTRACT, so this nested adapter was ` +
      `NOT installed. Claude Code would load it from a nested path, which is exactly why it is ` +
      `refused here by name instead of skipped. Move it to the top level of the adapter directory.`,
  );
}

// THE CYCLE, UNREADABLE AND WORK-BOUND ARMS of the nested walk are kit-plan refusals since the
// red-team fixes of plan 33.1-31 (see buildKitPlan): each leaves the kit source not fully examined,
// so it refuses the whole kit before the first write.

// AGENTS.md is never written when the target has one of the user's. "Has one" is a regular file
// (readForWrite `ok`) or the link a --symlink install made to the checkout's AGENTS.md. Red-team of plan
// 33.1-26: it used to be existsSync, so a FIFO or a directory there read as "has one", and a dangling link
// read as "has none" and reached linkOrCopy. Nothing there → linkOrCopy; anything else → verify.
//
// THE REFRESH (plan 34-28, D-26 point 2, brief DC-2; plan 34-34, D-27 point 3): a regular file goes to
// refreshOwnFile, which asks refreshable (the kit's current text is carrierWant's: the kit source's AGENTS.md read
// through readUserFile; nothing to refresh to when that read is not ok). It is replaced only when PREVIOUS_LEDGER's
// `file` entry for it still holds as a `sha256:` record, that is, a copy install created in an earlier run and
// nobody edited since; a user's own AGENTS.md, or install's edited since, is never written, and install's route-note pass (noteStrandingCarriers, after the last carrier write) names it when it
// carries no kit route and that leaves a host without one (D-26 point 3, D-27 point 2). Install's own link (--symlink) is current by construction and is never refreshed.
{
  const agentsSrc = join(GRUGOPS_SRC, "AGENTS.md");
  const agentsDest = join(TARGET, "AGENTS.md");
  const agentsRead = isOwnLink(agentsDest, agentsSrc) ? null : readForWrite(TARGET, agentsDest);
  // installWouldWrite (phase 34.1, D-15) over the step's own read: the one owner the doctor asks too.
  const agentsWrite = agentsRead === null ? null : installWouldWrite(PREVIOUS_LEDGER, "AGENTS.md", agentsRead);
  if (agentsRead === null || agentsWrite === null) {
    report("skipped", "AGENTS.md (target already has one — left untouched)");
  } else if (agentsRead.state === "ok") {
    if (refreshOwnFile(agentsWrite, "AGENTS.md", "AGENTS.md") === "left") {
      report("skipped", "AGENTS.md (target already has one — left untouched)");
    }
  } else if (agentsRead.state === "blocked") {
    // Phase 34.1, D-16 (WR-16): a link the ledger records as one a --symlink install made gets linkOwnership's reason
    // and remedy (remove the link, re-run install.js), the ones the doctor prints, never "a link it did not create".
    const why = agentsWrite.act === "none" ? agentsWrite.why : blockedAt(agentsRead, agentsDest);
    verify(`AGENTS.md: ${blockedWriteText(PREVIOUS_LEDGER, "AGENTS.md", why)}. It was left untouched and nothing was copied to it.`);
  } else {
    // Plan 33.1-28 (brief DC-2): install created AGENTS.md, so it is recorded; uninstall removes an
    // AGENTS.md only on this record, never because it matches the kit's bytes (a never-installed
    // repository that took the minimal copy path holds exactly those bytes). The record says what
    // install wrote (the copy's bytes or the link's target), so an AGENTS.md changed since does not
    // match it (red-team R1).
    const created = linkOrCopy(agentsSrc, agentsDest, "AGENTS.md");
    if (created !== null) recordCreatedFile(agentsDest, created);
  }
}

// The local context threads rule in `.gitignore` (phase 47, plan 47-09, D-28): once per scripted install, whatever
// agents were chosen, because `.gitignore` is a shared path (no adapter kind's footprint claims it). It is written
// whether or not the target is a git repository: an ignore file outside one is harmless. ensureThreadsIgnore says how.
ensureThreadsIgnore(PREVIOUS_LEDGER);

// The block carriers, each only for its own agent (plan 34.1-08, D-06): CLAUDE.md's start-here block for Claude Code,
// the Copilot pointer block for Copilot. A carrier of an agent not chosen is neither read nor written here (D-04); an
// earlier install's block entry for it is carried by nextLedgerEntries.
if (SELECTED_KINDS.has("claude-kit")) {
  ensureBlock(PREVIOUS_LEDGER, "CLAUDE.md", CLAUDE_PTR, "CLAUDE.md start-here pointer", ROUTE_BLOCKS);
} else {
  report("skipped", "CLAUDE.md start-here pointer (Claude Code is not chosen in this run; CLAUDE.md is left as it is)");
}
// Phase 34.1, D-12: install no longer reads, creates or edits .gemini/settings.json (Gemini CLI is discontinued). An
// earlier install's gemini ledger entry is carried verbatim by nextLedgerEntries, and only uninstall acts on it.
if (SELECTED_KINDS.has("copilot-pointer")) {
  ensureBlock(PREVIOUS_LEDGER, COPILOT_REL, COPILOT_PTR, `${COPILOT_REL} (optional Copilot pointer)`, ROUTE_BLOCKS);
}
// Every whole-file entry of the chosen agents (phase 34.1, plans 34.1-01 and 34.1-08): the derived set, in registry
// order. An entry two chosen agents share is written once.
for (const rel of wholeFileEntryRels(SELECTION)) writeWholeFileEntry(PREVIOUS_LEDGER, rel);
// Every chosen host's role sub-agent set but Claude Code's (phase 47, plan 47-11, D-20, D-22): the committed set, with
// this run's rendered bytes. Claude Code's adapters are the kit step's above.
writeHostSubagentSets(PREVIOUS_LEDGER, PI_SET_UNDECLARED ? new Set<string>(["pi"]) : new Set<string>());
// PI_SET_VERIFY (plan 47-11, D-25): Pi selected without being named, and pi-subagents not declared (see PI REQUIRES
// pi-subagents above). Pi's set was skipped; this counted verify says why and ends with the install command with no
// agent flag, because the user did not name this run's agents.
if (PI_CHECK !== null && PI_SET_UNDECLARED) {
  const pi = SELECTION.find((h) => h.id === "pi");
  if (pi !== undefined) {
    verify(
      `${pi.subagents.adapterDir} (${hostSetLabel(pi)}s): not written, because the pi-subagents package is not declared ` +
        `in the files install read; every file already under ${pi.subagents.adapterDir} was left as it was.\n` +
        `${piSubagentsRemedy(PI_CHECK, "                 ")}\n` +
        `                 Then run \`${agentCommand("install.js", TARGET, [], COMMAND_CONTEXT)}\`.`,
    );
  }
}
// The route-note pass, once, after every carrier write (plan 34-33): it only reads and reports.
noteStrandingCarriers();

// ── The RETIRED `autonomy` scalar: REPORT, never rewrite (Phase 30, D-05 / T-30-22) ─────────────
//
// A target repository installed before Phase 30 carries `autonomy` in its `.grugops/factory.config.json`.
// The scalar is retired: the structure validator now refuses a configuration that still carries it,
// and `agent-factory/config/factory.config.md` publishes the mechanical translation for the old
// `diff | branch | pr` value.
//
// THIS FUNCTION READS AND PRINTS. IT WRITES NOTHING. The installer's whole contract is additive,
// idempotent and reversible, and it never overwrites user content; a configuration file is the
// user's declared intent, and a tool that edits declared intent without asking is the opposite of
// this project's stated posture. So the remedy is named and handed to the human, and the file is
// left exactly as it was — asserted from the outside by comparing the file's bytes across a run.
//
// IT DOES NOT CHANGE THE EXIT CODE. The install itself completed; the retired key is a migration
// notice, and the surface that REFUSES the key is the structure validator. Failing the install over
// a configuration this run did not write would report the wrong thing.
//
// A configuration that cannot be read or parsed produces a line saying the CHECK DID NOT RUN, never
// silence. Silence here would be indistinguishable from a clean result, which is the one thing a
// no-fabrication contract forbids.
//
// Since plan 47.1-06 the same report also looks one level into `checkpoints` for the retired
// `open_pr` id, under the same contract, and prints the validator's sentence from install/delivery.ts.
const RETIRED_CONFIG_KEYS: ReadonlyArray<readonly [string, string]> = [
  [
    "autonomy",
    'replaced by the per-checkpoint "checkpoints" object; translate the old diff/branch/pr value ' +
      "with the legacy grade table in agent-factory/config/factory.config.md",
  ],
];

function reportRetiredConfigKeys(): void {
  const cfgPath = join(TARGET, ".grugops", "factory.config.json");
  // DC-3 (plan 33.1-26): read through readUserFile.
  const cfgRead = readUserFile(cfgPath);
  if (cfgRead.state === "absent") return; // nothing configured here; nothing to report about
  if (cfgRead.state !== "ok") {
    report(
      "skipped",
      `retired-key check (${cfgPath} ${unreadState(cfgRead)} — it was not read, so the check was NOT ` +
        `performed and this run says nothing about whether it carries a retired key)`,
    );
    return;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(cfgRead.text);
  } catch {
    report(
      "skipped",
      `retired-key check (${cfgPath} did not parse — the check was NOT performed, so this run ` +
        `says nothing about whether it carries a retired key)`,
    );
    return;
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    report(
      "skipped",
      `retired-key check (${cfgPath} is not a JSON object — the check was NOT performed)`,
    );
    return;
  }
  const obj = parsed as Record<string, unknown>;
  for (const [key, remedy] of RETIRED_CONFIG_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
    report("retired-key", `${cfgPath} carries the retired "${key}" key — ${remedy}.`);
    report("retired-key", `  This installer left the file untouched. Edit it yourself.`);
  }
  // One level down: the retired `checkpoints.open_pr` id (plan 47.1-06, DLV-02; 47.1 D-12, D-29). Every install seeded
  // before phase 47.1 carries `"open_pr": "block"`; its job moved to `delivery.merger`. The line is the structure
  // validator's own sentence, taken from install/delivery.ts, so the two readers say the same thing. The same contract
  // as above: read only, the file is never written, the exit code does not move. A `checkpoints` value that is not an
  // object gives no line: the validator reports that shape.
  const ck = obj.checkpoints;
  if (
    ck !== null &&
    typeof ck === "object" &&
    !Array.isArray(ck) &&
    Object.prototype.hasOwnProperty.call(ck, "open_pr")
  ) {
    report("retired-key", `${cfgPath}: ${DELIVERY_OPEN_PR_RETIRED}.`);
    report("retired-key", `  This installer left the file untouched. Edit it yourself.`);
  }
}

// ── A `risk` pin in `consult.lenses.pin`: a counted verify, never a rewrite (plan 47-24, CON-07, S-08) ─────
//
// The risk lens joins a consult panel only when the routing pass says the question calls for it, so a config that
// pins it would make it always-on. The structure validator refuses that from a grugops checkout; before plan 47-24 a
// host accepted it without a line (GAP-47-15-R07). This check prints the validator's own line, taken from
// install/consult-pin.ts, as a counted `verify` item, so the run ends INCOMPLETE (exit 3) until a human removes the pin.
//
// THIS FUNCTION READS AND PRINTS. IT WRITES NOTHING, on a plain run and a --dry-run alike: the config is the user's
// declared intent, and the installer never edits it. An absent config has nothing to check. A config that cannot be
// read, or does not parse as a JSON object, gives no line here: reportRetiredConfigKeys above already says its check
// did not run for that file, and the structure validator reports the shape.
function reportConsultRiskPin(): void {
  const cfgRead = readUserFile(SEEDED_CONFIG);
  if (cfgRead.state !== "ok") return;
  let parsed: unknown;
  try {
    parsed = JSON.parse(cfgRead.text);
  } catch {
    return;
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return;
  if (!Object.prototype.hasOwnProperty.call(parsed, "consult")) return;
  for (const line of consultRiskPinFindings((parsed as Record<string, unknown>).consult)) {
    verify(
      `${FACTORY_CONFIG_REL}: ${line}\n` +
        `                 Remove "risk" from consult.lenses.pin. This installer read the file and left it untouched.`,
    );
  }
}

// ---------------------------------------------------------------------------
// writeAskRules (D-18, D-29) — translate the checkpoints configuration into Claude Code
// `permissions.ask` rules in the target's .claude/settings.json.
//
// WHAT THE RULES ARE. A speed bump that covers the command spellings an agent usually produces for a
// production deploy, a package publish, a push or a pull-request merge. Claude Code documents that a
// Bash ask rule is not a security boundary. The git host is the hard floor (install/README.md §5).
//
// CONFIGURATION. Read from .grugops/factory.config.json, else agent-factory/config/
// factory.config.json; the first existing file wins whole. An unparseable file is treated as absent,
// and an absent configuration writes every rule (fail closed). Only an exact `notify` or `off` lowers
// a checkpoint, and each lowered checkpoint is reported. Three keys of the same file's `delivery`
// setting decide the two merge rows (47.1 D-13, 51 D-15, D-16): `delivery.merger: "agent"` drops the
// `gh pr merge` rules, `delivery.push_main: true` drops the `git push` rules, and `delivery.model:
// "integration-branch"` keeps the first and puts narrower push rules for `delivery.pr_base` in the place
// of the second. The setting is read through install/delivery.ts, so only an exact value in a valid
// setting changes a row; each dropped row is reported, and the deploy and publish rules never change
// (rulesToWrite in checkpoint-ask-rules.ts).
//
// CONTRACT. Additive: only rules not already present (exact string) are appended, and every other
// key keeps its value and order. A settings file that does not parse, or whose root, `permissions`
// or `ask` has the wrong type, is left byte-identical and becomes a `verify` finding (exit 3). The
// install never removes a rule, including one for a checkpoint that was later lowered, for an earlier
// `delivery.pr_base` or for an earlier model; each run reports those as `left`. DRY_RUN writes nothing.
//
// THE LEDGER (reversibility). ASK_LEDGER is computed here and written by writeMarker(). It is
// (previous ledger ∩ rules present now) ∪ rules added by this run, with each created* flag carried
// forward from the previous marker while the thing it names still exists. A second install finds
// every rule already present and adds nothing; without the carry-forward it would write an empty
// ledger and uninstall could no longer remove the rules.
//
// THE CARRY NEEDS PROOF (red-team of plan 33.1-28, R3, brief DC-2). A rule string or a flag says
// nothing about who wrote what is in the file NOW: a user who deleted the settings file and wrote
// their own, holding their own `Bash(git push *)`, had that rule claimed as install's (uninstall
// removed it) and their file claimed as created by install (uninstall deleted it). So the ledger
// records `askContent`, the content record of the `permissions.ask` array exactly as install left
// it, and the previous claims and created* flags are carried only while the array found now is that
// array. Otherwise every rule already present is the user's (reported so, and uninstall leaves it),
// and each created* flag says only what THIS run created. A key the user adds beside the array
// changes nothing; any change to the array itself ends the claim. A settings file this run cannot
// read, parse or type-check shows nothing either, so its ledger claims nothing.
//
// THE OUTCOME (plan 34-25, D-25, review WR-12). writeAskRules returns what THIS run did with ask rules,
// as an AskRulesOutcome, on every exit; its declared return type makes an exit without one a compile
// error. The closing `-- notes --` block reads only that outcome (askRulesNotes), never ASK_LEDGER or
// VERIFY_FINDINGS: ASK_LEDGER is set before the DRY_RUN return and in the arms that add nothing, and
// VERIFY_FINDINGS counts the whole run. Only the `written` outcome may say this run added rules.
// ---------------------------------------------------------------------------
const ASK_CONFIG_CANDIDATES: ReadonlyArray<readonly string[]> = [
  [".grugops", "factory.config.json"],
  ["agent-factory", "config", "factory.config.json"],
];

function readCheckpointConfig(): unknown {
  for (const parts of ASK_CONFIG_CANDIDATES) {
    // DC-3 (plan 33.1-26): read through readUserFile. Absent → the next candidate. Any other state
    // that is not a readable regular file is "unreadable", which writes every rule (fail closed).
    const read = readUserFile(join(TARGET, ...parts));
    if (read.state === "absent") continue;
    if (read.state !== "ok") return undefined;
    try {
      return JSON.parse(read.text);
    } catch {
      return undefined;
    }
  }
  return undefined;
}

// The ask-rules entry writeMarker() records, or null for none. A malformed install ledger is written
// back verbatim by writeMarker() itself (WR-05), so no entry of it is computed here.
let ASK_LEDGER: AskRuleLedger | null = null;
// ASK_RULES_RAN (plan 34.1-08, D-06): true once writeAskRules ran in this run, that is, when Claude Code is chosen.
// nextLedgerEntries records ASK_LEDGER only then; otherwise it carries the previous ask-rules entry verbatim (D-04).
let ASK_RULES_RAN = false;

// What one run of writeAskRules did (D-25). One kind per exit class:
//   written      this run inserted `added` rules into .claude/settings.json (the file now holds them);
//   present      every wanted rule was already there: `carried` with proof of an earlier install,
//                `users` as the user's own; this run wrote nothing;
//   none-wanted  no rule is wanted: no checkpoint is at block, or (`byDelivery`, 47.1 D-13) the only
//                checkpoint at block is the merge one and the delivery setting drops both its rows;
//                `remaining` rules an earlier install added stay (the count the `left` lines report),
//                `users` governed spellings are the user's own; this run wrote nothing;
//   dry-run      DRY_RUN: `wouldAdd` rules would be added; nothing was written;
//   refused      a verify line names why nothing was written (marker, ledger, settings file, splice,
//                or write failure);
//   not-chosen   Claude Code is not chosen in this run (plan 34.1-08, D-06): writeAskRules did not run, and
//                .claude/settings.json was neither read nor written (askRulesStep).
type AskRulesOutcome =
  | { readonly kind: "written"; readonly added: number }
  | { readonly kind: "present"; readonly carried: number; readonly users: number }
  | { readonly kind: "none-wanted"; readonly remaining: number; readonly users: number; readonly byDelivery: boolean }
  | { readonly kind: "dry-run"; readonly wouldAdd: number }
  | { readonly kind: "refused" }
  | { readonly kind: "not-chosen" };

const ASK_REFUSED: AskRulesOutcome = { kind: "refused" };

// The command a row the delivery setting dropped governs, for example `gh pr merge` (47.1 D-13).
function deliveryRowCommand(omission: AskRuleOmission): string {
  return `${omission.row.tool} ${omission.row.verbs.join(", ")}`;
}

// The value that dropped the row, as the factory configuration spells it: one exact answer per key, so a new key does
// not compile without its own.
function deliveryKeyValue(omission: AskRuleOmission): string {
  const values: Record<AskRuleOmission["key"], string> = {
    "delivery.merger": `"agent"`,
    "delivery.push_main": "true",
    "delivery.model": `"integration-branch"`,
  };
  return values[omission.key];
}

// The `skipped` line for a row the delivery setting dropped (47.1 D-13): which setting, which value, which rule. For the
// model it never says that no push rule was written, because narrower ones take the row's place (51 D-15).
function deliverySkipText(omission: AskRuleOmission): string {
  if (omission.key === "delivery.model") {
    return (
      `${omission.key} is ${deliveryKeyValue(omission)} in the factory configuration, so the ${omission.rules.length} ` +
      `broad \`${deliveryRowCommand(omission)}\` ask rules were not written; narrower push rules, for force pushes and ` +
      `for pushes that name delivery.pr_base, take their place`
    );
  }
  return (
    `${omission.key} is ${deliveryKeyValue(omission)} in the factory configuration, so no ` +
    `\`${deliveryRowCommand(omission)}\` ask rule was written (${omission.rules.length} rule(s))`
  );
}

function writeAskRules(): AskRulesOutcome {
  const rel = ".claude/settings.json";
  const file = join(TARGET, ".claude", "settings.json");
  report(
    "note",
    "these ask rules are a speed bump for the usual command spellings, not a security boundary; " +
      "the git host is the hard floor (install/README.md §5)",
  );

  // FAIL CLOSED ON THE LEDGER (WR-05), exactly as uninstall does. Without a readable ledger this run
  // cannot tell a rule an earlier install added from the user's own identical rule, so it adds no
  // rule, relabels none, and leaves the ledger as it found it. A ledger with no ask-rules entry, or no
  // marker at all, is not a defect: nothing was recorded.
  // The remedy is install-marker.ts markerFixText of markerRemedy's answer (D-37, 34.1 review CR-05): whatever the
  // read, the marker is fixed by hand and never removed, except a foreign read (D-40, DI-18), a JSON object install never
  // wrote, which the owner words as not written by install and left with no next step; markerFixText decides that, so
  // this site passes its next step ("re-run the installer") and never appends one. "this run uses none of its
  // records" is the uninstaller's wording (34.1 review IN-33): the sentence claims nothing about the ledger that
  // markerFixText contradicts.
  // Reached only when the marker changed after this run's first read: over a marker that read unusable then, install
  // refused before any write (plan 34.1-59, D-45, DI-25, installRefusal).
  const previousMarker = readInstallMarker(TARGET);
  if (previousMarker.state === "unreadable") {
    const remedy = markerRemedy(previousMarker) ?? noMarkerRemedy("writeAskRules");
    verify(
      `.grugops/install.json ${markerUnusableText(previousMarker)}, so this run uses none of its records — no ask rule ` +
        `was added to ${rel} and the marker was left as it was. ${markerFixText(remedy, "re-run the installer")}.`,
    );
    return ASK_REFUSED;
  }
  const previousRead = readLedger(previousMarker.state === "ok" ? previousMarker.marker : null);
  if (previousRead.state === "malformed") {
    // Reached only when the marker changed after this run's first read: over a malformed install ledger then, install
    // refused before any write (plan 34.1-59, 2026-10-17, D-45, D-46, installRefusal).
    // D-37 (34.1 review CR-06, plan 34.1-43): the owner's never-remove wording, as writeMarker's verify prints it.
    const remedy = markerRemedy(previousMarker) ?? noMarkerRemedy("writeAskRules");
    verify(
      `${rel} — the install ledger in .grugops/install.json is malformed (${previousRead.why}), so no ask rule was ` +
        `added and the ledger is written back unchanged. ${markerFixText(remedy, "re-run the installer")}.`,
    );
    return ASK_REFUSED;
  }
  const previous: AskRuleLedger | null = entryAt(previousRead, ASK_RULES_REL, "ask-rules") ?? null;
  // The ledger to write when the previous claims cannot be carried (see THE CARRY NEEDS PROOF).
  const unclaimed = (askContent: string | null): AskRuleLedger | null =>
    previous === null ? null : { added: [], createdFile: false, createdPermissions: false, createdAsk: false, askContent };

  const config = readCheckpointConfig();
  const toWrite = checkpointsToWrite(config);
  // The rule list for this configuration (47.1 D-13): the kept checkpoints' rules minus the rows the
  // `delivery` setting drops. rulesToWrite reads `delivery` through install/delivery.ts, so an absent or
  // invalid setting drops nothing (threat T-47.1-06).
  const askPlan = rulesToWrite(config);
  const rules: string[] = [...askPlan.rules];
  for (const checkpoint of ASK_RULE_CHECKPOINTS) {
    if (toWrite.includes(checkpoint)) continue;
    const cps =
      config !== null && typeof config === "object" && !Array.isArray(config)
        ? (config as Record<string, unknown>).checkpoints
        : undefined;
    const value = cps !== null && typeof cps === "object" ? (cps as Record<string, unknown>)[checkpoint] : undefined;
    report(
      "skipped",
      `${checkpoint} is set to ${String(value)} in the factory configuration — no ask rule was written for it`,
    );
  }
  for (const omission of askPlan.omitted) {
    report("skipped", deliverySkipText(omission));
  }

  // Parse and type-check the existing file. Nothing is written unless every level has the right type.
  // Red-team B3 of plan 33.1-29 (D-18): the file is read as text through json-text.ts, and the rules
  // are spliced into it below, so every other byte of the user's file is kept.
  let json: Record<string, unknown> = {};
  let permissions: Record<string, unknown> | null = null;
  let ask: unknown[] | null = null;
  let doc: ReturnType<typeof readJsonText> | null = null;
  // DC-3 / D-18 (plan 33.1-26): read before any write. A settings file that is not a readable
  // regular file within the bound is left untouched, and the ledger stays as it was. Red-team of
  // plan 33.1-26: asked through readForWrite, so a link at the path (a dangling one used to be
  // written through, outside the target) or a non-directory where .claude/ should be is refused the
  // same way.
  const settingsRead = readForWrite(TARGET, file);
  if (settingsRead.state === "blocked") {
    verify(`${rel}: ${blockedAt(settingsRead, file)} — left untouched; no ask rule was written. Fix the file and re-run the installer.`);
    ASK_LEDGER = unclaimed(null);
    return ASK_REFUSED;
  }
  const exists = settingsRead.state === "ok";
  if (settingsRead.state === "ok") {
    doc = readJsonText(settingsRead.bytes);
    if (!doc.ok) {
      verify(`${rel} ${doc.why} — left untouched; no ask rule was written. Fix the file and re-run the installer.`);
      ASK_LEDGER = unclaimed(null);
      return ASK_REFUSED;
    }
    const parsed: unknown = documentValue(doc);
    const permsAt = memberNamed(doc.root, "permissions");
    if (keyCount(doc.root, "permissions") > 1 || (permsAt !== null && keyCount(permsAt.value, "ask") > 1)) {
      verify(
        `${rel} has more than one "permissions" or "permissions.ask" key, so which one Claude Code reads is not ` +
          `known — left untouched; no ask rule was written. Fix the file and re-run the installer.`,
      );
      ASK_LEDGER = unclaimed(null);
      return ASK_REFUSED;
    }
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      verify(`${rel} is not a JSON object — left untouched; no ask rule was written. Fix the file and re-run the installer.`);
      ASK_LEDGER = unclaimed(null);
      return ASK_REFUSED;
    }
    json = parsed as Record<string, unknown>;
    if (Object.prototype.hasOwnProperty.call(json, "permissions")) {
      const p = json.permissions;
      if (p === null || typeof p !== "object" || Array.isArray(p)) {
        verify(`${rel} has a "permissions" value that is not an object — left untouched; no ask rule was written.`);
        ASK_LEDGER = unclaimed(null);
        return ASK_REFUSED;
      }
      permissions = p as Record<string, unknown>;
      if (Object.prototype.hasOwnProperty.call(permissions, "ask")) {
        if (!Array.isArray(permissions.ask)) {
          verify(`${rel} has a "permissions.ask" value that is not an array — left untouched; no ask rule was written.`);
          ASK_LEDGER = unclaimed(null);
          return ASK_REFUSED;
        }
        ask = permissions.ask;
      }
    }
  }

  const present = new Set((ask ?? []).filter((x): x is string => typeof x === "string"));
  const toAdd = rules.filter((r) => !present.has(r));
  // THE CARRY NEEDS PROOF (R3): the previous claims hold only while the ask array is the one install
  // last left there.
  const askNow = jsonValueRecord(ask === null ? undefined : ask);
  const proven = previous !== null && previous.askContent !== null && previous.askContent === askNow;
  const prevAdded = new Set(proven && previous !== null ? previous.added : []);
  const unprovenClaims = new Set(previous !== null && !proven ? previous.added : []);
  if (unprovenClaims.size > 0) {
    report(
      "note",
      `${rel}: its permissions.ask list is not the one install last left there, so the ${unprovenClaims.size} ask ` +
        `rule(s) an earlier install recorded are no longer claimed as install's; a copy present now is the user's own`,
    );
  }

  // Rules already present that no earlier run of this installer added are the user's own.
  for (const r of rules) {
    if (present.has(r) && !prevAdded.has(r)) {
      report(
        "skipped",
        unprovenClaims.has(r)
          ? `${r} (already present in ${rel} — there is no proof that install added this copy, so it is kept as the user's own rule; uninstall will not remove it)`
          : `${r} (already present in ${rel} — kept as the user's own rule; uninstall will not remove it)`,
      );
    }
  }
  const carried = rules.filter((r) => present.has(r) && prevAdded.has(r)).length;
  if (carried > 0) report("skipped", `${rel} (${carried} ask rule(s) from an earlier install already present)`);

  // Rules an earlier run added that this configuration no longer asks for stay: install never removes.
  // leftTotal and loweredUsers feed the `none-wanted` outcome (D-25): what is still there when no rule
  // is wanted, counted from the same `present`/`prevAdded` sets the `left` lines use.
  let leftTotal = 0;
  let loweredUsers = 0;
  // The agents that own the ask-rules entry (entryOwners, the one ownership answer), so the `left` line's remedy names
  // their per-agent uninstall (agentCommand, D-26, brief MSG-1) and never a flag-less one, which removes every agent.
  const askRuleOwners = HOST_TOOLS.filter((h) => entryOwners({ path: ASK_RULES_REL, kind: "ask-rules" }).includes(h.id));
  // One `left` line per lowered checkpoint, then one per row the delivery setting now drops (47.1 D-13), then one for
  // push rules made from an earlier configuration (51 D-15), all through the one template below: the subject names the
  // checkpoint, or the command and the delivery value that dropped it, or the earlier base or model.
  const leftRows: { readonly subject: string; readonly rules: readonly string[] }[] = [];
  // The narrower push rules hold the `pr_base` of the run that wrote them, so no static list names them. They are found
  // by their shape, and only among the rules the ledger proves install added. With the merge checkpoint lowered, the
  // checkpoint is the reason they are not wanted, so they count there.
  const earlierPushRules = [...prevAdded].filter((r) => isIntegrationPushAskRule(r) && !rules.includes(r));
  for (const checkpoint of ASK_RULE_CHECKPOINTS) {
    if (toWrite.includes(checkpoint)) continue;
    const derived = checkpoint === "protected_branch_merge" ? earlierPushRules : [];
    leftRows.push({ subject: checkpoint, rules: [...askRulesFor(checkpoint), ...derived] });
  }
  for (const omission of askPlan.omitted) {
    leftRows.push({
      subject:
        `\`${deliveryRowCommand(omission)}\` (${omission.key} is ${deliveryKeyValue(omission)} in the factory ` +
        `configuration, so this run did not write them` +
        `${omission.key === "delivery.model" ? "; while they are there, every push still prompts" : ""})`,
      rules: omission.rules,
    });
  }
  if (toWrite.includes("protected_branch_merge")) {
    leftRows.push({
      subject:
        "an earlier base branch or branching model (push rules made from an earlier delivery.pr_base or " +
        "delivery.model, which this run did not write)",
      rules: earlierPushRules,
    });
  }
  for (const { subject: checkpoint, rules: rowRules } of leftRows) {
    const left = rowRules.filter((r) => present.has(r) && prevAdded.has(r)).length;
    leftTotal += left;
    loweredUsers += rowRules.filter((r) => present.has(r) && !prevAdded.has(r)).length;
    if (left > 0) {
      report(
        "left",
        `${left} ask rule(s) an earlier install added for ${checkpoint} remain in ${rel}; the installer never ` +
          `removes a rule — delete them by hand, or \`${agentCommand("uninstall.js", TARGET, askRuleOwners, COMMAND_CONTEXT)}\` removes ` +
          `every rule install added, with the rest of what install wrote for that agent here (everything install wrote, ` +
          `when it is the only agent recorded)`,
      );
    }
  }

  const willCreateFile = !exists && toAdd.length > 0;
  const willCreatePermissions = permissions === null && toAdd.length > 0;
  const willCreateAsk = ask === null && toAdd.length > 0;
  const addedNow = new Set<string>([...[...prevAdded].filter((r) => present.has(r)), ...toAdd]);
  // The file mode install recorded when it created the file (red-team L1 of plan 33.1-34) is carried with
  // the createdFile claim it belongs to, and only then.
  const carriedCreatedFile = !willCreateFile && proven && exists && previous !== null && previous.createdFile;
  ASK_LEDGER = {
    ...(carriedCreatedFile && previous !== null && previous.fileMode !== undefined ? { fileMode: previous.fileMode } : {}),
    added: [...addedNow].sort(),
    createdFile: willCreateFile || carriedCreatedFile,
    createdPermissions: willCreatePermissions || (proven && permissions !== null && previous !== null && previous.createdPermissions),
    createdAsk: willCreateAsk || (proven && ask !== null && previous !== null && previous.createdAsk),
    // The array as this run leaves it: the one it writes below, or the one it found.
    askContent: toAdd.length > 0 ? jsonValueRecord([...(ask ?? []), ...toAdd]) : askNow,
  };

  if (toAdd.length === 0) {
    if (rules.length === 0) {
      // A checkpoint still at block whose every row the delivery setting dropped (47.1 D-13) is not "no checkpoint
      // at block": the notes say which of the two emptied the list.
      const byDelivery = toWrite.length > 0;
      report(
        "skipped",
        byDelivery
          ? `${rel} (the delivery setting drops the merge rules and no other checkpoint is at block — no ask rule to write)`
          : `${rel} (no checkpoint is at block — no ask rule to write)`,
      );
      return { kind: "none-wanted", remaining: leftTotal, users: loweredUsers, byDelivery };
    }
    return { kind: "present", carried, users: rules.filter((r) => present.has(r) && !prevAdded.has(r)).length };
  }
  // THE SPLICE (red-team B3): a new file is install's own and written whole; an existing one gets the
  // rules added to its permissions.ask list (or the one member install adds) and nothing else. The splice
  // and its oracle are decided BEFORE the DRY_RUN return (plan 33.1-39, review IN-02), as uninstall's
  // removeAskRules does, so a preview reaches the real run's answer: a splice that fails the oracle
  // is the same verify in both, and the preview still writes nothing.
  let newText: string;
  if (doc === null || !doc.ok) {
    newText = createdSettingsText(toAdd);
  } else {
    const permsNode = memberNamed(doc.root, "permissions")?.value ?? null;
    const askNode = permsNode === null ? null : (memberNamed(permsNode, "ask")?.value ?? null);
    newText =
      permsNode === null
        ? addMember(doc.text, doc.root, "permissions", { ask: toAdd })
        : askNode === null
          ? addMember(doc.text, permsNode, "ask", toAdd)
          : appendElements(doc.text, askNode, toAdd);
    // THE ORACLE: the spliced text must hold exactly the value the old parse-and-modify gave.
    const expected = documentValue(doc) as Record<string, unknown>;
    const expPerms = (Object.prototype.hasOwnProperty.call(expected, "permissions") ? expected.permissions : (expected.permissions = {})) as Record<string, unknown>;
    expPerms.ask = [...(ask ?? []), ...toAdd];
    const check = readJsonText(Buffer.from(newText, "utf8"));
    if (!check.ok || !sameJsonValue(documentValue(check), expected)) {
      verify(`${rel} could not be edited in place without changing anything but permissions.ask — left untouched; no ask rule was written.`);
      ASK_LEDGER = proven ? previous : unclaimed(askNow);
      return ASK_REFUSED;
    }
  }
  if (DRY_RUN) {
    report("would-add", `${rel} (${toAdd.length} ask rule(s) to permissions.ask)`);
    return { kind: "dry-run", wouldAdd: toAdd.length };
  }
  if (!writeTargetFile(file, newText, settingsRead.state, rel)) {
    // Nothing was written, so this run added no rule: the ledger stays as it was when the array found
    // is still install's, and claims nothing otherwise (R3).
    ASK_LEDGER = proven ? previous : unclaimed(askNow);
    return ASK_REFUSED;
  }
  if (willCreateFile && ASK_LEDGER !== null) {
    // The mode the file install just created has (red-team L1 of plan 33.1-34): uninstall deletes the file
    // only while it still has it. A mode that cannot be read back is not recorded, and uninstall says so.
    try {
      ASK_LEDGER = { ...ASK_LEDGER, fileMode: modeText(lstatSync(file).mode) };
    } catch {
      // no mode recorded
    }
  }
  report(
    "created",
    `${rel} (${toAdd.length} ask rule(s) added to permissions.ask${willCreateFile ? "; file created" : ""})`,
  );
  return { kind: "written", added: toAdd.length };
}

// askRulesStep (plan 34.1-08, D-06, D-10): the ask rules are Claude Code's, so writeAskRules runs only when Claude Code
// is chosen (ASK_RULES_RAN). Otherwise .claude/settings.json is neither read nor written, the outcome is `not-chosen`,
// and nextLedgerEntries carries an earlier install's ask-rules entry verbatim (D-04). One check of writeAskRules is
// kept on that path: an unreadable marker is a counted verify there, and writeMarker, which leaves such a marker
// as it is, points at that line ("see the verify line above"), so a run that does not choose Claude Code still
// reports it and still exits 3.
function askRulesStep(): AskRulesOutcome {
  if (SELECTED_KINDS.has("claude-kit")) {
    ASK_RULES_RAN = true;
    return writeAskRules();
  }
  // The same never-remove remedy as writeAskRules' (D-37, 34.1 review CR-05, IN-33).
  // Reached only when the marker changed after this run's first read: over a marker that read unusable then, install
  // refused before any write (plan 34.1-59, D-45, DI-25, installRefusal).
  const previousMarker = readInstallMarker(TARGET);
  if (previousMarker.state === "unreadable") {
    const remedy = markerRemedy(previousMarker) ?? noMarkerRemedy("askRulesStep");
    verify(
      `.grugops/install.json ${markerUnusableText(previousMarker)}, so this run uses none of its records — the marker ` +
        `was left as it was. ${markerFixText(remedy, "re-run the installer")}.`,
    );
  }
  report("skipped", "Claude Code ask rules (Claude Code is not chosen in this run; .claude/settings.json is left as it is)");
  return { kind: "not-chosen" };
}

// ---------------------------------------------------------------------------
// writeOpenCodePermission (phase 34.1, D-14) — the OpenCode external_directory rule for the out-of-repo kit. The rule
// stops OpenCode's `external_directory` question before a tool call on the kit path (D-31, IN-25); it says nothing
// about OpenCode's other permissions. What the rule allows is one sentence, host-tools.ts OPENCODE_RULE_SCOPE (D-27):
// every tool call OpenCode gates by `external_directory` on the kit path, edits included, with the interaction with
// OpenCode's `edit` permission `UNKNOWN - verify`. It is printed beside every line that writes, finds or proposes the
// rule (reportOpenCodeRule, openCodeNote).
//
// WHY. A scripted install puts the kit in the kit home, outside the repository, and OpenCode asks before every tool
// call that touches a path outside the working directory (its `external_directory` permission defaults to "ask",
// opencode.ai/docs/permissions/, retrieved 2026-10-11). So install adds ONE allow rule for the kit root to the project
// opencode.json: `"permission": { "external_directory": { "~/<kit root relative to home>/**": "allow" } }`. OpenCode
// documents `~` at the start of a pattern as the home directory, and "the last matching rule winning", so the rule is
// appended as the LAST member of `external_directory`: a user's broader earlier rule (`"*": "ask"`) does not shadow it,
// and a later one the user adds still wins.
//
// HOME-RELATIVE OR NOTHING (T-34.1-17, T-34.1-18). The pattern is kitRulePattern(): the kit root plus `/**`, never the
// home directory itself, and never an absolute per-machine path: opencode.json is a file the user commits. A kit root
// that is not under the home directory, or whose relative path holds a glob or control character, gets no rule.
//
// WHAT IS WRITTEN. When opencode.json is absent (and no opencode.jsonc is there: install does not create a second
// OpenCode config file), install creates it with createdOpenCodeText(pattern) and nothing else. When it is present,
// the rule is spliced into its text (json-text.ts addMember: the member, or the `external_directory` object, or the
// `permission` object, whichever is absent) and every other byte of the user's file is kept; the spliced text must
// parse to exactly the expected value, with the rule last, before anything is written (THE ORACLE).
//
// EVERY REFUSAL IS A NOTE, NOT A VERIFY. Without the rule OpenCode still reaches the kit; it asks before each tool call
// on the kit path. So a shape install cannot edit is a `note` that quotes the rule to add by hand, and the run is not
// made incomplete (exit 0): the kit root is not under home, or its path holds a glob or control character (the note may
// print the absolute kit root in the terminal; nothing is written into a file); opencode.json is a link, a special file
// or a hard link (readForWrite); only opencode.jsonc exists; opencode.json is not strict JSON (OpenCode accepts JSONC;
// install edits strict JSON only); its root is not an object; it has a duplicate key; `permission` or
// `permission.external_directory` is there and is not an object (a string such as "ask" is text the user wrote and is
// left); the splice fails the oracle; an earlier install's recorded rule for another kit root is still there.
//
// THE LEDGER (reversibility, brief DC-2). OPENCODE_LEDGER is the `opencode-permission` entry writeMarker records:
//   - a run that added the rule records the pattern, what it created (the file, `permission`, `external_directory`),
//     the record of `external_directory` as it left it, and the file mode when it created the file;
//   - a rule for the same pattern already present records nothing new: it is the user's, unless the previous entry
//     still holds (`external_directory` is exactly what install last left), and then that entry is carried;
//   - a run that read `external_directory` and found it changed since install left it drops the previous entry (a rule
//     present now cannot be shown to be install's) and says so;
//   - A RUN THAT READ NOTHING KEEPS THE RECORD (the gemini entry's rule): the ledger cannot be used, the kit root has no
//     pattern, or opencode.json could not be read as a strict JSON object of the right shape. The previous entry is
//     carried verbatim, and uninstall compares it with the file before any edit.
// The marker and the ledger are asked first, as writeAskRules does: a rule install cannot record is a rule uninstall
// could never take out, so with an unreadable marker or a malformed ledger no rule is written.
//
// DRY_RUN decides every arm first, then reports `would-add` and records the bytes the real run writes (setPlanned).
// ---------------------------------------------------------------------------

/** OpenCode's other project config name (opencode.ai/docs/config/): when only it exists, install creates no opencode.json. */
const OPENCODE_JSONC_REL = "opencode.jsonc";

/**
 * The home-relative pattern for the kit root: `~/` + KIT_ROOT relative to the home directory (POSIX separators) +
 * `/**`, or null when KIT_ROOT is not under the home directory, or the relative path is empty, starts with `..`, or
 * holds `*`, `?`, `[`, `]`, `{`, `}`, a backslash or a control byte (glob metacharacters would widen the rule).
 */
function kitRulePattern(): string | null {
  let home: string;
  try {
    home = homedir();
  } catch {
    return null;
  }
  if (home === "") return null;
  // The one spelling of a recorded path (user-file.ts canonicalPathSpelling: POSIX separators on Windows, unchanged on
  // POSIX, where a backslash is a character of a name and is refused below), and the one absoluteness rule.
  const posix = canonicalPathSpelling(relative(canonicalPathSpelling(resolve(home)), KIT_ROOT));
  if (posix === "" || isRecordedAbsolute(posix) || posix.startsWith("..")) return null;
  if (/[*?[\]{}\\\u0000-\u001f\u007f]/.test(posix)) return null;
  return `~/${posix}/**`;
}

// OpenCodeOutcome: what writeOpenCodePermission did. `written` added the rule (`createdFile` when it created the file);
// `present` found the rule already there; `dry-run` would add it; `note` wrote nothing and printed the rule to add by
// hand; `refused` could not write (a counted verify said why).
type OpenCodeOutcome =
  | { readonly kind: "written"; readonly createdFile: boolean }
  | { readonly kind: "present" }
  | { readonly kind: "dry-run" }
  | { readonly kind: "note" }
  | { readonly kind: "refused" };

// OPENCODE_RAN: true once writeOpenCodePermission ran in this run, that is, when OpenCode is chosen. nextLedgerEntries
// records OPENCODE_LEDGER only then; otherwise it carries the previous opencode-permission entry verbatim (D-04).
let OPENCODE_RAN = false;
// The opencode-permission entry writeMarker() records, or null for none (see THE LEDGER above).
let OPENCODE_LEDGER: OpenCodePermissionLedger | null = null;

/** The rule a note tells the user to add by hand: the pattern, or the absolute kit root (printed, never written). */
function openCodeByHand(pattern: string | null): string {
  return `"permission": { "external_directory": { ${JSON.stringify(pattern ?? `${KIT_ROOT}/**`)}: "allow" } }`;
}

/** A refusal: a note naming opencode.json, why, the rule to add by hand and what that rule allows; nothing is written. */
function openCodeNote(why: string, pattern: string | null): OpenCodeOutcome {
  report(
    "note",
    `${OPENCODE_CONFIG_REL}: no OpenCode external_directory rule was written — ${why}. OpenCode still reaches the kit, ` +
      "asking its `external_directory` question before each tool call on the kit path. To stop that question, add " +
      `this to ${OPENCODE_CONFIG_REL} by hand: ${openCodeByHand(pattern)}. ${OPENCODE_RULE_SCOPE}`,
  );
  return { kind: "note" };
}

/**
 * A line that writes, would write or finds the rule (`created`, `edited`, `would-add`, `skipped`), then the one note
 * saying what the rule allows (OPENCODE_RULE_SCOPE, D-27), so the scope is printed wherever the rule is.
 */
function reportOpenCodeRule(verb: string, text: string): void {
  report(verb, text);
  report("note", `${OPENCODE_CONFIG_REL}: ${OPENCODE_RULE_SCOPE}`);
}

function writeOpenCodePermission(): OpenCodeOutcome {
  const rel = OPENCODE_CONFIG_REL;
  const file = join(TARGET, rel);
  // THE MARKER AND THE LEDGER FIRST (writeAskRules' rule). The verify for an unreadable marker is counted by
  // askRulesStep, and the one for a malformed ledger by writeMarker; this pass names them and writes nothing.
  // Reached only when the marker changed after this run's first read: over a marker that read unusable then, install
  // refused before any write (plan 34.1-59, D-45, DI-25, installRefusal).
  const previousMarker = readInstallMarker(TARGET);
  if (previousMarker.state === "unreadable") {
    return openCodeNote("the install marker could not be used (see the verify line about .grugops/install.json), so the rule could not be recorded for uninstall", kitRulePattern());
  }
  const previousRead = readLedger(previousMarker.state === "ok" ? previousMarker.marker : null);
  if (previousRead.state === "malformed") {
    // Reached only when the marker changed after this run's first read (plan 34.1-59, 2026-10-17, D-45, D-46).
    return openCodeNote("the install ledger is malformed (see the verify line about .grugops/install.json), so the rule could not be recorded for uninstall", kitRulePattern());
  }
  const previous: OpenCodePermissionLedger | null = entryAt(previousRead, rel, "opencode-permission") ?? null;
  // A RUN THAT READ NOTHING KEEPS THE RECORD: carried verbatim until the file is read below.
  OPENCODE_LEDGER = previous;
  const pattern = kitRulePattern();
  if (pattern === null) {
    return openCodeNote(
      `the kit root ${KIT_ROOT} is not under the home directory, or its path holds a glob or control character, so no ` +
        `home-relative pattern names it (install writes no absolute path into a file)`,
      null,
    );
  }
  const read = readForWrite(TARGET, file);
  if (read.state === "blocked") return openCodeNote(blockedAt(read, file), pattern);
  if (read.state === "create") {
    if (kindAt(join(TARGET, OPENCODE_JSONC_REL)) !== null) {
      return openCodeNote(`${OPENCODE_JSONC_REL} is there and ${rel} is not, and install does not create a second OpenCode config file`, pattern);
    }
    // Nothing of an earlier install's is at the path any more, so its entry claims nothing there: dropped.
    OPENCODE_LEDGER = null;
    const text = createdOpenCodeText(pattern);
    if (DRY_RUN) {
      reportOpenCodeRule("would-add", `${rel} (the OpenCode external_directory rule ${pattern}; file created)`);
      setPlanned(file, text);
      return { kind: "dry-run" };
    }
    if (!writeTargetFile(file, text, "create", rel)) return { kind: "refused" };
    let fileMode: string | undefined;
    try {
      fileMode = modeText(lstatSync(file).mode);
    } catch {
      // no mode recorded; uninstall compares the text only and says so
    }
    OPENCODE_LEDGER = {
      pattern,
      createdFile: true,
      createdPermission: true,
      createdExternalDirectory: true,
      content: jsonValueRecord({ [pattern]: "allow" }) as string,
      ...(fileMode === undefined ? {} : { fileMode }),
    };
    reportOpenCodeRule("created", `${rel} (the OpenCode external_directory rule ${pattern}; file created)`);
    return { kind: "written", createdFile: true };
  }
  const doc = readJsonText(read.bytes);
  if (!doc.ok) return openCodeNote(`it ${doc.why}; OpenCode accepts JSONC, but install edits strict JSON only`, pattern);
  if (doc.root.kind !== "object") return openCodeNote("it is not a JSON object", pattern);
  const dup = firstDuplicateKey(doc.root);
  if (dup !== null) return openCodeNote(`it has a duplicate key (${JSON.stringify(dup).slice(0, 60)}), so which value OpenCode reads is not known`, pattern);
  const permAt = memberNamed(doc.root, "permission");
  if (permAt !== null && permAt.value.kind !== "object") return openCodeNote(`its "permission" value is not an object`, pattern);
  const extAt = permAt === null ? null : memberNamed(permAt.value, "external_directory");
  if (extAt !== null && extAt.value.kind !== "object") {
    return openCodeNote(`its "permission.external_directory" value is not an object (it is text the user wrote, and is left as it is)`, pattern);
  }
  const extNow = extAt === null ? undefined : (valueOf(doc.text, extAt.value) as Record<string, unknown>);
  // THE CARRY NEEDS PROOF: the previous entry holds only while external_directory is exactly what install left.
  const proven = previous !== null && previous.content === jsonValueRecord(extNow);
  OPENCODE_LEDGER = proven ? previous : null;
  if (previous !== null && !proven) {
    report(
      "note",
      `${rel}: its permission.external_directory is not the one install last left there, so the OpenCode external_directory rule an earlier ` +
        `install recorded (${previous.pattern}) is no longer claimed as install's; a copy present now is the user's own`,
    );
  }
  if (proven && previous !== null && previous.pattern !== pattern) {
    // The remedy names OpenCode's own commands (agentCommand, D-26, brief MSG-1): a flag-less uninstall would remove
    // every agent, far more than this one rule.
    const openCodeRows = HOST_TOOLS.filter((h) => h.adapter === "opencode-command");
    return openCodeNote(
      `it holds the OpenCode external_directory rule an earlier install added for another kit root (${previous.pattern}), and install adds ` +
        `no second rule; \`${agentCommand("uninstall.js", TARGET, openCodeRows, COMMAND_CONTEXT)}\` takes that rule out (with the rest of ` +
        `what install wrote for OpenCode here), then \`${agentCommand("install.js", TARGET, openCodeRows, COMMAND_CONTEXT)}\` adds the ` +
        `rule for this kit root`,
      pattern,
    );
  }
  if (extNow !== undefined && Object.prototype.hasOwnProperty.call(extNow, pattern)) {
    reportOpenCodeRule(
      "skipped",
      proven
        ? `${rel} (the OpenCode external_directory rule ${pattern} an earlier install added is already there)`
        : `${rel} (the OpenCode external_directory rule ${pattern} is already there — kept as the user's own rule; uninstall will not remove it)`,
    );
    return { kind: "present" };
  }
  // THE SPLICE: the rule as the last member of external_directory, creating whichever container is absent.
  const newText =
    permAt === null
      ? addMember(doc.text, doc.root, "permission", { external_directory: { [pattern]: "allow" } })
      : extAt === null
        ? addMember(doc.text, permAt.value, "external_directory", { [pattern]: "allow" })
        : addMember(doc.text, extAt.value, pattern, "allow");
  // THE ORACLE: the spliced text holds exactly the value expected, with the rule last in external_directory.
  const extAfter: Record<string, unknown> = { ...(extNow ?? {}), [pattern]: "allow" };
  const expected = documentValue(doc) as Record<string, unknown>;
  const expPerm = (permAt === null ? (expected.permission = {}) : expected.permission) as Record<string, unknown>;
  expPerm.external_directory = extAfter;
  const check = readJsonText(Buffer.from(newText, "utf8"));
  const checkExt = check.ok ? memberNamed(memberNamed(check.root, "permission")?.value ?? check.root, "external_directory") : null;
  const last = checkExt !== null && checkExt.value.kind === "object" ? checkExt.value.members[checkExt.value.members.length - 1] : undefined;
  if (!check.ok || !sameJsonValue(documentValue(check), expected) || last === undefined || last.key !== pattern) {
    return openCodeNote("it could not be edited in place without changing anything but permission.external_directory", pattern);
  }
  if (DRY_RUN) {
    reportOpenCodeRule("would-add", `${rel} (the OpenCode external_directory rule ${pattern}, last in permission.external_directory)`);
    setPlanned(file, newText);
    return { kind: "dry-run" };
  }
  if (!writeTargetFile(file, newText, "ok", rel)) return { kind: "refused" };
  OPENCODE_LEDGER = {
    pattern,
    createdFile: false,
    createdPermission: permAt === null,
    createdExternalDirectory: extAt === null,
    content: jsonValueRecord(extAfter) as string,
  };
  reportOpenCodeRule("edited", `${rel} (the OpenCode external_directory rule ${pattern} added last to permission.external_directory; every other byte preserved)`);
  return { kind: "written", createdFile: false };
}

// The closing-notes sentence for one writeAskRules outcome (D-25), indented like the surrounding
// notes. Pure: it reads the outcome and nothing else. Only `written` says this run added rules; the
// git host is named as the only floor only when no governed ask rule is present at all.
function askRulesNotes(outcome: AskRulesOutcome): string[] {
  const at = "          ";
  const settings = ".claude/settings.json";
  switch (outcome.kind) {
    case "written":
      return [
        `${at}This run added ${outcome.added} Claude Code ask rule(s) for the governed command spellings to`,
        `${at}${settings}.`,
      ];
    case "present": {
      const out = [`${at}This run added no ask rule.`];
      if (outcome.carried > 0) {
        out.push(`${at}The ${outcome.carried} ask rule(s) an earlier install added are still in ${settings}.`);
      }
      if (outcome.users > 0) {
        out.push(
          `${at}${settings} already holds ${outcome.users} governed spelling(s) as the user's own rules;`,
          `${at}install did not add them and uninstall will not remove them.`,
        );
      }
      return out;
    }
    case "none-wanted": {
      const out = [
        outcome.byDelivery
          ? `${at}No ask rule was written: the delivery setting drops the merge rules, and no other checkpoint is at block in the factory configuration.`
          : `${at}No ask rule was written: no checkpoint is at block in the factory configuration.`,
      ];
      if (outcome.remaining > 0) {
        out.push(`${at}The ${outcome.remaining} ask rule(s) an earlier install added remain (see the \`left\` lines above).`);
      }
      if (outcome.users > 0) {
        out.push(`${at}${settings} holds ${outcome.users} governed spelling(s) as the user's own rules.`);
      }
      if (outcome.remaining === 0 && outcome.users === 0) {
        out.push(`${at}With no ask rule present for these commands, the git host is the only floor.`);
      }
      return out;
    }
    case "dry-run":
      return [`${at}DRY_RUN: this run would add ${outcome.wouldAdd} ask rule(s) to ${settings} and wrote nothing.`];
    case "refused":
      return [`${at}No ask rule was written in this run (see the verify line above).`];
    case "not-chosen":
      return [`${at}No ask rule was written in this run: Claude Code is not chosen.`];
    default: {
      const unhandled: never = outcome;
      return unhandled;
    }
  }
}

// agentClosingLines (plan 34.1-08, D-04, D-21): the closing notes about agents, built from this run's SELECTION, the
// install record this run left, and the registry; it reads and prints only.
//   - One line per chosen agent, in registry order: its name, the entries of the install record after this run that
//     it owns (host-tools.ts entryOwners, the one owner of that answer; a footprint prefix such as `.claude/` is shown
//     once with its count), and its `invoke` text, then launchClosingClause's (the launch form only for a launch file
//     install owns, review WR-03; launchOwned answers that, for the doctor too; when no form is offered the clause
//     names the cause launchOwned found, review WR-09, and never says install did not write the file). Under DRY_RUN
//     nothing was recorded, and the line says so. A chosen
//     agent with nothing recorded (a user's own file at its entry path, a refusal) says that, and points at the lines
//     above, which name why.
//   - One provenance line, invocationNotesLine's, BUILT FROM THE LAUNCH FORMS THIS RUN GAVE (quick task 261019-i3g,
//     review IN-12; the DOC-1 class rule in closing-claims.test.ts: each sentence states only what this run
//     established). It always says the invocation forms come from each host's documentation and grugops has not run
//     them on a live host (UNKNOWN - verify): every printed invoke text needs that mark (HostTool.invoke). Only when
//     the run gave a launch form does it add the launch part, and in it a clause about forms marked verified live only
//     when a given form has a verifiedLive date (host-tools.ts launchLiveNote), and one about the others only when a
//     given form has none. Before it, the line was a constant that spoke of verified-live and launch forms on a run
//     that gave neither. No line here claims a live host result beyond those dated notes.
//   - The agents recorded before this run and not chosen in it are split by installedSplit (the one answer to "is
//     anything installed for this agent here", which the doctor asks too; phase 34.1 gap round 2, D-31, IN-23), over
//     the install record this run left (the record the run started from under DRY_RUN; when the record cannot be read,
//     every one counts as installed, since the run cannot tell). Those with something installed: one line naming them,
//     saying install never removes an agent's files (D-04), and giving the uninstall command that removes one, with
//     each one's flag (agentFlag). Those with nothing installed (recorded as chosen, D-26, e.g. an agent whose every
//     write an earlier run refused): never called "left installed"; one line naming them, with the install command that
//     installs one and the uninstall command that takes one out of the record, both from agentCommand.
// launchClosingClause (quick task 261018-hs8, review WR-03): what the closing line adds after a row's invoke text about
// its launch file. The launch form (host-tools.ts launchInvoke) is offered only when install wrote or owns the file
// this run leaves there: launchOwned over the install record after the run (install's own unedited copy, created,
// refreshed or kept; install writes each launch file as a copy, never a link, in every mode). launchOwned is the one owner the doctor's launch-file lines ask
// too (quick task 261019-faq, review WR-08), so `--check` says ok for a launch file exactly when this clause offers its
// form. Under DRY_RUN, nothing was written: it is offered when the run would write the file (PLANNED_BYTES has it:
// would-add, would-refresh; a planned write is install-run state the doctor never has) or launchOwned over the record
// the run started from answers own. Otherwise no form is offered (the printed form could start a user's own file, or,
// on Pi, append the literal path text, not the grugops Orchestrator), and the clause prints launchOwned's reason as it
// is (quick task 261019-i3g, review WR-09): the cause the record shows, never a claim that install did not write the
// file. This function holds no reason text of its own (install/host-tools.test.ts holds that by a census), so the
// closing line and the doctor's WARN give the same cause for the same state. It returns the clause (`text`, "" for a
// row with no launch file) and whether it offered the launch form (`offered`), which agentClosingLines hands to
// invocationNotesLine (quick task 261019-i3g, review IN-12).
function launchClosingClause(h: HostTool, ledgerAfter: LedgerRead | null): { readonly text: string; readonly offered: boolean } {
  if (h.launchAgent === null) return { text: "", offered: false };
  // Narrowed on the launch pair, so launchInvoke gives a string (quick task 261019-i3g, review IN-13).
  const clause = launchInvoke(h);
  const rel = h.launchAgent;
  if (DRY_RUN && PLANNED_BYTES.has(rel)) return { text: `; or ${clause}`, offered: true };
  const own = launchOwned(DRY_RUN ? PREVIOUS_LEDGER : ledgerAfter, rel);
  return own.own ? { text: `; or ${clause}`, offered: true } : { text: `; no launch form is offered, because ${own.reason}`, offered: false };
}

// invocationNotesLine (quick task 261019-i3g, 261018-vfm review IN-12): the closing notes' provenance line, built from
// `offered`, the rows whose launch form this run gave (in SELECTION order). The first sentence is printed on every run:
// every invoke text the notes print needs its UNKNOWN - verify mark (HostTool.invoke's contract), so a run that gave
// no launch form still says where its invocation forms come from. The launch part is printed only when `offered` is
// not empty, and in it each clause only when a given form has that property, decided per row by host-tools.ts
// launchLiveNote (non-null: verified live), so the registry decides; the kit-route clause holds for every launch form.
// Below the `--check` exit, as agentClosingLines is; the doctor never reaches it.
function invocationNotesLine(offered: readonly HostTool[]): string {
  const base = "These invocation forms come from each host's documentation, and grugops has not run them on a live host (UNKNOWN - verify).";
  if (offered.length === 0) return `  ${base}`;
  const clauses: string[] = [];
  if (offered.some((h) => launchLiveNote(h) !== null)) clauses.push("a form marked verified live was run by a human on the live host on the date shown");
  if (offered.some((h) => launchLiveNote(h) === null)) {
    clauses.push("a form not marked verified live comes from its host's documentation, and grugops has not run it on a live host (UNKNOWN - verify)");
  }
  clauses.push("whether a session started with a launch form then follows the kit route is UNKNOWN - verify on every host");
  return `  ${base} Of the launch forms given here, ${clauses.join("; ")}.`;
}

function agentClosingLines(): string[] {
  const at = "  ";
  const markerAfter = DRY_RUN ? null : readInstallMarker(TARGET);
  const ledgerAfter: LedgerRead | null = markerAfter !== null && markerAfter.state === "ok" ? readLedger(markerAfter.marker) : null;
  const out: string[] = [];
  const offered: HostTool[] = [];
  for (const h of SELECTION) {
    let what: string;
    if (DRY_RUN) {
      what = "DRY_RUN, nothing written (the would- lines above name what a real run writes)";
    } else if (ledgerAfter === null || ledgerAfter.state !== "ok") {
      what = "the install record could not be read after this run (see the lines above)";
    } else {
      const prefixes = hostFootprint(h).filter((p) => p.endsWith("/"));
      const groups = new Map<string, number>();
      for (const e of ledgerAfter.entries) {
        if (e.kind === "dir" || !entryOwners(e).includes(h.id)) continue;
        // A pointer of the row (its launch agent included) is named on its own, even when it lies under a footprint
        // prefix: since plan 47-11 a host's sub-agent directory is a prefix, and its launch agent may sit in it.
        const key = hostPointers(h).includes(e.path) ? e.path : (prefixes.find((p) => e.path.startsWith(p)) ?? e.path);
        groups.set(key, (groups.get(key) ?? 0) + 1);
      }
      const shown = [...groups].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([key, n]) => (key.endsWith("/") ? `${key} (${n} recorded)` : key));
      what = shown.length > 0 ? shown.join(", ") : "nothing of install's is recorded for it (the lines above say why)";
    }
    const launch = launchClosingClause(h, ledgerAfter);
    if (launch.offered) offered.push(h);
    out.push(`${at}${h.name}: ${what} — ${h.invoke}${launch.text}`);
  }
  out.push(invocationNotesLine(offered));
  const before = HOST_TOOLS.filter((h) => INSTALLED_IDS_BEFORE.includes(h.id) && !SELECTION.includes(h));
  // The record this run left (the run's start under DRY_RUN, when nothing was written); null when it cannot be read.
  const ledgerRead: LedgerRead | null = DRY_RUN ? PREVIOUS_LEDGER : ledgerAfter;
  const { installed: left, nothingInstalled } = installedSplit(before, ledgerRead !== null && ledgerRead.state === "ok" ? ledgerRead.entries : null);
  if (left.length > 0) {
    out.push(
      `${at}Left installed, not chosen in this run (install never removes an agent's files): ${left.map((h) => h.name).join(", ")}. ` +
        `To remove one: ${left.map((h) => `\`${agentCommand("uninstall.js", TARGET, [h], COMMAND_CONTEXT)}\` (${h.name})`).join("; ")}.`,
    );
  }
  if (nothingInstalled.length > 0) {
    out.push(
      `${at}Recorded as chosen, not chosen in this run, and nothing is installed for it here: ${nothingInstalled.map((h) => h.name).join(", ")}. ` +
        `To install one: ${nothingInstalled.map((h) => `\`${agentCommand("install.js", TARGET, [h], COMMAND_CONTEXT)}\` (${h.name})`).join("; ")}; ` +
        `to take one out of the record: ${nothingInstalled.map((h) => `\`${agentCommand("uninstall.js", TARGET, [h], COMMAND_CONTEXT)}\` (${h.name})`).join("; ")}.`,
    );
  }
  return out;
}

// 6b. The v3 state migrate (phase 38, plan 38-03, D-10, D-17), planned by the --migrate pre-check. Before the state
// seed, so the seed finds the v3 layout when it succeeded and the pre-v3 layout again when it failed.
if (STATE_MIGRATE !== null) {
  console.log("\n-- state migrate --");
  if (runStateMigrate(STATE_MIGRATE.plan, STATE_MIGRATE.read, STATE_MIGRATE.context) && !DRY_RUN) noteMovedBackups();
}

// 7. Seed the per-repo state plane into the target (skip-if-exists) so /grugops works first run.
console.log("\n-- state seed --");
seedState();

// D-11 materialization seam (Plan 05): materializeRunnable() copies the compiled kit-shipped
// runnable(s) into the host's committed tools/grugops/ path, between seedState() and
// writeMarker() (the seam Plan 03 reserved). Additive/idempotent/never-overwrite, reusing the
// seedFile shape. This is the TOOL-02 convention Phase 16's test-integrity checker reuses.
console.log("\n-- runnables --");
materializeRunnable();
// Plan 43.1-02 (D-02, D66): a runnable an earlier kit recorded writing that this kit no longer ships is removed while
// the path still holds that record; anything else is left and named (see STALE RUNNABLES).
retireStaleRunnables();

// 7b. Report a retired configuration key in the target — read-only, never a rewrite (D-05).
reportRetiredConfigKeys();
// 7b'. A `risk` pin in consult.lenses.pin is a counted verify (CON-07, plan 47-24) — read-only, never a rewrite.
reportConsultRiskPin();

// 7c. Claude Code ask rules for the governed command spellings (D-18). After seedState(), so a
// first install reads the seeded configuration; before writeMarker().
console.log("\n-- permission rules --");
// The one record of what this run did with ask rules; the notes block below reads only this (D-25).
const askOutcome = askRulesStep();
// 7d. The OpenCode external_directory rule (phase 34.1, D-14; its scope is OPENCODE_RULE_SCOPE, D-27): only when
// OpenCode is chosen, after the whole-file entries and before writeMarker(), which records OPENCODE_LEDGER. When
// OpenCode is not chosen, opencode.json is neither read nor written and an earlier install's entry is carried verbatim
// (D-04).
if (SELECTED_KINDS.has("opencode-command")) {
  OPENCODE_RAN = true;
  writeOpenCodePermission();
}

// 8. Write the install marker (grugops-owned; overwritten unconditionally).
const recordedKitRoot = writeMarker();

console.log("\n-- notes --");
console.log("  Claude Code plugin form (colon commands /grugops:plan) installs separately:");
console.log("    /plugin marketplace add abitwise/grugops  (UNKNOWN - verify against current tool docs)");
console.log("    /plugin install grugops@grugops           (UNKNOWN - verify against current tool docs)");
console.log("  Safety: the git host is the hard floor — branch protection or rulesets on protected branches,");
console.log("          and deployment environments with required reviewers for production (install/README.md §5).");
// What this run did with Claude Code ask rules, from the outcome writeAskRules returned (D-25, WR-12).
for (const line of askRulesNotes(askOutcome)) console.log(line);
console.log("          Claude Code ask rules are a speed bump, not a security boundary: other spellings of the");
console.log("          same command are not matched. The Claude Code plugin form cannot carry permission");
console.log("          rules, so a plugin-only install gets none.");
// The D-15 rule (47.1): the delivery setting a named human chose decides where an agent may merge.
console.log("  Agents merge only where the delivery setting a named human chose allows them to;");
console.log("  only a named human approves a production deploy.");
// The settings file and its field reference (plan 49-07, 2026-12-17, TIDY-01), at the kit root the marker records. The
// path is recorded text, so the line goes through printableLine. With no recorded kit root it names no path of its own.
console.log(
  printableLine(
    `  Settings: edit .grugops/factory.config.json; every field is described in ` +
      `${recordedKitRoot === null ? "config/factory.config.md under the kit root" : `${recordedKitRoot}/config/factory.config.md`} ` +
      `(replaced on each update, so do not edit it).`,
  ),
);
// One line per chosen agent, what the install record holds for it and how its documentation says to start grugops,
// then the agents left installed (plan 34.1-08, D-04, D-21).
for (const line of agentClosingLines()) console.log(line);

/**
 * printInstallIncomplete (plan 34.1-59, D-45, DI-25): THE ONE install INCOMPLETE banner, printed by the run's closing
 * and by the pre-write refusal (refuseOverMarker). The banner line carries the count of verify lines and DRY_RUN's
 * suffix. With `nextCommand` it then says each verify line names what was not installed and prints the same-run install
 * command for `agents`; without it (only the refusal over a foreign read, D-44, D-45: a user's own file at the marker
 * path has nothing to fix, so no step follows "leave it") it prints NOTHING_WRITTEN_LINE and names no command.
 *
 * `agents` (plan 34.1-61, 2026-10-17, D-47, WR-41, WR-42) are the agents the command names: the run's closing passes
 * SELECTION; the refusal passes only the agents the user named (by flag or at the agent list), and none when the
 * selection could not be made or came from the record or detection, because a run that could not read the record has
 * no "same agents". With none, the command is the install command with no agent flag, and the line says what that
 * command does (DOCTOR_NO_FLAG_CLAUSE): once the marker is fixed by hand, it chooses the agents the marker records. It
 * never says "the same agents" then. It reads no selection const, so it may run from inside the selection.
 */
function printInstallIncomplete(nextCommand: boolean, agents: readonly HostTool[]): void {
  console.log(
    `\n== install INCOMPLETE — ${VERIFY_FINDINGS} item(s) need verification` +
      `${DRY_RUN ? " (DRY_RUN — nothing changed)" : ""} ==`,
  );
  if (!nextCommand) {
    console.log(NOTHING_WRITTEN_LINE);
    return;
  }
  console.log("  Each `verify` line above names what was NOT installed and the remedy for it.");
  // THE SAME-RUN COMMAND (D-26, brief MSG-1): every counted verify of the install mode is finished by running install
  // again for `agents`, built by agentCommand with this run's context (D-33): the absolute script path, and this run's
  // kit home, install mode and kit checkout stated as GRUGOPS_HOME, INSTALL_MODE and GRUGOPS_SRC (D-38; no printed
  // command carries `--symlink`), so the command run as printed, from any directory and whatever the shell exports,
  // finishes this install and not a copy install or a second kit. With no agents it is the flag-less install command
  // and the line words what that does (plan 34.1-61, D-47). Printed under DRY_RUN too.
  console.log(
    `  Once each is fixed, \`${agentCommand("install.js", TARGET, agents, COMMAND_CONTEXT)}\` ` +
      (agents.length > 0
        ? `installs for the same agents again (add any other option this run was given).`
        : `installs again; ${DOCTOR_NO_FLAG_CLAUSE} (add any other option this run was given).`),
  );
}

/**
 * printMigrateIncomplete (plan 34.1-61, 2026-10-17, D-47, WR-43): THE ONE migrate INCOMPLETE banner, in printInstallIncomplete's
 * shape, printed by the --migrate pre-check's refusal, the already-migrated arm when it counted a verify, and the
 * pre-write refusal of a --migrate run (refuseOverMarker). The banner line carries the count of verify lines and
 * DRY_RUN's suffix. With `nextCommand` the next line prints the --migrate command for `agents` (migrateCommand); without
 * it (only the pre-write refusal over a foreign read, D-44, D-45) it prints NOTHING_WRITTEN_LINE and names no command.
 * With `agents` the line is the one the two migrate arms printed before (MIGRATE_AGAIN_LINE, retired by this plan); with
 * none it names no agent and says what the flag-less command does (DOCTOR_NO_FLAG_CLAUSE), never "the same agents". Until
 * plan 34.1-61 a refused --migrate run printed `== install INCOMPLETE` and an install command without --migrate (the
 * DI-09 class), so following it ran an ordinary install over an old layout. It reads no selection const.
 */
function printMigrateIncomplete(nextCommand: boolean, agents: readonly HostTool[]): void {
  console.log(
    `\n== migrate INCOMPLETE — ${VERIFY_FINDINGS} item(s) need verification` +
      `${DRY_RUN ? " (DRY_RUN — nothing changed)" : ""} ==`,
  );
  if (!nextCommand) {
    console.log(NOTHING_WRITTEN_LINE);
    return;
  }
  console.log(
    `  Once each is fixed, \`${migrateCommand(agents)}\` ` +
      (agents.length > 0
        ? `runs --migrate again for the same agents (add any other option this run was given).`
        : `runs --migrate again; ${DOCTOR_NO_FLAG_CLAUSE} (add any other option this run was given).`),
  );
}

// THE CLOSING CLAIM IS CONDITIONAL (27-13, T-27-59). A run that could not read a source directory,
// or that refused a nested adapter, has NOT completed — it installed nothing for that class. Saying
// "complete" over that is the repudiation failure this plan closes, so the banner reports the real
// outcome and points at the `verify` lines that name what was left undone.
if (VERIFY_FINDINGS > 0) {
  printInstallIncomplete(true, SELECTION);
  // THE MACHINE-READABLE HALF OF THE CONDITIONAL CLAIM (27-21, WR-01). Exit codes: 0 complete,
  // 1 refused or aborted, 2 bad usage, 3 incomplete. Set on the SAME branch that prints the banner
  // so the human-readable and machine-readable signals cannot diverge — a chained `install.js &&
  // next-step`, a CI step, or scripts/coordinator-resolution-precheck.ts must stop here, not
  // proceed over a class that was never installed.
  //
  // AND IT IS `exitCode`, NOT AN EXIT CALL, BECAUSE THE EXIT CALL TRUNCATED THE REPORT IT WAS
  // PAIRED WITH. Node's `process.stdout` is ASYNCHRONOUS when it is a PIPE, and an exit call
  // discards whatever is still queued. This branch is reached after the by-name refusals, which on
  // a cross-linked symlink DAG run to ~1 MB — so the exit call dropped the tail: the
  // MAX_WALK_ENTRIES work-bound line, the `-- state seed --` / `-- runnables --` / `-- notes --`
  // sections, and THIS VERY BANNER. Reproduced against the committed .js: 8 runs of the D-35 DAG
  // fixture, 2 truncated at 223102 and 520729 bytes against a full 1065689, exit status 3 intact
  // in every one. So the machine-readable half survived and the human-readable half vanished —
  // silently, and only when stdout is a pipe (CI, `install.js | tee`, any wrapping script), which
  // is why a TTY-run installer never showed it. That is the exact disappearance this module's own
  // header forbids twice, landing on WR-01's own deliverable: a work bound that reports nothing is
  // not a reported work bound.
  //
  // DO NOT SPELL THE OLD CALL ANYWHERE IN THIS FILE, EVEN IN PROSE. The regression case in
  // install.test.ts is a deliberately DUMB exact-substring scan for it, because a scan smart enough
  // to tell code from a comment is a parser, and a parser that can under-match is the failure this
  // phase has now shipped three times. The first draft of that case went red on this very comment.
  // The scan stays exact and the prose works around it; a future author who writes the literal back
  // in — in code or in a comment — gets a loud red naming the file, which is the safe direction.
  //
  // This assignment is safe here without further thought: the if/else it closes is the LAST
  // statement of the module, so setting the code and falling off the end is byte-for-byte the same
  // control flow, and Node flushes stdout before exiting on its own.
  //
  // EVERY TAIL POSITION ON THIS SURFACE NOW SETS THE CODE (D-41, closing WR-01). The D-35 fix
  // reached ONE of the THREE exit-after-report tails and left the note here claiming a completeness
  // it did not have. All three are converted now, each confirmed to be the last statement after its
  // own reporting: THIS branch, install/uninstall.ts's INCOMPLETE branch (the last statement of that
  // module), and scripts/coordinator-resolution-precheck.ts's tail (the last statement of that one,
  // sitting after its cleanup block, so nothing was relying on a stop-here). The truncation on the
  // two later conversions is NOT reproduced — both emit kilobytes rather than the megabyte that made
  // this one's race observable — so what was fixed there is the INCOMPLETE FIX, not a measured
  // truncation, and the record says so rather than over-claiming.
  //
  // THE STANDING RESIDUAL, SCOPED TO WHAT IT ACTUALLY COVERS. SEVEN `process.exit()` sites remain in
  // this file. Every one of them is MID-SCRIPT and relies on stop-here semantics, so a blind sweep
  // to `exitCode` would let the script RUN ON past a refusal — a worse defect than the one being
  // fixed. They carry the same truncation hazard in principle and none is proven to reach a flush
  // boundary today (each emits kilobytes, not megabytes). RECORDED AS A KNOWN RESIDUAL, not silently
  // left: closing them needs one `finish(code)` authority that sets the code AND still halts, which
  // is a separate change.
  //
  // THAT RESIDUAL IS A COUNT, NOT A LIST OF LINE NUMBERS, AND THE LIST WAS DELETED ON EVIDENCE. This
  // note used to name each of the six by line number. Every one of those numbers had drifted from
  // the site it named by the time anyone read them back, and one had drifted in the OPPOSITE
  // direction to the rest, so not even a constant offset would have recovered them. The measurement
  // is recorded in 27-35-SUMMARY.md rather than repeated here, deliberately: quoting a rotted list
  // as evidence still puts numbers in front of a reader who may trust them, which is the failure
  // being deleted rather than a description of it. A hand-maintained list of line numbers inside a
  // comment is a set literal that rots exactly like the ones this milestone exists to delete — stale
  // when it was read and stale again after the next edit above it.
  //
  // WHAT REPLACES IT is the COUNT plus the stable fact that identifies the class — mid-script,
  // relying on stop-here semantics — neither of which can go out of date by a line. The count is
  // PINNED by an assertion in install.test.ts, so a silent sweep of those six fails loudly instead
  // of passing. That assertion filters comment lines: a raw grep returns SEVEN, because the
  // paragraph above must spell the call once to name what it is describing.
  process.exitCode = 3;
} else {
  console.log(`\n== install complete${DRY_RUN ? " (DRY_RUN — nothing changed)" : ""} ==`);
}
