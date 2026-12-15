---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 08
subsystem: release
tags: [release-candidate, git-tag, github-actions, npm-stage, dist-tag-next, ci-gate]

requires:
  - phase: 48-feature-docs-and-the-3-1-0-release
    provides: "the rc.3 bump commit b83fccdf on origin's main, with every version text at 3.1.0-rc.3 (48-07)"
provides:
  - "Tag v3.1.0-rc.3 on origin at the bump commit b83fccdf, pushed by the maintainer"
  - "Release run 49407516678 completed/success: every job success, ci-passed counted both ci push runs, and publish staged grugops-3.1.0-rc.3.tgz under dist-tag next as stage 8100853a-7a45-4f19-b146-c2e751711d5d, shasum cee3e34ae5d1a43c373b24a31ee5b292c1b96396"
  - "npm-release deployment 8551659215 for ref v3.1.0-rc.3"
affects: [48-09, 48-10, 48-12]

actuals:
  tokens: 6500
  tasks: 3
  commits: 0
plan_head_before: 7921c697e3d2e737799db57a5f2eebe7f32d3dda
plan_head_after: 7921c697e3d2e737799db57a5f2eebe7f32d3dda

tech-stack:
  added: []
  patterns:
    - "Tag on the bump SHA, not local HEAD: later planning commits may sit above the bump, so the step-2 checks run with sha set to the bump"
    - "A release run is read to its end by a bounded background poll (60 s, 120 min) and recorded from gh run view --json jobs and the job logs"

key-files:
  created: []
  modified: []

key-decisions:
  - "The stage awaiting approval is the expected end of this plan, not a failure: the release run concluded success once publish staged the tarball; approval is the maintainer's in plan 48-09"
  - "C-28-091's tag `UNKNOWN - verify` in docs/audit/28-claim-registry.md is not edited here (this plan changes no repository file); the tag is now verified at b83fccdf, for a later plan to record"

patterns-established:
  - "Each release run record names the run URL, each job's conclusion, the ci-passed PASS line verbatim, the staging line, the stage id and shasum, and the npm-release deployment id"

requirements-completed: [DOC-03]

coverage:
  - id: D1
    description: "Before the tag: the bump commit is on origin's main, the main-push ci run's test (ubuntu-latest) concluded success, 3.1.0-rc.3 is unused on the registry and as a tag, and release.yml routes an -rc. tag to dist-tag next"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "Task 1 verify 1: node scripts/version-agreement.js v3.1.0-rc.3 + empty git ls-remote + versions check -> PASS version agreement: 3.1.0-rc.3 in 12 places; unused: 3.1.0-rc.3, exit 0"
        status: pass
      - kind: other
        ref: "Task 1 verify 2: ubuntu job of every ci push run on b83fccdf -> completed/success, exit 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "The maintainer pushed the tag v3.1.0-rc.3 at the bump commit; no agent pushed a tag"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "git ls-remote origin 'refs/tags/v3.1.0-rc.3*' -> b83fccdf04c8592d631292717182333357684029 refs/tags/v3.1.0-rc.3 (2026-12-14T22:21:31Z and 23:12:00Z)"
        status: pass
    human_judgment: true
    rationale: "Who pushed the tag is a fact only the maintainer can attest; ls-remote proves where the tag points, not who pushed it"
  - id: D3
    description: "Exactly one release run for v3.1.0-rc.3, completed/success, with ci-passed counting both ci push runs and publish staging grugops-3.1.0-rc.3.tgz under dist-tag next in the npm-release environment"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "Task 3 verify: gh run list --workflow release.yml filtered to headBranch v3.1.0-rc.3 -> [{conclusion: success, databaseId: 49407516678, status: completed}], exit 0"
        status: pass
      - kind: other
        ref: "gh run view 49407516678 --log --job 152073875932 -> PASS ci-passed ... in every counted run: 49407516731, 49391707748"
        status: pass
      - kind: other
        ref: "gh run view 49407516678 --log --job 152105244045 -> staging tarball/grugops-3.1.0-rc.3.tgz under dist-tag next; staged with id 8100853a-7a45-4f19-b146-c2e751711d5d"
        status: pass
      - kind: other
        ref: "gh api 'repos/abitwise/grugops/deployments?environment=npm-release' -> deployment 8551659215, ref v3.1.0-rc.3, sha b83fccdf..., status success"
        status: pass
    human_judgment: false

