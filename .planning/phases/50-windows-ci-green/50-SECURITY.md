---
phase: "50"
slug: "windows-ci-green"
status: draft
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 2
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
| T-50-33 | Repudiation | other kept skips in the four files | high | mitigate | each kept win32 skip has a W50 id at its site or condition and a TRIAGE row; a capability reason stays only after the probe showed it missing (50-07) | open |
| T-50-34 | Repudiation | kept install skips | high | mitigate | every kept win32 skip in the 14 files has a W50 id at its site or condition and a TRIAGE row; a capability reason stays only after a probe showed the capability missin... (50-08) | closed |
| T-50-35 | Elevation of privilege | scratch push | high | mitigate | pushes only to `win/50-skips`, never main, never force; only windows-probe.yml is started (D-12) (50-08) | closed |
| T-50-36 | Repudiation | kept skips in top-level scripts and hooks tests | high | mitigate | every kept win32 skip has a W50 id at its site or condition and a TRIAGE row; a capability reason stays only after a probe showed it missing; the graft case is pinned ... (50-09) | open |
| T-50-37 | Elevation of privilege | scratch push | high | mitigate | pushes only to `win/50-skips`, never main, never force; only windows-probe.yml is started (D-12) (50-09) | closed |
| T-50-38 | Elevation of privilege | scratch push | high | mitigate | pushes only to `win/50-skips`, never main, never force; only windows-probe.yml is started (D-12) (50-10) | closed |
| T-50-SC | Tampering | npm installs | low | accept | no package is added; `npm ci` installs only the committed lockfile, on the runner (all 12 plans) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

### Open threats (blocking)

Both have the same fault. On windows-latest, a whole test case prints a `SKIPPED` line and then `return`s, so the vitest report counts it `passed`. These cases have no W50 id and no 50-TRIAGE row. The evidence is ci run 51058299991 on `main` (head a0718dc7) and its Windows job 157647743100.

- **T-50-33** (the four 50-07 files): `install/install.test.ts:10674-10690` (B2). Line 10686 prints `SKIPPED B2 end-to-end ...` on the case-insensitive runner temp folder and line 10690 returns. The Windows report gives the case status `passed`. This also contradicts 50-07-SUMMARY's claim that no case in the four files returns early on win32.
- **T-50-36** (top-level scripts and hooks tests): each case below prints a `platform=win32` SKIPPED line and returns:
  - `scripts/claim.test.ts:301-311`
  - `scripts/claim.test.ts:420-432`
  - `scripts/check-platform-shapes.test.ts:807-820`
  - `scripts/check-nul-bytes.test.ts:286-290`
  - `scripts/nonblocking-reader-parity.test.ts:825-841`

  hooks/ has no such site.

The fix 50-07 used applies here: give each site a W50 id, a `ctx.skip` with the observed reason and a 50-TRIAGE row.

**Outside every stated mitigation, read literally (no threat opened; the fix should still cover them):**
- `install/record-truth.test.ts:453-457` (WINDOWS.md row 321)
- `install/host-entries.test.ts:832-842`
- `install/target-rules.test.ts:161-170`
- two partial arms in `install/ledger.test.ts`
- `install/installer-kit-home.test.ts`
- `install/installer-special-files.test.ts`

Whether the `scripts/frontmatter.test.ts` "loader rejects" lines are Windows-only is `UNKNOWN - verify`.

**Two threats closed on the narrower reading:** T-50-14 and T-50-19 were closed on their plans' own scope, which is the skips those plans added over reds. Read word for word ("Windows skips ... in install/", "Windows skips in scripts and hooks"), both would also be open, making threats_open 4.

The named human chose block-and-fix on 2026-12-22 (this session). The fix goes to a gap-closure plan.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-50-01 | T-50-03 | The vitest-report artifacts show test names, temp paths (`RUNNER~1`, `runneradmin`) and failure text from GitHub-hosted runners that hold no secret. Neither `ci.yml` nor `windows-probe.yml` uses a secret (grep for `secrets.` exits 1). The residual is disclosure of runner paths only. | UNKNOWN - verify (plan-time `accept` disposition in 50-01-PLAN; no named acceptance recorded) | 2026-12-20 |
| AR-50-02 | T-50-SC | The phase adds no package. `git diff --quiet f56198bc..HEAD -- package.json package-lock.json` exits 0, and `npm ci` installs only the committed lockfile. The supply-chain risk of the existing dependencies is unchanged by this phase. | UNKNOWN - verify (plan-time `accept` disposition in all 12 plans; no named acceptance recorded) | 2026-12-20 |
| TR-50-01 | T-50-12 (transfer) | On Windows, stopping run-bounded from outside leaves its command running; the time limit and tree kill still work. The residual is recorded at `scripts/runnable-ref/run-bounded.ts:83-85`, `docs/usage.md:38` and `.planning/todos/pending/windows-run-bounded-external-stop.md` (the candidate watchdog fix). | the named human at the 50-03 Task 2 checkpoint, option A (50-TRIAGE W50-T184/T185; 50-03-SUMMARY) | see 50-03-SUMMARY |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-22 | 39 | 37 | 2 | gsd-security-auditor (opus), ASVS L1, block_on high; evidence ci run 51058299991 |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [ ] `threats_open: 0` confirmed (2 open: T-50-33, T-50-36)
- [ ] `status: verified` set in frontmatter

**Approval:** pending (blocked on T-50-33 and T-50-36)
