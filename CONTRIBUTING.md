# Contributing to grugops

Thank you for your interest in contributing to grugops. The following rules keep the project
legally clean and on-brand. They are not optional.

## Contributor rules

- Mascot/illustration PRs must be original work and must not resemble the "Grug" children's-book
  character. Maintainers will reject anything that does.
- Do not add copy that claims or implies a tie to the children's books or their characters/stories.
- Keep "grug" usage in the developer-philosophy sense throughout.

## Windows probe

The Windows leg of the `ci` workflow runs the whole suite and takes about two and a half hours.
To check a fix for a Windows failure sooner, start the `windows-probe` workflow
(`.github/workflows/windows-probe.yml`). It runs vitest on `windows-latest` over only the test
files you name and uploads the JSON report as the `vitest-report` artifact, which lists every test
of those files with its status.

GitHub starts a manually started workflow only when its file is on the default branch, so the
probe works once `windows-probe.yml` is on `main`. Push your change to a scratch branch, then:

```sh
gh workflow run windows-probe.yml --ref win/50-<topic> -f files="scripts/a.test.ts install/b.test.ts"
gh run list --workflow windows-probe.yml --branch win/50-<topic> -L 1
gh run view <id> --json status,conclusion
gh run download <id> -n vitest-report -D .tmp-build/w50/<topic>
```

Add `-f name_filter="<text>"` to run only the tests whose names contain that text. The `files`
input takes space-separated repository-relative `.test.ts` paths; the probe refuses an empty list
and any other entry before vitest starts.

The push to the scratch branch also starts a full `ci` run, because `ci` runs on every push. The
probe is a quick signal only. The proof that Windows is green is the `ci` run for a push to
`main`, and no gate reads the probe's result.

## Releasing (maintainers)

A release goes to npm only through the release workflow (`.github/workflows/release.yml`) and npm
staged publishing. The workflow stages a version. A named human approves it, and only then is it
public.

### Who does what

An agent may prepare a release: the version bump, and a passing
`node scripts/version-agreement.js v<version>`. A named human pushes `main`, pushes the tag, and
approves the staged version. No agent approves a staged version, configures trusted publishing or
pushes a release tag, and no agent creates or changes the repository's environments or rulesets.
No agent re-runs a release run either, because a re-run can stage a version, and the human starts
and approves every stage (D-03).
The npm package `grugops` belongs to the maintainer's personal npm account.

### History

`3.1.0-rc.0` was published once by hand to claim the package name. It has no `bin`, so it does not
install. It is the only version ever published by hand; every later version goes through the
release workflow. A package's first version is never staged, because staging a package that does
not yet exist publishes a `0.0.0-stage` placeholder version. A `0.0.0-stage` version appeared on
the registry anyway when rc.0 was published by hand; its cause is `UNKNOWN - verify`, and npm
versions are permanent. After that publish, on 2026-11-28, `npm view grugops dist-tags` showed both
`next` and `latest` at `3.1.0-rc.0`. On 2026-11-29 the maintainer moved `latest` to `3.1.0-rc.1`
and deprecated `3.1.0-rc.0` and `0.0.0-stage`. `npm view grugops@3.1.0-rc.0 deprecated` then
printed `does not install; use the version in the README`, and
`npm view grugops@0.0.0-stage deprecated` printed
`placeholder from staged publishing; not a release`.

### One-time setup

1. Wait until `release.yml` and the packed-install jobs are green on `main`.
2. Configure the trusted publisher so that it may only stage, never publish directly. This needs
   npm 11.15.0 or later and two-factor authentication on your npm account:

   ```sh
   npm trust github grugops --file release.yml --repo abitwise/grugops --allow-stage-publish
   ```

3. Push the first release tag right away. npm requires a new trusted publisher configuration to
   complete its first successful publish within 2 days. Whether a staged version that is not yet
   approved counts as that publish is `UNKNOWN - verify`, so approve the staged version inside the
   2-day window. An expired configuration cannot be edited; it must be revoked and created again.

### After the first approval

On npmjs.com, open the package settings for `grugops` and set publishing access to require
two-factor authentication and disallow tokens. npm's documentation says this setting only affects
traditional token authentication, so publishing through trusted publishing (OIDC) keeps working.
No npm token exists in the repository or in its secrets, and none is added.

### Protecting the publish job

Do this once, before the next release tag, in the order below. The release workflow's `publish`
job runs in the GitHub environment `npm-release` (review WR-04). npm trusted publishing matches the
repository and the workflow file, and matches an environment only when its configuration names
one. Until the steps below are done, anyone with write access could push a branch whose
`release.yml` drops the gates, and npm would accept that run's token. After them, only the
reviewed `release.yml`, run from a `v*` tag the maintainer pushed, can stage a version. The
trusted publisher stays stage-only, and no npm token is added (D-05). Each step says why it sits
where it does. These steps are written down here; a named human performs them, and the release
record says when each was done.

The GitHub setting names below are quoted from docs.github.com, "Managing environments for
deployment", "Creating rulesets for a repository" and "Available rules for rulesets" (read
2026-11-29).

1. **Create the environment `npm-release` and limit it to `v*` tags.** In the repository's
   settings, open Environments, click **New environment**, enter `npm-release` and click
   **Configure environment**. In the **Deployment branches** dropdown choose **Selected branches
   and tags**, click **Add deployment branch or tag rule**, set "Ref type" to **Tag**, enter the
   pattern `v*` and click **Add rule**. Optionally select **Required reviewers** and add yourself,
   so a stage also waits for your approval in GitHub.

   Why first: `release.yml` names the environment, and GitHub creates a missing environment, with
   no protection rules, the first time a job that names it runs. An environment created by hand
   before the next release tag carries its tag rule from the first run.

