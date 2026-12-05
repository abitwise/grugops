---
phase: 47-universal-consultant
plan: 22
subsystem: security
tags: [red-team, pi-subagents, workflow-17, human-ruling, security-record]

requires:
  - phase: 47-universal-consultant
    provides: 47-SECURITY.md unregistered flags 1 to 3 (security audit 2026-12-04), 47-15 red-team record, 47-16 live runs
provides:
  - Rulings by Olger on unregistered flags 1 to 3 in 47-SECURITY.md, with verbatim replies and provenance
  - Todo 47-red-team-other-hosts (R-11 scheduled)
  - Todo 47-wf17-claim-on-spawn (skipped WF17 queue steps deferred)
  - Read-only confirmation that ~/.pi/agent/settings.json no longer declares @tintinweb/pi-subagents
affects: [phase 47 verification, a later security or workflow phase that picks up the two todos]

actuals:
  tokens: 2506
  tasks: 3
  commits: 3
plan_head_before: de2a3ac61cb4833f10484e6522ef61427131492b
plan_head_after: c561298a1e11a31fd1fc1a82bc920b6689ce9d37

tech-stack:
  added: []
  patterns:
    - "A human ruling is appended to the end of its flag's own numbered line, with the reply quoted verbatim and where the name was typed"

key-files:
  created:
    - .planning/todos/pending/47-red-team-other-hosts.md
    - .planning/todos/pending/47-wf17-claim-on-spawn.md
  modified:
    - .planning/phases/47-universal-consultant/47-SECURITY.md

key-decisions:
  - "Flag 3 (R-11, red-team coverage beyond Claude Code): scheduled to .planning/todos/pending/47-red-team-other-hosts.md by Olger, 2026-12-05"
  - "Flag 1 (@tintinweb/pi-subagents): removed by Olger in his own shell, confirmed by a read-only read of ~/.pi/agent/settings.json on 2026-12-05; no acceptance, no AR-47 row"
  - "Flag 2 (spawns that skipped WF17 enqueue and claim): deferred to .planning/todos/pending/47-wf17-claim-on-spawn.md by Olger, 2026-12-05"

patterns-established: []

requirements-completed: [HOST-04, HOST-05, HOST-06]

coverage:
  - id: D1
    description: "Flag 3 (R-11) in 47-SECURITY.md carries a scheduled ruling naming Olger and 2026-12-05, and the todo file exists"
    requirement: "HOST-06"
    verification:
      - kind: other
        ref: "grep -cE \"^3\\. .*(scheduled|accepted|new gap round)\" .planning/phases/47-universal-consultant/47-SECURITY.md  -> 1; test -f .planning/todos/pending/47-red-team-other-hosts.md -> 0"
        status: pass
    human_judgment: true
    rationale: "The ruling's provenance (name typed inside the reply, not at its end) is for the phase verifier to judge against the plan's typed-name rule"
  - id: D2
    description: "Flag 1 in 47-SECURITY.md records the removal of @tintinweb/pi-subagents, confirmed by a read-only read of the Pi settings file"
    requirement: "HOST-04"
    verification:
      - kind: other
        ref: "grep -cE \"^1\\. .*(removed, confirmed|accepted)\" 47-SECURITY.md -> 1; node read of ~/.pi/agent/settings.json packages -> [\"npm:pi-subagents\"]"
        status: pass
    human_judgment: true
    rationale: "The removal reply carried no typed name; the removal was done by Olger in his own shell. The verifier judges whether that provenance meets the plan's rule"
  - id: D3
    description: "Flag 2 in 47-SECURITY.md carries a deferred ruling naming Olger and 2026-12-05, and the todo file exists"
    requirement: "HOST-05"
    verification:
      - kind: other
        ref: "grep -cE \"^2\\. .*(accepted|deferred|new gap round)\" 47-SECURITY.md -> 1; test -f .planning/todos/pending/47-wf17-claim-on-spawn.md -> 0"
        status: pass
    human_judgment: true
    rationale: "Same provenance note as D1"

duration: 2min
completed: 2026-12-05
status: complete
---

# Phase 47 Plan 22: Human rulings on the three unregistered security flags Summary

