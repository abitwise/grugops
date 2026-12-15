---
phase: 47-universal-consultant
plan: 19
subsystem: host-adapters
tags: [antigravity, launch-agent, guard_host_spawn, hostSpawnFindings, gap-closure]
requires:
  - phase: 47-universal-consultant
    provides: "47-10 guard_host_spawn and hostSpawnFindings; 47-16 live-run record GAP-47-16-AG"
provides:
  - "Antigravity launch agent with an explicit tools list including invoke_subagent"
  - "guard_host_spawn check on the Antigravity launch agent's tools list and subagent: false"
  - "hostSpawnFindings wildcard findings on every tool-list host, and a Pi missing-tools finding (WR-01)"
  - "OPENCODE_LAUNCH_PERMISSIONS comment matching the 2026-12-03 OpenCode live record (IN-01)"
affects: [47-25 Antigravity live rerun, install/README.md Antigravity section]
actuals:
  tokens: 13354
  tasks: 3
  commits: 5
plan_head_before: 5d61add4a780cad573d4f3be0c5322ee45b05d7f
plan_head_after: 170a1e5aab00b7ea2282a4f841252fc870077826
tech-stack:
  added: []
  patterns:
    - "A launch agent's spawn tool is held by a guard reading the registry row's launchAgent, failing closed on an absent file"
    - "A wildcard tool token is a finding before the spawn-name check: the reader fails closed on a form it does not expand"
key-files:
  created: []
  modified:
    - scripts/generate-host-entries.ts
    - scripts/generate-host-entries.js
    - scripts/generate-host-entries.test.ts
    - .agents/agents/grugops-orchestrator.md
    - scripts/check-foundation-guards.ts
    - scripts/check-foundation-guards.js
    - scripts/check-foundation-guards.test.ts
    - scripts/host-subagents.ts
    - scripts/host-subagents.js
    - scripts/host-subagents.test.ts
    - install/README.md
key-decisions:
  - "Antigravity launch agent tools are exactly [read_file, edit_file, write_file, run_command, invoke_subagent], each name as antigravity.google/docs/subagents/?tab=cli showed it on 2026-12-05; send_message (named in the page's example) and no listing/search tool were added"
  - "frontmatterProblem admits one more canonical form, a flow list of lower-case tool names (^\\[[a-z][a-z_]*(, [a-z][a-z_]*)*\\]$); every other bracket value stays refused"
  - "antigravityLaunchFindings lives in host-subagents.ts beside openCodeLaunchFindings, reusing frontmatterKeys, singleValue and toolNames"
  - "Any tools token holding * is a host-spawn finding on copilot, antigravity and pi; a Pi role file with no tools key is a finding"
patterns-established:
  - "Launch-agent spawn-tool guard: registry launchAgent -> findings function in host-subagents.ts -> guard_host_spawn PASS/FAIL naming the file"
requirements-completed: [HOST-02, HOST-05, HOST-06]
coverage:
  - id: D1
    description: "The committed Antigravity launch agent lists read_file, edit_file, write_file, run_command and invoke_subagent, keeps mainAgent: true and subagent: false, and a scripted install writes the same file"
    requirement: HOST-06
    verification:
      - kind: unit
        ref: "scripts/generate-host-entries.test.ts#the Antigravity CLI launch agent renders name, description, tools, mainAgent: true, subagent: false, in that order, then POINTER_LINE and no arguments line"
        status: pass
      - kind: integration
        ref: "npm run freshness:host-entries && node install/install.js --antigravity --yes --target <scratch git repo> && cmp .agents/agents/grugops-orchestrator.md <scratch>/.agents/agents/grugops-orchestrator.md"
        status: pass
    human_judgment: false
  - id: D2
    description: "Antigravity honors the tools list on a live run, so the Orchestrator can start a role agent"
    requirement: HOST-06
    verification: []
    human_judgment: true
    rationale: "Needs a named human's live rerun on Antigravity CLI (plan 47-25); the vendor page does not say whether an explicit list replaces a primary agent's default set"
  - id: D3
    description: "guard_host_spawn fails red, naming the file, when the Antigravity launch agent has no tools key, lacks invoke_subagent, sets subagent: true or is absent"
    requirement: HOST-02
    verification:
      - kind: integration
        ref: "scripts/check-foundation-guards.test.ts#guard_host_spawn (47-10) (31 tests, 5 new or changed)"
        status: pass
      - kind: other
        ref: "node scripts/check-foundation-guards.js (ALL CHECKS PASSED)"
        status: pass
    human_judgment: false
  - id: D4
    description: "hostSpawnFindings reports a * tools token on copilot, antigravity and pi, and a Pi role file with no tools key; every committed role file still returns []"
    requirement: HOST-02
    verification:
      - kind: unit
        ref: "scripts/host-subagents.test.ts#hostSpawnFindings: wildcards and Pi's missing tools key (47-19, WR-01)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The OPENCODE_LAUNCH_PERMISSIONS comment states the 2026-12-03 OpenCode v2.4.4 live result and its step-4 denial (IN-01)"
    verification:
      - kind: other
        ref: "grep -c 'until a live OpenCode run (plan 47-16)' scripts/generate-host-entries.ts -> 0; npm run freshness:host-entries -> 0 byte differences"
        status: pass
    human_judgment: false
