---
phase: 50-windows-ci-green
verified: 2026-12-23T13:27:27Z
status: gaps_found
score: 13/15 must-haves verified
covered_files: [".github/workflows/ci.yml",".github/workflows/release.yml",".github/workflows/windows-probe.yml",".planning/phases/50-windows-ci-green/50-01-PLAN.md",".planning/phases/50-windows-ci-green/50-01-SUMMARY.md",".planning/phases/50-windows-ci-green/50-02-PLAN.md",".planning/phases/50-windows-ci-green/50-02-SUMMARY.md",".planning/phases/50-windows-ci-green/50-03-PLAN.md",".planning/phases/50-windows-ci-green/50-03-SUMMARY.md",".planning/phases/50-windows-ci-green/50-04-PLAN.md",".planning/phases/50-windows-ci-green/50-04-SUMMARY.md",".planning/phases/50-windows-ci-green/50-05-PLAN.md",".planning/phases/50-windows-ci-green/50-05-SUMMARY.md",".planning/phases/50-windows-ci-green/50-06-PLAN.md",".planning/phases/50-windows-ci-green/50-06-SUMMARY.md",".planning/phases/50-windows-ci-green/50-07-PLAN.md",".planning/phases/50-windows-ci-green/50-07-SUMMARY.md",".planning/phases/50-windows-ci-green/50-08-PLAN.md",".planning/phases/50-windows-ci-green/50-08-SUMMARY.md",".planning/phases/50-windows-ci-green/50-09-PLAN.md",".planning/phases/50-windows-ci-green/50-09-SUMMARY.md",".planning/phases/50-windows-ci-green/50-10-PLAN.md",".planning/phases/50-windows-ci-green/50-10-SUMMARY.md",".planning/phases/50-windows-ci-green/50-11-PLAN.md",".planning/phases/50-windows-ci-green/50-11-SUMMARY.md",".planning/phases/50-windows-ci-green/50-12-PLAN.md",".planning/phases/50-windows-ci-green/50-12-SUMMARY.md",".planning/phases/50-windows-ci-green/50-13-PLAN.md",".planning/phases/50-windows-ci-green/50-13-SUMMARY.md",".planning/phases/50-windows-ci-green/50-14-PLAN.md",".planning/phases/50-windows-ci-green/50-14-SUMMARY.md",".planning/phases/50-windows-ci-green/50-15-PLAN.md",".planning/phases/50-windows-ci-green/50-15-SUMMARY.md",".planning/phases/50-windows-ci-green/50-16-PLAN.md",".planning/phases/50-windows-ci-green/50-16-SUMMARY.md",".planning/phases/50-windows-ci-green/50-TRIAGE.md",".planning/phases/50-windows-ci-green/50-probe-report.mjs","CHANGELOG.md","CONTRIBUTING.md","docs/usage.md","hooks/admission-guard.test.ts","hooks/hook-entry.js","hooks/hook-entry.ts","install/agents-record.test.ts","install/claude-version-doctor.test.ts","install/closing-claims.test.ts","install/host-entries.test.ts","install/install.js","install/install.test.ts","install/install.ts","install/installer-cross-version.test.ts","install/installer-kit-home.test.ts","install/installer-marker-retention.test.ts","install/installer-never-installed.test.ts","install/installer-paths.test-support.ts","install/installer-prune.test.ts","install/installer-special-files.test.ts","install/installer-write-set.test.ts","install/kit-plan-limits.test.ts","install/kit-route.test.ts","install/launcher.test.ts","install/ledger.test.ts","install/marker-binding.test.ts","install/message-references.test.ts","install/migrate-v3-context.test.ts","install/migrate-v3-hazards.test.ts","install/migrate-v3-rollback.test.ts","install/migrate-v3-states.test.ts","install/npx-mode.test.ts","install/opencode-permission.test.ts","install/packed-install.test.ts","install/path-spelling-census.test.ts","install/pre-v3-layout.test.ts","install/record-truth.test.ts","install/skills-doctor.test.ts","install/target-rules.test.ts","install/uninstall-removal.test.ts","install/uninstall.js","install/uninstall.ts","install/user-file.js","install/user-file.ts","scripts/adapters-freshness.test.ts","scripts/admission-server.test.ts","scripts/board-dashboard.js","scripts/board-dashboard.ts","scripts/board-read.test.ts","scripts/board-watch-live.test.ts","scripts/board-watch.test.ts","scripts/check-diff-disposition.test.ts","scripts/check-foundation-guards.test.ts","scripts/check-nul-bytes.test.ts","scripts/check-platform-shapes.test.ts","scripts/check-role-rules.test.ts","scripts/claim.test.ts","scripts/context-io.js","scripts/context-io.test.ts","scripts/context-io.ts","scripts/frontmatter.test.ts","scripts/generate-role-adapters.test.ts","scripts/generate-runnable-embeds.js","scripts/generate-runnable-embeds.ts","scripts/kit-model.test.ts","scripts/nonblocking-reader-parity.test.ts","scripts/release-ci-gate.js","scripts/release-ci-gate.test.ts","scripts/release-ci-gate.ts","scripts/release-workflow.test.ts","scripts/runnable-ref/claim-read-sites.test.ts","scripts/runnable-ref/claim.js","scripts/runnable-ref/claim.test.ts","scripts/runnable-ref/claim.ts","scripts/runnable-ref/host-protection.test.ts","scripts/runnable-ref/note-read-sites.test.ts","scripts/runnable-ref/note.js","scripts/runnable-ref/note.test.ts","scripts/runnable-ref/note.ts","scripts/runnable-ref/read-sites.test.ts","scripts/runnable-ref/recover.js","scripts/runnable-ref/recover.test.ts","scripts/runnable-ref/recover.ts","scripts/runnable-ref/run-bounded.js","scripts/runnable-ref/run-bounded.test.ts","scripts/runnable-ref/run-bounded.ts","scripts/runnable-ref/runnable-exit-contract.test.ts","scripts/runnable-ref/state-check.js","scripts/runnable-ref/state-check.test.ts","scripts/runnable-ref/state-check.ts","scripts/runnable-ref/state-roll.js","scripts/runnable-ref/state-roll.test.ts","scripts/runnable-ref/state-roll.ts","scripts/runnable-ref/trace-render.js","scripts/runnable-ref/trace-render.test.ts","scripts/runnable-ref/trace-render.ts","scripts/runnable-ref/upstream-fixture.test-support.ts","scripts/runnable-ref/upstream.js","scripts/runnable-ref/upstream.test.ts","scripts/runnable-ref/upstream.ts","scripts/skill-twins-freshness.test.ts","scripts/skills-kit-text.test.ts","scripts/trace-freshness.test.ts","scripts/upstream-git.js","scripts/upstream-git.test.ts","scripts/upstream-git.ts","scripts/upstream-model.test.ts","scripts/validate-read-sites.test.ts","scripts/validate.test.ts"]
covered_digest: "v4:sha256:b969dbdf89d666c1d32464b88bced299e5021ecd363839ce6da98f50ee8dce7d"
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "Every Windows case that does not run its assertions is skipped with a recorded reason, never counted as passed (goal: never hidden; SC1: each remaining skip carries a recorded reason; plans 50-07, 50-09, 50-16)"
    status: failed
    reason: "Two cases are reported passed on windows-latest in ci run 51307278980 although chmod 000 does not stop a directory read there, so each returns before its title assertion. Neither has a W50 id, a triage row or a skip report. Plan 50-14 fixed the same class at scripts/adapters-freshness.test.ts (W50-T251), which is skipped in this same run with 'chmod 000 did not stop this user reading'."
    artifacts:
      - path: "scripts/check-foundation-guards.test.ts"
        issue: "Line 16254, case 'RED: a host role directory that cannot be read fails closed, naming the directory': bare `if (readable) return;`. Windows report status passed."
      - path: "scripts/kit-model.test.ts"
        issue: "Lines 1638-1648, case 'THROWS naming the directory when a present subpath is permission-denied': asserts that a literal 'SKIPPED: ...' string starts with 'SKIPPED:', then returns. Windows report status passed."
      - path: ".planning/phases/50-windows-ci-green/50-TRIAGE.md"
        issue: "No row for either case; the plan 50-09 note says check-foundation-guards.test.ts has no skip site."
      - path: ".planning/phases/50-windows-ci-green/50-VALIDATION.md"
        issue: "Map row 50-16-02 reads 'no Windows case counts as passed without running' as green; these two cases contradict it."
    missing:
      - "End both cases through ctx.skip with a W50 id where the directory is still readable"
      - "Add their 50-TRIAGE rows and by-name skip lines"
      - "Read both as skipped by name from a new ci push run on main with both legs green"
      - "Widen the census or list its blind spot: it sees neither a bare return with no print and no platform condition, nor an assertion on a literal skip string"
