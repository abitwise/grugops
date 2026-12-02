---
phase: "46"
slug: "one-command-install-and-install-migrate-docs"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-01"
---

# Phase 46 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Audited 2026-12-01 at HEAD 8495a88c (tree clean). ASVS level 1, block_on: high. Register built from the
`<threat_model>` blocks of 46-01-PLAN.md to 46-26-PLAN.md (150 rows, 125 unique IDs; T-46-SC is in all 26 plans).
Committed `.js` checked against a fresh `tsc` build into the scratchpad: install/grugops, install, uninstall,
user-file, npx-marker, node-floor, kit-source, host-tools, scripts/release-ci-gate, version-agreement and
packed-install-check `.js` are byte-identical to their build. Targeted tests run with TMPDIR in the scratchpad:
install-docs, version-agreement, release-workflow, release-ci-gate, launcher, npx-mode, package-manifest,
node-floor (401 passed) and target-rules (54 passed). No network call, no write to the repository.

---

## Trust Boundaries

| Boundary | Description | Data crossing |
|----------|-------------|---------------|
| repository to npm registry | The packed tarball leaves the repo and runs on users' machines under npx (46-01) | package files, bin, manifest |
| maintainer laptop / human npm session to registry | rc.0 hand publish, trust setup, stage approval and lockdown under the owner's 2FA (46-01, 46-10, 46-14) | npm session, 2FA approval |
| user's shell to installer | cwd, TARGET, HOME, GIT_DIR, GRUGOPS_SRC, GRUGOPS_NPX_VERSION and INSTALL_MODE decide where and how it writes (46-02, 46-04, 46-05, 46-11) | environment variables, cwd, flags |
| target folder to installer | `.git` entries and install markers in the target or its parents are probed (46-02, 46-12) | `.git` file text (4 KiB bound), marker presence |
| npm cache to launcher | npx runs install/grugops.js from the fetched package (46-04) | package root path, package.json |
| launcher to installer; old Node to launcher | the launcher sets the npx marker; Node below 22 must hit the floor first (46-25) | GRUGOPS_NPX_VERSION, GRUGOPS_SRC |
| installer output to user's next command | printed follow-up and remedy commands are copied and run later (46-05, 46-16, 46-26) | command text, paths |
| npm cache path to printed output | under npx GRUGOPS_SRC is a cache folder that must not be printed (46-26) | file paths |
| test fixtures / test ceiling to release confidence | fixtures could hide the refusal; a false timeout could fake a result (46-03, 46-26) | test results |
| repository to GitHub Actions runner | workflow text decides what runs with which token permissions (46-06, 46-24) | workflow YAML, GITHUB_TOKEN |
| pack job to test jobs to publish job | one tarball crosses jobs as the `grugops-tarball` artifact (46-06, 46-07) | tarball bytes |
| tag push / branch push to release workflow | whoever can push a matching tag or an edited release.yml starts a run (46-07, 46-13, 46-24) | tag name, workflow definition |
| GitHub OIDC to npm registry | the publish job's short-lived identity is exchanged for a stage-only credential (46-07, 46-13) | OIDC token |
| npm staging to public registry | a staged version goes public only on a named human's 2FA approval (46-07) | staged package |
| third-party action code / job token to build scripts | actions run where id-token may be requested; a kept checkout token is readable by later steps (46-24) | action code, .git/config token |
| ci-passed job to GitHub API | the gate lists ci runs and jobs with a read-only token (46-13, 46-15, 46-18, 46-19) | GH_TOKEN, run and job JSON, rate-limit headers |
| ci.yml job definition to release gate | the gate matches ci.yml's ubuntu job by a literal name (46-20, 46-21) | job name |
| gate outcome and docs to maintainer's decision | the maintainer tags, waits, re-runs or ships the next version from log lines and CONTRIBUTING.md (46-15, 46-18 to 46-24) | FAIL line, next-step line, docs text |
| maintainer's shell to GitHub API | the pre-tag check reads runs and jobs with the maintainer's own gh login (46-20 to 46-22) | gh credentials, run states |
| committed docs / workflow text to executor's shell | verify steps run lines cut from CONTRIBUTING.md or release.yml (46-21 to 46-24) | shell command text |
| executor's working tree to committed docs | mutation probes edit ci.yml or CONTRIBUTING.md and must restore them (46-20 to 46-24) | file edits |
| repository settings / commit history to written record | records state settings, who applied them, and which commits fixed a finding (46-17, 46-23, 46-25, 46-26) | gh api read-backs, commit hashes |
| docs and version texts to user and tag gate | copied npx commands; version texts read by the tag gate (46-08, 46-09, 46-25) | command text, version strings |
| GitHub API to pinned SHAs | action SHAs written into release.yml come from API reads (46-24) | commit SHAs |

---

