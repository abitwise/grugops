// mode-census.test.ts — a TypeScript-AST census of every test and product site that sets, reads as
// evidence, renders or compares a file mode (plan 34-14, D-19, defect class WIN-2;
// .planning/phases/34-model-effort-dial-pi-support/34-GAP-PLANNING-BRIEF.md §2.2 and §2.3).
//
// WHY A CENSUS. The windows-latest run 37521787426 failed with `lost the user's mode: expected 438 to be
// 502`: tests modelled "the user changed the mode" with an owner-execute flip (0o766) that Windows cannot
// store, since it keeps only the read-only attribute of a file. Every POSIX run was green. Plan 34-13 fixed
// the sites: one test helper makes a user mode edit (installer-paths.test-support.ts userModeEdit, which
// clears the write bits), expected modes are read back with storedMode, and the product renders a mode
// only through user-file.ts modeText and compares a recorded mode only through install-marker.ts
// modeMatches. This file holds that rule on every OS, so a later edit that brings back a flip, a literal
// expected mode or a second comparison turns red on macOS and Linux too, not only on Windows (WIN-3).
//
// THE RULES.
//   (a) Installer tests (install/*.test.ts and *.test-support.ts): every chmod call is the one inside
//       userModeEdit (whose mode argument must be `<mode> & ~0o222`), or its line carries a trailing `// mode-census: <kind>` comment whose kind is in the
//       closed set below. The per-kind counts are numbers measured when this file was written.
//   (b) Scripts tests (scripts/*.test.ts): the chmod calls are counted, and no test reads `.mode` from a
//       stat result, so no scripts test uses a mode value as evidence.
//   (c) Installer sources (install/*.ts, not tests): one renderer (`.toString(8)` only in modeText), no
//       `modeOctal`, and one comparison (an equality with a mode operand only inside modeMatches).
//   (d) Installer tests: no fileRecord call takes a literal mode, no `toBe` / `toEqual` takes an octal
//       literal, no literal carries `;mode=` with four digits or the printed `file mode is` with four
//       digits. Only a line tagged `mode-census: row-315` (WINDOWS.md row 315, cases skipped where a mode
//       is not a fixture) may hold a literal expected mode.
//
// THE TAG KINDS (rule (a)). A tag says why a raw chmod is not a user mode edit:
//   access-denial  takes a permission away so a read or write fails (each such case is probe- or
//                  capability-gated where the platform ignores the bits);
//   restore        gives the permission back so the case or its cleanup can go on;
//   row-315        the chmod of a case WINDOWS.md row 315 covers (skipped on win32 and as root, reason
//                  printed); only in the two files that row names;
//   posix-bits     sets permission bits beyond read-only, inside a case gated on the measured host
//                  capability "POSIX permission bits beyond read-only" (plan 34-13, WINDOWS.md row 318).
//                  Added by this plan for installer-prune.test.ts IN-03: the case is neither of the other
//                  three, and the capability gate is checked structurally below. Plan 34-22 (D-23, WR-10)
//                  added the second asker: record-truth.test.ts's L1 pointer rows, whose writable mode
//                  change (the other-read bit toggled) reaches uninstall's pointer-file mode comparison.
// A tag claims a kind; the behavioural tests, not the tags, prove the rule (T-34-40, accepted). The counts
// make a new tag visible in review.
//
// LIMITS (stated, not hidden). A mode written in decimal (`toBe(420)`) cannot be told from any other
// number and is not caught. A chmod reached through an alias of the function (`const c = chmodSync`) is
// not caught. Rule (b) follows a stat result through a variable declared or assigned in the same file,
// by name (over-inclusive, so it fails closed), not through function returns.
//
// THE SCANNED SETS ARE DERIVED, NOT LISTED, and their sizes are asserted. Text in comments never counts
// except the tag itself, which must sit in a line comment after the call it tags.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect } from "vitest";
import ts from "typescript";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const INSTALL_DIR = import.meta.dirname;
const SCRIPTS_DIR = join(INSTALL_DIR, "..", "scripts");

