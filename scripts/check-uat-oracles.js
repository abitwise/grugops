// check-uat-oracles.ts — Phase 19 Tier-1 deterministic auto-UAT oracles (UAT-AUTO-01/03/05).
//
// The honest, no-LLM half of the auto-UAT harness: two fail-red, never-fabricate oracles that
// resolve the DETERMINISTIC portions of the deferred live-runtime UATs with pure greps and an
// on-disk substrate replay — no agent grading its own homework (Constraint #6).
//
//   oracleWr05Wording (B3 / UAT-AUTO-01) — asserts the three WR-05 closure beats (Phase 8 dropped /
//                       Phase 10 guard_wr05 / Phase 11 re-verified GREEN) are present in ALL FOUR
//                       .planning tracking docs. Fails red if any beat is missing in any file, and
//                       fails red (CR-01) if any scan file is absent.
//   A2 (UAT-AUTO-02) retired by 33.1 D-28 with the prod-deploy probe; see 33-FLIP-MANIFEST rows F9, F26, F56, F62
//   oracleDualPathEquivalence (A3 / UAT-AUTO-03, DOGF-01) — replays ONE seeded decomposition two ways
//                       (parallel-spawn simulation vs sequential drain) in hermetic temp roots, driving
//                       the committed claim.js/context-io.js, then asserts the two paths converge on the
//                       SAME on-disk admitted-note set (via the single-source dual-path-equivalence
//                       comparator), the SAME done/ artifact, and the SAME frozen verdict string. This
//                       REPLACES the former structural-grep oracleParity: real substrate convergence,
//                       not a doc-shape grep. The seeded note is an UNSTAMPED `claim` carrying a
//                       frozen run id in `refs` — see the block above equivDoWork for why plan 31-09
//                       retired the synthetic §14-gate stamp it used to wear. No live
//                       gate/emitVerdict/admit call; deterministic and no-LLM.
//
// This module is STANDALONE — its own run-all block + exit tail (mirroring the catalog-freshness.ts
// standalone-not-folded precedent, D-07). It is wired as its own lane AND its two oracle functions
// are EXPORTED so the foundation-guards aggregator (Plan 03 / UAT-AUTO-05) can import and invoke them
// and inherit their fail signal. The run-all block is guarded by an `import.meta`-vs-argv entry check
// so a direct `node scripts/check-uat-oracles.js` runs both and exits 0/1, while importing the
// module for its functions does NOT double-run the exit tail.
//
// Read-only against the repo: the A3 replay writes only inside hermetic temp roots. Node stdlib
// ONLY — node:fs + node:path + node:os. Zero npm deps.
//
// Findings are written to stdout in CLEAR PROFESSIONAL VOICE (CLAUDE.md hard rule — this is a
// quality/safety/trace surface, never caveman voice).
//
//   node scripts/check-uat-oracles.js
// Exit 0 = both oracles GREEN (ALL CHECKS PASSED); exit 1 = at least one FAIL.
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, readdirSync, rmSync, } from "node:fs";
import { join } from "node:path";
import { isEntrypoint } from "./is-entry.js";
import { tmpdir } from "node:os";
// Substrate primitives (committed .js twins) + the single-source equivalence comparator. The Tier-1
// oracleDualPathEquivalence drives these directly to replay one seed two ways on disk (DOGF-01).
import { appendNote } from "./context-io.js";
import { claimPending, completeTask, renderNowRunning } from "./claim.js";
import { projectTaskState, assertEquivalent } from "./dual-path-equivalence.js";
// (Plan 34-06, D-11) The one registry of supported host tools. This is a DELIBERATE scripts→install
// import edge (34-RESEARCH.md assumption A5): install/ still imports nothing from scripts/ (33.1
// D-18/D-28), and install/host-tools.ts is pure data with no imports of its own, so the edge pulls
// in no installer code. The asymmetric dispatch-table rows below are built from it, so a host added
// to the registry is checked here without anyone remembering to add it.
import { HOST_TOOLS } from "../install/host-tools.js";
// CHECK_ROOT override is load-bearing: the Vitest harness plants violations into a hermetic mirror
// dir and points CHECK_ROOT at it, then spawns the committed .js against that mirror. When unset,
// resolve every path against the script-relative repo root (cwd does not matter).
const ROOT = process.env.CHECK_ROOT
    ? process.env.CHECK_ROOT
    : join(import.meta.dirname, "..");
