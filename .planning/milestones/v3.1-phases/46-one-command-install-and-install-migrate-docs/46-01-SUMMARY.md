---
phase: 46-one-command-install-and-install-migrate-docs
plan: 01
subsystem: packaging
tags: [npm, package-json, files-allowlist, name-claim, guard-test, human-publish]

requires: []
provides:
  - "package.json is the publishable unscoped `grugops` package at `3.1.0-rc.0`: exact `repository.url`, `publishConfig.access` public, a 27-entry `files` allowlist, no `bin`, no `private`"
  - "install/package-manifest.test.ts: the packed set (from `npm pack --dry-run --json --ignore-scripts`) holds the read set derived from the installer, and the manifest has no lifecycle script and no dependency"
  - "grugops@3.1.0-rc.0 on the npm registry, published by hand by Olger (name claim, does not install)"
affects: [46-04 launcher bin, 46-07 release workflow, 46-09 version bump and docs, 46-10 docs]

actuals:
  tokens: 8700
  tasks: 3
  commits: 5
plan_head_before: 6166d9e1421f6b536fe6065b6c22744b388d6d56
plan_head_after: becbe75008b9d9e7c6dc72a7b46e66f8ea6eae80

tech-stack:
  added: []
  patterns:
    - "A pack-list guard derives the installer's read set from the installer's own source (SOURCE_MARKERS, GENERATOR_TWINS, RUNNABLES, wholeFileEntryRels, shippedDocs, import closures) and compares sets, never a hand-copied list"

key-files:
  created:
    - install/package-manifest.test.ts
    - .planning/phases/46-one-command-install-and-install-migrate-docs/deferred-items.md
  modified:
    - package.json
    - package-lock.json
    - install/README.md
    - docs/audit/28-claim-registry.md
    - install/mode-census.test.ts
    - install/path-spelling-census.test.ts

key-decisions:
  - "Only package.json and the lockfile root move to 3.1.0-rc.0; agent-factory/VERSION, .claude-plugin/plugin.json and README stay 3.0.0 until plan 46-09 moves all to 3.1.0-rc.1"
  - "The guard runs `npm pack --dry-run --json --ignore-scripts`, so a stray lifecycle script is reported by manifestProblems and never run by the guard"
  - "Observed after the hand publish: `latest` also points at 3.1.0-rc.0 (Pitfall 17 resolved: npm set latest on the first publish with --tag next)"
  - "Observed after the hand publish: a public `0.0.0-stage` version exists although the human ran plain `npm publish --tag next --access public`; npm versions are permanent; cause UNKNOWN - verify"

patterns-established:
  - "A guard that reads a list out of the installer's source fails when the list's block is not found or yields no entry, so a renamed constant turns red instead of passing vacuously"

requirements-completed: []
requirements-advanced: [INST-06, INST-07]  # partial: the packed-tarball install gate (46-06/46-07) and CI trusted publishing (46-07, 46-10) are still to come, so neither is marked complete in REQUIREMENTS.md

duration: 263min
completed: 2026-11-28
status: complete
---

# Phase 46 Plan 01: Claim the npm name Summary

**package.json is now the publishable unscoped `grugops@3.1.0-rc.0` with a 27-entry `files` allowlist that packs every file the installer reads, held by a guard test that derives the read set from the installer's source; Olger published rc.0 by hand, and the registry now shows `next` and `latest` at `3.1.0-rc.0` plus a permanent `0.0.0-stage` placeholder**

## Performance

- **Duration:** about 263 min wall clock, most of it waiting for the human publish (Tasks 1 and 2 took about 8 min, 17:15 to 17:23 UTC)
- **Started:** 2026-11-28T17:15:05Z
- **Completed:** 2026-11-28T21:38:04Z
- **Tasks:** 3 (2 automated, 1 human action)
- **Files modified:** 8 (plus deferred-items.md)

## Accomplishments

- package.json: `name` `grugops`, `version` `3.1.0-rc.0`, `private` removed, `repository` `{type: git, url: git+https://github.com/abitwise/grugops.git}`, `publishConfig` `{access: public}` only, 27 `files` entries including the seven host-entry carriers outside `.claude/`, no `bin`. `license`, `type`, `engines`, `scripts` and `devDependencies` unchanged.
- `npm pack --dry-run --json` names `grugops-3.1.0-rc.0.tgz`, 279 files, 2,167,094 B packed, 7,246,601 B unpacked. All seven carriers, `install/README.md` and `install/runnable-package.json` are present. No `docs/audit/`, no `.ts`, no `.testkit.` path.
- package-lock.json: only the four root name/version fields changed. `npm ls --depth=0` is valid.
- install/README.md says the npm package reads `3.1.0-rc.0`, a one-time name claim that does not install. The "**Version: `3.0.0`.**" opening stays.
- docs/audit/28-claim-registry.md C-28-004: only the mechanism text changed. The fenced verbatim block is unchanged. Measured 2026-11-28.
- install/package-manifest.test.ts: `manifestProblems`, `packedSetProblems`, `parsePackReport`, plus real-tree cases. 47/47 pass.
- grugops@3.1.0-rc.0 is on the registry, published by Olger.

