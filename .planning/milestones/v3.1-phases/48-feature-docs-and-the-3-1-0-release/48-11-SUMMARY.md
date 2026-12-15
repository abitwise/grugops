---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 11
subsystem: release
tags: [release, git-tag, github-actions, npm-stage, dist-tag-latest, ci-gate]

requires:
  - phase: 48-feature-docs-and-the-3-1-0-release
    provides: "the 3.1.0 bump commit f35dd658 on origin's main, every version text at 3.1.0, local pack shasum b1fbf86ac67d8059f4799c093b8b81bdb306976a (48-10)"
provides:
  - "Tag v3.1.0 on origin at the bump commit f35dd6582a96e68f1777b69ecbf1e9c9132d44c7 (lightweight), pushed by the maintainer"
  - "Release run 49508277189 completed/success: every job success, ci-passed counted both ci push runs (49508277056 from the tag, 49498084134 from main), and publish staged grugops-3.1.0.tgz under dist-tag latest as stage b668cb2e-8771-4b17-a1b4-b5b869262655, shasum b1fbf86ac67d8059f4799c093b8b81bdb306976a"
  - "npm-release deployment 8564525679 for ref v3.1.0, final status success"
affects: [48-12, 48-13]

actuals:
  tokens: 7000
  tasks: 3
  commits: 0
plan_head_before: 86f379bec03fa5e6c1bb3fc88dc0194e3c01b2e7
plan_head_after: 86f379bec03fa5e6c1bb3fc88dc0194e3c01b2e7

tech-stack:
  added: []
  patterns:
    - "Same release-run read as rc.3 (48-08): bounded background poll (60 s, 120 min), then gh run view --json jobs, the job logs and the npm-release deployment"

key-files:
  created: []
  modified: []

key-decisions:
  - "The stage awaiting approval is the expected end of this plan, not a failure; approval is the maintainer's in plan 48-12"
  - "The ci push run on main (49498084134) concluded failure because test (windows-latest) failed (1097 of 15885 tests); the release gate counts only the ubuntu job, and the same leg failed at rc.3, so this is recorded, not fixed here"

patterns-established: []

requirements-completed: []

coverage:
  - id: D1
    description: "Before the tag: the bump commit is on origin's main, the main-push ci run's test (ubuntu-latest) concluded success, 3.1.0 is unused on the registry and as a tag, and release.yml routes a three-part tag to dist-tag latest"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "Task 1 verify 1: on main + node scripts/version-agreement.js v3.1.0 + empty git ls-remote + versions check -> PASS version agreement: 3.1.0 in 12 places; unused: 3.1.0, exit 0"
        status: pass
      - kind: other
        ref: "Task 1 verify 2: ubuntu job of every ci push run on f35dd658 -> completed/success, exit 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "The maintainer pushed the tag v3.1.0 at the bump commit; no agent pushed a tag"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "git ls-remote origin refs/tags/v3.1.0 'refs/tags/v3.1.0^{}' -> f35dd6582a96e68f1777b69ecbf1e9c9132d44c7 refs/tags/v3.1.0 (right after the push, and again at 2026-12-15T10:41:34Z)"
        status: pass
    human_judgment: true
    rationale: "Who pushed the tag is a fact only the maintainer can attest; ls-remote proves where the tag points, not who pushed it"
  - id: D3
    description: "Exactly one release run for v3.1.0, completed/success, with ci-passed counting both ci push runs and publish staging grugops-3.1.0.tgz under dist-tag latest in the npm-release environment"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "Task 3 verify: gh run list --workflow release.yml filtered to headBranch v3.1.0 -> [{conclusion: success, databaseId: 49508277189, headBranch: v3.1.0, status: completed}], exit 0"
        status: pass
      - kind: other
        ref: "gh run view 49508277189 --log --job 152416404929 -> PASS ci-passed ... in every counted run: 49508277056, 49498084134"
        status: pass
      - kind: other
        ref: "gh run view 49508277189 --log --job 152459810729 -> staging tarball/grugops-3.1.0.tgz under dist-tag latest; staged with id b668cb2e-8771-4b17-a1b4-b5b869262655"
        status: pass
      - kind: other
        ref: "gh api 'repos/abitwise/grugops/deployments?environment=npm-release' -> deployment 8564525679, ref v3.1.0, sha f35dd658..., status success"
        status: pass
    human_judgment: false

duration: about 2h 10m
completed: 2026-12-15
status: complete
---

# Phase 48 Plan 11: Tag v3.1.0 and stage it under latest Summary

