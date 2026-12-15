---
status: complete
phase: 46-one-command-install-and-install-migrate-docs
source: [46-VERIFICATION.md]
started: 2026-11-29T22:29:10Z
updated: 2026-12-02T13:07:07Z
---

## Current Test

[testing complete]

## Tests

### 1. Change the npm-release deployment rule to type Tag (v*) and create the v* tag ruleset
expected: gh api repos/abitwise/grugops/environments/npm-release/deployment-branch-policies shows name v*, type tag; gh api repos/abitwise/grugops/rulesets lists an active tag ruleset (CONTRIBUTING.md "Protecting the publish job" steps 1 and 2). Read back 2026-11-29: rule {name: v*, type: branch}, rulesets []. Risk: the next tag-started publish may be refused after all gates pass.
result: pass
source: agent-applied at the maintainer's instruction ("1: apply it")
note: "Read-back 2026-11-29T22:35Z before the change: {name: v*, type: branch}; rulesets []. On 2026-11-30 the agent applied CONTRIBUTING.md steps 1-2 with gh api: added deployment policy 68834987 {name: v*, type: tag}, deleted branch policy 68786790, created ruleset 28377435 'release tags v*' (target tag, enforcement active, include refs/tags/v*, rules creation/update/deletion, bypass RepositoryRole 5 = admin, always). Read-back after: deployment-branch-policies = [{v*, tag}]; rulesets = [28377435 active tag]. Required reviewers on the environment were not added (optional in step 1). The CONTRIBUTING.md release record does not yet say when these steps were done."

### 2. Immediately before the next release tag, bind the npm trusted publisher to the environment npm-release
expected: npm trust list grugops shows the environment npm-release; the next tag run stages through it (deferred on purpose: a new trusted-publisher configuration expires in 2 days without a publish)
result: pass
reported: "1. output: type: github / id: fca762cc-d62b-4b21-8b69-ed244813901d / file: release.yml / repository: abitwise/grugops / environment: npm-release / permissions: stage publish"
source: maintainer's npm trust list output, 2026-12-02; release run 46839014514
note: "Earlier result (2026-11-29): skipped on purpose until the next tag ('2: skip'). Before tagging v3.1.0-rc.2 the maintainer replaced the trusted publisher; npm trust list now shows environment npm-release and permissions stage publish. The tag run's publish job (environment npm-release) staged 3.1.0-rc.2 under next through it (stage id c91857e5-90a4-4148-908c-aadcf83c2a9f). Recorded in CONTRIBUTING.md release record, 3.1.0-rc.2."

### 3. Confirm what "Require two-factor authentication and disallow bypass 2fa tokens (recommended)" blocks, and that trusted publishing still works under it
expected: Either the label refuses every token (D-05 met in full) or only granular bypass-2FA tokens (recorded as a narrower guarantee); the next staged publish proves OIDC publishing still works
result: pass
reported: "2. yes this is the setting, always has been"
source: maintainer's reply 2026-12-02; release run 46839014514
note: "Earlier result: blocked (release-build). The maintainer confirmed the active setting is 'Require two-factor authentication and disallow bypass 2fa tokens (recommended)', unchanged since 2026-11-29. OIDC trusted publishing works under it: 3.1.0-rc.2 staged by the release run and published 2026-12-02T11:50:52Z. Which outcome: the second one in 'expected', recorded as a narrower guarantee — by its own wording the setting refuses tokens that bypass 2FA, narrower than D-05's 'refuses tokens'; its exact effect on other tokens stays UNKNOWN - verify (an agent cannot read the setting). gh secret list prints nothing. Recorded in CONTRIBUTING.md release record, 3.1.0-rc.2. Not recorded as an acceptance of a D-05 residual."

### 4. Triage WR-05 and WR-06 (and IN-13 to IN-15) in 46-REVIEW.md
expected: Each marked fixed, deferred or skipped by a human, or turned into a follow-up plan; CONTRIBUTING.md and scripts/release-ci-gate.ts say the same thing about the CI gate's pass rule, GitHub rate limits and a slow CI run
result: issue
reported: "4: as suggested."
severity: major
note: "Agent's suggestion the maintainer accepted: fix WR-05 (strict pass rule), fix WR-06 (429 and rate-limit 403 are retryable, longer wait, CONTRIBUTING separates red CI from timeout or API refusal), skip IN-13 (the maintainer's earlier choice: a note, not a refusal), fix IN-14 (agent-free uninstall command), fix IN-15 (release.yml comments name the tag ruleset). IN-13 is recorded as skipped in 46-REVIEW-DISPOSITION.md."
retest: "2026-11-30: G-46-4 resolved by 46-15/46-16/46-17; 46-REVIEW-DISPOSITION.md marks WR-05, WR-06, IN-14, IN-15 fixed and IN-13 skipped; targeted tests 409/409 pass."

### 5. (Optional) Look at the rendered provenance badge on https://www.npmjs.com/package/grugops/v/3.1.0-rc.1
expected: A provenance badge linking to release run 46276277925
result: pass
source: agent-checked
note: "2026-11-29 agent read the registry data the badge renders from: `npm view grugops@3.1.0-rc.1 dist.attestations` gives predicateType https://slsa.dev/provenance/v1; the decoded SLSA statement from https://registry.npmjs.org/-/npm/v1/attestations/grugops@3.1.0-rc.1 names invocationId https://github.com/abitwise/grugops/actions/runs/46276277925/attempts/1, ref refs/tags/v3.1.0-rc.1, workflow .github/workflows/release.yml. The rendered page itself was not looked at (optional item)."

### 6. Triage the new review findings WR-07, WR-08, WR-09 and IN-16 in 46-REVIEW.md
expected: Each marked fixed, deferred or skipped by a human, or turned into a follow-up plan, before the next release tag (all four are open in 46-REVIEW-DISPOSITION.md)
result: issue
reported: "pass, fix all findings"
severity: major
note: "The maintainer triaged all four as fix (the agent's suggestion: WR-07, WR-08, WR-09, IN-16 fixed in one gap-closure plan before the next release tag). Recorded as an issue so the fixes get a plan, as test 4 was."
source: 46-VERIFICATION.md re-verification 2026-11-30 human_verification item 3
retest: "2026-11-30: G-46-6b resolved by 46-18 (gap_ids [G-46-6b], SUMMARY present, 7 commits claimed and 7 measured in 044f9d43..2217ebbf); 46-REVIEW-DISPOSITION.md marks WR-07, WR-08, WR-09, IN-16 fixed; re-verification 12:05Z lists G-46-6b under gaps_closed; agent re-ran release-ci-gate and release-workflow tests 12:00Z, 152 passed; freshness: 103 .js files fresh."

### 7. First live run of the release CI gate on the next real release tag
expected: ci-passed concludes success only after every ci push run's test (ubuntu-latest) job on the tagged commit concluded success; publish does not start before; note whether the tag-push ci run is already listed at the first poll
result: pass
source: agent-checked, release run https://github.com/abitwise/grugops/actions/runs/46839014514 (tag v3.1.0-rc.2, 2026-12-02)
note: "Earlier result: blocked (release-build). ci-passed log: at poll 1 (08:11:57Z) the tag-push ci run 46839014507 was already listed, in progress, next to the main push run 46750931462 (completed/success); the gate waited 63 polls for the tag-push run's test (ubuntu-latest) job, then at 08:44:59Z printed 'PASS ci-passed: test (ubuntu-latest) on d503842af98825f5cba6a4a4085f35b95fa439e0 concluded success in every counted run: 46839014507, 46750931462; run 46839014507 is from the push of v3.1.0-rc.2'. ci-passed ended 08:45:02Z, publish started 08:45:07Z. The windows leg of both ci runs concluded failure and was ignored, as designed."
source: 46-VERIFICATION.md re-verification 2026-11-30 behavior_unverified_items
note: "2026-11-30 12:00Z and again 18:04Z: still no release tag after v3.1.0-rc.1 (git tag; npm dist-tags latest and next both 3.1.0-rc.1). Tests 2 and 3 wait on the same tag. 2026-11-30 21:55Z: still no tag after v3.1.0-rc.1; npm dist-tags latest and next both 3.1.0-rc.1."