---

# Phase 50: Windows CI green Verification Report

**Phase Goal:** The `test (windows-latest)` job passes on `main` and stays green because it blocks, with every failure fixed or skipped for a recorded reason, never hidden
**Verified:** 2026-12-23T13:27:27Z
**Status:** gaps_found
**Re-verification:** No, initial verification

## Goal Achievement

The Windows leg is green on `main`, it blocks, and every test that failed in the 3.1.0 run now passes or is skipped by name. The goal's last clause, "never hidden", does not yet hold: two Windows cases are counted `passed` without running their assertions. The fix is small (two test sites, their triage rows and one new run).

### Observable Truths

Plan truths that restate a roadmap criterion are merged into it.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1a: `test (windows-latest)` passes on `main`; every file that failed in the 3.1.0 run has a triage entry | VERIFIED | `gh run view 51307278980`: push on `main`, head 8a4681f5, all 7 jobs success. Windows 15835 passed, 0 failed, 821 skipped. I re-read job 152381183985 of the 3.1.0 run 49498084134: 46 failed files, all in the 48-file baseline, each with a triage row. Of 1095 distinct failed names, 1050 pass, 43 are skipped by name, 2 were renamed and their successors pass. |
| 2 | SC1b: no bulk skips; every skip carries a recorded reason; nothing is counted passed without running | FAILED | All 820 Windows-only skips have a by-name line with a W50 id, and the two `describe.skipIf` blocks are narrow (1 and 2 cases) and recorded. But two cases pass silently on Windows (see Gaps). |
| 3 | SC2 (WIN-02): a red Windows leg fails the CI run | VERIFIED | `ci.yml` matrix has no `continue-on-error` on the test step. Run 51183474051 concluded `failure` on a red Windows leg alone. No branch ruleset requires the check (D-01); blocking is the CI run conclusion plus the release gate. |
| 4 | SC3 (WIN-03): the run-bounded tests, including the tree kill, pass on `windows-latest` | VERIFIED | Windows report: 45 passed, 0 failed, 19 skipped. The time-limit, grandchild-gone and empty-PATH cases passed. The skips are systemd scope, Linux process-group handles, and two SIGTERM cases (decision recorded in 50-03-SUMMARY), each with an id. |
| 5 | SC4 (WIN-04): the 45-06 graft case runs unskipped, passes on Windows and is recorded against 45-UAT test 5 | VERIFIED | `it(` with no condition at `scripts/upstream-git.test.ts:356`; `passed` on both legs. 45-UAT test 5 records run 51058299991 and says it is CI evidence, not a named human's acceptance. |
| 6 | SC5 (WIN-05): `.planning/WINDOWS.md` matches the green run, reconciled through the ledger tool | VERIFIED | Ledger parses: open 231, waived 31, fixed 76, total 338, equal to the frontmatter. For the 26 rows marked fixed, the cited files have no failure in the closing run and the cited case names pass. Row 321 is waived on W50-T246. See the notes under Ledger. |
| 7 | Release gate requires both legs; matrix and required list agree; wait and timeout from the measured leg (50-11) | VERIFIED | `REQUIRED_CI_JOBS` holds both names; 250/260/270 minutes. Spot-check of `ciGateVerdict` below. |
| 8 | Windows product fixes C1, C2, C4 and hermetic home C3 (50-02, 50-04, 50-05) | VERIFIED | `relBelowRoot` called in trace-render and state-check; `realPathNative` in upstream-git and recover; `USERPROFILE` in the install and runnable helpers. 0 failures on both legs; freshness gates ran on the Ubuntu leg. |
| 9 | Each leg uploads a JSON report; the probe is dispatch-only, read-only, without persisted credentials (50-01) | VERIFIED | `ci.yml` upload step; `windows-probe.yml` has `workflow_dispatch` only, `contents: read`, inputs through `env:`. |
| 10 | By-name, log and census guards exist and pass on the closing run (50-13 to 50-15) | VERIFIED | Re-run below, all exit 0. The reports equal a fresh `gh run download` by sha256. The census limit is part of truth 2. |
| 11 | Printed partial arms keep running their other half and carry an id; census has no open list | VERIFIED | Six tags pinned in `SKIP_CENSUS_TAGGED`; I read each site, and each asserts the case's own behaviour before returning. A human still has to accept them. |
| 12 | Close-out records: 50-SECURITY `threats_open: 0`, 50-VALIDATION `nyquist_compliant: true`, REQUIREMENTS updated (50-16) | VERIFIED | Present. Row 50-16-02 of VALIDATION and the WIN-01 tick claim more than truth 2 supports. |
| 13 | No `win/50-*` branch on origin; probe workflow stays; package, lockfile and roles unchanged | VERIFIED | `git ls-remote --heads origin` lists only `main`; `git diff --stat 10c7af8e..HEAD` over those paths is empty. |
| 14 | (50-13, backstop) vitest ran as the only process; census verdict does not depend on run order | UNCERTAIN (`insufficient_spec`) | The census reads source text; no held-out test or observation shows the process clause. See Human item 4. |
| 15 | Named human pushed `main`; the closing run is on `main` at the head that holds plans 50-13 to 50-15 | VERIFIED | Head 8a4681f5 equals `origin/main`; only `.planning/` files changed since (`git diff --name-only 8a4681f5..HEAD`). Who pushed cannot be read from the repository; see Human item 3. |