## Threat Register
| Threat ID | Category | Component | Severity | Disposition | Plans | Status | Evidence |
|-----------|----------|-----------|----------|-------------|-------|--------|----------|
| T-46-01 | Spoofing | npm name `grugops` | high | mitigate | 46-01 | CLOSED | rc.0 hand-published by Olger (46-01-SUMMARY.md:87-118, CONTRIBUTING.md:31); only pinned commands in docs, guarded by scripts/install-docs.test.ts:206-211; README.md:25,29 |
| T-46-02 | Tampering | packed tarball contents | high | mitigate | 46-01 | CLOSED | install/package-manifest.test.ts:106-124 packedSetProblems refuses tests, .ts, .planning/, testkits, checkout-only docs; real pack :363-372 (passes) |
| T-46-03 | Elevation of Privilege | lifecycle scripts, runtime deps | high | mitigate | 46-01 | CLOSED | install/package-manifest.test.ts:36-75 manifestProblems; real manifest :355-357; package.json has devDependencies only |
| T-46-04 | Tampering | install/uninstall target resolution | high | mitigate | 46-02 | CLOSED | install/install.ts:660-669 home refusal before marker read (:686); non-repo refusal :3947-3950 before self-checkout guard :3970; install/uninstall.ts:2555-2565 (no non-repo refusal by design, :315-316); target-rules.test.ts:112-147, 191-256 |
| T-46-05 | Denial of Service | findRepoTop reading a `.git` file | low | mitigate | 46-02 | CLOSED | install/user-file.ts:451 readUserFile(dotGit, 4096); FIFO case target-rules.test.ts:160-176 |
| T-46-06 | Spoofing | repo detection under GIT_DIR | medium | mitigate | 46-02 | CLOSED | install/user-file.ts:481-495 no env read, no spawn (no process.env or child_process in the file); GIT_DIR case target-rules.test.ts:147-158 |
| T-46-07 | Tampering | D-14 refusal under test | medium | mitigate | 46-03 | CLOSED | `git grep` for GRUGOPS_ALLOW_NON_REPO / allow-non-repo / skipRepoCheck in install, scripts: no match; refusal unconditional at install/install.ts:3947; plain-folder cases target-rules.test.ts:112-146 |
| T-46-08 | Tampering | GRUGOPS_SRC under npx | high | mitigate | 46-04 | CLOSED | install/grugops.ts:76-78 overrides GRUGOPS_SRC and the npx marker; launcher.test.ts:123 exported-value case |
| T-46-09 | Elevation of Privilege | launcher spawn | medium | mitigate | 46-04 | CLOSED | install/grugops.ts:72-80 spawnSync(process.execPath, fixed script, no shell); only a leading `uninstall` is dropped |
| T-46-10 | Denial of Service | old Node reaching module code | medium | mitigate | 46-04 | CLOSED | node-floor first import: install/install.js:66, uninstall.js:112, grugops.js:21; .github/workflows/packed-install.yml:138-169 Node 20 job; node-floor.test.ts:51 |
| T-46-11 | Spoofing | npx-mode marker | medium | mitigate | 46-05 | CLOSED | install/npx-marker.ts npxVersionProblem; install/install.ts:455-463, uninstall.ts:293-303 exit 2; npx-mode.test.ts:69-101, 145, 196 |
| T-46-12 | Information Disclosure | printed follow-up commands | low | mitigate | 46-05 | CLOSED | install/host-tools.ts:800-805 scriptCommand npx form; scripts/packed-install-check.ts:266-271 `_npx`/cache scan |
| T-46-13 | Tampering | symlink install into npm cache | medium | mitigate | 46-05 | CLOSED | install/install.ts:467-477 refuses symlink mode under npx, exit 2; npx-mode.test.ts:161 |
| T-46-14 | Tampering | tested tarball per OS | medium | mitigate | 46-06 | CLOSED | packed-install.yml:42-62 one pack job, :81-85 and :102-106 same artifact; release-workflow.test.ts:248 |
| T-46-15 | Tampering | workflow expression injection | high | mitigate | 46-06 | CLOSED | packed-install.yml: `${{` only at :65 (name) and :67 (runs-on); release-workflow.test.ts:264 |
| T-46-16 | Elevation of Privilege | workflow token permissions | medium | mitigate | 46-06 | CLOSED | packed-install.yml:38-39 contents: read, no id-token; release-workflow.test.ts:221 |
| T-46-17 | Tampering | package-manager cache poisoning | medium | mitigate | 46-06 | CLOSED | no `cache:` in packed-install.yml; release-workflow.test.ts:258 |
| T-46-18 | Spoofing | publish credentials | high | mitigate | 46-07 | CLOSED | no NPM_TOKEN/NODE_AUTH_TOKEN in .github/workflows (release-workflow.test.ts:571-584); OIDC id-token only in publish (release.yml:214-216); CONTRIBUTING.md:58-63 disallow tokens. Residual: the effect of npm's lockdown label is UNKNOWN - verify (CONTRIBUTING.md:307-319, UAT test 3) |
| T-46-19 | Tampering | malicious or mistaken tag push | high | mitigate | 46-07 | CLOSED | release.yml:81-85 anchored filters; :121-128 version agreement and on-main; :241-262 stage only; CONTRIBUTING.md:253-262 human `npm stage approve` with 2FA; ruleset 28377435 recorded CONTRIBUTING.md:368-381 |
| T-46-20 | Tampering | expression injection via tag name | high | mitigate | 46-07 | CLOSED | release.yml:123, 243 `TAG` env only; :246-249 anchored re-validation; release-workflow.test.ts:376-385 |
| T-46-21 | Tampering | untested tarball staged | medium | mitigate | 46-07 | CLOSED | release.yml:230-262 stages the downloaded artifact by path and checks its version; release-workflow.test.ts:440-458 (no repack) |
| T-46-22 | Elevation of Privilege | trusted publisher scope | high | mitigate | 46-07 | CLOSED | CONTRIBUTING.md:50 and :117 `--allow-stage-publish`; `id-token: write` once (release-workflow.test.ts:397-403) |
| T-46-23 | Tampering | package-manager cache in release jobs | medium | mitigate | 46-07 | CLOSED | release-workflow.test.ts:460-463; no `cache:` in release.yml |
| T-46-24 | Spoofing | wrong plugin name in docs | medium | mitigate | 46-08 | CLOSED | CLAUDE.md:78, install/README.md:1923-1926, README.md:38 `grugops@grugops`; drifted-name guard scripts/install-docs.test.ts:86-88, 206-216 |
| T-46-25 | Tampering | unpinned or `@latest` command | medium | mitigate | 46-08 | CLOSED | scripts/install-docs.test.ts:54-83, 206-211 over README, install/README, CLAUDE.md, CONTRIBUTING.md and shipped docs |
| T-46-26 | Repudiation | docs claiming unproven behavior | low | mitigate | 46-08 | CLOSED | install/README.md:98 Windows client `UNKNOWN - verify`; :1923 plugin tag pin `UNKNOWN - verify` |
| T-46-27 | Spoofing | README names an unpublished version | low | accept | 46-09 | CLOSED | Accepted in 46-09-PLAN.md threat model; window closed when rc.1 was approved (CONTRIBUTING.md:282-297) |
| T-46-28 | Tampering | version texts drifting apart | medium | mitigate | 46-09 | CLOSED | scripts/version-agreement.ts:15-30 sources, :141-211; real-tree case version-agreement.test.ts:224-235; run in CI (ci.yml:186) |
| T-46-29 | Tampering | unpinned/global install in docs | medium | mitigate | 46-09 | CLOSED | scripts/install-docs.test.ts:91-100 commandFindings, :206-211 real docs |
| T-46-30 | Elevation of Privilege | agent as release approver | high | mitigate | 46-10 | CLOSED | 46-10-PLAN.md:81, 99 `blocking-human`; 46-10-SUMMARY.md:52-108 Olger pushed and approved; no agent ran npm trust/stage/publish/tag/push |
| T-46-31 | Repudiation | recorded provenance not observed | medium | mitigate | 46-10 | CLOSED | 46-10-SUMMARY.md:89-108 raw npm view data, "Items the human did not state"; CONTRIBUTING.md:303-306 provenance page `UNKNOWN - verify` |
| T-46-32 | Denial of Service | trusted-publisher config expiring | low | mitigate | 46-10 | CLOSED | CONTRIBUTING.md:43-56 order (CI green, trust, tag at once); 46-10-SUMMARY.md:52-79 executed in that order |
| T-46-33 | Tampering | UAT writing into real home | medium | mitigate | 46-10 | CLOSED | 46-10-SUMMARY.md Task 3 setup: HOME, USERPROFILE, GRUGOPS_HOME, npm_config_cache all scratch |
| T-46-34 | Tampering | target that is not an existing folder | medium | mitigate | 46-11 | CLOSED | install/install.ts:3921-3938 before D-14; uninstall.ts:2577-2591; target-rules.test.ts:311-440 (with and without DRY_RUN) |
| T-46-35 | Repudiation | target from a stray TARGET | low | mitigate | 46-11 | CLOSED | install/install.ts:3933 and :674-679 npx note; uninstall.ts:2584, 2595-2600; target-rules.test.ts:445-478 |
| T-46-36 | Repudiation | uninstall banner and exit code | medium | mitigate | 46-12 | CLOSED | install/uninstall.ts:2703-2717 counted verify; :3048 INCOMPLETE, :3093 exit 3; target-rules.test.ts:537-570 (runs the printed remedy) |
| T-46-37 | Denial of Service | marker probe on a special file | low | mitigate | 46-12 | CLOSED | install/user-file.ts:516-531 lstat only, never opens or reads |
| T-46-38 | Tampering | release staged from red commit | high | mitigate | 46-13 | CLOSED | release.yml:158-180 ci-passed, :211 publish needs it; scripts/release-ci-gate.ts:276-346; release-ci-gate.test.ts:123-440. Residual: never run inside a real release (46-VERIFICATION.md behavior_unverified) |
| T-46-39 | Elevation of Privilege | edited release.yml minting accepted OIDC token | high | mitigate | 46-13 | CLOSED | release.yml:213 `environment: npm-release`; CONTRIBUTING.md:65-128 human steps in order; steps 1 and 2 applied and read back (CONTRIBUTING.md:355-386). Residual: step 4 (trusted publisher requires the environment) is still pending, deferred to just before the next tag; until then a stage from an edited branch run would still need a human 2FA approval |
| T-46-40 | Information Disclosure | GitHub token in gate logs | medium | mitigate | 46-13 | CLOSED | scripts/release-ci-gate.ts:564-570 token only in Authorization header; release-ci-gate.test.ts:1093-1116; release.yml:170 persist-credentials: false |
| T-46-41 | Elevation of Privilege | extra token scope | low | mitigate | 46-13 | CLOSED | release.yml:163-165 actions: read on ci-passed only, :87-88 top-level contents: read; release-workflow.test.ts:530 |
| T-46-42 | Repudiation | lockdown recorded without confirmation | high | mitigate | 46-14 | CLOSED | CONTRIBUTING.md:307-319 quotes the reply ending with Olger's typed name; settings from gh api read-back :326-352 |
| T-46-43 | Elevation of Privilege | agent changing registry/repo settings | high | mitigate | 46-14 | CLOSED | 46-14-PLAN.md:133 `blocking-human`; 46-14-SUMMARY.md Threat Flags: agent ran only npm view, gh api GET, gh secret list. The later 2026-11-30 agent write was on the maintainer's explicit instruction and recorded (T-46-52) |
| T-46-44 | Tampering | staged while a later CI run is red | high | mitigate | 46-15 | CLOSED | scripts/release-ci-gate.ts:286-306 fails on any counted non-success, :323-335 waits on pending; release-ci-gate.test.ts:142-181, 575 |
| T-46-45 | Denial of Service | rate limit or slow CI spends a version | medium | mitigate | 46-15 | CLOSED | release-ci-gate.ts:371-383 rate-limit wait, :169 90 minutes, RERUN_NEXT_STEP on timeout :549-558; tests :974-1025 |
| T-46-46 | Elevation of Privilege | re-run staging red CI | high | mitigate | 46-15 | CLOSED | release-ci-gate.ts:549 red gets RED_CI_NEXT_STEP only; CONTRIBUTING.md:19-27 no agent re-runs; :236-251 scoped re-run |
| T-46-47 | Information Disclosure | token in rate-limit log lines | medium | mitigate | 46-15 | CLOSED | release-ci-gate.ts:575-580 reads three named headers only; token test includes a 429 harness (release-ci-gate.test.ts:1097) |
| T-46-48 | Denial of Service | polling while rate limited | medium | mitigate | 46-15 | CLOSED | release-ci-gate.ts:522-536 no request before the wait; fails at once past the deadline; test :1013 |
| T-46-49 | Spoofing | unlisted ci run not counted | low | accept | 46-15 | CLOSED | Accepted in 46-15-PLAN.md; superseded by the T-46-55 code check (release-ci-gate.ts:319-322) |
| T-46-50 | Tampering | printed remove command removes nothing | low | mitigate | 46-16 | CLOSED | install/uninstall.ts:2705 agentCommand with no agents; target-rules.test.ts:572-616, 727 run the printed command |
| T-46-51 | Tampering | flag-less uninstall removes more | low | accept | 46-16 | CLOSED | Accepted in 46-16-PLAN.md; maintainer's UAT test 4 choice (46-REVIEW-DISPOSITION.md IN-14 row) |
| T-46-52 | Repudiation | settings change without who/why | medium | mitigate | 46-17 | CLOSED | CONTRIBUTING.md:355-370 names the agent, quotes "1: apply it", policy 68834987, ruleset 28377435, and the departure from "Who does what" |
| T-46-53 | Repudiation | record of a setting nobody read | medium | mitigate | 46-17 | CLOSED | CONTRIBUTING.md:371-381 read-back at 2026-11-30T10:18Z with read-only gh api calls |
| T-46-54 | Repudiation | finding marked fixed without commits | low | mitigate | 46-17 | CLOSED | all 71 hashes in 46-REVIEW-DISPOSITION.md resolve with `git cat-file -e` (checked in this audit) |
| T-46-55 | Spoofing | staged before tag-push run listed | high | mitigate | 46-18 | CLOSED | release-ci-gate.ts:319-322 waits for head_branch == GITHUB_REF_NAME; tests :268, :622, :698 |
| T-46-56 | Tampering | green run beside an unlisted ubuntu job | high | mitigate | 46-18 | CLOSED | release-ci-gate.ts:312-317 any run with no counted job holds the gate; tests :647, :671 |
| T-46-57 | Denial of Service | cancelled/skipped job spending a version | medium | mitigate | 46-18 | CLOSED | release-ci-gate.ts:224 red is failure/timed_out (+ null :300); remedy per verdict; CONTRIBUTING.md:149 do not cancel; tests :203-233, :1038 |
| T-46-58 | Elevation of Privilege | whole-run re-run of red packed-install | high | mitigate | 46-18 | CLOSED | RERUN_NEXT_STEP release-ci-gate.ts:181-182; CONTRIBUTING.md:236-249 `gh run rerun --job`, packed-install failed means next version; release-workflow.test.ts:617-636 forbids whole-run forms |
| T-46-59 | Tampering | re-run remedy for a hidden-red conclusion | medium | accept | 46-18 | CLOSED | Accepted in 46-18-PLAN.md; rationale stated in the gate header (release-ci-gate.ts:143-145) |
| T-46-60 | Repudiation | log cause not matching docs | low | mitigate | 46-18 | CLOSED | five-cause phrase pinned in gate, release.yml, CONTRIBUTING (release-workflow.test.ts:605-615) |
| T-46-61 | Information Disclosure | tag and token in gate logs | low | mitigate | 46-18 | CLOSED | token harnesses release-ci-gate.test.ts:1093-1116; tag in no URL :617 |
| T-46-62 | Denial of Service | completed jobless run held to deadline | medium | mitigate | 46-19 | CLOSED | release-ci-gate.ts:287-306 finishedWithoutJob fails at once; tests L1/L2 :757, :767 |
| T-46-63 | Tampering | startup_failure reported as not red | medium | mitigate | 46-19 | CLOSED | release-ci-gate.ts:231 RED_RUN_CONCLUSIONS failure, startup_failure; null red :301; tests V1-V4 :314-362 |
| T-46-64 | Spoofing | run-level conclusion overriding green ubuntu job | high | mitigate | 46-19 | CLOSED | run-level read only for runs with no counted job (release-ci-gate.ts:285-287); V9 :392, L5 :814 |
| T-46-65 | Tampering | unexpected type for status/conclusion | low | mitigate | 46-19 | CLOSED | release-ci-gate.ts:440-444 string or null else fatal; L3 :778, L4 :792 |
| T-46-66 | Tampering | completed run with unfilled jobs list | low | accept | 46-19 | CLOSED | Accepted in 46-19-PLAN.md; FAIL line names the run (release-ci-gate.ts:293-296) |
| T-46-67 | Repudiation | code and docs disagreeing on re-run conclusions | low | mitigate | 46-19 | CLOSED | release-workflow.test.ts:649-682 one list and four remedies across the three files |
| T-46-68 | Spoofing | branch named like the tag satisfies check | low | accept | 46-19 | CLOSED | Accepted in 46-19-PLAN.md; header note release-ci-gate.ts:62-67; IN-19 maintainer UAT test 9 (46-REVIEW-DISPOSITION.md) |
| T-46-69 | Denial of Service | old cancelled branch run fails every release | low | mitigate | 46-19 | CLOSED | CONTRIBUTING.md:163-174 list each run before tagging; :192-196 re-run or new commit |
| T-46-70 | Elevation of Privilege | gate passing with zero counted jobs | medium | mitigate | 46-19 | CLOSED | release-ci-gate.ts:338-340 throws; main().catch :599-602 prints FAIL and RERUN_NEXT_STEP |
| T-46-71 | Information Disclosure | token in new FAIL lines | low | mitigate | 46-19 | CLOSED | token harness includes joblessPoll startup_failure and cancelled (release-ci-gate.test.ts:1105-1106) |
| T-46-72 | Denial of Service | renamed ci.yml job fails every release | medium | mitigate | 46-20 | CLOSED | ubuntuTestJobName release-workflow.test.ts:95-112; agreement test :551-555; null cases :199-213 |
| T-46-73 | Repudiation | job-name mismatch reported as red code | low | mitigate | 46-20 | CLOSED | release-ci-gate.ts:296 ci.yml hint; V10/V11 :417, :426, L6 :849 |
| T-46-74 | Denial of Service | tag on commit with failed/missing ubuntu job | medium | mitigate | 46-20 | CLOSED | CONTRIBUTING.md:168-173 gh run view per run; jq tied to REQUIRED_CI_JOB release-workflow.test.ts:705-726 |
| T-46-75 | Information Disclosure | pre-tag check printing a credential | low | accept | 46-20 | CLOSED | Accepted in 46-20-PLAN.md; jq prints ids, branches and states only (CONTRIBUTING.md:173) |
| T-46-76 | Repudiation | wrong header reason for start-up rule | low | mitigate | 46-20 | CLOSED | release-ci-gate.ts:108-113; release-workflow.test.ts:696-699 |
| T-46-77 | Repudiation | test passing whatever release.yml says on cancel | low | mitigate | 46-20 | CLOSED | release.yml:151; release-workflow.test.ts:642-647 |
| T-46-78 | Tampering | RERUN_NEXT_STEP and its quote diverging | low | mitigate | 46-20 | CLOSED | CONTRIBUTING.md:215-216; release-workflow.test.ts:599-602 |
| T-46-79 | Tampering | three copies of `joined` | low | mitigate | 46-20 | CLOSED | one definition release-workflow.test.ts:39 |
| T-46-80 | Tampering | WR-11 probe left in ci.yml | medium | mitigate | 46-20 | CLOSED | only ci.yml commit since e0ff26c0 is 5bc03317 (the intended permissions block); job name intact; agreement test passes |
| T-46-81 | Denial of Service | `missing` read as fine | medium | mitigate | 46-21 | CLOSED | CONTRIBUTING.md:171-190 prints run state and four meanings; release-workflow.test.ts:716-736 |
| T-46-82 | Denial of Service | re-run of an unfinished run | low | mitigate | 46-21 | CLOSED | CONTRIBUTING.md:185-189 re-run only once completed; unfinished run makes the gate wait |
| T-46-83 | Repudiation | time-bound docs claim | low | mitigate | 46-21 | CLOSED | CONTRIBUTING.md:163-165 lasting reason; release-workflow.test.ts:738-748 forbids the old claim |
| T-46-84 | Repudiation | ci.yml hint on a run that started no job | low | mitigate | 46-21 | CLOSED | release-ci-gate.ts:289, 296 listedJobs; V12 :434 |
| T-46-85 | Denial of Service | matrix exclude/include drops ubuntu leg | low | mitigate | 46-21 | CLOSED | release-workflow.test.ts:97 returns null on exclude/include; :209-213 |
| T-46-86 | Information Disclosure | pre-tag check or live read printing a credential | low | mitigate | 46-21 | CLOSED | jq filter CONTRIBUTING.md:173; token checks in release-ci-gate.test.ts:1093-1116 |
| T-46-87 | Tampering | IN-27 probe left in ci.yml | medium | mitigate | 46-21 | CLOSED | ci.yml log since 5438401e shows only 5bc03317; restore logged in 46-21-SUMMARY.md:203-209 |
| T-46-88 | Elevation of Privilege | verify running a block cut from CONTRIBUTING.md | low | mitigate | 46-21 | CLOSED | 46-21-PLAN.md:231 exactly one gh run view, refuses tag/push/rerun/--method/-X |
| T-46-89 | Denial of Service | empty step-2 output read as all clear | low | mitigate | 46-22 | CLOSED | CONTRIBUTING.md:177-181; release-workflow.test.ts:776-786 |
| T-46-90 | Repudiation | windows-leg rule on an expiring claim | low | mitigate | 46-22 | CLOSED | release-ci-gate.ts and release.yml:137-139 lasting reason; release-workflow.test.ts:788-810 |
| T-46-91 | Repudiation | step-2 bullet dropped silently | low | mitigate | 46-22 | CLOSED | release-workflow.test.ts:728-736 asserts bullets 1 and 3 |
| T-46-92 | Repudiation | two flatOf copies | low | mitigate | 46-22 | CLOSED | one definition release-workflow.test.ts:42 |
| T-46-93 | Tampering | IN-31 probe left in CONTRIBUTING.md | medium | mitigate | 46-22 | CLOSED | tree clean; meanings test passes; probes restored (46-22-SUMMARY.md:133-142) |
| T-46-94 | Tampering | comment edit also changing code | low | mitigate | 46-22 | CLOSED | 46-22 commit e4d774ef changes only comment lines in the gate and release.yml (checked in this audit); `.js` fresh |
| T-46-95 | Elevation of Privilege | verify running step-2 block | low | mitigate | 46-22 | CLOSED | 46-22-PLAN.md:215 same refusal guard |
| T-46-96 | Information Disclosure | step-2 check printing a credential | low | accept | 46-22 | CLOSED | Accepted in 46-22-PLAN.md; jq prints ids, branches and states only |
| T-46-97 | Denial of Service | tagging a commit not on main | medium | mitigate | 46-23 | CLOSED | CONTRIBUTING.md:151-159 (reworded by 46-24): on-main check and "do not tag"; release-workflow.test.ts:751-786 |
| T-46-98 | Repudiation | doc sentence vs workflow | low | mitigate | 46-23 | CLOSED | release.yml:160 `needs: gates`, :127-128 on-main; release-workflow.test.ts:356-374, 388-395 |
| T-46-99 | Tampering | WR-14 probe left in CONTRIBUTING.md | medium | mitigate | 46-23 | CLOSED | tree clean; 46-23-SUMMARY.md:134-144 probe restored; test forbids old clause (:785) |
| T-46-100 | Elevation of Privilege | verify running a line cut from release.yml | low | mitigate | 46-23 | CLOSED | 46-23-PLAN.md:194 exact-line equality before run; read-only git |
| T-46-101 | Repudiation | WR-14 row naming wrong commits | low | mitigate | 46-23 | CLOSED | 298e7b32 touches only release-workflow.test.ts, d4e5ce44 only CONTRIBUTING.md, ancestor order holds (checked in this audit) |
| T-46-102 | Denial of Service | unpushed local main taken as wait case | medium | mitigate | 46-24 | CLOSED | CONTRIBUTING.md:151-159 on-main command before the run check; release-workflow.test.ts:751-774 builds it from release.yml |
| T-46-103 | Denial of Service | push that starts no ci run | low | mitigate | 46-24 | CLOSED | CONTRIBUTING.md:177-181; release-workflow.test.ts:776-786 |
| T-46-104 | Denial of Service | third tag cancels second tag's run | low | mitigate | 46-24 | CLOSED | release.yml:94-96 per-tag group; release-workflow.test.ts:351-354 |
| T-46-105 | Information Disclosure | job token in .git/config read by npm ci | medium | mitigate | 46-24 | CLOSED | release.yml:111, 170 persist-credentials: false; publish has no checkout; release-workflow.test.ts:475-491 |
| T-46-106 | Tampering | moved major tag in id-token job | medium | mitigate | 46-24 | CLOSED | release.yml:219, 231 full SHAs; release-workflow.test.ts:493-502; API reads in 46-24-SUMMARY.md:171-209 (not re-read here, no network) |
| T-46-107 | Elevation of Privilege | ci.yml default token permissions | low | mitigate | 46-24 | CLOSED | ci.yml:29-30 contents: read; release-workflow.test.ts:335 |
| T-46-108 | Repudiation | SHA from memory | medium | mitigate | 46-24 | CLOSED | gh api outputs saved in 46-24-SUMMARY.md:171-209 |
| T-46-109 | Denial of Service | publish job without checkout fails | medium | mitigate | 46-24 | CLOSED | no tracked .npmrc (`git ls-files`); publish scripts read tarball/ only (release.yml:245-262); dry-run evidence 46-24-PLAN.md:97. Residual: first live run is a pending end-of-phase check |
| T-46-110 | Tampering | WR-15 probe left in CONTRIBUTING.md | medium | mitigate | 46-24 | CLOSED | tree clean; 46-24-SUMMARY.md:146 probe restored |
| T-46-111 | Elevation of Privilege | verify running a line cut from CONTRIBUTING.md | low | mitigate | 46-24 | CLOSED | 46-24-PLAN.md:236 exact-line equality before run |
| T-46-112 | Tampering | stale README pin with npx options | medium | mitigate | 46-25 | CLOSED | scripts/version-agreement.ts:59 NPX_RE option group; version-agreement.test.ts:140-153 |
| T-46-113 | Tampering | npx command pinned to tag or range | medium | mitigate | 46-25 | CLOSED | scripts/install-docs.test.ts:78-83, 97 inexactPinFindings; planted rows :141-148 |
| T-46-114 | Denial of Service | launcher and marker shape drift | low | mitigate | 46-25 | CLOSED | install/npx-marker.ts NPX_VERSION_SHAPE used by grugops.ts:54 and version-agreement.ts:148; one-shape test npx-mode.test.ts:59 |
| T-46-115 | Denial of Service | static import before the floor | medium | mitigate | 46-25 | CLOSED | install/grugops.js:21 only static import is node-floor; npx-marker loaded by await import :25 |
| T-46-116 | Repudiation | README names another canonical version | low | mitigate | 46-25 | CLOSED | install/README.md:8; install-docs.test.ts "names the version in package.json as canonical" |
| T-46-117 | Information Disclosure | failure message names npm cache folder | low | accept | 46-25 | CLOSED | Accepted exception recorded in install/README.md:120-126; maintainer UAT test 17 (46-REVIEW-DISPOSITION.md IN-08) |
| T-46-118 | Repudiation | disposition names wrong commits | low | mitigate | 46-25 | CLOSED | bd6a89ba, d59126ae, 24e99c88, 8c4c0937, c8f68afd exist with the file sets the rows imply (checked in this audit) |
| T-46-119 | Repudiation | byte-identical runnable reported as differing | low | mitigate | 46-26 | CLOSED | install/uninstall.ts reportUnrecordedRunnables reads join(GRUGOPS_SRC, ...) (commit 3159ee3c); npx-mode.test.ts:217-235 |
| T-46-120 | Information Disclosure | IN-09 fix printing the cache folder | medium | mitigate | 46-26 | CLOSED | reportUnrecordedFile prints only rel and reason; npx-mode.test.ts:231-233 no line names the source folder |
| T-46-121 | Repudiation | refusal misnames who chose home | low | mitigate | 46-26 | CLOSED | install/uninstall.ts:2559-2562 follows TARGET_FROM_WALK_UP; target-rules.test.ts:237 |
| T-46-122 | Denial of Service | slow packed run reported as timeout | low | mitigate | 46-26 | CLOSED | install/packed-install.test.ts:28 1,560,000 ms; guard :69-79 derives the budget from STEP_TIMEOUT_MS |
| T-46-123 | Repudiation | full-suite failure called baseline without evidence | medium | mitigate | 46-26 | CLOSED | 46-26-SUMMARY.md:143-154 by-name compare, 0 outside baseline, TMPDIR in scratchpad |
| T-46-124 | Repudiation | disposition names wrong commits | low | mitigate | 46-26 | CLOSED | 730c58cd, 3159ee3c, b57cec26, 5a46ced7, 1d6a7994, ba67cc71 exist with matching file sets (checked in this audit) |
| T-46-SC | Tampering | npm/pip/cargo installs | high | mitigate | 46-01 to 46-26 (all 26) | CLOSED | devDependencies unchanged across the phase (`git diff 88eba0ac^..HEAD -- package.json`); package-lock.json changes only root name, version, bin; CI uses `npm ci` from the lockfile (release.yml:119); only first-party actions |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on (high) count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat | Rationale | Accepted by / where recorded |
|---------|--------|-----------|------------------------------|
| AR-46-01 | T-46-27 | `grugops` is owned since rc.0, so nobody else can publish the README's version; window closed when rc.1 was approved | 46-09-PLAN.md threat model; rc.1 approval in CONTRIBUTING.md:282-297 |
| AR-46-02 | T-46-49 | A run's jobs are listed from creation; superseded by the T-46-55 code check | 46-15-PLAN.md threat model; replaced by 46-18-PLAN.md T-46-55 |
| AR-46-03 | T-46-51 | The flag-less uninstall names the subfolder with `--target` and says it removes that install; the user runs it deliberately | 46-16-PLAN.md threat model; maintainer's UAT test 4 choice (46-REVIEW-DISPOSITION.md, IN-14) |
| AR-46-04 | T-46-59 | A re-run of ci-passed applies the strict rule again; the remedy decides only whether a version is spent | 46-18-PLAN.md threat model; gate header release-ci-gate.ts:143-145 |
| AR-46-05 | T-46-66 | GitHub creates jobs before a run completes; the FAIL line names the run; no agent acts on it | 46-19-PLAN.md threat model |
| AR-46-06 | T-46-68 | A same-name branch run tests the same commit with the same ci.yml; strict rule still applies | 46-19-PLAN.md threat model; header note release-ci-gate.ts:62-67; maintainer's UAT test 9 (46-REVIEW-DISPOSITION.md, IN-19) |
| AR-46-07 | T-46-75 | gh uses the maintainer's own login; jq prints only ids, branches and states | 46-20-PLAN.md threat model |
| AR-46-08 | T-46-96 | Same jq filter; no gate run with a token in that plan | 46-22-PLAN.md threat model |
| AR-46-09 | T-46-117 | The cache path prints only when the package is damaged; no printed command names it | install/README.md:120-126; maintainer's UAT test 17, typed "17: as suggested, Olger" (46-REVIEW-DISPOSITION.md, IN-08) |