### 8. Read CONTRIBUTING.md "Each release" steps 2 and 5 and "Never re-tag, never reuse a version"
expected: Step 2 says the gate checks for the tag-push run and not to cancel a ci run on the tagged commit; step 5 limits the re-run to ci-passed alone, only when it is the only failed job, and sends a red packed-install to the next version
result: pass
reported: "8: pass"
source: 46-VERIFICATION.md re-verification 2026-11-30T12:05Z human_verification item 3 (plan 46-18 coverage item D5)
note: "Agent read CONTRIBUTING.md 130-211 on 2026-11-30: all three points are present. Two wording notes: step 2 ('Push main.') carries the whole gate description, which is about the release run; step 5's sub-bullet says 'cancelled or skipped' where the line above lists four conclusions (review IN-18)."

### 9. Triage the open review findings WR-10 and IN-17 to IN-21 in 46-REVIEW.md
expected: Each marked fixed, deferred or skipped by a human before the next release tag (all six are open in 46-REVIEW-DISPOSITION.md)
result: issue
reported: "9: as suggested"
severity: major
source: 46-VERIFICATION.md re-verification 2026-11-30T12:05Z human_verification item 4
note: "Agent's suggestion the maintainer accepted: fix all six in one gap-closure plan before the next release tag (WR-10 first; IN-17, IN-18, IN-20, IN-21 as the review describes; IN-19 as a note in the script header only). Nothing skipped, so no named acceptance is needed. Recorded as an issue so the fixes get a plan, as tests 4 and 6 were."
retest: "2026-11-30 18:04Z: G-46-9 resolved by 46-19 (gap_ids [G-46-9], SUMMARY present, 7 commits claimed and 7 measured in 048d867d..7ab5ef70); 46-REVIEW-DISPOSITION.md marks WR-10, IN-17 to IN-21 fixed; re-verification 16:50Z lists G-46-9 under gaps_closed; agent re-ran release-ci-gate and release-workflow tests, 197 passed; freshness: 103 .js files fresh."

### 10. Read CONTRIBUTING.md "Each release" steps 2 and 5 as rewritten by plan 46-19
expected: Step 2 says every ci push run on the commit counts, branch runs included, gives the gh run list check and says a run that completed without the ubuntu job fails the gate at once; step 5 lists cancelled, stale, action_required, skipped or any other conclusion with a first step for each, limits the re-run to ci-passed alone, only when it is the only failed job, and sends a red packed-install to the next version
result: pass
reported: "10: pass"
source: 46-VERIFICATION.md re-verification 2026-11-30T16:50Z human_verification item 3 (plan 46-19 coverage item D4)
note: "Agent read CONTRIBUTING.md 130-212 on 2026-11-30 18:04Z: every point is present. Wording notes: step 2 under 'Push main.' is now one 25-line paragraph mostly about the release run; its pre-tag check only says to re-run cancelled runs (review WR-12, test 11); step 5 and the re-run line say 'skipped job' where the FAIL line can name a skipped run (IN-24)."

### 11. Triage the new review findings WR-11, WR-12 and IN-22 to IN-25 in 46-REVIEW.md
expected: Each marked fixed, deferred or skipped by a human before the next release tag (all six are open in 46-REVIEW-DISPOSITION.md)
result: issue
reported: "11: as suggested"
severity: major
source: 46-VERIFICATION.md re-verification 2026-11-30T16:50Z human_verification item 4
note: "Agent's suggestion the maintainer accepted: fix all six in one gap-closure plan before the next release tag (WR-11 first; WR-12; IN-22 keep the rule, correct the comment's reason; IN-23, IN-24, IN-25 as the review describes). Nothing skipped, so no named acceptance is needed. Recorded as an issue so the fixes get a plan, as tests 4, 6 and 9 were."
retest: "2026-11-30 20:13Z: G-46-11 resolved by 46-20 (gap_ids [G-46-11], SUMMARY present, 8 commits claimed and 8 measured in 8a595ad2..fbeb0323); re-verification 20:15Z lists G-46-11 under gaps_closed; agent re-ran release-ci-gate and release-workflow tests, 210 passed; freshness: 103 .js files fresh."

### 12. Run the CONTRIBUTING.md step-2 check before tagging and read step 2 as rewritten by plan 46-20
expected: The loop prints one line per ci push run with its test (ubuntu-latest) job state; the step-2 text reads correctly
result: issue
reported: "12: issue"
severity: major
source: 46-VERIFICATION.md re-verification 2026-11-30T20:15Z human_verification item 3 (plan 46-20 coverage item D3)
note: "Agent ran the command read-only on the rc.1 commit a9de9a47 on 2026-11-30 20:13Z: 'run 46276278011 (v3.1.0-rc.1): test (ubuntu-latest) completed/success' and 'run 46271687399 (main): test (ubuntu-latest) completed/success'. Agent read CONTRIBUTING.md 136-167: the text says both 'Every run must show completed/success' and 'A run still queued or in progress is fine', and 'missing' covers both a run not started yet (gate waits) and a run that completed without the job (gate fails at once), which the text tells the maintainer to re-run (review WR-13, test 13). IN-28: 'failure for every run today' will go stale."
retest: "2026-11-30 21:58Z: G-46-12 resolved by 46-21 (gap_ids [G-46-12, G-46-13], SUMMARY present, 7 commits claimed and 7 measured in 1619f083..dac3568e); re-verification 21:58Z lists G-46-12 and G-46-13 under gaps_closed. The rewritten step 2 is retested as test 14."

### 13. Triage the new review findings WR-13 and IN-26 to IN-28 in 46-REVIEW.md
expected: Each marked fixed, deferred or skipped by a human before the next release tag (all four are open in 46-REVIEW-DISPOSITION.md)
result: issue
reported: "13: as suggested"
severity: major
source: 46-VERIFICATION.md re-verification 2026-11-30T20:15Z human_verification item 4
note: "Agent's suggestion the maintainer accepted: fix all four in one gap-closure plan before the next release tag (WR-13 first; IN-26, IN-27, IN-28 as the review describes). Nothing skipped, so no named acceptance is needed. Recorded as an issue so the fixes get a plan, as tests 4, 6, 9 and 11 were. Test 12's wording issue is WR-13 and IN-28, closed by the same plan."
retest: "2026-11-30 21:58Z: G-46-13 resolved by 46-21 (SUMMARY present, 7 commits claimed and 7 measured); 46-REVIEW-DISPOSITION.md marks WR-13, IN-26, IN-27, IN-28 fixed; agent re-ran release-ci-gate and release-workflow tests 21:55Z, 217 passed; freshness: 103 .js files fresh."

### 14. Run the CONTRIBUTING.md step-2 check before tagging and read step 2 as rewritten by plan 46-21
expected: One line per ci push run showing the run's status/conclusion and the ubuntu job's state; the four-bullet list of meanings reads correctly for what is printed
result: pass
reported: "14: pass"
source: 46-VERIFICATION.md re-verification 2026-11-30T21:58Z human_verification item 3 (plan 46-21 coverage item D1)
note: "Agent ran the command read-only 2026-11-30 21:56Z. rc.1 commit a9de9a47: 'run 46276278011 (v3.1.0-rc.1) completed/failure: test (ubuntu-latest) completed/success' and 'run 46271687399 (main) completed/failure: test (ubuntu-latest) completed/success' (bullet 1: ready, whatever the run's own conclusion). origin/main bd8c259a: 'run 46517836773 (main) in_progress/: test (ubuntu-latest) in_progress/' (bullet 2: the gate would wait). Local HEAD a415f1c3 (3 commits not pushed): no output at all; step 2 opens with 'Push main.' but does not say what an empty output means. Agent read CONTRIBUTING.md 130-177: the four bullets match each line printed."