**Score:** 13/15 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `.github/workflows/ci.yml` | both legs, JSON report | VERIFIED | wired into the release gate by job name |
| `.github/workflows/windows-probe.yml` | manual probe | VERIFIED | stays, per D-13 |
| `scripts/release-ci-gate.ts` / `.js` | both jobs required | VERIFIED | run from `release.yml` `ci-passed` |
| `scripts/runnable-ref/run-bounded.ts` / `.js` | taskkill by absolute path | VERIFIED | `TASKKILL_EXE` under `SystemRoot` |
| `scripts/check-platform-shapes.test.ts` | silent-skip census | VERIFIED | passes on both legs; limit noted |
| `50-probe-report.mjs`, `50-TRIAGE.md` | by-name reader and triage | VERIFIED | 261 rows; 820 by-name lines |
| `.planning/WINDOWS.md`, `REQUIREMENTS.md`, `45-UAT.md` | reconciled records | VERIFIED | |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `ci.yml` test matrix | `release-ci-gate` | job names | WIRED | pinned by `release-workflow.test.ts` |
| runnables | `context-io` | embedded `relBelowRoot`, `realPathNative` | WIRED | call sites present |
| skip sites | 50-TRIAGE | W50 ids | PARTIAL | two sites carry no id (truth 2) |
| closing run | SECURITY, VALIDATION, TRIAGE, ledger | run id | WIRED | |