*Accepted risks do not resurface in future audit runs.*

---

## Residuals on Closed Threats (human-pending, not counted as open)

Re-checked 2026-12-02 at `001bf5b7`, after the 3.1.0-rc.2 release (release run 46839014514, recorded in CONTRIBUTING.md "Release record" and 46-UAT.md tests 2, 3, 7 and 19):

- T-46-39: closed by evidence. The maintainer's `npm trust list grugops` output names environment `npm-release` with permissions `stage publish` (UAT test 2), and rc.2 was staged through it.
- T-46-18: closed by the maintainer's typed acceptance (46-UAT.md test 23, "23: pass, Olger", 2026-12-02). npm offers two "Publishing access" options; the package uses the stricter, "Require two-factor authentication and disallow bypass 2fa tokens (recommended)". A bypass-2FA token is refused and any other token still needs the maintainer's 2FA code, so no stored token can publish alone, which is D-05's aim. The setting was not changed.
- T-46-38, T-46-44, T-46-55 to T-46-58, T-46-62 to T-46-64: the CI gate has now run inside a real release. In run 46839014514 it saw the tag-push ci run at its first poll, waited 63 polls for that run's `test (ubuntu-latest)` job, passed, and publish started after it (UAT test 7).
- T-46-109: done. In the same run `gates` fetched main without stored credentials and `publish` staged the tarball with no checkout; the staged shasum equals the registry's (UAT test 19).
- Changes since the 2026-12-01 audit (`8495a88c..001bf5b7`) only add mitigations: every checkout in packed-install.yml now sets `persist-credentials: false` (review WR-16), and the tarball-name check uses the shared `NPX_VERSION_SHAPE` (review IN-36). Grep at L1: no `NPM_TOKEN` in either workflow; `id-token: write` only on the publish job (release.yml:223), which runs in `environment: npm-release`; 5 of 5 checkouts drop credentials; the tag filter is `v[0-9]+.[0-9]+.[0-9]+`.

Threat flags from SUMMARYs: none unregistered (46-02 to 46-05, 46-08, 46-09, 46-11, 46-12, 46-14, 46-19 map to registered IDs; other SUMMARYs have no Threat Flags section).

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-01 | 125 | 125 | 0 | gsd-security-auditor (L1, block_on high), at 8495a88c |
| 2026-12-02 | 125 | 125 | 0 | secure-phase L1 re-check (block_on high), at 001bf5b7 |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-01 by the secure-phase audit (agent) and re-checked 2026-12-02 (agent, L1). No human-pending residual remains; T-46-18 was closed by the maintainer's typed acceptance on 2026-12-02.

## Security Audit 2026-12-02

| Metric | Count |
|---|---|
| Threats found | 125 |
| Closed | 125 |
| Open | 0 |
