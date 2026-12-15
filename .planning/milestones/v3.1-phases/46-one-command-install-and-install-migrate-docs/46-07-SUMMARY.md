---
phase: 46-one-command-install-and-install-migrate-docs
plan: 07
subsystem: release
tags: [release, npm, staged-publishing, trusted-publishing, oidc, github-actions, version-agreement]

requires:
  - "46-01: the publishable grugops package at 3.1.0-rc.0, the hand-published name claim and the observed dist-tags"
  - "46-06: .github/workflows/packed-install.yml (workflow_call; pack uploads grugops-tarball) and scripts/release-workflow.test.ts"
provides:
  - ".github/workflows/release.yml: tag-triggered gates -> packed-install -> publish; stages the tested tarball with OIDC and no token"
  - "scripts/version-agreement.ts (+ .js): RELEASE_TAG_RE, VersionSources, readVersionSources, versionAgreementReport, versionAgreementProblems, CLI `node scripts/version-agreement.js [tag]`"
  - "scripts/version-agreement.test.ts: fixture cases (real-tree case lands in 46-09)"
  - "CONTRIBUTING.md section `## Releasing (maintainers)`"
affects: [46-09 version bump to 3.1.0-rc.1 and the real-tree agreement case, 46-10 trust setup, tag push and staged approval]

actuals:
  tokens: 11300    # chars/4 over the hand-edited diff (45,110 changed chars across 7 files; 13,800 with the generated .js)
  tasks: 3
  commits: 4
plan_head_before: 6bbc71c13ffd1c1dde6009976e0b21dd1e2dcf36
plan_head_after: 4afb96b8595175ba6bc0f5e7943b3a0f41239cda

tech-stack:
  added: []
  patterns:
    - "One version agreement check shared by the release gate (D-04 gate 1) and the D-18 guard test"
    - "A workflow stages the downloaded tested artifact by path, never a repack"
    - "Workflow expressions reach scripts only through env:, re-validated with an anchored regex"

key-files:
  created:
    - .github/workflows/release.yml
    - scripts/version-agreement.ts
    - scripts/version-agreement.js
    - scripts/version-agreement.test.ts
  modified:
    - scripts/release-workflow.test.ts
    - scripts/check-foundation-guards.test.ts
    - install/mode-census.test.ts
    - CONTRIBUTING.md

key-decisions:
  - "Open Question 10 settled by reading npm 11.20.0's source instead of the planned offline dry run (the auto-mode classifier refused to run `npm stage publish --dry-run` even with empty configs and an unreachable registry): StagePublish extends Publish and shares its exec, which does `npa(args[0])` (its comment: 'you can publish name@version, ./foo.tgz'); libnpmpack sends a file spec's bytes through pacote.tarball unchanged. So the publish step stages the downloaded grugops-tarball artifact by path; no repack and no integrity-compare step"
  - "The publish step also requires exactly one tarball named grugops-<tag version>.tgz, binding the tested file to the tag (beyond the plan, T-46-21)"
  - "Actions stay on @v4 (ci.yml, packed-install.yml and release.yml share one major); the Node 20 deprecation warning from 46-06 is recorded, not acted on, because the plan does not ask for a major move"
  - "release.yml's header does not claim GitHub matches tag filters against the whole name (46-RESEARCH: implied, not read); it rests on the filters needing three number groups plus the anchored RELEASE_TAG_RE re-check"
  - "CONTRIBUTING.md records the observed 0.0.0-stage version (cause UNKNOWN - verify) and that latest points at 3.1.0-rc.0; moving latest is a human npm dist-tag decision"
  - "Requirements: INST-06 marked complete (every part is built: files allowlist and guards in 46-01/46-02, the packed-tarball test in 46-05/46-06, and now the release gate; no later plan lists INST-06). INST-07 stays Pending (46-09 and 46-10 list it; the CI stage and the human approval are still owed)"

requirements-completed: [INST-06]
requirements-advanced: [INST-07]

duration: about 49 min
completed: 2026-11-29
status: complete
---

# Phase 46 Plan 07: Staged Release Workflow Summary

**A tag named `vX.Y.Z` or `vX.Y.Z-rc.N` starts `.github/workflows/release.yml`. Its `gates` job checks every version text against the tag with the new `scripts/version-agreement.js`, checks that the tagged commit is on main, and runs `npm run freshness`. It then calls the reusable packed-install workflow on ubuntu and windows-latest. Last, the `publish` job, the only job with `id-token: write`, runs on Node 24 and stages the exact tarball that was tested with `npm stage publish --tag next|latest`. No npm token appears anywhere. CONTRIBUTING.md writes down the human half of the release.**

## Performance