2. **Add a tag ruleset for tags matching `v*`.** In the repository's settings, open Rulesets,
   click **New ruleset**, then **New tag ruleset**. Give it a name, set its enforcement status to
   **Active**, and under "Target tags" click **Add a target** and include tags matching `v*`.
   Select **Restrict creations**, **Restrict updates** and **Restrict deletions**. In the "Bypass
   list" click **Add bypass** and add the repository admin role, so only the maintainer may create,
   move or delete a release tag. Click **Create**.

   This step is required. The environment's rule checks only the tag's name. Without the ruleset,
   anyone with write access can tag a commit whose `release.yml` was edited, and that run passes
   the environment's tag rule. It comes before step 4, because once npm requires the environment,
   the tag is what decides who can start a stage.

3. **Push `main` with `release.yml` naming the environment.** Releases keep working: the trusted
   publisher does not require an environment yet, and npm accepts a token from a job that runs in
   one.

4. **Immediately before the next release tag, replace the trusted publisher with one that requires
   the environment.** npm has no edit command and a package has one trusted publisher
   configuration, so a change is a revoke and a new configuration
   (docs.npmjs.com/cli/v11/commands/npm-trust, read 2026-11-29). Each command needs npm 11.15.0 or
   later and two-factor authentication:

   ```sh
   npm trust list grugops
   npm trust revoke grugops --id=<trust-id>
   npm trust github grugops --file release.yml --repo abitwise/grugops --env npm-release --allow-stage-publish
   ```

   Then push the release tag at once and approve the staged version within 2 days.

   Why here: if npm required the environment while the `release.yml` on the tagged commit named
   none, npm would refuse the stage, so this follows step 3. A new configuration that completes no
   publish within 2 days expires and must be revoked and created again, so this comes immediately
   before the tag, not earlier.

5. **After that release, record in the release record that the `publish` job ran in
   `npm-release`**, with the link to the run, and which of steps 1 to 4 were done and when.

### Each release

1. Bump every version text together, then check that they agree:
   `node scripts/version-agreement.js v<version>` must print `PASS`.
2. Push `main`. The release run's `ci-passed` job passes only when every `test (ubuntu-latest)`
   job and every `test (windows-latest)` job of a `ci` run (event push) on the tagged commit has
   finished and each concluded `success`. While one is queued or running it waits, even when
   another already succeeded, and it fails as soon as one concluded anything else. The
   `test (windows-latest)` leg is required since Phase 50 (WIN-02): a red, cancelled, timed-out or
   missing Windows job fails the gate, as an ubuntu one does. The tag push starts its own `ci` run,
   and the gate also checks that a `ci` run from the push of this tag is listed: it compares each
   listed run's head branch with the tag name (`GITHUB_REF_NAME`), waits until one matches, and
   waits while a listed `ci` push run on the commit that has not completed lacks one of the two test
   jobs. It does not rely on timing (review WR-07). A listed `ci` push run that has completed
   without one of the required jobs fails the gate at once (review WR-10): that is red CI when it
   completed `failure` or `startup_failure` or with no conclusion, and the re-run step otherwise.
   The release takes about as long as the Windows test job, the slower leg: the slowest of the
   Phase 50 runs took 196 minutes 58 seconds. The gate waits up to 250 minutes, within the job's
   270-minute timeout, and that wait also ends a release whose tag-push `ci` run never appears. A
   GitHub rate limit is waited out as GitHub asks. The release can start without waiting for the
   `main` push run to finish.
   Do not cancel a `ci` run on the tagged commit; a cancelled run fails the gate.

   Tag only a commit on GitHub's `main`; the `gates` job fails any other, and the version is
   spent (review WR-15, IN-32). Before you tag, run the on-main check the `gates` job makes. It
   reads GitHub's `main` (`origin/main`), so a commit on your local `main` that is not pushed
   prints `not on main`:

   ```sh
   sha=$(git rev-parse HEAD)
   git fetch origin main && git merge-base --is-ancestor "$sha" origin/main && echo "on main" || echo "not on main"
   ```

   If it prints `not on main`, do not tag: push `main` first and run it again.

   Every `ci` push run on the commit counts, branch runs included: a run of a feature branch that
   was later fast-forwarded to `main` counts too (review IN-21). A run's own conclusion
   includes every job of the run, such as `packed-install`, so it does not show whether both test
   jobs passed (review IN-28). Before you tag, check the `test (ubuntu-latest)` and
   `test (windows-latest)` jobs of each run (review WR-12). The check prints each run's own status
   and conclusion, then each test job's (review WR-13):

   ```sh
   sha=$(git rev-parse HEAD)
   for id in $(gh run list --workflow ci.yml --commit "$sha" --event push --limit 100 --json databaseId --jq '.[].databaseId'); do
     gh run view "$id" --json databaseId,headBranch,status,conclusion,jobs --jq '"run \(.databaseId) (\(.headBranch)) \(.status)/\(.conclusion): " + ([("test (ubuntu-latest)", "test (windows-latest)") as $n | $n + " " + ([.jobs[] | select(.name == $n) | "\(.status)/\(.conclusion)"] | if length == 0 then "missing" else join(", ") end)] | join("; "))'
   done
   ```

   If the check prints nothing, no `ci` push run is listed for that commit yet. If the on-main
   check above printed `on main`, wait until its run is listed and run the check again. If no run
   is listed a few minutes after the push, open the Actions tab for that push and find out why
   before you tag; whatever stopped that run would also stop the run the tag push starts, which
   `ci-passed` waits for until its 250-minute deadline (review IN-33, IN-35).

   Each run must end with `completed/success` for both its test jobs. What each line means:

   - Both test jobs show `completed/success`: that run is ready, whatever its own conclusion.
   - The run is not yet `completed` and a test job has not completed or shows `missing`: the
     gate would wait for that run. Check again before you tag if you can.
   - A test job shows `completed` with any other conclusion: the gate would fail at once on
     that run. Once the run is `completed`, re-run it.
   - The run is `completed` and a test job shows `missing`: the gate would fail at once on that
     run. Re-run it.

   If a test job fails again, or still shows `missing`, fix the cause in a new commit before
   tagging. GitHub re-runs a run only up to 30 days after it first ran. A run that cannot be
   re-run keeps the gate from passing on this commit, so make a new commit before tagging.
   Nothing is tagged yet, so no version is spent.
