---
phase: "49"
slug: "safe-runs-recovery-and-claim-check"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-17"
---

# Phase 49 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Checked on 2026-12-17 at HEAD cfc80661 by the execute-phase orchestrator (ASVS L1, block_on: high). This was a search and read of the code for each mitigation. No separate auditor agent ran: the workflow skips it at L1 when no threat is open. The register comes from the seven plans' `<threat_model>` blocks, written at plan time. The two SUMMARYs with a Threat Flags section (49-01, 49-02) report none.

---

## Trust Boundaries

| Boundary | Description | Plan |
|----------|-------------|------|
| agent -> run-bounded argv | the command and its arguments come from an agent and are untrusted | 49-01 |
| repository config -> run-bounded | `.grugops/factory.config.json` is user content and may be malformed | 49-01 |
| run-bounded -> OS process control | kill and systemd calls act on real processes | 49-01 |
| generator constant -> adapter text | pointer text becomes instruction text in every adapter | 49-02 |
| spawned agent -> shared context | a problem report is agent-written text the Orchestrator and a human read | 49-02 |
| host environment -> claim.md | `CLAUDE_PID` and `CLAUDE_CODE_SESSION_ID` are read from the session's environment and written into a committed file | 49-03 |
| committed queue -> sweep | `claim.md` in a cloned repository may come from another machine or be hand-edited | 49-03 |
| sweep -> OS | `process.kill(pid, 0)` asks the OS about a pid read from a file | 49-03 |
| repository working tree -> salvage commit | arbitrary files, possibly secrets, enter a git object | 49-04 |
| ambient environment -> git | inherited `GIT_*` variables could redirect git | 49-04 |
| task id -> branch name | a queue name becomes part of a ref | 49-04 |
| human answer -> removal | the answer chooses what is deleted | 49-05 |
| filesystem layout -> worktree list | `.claude/worktrees` could be a link or hold foreign worktrees | 49-05 |
| time between listing and answer | another session can change the worktrees | 49-05 |
| context notes -> state-check output | `by`, folder and id values are file content printed to a terminal | 49-06 |
| queue records -> referenced set | a subtask's `ref:` line decides what is reported | 49-06 |
| marker on disk -> doctor and writeMarker | `.grugops/install.json` may come from another machine or be hand-edited | 49-07 |
| recorded path -> terminal | kit root text is printed in the closing notes | 49-07 |
| kit home -> target | installed runnables run in the user's repository | 49-07 |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-49-01 | Tampering / Elevation | run-bounded child spawn (49-01) | high | mitigate | Exec form with the shell option off; `--` separates run-bounded's flags from the command; arguments are passed as an array and never joined (Task 1 step 4, prohibition test). Evidence: `scripts/runnable-ref/run-bounded.ts:601-602` spawns with `shell: false` and an argument array | closed |
| T-49-02 | Denial of service | process tree on non-systemd POSIX (49-01) | medium | accept | A grandchild that calls setsid leaves the process group and survives the group kill; recorded as a residual in the header contract; the systemd branch kills the whole scope | closed |
| T-49-03 | Tampering | process-group kill (49-01) | medium | mitigate | Amended by plan 49-15 (gap-closure round 1, D-25): run-bounded's own stops (the time limit, the memory limit, a forwarded signal, an unexpected error) still send the group kill only while its child is unreaped, so its pid and group id cannot have been reused. `--stop-left` sends it after the reap only while a process the handle names, with the same start time, is still in that group, and it refuses a group whose leader still runs and the caller's own group; an empty group is never signalled. No kill by name ever. Evidence: `run-bounded.ts:648,662` send the group kill only while `!childReaped`; in `--stop-left`, `run-bounded.ts:817` refuses the caller's own group, `:820` a group whose leader still runs, `:824` answers an empty group with `nothing left`, `:825-826` refuse a group no witness proves, and only then `:831` sends the kill; `bounded-run-model.ts:388,405` refuse a group handle of 0 or 1; no `pkill` or `killall` (`run-bounded.test.ts:349`). Residual: a witness that left the group and joined it again, or a pid reused in the moment between the proof and the signal | closed |
| T-49-04 | Denial of service | `bounded_run` values (49-01) | medium | mitigate | Amended by plan 49-14 (gap-closure round 1, WR-07, WR-08): parseBoundedRunConfig never throws; it gives the built-in number for a missing file, object or key, and falls back per key, with a note, only for an unusable default; it refuses with exit 125 a file that is not JSON, a top level or `bounded_run` that is not an object, and an unusable ceiling, so no damaged file raises a ceiling; every time value is at most 2147483 s (BOUNDED_RUN_MAX_SECONDS, about 24.8 days). The validator refuses out-of-range values; requested limits above the ceiling are refused (D-02, D-03). Evidence: `scripts/bounded-run-model.ts:112,115,118,132` refuse a damaged file and `scripts/bounded-run-model.ts:130,179,220` apply the maximum; `run-bounded.ts:528` turns a refusal into exit 125 before anything starts; `run-bounded.ts:195,201,238` refuse a limit above the maximum or the ceiling; `scripts/validate-agent-factory.ts:997`; tests in `scripts/bounded-run-model.test.ts` and `scripts/runnable-ref/run-bounded.test.ts` (plan 49-14) | closed |
| T-49-05 | Denial of service | failed systemd units (49-01) | low | mitigate | Amended by plan 49-15 (gap-closure round 1, D-25): `reset-failed` runs after every kill and after every scoped run that left nothing running, each time after `systemctl --user stop`, until systemd no longer lists the unit (IN-01). A scope a run left running is reset by `--check-left` once it has ended, or by `--stop-left`; until one of them runs, a scope systemd ended at its time limit stays listed as failed. Evidence: `run-bounded.ts:600-602` (endScope) runs `stop` and then `reset-failed`; `:1053` runs it in every finish unless a leftover was reported (`:1122`), and `:419` after an unexpected error that killed the tree; `:916` clears an ended scope in `--check-left`, and `:921,926` in `--stop-left` | closed |
| T-49-06 | Tampering | PROBE_POINTER rendering (49-02) | medium | mitigate | A fixed literal in install/host-tools.ts; no config, argv or environment value reaches it (T-34-13 rule); freshness:adapters proves committed adapters match. Evidence: `install/host-tools.ts:328`; rendered at `scripts/generate-role-adapters.ts:602,640` | closed |
| T-49-07 | Repudiation | background commands at hand-back (49-02) | low | accept | Amended by plan 49-15 (gap-closure round 1, D-25): on the systemd scope route the scope's time and memory limits still end a process a routed command left running; off it, such a process has no limit until the Orchestrator acts on the reported handle. run-bounded names every leftover it can see with a handle and stops none; the agent and Orchestrator text that acts on it is plan 49-16. This residual follows the user's decision D-25. Evidence: `run-bounded.ts:1116-1117` print the `left running:` line before the last line (`:763,771` off the scope route, `:891,897` on it); `bounded-run-model.ts:448` names which limit applies | closed |
| T-49-08 | Information disclosure | problem-report body (49-02) | low | mitigate | The protocol tells the agent to leave secrets and credentials out; the note passes the same admission as every note. Evidence: `agent-factory/roles/_role-switch-protocol.md:50` | closed |
| T-49-09 | Spoofing | docs method status (49-02) | low | mitigate | No method is marked verified without a live run; host settings are checked against vendor docs first. Evidence: `docs/usage.md:38` onwards: only run-bounded on Linux is called tested (49-02-SUMMARY.md) | closed |
| T-49-10 | Tampering | session and pid values in claim.md (49-03) | high | mitigate | Closed grammars (session `^[A-Za-z0-9._:-]{1,128}$`, pid `^[1-9][0-9]{0,9}$` at most 2147483647) else `unknown`; the CR-02 newline guard covers the three lines; a second line of any of them is a tampered record, read as `unknown`. Evidence: `scripts/runnable-ref/claim.ts:247-263` | closed |
| T-49-11 | Denial of service | pidLiveness (49-03) | medium | mitigate | Only grammar-checked pids reach `process.kill`; any unexpected error reads as `unknown`, never as dead. Evidence: `claim.ts:268-283`: grammar check first, any other error reads `unknown` | closed |
| T-49-12 | Spoofing | a forged or reused pid (49-03) | medium | accept | A pid that reads alive (EPERM included) is `live` and goes to a human; a forged dead pid on the same host can make a live claim look dead, which leads to a salvage snapshot (non-destructive) and a re-spawn; the environment is the session's own, recorded as a residual | closed |
| T-49-13 | Information disclosure | host id in a committed queue (49-03) | medium | mitigate | sha256 with a fixed prefix, 16 hex; the raw hostname is never written (D-09); a guessable common hostname remains a low residual. Evidence: `claim.ts:251` | closed |
| T-49-14 | Elevation of privilege | release without a human (49-03) | medium | accept | Workflow 17 allows `release` only on a named human's word, recorded as a `decision` note naming the human; instruction-level, as every queue rule is | closed |
| T-49-15 | Tampering | hand-edited record claiming this machine (49-03) | low | accept | An agent can edit files; the claim rules are an instruction backstop, not a boundary (claimOwnerRefusal comment) | closed |
| T-49-16 | Tampering | working tree and real index (49-04) | high | mitigate | Temporary `GIT_INDEX_FILE` in an mkdtemp directory; `GIT_OPTIONAL_LOCKS=0`; no checkout, stash, reset or clean argument exists in the source (negative gate); byte-identity tests. Evidence: `scripts/runnable-ref/recover.ts:127,391`; a search for checkout, stash, reset, clean, `--force` and `-D` arguments finds none | closed |
| T-49-17 | Tampering | inherited `GIT_DIR`, `GIT_WORK_TREE`, `GIT_INDEX_FILE` (49-04) | high | mitigate | recoverGitEnv drops every `GIT_*` name before adding its own; a test sets `GIT_DIR` elsewhere and sees no effect. Evidence: `recover.ts:122,345`; the test is in the 49-04 suite | closed |
| T-49-18 | Tampering / Injection | branch name from the task id (49-04) | medium | mitigate | isSafeQueueName, then `check-ref-format --branch`; exec form; `update-ref` with an empty old value creates only. Evidence: `recover.ts:115,142` and its `update-ref` call with an empty old value | closed |
| T-49-19 | Information disclosure | untracked secrets in a salvage commit (49-04) | medium | mitigate | Ignored files are never added and are named instead; the branch stays local; Workflow 17 forbids pushing it. Evidence: `recover.ts:15,57` names ignored files and does not add them; Workflow 17 step 4 forbids a push | closed |
| T-49-20 | Tampering | symlinked `.claude/worktrees` (49-04) | medium | mitigate | lstat refusal and realpath containment before any worktree is touched. Evidence: `recover.ts:400,479-505` | closed |
| T-49-21 | Repudiation | salvaged edit treated as verified (49-04) | medium | mitigate | Fixed salvage identity on the commit; `unverified` in its subject; the note is an `observation` with low confidence. Evidence: `recover.ts:121,135-137`; Workflow 17 step 4 (observation, low confidence) | closed |
| T-49-22 | Tampering (data loss) | ignored files in a worktree (49-05) | high | mitigate | A worktree holding any ignored file is refused before `worktree remove` can delete it (M11); tested with a planted ignored file. Evidence: `recover.ts:227`; test in the recover-model suite (`ignored files (secret.env)`) | closed |
| T-49-23 | Tampering (data loss) | unmerged commits, uncommitted edits (49-05) | high | mitigate | Refused unless another local branch or remote-tracking ref contains HEAD; uncommitted edits refused; no force flag; `branch -d` only. Evidence: `recover.ts:569,586,634,640`: no force flag, `branch -d` only | closed |
| T-49-24 | Tampering | symlinked or outside worktrees (49-05) | medium | mitigate | lstat refusal of a linked `.claude` or `worktrees`; realpath containment; outside worktrees never printed. Evidence: `recover.ts:479-505` | closed |
| T-49-25 | Tampering (TOCTOU) | list changes before the answer (49-05) | medium | mitigate | The fingerprint of the numbered list must match at removal; each chosen worktree is re-checked just before removal; git itself refuses a dirty worktree without force. Evidence: `recover.ts:650` compares the fingerprint; `removeWorktree` reads the worktree again before removal | closed |
| T-49-26 | Elevation of privilege | removal without a human (49-05) | medium | mitigate | Workflow 17 removes only on the human's answer; `remove` requires an explicit answer and fingerprint; no answer removes nothing. Evidence: Workflow 17 step 5; `recover.ts` `removeWorktrees` requires an answer and a fingerprint | closed |
| T-49-27 | Tampering | terminal output of note fields (49-06) | medium | mitigate | Every UNQUEUED line goes through state-check's existing output sanitizer, like ROLLABLE and TRACE lines; only sealed notes are read. Evidence: `scripts/runnable-ref/state-check.ts:3577-3581` passes all three fields through `printable` | closed |
| T-49-28 | Repudiation | an agent edits a done record to hide its note (49-06) | low | accept | UNQUEUED is a report, not enforcement (ROADMAP note); an agent can edit files, as every queue rule already records | closed |
| T-49-29 | Denial of service | many context folders (49-06) | low | accept | The read uses the existing bounded context readers and the record ceilings; no new unbounded read | closed |
| T-49-30 | Tampering | recorded kitRoot (49-07) | medium | mitigate | The path is only stat'ed and read through readUserFile, never executed or written through; a non-resolving value is replaced by this run's kit root, with a note. Evidence: `install/install.ts:2570,7770-7783` | closed |
| T-49-31 | Information disclosure | absolute home paths in install.json (49-07) | low | mitigate | Documented as per machine, best left out of git; the installer adds no ignore rule (a behaviour change for a human to approve). Evidence: `install/README.md:1709`; no ignore rule added | closed |
| T-49-32 | Tampering | closing-note path text (49-07) | low | mitigate | printableLine removes control and bidirectional format characters before printing. Evidence: `install/install.ts:2805,11323` | closed |
| T-49-33 | Tampering | installed runnables (49-07) | medium | mitigate | Rows copy the committed `.js` byte for byte and record them in the ledger; uninstall removes only recorded, unedited copies, as for every RUNNABLES row. Evidence: `install/install.ts:7496,7499`; `install/uninstall.ts:2957,2959` | closed |
| T-49-34 | Spoofing | host id shared by two machines with the same hostname (49-03) | medium | accept | D-09 (locked) makes the host id a hash of the hostname alone and D-08 (locked) fixes the record to three new fields, so a claim from a second machine with the same name reads as this machine's; its pid usually names no process here, so it reads `dead`, which leads to a salvage snapshot (non-destructive) and a re-spawn. Today's session start already re-spawns every claim not on a `kept` or `left` line, whatever its origin, so this is no worse than today; a container whose hostname changes per run reads `foreign`, the safe direction. A per-machine random id would amend D-09, a named human's call; recorded in the Workflow 17 residual sentences (49-RESEARCH.md Q3, accepted) | closed |
| T-49-SC | Tampering | npm/pip/cargo installs (all plans) | high | accept | No package is installed; `package.json` and `package-lock.json` are unchanged since 4b4f2d0d | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-49-01 | T-49-02 | A grandchild that calls setsid leaves the process group and survives the group kill; recorded as a residual in the header contract; the systemd branch kills the whole scope | plan-time disposition `accept`; no separate human acceptance recorded | 2026-12-17 |
| AR-49-02 | T-49-07 | Amended by plan 49-15 (gap-closure round 1, D-25): on the systemd scope route the scope's time and memory limits still end a process a routed command left running; off it, such a process has no limit until the Orchestrator acts on the reported handle. This residual follows the user's decision D-25 | the user's decision D-25 (gap-closure round 1, 2026-12-17: report leftovers to the Orchestrator, which decides whether to stop them or when to check on them) | 2026-12-17 |
| AR-49-03 | T-49-12 | A pid that reads alive (EPERM included) is `live` and goes to a human; a forged dead pid on the same host can make a live claim look dead, which leads to a salvage snapshot (non-destructive) and a re-spawn; the environment is the session's own, recorded as a residual | plan-time disposition `accept`; no separate human acceptance recorded | 2026-12-17 |
| AR-49-04 | T-49-14 | Workflow 17 allows `release` only on a named human's word, recorded as a `decision` note naming the human; instruction-level, as every queue rule is | plan-time disposition `accept`; no separate human acceptance recorded | 2026-12-17 |
| AR-49-05 | T-49-15 | An agent can edit files; the claim rules are an instruction backstop, not a boundary (claimOwnerRefusal comment) | plan-time disposition `accept`; no separate human acceptance recorded | 2026-12-17 |
| AR-49-06 | T-49-28 | UNQUEUED is a report, not enforcement (ROADMAP note); an agent can edit files, as every queue rule already records | plan-time disposition `accept`; no separate human acceptance recorded | 2026-12-17 |
| AR-49-07 | T-49-29 | The read uses the existing bounded context readers and the record ceilings; no new unbounded read | plan-time disposition `accept`; no separate human acceptance recorded | 2026-12-17 |
| AR-49-08 | T-49-34 | D-09 (locked) makes the host id a hash of the hostname alone and D-08 (locked) fixes the record to three new fields, so a claim from a second machine with the same name reads as this machine's; its pid usually names no process here, so it reads `dead`, which leads to a salvage snapshot (non-destructive) and a re-spawn. Today's session start already re-spawns every claim not on a `kept` or `left` line, whatever its origin, so this is no worse than today; a container whose hostname changes per run reads `foreign`, the safe direction. A per-machine random id would amend D-09, a named human's call; recorded in the Workflow 17 residual sentences (49-RESEARCH.md Q3, accepted) | plan-time disposition `accept`; no separate human acceptance recorded | 2026-12-17 |
| AR-49-09 | T-49-SC | No plan installs a package, and both package files are unchanged since 4b4f2d0d. | plan-time disposition `accept`; no separate human acceptance recorded | 2026-12-17 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-17 | 35 | 35 | 0 | execute-phase orchestrator (/gsd-secure-phase 49) |
| 2026-12-18 | 35 | 35 | 0 | plan 49-14 amendment of T-49-04 (no audit run) |
| 2026-12-18 | 35 | 35 | 0 | plan 49-15 amendment of T-49-03, T-49-05, T-49-07 (no audit run) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-17
