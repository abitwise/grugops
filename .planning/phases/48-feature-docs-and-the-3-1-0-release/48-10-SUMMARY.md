---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 10
subsystem: release
tags: [release, version-bump, changelog-cut, doc-03, claim-registry]

requires:
  - phase: 48-feature-docs-and-the-3-1-0-release
    provides: "rc.3 verdict PASS; registry versions 3.1.0-rc.0 to 3.1.0-rc.3; dist-tags latest 3.1.0-rc.2, next 3.1.0-rc.3 (48-09)"
provides:
  - "Every version text reads 3.1.0; version-agreement prints `PASS version agreement: 3.1.0 in 12 places`"
  - "CHANGELOG `## [3.1.0] - 2026-12-15` holding the former [Unreleased] entry, an empty [Unreleased], and the versions note dated `3.1.0` (tag `v3.1.0`, 2026-12-15)"
  - "Proof that only release text changed since v3.1.0-rc.3 (b83fccdf): other files changed 0"
  - "grugops-3.1.0.tgz packed locally (429 files, shasum b1fbf86ac67d8059f4799c093b8b81bdb306976a) and the packed-install check PASS"
  - "Bump commit f35dd6582a96e68f1777b69ecbf1e9c9132d44c7 on origin/main, pushed by the maintainer"
affects: [48-11, 48-12, 48-13]

actuals:
  tokens: 1296
  tasks: 3
  commits: 1
plan_head_before: 9c6ab14ea2e876670a57c5f37d13e3f6485d38c0
plan_head_after: f35dd6582a96e68f1777b69ecbf1e9c9132d44c7

tech-stack:
  added: []
  patterns:
    - "The release commit is checked against the passed rc tag by file name: outside .planning/, only version files, CHANGELOG.md, CONTRIBUTING.md and the claim registry may differ"

key-files:
  created: []
  modified:
    - package.json
    - package-lock.json
    - agent-factory/VERSION
    - .claude-plugin/plugin.json
    - README.md
    - install/README.md
    - CHANGELOG.md
    - docs/audit/28-claim-registry.md

key-decisions:
  - "CHANGELOG [3.1.0] dated 2026-12-15; the maintainer confirmed that date for the v3.1.0 tag, so no date-change commit was made"
  - "The rc sentence names 3.1.0-rc.0 to 3.1.0-rc.3, read from npm view grugops versions"
  - "C-28-004, 005, 091 and 092 carry RE-MEASURED 2026-12-15 at 3.1.0 lines; the v3.1.0 tag's existence stays UNKNOWN - verify until plan 48-12"
  - "The push of main is quoted as the maintainer's reply, not as 'Olger stated', because the reply does not end with a typed name"

patterns-established:
  - "A release bump after a passed rc re-runs only the tests and gates that read release text, plus the packed-install check; CI runs the full suite on the push of main"

requirements-completed: []

coverage:
  - id: D1
    description: "Every version text names 3.1.0 and version-agreement passes"
    requirement: DOC-03
    verification:
      - kind: unit
        ref: "node scripts/version-agreement.js v3.1.0 -> PASS version agreement: 3.1.0 in 12 places, exit 0; git grep 3.1.0-rc.3 in the five version files printed nothing"
        status: pass
    human_judgment: false
  - id: D2
    description: "CHANGELOG headings run [Unreleased], [3.1.0], [3.0.0]; [Unreleased] body is one blank line; the versions note carries the heading's date"
    requirement: DOC-03
    verification:
      - kind: unit
        ref: "Task 1 CHANGELOG check -> order 2294 < 2311 < 18422; unreleased body \"\\n\\n\"; date 2026-12-15; note dated true, exit 0"
        status: pass
    human_judgment: false
  - id: D3
    description: "Only release text changed since v3.1.0-rc.3, and every check reading it passes"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "changed-files check -> other files changed since v3.1.0-rc.3: 0"
        status: pass
      - kind: unit
        ref: "build, freshness (107 .js fresh), freshness:guarantees, check-claim-anchors, check-audit-register, check-story-docs exit 0; vitest --maxWorkers=1 on 9 files: 9 passed, 926 passed"
        status: pass
      - kind: integration
        ref: "clean export: vocabulary PASS AUDIT-02 47 docs, banned claims 306 ALL CHECKS PASSED, state-paths PASS 1654 files; npm pack grugops-3.1.0.tgz 429 files; packed-install-check PASS on Node v26.14.0"
        status: pass
    human_judgment: false
  - id: D4
    description: "A named human pushes main; the agent does not"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "maintainer reply 'pushed main, yes today's date is ok'; git fetch -q origin main && git merge-base --is-ancestor f35dd658... origin/main -> on-main; origin/main = f35dd658"
        status: pass
    human_judgment: true
    rationale: "The push is a blocking-human checkpoint; the reply and the fetch check together attest it"