3. If the npm trusted publisher does not yet require the environment `npm-release`, do step 4 of
   "Protecting the publish job" first.
4. Tag and push the tag:

   ```sh
   git tag v<version>
   git push origin v<version>
   ```

   A `vX.Y.Z-rc.N` tag stages the version under the dist-tag `next`. A plain `vX.Y.Z` tag stages
   it under `latest`. Other tags, such as the milestone tags `v3.0` and `v3.1`, start no release.
5. Watch the release run. Its jobs are `gates` (version agreement, the tagged commit is on `main`,
   build freshness), `ci-passed` (CI's `test (ubuntu-latest)` and `test (windows-latest)` jobs
   passed on the tagged commit),
   `packed-install` (the packed tarball installs on ubuntu and Windows) and `publish` (stages that
   same tarball, in the environment `npm-release`). When `ci-passed` fails, nothing is staged, and
   its last log line says which of two cases it is:

   ```text
   next step: CI is red on the tagged commit and nothing was staged; fix the code and ship the fix as the next version (CONTRIBUTING.md, Never re-tag, never reuse a version).
   next step: nothing was staged and CI is not known to be red; if the FAIL line names a ci run or job that was cancelled or stale, re-run that ci run first, and if it names action_required, approve that ci run first; if it names a skipped job or run, a re-run will not change it, and no re-run is known to change any other conclusion, so for those the fix ships as the next version; otherwise the maintainer may re-run this ci-passed job alone, only when it is the only failed job of this release run, else the fix ships as the next version (CONTRIBUTING.md, Each release, step 5).
   ```

   - **Red CI** (the first line): a `test (ubuntu-latest)` or `test (windows-latest)` job on the
     tagged commit concluded `failure` or `timed_out`, or completed with no conclusion; or a `ci`
     push run on the tagged commit completed `failure` or `startup_failure` or with no conclusion
     without one of those jobs (review WR-10). Fix it and ship the fix as the next version, as
     "Never re-tag, never reuse a version" says (D-07).
   - **Re-run** (the second line): nothing was staged. The causes are a `ci` job or run on the
     tagged commit that concluded `cancelled`, `stale`, `action_required`, `skipped` or any other
     conclusion that is not red CI (review WR-08, IN-18), and the gate's own cases: a timeout, an
     API refusal, a rate limit past the deadline, an invalid environment, or a response it could
     not read. The first step depends on the conclusion the FAIL line names:
     - `cancelled` or `stale`: re-run that ci run first; the gate reads each run's latest attempt.
       This covers a run cancelled while still queued, which completes without its test jobs
       (review WR-10).
     - `action_required`: approve that ci run first.
     - `skipped` (a skipped job or run): a re-run will not change it; fix the cause and ship the
       fix as the next version.
     - Any other conclusion (for example `neutral`) is not red CI by the gate's rule, but no re-run
       is known to change it, so the fix ships as the next version.
     - After that first step, or straight away for one of the gate's own cases, re-run only the
       `ci-passed` job, and only when it is the release run's only failed job.
       On the run's page, use the re-run icon next to `ci-passed` in the Jobs list and click
       **Re-run jobs**. Or run `gh run rerun --job <job-id>`, where the job id is the `databaseId`
       that `gh run view <run-id> --json jobs --jq '.jobs[] | {name, databaseId}'` prints for
       `ci-passed`. The number in the job page's URL is not that id (`gh run rerun --help`,
       gh 2.103.3, read 2026-11-30).
     - GitHub also re-runs the jobs that depend on it (`publish`), the re-run uses the same
       `GITHUB_SHA` and `GITHUB_REF`, and a run can be re-run up to 30 days after it first ran
       (docs.github.com, "Re-running workflows and jobs", read 2026-11-30). So the re-run runs the
       same reviewed `release.yml` at the same tagged commit and keeps the version.
     - If `packed-install` also failed, do not re-run: follow "Never re-tag, never reuse a
       version" (D-07, review WR-09).
     - If the same refusal comes back, read its HTTP status in the log: a cause in the
       repository's settings can be fixed and `ci-passed` re-run again; a cause in `release.yml`
       needs a new commit, and the fix ships as the next version.
6. Review and decide:

   ```sh
   npm stage list grugops
   npm stage view <stage-id>
   npm stage approve <stage-id>
   ```

   `npm stage approve` asks for two-factor authentication. To refuse the version instead, run
   `npm stage reject <stage-id>`.

