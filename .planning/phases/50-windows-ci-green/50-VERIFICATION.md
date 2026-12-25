---
phase: 50-windows-ci-green
verified: 2026-12-25T12:42:49Z
status: human_needed
score: 21/22 must-haves verified
covered_files: [".github/workflows/ci.yml",".github/workflows/release.yml",".github/workflows/windows-probe.yml",".planning/phases/50-windows-ci-green/50-01-PLAN.md",".planning/phases/50-windows-ci-green/50-01-SUMMARY.md",".planning/phases/50-windows-ci-green/50-02-PLAN.md",".planning/phases/50-windows-ci-green/50-02-SUMMARY.md",".planning/phases/50-windows-ci-green/50-03-PLAN.md",".planning/phases/50-windows-ci-green/50-03-SUMMARY.md",".planning/phases/50-windows-ci-green/50-04-PLAN.md",".planning/phases/50-windows-ci-green/50-04-SUMMARY.md",".planning/phases/50-windows-ci-green/50-05-PLAN.md",".planning/phases/50-windows-ci-green/50-05-SUMMARY.md",".planning/phases/50-windows-ci-green/50-06-PLAN.md",".planning/phases/50-windows-ci-green/50-06-SUMMARY.md",".planning/phases/50-windows-ci-green/50-07-PLAN.md",".planning/phases/50-windows-ci-green/50-07-SUMMARY.md",".planning/phases/50-windows-ci-green/50-08-PLAN.md",".planning/phases/50-windows-ci-green/50-08-SUMMARY.md",".planning/phases/50-windows-ci-green/50-09-PLAN.md",".planning/phases/50-windows-ci-green/50-09-SUMMARY.md",".planning/phases/50-windows-ci-green/50-10-PLAN.md",".planning/phases/50-windows-ci-green/50-10-SUMMARY.md",".planning/phases/50-windows-ci-green/50-11-PLAN.md",".planning/phases/50-windows-ci-green/50-11-SUMMARY.md",".planning/phases/50-windows-ci-green/50-12-PLAN.md",".planning/phases/50-windows-ci-green/50-12-SUMMARY.md",".planning/phases/50-windows-ci-green/50-13-PLAN.md",".planning/phases/50-windows-ci-green/50-13-SUMMARY.md",".planning/phases/50-windows-ci-green/50-14-PLAN.md",".planning/phases/50-windows-ci-green/50-14-SUMMARY.md",".planning/phases/50-windows-ci-green/50-15-PLAN.md",".planning/phases/50-windows-ci-green/50-15-SUMMARY.md",".planning/phases/50-windows-ci-green/50-16-PLAN.md",".planning/phases/50-windows-ci-green/50-16-SUMMARY.md",".planning/phases/50-windows-ci-green/50-17-PLAN.md",".planning/phases/50-windows-ci-green/50-17-SUMMARY.md",".planning/phases/50-windows-ci-green/50-18-PLAN.md",".planning/phases/50-windows-ci-green/50-18-SUMMARY.md",".planning/phases/50-windows-ci-green/50-19-PLAN.md",".planning/phases/50-windows-ci-green/50-19-SUMMARY.md",".planning/phases/50-windows-ci-green/50-20-PLAN.md",".planning/phases/50-windows-ci-green/50-20-SUMMARY.md",".planning/phases/50-windows-ci-green/50-21-PLAN.md",".planning/phases/50-windows-ci-green/50-21-SUMMARY.md",".planning/phases/50-windows-ci-green/50-22-PLAN.md",".planning/phases/50-windows-ci-green/50-22-SUMMARY.md",".planning/phases/50-windows-ci-green/50-23-PLAN.md",".planning/phases/50-windows-ci-green/50-23-SUMMARY.md",".planning/phases/50-windows-ci-green/50-24-PLAN.md",".planning/phases/50-windows-ci-green/50-24-SUMMARY.md",".planning/phases/50-windows-ci-green/50-TRIAGE.md",".planning/phases/50-windows-ci-green/50-probe-report.mjs","CHANGELOG.md","CONTRIBUTING.md","docs/usage.md","hooks/admission-guard.test.ts","hooks/hook-entry.js","hooks/hook-entry.ts","install/agents-record.test.ts","install/canonical-path.test.ts","install/claude-version-doctor.test.ts","install/closing-claims.test.ts","install/host-entries.test.ts","install/install.js","install/install.test.ts","install/install.ts","install/installer-cross-version.test.ts","install/installer-kit-home.test.ts","install/installer-marker-retention.test.ts","install/installer-never-installed.test.ts","install/installer-paths.test-support.ts","install/installer-prune.test.ts","install/installer-special-files.test.ts","install/installer-write-set.test.ts","install/kit-plan-limits.test.ts","install/kit-route.test.ts","install/launcher.test.ts","install/ledger.test.ts","install/marker-binding.test.ts","install/message-references.test.ts","install/migrate-v3-context.test.ts","install/migrate-v3-hazards.test.ts","install/migrate-v3-rollback.test.ts","install/migrate-v3-states.test.ts","install/mode-census.test.ts","install/npx-mode.test.ts","install/opencode-permission.test.ts","install/packed-install.test.ts","install/path-spelling-census.test.ts","install/pre-v3-layout.test.ts","install/record-truth.test.ts","install/skills-doctor.test.ts","install/target-rules.test.ts","install/uninstall-removal.test.ts","install/uninstall.js","install/uninstall.ts","install/user-file.js","install/user-file.ts","scripts/adapters-freshness.test.ts","scripts/admission-server.test.ts","scripts/board-dashboard.js","scripts/board-dashboard.ts","scripts/board-read.test.ts","scripts/board-watch-live.test.ts","scripts/board-watch.test.ts","scripts/check-diff-disposition.test.ts","scripts/check-foundation-guards.test.ts","scripts/check-nul-bytes.test.ts","scripts/check-platform-shapes.js","scripts/check-platform-shapes.test.ts","scripts/check-platform-shapes.ts","scripts/check-role-rules.test.ts","scripts/claim.test.ts","scripts/compactor.test.ts","scripts/context-io.js","scripts/context-io.test.ts","scripts/context-io.ts","scripts/frontmatter.test.ts","scripts/generate-role-adapters.test.ts","scripts/generate-runnable-embeds.js","scripts/generate-runnable-embeds.ts","scripts/kit-model.test.ts","scripts/nonblocking-reader-parity.test.ts","scripts/release-ci-gate.js","scripts/release-ci-gate.test.ts","scripts/release-ci-gate.ts","scripts/release-workflow.test.ts","scripts/runnable-ref/claim-read-sites.test.ts","scripts/runnable-ref/claim.js","scripts/runnable-ref/claim.test.ts","scripts/runnable-ref/claim.ts","scripts/runnable-ref/host-protection.js","scripts/runnable-ref/host-protection.test.ts","scripts/runnable-ref/host-protection.ts","scripts/runnable-ref/note-read-sites.test.ts","scripts/runnable-ref/note.js","scripts/runnable-ref/note.test.ts","scripts/runnable-ref/note.ts","scripts/runnable-ref/read-sites.test.ts","scripts/runnable-ref/recover.js","scripts/runnable-ref/recover.test.ts","scripts/runnable-ref/recover.ts","scripts/runnable-ref/run-bounded.js","scripts/runnable-ref/run-bounded.test.ts","scripts/runnable-ref/run-bounded.ts","scripts/runnable-ref/runnable-exit-contract.test.ts","scripts/runnable-ref/state-check.js","scripts/runnable-ref/state-check.test.ts","scripts/runnable-ref/state-check.ts","scripts/runnable-ref/state-roll.js","scripts/runnable-ref/state-roll.test.ts","scripts/runnable-ref/state-roll.ts","scripts/runnable-ref/trace-render.js","scripts/runnable-ref/trace-render.test.ts","scripts/runnable-ref/trace-render.ts","scripts/runnable-ref/upstream-fixture.test-support.ts","scripts/runnable-ref/upstream.js","scripts/runnable-ref/upstream.test.ts","scripts/runnable-ref/upstream.ts","scripts/skill-twins-freshness.test.ts","scripts/skills-kit-text.test.ts","scripts/trace-freshness.test.ts","scripts/upstream-git.js","scripts/upstream-git.test.ts","scripts/upstream-git.ts","scripts/upstream-model.test.ts","scripts/validate-read-sites.test.ts","scripts/validate.test.ts"]
covered_digest: "v4:sha256:04fd66bc80dfb609f293682d56ffc642ce6e6cb968b6e340aaf13a6e8bdc7aa8"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 16/18
  gaps_closed:
    - "Every failure of the windows-latest test leg is fixed or skipped for a recorded reason, so the leg stays green (phase goal): the intermittent red W50-T269"
  gaps_remaining: []
  regressions: []
