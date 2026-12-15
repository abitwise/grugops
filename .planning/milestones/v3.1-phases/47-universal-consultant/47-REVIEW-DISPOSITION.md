---
phase: 47
review: 47-REVIEW.md
titles: json
findings:
  - id: WR-09
    severity: warning
    disposition: fixed
    title: "The install guide's \"Degraded\" tier, and CLAUDE.md, still say the Antigravity spawn path failed and stays `UNKNOWN - verify`"
  - id: IN-12
    severity: info
    disposition: open
    title: "Workflow 19 step 13 says the refusal line starts with the lens-task clause, but `claim.js` puts the cannot-judge clause first"
  - id: IN-13
    severity: info
    disposition: open
    title: "A same-folder sibling with a malformed `consult:` line is reported as an open lens task"
  - id: IN-14
    severity: info
    disposition: open
    title: "\"Fix that file, then claim again\" gives the Orchestrator no route for a claim record it cannot judge"
  - id: IN-15
    severity: info
    disposition: open
    title: "The install guide still calls the Antigravity `tools` list unproven on a live run, while the same section records two runs that used it"
  - id: IN-06
    severity: info
    disposition: open
    title: "Workflow 17's claim contract was not updated for the new exit-1 `refused` line"
  - id: IN-07
    severity: info
    disposition: open
    title: "Two texts still give only the first Antigravity live run, and a code comment points at a plan that has since run"
  - id: IN-08
    severity: info
    disposition: open
    title: "The install guide's exit-code table does not list the new risk-pin `verify` cause"
  - id: IN-09
    severity: info
    disposition: open
    title: "The vetted Pi source regexes are case-sensitive and reject a trailing slash"
  - id: IN-10
    severity: info
    disposition: open
    title: "Workflow 20's new sentence puts repository documents under rules written for upstream sources"
  - id: IN-11
    severity: info
    disposition: open
    title: "A retired Antigravity role folder is kept when the user already deleted its `agent.md`"
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "A lens task becomes permanently un-completable after a stale sweep re-claims it"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "`hostSpawnFindings` misses Copilot's wildcard tool grant, so the \"fail closed\" guard passes a file that can spawn"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "Workflow 19 tells a lens to write its answer with `--body-file`, but the consultant role has no file-write capability and forbids other shell use"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "The config reference says lens adapter stems in `models.roles` are refused, and does not document the lens precedence rule"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "`docs/usage.md` still says roles load one at a time on every non-Claude host, contradicting its own dispatch table"
  - id: WR-05
    severity: warning
    disposition: fixed
    title: "Install's Pi package check recognizes only `npm:pi-subagents` sources, and a named Pi install is then refused with no override"
  - id: WR-06
    severity: warning
    disposition: fixed
    title: "The synthesis gate keys on the base adapter, not on the synthesis task, so it also gates routing and single-mode claims and can deadlock two base-consultant subtasks of one folder"
  - id: WR-07
    severity: warning
    disposition: fixed
    title: "The gate's fail-closed scan is queue-wide, so one malformed subtask in any folder blocks every base-consultant claim, and the refusal names it as a lens task of the wrong folder"
  - id: WR-08
    severity: warning
    disposition: fixed
    title: "The start table and the generated Orchestrator page state the Antigravity CLI spawn path as working, after two failed live runs (partly re-opens WR-04)"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "Several new or edited texts still call every non-Claude spawn path `UNKNOWN - verify` after four were verified live"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "Retiring a stale Antigravity role file leaves its empty `grugops-<name>/` folder behind"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "The lens `not-done` line gives a short path and no reason; the `else` branch is mis-indented"
  - id: IN-04
    severity: info
    disposition: fixed
    title: "Workflow 19 panel step 11 (\"Read only your own subtask and the routing observation\") contradicts step 9"
  - id: IN-05
    severity: info
    disposition: accepted
    title: "The threads ignore rule is matched only by exact text, so equivalent user rules still get a block and a doctor WARN"
open: 11
total: 25
recorded: 2026-12-07T23:44:05.735Z
---