### Never re-tag, never reuse a version

npm versions are permanent. When a staged version is rejected, or the release run fails after the
tag was pushed, the fix ships as the next version number (the next `-rc.N`, or a patch), and the
old tag stays as history. Never move, delete and re-push a release tag.

Re-running the `ci-passed` job of a release run that staged nothing, as "Each release" step 5
describes for the re-run case, is neither a re-tag nor a reuse of a version: the tag does not
move, and nothing reached npm.

### Record what the registry shows

After each approval, record the output of `npm view grugops dist-tags --json`, and what the
npmjs.com page for the new version shows about provenance. Missing provenance is a known gap and
does not block a release. Do not claim provenance in any document before it has been seen.

### Release record

#### 3.1.0, 2026-12-15

- Commit `f35dd6582a96e68f1777b69ecbf1e9c9132d44c7` (the 3.1.0 bump; since `v3.1.0-rc.3` only
  release text changed), tag `v3.1.0` (a lightweight tag on that commit). The maintainer's reply
  for `main` was "pushed main, yes today's date is ok"; it does not name who pushed. He pushed the
  tag with `git tag v3.1.0 f35dd6582a96e68f1777b69ecbf1e9c9132d44c7` and `git push origin v3.1.0`
  run in the agent session, and the push printed that it bypassed the tag ruleset's creation
  restriction. The GitHub account `abitwise` is the actor of both `ci` push runs and of the
  release run. Before tagging, the step-2 checks printed `on main` and `run 49498084134 (main)
  in_progress/: test (ubuntu-latest) completed/success`, and `node scripts/version-agreement.js v3.1.0`
  printed `PASS version agreement: 3.1.0 in 12 places`.
- Trusted publisher: `npm trust list grugops` was not read for this release (it asks for a
  one-time password), so its settings at the stage are `UNKNOWN - verify`. The registry's
  `_npmUser` for `3.1.0` is "GitHub Actions" with trusted publisher id `github`.
- Protection (steps 1 and 2 of "Protecting the publish job"), read on 2026-12-15T13:20Z: the
  environment `npm-release` holds deployment policy 68834987, name `v*`, type `tag`, and no
  required reviewers; tag ruleset 28377435 "release tags v*" has enforcement `active`.
- CI runs on that commit: https://github.com/abitwise/grugops/actions/runs/49498084134 (push of
  `main`) and https://github.com/abitwise/grugops/actions/runs/49508277056 (push of the tag). In
  both, `test (ubuntu-latest)` and the five `packed-install` jobs concluded `success`; the
  `test (windows-latest)` job concluded `failure`, so each run's own conclusion is `failure`, as
  at rc.2 and rc.3. The release gate counts only the ubuntu job.
- Release run: https://github.com/abitwise/grugops/actions/runs/49508277189, every job `success`.
  `ci-passed` waited 132 polls (09:30:44Z to 10:39:04Z) for the tag-push run's ubuntu job, then
  printed `PASS ci-passed: test (ubuntu-latest) on f35dd6582a96... concluded success in every
  counted run: 49508277056, 49498084134; run 49508277056 is from the push of v3.1.0`. `publish`
  started at 10:39:43Z, after `ci-passed` ended at 10:39:39Z, printed `staging
  tarball/grugops-3.1.0.tgz under dist-tag latest`, and staged it: stage id
  `b668cb2e-8771-4b17-a1b4-b5b869262655`, shasum `b1fbf86ac67d8059f4799c093b8b81bdb306976a`, the
  shasum `packed-install / pack` printed.
- Environment: the `publish` job ran in `npm-release`.
  `gh api 'repos/abitwise/grugops/deployments?environment=npm-release'` lists deployment
  8564525679 for ref `v3.1.0`, commit `f35dd658...`, created at 2026-12-15T10:39:40Z by
  `abitwise`, status `success`.
- Approval: the maintainer's `npm stage list grugops` showed stage id
  `b668cb2e-8771-4b17-a1b4-b5b869262655`, version `3.1.0`, status `staged`, tag `latest`, date
  staged 2026-12-15T10:40:01.194Z, staged by "GitHub Actions (trusted automation)", shasum
  `b1fbf86ac67d8059f4799c093b8b81bdb306976a`. His `npm stage approve` inside an agent session
  failed with `EOTP`, since that session cannot answer a one-time-password prompt; he then
  approved outside it and replied: "Staged package b668cb2e-8771-4b17-a1b4-b5b869262655 approved
  and published successfully." The registry's `_npmUser` names approver `oeselgtech`, and records
  `3.1.0` published at 2026-12-15T12:13:45Z. Its `dist.shasum` equals the staged shasum above,
  so that stage is the one approved. Later the same day the maintainer replied "pass, all good
  with 3.1.0".
- `npm view grugops dist-tags --json` printed `{"latest": "3.1.0", "next": "3.1.0-rc.3"}` after
  the approval. `npm view grugops versions --json` printed
  `["0.0.0-stage", "3.1.0-rc.0", "3.1.0-rc.1", "3.1.0-rc.2", "3.1.0-rc.3", "3.1.0"]`. No agent
  moved a dist-tag.
- Attestations: the `dist` block of `npm view grugops@3.1.0` has an `attestations` entry, `url`
  `https://registry.npmjs.org/-/npm/v1/attestations/grugops@3.1.0`, `provenance.predicateType`
  `https://slsa.dev/provenance/v1`. Its SLSA statement names workflow
  `.github/workflows/release.yml` at `refs/tags/v3.1.0`, commit `f35dd658...`, and run
  49508277189, attempt 1. What the npmjs.com page shows about provenance was not reported,
  `UNKNOWN - verify`.