/** Sizes of the scanned sets, counted when this census was written (plan 34-14). INSTALL_TEST_FILE_COUNT is 29
 * since plan 34-25 added closing-claims.test.ts, which has no chmod call and no mode expectation; 30 since plan
 * 34-27 added kit-route.test.ts, which had neither either (its ledger edit uses contentRecord, a record with no mode;
 * since 2026-10-19, quick task 261019-i3g, it has one tagged access-denial chmod and its restore, counted under rule (a)).
 * 31 since plan 34.1-01 added host-entries.test.ts, which has no chmod call and no literal expected mode (its expected
 * record takes the mode read back from the installed file, as writtenFileRecord does). SCRIPTS_TEST_FILE_COUNT is 72
 * since plan 34.1-01 added scripts/generate-host-entries.test.ts, which has no chmod call and reads no `.mode`; 73
 * since plan 34.1-02 added scripts/host-entries-freshness.test.ts, which has neither either. INSTALL_TEST_FILE_COUNT is
 * 32 since plan 34.1-05 added agent-flag-census.test.ts, which has no chmod call and no expected mode (it parses
 * modules and reads no file mode). 33 since plan 34.1-09 added opencode-permission.test.ts, which has no chmod call (its
 * one user mode edit goes through userModeEdit) and no literal expected mode. 34 since plan 34.1-12 added
 * agent-picker.test.ts, which has no chmod call and no expected mode (it drives a pure key decoder and reads no file).
 * 35 since plan 34.1-13 added host-entry-docs.test.ts, which has no chmod call and no expected mode (it reads tracked
 * markdown text only).
 * 36 since plan 34.1-14 added agents-record.test.ts, which has no expected mode (it compares the marker's `agents`
 * list and ledger entries, and parses product source) and two tagged chmod calls, counted under rule (a) below: row R12
 * takes the write bit from `.claude/agents` (access-denial, gated on win32 and root as the marker-rule tests are) and
 * gives it back in a `finally` (restore).
 * 37 since plan 34.1-15 added message-references.test.ts, which has no chmod call and no expected mode (it parses
 * product source for string fragments and matches printed lines).
 * SOURCE_FILE_COUNT is 9 since plan 34.1-12 added install/agent-picker.ts, which imports nothing, renders no mode and
 * compares none (it is the checkbox list's pure state machine).
 * 2026-10-21, plan 36-01 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 37 -> 38 for
 * state-layout.test.ts, which has no chmod call and no expected mode (it compares constants and parses source), and
 * SOURCE_FILE_COUNT 9 -> 10 for install/state-layout.ts, which is constants only and renders or compares no mode.
 * SCRIPTS_TEST_FILE_COUNT 73 -> 74 (2026-10-21, plan 36-01, re-derived by listing scripts/, not incremented) for
 * scripts/state-path-scan.test.ts, which has no chmod call and reads no `.mode` (it writes text into scratch git
 * repositories and reads the scan's stdout).
 * 2026-10-21, plan 36-12 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 38 -> 39 for
 * pre-v3-layout.test.ts, which has no expected mode and two tagged chmod calls, counted under rule (a): case (d) takes
 * every permission from the pre-v3 state root (access-denial, gated on win32 and root) and gives it back in a `finally`
 * (restore).
 * SCRIPTS_TEST_FILE_COUNT 74 -> 75 (2026-10-21, plan 36-14, re-derived by listing scripts/, not incremented) for
 * scripts/check-state-paths.test.ts, which has no chmod call and reads no `.mode` (it writes text into scratch git
 * repositories, reads the gate's stdout and parses tracked sources).
 * SCRIPTS_TEST_FILE_COUNT 75 -> 76 (2026-10-22, plan 37-02, re-derived by listing scripts/, not incremented) for
 * scripts/state-rules.test.ts, which has no chmod call and reads no `.mode` (it calls pure functions and parses
 * one tracked source).
 * SCRIPTS_TEST_FILE_COUNT 76 -> 77 (2026-10-22, plan 37-03, re-derived by listing scripts/, not incremented) for
 * scripts/generate-runnable-embeds.test.ts, which has no chmod call and reads no `.mode` (it writes fixture
 * authorities into temporary directories and reads the generator's output and the gate's stdout).
 * SCRIPTS_TEST_FILE_COUNT 77 -> 78 (2026-10-22, plan 37-06, re-derived by listing scripts/, not incremented) for
 * scripts/trace-model.test.ts, which has no chmod call and reads no `.mode` (it calls pure functions only).
 * SCRIPTS_TEST_FILE_COUNT 78 -> 79 (2026-10-22, plan 37-18, re-derived by listing scripts/, not incremented) for
 * scripts/trace-instructions.test.ts, which has no chmod call and reads no `.mode` (it lists tracked files with git
 * and reads their text).
 * SCRIPTS_TEST_FILE_COUNT 79 -> 80 (2026-10-23, plan 37-26, re-derived by listing scripts/, not incremented) for
 * scripts/validate-read-sites.test.ts, which has no chmod call and reads no `.mode` (it fails the validator's reads
 * with an injected EIO through the fault-injection preload).
 * 2026-10-28, plan 38-01 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 39 -> 40 for
 * migrate-v3.test.ts, which has no chmod call and no expected mode (it hashes the frozen fixture's paths and bytes and
 * matches the doctor's printed lines).
 * 2026-10-28, plan 38-02 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 40 -> 41 for
 * state-migrate.test.ts, which has no chmod call and no expected mode (it calls the pure planner on the fixture's
 * bytes and parses one tracked source), and SOURCE_FILE_COUNT 10 -> 11 for install/state-migrate.ts, the pure migrate
 * planner, which does no I/O and renders or compares no mode.
 * 2026-10-28, plan 38-06 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 41 -> 42 for
 * migrate-v3-rollback.test.ts, which has no chmod call and no expected mode (treeDigest records each file by size and
 * sha256, never by mode; the faults come from the fault-injection preload).
 * 2026-10-28, plan 38-07 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 42 -> 43 for
 * migrate-v3-states.test.ts, whose one chmod pair (an access denial and its restore) is counted in TAG_KIND_COUNTS
 * below; it renders or compares no mode.
 * 2026-10-28, plan 38-08 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 43 -> 44 for
 * migrate-v3-hazards.test.ts, which has no chmod call and no expected mode (it plants links, a FIFO, an oversized file
 * and a large tree, and compares snapshotTree manifests and printed lines).
 * 2026-10-28, plan 38-09 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 44 -> 45 for
 * migrate-v3-dryrun.test.ts, which has no chmod call and no expected mode (it compares snapshotTree manifests and
 * printed lines of a dry run).
 * 2026-10-28, plan 38-10 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 45 -> 46 for
 * migrate-v3-context.test.ts, which has no chmod call and no expected mode (it compares snapshotTree manifests and
 * printed lines of the context archive).
 * 2026-11-16, phase 42 gate fix (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 46 -> 48 for
 * skills-doctor.test.ts (plans 42-02, 42-07, 42-08), which has no chmod call and no expected mode (it plants role
 * declarations, skill folders and plugin records and matches printed skill lines and snapshotTree manifests), and
 * claude-version-doctor.test.ts (plan 42-05), which has no expected mode and, since 2026-11-16, no chmod call. Its
 * fakeClaude had `chmodSync(file, 0o755)` so the fake `claude` script can be spawned (in cases skipped on win32); by a
 * human decision it now creates the file with `writeFileSync(file, …, { mode: 0o755 })` instead, and no tag kind was
 * added. A mode passed at create time (writeFileSync, mkdirSync, openSync) is outside what this census scans, like a
 * chmod reached through an alias (see LIMITS above).
 * 2026-11-28, plan 46-01 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 48 -> 49 for
 * package-manifest.test.ts, which has no chmod call and no expected mode (it reads package.json, parses installer
 * source and compares the `npm pack --dry-run --json` file list with the derived read set).
 * 2026-11-28, plan 46-02 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 49 -> 50 for
 * target-rules.test.ts, which has no chmod call and no expected mode (it runs the installer from scratch folders and
 * compares findRepoTop with `git rev-parse --show-toplevel`).
 * 2026-11-28, plan 46-04 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 50 -> 51 for
 * packed-install.test.ts, which has no chmod call and no expected mode (it packs the tree with `npm pack` and runs
 * scripts/packed-install-check.js against the tarball). The same plan: 51 -> 52 for node-floor.test.ts, which has no
 * chmod call and no expected mode (it pins the floor sentence and reads the entries' import lines), and 52 -> 53 for
 * launcher.test.ts, which has no chmod call and no expected mode (it copies the launcher's import closure into a
 * scratch package with stub children and compares their recorded argv and environment).
 * 2026-11-29, plan 46-05 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 53 -> 54 for
 * npx-mode.test.ts, which has no chmod call and no expected mode (it runs the installers with the npx marker set and
 * compares their printed lines, exit codes, marker keys and snapshotTree manifests).
 * 2026-12-06, plan 47-24 (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT 54 -> 55 for
 * consult-pin.test.ts, which has no chmod call and no expected mode (it calls the pure CON-07 risk-pin check and reads
 * the module's import lines).
 * 2026-12-08, 47.1-01: install/delivery.ts (re-derived by listing install/, not incremented): INSTALL_TEST_FILE_COUNT
 * 55 -> 56 for delivery.test.ts, which has no chmod call and no expected mode (it calls the pure delivery grammar and
 * reads the module's import lines). */
