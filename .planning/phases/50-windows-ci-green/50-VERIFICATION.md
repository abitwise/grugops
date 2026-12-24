---
phase: 50-windows-ci-green
verified: 2026-12-24T21:13:26Z
status: gaps_found
score: 16/18 must-haves verified
covered_files: [".github/workflows/ci.yml",".github/workflows/release.yml",".github/workflows/windows-probe.yml",".planning/phases/50-windows-ci-green/50-01-PLAN.md",".planning/phases/50-windows-ci-green/50-01-SUMMARY.md",".planning/phases/50-windows-ci-green/50-02-PLAN.md",".planning/phases/50-windows-ci-green/50-02-SUMMARY.md",".planning/phases/50-windows-ci-green/50-03-PLAN.md",".planning/phases/50-windows-ci-green/50-03-SUMMARY.md",".planning/phases/50-windows-ci-green/50-04-PLAN.md",".planning/phases/50-windows-ci-green/50-04-SUMMARY.md",".planning/phases/50-windows-ci-green/50-05-PLAN.md",".planning/phases/50-windows-ci-green/50-05-SUMMARY.md",".planning/phases/50-windows-ci-green/50-06-PLAN.md",".planning/phases/50-windows-ci-green/50-06-SUMMARY.md",".planning/phases/50-windows-ci-green/50-07-PLAN.md",".planning/phases/50-windows-ci-green/50-07-SUMMARY.md",".planning/phases/50-windows-ci-green/50-08-PLAN.md",".planning/phases/50-windows-ci-green/50-08-SUMMARY.md",".planning/phases/50-windows-ci-green/50-09-PLAN.md",".planning/phases/50-windows-ci-green/50-09-SUMMARY.md",".planning/phases/50-windows-ci-green/50-10-PLAN.md",".planning/phases/50-windows-ci-green/50-10-SUMMARY.md",".planning/phases/50-windows-ci-green/50-11-PLAN.md",".planning/phases/50-windows-ci-green/50-11-SUMMARY.md",".planning/phases/50-windows-ci-green/50-12-PLAN.md",".planning/phases/50-windows-ci-green/50-12-SUMMARY.md",".planning/phases/50-windows-ci-green/50-13-PLAN.md",".planning/phases/50-windows-ci-green/50-13-SUMMARY.md",".planning/phases/50-windows-ci-green/50-14-PLAN.md",".planning/phases/50-windows-ci-green/50-14-SUMMARY.md",".planning/phases/50-windows-ci-green/50-15-PLAN.md",".planning/phases/50-windows-ci-green/50-15-SUMMARY.md",".planning/phases/50-windows-ci-green/50-16-PLAN.md",".planning/phases/50-windows-ci-green/50-16-SUMMARY.md",".planning/phases/50-windows-ci-green/50-17-PLAN.md",".planning/phases/50-windows-ci-green/50-17-SUMMARY.md",".planning/phases/50-windows-ci-green/50-18-PLAN.md",".planning/phases/50-windows-ci-green/50-18-SUMMARY.md",".planning/phases/50-windows-ci-green/50-19-PLAN.md",".planning/phases/50-windows-ci-green/50-19-SUMMARY.md",".planning/phases/50-windows-ci-green/50-20-PLAN.md",".planning/phases/50-windows-ci-green/50-20-SUMMARY.md",".planning/phases/50-windows-ci-green/50-TRIAGE.md",".planning/phases/50-windows-ci-green/50-probe-report.mjs","CHANGELOG.md","CONTRIBUTING.md","docs/usage.md","hooks/admission-guard.test.ts","hooks/hook-entry.js","hooks/hook-entry.ts","install/agents-record.test.ts","install/canonical-path.test.ts","install/claude-version-doctor.test.ts","install/closing-claims.test.ts","install/host-entries.test.ts","install/install.js","install/install.test.ts","install/install.ts","install/installer-cross-version.test.ts","install/installer-kit-home.test.ts","install/installer-marker-retention.test.ts","install/installer-never-installed.test.ts","install/installer-paths.test-support.ts","install/installer-prune.test.ts","install/installer-special-files.test.ts","install/installer-write-set.test.ts","install/kit-plan-limits.test.ts","install/kit-route.test.ts","install/launcher.test.ts","install/ledger.test.ts","install/marker-binding.test.ts","install/message-references.test.ts","install/migrate-v3-context.test.ts","install/migrate-v3-hazards.test.ts","install/migrate-v3-rollback.test.ts","install/migrate-v3-states.test.ts","install/mode-census.test.ts","install/npx-mode.test.ts","install/opencode-permission.test.ts","install/packed-install.test.ts","install/path-spelling-census.test.ts","install/pre-v3-layout.test.ts","install/record-truth.test.ts","install/skills-doctor.test.ts","install/target-rules.test.ts","install/uninstall-removal.test.ts","install/uninstall.js","install/uninstall.ts","install/user-file.js","install/user-file.ts","scripts/adapters-freshness.test.ts","scripts/admission-server.test.ts","scripts/board-dashboard.js","scripts/board-dashboard.ts","scripts/board-read.test.ts","scripts/board-watch-live.test.ts","scripts/board-watch.test.ts","scripts/check-diff-disposition.test.ts","scripts/check-foundation-guards.test.ts","scripts/check-nul-bytes.test.ts","scripts/check-platform-shapes.test.ts","scripts/check-role-rules.test.ts","scripts/claim.test.ts","scripts/compactor.test.ts","scripts/context-io.js","scripts/context-io.test.ts","scripts/context-io.ts","scripts/frontmatter.test.ts","scripts/generate-role-adapters.test.ts","scripts/generate-runnable-embeds.js","scripts/generate-runnable-embeds.ts","scripts/kit-model.test.ts","scripts/nonblocking-reader-parity.test.ts","scripts/release-ci-gate.js","scripts/release-ci-gate.test.ts","scripts/release-ci-gate.ts","scripts/release-workflow.test.ts","scripts/runnable-ref/claim-read-sites.test.ts","scripts/runnable-ref/claim.js","scripts/runnable-ref/claim.test.ts","scripts/runnable-ref/claim.ts","scripts/runnable-ref/host-protection.test.ts","scripts/runnable-ref/note-read-sites.test.ts","scripts/runnable-ref/note.js","scripts/runnable-ref/note.test.ts","scripts/runnable-ref/note.ts","scripts/runnable-ref/read-sites.test.ts","scripts/runnable-ref/recover.js","scripts/runnable-ref/recover.test.ts","scripts/runnable-ref/recover.ts","scripts/runnable-ref/run-bounded.js","scripts/runnable-ref/run-bounded.test.ts","scripts/runnable-ref/run-bounded.ts","scripts/runnable-ref/runnable-exit-contract.test.ts","scripts/runnable-ref/state-check.js","scripts/runnable-ref/state-check.test.ts","scripts/runnable-ref/state-check.ts","scripts/runnable-ref/state-roll.js","scripts/runnable-ref/state-roll.test.ts","scripts/runnable-ref/state-roll.ts","scripts/runnable-ref/trace-render.js","scripts/runnable-ref/trace-render.test.ts","scripts/runnable-ref/trace-render.ts","scripts/runnable-ref/upstream-fixture.test-support.ts","scripts/runnable-ref/upstream.js","scripts/runnable-ref/upstream.test.ts","scripts/runnable-ref/upstream.ts","scripts/skill-twins-freshness.test.ts","scripts/skills-kit-text.test.ts","scripts/trace-freshness.test.ts","scripts/upstream-git.js","scripts/upstream-git.test.ts","scripts/upstream-git.ts","scripts/upstream-model.test.ts","scripts/validate-read-sites.test.ts","scripts/validate.test.ts"]
covered_digest: "v4:sha256:b108637c3b8798e33d84dde0394d9f3e603d7213b016401221572e0eb92124ff"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 13/15
  gaps_closed:
    - "Every Windows case that does not run its assertions is skipped with a recorded reason (the two chmod-000 cases, W50-T262 and W50-T263)"
  gaps_remaining: []
  regressions: []