decision_coverage:
  honored: 14
  total: 14
  not_honored: []
human_verification:
  - test: "Read the six skip-census tags: install/installer-prune.test.ts:494, install/ledger.test.ts:646 and :760, scripts/frontmatter.test.ts:11233, scripts/runnable-ref/state-check.test.ts:996 and :1015"
    expected: "Accept that none hides a whole case, or name the one that does"
    why_human: "The plans reserve this acceptance for a named human; no reply with a typed name is on record"
  - test: "Read the waive reason on WINDOWS.md row 321 (W50-T246)"
    expected: "Accept the waive, or reopen the row"
    why_human: "Accepting a coverage gap is a risk decision"
  - test: "Confirm that you pushed main (bf85c80e..3f24ee07) for the closing run 51760916536"
    expected: "Yes. No setting needs a change"
    why_human: "GitHub shows the account that pushed, not who typed the command"
  - test: "The plan 50-12 read-through: the plan 50-03 outside-stop decision and its wording, the 45-UAT test 5 record, the ledger rows left open, and the release gate's wait and timeout"
    expected: "Confirm each, or name what to change. The outside-stop decision was taken on a behaviour that was since measured to be different"
    why_human: "Plan 50-12 asks a named human for this"
  - test: "Backstop truth of plan 50-13 (record only): no second vitest process ran during the phase's verifies"
    expected: "Record only; no setting or code change"
    why_human: "Process history cannot be read after the fact (insufficient_spec)"
  - test: "Unverified prohibition, human review recommended (plan 50-23): decide on the sentence 'because Windows has no stop signal a program can catch' (review WR-10)"
    expected: "Have the clause corrected in CHANGELOG.md, docs/usage.md and the run-bounded.ts header before release 3.2.0, or accept it as written"
    why_human: "The verifier judges that the prohibition does not hold for this clause; a judgment-tier verdict is not authoritative"
  - test: "Decide on review WR-09: in a systemd scope run-bounded says 'process tree killed' while the command of a nested run-bounded still runs"
    expected: "Have the words or the recorded limits corrected before release 3.2.0, or accept the residual"
    why_human: "No roadmap criterion depends on it; taking or leaving the residual is a named human's choice"
  - test: "Unverified prohibitions, human review recommended: read the judgment-tier verdicts in the Prohibitions table"
    expected: "Confirm them, or name the one you dispute"
    why_human: "An LLM verdict on a judgment-tier prohibition is not authoritative"
