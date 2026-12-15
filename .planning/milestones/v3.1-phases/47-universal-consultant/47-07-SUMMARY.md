---
phase: 47-universal-consultant
plan: 07
subsystem: tooling
tags: [host-adapters, subagents, generator, freshness-gate, installer, typescript, docs]

requires:
  - phase: 47-universal-consultant
    provides: "47-05: scripts/host-subagents.ts renderSubagent and subagentFileRel; HOST_TOOLS subagents.adapterDir"
  - phase: 47-universal-consultant
    provides: "47-06: parseModelsHosts and resolveHostModel; ModelsConfig.hostsRaw"
  - phase: 47-universal-consultant
    provides: "47-09: the installer as it stood after the .gitignore threads block"
provides:
  - "scripts/generate-role-adapters.ts writes the Claude adapters and every non-Claude host's role sub-agent set in one build-then-write run; a refused models.hosts map is exit 1 before any write"
  - "install/kit-source.ts srcHostSubagentFiles(srcRoot, hostId): the one lister of a host's committed role sub-agent files"
  - "scripts/adapters-freshness.ts compares every host set by set and bytes, with one PASS line per host"
  - "install.ts GENERATOR_TWINS and the freshness twin list hold the eight-module closure"
  - "The coordinator's Degraded beat and the packaging template's host text say the role switch is the fallback, not the non-Claude default"
affects: [47-10 committed-tree spawn guard, 47-11 installer ownership, 47-12, 47-14 registration and D-27 regeneration, 47-18 live runs]

actuals:
  tokens: 15325
  tasks: 3
  commits: 3
plan_head_before: 6e7e5506ab01d342c6de9c72a27c43265266c3f9
plan_head_after: d4072b0f21e9126e533dc083a6aab2a3a5158065

tech-stack:
  added: []
  patterns:
    - "Test mirrors of the generator derive its import closure as repository-relative paths, resolving each relative import against its own file, so ../install/ modules are mirrored"
    - "Freshness test mirrors regenerate in place before planting drift, so a case is red only for its plant"
    - "A host-tools.js literal that is a path segment of a join passed to cpSync or copyFileSync is a copy (data), not a load"

key-files:
  created: []
  modified:
    - scripts/generate-role-adapters.ts
    - scripts/generate-role-adapters.js
    - scripts/generate-role-adapters.test.ts
    - install/install.ts
    - install/install.js
    - install/install.test.ts
    - install/kit-source.ts
    - install/kit-source.js
    - scripts/adapters-freshness.ts
    - scripts/adapters-freshness.js
    - scripts/adapters-freshness.test.ts
    - agent-factory/packaging/subagent.frontmatter.md
    - scripts/canonical-frontmatter.test.ts
    - scripts/check-foundation-guards.test.ts
    - scripts/check-banned-claims.test.ts
    - install/host-tools.test.ts
    - install/installer-fs-census.test.ts
    - install/host-tools-prose.test.ts
    - scripts/model-dial-consistency.test.ts

key-decisions:
  - "The per-host counts are a second stdout line (`generate-role-adapters: wrote host sub-agent sets: codex N, ...`); the first summary line keeps its text, and the new line starts with no announcement prefix"
  - "The freshness gate compares every host before its verdict and prints the Claude byte result and all host findings together, so one run names every stale set; the Claude set half still stops the run first"
  - "srcHostSubagentFiles restates the five file forms (install/ cannot import scripts/); a freshness test holds it equal to subagentFileRel over a regenerated tree for every host"
  - "kit-source.ts now imports ./host-tools.js (import-free registry); install/ still imports nothing from scripts/"
  - "The R3 residual was rewritten here (the 47-06 hand-off): it keeps its anchor and marker, now names all five hosts, and its Rule B exemption is removed"

patterns-established:
  - "A host role sub-agent set is listed by srcHostSubagentFiles and compared by set then bytes, launch agent and user files excluded"

requirements-completed: [HOST-01, HOST-05]