gaps:
  - truth: "Every failure of the windows-latest test leg is fixed or skipped for a recorded reason, so the leg stays green (phase goal)"
    status: failed
    reason: "ci run 51609233501 (head 2c015249), test (windows-latest) job 159517049332, failed `READ-1 on note.js: the dial holds with no fault > CONTROL: with HOME naming a regular file the dial holds, as it does today`. note.js refused because it took a sibling temporary folder for an ancestor of the home directory. The failure is neither fixed nor skipped. It has no W50 id, triage row or ledger row, and no named human has decided it (D-06, D-07). It is recorded, so it is not hidden."
    artifacts:
      - path: "scripts/context-io.ts"
        issue: "Lines 5665-5668: directoryIdentity builds dev:ino from statSync without { bigint: true }. A Windows file id can exceed 2^53, so two folders can get one identity. The cause is inferred, not measured on Windows. install/user-file.ts:570-602 already uses bigint for this reason."
      - path: "scripts/runnable-ref/note.ts"
        issue: "Lines 2372-2375: the embedded copy of directoryIdentity, shipped as note.js. scripts/context-io.js:4994 is the built form of the first copy."
    missing:
      - "Compare directory identities with bigint stat values and rebuild the committed .js and embeds, or show by measurement on windows-latest that the cause is another one and fix that"
      - "A case that fails on the plain-number form, so the fix cannot be undone unseen"
      - "Read the other non-bigint identity compares (scripts/runnable-ref/host-protection.ts:1597, install/user-file.ts:176 and 620, scripts/check-platform-shapes.ts:1399)"
      - "A W50 id with a 50-TRIAGE row, and a WINDOWS.md row written through the ledger tool"
      - "A ci push run on main with both test legs green"