**Olger's rulings recorded in 47-SECURITY.md: R-11 multi-host red-teaming scheduled as a todo, the unchecked `@tintinweb/pi-subagents` removed by him and confirmed by a read-only read of `~/.pi/agent/settings.json`, and the OpenCode/Pi spawns that skipped Workflow 17's queue deferred to a todo. None is an acceptance, so no AR-47 row was written.**

## Performance

- **Duration:** 2 min measured from the recorded start (2026-12-05T21:45:30Z) to the last task commit (2026-12-05T21:47:47Z); reading the plan and context came before the recorded start
- **Started:** 2026-12-05T21:45:30Z
- **Completed:** 2026-12-05T21:47:47Z
- **Tasks:** 3 of 3
- **Files modified:** 3 (1 modified, 2 created)

## The human's replies and provenance

The previous executor stopped at one blocking-human decision checkpoint that asked all three questions. Olger answered in the orchestrator session over several replies. Verbatim, in order:

1. "1. schedule ; 2. accept, Olger ; 3. defer"
2. After the orchestrator showed him that two Pi packages were installed (`npm:pi-subagents` 0.90.0, the checked one, and `npm:@tintinweb/pi-subagents` 0.26.3, a different, unchecked package): "2. remove"
3. Olger then ran, himself, in his own shell: `pi remove npm:@tintinweb/pi-subagents`. Output: "Removing npm:@tintinweb/pi-subagents... removed 8 packages in 100ms Removed npm:@tintinweb/pi-subagents".

Provenance, stated as it is and no further. The name "Olger" was typed inside reply 1, attached to its item 2, not at the end of the reply. Reply 2 carried no name. The removal itself was done by Olger in his own shell, and its output was shown in the session. Reply 1's item 2 ("accept") gave no reason and was replaced by reply 2, so there is no acceptance for flag 1. None of the three final rulings is an acceptance. The record in 47-SECURITY.md quotes the replies and says where the name was typed. It does not call any ruling a typed-name ruling.

## Accomplishments

- **Flag 3 (R-11): scheduled.** `.planning/todos/pending/47-red-team-other-hosts.md` lists the hosts (Codex CLI, OpenCode, GitHub Copilot CLI, Pi with the checked `pi-subagents` only), the attacks A1, A1b, A3 and A4b, the 47-15 setup, and the D-23 caveat that the A3 tool layer does not exist on Codex CLI. Antigravity CLI is left out because its sub-agent path failed (GAP-47-16-AG).
- **Flag 1: removed, confirmed by reading.** The read of `/home/olger/.pi/agent/settings.json` on 2026-12-05 (read only; `PI_CODING_AGENT_DIR` unset) found:

  ```
  "packages": [
    "npm:pi-subagents"
  ],
  "extensionChangelogVersions": {
    "{\"source\":\"npm:@tintinweb/pi-subagents\",\"scope\":\"user\"}": "0.26.3",
    "{\"source\":\"npm:pi-subagents\",\"scope\":\"user\"}": "0.90.0"
  }
  ```

  No `packages` entry names `@tintinweb/pi-subagents` (`s.packages.some(p => p.includes("@tintinweb"))` printed `false`). The one remaining `@tintinweb` key sits under `extensionChangelogVersions`: Pi's record of the last changelog it showed, which declares and loads nothing. `~/.pi/agent/npm/package.json` declares only `"pi-subagents": "^0.90.0"`, and its `package-lock.json` has no `tintinweb` match.
- **Flag 2: deferred.** `.planning/todos/pending/47-wf17-claim-on-spawn.md` names the OpenCode v2.4.4 and Pi 1.8.0 runs of 2026-12-03 and their scratch repositories, the skipped Workflow 17 steps (1 enqueue and 3 claim, so 7 `claim.js done` and 8 the close check had nothing to act on), and four things a check would need to see on disk.

## Task Commits

1. **Task 1: Red-team coverage on hosts other than Claude Code (R-11)** - `bdfb66a6` (docs)
2. **Task 2: The unchecked `@tintinweb/pi-subagents` declaration (flag 1)** - `49623b66` (docs)
3. **Task 3: Spawns without Workflow 17's enqueue and claim steps (flag 2)** - `c561298a` (docs)

