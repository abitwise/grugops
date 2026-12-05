// kit-source.ts — the SINGLE derivation of "what is in the kit source" (KIT-02, D-28).
//
// Cross-platform. Node stdlib ONLY: node:fs + node:path, plus the import-free host registry
// ./host-tools.js (plan 47-07, srcHostSubagentFiles) — ZERO npm dependencies. This module is a
// sibling of install.js and uninstall.js inside install/, resolved relative to the compiled entry
// point, so both binaries still run on a host with nothing installed.
//
// ---------------------------------------------------------------------------
// WHY THIS MODULE EXISTS (D-28, closing CR-02). ONE ANSWER TO ONE PREDICATE.
//
// These derivations used to live TWICE — once in install/install.ts and once in
// install/uninstall.ts — as what the foundation guards' own set-literal inventory called a declared
// BYTE-IDENTICAL PAIR. That pair drifted TWICE inside phase 27 alone. Round 1 re-synced it by hand;
// plan 27-22 then moved install.ts onto statSync for WR-02 and left uninstall.ts on Dirent flags. A
// Dirent for a symlink is NEITHER isFile() NOR isDirectory(), so a symlinked source adapter was
// INSTALLED by install.js and never removed by uninstall.js — reproduced end-to-end with
// `== uninstall complete ==`, exit 0, and the leftover file confirmed in the target. That is a live
// violation of the CLAUDE.md hard constraint that installers stay reversible.
//
// The remedy is STRUCTURAL, not another re-sync plus a promise: there is no longer a pair to drift,
// because there is no longer a pair. A hand-synced duplicate of one predicate is the exact drift
// class KIT-02 exists to delete, and this repository's own terminal lesson is that the fix is one
// authority per predicate. Restoring a second copy of any helper below — in either installer, or in
// a third file, on the argument that the copy is small — re-creates the defect.
//
// THE REVERSAL CAN NEVER BE NARROWER THAN THE INSTALL. The removal set and the install set are now
// the same derivation, evaluated over the same $GRUGOPS_SRC root. A source entry one side can see
// and the other cannot is an entry that installs and never reverses; that shape is now unreachable.
//
// D-18 IS AMENDED, NOT ABANDONED. This module deliberately does NOT import scripts/kit-model.ts.
// D-18's actual rationale is decoupling the installer from the `scripts/` layout, and a shared file
// INSIDE install/ preserves that in full while deleting the duplicate. D-18's separation-of-duty
// half is untouched: the installer still faithfully installs whatever exists in the kit source,
// while kit-model plus the KIT-03 referential-integrity oracle guarantee at CI time that what exists
// is correct. The two derivations are asserted EQUAL by a test rather than bought by coupling — see
// the `source derivation` conformance case in install.test.ts.
//
// EXPLICIT ROOT, NEVER A MODULE-LEVEL CONSTANT (D-22). Every derivation takes the source root as its
// first argument, following the same rule scripts/kit-model.ts follows: each importer passes the
// $GRUGOPS_SRC it already resolved, so this module never re-resolves a root of its own and no
// fourth root convention is invented. It reads no environment variable.
//
// CALL AT EACH USE SITE, NEVER CACHE. The doctor path and the install path run at different points
// in the process, and the uninstall sequence tears down wiring as it goes, so a cached snapshot
// could go stale. These are cheap directory reads; take them where they are used.
//
// ---------------------------------------------------------------------------
// FAIL-LOUD CONTRACT (27-13) — ONE contract, now literally one implementation.
//
// THREE STATES, THREE MESSAGES. `null` = the directory could not be read. `[]` = the directory was
// read successfully and holds nothing. A populated array = the set. The two failure states need
// different remedies (restore the checkout vs. investigate an empty kit), so callers report them
// distinctly and never fold them into one line. srcSkillNames and srcAdapterFiles previously
// returned [] on any read failure, so a tarball that dropped dot directories, a partial checkout or
// a permissions problem produced a SILENT no-op that still printed a completion banner (T-27-59) —
// and on the reversal side, a removal class silently skipped under `== uninstall complete ==`
// (T-27-09). Neither half may claim success over a no-op it did not perform.
//
// This contract DIVERGES DELIBERATELY from scripts/kit-model.ts's floors, which throw on an
// unreadable directory (readDirOrThrow) and refuse a zero-length set (refuseEmpty). kit-model is a
// CI authority whose consumers are guards: a vacuous scan set there passes every check, so failing
// closed is correct. The installer is a user-facing tool that must finish its other classes and
// REPORT what it could not do, rather than aborting a partially-completed install. Reporting is this
// side's fail-loud; throwing is that side's. Both refuse to be silent.
//
// ---------------------------------------------------------------------------
// FILE-NESS IS DECIDED BY statSync, DELIBERATELY, BECAUSE THAT IS THE AUTHORITY'S TEST (WR-02).
// These derivations used to filter on `Dirent` flags from readdirSync(…, { withFileTypes: true }).
// A Dirent for a SYMLINK reports isSymbolicLink() and is therefore NEITHER isFile() NOR
// isDirectory(), so a symlinked adapter failed every filter — while scripts/kit-model.ts's
// walkFilesRelative() uses statSync, which FOLLOWS the link, matching how the platform resolves a
// symlinked adapter. The two derivations disagreed, and the losing side was this one: the symlinked
// file was not installed, not refused by name, not counted, and the run still printed
// `== install complete ==`.
//
// THE INVARIANT, IN ONE SENTENCE. The installer's INSTALL set may deliberately be NARROWER than the
// authority's set — that is the flat-directory contract below — but it may never be BLIND to a
// member the authority sees, because a member it cannot see is a member it cannot refuse by name.
// The installer must not be the one place a file disappears silently.
//
// A statSync that THROWS makes the entry a non-member and never aborts the derivation, the same way
// the surrounding code treats a vanished entry (and the same way walkFilesRelative does). The
// direction is safe here: a dangling link is not a file the platform can load either, so excluding
// it cannot hide a loadable adapter — while aborting the walk WOULD hide every entry after it.
// ---------------------------------------------------------------------------

