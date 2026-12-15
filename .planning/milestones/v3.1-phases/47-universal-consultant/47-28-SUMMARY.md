---
phase: 47-universal-consultant
plan: 28
subsystem: installer
tags: [install, pi, pi-subagents, antigravity, ledger]

requires:
  - phase: 47-universal-consultant
    provides: "plan 47-11 Pi package check (D-25) and host role sub-agent sets; plan 47-19 install/README.md edits"
provides:
  - "piSubagentsDeclared counts the vetted pi-subagents package in its npm, git: and https source forms, and only that package"
  - "the named-Pi refusal and PI_SET_VERIFY name a settings file whose packages entry names a pi-subagents package from another source"
  - "retireRoleFolder: a retired Antigravity role's empty, ledger-recorded folder is removed with its file"
affects: [47-24, install/README.md, HOST-04]

actuals:
  tokens: 13980
  tasks: 2
  commits: 2
plan_head_before: a03083474a0f6a5db78cdd027c2da5e1d735ee71
plan_head_after: 083622330ff4751fc25010429e0fe0b9abfd339b

tech-stack:
  added: []
  patterns:
    - "Vetted-source allowlist (anchored regexes per documented source form) instead of a name-suffix match"
    - "Non-recursive rmdirSync of an owned, real, empty folder only, as uninstall's rmdirIfEmpty does"

key-files:
  created: []
  modified:
    - install/install.ts
    - install/install.js
    - install/install.test.ts
    - install/README.md
    - install/kit-source.ts
    - install/kit-source.js

key-decisions:
  - "Pi package forms re-checked at https://docs.pi.dev/latest/packages on 2026-12-05 (fetched with curl, no WebFetch tool here): npm with optional version, git: with optional ref, https URL as git source, local path; they match the planning description"
  - "Only npm:pi-subagents[@version] and github.com/nicobailon/pi-subagents (git: or https, optional .git, optional @ref) count; a local path does not count because nothing ties it to the checked package"
  - "The other-source line fires for a source whose last name or path segment is pi-subagents (a scoped fork, a local path, another repository); npm:pi-subagents-extra is another package and gets the refusal without that line"
  - "retireRoleFolder also requires a ledger dir entry for the folder (uninstall's ownership rule), not only emptiness; an unrecorded folder is kept and reported left"

patterns-established:
  - "A refusal names the settings file of an uncounted entry and never prints the entry (T-47-29)"

requirements-completed: [HOST-04]

coverage:
  - id: D1
    description: "install --pi counts the vetted package in each documented source form, string and object entries"
    requirement: HOST-04
    verification:
      - kind: integration
        ref: "install/install.test.ts#pi-subagents source forms (47-28)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A scoped fork, local path or other repository is not counted; the named-Pi run exits 1 with the remedy and a line naming the file, without printing the entry; the detected run exits 3 with the same line"
    requirement: HOST-04
    verification:
      - kind: integration
        ref: "install/install.test.ts#pi-subagents source forms (47-28) npm:@tintinweb/pi-subagents / ./pi-subagents / git:github.com/someone/pi-subagents / detected case"
        status: pass
    human_judgment: false
  - id: D3
    description: "Retiring an Antigravity role removes its empty recorded folder; a folder holding anything, or one install did not record, is kept; dry run reports would-remove; a flat host removes no folder"
    verification:
      - kind: integration
        ref: "install/install.test.ts#retired Antigravity role folder (47-28)"
        status: pass
    human_judgment: false
  - id: D4
    description: "install/README.md names the counted Pi source forms, the other-source line, and the retired role folder removal"
    verification:
      - kind: other
        ref: "npm run check:public-docs && npm run check:banned-claims (clean scratch worktree)"
        status: pass
    human_judgment: true
    rationale: "Wording accuracy and readability of the README text is a human reading judgment"

duration: 12min
completed: 2026-12-05
status: complete
---

# Phase 47 Plan 28: Vetted pi-subagents source forms and retired Antigravity role folders Summary