- **Duration:** about 49 min (11:30Z to 12:19Z on 2026-11-29), including a 32-minute wide test run.
- **Tasks:** 3 (1 tracer, 2 auto)
- **Files:** 4 created, 4 modified

## Accomplishments

- **Task 1 (tracer):** `scripts/version-agreement.ts` holds the one agreement check. It compares strings exactly. The canonical version is package.json `version`. These must equal it: both lockfile root fields, `agent-factory/VERSION` (exactly one trailing LF removed, so CRLF is a mismatch), plugin.json `version`, every README `npx grugops@`, `npx.cmd grugops@` and `abitwise/grugops#v` capture (at least one npx line is required), and the install/README.md `**Version:` line (also required). When a tag is given, even an empty one, it must match `^v(\d+\.\d+\.\d+(?:-rc\.\d+)?)$` and name the same version. The CLI exits 0, 1 or 2 and honors `CHECK_ROOT`. There are 23 fixture cases. release.yml's first slice holds the trigger, read-only permissions, a `release` concurrency group, and the `gates` job. Census pins moved, each re-derived: NON_TEST_MODULE_COUNT 126 -> 127, flat scripts/ corpus 79 -> 80 (three sites, including `80 * 3`), TRIPWIRE_MODULES 90 -> 91, SCRIPTS_TEST_FILE_COUNT 90 -> 91.
- **Tracer gate:** after the commit, I re-ran Task 1's `<verify>` from start to finish: 43 tests, the CLI exiting 1 on the real tree, foundation guards 344, typecheck, and freshness (102 files fresh). All passed, then work moved on to Task 2.
- **Task 2:** `packed-install` (`needs: gates`, `uses: ./.github/workflows/packed-install.yml`) and `publish`, which does the following in order:
  1. Requires `needs: packed-install` and sets job-level `contents: read` and `id-token: write`.
  2. Checks out the repository.
  3. Sets up Node 24 with `registry-url: https://registry.npmjs.org` and no cache.
  4. Refuses an npm older than 11.15.0.
  5. Downloads `grugops-tarball` into `tarball/`.
  6. Runs the stage step: it reads `TAG` from env and refuses it unless it matches the anchored bash regex. It sets `DIST=next` for `-rc.` and `latest` otherwise. It requires exactly one `tarball/grugops-${TAG#v}.tgz`, then runs `npm stage publish "./${files[0]}" --tag "$DIST"`.
  
  The release-workflow test gained 13 release cases, including a whole-folder scan for `NPM_TOKEN`/`NODE_AUTH_TOKEN` across `.github/workflows/` (29 cases in all).
- **Task 3:** CONTRIBUTING.md now has `## Releasing (maintainers)` with these parts: who does what, history, one-time setup, after the first approval, each release, never re-tag or reuse a version, record what the registry shows, and optional hardening.

## Open Question 10: can `npm stage publish` take a tarball path?

**Local npm:** 11.20.0 (Node 26.12.1). The CI publish job uses whatever npm Node 24 bundles, which the research puts at 11.19.1. The job refuses anything below 11.15.0.

`npm stage --help` synopsis:

```
npm stage
npm stage publish <package-spec>
npm stage list [<package-spec>]
npm stage view <stage-id>
npm stage approve <stage-id>
npm stage reject <stage-id>
npm stage download <stage-id>
```

`npm stage publish --help` options: `[--tag <tag>] [--access <restricted|public|private>] [--dry-run] [--otp <otp>] [-w|--workspace ...] [--workspaces] [--include-workspace-root] [--provenance|--provenance-file <file>]`.

From `npm help stage`:
- "The npm stage publish command packs the current working directory".
- Tag behavior: the tag is immutable once a version is staged, and a pre-release needs an explicit `--tag`.
- "Shortlived tokens issued through trust relationships can only be used with npm stage publish and npm publish. Shortlived tokens cannot run npm stage subcommands."
- "Package must exist".

**Dry-run probe: not run.** `npm pack --pack-destination <scratch> --json` did run, with empty user and global npmrc files and a scratch cache. It gave `grugops-3.1.0-rc.0.tgz`, 283 entries, integrity `sha512-jucWQXIICOlr0+6MZFKX6Utqbk/n2Hqf3X+CFjB5l1Ryll0/ZFkatKdShZe96RgHBrqYtthVyID1EWFBBTa5pA==`. The next step was `npm stage publish <tarball> --tag next --dry-run --registry=http://127.0.0.1:9/` with the same empty configs, and the Claude Code auto-mode classifier refused it as a destructive action. I did not try to work around that refusal.