const INSTALL_TEST_FILE_COUNT = 56;
// SCRIPTS_TEST_FILE_COUNT 80 -> 81 (2026-10-29, plan 39-05, re-derived by listing scripts/, not incremented) for
// tier-kit-text.test.ts, which has no chmod call and no expected mode (it reads kit markdown and asserts phrases).
// SCRIPTS_TEST_FILE_COUNT 81 -> 82 (2026-11-01, plan 40-01, re-derived by listing scripts/, not incremented) for
// check-role-rules.test.ts, which has no chmod call and no expected mode (it builds hermetic mirrors and spawns the
// committed role-rule inventory check).
// SCRIPTS_TEST_FILE_COUNT 82 -> 83 (2026-11-05, plan 41-04, re-derived by listing scripts/, not incremented) for
// flow-guidance-text.test.ts, which has no chmod call and no expected mode (it reads kit markdown and asserts phrases).
// SCRIPTS_TEST_FILE_COUNT 83 -> 85 (2026-11-16, phase 42 gate fix, re-derived by listing scripts/, not incremented) for
// role-skills-reader.test.ts (plans 42-02, 42-08), which has no chmod call and reads no `.mode` (it writes scratch kits
// and reads the reader's report and its CLI's stdout), and skills-kit-text.test.ts (plans 42-03, 42-06, 42-07), which
// has neither either (it reads kit markdown and asserts phrases and tables).
// SCRIPTS_TEST_FILE_COUNT 85 -> 86 (2026-11-18, plan 43-03, re-derived by listing scripts/, not incremented) for
// check-story-docs.test.ts, which has no chmod call and reads no `.mode` (it builds hermetic mirrors, spawns the
// committed story-docs gate and reads package.json and ci.yml).
// SCRIPTS_TEST_FILE_COUNT 86 -> 87 (2026-11-25, plan 44-02, re-derived by listing scripts/, not incremented) for
// upstream-model.test.ts, which has no chmod call and reads no `.mode` (it calls the pure upstream authority and, for
// the sha256 blob id, runs `git hash-object` in a scratch repository).
// SCRIPTS_TEST_FILE_COUNT 87 -> 88 (2026-11-26, plan 45-03, re-derived by listing scripts/, not incremented) for
// build-request-model.test.ts, which has no chmod call and reads no `.mode` (it calls the pure build-request grammar
// on text built in memory and touches no file).
// SCRIPTS_TEST_FILE_COUNT 88 -> 89 (2026-11-26, plan 45-06, re-derived by listing scripts/, not incremented) for
// upstream-git.test.ts, which has no chmod call and reads no `.mode` from a stat (its `mode` values are git tree modes
// that ls-tree prints; it builds synthetic upstream repositories with git and calls the git reads directly).
// SCRIPTS_TEST_FILE_COUNT 89 -> 90 (2026-11-29, plan 46-06, re-derived by listing scripts/, not incremented) for
// release-workflow.test.ts, which has no chmod call and reads no `.mode` (it reads two workflow files as text and
// checks their shape).
// SCRIPTS_TEST_FILE_COUNT 90 -> 91 (2026-11-29, plan 46-07, re-derived by listing scripts/, not incremented) for
// version-agreement.test.ts, which has no chmod call and reads no `.mode` (it calls the pure version agreement check
// on text built in memory and spawns its committed CLI over scratch folders it writes).
// SCRIPTS_TEST_FILE_COUNT 91 -> 92 (2026-11-29, plan 46-09, re-derived by listing scripts/, not incremented) for
// install-docs.test.ts, which has no chmod call and reads no `.mode` (it reads docs pages as text and runs pure
// predicates over them).
// SCRIPTS_TEST_FILE_COUNT 92 -> 93 (2026-11-29, plan 46-13, re-derived by listing scripts/, not incremented) for
// release-ci-gate.test.ts, which has no chmod call and reads no `.mode` (it drives the release CI gate with a fake
// fetch, sleep and clock, in memory).
// MOVED 93 -> 94 ON 2026-12-03 BY PLAN 47-14 (D-27), re-derived by listing scripts/ (the census printed "94 files"): plan
// 47-05 added host-subagents.test.ts (the per-host role sub-agent renderer's test), which has no chmod call and reads
// no `.mode` (grep for both prints 0).
// SCRIPTS_TEST_FILE_COUNT 94 -> 96 (2026-12-17, phase 49 gate fix, re-derived by listing scripts/, not incremented) for
// bounded-run-model.test.ts (plan 49-01) and recover-model.test.ts (plan 49-04), which have no chmod call and read no
// `.mode` (each calls pure functions on values built in memory).
// SCRIPTS_TEST_FILE_COUNT 96 -> 97 (2026-12-27, plan 51-04, re-derived by listing scripts/, not incremented) for
// integration-branch-git.test.ts, which has no chmod call and reads no `.mode` (it runs git in temporary repositories
// and compares exit codes, commit ids and text).
const SCRIPTS_TEST_FILE_COUNT = 97;
// SOURCE_FILE_COUNT 11 -> 14 (2026-11-28, plan 46-04, re-derived by listing install/, not incremented) for
// node-floor.ts, npx-marker.ts and grugops.ts, none of which renders a mode or compares a recorded mode (the floor
// prints one sentence, the marker is one constant, and the launcher spawns its child with the caller's stdio).
// SOURCE_FILE_COUNT 14 -> 15 (2026-12-06, plan 47-24, re-derived by listing install/, not incremented) for
// consult-pin.ts, the one CON-07 risk-pin line and its pure check, which renders no mode and compares no recorded mode.
// SOURCE_FILE_COUNT 15 -> 16 (2026-12-08, 47.1-01: install/delivery.ts, re-derived by listing install/, not
// incremented) for delivery.ts, the one grammar of the `delivery` setting, which renders no mode and compares no
// recorded mode.
const SOURCE_FILE_COUNT = 16;