coincidental_reliance_items:
  - truth: "test (windows-latest) passes on main"
    reason: undeclared-precondition
    harden: "The pass assumes that no two folders the identity walk compares share a rounded file id. Nothing guarantees that on Windows."
---

# Phase 50: Windows CI green Verification Report

**Phase Goal:** The `test (windows-latest)` job passes on `main` and stays green because it blocks, with every failure fixed or skipped for a recorded reason, never hidden
**Verified:** 2026-12-24T21:13:26Z
**Status:** gaps_found
**Re-verification:** Yes, after gap plans 50-17 to 50-20

## Goal Achievement

The gap of the last round is closed. In ci run 51636620020 (push on `main`, head bf85c80e, all 7 jobs success) both hidden passes are reported skipped on Windows and pass on Ubuntu. All five roadmap success criteria hold.

One goal clause does not hold. One observed Windows failure is neither fixed nor skipped, and the likely fault is still in shipped code.

### The intermittent red, judged

| Text | Met? | Reason |
|------|------|--------|
| WIN-01 as written | Yes | The leg passed on `main`. `note-read-sites.test.ts` failed in the 3.1.0 run and has a triage row (W50-T033) for that failure. The red is not a skip, so the skip clauses do not reach it. |
| Roadmap success criterion 1 | Yes | Same reading. |
| "never hidden" | Yes | deferred-items.md (Plan 50-20), 50-TRIAGE Decisions, 50-20-SUMMARY and STATE.md all name it. |
| "every failure fixed or skipped for a recorded reason" | No | It is a failure of the leg. It has a record, but no fix and no skip. |
| "stays green" | No | The release gate blocks on this leg (that half holds), but the leg has gone red once on unchanged code and can do so again. |

Three further points decide it as a gap and not a note:

1. **The phase's own rules.** D-06 says to fix the product when it is wrong on Windows. D-07 says the leg is never made green over a product bug without a named human's decision. There is no such decision. The closing run is green over it by timing.
2. **Consistency.** The phase treated the single DEBOUNCE red of run 51183474051 as a failure to fix (W50-T261), not as noise.
3. **What the product did.** I read the job log. The working directory `...\Temp\grugops-note-read-run-PUm9cH` was reported as above the home directory `...\Temp\grugops-note-read-empty-urUHxm\a-file`. That is false. In `isAboveHome` only an equal path or an equal `dev:ino` can answer so, and the paths differ. In this run the kit refused, which is the safe side. By the same code, a false match higher in the walk would end the search early and could apply the kit's lean settings to a governed repository.

I showed only that two adjacent 64-bit ids above 2^53 become the same plain number. That this happened on the runner is `UNKNOWN - verify`.

A skip is not an open route: D-06 says a skip never covers a product bug. A named human can still defer it, by an override:

```yaml
overrides:
  - must_have: "Every failure of the windows-latest test leg is fixed or skipped for a recorded reason, so the leg stays green (phase goal)"
    reason: "{why the phase may close with this red open, and the backlog item that owns it}"
    accepted_by: "{name}"
    accepted_at: "{ISO timestamp}"
```

No later roadmap phase (51 to 53) covers it, and no pending todo names it.

### Observable Truths

