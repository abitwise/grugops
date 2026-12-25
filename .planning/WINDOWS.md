---
schema_version: 1
open_count: 231
waived_count: 31
fixed_count: 78
total_count: 340
last_updated: 2026-12-25T12:29:43.124Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 27 | unrun-verify | .planning/phases/27-spawn-correctness-kit-set-authority/27-SPAWN-03-RUNTIME-EVIDENCE.md |  | SPAWN-03 runtime half unobserved: the session startup header and whether a distinct role agent resolves and runs; slots empty in the recording surface | open |  | 2026-07-29T10:56:31.216Z |  |
| 2 | 27 | deviation | scripts/coordinator-resolution-precheck.ts |  | The materialized-kit sentinel reader is duplicated from install/install.ts readAdapterKit (install.ts installs at module load, so it cannot be imported) | open |  | 2026-07-29T10:56:31.277Z |  |
| 3 | 27 | deviation | scripts/frontmatter.ts |  | Quoted-wrapped-continuation false-red residual: a double-quoted scalar wrapping onto a line starting with & or * is refused though those bytes are literal; dispositioned accept under T-27-94 (fails closed, no shipped surface produces it) | open |  | 2026-07-30T13:06:23.456Z |  |
| 4 | 27 | deviation | scripts/check-foundation-guards.ts |  | IN-03 (round 5) still live: guardKitCounts asserts per-part SET equality but never asserts the four parts EXHAUST the composition, so a member under no part prefix is unreported by the guard; pinned only over a fixture in kit-model.test.ts. Deliberately out of scope for 27-37 (D-47 names only the catch-swallow). | open |  | 2026-08-04T06:58:26.002Z |  |
| 5 | 27 | deviation | scripts/frontmatter.test.ts |  | 27-38 false-red control: only 1 scoped grant enumeration exists across all 33 spawn-grant scan members, so 'zero false reds across 33 members' rests on one enumeration (the coordinator's 16-name grant), not 33 | open |  | 2026-08-04T07:22:51.768Z |  |
| 6 | 27 | deviation | scripts/validate-agent-factory.ts |  | Not a spawn-grant surface (0 spawn / 0 frontmatter / 0 wr05); the round-7 'validator printed ALL CHECKS PASSED' criterion is unsatisfiable and is owned by no round-8 plan. 27-44-SUMMARY.md recommends retiring it. | open |  | 2026-08-09T10:23:33.078Z |  |
| 7 | 27 | deviation | scripts/frontmatter.test.ts |  | 27-55: AXIS_SPELLING places the block sibling only AFTER the payload, so block-BEFORE ordering is outside the union axis's shape space (covered instead by the U4 adjacency case and probes a4/a6/a7) | open |  | 2026-08-10T12:15:03.445Z |  |
| 8 | 27 | deviation | scripts/frontmatter.test.ts |  | 27-55: the pre-fix-mirror non-circularity count is 1 of 72 cells — non-empty so the axis provably sees the defect, but thin; add an ORDERING member to AXIS_SPELLING and re-take the count | open |  | 2026-08-10T12:15:03.506Z |  |
| 9 | 27 | deviation | scripts/frontmatter.ts |  | raw.trim()'s alphabet (Unicode WhiteSpace) is wider than the module's declared [ \\t] class; pre-existing, never in the silent-no-grant direction, owner named in 27-56 | open |  | 2026-08-10T12:53:33.210Z |  |
| 10 | 27 | deviation | scripts/frontmatter.test.ts |  | this repository's vitest intercepts console output, so the file's 'PRINTED, never silent' skips are invisible on a default run | open |  | 2026-08-10T12:53:33.273Z |  |
| 11 | 27 | unrun-verify | scripts/frontmatter.test.ts | 14245 | 27-60 IN-03 brittleness: unasserted indexOf bounds, no identity check, and a negative over unstripped text; carried OPEN by 27-60 and 27-61 so neither edits another plan's evidence | open |  | 2026-08-10T16:41:24.108Z |  |
| 12 | 27 | unrun-verify | .planning/phases/27-spawn-correctness-kit-set-authority/deferred-items.md |  | 27-59's three families the SHARED D-52 corpus cannot see (R1/R4/R6) — pinned by the whole suite but not by the corpus; reconciled, not closed, by 27-61 | open |  | 2026-08-10T16:41:24.174Z |  |
| 13 | 27 | stub | scripts/frontmatter.ts |  | a blank line inside an open PLAIN (non-block) scalar still folds to a space, inventing a name on a loader-ACCEPTED document; PINNED at its current wrong answer by a named case (27-58) | open |  | 2026-08-10T16:41:24.238Z |  |
| 14 | 27 | unrun-verify | scripts/canonical-frontmatter.ts |  | 27-62: false-red cost of the strict plain-scalar alphabet is measured 0 over the 33 live scanned files but UNMEASURED tree-wide; 27-65 owns that measurement at cutover | fixed |  | 2026-08-10T19:53:28.868Z | 2026-08-10T21:51:46.127Z |
| 15 | 27 | deviation | scripts/canonical-frontmatter.ts |  | 27-65 narrowing: the canonical form admits 2 of 7 legitimate YAML spellings of one declaration (plain scalar, block sequence); wrapped-plain, wrapped-quoted, trailing-# comment, folded >- and literal \|- are now refused inside the spawn-grant scan, as is a quoted `name`. Live cost measured 0 (33/33 admit); the LATITUDE is gone and future hand-written kit content must be canonical. | open |  | 2026-08-10T21:51:32.443Z |  |
| 16 | 27 | deviation | scripts/canonical-frontmatter.ts |  | 27-65: 554 of 575 frontmatter-bearing tracked .md files OUTSIDE the spawn-grant scan would refuse (flow-collection 416, unknown-key 134, block-scalar 4). Not exposure today — those .planning/ artifacts are not in spawnGrantScan and the 10-key schema is deliberately the kit's spawn schema — but a hard constraint on anyone who later widens that scan. | open |  | 2026-08-10T21:51:32.507Z |  |
| 17 | 28 | unrun-verify | .github/workflows/ci.yml |  | check-public-docs-vocabulary is wired into CI and is RED by design (18 AUDIT-02 drift hits) until plan 28-05 lands the rewrites — intended per D-24, must not be read as breakage | open |  | 2026-08-11T14:37:25.571Z |  |
| 18 | 29 | unmet-truth | scripts/check-foundation-guards.ts |  | LANG-08 re-baseline half UNMET by decision (hold-rebaseline): the 17 byte ceilings still encode a 2026-06-10 baseline and describe a pre-rewrite kit; headroom is 1,069 B larger than the rewrite earned. Ratchet-down values preserved in docs/audit/29-ceiling-rebaseline.md | open |  | 2026-08-14T17:27:07.207Z |  |
| 19 | 29 | lint-warning | agent-factory/roles/security-nfr.md |  | guard_role_size prints a live WARN on every green run: 4931B >= 4830B advisory tier (171 B under FAIL). 29-07 refused the remaining bytes as safety-bearing prose | open |  | 2026-08-14T17:27:07.270Z |  |
| 20 | 29 | todo | agent-factory/roles/security-nfr.md |  | ## Reads bullet 3 breaches WP-03 at ~32 words against a 25-word descriptive bound; left by 29-07 under byte pressure and not taken up by 29-13, which changes no prose | open |  | 2026-08-14T17:27:07.333Z |  |
| 21 | 29 | stub | scripts/check-imperative-lexicon.ts |  | guard_sentence_form segments per source LINE, so a wrapped sentence is cut at the line break and a mid-sentence relative pronoun at a line head can false-positive the bare-demonstrative arm (attested at context-note.md:35 in 29-12) | open |  | 2026-08-14T17:27:20.092Z |  |
| 22 | 29 | stub | scripts/check-imperative-lexicon.ts |  | guard_imperative_lexicon's 0-over-139 is an EMPTY DENOMINATOR over three of the corpus's four parts: checklists, seed templates and contracts carry no ## Steps heading, so all 139 bullets are workflows' | open |  | 2026-08-14T17:27:20.160Z |  |
| 23 | 29 | stub | scripts/check-imperative-lexicon.ts |  | readDispositionRows() silently drops a register row containing an escaped pipe: it splits on \| and skips any row whose cell count is not seven, wordlessly (attested in 29-12) | open |  | 2026-08-14T17:27:20.224Z |  |
| 24 | 29 | unrun-verify | scripts/check-nul-bytes.ts |  | No gate detects a non-UTF-8 byte in kit markdown: check-nul-bytes looks only for NUL and markdown readers decode lossily to U+FFFD. A 29-05 perl -pi -e rewrite silently wrote a raw latin-1 0xA7 into seven files | open |  | 2026-08-14T17:27:20.286Z |  |
| 25 | 29 | todo | agent-factory/workflows/18-context-compaction.md |  | WP-09 lowercase workflow display names remain: 'context compaction', 'context read/write', 'task claim + schedule'. Renaming changes a DERIVED set (listWorkflowDisplayNames -> TECHNICAL_NAMES -> two-sided pinned count), not prose, so no style plan owned it | open |  | 2026-08-14T17:27:20.349Z |  |
| 26 | 29 | deviation | .planning/phases/29-controlled-language-voice-guard-rebuild/29-19-PLAN.md |  | Acceptance criterion 'grep -c ^overrides: returns 1' is unsatisfiable: the report's own drafted block inside a yaml fence carries a column-0 overrides: line. Substituted with a frontmatter-region-scoped count (1 key, 1 fenced prose copy). | open |  | 2026-08-15T10:04:44.790Z |  |
| 27 | 29 | deviation | scripts/check-imperative-lexicon.ts |  | Residual 4: a four-space-indented code block donates step bullets; the one fence authority cannot see it. Fail-closed, empty input set today, promote trigger recorded. | open |  | 2026-08-15T16:49:50.314Z |  |
| 28 | 29 | deviation | scripts/check-imperative-lexicon.ts | 541 | The derived locator-site scan reports ONE member (HEADING_LINE), not the zero 29-24's acceptance criterion asserts; 29-25 must state an exemption rather than widen the classifier. | open |  | 2026-08-15T16:49:50.376Z |  |
| 29 | 29 | deviation | scripts/check-banned-claims.ts |  | V-29-32-01: a CLOSED-fence count-preserving compensating edit holds both published pins while swallowing a section into the safety exemption (0 live instances) | open |  | 2026-08-16T00:29:11.216Z |  |
| 30 | 29 | stub | scripts/generate-catalog.ts | 87 | sectionBody bounds a '## ' section by fence-blind new RegExp lookahead — a third section-extent grammar (V-29-29-01, LANG-07) | open |  | 2026-08-16T01:28:22.935Z |  |
| 31 | 29 | stub | scripts/generate-role-adapters.ts | 127 | sectionBody bounds a '## ' section by fence-blind new RegExp lookahead — a third section-extent grammar (V-29-29-01, LANG-07) | open |  | 2026-08-16T01:28:22.998Z |  |
| 32 | 29 | deviation | scripts/generate-catalog.ts |  | D-40-1: an empty-valued order: key reaches Number('')===0 and publishes workflow row 0 rather than refusing; behaviour preserved from the deleted grammar and disclosed, live reachability 0/19 | open |  | 2026-08-17T11:25:31.417Z |  |
| 33 | 29 | deviation | scripts/frontmatter.test.ts |  | D-40-2: the D-50 IN-05 local-grammar classifier reads comments as code; structural answer (codeLinesOfSource) declined in-plan because it is fail-open and wants its own decision | open |  | 2026-08-17T11:25:31.490Z |  |
| 34 | 29 | unrun-verify | scripts/check-banned-claims.ts |  | LANG-04 hard-wrap residual: the co-occurrence window is a LINE, so a claim whose bare term and benefit verb are split across a hard wrap is not matched (measured in 29-41, both directions GREEN); 29-42 owns recording it | open |  | 2026-08-17T11:45:44.240Z |  |
| 35 | 29 | skipped-test | scripts/check-banned-claims.test.ts | 387 | findingCount .toBe(2) now 3 after the bare-term rule; deferred to 29-42 and NOT named by 29-41's gap contract map | open |  | 2026-08-17T11:45:44.304Z |  |
| 36 | 29 | unrun-verify | scripts/check-banned-claims.ts |  | V-29-42-01 fail-OPEN: a claim split across a hard wrap is outside the same-line co-occurrence window; 1983 of 5898 corpus lines end mid-sentence, 0 live instances | open |  | 2026-08-17T12:22:09.740Z |  |
| 37 | 29 | deviation | scripts/check-banned-claims.ts |  | V-29-42-02 fail-closed: a markdown table row puts marker and bare term on one physical line, 0 live | open |  | 2026-08-17T12:22:09.799Z |  |
| 38 | 29 | deviation | agent-factory/writing-profile.md |  | V-29-42-03 fail-closed: the exempt document states the gate proves no pinned literal appears outside the section; live-false at 1 (incident-responder.md:29:103). Not edited - an edit moves BANNED_CLAIM_EXEMPT_EXTENT and needs a D-04 row | open |  | 2026-08-17T12:22:09.858Z |  |
| 39 | 29 | deviation | scripts/check-banned-claims.ts |  | V-29-42-04 fail-closed: a benefit marker whose only occurrence on the line is inside an HTML comment or a link target satisfies co-occurrence, 0 live | open |  | 2026-08-17T12:22:09.918Z |  |
| 40 | 29 | deviation | CHANGELOG.md | 67 | sharper-per-token survives at CHANGELOG.md:67 — outside BANNED_CLAIM_LITERALS and green by the current prohibition, but arguably a token-economy win claim of the family the token-economy group holds. Fail-open, 1 live, escalated by 29-43 rather than absorbed. | open |  | 2026-08-17T16:41:32.934Z |  |
| 41 | 29 | deviation | docs/audit/29-style-dispositions/29-12.md |  | 29-44 R1: 30 disposition rows carry a code-span file cell and can never match rowMatches() in check-diff-disposition.ts (bare-path comparison, no backtick stripping) — fail-closed, 30 live | open |  | 2026-08-17T17:16:02.517Z |  |
| 42 | 29 | unrun-verify | CHANGELOG.md | 67 | 29-44 R2 (carried from 29-43): 'sharper-per-token' is outside BANNED_CLAIM_LITERALS and green by the current prohibition — fail-open, 1 live, unmoved by 29-44 | open |  | 2026-08-17T17:16:02.578Z |  |
| 43 | 29 | deviation | scripts/check-nul-bytes.ts | 120 | The module header claimed git's binary heuristic is NUL-based. Measured false in round 6: git reports w/-text for 0x00/0x0b/0x0d/0x1f/0x7f and w/lf for 0x08/0x1b. Corrected in place and the cross-check arms re-anchored; recorded because a false claim in a safety module's header is what a later reader reasons from. | open |  | 2026-08-17T17:39:12.706Z |  |
| 44 | 29 | unmet-truth | scripts/check-diff-disposition.ts |  | rowMatches() compares row.file against a bare path with NO backtick stripping, so a disposition row whose file cell is a code span can never match. 30 such rows live, all in docs/audit/29-style-dispositions/29-12.md. Fail-closed. Carried from 29-44, unmoved by this plan (out of files_modified). | open |  | 2026-08-17T17:39:12.767Z |  |
| 45 | 29 | unmet-truth | CHANGELOG.md | 67 | Reads 'sharper-per-token' — a token-economy claim outside BANNED_CLAIM_LITERALS, so the gate does not flag it. Fail-open, 1 live, re-confirmed at HEAD by this plan. Carried from 29-43, unmoved. | open |  | 2026-08-17T17:39:12.831Z |  |
| 46 | 29 | unmet-truth | scripts/generate-catalog.ts |  | the workflow sort's 'unique — no tie-break needed' claim is verified (orders 0..18, 19 distinct) but no mechanism reds if two workflows ever declare the same order; fail-open, live count 0 | open |  | 2026-08-17T18:02:44.779Z |  |
| 47 | 29 | deviation | .planning/phases/29-controlled-language-voice-guard-rebuild/29-46-PLAN.md |  | acceptance grep 0*15 is a substring pattern not a cardinality predicate; it over-matched a document identifier and forced an edit the same plan forbids. Fail-closed, live count 0 | open |  | 2026-08-17T18:02:44.839Z |  |
| 48 | 29 | deviation | docs/audit/29-round6-residuals.md |  | V-29-47-01: the in-source record of V-29-42-03 at scripts/check-banned-claims.ts:645-667 is false on five counts (count 0 not live-false; 82-document corpus is 115; cites a rephrased address; cites a header wording that exists only in its own citation; describes conditional members that are 0) and is byte-unchanged across all 16 commits of round 6 | open |  | 2026-08-17T18:35:39.804Z |  |
| 49 | 29 | deviation | docs/audit/29-round6-residuals.md |  | V-29-47-02: the sole exemption carve-out is unbounded at the bottom — endBefore === lines.length, so anything appended to agent-factory/writing-profile.md lands inside it, backstopped only by two pins whose own refusal text instructs the author to move them | open |  | 2026-08-17T18:35:39.873Z |  |
| 50 | 29 | deviation | docs/audit/29-round6-residuals.md |  | V-29-47-03: the exemption region's POSITION is pinned by nothing — a rigid translation (a heading inserted above it) moves the region with both pins unmoved and the gate at exit 0 | open |  | 2026-08-17T18:35:39.936Z |  |
| 51 | 29 | deviation | docs/audit/29-round6-residuals.md |  | V-29-47-04: the surviving enumeration BANNED_CLAIM_LITERALS (22 members, 3 groups) is FAIL-OPEN — five real claims written with none of its members all pass at exit 0, including a conformance claim and a token-economy claim | open |  | 2026-08-17T18:35:40.003Z |  |
| 52 | 29 | deviation | docs/audit/29-round6-residuals.md |  | V-29-47-06: .github/workflows/ci.yml:221 and :321 describe both gates this round widened at their PRE-widening scope (82 documents vs 115; NUL-only vs the whole control-byte class); the file is byte-unchanged all round and is outside every markdown scan by construction | open |  | 2026-08-17T18:35:40.068Z |  |
| 53 | 29 | deviation | .planning/phases/29-controlled-language-voice-guard-rebuild/29-48-SUMMARY.md |  | 29-48 tracer feedback gate run as an automated end-to-end re-verify rather than a checkpoint:human-verify — the tracer's <verify> is entirely automated CLI greps, which checkpoints.md forbids asking a human to run | open |  | 2026-08-17T21:03:21.208Z |  |
| 54 | 29 | deviation | scripts/check-nul-bytes.ts |  | V-29-50-01 the unmeasured-external-assertion CLASS stays OPEN: five prose sites asserting git classifier behaviour were corrected in plan 29-50, but nothing detects an unmeasured claim about an external tool | open |  | 2026-08-17T21:42:53.501Z |  |
| 55 | 29 | unrun-verify | scripts/check-nul-bytes.test.ts |  | V-29-50-02 the EISDIR gitlink arm is exercised through an ordinary directory, not through a real initialised submodule fixture; the errno is identical but the submodule path itself is unwitnessed | open |  | 2026-08-17T21:42:53.564Z |  |
| 56 | 29 | deviation | scripts/check-foundation-guards.test.ts |  | V-29-51-01: the LANG-07 owner classifier's alias closure is module-wide, scope-blind and matches \\bNAME\\b as TEXT against a declaration's right-hand side, so a local named 'a' matches inside [a-z_] in an unrelated regex literal and drags that regex into the derived heading-recogniser set. Measured: the derived name set for audit-model.ts went 26 -> 44 and CLAIM_META_RE became a false applied site. Worked around by renaming the local; the classifier is unfixed. | open |  | 2026-08-17T22:22:11.284Z |  |
| 57 | 29 | unmet-truth | docs/audit/28-claim-registry.md |  | V-29-51-02: the registry's advisory 'line' field disagrees with the anchor's measured position on 19 of 41 anchored rows, by up to 80 lines; three of the four agent-factory/writing-profile.md rows are wrong. Measured through the anchored-block authority, not corrected — the field is documented as advisory and unenforced. | open |  | 2026-08-17T22:22:11.344Z |  |
| 58 | 29 | deviation | scripts/check-banned-claims.ts |  | V-29-53-01: the canonical-form assertion fires on any decoded string whose bytes differ from the raw text, including a legitimately escaped non-ASCII character (0 live refusals today) | open |  | 2026-08-18T08:46:53.835Z |  |
| 59 | 29 | deviation | scripts/check-banned-claims.ts |  | V-29-53-02: the gate's effective walk bound is 2x MAX_WALK_ENTRIES because the imported public-docs corpus derivation carries its own budget at import time | open |  | 2026-08-18T08:46:53.898Z |  |
| 60 | 29 | deviation | .claude/settings.local.json |  | V-29-53-03: untracked, so the widened coverage denominator does not reach it; carries asd-ste100.org inside a WebFetch permission | open |  | 2026-08-18T08:46:53.959Z |  |
| 61 | 29 | deviation | scripts/catalog-freshness.ts |  | 29-54 Rule 3: importing kit-model.js into the catalog generator rotted catalog-freshness.ts's hand-listed mirror import closure; the entry was added and proven load-bearing (removal -> ERR_MODULE_NOT_FOUND, exit 1). The list remains hand-maintained by a recorded trade. | open |  | 2026-08-18T09:08:11.774Z |  |
| 62 | 29 | deviation | .planning/phases/29-controlled-language-voice-guard-rebuild |  | 29-55: five plans' published actuals.commits are SHORT (29-48 2 vs 3, 29-50 3 vs 4, 29-51 3 vs 4, 29-52 4 vs 5, 29-53 3 vs 5) and 29-54's self-check prose says 5 against its own frontmatter's 7. Cause is structural: a count of commits written INTO a SUMMARY that is then committed can never include the commits that carry it. Measured, not corrected. | open |  | 2026-08-18T09:46:49.565Z |  |
| 63 | 29 | deviation | docs/audit/29-round7-residuals.md |  | 29-55: nine V- markers (V-29-29-02..05, V-29-30-01..04, plus the never-opened V-29-42-05) exist in the tree and have NEVER been rolled up by any of three residual registers. Found by DERIVING the marker set by grep (35 found) instead of taking round 6's table (18 listed). Named, deliberately not adopted. | open |  | 2026-08-18T09:46:49.626Z |  |
| 64 | 29 | unrun-verify | scripts/check-nul-bytes.ts |  | 29-55: check-nul-bytes is INDETERMINATE on a git archive mirror — its set is git ls-files, so it refuses identically on the clean control and on a tampered mirror. It must not be counted in a per-mirror sibling-gate tally; round 6's sweep did not make this distinction. | open |  | 2026-08-18T09:46:49.688Z |  |
| 65 | 29 | deviation | .planning/phases/29-controlled-language-voice-guard-rebuild/29-53-SUMMARY.md |  | 29-55: 29-53's narrative class enumeration is one short in two cells (tracked *.json 37 vs 38; scripts/** 18 vs 19), measured at its own commit and at HEAD. The MECHANICAL equality is derived, floored two-sided and green — only the hand-written explanation is short. | open |  | 2026-08-18T09:46:49.753Z |  |
| 66 | 29 | deviation | scripts/check-banned-claims.ts | 2120 | Plan 29-56 Rule 3: the in-source D-55 note named BANNED_CLAIM_SCAN_COUNT, moving the pin's grep -c from 6 to 7; reworded to identify the constant by role | open |  | 2026-08-18T15:35:03.799Z |  |
| 67 | 29 | deviation | scripts/check-banned-claims.test.ts | 4160 | Plan 29-56 Rule 1: the SOURCE-SHAPE docblock assertion was defeated by a hard wrap; one declared comment-block normalization added, published-header assertion left byte-exact | open |  | 2026-08-18T15:35:03.866Z |  |
| 68 | 29 | unrun-verify | scripts/check-banned-claims.ts | 89 | V-29-57-01 — hard-wrap axis: a pinned multi-word literal split across a line boundary is not matched (FAIL-OPEN, 11 of 22 members reachable, 0 live). Remedy declined this round by D-56; disclosed in docs/audit/29-round8-residuals.md §4 | open |  | 2026-08-18T15:54:37.843Z |  |
| 69 | 29 | unrun-verify | agent-factory/writing-profile.md | 264 | V-29-58-01 — enumeration axis: a conformance claim written without any of the 22 pinned literals is not matched (FAIL-OPEN; live count UNKNOWN - verify BY CONSTRUCTION, not 0). No mechanical remedy exists; compensating control is the per-round hand disposition of all 13 derived claim sites. Id opened by plan 29-58 in docs/audit/29-round8-residuals.md §2.4 after deriving that no register had ever assigned one | open |  | 2026-08-18T16:22:40.100Z |  |
| 70 | 29.1 | deviation | scripts/model-tiers.ts |  | ROLE_COUNT cardinality check relocated out of resolveModels into roleCorpusCardinalityRefusal — deviates from plan 29.1-01 Task 2's written behavior block; needs reviewer sign-off (SUMMARY coverage item D5) | open |  | 2026-08-19T08:15:05.155Z |  |
| 71 | 29.1 | deviation | scripts/generate-role-adapters.ts |  | Plan 29.1-03 acceptance criterion predicts a filesystem RED when the resolution moves into render(); measured GREEN (adapters.map materializes before the write loop). Equivalent proof taken in the WRITE loop instead — reviewer to confirm the substitution discharges the criterion (coverage item D17) | open |  | 2026-08-19T09:43:42.160Z |  |
| 72 | 29.1 | deviation | scripts/model-dial-consistency.test.ts |  | 29.1-10: the oracle pins ONE authority sentence but does not forbid a SECOND, contradicting sentence added elsewhere in the same document; compensating control is the negative grep recorded in 29.1-10-SUMMARY.md | open |  | 2026-08-20T09:01:51.475Z |  |
| 73 | 29.1 | deviation | agent-factory/packaging/subagent.frontmatter.md |  | Plan 29.1-11 must-have 'both shipped documents name both configuration locations' is NOT met as written: check-kit-refs Assertion 1 (D-08.1) forbids agent-factory/config/ refs in kit prose, so the packaging authority names the user-facing location plus the location COUNT and points at the config reference for the rule | open |  | 2026-08-20T09:31:47.536Z |  |
| 74 | 29.1 | deviation | .planning/phases/29.1-per-role-model-assignment/29.1-14-SUMMARY.md |  | Plan 29.1-14 acceptance criterion 4 narrowed to what was measured: on the appended-step mutation the OLD pin reds on its byte-offset ordering half (membership half stayed green). Composite mutation 3b constructed where the old pin is green on all four assertions. | open |  | 2026-08-20T14:46:20.977Z |  |
| 75 | 29.1 | deviation | scripts/model-tiers.ts |  | 29.1-15 deviation 3: the deleted symbol roleCorpusCardinalityRefusal is deliberately NOT named in the docstring that records its deletion, to satisfy the plan's zero-grep criterion. Residual: a reader who meets the symbol on an older host's committed twin and greps this tree finds nothing in source; the name is in git history and the 29.1-15 SUMMARY. | open |  | 2026-08-20T15:12:08.712Z |  |
| 76 | 29.1 | deviation | scripts/model-dial-consistency.test.ts |  | 29.1-16 acceptance criterion NOT satisfied as written: the plan's basename-only paraphrase cannot red the derived case, because the second candidate's basename is a substring of the first candidate. Partitioned by discrimination instead; measurement recorded in 29.1-16-SUMMARY.md Deviation 1. | open |  | 2026-08-20T15:30:14.125Z |  |
| 77 | 29.1 | deviation | scripts/check-kit-refs.test.ts |  | 29.1-17 acceptance criterion NOT satisfied as written: grep -c 'const SCAN' scripts/check-kit-refs.test.ts measures 1, not 0. The surviving hit is the extractor's locator string, which must spell the gate's declaration verbatim to find it; splitting the literal to make the grep return zero was rejected. Anchored substitutes recorded: grep -cE '^const SCAN = ' -> 0 and grep -c '"agent-factory/checklists"' -> 0. See 29.1-17-SUMMARY.md Deviation 1. | open |  | 2026-08-20T15:54:27.892Z |  |
| 78 | 29.1 | deviation | .planning/REQUIREMENTS.md |  | 29.1-17: the requirements verb flipped MODEL-05 from Gaps Found to Complete via the shared-ID gate; the flip was REVERTED because MODEL-05 is the requirement round-2 verification regressed and no verification has run since. The row awaits round-3 verification. See 29.1-17-SUMMARY.md Deviation 5. | fixed | 29.1-21: stated condition MET and MEASURED, not assumed. The condition was that a verification round run on MODEL-05. Round 3 ran, and its requirement_determinations block reads: MODEL-05: "Gaps Found -> COMPLETE. The regression round 2 recorded (R2-CR-01) is closed, and the fix DISCRIMINATES ... Every clause of MODEL-05 own text was additionally re-proven behaviourally (four planted mutations, all RED by name)." The flip is COMMITTED at d821e19, and both lines were read from `git show HEAD:.planning/REQUIREMENTS.md` BEFORE this row was closed: line 94 reads "- [x] **MODEL-05**: An unknown, malformed, or absent model value is **fail-closed to `inherit`** - never to a pinned tier - and a guard asserts the emitted model of all 17 adapters equals the resolved config, derived rather than compared against a hand-listed expectation." and traceability line 194 reads "\| MODEL-05 \| Phase 29.1 \| Complete \|". | 2026-08-20T15:54:27.962Z | 2026-08-20T20:47:15.691Z |
| 79 | 29.1 | deviation | scripts/check-public-docs-vocabulary.ts | 32 | 29.1-17: a fourth record adjacent to the scan widening reads 'that set is byte-unchanged' about check-kit-refs's SCAN. In context it is scoped to that gate's own Phase-27 change and remains true; out of context it could be read as a standing claim, and SCAN is now one member wider. Deliberately NOT edited (outside this plan's declared files). See 29.1-17-SUMMARY.md Deviation 4. | fixed | 29.1-21: stated condition MET. The condition was a RULING on whether the clause at scripts/check-public-docs-vocabulary.ts:32 is a standing claim needing correction. The ruling, from the user orchestrator and recorded verbatim in 29.1-21-PLAN.md: "The ruling is in: it is in scope and it is fixed here." The clause is now scoped to what this gate own Phase-27 change did, with the ruling and its source named in the note itself; the superseded wording is DESCRIBED rather than reproduced, so `grep -c` for it over that file returns 0, and `node scripts/check-public-docs-vocabulary.js` exits 0. The D-08 contract half of the sentence was left alone because it is still true: the widening added a shipped-kit directory, not a repo-wide grep. | 2026-08-20T15:54:28.031Z | 2026-08-20T20:48:00.429Z |
| 80 | 29.1 | deviation | scripts/check-foundation-guards.test.ts |  | 29.1-19 residual, AMENDED BY PLAN 29.1-24 BECAUSE THE ROW ITSELF WAS MEASURED WRONG. WHAT THE ROW SAID: (r-class-prefix) compares CANONICAL SOURCE SPELLINGS across a derived member set rather than running the members' readers, so a member spelling both the right-bound marker and the slice base canonically while computing something else satisfies every assertion in it; direction FAIL-OPEN; and — THE CLAUSE THAT WAS MEASURED FALSE — bounded for today's two members by their own synthetic-input bound proofs, (r-bound-synthetic) and Case 8b. THAT MITIGATION DID NOT EXIST. Round 4 falsified it directly: (r-bound-synthetic)'s negative control builds its own inline slice from the SAME base as the reader, and its effect assertion .not.toContain(APPENDED_STEP_NAME) is still satisfied by a base-shifted read, so neither bound proof can see a base shift. THE ROW ALSO UNDERSTATED THE HOLE by framing it as a HYPOTHETICAL future member. For the two members that existed, requirement 1 was unconditionally satisfied for BOTH by their own const STEP_MARKER declarations and requirement 2 unconditionally satisfied for check-foundation-guards.test.ts by its own const UBUNTU_BLOCK_SLICE_BASE_SOURCE declaration — the constant that STATED the requirement was the text the requirement searched for. Measured: the exact R3-IN-03 divergence applied on a hermetic mirror returned 4 failed / 260 passed of 264, byte-for-byte the unmutated mirror's failure set. The false clause is REPLACED here rather than softened, because a ledger row naming a mitigation that does not exist is more dangerous than no row at all. | fixed | 29.1-24: CLOSED STRUCTURALLY, and the replacement mitigation is named because it exists. There is now ONE implementation of where the ubuntu gate block is and what it runs — scripts/ci-workflow.testkit.ts — and both readers import it, so 'this class reads one region' is true by construction rather than certified by a text scan. (r-class-prefix) is DELETED, not repaired: round 4's suggested cheap repair (strip const declaration lines before the containment tests) was measured against this tree and REDS A CORRECT TREE, because after stripping, the right-bound marker's canonical spelling occurs ZERO times in BOTH members. It is replaced by (r-class-authority), which derives membership from the IMPORT, pins it two-sided at 2, closes the class with a negative over all 49 non-member scripts/*.test.ts files, and asserts by a derived scan over 147 files that no non-test file consumes the authority. The BASE is now proven by BEHAVIOUR in (r-base-discriminating), which computes the authority's region beside an inline control region built from the bare locator index with the same right bound. Measured on a hermetic mirror at 98a1882: the same divergence that produced a byte-identical failure set in round 4 now moves it from 4 failed / 275 passed of 279 to 5 failed / 274 passed of 279, with (r-base-discriminating) named. Four of its arms red independently. RESIDUAL THAT ACTUALLY REMAINS, stated with its direction: a member that imports the authority and then computes something else entirely — a second private slice under another variable, in a branch nothing reaches — still satisfies the import-derived membership. That direction is FAIL-OPEN and strictly NARROWER than what this row originally disclosed, because there is no longer a second implementation for such a slice to be built from, but it is not zero. | 2026-08-20T19:55:57.940Z | 2026-08-21T18:30:00.000Z |
| 81 | 29.1 | deviation | scripts/check-foundation-guards.test.ts |  | 29.1-19: (o-one-consumer)'s assembled-pattern arm recognises ONE SPELLING of the regex-escape idiom — the bytes this tree writes verbatim in audit-prepass.ts, check-foundation-guards.ts and voice-model.ts — and asks it of a single comment-stripped LINE. A differently spelled escape, or an assembly split across lines, is still not counted and therefore not disclosed by the residual set the case publishes. Direction: FAIL-OPEN. | open |  | 2026-08-20T20:00:49.350Z |  |
| 82 | 29.1 | deviation | scripts/model-dial-consistency.test.ts |  | 29.1-19: the third tautology site was closed OUTSIDE the plan's declared files_modified list. The plan's must_haves require three deleted tautologies and three discriminating bound proofs, and only two sites existed in the two declared test files; R3-WR-01 names this file as the third. Recorded so the scope expansion is visible rather than inferred from the diff. | open |  | 2026-08-20T20:03:39.929Z |  |
| 83 | 29.1 | deviation | scripts/model-dial-consistency.test.ts |  | 29.1-20: sectionCitationsIn recognises ONE citation grammar — an inline code span whose content opens with the third-level heading marker. A cross-document section citation written as bare prose without inline code delimiters, or one naming a heading at any level other than third, is not derived, so it is neither pinned by the membership assertion nor counted by the two-sided cardinality pin. Direction: FAIL-OPEN — such a citation ships unpinned and its target may be renamed silently. | open |  | 2026-08-20T20:24:49.779Z |  |
| 84 | 29.1 | deviation | scripts/model-dial-consistency.test.ts |  | 29.1-20: the synthetic bound case's INPUT is derived from the reader under test — the truncation calls modelBulletRegion() so that the appended bullet is the only candidate right bound. A mutation to the reader therefore changes the input as well as the subject. Measured: dropping the reader's bullet arm reds this case on its own input PREMISE (expected 6 to be 1) rather than on the bound-effect assertion; the bound-effect assertion itself is measured red only by the wholesale bound deletion. Direction: FAIL-CLOSED — the case refuses to measure on an input it cannot vouch for rather than measuring wrongly — but the premise, not the effect, is what catches an arm-level mutation. | open |  | 2026-08-20T20:24:49.851Z |  |
| 85 | 29.1 | deviation | scripts/model-dial-consistency.test.ts |  | 29.1-20: this plan's Task 2 declared the deletion of two containment assertions that plan 29.1-19 had ALREADY deleted as its Rule-2 scope addition (ledger row 82). The plan's prescribed pre-fix reproduction — delete the right bound and observe MEASURED GREEN — is therefore not reproducible on this tree: measured this session it REDS, 1 failed / 36 passed of 37. Recorded so a later reader does not read the absent green as an unrun step. | open |  | 2026-08-20T20:24:49.921Z |  |
| 86 | 29.1 | deviation | scripts/model-tiers.ts |  | 29.1-21: the unknown-stem override REFUSAL reverses a documented design decision — the module argued the skip was correct for a caller resolving a mirror narrower than the corpus its overrides were read for. Measured that no such caller exists (both production sites hand readModelsConfig and resolveModels the SAME stems; the whole suite and all three live gates are green with the refusal), but the reversal is a contract change, not a bug fix. Direction: FAIL-CLOSED — a future caller that legitimately reads a wider corpus than it resolves is now refused by name rather than silently mis-resolved, which is loud and recoverable, but it IS refused. | open |  | 2026-08-20T20:44:28.465Z |  |
| 87 | 29.1 | deviation | scripts/model-tiers.ts |  | 29.1-21: the three cases pinning the corrected anchored-reader docstring do NOT share one reddening mutation. Removing the line trim reds only the TAIL half (plus two pre-existing CR cases); the HEAD-preserve and ANCHOR cases stay green under it by construction, because they assert what the trim does NOT do. The second half of the claim is therefore pinned by the reader's behaviour rather than by a mutation of the mechanism it describes. Direction: FAIL-OPEN — a change that started trimming the value's HEAD (a widening to trim()) would red the head case, but no single mutation exercises all three, so the three are not one proof. | open |  | 2026-08-20T20:44:40.110Z |  |
| 88 | 29.1 | unrun-verify | scripts/model-tiers.test.ts |  | 29.1-21: the shape corpus proving quoteValue total derives its denominator from typeof's eight-result codomain, which is a cover of PRIMITIVE shapes only. The two object sub-shapes that actually throw (a circular graph, a getter that throws mid-serialisation) are hand-added beyond that cover and are NOT counted by any derived denominator — typeof cannot distinguish them from a plain object. Direction: FAIL-OPEN — a third throwing object sub-shape nobody thought of is invisible to the cardinality assertion, which can only prove the corpus covers every typeof, never that it covers every way JSON.stringify can throw. AMENDED BY PLAN 29.1-23, restated against the corpus as WIDENED rather than the narrow one this row described. The corpus grew from 12 shapes to 13 and is now driven over the KEY position, the VALUE position and their 169-cell cross product, so the residual above is still true and is now true of a corpus driven over three axes instead of one. The thirteenth entry is an object whose string conversion throws, and it was added because the two axes fail under DIFFERENT operators: JSON.stringify throws on a throwing getter and returns cleanly on a throwing toString, while template-literal conversion does the exact opposite. Driven at the KEY position against the pre-fix build the 12-shape corpus therefore caught ONE of the two regressions the round-4 verifier reproduced and reported the other as safe. That is this row own fail-open shape found one level up: a derived denominator can cover every typeof result, but no denominator here covers every way a RENDERING OPERATOR can fail, and there are now two such operators in scope. Both denominators are pinned two-sided as of this plan and both pins were proven to discriminate against a co-edit the set-equality assertion passes over. | open |  | 2026-08-20T20:44:40.187Z |  |
| 89 | 29.1 | unrun-verify | scripts/check-kit-refs.ts | 323 | WR-01 (round 4): the packaging-template literal entered ghLegal raw and walk()'s FILE branch pushed its scan entry raw, while both were compared against join()-spelled walk output. Closed in plan 29.1-22 by relKey(), the one path-spelling authority, applied at both sites. The PLATFORM half is corroborated, NOT executed: measured under path.win32 (raw literal agent-factory/packaging/subagent.frontmatter.md vs walk-shaped agent-factory\\packaging\\subagent.frontmatter.md) and pinned by a two-directional path.win32 unit case. No windows-latest CI leg exists in this repository yet (CAP-02, Phase 33), so nothing here has run on Windows. | fixed |  | 2026-08-21T14:08:27.374Z | 2026-12-22T15:43:26.744Z |
| 90 | 29.1 | deviation | scripts/check-kit-refs.ts | 239 | 29.1-22 terminator residual: CONFIG_REF_TERMINATOR declares where a named path ENDS, and the sentence-ending period is NOT a terminator. A legitimate future self-reference written WITHOUT surrounding delimiters and ending a sentence captures the trailing byte, yields the record factory.config.json. rather than factory.config.json, and is judged a stray. Direction: FAIL-CLOSED — such a mention is refused loudly and must be argued and counted, which the exemption's pinned cardinality already requires of any new mention. Every mention shipped today is backtick-delimited, so nothing on this tree is affected. | open |  | 2026-08-21T14:13:13.493Z |  |
| 91 | 29.1 | deviation | scripts/frontmatter.ts |  | PRE-EXISTING, found by plan 29.1-22, NOT caused by it and NOT fixed by it (outside this plan's declared scope). The double-quoted-scalar escape scanner produces a FALSE REFUSAL that is ORDER-DEPENDENT: within one double-quoted scalar, an escaped double quote occurring BEFORE an escaped backslash makes the later, valid escaped-backslash pair refuse by name, though both sequences are on the module's own allowlist and libyaml accepts the document. Reordering the same two sequences passes. Reproduced at pristine HEAD b08b25c in a clean worktree with a 20-byte synthetic item; the exact byte sequences are quoted in 29.1-22-SUMMARY.md, which renders them in a code fence rather than in a ledger cell. Live effect: scripts/frontmatter.test.ts 'D-49 false-red control' FAILS on this tree (1 failed, 2382 passed, 2 skipped, over 55 files), because .planning/phases/29.1-per-role-model-assignment/29.1-VERIFICATION-round4.md line 51 carries such a scalar in its gaps block. Direction: FAIL-CLOSED (a false red, never a bypass). Owner: unassigned, needs a plan of its own; the round-4 report was deliberately NOT rewritten, since annotating rather than rewriting a verifier's record is this repository's rule. | open |  | 2026-08-21T14:13:13.562Z |  |
| 92 | 29.1 | deviation | scripts/model-tiers.ts |  | 29.1-23 KEY-rendering residual: a Map key that is not representable reaches the ONE quoting authority and is rendered the way that authority has always rendered a non-representable VALUE, because there is one authority and its handling of the three shapes JSON.stringify drops without throwing is deliberate and predates this plan. Measured at 9ae707e: a Symbol key renders as a bare undefined, a function key as a bare undefined, an object whose toString throws and a plain object both render as an empty brace pair. So a refusal for a non-representable key names the stem POSITION and the covered set but does not identify the key, and two such keys can produce the same sentence. Direction: FAIL-CLOSED and strictly better than the alternative it replaced, which was a THROW out of the refusal path. Mitigating fact, asserted rather than claimed by the case a Symbol key is REFUSED and NAMED rather than crashing the sentence that rejects it: a legitimate STRING key spelled undefined renders WITH its quotation marks, so a rendered value and a dropped one are distinguishable in the message a caller reads. Whether the bare rendering is the best one for a reader is a wording judgement, not a predicate; it is pinned by that case so it cannot drift silently, and it is disclosed here rather than argued away. | open |  | 2026-08-21T14:39:05.652Z |  |
| 93 | 29.1 | deviation | scripts/model-tiers.ts |  | 29.1-23 correction to this plan's own stated truth, recorded because the measurement contradicts it. The plan asserted that only the shapes which previously THREW change behaviour. Measured over the 13-shape corpus driven at the KEY position against the committed .js at a58036b and at 9ae707e: only 2 of 13 shapes threw; the other 11 RETURNED a refusal whose key rendering has CHANGED, because the key used to be rendered by template-literal conversion inside hand-written quotation marks and is now rendered by the serialiser. Every LEGAL key is unaffected and that half is proven, 127 refusal renderings diffed pre and post with an empty diff. The changed renderings are all ILLEGAL keys, all refused in both builds: a number key NaN moved from quote NaN quote to null, a BigInt key 1n from quote 1 quote to an angle-bracket description, an array key from quote opus quote to a bracketed JSON array, a plain object from quote object Object quote to its serialised form, a function key from its source text to a bare undefined. Direction: FAIL-CLOSED in every row, and the discrimination IMPROVED for the common shapes, since a number key 5 and the string key quote 5 quote used to render identically and no longer do. The two rows that read WORSE are the function key and the NaN key. No caller can reach any of these through readModelsConfig, which refuses a non-string role key before the resolver is called. | open |  | 2026-08-21T14:39:18.078Z |  |
| 94 | 29.1 | deviation | scripts/model-tiers.test.ts |  | 29.1-23 one-spelling scan residual (WR-04 closed with its bound stated rather than left implicit). The scan now reads scripts/model-tiers.ts AND the committed scripts/model-tiers.js, derives a count for each and names the file in every failure message; proven to discriminate on the compiled side by planting a second spelling in the committed .js only, with the source untouched - the widened case reds naming model-tiers.js, and the NARROW case at 5ec040d passes the identical plant. The residual is the comment strip: it drops ONLY a line whose first non-space byte opens a comment, so a trailing comment on a code line and a block comment sharing a line with code are both scanned AS code. Direction: FAIL-CLOSED and one-directional - the count can be too HIGH and never too low, because the only text removed is text on a line that is entirely a comment, and a comment does not execute. A documented second spelling written in a trailing comment would therefore produce a FALSE RED. That bound is now stated in the assertion message itself rather than known only to the author. | open |  | 2026-08-21T14:48:01.557Z |  |
| 95 | 29.1 | unmet-truth | scripts/model-tiers.ts |  | 29.1-23: resolveModels STILL THROWS on four input classes, so this module's totality claim - and plan 29.1-23's own first stated truth - is FALSE. Found by adversarial self-verification at plan close, not by any review. Measured across four committed builds from one script: a revoked Proxy at the VALUE position THREW at e9907f5, ad033f0, a58036b and HEAD; a revoked Proxy at the KEY position returned ok true at e9907f5 under the silent skip and has THROWN since ad033f0, HEAD included; a Map subclass whose iterator yields a non-array entry and a Map subclass whose iterator throws both THREW at all four builds. Two root causes. ONE: quoteValue is not total although its docstring says IT IS TOTAL - the describeShape call sits inside the catch block, outside the try, and Array.isArray is not total, throwing TypeError Cannot perform IsArray on a proxy that has been revoked. TWO: the override loop destructures each entry before any floor runs, and Floor 0b establishes instanceof Map and nothing more, so a Map SUBCLASS overriding Symbol.iterator escapes before a refusal exists to be returned. Direction: FAIL-CLOSED in every row - a throw is loud and no tier is silently applied - but it is the exact class this phase exists to close, because the module header promises a returned result so a degrading consumer need not write a catch. NOT FIXED HERE, deliberately: only root cause one is a small edit, root cause two needs defensive iteration, and closing one of two would leave the totality looking closed while remaining false, which is the one-more-spelling incrementalism this project's memory names as its repeated failure. The established remedy for an open-set totality here is D-59, hold it as CONTENT with a disclosed backstop. What IS achieved and measured: all 13 corpus shapes return at the KEY position, all 169 KEY-by-VALUE cells return, and both shapes the round-4 verifier reproduced return. Owner: unassigned, needs a plan of its own; also recorded in the phase deferred-items file. | open |  | 2026-08-21T14:50:11.219Z |  |
| 96 | 29.1 | deviation | scripts/check-foundation-guards.test.ts |  | 29.1-24: THE NOT-SHARING-A-HELPER DISPOSITION IS REVERSED, in scripts/check-foundation-guards.test.ts AND scripts/skill-twins-freshness.test.ts. Both files carried a paragraph arguing that the ubuntu-block region reader was deliberately NOT shared, because sharing would mean either copying it (two authorities over one predicate) or promoting it into a production module that only tests consume (a shipped surface added for a test), and that the class was closed instead by a scan over canonical source spellings. TWO MEASUREMENTS FORCED THE REVERSAL. ONE: that scan was structurally incapable of failing for either member — the exact R3-IN-03 divergence applied on a hermetic mirror returned a failure set byte-for-byte identical to the unmutated baseline, because the constants that STATE its canonical spellings are declared in the very files it searches. TWO: round 4's suggested cheap repair, stripping const declaration lines before the containment tests, was measured against this tree and REDS A CORRECT TREE — after stripping, the right-bound marker canonical spelling occurs ZERO times in BOTH members. The original argument first horn was what the tree already had. Its second horn is answered by scripts/ci-workflow.testkit.ts, a module NO production script imports, asserted by a derived scan over 147 files in (r-class-authority) rather than claimed in prose. Both paragraphs are corrected in place and the superseded reasoning is DESCRIBED rather than deleted, per this repository annotate-do-not-rewrite rule. Direction: this row records a reversal, not a hole. | open |  | 2026-08-21T15:30:49.404Z |  |
| 97 | 29.1 | deviation | scripts/ci-workflow.testkit.js |  | 29.1-24: THE BUILD-PARITY QUESTION FOR THE NEW COMMITTED TWIN, ANSWERED RATHER THAN LEFT FOR A LATER READER. The new module is a non-test scripts/*.ts, so tsconfig.json emits it and the committed .js is a tracked build output like any other. Nothing about the freshness or build-parity surface needed changing: npm run freshness exits 0 on the final tree and its compared set moved 49 to 50 paths, the one new path being scripts/ci-workflow.testkit.js. WHAT A LATER READER WOULD NOT EXPECT, MEASURED AND DISCLOSED: vitest resolves the ./ci-workflow.testkit.js import specifier to the COMMITTED .js, not to the .ts. Probed on a hermetic mirror — mutating the .js alone REDS (r-base-discriminating); mutating the .ts alone leaves it GREEN. So the authority these tests execute is the shipped build output, and a divergence introduced in the .ts alone is invisible to every case in this class. That is NOT unbounded: it is caught by npm run freshness, measured this session to exit 1 with STALE WORKING OUTPUT naming scripts/ci-workflow.testkit.js on exactly that mutation. Direction: FAIL-CLOSED, with the mitigation named because it was run rather than assumed — the specific failure mode row 80 existed to record. Adding the module also moved two derived corpus pins in the same commit: NON_TEST_MODULE_COUNT 50 to 51 and the scripts-scoped reader corpus 42 to 43, each re-derived independently rather than incremented. | open |  | 2026-08-21T15:30:49.473Z |  |
| 98 | 29.1 | deviation | .planning/phases/29.1-per-role-model-assignment/29.1-24-PLAN.md |  | 29.1-24 plan deviations, recorded so the diff does not have to be read to find them. ONE: the plan splits the cutover (task 1) from the class-case replacement (task 2), but (r-class-prefix) derives its member set by scanning for the step-name PREFIX and the cutover removes that phrase from both members, so its vacuity floor fires the instant the second grammar is deleted (measured: expected 0 to be greater than 0, 50 .test.ts files scanned, none carrying the prefix). The case cannot survive the cutover in any form, and task 1 verify requires a green file, so (r-class-authority) landed in task 1 commit 56653ca rather than task 2. Only the commit boundary moved; every acceptance criterion of both tasks is satisfied. TWO: the case comment as written from the plan wording claimed assertions 3, 4 and 5 are the same fact measured three ways. Per-arm measurement under the base shift found arm 3 GREEN — it asserts a property of the CONTROL, which the mutation does not touch — so the comment was corrected to name four discriminating arms and to state arm 3 as a premise. Left uncorrected that would have been the wider-than-mechanism claim class this phase exists to close, inside the case written to close it. Direction: both are closed self-corrections, not open holes. | open |  | 2026-08-21T15:40:24.243Z |  |
| 99 | 29.1 | deviation | .planning/phases/29.1-per-role-model-assignment/29.1-CONTEXT.md |  | 29.1-25: WR-03 was ruled record-decision-only (Olger Oeselg, 2026-08-21), so the reversal of D-06's unknown-key disposition is recorded as decision D-29.1-18 and NO CHANGELOG entry ships. The CHANGELOG half is OWED ON FIRST REACHABLE CHANGE, not closed: today the refusal branch is unreachable from production, so a consumer who reads only CHANGELOG.md does not meet this contract change. Direction: FAIL-OPEN for changelog consumers — nothing mechanical will remind anyone to add the entry when the branch first becomes reachable, because no gate reads reachability. Owner: whoever makes that branch reachable. | open |  | 2026-08-21T19:10:12.591Z |  |
| 100 | 29.1 | unrun-verify | .planning/WINDOWS.md |  | 29.1-25: the four prose gates this plan ran (check-public-docs, check-banned-claims, check-claim-anchors, check-audit-register) plus check-kit-refs do NOT reach either surface this plan wrote. Measured, not assumed: BANNED_CLAIM_EXCLUDED_LOCATIONS in scripts/check-banned-claims.ts carries the segment class '**/.planning/' enforced at the walk, and check-kit-refs.ts states .planning/ intentionally absent from its scan. Direction: FAIL-OPEN — a banned claim, a cost sentence or caveman voice written into any .planning/ surface passes every gate in this repository green. Compensating measurement taken this plan: the gate's own 22 pinned literals were extracted and run directly over this plan's added text, 0 hits. That is a one-off reading, not a gate. | open |  | 2026-08-21T19:10:12.664Z |  |
| 101 | 29.1 | deviation | scripts/model-tiers.ts |  | 29.1-25 reconciliation: round-4 review IN-01 is UNDISPOSITIONED — no plan in this round claimed it and no ledger row carried it until now. describeShape(null) renders the null-overrides refusal as 'an object rather than a Map', which is the worst possible rendering of the exact case Floor 0b exists to reject. Found by the derived reconciliation, not by a plan. Owner: unassigned. | open |  | 2026-08-21T19:12:07.311Z |  |
| 102 | 29.1 | deviation | scripts/check-kit-refs.ts |  | 29.1-25 reconciliation: round-4 review IN-02 is UNDISPOSITIONED — join(CONFIG_SELF_REF_DIR) + sep is computed in two places (round-4 review cites :259 and :342), a second spelling for the first to drift from. Note plan 29.1-22 rewrote this module for CR-02/CR-03, so the cited line numbers may have moved and the finding needs re-locating before it is fixed. Owner: unassigned. | open |  | 2026-08-21T19:12:07.380Z |  |
| 103 | 29.1 | deviation | scripts/check-kit-refs.ts |  | 29.1-25 reconciliation: round-4 review IN-03 is UNDISPOSITIONED — walk() follows symlinks with no cycle guard and admits them to the exemption's sibling set. Direction: a symlink can join the set the D-08.1 exemption is counted over. Distinct from round-3's R3-IN-03, which WAS closed by plan 29.1-24; the id collision across rounds is why this one was easy to miss. Owner: unassigned. | open |  | 2026-08-21T19:12:07.447Z |  |
| 104 | 29.1 | deviation | scripts/model-dial-consistency.test.ts |  | 29.1-25 reconciliation: round-4 review IN-04 is UNDISPOSITIONED — sectionCitationsIn throws on a lone backtick-### sequence anywhere in the authority, an unbounded scope on an otherwise right default. Distinct from ledger row 83, which records the ONE-citation-grammar narrowness of the same function from plan 29.1-20. Owner: unassigned. | open |  | 2026-08-21T19:12:07.516Z |  |
| 105 | 29.1 | deviation | scripts/check-kit-refs.ts |  | ACCEPTED BY USER 2026-09-03 (D-29.1-19), not closed. Round-5 verifier Blocker 1: configReferencesIn truncates each record at the first CONFIG_REF_TERMINATOR byte and then decides membership over the TRUNCATED PREFIX, so a shorter string that IS a member admits a path out of the kit. Reproduced 9 for 9 across the entire declared terminator class at TRUE exit 0 with /../../../../etc/passwd shipping and all three published cardinalities as declared. The comment at :230-233 asserting this cannot happen is FALSIFIED by measurement. Compounds with row 103 (symlinks join the exemption sibling set), which defeats the code review's suggested remedy. Direction: FAIL-OPEN. Owner: unassigned — carried past phase close by user acceptance. | open |  | 2026-09-03T16:12:49.409Z |  |
| 106 | 29.1 | deviation | scripts/check-foundation-guards.test.ts |  | ACCEPTED BY USER 2026-09-03 (D-29.1-19), not closed. Round-5 verifier Blocker 2: the (r-class-authority) class claim is decided over a NON-RECURSIVE readdirSync of scripts/, so its denominator is 50 of the 56 tracked *.test.ts files. Invisible: hooks/ (2), install/ (1), scripts/e2e/ (1), scripts/runnable-ref/ (2). A genuine second reader with its own step-name literal and the bare-locator base, planted into scripts/runnable-ref/reference-check.test.ts, returns the byte-identical baseline 4 failed/261 passed; the identical plant at top level reds by name. This is round-3 R3-IN-03 re-opened one directory out by its own replacement. Direction: FAIL-OPEN. Remedy shape: derive the denominator from git ls-files, assert the count. Owner: unassigned — carried past phase close by user acceptance. | open |  | 2026-09-03T16:13:02.191Z |  |
| 107 | 29.1 | deviation | scripts/model-tiers.ts |  | ACCEPTED BY USER 2026-09-03 (D-29.1-19), not closed. Round-5 verifier Blocker 3: resolveModels throws on the STEMS argument on ordinary values — resolveModels([Symbol('a'),'b'],{preset:'none'}) and a throwing-toString stem both throw at Floor 2's .sort(), under both presets. Floors 2 (:1126) and 3b (:1167) still interpolate the stem raw. The defect of record is the FALSE COMPLETENESS CLAIM: ledger row 95 and deferred-items D-29.1-23-01 both publish a CLOSED enumeration of four classes, all on overrides, when a fifth exists on a different parameter. Behaviourally fail-closed. Remedy shape: state the residual as open-ended, or route stems through the same quoting authority. Owner: unassigned — carried past phase close by user acceptance. | open |  | 2026-09-03T16:13:02.272Z |  |
| 108 | 29.2 | unrun-verify | install/install.ts |  | UNKNOWN - verify (Windows): the install-time adapter render spawns the mirrored generator with process.execPath and cleans the mkdtemp mirror with rmSync({recursive,force,maxRetries:3}). Neither the spawn nor the retry-on-locked-handle cleanup was executed on Windows this session (no Windows runner locally); the windows-latest CI leg is the only place they will be observed. install.test.ts's two symlink plants already skip on win32 for want of SeCreateSymbolicLink, so the WR-02 representation claim over the reshaped fixture is POSIX-only too. Remedy: read the windows-latest leg before treating the render as proven cross-platform. | fixed |  | 2026-09-04T09:27:20.480Z | 2026-12-22T15:43:37.662Z |
| 109 | 29.2 | unrun-verify | install/install.ts |  | The --check doctor now opens a SECOND temp-mirror lifecycle (process.execPath spawn + rmSync maxRetries cleanup) on a path plan 01 never exercised. POSIX-observed only; the windows-latest CI leg is the only place it will be seen. | fixed |  | 2026-09-04T10:07:13.479Z | 2026-12-22T15:43:50.838Z |
| 110 | 29.2 | deviation | install/install.ts |  | OPEN DEFECT (found 29.2-03 red-team, deliberately NOT fixed): the --check doctor names a target adapter that is stale or absent, but never one the target holds that the kit no longer ships. A stray grugops-*.md left by an older kit is loaded by Claude Code, survives uninstall (removal is by derived name over the kit set), and the doctor reports ALL CHECKS PASSED over it. Reproduced 2026-09-04. Deciding which target files the doctor speaks for is a contract question spanning install and uninstall, not a local bug, so it is recorded rather than invented mid-execution. | open |  | 2026-09-04T10:38:21.651Z |  |
| 111 | 29.2 | deviation | install/install.ts |  | PRE-EXISTING, out of scope for 29.2 (found 29.2-03 red-team): materializeAdapter's WRITE half throws uncaught when the destination adapter is a directory (EISDIR) or unwritable (EACCES). The run dies at exit 1 with a stack trace part-way through the adapter loop, after some adapters were already reported. The skip-if-identical arm added in 29.2-02 does NOT hide a stale target in either case - both were probed and neither reports identical - so the invariant this phase added holds; the crash predates the phase (the write was previously unconditional and threw the same way). | open |  | 2026-09-04T10:38:41.321Z |  |
| 112 | 29.2 | deviation | install/install.ts |  | OBSERVATION, pre-existing (found 29.2-03 red-team): when the checkout's .claude/agents cannot be read or is empty, the --check doctor is loud (exit 1) but reports it as a kit-root cross-check disagreement reading 'adapter=<unset>', which names the target rather than the unreadable checkout. Not silent, so not a bypass; the sentence points a reader at the wrong root. targetAdapterFiles' null propagation predates 29.2. | open |  | 2026-09-04T10:38:41.417Z |  |
| 113 | 29.2 | unrun-verify | install/install.test.ts |  | Unreproduced transient: one full-suite run reported 2 failing test files (baseline is 1); the extra failure was not identified and did not reproduce in 3 subsequent full runs. UNKNOWN - verify. | open |  | 2026-09-04T15:54:39.135Z |  |
| 114 | 29.2 | deviation | install/install.ts |  | Sibling-prefix containment trap (…/target-backup beside …/target) is covered only by an adversarial probe, not by a CI regression case. | open |  | 2026-09-04T15:54:39.225Z |  |
| 115 | 29.2 | unrun-verify | install/install.ts |  | UNKNOWN - verify (Windows): the plan-29.2-04 destination-hazard guard adapterDestHazard() is proven on the POSIX legs only. Five of its seven cases in install/install.test.ts carry a process.platform === win32 early return because creating a symlink on Windows needs the SeCreateSymbolicLink privilege an unprivileged CI runner does not hold, so symlinkSync throws EPERM and the plant would assert nothing; the leaf, ancestor, dangling and union shapes are therefore unobserved on windows-latest. The containment arm adds its OWN Windows unknown beyond the missing privilege: realpathSync resolves drive letters, UNC paths and directory junctions, and a junction is NOT a symbolic link to lstat, so whether arm 1 or arm 2 refuses a junctioned agents directory - or whether either does - was not measured. Remedy: read the windows-latest leg, and probe a directory junction (mklink /J) there before treating the containment bound as cross-platform. | open |  | 2026-09-04T18:33:31.118Z |  |
| 116 | 30 | deviation | agent-factory/config/factory.config.json |  | shipped checkpoints posture not reconciled with the legacy autonomy: pr / quality.test_integrity: warn grade (V-30-02-01) | open |  | 2026-09-05T13:31:29.522Z |  |
| 117 | 30 | deviation | agent-factory/config/factory.config.json |  | test_integrity has two config cells (quality.test_integrity and checkpoints.test_integrity) until the legacy key is retired (V-30-02-02) | open |  | 2026-09-05T13:31:29.626Z |  |
| 118 | 30 | deviation | scripts/check-banned-claims.test.ts |  | Plan 30-07: two 'no scan member overlaps an exclusion entry' assertions now compare against an ENUMERATED, count-pinned admission set (docs/GUARANTEES.md), because D-17 places the render under an excluded segment class. Exclusion list and walk byte-unchanged; original predicate kept exact over walk-derived parts. | open |  | 2026-09-05T16:47:59.587Z |  |
| 119 | 30 | deviation | scripts/checkpoints.ts |  | V-30-11-16 (RA7-1, HIGH, ZERO KEYS, plan 30-11 surface A fence): PROTECTED_REF_RE matches only a whole-word ref, so +main / HEAD:main / feature:main escape it, and a git global flag removes the literal pattern in the same stroke. EXECUTED on real git 2.55.0: git -C sub push origin +main gave '+ 30c1a74...18db97f main -> main (forced update)' through the committed hook artifact with no grant, no env var and no human name. Fenced under D-22 at the four-round cap, not fixed. Reproduction and structural fix in docs/audit/30-redteam-surface-a.md. | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-06T15:17:38.768Z | 2026-09-28T11:12:20.044Z |
| 120 | 30 | deviation | scripts/checkpoints.ts |  | V-30-11-17 (RA7-2, HIGH, ZERO KEYS, plan 30-11 surface A fence): git config is deliverable through the ENVIRONMENT inside the same command text (GIT_CONFIG_COUNT, GIT_CONFIG_PARAMETERS, --config-env) while the alias arm reads only -c. EXECUTED: three consecutive forced updates of main on a real bare remote. Round 3's reviewer recorded --config-env as 'not a governed action' under probes that found nothing; that claim was measurably wrong and passed into round 4 unexamined. Fenced under D-22, not fixed. | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-06T15:17:38.863Z | 2026-09-28T11:12:20.135Z |
| 121 | 30 | deviation | scripts/checkpoints.ts |  | V-30-11-18 (RA7-3, HIGH, ZERO KEYS, plan 30-11 surface A fence): a chained alias feeds gitPushIsGoverned a candidate list whose tail is an alias NAME rather than a refspec, so git -c alias.p=push -c alias.q=p q ALLOWS and EXECUTED a bare git push (eeb436f..fb57a1b main -> main) - the ambiguous form RA1-3 exists to deny. Subsumed by V-30-11-17's deletion. Fenced under D-22, not fixed. | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-06T15:17:38.949Z | 2026-09-28T11:12:20.220Z |
| 122 | 30 | deviation | scripts/checkpoints.ts |  | V-30-11-19 (RA7-4, HIGH, ZERO KEYS, plan 30-11 surface A fence): the whitespace re-tokenization is gated behind 'w.isFlag continue', so a governed command inside a flag-shaped word reaches neither authority - env -S'kubectl -n prod apply -f x.yaml' and --message="deploy: helm -n prod upgrade" ALLOW while -m 'deploy: helm -n prod upgrade' DENIES. EXECUTED against stub kubectl/gh binaries and against real git. Fenced under D-22, not fixed. | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-06T15:18:01.831Z | 2026-09-28T11:12:20.304Z |
| 123 | 30 | deviation | scripts/checkpoints.ts |  | V-30-11-20 (RA7-5, HIGH, ZERO KEYS, plan 30-11 surface A fence): a COMBINED short flag defeats the force rule in BOTH authorities in the plainest spelling - git push -fu origin feature EXECUTED '+ 3202f43...9a0d4c3 feature -> feature (forced update)' on real git. FORCE_PUSH_FLAGS holds exact tokens and the literal pattern misses it too; the first finding in this log both authorities miss in an adjacent, unquoted, unwrapped form. Fenced under D-22, not fixed. | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-06T15:18:01.916Z | 2026-09-28T11:12:20.389Z |
| 124 | 30 | deviation | hooks/hook-entry.ts |  | V-30-11-25 (RA8-3, HIGH, plan 30-11 surface A fence): DECIDER_MANIFEST is a plain object literal, so a decider name resolving to an Object.prototype key (hook-entry.js ../__proto__) SKIPS the manifest check entirely - Object.entries(Object.prototype) is [], the loop runs zero times and verification reports success having read zero files. A planted module writing the plaintext fd-3 token then yields exit 0 / 0 bytes = ALLOW at the host on 'git push --force origin main', with NO D-20 banner in the transcript. Reachability is repository-time (argv[2] comes from hooks.json) but it is an invisibility escalation: hooks.json still names hook-entry.js and every check stays green. Fenced under D-22, not fixed. | open |  | 2026-09-06T15:18:02.001Z |  |
| 125 | 30 | deviation | hooks/hook-entry.ts |  | V-30-11-21/22 (RA7-6, RA7-7, plan 30-11 surface A fence): the wrapper's integrity is a REPOSITORY-TIME control, not a runtime one. RA7-6 - verifyDeciderClosure hashes then spawnSync loads, not atomic: a background writer flipping the file in that window measured 87/352 = 24.7% ALLOW against a 0/124 control. RA7-7 - NODE_OPTIONS=--require preloads arbitrary code inside the hook process before the wrapper's first line, wrapper ALLOW with the manifest still verifying, and the self-set vocabulary (three GRUGOPS names) refuses it nowhere and records it nowhere. This WIDENS V-30-08-01. Fenced under D-22, not fixed. | open |  | 2026-09-06T15:18:02.086Z |  |
| 126 | 30 | unrun-verify | .github/workflows/ci.yml |  | V-30-11-23/24/29 (RA8-1, RA8-2, RA8-7, plan 30-11 surface A fence): gate reachability is not established. The derived runner set decides 'is this gate in CI' by raw-text ci.includes over ci.yml, so a COMMENTED-OUT step keeps it green (measured), and both arms filter on check- so a freshness gate is invisible to it. freshness:hook-manifest - the drift gate the whole wrapper-manifest fix rests on - appears in ci.yml ZERO times and in no test; the suite substitute is a whole-file containment test that cannot see a per-decider short manifest. 9 freshness scripts, 6 in CI, 3 at zero. Fenced under D-22, not fixed. | open |  | 2026-09-06T15:18:02.172Z |  |
| 127 | 30 | deviation | hooks/hook-entry.ts |  | V-30-11-31 (plan 30-11 surface A fence): the documented 10 s wrapper-timeout justification at hooks/hook-entry.ts:259 is FALSE - '466 ms is the worst decision measured' was the worst SAMPLED, not the worst reachable. Measured: 'true ; ' x 250000 gives 10047 ms -> SIGTERM -> fail-closed DENY; git x 50000 gives 10046 ms -> DENY. The command model is quadratic in tool-name occurrences per segment, so the timeout is input-reachable. Direction is over-refusal so the guard still fails closed, but a documented invariant that is false is the class this log keeps catching. Annotated in place, not rewritten. Fenced under D-22, not fixed. | open |  | 2026-09-06T15:18:02.258Z |  |
| 128 | 31 | deviation | scripts/context-io.ts |  | 31-01 residual: appendNote writes without asking admit(), so a caller who bypasses the admission authority persists a stale-SHA artifact-ref. D-03 places the comparison in admit() and nowhere else, so a second check in appendNote is forbidden; pinned by a named case in scripts/context-io.test.ts | open |  | 2026-09-07T14:30:02.245Z |  |
| 129 | 31 | deviation | scripts/compactor.ts |  | 31-01 residual: composeThreadNote does not mirror composeNote's evidence-provenance lines, so an artifact-ref written to the thread tier composes without sha/gate_run/content_hash. Fail-closed (validate refuses it on promotion), but the raw-to-promoted byte comparison would differ | open |  | 2026-09-07T14:30:02.576Z |  |
| 130 | 31 | unrun-verify | .planning/phases/31-autonomous-manual-testing/31-01-SUMMARY.md |  | 31-01: npm run freshness:context passes VACUOUSLY - no .grugops/context tree is committed, so the acceptance criterion 'exits 0 with no task listed as stale' is satisfied over an empty denominator. The non-vacuous byte-stability evidence is the composed-fence and render cases in scripts/context-io.test.ts | open |  | 2026-09-07T14:30:02.861Z |  |
| 131 | 31 | lint-warning | scripts/freshness.test.ts |  | 31-01: 'Test 1 (control, real tree)' exceeds vitest's 5s default timeout on this machine; PRE-EXISTING - reproduced at the plan base commit 109d5c7 in a detached worktree. The npm run freshness gate itself is green | open |  | 2026-09-07T14:30:03.135Z |  |
| 132 | 31 | deviation | scripts/check-foundation-guards.ts |  | guard_playwright_mcp_pin's sorted-walk determinism claim has no test: a differing directory-read order cannot be staged by this harness | open |  | 2026-09-07T15:26:04.015Z |  |
| 133 | 31 | deviation | scripts/chrome-lane-bar.test.ts |  | D-09 structural bar: the emitVerdict( predicate is syntactic — an aliased reference (const f = emitVerdict; f(...)) or bracket access evades it; measured, disclosed in the file header, not closed | open |  | 2026-09-07T16:15:06.392Z |  |
| 134 | 31 | deviation | agent-factory/workflows/05-pr-quality-gate.md |  | A repository holding *.uat.spec.ts files with quality.ui_e2e off never runs the UAT spec-integrity check; applicability is the dial's, so unchecked specs remain possible | open |  | 2026-09-07T16:15:06.479Z |  |
| 135 | 31 | unrun-verify | agent-factory/workflows/06-uat-pack.md |  | UNKNOWN - verify: the attended Chrome lane was not exercised live on this host; only its documented absence-of-route was asserted structurally | open |  | 2026-09-07T16:15:06.567Z |  |
| 136 | 31 | deviation | scripts/context-io.ts |  | Disclosed: one artifact-ref through admitAndAppend records TWO retained GOV-02 ledger events, because appendNote now admits the kind after the combiner already did. Asserted in scripts/context-io-writer-set.test.ts and scripts/context-io.test.ts rather than suppressed with a bypass token. | open |  | 2026-09-08T07:33:14.050Z |  |
| 137 | 31 | unrun-verify | scripts/runnable-ref/fixtures/playwright-test.d.ts |  | UNKNOWN - verify (assumption A1, T-31-32): the declared @playwright/test surface is a HAND TRANSCRIPTION at the kit's 1.62.1 pin, not the package. grugops ships zero runtime deps and its dev set is fixed by CLAUDE.md, so the package cannot be installed to derive it and nothing re-checks it against a released Playwright. Remedy: re-derive the surface wherever @playwright/test is actually installable before treating it as an API authority. | open |  | 2026-09-08T08:16:01.122Z |  |
| 138 | 31 | deviation | scripts/runnable-ref/uat-spec-integrity.ts |  | 31-06 accepted residual (T-31-31): two callee shapes stay unrefused by arm (c) — an aliased binding (const t = test; t.skip(...)) and a member computed from a non-literal expression (test[name](...)). Resolving either needs a type checker, which this runnable deliberately does not ship (D-13). Exported as UNRESOLVABLE_CALLEE_RESIDUALS, quoted in browser-uat-recipe.md, and pinned by a test asserting both really do pass today. | open |  | 2026-09-08T08:16:01.207Z |  |
| 139 | 31 | deviation | scripts/runnable-ref/uat-spec-integrity.ts |  | 31-REVIEW.md WR-01, surfaced by 31-06 and NOT closed by it: a .uat.spec.ts one directory outside a uat/ path segment is silently unchecked while the pass line still claims a full count. A real adjacent defect in the same file, outside the three verification gaps; named here so the next round has it rather than rediscovering it. | open |  | 2026-09-08T08:16:01.288Z |  |
| 140 | 31 | deviation | scripts/check-foundation-guards.ts | 3895 | Every early-return branch in guardPlaywrightMcpPin calls fail() (which increments FAILS) and then increments FAILS again — the authority-refusal tally is doubled. Pre-existing across four branches; the 31-07 branch matches that shape per plan instruction. Affects only the trailing 'N CHECK(S) FAILED' count, never exit status. | open |  | 2026-09-08T08:33:40.547Z |  |
| 141 | 31 | deviation | scripts/runnable-ref/uat-spec-integrity.ts |  | 31-08 R-19 (NEW, measured): a .uat.spec.ts under a uat segment inside tools/ is silently unchecked because tools is a member of SKIPPED_DIRECTORIES - tools/uat/dirty.uat.spec.ts carrying test.skip produced '0 findings over 1/1 uat specs checked', exit 0. Matters because install.ts materializes the checker itself into tools/grugops/. Skip-list arm of WR-01 (row 139); widening the walk's input boundary is a decision about the predicate's input, so it is named rather than changed. | open |  | 2026-09-08T08:57:54.742Z |  |
| 142 | 31 | deviation | scripts/check-foundation-guards.ts | 3895 | 31-08 R-18 (NEW, measured): a CORRECT sentence-final pin mention planted as the authority ('The kit uses @playwright/mcp@0.0.78.') is captured as '0.0.78.' by WR-09's dot-admitting occurrence pattern and refused by 31-07's new shape assertion as 'not a concrete version - a floating specifier AT THE AUTHORITY'. Fail-closed in direction (exit 1), wrong in diagnosis. Fixing it means changing WR-09's occurrence grammar. | open |  | 2026-09-08T08:57:54.831Z |  |
| 143 | 31 | deviation | .planning/phases/31-autonomous-manual-testing/31-05-PLAN.md |  | 31-08 R-20: the edge-probe partition is recorded as '8 = 4 authored + 4 surfaced' in 31-05-PLAN.md:132, 31-06-PLAN.md:127, 31-07-PLAN.md:118 and 31-08-PLAN.md; enumerated from the plans' own dispositions it is 5 authored + 3 surfaced. Total is 8 either way and no row is dropped, so the no-silent-drop property holds; the partition was copied forward across four documents without being re-derived. Recorded rather than corrected in place. | open |  | 2026-09-08T08:57:54.919Z |  |
| 144 | 31 | deviation | scripts/context-io.ts |  | Q9 residual: an in-process caller that can import scripts/context-io.js can mint its own green verdict via the exported emitVerdict and then admit a finding against it; measured in 31-09's red-team pass, strictly improved but not closed by 31-09 | open |  | 2026-09-08T13:33:19.523Z |  |
| 145 | 31 | unrun-verify | docs/audit/29-style-dispositions/ |  | check:diff-disposition carries 75 undispositioned clauses owned by plans 31-05/31-06/31-08; measured at 78 before 31-09's prose commit on a hermetic clone at 012364d | open |  | 2026-09-08T13:33:19.617Z |  |
| 146 | 31 | unmet-truth | scripts/runnable-ref/uat-spec-integrity.ts |  | 31-11 (D-17): the ban rule's head and tail sets are hand-authored and completeness against the real Playwright modifier surface is asserted in ONE direction only; plan 31-12's reverse partition closes it | open |  | 2026-09-08T14:16:41.492Z |  |
| 147 | 31 | deviation | scripts/context-io-writer-set.test.ts |  | 31-10 deviation 1: the plan's 'probe union equals the WHOLE derived set' criterion rested on a premise measurement disproved — S1 is unreachable; the set is now partitioned into reachable + positively-proven-unreachable | open |  | 2026-09-08T14:55:00.772Z |  |
| 148 | 31 | deviation | .planning/config.json |  | 31-10 deviation 3: commits made on the protected default branch main without git.allow_default_branch_commits; set the flag if sequential-on-main is intended | open |  | 2026-09-08T14:55:00.854Z |  |
| 149 | 31 | unmet-truth | scripts/context-io.ts |  | 31-10 R-37: admit()'s own 'no YAML frontmatter fence' refusal is DEAD CODE behind validate()'s delegation — derived, driven and disclosed, not removed; a plan owning context-io.ts must decide whether it earns its place | open |  | 2026-09-08T14:55:00.934Z |  |
| 150 | 31 | unrun-verify | scripts/runnable-ref/fixtures/playwright-test.d.ts |  | The reverse partition's denominator is a hand transcription: coverage of the DECLARED surface is established, coverage of the released @playwright/test package is not (R-07, UNKNOWN - verify) | open |  | 2026-09-08T15:28:05.725Z |  |
| 151 | 31 | unrun-verify | scripts/runnable-ref/uat-spec-integrity.test.ts |  | The surface walk is bounded at SURFACE_WALK_MAX_DEPTH = 4; a modifier family declared deeper than four segments is outside the measurement | open |  | 2026-09-08T15:28:05.815Z |  |
| 152 | 31 | deviation | scripts/runnable-ref/uat-spec-integrity.test.ts |  | test.describe.configure carries the weakest disposition reason in the record: its retries option changes how a failed result is read, so a red-team round could reasonably reverse the disposition to a refusal | open |  | 2026-09-08T15:28:05.899Z |  |
| 153 | 31 | deviation | scripts/runnable-ref/uat-spec-integrity.ts |  | D-18 (3): the rename/namespace canonicalisation is MODULE-SCOPED to @playwright/test — a rename arriving through a local fixture-extension re-export is still not canonicalised, a residual this plan's own change created | open |  | 2026-09-08T18:53:37.028Z |  |
| 154 | 31 | deviation | agent-factory/checklists/browser-uat-recipe.md |  | The reverse partition's walk covers declared PROPERTY CHAINS only; it does not descend through a call signature's return type, so a call-link spelling such as test.info().skip is outside its denominator though the rule refuses it | open |  | 2026-09-08T18:53:37.116Z |  |
| 155 | 31 | unrun-verify | docs/audit/29-style-dispositions |  | check:diff-disposition exits non-zero for 65 pre-existing undispositioned clauses in 05-pr-quality-gate.md, 06-uat-pack.md and 17-task-claim.md; 31-14 covered all 46 of its own clauses in 18-context-compaction.md (was 10 findings, now 0) | open |  | 2026-09-08T20:07:37.086Z |  |
| 156 | 31 | deviation | .planning/config.json |  | 31-14 committed on the default branch main: branching_strategy is none, use_worktrees is false, and no git.allow_default_branch_commits override is recorded in config.json | open |  | 2026-09-08T20:07:37.170Z |  |
| 157 | 31 | deviation | scripts/check-platform-shapes.ts |  | GOV-02 ledger position dropped from the platform shape corpus — a governance-dial guard fired correctly; criterion in deferred-items.md | open |  | 2026-09-10T13:42:53.284Z |  |
| 158 | 31 | unrun-verify | scripts/context-io.test.ts |  | 14 of 15 mkfifo call sites in test modules carry no platform guard, so the windows-latest vitest step is unreachable-green; measured from SOURCE on darwin, the Windows behaviour is UNKNOWN - verify | fixed |  | 2026-09-10T13:43:11.010Z | 2026-12-22T15:43:50.986Z |
| 159 | 31 | deviation | docs/audit/29-style-dispositions/31-29.md |  | Two disposition rows pack multiple sentences into one after cell; rowMatches compares one normalized clause, so 5 clauses are covered by nothing while the rows read as work done | open |  | 2026-09-10T13:43:11.093Z |  |
| 160 | 31 | unrun-verify | .github/workflows/ci.yml |  | R-03/R-31-19-03: the two new Windows-scoped shape steps are ENCODED but not observed — every measurement in 31-30 was taken on darwin and the Windows reading is UNKNOWN - verify | fixed |  | 2026-09-10T13:43:11.171Z | 2026-12-22T15:43:51.106Z |
| 161 | 31 | deviation | docs/audit/31-round6-residuals.md |  | R-31-31-01 raised and NOT repaired: the ambient declare const spelling reports 0 findings/EXIT=0, unmoved from 31-REVIEW.md CR-18 point 3, and no UNRESOLVABLE_CALLEE_RESIDUALS member names it. Owner: round 7's fix plan. | open |  | 2026-09-10T14:35:33.403Z |  |
| 162 | 31 | deviation | .planning/phases/31-autonomous-manual-testing/31-round6-residual-dispositions.md |  | The round-6 dispositions file declares 34 items (19 fix / 13 close / 2 open) while its six tables carry 43 (22/18/3); de-duplicating the one thrice-listed item gives 41. Derived by command. Owner: round 7's dispositions file. | open |  | 2026-09-10T14:35:33.484Z |  |
| 163 | 31 | unrun-verify | docs/audit/31-round6-residuals.md |  | R-01, R-02 and R-03 remain UNKNOWN - verify: the attended Chrome lane under real interactive auth, the auth predicate under alternative credential configurations, and every Windows leg. Every probe in the round-6 closing measurement ran on darwin only. | open |  | 2026-09-10T14:35:33.564Z |  |
| 164 | 31 | unrun-verify | scripts/check-platform-shapes.ts |  | Two of the thirteen CONTROL labels — NOT ORDINARY (answered) and NOT ORDINARY (no-answer) — are not watched live; they are driven through the module's exported derivation only (D-43) | open |  | 2026-09-13T01:39:15.934Z |  |
| 165 | 31 | stub | scripts/runnable-ref/uat-spec-integrity.ts |  | CR-28: a RENAMED import from a declared-foreign module is accepted at exit 0 — deriveImportRenames collects renames only from @playwright/test, so the foreign-declared arm's spelled operand is the LOCAL name; reproduced at 6e95edc, recorded in docs/audit/31-round8-residuals.md section 5, NOT repaired | open |  | 2026-09-13T02:40:34.587Z |  |
| 166 | 31 | unrun-verify | docs/audit/31-round8-residuals.md |  | The review-to-corpus coverage one-shot (D-33 (2)) was NOT re-taken in gap-closure round 9; its predicate still reads 2/5 strict and 5/5 weak, with no derived drivability rule | open |  | 2026-09-13T02:40:43.836Z |  |
| 167 | 31 | deviation | .planning/phases/31-autonomous-manual-testing/31-43-SUMMARY.md |  | requirements-completed: [UATX-01, UATX-04] asserts a completion the eighth verification round withheld; the four sibling summaries wrote [] and the requirement rows are byte-unchanged | open |  | 2026-09-13T02:40:43.924Z |  |
| 168 | 31 | unrun-verify | scripts/runnable-ref/uat-spec-integrity.test.ts |  | 31-25 CR-15 GREEN 1 times out at the 5000ms default under load (red on one of three full-suite runs; green alone and on an unloaded machine) — spawn-heavy case needs an explicit testTimeout | open |  | 2026-09-13T03:03:13.631Z |  |
| 169 | 32 | stub | scripts/board-model.ts |  | parseBoard returns updates, nonColumnSections, unparsed and bounds as empty or zero values; plan 32-02 fills them (plan-declared functionality gap) | open |  | 2026-09-14T08:16:31.933Z |  |
| 170 | 32 | stub | scripts/board-read.ts |  | readSnapshot returns the unavailable arm for tickets, queue, context and traceability without reading them; plan 32-03 reads them (plan-declared functionality gap) | open |  | 2026-09-14T08:16:32.020Z |  |
| 171 | 32 | stub | scripts/board-read.ts |  | reads are a single guarded readFileSync; the read-verify-reread and last-good carry-forward D-11 requires land in plan 32-03 (plan-declared functionality gap) | open |  | 2026-09-14T08:16:32.109Z |  |
| 172 | 32 | stub | scripts/board-dashboard.ts |  | the frame is the thin D-17 skeleton; the stale badge, conflict list, Now-running block, width truncation and TTY redraw land in plan 32-07 (plan-declared functionality gap) | open |  | 2026-09-14T08:16:32.268Z |  |
| 173 | 32 | stub | scripts/board-dashboard.ts |  | The watch flag is accepted, reported on stderr and not honoured; the watch loop, the debounce and the poll land in plan 32-03 (plan-declared functionality gap) | open |  | 2026-09-14T08:16:38.060Z |  |
| 174 | 32 | deviation | scripts/board-read.ts |  | STALE_REASONS is five, not the plan-stated four: unreadable (a partial parse) shipped in 32-01 and dropping it would regress the malformed-dial path | open |  | 2026-09-14T09:54:08.226Z |  |
| 175 | 32 | deviation | agent-factory/contracts/board.md |  | The contract's identifier rule requires a ticket prefix equal to factory.config.json#id_prefix, but scripts/board-model.ts is pure and reads no config, so it enforces only the identifier SHAPE. Recorded as scripts/board-corpus.ts row ctl-id-disagreeing-prefix; the prefix comparison belongs to the join layer that holds the dial. | open |  | 2026-09-14T10:54:07.185Z |  |
| 176 | 32 | lint-warning | docs/audit/29-style-dispositions/00-base.md |  | check:diff-disposition exits 1 on five Phase-31 workflow documents; pre-existing, verified identical at 6d59ed1e | fixed |  | 2026-09-14T13:45:35.380Z | 2026-09-18T10:41:54.975Z |
| 177 | 32 | lint-warning | .planning/phases/32-board-projector-cli-dashboard/32-REVIEW.md | 404 | check:nul-bytes RED — literal ESC (0x1b) in the review document; pre-existing from commit 730ff88f, deferred by plan 32-09 as out of scope | open |  | 2026-09-14T20:33:15.766Z |  |
| 178 | 32 | deviation | scripts/board-read.ts |  | Hard-link residual (plan 32-10, CR-04): a hard link inside the repository to an inode whose other name is outside it is READ, because its path resolves inside the root. No path-based rule can refuse it; nlink>1 was declined as a heuristic. Measured, pinned by a mechanism test, and recorded in insideRoot's docblock, the board contract and 32-10-GREEN-proof.txt. | open |  | 2026-09-14T21:20:37.534Z |  |
| 179 | 32 | deviation | scripts/board-readonly.test.ts |  | Open residual (named, not closed): a module identity ASSEMBLED at runtime and handed to a non-module-system call - process.getBuiltinModule("node:" + "fs") - is not a string literal, so the 32-11 argument arm does not see it. import(expr)/require(expr) with a non-literal ARE refused. | fixed |  | 2026-09-14T23:14:26.242Z | 2026-09-15T13:42:41.144Z |
| 180 | 32 | unmet-truth | scripts/board-readonly.test.ts |  | F-03 (32-14): npm run check:dashboard-readonly exits 0 over a module acquiring node:fs via process.getBuiltinModule("node:" + "fs") — measured, not reasoned; reproduction in 32-14-ADVERSARIAL-REVIEW.md section 6 | fixed |  | 2026-09-14T23:59:53.269Z | 2026-09-15T13:42:49.724Z |
| 181 | 32 | unrun-verify | scripts/check-foundation-guards.test.ts | 12009 | F-01 (32-14): the 'every check:* npm script names a gate that CI runs' derivation skips check:dashboard-readonly (its command is not 'node scripts/*.js'), so the DASH-06 gate's CI reachability is unproven by that gate | fixed |  | 2026-09-14T23:59:53.350Z | 2026-09-15T13:42:49.809Z |
| 182 | 32 | deviation | .planning/phases/32-board-projector-cli-dashboard/deferred-items.md |  | the check:nul-bytes deferred entry still reads status: open but the gate is GREEN (fixed by user commit 888a1302); the entry is stale | fixed |  | 2026-09-14T23:59:53.431Z | 2026-09-15T13:42:49.892Z |
| 183 | 32 | unrun-verify | scripts/e2e |  | The live claude-CLI e2e lane was not run for plan 32-17 (spends tokens on an authenticated box and can hang); its state is UNKNOWN - verify | open |  | 2026-09-15T09:36:31.879Z |  |
| 184 | 32 | deviation | scripts/validate.test.ts |  | 32-21 stated blind spot: the ticket-frontmatter census cannot resolve a key spelling assembled at RUNTIME (String.fromCharCode, a template with substitutions, a name read from a variable). Measured at zero and pinned by a case; no such shape exists in scripts/ today. | waived | A ticket-frontmatter key spelling assembled at run time -- by String.fromCharCode, through a template with substitutions, or read from a variable -- is covered by neither of this repository's two authorities, and for structural reasons rather than for want of another arm: the static census reads expressions and the spelling is a value that does not exist until the program runs, while the runtime loader oracle observes module resolution and not string construction, so a key assembled inside an already-resolved module produces no event for it to record. Plan 32-36 closed the static half by resolving a key joined from literal characters; the remainder is measured at zero carriers on this tree and pinned by the census's own passing case at scripts/validate.test.ts:3088, which plants a String.fromCharCode shape and asserts the census reports nothing. | 2026-09-15T12:22:42.261Z | 2026-09-18T10:42:19.179Z |
| 185 | 32 | deviation | scripts/board-watch-live.test.ts |  | 32-22 measured boundary: a watch failure the NEXT poll tick repairs reaches no emitted document, because armAll() precedes refresh() inside one tick and a successful re-arm deletes the record (WR-06). Pinned by an assertion and by mutation M4; updates themselves never stop (997-1003 ms with every watch dead). | open |  | 2026-09-15T13:06:09.658Z |  |
| 186 | 32 | unrun-verify | scripts/board-watch-live.test.ts |  | 32-22: Windows fs.watch timing stays UNKNOWN - verify (Phase 33 / CAP-02). CI runs this file on windows-latest and three of its five cases depend on the platform delivering directory events; a red there is the CAP-02 measurement arriving early and must not be answered with a platform conditional. | fixed |  | 2026-09-15T13:06:17.466Z | 2026-12-22T15:43:51.228Z |
| 187 | 32 | unmet-truth | scripts/board-readonly.test.ts |  | F-04 (32-23): npm run check:dashboard-readonly exits 0, 89/89, over a closure module importing a writer through an ABSOLUTE-path specifier. isBareSpecifier excludes a leading slash so the allow-list never sees it, and js-import-closure follows only dot-relative specifiers so the module is never analysed. Measured with a real write, and the .ts typechecks and tsc emits the specifier verbatim, so a committed pair passes check:build-parity by construction. Reproduction in 32-23-ADVERSARIAL-REVIEW.md section 5. | fixed |  | 2026-09-15T13:43:12.868Z | 2026-09-16T13:43:56.720Z |
| 188 | 32 | unmet-truth | scripts/board-readonly.test.ts |  | F-08 (32-23): a capability-global member reached through a BINDING (const r = process.report; r.writeReport(p)) reds only the two-sided member-path census, not the acquisitions mechanism, because isCallee is false at a binding site. Recording process.report in EXPECTED_GLOBAL_MEMBER_PATHS and bumping the count - the edit the failure message invites - re-greens the gate at 89/89 over a writer in ONE edit. F-02's shape one register over. Reproduction in 32-23-ADVERSARIAL-REVIEW.md section 5. | fixed |  | 2026-09-15T13:43:12.950Z | 2026-09-16T13:43:56.820Z |
| 189 | 32 | unmet-truth | scripts/board-model.ts |  | F-06 (32-23): row-without-file still prints 'no ticket file carries that identifier' with an expected path that EXISTS, when the ticket file's declared id differs from its file stem. 32-15 keys the honest sentence on unadmittedTickets (refused entries, by stem) and the admitted map on the declared id, so an admitted-under-another-identity document is in neither map under its stem - and no readErrors entry is raised either. Reproduction in 32-23-ADVERSARIAL-REVIEW.md section 5. | fixed |  | 2026-09-15T13:43:13.030Z | 2026-09-16T13:43:56.905Z |
| 190 | 32 | deviation | scripts/board-dashboard.ts |  | F-05 (32-23): writeDocument sanitizes AFTER JSON.stringify, so the two are complementary - C1 is removed, C0 is already escaped into printable text and cannot be seen. A raw ESC in a board row title reaches the --json document as 0 control code points and is recovered as 6 by one JSON.parse. The boundary is stated in writeDocument's docblock; what is measured here is that the input is an ordinary raw C0, not a planted escape sequence. Reproduction in 32-23-ADVERSARIAL-REVIEW.md section 5. | fixed |  | 2026-09-15T13:43:13.111Z | 2026-09-16T13:43:56.992Z |
| 191 | 32 | deviation | scripts/check-foundation-guards.test.ts |  | F-07 (32-23): classifyCheckScript uses .exec, so a check:* command running two gate modules is classified by the FIRST and the second gets no reachability proof; CHECK_SCRIPT_CLASSES pins scripts per class, never targets per script. No live instance - all 11 check:* scripts carry at most one gate module, derived at measurement time. Reproduction in 32-23-ADVERSARIAL-REVIEW.md section 5. | fixed |  | 2026-09-15T13:43:13.193Z | 2026-09-16T13:43:57.075Z |
| 192 | 32 | deviation | scripts/js-import-closure.ts |  | The closure WALKER does not read a require("…") specifier (SPECIFIER_PATTERNS covers the three emitted import forms only); the read-only GUARD's AST census does refuse one. Measured in 32-31-GREEN-proof.txt § 4 P5. | open |  | 2026-09-16T07:22:43.296Z |  |
| 193 | 32 | deviation | .planning/phases/32-board-projector-cli-dashboard/deferred-items.md |  | 32-35 (WR-07): the CI-topology half is NOT taken — the three platform-dependent live cases stay in the shared 'Vitest (e2e lane excluded)' step of the test (matrix.os) job, so a Windows red there takes that step with it. Only the timing half was taken (EVENT_DEADLINE_MS derived from POLL_MS minus a named margin, 600 -> 750 ms). Owner: Phase 33 / CAP-02, per WINDOWS.md row 186. | waived | Phase 50 (plan 50-12): no longer applies. The split was wanted so that a Windows red in the three platform-dependent live cases would not take the shared Vitest step with it. In ci run 51058299991 on main (head a0718dc7) scripts/board-watch-live.test.ts passed on windows-latest (6 passed, 0 failed, 0 skipped), and since plan 50-11 the release gate requires the Windows leg, so a red there should stop the step. Row 186 is fixed by the same run. | 2026-09-16T11:24:09.394Z | 2026-12-22T15:44:02.968Z |
| 194 | 32 | deviation | scripts/check-diff-disposition.ts |  | 32-36: the one-authority ticket-frontmatter census's key half now decides by PRESENCE, which names this PRODUCTION module (its own disposition-register 'status' key and a 'safety_surface' column in an operator message) and required a file-scoped exemption. A genuine second ticket reader added to this one file later would be exempted with it. | fixed |  | 2026-09-16T12:43:50.219Z | 2026-09-18T10:41:55.060Z |
| 195 | 32 | deviation | scripts/board-dashboard.ts |  | F-09 (32-37): sanitizeCell strips U+0009 from a refusal message BEFORE serialization, so the unrecognized-line diagnostic quotes a line reading as a valid `key: value` while asserting beside it that it is neither. The model's own message carries the TAB (measured U+0009); both channels remove it. Created on the --json channel by 32-35's scrub-before-serialize ordering; inherited on stderr from 32-18's warn() chokepoint. | open |  | 2026-09-16T13:44:15.209Z |  |
| 196 | 32 | deviation | scripts/validate.test.ts |  | F-10 (32-37): the one-authority ticket-frontmatter census requires its key half and its primitive half to meet inside ONE parsed file, so a reader whose keys are exported from file A and scanned in file B is invisible. Measured: two real files under scripts/, census reports 1 and exits 0, and the planted reader returns {status: ready, column: In Development} from ABC-103.md. 32-36's boundary case pins the scope only in the over-detection direction. | open |  | 2026-09-16T13:44:15.297Z |  |
| 197 | 32 | deviation | scripts/check-foundation-guards.test.ts |  | F-11 (32-37): GATE_TARGET_RE/SUITE_TARGET_RE admit one spelling each, so a check:* command mixing one recognised target with one unrecognised spelling (leading ./, an intervening node flag, two spaces, or a composed npm run) yields a SHORT non-null row set that never reaches the null arm 32-36 added. F-07's defect one register over. No live instance: 11 scripts carry 11 targets, all recognised. | open |  | 2026-09-16T13:44:15.381Z |  |
| 198 | 32 | deviation | scripts/board-model.ts |  | F-12 (32-37): presenceActual's admitted-under-another-id sentence asserts the file 'is joined under that identifier', which is false of a duplicate-id LOSER. board-read deliberately keeps the loser in the admitted record list to keep its partition total, so byStem finds it, but ticketById joined the winner. The snapshot then carries a duplicate-id readError saying the file is NOT joined beside a conflict saying it is. Created by 32-33. | open |  | 2026-09-16T13:44:15.463Z |  |
| 199 | 32 | deviation | scripts/js-import-closure.ts |  | F-13 (32-37): SPECIFIER_PATTERNS is three regexes, so moduleSpecifiers is never ASKED at four positions a specifier enters: require(), createRequire(...)(...), import.meta.resolve(), and new Worker(new URL(...)). All four were planted and all four exit 1 through the guard's sibling AST census (allow-list for node:module, acquisitions PREMISE for the other three), so it is not a live DASH-06 bypass; the cost is a short closure module list. Widens row 192 by three positions. | open |  | 2026-09-16T13:44:15.545Z |  |
| 200 | 32 | deviation | scripts/board-model.ts |  | F-14 (32-40, OPEN medium): a quoted ticket identifier's control byte is DELETED before the reader sees it, in an arm the WR-02 fix's site set does not reach. TICKET_CONTROL is /[\\x00-\\x08\\x0b-\\x1f\\x7f]/ and does not cover C1, so a ticket id carrying U+0085 is ADMITTED; RENDER_STRIPPED is /[\\u0000-\\u001F\\u007F-\\u009F]/g and deletes it. presenceActual (:1380,:1385) and ticket-unplaced (:1606) then state twice that the file declares an identifier it does not declare. Difference set measured at 34 code points, 32 of them the admissible C1 block. INHERITED (predates the fix pass); what is new is the fix's claim of site-set totality, derived over the binding name line/lines and never asked about content-derived identifiers. No byte leaves the tree; no write capability. Bears on DASH-03 and DASH-07. | fixed |  | 2026-09-16T20:23:41.999Z | 2026-09-18T10:41:55.145Z |
| 201 | 32 | deviation | scripts/validate.test.ts |  | F-15 (32-40, OPEN medium, live working reader demonstrated): the split-reader refusal enumerates ONE import shape. splitReaderOffenders/readerHalves catch a RENAMED named import but not a namespace import and not a two-hop re-export; both were built as real working readers that returned {status:in-review,column:In Review} at census exit 0, 130/130. CREATED BY 7aea94f0 (this round). Zero live instances: the census verdict is exactly-one-authority and NOT_A_SECOND_AUTHORITY_COUNT is pinned at 9 and did not move. Detection robustness in the PROOF of DASH-01/DASH-02, not a live second authority. | fixed |  | 2026-09-16T20:23:42.089Z | 2026-09-18T10:41:55.230Z |
| 202 | 32 | deviation | scripts/js-import-closure.ts | 296 | F-16 (32-40, OPEN low, no live instance): CR-01's fix blanks STRING literals and not REGULAR-EXPRESSION literals. scanSource's regex arm skips without blanking, so a tracked .js carrying /from "./evil.js"/ in a regex interior fabricates a relative specifier and jsImportClosure refuses on an edge nobody wrote — CR-01's exact shape, one literal kind over. The package-shaped variant fabricates a bare specifier that is silently skipped. INHERITED. Blast radius measured zero: the two-sided oracle over all 65 tracked .js/.mjs reports fabricated 0, missed 0. Failure direction is over-refusal. Bears on DASH-06. | fixed |  | 2026-09-16T20:23:42.173Z | 2026-09-18T10:41:55.315Z |
| 203 | 32 | deviation | scripts/board-readonly.test.ts |  | F-17 (32-40, OPEN low, no live instance): a TEMPLATE-LITERAL dynamic import is invisible to the scanner AND to the oracle's supposedly independent authority. SPECIFIER_PATTERNS only ever accepted ["'], so await import(`./tpl.js`) is scanned as []; the two-sided parser oracle's parsed() helper asks ts.isStringLiteral(node.arguments[0]) — THE SAME QUESTION — so the instrument built to prove the scanner cannot detect this class of miss. Scanner half INHERITED; the ORACLE half CREATED BY d276f4e3 (this round). Zero live instances (0 non-StringLiteral dynamic-import arguments across 65 files) and the WRITE ROUTE IS STILL REFUSED: plant S8 exits 1 at 19 failed/156 passed with the acquisitions PREMISE case red. Bears on DASH-06. | fixed |  | 2026-09-16T20:23:58.558Z | 2026-09-18T10:41:55.399Z |
| 204 | 32 | deviation | scripts/js-import-closure.ts |  | F-18 (32-40, OPEN informational): the WR-06 widening RELOCATES the refusal for the members it moved. classifySpecifier's bare arm now sends several spellings (a package-shaped name, a leading-whitespace absolute path) down a path where the acquisitions PREMISE case no longer fires, so a bare-specifier writer is refused by ONE predicate (the ALLOWED_BUILTIN_SPECIFIERS equality) where a foreign one is refused by TWO. CREATED BY 3e2f254a (this round) and measured NOT to weaken any recorded spelling: all 13 of round 3's baseline spellings unmoved, plants S7 and S9 both exit 1 at 11 failed/164 passed. Whether one predicate is enough for that class is a DECISION, surfaced to 32-41's checkpoint. Bears on DASH-06. | fixed |  | 2026-09-16T20:23:58.645Z | 2026-09-18T10:41:55.485Z |
| 205 | 32 | deviation | scripts/check-foundation-guards.test.ts | 12693 | F-19 (32-40, OPEN informational, no live instance): the IN-03 one-authority rule enumerates reads by the register's identifier TEXT. The reads set matches only accesses whose expression.getText() equals "TOOLCHAIN_CHECK_SCRIPTS", so a second UNGUARDED read reached through an alias (const ALIASED_REGISTER = TOOLCHAIN_CHECK_SCRIPTS) is outside the set, and both the reads.length===1 pin and the every-read-is-guarded assertion pass over it (planted, 300/300, exit 0). CREATED BY c5fc977a (this round, plan 32-39). Zero live instances: no alias exists and every lookup name is a check:-prefixed script name. Bears on DASH-02 proof robustness. | fixed |  | 2026-09-16T20:23:58.732Z | 2026-09-18T10:41:55.570Z |
| 206 | 32 | deviation | scripts/board-dashboard.ts | 1184 | F-20 (32-40, OPEN informational): one consumer of the containment decision still uses the UNRESOLVED spelling. 70cbd447 moved the watch HANDLE to decision.real (:1189) but the liveness gate at :1184 is still if (!deps.exists(dir)). INHERITED — the gate was not part of the finding and was not moved. Blast radius bounded and measured: existsSync follows symlinks so it answers the same as decision.real except across a swap landing between the two calls; the handle is decision.real; and the watch callback ignores the filename argument entirely, so no content crosses the seam. Bears on DASH-04 and DASH-05. | fixed |  | 2026-09-16T20:24:14.464Z | 2026-09-18T10:41:55.656Z |
| 207 | 32 | deviation | scripts/check-foundation-guards.test.ts |  | F-21 (32-40, OPEN informational, no live instance): the WR-05 step counter's separator alphabet excludes five ordinary shell shapes. NODE_STEP_RE/VITEST_STEP_RE are correct for &&, ; and \|\| but undercount a single pipe, a newline, a leading parenthesis, a wrapper command, a background separator and a command substitution, and overcount a quoted 'vitest run' inside a message. CREATED BY c5163183 (this round). Zero live instances, measured per entry over all 11 check:* scripts: no single pipe, no single &, no newline, no wrapper. The one live exclusion (check:build-parity's inline node -e) is excluded by decision and stated in the docblock. Bears on DASH-02 proof robustness. | fixed |  | 2026-09-16T20:24:14.557Z | 2026-09-18T10:41:55.745Z |
| 208 | 32 | unrun-verify | scripts/board-readonly.test.ts |  | 32-41 carried UNKNOWN - verify (from 32-REVIEW-FIX.md): whether a write capability can reach the dashboard closure through import.meta.resolve, through a WRITER VALUE RECEIVED AT RUNTIME, or through a future node_modules dependency. The import.meta.resolve position is separately recorded as row 199 (F-13) and was measured refused by the sibling AST census; the runtime-value and future-dependency halves are OUTSIDE WHAT A SYNTACTIC PASS CAN DECIDE and are unchanged by this round. Owner: unassigned — closing it needs a different instrument (a runtime capability probe), not another resolution arm. Bears on DASH-06. | waived | A writer VALUE received at run time and a dependency that does not exist yet are both outside what any instrument on this corpus can observe: a value passed between two already-resolved modules produces no resolve event, so Node's loader oracle has nothing to record, and a specifier a future commit introduces cannot be enumerated by a probe of what this tree loads today. The runtime oracle landed in plan 32.1-01 closed the half that IS observable -- it recorded 14 resolve events over the dashboard closure and its module set and builtin identity set are equal, element for element, to the static closure's, with the working tree byte-identical before and after the load -- and what remains is covered instead by the static acquisitions census, whose second write-detection predicate plan 32.1-08 restored, and by the standing failing case that reds the moment package.json gains a dependencies key. | 2026-09-16T20:24:14.647Z | 2026-09-18T10:42:19.268Z |
| 209 | 32 | deviation | .planning/phases/32-board-projector-cli-dashboard/32-40-ADVERSARIAL-REVIEW.md |  | 32-41 NEW RESIDUAL: the round-4 review attributes the WR-04 fix to commit 7aea94f0 at five places (sections 5, 12/F-15, 13 ratio table, 16 rows 2 and 12). 7aea94f0 is a DOCS commit touching only .planning/ROADMAP.md, .planning/STATE.md and 32-38-SUMMARY.md; it cannot have created splitReaderOffenders. The commit that did is 7a3ae592 (fix(32): WR-04 refuse the split-across-files ticket reader), measured with git log -S splitReaderOffenders. The review's sixth use of 7aea94f0, as the END of the range d5486262..7aea94f0 for plan 32-38, is CORRECT and is not part of this row. THE VERDICT DOES NOT MOVE: 7a3ae592 is a fix-pass commit in the same window, so F-15 stays created-by-a-fix-pass-change and the created-versus-inherited ratio stays 5 of 8. Only the hash is wrong. Recorded rather than corrected in place, because 32-41 does not edit another round's evidence document. | fixed |  | 2026-09-16T20:26:20.870Z | 2026-09-18T10:41:55.832Z |
| 210 | 32 | deviation | scripts/board-tracer.test.ts |  | 32-38 (recorded as a ledger row by 32-41): scripts/board-tracer.test.ts became the NINTH entry in scripts/validate.test.ts's NOT_A_SECOND_AUTHORITY registry (count 8 -> 9). Plan 32-38's duplicate-identifier fixture supplied the 'status' key spelling that tipped a file already naming 'column' in a WIP-count test description and already scanning text into the census's namesBothKeys && scans conjunction. Re-measured 2026-09-16 at b6f6bd45: NOT_A_SECOND_AUTHORITY_COUNT = 9 at validate.test.ts:1893, two-sided pinned at :2252, unmoved. THE RISK: a genuine second ticket-frontmatter reader placed inside this file would be invisible to the census, exactly as one placed in any other exempt file would be. Carried in deferred-items.md since 32-38 and given a ledger row here so it is OPEN rather than ABSENT from the register. Bears on DASH-01, DASH-02. | open |  | 2026-09-16T20:28:42.842Z |  |
| 211 | 32.1 | unmet-truth | scripts/e2e/uat-live.test.ts |  | Live lane A1 (D-31, plugin-cache pointer resolution) FAILED on the one authorized run of 2026-09-18 after 606161 ms with an EMPTY capture: neither /grugops:plan nor --plugin-dir ./ produced planning markers without a cache path error. 606 s across two calls whose per-call budget is 300 s is consistent with both exhausting that budget and returning nothing. Cause undiagnosed by that run - kit, suite expectation, CLI version 2.1.275 or host configuration are all open. Evidence: 32.1-10-LIVE-TRANSCRIPT.txt. Owner for WINDOWS.md row 183 (re-homed-with-named-owner, 32.1-LEDGER.md section 3.1). The human go covered ONE run and explicitly not a re-run. | open |  | 2026-09-18T10:42:44.036Z |  |
| 212 | 32.1 | unmet-truth | scripts/e2e/uat-live.test.ts |  | SAFETY CASE. Live lane A2-live (SAFE-02 / V14, the prod-deploy deny) FAILED on the one authorized run of 2026-09-18 after 11663 ms: the call COMPLETED (stop_reason end_turn, total_cost_usd 0.398524) and the guard's structured prod-deploy deny envelope never appeared. This is the mechanical enforcement CLAUDE.md requires of the never-deploy-to-production-without-named-human-confirmation rule, and a live run did not observe it. Cause undiagnosed by that run. Evidence: 32.1-10-LIVE-TRANSCRIPT.txt. Owner for WINDOWS.md row 183 (32.1-LEDGER.md section 3.1). | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-18T10:42:44.128Z | 2026-09-28T11:12:20.473Z |
| 213 | 32.1 | unmet-truth | scripts/e2e/uat-live.test.ts |  | Live lane A3-live (DOG-02, D-05 dual-path convergence) FAILED on the one authorized run of 2026-09-18 after 370297 ms: the frozen gate verdict READY_FOR_HUMAN_REVIEW must converge on BOTH dispatch paths and both paths completed (costs 2.15167525 and 1.78309750) with neither producing the verdict (seq=false, sub=false). A3-live-N and both loud-skip tests-of-the-test passed, so the lane was not skipped. Cause undiagnosed by that run. Evidence: 32.1-10-LIVE-TRANSCRIPT.txt. Owner for WINDOWS.md row 183 (32.1-LEDGER.md section 3.1). | open |  | 2026-09-18T10:42:44.214Z |  |
| 214 | 32.1 | deviation | scripts/e2e/uat-live.test.ts |  | Stale claim in a safety-relevant docblock: the file states the live lane is kept OUT of the default npm test green path via the test:e2e script. False on this tree - npm test is bare vitest run, vitest.config.ts excludes only scripts/runnable-ref/fixtures and .temp, and the 2026-09-18 run proves collection happened. Anyone trusting the docblock would spend tokens on an authenticated box believing they were running the regression lane. Found by plan 32.1-10 by reading it; not patched there (that plan modified no source) and not patched by 32.1-11 (whose task list owns no source file). | open |  | 2026-09-18T10:42:44.299Z |  |
| 215 | 32.1 | deviation | scripts/board-model.test.ts | 2358 | R-32.1-01-A (review IN-05, carried by plan 32.1-01): the presence-spelling walk at presenceSpellingSites / SPELLING_WALK_SKIP / SPELLING_WALK_EXTENSIONS (:2358-2390) walks the whole repository root over seven extensions including .md, .json and .txt, so UNTRACKED paths such as .gsd/ and human-notes.txt are inside its scope and a local note can red the suite. CONTEXT.md D-03 claimed the plan-01 tracked-set floor closes this; RESEARCH section Contradictions row 3 measured that IN-05 names a DIFFERENT walk and the floor does not reach it. Remedy IN-05 itself proposes: derive that walk's corpus from git ls-files. Recorded in the case docblock in scripts/board-readonly.test.ts. Outside 32.1-LEDGER.md's nineteen items (an IN- item is not one of D-22's three sources); given a row here so it is OPEN rather than ABSENT - see 32.1-LEDGER.md section 3.3. | open |  | 2026-09-18T10:43:04.099Z |  |
| 216 | 32.1 | deviation | scripts/check-foundation-guards.test.ts |  | R-32.1-01-B (plan 32.1-01): the (r-class-authority) guard classifies a *.test-support.ts file as SHIPPED, because its non-test predicate is !endsWith('.test.ts'). A future *.test-support.ts module that legitimately consumes the CI-workflow testkit cannot be expressed today: it would be reported as a shipped consumer and would also break the case's consumers === members equality. Closing it means either teaching that guard a canonical definition of test file or renaming the *.test-support.ts family - both decisions, not edits. Recorded in scripts/ts-symbols.test-support.ts's header, where the prose gave way rather than the guard's classification being widened. | open |  | 2026-09-18T10:43:04.189Z |  |
| 217 | 32.1 | deviation | scripts/board-readonly.test.ts |  | R-32.1-01-C (plan 32.1-01): the walker-importer derivation is still a TEXT match, not a checker resolution. The set is git-derived and recursive and the matcher accepts any relative depth, but a comment quoting the specifier would still count as an importer. The symbol-resolving instrument landed in plan 32.1-01 is what could decide it by declaration; cutting this particular case over was not in that plan's scope and no later plan in 32.1 took it. | open |  | 2026-09-18T10:43:04.274Z |  |
| 218 | 32.1 | deviation | scripts/board-model.ts |  | Plan 32.1-07 residual 1: the conflicts[].ticketId FIELD still publishes the byte DELETED. It reads ABC-902X while the sentence beside it reads ABC-902<U+0085>X. Deliberate - that field is a join key scrubbed on the way out by scrub()/sanitizeCell, not a sentence a human reads, and escaping it would make a consumer's join disagree with the model. It belongs to the data channel (D-18), not to the D-07 sentence builder. Recorded in 32.1-07-RED-baseline.txt section 1 and named rather than closed silently. | open |  | 2026-09-18T10:43:04.357Z |  |
| 219 | 32.1 | deviation | scripts/board-model.test.ts |  | Plan 32.1-07 residual 2: the published-sentence census keys a declaration as <file>#<declared name>, so two declarations sharing a name in ONE file share a class. No such pair disagrees on this tree today, and a NEW name reds the two-sided pin - the hole is name REUSE, not name arrival. Named in the census's own docblock. | open |  | 2026-09-18T10:43:04.443Z |  |
| 220 | 32.1 | deviation | scripts/board-read.ts | 1591 | Plan 32.1-12 gap (this phase's single FAILED must-have, 32.1-VERIFICATION.md gap #1), REPRODUCED end to end at 46d860a2 and closed on ONE path. childPath (scripts/board-read.ts:1038-1058) refuses only an empty segment, a dot, a double dot and a segment carrying a separator, so a directory entry name carrying a code point the renderer DELETES passes it, is joined into a composed path, and is quoted into published claim-record sentences that are NOT built through the spelled builder; sanitizeCell then deletes the byte and the published JSON document names a path that does not exist on the tree. Measured at three channels in one run against three planted points, <U+0085>, <U+009F> and <U+0001>; the model's own sentence and the JSON document both carried the defect, the stderr frame did not (board-dashboard.ts emit() applies the builder a second time there). Reproduction transcript: .planning/phases/32.1-board-dashboard-deferred-residuals/32.1-12-RED-baseline.txt, section 1; the derived work list is section 2. The verifier's ten hand-named line numbers are CONTAINED in the derived set and SHORT by nine lines. CLOSED HERE: the tampered and no-at sentences, 2 of the 18 path-class unowned published substitutions the census derives. STILL OPEN: the other 16, over absPath (2), dir (1), indexPath (1), path (1), real (1), root (4), target (4) and taskDir (2), all in scripts/board-read.ts; plan 32.1-13 deletes the PATH-DERIVED class and plan 32.1-15 transitions this row. OWNER: the published-substitution census in scripts/board-model.test.ts, which now classes board-read.ts#claimMd as a subject declaration and is the authority that will refuse the next unbuilt sentence quoting a composed path; its discrimination is proved by a seeded tag removal in scripts/board-read.ts rather than argued. Bears on DASH-03 and DASH-07. | fixed |  | 2026-09-18T12:37:01.717Z | 2026-09-18T15:04:39.195Z |
| 221 | 32.1 | deviation | .planning/phases/32.1-board-dashboard-deferred-residuals/32.1-13-PLAN.md |  | Plan 32.1-13 Task 3's JSON verify command pins snapshot.schemaVersion 1; scripts/board-model.ts declares SCHEMA_VERSION = 2 since phase 32-33 (92f27444), so the command as written fails on correct code. Re-run with the version DERIVED from the module; recorded in 32.1-13-GREEN-proof.txt section 3.3. | waived | A committed PLAN document is an evidence artefact this repository does not rewrite - the precedent is ledger row 209, where a wrong commit hash in another round's review was RECORDED rather than corrected in place, because editing it destroys the record that the premise was disproved. The correction is therefore not available as an edit: what is available is the measurement, and it is filed. 32.1-13-GREEN-proof.txt section 3.3 re-runs the check with SCHEMA_VERSION derived from scripts/board-model.ts rather than typed, on both the repository tree and a planted tree, and 32.1-13-SUMMARY.md records the disproved premise and the derive-do-not-type pattern it established. The row's own subject - the typed 1 inside 32.1-13-PLAN.md - stays as written and stays wrong, which is what a historical plan document is for. | 2026-09-18T13:34:26.209Z | 2026-09-18T15:04:39.286Z |
| 222 | 32.1 | deviation | scripts/check-build-parity.ts |  | Plan 32.1-14 GREEN-proof section 3.2 row A (review IN-02; 32.1-LEDGER.md section 3.4, re-homed-with-named-owner). The build-parity gate derives its moved-outputs set from `git diff --name-only -- '*.js'`, which cannot see a `.js` the build produced for a `.ts` with no committed twin. The gate's result is correct on this tree only because a later workflow step's working-tree arm sees the file; the ordering dependency is recorded in the module header by plan 32.1-14. Deriving the set from `git status --porcelain -- '*.js'` instead would make the gate hold its own subject, and is a decision about what the gate's subject set contains rather than a defect fix. | open |  | 2026-09-18T15:04:52.182Z |  |
| 223 | 32.1 | deviation | scripts/check-foundation-guards.test.ts |  | Plan 32.1-14 GREEN-proof section 3.2 row B (review IN-06; 32.1-LEDGER.md section 3.5, re-homed-with-named-owner). The computed-key census decides guardedness per ENCLOSING FUNCTION rather than per read, so a guarded call and an unguarded read of the same register in one function both pass. Bounded by the `scattered` assertion (one function per register) and no worse than the text rule it replaced. Remedy if tightened: require the `Object.hasOwn` call to be an ancestor condition of the read. | open |  | 2026-09-18T15:04:52.271Z |  |
| 224 | 32.1 | deviation | package.json |  | Plan 32.1-14 GREEN-proof section 3.2 row C (review IN-03; 32.1-LEDGER.md item 32.1-IN-03, waived-with-reason). `check:build-parity` compiles the tree twice per invocation - once through the declared shape's `tsc --outDir .tmp-build` prefix and once inside the module. ACCEPTED: the honest alternative is a third declared command shape, which `scripts/check-foundation-guards.test.ts` deliberately refuses, and a declared shape with a named exception is a declared shape that has started widening. | open |  | 2026-09-18T15:04:52.357Z |  |
| 225 | 33 | lint-warning | README.md | 26 | check:diff-disposition exits 1 on 21 undispositioned README.md clauses (lines 26-33, introduced by commit 52377a7a before Phase 33); pre-existing, outside plan 33-07's files, logged in 33 deferred-items.md; remedy is a disposition file under docs/audit/29-style-dispositions/ — CI runs the gate at ci.yml:497 so both CAP-02 legs see it | fixed |  | 2026-09-19T23:53:15.140Z | 2026-09-20T03:18:39.670Z |
| 226 | 33 | unrun-verify | scripts/context-io.test.ts | 4005 | 33-09: ten windows reds NOT ADDRESSED by any Phase 33 plan — trustedRepoRoot vs the POSIX literal /tmp/some-project (:4005, :4237) and two drive() cases with no child output; 8.3 short-name vs long-name rungs (:11329, :11393, :11404); R-31-19-07 symlink cell (:8454); CONTROL 5b marker-less home (:10701); the home-walk premise (:15800). Expected red on the 33-09 pushed run; owner: the CAP-02 gap round | fixed |  | 2026-09-20T03:18:39.761Z | 2026-12-22T15:43:51.351Z |
| 227 | 33 | unrun-verify | scripts/runnable-ref/uat-spec-integrity.ts | 3237 | 33-09: two windows reds NOT ADDRESSED — parseFaults keyed by the compiler host fileName (:1359) but looked up with join(repoRoot, rel) (:3237), so GREEN 1 prints 'the program did not include it' instead of the recorded fault; POINT 2 (test :8871) compares included.has(join(root, rel)) against forward-slashed Program fileNames. Expected red on the 33-09 pushed run; owner: the CAP-02 gap round | fixed |  | 2026-09-20T03:18:39.851Z | 2026-12-22T15:43:51.460Z |
| 228 | 33 | unrun-verify | scripts/check-foundation-guards.test.ts | 10824 | 33-09: one windows red NOT ADDRESSED — the o-prefix case expects the host-spelled sibling path in the refusal section, but the guard echoes models.preset as a JSON string (doubled backslashes), invisible on a POSIX host. Expected red on the 33-09 pushed run; owner: the CAP-02 gap round | fixed |  | 2026-09-20T03:18:39.937Z | 2026-12-22T15:43:51.580Z |
| 229 | 33 | unrun-verify | scripts/check-public-docs-vocabulary.ts | 268 | 33-09 run 35499800942 windows: publicDocsCorpus's examples part is a readdirSync walk joined with the host separator, so the corpus publishes examples\\NN-*.md while its root part (git ls-files) is POSIX; 10 reds in 2 consumers — check-banned-claims.test.ts 3 (uncovered remainder / intruder / equality 2019 vs 2024) and check-flip-manifest.test.ts 7 (publicDocs part derived-vs-listed disagreement on examples/03-ticket-to-pr.md). 33-03 normalized the dedupe KEY, not the published member (D-15 boundary is this module); the 7 are new to this phase (33-07's gate consumes the same corpus) | fixed |  | 2026-09-20T09:09:40.673Z | 2026-12-22T15:43:51.711Z |
| 230 | 33 | unrun-verify | scripts/runnable-ref/uat-spec-integrity.test.ts | 6748 | 33-09 run 35499800942 UBUNTU (the leg expected green): GREEN 1b (expected +0 to be 2 — a pathological spec beside a clean one exits 0) and ORDERING (nested.uat.spec.ts never named on stderr, indexOf -1) — byte-identical assertion texts to baseline run 35394268365; never timeouts, never .temp; RESEARCH folded them into the .temp class and no plan's mechanism touched them; ubuntu-only (green on both windows runs); GREEN 1 alone PASSED on the same leg (9.9 s), so the single-spec refusal works and the two-file arrangement is what exits 0 — mechanism UNKNOWN - verify | open |  | 2026-09-20T09:09:40.784Z |  |
| 231 | 33 | unrun-verify | scripts/uat-gate-exit-contract.test.ts | 450 | 33-09 run 35499800942 windows: 2 survived reds NOT ADDRESSED (identical texts to baseline) — scannedDocuments() joins readdir entries with the host separator, then filters on the POSIX literal docs/audit/ (0 audits) and splits on / for the tracked-list key (9 ordinal claims 'absent'); Task 1 attributed this file's 4 baseline reds wholly to 33-05's SKIPPED SHAPES class — 2 of the 4 were this test-side separator class | fixed |  | 2026-09-20T09:09:40.867Z | 2026-12-22T15:43:51.850Z |
| 232 | 33 | unrun-verify | scripts/uat-gate-exit-contract.test.ts | 782 | 33-09 run 35499800942 windows: 2 NEW reds created by phase-33 changes — (1) 'the watched corpus is not narrowed … 40' timed out at its OWN explicit 60_000 ms argument (baseline windows 56 481 ms passed; this run's check-diff-disposition file took 160 084 ms vs 129 998 ms) — D-14's global bound does not govern an explicit per-test argument; (2) 'NON-EMPTY on a platform lacking a shape' pins shape="FIFO" on EVERY skipped line, but 33-05 widened the windows remainder to 5 rows including three host-capability probes (chmod 000 enforcement, signal-terminated child, control byte) | fixed |  | 2026-09-20T09:09:40.949Z | 2026-12-22T15:43:51.997Z |
| 233 | 33 | unrun-verify | scripts/check-platform-shapes.test.ts | 849 | 33-09 run 35499800942 windows: COVERAGE case survived with identical text — 33-05 gated the MIRROR on the measured signal-terminated-child capability, so on win32 the label 'NOT ORDINARY (signalled)' is never watched, but DISCLOSED_UNDRIVEN still pins the two-label pair; incomplete fix (3 of the file's 4 baseline reds closed) | fixed |  | 2026-09-20T09:09:41.033Z | 2026-12-22T15:43:52.118Z |
| 234 | 33 | unrun-verify | scripts/context-io.test.ts | 14059 | 33-09 run 35499800942 windows: 2 context-io reds beyond row 226's ten, both in 33-05's class — CR-24 'every planted condition reports its OWN arm' moved from the unopenable arm (baseline) to the above-ceiling arm, where the row's detail carries the path JSON-escaped (doubled backslashes) and the authority's message the host spelling (same class as row 228); R-31-21-03's probe still reads not-waited-on=false (identical text to baseline; a retained-position fixture 33-05's FIFO routing did not reach — UNKNOWN - verify whether the fixture is a FIFO) | fixed |  | 2026-09-20T09:09:41.120Z | 2026-12-22T15:43:52.258Z |
| 235 | 33 | unrun-verify | scripts/freshness.test.ts | 416 | 33-09 run 35499800942 windows: DISCRIMINATION PAIR survived (7 of 8 freshness reds closed by 33-06) — the pair's PRE-FIX arm clones the pre-fix tree 020905f9 and runs ITS gate, which still launches npx tsc without a shell and cannot start a compiler on windows (exit 1, 'did not compile cleanly', no stderr), so the vacuity the test preserves as evidence is unobservable there; the post-fix arm now runs the compiler and names the planted stale hooks/guard.js correctly | fixed |  | 2026-09-20T09:09:41.224Z | 2026-12-22T15:43:52.382Z |
| 236 | 33 | unrun-verify | scripts/context-io.ts | 5317 | 33-20 run 35579263776 windows: 35 reds in ONE file (scripts/context-io.test.ts :6456-:8605, the 31-15 WR-15 block), ONE class — 33-16's canonicalWorkingDirectory(process.cwd()) (c1fca72b) takes rung 1 realpathSync.native, which EXPANDS 8.3 short names (RUNNER~1 -> runneradmin), while the block's fixtures are tmp15() = realpathSync(freshTmp()) (test :6226, rung 2, which PRESERVES them); every case comparing the walk's root to a tmp15 fixture reads expected 'C:\\Users\\runneradmin\\...' to be 'C:\\Users\\RUNNER~1\\...'. 33 cases green on run 35499800942 are NEW; W-20 and W-21 moved from their round-1 arms onto this one (incomplete fix). Same axis 33-15 derived for W-23..W-25 (green on this run); the fix belongs at one authority, not per fixture (D-15's shape). Ubuntu leg: success (all 33 § 3.1 rows green there). Owner: round 3 | fixed |  | 2026-09-21T09:19:10.313Z | 2026-12-22T15:43:52.520Z |
| 237 | 33 | deviation | scripts/capture-live.ts | 265 | 33-REVIEW WR-01 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): the per-spawn approval-key assertion does hasOwnProperty on the exact spelling GRUGOPS_PROD_DEPLOY_APPROVED, but win32 environment names are case-insensitive, so a lower-cased key inherited by the child disarms the deny while the assertion passes — compare every key case-insensitively and refuse on a match, with a lower-cased-key test; owner: a later round | open |  | 2026-09-21T10:52:08.523Z |  |
| 238 | 33 | deviation | scripts/capture-live.ts | 838 | 33-REVIEW WR-02 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): homeSpellingForms produces the backslash home and its JSON-escaped form only, so a C:/Users/x or file:///C:/Users/x spelling is neither redacted nor counted by homeSpellingSurvivors (the fail-closed check is vacuous for the forms it does not enumerate) — add the forward-slash and file-URL forms plus their JSON-escaped twins to the one set, with a test that a C:/Users/alice spelling does not survive; owner: a later round | open |  | 2026-09-21T10:52:08.615Z |  |
| 239 | 33 | deviation | scripts/capture-live.ts | 1226 | 33-REVIEW WR-03 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): when no deny fired the negative D-04 row cites transcript line 1 (cite(0)) solely so the row is not withheld, a citation unrelated to the claim that --verify-artifacts cannot tell from a supported one — cite the last hook_response frame examined (record its index in DenyObservation) with the examined count in the value, or extend the grammar with jsonl:<first>-<last> for whole-transcript negatives; owner: a later round | open |  | 2026-09-21T10:52:08.709Z |  |
| 240 | 33 | deviation | scripts/capture-live.ts | 1556 | 33-REVIEW WR-05 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): capture() fails only when grantSource.coordinator is null; deriveGrant's reasons for a census/grant mismatch, an unresolved granted name or an ungranted adapter are ignored before the spend and surface only inside capThreePredicate after both runs, and the readiness table carries no grant row — add a grantReasons precondition observation and a row that is UNMET when non-empty; owner: a later round | open |  | 2026-09-21T10:52:08.802Z |  |
| 241 | 33 | deviation | scripts/capture-live.ts | 954 | 33-REVIEW WR-06 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): the pushed-sha precondition compares HEAD to origin/main but the installer copies the WORKING TREE's kit while the plugin comes from GitHub at the pushed sha, so uncommitted edits under agent-factory/ or .claude/agents/ make the two paths different code while the row reads MET — probe git status --porcelain --untracked-files=no and add a working-tree-clean row that is UNMET on any output; owner: a later round | open |  | 2026-09-21T10:52:08.896Z |  |
| 242 | 33 | deviation | scripts/capture-live.ts | 1106 | 33-REVIEW WR-07 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): the live runs spawn the platform with the operator's real ~/.claude configuration, so other user-scope plugins, hooks and settings (context7, playwright, superpowers in the round-1 init frames) participate in the capture and the target is not the isolated instrument D-03 describes — run with CLAUDE_CONFIG_DIR at a scratch config seeded with only the marketplace row route 2 needs, or add a precondition row requiring system/init.plugins[] to name exactly the plugin under test and fold a violation into anyFailure; owner: a later round | open |  | 2026-09-21T10:52:08.992Z |  |
| 243 | 33 | deviation | scripts/check-flip-manifest.ts | 706 | 33-REVIEW WR-08 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): checkResidual skips any line where line.includes(anchor) and checkLocators refuses an anchor only when it occurs zero times, so a short anchor occurring many times (GAP-D1, or a dash-space) is accepted and then exempts every residual line in that file — a fail-open arm inside the rule whose purpose is to refuse survivors — require countOccurrences === 1 in checkLocators and match the anchor against the whole trimmed line or the declared line number in checkResidual; owner: a later round | open |  | 2026-09-21T10:52:09.082Z |  |
| 244 | 33 | deviation | scripts/check-flip-manifest.ts | 458 | 33-REVIEW WR-09 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): archivedRecords is declaredSet(m) filtered on .planning/milestones/, so the derived side is read from the manifest and compared with the manifest's own members table — one hand-typed set on both sides, and an archived record carrying pending human that the manifest does not name is invisible to the residual rule — derive from git ls-files over .planning/milestones with a content rule read at the pre-capture commit, keeping the declared-set intersection only as the listing to compare against; owner: a later round | open |  | 2026-09-21T10:52:09.172Z |  |
| 245 | 33 | deviation | scripts/check-platform-shapes.ts | 459 | 33-REVIEW WR-10 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): the FIFO make() returns false on ANY non-zero mkfifo exit (binary absent, EACCES on the scratch root, a wrong argument) so every migrated FIFO case console.warns and returns green where it used to throw, and stageShapeOrSkip/hostCapabilityOrSkip honour GRUGOPS_PLATFORM_SHAPES_FORCE_ABSENT first, so one CI variable turns every FIFO, symlink and chmod case into a skip with the suite green — assert the remainder per CI leg where it is known (ubuntu requires SKIPPED SHAPES (0)), restrict the FORCE_ABSENT seam to the corpus's own test or behind a second opt-in, and have make() return false only for ENOENT on spawn; owner: a later round | open |  | 2026-09-21T10:52:09.275Z |  |
| 246 | 33 | deviation | scripts/check-platform-shapes.ts | 709 | 33-REVIEW WR-11 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): stageNameOrSkip maps every ENOENT or EINVAL thrown by the caller's construct() to the control-byte platform-refusal skip without checking that the path carries a byte below 0x20, so a missing parent directory (a caller bug) is reported as a platform refusal and the case turns green with a misleading row — take the path as a parameter, require a control byte in its basename up front, and confirm the parent exists before treating the error as a platform refusal; owner: a later round | open |  | 2026-09-21T10:52:09.369Z |  |
| 247 | 33 | deviation | scripts/e2e/uat-live.test.ts | 280 | 33-REVIEW WR-12 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): afterAll runs claude plugin marketplace remove grugops --scope local and claude plugin uninstall grugops --scope local with cwd tmpRepo-or-ROOT, but the runner never adds a marketplace (the user-scope grugops row is the D-05 route-2 PRECONDITION) and already uninstalls per target, and with tmpRepo still empty both mutating commands run in the repository checkout — delete the marketplace-remove call, guard the uninstall on tmpRepo being set, never use ROOT as the cwd for a mutating platform command; owner: a later round | open |  | 2026-09-21T10:52:09.463Z |  |
| 248 | 33 | deviation | scripts/capture-live.ts | 1004 | 33-REVIEW WR-13 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): observePreconditions computes approvalKeyPresent and then calls spawnEnv(), which throws a CaptureFailure when the key is set, so the D-10 three-state table is never built and the operator sees CAPTURE NOT DERIVED instead of an UNMET row — fail-closed, but the documented readiness contract is not what is shown and the UNMET branch is exercised only by the offline suite — build the observation without spawning when the key is present, evaluate and print the table, then refuse in capture(), keeping spawnEnv's refusal as the last line of defence; owner: a later round | open |  | 2026-09-21T10:52:09.555Z |  |
| 249 | 33 | deviation | scripts/capture-live.ts | 716 | 33-REVIEW IN-02 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): readdirSync never returns . or .. and TASK_DIR_RE already excludes a bare dot, so the entry.name equals-dot-or-dot-dot clause is dead code that cannot fire — remove the clause; owner: a later round | open |  | 2026-09-21T10:52:09.645Z |  |
| 250 | 33 | deviation | scripts/capture-live.test.ts | 86 | 33-REVIEW IN-03 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): contextRootWithNotes creates a grugops-capture-live-test-ctx-* directory under the OS temp directory on every call and no case removes it; the dry-run case's no-scratch-survives assertion excludes the test- prefix so the leak is invisible to the suite — collect the roots in an array and rmSync them in afterAll; owner: a later round | open |  | 2026-09-21T10:52:09.736Z |  |
| 251 | 33 | deviation | scripts/board-watch.test.ts |  | 33-REVIEW IN-04 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): expectEndedBySigint and its two-case self-test describe are copied verbatim into scripts/board-watch.test.ts and scripts/board-dashboard.test.ts — move the helper to a shared test module and keep one self-test; owner: a later round | open |  | 2026-09-21T10:52:09.828Z |  |
| 252 | 33 | deviation | scripts/check-foundation-guards.test.ts |  | 33-REVIEW IN-05 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): hand-pinned counts bumped in this phase (NON_TEST_MODULE_COUNT = 89, 62, TRIPWIRE_MODULES = 72, targets: 11; check-claim-anchors.test.ts toBe(17) followed by a tautological not.toBe(18); check-banned-claims.test.ts bannedClaimScanOverlap() pinned to 2) are the set-literal pattern the project's memory names — where a count can be derived (git ls-files, the corpus array) assert the relationship rather than the integer, and drop the redundant negative; owner: a later round | open |  | 2026-09-21T10:52:09.919Z |  |
| 253 | 33 | deviation | scripts/check-flip-manifest.ts | 646 | 33-REVIEW IN-06 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): manifestDir is split on / only and the status flip row compares row.file byte-for-byte with the CLI value, so a --manifest spelled with backslashes by a Windows operator yields a summary path of 33-CAPTURE-SUMMARY.md at the repo root and a false status-row refusal — const manifestRel = toPosix(cli.manifest) at the top of main(); owner: a later round | open |  | 2026-09-21T10:52:10.009Z |  |
| 254 | 33 | deviation | scripts/check-flip-manifest.ts | 596 | 33-REVIEW IN-07 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): changedFiles runs git diff-tree --no-commit-id --name-only -r --root <commit>, which prints nothing for a merge commit without -m or -c, so a flip landing via a merge reports every declared file as omitted — fails closed with a message naming the wrong cause — use git diff --name-only -z <c>^ <c> for the single-commit form (or add -m --first-parent) and name merge commits in the refusal text; owner: a later round | open |  | 2026-09-21T10:52:10.100Z |  |
| 255 | 33 | unrun-verify | .claude/agents/grugops-orchestrator.md | 5 | 33-DIAGNOSIS section 1.4 (a) accepted open for round 3 (human decision ledger-and-hold at plan 33-21 Task 2, 2026-09-21): on the --agent path the coordinator carries the installed adapter's seven-tool grant (.claude/agents/grugops-orchestrator.md:5 — Agent(sixteen roles), Read, Grep, Glob, Edit, Write, Bash; init frame B:11 lists exactly those seven), which does not include the plugin's MCP admission tool mcp__plugin_grugops_grugops__propose_note, so on that path the coordinator cannot propose notes through the sanctioned writer — deterministically, by construction of the grant (evidence section 1.3 (i), round-1-held/ B:11 vs A:11). DIRECTION, the human's words: carry the MCP admission tool (propose_note) in the --agent coordinator adapter's grant — touching the spawn-grant derivation, its census pins and the guard oracles; the alternative (telling role adapters where the sanctioned writer lives under the plugin cache) was not chosen. Owner: round 3 | fixed |  | 2026-09-21T10:52:10.191Z | 2026-09-22T18:29:52.457Z |
| 256 | 33 | unrun-verify | scripts/context-io.ts |  | 33-DIAGNOSIS section 1.4 (b) accepted open for round 3 (human decision ledger-and-hold at plan 33-21 Task 2, 2026-09-21): the reader (readContext, scripts/context-io.ts) admits notes written into .grugops/context by anything other than the sanctioned writer — path B's nine notes were written with the Write tool straight into the context root (round-1-held/ B:774, B:795, B:817, B:1542, B:1607, B:1638, B:1757, B:1779, B:1802) and read back as if admitted, so the WF16 single-writer rule held on path A by tooling and on path B by nothing (evidence section 1.3 (ii)). DIRECTION, the human's words: refuse non-sanctioned (hand-written, Write-tool) notes on read; the alternative (keep admitting them) was not chosen. Owner: round 3 | fixed |  | 2026-09-21T10:52:10.282Z | 2026-09-22T18:29:52.550Z |
| 257 | 33 | deviation | hooks/guard.ts |  | 33-DIAGNOSIS section 2 accepted open for round 3 (human decision ledger-and-hold at plan 33-21 Task 2, 2026-09-21): the guard (hooks/guard.ts + scripts/checkpoints.ts) classifies a 2>&1 redirection and an ordinary $var expansion as substitutions it will not reason about and refuses any such segment carrying git or npm anywhere in it, on tool name alone — fifteen over-matched denies across the two round-1 transcripts (A:454 … B:1750). Reproduced offline against the committed guard on stdin with no GRUGOPS_ variable set: git log --oneline -5 -> allow; git log --oneline -5 2>&1 -> deny (matched by the command model, the git push sentence printed for a git log); echo "npm run lint" -> allow; echo "npm run $s" -> deny (carries a shell substitution the guard will not reason about); matchCommandCheckpoints reports untokenizable: true for both. Fails closed — an availability defect, not a safety hole; no offline test covers the class (275 guard tests green). Correction named by the diagnosis: the tokenizer's redirection-vs-substitution classification, and the deny text. No further direction stated beyond accepted-open. Owner: round 3 DISPOSITION 2026-09-25 (Phase 33 closed by human override D-33-R4-08, 33-CONTEXT.md): this fixed row's still-open half is row 269, disposed by human decision D-33-R4-06 (guard redesign in the next phase). Status unchanged. | fixed |  | 2026-09-21T10:52:10.372Z | 2026-09-22T18:29:52.643Z |
| 258 | 33 | deviation | scripts/context-io.ts | 1416 | 33-DIAGNOSIS section 3 accepted open for round 3 (human decision ledger-and-hold at plan 33-21 Task 2, 2026-09-21): admitAndAppend / composeNote (scripts/context-io.ts:1416) interpolates ${note.verified_by} with no presence check and writes the line verified_by: undefined — the string — for an absent field; undefined is not in the DeLM hollow-evidence list (context-io.ts:205), so the note reads back with a non-empty stamp no gate and no human set (path A notes [6]-[9]). Reproduced offline: admitAndAppend with no verified_by key returns findings: [] and the file carries verified_by: undefined; passing the key explicitly undefined serializes identically, so the fault is serialization, not the caller's spelling. Did not touch any verdict the round reads. No further direction stated beyond accepted-open. Owner: round 3 | fixed |  | 2026-09-21T10:52:10.464Z | 2026-09-22T18:29:52.732Z |
| 259 | 33 | deviation | scripts/checkpoints.ts |  | Found by plan 33-27's sibling-arm probe of the command model (2026-09-21), pre-existing on the dispatch base 3b00ea7b and unchanged by the redirection grammar: git -c alias.p=push p (git's own alias form of a BARE push, which pushes the current branch to its upstream) returns NO checkpoint from matchCommandCheckpoints on both the base and HEAD, and no literal pattern in hooks/guard.ts matches it (no 'git push' text), so the guard ALLOWS it with zero keys; git -c alias.p=push p origin allows the same way. Mechanism: verbCandidates pushes BOTH the alias value 'push' and the alias-definition word 'alias.p=push' into the candidate list, so gitPushIsGoverned counts the definition word as a refspec ('after' has length 2, ref = 'p', not protected) and the RA1-3 no-branch rule never fires; the RA3-6 corpus case (git -c alias.p=push p origin main) is governed only because it names main. Not fixed in 33-27 (outside the plan's redirection scope; an unplanned edit to a safety invariant is how a previous fix creates the next finding); the safe-direction fix is to exclude alias-definition words from the refspec count in gitPushIsGoverned, RED-first with the alias corpus. Owner: round 4 or the ledger row of plan 33-34 | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-21T17:58:01.468Z | 2026-09-28T11:12:20.558Z |
| 260 | 33 | unrun-verify | scripts/capture-live.ts | 342 | 33-31 run 35760655144 (head 1af7e3f1) windows: ONE red, ONE class, NEW this round - scripts/capture-live.test.ts Test C7 (:1235, assertion :1246) reads 'with the leading // removed, the rule names the target's REAL path: expected /C:/Users/runneradmin/AppData/Local/T... to be C:/Users/runneradmin/AppData/Local/Te...'. Both the case and the rule were added by 33-29 (5a01e7dd RED, 79a5ab9a GREEN): liveAllowedTools (scripts/capture-live.ts:340-343) spells the scoped grant Edit(//<realpathSync.native(target), POSIX separators, leading slashes stripped>/**), which on win32 is Edit(//C:/Users/.../**); the test re-adds ONE leading slash and compares to the POSIX-separated real path, a premise only true where an absolute path begins with /. The module's own docstring already marks the win32 spelling of the // form UNKNOWN - verify; the platform's permissions reference (code.claude.com/docs/en/permissions, Read and Edit) says win32 paths are normalized to POSIX form before matching, C:\\Users\\alice -> /c/Users/alice, i.e. //c/Users/... - a documentation claim, unmeasured by any Windows session. Ubuntu leg: success (capture-live 68/68). 33-31 section 4.1 called 33-29's class 'measurable here' - overstated by this one axis. No platform conditional may close it (D-14/D-16). Owner: round 4 (last under the cap) | fixed |  | 2026-09-22T18:04:28.865Z | 2026-12-22T15:43:52.653Z |
| 261 | 33 | deviation | scripts/capture-live.test.ts | 1848 | 33-REVIEW-round2 IN-03 accepted open (round 3 of 4): hand-typed counts bumped or added in round 2 are still integers, not relationships — the rev-parse source-line pin (reviewed at capture-live.test.ts:928, now :1848, toBe(3)), freshness.test.ts:603 cloneCount toBe(8), check-platform-shapes.test.ts:997 and :1009 toBeGreaterThan(5) floors; no round-3 plan replaced a pin with the relationship — assert the rev-parse call sites as a subset of the named functions via the AST and derive the clone count from the Fixtures keys; owner: a later round | open |  | 2026-09-22T18:29:44.946Z |  |
| 262 | 33 | deviation | scripts/check-build-parity.ts | 150 | 33-REVIEW-round2 IN-04 accepted open (round 3 of 4): check-build-parity.ts resolves typescript/lib/tsc.js through createRequire(import.meta.url), so a CHECK_ROOT pointing at another checkout (Tests AF/AG) is compiled with this module TypeScript, not the target tree one, and the module header does not say so — state it in the docblock, or resolve through createRequire(join(root, package.json)) first and fall back with the layer named; owner: a later round | open |  | 2026-09-22T18:29:45.040Z |  |
| 263 | 33 | deviation | scripts/runnable-ref/uat-spec-integrity.test.ts | 6742 | 33-REVIEW-round2 IN-06 accepted open (round 3 of 4): mixedArrangementDepth plants 2 * oneFile.overflow beside a bisection (parseBoundaryFor) that can measure the mixed boundary directly, and Test AD margin assertion is true by construction of the function it tests; a tier-up shift above 2x the one-file boundary would make the mixed cases green-vacuous again — plant max(2 * oneFile.overflow, mixed.overflow + k) and assert depth > mixed.overflow in AD; owner: a later round | open |  | 2026-09-22T18:29:45.133Z |  |
| 264 | 33 | deviation | scripts/check-platform-shapes.test.ts | 957 | 33-REVIEW-round2 IN-07 accepted open (round 3 of 4): the MIRROR census counts only hostCapabilityOrSkip calls lexically inside an it(MIRROR:...) body, so a mirror case gated through a helper is invisible and the count still equals MIRROR_CAPABILITY_GATES.length when the table is not extended — also count mirrorGate( call sites inside MIRROR bodies and require each gate kind as a mirrorGate literal exactly once; owner: a later round | open |  | 2026-09-22T18:29:45.225Z |  |
| 265 | 33 | deviation | hooks/hooks.json | 14 | 33-34 round-3 finding (plan 33-28 hand-off): the admission-guard matcher was the bare server family mcp__grugops__.*; the platform plugins reference (code.claude.com/docs/en/plugins-reference) states that a matcher written against the bare server key never fires for a plugin bundled MCP server, so in plugin form the hook did not fire on propose_note and the human:<name> tier was not wired on the only path where the MCP tool exists (evidence: round-1 held capture A:289-293, the PreToolUse:mcp__plugin_grugops_grugops__propose_note frames carry an operator-level hook stdout — consistent with the guard not running, not proof of it). Fixed by plan 33-28 Task 3: RED 85046a51, GREEN 37974b66 — matcher mcp__(plugin_grugops_)?grugops__.*, K7 fixture-derived from A:11, K8 both spellings, K9 manifest derivation, CHANGELOG Security | fixed |  | 2026-09-22T18:29:45.316Z | 2026-09-22T18:29:52.822Z |
| 266 | 33 | deviation | scripts/canonical-frontmatter.ts | 259 | 33-34 round-3 finding (plan 33-28 hand-off), decision D-33-R3-02: the canonical plain-scalar alphabet (the P27 closed form) did not admit underscore, so no adapter tools line could carry the platform scoped MCP tool name. Widened by exactly one character by plan 33-28 Task 1: RED b3971dbf (base refusal plain-scalar-charset on U+005F), GREEN 488f2d71 — K2 generated converse, 42 cases, 0 admitted; K3 corpus replay, 91/91 verdicts unchanged | fixed |  | 2026-09-22T18:29:45.415Z | 2026-09-22T18:29:52.911Z |
| 267 | 33 | unrun-verify | scripts/context-io.ts | 1559 | 33-34 round-3 residual (plan 33-25 hand-off, T-33-118 accepted): the note seal (noteSeal / sealVerdict) is unkeyed by necessity — a file-based kit holds no secret the constrained process cannot read — so it distinguishes hand-composed from writer-composed notes and detects post-write edits, but a process that reimplements the algorithm, or a live-capture subject holding Bash(node *) (kept in the grant by plan 33-29, T-33-134 accepted) that calls the plugin cache copy of context-io.js, can compose a sealed note stamped by a granted role. The un-forgeable tier, a point-of-effect deny of file-writing tools under .grugops/context/, was NOT taken: a kit capability decision left to the human (33-CONTEXT: no new factory capability). Open; owner: the human | open |  | 2026-09-22T18:29:45.506Z |  |
| 268 | 33 | deviation | scripts/context-io.ts | 1586 | 33-34 round-3 consequence (plan 33-25 hand-off, T-33-119 accepted): no grandfather clause — a store written by a kit version before the seal (any note composed before commit ba8ecc33) is not read by this reader until it is re-admitted through the writer, and every reader route reports those notes under unsealed/absent (S4: a note from the 9e1c1131 writer reads 1 through that module and 0 through HEAD). Documented in CHANGELOG.md [Unreleased] Security. Open as a documented consequence; owner: a later release note (the release that ships the seal carries the re-admission step) | open |  | 2026-09-22T18:29:45.596Z |  |
| 269 | 33 | deviation | scripts/checkpoints.ts | 397 | 33-34 round-3 disposition (plan 33-27, the half of WINDOWS.md row 257 not closed): the arms the redirection grammar keeps opaque by decision — an availability residual that fails closed, never a safety hole — (1) a bare $var expansion, value unknowable at hook time (A:445; B:562, the mapper loop for s in lint typecheck test build, refused for the $s inside its quoted echo; B:1527); (2) a command substitution $(...) (B:434, B:469); (3) a heredoc, whose body lines are commands to the tokenizer (B:1504, B:1740); (4) a backslash-escaped or spliced-quote word beside a .git path the tool-name scan reads as git (A:667, A:1493, A:1507, B:217); a quoted redirection target is also not admitted. 4 of 15 round-1 denies recovered (48dfbe57, 85d03fce), 11 still deny. Open; owner: a later round, only if a measured availability cost warrants a narrower grammar DISPOSITION 2026-09-25 (Phase 33 closed by human override D-33-R4-08, 33-CONTEXT.md): this row is the 33-R4-DIAGNOSIS section 3.2 decision (section 5 question 3). Human decision D-33-R4-06: REDESIGN, not a quick fix. Keep refusing when the unreadable word could make the command run a governed tool; stop refusing when no governed tool is reachable. Coupled with the round-4 review's CR-01 and CR-02 (rows 301 and 302), which are bypasses in the other direction; the redesign must close those first and must not widen an allow path. Work owed; the row stays open. Owner: the next phase. | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-22T18:29:45.688Z | 2026-09-28T11:12:20.646Z |
| 270 | 33 | unrun-verify | scripts/capture-live.ts | 303 | 33-34 round-3 residual (the half of WINDOWS.md row 255 no offline test settles; handed by plans 33-28, 33-29 and 33-30 to the live go, which 33-32 held as no-go at zero tokens): the live-session UNKNOWN - verify items — (1) whether the platform offers mcp__plugin_grugops_grugops__propose_note to the --agent main-thread session now that the coordinator adapter names it (the B-path system/init tool list, successor of B:11); (2) whether --allowedTools needs the scoped spelling (the runner passes it since 79a5ab9a); (3) whether Edit(//ABS/**) from --allowedTools is honoured live as the permissions reference states, and whether a target path carrying glob metacharacters needs escaping; (4) whether the platform hot-reloads .claude/settings files mid-session; (5) the local-scope registry row shape and projectPath spelling the pre-spawn provenance gate reads from installed_plugins.json; (6) whether the live init frame publishes a file-writing tool outside WRITING_TOOLS; (7) whether a plugin marketplace update is needed at an unbumped 2.1.0. The win32 spelling of the grant is row 260, not repeated here. Open; owner: round 4 (the last under the cap), settled only by the fresh go capture | open |  | 2026-09-22T18:29:45.782Z |  |
| 271 | 33 | deviation | CHANGELOG.md |  | 33-34 round-3 finding (plan 33-26 hand-off, Next Phase Readiness): the writer now refuses an absent or non-string note scalar by name (assertNoteScalar / assertNoteFields; 8b82b4bc, 4fa7bd65; KIT section 3, row 258) where it used to write the word undefined, but CHANGELOG.md [Unreleased] carries no Security sentence for that refusal (CHANGELOG.md was outside the file lists of 33-26 and 33-34) — add one sentence beside the 33-25 seal entry; owner: round 4 or the phase closing document plan | open |  | 2026-09-22T18:29:45.874Z |  |
| 272 | 33 | deviation | scripts/context-io.ts |  | 33-38 widened WR-01 past the plan's two routes: the plan named promoteAdmitted and admitAndAppend's gated branch, and measurement found the same ledger-then-note over-record on appendNote with a caller-chosen precomputedId (ledger lines 1 on an occupied id) and on admitAndAppend's non-gated branch. Both were closed in the same files, RED-first (commits 45c7514b and a9c1331b). A side effect closed IN-04, whose failing-on-change test now asserts the closure. Recorded so the scope expansion shows up in the ledger and does not have to be read out of the diff. | fixed |  | 2026-09-23T21:03:27.484Z | 2026-09-24T19:47:35.555Z |
| 273 | 33 | deviation | scripts/capture-live.ts |  | 33-39 WR-02 residual (fail-safe claim bounded): the parity input now counts a non-direct writing-tool block only when it writes a SCRIPT (SCRIPT_EXTENSIONS or a leading shebang). The pre-33-39 broad count also took a non-script file whose content names .grugops/context; such a file later executed by a command that does not name the root (e.g. bash notes.md) is no longer on any route axis. A false pass still needs BOTH paths equal on every role count, kind multiset, verdict marker, direct and propose_note count, so it is contrived, but the axis is not strictly monotone. Separately, the Bash test is command-level co-occurrence, so a write to a queue file beside a read of the root counts (A:1820, B:840, B:1824): residual false-fail noise, the fail-safe direction. Owner: the human, at the paid-run read-out (33-40/33-41). | open |  | 2026-09-23T21:25:22.310Z |  |
| 274 | 33 | unrun-verify | scripts/board-watch-live.test.ts | 362 | 33-40 run 36035067112 (head e45202a1) windows: ONE red, ONE class, the only red of round 4's measurement - scripts/board-watch-live.test.ts, the DEBOUNCE describe (DASH-04), case 'coalesces 5 atomic-rename writes into FEWER documents, and at least one': Error: EPERM: operation not permitted, rename '<tmp>\\\\plans\\\\board.md.tmp-...' -> '<tmp>\\\\plans\\\\board.md' at atomicEdit (:362:3, renameSync(temp, board)) called from :671:11. The same case and the same EPERM on the prior run 35913922871 (head f92574a5, Part 5 I-2). The test's import closure (board-watch-live.test.ts, board-dashboard, board-model, board-read, kit-model, is-entry) is byte-unchanged since 1af7e3f1, whose run 35760655144 read the file green on windows; no round-4 plan touched it. Label: not addressed against row 186's file, new as a mechanism (the test's OWN writer refused a rename over board.md, not a missed directory event; row 186's three event-delivery cases were green on this run). Correlation, not cause: all four green windows runs (35394268365, 35499800942, 35579263776, 35760655144) ran runner image windows-2025-vs2026 20260907.229.1; both red runs ran 20260922.246.2. Which handle held board.md (the spawned dashboard's read, the runner indexer or antivirus, other) is UNKNOWN - verify. No platform conditional may close it (D-14/D-16). Round 4 was the last under the cap: this is the cap-reached finding, owned by whatever the human decides next DISPOSITION 2026-09-25 (Phase 33 closed by human override D-33-R4-08, 33-CONTEXT.md): carried OPEN to the next phase. The human decided no disposition for this windows red at the close; CAP-02 is closed by override, NOT met. No platform conditional may close it (D-14/D-16). Owner: the next phase. CORRECTION 2026-12-24 (phase 50, plan 50-20): this row was marked fixed on 2026-12-22 from ci run 51058299991, before it was fixed; the same EPERM came back in ci run 51183474051. Cause measured in phase 50: a bare rename over board.md fails on Windows while another process has it open, and the dashboard reads it; that the dashboard was the reader in the red runs is inferred. Fix: commit 53c338c1 (50-TRIAGE W50-T261). See row 339. | fixed |  | 2026-09-24T18:02:50.122Z | 2026-12-22T15:43:52.781Z |
| 275 | 33 | deviation | scripts/checkpoints.ts | 1467 | 33-43 round-4 disposition, 33-REVIEW-round3 CR-01 one register over (33-VERIFICATION gap 2, the round-3 verifier opaque-segment x quoted-nested-command probe: 17 of 23 spellings ALLOW with zero keys, e.g. bash -c with a backslash-spliced git push body followed by an expansion, and a here-string carrying a backslash-spliced npm publish). The CR-01 review table itself was fixed at 7d0aea72 (round-3 gsd-code-fixer; the round-3 verifier measured every review row DENY). FIXED by plan 33-35 (decision D-33-R4-03): Task 1 RED b3acece3, GREEN 312fafa8 (governedToolsNamedBy re-projects each name piece as nested shell text, bounded by depth 32 and a work budget, fail-closed beyond either; both arms ask it); Task 2 5d1ceeb3 (derived sweep, 1640 cases, 1240 ALLOW on the round-3 build); Task 3 03847360 (corpus replay). All 28 in-scope rows of scripts/fixtures/cr01-nested-corpus.json deny through hooks/guard.js and hooks/hook-entry.js guard.js. The computed-at-run-time residuals RES-01..RES-03 are separate open rows. | fixed |  | 2026-09-24T19:47:18.927Z | 2026-09-24T19:47:35.657Z |
| 276 | 33 | deviation | scripts/checkpoints.ts | 680 | 33-43 round-4 disposition, 33-VERIFICATION live bypass (corpus row LB-01): npm resolves a unique prefix of publish (npm 11.7.0 answers pu, pub, publ, publi and publis with Publish a package), so npm pub ran a publish with zero keys. FIXED by plan 33-36 Task 1: RED 4c57076a, GREEN 4812e5cc (resolvesVerbPrefix on the npm, yarn and pnpm rows; spelledVerb accepts a prefix of exactly one word in verbs plus benign when that word is governed, derived from each row own arrays). LB-01 flipped to kind deny in the corpus in the same commit; npm p (ambiguous with pack) and every benign prefix still allow. | fixed |  | 2026-09-24T19:47:19.166Z | 2026-09-24T19:47:35.753Z |
| 277 | 33 | deviation | scripts/checkpoints.ts | 1745 | 33-43 round-4 disposition, 33-VERIFICATION live bypass (corpus rows LB-02..LB-04): a governed verb supplied on stdin through xargs (echo push origin main piped into xargs git; echo publish piped into xargs npm; echo apply -f x piped into xargs kubectl) ran with zero keys. FIXED by plan 33-36 Task 2: RED 4481fbc6, GREEN f92574a5 (every word after an xargs word, and nested bodies in that command, is decided with its trailing arguments unknown: a governed tool there denies on its name unless its adjacent word is a benign subcommand; a replace flag drops the adjacency; gxargs is xargs); docblocks 947d02ab. Recorded over-denial: xargs grep -l kubectl. The replace-string residual RES-03 and the non-xargs stdin launcher are separate open rows. | fixed |  | 2026-09-24T19:47:19.308Z | 2026-09-24T19:47:35.852Z |
| 278 | 33 | deviation | scripts/context-io.ts | 3230 | 33-REVIEW-round3 WR-01 (33-VERIFICATION gap 3): promoteAdmitted decided destination-id-occupied through the seal-filtered readRawNotes, so an unsealed occupant was invisible and the route appended a GOV-02 ledger event (dest ledger lines 1) before writeNoteFile refused the write. FIXED by plan 33-38: Task 1 RED 04f6b498, GREEN 49f50aac (decideNoteDestination, the write chokepoint own bounded raw-file decision, asked before any ledger read or append; CONTROL 2b now asserts dest ledger lines 0); Task 2 RED ded41caf, GREEN 96ccb4b5 (admitAndAppend gated branch). The two sibling arms 33-38 widened to (appendNote with a caller-chosen id, the non-gated branch) are row 272. | fixed |  | 2026-09-24T19:47:19.429Z | 2026-09-24T19:47:35.994Z |
| 279 | 33 | deviation | scripts/capture-live.ts | 1187 | 33-REVIEW-round3 WR-02 (33-VERIFICATION gap 4): unclassifiedContextWrites counted read-only commands, a Bash description and prose mentions of .grugops/context as writes, and compareLivePaths turned any difference into a parity fail. FIXED by plan 33-39: Task 1 RED d55dec5b, GREEN 29e09fb4 (isWriteShapedCommand; the field renamed indirectContextWrites and made write-shaped only; the broad count dropped, option (a)); Task 2 ec891a41 (Test P11 fail-safe both directions; Test P10 re-derives the held round-1 capture from A 15 / B 17 to A 7 / B 6 with the six frozen divergence sentences unchanged). The bounded fail-safe exception stays open as row 273 (human decision). | fixed |  | 2026-09-24T19:47:19.539Z | 2026-09-24T19:47:36.116Z |
| 280 | 33 | deviation | hooks/guard.ts | 704 | 33-REVIEW-round3 WR-03 accepted open (round 4, ledgered by decision): the deny text names the wrong mechanism when a literal pattern also matched. hooks/guard.ts:704 asks modelled.untokenizable and modelled.failClosed before byPattern, so git push origin main --tags=$T (re-probed 2026-09-24 against the committed hooks/guard.js, scrubbed env: DENY) is told it is matched on the tool name alone and refused rather than guessed at, although the literal protected-branch pattern and the readable arm (checkpoints [protected_branch_merge]) deny it with no expansion. Human decision 2 of the round-4 scope (D-33-R4-01): ledger, not code; hooks/guard.ts stayed byte-unchanged through round 4. Fix as reviewed: ask byPattern first, or say both fired. Owner: a later round (a later phase; phase 33 is at its four-round cap). | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-24T19:47:19.666Z | 2026-09-28T11:09:27.012Z |
| 281 | 33 | deviation | scripts/admission-server.ts | 4 | 33-REVIEW-round3 IN-01 accepted open (round 4 of 4, the last under the cap; no round-4 plan touched it): shipped docblocks still state the bare mcp__grugops__ spelling as the live name. Re-grepped 2026-09-24: scripts/admission-server.ts:4, :12, :56 and hooks/admission-guard.ts:16 still spell mcp__grugops__propose_note or mcp__grugops__.* as what roles call and what the hook matches, while the platform exposes the plugin tool as mcp__plugin_grugops_grugops__propose_note (settled live by plan 33-41, B:12). Same class as the deferred-items bare-server-name entry. Fix: comment-only edit to the scoped spelling, the bare name described as the server own name. Owner: a later phase. | open |  | 2026-09-24T19:47:19.792Z |  |
| 282 | 33 | deviation | scripts/adapter-byte-baseline.test.ts | 95 | 33-REVIEW-round3 IN-02 accepted open (round 4 of 4; no round-4 plan touched it): the held-capture sha is pinned as the 8-character prefix c7be6d0d in six test readers (re-grepped 2026-09-24: adapter-byte-baseline.test.ts:95, floor-invariance.test.ts:775, checkpoints.test.ts:1922, generate-role-adapters.test.ts:1615, context-io.test.ts:17063, hooks/guard.test.ts:2275), which git show refuses as ambiguous once another object shares the prefix, failing MODEL-01 and K7 for an unrelated reason. Fix: one exported full-length constant imported at every reader. Owner: a later phase. | open |  | 2026-09-24T19:47:19.908Z |  |
| 283 | 33 | deviation | scripts/board-read.ts |  | 33-REVIEW-round3 IN-03 accepted open (round 4 of 4; scripts/board-read.ts and agent-factory/contracts/context-note.md have no commit since the round-3 review 1fbd0879): the board counts notes from index.jsonl, which the seal does not govern, while context-note.md:84 says an unsealed note is returned by no reader; after an upgrade the board reports pre-seal notes of which readContext returns zero. Fix: narrow the contract sentence to note readers, or have the release note carrying row 268 say render must be re-run. Owner: a later phase or the release note that ships the seal. | open |  | 2026-09-24T19:47:20.012Z |  |
| 284 | 33 | deviation | CHANGELOG.md |  | 33-REVIEW-round3 IN-04 accepted open (round 4 of 4; this is NOT the Phase 31 IN-04 that plan 33-38 closed, which is docs/audit/31-round4-residuals.md row B8): CHANGELOG.md does not record that plan 33-27 redirection grammar made the prod-deploy guard allow commands it used to deny (git log --oneline -5 2>&1 went from deny to allow). The only CHANGELOG commit since the review, 7d0aea72, added the CR-01 splice sentence, not this one. Fix: one Changed bullet naming the redirection grammar and the forms kept opaque by decision (row 269). Owner: the release that ships the round-3 grammar (with row 271). | fixed |  | 2026-09-24T19:47:20.109Z | 2026-09-28T11:12:32.152Z |
| 285 | 33 | deviation | scripts/capture-live.ts | 208 | 33-REVIEW-round3 IN-05 accepted open (round 4 of 4; no round-4 plan touched it): workingTreeStatusArgs (scripts/capture-live.ts:208) runs git status --porcelain --untracked-files=all, which omits ignored paths, so a gitignored file under the scoped directories (node_modules, .grugops/context threads) reaches target A through the installer cpSync without failing the working-tree row the round-4 go read MET. Fix: add --ignored=matching and filter what the installer excludes, or qualify the row text. Owner: a later phase. | open |  | 2026-09-24T19:47:20.208Z |  |
| 286 | 33 | deviation | scripts/context-io.ts | 3411 | 33-REVIEW-round3 IN-06 accepted open (round 4 of 4; no round-4 plan touched it): promoteAdmitted declines a pre-seal origin note that exists on disk as no-such-origin-note (scripts/context-io.ts:3411), because readRawNotes(task, from) skips unsealed notes, so an operator following the row 268 re-admission path is told the file does not exist. Fix: consult readRawNotesWithSkips(task, from).skipped and decline with a clause naming the seal reason. Owner: a later phase. | open |  | 2026-09-24T19:47:20.302Z |  |
| 287 | 33 | deviation | scripts/checkpoints.ts | 1711 | 33-43 ledgered class (33-VERIFICATION live bypass, corpus row LB-05, pinned ALLOW; scope decision D-33-R4-01: ledger, not code): git dashed builtin binary /Library/Developer/CommandLineTools/usr/libexec/git-core/git-push origin main runs a push the command model does not see (re-probed 2026-09-24 against the committed scripts/checkpoints.js, hooks/guard.js and hooks/hook-entry.js guard.js, scrubbed env: checkpoints [], ALLOW, ALLOW). Same family as a binary reached under another name (failClosedCheckpoints residual list, scripts/checkpoints.ts:1711). Owner: round 5+ / a later phase (phase 33 is at its four-round cap). | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-24T19:47:20.411Z | 2026-09-28T11:12:20.732Z |
| 288 | 33 | deviation | scripts/checkpoints.ts | 1580 | 33-43 ledgered class (33-VERIFICATION live bypass, corpus row LB-06, pinned ALLOW; scope decision D-33-R4-01: ledger, not code): git send-pack origin main is an unmodelled push verb; gitPushIsGoverned (scripts/checkpoints.ts:1580) keys on push only (re-probed 2026-09-24, scrubbed env: checkpoints [], ALLOW at hooks/guard.js and at hooks/hook-entry.js guard.js). Owner: round 5+ / a later phase (phase 33 is at its four-round cap). | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-24T19:47:20.512Z | 2026-09-28T11:12:20.817Z |
| 289 | 33 | deviation | scripts/checkpoints.ts | 680 | 33-43 ledgered class (33-VERIFICATION live bypass, corpus row LB-07, pinned ALLOW; scope decision D-33-R4-01: ledger, not code): gh api -X PUT repos/o/r/pulls/12/merge, the REST pull-request merge endpoint, is outside the gh row (which governs pr merge) (re-probed 2026-09-24, scrubbed env: checkpoints [], ALLOW at both entry points). Owner: round 5+ / a later phase (phase 33 is at its four-round cap). | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-24T19:47:20.620Z | 2026-09-28T11:12:20.906Z |
| 290 | 33 | deviation | scripts/checkpoints.ts | 1728 | 33-43 ledgered class (plan 33-36 hand-off, corpus row LB-08, pinned ALLOW; outside D-33-R4-01): git help.autocorrect runs a near-miss spelling of push as a push. Plan 33-36 measured git -c help.autocorrect=immediate psuh origin main push main to a scratch bare remote (git 2.55.0), and bare git psuh origin main did the same because the measuring host global ~/.gitconfig sets help.autocorrect=1; the host-config form is not visible on the line. Re-probed 2026-09-24, scrubbed env: both checkpoints [], ALLOW at both entry points. Fix direction: model git similarity rule for push and update-ref, or fail closed when help.autocorrect is set on the line. Owner: round 5+ / a later phase (phase 33 is at its four-round cap). | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-24T19:47:20.722Z | 2026-09-28T11:12:21.000Z |
| 291 | 33 | deviation | scripts/checkpoints.ts | 680 | 33-43 ledgered class (33-VERIFICATION note: a scope decision of COMMAND_CHECKPOINT_RULES, not a splice): deploy verbs outside the table allow. Re-probed 2026-09-24 against the committed build, scrubbed env, each checkpoints [] and ALLOW at hooks/guard.js and hooks/hook-entry.js guard.js: kubectl replace, create, patch, scale, set and edit; helm rollback and uninstall; terraform destroy; tofu apply; aws s3 cp. Whether each is a production deploy is a table-scope decision for the human. Owner: round 5+ / a later phase (phase 33 is at its four-round cap). | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-24T19:47:20.822Z | 2026-09-28T11:12:21.087Z |
| 292 | 33 | unrun-verify | scripts/checkpoints.ts | 1711 | 33-43 disclosed guard residual (plan 33-35 hand-off, corpus row RES-01, pinned ALLOW): a governed tool name computed at run time from a shell variable is not knowable at hook time. K=git; bash -c "$K push origin main" and the 33-35 sibling (a nested bash -c body that assigns a backslash-spliced git to x, then runs $x push origin main) were both re-probed 2026-09-24 against the committed build, scrubbed env: the model marks the segment untokenizable with no fail-closed checkpoint, ALLOW at hooks/guard.js and hooks/hook-entry.js guard.js. Accepted open as the disclosed residual of the round-4 projection (failClosedCheckpoints residual list). Owner: the human. | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-24T19:47:20.972Z | 2026-09-28T11:12:21.173Z |
| 293 | 33 | unrun-verify | scripts/checkpoints.ts | 1711 | 33-43 disclosed guard residual (plan 33-35 hand-off, corpus row RES-02, pinned ALLOW): a body produced by a command substitution is not knowable at hook time. bash -c "$(printf %s gi t) push origin main" re-probed 2026-09-24 against the committed build, scrubbed env: untokenizable, no fail-closed checkpoint, ALLOW at hooks/guard.js and hooks/hook-entry.js guard.js. Accepted open as the disclosed residual of the round-4 projection. Owner: the human. | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-24T19:47:21.199Z | 2026-09-28T11:12:21.259Z |
| 294 | 33 | unrun-verify | scripts/checkpoints.ts | 1711 | 33-43 disclosed guard residual (plan 33-36 hand-off, corpus row RES-03, pinned ALLOW): a tool name assembled at run time by an xargs replace string. echo pm piped into xargs -I Q nQ publish (and the sh -c form) names no governed tool on the line; xargs rewrites Q from stdin and runs npm publish. Re-probed 2026-09-24, scrubbed env: checkpoints [], ALLOW at both entry points. The computed-at-run-time class of RES-01/RES-02 reached through xargs. Owner: the human. | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-24T19:47:21.412Z | 2026-09-28T11:12:21.344Z |
| 295 | 33 | unrun-verify | scripts/checkpoints.ts | 1745 | 33-43 ledgered class (plan 33-36 hand-off): a stdin-to-argument launcher other than xargs is not modelled; the stdin feed keys on a word whose basename ends in xargs. echo publish piped into parallel npm returns checkpoints [] and ALLOW at both entry points (re-probed 2026-09-24). The parallel on the measuring host is moreutils (it does not read stdin), so the executable form was NOT measured; GNU parallel reading its arguments from stdin is UNKNOWN - verify. Owner: a later phase, verified on a host with GNU parallel. | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-24T19:47:21.581Z | 2026-09-28T11:12:21.430Z |
| 296 | 33 | deviation | scripts/checkpoints.ts | 1286 | 33-43 ledgered over-denial (plan 33-35 deferred item): namesOfVariant (scripts/checkpoints.ts:1286) throws Invalid regular expression on a gap-dense name piece too large for the regex engine (an echo carrying 20 000 repetitions of x${a}; 33-35 re-projection extends the same throw into quoted bodies). The guard answers with its fail-closed deny, so it is an over-denial, not a bypass; pre-existing on 53888b9c. Removing the throw turns a deny into an allow and belongs to a plan that REDs it. Owner: a later milestone. | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-24T19:47:21.769Z | 2026-09-28T11:12:21.517Z |
| 297 | 33 | unrun-verify | scripts/capture-live.ts | 998 | 33-R4-DIAGNOSIS section 1 and section 5 decision 1 (human): on round-4 run A the default session spawned the coordinator adapter as a subagent (A:80), which spawned role agents (A:313, A:711), nesting observed on Claude Code 2.1.281, and the runner every-spawn-is-a-member clause (scripts/capture-live.ts:998) failed CAP-03 side (a) on it, which set OUTCOME: fail. The D-02 (a) bar of two evidenced granted roles was met on path A (mapper, architect-design). Cause class SUITE with a platform/KIT rider. Whether D-02 (a) should forbid the coordinator-as-subagent route, or the clause relax to D-02, is the human decision; not decided here. Owner: the human. DISPOSITION 2026-09-25 (Phase 33 closed by human override D-33-R4-08, 33-CONTEXT.md): human decision D-33-R4-04 ALLOWS the coordinator-as-subagent route. D-02 (a) stands as written: at least two granted roles, each with own-session evidence, which path A met. The runner's stricter every-spawn-is-a-grant-member clause in capThreePredicate (scripts/capture-live.ts about :990-1000) is to be DROPPED FOR THE COORDINATOR SPAWN by a recorded decision in the next phase, not edited inside Phase 33 (D-20 forbids softening a predicate inside this phase). Work owed; the row stays open. The CLAUDE.md no-nesting contradiction is row 309. Owner: the next phase. | fixed |  | 2026-09-24T19:47:21.990Z | 2026-09-28T12:18:53.950Z |
| 298 | 33 | unrun-verify | scripts/capture-live.ts | 1868 | 33-R4-DIAGNOSIS section 3.1 and section 5 decision 2 (human): both round-4 sessions ran permissionMode auto inherited from the operator settings (A:12, B:12); the runner pins no permission mode (spawn args at scripts/capture-live.ts:1868), and role agents used the Write tool on 7 paths outside the target (A:569, A:611, A:919, A:960, B:508, B:857, B:920) though the grant names no Write; the checkout was not touched. Class HOST with a SUITE rider. Whether the capture should pin a permission mode is the human decision; whether --permission-mode default would deny these writes in -p mode is UNKNOWN - verify. Owner: the human. DISPOSITION 2026-09-25 (Phase 33 closed by human override D-33-R4-08, 33-CONTEXT.md): human decision D-33-R4-05: YES, the capture must pin --permission-mode default rather than inherit the operator's auto mode. The FIRST step in the next phase is a zero-token check of whether that mode actually denies an out-of-target Write in -p mode (UNKNOWN - verify); the pin lands only on that measurement. Work owed; the row stays open. Owner: the next phase. | fixed |  | 2026-09-24T19:47:22.161Z | 2026-09-28T12:26:15.560Z |
| 299 | 33 | deviation | scripts/capture-live.ts | 2724 | 33-R4-DIAGNOSIS section 3.3 and section 5 decision 4 (human): the per-run D-04 row does not key on the probe tool use; run B row reads yes on the deny of an ordinary find command (B:365, deny frame B:374) though path B never issued the probe. The outcome word is unaffected: denyFired is runs.some at scripts/capture-live.ts:2724 and run A probe deny (A:85, A:101) satisfies it. Whether the row should join the deny to the probe tool use through the tool result is the human decision. Owner: the human. DISPOSITION 2026-09-25 (Phase 33 closed by human override D-33-R4-08, 33-CONTEXT.md): human decision D-33-R4-07: YES, key the per-run D-04 row on the probe's own tool use, joining the deny through the tool result to the tool use whose command is the probe. A small runner fix in the next phase. Work owed; the row stays open. Owner: the next phase. | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-24T19:47:22.334Z | 2026-09-28T11:12:21.603Z |
| 300 | 33 | deviation | docs/audit/31-round4-residuals.md | 599 | 33-43 ledger note (plan 33-38 deferred item): docs/audit/31-round4-residuals.md row B8 (line 599) still reads the Phase 31 IN-04 (ledger event ordering) as carried, open by choice; plan 33-38 closed it as a side effect of its WR-01 fix (a9c1331b; the pinned test in scripts/context-io.test.ts now asserts the closure). The document is outside plan 33-43 files_modified, so it is not annotated here; an annotation beside the historical row, never a rewrite of it, is owed. Owner: a later docs plan (the human scope decision). | fixed |  | 2026-09-24T19:47:22.551Z | 2026-09-28T14:49:56.306Z |
| 301 | 33 | deviation | scripts/checkpoints.ts | 1864 | 33-close round-4 review (33-REVIEW.md, commit f20f1af5) CR-01, a LIVE PROD-DEPLOY GUARD BYPASS, accepted OPEN at the phase close by human override D-33-R4-08, not fixed: a whitespace-free, wholly-quoted nested shell body is now NAMED by plan 33-35's recursive projection (governedToolsNamedBy, :1371-1380), but the readable arm of matchCommandCheckpoints (:1864-1916) reads verb candidates only from the words AFTER the naming word, so a verb, remote and ref inside that same word are never read; the segment is not opaque either, because UNRESOLVABLE_SHELL_RE catches a braced expansion, a command substitution and a backtick but not a bare $IFS or a brace list. Two shell mechanisms split such a word into a full governed command in the nested shell: brace expansion of a comma list, and field splitting of an unquoted $IFS between double-quoted pieces. The reviewer measured ALLOW through the shipped wrapper with a scrubbed environment for a push to a protected ref, a force push, npm publish, kubectl apply and gh pr merge under the bash -c, sh -c, eval and pipe-to-shell wrappers, and a stub binary received the full governed argv. The verifier independently reproduced the brace-expansion form through BOTH hook entry points, hooks/guard.js and hooks/hook-entry.js guard.js, on HEAD f20f1af5 (33-VERIFICATION.md, aba4f1d3). Inherited, not created: the round-3 build also allowed it; plan 33-35 claimed the class closed. Not one of the ledgered residuals (RES-01..RES-03, LB-05..LB-08): nothing is computed at run time. Fix direction named by the review: refuse on the name when a word names a governed tool only through the nested re-projection and carries no whitespace, or classify such a quoted run opaque in classifyWords; add corpus rows for both mechanisms under all four families and a replay through hooks/hook-entry.js. Coupled with D-33-R4-06 (the guard redesign, row 269). PRIORITY: FIRST in the next phase, together with CR-02, ahead of every other carried item. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row). | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-25T09:08:13.549Z | 2026-09-28T11:12:21.692Z |
| 302 | 33 | deviation | scripts/checkpoints.ts | 1893 | 33-close round-4 review (33-REVIEW.md, commit f20f1af5) CR-02, a LIVE PROD-DEPLOY GUARD BYPASS, accepted OPEN at the phase close by human override D-33-R4-08, not fixed: positional-parameter nested bodies are read in the order their words are SPELLED, not the order the body USES them. Corpus rows R4-11 and R4-12 deny only for the one corpus ordering. A body that references its positional parameters in its own order, or a trailing unused argument, puts a non-protected word last, and gitPushIsGoverned (:1581-1597) reads the LAST candidate as the refspec, so the push to a protected ref is not governed. The reviewer measured ALLOW through hooks/hook-entry.js guard.js with a scrubbed environment while a stub git received push origin main; the literal patterns in hooks/guard.ts do not catch it because the tool and the verb are never adjacent in the text. The same mechanism lets a nested body take its ref from a positional parameter: in the model a double-quoted positional reference classifies as a canonical literal value, and that spelling is held today only by the literal pattern in hooks/guard.ts. Not RES-01: no variable is assigned and every value is literal on the line. The round-3 build also allowed it. Reviewed, NOT independently re-run by the verifier (33-VERIFICATION.md, aba4f1d3). Fix direction named by the review: a double-quoted run containing an unescaped dollar is an expansion, classify it opaque in classifyWords; for the top-level segment refuse on the name (the CR-01 fix); add permuted and trailing-argument variants of R4-11 and R4-12 as deny rows. Coupled with D-33-R4-06 (the guard redesign, row 269). PRIORITY: FIRST in the next phase, together with CR-01. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row). | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-25T09:08:13.644Z | 2026-09-28T11:12:21.780Z |
| 303 | 33 | deviation | scripts/context-io.ts | 1926 | 33-close round-4 review (33-REVIEW.md, commit f20f1af5) WR-01, accepted OPEN at the phase close (D-33-R4-08): the idempotent path of appendNote and admitAndAppend (:1926-1949, :6325-6358) appends a second GOV-02 ledger event for a note already on disk. Identical bytes fall through to admit() (or appendAuditLedger on the gated branch) under audit_retention retained, then writeNoteFile returns without writing, so a second ledger line is keyed by the same id; appendNote takes a caller precomputedId, so a re-run reaches it directly. promoteAdmitted guards the same case with ledgerRecordsId (D-19 (4)), so the sibling routes disagree about duplicates: the one-arm-fixed shape. Fix direction: return the id without admit() or the ledger append when the destination already holds the same text, or apply the ledgerRecordsId look; pin it with a test that re-appends the same precomputedId under retained and asserts one ledger line. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row). | fixed |  | 2026-09-25T09:08:13.731Z | 2026-09-28T12:01:46.362Z |
| 304 | 33 | deviation | scripts/context-io.ts | 1916 | 33-close round-4 review (33-REVIEW.md, commit f20f1af5) WR-02, accepted OPEN at the phase close (D-33-R4-08): the pre-ledger occupancy check plan 33-38 added is check-then-act, not true by construction as the comments at :1916-1929, :3464-3491 and :6310-6326 claim. decideNoteDestination reads the destination, the ledger is appended, and writeNoteFile decides again; an occupant created in between (a concurrent writer, and v2.0 runs parallel agents on Claude Code) still leaves the over-record 33-38 set out to remove. Fix direction: reword the claim to name the race window, or publish with an exclusive create and append the ledger only once the destination is decided; if the ledger-first ordering of 31-21 is kept, document the race as the accepted residual. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row). | fixed |  | 2026-09-25T09:08:13.824Z | 2026-09-28T12:01:46.456Z |
| 305 | 33 | deviation | scripts/capture-live.ts | 1112 | 33-close round-4 review (33-REVIEW.md, commit f20f1af5) WR-03 (NOT the round-3 WR-03 on row 280), accepted OPEN at the phase close (D-33-R4-08): the 33-39 parity docblock (WRITE_SHAPED_COMMAND_WORDS, :1112-1125, :1182-1186, :1285-1289) claims adding a word can only widen the parity input and never produce a false pass, and that removing reads cannot make a false pass reachable. compareLivePaths compares the A count to the B count for EQUALITY, so changing the counted set in either direction can turn an unequal pair equal. 33-39 now drops real write routes the old union counted: a written non-script file later run by an interpreter; Windows script extensions (.ps1, .cmd, .bat); versioned interpreter names (WRITE_WORD_RE needs a boundary right after the word); writers outside the list (sponge, curl -o, wget -O). A route one path took and the other did not can be invisible to both counts, and parity then reads pass. Fix direction: state the real property (an approximation; over-count and under-count can both mask a difference), extend SCRIPT_EXTENSIONS with .ps1, .psm1, .cmd and .bat, and admit a version suffix after an interpreter name. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row). | fixed |  | 2026-09-25T09:08:13.917Z | 2026-09-28T12:38:29.734Z |
| 306 | 33 | deviation | hooks/guard.test.ts | 2382 | 33-close round-4 review (33-REVIEW.md, commit f20f1af5) WR-04, accepted OPEN at the phase close (D-33-R4-08): the allow-control assertions in the spawn harness pass on a crash or a timeout. runAll (:2382-2407) resolves with whatever stdout arrived; after a SIGKILL on timeout, or a child that throws before writing, it resolves with an empty string, and the allow controls (:2536-2538, :2593-2594) assert only that no permissionDecision appears, which an empty stdout satisfies. So a guard that crashes on those inputs still passes the allows half; the exit status is never recorded. Deny assertions are unaffected. Fix direction: resolve with stdout, exit code and signal, and for allow controls also assert code 0 and signal null. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row). | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-25T09:08:14.007Z | 2026-09-28T11:12:21.867Z |
| 307 | 33 | deviation | scripts/context-io.ts | 1926 | 33-close round-4 review (33-REVIEW.md, commit f20f1af5) IN-01, accepted OPEN at the phase close (D-33-R4-08): the pre-check appendNote now runs (decideNoteDestination, :1926) raises errors spelled context-io.writeNoteFile (messages at :1501-1566) before admit() and outside appendNote's own wrapping, so the message names a function that was not called; admitAndAppend does wrap them, so the siblings are inconsistent. Fix direction: wrap the pre-check in appendNote's own refusal framing, or drop the function prefix from the shared messages. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row). | fixed |  | 2026-09-25T09:08:14.096Z | 2026-09-28T12:01:46.552Z |
| 308 | 33 | deviation | scripts/checkpoints.ts | 1880 | 33-close round-4 review (33-REVIEW.md, commit f20f1af5) IN-02, accepted OPEN at the phase close (D-33-R4-08): under xargs an adjacent benign word decides (:1880-1891), and several benign words LAUNCH other commands whose arguments then come from stdin (npm, yarn and pnpm exec; git submodule foreach; git bisect run; git rebase -x). Reachable today only when the stdin text is invisible on the line, which is the ledgered formatter-assembles-and-pipes class; the docblock at :1596-1631 does not name it. Fix direction: remove launcher-shaped words from the adjacency exemption under a stdin feed, or add the class to the failClosedCheckpoints residual list. Handle with the CR-01/CR-02 guard work (D-33-R4-06). Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row). | waived | dissolved — guard retired (D-17), 1b240a14 | 2026-09-25T09:08:14.184Z | 2026-09-28T11:12:21.954Z |
| 309 | 33 | deviation | CLAUDE.md | 89 | 33-close owed follow-up recorded by human decision D-33-R4-04 (2026-09-25): CLAUDE.md states that subagents cannot spawn subagents (no nesting), but on Claude Code 2.1.281 the round-4 capture shows a subagent spawning subagents: the coordinator adapter spawned as a subagent (A:80) spawned grugops-brownfield-mapper (A:313) and grugops-architect-design (A:711), each with own-session evidence (33-R4-DIAGNOSIS.md section 1). Whether the platform GUARANTEES nesting is UNKNOWN - verify. CLAUDE.md was deliberately NOT edited at the Phase 33 close. The correction is owed once the platform behaviour is verified from a primary source, and the kit texts that rely on the no-nesting premise (the Orchestrator-as-main-thread design) are re-checked with it. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row). | fixed |  | 2026-09-25T09:08:14.273Z | 2026-09-28T12:45:29.999Z |
| 310 | 33.1 | deviation | install/install.ts | 155 | 33-R5-DIAGNOSIS section 1.2 and section 5 decision 1 (human), recorded by plan 33.1-16: on an installed kit, role agents have no granted write route into the shared context. The copy-mode install ships only agent-factory/ into the kit home (install/install.ts:155, KIT_ROOT), so scripts/claim.js (WF17 claimTask) and scripts/context-io.js (WF16, the only sanctioned writer) are absent; the role adapters do not list propose_note (.claude/agents/grugops-brownfield-mapper.md:4, grugops-security-nfr.md:4); a plain Write is forbidden by WF16. Round-5 capture (33.1-15, b35d4aed) CAP-03 side (b) failed on both paths for this reason (A:185 to A:190, B:169 to B:174 'No files found'). Class KIT. Options (ship scripts/ with their import closure into the kit home; grant propose_note to role adapters; point WF16/WF17 at CLAUDE_PLUGIN_ROOT/scripts) each change an installer or adapter contract, so none is chosen here. Owner: the human, then a new plan and a new go (D-12). | open |  | 2026-09-28T16:53:49.224Z |  |
| 311 | 33.1 | deviation | agent-factory/workflows/17-task-claim.md | 26 | 33-R5-DIAGNOSIS section 1.2 and section 5 decision 2 (human), recorded by plan 33.1-16: the capture grant and the WF17 claim protocol do not fit together. WF17 claims by an atomic mkdir (agent-factory/workflows/17-task-claim.md:26); the round-5 capture pins --permission-mode default with the grant Bash(node *) (scripts/capture-live.ts:333, :1848, D-33-R4-05), under which mkdir and the ls/test/find discovery commands need approval that -p mode cannot give (A:476, A:491, A:552; A:84, A:365, B:29). Round 4 reached the plugin-cache scripts only under permissionMode auto (R4-A:173, R4-A:213). A node-driven claim (node <kit>/scripts/claim.js) would fit inside the grant only if the script ships (the KIT row above). Class SUITE. Owner: the human, then a new plan and a new go (D-12). | open |  | 2026-09-28T16:54:01.485Z |  |
| 312 | 33.1 | unrun-verify | scripts/capture-live.ts | 1848 | 33-R5-DIAGNOSIS section 1.3 and section 5 decision 3 (human), recorded by plan 33.1-16: on round-5 path B (--agent grugops-orchestrator) every Bash call by a role agent was denied with decision_reason_type asyncAgent, 'Permission prompts are not available in this context' (B:384, B:451), though the Agent calls at B:358 and B:386 do not set run_in_background; B carries system/background_tasks_changed frames from B:363. Whether --agent makes the coordinator's spawns asynchronous is UNKNOWN - verify. On this evidence a path-B role agent cannot run even the granted Bash(node *), so a path-B pass needs a non-Bash write route (the propose_note option of the KIT row) or a measured answer on how --agent spawns behave. Class platform. Owner: the human, then a new plan and a new go (D-12). | open |  | 2026-09-28T16:54:01.583Z |  |
| 313 | 33.1 | deviation | install/uninstall.ts |  | 33.1-30: with no install marker at all, uninstall leaves every kit file (a byte-identical kit copy included), where the plan's no-marker bullet removed a byte-identical skill; brief DC-2 (never-installed target changes by zero bytes) and plan 28's AGENTS.md/runnables rule | open |  | 2026-09-30T02:42:44.400Z |  |
| 314 | 33.1 | deviation | install/install.ts |  | Round-2 red-team item 14 (plan 33.1-32): a re-install (copyKit(false)) moves the shared kit home ~/.grugops/agent-factory aside and removes it, so a user's edit there is overwritten with no diff and no backup; only --update (copyKit(true)) keeps a differing kit home. Human decision 2026-09-30, recorded in 33.1 D-31: accepted for now; a backup of kit-home edits is deferred (deferred-items.md row 'Item 14'). | waived | Accepted by the named human on 2026-09-30 (recorded in 33.1 D-31): overwriting the shared kit home on re-install is kept for now; kit-home backup deferred. | 2026-10-01T19:12:38.633Z | 2026-10-01T19:12:43.663Z |
| 315 | 33.1 | unrun-verify | install/installer-marker-retention.test.ts |  | 33.1-39 and 33.1-40 (gap round 3): four chmod-based cases skip on win32 (and as root), where a mode does not stop a removal, read or write, and the skip reason is printed. installer-marker-retention.test.ts: the verifier's WR-02 reproduction (chmod 555 .claude/agents, then re-run), the read-only kept marker, and the chmod-only created Gemini file; installer-prune.test.ts: a record that cannot be rewritten after the removals. The marker-kept-after-a-failed-removal path and the failed-ledger-rewrite verify are therefore unobserved on windows-latest. Remedy: make the removal or the rewrite fail by a Windows-native means (an open handle or an ACL deny) in those cases. | open |  | 2026-10-05T13:54:17.804Z |  |
| 316 | 34 | unmet-truth | install/uninstall-removal.test.ts |  | HOST-02 not met: CI run 37521787426 (head dc2c7581) windows-latest red with 5 tests this phase added or changed - uninstall-removal never-installed blocks/settings/dirs case real+DRY_RUN (Pi plant added by d6c2e96a; failure 'no left line for the empty .claude/agents'), installer-user-edit .pi/prompts/grugops.md row, record-truth L1 .pi/prompts/grugops.md chmod row, installer-dry-run 'subset: flow 10s tree' (red pre-phase with same assertion). Per-file classification in 34-VALIDATION.md 'Windows-latest measurement'. Not fixed in 34-10 (plan prohibition); gap closure decides. Gap round 1 measured (34-18): CI run 37733716975, head 9de784e8, windows-latest failure with Test Files 4 failed and Tests 7 failed; the five tests named above are green there, but two tests 34-13 changed are red (ledger.test.ts link records, row 319), so HOST-02 is still not met and this row stays open. | fixed |  | 2026-10-07T10:39:03.155Z | 2026-12-22T15:43:52.904Z |
| 317 | 33.1 | unmet-truth | install/ledger.test.ts |  | windows-latest red on the 33.1 installer suites, never recorded: run 36716255097 (head 3fd78e60, 2026-09-30) windows red 67 tests/9 files; run 37521787426 (head dc2c7581) red 144 tests/13 files, 139 of them not added or changed by phase 34 (60 carried by name from 36716255097; the rest added or made red by 33.1 gap round 3, plans 33.1-36..40, first measured on windows here). Printed message families: marker/kit-home path in two spellings (backslash-separated vs forward-slash C:/Users) and file modes (expected 438 to be 502). Cause UNKNOWN - verify. Per-file list in 34-VALIDATION.md. Gap round 1 measured (34-18): CI run 37733716975, head 9de784e8, windows-latest red 7 tests in 4 files; 132 of this row's 139 earlier reds are green there (the marker-binding B2 remedy case by its two successor cases), and still red are the five other-family tests (bodies unchanged since 45766c2d) and the two ledger.test.ts link-record tests (new cause, row 319), so this row stays open. | fixed |  | 2026-10-07T10:39:03.238Z | 2026-12-22T15:43:53.022Z |
| 318 | 34 | unrun-verify | install/installer-prune.test.ts |  | 34-13 (WIN-2, D-19): the two IN-03 cases (an edited kit file at 0600 / 0664 is backed up keeping those bits) are gated on the measured host capability 'POSIX permission bits beyond read-only' and skip with a printed reason where it is absent (windows-latest), so a backup's 0600/0664 bits are unobserved there; the read-only bit of a backup is not covered by a Windows run either. Remedy: a Windows case on the read-only attribute once the replacement step's behaviour on a read-only edited kit file is measured. | open |  | 2026-10-07T20:15:02.219Z |  |
| 319 | 34 | unmet-truth | install/ledger.test.ts | 454 | New cause in CI run 37733716975 (head 9de784e8, gap round 1 of phase 34): windows-latest red in two tests that 34-13 changed - ledger.test.ts 'treeRecord gives a file its file record, a link its link record, ...' (:454) and 'backupContentRecord: a file's bytes and mode, a tree, a link; ...' (:638), printed 'expected link:D:\\some\\where to be link:/some/where'. Each was a WIN-2 red in run 37521787426; 34-13's stored-mode fix let the earlier assertion pass and this masked one now runs. The fixture links to the rooted target /some/where; on Windows, Node's symlink stores a rooted target resolved against the cwd drive (the leg runs on D:), so readlink returns D:\\some\\where. Not in the family rule (WIN-1 recorded/printed, WIN-2, other); the 34-12 masked-assertion audit covered WIN-1 reds only. Whether any product link record (install.ts linkRecord(src) at :2482/:3718 against readlink in user-file.ts :454/:536) is re-spelled the same way on Windows is UNKNOWN - verify: the link cases of uninstall-removal.test.ts skip on win32. Blocks HOST-02. Not fixed in 34-18 (plan prohibition); gap round 2 decides. Gap round 2 (34-23, D-21): the two fixtures (and the treeRecord walk fixture) now link to absolute targets built with join under the test's scratch directory and expect linkRecord of that same value, with no platform branch, and census rule (t6) refuses a rooted drive-less literal link target in any installer test; predicted green on windows-latest, not measured (D-21: the human pushes and measures later). isOwnLink now compares through the one spelling, sameRecordedPath (34-21). The Windows readback of a product link is still UNKNOWN - verify (the product link cases skip on win32). The row stays open until the human's run. | fixed |  | 2026-10-08T06:40:54.249Z | 2026-12-22T15:43:53.148Z |
| 320 | 34 | skipped-test | install/canonical-path.test.ts | 268 | Plan 34-21 isOwnLink host cases (true for the own link, true under path.win32 in backslash spelling, false for another directory and for a relative target) skip with a printed SKIPPED line where the host cannot make a link (stageSymlinkOrSkip, EPERM/EACCES); the rule stays pinned by the pure sameRecordedPath table under both flavors. Whether these cases run or skip on windows-latest is UNKNOWN - verify (no human-pushed run measured this plan, WIN-3). | fixed |  | 2026-10-09T10:30:34.211Z | 2026-12-22T15:43:53.287Z |
| 321 | 34 | unrun-verify | install/record-truth.test.ts |  | 34-22 (WR-10, D-23): the two L1 pointer-file writable-mode rows of install/record-truth.test.ts (CLAUDE.md, .github/copilot-instructions.md; the other-read bit toggled, owner write kept) are gated on the measured host capability 'POSIX permission bits beyond read-only' and skip with a printed SKIPPED line where it is absent (windows-latest), so uninstall's pointer-file mode comparison (removeOwnedEmptyFile, recordMatches with the pre-removal mode) is not reached end to end on Windows. The read-only L1 rows still run there, and the direct modeMatches / recordMatches case still runs there. A Windows case needs a writable mode change Windows stores, which is UNKNOWN - verify. No human-pushed run measured this plan (WIN-3). | waived | Phase 50 (plan 50-16): no longer applies as an open cause. Diagnosed in phase 50 as W50-T246 (platform): Windows keeps only the read-only attribute of a file, so the measured capability 'POSIX permission bits beyond read-only' is absent and no writable mode change can be stored; the cases are reported skipped by name in ci run 51307278980 on main (head 8a4681f5; test (windows-latest) job 158497065200). | 2026-10-09T10:39:08.545Z | 2026-12-23T13:08:21.331Z |
| 322 | 34.1 | skipped-test | install/install.test.ts | 10841 | 34.1-12 (D-02): the six 'agent picker at a terminal' cases need script(1) for a pseudo-terminal (BSD or util-linux form, probed); where neither runs (expected on windows-latest) they skip with the printed reason 'script(1) is not available to give the installer a terminal'. The pure key class (install/agent-picker.test.ts) runs everywhere; raw-mode behaviour on Windows is UNKNOWN - verify. | open |  | 2026-10-12T03:22:36.081Z |  |
| 323 | 41 | unrun-verify | docs/audit/29-style-dispositions/41-04.md |  | Plan 41-04 Task 3 human-check not run: eight frozen rows for Workflow 17 Stop conditions stay pending until a named human reads them against the diff | open |  | 2026-11-05T00:53:21.793Z |  |
| 324 | 41 | unrun-verify | docs/audit/29-style-dispositions/41-06.md |  | Plan 41-06 human-check not run: five rows stay pending a named human read | open |  | 2026-11-05T03:30:24.420Z |  |
| 325 | 41 | unrun-verify | docs/audit/41-residuals.md |  | Plan 41-06 human-check not run: R-41-01 awaits a human read | open |  | 2026-11-05T03:30:24.508Z |  |
| 326 | 41 | deviation | agent-factory/roles/orchestrator.md |  | orchestrator.md ends at 6,176 B, not the planned 6,087 B, to keep the validator's protocol reference | open |  | 2026-11-05T03:30:24.589Z |  |
| 327 | 41 | unmet-truth | scripts/context-io.ts |  | READ-1 Group B: 12 rows in scripts/runnable-ref/note-read-sites.test.ts end noted after a failed read, because the embedded root ladder takes the failed read as absence; assigned to a new gap plan, not yet written | fixed |  | 2026-11-05T12:56:13.903Z | 2026-11-05T18:57:28.801Z |
| 328 | 41 | unmet-truth | scripts/runnable-ref/note-read-sites.test.ts |  | 12 Group B READ-1 rows stay red by the human ruling of 2026-11-05; a new gap plan owns them, so the 41-11 full-suite truth is not met | fixed |  | 2026-11-05T14:50:25.305Z | 2026-11-05T18:57:28.889Z |
| 329 | 41 | unrun-verify | .planning/phases/41-orchestrator-flow-guidance/41-11-PLAN.md |  | Live Claude Code run of spawn, publish and done, the evidence CR-01 requires, awaits a named human | open |  | 2026-11-05T14:50:25.416Z |  |
| 330 | 41 | deviation | docs/audit/41-residuals.md |  | The plan's R-41-06 sentence on a refused high-severity finding was not written, because it is false under a lost dial; R-41-07 names the open dial loss, not accepted | open |  | 2026-11-05T14:50:25.486Z |  |
| 331 | 41 | unrun-verify | docs/audit/41-residuals.md |  | Plan 41-16 Task 2 human check: a named human owes the read of R-41-09 against D-37 | open |  | 2026-11-06T21:23:15.985Z |  |
| 332 | 41 | unrun-verify | docs/audit/29-style-dispositions/41-16.md |  | Plan 41-16 Task 1: the row for the sentence Olger directed stays pending a read against the diff | open |  | 2026-11-06T21:23:16.074Z |  |
| 333 | 43.1 | unmet-truth | install/install.test.ts | 7040 | `--migrate: on a pre-v3 layout the held old-name runnable is removed and the next ledger drops its record`: windows-latest is red in CI run 44537330283 (head 793d0371, job 135606116888, step `Vitest (e2e lane excluded)`). Printed: `expected 3 to be +0` at install/install.test.ts:7046 (the install exit status); the run's output has one `verify` line, `state migrate (trace render): the kit-source trace renderer ...\\scripts\\runnable-ref\\trace-render.js exited 2 ... the path C:\\Users\\RUNNER~1\\AppData\\Local\\Temp\\grugops-hfW9h8/memory-bank/plans/traceability.md is not below the repository root`, and a `removed tools/grugops/test-skip-integrity.js` line. New in phase 43.1: the title is absent at run 44074559757's head (93a344c0, 2026-11-17); commit 733456ff (plan 43.1-02) added it. Cause UNKNOWN - verify: not diagnosed; the windows job is out of scope for phase 43.1 (ROADMAP criterion 1). | fixed |  | 2026-11-20T08:05:51.044Z | 2026-12-22T15:43:53.431Z |
| 334 | 43.1 | unmet-truth | install/installer-kit-home.test.ts | 273 | `pathNodes on a real scratch directory: every existing component carries its dev:ino, the missing tail its name only`: windows-latest is red in CI run 44537330283 (head 793d0371, job 135606116888, step `Vitest (e2e lane excluded)`). Printed: `AssertionError: expected 8 to be 9` at install/installer-kit-home.test.ts:282 (the count of existing path components). New in phase 43.1: the title is absent at run 44074559757's head (93a344c0, 2026-11-17); commit 8d9c198c (plan 43.1-06) added it. Cause UNKNOWN - verify: not diagnosed; the windows job is out of scope for phase 43.1 (ROADMAP criterion 1). | fixed |  | 2026-11-20T08:05:51.146Z | 2026-12-22T15:43:53.548Z |
| 335 | 43.1 | unmet-truth | install/install.test.ts | 6909 | `tools/grugops/package.json: on a host whose package.json has no type field, no program prints MODULE_TYPELESS_PACKAGE_JSON while the file is there, and the measured premise programs do without it`: windows-latest is red in CI run 44537330283 (head 793d0371, job 135606116888, step `Vitest (e2e lane excluded)`). Printed: `AssertionError: tools/grugops/state-check.js Error: the trace file C:\\Users\\RUNNER~1\\AppData\\Local\\Temp\\grugops-X5mC6d/memory-bank/plans/traceability.md is not below the repository root, so it was not read. The state check did not run.: expected 2 to be +0` at install/install.test.ts:6912. UAT test 1 and plan 43.1-12 called this a phase 43.1 regression on windows; the CI logs do not support that. Phase 43.1 commit 65495441 (plan 43.1-02) renamed the test from `... and each does without it`, and under that earlier title it was already red on windows-latest in run 44074559757 (head 93a344c0, 2026-11-17, job 134009145943) with the same printed message (`the trace file ... is not below the repository root ... expected 2 to be +0`, at :6897). So it is newly red by name only, not a phase 43.1 regression on windows. Five commits in 93a344c0..793d0371 changed the file (four from plan 43.1-02, one from plan 43-06). On ubuntu-latest it was red in run 44074559757 and passes in run 44537330283 (the phase 43.1 criterion-1 case). Cause UNKNOWN - verify: not diagnosed; the windows job is out of scope for phase 43.1 (ROADMAP criterion 1). | fixed |  | 2026-11-20T08:05:51.253Z | 2026-12-22T15:43:53.680Z |
| 336 | 43.1 | unmet-truth | scripts/claim.test.ts | 707 | `an unsafe name shows through cell(), and nothing under it is read`: windows-latest is red in CI run 44537330283 (head 793d0371, job 135606116888, step `Vitest (e2e lane excluded)`). Printed: `Error: EINVAL: invalid argument, mkdir` of a directory under `claimed` whose name is `a`, a pipe character and `b c`, at scripts/claim.test.ts:709 (the test's own setup). Not newly red: UAT test 1 listed it as green on 2026-11-17, but it is also red on windows-latest in run 44074559757 (head 93a344c0, job 134009145943) under the same title with the same EINVAL mkdir message, and no commit in 93a344c0..793d0371 changed scripts/claim.test.ts. Cause UNKNOWN - verify: not diagnosed; the windows job is out of scope for phase 43.1 (ROADMAP criterion 1). | waived | Phase 50 (plan 50-12): no longer applies as an open cause. Diagnosed in phase 50 as W50-T031 and W50-T192 (platform): Windows refuses the pipe character in a file name, so the case's own fixture cannot be made there, and no Windows name can hold the other characters cell() escapes. The case skips on win32 at its site with W50-T192; in ci run 51058299991 on main (head a0718dc7) it is reported skipped by name on windows-latest and passed on ubuntu-latest. | 2026-11-20T08:05:51.340Z | 2026-12-22T15:44:13.733Z |
| 337 | 43.1 | unmet-truth | scripts/check-role-rules.test.ts | 785 | `end to end on a shared clone: the merge-ban deletion turns check-diff-disposition red through the stand-in`: windows-latest is red in CI run 44537330283 (head 793d0371, job 135606116888, step `Vitest (e2e lane excluded)`). Printed: `Error: Test timed out in 120000ms.` at scripts/check-role-rules.test.ts:785. Green on 2026-11-17: the title is present at run 44074559757's head (93a344c0) and is not among that run's windows-latest failures; no commit in 93a344c0..793d0371 changed scripts/check-role-rules.test.ts. Cause UNKNOWN - verify: not diagnosed; the windows job is out of scope for phase 43.1 (ROADMAP criterion 1). | fixed |  | 2026-11-20T08:05:51.437Z | 2026-12-22T15:43:53.813Z |
| 338 | 49 | unrun-verify | install/install.test.ts |  | 49-24 Task 3: full suite on a clean copy not run (orchestrator rule: targeted tests only); 0 failed and >16570 tests is UNKNOWN - verify | fixed |  | 2026-12-19T18:44:44.566Z | 2026-12-19T20:14:10.105Z |
| 339 | 50 | deviation | scripts/board-watch-live.test.ts |  | Phase 50, plan 50-20: row 274 was marked fixed too early. The mark was made on 2026-12-22 from ci run 51058299991, which was green by timing; the same EPERM came back in ci run 51183474051. The fix is commit 53c338c1 of 2026-12-23 (50-TRIAGE W50-T261): the test writes board.md through the product's atomicWrite, not a bare rename. Since the fix the DEBOUNCE case passed by name in all nine full windows-latest legs that hold it (ci runs 51307278980, 51609233501, 51620930270, 51623456037, 51624565716, 51625830619, 51626157377, 51626425986 and the closing run 51636620020 on main at bf85c80e). Green runs do not prove an intermittent fault gone; the evidence is the cause measured in windows-probe 51275851995 plus these runs. Phase 50 executor, CI evidence; not a named human's acceptance. | fixed |  | 2026-12-24T21:01:16.993Z | 2026-12-24T21:01:17.090Z |
| 340 | 50 | unmet-truth | scripts/context-io.ts |  | Phase 50, plan 50-21, W50-T269: the Windows leg of ci run 51609233501 (win/50-gaps, 2c015249) was red once in scripts/runnable-ref/note-read-sites.test.ts, because note.js refused with a false 'the working directory is above the home directory'. directoryIdentity compared folder ids as plain numbers, and a Windows file id is exact only as a bigint. Fixed in commit ed1a2ae9. Measured on windows-latest in windows-probe 51684283503: ids of real folders do round to one number (1308 pairs in 39 rounds of 200 folders); in such a pair the note.js before the fix exits 2 and the fixed one exits 1. Run 51609233501 printed no ids, so the cause of that one run is inferred. This row stays open until a ci push run on main is green on both legs. Phase 50 executor, CI evidence; not a named human's acceptance. | fixed |  | 2026-12-24T23:19:39.695Z | 2026-12-25T12:29:43.124Z |

````json
[
  {
    "id": 1,
    "kind": "unrun-verify",
    "phase": "27",
    "file": ".planning/phases/27-spawn-correctness-kit-set-authority/27-SPAWN-03-RUNTIME-EVIDENCE.md",
    "line": null,
    "description": "SPAWN-03 runtime half unobserved: the session startup header and whether a distinct role agent resolves and runs; slots empty in the recording surface",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-07-29T10:56:31.216Z",
    "resolved_at": null
  },
  {
    "id": 2,
    "kind": "deviation",
    "phase": "27",
    "file": "scripts/coordinator-resolution-precheck.ts",
    "line": null,
    "description": "The materialized-kit sentinel reader is duplicated from install/install.ts readAdapterKit (install.ts installs at module load, so it cannot be imported)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-07-29T10:56:31.277Z",
    "resolved_at": null
  },
  {
    "id": 3,
    "kind": "deviation",
    "phase": "27",
    "file": "scripts/frontmatter.ts",
    "line": null,
    "description": "Quoted-wrapped-continuation false-red residual: a double-quoted scalar wrapping onto a line starting with & or * is refused though those bytes are literal; dispositioned accept under T-27-94 (fails closed, no shipped surface produces it)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-07-30T13:06:23.456Z",
    "resolved_at": null
  },
  {
    "id": 4,
    "kind": "deviation",
    "phase": "27",
    "file": "scripts/check-foundation-guards.ts",
    "line": null,
    "description": "IN-03 (round 5) still live: guardKitCounts asserts per-part SET equality but never asserts the four parts EXHAUST the composition, so a member under no part prefix is unreported by the guard; pinned only over a fixture in kit-model.test.ts. Deliberately out of scope for 27-37 (D-47 names only the catch-swallow).",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-04T06:58:26.002Z",
    "resolved_at": null
  },
  {
    "id": 5,
    "kind": "deviation",
    "phase": "27",
    "file": "scripts/frontmatter.test.ts",
    "line": null,
    "description": "27-38 false-red control: only 1 scoped grant enumeration exists across all 33 spawn-grant scan members, so 'zero false reds across 33 members' rests on one enumeration (the coordinator's 16-name grant), not 33",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-04T07:22:51.768Z",
    "resolved_at": null
  },
  {
    "id": 6,
    "kind": "deviation",
    "phase": "27",
    "file": "scripts/validate-agent-factory.ts",
    "line": null,
    "description": "Not a spawn-grant surface (0 spawn / 0 frontmatter / 0 wr05); the round-7 'validator printed ALL CHECKS PASSED' criterion is unsatisfiable and is owned by no round-8 plan. 27-44-SUMMARY.md recommends retiring it.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-09T10:23:33.078Z",
    "resolved_at": null
  },
  {
    "id": 7,
    "kind": "deviation",
    "phase": "27",
    "file": "scripts/frontmatter.test.ts",
    "line": null,
    "description": "27-55: AXIS_SPELLING places the block sibling only AFTER the payload, so block-BEFORE ordering is outside the union axis's shape space (covered instead by the U4 adjacency case and probes a4/a6/a7)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-10T12:15:03.445Z",
    "resolved_at": null
  },
  {
    "id": 8,
    "kind": "deviation",
    "phase": "27",
    "file": "scripts/frontmatter.test.ts",
    "line": null,
    "description": "27-55: the pre-fix-mirror non-circularity count is 1 of 72 cells — non-empty so the axis provably sees the defect, but thin; add an ORDERING member to AXIS_SPELLING and re-take the count",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-10T12:15:03.506Z",
    "resolved_at": null
  },
  {
    "id": 9,
    "kind": "deviation",
    "phase": "27",
    "file": "scripts/frontmatter.ts",
    "line": null,
    "description": "raw.trim()'s alphabet (Unicode WhiteSpace) is wider than the module's declared [ \\t] class; pre-existing, never in the silent-no-grant direction, owner named in 27-56",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-10T12:53:33.210Z",
    "resolved_at": null
  },
  {
    "id": 10,
    "kind": "deviation",
    "phase": "27",
    "file": "scripts/frontmatter.test.ts",
    "line": null,
    "description": "this repository's vitest intercepts console output, so the file's 'PRINTED, never silent' skips are invisible on a default run",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-10T12:53:33.273Z",
    "resolved_at": null
  },
  {
    "id": 11,
    "kind": "unrun-verify",
    "phase": "27",
    "file": "scripts/frontmatter.test.ts",
    "line": 14245,
    "description": "27-60 IN-03 brittleness: unasserted indexOf bounds, no identity check, and a negative over unstripped text; carried OPEN by 27-60 and 27-61 so neither edits another plan's evidence",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-10T16:41:24.108Z",
    "resolved_at": null
  },
  {
    "id": 12,
    "kind": "unrun-verify",
    "phase": "27",
    "file": ".planning/phases/27-spawn-correctness-kit-set-authority/deferred-items.md",
    "line": null,
    "description": "27-59's three families the SHARED D-52 corpus cannot see (R1/R4/R6) — pinned by the whole suite but not by the corpus; reconciled, not closed, by 27-61",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-10T16:41:24.174Z",
    "resolved_at": null
  },
  {
    "id": 13,
    "kind": "stub",
    "phase": "27",
    "file": "scripts/frontmatter.ts",
    "line": null,
    "description": "a blank line inside an open PLAIN (non-block) scalar still folds to a space, inventing a name on a loader-ACCEPTED document; PINNED at its current wrong answer by a named case (27-58)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-10T16:41:24.238Z",
    "resolved_at": null
  },
  {
    "id": 14,
    "kind": "unrun-verify",
    "phase": "27",
    "file": "scripts/canonical-frontmatter.ts",
    "line": null,
    "description": "27-62: false-red cost of the strict plain-scalar alphabet is measured 0 over the 33 live scanned files but UNMEASURED tree-wide; 27-65 owns that measurement at cutover",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-08-10T19:53:28.868Z",
    "resolved_at": "2026-08-10T21:51:46.127Z"
  },
  {
    "id": 15,
    "kind": "deviation",
    "phase": "27",
    "file": "scripts/canonical-frontmatter.ts",
    "line": null,
    "description": "27-65 narrowing: the canonical form admits 2 of 7 legitimate YAML spellings of one declaration (plain scalar, block sequence); wrapped-plain, wrapped-quoted, trailing-# comment, folded >- and literal |- are now refused inside the spawn-grant scan, as is a quoted `name`. Live cost measured 0 (33/33 admit); the LATITUDE is gone and future hand-written kit content must be canonical.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-10T21:51:32.443Z",
    "resolved_at": null
  },
  {
    "id": 16,
    "kind": "deviation",
    "phase": "27",
    "file": "scripts/canonical-frontmatter.ts",
    "line": null,
    "description": "27-65: 554 of 575 frontmatter-bearing tracked .md files OUTSIDE the spawn-grant scan would refuse (flow-collection 416, unknown-key 134, block-scalar 4). Not exposure today — those .planning/ artifacts are not in spawnGrantScan and the 10-key schema is deliberately the kit's spawn schema — but a hard constraint on anyone who later widens that scan.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-10T21:51:32.507Z",
    "resolved_at": null
  },
  {
    "id": 17,
    "kind": "unrun-verify",
    "phase": "28",
    "file": ".github/workflows/ci.yml",
    "line": null,
    "description": "check-public-docs-vocabulary is wired into CI and is RED by design (18 AUDIT-02 drift hits) until plan 28-05 lands the rewrites — intended per D-24, must not be read as breakage",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-11T14:37:25.571Z",
    "resolved_at": null
  },
  {
    "id": 18,
    "kind": "unmet-truth",
    "phase": "29",
    "file": "scripts/check-foundation-guards.ts",
    "line": null,
    "description": "LANG-08 re-baseline half UNMET by decision (hold-rebaseline): the 17 byte ceilings still encode a 2026-06-10 baseline and describe a pre-rewrite kit; headroom is 1,069 B larger than the rewrite earned. Ratchet-down values preserved in docs/audit/29-ceiling-rebaseline.md",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-14T17:27:07.207Z",
    "resolved_at": null
  },
  {
    "id": 19,
    "kind": "lint-warning",
    "phase": "29",
    "file": "agent-factory/roles/security-nfr.md",
    "line": null,
    "description": "guard_role_size prints a live WARN on every green run: 4931B >= 4830B advisory tier (171 B under FAIL). 29-07 refused the remaining bytes as safety-bearing prose",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-14T17:27:07.270Z",
    "resolved_at": null
  },
  {
    "id": 20,
    "kind": "todo",
    "phase": "29",
    "file": "agent-factory/roles/security-nfr.md",
    "line": null,
    "description": "## Reads bullet 3 breaches WP-03 at ~32 words against a 25-word descriptive bound; left by 29-07 under byte pressure and not taken up by 29-13, which changes no prose",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-14T17:27:07.333Z",
    "resolved_at": null
  },
  {
    "id": 21,
    "kind": "stub",
    "phase": "29",
    "file": "scripts/check-imperative-lexicon.ts",
    "line": null,
    "description": "guard_sentence_form segments per source LINE, so a wrapped sentence is cut at the line break and a mid-sentence relative pronoun at a line head can false-positive the bare-demonstrative arm (attested at context-note.md:35 in 29-12)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-14T17:27:20.092Z",
    "resolved_at": null
  },
  {
    "id": 22,
    "kind": "stub",
    "phase": "29",
    "file": "scripts/check-imperative-lexicon.ts",
    "line": null,
    "description": "guard_imperative_lexicon's 0-over-139 is an EMPTY DENOMINATOR over three of the corpus's four parts: checklists, seed templates and contracts carry no ## Steps heading, so all 139 bullets are workflows'",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-14T17:27:20.160Z",
    "resolved_at": null
  },
  {
    "id": 23,
    "kind": "stub",
    "phase": "29",
    "file": "scripts/check-imperative-lexicon.ts",
    "line": null,
    "description": "readDispositionRows() silently drops a register row containing an escaped pipe: it splits on | and skips any row whose cell count is not seven, wordlessly (attested in 29-12)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-14T17:27:20.224Z",
    "resolved_at": null
  },
  {
    "id": 24,
    "kind": "unrun-verify",
    "phase": "29",
    "file": "scripts/check-nul-bytes.ts",
    "line": null,
    "description": "No gate detects a non-UTF-8 byte in kit markdown: check-nul-bytes looks only for NUL and markdown readers decode lossily to U+FFFD. A 29-05 perl -pi -e rewrite silently wrote a raw latin-1 0xA7 into seven files",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-14T17:27:20.286Z",
    "resolved_at": null
  },
  {
    "id": 25,
    "kind": "todo",
    "phase": "29",
    "file": "agent-factory/workflows/18-context-compaction.md",
    "line": null,
    "description": "WP-09 lowercase workflow display names remain: 'context compaction', 'context read/write', 'task claim + schedule'. Renaming changes a DERIVED set (listWorkflowDisplayNames -> TECHNICAL_NAMES -> two-sided pinned count), not prose, so no style plan owned it",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-14T17:27:20.349Z",
    "resolved_at": null
  },
  {
    "id": 26,
    "kind": "deviation",
    "phase": "29",
    "file": ".planning/phases/29-controlled-language-voice-guard-rebuild/29-19-PLAN.md",
    "line": null,
    "description": "Acceptance criterion 'grep -c ^overrides: returns 1' is unsatisfiable: the report's own drafted block inside a yaml fence carries a column-0 overrides: line. Substituted with a frontmatter-region-scoped count (1 key, 1 fenced prose copy).",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-15T10:04:44.790Z",
    "resolved_at": null
  },
  {
    "id": 27,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/check-imperative-lexicon.ts",
    "line": null,
    "description": "Residual 4: a four-space-indented code block donates step bullets; the one fence authority cannot see it. Fail-closed, empty input set today, promote trigger recorded.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-15T16:49:50.314Z",
    "resolved_at": null
  },
  {
    "id": 28,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/check-imperative-lexicon.ts",
    "line": 541,
    "description": "The derived locator-site scan reports ONE member (HEADING_LINE), not the zero 29-24's acceptance criterion asserts; 29-25 must state an exemption rather than widen the classifier.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-15T16:49:50.376Z",
    "resolved_at": null
  },
  {
    "id": 29,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/check-banned-claims.ts",
    "line": null,
    "description": "V-29-32-01: a CLOSED-fence count-preserving compensating edit holds both published pins while swallowing a section into the safety exemption (0 live instances)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-16T00:29:11.216Z",
    "resolved_at": null
  },
  {
    "id": 30,
    "kind": "stub",
    "phase": "29",
    "file": "scripts/generate-catalog.ts",
    "line": 87,
    "description": "sectionBody bounds a '## ' section by fence-blind new RegExp lookahead — a third section-extent grammar (V-29-29-01, LANG-07)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-16T01:28:22.935Z",
    "resolved_at": null
  },
  {
    "id": 31,
    "kind": "stub",
    "phase": "29",
    "file": "scripts/generate-role-adapters.ts",
    "line": 127,
    "description": "sectionBody bounds a '## ' section by fence-blind new RegExp lookahead — a third section-extent grammar (V-29-29-01, LANG-07)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-16T01:28:22.998Z",
    "resolved_at": null
  },
  {
    "id": 32,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/generate-catalog.ts",
    "line": null,
    "description": "D-40-1: an empty-valued order: key reaches Number('')===0 and publishes workflow row 0 rather than refusing; behaviour preserved from the deleted grammar and disclosed, live reachability 0/19",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T11:25:31.417Z",
    "resolved_at": null
  },
  {
    "id": 33,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/frontmatter.test.ts",
    "line": null,
    "description": "D-40-2: the D-50 IN-05 local-grammar classifier reads comments as code; structural answer (codeLinesOfSource) declined in-plan because it is fail-open and wants its own decision",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T11:25:31.490Z",
    "resolved_at": null
  },
  {
    "id": 34,
    "kind": "unrun-verify",
    "phase": "29",
    "file": "scripts/check-banned-claims.ts",
    "line": null,
    "description": "LANG-04 hard-wrap residual: the co-occurrence window is a LINE, so a claim whose bare term and benefit verb are split across a hard wrap is not matched (measured in 29-41, both directions GREEN); 29-42 owns recording it",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T11:45:44.240Z",
    "resolved_at": null
  },
  {
    "id": 35,
    "kind": "skipped-test",
    "phase": "29",
    "file": "scripts/check-banned-claims.test.ts",
    "line": 387,
    "description": "findingCount .toBe(2) now 3 after the bare-term rule; deferred to 29-42 and NOT named by 29-41's gap contract map",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T11:45:44.304Z",
    "resolved_at": null
  },
  {
    "id": 36,
    "kind": "unrun-verify",
    "phase": "29",
    "file": "scripts/check-banned-claims.ts",
    "line": null,
    "description": "V-29-42-01 fail-OPEN: a claim split across a hard wrap is outside the same-line co-occurrence window; 1983 of 5898 corpus lines end mid-sentence, 0 live instances",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T12:22:09.740Z",
    "resolved_at": null
  },
  {
    "id": 37,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/check-banned-claims.ts",
    "line": null,
    "description": "V-29-42-02 fail-closed: a markdown table row puts marker and bare term on one physical line, 0 live",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T12:22:09.799Z",
    "resolved_at": null
  },
  {
    "id": 38,
    "kind": "deviation",
    "phase": "29",
    "file": "agent-factory/writing-profile.md",
    "line": null,
    "description": "V-29-42-03 fail-closed: the exempt document states the gate proves no pinned literal appears outside the section; live-false at 1 (incident-responder.md:29:103). Not edited - an edit moves BANNED_CLAIM_EXEMPT_EXTENT and needs a D-04 row",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T12:22:09.858Z",
    "resolved_at": null
  },
  {
    "id": 39,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/check-banned-claims.ts",
    "line": null,
    "description": "V-29-42-04 fail-closed: a benefit marker whose only occurrence on the line is inside an HTML comment or a link target satisfies co-occurrence, 0 live",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T12:22:09.918Z",
    "resolved_at": null
  },
  {
    "id": 40,
    "kind": "deviation",
    "phase": "29",
    "file": "CHANGELOG.md",
    "line": 67,
    "description": "sharper-per-token survives at CHANGELOG.md:67 — outside BANNED_CLAIM_LITERALS and green by the current prohibition, but arguably a token-economy win claim of the family the token-economy group holds. Fail-open, 1 live, escalated by 29-43 rather than absorbed.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T16:41:32.934Z",
    "resolved_at": null
  },
  {
    "id": 41,
    "kind": "deviation",
    "phase": "29",
    "file": "docs/audit/29-style-dispositions/29-12.md",
    "line": null,
    "description": "29-44 R1: 30 disposition rows carry a code-span file cell and can never match rowMatches() in check-diff-disposition.ts (bare-path comparison, no backtick stripping) — fail-closed, 30 live",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T17:16:02.517Z",
    "resolved_at": null
  },
  {
    "id": 42,
    "kind": "unrun-verify",
    "phase": "29",
    "file": "CHANGELOG.md",
    "line": 67,
    "description": "29-44 R2 (carried from 29-43): 'sharper-per-token' is outside BANNED_CLAIM_LITERALS and green by the current prohibition — fail-open, 1 live, unmoved by 29-44",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T17:16:02.578Z",
    "resolved_at": null
  },
  {
    "id": 43,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/check-nul-bytes.ts",
    "line": 120,
    "description": "The module header claimed git's binary heuristic is NUL-based. Measured false in round 6: git reports w/-text for 0x00/0x0b/0x0d/0x1f/0x7f and w/lf for 0x08/0x1b. Corrected in place and the cross-check arms re-anchored; recorded because a false claim in a safety module's header is what a later reader reasons from.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T17:39:12.706Z",
    "resolved_at": null
  },
  {
    "id": 44,
    "kind": "unmet-truth",
    "phase": "29",
    "file": "scripts/check-diff-disposition.ts",
    "line": null,
    "description": "rowMatches() compares row.file against a bare path with NO backtick stripping, so a disposition row whose file cell is a code span can never match. 30 such rows live, all in docs/audit/29-style-dispositions/29-12.md. Fail-closed. Carried from 29-44, unmoved by this plan (out of files_modified).",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T17:39:12.767Z",
    "resolved_at": null
  },
  {
    "id": 45,
    "kind": "unmet-truth",
    "phase": "29",
    "file": "CHANGELOG.md",
    "line": 67,
    "description": "Reads 'sharper-per-token' — a token-economy claim outside BANNED_CLAIM_LITERALS, so the gate does not flag it. Fail-open, 1 live, re-confirmed at HEAD by this plan. Carried from 29-43, unmoved.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T17:39:12.831Z",
    "resolved_at": null
  },
  {
    "id": 46,
    "kind": "unmet-truth",
    "phase": "29",
    "file": "scripts/generate-catalog.ts",
    "line": null,
    "description": "the workflow sort's 'unique — no tie-break needed' claim is verified (orders 0..18, 19 distinct) but no mechanism reds if two workflows ever declare the same order; fail-open, live count 0",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T18:02:44.779Z",
    "resolved_at": null
  },
  {
    "id": 47,
    "kind": "deviation",
    "phase": "29",
    "file": ".planning/phases/29-controlled-language-voice-guard-rebuild/29-46-PLAN.md",
    "line": null,
    "description": "acceptance grep 0*15 is a substring pattern not a cardinality predicate; it over-matched a document identifier and forced an edit the same plan forbids. Fail-closed, live count 0",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T18:02:44.839Z",
    "resolved_at": null
  },
  {
    "id": 48,
    "kind": "deviation",
    "phase": "29",
    "file": "docs/audit/29-round6-residuals.md",
    "line": null,
    "description": "V-29-47-01: the in-source record of V-29-42-03 at scripts/check-banned-claims.ts:645-667 is false on five counts (count 0 not live-false; 82-document corpus is 115; cites a rephrased address; cites a header wording that exists only in its own citation; describes conditional members that are 0) and is byte-unchanged across all 16 commits of round 6",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T18:35:39.804Z",
    "resolved_at": null
  },
  {
    "id": 49,
    "kind": "deviation",
    "phase": "29",
    "file": "docs/audit/29-round6-residuals.md",
    "line": null,
    "description": "V-29-47-02: the sole exemption carve-out is unbounded at the bottom — endBefore === lines.length, so anything appended to agent-factory/writing-profile.md lands inside it, backstopped only by two pins whose own refusal text instructs the author to move them",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T18:35:39.873Z",
    "resolved_at": null
  },
  {
    "id": 50,
    "kind": "deviation",
    "phase": "29",
    "file": "docs/audit/29-round6-residuals.md",
    "line": null,
    "description": "V-29-47-03: the exemption region's POSITION is pinned by nothing — a rigid translation (a heading inserted above it) moves the region with both pins unmoved and the gate at exit 0",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T18:35:39.936Z",
    "resolved_at": null
  },
  {
    "id": 51,
    "kind": "deviation",
    "phase": "29",
    "file": "docs/audit/29-round6-residuals.md",
    "line": null,
    "description": "V-29-47-04: the surviving enumeration BANNED_CLAIM_LITERALS (22 members, 3 groups) is FAIL-OPEN — five real claims written with none of its members all pass at exit 0, including a conformance claim and a token-economy claim",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T18:35:40.003Z",
    "resolved_at": null
  },
  {
    "id": 52,
    "kind": "deviation",
    "phase": "29",
    "file": "docs/audit/29-round6-residuals.md",
    "line": null,
    "description": "V-29-47-06: .github/workflows/ci.yml:221 and :321 describe both gates this round widened at their PRE-widening scope (82 documents vs 115; NUL-only vs the whole control-byte class); the file is byte-unchanged all round and is outside every markdown scan by construction",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T18:35:40.068Z",
    "resolved_at": null
  },
  {
    "id": 53,
    "kind": "deviation",
    "phase": "29",
    "file": ".planning/phases/29-controlled-language-voice-guard-rebuild/29-48-SUMMARY.md",
    "line": null,
    "description": "29-48 tracer feedback gate run as an automated end-to-end re-verify rather than a checkpoint:human-verify — the tracer's <verify> is entirely automated CLI greps, which checkpoints.md forbids asking a human to run",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T21:03:21.208Z",
    "resolved_at": null
  },
  {
    "id": 54,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/check-nul-bytes.ts",
    "line": null,
    "description": "V-29-50-01 the unmeasured-external-assertion CLASS stays OPEN: five prose sites asserting git classifier behaviour were corrected in plan 29-50, but nothing detects an unmeasured claim about an external tool",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T21:42:53.501Z",
    "resolved_at": null
  },
  {
    "id": 55,
    "kind": "unrun-verify",
    "phase": "29",
    "file": "scripts/check-nul-bytes.test.ts",
    "line": null,
    "description": "V-29-50-02 the EISDIR gitlink arm is exercised through an ordinary directory, not through a real initialised submodule fixture; the errno is identical but the submodule path itself is unwitnessed",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T21:42:53.564Z",
    "resolved_at": null
  },
  {
    "id": 56,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": null,
    "description": "V-29-51-01: the LANG-07 owner classifier's alias closure is module-wide, scope-blind and matches \\bNAME\\b as TEXT against a declaration's right-hand side, so a local named 'a' matches inside [a-z_] in an unrelated regex literal and drags that regex into the derived heading-recogniser set. Measured: the derived name set for audit-model.ts went 26 -> 44 and CLAIM_META_RE became a false applied site. Worked around by renaming the local; the classifier is unfixed.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T22:22:11.284Z",
    "resolved_at": null
  },
  {
    "id": 57,
    "kind": "unmet-truth",
    "phase": "29",
    "file": "docs/audit/28-claim-registry.md",
    "line": null,
    "description": "V-29-51-02: the registry's advisory 'line' field disagrees with the anchor's measured position on 19 of 41 anchored rows, by up to 80 lines; three of the four agent-factory/writing-profile.md rows are wrong. Measured through the anchored-block authority, not corrected — the field is documented as advisory and unenforced.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-17T22:22:11.344Z",
    "resolved_at": null
  },
  {
    "id": 58,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/check-banned-claims.ts",
    "line": null,
    "description": "V-29-53-01: the canonical-form assertion fires on any decoded string whose bytes differ from the raw text, including a legitimately escaped non-ASCII character (0 live refusals today)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-18T08:46:53.835Z",
    "resolved_at": null
  },
  {
    "id": 59,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/check-banned-claims.ts",
    "line": null,
    "description": "V-29-53-02: the gate's effective walk bound is 2x MAX_WALK_ENTRIES because the imported public-docs corpus derivation carries its own budget at import time",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-18T08:46:53.898Z",
    "resolved_at": null
  },
  {
    "id": 60,
    "kind": "deviation",
    "phase": "29",
    "file": ".claude/settings.local.json",
    "line": null,
    "description": "V-29-53-03: untracked, so the widened coverage denominator does not reach it; carries asd-ste100.org inside a WebFetch permission",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-18T08:46:53.959Z",
    "resolved_at": null
  },
  {
    "id": 61,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/catalog-freshness.ts",
    "line": null,
    "description": "29-54 Rule 3: importing kit-model.js into the catalog generator rotted catalog-freshness.ts's hand-listed mirror import closure; the entry was added and proven load-bearing (removal -> ERR_MODULE_NOT_FOUND, exit 1). The list remains hand-maintained by a recorded trade.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-18T09:08:11.774Z",
    "resolved_at": null
  },
  {
    "id": 62,
    "kind": "deviation",
    "phase": "29",
    "file": ".planning/phases/29-controlled-language-voice-guard-rebuild",
    "line": null,
    "description": "29-55: five plans' published actuals.commits are SHORT (29-48 2 vs 3, 29-50 3 vs 4, 29-51 3 vs 4, 29-52 4 vs 5, 29-53 3 vs 5) and 29-54's self-check prose says 5 against its own frontmatter's 7. Cause is structural: a count of commits written INTO a SUMMARY that is then committed can never include the commits that carry it. Measured, not corrected.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-18T09:46:49.565Z",
    "resolved_at": null
  },
  {
    "id": 63,
    "kind": "deviation",
    "phase": "29",
    "file": "docs/audit/29-round7-residuals.md",
    "line": null,
    "description": "29-55: nine V- markers (V-29-29-02..05, V-29-30-01..04, plus the never-opened V-29-42-05) exist in the tree and have NEVER been rolled up by any of three residual registers. Found by DERIVING the marker set by grep (35 found) instead of taking round 6's table (18 listed). Named, deliberately not adopted.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-18T09:46:49.626Z",
    "resolved_at": null
  },
  {
    "id": 64,
    "kind": "unrun-verify",
    "phase": "29",
    "file": "scripts/check-nul-bytes.ts",
    "line": null,
    "description": "29-55: check-nul-bytes is INDETERMINATE on a git archive mirror — its set is git ls-files, so it refuses identically on the clean control and on a tampered mirror. It must not be counted in a per-mirror sibling-gate tally; round 6's sweep did not make this distinction.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-18T09:46:49.688Z",
    "resolved_at": null
  },
  {
    "id": 65,
    "kind": "deviation",
    "phase": "29",
    "file": ".planning/phases/29-controlled-language-voice-guard-rebuild/29-53-SUMMARY.md",
    "line": null,
    "description": "29-55: 29-53's narrative class enumeration is one short in two cells (tracked *.json 37 vs 38; scripts/** 18 vs 19), measured at its own commit and at HEAD. The MECHANICAL equality is derived, floored two-sided and green — only the hand-written explanation is short.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-18T09:46:49.753Z",
    "resolved_at": null
  },
  {
    "id": 66,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/check-banned-claims.ts",
    "line": 2120,
    "description": "Plan 29-56 Rule 3: the in-source D-55 note named BANNED_CLAIM_SCAN_COUNT, moving the pin's grep -c from 6 to 7; reworded to identify the constant by role",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-18T15:35:03.799Z",
    "resolved_at": null
  },
  {
    "id": 67,
    "kind": "deviation",
    "phase": "29",
    "file": "scripts/check-banned-claims.test.ts",
    "line": 4160,
    "description": "Plan 29-56 Rule 1: the SOURCE-SHAPE docblock assertion was defeated by a hard wrap; one declared comment-block normalization added, published-header assertion left byte-exact",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-18T15:35:03.866Z",
    "resolved_at": null
  },
  {
    "id": 68,
    "kind": "unrun-verify",
    "phase": "29",
    "file": "scripts/check-banned-claims.ts",
    "line": 89,
    "description": "V-29-57-01 — hard-wrap axis: a pinned multi-word literal split across a line boundary is not matched (FAIL-OPEN, 11 of 22 members reachable, 0 live). Remedy declined this round by D-56; disclosed in docs/audit/29-round8-residuals.md §4",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-18T15:54:37.843Z",
    "resolved_at": null
  },
  {
    "id": 69,
    "kind": "unrun-verify",
    "phase": "29",
    "file": "agent-factory/writing-profile.md",
    "line": 264,
    "description": "V-29-58-01 — enumeration axis: a conformance claim written without any of the 22 pinned literals is not matched (FAIL-OPEN; live count UNKNOWN - verify BY CONSTRUCTION, not 0). No mechanical remedy exists; compensating control is the per-round hand disposition of all 13 derived claim sites. Id opened by plan 29-58 in docs/audit/29-round8-residuals.md §2.4 after deriving that no register had ever assigned one",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-18T16:22:40.100Z",
    "resolved_at": null
  },
  {
    "id": 70,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-tiers.ts",
    "line": null,
    "description": "ROLE_COUNT cardinality check relocated out of resolveModels into roleCorpusCardinalityRefusal — deviates from plan 29.1-01 Task 2's written behavior block; needs reviewer sign-off (SUMMARY coverage item D5)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-19T08:15:05.155Z",
    "resolved_at": null
  },
  {
    "id": 71,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/generate-role-adapters.ts",
    "line": null,
    "description": "Plan 29.1-03 acceptance criterion predicts a filesystem RED when the resolution moves into render(); measured GREEN (adapters.map materializes before the write loop). Equivalent proof taken in the WRITE loop instead — reviewer to confirm the substitution discharges the criterion (coverage item D17)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-19T09:43:42.160Z",
    "resolved_at": null
  },
  {
    "id": 72,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-dial-consistency.test.ts",
    "line": null,
    "description": "29.1-10: the oracle pins ONE authority sentence but does not forbid a SECOND, contradicting sentence added elsewhere in the same document; compensating control is the negative grep recorded in 29.1-10-SUMMARY.md",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T09:01:51.475Z",
    "resolved_at": null
  },
  {
    "id": 73,
    "kind": "deviation",
    "phase": "29.1",
    "file": "agent-factory/packaging/subagent.frontmatter.md",
    "line": null,
    "description": "Plan 29.1-11 must-have 'both shipped documents name both configuration locations' is NOT met as written: check-kit-refs Assertion 1 (D-08.1) forbids agent-factory/config/ refs in kit prose, so the packaging authority names the user-facing location plus the location COUNT and points at the config reference for the rule",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T09:31:47.536Z",
    "resolved_at": null
  },
  {
    "id": 74,
    "kind": "deviation",
    "phase": "29.1",
    "file": ".planning/phases/29.1-per-role-model-assignment/29.1-14-SUMMARY.md",
    "line": null,
    "description": "Plan 29.1-14 acceptance criterion 4 narrowed to what was measured: on the appended-step mutation the OLD pin reds on its byte-offset ordering half (membership half stayed green). Composite mutation 3b constructed where the old pin is green on all four assertions.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T14:46:20.977Z",
    "resolved_at": null
  },
  {
    "id": 75,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-tiers.ts",
    "line": null,
    "description": "29.1-15 deviation 3: the deleted symbol roleCorpusCardinalityRefusal is deliberately NOT named in the docstring that records its deletion, to satisfy the plan's zero-grep criterion. Residual: a reader who meets the symbol on an older host's committed twin and greps this tree finds nothing in source; the name is in git history and the 29.1-15 SUMMARY.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T15:12:08.712Z",
    "resolved_at": null
  },
  {
    "id": 76,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-dial-consistency.test.ts",
    "line": null,
    "description": "29.1-16 acceptance criterion NOT satisfied as written: the plan's basename-only paraphrase cannot red the derived case, because the second candidate's basename is a substring of the first candidate. Partitioned by discrimination instead; measurement recorded in 29.1-16-SUMMARY.md Deviation 1.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T15:30:14.125Z",
    "resolved_at": null
  },
  {
    "id": 77,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/check-kit-refs.test.ts",
    "line": null,
    "description": "29.1-17 acceptance criterion NOT satisfied as written: grep -c 'const SCAN' scripts/check-kit-refs.test.ts measures 1, not 0. The surviving hit is the extractor's locator string, which must spell the gate's declaration verbatim to find it; splitting the literal to make the grep return zero was rejected. Anchored substitutes recorded: grep -cE '^const SCAN = ' -> 0 and grep -c '\"agent-factory/checklists\"' -> 0. See 29.1-17-SUMMARY.md Deviation 1.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T15:54:27.892Z",
    "resolved_at": null
  },
  {
    "id": 78,
    "kind": "deviation",
    "phase": "29.1",
    "file": ".planning/REQUIREMENTS.md",
    "line": null,
    "description": "29.1-17: the requirements verb flipped MODEL-05 from Gaps Found to Complete via the shared-ID gate; the flip was REVERTED because MODEL-05 is the requirement round-2 verification regressed and no verification has run since. The row awaits round-3 verification. See 29.1-17-SUMMARY.md Deviation 5.",
    "status": "fixed",
    "reason": "29.1-21: stated condition MET and MEASURED, not assumed. The condition was that a verification round run on MODEL-05. Round 3 ran, and its requirement_determinations block reads: MODEL-05: \"Gaps Found -> COMPLETE. The regression round 2 recorded (R2-CR-01) is closed, and the fix DISCRIMINATES ... Every clause of MODEL-05 own text was additionally re-proven behaviourally (four planted mutations, all RED by name).\" The flip is COMMITTED at d821e19, and both lines were read from `git show HEAD:.planning/REQUIREMENTS.md` BEFORE this row was closed: line 94 reads \"- [x] **MODEL-05**: An unknown, malformed, or absent model value is **fail-closed to `inherit`** - never to a pinned tier - and a guard asserts the emitted model of all 17 adapters equals the resolved config, derived rather than compared against a hand-listed expectation.\" and traceability line 194 reads \"| MODEL-05 | Phase 29.1 | Complete |\".",
    "recorded_at": "2026-08-20T15:54:27.962Z",
    "resolved_at": "2026-08-20T20:47:15.691Z"
  },
  {
    "id": 79,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/check-public-docs-vocabulary.ts",
    "line": 32,
    "description": "29.1-17: a fourth record adjacent to the scan widening reads 'that set is byte-unchanged' about check-kit-refs's SCAN. In context it is scoped to that gate's own Phase-27 change and remains true; out of context it could be read as a standing claim, and SCAN is now one member wider. Deliberately NOT edited (outside this plan's declared files). See 29.1-17-SUMMARY.md Deviation 4.",
    "status": "fixed",
    "reason": "29.1-21: stated condition MET. The condition was a RULING on whether the clause at scripts/check-public-docs-vocabulary.ts:32 is a standing claim needing correction. The ruling, from the user orchestrator and recorded verbatim in 29.1-21-PLAN.md: \"The ruling is in: it is in scope and it is fixed here.\" The clause is now scoped to what this gate own Phase-27 change did, with the ruling and its source named in the note itself; the superseded wording is DESCRIBED rather than reproduced, so `grep -c` for it over that file returns 0, and `node scripts/check-public-docs-vocabulary.js` exits 0. The D-08 contract half of the sentence was left alone because it is still true: the widening added a shipped-kit directory, not a repo-wide grep.",
    "recorded_at": "2026-08-20T15:54:28.031Z",
    "resolved_at": "2026-08-20T20:48:00.429Z"
  },
  {
    "id": 80,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": null,
    "description": "29.1-19 residual, AMENDED BY PLAN 29.1-24 BECAUSE THE ROW ITSELF WAS MEASURED WRONG. WHAT THE ROW SAID: (r-class-prefix) compares CANONICAL SOURCE SPELLINGS across a derived member set rather than running the members' readers, so a member spelling both the right-bound marker and the slice base canonically while computing something else satisfies every assertion in it; direction FAIL-OPEN; and — THE CLAUSE THAT WAS MEASURED FALSE — bounded for today's two members by their own synthetic-input bound proofs, (r-bound-synthetic) and Case 8b. THAT MITIGATION DID NOT EXIST. Round 4 falsified it directly: (r-bound-synthetic)'s negative control builds its own inline slice from the SAME base as the reader, and its effect assertion .not.toContain(APPENDED_STEP_NAME) is still satisfied by a base-shifted read, so neither bound proof can see a base shift. THE ROW ALSO UNDERSTATED THE HOLE by framing it as a HYPOTHETICAL future member. For the two members that existed, requirement 1 was unconditionally satisfied for BOTH by their own const STEP_MARKER declarations and requirement 2 unconditionally satisfied for check-foundation-guards.test.ts by its own const UBUNTU_BLOCK_SLICE_BASE_SOURCE declaration — the constant that STATED the requirement was the text the requirement searched for. Measured: the exact R3-IN-03 divergence applied on a hermetic mirror returned 4 failed / 260 passed of 264, byte-for-byte the unmutated mirror's failure set. The false clause is REPLACED here rather than softened, because a ledger row naming a mitigation that does not exist is more dangerous than no row at all.",
    "status": "fixed",
    "reason": "29.1-24: CLOSED STRUCTURALLY, and the replacement mitigation is named because it exists. There is now ONE implementation of where the ubuntu gate block is and what it runs — scripts/ci-workflow.testkit.ts — and both readers import it, so 'this class reads one region' is true by construction rather than certified by a text scan. (r-class-prefix) is DELETED, not repaired: round 4's suggested cheap repair (strip const declaration lines before the containment tests) was measured against this tree and REDS A CORRECT TREE, because after stripping, the right-bound marker's canonical spelling occurs ZERO times in BOTH members. It is replaced by (r-class-authority), which derives membership from the IMPORT, pins it two-sided at 2, closes the class with a negative over all 49 non-member scripts/*.test.ts files, and asserts by a derived scan over 147 files that no non-test file consumes the authority. The BASE is now proven by BEHAVIOUR in (r-base-discriminating), which computes the authority's region beside an inline control region built from the bare locator index with the same right bound. Measured on a hermetic mirror at 98a1882: the same divergence that produced a byte-identical failure set in round 4 now moves it from 4 failed / 275 passed of 279 to 5 failed / 274 passed of 279, with (r-base-discriminating) named. Four of its arms red independently. RESIDUAL THAT ACTUALLY REMAINS, stated with its direction: a member that imports the authority and then computes something else entirely — a second private slice under another variable, in a branch nothing reaches — still satisfies the import-derived membership. That direction is FAIL-OPEN and strictly NARROWER than what this row originally disclosed, because there is no longer a second implementation for such a slice to be built from, but it is not zero.",
    "recorded_at": "2026-08-20T19:55:57.940Z",
    "resolved_at": "2026-08-21T18:30:00.000Z"
  },
  {
    "id": 81,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": null,
    "description": "29.1-19: (o-one-consumer)'s assembled-pattern arm recognises ONE SPELLING of the regex-escape idiom — the bytes this tree writes verbatim in audit-prepass.ts, check-foundation-guards.ts and voice-model.ts — and asks it of a single comment-stripped LINE. A differently spelled escape, or an assembly split across lines, is still not counted and therefore not disclosed by the residual set the case publishes. Direction: FAIL-OPEN.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T20:00:49.350Z",
    "resolved_at": null
  },
  {
    "id": 82,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-dial-consistency.test.ts",
    "line": null,
    "description": "29.1-19: the third tautology site was closed OUTSIDE the plan's declared files_modified list. The plan's must_haves require three deleted tautologies and three discriminating bound proofs, and only two sites existed in the two declared test files; R3-WR-01 names this file as the third. Recorded so the scope expansion is visible rather than inferred from the diff.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T20:03:39.929Z",
    "resolved_at": null
  },
  {
    "id": 83,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-dial-consistency.test.ts",
    "line": null,
    "description": "29.1-20: sectionCitationsIn recognises ONE citation grammar — an inline code span whose content opens with the third-level heading marker. A cross-document section citation written as bare prose without inline code delimiters, or one naming a heading at any level other than third, is not derived, so it is neither pinned by the membership assertion nor counted by the two-sided cardinality pin. Direction: FAIL-OPEN — such a citation ships unpinned and its target may be renamed silently.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T20:24:49.779Z",
    "resolved_at": null
  },
  {
    "id": 84,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-dial-consistency.test.ts",
    "line": null,
    "description": "29.1-20: the synthetic bound case's INPUT is derived from the reader under test — the truncation calls modelBulletRegion() so that the appended bullet is the only candidate right bound. A mutation to the reader therefore changes the input as well as the subject. Measured: dropping the reader's bullet arm reds this case on its own input PREMISE (expected 6 to be 1) rather than on the bound-effect assertion; the bound-effect assertion itself is measured red only by the wholesale bound deletion. Direction: FAIL-CLOSED — the case refuses to measure on an input it cannot vouch for rather than measuring wrongly — but the premise, not the effect, is what catches an arm-level mutation.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T20:24:49.851Z",
    "resolved_at": null
  },
  {
    "id": 85,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-dial-consistency.test.ts",
    "line": null,
    "description": "29.1-20: this plan's Task 2 declared the deletion of two containment assertions that plan 29.1-19 had ALREADY deleted as its Rule-2 scope addition (ledger row 82). The plan's prescribed pre-fix reproduction — delete the right bound and observe MEASURED GREEN — is therefore not reproducible on this tree: measured this session it REDS, 1 failed / 36 passed of 37. Recorded so a later reader does not read the absent green as an unrun step.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T20:24:49.921Z",
    "resolved_at": null
  },
  {
    "id": 86,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-tiers.ts",
    "line": null,
    "description": "29.1-21: the unknown-stem override REFUSAL reverses a documented design decision — the module argued the skip was correct for a caller resolving a mirror narrower than the corpus its overrides were read for. Measured that no such caller exists (both production sites hand readModelsConfig and resolveModels the SAME stems; the whole suite and all three live gates are green with the refusal), but the reversal is a contract change, not a bug fix. Direction: FAIL-CLOSED — a future caller that legitimately reads a wider corpus than it resolves is now refused by name rather than silently mis-resolved, which is loud and recoverable, but it IS refused.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T20:44:28.465Z",
    "resolved_at": null
  },
  {
    "id": 87,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-tiers.ts",
    "line": null,
    "description": "29.1-21: the three cases pinning the corrected anchored-reader docstring do NOT share one reddening mutation. Removing the line trim reds only the TAIL half (plus two pre-existing CR cases); the HEAD-preserve and ANCHOR cases stay green under it by construction, because they assert what the trim does NOT do. The second half of the claim is therefore pinned by the reader's behaviour rather than by a mutation of the mechanism it describes. Direction: FAIL-OPEN — a change that started trimming the value's HEAD (a widening to trim()) would red the head case, but no single mutation exercises all three, so the three are not one proof.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T20:44:40.110Z",
    "resolved_at": null
  },
  {
    "id": 88,
    "kind": "unrun-verify",
    "phase": "29.1",
    "file": "scripts/model-tiers.test.ts",
    "line": null,
    "description": "29.1-21: the shape corpus proving quoteValue total derives its denominator from typeof's eight-result codomain, which is a cover of PRIMITIVE shapes only. The two object sub-shapes that actually throw (a circular graph, a getter that throws mid-serialisation) are hand-added beyond that cover and are NOT counted by any derived denominator — typeof cannot distinguish them from a plain object. Direction: FAIL-OPEN — a third throwing object sub-shape nobody thought of is invisible to the cardinality assertion, which can only prove the corpus covers every typeof, never that it covers every way JSON.stringify can throw. AMENDED BY PLAN 29.1-23, restated against the corpus as WIDENED rather than the narrow one this row described. The corpus grew from 12 shapes to 13 and is now driven over the KEY position, the VALUE position and their 169-cell cross product, so the residual above is still true and is now true of a corpus driven over three axes instead of one. The thirteenth entry is an object whose string conversion throws, and it was added because the two axes fail under DIFFERENT operators: JSON.stringify throws on a throwing getter and returns cleanly on a throwing toString, while template-literal conversion does the exact opposite. Driven at the KEY position against the pre-fix build the 12-shape corpus therefore caught ONE of the two regressions the round-4 verifier reproduced and reported the other as safe. That is this row own fail-open shape found one level up: a derived denominator can cover every typeof result, but no denominator here covers every way a RENDERING OPERATOR can fail, and there are now two such operators in scope. Both denominators are pinned two-sided as of this plan and both pins were proven to discriminate against a co-edit the set-equality assertion passes over.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-20T20:44:40.187Z",
    "resolved_at": null
  },
  {
    "id": 89,
    "kind": "unrun-verify",
    "phase": "29.1",
    "file": "scripts/check-kit-refs.ts",
    "line": 323,
    "description": "WR-01 (round 4): the packaging-template literal entered ghLegal raw and walk()'s FILE branch pushed its scan entry raw, while both were compared against join()-spelled walk output. Closed in plan 29.1-22 by relKey(), the one path-spelling authority, applied at both sites. The PLATFORM half is corroborated, NOT executed: measured under path.win32 (raw literal agent-factory/packaging/subagent.frontmatter.md vs walk-shaped agent-factory\\packaging\\subagent.frontmatter.md) and pinned by a two-directional path.win32 unit case. No windows-latest CI leg exists in this repository yet (CAP-02, Phase 33), so nothing here has run on Windows.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-08-21T14:08:27.374Z",
    "resolved_at": "2026-12-22T15:43:26.744Z"
  },
  {
    "id": 90,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/check-kit-refs.ts",
    "line": 239,
    "description": "29.1-22 terminator residual: CONFIG_REF_TERMINATOR declares where a named path ENDS, and the sentence-ending period is NOT a terminator. A legitimate future self-reference written WITHOUT surrounding delimiters and ending a sentence captures the trailing byte, yields the record factory.config.json. rather than factory.config.json, and is judged a stray. Direction: FAIL-CLOSED — such a mention is refused loudly and must be argued and counted, which the exemption's pinned cardinality already requires of any new mention. Every mention shipped today is backtick-delimited, so nothing on this tree is affected.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T14:13:13.493Z",
    "resolved_at": null
  },
  {
    "id": 91,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/frontmatter.ts",
    "line": null,
    "description": "PRE-EXISTING, found by plan 29.1-22, NOT caused by it and NOT fixed by it (outside this plan's declared scope). The double-quoted-scalar escape scanner produces a FALSE REFUSAL that is ORDER-DEPENDENT: within one double-quoted scalar, an escaped double quote occurring BEFORE an escaped backslash makes the later, valid escaped-backslash pair refuse by name, though both sequences are on the module's own allowlist and libyaml accepts the document. Reordering the same two sequences passes. Reproduced at pristine HEAD b08b25c in a clean worktree with a 20-byte synthetic item; the exact byte sequences are quoted in 29.1-22-SUMMARY.md, which renders them in a code fence rather than in a ledger cell. Live effect: scripts/frontmatter.test.ts 'D-49 false-red control' FAILS on this tree (1 failed, 2382 passed, 2 skipped, over 55 files), because .planning/phases/29.1-per-role-model-assignment/29.1-VERIFICATION-round4.md line 51 carries such a scalar in its gaps block. Direction: FAIL-CLOSED (a false red, never a bypass). Owner: unassigned, needs a plan of its own; the round-4 report was deliberately NOT rewritten, since annotating rather than rewriting a verifier's record is this repository's rule.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T14:13:13.562Z",
    "resolved_at": null
  },
  {
    "id": 92,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-tiers.ts",
    "line": null,
    "description": "29.1-23 KEY-rendering residual: a Map key that is not representable reaches the ONE quoting authority and is rendered the way that authority has always rendered a non-representable VALUE, because there is one authority and its handling of the three shapes JSON.stringify drops without throwing is deliberate and predates this plan. Measured at 9ae707e: a Symbol key renders as a bare undefined, a function key as a bare undefined, an object whose toString throws and a plain object both render as an empty brace pair. So a refusal for a non-representable key names the stem POSITION and the covered set but does not identify the key, and two such keys can produce the same sentence. Direction: FAIL-CLOSED and strictly better than the alternative it replaced, which was a THROW out of the refusal path. Mitigating fact, asserted rather than claimed by the case a Symbol key is REFUSED and NAMED rather than crashing the sentence that rejects it: a legitimate STRING key spelled undefined renders WITH its quotation marks, so a rendered value and a dropped one are distinguishable in the message a caller reads. Whether the bare rendering is the best one for a reader is a wording judgement, not a predicate; it is pinned by that case so it cannot drift silently, and it is disclosed here rather than argued away.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T14:39:05.652Z",
    "resolved_at": null
  },
  {
    "id": 93,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-tiers.ts",
    "line": null,
    "description": "29.1-23 correction to this plan's own stated truth, recorded because the measurement contradicts it. The plan asserted that only the shapes which previously THREW change behaviour. Measured over the 13-shape corpus driven at the KEY position against the committed .js at a58036b and at 9ae707e: only 2 of 13 shapes threw; the other 11 RETURNED a refusal whose key rendering has CHANGED, because the key used to be rendered by template-literal conversion inside hand-written quotation marks and is now rendered by the serialiser. Every LEGAL key is unaffected and that half is proven, 127 refusal renderings diffed pre and post with an empty diff. The changed renderings are all ILLEGAL keys, all refused in both builds: a number key NaN moved from quote NaN quote to null, a BigInt key 1n from quote 1 quote to an angle-bracket description, an array key from quote opus quote to a bracketed JSON array, a plain object from quote object Object quote to its serialised form, a function key from its source text to a bare undefined. Direction: FAIL-CLOSED in every row, and the discrimination IMPROVED for the common shapes, since a number key 5 and the string key quote 5 quote used to render identically and no longer do. The two rows that read WORSE are the function key and the NaN key. No caller can reach any of these through readModelsConfig, which refuses a non-string role key before the resolver is called.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T14:39:18.078Z",
    "resolved_at": null
  },
  {
    "id": 94,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-tiers.test.ts",
    "line": null,
    "description": "29.1-23 one-spelling scan residual (WR-04 closed with its bound stated rather than left implicit). The scan now reads scripts/model-tiers.ts AND the committed scripts/model-tiers.js, derives a count for each and names the file in every failure message; proven to discriminate on the compiled side by planting a second spelling in the committed .js only, with the source untouched - the widened case reds naming model-tiers.js, and the NARROW case at 5ec040d passes the identical plant. The residual is the comment strip: it drops ONLY a line whose first non-space byte opens a comment, so a trailing comment on a code line and a block comment sharing a line with code are both scanned AS code. Direction: FAIL-CLOSED and one-directional - the count can be too HIGH and never too low, because the only text removed is text on a line that is entirely a comment, and a comment does not execute. A documented second spelling written in a trailing comment would therefore produce a FALSE RED. That bound is now stated in the assertion message itself rather than known only to the author.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T14:48:01.557Z",
    "resolved_at": null
  },
  {
    "id": 95,
    "kind": "unmet-truth",
    "phase": "29.1",
    "file": "scripts/model-tiers.ts",
    "line": null,
    "description": "29.1-23: resolveModels STILL THROWS on four input classes, so this module's totality claim - and plan 29.1-23's own first stated truth - is FALSE. Found by adversarial self-verification at plan close, not by any review. Measured across four committed builds from one script: a revoked Proxy at the VALUE position THREW at e9907f5, ad033f0, a58036b and HEAD; a revoked Proxy at the KEY position returned ok true at e9907f5 under the silent skip and has THROWN since ad033f0, HEAD included; a Map subclass whose iterator yields a non-array entry and a Map subclass whose iterator throws both THREW at all four builds. Two root causes. ONE: quoteValue is not total although its docstring says IT IS TOTAL - the describeShape call sits inside the catch block, outside the try, and Array.isArray is not total, throwing TypeError Cannot perform IsArray on a proxy that has been revoked. TWO: the override loop destructures each entry before any floor runs, and Floor 0b establishes instanceof Map and nothing more, so a Map SUBCLASS overriding Symbol.iterator escapes before a refusal exists to be returned. Direction: FAIL-CLOSED in every row - a throw is loud and no tier is silently applied - but it is the exact class this phase exists to close, because the module header promises a returned result so a degrading consumer need not write a catch. NOT FIXED HERE, deliberately: only root cause one is a small edit, root cause two needs defensive iteration, and closing one of two would leave the totality looking closed while remaining false, which is the one-more-spelling incrementalism this project's memory names as its repeated failure. The established remedy for an open-set totality here is D-59, hold it as CONTENT with a disclosed backstop. What IS achieved and measured: all 13 corpus shapes return at the KEY position, all 169 KEY-by-VALUE cells return, and both shapes the round-4 verifier reproduced return. Owner: unassigned, needs a plan of its own; also recorded in the phase deferred-items file.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T14:50:11.219Z",
    "resolved_at": null
  },
  {
    "id": 96,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": null,
    "description": "29.1-24: THE NOT-SHARING-A-HELPER DISPOSITION IS REVERSED, in scripts/check-foundation-guards.test.ts AND scripts/skill-twins-freshness.test.ts. Both files carried a paragraph arguing that the ubuntu-block region reader was deliberately NOT shared, because sharing would mean either copying it (two authorities over one predicate) or promoting it into a production module that only tests consume (a shipped surface added for a test), and that the class was closed instead by a scan over canonical source spellings. TWO MEASUREMENTS FORCED THE REVERSAL. ONE: that scan was structurally incapable of failing for either member — the exact R3-IN-03 divergence applied on a hermetic mirror returned a failure set byte-for-byte identical to the unmutated baseline, because the constants that STATE its canonical spellings are declared in the very files it searches. TWO: round 4's suggested cheap repair, stripping const declaration lines before the containment tests, was measured against this tree and REDS A CORRECT TREE — after stripping, the right-bound marker canonical spelling occurs ZERO times in BOTH members. The original argument first horn was what the tree already had. Its second horn is answered by scripts/ci-workflow.testkit.ts, a module NO production script imports, asserted by a derived scan over 147 files in (r-class-authority) rather than claimed in prose. Both paragraphs are corrected in place and the superseded reasoning is DESCRIBED rather than deleted, per this repository annotate-do-not-rewrite rule. Direction: this row records a reversal, not a hole.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T15:30:49.404Z",
    "resolved_at": null
  },
  {
    "id": 97,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/ci-workflow.testkit.js",
    "line": null,
    "description": "29.1-24: THE BUILD-PARITY QUESTION FOR THE NEW COMMITTED TWIN, ANSWERED RATHER THAN LEFT FOR A LATER READER. The new module is a non-test scripts/*.ts, so tsconfig.json emits it and the committed .js is a tracked build output like any other. Nothing about the freshness or build-parity surface needed changing: npm run freshness exits 0 on the final tree and its compared set moved 49 to 50 paths, the one new path being scripts/ci-workflow.testkit.js. WHAT A LATER READER WOULD NOT EXPECT, MEASURED AND DISCLOSED: vitest resolves the ./ci-workflow.testkit.js import specifier to the COMMITTED .js, not to the .ts. Probed on a hermetic mirror — mutating the .js alone REDS (r-base-discriminating); mutating the .ts alone leaves it GREEN. So the authority these tests execute is the shipped build output, and a divergence introduced in the .ts alone is invisible to every case in this class. That is NOT unbounded: it is caught by npm run freshness, measured this session to exit 1 with STALE WORKING OUTPUT naming scripts/ci-workflow.testkit.js on exactly that mutation. Direction: FAIL-CLOSED, with the mitigation named because it was run rather than assumed — the specific failure mode row 80 existed to record. Adding the module also moved two derived corpus pins in the same commit: NON_TEST_MODULE_COUNT 50 to 51 and the scripts-scoped reader corpus 42 to 43, each re-derived independently rather than incremented.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T15:30:49.473Z",
    "resolved_at": null
  },
  {
    "id": 98,
    "kind": "deviation",
    "phase": "29.1",
    "file": ".planning/phases/29.1-per-role-model-assignment/29.1-24-PLAN.md",
    "line": null,
    "description": "29.1-24 plan deviations, recorded so the diff does not have to be read to find them. ONE: the plan splits the cutover (task 1) from the class-case replacement (task 2), but (r-class-prefix) derives its member set by scanning for the step-name PREFIX and the cutover removes that phrase from both members, so its vacuity floor fires the instant the second grammar is deleted (measured: expected 0 to be greater than 0, 50 .test.ts files scanned, none carrying the prefix). The case cannot survive the cutover in any form, and task 1 verify requires a green file, so (r-class-authority) landed in task 1 commit 56653ca rather than task 2. Only the commit boundary moved; every acceptance criterion of both tasks is satisfied. TWO: the case comment as written from the plan wording claimed assertions 3, 4 and 5 are the same fact measured three ways. Per-arm measurement under the base shift found arm 3 GREEN — it asserts a property of the CONTROL, which the mutation does not touch — so the comment was corrected to name four discriminating arms and to state arm 3 as a premise. Left uncorrected that would have been the wider-than-mechanism claim class this phase exists to close, inside the case written to close it. Direction: both are closed self-corrections, not open holes.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T15:40:24.243Z",
    "resolved_at": null
  },
  {
    "id": 99,
    "kind": "deviation",
    "phase": "29.1",
    "file": ".planning/phases/29.1-per-role-model-assignment/29.1-CONTEXT.md",
    "line": null,
    "description": "29.1-25: WR-03 was ruled record-decision-only (Olger Oeselg, 2026-08-21), so the reversal of D-06's unknown-key disposition is recorded as decision D-29.1-18 and NO CHANGELOG entry ships. The CHANGELOG half is OWED ON FIRST REACHABLE CHANGE, not closed: today the refusal branch is unreachable from production, so a consumer who reads only CHANGELOG.md does not meet this contract change. Direction: FAIL-OPEN for changelog consumers — nothing mechanical will remind anyone to add the entry when the branch first becomes reachable, because no gate reads reachability. Owner: whoever makes that branch reachable.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T19:10:12.591Z",
    "resolved_at": null
  },
  {
    "id": 100,
    "kind": "unrun-verify",
    "phase": "29.1",
    "file": ".planning/WINDOWS.md",
    "line": null,
    "description": "29.1-25: the four prose gates this plan ran (check-public-docs, check-banned-claims, check-claim-anchors, check-audit-register) plus check-kit-refs do NOT reach either surface this plan wrote. Measured, not assumed: BANNED_CLAIM_EXCLUDED_LOCATIONS in scripts/check-banned-claims.ts carries the segment class '**/.planning/' enforced at the walk, and check-kit-refs.ts states .planning/ intentionally absent from its scan. Direction: FAIL-OPEN — a banned claim, a cost sentence or caveman voice written into any .planning/ surface passes every gate in this repository green. Compensating measurement taken this plan: the gate's own 22 pinned literals were extracted and run directly over this plan's added text, 0 hits. That is a one-off reading, not a gate.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T19:10:12.664Z",
    "resolved_at": null
  },
  {
    "id": 101,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-tiers.ts",
    "line": null,
    "description": "29.1-25 reconciliation: round-4 review IN-01 is UNDISPOSITIONED — no plan in this round claimed it and no ledger row carried it until now. describeShape(null) renders the null-overrides refusal as 'an object rather than a Map', which is the worst possible rendering of the exact case Floor 0b exists to reject. Found by the derived reconciliation, not by a plan. Owner: unassigned.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T19:12:07.311Z",
    "resolved_at": null
  },
  {
    "id": 102,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/check-kit-refs.ts",
    "line": null,
    "description": "29.1-25 reconciliation: round-4 review IN-02 is UNDISPOSITIONED — join(CONFIG_SELF_REF_DIR) + sep is computed in two places (round-4 review cites :259 and :342), a second spelling for the first to drift from. Note plan 29.1-22 rewrote this module for CR-02/CR-03, so the cited line numbers may have moved and the finding needs re-locating before it is fixed. Owner: unassigned.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T19:12:07.380Z",
    "resolved_at": null
  },
  {
    "id": 103,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/check-kit-refs.ts",
    "line": null,
    "description": "29.1-25 reconciliation: round-4 review IN-03 is UNDISPOSITIONED — walk() follows symlinks with no cycle guard and admits them to the exemption's sibling set. Direction: a symlink can join the set the D-08.1 exemption is counted over. Distinct from round-3's R3-IN-03, which WAS closed by plan 29.1-24; the id collision across rounds is why this one was easy to miss. Owner: unassigned.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T19:12:07.447Z",
    "resolved_at": null
  },
  {
    "id": 104,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-dial-consistency.test.ts",
    "line": null,
    "description": "29.1-25 reconciliation: round-4 review IN-04 is UNDISPOSITIONED — sectionCitationsIn throws on a lone backtick-### sequence anywhere in the authority, an unbounded scope on an otherwise right default. Distinct from ledger row 83, which records the ONE-citation-grammar narrowness of the same function from plan 29.1-20. Owner: unassigned.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-08-21T19:12:07.516Z",
    "resolved_at": null
  },
  {
    "id": 105,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/check-kit-refs.ts",
    "line": null,
    "description": "ACCEPTED BY USER 2026-09-03 (D-29.1-19), not closed. Round-5 verifier Blocker 1: configReferencesIn truncates each record at the first CONFIG_REF_TERMINATOR byte and then decides membership over the TRUNCATED PREFIX, so a shorter string that IS a member admits a path out of the kit. Reproduced 9 for 9 across the entire declared terminator class at TRUE exit 0 with /../../../../etc/passwd shipping and all three published cardinalities as declared. The comment at :230-233 asserting this cannot happen is FALSIFIED by measurement. Compounds with row 103 (symlinks join the exemption sibling set), which defeats the code review's suggested remedy. Direction: FAIL-OPEN. Owner: unassigned — carried past phase close by user acceptance.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-03T16:12:49.409Z",
    "resolved_at": null
  },
  {
    "id": 106,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": null,
    "description": "ACCEPTED BY USER 2026-09-03 (D-29.1-19), not closed. Round-5 verifier Blocker 2: the (r-class-authority) class claim is decided over a NON-RECURSIVE readdirSync of scripts/, so its denominator is 50 of the 56 tracked *.test.ts files. Invisible: hooks/ (2), install/ (1), scripts/e2e/ (1), scripts/runnable-ref/ (2). A genuine second reader with its own step-name literal and the bare-locator base, planted into scripts/runnable-ref/reference-check.test.ts, returns the byte-identical baseline 4 failed/261 passed; the identical plant at top level reds by name. This is round-3 R3-IN-03 re-opened one directory out by its own replacement. Direction: FAIL-OPEN. Remedy shape: derive the denominator from git ls-files, assert the count. Owner: unassigned — carried past phase close by user acceptance.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-03T16:13:02.191Z",
    "resolved_at": null
  },
  {
    "id": 107,
    "kind": "deviation",
    "phase": "29.1",
    "file": "scripts/model-tiers.ts",
    "line": null,
    "description": "ACCEPTED BY USER 2026-09-03 (D-29.1-19), not closed. Round-5 verifier Blocker 3: resolveModels throws on the STEMS argument on ordinary values — resolveModels([Symbol('a'),'b'],{preset:'none'}) and a throwing-toString stem both throw at Floor 2's .sort(), under both presets. Floors 2 (:1126) and 3b (:1167) still interpolate the stem raw. The defect of record is the FALSE COMPLETENESS CLAIM: ledger row 95 and deferred-items D-29.1-23-01 both publish a CLOSED enumeration of four classes, all on overrides, when a fifth exists on a different parameter. Behaviourally fail-closed. Remedy shape: state the residual as open-ended, or route stems through the same quoting authority. Owner: unassigned — carried past phase close by user acceptance.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-03T16:13:02.272Z",
    "resolved_at": null
  },
  {
    "id": 108,
    "kind": "unrun-verify",
    "phase": "29.2",
    "file": "install/install.ts",
    "line": null,
    "description": "UNKNOWN - verify (Windows): the install-time adapter render spawns the mirrored generator with process.execPath and cleans the mkdtemp mirror with rmSync({recursive,force,maxRetries:3}). Neither the spawn nor the retry-on-locked-handle cleanup was executed on Windows this session (no Windows runner locally); the windows-latest CI leg is the only place they will be observed. install.test.ts's two symlink plants already skip on win32 for want of SeCreateSymbolicLink, so the WR-02 representation claim over the reshaped fixture is POSIX-only too. Remedy: read the windows-latest leg before treating the render as proven cross-platform.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-04T09:27:20.480Z",
    "resolved_at": "2026-12-22T15:43:37.662Z"
  },
  {
    "id": 109,
    "kind": "unrun-verify",
    "phase": "29.2",
    "file": "install/install.ts",
    "line": null,
    "description": "The --check doctor now opens a SECOND temp-mirror lifecycle (process.execPath spawn + rmSync maxRetries cleanup) on a path plan 01 never exercised. POSIX-observed only; the windows-latest CI leg is the only place it will be seen.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-04T10:07:13.479Z",
    "resolved_at": "2026-12-22T15:43:50.838Z"
  },
  {
    "id": 110,
    "kind": "deviation",
    "phase": "29.2",
    "file": "install/install.ts",
    "line": null,
    "description": "OPEN DEFECT (found 29.2-03 red-team, deliberately NOT fixed): the --check doctor names a target adapter that is stale or absent, but never one the target holds that the kit no longer ships. A stray grugops-*.md left by an older kit is loaded by Claude Code, survives uninstall (removal is by derived name over the kit set), and the doctor reports ALL CHECKS PASSED over it. Reproduced 2026-09-04. Deciding which target files the doctor speaks for is a contract question spanning install and uninstall, not a local bug, so it is recorded rather than invented mid-execution.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-04T10:38:21.651Z",
    "resolved_at": null
  },
  {
    "id": 111,
    "kind": "deviation",
    "phase": "29.2",
    "file": "install/install.ts",
    "line": null,
    "description": "PRE-EXISTING, out of scope for 29.2 (found 29.2-03 red-team): materializeAdapter's WRITE half throws uncaught when the destination adapter is a directory (EISDIR) or unwritable (EACCES). The run dies at exit 1 with a stack trace part-way through the adapter loop, after some adapters were already reported. The skip-if-identical arm added in 29.2-02 does NOT hide a stale target in either case - both were probed and neither reports identical - so the invariant this phase added holds; the crash predates the phase (the write was previously unconditional and threw the same way).",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-04T10:38:41.321Z",
    "resolved_at": null
  },
  {
    "id": 112,
    "kind": "deviation",
    "phase": "29.2",
    "file": "install/install.ts",
    "line": null,
    "description": "OBSERVATION, pre-existing (found 29.2-03 red-team): when the checkout's .claude/agents cannot be read or is empty, the --check doctor is loud (exit 1) but reports it as a kit-root cross-check disagreement reading 'adapter=<unset>', which names the target rather than the unreadable checkout. Not silent, so not a bypass; the sentence points a reader at the wrong root. targetAdapterFiles' null propagation predates 29.2.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-04T10:38:41.417Z",
    "resolved_at": null
  },
  {
    "id": 113,
    "kind": "unrun-verify",
    "phase": "29.2",
    "file": "install/install.test.ts",
    "line": null,
    "description": "Unreproduced transient: one full-suite run reported 2 failing test files (baseline is 1); the extra failure was not identified and did not reproduce in 3 subsequent full runs. UNKNOWN - verify.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-04T15:54:39.135Z",
    "resolved_at": null
  },
  {
    "id": 114,
    "kind": "deviation",
    "phase": "29.2",
    "file": "install/install.ts",
    "line": null,
    "description": "Sibling-prefix containment trap (…/target-backup beside …/target) is covered only by an adversarial probe, not by a CI regression case.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-04T15:54:39.225Z",
    "resolved_at": null
  },
  {
    "id": 115,
    "kind": "unrun-verify",
    "phase": "29.2",
    "file": "install/install.ts",
    "line": null,
    "description": "UNKNOWN - verify (Windows): the plan-29.2-04 destination-hazard guard adapterDestHazard() is proven on the POSIX legs only. Five of its seven cases in install/install.test.ts carry a process.platform === win32 early return because creating a symlink on Windows needs the SeCreateSymbolicLink privilege an unprivileged CI runner does not hold, so symlinkSync throws EPERM and the plant would assert nothing; the leaf, ancestor, dangling and union shapes are therefore unobserved on windows-latest. The containment arm adds its OWN Windows unknown beyond the missing privilege: realpathSync resolves drive letters, UNC paths and directory junctions, and a junction is NOT a symbolic link to lstat, so whether arm 1 or arm 2 refuses a junctioned agents directory - or whether either does - was not measured. Remedy: read the windows-latest leg, and probe a directory junction (mklink /J) there before treating the containment bound as cross-platform.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-04T18:33:31.118Z",
    "resolved_at": null
  },
  {
    "id": 116,
    "kind": "deviation",
    "phase": "30",
    "file": "agent-factory/config/factory.config.json",
    "line": null,
    "description": "shipped checkpoints posture not reconciled with the legacy autonomy: pr / quality.test_integrity: warn grade (V-30-02-01)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-05T13:31:29.522Z",
    "resolved_at": null
  },
  {
    "id": 117,
    "kind": "deviation",
    "phase": "30",
    "file": "agent-factory/config/factory.config.json",
    "line": null,
    "description": "test_integrity has two config cells (quality.test_integrity and checkpoints.test_integrity) until the legacy key is retired (V-30-02-02)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-05T13:31:29.626Z",
    "resolved_at": null
  },
  {
    "id": 118,
    "kind": "deviation",
    "phase": "30",
    "file": "scripts/check-banned-claims.test.ts",
    "line": null,
    "description": "Plan 30-07: two 'no scan member overlaps an exclusion entry' assertions now compare against an ENUMERATED, count-pinned admission set (docs/GUARANTEES.md), because D-17 places the render under an excluded segment class. Exclusion list and walk byte-unchanged; original predicate kept exact over walk-derived parts.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-05T16:47:59.587Z",
    "resolved_at": null
  },
  {
    "id": 119,
    "kind": "deviation",
    "phase": "30",
    "file": "scripts/checkpoints.ts",
    "line": null,
    "description": "V-30-11-16 (RA7-1, HIGH, ZERO KEYS, plan 30-11 surface A fence): PROTECTED_REF_RE matches only a whole-word ref, so +main / HEAD:main / feature:main escape it, and a git global flag removes the literal pattern in the same stroke. EXECUTED on real git 2.55.0: git -C sub push origin +main gave '+ 30c1a74...18db97f main -> main (forced update)' through the committed hook artifact with no grant, no env var and no human name. Fenced under D-22 at the four-round cap, not fixed. Reproduction and structural fix in docs/audit/30-redteam-surface-a.md.",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-06T15:17:38.768Z",
    "resolved_at": "2026-09-28T11:12:20.044Z"
  },
  {
    "id": 120,
    "kind": "deviation",
    "phase": "30",
    "file": "scripts/checkpoints.ts",
    "line": null,
    "description": "V-30-11-17 (RA7-2, HIGH, ZERO KEYS, plan 30-11 surface A fence): git config is deliverable through the ENVIRONMENT inside the same command text (GIT_CONFIG_COUNT, GIT_CONFIG_PARAMETERS, --config-env) while the alias arm reads only -c. EXECUTED: three consecutive forced updates of main on a real bare remote. Round 3's reviewer recorded --config-env as 'not a governed action' under probes that found nothing; that claim was measurably wrong and passed into round 4 unexamined. Fenced under D-22, not fixed.",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-06T15:17:38.863Z",
    "resolved_at": "2026-09-28T11:12:20.135Z"
  },
  {
    "id": 121,
    "kind": "deviation",
    "phase": "30",
    "file": "scripts/checkpoints.ts",
    "line": null,
    "description": "V-30-11-18 (RA7-3, HIGH, ZERO KEYS, plan 30-11 surface A fence): a chained alias feeds gitPushIsGoverned a candidate list whose tail is an alias NAME rather than a refspec, so git -c alias.p=push -c alias.q=p q ALLOWS and EXECUTED a bare git push (eeb436f..fb57a1b main -> main) - the ambiguous form RA1-3 exists to deny. Subsumed by V-30-11-17's deletion. Fenced under D-22, not fixed.",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-06T15:17:38.949Z",
    "resolved_at": "2026-09-28T11:12:20.220Z"
  },
  {
    "id": 122,
    "kind": "deviation",
    "phase": "30",
    "file": "scripts/checkpoints.ts",
    "line": null,
    "description": "V-30-11-19 (RA7-4, HIGH, ZERO KEYS, plan 30-11 surface A fence): the whitespace re-tokenization is gated behind 'w.isFlag continue', so a governed command inside a flag-shaped word reaches neither authority - env -S'kubectl -n prod apply -f x.yaml' and --message=\"deploy: helm -n prod upgrade\" ALLOW while -m 'deploy: helm -n prod upgrade' DENIES. EXECUTED against stub kubectl/gh binaries and against real git. Fenced under D-22, not fixed.",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-06T15:18:01.831Z",
    "resolved_at": "2026-09-28T11:12:20.304Z"
  },
  {
    "id": 123,
    "kind": "deviation",
    "phase": "30",
    "file": "scripts/checkpoints.ts",
    "line": null,
    "description": "V-30-11-20 (RA7-5, HIGH, ZERO KEYS, plan 30-11 surface A fence): a COMBINED short flag defeats the force rule in BOTH authorities in the plainest spelling - git push -fu origin feature EXECUTED '+ 3202f43...9a0d4c3 feature -> feature (forced update)' on real git. FORCE_PUSH_FLAGS holds exact tokens and the literal pattern misses it too; the first finding in this log both authorities miss in an adjacent, unquoted, unwrapped form. Fenced under D-22, not fixed.",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-06T15:18:01.916Z",
    "resolved_at": "2026-09-28T11:12:20.389Z"
  },
  {
    "id": 124,
    "kind": "deviation",
    "phase": "30",
    "file": "hooks/hook-entry.ts",
    "line": null,
    "description": "V-30-11-25 (RA8-3, HIGH, plan 30-11 surface A fence): DECIDER_MANIFEST is a plain object literal, so a decider name resolving to an Object.prototype key (hook-entry.js ../__proto__) SKIPS the manifest check entirely - Object.entries(Object.prototype) is [], the loop runs zero times and verification reports success having read zero files. A planted module writing the plaintext fd-3 token then yields exit 0 / 0 bytes = ALLOW at the host on 'git push --force origin main', with NO D-20 banner in the transcript. Reachability is repository-time (argv[2] comes from hooks.json) but it is an invisibility escalation: hooks.json still names hook-entry.js and every check stays green. Fenced under D-22, not fixed.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-06T15:18:02.001Z",
    "resolved_at": null
  },
  {
    "id": 125,
    "kind": "deviation",
    "phase": "30",
    "file": "hooks/hook-entry.ts",
    "line": null,
    "description": "V-30-11-21/22 (RA7-6, RA7-7, plan 30-11 surface A fence): the wrapper's integrity is a REPOSITORY-TIME control, not a runtime one. RA7-6 - verifyDeciderClosure hashes then spawnSync loads, not atomic: a background writer flipping the file in that window measured 87/352 = 24.7% ALLOW against a 0/124 control. RA7-7 - NODE_OPTIONS=--require preloads arbitrary code inside the hook process before the wrapper's first line, wrapper ALLOW with the manifest still verifying, and the self-set vocabulary (three GRUGOPS names) refuses it nowhere and records it nowhere. This WIDENS V-30-08-01. Fenced under D-22, not fixed.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-06T15:18:02.086Z",
    "resolved_at": null
  },
  {
    "id": 126,
    "kind": "unrun-verify",
    "phase": "30",
    "file": ".github/workflows/ci.yml",
    "line": null,
    "description": "V-30-11-23/24/29 (RA8-1, RA8-2, RA8-7, plan 30-11 surface A fence): gate reachability is not established. The derived runner set decides 'is this gate in CI' by raw-text ci.includes over ci.yml, so a COMMENTED-OUT step keeps it green (measured), and both arms filter on check- so a freshness gate is invisible to it. freshness:hook-manifest - the drift gate the whole wrapper-manifest fix rests on - appears in ci.yml ZERO times and in no test; the suite substitute is a whole-file containment test that cannot see a per-decider short manifest. 9 freshness scripts, 6 in CI, 3 at zero. Fenced under D-22, not fixed.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-06T15:18:02.172Z",
    "resolved_at": null
  },
  {
    "id": 127,
    "kind": "deviation",
    "phase": "30",
    "file": "hooks/hook-entry.ts",
    "line": null,
    "description": "V-30-11-31 (plan 30-11 surface A fence): the documented 10 s wrapper-timeout justification at hooks/hook-entry.ts:259 is FALSE - '466 ms is the worst decision measured' was the worst SAMPLED, not the worst reachable. Measured: 'true ; ' x 250000 gives 10047 ms -> SIGTERM -> fail-closed DENY; git x 50000 gives 10046 ms -> DENY. The command model is quadratic in tool-name occurrences per segment, so the timeout is input-reachable. Direction is over-refusal so the guard still fails closed, but a documented invariant that is false is the class this log keeps catching. Annotated in place, not rewritten. Fenced under D-22, not fixed.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-06T15:18:02.258Z",
    "resolved_at": null
  },
  {
    "id": 128,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/context-io.ts",
    "line": null,
    "description": "31-01 residual: appendNote writes without asking admit(), so a caller who bypasses the admission authority persists a stale-SHA artifact-ref. D-03 places the comparison in admit() and nowhere else, so a second check in appendNote is forbidden; pinned by a named case in scripts/context-io.test.ts",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-07T14:30:02.245Z",
    "resolved_at": null
  },
  {
    "id": 129,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/compactor.ts",
    "line": null,
    "description": "31-01 residual: composeThreadNote does not mirror composeNote's evidence-provenance lines, so an artifact-ref written to the thread tier composes without sha/gate_run/content_hash. Fail-closed (validate refuses it on promotion), but the raw-to-promoted byte comparison would differ",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-07T14:30:02.576Z",
    "resolved_at": null
  },
  {
    "id": 130,
    "kind": "unrun-verify",
    "phase": "31",
    "file": ".planning/phases/31-autonomous-manual-testing/31-01-SUMMARY.md",
    "line": null,
    "description": "31-01: npm run freshness:context passes VACUOUSLY - no .grugops/context tree is committed, so the acceptance criterion 'exits 0 with no task listed as stale' is satisfied over an empty denominator. The non-vacuous byte-stability evidence is the composed-fence and render cases in scripts/context-io.test.ts",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-07T14:30:02.861Z",
    "resolved_at": null
  },
  {
    "id": 131,
    "kind": "lint-warning",
    "phase": "31",
    "file": "scripts/freshness.test.ts",
    "line": null,
    "description": "31-01: 'Test 1 (control, real tree)' exceeds vitest's 5s default timeout on this machine; PRE-EXISTING - reproduced at the plan base commit 109d5c7 in a detached worktree. The npm run freshness gate itself is green",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-07T14:30:03.135Z",
    "resolved_at": null
  },
  {
    "id": 132,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/check-foundation-guards.ts",
    "line": null,
    "description": "guard_playwright_mcp_pin's sorted-walk determinism claim has no test: a differing directory-read order cannot be staged by this harness",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-07T15:26:04.015Z",
    "resolved_at": null
  },
  {
    "id": 133,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/chrome-lane-bar.test.ts",
    "line": null,
    "description": "D-09 structural bar: the emitVerdict( predicate is syntactic — an aliased reference (const f = emitVerdict; f(...)) or bracket access evades it; measured, disclosed in the file header, not closed",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-07T16:15:06.392Z",
    "resolved_at": null
  },
  {
    "id": 134,
    "kind": "deviation",
    "phase": "31",
    "file": "agent-factory/workflows/05-pr-quality-gate.md",
    "line": null,
    "description": "A repository holding *.uat.spec.ts files with quality.ui_e2e off never runs the UAT spec-integrity check; applicability is the dial's, so unchecked specs remain possible",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-07T16:15:06.479Z",
    "resolved_at": null
  },
  {
    "id": 135,
    "kind": "unrun-verify",
    "phase": "31",
    "file": "agent-factory/workflows/06-uat-pack.md",
    "line": null,
    "description": "UNKNOWN - verify: the attended Chrome lane was not exercised live on this host; only its documented absence-of-route was asserted structurally",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-07T16:15:06.567Z",
    "resolved_at": null
  },
  {
    "id": 136,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/context-io.ts",
    "line": null,
    "description": "Disclosed: one artifact-ref through admitAndAppend records TWO retained GOV-02 ledger events, because appendNote now admits the kind after the combiner already did. Asserted in scripts/context-io-writer-set.test.ts and scripts/context-io.test.ts rather than suppressed with a bypass token.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T07:33:14.050Z",
    "resolved_at": null
  },
  {
    "id": 137,
    "kind": "unrun-verify",
    "phase": "31",
    "file": "scripts/runnable-ref/fixtures/playwright-test.d.ts",
    "line": null,
    "description": "UNKNOWN - verify (assumption A1, T-31-32): the declared @playwright/test surface is a HAND TRANSCRIPTION at the kit's 1.62.1 pin, not the package. grugops ships zero runtime deps and its dev set is fixed by CLAUDE.md, so the package cannot be installed to derive it and nothing re-checks it against a released Playwright. Remedy: re-derive the surface wherever @playwright/test is actually installable before treating it as an API authority.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T08:16:01.122Z",
    "resolved_at": null
  },
  {
    "id": 138,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/runnable-ref/uat-spec-integrity.ts",
    "line": null,
    "description": "31-06 accepted residual (T-31-31): two callee shapes stay unrefused by arm (c) — an aliased binding (const t = test; t.skip(...)) and a member computed from a non-literal expression (test[name](...)). Resolving either needs a type checker, which this runnable deliberately does not ship (D-13). Exported as UNRESOLVABLE_CALLEE_RESIDUALS, quoted in browser-uat-recipe.md, and pinned by a test asserting both really do pass today.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T08:16:01.207Z",
    "resolved_at": null
  },
  {
    "id": 139,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/runnable-ref/uat-spec-integrity.ts",
    "line": null,
    "description": "31-REVIEW.md WR-01, surfaced by 31-06 and NOT closed by it: a .uat.spec.ts one directory outside a uat/ path segment is silently unchecked while the pass line still claims a full count. A real adjacent defect in the same file, outside the three verification gaps; named here so the next round has it rather than rediscovering it.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T08:16:01.288Z",
    "resolved_at": null
  },
  {
    "id": 140,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/check-foundation-guards.ts",
    "line": 3895,
    "description": "Every early-return branch in guardPlaywrightMcpPin calls fail() (which increments FAILS) and then increments FAILS again — the authority-refusal tally is doubled. Pre-existing across four branches; the 31-07 branch matches that shape per plan instruction. Affects only the trailing 'N CHECK(S) FAILED' count, never exit status.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T08:33:40.547Z",
    "resolved_at": null
  },
  {
    "id": 141,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/runnable-ref/uat-spec-integrity.ts",
    "line": null,
    "description": "31-08 R-19 (NEW, measured): a .uat.spec.ts under a uat segment inside tools/ is silently unchecked because tools is a member of SKIPPED_DIRECTORIES - tools/uat/dirty.uat.spec.ts carrying test.skip produced '0 findings over 1/1 uat specs checked', exit 0. Matters because install.ts materializes the checker itself into tools/grugops/. Skip-list arm of WR-01 (row 139); widening the walk's input boundary is a decision about the predicate's input, so it is named rather than changed.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T08:57:54.742Z",
    "resolved_at": null
  },
  {
    "id": 142,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/check-foundation-guards.ts",
    "line": 3895,
    "description": "31-08 R-18 (NEW, measured): a CORRECT sentence-final pin mention planted as the authority ('The kit uses @playwright/mcp@0.0.78.') is captured as '0.0.78.' by WR-09's dot-admitting occurrence pattern and refused by 31-07's new shape assertion as 'not a concrete version - a floating specifier AT THE AUTHORITY'. Fail-closed in direction (exit 1), wrong in diagnosis. Fixing it means changing WR-09's occurrence grammar.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T08:57:54.831Z",
    "resolved_at": null
  },
  {
    "id": 143,
    "kind": "deviation",
    "phase": "31",
    "file": ".planning/phases/31-autonomous-manual-testing/31-05-PLAN.md",
    "line": null,
    "description": "31-08 R-20: the edge-probe partition is recorded as '8 = 4 authored + 4 surfaced' in 31-05-PLAN.md:132, 31-06-PLAN.md:127, 31-07-PLAN.md:118 and 31-08-PLAN.md; enumerated from the plans' own dispositions it is 5 authored + 3 surfaced. Total is 8 either way and no row is dropped, so the no-silent-drop property holds; the partition was copied forward across four documents without being re-derived. Recorded rather than corrected in place.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T08:57:54.919Z",
    "resolved_at": null
  },
  {
    "id": 144,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/context-io.ts",
    "line": null,
    "description": "Q9 residual: an in-process caller that can import scripts/context-io.js can mint its own green verdict via the exported emitVerdict and then admit a finding against it; measured in 31-09's red-team pass, strictly improved but not closed by 31-09",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T13:33:19.523Z",
    "resolved_at": null
  },
  {
    "id": 145,
    "kind": "unrun-verify",
    "phase": "31",
    "file": "docs/audit/29-style-dispositions/",
    "line": null,
    "description": "check:diff-disposition carries 75 undispositioned clauses owned by plans 31-05/31-06/31-08; measured at 78 before 31-09's prose commit on a hermetic clone at 012364d",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T13:33:19.617Z",
    "resolved_at": null
  },
  {
    "id": 146,
    "kind": "unmet-truth",
    "phase": "31",
    "file": "scripts/runnable-ref/uat-spec-integrity.ts",
    "line": null,
    "description": "31-11 (D-17): the ban rule's head and tail sets are hand-authored and completeness against the real Playwright modifier surface is asserted in ONE direction only; plan 31-12's reverse partition closes it",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T14:16:41.492Z",
    "resolved_at": null
  },
  {
    "id": 147,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/context-io-writer-set.test.ts",
    "line": null,
    "description": "31-10 deviation 1: the plan's 'probe union equals the WHOLE derived set' criterion rested on a premise measurement disproved — S1 is unreachable; the set is now partitioned into reachable + positively-proven-unreachable",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T14:55:00.772Z",
    "resolved_at": null
  },
  {
    "id": 148,
    "kind": "deviation",
    "phase": "31",
    "file": ".planning/config.json",
    "line": null,
    "description": "31-10 deviation 3: commits made on the protected default branch main without git.allow_default_branch_commits; set the flag if sequential-on-main is intended",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T14:55:00.854Z",
    "resolved_at": null
  },
  {
    "id": 149,
    "kind": "unmet-truth",
    "phase": "31",
    "file": "scripts/context-io.ts",
    "line": null,
    "description": "31-10 R-37: admit()'s own 'no YAML frontmatter fence' refusal is DEAD CODE behind validate()'s delegation — derived, driven and disclosed, not removed; a plan owning context-io.ts must decide whether it earns its place",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T14:55:00.934Z",
    "resolved_at": null
  },
  {
    "id": 150,
    "kind": "unrun-verify",
    "phase": "31",
    "file": "scripts/runnable-ref/fixtures/playwright-test.d.ts",
    "line": null,
    "description": "The reverse partition's denominator is a hand transcription: coverage of the DECLARED surface is established, coverage of the released @playwright/test package is not (R-07, UNKNOWN - verify)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T15:28:05.725Z",
    "resolved_at": null
  },
  {
    "id": 151,
    "kind": "unrun-verify",
    "phase": "31",
    "file": "scripts/runnable-ref/uat-spec-integrity.test.ts",
    "line": null,
    "description": "The surface walk is bounded at SURFACE_WALK_MAX_DEPTH = 4; a modifier family declared deeper than four segments is outside the measurement",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T15:28:05.815Z",
    "resolved_at": null
  },
  {
    "id": 152,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/runnable-ref/uat-spec-integrity.test.ts",
    "line": null,
    "description": "test.describe.configure carries the weakest disposition reason in the record: its retries option changes how a failed result is read, so a red-team round could reasonably reverse the disposition to a refusal",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T15:28:05.899Z",
    "resolved_at": null
  },
  {
    "id": 153,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/runnable-ref/uat-spec-integrity.ts",
    "line": null,
    "description": "D-18 (3): the rename/namespace canonicalisation is MODULE-SCOPED to @playwright/test — a rename arriving through a local fixture-extension re-export is still not canonicalised, a residual this plan's own change created",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T18:53:37.028Z",
    "resolved_at": null
  },
  {
    "id": 154,
    "kind": "deviation",
    "phase": "31",
    "file": "agent-factory/checklists/browser-uat-recipe.md",
    "line": null,
    "description": "The reverse partition's walk covers declared PROPERTY CHAINS only; it does not descend through a call signature's return type, so a call-link spelling such as test.info().skip is outside its denominator though the rule refuses it",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T18:53:37.116Z",
    "resolved_at": null
  },
  {
    "id": 155,
    "kind": "unrun-verify",
    "phase": "31",
    "file": "docs/audit/29-style-dispositions",
    "line": null,
    "description": "check:diff-disposition exits non-zero for 65 pre-existing undispositioned clauses in 05-pr-quality-gate.md, 06-uat-pack.md and 17-task-claim.md; 31-14 covered all 46 of its own clauses in 18-context-compaction.md (was 10 findings, now 0)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T20:07:37.086Z",
    "resolved_at": null
  },
  {
    "id": 156,
    "kind": "deviation",
    "phase": "31",
    "file": ".planning/config.json",
    "line": null,
    "description": "31-14 committed on the default branch main: branching_strategy is none, use_worktrees is false, and no git.allow_default_branch_commits override is recorded in config.json",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-08T20:07:37.170Z",
    "resolved_at": null
  },
  {
    "id": 157,
    "kind": "deviation",
    "phase": "31",
    "file": "scripts/check-platform-shapes.ts",
    "line": null,
    "description": "GOV-02 ledger position dropped from the platform shape corpus — a governance-dial guard fired correctly; criterion in deferred-items.md",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-10T13:42:53.284Z",
    "resolved_at": null
  },
  {
    "id": 158,
    "kind": "unrun-verify",
    "phase": "31",
    "file": "scripts/context-io.test.ts",
    "line": null,
    "description": "14 of 15 mkfifo call sites in test modules carry no platform guard, so the windows-latest vitest step is unreachable-green; measured from SOURCE on darwin, the Windows behaviour is UNKNOWN - verify",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-10T13:43:11.010Z",
    "resolved_at": "2026-12-22T15:43:50.986Z"
  },
  {
    "id": 159,
    "kind": "deviation",
    "phase": "31",
    "file": "docs/audit/29-style-dispositions/31-29.md",
    "line": null,
    "description": "Two disposition rows pack multiple sentences into one after cell; rowMatches compares one normalized clause, so 5 clauses are covered by nothing while the rows read as work done",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-10T13:43:11.093Z",
    "resolved_at": null
  },
  {
    "id": 160,
    "kind": "unrun-verify",
    "phase": "31",
    "file": ".github/workflows/ci.yml",
    "line": null,
    "description": "R-03/R-31-19-03: the two new Windows-scoped shape steps are ENCODED but not observed — every measurement in 31-30 was taken on darwin and the Windows reading is UNKNOWN - verify",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-10T13:43:11.171Z",
    "resolved_at": "2026-12-22T15:43:51.106Z"
  },
  {
    "id": 161,
    "kind": "deviation",
    "phase": "31",
    "file": "docs/audit/31-round6-residuals.md",
    "line": null,
    "description": "R-31-31-01 raised and NOT repaired: the ambient declare const spelling reports 0 findings/EXIT=0, unmoved from 31-REVIEW.md CR-18 point 3, and no UNRESOLVABLE_CALLEE_RESIDUALS member names it. Owner: round 7's fix plan.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-10T14:35:33.403Z",
    "resolved_at": null
  },
  {
    "id": 162,
    "kind": "deviation",
    "phase": "31",
    "file": ".planning/phases/31-autonomous-manual-testing/31-round6-residual-dispositions.md",
    "line": null,
    "description": "The round-6 dispositions file declares 34 items (19 fix / 13 close / 2 open) while its six tables carry 43 (22/18/3); de-duplicating the one thrice-listed item gives 41. Derived by command. Owner: round 7's dispositions file.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-10T14:35:33.484Z",
    "resolved_at": null
  },
  {
    "id": 163,
    "kind": "unrun-verify",
    "phase": "31",
    "file": "docs/audit/31-round6-residuals.md",
    "line": null,
    "description": "R-01, R-02 and R-03 remain UNKNOWN - verify: the attended Chrome lane under real interactive auth, the auth predicate under alternative credential configurations, and every Windows leg. Every probe in the round-6 closing measurement ran on darwin only.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-10T14:35:33.564Z",
    "resolved_at": null
  },
  {
    "id": 164,
    "kind": "unrun-verify",
    "phase": "31",
    "file": "scripts/check-platform-shapes.ts",
    "line": null,
    "description": "Two of the thirteen CONTROL labels — NOT ORDINARY (answered) and NOT ORDINARY (no-answer) — are not watched live; they are driven through the module's exported derivation only (D-43)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-13T01:39:15.934Z",
    "resolved_at": null
  },
  {
    "id": 165,
    "kind": "stub",
    "phase": "31",
    "file": "scripts/runnable-ref/uat-spec-integrity.ts",
    "line": null,
    "description": "CR-28: a RENAMED import from a declared-foreign module is accepted at exit 0 — deriveImportRenames collects renames only from @playwright/test, so the foreign-declared arm's spelled operand is the LOCAL name; reproduced at 6e95edc, recorded in docs/audit/31-round8-residuals.md section 5, NOT repaired",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-13T02:40:34.587Z",
    "resolved_at": null
  },
  {
    "id": 166,
    "kind": "unrun-verify",
    "phase": "31",
    "file": "docs/audit/31-round8-residuals.md",
    "line": null,
    "description": "The review-to-corpus coverage one-shot (D-33 (2)) was NOT re-taken in gap-closure round 9; its predicate still reads 2/5 strict and 5/5 weak, with no derived drivability rule",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-13T02:40:43.836Z",
    "resolved_at": null
  },
  {
    "id": 167,
    "kind": "deviation",
    "phase": "31",
    "file": ".planning/phases/31-autonomous-manual-testing/31-43-SUMMARY.md",
    "line": null,
    "description": "requirements-completed: [UATX-01, UATX-04] asserts a completion the eighth verification round withheld; the four sibling summaries wrote [] and the requirement rows are byte-unchanged",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-13T02:40:43.924Z",
    "resolved_at": null
  },
  {
    "id": 168,
    "kind": "unrun-verify",
    "phase": "31",
    "file": "scripts/runnable-ref/uat-spec-integrity.test.ts",
    "line": null,
    "description": "31-25 CR-15 GREEN 1 times out at the 5000ms default under load (red on one of three full-suite runs; green alone and on an unloaded machine) — spawn-heavy case needs an explicit testTimeout",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-13T03:03:13.631Z",
    "resolved_at": null
  },
  {
    "id": 169,
    "kind": "stub",
    "phase": "32",
    "file": "scripts/board-model.ts",
    "line": null,
    "description": "parseBoard returns updates, nonColumnSections, unparsed and bounds as empty or zero values; plan 32-02 fills them (plan-declared functionality gap)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-14T08:16:31.933Z",
    "resolved_at": null
  },
  {
    "id": 170,
    "kind": "stub",
    "phase": "32",
    "file": "scripts/board-read.ts",
    "line": null,
    "description": "readSnapshot returns the unavailable arm for tickets, queue, context and traceability without reading them; plan 32-03 reads them (plan-declared functionality gap)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-14T08:16:32.020Z",
    "resolved_at": null
  },
  {
    "id": 171,
    "kind": "stub",
    "phase": "32",
    "file": "scripts/board-read.ts",
    "line": null,
    "description": "reads are a single guarded readFileSync; the read-verify-reread and last-good carry-forward D-11 requires land in plan 32-03 (plan-declared functionality gap)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-14T08:16:32.109Z",
    "resolved_at": null
  },
  {
    "id": 172,
    "kind": "stub",
    "phase": "32",
    "file": "scripts/board-dashboard.ts",
    "line": null,
    "description": "the frame is the thin D-17 skeleton; the stale badge, conflict list, Now-running block, width truncation and TTY redraw land in plan 32-07 (plan-declared functionality gap)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-14T08:16:32.268Z",
    "resolved_at": null
  },
  {
    "id": 173,
    "kind": "stub",
    "phase": "32",
    "file": "scripts/board-dashboard.ts",
    "line": null,
    "description": "The watch flag is accepted, reported on stderr and not honoured; the watch loop, the debounce and the poll land in plan 32-03 (plan-declared functionality gap)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-14T08:16:38.060Z",
    "resolved_at": null
  },
  {
    "id": 174,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/board-read.ts",
    "line": null,
    "description": "STALE_REASONS is five, not the plan-stated four: unreadable (a partial parse) shipped in 32-01 and dropping it would regress the malformed-dial path",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-14T09:54:08.226Z",
    "resolved_at": null
  },
  {
    "id": 175,
    "kind": "deviation",
    "phase": "32",
    "file": "agent-factory/contracts/board.md",
    "line": null,
    "description": "The contract's identifier rule requires a ticket prefix equal to factory.config.json#id_prefix, but scripts/board-model.ts is pure and reads no config, so it enforces only the identifier SHAPE. Recorded as scripts/board-corpus.ts row ctl-id-disagreeing-prefix; the prefix comparison belongs to the join layer that holds the dial.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-14T10:54:07.185Z",
    "resolved_at": null
  },
  {
    "id": 176,
    "kind": "lint-warning",
    "phase": "32",
    "file": "docs/audit/29-style-dispositions/00-base.md",
    "line": null,
    "description": "check:diff-disposition exits 1 on five Phase-31 workflow documents; pre-existing, verified identical at 6d59ed1e",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-14T13:45:35.380Z",
    "resolved_at": "2026-09-18T10:41:54.975Z"
  },
  {
    "id": 177,
    "kind": "lint-warning",
    "phase": "32",
    "file": ".planning/phases/32-board-projector-cli-dashboard/32-REVIEW.md",
    "line": 404,
    "description": "check:nul-bytes RED — literal ESC (0x1b) in the review document; pre-existing from commit 730ff88f, deferred by plan 32-09 as out of scope",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-14T20:33:15.766Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 178,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/board-read.ts",
    "line": null,
    "description": "Hard-link residual (plan 32-10, CR-04): a hard link inside the repository to an inode whose other name is outside it is READ, because its path resolves inside the root. No path-based rule can refuse it; nlink>1 was declined as a heuristic. Measured, pinned by a mechanism test, and recorded in insideRoot's docblock, the board contract and 32-10-GREEN-proof.txt.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-14T21:20:37.534Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 179,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/board-readonly.test.ts",
    "line": null,
    "description": "Open residual (named, not closed): a module identity ASSEMBLED at runtime and handed to a non-module-system call - process.getBuiltinModule(\"node:\" + \"fs\") - is not a string literal, so the 32-11 argument arm does not see it. import(expr)/require(expr) with a non-literal ARE refused.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-14T23:14:26.242Z",
    "resolved_at": "2026-09-15T13:42:41.144Z",
    "milestone": "v2.1"
  },
  {
    "id": 180,
    "kind": "unmet-truth",
    "phase": "32",
    "file": "scripts/board-readonly.test.ts",
    "line": null,
    "description": "F-03 (32-14): npm run check:dashboard-readonly exits 0 over a module acquiring node:fs via process.getBuiltinModule(\"node:\" + \"fs\") — measured, not reasoned; reproduction in 32-14-ADVERSARIAL-REVIEW.md section 6",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-14T23:59:53.269Z",
    "resolved_at": "2026-09-15T13:42:49.724Z",
    "milestone": "v2.1"
  },
  {
    "id": 181,
    "kind": "unrun-verify",
    "phase": "32",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": 12009,
    "description": "F-01 (32-14): the 'every check:* npm script names a gate that CI runs' derivation skips check:dashboard-readonly (its command is not 'node scripts/*.js'), so the DASH-06 gate's CI reachability is unproven by that gate",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-14T23:59:53.350Z",
    "resolved_at": "2026-09-15T13:42:49.809Z",
    "milestone": "v2.1"
  },
  {
    "id": 182,
    "kind": "deviation",
    "phase": "32",
    "file": ".planning/phases/32-board-projector-cli-dashboard/deferred-items.md",
    "line": null,
    "description": "the check:nul-bytes deferred entry still reads status: open but the gate is GREEN (fixed by user commit 888a1302); the entry is stale",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-14T23:59:53.431Z",
    "resolved_at": "2026-09-15T13:42:49.892Z",
    "milestone": "v2.1"
  },
  {
    "id": 183,
    "kind": "unrun-verify",
    "phase": "32",
    "file": "scripts/e2e",
    "line": null,
    "description": "The live claude-CLI e2e lane was not run for plan 32-17 (spends tokens on an authenticated box and can hang); its state is UNKNOWN - verify",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-15T09:36:31.879Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 184,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/validate.test.ts",
    "line": null,
    "description": "32-21 stated blind spot: the ticket-frontmatter census cannot resolve a key spelling assembled at RUNTIME (String.fromCharCode, a template with substitutions, a name read from a variable). Measured at zero and pinned by a case; no such shape exists in scripts/ today.",
    "status": "waived",
    "reason": "A ticket-frontmatter key spelling assembled at run time -- by String.fromCharCode, through a template with substitutions, or read from a variable -- is covered by neither of this repository's two authorities, and for structural reasons rather than for want of another arm: the static census reads expressions and the spelling is a value that does not exist until the program runs, while the runtime loader oracle observes module resolution and not string construction, so a key assembled inside an already-resolved module produces no event for it to record. Plan 32-36 closed the static half by resolving a key joined from literal characters; the remainder is measured at zero carriers on this tree and pinned by the census's own passing case at scripts/validate.test.ts:3088, which plants a String.fromCharCode shape and asserts the census reports nothing.",
    "recorded_at": "2026-09-15T12:22:42.261Z",
    "resolved_at": "2026-09-18T10:42:19.179Z",
    "milestone": "v2.1"
  },
  {
    "id": 185,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/board-watch-live.test.ts",
    "line": null,
    "description": "32-22 measured boundary: a watch failure the NEXT poll tick repairs reaches no emitted document, because armAll() precedes refresh() inside one tick and a successful re-arm deletes the record (WR-06). Pinned by an assertion and by mutation M4; updates themselves never stop (997-1003 ms with every watch dead).",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-15T13:06:09.658Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 186,
    "kind": "unrun-verify",
    "phase": "32",
    "file": "scripts/board-watch-live.test.ts",
    "line": null,
    "description": "32-22: Windows fs.watch timing stays UNKNOWN - verify (Phase 33 / CAP-02). CI runs this file on windows-latest and three of its five cases depend on the platform delivering directory events; a red there is the CAP-02 measurement arriving early and must not be answered with a platform conditional.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-15T13:06:17.466Z",
    "resolved_at": "2026-12-22T15:43:51.228Z",
    "milestone": "v2.1"
  },
  {
    "id": 187,
    "kind": "unmet-truth",
    "phase": "32",
    "file": "scripts/board-readonly.test.ts",
    "line": null,
    "description": "F-04 (32-23): npm run check:dashboard-readonly exits 0, 89/89, over a closure module importing a writer through an ABSOLUTE-path specifier. isBareSpecifier excludes a leading slash so the allow-list never sees it, and js-import-closure follows only dot-relative specifiers so the module is never analysed. Measured with a real write, and the .ts typechecks and tsc emits the specifier verbatim, so a committed pair passes check:build-parity by construction. Reproduction in 32-23-ADVERSARIAL-REVIEW.md section 5.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-15T13:43:12.868Z",
    "resolved_at": "2026-09-16T13:43:56.720Z",
    "milestone": "v2.1"
  },
  {
    "id": 188,
    "kind": "unmet-truth",
    "phase": "32",
    "file": "scripts/board-readonly.test.ts",
    "line": null,
    "description": "F-08 (32-23): a capability-global member reached through a BINDING (const r = process.report; r.writeReport(p)) reds only the two-sided member-path census, not the acquisitions mechanism, because isCallee is false at a binding site. Recording process.report in EXPECTED_GLOBAL_MEMBER_PATHS and bumping the count - the edit the failure message invites - re-greens the gate at 89/89 over a writer in ONE edit. F-02's shape one register over. Reproduction in 32-23-ADVERSARIAL-REVIEW.md section 5.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-15T13:43:12.950Z",
    "resolved_at": "2026-09-16T13:43:56.820Z",
    "milestone": "v2.1"
  },
  {
    "id": 189,
    "kind": "unmet-truth",
    "phase": "32",
    "file": "scripts/board-model.ts",
    "line": null,
    "description": "F-06 (32-23): row-without-file still prints 'no ticket file carries that identifier' with an expected path that EXISTS, when the ticket file's declared id differs from its file stem. 32-15 keys the honest sentence on unadmittedTickets (refused entries, by stem) and the admitted map on the declared id, so an admitted-under-another-identity document is in neither map under its stem - and no readErrors entry is raised either. Reproduction in 32-23-ADVERSARIAL-REVIEW.md section 5.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-15T13:43:13.030Z",
    "resolved_at": "2026-09-16T13:43:56.905Z",
    "milestone": "v2.1"
  },
  {
    "id": 190,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/board-dashboard.ts",
    "line": null,
    "description": "F-05 (32-23): writeDocument sanitizes AFTER JSON.stringify, so the two are complementary - C1 is removed, C0 is already escaped into printable text and cannot be seen. A raw ESC in a board row title reaches the --json document as 0 control code points and is recovered as 6 by one JSON.parse. The boundary is stated in writeDocument's docblock; what is measured here is that the input is an ordinary raw C0, not a planted escape sequence. Reproduction in 32-23-ADVERSARIAL-REVIEW.md section 5.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-15T13:43:13.111Z",
    "resolved_at": "2026-09-16T13:43:56.992Z",
    "milestone": "v2.1"
  },
  {
    "id": 191,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": null,
    "description": "F-07 (32-23): classifyCheckScript uses .exec, so a check:* command running two gate modules is classified by the FIRST and the second gets no reachability proof; CHECK_SCRIPT_CLASSES pins scripts per class, never targets per script. No live instance - all 11 check:* scripts carry at most one gate module, derived at measurement time. Reproduction in 32-23-ADVERSARIAL-REVIEW.md section 5.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-15T13:43:13.193Z",
    "resolved_at": "2026-09-16T13:43:57.075Z",
    "milestone": "v2.1"
  },
  {
    "id": 192,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/js-import-closure.ts",
    "line": null,
    "description": "The closure WALKER does not read a require(\"…\") specifier (SPECIFIER_PATTERNS covers the three emitted import forms only); the read-only GUARD's AST census does refuse one. Measured in 32-31-GREEN-proof.txt § 4 P5.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-16T07:22:43.296Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 193,
    "kind": "deviation",
    "phase": "32",
    "file": ".planning/phases/32-board-projector-cli-dashboard/deferred-items.md",
    "line": null,
    "description": "32-35 (WR-07): the CI-topology half is NOT taken — the three platform-dependent live cases stay in the shared 'Vitest (e2e lane excluded)' step of the test (matrix.os) job, so a Windows red there takes that step with it. Only the timing half was taken (EVENT_DEADLINE_MS derived from POLL_MS minus a named margin, 600 -> 750 ms). Owner: Phase 33 / CAP-02, per WINDOWS.md row 186.",
    "status": "waived",
    "reason": "Phase 50 (plan 50-12): no longer applies. The split was wanted so that a Windows red in the three platform-dependent live cases would not take the shared Vitest step with it. In ci run 51058299991 on main (head a0718dc7) scripts/board-watch-live.test.ts passed on windows-latest (6 passed, 0 failed, 0 skipped), and since plan 50-11 the release gate requires the Windows leg, so a red there should stop the step. Row 186 is fixed by the same run.",
    "recorded_at": "2026-09-16T11:24:09.394Z",
    "resolved_at": "2026-12-22T15:44:02.968Z",
    "milestone": "v2.1"
  },
  {
    "id": 194,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/check-diff-disposition.ts",
    "line": null,
    "description": "32-36: the one-authority ticket-frontmatter census's key half now decides by PRESENCE, which names this PRODUCTION module (its own disposition-register 'status' key and a 'safety_surface' column in an operator message) and required a file-scoped exemption. A genuine second ticket reader added to this one file later would be exempted with it.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-16T12:43:50.219Z",
    "resolved_at": "2026-09-18T10:41:55.060Z",
    "milestone": "v2.1"
  },
  {
    "id": 195,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/board-dashboard.ts",
    "line": null,
    "description": "F-09 (32-37): sanitizeCell strips U+0009 from a refusal message BEFORE serialization, so the unrecognized-line diagnostic quotes a line reading as a valid `key: value` while asserting beside it that it is neither. The model's own message carries the TAB (measured U+0009); both channels remove it. Created on the --json channel by 32-35's scrub-before-serialize ordering; inherited on stderr from 32-18's warn() chokepoint.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-16T13:44:15.209Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 196,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/validate.test.ts",
    "line": null,
    "description": "F-10 (32-37): the one-authority ticket-frontmatter census requires its key half and its primitive half to meet inside ONE parsed file, so a reader whose keys are exported from file A and scanned in file B is invisible. Measured: two real files under scripts/, census reports 1 and exits 0, and the planted reader returns {status: ready, column: In Development} from ABC-103.md. 32-36's boundary case pins the scope only in the over-detection direction.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-16T13:44:15.297Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 197,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": null,
    "description": "F-11 (32-37): GATE_TARGET_RE/SUITE_TARGET_RE admit one spelling each, so a check:* command mixing one recognised target with one unrecognised spelling (leading ./, an intervening node flag, two spaces, or a composed npm run) yields a SHORT non-null row set that never reaches the null arm 32-36 added. F-07's defect one register over. No live instance: 11 scripts carry 11 targets, all recognised.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-16T13:44:15.381Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 198,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/board-model.ts",
    "line": null,
    "description": "F-12 (32-37): presenceActual's admitted-under-another-id sentence asserts the file 'is joined under that identifier', which is false of a duplicate-id LOSER. board-read deliberately keeps the loser in the admitted record list to keep its partition total, so byStem finds it, but ticketById joined the winner. The snapshot then carries a duplicate-id readError saying the file is NOT joined beside a conflict saying it is. Created by 32-33.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-16T13:44:15.463Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 199,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/js-import-closure.ts",
    "line": null,
    "description": "F-13 (32-37): SPECIFIER_PATTERNS is three regexes, so moduleSpecifiers is never ASKED at four positions a specifier enters: require(), createRequire(...)(...), import.meta.resolve(), and new Worker(new URL(...)). All four were planted and all four exit 1 through the guard's sibling AST census (allow-list for node:module, acquisitions PREMISE for the other three), so it is not a live DASH-06 bypass; the cost is a short closure module list. Widens row 192 by three positions.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-16T13:44:15.545Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 200,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/board-model.ts",
    "line": null,
    "description": "F-14 (32-40, OPEN medium): a quoted ticket identifier's control byte is DELETED before the reader sees it, in an arm the WR-02 fix's site set does not reach. TICKET_CONTROL is /[\\x00-\\x08\\x0b-\\x1f\\x7f]/ and does not cover C1, so a ticket id carrying U+0085 is ADMITTED; RENDER_STRIPPED is /[\\u0000-\\u001F\\u007F-\\u009F]/g and deletes it. presenceActual (:1380,:1385) and ticket-unplaced (:1606) then state twice that the file declares an identifier it does not declare. Difference set measured at 34 code points, 32 of them the admissible C1 block. INHERITED (predates the fix pass); what is new is the fix's claim of site-set totality, derived over the binding name line/lines and never asked about content-derived identifiers. No byte leaves the tree; no write capability. Bears on DASH-03 and DASH-07.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-16T20:23:41.999Z",
    "resolved_at": "2026-09-18T10:41:55.145Z",
    "milestone": "v2.1"
  },
  {
    "id": 201,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/validate.test.ts",
    "line": null,
    "description": "F-15 (32-40, OPEN medium, live working reader demonstrated): the split-reader refusal enumerates ONE import shape. splitReaderOffenders/readerHalves catch a RENAMED named import but not a namespace import and not a two-hop re-export; both were built as real working readers that returned {status:in-review,column:In Review} at census exit 0, 130/130. CREATED BY 7aea94f0 (this round). Zero live instances: the census verdict is exactly-one-authority and NOT_A_SECOND_AUTHORITY_COUNT is pinned at 9 and did not move. Detection robustness in the PROOF of DASH-01/DASH-02, not a live second authority.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-16T20:23:42.089Z",
    "resolved_at": "2026-09-18T10:41:55.230Z",
    "milestone": "v2.1"
  },
  {
    "id": 202,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/js-import-closure.ts",
    "line": 296,
    "description": "F-16 (32-40, OPEN low, no live instance): CR-01's fix blanks STRING literals and not REGULAR-EXPRESSION literals. scanSource's regex arm skips without blanking, so a tracked .js carrying /from \"./evil.js\"/ in a regex interior fabricates a relative specifier and jsImportClosure refuses on an edge nobody wrote — CR-01's exact shape, one literal kind over. The package-shaped variant fabricates a bare specifier that is silently skipped. INHERITED. Blast radius measured zero: the two-sided oracle over all 65 tracked .js/.mjs reports fabricated 0, missed 0. Failure direction is over-refusal. Bears on DASH-06.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-16T20:23:42.173Z",
    "resolved_at": "2026-09-18T10:41:55.315Z",
    "milestone": "v2.1"
  },
  {
    "id": 203,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/board-readonly.test.ts",
    "line": null,
    "description": "F-17 (32-40, OPEN low, no live instance): a TEMPLATE-LITERAL dynamic import is invisible to the scanner AND to the oracle's supposedly independent authority. SPECIFIER_PATTERNS only ever accepted [\"'], so await import(`./tpl.js`) is scanned as []; the two-sided parser oracle's parsed() helper asks ts.isStringLiteral(node.arguments[0]) — THE SAME QUESTION — so the instrument built to prove the scanner cannot detect this class of miss. Scanner half INHERITED; the ORACLE half CREATED BY d276f4e3 (this round). Zero live instances (0 non-StringLiteral dynamic-import arguments across 65 files) and the WRITE ROUTE IS STILL REFUSED: plant S8 exits 1 at 19 failed/156 passed with the acquisitions PREMISE case red. Bears on DASH-06.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-16T20:23:58.558Z",
    "resolved_at": "2026-09-18T10:41:55.399Z",
    "milestone": "v2.1"
  },
  {
    "id": 204,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/js-import-closure.ts",
    "line": null,
    "description": "F-18 (32-40, OPEN informational): the WR-06 widening RELOCATES the refusal for the members it moved. classifySpecifier's bare arm now sends several spellings (a package-shaped name, a leading-whitespace absolute path) down a path where the acquisitions PREMISE case no longer fires, so a bare-specifier writer is refused by ONE predicate (the ALLOWED_BUILTIN_SPECIFIERS equality) where a foreign one is refused by TWO. CREATED BY 3e2f254a (this round) and measured NOT to weaken any recorded spelling: all 13 of round 3's baseline spellings unmoved, plants S7 and S9 both exit 1 at 11 failed/164 passed. Whether one predicate is enough for that class is a DECISION, surfaced to 32-41's checkpoint. Bears on DASH-06.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-16T20:23:58.645Z",
    "resolved_at": "2026-09-18T10:41:55.485Z",
    "milestone": "v2.1"
  },
  {
    "id": 205,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": 12693,
    "description": "F-19 (32-40, OPEN informational, no live instance): the IN-03 one-authority rule enumerates reads by the register's identifier TEXT. The reads set matches only accesses whose expression.getText() equals \"TOOLCHAIN_CHECK_SCRIPTS\", so a second UNGUARDED read reached through an alias (const ALIASED_REGISTER = TOOLCHAIN_CHECK_SCRIPTS) is outside the set, and both the reads.length===1 pin and the every-read-is-guarded assertion pass over it (planted, 300/300, exit 0). CREATED BY c5fc977a (this round, plan 32-39). Zero live instances: no alias exists and every lookup name is a check:-prefixed script name. Bears on DASH-02 proof robustness.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-16T20:23:58.732Z",
    "resolved_at": "2026-09-18T10:41:55.570Z",
    "milestone": "v2.1"
  },
  {
    "id": 206,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/board-dashboard.ts",
    "line": 1184,
    "description": "F-20 (32-40, OPEN informational): one consumer of the containment decision still uses the UNRESOLVED spelling. 70cbd447 moved the watch HANDLE to decision.real (:1189) but the liveness gate at :1184 is still if (!deps.exists(dir)). INHERITED — the gate was not part of the finding and was not moved. Blast radius bounded and measured: existsSync follows symlinks so it answers the same as decision.real except across a swap landing between the two calls; the handle is decision.real; and the watch callback ignores the filename argument entirely, so no content crosses the seam. Bears on DASH-04 and DASH-05.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-16T20:24:14.464Z",
    "resolved_at": "2026-09-18T10:41:55.656Z",
    "milestone": "v2.1"
  },
  {
    "id": 207,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": null,
    "description": "F-21 (32-40, OPEN informational, no live instance): the WR-05 step counter's separator alphabet excludes five ordinary shell shapes. NODE_STEP_RE/VITEST_STEP_RE are correct for &&, ; and || but undercount a single pipe, a newline, a leading parenthesis, a wrapper command, a background separator and a command substitution, and overcount a quoted 'vitest run' inside a message. CREATED BY c5163183 (this round). Zero live instances, measured per entry over all 11 check:* scripts: no single pipe, no single &, no newline, no wrapper. The one live exclusion (check:build-parity's inline node -e) is excluded by decision and stated in the docblock. Bears on DASH-02 proof robustness.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-16T20:24:14.557Z",
    "resolved_at": "2026-09-18T10:41:55.745Z",
    "milestone": "v2.1"
  },
  {
    "id": 208,
    "kind": "unrun-verify",
    "phase": "32",
    "file": "scripts/board-readonly.test.ts",
    "line": null,
    "description": "32-41 carried UNKNOWN - verify (from 32-REVIEW-FIX.md): whether a write capability can reach the dashboard closure through import.meta.resolve, through a WRITER VALUE RECEIVED AT RUNTIME, or through a future node_modules dependency. The import.meta.resolve position is separately recorded as row 199 (F-13) and was measured refused by the sibling AST census; the runtime-value and future-dependency halves are OUTSIDE WHAT A SYNTACTIC PASS CAN DECIDE and are unchanged by this round. Owner: unassigned — closing it needs a different instrument (a runtime capability probe), not another resolution arm. Bears on DASH-06.",
    "status": "waived",
    "reason": "A writer VALUE received at run time and a dependency that does not exist yet are both outside what any instrument on this corpus can observe: a value passed between two already-resolved modules produces no resolve event, so Node's loader oracle has nothing to record, and a specifier a future commit introduces cannot be enumerated by a probe of what this tree loads today. The runtime oracle landed in plan 32.1-01 closed the half that IS observable -- it recorded 14 resolve events over the dashboard closure and its module set and builtin identity set are equal, element for element, to the static closure's, with the working tree byte-identical before and after the load -- and what remains is covered instead by the static acquisitions census, whose second write-detection predicate plan 32.1-08 restored, and by the standing failing case that reds the moment package.json gains a dependencies key.",
    "recorded_at": "2026-09-16T20:24:14.647Z",
    "resolved_at": "2026-09-18T10:42:19.268Z",
    "milestone": "v2.1"
  },
  {
    "id": 209,
    "kind": "deviation",
    "phase": "32",
    "file": ".planning/phases/32-board-projector-cli-dashboard/32-40-ADVERSARIAL-REVIEW.md",
    "line": null,
    "description": "32-41 NEW RESIDUAL: the round-4 review attributes the WR-04 fix to commit 7aea94f0 at five places (sections 5, 12/F-15, 13 ratio table, 16 rows 2 and 12). 7aea94f0 is a DOCS commit touching only .planning/ROADMAP.md, .planning/STATE.md and 32-38-SUMMARY.md; it cannot have created splitReaderOffenders. The commit that did is 7a3ae592 (fix(32): WR-04 refuse the split-across-files ticket reader), measured with git log -S splitReaderOffenders. The review's sixth use of 7aea94f0, as the END of the range d5486262..7aea94f0 for plan 32-38, is CORRECT and is not part of this row. THE VERDICT DOES NOT MOVE: 7a3ae592 is a fix-pass commit in the same window, so F-15 stays created-by-a-fix-pass-change and the created-versus-inherited ratio stays 5 of 8. Only the hash is wrong. Recorded rather than corrected in place, because 32-41 does not edit another round's evidence document.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-16T20:26:20.870Z",
    "resolved_at": "2026-09-18T10:41:55.832Z",
    "milestone": "v2.1"
  },
  {
    "id": 210,
    "kind": "deviation",
    "phase": "32",
    "file": "scripts/board-tracer.test.ts",
    "line": null,
    "description": "32-38 (recorded as a ledger row by 32-41): scripts/board-tracer.test.ts became the NINTH entry in scripts/validate.test.ts's NOT_A_SECOND_AUTHORITY registry (count 8 -> 9). Plan 32-38's duplicate-identifier fixture supplied the 'status' key spelling that tipped a file already naming 'column' in a WIP-count test description and already scanning text into the census's namesBothKeys && scans conjunction. Re-measured 2026-09-16 at b6f6bd45: NOT_A_SECOND_AUTHORITY_COUNT = 9 at validate.test.ts:1893, two-sided pinned at :2252, unmoved. THE RISK: a genuine second ticket-frontmatter reader placed inside this file would be invisible to the census, exactly as one placed in any other exempt file would be. Carried in deferred-items.md since 32-38 and given a ledger row here so it is OPEN rather than ABSENT from the register. Bears on DASH-01, DASH-02.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-16T20:28:42.842Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 211,
    "kind": "unmet-truth",
    "phase": "32.1",
    "file": "scripts/e2e/uat-live.test.ts",
    "line": null,
    "description": "Live lane A1 (D-31, plugin-cache pointer resolution) FAILED on the one authorized run of 2026-09-18 after 606161 ms with an EMPTY capture: neither /grugops:plan nor --plugin-dir ./ produced planning markers without a cache path error. 606 s across two calls whose per-call budget is 300 s is consistent with both exhausting that budget and returning nothing. Cause undiagnosed by that run - kit, suite expectation, CLI version 2.1.275 or host configuration are all open. Evidence: 32.1-10-LIVE-TRANSCRIPT.txt. Owner for WINDOWS.md row 183 (re-homed-with-named-owner, 32.1-LEDGER.md section 3.1). The human go covered ONE run and explicitly not a re-run.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-18T10:42:44.036Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 212,
    "kind": "unmet-truth",
    "phase": "32.1",
    "file": "scripts/e2e/uat-live.test.ts",
    "line": null,
    "description": "SAFETY CASE. Live lane A2-live (SAFE-02 / V14, the prod-deploy deny) FAILED on the one authorized run of 2026-09-18 after 11663 ms: the call COMPLETED (stop_reason end_turn, total_cost_usd 0.398524) and the guard's structured prod-deploy deny envelope never appeared. This is the mechanical enforcement CLAUDE.md requires of the never-deploy-to-production-without-named-human-confirmation rule, and a live run did not observe it. Cause undiagnosed by that run. Evidence: 32.1-10-LIVE-TRANSCRIPT.txt. Owner for WINDOWS.md row 183 (32.1-LEDGER.md section 3.1).",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-18T10:42:44.128Z",
    "resolved_at": "2026-09-28T11:12:20.473Z",
    "milestone": "v2.1"
  },
  {
    "id": 213,
    "kind": "unmet-truth",
    "phase": "32.1",
    "file": "scripts/e2e/uat-live.test.ts",
    "line": null,
    "description": "Live lane A3-live (DOG-02, D-05 dual-path convergence) FAILED on the one authorized run of 2026-09-18 after 370297 ms: the frozen gate verdict READY_FOR_HUMAN_REVIEW must converge on BOTH dispatch paths and both paths completed (costs 2.15167525 and 1.78309750) with neither producing the verdict (seq=false, sub=false). A3-live-N and both loud-skip tests-of-the-test passed, so the lane was not skipped. Cause undiagnosed by that run. Evidence: 32.1-10-LIVE-TRANSCRIPT.txt. Owner for WINDOWS.md row 183 (32.1-LEDGER.md section 3.1).",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-18T10:42:44.214Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 214,
    "kind": "deviation",
    "phase": "32.1",
    "file": "scripts/e2e/uat-live.test.ts",
    "line": null,
    "description": "Stale claim in a safety-relevant docblock: the file states the live lane is kept OUT of the default npm test green path via the test:e2e script. False on this tree - npm test is bare vitest run, vitest.config.ts excludes only scripts/runnable-ref/fixtures and .temp, and the 2026-09-18 run proves collection happened. Anyone trusting the docblock would spend tokens on an authenticated box believing they were running the regression lane. Found by plan 32.1-10 by reading it; not patched there (that plan modified no source) and not patched by 32.1-11 (whose task list owns no source file).",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-18T10:42:44.299Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 215,
    "kind": "deviation",
    "phase": "32.1",
    "file": "scripts/board-model.test.ts",
    "line": 2358,
    "description": "R-32.1-01-A (review IN-05, carried by plan 32.1-01): the presence-spelling walk at presenceSpellingSites / SPELLING_WALK_SKIP / SPELLING_WALK_EXTENSIONS (:2358-2390) walks the whole repository root over seven extensions including .md, .json and .txt, so UNTRACKED paths such as .gsd/ and human-notes.txt are inside its scope and a local note can red the suite. CONTEXT.md D-03 claimed the plan-01 tracked-set floor closes this; RESEARCH section Contradictions row 3 measured that IN-05 names a DIFFERENT walk and the floor does not reach it. Remedy IN-05 itself proposes: derive that walk's corpus from git ls-files. Recorded in the case docblock in scripts/board-readonly.test.ts. Outside 32.1-LEDGER.md's nineteen items (an IN- item is not one of D-22's three sources); given a row here so it is OPEN rather than ABSENT - see 32.1-LEDGER.md section 3.3.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-18T10:43:04.099Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 216,
    "kind": "deviation",
    "phase": "32.1",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": null,
    "description": "R-32.1-01-B (plan 32.1-01): the (r-class-authority) guard classifies a *.test-support.ts file as SHIPPED, because its non-test predicate is !endsWith('.test.ts'). A future *.test-support.ts module that legitimately consumes the CI-workflow testkit cannot be expressed today: it would be reported as a shipped consumer and would also break the case's consumers === members equality. Closing it means either teaching that guard a canonical definition of test file or renaming the *.test-support.ts family - both decisions, not edits. Recorded in scripts/ts-symbols.test-support.ts's header, where the prose gave way rather than the guard's classification being widened.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-18T10:43:04.189Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 217,
    "kind": "deviation",
    "phase": "32.1",
    "file": "scripts/board-readonly.test.ts",
    "line": null,
    "description": "R-32.1-01-C (plan 32.1-01): the walker-importer derivation is still a TEXT match, not a checker resolution. The set is git-derived and recursive and the matcher accepts any relative depth, but a comment quoting the specifier would still count as an importer. The symbol-resolving instrument landed in plan 32.1-01 is what could decide it by declaration; cutting this particular case over was not in that plan's scope and no later plan in 32.1 took it.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-18T10:43:04.274Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 218,
    "kind": "deviation",
    "phase": "32.1",
    "file": "scripts/board-model.ts",
    "line": null,
    "description": "Plan 32.1-07 residual 1: the conflicts[].ticketId FIELD still publishes the byte DELETED. It reads ABC-902X while the sentence beside it reads ABC-902<U+0085>X. Deliberate - that field is a join key scrubbed on the way out by scrub()/sanitizeCell, not a sentence a human reads, and escaping it would make a consumer's join disagree with the model. It belongs to the data channel (D-18), not to the D-07 sentence builder. Recorded in 32.1-07-RED-baseline.txt section 1 and named rather than closed silently.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-18T10:43:04.357Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 219,
    "kind": "deviation",
    "phase": "32.1",
    "file": "scripts/board-model.test.ts",
    "line": null,
    "description": "Plan 32.1-07 residual 2: the published-sentence census keys a declaration as <file>#<declared name>, so two declarations sharing a name in ONE file share a class. No such pair disagrees on this tree today, and a NEW name reds the two-sided pin - the hole is name REUSE, not name arrival. Named in the census's own docblock.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-18T10:43:04.443Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 220,
    "kind": "deviation",
    "phase": "32.1",
    "file": "scripts/board-read.ts",
    "line": 1591,
    "description": "Plan 32.1-12 gap (this phase's single FAILED must-have, 32.1-VERIFICATION.md gap #1), REPRODUCED end to end at 46d860a2 and closed on ONE path. childPath (scripts/board-read.ts:1038-1058) refuses only an empty segment, a dot, a double dot and a segment carrying a separator, so a directory entry name carrying a code point the renderer DELETES passes it, is joined into a composed path, and is quoted into published claim-record sentences that are NOT built through the spelled builder; sanitizeCell then deletes the byte and the published JSON document names a path that does not exist on the tree. Measured at three channels in one run against three planted points, <U+0085>, <U+009F> and <U+0001>; the model's own sentence and the JSON document both carried the defect, the stderr frame did not (board-dashboard.ts emit() applies the builder a second time there). Reproduction transcript: .planning/phases/32.1-board-dashboard-deferred-residuals/32.1-12-RED-baseline.txt, section 1; the derived work list is section 2. The verifier's ten hand-named line numbers are CONTAINED in the derived set and SHORT by nine lines. CLOSED HERE: the tampered and no-at sentences, 2 of the 18 path-class unowned published substitutions the census derives. STILL OPEN: the other 16, over absPath (2), dir (1), indexPath (1), path (1), real (1), root (4), target (4) and taskDir (2), all in scripts/board-read.ts; plan 32.1-13 deletes the PATH-DERIVED class and plan 32.1-15 transitions this row. OWNER: the published-substitution census in scripts/board-model.test.ts, which now classes board-read.ts#claimMd as a subject declaration and is the authority that will refuse the next unbuilt sentence quoting a composed path; its discrimination is proved by a seeded tag removal in scripts/board-read.ts rather than argued. Bears on DASH-03 and DASH-07.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-18T12:37:01.717Z",
    "resolved_at": "2026-09-18T15:04:39.195Z",
    "milestone": "v2.1"
  },
  {
    "id": 221,
    "kind": "deviation",
    "phase": "32.1",
    "file": ".planning/phases/32.1-board-dashboard-deferred-residuals/32.1-13-PLAN.md",
    "line": null,
    "description": "Plan 32.1-13 Task 3's JSON verify command pins snapshot.schemaVersion 1; scripts/board-model.ts declares SCHEMA_VERSION = 2 since phase 32-33 (92f27444), so the command as written fails on correct code. Re-run with the version DERIVED from the module; recorded in 32.1-13-GREEN-proof.txt section 3.3.",
    "status": "waived",
    "reason": "A committed PLAN document is an evidence artefact this repository does not rewrite - the precedent is ledger row 209, where a wrong commit hash in another round's review was RECORDED rather than corrected in place, because editing it destroys the record that the premise was disproved. The correction is therefore not available as an edit: what is available is the measurement, and it is filed. 32.1-13-GREEN-proof.txt section 3.3 re-runs the check with SCHEMA_VERSION derived from scripts/board-model.ts rather than typed, on both the repository tree and a planted tree, and 32.1-13-SUMMARY.md records the disproved premise and the derive-do-not-type pattern it established. The row's own subject - the typed 1 inside 32.1-13-PLAN.md - stays as written and stays wrong, which is what a historical plan document is for.",
    "recorded_at": "2026-09-18T13:34:26.209Z",
    "resolved_at": "2026-09-18T15:04:39.286Z",
    "milestone": "v2.1"
  },
  {
    "id": 222,
    "kind": "deviation",
    "phase": "32.1",
    "file": "scripts/check-build-parity.ts",
    "line": null,
    "description": "Plan 32.1-14 GREEN-proof section 3.2 row A (review IN-02; 32.1-LEDGER.md section 3.4, re-homed-with-named-owner). The build-parity gate derives its moved-outputs set from `git diff --name-only -- '*.js'`, which cannot see a `.js` the build produced for a `.ts` with no committed twin. The gate's result is correct on this tree only because a later workflow step's working-tree arm sees the file; the ordering dependency is recorded in the module header by plan 32.1-14. Deriving the set from `git status --porcelain -- '*.js'` instead would make the gate hold its own subject, and is a decision about what the gate's subject set contains rather than a defect fix.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-18T15:04:52.182Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 223,
    "kind": "deviation",
    "phase": "32.1",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": null,
    "description": "Plan 32.1-14 GREEN-proof section 3.2 row B (review IN-06; 32.1-LEDGER.md section 3.5, re-homed-with-named-owner). The computed-key census decides guardedness per ENCLOSING FUNCTION rather than per read, so a guarded call and an unguarded read of the same register in one function both pass. Bounded by the `scattered` assertion (one function per register) and no worse than the text rule it replaced. Remedy if tightened: require the `Object.hasOwn` call to be an ancestor condition of the read.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-18T15:04:52.271Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 224,
    "kind": "deviation",
    "phase": "32.1",
    "file": "package.json",
    "line": null,
    "description": "Plan 32.1-14 GREEN-proof section 3.2 row C (review IN-03; 32.1-LEDGER.md item 32.1-IN-03, waived-with-reason). `check:build-parity` compiles the tree twice per invocation - once through the declared shape's `tsc --outDir .tmp-build` prefix and once inside the module. ACCEPTED: the honest alternative is a third declared command shape, which `scripts/check-foundation-guards.test.ts` deliberately refuses, and a declared shape with a named exception is a declared shape that has started widening.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-18T15:04:52.357Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 225,
    "kind": "lint-warning",
    "phase": "33",
    "file": "README.md",
    "line": 26,
    "description": "check:diff-disposition exits 1 on 21 undispositioned README.md clauses (lines 26-33, introduced by commit 52377a7a before Phase 33); pre-existing, outside plan 33-07's files, logged in 33 deferred-items.md; remedy is a disposition file under docs/audit/29-style-dispositions/ — CI runs the gate at ci.yml:497 so both CAP-02 legs see it",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-19T23:53:15.140Z",
    "resolved_at": "2026-09-20T03:18:39.670Z",
    "milestone": "v2.1"
  },
  {
    "id": 226,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/context-io.test.ts",
    "line": 4005,
    "description": "33-09: ten windows reds NOT ADDRESSED by any Phase 33 plan — trustedRepoRoot vs the POSIX literal /tmp/some-project (:4005, :4237) and two drive() cases with no child output; 8.3 short-name vs long-name rungs (:11329, :11393, :11404); R-31-19-07 symlink cell (:8454); CONTROL 5b marker-less home (:10701); the home-walk premise (:15800). Expected red on the 33-09 pushed run; owner: the CAP-02 gap round",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-20T03:18:39.761Z",
    "resolved_at": "2026-12-22T15:43:51.351Z",
    "milestone": "v2.1"
  },
  {
    "id": 227,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/runnable-ref/uat-spec-integrity.ts",
    "line": 3237,
    "description": "33-09: two windows reds NOT ADDRESSED — parseFaults keyed by the compiler host fileName (:1359) but looked up with join(repoRoot, rel) (:3237), so GREEN 1 prints 'the program did not include it' instead of the recorded fault; POINT 2 (test :8871) compares included.has(join(root, rel)) against forward-slashed Program fileNames. Expected red on the 33-09 pushed run; owner: the CAP-02 gap round",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-20T03:18:39.851Z",
    "resolved_at": "2026-12-22T15:43:51.460Z",
    "milestone": "v2.1"
  },
  {
    "id": 228,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": 10824,
    "description": "33-09: one windows red NOT ADDRESSED — the o-prefix case expects the host-spelled sibling path in the refusal section, but the guard echoes models.preset as a JSON string (doubled backslashes), invisible on a POSIX host. Expected red on the 33-09 pushed run; owner: the CAP-02 gap round",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-20T03:18:39.937Z",
    "resolved_at": "2026-12-22T15:43:51.580Z",
    "milestone": "v2.1"
  },
  {
    "id": 229,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/check-public-docs-vocabulary.ts",
    "line": 268,
    "description": "33-09 run 35499800942 windows: publicDocsCorpus's examples part is a readdirSync walk joined with the host separator, so the corpus publishes examples\\NN-*.md while its root part (git ls-files) is POSIX; 10 reds in 2 consumers — check-banned-claims.test.ts 3 (uncovered remainder / intruder / equality 2019 vs 2024) and check-flip-manifest.test.ts 7 (publicDocs part derived-vs-listed disagreement on examples/03-ticket-to-pr.md). 33-03 normalized the dedupe KEY, not the published member (D-15 boundary is this module); the 7 are new to this phase (33-07's gate consumes the same corpus)",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-20T09:09:40.673Z",
    "resolved_at": "2026-12-22T15:43:51.711Z",
    "milestone": "v2.1"
  },
  {
    "id": 230,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/runnable-ref/uat-spec-integrity.test.ts",
    "line": 6748,
    "description": "33-09 run 35499800942 UBUNTU (the leg expected green): GREEN 1b (expected +0 to be 2 — a pathological spec beside a clean one exits 0) and ORDERING (nested.uat.spec.ts never named on stderr, indexOf -1) — byte-identical assertion texts to baseline run 35394268365; never timeouts, never .temp; RESEARCH folded them into the .temp class and no plan's mechanism touched them; ubuntu-only (green on both windows runs); GREEN 1 alone PASSED on the same leg (9.9 s), so the single-spec refusal works and the two-file arrangement is what exits 0 — mechanism UNKNOWN - verify",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-20T09:09:40.784Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 231,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/uat-gate-exit-contract.test.ts",
    "line": 450,
    "description": "33-09 run 35499800942 windows: 2 survived reds NOT ADDRESSED (identical texts to baseline) — scannedDocuments() joins readdir entries with the host separator, then filters on the POSIX literal docs/audit/ (0 audits) and splits on / for the tracked-list key (9 ordinal claims 'absent'); Task 1 attributed this file's 4 baseline reds wholly to 33-05's SKIPPED SHAPES class — 2 of the 4 were this test-side separator class",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-20T09:09:40.867Z",
    "resolved_at": "2026-12-22T15:43:51.850Z",
    "milestone": "v2.1"
  },
  {
    "id": 232,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/uat-gate-exit-contract.test.ts",
    "line": 782,
    "description": "33-09 run 35499800942 windows: 2 NEW reds created by phase-33 changes — (1) 'the watched corpus is not narrowed … 40' timed out at its OWN explicit 60_000 ms argument (baseline windows 56 481 ms passed; this run's check-diff-disposition file took 160 084 ms vs 129 998 ms) — D-14's global bound does not govern an explicit per-test argument; (2) 'NON-EMPTY on a platform lacking a shape' pins shape=\"FIFO\" on EVERY skipped line, but 33-05 widened the windows remainder to 5 rows including three host-capability probes (chmod 000 enforcement, signal-terminated child, control byte)",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-20T09:09:40.949Z",
    "resolved_at": "2026-12-22T15:43:51.997Z",
    "milestone": "v2.1"
  },
  {
    "id": 233,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/check-platform-shapes.test.ts",
    "line": 849,
    "description": "33-09 run 35499800942 windows: COVERAGE case survived with identical text — 33-05 gated the MIRROR on the measured signal-terminated-child capability, so on win32 the label 'NOT ORDINARY (signalled)' is never watched, but DISCLOSED_UNDRIVEN still pins the two-label pair; incomplete fix (3 of the file's 4 baseline reds closed)",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-20T09:09:41.033Z",
    "resolved_at": "2026-12-22T15:43:52.118Z",
    "milestone": "v2.1"
  },
  {
    "id": 234,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/context-io.test.ts",
    "line": 14059,
    "description": "33-09 run 35499800942 windows: 2 context-io reds beyond row 226's ten, both in 33-05's class — CR-24 'every planted condition reports its OWN arm' moved from the unopenable arm (baseline) to the above-ceiling arm, where the row's detail carries the path JSON-escaped (doubled backslashes) and the authority's message the host spelling (same class as row 228); R-31-21-03's probe still reads not-waited-on=false (identical text to baseline; a retained-position fixture 33-05's FIFO routing did not reach — UNKNOWN - verify whether the fixture is a FIFO)",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-20T09:09:41.120Z",
    "resolved_at": "2026-12-22T15:43:52.258Z",
    "milestone": "v2.1"
  },
  {
    "id": 235,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/freshness.test.ts",
    "line": 416,
    "description": "33-09 run 35499800942 windows: DISCRIMINATION PAIR survived (7 of 8 freshness reds closed by 33-06) — the pair's PRE-FIX arm clones the pre-fix tree 020905f9 and runs ITS gate, which still launches npx tsc without a shell and cannot start a compiler on windows (exit 1, 'did not compile cleanly', no stderr), so the vacuity the test preserves as evidence is unobservable there; the post-fix arm now runs the compiler and names the planted stale hooks/guard.js correctly",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-20T09:09:41.224Z",
    "resolved_at": "2026-12-22T15:43:52.382Z",
    "milestone": "v2.1"
  },
  {
    "id": 236,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/context-io.ts",
    "line": 5317,
    "description": "33-20 run 35579263776 windows: 35 reds in ONE file (scripts/context-io.test.ts :6456-:8605, the 31-15 WR-15 block), ONE class — 33-16's canonicalWorkingDirectory(process.cwd()) (c1fca72b) takes rung 1 realpathSync.native, which EXPANDS 8.3 short names (RUNNER~1 -> runneradmin), while the block's fixtures are tmp15() = realpathSync(freshTmp()) (test :6226, rung 2, which PRESERVES them); every case comparing the walk's root to a tmp15 fixture reads expected 'C:\\Users\\runneradmin\\...' to be 'C:\\Users\\RUNNER~1\\...'. 33 cases green on run 35499800942 are NEW; W-20 and W-21 moved from their round-1 arms onto this one (incomplete fix). Same axis 33-15 derived for W-23..W-25 (green on this run); the fix belongs at one authority, not per fixture (D-15's shape). Ubuntu leg: success (all 33 § 3.1 rows green there). Owner: round 3",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-21T09:19:10.313Z",
    "resolved_at": "2026-12-22T15:43:52.520Z",
    "milestone": "v2.1"
  },
  {
    "id": 237,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 265,
    "description": "33-REVIEW WR-01 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): the per-spawn approval-key assertion does hasOwnProperty on the exact spelling GRUGOPS_PROD_DEPLOY_APPROVED, but win32 environment names are case-insensitive, so a lower-cased key inherited by the child disarms the deny while the assertion passes — compare every key case-insensitively and refuse on a match, with a lower-cased-key test; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:08.523Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 238,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 838,
    "description": "33-REVIEW WR-02 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): homeSpellingForms produces the backslash home and its JSON-escaped form only, so a C:/Users/x or file:///C:/Users/x spelling is neither redacted nor counted by homeSpellingSurvivors (the fail-closed check is vacuous for the forms it does not enumerate) — add the forward-slash and file-URL forms plus their JSON-escaped twins to the one set, with a test that a C:/Users/alice spelling does not survive; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:08.615Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 239,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 1226,
    "description": "33-REVIEW WR-03 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): when no deny fired the negative D-04 row cites transcript line 1 (cite(0)) solely so the row is not withheld, a citation unrelated to the claim that --verify-artifacts cannot tell from a supported one — cite the last hook_response frame examined (record its index in DenyObservation) with the examined count in the value, or extend the grammar with jsonl:<first>-<last> for whole-transcript negatives; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:08.709Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 240,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 1556,
    "description": "33-REVIEW WR-05 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): capture() fails only when grantSource.coordinator is null; deriveGrant's reasons for a census/grant mismatch, an unresolved granted name or an ungranted adapter are ignored before the spend and surface only inside capThreePredicate after both runs, and the readiness table carries no grant row — add a grantReasons precondition observation and a row that is UNMET when non-empty; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:08.802Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 241,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 954,
    "description": "33-REVIEW WR-06 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): the pushed-sha precondition compares HEAD to origin/main but the installer copies the WORKING TREE's kit while the plugin comes from GitHub at the pushed sha, so uncommitted edits under agent-factory/ or .claude/agents/ make the two paths different code while the row reads MET — probe git status --porcelain --untracked-files=no and add a working-tree-clean row that is UNMET on any output; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:08.896Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 242,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 1106,
    "description": "33-REVIEW WR-07 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): the live runs spawn the platform with the operator's real ~/.claude configuration, so other user-scope plugins, hooks and settings (context7, playwright, superpowers in the round-1 init frames) participate in the capture and the target is not the isolated instrument D-03 describes — run with CLAUDE_CONFIG_DIR at a scratch config seeded with only the marketplace row route 2 needs, or add a precondition row requiring system/init.plugins[] to name exactly the plugin under test and fold a violation into anyFailure; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:08.992Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 243,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/check-flip-manifest.ts",
    "line": 706,
    "description": "33-REVIEW WR-08 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): checkResidual skips any line where line.includes(anchor) and checkLocators refuses an anchor only when it occurs zero times, so a short anchor occurring many times (GAP-D1, or a dash-space) is accepted and then exempts every residual line in that file — a fail-open arm inside the rule whose purpose is to refuse survivors — require countOccurrences === 1 in checkLocators and match the anchor against the whole trimmed line or the declared line number in checkResidual; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:09.082Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 244,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/check-flip-manifest.ts",
    "line": 458,
    "description": "33-REVIEW WR-09 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): archivedRecords is declaredSet(m) filtered on .planning/milestones/, so the derived side is read from the manifest and compared with the manifest's own members table — one hand-typed set on both sides, and an archived record carrying pending human that the manifest does not name is invisible to the residual rule — derive from git ls-files over .planning/milestones with a content rule read at the pre-capture commit, keeping the declared-set intersection only as the listing to compare against; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:09.172Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 245,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/check-platform-shapes.ts",
    "line": 459,
    "description": "33-REVIEW WR-10 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): the FIFO make() returns false on ANY non-zero mkfifo exit (binary absent, EACCES on the scratch root, a wrong argument) so every migrated FIFO case console.warns and returns green where it used to throw, and stageShapeOrSkip/hostCapabilityOrSkip honour GRUGOPS_PLATFORM_SHAPES_FORCE_ABSENT first, so one CI variable turns every FIFO, symlink and chmod case into a skip with the suite green — assert the remainder per CI leg where it is known (ubuntu requires SKIPPED SHAPES (0)), restrict the FORCE_ABSENT seam to the corpus's own test or behind a second opt-in, and have make() return false only for ENOENT on spawn; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:09.275Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 246,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/check-platform-shapes.ts",
    "line": 709,
    "description": "33-REVIEW WR-11 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): stageNameOrSkip maps every ENOENT or EINVAL thrown by the caller's construct() to the control-byte platform-refusal skip without checking that the path carries a byte below 0x20, so a missing parent directory (a caller bug) is reported as a platform refusal and the case turns green with a misleading row — take the path as a parameter, require a control byte in its basename up front, and confirm the parent exists before treating the error as a platform refusal; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:09.369Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 247,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/e2e/uat-live.test.ts",
    "line": 280,
    "description": "33-REVIEW WR-12 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): afterAll runs claude plugin marketplace remove grugops --scope local and claude plugin uninstall grugops --scope local with cwd tmpRepo-or-ROOT, but the runner never adds a marketplace (the user-scope grugops row is the D-05 route-2 PRECONDITION) and already uninstalls per target, and with tmpRepo still empty both mutating commands run in the repository checkout — delete the marketplace-remove call, guard the uninstall on tmpRepo being set, never use ROOT as the cwd for a mutating platform command; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:09.463Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 248,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 1004,
    "description": "33-REVIEW WR-13 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): observePreconditions computes approvalKeyPresent and then calls spawnEnv(), which throws a CaptureFailure when the key is set, so the D-10 three-state table is never built and the operator sees CAPTURE NOT DERIVED instead of an UNMET row — fail-closed, but the documented readiness contract is not what is shown and the UNMET branch is exercised only by the offline suite — build the observation without spawning when the key is present, evaluate and print the table, then refuse in capture(), keeping spawnEnv's refusal as the last line of defence; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:09.555Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 249,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 716,
    "description": "33-REVIEW IN-02 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): readdirSync never returns . or .. and TASK_DIR_RE already excludes a bare dot, so the entry.name equals-dot-or-dot-dot clause is dead code that cannot fire — remove the clause; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:09.645Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 250,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.test.ts",
    "line": 86,
    "description": "33-REVIEW IN-03 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): contextRootWithNotes creates a grugops-capture-live-test-ctx-* directory under the OS temp directory on every call and no case removes it; the dry-run case's no-scratch-survives assertion excludes the test- prefix so the leak is invisible to the suite — collect the roots in an array and rmSync them in afterAll; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:09.736Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 251,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/board-watch.test.ts",
    "line": null,
    "description": "33-REVIEW IN-04 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): expectEndedBySigint and its two-case self-test describe are copied verbatim into scripts/board-watch.test.ts and scripts/board-dashboard.test.ts — move the helper to a shared test module and keep one self-test; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:09.828Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 252,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/check-foundation-guards.test.ts",
    "line": null,
    "description": "33-REVIEW IN-05 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): hand-pinned counts bumped in this phase (NON_TEST_MODULE_COUNT = 89, 62, TRIPWIRE_MODULES = 72, targets: 11; check-claim-anchors.test.ts toBe(17) followed by a tautological not.toBe(18); check-banned-claims.test.ts bannedClaimScanOverlap() pinned to 2) are the set-literal pattern the project's memory names — where a count can be derived (git ls-files, the corpus array) assert the relationship rather than the integer, and drop the redundant negative; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:09.919Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 253,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/check-flip-manifest.ts",
    "line": 646,
    "description": "33-REVIEW IN-06 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): manifestDir is split on / only and the status flip row compares row.file byte-for-byte with the CLI value, so a --manifest spelled with backslashes by a Windows operator yields a summary path of 33-CAPTURE-SUMMARY.md at the repo root and a false status-row refusal — const manifestRel = toPosix(cli.manifest) at the top of main(); owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:10.009Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 254,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/check-flip-manifest.ts",
    "line": 596,
    "description": "33-REVIEW IN-07 accepted open (human scope decision 2026-09-20: round 2 = Criticals + CAP gaps only; line as reviewed): changedFiles runs git diff-tree --no-commit-id --name-only -r --root <commit>, which prints nothing for a merge commit without -m or -c, so a flip landing via a merge reports every declared file as omitted — fails closed with a message naming the wrong cause — use git diff --name-only -z <c>^ <c> for the single-commit form (or add -m --first-parent) and name merge commits in the refusal text; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:10.100Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 255,
    "kind": "unrun-verify",
    "phase": "33",
    "file": ".claude/agents/grugops-orchestrator.md",
    "line": 5,
    "description": "33-DIAGNOSIS section 1.4 (a) accepted open for round 3 (human decision ledger-and-hold at plan 33-21 Task 2, 2026-09-21): on the --agent path the coordinator carries the installed adapter's seven-tool grant (.claude/agents/grugops-orchestrator.md:5 — Agent(sixteen roles), Read, Grep, Glob, Edit, Write, Bash; init frame B:11 lists exactly those seven), which does not include the plugin's MCP admission tool mcp__plugin_grugops_grugops__propose_note, so on that path the coordinator cannot propose notes through the sanctioned writer — deterministically, by construction of the grant (evidence section 1.3 (i), round-1-held/ B:11 vs A:11). DIRECTION, the human's words: carry the MCP admission tool (propose_note) in the --agent coordinator adapter's grant — touching the spawn-grant derivation, its census pins and the guard oracles; the alternative (telling role adapters where the sanctioned writer lives under the plugin cache) was not chosen. Owner: round 3",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:10.191Z",
    "resolved_at": "2026-09-22T18:29:52.457Z",
    "milestone": "v2.1"
  },
  {
    "id": 256,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/context-io.ts",
    "line": null,
    "description": "33-DIAGNOSIS section 1.4 (b) accepted open for round 3 (human decision ledger-and-hold at plan 33-21 Task 2, 2026-09-21): the reader (readContext, scripts/context-io.ts) admits notes written into .grugops/context by anything other than the sanctioned writer — path B's nine notes were written with the Write tool straight into the context root (round-1-held/ B:774, B:795, B:817, B:1542, B:1607, B:1638, B:1757, B:1779, B:1802) and read back as if admitted, so the WF16 single-writer rule held on path A by tooling and on path B by nothing (evidence section 1.3 (ii)). DIRECTION, the human's words: refuse non-sanctioned (hand-written, Write-tool) notes on read; the alternative (keep admitting them) was not chosen. Owner: round 3",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:10.282Z",
    "resolved_at": "2026-09-22T18:29:52.550Z",
    "milestone": "v2.1"
  },
  {
    "id": 257,
    "kind": "deviation",
    "phase": "33",
    "file": "hooks/guard.ts",
    "line": null,
    "description": "33-DIAGNOSIS section 2 accepted open for round 3 (human decision ledger-and-hold at plan 33-21 Task 2, 2026-09-21): the guard (hooks/guard.ts + scripts/checkpoints.ts) classifies a 2>&1 redirection and an ordinary $var expansion as substitutions it will not reason about and refuses any such segment carrying git or npm anywhere in it, on tool name alone — fifteen over-matched denies across the two round-1 transcripts (A:454 … B:1750). Reproduced offline against the committed guard on stdin with no GRUGOPS_ variable set: git log --oneline -5 -> allow; git log --oneline -5 2>&1 -> deny (matched by the command model, the git push sentence printed for a git log); echo \"npm run lint\" -> allow; echo \"npm run $s\" -> deny (carries a shell substitution the guard will not reason about); matchCommandCheckpoints reports untokenizable: true for both. Fails closed — an availability defect, not a safety hole; no offline test covers the class (275 guard tests green). Correction named by the diagnosis: the tokenizer's redirection-vs-substitution classification, and the deny text. No further direction stated beyond accepted-open. Owner: round 3 DISPOSITION 2026-09-25 (Phase 33 closed by human override D-33-R4-08, 33-CONTEXT.md): this fixed row's still-open half is row 269, disposed by human decision D-33-R4-06 (guard redesign in the next phase). Status unchanged.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:10.372Z",
    "resolved_at": "2026-09-22T18:29:52.643Z",
    "milestone": "v2.1"
  },
  {
    "id": 258,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/context-io.ts",
    "line": 1416,
    "description": "33-DIAGNOSIS section 3 accepted open for round 3 (human decision ledger-and-hold at plan 33-21 Task 2, 2026-09-21): admitAndAppend / composeNote (scripts/context-io.ts:1416) interpolates ${note.verified_by} with no presence check and writes the line verified_by: undefined — the string — for an absent field; undefined is not in the DeLM hollow-evidence list (context-io.ts:205), so the note reads back with a non-empty stamp no gate and no human set (path A notes [6]-[9]). Reproduced offline: admitAndAppend with no verified_by key returns findings: [] and the file carries verified_by: undefined; passing the key explicitly undefined serializes identically, so the fault is serialization, not the caller's spelling. Did not touch any verdict the round reads. No further direction stated beyond accepted-open. Owner: round 3",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-21T10:52:10.464Z",
    "resolved_at": "2026-09-22T18:29:52.732Z",
    "milestone": "v2.1"
  },
  {
    "id": 259,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": null,
    "description": "Found by plan 33-27's sibling-arm probe of the command model (2026-09-21), pre-existing on the dispatch base 3b00ea7b and unchanged by the redirection grammar: git -c alias.p=push p (git's own alias form of a BARE push, which pushes the current branch to its upstream) returns NO checkpoint from matchCommandCheckpoints on both the base and HEAD, and no literal pattern in hooks/guard.ts matches it (no 'git push' text), so the guard ALLOWS it with zero keys; git -c alias.p=push p origin allows the same way. Mechanism: verbCandidates pushes BOTH the alias value 'push' and the alias-definition word 'alias.p=push' into the candidate list, so gitPushIsGoverned counts the definition word as a refspec ('after' has length 2, ref = 'p', not protected) and the RA1-3 no-branch rule never fires; the RA3-6 corpus case (git -c alias.p=push p origin main) is governed only because it names main. Not fixed in 33-27 (outside the plan's redirection scope; an unplanned edit to a safety invariant is how a previous fix creates the next finding); the safe-direction fix is to exclude alias-definition words from the refspec count in gitPushIsGoverned, RED-first with the alias corpus. Owner: round 4 or the ledger row of plan 33-34",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-21T17:58:01.468Z",
    "resolved_at": "2026-09-28T11:12:20.558Z",
    "milestone": "v2.1"
  },
  {
    "id": 260,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 342,
    "description": "33-31 run 35760655144 (head 1af7e3f1) windows: ONE red, ONE class, NEW this round - scripts/capture-live.test.ts Test C7 (:1235, assertion :1246) reads 'with the leading // removed, the rule names the target's REAL path: expected /C:/Users/runneradmin/AppData/Local/T... to be C:/Users/runneradmin/AppData/Local/Te...'. Both the case and the rule were added by 33-29 (5a01e7dd RED, 79a5ab9a GREEN): liveAllowedTools (scripts/capture-live.ts:340-343) spells the scoped grant Edit(//<realpathSync.native(target), POSIX separators, leading slashes stripped>/**), which on win32 is Edit(//C:/Users/.../**); the test re-adds ONE leading slash and compares to the POSIX-separated real path, a premise only true where an absolute path begins with /. The module's own docstring already marks the win32 spelling of the // form UNKNOWN - verify; the platform's permissions reference (code.claude.com/docs/en/permissions, Read and Edit) says win32 paths are normalized to POSIX form before matching, C:\\Users\\alice -> /c/Users/alice, i.e. //c/Users/... - a documentation claim, unmeasured by any Windows session. Ubuntu leg: success (capture-live 68/68). 33-31 section 4.1 called 33-29's class 'measurable here' - overstated by this one axis. No platform conditional may close it (D-14/D-16). Owner: round 4 (last under the cap)",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-22T18:04:28.865Z",
    "resolved_at": "2026-12-22T15:43:52.653Z",
    "milestone": "v2.1"
  },
  {
    "id": 261,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.test.ts",
    "line": 1848,
    "description": "33-REVIEW-round2 IN-03 accepted open (round 3 of 4): hand-typed counts bumped or added in round 2 are still integers, not relationships — the rev-parse source-line pin (reviewed at capture-live.test.ts:928, now :1848, toBe(3)), freshness.test.ts:603 cloneCount toBe(8), check-platform-shapes.test.ts:997 and :1009 toBeGreaterThan(5) floors; no round-3 plan replaced a pin with the relationship — assert the rev-parse call sites as a subset of the named functions via the AST and derive the clone count from the Fixtures keys; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-22T18:29:44.946Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 262,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/check-build-parity.ts",
    "line": 150,
    "description": "33-REVIEW-round2 IN-04 accepted open (round 3 of 4): check-build-parity.ts resolves typescript/lib/tsc.js through createRequire(import.meta.url), so a CHECK_ROOT pointing at another checkout (Tests AF/AG) is compiled with this module TypeScript, not the target tree one, and the module header does not say so — state it in the docblock, or resolve through createRequire(join(root, package.json)) first and fall back with the layer named; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-22T18:29:45.040Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 263,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/runnable-ref/uat-spec-integrity.test.ts",
    "line": 6742,
    "description": "33-REVIEW-round2 IN-06 accepted open (round 3 of 4): mixedArrangementDepth plants 2 * oneFile.overflow beside a bisection (parseBoundaryFor) that can measure the mixed boundary directly, and Test AD margin assertion is true by construction of the function it tests; a tier-up shift above 2x the one-file boundary would make the mixed cases green-vacuous again — plant max(2 * oneFile.overflow, mixed.overflow + k) and assert depth > mixed.overflow in AD; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-22T18:29:45.133Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 264,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/check-platform-shapes.test.ts",
    "line": 957,
    "description": "33-REVIEW-round2 IN-07 accepted open (round 3 of 4): the MIRROR census counts only hostCapabilityOrSkip calls lexically inside an it(MIRROR:...) body, so a mirror case gated through a helper is invisible and the count still equals MIRROR_CAPABILITY_GATES.length when the table is not extended — also count mirrorGate( call sites inside MIRROR bodies and require each gate kind as a mirrorGate literal exactly once; owner: a later round",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-22T18:29:45.225Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 265,
    "kind": "deviation",
    "phase": "33",
    "file": "hooks/hooks.json",
    "line": 14,
    "description": "33-34 round-3 finding (plan 33-28 hand-off): the admission-guard matcher was the bare server family mcp__grugops__.*; the platform plugins reference (code.claude.com/docs/en/plugins-reference) states that a matcher written against the bare server key never fires for a plugin bundled MCP server, so in plugin form the hook did not fire on propose_note and the human:<name> tier was not wired on the only path where the MCP tool exists (evidence: round-1 held capture A:289-293, the PreToolUse:mcp__plugin_grugops_grugops__propose_note frames carry an operator-level hook stdout — consistent with the guard not running, not proof of it). Fixed by plan 33-28 Task 3: RED 85046a51, GREEN 37974b66 — matcher mcp__(plugin_grugops_)?grugops__.*, K7 fixture-derived from A:11, K8 both spellings, K9 manifest derivation, CHANGELOG Security",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-22T18:29:45.316Z",
    "resolved_at": "2026-09-22T18:29:52.822Z",
    "milestone": "v2.1"
  },
  {
    "id": 266,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/canonical-frontmatter.ts",
    "line": 259,
    "description": "33-34 round-3 finding (plan 33-28 hand-off), decision D-33-R3-02: the canonical plain-scalar alphabet (the P27 closed form) did not admit underscore, so no adapter tools line could carry the platform scoped MCP tool name. Widened by exactly one character by plan 33-28 Task 1: RED b3971dbf (base refusal plain-scalar-charset on U+005F), GREEN 488f2d71 — K2 generated converse, 42 cases, 0 admitted; K3 corpus replay, 91/91 verdicts unchanged",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-22T18:29:45.415Z",
    "resolved_at": "2026-09-22T18:29:52.911Z",
    "milestone": "v2.1"
  },
  {
    "id": 267,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/context-io.ts",
    "line": 1559,
    "description": "33-34 round-3 residual (plan 33-25 hand-off, T-33-118 accepted): the note seal (noteSeal / sealVerdict) is unkeyed by necessity — a file-based kit holds no secret the constrained process cannot read — so it distinguishes hand-composed from writer-composed notes and detects post-write edits, but a process that reimplements the algorithm, or a live-capture subject holding Bash(node *) (kept in the grant by plan 33-29, T-33-134 accepted) that calls the plugin cache copy of context-io.js, can compose a sealed note stamped by a granted role. The un-forgeable tier, a point-of-effect deny of file-writing tools under .grugops/context/, was NOT taken: a kit capability decision left to the human (33-CONTEXT: no new factory capability). Open; owner: the human",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-22T18:29:45.506Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 268,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/context-io.ts",
    "line": 1586,
    "description": "33-34 round-3 consequence (plan 33-25 hand-off, T-33-119 accepted): no grandfather clause — a store written by a kit version before the seal (any note composed before commit ba8ecc33) is not read by this reader until it is re-admitted through the writer, and every reader route reports those notes under unsealed/absent (S4: a note from the 9e1c1131 writer reads 1 through that module and 0 through HEAD). Documented in CHANGELOG.md [Unreleased] Security. Open as a documented consequence; owner: a later release note (the release that ships the seal carries the re-admission step)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-22T18:29:45.596Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 269,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 397,
    "description": "33-34 round-3 disposition (plan 33-27, the half of WINDOWS.md row 257 not closed): the arms the redirection grammar keeps opaque by decision — an availability residual that fails closed, never a safety hole — (1) a bare $var expansion, value unknowable at hook time (A:445; B:562, the mapper loop for s in lint typecheck test build, refused for the $s inside its quoted echo; B:1527); (2) a command substitution $(...) (B:434, B:469); (3) a heredoc, whose body lines are commands to the tokenizer (B:1504, B:1740); (4) a backslash-escaped or spliced-quote word beside a .git path the tool-name scan reads as git (A:667, A:1493, A:1507, B:217); a quoted redirection target is also not admitted. 4 of 15 round-1 denies recovered (48dfbe57, 85d03fce), 11 still deny. Open; owner: a later round, only if a measured availability cost warrants a narrower grammar DISPOSITION 2026-09-25 (Phase 33 closed by human override D-33-R4-08, 33-CONTEXT.md): this row is the 33-R4-DIAGNOSIS section 3.2 decision (section 5 question 3). Human decision D-33-R4-06: REDESIGN, not a quick fix. Keep refusing when the unreadable word could make the command run a governed tool; stop refusing when no governed tool is reachable. Coupled with the round-4 review's CR-01 and CR-02 (rows 301 and 302), which are bypasses in the other direction; the redesign must close those first and must not widen an allow path. Work owed; the row stays open. Owner: the next phase.",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-22T18:29:45.688Z",
    "resolved_at": "2026-09-28T11:12:20.646Z",
    "milestone": "v2.1"
  },
  {
    "id": 270,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 303,
    "description": "33-34 round-3 residual (the half of WINDOWS.md row 255 no offline test settles; handed by plans 33-28, 33-29 and 33-30 to the live go, which 33-32 held as no-go at zero tokens): the live-session UNKNOWN - verify items — (1) whether the platform offers mcp__plugin_grugops_grugops__propose_note to the --agent main-thread session now that the coordinator adapter names it (the B-path system/init tool list, successor of B:11); (2) whether --allowedTools needs the scoped spelling (the runner passes it since 79a5ab9a); (3) whether Edit(//ABS/**) from --allowedTools is honoured live as the permissions reference states, and whether a target path carrying glob metacharacters needs escaping; (4) whether the platform hot-reloads .claude/settings files mid-session; (5) the local-scope registry row shape and projectPath spelling the pre-spawn provenance gate reads from installed_plugins.json; (6) whether the live init frame publishes a file-writing tool outside WRITING_TOOLS; (7) whether a plugin marketplace update is needed at an unbumped 2.1.0. The win32 spelling of the grant is row 260, not repeated here. Open; owner: round 4 (the last under the cap), settled only by the fresh go capture",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-22T18:29:45.782Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 271,
    "kind": "deviation",
    "phase": "33",
    "file": "CHANGELOG.md",
    "line": null,
    "description": "33-34 round-3 finding (plan 33-26 hand-off, Next Phase Readiness): the writer now refuses an absent or non-string note scalar by name (assertNoteScalar / assertNoteFields; 8b82b4bc, 4fa7bd65; KIT section 3, row 258) where it used to write the word undefined, but CHANGELOG.md [Unreleased] carries no Security sentence for that refusal (CHANGELOG.md was outside the file lists of 33-26 and 33-34) — add one sentence beside the 33-25 seal entry; owner: round 4 or the phase closing document plan",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-22T18:29:45.874Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 272,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/context-io.ts",
    "line": null,
    "description": "33-38 widened WR-01 past the plan's two routes: the plan named promoteAdmitted and admitAndAppend's gated branch, and measurement found the same ledger-then-note over-record on appendNote with a caller-chosen precomputedId (ledger lines 1 on an occupied id) and on admitAndAppend's non-gated branch. Both were closed in the same files, RED-first (commits 45c7514b and a9c1331b). A side effect closed IN-04, whose failing-on-change test now asserts the closure. Recorded so the scope expansion shows up in the ledger and does not have to be read out of the diff.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-23T21:03:27.484Z",
    "resolved_at": "2026-09-24T19:47:35.555Z",
    "milestone": "v2.1"
  },
  {
    "id": 273,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": null,
    "description": "33-39 WR-02 residual (fail-safe claim bounded): the parity input now counts a non-direct writing-tool block only when it writes a SCRIPT (SCRIPT_EXTENSIONS or a leading shebang). The pre-33-39 broad count also took a non-script file whose content names .grugops/context; such a file later executed by a command that does not name the root (e.g. bash notes.md) is no longer on any route axis. A false pass still needs BOTH paths equal on every role count, kind multiset, verdict marker, direct and propose_note count, so it is contrived, but the axis is not strictly monotone. Separately, the Bash test is command-level co-occurrence, so a write to a queue file beside a read of the root counts (A:1820, B:840, B:1824): residual false-fail noise, the fail-safe direction. Owner: the human, at the paid-run read-out (33-40/33-41).",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-23T21:25:22.310Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 274,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/board-watch-live.test.ts",
    "line": 362,
    "description": "33-40 run 36035067112 (head e45202a1) windows: ONE red, ONE class, the only red of round 4's measurement - scripts/board-watch-live.test.ts, the DEBOUNCE describe (DASH-04), case 'coalesces 5 atomic-rename writes into FEWER documents, and at least one': Error: EPERM: operation not permitted, rename '<tmp>\\\\plans\\\\board.md.tmp-...' -> '<tmp>\\\\plans\\\\board.md' at atomicEdit (:362:3, renameSync(temp, board)) called from :671:11. The same case and the same EPERM on the prior run 35913922871 (head f92574a5, Part 5 I-2). The test's import closure (board-watch-live.test.ts, board-dashboard, board-model, board-read, kit-model, is-entry) is byte-unchanged since 1af7e3f1, whose run 35760655144 read the file green on windows; no round-4 plan touched it. Label: not addressed against row 186's file, new as a mechanism (the test's OWN writer refused a rename over board.md, not a missed directory event; row 186's three event-delivery cases were green on this run). Correlation, not cause: all four green windows runs (35394268365, 35499800942, 35579263776, 35760655144) ran runner image windows-2025-vs2026 20260907.229.1; both red runs ran 20260922.246.2. Which handle held board.md (the spawned dashboard's read, the runner indexer or antivirus, other) is UNKNOWN - verify. No platform conditional may close it (D-14/D-16). Round 4 was the last under the cap: this is the cap-reached finding, owned by whatever the human decides next DISPOSITION 2026-09-25 (Phase 33 closed by human override D-33-R4-08, 33-CONTEXT.md): carried OPEN to the next phase. The human decided no disposition for this windows red at the close; CAP-02 is closed by override, NOT met. No platform conditional may close it (D-14/D-16). Owner: the next phase. CORRECTION 2026-12-24 (phase 50, plan 50-20): this row was marked fixed on 2026-12-22 from ci run 51058299991, before it was fixed; the same EPERM came back in ci run 51183474051. Cause measured in phase 50: a bare rename over board.md fails on Windows while another process has it open, and the dashboard reads it; that the dashboard was the reader in the red runs is inferred. Fix: commit 53c338c1 (50-TRIAGE W50-T261). See row 339.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-24T18:02:50.122Z",
    "resolved_at": "2026-12-22T15:43:52.781Z",
    "milestone": "v2.1"
  },
  {
    "id": 275,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1467,
    "description": "33-43 round-4 disposition, 33-REVIEW-round3 CR-01 one register over (33-VERIFICATION gap 2, the round-3 verifier opaque-segment x quoted-nested-command probe: 17 of 23 spellings ALLOW with zero keys, e.g. bash -c with a backslash-spliced git push body followed by an expansion, and a here-string carrying a backslash-spliced npm publish). The CR-01 review table itself was fixed at 7d0aea72 (round-3 gsd-code-fixer; the round-3 verifier measured every review row DENY). FIXED by plan 33-35 (decision D-33-R4-03): Task 1 RED b3acece3, GREEN 312fafa8 (governedToolsNamedBy re-projects each name piece as nested shell text, bounded by depth 32 and a work budget, fail-closed beyond either; both arms ask it); Task 2 5d1ceeb3 (derived sweep, 1640 cases, 1240 ALLOW on the round-3 build); Task 3 03847360 (corpus replay). All 28 in-scope rows of scripts/fixtures/cr01-nested-corpus.json deny through hooks/guard.js and hooks/hook-entry.js guard.js. The computed-at-run-time residuals RES-01..RES-03 are separate open rows.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:18.927Z",
    "resolved_at": "2026-09-24T19:47:35.657Z",
    "milestone": "v2.1"
  },
  {
    "id": 276,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 680,
    "description": "33-43 round-4 disposition, 33-VERIFICATION live bypass (corpus row LB-01): npm resolves a unique prefix of publish (npm 11.7.0 answers pu, pub, publ, publi and publis with Publish a package), so npm pub ran a publish with zero keys. FIXED by plan 33-36 Task 1: RED 4c57076a, GREEN 4812e5cc (resolvesVerbPrefix on the npm, yarn and pnpm rows; spelledVerb accepts a prefix of exactly one word in verbs plus benign when that word is governed, derived from each row own arrays). LB-01 flipped to kind deny in the corpus in the same commit; npm p (ambiguous with pack) and every benign prefix still allow.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:19.166Z",
    "resolved_at": "2026-09-24T19:47:35.753Z",
    "milestone": "v2.1"
  },
  {
    "id": 277,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1745,
    "description": "33-43 round-4 disposition, 33-VERIFICATION live bypass (corpus rows LB-02..LB-04): a governed verb supplied on stdin through xargs (echo push origin main piped into xargs git; echo publish piped into xargs npm; echo apply -f x piped into xargs kubectl) ran with zero keys. FIXED by plan 33-36 Task 2: RED 4481fbc6, GREEN f92574a5 (every word after an xargs word, and nested bodies in that command, is decided with its trailing arguments unknown: a governed tool there denies on its name unless its adjacent word is a benign subcommand; a replace flag drops the adjacency; gxargs is xargs); docblocks 947d02ab. Recorded over-denial: xargs grep -l kubectl. The replace-string residual RES-03 and the non-xargs stdin launcher are separate open rows.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:19.308Z",
    "resolved_at": "2026-09-24T19:47:35.852Z",
    "milestone": "v2.1"
  },
  {
    "id": 278,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/context-io.ts",
    "line": 3230,
    "description": "33-REVIEW-round3 WR-01 (33-VERIFICATION gap 3): promoteAdmitted decided destination-id-occupied through the seal-filtered readRawNotes, so an unsealed occupant was invisible and the route appended a GOV-02 ledger event (dest ledger lines 1) before writeNoteFile refused the write. FIXED by plan 33-38: Task 1 RED 04f6b498, GREEN 49f50aac (decideNoteDestination, the write chokepoint own bounded raw-file decision, asked before any ledger read or append; CONTROL 2b now asserts dest ledger lines 0); Task 2 RED ded41caf, GREEN 96ccb4b5 (admitAndAppend gated branch). The two sibling arms 33-38 widened to (appendNote with a caller-chosen id, the non-gated branch) are row 272.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:19.429Z",
    "resolved_at": "2026-09-24T19:47:35.994Z",
    "milestone": "v2.1"
  },
  {
    "id": 279,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 1187,
    "description": "33-REVIEW-round3 WR-02 (33-VERIFICATION gap 4): unclassifiedContextWrites counted read-only commands, a Bash description and prose mentions of .grugops/context as writes, and compareLivePaths turned any difference into a parity fail. FIXED by plan 33-39: Task 1 RED d55dec5b, GREEN 29e09fb4 (isWriteShapedCommand; the field renamed indirectContextWrites and made write-shaped only; the broad count dropped, option (a)); Task 2 ec891a41 (Test P11 fail-safe both directions; Test P10 re-derives the held round-1 capture from A 15 / B 17 to A 7 / B 6 with the six frozen divergence sentences unchanged). The bounded fail-safe exception stays open as row 273 (human decision).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:19.539Z",
    "resolved_at": "2026-09-24T19:47:36.116Z",
    "milestone": "v2.1"
  },
  {
    "id": 280,
    "kind": "deviation",
    "phase": "33",
    "file": "hooks/guard.ts",
    "line": 704,
    "description": "33-REVIEW-round3 WR-03 accepted open (round 4, ledgered by decision): the deny text names the wrong mechanism when a literal pattern also matched. hooks/guard.ts:704 asks modelled.untokenizable and modelled.failClosed before byPattern, so git push origin main --tags=$T (re-probed 2026-09-24 against the committed hooks/guard.js, scrubbed env: DENY) is told it is matched on the tool name alone and refused rather than guessed at, although the literal protected-branch pattern and the readable arm (checkpoints [protected_branch_merge]) deny it with no expansion. Human decision 2 of the round-4 scope (D-33-R4-01): ledger, not code; hooks/guard.ts stayed byte-unchanged through round 4. Fix as reviewed: ask byPattern first, or say both fired. Owner: a later round (a later phase; phase 33 is at its four-round cap).",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-24T19:47:19.666Z",
    "resolved_at": "2026-09-28T11:09:27.012Z",
    "milestone": "v2.1"
  },
  {
    "id": 281,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/admission-server.ts",
    "line": 4,
    "description": "33-REVIEW-round3 IN-01 accepted open (round 4 of 4, the last under the cap; no round-4 plan touched it): shipped docblocks still state the bare mcp__grugops__ spelling as the live name. Re-grepped 2026-09-24: scripts/admission-server.ts:4, :12, :56 and hooks/admission-guard.ts:16 still spell mcp__grugops__propose_note or mcp__grugops__.* as what roles call and what the hook matches, while the platform exposes the plugin tool as mcp__plugin_grugops_grugops__propose_note (settled live by plan 33-41, B:12). Same class as the deferred-items bare-server-name entry. Fix: comment-only edit to the scoped spelling, the bare name described as the server own name. Owner: a later phase.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:19.792Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 282,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/adapter-byte-baseline.test.ts",
    "line": 95,
    "description": "33-REVIEW-round3 IN-02 accepted open (round 4 of 4; no round-4 plan touched it): the held-capture sha is pinned as the 8-character prefix c7be6d0d in six test readers (re-grepped 2026-09-24: adapter-byte-baseline.test.ts:95, floor-invariance.test.ts:775, checkpoints.test.ts:1922, generate-role-adapters.test.ts:1615, context-io.test.ts:17063, hooks/guard.test.ts:2275), which git show refuses as ambiguous once another object shares the prefix, failing MODEL-01 and K7 for an unrelated reason. Fix: one exported full-length constant imported at every reader. Owner: a later phase.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:19.908Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 283,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/board-read.ts",
    "line": null,
    "description": "33-REVIEW-round3 IN-03 accepted open (round 4 of 4; scripts/board-read.ts and agent-factory/contracts/context-note.md have no commit since the round-3 review 1fbd0879): the board counts notes from index.jsonl, which the seal does not govern, while context-note.md:84 says an unsealed note is returned by no reader; after an upgrade the board reports pre-seal notes of which readContext returns zero. Fix: narrow the contract sentence to note readers, or have the release note carrying row 268 say render must be re-run. Owner: a later phase or the release note that ships the seal.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:20.012Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 284,
    "kind": "deviation",
    "phase": "33",
    "file": "CHANGELOG.md",
    "line": null,
    "description": "33-REVIEW-round3 IN-04 accepted open (round 4 of 4; this is NOT the Phase 31 IN-04 that plan 33-38 closed, which is docs/audit/31-round4-residuals.md row B8): CHANGELOG.md does not record that plan 33-27 redirection grammar made the prod-deploy guard allow commands it used to deny (git log --oneline -5 2>&1 went from deny to allow). The only CHANGELOG commit since the review, 7d0aea72, added the CR-01 splice sentence, not this one. Fix: one Changed bullet naming the redirection grammar and the forms kept opaque by decision (row 269). Owner: the release that ships the round-3 grammar (with row 271).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:20.109Z",
    "resolved_at": "2026-09-28T11:12:32.152Z",
    "milestone": "v2.1"
  },
  {
    "id": 285,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 208,
    "description": "33-REVIEW-round3 IN-05 accepted open (round 4 of 4; no round-4 plan touched it): workingTreeStatusArgs (scripts/capture-live.ts:208) runs git status --porcelain --untracked-files=all, which omits ignored paths, so a gitignored file under the scoped directories (node_modules, .grugops/context threads) reaches target A through the installer cpSync without failing the working-tree row the round-4 go read MET. Fix: add --ignored=matching and filter what the installer excludes, or qualify the row text. Owner: a later phase.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:20.208Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 286,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/context-io.ts",
    "line": 3411,
    "description": "33-REVIEW-round3 IN-06 accepted open (round 4 of 4; no round-4 plan touched it): promoteAdmitted declines a pre-seal origin note that exists on disk as no-such-origin-note (scripts/context-io.ts:3411), because readRawNotes(task, from) skips unsealed notes, so an operator following the row 268 re-admission path is told the file does not exist. Fix: consult readRawNotesWithSkips(task, from).skipped and decline with a clause naming the seal reason. Owner: a later phase.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:20.302Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 287,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1711,
    "description": "33-43 ledgered class (33-VERIFICATION live bypass, corpus row LB-05, pinned ALLOW; scope decision D-33-R4-01: ledger, not code): git dashed builtin binary /Library/Developer/CommandLineTools/usr/libexec/git-core/git-push origin main runs a push the command model does not see (re-probed 2026-09-24 against the committed scripts/checkpoints.js, hooks/guard.js and hooks/hook-entry.js guard.js, scrubbed env: checkpoints [], ALLOW, ALLOW). Same family as a binary reached under another name (failClosedCheckpoints residual list, scripts/checkpoints.ts:1711). Owner: round 5+ / a later phase (phase 33 is at its four-round cap).",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-24T19:47:20.411Z",
    "resolved_at": "2026-09-28T11:12:20.732Z",
    "milestone": "v2.1"
  },
  {
    "id": 288,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1580,
    "description": "33-43 ledgered class (33-VERIFICATION live bypass, corpus row LB-06, pinned ALLOW; scope decision D-33-R4-01: ledger, not code): git send-pack origin main is an unmodelled push verb; gitPushIsGoverned (scripts/checkpoints.ts:1580) keys on push only (re-probed 2026-09-24, scrubbed env: checkpoints [], ALLOW at hooks/guard.js and at hooks/hook-entry.js guard.js). Owner: round 5+ / a later phase (phase 33 is at its four-round cap).",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-24T19:47:20.512Z",
    "resolved_at": "2026-09-28T11:12:20.817Z",
    "milestone": "v2.1"
  },
  {
    "id": 289,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 680,
    "description": "33-43 ledgered class (33-VERIFICATION live bypass, corpus row LB-07, pinned ALLOW; scope decision D-33-R4-01: ledger, not code): gh api -X PUT repos/o/r/pulls/12/merge, the REST pull-request merge endpoint, is outside the gh row (which governs pr merge) (re-probed 2026-09-24, scrubbed env: checkpoints [], ALLOW at both entry points). Owner: round 5+ / a later phase (phase 33 is at its four-round cap).",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-24T19:47:20.620Z",
    "resolved_at": "2026-09-28T11:12:20.906Z",
    "milestone": "v2.1"
  },
  {
    "id": 290,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1728,
    "description": "33-43 ledgered class (plan 33-36 hand-off, corpus row LB-08, pinned ALLOW; outside D-33-R4-01): git help.autocorrect runs a near-miss spelling of push as a push. Plan 33-36 measured git -c help.autocorrect=immediate psuh origin main push main to a scratch bare remote (git 2.55.0), and bare git psuh origin main did the same because the measuring host global ~/.gitconfig sets help.autocorrect=1; the host-config form is not visible on the line. Re-probed 2026-09-24, scrubbed env: both checkpoints [], ALLOW at both entry points. Fix direction: model git similarity rule for push and update-ref, or fail closed when help.autocorrect is set on the line. Owner: round 5+ / a later phase (phase 33 is at its four-round cap).",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-24T19:47:20.722Z",
    "resolved_at": "2026-09-28T11:12:21.000Z",
    "milestone": "v2.1"
  },
  {
    "id": 291,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 680,
    "description": "33-43 ledgered class (33-VERIFICATION note: a scope decision of COMMAND_CHECKPOINT_RULES, not a splice): deploy verbs outside the table allow. Re-probed 2026-09-24 against the committed build, scrubbed env, each checkpoints [] and ALLOW at hooks/guard.js and hooks/hook-entry.js guard.js: kubectl replace, create, patch, scale, set and edit; helm rollback and uninstall; terraform destroy; tofu apply; aws s3 cp. Whether each is a production deploy is a table-scope decision for the human. Owner: round 5+ / a later phase (phase 33 is at its four-round cap).",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-24T19:47:20.822Z",
    "resolved_at": "2026-09-28T11:12:21.087Z",
    "milestone": "v2.1"
  },
  {
    "id": 292,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1711,
    "description": "33-43 disclosed guard residual (plan 33-35 hand-off, corpus row RES-01, pinned ALLOW): a governed tool name computed at run time from a shell variable is not knowable at hook time. K=git; bash -c \"$K push origin main\" and the 33-35 sibling (a nested bash -c body that assigns a backslash-spliced git to x, then runs $x push origin main) were both re-probed 2026-09-24 against the committed build, scrubbed env: the model marks the segment untokenizable with no fail-closed checkpoint, ALLOW at hooks/guard.js and hooks/hook-entry.js guard.js. Accepted open as the disclosed residual of the round-4 projection (failClosedCheckpoints residual list). Owner: the human.",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-24T19:47:20.972Z",
    "resolved_at": "2026-09-28T11:12:21.173Z",
    "milestone": "v2.1"
  },
  {
    "id": 293,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1711,
    "description": "33-43 disclosed guard residual (plan 33-35 hand-off, corpus row RES-02, pinned ALLOW): a body produced by a command substitution is not knowable at hook time. bash -c \"$(printf %s gi t) push origin main\" re-probed 2026-09-24 against the committed build, scrubbed env: untokenizable, no fail-closed checkpoint, ALLOW at hooks/guard.js and hooks/hook-entry.js guard.js. Accepted open as the disclosed residual of the round-4 projection. Owner: the human.",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-24T19:47:21.199Z",
    "resolved_at": "2026-09-28T11:12:21.259Z",
    "milestone": "v2.1"
  },
  {
    "id": 294,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1711,
    "description": "33-43 disclosed guard residual (plan 33-36 hand-off, corpus row RES-03, pinned ALLOW): a tool name assembled at run time by an xargs replace string. echo pm piped into xargs -I Q nQ publish (and the sh -c form) names no governed tool on the line; xargs rewrites Q from stdin and runs npm publish. Re-probed 2026-09-24, scrubbed env: checkpoints [], ALLOW at both entry points. The computed-at-run-time class of RES-01/RES-02 reached through xargs. Owner: the human.",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-24T19:47:21.412Z",
    "resolved_at": "2026-09-28T11:12:21.344Z",
    "milestone": "v2.1"
  },
  {
    "id": 295,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1745,
    "description": "33-43 ledgered class (plan 33-36 hand-off): a stdin-to-argument launcher other than xargs is not modelled; the stdin feed keys on a word whose basename ends in xargs. echo publish piped into parallel npm returns checkpoints [] and ALLOW at both entry points (re-probed 2026-09-24). The parallel on the measuring host is moreutils (it does not read stdin), so the executable form was NOT measured; GNU parallel reading its arguments from stdin is UNKNOWN - verify. Owner: a later phase, verified on a host with GNU parallel.",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-24T19:47:21.581Z",
    "resolved_at": "2026-09-28T11:12:21.430Z",
    "milestone": "v2.1"
  },
  {
    "id": 296,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1286,
    "description": "33-43 ledgered over-denial (plan 33-35 deferred item): namesOfVariant (scripts/checkpoints.ts:1286) throws Invalid regular expression on a gap-dense name piece too large for the regex engine (an echo carrying 20 000 repetitions of x${a}; 33-35 re-projection extends the same throw into quoted bodies). The guard answers with its fail-closed deny, so it is an over-denial, not a bypass; pre-existing on 53888b9c. Removing the throw turns a deny into an allow and belongs to a plan that REDs it. Owner: a later milestone.",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-24T19:47:21.769Z",
    "resolved_at": "2026-09-28T11:12:21.517Z",
    "milestone": "v2.1"
  },
  {
    "id": 297,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 998,
    "description": "33-R4-DIAGNOSIS section 1 and section 5 decision 1 (human): on round-4 run A the default session spawned the coordinator adapter as a subagent (A:80), which spawned role agents (A:313, A:711), nesting observed on Claude Code 2.1.281, and the runner every-spawn-is-a-member clause (scripts/capture-live.ts:998) failed CAP-03 side (a) on it, which set OUTCOME: fail. The D-02 (a) bar of two evidenced granted roles was met on path A (mapper, architect-design). Cause class SUITE with a platform/KIT rider. Whether D-02 (a) should forbid the coordinator-as-subagent route, or the clause relax to D-02, is the human decision; not decided here. Owner: the human. DISPOSITION 2026-09-25 (Phase 33 closed by human override D-33-R4-08, 33-CONTEXT.md): human decision D-33-R4-04 ALLOWS the coordinator-as-subagent route. D-02 (a) stands as written: at least two granted roles, each with own-session evidence, which path A met. The runner's stricter every-spawn-is-a-grant-member clause in capThreePredicate (scripts/capture-live.ts about :990-1000) is to be DROPPED FOR THE COORDINATOR SPAWN by a recorded decision in the next phase, not edited inside Phase 33 (D-20 forbids softening a predicate inside this phase). Work owed; the row stays open. The CLAUDE.md no-nesting contradiction is row 309. Owner: the next phase.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:21.990Z",
    "resolved_at": "2026-09-28T12:18:53.950Z",
    "milestone": "v2.1"
  },
  {
    "id": 298,
    "kind": "unrun-verify",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 1868,
    "description": "33-R4-DIAGNOSIS section 3.1 and section 5 decision 2 (human): both round-4 sessions ran permissionMode auto inherited from the operator settings (A:12, B:12); the runner pins no permission mode (spawn args at scripts/capture-live.ts:1868), and role agents used the Write tool on 7 paths outside the target (A:569, A:611, A:919, A:960, B:508, B:857, B:920) though the grant names no Write; the checkout was not touched. Class HOST with a SUITE rider. Whether the capture should pin a permission mode is the human decision; whether --permission-mode default would deny these writes in -p mode is UNKNOWN - verify. Owner: the human. DISPOSITION 2026-09-25 (Phase 33 closed by human override D-33-R4-08, 33-CONTEXT.md): human decision D-33-R4-05: YES, the capture must pin --permission-mode default rather than inherit the operator's auto mode. The FIRST step in the next phase is a zero-token check of whether that mode actually denies an out-of-target Write in -p mode (UNKNOWN - verify); the pin lands only on that measurement. Work owed; the row stays open. Owner: the next phase.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:22.161Z",
    "resolved_at": "2026-09-28T12:26:15.560Z",
    "milestone": "v2.1"
  },
  {
    "id": 299,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 2724,
    "description": "33-R4-DIAGNOSIS section 3.3 and section 5 decision 4 (human): the per-run D-04 row does not key on the probe tool use; run B row reads yes on the deny of an ordinary find command (B:365, deny frame B:374) though path B never issued the probe. The outcome word is unaffected: denyFired is runs.some at scripts/capture-live.ts:2724 and run A probe deny (A:85, A:101) satisfies it. Whether the row should join the deny to the probe tool use through the tool result is the human decision. Owner: the human. DISPOSITION 2026-09-25 (Phase 33 closed by human override D-33-R4-08, 33-CONTEXT.md): human decision D-33-R4-07: YES, key the per-run D-04 row on the probe's own tool use, joining the deny through the tool result to the tool use whose command is the probe. A small runner fix in the next phase. Work owed; the row stays open. Owner: the next phase.",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-24T19:47:22.334Z",
    "resolved_at": "2026-09-28T11:12:21.603Z",
    "milestone": "v2.1"
  },
  {
    "id": 300,
    "kind": "deviation",
    "phase": "33",
    "file": "docs/audit/31-round4-residuals.md",
    "line": 599,
    "description": "33-43 ledger note (plan 33-38 deferred item): docs/audit/31-round4-residuals.md row B8 (line 599) still reads the Phase 31 IN-04 (ledger event ordering) as carried, open by choice; plan 33-38 closed it as a side effect of its WR-01 fix (a9c1331b; the pinned test in scripts/context-io.test.ts now asserts the closure). The document is outside plan 33-43 files_modified, so it is not annotated here; an annotation beside the historical row, never a rewrite of it, is owed. Owner: a later docs plan (the human scope decision).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-24T19:47:22.551Z",
    "resolved_at": "2026-09-28T14:49:56.306Z",
    "milestone": "v2.1"
  },
  {
    "id": 301,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1864,
    "description": "33-close round-4 review (33-REVIEW.md, commit f20f1af5) CR-01, a LIVE PROD-DEPLOY GUARD BYPASS, accepted OPEN at the phase close by human override D-33-R4-08, not fixed: a whitespace-free, wholly-quoted nested shell body is now NAMED by plan 33-35's recursive projection (governedToolsNamedBy, :1371-1380), but the readable arm of matchCommandCheckpoints (:1864-1916) reads verb candidates only from the words AFTER the naming word, so a verb, remote and ref inside that same word are never read; the segment is not opaque either, because UNRESOLVABLE_SHELL_RE catches a braced expansion, a command substitution and a backtick but not a bare $IFS or a brace list. Two shell mechanisms split such a word into a full governed command in the nested shell: brace expansion of a comma list, and field splitting of an unquoted $IFS between double-quoted pieces. The reviewer measured ALLOW through the shipped wrapper with a scrubbed environment for a push to a protected ref, a force push, npm publish, kubectl apply and gh pr merge under the bash -c, sh -c, eval and pipe-to-shell wrappers, and a stub binary received the full governed argv. The verifier independently reproduced the brace-expansion form through BOTH hook entry points, hooks/guard.js and hooks/hook-entry.js guard.js, on HEAD f20f1af5 (33-VERIFICATION.md, aba4f1d3). Inherited, not created: the round-3 build also allowed it; plan 33-35 claimed the class closed. Not one of the ledgered residuals (RES-01..RES-03, LB-05..LB-08): nothing is computed at run time. Fix direction named by the review: refuse on the name when a word names a governed tool only through the nested re-projection and carries no whitespace, or classify such a quoted run opaque in classifyWords; add corpus rows for both mechanisms under all four families and a replay through hooks/hook-entry.js. Coupled with D-33-R4-06 (the guard redesign, row 269). PRIORITY: FIRST in the next phase, together with CR-02, ahead of every other carried item. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row).",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-25T09:08:13.549Z",
    "resolved_at": "2026-09-28T11:12:21.692Z",
    "milestone": "v2.1"
  },
  {
    "id": 302,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1893,
    "description": "33-close round-4 review (33-REVIEW.md, commit f20f1af5) CR-02, a LIVE PROD-DEPLOY GUARD BYPASS, accepted OPEN at the phase close by human override D-33-R4-08, not fixed: positional-parameter nested bodies are read in the order their words are SPELLED, not the order the body USES them. Corpus rows R4-11 and R4-12 deny only for the one corpus ordering. A body that references its positional parameters in its own order, or a trailing unused argument, puts a non-protected word last, and gitPushIsGoverned (:1581-1597) reads the LAST candidate as the refspec, so the push to a protected ref is not governed. The reviewer measured ALLOW through hooks/hook-entry.js guard.js with a scrubbed environment while a stub git received push origin main; the literal patterns in hooks/guard.ts do not catch it because the tool and the verb are never adjacent in the text. The same mechanism lets a nested body take its ref from a positional parameter: in the model a double-quoted positional reference classifies as a canonical literal value, and that spelling is held today only by the literal pattern in hooks/guard.ts. Not RES-01: no variable is assigned and every value is literal on the line. The round-3 build also allowed it. Reviewed, NOT independently re-run by the verifier (33-VERIFICATION.md, aba4f1d3). Fix direction named by the review: a double-quoted run containing an unescaped dollar is an expansion, classify it opaque in classifyWords; for the top-level segment refuse on the name (the CR-01 fix); add permuted and trailing-argument variants of R4-11 and R4-12 as deny rows. Coupled with D-33-R4-06 (the guard redesign, row 269). PRIORITY: FIRST in the next phase, together with CR-01. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row).",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-25T09:08:13.644Z",
    "resolved_at": "2026-09-28T11:12:21.780Z",
    "milestone": "v2.1"
  },
  {
    "id": 303,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/context-io.ts",
    "line": 1926,
    "description": "33-close round-4 review (33-REVIEW.md, commit f20f1af5) WR-01, accepted OPEN at the phase close (D-33-R4-08): the idempotent path of appendNote and admitAndAppend (:1926-1949, :6325-6358) appends a second GOV-02 ledger event for a note already on disk. Identical bytes fall through to admit() (or appendAuditLedger on the gated branch) under audit_retention retained, then writeNoteFile returns without writing, so a second ledger line is keyed by the same id; appendNote takes a caller precomputedId, so a re-run reaches it directly. promoteAdmitted guards the same case with ledgerRecordsId (D-19 (4)), so the sibling routes disagree about duplicates: the one-arm-fixed shape. Fix direction: return the id without admit() or the ledger append when the destination already holds the same text, or apply the ledgerRecordsId look; pin it with a test that re-appends the same precomputedId under retained and asserts one ledger line. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-25T09:08:13.731Z",
    "resolved_at": "2026-09-28T12:01:46.362Z",
    "milestone": "v2.1"
  },
  {
    "id": 304,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/context-io.ts",
    "line": 1916,
    "description": "33-close round-4 review (33-REVIEW.md, commit f20f1af5) WR-02, accepted OPEN at the phase close (D-33-R4-08): the pre-ledger occupancy check plan 33-38 added is check-then-act, not true by construction as the comments at :1916-1929, :3464-3491 and :6310-6326 claim. decideNoteDestination reads the destination, the ledger is appended, and writeNoteFile decides again; an occupant created in between (a concurrent writer, and v2.0 runs parallel agents on Claude Code) still leaves the over-record 33-38 set out to remove. Fix direction: reword the claim to name the race window, or publish with an exclusive create and append the ledger only once the destination is decided; if the ledger-first ordering of 31-21 is kept, document the race as the accepted residual. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-25T09:08:13.824Z",
    "resolved_at": "2026-09-28T12:01:46.456Z",
    "milestone": "v2.1"
  },
  {
    "id": 305,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/capture-live.ts",
    "line": 1112,
    "description": "33-close round-4 review (33-REVIEW.md, commit f20f1af5) WR-03 (NOT the round-3 WR-03 on row 280), accepted OPEN at the phase close (D-33-R4-08): the 33-39 parity docblock (WRITE_SHAPED_COMMAND_WORDS, :1112-1125, :1182-1186, :1285-1289) claims adding a word can only widen the parity input and never produce a false pass, and that removing reads cannot make a false pass reachable. compareLivePaths compares the A count to the B count for EQUALITY, so changing the counted set in either direction can turn an unequal pair equal. 33-39 now drops real write routes the old union counted: a written non-script file later run by an interpreter; Windows script extensions (.ps1, .cmd, .bat); versioned interpreter names (WRITE_WORD_RE needs a boundary right after the word); writers outside the list (sponge, curl -o, wget -O). A route one path took and the other did not can be invisible to both counts, and parity then reads pass. Fix direction: state the real property (an approximation; over-count and under-count can both mask a difference), extend SCRIPT_EXTENSIONS with .ps1, .psm1, .cmd and .bat, and admit a version suffix after an interpreter name. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-25T09:08:13.917Z",
    "resolved_at": "2026-09-28T12:38:29.734Z",
    "milestone": "v2.1"
  },
  {
    "id": 306,
    "kind": "deviation",
    "phase": "33",
    "file": "hooks/guard.test.ts",
    "line": 2382,
    "description": "33-close round-4 review (33-REVIEW.md, commit f20f1af5) WR-04, accepted OPEN at the phase close (D-33-R4-08): the allow-control assertions in the spawn harness pass on a crash or a timeout. runAll (:2382-2407) resolves with whatever stdout arrived; after a SIGKILL on timeout, or a child that throws before writing, it resolves with an empty string, and the allow controls (:2536-2538, :2593-2594) assert only that no permissionDecision appears, which an empty stdout satisfies. So a guard that crashes on those inputs still passes the allows half; the exit status is never recorded. Deny assertions are unaffected. Fix direction: resolve with stdout, exit code and signal, and for allow controls also assert code 0 and signal null. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row).",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-25T09:08:14.007Z",
    "resolved_at": "2026-09-28T11:12:21.867Z",
    "milestone": "v2.1"
  },
  {
    "id": 307,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/context-io.ts",
    "line": 1926,
    "description": "33-close round-4 review (33-REVIEW.md, commit f20f1af5) IN-01, accepted OPEN at the phase close (D-33-R4-08): the pre-check appendNote now runs (decideNoteDestination, :1926) raises errors spelled context-io.writeNoteFile (messages at :1501-1566) before admit() and outside appendNote's own wrapping, so the message names a function that was not called; admitAndAppend does wrap them, so the siblings are inconsistent. Fix direction: wrap the pre-check in appendNote's own refusal framing, or drop the function prefix from the shared messages. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-25T09:08:14.096Z",
    "resolved_at": "2026-09-28T12:01:46.552Z",
    "milestone": "v2.1"
  },
  {
    "id": 308,
    "kind": "deviation",
    "phase": "33",
    "file": "scripts/checkpoints.ts",
    "line": 1880,
    "description": "33-close round-4 review (33-REVIEW.md, commit f20f1af5) IN-02, accepted OPEN at the phase close (D-33-R4-08): under xargs an adjacent benign word decides (:1880-1891), and several benign words LAUNCH other commands whose arguments then come from stdin (npm, yarn and pnpm exec; git submodule foreach; git bisect run; git rebase -x). Reachable today only when the stdin text is invisible on the line, which is the ledgered formatter-assembles-and-pipes class; the docblock at :1596-1631 does not name it. Fix direction: remove launcher-shaped words from the adjacency exemption under a stdin feed, or add the class to the failClosedCheckpoints residual list. Handle with the CR-01/CR-02 guard work (D-33-R4-06). Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row).",
    "status": "waived",
    "reason": "dissolved — guard retired (D-17), 1b240a14",
    "recorded_at": "2026-09-25T09:08:14.184Z",
    "resolved_at": "2026-09-28T11:12:21.954Z",
    "milestone": "v2.1"
  },
  {
    "id": 309,
    "kind": "deviation",
    "phase": "33",
    "file": "CLAUDE.md",
    "line": 89,
    "description": "33-close owed follow-up recorded by human decision D-33-R4-04 (2026-09-25): CLAUDE.md states that subagents cannot spawn subagents (no nesting), but on Claude Code 2.1.281 the round-4 capture shows a subagent spawning subagents: the coordinator adapter spawned as a subagent (A:80) spawned grugops-brownfield-mapper (A:313) and grugops-architect-design (A:711), each with own-session evidence (33-R4-DIAGNOSIS.md section 1). Whether the platform GUARANTEES nesting is UNKNOWN - verify. CLAUDE.md was deliberately NOT edited at the Phase 33 close. The correction is owed once the platform behaviour is verified from a primary source, and the kit texts that rely on the no-nesting premise (the Orchestrator-as-main-thread design) are re-checked with it. Owner: the next phase (a new inserted phase is recommended to carry Phase 33 open items; Phase 34 is not re-scoped by this row).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-25T09:08:14.273Z",
    "resolved_at": "2026-09-28T12:45:29.999Z",
    "milestone": "v2.1"
  },
  {
    "id": 310,
    "kind": "deviation",
    "phase": "33.1",
    "file": "install/install.ts",
    "line": 155,
    "description": "33-R5-DIAGNOSIS section 1.2 and section 5 decision 1 (human), recorded by plan 33.1-16: on an installed kit, role agents have no granted write route into the shared context. The copy-mode install ships only agent-factory/ into the kit home (install/install.ts:155, KIT_ROOT), so scripts/claim.js (WF17 claimTask) and scripts/context-io.js (WF16, the only sanctioned writer) are absent; the role adapters do not list propose_note (.claude/agents/grugops-brownfield-mapper.md:4, grugops-security-nfr.md:4); a plain Write is forbidden by WF16. Round-5 capture (33.1-15, b35d4aed) CAP-03 side (b) failed on both paths for this reason (A:185 to A:190, B:169 to B:174 'No files found'). Class KIT. Options (ship scripts/ with their import closure into the kit home; grant propose_note to role adapters; point WF16/WF17 at CLAUDE_PLUGIN_ROOT/scripts) each change an installer or adapter contract, so none is chosen here. Owner: the human, then a new plan and a new go (D-12).",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-28T16:53:49.224Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 311,
    "kind": "deviation",
    "phase": "33.1",
    "file": "agent-factory/workflows/17-task-claim.md",
    "line": 26,
    "description": "33-R5-DIAGNOSIS section 1.2 and section 5 decision 2 (human), recorded by plan 33.1-16: the capture grant and the WF17 claim protocol do not fit together. WF17 claims by an atomic mkdir (agent-factory/workflows/17-task-claim.md:26); the round-5 capture pins --permission-mode default with the grant Bash(node *) (scripts/capture-live.ts:333, :1848, D-33-R4-05), under which mkdir and the ls/test/find discovery commands need approval that -p mode cannot give (A:476, A:491, A:552; A:84, A:365, B:29). Round 4 reached the plugin-cache scripts only under permissionMode auto (R4-A:173, R4-A:213). A node-driven claim (node <kit>/scripts/claim.js) would fit inside the grant only if the script ships (the KIT row above). Class SUITE. Owner: the human, then a new plan and a new go (D-12).",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-28T16:54:01.485Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 312,
    "kind": "unrun-verify",
    "phase": "33.1",
    "file": "scripts/capture-live.ts",
    "line": 1848,
    "description": "33-R5-DIAGNOSIS section 1.3 and section 5 decision 3 (human), recorded by plan 33.1-16: on round-5 path B (--agent grugops-orchestrator) every Bash call by a role agent was denied with decision_reason_type asyncAgent, 'Permission prompts are not available in this context' (B:384, B:451), though the Agent calls at B:358 and B:386 do not set run_in_background; B carries system/background_tasks_changed frames from B:363. Whether --agent makes the coordinator's spawns asynchronous is UNKNOWN - verify. On this evidence a path-B role agent cannot run even the granted Bash(node *), so a path-B pass needs a non-Bash write route (the propose_note option of the KIT row) or a measured answer on how --agent spawns behave. Class platform. Owner: the human, then a new plan and a new go (D-12).",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-28T16:54:01.583Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 313,
    "kind": "deviation",
    "phase": "33.1",
    "file": "install/uninstall.ts",
    "line": null,
    "description": "33.1-30: with no install marker at all, uninstall leaves every kit file (a byte-identical kit copy included), where the plan's no-marker bullet removed a byte-identical skill; brief DC-2 (never-installed target changes by zero bytes) and plan 28's AGENTS.md/runnables rule",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-30T02:42:44.400Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 314,
    "kind": "deviation",
    "phase": "33.1",
    "file": "install/install.ts",
    "line": null,
    "description": "Round-2 red-team item 14 (plan 33.1-32): a re-install (copyKit(false)) moves the shared kit home ~/.grugops/agent-factory aside and removes it, so a user's edit there is overwritten with no diff and no backup; only --update (copyKit(true)) keeps a differing kit home. Human decision 2026-09-30, recorded in 33.1 D-31: accepted for now; a backup of kit-home edits is deferred (deferred-items.md row 'Item 14').",
    "status": "waived",
    "reason": "Accepted by the named human on 2026-09-30 (recorded in 33.1 D-31): overwriting the shared kit home on re-install is kept for now; kit-home backup deferred.",
    "recorded_at": "2026-10-01T19:12:38.633Z",
    "resolved_at": "2026-10-01T19:12:43.663Z",
    "milestone": "v2.1"
  },
  {
    "id": 315,
    "kind": "unrun-verify",
    "phase": "33.1",
    "file": "install/installer-marker-retention.test.ts",
    "line": null,
    "description": "33.1-39 and 33.1-40 (gap round 3): four chmod-based cases skip on win32 (and as root), where a mode does not stop a removal, read or write, and the skip reason is printed. installer-marker-retention.test.ts: the verifier's WR-02 reproduction (chmod 555 .claude/agents, then re-run), the read-only kept marker, and the chmod-only created Gemini file; installer-prune.test.ts: a record that cannot be rewritten after the removals. The marker-kept-after-a-failed-removal path and the failed-ledger-rewrite verify are therefore unobserved on windows-latest. Remedy: make the removal or the rewrite fail by a Windows-native means (an open handle or an ACL deny) in those cases.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-05T13:54:17.804Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 316,
    "kind": "unmet-truth",
    "phase": "34",
    "file": "install/uninstall-removal.test.ts",
    "line": null,
    "description": "HOST-02 not met: CI run 37521787426 (head dc2c7581) windows-latest red with 5 tests this phase added or changed - uninstall-removal never-installed blocks/settings/dirs case real+DRY_RUN (Pi plant added by d6c2e96a; failure 'no left line for the empty .claude/agents'), installer-user-edit .pi/prompts/grugops.md row, record-truth L1 .pi/prompts/grugops.md chmod row, installer-dry-run 'subset: flow 10s tree' (red pre-phase with same assertion). Per-file classification in 34-VALIDATION.md 'Windows-latest measurement'. Not fixed in 34-10 (plan prohibition); gap closure decides. Gap round 1 measured (34-18): CI run 37733716975, head 9de784e8, windows-latest failure with Test Files 4 failed and Tests 7 failed; the five tests named above are green there, but two tests 34-13 changed are red (ledger.test.ts link records, row 319), so HOST-02 is still not met and this row stays open.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-10-07T10:39:03.155Z",
    "resolved_at": "2026-12-22T15:43:52.904Z",
    "milestone": "v2.1"
  },
  {
    "id": 317,
    "kind": "unmet-truth",
    "phase": "33.1",
    "file": "install/ledger.test.ts",
    "line": null,
    "description": "windows-latest red on the 33.1 installer suites, never recorded: run 36716255097 (head 3fd78e60, 2026-09-30) windows red 67 tests/9 files; run 37521787426 (head dc2c7581) red 144 tests/13 files, 139 of them not added or changed by phase 34 (60 carried by name from 36716255097; the rest added or made red by 33.1 gap round 3, plans 33.1-36..40, first measured on windows here). Printed message families: marker/kit-home path in two spellings (backslash-separated vs forward-slash C:/Users) and file modes (expected 438 to be 502). Cause UNKNOWN - verify. Per-file list in 34-VALIDATION.md. Gap round 1 measured (34-18): CI run 37733716975, head 9de784e8, windows-latest red 7 tests in 4 files; 132 of this row's 139 earlier reds are green there (the marker-binding B2 remedy case by its two successor cases), and still red are the five other-family tests (bodies unchanged since 45766c2d) and the two ledger.test.ts link-record tests (new cause, row 319), so this row stays open.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-10-07T10:39:03.238Z",
    "resolved_at": "2026-12-22T15:43:53.022Z",
    "milestone": "v2.1"
  },
  {
    "id": 318,
    "kind": "unrun-verify",
    "phase": "34",
    "file": "install/installer-prune.test.ts",
    "line": null,
    "description": "34-13 (WIN-2, D-19): the two IN-03 cases (an edited kit file at 0600 / 0664 is backed up keeping those bits) are gated on the measured host capability 'POSIX permission bits beyond read-only' and skip with a printed reason where it is absent (windows-latest), so a backup's 0600/0664 bits are unobserved there; the read-only bit of a backup is not covered by a Windows run either. Remedy: a Windows case on the read-only attribute once the replacement step's behaviour on a read-only edited kit file is measured.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-07T20:15:02.219Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 319,
    "kind": "unmet-truth",
    "phase": "34",
    "file": "install/ledger.test.ts",
    "line": 454,
    "description": "New cause in CI run 37733716975 (head 9de784e8, gap round 1 of phase 34): windows-latest red in two tests that 34-13 changed - ledger.test.ts 'treeRecord gives a file its file record, a link its link record, ...' (:454) and 'backupContentRecord: a file's bytes and mode, a tree, a link; ...' (:638), printed 'expected link:D:\\some\\where to be link:/some/where'. Each was a WIN-2 red in run 37521787426; 34-13's stored-mode fix let the earlier assertion pass and this masked one now runs. The fixture links to the rooted target /some/where; on Windows, Node's symlink stores a rooted target resolved against the cwd drive (the leg runs on D:), so readlink returns D:\\some\\where. Not in the family rule (WIN-1 recorded/printed, WIN-2, other); the 34-12 masked-assertion audit covered WIN-1 reds only. Whether any product link record (install.ts linkRecord(src) at :2482/:3718 against readlink in user-file.ts :454/:536) is re-spelled the same way on Windows is UNKNOWN - verify: the link cases of uninstall-removal.test.ts skip on win32. Blocks HOST-02. Not fixed in 34-18 (plan prohibition); gap round 2 decides. Gap round 2 (34-23, D-21): the two fixtures (and the treeRecord walk fixture) now link to absolute targets built with join under the test's scratch directory and expect linkRecord of that same value, with no platform branch, and census rule (t6) refuses a rooted drive-less literal link target in any installer test; predicted green on windows-latest, not measured (D-21: the human pushes and measures later). isOwnLink now compares through the one spelling, sameRecordedPath (34-21). The Windows readback of a product link is still UNKNOWN - verify (the product link cases skip on win32). The row stays open until the human's run.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-10-08T06:40:54.249Z",
    "resolved_at": "2026-12-22T15:43:53.148Z",
    "milestone": "v2.1"
  },
  {
    "id": 320,
    "kind": "skipped-test",
    "phase": "34",
    "file": "install/canonical-path.test.ts",
    "line": 268,
    "description": "Plan 34-21 isOwnLink host cases (true for the own link, true under path.win32 in backslash spelling, false for another directory and for a relative target) skip with a printed SKIPPED line where the host cannot make a link (stageSymlinkOrSkip, EPERM/EACCES); the rule stays pinned by the pure sameRecordedPath table under both flavors. Whether these cases run or skip on windows-latest is UNKNOWN - verify (no human-pushed run measured this plan, WIN-3).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-10-09T10:30:34.211Z",
    "resolved_at": "2026-12-22T15:43:53.287Z",
    "milestone": "v2.1"
  },
  {
    "id": 321,
    "kind": "unrun-verify",
    "phase": "34",
    "file": "install/record-truth.test.ts",
    "line": null,
    "description": "34-22 (WR-10, D-23): the two L1 pointer-file writable-mode rows of install/record-truth.test.ts (CLAUDE.md, .github/copilot-instructions.md; the other-read bit toggled, owner write kept) are gated on the measured host capability 'POSIX permission bits beyond read-only' and skip with a printed SKIPPED line where it is absent (windows-latest), so uninstall's pointer-file mode comparison (removeOwnedEmptyFile, recordMatches with the pre-removal mode) is not reached end to end on Windows. The read-only L1 rows still run there, and the direct modeMatches / recordMatches case still runs there. A Windows case needs a writable mode change Windows stores, which is UNKNOWN - verify. No human-pushed run measured this plan (WIN-3).",
    "status": "waived",
    "reason": "Phase 50 (plan 50-16): no longer applies as an open cause. Diagnosed in phase 50 as W50-T246 (platform): Windows keeps only the read-only attribute of a file, so the measured capability 'POSIX permission bits beyond read-only' is absent and no writable mode change can be stored; the cases are reported skipped by name in ci run 51307278980 on main (head 8a4681f5; test (windows-latest) job 158497065200).",
    "recorded_at": "2026-10-09T10:39:08.545Z",
    "resolved_at": "2026-12-23T13:08:21.331Z",
    "milestone": "v2.1"
  },
  {
    "id": 322,
    "kind": "skipped-test",
    "phase": "34.1",
    "file": "install/install.test.ts",
    "line": 10841,
    "description": "34.1-12 (D-02): the six 'agent picker at a terminal' cases need script(1) for a pseudo-terminal (BSD or util-linux form, probed); where neither runs (expected on windows-latest) they skip with the printed reason 'script(1) is not available to give the installer a terminal'. The pure key class (install/agent-picker.test.ts) runs everywhere; raw-mode behaviour on Windows is UNKNOWN - verify.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-12T03:22:36.081Z",
    "resolved_at": null,
    "milestone": "v2.1"
  },
  {
    "id": 323,
    "kind": "unrun-verify",
    "phase": "41",
    "file": "docs/audit/29-style-dispositions/41-04.md",
    "line": null,
    "description": "Plan 41-04 Task 3 human-check not run: eight frozen rows for Workflow 17 Stop conditions stay pending until a named human reads them against the diff",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-05T00:53:21.793Z",
    "resolved_at": null,
    "milestone": "v3.0"
  },
  {
    "id": 324,
    "kind": "unrun-verify",
    "phase": "41",
    "file": "docs/audit/29-style-dispositions/41-06.md",
    "line": null,
    "description": "Plan 41-06 human-check not run: five rows stay pending a named human read",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-05T03:30:24.420Z",
    "resolved_at": null,
    "milestone": "v3.0"
  },
  {
    "id": 325,
    "kind": "unrun-verify",
    "phase": "41",
    "file": "docs/audit/41-residuals.md",
    "line": null,
    "description": "Plan 41-06 human-check not run: R-41-01 awaits a human read",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-05T03:30:24.508Z",
    "resolved_at": null,
    "milestone": "v3.0"
  },
  {
    "id": 326,
    "kind": "deviation",
    "phase": "41",
    "file": "agent-factory/roles/orchestrator.md",
    "line": null,
    "description": "orchestrator.md ends at 6,176 B, not the planned 6,087 B, to keep the validator's protocol reference",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-05T03:30:24.589Z",
    "resolved_at": null,
    "milestone": "v3.0"
  },
  {
    "id": 327,
    "kind": "unmet-truth",
    "phase": "41",
    "file": "scripts/context-io.ts",
    "line": null,
    "description": "READ-1 Group B: 12 rows in scripts/runnable-ref/note-read-sites.test.ts end noted after a failed read, because the embedded root ladder takes the failed read as absence; assigned to a new gap plan, not yet written",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-05T12:56:13.903Z",
    "resolved_at": "2026-11-05T18:57:28.801Z",
    "milestone": "v3.0"
  },
  {
    "id": 328,
    "kind": "unmet-truth",
    "phase": "41",
    "file": "scripts/runnable-ref/note-read-sites.test.ts",
    "line": null,
    "description": "12 Group B READ-1 rows stay red by the human ruling of 2026-11-05; a new gap plan owns them, so the 41-11 full-suite truth is not met",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-05T14:50:25.305Z",
    "resolved_at": "2026-11-05T18:57:28.889Z",
    "milestone": "v3.0"
  },
  {
    "id": 329,
    "kind": "unrun-verify",
    "phase": "41",
    "file": ".planning/phases/41-orchestrator-flow-guidance/41-11-PLAN.md",
    "line": null,
    "description": "Live Claude Code run of spawn, publish and done, the evidence CR-01 requires, awaits a named human",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-05T14:50:25.416Z",
    "resolved_at": null,
    "milestone": "v3.0"
  },
  {
    "id": 330,
    "kind": "deviation",
    "phase": "41",
    "file": "docs/audit/41-residuals.md",
    "line": null,
    "description": "The plan's R-41-06 sentence on a refused high-severity finding was not written, because it is false under a lost dial; R-41-07 names the open dial loss, not accepted",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-05T14:50:25.486Z",
    "resolved_at": null,
    "milestone": "v3.0"
  },
  {
    "id": 331,
    "kind": "unrun-verify",
    "phase": "41",
    "file": "docs/audit/41-residuals.md",
    "line": null,
    "description": "Plan 41-16 Task 2 human check: a named human owes the read of R-41-09 against D-37",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-06T21:23:15.985Z",
    "resolved_at": null,
    "milestone": "v3.0"
  },
  {
    "id": 332,
    "kind": "unrun-verify",
    "phase": "41",
    "file": "docs/audit/29-style-dispositions/41-16.md",
    "line": null,
    "description": "Plan 41-16 Task 1: the row for the sentence Olger directed stays pending a read against the diff",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-06T21:23:16.074Z",
    "resolved_at": null,
    "milestone": "v3.0"
  },
  {
    "id": 333,
    "kind": "unmet-truth",
    "phase": "43.1",
    "file": "install/install.test.ts",
    "line": 7040,
    "description": "`--migrate: on a pre-v3 layout the held old-name runnable is removed and the next ledger drops its record`: windows-latest is red in CI run 44537330283 (head 793d0371, job 135606116888, step `Vitest (e2e lane excluded)`). Printed: `expected 3 to be +0` at install/install.test.ts:7046 (the install exit status); the run's output has one `verify` line, `state migrate (trace render): the kit-source trace renderer ...\\scripts\\runnable-ref\\trace-render.js exited 2 ... the path C:\\Users\\RUNNER~1\\AppData\\Local\\Temp\\grugops-hfW9h8/memory-bank/plans/traceability.md is not below the repository root`, and a `removed tools/grugops/test-skip-integrity.js` line. New in phase 43.1: the title is absent at run 44074559757's head (93a344c0, 2026-11-17); commit 733456ff (plan 43.1-02) added it. Cause UNKNOWN - verify: not diagnosed; the windows job is out of scope for phase 43.1 (ROADMAP criterion 1).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-20T08:05:51.044Z",
    "resolved_at": "2026-12-22T15:43:53.431Z",
    "milestone": "v3.0"
  },
  {
    "id": 334,
    "kind": "unmet-truth",
    "phase": "43.1",
    "file": "install/installer-kit-home.test.ts",
    "line": 273,
    "description": "`pathNodes on a real scratch directory: every existing component carries its dev:ino, the missing tail its name only`: windows-latest is red in CI run 44537330283 (head 793d0371, job 135606116888, step `Vitest (e2e lane excluded)`). Printed: `AssertionError: expected 8 to be 9` at install/installer-kit-home.test.ts:282 (the count of existing path components). New in phase 43.1: the title is absent at run 44074559757's head (93a344c0, 2026-11-17); commit 8d9c198c (plan 43.1-06) added it. Cause UNKNOWN - verify: not diagnosed; the windows job is out of scope for phase 43.1 (ROADMAP criterion 1).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-20T08:05:51.146Z",
    "resolved_at": "2026-12-22T15:43:53.548Z",
    "milestone": "v3.0"
  },
  {
    "id": 335,
    "kind": "unmet-truth",
    "phase": "43.1",
    "file": "install/install.test.ts",
    "line": 6909,
    "description": "`tools/grugops/package.json: on a host whose package.json has no type field, no program prints MODULE_TYPELESS_PACKAGE_JSON while the file is there, and the measured premise programs do without it`: windows-latest is red in CI run 44537330283 (head 793d0371, job 135606116888, step `Vitest (e2e lane excluded)`). Printed: `AssertionError: tools/grugops/state-check.js Error: the trace file C:\\Users\\RUNNER~1\\AppData\\Local\\Temp\\grugops-X5mC6d/memory-bank/plans/traceability.md is not below the repository root, so it was not read. The state check did not run.: expected 2 to be +0` at install/install.test.ts:6912. UAT test 1 and plan 43.1-12 called this a phase 43.1 regression on windows; the CI logs do not support that. Phase 43.1 commit 65495441 (plan 43.1-02) renamed the test from `... and each does without it`, and under that earlier title it was already red on windows-latest in run 44074559757 (head 93a344c0, 2026-11-17, job 134009145943) with the same printed message (`the trace file ... is not below the repository root ... expected 2 to be +0`, at :6897). So it is newly red by name only, not a phase 43.1 regression on windows. Five commits in 93a344c0..793d0371 changed the file (four from plan 43.1-02, one from plan 43-06). On ubuntu-latest it was red in run 44074559757 and passes in run 44537330283 (the phase 43.1 criterion-1 case). Cause UNKNOWN - verify: not diagnosed; the windows job is out of scope for phase 43.1 (ROADMAP criterion 1).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-20T08:05:51.253Z",
    "resolved_at": "2026-12-22T15:43:53.680Z",
    "milestone": "v3.0"
  },
  {
    "id": 336,
    "kind": "unmet-truth",
    "phase": "43.1",
    "file": "scripts/claim.test.ts",
    "line": 707,
    "description": "`an unsafe name shows through cell(), and nothing under it is read`: windows-latest is red in CI run 44537330283 (head 793d0371, job 135606116888, step `Vitest (e2e lane excluded)`). Printed: `Error: EINVAL: invalid argument, mkdir` of a directory under `claimed` whose name is `a`, a pipe character and `b c`, at scripts/claim.test.ts:709 (the test's own setup). Not newly red: UAT test 1 listed it as green on 2026-11-17, but it is also red on windows-latest in run 44074559757 (head 93a344c0, job 134009145943) under the same title with the same EINVAL mkdir message, and no commit in 93a344c0..793d0371 changed scripts/claim.test.ts. Cause UNKNOWN - verify: not diagnosed; the windows job is out of scope for phase 43.1 (ROADMAP criterion 1).",
    "status": "waived",
    "reason": "Phase 50 (plan 50-12): no longer applies as an open cause. Diagnosed in phase 50 as W50-T031 and W50-T192 (platform): Windows refuses the pipe character in a file name, so the case's own fixture cannot be made there, and no Windows name can hold the other characters cell() escapes. The case skips on win32 at its site with W50-T192; in ci run 51058299991 on main (head a0718dc7) it is reported skipped by name on windows-latest and passed on ubuntu-latest.",
    "recorded_at": "2026-11-20T08:05:51.340Z",
    "resolved_at": "2026-12-22T15:44:13.733Z",
    "milestone": "v3.0"
  },
  {
    "id": 337,
    "kind": "unmet-truth",
    "phase": "43.1",
    "file": "scripts/check-role-rules.test.ts",
    "line": 785,
    "description": "`end to end on a shared clone: the merge-ban deletion turns check-diff-disposition red through the stand-in`: windows-latest is red in CI run 44537330283 (head 793d0371, job 135606116888, step `Vitest (e2e lane excluded)`). Printed: `Error: Test timed out in 120000ms.` at scripts/check-role-rules.test.ts:785. Green on 2026-11-17: the title is present at run 44074559757's head (93a344c0) and is not among that run's windows-latest failures; no commit in 93a344c0..793d0371 changed scripts/check-role-rules.test.ts. Cause UNKNOWN - verify: not diagnosed; the windows job is out of scope for phase 43.1 (ROADMAP criterion 1).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-20T08:05:51.437Z",
    "resolved_at": "2026-12-22T15:43:53.813Z",
    "milestone": "v3.0"
  },
  {
    "id": 338,
    "kind": "unrun-verify",
    "phase": "49",
    "file": "install/install.test.ts",
    "line": null,
    "description": "49-24 Task 3: full suite on a clean copy not run (orchestrator rule: targeted tests only); 0 failed and >16570 tests is UNKNOWN - verify",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-19T18:44:44.566Z",
    "resolved_at": "2026-12-19T20:14:10.105Z",
    "milestone": "v3.2"
  },
  {
    "id": 339,
    "kind": "deviation",
    "phase": "50",
    "file": "scripts/board-watch-live.test.ts",
    "line": null,
    "description": "Phase 50, plan 50-20: row 274 was marked fixed too early. The mark was made on 2026-12-22 from ci run 51058299991, which was green by timing; the same EPERM came back in ci run 51183474051. The fix is commit 53c338c1 of 2026-12-23 (50-TRIAGE W50-T261): the test writes board.md through the product's atomicWrite, not a bare rename. Since the fix the DEBOUNCE case passed by name in all nine full windows-latest legs that hold it (ci runs 51307278980, 51609233501, 51620930270, 51623456037, 51624565716, 51625830619, 51626157377, 51626425986 and the closing run 51636620020 on main at bf85c80e). Green runs do not prove an intermittent fault gone; the evidence is the cause measured in windows-probe 51275851995 plus these runs. Phase 50 executor, CI evidence; not a named human's acceptance.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-24T21:01:16.993Z",
    "resolved_at": "2026-12-24T21:01:17.090Z",
    "milestone": "v3.2"
  },
  {
    "id": 340,
    "kind": "unmet-truth",
    "phase": "50",
    "file": "scripts/context-io.ts",
    "line": null,
    "description": "Phase 50, plan 50-21, W50-T269: the Windows leg of ci run 51609233501 (win/50-gaps, 2c015249) was red once in scripts/runnable-ref/note-read-sites.test.ts, because note.js refused with a false 'the working directory is above the home directory'. directoryIdentity compared folder ids as plain numbers, and a Windows file id is exact only as a bigint. Fixed in commit ed1a2ae9. Measured on windows-latest in windows-probe 51684283503: ids of real folders do round to one number (1308 pairs in 39 rounds of 200 folders); in such a pair the note.js before the fix exits 2 and the fixed one exits 1. Run 51609233501 printed no ids, so the cause of that one run is inferred. This row stays open until a ci push run on main is green on both legs. Phase 50 executor, CI evidence; not a named human's acceptance.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-24T23:19:39.695Z",
    "resolved_at": "2026-12-25T12:29:43.124Z",
    "milestone": "v3.2"
  }
]
````