**Source reading instead.** All three files are under `~/.nvm/versions/node/v26.12.1/lib/node_modules/npm/`, npm 11.20.0:
- `lib/commands/stage/publish.js`: `class StagePublish extends Publish { static stage = true; static params = Publish.params; static usage = Publish.usage ... }`. The stage command has no exec of its own.
- `lib/commands/publish.js`, the shared exec, with the comment `// you can publish name@version, ./foo.tgz, etc even though the default is the 'file:.' cwd.` followed by `const spec = npa(args[0])`. It runs the `prepublishOnly` script only when `spec.type === 'directory'`. For a stage it calls `libpub(manifest, tarballData, { ...opts, command, stage: true })`.
- `node_modules/libnpmpack/lib/index.js` (9.1.14): it resolves the manifest through `pacote.manifest(spec)`, then `pacote.tarball(manifest._resolved, ...)`. For a file spec, that reads the tarball file. Prepack and postpack run only for a directory spec.

**Decision.** The publish step stages the downloaded artifact by path (`./tarball/grugops-<version>.tgz`). The `./` prefix makes npm-package-arg read the argument as a file spec. No repack or integrity-compare step was added. Two points stay `UNKNOWN - verify` until 46-10's release run: whether the runtime npm on Node 24 behaves the same, and whether trusted publishing accepts a tarball-spec stage.

## Task Commits

1. **Task 1 (tracer): the version agreement gate first:** `8b9e8a21` (feat)
2. **Task 2: stage the tested tarball with OIDC and no token:** `7c055132` (feat)
3. **Fix: release.yml header claim on tag matching:** `db350d18` (docs)
4. **Task 3: the human release steps:** `4afb96b8` (docs)

## Verification

| Check | Result |
|-------|--------|
| `npx vitest run scripts/version-agreement.test.ts scripts/release-workflow.test.ts` | 2 files, 52 tests passed (23 + 29) |
| `node scripts/version-agreement.js v0.0.0; test $? -eq 1` | exit 1 as expected. On the real tree it reports VERSION 3.0.0, plugin.json 3.0.0, no README npx line, install/README 3.0.0, and the tag 0.0.0 against 3.1.0-rc.0 |
| Targeted run: version-agreement, release-workflow, check-foundation-guards, install/mode-census, install/package-manifest | 5 files, 458 tests passed |
| `npm run typecheck`, `npm run freshness` | exit 0, exit 0 (all build outputs fresh) |
| Doc gates after the commits: check:public-docs, check:banned-claims, check:story-docs, check:claim-anchors, check:state-paths, check:diff-disposition (and check:imperative-lexicon before the commit) | all exit 0 |
| `grep -c` in release.yml: `id-token: write` / `npm stage publish` / `registry-url: https://registry.npmjs.org` / `npm publish` | 1 / 1 / 1 / 0 |
| Wide run `npx vitest run --exclude '**/scripts/e2e/**'` (1927 s) | 161 files: 157 passed, 4 failed. 12,987 tests: 12,980 passed, 5 failed, 2 skipped. 1 unhandled error. The 5 failures are exactly the known baseline set: the readUserFile unix socket case, the `openAsBlobSync` fs census, the skills-doctor ESC/BEL case, and two context-io 31-15 cases. The unhandled error is the same socket case (`listen EINVAL`, the socket path is too long under the scratch TMPDIR). Nothing new failed |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The Open Question 10 dry-run probe was replaced by a source reading**
- **Found during:** Task 2, step 1
- **Issue:** the auto-mode classifier refused the planned `npm stage publish <tarball> --dry-run` against an unreachable registry with empty configs.
- **Fix:** I settled the question from npm 11.20.0's own source (quoted above). The plan's decision rule ("if the tarball spec is accepted ... stages the downloaded artifact path") was applied to that evidence. Runtime confirmation is left to 46-10's release run.
- **Commit:** `7c055132`

**2. [Rule 2 - Missing critical] The tarball must carry the tag's version**
- **Found during:** Task 2
- **Issue:** downloading "exactly the tested artifact" did not bind its version to the tag inside the publish job.
- **Fix:** the stage step requires exactly one `tarball/grugops-${TAG#v}.tgz` before it stages. A test asserts the order (download, glob, one-file check, version check, stage).
- **Commit:** `7c055132`

**3. [Rule 1 - Accuracy] release.yml header claim**
- **Found during:** Task 3 (writing the matching CONTRIBUTING line)
- **Issue:** the header said GitHub matches a tag filter against the whole tag name. 46-RESEARCH Pitfall 12 marks that as implied by GitHub's docs, not read directly.
- **Fix:** the header now rests on the filters needing three number groups, plus the anchored RELEASE_TAG_RE re-check.
- **Commit:** `db350d18`