duration: 2h 7m
completed: 2026-12-14
status: complete
---

# Phase 48 Plan 08: Tag v3.1.0-rc.3 and stage it under next Summary

**The maintainer pushed `v3.1.0-rc.3` at the bump commit `b83fccdf`, and release run 49407516678 concluded `success`: `ci-passed` counted both `ci` push runs (49407516731 from the tag, 49391707748 from `main`), and `publish` staged `grugops-3.1.0-rc.3.tgz` under `next` as stage `8100853a-7a45-4f19-b146-c2e751711d5d`, shasum `cee3e34ae5d1a43c373b24a31ee5b292c1b96396`, in the `npm-release` environment (deployment 8551659215). The stage now waits for the maintainer's approval in plan 48-09.**

## Performance

- **Duration:** about 2h 7m wall clock, including the wait for the tag push and the release run
- **Started:** 2026-12-14T21:05Z (first adjacency read, Task 1)
- **Completed:** 2026-12-14T23:12:00Z (last post-run read, Task 3)
- **Tasks:** 3 (2 auto, read-only; 1 checkpoint:human-action, gate blocking-human)
- **Files modified:** 0 repository files (this SUMMARY and the planning state only)

## Accomplishments

- Readiness before the tag was checked the way CONTRIBUTING.md "Each release" step 2 asks, with `sha` set to the bump SHA.
- The maintainer pushed the tag; the agent pushed nothing.
- The release run was read to its end: every job `success`, the CI gate waited for the tag-push `ci` run's ubuntu job, and the version was staged under `next`.
- DOC-03 edges hold: one release run for the tag, both `ci` push runs counted, and nothing else staged.

## Task 1: Readiness before the tag (read-only, no commit)

Run at 2026-12-14T21:58Z by the first executor. `BUMP=b83fccdf04c8592d631292717182333357684029` (from 48-07-SUMMARY). Local HEAD `7921c697` sits one commit above; `git diff --stat b83fccdf HEAD` touches only `.planning/ROADMAP.md`, `.planning/STATE.md` and `48-07-SUMMARY.md`.