**The maintainer pushed `v3.1.0` at the bump commit `f35dd658`, and release run 49508277189 concluded `success`: `ci-passed` counted both `ci` push runs (49508277056 from the tag, 49498084134 from `main`), and `publish` staged `grugops-3.1.0.tgz` under `latest` as stage `b668cb2e-8771-4b17-a1b4-b5b869262655`, shasum `b1fbf86ac67d8059f4799c093b8b81bdb306976a`, in the `npm-release` environment (deployment 8564525679). The stage now waits for the maintainer's approval in plan 48-12.**

## Performance

- **Duration:** about 2h 10m wall clock (about 08:33Z, Task 1, to 10:42Z, the last post-run read), most of it the CI and release-run waits
- **Started:** about 2026-12-15T08:33Z (Task 1 by the first executor)
- **Completed:** 2026-12-15T10:42:18Z (last post-run read, Task 3)
- **Tasks:** 3 (2 auto, read-only; 1 checkpoint:human-action, gate blocking-human)
- **Files modified:** 0 repository files (this SUMMARY and the planning state only)

## Accomplishments

- Readiness before the tag was checked the way CONTRIBUTING.md "Each release" step 2 asks, with `sha` set to the bump SHA.
- The maintainer pushed the tag; the agent pushed nothing.
- The release run was read to its end: every job `success`, the CI gate waited for the tag-push `ci` run's ubuntu job, and the version was staged under `latest`.
- The staged shasum matches the `packed-install / pack` job and the local pack recorded in 48-10.

## Task 1: Readiness before the tag (read-only, no commit)

Done by the first executor. `BUMP=f35dd6582a96e68f1777b69ecbf1e9c9132d44c7` (from 48-10-SUMMARY).

- **On main:** the on-main check printed `on main`; `origin/main` = BUMP (read at 08:33:55Z and about 09:25Z).
- **CI loop (step 2):** one `ci` push run on the commit before the tag, 49498084134 (`main`), created 08:30:50Z. `test (ubuntu-latest)` `completed/success`, 08:30:53Z to 09:24:27Z. All five `packed-install` jobs (`node-floor`, `pack`, `install (ubuntu-latest)`, `install (windows-latest)`, `windows-npx-cmd`) `completed/success`. `test (windows-latest)` was still `in_progress` at about 09:29Z; the gate does not count it (final result under Task 3). Verify 2 printed `completed/success`, exit 0. Poll log and script: `/tmp/claude-1000/s/555055097482/scratchpad/poll-ci-310.log`, `/tmp/claude-1000/s/555055097482/scratchpad/poll-ci-310.sh`.
- **Adjacency:** verify 1 exit 0, printing `PASS version agreement: 3.1.0 in 12 places`, an empty ls-remote, and `unused: 3.1.0`. `npm view grugops versions --json` -> `["0.0.0-stage","3.1.0-rc.0","3.1.0-rc.1","3.1.0-rc.2","3.1.0-rc.3"]`; dist-tags `{"latest":"3.1.0-rc.2","next":"3.1.0-rc.3"}`. `git ls-remote origin refs/tags/v3.1.0` printed nothing.
- **Routing, D-16 (release.yml, unchanged):** line 88 `'v[0-9]+.[0-9]+.[0-9]+'`; line 89 `'v[0-9]+.[0-9]+.[0-9]+-rc.[0-9]+'`; line 253, the shape check `^v[0-9]+\.[0-9]+\.[0-9]+(-rc\.[0-9]+)?$`; line 257 `if [[ "$TAG" == *-rc.* ]]; then DIST=next; else DIST=latest; fi`; line 268 `echo "staging ${files[0]} under dist-tag $DIST"`; line 269 `npm stage publish "./${files[0]}" --tag "$DIST"`. `v3.1.0` matches the three-part filter and stages under `latest`.

## Task 2: The maintainer pushes the tag (human action, no commit)

The maintainer ran two `!` commands in the session and typed no reply text:

- `git tag v3.1.0 f35dd6582a96e68f1777b69ecbf1e9c9132d44c7` (no output)
- `git push origin v3.1.0`, whose output was, verbatim:

  ```
  remote: Bypassed rule violations for refs/tags/v3.1.0:
  remote:
  remote: - Cannot create ref due to creations being restricted.
  remote:
  To github.com:abitwise/grugops.git
   * [new tag]           v3.1.0 -> v3.1.0
  ```

The bypass line shows the tag ruleset restricting creation of `refs/tags/v*` (ruleset 28377435, bypass actor: the repository admin role, mode `always`, as recorded in CONTRIBUTING.md) and the maintainer's push bypassing it. Whether the rc tag pushes printed the same lines was not recorded: neither 48-08-SUMMARY nor CONTRIBUTING.md's rc records quote the push output.