**Install now counts the checked pi-subagents package as `npm:pi-subagents[@version]` or github.com/nicobailon/pi-subagents in its `git:` and https forms, refuses forks such as `npm:@tintinweb/pi-subagents` while naming (never printing) the file that declares them, and removes a retired Antigravity role's empty, recorded `grugops-<name>/` folder.**

## Performance

- **Duration:** about 12 min
- **Started:** 2026-12-05T22:32:54Z
- **Completed:** 2026-12-05T22:44:34Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments

- WR-05: `PI_SUBAGENTS_VETTED_SOURCES` (three anchored regexes) replaces the npm-only check in `piSubagentsDeclared`; the comment cites docs.pi.dev/latest/packages (retrieved 2026-12-05) and says why a name-suffix match is not used.
- `piSubagentsDeclared` returns `otherSource` (the files whose `packages` hold a pi-subagents package from another source); `piSubagentsRemedy` adds one line per such file to both the named-Pi refusal (exit 1) and PI_SET_VERIFY (exit 3). The remedy `pi install npm:pi-subagents` is unchanged.
- IN-02: `retireRoleFolder` removes `grugops-<name>/` after its retired `agent.md` for folder-form hosts (`HOST_SUBAGENT_FORMS`, now exported from kit-source.ts), with one non-recursive `rmdirSync`.
- install/README.md: "Using grugops on Pi", exit-code rows `1` and `3`, and the host-set paragraph updated.

## Task Commits

1. **Task 1: vetted pi-subagents source forms (WR-05, tracer)** - `f5c21298` (feat)
2. **Task 2: retired Antigravity role folder removal (IN-02, tdd)** - `08362233` (feat)

## RED evidence

- **Task 1** (`git:github.com/nicobailon/pi-subagents` case run against the committed install.js before the code change):
  `FAIL install/install.test.ts > pi-subagents source forms (47-28) > git:github.com/nicobailon/pi-subagents declares the vetted package, so --pi writes Pi's role set` with `AssertionError: install.js: the Pi sub-agents need the pi-subagents package, and it is not declared in the files install read, so nothing was installed. ... expected 1 to be +0`. Semantic assessment: the target test ran and failed on the planned assertion (exit status 1 instead of 0, because the refusal fired), not on a setup or load fault.
- **Task 2** (the new cases run against the committed install.js before the code change): `FAIL ... retired Antigravity role folder (47-28) > an unedited stale agent.md is removed with its now-empty grugops-old/ folder, and both are reported removed` — the file line `removed .agents/agents/grugops-old/agent.md` was printed, and the folder line was missing (`expected undefined to be defined`); the dry-run case failed the same way on the missing `would-remove .agents/agents/grugops-old/` line. 2 failed, 3 passed (the keep-folder, unrecorded-folder and flat-host cases already held, as expected before the change). Semantic assessment: the targets ran and failed on the planned folder assertions.
- These are this plan's own test-then-feat steps inside one commit per task, as the plan's task structure gives (one commit per task), not separate `test(...)` commits; the plan is `type: execute`, so the plan-level TDD gate does not apply.

## Files Created/Modified

- `install/install.ts` / `install/install.js` - vetted source forms, other-source line, retireRoleFolder
- `install/install.test.ts` - 15 new source-form cases and 5 folder cases
- `install/README.md` - counted Pi source forms, other-source line, folder removal
- `install/kit-source.ts` / `install/kit-source.js` - `HOST_SUBAGENT_FORMS` exported

## Decisions Made

See key-decisions in the frontmatter.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Exported HOST_SUBAGENT_FORMS from install/kit-source.ts**
- **Found during:** Task 2
- **Issue:** the plan links retireStaleHostSubagents to HOST_SUBAGENT_FORMS's `folder` flag, but the constant was module-private; kit-source.ts was not in files_modified.
- **Fix:** added `export` and a comment; rebuilt kit-source.js.
- **Files modified:** install/kit-source.ts, install/kit-source.js
- **Committed in:** 08362233