---

# Phase 50: Windows CI green Verification Report

**Phase Goal:** The `test (windows-latest)` job passes on `main` and stays green because it blocks, with every failure fixed or skipped for a recorded reason, never hidden
**Verified:** 2026-12-25T12:42:49Z
**Status:** human_needed
**Re-verification:** Yes, after gap plans 50-21 to 50-24

## Goal Achievement

The one gap of the last round is closed, and the phase goal holds in the codebase. No must-have failed. What is left needs a named human.

### The closed gap

The intermittent red of run 51609233501 was a product fault: folder ids were compared as plain numbers. I checked the fix at four points.

1. **Code.** `directoryIdentity` in `scripts/context-io.ts`, its copy in `note.ts` and both built files read the stat with `bigint`.
2. **Old and new program, run by me** with two staged ids that round to one number. The `note.js` of e6a4cf06 exits 2 with the false above-home refusal (sibling layout). In the climb layout it exits 0 and notes a finding that the repository's own settings refuse. HEAD exits 1 with the dial's refusal in both.
3. **Windows.** The log of probe 51684283503 shows 1308 pairs of real folders whose ids round to one number, exit 2 before the fix and exit 1 after.
4. **Closing run 51760916536** (push on `main`, 3f24ee07, first attempt, all 7 jobs success). The old red case and the staged `W50-T269` cases passed on both legs.

That rounding caused run 51609233501 itself stays inferred, because that run printed no ids. The message in its log fits it, and the records say "inferred".