Step 4b (data-flow) does not apply: no rendered data.

### Behavioral Spot-Checks

No test suite was run locally, as the dispatch required.

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Gate fails on a red Windows job | `node` import of `ciGateVerdict` with synthetic jobs | failure: fail/red; missing: fail/red; cancelled: fail/rerun; running: wait; success: pass | PASS |
| Every Windows-only skip is named | `50-probe-report.mjs --skipped-not-in ... --triage` | 820, exit 0 | PASS |
| No Windows-only printed skip lacks an id | `--log ... --log-not-in ... --triage` | 100 rows, 97 Windows-only, 0 without an id | PASS |
| Census case passed on both legs | `--require-pass`, twice | exit 0 | PASS |
| Baseline union covered | `50-derive-baseline.mjs --verify-triage` | 261 rows, 48 files, exit 0 | PASS |
| Two chmod-000 cases report skipped on Windows | read of the Windows report | both `passed` | FAIL |

### Probe Execution

Not applicable: the phase declares no `scripts/*/tests/probe-*.sh`. `windows-probe.yml` runs are interim evidence; I did not start any.

### Requirements Coverage

All five ids appear in plan frontmatter and REQUIREMENTS.md maps only these to Phase 50. No orphans.

| Requirement | Source plans | Status | Evidence |
|-------------|--------------|--------|----------|
| WIN-01 | 01-10, 12-16 | BLOCKED | truth 2; the `[x]` in REQUIREMENTS.md is early |
| WIN-02 | 11, 12, 16 | SATISFIED | truths 3, 7 |
| WIN-03 | 03, 12, 14, 16 | SATISFIED | truth 4 |
| WIN-04 | 02, 09, 12 | SATISFIED | truth 5 |
| WIN-05 | 12, 16 | SATISFIED | truth 6 |