duration: about 38 min wall clock, including the wait for the maintainer's push
completed: 2026-12-15
status: complete
---

# Phase 48 Plan 10: 3.1.0 bump and CHANGELOG cut Summary

**Every version text now reads `3.1.0` and CHANGELOG has `## [3.1.0] - 2026-12-15` above an empty `[Unreleased]`. Nothing but release text changed since the passed `v3.1.0-rc.3` tag. Every check that reads that text passed, including the packed install of `grugops-3.1.0.tgz`. The maintainer pushed bump commit `f35dd658` to `main`.**

## Performance

- **Duration:** about 38 min wall clock (07:53:45Z, the 48-09 docs commit, to about 08:32Z), most of it the wait for the maintainer's push. The bump commit is dated 07:58:01Z. The vitest run started at 07:57:25.
- **Completed:** 2026-12-15
- **Tasks:** 3 (2 auto by the prior executor, 1 checkpoint:human-action done by the maintainer)
- **Files modified:** 8

## Precondition

48-09-SUMMARY.md says "**Verdict: PASS.**" `npm view grugops versions --json` returned `["0.0.0-stage","3.1.0-rc.0","3.1.0-rc.1","3.1.0-rc.2","3.1.0-rc.3"]`, and dist-tags returned `{"latest":"3.1.0-rc.2","next":"3.1.0-rc.3"}`. The precondition holds.

## Task 1: Bump to 3.1.0 and cut the CHANGELOG entry

Commit **`f35dd6582a96e68f1777b69ecbf1e9c9132d44c7`** (`chore(48-10): bump version texts to 3.1.0 and cut the CHANGELOG entry`). It changes exactly the eight planned files: 26 insertions and 24 deletions.

- **Version texts:** `package.json`, `package-lock.json` (its two version lines), `agent-factory/VERSION`, `.claude-plugin/plugin.json`, `README.md` (including `#v3.1.0`) and `install/README.md` all read `3.1.0`.
- **install/README.md:** the tag sentence now reads "From 3.0.0 the release tag carries all three parts, `v<MAJOR>.<MINOR>.<PATCH>`, plus `-rc.<N>` on a release candidate; this version's tag is `v3.1.0`. The releases before 3.0.0 were tagged with two parts (`v2.1`, `v2.2`)."
- **CHANGELOG.md:** `## [Unreleased]` at line 34, `## [3.1.0] - 2026-12-15` at line 36 and `## [3.0.0] - 2026-11-23` at line 232. The versions note reads "`3.1.0` (tag `v3.1.0`, 2026-12-15)". The rc sentence names "`3.1.0-rc.0` to `3.1.0-rc.3`".
- **Claim registry:** C-28-004 (line 203), C-28-005 (line 216), C-28-091 (line 1534) and C-28-092 (line 1547) each gained a "RE-MEASURED 2026-12-15 at 3.1.0 (plan 48-10):" line. Each line names what Task 2 re-ran and carries forward the rc.3 clean-clone suite, the CI packed-install jobs and the 48-09 registry install PASS. The verbatims changed in their version strings only. In C-28-091 the tag `v3.1.0` stays `UNKNOWN - verify` until plan 48-12.