| #   | Truth | Status | Evidence |
|-----|-------|--------|----------|
| 1 | SC1a: `test (windows-latest)` passes on `main`; every file that failed in the 3.1.0 run has a triage entry | VERIFIED (coincidental-reliance) | Run 51636620020: Windows 15851 passed, 0 failed, 836 skipped; Ubuntu 16681, 0, 6. The baseline verify passes (268 rows, 48 files). Of the 1143 baseline names of both runs, 1094 pass, 47 are skipped, 0 fail, 2 were renamed. |
| 2 | SC1b: no bulk skips; every skip has a recorded reason; no case counted passed without running | VERIFIED | Was FAILED. Both gap cases use `ctx.skip` (W50-T262, W50-T263) and keep their assertions; skipped on Windows, passed on Ubuntu. 830 Windows-only skips, each with a by-name line; 97 Windows-only printed rows, 0 without an id. See the note below. |
| 3 | SC2 (WIN-02): a red Windows leg fails the CI run | VERIFIED | `continue-on-error` is on the report upload only. Red Windows legs made their runs conclude `failure` (51609233501). |
| 4 | SC3 (WIN-03): the run-bounded tests and the tree kill pass on `windows-latest` | VERIFIED | The time-limit, grandchild and last-line cases passed by name. |
| 5 | SC4 (WIN-04): the graft case runs unskipped, passes on Windows, recorded against 45-UAT test 5 | VERIFIED | `it(` with no condition at `scripts/upstream-git.test.ts:356`; passed in the closing report. |
| 6 | SC5 (WIN-05): the ledger matches the green run, reconciled through the tool | VERIFIED | open 231, waived 31, fixed 77, total 339; the table equals the JSON block. |
| 7 | The release gate requires both legs, with matching wait and timeout | VERIFIED | `REQUIRED_CI_JOBS` holds both names; wait 250, job limit 270; the gate script is unchanged since the last round. |
| 8 | Windows product fixes C1, C2, C4 and the hermetic home C3 | VERIFIED | Regression check: 0 failures on both legs. |
| 9 | Each leg uploads a JSON report; the probe is dispatch-only and read-only | VERIFIED | Both reports downloaded; `windows-probe.yml` has `workflow_dispatch`, `contents: read`, no persisted credentials. |
| 10 | The by-name, log and census guards exist and pass, with the two new census rules | VERIFIED | Census case passed by name on both legs; the three readers exit 0 on a fresh download. |
| 11 | Printed partial arms keep running their other half and carry an id | VERIFIED | Six pinned tags, unchanged. A named human still has to accept them. |
| 12 | 50-18: `process tree killed` only when known on the route used; exit codes unchanged | VERIFIED | 14 staged cases, passed on the legs that run them; 5 Windows-route cases passed on windows-latest. The route's recorded `setsid` limit remains (WR-06). |
| 13 | 50-19: installer copy with a non-English temporary folder; job limit 240; upload cannot fail a leg; probe refusals | VERIFIED | Filter at `install.ts:6210`; the case failed without the fix (probe 51625829022) and passes now; three refusal dispatches concluded `failure`. |
| 14 | 50-20: evidence only, row 274 corrected, review record updated, closing marks open | VERIFIED | Row 339 added; WIN-01 unticked, T-50-36 open, `threats_open: 1`, `nyquist_compliant: false`. |
| 15 | No `win/50-*` branch on origin; package, lockfile and roles unchanged | VERIFIED | `git ls-remote --heads origin` lists only `main`; the diff over those paths is empty. |
| 16 | The closing run is on `main` at the head that holds plans 50-17 to 50-19 | VERIFIED | `origin/main` is bf85c80e; commits after it touch only `.planning/`. Who pushed cannot be read from the repository. |
| 17 | 50-13 backstop: vitest ran as the only process; the census does not depend on run order | UNCERTAIN (`insufficient_spec`) | No held-out test or observation shows the process clause. |
| 18 | Every failure of the leg is fixed or skipped for a recorded reason, so it stays green | FAILED | See above. |

**Score:** 16/18 truths verified (0 present, behavior-unverified)

