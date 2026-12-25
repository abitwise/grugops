---
phase: "50"
slug: "windows-ci-green"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-22"
---

# Phase 50 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| workflow_dispatch input → runner shell | the `files` and `name_filter` strings typed by whoever starts the probe reach a bash script on a Windows runner | test file paths and a name filter (untrusted input) |
| GitHub token → repository | the probe and ci jobs run with the workflow token | repository read access |
| executor → origin | scratch-branch pushes and branch deletions on the shared remote | git refs |
| GitHub Actions API → release gate | job names and conclusions read from the API decide whether npm publish runs | job names and conclusions |
| CI artifact / CI run → planning records | report contents and run ids become evidence in 50-TRIAGE, 45-UAT and WINDOWS.md | test names, runner paths, run ids |
| test result → release evidence | a skipped or silently passing test reads as covered unless it is named | test status |
| configured upstream source path → filesystem | an `upstream.sources[].path` is resolved and opened as a git checkout | user-controlled path |
| composed trace path → state reader | a composed path is read only when it is below the repository root | repository-relative path |
| git output → recover | the worktree list and git top level are compared with filesystem paths before recover acts | worktree paths |
| installer → user's files | the installer writes and compares user paths | user file paths |
| run-bounded → command tree; caller environment → run-bounded | run-bounded must end the whole tree it started; PATH and system-root variables come from the caller | process tree, environment |
| test harness → spawned child (installer, runnable) | the env a test hands a child decides which home and kit it sees | HOME / USERPROFILE |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-50-01 | Tampering / Elevation | windows-probe.yml bash step | high | mitigate | inputs reach the script only through `env:`; anchored `^[A-Za-z0-9_./-]+\.test\.ts$` refusal and an empty-list refusal before vitest; no workflow expression inside any... (50-01) | closed |
| T-50-02 | Elevation of privilege | windows-probe.yml token | medium | mitigate | top-level `permissions: contents: read` only, no job-level permissions, `persist-credentials: false`, first-party `actions/*@v4` only; all asserted by the guard (50-01) | closed |
| T-50-03 | Information disclosure | vitest-report artifacts | low | accept | reports hold test names, paths and failure text from runners that hold no secret; ci.yml and the probe reference no secret (50-01) | closed |
| T-50-04 | Repudiation | 50-baseline.json | medium | mitigate | the derive script exits 1 when its parsed failed-name count differs from the run's own summary line, so the baseline cannot silently omit reds (50-01) | closed |
| T-50-05 | Elevation of privilege | executor git and gh use | high | mitigate | the executor pushes nothing in this plan and starts only windows-probe.yml (D-12); the main push is the human's (50-01) | closed |
| T-50-06 | Tampering | upstreamGitOpen inside and contains refusals | high | mitigate | one function (realPathNative) on the source path, the root and the git top-level; a test with the root given through a link still refuses an inside source; a source as... (50-02) | closed |
| T-50-07 | Tampering | relBelowRoot | high | mitigate | null for the root itself, an empty part, a sibling prefix, a `..` escape and an absolute relative form (another drive); each case is a discriminating test (50-02) | closed |
| T-50-08 | Tampering | regenerated runnable regions | medium | mitigate | regions come only from `npm run generate:runnable-embeds`; `npm run freshness:runnable-embeds` and the Ubuntu freshness gate fail on any hand edit or stale region (50-02) | closed |
| T-50-09 | Elevation of privilege | scratch push | high | mitigate | one push, `HEAD:refs/heads/win/50-paths`, never main and never force; the only workflow started is windows-probe.yml (D-12) (50-02) | closed |
| T-50-10 | Tampering / Elevation | stopTree taskkill lookup | medium | mitigate | taskkill starts by absolute path under the system folder; a source assertion fails on a bare-name start; a caller who can set SystemRoot can already run any program, s... (50-03) | closed |
| T-50-11 | Repudiation | the "process tree killed" last line | medium | mitigate | the empty-PATH case asserts the child pid is gone and, on win32, that the run ends before the reap grace; a run that still ends through the grace is recorded as a D-07... (50-03) | closed |
| T-50-12 | Denial of service | outside stop of run-bounded on Windows | medium | transfer | the named human decides at Task 2; option A records the residual in the header, docs/usage.md and a pending todo; option B adds a fix plan (50-03) | closed |
| T-50-13 | Elevation of privilege | scratch push | high | mitigate | one push to `win/50-bounded`, never main and never force; only windows-probe.yml is started (D-12) (50-03) | closed |
| T-50-14 | Repudiation | Windows skips and harness changes in install/ | high | mitigate | every skip carries a W50 id and a TRIAGE row; a platform reason is checked on the runner before it stays; no backslash normalization of a value under test (D-15), read... (50-04) | closed |
| T-50-15 | Tampering | installer path-spelling fixes | medium | mitigate | fixes use only the installer's own canonicalizer; install/path-spelling-census.test.ts stays green; each product fix has a test that failed first (50-04) | closed |
| T-50-16 | Information disclosure | hermetic home | low | mitigate | USERPROFILE is set to the test's temporary home, so a spawned installer can no longer read or write the runner's real profile (50-04) | closed |
| T-50-17 | Elevation of privilege | scratch push | high | mitigate | pushes go only to `win/50-install`, never main and never force; only windows-probe.yml is started (D-12) (50-04) | closed |
| T-50-18 | Tampering | recover's worktree identity compares | high | mitigate | both sides of every compare through realPathNative (one function, embedded); a symbolic-link-spelling test asserts the same outcome; Pitfall 1 rule applied (50-05) | closed |
| T-50-19 | Repudiation | Windows skips in scripts and hooks | high | mitigate | each skip has a W50 id and row; platform premises are checked on the runner (home fallback, NTFS name rule) before they stay; a timeout is raised only with a measured ... (50-06) | closed |
| T-50-20 | Information disclosure | hermetic home in runnable tests | low | mitigate | USERPROFILE set to the test home, so a spawned runnable cannot read the runner's real profile (50-05) | closed |
| T-50-21 | Elevation of privilege | scratch push | high | mitigate | pushes only to `win/50-scripts`, never main, never force; only windows-probe.yml is started (D-12) (50-06) | closed |
| T-50-22 | Repudiation | silent early returns | high | mitigate | count of `win32) return` sites in tracked tests goes from 19 to 0; restored cases use a real ctx.skip with the observed error (50-07) | closed |
| T-50-23 | Repudiation | kept skips, leg-wide | high | mitigate | every Windows-only skip by name must have a TRIAGE line (reader `--triage` exits 1 otherwise); a capability reason stays only after a runner showed it missing (50-10) | closed |
| T-50-24 | Elevation of privilege | scratch push | high | mitigate | pushes only to `win/50-skips`, never main, never force; only windows-probe.yml is started (D-12) (50-07) | closed |
| T-50-25 | Elevation of privilege | ciGateVerdict | high | mitigate | pass requires a completed success of every name in REQUIRED_CI_JOBS; each red, missing or pending Windows shape has a test (the prohibition's verification); the unreac... (50-11) | closed |
| T-50-26 | Tampering | ci.yml job rename | medium | mitigate | the matrix-to-list invariant test fails when a matrix entry or the name template changes without the gate (50-11) | closed |
| T-50-27 | Denial of service | ci-passed timeout | medium | mitigate | timeout set from the measured slowest Windows leg plus margin, capped by the 360-minute job limit with a stop for a named human beyond it (50-11) | closed |
| T-50-28 | Repudiation | WINDOWS.md fixed marks and 45-UAT result | medium | mitigate | each mark names the green run id; the graft result is read by full name from that run's report; the 45-UAT record says it is CI evidence, not a human's acceptance; bac... (50-12) | closed |
| T-50-29 | Tampering | gsd-tools ledger writer | medium | mitigate | backup first, diff after each call, restore and stop if another row changed (50-12) | closed |
| T-50-30 | Elevation of privilege | branch deletion | high | mitigate | only names returned by `git ls-remote --heads origin 'win/50-*'` are deleted; main and tags are never touched (D-12) (50-12) | closed |
| T-50-31 | Repudiation | Windows skips in scripts/runnable-ref tests | high | mitigate | each skip has a W50 id at its site and a TRIAGE row; an `EPERM rename` is called platform only after the open handle in the same process was looked for; a probe that s... (50-05) | closed |
| T-50-32 | Elevation of privilege | scratch push | high | mitigate | pushes only to `win/50-runnables`, never main, never force; only windows-probe.yml is started (D-12) (50-05) | closed |
| T-50-33 | Repudiation | other kept skips in the four files | high | mitigate | each kept win32 skip has a W50 id at its site or condition and a TRIAGE row; a capability reason stays only after the probe showed it missing (50-07); closed by plan 50-15: ci run 51307278980 (main, 8a4681f5), Windows job 158497065200: census `every scanned test file is free of an untagged silent-skip site` passed on both legs; the log check found no unlabeled row | closed |
| T-50-34 | Repudiation | kept install skips | high | mitigate | every kept win32 skip in the 14 files has a W50 id at its site or condition and a TRIAGE row; a capability reason stays only after a probe showed the capability missin... (50-08) | closed |
| T-50-35 | Elevation of privilege | scratch push | high | mitigate | pushes only to `win/50-skips`, never main, never force; only windows-probe.yml is started (D-12) (50-08) | closed |
| T-50-36 | Repudiation | kept skips in top-level scripts and hooks tests | high | mitigate | every kept win32 skip has a W50 id at its site or condition and a TRIAGE row; a capability reason stays only after a probe showed it missing; the graft case is pinned ... (50-09); closed by plan 50-14: ci run 51307278980 (main, 8a4681f5), Windows job 158497065200: census `every scanned test file is free of an untagged silent-skip site` passed on both legs; the log check found no unlabeled row ; reopened 2026-12-23 by 50-VERIFICATION: `scripts/check-foundation-guards.test.ts:16254` and `scripts/kit-model.test.ts:1648` return after an unreadable-directory setup that Windows does not honour, counted passed with no W50 id; evidence of plan 50-20: ci run 51636620020 (main, bf85c80e), Windows job 159608792870, Ubuntu job 159608792457: both cases are reported skipped by name on windows-latest (W50-T262, W50-T263) and passed on ubuntu-latest, and the census with four rules passed on both legs; stays open until the phase verifier returns passed; evidence of plan 50-24: ci run 51760916536 (main, 3f24ee07), Windows job 160015681266, Ubuntu job 160015681347: both cases are again reported skipped by name on windows-latest and passed on ubuntu-latest, each of the 831 Windows-only skips has a by-name line in 50-TRIAGE.md, no Windows-only printed skip row lacks an id, and the census passed on both legs; stays open until the phase verifier returns passed; closed 2026-12-25 by /gsd-secure-phase (gsd-security-auditor): all 62 cases of this scope that are skipped only on Windows have a by-name line, a TRIAGE row and the id in their test file | closed |
| T-50-37 | Elevation of privilege | scratch push | high | mitigate | pushes only to `win/50-skips`, never main, never force; only windows-probe.yml is started (D-12) (50-09) | closed |
| T-50-38 | Elevation of privilege | scratch push | high | mitigate | pushes only to `win/50-skips`, never main, never force; only windows-probe.yml is started (D-12) (50-10) | closed |
| T-50-39 | Repudiation | the silent-skip census | high | mitigate | AST rules over every tracked test file outside scripts/e2e/ (`git ls-files`, floor and two named members); tags are a closed set pinned per file in SKIP_CENSUS_TAGGED; synthetic cases B1 to B8 failed first; a throwaway site turned it red naming its file and line; no open list since 50-15; passed on both legs of ci run 51307278980 (50-13) | closed |
| T-50-40 | Repudiation | the 50-probe-report.mjs log check | high | mitigate | exit 2 on an unreadable or empty log; exit 1 on run 51058299991, with 58 unlabeled rows; with `--triage` every W50 id must name a table row; exit 0 on ci run 51307278980, 97 Windows-only rows, 0 without an id (50-13) | closed |
| T-50-41 | Elevation of privilege | scratch push | high | mitigate | pushes only to `win/50-hidden`, never main, never force; the one workflow started was windows-probe.yml, run 51145796352 (D-12) (50-13) | closed |
| T-50-42 | Repudiation | silent passes in top-level scripts and runnable-ref tests | high | mitigate | 21 of the 24 sites end through ctx.skip with a W50 id and a TRIAGE row, 3 are tagged and pinned; probes 51186856596 and 51185974395 at 547ef9fa: 0 failed, no printed row without an id; confirmed on ci run 51307278980 (50-14) | closed |
| T-50-43 | Elevation of privilege | scratch push | high | mitigate | pushes only to `win/50-hidden`, never main, never force; only windows-probe.yml was started (D-12) (50-14) | closed |
| T-50-44 | Repudiation | silent passes in install tests | high | mitigate | 10 of the 13 sites end through ctx.skip with a W50 id and a TRIAGE row, 3 are tagged and pinned; the open list is deleted; probes 51191052973 and 51193442606 at c229cc09: 0 failed, no printed row without an id; confirmed on ci run 51307278980 (50-15) | closed |
| T-50-45 | Elevation of privilege | scratch push | high | mitigate | pushes only to `win/50-hidden`, never main, never force; only windows-probe.yml was started (D-12) (50-15) | closed |
| T-50-46 | Repudiation | 50-SECURITY, 50-VALIDATION and REQUIREMENTS updates | high | mitigate | the four evidence checks exited 0 on the files of ci run 51307278980 before any record changed; each record names the run and says it is CI evidence; `status` and Approval here are left to /gsd-secure-phase; no human acceptance is written (50-16) | closed |
| T-50-47 | Tampering | the WINDOWS.md ledger writer | medium | mitigate | backup before the one `windows waive 321` call; the diff after it shows only row 321, the open and waived counts and `last_updated`; the reason names W50-T246 and ci run 51307278980 (50-16) | closed |
| T-50-48 | Elevation of privilege | scratch-branch deletion | high | mitigate | one branch deleted, `win/50-hidden`, the only name `git ls-remote --heads origin 'win/50-*'` printed; origin/main unchanged at 8a4681f5 before and after; nothing was pushed to main (D-12) (50-16) | closed |
| T-50-49 | Repudiation | the two gap cases counted passed on Windows without asserting (the open part of T-50-36) | high | mitigate | both end through ctx.skip with a W50 id, a triage row and a by-name line; read as skipped from a windows-latest report (Task 1). T-50-36 itself stays open until the phase verifier passes (plan 50-20) (50-17) | closed |
| T-50-50 | Repudiation | the silent-skip census | high | mitigate | two rules shown red over the old code with the site list quoted; no exemption by file, name or tag; the LIMITS text says what is still not seen (Task 2) (50-17) | closed |
| T-50-51 | Elevation of privilege | scratch push and probe dispatch | medium | mitigate | pushes go only to `refs/heads/win/50-gaps`, never forced, never main; only windows-probe.yml is started (D-12) (50-17) | closed |
| T-50-52 | Repudiation | run-bounded last line and Error line | high | mitigate | `process tree killed` only from a confirmed state on each route; otherwise the pid and "may still run"; cases for a failed, refused and half-done kill (Task 1) (50-18); closed on plan 50-18's own definition of a confirmed state for the scope route (scope gone or 0 processes). Named hole, review WR-09: a nested run-bounded puts its command in a scope of its own, which this check does not see; recorded under T-50-70 and backlog 999.21 | closed |
| T-50-53 | Denial of service | the check after a stop | low | mitigate | bounded by LEFTOVER_GRACE_MS and by the existing 10 s limit on each control call; reads only after the reap, so a reused id is never signalled (Task 1) (50-18) | closed |
| T-50-54 | Tampering | installer render mirror under a non-English temporary folder | medium | mitigate | the copy stays on Node's directory walk through a filter; a windows-latest test with such a folder, run without the fix first (Task 1) (50-19) | closed |
| T-50-55 | Repudiation | windows-probe.yml green over nothing | medium | mitigate | refusals for a missing, excluded or unread file and for a filter that ran no test, tested as the workflow's own text and seen in real dispatches (Task 2); the probe made before those refusals exist is read by the case's own status and the run's head (Task 1) (50-19) | closed |
| T-50-56 | Denial of service | ci.yml test job | medium | mitigate | a 240-minute limit under the gate's wait; a failed report upload no longer fails the leg; a test holds both, and holds that no test step has continue-on-error (Task 2) (50-19) | closed |
| T-50-57 | Tampering | probe inputs in the new checks | high | mitigate | both inputs stay in the environment, never in a workflow expression inside a script; the anchored path pattern runs first; the existing guard tests keep passing (Task 2) (50-19) | closed |
| T-50-58 | Repudiation | closing marks written before the verifier has looked | high | mitigate | this plan writes evidence only; a check fails when T-50-36, threats_open, status, nyquist_compliant or WIN-01 changed; the closing edits have a named owner and an order (Task 2) (50-20) | closed |
| T-50-59 | Tampering | the WINDOWS.md ledger, one description changed outside the tool's commands | medium | mitigate | backup first; one field of one entry, under the ledger lock, written with the tool's own parse and render functions, so the table and the JSON block change together; a check compares the two; the diff may show only the named lines, else the backup is restored and the plan stops (Task 3) (50-20) | closed |
| T-50-60 | Elevation of privilege | scratch-branch deletion and pushes | high | mitigate | only names printed by `git ls-remote --heads origin 'win/50-*'` are deleted; main and tags are never touched; only the human pushes main (Tasks 1 and 3) (50-20) | closed |
| T-50-61 | Repudiation | a human acceptance recorded without a typed name | high | mitigate | the two items stay open unless a reply ends with a typed name, which is then quoted word for word; CI records say they are CI evidence (Tasks 1 to 3) (50-20) | closed |
| T-50-62 | Elevation of privilege | `isAboveHome` ending the search on a false match, so a governed repository is run under the kit's lean dial | high | mitigate | directoryIdentity compares bigint ids; the climb case fails on the old form in note.js and context-io.js (Task 1) (50-21) | closed |
| T-50-63 | Denial of service | a false "above the home directory" refusal, which also turns the release-blocking Windows leg red | medium | mitigate | the same fix; the sibling case, and the pair of real folders on windows-latest (Tasks 1 and 2) (50-21) | closed |
| T-50-64 | Tampering | the embedded copy in note.ts, the committed .js and the hook's manifest drifting from context-io.ts; with an old manifest the hook refuses every admission call | medium | mitigate | only the generators write them; the freshness, build-parity, embed and hook-manifest gates run in this plan, with scripts/floor-invariance.test.ts and hooks/admission-guard.test.ts (Task 1) (50-21) | closed |
| T-50-65 | Repudiation | an inferred cause recorded as measured | medium | mitigate | the records separate the measured mechanism from the unprinted ids of run 51609233501; without a measured pair the gate line says stop, and the precondition of the next plan holds until a named human has decided (Tasks 2 and 3) (50-21) | closed |
| T-50-66 | Tampering | the scratch test reaching main | medium | mitigate | it is committed through a temporary index to win/50-measure only; a check reads the tracked files and main's log (Task 2) (50-21) | closed |
| T-50-67 | Tampering | readUserFile accepting a file swapped between look and open | medium | mitigate | exact id compare; the staged swap answers CHANGED and was `ok` before (Task 1) (50-22) | closed |
| T-50-68 | Spoofing | a swapped config file naming another environment in the host-protection report | low | mitigate | exact id compare; the staged swap is skipped (Task 2) (50-22) | closed |
| T-50-69 | Denial of service | a bigint size reaching the buffer or the JSON output, or a size above the bound being converted and read | medium | mitigate | the bound is checked first, in bigint; the existing size-bound cases and typecheck run in this plan (Tasks 1 and 2) (50-22) | closed |
| T-50-70 | Repudiation | the last line claiming a killed tree while a setsid descendant runs | medium | mitigate | the group route names only the group; the setsid case pins it; the blind spots are in the header and the changelog (Task 2) (50-23); OPEN 2026-12-25: the group half holds, but the header and the changelog do not name the scope route's blind spot (review WR-09, reproduced again by the auditor). Olger decided on 2026-12-25 to fix it before 3.2.0 (backlog 999.21); not an acceptance | open — below high threshold (non-blocking) |
| T-50-71 | Denial of service | the test hooks killing an unrelated process through a reused pid | medium | mitigate | a pid is forgotten once seen gone; start time on Linux, alive and never seen gone elsewhere; a spy case fails on a stray signal. A small chance remains off Linux and the comment says so (Task 1) (50-23) | closed |
| T-50-72 | Repudiation | shipped texts stating an unmeasured Windows behaviour | medium | mitigate | one case with heartbeats on both legs; the texts follow the probe or say `UNKNOWN - verify` (Task 3) (50-23); OPEN 2026-12-25: the clause 'because Windows has no stop signal a program can catch' was not measured and is too broad (review WR-10). Olger decided on 2026-12-25 to fix it before 3.2.0 (backlog 999.20); not an acceptance | open — below high threshold (non-blocking) |
| T-50-73 | Repudiation | the plan 50-03 human decision being changed, or read as confirmed, after its basis changed | high | mitigate | the decision stays word for word; dated notes name the changed fact and point to human item 4; no acceptance is written (Task 3) (50-23) | closed |
| T-50-74 | Repudiation | closing marks written before the verifier has looked, or an intermittent fault called gone after one green run | high | mitigate | evidence only; a check fails when T-50-36, threats_open, status, nyquist_compliant or WIN-01 changed; row W50-T269 names its real evidence (Task 2) (50-24) | closed |
| T-50-75 | Tampering | the WINDOWS.md ledger | medium | mitigate | one tool command on one row, after the run; backup, diff and a check of the table against the JSON block (Task 3) (50-24) | closed |
| T-50-76 | Elevation of privilege | scratch-branch deletion and pushes | high | mitigate | only names printed by `git ls-remote --heads origin 'win/50-*'` are deleted; main and tags are never touched; only the human pushes main (Tasks 1 and 3) (50-24) | closed |
| T-50-77 | Repudiation | a human acceptance recorded from the push reply | high | mitigate | the request asks for the push only; no record of this plan names an acceptance; the human items stay for /gsd-verify-work (Tasks 1 to 3) (50-24) | closed |
| T-50-SC | Tampering | npm installs | low | accept | no package is added; `npm ci` installs only the committed lockfile, on the runner (all 16 plans) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

### Open threats (non-blocking)

**2026-12-25, /gsd-secure-phase:** no threat at or above `high` is open. T-50-70 and T-50-72 (both medium) are open: reviews WR-09 and WR-10, with a decision by Olger to fix both before release 3.2.0 (50-UAT tests 6 and 7; backlog 999.21 and 999.20). T-50-36 is closed; the mark had waited for the phase verifier, whose only open part was the human items, all answered in 50-UAT.md. What follows is the earlier record.

### Earlier record: threats that were blocking

**T-50-36 is open again (2026-12-23, 50-VERIFICATION).** On windows-latest in ci run 51307278980, `scripts/check-foundation-guards.test.ts:16254` and `scripts/kit-model.test.ts:1648` were counted `passed` without running their assertions, with no W50 id and no 50-TRIAGE row. Both make a directory with mode 000 and return when it can still be read, which is the case on Windows. The census does not see them. The rest of this section is the record written before that finding; T-50-33 stays closed.

**What was open.** Both had the same fault. On windows-latest, a whole test case printed a `SKIPPED` line and then returned, so the vitest report counted it `passed`. These cases had no W50 id and no 50-TRIAGE row. The evidence was ci run 51058299991 on `main` (head a0718dc7), Windows job 157647743100. The named human chose block-and-fix on 2026-12-22, and the fix went to gap-closure plans.

- **T-50-33** (the four 50-07 files): `install/install.test.ts` B2. This contradicted 50-07-SUMMARY's claim that no case in the four files returns early on win32.
- **T-50-36** (top-level scripts and hooks tests): two cases in `scripts/claim.test.ts`, one each in `scripts/check-platform-shapes.test.ts` and `scripts/check-nul-bytes.test.ts`, and two in `scripts/nonblocking-reader-parity.test.ts`. hooks/ had no such site.

**What closed the sites.**

| Plan | Sites |
|------|-------|
| 50-13 | `install/record-truth.test.ts`, three L1 pointer cases (W50-T246; WINDOWS.md row 321); also the log check and the silent-skip census |
| 50-14 | the 24 sites under `scripts/`, among them every T-50-36 site (W50-T247 to W50-T252, and W50-T135 for the run-bounded FIFO stage) |
| 50-15 | the 13 sites under `install/`, among them B2 of T-50-33 (W50-T255 to W50-T259, and W50-T205); it also deleted the census open list |

The sites listed here before as outside every stated mitigation (record-truth, host-entries, target-rules, ledger, installer-kit-home, installer-special-files) are covered by the same plans. The `scripts/frontmatter.test.ts` "loader rejects" lines are printed by both legs, so they are not Windows-only (W50-T252).

**Closing evidence.** ci push run **51307278980** on `main` (head 8a4681f5): `test (windows-latest)` job 158497065200 and `test (ubuntu-latest)` job 158497065809, both `success`. All checks below ran on that run's own reports and logs.

- By name: 820 Windows-only skips, each with a line in 50-TRIAGE.md. 43 of them were counted passed in run 51058299991.
- Log: 97 Windows-only printed skip rows, 0 without a W50 id.
- Census: `every scanned test file is free of an untagged silent-skip site` passed on both legs.

The census has stated limits: it does not catch a bare return with no printed row and no platform condition, or a print through an alias.

**T-50-14 and T-50-19.** These were closed on 2026-12-22 on their plans' own scope, the skips those plans added over reds. With this run they also hold when read word for word: every kept win32 skip has an id.

This section is CI evidence recorded by the Phase 50 executor. It is not a security audit and not a named human's acceptance.

#### Evidence for /gsd-secure-phase (plan 50-20), 2026-12-24

Phase 50 executor, CI evidence; not a named human's acceptance. No status is set here. /gsd-secure-phase adds these threats to the register. "The run" is ci push run
**51636620020** on `main` (head bf85c80e): `test (windows-latest)` job 159608792870 and `test (ubuntu-latest)` job
159608792457, both `success`.

| Threat ID | Plan | Evidence |
|-----------|------|----------|
| T-50-49 | 50-17 | the run: both gap cases skipped by name on windows-latest and passed on ubuntu-latest; rows W50-T262 and W50-T263 and their by-name lines in 50-TRIAGE.md. T-50-36 itself stays open |
| T-50-50 | 50-17 | the run: the census case and B9 to B13 passed on both legs; 50-17-SUMMARY quotes the 12 sites the two rules reported on the code of 9bf7e1af; the LIMITS text is in the block header in scripts/check-platform-shapes.test.ts |
| T-50-51 | 50-17 | `gh run list` shows windows-probe.yml dispatches and push-started ci runs on `win/50-gaps` only; no ci run on `main` between 51307278980 and the human's push |
| T-50-52 | 50-18 | the run: the five Windows-route cases, the every-OS case and the time-limit and tree-kill cases passed on windows-latest; the seven group-route cases and the scope-route case passed on ubuntu-latest and are skipped on windows-latest (W50-T267, W50-T268) |
| T-50-53 | 50-18 | the same cases; the bound is `LEFTOVER_GRACE_MS` and the 10 s limit on each control call in scripts/runnable-ref/run-bounded.ts; the longest of these cases took 6.7 s in the run |
| T-50-54 | 50-19 | the run: `an install whose temporary folder has a non-English name renders every role adapter` passed on both legs; the same case failed on windows-latest without the fix (probe 51625829022 and ci run 51625830619, head 24734205) |
| T-50-55 | 50-19 | three dispatches ended red with a `refused:` line (51629151317, 51629331460, 51629504150); the report-check cases over a fake report passed on both legs of the run |
| T-50-56 | 50-19 | the run: the job-limit case and the report-upload case in scripts/release-workflow.test.ts passed on both legs; its Windows leg took 194 minutes, under the limit of 240. That a hung leg is ended after 240 minutes is `UNKNOWN - verify` |
| T-50-57 | 50-19 | the run: scripts/release-workflow.test.ts 141 passed, 0 failed on both legs, among them the case that the report check reads its inputs from the environment only |
| T-50-58 | 50-20 | the plan's check that T-50-36, `threats_open`, `status`, `nyquist_compliant` and WIN-01 are unchanged; its result is in 50-20-SUMMARY.md |
| T-50-59 | 50-20 | the ledger work is Task 3 of plan 50-20: the diff against the backup and the check of the table against the JSON block; results in 50-20-SUMMARY.md |
| T-50-60 | 50-20 | the human pushed `main`; the branch deletion is Task 3 of plan 50-20, with its result in 50-20-SUMMARY.md |
| T-50-61 | 50-20 | the reply to the push request held no typed name, so 50-TRIAGE.md (Decisions) records both items as still open |

#### Evidence for /gsd-secure-phase (plan 50-24), 2026-12-25

Phase 50 executor, CI evidence; not a named human's acceptance. No status is set here. /gsd-secure-phase adds these threats to the register. "The run" is ci push run
**51760916536** on `main` (head 3f24ee07): `test (windows-latest)` job 160015681266 and `test (ubuntu-latest)` job
160015681347, both `success`.

| Threat ID | Plan | Evidence |
|-----------|------|----------|
| T-50-62 | 50-21 | the run: `W50-T269: a repository whose file id rounds to that of a folder above the home directory is still found` (note.js) and `W50-T269: trustedRepoRoot of context-io.js names the repository in both layouts` passed by name on both legs; 50-21-SUMMARY shows both red on the old form. The ids in these cases are staged; the climb layout was not run on real rounded ids |
| T-50-63 | 50-21 | the run: `W50-T269: two sibling folders whose file ids round to one number are two folders` and the case that once went red passed by name on both legs; windows-probe 51684283503 measured a pair of real folders: exit 2 before the fix, exit 1 after it. One green run does not prove the intermittent red gone |
| T-50-64 | 50-21 | the run: the Ubuntu steps for freshness, build parity and the repo gates concluded `success`; scripts/floor-invariance.test.ts 136 passed on both legs; hooks/admission-guard.test.ts 85 passed on ubuntu-latest and 84 passed, 1 skipped on windows-latest, 0 failed |
| T-50-65 | 50-21 | row W50-T269 of 50-TRIAGE.md and ledger row 340 call the mechanism measured (probe 51684283503) and the cause of run 51609233501 inferred; the gate line in 50-21-SUMMARY reads `go (measured pair)` |
| T-50-66 | 50-21 | `git log e6a4cf06..3f24ee07 -- 'scripts/zz-*'` and `git ls-files 'scripts/zz-*'` print nothing; the scratch test is in 4d79c41c on `win/50-measure` only |
| T-50-67 | 50-22 | the run: `readUserFile: a file swapped for one whose id rounds to the same number is CHANGED (W50-T269)` passed by name on both legs; 50-22-SUMMARY shows it `ok` on the old form |
| T-50-68 | 50-22 | the run: the two cases `... swapped for a file whose id rounds to the same number is skipped (W50-T269)`, one per config file, passed by name on both legs; 50-22-SUMMARY shows both red on the old form |
| T-50-69 | 50-22 | the run: the size-bound case of `readUserFile` and the two `above the 1 MiB bound` cases of host-protection passed by name on both legs, and the typecheck step concluded `success` on both |
| T-50-70 | 50-23 | the run: `group route: a process that called setsid outlives the stop, and the line names only the group (review WR-06)` passed on ubuntu-latest and is skipped on windows-latest (W50-T270). The group route on macOS is `UNKNOWN - verify` |
| T-50-71 | 50-23 | the run: the four cases of `the cleanup of this file signals only what this file still has running (review WR-07)` passed by name on both legs. The small chance that stays off Linux is named in the test file's comment |
| T-50-72 | 50-23 | the run: `an outside SIGKILL of run-bounded: what keeps running is what the header says (review WR-08)` passed by name on both legs; first measured on Windows in windows-probe 51716637629. A stop by other means, such as Task Manager, is `UNKNOWN - verify` |
| T-50-73 | 50-23 | the diff of 61c6ac81: the plan 50-03 decision stays word for word, with dated notes in 50-TRIAGE.md (Decisions) and in the TR-50-01 rationale; it is still open in human item 4 of 50-VERIFICATION.md |
| T-50-74 | 50-24 | the plan's check that T-50-36, `threats_open`, `status`, `nyquist_compliant` and WIN-01 are unchanged, with its result in 50-24-SUMMARY.md; row W50-T269 names the staged cases and the measurement as its evidence, not the green run |
| T-50-75 | 50-24 | the ledger work is Task 3 of plan 50-24: one tool command, the diff against the backup and the check of the table against the JSON block; results in 50-24-SUMMARY.md |
| T-50-76 | 50-24 | the human pushed `main`; the branch deletion is Task 3 of plan 50-24, with its result in 50-24-SUMMARY.md |
| T-50-77 | 50-24 | the push request asked for the push only; no record of plan 50-24 names an acceptance; the human items of 50-VERIFICATION.md stay open for /gsd-verify-work |

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-50-01 | T-50-03 | The vitest-report artifacts show test names, temp paths (`RUNNER~1`, `runneradmin`) and failure text from GitHub-hosted runners that hold no secret. Neither `ci.yml` nor `windows-probe.yml` uses a secret (grep for `secrets.` exits 1). The residual is disclosure of runner paths only. | accepted by Olger (typed name, phase 50 UAT: "C accept both") | 2026-12-25 |
| AR-50-02 | T-50-SC | The phase adds no package. `git diff --quiet f56198bc..HEAD -- package.json package-lock.json` exits 0, and `npm ci` installs only the committed lockfile. The supply-chain risk of the existing dependencies is unchanged by this phase. | accepted by Olger (typed name, phase 50 UAT: "C accept both") | 2026-12-25 |
| TR-50-01 | T-50-12 (transfer) | On Windows, stopping run-bounded from outside leaves its command running; the time limit and tree kill still work. The residual is recorded at `scripts/runnable-ref/run-bounded.ts:97-102`, `docs/usage.md:38` and `.planning/todos/pending/windows-run-bounded-external-stop.md` (the candidate watchdog fix). **Plan 50-23 note (2026-12-25):** the named human chose option A after reading that the command keeps running after an outside stop. Measured in windows-probe 51716637629 at e649bb1e, it is different: the command itself ends with run-bounded, and a detached process that it started still runs, with no time limit. The decision stands as recorded, and Olger confirmed it on the measured behaviour on 2026-12-25 (50-UAT test 4). | the named human at the 50-03 Task 2 checkpoint, option A (50-TRIAGE W50-T184/T185; 50-03-SUMMARY) | see 50-03-SUMMARY |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-22 | 39 | 37 | 2 | gsd-security-auditor (opus), ASVS L1, block_on high; evidence ci run 51058299991 |
| 2026-12-23 | 49 | 49 | 0 | Phase 50 executor close-out (plan 50-16), not a security audit; evidence ci run 51307278980 |
| 2026-12-23 | 49 | 49 | 0 | /gsd-secure-phase by the execute-phase orchestrator: short-circuit (0 open, register written at plan time, ASVS L1), no auditor agent; the mitigations of T-50-39 to T-50-48 were looked up in the code and on GitHub |
| 2026-12-23 | 49 | 48 | 1 | execute-phase orchestrator after 50-VERIFICATION: T-50-36 reopened |
| 2026-12-25 | 78 | 76 | 2 (medium, non-blocking) | /gsd-secure-phase from /gsd-verify-work 50, gsd-security-auditor (opus), ASVS L1, block_on high; evidence ci run 51760916536; T-50-49 to T-50-77 added to the register |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed 2026-12-25 (no open threat at or above `high`)
- [x] `status: verified` set in frontmatter 2026-12-25

**Approval:** verified 2026-12-25 by the verify-work orchestrator through /gsd-secure-phase, with an auditor agent, at ASVS L1 depth: 78 threats, 76 closed, 2 open below the blocking level. This is an agent's audit, run at Olger's request; the named acceptances are AR-50-01 and AR-50-02 only. Earlier entries: withdrawn 2026-12-23, blocked on T-50-36; verified 2026-12-23 by the execute-phase orchestrator through /gsd-secure-phase, at ASVS L1 depth: 49 threats, 0 open. Not a named human's acceptance.

## Security Audit 2026-12-23

| Metric | Count |
|---|---|
| Threats found | 49 |
| Closed | 49 |
| Open | 0 |

## Security Audit 2026-12-23

| Metric | Count |
|---|---|
| Threats found | 49 |
| Closed | 48 |
| Open | 1 |

## Security Audit 2026-12-25

| Metric | Count |
|---|---|
| Threats found | 78 |
| Closed | 76 |
| Open | 2 |