/** Rule (a): the tagged raw chmod calls per kind, and the one untagged call (inside userModeEdit). access-denial
 * 10 -> 9 and restore 18 -> 16 on 2026-10-11 (plan 34.1-03, D-12): settings-json-provenance.test.ts lost B2 (a mode-000
 * Gemini settings file and its restore, deleted with the Gemini merge) and its afterAll restore, which only that case
 * needed; measured per file and kind by this census's own failure message. access-denial 9 -> 10 and restore 16 -> 17
 * on 2026-10-12 (plan 34.1-14): agents-record.test.ts row R12 (a recorded verify on a flag-less run, from a read-only
 * `.claude/agents`, the marker-rule tests' pattern) and its `finally` restore. access-denial 10 -> 11 and restore 17 -> 18
 * on 2026-10-12 (plan 34.1-21, D-31 DI-07): agents-record.test.ts row R22 makes `.agents` read-only so the recorded
 * directory `.agents/skills` cannot be removed (one call site, run in a loop for a partial and a flag-less run) and
 * restores it in a `finally` (gated on win32 and root as R12 is). access-denial 11 -> 13 and restore 18 -> 20 (plan
 * 34.1-21, D-31 MSG-1): row R32 makes the marker read-only so its rewrite fails, and row R23 makes
 * `.agents/skills/grugops` read-only so the recorded SKILL.md cannot be removed; each restores in a `finally`.
 * access-denial 13 -> 14 and restore 20 -> 21 on 2026-10-13 (plan 34.1-46, D-37): agents-record.test.ts row R47 makes the
 * install marker mode 000 (the blocked read D-37 names) and restores its read permission in a `finally` (gated on win32
 * and root as R12 is). access-denial 14 -> 15 and restore 21 -> 22 on 2026-10-13 (plan 34.1-46, D-37, brief §6): the
 * reader-state matrix's mode 000 shape (READER_STATES.blocked) takes the marker's read permission in its `apply` and gives
 * it back in its `undo`, which the cell runs in a `finally` (the shape is skipped with a printed reason on win32 and as
 * root). row-315 5 -> 7 and restore 22 -> 24 on 2026-10-13 (plan 34.1-49, D-38, DI-17): installer-prune.test.ts's DI-17
 * prune row makes the marker and the kit-home record read-only so the prune's record rewrite fails under a non-default
 * kit home (the failed-rewrite case's setup, in a file WINDOWS.md row 315 names), and restores both in a `finally`
 * before following the printed command; the case is skipped with a printed reason on win32 and as root.
 * access-denial 15 -> 16 and restore 24 -> 25 on 2026-10-19 (quick task 261019-i3g, 261018-vfm review WR-09):
 * kit-route.test.ts case 1 makes an empty `.grugops/` read-only before a fresh install so the install record cannot be
 * written, and gives the write bit back in a `finally`; the case is skipped with a printed reason on win32 and as root.
 * access-denial 16 -> 17 and restore 25 -> 26 on 2026-10-21 (plan 36-12, D-05, LAYOUT-04): pre-v3-layout.test.ts case
 * (d) makes the pre-v3 state root mode 000 so the layout probe's lstat answers EACCES (an unreadable layout, refused),
 * and gives the permissions back in a `finally`; the case is skipped with a printed reason on win32 and as root.
 * access-denial 17 -> 18 and restore 26 -> 27 on 2026-10-21 (plan 36-13, D-06, LAYOUT-04): pre-v3-layout.test.ts case
 * (i) makes the pre-v3 state root mode 000 before a --migrate run, so the seed's layout probe answers EACCES (nothing
 * is seeded under the v3 state root and a verify names the path), and gives the permissions back in a `finally`; the
 * case is skipped with a printed reason on win32 and as root.
 * access-denial 18 -> 19 and restore 27 -> 28 on 2026-10-28 (plan 38-07, MIGRATE-04): migrate-v3-states.test.ts case
 * (S6) makes the pre-v3 state root mode 000 before a --migrate run, so the layout probe answers EACCES (a pre-check
 * refusal naming the path, nothing written), and gives the permissions back in a `finally`; the case is skipped with a
 * printed reason on win32 and as root. pre-v3-layout.test.ts case (i) keeps its pair; only its expectation changed.
 * Measured per file and kind by this census's own failure message. */
const TAG_KIND_COUNTS: Readonly<Record<string, number>> = {
  "access-denial": 19,
  restore: 28,
  "row-315": 7,
  "posix-bits": 2,
};
const USER_MODE_EDIT_CHMOD_COUNT = 1;