duration: 50min
completed: 2026-12-05
status: complete
---

# Phase 47 Plan 19: Antigravity launch agent tools list Summary

**The Antigravity launch agent now lists `[read_file, edit_file, write_file, run_command, invoke_subagent]`, taken from antigravity.google/docs/subagents on 2026-12-05. `guard_host_spawn` fails red when that list or `subagent: false` is missing, and `hostSpawnFindings` now reports wildcard tool grants and a Pi role file with no `tools` key.**

## Performance

- **Duration:** 50 min
- **Started:** 2026-12-05T20:03:41Z
- **Completed:** 2026-12-05T20:54:17Z
- **Tasks:** 3
- **Files modified:** 11

## Accomplishments

- GAP-47-16-AG, code half: the generator's `LAUNCH_SHAPES.antigravity` gains `tools` between `description` and `mainAgent`. The regenerated `.agents/agents/grugops-orchestrator.md` carries it, and a scripted `install --antigravity` into a scratch git repository writes a file byte-equal to the committed one (`cmp` exit 0).
- `frontmatterProblem` admits a flow list of lower-case tool names as one more canonical value form. `[Read_File]`, `[read_file,edit_file]`, `[read_file, ]` and `[read_file]x` are refused, each by name.
- `guard_host_spawn` has a new check. It passes only when the Antigravity launch agent has one `tools` value that names every `HOST_SPAWN_TOOLS.antigravity` tool, and sets `subagent: false`. An absent or unreadable file fails closed and is named. The PASS line names `invoke_subagent`.
- WR-01 closed: any `tools` token holding `*` is a finding on Copilot, Antigravity and Pi. A Pi role file with no `tools` key is also a finding. All 104 committed role files across these hosts and OpenCode still return `[]`.
- IN-01 closed, generator part: the OpenCode permissions comment now records the 2026-12-03 v2.4.4 pass and the step-4 denial ("OpenCode general denied: yes").

## Vendor page check (Task 1 step 1)

- **Page:** https://antigravity.google/docs/subagents/?tab=cli, fetched 2026-12-05 with curl (HTTP 200, no redirect).
- **Names it shows:** the frontmatter table lists `tools` as `string[]`, default `[]`, "Explicit list of tools permitted for this subagent (for example, read_file, edit_file, write_file, run_command)". The page says "The parent agent calls the invoke_subagent tool to spawn a new concurrent session". Its `code-auditor.md` example also lists `send_message`. The page names no directory-listing or search tool, so none was added.
- **Replace or add?** The page does not say whether an explicit `tools` list replaces a primary agent's default tool set or adds to it. It describes `tools` only as the tools "permitted for this subagent", with default `[]`. Yet the 2026-12-03 primary session with no `tools` key still had six tools, so `[]` was not the effective set there. Whether the list replaces the default set is therefore `UNKNOWN - verify` until plan 47-25.
- **Tools the 2026-12-03 session had that the new list leaves out:** `search_web`, `generate_image`, `manage_task`, `send_message` and `schedule`. (`read_file` is kept.) If the list replaces the default set, the Orchestrator on Antigravity loses these five. `send_message` is the likeliest to matter: the page names it, and the old session used it to message agents that already have a conversation ID. The plan's exact list was kept because a tool name the plan did not ask for was not added without a decision. If the 47-25 rerun shows the Orchestrator needs `send_message`, add it to `ANTIGRAVITY_LAUNCH_TOOLS`. The page shows the name.
- **Known issue on the page:** "Specifying an unmapped or misspelled tool name in the tools list may cause the subagent process to hang". Every name in the list is copied from the page.