coverage:
  - id: D1
    description: "One generator run writes every non-Claude host's role sub-agent set (one file per non-coordinator adapter), no model line at zero config, launch agents not written"
    requirement: HOST-01
    verification:
      - kind: integration
        ref: "scripts/generate-role-adapters.test.ts#host sub-agent sets (47-07) zero config"
        status: pass
    human_judgment: false
  - id: D2
    description: "models.hosts: under the tiered preset only the OpenCode files of adapters resolved to opus carry the mapped model; a refused map exits 1 and writes nothing"
    requirement: HOST-01
    verification:
      - kind: integration
        ref: "scripts/generate-role-adapters.test.ts#host sub-agent sets (47-07) models.hosts cases"
        status: pass
    human_judgment: false
  - id: D3
    description: "The freshness gate turns red by name on a hand edit, an extra file, a missing file or an unreadable host directory, ignores a user's own agent file, and passes a regenerated mirror with one PASS line per host"
    requirement: HOST-01
    verification:
      - kind: integration
        ref: "scripts/adapters-freshness.test.ts#host sets (47-07)"
        status: pass
      - kind: other
        ref: "npm run freshness:adapters 2>&1 | grep -c MISSING (prints 5 on the live tree until 47-14 commits the sets)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The installer's mirrored render still works with the eight-module closure; GENERATOR_TWINS and the freshness twin list are pinned equal at 8"
    requirement: HOST-01
    verification:
      - kind: integration
        ref: "install/install.test.ts#model delivery twin cases; install/installer-dry-run.test.ts; install/launcher.test.ts"
        status: pass
    human_judgment: false
  - id: D5
    description: "No kit text the coordinator reads says the other hosts cannot spawn; the Degraded needle stays; spawn paths off Claude Code are UNKNOWN - verify"
    requirement: HOST-05
    verification:
      - kind: other
        ref: "node scripts/check-foundation-guards.js (ALL CHECKS PASSED); scripts/model-dial-consistency.test.ts; install/host-tools-prose.test.ts"
        status: pass
    human_judgment: true
    rationale: "Whether the rewritten tier and host prose reads clearly and is true of each host is a reading judgment; the tests pin wording and needles, and the host behaviour itself waits on the D-26 live runs"

duration: 26min
completed: 2026-12-03
status: complete
---

# Phase 47 Plan 07: Host sub-agent sets from the one generator, gated by freshness Summary

**`generate-role-adapters.js` now writes a pointer-only role sub-agent file per non-coordinator adapter for Codex, Antigravity, OpenCode, Copilot and Pi in the same build-then-write run as the Claude adapters. `adapters-freshness.js` compares each host set by set and bytes through the new `srcHostSubagentFiles` lister. The installer mirrors the eight-module closure. The coordinator's Degraded beat no longer says the other hosts cannot spawn.**

## Performance

- **Duration:** 26 min
- **Started:** 2026-12-03T12:23:52Z
- **Completed:** 2026-12-03T12:50:31Z
- **Tasks:** 3
- **Files modified:** 19 (no file created)

## Accomplishments

- **Generator.** It imports `HOST_TOOLS`, `renderSubagent`, `subagentFileRel`, `parseModelsHosts` and `resolveHostModel`. `parseModelsHosts(modelsConfig.hostsRaw)` runs above the build. A refused map stops the run with exit 1 and every finding before anything is written. For each non-Claude row and each non-coordinator adapter, the generator renders the file from the adapter's own description, role file, lens and capability tokens, with model `resolveHostModel(host, alias, hosts)`. At zero config the live kit gives 20 files per host (100 in all), and none of them has a model line. It writes only after every render has succeeded. A second line names the per-host counts.
- **Installer.** `GENERATOR_TWINS` grows from 4 to 8 members: `host-subagents.js`, `generate-host-entries.js`, `is-entry.js` and `install/host-tools.js`. A comment beside the list gives the reason for each. The mirror creates `install/`. install.ts still imports nothing from scripts/.
- **Lister.** `srcHostSubagentFiles(srcRoot, hostId)` lists `grugops-*` files in the host's own file form and leaves out the launch agent. It returns `[]` when the directory is absent and `null` when the directory cannot be read.
- **Freshness gate.** After the Claude comparison, each host set is compared by set (EXTRA and MISSING named by path) and by bytes (both lengths). An unreadable or empty set fails closed, and each fresh host gets one PASS line. On the live tree today the gate names 5 MISSING sets, as the plan expects until 47-14.
- **Coordinator text.** The Degraded parenthetical in `coordinatorBody` and in the template now reads "a session with no sub-agent tool, the minimal markdown install, or a sub-agent at the nesting limit". The template's other-host bullet and its topology sentence now describe the generated sets, the Orchestrator as the only spawner, and the role switch as the fallback. They also say every spawn path off Claude Code is `UNKNOWN - verify`.

## Task Commits

1. **Task 1: One generator run writes the Claude adapters and every host's sub-agent set** - `adbdca6b` (feat)
2. **Task 2: The adapters freshness gate covers every host set** - `c1a2fb83` (feat)
3. **Task 3: The coordinator's Degraded beat and the template's host text** - `d4072b0f` (docs)

