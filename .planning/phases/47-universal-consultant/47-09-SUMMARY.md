---
phase: 47-universal-consultant
plan: 09
subsystem: installer
tags: [gitignore, sentinel-block, install-ledger, uninstall, doctor, typescript]

requires:
  - phase: 47-universal-consultant
    provides: "47-04 install/state-layout.ts CONTEXT_THREADS_IGNORE_RULE (= **/.grugops/context/*/threads/)"
provides:
  - "install/install-marker.ts: IGNORE_BLOCK_RELS ([.gitignore]), IGNORE_OPEN, IGNORE_CLOSE; a ledger block entry may name .gitignore (BLOCK_RELS unchanged)"
  - "install/install.ts: IGNORE_BLOCKS sentinel map (not a route carrier); ensureBlock takes its sentinel map, refreshable and installWouldWrite take it with ROUTE_BLOCKS as default"
  - "install/install.ts: ensureThreadsIgnore, once per scripted install, whatever agents were chosen; skipped when a user line already holds the rule"
  - "install/install.ts: doctorThreadsIgnore, one --check line (present, the user's own line, older own block, edited, missing)"
  - "install/uninstall.ts: .gitignore block reversed through POINTER_FILES, removeSentinelBlock and removeOwnedEmptyFile; shared path for per-agent uninstall"
affects: [47-14 census regeneration (D-27), 47-13 Workflow 19 text]

actuals:
  tokens: 8900
  tasks: 2
  commits: 4
plan_head_before: a0d44bbb5643e6dd5d96aee252505fa1b135541f
plan_head_after: f5472afb21f72dadfdc3758f06928913857f0613

tech-stack:
  added: []
  patterns:
    - "A sentinel block that is not a route carrier gets its own sentinel map (IGNORE_BLOCKS) handed to the shared ensureBlock / refreshable / installWouldWrite, so the route-note pass and the doctor's kit route checks never see it"
    - "A shared target path (no adapter kind's footprint) is reversed only by a flag-less uninstall or the last agent's removal, with no new code: inScope already says so"

key-files:
  created: []
  modified:
    - install/install-marker.ts
    - install/install.ts
    - install/uninstall.ts
    - install/sentinel-block-record.test.ts
    - install/installer-user-edit.test.ts

key-decisions:
  - "The .gitignore open sentinel is `# grugops: begin — local context threads stay out of git`, without the plan's `(D-28)`: the MSG-1 census refuses planning IDs in product text, and this line lands in users' files"
  - "A missing threads rule is a --check WARN, as kit-version skew is, not a FAIL: a target installed before 47-09 has no block until install runs again; --strict promotes it to exit 1"
  - "--update writes no .gitignore: it is kit-home-only by design (D-25) and a target write there could not be ledger-recorded; the doctor's remedy is a plain install re-run, which refreshes an unedited own block"
  - "A created .gitignore holds the separator newline and then the three block lines, the same bytes ensureBlock writes into any absent carrier; the create behaviour was not changed for one caller"

patterns-established:
  - "The ledger's block-entry rule names two lists: route carriers (BLOCK_RELS) and ignore files (IGNORE_BLOCK_RELS)"

requirements-completed: [CON-06]

coverage:
  - id: D1
    description: "Every scripted install adds the threads rule to .gitignore in one ledger-recorded grugops block: creates the file when absent, appends once after a line end, never rewrites a user line, reports the block present on a re-run, writes nothing when the user's line already holds the rule, and --dry-run reports would-add and writes nothing"
    requirement: CON-06
    verification:
      - kind: e2e
        ref: "install/sentinel-block-record.test.ts#.gitignore threads rule (47-09) cases (a) to (e)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Uninstall removes only the recorded block, gives a user's .gitignore back byte for byte, deletes a .gitignore only when install created it and it is unchanged, keeps a user line appended after the block, and keeps the block on a per-agent uninstall while another agent stays"
    requirement: CON-06
    verification:
      - kind: e2e
        ref: "install/sentinel-block-record.test.ts#.gitignore threads rule (47-09) cases (f) to (i)"
        status: pass
      - kind: e2e
        ref: "install/installer-user-edit.test.ts#.gitignore: a line the user writes inside the grugops block survives uninstall (its block entry)"
        status: pass
    human_judgment: false
  - id: D3
    description: "--check prints one .gitignore line: present, missing (WARN; --strict exit 1), or edited by the user; it never writes; a user edit inside the block survives a re-install; --update changes no byte"
    requirement: CON-06
    verification:
      - kind: e2e
        ref: "install/sentinel-block-record.test.ts#.gitignore threads rule (47-09) Task 2 cases"
        status: pass
    human_judgment: false
  - id: D4
    description: "The .gitignore block is not a route carrier: ROUTE_BLOCKS, BLOCK_RELS, the route-note pass and the doctor's KIT_ROUTE checks are unchanged"
    requirement: CON-06
    verification:
      - kind: e2e
        ref: "install/kit-route.test.ts; install/ledger.test.ts (all pass)"
        status: pass
      - kind: other
        ref: "grep -c '\"CLAUDE.md\", \".github/copilot-instructions.md\"' install/install-marker.ts = 1"
        status: pass
    human_judgment: false
  - id: D5
    description: "Never rewrite, reorder or delete a user's own .gitignore line (privacy prohibition, judgment)"
    requirement: CON-06
    verification:
      - kind: e2e
        ref: "install/sentinel-block-record.test.ts#(b), (d), (f), (h) and the edited-block case"
        status: pass
    human_judgment: true
    rationale: "The plan marks this prohibition's verification as judgment; tests cover the named cases, not every possible .gitignore"