### Prohibitions

Judgment-tier verdicts are non-authoritative: `unverified-prohibition, human review recommended`.

| Prohibition | Tier | Verdict |
|-------------|------|---------|
| Release gate is not weakened (50-11) | test | Enforced: `release-ci-gate.test.ts` in the green run, and the spot-check |
| No human acceptance written from CI evidence | judgment | Holds in 45-UAT test 5, 50-SECURITY, 50-VALIDATION |
| No passed result or run id that was not observed | judgment | Run and job ids match GitHub; the "never counted passed" claim is wrong for two cases |
| No bulk skip, no skip over a product bug, no new silent early return | judgment | No bulk skip found. The two silent returns predate the phase (2026-08-04, 2026-12-03); the phase missed them and did not add them |
| Executor never pushes `main`; scratch pushes to `win/50-*` only | judgment | Not readable from the repository; Human item 3 |

### Code Review Findings Against the Requirements

| Finding | Contradicts a requirement or criterion? |
|---------|------------------------------------------|
| IN-01 (cases that pass without asserting) | Yes, for one of the five. The review says this affects root shells and developer machines only. That is wrong for `check-foundation-guards.test.ts:16254`, which takes the return on `windows-latest`. A second case of the same kind, `kit-model.test.ts`, is not in the review. |
| WR-01 (installer adapter render, non-ASCII temp folder) | No. No 3.1.0 failure and no test. It is a real Windows product fault (fails closed) left open against D-06; decide on it. |
| WR-02 (`run-bounded` says "process tree killed" when the kill failed) | No for WIN-03: the kill works in the tested cases. The code ignores the `taskkill` result, so the line can be false, which is against the project's no-fabrication rule. |
| WR-03, WR-04 (upload step can redden a leg; no job timeout) | No. They affect how reliably the blocking leg stays green. |
| WR-05 (probe green for a missing file) | No. The closing evidence is a full `ci` run. |
| IN-02 to IN-05 | No. IN-04 is a flake risk on the blocking leg. |

### Test Quality Audit