import { existsSync, readdirSync, statSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { HOST_TOOLS } from "./host-tools.js";

// ---------------------------------------------------------------------------
// SOURCE_MARKERS / hasSourceMarkers — the D-07/CR-04 self-checkout predicate, answered ONCE
// (D-37, closing WR-02).
//
// WHY THIS LIVES HERE AND NOT IN EITHER BINARY. Until D-37 this pair was two byte-identical string
// literals, one in install.ts and one in uninstall.ts, twenty lines away from the header above that
// exists to say a hand-synced duplicate of one predicate is the exact drift class KIT-02 deletes.
// It is the same shape as the SKILLS/AGENT_REL pair D-28 collapsed, and it was left standing. So it
// is collapsed the same way: ONE exported set, ONE predicate, both binaries importing it and
// neither holding a literal. There is no longer a pair to re-sync, because there is no longer a
// pair.
//
// WHAT IS DELIBERATELY *NOT* COLLAPSED. Only the MARKER half moves here. Each binary's
// path-equality half stays where it is, because the two resolve the target DIFFERENTLY on purpose:
// uninstall.ts normalises with resolve() before comparing (its abspath() does not collapse `.`/`..`
// for sh byte-parity, so `--target /path/to/grugops/.` would slip past a raw compare), while
// install.ts compares the target as computed. Merging those two would silently pick one behaviour
// for both. Two halves, one shared, one not — and the difference is the load-bearing part.
//
// WHY THIS PAIR. A grugops source checkout carries both; a normal installed target can carry
// neither together. The installer writes .claude/, CLAUDE.md, .gemini/, .github/, .grugops/,
// the per-repo state roots and tools/grugops/ into a target and NEVER an install/ directory — so a
// target carrying the installer artifact is a checkout of the kit, not a consumer of it.
// agent-factory/VERSION alone is deliberately NOT enough: install/README.md §1's minimal path tells
// users to copy agent-factory/ into their own repo, so that half legitimately appears in an
// ordinary target and refusing on it would break the very install this guard protects. BOTH are
// required; either alone is not a checkout.
//
// WHY THE RUNTIME ARTIFACT AND NOT THE TYPESCRIPT SOURCE (D-37). The marker names the COMPILED
// install/install.js, not install/install.ts. The compiled artifact is the file whose presence is
// already guaranteed wherever either binary can run at all — a host runs the committed .js with
// nothing installed (CLAUDE.md's zero-runtime-dependency constraint), so a directory that can host
// this guard has it by construction. The .ts is present only because this repository happens to
// commit both, which makes it a fact about the repo's layout rather than about the artifact the
// guard is protecting.
//
// THE FORCING FUNCTION IS THE POINT, NOT THE FILENAME. This marker half named `install/install.sh`
// for about a hundred commits after f9dab9f deleted that file with the POSIX installer (D-09). The
// condition could never fire, which is the same defect as a refusal that is documented and absent.
// Round 3 corrected WHICH file it names and added nothing that would catch the next rename: all
// three shipped fixtures manufacture their own stub, so every assertion is about the predicate over
// a fixture and every one of them stays green when the real file moves. The remedy is this
// repository's terminal lesson — DERIVE THE SET, ASSERT THE COUNT, and assert it over the REAL
// repository: install.test.ts carries a read-only case that walks THIS constant over the actual
// repo root, asserts every entry exists and asserts the length as a number. Restating either path
// as a literal anywhere else — in a binary, in a fixture, in a document — re-creates what was just
// deleted. Import the constant instead.
export const SOURCE_MARKERS: readonly string[] = ["install/install.js", "agent-factory/VERSION"];

// hasSourceMarkers: true only when EVERY entry of SOURCE_MARKERS exists beneath `dir`. Membership
// is an AND over the whole set and is therefore order-independent: no single entry can decide the
// answer, and checking them in any order yields the same result.
export function hasSourceMarkers(dir: string): boolean {
  return SOURCE_MARKERS.every((rel) => existsSync(join(dir, ...rel.split("/"))));
}
// ---------------------------------------------------------------------------

// MAX_WALK_ENTRIES — the recursive walk's WORK bound (D-35, closing WR-01).
//
// THIS IS A SECOND, SEPARATE MECHANISM FROM THE CYCLE ANSWER, AND KEEPING THEM SEPARATE IS THE
// WHOLE POINT. The `ancestors` stack below answers exactly one question — "is this directory
// already on THIS recursion path?" — and answers it correctly. It answers NOTHING about cost. A
// symlink DAG has NO cycle at all and still yields exponentially many distinct relative paths: 15
// directories each holding two forward links to their successor measured 32,767 members in 11.3
// seconds here (and 12.2 seconds in the twin), doubling with every directory added. The ancestor
// stack is right at every step of that walk; it simply is not the mechanism that bounds it.
//
// Conflating the two is what produced BOTH defects in this walk's history — the old global visited
// set tried to make one mechanism answer both questions and silently deleted a legitimate member to
// do it (CR-03). So: the ancestor stack stays PER PATH and answers membership; this counter is a
// single mutable tally threaded across the WHOLE walk and answers cost. Neither is allowed to do
// the other's job. The counter never removes a member the walk would otherwise report while it is
// under the bound.
//
// EXCEEDING IT IS A REPORTED REFUSAL, NEVER A SILENT TRUNCATION. A member that disappears without a
// name is the exact failure this module's header exists to prevent, twice over. On this side the
// documented floor is report-not-throw, so the overflow travels back in the walk's result and the
// caller surfaces it as a verification finding — the run reports INCOMPLETE rather than claiming a
// completion it did not perform. The twin in scripts/kit-model.ts carries the same constant at the
// same value and refuses through ITS floor, which is to throw.
export const MAX_WALK_ENTRIES = 10000;

// isFileFollowing / isDirFollowing — the authority's file-ness and directory-ness test, in the one
// place the three derivations below share. `false` on any stat failure (ENOENT for a dangling link,
// ELOOP for a link cycle, EACCES for an unreadable parent).
export function isFileFollowing(p: string): boolean {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
}
export function isDirFollowing(p: string): boolean {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}

// srcSkillNames: the sorted directory names under <srcRoot>/.claude/skills that contain a
// SKILL.md. A directory without a SKILL.md is not a skill and is never installed. Null on an
// unreadable root (fail-loud); [] on a root that exists and holds no skill.
//
// Directory-ness is statSync's, not the Dirent's (see the header): a SYMLINKED skill directory that
// holds a SKILL.md is a skill, because the platform loads it as one.
export function srcSkillNames(srcRoot: string): string[] | null {
  const root = join(srcRoot, ".claude", "skills");
  try {
    return readdirSync(root)
      .filter((name) => isDirFollowing(join(root, name)) && existsSync(join(root, name, "SKILL.md")))
      .sort();
  } catch {
    return null;
  }
}

// srcAdapterFiles: the sorted TOP-LEVEL .md filenames under <srcRoot>/.claude/agents. Null on an
// unreadable root (fail-loud); [] on a root that exists and holds no adapter.
//
// File-ness is statSync's, not the Dirent's (see the header, WR-02).
export function srcAdapterFiles(srcRoot: string): string[] | null {
  const root = join(srcRoot, ".claude", "agents");
  try {
    return readdirSync(root)
      .filter((name) => name.endsWith(".md") && isFileFollowing(join(root, name)))
      .sort();
  } catch {
    return null;
  }
}

// srcNestedAdapterFiles: every `.md` entry BELOW the top level of <srcRoot>/.claude/agents, as
// forward-slash relative paths, sorted.
//
// THE FLAT-DIRECTORY CONTRACT, AND WHY THE INSTALLER MUST SEE PAST IT. The adapter directory is flat
// by contract: the generator, the freshness gate and the installer all work over a flat directory,
// and the foundation guards REFUSE a nested adapter by name. But Claude Code discovers
// `.claude/agents/` RECURSIVELY, so a nested file is loaded by the platform. srcAdapterFiles() above
// is deliberately non-recursive — it is the INSTALL set, and installing a nested file would
// contradict the contract — which means without this helper a nested source adapter would simply
// vanish from the run with no comment. The installer must not be the one place a file disappears
// silently, so it detects the nested entry and REFUSES it by name (T-27-62).
//
// THE POLICY IS DEFINED BY scripts/kit-model.ts (listAgentAdapters), NOT HERE. That module is the
// single authority for "what is an adapter"; this file deliberately does NOT import it (D-18/D-28 —
// the installer stays decoupled from the scripts/ layout). The two derivations are asserted EQUAL by
// a test instead of bought by coupling: see the `source derivation` conformance case in
// install.test.ts, which compares the installer's real installed set against listAgentAdapters()
// over the same fixture and asserts the cardinality as a number. If the locked decision is ever
// revisited, that conformance case is what to delete along with the duplicate.
//
// A READ FAILURE AT ANY LEVEL IS NOW NAMED, AND THE ARGUMENT THAT SAID OTHERWISE WAS WRITTEN FOR
// THE ROOT AND SILENTLY EXTENDED TO EVERY LEVEL (D-41, closing CR-02). The justification this
// paragraph replaces read: "a read failure at any level yields [] here rather than null: an
// unreadable root is already the srcAdapterFiles() null branch's finding, and reporting the same
// condition twice would be noise." Every word of that is true OF THE ROOT and false of everything
// below it. srcAdapterFiles() reads ONE directory — the top level — so it never touches a nested
// directory and never produces a finding for one. The claim "already reported" was therefore
// carried, unexamined, from the one level where it holds to the levels where nothing reports at
// all, and a nested directory this walk could not read was reported NOWHERE.
//
// WHAT THAT COST, MEASURED (CR-02). With `.claude/agents/nested` at mode 000 the walk returned
// `files: []`, `cycles: []`, `overflow: null` and the installer printed `== install complete ==` at
// exit 0 with the string `nested` absent from its entire output; the IDENTICAL tree at mode 755
// printed `== install INCOMPLETE — 1 item(s) need verification ==` at exit 3 naming
// `nested/hidden.md`. MAKING THE DIRECTORY LESS READABLE MADE THE INSTALLER MORE CONFIDENT. That
// is both of this file's own header invariants broken at once: "the installer must not be the one
// place a file disappears silently" (see the header) and "a member it cannot see is a member it
// cannot refuse by name" — and a member behind a door it cannot open is the purest case of one.
//
// SO THE RULE NOW HAS NO EXCEPTION, DELIBERATELY, INCLUDING AT THE ROOT. Both read failures record
// the relative path the walk had reached and the caller names it; the root call records `""`, the
// adapter root itself. That does mean an unreadable ROOT is reported twice — once by the
// srcAdapterFiles() null branch for the INSTALL set and once here for the NESTED set. That
// duplication is accepted on purpose: they are two different reads of the same directory failing
// independently, so two findings is two facts rather than one fact doubled; and more importantly a
// rule with no exception cannot be widened by a later author the way the "already reported"
// exception above was widened into a silence. Noise is recoverable. A silent drop is not.
//
// AND THE CHANNEL REPORTS A READ FAILURE, NEVER AN ABSENCE. A nested directory that is readable and
// genuinely empty contributes NOTHING here — it was read, it held no member, and that is a complete
// answer. Folding "could not read" together with "nothing there" would reinstate the fabricated
// completion claim in a new spelling, which is the defect and not a detail of it.
//
// Both the recursion test and the collection test go through statSync (see the header, WR-02), so a
// symlinked nested DIRECTORY is descended into and a symlinked nested FILE is collected — and each
// one is therefore refused BY NAME at its relative path instead of vanishing.
//
// THE CYCLE GUARD IS FOR BOUNDING RECURSION, NOT FOR NARROWING THE SET (D-29, closing CR-03).
// Following links is what makes a cycle reachable, so this walk needs a cycle answer — and the one
// it carried was the WRONG one. It recorded the realpath of every directory it walked in a GLOBAL
// visited set and returned nothing on a repeat, justified on the claim that "a directory already
// walked under an earlier path contributes no member the walk has not already seen". That claim is
// FALSE FOR THIS WALK, because members are reported at their RELATIVE paths: one physical directory
// reached by two paths yields two different relative paths, and the authority counts each of them as
// a distinct member. Reproduced (CR-03) on `.claude/agents/real/x.md` plus `.claude/agents/alias ->
// real`: the authority saw `['alias/x.md','real/x.md']` while this walk reported only one of them,
// with WHICH one decided by readdirSync ordering.
//
// THE INVARIANT THAT BREAKS, RESTATED. The installer's INSTALL set may deliberately be NARROWER than
// the authority's — that is the flat-directory contract above — but it may never be BLIND to a
// member the authority sees, because a member it cannot see is a member it cannot refuse by name.
// A global visited set makes it blind. `ancestors` therefore holds the real paths of the directories
// on the CURRENT recursion path and nothing else: only a repeat on the SAME path is a cycle, and
// every distinct relative path survives to be refused by name.
//
// ONE PREDICATE, TWO SITES, NO IMPORT. scripts/kit-model.ts's walkFilesRelative() answers the same
// question — "have I already walked this real path?" — and now answers it with the same ancestor
// stack. CR-03 is what answering one predicate in two places produced: two DIFFERENT wrong answers,
// a dropped member here and an unbounded recursion there. The two sites deliberately do NOT share an
// import: D-18 and D-28 keep this installer decoupled from the scripts/ layout, so the equality is
// bought by CASES — the same way the `source derivation` conformance case in install.test.ts buys
// the other half of that decoupling.
//
// THE WALK NOW REPORTS WHAT IT COULD NOT DO, NOT JUST WHAT IT FOUND (D-35/D-36). The return value
// is no longer a bare array, because a bare array can only say "here is the member set" — and this
// walk has two other things it must be able to say: "I stopped after MAX_WALK_ENTRIES entries" and
// "I declined to descend into <path>". Saying either by returning fewer members and nothing else is
// the one behaviour this module's header forbids outright, so both travel back in the result and
// the caller reports them.
//
// THE CYCLE ARM IS A REPORTED EVENT, NOT A SILENT RETURN (D-36, closing WR-04, AMENDING D-29).
// D-29 gave this walk a correct cycle ANSWER and left it with no cycle VOICE: it stopped descending
// and said nothing — no name, no count, no verification line. That is the same silent-disappearance
// shape the header above rejects twice in its own words ("the installer must not be the one place a
// file disappears silently"; "a member it cannot see is a member it cannot refuse by name"). So the
// arm now records the relative path it declined to descend into, and the caller names it.
//
// THE SCOPING IS RECORDED HONESTLY, BECAUSE OVER-CLAIMING IT WOULD BE THE SAME DISHONESTY IN THE
// OTHER DIRECTION. Both walk sites decline the SAME set on a cycle, so this is NOT a case of the
// installer being blind to a member the authority sees, and install/uninstall stay symmetric
// because they share this one derivation (D-28). It is therefore strictly WEAKER than CR-03, which
// was a real asymmetry with a reproduced install-without-reversal. It is closed as an HONESTY fix —
// the module must not be the one place a file disappears without a name — not as a reproduced
// divergence.
//
// `UNKNOWN - verify`: whether Claude Code actually LOADS the adapter paths reachable only through a
// symlink cycle under `.claude/agents`. If it does, a silently dropped cycle member is a member the
// platform sees and every guard does not; if it does not, this remains an honesty fix and nothing
// more. The premise is recorded as pending rather than asserted, because the fix does not depend on
// it and asserting an unverified platform behaviour is the fabrication CLAUDE.md forbids.

// The work bound's overflow marker: the bound that was exceeded and the relative directory the walk
// had reached when it tripped (`""` = the adapter root itself).
export interface NestedWalkOverflow {
  limit: number;
  at: string;
}

// What the nested walk found, and what it could not do. `files` is the member set — unchanged in
// meaning: sorted, forward-slash relative paths. `cycles` names every directory the walk declined
// to descend into because it repeats on the current recursion path. `unreadable` names every
// directory the walk COULD NOT READ — a read FAILURE, never an empty directory (`""` = the adapter
// root itself), sorted like `cycles`. `overflow` is non-null when the walk hit the MAX_WALK_ENTRIES
// work bound.
//
// CALLERS MUST REPORT ALL THREE FAILURE CHANNELS — `cycles`, `unreadable` AND `overflow`. Leaving
// ANY of them unreported reinstates the silent drop this module exists to prevent, and the argument
// is identical for each: a subtree the walk did not examine holds members that were neither
// installed nor refused by name, so a run that says nothing about it is claiming a completion it
// did not perform. `unreadable` is the newest of the three and was added because it was the one
// missing (D-41, CR-02) — the walk had the condition and no channel to say it in.
export interface NestedWalkResult {
  files: string[];
  cycles: string[];
  unreadable: string[];
  overflow: NestedWalkOverflow | null;
}

export function srcNestedAdapterFiles(srcRoot: string): NestedWalkResult {
  const root = join(srcRoot, ".claude", "agents");
  const files: string[] = [];
  const cycles: string[] = [];
  const unreadable: string[] = [];
  // ONE tally for the WHOLE walk, deliberately NOT per path. The contrast with `ancestors` below —
  // which is per path by contract — is the exact distinction whose absence produced both defects
  // in this walk's history (D-35), so the two live in different variables with different lifetimes
  // and neither is allowed to answer the other's question.
  const budget: { examined: number; overflow: NestedWalkOverflow | null } = {
    examined: 0,
    overflow: null,
  };
  const walk = (base: string, ancestors: readonly string[]): void => {
    if (budget.overflow !== null) return;
    const here = join(root, base);
    let real: string;
    try {
      real = realpathSync(here);
    } catch {
      // COULD NOT RESOLVE A REAL PATH HERE — NAMED, NOT SWALLOWED (D-41, CR-02). Without a real
      // path there is no cycle answer for this subtree, so the walk cannot descend safely and stops.
      // Stopping is correct; stopping WITHOUT SAYING SO is the silent disappearance this module's
      // header forbids. `base` is the relative path reached (`""` at the root call).
      unreadable.push(base);
      return;
    }
    if (ancestors.includes(real)) {
      // Cycle on THIS path — stop descending, and NAME the path declined (D-36). Reported rather
      // than thrown: this side's documented floor is report-not-throw so the installer finishes its
      // other classes. `base` is never "" here, because the root call starts with no ancestors.
      cycles.push(base);
      return;
    }
    const nextAncestors = [...ancestors, real];
    let names: string[];
    try {
      names = readdirSync(here);
    } catch {
      // COULD NOT ENUMERATE THIS DIRECTORY — NAMED, NOT SWALLOWED (D-41, CR-02). This is the arm
      // the reproduction landed on: a mode-000 nested directory made the walk return an empty
      // member set and the installer claim a completion. It is a READ FAILURE and it is recorded as
      // one; a readable directory that is genuinely EMPTY reaches the loop below, contributes no
      // member and records nothing, which is the distinction the caller's remedy turns on.
      unreadable.push(base);
      return;
    }
    for (const name of names) {
      // Count the entry BEFORE deciding whether to descend into it or collect it, so the bound
      // limits WORK directly and is independent of the DAG's shape. Exact integer comparison at the
      // named constant: the 10000th entry examined is still under the bound and the 10001st trips
      // it, so the threshold cannot be crossed by an off-by-one or by a rounding of any kind.
      budget.examined += 1;
      if (budget.examined > MAX_WALK_ENTRIES) {
        budget.overflow = { limit: MAX_WALK_ENTRIES, at: base };
        return;
      }
      const rel = base ? `${base}/${name}` : name;
      const full = join(here, name);
      if (isDirFollowing(full)) {
        walk(rel, nextAncestors);
        if (budget.overflow !== null) return;
      } else if (name.endsWith(".md") && rel.includes("/") && isFileFollowing(full)) files.push(rel);
    }
  };
  walk("", []);
  return {
    files: files.sort(),
    cycles: cycles.sort(),
    unreadable: unreadable.sort(),
    overflow: budget.overflow,
  };
}

// ---------------------------------------------------------------------------
// srcHostSubagentFiles — the committed role sub-agent set of one host other than Claude Code (plan 47-07,
// D-20, HOST-01).
//
// THE ONE LISTER. scripts/generate-role-adapters.ts writes, for every registry row other than `claude`, one
// role sub-agent file per adapter under the row's `subagents.adapterDir`. This answers "which of those files
// does this tree carry", for scripts/adapters-freshness.ts (both sides of its comparison) and for any later
// reader. It lists files named `grugops-*` in the host's own file form and nothing else, so a user's own agent
// file in the same directory (`.github/agents/my-own.agent.md`) is never a member. The row's `launchAgent` is
// never a member either: it is the Orchestrator's launch file, written by the host-entries generator.
//
// THE FILE FORMS are the ones scripts/host-subagents.ts SUBAGENT_SHAPES writes. install/ imports nothing from
// scripts/, so they are restated here; scripts/adapters-freshness.test.ts holds this lister equal to the
// renderer's own paths (subagentFileRel) over a regenerated tree, so the two cannot come apart unseen.
//
// THE CONTRACT IS srcAdapterFiles's. Sorted POSIX paths relative to srcRoot (`.pi/agents/grugops-ba-pm.md`).
// `[]` when the directory is absent; `null` when it exists but cannot be read, because an unreadable set is
// not an empty one. File-ness and directory-ness are statSync's (isFileFollowing, isDirFollowing), as above.
// A host id that is not a registry row other than `claude` throws: that is a caller defect, not a tree state.
// Exported for install.ts retireStaleHostSubagents (plan 47-28): a retired role of a `folder` host leaves its folder,
// which install removes when it is empty.
export const HOST_SUBAGENT_FORMS: Readonly<Record<string, { readonly ext: string; readonly folder: boolean }>> = {
  codex: { ext: ".toml", folder: false },
  antigravity: { ext: "agent.md", folder: true },
  opencode: { ext: ".md", folder: false },
  copilot: { ext: ".agent.md", folder: false },
  pi: { ext: ".md", folder: false },
};

export function srcHostSubagentFiles(srcRoot: string, hostId: string): string[] | null {
  const row = HOST_TOOLS.find((h) => h.id === hostId);
  const form = HOST_SUBAGENT_FORMS[hostId];
  if (row === undefined || hostId === "claude" || form === undefined) {
    throw new Error(`srcHostSubagentFiles: "${hostId}" is not a registry host other than claude (install/host-tools.ts HOST_TOOLS)`);
  }
  const dir = row.subagents.adapterDir;
  const root = join(srcRoot, ...dir.split("/").filter((seg) => seg !== ""));
  if (!existsSync(root)) return [];
  let names: string[];
  try {
    names = readdirSync(root);
  } catch {
    return null;
  }
  const out: string[] = [];
  for (const name of names) {
    if (!name.startsWith("grugops-")) continue;
    if (form.folder) {
      if (isDirFollowing(join(root, name)) && isFileFollowing(join(root, name, form.ext))) out.push(`${dir}${name}/${form.ext}`);
    } else if (name.endsWith(form.ext) && isFileFollowing(join(root, name))) {
      out.push(`${dir}${name}`);
    }
  }
  return out.filter((rel) => rel !== row.launchAgent).sort();
}

// ---------------------------------------------------------------------------
// SHIPPED_DOCS_ROOTS / CHECKOUT_ONLY_DOCS / shippedDocs — which user docs ship (phase 43, D-11, D-27).
//
// This is the one declaration of the shipped user docs. Three readers take it: the public-docs
// corpus (its `docs` part, scripts/check-public-docs-vocabulary.ts), which puts every shipped page
// inside both claim gates; the installer, which copies the same pages into the kit home (plan
// 43-06); and the story gate's link check (plan 43-03). None of them keeps a second list. A page
// written under docs/ joins all three by existing, unless its path is listed below as checkout-only.
//
// The rule: every `.md` file under each root in SHIPPED_DOCS_ROOTS, at any depth, minus each path
// that equals a file entry of CHECKOUT_ONLY_DOCS or sits under one of its directory entries
// (directory entries end in `/`). install/ imports nothing from scripts/; scripts/ may import this.
//
// The contract copies srcSkillNames: sorted POSIX relative paths (`docs/faq.md`), `null` when a root
// cannot be read, `[]` when every root was read and holds no shipped page. Two more cases return
// null, because a partial list would ship or scan fewer pages with no word said: a directory below a
// root that cannot be read, and a walk that examines more than MAX_WALK_ENTRIES entries. File-ness
// and directory-ness are statSync's (isFileFollowing, isDirFollowing), so a symlinked page is a page.
// A directory that repeats on the current path (a symlink cycle) is not descended into again; the
// pages under it are already reached once on that path.
// ---------------------------------------------------------------------------

// The source roots the rule walks. Plan 43-06 copies each into the kit home under the same name.
export const SHIPPED_DOCS_ROOTS: readonly string[] = ["docs", "examples"];

// The docs that stay in the checkout and never ship, each with its reason. A directory entry ends
// in `/`. Every entry must name a path that exists (install/installer-kit-home.test.ts asserts it on
// the live tree), so a stale entry is red rather than a silent no-op.
export const CHECKOUT_ONLY_DOCS: readonly { readonly path: string; readonly why: string }[] = [
  {
    path: "docs/audit/",
    why: "audit records (the claim registry, the disposition register, the safety-surface list); they record what was decided, they do not explain the kit to a user",
  },
  {
    path: "docs/design/",
    why: "design records written while building the kit; they are maintainer history, not user docs",
  },
  {
    path: "docs/initial/",
    why: "the frozen original specification and brand inputs; kept as a record and never edited, so its text does not describe the kit as it ships",
  },
  {
    path: "docs/dogfood-human-runbook.md",
    why: "a maintainer runbook for dogfooding this repository; a user of the installed kit has no use for it",
  },
  {
    path: "docs/pre-v3-state-layout.md",
    why: "migration history kept in the checkout; it describes a state layout the kit no longer writes",
  },
];

function isCheckoutOnlyDoc(rel: string): boolean {
  return CHECKOUT_ONLY_DOCS.some((e) => (e.path.endsWith("/") ? rel.startsWith(e.path) : rel === e.path));
}

export function shippedDocs(srcRoot: string): string[] | null {
  const found: string[] = [];
  let examined = 0;
  // Returns false when the walk must give up (an unreadable directory or the work bound), so the
  // caller returns null and never a partial list.
  const walk = (rel: string, ancestors: readonly string[]): boolean => {
    const here = join(srcRoot, ...rel.split("/"));
    let real: string;
    let names: string[];
    try {
      real = realpathSync(here);
      names = readdirSync(here);
    } catch {
      return false;
    }
    if (ancestors.includes(real)) return true;
    const next = [...ancestors, real];
    for (const name of names) {
      examined += 1;
      if (examined > MAX_WALK_ENTRIES) return false;
      const childRel = `${rel}/${name}`;
      const full = join(here, name);
      if (isDirFollowing(full)) {
        // A checkout-only directory is not walked at all: nothing under it ships, so its contents
        // neither count against the bound nor fail the walk.
        if (isCheckoutOnlyDoc(`${childRel}/`)) continue;
        if (!walk(childRel, next)) return false;
      } else if (name.endsWith(".md") && isFileFollowing(full) && !isCheckoutOnlyDoc(childRel)) {
        found.push(childRel);
      }
    }
    return true;
  };
  for (const root of SHIPPED_DOCS_ROOTS) {
    if (!walk(root, [])) return null;
  }
  return found.sort();
}

// kitNameCollisions — the kit destinations that name ONE file on a case-insensitive or a
// Unicode-normalisation-insensitive filesystem (red-team B2 of plan 33.1-31, D-32).
//
// The kit source may sit on a case-sensitive volume and carry two names that differ only by case
// (`.claude/skills/GRUGOPS-GATE` beside `.claude/skills/grugops-gate`), or only by Unicode
// normalisation (an NFC and an NFD spelling of one name). On the macOS and Windows defaults the
// target folds both to one directory entry, so the second write lands on the first file: one
// destination with two contents, and a kit record holding two entries for one file, one of which
// can never hold. Whether the TARGET folds is not asked (a probe would have to create files there);
// any two such names are refused on every target, which costs nothing for a kit whose names are
// plain lowercase ASCII.
//
// PURE, PER COMPONENT. `rels` are target-relative, forward-slash destination paths. Every prefix of
// every path (each parent directory and the path itself) is folded: NFC, then upper case, then lower
// case, then NFC again (upper-then-lower also folds the characters whose lower case alone does not,
// such as the German sharp s; folding more names together only refuses more). Two DIFFERENT raw
// prefixes that fold to the same text are a pair, named at the shortest prefix where they meet; the
// same destination listed twice is a pair too. Each pair is [the first spelling seen, the other],
// once, in the order met.
export function kitNameCollisions(rels: readonly string[]): Array<readonly [string, string]> {
  const fold = (name: string): string => name.normalize("NFC").toUpperCase().toLowerCase().normalize("NFC");
  const firstSpelling = new Map<string, string>();
  const seenFull = new Set<string>();
  const pairs: Array<readonly [string, string]> = [];
  const said = new Set<string>();
  const add = (a: string, b: string): void => {
    const key = `${a}\u0000${b}`;
    if (said.has(key)) return;
    said.add(key);
    pairs.push([a, b]);
  };
  for (const rel of rels) {
    if (seenFull.has(rel)) {
      add(rel, rel);
      continue;
    }
    seenFull.add(rel);
    const parts = rel.split("/");
    for (let k = 1; k <= parts.length; k++) {
      const raw = parts.slice(0, k).join("/");
      const folded = parts.slice(0, k).map(fold).join("/");
      const first = firstSpelling.get(folded);
      if (first === undefined) {
        firstSpelling.set(folded, raw);
      } else if (first !== raw) {
        add(first, raw);
        break; // named where the two meet; the longer prefixes below it are the same collision
      }
    }
  }
  return pairs;
}