Orchestrator verification right after the push: `git ls-remote origin refs/tags/v3.1.0 'refs/tags/v3.1.0^{}'` printed `f35dd6582a96e68f1777b69ecbf1e9c9132d44c7	refs/tags/v3.1.0`, a lightweight tag at BUMP. Release run 49508277189 and ci run 49508277056 (both push, `v3.1.0`) were created at 2026-12-15T09:29:53Z. This executor read the same ls-remote output again at 10:41:34Z.

## Task 3: The release run, read to its end (read-only, no commit)

**Run:** https://github.com/abitwise/grugops/actions/runs/49508277189 — event `push`, headBranch `v3.1.0`, headSha `f35dd6582a96e68f1777b69ecbf1e9c9132d44c7`, created 2026-12-15T09:29:53Z, ended 2026-12-15T10:40:04Z, `completed/success`.

**One run for the tag:** `gh run list --workflow release.yml --limit 5` lists 49508277189 (`v3.1.0`), 49407516678 (`v3.1.0-rc.3`), 46839014514 (`v3.1.0-rc.2`) and 46276277925 (`v3.1.0-rc.1`), all `completed/success`. The plan's Task 3 verify printed `[{"conclusion":"success","databaseId":49508277189,"headBranch":"v3.1.0","status":"completed"}]`, exit 0.

**Polling:** a background loop read the run every 60 s from 09:30:36Z to 10:40:55Z (69 polls) and ended on `TERMINAL completed/success`. Script and log: `/tmp/claude-1000/s/555055097482/scratchpad/poll-release-310.sh`, `/tmp/claude-1000/s/555055097482/scratchpad/poll-release-310.log`.

**Jobs** (`gh run view 49508277189 --json jobs`):

| Job | Job id | Started | Completed | Conclusion |
|-----|--------|---------|-----------|------------|
| gates | 152416056813 | 09:29:56Z | 09:30:27Z | success |
| ci-passed | 152416404929 | 09:30:29Z | 10:39:39Z | success |
| packed-install / pack | 152416405039 | 09:30:30Z | 09:30:55Z | success |
| packed-install / node-floor | 152416405225 | 09:30:29Z | 09:30:42Z | success |
| packed-install / install (windows-latest) | 152416697541 | 09:30:56Z | 09:33:03Z | success |
| packed-install / windows-npx-cmd | 152416697610 | 09:30:56Z | 09:31:49Z | success |
| packed-install / install (ubuntu-latest) | 152416697670 | 09:30:57Z | 09:31:17Z | success |
| publish | 152459810729 | 10:39:43Z | 10:40:04Z | success |

**gates** (job log): `PASS version agreement: 3.1.0 in 12 places`; `git merge-base --is-ancestor "$GITHUB_SHA" origin/main` ran after `* branch main -> FETCH_HEAD` and the step passed; `All build outputs fresh: 107 committed .js file(s) match a rebuild of their sources.`

**ci-passed** (job log): 132 `WAIT` polls, from 09:30:44Z to 10:39:04Z. Poll 1:

```
2026-12-15T09:30:44.8623960Z WAIT ci-passed (poll 1): test (ubuntu-latest) on f35dd6582a96e68f1777b69ecbf1e9c9132d44c7 succeeded in run 49498084134; waiting for the same job on the same commit in run 49508277056 in_progress [seen: run 49508277056 (push v3.1.0, f35dd6582a96) in_progress; run 49498084134 (push main, f35dd6582a96) completed/success]
```

The PASS line, verbatim:

```
2026-12-15T10:39:35.9722268Z PASS ci-passed: test (ubuntu-latest) on f35dd6582a96e68f1777b69ecbf1e9c9132d44c7 concluded success in every counted run: 49508277056, 49498084134; run 49508277056 is from the push of v3.1.0 [seen: run 49508277056 (push v3.1.0, f35dd6582a96) completed/success; run 49498084134 (push main, f35dd6582a96) completed/success]
```

Both counted runs appear: 49498084134 (push of `main`) and 49508277056 (push of the tag). The `[seen: ...]` status `completed/success` there is the ubuntu job's, not the run's (see the CI runs below). `publish` started at 10:39:43Z, after `ci-passed` ended at 10:39:39Z.

**packed-install / pack** (job log): `filename: grugops-3.1.0.tgz`, `shasum: b1fbf86ac67d8059f4799c093b8b81bdb306976a`, `integrity: sha512-VCFEzFHVG67lc[...]h6+4jhmISdYQg==`, `total files: 429`.

