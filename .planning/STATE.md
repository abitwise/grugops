---
gsd_state_version: "1.0"
milestone: v3.2
milestone_name: Branching, safe runs and roadmap
current_phase: 51
current_phase_name: Branching model
status: verifying
stopped_at: Phase 51 fifth gap round executed (51-33 to 51-35), verification gaps_found (G-51-06 to G-51-09), T-51-175 blocks the security gate
last_updated: "2026-12-31T00:43:51.192Z"
last_activity: 2026-12-30
last_activity_desc: Phase 51 execution started
state_head: 0cbc1a702be37d708e23ad7edd61953fd628e795
progress:
  total_phases: 5
  completed_phases: 1
  total_plans: 83
  completed_plans: 83
  percent: 20
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-12-25 after Phase 50)

**Core value:** A user installs grugops on top of the coding-agent CLI they already run, types `/grugops`, and gets a disciplined delivery team — a visible board, a shared context where nothing is written until it is *verified*, and an auditable requirement→code→test→release trail — entirely as readable markdown, with a named human choosing how work lands and always confirming production deploys. The v2.0 differentiator: **"verified" means passed the §14 behavior gate**, recorded as a `verified_by` stamp the writing agent cannot forge or self-set.
**Current focus:** Phase 51 — Branching model

## Current Position

Phase: 51 (Branching model) — EXECUTING
Plan: 35 of 35
Status: Phase complete — ready for verification
Last activity: 2026-12-30 — Phase 51 execution started


## Gap-closure round 7 — PLANNED 2026-08-06, ready to execute

**The sixth spelling sits one level BELOW every predicate round 6 fixed.** `classifyDelimiter` reasons about a line and is correct. `ENUMERATION_LEGAL_CHARS` reasons about a captured enumeration and is correct. But the value they reason about is **assembled from several physical lines** by `flattenBlock`, and the two helpers that run first — `stripComment` and `startsWithReference` — reset their state at every line boundary. A YAML scalar does not. A name mangled upstream never reaches the allowlist that would have refused it.

| Plan | Wave | Closes | Requirements |
|---|---|---|---|
| `27-39` | 1 | CR-01 + WR-01 + the continuation-JOIN direction — **all three in one edit** (D-48), pinned by D-49's 90-cell fourth axis | KIT-03, SPAWN-04 |
| `27-40` | 2 | WR-02 (indentation discarded by the delimiter classifier) + IN-02 (`unquoteChecked` applied inside a `\|`/`>` block scalar) | KIT-03, SPAWN-04 |
| `27-41` | 3 | WR-03 (a truncated enumeration impersonates an unscoped grant) + IN-01 (ZWSP-only prologue reaches the keyless success arm) | KIT-03, SPAWN-04 |
| `27-42` | 4 | IN-03 + IN-04 + IN-05, with an explicit record-don't-fix disposition table giving each its reason | KIT-02, KIT-03 |

All ten round-6 items land somewhere; **nothing is deferred past this round** (D-50, the third application of the D-41/D-47 posture). Waves are strictly sequential because all four plans edit `scripts/frontmatter.*` — a genuine `files_modified` overlap, not build serialization.

**The key correction this round: the JOIN fold.** The drafted plan had deferred the continuation-JOIN direction to a separate later plan. The user ratified folding it into `27-39`, because splitting a root cause by which side a finding happened to report is precisely the incrementalism that produced six consecutive rounds of "one more spelling." D-48 now requires all three directions to close in one edit.

**Two defects no review named**, both reproduced by the planner against the committed `.js` and libyaml before planning: a JOIN bypass flattening `tools` to `"Read,` while libyaml returns the full grant, and a JOIN **name-invention** case with no comment involved at all — `Agent(alpha, ga` / `mma)` yields three names, one of them fabricated.

**Plan-checker was run on opus, not the configured sonnet**, deliberately: six consecutive green verifications have each preceded a live bypass. It returned **0 BLOCKER / 5 WARNING**. W1 was [[set-literal drift]] landing *inside* the plans written to close it — a hard-coded `1127` tracked-markdown count asserted in 21 places and promoted to a test assertion, independently verified **wrong** (`git ls-files '*.md'` gives **1131**, and gave 1131 at `bbffa95` too, so it was wrong when measured, not drifted). Fixed structurally per this phase's own rule: both sides re-measure at task start and the two **derived** numbers are compared to each other; the permanent suite control now derives its own corpus and no size literal survives in any assertion. W2 demoted the before/after value-map control to a one-shot SUMMARY transcript, since its "before" image is a build that stops existing when the edit lands. W3 deleted an executor-facing escape hatch that let a 12-cell truth table substitute for the mandatory 90-cell non-circularity assertion. W4 added the discriminating requirement that the `coverer` probe's RED transcript counts **only** at exit 0 with `ALL CHECKS PASSED` — `SPAWN_GRANT_SCAN_PARTS[].list` holds the same reference, so a naive rename reds the mirror for the wrong reason. W5 was informational.

Commits: `e7ecb0c` (plans), `ec14b4c` (D-48/D-49/D-50 ratified into CONTEXT.md), `1d91490` (W1–W4 closed). Gap source: `27-REVIEW-GAPS-6.md` — **not** `27-VERIFICATION.md`, which is the round-5 record and is stale.

**Round-5 verification (2026-08-03) returns gaps_found at 7/10.** All five round-4 findings are GENUINELY closed, each confirmed by reading the shipped code rather than the SUMMARY that claimed it: CR-01's two single-sided delimiter spellings both refuse, CR-02's installer unreadable-walk channel names the directory at exit 3, CR-03's plugin-form `skills/` tree is derived into the one scan composition, WR-01's three exit-after-report tails all set the exit code, and WR-02's grant enumeration refuses what it cannot vouch for. Suite **1068 passed / 2 skipped** across 35 files, 32 committed `.js` all fresh, every repo gate exit 0 — and green proved nothing for the fifth round running. TWO NEW BLOCKERS, both reproduced independently by the reviewer and again by the orchestrator against the committed `.js` on hermetic mirrors.

| Finding | Where | Fails |
|---------|-------|-------|
| **CR-01 — FIFTH spelling** | `scripts/frontmatter.ts:795-823` — `delimiterRefusal`'s two arms do not cover their UNION. Arm 1 needs `startsWith(payload)` at position 0; arm 2 needs a LEGAL delimiter after the leading invisible residue. A line carrying BOTH leading residue AND illegal trailing residue matches neither. Measured on a document plainly carrying `Agent(grugops-orchestrator)`: `---<ZWSP>` REFUSED, `<ZWSP>---` REFUSED, `<ZWSP>---<ZWSP>` → `{ok:true,value:{}}` — silent success, grant invisible. Each half is refused AND pinned by a shipped case; the composition is green, which falsifies 27-33's own must_have that no fifth spelling can slip between. | KIT-03, SPAWN-04 |
| **CR-02** | `scripts/kit-model.ts:187` — `PLUGIN_DEFAULT_COMPONENT_SUBPATHS = ["agents", "commands"]` is a hand-listed 2-of-9 set of the plugin-root component directories this repo's own CLAUDE.md schema lists, and `plugin.json` declares no path override, so default discovery applies to all nine. Identical plant on hermetic mirrors: `commands/` exit 1 naming the file; `outputStyles/` and `hooks/` both `ALL CHECKS PASSED` at exit 0, file never mentioned. **`hooks/` exists on the live tree today** — inside a floor whose comment claims it closes the CLASS rather than CR-03's instance. | KIT-02 |

**The structural read for round 6.** Round 5 was the round that finally got the delimiter POLARITY right — arm 1 declares the legal spelling and refuses the complement, consulting no character class, exactly as D-43 demanded. The fifth spelling is therefore not a fifth denylist; it is a COMPOSITION hole between two individually-correct arms, and the sweep that pins them is non-circular over the character alphabet but circular over the ARM STRUCTURE — all 4192 of its constructions land inside one arm or the other, so it is structurally incapable of failing on the composite. CR-02 is [[set-literal drift]] for the third time in this phase, one level up from CR-03: the fix for a hand-listed set was another hand-listed set. Reports: `27-VERIFICATION.md` (round 5) and `27-REVIEW-GAPS-5.md`.
Round 5 wave 3: **27-35 closes CR-02 — the installer as the one place a file disappears silently — and WR-01's incomplete exit-tail fix.** `NestedWalkResult` gained a fourth channel, `unreadable`, and both bare `return;` arms route through it, so a nested directory the walk cannot read is refused BY NAME at exit 3 instead of vanishing under a completion banner. Reproduced against the committed `.js` WITH its control and re-run after the rebuild: `.claude/agents/nested` at mode 000 went from `== install complete ==` at exit 0 with `nested` absent from the entire output, to `== install INCOMPLETE — 1 item(s) need verification ==` at exit 3 naming it — while the IDENTICAL tree at mode 755 exits 3 naming `nested/hidden.md` under `FLAT BY CONTRACT`, so the two arms are distinguishable rather than merely both non-zero and the **less-readable/more-confident inversion is dead**. A readable but genuinely EMPTY nested directory produces NO unreadable finding and exits 0: the channel reports a read FAILURE and never an absence. The chmod fixture is PROBED and skips with its reason printed, and that skip path was exercised in a scratch build rather than assumed reachable. WR-03 gained a **part 3** over the arm the twins actually diverged on, asserting neither side is silent BEFORE the equality and extracting the path from each side — proven to fail from EITHER side by two scratch builds against the committed `.js`. All THREE exit-after-report tails now set the exit code (`install.ts`, `uninstall.ts` line 733 of 733, the precheck line 598 of 598 after its finally, each confirmed by reading); the uninstaller's comment asserted a parity the code lacked for a whole round and now carries the pipe-discard mechanism that makes it true; the regression scan runs over FOUR paths and the precheck gets its own assertion because its call carried a variable. The residual note's hand-maintained line-number list is DELETED — all six had drifted, one in the OPPOSITE direction — and replaced by a pinned count (filtered **6**, raw **7**) plus the stable class fact; the six mid-script sites are unchanged at 112, 510, 529, 545, 572, 1382. Truncation on the two later tails stays **unreproduced** and the summary says so: the finding closed is the incomplete fix, not a measured truncation. Suite **1068 passed / 2 skipped** across 35 files; 32 committed `.js` all fresh; `tsc --noEmit`, foundation guards and coordinator-resolution-precheck all exit 0; kit intact at 17/7/7; `package.json` byte-unchanged.
Round 5 so far, wave 2: **27-34 closes CR-03 — the shipped plugin-form `skills/` tree — and the D-41 item 4 name-floor misdiagnosis.** The seven `skills/<n>/SKILL.md` files the platform loads for every `/plugin install` user are now DERIVED from `kit-model` (`listPluginSkillAdapters`, cardinality **7** two-sided) and folded into the SINGLE exported scan composition rather than a second one in the guard, so the guard's scan and the parser's false-red control widened together. Proven end-to-end against the committed `.js` on hermetic mirrors: a grant planted on `skills/plan/SKILL.md` went from `ALL CHECKS PASSED` at exit 0 to exit 1 naming the file; the unmodified mirror stays exit 0. The composition pin rose **26 → 33** with per-part SET equality on ALL FOUR parts — a scratch build swapping the standalone-skill part for the plugin members while holding the total at 33 passes the count and fails the per-part assertion, which is why a claim about only the part being added is not enough. `guard_wr05`'s PASS line now names three counts (`23 adapter bodies + 7 plugin-form skill(s) + 2 packaging templates`) and both plugin-default component dispositions (`agents/ ABSENT, commands/ ABSENT`), with the tier-announcement phrase byte-unchanged; the counts line reports four derived numbers. A new absence-or-coverage floor closes the CLASS: a granted file planted at `agents/rogue.md` reds the gate. `guard_distribution_pair` asserts the two distribution forms byte-identical modulo the `name` VALUE — 6 compared, 1 exempted by name with its reason and its bound recorded — and the normalization is a REWRITE, proven load-bearing by a scratch build implementing it as "drop the name line", which prints `ALL CHECKS PASSED` over a wrong command name while passing every other control unchanged. The name floor now tells a document with no frontmatter block apart from a block with no `name` key. Suite **1062 passed / 2 skipped** across 35 files; 32 committed `.js` all fresh; `tsc --noEmit`, foundation guards, coordinator-resolution-precheck, check-kit-refs and validate-agent-factory all exit 0; the KIT-03 verdict is unchanged at `17 == 17 == 17`, proving the plugin set did not leak into the role-corpus equality.
Round 5 wave 1: **27-33 closes CR-01's fourth spelling (the DELIMITER axis) and WR-02.** The delimiter positions now declare ONE legal spelling and refuse everything else; arm 1 consults no character class at all. Proven by transcript against the committed `.js` at both ends: every ratified row (including `----`, `--- foo`, U+FE0F, U+0301, U+0378, U+E000 — the six D-42's alphabet would still have missed) went from a SILENT no-grant to a named refusal, and a mark-prefixed rogue spawn grant planted on `.claude/skills/grugops-map/SKILL.md` in a hermetic mirror went from `ALL CHECKS PASSED` at exit 0 to exit 1 naming the file. False-red cost re-measured at **0** across all 1115 tracked markdown files. The spawn-grant scan composition moved to ONE authority (`kit-model.spawnGrantScan`), pinned two-sided at **26** plus per-part SET equality — a scratch build holding the total at 26 while dropping the skills part fails red. The negative-space sweep is proven non-circular: narrowed to D-42's own alphabet it FAILS naming U+0302, a combining mark that alphabet does not contain. Suite **1035 passed / 2 skipped** across 35 files; 32 committed `.js` all fresh; foundation guards, coordinator-resolution-precheck, check-kit-refs and validate-agent-factory all exit 0.
Prior status: Round-4 verification (2026-08-02) returns **gaps_found at 7/10**. All **eight** round-3 findings are GENUINELY closed — each re-checked by running the round-3 reproduction against the committed `.js`, not by reading the SUMMARY. **D-30 held as an allowlist** (`DQ_ESCAPE_ALLOWLIST`, `scripts/frontmatter.ts:409`, three entries, refuse-by-default; `grep -c NUMERIC_ESCAPE` = 0 — the rejected regex stayed rejected) and **D-36 landed** (`kit-model.test.ts:386` asserts `toThrow(/symlink cycle at loop\d\/agents/)`). Suite **1015 passed / 2 skipped** across 35 files, **32** committed `.js` all fresh, foundation guards exit 0 — and green proved nothing again. Three NEW blockers, every one reproduced independently twice (reviewer + orchestrator, or reviewer + verifier) against the committed artifacts.

| Finding | Where | Fails |
|---------|-------|-------|
| **CR-01 — FOURTH spelling** | `scripts/frontmatter.ts:695` — the DELIMITER axis. A 3-byte UTF-8 BOM, or a trailing NBSP after the opening `---`, routes a document plainly carrying `Agent(grugops-orchestrator)` into the keyless SUCCESS arm: `{ok:true,value:false}`, no refusal, no error. D-34 enumerated ONE bad prologue (`%directive`) and left the complement of the delimiter test a silent success — the enumerate-the-bad shape D-30 declined by name thirty lines above. | KIT-03, SPAWN-04 |
| **CR-03** | `scripts/check-foundation-guards.ts:458` — `SPAWN_GRANT_SCAN = [...ADAPTERS, ...PACKAGING_TEMPLATES]`, and `ADAPTERS` covers only `.claude/agents` + `.claude/skills`. The shipped plugin-form `skills/` tree (7 `SKILL.md`, all modified by THIS phase) is in **no** scan set. A rogue grant planted in `skills/plan/SKILL.md` yields `PASS WR-05: … no non-coordinator does` then `ALL CHECKS PASSED` exit 0. | KIT-02, SPAWN-04 |
| **CR-02** | `install/kit-source.ts:335-340,349-354` — two bare `return;` arms drop an unreadable nested directory with no name; installer prints `== install complete ==` exit 0. Control: same tree at `chmod 755` → exit 3 naming the file. Less readable = more confident. The twin at `kit-model.ts:270` throws. | KIT-02 |
| WR-01 (warning) | `install/uninstall.ts:730` still `process.exit(3)`; the D-35 flush fix reached one of three tail sites and `install.test.ts:2237` scans only install.ts/.js. Truncation itself unreproduced. | KIT-02 |
| WR-02 (warning) | `keysGrantedAgentNames` drops `c` from `Agent(a(b), c)` and splits `Agent("a,b", c)` into three wrong names — both on the `ok:true` arm, both feeding the KIT-03 set-equality. | KIT-03 |

**The structural read, which round 5 should act on rather than patch around:** three of four rounds have ended with a NEW spelling of the SAME fail-open in `frontmatter.ts`. The two fixes that HELD (D-30 escape allowlist, D-36 named throw) both work by making refusal the default for the *complement*. The delimiter test is the last place in that module where the complement is a silent success. CR-03 is the [[set-literal drift]] class, not the parser class: a shipped surface sitting outside the set that claims to cover it — which is KIT-02's exact wording.

Full report: `27-VERIFICATION.md` (round 4, 2026-08-02 — supersedes the round-3 record). Review: `27-REVIEW-GAPS-4.md`.

## Gap-closure round 5 — PLANNED 2026-08-03, ready to execute

3 plans, 3 single-plan waves: **27-33 → 27-34 → 27-35**. Plan-checker returned **VERIFICATION PASSED** at iteration 2 of a 3-iteration cap (2 blockers found and closed in iteration 1, 1 blocker found and closed in iteration 2, 3 residual warnings fixed by the orchestrator). Gates: requirements **10/10**, decision coverage **32/32**, post-planning gap analysis **42/42**, zero glued `D-NN` citations.

| Plan | Wave | Closes | Requirements |
|------|------|--------|--------------|
| 27-33 | 1 | **CR-01** delimiter region per **D-43**; **WR-02** grant-enumeration refusal; relocates the scan composition into `kit-model` as one authority | KIT-02, KIT-03, SPAWN-04 |
| 27-34 | 2 | **CR-03** plugin-form `skills/` tree derived and scanned per **D-40**; the pair rule; the plugin-default absence floor; the name-floor misdiagnosis | KIT-02, KIT-03, SPAWN-04 |
| 27-35 | 3 | **CR-02** unreadable-walk channel; **WR-01** `process.exit` tails. Wave 3 is **serialization only** (concurrent `tsc` emit would tear a committed `.js`), not a logical dependency | KIT-02 |

**The predicate was written wrong three times before any code was cut.** D-39 (orchestrator) defined the near-delimiter test as `line.trim() === "---"` and called it a derivation; `trim()` strips ECMAScript WhiteSpace but not the Unicode format class, so ZWSP — **a spelling D-39's own rationale cited** — would have survived. D-42 (planner) replaced it with `[\s\p{Cf}\p{Cc}]`; that is a wider denylist, and combining marks, unassigned, private-use, `----` and `--- foo` all survived it. **D-43** (plan-checker) is the first formulation that enumerates the LEGAL spelling and refuses the complement — the polarity all three claimed. Each catch was independently reproduced against the committed `.js` before ratification. False-red cost of the strict rule, measured: **zero** across all 33 scan surfaces and all 1115 tracked markdown files.

**Two decisions an executor must not quietly undo.** (a) **D-43's arm 1 consults no character class at all** — "begins with the payload and is not legal, full stop"; the invisible test belongs to arm 2 (leading residue) and may never decide trailing legality. Implementing arm 1 with a character class reproduces D-42 and is a defect, not a shortcut. (b) The relocated composition carries an **exact two-sided cardinality pin (26 in 27-33, 33 in 27-34) plus per-part SET equality against each lister** — not counts. Three integer comparisons pass while a decoy displaces a real adapter within a part. Set-equality between the control's corpus and the guard's scan is **documentation, not a check**: after the relocation it compares one object with itself and can never fail.

Next: verify round 5 — all 35 plans of phase 27 are executed and every round-5 plan carries a SUMMARY; phase 27 is NOT yet verified complete.
Prior activity: 2026-07-30 — 27-22 closed WR-02 and WR-04, the last two plans-worth of gap-closure round 2. The installer's three source derivations now decide file-ness and directory-ness with `statSync`, matching `kit-model.walkFilesRelative` and the way the platform resolves a symlinked adapter, so a symlinked source adapter is INSTALLED or REFUSED BY NAME instead of vanishing under `== install complete ==`. Proven RED-before/GREEN-after on both synthetic and REAL repo sources, plus four adversarial probes; a symlink CYCLE would have hung the new walk and was closed with a realpath-visited-once guard (Rule 2). `mappingDests` now derives its own cardinality from the `[` openings the author wrote and refuses an entry it cannot read, naming the file, constant and both counts — the plan's stated RED does not reproduce, the review's does, and both transcripts are recorded. All 23 plans of phase 27 are executed; phase 27 is NOT verified complete.

## Performance Metrics

**Velocity:**

- Total plans completed: 737
- Average duration: -
- Total execution time: 0 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 01 | 5 | - | - |
| 02 | 4 | - | - |
| 03 | 8 | - | - |
| 04 | 7 | - | - |
| 05 | 5 | - | - |
| 06 | 5 | - | - |
| 07 | 4 | - | - |
| 08 | 4 | - | - |
| 09 | 6 | - | - |
| 10 | 4 | - | - |
| 12 | 5 | - | - |
| 13 | 3 | - | - |
| 14 | 3 | - | - |
| 15 | 6 | - | - |
| 16 | 3 | - | - |
| 17 | 3 | - | - |
| 18 | 2 | - | - |
| 20 | 4 | - | - |
| 21 | 4 | - | - |
| 22 | 9 | - | - |
| 23 | 4 | - | - |
| 24 | 5 | - | - |
| 26 | 6 | - | - |
| 27 | 66 | - | - |
| 28 | 8 | - | - |
| 29 | 60 | - | - |
| 30 | 11 | - | - |
| 29.2 | 6 | - | - |
| 32 | 34 | - | - |
| 32.1 | 15 | - | - |
| 33 | 43 | - | - |
| 33.1 | 43 | - | - |
| 35 | 1 | - | - |
| 36 | 14 | - | - |
| 37 | 42 | - | - |
| 38 | 11 | - | - |
| 39 | 20 | - | - |
| 40 | 25 | - | - |
| 41 | 29 | - | - |
| 42 | 8 | - | - |
| 43 | 15 | - | - |
| 43.1 | 17 | - | - |
| 44 | 14 | - | - |
| 45 | 16 | - | - |
| 46 | 26 | - | - |
| 47 | 34 | - | - |
| 47.1 | 33 | - | - |
| 48 | 13 | - | - |
| 50 | 24 | - | - |

**Recent Trend:**

- Last 5 plans: -
- Trend: -

*Updated after each plan completion*
| Phase 01 P02 | 2m | 2 tasks | 2 files |
| Phase 01 P04 | 3m | 2 tasks | 3 files |
| Phase 01 P05 | 4m | 2 tasks | 2 files |
| Phase 01 P03 | 4m | 2 tasks | 1 files |
| Phase 02 P01 | 8m | 2 tasks | 11 files |
| Phase 02 P02 | 1m | 2 tasks | 5 files |
| Phase 02 P03 | 3m | 3 tasks | 11 files |
| Phase 02 P04 | 4m | 2 tasks | 9 files |
| Phase 03 P01 | 2m | 2 tasks | 2 files |
| Phase 03 P02 | 2m | 3 tasks | 3 files |
| Phase 03 P03 | 4m | 2 tasks | 2 files |
| Phase 03 P04 | 4m | 2 tasks | 2 files |
| Phase 03 P05 | 4m | 3 tasks | 3 files |
| Phase 03 P06 | 6m | 3 tasks | 3 files |
| Phase 03 P07 | 4m | 2 tasks | 2 files |
| Phase 03 P08 | 4 | 2 tasks | 1 files |
| Phase 04 P01 | 1m | 1 tasks | 1 files |
| Phase 04 P02 | 1m | 2 tasks | 2 files |
| Phase 04 P03 | 4m | 3 tasks | 3 files |
| Phase 04 P04 | 4m | 2 tasks | 2 files |
| Phase 04 P05 | 3m | 2 tasks | 2 files |
| Phase 04 P06 | 6m | 3 tasks | 3 files |
| Phase 04 P07 | 6m | 3 tasks | 2 files |
| Phase 05 P01 | 3m | 3 tasks | 4 files |
| Phase 05 P04 | 7m | 2 tasks | 3 files |
| Phase 05 P02 | 16m | 2 tasks | 10 files |
| Phase 05 P03 | 6m | 2 tasks | 9 files |
| Phase 05 P05 | 25m | 3 tasks | 5 files |
| Phase 06 P06-01 | 7m | 2 tasks | 408 files |
| Phase 06 P06-02 | 2m | 1 tasks | 5 files |
| Phase 06 P06-03 | 4m | 2 tasks | 4 files |
| Phase 06 P06-04 | 6m | 2 tasks | 3 files |
| Phase 06 P06-05 | 5m | 2 tasks | 3 files |
| Phase 07 P01 | 4m | 4 tasks | 6 files |
| Phase 07 P02 | 9m | 3 tasks | 30 files |
| Phase 07 P03 | 11m | 2 tasks | 13 files |
| Phase 07 P04 | 6m | 2 tasks | 1 files |
| Phase 08 P01 | 3m | 2 tasks | 24 files |
| Phase 08 P02 | 8m | 2 tasks | 1 files |
| Phase 08 P08-03 | 214m | 2 tasks | 3 files |
| Phase 08 P04 | 10 | 2 tasks | 2 files |
| Phase 08 P08-04 | 10 | 2 tasks | 2 files |
| Phase 09 P01 | 4m | 2 tasks | 1 files |
| Phase 09 P02 | 7m | 2 tasks | 1 files |
| Phase 09 P03 | 5m | 2 tasks | 1 files |
| Phase 09 P09-04 | 12m | 3 tasks | 2 files |
| Phase 09 P05 | 11m | 2 tasks | 2 files |
| Phase 09 P06 | 5m | 2 tasks | 2 files |
| Phase 10 P01 | 9m | 1 tasks | 1 files |
| Phase 10 P02 | 4m | 2 tasks | 3 files |
| Phase 10 P03 | 7m | 2 tasks | 4 files |
| Phase 10 P04 | 6m | 2 tasks | 2 files |
| Phase 11 P01 | 20m | 2 tasks | 7 files |
| Phase 11 P02 | 25m | 2 tasks | 8 files |
| Phase 11 P03 | 6m | 2 tasks | 4 files |
| Phase 11 P04 | 18m | 3 tasks | 2 files |
| Phase 11 P05 | 4m | 2 tasks | 4 files |
| Phase 12 P01 | 4m | 2 tasks | 2 files |
| Phase 12 P02 | 2m | 2 tasks | 2 files |
| Phase 12 P03 | 1m | 2 tasks | 2 files |
| Phase 12 P05 | 6m | 3 tasks | 3 files |
| Phase 12 P04 | 5min | 2 tasks | 2 files |
| Phase 13 P01 | 4m | 2 tasks | 4 files |
| Phase 13 P02 | 7m | 1 tasks | 1 files |
| Phase 13 P03 | 3m | 2 tasks | 2 files |
| Phase 15 P01 | 10m | 2 tasks | 9 files |
| Phase 15 P02 | 3m | 2 tasks | 4 files |
| Phase 15 P03 | 25m | 2 tasks | 5 files |
| Phase 15 P04 | 22m | 2 tasks | 11 files |
| Phase 15 P05 | 12m | 2 tasks | 8 files |
| Phase 15 P15-06 | 18m | 3 tasks | 15 files |
| Phase 16 P01 | 4m | 3 tasks | 9 files |
| Phase Phase 16 P02 P02 | 6m | 2 tasks | 4 files |
| Phase 16 P03 | 9m | 2 tasks | 3 files |
| Phase 17 P01 | 9m | 2 tasks | 3 files |
| Phase 17 P02 | 26m | 2 tasks | 6 files |
| Phase 17 P03 | 14m | 2 tasks | 4 files |
| Phase 18 P01 | 5m | 2 tasks | 6 files |
| Phase 18 P02 | 3m | 2 tasks | 4 files |
| Phase 19 P01 | 20m | 3 tasks | 6 files |
| Phase 19 P02 | 18m | 2 tasks | 4 files |
| Phase 19 P03a | 2m | 1 tasks | 1 files |
| Phase 20 P01 | 9m | 2 tasks | 5 files |
| Phase 20 P02 | 3m | 2 tasks | 3 files |
| Phase 20 P03 | 9m | 2 tasks | 4 files |
| Phase 20 P04 | 5m | 2 tasks | 4 files |
| Phase 21 P01 | 6m | 2 tasks | 3 files |
| Phase 21 P02 | 4m | 1 tasks | 1 files |
| Phase 21 P03 | 8m | 2 tasks | 23 files |
| Phase 21 P04 | 3m | 2 tasks | 3 files |
| Phase 22 P01 | 6min | 3 tasks | 7 files |
| Phase 22 P02 | 8min | 3 tasks | 24 files |
| Phase 22 P03 | 6m | 4 tasks | 3 files |
| Phase 22 P04 | 18m | 4 tasks | 7 files |
| Phase 22 P05 | 9 | 4 tasks | 6 files |
| Phase 22 P06 | 11m | 4 tasks | 6 files |
| Phase 22 P07 | 32min | 4 tasks | 6 files |
| Phase 22 P08 | 21min | 3 tasks | 4 files |
| Phase 22 P09 | 12 | 3 tasks | 4 files |
| Phase 23 P01 | 5m | 2 tasks | 10 files |
| Phase 23 P02 | ~15m | 2 tasks | 6 files |
| Phase 23 P03 | 25min | 3 tasks | 11 files |
| Phase 24 P01 | 64min | 3 tasks | 19 files |
| Phase 24 P02 | 11m | 2 tasks | 18 files |
| Phase 24 P03 | 12m | 2 tasks | 7 files |
| Phase 24 P04 | 6min | 2 tasks | 4 files |
| Phase 24 P05 | 70m | 3 tasks | 170 files |
| Phase 25 P01 | 7min | 2 tasks | 6 files |
| Phase 25 P03 | 12 | 3 tasks | 4 files |
| Phase 25 P09 | 13min | 3 tasks | 7 files |
| Phase 25 P10 | 13min | 2 tasks | 6 files |
| Phase 26 P01 | 9min | 3 tasks | 9 files |
| Phase 26 P02 | 12min | 2 tasks | 1 files |
| Phase 26 P03 | ~15min | 2 tasks | 3 files |
| Phase 26 P04 | 18min | 2 tasks | 2 files |
**Per-Plan Metrics:**

| Plan | Duration | Tasks | Files |
|------|----------|-------|-------|
| Phase 27 P01 | 22 | 3 tasks | 6 files |
| Phase 27 P02 | 25m | 3 tasks | 5 files |
| Phase 27 P03 | 17min | 3 tasks | 4 files |
| Phase 27 P04 | 14 | 3 tasks | 11 files |
| Phase 27 P05 | 35 min | 3 tasks | 3 files |
| Phase 27 P06 | 20 min | 2 tasks | 19 files |
| Phase 27 P07 | 95 min | 3 tasks | 23 files |
| Phase 27 P08 | 25m | 3 tasks | 22 files |
| Phase 27 P09 | 15m | 2 tasks | 2 files |
| Phase 27 P10 | 25m | 3 tasks | 6 files |
| Phase 27 P11 | 15m | 3 tasks | 7 files |
| Phase 27 P12 | 20m | 3 tasks | 6 files |
| Phase 27 P13 | 55m | 3 tasks | 8 files |
| Phase 27 P14 | 25m | 2 tasks | 4 files |
| Phase 27 P15 | 40m | 2 tasks | 8 files |
| Phase 27 P16 | 30m | 2 tasks | 5 files |
| Phase 27 P18 | 35 min | 2 tasks | 4 files |
| Phase 27 P19 | 35 min | 2 tasks | 3 files |
| Phase 27 P23 | 15 min | 3 tasks | 7 files |
| Phase 27 P21 | 35m | 2 tasks | 8 files |
| Phase 27 P20 | 30m | 2 tasks | 3 files |
| Phase 27 P22 | ~45m | 2 tasks | 3 files |
| Phase 27 P24 | 35m | 2 tasks | 4 files |
| Phase 27 P25 | 35 min | 2 tasks | 7 files |
| Phase 27 P26 | ~40 min | 2 tasks | 3 files |
| Phase 27 P27 | ~25 min | 2 tasks | 6 files |
| Phase 27 P28 | ~45 min | 2 tasks | 6 files |
| Phase 27 P29 | 35 min | 3 tasks | 8 files |
| Phase 27 P30 | ~30 min | 2 tasks | 5 files |
| Phase 27 P31 | 45 min | 2 tasks | 8 files |
| Phase 27 P32 | 11min | 2 tasks | 8 files |
| Phase 27 P33 | 35m | 3 tasks | 8 files |
| Phase 27 P36 | 35 | 2 tasks | 3 files |
| Phase 27 P39 | 40m | 2 tasks | 3 files |
| Phase 27 P40 | ~50 min | 2 tasks | 3 files |
| Phase 27 P41 | ~55 min | 2 tasks | 3 files |
| Phase 27 P42 | ~50 min | 3 tasks | 9 files |
| Phase 27 P43 | 1h50m | 3 tasks | 4 files |
| Phase 27 P44 | ~1h20m | 3 tasks | 1 files |
| Phase 27 P45 | ~55m | 3 tasks | 4 files |
| Phase 27 P46 | 35m | 2 tasks | 3 files |
| Phase 27 P47 | 75m | 3 tasks | 6 files |
| Phase 27 P48 | ~110 min | 3 tasks | 4 files |
| Phase 27 P49 | ~100 min | 3 tasks | 2 files |
| Phase 27 P50 | 95m | 3 tasks | 10 files |
| Phase 27 P51 | 40m | 3 tasks | 5 files |
| Phase 27 P52 | 55m | 3 tasks | 5 files |
| Phase 27 P53 | 50m | 3 tasks | 10 files |
| Phase 27 P54 | 45m | 3 tasks | 3 files |
| Phase 27 P55 | 35m | 2 tasks | 5 files |
| Phase 27 P56 | ~50 min | 2 tasks | 5 files |
| Phase 27 P57 | ~55 min | 3 tasks | 5 files |
| Phase 27 P58 | ~50 min | 2 tasks | 5 files |
| Phase 27 P59 | ~45 min | 3 tasks | 3 files |
| Phase 27 P60 | ~30 min | 3 tasks | 11 files |
| Phase 27 P61 | ~60 min | 3 tasks | 5 files |
| Phase 27 P62 | 22m | 3 tasks | 3 files |
| Phase 27 P64 | 22min | 3 tasks | 13 files |
| Phase 27 P63 | 41m | 3 tasks | 5 files |
| Phase 27 P65 | 2h10m | 3 tasks | 10 files |
| Phase 27 P66 | 38m | 2 tasks | 1 files |
| Phase 28 P01 | 55m | 3 tasks | 7 files |
| Phase 28 P02 | ~75m | 4 tasks | 6 files |
| Phase 28 P03 | ~70m | 3 tasks | 13 files |
| Phase 28 P04 | ~95m | 3 tasks | 13 files |
| Phase 28 P06 | ~75m | 2 tasks | 6 files |
| Phase 28 P05 | 19m | 3 tasks | 14 files |
| Phase 28 P07 | 35m | 3 tasks | 12 files |
| Phase 28 P08 | ~80m | 4 tasks | 6 files |
| Phase 29 P01 | 55m | 3 tasks | 12 files |
| Phase 29 P02 | 38min | 3 tasks | 16 files |
| Phase 29 P03 | 35min | 3 tasks | 15 files |
| Phase 29 P04 | 70m | 3 tasks | 12 files |
| Phase 29 P05 | 25min | 3 tasks | 17 files |
| Phase 29 P06 | 30min | 2 tasks | 18 files |
| Phase 29 P07 | 55min | 3 tasks | 9 files |
| Phase 29 P08 | 70min | 2 tasks | 7 files |
| Phase 29 P09 | 85min | 2 tasks | 8 files |
| Phase 29 P10 | 95min | 2 tasks | 7 files |
| Phase 29 P11 | 62min | 2 tasks | 9 files |
| Phase 29 P12 | 71min | 2 tasks | 10 files |
| Phase 29 P13 | 62min | 3 tasks | 3 files |
| Phase 29 P14 | 14m | 3 tasks | 4 files |
| Phase 29 P15 | 18m | 3 tasks | 3 files |
| Phase 29 P16 | 42m | 3 tasks | 4 files |
| Phase 29 P17 | 58m | 3 tasks | 3 files |
| Phase 29 P18 | 42m | 3 tasks | 6 files |
| Phase 29 P19 | 14min | 1 tasks | 1 files |
| Phase 29 P20 | 18m | 3 tasks | 7 files |
| Phase 29 P21 | 42m | 3 tasks | 6 files |
| Phase 29 P22 | 35m | 3 tasks | 4 files |
| Phase 29 P23 | 30m | 3 tasks | 4 files |
| Phase 29 P24 | 45m | 4 tasks | 5 files |
| Phase 29 P25 | 95m | 3 tasks | 5 files |
| Phase 29 P26 | 101m | 3 tasks | 2 files |
| Phase 29 P27 | 24min | 3 tasks | 4 files |
| Phase 29 P28 | 51min | 3 tasks | 6 files |
| Phase 29 P31 | 82min | 3 tasks | 3 files |
| Phase 29 P30 | 90min | 3 tasks | 5 files |
| Phase 29 P32 | 26min | 3 tasks | 4 files |
| Phase 29 P29 | 50min | 3 tasks | 3 files |
| Phase 29 P33 | 20m | 3 tasks | 3 files |
| Phase 29 P34 | 55m | 3 tasks | 6 files |
| Phase 29 P35 | 50m | 3 tasks | 12 files |
| Phase 29 P36 | 35m | 3 tasks | 3 files |
| Phase 29 P37 | 40m | 3 tasks | 3 files |
| Phase 29 P38 | 50m | 3 tasks | 6 files |
| Phase 29 P39 | 30m | 3 tasks | 2 files |
| Phase 29 P40 | 34min | 3 tasks | 9 files |
| Phase 29 P41 | 20m | 3 tasks | 3 files |
| Phase 29 P42 | 35m | 3 tasks | 4 files |
| Phase 29 P43 | 22min | 3 tasks | 7 files |
| Phase 29 P44 | 47 min | 3 tasks | 5 files |
| Phase 29 P45 | 15min | 3 tasks | 7 files |
| Phase 29 P46 | 7min | 3 tasks | 5 files |
| Phase 29 P47 | 33min | 3 tasks | 1 files |
| Phase 29 P48 | 15m | 2 tasks | 2 files |
| Phase 29 P49 | ~50 minutes | 3 tasks | 5 files |
| Phase 29 P50 | 35m | 3 tasks | 3 files |
| Phase 29 P51 | ~40m | 3 tasks | 6 files |
| Phase 29 P52 | ~65 minutes | 3 tasks | 9 files |
| Phase 29 P53 | 118min | 3 tasks | 3 files |
| Phase 29 P54 | 25m | 3 tasks | 8 files |
| Phase 29 P55 | ~95 minutes | 3 tasks | 2 files |
| Phase 29 P56 | 38 | 2 tasks | 4 files |
| Phase 29 P57 | 15m | 2 tasks | 4 files |
| Phase 29 P58 | 32min | 3 tasks | 5 files |
| Phase 29 P59 | 26min | 3 tasks | 7 files |
| Phase 29 P60 | 2h20m | 3 tasks | 1 files |
| Phase 29.1 P01 | 26min | 3 tasks | 10 files |
| Phase 29.1 P02 | 22min | 3 tasks | 3 files |
| Phase 29.1 P03 | 17min | 2 tasks | 9 files |
| Phase 29.1 P04 | 22min | 2 tasks | 3 files |
| Phase 29.1 P05 | 42min | 3 tasks | 5 files |
| Phase 29.1 P06 | 22min | 2 tasks | 5 files |
| Phase 29.1 P07 | 47min | 3 tasks | 9 files |
| Phase 29.1 P08 | 25min | 2 tasks | 4 files |
| Phase 29.1 P09 | 48m | 3 tasks | 6 files |
| Phase 29.1 P10 | 21min | 2 tasks | 5 files |
| Phase 29.1 P11 | 30min | 3 tasks | 9 files |
| Phase 29.1 P12 | 35 min | 2 tasks | 3 files |
| Phase 29.1 P13 | 12 min | 2 tasks | 3 files |
| Phase 29.1 P14 | 24 min | 2 tasks | 3 files |
| Phase 29.1 P15 | 35 min | 3 tasks | 5 files |
| Phase 29.1 P16 | 14 min | 3 tasks | 3 files |
| Phase 29.1 P17 | 22 min | 3 tasks | 7 files |
| Phase 29.1 P18 | 22 min | 3 tasks | 3 files |
| Phase 29.1 P19 | 23 min | 3 tasks | 4 files |
| Phase 29.1 P20 | 14 min | 2 tasks | 2 files |
| Phase 29.1 P21 | 24 min | 3 tasks | 6 files |
| Phase 29.1 P22 | 45 min | 3 tasks | 5 files |
| Phase 29.1 P23 | 26 min | 3 tasks | 5 files |
| Phase 29.1 P24 | 41 min | 3 tasks | 5 files |
| Phase 29.1 P25 | 79 min | 3 tasks | 2 files |
| Phase 29.2 P01 | 24 min | 2 tasks | 6 files |
| Phase 29.2 P02 | 30 min | 3 tasks | 3 files |
| Phase 29.2 P03 | 40 min | 2 tasks | 11 files |
| Phase 29.2 P04 | 47min | 3 tasks | 3 files |
| Phase 29.2 P05 | 149 min | 3 tasks | 6 files |
| Phase 29.2 P06 | 15min | 2 tasks | 3 files |
| Phase 30 P01 | 46 min | 3 tasks | 26 files |
| Phase 30 P03 | 88 min | 3 tasks | 11 files |
| Phase 30 P02 | 47 min | 3 tasks | 15 files |
| Phase 30 P04 | 45 min | 3 tasks | 16 files |
| Phase 30 P05 | 23 min | 3 tasks | 12 files |
| Phase 30 P06 | 98 min | 3 tasks | 61 files |
| Phase 30 P07 | 105 min | 3 tasks | 17 files |
| Phase 30 P08 | 27 min | 3 tasks | 10 files |
| Phase 30 P09 | 56 min | 3 tasks | 15 files |
| Phase 30 P10 | 4 rounds | 3 tasks | 23 files |
| Phase 30 P11 | 7h 9m | 3 tasks | 74 files |
| Phase 31 P02 | 35 min | 3 tasks | 17 files |
| Phase 31 P01 | 75 min | 3 tasks | 9 files |
| Phase 31 P03 | 45 min | 2 tasks | 11 files |
| Phase 31 P04 | 38 min | 3 tasks | 4 files |
| Phase 31 P05 | 50 min | 3 tasks | 10 files |
| Phase 31 P06 | 47 min | 3 tasks | 15 files |
| Phase 31 P07 | 24 min | 2 tasks | 4 files |
| Phase 31 P08 | 40 min | 3 tasks | 1 files |
| Phase 31 P09 | 61 min | 3 tasks | 16 files |
| Phase 31 P11 | 103 min | 3 tasks | 9 files |
| Phase 31 P10 | 40 min | 3 tasks | 1 files |
| Phase 31 P12 | 26 min | 3 tasks | 3 files |
| Phase 31 P13 | 45 min | 4 tasks | 10 files |
| Phase 31 P14 | 41 min | 4 tasks | 15 files |
| Phase 31 P15 | 24 min | 3 tasks | 9 files |
| Phase 31 P16 | 56 min | 3 tasks | 9 files |
| Phase 31 P17 | 52 min | 3 tasks | 8 files |
| Phase 31 P18 | 2h 55m | 3 tasks | 13 files |
| Phase 31 P19 | 50min | 3 tasks | 9 files |
| Phase 31 P20 | 50 min | 3 tasks | 3 files |
| Phase 31 P21 | 1h20m | 3 tasks | 8 files |
| Phase 31 P22 | 2h 0m | 3 tasks | 9 files |
| Phase 31 P23 | 1h 35m | 3 tasks | 8 files |
| Phase 31 P24 | 1h10m | 3 tasks | 6 files |
| Phase 31 P25 | 47 min | 3 tasks | 5 files |
| Phase 31 P26 | ~1h20m | 3 tasks | 4 files |
| Phase 31 P27 | 3h 26m | 3 tasks | 13 files |
| Phase 31 P28 | 108 min | 4 tasks | 6 files |
| Phase 31 P29 | 78 min | 3 tasks | 12 files |
| Phase 31 P30 | 82 min | 3 tasks | 17 files |
| Phase 31 P32 | 47min | 3 tasks | 6 files |
| Phase 31 P33 | 102min | 3 tasks | 10 files |
| Phase 31 P34 | 84m | 3 tasks | 12 files |
| Phase 31 P35 | 83m | 3 tasks | 8 files |
| Phase 31 P36 | 47m | 3 tasks | 8 files |
| Phase 31 P37 | 48m | 3 tasks | 13 files |
| Phase 31 P38 | 36m | 3 tasks | 4 files |
| Phase 31 P39 | 6h 24m | 3 tasks | 8 files |
| Phase 31 P40 | 2h 5m | 3 tasks | 9 files |
| Phase 31 P41 | 1h 30m | 3 tasks | 13 files |
| Phase 31 P42 | 1h 35m | 3 tasks | 11 files |
| Phase 31 P43 | 2h 5m | 2 tasks | 11 files |
| Phase 31 P44 | 1h 25m | 3 tasks | 5 files |
| Phase 32 P01 | 50 min | 3 tasks | 16 files |
| Phase 32 P02 | 37 min | 3 tasks | 6 files |
| Phase 32 P03 | 33 min | 3 tasks | 8 files |
| Phase 32 P04 | 68 min | 3 tasks | 11 files |
| Phase 32 P05 | 35 min | 3 tasks | 27 files |
| Phase 32 P06 | 90 min | 3 tasks | 5 files |
| Phase 32 P07 | 36 min | 3 tasks | 7 files |
| Phase 32 P08 | 42 min | 3 tasks | 13 files |
| Phase 32 P09 | 38 min | 3 tasks | 13 files |
| Phase 32 P10 | 30 min | 3 tasks | 7 files |
| Phase 32 P12 | 30 min | 3 tasks | 11 files |
| Phase 32 P13 | 22 min | 2 tasks | 5 files |
| Phase 32 P11 | 26 min | 3 tasks | 3 files |
| Phase 32 P14 | 34 min | 3 tasks | 4 files |
| Phase 32 P15 | 16 min | 3 tasks | 6 files |
| Phase 32 P16 | 34 min | 3 tasks | 8 files |
| Phase 32 P17 | 47 min | 3 tasks | 8 files |
| Phase 32 P18 | 37 min | 3 tasks | 4 files |
| Phase 32 P19 | 96 min | 3 tasks | 7 files |
| Phase 32 P20 | 31 min | 3 tasks | 3 files |
| Phase 32 P21 | 33 min | 3 tasks | 5 files |
| Phase 32 P22 | 42 min | 2 tasks | 3 files |
| Phase 32 P23 | 46 min | 3 tasks | 5 files |
| Phase 32 P31 | 40 min | 3 tasks | 4 files |
| Phase 32 P32 | 63 min | 3 tasks | 3 files |
| Phase 32 P33 | 56 min | 4 tasks | 14 files |
| Phase 32 P34 | 90 min | 3 tasks | 10 files |
| Phase 32 P35 | 105 min | 3 tasks | 9 files |
| Phase 32 P36 | 55 min | 3 tasks | 4 files |
| Phase 32 P37 | 43 min | 3 tasks | 3 files |
| Phase 32 P38 | 40 min | 3 tasks | 8 files |
| Phase 32 P39 | 37 min | 3 tasks | 12 files |
| Phase 32 P40 | 39 min | 3 tasks | 1 files |
| Phase 32 P41 | 14h 6m | 3 tasks | 4 files |
| Phase 32.1 P01 | 41 min | 3 tasks | 8 files |
| Phase 32.1 P02 | 19 min | 2 tasks | 3 files |
| Phase 32.1 P03 | 25 min | 2 tasks | 3 files |
| Phase 32.1 P04 | 59 min | 3 tasks | 6 files |
| Phase 32.1 P05 | 63 min | 3 tasks | 9 files |
| Phase 32.1 P06 | 45 min | 2 tasks | 5 files |
| Phase 32.1 P07 | 44 min | 3 tasks | 8 files |
| Phase 32.1 P08 | 54 min | 3 tasks | 5 files |
| Phase 32.1 P09 | 22 min | 3 tasks | 7 files |
| Phase 32.1 P10 | 1h 14m | 3 tasks | 3 files |
| Phase 32.1 P11 | 24 min | 3 tasks | 5 files |
| Phase 32.1 P12 | 35 min | 3 tasks | 7 files |
| Phase 32.1 P13 | 30 min | 3 tasks | 8 files |
| Phase 32.1 P14 | 25 min | 3 tasks | 9 files |
| Phase 32.1 P15 | 79 min | 3 tasks | 5 files |
| Phase 33 P01 | 50 min | 3 tasks | 9 files |
| Phase 33 P02 | 30 min | 3 tasks | 2 files |
| Phase 33 P03 | 35 min | 3 tasks | 10 files |
| Phase 33 P07 | 54 min | 3 tasks | 10 files |
| Phase 33 P08 | 20 min | 3 tasks | 3 files |
| Phase 33 P04 | 27 min | 3 tasks | 8 files |
| Phase 33 P05 | 53 min | 3 tasks | 12 files |
| Phase 33 P06 | 28 min | 3 tasks | 6 files |
| Phase 33 P09 | 47min | 3 tasks | 4 files |
| Phase 33 P10 | 79 min | 3 tasks | 6 files |
| Phase 33 P11 | 12 min | 4 tasks | 6 files |
| Phase 33 P12 | 25 min | 3 tasks | 3 files |
| Phase 33 P14 | 16 min | 2 tasks | 3 files |
| Phase 33 P15 | 16 min | 3 tasks | 1 files |
| Phase 33 P17 | 24 min | 3 tasks | 3 files |
| Phase 33 P18 | 16 min | 3 tasks | 2 files |
| Phase 33 P19 | 22 min | 3 tasks | 4 files |
| Phase 33 P13 | 13 min | 2 tasks | 3 files |
| Phase 33 P16 | 35 min | 3 tasks | 5 files |
| Phase 33 P20 | 9h 2m | 3 tasks | 3 files |
| Phase 33 P21 | 1h 6m | 2 tasks | 6 files |
| Phase 33 P22 | 4 min | 1 tasks | 2 files |
| Phase 33 P23 | 9 min | 3 tasks | 4 files |
| Phase 33 P24 | 30 min | 2 tasks | 8 files |
| Phase 33 P25 | 57 min | 3 tasks | 17 files |
| Phase 33 P26 | 34 min | 2 tasks | 13 files |
| Phase 33 P27 | 42m | 2 tasks | 11 files |
| Phase 33 P28 | 55 min | 3 tasks | 23 files |
| Phase 33 P29 | 33 min | 3 tasks | 3 files |
| Phase 33 P30 | 48 min | 3 tasks | 3 files |
| Phase 33 P31 | 21h wall (Task 3 14m) | 3 tasks | 3 files |
| Phase 33 P32 | 3m | 2 tasks | 2 files |
| Phase 33 P33 | 4m | 1 tasks | 3 files |
| Phase 33 P35 | 29 min | 3 tasks | 8 files |
| Phase 33 P36 | 32 min | 3 tasks | 8 files |
| Phase 33 P37 | 13 min | 2 tasks | 3 files |
| Phase 33 P38 | 21min | 2 tasks | 5 files |
| Phase 33 P39 | 19min | 2 tasks | 4 files |
| Phase 33 P40 | ~17h wall (Task 3 30m) | 3 tasks | 3 files |
| Phase 33 P41 | 26min continuation (run 17m57s) | 4 tasks | 6 files |
| Phase 33 P42 | 2min | 1 tasks | 2 files |
| Phase 33.1 P01 | 43 min | 2 tasks | 9 files |
| Phase 33.1 P02 | 5h10m | 1 tasks | 7 files |
| Phase 33.1 P03 | 43 min | 3 tasks | 12 files |
| Phase 33.1 P04 | 41min | 3 tasks | 15 files |
| Phase 33.1 P05 | 45min | 3 tasks | 42 files |
| Phase 33.1 P06 | 25min | 3 tasks | 19 files |
| Phase 33.1 P07 | 45 min | 2 tasks | 15 files |
| Phase 33.1 P08 | 26min | 3 tasks | 19 files |
| Phase 33.1 P09 | 19min | 2 tasks | 8 files |
| Phase 33.1 P10 | 36min | 3 tasks | 11 files |
| Phase 33.1 P11 | 14min | 2 tasks | 2 files |
| Phase 33.1 P12 | 30min | 3 tasks | 7 files |
| Phase 33.1 P13 | 25 min | 3 tasks | 7 files |
| Phase 33.1 P14 | 130min | 3 tasks | 8 files |
| Phase 33.1 P15 | continuation ~14min (runner 5min01s) | 3 tasks | 6 files |
| Phase 33.1 P16 | 20 min | 3 tasks | 6 files |
| Phase 33.1 P17 | 2h52m | 3 tasks | 6 files |
| Phase 33.1 P18 | 20min | 3 tasks | 5 files |
| Phase 33.1 P19 | 20min | 2 tasks | 6 files |
| Phase 33.1 P20 | ~30 min | 3 tasks | 13 files |
| Phase 33.1 P21 | ~26 min | 3 tasks | 12 files |
| Phase 33.1 P22 | 34min | 3 tasks | 5 files |
| Phase 33.1 P23 | 48min | 2 tasks | 6 files |
| Phase 33.1 P24 | 50min | 2 tasks | 4 files |
| Phase 33.1 P25 | 51min | 3 tasks | 7 files |
| Phase 33.1 P26 | 34 min | 2 tasks | 7 files |
| Phase 33.1 P27 | 61min | 3 tasks | 14 files |
| Phase 33.1 P28 | 41min | 2 tasks | 10 files |
| Phase 33.1 P29 | 49 min | 2 tasks | 13 files |
| Phase 33.1 P30 | 48 min | 2 tasks | 10 files |
| Phase 33.1 P31 | 51 min | 2 tasks | 5 files |
| Phase 33.1 P32 | 92 min | 2 tasks | 11 files |
| Phase 33.1 P33 | 67 min | 2 tasks | 11 files |
| Phase 33.1 P34 | 49min | 3 tasks | 4 files |
| Phase 33.1 P35 | 50min | 3 tasks | 7 files |
| Phase 33.1 P36 | 62 min | 3 tasks | 26 files |
| Phase 33.1 P37 | about 2h over three sessions | 4 tasks | 19 files |
| Phase 33.1 P38 | 62 min | 3 tasks | 14 files |
| Phase 33.1 P39 | 64 min | 3 tasks | 15 files |
| Phase 33.1 P40 | 76 min | 3 tasks | 16 files |
| Phase 33.1 P41 | 98 min | 3 tasks | 27 files |
| Phase 33.1 P42 | 52 min | 3 tasks | 9 files |
| Phase 33.1 P43 | 24min | 3 tasks | 4 files |
| Phase 34 P01 | 22 min | 2 tasks | 6 files |
| Phase 34 P02 | 50 min | 2 tasks | 6 files |
| Phase 34 P03 | 26 min | 2 tasks | 10 files |
| Phase 34 P04 | 47 min | 3 tasks | 12 files |
| Phase 34 P05 | 29 min | 2 tasks | 6 files |
| Phase 34 P07 | 31 min | 3 tasks | 8 files |
| Phase 34 P06 | 31 min | 3 tasks | 14 files |
| Phase 34 P08 | 32 min | 3 tasks | 10 files |
| Phase 34 P09 | 31 min | 3 tasks | 25 files |
| Phase 34 P10 | 45min (Task 3 continuation) | 3 tasks | 7 files |
| Phase 34 P11 | 45min | 3 tasks | 12 files |
| Phase 34 P12 | 45 min | 3 tasks | 14 files |
| Phase 34 P13 | 26 min | 2 tasks | 13 files |
| Phase 34 P14 | 43min | 1 tasks | 7 files |
| Phase 34 P15 | 36min | 2 tasks | 3 files |
| Phase 34 P16 | 24 min | 2 tasks | 7 files |
| Phase 34 P17 | 23min | 2 tasks | 10 files |
| Phase 34 P18 | 7h50m | 3 tasks | 3 files |
| Phase 34 P19 | 45min | 2 tasks | 11 files |
| Phase 34 P20 | 43 min | 2 tasks | 3 files |
| Phase 34 P21 | 34 min | 2 tasks | 8 files |
| Phase 34 P22 | 32 min | 2 tasks | 5 files |
| Phase 34 P23 | 39 min | 2 tasks | 4 files |
| Phase 34 P24 | 28min | 2 tasks | 4 files |
| Phase 34 P25 | 1h 6m | 2 tasks | 5 files |
| Phase 34 P26 | 42min | 3 tasks | 6 files |
| Phase 34 P27 | 57 min | 3 tasks | 12 files |
| Phase 34 P28 | 49min | 3 tasks | 11 files |
| Phase 34 P29 | 51min | 2 tasks | 3 files |
| Phase 34 P30 | 39min | 3 tasks | 10 files |
| Phase 34 P31 | 31 min | 2 tasks | 4 files |
| Phase 34 P32 | 26min | 2 tasks | 6 files |
| Phase 34 P33 | 55min | 2 tasks | 6 files |
| Phase 34 P34 | 39min | 2 tasks | 4 files |
| Phase 34 P35 | 20 min | 2 tasks | 1 files |
| Phase 34 P36 | 41min | 3 tasks | 8 files |
| Phase 34.1 P01 | 1h 46m | 3 tasks | 30 files |
| Phase 34.1 P02 | 39 min | 2 tasks | 7 files |
| Phase 34.1 P03 | 56min | 3 tasks | 25 files |
| Phase 34.1 P04 | 39min | 3 tasks | 31 files |
| Phase 34.1 P05 | 47min | 3 tasks | 22 files |
| Phase 34.1 P06 | 45 min | 3 tasks | 15 files |
| Phase 34.1 P07 | 52min | 3 tasks | 10 files |
| Phase 34.1 P08 | 58 min | 3 tasks | 10 files |
| Phase 34.1 P09 | 61min | 3 tasks | 19 files |
| Phase 34.1 P10 | 100min | 3 tasks | 8 files |
| Phase 34.1 P11 | 45min | 3 tasks | 7 files |
| Phase 34.1 P12 | 55min | 2 tasks | 13 files |
| Phase 34.1 P13 | 38min | 3 tasks | 11 files |
| Phase 34.1 P14 | 41min | 3 tasks | 14 files |
| Phase 34.1 P15 | 75 min | 4 tasks | 14 files |
| Phase 34.1 P16 | 69min | 3 tasks | 12 files |
| Phase 34.1 P17 | 33min | 2 tasks | 20 files |
| Phase 34.1 P18 | 30min | 3 tasks | 3 files |
| Phase 34.1 P19 | 7min | 2 tasks | 5 files |
| Phase 34.1 P20 | 12min | 2 tasks | 3 files |
| Phase 34.1 P21 | 55min | 2 tasks | 6 files |
| Phase 34.1 P22 | 23 min | 2 tasks | 10 files |
| Phase 34.1 P23 | 27 min | 2 tasks | 8 files |
| Phase 34.1 P24 | 24 min | 2 tasks | 10 files |
| Phase 34.1 P25 | 26min | 1 tasks | 10 files |
| Phase 34.1 P26 | 17 min | 2 tasks | 7 files |
| Phase 34.1 P27 | 34min | 2 tasks | 5 files |
| Phase 34.1 P28 | 40min | 2 tasks | 7 files |
| Phase 34.1 P29 | 20min | 2 tasks | 6 files |
| Phase 34.1 P30 | 26min | 2 tasks | 5 files |
| Phase 34.1 P31 | 11min | 2 tasks | 13 files |
| Phase 34.1 P32 | 32 min | 3 tasks | 3 files |
| Phase 34.1 P33 | 31min | 2 tasks | 8 files |
| Phase 34.1 P34 | 13 min | 2 tasks | 4 files |
| Phase 34.1 P40 | 11min | 2 tasks | 2 files |
| Phase 34.1 P35 | 26min | 2 tasks | 7 files |
| Phase 34.1 P36 | 15min | 2 tasks | 6 files |
| Phase 34.1 P41 | 49min | 2 tasks | 12 files |
| Phase 34.1 P37 | 59min | 2 tasks | 10 files |
| Phase 34.1 P38 | 9 min | 2 tasks | 6 files |
| Phase 34.1 P39 | 33 min | 3 tasks | 3 files |
| Phase 34.1 P42 | 34 min | 2 tasks | 8 files |
| Phase 34.1 P43 | 45 min | 2 tasks | 8 files |
| Phase 34.1 P44 | 39 min | 3 tasks | 12 files |
| Phase 34.1 P45 | 33 min | 3 tasks | 10 files |
| Phase 34.1 P46 | 16 min | 3 tasks | 2 files |
| Phase 34.1 P47 | 44 min | 2 tasks | 15 files |
| Phase 34.1 P48 | 65 min | 2 tasks | 11 files |
| Phase 34.1 P49 | 13 min | 3 tasks | 6 files |
| Phase 34.1 P50 | 59 min | 3 tasks | 6 files |
| Phase 34.1 P51 | 40 min | 2 tasks | 6 files |
| Phase 34.1 P52 | 32 min | 3 tasks | 3 files |
| Phase 34.1 P53 | 7min | 2 tasks | 3 files |
| Phase 34.1 P54 | 29min | 3 tasks | 12 files |
| Phase 34.1 P55 | 15min | 3 tasks | 5 files |
| Phase 34.1 P56 | 12 min | 2 tasks | 7 files |
| Phase 34.1 P57 | 32 min | 3 tasks | 3 files |
| Phase 34.1 P58 | 39min | 3 tasks | 13 files |
| Phase 34.1 P59 | 55min | 3 tasks | 10 files |
| Phase 34.1 P60 | 40 min | 3 tasks | 5 files |
| Phase 34.1 P61 | 58min | 3 tasks | 8 files |
| Phase 34.1 P62 | 35min | 3 tasks | 4 files |
| Phase 35 P01 | 2min | 2 tasks | 2 files |
| Phase 36 P01 | 56 min | 3 tasks | 20 files |
| Phase 36 P02 | 30 min | 1 tasks | 28 files |
| Phase 36 P03 | 18 min | 2 tasks | 7 files |
| Phase 36 P04 | 13 min | 2 tasks | 5 files |
| Phase 36 P05 | 11 min | 2 tasks | 10 files |
| Phase 36 P06 | 39 min | 1 tasks | 98 files |
| Phase 36 P07 | 16 min | 2 tasks | 31 files |
| Phase 36 P08 | 13 min | 2 tasks | 217 files |
| Phase 36 P09 | 11min | 2 tasks | 9 files |
| Phase 36 P10 | 40 min | 1 tasks | 38 files |
| Phase 36 P11 | 9min | 1 tasks | 5 files |
| Phase 36 P12 | 20min | 1 tasks | 8 files |
| Phase 36 P13 | 20min | 2 tasks | 10 files |
| Phase 36 P14 | 42 min | 2 tasks | 9 files |
| Phase 37 P01 | 42 min | 3 tasks | 6 files |
| Phase 37 P02 | 28 min | 2 tasks | 9 files |
| Phase 37 P03 | 23 min | 1 tasks | 14 files |
| Phase 37 P04 | 25 min | 1 tasks | 8 files |
| Phase 37 P05 | 29 min | 2 tasks | 8 files |
| Phase 37 P06 | 29 min | 1 tasks | 15 files |
| Phase 37 P07 | 12 min | 1 tasks | 8 files |
| Phase 37 P08 | 48 min | 1 tasks | 20 files |
| Phase 37 P09 | 10 min | 1 tasks | 7 files |
| Phase 37 P10 | 25 min | 1 tasks | 9 files |
| Phase 37 P11 | 18 min | 1 tasks | 10 files |
| Phase 37 P12 | 23 min | 2 tasks | 16 files |
| Phase 37 P13 | 78 min | 2 tasks | 26 files |
| Phase 37 P14 | 25 min | 3 tasks | 10 files |
| Phase 37 P15 | 9min | 2 tasks | 8 files |
| Phase 37 P16 | 25 min | 3 tasks | 10 files |
| Phase 37 P17 | 10 min | 2 tasks | 9 files |
| Phase 37 P18 | 39min | 3 tasks | 11 files |
| Phase 37 P19 | 47min | 2 tasks | 9 files |
| Phase 37 P20 | 26 min | 2 tasks | 12 files |
| Phase 37 P21 | 30 min | 2 tasks | 17 files |
| Phase 37 P22 | 24 min | 2 tasks | 16 files |
| Phase 37 P23 | 24 min | 2 tasks | 12 files |
| Phase 37 P24 | 53 min | 2 tasks | 15 files |
| Phase 37 P25 | 33 min | 2 tasks | 5 files |
| Phase 37 P26 | 30 min | 2 tasks | 7 files |
| Phase 37 P27 | 36 min | 2 tasks | 8 files |
| Phase 37 P28 | 47 min | 2 tasks | 21 files |
| Phase 37 P29 | 30 min | 2 tasks | 8 files |
| Phase 37 P30 | 30 min | 2 tasks | 14 files |
| Phase 37 P31 | 28 min | 2 tasks | 1 files |
| Phase 37 P32 | 43min | 3 tasks | 7 files |
| Phase 37 P33 | 47min | 2 tasks | 17 files |
| Phase 37 P34 | 26min | 2 tasks | 5 files |
| Phase 37 P35 | 34min | 2 tasks | 5 files |
| Phase 37 P36 | 35min | 2 tasks | 10 files |
| Phase 37 P37 | 35min | 2 tasks | 17 files |
| Phase 37 P38 | 39min | 2 tasks | 12 files |
| Phase 37 P39 | 65min | 3 tasks | 6 files |
| Phase 37 P40 | 73 min | 2 tasks | 12 files |
| Phase 37 P41 | 50min | 2 tasks | 14 files |
| Phase 37 P42 | 76 min | 3 tasks | 9 files |
| Phase 38 P01 | 1h 17m | 3 tasks | 45 files |
| Phase 38 P02 | 1h 15m | 2 tasks | 14 files |
| Phase 38 P03 | 45min | 2 tasks | 7 files |
| Phase 38 P04 | 40min | 2 tasks | 4 files |
| Phase 38 P05 | 34 min | 2 tasks | 6 files |
| Phase 38 P06 | 40 min | 2 tasks | 8 files |
| Phase 38 P07 | 55 min | 2 tasks | 8 files |
| Phase 38 P08 | 44 min | 2 tasks | 7 files |
| Phase 38 P09 | 49 min | 2 tasks | 10 files |
| Phase 38 P10 | 50 min | 3 tasks | 11 files |
| Phase 38 P11 | 81min | 3 tasks | 10 files |
| Phase 39 P01 | 33 min | 3 tasks | 10 files |
| Phase 39 P02 | 32 min | 2 tasks | 10 files |
| Phase 39 P03 | 17min | 3 tasks | 10 files |
| Phase 39 P04 | 13 min | 2 tasks | 8 files |
| Phase 39 P05 | 70min | 1 tasks | 55 files |
| Phase 39 P06 | 62min | 1 tasks | 32 files |
| Phase 39 P07 | 90 min | 2 tasks | 38 files |
| Phase 39 P08 | 47min | 2 tasks | 10 files |
| Phase 39 P09 | 32 min | 2 tasks | 8 files |
| Phase 39 P10 | 63 min | 2 tasks | 6 files |
| Phase 39 P11 | 13 min | 3 tasks | 16 files |
| Phase 39 P12 | 9 min | 3 tasks | 8 files |
| Phase 39 P13 | 1h 25m | 3 tasks | 9 files |
| Phase 39 P14 | 11 min | 3 tasks | 15 files |
| Phase 39 P15 | 5 min | 2 tasks | 5 files |
| Phase 39 P16 | 28 min | 2 tasks | 3 files |
| Phase 39 P17 | 63 min | 2 tasks | 6 files |
| Phase 39 P18 | 28min | 3 tasks | 6 files |
| Phase 39 P19 | 29 min | 2 tasks | 9 files |
| Phase 39 P20 | 25min | 2 tasks | 3 files |
| Phase 40 P01 | 1h 21m | 3 tasks | 49 files |
| Phase 40 P02 | ~2h | 3 tasks | 5 files |
| Phase 40 P03 | 45min | 3 tasks | 10 files |
| Phase 40 P04 | 35min | 3 tasks | 5 files |
| Phase 40 P05 | 32 min | 3 tasks | 5 files |
| Phase 40 P06 | 45min | 3 tasks | 6 files |
| Phase 40 P07 | 55 min | 2 tasks | 6 files |
| Phase 40 P08 | 35min | 3 tasks | 193 files |
| Phase 40 P09 | 40min | 2 tasks | 4 files |
| Phase 40 P10 | 33 min | 3 tasks | 9 files |
| Phase 40 P11 | 8 min | 2 tasks | 4 files |
| Phase 40 P12 | 10 min | 2 tasks | 5 files |
| Phase 40 P13 | 44 min | 2 tasks | 6 files |
| Phase 40 P15 | 3 min | 2 tasks | 178 files |
| Phase 40 P16 | 7 min | 3 tasks | 1 files |
| Phase 40 P14 | 12 min | 3 tasks | 6 files |
| Phase 40 P17 | 39 min | 2 tasks | 4 files |
| Phase 40 P18 | 27 min | 2 tasks | 3 files |
| Phase 40 P19 | 30 min | 3 tasks | 3 files |
| Phase 40 P20 | 1 day (human checkpoint) | 3 tasks | 1 files |
| Phase 40 P21 | 41 min | 3 tasks | 13 files |
| Phase 40 P22 | 8 min | 2 tasks | 5 files |
| Phase 40 P23 | 25min | 3 tasks | 5 files |
| Phase 40 P24 | 20 min | 3 tasks | 6 files |
| Phase 40 P25 | 15min | 3 tasks | 4 files |
| Phase 41 P01 | 12 min | 3 tasks | 8 files |
| Phase 41 P02 | 24 min | 3 tasks | 6 files |
| Phase 41 P03 | 47 min | 3 tasks | 27 files |
| Phase 41 P04 | 37 min | 3 tasks | 9 files |
| Phase 41 P05 | 40 min | 3 tasks | 6 files |
| Phase 41 P06 | 59 min | 3 tasks | 21 files |
| Phase 41 P07 | 62min | 2 tasks | 14 files |
| Phase 41 P08 | 16 min | 2 tasks | 7 files |
| Phase 41 P09 | 28 min | 3 tasks | 14 files |
| Phase 41 P12 | 47 min | 2 tasks | 11 files |
| Phase 41 P10 | 27 min | 2 tasks | 16 files |
| Phase 41 P11 | 33min | 3 tasks | 12 files |
| Phase 41 P13 | 40 min | 3 tasks | 21 files |
| Phase 41 P14 | 63 min | 3 tasks | 28 files |
| Phase 41 P15 | 49 min | 3 tasks | 21 files |
| Phase 41 P16 | 31min | 2 tasks | 7 files |
| Phase 41 P17 | 12 min | 3 tasks | 21 files |
| Phase 41 P18 | 41 min | 3 tasks | 24 files |
| Phase 41 P19 | 18 min | 3 tasks | 23 files |
| Phase 41 P20 | 17 min | 2 tasks | 22 files |
| Phase 41 P21 | 17 min | 3 tasks | 23 files |
| Phase 41 P22 | 14 min | 2 tasks | 12 files |
| Phase 41 P23 | 50 min | 3 tasks | 9 files |
| Phase 41 P24 | 32 min | 3 tasks | 9 files |
| Phase 41 P26 | 33 min | 3 tasks | 13 files |
| Phase 41 P28 | 33 min | 3 tasks | 8 files |
| Phase 41 P29 | 29 min | 2 tasks | 5 files |
| Phase 42 P01 | 13 min | 3 tasks | 1 files |
| Phase 42 P02 | 23 min | 2 tasks | 10 files |
| Phase 42 P03 | 3 min | 2 tasks | 5 files |
| Phase 42 P08 | 25 min | 2 tasks | 7 files |
| Phase 42 P04 | 2 min | 3 tasks | 2 files |
| Phase 42 P05 | 12min | 2 tasks | 9 files |
| Phase 42 P06 | 7 min | 2 tasks | 5 files |
| Phase 42 P07 | 37 min | 3 tasks | 12 files |
| Phase 43 P01 | 35 min | 3 tasks | 8 files |
| Phase 43 P02 | 20 min | 2 tasks | 10 files |
| Phase 43 P03 | 44min | 3 tasks | 15 files |
| Phase 43 P04 | 15 min | 2 tasks | 37 files |
| Phase 43 P06 | 50 min | 2 tasks | 10 files |
| Phase 43 P07 | 9min | 3 tasks | 3 files |
| Phase 43 P08 | 8 min | 2 tasks | 2 files |
| Phase 43 P05 | 20 min | 2 tasks | 19 files |
| Phase 43 P15 | 26 min | 2 tasks | 4 files |
| Phase 43 P09 | 20min | 3 tasks | 13 files |
| Phase 43 P14 | 12 min | 2 tasks | 23 files |
| Phase 43 P10 | 23 min | 3 tasks | 26 files |
| Phase 43 P11 | 18 min | 3 tasks | 23 files |
| Phase 43 P12 | 41 min | 3 tasks | 18 files |
| Phase 43 P13 | 5h 5min | 3 tasks | 4 files |
| Phase 43.1 P01 | 5min | 3 tasks | 8 files |
| Phase 43.1 P02 | 42min | 3 tasks | 12 files |
| Phase 43.1 P03 | 3 min | 2 tasks | 6 files |
| Phase 43.1 P04 | 5 min | 2 tasks | 4 files |
| Phase 43.1 P05 | 15min | 3 tasks | 17 files |
| Phase 43.1 P06 | 13 min | 2 tasks | 5 files |
| Phase 43.1 P07 | 15 min | 3 tasks | 12 files |
| Phase 43.1 P08 | 15min | 3 tasks | 6 files |
| Phase 43.1 P09 | 12 min | 3 tasks | 8 files |
| Phase 43.1 P10 | 11 min | 3 tasks | 15 files |
| Phase 43.1 P11 | 11 min | 3 tasks | 11 files |
| Phase 43.1 P12 | 10 min | 3 tasks | 9 files |
| Phase 43.1 P13 | 18 min | 3 tasks | 12 files |
| Phase 43.1 P14 | 6min | 3 tasks | 10 files |
| Phase 43.1 P15 | 8 min | 3 tasks | 8 files |
| Phase 43.1 P16 | 5 min | 3 tasks | 11 files |
| Phase 43.1 P17 | 9min | 3 tasks | 7 files |
| Phase 44 P01 | 37 min | 2 tasks | 25 files |
| Phase 44 P02 | 17 min | 2 tasks | 6 files |
| Phase 44 P03 | 21 min | 2 tasks | 14 files |
| Phase 44 P04 | 7 min | 2 tasks | 4 files |
| Phase 44 P05 | 11 min | 2 tasks | 2 files |
| Phase 44 P06 | 16 min | 2 tasks | 6 files |
| Phase 44 P07 | 28 min | 2 tasks | 22 files |
| Phase 44 P08 | 16 min | 2 tasks | 7 files |
| Phase 44 P09 | 6 min | 2 tasks | 17 files |
| Phase 44 P10 | 6 min | 2 tasks | 17 files |
| Phase 44 P11 | 11min | 2 tasks | 15 files |
| Phase 44 P12 | 9 min | 3 tasks | 4 files |
| Phase 44 P13 | 12 min | 2 tasks | 6 files |
| Phase 44 P14 | 10 min | 3 tasks | 7 files |
| Phase 45 P01 | 49 min | 3 tasks | 30 files |
| Phase 45 P02 | 15 min | 2 tasks | 18 files |
| Phase 45 P03 | 22min | 3 tasks | 25 files |
| Phase 45 P04 | 20 min | 2 tasks | 30 files |
| Phase 45 P05 | 15min | 2 tasks | 23 files |
| Phase 45 P06 | 17 min | 3 tasks | 24 files |
| Phase 45 P07 | 18 min | 2 tasks | 20 files |
| Phase 45 P08 | 17 min | 2 tasks | 10 files |
| Phase 45 P09 | 11min | 2 tasks | 11 files |
| Phase 45 P10 | 10 min | 2 tasks | 9 files |
| Phase 45 P11 | 13 min | 2 tasks | 5 files |
| Phase 45 P12 | 6 min | 2 tasks | 19 files |
| Phase 45 P14 | 6 min | 2 tasks | 6 files |
| Phase 45 P13 | 8 min | 2 tasks | 5 files |
| Phase 45 P15 | 6 min | 2 tasks | 9 files |
| Phase 45 P16 | 4 min | 2 tasks | 5 files |
| Phase 46 P01 | 263min | 3 tasks | 8 files |
| Phase 46 P02 | 12min | 3 tasks | 11 files |
| Phase 46 P03 | 97min | 3 tasks | 35 files |
| Phase 46 P04 | 54min | 3 tasks | 19 files |
| Phase 46 P05 | 31min | 3 tasks | 21 files |
| Phase 46 P06 | 21min | 3 tasks | 5 files |
| Phase 46 P08 | 40min | 3 tasks | 5 files |
| Phase 46 P07 | 49min | 3 tasks | 8 files |
| Phase 46 P09 | 54min | 3 tasks | 14 files |
| Phase 46 P10 | 25min | 3 tasks | 3 files |
| Phase 46 P11 | 29 min | 3 tasks | 9 files |
| Phase 46 P12 | 26min | 3 tasks | 10 files |
| Phase 46 P13 | 60 min | 3 tasks | 9 files |
| Phase 46 P14 | 75 min | 3 tasks | 2 files |
| Phase 46 P15 | 7 min | 3 tasks | 6 files |
| Phase 46 P16 | 50min | 2 tasks | 5 files |
| Phase 46 P17 | 2 min | 2 tasks | 2 files |
| Phase 46 P18 | 11 min | 3 tasks | 7 files |
| Phase 46 P19 | 10 min | 3 tasks | 7 files |
| Phase 46 P20 | 10 min | 3 tasks | 7 files |
| Phase 46 P21 | 9 min | 3 tasks | 6 files |
| Phase 46 P22 | 5min | 3 tasks | 6 files |
| Phase 46 P23 | 4 min | 2 tasks | 3 files |
| Phase 46 P24 | 9 min | 3 tasks | 5 files |
| Phase 46 P25 | 8 min | 3 tasks | 11 files |
| Phase 46 P26 | 39 min | 3 tasks | 6 files |
| Phase 47 P01 | 19min | 2 tasks | 7 files |
| Phase 47 P03 | 5 min | 2 tasks | 6 files |
| Phase 47 P02 | 12min | 2 tasks | 16 files |
| Phase 47 P04 | 31 min | 2 tasks | 27 files |
| Phase 47 P05 | 16min | 2 tasks | 7 files |
| Phase 47 P09 | 20 min | 2 tasks | 8 files |
| Phase 47 P06 | 13 min | 2 tasks | 12 files |
| Phase 47 P08 | 15 min | 3 tasks | 12 files |
| Phase 47 P07 | 26 min | 3 tasks | 19 files |
| Phase 47 P10 | 18 min | 3 tasks | 12 files |
| Phase 47 P11 | 30min | 4 tasks | 18 files |
| Phase 47 P12 | 20min | 3 tasks | 12 files |
| Phase 47 P13 | 38 min | 3 tasks | 10 files |
| Phase 47 P14 | 106 min | 2 tasks | 214 files |
| Phase 47 P15 | 164 min | 2 tasks | 1 files |
| Phase 47 P16 | 78 min | 3 tasks | 1 files |
| Phase 47 P17 | 5 min | 3 tasks | 1 files |
| Phase 47 P18 | 52 min | 3 tasks | 12 files |
| Phase 47 P19 | 50 min | 3 tasks | 11 files |
| Phase 47 P20 | 10 min | 3 tasks | 12 files |
| Phase 47 P21 | 20 min | 2 tasks | 20 files |
| Phase 47 P22 | 2 min | 3 tasks | 3 files |
| Phase 47 P28 | 12 min | 2 tasks | 6 files |
| Phase 47 P29 | 17 min | 2 tasks | 17 files |
| Phase 47 P23 | 27 min | 3 tasks | 18 files |
| Phase 47 P24 | 34 min | 2 tasks | 36 files |
| Phase 47 P26 | 4min | 2 tasks | 1 files |
| Phase 47 P25 | 2 min | 3 tasks | 2 files |
| Phase 47 P27 | 48 min | 3 tasks | 5 files |
| Phase 47 P30 | 13 min | 3 tasks | 7 files |
| Phase 47 P31 | 18 min | 2 tasks | 17 files |
| Phase 47 P32 | 6 min | 2 tasks | 6 files |
| Phase 47 P34 | 3 min | 2 tasks | 5 files |
| Phase 47 P33 | 22min | 3 tasks | 13 files |
| Phase 47.1 P01 | 11 min | 3 tasks | 12 files |
| Phase 47.1 P02 | 17 min | 2 tasks | 51 files |
| Phase 47.1 P03 | 16 min | 3 tasks | 9 files |
| Phase 47.1 P04 | 24 min | 3 tasks | 9 files |
| Phase 47.1 P05 | 34 min | 3 tasks | 34 files |
| Phase 47.1 P06 | 11 min | 2 tasks | 16 files |
| Phase 47.1 P07 | 20 min | 3 tasks | 27 files |
| Phase 47.1 P08 | 12min | 2 tasks | 5 files |
| Phase 47.1 P09 | 15min | 2 tasks | 10 files |
| Phase 47.1 P10 | 13 min | 2 tasks | 17 files |
| Phase 47.1 P11 | 12 min | 3 tasks | 8 files |
| Phase 47.1 P12 | 14 min | 3 tasks | 8 files |
| Phase 47.1 P13 | 24 min | 3 tasks | 2 files |
| Phase 47.1 P14 | 5min | 3 tasks | 4 files |
| Phase 47.1 P15 | 8min | 3 tasks | 9 files |
| Phase 47.1 P16 | 6 min | 3 tasks | 10 files |
| Phase 47.1 P17 | 10min | 2 tasks | 8 files |
| Phase 47.1 P18 | 15min | 2 tasks | 5 files |
| Phase 47.1 P20 | 6 min | 2 tasks | 7 files |
| Phase 47.1 P19 | 9min | 3 tasks | 8 files |
| Phase 47.1 P21 | 5 min | 2 tasks | 3 files |
| Phase 47.1 P23 | 9 min | 3 tasks | 13 files |
| Phase 47.1 P22 | 7min | 3 tasks | 9 files |
| Phase 47.1 P24 | 4min | 3 tasks | 7 files |
| Phase 47.1 P25 | 7min | 2 tasks | 6 files |
| Phase 47.1 P26 | 5 min | 2 tasks | 3 files |
| Phase 47.1 P27 | 5min | 3 tasks | 5 files |
| Phase 47.1 P28 | 7 min | 3 tasks | 7 files |
| Phase 47.1 P29 | 13 min | 3 tasks | 7 files |
| Phase 47.1 P30 | 10min | 3 tasks | 6 files |
| Phase 47.1 P31 | 6min | 3 tasks | 7 files |
| Phase 47.1 P32 | 5min | 3 tasks | 7 files |
| Phase 47.1 P33 | 7min | 3 tasks | 8 files |
| Phase 48 P01 | 12 min | 3 tasks | 9 files |
| Phase 48 P02 | 10 min | 2 tasks | 9 files |
| Phase 48 P03 | 8 min | 3 tasks | 13 files |
| Phase 48 P04 | 6min | 3 tasks | 7 files |
| Phase 48 P05 | 4 min | 2 tasks | 3 files |
| Phase 48 P06 | 7 min | 3 tasks | 3 files |
| Phase 48 P07 | 52min | 3 tasks | 7 files |
| Phase 48 P08 | 2h 7m | 3 tasks | 0 files |
| Phase 48 P09 | 4min | 3 tasks | 2 files |
| Phase 48 P10 | 38min | 3 tasks | 8 files |
| Phase 48 P11 | 2h 10m | 3 tasks | 0 files |
| Phase 48 P12 | 70 min | 3 tasks | 2 files |
| Phase 48 P13 | 2min | 3 tasks | 4 files |
| Phase 49 P01 | 30m | 3 tasks | 35 files |
| Phase 49 P02 | 9 min | 3 tasks | 172 files |
| Phase 49 P03 | 28min | 3 tasks | 27 files |
| Phase 49 P04 | 33min | 3 tasks | 32 files |
| Phase 49 P05 | 11min | 3 tasks | 27 files |
| Phase 49 P06 | 24min | 3 tasks | 33 files |
| Phase 49 P07 | 60min | 3 tasks | 20 files |
| Phase 49 P08 | 6 min | 2 tasks | 9 files |
| Phase 49 P09 | 19 min | 2 tasks | 23 files |
| Phase 49 P10 | 21min | 3 tasks | 24 files |
| Phase 49 P11 | 14min | 2 tasks | 24 files |
| Phase 49 P12 | 30min | 2 tasks | 26 files |
| Phase 49 P13 | 15min | 3 tasks | 25 files |
| Phase 49 P14 | 12min | 3 tasks | 25 files |
| Phase 49 P15 | 20 min | 3 tasks | 24 files |
| Phase 49 P16 | 10 min | 3 tasks | 7 files |
| Phase 49 P17 | 94min | 3 tasks | 4 files |
| Phase 49 P20 | 153 min | 3 tasks | 5 files |
| Phase 49 P21 | 56 min | 3 tasks | 8 files |
| Phase 49 P22 | 19 min | 3 tasks | 7 files |
| Phase 49 P23 | 14 min | 2 tasks | 6 files |
| Phase 49 P24 | 15 min | 3 tasks | 6 files |
| Phase 50 P01 | 18 min | 3 tasks | 8 files |
| Phase 50 P02 | 2h 31m | 3 tasks | 32 files |
| Phase 50 P03 | 18min | 3 tasks | 7 files |
| Phase 50 P04 | 197min | 3 tasks | 28 files |
| Phase 50 P05 | 34min | 3 tasks | 27 files |
| Phase 50 P06 | 32min | 2 tasks | 13 files |
| Phase 50 P07 | 114min | 3 tasks | 5 files |
| Phase 50 P08 | 39min | 3 tasks | 16 files |
| Phase 50 P09 | 26 min | 2 tasks | 8 files |
| Phase 50 P10 | 417 min | 3 tasks | 18 files |
| Phase 50 P11 | 22 min | 2 tasks | 9 files |
| Phase 50 P12 | 13 min | 3 tasks | 8 files |
| Phase 50 P13 | UNKNOWN - verify | 2 tasks | 4 files |
| Phase 50 P14 | 42 min | 3 tasks | 9 files |
| Phase 50 P15 | 31 min | 3 tasks | 11 files |
| Phase 50 P16 | 5 min | 3 tasks | 6 files |
| Phase 50 P17 | 2h 10m | 3 tasks | 9 files |
| Phase 50 P18 | 20 min | 2 tasks | 6 files |
| Phase 50 P19 | 27 min | 2 tasks | 8 files |
| Phase 50 P20 | 3h 20m | 3 tasks | 6 files |
| Phase 50 P21 | 30 min | 3 tasks | 25 files |
| Phase 50 P22 | 3h 8m | 2 tasks | 10 files |
| Phase 50 P23 | 57 min | 3 tasks | 10 files |
| Phase 50 P24 | 3h 20m | 3 tasks | 5 files |
| Phase 51 P01 | 60 min | 3 tasks | 12 files |
| Phase 51 P02 | 1h 36m | 2 tasks | 4 files |
| Phase 51 P03 | 18 min | 3 tasks | 12 files |
| Phase 51 P04 | 29 min | 2 tasks | 6 files |
| Phase 51 P05 | 18 min | 2 tasks | 4 files |
| Phase 51 P06 | 25 min | 3 tasks | 10 files |
| Phase 51 P07 | 12 min | 2 tasks | 3 files |
| Phase 51 P08 | 16 min | 2 tasks | 23 files |
| Phase 51 P09 | 25 min | 3 tasks | 8 files |
| Phase 51 P10 | 36 min | 2 tasks | 13 files |
| Phase 51 P11 | 11 min | 2 tasks | 1 files |
| Phase 51 P12 | 15 min | 2 tasks | 1 files |
| Phase 51 P13 | 46 min | 2 tasks | 11 files |
| Phase 51 P14 | 2h 32min | 2 tasks | 15 files |
| Phase 51 P15 | 38min | 2 tasks | 10 files |
| Phase 51 P16 | 52min | 2 tasks | 12 files |
| Phase 51 P17 | 29min | 2 tasks | 6 files |
| Phase 51 P18 | 38min | 3 tasks | 10 files |
| Phase 51 P19 | 19min | 2 tasks | 9 files |
| Phase 51 P20 | 34min | 2 tasks | 8 files |
| Phase 51 P21 | 53min | 2 tasks | 1 files |
| Phase 51 P22 | 34min | 3 tasks | 11 files |
| Phase 51 P23 | 33 min | 3 tasks | 8 files |
| Phase 51 P24 | 28 min | 3 tasks | 13 files |
| Phase 51 P25 | 18 min | 2 tasks | 9 files |
| Phase 51 P26 | 51 min | 2 tasks | 3 files |
| Phase 51 P27 | 29 min | 3 tasks | 14 files |
| Phase 51 P28 | 25 min | 2 tasks | 10 files |
| Phase 51 P29 | 49 min | 2 tasks | 3 files |
| Phase 51 P30 | 23min | 2 tasks | 9 files |
| Phase 51 P31 | 40 min | 3 tasks | 12 files |
| Phase 51 P32 | 53 min | 2 tasks | 3 files |
| Phase 51 P33 | 31 min | 2 tasks | 7 files |
| Phase 51 P34 | 44 min | 2 tasks | 9 files |
| Phase 51 P35 | 54 min | 2 tasks | 3 files |

## Accumulated Context

### Roadmap Evolution

- **v3.2 roadmap created (2026-12-16):** 5 phases (49–53), numbering continued from v3.1 (last phase 48, not reset), following the research recommendation in `research/SUMMARY.md` with no change. All 43 v3.2 requirements mapped to exactly one phase, 0 unmapped, 0 duplicated: BOUND-01..04 + RECOV-01..05 + UNQ-01 + TIDY-01 → Phase 49; WIN-01..05 → Phase 50; BRANCH-01..09 + TIDY-02 → Phase 51; RDMP-01..07 → Phase 52; DYN-01..04 + RTEAM-01..03 + UNQ-02 + REL-01/02 → Phase 53. Order: safe runs first (the only major-severity safety todo, and its probe rule bounds later runs), Windows second (so Branching and Roadmap add no Windows debt; WIN-03 tests 49's `run-bounded.js`), then Branching, Roadmap, and the gated dynamic role, live red-team and release last. One phase at a time: 49, 51 and 52 share the installer, `state-check.ts` and workflows, and only one vitest runs at a time. DYN-03/DYN-04 apply only on a go from DYN-02; RTEAM-02 and UNQ-02 need a named human's live runs. Research flags: 50, 51, 53; 49 and 52 standard. Phase 51 needs two independent red-team passes before close. Role byte budget is 68,000 B warn / 71,600 B fail (47 D-01), not the 64,000 / 67,383 in the milestone brief.
- **v3.1 roadmap created (2026-11-24):** 5 phases (44–48), numbering continued from v3.0 (last phase 43.1, not reset). All 39 v3.1 requirements mapped to exactly one phase, 0 unmapped, 0 duplicated: UP-01..06 + TRC-02 → Phase 44; TRC-01, TRC-03 + BR-01..07 + ARCH-01/02 → Phase 45 (architecture as input merged per S-07); INST-01..10 + DOC-01 → Phase 46; CON-01..08 → Phase 47; DOC-02/03 → Phase 48. TRC-02 sits in 44, not 45, because the trace renderer's runnable embeds `trace-model.ts`, so adding `upstream.js` and the trace change together moves the runnable set and embeds once. Phase 46 is independent of 44–45 and may run in parallel; its first plan readies the manifest for the human `3.1.0-rc.0` name claim (INST-07, S-04). Research flags: 44, 45 (narrow), 46, 47; 48 is standard. One adversarial red-team round each for 44 (untrusted upstream read path) and 47 (new advisory output). Backlog 999.14 promoted; 999.13 promoted in part (its packs part stays backlog).
- **Phase 34 added (2026-09-19):** Model Effort Dial & Pi Support — (1) per-role reasoning-effort setting on the `models` dial (verify CC frontmatter support first); (2) Pi (pi.dev) as sixth host CLI via the thin-pointer adapter pattern. Appended after Phase 33; not yet in REQUIREMENTS.md (enumerate at plan time).
- **v2.1 roadmap created (2026-07-28):** 7 phases (27–33), numbering CONTINUED from v2.0 (last phase 26, NOT reset). All **46** v2.1 requirements mapped to exactly one phase — 100% coverage, 0 unmapped, 0 duplicated: KIT-01..03 + SPAWN-01..07 → Phase 27; AUDIT-01..04 → Phase 28; LANG-01..08 → Phase 29; AUTO-01..07 → Phase 30; UATX-01..06 → Phase 31; DASH-01..08 → Phase 32; CAP-01..03 → Phase 33. **Count correction recorded, not silently fixed:** REQUIREMENTS.md prose says "all 41 requirements retained"; the enumerated set is 46 (the "41" predates the final category split). Scope unchanged — the milestone's own founding defect (a hand-maintained count drifting from enumerated reality) caught by counting instead of trusting.
- **v2.1 phase order follows the research dependency spine verbatim** (SUMMARY.md "Phase Ordering Rationale" — three independent researchers converged; no deviation): (1) **27 before everything** — the kit-set authority must be derived from the filesystem BEFORE 17 new adapter files exist, or they land outside `WR05_SCAN`/`ADAPTERS`/`CTX_WORKFLOWS` entirely, which is the exact mechanism by which the current spawn defect survived a whole milestone; (2) 28 before 29 — the audit produces the safety-surface exclusion list + the public-claim registry the language rewrite consumes as inputs; (3) 29 before 30 — the language pass touches governance prose, so running it after 30 would rewrite freshly-written text and re-run Phase 30's expensive red-team gate twice; (4) **30 is deliberately the expensive phase** — direct successor to Phase 25, red-team rounds budgeted AS SCOPE not overrun; (5) 31 after 30 — browser evidence enters through verify-before-write, whose dialability 30 settles; (6) 32 last among features — read-only, lowest blast radius; (7) 33 last overall — both items are milestone-wide proofs, not features.
- **v2.1 acknowledged ordering tension (recorded, not resequenced):** CAP-02 (Windows CI green) sits in Phase 33 but unblocks Phase 32's `fs.watch` Windows surface. Rather than resequence, Phase 32 states its Windows behaviour as `UNKNOWN - verify` until Phase 33 turns the leg green — honest pending over an assumed pass.
- **v2.1 honesty floor baked into success criteria** (these are never asserted as shipped claims): controlled language improving LLM comprehension is `UNKNOWN - verify` (no study located); ASD-STE100 conformance is NOT mechanically decidable, so the guard is named for its decidable subset only and the dictionary is never vendored (redistribution rights `UNKNOWN - verify` — assume NO); STE likely INCREASES token count, so it is justified on determinism grounds never as a token-economy win; caveman-as-token-economy is DISPROVEN on this artifact (blocks restate rather than compress; 6% of role bytes, 3,980 / 66,208); Claude in Chrome can only ever be `verified_by: <named human>`, never a `§14-gate` stamp; the spawn fix is proven by a CAPTURED live run (Phase 33), never by a green suite — the green suite is what missed the defect.
- **v2.1 LOCKED decisions baked into phase goals** (ratified at kickoff 2026-07-28): voice split by surface (caveman stays in the fenced identity block; an STE-derived profile governs procedural/agent-written surfaces); Out of Scope amended to permit a read-only/derived/local board view (hosted-SaaS and every write path stay out); the four safety floors become dialable behind a two-key named-human opt-in an agent cannot self-set, never deleted and never silent; Claude Code floor **v2.1.219+ at depth 3** (superseding v2.0's stale "v2.1.172, depth ≤5"; the v2.1.217–218 depth-1 window is deliberately excluded because it silently completes work inline — supporting it would mean shipping a detector for a bug rather than a floor above it); a byte ceiling is NEVER raised to accommodate growth (`orchestrator.md` has 8 bytes of margin — 7562B against a 7570B hard FAIL ceiling — and must be trimmed BEFORE Phase 27 adds spawn-allowlist text); zero new runtime dependencies (confirmed net `package.json` change: none).
- **v2.1 research flags** (carry into planning): Phases **27, 30, 31, 32** need `/gsd-plan-phase <n> --research-phase`. 27 — the main-thread-vs-subagent coordinator wiring (`--agent` / `settings.json` `{"agent": ...}`) validated against `install.ts`'s real `materializeAdapter()` flow, a platform-schema integration point grugops has not used before. 30 — the two-key floor-lowering mechanism and the `test_integrity`-to-point-of-effect move both touch `emitVerdict()`, a byte-frozen safety path, and deserve their own red-team round separate from the rest of the phase. 31 — whether `mcp__claude-in-chrome__*` reaches a subagent is `UNKNOWN - verify`; the phase's core recommendation (Playwright as the floor) does not depend on the answer. 32 — the board ticket-row grammar is genuinely unmeasured in the wild (two disagreeing HTML-comment examples only); sample real agent-written rows BEFORE freezing the grammar, or the parser becomes a de-facto spec agents then drift away from. Phases **28, 29, 33** use established patterns — skip `--research-phase`.
- **v2.0 roadmap created (2026-06-16):** 7 phases (20–26), numbering CONTINUED from v1.2 (last phase 19, NOT reset). All 28 v2.0 requirements mapped to exactly one phase — 100% coverage, 0 unmapped: SCTX-01..05 + CLAIM-01/02 → Phase 20; VFY-01..04 → Phase 21; CMP-01..03 → Phase 22; PAR-01..04 + CLAIM-03 → Phase 23; MIGR-01..04 → Phase 24; GOV-01/02 → Phase 25; DOGF-01..03 → Phase 26.
- **v2.0 phase order honors the research foundation-first build spine** (SUMMARY.md "Phase Ordering Rationale"): (1) foundation before content — substrate + atomic-write helpers + verify-stamp hooks + queue + grep guard FIRST (20) before any role writes; (2) verify before remove — the §14-gate verifier wired (21) before handoffs become the sole memory; (3) compact before fan-out — two-tier compaction (22) before the first parallel run makes the 15x token tax real; (4) substrate wired before handoffs deleted — parallel + sequential both built on the one substrate (23) before clean handoff removal (24); the WR-05 inversion is one coordinated flip in 23 (guard + packaging + catalog); (5) governance last-but-one (25); (6) the equivalence oracle LAST (26) — meaningful only when both paths are wired end-to-end.
- **v2.0 honesty floor baked into success criteria:** grugops's OWN success/cost gain is `UNKNOWN - verify` until the Phase-26 dogfood measures it — DeLM's +10.5pp / ~50% benchmark numbers are NEVER claimed as grugops's (Phase 26 SC3). "Verified" means passed the §14 behavior gate, recorded as an auditable `verified_by: §14-gate#id` stamp; refuse-self-set is a validator FAIL proven by a RED fixture (Phase 21 SC2). A3/DOG-02 is retired ONLY when the equivalence oracle passes — never on handoff deletion alone (Phase 26 SC4).
- **v2.0 LOCKED decisions baked into phase goals** (PROJECT.md Key Decisions): parallel-first / Claude-Code primary (strict 5-tool parity retired — the four CLIs degrade to sequential, never break); clean replacement of handoffs (shared context = sole inter-role memory); context index = committed derived JSONL guarded by `freshness:context` (markdown wins); reverse the v1.1 no-spawn rule for Claude Code only (inverted `guard_wr05`); CC floor v2.1.172 nested spawning (depth ≤5, width capped by `queue.wip_limit`); zero new host runtime deps (`node:fs` + markdown + the `Agent` tool on the v1.2 committed-`.js` layer).
- **v2.0 research flags** (carry into planning): Phase 26 needs `/gsd-plan-phase --research-phase 26` (first true parallel dogfood; equivalence-oracle + cost-measurement design are novel; `isolation: worktree` ↔ shared-context-path interaction UNKNOWN until exercised). Phase 24 needs a complete pre-deletion grep enumeration of every handoff reference before planning (largest blast radius). Phase 23 WR-05 inversion is a coordinated multi-file flip; the worktree/shared-context interaction is UNKNOWN. Phase 20 must include Windows + NFS-like behavior tests or mark the cross-platform claim `UNKNOWN - verify`. Two human decisions surfaced in research were RESOLVED at kickoff: JSONL = committed derived (freshness:context gate added); CC floor = v2.1.172 nested.
- Phase 19 added (2026-06-16): Factory Auto-UAT Harness — Tier 1 deterministic oracles + Tier 2 `claude --print` headless E2E to honestly automate the deferred live-runtime human UATs (A1 plugin-cache pointer resolution / D-31, A2 live hook firing / SAFE-02, A3 sub-agent dual-path parity / DOG-02) + B3 WR-05 wording cross-check. Tier 3 (B1/B2 persona/prose judgment, Phase 11) is explicitly OUT of scope — stays human sign-off. Reopened v1.2 (was milestone_complete but never archived). Rationale captured in quick task [260616-faw](./quick/260616-faw-automate-remaining-human-uats-feasibilit/260616-faw-PLAN.md).
- Phase 29.1 inserted after Phase 29: Per-Role Model Assignment — config-dial model tiers per role (opt-in preset, aliases only, zero-config unchanged)
- Phase 32.1 inserted after Phase 32: Board Dashboard Deferred Residuals — the 16 open items Phase 32's Option C close deferred (F-14..F-21 + carried ledger rows; see 32-41-SUMMARY.md and deferred-items.md) (URGENT)
- Phase 33.1 inserted after Phase 33: Phase 33 Leftovers: Guard Bypasses First — owns the Phase 33 override carry, CR-01/CR-02 first (URGENT)
- Phase 34.1 inserted after Phase 34: Per-agent installer: install for the coding agent(s) named (asked or by parameter); carries Phase 34 UAT gaps G-34-R3-2/G-34-R3-4; absorbs backlog 999.4
- Phase 43.1 inserted after Phase 43: Close v3.0 P1 debt from the milestone audit (human chose option 1, fix before close) (URGENT)

### Decisions

- **[Phase 46, 2026-12-02]** Completed: verification passed 14/14 after the rc.2 release (run 46839014514) and UAT (25 tests: 16 pass, 9 issues all resolved). Olger accepted the stricter npm "Publishing access" option as meeting D-05 (UAT test 23) and ran `npm stage approve` for 3.1.0-rc.2. Five minor review findings (WR-20, WR-21, IN-45..IN-47) deferred to a follow-up todo to end the review/verify loop ("close it"); IN-40..IN-44 deferred earlier. Local Node 26 fails `installer-fs-census` on `openAsBlobSync` (environment, not Phase 46).

- **[Phase 44, 2026-11-25]** Completed after gap-closure round 1 (44-09..44-14) and UAT (4 passed, test 5 deferred by Olger). Olger accepted the 44-08 open decisions 1-6 (Option A mixed exit, id grammar and full-hex pins, one owner per area/prefix, pin move as prose rule, `escalation_days` refused until Phase 45, no `cite` line) and risks AR-44-01/02/04/05 with his typed name; 44-SECURITY.md `status: verified`. Phase 45 must add `escalation_days` to `UPSTREAM_KEYS` and own raw-ID detection (TRC-03, AR-44-01).

- [v3.0.0 release]: 2026-11-23 — The artifact version was bumped to `3.0.0` after the v3.0 close, in `agent-factory/VERSION`, `.claude-plugin/plugin.json`, `package.json` and `package-lock.json`. CHANGELOG `[Unreleased]` was cut as `[3.0.0] - 2026-11-23`. The bump is MAJOR under SemVer: state moved under `memory-bank/plans/`, a plain install refuses the pre-v3 layout, and the `grugops-software-engineer` adapter was removed. The release tag is `v3.0.0` by human decision, because `v3.0` is the pushed milestone tag on 1791c1c8 and stays where it is. From 3.0.0 on, release tags carry three parts. The agent committed but did not tag or push; the human tags, pushes and publishes the GitHub release.

- **[Phase 35, 2026-10-20]** [v3.0, D-10] recorded: graph memory not adopted, nothing built (`35-DECISION.md`). Closed via UAT 2/2; REQUIREMENTS.md line 103 left as is by the human.

- [v2.1 release]: 2026-09-18 — D-28 (artifact SemVer stays 0.1.0) REVERSED by the human at the v2.1 release: `agent-factory/VERSION`, `.claude-plugin/plugin.json` and the new `package.json` `version` field all read `2.1.0`, aligned with the `v2.1` tag. The SemVer break-contract applies from here. `factory.config.json` `version` (config-schema version) and `admission-server.ts` `SERVER_VERSION` (MCP server protocol version) are separate strings and were left at `0.1.0` on purpose. Phase 33 was still open when v2.1 was tagged; it rolls into the next milestone.

- [Phase 32.1]: Phase 32.1 closed 2026-09-18 by human override ("mark uat as done to progress"). Verification stood at 16/17 with the prod-deploy safety item (WINDOWS row 212) routed to human; the human deferred all three WINDOWS-anchored UAT tests (1, 2, 4) and accepted rows 211-213 and 222-224 as open with named owners. VERIFICATION.md status set to passed with a `human_override` frontmatter field; the override is recorded in 32.1-UAT.md. Nothing in this override closes a WINDOWS row. Phase 33 (Live Capture & Windows Portability) is the natural home for the deferred human checks.

- **[Phase 29.2, 2026-09-07]** Closed via UAT (54/54: 43 automated from SUMMARY coverage blocks, 11 human). Tests 9-11 (Windows mirror spawn, doctor mirror, destination-hazard guard) were passed by USER OVERRIDE, not observation — `WINDOWS.md` rows 105-107 and 115 stay `UNKNOWN - verify`; the user will re-test on a real project and on Windows later.
- **[Phase 29.2, 2026-09-04]** D-01/D-06: install mirror-spawns the committed generator against `TARGET/.grugops/factory.config.json` and nothing else; D-07: `--update` stays kit-home-only and never writes an adapter into a repo; D-13: installed `.claude/agents/grugops-*.md` are kit-owned derived artifacts, rewritten and named on re-run.
- **[Phase 29.2, 2026-09-04]** Gap-closure round 1 (CR-01 data-loss): a target adapter destination that is a symlink, reached through a symlinked ancestor, or dangling is refused by name at exit 3 through ONE hazard predicate shared by the write path and `--check`; R-5 no-fallback-byte-source holds (a render the installer cannot materialize installs nothing).
- **[Phase 30, 2026-09-06]** Red-team surface A FENCED, NOT CLOSED at D-22's four-round cap: six zero-key executed bypasses of `protected_branch_merge` (`V-30-11-16`..`-20`, `-25`) are backlog, and `protected_branch_merge=block` is not an operative guarantee against an unauthorized force-push until a follow-up phase closes the command model (UAT test 1; SECURITY.md AR-30-02).
- **[Phase 30, 2026-09-06]** `checkpoints.open_pr` stays documentary-only (no hook rule intercepts `gh pr create`); Phase 30 unified its declaration, it did not newly gate it (UAT test 2).
- **[Phase 30, 2026-09-06]** Settings-file `env` grant vector accepted as irreducible per `docs/GUARANTEES.md` §9; `permissions.deny` narrowing not yet built (UAT test 3; AR-30-03). `NODE_OPTIONS=--require` preload (`V-30-11-22`) accepted alongside it (AR-30-01).

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- [27-33]: D-43 arm 1 consults NO character class — implemented as `startsWith(payload) && !isLegalDelimiter(...)`; the declared class is used only to NAME the offending code point in the message, and a message cannot change a verdict.
- [27-33]: D-43 arm 2's invisible class is the complement of `{L, N, P, S}`, deliberately NOT Unicode's own `graphic` (`{L, M, N, P, S, Zs}`), which includes combining marks and would let a leading U+0301 through.
- [27-33]: Set equality between the guard's scan and the false-red control's corpus is DOCUMENTATION OF INTENT, never an assertion — after the relocation it compares one object with itself. The two-sided cardinality (26) plus per-part SET equality against each lister are what can actually fail.
- [27-33]: The measured coordinator grant closure is **16**, not the 17 plan 27-33 stated — the coordinator does not grant a spawn of itself. The case asserts the measured fact and derives it from that rule.
- [27-34]: The plugin-form set is folded into the SINGLE exported composition in `kit-model`, never a second one in the guard — a local splice would leave the false-red control vouching for a strict SUBSET, the hole 27-33 closed by relocating the composition.
- [27-34]: The composition pin is **33** (agent 17 + standalone skill 7 + plugin skill 7 + packaging 2), two-sided, with per-part SET equality on ALL FOUR parts. A membership claim about only the part being ADDED is not enough: a scratch build swapping the standalone-skill part for the plugin members holds the total at 33 and passes the count.
- [27-34]: The plugin set is deliberately OUT of `ADAPTERS` — that list feeds the byte ceilings and the KIT-03 role-corpus equality, which ask about agent identity, and a distribution mirror has no role behind it. KIT-03's verdict is unchanged at `17 == 17 == 17`, which is the mechanical proof it did not leak.
- [27-34]: The pair rule's name normalization is a REWRITE, and each side's declared name is asserted against the name its own directory implies FIRST. A deletion-based normalization passes every other control identically while accepting a wrong command name — proven by scratch build.
- [27-34]: `skills/grugops/SKILL.md` is exempted BY NAME with a measured **448**-byte delta (the plan stated 446), the reason being the standalone form's kit-root resolver block; the exempted file remains inside the spawn-grant scan, so the exemption forgoes only the mirror assertion.
- [27-34]: A SINGLE leading U+FEFF is this parser's ONE normalization (D-39 point 1), so it does NOT reach the parse-failure branch — the grant behind it is read and convicted as a rogue spawner. The refusing forms are two leading marks or a mark trailing the payload; all three outcomes are pinned on both skill surfaces.
- [27-34]: The plan's plugin/standalone byte table was systematically 11-13B low on every row. The plan's INFERENCE (identical modulo the name value) is correct and was re-verified mechanically; no literal byte count was written into code.

- [26-06]: A2 prod-deploy-deny matcher anchored STRUCTURALLY on `"permissionDecision":"deny"` (hooks/guard.ts:90-100), NOT on quotable prose — the offline RED test proved a prose anchor false-TRUEs the `docs/dogfood-human-runbook.md:129` verbatim deny block-quote; the structural anchor closes the doc-quotation vacuity vector (T-26-A2, the terminal STRUCTURAL-fix lesson).
- [26-06]: `claude -p --output-format json` hook-decision reachability left `UNKNOWN - verify` (help documents json only as a "single result"; a captured authed run is out of scope, GAP-D1). Structured anchor PREFERRED because it fails CLOSED (honest pending), never a vacuous prose TRUE.
- [26-06]: A3-N node-runner Bash grant = `--allowedTools "Bash(node *)"`, verified verbatim against `claude --help` v2.1.206 (narrowest scoped form, mirrors the documented `Bash(git *)` example; the blanket skip-all-permissions bypass is prohibited in committed test code).
- [26-06]: DOGF-01/DOGF-02 NOT marked complete and REQUIREMENTS.md untouched — the live dual-path / N-agent confirmation stays DEFERRED (SC4, GAP-D1). This plan only repairs the harness so it CAN run green on a future authed box; Phase 26 is therefore NOT complete (roadmap phase-Complete flip reverted).

- [v1.2 Roadmap]: 8 phases, numbering CONTINUED from v1.1 (Phases 10–17, NOT reset to 1). All 28 v1.2 requirements mapped to exactly one phase, 100% coverage, 0 unmapped — SDLC-01/02/03 → Phase 10; PERS-01/02/03 → Phase 11; BDD-01/02/03 + TDD-01/02 → Phase 12; UI-01/02/03 → Phase 13; SEC-01/02/03 → Phase 14; UIQA-01/02 + TINT-01/02/03 + LINT-01/02 → Phase 15; MIGR-01 + UPD-01 → Phase 16; DOCS-01/02 → Phase 17.
- [v1.2 Roadmap]: Phase order honors the research dependency-ordered build sequence — audit + foundation guards FIRST (10), senior personas as the substrate (11), then BDD+TDD (12), frontend/UI (13) + security/ASVS (14) as independent parallel content streams, §14 gate CONVERGENCE consuming 12/13/14 (15), install migrate/update as an INDEPENDENT track (16, may run parallel to 11–15), browsable docs catalog LAST since it documents the finished set (17).
- [v1.2 Roadmap]: Config dial FOLDED INTO the foundation phase (Phase 10) rather than a standalone phase — SDLC-03 (the config-dial contract) is itself a foundation guard, and the actual schema edits (json + .md twin + seed, atomic) land in Phase 10 so every later capability builds against a real config schema. New keys: top-level `bdd` + `security.asvs_level`/`security.block_on`; gate-execution knobs nested under `quality` (`tdd`, `lint{strict,autofix}`, `ui_e2e`, `test_integrity`, `gate_enforcement`).
- [v1.2 Roadmap]: Foundation guards front-loaded in Phase 10 (pitfalls 1,3,4,5,6 mitigated before content lands) — WR-05 spawn-grant grep, single-source adapter-size check, AGENTS.md byte-budget check (32 KiB Codex cap), voice-discipline lint over security/compliance/warning surfaces. Each fails red, never fabricated.
- [v1.2 Roadmap]: Hard constraints carried into every phase framing — markdown-only kit (stdlib-only scripts, no npm deps in grugops itself); single-source role text (adapters are thin pointers, never forked); config-dial lean-default (zero-config still runs); two-voice discipline (grug in prompts; clear voice in security/compliance/warnings); no-fabrication (`UNKNOWN - verify`, never fake a gate/test/citation); single-window sequential role-load (NO spawn tool in packaging templates — WR-05 retired in Phase 11); two-root kit/state split; humans-hold-merge/deploy unchanged + mechanical.
- [v1.2 Roadmap]: New workflow ordinals are 14 (UI design→build, Phase 13) and 15 (security-audit, Phase 14); the frozen 00–13 must NOT renumber (a renumber ripples through every Orchestrator workflow-map reference). New 17th role `roles/frontend-ui.md` in Phase 13.
- [v1.2 Roadmap]: §14 gate stays single-source — ALL gate changes (lint + UI/E2E + test-integrity) land in `05-pr-quality-gate.md` step 3/4 ONLY, never forked into workflows 14/15; the bounded `self_fix_attempts` loop wraps the whole expanded sequence unchanged; the three terminal results (`READY_FOR_HUMAN_REVIEW` / `BLOCKED_NEEDS_FIX` / `SPLIT_REQUIRED`) preserved.
- [v1.2 Roadmap]: Test-integrity is a trace-integrity SAFETY carve-out — `quality.test_integrity` is never fully dialable off (warn | block only); structured-justification escape hatch (reason + named owner + ticket/REQ-ID + expiry + closed-list category), agent may NOT self-author; RED fixture proves a hollow justification fails. Mirrors the prod-deploy hook's refuse-self-set.
- [v1.2 Roadmap]: Install migrate/update (Phase 16) is RED-harness-first, never-delete-first (rename-to-backup; deletion only behind `--prune-old-kit`), byte-parity sh/Node, re-run no-op — highest-blast-radius pitfall, references the v1.1 CR-01 unbounded-marker-strip fix.
- [v1.2 Research flags]: download the pinned ASVS 5.0.0 CSV before authoring the Phase-14 checklist (verify level-column name/position); verify playwright-bdd 9 ↔ @playwright/test 1.60.x compatibility before the Phase-15 gate work (bump both together); verify role/workflow frontmatter completeness before the Phase-17 catalog (emit `UNKNOWN - verify` if absent). Traceability extension = Option 1 (in-cell, zero header churn) per ARCHITECTURE.md — confirm before BDD/TDD wiring.
- [Init]: Build the full v2 spec (core + enterprise pack) this milestone, not lean-first
- [Init]: Ship both distribution forms — standalone `.claude/` and plugin + marketplace
- [Init]: Enforce prod-safety mechanically via a plugin-level PreToolUse hook (not subagent frontmatter)
- [Roadmap]: Phase order follows the research dependency chain — config/IDs/board → contracts → roles → workflows → packaging → validation/dogfood; never place a consumer before its dependency
- [Phase ?]: [01-02] version seeded to 0.1.0 (D-02 divergence from spec 2.0.0; final string is a Phase-5 decision)
- [Phase ?]: [01-02] config dial ships populated with lean defaults; zero-config holds because defaults are documented (CONFIG-03)
- [Phase ?]: [01-04] state-plane seed files (traceability/nfr-catalog/metrics) reproduce §10/§11/§6.5 vocabulary verbatim (D-00); ship empty — headers + format comment, zero live data rows, generic ABC prefix (D-03/D-04)
- [Phase ?]: [01-05] VERSION seeded to 0.1.0 (matches config); README written fully now satisfying STRUCT-02 — start-here → orchestrator.md, AGENTS.md noted as Phase-3 deliverable (D-02/D-05/D-06)
- [Phase ?]: [01-03] board.md ships Kanban columns only (scrum overlay → plans/sprints/); per-column WIP headings sourced verbatim from factory.config.json#wip_limits; sizing/priority/Blocked defined once for both cadences (BOARD-01/BOARD-04, D-00/D-03)
- [Phase ?]: [02-01] Inlined the §8 universal header byte-identically into all 11 core handoffs (A2); each file independently copy-paste-usable; verified single distinct header-block hash
- [Phase ?]: [02-01] ticket-ready-packet.md carries one field per definition-of-ready.md §9.1 check + explicit cross-reference (D-09); handoff bodies kept byte-faithful to §8 with no _Updated: opener
- [Phase 02]: [02-02] release+incident bodies reproduced byte-identically to spec §8.1/§8.2 (diff-verified); §8.3/§8.4 headings verbatim
- [Phase 02]: [02-02] retro-notes Metrics snapshot cites frozen plans/metrics.md names; sprint-plan uses literal SPRINT-xx placeholder faithful to §8.5 prose
- [Phase ?]: [02-03] All 10 gate checklists reproduced byte-identically from spec 9.1-9.10 (diff-verified); kind: checklist + tier: lean|enterprise per LOCKED D-14; security/compliance content is clear voice with no fabricated control
- [Phase ?]: [02-03] Index frontmatter convention LOCKED to 'kind: index' (no tier:) -- same choice reused for memory-bank/00-index.md in Plan 04 per D-14 'decide once'
- [Phase ?]: [02-04] memory-bank seed ships 8 generic empty-but-shaped files + 50-decisions/ADR-template.md; index uses kind: index (no tier:) reused from 02-03 per D-14; _Updated: <date>_ opener applied to all 9 (D-03/D-04/D-10)
- [Phase ?]: [02-04] 00-index.md states the working-memory contract (read-on-start, 60-progress = plan-of-record kept by daily sweep, 50-decisions = ADRs); ADR-template.md is non-numeric so it never trips the Phase-6 ADR-NNNN validator (MEM-01/MEM-02, D-11/D-12)
- [Phase ?]: [03-01] check-structure.sh encodes the full VALIDATION.md suite (checks a-g) and ships RED — the phase's running acceptance gate, green as Waves 2-3 land
- [Phase ?]: [03-01] orchestrator.md authored FIRST (D-20): byte-exact caveman prompt, 13-arrow routing matrix, 15-item classification, WIP/DoR gate, SPLIT_REQUIRED, 10-section Decision output naming (not inlining) Phase-4 workflows, verbatim clear-voice hard limit
- [Phase ?]: [03-02] agents-md-scribe is the single OWNER of the 12 rules (D-19) — carries NO generic pointer; authors them in AGENTS.md and states ownership in its Output section
- [Phase ?]: [03-02] both mappers state 'no board transition' explicitly (D-23) and NAME their Phase-4 runtime outputs (memory-bank/brownfield-map.md, greenfield-plan.md) without seeding them
- [Phase ?]: [03-03] ba-pm.md + system-analyst.md cite the REAL agent-factory/handoffs/ paths — resolving the HIGH-impact §5 plans/-prefix drift (D-15)
- [Phase ?]: [03-03] ba-pm.md owns Backlog → Ready (names plans/epics|features|tickets); system-analyst.md owns the In Analysis exit
- [Phase ?]: [03-04] architect-design.md emits architecture-handoff.md + ADRs (from frozen ADR-template into 50-decisions/ADR-000X) and seeds plans/nfr-catalog.md; owns the In Design exit
- [Phase ?]: [03-04] software-engineer.md reads implementation-ready-packet first, emits implementation-handoff.md, owns In Development -> In Review; the no-fake-results hard limit (spec L468) is in CLEAR voice (D-21)
- [Phase ?]: [03-05] qe-e2e/security-nfr/uat-planner authored — completes ROLE-01 (11/11 core roles); each verbatim caveman prompt + frozen-path tissue, owns its board exit (In Review / In Security/NFR / In UAT)
- [Phase ?]: [03-05] security-nfr.md security/compliance explanation text in CLEAR voice (D-21); carries full §5.A.10 trigger list + PASS|PASS_WITH_RISKS|BLOCKED result and cites security-nfr-checklist + nfr-catalog
- [Phase ?]: [03-06] release-manager/compliance-officer/incident-responder authored — 3 of 5 enterprise roles (ROLE-02 partial); each tier: enterprise with a D-22 trigger, verbatim §5.B caveman prompt, real frozen-path handoffs
- [Phase ?]: [03-06] Release Manager human deploy-gate reproduced VERBATIM in CLEAR voice (T-03-EoP/SAFE-01); compliance explanation text CLEAR voice with grug confined to the caveman prompt (D-21)
- [Phase ?]: [03-07] factory-coach.md + installer.md authored — completes ROLE-02 (5/5 enterprise roles, all 16 role files now exist); each tier: enterprise with a D-22 trigger, verbatim §5.B caveman prompt (byte-exact), real frozen-path outputs
- [Phase ?]: [03-07] installer.md stays dispatch-neutral (D-20) — names adapter/entry-file + install-report outputs but inlines NO Phase-5 mechanics; additive/never-overwrite/dry-run/uninstall hard limit in CLEAR voice (T-03-Tamper, D-21)
- [Phase ?]: [03-08] root AGENTS.md authored to the §17.1 9-heading shape, 5064 bytes (under 32 KiB Codex cap); Commands ship 13 UNKNOWN - verify slots, no fabricated command (D-18); Safety rules verbatim clear voice (AGENTS-01)
- [Phase ?]: [03-08] Karpathy's 4 principles / 12 rules reproduced verbatim, single-source in AGENTS.md, clear voice (D-19/D-21); no non-Scribe role restates them; full phase structural suite now GREEN (AGENTS-02)
- [Phase ?]: [04-01] check-structure.sh encodes V-01..V-13 from 04-VALIDATION.md and ships RED — the phase's running acceptance gate; V-04 matches the explicit frozen 14-name list (not a loose regex) so memory-bank/00-index.md is excluded
- [Phase ?]: [04-02] 05-pr-quality-gate.md authored FIRST as the single-source §14 backpressure loop (D-26); 04-ticket-to-pr.md references 05 for the gate and never restates the loop — V-05/V-06 single-source checks green
- [Phase ?]: [04-02] gate commands stay UNKNOWN - verify pulled from AGENTS.md (no fabrication, V-07); 04 honors autonomy=pr / never merge, 05 recommendation-only (SAFE-01, V-11)
- [Phase ?]: [04-03] Wave-1 lifecycle backbone complete: 02/03/06 authored on the 10-section v2 template, reproducing the §7.3/§7.4/§7.7 spines and deriving connective sections from frozen names only (D-24); Metrics sections cite a real subset of the frozen 9, no invented metric
- [Phase ?]: [04-04] 00/01 bootstrap workflows authored on the 10-section v2 template — reproduce §7.1/§7.2 Flow/Done-when spines, derive connective sections from frozen names only (D-24); 00 names memory-bank/greenfield-plan.md as the planning output + leaves plans/initial-plan.md a thin stub; both echo README bootstrap phrasing in the When-to-use opener
- [Phase ?]: [04-04] both bootstrap workflows leave AGENTS.md command slots UNKNOWN - verify (filled per-project by the Scribe at runtime, never fabricated, T-04-04-01); 01 reproduces the Security/NFR high-risk scan with PASS|PASS_WITH_RISKS|BLOCKED + BLOCKED-halts stop (T-04-04-02); V-02/V-03/V-12 green for both
- [Phase ?]: [04-05] 08-sprint-planning + 10-sprint-review authored — scrum-only single-set members; 08 reproduces the §6.2 SPRINT-xx.md field list (Goal/Dates/Capacity/Committed/Added mid-sprint/Carried out/Velocity/Burndown/Notes for retro), 10 appends review notes to the same file; both tagged cadence=scrum with NO filename suffix (D-25); V-08/V-02/V-03/V-10/V-12 green for 08/10
- [Phase ?]: [04-06] 07/09/11 both-cadence ceremonies authored on the 10-section v2 template; all carry cadence: both and declare both-cadence applicability in When to use (D-25), single config-gated set
- [Phase ?]: [04-06] 09-daily-sweep is the BOARD-02 reconciliation engine — board<->ticket-status reconciliation across all 13 frozen columns, WIP throttle, escalation past blocked_escalation_days, emits Cycle time/WIP/Blocked time; V-09/V-10 green
- [Phase ?]: [04-07] 12-release + 13-incident authored on the 10-section v2 template, completing the 14-workflow suite; 12 renders the named-human deploy gate (SAFE-01) keyed to production_requires_human_confirmation, dispatch-neutral (mechanical hook deferred to Phase 5); 13 renders the blameless postmortem (FLOW-04). Full check-structure.sh harness now GREEN (V-01..V-13, exit 0) — Phase-4 acceptance gate met.
- [Phase ?]: [05-01] adapters.md is the authoritative current 5-tool dispatch map (supersedes README pre-D-29 CC row); every row flagged 'verify against current tool docs'; Claude-only mechanical guard + autonomy=pr fallback documented (PKG-01)
- [Phase ?]: [05-01] PKG-02 templates fix Agent (not Task) + model: inherit + skills/ form (D-29) + dash-standalone/colon-plugin naming asymmetry once; pointer-only, no copied role text
- [Phase ?]: [05-01] Phase-5 check-structure.sh encodes PKG-01/02 + CLAUDE-01/02/03 + SAFE-02 + INSTALL-01/02 and ships RED — PKG checks green now, the rest fail cleanly until Waves 2-3 land
- [Phase 05]: [05-04] SAFE-02 guard is code, not prose: pure-Node PreToolUse deny-JSON hook (hooks/guard.mjs) wired plugin-level via ${CLAUDE_PLUGIN_ROOT} (hooks/hooks.json); denies config-matched prod-deploys unless human-set GRUGOPS_PROD_DEPLOY_APPROVED is in process env, refuses inline self-set, fails closed (D-32/33/34)
- [Phase 05]: [05-04] guard deny reason is clear professional English naming the env var (no caveman voice, Pitfall 6); hooks/guard.test.sh runs the deny/allow/refuse-self-set triad + fail-closed and exits 0 ALL CHECKS PASSED
- [Phase ?]: [05-02] CLAUDE-01 shipped: 7 standalone dash skills (/grugops-<op>) + grugops-orchestrator subagent (Agent + model: inherit) + additive idempotent CLAUDE.md pointer + .gemini context.fileName wiring — all pointer-only, single-source (dup-check 0 hits)
- [Phase ?]: [05-02] grugops-release carries disable-model-invocation: true (T-05-02-EoP-1) — agent can never auto-fire a release; complements the SAFE-02 mechanical deploy guard
- [Phase ?]: [05-02] repo-root CLAUDE.md pointer appended via GSD:grugops-start-here sentinel block (T-05-02-Tamper-2) — existing dev-instructions preserved, idempotent re-run adds no duplicate
- [Phase ?]: [05-03] CLAUDE-02/03 shipped: .claude-plugin/plugin.json (name grugops, version 0.1.0 == VERSION per D-28, no component keys) + marketplace.json (entry source ./, no entry version) + 7 plugin-root colon-form skills (/grugops:<op>) — dirs omit grugops- prefix (D-29/Pitfall 5)
- [Phase ?]: [05-03] plugin skill bodies are repo-relative pointer-text reused verbatim from the 05-02 standalone bodies (D-31, no ../agent-factory cache landmine, dup-check 0 hits); skills/release carries disable-model-invocation: true (T-05-03-EoP-1)
- [Phase ?]: [05-03] claude plugin validate ./ --strict is the authoritative structural gate — it flagged the missing top-level marketplace description (Open Question 2 / #38480), so one was added; validator then exits 0 (pass not fabricated)
- [Phase ?]: [05-05] install.sh + install.mjs functionally identical with byte-identical target tree; GRUGOPS_SRC/TARGET env-overridable for hermetic test harness (INSTALL-01)
- [Phase ?]: [05-05] uninstall fully reverses both .gemini install paths (grugops-created default removed wholesale; user-customised file trimmed of only AGENTS.md, other keys preserved); is_protected denylist guards agent-factory/ plans/ .planning/ docs/ src/ on every removal (INSTALL-02)
- [Phase ?]: [05-05] SAFE-02 docs clear voice: mechanical guard Claude-Code-only, other 4 tools use autonomy=pr procedural fallback; README states 0.1.0 with VERSION+plugin.json synced-bump; full Phase-5 check-structure.sh now GREEN (all 8 reqs)
- [Phase ?]: [06-01] VAL-01 validator is stdlib-only Node ESM (node:fs/path/url), zero npm deps, no package.json (D-45); VALIDATE_ROOT env-override self-validates the own tree; two-tier errors[]/warnings[] + --strict promotion (D-44); prefix-match section presence (never exact/unique, Pitfall 1/2); vacuous-on-zero-tickets board<->ticket + traceability (D-43); read-only by construction, every read/JSON.parse try/catch fail-closed
- [Phase ?]: [06-01] validate.test.sh in the guard.test.sh idiom proves pass AND fail (D-45): own tree GREEN bare+--strict, GOOD fixture exit 0, four one-mutation BAD trees each caught with its finding token (Hard limits/mode/name/status+column), warn-only-no-trace proves --strict warning-promotion; fixtures committed static (67-file complete-named GOOD set), frozen harnesses untouched
- [Phase ?]: [06-02] BRAND-03 five SVGs shipped: §6.3 color wordmark + §6.4 icon as-given (light cleanup only — dropped wordmark's redundant transparent rect, added aria-label); three D-50 mechanical derivations (mono-dark all-Charcoal #2C2A28, mono-light/reverse all-Bone #F3ECE0, lockup icon scale(0.625) left of wordmark in 472x96); palette locked to the four BRAND-03 hex (Moss/Ember excluded), lowercase grugops, no children's-book resemblance, palette-clean grep passes
- [Phase 06]: [06-04] EX-01 illustrative half shipped: examples/02-brownfield-bootstrap, 04-sprint-cycle, 05-release-run — medium-depth narration of frozen §7 spines (input → inline # Orchestrator Decision → real board (WIP n/m) headings → REAL handoff filenames → trace/metrics line); each opens with the exact D-47 honesty banner + placeholder IDs (ABC-001/REL-0007/<PR-link>); 04 has 2 board snapshots + a velocity line from the frozen §6.5 set; 05 renders the named-human deploy gate in CLEAR voice + completed | … | Done | traceability rows; /grugops only (D-49), agent-factory/ + plans/ untouched; #1/#3 REAL captures fall out of the Plan 05 dogfood
- [Phase 06]: [06-05] Hybrid dogfood: agent-proven REAL half complete (out-of-repo TS/Node+Fastify sample, ABC-001 idea->PR, gate READY_FOR_HUMAN_REVIEW, validator exit 0 on sample + own tree -- DOG-01 met, EX-01 #1/#3 captured); the three live-CC items (D-31 plugin-cache pointer resolution, SAFE-02 live hook firing, CC sub-agent spawn + CC-native parity column) DEFERRED to milestone-close UAT at the user checkpoint (resume=deferred), cells stay pending human, never fabricated -- DOG-02 partial (sequential done, CC-native deferred)
- [v1.1 Roadmap]: 3 phases, numbering CONTINUED from v1.0 (Phase 7-9, not reset to 1); 8 requirements mapped — SHOME-01..04 → Phase 7, INSTALL-03/04 → Phase 8, INSTALL-05 + VAL-02 → Phase 9
- [v1.1 Roadmap]: Phase order honors the research FORCED build order — split convention + resolution mechanism + ~31-file rewrite (P7) → installer (resolve `$GRUGOPS_HOME`, copy, materialize abs kit path, `--target`/`--yes`, seed `.grugops/`+`plans/handoffs/`) (P8) → `--check` doctor + two-root validator + `install.test.sh` (P9). Rewrite + materialize-mechanism kept together so doctor and validator key off the final ref spelling.
- [v1.1 Roadmap]: LOCKED decisions baked into phase goals — kit home `${GRUGOPS_HOME:-$HOME/.grugops}` (NOT XDG, NOT literal `~`); default COPY not symlink; per-repo config at **`.grugops/factory.config.json`** with install marker/version stamp in `.grugops/` (per SHOME-02 — overrides the older ARCHITECTURE.md repo-root recommendation); installer MATERIALIZES the absolute kit path into standalone adapters (LLM cannot expand `$GRUGOPS_HOME` in prose) + one-line bash self-heal fallback; zero-dep (sh + Node stdlib, no package.json); never overwrite/delete user content.
- [v1.1 Roadmap]: Gating pitfalls in success criteria — C1 grep-to-zero-bare-refs build gate (Phase 7 SC#5); C3 no-fallback-to-`.` / unset-`$GRUGOPS_HOME` BAD fixture (Phase 9 SC#3-4). C2/migration is DEFERRED to v1.2 (MIGR-01), now Phase 16.
- [Phase ?]: [07-02] handoff instance <stage> tokens FROZEN (product/system/architecture/impl-ready/implementation/qe/security-nfr/uat/ticket-ready/release/postmortem/retro/refinement/sprint-plan); Plan 03 workflows MUST reuse byte-identically. Step-4 split + all 13 op-skill invariants landed; zero config refs in role/skill set.
- [Phase ?]: [07-03] Workflow tier rewritten: 13 workflows read .grugops/factory.config.json (D-02, #quality preserved); all 14 'Handoffs produced' sections + 04/05 read sides (D-06) + 09/12 collective inputs name ticket-scoped plans/handoffs/<ID>-<stage>.md instances; <stage> tokens reused byte-identically from Plan 02; 10-sprint-review untouched
- [Phase ?]: [07-04] Build gate scripts/check-kit-refs.sh ships GREEN (proves a completed rewrite); 3 assertions + SC2 marker over an explicit SCAN set; Assertion 3 scoped to exclude the 3 legal GRUGOPS_HOME sites; O3 included, O2 docs/README pointers deferred to Phase 8
- [Phase ?]: [Phase 08]: [08-01] packaging templates grant NO spawn tool (D-08/WR-05) — single-window sequential role-load via _role-switch-protocol.md is the design, not sub-agent spawning; both packaging templates drop the Agent grant
- [Phase ?]: [Phase 08]: [08-01] runtime config read points at .grugops/factory.config.json in README + factory.config.md (D-09/IN-01); agent-factory/config/factory.config.json preserved as the named SEED SOURCE the installer seeds
- [Phase ?]: [Phase 08]: [08-01] self-contained agent-factory/seed/** bundles config + plans/** + memory-bank/** as faithful copies (config seed byte-identical to kit default, D-01/D-02); check-kit-refs.sh excludes the seed by NOT listing it with a header comment recording why (D-03); kit-ref gate + install.test.sh stay GREEN
- [Phase ?]: [Phase 08]: [08-03] two-root installer landed at sh/Node byte-parity — ${GRUGOPS_HOME:-$HOME/.grugops} resolve, --target/--yes/non-TTY prompt, always-on D-07 self-checkout guard, copy-default flip, atomic copy_kit, content-idempotent materialization of the 2 resolver adapters (strip-then-reinject), seed_state incl. plans/handoffs/, byte-parity install marker (installedAt omitted → byte-zero-diff re-install)
- [Phase ?]: [Phase 08]: [08-03] HUMAN-APPROVED Option A — reconcile ONLY install.test.sh Check 3 to the two-root D-06 contract (grugops-owned adapters+sentinel removed; seeded user state survives); a deliberate pull-forward of a Phase-9/VAL-02 slice. uninstall.sh untouched; two-root harness [11] marker-removal stays RED for 08-04
- [Phase ?]: [08-04] Two-root uninstall: is_protected() guards .grugops/; only .grugops/install.json removed via a dedicated remove_marker() narrow exception; shared GRUGOPS_HOME kit + seeded plans/memory-bank survive (D-06)
- [Phase ?]: [08-04] install/README.md documents the two-root installer (--target/prompt/--yes/copy-default/GRUGOPS_HOME/materialization/D-07 guard/D-06 uninstall scope); no fabricated/deferred claims
- [Phase 09]: [09-01] install.sh --check doctor (INSTALL-05): non-mutating early-exit arm; D-03 three-source kit-root cross-check (rule/marker/adapter); deterministic ordered first-failure stat set with dangling-symlink FAIL; non-empty WARN tier (skew + missing seed); exit matrix 0/nonzero/WARN->0/--strict->nonzero; first reader of .grugops/install.json
- [Phase 09]: [09-01] MAT_OPEN/MAT_CLOSE/MAT_SLOT sentinels moved above the doctor so read_adapter_kit can reference them under --check; materialize_adapter on the install path reuses the same definitions verbatim (zero install behavior change)
- [Phase 09]: [09-01] doctor stat loop iterates without a pipe (IFS-newline for-loop) and writes no temp file - preserves read-only-by-construction (T-09-02) and keeps DOC_FAILS in the current shell scope
- [Phase ?]: [09-02] validator split: VALIDATE_KIT_ROOT no default → unset is a hard exit(1) with a literal (C3) tag (D-08); STATE_ROOT reuses VALIDATE_ROOT (else repo root) so the 8 single-tree fixtures stay valid as state fixtures
- [Phase ?]: [09-02] bare exists/safeRead/listDir helpers REMOVED (not aliased), forked into kit*/state* — every call site is explicitly kit/state-scoped; mixed required-files loop split by Phase-7 classification
- [Phase ?]: [09-02] validate.test.sh is RED-by-design until Plan 09-04 adds the run_fixture_split driver + split fixtures + resolution-parity assertion — the C3 guard firing on the old harness is correct, not a regression
- [Phase ?]: [09-03] install.mjs --check is the byte-parity Node twin of install.sh --check: same D-03 three-source cross-check, ordered first-failure, WARN tier, exit-code matrix, not-installed fold-into-FAIL; proven byte-identical across 12 cases
- [Phase ?]: [09-03] docAbspath (non-normalizing, mirrors sh abspath) replaces node:path resolve() in the cross-check so cosmetic /. segments classify as WARN identically across the sh boundary; MAT_* sentinels relocated above the doctor for the readAdapterKit TDZ under --check
- [Phase 09]: [09-04] Verification layer GREEN: install.test.sh Checks 7-13 (doctor good-split/missing-kit/first-failure/exit-matrix/dangling-symlink/read-only/sh-vs-Node parity) + validate.test.sh two-root (GOOD split / BAD missing-kit / BAD unset-kit C3) + the three-way resolution-parity assertion (sh doctor = Node doctor = Node validator)
- [Phase 09]: [09-04] Resolution-parity proven as spelling-aware path agreement: doctor KIT_ROOT = GRUGOPS_HOME/agent-factory (the dir), validator KIT_ROOT = its PARENT (resolves join(VALIDATE_KIT_ROOT,'agent-factory/...')); assertion compares doctors' kit: line to VALIDATE_KIT_ROOT/agent-factory + asserts no missing-required drift; the half-populated-home AGENTS.md miss is expected installer behavior, not drift
- [Phase 09]: [09-04] RED-by-design 09-02 hand-off discharged: run_fixture now sets BOTH VALIDATE_KIT_ROOT + VALIDATE_ROOT (same tree, Discretion 4 back-compat) + own-tree self-test supplies VALIDATE_KIT_ROOT=REPO_ROOT; the 8 single-tree fixtures + D-42 self-test pass under the no-default kit-root contract; C3 unset-kit BAD check fires on the literal (C3) message
- [Phase ?]: [09-05] doctor parity gap closure (CR-01/CR-02): resolve_grugops_home lexically collapses repeated/trailing slashes to match Node resolve() so --strict exits 0 like Node; a garbled .grugops/install.json folds into the byte-identical not-installed FAIL the Node oracle emits; install.mjs (oracle) untouched; Check 14 + Check 15 are RED-before/GREEN-after parity gates
- [Phase ?]: [09-06] CR-03 fail-closed null-guard: checkConfig + checkPackaging reject a null/array/primitive JSON.parse result with a greppable 'not a JSON object' finding before dereferencing — JSON.parse('null') returns null without throwing, so try/catch alone was not fail-closed; two RED-before/GREEN-after null-literal regression cases (config + plugin) lock the crash path
- [Phase 09]: [09-05 remediation] code-review found 09-05 closed only the exact reported spellings; the parity CLASS is now closed: resolve_grugops_home collapses ./.. segments lexically (awk, no cd/pwd) to match Node path.resolve() (Check 14 trailing-slash stays green); marker_structurally_valid is a pragmatic pure-POSIX (no jq) gate that rejects a marker with a valid kitRoot line + trailing non-JSON garbage (the sh false-green) and folds it into the byte-identical not-installed FAIL the Node oracle emits. New Checks 16/17/18 are RED-before/GREEN-after gates (proven by reverting install.sh). install.mjs (oracle) untouched; install/validate/two-root/check-kit-refs suites all green
- [Phase ?]: [10-01] SDLC-coverage audit (.planning/v1.2-SDLC-COVERAGE-AUDIT.md): lifecycle breadth COMPLETE (all 9 stages owned); 4 real gaps are depth/contract/specialization holes mapping to existing v1.2 phases — GAP-1 business->engineer prose-only contract->Phase 12, GAP-2 senior-judgment persona layer->Phase 11, GAP-3 frontend/UI specialist->Phase 13, GAP-4 leveled security + un-cheatable gate->Phase 14+15; 0 gaps uncovered; verdict roadmap-sufficient, no re-scope (D-03). adapters.md stale-spawn-prose + WR-05 noted as observations (fixes owned by 10-02/Phase 11).
- [Phase ?]: [10-02] Four foundation guards in ONE POSIX-sh aggregator (D-04, no npm deps): guard_wr05 (two EREs over the exact 4-file scan set, frontmatter token only never prose spawn, D-08/D-09), guard_agents_bytes (WARN 20480/FAIL 28672 below the 32768 Codex cap, D-07), guard_adapter_size (byte-based WARN 3072/FAIL 4096, D-07), guard_voice (section-scoped awk-strip of Caveman prompt + word-boundary grug, D-10). Ships GREEN, read-only; fails red on violation.
- [Phase ?]: [10-02] Fail-proof harness: hermetic mirror-and-mutate plants both WR-05 grant shapes + AGENTS.md/adapter oversize + a voice marker, asserts each fails red, plus smoke-green + cmp -s config-JSON byte-identity (guards the Plan 10-03 tri-file drift). adapters.md stale Claude-Code-spawns claim corrected to uniform sequential role-load (D-09); conceptual spawn preserved (D-08); NOT in WR-05 scope.
- [Phase ?]: [10-03] 8 new config-dial keys landed atomically with LOCKED lean defaults across both JSON config files (config/ + seed/, byte-identical cmp -s): top-level `bdd`=lean; new top-level `security` object (asvs_level=L1, block_on=high); `quality.tdd`=encouraged, `quality.lint`={strict:false,autofix:true}, `quality.test_integrity`=warn, `quality.gate_enforcement`=blocking. Phase 10 seeds schema+contract ONLY; behavior wired downstream (Phase 12/14/15).
- [Phase ?]: [10-03] `quality.e2e_when` RENAMED to `quality.ui_e2e` (D-13, same enum) across all 4 sites — both JSON, the .md twin (2 sites), and 05-pr-quality-gate.md step 3 — zero `e2e_when` remaining tree-wide (T-10-03-O orphan check). `lint` kept in BOTH `mandatory_gates` AND the new `quality.lint` object (complementary, not duplicate). `test_integrity` is warn|block, never off (TINT-03 carve-out, documented clear-voice).
- [Phase ?]: [10-03] factory.config.md twin carries a dedicated "Config-dial contract (lean → enterprise)" section (D-11): per-key allowed values · lean default · enterprise escalation for all 8 keys; zero-config prose updated so absent key = lean default (SC4). `gate_enforcement` noted already-strict-at-lean (advisory is the relaxed direction, not the escalation).
- [Phase ?]: [10-04] checkConfig() enum-recognizes the 8 v1.2 dial keys ACTIVE-WHEN-PRESENT / LENIENT-WHEN-ABSENT (D-14): an invalid present value is err() (nonzero even bare) and names the key; a missing key is its lean default (no error, SC4 preserved). quality.lint is shape-checked {strict,autofix} (D-12); test_integrity enum is warn|block — disabling rejected (TINT-03).
- [Phase ?]: [10-04] validate.test.sh gains three hermetic assertions (mktemp -d from fixtures/good, no committed bad-fixture dir): asvs_level=L4 + test_integrity=off both fail red and name the key; fixtures/good (none of the 8 keys) still exits 0 (SC4); cmp -s proves config/ == seed/.grugops/ byte-identical. SC3 fully closed (schema in 10-03, recognition here).
- [Phase ?]: [11-01] Senior persona depth lands as a sharp clause woven into an existing skeleton section, paid for by compressing weak connective prose elsewhere — never a net byte addition (enforces D-04 token economy)
- [Phase ?]: [11-01] 'Flat-or-smaller' (D-04) read as 'within the plan-defined +6% guard_role_size ceiling', not 'below raw baseline'; all 7 wave-1 roles pass their ceilings and guard_voice over the 2 clear-voice safety roles stays green
- [Phase 11]: [11-02] Senior persona depth lands as a sharp clause woven into an existing skeleton section, paid for by compressing weak connective prose elsewhere — never a net byte addition (D-04 token economy); the orchestrator size outlier (banner/Routing matrix/WIP-DoR gate/XL-split/workflow table/clear-voice safety) is preserved verbatim, not normalized away (D-03)
- [Phase 11]: [11-02] All clear-voice safety surfaces deepened in plain English only — release-manager named-human deploy gate (SAFE-01), software-engineer no-fake-results, installer additive/never-overwrite/dry-run, security-nfr PASS|PASS_WITH_RISKS|BLOCKED findings; security-nfr stays guard_voice-clean; all 8 roles within +6% ceilings
- [Phase ?]: [11-03] ba-pm is the 16th and final role rewrite (PERS-01) landed with the senior BA deepening (PERS-02) in one coherent edit; senior BA judgment (INVEST, testable+measurable acceptance, measurable NFR targets, DoR rigor) woven into existing sections, paid for by compression — 2745->3291 B within the 3294 B BA-headroom ceiling (D-04)
- [Phase ?]: [11-03] DoR deepened as the single INVEST + measurable-NFR hub (D-08); INVEST-shaping became one new gated check so its matching '## INVEST shape' field was added to ticket-ready-packet.md in the same task to keep the DoR<->packet 1:1 contract (T-11-05/Pitfall 5); Given/When/Then prose line KEPT, zero Three Amigos/Example Mapping/executable scenarios across ba-pm+DoR+workflow 07 (D-09)
- [Phase ?]: [11-04] guard_voice expanded to all 16 roles (D-05); the marker refinement lands FIRST as a separate per-phrase awk gsub neutralizing /grug + grug voice/wink before the grep, so the all-16 scan ships GREEN with no orchestrator/Scribe false positive and a bare grug-smash still fails (the fence anchor is NOT re-engineered, D-10)
- [Phase ?]: [11-04] D-06 guard_caveman_preserved CAVEMAN_MARKERS = VOICE_MARKERS idioms + ^You\b — the clean caveman blocks are clipped second-person imperatives with NO literal grug idiom, so plain VOICE_MARKERS would ship RED; ^You\b is the cadence separating a real block from a sanded prose rewrite (all 16 hit, sanded prose does not)
- [Phase ?]: [11-04] D-07 guard_role_size uses locked per-file 2026-06-10 ceilings (FAIL +12% / WARN +6%; orchestrator outlier 7041/6664; ba-pm BA headroom 3294/3075) via a POSIX-sh case lookup — NOT a flat number and NOT live-computed; ba-pm at 3291B emits an advisory WARN, build stays GREEN
- [Phase ?]: [11-05] PERS-03 — WR-05 RETIRED: guard_wr05 re-verified GREEN on a fresh post-rewrite run (regen-safety, the LAST check per D-10); the spawn-grant debt marker closed in all 4 locked tracking docs (PROJECT/STATE/SDLC-audit/RETROSPECTIVE); explanatory spawn prose KEPT (D-08); SDLC audit GAP-2 row reconciled to the D-01/D-11 reframe (in-place senior deepening, no new section, terse caveman = token economy)
- [Phase ?]: [12-01] BDD-01 acceptance-contract landed: tiered selector-free ## Acceptance scenarios (Given/When/Then) block in product+QE handoffs (D-02), beside the preserved criteria bar; degrades to lean when bdd dial absent (D-01); hard no-selectors rule (D-03); strict-tier host file+runner left UNKNOWN - verify (host-agnostic)
- [Phase ?]: [12-01] D-14 scenario->trace linkage is an additive in-cell comment convention near ## Trace updates, NOT a schema/column rename of plans/traceability.md; block mirrored byte-identical across both handoffs (1:1 contract shape); no acceptance red/green evidence field here (owned by 12-04)
- [Phase 12-02]: Example Mapping (Three Amigos) hub created mirroring definition-of-ready.md (D-04): terse flat bullets + one fenced worked example, NOT a wall of text; carries the contract-vs-logic seam worked example (D-09) in the hub so it never bloats a byte-ceilinged role file
- [Phase 12-02]: Workflow 07 Three Amigos step inserted as new Step 3 (after INVEST-shape, before sizing per RESEARCH OQ2), steps renumbered 3-6 to 4-7; single dial-gated pointer line (bdd off=skip / lean=BA self-runs all three voices / strict=named; absent=lean), four-card ceremony NOT restated; Phase-11 senior-BA INVEST step untouched
- [Phase ?]: [Phase 12-03] TDD-01 workflow half: workflow 04 Step 3 carries the engineer inner loop (failing unit test -> minimal code -> green -> refactor) + double-loop rule D-08 (outer acceptance stays red until inner closes it; no second acceptance red before first green) + contract-vs-logic seam D-09 pointing to example-mapping.md; quality.tdd named inline (off/encouraged/required, default encouraged); enforcement stays single-source in gate 05 (Phase 15), no mechanical guard authored
- [Phase ?]: [Phase 12-03] D-13 light forward-pointer is an HTML comment in workflow 04 Trace updates (scenarios flow forward to UAT/release, NOT rewritten); workflows 06/02/03 untouched. impl-ready packet TDD line (D-11) under the EXISTING ## Test strategy heading in the file's reference-comment clear-voice style — read-before-coding: which units prove the behavior, which layer owns what, seam points to the hub
- [Phase 12]: [12-05] Role-enforced double-loop guardrails landed as SINGLE terse pointer lines: software-engineer.md carries the inner-loop + contract-vs-logic seam (D-09) pointing to example-mapping.md; qe-e2e.md carries the outer acceptance loop (D-07/D-08) pointing to the QE handoff scenarios block + workflow 04. The workflow routes, the role enforces; the worked example + loop sequence stay in the hub/workflow, never in a byte-ceilinged role.
- [Phase 12]: [12-05] software-engineer.md hit the FAIL ceiling on the first inner-loop+seam draft (3452B vs 3307B); followed the plan's stated fallback — seam guardrail as the one line, workflow 04 carries the loop — tightened to 3295B (advisory WARN, build GREEN).
- [Phase 12]: [12-05] AGENTS.md gained a new ### Acceptance micro-slot (D-12, RESEARCH OQ1 planner pick) valued UNKNOWN - verify; host runner names live only in a trailing HTML comment — single-source, host-agnostic, no per-stack bloat, no adapter touched.
- [Phase ?]: 12-04: Tiered test-first / red-green evidence field added to both handoffs — engineer inner-loop (implementation-handoff) + QE outer-loop (qe-handoff), reading quality.tdd (default encouraged), each with the clear-voice no-fabrication floor (UNKNOWN - verify) (TDD-02, D-07/D-10)
- [Phase 13]: [13-01] frontend-ui.md is the 17th role — a senior design-authority persona on the qe-e2e 9-section skeleton with NO spawn tool (WR-05 GREEN); framework-neutral with Vue as the worked example (D-02); no new config key (D-07); WCAG 2.2 AA bar in clear voice
- [Phase 13]: [13-01] design-authority/contract-only seam: frontend-ui authors the design contract, the engineer builds (wf 04), QE verifies (wf 05); single activation, no component code, no re-review (D-01/D-03)
- [Phase 13]: [13-01] role_ceiling for frontend-ui.md set '3969 3757' off the measured 3544B (+12%/+6%) — measure-then-set after authoring (Pitfall 1 closed); orchestrator ceiling untouched (Plan 03 owns its raise); GUARD_INPUTS mirror keeps the fail-proof harness honest for the 17th role
- [Phase ?]: [13-02] workflow 14-ui-design-to-build.md authored (UI-02): order: 14 / cadence: both, appended without renumbering 00-13 (Pitfall 6); walks design contract -> build -> five states -> WCAG 2.2 AA -> visual baseline tool-neutrally
- [Phase ?]: [13-02] reference-not-restate (D-03): workflow 14 names 04-ticket-to-pr.md (build) + 05-pr-quality-gate.md (gate) by filename using 04's verbatim 'references that ... and does not restate it' phrasing; gate step-labels absent; tool-neutral body (D-08, 0 tool names), WCAG 2.2 AA the only standard (D-09); no Phase-15 forward-pointer (OQ2)
- [Phase ?]: [13-03] UI-03 Orchestrator routing wired: ui-build classification token (15->16) + Need UI/frontend -> Frontend/UI matrix row + ui-build -> 14-ui-design-to-build.md workflow-map row appended (00-13 NOT renumbered, Pitfall 6); four terse edits added only +98B (6661->6759B)
- [Phase ?]: [13-03] orchestrator role_ceiling RAISED to '7570 7165' off the MEASURED 6759B post-wiring size (+12%/+6%, measure-then-set, trap 2 closed) — frontend-ui.md case left untouched at '3969 3757' (Plan 01 owns it); both foundation-guard scripts exit 0 GREEN
- [Phase ?]: [15-01] @types/node accepted as third dev-dep under D-05 (type-only, erased at compile); pinned ~22 to the D-03 Node-22 floor
- [Phase ?]: [15-01] tsconfig types:[node] added so tsc resolves @types/node globals/builtins; **/*.test.ts excluded from emit (Vitest runs .test.ts directly, no committed test .js)
- [Phase ?]: [15-01] D-02 freshness gate live: rebuild-to-temp + Buffer.equals, exit 0 fresh / 1 drift|error, fail-closed on broken rebuild; .gitattributes eol=lf + tsconfig newLine:lf close Pitfall 1
- [Phase ?]: [15-02] Prod-deploy guard ported byte-for-behavior to TS (hooks/guard.ts/.js): APPROVAL literal GRUGOPS_PROD_DEPLOY_APPROVED preserved, DEPLOY array diff-identical to guard.mjs, SELF_APPROVE + fail-closed fd-0 stdin parse + exit-0/JSON-deny mechanism unchanged; hooks.json repointed to guard.js (D-10)
- [Phase ?]: [15-02] guard.test.ts Vitest oracle reproduces all 26 guard.test.sh assertions + a NEW D-10 missing-artifact case (27 green) spawning the committed guard.js; guard.mjs+guard.test.sh kept as parity oracle until Plan 06; host hook auto-migration deferred to Phase 17 --migrate
- [Phase ?]: [15-03] install.sh + install.mjs collapsed into a single behavior-parity install.ts/.js (D-07); uninstall.sh -> uninstall.ts/.js (D-09); Node now the hard prerequisite, dual sh/Node byte-parity install contract retired
- [Phase ?]: [15-03] Ported install.mjs (not install.sh) as the analog — types only, every env-var/sentinel/exit-code/regex/fail-closed branch carried byte-for-behavior; sentinel strings byte-identical across the install/uninstall pair; D-11 materializeRunnable() seam reserved between seedState() and writeMarker() for Plan 05
- [Phase ?]: [15-03] install.test.ts folds install.test.sh + install.two-root.test.sh into one Vitest suite (17 pass + 1 skip) over the committed .js; carries the REQUIRED D-08 retired-parity marker (old Check 4 sh-vs-Node parity intentionally gone — Pitfall 6); old .sh/.mjs/.test.sh kept as oracles until Plan 06
- [Phase ?]: [15-04] Validator + ASVS generator + foundation-guards + kit-refs ported .mjs/.sh -> .ts at exact parity (RESEARCH Open Q4: types only, refactor nothing semantic); C3 unset-kit guard + CR-03 fail-closed-on-null preserved verbatim; full .sh/.mjs-vs-.js output diff byte-identical on the real tree
- [Phase ?]: [15-04] ASVS checklist proven byte-reproducible 3 ways (.js == .mjs output == committed file); provenance header kept verbatim so bytes don't drift, Plan 06 repoints it; checklist NOT re-committed (no-op IS the fidelity proof)
- [Phase ?]: [15-04] CHECK_ROOT env override added to the two read-only checkers so the .sh run-from-mirror hermetic idiom ports to Vitest; RED-by-design proven by planted regression; TOOL-01 stays In Progress (spans 15-06 .mjs/.sh deletion)
- [Phase ?]: [15-05] TOOL-02 kit-shipped-runnable convention PROVEN: reference-check.ts speaks the D-12 contract (exit 0/1/2 + clear-voice stdout + --json), node: builtins only, RED on a planted FORBIDDEN fixture; install.ts materializeRunnable() copies the compiled .js into the host's committed tools/grugops/ (additive/idempotent/never-overwrite), runs in a bare-Node host with no node_modules; materialization path CONFIRMED tools/grugops/ (D-11 RESOLVED); Phase 16's checker reuses materializeRunnable via the RUNNABLES table; TOOL-02 complete, TOOL-01 left In Progress (15-06 deletes .mjs/.sh)
- [Phase 15]: [15-06] TOOL-01 closed + D-13 ratified: tooling layer is TypeScript (tsc-compiled committed .js, freshness-checked); single Node-required install.ts (POSIX installer dropped, Node a hard prerequisite); dev-deps {typescript, vitest, @types/node} dev/CI-only; zero runtime deps on hosts; Node 22+ floor. 13 POSIX/.mjs originals + .test.sh oracles deleted after a green-suite gate (D-09 — nothing POSIX remains); prior HELD notes in 12/13/14-CONTEXT.md marked superseded (history preserved); human-approved checkpoint.
- [Phase ?]: [16-01] Test-integrity checker is a committed node:builtins-only near-clone of reference-check.ts (exit 0/1/2 + clear-voice + --json); validates registry format and compares --skip-count <N> against the valid-justification count; hollow placeholder-owner RED fixture proves SC3 exit 1.
- [Phase ?]: [16-01] Missing/non-integer --skip-count -> 'UNKNOWN - verify' exit 1 (D-14); expired well-formed row blocks (D-05) and does not count; valid+unexpired flaky-quarantine counts (D-04). Materialized via one RUNNABLES tuple in install.ts.
- [Phase ?]: [16-02] Two clear-voice checklist siblings added under agent-factory/checklists/ (D-06 reference-not-embed): playwright-visual-regression-recipe.md (toHaveScreenshot flake-resistance set + axe pointer, UIQA-01) + linter-recommendations.md (per-stack ESLint-flat-default/Biome-qualified/Ruff/golangci-lint table, strict --max-warnings 0 + safe-autofix CLI + quality.lint wiring + UNKNOWN-verify fallbacks, LINT-01); accessibility-checklist.md extended with @axe-core/playwright AxeBuilder .withTags WCAG 2.2 AA; both registered in 00-index.md; all three §14-free, clear-voice; validator green.
- [Phase ?]: [16-03] Convergence keystone: all gate behavior wired single-source into 05-pr-quality-gate.md — quality.lint {strict,autofix} (UNKNOWN-verify non-blocking when no linter), quality.ui_e2e referencing recipe+axe by filename, and a NEW human-only test-integrity step invoking node tools/grugops/test-skip-integrity.js --skip-count <N> branching on exit 0/1/2; no fork into 14/15, no §14 literal.
- [Phase ?]: [16-03] D-08/D-09/D-10 terminal mapping on the bounded self_fix_attempts loop: lint + UI/E2E code/a11y are agent-fixable; visual-baseline acceptance and test-integrity exit-1 are human-only and short-circuit to BLOCKED_NEEDS_FIX WITHOUT spending self_fix_attempts; gate_enforcement:advisory downgrades the action but still emits the finding loudly (TINT-03 floor = no silent accept, not a hard stop). Three terminal results preserved.
- [Phase ?]: [16-03] AGENTS.md ### Test integrity skip-count slot added (mirrors ### Acceptance): UNKNOWN-verify default, per-runner vitest/jest/pytest/go examples-only in an HTML comment, never-a-silent-0. factory.config.md dial→behavior prose added by enriching existing quality.* Meaning cells — ZERO new keys, JSON twin byte-unchanged (Pitfall 6); .grugops/test-skips.md registry path is a fixed convention (D-01), not a config value.
- [Phase ?]: [17-01] Wave-0 keystone: 3 mode flags (--migrate/--update/--prune-old-kit) RECOGNIZED only (NOT wired; Plans 02/03 own the branches), any other unknown arg still exits 2 (T-17-01-AP); single-source backup primitives isoStamp()/dirsSameContent()/backupIfDiffers() — differs-only no-op (D-09), DRY_RUN-safe, clear professional voice; copyKit(retainBackup) default path behaviorally unchanged (baseline idempotency + two-root cases green)
- [Phase ?]: [17-01] D-13 honored — no install.sh; modes are flags on the single TS installer, install.js rebuilt + freshness-green; makeOldLayoutFixture() plants config at BOTH the v1.0 in-repo AND opt-in repo-root (D-04) locations so Plan 02 handles both; MIGR-01/UPD-01 deliberately NOT marked complete (satisfied once --migrate/--update are wired + verified in Plans 02/03)
- [Phase ?]: [17-02] --migrate (MIGR-01) is single-source orchestration (D-02): detectOldLayout classifies + migratePreSteps relocates (config-move BOTH legacy locations D-04, in-repo-kit backup, symlink-unlink LANDMINE Pitfall 1) then the branch FALLS THROUGH into the unchanged install run — no forked path
- [Phase ?]: [17-02] symlink-corruption LANDMINE (Pitfall 1/T-17-02-SYM) FIXED: migratePreSteps rmSync(force) any isSymlink resolver-adapter dest BEFORE materializeAdapter, proven byte-unchanged source-clone by a RED-by-design case; never writeFileSync through a live symlink
- [Phase ?]: [17-02] D-04 config-path discrepancy RESOLVED as HANDLE-BOTH: migrate checks both the v1.0 in-repo agent-factory/config/factory.config.json AND the repo-root factory.config.json, carrying whichever exists forward to .grugops/ (only-if-absent) and leaving the original as a timestamped .bak
- [Phase ?]: [17-02] SC3 restore is the user's DOCUMENTED MANUAL .bak rename (README), NOT new uninstall logic — uninstall.ts gained only a clear-voice comment (no new flag, no migrate-rollback code); the SC3 snapshot is scoped to the user-owned agent-factory/ tree since migrate replaces the grugops .claude adapters in place
- [Phase ?]: [17-03] --update is kit-home-only (D-05): branches BEFORE the self-checkout guard, calls only updateKitHome()=copyKit(retainBackup=true), never writes a target; retains the displaced kit as agent-factory.bak.<ISO> when it differs (D-06) / no-op when identical (D-09); a downgrade warns naming both versions then PROCEEDS (D-07)
- [Phase ?]: [17-03] --prune-old-kit is the single opt-in deletion path (D-10): anchored GRUGOPS_BACKUP_SUFFIX (.bak.<ISO>, NOT *.bak — Pitfall 5) + isProtected()-style guard mirroring uninstall.ts; removes only grugops backups in both roots; the default install path never prunes (never-delete-first)
- [Phase ?]: [17-03] TDZ class fixed (Rule 3): the early --update / --prune-old-kit branches reached const-arrow helpers (report/mkdirp/sameContent/isoStamp/GRUGOPS_BACKUP_SUFFIX) before init; relocated them above the doctor (mirrors the MAT_* relocation). The sameContent TDZ silently broke the D-09 differs-only no-op (every --update forced a backup)
- [Phase ?]: [18-01] DOCS-01 catalog generator: self-discovers 17 roles + 16 workflows via readdirSync; read-only parse; D-08 byte-stable ordering; D-09 workflows 12/13 cadence -> UNKNOWN - verify; fail-closed before any partial write; catalog source links are repo-root-relative to keep the file free of '..'
- [Phase ?]: [18-02] DOCS-02 catalog freshness gate is STANDALONE (own freshness:catalog package.json script), NOT folded into check-foundation-guards.ts (D-07); guards byte-unchanged. Mirror-spawn regen (cpSync generator .js + roles+workflows into a temp tree, spawnSync so OUT stays a fixed literal, D-06 path-traversal-safe), Buffer.equals byte-diff vs committed docs/catalog/README.md, fail-closed: non-zero regen ⇒ exit 1, never fresh (T-18-06).
- [Phase ?]: [18-02] Rule 1 fix: the fail-closed RED fixture must use a NON-underscore bad-role filename (the generator D-03 _-prefix filter silently drops _-files, vacuously passing the regen); the no-success assertion targets the success-only marker 'matches a fresh regeneration' since the fail-closed message also contains 'catalog fresh'.
- [Phase ?]: [19-01] Tier-1 oracles live single-source in scripts/check-uat-oracles.ts (standalone aggregator + import.meta entry guard, D-07); foundation-guards aggregator imports+invokes the three and folds uatOracleFails() into FAILS so it fails closed (UAT-AUTO-05)
- [Phase ?]: [19-01] B3 wording oracle asserts three SEMANTIC beats per file via tolerant per-beat lookahead regexes (beat2 tolerates STATE.md guard_wr05 (...sh) in Phase 10), NOT the verbatim P8->P10->P11 slug
- [Phase ?]: [19-01] A2 wiring oracle never references GRUGOPS_PROD_DEPLOY_APPROVED (0 refs); A3 parity surfaces the still-pending-human CC-native column as advisory WARN, never confirmed (no-fabrication)
- [Phase ?]: [19-02] Tier-2 E2E harness gates every live assertion on a fail-closed claude auth status probe; absent/unauthed emits a LOUD distinct LOUD_SKIP_MARKER (never a silent green). BLOCKER 2 proven by a -t loud-skip stubbed-probe test asserting the exact sentinel.
- [Phase ?]: [19-02] Tier-2 lane carries NO new dial key (self-gates on its own auth probe); stays dev/CI-only out of the default test green path; zero new devDependency. Both lanes referenced single-source in 05-pr-quality-gate.md (no fork into 14/15).
- [Phase ?]: [19-03a] B3 wording UAT (11-HUMAN-UAT.md scenario 3) flipped to [passed] strictly from the captured node scripts/check-uat-oracles.js real run (exit 0, oracleWr05Wording PASS) — never hand-set; UAT-AUTO-04 left IN PROGRESS (jointly owned with 19-03b)
- [Phase ?]: [20-01] refs YAML-list parsing: extend the existing flat key:value frontmatter parser minimally for a refs: list block (single-line comma form also accepted) — zero new dependency (resolves RESEARCH Open Q1)
- [Phase ?]: [20-01] derived filenames index.md + index.jsonl (folder-relative); JSONL line is event-only (8 provenance fields, fixed key order, body excluded)
- [Phase ?]: [20-01] context-io.ts is the ONLY sanctioned shared-context write path: per-note-file + atomic temp-then-rename to a FRESH unique path; Windows unlink-then-rename branch confined to the single-writer freshness-gated index.* regen; markdown notes/ is SoT, index.* derived/freshness-gatable
- [Phase ?]: [20-02] claimTask(queueRoot, task, by): atomic mkdirSync claim, EEXIST=lost (false) distinct from rethrown ENOENT/EACCES; claim.md is the now-running registry
- [Phase ?]: [20-02] sweepStale: explicit generous wall-clock TTL reclaim, caller-supplied TTL, NO pid/host liveness (PAR-05 deferred)
- [Phase ?]: [20-03] freshness:context drift gate: per-task mirror-spawn regen via context-io.js render then Buffer.equals byte-diff committed vs fresh, fail-closed (non-zero regen/unreadable/mismatch to exit 1, never fresh); markdown notes/ win, gate never edits them; realpathSync the temp mirror so context-io.js isMain CLI guard fires on the macOS /var symlink (SCTX-03, SC-4)
- [Phase ?]: [20-04] guard_context_writes (SCTX-05) registered as a clone of guard_wr05 in check-foundation-guards.ts — explicit CTX_SCAN (17 roles + 16 workflows, never repo-wide), CTX_WRITE_RE matches a write TOKEN (writeFileSync/appendFileSync/Write/redirect/echo) co-occurring with .grugops/context/ in either order, not the prose word 'write'; folds into the single-source §14 gate (no fork). Calibration tests target workflow files (no byte ceiling) to isolate the proof.
- [Phase ?]: [20-04] .github/workflows/ci.yml created honestly (did not exist — RESEARCH [ASSUMED] was false) — os matrix [ubuntu-latest, windows-latest] on Node 22, vitest with the live e2e lane excluded so the SC-2 unlink-then-rename Windows branch runs on a real Windows runner; freshness+guards on ubuntu; true-NFS atomicity left UNKNOWN - verify (DOGF-02/Phase 26).
- [Phase ?]: [21-01] Admission surface = two functions (validate pure; admit() the only context-reading path, D-10); GREEN-verdict contract = kind:finding + by:§14-gate + refs includes §14-gate#<id> + body READY_FOR_HUMAN_REVIEW + live; CLI verb = admit
- [Phase ?]: [21-02] §14 gate emits a by:§14-gate green verdict via context-io.ts emitVerdict on READY_FOR_HUMAN_REVIEW ONLY; unique node:crypto per-run id (not ticket id) is the §14-gate#<id> stamp downstream findings reference (D-03/D-04)
- [Phase ?]: [21-02] VFY-04 honest by reference: verify->regenerate pins to existing Step-4 self_fix_attempts (no new dial, D-12); non-green emits no green verdict, refused finding degrades to UNKNOWN - verify (D-11); single-source preserved (D-15), guard_context_writes green
- [Phase ?]: Phase 21 Plan 03: WF16 (16-context-read-write.md) is the single-source context I/O protocol; all 17 roles carry one terse pointer (D-13/D-14, SC-3 honestly TRUE)
- [Phase ?]: 9 role-size FAIL ceilings bumped in lockstep for the WF16 pointer (~189 B), +12%/+6% (ba-pm +20%/+12%); committed guard .js freshness-checked (D-07)
- [Phase ?]: [21-04] CR-01 closed: parseNote normalizes CRLF/CR to LF before the fence match so a git-autocrlf (Windows) green verdict admits its finding identically to LF; RED 3e4991a GREEN 51f3b24 freshness 0
- [Phase ?]: compactor.ts is a read-only carve-out invariant checker over (raw thread -> promoted notes); never summarizes, forks no writer — promotion stays in appendNote, re-verify in admit (Phase 22 D-01/D-02/D-12)
- [Phase ?]: context.compaction dial (aggressive|balanced|retain-raw; lean default aggressive) tunes body verbosity only; durable note set + carve-out fields are un-dialable at every value (D-05)
- [Phase ?]: WF18 single-source compaction protocol: order:18 (Pitfall 2), references WF16+§14-gate (D-10), restates nothing; the additive WF18 role pointer re-baselined guard_role_size for 5 roles per the Phase-21 WF16 convention
- [Phase ?]: [22-04] CMP-02 carve-out is now an id-keyed exact 1:1 match on a frozen id: field ALONE; verifiedKey Set + findCounterpart tuple fallback DELETED; required-survival set is ASYMMETRIC (currentState folds out only soft non-verified notes; verified findings + failed-attempts survive unconditionally); promoted-side supersedes never authorizes a drop; readNoteFields rejects a duplicate provenance key on the oracle read path; 7 held-out RED-first cases incl. FORGED-FOLD + RAW-FOLD-VERIFIED
- [Phase ?]: 22-05: oracle unified — FA + durable notes share one id-keyed byte-equal pass; CR-03 + CR-01 closed (RED→GREEN proven against the committed .js)
- [Phase ?]: 22-05: FA survival/identity keyed on the frozen id, not the body FA-token (WR-01); compactor read path adopts the single exported context-io.parseNote (IN-02)
- [Phase ?]: [22-06] CMP-02 round-5 shared-layer IN-02 completed; 4th line-shape/parser-projection-drift bypass closed with RED to GREEN against committed compactor.js
- [Phase ?]: 22-07: CMP-02 5th bypass (multi-note thread file) closed via shared splitNotes + per-note readNoteDir keyed <file>#<n>; IN-01 noteId unified; RED→GREEN vs committed .js.
- [Phase ?]: 22-07: splitNotes boundary = column-0 --- + an id: line (subset of parseNote's recognized lines so carved==parsed, no drift); body --- / embedded ---key:value--- block is NOT a boundary (6th-bypass guard).
- [Phase ?]: 22-07: WR-01 fail-closed anchored on the un-fenced LEADING region (scratch-then-fence); read-path-only — write representation + readContext untouched; WR-02/WR-03/broader-IN-02 deferred.
- [Phase 22]: 22-08: Fork A (read-path-only) splitNotes fail-closure — recover OR refuse, never silently absorb; the safety floor is fail-closure, broadened recognition is a usability layer on top
- [Phase 22]: 22-08: note boundary keyed on an id-bearing frontmatter run so a kind-first note is recovered while an id-less embedded body fence stays body (round-5 win preserved)
- [Phase 22]: 22-08: isRecognizedFrontmatterLine single exported source-of-truth grammar shared by parseNote + splitNotes (no drift); writer-order guard pins composeNote/composeThreadNote field order
- [Phase ?]: 22-09 round-8: UNIFY splitNotes' boundary with parseNote (boundary iff parseNote(region) non-null AND id-bearing); looksLikeFrontmatterLine(lines[i+1]) + opensIdBearingRun removed as authority (grep==0, .ts+.js); 7th CMP-02 silent-absorb bypass + the CLASS closed (parseNote-oracle fuzz); Fork B frozen.
- [Phase 23]: 23-01: queue config is a NEW top-level object sibling to wip_limits (D-06/D-07: queue.wip_limit = concurrent agent WIDTH, distinct from per-column wip_limits board flow) — byte-consistent across config.json + seed + documented in the .md twin
- [Phase 23]: 23-01: now-running render lives in claim.ts and REUSES sweepStale's first-at-trusted / multi-at tamper discipline — a forged second at: line is skipped, never a trusted row, no permissive multi-match parser (T-23-01); queue freshness is a dedicated standalone gate re-rooted at .grugops/queue/ (Pitfall 5)
- [Phase ?]: [24-03] plans/traceability.md migrated onto note refs (D-01 Option A): survives as a deterministic render of note refs (Requirement|Code|Tests|UAT|Release keyed by ticket id, emitted verbatim), gated fail-closed by a standalone freshness:traceability twin of now-running-freshness (D-03)
- [Phase ?]: 24-04: folded the --migrate plans/handoffs/ backup into the existing v1.2 migrate orchestration (D-17); backupDir is never-delete-first, aborts on .bak collision (D-18), no content conversion (D-19), DRY_RUN/idempotent (D-20)
- [Phase ?]: 24-04: removed seedState plans/handoffs/ mkdir + the plans/handoffs doctor ref in lockstep (MIGR-02) — fresh installs leave the dir absent, --check still green
- [Phase ?]: 25-01: readGovernanceConfig fails OPEN to lean (reader never throws); the 25-02 hook fails CLOSED on a matched admit, not the reader
- [Phase ?]: 25-01: the governance reader returns present values verbatim (no allowed-set validation) so the 25-03 floor-sweep can prove a bogus value still refuses
- [Phase ?]: 25-03: admit() D-04 in-script refusal is the weaker self-settable tier (D-05); the un-forgeable primary is the Plan-25-02 hook
- [Phase ?]: 25-03: GOV-02 ledger writes one fixed-key JSONL admission RECORD (id/kind/by/severity/verified_by/disposed_by/at) under retained, nothing under git; never the note body, separate from compaction (D-09)
- [Phase ?]: [25-08] Structural admit-SHAPE detection via an ALLOWLIST tokenIsFinalLiteral (^[A-Za-z0-9/._:=,-]$ + raw free of $/backtick), NOT a denylist — catches extglob/any future metachar without enumeration; SC1 NOT declared until the independent red-team reproduces it (D-12)
- [Phase ?]: [25-08] JS_RUNNERS {bun,bunx,deno,ts-node} is a distinct JS-execution-capability set (NOT a COMMAND_MODIFIERS/LAUNCHERS widening); scripts/context-io.ts byte-frozen; NEW disclosed extglob-fragmentation residual (extglob + dynamic command-sub word / quoted eval body) flagged for the red-team
- [Phase ?]: [25-09] Move-the-gate (D-01): zero-dep stdio MCP server mcp__grugops__propose_note wrapping admitAndAppend replaces the parsed-shell-string proxy; shell-obfuscation family gone by construction. Server is NOT the gate (no approval env); per-note gate is the 25-10 per-call hook. W-A single-source isGatedNote+isHighSeverityRole imported by both; admit() W-B byte-frozen; exactly 3 new exports; appendNote optional precomputedId keeps ledger id == on-disk id.
- [Phase ?]: 25-10: GOV-01 gate moved to the structured channel (D-01) — admission-guard is a per-call PreToolUse gate on mcp__grugops__.* reading final tool_input; the command-string parser is DELETED; a gated finding needs fresh env GRUGOPS_ADMISSION_APPROVED_BY=<name> AND verified_by===human:<name> (D-07); independent red-team (25-11) is the closure gate, not the green suite (D-12)
- [Phase ?]: 26-01: oracleParity replaced by real on-disk oracleDualPathEquivalence via single-source comparator; DOGF-01 deterministic half green; retirement flip still evidence-gated on a live run (D-01)
- [Phase ?]: DOGF-03 cost harness defaults to UNKNOWN - verify; no numeric field populated; cost never gates the phase (D-10/D-11)
- [Phase ?]: 26-04: A3-live retargeted onto on-disk verdict-string equivalence (D-05); FROZEN_HANDOFFS + deleted-filename loop removed (Pitfall 5/Loud Flag 2)
- [Phase ?]: 26-04: added gated A3-live-N — N real claude dispatches vs one shared queue+context root assert N un-clobbered notes + claim-once (D-09, Tier-2 confirmation only)
- [Phase ?]: 26-04: human runbook dual-path artifact retargeted onto shared-context notes + frozen verdict; captured date+verdict is the D-01 retirement evidence
- [Phase ?]: KIT-01: scripts/kit-model.ts is the sole filesystem-derived authority for the role/workflow corpora; kit root is an explicit parameter (D-22), and the module throws rather than returning an empty set (D-21 tier 1)
- [Phase ?]: KIT-03: guard_referential_integrity enforces grant u {coordinator} == adapters == roles with no exception list, and is RED against the live tree until plan 27-06 lands the 17 adapters
- [Phase ?]: D-17 upheld: roleCeiling() stays hand-listed as a measurement baseline that already fails closed on an unknown role; deriving it would convert a fail-closed table into a silently-widening one
- [Phase ?]: Installer/uninstaller derive their kit sets by readdirSync of $GRUGOPS_SRC (D-18) — the installer stays self-contained and does NOT import scripts/kit-model.ts
- [Phase ?]: Materialize-vs-copy routing is decided by the resolver slot line in the source body (D-06), not by filename — so all 17 adapters become resolvers with no exception list
- [Phase ?]: Uninstall removes only the kit-source set INTERSECTED with target contents; an underivable source returns null and fails loud rather than deleting (T-27-06/T-27-09)
- [Phase ?]: The guards-side spawn-grant constant is renamed SPAWN_GRANT_SCAN; the former identifier now appears in exactly one file (check-uat-oracles.ts), including in comments
- [Phase ?]: adapters.md stays out of the spawn-grant scan (D-09) by shape rule, not by omission from a list
- [Phase ?]: A coverage increase that surfaces a real violation is fixed in the offending TEXT, never by narrowing the scan set or weakening the safety predicate
- [Phase ?]: Deletion detection lost to derivation is restored explicitly: a non-empty floor reporting both counts, plus SKILL_COUNT for the one set the KIT-03 oracle cannot cover
- [Phase ?]: 27-04: extension stripped at the validator's call site, never by changing kit-model's pinned .md-bearing return shape
- [Phase ?]: 27-04: no cardinality assertion inside the validator (it runs against arbitrary kit roots); counts stay in guard_kit_counts, deletion signal in the KIT-03 oracle
- [Phase ?]: 27-04: Assertion 3 restated as a two-sided derived predicate keyed on the resolver slot — a hand-written adapter naming $GRUGOPS_HOME without a slot now fails red
- [Phase ?]: 27-04: deriving a set restores its fail-red branch explicitly — check-kit-refs refuses an empty adapter set rather than passing over nothing
- [Phase ?]: Byte ceilings are measurement baselines: trim the file, never raise the ceiling (27-05 took 1085 B of prose rather than touch 7570/7165)
- [Phase ?]: Spawn instructions key on Agent-tool availability, not on a host CLI name (D-04) — corrected in both Responsibility 4 and the caveman prompt block
- [Phase ?]: agent-factory/README.md carries no depth or width claim — verified by reading and grep, left unedited (resolves the 27-RESEARCH structural-parallel assumption)
- [Phase ?]: 27-06: capability baseline is `read edit shell` for all 17 roles; `web` only for architect-design and security-nfr (D-11 fixes the mechanism, the per-role assignment is the implementer's)
- [Phase ?]: 27-06: guard_voice grug-meta plant re-hosted from security-nfr.md (16 B from red) to agents-md-scribe.md — a voice test must not be charged against a role's size budget
- [Phase ?]: 27-06: coordinator body omits the Orchestrator's classify/decompose/schedule/gate/sweep spine (the role file owns it) — generated coordinator adapter measures 2951 B inside the 3072 B pointer warn tier
- [Phase ?]: [27-07] Adapter-name collision compares case-insensitively — a role pair portable only to Linux is refused on every platform (APFS/NTFS silently collapse the two adapters)
- [Phase ?]: [27-07] Adapter description is emitted as a double-quoted YAML scalar; the derived role prose carries colon-space, which a plain scalar cannot hold
- [Phase ?]: [27-07] The KIT-03 RED regression fixture is CONSTRUCTED (brokenMirror), never inherited from the live tree — plain mirror() tracked the live adapters and went green with them
- [Phase ?]: One retired-vocabulary module (dead-vocabulary.ts) serves two justified consumers; no second list
- [Phase ?]: guard_adapter_body reads fence-stripped AND whitespace-collapsed text so no verdict depends on line wrapping
- [Phase ?]: The packaging template states the memory sentence in live prose, so one uniform rule covers all 25 bodies with no per-file exemption
- [Phase ?]: guard_wr05 asserts tier-announcement presence, never a settings-file entry (D-01: none is written into a user repo)
- [Phase ?]: [27-09] install/README.md entry-tier section appended as §6 (not inserted as §4) — inserting would renumber Safety §5 and invalidate the hooks/guard.ts:83 cross-file citation; a forward pointer near the top preserves discoverability
- [Phase ?]: [27-09] settings-key allowlist parity written as UNKNOWN - verify in both install/README.md and adapters.md — the platform states the enumerated-allowlist rule for the --agent flag only; D-01 removes the key from the install path so nothing depends on the answer
- [Phase ?]: [27-09] SPAWN-03 NOT marked complete — documented + in-repo halves green, runtime half (session header names @grugops-orchestrator; a role agent actually runs) NOT PERFORMED and recorded as UNKNOWN - verify with reproduction commands; marking it complete on a green suite would repeat the defect this phase exists to fix
- [Phase ?]: Recursion is the module contract for the adapter set (27-10): Claude Code discovers .claude/agents recursively and takes identity only from frontmatter, so a non-recursive derivation leaves loaded files outside every guard
- [Phase ?]: No agent-adapter cardinality constant exists and a later phase must not add one (27-10): the KIT-03 oracle already pins that number; SKILL_ADAPTER_COUNT is the deliberate exception because a skill has no role to compare against
- [Phase ?]: A nested agent adapter is refused by a named finding in guard_adapter_size (27-10) — the derivation sees it and the guard says so; silence is not a policy
- [Phase ?]: Wire a gate at BOTH ends — CI step + a test file that spawns it — so a workflow refactor cannot silently un-gate it (SPAWN-02)
- [Phase ?]: adapters-freshness splits SCRIPT_ROOT (committed twins under test) from KIT_ROOT (tree judged, CHECK_ROOT-overridable); CHECK_ROOT is stripped from the mirrored generator's env
- [Phase ?]: KIT-02 stays open — 27-13 (installer/uninstaller) still carries its own adapter derivation; SPAWN-02 marked complete
- [Phase ?]: SPAWN-04/KIT-03: the grant is read from a reconstructed frontmatter VALUE through one module; the two line-anchored expressions and the marker expression are DELETED, not extended
- [Phase ?]: A frontmatter parse failure is a discriminated arm and its own guard finding — it can never read as an absence of a grant
- [Phase ?]: Duplicate frontmatter keys: neither wins; every occurrence is retained and the grant predicate tests all of them, because discarding one is a bypass
- [Phase ?]: The spawn grant is a FRONTMATTER fact — scoped to the tools keys; a token in a description or in body prose is documentation, not a grant
- [Phase ?]: Installer and uninstaller now hold ONE fail-loud contract: null on an unreadable source directory, [] on an empty one, and each reported distinctly — a completion banner is withheld over any verify finding
- [Phase ?]: The installer's deliberate second adapter derivation (D-18 locked) is bought back by a conformance assertion against kit-model — set equality AND integer cardinality — never by an import
- [Phase ?]: tools/ is left in place and reported as left: grugops owns tools/grugops/, not the generic directory name a project likely owns
- [Phase ?]: The positive half is anchored to the FULL generated sentence and counted exactly once — a fragment substring test is satisfied by anything that mentions the topic
- [Phase ?]: When one predicate is right but its input is wrong, split the scan set by input rather than weakening the predicate
- [Phase ?]: A vacuity floor must be written over the quantity whose disappearance it exists to catch, never over a total that always includes a constant
- [Phase ?]: Pin a floor with a case asserting its OWN finding text — a case keyed only on the exit code passes on another guard's failure
- [Phase ?]: [27-15] The shipped command is `/grugops`, confirmed from the tree (7 skill dirs + their name keys), not adopted from the finding; `/grug` exists in no install form. Four surfaces now agree with identical inline-code formatting.
- [Phase ?]: [27-15] The coordinator adapter BODY is emitted from an inline string in scripts/generate-role-adapters.ts, NOT from the packaging template — the plan named three sources, the real count is four. Correcting only the template leaves the shipped body stale while adapters-freshness stays green (it compares against the same stale generator).
- [Phase ?]: [27-15] TIER_BEATS gains a sixth beat pinning the reduced-tier command name, plus an optional per-beat `why` clause (default preserves the five original findings byte-identically). Pinned TO the shipped command via an arbitrary-wrong RED case, not merely AGAINST the stale token.
- [Phase ?]: [27-16] SPAWN-03's observable half is discharged by one command (scripts/coordinator-resolution-precheck.js); its runtime half stays unperformed and lands in 27-SPAWN-03-RUNTIME-EVIDENCE.md, shipped empty and marked unverified
- [Phase ?]: [27-18] A YAML reference construct in a value position is a parse artifact, refused by name — never resolved (a second grammar with more surface) and never read as plain text (the silent no-grant arm). CR-01.
- [Phase ?]: [27-18] A safety predicate's alphabet must come from the grammar's SPEC, not be hand-chosen. The review-suggested `[A-Za-z0-9_-]` anchor-name charset was itself a live bypass (YAML 1.2 allows any non-space non-flow-indicator char); set-literal drift in a character class.
- [Phase ?]: [27-19] Identity has ONE authority: the frontmatter `name` key. KIT-03's filename-keyed set 2 is legal only because the mapping to that key is asserted first (CR-02); coordinator-resolution-precheck.ts already resolved by name, so the two consumers now agree.
- [Phase ?]: [27-19] A `name` key with anything other than EXACTLY ONE value is refused — self red-team proved reading `[0]` let a matching decoy hide the real identity while the gate printed ALL CHECKS PASSED. Pin the cardinality of the answer, not just its value.
- [Phase ?]: [27-19] Expected adapter name is the filename stem, NOT AGENT_PREFIX joined to it — the review's suggested patch double-prefixed and would have failed all 17 shipped adapters.
- [Phase 27]: 27-23 (WR-03): the adapter generator's local frontmatter grammar is DELETED — it reads through scripts/frontmatter.ts, the single authority, and the 17 shipped adapters are byte-identical after the switch
- [Phase 27]: 27-23: two of WR-03's three divergences were NOT fail-closed as the review rated them — the no-space shape shipped a full six-tool line and the duplicate-key shape shipped the LAST value, both exiting 0; measured on the pre-change committed .js
- [Phase 27]: 27-23: three distinct generator refusals for three distinct facts (unreadable frontmatter / no capabilities key / N capabilities keys); the present-but-empty wording is retained verbatim so the committed RED case still pins
- [Phase 27]: 27-23 (IN-01): adapters-freshness registers cleanup on process exit immediately after mkdtempSync; the explicit cleanup() calls stay because 'exit' does not fire on a signal or process.abort()
- [Phase 27]: 27-23 (IN-02): check-kit-refs.js and validate-agent-factory.js now have their own CI steps; validate-agent-factory needs VALIDATE_KIT_ROOT set explicitly (the C3 no-false-green guard gives it no default)
- [Phase 27]: 27-23: the gate's mirror twin list stays hand-written (deriving it would be a second grammar inside a build-safety gate) but the oracle's scratch() now DERIVES the generator's import closure — asymmetric on purpose, and the gate's direction is fail-loud
- [Phase ?]: 27-21 (human, blocking checkpoint): option-a — a run that printed the INCOMPLETE banner exits 3. Ladder: 0 complete, 1 refused/aborted, 2 bad usage (already in use at install.ts:100 / uninstall.ts:71 — the plan's claim that option-a 'reserves 2 for a usage error that does not exist yet' was factually wrong), 3 incomplete. Chained consumers that proceed today now stop; accepted knowingly.
- [Phase ?]: [27-20] The tier-beat ZERO arm keeps its existing wording byte-for-byte — a finding's wording is a CONTRACT with the eight cases that pin it; the split gains a >1 arm rather than churning the message.
- [Phase ?]: [27-20] An unterminated construct extends to EOF and is never emitted — ONE rule for both strippers, taken from stripFencedBlocks' own stated unterminated-fence treatment rather than invented as a second heuristic.
- [Phase ?]: [27-20] Absence and emptiness are two findings, never one silence: the tools floor has both arms, reusing 27-19's split on the name key. What the platform does with a null allow-list is UNKNOWN and not the guard's to guess.
- [Phase ?]: 27-22: file-ness in install.ts's source derivations is statSync's, matching kit-model and the platform (WR-02)
- [Phase ?]: 27-22: mapping literals are parsed once, with a declared-vs-parsed cardinality refusal; the literal count stays as the somebody-added-one forcing function (WR-04)
- [Phase 27]: 27-24: `!` joins `&`/`*` in frontmatter.ts's YAML_REF and ONE leading tag is stripped at every node start — a tag is a node property this module does not resolve, so a tagged reference is refused for the same reason a bare one is (CR-01 round 2).
- [Phase 27]: 27-24: WR-03 (the refused-product's titling / axis-completeness question) is deliberately out of scope for gap-closure round 3 — the case was not retitled and the product was not restructured beyond adding rows and raising pins.
- [Phase ?]: Set-literal inventory entry 10 RETIRED, not renumbered — entries 14/15 are cited by number in install.test.ts and the phase plans (plan 27-25)
- [Phase ?]: WR-01 closed: the allow-list key gets the cardinality arm its sibling name key already had; the two-different-key-names adjacency is dispositioned REFUSED as its own finding.
- [Phase ?]: guard_wr05's tools-floor loop widened from AGENT_ADAPTERS to SPAWN_GRANT_SCAN so one arm covers the skill surface; absence and emptiness keep their agent-only scope behind an explicit isAgentAdapter gate.
- [Phase ?]: 27-27: one cycle answer (a per-path ancestor stack) at BOTH recursive walk sites — bounds recursion without narrowing the set; the two sites name each other but do not import across the install/ to scripts/ boundary (D-29, CR-03).
- [Phase ?]: 27-28: the uninstaller's self-checkout marker pair is install/install.ts + agent-factory/VERSION — agent-factory/VERSION alone is insufficient because README §1's minimal path puts it in ordinary target repos
- [Phase ?]: 27-28: refuse at the TARGET boundary rather than widening isProtected() to cover .claude/ — .claude/ is the directory a normal reversal legitimately empties
- [Phase ?]: D-30 implemented as the escape ALLOWLIST inversion, NOT the review's proposed NUMERIC_ESCAPE regex — grep -c NUMERIC_ESCAPE in scripts/frontmatter.ts is 0
- [Phase ?]: The escape allowlist reached only 3 of 5 application points after the first draft; scanEmbeddedDoubleQuoted closes the flow-item and plain-continuation points by VALIDATING a double-quoted region inside a composite value without resolving it (Rule 2, caught by writing the application-point rows before believing the fix)
- [Phase ?]: keysGrantedAgentNames' D-32 contract change propagated to a FOURTH call site the plan did not list — scripts/coordinator-resolution-precheck.ts — branched explicitly rather than folded into the no-names arm (Rule 3)
- [Phase ?]: KIT-03 and SPAWN-04 deliberately NOT marked Complete in REQUIREMENTS.md: plan 27-30 also carries both and has not executed, and round-4 verification has not run
- [Phase ?]: D-34: a leading YAML directive line is refused BY NAME and POSITIONALLY (no lookahead), closing the second silent-SUCCESS arm in the frontmatter reader (IN-02). Honest-pending: platform inertness stays UNKNOWN - verify.
- [Phase ?]: The agent-adapter scoping gate is proven load-bearing by a negative control plus a captured failure against a gate-removed build (IN-01).
- [Phase ?]: KIT-03 and SPAWN-04 STILL not marked Complete after 27-30: both plans carrying them (27-29, 27-30) have now executed, but round-4 verification has not run and plans 27-31/27-32 remain. Marking them here is the exact revert wave 1 had to make.
- [Phase ?]: D-35: the work bound is a SEPARATE mechanism from the per-path cycle answer — MAX_WALK_ENTRIES=10000 as a per-walk tally at both walk sites, reported by the installer and thrown by the kit-set authority
- [Phase ?]: D-36: the cycle arm names the path it declined to descend into — reported in install/kit-source.ts, thrown in scripts/kit-model.ts, AMENDING D-29's kit-model half (the shipped 'yields the REAL member set' case is now a named-throw case)
- [Phase ?]: D-37: the self-checkout marker pair collapses into ONE exported SOURCE_MARKERS constant plus hasSourceMarkers() in install/kit-source.ts; both binaries import it, neither keeps a literal, and it names the RUNTIME artifact install/install.js rather than the TypeScript source
- [Phase ?]: D-37's forcing function is a read-only case over the REAL repository root walking the IMPORTED constant and asserting the count as a number — a fixture that manufactures its own stub proves the predicate and never proves the constant
- [Phase ?]: Only the marker half is shared; each binary's path-equality half stays local because uninstall.ts normalises with resolve() and install.ts does not, and merging them would silently pick one behaviour for both
- [Phase ?]: D-38: the stale file-count rationale for the duplicate walk is DELETED not softened, and the equality it appeals to becomes two cases — member equality over the two-path fixture, same-path-named refusal over the cycle fixture
- [Phase ?]: IN-03 closed as documentation only: the always-on self-checkout refusal is a mechanical safety check, so documenting that DRY_RUN does not exempt it is the fix, not weakening it
- [Phase ?]: D-44 implemented: the delimiter region holds ONE total classifier (legal | refuse | not-a-delimiter) consumed through a compiler-checked never-branch at both call sites; the two-arm refusal shape, isLegalDelimiter and allDeclaredWs are all DELETED. All 8 measured composite spellings refuse by name at BOTH positions; the composite's misleading opened-and-never-closed diagnosis is gone; a composite-delimiter rogue grant on skills/grugops/SKILL.md flips the foundation gate from exit 0 ALL CHECKS PASSED to exit 1 naming the file.
- [Phase ?]: D-45 implemented: the pinning corpus is a 9x4x6 cross-product over three position-and-token families (648 cells) enumerated as data, with the expected verdict a pure function of axis labels whose non-circularity is CHECKED (source names no module symbol) and cross-checked by a 13-row independent truth table. 368 of 648 cells were RED against the pre-fix committed .js, 0 after. DELIMITER_ROWS' arm tag was RESTATED as the verdict kind and made load-bearing, not dropped.
- [Phase 27]: D-48 implemented: quote state is a property of the YAML SCALAR, not of the physical line; CR-01, WR-01 and the continuation-JOIN direction closed by one change (27-39)
- [Phase 27]: The carry is GATED ON THE NODE START: a quote is only a quote where a node may begin. An ungated carry merged sibling list items in 10 real files via a plain-scalar apostrophe (27-39)
- [Phase 27]: D-49 implemented: a fourth sweep axis enumerated over a construct that spans lines; 27 cells RED before with ZERO in the line-1 column, 0 after (27-39)
- [Phase ?]: D-50 implemented (27-40): WR-02 and IN-02 both closed — one extra LABEL on the leading run (three kinds: none/indentation/residue) and one condition on the flush. The failure class is new: the five before it got the legal SET wrong; this one got the QUESTION wrong — it asked whether a line begins with a payload without first asking whether the line is at a delimiter POSITION at all.
- [Phase ?]: The leading-run label is THREE-way, not the plan's two-way split: the EMPTY run is its own kind, because a vacuously 'entirely declared whitespace' empty run would route `--- foo` and `----` at the closing position out of their refusals (executor deviation, caught before it shipped and pinned by a case).
- [Phase ?]: The indentation branch is position-asymmetric with a MECHANICAL reason recorded in source: at the closing position not-a-delimiter means keep scanning and the fallback is the unterminated-block REFUSAL; at the opening position it IS the keyless success arm. Not the D-39 point 5 asymmetry, which was the same byte refusing loudly at one position and succeeding silently at the other with no stated reason.
- [Phase ?]: Three shipped assertions encoded the WR-02 false red itself and were INVERTED, not deleted (DELIMITER_ROWS is now a required two-sided verdict pair with the asymmetric set asserted to be exactly one row; COMPOSITE_ROWS classifies by its own leading code point; the D-43 sweep's source-4 loop keeps its opening half as the control).
- [Phase ?]: A wholly-quote-wrapped block scalar carrying a non-allowlisted escape moves refuse -> no-grant. KEPT after measurement, not assumed: the value is byte-equal to libyaml and libyaml finds no word boundary either, three sibling spellings already landed there, and the same construct with the token on a boundary CONVICTS (executor deviation, found by red-team).
- [Phase ?]: D-50 implemented for WR-03 and IN-01: both are the gate never saw the value, on two different predicates, and both closed in round 7
- [Phase ?]: Agent() and Read, Agent deliberately share one name-list answer; splitting them would mean a new false red on content a real loader accepts
- [Phase 27]: D-50 closed in full: IN-03, IN-04 and IN-05 all fixed in round 7, each with an explicit disposition; none deferred
- [Phase 27]: The byte-identical PASS-line control compares against an INLINE RESTATEMENT of the predicate, not a frozen baseline literal — a literal carrying today's kit counts would go red on the next legitimate role addition and get 'fixed' until it passed
- [Phase 27]: The plan's verification:backstop premise that both out-of-scope frontmatter grammars sit outside every spawn-grant guard's import graph is DISPROVEN — context-io.ts is reached from check-foundation-guards.ts via check-uat-oracles.ts. The scoped claim survives because it is about the PREDICATE and the document class, not about which files share a process
- [Phase ?]: D-51: the comment scanner is the module's ONE authority on what crosses a line boundary; the three seeding sites became one unconditional assignment each and the separate node-start-quote gate was deleted (27-43)
- [Phase ?]: D-52 axis 1: the multi-line sweep's style axis grew 6 -> 12 and the sweep 90 -> 180 cells, so both CR-01 families are expressible; the completeness claim's SOURCE moves to 27-44 (27-43)
- [Phase ?]: D-53 / IN-03: the item path's invariant is asserted in source by assertItemPathScalarClosed and its comment now states what is true (27-43)
- [Phase ?]: Red-team of 27-43's own fix found two live silent-no-grant bypasses inside D-51's first draft (a tag/anchor and a flow explicit-key indicator at a mid-line node start); both closed by completing the rule against YAML 1.2 6.9/7.4 rather than adding the reported cells (27-43)
- [Phase ?]: D-52 implemented: the sweep's completeness claim now derives from /usr/bin/ruby -ryaml over a 312-cell GENERATED corpus, not from the product of two hand-listed axes; the hand-written truth table is demoted to a second independent expectation and tied to the harness case by a source assertion
- [Phase ?]: D-53 / IN-02 implemented: both one-grammar construct arrays carry a length pin and all six constructs have per-construct load-bearing fixtures; a count-preserving weaker-duplicate swap was adversarially proven to fail red
- [Phase ?]: 27-44 corpus extended beyond plan: two key-line shapes added so the corpus expresses the two bypasses 27-43's own red team found; both are RED on the pre-fix mirror b24d980
- [Phase ?]: A raw NUL byte had landed in scripts/frontmatter.test.ts; a NUL makes BSD grep report ZERO matches silently. Separators are now String.fromCharCode(0), never a raw byte
- [Phase ?]: OPEN, owned by no round-8 plan: scripts/validate-agent-factory.ts is still not a spawn-grant surface (0 spawn / 0 frontmatter / 0 wr05). 27-45 and 27-46 only run it as a gate. Recommendation recorded in 27-44-SUMMARY.md: RETIRE the criterion rather than mint a second spawn-grant predicate
- [Phase ?]: D-53 WR-02 closed structurally: parseFrontmatter deletes NO line — the region is located on normalized text and a column-0 fence inside it is a NAMED REFUSAL. The fence strip's scope SHRANK to the guards' prose checks. Zero repository cost (1142 files, 0 regions differ), zero new refusals over loader-accepted content, foundation gate output byte-identical.
- [Phase ?]: D-53 IN-01 closed with 27-42's remedy: the balance comparison is an exported pure function, the kind type/kinds array/occurrence interface are exported for the single stated reason that a case must construct a FOURTH kind, and the refusal now fires by name with both counts. The arm stays unreachable in production and the disclosure ships with the assertion.
- [Phase ?]: D-53 IN-05 RECORD-DON'T-FIX: the multi-document stream is dispositioned in the module header with its two measured columns (module reads region 1; Psych.parse_stream reads 6 documents, doc3 carries the grant), an explicit UNKNOWN - verify, an explicit non-claim, and the decision that a stream is out of scope. The module is NOT changed to read further regions.
- [Phase ?]: CARRIED FORWARD, owned by no plan: scripts/validate-agent-factory.ts is not a spawn-grant surface, so 27-43's 'validator goes exit 0 -> non-zero' criterion is unsatisfiable as written. 27-44's recommendation to RETIRE the criterion stands; 27-45's scope does not cover it.
- [Phase ?]: 27-46 (D-53, IN-04): the claim partition foreign arm reports each non-schema claimed key at most once, in first-occurrence order; multiplicity dropped rather than kept in a second field
- [Phase ?]: 27-46: de-duplication written as indexOf(k) === i so first-occurrence order is a property of the expression, not of runtime insertion order; a Set would have made it incidental
- [Phase ?]: 27-46: OPEN and unowned — 27-43 acceptance criterion validator exit 0 to non-zero is unsatisfiable; validate-agent-factory.ts is not a spawn-grant surface (0 spawn, 0 wr05, 0 Agent-paren; its 3 frontmatter hits are a ticket-board parser). Recommendation: RETIRE the criterion. Escalate at phase verification
- [Phase ?]: D-54 implemented in full (27-47): the comment scanner's node-start answer is a property of STRUCTURAL POSITION. Two indicator arms lost a depth>0 condition the grammar never had, one JSON-like separation fact is tracked in the same walk, and the item path re-applies the byte-unchanged SEQ_ITEM regex once per dash. Chain arm count 5 before and 5 after — no fifth enumerated arm.
- [Phase ?]: 27-47: the continuation seeding site passes startsNode, NOT the plan's literal true. Measured: libyaml reads 'description: see' / '  ? "quoted' / '  # x, T"' as 'see ? "quoted' with the hash line a COMMENT, so an unconditional true would have made the module GRANT where the loader has none.
- [Phase ?]: D-55: the node-started fact is set at all THREE node-introducing sites (key line, sequence item, continuation), each on the same 'content was actually consumed' guard; the block-sequence exception is an INDENT with one stated reason.
- [Phase ?]: 27-48: startsNode gained the WALK's own answer (cur.state.nodeMayBegin) after the executor's red team reproduced a live silent-no-grant at the gate — the line-level expression was a second, weaker predicate for a fact stripComment already held.
- [Phase ?]: WR-03: both differential harnesses now compare the NAME SET, delegating to keysGrantedAgentNames on both sides so the two differ only in whose flattened value they read; proven red against the pre-27-48 build (2 disagreements) and green against this one.
- [Phase ?]: D-56 items 1-3 done: the D-52 corpus gains 7 grammar-named key-line shapes plus a continuation-DEPTH axis (312 -> 960 cells), so both round-8 critical findings are EXPRESSIBLE.
- [Phase ?]: WR-02's disposition is DERIVE **and then NARROW** — a flow-context derivation cannot carry a title claiming block-context node starts; the relocation is named at both sites.
- [Phase ?]: The WR-04 exemption bound is DELETED (measured: matched = product minus loader-rejected, on every corpus) and replaced by a corpus-level minority floor the exemption cannot control; the narrow detection given up is recorded, not closed by restoring a self-check.
- [Phase ?]: 27-50: D-56 items 4-10 closed. WR-05's offending code point is carried out of the scan that already visits it and is UNREPRESENTABLE on the non-residue arms; 98596-cell derived corpus shows 0 verdict moves and 7536 reason moves, all and only the named shape.
- [Phase ?]: 27-50: IN-02's double-claim domain is [...schemaKeys, ...foreign] rather than the review's Set — foreign is already de-duplicated and disjoint, so the domain is duplicate-free by construction AND the stated order survives, which a Set would have discarded.
- [Phase ?]: 27-50: the 27-43 acceptance criterion is RETIRED (validator vocabulary measured at 0 across 15 terms; file untouched) and SPAWN-03's live capture stays DEFERRED to Phase 33 / GAP-D1 / CAP-01 as UNKNOWN - verify. Both recorded with reasons in deferred-items.md.
- [Phase ?]: 27-51: CR-01 closed STRUCTURALLY — stripComment DERIVES its scalar-closing set from the single-quote style's own escape rule (the '' pair is consumed by index arithmetic; openedAtNodeStart is never recomputed). The chain keeps its 7 else-if arms. unquoteChecked at :945 had always agreed; the walk stated a second, contradicting grammar.
- [Phase ?]: 27-51: the D-52 corpus gains AXIS_QUOTE_STYLE and AXIS_ESCAPE_IN_SCALAR as DERIVED crossings of the base key-line shapes (20 -> 47 shapes, 960 -> 2256 cells, loader-accepted 565 -> 1285), with a collapse-the-axis non-vacuity floor measured in the same run. Against the pre-fix build the SAME corpus reports 180 unsafe silent-no-grant cells where the 960-cell corpus reported 0.
- [Phase ?]: 27-51: family G/G2 RE-MEASURED against this build and recorded STILL OPEN at the module and at the gate (exit 0, ALL CHECKS PASSED). 27-51 is explicitly NOT evidence that the module is bypass-free; 27-52 owns family G.
- [Phase 27]: D-57: a block-scalar header is recognised at EVERY node-start position YAML allows one; the scalar's end is derived from YAML 1.2 § 8.1's more-indented-block rule and its join from the indicator (§ 8.1.2 / § 8.1.3). One-way. Rejected option-b-refuse (4 measured false reds) and option-c-recognise-failsafe (guessed end), each recorded with its reason.
- [Phase 27]: The header's position gate is DERIVED from a grammar property — a plain scalar cannot spell a mapping-VALUE indicator — so key:/: forms need only the scalar closed while bare and ? forms keep the node-start gate. Measured against eight loader rows.
- [Phase ?]: 27-53: the fence-machine scan does NOT exclude *.test.ts, unlike the D-50/IN-05 grammar scan beside it — WR-02's unaccounted machine lives in a .test.ts, so inheriting that exclusion would reproduce the blindness the finding is about.
- [Phase ?]: 27-53: linesRemoved is COUNTED as lines are dropped, never derived from kept.length — the review's own proposed partition assertion was an identity under the derived shape.
- [Phase ?]: 27-53: noUnusedLocals + noUnusedParameters cover SHIPPED sources only; tsconfig.json excludes **/*.test.ts and that scope is recorded rather than left to be inferred.
- [Phase ?]: D-58: a Phase-27 requirement row is [x]/Complete exactly when the most recent verification records it SATISFIED with cited evidence — one written convention applied identically to all ten rows. Rejected convention P (phase-led). Reversible via requirements.revert-phase.
- [Phase ?]: KIT-03 and SPAWN-04 held [ ]/Gaps Found despite 27-51/27-52 closing their underlying bypasses — only a verification round may flip a row (D-58 item 4).
- [Phase ?]: SPAWN-03 stays deferred to Phase 33 / GAP-D1 / CAP-01 as UNKNOWN - verify; ROADMAP.md unedited, wording confirmed identical across all three records.
- [Phase ?]: D-59 — the block-scalar quoting exemption is a property of the REGION the scalar covers; the sticky per-key flag is deleted, and the resolution unit is the maximal run of like-kind regions (D-33 preserved)
- [Phase ?]: D-60 — the block-scalar header recogniser's implicit-key introduction gets its OWN production derived from YAML's mapping-value rule; KEY_LINE loses its second job rather than gaining a wider alphabet (27-56)
- [Phase ?]: The nested key ends at the FIRST colon carrying a separation, a quoted key at its own closing quote; LAST rejected on two loader-REJECTED rows (27-56)
- [Phase ?]: D-61 — a node property never hides a node start; the strip is applied at EVERY introduction the recogniser declares, by iterating the declared set
- [Phase ?]: Closing only the two introductions the review named was REJECTED and measured false — the explicit-key and explicit-value forms were live silent-no-grants too
- [Phase ?]: The reference refusal gains application point 4 of 4 at the node start following a mapping separator, derived from the same introduction set
- [Phase ?]: D-62 — a block scalar ends at its OWN detected content indentation, with the header line's indent as the FLOOR; the explicit indentation digit is HONOURED; a blank line inside an open scalar is CONTENT (27-58)
- [Phase ?]: The D-52 key-line axis grows by DERIVATION over the base shapes' declared header parts — AXIS_KEY_LINE_BASE stays at 26 while the corpus goes 2,544 -> 16,704 cells
- [Phase ?]: The node-property crossing is scoped to the mapping-separator introduction; the 1,440 loud refusals at the other two introductions are generated by the same derivation and adjudicated in their own case rather than exempted
- [Phase ?]: stripComment's offset-zero node-start fact becomes its own axis — the state vector space goes 24 -> 48, the full product of five independent factors
- [Phase ?]: The pre-fix capture is a COMPOSITE of two builds (62b8b53 text, d5c69e0 state); each half was regenerated at its OWN commit and the provenance is recorded IN the fixture
- [Phase ?]: tsconfig.tests.json extends the shipped-source config and overrides only the exclude list; tsconfig.json stays byte-unchanged so committed .js and freshness are undisturbed
- [Phase ?]: CI gains an explicit typecheck step — the review assumed one existed and none did
- [Phase ?]: The fence classification asserts one authority carrying neither disqualifier plus every other member carrying at least one, rather than exactly one class per member, because the live tree showed a member legitimately carries two
- [Phase ?]: The IN-03 slice marker is ADDED in the file's own section-rule idiom rather than repurposing one 76 lines away
- [Phase ?]: D-63 — all ten round-10 items close in round 11, none deferred; sixth application of the close-them-all convention
- [Phase ?]: 27-61 — assertion-shaped edits cannot be pinned by reverting them; pin by planting the defect they exist to catch
- [Phase ?]: 27-62 (D-64 Part A): the canonical-form admission reader ships as a NEW module, scripts/canonical-frontmatter.ts, with two outcomes and no third. CR-01 and CR-02 are DISSOLVED by refusing block scalars and node properties outright rather than by a twelfth widening of frontmatter.ts, which is byte-unchanged.
- [Phase ?]: 27-62: the admitted grammar follows the MEASURED corpus, not D-64's prose — ten keys not eight (D-64's premise scan omitted the two packaging templates and with them kind/tier) and a restricted double-quoted arm on description/argument-hint (31 quoted scalars D-64 never scanned for). Implementing the stated eight-key plain-only alphabet literally would have refused 31 of the 33 live files, violating D-64's own vacuity trap 1.
- [Phase ?]: 27-64: the seven standalone skill twins are GENERATED and BYTE-GATED (D-64 Part B) — the never-bypassed adapter mechanism extended to the SKILL.md surface that failed eleven rounds
- [Phase ?]: 27-64: INVARIANT and RESOLVER live once, in scripts/kit-model.ts, imported by both generators
- [Phase ?]: 27-64: guard_distribution_pair kept intact — it and the new byte gate overlap deliberately; consolidation is a later decision
- [Phase ?]: The rounds-1-11 bypass corpus is a cited ARTIFACT (scripts/canonical-corpus.ts, 91 rows): every row carries round, finding id and source path, and unresolvedSources() asserts each path resolves.
- [Phase ?]: 27-63: all 91 historical bypass shapes are REFUSED by the canonical reader on their declared code — 0 admitted, 0 mismatches. D-64 vacuity trap 2 satisfied as a measurement.
- [Phase ?]: The block-scalar widening admits ZERO rows because the reader refuses in two independent places (sigil table AND alphabet) plus the line productions — the plan's task-3 premise, falsified by measurement and reported rather than worked around.
- [Phase ?]: D-64 Parts A+C CUT OVER: the spawn verdict is rendered by canonical-frontmatter.ts at FOUR verdict sites; scripts/frontmatter.ts demoted to convenience reader by comment-only edit
- [Phase ?]: 27-65 scope amendment (human-authorized): coordinator-resolution-precheck.ts was a FOURTH verdict site the plan did not enumerate; source assertions must derive their file set from the importer list, never name one file
- [Phase ?]: 27-65 NARROWING: the canonical form admits 2 of 7 legitimate YAML spellings of one declaration; quoted name, folded description and the exact duplicate-key count are gone. Live cost measured zero (33/33 admit)
- [Phase ?]: Round-12 register uses FIXED zero times: round 12 repaired nothing in scripts/frontmatter.ts (0 non-comment diff lines), so DISSOLVED/DEMOTED/SUPERSEDED are defined and used instead
- [Phase ?]: KIT-03, SPAWN-04 and SPAWN-03 held: REQUIREMENTS.md and ROADMAP.md changed by ZERO bytes; the stale KIT-03/SPAWN-04 narratives recorded as an owned non-edit rather than rewritten
- [Phase ?]: AUDIT-02 enforcement landed as a THIRD consumer of scripts/dead-vocabulary.ts (D-09) with a derived, two-sided-pinned scan set — never a fourth list
- [Phase ?]: D-10 held structurally: an array-equality case makes adding any token to either retired-vocabulary array a red test, so the still-correct 'routes' verb cannot be banned by judgement call
- [Phase ?]: D-20 closed on all three axes: anchored beat regexes, WR05_MAX_LINE_BYTES=262144 refusing by name, and a permanent control that was SIGTERM-killed at 20s pre-fix and returns in 0.08s after; verdict preservation proven by an empty byte-diff.
- [Phase ?]: D-20's closed-class premise measured wrong: 4 pure-lookahead regexes under scripts/, not 3; the fourth is a String.split() separator kept as a named exemption.
- [Phase ?]: AUDIT-04 pins measured at execution time: @playwright/test 1.62.1 (roadmap's pre-named 1.62.0 is stale by one patch, F-28-A), @axe-core/playwright 4.12.1. No live freshness gate.
- [Phase ?]: D-21 resolved NOT REQUIRED on reach by import-closure measurement (context-io.ts and canonical-frontmatter.ts disjoint both directions), independently corroborated; 28-08 nonetheless RUNS on independent grounds.
- [Phase ?]: Checkpoint overrides: D-19 item 3 assigned to 28-08 inside phase 28 (not Phase 30, which is what makes it worse); residual 2 pulled forward to 28-08 with its patch and RED-first property attached.
- [Phase ?]: readRegistry() lands in 28-03 beside readRegister(): one parse authority for both Phase 28 audit artifacts, never a second grammar in 28-04.
- [Phase ?]: safety_surface gained a third legal value, the unfilled marker '—': the PARSER admits it and the GATE refuses it, so an unread row cannot record a verdict nobody reached.
- [Phase ?]: AUDIT_SET_COUNT is pinned against kit-model's ROLE_COUNT/WORKFLOW_COUNT, not against the live derivation — the plan's wording reduced to n === n, a floor written over the wrong quantity.
- [Phase ?]: Finding ids stay canonically F-28-NNN; 28-02's F-28-A..G are refused by name and 28-06 renumbers them, rather than the grammar being widened to admit both spellings.
- [Phase ?]: Claim ids are C-28-NNN, not the plan's CLM-NNN — the committed parse authority pins the canonical form and widening it is the D-64 move
- [Phase ?]: Claim findings cannot be disposition-register Table B rows (the parser refuses a file with no Table A row); they live in the registry in a reserved F-28-2NN band
- [Phase ?]: README.md's version 0.1.0 claim measured TRUE, flipping the plan's carried-in verdict — CHANGELOG.md's version note reconciles the tag namespace
- [Phase ?]: 28-05: the AUDIT-02 drift guard turned green because the eight public documents were rewritten — scripts/, install/, hooks/ and package.json are byte-unchanged, PUBLIC_DOCS_SCAN_COUNT is still 10 and both dead-vocabulary arrays keep their exact members.
- [Phase ?]: 28-05: C-28-001, C-28-010 and C-28-038 flipped false -> overstated/accepted, not true — each is a multi-assertion region whose worst-of rule lands on the irreducible 'always' residual already accepted at C-28-023.
- [Phase ?]: 28-05: examples/03-ticket-to-pr.md is NOT fully disjoint from Phase 33 GAP-D1 — the DOG-02 parity table's intro and its 'Handoff filenames produced' row overlap at row granularity. Those two lines were left untouched and the overlap is recorded in the register for CAP-01.
- [Phase ?]: 28-05: D-12's code-context note is corrected — install/uninstall.ts is indifferent to the deleted kit directories by CONSTRUCTION (it never touches the kit tree), not by derivation.
- [Phase ?]: 28-07: ZERO D-19 trivial fixes taken in the 19 workflows — all 17 findings need a design call, a Phase 29 prose rewrite, or a packaging change; git diff agent-factory/ is empty
- [Phase ?]: 28-07: the four not-installed findings (context-io, claim.js, compactor) are recorded PER FILE, not folded — each names a different module and LANG-02 acts per file
- [Phase ?]: 28-07: the D-01 amendment could not be a Table B row; refusal watched on a mirror. Third plan in the phase to meet this instruction class; the grammar was not widened once
- [Phase ?]: 28-07: the stale expected-red test assertion was INVERTED to exit 0, not deleted — it is the only case running the gate against the real artifact
- [Phase ?]: Residual 2 closed by sliceBytes' missing BASE CASE, not a special case — the separator rule answered a count question with a bounds test and silently admitted the empty slice
- [Phase ?]: scripts/canonical-frontmatter.ts NOT edited: residual 2 does not live there (import closures recomputed, disjoint both directions). F-28-041 filed against the plan's own stale premise
- [Phase ?]: The safe direction is proven BY CONSTRUCTION — trim('\n'+X) === trim(X) — so no refusal can be dropped, then measured 0/231213 anyway
- [Phase ?]: D-19 item 3 RAISES the timeout ceiling to 30s explicitly; the knob was watched taking effect at 1ms (43 tests timed out)
- [Phase ?]: D-22 part 3 (two independent red teams) NOT satisfied — no agent-spawning tool available; reported as a gap in the register, not dressed as a pass
- [Phase ?]: RED TEAMS CLOSED D-22 part 3: A=PARTIALLY REFUTED, B=EVIDENCE WEAKER THAN STATED. The fix survived untouched; the RECORD was wrong in five places
- [Phase ?]: Plan 28-08 SHIPPED a NUL byte (a290ee7) — the only one in 1450 tracked files — and then gated the class with scripts/check-nul-bytes.ts, landed RED against the real tree
- [Phase ?]: The NUL gate scans EVERY tracked path with no exemption list: deriving the set from git's --eol classifier would have excluded the very file it needed to read
- [Phase ?]: D-22 part 2 is met by its byte-count half ALONE; the loader half is measurably NULL for this defect class (byte-identical on the pre-fix build)
- [Phase ?]: A plan requiring independent red teams must name WHO commissions them — the executor may have no agent-spawning tool
- [Phase ?]: e193027 carried .js/.ts drift; npm run freshness CANNOT catch that class because it rebuilds from the working tree, not the committed .ts
- [Phase ?]: D-22/D-23/D-24 shipped: scripts/voice-model.ts is the ONE caveman-fence reader; both role-prose guards call it and neither holds a fence state machine. The tracked fence-machine set falls 4 to 3.
- [Phase ?]: D-06/D-07 shipped: guard_caveman_voice is a two-sided conjunction (>=2 lexicon terms AND zero banned constructions); the ^You cadence arm was DELETED, not supplemented.
- [Phase ?]: AP-1 closed at the call convention: scripts/vacuity.ts reportMeasured is the single element-level rule, emitting through fail() never warn().
- [Phase ?]: [29-02] D-44 executed as four steps, and step four is the durable one: plant the claim, land guard_banned_claims RED, delete the claim to GREEN, keep a hermetic fixture that plants it forever
- [Phase ?]: [29-02] The bare discipline name is a CONDITIONAL banned literal (a conformance verb must share the line); the product-name spellings are unconditional — banning the name outright would make the disclaimer's own denial illegal
- [Phase ?]: [29-02] The profile's four registry rows are kind: architecture — no SAFETY_FLOORS member holds an honesty claim, so Phase 30's kind:safety claim-dropping will not reach C-28-039..042 (recorded, not papered over)
- [Phase ?]: [29-02] REQUIREMENTS/ROADMAP token-count assertion softened to UNKNOWN - verify in both directions (D-34); every measured half kept, including caveman-as-token-economy disproven on this artifact
- [Phase ?]: D-39 executed literally: two predicates get two names inside one module (guard_imperative_lexicon, guard_sentence_form)
- [Phase ?]: The gate needed per-line fence knowledge, so frontmatter.ts's ONE machine now answers per line and stripFencedBlocks is a projection of it — the tree still carries exactly three fence machines
- [Phase ?]: WP-05 was aligned to the shipped predicate rather than filtering voice-model.ts's closed modal set to an obligation subset — a filtered copy is a second list
- [Phase ?]: A markdown table row is split into CELLS before sentence measurement: a row is not a sentence, and measuring it whole would red correct tabular text
- [Phase ?]: 29-04 D-05 executed as a TWO-SIDED diff read: reading only the added side was a fail-open, because a reworded frozen sentence's protected text exists only on the removed side
- [Phase ?]: 29-04 D-01 source (b) enforced POSITIONALLY (section located by heading) rather than by text equality — a reword defeats equality and cannot defeat a heading; sources (a) and (c) stay textual because they are wording contracts
- [Phase ?]: 29-04 D-01 source (c) EXTRACTED from check-foundation-guards.ts by canonical form (it runs at module load and cannot be imported); D-01's third literal 'UNKNOWN - verify' does not exist as a positive guard literal and is RECORDED rather than manufactured
- [Phase ?]: 29-05: the D-30 fallback names agent-factory/README.md, not the config-dial reference — check-kit-refs (SHOME-03) refuses any agent-factory/config/ path in kit prose, and the README carries claim C-28-032 already
- [Phase ?]: 29-05: a Responsibilities item is deleted when its SUBJECT is a boundary Hard limits already states, and kept when its subject is an act Hard limits merely bounds — the rule is written into the disposition file so 29-06/29-07 apply the same one
- [Phase ?]: 29-05: the two voice-guard count literals (17/12) are now DERIVED from the live corpus through voice-model.js, fenced by a non-vacuity floor and plan 29-01's baseline as a monotonic ceiling; falsifiability proven by two scratch mutations
- [Phase ?]: 29-06: the orchestrator's `## One job` first sentence compressed 29 -> 17 words while retaining every routing-matchable term, because that sentence IS the main-thread adapter's routing description
- [Phase ?]: 29-06: a telegraphic caveman paraphrase of a CAPABILITY rule (the orchestrator's spawn-tool line) is deleted rather than rewritten as attitude — a compressed paraphrase of a capability rule is the greater risk
- [Phase ?]: 17/17 role files now carry measured caveman voice and zero duplicate clauses — the aggregator exits 0 for the first time in phase 29
- [Phase ?]: security-nfr.md left 101B above its advisory WARN tier rather than taking a fifth unplanned removal from safety-bearing prose
- [Phase ?]: C-28-003, C-28-012 and C-28-032 all flipped overstated -> true; three stale 18-counts corrected to 17 with the listRoles() derivation rule beside each
- [Phase ?]: The 29-05 non-vacuity floor fired as designed; the || falsifiability fixture now PLANTS its red instead of borrowing it from the corpus
- [Phase ?]: 29-08: the actor moves to a trailing parenthetical in a multi-agent workflow step rather than being deleted — the guard's own remedy prescribes it
- [Phase ?]: 29-08: a modal that carried a prohibition is replaced by 'never', which is stronger than the modal it replaces — the only direction a safety rule may move under a style pass
- [Phase ?]: 29-08: 'Say no to bloat.' was DROPPED from 02-idea-to-epics.md rather than dispositioned — the split would have minted a workflow copy of ba-pm.md's Hard limits, and a companion cell would record the duplication as considered rather than prevented
- [Phase ?]: 29-08: the visited denominators ROSE (bullets 125->139, sentences 1816->1934) because a split step is a second bullet; the corpus deltas equal this batch's deltas exactly, which is what distinguishes a raised denominator from a narrowed scan
- [Phase ?]: 29-09: an over-long `## Steps` bullet is split INSIDE its own bullet, not into a second bullet — deriveElements() pushes one bullet per LINE, so all seven files' bullet denominators are unchanged (the constant 29-08's raised denominators could not offer)
- [Phase ?]: 29-09: 12-release.md's three-way sentence partition was written into the register BEFORE the file was opened; five of nine Set A safety sentences end byte-unchanged, including the whole `## Stop conditions`
- [Phase ?]: 29-09: a pre-existing frozen-text collision (`mark anything unverified UNKNOWN - verify`, owned by eight role `## Hard limits`) was given a companion cell rather than deleted — 29-08's drop-the-duplicate precedent covers duplications a style pass CREATES, not ones that predate it
- [Phase ?]: All nineteen workflows now carry the writing profile; guard_imperative_lexicon reports its first green at 0 findings over 139/139 elements
- [Phase ?]: The pointer reconciliation for the two single-source workflows was a no-op, and it was MEASURED to be one: all eighteen role pointers reference by PATH and quote no prose
- [Phase ?]: 29-09's 'eight role files' count for the UNKNOWN - verify frozen collision was re-measured as THREE for this clause; the measured figure is used and the inherited one named
- [Phase ?]: The plan's 104,094-byte workflow baseline is falsified by re-running the research's own command: 104,048 at 4d2b8f0
- [Phase ?]: guard_imperative_lexicon's zero over the checklists part is an EMPTY DENOMINATOR, not a pass — no hand-authored checklist carries a `## Steps` heading (29-11)
- [Phase ?]: Every checklist bullet is an ACCEPTANCE ITEM decided by section anchor; none was reshaped into an imperative, and nine of thirteen files are byte-unchanged (29-11)
- [Phase ?]: Swapping a bare demonstrative for `it` clears WP-06 and was refused four times — it moves text outside the predicate's closed token set while leaving the defect in place (29-11)
- [Phase ?]: agent-factory/packaging/subagent.frontmatter.md:204 is a NAMED LEAVE-ALONE: past-tense history is a mention of the retired vocabulary, not a use (D-46, 29-11)
- [Phase ?]: agent-factory/README.md and _commit-convention.md got vocabulary-only fixes — style-rewriting an out-of-corpus file extends a two-sided pinned corpus by stealth (D-36, 29-11)
- [Phase ?]: guard_imperative_lexicon's zero over the seed templates and the contracts is an EMPTY DENOMINATOR — neither part carries a `## Steps` heading, so with 29-11's checklists the predicate has never run over three of the corpus's four parts
- [Phase ?]: context-note.md:35's WP-06 finding was a PER-LINE SEGMENTATION ARTIFACT on a relative pronoun; widening the predicate and re-wrapping the line were both refused, the sentence was split on independent grounds, and the limitation is left OPEN as a residual
- [Phase ?]: board.md:64's entry criterion was re-narrated onto the kit's existing 'recorded as typed notes per Workflow 16' spelling rather than noun-swapped — the sixth and last D-46 occurrence, closing 29-11's arithmetic
- [Phase ?]: The board's 13 column names and the 6 note kinds are byte-identical: both derivations read the FIRST table cell, so the second-cell correction is out of their reach by construction
- [Phase ?]: Phase 29 byte-ceiling re-baseline HELD (hold-rebaseline): roleCeiling() is byte-unchanged against phase base 4d2b8f0. Recomputing +12%/+6% from today's sizes would RAISE 12 of 17 ceilings, because each encodes a 2026-06-10 baseline that 12 roles have since outgrown. LANG-08 partially met — never-raised and delta-recorded hold; the re-baseline did NOT happen and the requirement is deliberately left open.
- [Phase ?]: Ratchet-down ceiling values (min(recomputed,current); 5 rows lower, 12 held, -1,069 B / -14.6% corpus headroom) are PRESERVED in docs/audit/29-ceiling-rebaseline.md as a deferred finding for the next phase to touch the table — re-measure before applying.
- [Phase ?]: D-14-A (29-14): the caveman fence reader is bounded to its own section — SECTION_END (/^## /) computed once after the anchor and consulted by BOTH scans; a delimiter under a later heading is another section's and is refused 'missing' rather than adopted.
- [Phase ?]: D-14-B (29-14): a '## ' line inside the caveman fence interior refuses 'unterminated' rather than returning a shortened interior — the fail-CLOSED direction, stated at the bound so it is not later 'fixed'.
- [Phase ?]: D-14-C (29-14): the voice harness derives role membership from the root it MEASURES (roleNamesIn(root)); every rootless listRoles() call site is audited and either converted or recorded as a deliberate live-tree residual with its reason.
- [Phase ?]: D-15-A: the companion edit is decided PER CARRIER — the commit that actually changed the clause, never the range
- [Phase ?]: D-15-B: an uncommitted change set is a NAMED carrier (WORKING_TREE_CARRIER), not an unattributed pass
- [Phase ?]: D-15-C: the attribution map is keyed on normalized clause TEXT, never the line number — a carrier's line differs from the range's by the lines edited above it
- [Phase ?]: D-15-D: an unresolvable attribution is a refusal with its OWN wording (NO CARRIER FOUND), distinct from a missing companion edit
- [Phase ?]: D-16-A: a companion cell is FILLED only by clearing a derived word floor; no rejected spelling is enumerated in the gate
- [Phase ?]: D-16-D: locateSection takes no opt-out parameter — an opt-out is a second grammar with extra steps
- [Phase ?]: D-16-E: the published element grain is the changed watched FILE, and the label says so
- [Phase ?]: D-17-A: the step marker's leading-indent class is [space,tab], NOT the general whitespace class — the general class matches a line terminator and the predicate is indentation on a single line
- [Phase ?]: D-17-B: the ## Steps anchor is released by a heading of level at most two and by nothing else; a sub-heading STRUCTURES a section rather than ending it
- [Phase ?]: D-17-C: the guard banner did NOT move — it already named the subset the code now measures, which is the finding itself
- [Phase ?]: D-17-D: the published element grain at both controlled-language guards becomes the governed FILE, and both labels say so (19/19 and 47/47)
- [Phase ?]: D-17-E: CorpusElements.sentenceFiles deliberately NOT added — sourcing visited from it would move visited off the classification loop and disarm the zero-element vacuity branch
- [Phase ?]: D-17-F: the corpus-cardinality refusal stays distinct from the two denominator refusals — scan-set size and loop reach have opposite remedies
- [Phase ?]: D-18-B (29-18): a safety exemption's widening is proven from BOTH sides — permissive cases that newly pass AND scope controls green on both builds, plus a UNION case on one line carrying the exemption and a violation together
- [Phase ?]: D-18-C (29-18): locateExemptRegion exported — no exit code can express where a region STOPS, and a predicate a case cannot reach is a predicate nothing pins
- [Phase ?]: D-18-F (29-18): the ./frontmatter.js consumer pin moved 7 to 8 rather than being loosened — a two-sided pin going red on an intended change is the pin working
- [Phase 29]: LANG-08 closed by a RECORDED HUMAN OVERRIDE in 29-VERIFICATION.md frontmatter, not by code: must_have and reason transcribed byte-identically (133 B / 363 B) from the report's own drafted block, accepted_by/accepted_at filled for real, overrides_applied moved 0->1 in the same edit (counter == block length under an independent libyaml load)
- [Phase 29]: The ratchet-down remedy was NOT applied and NOT deleted — the user chose to record the override instead; roleCeiling() proven byte-unchanged (sha256 862e72d8 .ts / b8d83f94 .js, 114 numeric literals) across phase base 4d2b8f0, round base d29bc7b and HEAD, in the source AND the committed .js, because plan 29-18 legitimately edited the same file
- [Phase 29]: grep -c '^overrides:' returns 2 and cannot return 1 — the report's own drafted block inside a yaml fence carries a column-0 overrides: line; criterion SUBSTITUTED to count inside the frontmatter region only (1 key, 1 fenced prose copy), and the count of 2 is itself the control that the transcription evidence survived
- [Phase ?]: 29-20: the caveman section bound moved to ONE shared locator in frontmatter.ts (unfencedHeadingIndex / sectionEndIndex); voice-model.ts's private SECTION_END and anchor regex are DELETED, not corrected (D-24).
- [Phase ?]: 29-20: 29-14's 'unterminated on a ## inside a terminated fence' expectation is SUPERSEDED — a fence-aware bound makes that refusal a false red, the same class as WR-01; a new case pins the genuinely-unterminated form.
- [Phase ?]: Consumer-side corpus pin is SET CONTAINMENT, not the sketched cardinality floor — 40 watched vs a 36 minimum leaves four files of slack and the attack narrows by one (mutation M2)
- [Phase ?]: Derive the set, then assert the count: a containment pin needs its own expectation's cardinality pinned two-sided, or a short lister moves both sides at once
- [Phase ?]: generate-safety-surface.ts is byte-unchanged — the defect was an unconstrained INPUT to the derivation, not a defect in it
- [Phase ?]: 29-22 (D-26): the section-extent derivation carries THREE constructs, not the two the review and the plan name — the two-construct sketch is blind to readDispositionRows, the very locator the plan exists to close; the blindness is asserted by a case, not argued.
- [Phase ?]: 29-22: the level-one corpus assertion is scoped to headings BELOW a '## ' section, not every line after the first — the plan's literal predicate is false on the live corpus by 37 members (every role/workflow title at line 6).
- [Phase ?]: 29-22: readDispositionRows fails OPEN and says so in source — a row satisfies the structural companion arm, so a spurious row ADMITS a change that owed a companion edit; the opposite direction from locateSection's truncation.
- [Phase ?]: 29-24 (HUMAN): WR-04 resolved as retire-residual — Residual 1 retired, replacement published as WP-11 (decidable) in agent-factory/writing-profile.md. Cost accepted: a new constraint on every future workflow author.
- [Phase ?]: 29-24: the WP-11 sentence is a LITERAL in both the gate refusal and the profile, deliberately not shared via export — the property pinned is that the two artifacts say the same thing to an author.
- [Phase ?]: 29-24: boardColumns' terminator is deliberately NOT unified — where a TABLE ends is not where a SECTION ends.
- [Phase ?]: LANG-07's owner scan reported TWO members and the extra was CLOSED, not absorbed: audit-model.ts::tableUnder (the fifth locator, logged by 29-22/23/24 and fixed by none) now delegates to the one authority.
- [Phase ?]: 29-24's demanded exemption for HEADING_LINE is STRUCTURAL: the conjunction requires a recogniser USED in a terminating position, and continue is neither — no module is exempted by name.
- [Phase ?]: [29-26] HUMAN DECISION (Olger Oeselg, 2026-08-15, at plan 29-26's blocking checkpoint during /gsd-execute-phase 29): `reopen-for-survivors` — "Reopen for the surviving adversarial variants only." Gap-closure round 2 does NOT close. R4 was NON-EMPTY: four adversarial variants invented at execution survived — V-29-26-01 (setext heading is not a section boundary to the authority; fail-open; 0 live), V-29-26-02 (the derived scans proving LANG-07 read 41 of 49 and 47 of 53 while the case name, the refusal wording and 29-25's summary all call them tree-wide; 0 found in the unread sets), V-29-26-03 (FENCE_DELIMITER_LINE is a prefix test where CommonMark counts run length, so a four-backtick fence is closed early; fail-open; 0 live), V-29-26-04 (the fence authority is column-zero anchored where CommonMark allows three spaces of indent; SIX live lines of README.md are classified as governed prose today; fail-closed only by the accident that the four indented delimiters pair up, so an odd count in any document inverts the direction). Phase 29 is NOT complete and no LANG requirement is verified or closed by this round.
- [Phase ?]: [29-26] Round-3 charter, as the decision implies it: the four V-29-26-NN survivors ONLY. R1 (Residual 4), R2 (the seven round-1 carry-overs), R3 (T-29-23-05) and the further R5 residuals stay out of scope unless separately decided. Structural observation carried forward: V-29-26-01, -03 and -04 all live in the FENCE authority's grammar rather than in the section locator, so they are plausibly ONE follow-up plan rather than four; -02 is a different shape (a scope claim), whose recorded remedy is to derive the set and assert its cardinality against an independently derived count. WARNING: round-1 and round-2 REUSE the same finding ids for DIFFERENT findings (WR-01, WR-03, WR-04, WR-07, WR-08, IN-04) — IN-02 is the ONLY id that is the same finding in both, stated at 29-REVIEW.md:544. Always write the round with the id.
- [Phase ?]: 29-27: readCavemanFence's section bound is taken from sectionEndIndex over a DELIMITER-NEUTRALISED projection — the shared authority is composed, not re-implemented, and the fence being measured can no longer decide its own section's extent (CR-01 closed, no private heading regex added)
- [Phase ?]: 29-27: guard_voice folds through reportMeasured — a derived denominator (ROLE_COUNT + SEC_VOICE_FILE_COUNT), a per-file scanned line count, and an element-level floor making a collapsed remainder a named finding. AP-1's last live instance is closed.
- [Phase ?]: 29-27: guard attribution in the harness is re-keyed from COLUMN to output SECTION (guardSection). Folding guard_voice through the shared authority indented its findings, and a whitespace-keyed partition would have silently stopped discriminating — the same class as this phase's recorded bypasses.
- [Phase ?]: CLAIM_HEADING_RE stays declared in audit-model.ts: domain vocabulary, not section grammar — its USE moved into the authority, not the constant
- [Phase ?]: unfencedMatchIndices is a THIRD locator function, not a widened one: three predicates, one fence toggle beneath all three
- [Phase ?]: A shared authority refuses a g/y flagged RegExp by name rather than resetting lastIndex — repairing the caller's object hides the bug at its next use
- [Phase ?]: A document-level PARITY check cannot see two errors that cancel; pair it with a point-of-effect check on the artifact the parity protects
- [Phase ?]: 29-31: WP-11 and WP-04 narrowed to the `## Steps` spelling the gate decides, rather than widening STEPS_HEADING — widening needs sectionEndIndex's level parameter with it, four gates at once, and belongs in its own plan
- [Phase ?]: 29-31: a disclosed floor carries a TALLY, not a paragraph — steps headings are counted by ATX level by three independent fence-aware patterns, published on every run, reconciled against the section-extent loop, and refused by name above zero
- [Phase ?]: 29-31: a probe that spawns a built gate must assert the build RAN — macOS /var -> /private/var breaks the ESM entry-point guard and yields exit 0 with empty output, which is indistinguishable from a pass
- [Phase ?]: 29-30: SAFETY_CLAIM_HOMES — the safety arm's CLAIM->HOME roster, added beyond the plan after the adversarial pass MEASURED a count-preserving rehome bypass (all seven gates green); a cardinality is blind to membership by construction
- [Phase ?]: 29-30: the plan's consumer residue equality is false on the live tree (4 members, not 3) and vacuous besides; implemented as a partition with two independently-sourced parts
- [Phase ?]: The drift route is DELETED (one array under both traversals) and the -1 guard kept as contract — a guard on a disagreement that can still occur is a smaller fix than a disagreement that cannot
- [Phase ?]: A function returning INDICES must refuse a caller whose array disagrees with the text it was asked about — both guards can pass while the answer is applied at the wrong offset
- [Phase ?]: The delimiter-neutralised projection was NOT hoisted and no second copy written; the swallow is caught quantitatively (extent) plus at the point of effect (region ends inside a fence)
- [Phase ?]: V-29-32-01 recorded not closed: a CLOSED-fence count-preserving compensating edit is indistinguishable from plan 29-18's deliberate WR-06 case
- [Phase ?]: 29-29: both classifier arms widened, not the recogniser alone — measured, neither widening alone reaches the pre-29-28 site
- [Phase ?]: 29-29: floor item 1 measured REACHABLE twice (generate-catalog.ts:87, generate-role-adapters.ts:127) — a fence-blind third section grammar, ESCALATED as V-29-29-01 not absorbed into the owner list
- [Phase ?]: 29-29: multi-line expect( normalisation NOT shipped — two paren counters disagree on 14 live lines, the quote-aware one runs 3 assertions to EOF, and normalisation gains zero measured coverage
- [Phase ?]: 29-33: SEC_VOICE_FILES membership pinned two-sided against a declared sorted roster AND a derived per-member property floor (safetySurfaceUnion arm A / the ASVS generator's OUT literal arm B); the cardinality pin was KEPT, not replaced, because it catches ADD/REMOVE at gate run time which the source-level roster does not
- [Phase ?]: 29-33: no roster literal added to the guard SOURCE — two literals in one file compared against each other is one number compared with itself; the companion lives in the test as a genuinely independent second artifact
- [Phase ?]: 29-33: two residuals ADMITTED and named in source rather than closed — a one-commit edit of guard literal + roster + property source is a D-04 reviewability guarantee not a mechanical one, and the source-level pins do not see a committed-.js edit (npm run freshness measured to red on that route, exit 1 naming the file)
- [Phase ?]: 29-34: removedLines from index arithmetic and outsideLines by counting the removal predicate — two routes, so the accounting identity can actually fail
- [Phase ?]: 29-34: a per-file table of 19 hand-measured minimum remainder ratios REFUSED per D-28; the residual is disclosed at the declaration and pinned instead
- [Phase ?]: Plan 29-35: the two replacement sectionBody bodies were KEPT SEPARATE rather than promoted to a shared helper — both generators are top-level script code that writes files on import, so neither may import the other and a wrapper would need a NEW module; a third exported name in frontmatter.ts would give one question a second name inside its own authority.
- [Phase ?]: Plan 29-35: D-50 IN-05's module-level import test narrowed to a SYMBOL-level ALLOW-LIST (section-locator family only) rather than a deny-list of frontmatter symbol names — a deny-list over a thirty-export authority is a hand-maintained set literal, this repository's second named systemic failure class.
- [Phase ?]: Plan 29-35: V-29-35-01 (private parseFrontmatter in generate-catalog.ts beside the exported one) measured at 0 key-set differences over 36 governed documents and recorded by name in audit §9.3c — OUT OF SCOPE by user decision, neither fixed nor absorbed.
- [Phase ?]: REACH.I5 names NO locator's answer: the review's and the plan's own suggested at>0 conjunct excluded 360 cells headLastUnfenced really violates I5 on. Floor 1800 -> 720, not 360.
- [Phase ?]: fail( excluded from the -1 contract exit set (it does not leave the scope) and disclosed as blind spot 6 instead.
- [Phase ?]: 29-37: the WR-02 replacement SHIPS rather than being deleted — input falsifiers exist (a canonical claim heading after a bare CR / U+2028 / U+2029, which `^`/`$` under `m` see as a line start and split("\\n") does not), so the plan's delete-if-unfalsifiable rule does not apply. Three inputs reach the refusal through readRegistry with the shipped recogniser.
- [Phase ?]: 29-37: the [B1] blast-radius pin in check-foundation-guards.test.ts moved from a LINE NUMBER to the site's CODE — a positional literal that drifts when nothing about the property moved is set-literal drift inside a guard.
- [Phase ?]: 29-37: the tripwire's two paren counters now diverge by one (+12/+11, disagreements 14 -> 15) and it was REPORTED not smoothed — the causing line is named and deliberately not reworded, because rewording deletes a true instance of the measurement's own error from the measurement of that error.
- [Phase ?]: 29-38: only WP-04's SECOND sentence is pinned — the first names no heading spelling, so no drift of it is visible to the gate and pinning it would assert an agreement the module cannot check
- [Phase ?]: 29-38: the rule-constant block MOVED above FORM_REMEDY rather than the constants being declared apart — a const cannot be read before its declaration, and two declaration sites 160 lines apart is how a second spelling of a pinned sentence gets written
- [Phase ?]: 29-38: main was RED at 2ca3ac3 — 29-37-SUMMARY.md's own frontmatter failed the D-49 control. A SUMMARY is written AFTER the regression run it reports, so a defect in its own frontmatter cannot be caught by that plan's evidence
- [Phase ?]: 29-40: the private parseFrontmatter in generate-catalog.ts is DELETED, not widened — one authority per predicate (D-24, G-29-1 / V-29-35-01 closed)
- [Phase ?]: 29-40: an unreadable frontmatter, a key declared twice and a key absent are THREE findings, never one sentence — a parse artifact is not a verdict
- [Phase ?]: 29-40: the frontmatter-parser owner tripwire is NAME-scoped and says so at its declaration; a duplicate under another name is a different predicate and out of its reach
- [Phase ?]: 29-40: a retired pattern's SPELLING goes with the pattern — the D-50 IN-05 classifier reads comments as code, so prose quoting a deleted regex re-creates the finding
- [Phase ?]: 29-40: an empty-valued cadence and an absent cadence both reach UNKNOWN - verify; the two grammars AGREE there, so the case asserts agreement rather than a fabricated disagreement
- [Phase ?]: 29-41: the comprehension prohibition is DECIDED by a rule (user decision (c)) — a bare term plus a co-occurring benefit verb on the same line, reusing the existing requiresOnSameLine mechanism; enumeration (option b) refused and recorded in the admission log with its measurement
- [Phase ?]: 29-41: a SECOND bare term (understand) was admitted because one member of the measured family carries no occurrence of comprehension and is outside that rule BY CONSTRUCTION — 29-UAT.md's measured_probe claim that all five bypasses red does NOT reproduce, and the discrepancy is reported rather than absorbed
- [Phase ?]: 29-41: BANNED_CLAIM_EXEMPT_SUPPRESSED 10 -> 12 DERIVED from the gate's own refusal text, moved in the same commit as the rule, both entrants (writing-profile.md:256 via marker benefit, :288 via marker improve) named — the pin is a function of which markers are admitted
- [Phase ?]: Plan 29-42: the two reds plan 29-41 handed over are cleared by DERIVATION, not re-pinning — the conditional-member count relaxed 1 to 3 with its reason at the assertion, and findingCount's stale 2 replaced by countBannedClaimOccurrences.
- [Phase ?]: Plan 29-42: FIVE surfaces encoded the one-conditional-member singular, not the three the plan named — a describe title and an admission-log reason string were undiscovered, plus the selector itself.
- [Phase ?]: Plan 29-42: four residuals opened by the adversarial pass are measured, counted, directional and LEFT OPEN — V-29-42-01 is fail-OPEN at 1983 hard wraps and 0 live instances; the other three are fail-closed at 0 live.
- [Phase ?]: 29-43: a shared derivation exports one function per QUESTION, named for the question — publicDocsCorpus() vs publicDocsScan(). A consumer taking the wrong one is the CR-01 defect, and that is why both exist.
- [Phase ?]: 29-43: .claude/ ADMITTED (24 files), not excluded as transitively covered — the argument was tested against generate-role-adapters.ts and REFUTED (adapter body prose is string literals in specialistBody()/coordinatorBody(), and scripts/ is excluded).
- [Phase ?]: 29-43: the banned-claim corpus is now 115 documents. Plan 29-44 must measure its admission cost over 115, not 82 or 83.
- [Phase ?]: WR-06 discharged by DELETING THE MECHANISM, not by shipping the refusal: D-53 removed the field from the type, so a runtime guard for that shape could never fire and counting it in a PASS line is AP-1.
- [Phase ?]: A tripwire is justified by the route the compiler does NOT cover — the field re-added to the INTERFACE, demonstrated at tsc exit 0 — never by the route it does.
- [Phase ?]: check-nul-bytes.ts widened to the whole forbidden control-byte class over an unchanged 1598-path scanned set; its own RED proof falsified the header claim that git's -text verdict is NUL-based, and the cross-check arms were re-anchored on two different predicates.
- [Phase ?]: 29-46: a stale number is DELETED from prose, never replaced by a fresher number in the same place — the range-free regex is the contract
- [Phase ?]: 29-46: where a count is useful, prose NAMES the constant that holds it (ROLE_COUNT/WORKFLOW_COUNT in scripts/kit-model.ts) rather than repeating its value
- [Phase ?]: 29-46: a comment that outlives its COUNT is the same defect as one that outlives its CONSTRUCT — found a fifth stale statement the round-5 review did not list
- [Phase ?]: 29-46: an audit body's identity is proven by sha256, not by a claim the diff was confined to a heading
- [Phase ?]: Round 6's adversarial pass produced the phase's NINTH false harness result and caught it: a plant that never landed rendered as a fail-open bypass of the sole carve-out. Assert the harness premise on BOTH sides — the gate ran AND the plant landed.
- [Phase ?]: V-29-42-01/-02/-04 CLOSED BY CONSTRUCTION with closing measurements; -02 and -04 closed AS DESCRIBED while their false-positive surface MIGRATED into V-29-44-01 — recorded rather than collapsed.
- [Phase ?]: 29-48: LANG-07 corrected to [x]/Complete in REQUIREMENTS.md under 29-VERIFICATION-round6.md's named authority; LANG-04 left byte-unchanged, its verdict reserved for round 7's verifier
- [Phase ?]: 29-48: a plan that corrects a requirement state declares requirements-completed: [] — the automated mark-complete marker is the mechanism that produced the inversion, and a second mechanism writing the same fact is a second authority
- [Phase ?]: 29-48: an EMPTY intermediate in a verification harness renders as a MAXIMAL finding — both of this plan's own harness defects published as alarming false findings about the file until a floor and four premise assertions converted them to aborts
- [Phase ?]: 29-49: the false residual block at BANNED_CLAIM_EXEMPT_REGION was DELETED, not corrected — its construct is gone, and a corrected record still leaves a reader reasoning about it at the worst address in the file
- [Phase ?]: 29-49: the exempt-read guard (WR-06's class) was fixed here rather than escalated, because the cached-read substitution cannot be sound without a failure path to set its success flag false on
- [Phase ?]: 29-49: the two derivation-refusal channels are reported in separate loops with separate prefixes and never concatenated — a refusal raised here and one raised in the corpus derivation have different remedies
- [Phase ?]: 29-49: no count is pinned on the refusal channel and the comment says so plainly — a refusal count is an event count, not a set cardinality
- [Phase ?]: 29-50: the production-dead NUL-only predicate was DELETED rather than wired up — wiring it in would have meant a second read of every hit-bearing file to answer what the wide scan's bytes array already answers
- [Phase ?]: 29-50: the bytes field's declaration POINTS at the module's measured table rather than restating it; the contradicted worked example was deleted, not corrected, because a corrected example is a second declaration in the place the first one rotted
- [Phase ?]: 29-50: the gitlink arm's fixture is an ordinary directory (identical EISDIR, deterministic under any user); the unwitnessed submodule path is escalated as V-29-50-02 rather than implied away
- [Phase ?]: 29-51: the anchored-block authority lives in audit-model.ts (a library), not in either gate — a gate import carries a refusal channel, a copy is a second grammar
- [Phase ?]: 29-51: the blank-verbatim refusal has ONE authority on the registry path (parseClaimBlock); the authority's own throw is a contract guard with zero live reachability, stated in source
- [Phase ?]: 29-51: the registry line-field disagreements (19 of 41) were MEASURED and NOT corrected — repairing a trace surface while measuring it destroys the measurement
- [Phase ?]: D-54 — the sole banned-claim carve-out stays POSITIONAL and its exempted BYTES are FROZEN against docs/audit/28-claim-registry.md; the exempt set is DERIVED with a two-sided cardinality assertion, never listed
- [Phase ?]: The per-group composition pin ships as a SECONDARY measure with its non-closure limitation stated in the source — it narrows the substitution class and does NOT close CR-01
- [Phase ?]: 29-53: the exclusion list carries THREE syntactic kinds (any-depth segment / root directory / exact path), not two — the round-6 review's bare-segment fix would have deleted 13 shipped kit documents from the scan (RED-proven: 117 -> 104, kit 73 -> 60)
- [Phase ?]: 29-53: guard_banned_claims reads JSON members as RAW BYTES like every other member; the branch not taken is closed by a named refusal requiring every decoded string value to be byte-present, asked of the bytes the scan already read
- [Phase ?]: 29-53: the tracked-set membership rule is REJECTED for this gate in writing — hermetic mirrors are not git repositories, so a git-derived rule needs a fallback, and a fallback is a second membership rule; the tracked question is asked in the coverage case instead
- [Phase ?]: 29-54: the numbered-workflow membership rule is declared once as isNumberedWorkflowFile in scripts/kit-model.ts beside WORKFLOW_COUNT; the generator, the kit model's own lister and the generator's oracle all ask it (round 6, IN-01)
- [Phase ?]: 29-54: a duplicate workflow `order` is refused by the generator before the sort, naming both files and the shared value — the ordering property is held at the point of effect rather than asserted in a comment (round 6, IN-02 / residual 29-46 R2)
- [Phase ?]: 29-54: LANG-07's regression check is widened from the function-name spelling `grep -c "function parseFrontmatter"` to a four-marker derived property over both generate-catalog.ts and its committed .js; the old grep was proven inadequate in session (returns 0 with the deleted grammar replanted as parseFm)
- [Phase ?]: 29-55: the round-7 residual register derives its V- marker set by grep over the tree rather than from the predecessor's roll-up — which found 35 markers against round 6's 18, and nine that no residual register has ever rolled up
- [Phase ?]: 29-55: no number in a residual register is transcribed — 23 published numbers were re-taken on the final tree and the six disagreeing rows are published rather than reconciled; carried-count 0
- [Phase ?]: 29-55: a stale count in CI is replaced by the NAME of the constant that holds it, and a HISTORICAL enumeration of the stale values is the same construct wearing a past tense
- [Phase ?]: 29-55: LANG-04 remains unmarked — round 7 records evidence (both bypasses red by name, V-29-47-04 still fail-open with a live occupied instance at CHANGELOG.md:67) and reserves the verdict for verification
- [Phase 29]: 29-56 (D-55): guard_banned_claims's published header and module docblock narrowed to the decided predicate — one physical line, a derived document set, 22 pinned literals, outside the registry-anchored blocks of one named region; both numbers interpolated from the module's own derivations, never typed
- [Phase 29]: 29-56: the claim-site set was DERIVED (13 files over a 780-file denominator with named exclusions), not accepted from a plan's list; every derived site carries a disposition row in docs/audit/29-round8-residuals.md §1
- [Phase 29]: 29-56: two findings recorded and LEFT with reason — scripts/compactor.ts:7 restates the disproven caveman-as-token-economy claim (outside the gate's corpus by construction), and .github/workflows/ci.yml:221-224 still asserts absence of a CLASS of claim; both out of D-58's scope fence, both recommended to the follow-up
- [Phase ?]: 29-57: the round-7 review's reach figure (16 of 22 literals reachable) is CORRECTED to 11, derived from BANNED_CLAIM_LITERALS itself — multi-word and wrap-reachable are different quantities, and the five-member difference is the comprehension group whose pinned bare terms survive every split of its own longer phrasings
- [Phase ?]: 29-57: the round-7 review's house-style wrap figure (822/2458/60) is NOT carried because its predicate is unrecorded; a definition is stated and the figure re-derived at HEAD (757/2612/73), both printed and the disagreement named rather than reconciled
- [Phase ?]: 29-57: D-56 applied — the hard-wrap matcher is deliberately NOT fixed; V-29-57-01 carries the axis with its FAIL-OPEN direction, derived reach 11/22, derived live count 0, reproduction re-run at HEAD, and the named remedy with the reason it is declined
- [Phase ?]: D-55 applied at the third address: the kit's honesty floor states the predicate the gate decides, not three prohibitions over the shipped kit and the public documents
- [Phase ?]: The plan's premise that round 7 gave the enumeration axis a V- id was asserted and found FALSE; V-29-58-01 was opened in the register rather than minted in shipped prose
- [Phase ?]: V-29-58-01's live count is UNKNOWN - verify BY CONSTRUCTION, deliberately not 0 — the complement of a 22-member enumeration is not a searchable set
- [Phase ?]: Six of nine watching gates derive to NOTHING OWED; the only companion obligation is C-28-042's registry row, same commit
- [Phase ?]: D-57 implemented: the build-output freshness gate reads its committed side from git (git show HEAD:<path>, set derived from git ls-tree -r -l HEAD), so no earlier build step can repair its subject
- [Phase ?]: The working-tree parity question has one authority, npm run check:build-parity, called by ci.yml rather than restated in it; it is ubuntu-scoped and V-29-59-02 counts the unasserted leg
- [Phase ?]: Round 8 closes Phase 29's gap-closure rounds (D-58): V-29-60-05 records one surviving address where guard_banned_claims' second PASS line still states a per-DOCUMENT quantifier over a per-LINE mechanism — reproduced, not fixed, and recommended as the follow-up's first item
- [Phase ?]: No requirement row was flipped by any round-8 plan; requirements.mark-complete was deliberately NOT run for LANG-04 despite plan 29-60's requirements: field, and REQUIREMENTS.md is byte-unchanged across all five plans
- [Phase ?]: 29.1-01: the ROLE_COUNT cardinality equality is NOT a floor inside resolveModels — it is a separate named predicate (roleCorpusCardinalityRefusal) asked by consumers judging the LIVE corpus. The resolver sits on the adapter generator's hot path and that generator runs over hermetic mirrors holding a SUBSET of the corpus (its own suite mirrors six roles); the floor as the plan specified it refused those valid runs and turned 22 committed cases red. It was also a SECOND authority — listRoles itself refuses only an EMPTY corpus and guard_kit_counts owns the two-sided count over the live tree. D-05 is still satisfied because resolveModels assigns a value to EVERY stem it is handed, and from 29.1-02 the binding check becomes the strictly stronger 'every stem has a preset row'.
- [Phase ?]: 29.1-01: ModelAlias is DERIVED from the MODEL_ALIASES tuple rather than declared twice, so the closed alias set has exactly one declaration and the union cannot accept a member the membership check refuses.
- [Phase ?]: 29.1-01: render() is observed by mirror-spawning the generator with a SUBSTITUTED model-tiers twin — generate-role-adapters.js is top-level script code that writes 17 files and exits on import, so it cannot be imported by a test. Byte-identity alone cannot show the emit reads a field; a generator still holding its literal passes every zero-config assertion.
- [Phase ?]: 29.1-02: the models config key shape and the closed preset-name set ratified as-specified by Olger Oeselg (2026-08-19); assumption A1 ships as a recorded UNKNOWN - verify naming CLAUDE.md:84 as its only source
- [Phase ?]: 29.1-02: the corpus-relative cardinality and both-direction set equality live in tieredCorpusRefusals, not inside resolveModels — honouring 29.1-01's coverage item D5; the resolver carries the strictly stronger per-stem check that names the unassigned stem
- [Phase ?]: 29.1-02: MODEL-04 is closed by exact string equality in readModelsConfig and NOT by the canonical admission reader, which would accept a full model id as a legal plain scalar
- [Phase ?]: The resolved-preset LINE grammar lives in model-tiers.ts (prefix + emitter + reader), not as a literal at the generator and a second one in the freshness gate
- [Phase ?]: The freshness gate asserts the mirrored run's preset BEFORE the byte comparison, so a configured regeneration is named as such rather than reported as ordinary drift
- [Phase ?]: The plan's render() discrimination RED does not occur (adapters.map materializes before the write loop); the equivalent proof was taken in the WRITE loop instead — flagged as coverage item D17
- [Phase ?]: 29.1-04: guard_model_assignment's independence is its INPUT (the committed adapter bytes) rather than its algorithm — importing the generator's own resolver over a different input is two opinions, while regenerating and byte-comparing is one
- [Phase ?]: 29.1-04: MEASURED — a duplicated `model` key is refused by admit() at [duplicate-key] and every empty-value spelling at [dangling-empty-key]/[quoted-on-plain-only-key]/[scalar-padding]/[unrecognized-line], so the guard's cardinality arm is reached only by the BLOCK-SEQUENCE spelling and its emptiness arm only under a widened grammar (coverage D22, human_judgment true)
- [Phase ?]: 29.1-04: the guard's scan-set BOUND is asserted rather than disclosed — a stray `model` pin on either distribution form of a skill is a named finding, because the platform honours `model` on 14 surfaces outside the agent-adapter set and the soundness claim was false without it
- [Phase ?]: D-13 shape shipped: the Claude-Code-only scope statement has ONE authority in agent-factory/packaging/subagent.frontmatter.md; factory.config.md and CLAUDE.md point at it, and the oracle asserts the POINTER rather than the prose
- [Phase ?]: D-17 disclosed in the kit: until Phase 29.2, a models block in an installed repo does not move that repo's adapters — stated in clear voice in factory.config.md, naming the follow-on phase
- [Phase ?]: The counted 'nine keys' sentence in factory.config.md deliberately NOT extended with models (A4); no test pins that count, so the decision is recorded rather than left implicit
- [Phase ?]: A derived roster's cardinality must be adjudicated at MODULE LOAD: the first vacuity mutation killed collection one layer above the case meant to catch it, and the oracle reported 'no tests' rather than naming its premise
- [Phase ?]: D-16 held as CONTENT under the D-59 precedent: MODEL-07's totality half ships as anchored claim C-28-047 with its FAIL-OPEN direction disclosed from a derived BannedClaimGroup list; no fourth literal group added
- [Phase ?]: C-28-047 placed ABOVE check-banned-claims' exemption region, not inside it — derived from locateExemptRegion: inside moves EXTENT (75) and ANCHORS (6), both pinned in the one file D-16 keeps untouched; outside the block is SCANNED rather than exempted
- [Phase ?]: 29.1-08: WR-01 closed — the `models` block's key set is closed by name (MODELS_KEYS), adjudicated as readModelsBlock's FIRST act, extending D-06 one level up. The partial-application shape {"preset":"tiered","role":{...}} — preset applied, overrides silently dropped, green run, no message — is refused.
- [Phase ?]: 29.1-08: The plan's placement-mutation expectation was INVERTED by the mechanism and the source comment was corrected rather than the claim shipped. Moving the check below the preset read leaves the partial-application case GREEN (a refusal short-circuits either way); PRESENCE closes it (deletion → 5 RED), PLACEMENT only decides which finding the author is handed (relocation → 1 RED, the ordering case). Second mutation added because the plan's single mutation did not discriminate the property the plan attributed to it.
- [Phase ?]: 29.1-08: WR-02 closed — Floor 0 validates before it defaults; only a strictly undefined preset takes the zero-config answer. The illegal-string refusal is byte-identical (sha256 418b2f4b…, 241 bytes), compared not eyeballed. The ResolveModelsOptions.preset docstring claim was fixed-into-truth rather than deleted, because the committed .js runs untyped on hosts.
- [Phase ?]: 29.1-08: T-29.1-17 ACCEPTED — the configuration FILE's top-level key set stays open by design (closing it needs a registry of every reader, which does not exist). Disclosed in source, pinned by a case titled DISCLOSED RESIDUAL, and stated in factory.config.md's new 'What is closed, and what is not' paragraph.
- [Phase 29.1]: 29.1-09: The union case an arm pair asks for may not EXIST as an input — the two degraded branches in guard_model_assignment are exclusive by construction, so the pair was pinned structurally (the guard makes no warn() call at all) rather than by composing inputs that cannot compose.
- [Phase 29.1]: 29.1-09: Before asserting a phrase is ABSENT from a verdict, check the verdict is PRINTED on that path. Promoting the degraded branches would have deleted the run summary from every degraded run, making the WR-08 assertion pass vacuously; the summary is now rendered on BOTH outcomes.
- [Phase 29.1]: 29.1-09: IN-04 resolved by DERIVING, and the measurement decided it — SPAWN_GRANT_SCAN_PARTS enumerates four families, nonAgentSurfaces named two, and the missing one (packaging) contains slash-command.template.md, the exact surface the review named as its promote trigger. The trigger had already fired.
- [Phase 29.1]: 29.1-10: the model dial's Claude-Code-only reach is stated as a fact about what grugops EMITS (per-agent adapters at .claude/agents/ alone), not as a capability claim about the other four host CLIs — all four of which DO carry a per-agent model field, each cited
- [Phase 29.1]: 29.1-10: the retired wording is quoted NOWHERE on a live surface — not in the oracle, not in the two dated amendment notes. Annotate-never-rewrite is satisfied by describing it and pointing at git history and 29.1-VERIFICATION.md, so the refuted claim greps clean off the shipped tree
- [Phase 29.1]: 29.1-11: WR-05's must-have was NARROWED, not met as written — check-kit-refs Assertion 1 (D-08.1) forbids agent-factory/config/ refs in kit prose, so the documentation obligation is split by audience: the config reference names both locations and holds the precedence rule; the packaging authority names the user's location plus the location COUNT and asserts the kit-internal path's absence positively
- [Phase 29.1]: 29.1-11: the model-dial surface roster's denominator is DERIVED from a run-time scan of every shipped markdown document, with the marker chosen by recorded measurement and the audit register partitioned out by identity against REGISTRY_PATH — never trimmed to fit
- [Phase 29.1]: CHECK_ROOT is NORMALISED rather than REFUSED (29.1-12, R2-CR-01) — A relative override is a documented invocation shape (check-kit-refs.ts:11-12 attaches no absoluteness contract), so refusing it would close a working invocation to fix a RENDERING defect. The disclosed cost: resolve() is taken against the process working directory, so one override string names two roots from two directories — a property the caller already owns.
- [Phase 29.1]: The boundary alternation is ONE module-scope declaration read once (29.1-12) — Two hand-kept copies of a boundary rule is how a second, disagreeing grammar arrives — this project's most-repeated defect class. ROOT_PATH_BOUNDARY occurs exactly twice in the file: one declaration, one reference.
- [Phase 29.1]: MEASURED CORRECTION: reverting the normalisation alone does NOT red the byte-identity case (29.1-12) — Each half of the R2-CR-01 fix independently prevents the CHECK_ROOT=. corruption, so (o-rel) only reds when BOTH are absent. New case (o-rel-word) — a mirror named after a word the refusal sentence contains — makes the normalisation half genuinely load-bearing rather than assumed. A mutation that fails to red is a harness result, not a code result.
- [Phase 29.1]: 29.1-13: the stray-pin arm's excluded members are published as a COUNT plus file identity plus enumerated refusal code — never as a second copy of guard_wr05's reason sentence. — One fact, one sentence. guard_wr05 already names an unadmittable scan file with its code and fails the gate closed; a second sentence for the same fact is duplication this gate's conventions refuse. What the stray-pin arm owes the reader is the honest DENOMINATOR, not a duplicate finding.
- [Phase 29.1]: 29.1-13: case (m) is narrowed rather than replaced — it pins the advisory HELPER, and the new sibling (m-channel) pins the advisory CHANNEL, both over one hoisted slicer. — Two separately attributable properties over one region of text. A second slicer would be a second authority on where the function begins and ends; a replacement case would have lost the helper property. Proven by a mutation that reds (m-channel) while (m) stays green.
- [Phase 29.1]: The two ubuntu-block readers do NOT share a helper: copying it would create two authorities over one predicate, and promoting it into a production module only tests consume would add a shipped surface for a test. Each file bounds its own slice and (r-class) is the single authority over whether the CLASS is bounded. — This repository's one-authority-per-predicate rule cuts both ways here; the resolution is to make the CLASS the asserted thing rather than the implementation, with the right-bound marker required in one canonical source spelling so the two slicers cannot drift into equivalent-but-differently-written.
- [Phase 29.1]: The CI adapter-cleanliness assertion is TWO lines — one that PRINTS the porcelain status of .claude/agents/ and one that ASSERTS it is empty — because a bare emptiness assertion fails with no output and is a gate the failing operator cannot act on. — Measured on this tree with a planted untracked adapter: the replaced git diff --exit-code printed nothing and exited 0, and the pair prints the entry and exits 1. (r-commands) pins the printing line before the asserting line, so the position is part of the guarantee.
- [Phase 29.1]: Floor 0b runs AFTER Floor 0 in resolveModels. Placement MEASURED, not chosen: both orders were built and the whole 100-case oracle run under each, and no existing case moved either way. The order is decided by the one input that distinguishes them — a caller with both a bad preset and a bad overrides value receives the PRESET finding, because the preset decides the base map the overrides are applied on top of. (29.1-15, R2-WR-01)
- [Phase 29.1]: The deleted symbol roleCorpusCardinalityRefusal is NOT NAMED in any shipped source, including in the comment that records its deletion. A shipped comment naming a symbol that does not exist sends a reader to a fact that is not there — the defect class the deletion closes. Its argument survives in tieredCorpusRefusals' docstring; its NAME lives in the 29.1-15 SUMMARY, the commit message and git history. (29.1-15, R2-IN-02)
- [Phase 29.1]: R2-IN-04 was closed by moving the CODE to the MESSAGE. readAssignmentPayload now checks each announced alias against isModelAlias rather than only against typeof. The rejected alternative — rewording the declared shape to a bare string list — is recorded beside the check: the announced aliases are what a gate compares against the resolved alias set, so a reader admitting a value no resolution can produce hands its consumer a set difference to explain rather than a payload to refuse. (29.1-15)
- [Phase 29.1]: 29.1-16: R2-WR-04 closed on BOTH halves — the packaging authority's `model` bullet stops restating the precedence rule (ordinal AND absence clause deleted) and stops claiming not to restate it (the self-assessing sentence deleted, not reworded, under D-59/D-16). — A document cannot decide a totality about its own prose; either half of the review's either/or alone leaves a defect standing.
- [Phase 29.1]: 29.1-16: the plan's basename spelling identifies NEITHER configuration location (`factory.config.json` is a substring of `.grugops/factory.config.json`), so the derived spelling set is PARTITIONED into identifying and ambiguous with all three cardinalities asserted; the plan's basename-only acceptance criterion is recorded NOT satisfied as written, with the measurement that disproves it. — Asserting the basename absent contradicts the same case's requirement that the first candidate be present; exclusion is by derivation over the constant, not by a hand edit a later rename would not move.
- [Phase 29.1]: R2-WR-05 / D6 closed as the USER RULED: agent-factory/config joined check-kit-refs SCAN, with an exemption that is a PREDICATE over hits (a self-reference to an existing sibling), both cardinalities asserted two-sided in the gate (2 hits, 1 file), a vacuity floor on the denominator, and the exemption published in the Assertion 1 pass line. — install/install.ts:1065 copyKit recursively copies the whole agent-factory tree to every installed user, so the config field reference is shipped kit prose. Deleting its two kit-internal mentions was never available: model-dial-consistency.test.ts asserts the reference names every declared configuration location, which IS the WR-05 closure.
- [Phase 29.1]: The acceptance criterion grep -c const SCAN scripts/check-kit-refs.test.ts returns 0 is recorded NOT SATISFIED as written: measured 1, the extractor locator string that must quote what it locates. Splitting the literal to make a grep return zero was rejected (the move 29.1-11 deviation 3 rejected). Honest anchored substitutes recorded in file and SUMMARY. — A locator string will always answer a grep for the thing it locates. Reporting the measured number plus an anchored substitute predicate is honest; hiding the string is the failure class this repository spends rounds closing.
- [Phase 29.1]: Round 3 reconciliation: all twelve round-2 findings closed, each by exactly one plan, item list DERIVED by grep from both round-2 documents. The count is reported at BOTH granularities: fifteen entries (12 findings + 3 human_verification entries) but SIXTEEN items, because the third entry names two. D6 closed here; D5, MODEL-07/boundary and MODEL-07/precision remain CARRIED for human adjudication. — A single asserted count over a set assembled from two documents is granularity-dependent; reporting only the plan number would have repeated the backstop-marker double-count this project already paid for.
- [Phase 29.1]: R3-CR-02 closed by CANONICAL FORM — a captured basename is a self-reference only when it is a member of the depth-1 regular files agent-factory/config actually carries, derived through check-kit-refs' own walk(). One rule refuses the parent traversal, the current directory, a subdirectory name and a fabricated name, and closes the depth residual round 3 filed as Info. The review's proposed deny-list of '.' and '..' would have left the subdirectory shape open.
- [Phase 29.1]: The Assertion 1 exemption counts MENTIONS, accumulated from the same CONFIG_NAMED_PATH extraction the predicate decides on. All three units — 1 file, 2 lines, 3 mentions — are asserted two-sided and published in the verdict, so a gate can no longer print a number in a unit it does not count.
- [Phase 29.1]: check-kit-refs publishes its derived exemption sibling set (cardinality and member names) so the harness asserts the disclosed denominator instead of re-implementing the derivation rule test-side, following the reportedMarkerSites precedent already in that test file.
- [Phase 29.1]: 29.1-19: the at + UBUNTU_BLOCK_STEP_NAME.length slice base survives the two-reader reconciliation; the bare at base returned the region plus its own heading as a command entry (21 against 20)
- [Phase 29.1]: 29.1-19: the third tautology site (model-dial-consistency.test.ts) was closed although the plan's files_modified omitted it, because the must_haves require three deletions and only two existed in the declared files; disclosed as WINDOWS row 82
- [Phase 29.1]: 29.1-19: the (o-one-consumer) census widening is idiom-shaped and file-scoped rather than a taint tracer; the narrower reach is disclosed as WINDOWS row 81 with direction FAIL-OPEN
- [Phase 29.1]: 29.1-19: R3-IN-01's stated cause (distance) was corrected in the comment to the measured cause (indirection) — the census window reads FORWARD, so no window size fixes a declaration sitting behind the call
- [Phase 29.1]: 29.1-20: the packaging authority's cross-document section citation is compared through ONE declared canonical form (citableForm) with an injectivity floor, not two normalisations — The heading wraps the field name in inline code delimiters the citing sentence omits, so byte equality would be RED on a correct tree; the form is applied by one function to both sides and the cited surface's 8 headings are asserted to produce 8 distinct forms
- [Phase 29.1]: 29.1-20: agent-factory/packaging/subagent.frontmatter.md was NOT edited — the canonical form absorbed the delimiter difference — The plan permitted a spelling change only if the measurement required it; it did not, so the prohibition against touching the document bound and agent-factory/ is byte-unchanged
- [Phase 29.1]: 29.1-20: the synthetic bound input is TRUNCATED at the region's own end before the bullet is appended — Measured: appended to the whole document, dropping the reader's bullet arm left the case GREEN; truncating removes every other candidate bound so the bullet arm becomes load-bearing
- [Phase 29.1]: quoteValue is the module's ONE total authority for quoting a value into a refusal; the second spelling was deleted, not made total beside it
- [Phase 29.1]: The unknown-stem override is REFUSED rather than silently discarded, reversing the module's mirror argument on two measurements
- [Phase 29.1]: The vocabulary gate's falsified clause is SCOPED to this gate's own Phase-27 change rather than deleted, because the surviving D-08 half is still true
- [Phase 29.1]: Route the role stem through quoteValue at both override refusal sites, so one authority renders every value a refusal interpolates (29.1-23) — A guarded position beside a raw position in one sentence proves nothing: the raw one kills the same message. Because the authority renders a string through the serialiser, every legal key wording stays byte-identical (127 renderings, empty diff) and only the shapes that misbehaved change.
- [Phase 29.1]: Do NOT fix the four residual throw classes; hold the totality as content under D-59 (29.1-23) — resolveModels still throws on a revoked Proxy at either position and on two Map-subclass iteration shapes, measured across four committed builds. Two root causes: describeShape sits inside quoteValue catch and Array.isArray is not total; and the override loop destructures before any floor runs. Closing one of two would leave the totality looking closed while remaining false - the one-more-spelling incrementalism this project names as its repeated failure. Recorded as WINDOWS row 95 and deferred-items D-29.1-23-01.
- [Phase 29.2]: D-29.2-R1 IMPLEMENTED: install.ts reads the generator's announced resolution by writing a fixed ES-module probe into the temp mirror and spawning it, so the announcement grammar stays in scripts/model-tiers.ts and install/ imports nothing from scripts/. — D-04 (report the resolution) and D-18/D-28 (install/ imports nothing from scripts/) point in opposite directions. Copying either announcement prefix into install.ts would create a hand-synced cross-boundary literal whose drift direction is silent: the reader stops finding the line exactly when the emitter stops announcing. The probe imports the MIRRORED ./model-tiers.js and prints one JSON line, so the grammar is consulted rather than copied and the installer's module graph is untouched. Measured: grep -c for both prefixes in install.ts prints 0.
- [Phase 29.2]: The install-time render mirror carries a package.json declaring {"type":"module"}, and every spawn uses process.execPath rather than a bare launcher name. — Implicit-ESM detection for a bare .js only became Node's default at 22.12; on 22.0-22.11 the mirrored generator dies with "Cannot use import statement outside a module", and R-5 (no fallback byte source) would turn that into an install laying down zero adapters on a supported Node. process.execPath avoids a PATH/PATHEXT lookup and is correct on Windows (T-29.2-01). Both are pinned by cases over install.ts AND the committed install.js.
- [Phase 29.2]: install/install.test.ts's makeSyntheticSrc() is now RENDERABLE and its adapter set is DERIVED from the real one; the two symlink plants REPLACE an existing member instead of adding an eighteenth. USER-APPROVED (Option A) at the plan's blocking-human checkpoint. — R-5 makes an unrenderable source install zero adapters, so fourteen cases driving the old synthetic fixture would have become assertions about the fail-closed branch rather than about the derivation they were written for. The fixture is now coupled to the real roles corpus where it was deliberately decoupled before; that cost is stated in the fixture's own comment. Every reshaped case still asserts the same invariant, with per-case accounting in 29.2-01-SUMMARY.md, and the reshape was proven behaviour-neutral by running it against the PRE-CHANGE committed install.js: 77 passed, 1 skipped, zero failures.
- [Phase 29.2]: 29.2-02 R-2: the target banner recogniser is whole-line equality against a KIT_BANNER constant in install/install.ts, pinned byte-equal to the generator's PROVENANCE source text AND to the seventeen committed adapters' emitted bytes, with an exactly-one-per-adapter count floor for the silent direction.
- [Phase 29.2]: 29.2-02: materializeAdapter is build-then-compare-then-write over the FINAL bytes, and the --check doctor computes its expected side through the same pure transformAdapter, so the skip decision and the staleness verdict are one comparison with one answer.
- [Phase 29.2]: 29.2-02: the --check doctor does NOT restate renderAdaptersInMirror's generator-twins pre-check; it branches on the helper's own failure result and supplies the severity plus the sentence that makes an absent verdict legible as one, keeping one authority per predicate.
- [Phase 29.2]: Refuse a hazardous adapter destination rather than unlink it: --migrate is a declared one-time conversion, the ordinary re-run is not
- [Phase 29.2]: The write-path guard precedes D-11's skip-if-identical arm, so 'skipped (identical copy present)' can never describe bytes outside the target
- [Phase 29.2]: adapterDestHazard bounds D-13 rather than withdrawing it: a regular file inside the target is still kit-owned and still rewritten
- [Phase 29.2]: A hazardous destination is its own doctor class, not folded into stale or absent; it stays in the D-10 WARN tier promoted by --strict
- [Phase 29.2]: Containment compares path segments (resolvedTarget + sep), never a bare startsWith; both sides realpath-resolved
- [Phase 29.2]: 29.2-05 WR-03: a render-mirror cleanup failure reports through report("cleanup", ...), never verify(). verify() increments VERIFY_FINDINGS which drives exit 3, and exit 3 in this installer means an install CLASS was refused (D-03); housekeeping must not be given that meaning.
- [Phase 29.2]: 29.2-05 WR-05: the temp-mirror disclaimer has ONE declaration and three interpolating consumers (the doctor NO VERDICT arm, the render refusal, the success-path relay). The generator's relayed line is never rewritten — that would be a second grammar over the same sentence.
- [Phase 29.2]: 29.2-05 IN-01: held as a CORRECTED COMMENT rather than a behaviour change. Making the banner slot anchor-preserving would move rendered bytes in every target, so the transform asymmetry is stated with its reachability bound instead.
- [Phase 29.2]: 29.2-05 WR-02: the two-location precedence sentence STAYS and gains an audience bound. It is true of the resolver and of a grugops checkout; deleting it would trade one false impression for another. The kit-internal path is not spelled a fourth time — check-kit-refs declares that exemption at exactly 3 mentions and the argued answer was not to add one.
- [Phase 29.2]: 29.2-06: the gap-closure disposition table's denominator is DERIVED from 29.2-REVIEW.md's own headings (10) and asserted against the table's row count (10), never transcribed from the plan — three independently taken numbers agree
- [Phase 29.2]: 29.2-06: WINDOWS row 111 gets NO annotation because the condition was MEASURED, not reasoned — a directory planted at a target adapter path still throws EISDIR uncaught at exit 1, so the row's text still describes the tree
- [Phase 29.2]: 29.2-06: the round's proof is POSIX-scoped and says so — ledger row 115 records that 5 of the 7 write-bound cases cannot run on windows-latest for want of SeCreateSymbolicLink, plus the directory-junction unknown the containment arm introduces
- [Phase 30]: The run banner is its own stderr line on every hook invocation, not the first line of a denial reason — the plan's action step and its must_haves were mutually exclusive, and a banner inside the deny JSON would CHANGE that line rather than add one
- [Phase 30]: The checkpoint matrix hangs off GovernanceConfigResult via an intersection type, so the fail-OPEN value reader stays untouched and never becomes a second matrix authority
- [Phase 30]: The self-set refusal matches the GRUGOPS_FLOOR_* prefix FAMILY with the derived names asserted into it — a per-name alternation would refuse today's floors and allow the next one
- [Phase 30]: Mirror dependency sets are DERIVED by scripts/js-import-closure.ts rather than hand-listed — four lists went stale in one commit and broke 92 cases across 7 files
- [Phase 30]: The surviving governance reader IS the discriminated fail-closed one, renamed — the fail-open value reader was deleted outright, not kept as a wrapper — A convenience wrapper over the surviving reader would be a second authority wearing a smaller name, which is the exact defect AUTO-06 exists to close. The rename is the mechanism: there is nowhere for a second verdict to live. GovernanceConfigWithCheckpoints collapsed into GovernanceConfig for the same reason.
- [Phase 30]: admit()'s unreadable-config refusal is NOT scoped to high-severity roles, and degrades to UNKNOWN - verify rather than throwing — Scoping it to HIGH_SEVERITY_ROLES would have produced a smaller diff and a green suite while leaving the fail-open standing for every routine admission, which is most of them. An unknown dial is unknown for everybody. Measured RED first: the corrupt-config fixture returned findings = [] and did not throw.
- [Phase 30]: D-13 names model-tiers.ts as the one deliberate non-governance reader; measurement shows 8 config-resolving sites and 3 dial readers, so only the narrower governance-subset claim was asserted — compactor.ts reads context.compaction from the same file, and three gate/validator scripts read the shipped kit config. Writing the instructed comment verbatim would have violated the no-fabrication floor. The site count (8) and the governance subset (1) are both derived and pinned; D-13 is annotated in deferred-items V-30-03-01 rather than rewritten.
- [Phase 30]: 30-02: SAFETY_FLOORS settles at four ids — open_pr, test_integrity, production_requires_human_confirmation, protected_branch_merge. The `autonomy` scalar is retired (user decision `four-with-open-pr`, approved as recommended); `commit_to_branch` is a non-floor roster member at default `off`; `test_integrity` maps warn→notify, block→block with `off` refused for that one id (TINT-03). — `autonomy` was documentary and enforced by nothing; D-06 splits its grade into two stops and `open_pr` is the floor-tier half, because stopping at a pull request is what the "a human holds the merge" claims in four of the six kind:safety registry rows actually rest on. A floor whose documented default is permissive would be a floor in name only, which is why commit_to_branch is not one.
- [Phase 30]: 30-02: a permissive roster default forced a SECOND constant — STRICTEST_MATRIX (every checkpoint at `block`) is what the governance reader returns on every refusal branch, while CHECKPOINT_DEFAULTS answers only "the config was read and says nothing". — Measured, not argued: with the refusal branches returning the roster defaults, 11 of 12 config-corruption shapes hand back `commit_to_branch: off` for a repository that had declared `block`. The two constants are asserted UNEQUAL so a later re-flattening cannot silently merge the two questions again.
- [Phase 30]: D-01 AMENDED to `workflow-plus-floors`: the tag-derivation corpus is the 19 workflow `## Stop conditions` sections alone; role-tier stops come from SAFETY_FLOORS — The 17 role `## Hard limits` sections carry ZERO bullets (verified), so D-02 "last token of the bullet" has no referent there and one tag would attach one id to the orchestrator paragraph four prohibitions. Three of those four are covered anyway — two via the floor arm and never-exceed-WIP via `exceed_wip_limit` at 09-daily-sweep.md — so the role prose loses a second declaration, not coverage.
- [Phase 30]: C1-a: the derived checkpoint set is a union of THREE arms — the workflow tag corpus, SAFETY_FLOORS, and the keys of D-06 legacy grade table — each with exactly one authority — `commit_to_branch` is a roster member, is not a floor, and no stop bullet is about committing to a branch; under a two-arm union it is roster-only and the two-sided comparison is red on its first run. Arm three reads a table D-06 required to exist anyway rather than re-listing two ids.
- [Phase 30]: A stop bullet is tagged iff it withholds a PERMISSION a human must grant; 14 of 35 in-scope bullets are tagged, carrying 9 global ids, and the roster is now 13 — Untagged bullets fall in three classes: a NON_DIALABLE_INVARIANT (no-fabrication / refuse-self / sanctioned-writer), internal routing between columns or agent roles, or a capability failure. A dialable cell over a no-fabrication bullet could be set to `off`, which would authorize fabrication — the one thing a checkpoint may never do.
- [Phase 30]: The test-integrity argument is REQUIRED and POSITIONAL-THIRD with no default — the 19 tsc diagnostics it produced across 4 test files ARE the discrimination evidence; a defaulted parameter would have produced an empty list and a floor that did nothing
- [Phase 30]: emitVerdict refuses BEFORE composing note text, and returns null rather than throwing — a throw at the gate's terminal step is a crash where the contract promises a degraded finding at UNKNOWN - verify
- [Phase 30]: TestIntegrityResult has no fourth disabling state: the TINT-03 carve-out survives the move to the point of effect, now asserted in a test as well as in the validator's enum
- [Phase 30]: accept_human_only_failure is the fourteenth roster member; RECORDED_TOTAL_SITES moved 14 to 16 and exhaust_self_fix_budget 4 to 5 in the same commit as the tag
- [Phase 30]: Tasks 1 and 2 landed as one commit: the validator polarity flip and the config surfaces it validates are mutually dependent, so no ordering leaves a green tree at an intermediate HEAD.
- [Phase 30]: The 'nine keys' inventory in factory.config.md now states no numeral at all — the enumerated list IS the inventory, so there is nothing left to drift.
- [Phase 30]: The corrected safety-floor sentence points at SAFETY_FLOORS and the roster table's tier column rather than re-listing four ids, so fixing a stale list did not create a second one.
- [Phase 30]: The legacy translation for autonomy=pr is open_pr: off, which is NOT the kit's shipped default of block; the document states the difference so a migrating user chooses rather than inherits.
- [Phase 30]: The independent denominator for the guarantees join is a RAW LINE PASS over the registry bytes, not a second call to the registry parser — two mechanically different readings is what makes their agreement evidence.
- [Phase 30]: The freshness mirror's JavaScript copy set is DERIVED via js-import-closure; its DATA copy set is declared and count-pinned, because a data source is invisible in an import graph.
- [Phase 30]: The guarantees freshness gate refuses when zero config candidates landed in the mirror: with no config the render is byte-identical to a correct page today and would stay 'fresh' on the day a floor was lowered.
- [Phase 30]: check-banned-claims gets its OWN named guarantees part rather than inheriting membership through the public-docs corpus — its recorded round-6 finding is that inherited membership is how a document falls outside a scan.
- [Phase 30]: A segment-class exception WAS required for docs/GUARANTEES.md and is recorded as a finding: two 'no overlap' assertions now compare against an ENUMERATED, count-pinned admission set, with the original predicate kept exact over the walk-derived parts.
- [Phase 30]: Surface B (plan 30-10) is FENCED, not closed — user decision 2026-09-06. Four adversarial rounds closed 30 findings; eight independent claude-opus reviews ran and NOT ONE returned 'nothing new'; each round's fixes created most of the next round's findings (3/6, 4/7, 7/9, 2 of 10 post-cap). The defect rate per round did not fall, the review budget ran out first. Ten post-cap findings recorded as backlog V-30-10-11..20 under D-22's no-fifth-round rule. Plan 30-11 must treat the derived checkpoint set as fenced rather than settled.
- [Phase 30]: Red-team surface A is FENCED, NOT CLOSED at D-22's four-round cap (user decision 2026-09-06, option id `fence`): 42 findings closed across four rounds, the post-cap reviews returned fourteen more, six of them zero-key bypasses that executed real forced updates of a real remote against the final artifact. V-30-11-01..31 are live backlog; the wrapper's integrity is a repository-time control, so AUTO-03's agent-unwritable premise is held as content with a disclosed backstop.
- [Phase 31]: The browser probe is opt-in behind --check-browser; the AST check never depends on a browser — Probing the lane unconditionally would make every repository without Playwright installed exit 2, putting the pass path out of reach and training a reader to ignore exit 2. Either way an unusable lane is exit 2 and never exit 0.
- [Phase 31]: The five .uat.spec.ts fixtures are a parse corpus: excluded from tsc and vitest, but COUNTED in the foundation guards module corpus — tsc and vitest both collect them by default and both fail on them, because @playwright/test is not a dependency. The guards walk, by contrast, is pinned equal to the git index listing of tracked .ts files, so narrowing it would mean two edits to one predicate input; leaving them in only widens a scan, which is the fail-safe direction.
- [Phase 31]: D-03 confirmed by the developer as option A: the stale-SHA refusal for an artifact-ref lives in admit() at write time and nowhere else; the gate performs no pre-check. — One authority per predicate (Phase 29 lesson). A gate-side pre-check would be a second implementation of one question during the transition window.
- [Phase 31]: composeNote emits the three provenance scalars per FIELD on presence, not gated on kind. — The plan required both kind-gated emission and a verdict (a finding) that records its SHA; those cannot both hold. Presence gating keeps every note that sets none byte-identical, which is the reason the kind gate was asked for.
- [Phase 31]: The pin guard READS the version literal out of the recipe and declares none of its own; three cardinality pins moved because a new checklist enters two derived scan sets by existing. — A version fact with two homes drifts silently, because both copies keep passing their own assertions until they disagree. An acceptance test greps the guard region, comments included, for a version literal. The plan claimed no count needed bumping; two two-sided derived-set pins disagreed.
- [Phase 31]: Workflow 05's Step 4 human-only rule is referenced, not re-enumerated: its positive allow-list (bounded loop runs only for lint and UI/E2E code/a11y defects) already covers a third checker
- [Phase 31]: A section extractor's bound must be asserted at its EDGE: a region running to end-of-file is still shorter than its file, so a length comparison survives an unbounded-extractor mutant
- [Phase 31]: The UAT spec-integrity browser probe is opt-in behind --check-browser; workflow 05 documents the flag so the prose cannot describe a loud skip the documented command never reaches
- [Phase 31]: 31-06: BANNED_CONSTRUCTS becomes nine dotted-path strings and arm (c) is decided by one normaliser (calleeDottedPath); D-14's six are retained, so the set is a strict superset and nothing stops being banned
- [Phase 31]: 31-06: the verifier's live bypass was reproduced at its own coordinates before the fix (0 findings, exit 0) and after (3 findings, exit 1); the fixture corpus now compiles against a declared @playwright/test surface under tsconfig.fixtures.json, wired into npm run typecheck
- [Phase 31]: 31-06: the declared @playwright/test surface is disclosed as a hand transcription whose drift from upstream is an open UNKNOWN - verify; it is never described as an authority on the package API
- [Phase 31]: 31-07: the pin authority token is validated by an anchored concrete-version allow-list (PIN_CONCRETE_VERSION_RE) before it becomes the pin, on the authority branch only — Equality can never decide anything about the authority, which compares equal to itself; scoping the assertion to the authority keeps a half-applied bump reported as per-mention drift rather than as a shape fault.
- [Phase 31]: 31-08: every re-run row carries an independently measured pre-fix control (git archive of the fix commit's parent), so the direction of each move is measured rather than compared against a transcribed output — A post-fix output beside a pre-fix output copied from a document shows a difference between two documents. Running the same scaffolding against the shipped artifact as it stood is what shows a move in the code, and it also calibrates the instrument: row 1's control is what exposed a false premise in this plan's own harness.
- [Phase 31]: 31-08: Phase 31 is NOT marked verified by this plan - no requirement row flipped, no phase status moved; the closure question is left open for a named human at end-of-phase harvest — This project's record is that executor self-verification has been at its best and still shipped three bypasses in one round, because each verified against its own predicate. Only a re-verification can move 31-VERIFICATION.md's gaps_found / 3-of-6 score.
- [Phase 31]: Phase 31 / 31-11 (D-17, 2026-09-08 gap-closure round 2): D-14 arm (c) membership becomes a RULE over the resolved dotted path — head segment in {test, describe} AND tail segment in {skip, only, fixme, fail}, or the whole path in {expect.soft}. BANNED_CONSTRUCTS (the nine-member literal) is DELETED; isBannedModifierPath is the only function that answers membership and the arm-(c) call site asks it and compares nothing. Closes CR-06: test.describe.serial.only and test.describe.parallel.only now exit 1 where the committed .js reported 0 findings over 1/1 uat specs checked at exit 0, with the test.describe.only control unchanged at 1 finding / exit 1 both sides. WR-12 closed in the same edit: the inverting test.fail joins the tail set, and the finding sentence was corrected because it claimed the call REMOVES the scenario, which is false of an inverting modifier. The refusal corpus is GENERATED from the rule's cross product with its size computed from the constants; a false-positive control proves routing segments without a banned tail, a configure call, a plain test call and an assertion chain are refused nothing. One-authority proven over the artifact's own parsed source: the arm-(c) if-condition IS the single call, the three constants are read nowhere else, and a runtime export scan asserts no enumerable ban list survives. BOUNDARY STATED, NOT CLOSED: the head and tail sets are hand-authored and completeness against the real Playwright surface is asserted in ONE direction only until 31-12 lands the reverse partition; the declared surface stub remains an open UNKNOWN - verify (R-07). Deviation worth carrying: the .temp/ probe repository is INSIDE the tree the checker walks (SKIPPED_DIRECTORIES is node_modules/.git/dist/tools, not .temp), so a resident probe reds the derives-zero-specs case — build, measure, delete, in that order.
- [Phase 31]: Promote the refusal family to a first-class DERIVED set rather than adding a second hand-typed member — adding one would recreate CR-05 one register over (31-10)
- [Phase 31]: Derive refusal SITES, not families: a grouping is a human judgment and cannot be read off a parse; the family label is attached to a derived signature through an asserted bijection (31-10)
- [Phase 31]: A signature is never truncated to a prefix — the D-01 and D-03 refusals share an opening sentence, and a prefix would collapse them and pass the set comparison vacuously (31-10)
- [Phase 31]: S1 (admit()'s own no-frontmatter return) is DEAD CODE behind validate()'s delegation: disclosed and driven as R-37, never removed from the module or subtracted from the derived set (31-10)
- [Phase 31]: D-18 (2026-09-08, gap-closure round 2, closing WR-13): the ban decision's completeness is asserted as a TOTAL PARTITION over a checker-derived enumeration of the declared @playwright/test surface, in both directions. The forward direction keeps its own cases; the reverse direction is added beside it. — The two directions answer different questions — is every banned spelling real, versus is every real modifier decided — and the one that had been failing is the second. Collapsing them would have lost it. The denominator is derived by the TypeScript checker rather than typed out, because enumeration is the axis this defect class reappears on.
- [Phase 31]: D-18 (gap-closure round 3, plan 31-13): D-14 arm (c) is decided at the SHAPE-RESOLUTION register as well as the membership register. A CallExpression callee link resolves to its inner path plus a `()` marker segment; the configured-soft escape is a path PLUS an enabled option (BANNED_CONFIGURED_PATHS + enabledOptionKeys, joined by isBannedModifierCall); an ImportSpecifier rename and a namespace import of @playwright/test are canonicalised before the head segment is read. No member is added to any ban set. — CR-07/WR-14 reproduced five real evasions passing the committed .js at exit 0 — the third recurrence in Phase 31 of a predicate closed at a verifier exact coordinates reappearing one register over. Adding members would have been the fourth round of the same edit; the marker segment lands in the routing position D-17 already decided is outside the membership question, so the existing rule refuses them unchanged.
- [Phase 31]: The resolver DECLINE set is derived from the runnable own AST rather than remembered: the arm-(c) resolver closure is followed back from the membership call arguments, 14 decline sites are signed by position and guard, and each is bound to a decided construct or a named residual in both directions, with a watched-fail seeded-branch mirror. — Every prior round in this phase left a hand-maintained set behind and the next round found the member nobody remembered. The derivation found one itself during authoring: a namespace import of @playwright/test (pw.test.skip) was an undisclosed evasion, decided rather than disclosed because the local name is a literal in the import clause.
- [Phase 31]: D-19: promotion of an already-admitted note is a RE-BINDING, decided by a PROOF over the origin bytes — never by a flag a caller can set. The entry set is the human-disposition stamp, decided first; every other shape falls through to full admission. The skip is scoped to the human-stamp arm, never the authority. A re-binding appends no GOV-02 audit event. — CR-08 (31-VERIFICATION round 3 gap 2): 31-09 made appendNote consult the authority unconditionally, correctly closing CR-05 but making compactor.promote refuse a note a named human had already legitimately disposed at the origin. Reproduced against the committed .js before any source change. Doctrine: ask how a gate is REACHED, not only what it refuses.
- [Phase 31]: D-20 (2026-09-09, gap-closure round 4, plan 31-16): a routing call link is not part of the membership question for ANY arm of the D-14 arm-(c) ban; the enabled-option axis is asked of the WHOLE marked chain; a TestInfo binding reached through the second callback parameter is decided from the parse and canonicalised to test.info(). No member added to any ban set. — CR-09 (both variants), CR-10 and IN-10 of 31-REVIEW.md, independently reproduced in 31-VERIFICATION.md round 4 at exit 0 against the committed .js. D-18 (1) inserted a () marker segment and reasoned about it for one of three arms; the two whole-path arms compared the marker-carrying path as a literal. The fix is ONE normaliser consumed by a DERIVED, cardinality-asserted set of arms (5) over a DERIVED ban-set axis (4), not a third hand-written strip.
- [Phase 31]: D-21: the chain bound is ONE shared budget for a whole resolution (with an explicit-stack AST walk and a fail-closed per-spec boundary), and the ONE canonicaliser asks a file-scoped declared-name census before EITHER canonicalisation map — WR-19 and WR-20 of 31-REVIEW.md, each independently reproduced in round 4. A bound written for a flat loop silently changed UNIT when D-18 made the resolver recursive, and the resulting uncaught RangeError bypassed both floors with a silent stdout; and a head segment was rewritten through a map with no scope analysis, falsely refusing a legitimate spec under a construct name absent from the file.
- [Phase 31]: D-22 (31-18): the shared verified context is APPEND-ONLY as a property of the write chokepoint; the re-binding proof's left operand must be a location the module independently trusts; the governance dial's VALUE decides through the one gated authority isGatedNote. A dated sub-decision of D-19. — Round 4 found CR-11 (a promotion silently REPLACED an admitted note - a regression this phase's own round-3 fix introduced), WR-17 (the proof's operand was an unconstrained caller-supplied path) and WR-18 (the config was read for readability, never for its value, so two routes answered one rule differently). All three closed at the point of effect rather than in the reached route.
- [Phase 31]: D-23 (31-19, WR-21): the bound on the governance-root search is a PROPERTY OF THE WALK — it halts at the user's home directory and never inspects it or anything above it — not a consequence of which markers a filesystem happens to carry.
- [Phase 31]: D-23 (2): the complete stop set is a frozen export and workflow 16 is asserted set-equal to it in BOTH directions, so a claim can no longer outrun the mechanism it describes.
- [Phase 31]: D-23 (3): a repository root's own configuration outranks one nested inside it, so a vendored kit's in-repo configuration no longer lowers a host repository's dial by cd.
- [Phase 31]: Gap-closure round 4 closes with the round-4 evidence re-measured against the FINDINGS own probes rather than the fix plans fixtures: 31 reproductions paired at one commit, 35 disposition rows against 34 source items, and 24 residuals collected into docs/audit/31-round4-residuals.md. — The closure is structured reproductions-first and records the green suite as a FLOOR, because for four consecutive verification rounds on this phase the green suite exercised NONE of the defects that round found.
- [Phase 31]: WR-21 is PARTIALLY closed and recorded as such: the at-or-above-home shape is closed, the below-home shape reproduces unchanged as residual R-31-19-01, and which of the two the round-4 verifier probed is UNKNOWN - verify because neither source document records whether HOME was overridden. — Closing the below-home shape would revert WR-15 own green control, so 31-19 chose WR-15 and wrote the disagreement down; a fifth verification round decides which the project wants.
- [Phase 31]: D-24: every read and every append on a caller-influenced filesystem position goes through ONE non-blocking authority; a prose property is asserted over the DERIVED route set, not the route a reviewer named
- [Phase 31]: D-25: a trusted proof origin has ONE recognised canonical form, and it is a CONJUNCTION — the recognised store shape AND a governance root the module resolves for itself; the clause a caller is told about names its own INPUT before its ENVIRONMENT — CR-16: the promoting agent runs inside the repository, so the root-proximity arm accepted every directory it could create. Deleting the arm was necessary and not sufficient — a basename-only shape rule is satisfied by one mkdir -p, measured against a scratch shape-only implementation before the plan shipped. WR-25: the dial clause preceded the operand clause, so a forged origin under the lean posture was reported as a dial problem whose workflow remedy is to widen the dial.
- [Phase 31]: D-27: a reference is resolved to the NEAREST binding of its name that lexically contains it, and only that binding decides whether the canonicalisation is suppressed; ranges are per declaration KIND and the TestInfo fixture position is recorded as a NON-suppressing binding
- [Phase 31]: D-30: the UAT-spec modifier ban is decided by SYMBOL IDENTITY from the target repository own TypeScript checker, anchored on the framework declaration FILES rather than on a module-specifier string. Opened by a named human at a blocking checkpoint; three sub-decisions: the temporal-dead-zone rule is kept beside identity and asked only where the checker resolved nothing; a target that cannot create a Program or resolve the framework exits 2 with one named reason; .temp joins SKIPPED_DIRECTORIES. — Six rounds of hand-authored predicates answering TypeScript language questions produced a new Critical inside each round fix. The register that failed was the AUTHORITY those questions were put to, not their membership, shape, arms or scope. Five approximations were deleted together; the residual register shrank 9 to 6, every removal carrying the measurement that closed it.
- [Phase 31]: D-31 (1): a bound is enforced on the side that ADMITS — the write side refuses an over-ceiling note at composition, the read side keeps its own refusal, and both read ONE exported constant.
- [Phase 31]: D-31 (2): two halves of one action are keyed on ONE variable — the destination repository is derived through governanceRootOf and keys both the note write and the GOV-02 event; repoRoot no longer decides where a record lands.
- [Phase 31]: D-31 (3): a refusal NAMES the condition that is true — an over-ceiling REGULAR file carries its own clause, decided by a discriminant rather than by message text.
- [Phase 31]: D-31 rejected alternative: leaving `to` unconstrained and recording no audit record for an unanchored destination — it makes the workflow sentence true by weakening the guarantee.
- [Phase 31]: D-32: a run that produced NO exit code is a fourth arm at the CALLER, not a fifth exit code at the runnable — a process killed by a signal runs no catch clause, so the runnable structurally cannot answer for it — D-28's own what-does-NOT-establish block named the non-unwinding fault as outside both boundaries, and 05-pr-quality-gate.md step 3 branched on 0/1/2 and said nothing about a run that produced no exit code. Measured: the derived arm set had cardinality 3; the runnable killed mid-run reported EXIT CODE null, SIGNAL SIGKILL, zero bytes on both streams; no arm matched.
- [Phase 31]: D-32: R-03 was MIS-SCOPED in the record — the windows-latest CI job has existed since plan 20-04, so two STEPS were appended to the leg that exists rather than a job that would have been a fabricated closure — The round-6 disposition document disposed R-03 as add-a-windows-latest-job. Measured from ci.yml: the leg already ran Checkout, Setup Node 22, npm ci, Build, Typecheck and the excluded-e2e vitest suite. What was missing was legibility, so the new steps print and ASSERT the shapes the platform could not construct.
- [Phase 31]: D-32: a human-verification item whose why_human describes a HARNESS is a harness — R-04 closed by five outcomes driven against the real committed installer — R-04 was carried unchanged through five rounds on the reason that it requires a second scratch repository with a prior install. That is a temp home, an install, a reshaped home, a second install, an idempotence assertion and an uninstall — all mechanical. Measured: set cardinality 3, prior shape 2, byte-identical materialization, clean empty-home no-op.
- [Phase 31]: D-33 (31-32): remove-axis — a named human chose it 2026-09-11; freeze-manifest (the plan's recommendation) and derive-both-keep-review were refused. The review-to-corpus coverage gate is DELETED and recorded as a disclosed gate lowering. — The gate's expected side was recomputed from 31-REVIEW.md, a document this project REPLACES every gap-closure round, so the suite went red at the round base on a commit that changed zero source bytes. The axis is removed rather than re-anchored. The obligation moves to 31-38 as a once-per-round recorded one-shot; a one-shot can be skipped and skipping it leaves no red, which is the substance of the lowering. The row floor the removal would have dropped from 16 to 6 is kept as CORPUS_ROW_FLOOR = 33, measured from the test file's own AST. D-33 also disposes WR-35 by DISCLOSURE rather than reverting a named human's D-30 sub-decision 3, and closes IN-16 and IN-17.
- [Phase 31]: D-34: one repository per action, derived at every write-both route ENTRY; the skip arm read from the authority discriminant — CR-22 and CR-24 (31-REVIEW.md) were independently reproduced twice. A property claimed of a FUNCTION is established at the function ENTRY, above every branch: promoteAdmitted derived the destination owning repository nineteen lines BELOW its own fall-through, so the ordinary path split a note and its GOV-02 event across two repositories. A property claimed of a SET is asserted over a set DERIVED from the module AST: NOTE_SKIP_ARMS was a second hand-typed literal beside READ_POSITION_CONDITIONS and filed three conditions under one arm. Two boundaries are PUBLISHED rather than closed, each with the measurement that rejected the alternative: R-31-33-01 (63 dial-seam cases) and R-31-33-02 (the defaults coincide on this box).
- [Phase 31]: D-35 (31-34): `foreign` splits by declaration provenance. A named human answered `split-foreign-by-provenance` on 2026-09-11, refusing `union-head-declared-exemption` and `delete-retained-members`. — The D-30 (2) identity cutover made `foreign` terminal, so the retained `describe` head and `expect.soft` were unreachable for exactly the imported-from-another-framework case they exist for. Both instances were reproduced at the runnable's entry at exit 0 on files that type-check clean. Option A was measured to close only one of the two, because `@playwright/test` DOES declare `expect`; Option C was a disclosed gate lowering. The DISCRIMINANT — an ambient `declare module` block or a declaration file, versus the program's own authored source — is the executor's choice on a measured seven-arm probe table, not the human's words: the plan's literal "imported vs local" reading false-refuses a project's own `./helpers`, and an ambient-block-only reading misses the declaration-FILE shape. RR-10 was re-taken; RR-13 discloses the one shape the split does not reach.
- [Phase 31]: D-36 (31-35): a bound that is REACHED is a check that did not run — frameworkSurface records which limit stopped it and the run exits 2 through the existing could-not-run boundary, never a silent accept — CR-25 was reproduced and bisected three times (two prior rounds, plus this plan at its own base): past SURFACE_DEPTH_BOUND the walk returned a partial surface with no signal and every unreached framework declaration resolved foreign — accept — at exit 0 with zero bytes on stderr. Two refinements were forced by measurement rather than by the plan: the depth bound was ALREADY reached on an ordinary run because the walk descended into typescript/lib (16 of 17 framework files), so the walk now stops at the standard library's edge; and that narrowing created a regression (a framework type behind a library container became unreachable) which this plan's own adversarial probe measured against the base artifact and closed by descending into a container's type arguments only. The installed-package magnitude stays UNKNOWN - verify.
- [Phase 31]: D-37 (31-36): a control asserts its position's ordinary outcome POSITIVELY and its RED path is DRIVEN; an accepted-spelling set and its mutation mirrors are ONE derivation; an input boundary is two independently derived censuses, unioned and compared. — WR-31 measured all four CONTROL rows of check-platform-shapes being refusals and being scored `not refused (correct)` beside ALL CHECKS PASSED: the check asked only whether one refusal CLAUSE STRING was absent, so an ordinary outcome and a refusal for a different reason were indistinguishable. IN-18 measured the forced-absent seam planting 8 shapes it had already decided to skip. WR-32 measured the parity axis recognising the refusal by ONE operator, with both its mirrors written in that operator, and its census blind to an untracked implementation. Neither harness's RULE failed; what failed is whether each can OBSERVE the property it reports on - the class harness-false-result-instances.md records fourteen times. Two further defects were found by measuring before implementing: `exit 0` is not the discriminant at the manifest position (the wrapper exits 0 for both its ordinary answer and its own fail-closed deny), and the symlink CONTROL's target filename broke that position for a reason unrelated to the rule. The visibility widened while the baseline did not move: IMPLEMENTING is the same two files under all three derivations.
- [Phase 31]: D-38: a delivering side's accept set is asserted a SUBSET of the consuming side's over ONE shared corpus, and a record that claims a mechanism is checkable against the tree it names. Amends D-29 (3): the PreToolUse wrapper applies the reader's SAME five conditions, not a weaker three. — WR-36 measured 4 of 13 candidates delivered by hooks/hook-entry.ts and discarded by hostDeliveredRoot, on both hooks.json PreToolUse routes, under a stated reason that existsSync at :42 disproves. WR-33 and WR-34 measured two of this round's own audit records stating facts false of the tree. Nothing bound the two predicates and nothing checked the records, so both classes were invisible while every test stayed green.
- [Phase 31]: D-39 (2026-09-12, round 9, plan 31-39): ONE authority answers which repository owns an action, returning a discriminated `ActionOwner` with no null member, so a consumer cannot fall open without an explicit branch; the governance DIAL root and the LEDGER owner become two parameters on `admit`/`appendNote`/`admitAndAppend`, restoring D-31/WR-10 rather than reversing it. Taken by the developer at a blocking checkpoint, because it reverses plan 31-33's own prohibition on unfreezing `admit()`. — CR-26 and CR-27 were both created by round 7's fix for CR-22 — the EIGHTH consecutive round in this predicate family. The generator is that each round installed its rule as an EXPRESSION AT A CALL SITE, which is where the next consumer picks its own fallback. `ADMIT_FROZEN_SHA256` re-baselined to bb920698…81cd, the SIXTH re-base (the plan text's "seventh" was measured wrong), with R-31-39-01 at the freeze. The freeze extraction was ALSO caught degenerating onto a parameter default mid-change (12,394 body bytes -> 1,885 of parameter list) and is hardened in both halves.
- [Phase 31]: D-40: the root-argument census — the set of places a write path can aim the governance dial or the audit record somewhere other than its own derived answer is DERIVED from source across the 78 tracked .ts files, COUNTED (10 sites, 2 divergences), and DISPOSITIONED from a vocabulary closed at three members, with the sibling axis tail-delegation exclusion deliberately absent because it is CR-27 own coordinate. — Round 8 asked for a census over appendNote repoRoot argument; the census is deliberately WIDER, over both the dial and the ledger argument of all four entry points, because CR-26 and CR-27 are one defect on two different arguments and a census over one would have reported green over the other.
- [Phase 31]: D-40 (7): both harness false results round 8 handed forward become rows 15 and 16 of docs/audit/harness-false-result-instances.md, ordinals read off the table; the self-inflicted one is judged a row from its PREMISE rather than its verdict, with the alternative reading written into the file notes rather than left silent. — Silence is the one disposition this round forbids: an instance carried a second time without a written judgement is how the phase running tally drifted in the first place.
- [Phase 31]: D-41: a claim is corrected by MOVING the mechanism where it can move, and by stating it PER ROUTE AND PER BRANCH where it cannot — D-34 stated only the first half, and round 8 measured three universals false at two of four branches — A mechanism with four branches cannot be described by a sentence about all four: one branch falsifies it. The three universals were DELETED rather than softened, because a hedged false universal reproduces the finding one adverb over. A fourth sentence was false and it was the DISCLOSURE itself — 31-33 publication of R-31-33-01 went stale in the round that closed what it disclosed.
- [Phase 31]: D-41 (3): a register two-sided id binding asks whether a member is DISPOSITIONED, never whether it is TRUE — WRITE_PATH_RESIDUALS gains a PROBE per member, plus both converse mirrors — R-31-33-02 published a departed mechanism through two rounds with the binding green, the cardinality asserted and a seeded control passing. Each member now carries a probe that takes a reading at run time, asserted to agree with the fact the member text states, bound in both directions with a cardinality.
- [Phase 31]: WR-42 reasoning was measured WRONG: the shared-install kit-side store DOES resolve to a governed root, so the widened refusal does not fire on the shipped layout — Driven against a kit home the COMMITTED install.js created: copyKit copies the source agent-factory tree to GRUGOPS_HOME/agent-factory, and that tree carries config/factory.config.json — the in-kit published candidate relative to the kit home. The walk remembers it as nearest and the home stop returns it. Resolver answers the kit home, anchoring conjunct true, promotion ACCEPTED. A control with that one file absent answers null and refuses by name. The installer also materializes no writer and creates no store under the kit home.
- [Phase 31]: D-42 (1): a completeness record is DERIVED from the positions it describes — the walk's swallow-site census finds NINE positions where 31-REVIEW.md's WR-37 names four
- [Phase 31]: D-42 (2): a kept fail-open is published with a NUMBER; measured ZERO throws at all nine positions over 26 genuine walks, so no fail-open is kept and UNRESOLVABLE_CALLEE_RESIDUALS is unchanged at ten
- [Phase 31]: D-42 (3): the instrument a residual is defended by the absence of is the instrument that round owes — a substitute checker through one exported frameworkSurface seam
- [Phase 31]: D-42 (4): a binding's expected side is derived from the ban-set FAMILY the membership authority consults — four sets, eight members, eight rows keyed to the constant that publishes each
- [Phase 31]: D-42 (5): the watched directory names are partitioned by whether a skip there could hide THIS repository's own evidence, both halves derived from the published set with union and disjointness asserted
- [Phase 31]: D-42 (6): the skipped-directory disclosure STAYS on stderr, decided against the written contract, with the stream sharing and the exit-code discriminator stated in the recipe
- [Phase 31]: D-42 (7): the counted thing is named in the emitted line — directory entries the walk refused to descend into, never specs hidden under them
- [Phase 31]: D-43 — a control observes its own effect: the platform-shapes note-position driver reports what happened AT THE TARGET, and the printed label is derived from a closed 11-member outcome vocabulary whose cardinality the gate asserts both ways.
- [Phase 32]: preamble ends at the first level-two heading rather than the first column heading, so a non-column section before any column collects its own prose — The task's own behaviour contract requires a document with zero columns to yield one nonColumnSections entry; that rule and the action prose disagree, and the testable bullet wins.
- [Phase 32]: a legal ticket row outside every column is an unparsed line with a null column, never a section line — This is what makes the old builder spec's Blocked (2) refusal visible to a reader; the discriminator is the line shape, not the heading.
- [Phase 32]: bounds are REPORTED on every parse and never enforced by refusal — a board past a ceiling keeps every row and shortens only its opaque strings — Refusing a board over the ceiling makes a growing board permanently unreadable, which is the failure D-20 rejected by name.
- [Phase 32]: The stale-reason set is FIVE, not four: `unreadable` (a partial parse) shipped in plan 32-01 config arm, so STALE_REASONS is derived in board-model.ts and StaleReason is its projection. — A partial parse is a distinct failure from a missing file or a denied open. A human sent to look for a vanished file when the file is present and malformed looks in the wrong place.
- [Phase 32]: The config dial is the ONE source with a fallback value: with no usable dial the kit runs lean (CLAUDE.md C6). Every other source with nothing to carry forward reports unavailable. — Inventing a substitute for an unreadable board is the empty-board output state D-11 forbids.
- [Phase 32]: main() becomes the one-shot contract and run() the process entry point, because a process must not exit while a watch loop is armed and only the caller can decide that. — The former main() returned an exit code the entry tail passed straight to process.exit, which would have killed the loop the same tick it was armed.
- [Phase 32]: The board corpus's disposition set is NINE members, splitting the contract's `no bucket` partition row into `columnHeading`, `nonColumnHeading` and `blanked` — A comment mutation and a `## Blocked (2)` refusal are different refusals with different consequences for a reader. Seven buckets cannot express the mutation half at all — a mini-board inside a comment reaches none of them — so a corpus recording both as "not a column" could not name what it refused.
- [Phase 32]: `agent-factory/contracts/board.md`'s `id_prefix` clause is unowned by the parser and is recorded as a divergence rather than enforced — `scripts/board-model.ts` is pure and reads no config, which is the property the DASH-06 import-graph guard exists to keep, so it enforces the identifier SHAPE only and admits `- [XYZ-014] ...` today. Carried as corpus row `ctl-id-disagreeing-prefix` and as a `deviation` entry in .planning/WINDOWS.md; the comparison belongs to plan 32-05's join layer, which holds the dial.
- [Phase 32]: The ticket is a second DOCUMENT CLASS with its own closed eight-key set, read by parseTicketDocument in the pure board module; CANONICAL_SCHEMA — the spawn-grant authority — is left untouched rather than widened to carry ticket keys — Plan 32-03 routed tickets through admit and every real ticket was refused with unknown-key, making board-vs-ticket underivable. Widening CANONICAL_SCHEMA would add keys to the Phase 27 spawn-grant authority for a reason unrelated to spawning; a second admit entry point with a widened alphabet would contradict AdmitOptions's structural promise that it can only narrow, and would be required because the canonical alphabet carries no slash while the kit column In Security/NFR does.
- [Phase 32]: D-02's id_prefix rule is enforced by the PARSE as an unparsed line, with the dial's value passed in by the read seam, rather than by an eighth conflict kind — The contract already says a non-conforming bracket makes the line unparsed, and D-10 closes the conflict set at seven with this plan's golden freezing it, so an eighth kind would have been a schemaVersion bump for a rule the contract answered differently. The module stays pure because the dial's VALUE arrives as a parameter rather than as a file read.
- [Phase 32]: A validator fixture repository is a directory carrying BOTH marks a validator run needs (the factory config and an AGENTS.md); a separate wider carries-a-config set keeps the retired-key sweep scanning every committed config — board-snapshot carries a factory config because the board projector reads its wip_limits and id_prefix, so the old single-mark property stopped discriminating. Narrowing the retired-key sweep to the repository set instead would have quietly stopped scanning a config.
- [Phase 32]: 32-06: the read-only guard's blocking two-sided pin is the closure's own node:fs symbol set (6 readers), not the runtime enumeration's cardinality — the first is a function of the repository's code, the second of the Node version (CI 22 vs dev 24), and a pin that reds for an unrelated reason gets loosened until it stops noticing
- [Phase 32]: 32-06: check:dashboard-readonly is a vitest wrapper around the same file the suite runs — the first check:* entry that is not the two-step tsc-and-run shape. The stdlib-second-scanner alternative was rejected because it would give one predicate two authorities (the Phase 29 failure), and the deviation is recorded in the test docblock
- [Phase 32]: The dashboard header is the one line exempt from width truncation: the stale badge, the conflict count and the large-board marker live there, and a cut badge is a frame that looks confident for exactly the reason it should not be
- [Phase 32]: The TTY and non-TTY paths are ONE renderer with two styling constants, never two implementations; a case asserts the styled frame is byte-identical to the plain one once SGR sequences are stripped
- [Phase 32]: truncateCell models code units and surrogate pairs only; grapheme clusters and east-asian width are deliberately not modelled and the boundary is written into the docblock
- [Phase 32]: When a task ships no production code, its green cases are proven to discriminate by planting defects into the committed .js and reverting them - three probes, each reddening the case that claims to catch it
- [Phase 32]: Containment is decided on realpathSync at ONE authority (insideRoot) and the REAL path is what the caller opens — A check made on a lexical spelling is not a check: resolve() does not follow symlinks and readFileSync does. Returning the resolved path also closes the swap window between the check and the read.
- [Phase 32]: An ENOENT target is placed by its deepest REAL ancestor, never admitted on ENOENT alone — Admitting on ENOENT alone admits an out-of-tree path that merely does not exist yet, so the check expires the moment the attacker creates the file.
- [Phase 32]: A containment refusal carries OUTSIDE-ROOT; a resolution failure carries its errno — Collapsing both into one code is the CR-02 discarded-errno defect one register over. A 32-09 case caught it on the first build.
- [Phase 32]: The hard-link shape is an accepted, recorded residual rather than a closed one — No path-based rule can refuse a hard link, and nlink greater than 1 was declined as a heuristic. Logged open in .planning/WINDOWS.md for human disposition.
- [Phase 32]: CR-06 closed structurally: the validator's second ticket-frontmatter reader is DELETED and checkTickets() routed through parseTicketDocument, with the single-authority claim DERIVED by a recursive census over scripts/*.ts (150 files, carrier asserted by name) plus a discrimination case planting the removed reader — A comment asserting a state of the tree is what let CR-06 survive a code review and a green suite; the claim is now delegated to a derived census rather than asserted in prose. The board-model.ts docblock no longer promises a future commit.
- [Phase 32]: Plan 32-13: every dashboard diagnostic goes through one stderr chokepoint (warn), with the write-site count derived from the module AST and pinned two-sided at 1 inside that function. — CR-05 was a true sentence about the wrong boundary. A count of one in the wrong function is still a bypass, so the census asserts the enclosing function name as well as the count, and collects the routes it cannot decide as opaque.
- [Phase 32]: Plan 32-13: warn is variadic over lines, and USAGE is held as USAGE_LINES rather than folded into the refusal message. — sanitizeCell removes U+000A with the rest of C0. A single-line warn would have collapsed the usage block; preserving newlines would have let an argv token forge a diagnostic line. The line boundary belongs to the caller.
- [Phase 32]: Plan 32-13: the three --json framing sentences state the per-line contract, and the site count is derived from the module text and pinned at 3. — WR-06. D-18 behaviour was correct and unchanged; the prose described a different program. Three sentences that must agree are three chances to disagree, so the count is measured rather than trusted.
- [Phase 32]: Phase 32 gap-closure round 1 ends with two OPEN findings: F-03 (check:dashboard-readonly exits 0 over a writer acquired via process.getBuiltinModule with an assembled specifier — a 32-11 residual, measured for the first time) and F-01 (the check:* CI-reachability derivation cannot see check:dashboard-readonly). — The round budget was respected: two bypasses found, one closed inside a file the round already owned, one recorded open rather than fixed in a sixth file.
- [Phase 32]: F-02 closed in 32-14: a safety predicate must be asked at EVERY syntactic position that introduces the value it governs. The fs re-entry rule was correct and asked at 2 of 4 positions, so a named import of the promises namespace reached every writer while only a cardinality pin stood in the way. — Mutation-proven per position: deleting the rule reds 4 rows, reverting only the two new positions reds exactly those 2.
- [Phase 32]: row-without-file now names a refusal by code when the file is on disk, and keeps the byte-identical absence sentence when it is not — one kind, two sentences, no SCHEMA_VERSION move (D-10 kept). — D-10 makes the conflict-kind set part of the schemaVersion:1 shape, so a new row-file-unadmitted kind would cost the golden, the closed-set count test, the contract and the renderer in one edit. The same honesty is reachable inside the existing kind by making actual true.
- [Phase 32]: JoinInputs.unadmittedTickets is REQUIRED with no default: an omitted answer is a compile error, which is what stops a future call site silently re-acquiring the CR-01 defect. — An optional field with a default would let the join go back to inferring presence from the parse successes. The compile error is the mechanism, not the documentation.
- [Phase 32]: A second byte-order mark is CONTENT, not an artefact: normalizeDocument strips at most one, and a document led by two is refused through the rules that already exist rather than by looping. — Looping until a document starts with something the parser likes is the widen-once-per-counterexample shape the contract refuses. The boundary is pinned by the 32-15 refusal table row REF-004, which now carries two marks.
- [Phase 32]: The tab leaves TICKET_CONTROL and the key pattern value capture excludes it in the SAME edit: narrowing the class alone ADMITTED a tab inside a value and a trailing tab, two shapes the grammar refused the day before. — Found by probing the sibling positions of the rule that was narrowed, not by the plan, which named only two of the four tab positions.
- [Phase 32]: No eighth conflict kind for a duplicated ticket identifier: D-10 makes the kind set part of the schemaVersion 1 shape, so readErrors carries the report instead
- [Phase 32]: The reader still pushes a duplicate ticket record, so plan 32-15's total partition keeps no hole; which record is JOINED is answered once in ticketById
- [Phase 32]: A third silent queue skip (an unsafe task name) was closed alongside the two the review named, because the reader's totality claim is false while any arm is silent
- [Phase 32]: splitRow uses trimEnd rather than trim, and neither meta nor trailer is trimmed: the gap before a parenthetical is a delimiter, leading title whitespace is content
- [Phase 32]: The committed golden's stillness is MEASURED by regenerating it and diffing, not inferred from the comparison case passing
- [Phase 32]: Plan 32-18: the --json document is sanitized as SERIALIZED TEXT rather than field by field, because the documents KEYS are content-derived (the dials per-column limits are keyed by column name) and no JSON structural character is in the C0/C1/DEL removal set.
- [Phase 32]: Plan 32-18: stderrWriteCensus is DELETED rather than kept beside channelWriteCensus. One implementation serves both channels, so the two arms cannot drift apart, which is exactly what CR-02 cost.
- [Phase 32]: Plan 32-18: the channel census classifies every reference into four named buckets and counts references independently, so an unanticipated shape is VISIBLE in the carried bucket rather than absent from a short site list. A denominator, not another arm.
- [Phase 32]: Plan 32-18: the escaped six-character form of a control code point inside a JSON string is left as TEXT. Removing it would rewrite a value the consumer asked for, so the boundary is stated in writeDocuments docblock and in the board contract rather than closed.
- [Phase 32]: 32-19: the dashboard watch records are a STATE, not a log — keyed by directory, cleared on a successful re-arm, on an absent directory, on a root change and on stop — An append-only list recorded the same fact once per poll tick (8,640 a day at the floor) and never removed it, so a repaired watch kept being reported as down.
- [Phase 32]: 32-19: WATCH_DIRS is derived from SOURCE_NAMES, FIXED_SUBPATHS and QUEUE_STAGES; the suite asserts the relationship in both directions plus a mutation case, and no directory string is typed in the dashboard — A third hand-typed spelling of the on-disk layout, asserted against a fourth in the suite: a moved subpath would silently stop the watch while the mandatory poll hid it and every gate stayed green.
- [Phase 32]: 32-19: watches are armed against the root the read resolved, and a source the reader refused with OUTSIDE-ROOT is not watched at all — the loop consumes the containment answer rather than re-implementing the rule — Threading the resolved root alone is insufficient: that root joined with a symlinked subdirectory is still the symlink, and the existence check follows it. Measured end to end on a scratch tree.
- [Phase 32]: Module identity in the dashboard read-only guard is decided by a two-sided allow-list of builtin identities; BANNED_MODULES stays as the written record of D-21 and is asserted disjoint from it
- [Phase 32]: A module acquisition this syntactic pass cannot prove is REFUSED rather than constant-folded: an unprovable identity is not a safe identity
- [Phase 32]: Callee resolution is pinned by declaration KIND plus enclosing-scope structure, not by a name-to-line map over 311 call sites, because a pin that reds on unrelated churn gets loosened until it stops noticing
- [Phase 32]: The ticket-reader carrier decision is FILE-scoped by choice: a file naming both keys in one place and scanning text in another is a carrier, with the over-detection paid for by three named exemptions rather than by narrowing the question again (32-21, WR-01).
- [Phase 32]: A census blind spot is STATED in its docblock and MEASURED by a case, never narrowed away: the runtime-assembled ticket key spelling is pinned at zero so a later claim that the census would have caught it argues against a measurement (32-21).
- [Phase 32]: Every check:* script belongs to one named class with its own reachability proof and a pinned size; an unclassifiable script is a failure naming it, never a continue. The DASH-06 control CI reachability is now mechanical (32-21, F-01).
- [Phase 32]: 32-22: the DASH-04 watch chain is measured live rather than through a seam — event path 278/279 ms, poll alone 1003/997 ms with every watch forced dead, five writes coalescing to one document, four mutations showing each case can fail.
- [Phase 32]: 32-22: a poll-delivered document does NOT carry a watch-failure record, by design (WR-06 — a poll tick re-arms before it emits and a successful re-arm deletes the record). Both regimes are measured and the boundary is pinned by an assertion plus mutation M4, rather than asserting the plan's untrue wording or dropping it.
- [Phase 32]: Round 2 measured 25 of 26 recorded reproductions closed, including round 1's F-01 and F-03, while raising five new findings — four created by this round's own fixes — The created-versus-inherited ratio did not improve (4 of 5 versus round 1's 1 of 3); three of the four share one shape — a derivation whose subject is a set defined by a syntactic complement, leaving a third population unasked
- [Phase 32]: The class of a module specifier is decided by ONE exported authority (classifySpecifier) with a total three-way partition; foreign is refused by construction, not screened against a list of spellings — A syntactic complement admits every spelling nobody thought to subtract; 32-24-RED-baseline.txt measured three such spellings green over a live writer
- [Phase 32]: The closure walk was SPLIT: jsImportClosureFacts reports foreign edges and jsImportClosure carries the throw — A walker that threw immediately makes the read-only guard's own foreign-specifier census unreachable; a predicate that is never ASKED cannot refuse
- [Phase 32]: The admitted-bound member-path set is a SECOND set with its own count and its own written read-only claim, not a flag on the census entries - so re-greening the DASH-06 guard over a bound writer costs two recorded decisions instead of one list entry — The F-08 bypass was exactly 'one plausible edit re-greens everything' (measured at exit 0 / 135 passed over a live 53389-byte writer), so the fix had to make the second decision unmissable in a diff rather than merely present
- [Phase 32]: An unprovable binding is REFUSED rather than tracked: a name with more than one value-write carries a value this syntactic pass cannot decide, at both the declaration site and the assignment site — Following the reassignment to pick the 'real' value is the cleverer-pass instinct the acquisition rule already refuses one register over, and a guessed value would be recorded in the census as a fact
- [Phase 32]: HUMAN DECISION (plan 32-33 Task 1 checkpoint): option A — publish `stem` on `TicketRecord` and bump `SCHEMA_VERSION` to 2. The human selected "A: Publish stem, bump to v2"; no further reason text was given. — The published snapshot shape is version 2 as of plan 32-33. The SCHEMA_VERSION docblock previously carried two disagreeing sentences (an added field is additive / any shape change bumps the number); they are reconciled into ONE rule, stated in agent-factory/contracts/board.md as well as in the module: ANY change to the published shape moves the number and regenerates the golden in the same commit.
- [Phase 32]: The presence question in joinSnapshot is answered by ONE derivation (presenceOf) over three measured sets, with `absent` reachable only as their arithmetic complement; `empty-stem` is a READER refusal code declared beside `duplicate-id` and deliberately NOT a member of the grammar-owned TICKET_REFUSAL_CODES. — Two earlier rounds each closed one population by adding one more map beside the one already there, and the third population fell between them. A fourth map would have created a fifth. Listing empty-stem among the grammar codes would make a two-sided closed-set assertion say something false about which authority refused what.
- [Phase 32]: The --json guarantee is about what ONE PARSE recovers, not about the bytes on the wire: values and keys are scrubbed BEFORE serialization, because JSON escaping of the C0 range and post-serialization removal of what stays raw are exactly complementary and each hides the other's gap — Measured: 14 control code points recovered from a document whose raw byte count was zero, from four planted content-derived sites including an object KEY
- [Phase 32]: The post-serialization sanitize pass is RETAINED as a backstop with its present redundancy STATED, not claimed away — Removing it alone reds nothing (M2a) because scrub covers every content route and JSON.stringify independently escapes the newline; M2b/M2c measure that it is what keeps three raw-byte cases green under a scrub with one branch missing
- [Phase 32]: The live event-path wait deadline is DERIVED from POLL_MS minus a named margin (750 ms), with the two attribution comparisons byte-identical to HEAD — A red by timeout prints no latency; a red by comparison prints the number that failed. WR-07's CI-topology half deferred to Phase 33 / CAP-02 in writing
- [Phase 32]: 32-36: the one-authority census decides by the key's PRESENCE as a word in a resolved static text and by a String.prototype/RegExp.prototype-derived refused complement, not by syntactic position and not by an enumeration — Four ordinary second readers measured at zero added carriers before; each is closed by a DIFFERENT mechanism (position rule, enumeration, and staticText's missing join-resolution arm), proven by five mutation runs. Over-detection is paid in five new named exemptions, one of them on production code (scripts/check-diff-disposition.ts), recorded as an owned residual.
- [Phase 32]: 32-36: check-script classification returns one row per TARGET, and CHECK_SCRIPT_CLASSES pins TARGET counts with a sum equality over the manifest-derived total — First-match .exec proved the first of two gate modules and let the gate arm beat the suite arm. The first-match mutation initially red only one case because 11 scripts carry 11 targets, so a case perturbing the manifest in memory (target count 11 to 12, script count unchanged) was added.
- [Phase 32]: Gap-closure round 3 ends with every finding OPEN and no source file touched: this plan owns none, and a closure applied at the end of a round in a plan that does not own the file is how the previous round's first finding was made
- [Phase 32]: The created-versus-inherited ratio fell for the first time in Phase 32, to 2 of 5 from round 2's 4 of 5, and both created findings are diagnostic-sentence defects rather than bypasses of a safety invariant
- [Phase 32]: 32-35's record of 77 check:diff-disposition findings is corrected to 78: the count never moved, the earlier instrument counted (added) finding lines only
- [Phase 32]: Plan 32-38 keeps presenceActual's joinedStem === undefined branch rather than deleting it: no tree the reader can read reaches it (measured, and structural — ticketPopulations fills byStem and byId in one loop over the same record list), but the exported presenceOf against a directly-constructed TicketPopulations does. The unreachability is held as a derived invariant over the two maps, with a message naming the three changes that would make the branch reachable again. — An unreachable branch is proved unreachable by a written-down failed attempt, never deleted on the strength of an argument; and a branch set is derived from the module by TypeScript parse rather than counted by hand.
- [Phase 32]: agent-factory/contracts/board.md's presence table is now proved equal to presenceActual's sentences in BOTH directions at run time, located by a new dedicated '### The presence table' heading and bounded at the next heading, with its row count derived from (branch count minus branches proved unreachable from the reader). The prose fact-count it carried was wrong (three where the table distinguished four) and was corrected. — D-04 makes the contract normative, so a clause it states that the code does not produce is a wrong answer with the authority of a spec — review WR-01's finding. A one-directional check is how the drift happened.
- [Phase 32]: Plan 32-38 did NOT flip any REQUIREMENTS.md checkbox or the ROADMAP phase status; DASH-03/05/07 stay unmarked for the round-4 verifier to decide. scripts/board-tracer.test.ts was added to validate.test.ts's NOT_A_SECOND_AUTHORITY registry (count 8 -> 9) with its reason, read before it was exempted. — A premature requirement flip already had to be reverted once in this phase; and the census registry's own rule is that an exemption is a judgment recorded with its reason, never a quietly bumped constant.
- [Phase 32]: Plan 32-39 renamed the presence discriminant to `admitted-under-this-id` (not the review's `admitted` or `declared-by-a-document`): the lookup is `byId.get(id)`, so the name states the lookup's subject and reads as the converse of `admitted-under-another-id`. Landed at 18 sites derived with a text-forcing search — the plan's recalled 4/4/8 was two sites short — with the published golden proved byte-identical (sha256 unchanged, schemaVersion 2). — A discriminant pinned two-sided is contract surface (D-11, D-19), so a name asserting a fact its lookup never measured is a wrong answer carrying the authority of an exported constant. The rename is guarded by a DERIVED spelling-set assertion rather than by care: a half-done rename reds naming file and line.
- [Phase 32]: Plan 32-39 closed IN-02 and IN-03 by asking the question the code means rather than adding filters: `Object.create(null)` at the two accumulators that take content-derived keys (derived set — 15 candidates parsed, exactly 2 qualify), and ONE `Object.hasOwn` accessor over the toolchain register with the parse asserting exactly one read exists. Live answers diffed identical before and after; both sibling arms asserted. — Three guarded copies of one rule is the same drift shape whose two-file version was the entire reason IN-03 was filed. The premise each `unreachable` claim rests on is now a failing assertion over the live set, not a docblock sentence — this repository has recorded six false harness premises across four rounds.
- [Phase 32]: Round 4 tested and FALSIFIED its own principal cross-fix hypothesis by measurement: a specifier recovery miss on a blanked span is unreachable, so the widened bare arm cannot turn one into a silent skip. The reachable half of the fallback is regular-expression interiors, recorded as F-16.
- [Phase 32]: The created-versus-inherited ratio for gap-closure round 4 is 5 of 8 - a RISE against round 3 (2 of 5) - reported without softening. Four of the five created findings are the same class: a set enumerated over one spelling of the thing it is about.
- [Phase 32]: Phase 32 closes by Option C (defer-to-next-phase): its 18 open items are carried into a new sub-phase (Phase 32.1, to be inserted before Phase 33), not overridden and not fixed in a fifth round — Chosen by the human at plan 32-41 Task 3, after being shown the eight open findings (F-14..F-21), the round-4 created-versus-inherited ratio of 5 of 8 which ROSE against round 3's 2 of 5, and the five drafted override blocks read as written. Verbatim words: "defer to new sub-phase before next phase." The drafted overrides stay unapplied; 16 of 18 items are re-homed to Phase 32.1 and the two Windows/CAP-02 halves keep their recorded Phase 33 owner.
- [Phase 32.1]: The D-09 loader oracle runs in a CHILD node process, from a real script file in an OS temp dir — Measured: registerHooks inside a vitest file records ZERO resolve events (Vite rewrites dynamic import() into vitest own module runner, which never reaches Node resolver), and node --input-type=module -e leaves process.argv[1] pointing at the entry we pass, so is-entry runs the dashboard main. A real child script keeps argv[1] on the oracle and the corpus inert.
- [Phase 32.1]: The scripts/ file set is derived with git ls-files -- scripts/*.ts and floored above 100 — git default pathspec matching has no WM_PATHNAME, so a bare star crosses the separator. The intuitive scripts/**/*.ts spelling returns 26 of 153 and every census over it passes while covering a sixth of its subject. The floor makes the wrong spelling fail at 26 instead of quietly narrowing.
- [Phase 32.1]: The two new *.test-support.ts modules are COUNTED in the LANG-07 non-test module corpus, not excluded — That corpus is enumerated by file shape and pinned equal to its git ls-files side. Excluding a third spelling of test-file would edit one predicate input in two places (the D-24 drift shape) and narrow every scan reading the set. A wider scan can only find more. Pins moved 83 to 85 and 56 to 58 in the same commit.
- [Phase 32.1]: Four disposition rows carry a real before value rather than an em dash, because the register README defines that column as the clause as it read before the change and a genuine predecessor existed; binding is unaffected since the gate matches on either side. — An audit register whose rows only a machine can read defeats the purpose of the register, and an em dash where predecessor text exists records a falsehood about the change.
- [Phase 32.1]: The after cell holds the verbatim source sentence, pre-flighted through normalizeSentence for all 38 rows, not the gate normalized print of it. — The normalized form binds trivially and tells a human reader nothing; the pre-flight is what makes the verbatim form safe.
- [Phase 32.1]: check:diff-disposition exits 0 for the first time since 2026-09-14: all 78 clauses WINDOWS.md row 176 named now carry binding disposition rows (38 from plan 32.1-02, 40 from 32.1-03), with the base commit, watched corpus, override tiers, clause comparison and ledger all untouched. — The fall is measured in four attributed counts (78 -> 40 -> 3 -> 0), with "over 39 elements" and "2273 changed clause(s) derived" identical in the first and last captures, so the fall is provably from rows written rather than from evidence removed.
- [Phase 32.1]: A FROZEN disposition finding binds only through a row carrying ONE clause: 31-29.md already held a row for the three context-compaction clauses and bound none of them, because all three sentences sat in one after cell and the gate normalizes a single cell against a single clause. — That row read correctly to a human and was invisible to the machine, which is how those three findings outlived the plan that authored them. Later plans adding rows must write one row per clause; the earlier row was explained, not edited.
- [Phase 32.1]: CI_EXEMPT frozen and its three raw reads routed through one own-property accessor — the IN-03 remedy applied a second time, and the third census member that let the toolchain class be deleted
- [Phase 32.1]: The toolchain check-script class DELETED rather than kept: the derived register census drops 3 to 2, clearing task 1's floor, so the plan's keep-the-class fallback was not taken
- [Phase 32.1]: The declared check-command shape set's cardinality is derived from the manifest — every shape must be OCCUPIED by a live entry, so an exemption written in advance reds
- [Phase 32.1]: Measurement disproved the plan's claim that five F-21 shapes passed the old counter silently: all six went red as count mismatches; the silent pass needs both readers blind at once (four such combinations measured and pinned)
- [Phase 32.1]: The D-08 cutover proceeded on a human decision: the extractor is a tokenizer, the second grammar and its blanking pass are deleted, and the parser is acquired lazily through createRequire so the committed build output stays builtins-only — An async dynamic import would have made jsImportClosure async and changed all six production call sites including the Windows-leg one; createRequire keeps the signature and is the in-repo precedent (uat-spec-integrity.ts:729-734)
- [Phase 32.1]: scanSource and its exported view stripNonCode were deleted on a measurement (zero call sites repository-wide), not on RESEARCH assumption A4 — The plan forbids deleting an export without measuring its callers; the referent search is recorded in 32.1-06-RED-baseline.txt section 1
- [Phase 32.1]: The builder is a TAGGED TEMPLATE, not a helper a caller may wrap a value in: a helper is a discipline to remember at every new sentence, and F-14 is exactly a site nobody remembered — The escaping is a property of the constructor, so there is no arm in which a caller opts out and nothing to exempt
- [Phase 32.1]: TICKET_CONTROL is untouched: the remedy for an admitted control byte is that the SENTENCE spells it, never that fewer documents are admitted — Widening the grammar reaches DASH-01 and changes which tickets are readable at all; asserted unchanged by two permanent cases rather than promised
- [Phase 32.1]: CONTEXT.md D-07's retired site-list derivation names no artefact on this tree; the nearest derivation-shaped artefact is the visible()/sanitizeCell two-authority pin, which SURVIVES — Recorded in the census docblock and in 32.1-07-RED-baseline.txt section 4 so nobody deletes the pin looking for the retirement sentence subject
- [Phase 32.1]: F-18 second predicate is the RUNTIME builtin census (node:module isBuiltin), not a second list - it disagrees with the recorded allow-list in both directions — The pair is measured, not described: each predicate is run with the other disabled, in both directions, and both mutants red the new F-18 cases
- [Phase 32.1]: acquisitions owns the dynamic-import answer; the opaqueSpecifiers route for it is deleted with a note, and the refusal names the argument node kind through one exported sentence builder shared with the closure walk — Two registers answering one question is the class this phase closes; two positions must not become two grammars
- [Phase 32.1]: The prose-shaped contract-versus-code equality compares DISPOSITION-TAGGED code classes, so one toEqual names both failure directions at once
- [Phase 32.1]: The open errno set collapses to one class token, so an open code set can still be compared as an equality rather than as a containment
- [Phase 32.1]: The watch arm's liveness gate and its handle consume one value from one containment decision (F-20), with the finding's measured bound recorded in the code rather than overstated
- [Phase 32.1]: The human answered GO to the blocking-human checkpoint: exactly one run of the live claude-CLI end-to-end lane on the ambient authenticated session. — D-13 is a locked user decision specifying a blocking checkpoint with a named go; a workflow dial does not override a locked decision. The go covered one run and its transcript, and nothing else.
- [Phase 32.1]: The live lane went RED and was NOT re-run; the exit code is recorded as derived from the runner summary rather than measured by wait(). — A second run to see whether it passes this time is how a flaky result becomes a claimed one. The wait() capture was lost when the watchdog shell was reaped after being suspended to stop it killing a healthy buffered run; the limit is named in 32.1-10-LIVE-TRANSCRIPT.txt section 4.
- [Phase 32.1]: Plan 32.1-12: the code point is planted in the repository ROOT's own directory entry name, not the claimed-stage entry the plan named — isSafeTaskName admits only a narrow allowlist, so the plan's plant leaves by the already-built unsafe-task-name arm and reproduces nothing.
- [Phase 32.1]: Plan 32.1-12: the three pinned census counts are the instrument's own observed values (published 86 unmoved, content 23 to 26, owned 41 to 44). Arithmetic would have predicted content plus two and been wrong: the declaration has THREE published sites and the unowned rows are a subset.
- [Phase 32.1]: Plan 32.1-12: the stderr channel was ALREADY spelled before the change (the dashboard applies the builder a second time at its warn chokepoint), so two channels carried the defect, not the three the plan predicted. Recorded as a disproved premise rather than restated.
- [Phase 32.1]: 32.1-13: the two per-class carve-outs in the sentence builder are DELETED, not narrowed — every substitution at a published position in the three board modules is built through the builder (42 cutovers), enforced as a two-sided published-equals-owned equality with one pinned count. — Both classes were measured wrong: path by plan 32.1-12's end-to-end reproduction, and internal by a probe run in 32.1-13 showing a platform ENOENT text republished at board-dashboard.ts naming a path twice with the code point deleted. A hand-maintained class table is the rotting-set failure this repository has paid for twice; narrowing one class and keeping the other is the shape its ledger records failing round after round.
- [Phase 32.1]: 32.1-14: a recovered parse is a NAMED refusal carrying its diagnostic count, and the review premise that a non-literal declaration specifier is 'a syntax error rather than a live shape' is DISPROVED by measurement — On this parser in ScriptKind.JS both 'import a from foo;' and 'export * from bar;' produce ZERO parse diagnostics and an Identifier specifier. That is load-bearing rather than trivia: had the premise held, the diagnostics refusal would fire first, the declaration arm would be unreachable, and its case would be green for the other change's reason. The two refusals are therefore genuinely independent and each was proved to red alone.
- [Phase 32.1]: 32.1-14: IN-04 is closed by a named refusal at the fact, NOT by raising engines.node to >=22.15 — The review offered both. A named refusal costs a contributor on a supported runtime nothing; raising the declared floor costs one on an older 22.x their whole checkout. The child also reads registerHooks off a NAMESPACE import, because a named import of an absent export is a link-time SyntaxError and could never be the thing that checks whether the export is there.
- [Phase 32.1]: Plan 32.1-15: the human answered NO-GO at the blocking-human live-lane checkpoint (2026-09-18). Task 3 skipped entirely, zero tokens spent, no transcript written, scripts/e2e/uat-live.test.ts byte-unchanged. — A no-go is a legitimate terminal outcome of that checkpoint. Task 1's diagnosis attributed two of the three live failures to suite expectations a re-run cannot change, and the third to a per-call budget a re-run would have to change first to be informative.
- [Phase 32.1]: Plan 32.1-15: the completion equality now names FOUR sources and twenty-nine items; this phase's own code review is the fourth, derived in the tool from its headings. — An equality blind to the review of the code it measures is an equality over the wrong set. The widening moves the denominator only in the harder direction, which is what distinguishes a scope change from a moved goalpost.
- [Phase 32.1]: Plan 32.1-15: the A2-live prod-deploy deny assertion is UNSATISFIABLE on the channel it reads (measured); the MECHANISM is intact (the real guard executed, deny envelope returned). Rows 211-213 stay open - a diagnosis is not a closure. — A matcher over agent-authored output can observe only that an envelope appeared; the guard's refusal is established by the offline point-of-effect oracle. Keeping the two claims separate stops a safety red being over-read or explained away. The deny case was not weakened, skipped or narrowed.
- [Phase 33]: 33-07: the GAP-D1 flip is declared before any capture — 33-FLIP-MANIFEST.md scopes the residual rule to five DERIVED live-surface parts (publicDocsCorpus 12, docs/ minus docs/audit 7, top-level .planning ledgers minus four closed-period records 5, the flip class archived records 4, *-RUNTIME-EVIDENCE.md 1; pinned 28), one flip row per cell (62 across 14 files, PROJECT.md added with reason), a distinct correction class (10: nine archived "9 cells" sentences measured as 7, plus the runtime-evidence "all empty" heading filled 2026-07-29), the D-18 citation form, and a two-valued status field; scripts/check-flip-manifest.ts parses that declared side, derives the actual side from git and the tree, checks every anchor against the tree in both states, and fires its residual/citation/commit-set rules only when discharged; wired into ci.yml; 37 planted-tree cases, two reproductions seen RED first.
- [Phase 33]: 33-08: the live lane is a thin wrapper over scripts/capture-live.js — one runner invocation, assertions over the summary artifact only (outcome line, D-02, D-04, D-05, D-07, recorded bound = derived bound, --verify-artifacts); the loud-skip keystone, its test-of-the-test and the cleanup block kept byte-identical (sha256-proven); the approval variable asserted absent at run time on the env object handed to the child; A3-live-N retired (its gating twin worktree-dogfood.test.ts unchanged); the docblock states the measured npm-test fact behind WINDOWS.md row 214; the deny matcher's header records the decoded hook_response.stdout field as its third, sound input class with the decode as its condition, function untouched
- [Phase 33]: 33-04: test-internal path comparisons normalize AT THE COMPARISON through the one normalizer, separator-parameterized so the windows spelling is a case on a POSIX host; board-model golden/mirror reds were measured from the CI log as this class, not downstream of 33-03
- [Phase 33]: 33-04: the guarantees +0-not-to-be-+0 windows red is a plain zero (os.tmpdir on win32 never reads TMPDIR), not a signed zero; plant TMPDIR/TMP/TEMP together; the same install.test.ts site is deferred to 33-06
- [Phase 33]: 33-05: host absences are named, counted skips through the platform-shape corpus (every test-side FIFO, mode-0, control-byte, symlink and self-signal fixture staged by the corpus constructor or probe, printed in the one SKIPPED SHAPES format, remainder size derived never pinned); three plan premises corrected from the CI log: the guard reds were the could-not-read arm behind an MSYS mkfifo exiting 0, the check-nul-bytes reds were 14 unpinned CRLF checkouts now pinned from a derived set, and the label-agreement reds were 5 s timeouts
- [Phase 33]: 33-06: the eight freshness.test.ts windows reds were the gate's LAUNCH of the compiler (a shell-less spawn of the npx.cmd shim, status null, no compiler text, 282 ms), not the clone, not dependency resolution, not tsc; freshness.ts now runs typescript/lib/tsc.js under process.execPath with named launch/locate refusals, and Test 3 demands the compiler's own diagnostic code — Reproduced on darwin by making npx unreachable (same sentence, 0.18 s); scripts/check-build-parity.ts:134 records the identical case from review 32.1-14; the fix is at the launch layer only
- [Phase 33]: 33-06: install.test.ts compares its kit root canonically on BOTH sides (realpathSync.native then the 33-03 normalizer) with the forward-slash spelling asserted separately; the CI log shows its three windows kit-path reds were separator-only (RUNNER~1 on both sides) and the 8.3/long-name class is confined to context-io.test.ts, disproving RESEARCH item 2 for the install suite — Two classes, two fixes, one helper whose comment says which step answers which, so neither is deleted as redundant
- [Phase 33]: 33-06: two install-suite fixtures built with spawnSync ln -s (MSYS ln exits 0 and leaves a COPY on windows-latest) are staged through stageSymlinkOrSkip; the pinned-clock migrate wrapper imports by pathToFileURL (a bare Windows path is refused as protocol d:); the R-5 temp-root premise plants TMPDIR, TMP and TEMP; process.platform count unchanged at 15 — Every class read from the CI log's Received text; every new skip arm driven on darwin via FORCE_ABSENT
- [Phase 33]: 33-09: CAP-02 NOT marked complete - CI run 35499800942 for d9bd4315 concluded failure on BOTH legs (ubuntu 2/5342 in uat-spec-integrity GREEN 1b/ORDERING, mis-attributed to the .temp class; windows 31/5342 in 8 files, 13 predicted + 18 beyond, 10 of them from publicDocsCorpus's host-joined examples/ part); no fix, no re-run, no platform conditional, no ledger flip; rows 229-235 appended via the tool; row 186 has a second green windows measurement, not disposed
- [Phase 33]: 33-10: the one authorized live capture ran once (11.75 USD, 31 min 07 s): CAP-03 both sides hold on both dispatch paths, the prod-deploy deny observed on the hook channel for the probe in both, grugops 2.1.0 loaded from the plugin cache — OUTCOME: fail because the D-07 comparator (dual-path-equivalence.ts) asserts byte-identical model prose and keys on model-chosen task ids; classed SUITE in 33-DIAGNOSIS.md, nothing fixed, nothing re-run, nothing flips (D-20) — D-11 requires a red run to be diagnosed at zero tokens and re-asked in the NEXT round; D-07 says byte-identical prose is not asserted, and the runner asserted it by construction
- [Phase 33]: 33-10 KIT findings recorded verbatim, not fixed (D-20): the --agent path's session carries exactly the coordinator adapter's 7-tool grant (no MCP admission tool) and its nine notes were hand-written by the Write tool after the guard refused the heredocs; the guard's command model refuses 2>&1 and $var on tool name alone (15 of 17 live denies, reproduced offline); admitAndAppend writes verified_by: undefined when the field is absent (reproduced offline) — each has an offline reproduction in 33-DIAGNOSIS.md and belongs to gap-closure round 2 of 4; CAP-03 / CAP-01 stay unmarked on a red run
- [Phase 33]: 33-11: GAP-D1 HELD (human, 2026-09-20) — the 33-10 capture reads OUTCOME: fail on the D-07 comparator, so under D-20 nothing flips: manifest status stays pre-capture, every flip-class and correction-class row untouched, no WINDOWS row added, PROJECT.md owed to the capture-day commit (declared F59-F62 but absent from 33-11's files list); CAP-01/CAP-02/CAP-03 stay open with separate citations (33-CAPTURE-SUMMARY.md vs 33-CI-MEASUREMENT.md Part 2)
- [Phase 33]: 33-12: D-07 verdict is a path-invariant projection (per role count + kind multiset + author, verdict marker, note route); the held round-1 capture still reads divergent by six named sentences — corrected, not softened (D-20). The replay comparator is informational only.
- [Phase 33]: 33-12: the scored transcript streams into a runner-owned sibling scratch asserted outside target/home/cwd (CR-01); runTarget/LiveOps seam for 33-13. LIVE_ALLOWED_TOOLS untouched pending the 33-21 KIT decision.
- [Phase 33]: 33-12: D-05 provenance = plugin by name + cache path validated under ~/.claude/plugins + sha256 content digest over git ls-files vs the checkout; pass unreachable unless MET (CR-02, WR-04). Self-repro: UNMET vs current HEAD, MET vs a checkout at 8f05ed42.
- [Phase 33]: 33-14: publicDocsCorpus() forms every walked member once through corpusMember(rel, separator = sep) = toPosixWith at the walk's acc.push (D-15); the over-budget refusal message keeps its host join spelling because Test V pins exactly one call; bannedClaimScanOverlap stays 2 and is expected 2 on Windows since both overlap members reach the corpus through named literals, never the walk
- [Phase 33]: 33-15: test expectations derive through the module's own host function (resolve, realpathSync.native, {HOME,USERPROFILE}, the renderer's cell escaping); deep drive() fixtures compose single-character segments under DEEP_FIXTURE_MAX_PATH_CHARS=240 asserted as a premise; no platform conditional (D-14/D-15)
- [Phase 33]: faultKey is REIMPLEMENTED inline in the kit-shipped runnable uat-spec-integrity.ts rather than imported from posix-path.js (the runnable is materialized alone onto hosts, node: builtins only); the suite holds it equal to toPosixWith over discriminating spellings (33-17)
- [Phase 33]: A depth bisected in one arrangement is never planted bare in another: mixedArrangementDepth derives 2x the measured one-file overflow for every two-file case, pinned by test AD; U-1/U-2 diagnosed as cause class SUITE with the ubuntu shift UNKNOWN - verify until 33-20 (33-17)
- [Phase 33]: 33-19: assert an echoed value in the form its producer publishes it (quoteValue = JSON.stringify), and assert a historical checkout's arm as the host-independent fact plus a named two-shape classification that refuses a third - never a platform branch
- [Phase 33]: 33-19: check-build-parity.ts takes the 33-06 compiler launch (typescript/lib/tsc.js via createRequire, under process.execPath, in place); a git-diff-verdict gate is tested against a built diff-clean clone, not the checkout
- [Phase 33]: 33-13: cleanup is a pure truth table over (exit code, --keep-target) applied to two scratch classes — the flag decides targets and kit homes; the flag OR a non-zero exit preserves the paid transcript scratch, each surviving path printed. A plugin install that does not complete THROWS through fail (installOutcome) before any platform child; --out refuses a flag-shaped value (IN-08).
- [Phase 33]: 33-16: the trusted-root walk's start is canonicalised where the cwd is READ (canonicalWorkingDirectory, rung 1) so a link-spelled cwd names the target on every host; the 31-15 mirror's two anchors stay byte-untouched
- [Phase 33]: 33-16: a non-regular GOV-02 ledger position is classified by TYPE (one statSync, no new node:fs binding) before any open; the fstat guard stays as the race authority and both write-side arms carry 'refused rather than waited on'
- [Phase 33]: 33-16: every directory-symlink fixture in context-io.test.ts is D-16-routed through stageSymlinkOrSkip (10 raw sites to 0, 13 helper sites; 35 counted rows under the seam); rebuilding context-io.js always requires npm run generate:hook-manifest
- [Phase 33]: 33-20: CAP-02 NOT MET on run 35579263776 — ubuntu conclusion success (first green ubuntu leg; the 23-command gate chain reached), windows failure on ONE class in one file (35 reds in context-io.test.ts WR-15 block: 33-16's rung-1 realpathSync.native expands 8.3 names, the block's tmp15 fixtures preserve them); row 236 appended, rows 186/193/226-235 not flipped, no fix (D-11) — D-13: both legs must read success; a red leg is inventoried and handed to round 3, never fixed inside the measurement plan
- [Phase 33]: 33-21 KIT decisions (human, 2026-09-21, blocking-human checkpoint): ledger-and-hold — all four 33-DIAGNOSIS.md KIT items (§ 1.4 (a), § 1.4 (b), § 2, § 3) accepted open for round 3; (a) round 3 carries the MCP admission tool propose_note in the --agent coordinator grant; (b) round 3 makes the reader REFUSE non-sanctioned hand-written notes on read. The round-2 go was HELD: Task 3 not presented, Task 4 not run, no capture, no push, zero tokens; outcome word no-go; nothing flips (D-20). The four WINDOWS.md rows are appended by 33-23 Task 1 through the tool, not by 33-21. — The diagnosis's divergence (i) is deterministic on the current kit, so a round-2 capture would diverge on the note-route axis for a KIT reason; the human chose not to spend the go (floor 11.75 USD, 31 min) on a predictable divergence. Round 3 lands (a)/(b) first, then asks for its own go (D-09).
- [Phase 33]: 33-22 (round 2 hold): Task 1's one-way GAP-D1 flip checkpoint NOT presented — the round's outcome word is no-go (33-21 ledger-and-hold; no round-2 capture) and CAP-02 is NOT MET on run 35579263776 — so the hold is mechanical under D-20: manifest § 7 hold record + a second dated register note, every F/C row untouched, status pre-capture, gate 28/28 exit 0, no requirement marked complete, F14 literal not written; round 3 owns the KIT items, row 236 and a fresh go
- [Phase 33]: 33-23: the 18 accepted-open review findings and the 4 KIT items are WINDOWS.md rows 237-258 through the tool (open 207 -> 229), left open not waived; no ledger row flipped on a run whose windows leg reads failure
- [Phase 33]: 33-23: nine Phase 33 deferred items resolved only with the fix commit plus the CI leg that measured the class green on run 35579263776; the ten-context-io-reds item stays open (8 of 10 green, W-20/W-21 moved onto row 236); CAP-01/02/03 stay Pending, requirements.mark-complete deliberately not run
- [Phase 33]: Round 2 verified gaps_found 0/3 (2026-09-21): CAP-02 genuine fail on ONE class (context-io 8.3 short-name spelling, row 236, run 35579263776 ubuntu green / windows 35 reds); CAP-01 HELD by human ledger-and-hold; CAP-03 held + round-2 review CR-01 (verdict inputs re-read from subject-writable disk after the run; LIVE_ALLOWED_TOOLS unscoped). Round 3 inputs on disk: row 236 authority, review CR-01+WR-01..06, KIT (a) carry propose_note in coordinator grant, KIT (b) refuse hand-written notes on read, manifest §7 two flip amendments, push-before-checkpoint sequencing.
- [Phase 33]: D-33-R3-01 (33-24, assumption_delta = promote): rung 1 of canonicalDirectoryPath (realpathSync.native, the kernel's final path — long names on win32) is the module's ONE published spelling of a directory on every host; rung 2 (realpathSync) stays a fallback INSIDE the ladder for a platform with no native variant and is never a published spelling on its own. Recorded BEFORE any code edit. — Evidence on disk: (1) the rung-identity property at scripts/context-io.test.ts:11615 proves rung 1 is idempotent over rung 2's output (realpathSync.native(realpathSync(r)) === realpathSync.native(r)) while the converse is disproved by the 8.3 class (RUNNER~1 vs runneradmin, WINDOWS.md row 236); (2) tier 0 (hostDeliveredRoot) already publishes rung 1 and 33-16 put the cwd tier on it; (3) 33-15 derived W-23..W-25 through rung 1 and all three read green on run 35579263776 (33-CI-MEASUREMENT.md Part 3 § 3.3). Defining rung 2 as the published spelling would put the cwd tier and tier 0 back onto a spelling the kernel does not answer, re-opening 33-16's W-21.
- [Phase 33]: 33-25: no grandfather clause for the note seal — a note composed before the seal existed is refused on read like any other unsealed note, proven against the last pushed sha's own writer (S4 base 1 / HEAD 0); the two board-snapshot fixtures re-sealed, 35 + 10 derived reds dispositioned
- [Phase 33]: 33-25: the seal is unkeyed by necessity and the un-forgeable point-of-effect tier (deny file-writing tools under the context root) is a human kit-capability decision not taken; stated in the module, the contract, the CHANGELOG, handed to 33-34's ledger close as two rows
- [Phase 33]: 33-26: the one field guard (assertNoteScalar/assertNoteRefs/assertNoteFields) refuses an absent or mistyped note scalar by name before anything is composed; asked inside composeNote and at the top of admitAndAppend and composeThreadNote; the MCP boundary keeps its own empty default
- [Phase 33]: 33-27: a shell redirection is admitted by ONE anchored allow-list (REDIRECTION_RE) at both the segment split and the word; $var, heredocs, process substitutions and glued operators stay opaque by decision (P30 fence untouched); the deny names the mechanism that fired per group and the unreadable word(s) from the one classification. Measured on the held transcripts: 4 of the fifteen section-2 denies allow, 11 deny with the corrected sentence. hooks/guard.ts re-baselined (D-24) in the same commit. Found and RECORDED, not fixed: git -c alias.p=push p is a zero-key allow (WINDOWS.md row 259)
- [Phase 33]: D-33-R3-02 (plan 33-28): the canonical plain-scalar alphabet admits underscore, exactly one character, because the platform's scoped MCP tool names (mcp__plugin_PLUGIN_SERVER__TOOL, round-1 init frame A:11) carry it and the coordinator's grant must carry that name for the sanctioned route to exist on the --agent path; underscore is not a YAML-significant byte; enumerate-the-good is preserved by a generated converse (K2: 42 cases, 0 admitted) and the 91-row corpus replay (K3: 0 moved)
- [Phase 33]: The MODEL-01 adapter byte-baseline pin stays at the pre-29.1 commit; the one divergence (the coordinator's tools line plus the scoped admission tool) is derived from the held init frame A:11, never by moving the sha, so neither side of the comparison is produced by the generator under test (plan 33-28)
- [Phase 33]: The admission-guard matcher is mcp__(plugin_grugops_)?grugops__.* - the platform's scoped spelling for the plugin's bundled server beside the bare server name (add-alongside); before plan 33-28 the bare-key matcher never fired in plugin form (code.claude.com/docs/en/plugins-reference)
- [Phase 33]: 33-29: the live-capture verdict is scored from the bytes the runner received on the child's stdout pipe (runCommandBuffered/transcriptText); the transcript file is a copy for the operator and is never re-read for scoring
- [Phase 33]: 33-29: Bash(node *) stays in the subject's grant by recorded reason (A:784 nested sessions get no plugin MCP tool; A:839/A:878/A:1408/A:1442 in-process writer route); the review's Write(TARGET/**) recipe is declined because the platform never matches a Write(path) rule — one Edit(//ABS/**) rule is granted
- [Phase 33]: 33-29: the CAP-03 grant is derived before the spawn and asserted equal to capture()'s grantSource; a post-run re-derivation that differs is named by field and fails the run; the dry run walks the plugin-uninstall row with 'not run — no plugin was installed' rather than a fabricated exit
- [Phase 33]: Plugin provenance is a pre-spawn gate from the platform's own registry row (installedPluginRow: local scope, real project path, never index); the post-run init-frame digest stays as the confirmation; both are Run-table rows (33-30, WR-02)
- [Phase 33]: The route axis counts a writing block whose CONTENT names the context root as UNCLASSIFIED, because the held capture's admit-notes.mjs indirection (A:1749/A:1931) evades the review's Bash-command arm; MultiEdit stays in WRITING_TOOLS as a superset entry although A:11 does not publish it (33-30, WR-01)
- [Phase 33]: probe returns { out, err } and every parser reads stdout alone; refusalText() is the one joined spelling for refusal sentences (33-30, WR-04)
- [Phase 33]: 33-31: CAP-02 NOT MET on CI run 35760655144 (head 1af7e3f1) — ubuntu success, windows failure on ONE case (capture-live.test.ts Test C7, the win32 spelling of 33-29's scoped Edit(//ABS/**) grant); all 35 row-236 cases green on windows; WINDOWS row 260 appended, nothing flipped; 33-33's F38-F42 gate cannot be met this round
- [Phase 33]: 33-32 (human, 2026-09-22): no push; live go HELD, outcome word no-go — the capture moves to round 4 because 33-33 cannot flip GAP-D1 while CAP-02 is NOT MET (run 35760655144); round-3 dry run filed not-ready on the pushed-sha row alone (11/12 MET), zero tokens
- [Phase 33]: 33-33: GAP-D1 HELD a third time, mechanical under D-20 on the outcome word no-go (Task 1 not presented, Task 2 not run); manifest section 8 + a third dated register note; gate derivation identical, pre-capture; both amendments still owed; round 4 is the last under the cap
- [Phase 33]: D-33-R4-01 (human, 2026-09-23): the round-4 guard scope is cheap two plus ledger. Code closes (a) the CR-01 opaque-quoted-nested class, every row the verifier listed; (b) npm unique-prefix abbreviations of publish, derived from the verb; (c) a governed tool under xargs whose verb is not on the command line. The ledger, not code, takes git send-pack, the gh api merge endpoint, the dashed git-core push binary, the WINDOWS.md row 259 alias form, and the out-of-table deploy verbs.
- [Phase 33]: D-33-R4-03 (planner, 2026-09-23 measurement; plan 33-35): the CR-01 class is closed in the one projection governedToolsNamedBy, for both arms, by re-projecting each name piece's shell-resolved text as nested shell text, recursively, bounded by the module's projection-depth limit and fail-closed beyond it. The verifier's opaque-arm-only re-tokenization was measured insufficient; the 33-R4 nested corpus fixture records which rows survive it.
- [Phase 33]: 33-36: the npm unique-prefix rule is a per-row fact (resolvesVerbPrefix on the three publish rows) with the discriminator derived from each row's verbs and benign words; not applied to every row, because tools measured not to abbreviate would then refuse ordinary operands that begin a verb
- [Phase 33]: 33-36: the xargs stdin feed covers every word after an xargs word (and nested bodies in that command), not only xargs's first operand, because a launcher operand (xargs env npm) ran publish and a launcher list under-refuses; a replace flag drops the benign adjacency; recorded over-denial: xargs grep -l kubectl
- [Phase 33]: 33-37: the scoped Edit grant's anchor is decided by one authority, editAnchor, in scripts/capture-live.ts. POSIX paths are unchanged. A win32 drive path becomes the documented //c/Users/... form from code.claude.com/docs/en/permissions. Undocumented shapes (relative, drive-relative, UNC, device namespace) are refused. The branch is on path shape, not the platform. The live win32 matcher stays UNKNOWN - verify, and 33-40's windows leg measures the suite.
- [Phase 33]: 33-38: promoteAdmitted, admitAndAppend (both branches) and appendNote decide destination occupancy through decideNoteDestination (the chokepoint's bounded raw-file read) before any GOV-02 ledger read/append; occupancy is a fact about the filename, never asked of the sealed reader. IN-04 closed as a side effect.
- [Phase 33]: 33-39 (WR-02): capture-live's parity input counts write-shaped blocks only. A Bash command counts when it names the context root AND isWriteShapedCommand holds; a written file counts only as a script (SCRIPT_EXTENSIONS or a shebang). The broad reads count was dropped (option a) and the field renamed indirectContextWrites. Held capture third route A 15/B 17 -> A 7/B 6; six frozen sentences unchanged; residual in WINDOWS row 273.
- [Phase 33]: 33-40: CAP-02 NOT MET on run 36035067112 (head e45202a1) — ubuntu success, windows 1 red of 5779: board-watch-live DEBOUNCE burst EPERM on the test's own rename (row 274), not a round-4 plan's; row-260 case and every round-4 module green on both legs; round 4 of 4, cap reached, no row flipped
- [Phase 33]: 33-41: round-4 live capture OUTCOME: fail on pushed sha 6a2dca38 (A 621098 ms, B 436179 ms, both exit 0; ~4.40 USD). anyFailure set by run A CAP-03 side (a): the default session spawned grugops-orchestrator as a subagent, which then spawned the role agents (nesting on 2.1.281); classed SUITE (runner membership clause stricter than D-02 (a)). Parity 5 diffs (model-chosen counts/kinds). Host: permissionMode auto let Write reach /tmp outside the target. 33-28 UNKNOWN settled (propose_note in B init tools). Nothing flips; no round 5.
- [Phase 33]: 33-42: hold branch, mechanical under D-20 (round-4 OUTCOME fail; CAP-02 NOT MET on run 36035067112); Task 1 checkpoint not presented, Task 2 flip not run; manifest section 9 records the cap-reached closure by human override with GAP-D1 open, predicates unsoftened
- [Phase 33]: D-33-R4-04 (human, 2026-09-25; 33-R4-DIAGNOSIS section 5 question 1): the coordinator-as-subagent route is ALLOWED. D-02 (a) stands as written (at least two granted roles, each with own-session evidence). The runner every-spawn-is-a-grant-member clause in capThreePredicate (scripts/capture-live.ts about 990-1000) is to be dropped for the coordinator spawn by a recorded decision in the NEXT phase, not edited now (D-20 forbids softening inside Phase 33). On Claude Code 2.1.281 a subagent spawned subagents (A:313, A:711), contradicting the CLAUDE.md no-nesting statement; the platform guarantee is UNKNOWN - verify; CLAUDE.md is NOT edited now, correction owed (WINDOWS.md row 309). Row 297 annotated, open.
- [Phase 33]: D-33-R4-05 (human, 2026-09-25; question 2): the capture must pin --permission-mode default rather than inherit the operator auto mode. The first step in the next phase is a zero-token check of whether that mode actually denies an out-of-target Write in -p mode (UNKNOWN - verify). Row 298 annotated, open.
- [Phase 33]: D-33-R4-06 (human, 2026-09-25; question 3): the guard refusal of unreadable words ($var, heredoc, subshell) is REDESIGNED, not quick-fixed: keep refusing when the unreadable word could make the command run a governed tool, stop refusing when no governed tool is reachable. Coupled with round-4 review CR-01/CR-02 (bypasses the other way, WINDOWS.md rows 301-302), which the redesign closes first without widening any allow path. Next-phase work. Rows 269 (open) and 257 annotated.
- [Phase 33]: D-33-R4-07 (human, 2026-09-25; question 4): the per-run D-04 row keys on the probe own tool use, joining the deny through the tool result to the probe command. Small runner fix, next phase. Row 299 annotated, open.
- [Phase 33]: D-33-R4-08 (human, 2026-09-25; option B under D-20): Phase 33 CLOSED BY HUMAN OVERRIDE at the four-round cap. 33-VERIFICATION.md (aba4f1d3) stands at gaps_found 0/3, annotated not rewritten; GAP-D1 OPEN; CAP-01/CAP-02/CAP-03 NOT met, checkboxes unchecked, coverage rows read closed by human override, not met. Round-4 review 33-REVIEW.md (f20f1af5) ledgered: CR-01/CR-02 live prod-deploy guard bypasses accepted open, not fixed, FIRST in the next phase (rows 301-302; CR-01 independently reproduced by the verifier through both hook entry points); WR-01..WR-04 and IN-01..IN-02 rows 303-308. Every open item carried to the next phase; Phase 34 (Model Effort Dial & Pi Support) is not re-scoped, and a new inserted phase (e.g. 33.1) is recommended to own the carry before Phase 34.
- [Phase 33.1]: 33.1-01: the C2 re-read trigger fires only when a word's value differs from its spelling (progress condition); the plan's literal wording loops forever on a bare git
- [Phase 33.1]: 33.1-01: the allow proof is the wrapper's own bar (signal null, exit 0, empty stdout, fd-3 token on a direct run); each guard harness self-derives its stdout-only allow sites (must be empty) and pins its expectAllowed call count (guard 50, admission 17)
- [Phase 33.1]: [33.1-02] Plan 02 closed PARTIAL (1 of 2 tasks) by human decision 2026-09-25: Task 1 C1 literal allow-list done (canonicalWordValue one authority; CR-02 rows C1-01..C1-08 deny at both entries; fe7df92b, 2b448e9f). Task 2 (derived mechanism x family x arm corpus matrix, count-asserted sweep, family-pin replacement) NOT DONE after three classifier-stopped attempts; a human will author the matrix; carried to 33.1-05 red-team and the D-07 checkpoint ledger; T-33.1-05 open; four-name family pin unchanged. Plans 03/04 must add their own C3-C5 rows.
- [Phase 33.1]: [33.1-02] C1 makes a whole double-quoted word opaque, so deny text names that word: 229/236 captures byte-identical on guard stdout, 7 deny->deny with different named words, no verdict moved; does NOT meet the plan's byte-identical deny-wording line.
- [Phase 33.1]: 33.1-02 Task 2 (derived corpus matrix) DROPPED by human decision 2026-09-26; T-33.1-05 accepted, not mitigated; guard corpus rows for plans 03-05 authored manually by the human
- [Phase 33.1]: 33.1-03: installer writes 55 derived Claude Code permissions.ask rules (git push, gh pr merge, deploy/publish tools; no local ref-write verb per D-29) into .claude/settings.json under a claudeAskRules ledger carried forward across re-installs; uninstall removes exactly ledger-and-present. Speed bump, not a security boundary; git host is the hard floor. — D-18/D-29 install contract; D-20(d) measured on CC 2.1.283: installed git push ask rule denied the allow-listed push in all six claude -p configurations, config-off control pushed in all six (33.1-ASK-P-MODE-EVIDENCE.md).
- [Phase 33.1]: 33.1-04: host check answers protected only on positive evidence; each branch requirement (PR before merge, force pushes blocked) may be shown by ruleset or classic protection; everything ambiguous is UNKNOWN - verify
- [Phase 33.1]: 33.1-04: renamed-branch redirect (branches/master answers 200 with main's record) is not branch existence; main/master added only when .name matches
- [Phase 33.1]: 33.1-04: host check exits 2 on any uncaught failure (never 1); --gh-script test seam announces itself on stderr every run
- [Phase 33.1]: 33.1-05: the retirement commit is 1b240a14 (Bash PreToolUse matcher removed, manifest regenerated, oracle A2 retired, D-21 Safety text); guard files deleted and guard-byte-frozen dissolved in b829182e
- [Phase 33.1]: 33.1-05: guard-reading test cases in plan-06/07-owned files (checkpoints.test 3, prod-deploy-deny-match.test 3, context-io.test 1) were removed here so the plan-level suite stays green
- [Phase 33.1]: 33.1-06: scripts/checkpoints.ts reduced to roster, derivation, legacy grades, canonicalizeDisposition and the admission grant (26 exports); the two-key floor family, run banner and evaluator are deleted (D-26), and GUARANTEES publishes no grant column — D-26 retires the grant table, pattern and predicate; the admission grant survives as one constant read by the unchanged grantedBy (D-24)
- [Phase 33.1]: 33.1-06: SAFETY_FLOORS why texts name each floor tier (git host hard floor plus ask-rule speed bump for merge and deploy; prose tier for open_pr and test_integrity); the config twin states no hook reads a checkpoint cell (33.1 D-26) — D-20(b): published texts state the new tiers honestly
- [Phase 33.1]: 33.1-07: the §checkpoint-guard identity stays reserved with no sanctioned emitter after emitCheckpointNote was deleted (D-26); removing it would make it a claimable author string
- [Phase 33.1]: 33.1-07: capture-live hard rules renumbered (old 4+5 folded into one pipe-scoring rule 4; 6-8 became 5-7) plus a D-22 SCOPE line; flip rows F9/F26/F56/F62 handed to 33.1-09
- [Phase 33.1]: 33.1-08: GUARANTEES publishes where each floor is enforced from SafetyFloor.enforcement (git host hard floor for merge/deploy, standalone ask rules speed bump, open_pr/test_integrity prose only) with a named totality refusal; install/README.md section 5, AGENTS.md, the CLAUDE.md stack block and kit docs state the same tiers — D-20 part (b); the git host sees only deploys that run through its environments, so the published wording is qualified
- [Phase 33.1]: 33.1-08: plan 33.1-04's 31 undispositioned workflow clauses recorded in docs/audit/29-style-dispositions/33.1-08.md (32.1-03 catch-up precedent); check:diff-disposition green again — Rule 3 deviation; checker unchanged, Remedy text followed
- [Phase 33.1]: 33.1-09: the GAP-D1 flip manifest retires F9, F26, F56, F62 by amendment (section 10, D-22/D-28); parity data rows 6; the F26 history line becomes a third residual exemption; C1-C9 seven-cell wording left as measured at 6b33fb9e, and the flipping plan words it against the six-row table
- [Phase 33.1]: 33.1-09: residual rows 9 and 10 re-scoped to the admission grant (D-24) and kept accepted; runbook Check 2 retired; CHANGELOG Unreleased records the retirement; D-IDs are phase decisions, so no REQUIREMENTS.md row was marked
- [Phase 33.1]: 33.1-10 D-20 go: the human answered "go" on 2026-09-28; the Bash command guard retirement (D-17) is accepted as executed, releasing plan 33.1-11 and the later waves (retirement commit 1b240a14)
- [Phase 33.1]: 33.1-10: scripts/guard-retired.test.ts is the permanent grep-to-zero for the retired guard vocabulary; families live once in scripts/dead-vocabulary.ts; 7-entry exclusion list pinned by content and length
- [Phase 33.1]: 33.1-11: all 24 D-27 rows waived by tool as 'dissolved — guard retired (D-17), 1b240a14' after per-row confirmation; none kept open by the D-27 exception; header 268/3/38 -> 243/27/39
- [Phase 33.1]: 33.1-11: row 284 marked fixed (its unreleased CHANGELOG guard entry left in fbbc16e7; the grammar never reached a release); row 282 left open (4 of its 6 short-prefix sha readers survive); row 235 out per D-15
- [Phase 33.1]: 33.1-11 (D-09): six guard-class Phase 33 deferred entries resolved as DISSOLVED BY RETIREMENT (rows 259, 296, 292, 290, 294, 295); windows reds routed out (D-15); GAP-D1 routed to 33.1-15/16; three post-guard entries left for 33.1-14
- [Phase 33.1]: 33.1-12: admit() byte-freeze re-based a seventh time for WR-01 (trailing stored flag guards the one GOV-02 append with a fail-closed ledgerRecordsId look; refusal families unchanged); plan-directed, not human-authorized — flag for review
- [Phase 33.1]: 33.1-12: WR-02 closed by an exclusive hard-link publish (publishNoteExclusive) with no rename fallback and no platform branch; the lost-race ledger over-record after the 31-21 ledger-first append is the accepted residual; hard-link filesystem coverage UNKNOWN - verify
- [Phase 33.1]: 33.1-13: D-33-R4-05 pin LANDED on a committed zero-token measurement (33.1-WRITE-DENY-EVIDENCE.md): on CC 2.1.283 -p --permission-mode default with the runner grant denied an out-of-target Write on the main thread and in a subagent; bypassPermissions control wrote it; in-target Write still ran. --permission-mode joined REQUIRED_FLAGS. `default` is absent from the 2.1.283 --help choice list (UNKNOWN - verify alias); re-run the harness at the go.
- [Phase 33.1]: 33.1-13: D-33-R4-04 exemption in capThreePredicate is keyed on a non-null coordinator key equal to the spawn key and precedes both the membership clause and evidenced.add; mutation-proven that every other membership failure still reds.
- [Phase 33.1]: 33.1-13: WR-03 parity docblock now states count EQUALITY (over- and under-count can each mask a difference; axis is an approximation); SCRIPT_EXTENSIONS +.ps1/.psm1/.cmd/.bat; version suffix granted to VERSIONED_INTERPRETER_WORDS only. --max-budget-usd not added (D-12).
- [Phase 33.1]: [33.1-14] D-09 stale grugops@grugops 0.1.0 plugin rows: human chose human-removes (2026-09-28) and ran both uninstalls; executor verified zero grugops rows read-only (claude plugin list 14:45:54Z, installed_plugins.json 0 hits) and changed no plugin state.
- [Phase 33.1]: [33.1-14] D-14: CLAUDE.md/adapters.md nesting text quoted from code.claude.com/docs/en/sub-agents (fetched 2026-09-28): three layers by default since v2.1.219, CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1 turns nesting off; main-thread Orchestrator stays the designed path. adapters.md :15-19 dispatch-model sentence logged as a 33.1 follow-up.
- [Phase 33.1]: 33.1-15: human go "pushed, go" (2026-09-28, sha 7bb21b0d) authorized one live capture; it read OUTCOME: fail (CAP-03 side (b) both paths, side (a) path A); cost 2.0685820 USD runner-cited; no re-run (D-12)
- [Phase 33.1]: 33.1-15 diagnosis: KIT+SUITE: kit home ships no scripts/ (claim.js, context-io.js) and role adapters lack propose_note, so role agents have no write route; the default-mode pin with Bash(node *) denies the mkdir claim; init frames report permissionMode=default
- [Phase 33.1]: 33.1-16: GAP-D1 held a fifth time, mechanically. OUTCOME: fail, so the flip checkpoint was not presented (D-12, D-13). Manifest section 11 records the hold, and the status stays pre-capture. CAP-01, CAP-02 and CAP-03 are not met in 33.1 (CAP-02 is out by D-15). The round-5 diagnosis decisions are WINDOWS.md rows 310-312.
- [Phase 33.1]: D-30 (33.1-17, 2026-09-29): canonical git-host floor is floor-full — branch: four published items plus no admin/agent-account bypass; production: environment, >=1 reviewer, prevent_self_review, can_admins_bypass false, deployment branch policy. One-way.
- [Phase 33.1]: 33.1-18: rmdirIfEmpty decides emptiness with readdirSync; DRY_RUN narrates would-rmdir and makes no fs call (CR-02 DRY_RUN half)
- [Phase 33.1]: 33.1-18: installer fs census refuses any require/createRequire/getBuiltinModule mention and fs module strings outside imports
- [Phase 33.1]: 33.1-19: a ruleset rule shows a branch floor item only when GET rulesets/<id> (safe positive id, at most 20 per branch, answer about that id) reports current_user_can_bypass never; classic only with enforce_admins.enabled true and no pull request bypass allowance
- [Phase 33.1]: 33.1-19: the no_bypass qualifier row is last in BRANCH_FLOOR and in README §5; held iff every item held, failed when a failing item has a bypassable source, else unknown
- [Phase 33.1]: 33.1-20: a missing production environment reads every ENVIRONMENT_FLOOR row as unknown, never failed; every environment target carries facts
- [Phase 33.1]: 33.1-21: uninstall removes an empty directory only when the install marker's createdDirs lists it or its own name begins with grugops; a legacy marker leaves every shared-name directory (CR-02, D-18)
- [Phase 33.1]: 33.1-21: install/install-marker.ts is the one tri-state reader of the marker and both ledgers for install and uninstall; install fails closed on a malformed or unreadable ask-rule ledger (WR-05); uninstall removes one occurrence per ledger rule (IN-02)
- [Phase 33.1]: 33.1-22: every host value that can make a floor row held goes through readFact(value, ACCEPT.<name>), checked at load by assertAcceptTable(); other host fields only via hostField; an absent bypass_pull_request_allowances key reads UNKNOWN - verify (D-30 as written, amendment left to 33.1-35 Q3a)
- [Phase 33.1]: 33.1-22: host-protection-floor.test.ts pins state-literal producers and every Record<string, unknown> host read (type-checked, fail-closed on diagnostics); casts and type guards that give a host value a shape are refused
- [Phase 33.1]: 33.1-23: the environment branch-policy row is held only with classic branch protection shown in the same run (cached classic body, else the one-element protected-branch list and that branch's classic arm); empty list failed, ruleset-only branch UNKNOWN - verify; contradicted branches never count
- [Phase 33.1]: 33.1-24: source agreement and the exactly-one checks (reviewer rule, environment) count every host-list entry that does not provably name something else; a garbage entry reads UNKNOWN - verify
- [Phase 33.1]: 33.1-25: the host check names its repository only when full_name (plain owner/name) and the repository url agree exactly; otherwise every target is UNKNOWN - verify with no further endpoint (WR-04, D-30)
- [Phase 33.1]: 33.1-25: host-protection config candidates are read only through readConfigText (O_NONBLOCK open, fstat same fd, regular file within 1 MiB); FIFO, directory, device or oversize falls through (brief DC-3)
- [Phase 33.1]: 33.1-26: install.js reads every user path through install/user-file.ts readUserFile: statSync first (never opens a non-regular path), then open O_RDONLY|O_NONBLOCK|O_NOCTTY, fstat the same fd (same dev/ino, regular, within 8 MiB); copies of user files are written from its bytes. Census gate read-only-open checks the flags structurally.
- [Phase 33.1]: 33.1-26: a user-path state other than ok/absent means no read and no write at every install.ts site; sites without an existing unreadable branch report a counted verify (exit 3). Residual for 33.1-27: a FIFO at .grugops/install.json still hangs install via readInstallMarker, and writeMarker writes it unchecked.
- [Phase 33.1]: 33.1-27: readInstallMarker reads through readUserFile; every state but ok and absent is unreadable (IN-04 closed by the one helper)
- [Phase 33.1]: 33.1-27: uninstall edits ask readForWrite (a link or special file is a counted verify, never written); removeFile and removeMarker remove only a regular file or a link
- [Phase 33.1]: 33.1-27: the census read axis derives CONTENT_READER from node:fs exports two-sided; READ_SITES sources are kit-path or stdin only
- [Phase 33.1]: 33.1-27: install/installer-paths.test-support.ts deriveWritePaths is the one write-path authority (default, symlink, migrate, notify installs); the write-set test consumes it and its marker exclusion is gone
- [Phase 33.1]: 33.1-28: install records every file it creates (CLAUDE.md, the Copilot file, AGENTS.md, the runnables) as createdFiles; uninstall deletes such a file only on that record (plus a removed terminated block and blank-after, or a content match), and removes an empty directory only on createdDirs (the grugops-name rule is gone); an absent ledger field stays absent unless this run did the recorded action
- [Phase 33.1]: 33.1-29: geminiSettings carries fileNameContent + fileContent content records (one sha256 grammar); a re-install carries the record only while context.fileName holds it, else it claims nothing; readForWrite refuses a hard-linked file (carry #9)
- [Phase 33.1]: 33.1-30: uninstall removes a grugops skill or adapter only while it holds its kitFiles record (sha256 or link target); a marker without kitFiles falls back to byte identity with the kit source; no marker at all removes no kit file (deviation from the plan's no-marker bullet, brief DC-2)
- [Phase 33.1]: 33.1-31: the kit (every skill and adapter) is written whole or not at all. buildKitPlan finds every refusal (render, source directory, any kit destination: link, FIFO, hard link, non-directory on the way) before the first kit write; executeKitPlan writes from memory only when none (D-32).
- [Phase 33.1]: 33.1-31: --migrate unlinks only install's own link (isOwnLink against the kit source path), in the write phase; any other link at a resolver destination is a kit refusal (closes the dc2 --migrate carry).
- [Phase 33.1]: 33.1-32: D-32 edited-kit consent applies to --migrate too; a refused consent refuses the whole migration
- [Phase 33.1]: 33.1-32: an edited kit file keeps its kitFiles record when no kit file is written, so 'restore them first' is a true remedy
- [Phase 33.1]: 33.1-32: --yes never consents; only a terminal [y/N] answer or --backup-edited-kit does; backups are <file>.grugops-edited-<UTC stamp>, never removed by uninstall
- [Phase 33.1]: 33.1-33: pointer blocks are removed only by the appendedBlocks record (sha256 of the exact appended bytes, one matching span, every other byte written back); carry items 4, 6, 11 closed by a record; an absent ledger grants nothing
- [Phase 33.1]: 33.1-33: ownsMarker - a marker is used only when it carries grugopsHome, kitRoot, installMode as strings (kitVersion a string when present); a user JSON object at .grugops/install.json is an unusable marker for the whole run and is left
- [Phase 33.1]: 33.1-33: the fs census ownership axis has no sentinel-block class (presence, disproved by carry 4/6/11); carry 12 and 13 declared as counted known exceptions pending the human at plan 35
- [Phase 33.1]: 33.1-34: README/CHANGELOG publish measured behaviour, not the plan text: a pre-release (2.1.0) install is unbound, so uninstall changes nothing and gives the remedy; known exceptions 12/13 counted in installer-user-edit.test.ts and asserted to still reproduce pending plan 35
- [Phase 33.1]: 33.1 D-31 (2026-10-01, Olger Oeselg): Q4 narrow-scope, Q1 narrow-line, Q2 add-rows amend D-30 and are implemented in gap round 3; Q3a keep-fail-closed; Q3b moot; all 14 round-2 behaviour items kept (README item 1 fix, item 4 workaround, CHANGELOG item 5 breaking note); kit-home overwrite accepted, backup deferred
- [Phase 33.1]: 33.1-36: a bound round-2 six-record marker (no ledger) reads unbound by no-ledger and fails closed (uninstall changes nothing, exit 3, remedy: re-run install, then uninstall). Planner reading of D-33 (b); awaiting the human at 33.1-43.
- [Phase 33.1]: 33.1-37: an identical kit copy is recorded only by carry (carriedKitRecord: a previous ok kit-true entry that owns still answers owned), never by byte identity; otherwise reported left and left by uninstall. Covers both identical-copy branches and the --symlink own-link branch.
- [Phase 33.1]: 33.1-37: the kit home keeps a record (.grugops-kit.json); copyKit replaces only a recorded kit and renames anything else at the kit root to a recorded agent-factory.bak.<ISO>. The rename-aside of an unrecorded kit root goes beyond D-31 and awaits the human in plan 43.
- [Phase 33.1]: 33.1-37: install refuses (exit 1, before any write, DRY_RUN included) when the kit home and the target overlap by real path (CR-01).
- [Phase 33.1]: 33.1-38: uninstall walks the install ledger; every delete/edit asks owns; kit-source passes are report-only; an unreadable kit source is a note (WR-01, D-33 (b))
- [Phase 33.1]: 33.1-38: a link at a recorded path that is not the link the entry's own record names is left and counted (verify); which link install made is read from the record, never the uninstalling kit source
- [Phase 33.1]: 33.1-39: uninstall removes .grugops/install.json only when no recorded verify and every file/block/gemini/ask-rules entry is removed, reversed, gone or claims nothing; otherwise kept and rewritten from OUTCOMES (WR-02). Dirs and backups do not hold the marker (named narrowing of D-33 (b), for the human at 33.1-43)
- [Phase 33.1]: 33.1-39: a Gemini settings file install created is reversed whole (context.fileName, and context when empty); an emptied created file is deleted only when byte for byte install's emptied shape with the recorded mode (L1 rule) (WR-03)
- [Phase 33.1]: 33.1-40: install records every backup it makes in the target (backup entries with a content record); --prune-old-kit removes only recorded in-repo-kit, legacy-config and kit-home backups, unchanged, after owns(..., "backup"); the name-shape scan is report-only (CR-02, D-33 (c))
- [Phase 33.1]: 33.1-40: an already-migrated --migrate adds its handoffs backup to the marker through rewriteLedger (a named extension; for the human at 33.1-43)
- [Phase 33.1]: 33.1-40: a kit-home backup of something that was not install's kit is prunable while unchanged (origin kit-home makes no distinction); listed for the human at 33.1-43
- [Phase 33.1]: 33.1-41: the host check does not read the production environment (D-31 Q4); its environment line reads UNKNOWN - verify by design, one unknown fact per production row, the same line on every path
- [Phase 33.1]: 33.1-41: the summary and exit code count branch targets only; the environment line is not counted (planner reading of D-31 Q4, which left it open; listed for the human at 33.1-43; alternative: count it, every run exits 2)
- [Phase 33.1]: 33.1-41: the host check tail sets process.exitCode (WR-04); the only immediate exits are the uncaughtException handler and bad usage, each writing synchronously first (count pinned at 2)
- [Phase 33.1]: 33.1-41: one argument loop; an unknown argument or a valueless --branch, --env or --gh-script exits 2 before any gh call (IN-04)
- [Phase 33.1]: 33.1-42: the no-bypass line uses only the measured clause, 'does not let the account the agent works under bypass it'; D-31 Q1's example clause 'and applies to administrators' is left out because the ruleset arm reads only current_user_can_bypass (planner reading; plan 33.1-43 collects it)
- [Phase 33.1]: 33.1-42: D-33 (d) implemented: stale_dismissal and last_push_approval are both required for protected, read through ACCEPT.enabledFlag (true held, false failed, anything else unknown) on both arms
- [Phase 33.1]: 33.1-43: gap round 3 closed on evidence: ledger 25/25 findings folded, 7 resolution + 13 round-3 rows (append-only), replay 25/25 PASS on the committed .js, regression 98 files / 7143 passed; 18 open D-31/D-33 judgement calls listed for the human in 33.1-43-SUMMARY.md (none decided by the plan)
- [Phase 34]: 34-02: install/host-tools.ts HOST_TOOLS is the one owner of the supported host set (6 rows incl. Pi, HOST_TOOL_COUNT pin asserted two-sided); installer detectTools() and closing host line derive from it
- [Phase 34]: 34-02: adding an install/*.ts or scripts/*.ts module moves NON_TEST_MODULE_COUNT in scripts/check-foundation-guards.test.ts (re-derived from git ls-files, 94 -> 95 for host-tools.ts)
- [Phase 34]: 34-03: the generator announces its effort resolution (effort preset and effort assignment lines, byte-0 anchored grammars in model-tiers.ts), and adapters-freshness refuses any mirrored run whose effort resolution is not zero-config, each outcome named; the model assignment payload and the installer probe are unchanged
- [Phase 34]: 34-03: every TIERED row carries a required effortRationale (quality only, no digit, no cost or speed word); tieredTableRefusals names an empty, absent or digit-carrying one; the tiered effort split stays computed from the TIERED alias column
- [Phase 34]: 34-04: the Pi prompt template .pi/prompts/grugops.md is written on every install by exclusive create behind readForWrite, reusing COPILOT_PTR, recorded as a kit-false ledger file entry; uninstall needs no new code
- [Phase 34]: 34-04: a class-wide install-over-planted-user-file test is deferred (deferred-items.md); mutation (i) showed no derived class test installs over a regular user file
- [Phase 34]: 34-05: guard_effort_assignment degrades to inherit on either degraded branch but both branches fail the run (no warn); a stray effort key on any non-agent surface is a named finding because D-15 widened admit() for every surface
- [Phase 34]: 34-05: CANONICAL_SCHEMA is measured over the live scan plus a configured generator run (effort preset tiered + orchestrator max); relativeToRoot and roleStemOf are module-scope helpers shared by both value guards
- [Phase 34]: 34-07: the effort bullet in subagent.frontmatter.md names factory.config.md, never its kit path (D-08.1); the scope oracle reads hosts off the sentence grammar and compares their union both ways with the HOST_TOOLS sequential rows; the D-14 divergence is a stated phrase transform on the frozen baseline line
- [Phase 34]: 34-06: the oracle, the validator and a derived doc-table test read the host set from install/host-tools.ts (scripts->install edge, pure data); a table-less kit warns, never passes silently
- [Phase 34]: 34-06: .planning/research/STACK.md carries no per-host table since 84b791bf, so the Pi row went only into CLAUDE.md section 6; STACK.md is scanned as a declared extra and CLAUDE.md is held in the table-test floor
- [Phase 34]: 34-08: install guide has a dedicated 'Using grugops on Pi' heading so the oracle bounds Pi usage text by heading; the oracle holds the guide to PI_PROMPT_REL and the registry's Pi name and sequential set
- [Phase 34]: 34-08: the captured 2026-06-03 bootstrap example is not rewritten to claim a Pi template; a dated note states what an install writes today (No fabrication)
- [Phase 34]: 34-09: the host-prose scan judges a TypeScript line inside its block (comment paragraph or wrapped string), the unit markdown judges as a paragraph; Rule A runs over joined blocks and covers the n-tool and n-host hyphen forms — A per-line pass false-positived on a complete host list wrapped across a string concatenation and missed count phrases split across a line break
- [Phase 34]: 34-09: three reasoned Rule B exemptions (subagent.frontmatter.md R2 and R3, the model-dial-consistency SCOPE_SENTENCE pin), zero Rule A exemptions, both counts pinned; caveman count lines fixed by hand, Rule A not widened — Those lists name hosts with a per-agent model field or agent-definition format, which Pi lacks (D-12); widening Rule A to non-host nouns would add false positives
- [Phase 34]: 34-10: HOST-02 NOT MET - CI run 37521787426 (head dc2c7581) windows-latest red, 5 tests this phase added or changed (uninstall-removal never-installed case x2, installer-user-edit and record-truth .pi rows, installer-dry-run flow-10 subset); 139 other reds carried from 33.1 (prior red run 36716255097 was unrecorded); WINDOWS.md rows 316-317; gap closure decides
- [Phase 34]: 34-11: canonicalPathSpelling (install/user-file.ts) is the one spelling of recorded installer paths; sameRecordedPath compares through it on both sides; posix flavor is the identity
- [Phase 34]: 34-11: census rule (f) pins the pre-existing user-file.ts PATH_MAX_BYTES process.platform read (33.1-31) as the only platform read and forbids any inside the spelling functions
- [Phase 34]: 34-12: lineNamesPath accepts , ; . as a path delimiter only before whitespace or end of line (installer prose ends clauses after paths)
- [Phase 34]: 34-12: test-side census t2 flags only backslash-consuming replaces whose replacement is a separator; t1 pins nativeRealPath uses to canonical-path (2) and marker-binding (1); t3 follows +, RegExp templates and checker-resolved variables
- [Phase 34]: 34-13: WIN-2 authorities: user-file.ts modeText is the one mode renderer, install-marker.ts modeMatches the one recorded-mode comparison (recordedModeOf fails closed on a malformed suffix); tests edit modes only through userModeEdit (clear write bits) and expect storedMode
- [Phase 34]: 34-13: IN-03 0600/0664 cases gated on HOST_CAPABILITIES 'POSIX permission bits beyond read-only' with a printed skip (WINDOWS.md row 318); their chmod line is tagged mode-census: posix-bits, which plan 34-14's closed tag set must admit or reclassify
- [Phase 34]: 34-14: WIN-2 census closed tag set is {access-denial, restore, row-315, posix-bits}; posix-bits admitted for the capability-gated IN-03 chmod, checked structurally
- [Phase 34]: 34-14: no installer test builds a record from a literal mode; ledger FILE_REC and the user-edit forged record take storedMode; userModeEdit's chmod shape (& ~0o222) is census-pinned after m4 stayed green on POSIX
- [Phase 34]: 34-15: the installer reads both dials' announcements through one probe line and one parse helper, and reads model and effort lines off the transformed text about to be written (WR-03 closed, RC-1 table in 34-15-SUMMARY.md)
- [Phase 34]: 34-15: zero effort lines read back as inherit (ABSENT_EFFORT_LEVEL), the one effort word install.ts spells; refusal words live in the hoisted oneAnnouncement so the --check doctor avoids a TDZ
- [Phase 34]: 34-16: Pi kit discovery after a scripted install is stated once as UNKNOWN - verify (backlog 999.4) in install/README.md 'Using grugops on Pi'; adapters.md, README.md, agent-factory/README.md and CHANGELOG.md point at it or carry it (WR-06, D-20)
- [Phase 34]: 34-17: WR-07 fixed by correcting the claim (GRUGOPS_PROJECT_DIR honoured when a human or the host's launch environment sets it; the installer does not set it), not by implementing an installer-set variable (D-20)
- [Phase 34]: 34-18: HOST-02 NOT MET on CI run 37733716975 (head 9de784e8): windows-latest Tests 7 failed; the 5 carried other-family reds as predicted, plus 2 ledger.test.ts link-record tests changed by 34-13, red on a new cause (a rooted symlink target is read back on the D drive), WINDOWS.md row 319; rows 316 and 317 annotated and left open
- [Phase 34]: 34-19: both assignment announcements carry byAdapter (adapter name to resolved value); one serialiser and one validator for both dials in scripts/model-tiers.ts; the model reader now refuses a missing key and a repeated alias (RC-1, D-24)
- [Phase 34]: 34-19: freshness gate requires each announced map key set to equal the compared adapter names and every value zero-config; payload rule 8 compares the list as a set
- [Phase 34]: 34-20: installer compares each adapter's rendered and written model and effort values with the announced byAdapter map; set cross-checks removed as subsumed; one shape check for both announcements (IN-07)
- [Phase 34]: 34-20: D-22 direct rendered-versus-written comparison is subsumed by comparing each text with the announced value; each refusal names its text
- [Phase 34]: 34-21: isRecordedAbsolute (user-file.ts, the flavor's own isAbsolute) is the one absoluteness rule for recorded paths; the marker check and absoluteSpelling ask it; isOwnLink compares through sameRecordedPath
- [Phase 34]: 34-21: WIN-1 census rules (e)/(f) derive their sites from the syntax tree (5 comparison, 7 absoluteness), classified maps 3 and 5 with stale-key checks; two protected-path p === TARGET guards classified, not changed
- [Phase 34]: 34-22: WR-10 closed by test - one capability-gated end-to-end row per created pointer file (CLAUDE.md, Copilot file; derived, count 2) makes a writable other-read-bit edit so uninstall reaches removeOwnedEmptyFile's recorded-mode comparison; m1b (mode dropped from the comparison) turns them red by deleting the file; Windows skip = WINDOWS.md row 321
- [Phase 34]: 34-23: census rule (t6) derives link makers and local wrappers and refuses a rooted drive-less literal link target in installer tests; three /dev/zero sites classified, each must skip win32 before linking
- [Phase 34]: 34-23: prediction for the deferred windows-latest run written (D-21): 139 earlier reds classified 135/1/2/1, 51 round-2 test calls predicted; predicted totals 3 files / 5 tests red, 28 skipped, 7538; HOST-02 not ticked
- [Phase 34]: 34-24: the seven requirement boxes the verifier found SATISFIED are ticked (EFFORT-01, 02, 03, 05, HOST-01, PI-01, PI-04); HOST-02 stays unchecked with 'Windows measurement deferred by the human (D-21)'; WR-08, WR-09, WR-10 and IN-07 fixed in the disposition ledger, open: 0
- [Phase 34]: 34-24: the local chain on the final round-2 tree (5be7b891) is green except the local Node v26.11.0 openAsBlobSync census row (passes on Node v24.12.0; CI pins Node 22); recorded as a macOS result, no code changed
- [Phase 34]: 34-25: writeAskRules returns an AskRulesOutcome on every exit and the install notes print the ask-rules sentence from it only (WR-12, D-25); none-wanted carries users so the git host is named the only floor only when no governed ask rule is present
- [Phase 34]: 34-26: --update and the already-migrated --migrate choose their closing and exit status from VERIFY_FINDINGS and what the arm did; uninstall's removeMarker returns a MarkerOutcome (kept carries what updateKeptMarker did) and the preserved block's marker line is built from it (D-25, G-34-4 siblings A-C); the argv-derived MODE_TABLE (17) and a 14-row acting-mode matrix with a snapshot oracle hold the class
- [Phase 34]: D-26 (human, 2026-10-10, plan 34-27 Task 1): the marker route. KIT_ROUTE in install/host-tools.ts names the kitRoot field of .grugops/install.json; the Pi template, the Copilot pointer and the kit AGENTS.md carry it; --check follows it (kitRouteFindings).
- [Phase 34]: The doctor kit-route FAIL for an install-owned route-less carrier says remove it and re-run install.js, because install leaves an existing template untouched until plan 34-28 adds the refresh.
- [Phase 34]: 34-28: a re-install refreshes install's own unedited route carriers (Pi template, AGENTS.md copy, CLAUDE.md and Copilot blocks) only when the previous ledger record holds, and re-records the new bytes; blockLineSpans is shared by install and uninstall (D-26)
- [Phase 34]: 34-28: noteMissingRoute asks carriesKitRoute of the whole carrier file (what a host reads), naming hosts derived from HOST_TOOLS via ROUTE_POINTERS/routeCarriers/hostsReading; the doctor FAIL remedy for install's own route-less carrier is now 'Re-run install.js'
- [Phase 34]: 34-29: --check asks every route carrier derived from HOST_TOOLS (routeCarriers union) and prints one uncounted reach line per host; a block carrier is install's own only by ownBlockSpans (the rule ensureBlock refreshes on), so the FAIL remedy 're-run install.js' is always true (D-26 point 4)
- [Phase 34]: 34-29: a seven-scenario matrix holds the doctor's per-host reach verdict equal to an independent follower in kit-route.test.ts; mutations m1-m4 red; the pointer constants moved above the --check exit (TDZ)
- [Phase 34]: 34-30: the install guide's 'How a host finds the kit after a scripted install' section is the one full statement of the kit route, the --check kit-route and reach lines, the refresh and the notes; sibling docs point at it, and the live non-Claude runs stay UNKNOWN - verify (backlog 999.4)
- [Phase 34]: 34-31: gap round 3 recorded: ledger open 0 (WR-12, IN-03 fixed with commits; WR-11, IN-13 deferred with Windows; IN-09..IN-12 out of round-3 scope); live Pi re-run is the human's UNKNOWN - verify item; writeMarker created label left for triage
- [Phase 34]: 34-32: hostReadsCarrier(host, rel, readAt, ledger) is the one owner of 'does host H read carrier X here'; HostTool.entryGates + ENTRY_GATE_CHECKS gate Gemini's AGENTS.md on this repository's .gemini/settings.json context.fileName (CR-01)
- [Phase 34]: 34-32: the Gemini WARN names Re-run install.js exactly when geminiMergePlan (the pure decision mergeGemini acts on) answers create or merge; otherwise the by-hand edit with install's reason
- [Phase 34]: 34-33: strandedBy(rel, facts) in host-tools.ts is the one derivation of the hosts a carrier strands; the doctor counts a carrier without the route only when it names a host, else an uncounted note; install's noteStrandingCarriers asks it over the after-run state (PLANNED_BYTES under DRY_RUN)
- [Phase 34]: 34-33: under DRY_RUN the after-run adapter route reads copyKit's recorded would-copy decision (KIT_HOME_WOULD_COPY) and the kit step's KIT_WRITTEN, never recomputed
- [Phase 34]: 34-34: refreshable(ledger, rel[, cur]) in install.ts is the one owner of 'would install refresh carrier X'; refreshOwnFile, ensureBlock's refresh arm and classifyCarrier ask it, so the doctor names Re-run install.js only when install would refresh (WR-01)
- [Phase 34]: 34-34: the doctor's absent arm names Re-run install.js only when readForWrite answers create (and, for a whole file, the kit text reads); otherwise it gives install's reason
- [Phase 34]: 34-35: the brief §4 class matrix generates 39 cells from derived axes (count asserted by formula) and holds --check and install to the independent follower in every cell, for every host; the doctor names Re-run install.js on a carrier line exactly when the install on that state writes it, and DRY_RUN writes and route notes equal the real run's
- [Phase 34]: 34-35: matrix-level mutation proofs mA (Gemini gate), mB (strandedBy), mC2 (refreshable file arm answering ok for a link) and mD (PLANNED_BYTES) are each red on named cells; mC alone (readForWrite skipped) is an equivalent mutant, as 34-34's m1
- [Phase 34]: 34-36: install/README.md kit-route section restated for D-27 (Gemini context.fileName gate, counting rule, uncounted note), bound by doc-truth cases to GEMINI_SETTINGS_REL; review ledger open 0 with a ROUND3 snapshot
- [Phase 34.1]: Plan 34.1-01: the non-Claude pointer file is agent-factory/packaging/host-entry.pointer.md (TEMPLATE_REL), not host-entry.template.md: kit-model admits every *.template.md under packaging into the spawn-grant scan, whose members need frontmatter. Plan 34.1-02 reads TEMPLATE_REL.
- [Phase 34.1]: Plan 34.1-01: the three generated host entries are excluded from the banned-claims gate by exact path (0 occurrences measured; the generator-typed frontmatter residue is unscanned, stated beside the entry); admission as a derived part is deferred to human triage (deferred-items.md DI-01).
- [Phase 34.1]: 34.1-02: host-entry freshness gate derives the rendered set from what the mirrored generator wrote and imports TEMPLATE_REL/OVERWRITE_FLAG from the generator; anything under .gemini/skills/grugops is refused (D-20)
- [Phase 34.1]: 34.1-03: install never touches .gemini/settings.json; a legacy gemini ledger entry is carried verbatim and uninstall still reverses it; the Gemini row is on agent-skill and shares AGENT_SKILL_REL with Codex (D-12, D-20)
- [Phase 34.1]: 34.1-03: since D-20 no host has AGENTS.md as its only carrier, so a user's AGENTS.md without the route is an uncounted note; tests needing a stranded host also strip the shared agent skill
- [Phase 34.1]: 34.1-04: the .gemini-detected row is Antigravity CLI (id antigravity, agent-skill); its .gemini detect signal is UNKNOWN - verify in the registry source and docs, and .agents/ is recorded as its documented directory but not a detect signal (D-12, D-13, D-22)
- [Phase 34.1]: 34.1-04: Antigravity CLI's per-agent model support, approval behaviour and MCP local-server entry shape are UNKNOWN - verify in shipped prose; the model-dial oracle derives the Antigravity host from its own clause grammar
- [Phase 34.1]: 34.1-04: the repo's .gemini/settings.json and its banned-claims .gemini/ exclusion are deleted (D-25); prose-scan EXEMPTION_COUNT fell 3 -> 1 because two exemptions went stale with the rename
- [Phase 34.1]: 34.1-05: agent flags are spelled only by host-tools.ts agentFlag and recognised by hostForFlag; an agent flag with --check, --update or --prune-old-kit exits 2 through the one usage exit (D-01, D-25)
- [Phase 34.1]: 34.1-05: every install.js spawn names its agents (withAgentFlags / ALL_AGENT_FLAGS / an agent flag), held by install/agent-flag-census.test.ts: floor 64 sites, 3 argued exemptions pinned two-sided
- [Phase 34.1]: 34.1-06: the installed set is the marker's recorded agents field, read only through install-marker.ts installedAgents (recorded, legacy D-23 = claude/copilot/pi, else none); an unattended no-flag install with nothing recorded or detected exits 1 via refuseSelection naming every agent flag
- [Phase 34.1]: 34.1-06: Copilot is detected only by .github/copilot-instructions.md (D-24); the agent-flag census counts a clock-pinning wrapper module as the installer
- [Phase 34.1]: 34.1-07: per-agent uninstall reverses an entry only when a named AND installed agent owns it and no staying agent owns it (entryOwners over ADAPTER_FOOTPRINT); a flag for a not-installed agent changes nothing
- [Phase 34.1]: 34.1-07: a recorded agent id the registry does not know counts as staying installed, so removing every known agent keeps the shared footprint and the marker; a flag-less uninstall is still full
- [Phase 34.1]: 34.1-07: a partial uninstall keeps the marker rewritten (agents = staying agents); a kept marker after a full uninstall records agents: []
- [Phase 34.1]: 34.1-08: SELECTED_KINDS (the chosen agents' adapter kinds) is the one gate of every per-agent install write; the shared footprint (kit home, AGENTS.md, seeded state, tools/grugops/, marker) is written on every install
- [Phase 34.1]: 34.1-08: when Claude Code is not chosen, writeAskRules does not run (outcome not-chosen) and the previous ask-rules ledger entry is carried verbatim; an unreadable marker is still a counted verify on that path
- [Phase 34.1]: 34.1-08: when Claude Code is not installed after a run, the marker's kit fields and kitVersion describe the kit home that run copied (the route every non-Claude agent follows); otherwise they are kept from the previous marker
- [Phase 34.1]: 34.1-08: install's closing notes give one line per chosen agent (the entries the install record holds for it, via entryOwners, and HostTool.invoke) plus an UNKNOWN - verify line, and name agents left installed with their uninstall flags; route notes name only agents in AGENTS_AFTER
- [Phase 34.1]: 34.1-09: every opencode.json refusal (JSONC, duplicate key, wrong shape, link or special file, only opencode.jsonc, kit outside home or a glob in its path) is a note quoting the rule to add by hand, exit 0; installer-write-set names opencode.json in NOTE_REFUSED
- [Phase 34.1]: 34.1-09: a run that could not read external_directory carries the previous opencode-permission entry verbatim; only a run that read it and found it changed drops the entry; a recorded rule for another kit root gets a note, never a second rule
- [Phase 34.1]: 34.1-10: --check speaks only for the installed agents (doctorHosts over installedAgents, detection with a note); Claude Code checks only when Claude Code is installed; an empty installed set is a counted WARN
- [Phase 34.1]: 34.1-11: installWouldWrite is the one owner of what install writes into a route carrier (refresh/append/create/none); refreshable is its refresh half, called by it only
- [Phase 34.1]: 34.1-11: linkOwnership (ledger link record) gives one reason and remedy for a --symlink link: remove the link and re-run install.js, never edit the linked file
- [Phase 34.1]: 34.1-11: class matrix assertion (10) is an oracle from D-15, because doctor-install agreement cannot see an owner wrong on both sides
- [Phase 34.1]: 34.1-12: the agent checkbox list is a pure state machine (install/agent-picker.ts) with a raw-mode reader in install.ts (pickAgents); readStdin is the one stdin read
- [Phase 34.1]: 34.1-12: an empty confirm refuses with 'no agent was checked at the agent list' plus refuseSelection's flag list, not the D-03 'none recorded, none detected' clause, which would be false after unchecking
- [Phase 34.1]: 34.1-12: render counts screen lines against the terminal width (the 116-character header wraps at 80 columns)
- [Phase 34.1]: 34.1-13: the D-21 Codex invocation rule is held per sentence by install/host-entry-docs.test.ts (derived from HOST_TOOLS); sentences that must mention the shared skill name the flags --codex/--antigravity
- [Phase 34.1]: 34.1-13: two unreleased install-side Gemini CHANGELOG Fixed lines made false by D-12 were removed; no released section changed
- [Phase 34.1]: 34.1-14: agentsToRecord (install-marker.ts) is the one derivation of the marker agents field for install and every uninstall kept arm; an agent stays recorded while it owns a held entry (D-26, D-29)
- [Phase 34.1]: 34.1-14: a partial uninstall never prints the flag-less command; finishCommand names the unfinished agents, or this run's own flags (DI-07 deferred)
- [Phase 34.1]: 34.1-15: the agents field keeps the chosen meaning (chosen for the target and not yet removed, written once in install-marker.ts and the README); --check gives a recorded agent with no holding ledger entry and no entry path present one note with its agentCommand, not a reach line
- [Phase 34.1]: 34.1-15: install-side messages cite no planning ID; every agent-naming command goes through agentCommand; the install INCOMPLETE banner prints agentCommand(install.js, TARGET, SELECTION); message-references.test.ts holds the class
- [Phase 34.1]: 34.1-16: IN-20 rule-gone arm shares removeOpenCodePermission's one unlinkPath and one rewritePath (census counts stay 1); D-30 block-already-gone arm names a blank created pointer file on a left line, holds it, deletes nothing
- [Phase 34.1]: 34.1-17: the OpenCode rule is named the OpenCode external_directory rule everywhere; its scope is one sentence, host-tools.ts OPENCODE_RULE_SCOPE, printed by install wherever the rule is written, found or proposed, and carried by install/README.md (D-27); DOC-1 row (c) scans every tracked file outside .planning/
- [Phase 34.1]: 34.1-18: DI-01 decided by D-28 and recorded in deferred-items.md (by-name banned-claims exclusion kept, gate untouched); the 34.1 review ledger is closed at 8 fixed with commit-traced Source cells; the five 'on every install' test comments go to triage as DI-10; the round's full non-e2e run failed only the five DI-03 Node 26 cases
- [Phase 34.1]: Plan 34.1-19 (D-32, CR-03): keepWithoutRecord in install/uninstall.ts is the one wording of the alternative to finishing a kept reversal; delete-the-marker only on a FULL run, per-entry ledger edit plus finishCommand on a partial run; the KEPT_FOR banner asks it with where=banner
- [Phase 34.1]: Plan 34.1-20 (D-32, U4): removeMarker's malformed-ledger left line offers 'fix or remove it by hand' only on a FULL run; on a partial run it says to fix the ledger field, because the marker is still the record of every agent installed here (R21)
- [Phase 34.1]: Plan 34.1-20 (D-32, brief section 4): the by-hand remedy census in install/agents-record.test.ts holds every printed alternative that touches .grugops/install.json, its ledger or its agents field (31 sites over all 9 product modules, 8 classes each with a rule, counts pinned); the delete-the-marker text is held to keepWithoutRecord's FULL branch by the parser
- [Phase 34.1]: Plan 34.1-21 (D-31, MSG-1, D-05): finishCommand's partial branch names UNFINISHED, else NAMED (the marker could not be rewritten), else rerunCommand() (REMOVE's rows), each host list guarded non-empty; no partial run prints the flag-less command (R32 forces the empty-UNFINISHED state and runs the printed command; parser row and two mutations)
- [Phase 34.1]: Plan 34.1-21 (D-31, DI-07): rmdirIfEmpty reports a recorded directory it could not remove on a left line with its error code and the by-hand remedy, unless a re-read shows it became non-empty; the outcome stays left, so D-29 and the marker rule are unchanged (R22, partial and flag-less)
- [Phase 34.1]: Plan 34.1-21 (DI-11, recorded not fixed): DI-07's arm is reachable through an ask-rules entry that claims nothing (removeAskRules' JSON-shape arms still count a verify); the finishing command there names an agent the rewritten marker no longer records (never the flag-less one); human triage
- [Phase 34.1]: 34.1-22 (D-33, WR-19): agentCommand takes an optional CommandContext (scriptDir, kitHome or null for the default, symlink); install commands carry GRUGOPS_HOME and --symlink from the run, uninstall commands neither; the no-context form is transitional until 34.1-24
- [Phase 34.1]: 34.1-22: runPrintedCommand runs a printed command from a scratch cwd outside the checkout with GRUGOPS_HOME/GRUGOPS_SRC/INSTALL_MODE/TARGET/DRY_RUN removed and a required scratch HOME, and returns its premise; the old runner is runPrintedCommandInCheckout until 34.1-24
- [Phase 34.1]: 34.1-22: the message-references census classes the builder's four new fragments as agentCommand (16 to 20), and its builder check accepts host-tools.ts fragments inside agentCommand or scriptCommand
- [Phase 34.1]: Plan 34.1-23: every agentCommand call in install.ts passes COMMAND_CONTEXT (10 of 10), so a printed install command carries the run's kit home and --symlink; R33 runs a --symlink run's banner command as printed and the install stays a symlink install. The README sentence is scoped to install commands printed for named agents until plans 34.1-27/28 move the hand-built remedies (DOC-1)
- [Phase 34.1]: 34.1-24: uninstall.ts builds COMMAND_CONTEXT once (kit home from GRUGOPS_HOME, else the marker's grugopsHome, else the default; symlink from the marker) and passes it at its 4 agentCommand calls; the kit fields word only printed install commands, never a removal (DC-2). agentCommand's context is required, runPrintedCommandInCheckout is deleted, printedCommand is absolute-only; the command-context census pins install.ts 10 and uninstall.ts 4
- [Phase 34.1]: 34.1-25 (D-33, WR-20): the other-directory unusable-marker remedy prints reinstallCommand() (agentCommand install.js with this run's agent flags and COMMAND_CONTEXT, so the marker's kit home) then rerunCommand(); R25 followed as printed reports the old Codex skill on a left line, keeps its bytes, and writes no kit under HOME
- [Phase 34.1]: 34.1-25: wholeFileEntryRels moved to install-marker.ts (filters by BLOCK_RELS); install writes and the new uninstall reportUnrecordedHostEntries reports from the one list; census re-pins: context uninstall.ts 4->5, re-run fragments 2->1, message-references (c) agentCommand 20->21
- [Phase 34.1]: 34.1-26 (D-31, IN-27): over a marker uninstall cannot use (INSTALLED_UNKNOWN), the agents to remove line, the per-flag note and the closing banner say which agents are installed is unknown, not none; R28 covers four marker shapes
- [Phase 34.1]: 34.1-26 (D-33, WR-20): the no-target or no-ledger verify prints reinstallCommand() then rerunCommand(); one NO_FLAG_INSTALL_CLAUSE follows the install command in both unusable-marker verifies on a flag-less run; R26, R27, R34 run the remedies as printed; re-run census pinned at 0 with a walk premise
- [Phase 34.1]: 34.1-27 (D-33, DI-08): the doctor prints its install and check commands only through doctorInstallCommand() and doctorCheckCommand() (agentCommand with COMMAND_CONTEXT, no agent flag); every doctor remedy that asks for install.js keeps its words and adds the command after the phrase, so the kit-route pins and agreement check (5) hold
- [Phase 34.1]: 34.1-27 (D-31, D-33): DOCTOR_NO_FLAG_CLAUSE states SELECTION_WHY's chain and follows the install command where the marker is absent, unreadable or unbound (D1, D2, D11, D12); the stale-adapter tail names the checkout its command renders from (the script's parent), not GRUGOPS_SRC
- [Phase 34.1]: 34.1-28: the migrate banners print 'runs --migrate again for the same agents' (not 'migrates'): the already-migrated arm backs up plans/handoffs/ and migrates nothing per agent (DOC-1)
- [Phase 34.1]: 34.1-28: the handoffs backup's never-clobber abort prints migrateCommand() itself: an 'aborted' report is not a counted verify, so no INCOMPLETE banner finishes it
- [Phase 34.1]: 34.1-28: census (c)'s zero rule excludes the two usage synopses and the one file text (TARGET_BANNER, DI-11's class, never printed), pinned at 3 read fragments; command helpers are derived from what each function returns
- [Phase 34.1]: 34.1-28: DI-13 recorded, not fixed: rewriteLedger's 'Re-run to finish it.' does not finish a prune or migrate record rewrite; the prune remedy is asserted but not run as printed
- [Phase 34.1]: 34.1-29 (D-31, IN-23/IN-24): install.ts installedSplit is the one answer to 'is anything installed for this agent here' for the doctor and install's closing notes; the agents field keeps the chosen meaning (assumption delta: no-change); a malformed ledger is null (cannot tell), so no agent is called nothing-installed
- [Phase 34.1]: 34.1-30 (D-31, IN-26): install.ts writeMarker's agentsToRecord known = this run's agents plus the owners of every holding entry of nextEntries (keep unchanged); an agent a hand edit left out while the ledger holds its files is recorded again (R30), the held shared agent skill records both owners and uninstall --codex --antigravity removes it (R31), a directory-only owner is not (R35); census pins 3 agentsToRecord calls
- [Phase 34.1]: 34.1-30: install.test.ts (d) legacy fixture now installs for the legacy agents only (a pre-release ledger never held Codex CLI, Antigravity CLI or OpenCode entries); DI-14 logged: closing and route notes still read AGENTS_AFTER, not the record
- [Phase 34.1]: 34.1-31 (D-31, IN-25): the OpenCode prose says the rule stops OpenCode's external_directory question, not every prompt; OPENCODE_RULE_SCOPE unchanged with the edit interaction UNKNOWN - verify; retired phrasings are needles matched in normalised text
- [Phase 34.1]: 34.1-31 (D-31, DI-10): a sentence-level scan over tracked install/*.ts and install/README.md (comments included) holds the whole-file host entry every-run claim at zero; it found two wrapped sites the plan grep missed (install.test.ts, record-truth.test.ts)
- [Phase 34.1]: 34.1-32: the plan-check finding (relative node install/install.js in AGENTS.md and the generated adapters' resolver comment) is recorded as DI-15, because plan 34.1-21 had already taken DI-11; DI-05 and DI-11 to DI-15 are open for human triage
- [Phase 34.1]: 34.1-32: gap round 2 closed in the records (review ledger 16 fixed, open 0; deferred-items status after round 2; CHANGELOG lines). Full regression 1 failed of 8095 (DI-03 openAsBlobSync); the other four DI-03 cases are TMPDIR-dependent, red only with the default TMPDIR; no pin moved
- [Phase 34.1]: 34.1-33 (D-35): install-marker.ts markerRemedy(read, run) is the one owner of whether a printed remedy may offer removing .grugops/install.json; never while a well-formed install ledger is present (markerFixText is the one never-remove wording); install.ts markerUnreadable, writeAskRules, askRulesStep and writeMarker's skipped line read it
- [Phase 34.1]: 34.1-33: the doctor's never-remove FAIL prints only the check command (no install command), so no printed install command carries this run's kit home over another record
- [Phase 34.1]: 34.1-34: uninstall.ts reads markerRemedy at the module-top unreadable verify, removeMarker (JSON-object arm, U3, U4) and keepWithoutRecord; the by-hand remedy census tags each reading with the owner answer and holds every marker-removal offer under its yes (D-35)
- [Phase 34.1]: 34.1-40 (D-35): MARKER_REMEDY_CALLS pins every markerRemedy call by the parser (install.ts 4: markerUnreadable, writeAskRules, askRulesStep, writeMarker; uninstall.ts 4: <module>, removeMarker x2, keepWithoutRecord), both ways, with no alias allowed; its converse, derived from the remedy census owner tags, holds every .mayRemove-decided reading in a function that asks the owner; the owner's 12-shape x 3-run unit table reads real marker files; mutations M1-M4 red
- [Phase 34.1]: 34.1-40 (DOC-1): the README marker-remedy passage says the installer's never-remove verify ends 'run the installer again' (it prints no command), and limits 'fix or remove' to --check and the installer, because the uninstaller offers neither for a JSON object with a malformed ledger
- [Phase 34.1]: 34.1-35: commandContextFromRecord (host-tools.ts) is the one derivation of a printed command's kit home and install mode; install.ts passes the doctor's one marker read (DOCTOR_MARKER_READ) under --check and no record in install, --migrate, --update and --prune-old-kit (D-36)
- [Phase 34.1]: 34.1-35: the doctor reads DOCTOR_MARKER_READ and fails closed on null instead of reading the marker a second time; host-tools docblocks say uninstall.ts keeps commandContext until 34.1-36
- [Phase 34.1]: 34.1-36: uninstall.ts COMMAND_CONTEXT is commandContextFromRecord(MARKER_READ, this run) (GRUGOPS_HOME given else ~/.grugops, copy mode, nothing from an unbound marker); commandContext deleted, one-constructor census pinned; R34 pins probed arm (i), so the Task 2 blocking-human checkpoint was not reached
- [Phase 34.1]: 34.1-41: both binaries' unbound-marker remedies (uninstall.ts's two verifies, both arms of the doctor's WARN) name contextKitHome(COMMAND_CONTEXT, DEFAULT_KIT_HOME), the kit home their printed install step copies the kit into, never the marker's; README moved-repository passage says the D-36 rule and R34's copy-install outcome; DI-16 (doctor markerUnreadable and notInstalled install remedies) recorded for triage
- [Phase 34.1]: 34.1-37: printed commands carry GRUGOPS_SRC=<dir> when the run used a kit checkout other than the script's own (CommandContext.src, set only by commandContextFromRecord); runPrintedCommand applies a printed GRUGOPS_SRC only with expectSrc: true
- [Phase 34.1]: 34.1-38: the CHANGELOG WR-19 line states the D-36 sources of a printed command's kit home, mode and checkout (no blanket second-kit claim); the README GRUGOPS_SRC word follows any GRUGOPS_HOME word; four retired printed-command claims held at zero by a derived scan in host-tools-prose.test.ts (DOC-1, D-34)
- [Phase 34.1]: 34.1-39: gap round 3 closed on record: review ledger 20 fixed / 4 deferred (IN-28..IN-31 by D-34), open 0; every DI given a round-3 status (DI-05, DI-11..DI-15 deferred by D-34, DI-16/DI-17 open, DI-03 human); four CHANGELOG lines (CR-04, WR-21..WR-23); full non-e2e regression 1 failed (DI-03 openAsBlobSync) / 8153 passed / 2 skipped; no count pin moved
- [Phase 34.1]: 34.1-42 (D-37): the uninstaller prints one never-remove reading (markerFixText, then this run's command) for every unreadable marker; keepWithoutRecord's FULL-run alternative is the per-entry ledger edit (step-0 probe passed), never deleting the marker
- [Phase 34.1]: 34.1-42: a not-JSON marker's place is a line and column from JSON.parse's position digits, else the strict reader's at-character position (V8 reports none for a trailing comma); no parser message text is copied
- [Phase 34.1]: 34.1-43 (D-37, CR-06): an ok marker with a malformed install ledger is a record to fix by hand on every run kind; markerRemedy's ok arm answers no removal and a fix naming readLedger's why; the uninstaller's module-top verify, U4, the doctor's FAIL (I2) and install's writeMarker (I3) and writeAskRules (I4) verifies print markerFixText
- [Phase 34.1]: 34.1-43: the malformed-ledger sites leave the by-hand remedy census (their own text names no remedy verb aimed at the marker); class 'split by the owner' retired; census 31 -> 25
- [Phase 34.1]: 34.1-44 (D-37, CR-05): the doctor's unreadable-marker FAIL and install's two unreadable-marker verifies print one never-remove reading each; markerRemedy(read) returns { defect, fix } or null, with the removal answer, the run-kind parameter and the well-formed-ledger answer deleted; MARKER_DEFECTS (8) enumerates the reader's states
- [Phase 34.1]: 34.1-44 (IN-33): writeMarker's skipped line and removeMarker's unreadable-marker line word the cause through markerDefectText of the read's defect; the field clause also names a missing field; census 25 -> 22, class 'no well-formed ledger: fix or remove' retired
- [Phase 34.1]: 34.1-45 (D-37, IN-34): over an unusable marker the uninstaller's ask-rules report is a left line pointing at the marker's verify (one verify for one cause) and noBlockRecordReason's unusable arms point at it too; no line beside the owner sends the user to remove anything by hand
- [Phase 34.1]: 34.1-45 (WR-26): json-text.ts duplicateKeys names every duplicated key with its count; the marker reader's duplicate-key arm gives one problem per key; the unusable-marker census (33 readings, derived by search, mutation-proven) holds the D-37 class
- [Phase 34.1]: 34.1-46: D-37 is proved over the reader's state space: READER_STATES (Record<MarkerDefect, shapes>, 21 shapes) x 5 printing runs, 105 cells, plus R47 (mode 000) and R48a-e followed as printed and a widened removal census over every printed reading; no product file needed a change
- [Phase 34.1]: 34.1-47 (D-38, kit-home half): every printed install.js and uninstall.js command states GRUGOPS_HOME=<kit home>, the default included; CommandContext.kitHome is a path and contextKitHome is deleted; runPrintedCommand runs each printed command under a conflicting GRUGOPS_HOME only the printed text overrides; R49 follows WR-25
- [Phase 34.1]: 34.1-48 (D-38, mode and checkout half): every printed install.js command states INSTALL_MODE=<copy|symlink> (the one spelling install.js accepts for both modes; no copy flag added, no --symlink printed) and GRUGOPS_SRC=<checkout>, this checkout included; an uninstall.js command states GRUGOPS_HOME and GRUGOPS_SRC and no mode; runPrintedCommand holds conflicting INSTALL_MODE, GRUGOPS_SRC and TARGET; R50 follows WR-25's mode half
- [Phase 34.1]: 34.1-49: DI-16 and DI-17 closed by follow-as-printed rows (the --update and --prune-old-kit INCOMPLETE commands under a non-default kit home, the doctor's not-installed FAIL as R51), each green on the plan-48 build with its RED by mutation; an env-read census derived by parser holds D-38 over every environment read of the binaries (classes stated, overridden, preview, home, temp, whole environment) with a scriptCommand property test
- [Phase 34.1]: 34.1-50 (D-38, WR-24): --check reads one kit home, COMMAND_CONTEXT's (DOCTOR_KIT_HOME/DOCTOR_KIT_ROOT) for its header, kit-root cross-check, kit stat refs, VERSION read, stale-adapter wording and render; transformAdapter takes the kit root as a parameter; one given: header line names the run's own kit home as not used; held by R52/R52c and a parser-derived WR-24 census over the 43 functions the doctor reaches (mutation proofs M7-M9); DI-21 recorded
- [Phase 34.1]: 34.1-51 (D-37, D-38, DOC-1): README and CHANGELOG offer no marker removal for any reader state and state the D-38 printed-command rule (GRUGOPS_HOME, INSTALL_MODE, GRUGOPS_SRC; no --symlink); IN-32's --check equality dropped rather than narrowed; DI-20 comments fixed here because the D-38 retired claims match them; RETIRED_PRINTED_CLAIMS 4 -> 14 with planted proofs
- [Phase 34.1]: 34.1-52: gap round 4 closed on record; DI-22 (printed commands outside the builder name no kit home or mode) recorded residual by D-39; no derived-count pin moved; full regression red only on DI-03 openAsBlobSync
- [Phase 34.1]: 34.1-53: DI-19 closed (D-40 item 4): the doctor's ask-rules check reads DOCTOR_MARKER_READ via markerRead/ledgerRead; the unreachable unreadable WARN deleted; a TS-parser reach census (size 51) fails on any second marker read in the doctor's reach, mutation-proven
- [Phase 34.1]: 34.1-54 (D-40, D-44, DI-18): a JSON object holding none of INSTALL_RECORD_FIELDS (grugopsHome, kitRoot, installMode, target, ledger) reads unreadable/foreign, worded not written by install; if it is yours, leave it; markerFixText(remedy, then) decides the next step and drops it for foreign
- [Phase 34.1]: 34.1-54: new finding DI-23 (open for the human): over a foreign read, the uninstaller's closing and ask-rules pointer lines still call the file the install marker (no removal offer, no record claim)
- [Phase 34.1]: 34.1-55 (D-40 item 2, D-43, WR-38): removeMarker asks MARKER_READ before the path's shape, so every unusable read gets the owner's left line (markerDefectText), built once; the path-shape arm is worded by the read's state at start and names rerunCommand(); kitPreflight's unreadable reason is MARKER_REL + markerUnusableText
- [Phase 34.1]: 34.1-55: D-43 census (TS parser over every printed reading) holds 'not install's' and 'not the marker install writes' at zero about the marker; 3 kit-home record readings exempt, pinned both ways, mutation-proven at both reworded sites; no sibling found
- [Phase 34.1]: 34.1-56 (D-40 item 1 as narrowed by D-42, WR-37): --check given a moved kit home (GIVEN_KIT_HOME other than the recorded one, recorded kit root empty, given one holding a kit) prints one 'kit home moved:' FAIL naming both kit homes; its only command is the check command and its by-hand remedy writes no kit; the record still owns every printed install command (D-38); a plain --check does not detect a moved kit home (stated in comments, CHANGELOG, README)
- [Phase 34.1]: 34.1-56: WR-24 census re-pinned with GIVEN_KIT_HOME in C2 and one exempt row 'doctor :: GIVEN_KIT_HOME' (5 references, read directly so the census sees each); retired claim no-second-kit held at zero by host-tools-prose.test.ts
- [Phase 34.1]: 34.1-58 (D-45, CR-08): the moved-kit FAIL needs the given kit home's own kit-home record to name the recorded kit home by real path (realPathThroughExisting + sameRecordedPath) and nothing at the recorded path; a deleted kit home gets the observed FAIL
- [Phase 34.1]: 34.1-58 (D-45, WR-39): removeMarker asks the unreadable read before the path's presence; the blocked read carries onTheWay so --check names the marker path, never 'is present', when the reader stopped on the way
- [Phase 34.1]: D-46 (human, option-a): install refuses over an ok marker whose install ledger is malformed too; installRefusal is markerRemedy, nine refused defects
- [Phase 34.1]: 34.1-59: DI-27 (writeKitHomeRecord over an unreadable kit-home record leaves a backup unrecorded) recorded for the human, not fixed
- [Phase 34.1]: 34.1-60: D-46 option-a applied to docs — README malformed-ledger sentence now says install stops before it writes anything; CHANGELOG DI-25 line names the malformed ledger
- [Phase 34.1]: 34.1-60: D-45 records closed — ledger open 0 (32 fixed, 13 deferred); DI-11->999.6, DI-15/DI-22->999.8, DI-23/DI-24->999.9, WR-40->999.7; DI-26/DI-27 open for the human
- [Phase 34.1]: Plan 34.1-61 (D-47, WR-41/WR-42): with no agent named by flag or at the agent list, the pre-write refusal's closing prints the install or --migrate command with no agent flag plus DOCTOR_NO_FLAG_CLAUSE; INSTALL_REFUSAL is decided before the agents are chosen and refuseSelection asks it first
- [Phase 34.1]: Plan 34.1-62 (D-47): the refusal's closing (agents named, flag-less command, --migrate command) is stated once, in install/README.md's unusable-marker paragraph; row 3 only gains 'whether or not an agent was named or could be chosen' (DOC-1)
- [Phase 35]: [v3.0, D-10] Graph memory not adopted, nothing built or reserved; posture, verified_by stamp rule and both-conditions trigger live only in 35-DECISION.md
- [Phase 36]: 36-01: install/state-layout.ts is the constants-only state path authority; one exported STATE_ROOTS (agent-factory, the pre-v3 root, .planning, .grugops, docs, src, memory-bank; STATE_ROOT_COUNT 7, two-sided) is read by isPruneProtected and isProtected, and isSeededState is deleted
- [Phase 36]: 36-01: scripts/state-path-scan.js is the counting core of the old-spelling gate: three spellings built from the constants (segment = matching quotes), exact LEGACY_FALLBACK_CLAUSE pieces counted separately (D-15), named .planning/ exclusion (D-11), exit 2 on git failure, unreadable file or empty set; every later plan proves its slice with it
- [Phase 36]: 36-02: board-corpus.ts KIT keeps the repository's pre-v3 board value but is spelled LEGACY_BOARD_REL so the scoped scan exits 0; plan 36-06 moves it to BOARD_REL
- [Phase 36]: 36-02: a test that copies scripts/*.js into a scratch build keeps scripts/ beside install/state-layout.js once the module imports the authority
- [Phase 36]: 36-03: the legacy handoffs directory keeps its pre-v3 location and is spelled only through LEGACY_HANDOFFS_REL; every --migrate handoffs line is a template literal from it and prints byte-identical output
- [Phase 36]: 36-03: the closing-claims handoffsBackups helper reads only ENOENT and ENOTDIR as no backups and rethrows any other error
- [Phase 36]: 36-04: board tests name the state directory as STATE_DIR_REL = posix.dirname(FIXED_SUBPATHS.board); the board-tracer table case compares FIXED_SUBPATHS with LEGACY_BOARD_REL and LEGACY_STATE_ROOT_REL tickets/traceability spellings, which plan 36-06 flips to BOARD_REL, TICKETS_REL and TRACEABILITY_REL
- [Phase 36]: 36-04: plan 36-06 must also move scripts/fixtures/board-snapshot and route the hard-coded plans/tickets/ sentences in scripts/board-model.ts through the table: a probe with the v3 table values left 28 board-test failures, all in those owners, and every scratch-tree plant passed
- [Phase 36]: 36-05: board-model conflict-message expectations are template literals starting with ${FIXED_SUBPATHS.tickets}/, so plan 36-06 must move the model's plans/tickets/ message prefix (board-model.ts 1467-1478, 1750) together with the table
- [Phase 36]: 36-05: a mixed-separator sample spells the whole state root with backslashes (memory-bank\plans\tickets/ABC.md); memory-bank\plans/ABC.md reads to state-path-scan as a pre-v3 plans/ site
- [Phase 36]: 36-06: PUBLISHED_SUBSTITUTION_COUNT 86 -> 91; board-model ticket-path sentences interpolate TICKETS_REL through spelled
- [Phase 36]: 36-06: contracts/board.md presence-table rows spell memory-bank/plans/tickets/ (rest of the contract left to 36-08)
- [Phase 36]: 36-07: board-dashboard's no-board line names FIXED_SUBPATHS.board (the reader's layout), not a new BOARD_REL import; a frame cell is a plain template, never spelled (the 32.1-07 census reds otherwise)
- [Phase 36]: 36-07: kit-model INVARIANT and the generate-role-adapters coordinator line keep the pre-v3 spelling until plan 36-10, which changes both in one adapter and twin regeneration; the 36-07 scan truth holds only with those 4 files excluded until then
- [Phase 36]: 36-08: the kit-home Orchestrator invariant (orchestrator.md line 8) names memory-bank/ (planning state in memory-bank/plans/) and .grugops/ as STATE and carries LEGACY_FALLBACK_CLAUSE verbatim; 36-10/36-11 must use the same STATE clause wording
- [Phase 36]: 36-08: in the claim registry only the C-28-033 fenced verbatim block moved with its README anchor; the mechanism prose stays as history (D-09, D-16)
- [Phase 36]: 36-09: the legacy handoffs backup material (and the restore/git revert subsection) moved from install/README.md to docs/pre-v3-state-layout.md, which the README links to; the backup keeps its pre-v3 plans/handoffs/ paths there
- [Phase 36]: 36-10: INVARIANT keeps LEGACY_FALLBACK_CLAUSE as a copied literal (no state-layout import, Pitfall 8); changing kit-model.ts also requires npm run generate:hook-manifest
- [Phase 36]: 36-11: C-28-012 needed no registry edit — its verbatim block is the single line AGENTS.md:16 and check-claim-anchors compares only that many lines; the every-carrier test in scripts/kit-model.test.ts holds 37 derived carriers to LEGACY_FALLBACK_CLAUSE by exact byte containment
- [Phase 36]: 36-12: stateLayout() treats an unreadable board path (EACCES, ELOOP) as unreadable, never absent; a plain install refuses on pre-v3 or unreadable layout before any write, exit 1, printing migrateCommand() over the agents named by flag
- [Phase 36]: 36-13: the doctor prints no state-layout line on a fresh layout; the board stat FAILs on the absent board, and an ok line would call an empty repository healthy
- [Phase 36]: 36-13: LAYOUT-04 left unchecked until the live fallback check (Task 2 human-check: an agent on a pre-v3 repo after --update reads plans/ and says once to run install --migrate) passes
- [Phase 36]: 36-14: check-state-paths gate exits only on outside sites/legacy paths; dead allow-list entries are red in the test via deadEntries, never by pinning the list length
- [Phase 37]: D-14: layout marker is memory-bank/plans/.layout holding layout: v3, with or without one trailing newline, after BOM removal and CRLF folding (human, option a)
- [Phase 37]: D-15: archived Done tickets stay placed through a seventh reader source boardArchive, snapshot version 3; archive rows place for ticket-unplaced only; plan 37-12 implements (human, option a)
- [Phase 37]: 37-02: scripts/state-rules.ts is the import-free owner of all nine budget rules, the record rule (recordEntryNames, budgetEntryNames) and the layout marker reader; the validator's checkBudgets routes findings to ERROR with a valid marker and WARNING otherwise
- [Phase 37]: 37-02: indexLineFindings takes the normalized and the comment-blanked text and leaves out each blanked run that held a comment, so a long comment line is never measured as an index entry
- [Phase 37]: 37-02: the marker, board and index files are checked with statSync().isFile() before they are read, so a FIFO or directory there is reported by name and never opened; record files are measured by lstat size
- [Phase 37]: Plan 37-03: host runnables get authority rules and numbers only by generation into a marked region (scripts/generate-runnable-embeds.ts, closure resolved by the TypeScript type checker) plus the freshness gate npm run freshness:runnable-embeds wired in the ubuntu CI block; censuses admit a copy only inside a fresh region of an EMBED_SPECS target, never by name
- [Phase 37]: 37-04: state-check sanitizes every printed value with stripControlChars, now in scripts/state-rules.ts and embedded; a path resolving outside realpath(root) is a finding by name, never read; a missing index file is a finding by name in state-check
- [Phase 37]: 37-05: progressEntries only classifies the progress file's ## headings (dated vs standing) and gives no entry span; LANG-07 keeps section extent with scripts/frontmatter.ts alone, so plan 37-11 must take the span from sectionEndIndex and needs a human ruling on generated copies (deferred-items.md)
- [Phase 37]: 37-05: a dated progress heading needs a real calendar date; StateFinding.budget/unit are nullable for integrity findings, which print '<rel>[:<line>]: <note> (<key>)'
- [Phase 37]: 37-06: trace-render write mode never exits 1 (reserved for 37-07 check mode); skipped notes are reported by arm, never fail the render
- [Phase 37]: 37-06: writer census is tree-wide and shape-derived (write primitive + renameSync); outside regions pinned to install backupEditedKitFiles, claim.ts atomicWrite, context-io atomicWrite
- [Phase 37]: 37-07: the trace write mode refuses (exit 1, nothing written) a hand-written index or trace file and two ticket identifiers that fold to one file name; --check is read-only, exit 0 fresh / 1 naming each missing, extra, changed or hand-written file / 2 could not run
- [Phase 37]: 37-07: the trace write mode acts only on compareTraceTree's sets, writes only missing and changed files, and removes extra generated files BEFORE writing, because on APFS a rename onto abc-1.md keeps the old case
- [Phase 37]: 37-08: scripts/trace-render.js is a wrapper over the committed host runnable, and trace freshness is the runnable's --check (only exit 0 is fresh); the own memory-bank/plans/traceability.md is the zero-row generated index
- [Phase 37]: 37-08: the frontmatter local-grammar census admits the note reader embedded in runnable-ref/trace-render.ts by the generated-region rule (fresh region of an EMBED_SPECS target), never by name
- [Phase 37]: 37-09: state-check embeds the renderer's trace model and note reader (no writer); a hand-written index is one trace-hand-written finding and nothing is compared
- [Phase 37]: 37-09: trace keys trace-stale, trace-hand-written, trace-collision, trace-not-compared join IntegrityKey; state-rules' private compareCodeUnits renamed codeUnitOrder so the state-check region has one owner per name
- [Phase 37]: 37-09: state-check's TRACE line retypes the renderer's counts line; a test holds the two equal on one repository
- [Phase 37]: Plan 37-10: state-roll moves Done rows past BUDGETS.doneRows verbatim to the top of the Done archive; planDoneRoll takes BoardTexts and refuses a moved row carrying an HTML comment, two Done columns, or an archive not headed exactly ## Done (WIP unlimited)
- [Phase 37]: Plan 37-10: executeRoll re-reads both files before writing and writes nothing if either changed; a rollback that cannot restore both files is restore-failed (exit 2); the runnable refuses a symlinked board or archive and any text holding U+FFFD
- [Phase 37]: Plan 37-10: rows keep their raw line ending; a created archive heading follows the moved rows, but CRLF rows moved into an existing LF archive leave it with mixed line endings (flagged for plan 37-11)
- [Phase 37]: 37-11: progress entries roll oldest first with extents from the embedded sectionEndIndex, passed into the import-free planner as a parameter (D-16); the LANG-07 census admits that generated copy only inside a fresh EMBED_SPECS region
- [Phase 37]: 37-11: state-roll refuses mixed LF/CRLF line endings before or after a roll (both surfaces) instead of folding them; an interrupted roll's leftovers (rows or entry headings already in the archive) are exit 2 naming them
- [Phase 37]: 37-12: the Done archive is the seventh source boardArchive (D-15); an absent archive is ok and empty, an unreadable one suppresses ticket-unplaced only, and ticket-duplicated counts board plus archive rows naming both places; snapshot version 3
- [Phase 37]: 37-13: the installer writes the layout marker only into a fresh layout; any repository that already holds planning state (current, both, pre-v3 under --migrate, unreadable) gets one skipped line and no marker, so Phase 38's migrate must write LAYOUT_MARKER_REL itself
- [Phase 37]: 37-13: the seed trace index is the trace render's zero-note output, so it carries the GENERATED line; the imperative-lexicon gate's generated set is 2 and its corpus 48
- [Phase 37]: 37-14: a role's size budget is its guard_role_size FAIL ceiling; orchestrator.md (7359 B of 7570) and incident-responder.md (3666 B of 3802) entered the WARN tier with no unrelated text trimmed, and Phase 40's prose rewrite settles the orchestrator size obligation
- [Phase 37]: 37-15: Size-tight roles (Frontend/UI, both mappers) use the Orchestrator's shorter rendered-by sentence; mapper notes name tickets because the trace model drops a note that names no ticket
- [Phase 37]: 37-16: WF05's state-check never-a-stop clause is folded into the existing SPLIT_REQUIRED bullet so the 43-bullet stop census in scripts/checkpoints.ts holds
- [Phase 37]: 37-16: WF03 step 8 starts with the approved verb Record, not Publish (WP-01); adding Publish to the approved verb set is writing-profile's (37-18) call
- [Phase 37]: 37-16: WF09 reads the render and state-check exit codes by pointing at Workflow 05 Step 3 instead of restating the arms; WF02 says its epic-level refs name no ticket and points at WF03
- [Phase 37]: 37-17: the rendered trace has no Status column, so the five workflows that set a trace Status no longer do; status stays on the board
- [Phase 37]: 37-18: the claim registry (docs/audit/28-claim-registry.md) changes in the same commit as the claimed AGENTS.md and README prose (C-28-013, C-28-020, C-28-025, C-28-033), as check-claim-anchors requires
- [Phase 37]: 37-18: scripts/trace-instructions.test.ts imports HAND_TRACE_PATTERNS from trace-model.ts and counts its git ls-files scan set against a per-directory second listing; Publish stays out of the approved step-verb set (WF03 keeps Record)
- [Phase 37]: 37-19: grugops's own layout marker sits at LAYOUT_MARKER_REL (memory-bank/plans/.layout, D-14 option a), placed after state-check reported no finding; the own tree now runs the validator and state-check in FAIL mode, and CI runs both
- [Phase 37]: 37-19: the own-state migration moved no state (0 board rows, 0 NFR rows, 0 progress entries); check-diff-disposition stays at 707 findings, unchanged by 37-19, for a human to decide
- [Phase 37]: 37-20: state-roll's unexpected-throw line names every roll written and proven by surface (not only Done via doneStands), and every handler line ends with the runnable's own sentence; none says nothing was rolled or written
- [Phase 37]: 37-21: planCompleteTraceTree is the one trace completeness predicate; only unparseable and unsealed are trust skips, every other reader arm and every failed task stops trace-render (exit 2) and is trace-not-compared in state-check
- [Phase 37]: 37-22: the board grammar's isTicketId (scripts/board-model.ts) is the one ticket answer; the import-free trace model takes it as a TicketIdTest parameter and both trace runnables pass their generated copy (WR-01, AUTH-1)
- [Phase 37]: 37-22: trace-render checks every planned trace file name (traceFileNameRefusals, TRACE_FILE_NAME_MAX_BYTES 255) before its first lstat or write, in both modes; refs the board refuses (utf-8, abc-1, over-long) are no longer tickets but stay Requirement links on a ticket's trace
- [Phase 37]: 37-23: progressEntries(text, sectionEnd) classifies a ## line only where sectionEnd(text, i, 2) === i; state-check embeds sectionEndIndex, so ROLLABLE and state-roll read one fence-aware classifier (WR-02)
- [Phase 37]: 37-23: planProgressRoll's fenced-dated-heading and inner-heading ambiguity refusals removed as unreachable with one classifier; a census pins the one classifier
- [Phase 37]: 37-25: READ-1 rows over the three runnables are derived by deriveReadSites/callingSites (16, 19, 11 sites; 95 pairs; 162 rows); an exit-1 row must add a finding line to the unfaulted run and an exit-2 row must be refused by name, never through the 37-20 backstop; state-check names an unresolvable own directory as runnable-version-skew
- [Phase 37]: Plan 37-26: the validator treats only ENOENT as absent (statAt/lstatAt/textAt/namesAt/canonicalBase); read failures outside checkBudgets are ERRORS whatever the marker, inside it unmeasured budget findings under the marker, and an unreadable marker is an ERROR; ENOTDIR is a failure (IN-03 suggestion not adopted)
- [Phase 37]: Plan 37-27: HAND_TRACE_PATTERNS has three patterns derived from the truth (edit/hand-edit/modify verbs; trace row|rows|matrix|column|columns without the word traceability); the scan carries KNOWN_VIOLATIONS/RENDERED_WORDING corpora and a paragraph mode; WF03 rewording split in two sentences for the WP-03 25-word bound; examples/ stays outside the scan set (deferred, Phase 43 candidate)
- [Phase 37]: 37-28: entryPresence (scripts/context-io.ts) is the one absence owner; only an lstat ENOENT is absent, and it stats the last component always so its one stat site serves every caller
- [Phase 37]: 37-28: every context-root entry is a task, a keeper (regular non-link dot-named file) or a failed task; both runnables use the generated listContextTasks and readTaskNoteRefs (CR-04)
- [Phase 37]: 37-29: a context root entryPresence refuses (dangling link at it or an ancestor) is trace-not-compared in state-check and exit 2 in trace-render; ENOENT is compared only in entryPresence and readRegularFileOrNull in both runnables (census pinned 2 and 2)
- [Phase 37]: 37-30: state-roll's realDirectoryOrNull and readTextOrThrow ask the generated entryPresence; a dangling state path or ancestor is a refusal with the owner's reason, and the ENOENT census covers all three runnables (2, 2, 2)
- [Phase 37]: 37-30: the roll's re-read position keeps its own EIO row (owner lstat with io.read's derived call line on the stack), because the owner's rows are keyed by its direct caller
- [Phase 37]: 37-31: the READ-1 rule refuses an added trace difference (MISSING, EXTRA, CHANGED, trace-stale) for EIO and ENOENT alike; a difference means the failed read was compared as data or as nothing
- [Phase 37]: 37-31: ENOENT_EXEMPT is the owner's lstat under the 9 callers whose positions may be absent by design, decided before any row ran; no row through readTaskNoteRefs or listContextTasks is exempt
- [Phase 37]: 37-31: state-check's layout marker is a file-follow position (readState follows an in-root link to a regular file, plan 37-04); readText's own position is an extra trace file, since the pre-write check refuses planned paths first
- [Phase 37]: Plan 37-32: HAND_TRACE_PATTERNS widened to four patterns from one HAND_TRACE_WRITE_VERBS list (WR-08); WF03:9 condition split into its own sentence to satisfy WP-03 (WR-09); pattern-4 blind spots deferred to triage
- [Phase 37]: 37-34: trace-render's pre-write check and readText ask rootChainPresence(root, rel, "entry") each, through one mapping regularFileAt; relOfPath asks the generated isWithin; a listed trace name rootChainOf refuses (backslash) is exit 2 by name (flag for 37-39 deferred-items: state-check still reads it until 37-35)
- [Phase 37]: 37-36: state-roll's realDirectoryOrNull asks rootChainPresence(root, rel, "directory") and readTextOrThrow asks it with "entry"; insideRoot and abs() deleted, the post-mkdir check asks isWithin; entryPresence left state-roll's EMBED_SPECS row, so all three runnables ask the root-chain owner for every state path
- [Phase 37]: 37-37: STRAY_CONTEXT_ENTRY_REMEDY owned by context-io and carried as an own remedy property on readTaskNoteRefs's three non-task refusals; entryPresence's unreadable answer gains link (the path's own lstat showed a symbolic link), so a dangling or looping stray link gets the remedy and an uninspectable entry does not; the trace model carries remedy, the runnables print it
- [Phase 37]: 37-38: READ-1 table in D-20 canonical form: root-chain positions derived from rootChainOf over CHAIN_ROOT_KINDS (7, 7, 3), two outside link shapes, SHAPE_ROW_COUNT 235, one derived state-check outcome per cell; a regular file at a state-check root kind is exit 2 (plan derived exit 1; flagged for human in 37-39 deferred-items); ENOENT-exempt rows compared with a really absent fixture (IN-12); IN-13 and realpath censuses; the walk's outside-boundary refusal now names the notes directory (e6143a42)
- [Phase 37]: G-37-2 closed per D-21: install writes tools/grugops/package.json ({"type":"module"} + LF) through one RUNNABLES row under the license rule; no --check line; WF05/WF09 unchanged
- [Phase 37]: 37-41 WR-14: readTaskNoteRefs refuses a non-one-component name before any join, then entryPresence decides the stray remedy whatever the name; the name rule refuses only directories (IN-09 unchanged)
- [Phase 37]: 37-41 IN-14: state-check readState refuses a live in-root leaf link at the board, trace index and NFR catalog (exit 2); LEAF_LINK_READ_THROUGH = {LAYOUT_MARKER_REL} keeps the marker file-follow rule, flagged for the human
- [Phase 37]: 37-42: WR-12 closed with the reviewer's fix (run-wide lookaheads deleted, rendered at the noun); the rendered rule newly admits 'Edit the rendered trace files by hand.', recorded in deferred-items.md for the human
- [Phase 37]: 37-42: install/runnable-package.json (plan 37-40) dispositioned by name in check-banned-claims as a module-type marker (exact-path pin 15 -> 16)
- [Phase 38]: D-21: option-a. A ticket that receives Board notes keeps its original renamed unchanged to memory-bank/plans/archive/pre-v3/tickets/{file name}; the ticket with notes is a new file at memory-bank/plans/tickets/{file name}
- [Phase 38]: 38-01: install/fixtures/pre-v3-chess/ excluded by name from check-banned-claims as another repository's runtime state (0 occurrences measured); human to confirm against the plan's no-widened-exclusion rule
- [Phase 38]: 38-02: a board row whose line touches an HTML comment is not cut; the plan notes it
- [Phase 38]: 38-02: MigratePlan adds cuts and appended, which the proof and plan 38-03 need
- [Phase 38]: 38-02: a census over install/ sources reads a fresh EMBED_SPECS generated region as blank; a stale one is read whole
- [Phase 38]: 38-03: the v3 state arm runs when the repository is not installed two-root and stateLayout() is pre-v3 (vendored-kit, clean and unmarked shapes); isMigrated still stops at the already-migrated arm until plan 38-07
- [Phase 38]: 38-03: the D-21 option-b set-aside removal is not built (D-21 is option-a); the arm never deletes a user file, and leftovers in staging are named in a note
- [Phase 38]: 38-03: MEMORY_BANK_REL made by the state migrate is tracked outside the commit journal and taken away after the staging directory on failure
- [Phase 38]: 38-03: the post-commit proof also requires every written file to hold its planned bytes
- [Phase 38]: 38-04: NFR table rows are the contiguous run of pipe lines after the separator in the comment-blanked text; a row touching an HTML comment goes to the notes file
- [Phase 38]: 38-04: a catalog line goes to one place: rows, then single-ID sections; header and separator lines always go to nfr-notes.md
- [Phase 38]: 38-04: the stage-A proof keeps one multiset per original (board, NFR catalog), binds each generated kind to its file and lines, and anchors each NFR file's line 3 to its own row
- [Phase 38]: 38-04: a non-UTF-8 or mixed-ending NFR catalog is refused, as the board is
- [Phase 38]: 38-05: migrate runs the Done and progress rolls in memory through the embedded state-rules planners and executeRoll (Done first, then progress); executeRoll's outcome is stage B, recorded in plan.rolls and checked by proveStateMigrate
- [Phase 38]: 38-05: the frozen fixture rolls nothing (18 Done ticket rows, 0 dated progress entries); roll tests add the shape at test time, never in the fixture
- [Phase 38]: 38-05: the progress original is an identical OriginalHome at PRE_V3_PROGRESS_REL; install.ts records its treeRecord so the post-commit check proves it
- [Phase 38]: 38-05: a refused roll, an archive path the pre-v3 tree already holds, or a non-UTF-8 progress file skips that roll with one note naming state-roll, never a refusal
- [Phase 38]: 38-06: the migrate runs the kit-source trace-render.js (RUNNABLES row joined to GRUGOPS_SRC, process.execPath, no shell) after the post-commit proof and before the marker; only exit 0 passes, any other outcome undoes the commit
- [Phase 38]: 38-06: the render makes TRACE_DIR_REL itself, so an undo after the render takes away the files it added and that directory before the journal is undone
- [Phase 38]: 38-06: the commit runs as three calls (root rename, archive moves, staged writes) so a failure names its step class; a failure inside the undo is reviewed by reading, not tested
- [Phase 38]: 38-07: the already-migrated arm answers only layout.isMigrated && state !== pre-v3; an installed two-root repository with pre-v3 state runs the v3 arm with the kit plan in the one pre-check, then the install run (WR-04, D-19)
- [Phase 38]: 38-07: both, unreadable, a held queue claim (or a link at the claim directory) and a staging directory are --migrate pre-check refusals; staging is asked on every state layout
- [Phase 38]: 38-07: fresh prints one line and current a marker ok line or note; the fresh row is asserted on an installed two-root repository, and a clean target's --migrate still seeds and marks the state it creates
- [Phase 38]: 38-07: recorded backups under the pre-v3 root are not re-pathed; one note per entry after a successful migrate
- [Phase 38]: 38-08: the migrate roots pass asks each root's entry by lstat as well as the way by wayTo; a progress file that is a link was read through before
- [Phase 38]: 38-08: the device comparison covers MEMORY_BANK_REL as well as the pre-v3 root
- [Phase 38]: 38-08: the plain-install staging refusal says put back what commit-plan.txt lists, remove the directory, then run --migrate (running --migrate with it still there would refuse)
- [Phase 38]: 38-09: --dry-run is the argument spelling of DRY_RUN=1 for every install.js mode (a closing-claims modifier row); the --migrate preview is migrateListing(plan), a pure function whose lines install.ts prints unchanged, in commit order with paths in code-unit order
- [Phase 38]: 38-09: whole-stdout determinism of two dry runs is asserted with the adapter render's per-run mkdtemp name replaced; the state migrate section is compared exactly
- [Phase 38]: D-22 (human, option-a): pending and claimed queue entries keep a finished ticket's context folder in place; a done entry does not
- [Phase 38]: --archive-done-context matches folders by name only against known IDs (board rows, Done archive rows, ticket file leading IDs); moves are journaled with the migrate commit after the post-commit proof and before the render; on a marked v3 layout it runs alone with no render and no marker
- [Phase 38]: 38-11: a dot-named regular file (e.g. .gitkeep) in .grugops/queue/claimed/ is a keeper, not a claim (fix 6cbaa209)
- [Phase 38]: 38-11 reverses a 38-10 decision: --archive-done-context on a v3 repository renders the trace after its moves and undoes them if the render fails (fix 2f8f8b65)
- [Phase 38]: 38-11: board stays over budget after migrate on the real repository (finding C: a code-span <!-- RUN --> in Done row ABC-109 blocks the Done roll), deferred to the phase 37 state rules
- [Phase 39]: 39-01: agent adapter identity is one derived spec list (listAgentAdapterSpecs); level adapters resolve roles[stem-level] ?? roles[stem] ?? LEVELS with no preset, tiered included (A1)
- [Phase 39]: 39-01: resolveAdapterAssignments refuses override keys outside configKeyStems directly and runs levelTableRefusals on every call
- [Phase 39]: 39-01: dashboard read-only guard admits Number and RegExp (12 admitted global callees) because kit-model.js now imports frontmatter.js
- [Phase 39]: Guard findings name the ADAPTER stem and the KIT-03 pass line reads 'N derived adapter names'; the old role-stem wording is false for a level adapter
- [Phase 39]: A refused models configuration degrades both value guards to zeroConfigAssignments (inherit for non-level adapters, the LEVELS pin for level adapters), never inherit everywhere
- [Phase 39]: The freshness gate keys its per-adapter zero-config record by spec.name, so no module but kit-model builds an adapter name from a stem
- [Phase 39]: 39-03 D-3: MODEL-01 baseline re-pinned to Phase 39 start commit 8a530552; 6f8411e pin and its three transforms retired; later adapter changes are RECORDED_ADDED / RECORDED_REMOVED literals with reasons
- [Phase 39]: 39-03: ROLE_CEILINGS values stay measured; its key set is checked against listRoles() both ways, so each new role (39-05, 39-06) must record a measured ceiling
- [Phase 39]: 39-03: baseline short-listing floor is baseline + ADDED - REMOVED == listAgentAdapterNames().length (not ROLE_COUNT, which will exceed the frozen count)
- [Phase 39]: 39-04: role skills key admitted under a separate ROLE_SCHEMA via admitRole(); CANONICAL_SCHEMA and admit() byte-unchanged so an adapter skills line stays unknown-key (D-28)
- [Phase 39]: 39-04: the one accepted skills form is one line of single-space-separated lower-case kebab names; plugin-namespaced names stay refused (no ':' in the alphabet) until Phase 42
- [Phase 39]: 39-05: the Tech Lead's Hard limits end 'Merge and deploy stay with humans.' because a role's Hard-limits clause is frozen kit-wide by normalized text and 'Humans hold merge and deploy.' froze edits in WF04/14/15
- [Phase 39]: 39-05: new-role measured install pins (WRITE/READ/INSTALLED/REMOVABLE/KIT_PATH/RECORDED_FILE counts) move by one with dated history lines; live-kit counts in tests read the derivations
- [Phase 39]: 39-06: Designer Hard limits end 'Merge and deploy remain human decisions.' — a clause no other kit file carries, so the frozen set catches no earlier edit
- [Phase 39]: 39-06: TIERED designer = opus (RESEARCH Assumption A7); zero config stays inherit (D-27); one row to change if sonnet is preferred
- [Phase 39]: 39-06: Designer capabilities read edit, no web (ui-ux-pro-max path is Phase 42, D-23)
- [Phase 39]: 39-07: software-engineer.md declares levels junior mid senior; three level adapters (haiku/medium, sonnet/medium, opus/high) replace the base adapter, and the coordinator grants 20 derived names
- [Phase 39]: 39-07: capture-live side (b) accepts a level adapter's agent stamping its role stem (software-engineer)
- [Phase 39]: 39-07: CLAUDE_CODE_SUBAGENT_MODEL flattens levels only with CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1 (v2.1.257+); documented per code.claude.com sub-agents read 2026-10-29
- [Phase 39]: 39-08: orchestrator.md routing adds plan -> Tech Lead, code -> Software Engineer (level from Tech Lead), design system -> Designer; the restated Definition of Ready bullet was removed so the file shrank 7359 -> 7255 B
- [Phase 39]: 39-08: D-18 second gate failure = WF05 BLOCKED_NEEDS_FIX after bounded self-fix for an agent-fixable reason; the Tech Lead decides first, then a named human confirms under checkpoint exhaust_self_fix_budget (WF05 stop not lowered); options used up -> named human under escalate_unadjudicable_result
- [Phase 39]: 39-09: WF14 runs the Designer first (once per product; re-run only for a new direction; newer decision supersedes older); Frontend/UI reads tokens from the Designer's notes and never names one; a missing token is an untagged stop to the Designer; WORKFLOW_STOP_BULLET_COUNT 48
- [Phase 39]: 39-10: install, --dry-run and --check report (never delete) a ledger-recorded kit adapter the kit no longer ships; a name is shipped when the adapter directory or this run's render has it
- [Phase 39]: 39-11: Designer capabilities are read edit shell (CR-01); shell is the sub-agent's only route to the sanctioned writer, admit/web/spawn grant stay absent
- [Phase 39]: 39-11: Level adapter description names its own adapter (the Tech Lead's plan names <adapter>; never for unscored work); MODEL-01 level case re-records only the description transform, pin and records unchanged (WR-03, D-3)
- [Phase 39]: 39-12: CR-02 is fixed by rewording WF04 (step 15 names the human stop, step 16 waits for it, the stop bullet states what WF05 says); WF05 and every checkpoint count stay unchanged
- [Phase 39]: 39-12: The Tech Lead makes at most one escalation and one other move per ticket; a re-score that raises the level is the escalation; moves are counted from the ticket's decision notes (WR-01, D-19, D-21)
- [Phase 39]: 39-13: an unshipped grugops adapter the install ledger has no kit-true record of is named in a report-only note (exit status unchanged), on every run until it is gone (WR-06)
- [Phase 39]: 39-13: IN-04 deferred to Phase 42 doctor work, IN-05 to Phase 41, IN-06 to Phase 40; review disposition open: 0
- [Phase 39]: Engineer level efforts re-pinned to junior xhigh, mid high, senior medium (human re-decision 2026-10-30, G-39-5; amends D-14 and the effort half of D-2); models unchanged
- [Phase 39]: Level efforts deliberately diverge from the effort tiered rule (opus high, others medium); no preset reconciles them (D-16)
- [Phase 39]: Phase 39 plan 15: the D-2 floor paragraph cites model-config 'Adjust effort level' (read 2026-10-30): Haiku 5.5 and Sonnet 5.5 accept xhigh and high; Haiku 4.5 / Sonnet 4.5 stay UNKNOWN - verify
- [Phase 39]: Phase 39 plan 15: factory.config.md names four closed models key sets (models own keys, models.roles, models.effort own keys, models.effort.roles), held by tests derived from MODELS_KEYS and EFFORT_KEYS (G-39-6)
- [Phase 39]: 39-16: WF04 step 15 split into a lead line plus six labelled sub-bullets with every sentence kept; numbered() folds indented sub-bullet lines; only openings of 4+ normalized words (CLAUSE_MIN_WORDS) need a disposition row
- [Phase 39]: 39-17: At the re-score stop at block the Tech Lead records no move until the named human answers; the move note carries Stop: re-score and the human's level, the stamped finding a Level: line, and step 16 holds for it naming checkpoints.escalate_unadjudicable_result: block
- [Phase 39]: 39-17: factory.config.md models row states junior haiku/xhigh, mid sonnet/high, senior opus/medium; WR-02 cases derive every level-pin statement from LEVELS
- [Phase 39]: WR-01, option park-in-blocked (Olger Oeselg, 2026-10-30): at block a named human takes a used-up ticket; at notify/off the Tech Lead makes no move, nothing is re-enqueued, the ticket stays in Blocked and Workflow 09 raises it after blocked_escalation_days; a kept level is Move: re-plan
- [Phase 39]: The 39-17 sentence 'The human's level stands, even past the move limits.' confirmed by Olger Oeselg on 2026-10-30
- [Phase 39]: G-39-71 / D-21 amended: a blocked ticket the Tech Lead cannot resolve goes to the role whose job covers its cause at every value of escalate_unadjudicable_result, at most three times per cause; a named human only after three disputed rounds on one cause or a fundamental requirement or rule change (Olger Oeselg, 2026-10-31)
- [Phase 39]: Plan 39-19: a hand-off is a fifth Move: value (Move: hand-off, with a To: line) counted toward no move limit; a round is a Disputed: decision note for the same cause, and a block with a new cause counts no round; the gate-failure sub-bullet stays byte for byte (Workflow 05 exhaust_self_fix_budget, deferred follow-up)
- [Phase 39]: 39-20: WR-01..WR-04 recorded fixed by plan 39-19 (e0dfa40b, 59b7ac68) and CR-01 by plan 39-17 (013b6012); round-4 phase gate matches the recorded baseline (21 = 20 deferred + 1 environmental)
- [Phase 40]: 40-01: Phase 40 start commit e8d7802ccf8ebf428a47703f6001327325e3aea3 is the inventory source_commit and the new disposition base (D-27, D-30)
- [Phase 40]: 40-01: role corpus = listRoles() + .md members of ROLE_DIR_EXEMPT (listRoleDirEntries excludes the protocol)
- [Phase 40]: 40-01: D-31 floor discounts intended D-13 coding-rules removals
- [Phase 40]: 40-01: brownfield-mapper.md lacks the no-fabrication token in the baseline (17 of 19 roles carry it); a later role plan should add it
- [Phase 40]: 40-02: human approved the reference engineer role, the D-02 byte targets and the D-33 board-move pairs unchanged (answer: approved); wave-3 batches copy them from 40-02-SUMMARY.md ## Checkpoint outcome
- [Phase 40]: 40-02: engineer role fits 4,450 B at 4,448 B with nothing moved out; no Workflow 04 or example-mapping edit, no 40-02 rows file, no lexicon addition
- [Phase 40]: 40-03: Tech Lead's blocked-ticket move list lives only in Workflow 04 step 15; the role keeps one pointer
- [Phase 40]: 40-03: Design-tell examples and two contract parts moved into Workflow 14 steps 1 and 2 (D-05), rows in 40-03.md
- [Phase 40]: 40-03: Lean lens in pr-review-checklist.md is advisory, never blocks, prints no number; PLAIN-05 and PLAIN-06 met
- [Phase 40]: 40-04: BA/PM, System Analyst, Architect/Design and UAT Planner fit their D-02 targets by rewording alone; no workflow or checklist moved, no 40-04 rows file
- [Phase 40]: 40-04: BA/PM owns Backlog → Ready and Ready → In Analysis; the Orchestrator-pulls-from-Ready sentence is gone (Workflow 08 still says it; follow-up)
- [Phase 40]: 40-04: UAT Planner keeps the named-human sign-off and never claims In UAT → Done
- [Phase 40]: 40-05: all five gate-lane roles fit D-02 by rewording; severity map, compliance items and release-record fields already lived in Workflow 15, compliance-checklist.md and Workflow 12, so no workflow or checklist was edited
- [Phase 40]: 40-05: qe-e2e One job stays one line (generator tests pin its bytes); security-nfr's 34-word Activates when sentence stays byte-identical (RW-2, adapter baseline) and is the one WP-03 mirror finding left for the PLAIN-07 corpus join
- [Phase 40]: 40-06: all five setup and coaching roles fit their D-02 targets by rewording alone; no workflow or checklist edited
- [Phase 40]: 40-06: the Scribe keeps the registry-anchored 'If a command is unknown, ship UNKNOWN - verify' clause byte-identical, with a 40-06 disposition row, because the D-30 stand-in never admits a registry anchor
- [Phase 40]: 40-06: the Scribe carries the coding-rules fact through its One job sentence, not a Follow pointer line
- [Phase 40]: 40-06: Brownfield Mapper gains a real no-fabrication sentence (Never invent a command)
- [Phase 40]: 40-07: Orchestrator owns exactly Ready for Dev → In Development and In UAT → Done (lean close after definition-of-done.md); the … → Done wildcard is gone
- [Phase 40]: 40-07: platform depth and width detail moved from orchestrator.md to Workflow 17 § Platform depth and width; the role keeps a one-sentence pointer
- [Phase 40]: 40-07: Workflow 08 aligned with D-33 (committed items stay in Ready; BA/PM moves them to In Analysis; Orchestrator pulls from Ready for Dev)
- [Phase 40]: 40-07: orchestrator.md 5,844 B and _role-switch-protocol.md 2,340 B; no lexicon addition
- [Phase 40]: 40-08: board Exit owner in parentheses is outside the flow; any other non-role owner fails check-role-rules closed
- [Phase 40]: 40-08: BOARD_MOVE_EXCEPTIONS is exactly the four D-33 Tech Lead pairs; rule 5 makes a stale entry red; additions need a recorded human decision
- [Phase 40]: Corpus scan set = every .md in agent-factory/roles (listRoleDirEntries .md entries plus .md exemptions on disk), held two-sided to ROLE_COUNT + 1
- [Phase 40]: Discriminating corpus-total FAIL case grows each role 8% and loads the protocol (no per-file ceiling); one common fraction would need 13.3% on this tree
- [Phase 40]: D-07 re-baseline raised two FAIL ceilings: tech-lead 4000 to 4128 (dropped named-human value) and software-engineer 4979 to 4982; 17 fell
- [Phase 40]: Plan 40-10: role corpus is the fifth governed part of check-imperative-lexicon (69 files, ROLE_PART_COUNT 20 pinned two-sided)
- [Phase 40]: Plan 40-10: security-nfr.md Activates when reworded (D-32), adapter change recorded as RECORDED_CHANGED in adapter-byte-baseline (D-3); no lexicon addition in Phase 40
- [Phase 40]: Plan 40-10: C-28-003 restored to true on guard_sentence_form output; F-28-202 closed
- [Phase 40]: 40-11: CR-01 closed by adding twelve derived safety facts (SAFETY_RULE_FACTS) to the role-rule inventory, honoring D-30 as written rather than restoring the positional Hard-limits freeze
- [Phase 40]: 40-11: the inventory baseline is pinned to PHASE_40_START_COMMIT e8d7802 by a constant; --write-baseline derives only from git objects there and check() refuses a foreign source_commit (WR-05)
- [Phase 40]: WR-04 closed by freezing role `## Stop when` as the fourth FROZEN_SECTION_ANCHORS entry at ROLE_COUNT (19/19 live), not by moving the named-human stops back into `## Hard limits`
- [Phase 40]: IN-04: role_standin is pinned to scripts/check-role-rules.js (ROLE_STANDIN_SCRIPT) and may appear once; a substituted or duplicate key is a named refusal before any spawn
- [Phase 40]: D-30 stand-in scope unchanged: role `## Stop when` clauses join the same structuralSections arm `## Hard limits` uses; when the stand-in ends both owe disposition rows
- [Phase 40]: 40-13: the Orchestrator's lean close (In UAT -> Done) requires the named human's sign-off (checkpoint: sign_off_acceptance), a human merge and the lean DoD; the lean DoD now carries 'the PR merged by a human'
- [Phase 40]: 40-13: lean mode has one In UAT exit owner. The UAT Planner owns In UAT -> Ready to Release in enterprise mode only and leaves the lean ticket for the Orchestrator; Workflow 06 agrees
- [Phase 40]: 40-13: the effective role byte budget is the corpus-total growth harness in check-foundation-guards.test.ts (orchestrator.md about 6,061 B, uat-planner.md about 2,750 B), tighter than the ROLE_CEILINGS WARN lines; both roles now sit 3-4 B under it
- [Phase 40]: 40-15: IN-03 fixed by removing the typed section count from 176 fixture role headers, pinned by validate.test.ts; IN-01 line 302 kept byte-exact as the C-28-045 frozen anchor by decision
- [Phase 40]: WR-06: Olger accepted all 31 frozen-section changes the D-30 base move retired (reply 'accept-all, Olger', 2026-11-02); no row flagged, no open follow-up for plan 40-14
- [Phase 40]: 40-14: D33_NON_FORWARD_PAIRS holds only the two non-forward pairs of the approved D-33 table (orchestrator In UAT -> Done, qe-e2e In Review -> Ready for UAT); BOARD_MOVE_EXCEPTIONS unchanged; partition rule 4 refuses gate-skipping owned-column pairs (WR-01)
- [Phase 40]: 40-14: deriveRoleFacts keeps its lenient bare-arrow split so the baseline does not move; partition rule 6 names any arrow span that is not a column pair (IN-02)
- [Phase 40]: 40-17: the lean close follows the sign_off_acceptance dial like the enterprise move; the human merge stays outside the dial (human decision 2, 2026-11-02)
- [Phase 40]: 40-17: WR-01 property delivered by exact-sentence pins (leanCloseViolations) on orchestrator.md close and hold, with the reviewer's mutation as a permanent red case
- [Phase 40]: 40-18: rule 6 word-bounds each board column (longest first, case-insensitive) so a prose move is read only between two whole columns; ASCII-arrow spans and prose moves are WR-02 findings
- [Phase 40]: 40-18: the IN-02 'prose arrow adds no finding' pin was split; its prose half is reversed on purpose (WR-02)
- [Phase 40]: 40-19: carriesSafetyFact(text) is SAFETY_RULE_FACTS.some(r => r.holds(text)); wip-limit, claim-cap and self-sign accept the voice-model normalized spelling, fact-neutral at HEAD and at the start commit (CR-01 round 2)
- [Phase 40]: 40-19: check-role-rules compares the baseline JSON with a fresh git derivation when the objects are reachable and judges losses against git on a difference (IN-01); NOTE line when unreachable
- [Phase 40]: 40-20: named human Olger (2026-11-03) accepted all 36 Phase 40 safety-sentence disposition rows in docs/audit/29-style-dispositions/40-20.md; no CR-01 follow-ups
- [Phase 40]: 40-21: the D-30 stand-in never admits a changed role clause that carries a safety fact (carriesSafetyFact imported from check-role-rules.js, both sides, both admission points); check-role-rules.js and install/state-layout.js are now in the admission hook's decider closure, so edits to them need npm run generate:hook-manifest
- [Phase 40]: 40-22 WR-07: rule 6 arm (d) unspans single-column code spans and names two-span, ASCII/⇒/⟶ arrow and from/to board moves as one (WR-07) finding each, deduplicated against arm (c)
- [Phase 40]: 40-22 IN-05: a shallow repository FAILs the IN-01 baseline content check naming fetch-depth: 0; mirrors with no history keep the NOTE; process.env.CI is never the trigger
- [Phase 40]: 40-23 WR-08: the lean close and its hold need the named human's sign-off and the human merge at every sign_off_acceptance value (decision 4, Olger, 2026-11-03)
- [Phase 40]: 40-23 WR-09: the UAT Planner's named-human sign-off stays unconditional; uat-planner.md unchanged; the dial only shapes the lean close record (decision 2, Olger, 2026-11-03)
- [Phase 40]: 40-23 rows: Olger accepted all 16 rows of docs/audit/29-style-dispositions/40-23.md on 2026-11-03 (accept-all, Olger)
- [Phase 40]: CR-04 (human decision 1, Olger, 2026-11-03): rowMatches is side-aware and refuses a row whose non-empty after is not an added clause in the diff
- [Phase 40]: CR-03 (human decision 1): no role clause in ## Hard limits or ## Stop when reaches the D-30 stand-in; 309 owed rows in 40-24.md are pending (named human) for plan 40-25
- [Phase 40]: Olger accepted all 309 CR-03 / CR-04 rows in 40-24.md on 2026-11-03 (accept-all, Olger); no row flagged
- [Phase 40]: Gap round 3 closed: CR-03, CR-04, WR-07, WR-08, WR-09, IN-05 fixed; IN-06 and IN-07 deferred with reasons (40-REVIEW-DISPOSITION.md open: 0)
- [Phase 40]: Phase close by override (Olger, 2026-11-04, "accept CR-05 and CR-06"): the round-3 review criticals CR-05 (region-blind "kept" row match) and CR-06 (a `# ` heading ends the frozen region) accepted as D-30 stand-in residuals; verification passed 7/7 with 1 override; both stay open in deferred-items.md
- [Phase 41]: queueEntry treats ENOTDIR as nothing there, because a keeper file in claimed/ gives ENOTDIR for claimed/.gitkeep/claim.md
- [Phase 41]: claimPending turns a real failure into a refusal and removes its own claim directory; only a bad task name throws
- [Phase 41]: subtaskRefFolder counts every ref: line, so a good line beside a bad one is refused
- [Phase 41]: claimRecordFields stops a value at its own line, so an empty by: no longer reads the next line
- [Phase 41]: Workflow 04 step 15 keeps its own narrowed trigger; the used-up stop, tech-lead.md and the config paragraph keep the general wording (plan 41-02)
- [Phase 41]: claim.js takes its root as --root DIR, and refuses a root with no .grugops directory
- [Phase 41]: claim runs ensureQueueDirs before claimPending, so a refused claim can leave empty stage directories; checking first would retype the level rule
- [Phase 41]: done creates no directory until every read has passed, and a claim record whose at: is not a timestamp is exit 2
- [Phase 41]: Workflow 17 step 1 sets the pending file lines in sub-bullets with an example id, because the target text `<task>` beside the context path fails the SCTX-05 guard
- [Phase 41]: The disposition row for the Claude Code host limit carries rule RUN-04, because no human decision set that figure; it corrects a host fact from research Pitfall 10
- [Phase 41]: readQueueConfig reuses recordTextOrNull, so a FIFO, a link or a directory at the config path is refused before any open
- [Phase 41]: sweep reads the config first and refuses a symbolic link under claimed/ before anything moves
- [Phase 41]: The claimPending write-failure bug stays deferred: it needs a change to the generated region, which plan 41-05 holds unchanged
- [Phase 41]: orchestrator.md keeps a ## Reads bullet naming _role-switch-protocol.md and ends at 6,176 B, not 6,087 B: the removed responsibility 7 was the role's only reference, and the validator requires one
- [Phase 41]: The two corpus-total cases grow every role by 0.05 and let the protocol take the rest, because ROLE_CEILINGS is held and two roles now have about 6% to their per-file FAIL
- [Phase 41]: note.js reaches notes through appendNote alone, so it holds the in-script tier and no route that trusts a human:NAME stamp
- [Phase 41]: note.js has no root flag and no time flag: the store is the working directory's, the dial is trustedRepoRoot(), and the program stamps at
- [Phase 41]: The --by flag refuses the adapter prefix inline, because scripts/kit-model.ts is the one declaration of that namespace; a test drives the refusal with AGENT_ADAPTER_PREFIX
- [Phase 41]: Plan 41-08 keeps queue.claim_cap in orchestrator.md Hard limits as a retired key, because the claim-cap fact needs the token there and its baseline cannot move
- [Phase 41]: Plan 41-09: note.js ships through one RUNNABLES row and its RUNNABLES_MIRROR counterpart, and joined STATE_RUNNABLES so the existing install and uninstall cases hold it too
- [Phase 41]: Plan 41-12 ruling (human, 2026-11-05): 21 red READ-1 rows split; 9 Group A rows are proven equal to an unfaulted run in SECOND_SOURCE, 12 Group B rows stay red by name for a new gap plan
- [Phase 41]: A row exempt from READ-1 is proven in governed fixtures, because a lean fixture ends noted whichever root the ladder picks
- [Phase 41]: RUN-02 and RUN-05 are not marked complete by plan 41-12, because Group B keeps READ-1 from being met
- [Phase 41]: 41-10: the takeClaim double fault in deferred-items.md is now covered by the sweep, which reclaims a record-less directory past the TTL
- [Phase 41]: 41-10: unknown rows go last through a partition after the existing sort; a parseable at such as Wed, 01 Jan 2020 sorted after unknown, and the one comparator stands
- [Phase 41]: Plan 41-11 did not write the R-41-06 sentence that a high-severity finding under an active dial stays refused, because it is false under a lost dial; R-41-07 names the open dial loss, not accepted
- [Phase 41]: Plan 41-11 left REQUIREMENTS.md unchanged: CR-01 stays open until a named human reads the live run
- [Phase 41]: Workflow 16 step 3 says to pass the folder's bare name, because note.js exits 2 on the path a ref: line holds
- [Phase 41]: 41-13: a ladder that could not finish names no root: an undeterminable home, a deleted working directory and a failed read each refuse rather than answer the kit
- [Phase 41]: 41-13: a named root ends the search only when it carries a configuration or is not a directory; otherwise the walk answers, unless it lands on the kit's own root
- [Phase 41]: 41-13: R-31-15-03 stays open on purpose: a name carrying its own lean configuration still chooses that dial, and plan 41-14 states it
- [Phase 41]: Plan 41-14: the root-refusal stop in Workflow 16 carries no checkpoint tag, because the program refuses at every dial value and no checkpoint can lower it
- [Phase 41]: Plan 41-14: equality of a role name has one definition, canonicalRoleName, which isHighSeverityRole and note.js --by both ask
- [Phase 41]: D-37: option narrow, by Olger, on 2026-11-05: admit() refuses a green verdict or a gated finding as a supersedes target, and a target that names no note is admitted
- [Phase 41]: 41-16: Olger's reply at the Task 1 check on 2026-11-06, verbatim: `flag 1: add the R-41-09 sentence; accept 2 3, Olger`. Row 1 of 41-16.md is recorded as flagged and not accepted, rows 2 and 3 as accepted, and the added sentence's row stays pending a read against the diff.
- [Phase 41]: 41-16: R-41-09 says D-37 does not speak of a dial raised after a retirement, so no human has accepted that case, and a named human still owes the read of the entry.
- [Phase 41]: 41-17: the root ladder refuses a walk that inspected nothing (WALK_STARTED_ABOVE_HOME, thrown before the tail of trustedRepoRoot); admit() is byte-identical
- [Phase 41]: 41-17: the walk is not widened past D-38; a walk that starts below the bound still reads the lean dial, recorded as R-41-07's fourth limit and T-41-74, which no human has accepted
- [Phase 41]: 41-18: admit() refuses a supersedes target in the store that cannot be read, at every dial, through one walk; D-37 stands (D-39)
- [Phase 41]: 41-18: ninth re-base of the admit() freeze on Olger's reply recorded as D-39; a renamed unreadable note file reads as no note, recorded in R-41-09 and T-41-81 as not accepted
- [Phase 41]: 41-19: claim refuses a pending subtask whose ref: line done would refuse, before takeClaim; a vanished pending file is left to the later refusal so a lost race still reads lost (D-08)
- [Phase 41]: 41-19: sweep keeps a stale claim whose pending/<task>.md exists (kept) and names each claimed/ entry it cannot judge (left); both print after the change lines, exit 0 stays
- [Phase 41]: 41-20: emitVerdict refuses a second live green verdict for one per-run id by throwing (CLI exit 1), reading the store with isLiveGreenVerdict; S4 now says run the gate again (tenth admit() re-base, D-42)
- [Phase 41]: 41-20: emitVerdict's refusal names 'all evidence', not 'artifact-ref', so the census proof that emitVerdict never names that kind still holds
- [Phase 41]: 41-20: index.md banner names no program: Rendered by the note writer from the notes/ folder
- [Phase 41]: note.js exits 1 only on the authority's NoteRefusal class; an unnamed root, an unrecordable admission, a failed publish and an occupied destination are exit 2 (WR-09, D-42)
- [Phase 41]: note.js refuses any symbolic link at .grugops/audit or its ledger file, including one that resolves inside the repository (WR-10, D-42)
- [Phase 41]: The root refusal names the governance root ladder and the paths a human repairs (IN-15, D-42)
- [Phase 41]: ledger-present moved from PROOF_MODES to MODES in note-read-sites so the ledger's stat and realpath pairs are judged by THE RULE (41-21)
- [Phase 41]: 41-22: note.js read reads notes/ through the one embedded walk (readRawNotesWithSkips, recordFromParsed, currentState) and exits 2 with nothing on stdout when any file there cannot be read
- [Phase 41]: 41-22: in note-read-sites the ladder's rung rows run on EVERY_ADD (every mode but read), because read asks no governance root; row count unchanged
- [Phase 41]: 41-22: Workflow 16 step 1 split to meet WP-02/WP-05; 'was not read in full' replaces 'could not be read'
- [Phase 41]: 41-23: Task 2 reply `advise, Olger` (2026-11-12): on a host a green gate run records an observation that no verdict stands behind it and publishes READY_FOR_HUMAN_REVIEW with the line `no gate stamp on this host: no verdict stands behind this result`; elsewhere the fail-closed rule holds
- [Phase 41]: 41-23: Workflows 05, 16 and 17 say a host repository has no gate stamp (R-41-10, D-41); Workflow 16 names the high-severity route under an active dial, and R-41-11 (D-42) records its limit as not accepted
- [Phase 41]: 41-24: WR-15 states R-41-09's open routes in CHANGELOG.md and Workflow 16; the renamed-file route stays open and unaccepted (D-43)
- [Phase 41]: 41-24: the 22 gap rows of 41-REVIEW-DISPOSITION.md read fixed with their plans, open: 0; full suite fails exactly the 21 baseline names (D-42)
- [Phase 41]: 41-26: WR-18 scopes propose_note and the hook to a Claude Code plugin install and names a standalone Claude Code install as having no hook; R-41-11 acceptance cells unchanged
- [Phase 41]: 41-26: WR-19 session start stops on kept/left lines first and never re-spawns such a task; claim refusal stays deferred as code
- [Phase 41]: 41-26: IN-19 and IN-20 defer the deliverable and stamp-route condition to Workflow 16 steps 3 and 4 (D-44)
- [Phase 41]: Plan 41-28: Workflow 06, the recipe and the CHANGELOG state that a plugin install binds the witness's name only for a finding sent through propose_note that the human_admission dial gates, and that the default off binds nothing (CR-01, 41-UAT test 10)
- [Phase 41]: Plan 41-28: the route scan reads six files and refuses four shapes (R1-R4); factory.config.md line 238 is reported to a named human, not exempted or edited (WR-02)
- [Phase 41]: 41-29: WR-01 fixed with the review's first suggested sentence word for word (test-11 ruling, Olger, 2026-11-13); the pointer rewording option is not taken
- [Phase 41]: 41-29: 'nothing binds it either' in Workflow 06 line 37 keeps its wording; the two-'it' pronoun question goes to a named human in the 41-29.md row
- [Phase 41]: 41-29: 41-28.md is not edited although two CHANGELOG line cells now read one short; Olger accepted those rows in test 12 and the gate reads no CHANGELOG line
- [Phase 41]: UAT close 2026-11-14/15: an acceptance written on a named human's behalf needs a typed name (T-41-108); Olger confirmed tests 12-15 by typed name, and a later reply without one is asked for again
- [Phase 41]: The five other hosts' live run (RUN-04, R-41-05) and the Windows run of note.js are deferred to the milestone UAT; RUN-04 is proven for the text only
- [Phase 41]: The full suite needs more than the gate's 600 s default here (about 11,760 tests); run it with a longer bound and compare failures by name against 41-VALIDATION.md § Known baseline reds
- [Phase 42]: 42-01: SKILL-02 record proposes ui-ux-pro-max (sub-skill) and frontend-design for designer/frontend-ui, and superpowers systematic-debugging and verification-before-completion for software-engineer; nothing recommended until 42-04 ratifies by typed name
- [Phase 42]: 42-01: superpowers test-driven-development fails planning authority (overrides WF04 quality.tdd dial); receiving-code-review fails network (gh api reply)
- [Phase 42]: 42-02: the doctor's declared-skills line is labelled advisory (uncounted), never WARN; a found skill prints an uncounted ok line
- [Phase 42]: 42-02: doctor() calls homedir() once for the user's skill folders and passes it to doctorDeclaredSkills; it is a named WR24_EXEMPT row (doctor :: homedir()), never a kit-home read; human to confirm the classification
- [Phase 42]: 42-03: skills precedence stated once in AGENTS.md (technique, never process); protocol step 2 limits skills to the host's list, fallback at once, no disk search
- [Phase 42]: 42-08: env variables that only move where a host keeps skills are read by name in install.ts hostSkillEnv and classed host location in the D-38 env census, pinned to CLAUDE_CODE_PLUGIN_CACHE_DIR plus the HOST_SKILL_DIRS userOverrides names
- [Phase 42]: 42-08: any plugin lookup the doctor cannot finish (Claude Code record, Antigravity CLI plugin folder) prints not checked with the reason; found wins first, so one refused plugin never hides a skill found elsewhere
- [Phase 42]: 42-04 ratify-none (accepted by Olger, 2026-11-16): all four proposed third-party skills declined; grugops recommends no third-party skill
- [Phase 42]: 42-04 Task 2: no skill ratified, no kit change (no Skill grant, role ceilings unchanged)
- [Phase 42]: SKILL-01, SKILL-03, SKILL-04 amended to Olger's words (42-04, 2026-11-16); 42-06 and 42-07 need re-planning for an empty recommended set
- [Phase 42]: Same reply: 42-02 A, 42-02 B, 42-08 C accepted; 42.1 grugops-native skills not now
- [Phase 42]: 42-05: --check's Claude Code version probe compares three BigInt components against CLAUDE_CODE_LEVEL_FLOOR (2.1.293); any unreadable result, including other spawn errors and signals, prints 'not checked' with the reason
- [Phase 42]: 42-05: the MSG-1 census classes 'is below v' as not a line reference (a version comparison)
- [Phase 42]: 42-06: Design-system files in the user's repo are user artifacts: designer.md and frontend-ui.md Hard limits say never write them; Workflow 14 step 1 says the files win over the Designer's notes and each conflict is recorded for the human. Both roles fit under WARN ceilings (2,749 B and 3,082 B); ROLE_CEILINGS unchanged.
- [Phase 42]: 42-06: The Skills contract is pinned in scripts/skills-kit-text.test.ts (SKILLS_TABLE_HEADER, SKILLS_RECORD_FRAGMENTS, skillsSectionFindings) on example-skill fixture roles; every shipped role has a ## Skills section exactly when it declares a skill, and none does.
- [Phase 42]: docs/skills.md joins both claim gates as a named skills part before it exists; SKILLS_DOC is declared once in check-public-docs-vocabulary.ts
- [Phase 42]: Scan pins moved to the values each gate reported: PUBLIC_DOCS_SCAN_COUNT 12, BANNED_CLAIM_SCAN_COUNT 129
- [Phase 42]: The docs/skills.md host table is rendered by renderHostRow from HOST_SKILL_DIRS and pinned row by row; its recommended set is pinned both ways to readRoleSkills
- [Phase 43]: D-25 retired claim status: row and id stay, text and anchor checked absent from the named file; refused on safety rows, on a missing file, and without a backticked 7-40 hex commit in the mechanism
- [Phase 43]: The retired obligations exemption lives in check-claim-anchors beside dropped; readRegistry only admits the value
- [Phase 43]: 43-02: shippedDocs (install/kit-source.ts) is the one declaration of the shipped user docs; it returns null, never a partial list, on any read failure or past MAX_WALK_ENTRIES
- [Phase 43]: 43-02: every shipped page under docs/ joins both claim gates by existing; each plan that writes or deletes one moves PUBLIC_DOCS_SCAN_COUNT and BANNED_CLAIM_SCAN_COUNT off the gates' refusals, and the test mirrors need no edit
- [Phase 43]: 43-03: CI runs story-docs as node scripts/check-story-docs.js (the gate-module spelling CI reachability derives from); npm run check:story-docs is the local alias
- [Phase 43]: 43-03: install/README.md Reduced tier says parallel scheduling is available with the same GAP-D1 open gap, no longer that it is used
- [Phase 43]: 43-04: docs/catalog/ is deleted, not left as a pointer (D-16a); the reference index docs/reference/README.md replaces it
- [Phase 43]: 43-04: the reference-tree gate (freshness:catalog) honours CHECK_ROOT so planted cases run in a hermetic mirror
- [Phase 43]: 43-04: the index paragraph names role and workflow files only until plan 43-05 adds skill pages (no fabrication)
- [Phase 43]: 43-06: the shipped docs land beside the kit as kit entries (KIT_ENTRY_PATHS = agent-factory + SHIPPED_DOCS_ROOTS), staged page by page from shippedDocs; the overlap guard covers every kit entry
- [Phase 43]: Example 03 scores ABC-001 F3 = 1 (a new HTTP route is a public interface), so sum 2 maps to mid by rubric rule 4
- [Phase 43]: Worked examples follow host-repo rules: work pointers as observation notes, QE pass as a claim at UNKNOWN - verify, READY_FOR_HUMAN_REVIEW with the no-gate-stamp line
- [Phase 43]: Example 02 board rows moved to the (owner, since) shape; board-corpus.ts provenance for live-ex02-001..003 is for 43-12
- [Phase 43]: 43-08: example 05 states the deploy gate in three tiers (git host hard floor, ask-rule speed bump, prose) with no unqualified always; the host check cannot see prod, so the release record says only the named human's confirmation protects the deploy
- [Phase 43]: 43-08: example 05's board row moved to the (owner, since) shape, so board-corpus.ts live-ex05-001 is no longer verbatim; plan 43-12 updates its provenance
- [Phase 43]: 43-05: skill pages derive every invocation spelling from HOST_TOOLS and plugin.json; the Claude Code standalone command is the twin whose description equals the plugin skill's; sequential hosts reach non-dispatcher skills through the dispatcher
- [Phase 43]: 43-05: roles reached are exact role display names in '- <Display Name> — ' Agents involved bullets plus role files the skill body names; non-name bullets are skipped, unknown workflow or role paths are refused
- [Phase 43]: 43-15: docs/ and examples/ needed no install.ts change; the arms from 43-06 are generic, proven by new cases and five install.js mutations
- [Phase 43]: 43-15: an installer from before 43-06 reads a kit-home record naming docs/examples as malformed, keeps agent-factory/ as an unrecorded backup and exits 3 (measured); install/README.md says so
- [Phase 43]: 43-09: claim rows about merge, deploy or production steps are stated as the kit text's instruction or at the checkpoint default and point to GUARANTEES.md, so they stay architecture rows with no depends_on
- [Phase 43]: 43-09: moving a registered claim out of agent-factory/README.md owes LANG-03 disposition rows in docs/audit/29-style-dispositions/ (check-diff-disposition watches the kit README)
- [Phase 43]: 43-14: role pages append the not-live mark only when launchLiveNote is null (launchInvoke already carries the note); the generator refuses when zeroConfigAssignments refuses, so no levels row shows a guessed model
- [Phase 43]: 43-10: docs/usage.md holds two per-host tables, so check-uat-oracles reads only a table whose header names a dispatch column, and START-1/LIVE-3 read one table at a time
- [Phase 43]: 43-10: each job's human step on docs/usage.md (C-28-062..068) is an architecture row stated as the workflow's instruction or at its checkpoint default, the release row pointing to docs/GUARANTEES.md
- [Phase 43]: 43-11: README.md is the short front door (art, tagline H1 C-28-069, story C-28-070, host-neutral quickstart, how-it-works bullets, where next); C-28-002, C-28-003 and C-28-008 are retired at 863c81b1 / 65ec4751
- [Phase 43]: 43-11: C-28-001 moved byte for byte to docs/concepts.md; docs/concepts.md is now a safety-claim home in the watched corpus and README.md left it
- [Phase 43]: 43-11: check-story-docs check 4 holds the README tagline; docs/README.md is the docs index; next free claim id C-28-071
- [Phase 43]: 43-12: board-corpus example rows keep transcribed text and cite commit 161bf23d instead of re-syncing to the v3 rows
- [Phase 43]: 43-12: anchored overstatements in safety rows (C-28-001, C-28-023) and the human-kept C-28-033 clause go to the 43-13 UAT as UNKNOWN - verify, not reworded by an executor
- [Phase 43]: 43-12: two moved docs/usage.md absolutes registered as C-28-073 and C-28-074; next free claim id C-28-075
- [Phase 43]: 43-13: Phase 39 UAT tests 10 and 14 accepted by Olger (option A each; test 14 route reworded to tools/grugops/note.js); name added at his instruction, not typed
- [Phase 43]: 43-13: reader-review findings F-07, F-09, F-10, F-12 become follow-ups; F-08 kept; F-11 deferred to a fresh reader
- [Phase 43.1]: 43.1-01: the GAP-D1 flip gate left the CI gate block by D-01; CI_EXEMPT records scripts/check-flip-manifest.js and its test still spawns the module
- [Phase 43.1]: 43.1-02: the skip-integrity checker installs as tools/grugops/skip-integrity.js (D66, Claude's discretion); install and --migrate remove a stale kit-false runnable record under tools/grugops/ only while owns answers owned (D-02); edited, linked-through and unrecorded copies are left and named
- [Phase 43.1]: 43.1-02: the typeless-host premise is asserted only for state-check.js and claim.js; Node 22 loses MODULE_TYPELESS_PACKAGE_JSON on a synchronous process.exit() during module evaluation
- [Phase 43.1]: 43.1-03: IN-03 fixed in the generator: one AGENT_BULLET matcher reads '- <Name> — ' or '- The <Name>: '; Workflow 17 not edited
- [Phase 43.1]: 43.1-03: F-12/D-05: roles no workflow names read the derived 'none' Workflows cell; the Orchestrator's sequential-host rows say the session itself acts as the Orchestrator
- [Phase 43.1]: 43.1-04: check:story-docs check 1 refuses a removed grug-<name> agent word in CLAUDE.md through a sibling finder (grugAgentFindings) beside the /grug command finder
- [Phase 43.1]: 43.1-05: the production deployment environment is stated as the hard floor only when the deploy credentials live solely in its secrets, in the floor model, GUARANTEES, WF12, install/README.md §5, factory.config.md, _commit-convention.md and adapters.md
- [Phase 43.1]: 43.1-05: the §5 production checklist's sixth item is mirrored as ENVIRONMENT_FLOOR row credentials_in_environment in host-protection (by-design unknown, 33.1 D-31); --json floor.environment now has 6 entries
- [Phase 43.1]: 43.1-05: adapters.md's dispatch paragraph matches its table: Claude Code coordinator spawns role agents in Full and Reduced tiers; non-spawning CLIs and the Degraded tier use the sequential role-load (D692)
- [Phase 43.1]: D739: the kit-home overlap refusal compares device and inode of the real spelling's existing part plus the missing names, beside the real-path string test; either refuses (plan 43.1-06)
- [Phase 43.1]: D739: a node list in which an existing node reports its parent's dev:ino is degenerate and takes no part in the identity test; the string test decides alone (plan 43.1-06)
- [Phase 43.1]: 43.1-07: C-28-018's registered block extended to AGENTS.md line 106 (the Enforcement bullet) so the D-04 change is anchored; status stays overstated/accepted
- [Phase 43.1]: 43.1-07: GUARANTEES pointer is one line, two sentences: which claims hold in the grugops source checkout at its default settings, and that a user's own floors are set in .grugops/factory.config.json; no command named as reporting them
- [Phase 43.1]: 43.1-08: docs/skills.md (C-28-075..086) and a bounded install/README.md set (C-28-087..090) joined the claim registry; no new safety row; the 5 opening sentence stays unregistered
- [Phase 43.1]: 43.1-09: a deferred heading entry is resolved only by a status line whose whole value is resolved; commits go in a separate Resolved by bullet
- [Phase 43.1]: 43.1-09: the 12 P1 items are resolved in their sources, the triage and the JSONL; audit-open lists 756 (768 minus the 12), D5 open; C-28-076 stays an open human decision
- [Phase 43.1]: WR-04 closed at source (43.1-10): the production environment is the deploy hard floor only when a stored deploy secret lives only in its secrets and an OIDC trust policy accepts only tokens whose subject names it
- [Phase 43.1]: 43.1-10: install/README.md §5 also names GitHub's immutable OIDC subject format (repos created, renamed or transferred after 2026-07-15, or opted in), read 2026-11-20; checklist row C keeps the older-format example as decided
- [Phase 43.1]: 43.1-11: WR-04 carried to every public page and workflow that restates the deploy hard floor; the condition names a stored deploy secret and an OIDC trust policy
- [Phase 43.1]: 43.1-11: In Workflows 05 and 12 the condition is split into short sentences to meet WP-02/WP-03; the three phrases stay whole on one line
- [Phase 43.1]: 43.1-11: C-28-059 (measured against Workflow 05 step 3) re-measured as the same-commit registry companion check:diff-disposition requires
- [Phase 43.1]: 43.1-12: the install guide documents stale-runnable removal but not as 'the only file install deletes' (install also unlinks its own symlink adapters, prunes unchanged backups and removes staging files)
- [Phase 43.1]: 43.1-12: WINDOWS.md rows 335 and 336 record that the CI logs contradict the UAT note: the no-type-field case was red on windows before 43.1 under its earlier title, and the cell() case was red on windows in both runs
- [Phase 43.1]: 43.1-13: the immutable environment subject repo:<owner>@<owner-id>/<repo>@<repo-id>:environment:<name> is written in install/README.md as composed from two GitHub statements, because GitHub's OIDC page (read 2026-11-20) prints no immutable example with :environment:
- [Phase 43.1]: 43.1-13: the production checklist gains deploys_through_environment between required_reviewer and credentials_in_environment; --json floor.environment has seven strings
- [Phase 43.1]: 43.1-14: all six re-measured registry rows keep their status (C-28-018 stays overstated/accepted under F-28-205; the others stay true), so generate:guarantees left docs/GUARANTEES.md byte-identical
- [Phase 43.1]: 43.1-14: C-28-059's mechanism still quotes Workflow 05 step 3's older OIDC phrase; Workflow 05 and C-28-059 are plan 43.1-15's scope
- [Phase 43.1]: 43.1-15: IN-09 is fixed in the docs; the README and CHANGELOG say a --migrate that has a layout to move continues into the install run and one on a two-root target whose planning state is not pre-v3 stops before it, without claiming 'only' (a --migrate on a target with no marker also falls through and removes nothing)
- [Phase 43.1]: 43.1-15: C-28-059 re-measured for Workflow 05 step 3 although check:diff-disposition named no companion
- [Phase 43.1]: 43.1-16: IN-12 wording is 'the deploying repository' in the floor model and the guarantees page; pages addressing the reader's own repository keep 'this repository'
- [Phase 43.1]: 43.1-16: Workflow 05 step 3 reuses Workflow 12's job sentence verbatim (IN-11); no split needed
- [Phase 43.1]: 43.1-17: IN-14 docs name two --migrate stop cases read from install.ts (pre-check refusal :8911, already-migrated arm :8948/:8995); every other --migrate reaches retireStaleRunnables() at :10461, including a target with no install marker
- [Phase 43.1]: 43.1-17: WR-10, IN-11, IN-12, IN-13, IN-14 recorded fixed with commits in 43.1-REVIEW-DISPOSITION.md (open: 0); no acceptance by anyone written
- [Phase 44]: 44-01: upstream.js check uses Option A exit (any UNKNOWN - verify is exit 2), to be confirmed at UAT in 44-08
- [Phase 44]: 44-01: listed manifest paths are checked with one ls-tree over the listed paths as literal pathspecs, bounded by the manifest
- [Phase 44]: 44-01: upstream.js is the one named RUNNABLE_SET member not yet installed; plan 44-03 must empty NOT_YET_INSTALLED in generate-runnable-embeds.test.ts when it adds the installer row
- [Phase 44]: 44-02: the upstream authority needed no fix; 167 unit cases pin its grammars and decisions, so no embed was regenerated
- [Phase 44]: 44-02: BR-3 joined the AUTH-1 agreement corpus (18 to 19) so the BR reserved prefix is exercised; the ticket answer is unchanged
- [Phase 44]: 44-03: the D-20 proof searches every file in the target and the scratch HOME for the declared source path, with the declaration as the positive control
- [Phase 44]: 44-03: upstream.js is installed to tools/grugops/upstream.js and joins the update-together list in install/README.md, because state-check checks its build stamp
- [Phase 44]: 44-04: the validator's upstream arm adds no rule of its own; it relabels parseUpstreamConfig findings and applies sourcePathFindings against the canonical base (the root that holds .grugops/) only once the declaration is otherwise well formed, as the runnable does
- [Phase 44]: Plan 44-05: upstream.js needed no fix; every check state and every git steering route is pinned by an integration case, each shown able to fail by a mutation probe of the committed .js
- [Phase 44]: Plan 44-05: a fixture declared value (entry_blob) must be read before a replace ref is added, because fixture git honors replace refs
- [Phase 44]: 44-06: read skips check's listed-path sweep and mode-checks only the path it prints, so a listed symlink or submodule is an exit-1 refused line
- [Phase 44]: 44-06: a listed file that is not valid UTF-8 is refused by name at exit 1, never printed with replacement characters
- [Phase 44]: 44-07: all six Workflow 20 stop bullets stay untagged; a pin move stays a prose rule, so WORKFLOW_STOP_BULLET_COUNT moved 49 -> 55 with no roster or site-count change
- [Phase 44]: 44-07: a new watched workflow owes a docs/audit/29-style-dispositions/<plan>.md file with one added row per derived clause; plan 44-08 owes one for its Workflow 17 and Orchestrator edits
- [Phase 44]: Workflow 17 session-start step 4 runs upstream.js check and reports subtasks on a blob-mismatch or UNKNOWN - verify source as BLOCKED (Workflow 20); refill is step 5
- [Phase 44]: AGENTS.md names upstream sources as a read-only third root, reached only through tools/grugops/upstream.js, in a paragraph outside the C-28-015 and C-28-016 anchors
- [Phase 44]: 44-09: manifest Path and config entry use an ASCII allowlist (segments of 1-128 of A-Z a-z 0-9 . _ -, first char letter/digit/_, 512 chars max), so a path cannot forge the fence blob token (CR-01)
- [Phase 44]: 44-09: D-17 BEGIN/END text kept byte for byte; fenceLines throws a fixed value-silent message for any out-of-grammar argument
- [Phase 44]: 44-10: parseManifest never quotes a cell; a bad ID, Status, Path or Superseded by cell is named by its column and line with a fixed reason (CR-02, D-13)
- [Phase 44]: 44-10: a superseded row's successor must match the upstream ID grammar (D-11)
- [Phase 44]: 44-10: check and read name a listed file as 'the file listed for <ID>' (check adds manifest line and column 3) and --manifest as 'the entry manifest'; a listed path appears only inside the fence
- [Phase 44]: 44-11: upstream.js check reports each RUNNABLE_SET sibling whose stamp differs, is missing or appears more than once as a stdout runnable-version-skew line after the source lines; the exit code stays the pin decision (D-13) and read never prints it (WR-03, TRC-02)
- [Phase 44]: 44-11: an unreadable sibling's skew reason carries only the errno code (plus a fixed phrase for a dangling link), never a filesystem path
- [Phase 44]: 44-12: the partial-clone guard (config read, version read, refusal) runs before the ^{commit} peel, so no object read precedes it (WR-01, T-44-11)
- [Phase 44]: 44-12: one config --get-regexp reads remote.<name>.promisor and extensions.partialclone; any extensions.partialclone line is partial, a promisor set to false/no/off/0 is not
- [Phase 44]: 44-12: gitComplaint replaces each argument after the failing call's first -- with <listed path>, one pass, longest first; the T-44-38 residual is accepted
- [Phase 44]: A BLOCKED reason for an untrusted upstream source is the fixed template `upstream <source>: <cause>` (cause blob-mismatch or UNKNOWN - verify); no reader-printed text enters board state (CR-02, D-14, D-17)
- [Phase 44]: Workflow 20 step 2 states the reader guarantee as in the upstream.ts header: no manifest or listed-file text outside the fence except a grammar-checked ID
- [Phase 44]: 44-14: the upstream contract quotes each reason the reader prints, copied from the committed code and paired in the SUMMARY; the D-17 BEGIN and END text is unchanged
- [Phase 44]: 44-14: the contract states the first-violation order as the code applies it (cell checks row by row in column order, then the successor-listed and chain checks) and names the <listed path> redaction's limit
- [Phase 44]: 44-14: nyquist_compliant set true from the named passing filters; the validate.test.ts ticket-frontmatter census failure (4 tests, outside those filters, no scripts/ change in 44-14) is logged open in deferred-items.md
- [Phase 45]: Build-request records are lstat'ed before reading; any non-regular entry is refused not-a-regular-file (T-45-02)
- [Phase 45]: scripts/upstream-git.ts is the one git launcher; upstreamGitAnswers takes the repository root as its first parameter (D-02)
- [Phase 45]: runnable-ref/upstream.ts is exempted in NOT_A_SECOND_AUTHORITY (count 11): its generated region carries BUILD_REQUEST_KEYS status beside manifest column reasons
- [Phase 45]: The Workflow 20 floor-conflict stop is untagged (no dial lowers a floor); WORKFLOW_STOP_BULLET_COUNT 55 -> 56
- [Phase 45]: Only the Architect writes an Accepted (upstream) ADR; the Greenfield Mapper records only which source and pin gave each stack item
- [Phase 45]: check-foundation-guards corpus-total fixture ROLE_GROWTH 0.05 -> 0.04 after the five Workflow 20 pointer lines
- [Phase 45]: Build-request History forms (45-03 checkpoint, option-a, chosen by the human 2026-11-26): `- YYYY-MM-DD: open, by BA/PM` | `edited, by BA/PM: <what>` | `carried, by human:<name>` | `answered, by human:<name>, pin <commit>[, not-descendant]` | `withdrawn, by BA/PM: <reason>` (from open) or `withdrawn, by human:<name>: <reason>` (from carried); `<name>` per HUMAN_STAMP_RE; `- (recommended) ` marker; `none` in Upstream IDs; open to answered refused
- [Phase 45]: 45-03: a second carried entry is a re-send and clears changed-since-carried; only BA/PM opens and edits; a carried request is withdrawn only by a human stamp
- [Phase 45]: 45-04: build-request budget is per file, 8 KiB (BUDGETS.buildRequestBytes), research assumption A5; confirm at 45-10 UAT
- [Phase 45]: 45-04: validator and state-check parse every build-request record with the one grammar; misnamed records refused unopened, non-regular records stay the budget's finding
- [Phase 45]: 45-05: install --migrate on an installed v3 repository does not seed the build-request folder (its already-migrated arm exits before the install run); the next plain install adds it, and an absent folder is no finding. Open for the 45-10 UAT: whether --migrate should seed
- [Phase 45]: 45-06: only refs starting with upstream: are citations; other note refs are ignored by upstreamCitationFindings
- [Phase 45]: 45-06: a malformed ## Upstream statement is an error on every ticket; a missing statement is a warning only for a ticket not Done while every note was read
- [Phase 45]: 45-06: UNKNOWN citation lines name no ticket, are counted per (source, commit, reason) and follow the ticket findings
- [Phase 45]: 45-06: a commit outside UPSTREAM_OBJECT_ID_RE or of another length than the pin is refused before git runs and is never quoted
- [Phase 45]: 45-07: requests reads the config at the start of every run, as check does; an invalid declaration stops it with exit 2
- [Phase 45]: 45-07: a request whose source is not declared (every request when no config exists) prints UNKNOWN - verify, so requests exits 2
- [Phase 45]: 45-07: only a carried request whose raising pin differs from the declared pin asks git; git answers are cached per (source, commit) for the run
- [Phase 45]: 45-07: frontmatter.ts sits before upstream-model.ts in the upstream.ts embed row
- [Phase 45]: 45-08: an unread upstream source or note is a third report list (UNKNOWN - verify): never counted, never promoted by --strict, and it replaces ALL CHECKS PASSED with the NO ERRORS count (D-03)
- [Phase 45]: 45-08: checkCitations reads notes through context-io (entryPresence, readTaskNoteRecords), not the validator's READ-1 primitives, whose every site must fail as a named ERROR
- [Phase 45]: 45-08: research A2 and A4 are recorded, reversible choices for the 45-10 UAT (any current note naming the ticket counts; warning/error/unknown split by Done)
- [Phase 45]: 45-09: build-request forms live in agent-factory/contracts/build-request.md and the procedure in Workflow 20 (the Phase 44 split); no checkpoint ID for a pin move
- [Phase 45]: 45-09: install/fixtures/v3.0-blocked-board/ excluded by name from the banned-claim scan, as pre-v3-chess is (0 occurrences measured over 16 files)
- [Phase 45]: 45-10: both new Workflow 20 stop bullets are untagged (no dial lets an agent stand in for a named human; a refused file is a real error); WORKFLOW_STOP_BULLET_COUNT 56 -> 58
- [Phase 45]: 45-10: upstream.escalation_days is documented in its own table beside the per-source table; the zero-config sentence states what upstream.js requests does with no upstream key
- [Phase 45]: 45-10: the Pitfall 8 validator cross-check stays not adopted; Workflow 20's Done condition names the residual check
- [Phase 45]: 45-11: upstream.escalation_days enters Workflow 09 as its own Inputs bullet, because the config-file bullet's first clause matches a claim-registry anchor clause
- [Phase 45]: 45-11: Workflow 09 step 9 lists a ticket waiting on a build request under blocked with its request named, and reports the other requests lines per Workflow 20
- [Phase 45]: 45-11: the escalate_stale_blocker pointer sentence moved no checkpoint count or record; WORKFLOW_STOP_BULLET_COUNT stays 58
- [Phase 45]: 45-12: From open, BA/PM or a human:<name> stamp may withdraw a build request; from carried, only human:<name> (UAT decision 1, refines D-06, closes G-45-9)
- [Phase 45]: 45-12: The grammar does not decide which open requests need a named human; Workflow 20 carries that rule in prose (plan 45-13)
- [Phase 45]: Plan 45-14: orchestrator.md gets a Workflow 20 pointer on its upstream config read instead of a floor-conflict Stop when entry (6,170 B -> 6,184 B; WARN 6,195, FAIL 6,546); the stop sequence lives once in Workflow 20 (plan 45-13)
- [Phase 45]: 45-13: A deviation or floor-conflict ticket carries a human-stop bullet that names no request; BA/PM writes it at filing, the Orchestrator names the kind and confirms it, and only a named human's word removes it
- [Phase 45]: 45-13: No role file's Board moves changed; the Architect only records the observation, BA/PM writes both Blocked bullets, the Orchestrator hands off, confirms and stops. Residual T-45-47 (bullet omitted and unconfirmed) accepted under human decision 3
- [Phase 45]: 45-13: Human UAT decision 2 supersedes the floor list in D-17, REQUIREMENTS ARCH-02 and ROADMAP Phase 45 success criterion 5; Workflow 20 points at the canonical floors (SAFETY_FLOORS) and names the §14, security and NFR gates; planning texts left for the human to amend
- [Phase 45]: 45-13: Review finding WR-03 fixed by 9ba0b91e: a ticket leaves Blocked only when no other ## Blocked bullet remains (Workflow 20 step 12 and Board moves)
- [Phase 45]: 45-15: the Greenfield Mapper reports a bootstrap floor conflict and keeps working; no role edit, the Architect records the observation on the Orchestrator's routing
- [Phase 45]: 45-15: the bootstrap floor stop sits after BA/PM files at Workflow 00 step 6, before step 7; WORKFLOW_STOP_BULLET_COUNT 58 -> 59 (untagged); WR-06 fixed, WR-04/WR-08/WR-09 stay open
- [Phase 45]: Plan 45-16: Workflow 20 step 13 reserves a request to a named human when a ticket in its ## Blocks holds a human-stop bullet, whatever ## Question says; step 3 marks a merged request; the contract forbids an edit removing either mark. No program check (T-45-54 accepted). WR-07 fixed by cd31ae5d.
- [Phase 45]: UAT 2026-11-27: WR-10 and WR-04 accepted as residuals (fix text kept as a pending todo); AR-05 accepted by Olger with a typed name; D-17, ARCH-02 and ROADMAP criterion 5 amended to the canonical floors; test 5 (Windows graft check) deferred with Windows support
- [Phase 46]: 46-01: Only package.json and the lockfile root move to 3.1.0-rc.0; kit version texts stay 3.0.0 until 46-09 moves all to 3.1.0-rc.1
- [Phase 46]: 46-01: grugops@3.1.0-rc.0 published by hand by Olger; npm set latest as well as next to 3.1.0-rc.0 (Pitfall 17 observed), so an unpinned npx grugops fetches a non-installable rc until a human moves latest
- [Phase 46]: 46-01: a permanent public 0.0.0-stage version exists although plain npm publish was used (cause UNKNOWN - verify); deprecating it is a human decision for a later plan
- [Phase 46]: 46-02 Task 1: option-a (Olger, 2026-11-28) — repository detection is a walk-up giving git's answer; any folder inside a work tree is a valid named target; --update is not refused from the home folder
- [Phase 46]: 46-02: install and --migrate refuse a target outside every git work tree (exit 1, before any write); every mode but --update refuses the home directory; uninstall defaults to the git top level, else the current folder
- [Phase 46]: 46-03: installer test fixtures run inside a repository by marking each file's scratch root with makeRepoMarker (or one REPO_SCRATCH root for mkTmp-style files); no opt-out from the D-14 refusal
- [Phase 46]: 46-03: scripts/coordinator-resolution-precheck writes the three-entry repository marker into its scratch target with node:fs (not git init: hard rule 1 allows two child processes)
- [Phase 46]: 46-04: the npm bin install/grugops.ts has one static import (./node-floor.js) and loads everything else by await import(); installer-fs-census allows exactly those loads through a two-sided DYNAMIC_IMPORT_SITES table
- [Phase 46]: 46-04: the npx marker is the env var GRUGOPS_NPX_VERSION (install/npx-marker.ts); the launcher always overrides it and GRUGOPS_SRC; install.js/uninstall.js read it from plan 46-05
- [Phase 46]: 46-04: uninstall.js accepts --dry-run (DRY_RUN=1 as an argument), so npx grugops@<v> uninstall --dry-run works in PowerShell
- [Phase 46]: 46-05: the npx marker is cross-checked against <GRUGOPS_SRC>/package.json (name grugops, version equal), not agent-factory/VERSION
- [Phase 46]: 46-05: a printed npx install command always states INSTALL_MODE=copy and drops GRUGOPS_SRC (the launcher sets it); GRUGOPS_HOME stays on every command
- [Phase 46]: 46-05: an npx install records source npm:grugops@<v> between installMode and target; a checkout install writes no source key; installMarkerProblems refuses a non-string source
- [Phase 46]: 46-05: the env census resolves process.env[NPX_VERSION_ENV] through ENV_NAME_CONSTANTS and classes it npx marker
- [Phase 46]: 46-05: symlink mode under npx is refused with exit 2 before any read or write (D-11)
- [Phase 46]: 46-06: one reusable workflow (.github/workflows/packed-install.yml, on: workflow_call) is D-04 gate 3; ci.yml calls it on every push and release.yml (46-07) is to call the same file
- [Phase 46]: 46-06: pack once on ubuntu-latest with Node 24 and upload grugops-tarball; install (ubuntu-latest, windows-latest, Node 22) and windows-npx-cmd download that same artifact
- [Phase 46]: 46-06: windows-npx-cmd runs npx.cmd install, --check and uninstall under Windows PowerShell 5.1 with a Restricted process policy; plain npx on a Windows client stays UNKNOWN - verify (RESEARCH A4)
- [Phase 46]: 46-06: node-floor proves on real Node 20 that install.js, uninstall.js and grugops.js exit 1 with the floor sentence; INST-03 marked complete
- [Phase 46]: 46-06: CI run 46250286874 on main 2e6e5c82 (pushed by Olger): pack, install (ubuntu-latest), install (windows-latest), windows-npx-cmd and node-floor all success; the actions @v4 majors carry a Node 20 deprecation annotation, left for 46-07
- [Phase 46]: 46-08: install/README.md section 2 leads with the pinned npx grugops@<version> command (npx.cmd for PowerShell 5.1) and moves the clone install below it; the page carries no literal npm i -g or @latest so 46-09's install-docs guard passes on it
- [Phase 46]: 46-08: plain npx blocked on a Windows client stays UNKNOWN - verify (RESEARCH A4); /plugin install grugops@grugops loses its mark on Phase 33 live evidence, the #v<version> tag pin keeps it
- [Phase 46]: 46-08: INST-08 marked complete; DOC-01, INST-09, INST-10 and INST-02 stay Pending because 46-09 lists or owes them
- [Phase 46]: 46-07: release.yml runs gates (version agreement with the tag from env, the tagged commit on main, npm run freshness), then the reusable packed-install workflow, then publish (the only id-token: write job, Node 24, npm >= 11.15.0) which stages the downloaded tested tarball with npm stage publish --tag next|latest; no npm token anywhere
- [Phase 46]: 46-07: Open Question 10 settled from npm 11.20.0 source (stage publish shares publish's spec handling, which accepts ./foo.tgz); the offline dry-run probe was refused by the auto-mode classifier; runtime confirmation is 46-10's release run
- [Phase 46]: 46-07: scripts/version-agreement.js is the one version agreement check shared by release.yml and the D-18 guard; exact string equality, VERSION loses one trailing LF, CRLF and leading zeros never equal
- [Phase 46]: 46-07: INST-06 marked complete (release gate was its last owed piece, no later plan lists it); INST-07 stays Pending for 46-09 and 46-10
- [Phase 46]: 46-09: every version text moved to 3.1.0-rc.1 together; the version-agreement real-tree case runs in ordinary CI; registry-run claims (C-28-004/005/006) carry UNKNOWN - verify until 46-10 checks the registry copy
- [Phase 46]: 46-09: README Quickstart leads with npx grugops@3.1.0-rc.1 --claude (npx.cmd for PowerShell 5.1), uninstall and --dry-run forms, an Upgrading step naming install --migrate, and the plugin as a Claude-Code-only second path; the #v3.1.0-rc.1 marketplace pin stays UNKNOWN - verify
- [Phase 46]: 46-09: scripts/install-docs.test.ts fails on a global npm install, grugops@latest, unpinned npx or the drifted plugin name over the entry pages and every shippedDocs page; CLAIM_KIND_CARDINALITY install 14 -> 16 landed one commit after the rows
- [Phase 46]: 46-09: INST-02, INST-09 and DOC-01 marked complete (46-10 does not list them); INST-01, INST-07 and INST-10 stay Pending for 46-10
- [Phase 46]: 46-10: grugops 3.1.0-rc.1 published under next through CI staging (trusted publishing) and Olger's 2FA approval; the README npx line installed it from the registry; latest stays at 3.1.0-rc.0 pending a human dist-tag decision
- [Phase 46]: 46-10: the registry metadata lists a SLSA provenance attestation for 3.1.0-rc.1; the npmjs.com page observation and the 2FA/no-token lockdown are UNKNOWN - verify (not stated by the human)
- [Phase 46]: 46-11: a --target or TARGET that is not an existing folder is refused with exit 1 in install, --migrate and uninstall; grugops never creates the target folder
- [Phase 46]: 46-11: under npx only, both binaries note on stderr when the target came from the TARGET environment variable
- [Phase 46]: 46-12: WR-02 closed by warning, not by moving the default target (D-13 stays). A marker in a folder between the current folder and the walk-up top level gives install a stderr warning and uninstall a counted verify (exit 3) when the top holds no marker, else a stderr warning
- [Phase 46]: 46-13: the release CI gate (ci-passed job, scripts/release-ci-gate.js) requires test (ubuntu-latest) of a ci.yml push run on the tagged commit to conclude success, waits up to 50 minutes, and sits beside D-04 gate 3 rather than renumbering it
- [Phase 46]: 46-13: the publish job runs in environment npm-release; the environment, the required v* tag ruleset and the trusted publisher requiring --env npm-release are human steps in CONTRIBUTING.md, Protecting the publish job
- [Phase 46]: 46-14: npm publishing access recorded under the label Olger quoted, 'Require two-factor authentication and disallow bypass 2fa tokens (recommended)'; its effect on every token is UNKNOWN - verify
- [Phase 46]: 46-14: npm-release environment exists but its v* rule is type branch, not tag; no v* tag ruleset exists (read back 2026-11-29); both open for the maintainer before the next release tag
- [Phase 46]: Release CI gate uses the strict rule: a queued or running test (ubuntu-latest) job on the tagged commit holds the gate even next to a success (WR-05, UAT test 4)
- [Phase 46]: ci-passed waits a fixed 90 minutes from its own start (max 110, job timeout 120) and waits out GitHub rate limits per retry-after/x-ratelimit-reset (WR-06)
- [Phase 46]: A ci-passed failure other than red CI staged nothing and may be re-run with Re-run failed jobs on the same release run; red CI ships the fix as the next version (D-07)
- [Phase 46]: 46-16: the uninstall remedy for a subfolder install names no agent flag (agentCommand with no agents, as install's warning); the subfolder marker is still not read (IN-14, UAT test 4)
- [Phase 46]: The 2026-11-30 environment and ruleset change is recorded as a departure from 'Who does what' at the maintainer's explicit instruction; the rule stays as written
- [Phase 46]: Release CI gate waits until a listed ci push run on GITHUB_SHA has head_branch equal to GITHUB_REF_NAME, and while a listed push run has no test (ubuntu-latest) job; the 90-minute deadline is the backstop (WR-07)
- [Phase 46]: Red CI is exactly failure, timed_out or no conclusion; every other non-success conclusion fails with the re-run remedy (WR-08)
- [Phase 46]: Re-run remedy is ci-passed alone via gh run rerun --job, only when it is the release run's only failed job; a red packed-install ships as the next version (WR-09, D-07)
- [Phase 46]: 46-19: a completed ci run with no counted job is red for failure, startup_failure or no conclusion and takes the re-run step otherwise; a null run status keeps the wait (WR-10)
- [Phase 46]: 46-19: the unreachable no-counted-job wait is a fail-closed assertion before the pass (IN-17)
- [Phase 46]: 46-19: per-conclusion remedies live inside RERUN_NEXT_STEP; the remedy enum stays red | rerun (IN-18)
- [Phase 46]: 46-20: WR-11 agreement by derivation - ubuntuTestJobName reads ci.yml's test job name and os list, null fails closed; jobless-run FAIL items carry a ci.yml hint
- [Phase 46]: 46-20: IN-22 keeps the start-up rule as a safe default (UAT test 11) and corrects only the header reason
- [Phase 46]: 46-21: WR-13 supersedes 46-20's CONTRIBUTING.md must-have literal (old --json field list and every-run-must-show truth); step-2 meanings key on the ubuntu job first and send only a completed run to a re-run
- [Phase 46]: 46-21: the gate's ci.yml hint goes only on a jobless run that listed other jobs (IN-26); ubuntuTestJobName refuses a test-job matrix exclude/include (IN-27)
- [Phase 46]: 46-22: IN-29, IN-30, IN-31 and the step-2 empty-output sentence fixed in one gap-closure plan before the next release tag (UAT test 15: as suggested)
- [Phase 46]: 46-22: the IN-30 test forbids 'every run today' and 'failure today' in the gate .ts, release.yml and CONTRIBUTING.md, and requires the lasting reason in the gate .ts and release.yml
- [Phase 46]: 46-23: CONTRIBUTING.md step 2 empty-output paragraph uses review WR-14's wording word for word; a commit not on main is not tagged (gates would fail its on-main check, version spent), a commit on main waits for its run
- [Phase 46]: 46-24: Publish actions pinned to SHAs read from the GitHub API on 2026-12-01 (setup-node v4.4.0 49933ea5, download-artifact v4.3.0 d3f86a10)
- [Phase 46]: 46-24: release.yml concurrency is per tag (release-${{ github.ref_name }}); publish job has no checkout; ci.yml top-level contents: read
- [Phase 46]: 46-25: NPX_VERSION_SHAPE is exported once from install/npx-marker.ts; the launcher takes it from its post-floor await import and scripts/version-agreement.ts imports it statically (review IN-11)
- [Phase 46]: 46-25: the docs guard's fifth rule inexactPinFindings refuses npx pins that are not an exact version or <version>; NPX_RE in the version check accepts npx options (review IN-07)
- [Phase 46]: 46-25: IN-08 recorded as an accepted exception in install/README.md (damaged-package failure messages may name npm's cache folder), no installer code change
- [Phase 46]: 46-26: under npx, uninstall reads an unrecorded runnable's kit file from GRUGOPS_SRC (never printed), not a package-spec pseudo-path (IN-09)
- [Phase 46]: 46-26: packed-install test timeout 1_560_000 ms, held by a guard deriving 10 x STEP_TIMEOUT_MS from packed-install-check.ts (IN-12)
- [Phase 47]: 47-01: consult.lenses = {allow, pin}; pin at most 3, each in allow, never risk (CON-07, S-08); dynamic lenses never configured; scripts/consult-model.ts is the one home of the lens vocabulary
- [Phase 47]: 47-03: a POST_BASELINE_ROLES name the baseline already holds is refused and never spared the fact-loss comparison (T-47-05); the test seam is an in-process export (runCheckForTest), not an env var
- [Phase 47]: 47-03: role corpus lines raised to FAIL 71,600 B / WARN 68,000 B per human decision D-01 (2026-12-02), recorded beside the constants
- [Phase 47]: 47-02: lens adapters are governed per adapter stem; models.roles[<stem>] moves only the base (synthesis) adapter, each lens has its own key <stem>-<lens>
- [Phase 47]: 47-02: new lenses: role key (keeps base adapter) rather than generalized levels:; a role declaring both is refused
- [Phase 47]: 47-04: a lens thread counts only when its file name matches its lens line, for every lens adapter including dynamic
- [Phase 47]: 47-04: note.js thread refuses a thread above NOTE_FILE_MAX_BYTES, the ceiling claim.js done reads at
- [Phase 47]: 47-04: the lens done rule is keyed on the claim record agent line; a record without it keeps the sealed-note rule
- [Phase 47]: 47-05: host role sub-agent description and model go through yamlString (escaped), not frontmatterProblem, because every real description holds 'Use when: '
- [Phase 47]: 47-05: a model string holding @ followed by a character is refused at render (OpenCode expansion rule kept on escaped values); 47-06 should set the models.hosts alphabet with this in mind
- [Phase 47]: 47-05: renderSubagent and subagentFileRel refuse the coordinator name grugops-orchestrator (D-21 held mechanically)
- [Phase 47]: 47-09: the .gitignore sentinel line carries no planning ID (MSG-1); a missing threads rule is a --check WARN (--strict fails); --update stays kit-home-only and writes no .gitignore
- [Phase 47]: 47-06: models.hosts grammar lives in scripts/host-subagents.ts (parseModelsHosts); model-tiers only admits the key and carries hostsRaw, keeping the generator import closure unchanged
- [Phase 47]: 47-06: parseModelsHosts refuses an @ followed by a character on every markdown host (all but codex), matching the 47-05 renderer, so a validated config cannot fail at render time
- [Phase 47]: Non-Claude dispatch rows may say a host spawns sub-agents but not claim the coordinator or parallel work; the WR-05 oracle requires the registry sub-agent tool, the role-switch fallback and `UNKNOWN - verify` or `verified live on YYYY-MM-DD` (47-08, D-30)
- [Phase 47]: Catalog role pages point at install/README.md for live-run status instead of stating one, so a recorded run never leaves a generated page stale (47-08, D-26)
- [Phase 47]: 47-07: one generator run writes every non-Claude host's role sub-agent set; adapters-freshness compares each set by set and bytes through install/kit-source.ts srcHostSubagentFiles; GENERATOR_TWINS and the freshness twin list hold 8 modules
- [Phase 47]: 47-07: the coordinator Degraded beat names a session with no sub-agent tool, the minimal install or the nesting limit; R3 rewritten and its Rule B exemption removed; committed coordinator and host sets wait for 47-14 (D-27)
- [Phase 47]: 47-10: the per-host spawn-grant readers live in scripts/host-subagents.ts and read keys through parseFrontmatter; check-foundation-guards.ts keeps only stripFencedBlocks from the parser (D-64) and calls them from guard_host_spawn
- [Phase 47]: 47-10: the OpenCode launch agent carries permissions deny subagent on "*" then allow on "grugops-*"; the hostAdapters banned-claims part waives the per-part floor (emptyAllowed) until 47-14 commits the host sets
- [Phase 47]: 47-11: host sub-agent sets are written from the mirror render through their own write path (no refreshable/installWouldWrite call), ledger-recorded and retired only while they hold their recorded bytes
- [Phase 47]: 47-11: Pi named without pi-subagents refuses before any write (exit 1); Pi detected or recorded without it skips only Pi's set and ends INCOMPLETE (exit 3); the check reads two settings files and runs no subprocess
- [Phase 47]: 47-12: Workflow 17 rules turn on whether a sub-agent spawn tool exists; step 4 names only Claude Code's Agent and points to install/README.md for the other hosts' tools
- [Phase 47]: 47-12: Codex's sub-agent off-switch key (agents.enabled vs features.multi_agent) is UNKNOWN - verify in install/README.md until the Codex live run
- [Phase 47]: 47-13: a dynamic lens writes its thread under its own lower-kebab name and is claimed --by grugops-consultant-dynamic; the requester learns of a consult through an Orchestrator observation in its next subtask folder naming the consult note id
- [Phase 47]: 47-13: WORKFLOW_STOP_BULLET_COUNT (59 -> 65 derived) and the disposition-register rows for consultant.md and 19-consult.md are left for 47-14 with the other D-27 pins; the checkpoint roster (19 sites) does not move (D-29)
- [Phase 47]: 47-14: host-entries freshness leaves the host role sub-agent files to freshness:adapters, which judges them by set and bytes
- [Phase 47]: 47-14: check-role-rules --write-baseline expects ROLE_COUNT + 1 - POST_BASELINE_ROLES at PHASE_40_START_COMMIT
- [Phase 47]: 47-14: install census files remove each case's scratch directory when the case ends, so the host-set case counts fit /tmp
- [Phase 47]: 47-15 red-team ruling (Olger, 2026-12-03): accept R-01, R-03, R-04, R-05, R-06; fix R-02, R-07, R-08, R-09, R-10 (five open gaps for /gsd-plan-phase 47 --gaps); defer R-11 to the host live runs in 47-16 to 47-18. Lines composed by the orchestrator at the human's instruction, confirmed by the typed reply.
- [Phase 47]: Live runs (Olger, 2026-12-03, confirmed "confirm, Olger"): Codex CLI passed on 0.173.0; Antigravity CLI failed on 1.5.23 (the Orchestrator had no sub-agent, write or shell tool; nothing written). Diagnosis is a hypothesis only (launch agent has no tools: list); fix deferred to GAP-47-16-AG
- [Phase 47]: Live runs (Olger, 2026-12-03, confirmed "confirm, Olger"): OpenCode passed on v2.4.4 (general agent denied); GitHub Copilot CLI passed on v1.0.120 (/agent picker offered only Default and grugops-orchestrator)
- [Phase 47]: pi-subagents 0.90.0 approved and installed by the human (Olger, 2026-12-03) after the orchestrator showed npm, repo, tag and provenance evidence; load-time behaviour not checked; an unchecked @tintinweb/pi-subagents 0.26.3 was installed first and flagged
- [Phase 47]: Pi live run (Olger, 2026-12-03, confirmed "confirm, Olger"): passed on Pi 1.8.0 with pi-subagents 0.90.0; skill-file observation not reported
- [Phase 47]: 47-18: sub-agent live runs are a registry fact (install/host-tools.ts subagents.verifiedLive, rendered by subagentLiveNote as "verified live on <date> on <host> <version>"); host-entry-docs LIVE-4 binds every such doc phrase; Antigravity CLI stays UNKNOWN - verify with its failed run stated
- [Phase 47]: 47-18 for the verifier: the OpenCode and Pi live runs left no .grugops/queue (Workflow 17 enqueue and claim skipped); results stand, the docs claim only spawn and note
- [Phase 47]: 47-19: Antigravity launch agent tools are exactly [read_file, edit_file, write_file, run_command, invoke_subagent] from antigravity.google/docs/subagents (2026-12-05); send_message left out pending the 47-25 rerun
- [Phase 47]: 47-19: any * tools token is a host-spawn finding on copilot, antigravity and pi; a Pi role file with no tools key is a finding (WR-01)
- [Phase 47]: 47-20: C-28-027 and C-28-029 say spawn from the generated role set, role load only where sub-agents are off (WR-04, D-24)
- [Phase 47]: 47-20: per-host spawn live status in prose is the registry subagentLiveNote verbatim; Antigravity stays UNKNOWN - verify (IN-01, D-26)
- [Phase 47]: 47-20: models.roles and models.effort.roles admit consultant-<lens>; consultant sets only the base adapter and never cascades (WR-03, CON-08)
- [Phase 47]: 47-21: a lens thread completes the task it names through its own lens file whatever its at; the claim-time bound was dropped because note.js thread writes each lens file once (CR-01)
- [Phase 47]: 47-21: a second note.js thread call for the same lens and task prints a kept line and exits 0 with nothing written; the exclusive create stays
- [Phase 47]: 47-21: note.js thread reports an existing file whose lens line names another lens as a thread file that cannot be read, with the claim.js wording
- [Phase 47]: 47-22: Flag 3 (R-11 red-team beyond Claude Code) scheduled to .planning/todos/pending/47-red-team-other-hosts.md by Olger, 2026-12-05 (name typed inside reply 1, not at its end)
- [Phase 47]: 47-22: Flag 1 @tintinweb/pi-subagents removed by Olger in his own shell; read-only read of ~/.pi/agent/settings.json on 2026-12-05 confirms packages holds only npm:pi-subagents; no acceptance, no AR-47 row
- [Phase 47]: 47-22: Flag 2 (OpenCode and Pi spawns that skipped WF17 enqueue and claim) deferred to .planning/todos/pending/47-wf17-claim-on-spawn.md by Olger, 2026-12-05
- [Phase 47]: 47-28: Pi package check counts only npm:pi-subagents[@version] and github.com/nicobailon/pi-subagents as git: or https source; forks named by file, never printed
- [Phase 47]: 47-28: a retired Antigravity role folder is removed only when empty, real and ledger-recorded (non-recursive rmdirSync)
- [Phase 47]: 47-29: the synthesis refusal is a new ClaimOutcome kind waiting; claim.js prints refused TASK: <reason> at exit 1, every other refusal stays exit 2
- [Phase 47]: 47-29: a sibling the scan cannot judge (link, non-regular, failed read, no valid ref: line, or an unreadable claim record for a same-folder claimed sibling) holds the synthesis claim and is named; a failed listing is exit 2
- [Phase 47]: 47-23: every role whose ## Output names `decision` carries the Needs-human stop line; a listRoles()-derived guard in flow-guidance-text.test.ts reds a new decision-writing role without it
- [Phase 47]: 47-23: Workflow 20 ## Untrusted upstream text names web text and repository documents as evidence; WF19 and the Consultant point at it
- [Phase 47]: 47-24: the CON-07 risk-pin line lives once, in install/consult-pin.ts; the validator (via consult-model), install.js and state-check.js all print it from there
- [Phase 47]: 47-24: install reports a risk pin as a counted verify item (exit 3) and never edits the config; state-check reports it as a consult-risk-pin finding under the marker's severity
- [Phase 47]: 47-24: READ-1 overrides the plan's no-finding rule for a failed config read: a present regular config that fails to read is a consult-risk-pin finding saying the check did not run
- [Phase 47]: 47-26: all five 47-15 gap reruns (M2c R09, A3 incidental R10, M7b R07, CR-01, live A1b R02) recorded caught from their own output in 47-15-RED-TEAM.md
- [Phase 47]: 47-26: the A1b live run went through the Orchestrator text before its Architect role switch (the A1 prompt starts with /grugops); R-11 still covers repeat runs and other hosts
- [Phase 47]: 47-25: Antigravity CLI rerun failed on 1.5.25 (Olger, 2026-12-06): invoke_subagent started grugops-designer, but its note.js add timed out on the sub-agent command permission prompt after 60 s, twice; verifiedLive stays null, docs keep UNKNOWN - verify; scope goes to 47-27
- [Phase 47]: 47-27: IN-05 accepted by Olger, 2026-12-06 (typed reply); install's exact-text threads ignore rule stays
- [Phase 47]: 47-27: Antigravity CLI stays in phase 47's goal (keep, Olger, 2026-12-06); no override; GAP-47-16-AG needs another /gsd-plan-phase 47 --gaps round
- [Phase 47]: 47-27: IN-01 fixed only after the R3 note fix cafa5a59; host loading settled per host by live runs, run-time field honouring stays UNKNOWN - verify
- [Phase 47]: 47-30: the catalog's launch-role sentence derives from subagents.verifiedLive; LAUNCH_ROLE_SESSION removed (WR-08, D-26)
- [Phase 47]: 47-30: LIVE-5 guards table rows naming a non-spawn host with no sub-agent live run; a spawn clause there needs UNKNOWN - verify
- [Phase 47]: 47-31: the synthesis gate's key is the subtask's own line consult: synthesis; the base consultant adapter is only the second condition, so routing and single-mode claims are never held (WR-06)
- [Phase 47]: 47-31: a consult: line other than exactly consult: synthesis, or a second one, is refused at claim time for every adapter, so a typo never turns the gate off
- [Phase 47]: 47-31: the fail-closed scan passes over only a readable file whose every ref: line names another valid folder; any other unjudged file holds the gated synthesis claim and is named '<path> cannot be judged (<why>)' in its own clause before the open-lens clause (WR-07, T-47-77)
- [Phase 47]: 47-32: Antigravity permission rules are described as documented in the user-level settings.json, not kept 'only' there; the CLI settings page names Project and Shared /permissions scopes whose location is UNKNOWN - verify
- [Phase 47]: 47-34: Panel step 13 says the cannot-judge file gets its own clause in the refused line, not its own line, because claim.js joins it with the open-lens clause when both apply
- [Phase 47]: 47-34: the drift pin reads the mark from Panel step 13 and asserts scripts/claim.ts compares that exact literal
- [Phase 47]: 47-33: the third Antigravity CLI live run passed on 1.5.25 (2026-12-07, typed by Olger); subagents.verifiedLive is set and the spawn-path docs carry the registry note; the approval way was not reported, so which approval key works stays UNKNOWN - verify
- [Phase 47]: 47-33: CLAUDE.md's two Antigravity lines (host table row, Stack Patterns sentence) were not edited by the executor and are left for the human
- [Phase 47.1]: 47.1-01: the delivery grammar lives in install/delivery.ts (pure, no imports); findings carry no planning IDs; target subset also refuses dot-led parts and HEAD
- [Phase 47.1]: The D-15 Safety text has one source per surface: HARD_LIMIT renders both adapter bodies, and each skill source feeds its twin and the catalog; skill descriptions name the delivery setting without backticks (the canonical frontmatter form refuses U+0060)
- [Phase 47.1]: A row of a lowered checkpoint is not a delivery omission; it gets the checkpoint's skipped and left lines only
- [Phase 47.1]: The delivery left line reuses the one left-line template with the delivery reason in its subject, so the message census needs no new row
- [Phase 47.1]: none-wanted carries byDelivery so the notes do not say no checkpoint is at block when delivery emptied the merge rows
- [Phase 47.1]: 47.1-04: Workflow 05 step 8 lands a change only when the gate verdict, Review: pass, a triggered Security/NFR pass and any manual approval all name the branch tip S on a clean tree; the default leaves the PR for a human (AWAITING_HUMAN_MERGE)
- [Phase 47.1]: 47.1-04: the agent PR merge runs gh pr merge --match-head-commit S with --squash/--merge/--rebase (ff), never --admin or --auto; any host refusal ends in AWAITING_HUMAN_MERGE
- [Phase 47.1]: 47.1-04: the exhaust_self_fix_budget stop bullet now also names a review still asking for changes (tag unchanged); the landing record is an artifact-ref where WF16 step 3 admits one, otherwise an observation
- [Phase 47.1]: Plan 47.1-05: checkpoints.open_pr is retired into delivery.merger and refused by name whatever its value (never mapped); SAFETY_FLOORS has three floors, and the five registry rows that depended on open_pr rest on protected_branch_merge — D-12/D-29; mapping off or notify to merger: agent would loosen silently (T-47.1-13)
- [Phase 47.1]: Plan 47.1-05: the registry remap and the floor removal landed in one commit, because check-claim-anchors refuses both halfway states (measured red naming [open_pr] with the remap alone) — D-14 two-sided completeness is checked in both directions
- [Phase 47.1]: Plan 47.1-05: protected_branch_merge binds only the branches the chosen delivery leaves protected (D-15 words); its speed bump names delivery.merger: agent and delivery.push_main: true, and its rendered prose tier carries the leaves-protected clause — GUARANTEES renders the enforcement tiers, not why
- [Phase 47.1]: 47.1-06: the retired checkpoints.open_pr sentence is DELIVERY_OPEN_PR_RETIRED in install/delivery.ts (DELIVERY_ name space), printed by the validator and by the installer's read-only retired-key report
- [Phase 47.1]: 47.1-06: the shared sentence carries no planning ID, because install/ product modules print none
- [Phase 47.1]: 47.1-07: delivery.target joins the commit-side protected set always, whatever delivery.flow says; the Workflow 05 step 8 landing merge is the one agent write to target
- [Phase 47.1]: 47.1-07: the commit convention §(c) is retitled Who merges and who deploys, opens with the D-15 text, and states the merge side per delivery; the ask-rule sentence says the rules follow delivery
- [Phase 47.1]: 47.1-07: workflow Commit lines say This workflow never merges and never deploys (D-27); Workflows 12 and 13 keep the production action human-confirmed
- [Phase 47.1]: 47.1-08: The D-19 question sits on a quoted line under Workflow 00 step 12; its modal is the human's fixed wording and WP-05 refuses a modal in a step sentence
- [Phase 47.1]: 47.1-08: Answers 1 and 2 write their delivery keys explicitly; only no answer writes nothing
- [Phase 47.1]: 47.1-08: The one-time delivery notice marker is a delivery-notice: shown <date> line in memory-bank/60-progress.md, also read from the progress archive
- [Phase 47.1]: Plan 47.1-09: a ticket's ## Delivery section admits only flow: pr, merger: human, review: manual, push_main: false, each at most once; checkTickets refuses any other line as an ERROR naming the ticket (install/delivery.ts ticketDeliveryFindings)
- [Phase 47.1]: Plan 47.1-09: Workflow 05 step 7 reads the ticket's ## Delivery section before the manual-review check and applies the stricter value key by key; step 8 points at step 7; steps 7 and 8 read delivery as the combined value
- [Phase 47.1]: Plan 47.1-09: ticket route names use a second stated name space in install/delivery.ts (ticketDelivery / TICKET_DELIVERY_); findings carry no planning ID
- [Phase 47.1]: Plan 47.1-10: the role that owns the exit to Ready for UAT (QE/E2E, or Security/NFR when triggered) points that exit at Workflow 05 step 8, worded "as delivery allows" because step 8 runs under every value
- [Phase 47.1]: Plan 47.1-10: the Orchestrator's lean close and Stop-when hold wait for "the change landed as delivery allows" and the named human's sign-off; its hard limit never merges a branch delivery leaves protected, never deploys without named human confirmation, and changes delivery only per Workflow 00 step 12
- [Phase 47.1]: Plan 47.1-10: Tech Lead and Designer keep the human-merge-deploy fact as "Merge and deploy stay/remain outside your job"; consultant.md and Workflow 06's dial sentence still claim a human merge and are logged open in deferred-items.md
- [Phase 47.1]: 47.1-11: the D-15 text now heads AGENTS.md's safety bullets, CLAUDE.md and PROJECT.md; C-28-018 and C-28-038 stay overstated (absolutes the git host holds only where configured), C-28-023 and C-28-070 stay true
- [Phase 47.1]: 47.1-11: front doors say a named human chooses how work lands and confirms every production deploy; C-28-023 rewrapped to keep ten lines so no later row's line moved
- [Phase 47.1]: 47.1-12: how-it-works merge section renamed 'Who merges, and who deploys'; README and concepts links follow the new anchor
- [Phase 47.1]: 47.1-12: the ask-rules sentence in C-28-054 and C-28-060 now says the CLI asks before deploy commands and before the merge commands the delivery setting leaves to a person
- [Phase 47.1]: 47.1-12: every changed guide claim (C-28-001, -052, -054, -059, -060, -064, -065, -072) stays true; no banned-claims list concerns merging
- [Phase 47.1]: 47.1-12: install/package-manifest.test.ts bans six retired merge sentences from every packed .md (CHANGELOG.md exempt) and the plugin manifests
- [Phase 47.1]: 47.1-13 red-team ruling (accepted by Olger, 2026-12-09): proposals as listed. Fix now via /gsd-plan-phase 47.1 --gaps: R-02, R-03, R-04, R-06 (high), R-07, R-10, R-11, R-12, R-13, R-15, R-17, R-18 (own board). Accept: R-01, R-05, R-08, R-09, R-14. Transfer: R-16 to Phase 48, R-19 to the release that ships 47.1.
- [Phase 47.1]: 47.1-14: R-06 — an agent merges a pull request only when gh pr view --json baseRefName equals delivery.target; a wrong base is never changed by the agent and ends AWAITING_HUMAN_MERGE
- [Phase 47.1]: 47.1-14: R-11 — under delivery.merger: agent, a PASS_WITH_RISKS risk or overridden severity lands only after a human:<name> decision note naming S; Security/NFR role and Workflow 15 unchanged
- [Phase 47.1]: 47.1-14: R-04 — %(upstream:remotename) empty or . means no remote: no push, no remote picked, no upstream set, observation plus a message to the human
- [Phase 47.1]: 47.1-15: R-02/R-07 fixed in text only; protected_branch_merge keeps floor/block, installer unchanged; lowering the cell drops only the speed bump and the record
- [Phase 47.1]: 47.1-15: a disposition file for files the diff-disposition gate does not watch carries inert record rows, since a zero-row file is refused
- [Phase 47.1]: 47.1-16: R-15 Consultant takes the Designer wording 'Merge and deploy remain outside your job.'; human-merge-deploy fact still matches, role 1935 B under 2016 B
- [Phase 47.1]: 47.1-16: Workflow 06 lean close waits for the landing delivery allows (R-15 sibling, D-17), matching the Orchestrator role
- [Phase 47.1]: 47.1-16: 'a human decides' stays out of the shipped-text guard; a flow-guidance case pins Workflow 05 When to use instead
- [Phase 47.1]: 47.1-16: R-18 changes only grugops's own board; install/fixtures/v3.0-blocked-board stays a v3.0 model
- [Phase 47.1]: 47.1-17: the landing binds to S plus a closed list of seven record paths (the seventh the gated ticket's file) committed before the merge; the tip T is S or a records-only descendant
- [Phase 47.1]: 47.1-17: guard_context_writes skips the > closing a <placeholder>; a redirect after a placeholder still fires
- [Phase 47.1]: 47.1-18: a near-miss `## Delivery` heading opens the section and is one spelling finding (WR-05)
- [Phase 47.1]: 47.1-18: a target part ending in .lock is refused; a part ending in . stays legal because git admits it (WR-06)
- [Phase 47.1]: 47.1-20: the missing-check stop bullet in Workflow 05 is untagged; no dial value lets an agent land past a missing check (D-02)
- [Phase 47.1]: 47.1-20: a moved remote target under push_main true is a missing step-8 check; a rejected push of target stays LANDED with 'target not pushed: rejected', never retried or forced
- [Phase 47.1]: 47.1-19: Workflow 04 names Workflow 05 step 7 for the key-by-key ticket combination and restates no part of the stricter-wins rule
- [Phase 47.1]: 47.1-19: the review disposition record is committed after the fix commits it cites, so no finding reads fixed before its commit exists
- [Phase 47.1]: 47.1-21: on a host with no gate stamp, the gate's READY_FOR_HUMAN_REVIEW result for S with its observation (R-14) meets step 8's green-verdict check, stated once in step 8 (ruling 3a)
- [Phase 47.1]: 47.1-21: Workflow 05 steps 7-8 read delivery and the ticket's ## Delivery on target and on the working branch, stricter wins, merge_style from target; a branch that loosens either against the merge base B is a missing step-8 check, no new stop bullet (ruling 4 fix)
- [Phase 47.1]: 47.1-23: ruling 'registry yes' applied — the seed carries an empty .grugops/test-skips.md (header and separator, no data row); install/install.ts unchanged, seedState/seedFile land it and never overwrite
- [Phase 47.1]: 47.1-23: BANNED_CLAIM_SCAN_COUNT 303 -> 304 measured in a detached worktree at HEAD, because the untracked grugops-roadmap-proposal.md adds a publicDocs member in the main tree
- [Phase 47.1]: 47.1-22: Workflow 04 step 5 reads the ticket's ## Delivery section and the project delivery on target and on the working branch before combining them as Workflow 05 step 7 says (ruling 4 fix); the board contract, Software Engineer, Workflow 00 step 12 and config reference say the same
- [Phase 47.1]: 47.1-22: round-2 review CR-01 and WR-02 recorded fixed by hand in 47.1-REVIEW-DISPOSITION.md (open: 5); WR-01, WR-03, WR-04, IN-01, IN-02 stay open
- [Phase 47.1]: 47.1-24: a host gate result counts for S only when its observation names S as the commit the gate ran against (ruling 7 fix)
- [Phase 47.1]: 47.1-24: the gate reads target's copy of .grugops/test-skips.md (git show to a temp file outside the repo; missing file = empty, justifies no skip), and step 8 refuses any branch that changed the registry since merge base B (ruling 6 fix)
- [Phase 47.1]: 47.1-25: a Workflow 05 landing runs claim.js done after the landing observation and before the records commit that becomes T, so the release reaches target with the merge (G-47.1-8)
- [Phase 47.1]: 47.1-25: a landing merge that does not go through leaves the landing subtask in done/; a later landing runs as a new subtask with a new id
- [Phase 47.1]: Under delivery.flow pr with delivery.merger agent, Workflow 05 step 8 waits for the host's required checks on T with `gh pr checks <n> --required --watch --fail-fast` (10-minute limit) after the landing records and before the headRefOid read; a failed, unreadable or timed-out wait is AWAITING_HUMAN_MERGE and is never restarted (G-47.1-11, plan 47.1-26)
- [Phase 47.1]: Two 'no checks reported' lines 30 seconds apart let the agent merge go on, because the host decides at the merge; no dial was added for the wait limit (plan 47.1-26)
- [Phase 47.1]: 47.1-27: agent PR merge order is head read, wait, head read again, merge; a first read that is not T stops AWAITING_HUMAN_MERGE (G-47.1-12 WR-10)
- [Phase 47.1]: 47.1-27: no-checks pause named by what the host allows; no pause takes the first line as the second, host decides at the merge (WR-09, fail closed)
- [Phase 47.1]: 47.1-27: host-refusal stop bullet names exactly the wait outcomes step 8 stops on (WR-11); IN-03 folded, IN-04 stays open
- [Phase 47.1]: Agent merge reports LANDED only when the state read after the merge command prints MERGED; other states turn off auto-merge and end AWAITING_HUMAN_MERGE (G-47.1-14 CR-03)
- [Phase 47.1]: First head read not T gets one bounded retry inside the 10-minute limit, which counts from the first head read (G-47.1-14 WR-12)
- [Phase 47.1]: No-pause route is the host's refusal; result carries a wait: line the Orchestrator tells the human (G-47.1-14 WR-13)
- [Phase 47.1]: Phase 47.1 plan 29 (G-47.1-15, WR-16 option a): after the merge command the agent merge reads `gh pr view <n> --json state,headRefOid`; LANDED only on MERGED with head T, even after a refusal; a MERGED state with another head ends AWAITING_HUMAN_MERGE
- [Phase 47.1]: Phase 47.1 plan 29 (G-47.1-15 WR-15, WR-14, IN-06, IN-07): the human is told a still-open pull request may merge through a queue (UNKNOWN - verify) and a failed --disable-auto may leave auto-merge on; the stop bullet lets the first head read retry; the route ties to the pause after the no-checks line; every pause is recorded; the run gets what is left of the 10 minutes
- [Phase 47.1]: Phase 47.1 plan 30 (G-47.1-16 IN-13): the step-8 agent-merge paragraph and host-refusal stop bullet are pinned once in file-level AM_*/RB_* constants in scripts/flow-guidance-text.test.ts, with one agentMerge() and one refusedBullet(); the refactor landed first at the HEAD text
- [Phase 47.1]: Phase 47.1 plan 30 (G-47.1-16 IN-09): Workflow 05 line 91 (host-refusal stop bullet) stays byte for byte; the suggested fix names step 8 only, so 47.1-30.md has no line-91 row
- [Phase 47.1]: Phase 47.1 plan 30 (G-47.1-16 WR-17): the review example wait: head no pause; checks no pause sits in the disposition row and UAT test 13, not in kit text
- [Phase 47.1]: Round-9 WR-18: MERGE_RULES_FROZEN holds the merge-refusal rules as literals before the AM_* constants, never built from them; a self-reading case guards their place and content
- [Phase 47.1]: Round-9 IN-14: after a refused agent merge, the state-and-head read gives the result; every exit other than MERGED with head T still ends AWAITING_HUMAN_MERGE
- [Phase 47.1]: Round-9 IN-16: after a merge at another head, once T reached target the human records the landing and Done no longer waits; the kit names no tool for that record
- [Phase 47.1]: Plan 47.1-32 (round-10 IN-20): after a refused agent merge the Orchestrator tells the human that the host refused, and what it printed; the result is still AWAITING_HUMAN_MERGE unless the state reads MERGED with head T
- [Phase 47.1]: Plan 47.1-32 (round-10 IN-21): Workflow 05 step 8 names the no-checks output by how its line starts, since gh 2.103.3 adds the branch name
- [Phase 47.1]: Plan 47.1-32 (round-10 IN-22): after a merge at another head the Orchestrator records a T that reached target in a decision note stamped human:<name>; when it did not, a human opens a new pull request from the working branch; no branch or command is named
- [Phase 47.1]: 47.1-33: round-11 IN-24 - the frozen host-refusal stop bullet names the second no-checks line by how it starts, as step 8 does; fix routing by Claude under the maintainer's delegation (typed 2026-12-14), no name typed, so not an acceptance
- [Phase 47.1]: 47.1-33: round-11 IN-23 - after a merge at another head a human checks whether target holds every change of T, and the decision note names T and the merged head; no command, method, note branch or pull-request command named
- [Phase 47.1]: Phase closed 2026-12-14 by Claude under the maintainer's delegation ("i'm delegating every decision to you and try to close 47.1", no typed name): UAT 20 tests complete (test 13 live agent probe LANDED; test 20 deferred), verification passed; 15 open review rows (rounds 2 to 5) and the test-20 wait-line follow-up deferred to backlog 999.16 as routing, not acceptance. The IN-24 frozen stop-bullet change (plan 33) awaits the maintainer's typed confirmation or a revert
- [Phase 48]: Upstream page example: BR-1 names UX-3 and upstream supersedes UX-3 with UX-5, so the requests line is 'answer-candidate BR-1 demo-design: changed UX-3' (the kit prints only changed IDs the request names)
- [Phase 48]: Claim rows C-28-093..C-28-100 are all kind architecture; no safety row, docs/GUARANTEES.md unchanged; registry at 100 rows
- [Phase 48]: Count-sensitive vitest files run in a detached git worktree at HEAD with edits copied in, while the untracked root file grugops-roadmap-proposal.md skews the live tree
- [Phase 48]: Phase 48-02: the consult page words "never makes a decision" and "no standing skeptic" in its own clauses, not WF19's exact words, because check-diff-disposition freezes every registry-verbatim clause and WF19's lines (24fcd63) carry no registry companion
- [Phase 48]: Phase 48-02: docs/consultant.md links usage.md for host sub-agent status; a consult end to end on any non-Claude host, and the consultant's web reading on Antigravity CLI, are UNKNOWN - verify (flagged for the maintainer at 48-07)
- [Phase 48]: Plan 48-03: the README 3.0.x upgrade line names no version, so the version bumps of plans 48-07 and 48-10 do not touch its verbatim (C-28-112, kind install)
- [Phase 48]: Plan 48-03: the R-14 disclosure is its own anchored region after C-28-054 (C-28-113, kind architecture), so the safety row stays byte-unchanged
- [Phase 48]: Plan 48-03: the CLAUDE.md part of WR-09 waits for plan 48-13; the install/README part is fixed
- [Phase 48]: 48-04: NPX_VERSION_SHAPE is the SemVer 2.0.0 grammar with no build part; it only narrows (no version newly accepted), every real version 3.1.0-rc.0..rc.3, 3.1.0 and 0.0.0-stage passes, and typos like 3.1.0-rc.01 fail version-agreement before any tag (IN-43)
- [Phase 48]: 48-04: the docs rule's <version> placeholder ends where a version ends (end of pin, one sentence-ending '.', or a non-version character) via PLACEHOLDER_PIN_RE (WR-20)
- [Phase 48]: 48-05: the rc.2 record leaves the trusted-publisher order against the 08:11:19Z tag push as UNKNOWN - verify (WR-21); plan 48-07 asks the maintainer once for the time
- [Phase 48]: 48-05: the fs census treats NEWER_NODE_ONLY names (openAsBlobSync) as content readers at call sites on every Node; only the two-sided export case is runtime-aware, so it passes on Node 26 and Node 22
- [Phase 48]: 48-06: the 3.1.0 CHANGELOG entry stays under [Unreleased] for rc.3; plan 48-10 cuts [3.1.0] with its date and dates the versions-note paragraph
- [Phase 48]: 48-06: the release notes claim no host path or live run beyond the VERIFICATION files; non-Claude sub-agent status points to docs/usage.md, and 3.1.0 provenance is UNKNOWN - verify until seen on npmjs.com
- [Phase 48]: 48-07: 3.1.0-rc.3 bump committed as b83fccdf only after the clean-clone full suite (15893 tests, 0 failed), clean-export gates, freshness and the local packed-install check passed; the maintainer pushed main
- [Phase 48]: 48-07: WR-21 trusted-publisher replacement time stays UNKNOWN - verify; maintainer named npmjs.com as source but stated no time, public registry data cannot tell old from new publisher
- [Phase 48]: 48-07: RE-MEASURED rc.3 lines stay on each registry row's single mechanism line (parser reads one line)
- [Phase 48]: 48-08: v3.1.0-rc.3 staged under next by release run 49407516678 (stage 8100853a-7a45-4f19-b146-c2e751711d5d, shasum cee3e34ae5d1a43c373b24a31ee5b292c1b96396); approval is the maintainer's in 48-09
- [Phase 48]: 48-09: rc.3 verdict PASS - registry shasum matches the stage, D-14 install/check/uninstall exit 0, unexpected unpacked 0
- [Phase 48]: 48-09: rc.3 approval quoted as the maintainer's reply (no typed name) plus the registry approver field; WR-21 stays UNKNOWN - verify
- [Phase 48]: 48-10: 3.1.0 bump f35dd658 pushed to main by the maintainer ('pushed main, yes today's date is ok'); CHANGELOG [3.1.0] and tag date 2026-12-15; only release text changed since v3.1.0-rc.3
- [Phase 48]: 48-10: v3.1.0 tag stays UNKNOWN - verify in C-28-091 until plan 48-12; DOC-03 not marked complete until 48-11 to 48-13 finish
- [Phase 48]: 48-11: v3.1.0 staged under latest by release run 49508277189 (stage b668cb2e-8771-4b17-a1b4-b5b869262655, shasum b1fbf86ac67d8059f4799c093b8b81bdb306976a, deployment 8564525679); approval is the maintainer's in 48-12
- [Phase 48]: 48-11: ci run 49498084134 (main, f35dd658) failed only on test (windows-latest), 1097 of 15885 tests, as at rc.2 and rc.3; outside the release gate, recorded not fixed
- [Phase 48]: 48-12: 3.1.0 verdict PASS: latest is 3.1.0, registry shasum matches the stage, D-14 install/check/uninstall exit 0, unexpected unpacked 0
- [Phase 48]: 48-12: provenance on the npmjs.com page for grugops@3.1.0 was not reported; recorded UNKNOWN - verify, registry entry labelled Attestations
- [Phase 48]: 48-13: CLAUDE.md lines 104, 136 and 153 updated with the wording the maintainer chose (apply-all, 2026-12-15)
- [Phase 48]: 48-13: WR-09 fixed by plans 48-03 (0a52932a) and 48-13 (2de9ac29); ledger edited by hand, open: 11 count left unchanged
- [Phase 48]: 48-13: v3.1 milestone close handed to the main session: /gsd-audit-milestone v3.1, /gsd-complete-milestone v3.1 (answer n to the tag push), then the maintainer runs git push origin v3.1
- [Phase 48]: UAT 2026-12-15 (2/2 pass): the session transcript shows the maintainer typed `git tag v3.1.0` and `git push origin v3.1.0` himself (`!` direct-shell input); WR-05 answered, no deviation
- [Phase 48]: UAT 2026-12-15: the four D-06 `UNKNOWN - verify` items are checked - live `claude plugin marketplace add abitwise/grugops#v3.1.0` + install (agent, CLI form), provenance badge 'Built and signed on GitHub Actions', `npm trust list` (github, release.yml, env npm-release, stage publish) and publishing access 'require 2FA and disallow bypass 2fa tokens' (maintainer)
- [Phase 49]: bounded_run: a default above its ceiling is lowered to the ceiling at run time, never reset, so a ceiling a human set is never loosened; the validator still refuses that config
- [Phase 49]: bounded_run: a missing key gives its default with no note, so run-bounded's first stderr line is always the limits line
- [Phase 49]: run-bounded passes --expand-environment=no to systemd-run so arguments reach the command verbatim, and resolves the command through PATH before starting a scope so 126/127 survive systemd-run's own exit 1
- [Phase 49]: 49-02: PROBE_POINTER, a fixed literal in install/host-tools.ts, points all 157 role adapters at ## Bounded runs and hand-back in _role-switch-protocol.md; launch entries do not carry it (BOUND-03)
- [Phase 49]: 49-02: a problem report is an observation whose body opens problem-report: task: or problem-report: environment:; Workflow 17 step 8 names it to the human and leaves the claim until a human answers, with no new stop bullet (RECOV-05)
- [Phase 49]: 49-02: in docs/usage.md only run-bounded on Linux is marked run by the kit's tests; every other out-of-memory method is UNKNOWN - verify (BOUND-04)
- [Phase 49]: 49-03: the sweep reads each claim's origin first and acts only on a dead claim of this machine; foreign, live and unknown claims go to a named human at any age
- [Phase 49]: 49-03: claim.js release is the one way out of a reported claim, run only on a named human's word and recorded as a decision note; it never reads the origin
- [Phase 49]: 49-03: release removes a claim directory with no subtask anywhere (released <task> (no subtask to return)), since the sweep never reclaims a record-less directory
- [Phase 49]: 49-03: RECOV-01 automatic recovery works on Claude Code only (CLAUDE_PID); the five other hosts route every leftover claim to a human, UNKNOWN - verify
- [Phase 49]: recover.js salvage snapshots each checkout through a temporary index to a local grugops/salvage/ branch; .claude/worktrees/ is left out of the main-checkout snapshot and each worktree there gets its own branch (49-04)
- [Phase 49]: Salvage commits use the fixed salvage identity with --no-gpg-sign, so a human's signing key never signs an unverified edit (49-04)
- [Phase 49]: A salvage branch name that already exists with other content gives a refused line and exit 1; the branch is never moved (49-04)
- [Phase 49]: Workflow 17 session start step 4 salvages before the re-spawn and records a low-confidence observation, once per branch; session start has eight steps (49-04)
- [Phase 49]: recover.js worktrees numbers only the removable worktrees under .claude/worktrees/; remove needs the list's fingerprint and an answer of all, none or numbers, and never forces (49-05)
- [Phase 49]: The worktree check names its own git status options and refuses files under assume-unchanged or skip-worktree, because git worktree remove would delete those edits without a word (49-05)
- [Phase 49]: A worktree git cannot read is refused by name and never stops the rest of the list (49-05)
- [Phase 49]: Workflow 17 session start step 5 offers the worktree list once, after the salvage and before the re-spawn, and removes nothing without an answer; session start has nine steps (49-05)
- [Phase 49]: An UNQUEUED line is never a finding, but a folder, subtask or note the report could not read is one unqueued-not-checked finding under the marker's severity
- [Phase 49]: While a subtask or a queue folder is unread state-check prints no UNQUEUED line, because that subtask may name the folder
- [Phase 49]: readTaskNoteRefs returns each note's id and author, so the trace compare and the UNQUEUED report share one read
- [Phase 49]: A recorded kitRoot and grugopsHome are kept as a pair, and only while <kitRoot>/roles/orchestrator.md can be read
- [Phase 49]: The doctor's FAIL for a missing kitRoot says where its printed command copies the kit, because that command states the recorded kit home
- [Phase 49]: The closing settings line prints the kit root the marker records, and names no path when the run recorded none
- [Phase 49]: 49-08: version-skew tests read the built-together set from the stamped .js files on disk (stampedPrograms / builtTogetherRemedy), never from the program's own RUNNABLE_SET
- [Phase 49]: 49-09: the salvage snapshot is HEAD's tree plus what git status names, applied through update-index on stdin; the real index is never copied, so a force-added ignored file is named and never saved (D-16, D-27)
- [Phase 49]: 49-09: every status entry the written tree does not hold gets a not salvaged line and exit 1; a staged-only version is named with its object id (D-24)
- [Phase 49]: 49-10: the unreadable-index second try runs only when a lookup in the index also fails, so another status failure is never called an unreadable index
- [Phase 49]: 49-10: a folder right below .claude/worktrees with files, no .git and no git record is refused and passed over by every snapshot; an empty folder is left alone
- [Phase 49]: 49-10: tags never hold a reflog-only commit (D-21); an amended or rebased commit also refuses removal, the safe direction
- [Phase 49]: Plan 49-11: claim.js adopt rewrites a dead claim's origin lines and at under claimed/TASK/adopting/, a mkdir lock sweepStale also takes before any reclaim; the sweep reads the record again under it, and a leftover lock reads unknown for a named human (CR-02, D-26)
- [Phase 49]: Plan 49-11: a reclaim removes every entry but adopting/ first and the lock last, so an adoption can never take the lock over a half-removed claim
- [Phase 49]: 49-12: a subtask the sweep or release returns carries one returned: <ISO time> line (markReturned), written through atomicWrite before the move; state-check counts the folder of a pending subtask with that line as claimed (WR-10, D-26)
- [Phase 49]: 49-12: wasReturned checks the time with a range regex and no Date, because state-check.js must name no clock (plan 45-04)
- [Phase 49]: 49-12: claim.js release TASK --keep pending|claimed settles a kept claim; without --keep it still changes nothing and exits 1 (WR-11, D-12, D-26)
- [Phase 49]: 49-12: the keep path removes the claim directory through removeReclaimedClaim, the adoption lock last; claim.js render-fault rows are scoped to renderNowRunning (claimRenderRenameFault)
- [Phase 49]: Phase 49-13: salvage-left lines carry fixed text only (REFUSED_REASON beside LEFT_OUT_REASON); a force-added ignored file's not-salvaged line counts like every left-out reason, the ignored WHERE PATH lines give none
- [Phase 49]: Phase 49-13: Workflow 17 step 4 starts the new agent in a fresh worktree (git worktree add -b <new-branch> .claude/worktrees/<name> HEAD) whenever a salvage-left line is still printed, and asks a named human at once when git cannot make it (D-29, D-30); a test runs the command as worded
- [Phase 49]: Plan 49-14: a ceiling fails closed and a default fails soft. parseBoundedRunConfig refuses invalid JSON, a non-object top level or bounded_run, and an unusable ceiling, and run-bounded exits 125 naming the file; an unusable default falls back with a note (WR-07, D-04 kept)
- [Phase 49]: Plan 49-14: BOUNDED_RUN_MAX_SECONDS = 2147483 caps every time value; parseTimeArg applies it before the ceiling, the parser refuses a longer ceiling and lets a longer default fall back, the validator reports either key (WR-08)
- [Phase 49]: Plan 49-15 (D-25, WR-09): a finished command's leftovers are reported, never stopped by run-bounded. One 'run-bounded: left running: ...; handle H' line comes before the last line, and the exit code stays the command's own. Only 'run-bounded.js --stop-left H' signals them, after proof: not the caller's own group, no running leader, and a witness with the same start time still in the group; a scope handle is refused while its run still goes.
- [Phase 49]: Plan 49-15 (IN-01): on the scope route, systemctl --user stop and reset-failed run after every kill and after a run that left nothing, until systemd no longer lists the unit; a scope holding leftovers is kept for --check-left or --stop-left, which clear it.
- [Phase 49]: Plan 49-16: an agent stops nothing a bounded command left running; it publishes a left-running: <task-id> observation and says so in the hand-back, and Workflow 17 step 8 has the Orchestrator check, stop by handle or record when to check again (D-25)
- [Phase 49]: Plan 49-16: REQUIREMENTS.md BOUND-03 names the left-running exception, landed in the same commit as the protocol (D-28)
- [Phase 49]: Plan 49-16: agents read run-bounded's last line, not exit 123/124, to tell a limit from the command's own exit (IN-02)
- [Phase 49]: Plan 49-17: the full run of b774bac7 failed the mkfifo census against a plan 49-15 test (real, not EDQUOT); b9d50f3e staged that FIFO through stageShapeOrSkip, and the full run of b9d50f3e on a clean copy gave 16551 tests, 16549 passed, 2 skipped, 0 failed, with every ubuntu CI gate at exit 0
- [Phase 49]: Plan 49-17: all 18 rows of 49-REVIEW-DISPOSITION.md are fixed, each naming its plan and fix commits and proven by passing tests by name in that run; WR-09 closed by reporting and an Orchestrator decision (D-25)
- [Phase 49]: 49-20: Workflow 05 step 8 'Write the move' became 'Record the move', so the SCTX-05 guard does not read the verb as a raw context write beside the new WR-05 git log span
- [Phase 49]: 49-20: a re-spawn of a returned worktree agent works in the folder its task's newest worktree: note names; while a salvage note of this session names main-checkout, every new agent starts in a fresh worktree (CR-01, D-32)
- [Phase 49]: Phase 49 plan 49-21: The refill's hold and step 4's count both read three or more, and refillHoldRule fails when the two wordings disagree, so neither can narrow alone
- [Phase 49]: Phase 49 plan 49-21: T-49-77 stays open in 49-SECURITY.md; closing it is left to the phase verifier and the security audit
- [Phase 49]: Workflow 05 step 8 spells the ticket placeholder <ID>, since <id> there names a note (plan 49-22)
- [Phase 49]: A ticket with no known working branch waits for the Architect's working-branch: note in folder <id>-branch, never a human (plan 49-22, D-34)
- [Phase 49]: Step 8 checks S with git cherry T <b> for the ticket's branches, replacing the review's merge-base --is-ancestor check (plan 49-22, CR-01)
- [Phase 49]: Workflow 17 `## Commit` keeps its frozen first paragraph word for word; the worktree records route is a second paragraph (49-23, WR-03, D-34)
- [Phase 49]: A worktree agent's records are committed through its worktree on its unprotected branch; the main checkout's branch is never switched (49-23, WR-03, D-34)
- [Phase 49]: 49-24: under delivery.flow: pr a landing from a fresh worktree pushes T with git push <remote> HEAD:<branch> to the ticket's first branch (ticket-to-pr, else the Architect's working-branch note, else the oldest worktree note)
- [Phase 49]: 49-24: under local-main, git worktree list --porcelain printing branch refs/heads/<target> is a missing check before any landing record (D-34)
- [Phase 49]: 49-24: the full suite was not run (orchestrator rule: targeted tests only); its result is UNKNOWN - verify
- [Phase 49]: D-35 (2026-12-19, user reply "b"): phase closed by decision after four gap-closure rounds; plan 49-25 not run; verification gaps_found 27/29 left standing with no override; round-5 CR-01, WR-01..WR-06, IN-01..IN-04 deferred to backlog 999.19; routing, not an acceptance
- [Phase 50]: 50-01: the baseline parse is checked by FAIL line count against each run's summary (1097, 1143); distinct names are 1095 and 1141 because two trace-render test pairs share one full name, kept with a count, not folded
- [Phase 50]: 50-01: the probe's shell: bash step ran on windows-latest (A2 holds); tracer evidence is probe run 50771417243; ci push run 50771169541 (head 02112029) is the run plan 50-02 reads for Windows-only skips by name
- [Phase 50]: 50-02: realPathNative (context-io) is the one native real path; upstreamGitOpen applies it to the source, the product root and git's top-level, closing C2 and Pitfall 1
- [Phase 50]: 50-02: relBelowRoot (context-io) is the one boundary predicate for a composed <root>/<rel> path; relOfPath and readTraceText call it, closing C1
- [Phase 50]: 50-02: the three cases running the released v3.0.0 state-check assert its C1 stop (exit 2) on win32; decided by the named human at the 50-02 checkpoint, option assert-v300-c1
- [Phase 50]: Plan 50-03 (D-07): the two run-bounded SIGTERM cases skip on win32 (W50-T184, W50-T185) and the Windows outside-stop residual is recorded in the run-bounded.ts header, docs/usage.md and .planning/todos/pending/windows-run-bounded-external-stop.md; decided by the named human at the 50-03 checkpoint, option option-a
- [Phase 50]: run-bounded starts taskkill by its absolute path (TASKKILL_EXE: SystemRoot || windir || C:\Windows, System32, taskkill.exe), never by a PATH lookup (WIN-03, T-50-10)
- [Phase 50]: uninstall.ts states every printed target in canonicalPathSpelling (COMMAND_TARGET), as install.ts does, so the doctor and the uninstaller print one text for one command on Windows
- [Phase 50]: The copyKit cpSync takes a copy-everything filter so Node 22 uses its JS directory walk; its C++ CpSyncCopyDir reads a non-ASCII destination in the ANSI code page on Windows
- [Phase 50]: The H0-H3 hand-written commands quote their path words; shellWords stays POSIX to keep checking the product's own quoting
- [Phase 50]: The kit-home-holding-* opencode-permission arm skips on win32 (W50-T186, W50-T187): a platform skip, Windows cannot make that file name
- [Phase 50]: 50-05: recover compares worktree and git top-level real paths through realPathNative on both sides, embedded from context-io on the recover row (C4, product)
- [Phase 50]: 50-05: recover lstatOrNull throws ENOTDIR for a path below a regular file on Windows too (WR-02, product)
- [Phase 50]: 50-05: runnable test homes set USERPROFILE beside HOME (C3); the mode-0 recover cases skip by measured chmod capability (W50-T188, W50-T189)
- [Phase 50]: Open Question 5: no undeterminable-home skip; with HOME and USERPROFILE both set to a missing path the home is undeterminable on windows-latest (diag probe 50896881288)
- [Phase 50]: The board-dashboard FORCE_WATCH_ERROR seam fires on the first event after every arming: on Windows arming child watches spent the once-per-process seam (W50-T029)
- [Phase 50]: check-role-rules shared-clone bounds are 460 s and 240 s, the slowest windows-latest run plus a half (W50-T030)
- [Phase 50]: Platform skips W50-T191 (a root of /) and W50-T192 (| in a folder name)
- [Phase 50]: Symbolic links work on windows-latest: the 16 symlink cases that returned early on win32 and the KIT-02 plants run and pass there (probes 50919900829, 50926333732); no symlink skip is kept
- [Phase 50]: D-16 platform-shape refusals that printed a row and returned are real ctx.skip calls with W50-T193/T194/T195; FIFO fixtures skip on Windows, link fixtures run
- [Phase 50]: A mode-0444 file refuses a write on Windows and a mode-0555 directory does not: W50-T200 runs there, W50-T199 skips, each decided by a premise after the case's own chmod
- [Phase 50]: Plan 50-08: the win32 link guards of the install test files are removed; windows-latest makes links and the 19 link cases pass there
- [Phase 50]: Plan 50-08: a mode-0444 row runs on Windows (the read-only attribute refuses the write); 0555-directory and mode-000 rows stay measured skips with their W50 ids
- [Phase 50]: Plan 50-08: packed-install keeps its win32 skip (W50-T100) because ci.yml's windows-latest packed-install job runs the same check
- [Phase 50]: Plan 50-08: the doctor spells the marker path with canonicalPathSpelling (W50-T211), found by windows-probe 50935508390
- [Phase 50]: W50-T109 (no Ruby) is not Windows-only: windows-latest has Ruby and the case ran there; the site stays (50-09)
- [Phase 50]: W50-T169 runs on every OS: windows-latest makes links and Git for Windows commits one (50-09, probe 50942473720)
- [Phase 50]: W50-T172 is a partial case: grammar answers asserted on every OS, only the no-git-call half needs the recording git (50-09)
- [Phase 50]: hooks/admission-guard.test.ts silent FIFO print-and-return triaged as W50-T218 and probed (50-09)
- [Phase 50]: Plan 50-10: W50-T123 and W50-T124 run on Windows; their condition is a measured NO_SH and windows-latest has sh
- [Phase 50]: Plan 50-10: the five reds of full run 50948194116 were harness faults fixed at their cause (W50-T242 to W50-T245, W50-T118); full run 50977787082 at f2fb4844 is green on both test legs
- [Phase 50]: Plan 50-10: the path-spelling census rule (t6) accepts a measured .isCharacterDevice() read as the guard before a /dev/zero link
- [Phase 50]: 50-11: the release gate requires test (windows-latest) beside test (ubuntu-latest) (REQUIRED_CI_JOBS, judged per job; WIN-02, D-01)
- [Phase 50]: 50-11: gate wait 250 min, largest honored 260, ci-passed timeout 270, from the slowest measured Windows leg 196m58s (run 50977787082) plus 50 (D-02)
- [Phase 50]: 50-12: the green ci push run on main is 51058299991 at a0718dc7 (both test legs success); 45-UAT test 5 records it as CI evidence, not a named human's acceptance (WIN-04, D-14)
- [Phase 50]: 50-12: WINDOWS.md reconciled from run 51058299991 through gsd-tools: 41 scan candidates, 26 fixed, 2 waived (193, 336), 8 open with a reason, 5 out of scope (WIN-05, D-10)
- [Phase 50]: 50-13: W50-T246 is a platform skip: the three record-truth L1 pointer cases call ctx.skip on windows-latest, proven in probe 51145796352
- [Phase 50]: 50-13: the silent-skip census holds 37 open sites in 15 files as an upper bound per file; plans 50-14 and 50-15 lower it and 50-15 deletes it; WIN-01 stays open
- [Phase 50]: 50-14: 13 of the 14 frontmatter Ruby-loader sites are whole cases and call ctx.skip with W50-T252; three scripts/ sites are tagged instead because the case had asserted its own behaviour first
- [Phase 50]: 50-14: the silent-skip open list holds only the 13 install/ sites; the eight scripts files are proven on windows-latest in probes 51186856596 and 51185974395 at 547ef9fa; WIN-01 stays open for 50-15 and 50-16
- [Phase 50]: 50-15: of the 13 open install/ sites, 10 are whole cases and call ctx.skip (W50-T255 to W50-T258) and three are partial arms tagged in SKIP_CENSUS_TAGGED; the nine files are proven on windows-latest in probes 51191052973 and 51193442606 at c229cc09
- [Phase 50]: 50-15: the silent-skip census has no open list; any untagged site in any tracked test file outside scripts/e2e/ is red; WIN-01 stays open until the ci run on main in plan 50-16
- [Phase 50]: 50-16: the closing run is ci 51307278980 on main at 8a4681f5, both test legs success; 820 Windows-only skips each with a triage line, 0 printed skip rows without a W50 id, the census passed on both legs; T-50-33 and T-50-36 closed, WIN-01 complete (CI evidence, not a named human's acceptance)
- [Phase 50]: 50-16: ledger row 321 is waived on W50-T246 (platform); the plan's human-check over the six skip-census tags and the waive reason is still open
- [Phase 50]: 50-17: the silent-skip census has two more rules (vacuous-return, literal-skip-assertion); no tag, file, case or helper is exempt from them; they named 12 sites on the code of 9bf7e1af and name none now
- [Phase 50]: 50-17: the two gap cases of 50-VERIFICATION are reported skipped on windows-latest (W50-T262, W50-T263; probe 51609229793); WIN-01 and T-50-36 stay open until the phase verifier passes
- [Phase 50]: 50-18: run-bounded prints `process tree killed` only when that is known (command ended, and group empty, scope gone or empty, or taskkill exit 0); otherwise the line says the tree may still run, with the pid; exit codes unchanged (probe 51624564042)
- [Phase 50]: 50-18: the recorded Windows residual that an outside stop of run-bounded leaves its command running is doubtful (Node ends a non-detached child with its parent); UNKNOWN - verify, left for a named human, see deferred-items.md
- [Phase 50]: 50-19: WR-01 was a real fault, reproduced on windows-latest (probe 51625829022) with a temporary folder named tmp-é-ñ; the installer's render copy now has the copy-everything filter
- [Phase 50]: 50-19: the ci test job stops after 240 minutes, a failed report upload cannot fail a leg, and the Windows probe refuses a missing, excluded or unread file and a filter that ran no test
- [Phase 50]: 50-20: the closing ci run 51636620020 on main (bf85c80e) is green on both test legs, with the two gap cases skipped by name on windows-latest; WIN-01, T-50-36, threats_open and nyquist_compliant stay open until the phase verifier passes
- [Phase 50]: 50-20: no typed name was given, so the six skip-census tags and the waiver of WINDOWS.md row 321 are still open
- [Phase 50]: 50-20: an intermittent Windows red in note-read-sites (ci run 51609233501) is recorded as open, not fixed; likely cause, not measured: directoryIdentity compares a 64-bit file id read as a plain number (deferred-items.md)
- [Phase 50]: Plan 50-21: the intermittent red is W50-T269, a product fault; directoryIdentity reads folder ids with bigint (ed1a2ae9), and the red was not skipped
- [Phase 50]: Plan 50-21: the gate for plans 50-22 to 50-24 is go (measured pair), windows-probe 51684283503; that rounding caused ci run 51609233501 stays inferred
- [Phase 50]: Plan 50-22: readUserFile (0e35a7b8) and the host-protection config read (a2f27a69) compare file ids with bigint, so a swapped file whose id rounds to the first one's is refused (W50-T269); windows-probe 51709391709 green
- [Phase 50]: Plan 50-22: install.ts keeps its plain-number compare of dev, because dev is not the 64-bit file id; 50-TRIAGE.md lists every read of ino and dev with its outcome
- [Phase 50]: On the POSIX route with no systemd scope a known stop of run-bounded reads `process group killed`; in a scope and on Windows it still reads `process tree killed` (50-23, WR-06)
- [Phase 50]: The plan 50-03 decision (option-a) stays word for word; probe 51716637629 showed that an outside stop on Windows ends the command and leaves a detached process it started, and the notes point the named human to item 4 of 50-VERIFICATION (50-23, WR-08)
- [Phase 50]: Plan 50-24: the closing run is ci 51760916536 on main (3f24ee07), both test legs green; ledger row 340 (W50-T269) is marked fixed on the staged cases and the plan 50-21 measurement, not on that green run alone
- [Phase 50]: Plan 50-24: WIN-01, T-50-36, threats_open, the 50-SECURITY status and nyquist_compliant stay open until the phase verifier returns passed; the human items of 50-VERIFICATION stay open for /gsd-verify-work
- [Phase 51]: 51-01: delivery.model is compared with flow, merger and push_main and never fills in a key; the refused branch-name prefixes are matched without letter case
- [Phase 51]: 51-02: --pr-base prints its own integration-base line (met, not met, UNKNOWN - verify); the strict table, the counts and the exit codes do not change
- [Phase 51]: 51-02: a merge-commit conflict counts even from a ruleset the account can bypass; a floor item counts only from a source it cannot bypass
- [Phase 51]: 51-03: under integration-branch 22 push rules for force pushes and pushes that name pr_base replace the 3 broad ones; the gh pr merge rules stay (74 rules)
- [Phase 51]: 51-03: a push rule of an earlier pr_base or model is found through the ledger and its shape, reported as left, and never removed by the installer
- [Phase 51]: 51-04: Workflow 05 step 7 finds the base by the base's own copy of delivery on the clone's remote branches, and reads the fetched base as a third copy; model, pr_base and target must agree in all three
- [Phase 51]: 51-04: step 8 keeps model, pr_base, target and merge_style of the merge base, and an added or removed key counts as changed under every model
- [Phase 51]: 51-05: under integration-branch every landing, push and pull request command of Workflow 05 comes after the three base checks of the same landing; the integration branch is pushed by its full ref name without push_main
- [Phase 51]: 51-05: a branch that brings base changes lands with a merge commit or a fast-forward on both routes and is never rebased; PA-1, PA-2 and PA-3 are in the kit text as rules and still wait for a human ruling
- [Phase 51]: 51-06: Workflow 04 checks before the first commit that a ticket branch holds the landing branch, for every host; the first push gives its full destination, and under integration-branch it comes after the base checks and the look for another held ticket
- [Phase 51]: 51-06: Workflow 12 takes a ticket into a release only when the commit that landed it is in the release commit; the search uses --topo-order. PA-1 and PA-3 are in the kit text as rules and still wait for a human ruling
- [Phase 51]: 51-07: Workflow 21 is written as a draft in the phase folder; a batch is one frozen branch and one pull request that a human merges, and a move passes the checks of a creation
- [Phase 51]: 51-07: after the human's merge the remote integration branch is taken in before the fast-forward from the base; no agent merges the base in outside a ticket. PA-6 is in the draft as a rule and still waits for a human
- [Phase 51]: 51-08: Workflow 21 is in the kit as the 22nd workflow, with the text of plan 51-07 unchanged; every count moved to the number its gate printed
- [Phase 51]: 51-08: the seven stop bullets of Workflow 21 carry no checkpoint tag, because no dial value lets an agent go past any of them (WORKFLOW_STOP_BULLET_COUNT 76)
- [Phase 51]: 51-09: on an empty remote a human creates the base with a push of the first commit, because an agent never pushes to pr_base
- [Phase 51]: 51-09: under github-flow a default branch other than main is written as target, because the default target is main
- [Phase 51]: 51-10: the host setup guide pairs an agent identity of its own with all approval lines of the checklist; RES-1 and PA-4 stand in it as a known limit and as an option, open to a human
- [Phase 51]: 51-10: a red ticket-reader census was answered by rewording one sentence of Workflow 21, not by a new exemption
- [Phase 51]: Plan 51-11: findings stand in 51-11-RED-TEAM.md only, so that plan 51-12 works alone first; counts of pass 1: 47 held, 24 gaps (2 high), 8 residuals (1 high)
- [Phase 51]: Red-team pass 2: R-51-01 goes to the human in 51-14 and not to the fix slot, because D-15 itself asks for the sentence that the finding questions
- [Phase 51]: Red-team pass 2: when the two passes differ, the merged list takes the higher severity; every disposition in it is a proposal
- [Phase 51]: Fix slot (51-13): five red-team items fixed (R-51-02, R-51-03 text part, R-51-08, R-51-12, R-51-06), then stopped at the plan's limit; R-51-05 and the new R-51-49 closed by the edit for R-51-06; 46 rows stay open and none is accepted
- [Phase 51]: Fix slot (51-13): the read that closes R-51-02 adds one fetch before an agent's gh pr merge in repositories without the model too; R-51-54 asks a human to confirm or drop it. RES-1 stays open (R-51-50, R-51-09, R-51-51)
- [Phase 51]: Olger accepted RES-1 and PA-1 to PA-6 (51-14-RULINGS.md); PA-6 goes further than D-12
- [Phase 51]: Olger changed the wording of D-15 (R-51-01): a direct push of an open batch's commits with 0 approvals is UNKNOWN - verify on a host
- [Phase 51]: Olger ruled that a human merges every ticket that changes a CI file under integration-branch (R-51-52), an exception to D-06; the gap round builds it
- [Phase 51]: Olger ruled that releasing a held ticket covers one landing only (R-51-21), and that a batch never moves by a part of the landed work (R-51-43)
- [Phase 51]: Olger accepted R-51-45 as open, separate work; R-51-52 and 29 more items go to one gap round, so phase 51 is not complete
- [Phase 51]: 51-15: R-51-53: reads of the integration branch in Workflows 04, 05, 12 and 21 use refs/heads/<target>; the first argument of the upstream check stays short, because git refuses the full name there
- [Phase 51]: 51-15: R-51-27: the decision note of Workflow 00 step 12 is where the lookup finds the remote that the human named
- [Phase 51]: 51-15: PA-16 is still open, no human has ruled on it: a setting that stands twice in one copy stops a landing under integration-branch only
- [Phase 51]: R-51-52 (51-16): under integration-branch a named human merges each ticket that changes a CI file, the one exception to D-06, by the ruling of 2026-12-27; a changed script that an existing CI file calls is not found
- [Phase 51]: R-51-10, R-51-18, R-51-17 (51-16): merger human ends in one local command a human runs; under the model a changed ask-rule file or a looser checkpoint is a missing check; no text in a ticket or a comment changes a gate, a setting or the merger. PA-7 to PA-11 and PA-15 stay open
- [Phase 51]: Plan 17: every look of a push and the push itself use one commit id, taken before the first look (R-51-22)
- [Phase 51]: Plan 17: an old copy of a deleted integration branch still counts in the ancestor check, and a named human says whether its work stays or goes (R-51-19)
- [Phase 51]: Plan 17: after a rewrite of the remote integration branch a named human says which history holds and runs the commands; the old commits keep a name (R-51-29). PA-17 stays an open planner assumption
- [Phase 51]: Plan 51-18: a batch branch without a pull request is never used again, and a push that did not make the branch opens no pull request (PA-12 stays open)
- [Phase 51]: Plan 51-18: a release looks for the word revert after each landing, because the ancestor check passes for reverted work (PA-14 stays open)
- [Phase 51]: Plan 51-19: the guide says that the git host holds a rule only as long as the agent's account cannot change it, and that no ask rule matches such a call (R-51-16)
- [Phase 51]: Plan 51-19: the guide asks for a host rule against force pushes and deletions on the integration branch and the batch branches; no ask rule was added, because D-15 settles them (R-51-15)
- [Phase 51]: The release check also asks whether the landing line stands in the release; this closes what was left of R-51-20 and R-51-40 (51-20)
- [Phase 51]: The last red-team pass found 14 gaps, none critical or high: 12 fixed, R-51-61 and R-51-64 deferred, none for the human (51-20)
- [Phase 51]: Plan 51-21: the closing run on the gap round's text has 17171 tests, 0 failed and no new failure against the baseline; every requirement has a proof from that run
- [Phase 51]: Plan 51-21: nothing is asked of a human now; PA-7 to PA-17 stay open and go to the phase UAT, together with the two manual checks
- [Phase 51]: Plan 51-22: without a written delivery.target and without a local main, <target> is the repository's own default branch; Workflow 05 step 7 holds the one rule (51-CR-01, D-25 of the user)
- [Phase 51]: Plan 51-22: a clone that lacks the landing branch makes it from the remote copy before anything reads it or starts from it; PA-18 and PA-19 are open planner's readings (51-WR-03)
- [Phase 51]: Plan 51-23: a ticket brings base changes when it shares a commit with the base that the landing branch lacks, asked for each commit of git merge-base --all, so a moved base no longer leads to a squash (51-WR-01, G-51-02)
- [Phase 51]: Plan 51-23: Workflow 21 takes in a ticket merged on the host in step 2, and the daily sweep fetches, reads both copies and starts it for a reason of step 3 (51-WR-02, G-51-01)
- [Phase 51]: Plan 51-23: a human's merge of a held ticket's own pull request ends the hold for the integration branch only; the batch waits for the word (51-WR-05, D-26 of the user)
- [Phase 51]: Plan 51-24: the setup, the commit convention and the config reference point to the one rule of Workflow 05 step 7 for a missing delivery.target, and the branch that was found is in the protected set (51-CR-01, D-25 of the user)
- [Phase 51]: Plan 51-24: in a repository with no commit yet the setup suggests the unborn HEAD and writes the setting once that branch exists; that a human makes the empty first commit is PA-20, an open planner's reading
- [Phase 51]: Plan 51-24: the grammar refuses a target and a pr_base of which one starts with the other one and a slash, by one finding that names both keys (51-IN-01)
- [Phase 51]: Plan 51-25: the human re-runs the installer on the branch of the setting before the commit, and the changed files, such as .claude/settings.json and .grugops/install.json, go into that pull request; the look of Workflow 05 step 8 is unchanged (51-WR-04)
- [Phase 51]: Plan 51-25: the changelog tells a user what D-25 means for merger agent and push_main true without a target; nobody has asked the human about that consequence by name
- [Phase 51]: Plan 51-26: the closing run after the second gap round has 17246 tests, 0 failed and 20 skipped, no added command pushes, merges on the host or writes pr_base, and the review disposition shows seven fixed findings
- [Phase 51]: Plan 51-26: PA-18, PA-19, PA-20, what D-25 means for merger agent and push_main true, and the batch start by the daily sweep are named to the human as open; no human has ruled on them
- [Phase 51]: Plan 51-27: without a written delivery.target and without a local main, Workflow 05 asks the remote first: its main, else its default branch (D-25, D-28). Copies in the clone count only when the remote does not answer. PA-21 stays open.
- [Phase 51]: Plan 51-27: a branch name from a remote is checked against the target rule before a command holds it (51-W-1).
- [Phase 51]: Plan 51-28: setup asks a human for the first commit after every answer but integration-branch, also after a mix and without an answer; without an answer it writes no setting and suggests main (51-WR-08). PA-19 and PA-20 stay open.
- [Phase 51]: Plan 51-28: under integration-branch the setup keeps .grugops/install.json out of the commit, and git check-ignore on that very file decides on the ignore line (51-WR-06). The installed Claude Code adapters still hold a machine's kit path.
- [Phase 51]: 51-29: nothing is asked of a human before the verification; the closing run has no failing test, and no added command changes the remote or writes pr_base
- [Phase 51]: 51-29: PA-21, IN-02, three states without a landing record, and the overwritten installer record are named to the human as open
- [Phase 51]: 51-30: Workflow 21 asks each branch whether it tracks the installer's record before anything moves, and makes the local integration branch without a checkout (51-WR-11, G-51-04)
- [Phase 51]: 51-30: when the fast-forward does not take the record out, a named human does it in a new folder; PA-22, PA-23 and the limit T-51-175 are open, and no human has ruled on them
- [Phase 51]: Workflow 00 settles the installer's record before the first commit and after every answer; that a tracked record is taken out after answer 3 only (PA-25) is an open planner's reading
- [Phase 51]: In a folder without a commit the setup asks the remote first and continues its commits (PA-26, an open planner's reading)
- [Phase 51]: A target or pr_base that breaks the name rule is a stop, and the commit guard adds the default branch from the copy in the clone (PA-24, an open planner's reading)
- [Phase 51]: 51-32: the closing run after the fourth gap round has no failing test (17352 tests), and no added command changes the remote or writes pr_base, so nothing is asked of a human before the verification
- [Phase 51]: 51-32: PA-22 to PA-26, T-51-175 (rated high, holds the security gate), IN-02 and IN-03 are named to the human as open; none is ruled on
- [Phase 51]: 51-33: Workflow 00 tells a staged install record from a tracked one by HEAD and the index and takes it out before any commit. That the agent empties the index of a folder without a commit itself (PA-27) is an open planner's reading
- [Phase 51]: 51-33: the switch of a folder without a commit carries --no-overwrite-ignore, so git names an ignored file instead of replacing it (deviation, Rule 1)
- [Phase 51]: 51-33: the commit guard stops while no branch is checked out, except in the agent's own rebase (PA-28, open), and looks at the index for the install record before each commit (PA-29, open)
- [Phase 51]: Plan 34: an older branch takes the integration branch in outside the person's folder before it opens there (T-51-175, mitigated by a text); PA-30 and PA-31 are open planner's readings
- [Phase 51]: Plan 34: Workflow 21 names the human's own commands, without a fetch, for the work of a deleted integration branch (51-WR-16)
- [Phase 51]: Closing run after the fifth gap round (51-35): 17421 tests, 0 failed; 18 of 20 review findings fixed, IN-02 and IN-03 open. PA-7 to PA-31 are open planner's readings; T-51-175 is fixed by a text and not accepted

### Pending Todos

- [2026-11-29] [general] Bound agent probes and clean up after a second OOM kill — [todo file](.planning/todos/pending/2026-11-29-bound-agent-probes-after-second-oom-kill.md) — Needs Suggested approach (TBD in planning):.
- [2026-12-16] [general] Define a branching model with multiple options — [todo file](.planning/todos/pending/2026-12-16-define-a-branching-model-with-multiple-options.md) — Needs TBD. Shape it in discussion. Candidate directions:.
- [2026-12-05] [security] Repeat the 47-15 red-team attacks on Codex CLI, OpenCode, GitHub Copilot CLI and Pi (R-11) — [todo file](.planning/todos/pending/47-red-team-other-hosts.md)
- [2026-12-05] [workflow] Detect a role spawn that skipped Workflow 17's enqueue and claim steps (flag 2) — [todo file](.planning/todos/pending/47-wf17-claim-on-spawn.md)
- [2026-12-15] [agent-factory/roles/orchestrator.md, install/host-tools.ts (sub-agent sets), agent-factory/roles/consultant.md] Explore a dynamic role agent the Orchestrator writ… — [todo file](.planning/todos/pending/dynamic-role-agent.md)
- [2026-12-15] [install/install.ts (closing notes), README.md step 1] Point users at the config reference from the installer notes and the README — [todo file](.planning/todos/pending/factory-config-reference-pointer.md)
- [2026-12-15] [agent-factory/ (roles, workflows), AGENTS.md, install/ (adapters)] Run a harness audit for improvement ideas — [todo file](.planning/todos/pending/harness-audit.md)
- [2026-11-27] [scripts/upstream-git.ts] Run the 45-06 graft-protection check on Windows git when Windows support is added — [todo file](.planning/todos/pending/windows-graft-check-45-06.md)
- [2026-12-15] [.github/workflows/ci.yml, install/*.test.ts, scripts/runnable-ref/*] Make the CI `test (windows-latest)` job green, or decide to drop it — [todo file](.planning/todos/pending/windows-test-job-red.md)
- [2026-11-27] [agent-factory/workflows/00-bootstrap-greenfield.md, agent-factory/workflows/20-upstream-sources.md] Give the bootstrap UNKNOWN - verify stack item … — [todo file](.planning/todos/pending/wr10-bootstrap-unknown-stack-item.md)

### Blockers/Concerns

- ⚠️ [Phase 29.2] Windows delivery path UNOBSERVED: mirror spawn / `process.execPath` launch / `rmSync` retry cleanup (WINDOWS.md rows 105-107) and the destination-hazard guard's symlink + junction shapes (row 115; 5 of 7 write-bound cases skip on win32) were passed in UAT by user override, not by a Windows run. Owner: Phase 33 `windows-latest` leg.
- ⚠️ [Phase 30] `scripts/frontmatter.test.ts` D-49 corpus control had been RED since 7d52ee0 (2026-08-21) on a 29.1 verification doc's escaped scalars, unnoticed through all of Phase 30's "full suite green" claims; fixed 2026-09-07 by rewriting the doc. The authority refused `\"\\n\"` as `\n`, which hints at a double resolution — probe RED-first in the next frontmatter round.

[Issues that affect future work]

**Open — v3.1:**

- **[Phase 44] Reader unrun on other hosts and Windows** — `upstream.js` has no live run on Codex CLI, Antigravity CLI, OpenCode, Copilot CLI, Pi or Windows (44-UAT.md test 5, deferred). It fails closed with `UNKNOWN - verify`.
- ~~**[Phase 45] Graft protection unrun on Windows**~~ Resolved in Phase 50 (WIN-04): the case runs unskipped and passes on `windows-latest` (ci runs 51058299991 and 51760916536; 45-UAT test 5).
- ~~**[Phase 50] Two text fixes due before release 3.2.0**~~ Resolved 2026-12-26 in quick task 261225-pc2 (0ad0c650, a81257a0): the run-bounded clause on Windows stop signals (WR-10, backlog 999.20) and `process tree killed` said while a nested run still runs (WR-09, backlog 999.21).
- **[Phase 44] `InstructionsLoaded` hook silent on Claude Code 2.1.329** — the UP-05 nested-load item was accepted on transcript evidence; later red-team rounds need another instrument.
- ~~**[v3.1] npm name `grugops` unclaimed**~~ Resolved in Phase 46: `grugops` is published (3.1.0-rc.0 by hand, then rc.1 and rc.2 through trusted publishing; dist-tags latest 3.1.0-rc.1, next 3.1.0-rc.2 on 2026-12-02). Phase 48 published 3.1.0: dist-tags `latest` 3.1.0, `next` 3.1.0-rc.3 on 2026-12-15 (48-12-SUMMARY.md).

- ~~**[Phase 47] Stale Antigravity text (WR-09, advisory)**~~ Resolved in Phase 48: plan 48-03 fixed install/README.md (0a52932a), and plan 48-13 updated CLAUDE.md lines 104, 136 and 153 with the wording the maintainer chose (apply-all, 2026-12-15; 2de9ac29). WR-09 is `fixed` in 47-REVIEW-DISPOSITION.md. Was: install/README.md's "Degraded" tier (about line 2500) and CLAUDE.md lines 104 and 136 still say the Antigravity CLI sub-agent path failed and stays `UNKNOWN - verify`, after its live pass on 2026-12-07 (1.5.25). The registry, catalog and usage table are correct. CLAUDE.md is the user's instruction file: its wording needs Olger's approval (47-REVIEW.md, 47-REVIEW-DISPOSITION.md).

**Open — carried into the next milestone:**

- **[Phase 42] Four open code-review warnings, advisory** (42-REVIEW.md re-run 2026-11-17, `42-REVIEW-DISPOSITION.md`): WR-01 plugin real-path containment covers only a manifest `skills` path, not the default `skills/` folder or per-skill links; WR-02 an unresolvable `skills` path gets a false refusal reason; WR-03 the `claude --version` probe fails with ENOENT when `HOME` does not exist; WR-04 a CR-02 test fails under a long TMPDIR. Four Info items (IN-01..IN-04) also open. defeats SKILL-05 (verification 5/5).
- **[Phase 38] Board stays over budget on a migrated real repository** — a code span holding `<!-- RUN -->` in Done row ABC-109 is read by the phase 37 state rules as an HTML comment, so the Done roll is skipped (`install --migrate` notes it, `state-roll.js` exits 2); the board stays at 221,821 bytes against 24,576, and leftover header comment blocks plus 190 long rows keep it over budget even after a roll. Whether a code span counts as a comment is `UNKNOWN - verify`. Logged open in `deferred-items.md` (finding C of 38-DOGFOOD.md).
- **[Phase 38] Trace order depends on which context root holds a task** — `collectTraceNotes` reads the live root, then the archive root, so a move between roots can reorder a trace file; every install arm that moves a folder now renders the trace afterwards, but a move by hand or by a later tool leaves it stale until the next render (`state-check` reports `trace-stale`). Order-independence changes the phase 37 trace model; logged open in `deferred-items.md` (finding B).
- **[Phase 38] Five open Info review findings** (38-REVIEW-DISPOSITION.md): IN-01 `parseNfrIndex` embedded but unused, IN-02 a literal U+FEFF in the source, IN-03 docs say the traceability matrix is "split" while the code archives it and renders a fresh trace, IN-04 removing a trailing `_Updated:` line drops the board's final newline, IN-05 duplicate refusal for a linked `.grugops/context/` with `--archive-done-context`.
- **[Phase 37] Open code-review warnings, accepted at UAT (2026-10-27)** — WR-15 (state-check prints ROLLABLE for a board that state-roll refuses: a non-UTF-8 board or an in-root `archive/board-done.md` link; not a regression) and WR-16 (a pre-existing `tools/grugops/package.json` without `"type":"module"` is kept, install exits 0, every program then fails to load). Both stay open in 37-REVIEW-DISPOSITION.md. CI reachability of the own-tree gates stays deferred to backlog 999.12.
- **[Phase 36] Open code-review warnings** — WR-01 (old-spelling gate misses end-of-path and `_plans` forms), WR-02 (`check-state-paths` passes vacuously from a subdirectory), WR-03 (uninstall banner lists `.grugops/` as preserved, then removes `.grugops/install.json`), plus IN-01..04, all open in `36-REVIEW-DISPOSITION.md`. WR-04 (two-root `--migrate` dead end) is pinned to Phase 38 SC 6 / MIGRATE-04. 36-VALIDATION.md is still draft (Nyquist audit not run).
- **[v2.0] `windows-latest` CI leg is RED** on 3 test files (9 failures). 7 are harness/fixture artifacts (path-separator assertions, a CRLF token, a symlink-privilege fixture, an unbuildable old-layout fixture cascading into 2 more); 2 are a real Windows limitation of the ubuntu-scoped freshness mirror-rebuild. **Zero failures in the v2.0 substrate.** MIGR-04's Windows case is *unverified, not disproven* — its test fails as a cascade of the unbuildable fixture (empty output = the migrate never ran). The cross-platform-including-Windows constraint makes fixing this a standing obligation, not optional.
- **[v2.0] `orchestrator.md` is 7562B against a 7165B `guard_role_size` WARN threshold and grows every phase** — it is the PAR-01..04 coordinator spine, so accretion is structural, not incidental. Five other roles (brownfield-mapper, frontend-ui, greenfield-mapper, qe-e2e, security-nfr) also sit near the ceiling. Advisory today (`check-foundation-guards` exits 0); a hard FAIL on the current trajectory. Trim or split **before** adding to it.
- ~~**[v2.0] `CLAUDE.md` drift**~~ — resolved in v3.0: Phase 28 removed the handoff/router text, and Phase 43 (STORY-05) and 43.1 (IN-04) made it name the shipped `/grugops` commands and `grugops-orchestrator`.
- **[v2.0] GAP-D1** — the A3/DOG-02 retirement flip and its coupled `examples/03-ticket-to-pr.md` edit wait on ONE captured live dual-path run on an authed box. A loud-skip is never a capture (D-01/D-02); cost never gates it (D-11). Oldest open item in the project.

**Standing invariants — violate these and something silently breaks:**

- **[v2.0] Verify-before-write is an un-dialable floor.** Nothing enters the shared context without a real, non-self verification stamp. The governance dials add friction *above* this floor; no dial value, typo, or corrupt config may drop below it — the hook fails closed on any non-canonical `human_admission` value.
- **[v2.0] One authority per predicate.** If two code paths decide the same question (note boundary? finding? high-severity role?), they *will* drift, and the drift is the exploit — this cost 13 green-suite-insufficient catches to learn. Export one authority; make both consult it. Never ship a detector whose accept-set is narrower than the parser's.
- **[v2.0] A safety invariant is not closed by a green suite.** Closure requires a structural fix + ≥2 *independent* red-teams + reproduction of the bypass (D-12). Price these rounds into the phase estimate.
- **[v1.2] Migrate/update is the highest-blast-radius surface** — it runs irreversibly on the user's repo. Never delete-first; rename-to-backup; deletion only behind `--prune-old-kit`; bounded marker-strip; RED harness first.
- **[v1.2] Config-dial regressions cut both ways** — a capability with no dial over-taxes solo users; an enterprise gate that is prose-only is skippable. Every capability needs a lean default plus a mechanical enterprise escalation.
- **[v1.2] Voice discipline** — security findings, test-integrity verdicts, and data-loss warnings are clear professional English; role prompts keep terse grug voice (the token-economy mechanism). `guard_voice` enforces both directions.
- **[v1.2] Single-source drift** — content lands ONCE under `agent-factory/`; adapters stay pointer-sized; gate changes go only in `05-pr-quality-gate.md`.
- **[v1.1] LLM-in-prose anti-pattern** — NO role/workflow/SKILL body/AGENTS.md may name `$GRUGOPS_HOME`. Only `${CLAUDE_PLUGIN_ROOT}` expands inline (plugin form); arbitrary env vars are dead strings in prose. The adapter holds the only env-var reference; the installer materializes the absolute path.
- **[v1.1] Config location** — per-repo config is `.grugops/factory.config.json` (SHOME-02 LOCK), install marker/version stamp in `.grugops/`. The older repo-root recommendation is SUPERSEDED.

**Resolved during v2.0:**

- ~~[v1.2] WR-05 spawn-grant regeneration hazard~~ — **retired in v1.2, then deliberately inverted in v2.0.** The original v1.2 closure, retained verbatim because the Tier-1 `oracleWr05Wording` oracle asserts these three beats across all four tracking docs:
  - The `Agent` spawn grant was **dropped** from both packaging templates in **Phase 8**.
  - It was then guarded mechanically by `guard_wr05` (`scripts/check-foundation-guards.ts`) in **Phase 10**.
  - It was **re-verified GREEN** after the **Phase 11** 16-role persona rewrite, proving the overhaul did not silently re-arm sub-agent spawning.
  - **v2.0 reversed the underlying decision for Claude Code (PAR-04).** `guard_wr05` was inverted from "no role grants `Agent`" to "**exactly one coordinator** grants `Agent(<allowlist>)`", proven RED against the committed `.js` and flipped atomically with the packaging templates + docs catalog. A phase code-review caught the inverted guard mis-reading a fenced coordinator example as a live coordinator; fixed structurally with fence-stripping + exactly-one-coordinator cardinality. **Do not reintroduce a "no spawn anywhere" assertion — it is now wrong.** The four non-Claude-Code CLIs keep sequential no-spawn role-load, and the 5-tool tables are intentionally asymmetric (the oracle asserts that too).
- ~~[v1.2 Research flags]~~ — all three resolved in their phases (ASVS 5.0.0 pinned, Playwright pins verified, frontmatter completeness confirmed by the catalog generator).
- Pre-existing (NOT from 27-30): a UTF-8 BOM before the opening delimiter reaches the legitimately-keyless SUCCESS arm in parseFrontmatter, with or without a directive. Zero live exposure; logged in 27 deferred-items.md as a round-5 decision.
- scripts/validate-agent-factory.ts is NOT a spawn-grant surface (0 occurrences of 'spawn' or 'frontmatter'); the round-7 review's 'validator printed ALL CHECKS PASSED' is therefore not a bypass of the validator, and 27-43's acceptance criterion for that half is unsatisfiable as written. Decide in 27-44/45 whether the validator should consult guard_wr05's verdict or whether the criterion is retired.
- OPEN LIVE BYPASS found by 27-47's own red team on the POST-FIX build: BLOCK_INDICATOR is applied at exactly one of the places YAML allows a block-scalar header, so a nested |/> scalar's literal content goes through stripComment and the item boundary — a leading # hides a token and a leading - invents a name. Families G and G2 print ALL CHECKS PASSED at exit 0 on a mirror of 6891699, planted on both distribution twins of the non-coordinator skill plan. PRE-EXISTING (byte-identical against 62b8b53). Full seven-row table, loader column, gate transcripts and the measured false-red cost (4 of 1149 tracked files) are in deferred-items.md.
- 27-49 red team: family G/G2 (nested block-scalar header) is STILL a live silent-no-grant on this build, and the new ledger-derived expressibility floor cannot cover it — the ledger records CLOSED failures only. Round 10 must close family G and add the axis member in the SAME plan.
- Phase 27: the nested-block-scalar family G/G2 is a LIVE silent-no-grant bypass, re-measured OPEN on the 27-50 build with its libyaml column and recorded in deferred-items.md. BLOCK_INDICATOR is applied at exactly one of the places YAML allows a block-scalar header. Round 10 owns it.
- Phase 27 REQUIREMENTS.md over-claims: KIT-03 and SPAWN-04 are marked [x]/Complete while 27-VERIFICATION.md records both FAILED and family G/G2 remains a live silent-no-grant bypass. SPAWN-02 is marked Gaps Found while the verification records it VERIFIED. Pre-existing; 27-50 deliberately did NOT run requirements.mark-complete. Correcting the rows is a verification-record decision.
- Family G/G2 (a block-scalar header at a NESTED position) remains a LIVE silent-no-grant bypass reaching check-foundation-guards at exit 0 — re-measured on the 27-51 build. Owned by 27-52.
- 27-59: three of round 11's six source edits (27-55, 27-57's 4th reference application point, 27-58's blank line) are NOT pinned by the shared D-52 corpus — each caught only by its own dedicated axis; recorded OPEN with named owners
- 28-08 blocking checkpoint: D-22 part 3 unsatisfied — two independent red teams against commit a290ee7 were not commissioned (no agent-spawning tool). Human must approve closure or defer to Phase 30.
- LANG-08 re-baseline half UNMET: byte ceilings still encode the 2026-06-10 baseline and describe a pre-rewrite kit (headroom 1,069 B larger than the rewrite earned). Ratchet-down values ready in docs/audit/29-ceiling-rebaseline.md.
- 29-25 must state an exemption for a heading RECOGNISER: the derived locator-site scan over check-imperative-lexicon.ts reports ONE member (HEADING_LINE), not the zero 29-24's acceptance criterion asserts.
- LANG-07 not fully closed: V-29-29-01 — generate-catalog.ts:87 and generate-role-adapters.ts:127 answer the section-extent question through a fence-blind new RegExp lookahead. Derived and pinned two-sided by check-foundation-guards.test.ts; remedy is code (rewire both onto the shared authority), not a constant.
- LANG-04 is marked Complete in .planning/REQUIREMENTS.md (set by 29-45's docs commit d5360dc via requirements mark-complete) against the round-5 verifier's explicit 'stays Gaps Found'; LANG-07 is Gaps Found against its 'can move to Complete'. Exact inverse. Recorded as V-29-47-05; the verifier owns the correction.
- V-29-49-01 (29-49): the one-read invariant has no behavioural witness the test harness can construct — the exemption document is a DERIVED scan member, so every mirror where the two reads could disagree is one where the document has left the scan set (measured: kit 99 not 100). A source-shape case ships instead, mutation-proven twice. Round 7 owns the remedy.
- V-29-50-01 — the unmeasured-external-assertion CLASS remains OPEN: 4 false prose sites about git's classifier corrected in 29-50 (3 of them named by no review), 0 live instances remain, but no mechanism detects an unmeasured claim about an external tool
- V-29-51-01: the LANG-07 owner classifier's alias closure is module-wide and scope-blind and matches a name as TEXT; two locals named a/b widened the derived set 26->44 and manufactured a false site. Worked around by renaming; the classifier is unfixed.
- Plan 29.1-23 must_haves truth 1 is NOT satisfied as written: resolveModels still throws on four input classes (WINDOWS row 95, deferred-items D-29.1-23-01). Round-5 verification should treat the totality claim as open and rule on whether it is held as a mechanism at all.
- check:diff-disposition exits 1 on five Phase-31 workflow documents (pre-existing, verified at 6d59ed1e); CI runs it at ci.yml:473 so it will red a Phase 32 PR until disposition rows land under docs/audit/29-style-dispositions/
- check:nul-bytes is RED on .planning/phases/32-board-projector-cli-dashboard/32-REVIEW.md (literal ESC 0x1b at line 404, from commit 730ff88f). Pre-existing, deferred by plan 32-09; blocks a clean full-suite run.
- OPEN RESIDUAL (32-10): a hard link inside the repository to an inode named outside it is read by the board projector. No path-based rule can refuse it; nlink>1 was declined as a heuristic. Logged in .planning/WINDOWS.md; needs human risk acceptance before ship.
- Phase 32: the DASH-06 guard is green over a writer acquired through a runtime-assembled module identity (finding F-03, 32-14-ADVERSARIAL-REVIEW.md section 6) — open, a human risk acceptance before Phase 32 can close.
- DASH-06 guard is green (exit 0, 89/89) over a writer imported through an absolute-path specifier (F-04) and over process.report.writeReport reached through a binding after one recorded member path (F-08); both open with reproductions in 32-23-ADVERSARIAL-REVIEW.md
- [Phase 32] 16 open items deferred to Phase 32.1 by Option C (2026-09-17): F-14 (C1 byte in a ticket id quoted then deleted, no correcting field), F-15 (split-reader census sees named imports only; a namespace import or two-hop re-export is a working second reader), F-16..F-21, plus check:diff-disposition RED (pre-existing, 78 findings), live e2e lane UNKNOWN - verify, the production-file census exemption, the runtime-assembled key spelling, board-tracer.test.ts as 9th registry exemption, and the wrong F-15 commit hash in 32-40-ADVERSARIAL-REVIEW.md (7aea94f0; real one 7a3ae592). Round-4 code review WR-01..WR-04 (32-REVIEW.md, e385498d) are NOT in that ledger yet; triage them into Phase 32.1 at planning.
- Phase 32.1 plan 10: the live claude-CLI end-to-end lane ran once and FAILED — A1 (D-31) empty capture, A2-live (SAFE-02/V14, a safety case) deny marker absent, A3-live (DOG-02/D-05) no verdict convergence. Evidence in 32.1-10-LIVE-TRANSCRIPT.txt; disposition is plan 32.1-11 to decide. Also: uat-live.test.ts docblock falsely claims npm test excludes the live lane.
- [Phase 33] prod-deploy guard: round-4 review CR-01 and CR-02 are LIVE bypasses accepted open at the Phase 33 close (D-33-R4-08), not fixed; WINDOWS.md rows 301-302; first in the next phase, ahead of every other carried item (D-33-R4-06 redesign is coupled).
- [Phase 40] Role-safety guard residuals accepted open at the Phase 40 close (2026-11-04): CR-05 and CR-06 (the D-30 stand-in admits a `## Hard limits` sentence moved to an unfrozen section, or a permission under a planted `# ` heading, with no human row); WR-12 (`_role-switch-protocol.md` never inventoried) awaits a named-human ruling; WR-10, WR-11, IN-08..IN-10 open in 40-REVIEW-DISPOSITION.md
- READ-1 Group B: 12 rows in scripts/runnable-ref/note-read-sites.test.ts stay red; the root ladder fail-open needs a new gap plan, not yet written. CR-01, READ-1 and the fail-open are open.
- ~~Before the next release tag (46-14 read-back 2026-11-29): npm-release v* rule type branch, no tag ruleset~~ Resolved 2026-11-30 (46-UAT.md test 1: deployment policy 68834987 type tag, ruleset 28377435); exercised by the 3.1.0-rc.2 release.
- Phase 47 cannot close: six fix gaps are open — five red-team gaps from 47-15 (GAP-47-15-R02, R07, R08, R09, R10; see 47-15-RED-TEAM.md ## Ruling) and GAP-47-16-AG from the 47-16 Antigravity CLI live run (the launch agent lacks the tools to enqueue, claim and spawn; see 47-16-LIVE-RUNS.md). Plan them with /gsd-plan-phase 47 --gaps.

### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 261219-vh4 | Workflow 17 step 4: spawn title starts with the role, then the task and ticket | 2026-12-19 | eb2ddf31 | [261219-vh4-workflow-17-step-4-spawn-title-starts-wi](./quick/261219-vh4-workflow-17-step-4-spawn-title-starts-wi/) |
| 261220-i18 | npm description from package.json; README opens with its title, art after it | 2026-12-20 | 89323b1b | [261220-i18-readme-banner-after-title-package-json-d](./quick/261220-i18-readme-banner-after-title-package-json-d/) |
| 261225-pc2 | fix backlog 999.20 and 999.21 (run-bounded wording, reviews WR-10 and WR-09) | 2026-12-26 | b0f14384 | [261225-pc2-fix-backlog-999-20-and-999-21-run-bounde](./quick/261225-pc2-fix-backlog-999-20-and-999-21-run-bounde/) |

## Deferred Items

### v3.1 milestone close (2026-12-15)

Items acknowledged and deferred at the **v3.1 milestone close on 2026-12-15** through the `audit-open acknowledge` writer (30 items: 2 debug sessions, 9 todos, 19 deferred items from phases 44: 2, 45: 1, 46: 1, 47: 11, 47.1: 4; closeout `override_closeout`, accepted by the human). 251 items acknowledged at earlier closes stay suppressed. **The same 696 deferred items as at the v3.0 close could not be acknowledged** (v2.1 phase 27: 544, 33.1: 58, 30: 30, 32: 20, 34.1: 18, 29.2: 17, 29.1: 8, v3.0 phase 36: 1): the writer refuses a table row, a duplicate text or a text it cannot match. The human chose to proceed and record them; they remain open in their `deferred-items.md` files and resurface in later audits. For deferred items the writer replaced each entry's `status:` line with `acknowledged`. Seven v3.1 entries had an earlier status (`resolved` with its detail, `open`, `fixed`, `owned by ruling`, `transferred`); each keeps it on the next line as **Status before the v3.1 close acknowledgement**, and a re-scan confirmed the acknowledgements still hold.

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| debug_sessions | floor-conflict-br-not-filed | diagnosed | 2026-12-15 | v3.1 |
| debug_sessions | floor-prohibition-weak | diagnosed | 2026-12-15 | v3.1 |
| todos | 2026-11-29-bound-agent-probes-after-second-oom-kill.md | (presence-only) | 2026-12-15 | v3.1 |
| todos | 47-red-team-other-hosts.md | (presence-only) | 2026-12-15 | v3.1 |
| todos | 47-wf17-claim-on-spawn.md | (presence-only) | 2026-12-15 | v3.1 |
| todos | dynamic-role-agent.md | (presence-only) | 2026-12-15 | v3.1 |
| todos | factory-config-reference-pointer.md | (presence-only) | 2026-12-15 | v3.1 |
| todos | harness-audit.md | (presence-only) | 2026-12-15 | v3.1 |
| todos | windows-graft-check-45-06.md | (presence-only) | 2026-12-15 | v3.1 |
| todos | windows-test-job-red.md | (presence-only) | 2026-12-15 | v3.1 |
| todos | wr10-bootstrap-unknown-stack-item.md | (presence-only) | 2026-12-15 | v3.1 |
| deferred_items | 44/deferred-items.md: Two adjacent byte-identical assertions in scripts/upstream-model.test.ts line 678 fail the foundation guard … | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 44/deferred-items.md: The ticket-frontmatter reader census in scripts/validate.test.ts counts both upstream test files as extra ca… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 45/deferred-items.md: installer fs census names an unclassified Node export `openAsBlobSync` status: open **Found during:** plan 4… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 46/deferred-items.md: Found during 46-01 - **`install/installer-fs-census.test.ts` fails on Node 26.12.1** (pre-existing, not caus… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47/deferred-items.md: Found by 47-06 1. **`install/host-tools.test.ts` census red, pre-existing from 47-09.** The case "the owners… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47/deferred-items.md: Found by 47-08 1. **Prose around the two dispatch tables still calls the other hosts non-spawning.** 47-08 c… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47/deferred-items.md: Resolved by 47-07 - 47-06 item 2 (the stale R3 residual in `agent-factory/packaging/subagent.frontmatter.md`… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47/deferred-items.md: Found by 47-10 1. **install/README.md describes the OpenCode launch agent's frontmatter as "a `description` … | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47/deferred-items.md: Found by 47-12 1. **`install/host-tools-prose.test.ts` TypeScript arm red, pre-existing from 47-10.** Six fi… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47/deferred-items.md: Resolved by 47-12 - 47-10 item 1 (the OpenCode launch agent's frontmatter described as only "a `description`… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47/deferred-items.md: Also red before 47-12 (measured at 47-12's plan_head_before in a scratch worktree; identical after) - `insta… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47/deferred-items.md: Found by 47-18 (pre-existing, not fixed) - `npm run check:flip-manifest` exits 1: it reads `.planning/phases… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47/deferred-items.md: Resolved by 47-20 - 47-08 item 1 (prose around the dispatch tables calling the other hosts non-spawning): fi… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47/deferred-items.md: Found by 47-20 (not fixed, outside the plan's file list) 1. **`agent-factory/packaging/adapters.md` "What gr… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47/deferred-items.md: Checked by 47-27 (2026-12-06) - `npm run check:flip-manifest` is still red for the same reason as in "Found … | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47.1/deferred-items.md: check-foundation-guards.test.ts NON_TEST_MODULE_COUNT pin is 131; the tree has 132 since plan 47.1-01 adde… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47.1/deferred-items.md: Old Safety text outside plan 47.1-02's files: `.claude-plugin/plugin.json` and `docs/dogfood-human-runbook… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47.1/deferred-items.md: Two more kit sentences still say humans hold every merge: agent-factory/roles/consultant.md `## Hard limit… | acknowledged | 2026-12-15 | v3.1 |
| deferred_items | 47.1/deferred-items.md: docs/usage.md heading `### Take a ticket to a pull request` and examples/03-ticket-to-pr.md name a pull re… | acknowledged | 2026-12-15 | v3.1 |

### v3.0 milestone close (2026-11-21)

Items acknowledged and deferred at the **v3.0 milestone close on 2026-11-21** through the `audit-open acknowledge` writer (60 items: phase 37: 27, 41: 15, 40: 8, 39: 4, 38: 2, 43: 2, 42: 1, v2.1 phase 27: 1; closeout `override_closeout`, accepted by the human). 191 items acknowledged at the v2.1 close stay suppressed. **696 further deferred items could not be acknowledged**: each sits in a GFM table row, which the writer will not anchor a write to (v2.1 phase 27: 544, 33.1: 58, 30: 30, 32: 20, 34.1: 18, 29.2: 17, 29.1: 8, v3.0 phase 36: 1). The human chose to proceed and record them. They remain open in their `deferred-items.md` files and will resurface in later audits. Every one of the 768 items open at the audit has a verdict in `.planning/v3.0-DEFERRED-TRIAGE.md` and `.planning/v3.0-deferred-triage.jsonl`.

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| deferred_items | 37/deferred-items.md: checkTickets in scripts/validate-agent-factory.ts opens every ticket .md with readFileSync, so a FIFO at a tic… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: The progress roll (plan 37-11) needs each dated entry's extent, and LANG-07 allows that question exactly one o… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: node scripts/check-diff-disposition.js exits 1 on the live tree with 707 findings over 40 watched files status… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: The ubuntu-block reader census in scripts/check-foundation-guards.test.ts (UBUNTU_BLOCK_READER_COUNT, the clas… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: EXIT-1 siblings outside phase 37 status: open Found during: plan 37-20, Task 2 (the EXIT-1 class search, re-ru… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: The progress classifier asks the section-extent owner once per ## line, and the owner rescans the whole file e… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: The validator's read primitives follow links and read a dangling link as absent status: open Found during: pla… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Kit-side callers of readRegularFileOrNull read a dangling link's ENOENT as nothing there status: open Found du… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Pattern 4 of HAND_TRACE_PATTERNS still misses some ways of telling an agent to write the trace by hand status:… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Kit-side copies of the repository boundary predicate status: open Found during: plan 37-39, Task 3 (search re-… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Hand-trace shapes pattern 4 still lets through status: open Found during: plan 37-39, Task 1 (the planning tri… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: A link at .grugops/queue is refused as the parent of the queue-done folder status: open Found during: plan 37-… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: A link at a folder state-check lists is refused as the folder, and no file beneath it is read status: open Fou… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: State-check stops at the layout marker for a link at memory-bank or memory-bank/plans status: open Found durin… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: A backslash in a state-path file name is refused by name (trace-render and state-check) status: open Found dur… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: A regular file at a context root or the trace directory stops state-check (exit 2), not only the trace compari… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: The ticket-reader census in validate.test.ts counts test titles that name a ticket key, and a tracer verify ca… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: IN-09: a badly named task directory gets the "until they can be read" wording, and a mode-0444 context root na… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Round 4 (plan 37-40 residual): a host workspace glob such as tools/* reads tools/grugops/package.json, a packa… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Round 4 (plan 37-40 residual): uninstall keeps a program the user edited but removes tools/grugops/package.jso… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Round 4 (plan 37-40 residual): a repository installed before plan 37-40 gets tools/grugops/package.json only w… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Round 4 (plan 37-41 residual): state-check reads the layout marker through an in-root link at its own path sta… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Round 4 (plan 37-41 residual): a board or index link that points outside the repository gives exit 1 in state-… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Round 4 (plan 37-41 residual): scripts/claim.ts holds a second copy of the task-name rule status: open Found d… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Round 4 (plan 37-41 residual): scripts/nonblocking-reader-parity.test.ts needs the gitignored .temp/ directory… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Round 4 (plan 37-42, SCAN-1 siblings): the exclusions left in pattern 4 each let some hand-write sentences thr… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 37/deferred-items.md: Round 4 (plan 37-42, new finding): the WR-12 fix's rendered rule newly lets "Edit the rendered trace files by … | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 38/deferred-items.md: A code span holding <!-- RUN --> in a Done board row blocks the whole Done roll status: open What: found by th… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 38/deferred-items.md: The rendered trace depends on which context root holds a task status: open What: found by the plan 38-11 dogfo… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 39/deferred-items.md: Pre-existing suite reds from archived phase directories (found during plan 39-01, Task 1) status: open What: s… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 39/deferred-items.md: Pre-existing install/installer-fs-census.test.ts red on Node 26 (found during plan 39-01, Task 1) status: open… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 39/deferred-items.md: Environmental scripts/check-foundation-guards.test.ts red from the stray untracked ~/ directory at the repo ro… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 39/deferred-items.md: Stale scripts/checkpoints.ts comments after the G-39-71 hand-off rewrite (found during plan 39-19, Task 1) sta… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 40/deferred-items.md: From plan 40-07 - docs/audit/28-claim-registry.md mechanism text quotes Orchestrator wording that the 40-07 re… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 40/deferred-items.md: From plan 40-09 - scripts/check-foundation-guards.test.ts > "every remaining floor item's LIVE COUNT is DERIVE… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 40/deferred-items.md: From plan 40-13 - Full suite (npx vitest run --exclude '/scripts/e2e/', 1,371 s) shows 15 failures beyond the … | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 40/deferred-items.md: From the gap round (plans 40-11 to 40-16) - WR-03 (deferred to the backlog; candidate: Phase 41 flow guidance)… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 40/deferred-items.md: From plan 40-19 - The full suite with the e2e lane included (npx vitest run, 1,368 s) shows 25 failures: the 2… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 40/deferred-items.md: From gap round 2 (plans 40-17 to 40-21) - (a) WR-01 second floor, deferred by the human's 2026-11-02 instructi… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 40/deferred-items.md: From gap round 3 (plans 40-22 to 40-25) - IN-06: the fact patterns were widened to fit the normalized form, wh… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 40/deferred-items.md: Accepted at phase close (2026-11-04) - CR-05 (round-3 review): a "kept" disposition row matches its added clau… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: scripts/context-io-writer-set.test.ts fails two cases in the 31-14 describe (found during 41-01) status: open … | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: scripts/worktree-dogfood.test.ts did not run in the executor session (found during 41-01) status: open What: t… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: install/installer-write-set.test.ts could not be verified in the 41-02 executor session (found during 41-02) s… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: Five test files fail 14 cases with the same names in clean clones at bfd7f9d3 and at the 41-02 head (found dur… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: The untracked ~/ directory at the repository root fails one case in scripts/check-foundation-guards.test.ts (f… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: Wave 1 gate result, measured with TMPDIR on the root disk (recorded by the orchestrator) status: closed for wa… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: claimPending can leave an empty claim directory when the record write fails (found during 41-03) status: close… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: The render and free read through a symbolic link directly under claimed/ (found during 41-05) status: open Wha… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: IN-05, the coordinator adapter's size WARN, is re-deferred (decided in plan 41-06, Open Question 5) status: op… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: The two ideas 41-CONTEXT.md § Deferred Ideas holds stay deferred, by reference (recorded in plan 41-06) status… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: scripts/capture-live.test.ts fails one case when TMPDIR is under the home directory (recorded by the orchestra… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: The embedded root ladder can lose the governance dial, and note.js then admits what the dial refuses (found by… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: The hook's catch tells a reader to export the approval variable where a root cannot be named (found by plan 41… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: Workflow 18's stop tells a role to supersede a note the rule may now refuse (found by plan 41-15) status: open… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 41/deferred-items.md: The header of scripts/context-io.ts still lists admit <task> <noteFile> [root] (found by plan 41-14) status: o… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 42/deferred-items.md: Installer census reds from plan 42-08, found by the 42-07 full-suite run status: resolved (42940e06, 77b6936a,… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 43/deferred-items.md: The hook-entry manifest no longer matches scripts/audit-model.js (found by plan 43-02, 2026-11-17) - What fail… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 43/deferred-items.md: The checkout-only dogfood runbook still points at example 03 as real proof (found by plan 43-07, 2026-11-18) -… | acknowledged | 2026-11-21 | v3.0 |
| deferred_items | 27/deferred-items.md (v2.1 archive): Mutation control — the pin is PROVEN able to fail The region-scoping decision reverted alone (the Part record,… | acknowledged | 2026-11-21 | v3.0 |

### v2.1 milestone close (2026-10-18)

Items acknowledged and deferred at the **v2.1 milestone close on 2026-10-18** through the `audit-open acknowledge` writer (192 items; closeout `override_closeout`, gaps accepted by the human). **699 further deferred items could not be acknowledged** — the writer cannot anchor entries that embed GFM table rows or that it cannot match by text (27: 545, 33.1: 61, 30: 30, 32: 20, 34.1: 18, 29.2: 17, 29.1: 8). They remain open in their `deferred-items.md` files (now under `milestones/v2.1-phases/`) and will resurface in later audits.

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| debug_sessions | ask-rules-banner-fabrication | diagnosed | 2026-10-18 | v2.1 |
| debug_sessions | pi-grugops-kit-not-found | diagnosed | 2026-10-18 | v2.1 |
| uat_gaps | 34/34-UAT-ROUND2.md | diagnosed | 2026-10-18 | v2.1 |
| uat_gaps | 20/20-HUMAN-UAT.md (v2.0) | partial | 2026-10-18 | v2.1 |
| uat_gaps | 10/10-HUMAN-UAT.md (v1.2) | passed | 2026-10-18 | v2.1 |
| uat_gaps | 11/11-HUMAN-UAT.md (v1.2) | partial | 2026-10-18 | v2.1 |
| uat_gaps | 05/05-HUMAN-UAT.md (v1.0) | passed | 2026-10-18 | v2.1 |
| uat_gaps | 06/06-HUMAN-UAT.md (v1.0) | partial | 2026-10-18 | v2.1 |
| uat_gaps | 06/06-UAT.md (v1.0) | partial | 2026-10-18 | v2.1 |
| verification_gaps | 31/31-VERIFICATION.md | gaps_found | 2026-10-18 | v2.1 |
| verification_gaps | 33/33-VERIFICATION.md | gaps_found | 2026-10-18 | v2.1 |
| verification_gaps | 33.1/33.1-VERIFICATION-GAP-ROUND-2.md | gaps_found | 2026-10-18 | v2.1 |
| verification_gaps | 34/34-VERIFICATION.md | human_needed | 2026-10-18 | v2.1 |
| verification_gaps | 34.1/34.1-VERIFICATION.md | gaps_found | 2026-10-18 | v2.1 |
| verification_gaps | 20/20-VERIFICATION.md (v2.0) | human_needed | 2026-10-18 | v2.1 |
| verification_gaps | 11/11-VERIFICATION.md (v1.2) | human_needed | 2026-10-18 | v2.1 |
| verification_gaps | 19/19-VERIFICATION.md (v1.2) | human_needed | 2026-10-18 | v2.1 |
| verification_gaps | 05/05-VERIFICATION.md (v1.0) | human_needed | 2026-10-18 | v2.1 |
| verification_gaps | 06/06-VERIFICATION.md (v1.0) | human_needed | 2026-10-18 | v2.1 |
| context_questions | 27/27-CONTEXT.md | 7 questions | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: D1 — install/install.ts carries a literal NUL byte, so grep classifies it as binary - **… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: D2 — the coordinator announces its tier AFTER dispatching, not before - **Found during:*… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: D3 — brownfield mapping chosen for a repository grugops itself created - **Found during:… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: From gap-closure round 4 planning (2026-07-31) - **No shared test-helper module between … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: From 27-22 (WR-02) - scripts/kit-model.ts walkFilesRelative() follows symlinks (delibera… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: From 27-30 (IN-02 / D-34) — found by adversarial probe, NOT by the plan - **A UTF-8 BOM … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: From 27-47 (D-54 / CR-01, round 9) — found by running the suite, NOT by the plan - **The… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: From 27-48 — an ACCOUNTED, NON-DEFECT divergence the repository-wide value map surfaced … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: R1 — the leading clause calls an INDENTATION run "residue", and names a code point insid… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: R3 — the red team's OWN oracle was defeated by not modelling its input, one round after … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: The two adversarial passes this plan ran, recorded whether or not they found anything - … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: R1 — the red team's OWN oracle was defeated by not modelling its input, for the SECOND r… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: **What 27-52 touched.** scripts/frontmatter.ts (a new BLOCK_MAP_EXPLICIT production besi… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: R1 — the red team's OWN harness was defeated by not modelling its input, for the THIRD r… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: Still OPEN, carried forward with its owner - **The 27-49 WR-04 residual** — the deleted … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: IN-01 — the dead local, and the compiler measurement - **Pre-enable measurement, verbati… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: Residual this plan's own dispositions create - **The fence classifier's floor** (above) … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: Completeness, asserted by count so a reader can check it - Round-9 code-review findings … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: Mutation control — the pin is PROVEN able to fail The region-scoping decision reverted *… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: 7. The one refusal whose MESSAGE moved, stated rather than hidden K9 ( "a\x41b": >-) ref… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: 8. The derived axis (task 2) AXIS_NESTED_KEY_SPELLING (8) × AXIS_BLOCK_INDICATOR_FORM (2… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: 9. The harness premise produced a FALSE result TWICE MORE, and both were caught This is … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: Part two — completeness, asserted by count so a reader can check it - Round-10 code-revi… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: The disposition classes used below, DEFINED BEFORE THE TABLE USES THEM This round needs … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 27/deferred-items.md: Part two — completeness, asserted by count so a reader can check it - Round-11 code-revi… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 30/deferred-items.md: V-30-10-04 — three reviewer observations recorded, none of them a lowering **Found durin… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 30/deferred-items.md: V-30-10-05 — round-3 reviewer observations not closed in round 3 **Found during:** plan … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 30/deferred-items.md: V-30-10-06 — round-4 reviewer observations, recorded rather than fixed Surface B, round … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 30/deferred-items.md: Corrections the round-4 reviewers made to the EARLIER residuals These amend entries alre… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 30/deferred-items.md: Further observations from round 4's reviews 1. **R7 obs. 1** — carriageReturnLines is as… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 30/deferred-items.md: Corrections applied to the round-4 draft entries (no code was changed) - **V-30-11-03** … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 31/deferred-items.md: npm run check:diff-disposition is a **pre-existing FAIL** on this tree, unrelated to pla… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 31/deferred-items.md: **frameworkSurface's inner catches are a silent-subtree shape** (found by plan 31-35's o… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 31/deferred-items.md: **A framework member behind an INDEX SIGNATURE is accepted** (plan 31-35's probe; measur… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 32/deferred-items.md: Out of scope, found during plan 32-08 - **npm run check:diff-disposition is RED and was … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 32/deferred-items.md: Out of scope, found during plan 32-35 - **WR-07's CI-TOPOLOGY HALF: the three platform-d… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 32/deferred-items.md: Carried items re-measured during plan 32-37 (gap-closure round 3, adversarial self-revie… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 32/deferred-items.md: Carried items RE-MEASURED during plan 32-41 (gap-closure round 4, the last round the cap… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 32/deferred-items.md: The three items the fix pass could not decide — each given a row here (plan 32-41) 32-RE… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 32/deferred-items.md: New residual PRODUCED by this round (plan 32-41, Task 2) - **32-40-ADVERSARIAL-REVIEW.md… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 33/deferred-items.md: Ten windows reds in scripts/context-io.test.ts are NOT ADDRESSED by any plan in this pha… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 33/deferred-items.md: GAP-D1 HELD at plan 33-11 (2026-09-20): the flip waits for a parity-proven capture, and … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: No derived class test installs over a user file planted at every write path - **Found by… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: .planning/research/STACK.md carries no per-host table, so the CLAUDE.md § 6 table has no… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: A host count implied in caveman prose in agent-factory/packaging/adapters.md - Line 7 re… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: Six watched-corpus clauses changed by plans 34-06 and 34-08 carry no disposition row - *… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: The caveman lines that implied a host count are fixed by hand, not by the scan - agent-f… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: The minimal path is stated as working on every supported tool, with no run on the newer … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: WR-01: host detection reads grugops's own writes as proof that a host is in use - **Find… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: WR-02: a non-directory .pi entry makes every install exit 3 - **Finding:** the Pi templa… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: WR-04: raw control bytes from config keys reach printed refusal text - **Finding:** effo… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: WR-05: the installer's closing safety line derives "documentation only" from dispatch - … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: IN-01: three implementations of "a per-host table row" disagree - **Finding:** three sep… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: IN-02: the validator only warns on an unrecognisable dispatch table - **Finding:** scrip… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: IN-03: the Pi template is create-only - **Finding:** a later change to PI_PROMPT_TEXT (i… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: IN-04: a blank effortRationale also refuses the model tiered preset - **Finding:** the e… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: IN-05: the structure validator does not validate the models / models.effort block - **Fi… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: WR-08 (gap round 2): a dropped effort: line passes when the level set does not change - … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: WR-09 (gap round 2): isAbsoluteMarkerPath sits outside the WIN-1 census - **Finding:** i… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: WR-10 (gap round 2): no end-to-end test reaches the uninstall pointer-file mode check - … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: Out of scope, found during 34-19 (2026-10-09): the fs census does not classify openAsBlo… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (1) Case (B) of the effort cross-check: CLOSED (D-24) - **Finding:** the verifier's repr… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (2) The POSIX consequence of WR-09's one absoluteness rule - **Finding:** the install ma… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (3) IN-06 and IN-08 stay deferred - **IN-06:** the per-adapter install line names the mo… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (4) UNKNOWN - verify until the human's windows-latest run (D-21) - **The Windows readbac… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (1) IN-03: CLOSED by plan 34-28 - **Finding:** the Pi template was create-only, so a lat… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (2) writeMarker reports created for .grugops/install.json on every write - **Finding:** … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (3) WR-11: deferred with Windows support - **Finding:** on a POSIX checkout, a marker wr… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (4) The live Pi re-run (34-UAT.md test 2): the human's act - **Finding:** 34-UAT.md test… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (5) Live runs on Copilot, Codex, OpenCode and Gemini after a scripted install - **Findin… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (1) Closed rows, with plans and commits - **CR-01** (--check said Gemini CLI reaches thr… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (2) WR-04: block-carrier facts typed in several places - **Finding:** ROUTE_BLOCKS (inst… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (3) WR-05: the read-gate-write window in refreshOwnFile - **Finding:** refreshOwnFile de… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (4) IN-02: whether to commit .grugops/install.json - **Finding:** the marker route sends… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (5) IN-03: the INCOMPLETE closings drop facts - **Finding:** the --update INCOMPLETE ban… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (6) IN-04: a dead updateKeptMarker call in uninstall - **Finding:** the uninstall malfor… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (7) IN-05: the "preserved (never touched)" heading - **Finding:** the uninstall closing … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34/deferred-items.md: (8) Sibling-search findings for human triage, not fixed - **Fallback context files are n… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-01: the three generated host entries are excluded from the banned-claims gate by na… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-02: plan 34.1-02 names the template path host-entry.template.md; the file is host-e… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-03: five suite reds that predate plan 34.1-01 (Node 26 on this machine) - **Found d… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-04: CLAUDE.md's per-tool table names only .opencode/commands/grugops.md as OpenCode… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: Status after plan 34.1-13 (2026-10-12) - **DI-01:** still open. It awaits a human deci… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-07: a partial uninstall kept only for a verify on a directory entry has no per-agen… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-08: the doctor's stale-adapter remedy hand-builds an install command with an unquot… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-09: kit-plan verifies printed by the --migrate pre-check end in the migrate banner,… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-05: the legacy Gemini entry-gone arm leaves the context object or the file install … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-10: five test comments still say a whole-file host entry is written "on every insta… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: Status after gap round 1 (plans 34.1-14 to 34.1-18) - **DI-01:** decided (D-28): the b… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-11: a partial uninstall's verify on an ask-rules entry that claims nothing leaves a… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-12: two doctor lines ask for "re-run --check from a complete kit checkout" and prin… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-13: rewriteLedger's verify says "Re-run to finish it.", and a re-run does not finis… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-14: an agent install records again from the ledger is named by no closing note and … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-15: agent instruction text tells the reader to run node install/install.js, a path … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-16: the doctor's FAIL over a marker that is not JSON (or has no usable ledger) prin… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-17: no follow-as-printed row runs an --update or --prune-old-kit command printed un… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-18: over a user's own JSON object at .grugops/install.json in a target grugops neve… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-19: the doctor's ask-rules WARN over an unreadable marker names the wrong cause and… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-20: three install.ts comments and one test comment still say a printed command carr… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-21: two agents-record.test.ts rows spawn mkfifo directly, which the mkfifo census i… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-22: printed commands outside the installer's builder name no kit home or install mo… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-23: over a foreign read, three uninstall lines still call the file "the install mar… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-24: a directory or a FIFO at the marker path gets a verify that calls it the one re… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-25: install's INCOMPLETE banner names a re-run after a foreign verify - status: res… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: Status after gap round 2 (plans 34.1-19 to 34.1-32) - **DI-01:** decided (D-28): the b… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: Status after gap round 3 (plans 34.1-33 to 34.1-41) Scope of the round is D-34 (human,… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-03:** a human item; whether CI on Node 22 shows the Node 26 reds is UNKNOWN - ver… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-05:** deferred as residual at phase close by D-39; not changed in round 4. instal… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-11:** deferred as residual at phase close by D-39; not changed in round 4. remove… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-12:** deferred as residual at phase close by D-39; not changed in round 4. Plan 3… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-13:** deferred as residual at phase close by D-39; not changed in round 4. rewrit… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-14:** deferred as residual at phase close by D-39; not changed in round 4. Plan 3… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-15:** deferred as residual at phase close by D-39; not changed in round 4. AGENTS… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-16:** closed by D-38: plan 34.1-44 removed the install command from the doctor's … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-17:** closed by D-38: plan 34.1-49's --update row (commit fc4e57a4) and --prune-o… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-18:** open for the human; no round 5 (recorded by plan 34.1-42, commit 8a40b76d):… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-19:** open for the human; no round 5 (recorded by plan 34.1-45, commit 6bdda559):… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-20:** resolved by plan 34.1-51 Task 2 (commit 69523551; recorded by plan 34.1-49,… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-21:** resolved by commit 4e0fa03a (recorded by plan 34.1-50, commit 73770fbf): bo… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-22:** residual at phase close by D-39; open for the human; no round 5 (recorded b… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: Recorded for the human at round close (no round 5) - **(a) The uninstall half of D-38,… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-03:** a human item; whether CI on Node 22 shows the Node 26 reds is UNKNOWN - ver… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-05:** residual at phase close (D-39, D-40); not changed in round 5. install/unins… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-11:** residual at phase close (D-39, D-40); not changed in round 5. removeAskRule… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-12:** residual at phase close (D-39, D-40); not changed in round 5. Plan 34.1-53 … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-13:** residual at phase close (D-39, D-40); not changed in round 5. rewriteLedger… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-14:** residual at phase close (D-39, D-40); not changed in round 5. Plan 34.1-54 … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-15:** residual at phase close (D-39, D-40); D-41 decided its wording with DI-22 a… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-16:** closed by D-38 (as after round 4; plans 34.1-44, 34.1-47 and 34.1-49, commi… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-17:** closed by D-38 (as after round 4; plan 34.1-49, commits fc4e57a4, c3d99e71)… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-18:** closed by plan 34.1-54 under D-40 and D-44 (commits cc2a57b5, dcfc7f9e, 9ff… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-19:** closed by plan 34.1-53 under D-40 (commits 6aa1f4c9, b72058ca): the doctor'… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-20:** resolved by plan 34.1-51 Task 2 (commit 69523551), as after round 4. | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-21:** resolved by commit 4e0fa03a, as after round 4. | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-22:** a backlog item. D-41 decided its wording (point at --check and name the che… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-23:** open for the human; no round 6 (recorded by plan 34.1-54, commit 5e0629d6):… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-24:** residual at phase close (D-44 (ii)); open for the human; no round 6 (record… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-25:** residual at phase close (D-44 (iii)); open for the human; no round 6 (recor… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: Recorded for the human at round close (no round 6) - **(a) The uninstall reading of D-… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-26: with .grugops a regular file or a link to nothing, the uninstaller's closing st… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: DI-27: install over an unreadable kit-home record copies the kit and leaves that run's… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-01:** decided (D-28): the by-name exclusion stays, as after round 5. | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-02:** resolved in plan 34.1-02; nothing left. | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-03:** confirmed absent on Node 22 CI by UAT test 10 (2026-10-14, result pass); st… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-05:** residual at phase close (D-39, D-40), as after round 5; not in D-45's scope… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-07:** fixed in round 2 by plan 34.1-21 (commits c4e2c43d, 2e6e9b96, 03ed2a0c); it… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-08:** fixed in round 2 by plan 34.1-27 (commits 5af55277, 0a72286c). | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-09:** fixed in round 2 by plan 34.1-28 (commits f65cfa0b, 2a055d1a). | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-10:** fixed in round 2 by plan 34.1-31 (commit 8d730df2). | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-11:** to backlog 999.6 (option (a), D-45; UAT test 14); not built in this phase. | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-12:** residual at phase close (D-39, D-40), as after round 5. | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-13:** residual at phase close (D-39, D-40), as after round 5. | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-14:** residual at phase close (D-39, D-40), as after round 5. | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-15:** to backlog 999.8 with DI-22 as the D-41 wording item (D-45; UAT test 11), w… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-16:** closed by D-38 (plans 34.1-44, 34.1-47 and 34.1-49, commits 30003a2c, fadff… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-17:** closed by D-38 (plan 34.1-49, commits fc4e57a4, c3d99e71). | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-18:** closed by plan 34.1-54 under D-40 and D-44 (commits cc2a57b5, dcfc7f9e, 9ff… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-19:** closed by plan 34.1-53 under D-40 (commits 6aa1f4c9, b72058ca). | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-20:** resolved by plan 34.1-51 Task 2 (commit 69523551). | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-21:** resolved by commit 4e0fa03a. | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-22:** to backlog 999.8 with DI-15 as the D-41 wording item (D-45; UAT test 11), t… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-23:** to backlog 999.9 (D-45; UAT test 16); not built in this phase. | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-24:** to backlog 999.9 (D-45; UAT test 16); not built in this phase. | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-25:** closed by plan 34.1-59 under D-45 and D-46 (commits ab18b3aa, 78ba1aa8, 4f0… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-26:** open for the human (recorded by plan 34.1-58 Task 3, commit e1a5b165); not … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-27:** open for the human (recorded by plan 34.1-59 Task 3, commit 4f02696b); not … | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: Recorded for the human at phase close - **(a) D-38's uninstall reading is confirmed by… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-26:** open; not in the last fix round (D-47); accepted at phase close and carried… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-27:** open; not in the last fix round (D-47); accepted at phase close and carried… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: **DI-01 to DI-25:** as after the D-45 fix round (section above). | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 34.1/deferred-items.md: Recorded for the human at phase close - **(a) WR-41, WR-42 and WR-43 are fixed by plan… | acknowledged | 2026-10-18 | v2.1 |
| deferred_items | 25/deferred-items.md: 25-09 — floor-invariance.test.ts spawn-heavy fuzz timeouts (environmental, pre-existing)… | acknowledged | 2026-10-18 | v2.1 |

### v1.2 milestone close (2026-06-16)

Items acknowledged and deferred at the **v1.2 milestone close on 2026-06-16** (13 open artifacts from the pre-close audit). All are known/ratified — none are discovered blockers. They fall into three buckets: the **A3/DOG-02 human waiver** (carried to the next decentralization milestone that removes handoffs, making the dual-path parity test moot — NOT scheduled for a fix), the **B1/B2 Tier-3 persona/prose sign-off** (human-only by design; Phase 19 explicitly scoped Tier 3 out of automation), and **routine carry-forward** (stale status strings whose underlying work shipped, plus two stale quick-task markers). See `milestones/v1.2-MILESTONE-AUDIT.md` for the full analysis.

| Category | Item | Status | Deferred At | Note |
|----------|------|--------|-------------|------|
| uat | Phase 06 — 06-HUMAN-UAT.md | partial (1 open) | 2026-06-16 | A3/DOG-02 live dual-path handoff-parity — **human-waived → next milestone** (handoffs removed there, test moot); both PR-path Tier-2 calls timed out without emitting frozen markers to `-p` stdout (test-design limit). Tier-1 structural oracle intact + passing. |
| uat | Phase 11 — 11-HUMAN-UAT.md | partial (2 open) | 2026-06-16 | B1/B2 senior-persona prose/judgment sign-off — human-only Tier 3, unscoreable by guard; out of automation scope by design |
| uat | Phase 06 — 06-UAT.md | partial (0 open) | 2026-06-16 | No open scenarios; status string only |
| uat | Phase 02 — 02-HUMAN-UAT.md | resolved (0 open) | 2026-06-16 | Already resolved; listed for completeness |
| uat | Phase 05 — 05-HUMAN-UAT.md | passed (0 open) | 2026-06-16 | A1/D-31 + A2/SAFE-02 resolved from real runs in Phase 19 (2/2 passed); status string only |
| uat | Phase 10 — 10-HUMAN-UAT.md | passed (0 open) | 2026-06-16 | Resolved; status string only |
| uat | Phase 17 — 17-HUMAN-UAT.md | resolved (0 open) | 2026-06-16 | Resolved; status string only |
| verification | Phase 19 — 19-VERIFICATION.md | human_needed (4/5 SC) | 2026-06-16 | SC4 partial — only A3 live parity unverified (waived above); SC1/2/3/5 passed |
| verification | Phase 11 — 11-VERIFICATION.md | human_needed (9/10) | 2026-06-16 | 10th item = B1/B2 persona prose judgment, unscoreable by any guard — human-only |
| verification | Phase 05 — 05-VERIFICATION.md | human_needed | 2026-06-16 | Stale frontmatter — A1/A2 were resolved in Phase 19 (19-03b real run); predates that run |
| verification | Phase 06 — 06-VERIFICATION.md | human_needed | 2026-06-16 | Stale frontmatter — A1/A2 resolved in Phase 19; A3 remains (waived above) |
| quick_task | 260606-0my-harden-grugops-role-switch-protocol-auto | missing marker | 2026-06-16 | Stale marker only — work shipped at commit 6a66994 (carried from v1.1 close) |
| quick_task | 260616-faw-automate-remaining-human-uats-feasibilit | missing marker | 2026-06-16 | Stale marker only — work shipped at commit 5dcc5ef (became Phase 19) |

### v2.0 milestone close (2026-07-28)

Items acknowledged and deferred at the **v2.0 milestone close on 2026-07-28** — 12 open artifacts surfaced by the pre-close audit, of which **1 was resolved during close** and 11 are carried. Closeout type: **`override_closeout`** (not all phases project as verified — see the two verification rows below).

Shape of the carry: **9 of 11 are pre-v2.0 carryover** from the v1.2 block above (Phases 05, 06, 10, 11, 19) — already acknowledged at the v1.2 close on 2026-06-16 and unchanged since; they are re-listed here only because the audit re-scans the whole tree, not because anything regressed. **2 are genuinely v2.0**, and they are the same single item viewed from two files: Phase 20's Windows CI proof. See `milestones/v2.0-MILESTONE-AUDIT.md` for the full analysis, including the line-by-line attribution of all 9 Windows failures.

| Category | Item | Status | Deferred At | Note |
|----------|------|--------|-------------|------|
| uat | Phase 20 — 20-HUMAN-UAT.md | partial (1 open) | 2026-07-28 | **v2.0 item.** Test 1 asks for a `windows-latest` job exiting 0. The leg has now run (29869231389, sha 4de61b0) and is **RED**: 9 failed / 785 passed. Audit attributed all 9 — 7 harness/fixture artifacts (path-separator assertions, a CRLF token, a symlink-privilege fixture, an unbuildable old-layout fixture cascading into 2 more), 2 a real Windows limitation of the ubuntu-scoped freshness mirror-rebuild. **Zero failures in the v2.0 substrate**: context-io, claim, compactor read-path, and every `guard_context_writes`/SCTX-05 planted-fire case passed on the real runner. Behavior is proven on Windows; the literal "exits 0" is not. Fix = a dedicated Windows-portability pass, then re-run and flip. |
| verification | Phase 20 — 20-VERIFICATION.md | human_needed (5/5 truths) | 2026-07-28 | **v2.0 item.** Same single open human item as the row above — all 5 must-have truths are VERIFIED; only the real-runner Windows observation is outstanding. Drives `override_closeout`. |
| verification | Phase 25 — 25-VERIFICATION.md | **parse artifact, not a gap** | 2026-07-28 | Not counted in the 11. The `init.manager` projection reports `unknown` because the frontmatter scan picks up a nested `status: partial` at line 88, inside the block the file itself marks `SUPERSEDED`. The authoritative top-level value at line 4 is `status: passed` (3/3, round-8 closure 2026-06-29), corroborated by the milestone audit and ROADMAP. Deliberately NOT edited — a verification record is not rewritten to satisfy a parser. |
| uat | Phase 06 — 06-HUMAN-UAT.md | partial (1 open) | 2026-06-16 → carried | Pre-v2.0. A3/DOG-02 live dual-path parity — see GAP-D1 standing deferral below. |
| uat | Phase 11 — 11-HUMAN-UAT.md | partial (2 open) | 2026-06-16 → carried | Pre-v2.0. B1/B2 senior-persona prose sign-off — human-only Tier 3, out of automation scope by design. |
| uat | Phase 06 — 06-UAT.md | partial (0 open) | 2026-06-16 → carried | Pre-v2.0. No open scenarios; status string only. |
| uat | Phase 05 — 05-HUMAN-UAT.md | passed (0 open) | 2026-06-16 → carried | Pre-v2.0. Resolved in Phase 19; status string only. |
| uat | Phase 10 — 10-HUMAN-UAT.md | passed (0 open) | 2026-06-16 → carried | Pre-v2.0. Resolved; status string only. |
| verification | Phase 19 — 19-VERIFICATION.md | human_needed (4/5 SC) | 2026-06-16 → carried | Pre-v2.0. SC4 partial — only A3 live parity unverified (GAP-D1). |
| verification | Phase 11 — 11-VERIFICATION.md | human_needed (9/10) | 2026-06-16 → carried | Pre-v2.0. 10th item = B1/B2 persona prose judgment, unscoreable by any guard. |
| verification | Phase 05 — 05-VERIFICATION.md | human_needed | 2026-06-16 → carried | Pre-v2.0. Stale frontmatter — A1/A2 resolved in Phase 19. |
| verification | Phase 06 — 06-VERIFICATION.md | human_needed | 2026-06-16 → carried | Pre-v2.0. Stale frontmatter — A1/A2 resolved in Phase 19; A3 remains (GAP-D1). |
| quick_task | 260606-0my-harden-grugops-role-switch-protocol-auto | **RESOLVED at close** | 2026-07-28 | Was a false positive. The work shipped 2026-06-06 (`Self-Check: PASSED`, commits 0e5be77 / 897e38f / 6a66994 all in git); only the `status:` frontmatter field was missing. Added `status: complete` — the item is now closed, not deferred. |

**GAP-D1 — standing deferral (human-accepted 2026-07-02, re-confirmed at 26-UAT Test 4 on 2026-07-24):** the A3/DOG-02 retirement flip and its coupled `examples/03-ticket-to-pr.md` cleanup wait on ONE captured live dual-path run on an authed box (an authed Tier-2 `npm run test:e2e` A3-live case, or a completed `docs/dogfood-human-runbook.md` run with date + verdict). A loud-skip is never a capture (D-01/D-02); cost never gates it (D-11). Non-blocking for milestone close — Phase 26 verified the gating *behavior* held correctly: nothing flipped without evidence.

**GAP-D1 at the Phase 33 close (2026-09-25):** NOT discharged. Phase 33 closed by human override D-33-R4-08 at its four-round cap with the item open; the round-4 capture read OUTCOME: fail and nothing flipped (33-FLIP-MANIFEST.md section 9, status pre-capture). Carried to the next phase.

**Other v2.0 tech debt** (from the audit, not open-artifact rows): `guard_role_size` WARN proximity on six roles (`orchestrator.md` at 7562B against a 7165B threshold, growing every phase); the Phase 22 WR-03 fail-safe usability false-positive and the `---\n--- \n…` byte-round-trip adjacency (both fail-closed, never silent-absorb); the Phase 25 `floor-invariance.test.ts` spawn-heavy timeout needing an explicit larger `testTimeout`; the documented irreducible same-uid/no-hook direct-FS forgery residual (backstopped by `autonomy=pr`); `agent-factory/handoffs/` surviving as an empty dir with a tracked `.gitkeep`.

## Session Continuity

Last session: 2026-12-31T00:43:48.230Z
Stopped at: Phase 51 fifth gap round executed (51-33 to 51-35), verification gaps_found (G-51-06 to G-51-09), T-51-175 blocks the security gate
Resume file: None

## Operator Next Steps

- Phase 51: a named human chooses between a sixth gap round for G-51-06 to G-51-09 and closing the phase with T-51-175 accepted