duration: 20min
completed: 2026-12-03
status: complete
---

# Phase 47 Plan 09: .gitignore threads rule block Summary

**Every scripted install now appends `**/.grugops/context/*/threads/` to the target's `.gitignore` in one ledger-recorded grugops block. Uninstall removes only the bytes the ledger recorded, and `--check` reports the block as present, missing or edited.**

## Performance

- **Duration:** 20 min
- **Started:** 2026-12-03T11:27:57Z
- **Completed:** 2026-12-03T11:48:00Z
- **Tasks:** 2
- **Files modified:** 8 (5 sources and tests, 3 compiled .js)

## Accomplishments

- `install/install-marker.ts` names the ignore file apart from the route carriers (`IGNORE_BLOCK_RELS`, `IGNORE_OPEN`, `IGNORE_CLOSE`), and the ledger's block-entry rule accepts either list.
- `install/install.ts` passes a separate sentinel map (`IGNORE_BLOCKS`) to the shared `ensureBlock` path. That path already creates the file when it is absent, appends once with a recorded separator, refreshes only install's own unedited block, and prints `would-add` and writes nothing under `--dry-run`. `ensureThreadsIgnore` runs once per install, beside the AGENTS.md shared write, and skips when one of the user's own lines already holds the rule. The block body is the state-layout constant, never a literal.
- `install/uninstall.ts` reverses the `.gitignore` block entry through the existing hash-matched removal. A `.gitignore` that install created is deleted only when it still holds exactly what install wrote. No adapter kind claims `.gitignore`, so a per-agent uninstall keeps it while another agent stays installed.
- `--check` prints one `.gitignore` line, and its wording does not mention git.

## Task Commits

1. **Task 1: A fresh install adds the threads rule block and uninstall takes it back** - `d299bc8e` (feat)
2. **Task 2: The block survives the installer's other paths unchanged** - `575a2769` (feat)
3. **Deviation: derived inside-block test learns the `#` open line** - `1b997b35` (test)
4. **Deviation: no planning ID in the sentinel; one re-run fragment, no removal sentence** - `f5472afb` (fix)

## Files Created/Modified

- `install/install-marker.ts` (+ .js) - IGNORE_BLOCK_RELS, IGNORE_OPEN, IGNORE_CLOSE; widened block-entry rule
- `install/install.ts` (+ .js) - BlockSentinels type, IGNORE_BLOCKS, THREADS_IGNORE_LABEL, the sentinel-map parameter of ensureBlock/refreshable/installWouldWrite, userIgnoresThreads, ensureThreadsIgnore, doctorThreadsIgnore
- `install/uninstall.ts` (+ .js) - POINTER_FILES gains `.gitignore`; walkLedger's created-file rule covers it
- `install/sentinel-block-record.test.ts` - `.gitignore threads rule (47-09)` describe (14 cases); the first record test's key list now includes `.gitignore`
- `install/installer-user-edit.test.ts` - the inside-block case finds the `#` open line too

## Decisions Made

See key-decisions in the frontmatter. In short: the sentinel line carries no planning ID. A missing rule is a WARN, which `--strict` promotes to a failure. `--update` stays kit-home-only. `ensureBlock`'s create bytes are unchanged.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The plan's sentinel text carried a planning ID**
- **Found during:** Census run after Task 2
- **Issue:** `IGNORE_OPEN` as planned ended in `(D-28)`. install/message-references.test.ts (a) refuses planning IDs in product text, and this line is written into users' `.gitignore` files.
- **Fix:** `IGNORE_OPEN = "# grugops: begin — local context threads stay out of git"`
- **Files modified:** install/install-marker.ts
- **Commit:** f5472afb

**2. [Rule 1 - Bug] The doctor's edited-block WARN contained an unclassified removal sentence**
- **Found during:** Census run after Task 2 (install/agents-record.test.ts D-37 removal-matcher census)
- **Issue:** "delete the block and re-run install.js" is a removal sentence the census does not class.
- **Fix:** The edited-block WARN now asks only that the rule line be added back. The missing arm and the older-block arm share one re-run fragment, which leaves one new MSG-1 row for 47-14 instead of two.
- **Files modified:** install/install.ts
- **Commit:** f5472afb

**3. [Rule 3 - Blocking] A derived test assumed every block opens with an HTML comment**
- **Found during:** Census run
- **Issue:** installer-user-edit.test.ts builds BLOCK_FILES from the ledger, so it now covers `.gitignore`. Its open-line finder matched only `<!-- GSD:grugops-...start-here -->`.
- **Fix:** The finder also accepts `IGNORE_OPEN`. The case passes, and a line the user writes inside the `.gitignore` block survives uninstall.
- **Files modified:** install/installer-user-edit.test.ts
- **Commit:** 1b997b35