The two red scratch runs since the last report (51688895940, 51684284963) failed on both legs, on census and file-count cases that the scratch state broke. Neither is an unfixed Windows failure.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1a: `test (windows-latest)` passes on `main`; every file that failed in the 3.1.0 run has a triage entry | VERIFIED | Run 51760916536: Windows 15863 passed, 0 failed, 837 skipped; Ubuntu 16694, 0, 6. Triage check: 270 rows, 48 union files |
| 2 | SC1b: no bulk skips; every skip has a recorded reason; no case counted passed without running | VERIFIED | 831 Windows-only skips, each with a by-name line; 97 Windows-only printed rows, 0 without an id; census passed on both legs. See the note below |
| 3 | SC2 (WIN-02): a red Windows leg fails the CI run | VERIFIED | `continue-on-error` is on the report upload only |
| 4 | SC3 (WIN-03): the run-bounded tests and the tree kill pass on `windows-latest` | VERIFIED | Time-limit, grandchild and last-line cases passed by name |
| 5 | SC4 (WIN-04): the graft case runs unskipped, passes on Windows, recorded against 45-UAT test 5 | VERIFIED | Passed by name in the closing report; 45-UAT test 5 cites the earlier main run 51058299991 |
| 6 | SC5 (WIN-05): the ledger matches the green run, reconciled through the tool | VERIFIED | open 231, waived 31, fixed 78, total 340; table equals JSON block; the diff against the backup is row 340, the counts and the date |
| 7 | The release gate requires both legs, with matching wait and timeout | VERIFIED | `REQUIRED_CI_JOBS` holds both; `ci-passed` timeout 270 |
| 8 | Windows product fixes C1 to C4 | VERIFIED | Regression check: 0 failures on both legs |
| 9 | Each leg uploads a JSON report; the probe stays | VERIFIED | Both reports downloaded again; sha256 equal to the executor's copies |
| 10 | The by-name, log and census guards exist and pass | VERIFIED | I ran the reader on a fresh download: every check exit 0 |
| 11 | Printed partial arms keep running their other half | VERIFIED | The same six tags, unchanged. Their acceptance is human item 1 |
| 12 | 50-18 and 50-23: run-bounded words a stop by what was checked on its route | VERIFIED (warning WR-09) | Holds as the plans define each route. WR-02 and WR-06 cases passed. In a scope, a nested run escapes the check |
| 13 | 50-19: installer copy with a non-English temporary folder; job limit 240; upload cannot fail a leg | VERIFIED | Regression check: the case passed on both legs; `ci.yml` unchanged |
| 14 | 50-20: evidence only, row 274 corrected | VERIFIED | Row 339 and the reconciliation entry stand |
| 15 | No `win/50-*` branch on origin; package, lockfile and roles unchanged | VERIFIED | `git ls-remote` lists only `main`; the diff over those paths is empty |
| 16 | The closing run is on `main` at a head that holds plans 50-21 to 50-23 | VERIFIED | `origin/main` is 3f24ee07; later commits change `.planning/` only |
| 17 | 50-13 backstop: vitest ran as the only process | UNCERTAIN (`insufficient_spec`) | No held-out test or observation shows the process clause |
| 18 | Every failure of the leg is fixed or skipped for a recorded reason, so it stays green | VERIFIED | The last open failure is fixed (above); no other Windows red is on record without a fix or a skip |
| 19 | 50-21: folders whose ids round to one number stay two folders, and the old form is red | VERIFIED | Reproduced by me; staged cases passed on both legs; hook manifest fresh |
| 20 | 50-22: the other readers compare exact ids | VERIFIED | `readUserFile`, `readConfigText`, `measureDirectoryIdentity` use `bigint`; the three swapped-file cases passed; my grep found no other product read of `ino` |
| 21 | 50-23: the test cleanup signals only what it still tracks; the outside stop is measured and written down | VERIFIED | WR-07 and WR-08 cases passed on both legs. One clause of the text is wrong (WR-10, human item 6); a narrow pid-reuse window remains (IN-11) |
| 22 | 50-24: evidence only; ledger row closed after the run; closing marks open | VERIFIED | Row 340 resolved 12:29Z, run ended 12:26Z; WIN-01 unticked, T-50-36 open, `nyquist_compliant: false` |

**Score:** 21/22 truths verified (0 present, behavior-unverified)

**Note to truth 2.** `scripts/context-io.test.ts:19057`, "the skip count is printed", still passes on Windows with no assertion. It prints a count and tests no product behaviour. I count it as information. The census LIMITS list does not name this shape or the one of IN-09.

### Required Artifacts

`verify.artifacts` on plans 50-21 to 50-24: 23 of 23 passed.