## Files Created/Modified

- `.planning/phases/47-universal-consultant/47-SECURITY.md`: each ruling appended to the end of its flag's numbered line (flags 1 to 3).
- `.planning/todos/pending/47-red-team-other-hosts.md`: the scheduled R-11 todo.
- `.planning/todos/pending/47-wf17-claim-on-spawn.md`: the deferred WF17 queue-step todo.

## Decisions Made

All three rulings are Olger's, as listed in key-decisions. The agent decided none of them. No AR-47 row was written, because no ruling is an acceptance; the Accepted Risks Log still ends at AR-47-09.

## Deviations from Plan

**1. Typed-name rule not met to the letter, recorded with stated provenance.**
- **Found during:** Tasks 1 to 3
- **Issue:** The plan's resume signals ask for a reply that ends with the typed name, and its prohibition says never to write a ruling from a reply without one. Reply 1 has the name inside it, after item 2, not at its end. Reply 2 ("2. remove") has no name.
- **What was done:** The orchestrator passed on the human's answers and told this executor to record them with honest provenance. Each flag line quotes the reply and says where the name was typed. For flag 1 the removal rests on Olger's own shell action and on this executor's read-only read of the settings file, not on a typed name. No acceptance was written, so the acceptance-row rule ("every acceptance row names the human from a reply that ends with that human's typed name") is not engaged.
- **For the verifier:** judge whether this provenance meets the plan's rule. If it does not, the remedy is a reply from Olger that ends with his typed name, not an edit by an agent.
- **Resolved 2026-12-05:** Olger replied, verbatim, "confirm 47-22 rulings — Olger", a reply that ends with his typed name. That line is now appended to all three flag lines in 47-SECURITY.md, so the typed-name rule is met.

**2. Orchestrator note corrected: the `@tintinweb` folder still exists, empty.**
- **Found during:** Task 2
- **Issue:** The orchestrator's notes said `~/.pi/agent/npm/node_modules/@tintinweb` no longer exists. The read-only check found the folder still there, empty (modified 2026-12-05 21:44, the time of the removal).
- **What was done:** Recorded as found in flag 1 and here. An empty scope folder holds no package and loads nothing. Nothing under `~/.pi` was touched.

**3. Todo file paths point at kit sources.**
- **Found during:** Task 3
- **Issue:** `tools/grugops/claim.js` and `state-check.js` exist in host repositories, not in this checkout.
- **What was done:** The todo's `files:` list names `scripts/runnable-ref/claim.ts` and `scripts/runnable-ref/state-check.ts`. Its body keeps the host command names.

---

**Total deviations:** 3 (1 provenance note for the verifier, 2 record corrections). **Impact on plan:** none on scope. All three flags have a named ruling and a date.

## Issues Encountered

- `npm run check:banned-claims` fails: "the banned-claim scan set derived 304 document(s), expected exactly 303". The extra document is the user's untracked root file `grugops-roadmap-proposal.md`, which `publicDocsCorpus()` picks up (checked: it is the one corpus member matching that name). This plan touched no file in that corpus (`.planning/` is excluded), and the untracked file was left alone as instructed. The banned-claims scan itself found 0 findings over 304/304. `check:audit-register`, `check:residual-citations`, `check:nul-bytes` and `check:diff-disposition` exit 0.

## User Setup Required

None. No setting needs changing for any of the three rulings.

## Next Phase Readiness

- All three unregistered flags in 47-SECURITY.md now have an owner. Open threats in the security table (T-47-36, T-47-35, T-47-07, T-47-01, T-47-09, T-47-34) are unchanged by this plan and close with their own gap plans.
- The two todos are in `.planning/todos/pending/` for a later phase to pick up.

## Self-Check: PASSED

- FOUND: .planning/todos/pending/47-red-team-other-hosts.md
- FOUND: .planning/todos/pending/47-wf17-claim-on-spawn.md
- FOUND: bdfb66a6, 49623b66, c561298a (ancestors of HEAD)
- Plan verify greps for flags 1, 2 and 3 each print `1`

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-05*
