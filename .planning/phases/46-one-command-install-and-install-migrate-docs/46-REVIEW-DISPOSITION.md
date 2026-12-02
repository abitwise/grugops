---
phase: 46
review: 46-REVIEW.md
titles: json
findings:
  - id: WR-20
    severity: warning
    disposition: deferred
    title: "The WR-17 rewrite makes the docs rule flag the `<version>` placeholder when punctuation or markup follows it, which the old rule allowed"
  - id: WR-21
    severity: warning
    disposition: deferred
    title: "The rc.2 record says the trusted publisher was replaced before the tag, but nothing in the repository shows when it was replaced"
  - id: IN-45
    severity: info
    disposition: deferred
    title: "The new WR-17 table test checks the docs rule against a copy of its own logic, and one version-check test title says the docs rule agrees when it does not"
  - id: IN-46
    severity: info
    disposition: deferred
    title: "The approval line ties a stage id to a statement that does not name it"
  - id: IN-47
    severity: info
    disposition: deferred
    title: "The record dates the steps but does not say they were done out of the stated order"
  - id: WR-17
    severity: warning
    disposition: fixed
    title: "The IN-37 fix claims the docs rule and the version check end a pin at the same place, but they disagree for release versions, and the docs rule treats release and pre-release versions differently"
  - id: WR-18
    severity: warning
    disposition: fixed
    title: "Claim registry row C-28-004 says `latest` still points at `3.1.0-rc.0`, and CONTRIBUTING.md contradicts that twice"
  - id: WR-19
    severity: warning
    disposition: fixed
    title: "The 3.1.0-rc.2 release record leaves out what \"Protecting the publish job\" step 5 requires, and names no approver"
  - id: IN-40
    severity: info
    disposition: deferred
    title: "The version-agreement.ts header still says README pins are compared exactly with no trimming, which npxPinOf now contradicts"
  - id: IN-41
    severity: info
    disposition: deferred
    title: "Claim rows C-28-005, C-28-091 and C-28-092 now quote `3.1.0-rc.2`, but their evidence and caveats still name `3.1.0-rc.1`"
  - id: IN-42
    severity: info
    disposition: deferred
    title: "The IN-36 guard finds only one spelling of the character class, and a test file still keeps its own copy of the \"one shared\" shape"
  - id: IN-43
    severity: info
    disposition: deferred
    title: "NPX_VERSION_SHAPE is called SemVer, but it admits versions SemVer and npm reject"
  - id: IN-44
    severity: info
    disposition: deferred
    title: "checkoutCredentialProblems still misses a quoted `uses:` value, and jobNames misses a quoted job key"
  - id: IN-34
    severity: info
    disposition: fixed
    title: "SHA pinning stops at the publish job, but the staged bytes are built and uploaded by tag-pinned actions, and a test now forbids pinning them"
  - id: IN-35
    severity: info
    disposition: fixed
    title: "The new IN-33 sentence says a commit with no `ci` run cannot pass `ci-passed`, but the tag push creates the run the gate requires"
  - id: IN-36
    severity: info
    disposition: fixed
    title: "\"It is written here only\" is not true, and the guard test that backs it catches only one spelling"
  - id: IN-37
    severity: info
    disposition: fixed
    title: "The inexact-pin rule flags exact pins next to markup, and passes a sentence-ending pin that the version check fails"
  - id: IN-38
    severity: info
    disposition: fixed
    title: "With `persist-credentials: false`, the gates job's `git fetch origin main` needs the repository to be public, and a failure there spends the version"
  - id: IN-39
    severity: info
    disposition: fixed
    title: "The new credentials test misses a job whose name line carries a comment, and a `persist-credentials` line outside `with:`"
  - id: WR-16
    severity: warning
    disposition: fixed
    title: "release.yml says \"no checkout keeps its credentials\", but three checkouts in the release run still do, and the new test cannot see them"
  - id: WR-15
    severity: warning
    disposition: fixed
    title: "\"If it is on `main`\" does not say which `main`, and a commit on the local `main` that is not pushed falls into the \"wait\" case, which leads back to the WR-14 failure"
  - id: IN-32
    severity: info
    disposition: fixed
    title: "The on-main condition is stated only for an empty output, but a commit pushed only on a feature branch prints green lines"
  - id: IN-33
    severity: info
    disposition: fixed
    title: "\"Wait until its run is listed\" gives no point at which to stop waiting"
  - id: WR-14
    severity: warning
    disposition: fixed
    title: "The empty-output sentence says \"the gate would wait\" for an unpushed commit, but tagging that commit fails `gates` and spends the version"
  - id: IN-29
    severity: info
    disposition: fixed
    title: "Plan 46-21 adds a second copy of `flatOf`, which IN-25 had cut down to one"
  - id: IN-30
    severity: info
    disposition: fixed
    title: "The \"fails every run today\" claim that IN-28 removed from CONTRIBUTING.md is still in the gate header and in release.yml"
  - id: IN-31
    severity: info
    disposition: fixed
    title: "The step-2 \"what each line means\" test pins only two of the four meanings"
  - id: WR-13
    severity: warning
    disposition: fixed
    title: "The check before tagging prints `missing` both for a run that has not started its jobs and for a run that completed without them, and the text calls the first fine and the second a re-run"
  - id: IN-26
    severity: info
    disposition: fixed
    title: "The ci.yml hint is added to every jobless run, so it cannot tell a renamed job from a run that never started one"
  - id: IN-27
    severity: info
    disposition: fixed
    title: "The agreement test reads the `os` list but not a matrix `exclude` or `include`, so a matrix that drops the ubuntu leg still passes"
  - id: IN-28
    severity: info
    disposition: fixed
    title: "CONTRIBUTING.md states that every ci run concludes `failure` \"today\", which will become false without anything flagging it"
  - id: WR-11
    severity: warning
    disposition: fixed
    title: "Nothing ties `REQUIRED_CI_JOB` to `ci.yml`, and since WR-10 a missing job name now fails every release at once as \"CI is red\""
  - id: WR-12
    severity: warning
    disposition: fixed
    title: "The check before tagging only looks for cancelled runs, and `gh run list` cannot show the ubuntu job's state"
  - id: IN-22
    severity: info
    disposition: fixed
    title: "The stated reason for treating a jobless `startup_failure` run as red does not hold when another run on the same commit started"
  - id: IN-23
    severity: info
    disposition: fixed
    title: "The IN-20 test asserts a sentence that says every failure staged nothing, not that a cancelled job is not red"
  - id: IN-24
    severity: info
    disposition: fixed
    title: "The run-level and job-level remedies differ for `timed_out`, and the re-run line says \"skipped job\" where the FAIL line can name a skipped run"
  - id: IN-25
    severity: info
    disposition: fixed
    title: "`release-workflow.test.ts` repeats the same helper and file reads in three describe blocks"
  - id: WR-10
    severity: warning
    disposition: fixed
    title: "A listed ci run that completed without a `test (ubuntu-latest)` job holds the gate for the whole deadline, and the re-run step it ends with cannot clear it"
  - id: IN-17
    severity: info
    disposition: fixed
    title: "The \"no counted job at all\" guard in `ciGateVerdict` cannot be reached"
  - id: IN-18
    severity: info
    disposition: fixed
    title: "The documented conclusion lists do not cover every conclusion the code sends to the re-run step, and \"re-run that ci run first\" cannot help some of the ones listed"
  - id: IN-19
    severity: info
    disposition: fixed
    title: "The tag-push check cannot tell a tag push from a push of a branch with the same name"
  - id: IN-20
    severity: info
    disposition: fixed
    title: "The test \"release.yml says a cancelled ci job is not red CI\" only checks that the word appears"
  - id: IN-21
    severity: info
    disposition: fixed
    title: "A ci run cancelled on the commit before it was chosen for the tag still counts, and may be too old to re-run"
  - id: WR-07
    severity: warning
    disposition: fixed
    title: "The gate never checks that the tag-push ci run exists, so \"the gate always waits for it\" holds only by timing"
  - id: WR-08
    severity: warning
    disposition: fixed
    title: "A `cancelled` (or `skipped`) ci job ends with the red-CI step, so a non-code event costs a version number"
  - id: WR-09
    severity: warning
    disposition: fixed
    title: "The re-run remedy says \"re-run the failed jobs\", which also re-runs a red `packed-install`, against D-07"
  - id: IN-16
    severity: info
    disposition: fixed
    title: "The re-run causes listed in release.yml and CONTRIBUTING leave out two cases the code sends to the re-run step"
  - id: WR-05
    severity: warning
    disposition: fixed
    title: "The CI gate passes as soon as one run succeeds, so a red result on the same commit is ignored whenever it finishes later"
  - id: WR-06
    severity: warning
    disposition: fixed
    title: "A slow but green CI run, or a GitHub API rate limit, fails the gate, and the documented remedy costs a version number"
  - id: IN-13
    severity: info
    disposition: skipped
    title: "In checkout mode, a stray `TARGET` that names an existing folder still redirects the install without a word"
  - id: IN-14
    severity: info
    disposition: fixed
    title: "Uninstall's command for the subfolder install uses this run's agent flags, not the agents that install records"
  - id: IN-15
    severity: info
    disposition: fixed
    title: "release.yml says the environment plus the trusted publisher are enough; CONTRIBUTING says the tag ruleset is also required"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "A stray `TARGET` environment variable redirects the install, and a nonexistent target inside a repository passes the not-a-repository refusal"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "The new top-level default hides an install that an earlier version wrote into a subfolder; uninstall reports \"complete\" after removing nothing"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "The release gates do not require CI to have passed on the tagged commit"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "The OIDC publish job is not bound to a protected environment, so the gates can be bypassed by an edited `release.yml`"
  - id: IN-01
    severity: info
    disposition: skipped
    title: "The `latest` dist-tag points at a version that does not install"
  - id: IN-02
    severity: info
    disposition: deferred
    title: "A plain `vX.Y.Z` tag always stages under `latest`, even for an older release line"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "`concurrency: group: release` cancels a pending release when a third tag is pushed"
  - id: IN-04
    severity: info
    disposition: fixed
    title: "The publish job checks out the repository for no reason, and checkouts keep credentials"
  - id: IN-05
    severity: info
    disposition: fixed
    title: "Actions are pinned by major tag in the job that holds `id-token: write`"
  - id: IN-06
    severity: info
    disposition: fixed
    title: "`ci.yml` declares no `permissions:`"
  - id: IN-07
    severity: info
    disposition: fixed
    title: "The version and docs guards miss some pinned or tag forms"
  - id: IN-08
    severity: info
    disposition: fixed
    title: "Some failure messages under npx still print the npm cache path"
  - id: IN-09
    severity: info
    disposition: fixed
    title: "Uninstall names the npx source as a pseudo-path"
  - id: IN-10
    severity: info
    disposition: fixed
    title: "Uninstall's home refusal does not say when the walk-up found the home directory"
  - id: IN-11
    severity: info
    disposition: fixed
    title: "The same SemVer shape is written three times, and install/README.md names a different canonical source from the version check"
  - id: IN-12
    severity: info
    disposition: fixed
    title: "`packed-install.test.ts` gives ten sequential npx steps a 170-second test timeout"