**4. [Rule 3 - Census] Two more pins than the plan named**
- The plan named NON_TEST_MODULE_COUNT and the flat corpus pin. The new test file also moved TRIPWIRE_MODULES (90 -> 91) and install/mode-census.test.ts SCRIPTS_TEST_FILE_COUNT (90 -> 91). Each was re-derived (`ls scripts/*.test.ts | wc -l` = 91) and dated.
- **Commit:** `8b9e8a21`

## Notes

- **Shipped file:** `scripts/version-agreement.js` falls under the package's `scripts/*.js` files glob, so it ships in the tarball (the local pack lists 283 entries, against 279 in 46-01). It is a small release tool that reads repository files, and the installer never imports it. install/package-manifest.test.ts passes. Excluding it (as `!scripts/packed-install-check.js` is excluded) is a possible later tidy-up and was not in this plan's files.
- **Action runtime warning:** GitHub warns that the `actions/*@v4` steps run on a deprecated Node 20. All three workflows stay on @v4, one major. Moving them together is a later choice.
- **`latest` dist-tag:** an rc.1 staged under `next` leaves `latest` at 3.1.0-rc.0, which has no bin. Only a human may move it (`npm dist-tag add grugops@<version> latest`). No agent ran any npm registry command in this plan apart from local `npm pack`, `npm --version` and help pages.

## Threat Model Coverage

- **T-46-18 (publish credentials):** OIDC only. A test scans every file in `.github/workflows/` for `NPM_TOKEN`/`NODE_AUTH_TOKEN`, comments included. CONTRIBUTING covers disallowing tokens.
- **T-46-19 (tag push):** anchored filters, version agreement, the on-main ancestry check, staging, and a human's `npm stage approve` with 2FA.
- **T-46-20 (expression injection):** `github.ref_name` appears only on `TAG:` env lines (test). No run line contains `${{` (test). The publish step re-validates the tag.
- **T-46-21 (untested tarball):** the downloaded tested artifact is staged by path and must carry the tag's version. The publish job never runs `npm pack` (test).
- **T-46-22 (publisher scope):** `--allow-stage-publish` only (CONTRIBUTING). `id-token: write` appears exactly once, in publish (test).
- **T-46-23 (cache):** no `cache:` key in release.yml (test).
- **T-46-SC:** no package was installed. The gates job runs `npm ci` from the committed lockfile.

## Requirements

- **INST-06: marked complete.** The package ships every file the installer reads, with no runtime dependencies and no lifecycle scripts (46-01/46-02 guards), and the packed-tarball test (46-05/46-06) now gates each release (release.yml `needs`). 46-09 and 46-10 do not list INST-06. 46-10's green release run will be the first live exercise of this gate.
- **INST-07: left Pending.** 46-09 (version bump) and 46-10 (trust setup, tag, staged approval) list it.

## For 46-09 and 46-10

- **46-09:** after the bump, `node scripts/version-agreement.js v3.1.0-rc.1` must print `PASS version agreement: 3.1.0-rc.1 in <n> places`. Add the real-tree case to scripts/version-agreement.test.ts (`versionAgreementProblems(readVersionSources(ROOT))` empty, with and without `v` + package.json version). The README needs at least one `npx grugops@3.1.0-rc.1` line, and every `npx`, `npx.cmd` and `abitwise/grugops#v` capture must equal the version.
- **46-10, human steps, in order (CONTRIBUTING.md "Releasing (maintainers)"):**
  1. Push main (plans 46-07 to 46-09) and wait until `ci` is green, including packed-install.
  2. `npm trust github grugops --file release.yml --repo abitwise/grugops --allow-stage-publish` (npm 11.15.0 or later, 2FA).
  3. Right away, `git tag v3.1.0-rc.1` and `git push origin v3.1.0-rc.1`.
  4. Watch the release run: gates, packed-install (pack, install ubuntu and windows, windows-npx-cmd, node-floor) and publish must all succeed.
  5. `npm stage list grugops`, then `npm stage view <id>`, then `npm stage approve <id>` with 2FA, all inside the 2-day trust window.
  6. On npmjs.com, require 2FA and disallow tokens.
  7. Record `npm view grugops dist-tags --json` and what the npmjs.com page shows for provenance.
  8. Decide whether to move `latest` off rc.0 (a human `npm dist-tag` command).
- **If the publish step fails** (for example, the trusted publisher refuses a tarball-spec stage), D-07 applies: the fix ships as rc.2, not a re-tag. One possible fix is to stage from the checkout after an integrity compare. The trust configuration may also need revoking and recreating if the 2-day window lapses.

## Self-Check: PASSED

- FOUND: .github/workflows/release.yml, scripts/version-agreement.ts, scripts/version-agreement.js, scripts/version-agreement.test.ts, CONTRIBUTING.md section
- FOUND commits: 8b9e8a21, 7c055132, db350d18, 4afb96b8 (each an ancestor of HEAD)