## Task Commits

1. **Task 1: launch agent tools list (tracer)** - `6b590788` (feat). Tracer gate: the run is interactive, `human_verify_mode` is end-of-phase, and the verify is automated only. Both verify commands passed on re-run, so expansion went ahead with no checkpoint.
2. **Task 2: guard_host_spawn holds the list (TDD)** - `32df3f00` (test, RED), `52361446` (feat, GREEN)
3. **Task 3: wildcards, Pi tools key, OpenCode comment (TDD)** - `ac77465a` (test, RED), `170a1e5a` (feat, GREEN)

## TDD evidence

- **Task 2, RED:** 5 tests failed before the check existed. One was the live-tree CONTROL, now expecting the Antigravity PASS line. The other four were the RED plants: no `tools` key, no `invoke_subagent`, `subagent: true`, and the file deleted. The target test, "the Antigravity launch agent's tools list without invoke_subagent fails, naming the file and the tool", failed on its planned `toContain(FAIL … lacks invoke_subagent)` assertion (line 15973), not on setup. The `tdd-red-evidence` classifier returned `INVALID_RED (invalid_record)` with "Non-TAP data in report / Malformed TAP". The cause is vitest's tap and tap-flat reporters: they print the guard's multi-line assertion message unindented inside the YAML block. This semantic assessment is recorded instead. `workflow.tdd_mode` is false for this project, so no gate was bypassed.
- **Task 2, acceptance criterion 2:** I removed the step-1 check (block commented out, rebuilt) and ran `-t guard_host_spawn`: **5 failed | 26 passed**, the same five tests. I then restored the check, and the rebuilt `.js` matched the saved build byte for byte (`cmp`).
- **Task 3, RED:** 7 failed, 1 passed (the committed-files CONTROL). The classifier returned `RED_EVIDENCE_OK (target_test_failed)` for `copilot tools: ["*"] returns one finding naming the wildcard`. The assertion was "expected [] to have a length of 1 but got +0", so it failed on the planned behavior.
- **GREEN:** `-t guard_host_spawn` 31/31 passed. `host-subagents.test.ts` plus the guard tests with `-t spawn`: 46/46 passed.

## Verification run

- `npm run build && npx vitest run scripts/generate-host-entries.test.ts scripts/host-entries-freshness.test.ts install/host-entries.test.ts`: 160 passed.
- Install end-to-end: `freshness:host-entries` showed 7 entries and 0 byte differences. Install exited 0 and `cmp` exited 0.
- `node scripts/check-foundation-guards.js`: ALL CHECKS PASSED. `freshness:host-entries`, `typecheck` and `freshness` (105 committed .js fresh) all exited 0.
- Acceptance greps: `^tools: [.*invoke_subagent` gives 1, `^subagent: false$` gives 1, and `invoke_subagent` in `.agents/agents/grugops-designer/agent.md` gives 0. Only the launch agent under `.agents/agents/` carries `invoke_subagent`. The guard section shows `invoke_subagent` on at least one line, the Copilot `["*"]` probe prints 1, and the OpenCode stale-phrase grep gives 0.
- `check:public-docs` and `check:banned-claims` fail in the main checkout because of the untracked `grugops-roadmap-proposal.md` at the repository root, which is not part of this plan. Both derive root markdown with `readdirSync`, so the file adds one document: 46 vs 45, and 304 vs 303. In a clean worktree at the same commit, with this plan's files copied in, both printed ALL CHECKS PASSED.
- **Regression run:** the full suite timed out at my 1500 s limit (exit 124) before it finished. I then ran all 62 test files that reference a changed module or file, in a clean worktree at HEAD: **7513 passed, 15 skipped, 0 assertion failures**. The one failing file, `scripts/freshness.test.ts`, could not clone because git cannot hard-link across devices from the scratch worktree. Run in the main checkout, it passed 13/13.
- Failures that predate this plan: in the partial full run, `install/installer-fs-census.test.ts` (1, on node v26.12.1) and `scripts/check-state-paths.test.ts` fail identically at base commit 5d61add4. The `check-banned-claims` and `check-public-docs-vocabulary` count failures come from the untracked root file above and pass in a clean worktree.