const abs = (rel) => join(ROOT, rel);
const fileExists = (rel) => existsSync(abs(rel));
const readText = (rel) => readFileSync(abs(rel), "utf8");
let FAILS = 0;
const pass = (m) => {
    process.stdout.write(`  PASS  ${m}\n`);
};
const fail = (m) => {
    process.stdout.write(`  FAIL  ${m}\n`);
    FAILS += 1;
};
// Exported accessor so an importing aggregator can read the accumulated fail count after invoking
// the oracles (Plan 03 / UAT-AUTO-05). Each oracle increments the shared FAILS on a defect, so an
// importer that calls both then reads this value inherits the fail signal.
export const uatOracleFails = () => FAILS;
// grep -rnE over an explicit file list: return the `path:lineno:line` hits (1-based line numbers,
// mirroring `grep -n`). Missing files are silently skipped here — callers must do their own CR-01
// missing-file fail-red FIRST (see each oracle below).
function grepFiles(files, re) {
    const hits = [];
    for (const rel of files) {
        if (!fileExists(rel))
            continue;
        const lines = readText(rel).split("\n");
        for (let i = 0; i < lines.length; i++) {
            if (re.test(lines[i]))
                hits.push(`${rel}:${i + 1}:${lines[i]}`);
        }
    }
    return hits;
}
// ---------------------------------------------------------------------------
// oracleWr05Wording (B3 / UAT-AUTO-01) — WR-05 closure-beat consistency across the four tracking docs.
//
// The four .planning docs each narrate the WR-05 spawn-grant retirement. The CONTEXT summary slug
// "dropped P8 → guarded P10 → re-verified P11" appears VERBATIM in NONE of them — a naive exact-string
// grep would false-fail correct docs. Instead assert the three SEMANTIC beats per file with tolerant
// per-beat regexes (each beat = the action token + its phase, present on the same line). Every file
// must carry every beat; a missing file fails red (CR-01).
// ---------------------------------------------------------------------------
// CANDIDATE STRANGENESS FINDING — RECORDED HERE, DELIBERATELY NOT SETTLED HERE (Phase 28 / D-07
// category 5, raised while fixing the D-20 hang at these same lines).
//
// This oracle asserts that four `.planning/` documents narrate a "dropped P8 -> guarded P10 ->
// re-verified P11" story from two milestones ago, in a repository that ARCHIVES `.planning/` at
// milestone close. Whether it is still load-bearing is an open question, and it is a real one.
//
// It is NOT answered by the D-20 bug fix. Retiring an oracle inside a bug fix is the silent
// retirement Phase 28 exists to prevent, so this is written down at its file and line and routed
// to the disposition register (plan 28-06) to be dispositioned in the open, with a reason, like
// every other finding. Do not act on this note without that disposition.
//
//   Finding site: scripts/check-uat-oracles.ts:110-134 (WR05_SCAN + WR05_BEATS) and the
//                 oracleWr05Wording entry point below.
//   Category:     5 (strangeness — text with no remaining reader).
//   Owner:        plan 28-06 (the disposition register).
const WR05_SCAN = [
    ".planning/PROJECT.md",
    ".planning/STATE.md",
    ".planning/v1.2-SDLC-COVERAGE-AUDIT.md",
    ".planning/RETROSPECTIVE.md",
];
// WR05_MAX_LINE_BYTES — the per-line WORK bound for this oracle's input (Phase 28 / D-20 item 3).
//
// WHY A BOUND IS NEEDED EVEN THOUGH THE REGEXES ARE NOW ANCHORED. `WR05_SCAN` above is a
// hand-listed set of `.planning/` documents, and one of them — `.planning/STATE.md` — is an
// agent-written narrative that the GSD workflow APPENDS TO ON EVERY STATE UPDATE. Its content is
// therefore unbounded and not authored by anyone who is thinking about this gate. Anchoring makes
// the per-line predicate LINEAR in line length; it does not stop the oracle from reading
// arbitrarily large prose. The two mechanisms answer different questions and are deliberately kept
// separate: the anchor answers "how expensive is one match attempt?", the bound answers "how much
// input will this gate agree to look at at all?".
//
// WHY IT REFUSES RATHER THAN TRUNCATES. This oracle runs inside scripts/check-foundation-guards.js
// in CI, and check-foundation-guards.test.ts spawns that aggregator 112 times. A gate that does not
// terminate promptly HANGS rather than FAILS, and a hung gate is not a red gate — it is a gate with
// no verdict at all, which in practice gets marked flaky and skipped. So the bound exists to convert
// an unbounded cost into a loud, NAMED refusal (the same rationale kit-model.ts:150-170 records for
// MAX_WALK_ENTRIES). Silently skipping the over-long line would be a truncated scan, and a truncated
// scan passes every downstream check exactly the way a vacuous one does.
//
// FLOOR: REPORT, NEVER THROW. kit-model.ts is a library and throws; this file is a GATE and must
// report through fail() — the same throw-versus-report split documented at kit-model.ts:744-753.
//
// EXACT INTEGER COMPARISON AT THE NAMED CONSTANT. A line of exactly WR05_MAX_LINE_BYTES is still
// under the bound and a line of WR05_MAX_LINE_BYTES+1 trips it, so the threshold cannot be crossed
// by an off-by-one. Measured in UTF-8 BYTES, which is always >= the UTF-16 code-unit count the regex
// engine actually walks, so bounding bytes is a valid ceiling on the match work.
//
// VALUE. Measured 2026-08-11 at HEAD: the longest line in any WR05_SCAN file is 7,994 bytes
// (.planning/STATE.md); PROJECT.md peaks at 6,651. 262,144 (256 KiB) leaves ~32x headroom over the
// real tree while still refusing the 527 KB line that produced the original non-termination. A
// single 256 KiB line in a planning markdown document is unambiguously pathological.
//
// THIS IS NOT A DERIVATION OF WR05_SCAN. Deriving WR05_SCAN's MEMBERSHIP is explicitly out of scope
// (Phase 28 deferred item). This constant bounds the oracle's INPUT SIZE and says nothing about
// which files are in the set — a later reader must not mistake the one for the other.
export const WR05_MAX_LINE_BYTES = 262144;
// Per-beat tolerant regexes. Each requires BOTH the action token AND its phase on the SAME line
// (line-anchored lookaheads), case-insensitive, accommodating the differing prose across the four
// files (e.g. STATE.md's `guard_wr05` is followed by `(scripts/check-foundation-guards.sh)` before
// `in Phase 10`, so the beat2 regex must not require token adjacency).
//
// ANCHORED — Phase 28 / D-20 item 1. Each regex was previously a bare sequence of zero-width
// lookaheads with NO consuming atom, so a failed match was retried at every start position and each
// retry re-scanned the rest of the line: cost quadratic in line length. Measured on this box
// (node v24.12.0, darwin) against the committed .js with one synthetic non-matching line in
// .planning/STATE.md: 32 KiB -> 1.97 s, 64 KiB -> 6.29 s, 128 KiB -> 23.62 s, 256 KiB -> 92.58 s,
// and the 527 KB line found in the wild never returned at all.
//
// The repair is `^` plus a consuming `[\s\S]`, matching the anchoring shape already used at the
// ASYM_ROWS regexes below (`/^\|\s*\*\*Codex CLI\*\*/`). `^` (no `m` flag; grepFiles has already
// split on newlines, so the subject IS one line) means exactly one start position is attempted.
// `[\s\S]` is the consuming atom, so the linearity does not depend on any engine start-anchor
// optimisation. `[\s\S]` rather than `.` deliberately: `.` excludes \r and the Unicode line
// separators, which would change the verdict on a CRLF-terminated line.
//
// THE VERDICT IS UNCHANGED, AND THAT WAS MEASURED NOT REASONED. Both lookaheads still start their
// `.*` at position 0, so "this line carries the action token AND its phase, anywhere, in any order,
// case-insensitively" means exactly what it meant before; `[\s\S]` can only fail on an empty line,
// which could never satisfy a lookahead anyway. Proof of preservation is a byte-comparison of this
// gate's FULL output over the real tree before and after the change (empty diff), not a reading of
// the regexes.
//
// THE CLASS IS CLOSED BY MEASUREMENT. Scanning every regex literal in every .ts file under scripts/
// for a body consisting of nothing but lookaround groups found FOUR, not the three assumed: these
// three, plus `/(?=^---\nid:)/m` at compactor.test.ts:1704. That fourth one is SANCTIONED and named
// in WR05_SOLE_SANCTIONED_PURE_LOOKAHEAD in this file's test: it is a String.split() separator,
// where zero-width is the whole point (a consuming atom would eat the delimiter), it carries `^`
// inside the lookahead so a non-line-start position fails in O(1), and its subject is a bounded
// test fixture. check-uat-oracles.test.ts asserts these three are no longer in the class and that
// the sanctioned split separator is the only member left.
export const WR05_BEATS = [
    {
        label: "beat1: spawn grant dropped in Phase 8",
        re: /^(?=.*\bdropped\b)(?=.*\bPhase[ -]?8\b)[\s\S]/i,
    },
    {
        label: "beat2: guarded by guard_wr05 in Phase 10",
        re: /^(?=.*guard_wr05)(?=.*\bPhase[ -]?10\b)[\s\S]/i,
    },
    {
        label: "beat3: re-verified GREEN after Phase 11",
        re: /^(?=.*re-verified GREEN)(?=.*\bPhase[ -]?11\b)[\s\S]/i,
    },
];
// The WR05_MAX_LINE_BYTES enforcement pass (D-20 item 3). Runs ONCE over the scan set, BEFORE any
// beat regex touches any line, and returns one refusal message per over-long line. Running it up
// front rather than inside grepFiles is deliberate on both counts: grepFiles is called once per
// beat, so enforcing there would report the same line three times, and — more importantly — the
// point of the bound is that the oversized line is never fed to a regex at all.
function wr05LineBoundRefusals(files) {
    const refusals = [];
    for (const rel of files) {
        if (!fileExists(rel))
            continue; // CR-01 already fail-reds a missing file, ahead of this pass
        const lines = readText(rel).split("\n");
        for (let i = 0; i < lines.length; i++) {
            const bytes = Buffer.byteLength(lines[i], "utf8");
            if (bytes > WR05_MAX_LINE_BYTES) {
                refusals.push(`${rel}:${i + 1} is ${bytes} bytes long, over WR05_MAX_LINE_BYTES=${WR05_MAX_LINE_BYTES} — ` +
                    `refusing to scan this file for the WR-05 closure beats. This oracle reads agent-written ` +
                    `.planning/ prose that grows without a ceiling, and an unbounded line makes the gate hang ` +
                    `instead of fail. Skipping just this line would be a silent truncation, and a truncated ` +
                    `scan passes every downstream check, so the whole beat scan is refused by name instead. ` +
                    `Shorten the offending line (it is almost certainly a writer defect, not real prose).`);
            }
        }
    }
    return refusals;
}
// Phase 23 asymmetry assertion (D-19 / Pitfall 3) — after the WR-05 flip the per-host tables in
// adapters.md + README.md are ASYMMETRIC: only the spawning host's row (the registry row whose
// `dispatch` is `spawn`, Claude Code) carries the coordinator-spawn language. A bulk find-replace
// that lets another host's row grow coordinator wording is the drift bug this assertion catches.
// Explicit scan list (never a repo-wide grep).
//
// Phase 47 D-30 (plan 47-08): every other host row now states that host's native sub-agent path. It
// MUST name the host's own sub-agent tool (the registry's `subagents.tool`) in backticks, MUST name
// the role-switch fallback (D-24), MUST carry `UNKNOWN - verify` or `verified live on <date>` (D-26),
// and MUST NOT carry coordinator or parallel wording. The three WR-05 closure beats are unchanged.
//
// Plan 43-10 (D-10): the kit README's dispatch table (C-28-028) moved to docs/usage.md, which also
// holds the start table (one bold row per host, launch commands, no dispatch wording). Only a table
// whose header row names a dispatch column is read here; see `dispatchTableLines`.
export const ASYM_TABLE_FILES = [
    "agent-factory/packaging/adapters.md",
    "docs/usage.md",
];
// The lines of the per-host DISPATCH table(s) in one document. A table is a run of consecutive lines
// that start with `|`, and its header is the run's first line; a dispatch table is one whose header
// names a dispatch column (`Role dispatch`, `Dispatch mode`). Every other line is dropped, so a second
// per-host table in the same document — docs/usage.md's start table, which has one bold row per host
// and no dispatch wording — is neither counted nor read as a dispatch row. A document whose dispatch
// table lost that column yields no rows, and the loop below then fails "found 0 table row(s)" by name.
export function dispatchTableLines(text) {
    const out = [];
    let block = [];
    const flush = () => {
        if (block.length > 0 && /\bdispatch\b/i.test(block[0]))
            out.push(...block);
        block = [];
    };
    for (const line of text.split(/\r?\n/)) {
        if (line.startsWith("|"))
            block.push(line);
        else
            flush();
    }
    flush();
    return out;
}
// Escape every regex metacharacter in a registry display name, so a name carrying `.`, `+` or `(`
// is matched literally and can never widen the row pattern.
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// A per-host table row is a markdown table line whose first cell names the host (bold). Match the
// row by its leading bold host name so the scan is anchored to the table, not arbitrary prose.
//
// (Plan 34-06, D-11) DERIVED FROM THE REGISTRY, never hand-typed. Each row's label is the registry
// row's display `name`, and `spawn` comes from the registry row's `dispatch`, so the one spawning host
// is looked up rather than spelled here. A host added to install/host-tools.ts is checked in both
// tables by that change alone, and a table that lacks its row fails red by name.
//
// (Plan 47-08, D-30) `tool` comes from the registry row's `subagents.tool`: the host's own sub-agent
// tool (`Agent` on Claude Code, `spawn_agent` on Codex CLI, and so on). `dispatch` keeps its meaning
// (the Claude Code coordinator), so `spawn` still picks the one coordinator row; every other row is
// held to name its own `tool` in backticks.
export const ASYM_ROWS = HOST_TOOLS.map((t) => ({
    label: t.name,
    rowRe: new RegExp(`^\\|\\s*\\*\\*${escapeRegExp(t.name)}\\*\\*`),
    spawn: t.dispatch === "spawn",
    tool: t.subagents.tool,
}));
// Spawn/coordinator wording that MUST appear in the CC row.
//
// WR-01 broadened: the prohibited set is the CONCEPT of parallel/coordinator dispatch, not three
// exact phrasings. A drifted non-CC row advertising "parallel role dispatch", "fan-out agents",
// "concurrent sub-agents", or "runs roles in parallel" previously passed both directions (it tripped
// neither the old three-phrase ASYM_SPAWN_WORDING nor lost its "Sequential role-load" no-spawn
// wording). The broadened alternation catches the concept tokens.
//
// The bare `spawn` token is matched only when NOT immediately preceded by "no " (the `(?<!no )`
// lookbehind, supported on the Node 22+ floor), so "Sequential role-load — no spawn" does NOT count
// as spawn wording. `coordinator`, `parallel`, `concurren(t)`, and `fan-out` are flat tokens.
const ASYM_SPAWN_WORDING = /coordinator|parallel|concurren|fan-?out|dispatch[^|]*agent|(?<!no )\bspawn/i;
// The coordinator wording that MUST NOT appear in a non-CC row: ASYM_SPAWN_WORDING minus the bare
// `spawn` alternative.
//
// (Phase 47 D-30, plan 47-08) Why the bare `spawn` token left the refused set: every non-CC row now
// says the host runs grugops role sub-agents through its own tool, and a row may legitimately say
// that host spawns them. What stays refused is the coordinator concept (`coordinator`, `parallel`,
// `concurren(t)`, `fan-out`, `dispatch ... agent`): only Claude Code has the coordinator adapter,
// and OpenCode and Pi running sub-agents in the background is no claim about parallel work.
const ASYM_COORDINATOR_WORDING = /coordinator|parallel|concurren|fan-?out|dispatch[^|]*agent/i;
// The role-switch fallback every non-CC row MUST carry (D-24: the sequential role switch stays the
// fallback where sub-agents are off).
const ASYM_FALLBACK_WORDING = /role switch|Sequential role-load/i;
// The live-run status every non-CC row MUST carry (D-26): `UNKNOWN - verify` until a named human runs
// the host's sub-agent path live, then `verified live on <date>` (plan 47-18 writes that phrase only
// for a host a named human ran live).
const ASYM_LIVE_STATUS = /`UNKNOWN - verify`|verified live on \d{4}-\d{2}-\d{2}/;
export function oracleWr05Wording() {
    process.stdout.write("\n[oracleWr05Wording] WR-05 closure beats + the asymmetric per-host table flip (B3 / UAT-AUTO-01, D-19)\n");
    // CR-01 missing-file fail-red: a scan file that is absent must fail red NAMING the file, never
    // vacuous-PASS. Done FIRST so a missing input can never read as "every file carries every beat".
    let missing = false;
    for (const f of [...WR05_SCAN, ...ASYM_TABLE_FILES]) {
        if (!fileExists(f)) {
            fail(`${f} missing (required WR-05 tracking/table doc)`);
            missing = true;
        }
    }
    if (missing)
        return;
    // D-20 item 3 input bound. Runs AFTER the CR-01 missing-file fail-red (a missing file must be
    // named as missing, not as unbounded) and BEFORE any beat regex sees any line. A refusal here
    // returns early: continuing would mean running the beat scan over the very input the bound just
    // declined, and reporting a beat verdict derived from input the gate refused to read would be a
    // fabricated verdict.
    const boundRefusals = wr05LineBoundRefusals(WR05_SCAN);
    if (boundRefusals.length > 0) {
        for (const r of boundRefusals)
            fail(r);
        return;
    }
    let beatFail = "";
    for (const beat of WR05_BEATS) {
        // grepFiles returns a hit per file that carries the beat on some line. The beat passes only when
        // EVERY scan file carries it (hit count == file count). Name the files that are missing the beat.
        const hits = grepFiles(WR05_SCAN, beat.re);
        const filesWithBeat = new Set(hits.map((h) => h.split(":")[0]));
        if (filesWithBeat.size !== WR05_SCAN.length) {
            const absent = WR05_SCAN.filter((f) => !filesWithBeat.has(f));
            beatFail += `\n  ${beat.label} — missing in: ${absent.join(", ")}`;
        }
    }
    // Asymmetry assertion (D-19 / Pitfall 3): scan each per-host table row in adapters.md + usage.md.
    // The spawning host's row MUST carry the spawn/coordinator wording. Every other host row MUST name
    // its own sub-agent tool, the role-switch fallback and its live-run status, and MUST NOT carry
    // coordinator wording (Phase 47 D-30). Fail naming the row + file.
    //
    // `rowsChecked` counts the rows actually validated (one per host per table on a clean tree). It is
    // printed in the PASS line so a reader, and check-uat-oracles.test.ts, can confirm the check ran
    // over registry-many rows in every table rather than trusting the PASS line's wording.
    let asymFail = "";
    let rowsChecked = 0;
    for (const file of ASYM_TABLE_FILES) {
        const lines = dispatchTableLines(readText(file));
        for (const { label, rowRe, spawn, tool } of ASYM_ROWS) {
            // WR-03: validate EVERY matching row for the tool, not just the first. The real tree carries
            // exactly one row per tool per file (verified 2026-06-21, re-measured 2026-08-12, and from plan
            // 34-06 held to the registry: one bold host-name row per registry host in each file).
            // A SECOND matching row — a drifted legacy/overview table that gained spawn wording on a
            // duplicate row — would be invisible to a first-match `find`; a `filter` over all matches makes
            // it visible. We assert one-per-tool so a duplicate cannot hide, then validate each matching row
            // in its direction.
            //
            // PRESENCE IS TWO-SIDED (28-REVIEW CR-01). This was `if (rows.length === 0) continue;` with the
            // note "README's table omits headers some rows carry; absence is not drift here". That note is
            // false — both files carry every host row — and the `continue` made the asymmetry assertion pass
            // VACUOUSLY on a DELETED row while the PASS line below still stated the flip is asymmetric.
            // Reproduced against the committed .js: removing the Claude Code row from both files left the
            // gate printing a WR-05 PASS line that called the per-host table flip asymmetric, and exiting 0. A
            // PASS line must never state a check that was not performed (check-audit-register.ts:272,
            // check-nul-bytes.ts:397), and every direction of this assertion is satisfied vacuously by an
            // absent row. So zero rows FAILS by name, exactly as the beat scan's own two-sided presence
            // test already does (`filesWithBeat.size !== WR05_SCAN.length`).
            //
            // If a per-file exception is ever genuinely needed, express it as a NAMED exemption pair
            // {file, label, reason} — the shape PUBLIC_DOCS_EXEMPT and DISTRIBUTION_PAIR_EXEMPT already use
            // — never as a silent `continue`.
            const rows = lines.filter((l) => rowRe.test(l));
            if (rows.length !== 1) {
                asymFail +=
                    `\n  ${file}: found ${rows.length} table row(s) for ${label} — expected exactly one. ` +
                        `Zero rows is not "no drift": a deleted row satisfies every direction of this assertion ` +
                        `vacuously, and the PASS line would then state a check that was not performed. More than ` +
                        `one row means a duplicate/legacy row could hide asymmetry drift`;
            }
            if (rows.length === 0)
                continue; // nothing to validate; the refusal above is the finding
            for (const row of rows) {
                rowsChecked += 1;
                if (spawn) {
                    if (!ASYM_SPAWN_WORDING.test(row)) {
                        asymFail += `\n  ${file}: the ${label} row lost the coordinator-spawn wording (the flip must keep it)`;
                    }
                }
                else {
                    if (ASYM_COORDINATOR_WORDING.test(row)) {
                        asymFail += `\n  ${file}: the ${label} row gained spawn/coordinator wording — asymmetry drift (only the spawning host's row holds the coordinator)`;
                    }
                    if (!row.includes(`\`${tool}\``)) {
                        asymFail += `\n  ${file}: the ${label} row does not name its sub-agent tool \`${tool}\` (install/host-tools.ts subagents.tool)`;
                    }
                    if (!ASYM_FALLBACK_WORDING.test(row)) {
                        asymFail += `\n  ${file}: the ${label} row lost its role-switch fallback wording`;
                    }
                    if (!ASYM_LIVE_STATUS.test(row)) {
                        asymFail += `\n  ${file}: the ${label} row carries neither \`UNKNOWN - verify\` nor \`verified live on <date>\` (no live claim without a live run, D-26)`;
                    }
                }
            }
        }
    }
    if (beatFail === "" && asymFail === "") {
        pass(`WR-05 wording: closure beats present in all four tracking docs; the per-host table flip is asymmetric (the spawning host's row holds the coordinator; every other host row names its own sub-agent tool, the role-switch fallback and its live-run status; ${rowsChecked} host rows checked across ${ASYM_TABLE_FILES.length} tables)`);
    }
    else {
        fail(`WR-05 wording-consistency violation:${beatFail}${asymFail}`);
    }
}
// ---------------------------------------------------------------------------
// oracleDualPathEquivalence (A3 / UAT-AUTO-03, DOGF-01) — real on-disk dual-path convergence proof.
//
// REPLACES the former structural-grep oracleParity. Instead of reading a doc's parity table, it drives
// the committed substrate primitives (claim.js + context-io.js) to replay ONE seeded decomposition two
// independent ways against two hermetic mkdtempSync roots:
//   Mode A (parallel-spawn simulation) — claim all up to width at dispatch, doWork in fan-out order,
//                                        then complete every task (interleaved).
//   Mode B (sequential drain)          — claim one at dispatch, doWork, complete, repeat (strict serial).
// Both modes claim through claimPending in the adapter's name and finish through completeTask, the
// shape D-04 and D-05 settle: the Orchestrator claims at dispatch, and the agent runs `done` itself.
// Then it asserts the two final substrates are EQUAL order-independently: the same done/ record set,
// an empty claimed/ and the same header-only now-running.md, the same per-task admitted-note set (via
// the single-source projectTaskState/assertEquivalent — the SAME comparator
// convergence-spine.test.ts uses, so the definitions cannot drift), and the frozen verdict string
// present on both. "verified means verified / degrade never break" becomes a substrate-convergence
// proof, not a doc grep.
//
// 31-09 CORRECTION — THE SEEDED NOTE NO LONGER WEARS A GATE STAMP, AND THIS PARAGRAPH SAYS WHY.
//
// This block used to read: "The seeded decomposition includes >=1 admitted `finding` carrying a
// FROZEN synthetic stamp `verified_by: §14-gate#<fixed-id>` that passes context-io validate()
// structurally via GATE_STAMP_RE (D-03) — deliberately NO live gate: this oracle never calls
// emitVerdict (the sole sanctioned by:§14-gate writer) nor admit (the live-verdict cross-check)."
//
// That fixture WAS the CR-05 bypass in miniature: a note wearing a gate stamp against a substrate
// holding no such verdict. `appendNote` now consults the admission authority for every note it takes
// (plan 31-09), so the seed is refused — correctly.
//
// TWO WAYS TO FIX IT, AND WHY THIS ONE. The stamp could have been made GENUINE by emitting a real
// green verdict here through `emitVerdict`. That was tried and MEASURED, and it broke a different
// bar: `scripts/chrome-lane-bar.test.ts` derives the set of repository sources that invoke the
// verdict carve-out and asserts it has exactly ONE member, because a second author is a second route
// to the machine stamp (D-09, the bar UATX-03 rests on and both verification rounds recorded as
// VERIFIED). Making a Tier-1 oracle a live verdict author would have moved that truth to buy a
// fixture a decoration.
//
// So the seeded note is recorded HONESTLY instead, under an unstamped kind. It is a `claim` with an
// EMPTY `verified_by`, carrying the frozen run id in `refs` as an ordinary reference rather than as a
// stamp. This is what the oracle's own scope always said it was doing — gate and admission LOGIC are
// tested by their own suites (`scripts/context-io.test.ts`,
// `scripts/context-io-writer-set.test.ts`), and this lane proves SUBSTRATE CONVERGENCE. A claim
// converges exactly as a finding does, so nothing this oracle measures is weakened; what is removed
// is a stamp the fixture never earned. This oracle still calls neither `emitVerdict` nor `admit`.
// ---------------------------------------------------------------------------
// Frozen fixture constants. FIXED_ID makes the seeded reference deterministic; FROZEN_VERDICT is a
// fixture BODY string (it happens to equal context-io's green marker) and NOT a gate-authored note.
const FIXED_ID = "R26-DOGF01-0001";
/** The frozen run id, carried in `refs` as an ordinary reference. NOT a stamp: it never reaches
 *  `verified_by`, so nothing here claims a verification the fixture did not earn. */