- Package lockdown: not re-confirmed for this release, `UNKNOWN - verify`. `gh secret list`
  printed nothing on 2026-12-15.
- The README command, run against the registry on 2026-12-15 from a subfolder of a new git
  repository with a scratch home and an empty npm cache (Node v26.14.0, npm 11.21.3):
  `npx grugops@3.1.0 --claude --yes`, `npx grugops@3.1.0 --check` and
  `npx grugops@3.1.0 uninstall --claude` each exited 0 (run with npx's own `--yes`, so npx did
  not prompt), and the install landed at the repository's top level. The kit home held
  `workflows/19-consult.md`, `workflows/20-upstream-sources.md`, `contracts/upstream.md`,
  `contracts/build-request.md`, `roles/consultant.md`, `docs/upstream-sources.md` and
  `docs/consultant.md`; the repository held `tools/grugops/upstream.js` and six
  `.claude/agents/grugops-consultant*.md` adapters. Every file added since `v3.0.0` and left out
  of the registry tarball (429 files, shasum as above) is on the expected list (planning, `.ts`
  sources, audit, fixtures, workflows and two CI-only scripts).
- The plugin pin `/plugin marketplace add abitwise/grugops#v3.1.0`: not run live.
- Log notices, not failures: npm printed that tokens which bypass 2FA are being restricted, and
  `npm warn Unknown user config "always-auth"`.
- Verdict: PASS.

#### 3.1.0-rc.3, 2026-12-15

- Commit `b83fccdf04c8592d631292717182333357684029`, tag `v3.1.0-rc.3` (a lightweight tag on
  that commit). The maintainer's reply for `main` was "1. pushed", and for the tag "tag pushed";
  neither names who pushed. His first "tag pushed" came before the tag was on origin, and a
  second push put it there. The GitHub account `abitwise` is the actor of both `ci` push runs and
  of the release run. Before tagging, the step-2 checks printed `on main` and
  `run 49391707748 (main) in_progress/: test (ubuntu-latest) completed/success`.
- Trusted publisher: `npm trust list grugops` was not read for this release (it asks for a
  one-time password), so its settings at the stage are `UNKNOWN - verify`. The registry's
  `_npmUser` for `3.1.0-rc.3` is "GitHub Actions" with trusted publisher id `github`.
- Protection (steps 1 and 2 of "Protecting the publish job"), read on 2026-12-15T07:51Z: the
  environment `npm-release` holds deployment policy 68834987, name `v*`, type `tag`, and no
  required reviewers; tag ruleset 28377435 "release tags v*" has enforcement `active`.
- CI runs on that commit: https://github.com/abitwise/grugops/actions/runs/49391707748 (push of
  `main`) and https://github.com/abitwise/grugops/actions/runs/49407516731 (push of the tag). In
  both, `test (ubuntu-latest)` and the five `packed-install` jobs concluded `success`; the
  `test (windows-latest)` job concluded `failure`, so each run's own conclusion is `failure`.
- Release run: https://github.com/abitwise/grugops/actions/runs/49407516678, every job `success`.
  `ci-passed` listed both runs above, the tag-push run in progress; it waited 93 polls
  (22:21:34Z to 23:09:29Z) for that run's ubuntu job, then printed `PASS ci-passed: test
  (ubuntu-latest) on b83fccdf... concluded success in every counted run: 49407516731,
  49391707748; run 49407516731 is from the push of v3.1.0-rc.3`. `publish` started at 23:10:07Z,
  after `ci-passed` ended at 23:10:04Z, and staged `grugops-3.1.0-rc.3.tgz` under `next`: stage
  id `8100853a-7a45-4f19-b146-c2e751711d5d`, shasum `cee3e34ae5d1a43c373b24a31ee5b292c1b96396`,
  the shasum `packed-install / pack` printed.
- Environment: the `publish` job ran in `npm-release`.
  `gh api 'repos/abitwise/grugops/deployments?environment=npm-release'` lists deployment
  8551659215 for ref `v3.1.0-rc.3`, commit `b83fccdf...`, created at 2026-12-14T23:10:04Z by
  `abitwise`, status `success`.
- Approval: the maintainer's `npm stage list grugops` showed stage id
  `8100853a-7a45-4f19-b146-c2e751711d5d`, version `3.1.0-rc.3`, status `staged`, tag `next`,
  staged by "GitHub Actions (trusted automation)", shasum
  `cee3e34ae5d1a43c373b24a31ee5b292c1b96396`. His `npm stage approve` inside an agent session
  failed with `EOTP`, since that session cannot answer a one-time-password prompt; he then
  approved outside it and replied: "Staged package 8100853a-7a45-4f19-b146-c2e751711d5d approved
  and published successfully." The registry's `_npmUser` names approver `oeselgtech`, and records
  `3.1.0-rc.3` published at 2026-12-15T07:48:53Z. Its `dist.shasum` equals the staged shasum
  above, so that stage is the one approved.
- `npm view grugops dist-tags --json` printed `{"latest": "3.1.0-rc.2", "next": "3.1.0-rc.3"}`
  after the approval. `npm view grugops versions --json` printed
  `["0.0.0-stage", "3.1.0-rc.0", "3.1.0-rc.1", "3.1.0-rc.2", "3.1.0-rc.3"]`. No agent moved
  `latest`.
- Attestations: the `dist` block of `npm view grugops@3.1.0-rc.3` has an `attestations` entry,
  `url` `https://registry.npmjs.org/-/npm/v1/attestations/grugops@3.1.0-rc.3`,
  `provenance.predicateType` `https://slsa.dev/provenance/v1`. Its SLSA statement names workflow
  `.github/workflows/release.yml` at `refs/tags/v3.1.0-rc.3`, commit `b83fccdf...`, and run
  49407516678, attempt 1. What the npmjs.com page shows about provenance was not reported,
  `UNKNOWN - verify`.