| Artifact | Expected | Status |
|----------|----------|--------|
| `scripts/context-io.ts` / `.js`, `scripts/runnable-ref/note.ts` / `.js` | exact folder ids | VERIFIED |
| `install/user-file.ts`, `host-protection.ts`, `check-platform-shapes.ts` | exact file ids | VERIFIED |
| `scripts/runnable-ref/run-bounded.ts` / `.js` | words by route | VERIFIED (WR-09, WR-10) |
| `50-TRIAGE.md`, `50-SECURITY.md`, `50-VALIDATION.md`, `50-REVIEW-DISPOSITION.md`, `.planning/WINDOWS.md` | records of the closing run | VERIFIED |

### Key Link Verification

`verify.key-links` on plans 50-21 to 50-24: 12 of 12 verified. `npm run freshness:runnable-embeds` and `freshness:hook-manifest` pass at HEAD. The `ci.yml` job names still match the release gate.

Data-flow trace (Level 4) does not apply: no rendered data.

### Behavioral Spot-Checks

I ran no vitest. The checks read a fresh download of run 51760916536.

| Behavior | How | Result | Status |
|----------|-----|--------|--------|
| Every Windows-only skip is named | `50-probe-report.mjs --skipped-not-in --triage` | 831, exit 0 | PASS |
| No Windows-only printed skip lacks an id | `--log --log-not-in --triage` | 100 rows, 97 Windows-only, 0 without an id | PASS |
| W50-T269, swapped-file, outside-stop and census cases, both legs | `--require-pass` | exit 0 | PASS |
| WIN-03 and graft cases on Windows; setsid case on Ubuntu | `--require-pass` | exit 0 | PASS |
| Baseline triage | `50-derive-baseline.mjs --verify-triage` | 270 rows, 48 files | PASS |
| Old and new `note.js` with staged ids | direct `node` runs in the scratch folder | as above | PASS |
| NUL-byte gate on HEAD, which adds `.planning/` commits after the CI run | `check-nul-bytes.js` | ALL CHECKS PASSED | PASS |
| Nested run-bounded in a systemd scope | `--time 2 -- node run-bounded.js --time 7 -- sleep 6.4713` | `process tree killed`, exit 124, the sleep still ran in a second scope until it ended by itself | FAIL (WR-09) |

The freshness script compiles into the gitignored `.tmp-build/` folder; no tracked file changed.

### Probe Execution

Not applicable: the phase declares no `scripts/*/tests/probe-*.sh`. I started no workflow.

### Requirements Coverage

All five ids appear in plan frontmatter, and REQUIREMENTS.md maps only these to Phase 50. No orphans.

| Requirement | Source plans | Status | Evidence |
|-------------|--------------|--------|----------|
| WIN-01 | 01-10, 12-24 | SATISFIED | Truths 1, 2 and 18. Its tick and the stale "Pending" row text wait for a `passed` status |
| WIN-02 | 11, 12, 16, 19, 20, 24 | SATISFIED | Truths 3, 7, 13 |
| WIN-03 | 03, 12, 14, 16, 18, 20, 23, 24 | SATISFIED | Truth 4 |
| WIN-04 | 02, 09, 12, 24 | SATISFIED | Truth 5 |
| WIN-05 | 12, 16, 20, 21, 24 | SATISFIED | Truth 6 |

### Prohibitions

Verdicts are non-authoritative: `unverified-prohibition, human review recommended`.

| Prohibition | Tier | Verdict |
|-------------|------|---------|
| Release gate is not weakened (50-11) | test | Enforced: `release-ci-gate.test.ts` in the green run |
| No pass hidden another way, no blanket census exemption (50-17) | judgment | Holds in what was read in round 2 |
| run-bounded exit codes, line starts and kill targets unchanged (50-18, 50-23) | judgment | Holds: the diff changes no kill, spawn or exit call |
| `continue-on-error` on no test step; no fault claimed that a probe did not show (50-19) | judgment | Holds |
| No closing mark before the verifier; no human acceptance without a typed name (50-20, 50-24) | judgment | Holds |
| The red case is not skipped, retried or loosened; rounding is not written as measured for the old run; the scratch test is not on `main` (50-21) | judgment | Holds |
| No new stat or open and no order change in `readUserFile`; `install.ts` unchanged (50-22) | judgment | Holds |
| The plan 50-03 decision is neither reversed nor restated as accepted (50-23) | judgment | Holds |
| No Windows behaviour in a shipped text that the probe did not show (50-23) | judgment | **Does not hold for one clause** (WR-10, below) |
| Executor never pushes `main` | judgment | Not readable from the repository |

### Code Review Findings Against the Requirements