**Note to truth 2.** `scripts/context-io.test.ts:19057`, "the skip count is printed", passes on Windows with no assertion, because its only `expect` is inside a darwin/linux condition. It prints its count (0 in this run), which is what its title says, and it tests no product behaviour. I count it as information, not as a hidden pass. The census does not see this shape and its LIMITS list does not name it.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/check-foundation-guards.test.ts`, `scripts/kit-model.test.ts` | reported skip where chmod 000 has no effect | VERIFIED | mode restored in `finally` |
| `scripts/check-platform-shapes.test.ts` | census with four rules | VERIFIED | passes on both legs |
| `scripts/runnable-ref/run-bounded.ts` / `.js` | one function words the stop | VERIFIED | `treeAfterStop` |
| `install/install.ts` / `.js` | filter on the render copy | VERIFIED | |
| `.github/workflows/ci.yml`, `windows-probe.yml` | limit, upload, refusals | VERIFIED | |
| `50-TRIAGE.md`, `.planning/WINDOWS.md` | records of the closing run | VERIFIED | |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `ci.yml` test matrix | `release-ci-gate` | job names | WIRED | run from `release.yml` `ci-passed` |
| skip sites | 50-TRIAGE | W50 ids | WIRED | no Windows-only skip without a line |
| closing run | TRIAGE, SECURITY, VALIDATION, ledger | run id | WIRED | |

Step 4b (data-flow) does not apply: no rendered data.

### Behavioral Spot-Checks

I ran no vitest locally: other projects' vitest processes were running on this machine, and CI ran the same code on both legs. The checks read a fresh download of run 51636620020 (report sha256 equal to the executor's copies).

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Every Windows-only skip is named | `50-probe-report.mjs --skipped-not-in ... --triage` | 830, exit 0 | PASS |
| No Windows-only printed skip lacks an id | `--log ... --log-not-in ... --triage` | 100 rows, 97 Windows-only, 0 without an id | PASS |
| Census, WIN-03, WR-01, WR-02 and graft cases on Windows | `--require-pass` | exit 0 | PASS |
| Gap cases and census on Ubuntu | `--require-pass` | exit 0 | PASS |
| Baseline triage | `50-derive-baseline.mjs --verify-triage` | 268 rows, 48 files | PASS |
| Ledger table equals its JSON block | `parseLedger` and `renderTable` | true | PASS |
| Stop of a command with a `setsid` child, no scope | `run-bounded.js --time 1`, empty PATH | `process tree killed`, the child still ran (I then killed it) | FAIL (WR-06) |

### Probe Execution

Not applicable: the phase declares no `scripts/*/tests/probe-*.sh`. I started no workflow.

### Requirements Coverage

All five ids appear in plan frontmatter, and REQUIREMENTS.md maps only these to Phase 50. No orphans.

| Requirement | Source plans | Status | Evidence |
|-------------|--------------|--------|----------|
| WIN-01 | 01-10, 12-20 | SATISFIED by its text | Truths 1 and 2. Do not tick it while the phase has a gap: plan 50-20 allows the closing marks only on `passed`. |
| WIN-02 | 11, 12, 16, 19, 20 | SATISFIED | truths 3, 7, 13 |
| WIN-03 | 03, 12, 14, 16, 18, 20 | SATISFIED | truth 4 |
| WIN-04 | 02, 09, 12 | SATISFIED | truth 5 |
| WIN-05 | 12, 16, 20 | SATISFIED | truth 6. The intermittent red has no ledger row. |

### Prohibitions

Judgment-tier verdicts are non-authoritative: `unverified-prohibition, human review recommended`.

| Prohibition | Tier | Verdict |
|-------------|------|---------|
| Release gate is not weakened (50-11) | test | Enforced: `release-ci-gate.test.ts` in the green run |
| No pass hidden another way, no blanket census exemption (50-17) | judgment | Holds in what I read |
| run-bounded exit codes, line starts and kill targets unchanged (50-18) | judgment | Existing cases pass unedited |
| `continue-on-error` on no test step; no fault claimed that the probe did not show (50-19) | judgment | Holds |
| No closing mark before the verifier; no human acceptance without a typed name (50-20) | judgment | Holds |
| Executor never pushes `main` | judgment | Not readable from the repository |

### Code Review Findings Against the Requirements

No finding breaks a requirement or a roadmap criterion.

| Finding | Judgment |
|---------|----------|
| WR-06 | Warning. Reproduced. WIN-03 and truth 12 hold under the route's recorded limit. But `CHANGELOG.md:57-61` says the line appears only when the tree is known to be killed, which is false for a `setsid` child. Correct the words before release 3.2.0. |
| WR-07 | Warning. Test code can signal a reused pid. A flake risk for "stays green"; no failure from it was observed. |
| WR-08 | Warning. `CHANGELOG.md:73-76`, the run-bounded header and docs/usage.md state as fact an outside-stop behaviour that is unmeasured and doubted by the phase's own evidence. It should read `UNKNOWN - verify`. |
| IN-04 | Info. The 2 s bound took 113 ms on Windows in the closing run. |
| IN-03, IN-06 to IN-09 | Info. No must-have depends on them. IN-09 and the note to truth 2 are two shapes the census LIMITS list omits. |
| IN-02, IN-05 | Info, still open and not judged by the new review. |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `scripts/context-io.ts`, `scripts/runnable-ref/note.ts` | 5668, 2375 | file id compared as a plain number | Blocker (truth 18) | intermittent Windows red; possible wrong governance answer |
| `scripts/runnable-ref/run-bounded.ts` | 930-938 | words wider than what the group route checks | Warning | WR-06 |
| `scripts/runnable-ref/run-bounded.test.ts` | 38-45, 577-592 | SIGKILL to pids already gone | Warning | WR-07 |

No `TBD`, `FIXME` or `XXX` line was added outside `.planning/` since the phase start.

### Advisory (New Scope, Unevidenced)

None. The one blocker is a failed goal truth with a named failing test run.

### Human Verification Required

None of these has an acceptance with a typed name on record.

#### 1. The six `skip-census` tags

**Test:** Read `install/installer-prune.test.ts:494`, `install/ledger.test.ts:646` and `:760`, `scripts/frontmatter.test.ts:11233`, `scripts/runnable-ref/state-check.test.ts:996` and `:1015`.
**Expected:** Accept that none hides a whole case.
**Why human:** The plans reserve this acceptance for a named human.

#### 2. The waive of ledger row 321

**Test:** Read the reason on row 321 (W50-T246).
**Expected:** Accept the waive, or reopen.
**Why human:** Accepting a coverage gap is a risk decision.

#### 3. Who pushed `main`

**Test:** Confirm that you pushed `main` for the closing run.
**Expected:** Yes. No setting needs a change.
**Why human:** The repository does not show who pushed.

#### 4. The plan 50-12 read-through

**Test:** Read the plan 50-03 outside-stop decision and its wording (with WR-08 in mind), the 45-UAT test 5 record, the ledger rows left open, and the release gate's wait and timeout.
**Expected:** Confirm each, or name what to change. The outside-stop decision rests on a behaviour that is now doubtful.
**Why human:** Plan 50-12 asks a named human for this. The previous report did not list it.

#### 5. Backstop truth of plan 50-13 (record only)

**Test:** Confirm that no second vitest process ran during the phase's verifies.
**Expected:** Record only; no setting or code change.
**Why human:** Process history cannot be read after the fact (`insufficient_spec`).

### Gaps Summary

One gap. A Windows run of this phase went red on a case that passed in the other eight full Windows legs read since 53c338c1. The message shows the shipped identity check calling two different folders one. The likely cause is a small one with a known fix already used elsewhere in the repository. Fix it and read one more `main` run, or have a named human accept the deferral by override.

## Ledger and History Notes

### Verification history

| Round | Verified | Status | Score | What it found |
|-------|----------|--------|-------|---------------|
| 1 | 2026-12-23 | gaps_found | 13/15 | Two chmod-000 cases counted passed on Windows without asserting (run 51307278980) |
| 2 | 2026-12-24 | gaps_found | 16/18 | Round 1 gap closed (plan 50-17, run 51636620020). New: the intermittent red of run 51609233501 |

The next gap round would be round 3 of at most 4.

### Ledger notes

- Row 274 now says it was marked fixed too early; row 339 records that. Rows 115, 163, 237, 253, 315, 318 and 322 stay open with recorded reasons.
- One green run does not prove an intermittent fault gone (rows 274 and 339).
- AR-50-01 and AR-50-02 in 50-SECURITY have no named acceptance on record. No must-have depends on it.

### Other reds on the scratch branch

Runs 51623456037 (four run-bounded cases that failed on their premise, fixed by f959353b) and 51625830619 (the installer case run without its fix, on purpose) also had red Windows legs. Both are explained.

### Not verified

- The cause of the intermittent red on Windows.
- That a hung leg is ended after 240 minutes.
- The group route on macOS, and what an outside stop does on Windows.
- Vacuous passes inside helpers or in loops whose every item is skipped. My scan read test bodies only.
- The full local suite was not run.

---

_Verified: 2026-12-24T21:13:26Z_
_Verifier: Claude (gsd-verifier)_