- Package lockdown: not re-confirmed for this release, `UNKNOWN - verify`. `gh secret list`
  printed nothing on 2026-12-15.
- The README command, run against the registry on 2026-12-15 from a subfolder of a new git
  repository with a scratch home and an empty npm cache (Node v26.14.0, npm 11.21.3):
  `npx grugops@3.1.0-rc.3 --claude --yes`, `npx grugops@3.1.0-rc.3 --check` and
  `npx grugops@3.1.0-rc.3 uninstall --claude` each exited 0 (run with npx's own `--yes`, so npx
  did not prompt), and the install landed at the repository's top level. The kit home held `workflows/19-consult.md`,
  `workflows/20-upstream-sources.md`, `contracts/upstream.md`, `contracts/build-request.md`,
  `roles/consultant.md`, `docs/upstream-sources.md` and `docs/consultant.md`; the repository held
  `tools/grugops/upstream.js` and six `.claude/agents/grugops-consultant*.md` adapters. Every
  file added since `v3.0.0` and left out of the registry tarball is on the expected list
  (planning, `.ts` sources, audit, fixtures, workflows and two CI-only scripts).
- The plugin pin `/plugin marketplace add abitwise/grugops#v3.1.0-rc.3`: not run live.
- Log notices, not failures: npm printed that tokens which bypass 2FA are being restricted, and
  `npm warn Unknown user config "always-auth"`.
- Verdict: PASS.

#### 3.1.0-rc.2, 2026-12-02

- Commit `d503842af98825f5cba6a4a4085f35b95fa439e0`, tag `v3.1.0-rc.2`. The GitHub account
  `abitwise` pushed `main` and the tag. Before tagging, the step-2 checks printed `on main` and
  `run 46750931462 (main) in_progress/: test (ubuntu-latest) in_progress/`.
- Trusted publisher (step 4 of "Protecting the publish job"): `npm trust list grugops` printed
  type `github`, id `fca762cc-d62b-4b21-8b69-ed244813901d`, file `release.yml`, repository
  `abitwise/grugops`, environment `npm-release`, permissions `stage publish`. That output,
  pasted by Olger on 2026-12-02 (time not recorded), shows the environment requirement in place.
  Whether it was in place before the tag push at 2026-12-02T08:11:19Z, and so for the stage at
  08:45Z, is `UNKNOWN - verify`.