No finding breaks a requirement or a roadmap criterion. All twelve rows of this round are `open` in 50-REVIEW-DISPOSITION.md. No later phase names any of them.

| Finding | Judgment |
|---------|----------|
| WR-09 | Warning, reproduced. Linux only. `CHANGELOG.md` names two kinds of process that can outlive a stop, and this is a third. Human item 7 |
| WR-10 | Warning, confirmed against the Node v22 `process.md` "Signal events": SIGINT from the terminal works on all platforms, and Windows generates SIGHUP when the console closes and SIGBREAK on Ctrl+Break. run-bounded listens for SIGINT and SIGHUP on every system (`run-bounded.ts:1166`). The text is right for a stop sent by another program, which is what was measured. A live Ctrl-C run on Windows is `UNKNOWN - verify`. Human item 6 |
| IN-04 | Info. A two-second bound on a blocking Windows case; no failure seen in the closing run |
| IN-11 | Info. Two cases track a pid after the stop; a reused number in that window would be signalled |
| IN-02, IN-03, IN-05 to IN-10 | Info. No must-have depends on them |

### Anti-Patterns Found

No `TBD`, `FIXME` or `XXX` line was added outside `.planning/` since the phase start.

| File | Pattern | Severity | Impact |
|------|---------|----------|--------|
| `scripts/runnable-ref/run-bounded.ts`, `CHANGELOG.md` | words wider than the scope check | Warning | WR-09 |
| `CHANGELOG.md:86`, `docs/usage.md:38`, `run-bounded.ts:97` | wrong statement about Windows signals | Warning | WR-10 |

### Test Quality

Every requirement is shown by cases that ran in the closing run. The one staged layer is the file ids, which a preload sets on a real stat; the measurement on windows-latest shows that such ids occur. No circular expected value was seen in the round 3 cases.

### Decision Coverage

All trackable CONTEXT.md decisions are honored by shipped artifacts (14 of 14).

### Advisory (New Scope, Unevidenced)

None. No new-scope finding is a blocker.

### Human Verification Required

The five items of the last report, one by one:

| Item | Still open? |
|------|-------------|
| 1. The six `skip-census` tags | Open. The same six lines; the reply "accept" of 2026-12-24 had no typed name |
| 2. The waive of ledger row 321 | Open, for the same reason |
| 3. Who pushed `main` | Open as a record, now about the new run. The run it asked about is superseded. 50-24-SUMMARY says the push reply confirms the push; GitHub shows the repository owner's account as the actor |
| 4. The plan 50-12 read-through | Open. The behaviour behind the plan 50-03 decision is now measured: the command ends, what it started can keep running |
| 5. Backstop truth of plan 50-13 | Open (record only) |

Three items are new: 6 (WR-10), 7 (WR-09) and 8 (the judgment-tier prohibitions). Each item's test and expected result are in the frontmatter.

### Gaps Summary

No gap. Status is `human_needed`, so this is no reason for a fourth gap round. The closing marks (WIN-01, T-50-36, `nyquist_compliant`) are not due while the status is `human_needed`: the items go through `/gsd-verify-work` first. WR-09 and WR-10 are small text or wording fixes that can be made outside a gap round, before release 3.2.0.

## Ledger and History Notes

### Verification history

| Round | Verified | Status | Score | What it found |
|-------|----------|--------|-------|---------------|
| 1 | 2026-12-23 | gaps_found | 13/15 | Two chmod-000 cases counted passed on Windows without asserting |
| 2 | 2026-12-24 | gaps_found | 16/18 | Round 1 closed. The intermittent red of run 51609233501 |
| 3 | 2026-12-25 | human_needed | 21/22 | Round 2 closed (plans 50-21 to 50-24) |

### Notes

- One green run does not prove an intermittent fault gone. The evidence for W50-T269 is the staged cases and the measurement.
- The closing Windows job took about 195 minutes of its 240-minute limit. Later phases add tests; watch this margin.
- AR-50-01 and AR-50-02 in 50-SECURITY have no named acceptance on record. No must-have depends on it.

### Not verified

- That rounding caused run 51609233501.
- That a hung leg is ended after 240 minutes.
- The group route of run-bounded on macOS, and Ctrl-C or console close on Windows.
- Vacuous passes inside helpers or in loops whose every item is skipped.
- Who typed the push, and whether any vitest process ran beside another.
- No local vitest run; the CI reports of the same code stand in for it.

---

_Verified: 2026-12-25T12:42:49Z_
_Verifier: Claude (gsd-verifier)_