- **On main:** `git fetch origin main` printed `* branch main -> FETCH_HEAD`, then `on main`. `git rev-parse origin/main` = `b83fccdf04c8592d631292717182333357684029`.
- **CI loop (step 2):** `run 49391707748 (main) in_progress/: test (ubuntu-latest) completed/success` (printed at 21:58:32Z and 21:58:41Z). Only one `ci` push run for the commit before the tag: 49391707748, created 2026-12-14T21:00:59Z. Its `test (ubuntu-latest)` ran 21:01:02Z to 21:57:54Z (about 57 min, longer than CONTRIBUTING's stated 36 to 48 minutes). `test (windows-latest)` was still `in_progress` (not required by the gate). All five `packed-install` jobs `completed/success`. Plan verify 2 printed `completed/success`, exit 0. Poll log: `/tmp/claude-1000/s/555055097482/scratchpad/poll-ci-rc3.log`.
- **Adjacency:** `npm view grugops versions --json` -> `["0.0.0-stage","3.1.0-rc.0","3.1.0-rc.1","3.1.0-rc.2"]`; dist-tags `{"latest": "3.1.0-rc.2", "next": "3.1.0-rc.2"}`. `git ls-remote origin refs/tags/v3.1.0-rc.3` printed nothing at 21:05Z and 21:58Z. Existing tags: `v3.1.0-rc.1` -> `a9de9a47`, `v3.1.0-rc.2` -> `d503842a`. Release runs before: only rc.2 (46839014514) and rc.1 (46276277925), both `success`. Plan verify 1: `PASS version agreement: 3.1.0-rc.3 in 12 places`, `unused: 3.1.0-rc.3; versions [...]`, exit 0.
- **Routing, D-16 (release.yml, unchanged):** line 88 `- 'v[0-9]+.[0-9]+.[0-9]+'`; line 89 `- 'v[0-9]+.[0-9]+.[0-9]+-rc.[0-9]+'`; line 220 `environment: npm-release`; line 257 `if [[ "$TAG" == *-rc.* ]]; then DIST=next; else DIST=latest; fi`; line 269 `npm stage publish "./${files[0]}" --tag "$DIST"`. `v3.1.0-rc.3` matches the `-rc.` filter and stages under `next`.

## Task 2: The maintainer pushes the tag (human action, no commit)

- **First reply, 2026-12-14:** "tag pushed". At that point the tag was not on origin: the orchestrator's `git ls-remote origin 'refs/tags/v3.1.0-rc.3*'` printed nothing, and no local tag existed. The orchestrator asked him to push again.
- **Second reply, 2026-12-14:** "tag pushed". The orchestrator verified it:
  - `git ls-remote origin 'refs/tags/v3.1.0-rc.3*'` -> `b83fccdf04c8592d631292717182333357684029	refs/tags/v3.1.0-rc.3` (a lightweight tag on the bump SHA)
  - `gh run list --workflow release.yml` -> run 49407516678, headBranch `v3.1.0-rc.3`, created 2026-12-14T22:20:52Z, status `in_progress`
- **Re-checked by this executor at 2026-12-14T22:21:31Z:**

  ```
  $ git ls-remote origin 'refs/tags/v3.1.0-rc.3*'
  b83fccdf04c8592d631292717182333357684029	refs/tags/v3.1.0-rc.3
  ```

  and again at 23:12:00Z, with the same output.

## Task 3: The release run, read to its end (read-only, no commit)

**Run:** https://github.com/abitwise/grugops/actions/runs/49407516678 — event `push`, headBranch `v3.1.0-rc.3`, headSha `b83fccdf04c8592d631292717182333357684029`, created 2026-12-14T22:20:52Z, ended 2026-12-14T23:10:17Z, `completed/success`.

**One run for the tag (concurrency edge):** `gh run list --workflow release.yml --limit 10` at 22:21:31Z listed 49407516678 (`v3.1.0-rc.3`, `queued`), 46839014514 (`v3.1.0-rc.2`) and 46276277925 (`v3.1.0-rc.1`). The plan's Task 3 verify after the run printed `[{"conclusion":"success","databaseId":49407516678,"headBranch":"v3.1.0-rc.3","status":"completed"}]`, exit 0.

**Polling:** a background loop read the run every 60 s from 22:21:42Z to 23:11:18Z (49 polls) and ended on `TERMINAL completed/success`. Log: `/tmp/claude-1000/s/555055097482/scratchpad/poll-release-rc3.log`.

**Jobs** (`gh run view 49407516678 --json jobs`):

| Job | Job id | Started | Completed | Conclusion |
|-----|--------|---------|-----------|------------|
| gates | 152073591748 | 22:20:54Z | 22:21:18Z | success |
| ci-passed | 152073875932 | 22:21:20Z | 23:10:04Z | success |
| packed-install / pack | 152073875966 | 22:21:20Z | 22:21:31Z | success |
| packed-install / node-floor | 152073875962 | 22:21:21Z | 22:21:39Z | success |
| packed-install / install (ubuntu-latest) | 152074025755 | 22:21:33Z | 22:21:51Z | success |
| packed-install / windows-npx-cmd | 152074025593 | 22:21:34Z | 22:22:22Z | success |
| packed-install / install (windows-latest) | 152074025713 | 22:21:34Z | 22:24:34Z | success |
| publish | 152105244045 | 23:10:07Z | 23:10:17Z | success |

**gates** (job log): `PASS version agreement: 3.1.0-rc.3 in 12 places`; the step also runs `git merge-base --is-ancestor "$GITHUB_SHA" origin/main` after `* branch main -> FETCH_HEAD`, and the step passed; `All build outputs fresh: 107 committed .js file(s) match a rebuild of their sources.`

**ci-passed** (job log): 93 `WAIT` polls, from 22:21:34Z to 23:09:29Z. Poll 1:

```
2026-12-14T22:21:34.1321649Z WAIT ci-passed (poll 1): test (ubuntu-latest) on b83fccdf04c8592d631292717182333357684029 succeeded in run 49391707748; waiting for the same job on the same commit in run 49407516731 in_progress [seen: run 49407516731 (push v3.1.0-rc.3, b83fccdf04c8) in_progress; run 49391707748 (push main, b83fccdf04c8) completed/success]
```

The PASS line, verbatim:

```
2026-12-14T23:10:00.7373016Z PASS ci-passed: test (ubuntu-latest) on b83fccdf04c8592d631292717182333357684029 concluded success in every counted run: 49407516731, 49391707748; run 49407516731 is from the push of v3.1.0-rc.3 [seen: run 49407516731 (push v3.1.0-rc.3, b83fccdf04c8) completed/success; run 49391707748 (push main, b83fccdf04c8) completed/success]
```

Both counted runs appear: 49391707748 (push of `main`) and 49407516731 (push of the tag). `publish` started at 23:10:07Z, after `ci-passed` ended at 23:10:04Z, so nothing was staged while a counted run was open.

**packed-install / pack** (job log): `filename: grugops-3.1.0-rc.3.tgz`, `shasum: cee3e34ae5d1a43c373b24a31ee5b292c1b96396`, `integrity: sha512-LKatlrdTC6/qa[...]85HBTRPxAjUPA==`.

**publish** (job log, verbatim lines):

```
2026-12-14T23:10:10.5219238Z staging tarball/grugops-3.1.0-rc.3.tgz under dist-tag next
2026-12-14T23:10:11.8466917Z npm notice filename: grugops-3.1.0-rc.3.tgz
2026-12-14T23:10:11.8468201Z npm notice shasum: cee3e34ae5d1a43c373b24a31ee5b292c1b96396
2026-12-14T23:10:11.8468790Z npm notice integrity: sha512-LKatlrdTC6/qa[...]85HBTRPxAjUPA==
2026-12-14T23:10:11.8469233Z npm notice total files: 429
2026-12-14T23:10:13.2073521Z npm notice Staging to https://registry.npmjs.org/ with tag next and public access
2026-12-14T23:10:13.7536907Z npm notice stage Signed provenance statement with source and build information from GitHub Actions
2026-12-14T23:10:13.7538283Z npm notice stage Provenance statement published to transparency log: https://search.sigstore.dev/?logIndex=4409108044
2026-12-14T23:10:15.9271977Z + grugops@3.1.0-rc.3 (staged with id 8100853a-7a45-4f19-b146-c2e751711d5d)
2026-12-14T23:10:15.9273273Z npm notice stage package grugops@3.1.0-rc.3 has been staged with tag next
```

The staged shasum equals the shasum the `packed-install / pack` job printed, so the staged tarball is the one `packed-install` tested (T-48-23). The log also printed `npm notice npm tokens that bypass 2FA are being restricted for account changes and direct publishing.` and `npm warn Unknown user config "always-auth".`; neither stopped the stage. The 429 files match the local `npm pack` count in 48-07. The local pack's sha256 in 48-07 (`b620100d...`) is a different hash type from npm's sha1 `shasum`, so the two are not compared here.

**npm-release deployment** (`gh api 'repos/abitwise/grugops/deployments?environment=npm-release'`):

```
{"created_at":"2026-12-14T23:10:04Z","creator":"abitwise","environment":"npm-release","id":8551659215,"ref":"v3.1.0-rc.3","sha":"b83fccdf04c8592d631292717182333357684029","task":"deploy"}
{"created_at":"2026-12-02T08:45:02Z","creator":"abitwise","environment":"npm-release","id":8220938673,"ref":"v3.1.0-rc.2","sha":"d503842af98825f5cba6a4a4085f35b95fa439e0","task":"deploy"}
```

Statuses of 8551659215: `waiting` 23:10:05Z, `queued` 23:10:06Z, `in_progress` 23:10:08Z, `success` 23:10:18Z, each with target https://github.com/abitwise/grugops/actions/runs/49407516678/job/152105244045.

**After the run (2026-12-14T23:12:00Z):** `npm view grugops versions dist-tags --json` still lists `["0.0.0-stage","3.1.0-rc.0","3.1.0-rc.1","3.1.0-rc.2"]` with `latest` and `next` at `3.1.0-rc.2`. That is expected: a staged version is not published until the maintainer approves it, and no other version was staged.

**The two ci runs at 23:12Z:** both still `in_progress` because each run's `test (windows-latest)` job has not finished (49391707748 was created at 21:00:59Z). In both, `test (ubuntu-latest)` and the five `packed-install` jobs concluded `success`. The gate does not require the windows leg. The final conclusion of each run is `UNKNOWN - verify` at the time of writing.

## Task Commits

1. **Task 1: Readiness before the tag** - no commit (read-only)
2. **Task 2: The maintainer pushes the tag v3.1.0-rc.3** - no commit (human action)
3. **Task 3: Read the release run to its end and record it** - no commit (read-only)

**Plan metadata:** the docs commit that adds this SUMMARY, STATE.md and ROADMAP.md

## Files Created/Modified

None in the repository. Scratch evidence (not committed), all under `/tmp/claude-1000/s/555055097482/scratchpad/`: `poll-release-rc3.log`, `rel-rc3-jobs.json`, `rel-rc3-gates.log`, `rel-rc3-cipassed.log`, `rel-rc3-publish.log`, `rel-rc3-deploy.json`, `rel.json`.

## Decisions Made

- The stage awaiting approval is the expected end state of this plan, not a failure; plan 48-09 asks the maintainer for `npm stage list grugops` output and the approval.
- C-28-091 in `docs/audit/28-claim-registry.md` still marks the rc.3 tag `UNKNOWN - verify`. This plan changes no repository file, so it is not edited here. The tag is now verified at `b83fccdf`, and a later plan should record that.

## Deviations from Plan

None - plan executed exactly as written. The release run took about 50 minutes (22:20:52Z to 23:10:17Z), inside the 120-minute poll bound.

## Issues Encountered

- The maintainer's first "tag pushed" reply came before the tag was on origin; the orchestrator's ls-remote showed nothing, and a second push put it there. No agent pushed.
- Both `ci` runs on the commit still had `test (windows-latest)` in progress when this was written. The release gate ignores that leg.

## Authentication Gates

None. npm is not logged in on this machine (E401), and no step needed it: `npm view` reads are public, and `npm stage list` is the maintainer's in plan 48-09.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 48-09: the maintainer runs `npm stage list grugops` and `npm stage view 8100853a-7a45-4f19-b146-c2e751711d5d`, checks the shasum `cee3e34ae5d1a43c373b24a31ee5b292c1b96396`, and approves or rejects. After approval, compare the registry's `dist.shasum` for `3.1.0-rc.3` with that shasum and record `npm view grugops dist-tags --json`.
- The rc.3 release record in CONTRIBUTING.md (48-09) can take its CI run URLs, release run URL, PASS line, stage id, shasum and deployment id from this SUMMARY.
- C-28-091's rc.3 tag `UNKNOWN - verify` can now be replaced with the ls-remote proof above.

---
*Phase: 48-feature-docs-and-the-3-1-0-release*
*Completed: 2026-12-14*

## Self-Check: PASSED

- FOUND: 48-08-SUMMARY.md
- No repository files created or modified; commit count measured from the ledger: `git rev-list --count 7921c697..HEAD` = 0 (docs-only plan, legitimate)
- Tag: `git ls-remote origin 'refs/tags/v3.1.0-rc.3*'` -> `b83fccdf04c8592d631292717182333357684029` (23:12:00Z)
- Task 3 verify: exactly one release run for the tag, `completed/success`, exit 0