**4. [Plan mismatch - documented] `--update` does not refresh the `.gitignore` block**
- **Issue:** Task 2 asked `--update` and `--migrate` to refresh the block. In fact `--update` is kit-home-only and reads no target (D-25). A target write there would also have no ledger record, which would break reversibility.
- **Resolution:** A `--migrate` run over an old layout falls through to the install run, so it reaches `ensureThreadsIgnore`. The already-migrated arm writes no marker, and so it writes no block. `--update` changes no byte of `.gitignore`, and a test checks this. The doctor's remedy is a plain re-install, which refreshes an unedited own block.

**5. [Minor] Created `.gitignore` starts with the separator newline**
- **Issue:** Case (a) in the plan says the created file holds exactly the open, rule and close lines. In fact `ensureBlock` creates every absent carrier as `\n` + the block lines and records the separator as `blank-line`. CLAUDE.md is created the same way.
- **Resolution:** The plan required no behaviour change for existing call sites, so the create bytes stay as they are. The test asserts the exact bytes, `\n<open>\n<rule>\n<close>\n`.

**Total deviations:** 3 auto-fixed (2 Rule 1, 1 Rule 3), 2 plan mismatches documented. **Impact:** no scope creep. The two Rule 1 fixes keep product text inside the project's message rules.

## Expected reds for plan 47-14 (D-27 census regeneration)

These are count pins and classification rows that move because install now writes, reads and records `.gitignore`, and because the doctor reaches two new functions. I left each one for 47-14's single regeneration. The figures are measured, not estimated:

- install/installer-cross-version.test.ts: `empty-source: every recorded file that holds its record is removed and named, counted from the ledger`, plus its `unreadable-source`, `other-checkout-symlink`, `empty-source, DRY_RUN` and `one recorded adapter edited by one byte` siblings. RECORDED_FILE_COUNT is 50, measured 51 (49 → 50 in the edited case).
- install/installer-never-installed.test.ts: `WRITE_PATHS is the derived union of every install variant's writes, and its size is WRITE_PATH_COUNT`, 124 → 125.
- install/installer-special-files.test.ts: `READ_PATHS: the union over the install variants plus the read-only inputs, count pinned`, 85 → 86.
- install/installer-user-edit.test.ts: `INSTALLED_FILES is the derived set of every copy-mode variant's files, its size is INSTALLED_FILE_COUNT, and the exclusions are declared`, 83 → 84.
- install/record-truth.test.ts: `REMOVABLE is taken from the marker, has REMOVABLE_COUNT files, ...` (REMOVABLE gains `.gitignore`), and `the pointer files install created are taken from the marker ... CREATED_POINTER_COUNT`, 2 → 3, adding `.gitignore`.
- install/agents-record.test.ts: `the reach is derived from doctor to a fixed point ...`, doctor reach 79 → 81, and `C1: the reach set from doctor() holds the pinned members ...`, WR24_REACH_SIZE 69 → 71. The new members are doctorThreadsIgnore and userIgnoresThreads. Neither reads the kit home: doctorThreadsIgnore reads only TARGET/.gitignore through readForWrite, and userIgnoresThreads is pure.
- install/message-references.test.ts: `(c) every fragment that names install.js or uninstall.js is classed`, `(c) zero hand-built command strings` (69 → 70) and `(f) every install-side re-run remedy is classed` (install.ts 67 → 68). Each needs one new row: install.ts doctorThreadsIgnore `re-run install.js, \`` of class "builder in the same expression" (doctorInstallCommand()). That moves the COMMAND_TABLE class count from 16 to 17.
- install/uninstall-removal.test.ts and install/installer-write-set.test.ts passed.

## Issues Encountered

- Task 1's commit (`d299bc8e`) had an unused `LABEL` const in the test file, so `npm run typecheck` failed at that commit. Task 2's commit removed it, and typecheck passes at HEAD.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- CON-06's installer half is done. Sibling plans in this phase still declare CON-06, so this plan did not mark it Complete in REQUIREMENTS.md.
- Plan 47-14 must move the census pins and add the MSG-1 row listed above.

## Self-Check: PASSED

- FOUND: install/install-marker.ts, install/install.ts, install/uninstall.ts, install/sentinel-block-record.test.ts, install/installer-user-edit.test.ts
- FOUND commits: d299bc8e, 575a2769, 1b997b35, f5472afb (ancestors of HEAD)
- Acceptance: IGNORE_BLOCK_RELS export 1; CONTEXT_THREADS_IGNORE_RULE in install.ts 7; describe title 1; BLOCK_RELS literal unchanged 1; `install.js --help` Error count 0; `-t "gitignore threads rule"` 14 passed (at least 13 required)
- Verification: sentinel-block-record, kit-route and ledger 307/307 pass; `npm run freshness` fresh (105 outputs); `npm run typecheck` exit 0

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-03*