open: 0
total: 68
recorded: 2026-12-02T13:11:58.402Z
---

# Phase 46: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-20 | warning | deferred | deferred by the maintainer on 2026-12-02 ("close it"): minor, fails closed or record wording; follow-up todo .planning/todos/pending/2026-12-02-phase-46-deferred-review-findings.md |
| WR-21 | warning | deferred | deferred by the maintainer on 2026-12-02 ("close it"): minor, fails closed or record wording; follow-up todo .planning/todos/pending/2026-12-02-phase-46-deferred-review-findings.md |
| IN-45 | info | deferred | deferred by the maintainer on 2026-12-02 ("close it"): minor, fails closed or record wording; follow-up todo .planning/todos/pending/2026-12-02-phase-46-deferred-review-findings.md |
| IN-46 | info | deferred | deferred by the maintainer on 2026-12-02 ("close it"): minor, fails closed or record wording; follow-up todo .planning/todos/pending/2026-12-02-phase-46-deferred-review-findings.md |
| IN-47 | info | deferred | deferred by the maintainer on 2026-12-02 ("close it"): minor, fails closed or record wording; follow-up todo .planning/todos/pending/2026-12-02-phase-46-deferred-review-findings.md |
| WR-17 | warning | fixed | quick task 261202-hv5 (5e26db54, d70861c9): docs rule and version check share npxPinsIn; IN-43 trailing-dot case stays open (not in the current review) |
| WR-18 | warning | fixed | quick task 261202-hv5 (85adba46): C-28-004 gives the 2026-12-02 reading latest 3.1.0-rc.1, next 3.1.0-rc.2 (not in the current review) |
| WR-19 | warning | fixed | quick task 261202-hv5 (5707bf83): rc.2 record names Olger as approver, the npm-release deployment and steps 1 to 4 (not in the current review) |
| IN-40 | info | deferred | deferred by the maintainer on 2026-12-02 (46-UAT.md test 24, "go with recommended plan"); minor, no effect on the phase goal (not in the current review) |
| IN-41 | info | deferred | deferred by the maintainer on 2026-12-02 (46-UAT.md test 24, "go with recommended plan"); minor, no effect on the phase goal (not in the current review) |
| IN-42 | info | deferred | deferred by the maintainer on 2026-12-02 (46-UAT.md test 24, "go with recommended plan"); minor, no effect on the phase goal (not in the current review) |
| IN-43 | info | deferred | deferred by the maintainer on 2026-12-02 (46-UAT.md test 24, "go with recommended plan"); minor, no effect on the phase goal (not in the current review) |
| IN-44 | info | deferred | deferred by the maintainer on 2026-12-02 (46-UAT.md test 24, "go with recommended plan"); minor, no effect on the phase goal (not in the current review) |
| IN-34 | info | fixed | 46-REVIEW-FIX.md (not in the current review) |
| IN-35 | info | fixed | 46-REVIEW-FIX.md (not in the current review) |
| IN-36 | info | fixed | 46-REVIEW-FIX.md (not in the current review) |
| IN-37 | info | fixed | 46-REVIEW-FIX.md (not in the current review) |
| IN-38 | info | fixed | 46-REVIEW-FIX.md (not in the current review) |
| IN-39 | info | fixed | 46-REVIEW-FIX.md (not in the current review) |
| WR-16 | warning | fixed | 46-REVIEW-FIX.md (not in the current review) |
| WR-15 | warning | fixed | plan 46-24 (898d037b, 4012ec31) (not in the current review) |
| IN-32 | info | fixed | plan 46-24 (898d037b, 4012ec31) (not in the current review) |
| IN-33 | info | fixed | plan 46-24 (898d037b, 4012ec31) (not in the current review) |
| WR-14 | warning | fixed | plan 46-23 (298e7b32, d4e5ce44) (not in the current review) |
| IN-29 | info | fixed | plan 46-22 (e3602454) (not in the current review) |
| IN-30 | info | fixed | plan 46-22 (d51ca9fa, e4d774ef) (not in the current review) |
| IN-31 | info | fixed | plan 46-22 (24f51df4) (not in the current review) |
| WR-13 | warning | fixed | plan 46-21 (20f41255, 237dc73a) (not in the current review) |
| IN-26 | info | fixed | plan 46-21 (0237fdc4, 46368d18) (not in the current review) |
| IN-27 | info | fixed | plan 46-21 (46213a11, 541327da) (not in the current review) |
| IN-28 | info | fixed | plan 46-21 (20f41255, 237dc73a) (not in the current review) |
| WR-11 | warning | fixed | plan 46-20 (bac5cc4d, 085f0cf4) (not in the current review) |
| WR-12 | warning | fixed | plan 46-20 (6f76dc90, 6f223b17) (not in the current review) |
| IN-22 | info | fixed | plan 46-20 (3b9cfa10); rule kept, comment reason corrected, the maintainer's UAT test 11 choice (not in the current review) |
| IN-23 | info | fixed | plan 46-20 (6f76dc90, 6f223b17) (not in the current review) |
| IN-24 | info | fixed | plan 46-20 (90bc5050, 3b9cfa10, 6f76dc90, 6f223b17) (not in the current review) |
| IN-25 | info | fixed | plan 46-20 (5fd6e5cd) (not in the current review) |
| WR-10 | warning | fixed | plan 46-19 (66a49bfd, f22395be, e854ff87, 13d501ff) (not in the current review) |
| IN-17 | info | fixed | plan 46-19 (f22395be) (not in the current review) |
| IN-18 | info | fixed | plan 46-19 (fbd21923, 270b0dad, e854ff87, 13d501ff) (not in the current review) |
| IN-19 | info | fixed | plan 46-19 (270b0dad); header note only, the maintainer's UAT test 9 choice (not in the current review) |
| IN-20 | info | fixed | plan 46-19 (e854ff87) (not in the current review) |
| IN-21 | info | fixed | plan 46-19 (e854ff87, 13d501ff) (not in the current review) |
| WR-07 | warning | fixed | plan 46-18 (6adb02dc, 2e9ad2e2, 6e0947a0, 65016451) (not in the current review) |
| WR-08 | warning | fixed | plan 46-18 (54fd8dde, 636672de, 6e0947a0, 65016451) (not in the current review) |
| WR-09 | warning | fixed | plan 46-18 (54fd8dde, 636672de, 6e0947a0, 65016451) (not in the current review) |
| IN-16 | info | fixed | plan 46-18 (636672de, 6e0947a0, 65016451) (not in the current review) |
| WR-05 | warning | fixed | plan 46-15 (bb399b1a, 178f4d6b, 692dbc5b) (not in the current review) |
| WR-06 | warning | fixed | plan 46-15 (0154dac2, e628c885, 97102b09, 692dbc5b) (not in the current review) |
| IN-13 | info | skipped | 46-UAT.md test 4: maintainer accepted "skip IN-13" (2026-11-30); a note, not a refusal, was the maintainer's earlier choice (not in the current review) |
| IN-14 | info | fixed | plan 46-16 (00558b45, 8d0e70df) (not in the current review) |
| IN-15 | info | fixed | plan 46-15 (692dbc5b) (not in the current review) |
| WR-01 | warning | fixed | plan 46-11 (f9b914fe, e86ec035, 92a2b61e, 7a2b5202, bd20c196, 4faf6602) (not in the current review) |
| WR-02 | warning | fixed | plan 46-12 (684d85e1, de5ee851, 53c9d296, 802c1bf2, 14eff3fd, dec49951) (not in the current review) |
| WR-03 | warning | fixed | plan 46-13 (54cea3ee, 0d7309b8) (not in the current review) |
| WR-04 | warning | fixed | plan 46-13 (1713c255, ad5fe7a7, bd63cd8d); the environment and trusted-publisher steps are human steps in CONTRIBUTING.md, their state is in the release record (not in the current review) |
| IN-01 | info | skipped | 46-UAT.md test 17: no longer holds (dist-tag latest is 3.1.0-rc.1, which installs); skip accepted by Olger, typed '17: as suggested, Olger' (2026-12-01) (not in the current review) |
| IN-02 | info | deferred | 46-UAT.md test 17: matters only for a patch to an older release line, none planned; deferral accepted by Olger, typed '17: as suggested, Olger' (2026-12-01) (not in the current review) |
| IN-03 | info | fixed | plan 46-24 (16f6c1e3, 5bc03317) (not in the current review) |
| IN-04 | info | fixed | plan 46-24 (16f6c1e3, 5bc03317); the publish job has no checkout (not in the current review) |
| IN-05 | info | fixed | plan 46-24 (16f6c1e3, 5bc03317); SHAs read from the GitHub API on 2026-12-01 (not in the current review) |
| IN-06 | info | fixed | plan 46-24 (16f6c1e3, 5bc03317) (not in the current review) |
| IN-07 | info | fixed | plan 46-25 (bd6a89ba, d59126ae) (not in the current review) |
| IN-08 | info | fixed | plan 46-25 (24e99c88, c8f68afd); accepted exception recorded in install/README.md, no code change, the maintainer's UAT test 17 choice (not in the current review) |
| IN-09 | info | fixed | plan 46-26 (730c58cd, 3159ee3c); the kit file is read from the package and never printed (not in the current review) |
| IN-10 | info | fixed | plan 46-26 (b57cec26, 5a46ced7) (not in the current review) |
| IN-11 | info | fixed | plan 46-25 (24e99c88, 8c4c0937, c8f68afd) (not in the current review) |
| IN-12 | info | fixed | plan 46-26 (1d6a7994, ba67cc71) (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