- Steps 1 to 3 of "Protecting the publish job" (step 5 asks this record to say when each was
  done). That section asks a named human to perform the steps; an agent performed step 1's tag
  rule and step 2, at the maintainer's instruction. Step 1: the environment `npm-release` was
  created at 2026-11-29T22:12:02Z with a `v*` rule of ref type branch (see "Repository and
  registry settings, 2026-11-29"). On 2026-11-30 an agent, at the maintainer's instruction ("1:
  apply it", phase 46 UAT, test 1), replaced that rule with deployment policy 68834987, name `v*`,
  type `tag`, using `gh api`; no required reviewers were added. Step 2: on 2026-11-30 the same
  agent, at the same instruction, created tag ruleset 28377435 "release tags v*", enforcement
  `active`, created at 2026-11-30T08:31:43Z. Both were read back at 2026-11-30T10:18Z (see
  "Repository settings, 2026-11-30"). Step 3: commit `ad5fe7a7` ("feat(46-13): bind the publish
  job to the protected environment npm-release", dated 2026-11-29T20:15:19Z) names the environment
  in `release.yml`. The first `ci` run for a push of `main` that contains it is
  https://github.com/abitwise/grugops/actions/runs/46318231622, created at 2026-11-29T22:31:15Z,
  actor the GitHub account `abitwise`. Who made the commit, beyond its plan id, is not claimed.
  Steps 1 (tag rule) and 2 were finished after step 3. No release run used `npm-release` in
  between: the environment's only deployment is 8220938673, the rc.2 publish.
- CI runs on that commit: https://github.com/abitwise/grugops/actions/runs/46750931462 (push of
  `main`) and https://github.com/abitwise/grugops/actions/runs/46839014507 (push of the tag). In
  both, `test (ubuntu-latest)` and the five `packed-install` jobs concluded `success`; the
  `test (windows-latest)` job concluded `failure`, so each run's own conclusion is `failure`.
- Release run: https://github.com/abitwise/grugops/actions/runs/46839014514, every job `success`.
  This was the first release run of the CI gate. At its first poll `ci-passed` listed both runs
  above, the tag-push run in progress; it waited 63 polls (08:11:55Z to 08:44:59Z) for that run's
  ubuntu job, then printed `PASS ci-passed: test (ubuntu-latest) on d503842a... concluded success
  in every counted run: 46839014507, 46750931462; run 46839014507 is from the push of
  v3.1.0-rc.2`. `publish` started at 08:45:07Z, after `ci-passed` ended at 08:45:02Z. `gates`
  checked out with `persist-credentials: false`, and its `git fetch origin main` and on-main check
  passed. `publish`, with no checkout, staged `grugops-3.1.0-rc.2.tgz` under `next`: stage id
  `c91857e5-90a4-4148-908c-aadcf83c2a9f`, shasum `2f2f01c339697f273b1c694a0aac555ca7162888`.
- Environment (step 5): the `publish` job ran in the GitHub environment `npm-release`.
  `release.yml` at the tag sets `environment: npm-release` for it, and
  `gh api 'repos/abitwise/grugops/deployments?environment=npm-release'` lists deployment
  8220938673 for ref `v3.1.0-rc.2`, commit `d503842a...`, created at 2026-12-02T08:45:02Z by
  `abitwise`. Release run: https://github.com/abitwise/grugops/actions/runs/46839014514.
- Approval: Olger stated on 2026-12-02 that he ran `npm stage approve` for `3.1.0-rc.2`. The
  published `dist.shasum` equals the shasum of stage `c91857e5-90a4-4148-908c-aadcf83c2a9f`, so
  that stage is the one approved. The registry records `3.1.0-rc.2` published at
  2026-12-02T11:50:52Z. Its `dist.shasum` is the staged shasum above.
- `npm view grugops dist-tags --json` printed `{"latest": "3.1.0-rc.1", "next": "3.1.0-rc.2"}`
  after the approval. `npm view grugops versions --json` printed
  `["0.0.0-stage", "3.1.0-rc.0", "3.1.0-rc.1", "3.1.0-rc.2"]`.
- Provenance: the `dist` block of `npm view grugops@3.1.0-rc.2` has an `attestations` entry,
  `url` `https://registry.npmjs.org/-/npm/v1/attestations/grugops@3.1.0-rc.2`,
  `provenance.predicateType` `https://slsa.dev/provenance/v1`. Its SLSA statement names workflow
  `.github/workflows/release.yml` at `refs/tags/v3.1.0-rc.2` and run 46839014514, attempt 1. The
  package page is https://www.npmjs.com/package/grugops/v/3.1.0-rc.2; on 2026-12-02 Olger saw it
  show "Built and signed on GitHub Actions".
- Package lockdown: on 2026-12-02 Olger confirmed the publishing-access setting is still "Require
  two-factor authentication and disallow bypass 2fa tokens (recommended)" and has been since
  2026-11-29. Trusted publishing staged under it. By its own wording the setting refuses tokens
  that bypass two-factor authentication, which is narrower than D-05's "refuses tokens"; its exact
  effect on other tokens is `UNKNOWN - verify`. `gh secret list` printed nothing.
- Log notices, not failures: npm printed that tokens which bypass 2FA are being restricted, and
  GitHub warned that the pinned `actions/download-artifact` v4.3.0 targets the deprecated Node.js
  20 and was run on Node.js 24.

#### 3.1.0-rc.1, 2026-11-29

- Commit `a9de9a47f1cc549653e8ee9807d1e23078415164`, tag `v3.1.0-rc.1`. Olger pushed `main`. The
  GitHub account `abitwise`, the same account that pushed `main`, pushed the tag.
- CI run on that commit: https://github.com/abitwise/grugops/actions/runs/46271687399. The jobs
  `test (ubuntu-latest)`, `packed-install / pack`, `packed-install / install (ubuntu-latest)`,
  `packed-install / install (windows-latest)`, `packed-install / windows-npx-cmd` and
  `packed-install / node-floor` concluded `success`. The `test (windows-latest)` job was still
  running its Vitest step when the release was approved.
- Release run: https://github.com/abitwise/grugops/actions/runs/46276277925. The jobs `gates`,
  the five `packed-install` jobs and `publish` concluded `success`, and `publish` staged the
  version.
- Staged version: `npm stage list grugops` showed stage id `e0bf847b-3f39-4222-b975-6949ac6eb51d`,
  version `3.1.0-rc.1`, tag `next`, staged by "GitHub Actions (trusted automation)", shasum
  `dd3f5707c05557b60a96b08a5eca70c51f500569`. Olger approved it with `npm stage approve` and
  two-factor authentication. The registry's `dist.shasum` for `3.1.0-rc.1` is the same value.
- `npm view grugops dist-tags --json` printed `{"latest": "3.1.0-rc.0", "next": "3.1.0-rc.1"}`
  at approval time. On 2026-11-29, after the approval, the maintainer moved `latest` to
  `3.1.0-rc.1`, and `npm view grugops dist-tags --json` then printed
  `{"latest": "3.1.0-rc.1", "next": "3.1.0-rc.1"}`.
- `npm view grugops versions --json` printed `["0.0.0-stage", "3.1.0-rc.0", "3.1.0-rc.1"]`.
- Provenance: the `dist` block of `npm view grugops@3.1.0-rc.1 --json` has an `attestations`
  entry. Its `url` is `https://registry.npmjs.org/-/npm/v1/attestations/grugops@3.1.0-rc.1`, and
  its `provenance.predicateType` is `https://slsa.dev/provenance/v1`. What the npmjs.com page
  shows about provenance was not reported, `UNKNOWN - verify`.
- Package lockdown (require two-factor authentication, disallow tokens): not confirmed at release
  time, `UNKNOWN - verify`. On 2026-11-29 the maintainer saw the weaker option "Require two-factor
  authentication or a granular access token with bypass 2fa enabled" selected (UAT test 1). Later
  on 2026-11-29 Olger confirmed the change in a reply ending with his typed name: "Task 1
  followups: 1. currently active setting is "Require two-factor authentication and disallow bypass
  2fa tokens (recommended)" ; 2. done i think ; lockdown set; environment and ruleset created,
  Olger". The label he quoted is npm's label as he saw it on 2026-11-29. It differs from the words
  "Require two-factor authentication and disallow tokens" used in "After the first approval".
  Whether this option refuses every token or only granular tokens that bypass two-factor
  authentication, and whether npm's statement that the setting affects only token authentication
  covers this label, is `UNKNOWN - verify`. An agent cannot read this setting. `gh secret list`
  printed nothing at release time and again on 2026-11-29 after the change, so the repository
  holds no npm token.
- The README command, run against the registry from a subfolder of a new git repository with a
  scratch home and an empty npm cache: `npx grugops@3.1.0-rc.1 --claude --yes`,
  `npx grugops@3.1.0-rc.1 --check` and `npx grugops@3.1.0-rc.1 uninstall --claude` each exited 0,
  and the install landed at the repository's top level.
- The plugin pin `/plugin marketplace add abitwise/grugops#v3.1.0-rc.1`: not run live.

#### Repository and registry settings, 2026-11-29

The reply quoted in the 3.1.0-rc.1 entry says "environment and ruleset created" and "done i
think". The GitHub settings below are stated as the read-only `gh api` calls returned them at
2026-11-29T22:16Z, from the account `abitwise`, which has admin permission on the repository.

- Package lockdown: Olger confirmed, in the reply ending with his typed name, that the active
  publishing-access setting is "Require two-factor authentication and disallow bypass 2fa tokens
  (recommended)", npm's label as he saw it. Its exact effect on token authentication is
  `UNKNOWN - verify`. An agent cannot read this setting.
- Environment `npm-release` (step 1 of "Protecting the publish job"): it exists.
  `gh api repos/abitwise/grugops/environments/npm-release` shows it created at
  2026-11-29T22:12:02Z, with one protection rule of type `branch_policy`, no required reviewers,
  `can_admins_bypass: true`, and `deployment_branch_policy`
  `{"protected_branches": false, "custom_branch_policies": true}`.
  `gh api repos/abitwise/grugops/environments/npm-release/deployment-branch-policies` lists one
  rule, name `v*`, type `branch`. Step 1 asks for a rule of ref type Tag, so the environment
  admits branches named `v*` and has no rule for `v*` tags. Open for the maintainer: change the
  rule to ref type Tag before the next release tag. How a tag-started `publish` job fares against
  the current rule is not tested, `UNKNOWN - verify`. Changed on 2026-11-30; see
  "Repository settings, 2026-11-30".
- Tag ruleset for `v*` (step 2): not created. `gh api repos/abitwise/grugops/rulesets` printed
  `[]`, and so did the same call with `includes_parents=true` and with `targets=tag`. Open for the
  maintainer. Changed on 2026-11-30; see "Repository settings, 2026-11-30".
- The trusted publisher's environment requirement (step 4): not set; it is step 4 of "Protecting
  the publish job", done immediately before the next release tag. The maintainer did not report
  doing it, and an agent cannot read it. Done by 2026-12-02; see "3.1.0-rc.2,
  2026-12-02".
- `gh secret list` printed nothing, so the repository holds no npm token.

#### Repository settings, 2026-11-30

On 2026-11-30 an agent applied steps 1 and 2 of "Protecting the publish job" with `gh api`, at the
maintainer's instruction: his reply in the phase 46 UAT, test 1, was "1: apply it". This departs
from "Who does what", which says no agent creates or changes the repository's environments or
rulesets. The maintainer gave the instruction explicitly. The rule in "Who does what" stays as
written.

- Before: the read-back at 2026-11-29T22:35Z showed one deployment rule on the environment
  `npm-release`, name `v*`, type `branch` (policy 68786790), and
  `gh api repos/abitwise/grugops/rulesets` printed `[]`.
- Step 1: deployment policy 68834987, name `v*`, type `tag`, was added, and branch policy 68786790
  was deleted. No required reviewers were added; they are optional in step 1.
- Step 2: ruleset 28377435, "release tags v*", was created with target `tag`, enforcement
  `active`, include `refs/tags/v*`, rules restricting creation, update and deletion, and a bypass
  list holding the repository admin role (actor type `RepositoryRole`, id 5) with bypass mode
  `always`.
- Read-back at 2026-11-30T10:18Z, from the account `abitwise`, with read-only `gh api` calls. Every
  value matches what the agent recorded when it applied the change:
  - `gh api repos/abitwise/grugops/environments/npm-release/deployment-branch-policies` lists one
    rule: id 68834987, name `v*`, type `tag`.
  - `gh api repos/abitwise/grugops/environments/npm-release --jq '.protection_rules'` lists one
    rule, of type `branch_policy`, and no required reviewers rule.
  - `gh api repos/abitwise/grugops/rulesets` lists one ruleset: id 28377435, name
    "release tags v*", target `tag`, enforcement `active`, created at 2026-11-30T08:31:43Z.
  - `gh api repos/abitwise/grugops/rulesets/28377435` shows include `["refs/tags/v*"]`, exclude
    `[]`, rules `creation`, `update` and `deletion`, and one bypass actor: id 5, type
    `RepositoryRole`, mode `always`.
- Still open: step 4, replacing the trusted publisher with one that requires the environment. It
  is done immediately before the next release tag, because a new configuration that completes no
  publish within 2 days expires; the UAT deferred it on purpose (test 2). Step 5 follows that
  release. Done by 2026-12-02; see "3.1.0-rc.2, 2026-12-02", which also records
  step 5.