/** Rule (b): the chmod calls in the scripts tests (access denial and restore; none sets a mode as evidence).
 * 33 -> 37 on 2026-10-23 (phase 37 gap round 1), measured per file by this census's own failure message: plan 37-20
 * added two to trace-freshness.test.ts (the context root at mode 000 and its restore in a `finally`) and plan 37-21
 * added two to context-io.test.ts (a task directory at mode 000 so the note walk's ENOENT-only absence test is
 * reached, and its restore in a `finally`). Each pair is an access denial and a restore; none sets a mode as
 * evidence. Per file: board-read 10, context-io 14, generate-skill-twins 2, kit-model 3, skill-twins-freshness 6,
 * trace-freshness 2.
 * 37 -> 39 on 2026-10-23 (plan 37-26, D-17, IN-03), measured per file by this census's own failure message:
 * validate.test.ts's withMode000 puts a directory at mode 000 so the validator's read behind it fails EACCES, and gives
 * the permissions back in a `finally` (the cases are skipped with a printed reason on win32 and as root). An access
 * denial and a restore; neither sets a mode as evidence. Per file now: board-read 10, context-io 14,
 * generate-skill-twins 2, kit-model 3, skill-twins-freshness 6, trace-freshness 2, validate 2.
 * 39 -> 47 on 2026-10-24 (plan 37-37, D-19, IN-11), measured per file by this census's own failure message:
 * context-io.test.ts gained four mode cases, each one denial and its restore in a `finally` (a link target's directory
 * at mode 000, a directory at mode 0444 twice, a notes directory at mode 000), so the entry's lstat or the notes read
 * fails EACCES; all are skipped with a printed reason on win32 and as root. None sets a mode as evidence. Per file
 * now: board-read 10, context-io 22, generate-skill-twins 2, kit-model 3, skill-twins-freshness 6, trace-freshness 2,
 * validate 2.
 * MOVED 47 -> 51 ON 2026-12-03 BY PLAN 47-14 (D-27), measured per file by this census's own failure message: plan 47-07
 * added two to adapters-freshness.test.ts (a committed `.codex/agents/` at mode 000 so the freshness gate's read fails
 * closed, and its restore in a `finally`) and plan 47-10 added two to check-foundation-guards.test.ts (a planted
 * `.pi/agents/` at mode 000 so the host spawn guard's read fails closed, and its restore in a `finally`). Each pair is an
 * access denial and a restore, skipped with a printed reason when the mode does not stop the user (root); neither sets a
 * mode as evidence. Per file now: adapters-freshness 2, board-read 10, check-foundation-guards 2, context-io 22,
 * generate-skill-twins 2, kit-model 3, skill-twins-freshness 6, trace-freshness 2, validate 2.
 * MOVED 51 -> 50 ON 2026-12-24 BY PLAN 50-17 (W50-T263), measured per file by this census's own failure message:
 * kit-model.test.ts 3 -> 2. Its permission-denied case gave the mode back once in the branch for a host that does not
 * honour chmod 000 and once in a `finally`. That branch now ends through ctx.skip inside the same `try`, so the one
 * restore in the `finally` serves both. Per file now: adapters-freshness 2, board-read 10, check-foundation-guards 2,
 * context-io 22, generate-skill-twins 2, kit-model 2, skill-twins-freshness 6, trace-freshness 2, validate 2. */
const SCRIPTS_CHMOD_COUNT = 50;

/** Rule (d): the expected-mode literals allowed on a `mode-census: row-315` line. */
const ROW_315_LITERAL_EXPECTATION_COUNT = 2;

/** The files WINDOWS.md row 315 names; a row-315 tag anywhere else is a misclassification. */
const ROW_315_FILES = ["installer-marker-retention.test.ts", "installer-prune.test.ts"];
const POSIX_BITS_CAPABILITY = "POSIX permission bits beyond read-only";

const CHMOD_CALLEES = new Set(["chmodSync", "chmod", "fchmodSync", "fchmod", "lchmodSync", "lchmod"]);
const STAT_CALLEES = new Set(["statSync", "lstatSync", "fstatSync", "stat", "lstat", "fstat"]);
const TAG = /\/\/.*\bmode-census:\s*([A-Za-z0-9-]+)/;

function installTestFiles(): string[] {
  return readdirSync(INSTALL_DIR)
    .filter((n) => n.endsWith(".test.ts") || n.endsWith(".test-support.ts"))
    .sort();
}
function scriptsTestFiles(): string[] {
  return readdirSync(SCRIPTS_DIR)
    .filter((n) => n.endsWith(".test.ts"))
    .sort();
}
function sourceFiles(): string[] {
  return readdirSync(INSTALL_DIR)
    .filter((n) => n.endsWith(".ts"))
    .filter((n) => !n.endsWith(".test.ts") && !n.endsWith(".test-support.ts") && !n.endsWith(".d.ts"))
    .sort();
}