### 15. Triage the new review findings IN-29, IN-30 and IN-31 in 46-REVIEW.md
expected: Each marked fixed, deferred or skipped by a human (all three are open in 46-REVIEW-DISPOSITION.md)
result: issue
reported: "15: as suggested"
severity: minor
source: 46-VERIFICATION.md re-verification 2026-11-30T21:58Z human_verification item 4
note: "Incremental review 2026-11-30T21:50Z. IN-29: second copy of flatOf in release-workflow.test.ts. IN-30: the 'fails every run today' claim IN-28 removed from CONTRIBUTING.md still stands in release-ci-gate.ts header (~36-40) and release.yml (~129). IN-31: the step-2 meanings test pins two of the four bullets (not bullet 1 or bullet 3). Agent's suggestion the maintainer accepted: fix all three in one gap-closure plan before the next release tag (IN-29 one module-scope flatOf; IN-30 the lasting reason in the gate header and release.yml; IN-31 assert bullets 1 and 3), plus the optional step-2 sentence on what an empty output means (test 14 note). Nothing skipped, so no named acceptance is needed. Recorded as an issue so the fixes get a plan, as tests 4, 6, 9, 11 and 13 were."
retest: "2026-12-01: G-46-15 resolved by 46-22 and 46-23 (both SUMMARYs present; commit claims 7/7 and 3/3 measured); 46-REVIEW-DISPOSITION.md marks IN-29, IN-30, IN-31 and WR-14 fixed; agent re-ran release-workflow and release-ci-gate tests 10:30, 223 passed; freshness: 103 .js files fresh."

### 16. Run the CONTRIBUTING.md step-2 check before tagging and read step 2 as rewritten by plans 46-22 and 46-23; decide whether WR-15 needs a fix before the first real release
expected: One line per ci push run showing status/conclusion and the ubuntu job's state; the empty-output paragraph tells a commit not on GitHub's main from one on it, and the maintainer can tell which case they are in without guessing what 'main' means
result: issue
reported: "16: issue"
severity: major
source: 46-VERIFICATION.md re-verification 2026-12-01T10:10Z human_verification item 3
note: "Agent ran the command read-only 2026-12-01 10:30. rc.1 a9de9a47: 'run 46276278011 (v3.1.0-rc.1) completed/failure: test (ubuntu-latest) completed/success' and 'run 46271687399 (main) completed/failure: test (ubuntu-latest) completed/success'. origin/main c17177ca: 'run 46609430620 (main) completed/failure: test (ubuntu-latest) completed/success'. Local HEAD ef06b442 on the local branch main, 10 commits ahead of origin/main: no output, and git merge-base --is-ancestor HEAD origin/main exits 1. That is the WR-15 case: a reader on the local main takes 'If it is on main, wait', no run ever appears, and a tag would fail gates and spend the version. Agent read CONTRIBUTING.md 133-180: the four meanings match the lines printed."
retest: "2026-12-01 20:35Z: G-46-16 resolved by 46-24 (gap_ids [G-46-16, G-46-17], SUMMARY present, 5 commits claimed and 5 measured in e7b9dd5f..a2e98917); re-verification 18:04Z lists G-46-16 under gaps_closed. Agent ran the step-2 on-main check: local HEAD 5ef909c2 (15 commits not pushed) prints 'not on main', origin/main 20d83fe7 prints 'on main'. The rewritten step 2 is retested as test 22."

### 17. Triage the open review findings in 46-REVIEW-DISPOSITION.md (15 open: WR-15, IN-32, IN-33 and IN-01 to IN-12)
expected: Each marked fixed, deferred or skipped by a human
result: issue
reported: "17: as suggested, Olger"
severity: minor
source: 46-VERIFICATION.md re-verification 2026-12-01T10:10Z human_verification item 4
note: "Agent re-checked IN-01 to IN-12 against the tree 2026-12-01. IN-01 no longer holds: dist-tag latest is 3.1.0-rc.1, which has bin grugops. IN-04 holds in part: ci-passed's checkout sets persist-credentials: false; gates and publish do not. The other ten still hold as written. Agent's suggestion the maintainer accepted with his typed name ('17: as suggested, Olger', 2026-12-01): skip IN-01 (no longer holds), defer IN-02 (matters only for a patch to an older release line; none planned); fix WR-15, IN-32, IN-33, IN-03 to IN-12 in one gap-closure plan before the next release tag (IN-08 as an accepted-exception note in install/README.md). IN-01 skipped and IN-02 deferred, accepted by Olger, recorded in 46-REVIEW-DISPOSITION.md. Recorded as an issue so the fixes get a plan, as tests 4, 6, 9, 11, 13 and 15 were."
retest: "2026-12-01 20:35Z: G-46-17 resolved by 46-24, 46-25 and 46-26 (all carry gap_ids [G-46-17] and have SUMMARYs; commit claims 5/5, 6/6, 7/7 measured in e7b9dd5f..a2e98917, df235dd9..5d2f6f2d, 7d601344..c8379f0d); re-verification 18:04Z lists G-46-17 under gaps_closed. 46-REVIEW-DISPOSITION.md (19:15Z): open 0 of 55. Agent re-ran 11 targeted test files 20:34Z (release-workflow, release-ci-gate, install-docs, version-agreement, target-rules, npx-mode, node-floor, launcher, package-manifest, uninstall-removal, packed-install): 520 passed; freshness: 103 .js files fresh. IN-09 shipped in a different shape from the one agreed here; decided in test 21."

### 18. Read the ci run for the push of main that carried plan 46-24
expected: test (ubuntu-latest) completed/success under the new top-level permissions: contents: read in ci.yml, and every packed-install job green (live proof for review IN-06)
result: pass
source: agent-checked; 46-VERIFICATION.md re-verification 2026-12-01T18:04Z human_verification item 3
note: "2026-12-01 20:35Z agent read run 46710257455 (push of main at 20d83fe7, 18:03Z; the only ci push run on that commit): test (ubuntu-latest) completed/success; packed-install / pack, node-floor, windows-npx-cmd, install (ubuntu-latest), install (windows-latest) all completed/success. test (windows-latest) completed/failure (4 failures in scripts/context-io.test.ts, the known windows leg outside phase 46's scope, CAP-02, HOST-02), so the run's own conclusion is failure. The 15 later local commits (review fixes WR-16, IN-34 to IN-39, including persist-credentials: false in packed-install.yml) are not pushed, so no run has executed them yet."

### 19. On the next release run, the gates job's git fetch origin main works with no kept token, and publish (no checkout, SHA-pinned setup-node and download-artifact) stages the tarball
expected: gates succeeds; publish stages grugops-<version>.tgz under the right dist-tag
result: pass
source: agent-checked, release run https://github.com/abitwise/grugops/actions/runs/46839014514 (tag v3.1.0-rc.2, 2026-12-02)
note: "Earlier result: blocked (release-build). gates: checkout with persist-credentials: false; git fetch origin main fetched main and the merge-base on-main check passed; PASS version agreement: 3.1.0-rc.2 in 12 places; freshness passed. publish (no checkout; SHA-pinned setup-node and download-artifact): 'staging tarball/grugops-3.1.0-rc.2.tgz under dist-tag next', staged with id c91857e5-90a4-4148-908c-aadcf83c2a9f, shasum 2f2f01c339697f273b1c694a0aac555ca7162888 (equal to the registry's dist.shasum), provenance statement signed and logged (sigstore logIndex 4212485015). Notice only: GitHub warned the pinned download-artifact v4.3.0 targets the deprecated Node.js 20."

### 20. Decide review WR-16 (packed-install.yml checkouts keep credentials while the release.yml header says no checkout does)
expected: Either packed-install.yml checkouts set persist-credentials: false and the test collects checkouts from that file too, or the header is narrowed; WR-16 marked fixed, deferred or skipped
result: pass
source: agent-checked; 46-VERIFICATION.md re-verification 2026-12-01T18:04Z human_verification item 5
note: "Fixed by the code-review fix run after the re-verification: commit 1311d78a 'WR-16 keep no checkout credentials in packed-install.yml and test the called workflow'. Agent read packed-install.yml 2026-12-01 20:35Z: all three actions/checkout steps (lines 51, 80, 151) set persist-credentials: false. 46-REVIEW-DISPOSITION.md marks WR-16 fixed (46-REVIEW-FIX.md); release-workflow tests pass. Not yet exercised by a live run (see test 18 note)."

### 21. Decide the IN-09 shape that plan 46-26 shipped
expected: You accept that under npx an unrecorded runnable that is byte-identical to the package's file is reported as "it is byte-identical to its source, but ..." with no source folder named, or you ask for the `<srcRel> in npm:grugops@<v>` form agreed in test 17
result: pass
reported: "21: pass, Olger"
source: 46-VERIFICATION.md re-verification 2026-12-01T18:04Z human_verification item 6
acceptance: "The shipped IN-09 shape (byte comparison against the package's own file, no source path printed) replaces the 'in npm:grugops@<v>' form agreed in test 17; accepted by Olger with his typed name, 2026-12-01 (earlier reply 'ok, accept and pass, sounds good', confirmed with the name on re-ask)."
note: "uninstall.ts reportUnrecordedFile (2253-2268) reads the package's own file under GRUGOPS_SRC only to word the line and never prints its path; install/npx-mode.test.ts:231 pins the npx case. Under the agreed form a byte-identical copy would still have been compared against nothing and read as 'differs'."