const SEEDED_REF = FIXED_ID;
const FROZEN_VERDICT = "READY_FOR_HUMAN_REVIEW"; // frozen verdict STRING (no live gate call)
const EQUIV_TASKS = ["t1", "t2", "t3"]; // minimal seeded decomposition (honors wip_limit width of 3)
const EQUIV_ADAPTER = "grugops-software-engineer-mid"; // the adapter both paths claim in the name of (D-04)
function seedEquivSubstrate(subtasks) {
    const queueRoot = mkdtempSync(join(tmpdir(), "dpe-equiv-"));
    for (const stage of ["pending", "claimed", "done"]) {
        mkdirSync(join(queueRoot, stage), { recursive: true });
    }
    for (const t of subtasks) {
        writeFileSync(join(queueRoot, "pending", `${t}.md`), `# subtask ${t}\nref: .grugops/context/${t}/\n`);
    }
    const contextRoot = join(queueRoot, ".grugops", "context");
    mkdirSync(contextRoot, { recursive: true });
    return { queueRoot, contextRoot };
}
// Deterministic per-task work, IDENTICAL in both modes (only the RUN ORDER differs). Each task gets
// one soft `observation` carrying NO stamp, and one unstamped `claim` carrying FIXED_ID in `refs`.
// NO VERDICT IS EMITTED HERE — the block directly above records why the verdict attempt was measured
// and reverted — and the oracle asserts below that no note on either path carries a `§14-gate` stamp,
// so this description is the property the code is actually checked against. Fixed `at` values keyed
// off the task make the canonical replay sort mode-independent. Writes through the committed
// context-io.js to an explicit contextRoot, under an explicit governance root this function owns.
//
// (Plan 31-15, WR-16. The sentence this replaces described one REAL green §14-gate verdict and one
// admitted finding wearing the frozen stamp — the reverted attempt's mechanism, left behind. In a
// Tier-1 oracle whose doctrine is that the claim matches the mechanism, a docstring claiming a stamp
// the fixture never earns is the defect class this round exists to remove.)
function equivDoWork(sub, task) {
    // A TIER-1 ORACLE NEVER WRITES TO A HOST REPOSITORY'S LEDGER (plan 31-15, IN-08). Both writes below
    // take an EXPLICIT governance root this function creates and removes, rather than the ambient
    // trusted root: under `audit_retention: retained` the ambient root's `.grugops/audit/admissions.jsonl`
    // would gain one line per note per replay from a deterministic fixture, and an UNREADABLE
    // configuration there would fail the whole foundation-guards lane for a reason unrelated to what the
    // lane measures. This matters MORE after 31-15, not less: the trusted root's order now resolves a
    // real host project in cases where it previously resolved the kit.
    //
    // IT STAYS ONE FUNCTION. A first draft put the two writes in an `equivDoWorkUnder` helper so the
    // root's lifetime was a `try`/`finally` around one call. `scripts/context-io-writer-set.test.ts`
    // DERIVES the caller set of each promotion route across files and went red naming the new helper:
    // the derivation is doing exactly its job, and a cosmetic split that renames a derived member is
    // not worth the churn in a set other cases are pinned against.
    const governanceRoot = mkdtempSync(join(tmpdir(), "dpe-gov-"));
    try {
        const n = task.replace(/[^0-9]/g, "") || "0";
        const soft = {
            kind: "observation",
            by: "engineer",
            at: `2026-06-21T10:${String(n).padStart(2, "0")}:00.000Z`,
            verified_by: "",
            confidence: "high",
            refs: [],
            supersedes: null,
        };
        // The 6th argument is the governance root: a Tier-1 oracle decides admission against a root it
        // owns, never against whatever repository the ambient order resolves (IN-08).
        appendNote(task, soft, `observed work for ${task}`, sub.contextRoot, undefined, governanceRoot);
        // An unstamped `claim`, not a stamped `finding` (31-09). It carries the frozen run id in `refs` as
        // an ordinary reference; `verified_by` stays EMPTY, so the note claims no verification it did not
        // earn. Convergence is a property of the substrate, not of the note's kind.
        const seeded = {
            kind: "claim",
            by: "engineer",
            at: `2026-06-21T10:${String(n).padStart(2, "0")}:30.000Z`,
            verified_by: "",
            confidence: "high",
            refs: [SEEDED_REF],
            supersedes: null,
        };
        // Same governance root, same reason (IN-08): this fixture's admission is decided against a root
        // this function created and will remove, so no host repository's ledger records it.
        appendNote(task, seeded, `${FROZEN_VERDICT}: seeded admitted claim for ${task}`, sub.contextRoot, undefined, governanceRoot);
    }
    finally {
        rmSync(governanceRoot, { recursive: true, force: true });
    }
}
export function oracleDualPathEquivalence() {
    process.stdout.write("\n[oracleDualPathEquivalence] one seed replayed parallel-spawn-sim vs sequential-drain converges on the same admitted note-set + done/ artifact + frozen verdict (A3 / UAT-AUTO-03, DOGF-01)\n");
    const tmpRoots = [];
    try {
        // ── Mode A: PARALLEL-spawn simulation — claim all, work in fan-out (reversed) order, then all done.
        const a = seedEquivSubstrate(EQUIV_TASKS);
        tmpRoots.push(a.queueRoot);
        for (const t of EQUIV_TASKS) {
            const claimed = claimPending(a.queueRoot, t, EQUIV_ADAPTER, "mid");
            if (claimed.kind !== "claimed") {
                fail(`Mode A (parallel-spawn) could not claim seeded task "${t}": ${JSON.stringify(claimed)}`);
                return;
            }
        }
        for (const t of [...EQUIV_TASKS].reverse())
            equivDoWork(a, t);
        for (const t of EQUIV_TASKS) {
            const done = completeTask(a.queueRoot, t);
            if (done.kind !== "done") {
                fail(`Mode A (parallel-spawn) could not complete seeded task "${t}": ${JSON.stringify(done)}`);
                return;
            }
        }
        // ── Mode B: SEQUENTIAL drain — claim one, work, done, repeat (strict serial).
        const b = seedEquivSubstrate(EQUIV_TASKS);
        tmpRoots.push(b.queueRoot);
        for (const t of EQUIV_TASKS) {
            const claimed = claimPending(b.queueRoot, t, EQUIV_ADAPTER, "mid");
            if (claimed.kind !== "claimed") {
                fail(`Mode B (sequential-drain) could not claim seeded task "${t}": ${JSON.stringify(claimed)}`);
                return;
            }
            equivDoWork(b, t);
            const done = completeTask(b.queueRoot, t);
            if (done.kind !== "done") {
                fail(`Mode B (sequential-drain) could not complete seeded task "${t}": ${JSON.stringify(done)}`);
                return;
            }
        }
        // ── Converge: the two final substrates must be EQUAL order-independently. ─────────────────────
        let divergence = "";
        // Same done/ record set — AND both must equal the expected per-task artifact set. Comparing the
        // two paths to each other ALONE is vacuous: a `transition` no-op regression drains neither queue,
        // leaving BOTH done/ dirs empty and equal, and the check would pass green (WR-01). Anchoring to the
        // expected `${task}.md` set makes an empty (or partial) drain fail red.
        const doneExpected = JSON.stringify([...EQUIV_TASKS].map((t) => `${t}.md`).sort());
        const doneA = JSON.stringify(readdirSync(join(a.queueRoot, "done")).sort());
        const doneB = JSON.stringify(readdirSync(join(b.queueRoot, "done")).sort());
        if (doneA !== doneB) {
            divergence += `\n  done/ artifact set differs: A=${doneA} B=${doneB}`;
        }
        else if (doneA !== doneExpected) {
            divergence += `\n  done/ artifact set does not match the expected per-task set: got ${doneA}, expected ${doneExpected}`;
        }
        // Both in-flight logs emptied (RUN-01). Each path is anchored to the expected empty claimed/ and
        // to the expected empty table, for the reason the done/ check above gives: comparing the paths to
        // each other ALONE is vacuous, because a `done` that stopped releasing the claim would leave the
        // same rows on both sides. An empty table is exactly two table lines, its header and its separator.
        const claimedA = JSON.stringify(readdirSync(join(a.queueRoot, "claimed")).sort());
        const claimedB = JSON.stringify(readdirSync(join(b.queueRoot, "claimed")).sort());
        if (claimedA !== "[]" || claimedB !== "[]") {
            divergence += `\n  claimed/ is not empty after the last done: A=${claimedA} B=${claimedB}`;
        }
        renderNowRunning(a.queueRoot);
        renderNowRunning(b.queueRoot);
        const nowRunningA = readFileSync(join(a.queueRoot, "now-running.md"), "utf8");
        const nowRunningB = readFileSync(join(b.queueRoot, "now-running.md"), "utf8");
        const tableLines = nowRunningA.split("\n").filter((line) => line.startsWith("|"));
        if (nowRunningA !== nowRunningB) {
            divergence += `\n  now-running.md differs between the two paths: A=${JSON.stringify(nowRunningA)} B=${JSON.stringify(nowRunningB)}`;
        }
        else if (tableLines.length !== 2) {
            divergence += `\n  now-running.md is not a header-only table after the last done: ${JSON.stringify(tableLines)}`;
        }
        // Same per-task admitted-note set (single-source comparator), plus the frozen verdict + the frozen
        // finding stamp present on BOTH paths (never fabricate — assert the finding actually landed).
        for (const t of EQUIV_TASKS) {
            const pa = projectTaskState(a.contextRoot, t);
            const pb = projectTaskState(b.contextRoot, t);
            const diffs = assertEquivalent(pa, pb);
            if (diffs.length > 0) {
                divergence += `\n  task "${t}" note-sets diverge:${diffs.map((d) => `\n    - ${d}`).join("")}`;
            }
            const verdictA = pa.some((nr) => nr.body.includes(FROZEN_VERDICT));
            const verdictB = pb.some((nr) => nr.body.includes(FROZEN_VERDICT));
            if (!verdictA || !verdictB) {
                divergence += `\n  task "${t}" missing frozen verdict "${FROZEN_VERDICT}" on disk (A=${verdictA} B=${verdictB})`;
            }
            // The seeded note's frozen REFERENCE on both paths — never fabricate; assert the note landed.
            // It is a `refs` membership rather than a `verified_by` equality because the seed carries no
            // stamp (31-09): asserting a stamp here would have required the fixture to wear one.
            const refA = pa.some((nr) => nr.refs.includes(SEEDED_REF));
            const refB = pb.some((nr) => nr.refs.includes(SEEDED_REF));
            if (!refA || !refB) {
                divergence += `\n  task "${t}" missing the seeded frozen reference "${SEEDED_REF}" on disk (A=${refA} B=${refB})`;
            }
            // …and no note on either path carries a §14-gate stamp, because this lane emits no verdict and
            // seeds no stamp. Asserted rather than left implicit: a stamp appearing here would mean the
            // fixture had re-acquired the decoration 31-09 removed.
            const stampedA = pa.filter((nr) => nr.verified_by.startsWith("§14-gate#")).length;
            const stampedB = pb.filter((nr) => nr.verified_by.startsWith("§14-gate#")).length;
            if (stampedA !== 0 || stampedB !== 0) {
                divergence += `\n  task "${t}" carries a §14-gate stamp this lane never earns (A=${stampedA} B=${stampedB})`;
            }
        }
        if (divergence === "") {
            pass("dual-path equivalence: parallel-spawn-sim and sequential-drain replays converge on the same admitted note-set, the same done/ artifact, an empty in-flight log, and the frozen verdict on disk");
        }
        else {
            fail(`dual-path equivalence violation:${divergence}`);
        }
    }
    finally {
        for (const d of tmpRoots)
            rmSync(d, { recursive: true, force: true });
    }
}
// ---------------------------------------------------------------------------
// Run all oracles — STANDALONE entry only.
//
// Guarded so importing this module for its exported oracle functions (Plan 03 aggregator) does NOT
// auto-run the exit tail. The run-all block executes only when this file is the process entry point
// (`node scripts/check-uat-oracles.js`), mirroring the standalone-not-folded precedent (D-07).
// ---------------------------------------------------------------------------
function runAll() {
    process.stdout.write("== Phase 19 Tier-1 auto-UAT oracles (UAT-AUTO-01/03) ==\n");
    oracleWr05Wording();
    oracleDualPathEquivalence();
    process.stdout.write("\n== Result ==\n");
    if (FAILS === 0) {
        process.stdout.write("ALL CHECKS PASSED\n");
        process.exit(0);
    }
    else {
        process.stdout.write(`${FAILS} CHECK(S) FAILED\n`);
        process.exit(1);
    }
}
// Entry check: true only when this module was launched directly (not imported). process.argv[1] is
// the launched script path; compare it to this module's own file URL via pathToFileURL — a hand-built
// `file://${argv[1]}` URL does NOT match on Windows (backslash paths + drive letters), which would make
// a direct `node check-uat-oracles.js` run ZERO oracles and exit 0 — a fabricated green for a
// no-fabrication safety tool (CR-01). Every sibling script (claim/context-io/compactor) uses this form.
const isEntry = isEntrypoint(import.meta.url);
if (isEntry) {
    runAll();
}