Verify results:

| Check | Exit | Output |
|-------|------|--------|
| `node scripts/version-agreement.js v3.1.0` | 0 | `PASS version agreement: 3.1.0 in 12 places` |
| `node scripts/check-claim-anchors.js` | 0 | ALL CHECKS PASSED |
| CHANGELOG check (plan verify) | 0 | `order 2294 < 2311 < 18422; unreleased body "\n\n"; date 2026-12-15; note dated true` |
| `git grep -n "3\.1\.0-rc\.3"` over the five version files | n/a | nothing printed |
| `node scripts/check-audit-register.js` | 0 | ALL CHECKS PASSED |
| `node scripts/check-diff-disposition.js` | 0 | 0 findings over 45/45 elements |

## Task 2: Only release text changed since the rc tag

`v3.1.0-rc.3` points at `b83fccdf04c8592d631292717182333357684029`. Logs are in `/tmp/claude-1000/s/555055097482/scratchpad/`: `since-rc`, `v310-vitest.log`, `v310-pack.log`, `v310-packed.log` and `v310-gate.out`.

| # | Command | Exit | Output |
|---|---------|------|--------|
| 1 | changed-files check (verify 1) | 0 | `other files changed since v3.1.0-rc.3: 0`. `since-rc` lists `.claude-plugin/plugin.json`, `.planning/ROADMAP.md`, `.planning/STATE.md`, the 48-07, 48-08 and 48-09 SUMMARY files, `CHANGELOG.md`, `CONTRIBUTING.md`, `README.md`, `agent-factory/VERSION`, `docs/audit/28-claim-registry.md`, `install/README.md`, `package-lock.json` and `package.json` |
| 2 | `npm run build`, `npm run freshness`, `npm run freshness:guarantees`, `check-claim-anchors`, `check-audit-register`, `check-story-docs` | 0 each | freshness: 107 .js fresh; each gate ALL CHECKS PASSED |
| 2b | `npx vitest run --maxWorkers=1` on the 9 listed files | 0 | `Test Files 9 passed (9)`, `Tests 926 passed (926)` |
| 3 | clean-export chain (verify 3) | 0 | vocabulary `PASS AUDIT-02: 47 public document(s)`; banned claims 306, ALL CHECKS PASSED; check-state-paths PASS over 1654 files |
| 4 | `npm pack --pack-destination .../v310-pack` | 0 | `grugops-3.1.0.tgz`, total files 429, shasum `b1fbf86ac67d8059f4799c093b8b81bdb306976a`, sha256 `0c0acdcdd020777ae94f450eb9b189bd6f3dfb6b8e4d6b5fba57dc9279631be8` |
| 5 | `node scripts/packed-install-check.js --tarball .../v310-pack --checkout .` (Node v26.14.0) | 0 | `PASS migrate`, `PASS twin`, `PASS uninstall-dry-run`, `PASS uninstall`, `== packed install check: PASS ==` |

## Task 3: The maintainer pushes main (checkpoint:human-action, blocking-human)

- Before the push, the orchestrator showed `git log --oneline origin/main..main`: `f35dd658`, `9c6ab14e`, `02bcf36b`, `337f4e79`. It also showed the version-agreement line and the heading `## [3.1.0] - 2026-12-15`.
- The maintainer's reply, verbatim and in full: "pushed main, yes today's date is ok"
- The reply does not end with a typed name, so it is quoted as the maintainer's reply and not as "Olger stated".
- The orchestrator's check `git fetch -q origin main && git merge-base --is-ancestor f35dd6582a96e68f1777b69ecbf1e9c9132d44c7 origin/main && echo on-main` printed `on-main`. origin/main is `f35dd658`.
- The maintainer confirmed the tag date as 2026-12-15, the CHANGELOG date, so no date-change commit was needed.
- No agent pushed, tagged, approved or moved a dist-tag.