### 22. Read CONTRIBUTING.md step 2 (lines 151-191 after the IN-35 fix) and confirm the two read-only checks
expected: The on-main check prints 'on main' for a pushed commit and 'not on main' for an unpushed one; the run check prints one line per ci push run; the text reads correctly
result: pass
reported: "pass"
source: 46-VERIFICATION.md re-verification 2026-12-01T18:04Z human_verification item 7
note: "Agent ran both checks as printed (with the git fetch) 2026-12-01 20:35Z. Local HEAD 5ef909c2: 'not on main', run check prints nothing. origin/main 20d83fe7: 'on main' and 'run 46710257455 (main) completed/failure: test (ubuntu-latest) completed/success' (bullet 1: ready). The triage half of this item is done: WR-16 and IN-34 to IN-39 are all marked fixed in 46-REVIEW-DISPOSITION.md (open 0 of 55); IN-35's sentence now reads 'whatever stopped that run would also stop the run the tag push starts, which ci-passed waits for until its 90-minute deadline'."

### 23. Decide npm's 2FA label against D-05 (re-verification 2026-12-02, human item 1)
expected: Either npm documents, or the maintainer confirms, that "Require two-factor authentication and disallow bypass 2fa tokens (recommended)" also refuses every other token that could publish (D-05 met in full), or the maintainer records the narrower guarantee as accepted. Today neither is recorded (UAT test 3 passed only on "the label is active" plus "OIDC publish works under it"; SECURITY T-46-18)
result: pass
reported: "23: pass, Olger"
acceptance: accepted by Olger (typed name, 2026-12-02). Recorded meaning: D-05 is met by the stricter of the two "Publishing access" options npm offers, "Require two-factor authentication and disallow bypass 2fa tokens (recommended)". The maintainer confirmed only two options exist and the other ("... or a granular access token with bypass 2fa enabled") is weaker. A bypass-2FA token is refused; any other token still needs the maintainer's 2FA code to publish; releases use OIDC trusted publishing and no npm token is stored in the repository or its secrets. D-05's aim, that no stored token can publish without the maintainer, holds. The npm setting was not changed.

### 24. Triage the 8 open review findings (re-verification 2026-12-02, human item 2)
expected: Each of WR-17, WR-18, WR-19 and IN-40 to IN-44 in 46-REVIEW-DISPOSITION.md is fixed, deferred or skipped. WR-19 first: the 3.1.0-rc.2 release record names who ran `npm stage approve` (or says UNKNOWN - verify), says publish ran in npm-release, and dates steps 1 to 3 of "Protecting the publish job". WR-18: claim row C-28-004 stops saying latest is 3.1.0-rc.0. WR-17: the docs rule and the version check end a release-version pin at the same place before 3.1.0 is documented
result: pass
reported: "24. I ran npm stage approve for 3.1.0-rc.2 (Olger), go with recommended plan"
note: "Maintainer stated he ran `npm stage approve` for 3.1.0-rc.2 and chose the recommended plan. Quick task 261202-hv5 fixed WR-17 (5e26db54, d70861c9), WR-18 (85adba46) and WR-19 (5707bf83; the rc.2 record now names Olger as approver, the npm-release deployment 8220938673 and steps 1 to 4, with the step-4 time UNKNOWN - verify). IN-40 to IN-44 deferred (46-REVIEW-DISPOSITION.md, open 0 of 63). Gates after the fix: check:claim-anchors, freshness, tsc, validator, story-docs, diff-disposition all pass; 4 touched test files 234/234; version-agreement PASS in 12 places."

### 25. Look at the rendered provenance badge for 3.1.0-rc.2 (optional; re-verification 2026-12-02, human item 3)
expected: https://www.npmjs.com/package/grugops/v/3.1.0-rc.2 shows a provenance badge linking to release run 46839014514. The registry data it renders from is confirmed (`dist.attestations.provenance.predicateType` = https://slsa.dev/provenance/v1)
result: pass
reported: "25. I think there is badge, if you mean green check (Built and signed on GitHub Actions)."
note: "\"Built and signed on GitHub Actions\" is npm's provenance indicator. Recorded in the CONTRIBUTING.md 3.1.0-rc.2 entry (5707bf83)."

## Summary

total: 25
passed: 16
issues: 9
pending: 0
skipped: 0
blocked: 0

## Gaps

- gap_id: G-46-4
  truth: "The CI gate's pass rule, its handling of GitHub rate limits and a slow CI run, and the docs (CONTRIBUTING.md, scripts/release-ci-gate.ts header) say the same thing; review findings WR-05, WR-06, IN-14 and IN-15 are fixed"
  status: resolved
  reason: "User reported: 4: as suggested. (fix WR-05, WR-06, IN-14, IN-15; skip IN-13)"
  severity: major
  test: 4
  root_cause: "Diagnosed by the phase code review (46-REVIEW.md, 2026-11-29); see per-finding causes in artifacts"
  artifacts:
    - path: "scripts/release-ci-gate.ts"
      issue: "WR-05: ciGateVerdict (~115-131) returns pass once any counted job succeeded, even while another counted job on the same commit is queued or in progress, so a red run finishing later is ignored; the header (~46-50) says the opposite"
    - path: "scripts/release-ci-gate.test.ts"
      issue: "WR-05: case 'passes when one run succeeded and another is still in progress' pins the lenient rule"
    - path: "scripts/release-ci-gate.ts"
      issue: "WR-06: getList treats every non-2xx, non-5xx status as fatal, including 429 and rate-limit 403; fetchJson drops the headers needed to tell them apart; the 50-minute wait leaves ~14 minutes over the measured 36-minute ubuntu job"
    - path: ".github/workflows/release.yml"
      issue: "WR-06: ci-passed job timeout-minutes and wait budget (~109-131); IN-15: comment blocks (~33-35, ~146-154) say environment plus trusted publisher suffice and omit the v* tag ruleset"
    - path: "CONTRIBUTING.md"
      issue: "WR-05: ~131-136 describes a strict rule the code does not apply; WR-06: ~150-152 gives a timeout or API refusal the same remedy (new version) as red CI, though nothing was staged"
    - path: "install/uninstall.ts"
      issue: "IN-14: line 2696 builds the 'to remove that install' command from this run's agent flags, not the agents the subfolder install recorded"
  missing:
    - "WR-05 strict rule: pass only when every counted job has completed and none failed; wait otherwise; update the unit test, the script header and CONTRIBUTING.md to match"
    - "WR-06: treat 429, and 403 with x-ratelimit-remaining: 0 or retry-after, as transient (fetchJson returns those headers); raise the job timeout-minutes and the default wait together, wait below the job timeout (or count from the ci run's run_started_at); CONTRIBUTING.md separates red CI (next version) from timeout or API refusal (re-run failed jobs on the same release run)"
    - "IN-14: build the uninstall command with no agent flag, as install's warning does (install.ts ~747)"
    - "IN-15: both release.yml comment blocks add that a tag ruleset limits who may create v* tags (CONTRIBUTING.md step 2)"
    - "CONTRIBUTING.md release record: steps 1 and 2 of 'Protecting the publish job' were applied 2026-11-30 (policy 68834987, ruleset 28377435) by the agent at the maintainer's instruction"
  debug_session: "none: diagnosis taken from 46-REVIEW.md and re-checked against the code on 2026-11-30 (ciGateVerdict 115-131, getList 163-164, DEFAULT_TIMEOUT_MINUTES 69 with job timeout-minutes 60, uninstall.ts 2696)"
  resolved_by: 46-17-PLAN.md
  resolved_at: 2026-11-30
  resolution_note: "Closed by plans 46-15, 46-16 and 46-17 (all carry gap_ids [G-46-4] and have SUMMARYs); 46-17 is the last of the three. Re-verification 2026-11-30T10:40Z lists G-46-4 under gaps_closed. Agent re-ran the targeted tests 2026-11-30 10:36: release-ci-gate, release-workflow, target-rules, message-references, agents-record, 5 files, 409 passed."