## Files Created/Modified

- `scripts/generate-host-entries.ts` / `.js`: `ANTIGRAVITY_LAUNCH_TOOLS`, the `tools` entry in `LAUNCH_SHAPES.antigravity`, `FLOW_TOOL_LIST` in `frontmatterProblem`, the cited shape comment, and the IN-01 OpenCode comment
- `scripts/generate-host-entries.test.ts`: launch-agent render case with the tools line, flow-list accept cases, and four refusal rows (table pin 33 to 37)
- `.agents/agents/grugops-orchestrator.md`: regenerated with the tools line
- `scripts/host-subagents.ts` / `.js`: `antigravityLaunchFindings`, wildcard and Pi missing-tools findings, and an updated `hostSpawnFindings` doc comment citing the Copilot page
- `scripts/host-subagents.test.ts`: 8 cases for WR-01
- `scripts/check-foundation-guards.ts` / `.js`: the Antigravity launch-agent check in `guardHostSpawn`
- `scripts/check-foundation-guards.test.ts`: mirror input, PREMISE, CONTROL PASS line, and four RED cases
- `install/README.md`: the launch agent's five fields, the tools list and its `UNKNOWN - verify` live effect

## Decisions Made

- The tool list follows the plan exactly. `send_message` is left out though the page names it; see the vendor page check above.
- The Copilot wildcard is cited from docs.github.com/en/copilot/reference/custom-agents-configuration (retrieved 2026-12-05): "Omit the tools property entirely or use tools: ["*"] to enable all available tools", and `<server>/*` enables all tools from one MCP server.
- The OpenCode comment records what the live run recorded (spawn path passed; the general agent was denied) and makes no claim beyond it.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Existing refusal row for a leading `[` changed its expected reason**
- **Found during:** Task 1
- **Issue:** The FM_REFUSALS row "a leading [" expected "does not start with a letter or a digit". `[value` now meets the flow-list rule first.
- **Fix:** That one row now expects "not a flow list of lower-case tool names". The value is still refused.
- **Files modified:** scripts/generate-host-entries.test.ts
- **Committed in:** 6b590788

**2. [Plan step location] `antigravityLaunchFindings` added to host-subagents.ts in Task 2**
- **Found during:** Task 2
- **Issue:** Task 2's file list does not name host-subagents.ts, but its action says "export one if needed".
- **Fix:** The new findings function sits beside `openCodeLaunchFindings` and reuses its readers. It was committed with Task 2's GREEN.
- **Committed in:** 52361446

**3. [Tooling] WebFetch was not available to this executor**
- **Fix:** I fetched both vendor pages with curl into the scratchpad, reduced them to text, and read them as data.

**Total deviations:** 3 (1 blocking test update, 1 file placement within plan latitude, 1 tooling substitution)
**Impact on plan:** None on scope; every prohibition held. There is no verified-live claim for Antigravity, no spawn tool in any Antigravity role file, and no tool name the page does not show.

## Issues Encountered

- The `tdd-red-evidence` classifier cannot parse vitest's TAP output when an assertion message spans unindented lines (Task 2). This is recorded above with a semantic assessment.
- The full suite did not finish within 1500 s. Coverage came from the 62-file targeted run.
- The untracked `grugops-roadmap-proposal.md` at the repository root reds two count-pinned doc gates in the main checkout. It is not part of this plan and was left untouched.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- Plan 47-25 can rerun the Antigravity live check. Pick `grugops-orchestrator` in `/agents` and confirm that the session lists `invoke_subagent`, `write_file` and `run_command`, and that it starts `grugops-designer`. Also note whether the five dropped default tools (`search_web`, `generate_image`, `manage_task`, `send_message`, `schedule`) are gone, which shows whether the list replaces the default set.

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-05*

## Self-Check: PASSED