**2. [Rule 2 - Missing critical] The folder is removed only when the previous ledger records creating it**
- **Found during:** Task 2
- **Issue:** the plan's action removed an empty parent on emptiness alone; the review's fix and uninstall's rmdirIfEmpty also require a ledger `dir` entry, so a folder the user made is never removed.
- **Fix:** retireRoleFolder checks `owns(ledger, TARGET, dirRel, "dir")`, a real directory with no link on the way, and reports an unrecorded folder `left`; a test pins it.
- **Committed in:** 08362233

**3. [Tooling] WebFetch is not available to this executor**
- The Pi docs page was fetched with `curl` and read as text instead; the page names the forms as planned, so the plan's stop condition did not apply.

**4. [Placement] Tests in install/install.test.ts**
- The existing Pi refusal cases live in install/host-entries.test.ts; the new cases went in install/install.test.ts as the plan names, using spawnBin with a scratch HOME and `piSubagents: false`.

**Total deviations:** 2 auto-fixed (1 blocking, 1 missing critical), 2 notes. **Impact:** narrower removal than planned; no scope creep.

## Issues Encountered

- check:public-docs and check:banned-claims were run in a clean scratch git worktree (the user's untracked grugops-roadmap-proposal.md makes them fail in the main checkout), with this plan's files copied in; both printed ALL CHECKS PASSED. The scratch worktree was removed afterwards.

## Verification

- `npm run build && npx vitest run install/install.test.ts install/host-entries.test.ts install/message-references.test.ts install/installer-dry-run.test.ts`: 4 files passed, 608 passed, 1 skipped.
- Task 1 run (`install/install.test.ts install/message-references.test.ts`): 529 passed, 1 skipped.
- `npm run typecheck`: exit 0. `npm run freshness`: 105 committed .js fresh. `node scripts/check-foundation-guards.js`: ALL CHECKS PASSED.
- `grep -c "nicobailon/pi-subagents" install/install.ts`: 3.
- The full suite was not run here; the orchestrator runs it after the wave.

## User Setup Required

None - no external service configuration required. Nothing under ~/.pi was read, installed, removed or edited; every test uses a scratch HOME.

## Next Phase Readiness

Plan 47-24 can now edit install/install.ts after this plan.

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-05*

## Self-Check: PASSED

## Post-wave fix

The full suite after wave 2 found five new reds that came from this plan's commits (f5c21298, 08362233). Each is fixed; no guard was loosened and each pinned count moved with an argued entry.

- **agent-flag census (2 reds):** runNamedPi and the retired-folder `run` passed their agent flag through a helper the census cannot see; both now pass it through `withAgentFlags`, which leaves an agent-flag list unchanged. The "Pi detected but not named" case is a deliberate flag-less spawn: its exemption is argued and EXEMPT_COUNT moves 10 -> 11. Commit 8a1b0c1e.
- **installer fs census:** `install.ts:retireRoleFolder:rmdirSync x1` classified in CLASSIFIED_SITES as `dry-run-return-above`. Commit b4a6a268.
- **removal-matcher census (agents-record D-37):** `install.ts :: retireRoleFolder :: remove (1)`, the `would-remove` label, classed in REMOVAL_EXEMPT; hits 154 -> 155, table 106 -> 107, install.ts 65 -> 66. Commit 0582a898.
- **host-tools-prose (D-11 Rule B):** the README paragraph named every sequential host but Codex; the folder removal now has its own paragraph that names only Antigravity CLI. Commit b54cff56.

Verification: the six files agent-flag-census, agents-record, host-tools-prose, installer-fs-census, install and host-entries ran 837 passed, 1 skipped, 1 failed. The failure is the known baseline red: installer-fs-census openAsBlobSync, a Node-version artifact. build, typecheck, freshness and foundation guards pass. check:public-docs and check:banned-claims pass in a clean worktree.