Disabled tests on requirements: 0 (the one `it.skip` is the retired D-08 case). Circular patterns: none seen. Insufficient assertions: the two cases in truth 2. `generate-skill-twins.test.ts` Case 12 also passes on Windows while its title says chmod "can actually deny reads"; it asserts only that its probe ran, by design (info).

I scanned every test callback for early returns and host conditions. I did not prove that no vacuous pass hides in a helper function or in a loop whose every item is skipped.

### Ledger and History Notes

- Row 274 was marked `fixed` on run 51058299991 before it was fixed. The EPERM returned in ci 51183474051 (red), and 53c338c1 fixed it. The status is right now; the row's resolved date predates the fix. One green run with the fix does not show an intermittent failure is gone (W50-T261 says so).
- The row 233 evidence cell in 50-TRIAGE says "0 skipped". The closing run has 37 passed and 1 skipped (the MIRROR case that was then a hidden pass). The disposition still holds.
- Rows 115, 163, 237, 253, 315, 318 and 322 stay open with reasons recorded in 50-TRIAGE.
- AR-50-01 and AR-50-02 in 50-SECURITY have no named acceptance on record. No must-have depends on it.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `scripts/check-foundation-guards.test.ts` | 16254 | silent early return | Blocker | counted passed on Windows |
| `scripts/kit-model.test.ts` | 1643-1648 | assertion on a literal, then return | Blocker | counted passed on Windows |
| `scripts/runnable-ref/run-bounded.ts` | 657-669 | ignored `taskkill` result | Warning | last line can be false (WR-02) |
| `install/install.ts` | 6205-6209 | unfiltered `cpSync` | Warning | WR-01 |

No `TBD`, `FIXME` or `XXX` line was added outside `.planning/` since the phase start.

### Decision Coverage

All trackable CONTEXT.md decisions are honored by shipped artifacts (14/14).

### Human Verification Required

The plan 50-16 human-check has no answer on record. Items 1 and 2 are that check.

#### 1. The six `skip-census` tags

**Test:** Read `SKIP_CENSUS_TAGGED` and the six sites: `installer-prune.test.ts:494`, `ledger.test.ts:646` and `:760`, `frontmatter.test.ts:11233`, `state-check.test.ts:996` and `:1015`.
**Expected:** Accept that none hides a whole case. My reading agrees: each asserts before it returns. Four of them are counted `passed` on Windows while the named part does not run (the mode-000 backup half, two FIFO arms, and the v3.0.0 `No findings.` comparison, where Windows asserts exit 2 instead).
**Why human:** The plan reserves this acceptance for a named human.

#### 2. The waive of ledger row 321

**Test:** Read the reason on row 321.
**Expected:** Accept the waive, or reopen. The row was about a path not reached on Windows; rows 315 and 318, with a similar platform limit, were left open.
**Why human:** Accepting a coverage gap is a risk decision.

#### 3. Who pushed `main`

**Test:** Confirm that you pushed `main` for the runs of this phase, not the executor.
**Expected:** Yes. Nothing to change if so.
**Why human:** The repository does not show who pushed.

#### 4. Backstop truth of plan 50-13 (record only)

**Test:** Confirm no second vitest process ran during the phase's verifies.
**Expected:** Record only; no setting or code change.
**Why human:** Process history cannot be read after the fact (`insufficient_spec`).

### Gaps Summary

One gap. Two Windows cases that depend on `chmod 000` pass without testing anything, because Windows does not honour that mode on a directory. The phase's own probe says so in the same run (W50-T251). Both slipped through every guard: one is a bare return with no printed row, the other asserts a literal "SKIPPED" string, and the census reads neither. Turn each into a `ctx.skip` with a W50 id, record the rows, and read them as skipped from a new run on `main`. No later phase covers this.

If the deviation is instead accepted, an `overrides:` entry with a named acceptor and date is needed; none exists now.

---

_Verified: 2026-12-23T13:27:27Z_
_Verifier: Claude (gsd-verifier)_