## Files Created/Modified

- `scripts/generate-role-adapters.ts` / `.js` - the host-set build and write, the refusal of a bad `models.hosts`, the second summary line and the new Degraded parenthetical
- `scripts/generate-role-adapters.test.ts` - `describe("host sub-agent sets (47-07)")`, 4 cases; the import-closure walk now follows `../install/`
- `install/install.ts` / `.js` - the eight-member `GENERATOR_TWINS` and the mirror's `install/` directory
- `install/install.test.ts` - the synthetic twin list, the integer pins (4 to 8) and the pairing parser, which now reads `install/` twin copies
- `install/kit-source.ts` / `.js` - `srcHostSubagentFiles`
- `scripts/adapters-freshness.ts` / `.js` - the twin list (8) and the per-host SET and BYTES comparison
- `scripts/adapters-freshness.test.ts` - `describe("host sets (47-07)")`, 7 cases; its mirrors now copy `install/*.js` and regenerate in place
- `agent-factory/packaging/subagent.frontmatter.md` - the Degraded parenthetical, the topology sentence, the other-host bullet and R3
- `scripts/canonical-frontmatter.test.ts`, `scripts/check-foundation-guards.test.ts` - the generator-closure walkers now follow `../install/`
- `install/host-tools.test.ts`, `install/installer-fs-census.test.ts`, `install/host-tools-prose.test.ts`, `scripts/model-dial-consistency.test.ts`, `scripts/check-banned-claims.test.ts` - pins moved, each with a dated reason (see Deviations)

## Decisions Made

See `key-decisions` in the frontmatter.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The freshness twin list moved in Task 1, not Task 2**
- **Found during:** Task 1
- **Issue:** install.test.ts holds the install-side and freshness-side twin lists equal. Growing `GENERATOR_TWINS` alone made that test red, and it would have broken `freshness:adapters`, because the mirrored generator cannot resolve `../install/host-tools.js` without the new twins.
- **Fix:** Added the four twin copies, and the mirror's `install/` directory, to adapters-freshness.ts in the Task 1 commit. The pairing parser now reads `cpSync(join(SCRIPT_ROOT, "install", ...))` as well, and both pins moved from 4 to 8.
- **Files modified:** scripts/adapters-freshness.ts, install/install.test.ts
- **Committed in:** adbdca6b

**2. [Rule 3 - Blocking] Generator-closure walkers in three test files**
- **Found during:** Task 1
- **Issue:** generate-role-adapters.test.ts, canonical-frontmatter.test.ts and check-foundation-guards.test.ts copy the generator closure into mirrors by following `./x.js` imports only. Through host-subagents, the closure now reaches `../install/host-tools.js`, so each mirrored generator failed to start. A fourth helper, `regenerateAdapters`, copies `scripts/*.js` only.
- **Fix:** Each walker now returns repository-relative paths and resolves every relative import against its own file. `regenerateAdapters` also copies `install/host-tools.js`.
- **Committed in:** adbdca6b

**3. [Rule 3 - Blocking] The host-tools load census and the fs census**
- **Found during:** Task 2 (census run)
- **Issue:** `install/host-tools.test.ts` read the freshness gate's `cpSync(join(SCRIPT_ROOT, "install", "host-tools.js"), join(tmp, "install", "host-tools.js"))` as a load passed to a call. It also counted install.ts's `GENERATOR_TWINS` literal as a new data literal. `install/installer-fs-census.test.ts` pinned `renderAdaptersInMirror:mkdirSync` at 3, and the plan's `install/` directory makes 4.
- **Fix:** The census now treats a literal as a copy (data) only when it is a path segment of a `join` that is the source or destination of a `cpSync` or `copyFileSync` call. Every other call argument is still a violation. `HOST_TOOLS_DATA_LITERALS` gained `install.ts@<module>: 1` and `adapters-freshness.ts@<module>: 2`, and the fs-census entry moved to 4. Both changes carry dated notes.
- **Committed in:** c1a2fb83

**4. [Rule 1 - Bug] R3 residual (the 47-06 hand-off, deferred-items item 2)**
- **Found during:** Task 3
- **Issue:** R3 still said that emitting for other hosts "was deliberately not researched", which became false once this plan made the generator emit for them.
- **Fix:** R3 keeps its pinned anchor and its marker. It now says the scope question is settled, names all five hosts and keeps the run-time unknown. Because it no longer omits Pi, its Rule B exemption went stale and was removed (`EXEMPTION_COUNT` 1 to 0). The new bullet's `UNKNOWN - verify` is pinned as `SPAWN_PATH_CLAUSE` in the marker count (5 to 6), with its own presence case.
- **Committed in:** d4072b0f