const sourceCache = new Map<string, ts.SourceFile>();
function sourceOf(dir: string, file: string): ts.SourceFile {
  const key = join(dir, file);
  let sf = sourceCache.get(key);
  if (sf === undefined) {
    sf = ts.createSourceFile(file, readFileSync(key, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    sourceCache.set(key, sf);
  }
  return sf;
}

const lineOf = (sf: ts.SourceFile, node: ts.Node): number => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;

/** The text from the end of `node` to the end of its last line: where a trailing tag comment sits. */
function trailingText(sf: ts.SourceFile, node: ts.Node): string {
  const eol = sf.text.indexOf("\n", node.end);
  return sf.text.slice(node.end, eol === -1 ? sf.text.length : eol);
}

/** The kind of the `// mode-census: <kind>` comment after `node` on its line, or null. */
function tagAfter(sf: ts.SourceFile, node: ts.Node): string | null {
  return TAG.exec(trailingText(sf, node))?.[1] ?? null;
}

/** The name of the innermost named function around `node`. */
function scopeOf(node: ts.Node): string {
  for (let cur: ts.Node | undefined = node.parent; cur !== undefined; cur = cur.parent) {
    if (ts.isFunctionDeclaration(cur) && cur.name) return cur.name.text;
    if ((ts.isArrowFunction(cur) || ts.isFunctionExpression(cur)) && ts.isVariableDeclaration(cur.parent) && ts.isIdentifier(cur.parent.name)) {
      return cur.parent.name.text;
    }
    if (ts.isMethodDeclaration(cur) && ts.isIdentifier(cur.name)) return cur.name.text;
  }
  return "<top-level>";
}

/** The callee name of a call: `f(...)` → f, `x.f(...)` → f. */
function calleeName(call: ts.CallExpression): string | null {
  const e = call.expression;
  if (ts.isIdentifier(e)) return e.text;
  if (ts.isPropertyAccessExpression(e)) return e.name.text;
  return null;
}

/** `e` without parentheses, `await`, `!`, `as` and `satisfies` around it. */
function unwrap(e: ts.Expression): ts.Expression {
  for (;;) {
    if (ts.isParenthesizedExpression(e) || ts.isAwaitExpression(e) || ts.isNonNullExpression(e) || ts.isAsExpression(e) || ts.isSatisfiesExpression(e)) {
      e = e.expression;
    } else {
      return e;
    }
  }
}

interface Hit {
  readonly file: string;
  readonly line: number;
  readonly scope: string;
  readonly node: ts.Node;
  readonly sf: ts.SourceFile;
}
const where = (h: Hit): string => `${h.file}:${h.line} (in ${h.scope}) ${h.node.getText(h.sf).slice(0, 120)}`;

function hitsWhere(dir: string, files: readonly string[], pick: (node: ts.Node, sf: ts.SourceFile) => boolean): Hit[] {
  const out: Hit[] = [];
  for (const file of files) {
    const sf = sourceOf(dir, file);
    const walk = (node: ts.Node): void => {
      if (pick(node, sf)) out.push({ file, line: lineOf(sf, node), scope: scopeOf(node), node, sf });
      ts.forEachChild(node, walk);
    };
    walk(sf);
  }
  return out;
}

const isChmodCall = (n: ts.Node): n is ts.CallExpression => ts.isCallExpression(n) && CHMOD_CALLEES.has(calleeName(n) ?? "");
const isStatCall = (e: ts.Expression): boolean => {
  const u = unwrap(e);
  return ts.isCallExpression(u) && STAT_CALLEES.has(calleeName(u) ?? "");
};
const isOctalLiteral = (n: ts.Node, sf: ts.SourceFile): boolean => ts.isNumericLiteral(n) && /^0[oO]/.test(n.getText(sf));

/** Whether `n` is an operand of a bitwise `&` (a mask). */
const isMaskOperand = (n: ts.Node): boolean => ts.isBinaryExpression(n.parent) && n.parent.operatorToken.kind === ts.SyntaxKind.AmpersandToken;

function someUnder(root: ts.Node, pick: (n: ts.Node) => boolean): boolean {
  let found = false;
  const walk = (n: ts.Node): void => {
    if (found) return;
    if (pick(n)) found = true;
    else ts.forEachChild(n, walk);
  };
  walk(root);
  return found;
}

/** The innermost function-like node around `node`, or null at top level. */
function enclosingFunction(node: ts.Node): ts.FunctionLikeDeclaration | null {
  for (let cur: ts.Node | undefined = node.parent; cur !== undefined; cur = cur.parent) {
    if (ts.isArrowFunction(cur) || ts.isFunctionExpression(cur) || ts.isFunctionDeclaration(cur) || ts.isMethodDeclaration(cur)) return cur;
  }
  return null;
}

function countBy<T>(items: readonly T[], key: (t: T) => string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const i of items) out[key(i)] = (out[key(i)] ?? 0) + 1;
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

// ── (a) the chmod calls of the installer tests ─────────────────────────────────────────────────────

describe("WIN-2 mode census (a): every chmod in an installer test is the one user mode edit or a tagged non-edit", () => {
  const files = installTestFiles();
  const chmods = hitsWhere(INSTALL_DIR, files, isChmodCall);
  const inHelper = (h: Hit): boolean => h.file === "installer-paths.test-support.ts" && h.scope === "userModeEdit";

  it("the scanned set is every installer test and test-support file, and its size is the one counted", () => {
    expect(files, `the scanned set changed: ${files.join(", ")} — read the new file for chmod calls and mode expectations, then update INSTALL_TEST_FILE_COUNT`).toHaveLength(
      INSTALL_TEST_FILE_COUNT,
    );
    for (const f of ["installer-paths.test-support.ts", "install.test.ts", "installer-marker-retention.test.ts", "settings-json-provenance.test.ts", "installer-prune.test.ts", "mode-census.test.ts"]) {
      expect(files).toContain(f);
    }
  });

  it("exactly one chmod is untagged, and it is the one inside userModeEdit", () => {
    expect(chmods.filter(inHelper).map(where), "the user mode edit helper no longer makes its edit with a chmod").toHaveLength(USER_MODE_EDIT_CHMOD_COUNT);
    const untagged = chmods.filter((h) => !inHelper(h) && tagAfter(h.sf, h.node) === null);
    expect(
      untagged.map(where),
      "a raw chmod in an installer test: a user mode edit goes through installer-paths.test-support.ts userModeEdit (a change every platform stores); any other chmod carries a trailing `// mode-census: <kind>` comment",
    ).toEqual([]);
  });

  it("the chmod inside userModeEdit clears the write bits (`<mode> & ~0o222`), the one mode change every platform stores", () => {
    // Mutation m4 of plan 34-14: an owner-execute flip (0o766) inside the helper is a change macOS and Linux
    // store, so every behavioural test stays green on a POSIX host. This shape check is what turns it red there.
    const clearsWriteBits = (e: ts.Expression | undefined): boolean => {
      if (e === undefined) return false;
      const u = unwrap(e);
      if (!ts.isBinaryExpression(u) || u.operatorToken.kind !== ts.SyntaxKind.AmpersandToken) return false;
      const mask = unwrap(u.right);
      return ts.isPrefixUnaryExpression(mask) && mask.operator === ts.SyntaxKind.TildeToken && ts.isNumericLiteral(mask.operand) && Number(mask.operand.text) === 0o222;
    };
    const helper = chmods.filter(inHelper);
    expect(helper.filter((h) => !clearsWriteBits((h.node as ts.CallExpression).arguments[1])).map(where), "userModeEdit no longer clears exactly the write bits").toEqual([]);
  });

  it("every tag names a kind from the closed set, and the per-kind counts are the ones measured", () => {
    const tagged = chmods.filter((h) => !inHelper(h)).map((h) => ({ h, kind: tagAfter(h.sf, h.node) ?? "<none>" }));
    const unknown = tagged.filter((t) => !(t.kind in TAG_KIND_COUNTS));
    expect(unknown.map((t) => `${where(t.h)} → ${t.kind}`), `a tag outside the closed set {${Object.keys(TAG_KIND_COUNTS).join(", ")}}`).toEqual([]);
    const byKind = countBy(tagged, (t) => t.kind);
    const byFileKind = countBy(tagged, (t) => `${t.h.file} ${t.kind}`);
    expect(byKind, `per-kind chmod counts changed; per file and kind: ${JSON.stringify(byFileKind)}`).toEqual(
      Object.fromEntries(Object.entries(TAG_KIND_COUNTS).sort(([a], [b]) => a.localeCompare(b))),
    );
  });

  it("a row-315 tag is only in the files WINDOWS.md row 315 names, and a posix-bits chmod is inside a case gated on the POSIX-bits capability", () => {
    const row315 = chmods.filter((h) => tagAfter(h.sf, h.node) === "row-315");
    expect(row315.filter((h) => !ROW_315_FILES.includes(h.file)).map(where), "a row-315 tag in a file WINDOWS.md row 315 does not name").toEqual([]);
    const posix = chmods.filter((h) => tagAfter(h.sf, h.node) === "posix-bits");
    const ungated = posix.filter((h) => {
      const fn = enclosingFunction(h.node);
      return (
        fn === null ||
        !someUnder(
          fn,
          (n) =>
            ts.isCallExpression(n) &&
            calleeName(n) === "hostCapabilityOrSkip" &&
            n.arguments[0] !== undefined &&
            ts.isStringLiteralLike(n.arguments[0]) &&
            n.arguments[0].text === POSIX_BITS_CAPABILITY,
        )
      );
    });
    expect(ungated.map(where), `a posix-bits chmod outside a case that asks hostCapabilityOrSkip("${POSIX_BITS_CAPABILITY}", …)`).toEqual([]);
  });

  it("no tag sits on a line that is neither a chmod nor a row-315 literal expectation (no stray or misplaced tags)", () => {
    const tagLines = new Set(chmods.map((h) => `${h.file}:${h.line}`));
    for (const h of rowLiteralExpectations()) tagLines.add(`${h.file}:${h.line}`);
    const stray: string[] = [];
    for (const file of files.filter((f) => f !== "mode-census.test.ts")) {
      sourceOf(INSTALL_DIR, file)
        .text.split("\n")
        .forEach((l, i) => {
          if (l.includes("mode-census:") && !tagLines.has(`${file}:${i + 1}`)) stray.push(`${file}:${i + 1} ${l.trim()}`);
        });
    }
    expect(stray, "a mode-census tag that tags nothing this census reads").toEqual([]);
  });
});

// ── (b) the scripts tests ──────────────────────────────────────────────────────────────────────────

describe("WIN-2 mode census (b): no scripts test uses a mode as evidence", () => {
  const files = scriptsTestFiles();

  it("the scanned set is every scripts test, and its size is the one counted", () => {
    expect(files, `the scanned set changed: ${files.length} files — read the new test for chmod calls and mode reads, then update SCRIPTS_TEST_FILE_COUNT`).toHaveLength(
      SCRIPTS_TEST_FILE_COUNT,
    );
    for (const f of ["board-read.test.ts", "context-io.test.ts", "kit-model.test.ts"]) expect(files).toContain(f);
  });

  it("the chmod calls in the scripts tests are the number counted", () => {
    const chmods = hitsWhere(SCRIPTS_DIR, files, isChmodCall);
    expect(chmods.length, `scripts chmod calls per file: ${JSON.stringify(countBy(chmods, (h) => h.file))} — read each new one: an access denial or a restore is fine, a mode set as evidence is a WIN-2 member`).toBe(
      SCRIPTS_CHMOD_COUNT,
    );
  });

  it("no scripts test reads .mode from a statSync / lstatSync / fstatSync (or async) result", () => {
    const reads: string[] = [];
    for (const file of files) {
      const sf = sourceOf(SCRIPTS_DIR, file);
      // Names bound to a stat result anywhere in the file (over-inclusive by design: fails closed).
      const statNames = new Set<string>();
      const collect = (n: ts.Node): void => {
        if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer !== undefined && isStatCall(n.initializer)) statNames.add(n.name.text);
        if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isIdentifier(n.left) && isStatCall(n.right)) statNames.add(n.left.text);
        ts.forEachChild(n, collect);
      };
      collect(sf);
      const fromStat = (e: ts.Expression): boolean => {
        const u = unwrap(e);
        return isStatCall(u) || (ts.isIdentifier(u) && statNames.has(u.text));
      };
      const walk = (n: ts.Node): void => {
        const modeRead =
          (ts.isPropertyAccessExpression(n) && n.name.text === "mode" && fromStat(n.expression)) ||
          (ts.isElementAccessExpression(n) && ts.isStringLiteralLike(n.argumentExpression) && n.argumentExpression.text === "mode" && fromStat(n.expression)) ||
          (ts.isBindingElement(n) &&
            ts.isObjectBindingPattern(n.parent) &&
            ((n.propertyName !== undefined && ts.isIdentifier(n.propertyName) && n.propertyName.text === "mode") ||
              (n.propertyName === undefined && ts.isIdentifier(n.name) && n.name.text === "mode")) &&
            ts.isVariableDeclaration(n.parent.parent) &&
            n.parent.parent.initializer !== undefined &&
            fromStat(n.parent.parent.initializer));
        if (modeRead) reads.push(`scripts/${file}:${lineOf(sf, n)} ${n.getText(sf).slice(0, 100)}`);
        ts.forEachChild(n, walk);
      };
      walk(sf);
    }
    expect(reads, "a scripts test reads a file mode as evidence: a POSIX bit Windows may not store; compare what the platform stores (see installer-paths.test-support.ts storedMode / userModeEdit)").toEqual([]);
  });
});