- gap_id: G-46-6b
  gap_id_note: "Fresh id: the 2026-11-29 UAT used G-46-6 for WR-01 to WR-04, closed by plans 46-11 to 46-14 (gap_ids [G-46-6]); reusing it would let reconciliation credit this gap to those plans."
  truth: "The release CI gate waits for the tag-push ci run and for every listed run's test (ubuntu-latest) job; only failure, timed_out or no conclusion counts as red CI; the re-run remedy applies only when ci-passed is the run's only failed job; CONTRIBUTING.md, release.yml and the script header list the same re-run causes (review findings WR-07, WR-08, WR-09, IN-16 fixed)"
  status: resolved
  reason: "User reported: pass, fix all findings (WR-07, WR-08, WR-09, IN-16)"
  severity: major
  test: 6
  root_cause: "Diagnosed by the incremental phase code review (46-REVIEW.md, 2026-11-30T10:26Z); per-finding causes in artifacts"
  artifacts:
    - path: "scripts/release-ci-gate.ts"
      issue: "WR-07: ciGateVerdict(sha, observations) (~177) judges only jobs already listed; it has no tag and no run list, so a green main-push run alone passes before the tag-push run is listed, and a listed run with no test (ubuntu-latest) job adds nothing (seen() ~310 only logs it); runCiGate reads GITHUB_SHA (~328) but not GITHUB_REF_NAME; pollOnce drops run.head_branch"
    - path: "scripts/release-ci-gate.ts"
      issue: "WR-08: ~179 counts every completed non-success conclusion as bad, and ~381 always logs RED_CI_NEXT_STEP, so cancelled/skipped/stale/action_required burn a version number"
    - path: "scripts/release-ci-gate.ts"
      issue: "WR-09: RERUN_NEXT_STEP (~124) says the maintainer may re-run the failed jobs, which also re-runs a red packed-install (D-07)"
    - path: "scripts/release-ci-gate.test.ts"
      issue: "WR-07: no test for a lone green main-push run or a listed run with no jobs; WR-08: the parameterised conclusion test (~133) does not check the remedy"
    - path: "scripts/release-workflow.test.ts"
      issue: "WR-09: ~480-481 checks CONTRIBUTING.md quotes RED_CI_NEXT_STEP and RERUN_NEXT_STEP word for word, so the line and the doc change together"
    - path: "CONTRIBUTING.md"
      issue: "WR-07: step 2 (~136-137) says the gate always waits for the tag-push run; WR-08: ~165-166 describes red CI only as a failed job, no 'do not cancel' line; WR-09: re-run bullet ~167-175 and ~194-196 use 'Re-run failed jobs' / gh run rerun --failed; IN-16: ~167-168 lists three re-run causes, not five"
    - path: ".github/workflows/release.yml"
      issue: "WR-07: comments ~26-27, ~114-115 say the gate always waits; WR-09/IN-16: ~43-47 re-run comment lacks the ci-passed-only condition and lists three causes"
  missing:
    - "WR-07: runCiGate validates GITHUB_REF_NAME as non-empty; pollOnce records head_branch and the run ids seen; ciGateVerdict waits while a listed push run on the sha has no counted job, and while no run with head_branch == tag is listed; keep the 90-minute deadline as backstop; tests (a) lone green main-push run with the tag set gives wait, (b) green run next to a listed run with no jobs gives wait; header and docs say the gate waits for the tag-push run by check, not by timing"
    - "WR-08: ciGateVerdict returns a remedy: failure, timed_out and a completed job with no conclusion are red; cancelled, skipped, stale and action_required are fail with the re-run remedy; runCiGate picks the line from the remedy; parameterised test checks the remedy per conclusion; CONTRIBUTING step 2 adds 'Do not cancel a ci run on the tagged commit; a cancelled run fails the gate'"
    - "WR-09: RERUN_NEXT_STEP and the CONTRIBUTING re-run bullet allow a re-run only when ci-passed is the run's only failed job, otherwise follow 'Never re-tag, never reuse a version'; name gh run rerun --job <ci-passed job id>; release.yml ~43-47 says the same; release-workflow.test.ts still passes on the word-for-word quote"
    - "IN-16: CONTRIBUTING.md and release.yml use the header's five causes: a timeout, an API refusal, a rate limit past the deadline, an invalid environment, or a response it could not read"
    - "46-REVIEW-DISPOSITION.md marks WR-07, WR-08, WR-09, IN-16 fixed with the plan and commits; release-ci-gate.js rebuilt and fresh"
  debug_session: "none: diagnosis taken from 46-REVIEW.md and re-checked against the code on 2026-11-30 (ciGateVerdict signature ~177, bad filter ~179, RED_CI_NEXT_STEP log ~381, RERUN_NEXT_STEP ~124, CONTRIBUTING ~162-175, release.yml ~44-45, release-workflow.test.ts ~480-481)"
  resolved_by: 46-18-PLAN.md
  resolved_at: 2026-11-30
  resolution_note: "Closed by plan 46-18 (gap_ids [G-46-6b], SUMMARY present). Re-verification 2026-11-30T12:05Z lists G-46-6b under gaps_closed; the incremental review 11:25Z found WR-07, WR-08, WR-09 and IN-16 fixed and raised WR-10 and IN-17 to IN-21 (UAT test 9)."

- gap_id: G-46-9
  truth: "The release CI gate decides at once on a ci push run that completed without a test (ubuntu-latest) job (red for failure, startup_failure or no conclusion; re-run otherwise) instead of holding to the deadline; the gate header, release.yml and CONTRIBUTING.md give one matching list of conclusions sent to the re-run step, with remedies that can work for each; review findings WR-10, IN-17, IN-18, IN-19, IN-20 and IN-21 are fixed"
  status: resolved
  reason: "User reported: 9: as suggested (fix WR-10, IN-17, IN-18, IN-20, IN-21; IN-19 as a header note only)"
  severity: major
  test: 9
  root_cause: "Diagnosed by the incremental phase code review (46-REVIEW.md, 2026-11-30T11:25Z) and re-checked in 46-VERIFICATION.md 12:05Z (WR-10 reproduced with a direct ciGateVerdict call); per-finding causes in artifacts"
  artifacts:
    - path: "scripts/release-ci-gate.ts"
      issue: "WR-10: pollOnce (~351-360) keeps only id, event, head_sha, head_branch of each run, never status or conclusion; ciGateVerdict (~232-241) returns wait for any listed push run with no counted job, so a completed run with no jobs (startup_failure, cancelled while queued) holds the gate to the 90-minute deadline; the timeout line names no conclusion and RERUN_NEXT_STEP then loops; header (~88-90) documents the hold but not that the remedy cannot clear it"
    - path: "scripts/release-ci-gate.ts"
      issue: "IN-17: the 'no counted job at all' guard (~247-249) is unreachable through the public inputs (docstring ~208 calls it a guard)"
    - path: "scripts/release-ci-gate.ts"
      issue: "IN-18: every non-red, non-success conclusion (including neutral and unknown values) gets the re-run remedy (~222-228) and a FAIL reason claiming the conclusion says nothing about the code (~141); a re-run cannot change skipped or action_required"
    - path: "scripts/release-ci-gate.ts"
      issue: "IN-19: the tag-push check (~242, header ~46-48) matches head_branch == tag, which a branch with the tag's name also satisfies; the header does not state the limit"
    - path: "scripts/release-workflow.test.ts"
      issue: "IN-20: the test 'release.yml says a cancelled ci job is not red CI' (~528-530) only checks that 'cancelled' appears"
    - path: "CONTRIBUTING.md"
      issue: "IN-18: ~172-173 lists cancelled, skipped, stale, action_required and the sub-bullet ~176 narrows to 'cancelled or skipped'; IN-21: step 2 (~146) does not say every ci push run on the commit counts, branch runs included, nor to check for cancelled runs before tagging; WR-10: ~176-177 re-run guidance does not cover a run that completed without the job"
    - path: ".github/workflows/release.yml"
      issue: "IN-18: ~50 lists the four conclusions only"
  missing:
    - "WR-10: CiRunSeen records the run's status and conclusion (validated like the job fields); ciGateVerdict fails at once on a listed push run that is completed without a counted job, naming the run and its conclusion: remedy red for failure, startup_failure or no conclusion, rerun otherwise; only runs not yet completed keep the wait; loop tests: green tag-push run plus a completed/startup_failure run with no jobs fails at once with RED_CI_NEXT_STEP, plus a completed/cancelled run with no jobs fails at once with RERUN_NEXT_STEP, naming the run; header WHAT COUNTS paragraph updated"
    - "IN-17: remove the unreachable guard or keep it as one commented assertion"
    - "IN-18: one list of re-run conclusions in the header, release.yml and CONTRIBUTING.md; the unknown-conclusion reason worded neutrally ('not red CI by the gate's rule'); action_required says approve the ci run; skipped says a re-run will not change it and the fix ships as the next version"
    - "IN-19: the header notes that a branch with the tag's name also satisfies the tag-push check (no code change)"
    - "IN-20: the test asserts a phrase that carries the rule, not the bare word 'cancelled'"
    - "IN-21: CONTRIBUTING step 2 says every ci push run on the commit counts, branch runs included, and to check before tagging with gh run list --workflow ci.yml --commit <sha>"
    - "46-REVIEW-DISPOSITION.md marks WR-10, IN-17, IN-18, IN-19, IN-20, IN-21 fixed with the plan and commits; release-ci-gate.js rebuilt and fresh; release-ci-gate and release-workflow tests pass"
  debug_session: "none: diagnosis taken from 46-REVIEW.md (2026-11-30T11:25Z) and 46-VERIFICATION.md (12:05Z, WR-10 reproduced with a direct call)"
  resolved_by: 46-19-PLAN.md
  resolved_at: 2026-11-30
  resolution_note: "Closed by plan 46-19 (gap_ids [G-46-9], SUMMARY present). Re-verification 2026-11-30T16:50Z lists G-46-9 under gaps_closed; the incremental review 16:35Z found WR-10 and IN-17 to IN-21 fixed and raised WR-11, WR-12 and IN-22 to IN-25 (UAT test 11)."