# Phase 47: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-09 | warning | fixed | plans 48-03 (0a52932a) and 48-13 (2de9ac29) |
| IN-12 | info | open | - |
| IN-13 | info | open | - |
| IN-14 | info | open | - |
| IN-15 | info | open | - |
| IN-06 | info | open | - (not in the current review) |
| IN-07 | info | open | - (not in the current review) |
| IN-08 | info | open | - (not in the current review) |
| IN-09 | info | open | - (not in the current review) |
| IN-10 | info | open | - (not in the current review) |
| IN-11 | info | open | - (not in the current review) |
| CR-01 | critical | fixed | plan 47-21 Task 1, commit facd6630 (a lens thread completes the task its `task:` line names through its own lens file; the claim-time bound is dropped); replayed by plan 47-26 Task 1, commit 6cde6470 (claim, thread, sweep, re-claim, thread kept, done: the lens task reaches done/) (not in the current review) |
| WR-01 | warning | fixed | plan 47-19 Task 3, commits ac77465a (RED) and 170a1e5a (GREEN): any `tools` token holding `*` is a finding on Copilot, Antigravity and Pi, and a Pi role file with no `tools` key is a finding (not in the current review) |
| WR-02 | warning | fixed | plan 47-23 Task 3, commit 83a3737c: Workflow 19 Panel step 10 gives `--body <text>` as the usual form and `--body-file <path>` only for a body already in a file (not in the current review) |
| WR-03 | warning | fixed | plan 47-20 Task 3, commits c980cf4b (RED) and 07119663 (GREEN): the config reference names lens adapter stems (`consultant-<lens>`) as admitted and states the lens precedence rule (not in the current review) |
| WR-04 | warning | fixed | plan 47-20 Tasks 1-2, commits baa5cc48, 469fb40c and 79c0e5ba: the `docs/usage.md` start table, C-28-027 and C-28-029 say the Orchestrator spawns from the generated role set, with the role switch only where sub-agents are off (not in the current review) |
| WR-05 | warning | fixed | plan 47-28 Task 1, commit f5c21298 (with the post-wave census fix 8a1b0c1e): install counts the checked pi-subagents package in every documented source form (`npm:`, `git:` and https). The named-Pi refusal stays, because D-25 and HOST-04 require it; the review's name-suffix match was not used because it would count an unchecked fork (not in the current review) |
| WR-06 | warning | fixed | plan 47-31 Task 1, commits 64c83ab4 (RED) and 0992d4a4 (GREEN): the synthesis gate is keyed on the subtask's own line `consult: synthesis`, and the base consultant adapter is only the second condition, so a routing or single-mode claim is never held and two marked subtasks never hold each other; plan 47-34 Task 1, commit f78602c3 (Workflow 19 Panel step 13 tells the Orchestrator to write `consult: synthesis`) (not in the current review) |
| WR-07 | warning | fixed | plan 47-31 Task 2, commits d80135fa (RED) and 7556e14b (GREEN): the fail-closed scan holds only a marked synthesis claim, and only on a file that could belong to its folder, and names that file by its path in its own clause, `<path> cannot be judged (<why>)`; plan 47-34 Task 1, commit f78602c3 (Workflow 19 Panel step 13 explains the cannot-judge refusal) (not in the current review) |
| WR-08 | warning | fixed | plan 47-30 Task 1, commit 19b1dfb8 (the catalog's launch-role sentence comes from `subagents.verifiedLive`); plan 47-30 Task 2, commit 67164962 (LIVE-5, and the docs/usage.md start row says `UNKNOWN - verify`) (not in the current review) |
| IN-01 | info | fixed | plan 47-19 Task 3, commit 170a1e5a (the `OPENCODE_LAUNCH_PERMISSIONS` comment); plan 47-20 Task 2, commit 469fb40c (`docs/how-it-works.md` and `subagent.frontmatter.md` name the four hosts verified live and keep `UNKNOWN - verify` for Antigravity CLI); plan 47-27 Task 2, commit cafa5a59 (the R3 note that 47-20 deferred no longer calls host loading unknown) (not in the current review) |
| IN-02 | info | fixed | plan 47-28 Task 2, commit 08362233 (with the post-wave fixes b4a6a268, 0582a898 and b54cff56): a retired Antigravity role's empty `grugops-<name>/` folder is removed with its file (not in the current review) |
| IN-03 | info | fixed | plan 47-21 Task 2, commits 3f9e83be (RED) and 7a048873 (GREEN): the lens `not-done` line names the full threads path and the reason, and the `else` branch is indented correctly (not in the current review) |
| IN-04 | info | fixed | plan 47-23 Task 3, commit 83a3737c: Workflow 19 Panel step 11 limits only what the lens reads of the consult's own files and does not limit step 9's sources (not in the current review) |
| IN-05 | info | accepted | The exact-text match is install's contract for its own rule; judging whether another `.gitignore` line covers the threads folder would need gitignore's full matching rules (negation, anchors, order), and a wrong guess would drop the block where it is needed; the extra block is harmless and the doctor line says what it checks; accepted by Olger, 2026-12-06 (47-27 Task 1 reply, verbatim: "IN-05: accept; keep — Olger") (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed` (the fix commit exists and its test or rerun passed), `skipped`, `deferred`, and `accepted` (a named human accepted it, with the reply quoted).

WR-09 and IN-12 to IN-15 come from the 2026-12-07 incremental review of gap-closure plans 47-30 to 47-34 (47-REVIEW.md, commit cccb95ac, diff since 287b14a3). WR-06 to WR-08 and IN-06 to IN-11 come from the 2026-12-06 re-review (commit 287b14a3), and CR-01, WR-01 to WR-05 and IN-01 to IN-05 from the first review (commit 1c64ce8a). IDs are numbered on so none is reused. Rows marked "not in the current review" keep their recorded disposition. IN-05's `accepted` row was dropped by the GSD disposition script on 2026-12-07, because its parser knows only `open`, `fixed`, `skipped` and `deferred`; it was restored by hand from the 2026-12-06 ledger, word for word. Check IN-05 after any rerun of that script.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