// ── (c) the installer sources ──────────────────────────────────────────────────────────────────────

describe("WIN-2 mode census (c): the installer has one mode renderer and one recorded-mode comparison", () => {
  const files = sourceFiles();

  it("the scanned set is every installer source module, and its size is the one counted", () => {
    expect(files, `the scanned set changed: ${files.join(", ")} — read the new module for mode rendering and comparison, then update SOURCE_FILE_COUNT`).toHaveLength(
      SOURCE_FILE_COUNT,
    );
    for (const f of ["user-file.ts", "install-marker.ts", "install.ts", "uninstall.ts"]) expect(files).toContain(f);
  });

  it("`.toString(8)` occurs only inside modeText in user-file.ts, and modeText is declared once, there", () => {
    const renders = hitsWhere(
      INSTALL_DIR,
      files,
      (n) => ts.isCallExpression(n) && calleeName(n) === "toString" && n.arguments[0] !== undefined && ts.isNumericLiteral(n.arguments[0]) && Number(n.arguments[0].text) === 8,
    );
    expect(
      renders.filter((h) => !(h.file === "user-file.ts" && h.scope === "modeText")).map(where),
      "a second mode renderer: render a file mode with user-file.ts modeText",
    ).toEqual([]);
    expect(renders.map((h) => `${h.file}:${h.scope}`), "modeText no longer renders through toString(8)").toEqual(["user-file.ts:modeText"]);
    const decls = hitsWhere(
      INSTALL_DIR,
      files,
      (n) => (ts.isFunctionDeclaration(n) || ts.isVariableDeclaration(n)) && n.name !== undefined && ts.isIdentifier(n.name) && n.name.text === "modeText",
    );
    expect(decls.map((h) => h.file), "the declarations named modeText").toEqual(["user-file.ts"]);
  });

  it("no declaration, import or export named modeOctal exists", () => {
    const sites = hitsWhere(
      INSTALL_DIR,
      files,
      (n) =>
        (ts.isVariableDeclaration(n) || ts.isFunctionDeclaration(n) || ts.isParameter(n) || ts.isImportSpecifier(n) || ts.isExportSpecifier(n) || ts.isBindingElement(n)) &&
        n.name !== undefined &&
        ts.isIdentifier(n.name) &&
        n.name.text === "modeOctal",
    );
    expect(sites.map(where), "modeOctal was the second renderer plan 34-13 removed: use modeText").toEqual([]);
  });

  it("an equality with a mode operand (modeText(…), recordedModeOf(…) or a .mode read) occurs only inside modeMatches, and modeMatches is asked by recordMatches and the three uninstall created-file checks", () => {
    const EQUALITY = new Set([
      ts.SyntaxKind.EqualsEqualsEqualsToken,
      ts.SyntaxKind.ExclamationEqualsEqualsToken,
      ts.SyntaxKind.EqualsEqualsToken,
      ts.SyntaxKind.ExclamationEqualsToken,
    ]);
    const modeOperand = (e: ts.Expression): boolean => {
      const u = unwrap(e);
      if (ts.isCallExpression(u)) return ["modeText", "recordedModeOf"].includes(calleeName(u) ?? "");
      if (ts.isPropertyAccessExpression(u)) return u.name.text === "mode";
      if (ts.isBinaryExpression(u) && u.operatorToken.kind === ts.SyntaxKind.AmpersandToken) return modeOperand(u.left) || modeOperand(u.right);
      return false;
    };
    const compares = hitsWhere(INSTALL_DIR, files, (n) => ts.isBinaryExpression(n) && EQUALITY.has(n.operatorToken.kind) && (modeOperand(n.left) || modeOperand(n.right)));
    expect(
      compares.filter((h) => !(h.file === "install-marker.ts" && h.scope === "modeMatches")).map(where),
      "a second mode comparison: compare a recorded mode with install-marker.ts modeMatches(recordedMode, mode)",
    ).toEqual([]);
    expect(compares.map((h) => `${h.file}:${h.scope}`), "modeMatches no longer holds the one comparison").toEqual(["install-marker.ts:modeMatches"]);
    const asks = hitsWhere(INSTALL_DIR, files, (n) => ts.isCallExpression(n) && calleeName(n) === "modeMatches");
    // uninstall.ts: unmergeGemini, removeAskRules, and since plan 34.1-09 (D-14) removeOpenCodePermission, each asking it
    // before it deletes a settings file install created.
    expect(countBy(asks, (h) => h.file), `modeMatches is asked at: ${asks.map(where).join("; ")}`).toEqual({ "install-marker.ts": 1, "uninstall.ts": 3 });
    expect(asks.filter((h) => h.file === "uninstall.ts").map((h) => h.scope).sort()).toEqual(["removeAskRules", "removeOpenCodePermission", "unmergeGemini"]);
    expect(asks.filter((h) => h.file === "install-marker.ts").map((h) => h.scope)).toEqual(["recordMatches"]);
  });
});