## Task Commits

1. **Task 1: The publishable grugops manifest packs the installer's whole read set (tracer)** - `88eba0ac` (feat)
2. **Task 2 RED: failing test for the package-manifest guard** - `1b75e95a` (test)
3. **Task 2 GREEN: implement the package-manifest guard** - `69a33169` (feat)
4. **Deferred item: pre-existing Node 26 fs-census failure logged** - `9525516a` (docs)
5. **Task 3: human publish of grugops@3.1.0-rc.0** - no commit (a registry action by Olger)

`becbe750` (docs(phase-46): record phase execution start) is the orchestrator's STATE.md commit and falls inside the plan's ledger range, so the measured `commits: 5` includes it.

## Task 3: the human publish

**Publisher:** Olger. The resume reply read, verbatim: "published by Olger".

The npm output Olger pasted:

```
npm notice Your package is being processed and may take a few minutes to become available.
+ grugops@3.1.0-rc.0
$ npm view grugops dist-tags --json
{
  "latest": "0.0.0-stage"
}
```

and a few minutes later:

```
$ npm view grugops dist-tags --json
{
  "latest": "3.1.0-rc.0",
  "next": "3.1.0-rc.0"
}
```

**Executor verification, run 2026-11-28 at about 21:38 UTC:**

```
$ npm view grugops@3.1.0-rc.0 version
3.1.0-rc.0
$ npm view grugops dist-tags --json
{
  "latest": "3.1.0-rc.0",
  "next": "3.1.0-rc.0"
}
```

Both acceptance checks pass: the version exists, and `next` is `3.1.0-rc.0`. **`latest` was also set to `3.1.0-rc.0`.**

Orchestrator observations, measured 2026-11-28:

- `npm view grugops versions --json` gives `["0.0.0-stage", "3.1.0-rc.0"]`
- `npm view grugops time --json` gives created 2026-11-28T21:30:28.933Z; `0.0.0-stage` at 2026-11-28T21:30:28.933Z; `3.1.0-rc.0` at 2026-11-28T21:36:39.944Z
- `npm stage list grugops` (npm 11.20.0) gives "No staged versions of package name \"grugops\"."

## Notable outcomes for later plans

1. **`latest` points at a non-installable rc.** Pitfall 17 is now observed, not `UNKNOWN - verify`: on this first publish with `--tag next`, npm also set `latest` to `3.1.0-rc.0`. rc.0 has no `bin`, so an unpinned `npx grugops` today fetches a package that does not run. S-03 (docs show only a pinned version) already covers the docs. Plans 46-07 (release workflow) and 46-09/46-10 (docs, dist-tag handling) need to decide how `latest` moves. A human runs any `npm dist-tag` command. No agent ran one here.
2. **A permanent public `0.0.0-stage` version exists.** It was created at the same instant as the package (21:30:28.933Z), about six minutes before `3.1.0-rc.0`. For a while it was the only version, under `latest`. Olger ran plain `npm publish --tag next --access public`, not `npm stage publish`, so Pitfall 10's assumption (only staging creates the placeholder) did not hold here. The cause is `UNKNOWN - verify`. The "being processed" notice suggests npm sent the first publish through an asynchronous path. npm versions are permanent, so the placeholder stays. Whether to deprecate it is a human decision for a later plan. No agent ran `npm deprecate`.

## Files Created/Modified

- `package.json` - publishable manifest (name, version, repository, publishConfig, files)
- `package-lock.json` - root name/version fields only
- `install/README.md` - version paragraph names the 3.1.0-rc.0 name claim
- `docs/audit/28-claim-registry.md` - C-28-004 mechanism text
- `install/package-manifest.test.ts` - the package-manifest guard (new)
- `install/mode-census.test.ts` - INSTALL_TEST_FILE_COUNT 48 to 49, with a dated note
- `install/path-spelling-census.test.ts` - TEST_SCANNED_FILE_COUNT 48 to 49, with a dated note
- `.planning/phases/46-.../deferred-items.md` - pre-existing Node 26 failure (new)

## Decisions Made

- Only package.json and the lockfile root move to `3.1.0-rc.0`. The kit version texts stay `3.0.0` until plan 46-09.
- `install/README.md` ships in the package, so the guide the installer's messages cite travels with it.
- The `scripts/*.js` and `scripts/runnable-ref/*.js` globs are kept. The guard holds the import closure, so a new imported script cannot be forgotten.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Two file-count censuses tripped by the new test file**
- **Found during:** Task 2
- **Issue:** `install/mode-census.test.ts` INSTALL_TEST_FILE_COUNT and `install/path-spelling-census.test.ts` TEST_SCANNED_FILE_COUNT pin the number of install test files. The new test file made both red. Neither file was in `files_modified`.
- **Fix:** 48 to 49 in both, each with a dated note
- **Files modified:** install/mode-census.test.ts, install/path-spelling-census.test.ts
- **Commit:** 69a33169