- gap_id: G-46-11
  truth: "The release CI gate cannot drift from ci.yml's job name unnoticed, and a missing job is named as such; the check before tagging in CONTRIBUTING.md shows each run's test (ubuntu-latest) job result; the gate header gives the true reasons for its run-level rules; release.yml states that a cancelled ci job is not red CI and a test asserts that phrase; review findings WR-11, WR-12, IN-22, IN-23, IN-24 and IN-25 are fixed"
  status: resolved
  reason: "User reported: 11: as suggested (fix WR-11, WR-12, IN-22 to IN-25; IN-22 keeps the rule and corrects the comment)"
  severity: major
  test: 11
  root_cause: "Diagnosed by the incremental phase code review (46-REVIEW.md, 2026-11-30T16:35Z) and confirmed in 46-VERIFICATION.md 16:50Z; re-checked against the code 2026-11-30 18:10Z; per-finding causes in artifacts"
  artifacts:
    - path: "scripts/release-ci-gate.ts"
      issue: "WR-11: REQUIRED_CI_JOB (143) is the literal 'test (ubuntu-latest)'; since WR-10, finishedWithoutJob (262-271) fails every run at once, and today each run concludes failure (windows leg), so a renamed job gives RED_CI_NEXT_STEP and costs a version; the FAIL reason (267) does not say the job name may not match ci.yml"
    - path: ".github/workflows/ci.yml"
      issue: "WR-11: job name built as 'test (${{ matrix.os }})' with os: [ubuntu-latest, windows-latest] (27-34); no test ties it to REQUIRED_CI_JOB"
    - path: "scripts/release-ci-gate.ts"
      issue: "IN-22: header (100-102) says a jobless startup_failure run is red 'because a ci.yml that fails to start on the tagged commit is a defect in that commit', which test V1 contradicts (another run on the same commit started)"
    - path: "scripts/release-ci-gate.ts"
      issue: "IN-24: header does not say why a run-level timed_out takes the re-run step while a job-level timed_out is red; RERUN_NEXT_STEP (163) says 'skipped job' where the FAIL line can name a skipped run"
    - path: "CONTRIBUTING.md"
      issue: "WR-12: step 2 (~150-155) pre-tag check uses gh run list (run-level conclusion only, all 'failure' today) and only says to re-run cancelled runs; IN-24: step 5 says 'skipped job'"
    - path: ".github/workflows/release.yml"
      issue: "IN-23: ~138-139 'any other failure staged nothing, including a cancelled ci job' does not state the rule; IN-24: 'skipped job' wording"
    - path: "scripts/release-workflow.test.ts"
      issue: "IN-23: test at 530 asserts the sentence above; IN-25: CONTRIBUTING, GATE and joined defined three times (461-465, 486-490, 535-539)"
  missing:
    - "WR-11: agreement test in release-workflow.test.ts pinning REQUIRED_CI_JOB to ci.yml's test job (name 'test (${{ matrix.os }})', os list contains ubuntu-latest); the FAIL reason for a completed run without the job adds 'check that ci.yml still names it'"
    - "WR-12: CONTRIBUTING step 2 gives a per-run check of the test (ubuntu-latest) job conclusion (gh run view <id> --json jobs,conclusion); every run must show that job concluded success; re-run any run whose ubuntu job did not succeed or that has none (within 30 days), else make a new commit before tagging"
    - "IN-22: keep the rule; header comment gives the true reason (treated as red to stay safe, even when another run on the commit started)"
    - "IN-23: release.yml states 'A cancelled ci job is not red CI; it takes the re-run step' and the test asserts that phrase"
    - "IN-24: one header sentence on why a run-level timed_out is not red; 'a skipped job or run' in RERUN_NEXT_STEP, CONTRIBUTING.md and release.yml, keeping the word-for-word quote test passing"
    - "IN-25: CONTRIBUTING, GATE and joined moved to module scope in release-workflow.test.ts"
    - "46-REVIEW-DISPOSITION.md marks WR-11, WR-12, IN-22 to IN-25 fixed with the plan and commits; release-ci-gate.js rebuilt and fresh; release-ci-gate and release-workflow tests pass"
  debug_session: "none: diagnosis taken from 46-REVIEW.md (2026-11-30T16:35Z) and 46-VERIFICATION.md (16:50Z), re-checked against the code 18:10Z (REQUIRED_CI_JOB 143, finishedWithoutJob 262-271, header 100-102, RERUN_NEXT_STEP 163, release.yml 139, release-workflow.test.ts 461/486/535 and 530)"
  resolved_by: 46-20-PLAN.md
  resolved_at: 2026-11-30
  resolution_note: "Closed by plan 46-20 (gap_ids [G-46-11], SUMMARY present, 8 commits claimed and 8 measured in 8a595ad2..fbeb0323). Re-verification 2026-11-30T20:15Z lists G-46-11 under gaps_closed; the incremental review 19:50Z found WR-11, IN-22 to IN-25 fixed, WR-12 fixed with a defect, and raised WR-13 and IN-26 to IN-28 (UAT test 13)."

- gap_id: G-46-12
  truth: "CONTRIBUTING.md step 2's check before tagging tells apart a ci push run that has not finished (the gate waits) from one that completed without the test (ubuntu-latest) job (the gate fails at once); the text around it does not contradict itself and does not rest on a claim that holds only today"
  status: resolved
  reason: "User reported: 12: issue"
  severity: major
  test: 12
  root_cause: "Diagnosed by the incremental phase code review (46-REVIEW.md, 2026-11-30T19:50Z, WR-13 and IN-28) and confirmed by the agent's read of CONTRIBUTING.md 136-167 on 2026-11-30 20:13Z"
  artifacts:
    - path: "CONTRIBUTING.md"
      issue: "WR-13: the step-2 loop (~157) asks gh run view only for databaseId,headBranch,jobs and prints 'missing' both for a run not started yet and for a run completed without the job; ~162-164 say 'Every run must show completed/success' and 'A run still queued or in progress is fine', and tell the maintainer to re-run any 'missing' run (gh run rerun refuses an in-progress run)"
    - path: "CONTRIBUTING.md"
      issue: "IN-28: ~151-153 say every run concludes failure 'today because of the windows leg'"
  missing:
    - "See G-46-13 (one plan closes both)"
  debug_session: "none: diagnosis taken from 46-REVIEW.md (2026-11-30T19:50Z)"
  resolved_by: 46-21-PLAN.md
  resolved_at: 2026-11-30
  resolution_note: "Closed by plan 46-21 with G-46-13."