**publish** (job log, verbatim lines; the tarball file list is left out):

```
2026-12-15T10:39:55.8580896Z staging tarball/grugops-3.1.0.tgz under dist-tag latest
2026-12-15T10:39:57.1667192Z npm warn Unknown user config "always-auth". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
2026-12-15T10:39:57.5695164Z npm notice 📦  grugops@3.1.0
2026-12-15T10:39:57.5875827Z npm notice filename: grugops-3.1.0.tgz
2026-12-15T10:39:57.5876147Z npm notice package size: 2.3 MB
2026-12-15T10:39:57.5876432Z npm notice unpacked size: 7.8 MB
2026-12-15T10:39:57.5876785Z npm notice shasum: b1fbf86ac67d8059f4799c093b8b81bdb306976a
2026-12-15T10:39:57.5877206Z npm notice integrity: sha512-VCFEzFHVG67lc[...]h6+4jhmISdYQg==
2026-12-15T10:39:57.5877581Z npm notice total files: 429
2026-12-15T10:39:58.7418439Z npm notice npm tokens that bypass 2FA are being restricted for account changes and direct publishing. Learn how to prepare: https://gh.io/npm-gat-bypass2fa-deprecation
2026-12-15T10:39:58.8520792Z npm notice Staging to https://registry.npmjs.org/ with tag latest and public access
2026-12-15T10:39:59.4991589Z npm notice stage Signed provenance statement with source and build information from GitHub Actions
2026-12-15T10:39:59.4992935Z npm notice stage Provenance statement published to transparency log: https://search.sigstore.dev/?logIndex=4415930435
2026-12-15T10:40:01.3931269Z npm notice stage package grugops@3.1.0 has been staged with tag latest
2026-12-15T10:40:01.3932259Z + grugops@3.1.0 (staged with id b668cb2e-8771-4b17-a1b4-b5b869262655)
```

The plan expected the line `staging grugops-3.1.0.tgz under dist-tag latest`; the log prints it with the `tarball/` path prefix, as at rc.3. The staged shasum equals the shasum the `packed-install / pack` job printed, so the staged tarball is the one `packed-install` tested (T-48-23). It also equals the local pack shasum recorded in 48-10 (`b1fbf86ac67d8059f4799c093b8b81bdb306976a`, 429 files). The 2FA-token notice and the `always-auth` warning also appeared at rc.3; neither stopped the stage.

**npm-release deployment** (`gh api 'repos/abitwise/grugops/deployments?environment=npm-release'`, newest two):

```
{"created_at":"2026-12-15T10:39:40Z","creator":"abitwise","environment":"npm-release","id":8564525679,"ref":"v3.1.0","sha":"f35dd6582a96e68f1777b69ecbf1e9c9132d44c7","task":"deploy"}
{"created_at":"2026-12-14T23:10:04Z","creator":"abitwise","environment":"npm-release","id":8551659215,"ref":"v3.1.0-rc.3","sha":"b83fccdf04c8592d631292717182333357684029","task":"deploy"}
```

Statuses of 8564525679: `waiting` 10:39:40Z, `queued` 10:39:41Z (two entries), `in_progress` 10:39:44Z, `success` 10:40:04Z, each with target https://github.com/abitwise/grugops/actions/runs/49508277189/job/152459810729.

**After the run (2026-12-15T10:41:34Z):** `npm view grugops versions dist-tags --json` still lists `["0.0.0-stage","3.1.0-rc.0","3.1.0-rc.1","3.1.0-rc.2","3.1.0-rc.3"]` with `latest` at `3.1.0-rc.2` and `next` at `3.1.0-rc.3`, unchanged from before the tag. That is expected: a staged version is not published until the maintainer approves it.

**The two ci runs on f35dd658, read at 10:42:18Z:**

| Run | Ref | test (ubuntu-latest) | test (windows-latest) | packed-install (5 jobs) | Run conclusion |
|-----|-----|----------------------|-----------------------|-------------------------|----------------|
| 49498084134 | main | success (08:30:53Z to 09:24:27Z) | **failure** (08:30:53Z to 10:39:56Z) | all success | failure |
| 49508277056 | v3.1.0 | success (09:29:56Z to 10:39:31Z) | in_progress: `UNKNOWN - verify` | all success | in_progress: `UNKNOWN - verify` |