**2. [Rule 3 - Blocking] Path spelling in parsePackReport**
- **Found during:** Task 2
- **Issue:** the path-spelling rule t2 refuses a hand-written `replaceAll` separator rewrite in test files
- **Fix:** parsePackReport spells paths with `pathText(f.path, win32)` from `installer-paths.test-support.ts`
- **Files modified:** install/package-manifest.test.ts
- **Commit:** 69a33169

**3. [Rule 2 - Missing critical] The guard never runs a lifecycle script**
- **Found during:** Task 2
- **Issue:** a plain `npm pack --dry-run` runs `prepack`/`postpack` if one ever appears, so the guard would run the very script it should refuse
- **Fix:** the guard runs `npm pack --dry-run --json --ignore-scripts`. The pack list is unchanged.
- **Files modified:** install/package-manifest.test.ts
- **Commit:** 69a33169

**4. [Rule 2 - Missing critical] `files` must list each docs root and negate each checkout-only doc**
- **Found during:** Task 2
- **Issue:** the subset check covers today's tree only. A new checkout-only doc could be packed if its negation is missing.
- **Fix:** an extra real-tree case checks that `files` lists each SHIPPED_DOCS_ROOTS root and negates each CHECKOUT_ONLY_DOCS entry
- **Files modified:** install/package-manifest.test.ts
- **Commit:** 69a33169

**5. [Rule 1 - Bug] Requirements not marked complete**
- **Found during:** state updates
- **Issue:** the workflow's `requirements.mark-complete INST-06 INST-07` marked both requirements complete in REQUIREMENTS.md. INST-06 also requires a packed-tarball install test that gates each release (plans 46-06, 46-07). INST-07 also requires CI trusted publishing with staging (plans 46-07, 46-10). Plans 46-06, 46-07, 46-09 and 46-10 list them too.
- **Fix:** REQUIREMENTS.md change reverted. Both stay Pending. This SUMMARY lists them under `requirements-advanced`, not `requirements-completed`.
- **Files modified:** none (REQUIREMENTS.md left unchanged)

## TDD evidence (Task 2)

**RED:** the full-file TAP run exited 1: 47 tests, 36 failed, 11 passed (stub bodies). The classifier rejected that report as `invalid_record` because of vitest's multi-line YAML diagnostic. The targeted rerun `-t "names a derived path missing from the pack"` exited 1 with 1 failed and 46 skipped:

```
not ok 34 ... names a derived path missing from the pack
AssertionError: expected false to be true  (install/package-manifest.test.ts:253:71)
```

`gsd-tools check tdd-red-evidence` returned `RED_EVIDENCE_OK (target_test_failed)`. Evidence record: `/tmp/claude-1000/-home-olger-projects-public-grugops/6f361b05-3f4d-4443-971b-54b1628bf854/scratchpad/46-01-red.json` (raw TAP in `red-tap.txt` and `red-tap2.txt` alongside; scratch space, may be cleared).

**GREEN:** `npx vitest run install/package-manifest.test.ts`: 47/47 pass. `npm run typecheck` exit 0.

**Mutation check:** removing `.pi/grugops-orchestrator.md` and `!scripts/*.testkit.js` from `files` turned the real-tree case red with "missing from the pack: .pi/grugops-orchestrator.md" and "packed but must not ship: scripts/ci-workflow.testkit.js (a test kit)". The file was then restored.

## Verification

- Task 1: package.json field check exit 0; the pack check exit 0 (filename, carriers, no excluded path); lockfile root check and `npm ls --depth=0` valid; `npm run check:claim-anchors` ALL CHECKS PASSED (87 comparisons); `npm run check:diff-disposition` ALL CHECKS PASSED.
- Task 1 is a tracer. With `human_verify_mode: end-of-phase` and automated-only checks, the gate re-ran `<verify>` and continued without a checkpoint.
- Task 2: 47/47 pass; typecheck exit 0; `grep -c wholeFileEntryRels` 4, `grep -c CHECKOUT_ONLY_DOCS` 6, `grep -c tools/grugops/claim.js` 0.
- Task 3: `npm view grugops@3.1.0-rc.0 version` gives `3.1.0-rc.0`; dist-tags `{"latest": "3.1.0-rc.0", "next": "3.1.0-rc.0"}`.
- The full suite was not run by this plan.

## Deferred Issues

- `install/installer-fs-census.test.ts` fails on Node 26.12.1 with "UNCLASSIFIED node:fs export openAsBlobSync". It is pre-existing: it fails the same way with the new test file moved aside. Logged in `deferred-items.md` (commit 9525516a).

## Issues Encountered

- The `0.0.0-stage` placeholder and `latest` at rc.0 (see Notable outcomes). Neither blocks this plan's acceptance criteria.

## User Setup Required

Done by Olger: npm account with 2FA, logged in, rc.0 published.

## Next Phase Readiness

- The name `grugops` is claimed, so trusted publishing can now be configured for an existing package (plan 46-07).
- Plan 46-04 adds `bin`. The guard already checks bin targets (string type, shebang line, import closure) once one exists.
- Open for a human: how `latest` moves off rc.0, and whether to deprecate `0.0.0-stage`.

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-11-28*

## Self-Check: PASSED