- gap_id: G-46-13
  truth: "Review findings WR-13, IN-26, IN-27 and IN-28 are fixed: the pre-tag check prints each run's own status/conclusion beside the ubuntu job's and the text says what each combination means; the gate's ci.yml hint appears only for a run that listed other jobs; the agreement test fails on a matrix exclude or include; CONTRIBUTING gives the lasting reason the run conclusion is not enough"
  status: resolved
  reason: "User reported: 13: as suggested (fix WR-13, IN-26, IN-27, IN-28)"
  severity: major
  test: 13
  root_cause: "Diagnosed by the incremental phase code review (46-REVIEW.md, 2026-11-30T19:50Z); re-checked against the code 2026-11-30 20:20Z; per-finding causes in artifacts"
  artifacts:
    - path: "CONTRIBUTING.md"
      issue: "WR-13: step-2 loop (~157) prints only the ubuntu job state; text ~162-167 contradicts itself for an unfinished run and sends a queued run to re-run; IN-28: ~151-153 'failure for every run today'"
    - path: "scripts/release-ci-gate.ts"
      issue: "IN-26: finishedWithoutJob items (285-288) always append '(check that ci.yml still names it)', though pollOnce (445-458) records every job of every run, so the verdict can tell a run that listed other jobs from one that listed none"
    - path: "scripts/release-ci-gate.test.ts"
      issue: "IN-26: V1 to V3 and V4 expect the hint on jobless runs that listed no jobs; V10, V11, L6 cover the renamed-job case"
    - path: "scripts/release-workflow.test.ts"
      issue: "IN-27: ubuntuTestJobName (88-99) reads the os list but not a matrix exclude or include, so a matrix that drops the ubuntu leg still yields 'test (ubuntu-latest)'; WR-13: no assertion that the step-2 command asks for the run's status and conclusion"
  missing:
    - "WR-13: the step-2 command asks gh run view for databaseId,headBranch,status,conclusion,jobs and prints the run's status/conclusion beside the ubuntu job's state (review's jq); reword: each run must end with completed/success for its ubuntu job; a run not yet completed is fine, the gate waits, check again before tagging if you can; re-run a completed run whose ubuntu job did not succeed or shows missing; a release-workflow.test.ts assertion that the command asks for the run's status and conclusion and that the job name in it equals REQUIRED_CI_JOB; run the command read-only on the rc.1 commit and record its output"
    - "IN-26: add the ci.yml hint only when the run listed at least one job (observations.some(o => o.runId === r.id)); V1 to V3 and V4 expect no hint; V10, V11, L6 still expect it"
    - "IN-27: ubuntuTestJobName returns null when the test job's block has an exclude: or include: line; a planted-input case next to the other ciShape cases"
    - "IN-28: CONTRIBUTING gives the lasting reason: a run's own conclusion includes the test (windows-latest) leg, which the gate ignores, so it does not show whether the ubuntu job passed"
    - "46-REVIEW-DISPOSITION.md marks WR-13, IN-26, IN-27, IN-28 fixed with the plan and commits; release-ci-gate.js rebuilt and fresh; release-ci-gate and release-workflow tests pass"
  debug_session: "none: diagnosis taken from 46-REVIEW.md (2026-11-30T19:50Z) and re-checked against the code 20:20Z (release-ci-gate.ts 278-295 and 445-458, release-workflow.test.ts 88-99, ci.yml 28-34, CONTRIBUTING.md 136-167)"
  resolved_by: 46-21-PLAN.md
  resolved_at: 2026-11-30
  resolution_note: "Closed by plan 46-21 (gap_ids [G-46-12, G-46-13], SUMMARY present, 7 commits claimed and 7 measured in 1619f083..dac3568e). Re-verification 2026-11-30T21:58Z lists both under gaps_closed; the incremental review 21:50Z found WR-13, IN-26 to IN-28 fixed and raised IN-29 to IN-31 (UAT test 15)."

- gap_id: G-46-15
  truth: "Review findings IN-29, IN-30 and IN-31 are fixed: release-workflow.test.ts has one module-scope flatOf; the gate header and release.yml give the lasting reason the gate ignores the windows leg, not a claim that holds only today; the step-2 meanings test asserts all four bullets; CONTRIBUTING.md step 2 says what an empty output of the check means"
  status: resolved
  reason: "User reported: 15: as suggested (fix IN-29, IN-30, IN-31; add the step-2 empty-output sentence)"
  severity: minor
  test: 15
  root_cause: "Diagnosed by the incremental phase code review (46-REVIEW.md, 2026-11-30T21:50Z) and the agent's run of the step-2 check (test 14 note); re-checked against the code 2026-12-01"
  artifacts:
    - path: "scripts/release-workflow.test.ts"
      issue: "IN-29: const flatOf defined twice, word for word (643 and 673); joined is module scope at 39"
    - path: "scripts/release-ci-gate.ts"
      issue: "IN-30: header 36-38 says every ci run on main concludes failure 'today' and a gate on the run's conclusion 'would refuse every release'"
    - path: ".github/workflows/release.yml"
      issue: "IN-30: line 129 says the windows leg 'fails every run today'"
    - path: "scripts/release-workflow.test.ts"
      issue: "IN-31: the step-2 meanings test (689-694) asserts bullets 2 and 4 only; bullet 1 ('that run is ready, whatever its own conclusion') and bullet 3 ('Once the run is completed, re-run it') are not asserted; the IN-28 test (704) checks 'for every run today' in CONTRIBUTING.md only"
    - path: "CONTRIBUTING.md"
      issue: "test 14 note: the step-2 check prints nothing for a commit with no ci push run (for example one not pushed yet); step 2 (134-177) does not say what an empty output means"
  missing:
    - "IN-29: one flatOf at module scope next to joined; delete both local copies; tests still pass"
    - "IN-30: gate header and release.yml:129 give the lasting reason (a run's own conclusion includes the test (windows-latest) leg, which is outside phase 46's scope (CAP-02, HOST-02) and failed every run when the gate was written; a gate on the run's conclusion would tie every release to that leg); a test asserts none of CONTRIBUTING.md, release-ci-gate.ts and release.yml contains 'every run today'"
    - "IN-31: the meanings test also asserts 'that run is ready, whatever its own conclusion' and 'once the run is completed, re-run it'"
    - "Empty output: one CONTRIBUTING.md step-2 sentence: no output means no ci push run is listed for that commit yet (push it, or wait for the run to be listed) and the gate would wait; a release-workflow.test.ts assertion for it"
    - "46-REVIEW-DISPOSITION.md marks IN-29, IN-30, IN-31 fixed with the plan and commits; release-ci-gate.js rebuilt and fresh; release-ci-gate and release-workflow tests pass"
  debug_session: "none: diagnosis taken from 46-REVIEW.md (2026-11-30T21:50Z) and re-checked against the code 2026-12-01 (release-workflow.test.ts 39, 643, 673, 689-694, 704; release-ci-gate.ts 36-38; release.yml 129)"
  resolved_by: 46-23-PLAN.md
  resolved_at: 2026-12-01
  resolution_note: "Closed by plans 46-22 (IN-29, IN-30, IN-31, empty-output sentence; 7 commits claimed and 7 measured in 95dd537c..bc6cb47a) and 46-23 (WR-14, the corrected empty-output paragraph; 3 commits claimed and 3 measured in 4bdfb317..7ce5f9c7); both carry gap_ids [G-46-15] and have SUMMARYs. Re-verification 2026-12-01T10:10Z lists G-46-15 under gaps_closed; the incremental review 09:55Z found WR-14 fixed and raised WR-15, IN-32 and IN-33 (UAT tests 16 and 17)."