**5. [Plan mismatch] The coordinator case of adapter-byte-baseline is not red yet**
- The plan expected the coordinator case of `scripts/adapter-byte-baseline.test.ts` to go red here. It passes, because it compares the committed tree with its frozen baseline and this plan does not regenerate the committed coordinator. It will go red when 47-14 regenerates, and 47-14 must then record the Degraded-parenthetical divergence there.

**Total deviations:** 4 auto-fixed (3 blocking, 1 bug) and 1 plan mismatch recorded. **Impact:** no scope growth. Every moved pin carries a dated reason, and no generated output was committed (D-27).

## Issues Encountered

Expected reds until 47-14 (D-27). This plan caused these:
- `npm run freshness:adapters`: all 5 host sets are MISSING, and after Task 3 the committed coordinator adapter's bytes differ.
- `scripts/adapters-freshness.test.ts`: Cases 1, 7, 15 and 16 run the gate over the real tree, so they are the same red.
- `scripts/generate-role-adapters.test.ts`: the K6 case ("a full-corpus regeneration reproduces every live adapter byte for byte") is red, because of the coordinator wording.

These were already red before this plan:
- `install/install.test.ts` "a never-installed target is changed by zero bytes" (23 against 22, `.gitignore`)
- `install/host-tools.test.ts` "owners are called only at the pinned sites"
- `install/message-references.test.ts` (c), (c) and (f), at 47-09's figures (70 against 69)
- `install/record-truth.test.ts` REMOVABLE and CREATED_POINTER_COUNT
- `npm run freshness:hook-manifest` (none of this plan's modules is in the manifest)
- `install/installer-fs-census.test.ts` "every node:fs export ... is classified" fails on `openAsBlobSync`, a Node 26 export. It depends on the Node version, not on this plan's code.

No new module and no new test file was added, so the module-count pins and `SCRIPTS_TEST_FILE_COUNT` did not move because of this plan.

## Verification

- `npm run build`, `npm run typecheck` and `npm run freshness` (105 outputs fresh) exit 0. So do `node scripts/check-foundation-guards.js`, `npm run check:banned-claims` and `node scripts/check-kit-refs.js`, each printing ALL CHECKS PASSED.
- `npx vitest run`, by file:
  - scripts/generate-role-adapters.test.ts: 82 pass, K6 red as above
  - scripts/adapters-freshness.test.ts: 37 pass, the 4 real-tree cases red
  - install/install.test.ts, install/package-manifest.test.ts, install/installer-dry-run.test.ts and install/launcher.test.ts: 566 pass, the 1 known 47-09 red
  - scripts/canonical-frontmatter.test.ts and scripts/check-foundation-guards.test.ts: 382 pass
  - install/host-tools-prose.test.ts and scripts/model-dial-consistency.test.ts: 84 pass
- Acceptance greps:
  - `"scripts/host-subagents.js"` in install.ts: 1
  - `renderSubagent` in the generator: 2
  - `host sub-agent sets (47-07)`: 1
  - untracked files under the host dirs: 0
  - `export function srcHostSubagentFiles`: 1
  - `srcHostSubagentFiles` in adapters-freshness.ts: 4
  - `host sets (47-07)`: 2
  - `the non-Claude-Code host CLIs` in each of the two files: 0
  - the `- **Degraded** —` needle: 1
  - `npm run freshness:adapters | grep -c MISSING`: 5
- The full suite was not run here.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- Plan 47-14 regenerates once (D-27). It commits the five host sets and the regenerated coordinator adapter. It records the Degraded divergence in `scripts/adapter-byte-baseline.test.ts` and adds the host directories to package.json `files` if that plan owns it. After that, `freshness:adapters`, the four real-tree freshness cases and K6 go green.
- HOST-01 and HOST-05 are also declared by 47-05, 47-08, 47-12, 47-14 and 47-18. They are marked Complete only when the last of those plans finishes.
- Whether each host loads these files and spawns from them is still `UNKNOWN - verify`, waiting on the D-26 live runs.

## Self-Check: PASSED

- FOUND: scripts/generate-role-adapters.ts, install/kit-source.ts, scripts/adapters-freshness.ts, install/install.ts, agent-factory/packaging/subagent.frontmatter.md
- FOUND: adbdca6b, c1a2fb83, d4072b0f (ancestors of HEAD)

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-03*