## Task Commits

1. **Task 1: Bump to 3.1.0 and cut the CHANGELOG entry** - `f35dd658` (chore)
2. **Task 2: Prove only release text changed since the rc tag** - no commit (verification only; evidence above)
3. **Task 3: The maintainer pushes main** - no commit (human action)

**Plan metadata:** the docs commit that adds this SUMMARY, STATE.md and ROADMAP.md

## Files Created/Modified

- `package.json`, `package-lock.json`, `agent-factory/VERSION`, `.claude-plugin/plugin.json` - version `3.1.0`
- `README.md` - install line and `#v3.1.0` anchor
- `install/README.md` - version line and the tag sentence for a release
- `CHANGELOG.md` - `## [3.1.0] - 2026-12-15`, an empty `[Unreleased]`, the dated versions note and the rc range
- `docs/audit/28-claim-registry.md` - 3.1.0 verbatims and RE-MEASURED lines on C-28-004, 005, 091 and 092

## Decisions Made

- The CHANGELOG date and the tag date are both 2026-12-15, as the maintainer confirmed.
- The rc range runs from `3.1.0-rc.0` to `3.1.0-rc.3`, read from the registry.
- The v3.1.0 tag stays `UNKNOWN - verify` in C-28-091 until plan 48-12 reads it.

## Deviations from Plan

None that changes the outcome. Four small ones, all recorded by the prior executor:

1. **[Rule 3 - Blocking] The vitest run used a detached worktree.** The untracked `grugops-roadmap-proposal.md` in the main tree breaks 13 cases, and that file must not be touched. The 9 files ran under the scratchpad in a detached worktree with the bump applied, and passed: 9 files, 926 tests. The worktree was removed afterwards.
2. **Order of the pack and the registry lines.** `npm pack` and the packed-install check ran before the registry RE-MEASURED lines were written, so those lines quote output already seen. A repack after the registry edit gave the same sha256, `0c0acdcd...`. The registry is not in the tarball.
3. **CHANGELOG versions note rewrapped.** It was rewrapped to stay under 100 characters a line, with no change to its words.
4. **install/README.md wording.** "the releases before it" became "The releases before 3.0.0" so the sentence still reads right after the reword.

## Issues Encountered

- The untracked `grugops-roadmap-proposal.md` breaks 13 test cases in the main working tree (see deviation 1). It was left untouched and unstaged.

## Authentication Gates

None.

## User Setup Required

None.

## Next Phase Readiness

- origin/main holds `f35dd658`. CI on that push runs the full suite, and `ci-passed` must pass before anything is staged.
- Plan 48-11: the maintainer pushes the `v3.1.0` tag on 2026-12-15, and the release run stages `3.1.0`. Plan 48-12 covers the approval, the registry checks and the tag proof in C-28-091.
- `latest` still points at `3.1.0-rc.2`. No agent moved it.
- DOC-03 is not marked complete here. Plans 48-11 to 48-13 still carry it.

---
*Phase: 48-feature-docs-and-the-3-1-0-release*
*Completed: 2026-12-15*

## Self-Check: PASSED

- FOUND: all eight modified files (package.json, package-lock.json, agent-factory/VERSION, .claude-plugin/plugin.json, README.md, install/README.md, CHANGELOG.md, docs/audit/28-claim-registry.md) and this SUMMARY
- FOUND commit: f35dd658 (ancestor of HEAD, and of origin/main after `git fetch`)
- Commit count measured from the ledger: `git rev-list --count 9c6ab14e..HEAD` = 1
- Re-run at SUMMARY time: `node scripts/version-agreement.js v3.1.0` printed `PASS version agreement: 3.1.0 in 12 places`