- gap_id: G-46-16
  truth: "CONTRIBUTING.md step 2's empty-output paragraph names GitHub's main (origin/main), gives the same on-main check the release run's gates job makes, and a maintainer on an unpushed local main cannot read it as the 'wait' case"
  status: resolved
  reason: "User reported: 16: issue"
  severity: major
  test: 16
  root_cause: "Diagnosed by the incremental phase code review (46-REVIEW.md, 2026-12-01T09:55Z, WR-15) and reproduced by the agent 2026-12-01 10:30: local HEAD ef06b442 on the local branch main, 10 commits ahead of origin/main, prints nothing and git merge-base --is-ancestor HEAD origin/main exits 1, while the paragraph's 'If it is on main, wait' reads as true for the local branch"
  artifacts:
    - path: "CONTRIBUTING.md"
      issue: "WR-15: the empty-output paragraph (~164-167) says 'not on main' / 'on main' without naming GitHub's main and gives no command to tell the two apart; release.yml gates tests ancestry against origin/main after git fetch origin main (~114-120)"
    - path: "scripts/release-workflow.test.ts"
      issue: "WR-15: the WR-14 test (~711-719) pins the current wording and no merge-base command"
  missing:
    - "See G-46-17 (one plan closes both)"
  debug_session: "none: diagnosis taken from 46-REVIEW.md (2026-12-01T09:55Z) and the agent's run of the step-2 check (test 16 note)"
  resolved_by: 46-24-PLAN.md
  resolved_at: 2026-12-01
  resolution_note: "Closed by plan 46-24 (gap_ids [G-46-16, G-46-17], SUMMARY present, 5 commits claimed and 5 measured). Re-verification 2026-12-01T18:04Z lists G-46-16 under gaps_closed."

- gap_id: G-46-17
  truth: "Review findings WR-15, IN-32, IN-33 and IN-03 to IN-12 are fixed (IN-01 skipped and IN-02 deferred, accepted by Olger): step 2 states once, before the run check, that only a commit on GitHub's main may be tagged, with the gates job's own merge-base check, and says what to do when no run appears; release concurrency is per tag; workflow checkouts keep no credentials and publish has none it does not need; actions in the id-token job are pinned to commit SHAs; ci.yml declares read-only permissions; the version and docs guards catch npx options and non-exact pins; npx failure-message paths are a recorded exception; uninstall names the npx source and the walk-up home refusal as install does; one SemVer shape and one canonical-version statement; the packed-install test timeout covers its step budget"
  status: resolved
  reason: "User reported: 17: as suggested, Olger (fix WR-15, IN-32, IN-33, IN-03 to IN-12; skip IN-01; defer IN-02)"
  severity: minor
  test: 17
  root_cause: "Diagnosed by the phase code reviews (46-REVIEW.md 2026-12-01T09:55Z for WR-15, IN-32, IN-33; commit 967ed8f2's 46-REVIEW.md 2026-11-29 for IN-01 to IN-12); re-checked against the tree 2026-12-01"
  artifacts:
    - path: "CONTRIBUTING.md"
      issue: "WR-15 (see G-46-16); IN-32: the on-main condition is stated only inside the empty-output paragraph (~164-167), though a commit pushed only on a feature branch prints green lines (bullet 1 ~171 calls it ready); IN-33: 'wait until its run is listed' (~166-167) has no stop point or next step"
    - path: ".github/workflows/release.yml"
      issue: "IN-03: concurrency group 'release' (89-91) lets a third pushed tag cancel the pending middle run; IN-04: checkouts at 99 (gates) and 207 (publish) keep persist-credentials default true; publish may not need its checkout; IN-05: actions/checkout, setup-node, download-artifact pinned @v4 in the publish job that holds id-token: write (207, 210, 222)"
    - path: ".github/workflows/ci.yml"
      issue: "IN-06: no permissions: block"
    - path: "scripts/version-agreement.ts"
      issue: "IN-07: NPX_RE (55) requires 'npx grugops@' with nothing between, so 'npx -y grugops@3.0.0' is not compared; IN-11: canonical version is package.json here"
    - path: "scripts/install-docs.test.ts"
      issue: "IN-07: refuses @latest (58) but not @next or a range (grugops@3, grugops@^3)"
    - path: "install/install.ts"
      issue: "IN-08: kit-source error messages name join(GRUGOPS_SRC, ...), the npm cache folder under npx (review lines 1079, 4852, 5189, 9174-9254 at the time)"
    - path: "install/README.md"
      issue: "IN-08: ~120 and ~178 say no npm cache path is printed; IN-11: line 8 says agent-factory/VERSION is canonical"
    - path: "install/uninstall.ts"
      issue: "IN-09: reportUnrecordedFile names `${SOURCE_NAME}/${srcRel}` (2948), a pseudo-path like npm:grugops@3.1.0-rc.1/tools/grugops/claim.js; IN-10: home refusal (2557) says 'the target is your home directory' even when the walk-up chose it; install.ts has TARGET_FROM_WALK_UP (604-607)"
    - path: "install/grugops.ts"
      issue: "IN-11: SEMVER (33) duplicates NPX_VERSION_SHAPE in install/npx-marker.ts (19)"
    - path: "install/packed-install.test.ts"
      issue: "IN-12: ten sequential npx steps with per-step limits under a 170_000 ms test timeout (59)"
  missing:
    - "WR-15 + IN-32: before the run check, step 2 says 'Tag only a commit on GitHub's main; the gates job fails any other, and the version is spent' and gives `git fetch origin main && git merge-base --is-ancestor \"$sha\" origin/main && echo \"on main\" || echo \"not on main\"`; the empty-output paragraph keeps only the wait case; release-workflow.test.ts pins the command and the sentence, and the WR-14 test is updated to match"
    - "IN-33: one sentence: if no run is listed a few minutes after the push, open the Actions tab for that push and find out why before tagging; a release run on a commit with no ci run cannot pass ci-passed; a test pins it"
    - "IN-03: concurrency group release-${{ github.ref_name }} (or documented one-at-a-time), with a release-workflow.test.ts assertion"
    - "IN-04: drop the publish checkout if publish uses nothing from it, else persist-credentials: false; persist-credentials: false on the gates checkout; test asserts every checkout sets it"
    - "IN-05: pin checkout, setup-node and download-artifact in the publish job to full commit SHAs with a version comment (SHAs read from the GitHub API, never invented; UNKNOWN - verify if unreadable)"
    - "IN-06: permissions: { contents: read } at the top of ci.yml; confirm the called packed-install.yml still gets what it needs"
    - "IN-07: NPX_RE accepts npx options (npx(?:\\.cmd)?(?:\\s+-\\S+)*\\s+grugops@...); the docs guard requires an exact version or the <version> placeholder after grugops@; planted-input tests for -y, --yes, @next, @3, @^3"
    - "IN-08: install/README.md (and INST-05 wording where it is stated) records that failure-message diagnostic paths may name the npm cache folder, as an accepted exception; no code change"
    - "IN-09: under npx, uninstall writes `${srcRel} in npm:grugops@<v>`"
    - "IN-10: uninstall tracks whether the target came from the walk-up and uses install's walk-up sentence"
    - "IN-11: export the SemVer shape from npx-marker.ts and import it in grugops.ts after the Node floor check; install/README.md names package.json as canonical (or says all version texts are equal), matching version-agreement.ts"
    - "IN-12: raise the packed-install test timeout to cover the step budget (e.g. 600_000)"
    - "46-REVIEW-DISPOSITION.md marks WR-15, IN-32, IN-33, IN-03 to IN-12 fixed with the plan and commits; compiled .js rebuilt and fresh; release-workflow, release-ci-gate, install-docs, version-agreement, uninstall and installer tests pass"
  debug_session: "none: diagnosis taken from 46-REVIEW.md (2026-12-01T09:55Z), the original review at commit 967ed8f2 for IN-01 to IN-12, and re-checked against the tree 2026-12-01 (release.yml 89-91, 99, 162, 207-222; uninstall.ts 2557, 2948; grugops.ts 33; npx-marker.ts 19; version-agreement.ts 55; install-docs.test.ts 58; packed-install.test.ts 59; install/README.md 8)"
  resolved_by: 46-26-PLAN.md
  resolved_at: 2026-12-01
  resolution_note: "Closed by plans 46-24, 46-25 and 46-26 (all carry gap_ids [G-46-17] and have SUMMARYs; commit claims 5/5, 6/6, 7/7 measured); 46-26 is the last of the three. Re-verification 2026-12-01T18:04Z lists G-46-17 under gaps_closed. IN-09 shipped in a different shape from the agreed one (UAT test 21)."