// ── (d) no literal expected mode in an installer test ─────────────────────────────────────────────

/**
 * Every `toBe` / `toEqual` / `toStrictEqual` call in the installer tests whose argument holds an octal literal
 * as a value. An octal literal that is an operand of `&` is a mask over a mode read back from the platform
 * (`statSync(p).mode & 0o7777`, the correct practice, W15), not an expected mode, and does not count.
 */
function octalExpectations(): Hit[] {
  return hitsWhere(
    INSTALL_DIR,
    installTestFiles(),
    (n, sf) =>
      ts.isCallExpression(n) &&
      ["toBe", "toEqual", "toStrictEqual"].includes(calleeName(n) ?? "") &&
      n.arguments.some((a) => someUnder(a, (x) => isOctalLiteral(x, sf) && !isMaskOperand(x))),
  );
}

/** Every literal (string, template piece, regular expression) in the installer tests that spells a mode. */
const MODE_TEXT = [/;mode=[0-7]{4}/, /file mode is [0-7]{4}/];
function modeTextLiterals(): Hit[] {
  return hitsWhere(INSTALL_DIR, installTestFiles(), (n) => {
    const text =
      ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)
        ? n.text
        : ts.isRegularExpressionLiteral(n)
          ? n.text
          : null;
    return text !== null && MODE_TEXT.some((p) => p.test(text));
  });
}

/** The literal expected modes that sit on a `mode-census: row-315` line (the assertion's own line). */
function rowLiteralExpectations(): Hit[] {
  const onRow315 = (h: Hit): boolean => {
    const stmt = statementOf(h.node);
    return tagAfter(h.sf, stmt) === "row-315";
  };
  return [...octalExpectations(), ...modeTextLiterals()].filter(onRow315);
}

/** The statement a node belongs to (the tag sits after the statement, not after the inner literal). */
function statementOf(node: ts.Node): ts.Node {
  let cur: ts.Node = node;
  while (cur.parent !== undefined && !ts.isSourceFile(cur.parent) && !ts.isBlock(cur.parent) && !ts.isStatement(cur)) cur = cur.parent;
  return cur;
}

describe("WIN-2 mode census (d): no installer test expects a literal mode", () => {
  const files = installTestFiles();

  it("no fileRecord call takes a numeric literal mode", () => {
    const sites = hitsWhere(
      INSTALL_DIR,
      files,
      (n) => ts.isCallExpression(n) && calleeName(n) === "fileRecord" && n.arguments[1] !== undefined && ts.isNumericLiteral(unwrap(n.arguments[1])),
    );
    expect(sites.map(where), "a record built with a literal mode: take the mode the platform stored (storedMode) or the one userModeEdit returns").toEqual([]);
  });

  it("no toBe / toEqual takes an octal literal, and no literal spells `;mode=` or `file mode is` with four digits, except on a row-315 line", () => {
    const row315 = rowLiteralExpectations();
    const exempt = new Set(row315.map((h) => h.node));
    const offenders = [...octalExpectations(), ...modeTextLiterals()].filter((h) => !exempt.has(h.node));
    expect(
      offenders.map(where),
      "a literal expected mode: read the expectation back with storedMode (or modeText(storedMode(p))), since Windows stores only the read-only bit",
    ).toEqual([]);
    expect(row315.map(where), "the row-315 literal expectations changed").toHaveLength(ROW_315_LITERAL_EXPECTATION_COUNT);
    expect(row315.every((h) => ROW_315_FILES.includes(h.file))).toBe(true);
  });
});