The `main` run's `test (windows-latest)` summary: `Test Files  46 failed | 120 passed (166)`, `Tests  1097 failed | 14682 passed | 106 skipped (15885)`, `Duration  7676.38s`. The failures are concentrated in the install suites (`install/agents-record.test.ts`, `install/install.test.ts` and others) and `scripts/runnable-ref/*` (for example 441 in `read-sites.test.ts`, 191 in `state-check.test.ts`); one sample assertion expects `.grugops/install.json holds a malform…` and receives the Windows path form `C:\Users\RUNNER~1\...\.grugops\install.json`. Log: `/tmp/claude-1000/s/555055097482/scratchpad/ci-310-main-windows.log`.

This leg is not new: the rc.3 runs 49391707748 (`main`) and 49407516731 (`v3.1.0-rc.3`), which 48-08 recorded as `UNKNOWN - verify`, both now read `completed/failure` with `test (windows-latest)` `failure`; 49391707748's summary was `Test Files  47 failed | 119 passed (166)`, `Tests  1104 failed | 14675 passed | 106 skipped (15885)`. Every `ci` push run on `main` listed since 2026-12-09 (48407928923) concluded `failure`. 48-09-SUMMARY and CONTRIBUTING.md record the same for rc.2 and rc.3. The release gate counts only the ubuntu job (CONTRIBUTING.md step 2), so the stage is valid under the documented gate; the red Windows test leg is a known carry, not a release-run failure.

## Task Commits

1. **Task 1: Readiness before the tag** - no commit (read-only)
2. **Task 2: The maintainer pushes the tag v3.1.0** - no commit (human action)
3. **Task 3: Read the release run to its end and record it** - no commit (read-only)

**Plan metadata:** the docs commit that adds this SUMMARY, STATE.md and ROADMAP.md

## Files Created/Modified

None in the repository. Scratch evidence (not committed), all under `/tmp/claude-1000/s/555055097482/scratchpad/`: `poll-ci-310.sh`, `poll-ci-310.log`, `poll-release-310.sh`, `poll-release-310.log`, `rel-310-jobs.json`, `rel-310-gates.log`, `rel-310-cipassed.log`, `rel-310-pack.log`, `rel-310-publish.log`, `rel-310-deploy.json`, `rel.json`, `ci-310-main-windows.log`, `ci-310-main-windows.clean.log`.

## Decisions Made

- The stage awaiting approval is the expected end state of this plan, not a failure; plan 48-12 asks the maintainer for `npm stage list grugops` output and the approval.
- The red `test (windows-latest)` leg is recorded with its counts and left for the maintainer; it is outside this plan's read-only scope and outside the release gate.

## Deviations from Plan

None - plan executed exactly as written. The release run took about 70 minutes (09:29:53Z to 10:40:04Z), inside the 120-minute poll bound; `ci-passed` waited 69 minutes for the tag-push run's ubuntu job.

## Issues Encountered

- `test (windows-latest)` failed on the `main` push run (1097 tests), as it did at rc.2 and rc.3. The tag-push run's Windows leg was still running at 10:42:18Z, so its result is `UNKNOWN - verify`.

## Authentication Gates

None. `npm view` reads are public; `npm stage list` and the approval are the maintainer's in plan 48-12.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 48-12: the maintainer runs `npm stage list grugops` and `npm stage view b668cb2e-8771-4b17-a1b4-b5b869262655`, checks the shasum `b1fbf86ac67d8059f4799c093b8b81bdb306976a`, and approves or rejects. After approval, compare the registry's `dist.shasum` for `3.1.0` with that shasum and record `npm view grugops dist-tags --json` (expected: `latest` at `3.1.0`; `next` stays at `3.1.0-rc.3` unless moved by hand).
- The 3.1.0 release record can take the CI run ids, release run URL, PASS line, stage id, shasum and deployment id from this SUMMARY.
- C-28's `v3.1.0` tag `UNKNOWN - verify` (48-10) can now be replaced with the ls-remote proof above.
- Read the final conclusion of ci run 49508277056 (its Windows leg) when it ends.

---
*Phase: 48-feature-docs-and-the-3-1-0-release*
*Completed: 2026-12-15*

## Self-Check: PASSED

- FOUND: 48-11-SUMMARY.md
- No repository files created or modified; commit count measured from the ledger: `git rev-list --count 86f379be..HEAD` = 0 (docs-only plan, legitimate)
- Tag: `git ls-remote origin refs/tags/v3.1.0` -> `f35dd6582a96e68f1777b69ecbf1e9c9132d44c7` (10:41:34Z and again at self-check)
- Bump commit `f35dd658` is an ancestor of HEAD
- Task 3 verify: exactly one release run for the tag, 49508277189, `completed/success`, exit 0 (re-read at self-check)
