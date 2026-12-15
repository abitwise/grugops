---
phase: 47-universal-consultant
plan: 05
subsystem: tooling
tags: [host-adapters, subagents, codex, antigravity, opencode, copilot, pi, toml, yaml, typescript]

requires:
  - phase: 47-universal-consultant
    provides: "47-02: the lens line Claude lens adapters carry, and AgentAdapterSpec.lens"
provides:
  - "HostSubagents { tool, adapterDir, requires } and a required `subagents` field on all six HOST_TOOLS rows, each with its source and retrieval date (D-30)"
  - "scripts/host-subagents.ts: SUBAGENT_CAPABILITIES, SUBAGENT_SHAPES, subagentShapeProblem, subagentFileRel, subagentBody, renderSubagent, tomlString, yamlString, GENERATED_COMMENT"
  - "Role sub-agent renders for Codex (.codex/agents/<name>.toml), Antigravity (.agents/agents/<name>/agent.md), OpenCode (.opencode/agents/<name>.md), Copilot (.github/agents/<name>.agent.md) and Pi (.pi/agents/<name>.md)"
affects: [47-06 models.hosts, 47-07 generator wiring, 47-08 catalog adapter tables, 47-10 committed-tree spawn guard, 47-11 installer ownership, 47-14 registration]

actuals:
  tokens: 22400
  tasks: 2
  commits: 2
plan_head_before: b9f8dcf25aa4eaec05a32b14afba781b98f31bd4
plan_head_after: 5bf2482a6df0448a8957980d74d8b796a79c69b2

tech-stack:
  added: []
  patterns:
    - "Open-text frontmatter values (description, model) go through one YAML escaping function; generator-typed values (names, modes, tool names, booleans, permission leaves) go through frontmatterProblem"
    - "Every TOML value goes through tomlString, always double-quoted, never a raw line break"
    - "Host tool allowlists map capability tokens to documented tool names only; a token with no documented name maps to [] and is recorded UNKNOWN - verify"

key-files:
  created:
    - scripts/host-subagents.ts
    - scripts/host-subagents.js
    - scripts/host-subagents.test.ts
  modified:
    - install/host-tools.ts
    - install/host-tools.js
    - install/host-tools.test.ts
    - scripts/check-foundation-guards.test.ts

key-decisions:
  - "The description and model of a YAML host render go through yamlString (backslash, quote and control characters escaped), not frontmatterProblem: every real role description holds `Use when: `, which frontmatterProblem refuses even inside quotes, so plan 47-07 could not have rendered any role"
  - "OpenCode's two expansion sequences (`!` + backtick, `@` + non-space) are still refused in escaped values, so a model string with `@` is refused at render time; plan 47-06's alphabet for models.hosts should account for it"
  - "renderSubagent and subagentFileRel refuse the coordinator's name (grugops-orchestrator) mechanically, so it can never be rendered as a host sub-agent (D-21)"
  - "Adapter names are held to lowercase letters, digits and `-`, role files to one plain .md name, and capability tokens to the six-token vocabulary; anything else is refused by name"
  - "Tool lists follow the capability vocabulary order, not the input order, so renders are deterministic; `plan` and `admit` give nothing on every host"

patterns-established:
  - "Host role sub-agent body: `Read \\`agent-factory/roles/<file>\\` now and act as that role.` + one space + KIT_ROUTE, then for a lens a blank line and the Claude adapter's own lens line"

requirements-completed: [HOST-01, HOST-02]

coverage:
  - id: D1
    description: "Every HOST_TOOLS row states its sub-agent tool, directory and required package; the spawn rows are exactly the Agent rows"
    requirement: HOST-01
    verification:
      - kind: unit
        ref: "install/host-tools.test.ts#HostTool.subagents: each host's own sub-agent tool and directory (plan 47-05, D-30)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Five host renders with golden output for a role and a lens adapter, documented paths, documented tool names only, model only when given, no effort or thinking field"
    requirement: HOST-01
    verification:
      - kind: unit
        ref: "scripts/host-subagents.test.ts#host shapes (47-05)"
        status: pass
      - kind: unit
        ref: "scripts/host-subagents.test.ts#host-subagents: paths and shapes (47-05 task 1)"
        status: pass
    human_judgment: false
  - id: D3
    description: "No role render grants a spawn on any host; OpenCode denies subagent first; the coordinator is refused"
    requirement: HOST-02
    verification:
      - kind: unit
        ref: "scripts/host-subagents.test.ts#host shapes (47-05) > no host's render grants a spawn"
        status: pass
    human_judgment: false
  - id: D4
    description: "A hostile model or description cannot add a TOML key or a YAML line"
    requirement: HOST-02
    verification:
      - kind: unit
        ref: "scripts/host-subagents.test.ts#host shapes (47-05) > a Codex render given an injection model value still holds exactly four keys"
        status: pass
      - kind: unit
        ref: "scripts/host-subagents.test.ts#host shapes (47-05) > a hostile description or model stays one YAML line and adds no key"
        status: pass
    human_judgment: false
  - id: D5
    description: "Whether each host actually loads these files and honors the tool limits (Antigravity tool names, Copilot user-invocable, Pi with pi-subagents) is not shown by any test"
    verification: []
    human_judgment: true
    rationale: "No live host run in this plan; vendor docs only (UNKNOWN - verify, the D-26 live-run checkpoint)"

duration: 16min
completed: 2026-12-03
status: complete
---

# Phase 47 Plan 05: Host sub-agent registry field and per-host role renderer Summary

**Every host row now names its own sub-agent tool and directory, and a pure renderer writes a pointer-only, non-spawning role sub-agent file for Codex (TOML), Antigravity, OpenCode, Copilot and Pi, with all open text escaped.**

## Performance

- **Duration:** about 16 min
- **Started:** 2026-12-03T11:09Z
- **Completed:** 2026-12-03T11:25Z
- **Tasks:** 2
- **Files modified:** 7 (3 created)

## Accomplishments

- `install/host-tools.ts`: `HostSubagents` and a required `subagents` field on every row, each with a source comment and retrieval date. Claude `Agent`, Codex `spawn_agent`, Antigravity `invoke_subagent`, OpenCode `subagent`, Copilot `agent`, Pi `subagent` with `requires: "pi-subagents"`. The Pi comment now says core Pi has no sub-agents and the package adds them. `dispatch` is unchanged.
- `scripts/host-subagents.ts` (new, pure, no fs): the shapes, path, body and render for the five non-Claude hosts.
  - Codex writes `name`, `description`, `developer_instructions` and `model` (only when given), all through `tomlString`. It writes no tool, sandbox, approval, effort or features key.
  - Antigravity writes `tools` from `read_file`, `edit_file`, `write_file` and `run_command`, plus `mainAgent: false` and `subagent: true`.
  - OpenCode writes `mode: subagent` and a `permissions` list. Its first rule denies `subagent`, then it denies `edit`, `shell`, `webfetch` and `websearch` for each capability the role lacks.
  - Copilot writes `tools` from `read`, `search`, `edit`, `execute` and `web`, plus `user-invocable: false`.
  - Pi writes `tools` from `read`, `grep`, `find`, `ls`, `edit`, `write` and `bash`.
- The body is the role pointer plus KIT_ROUTE, and a lens adapter adds the Claude adapter's own lens line. A test reads that line from the generator's source.
- The registry field changed no generated file: the host-entries, catalog and adapter freshness checks all pass with 0 differences.

## Task Commits

1. **Task 1: The registry names each host's sub-agent tool and one OpenCode adapter renders from it** - `7042fd62` (feat)
2. **Task 2: Codex, Antigravity, Copilot and Pi shapes, with safe value rendering** - `5bf2482a` (feat)

## Files Created/Modified

- `install/host-tools.ts` / `.js` - HostSubagents type and the `subagents` field on all six rows
- `install/host-tools.test.ts` - the spawn-rows-equal-Agent-rows invariant and one exact assertion per row
- `scripts/host-subagents.ts` / `.js` - the renderer (new module)
- `scripts/host-subagents.test.ts` - 23 cases, including `describe("host shapes (47-05)")` (new test file)
- `scripts/check-foundation-guards.test.ts` - module-count pins moved for the new module, each with a dated note

## Decisions Made

- **Description and model escaped, not plain-checked.** See the first deviation below. Names, modes, tool names, booleans and permission leaves still pass `frontmatterProblem` one line at a time. Every rejected line names the host, the adapter and the line.
- **OpenCode expansion sequences still refused in escaped values.** This keeps the existing Pitfall 8 rule on every value. As a result, a model string holding `@` followed by a character is refused at render time. Plan 47-06 should know this when it sets the `models.hosts` alphabet.
- **The coordinator's name is refused** by both `renderSubagent` and `subagentFileRel`, so D-21 holds mechanically, not only because the caller skips it.
- **Unknown capability tokens are refused by name.** `plan` and `admit` map to nothing on every host, the same as `web` on Antigravity and Pi (`UNKNOWN - verify`).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Description and model are escaped through `yamlString`, not checked by `frontmatterProblem`**
- **Found during:** Task 1 (OpenCode render)
- **Issue:** The plan says every YAML frontmatter line passes `frontmatterProblem`. That check refuses a colon followed by a space anywhere in a value, even a quoted one, and refuses a backslash or quote inside quotes. Every real role description holds `Use when: `, and the AGENTS.md scribe's description holds escaped quotes. Plan 47-07 passes "the same description string the Claude adapter uses", so a strict reading would refuse every role.
- **Fix:** Added an exported `yamlString`. It writes a double-quoted YAML scalar and escapes the backslash, the quote, every C0 and C1 control character, U+2028, U+2029 and U+FEFF. A lone surrogate is refused. The description and model go through it, the key still passes `frontmatterProblem`, and OpenCode's two expansion sequences are still refused. Every other line passes `frontmatterProblem` as the plan says.
- **Files modified:** scripts/host-subagents.ts
- **Verification:** the test "a hostile description or model stays one YAML line and adds no key", and golden renders with `Use when: ` in the description
- **Committed in:** 7042fd62, 5bf2482a

**2. [Rule 3 - Blocking] Module-count pins moved for the new module and test file**
- **Found during:** Task 1
- **Issue:** `scripts/check-foundation-guards.test.ts` pins the non-test module count (129), the `scripts/` module count (82, twice), the compared-spec count (82 * 3) and the tripwire test-module count (93). One new module and one new test file made eight cases red.
- **Fix:** I re-counted rather than added one: `git ls-files '*.ts'` without tests gives 130, `ls scripts/*.ts` without tests gives 83, and `ls scripts/*.test.ts` gives 94. The pins moved to 130, 83, 83 * 3 and 94, each with a dated note naming plan 47-05. `SCRIPTS_TEST_FILE_COUNT` in install/mode-census.test.ts was left for plan 47-14, as the plan directs.
- **Files modified:** scripts/check-foundation-guards.test.ts
- **Verification:** `npx vitest run scripts/check-foundation-guards.test.ts`: 350 passed
- **Committed in:** 7042fd62

**3. [Rule 1 - Bug] The header comment listed a short set of hosts**
- **Found during:** Task 2 verification
- **Issue:** The Task 1 header comment named the Copilot, Antigravity, OpenCode and Pi spawn tools in one sentence. The host-count prose scan reads that as a short host list that leaves out Codex (install/host-tools-prose.test.ts, Rule B). That scan was red between the two task commits.
- **Fix:** I reworded the comment to describe the rule without listing hosts.
- **Files modified:** scripts/host-subagents.ts
- **Verification:** `npx vitest run install/host-tools-prose.test.ts`: all pass
- **Committed in:** 5bf2482a

---

**Total deviations:** 3 auto-fixed (2 bugs, 1 blocking)
**Impact on plan:** Deviation 1 lets plan 47-07 render real role descriptions, and a hostile value still cannot add a key or a line. Deviations 2 and 3 keep existing guards green. Nothing was added beyond the plan's scope.

## Issues Encountered

- `install/mode-census.test.ts` (`SCRIPTS_TEST_FILE_COUNT`, 93 -> 94) is red, as the plan expected. It stays red until plan 47-14 moves it. `npm run freshness:hook-manifest` is still red from 47-02 to 47-04 (D-27).
- `scripts/nonblocking-reader-parity.test.ts` fails 6 cases on this tree: the hook wrapper decides `read` for every file shape. It also fails at the pre-plan commit `b9f8dcf2` (18 cases there, run in a temporary worktree that was then removed). The hook manifest does not name any file this plan touched, so the failure did not come from this plan. I left it alone.

## User Setup Required

None. No external service configuration is required. `pi-subagents` is only named in the registry; grugops never installs it.

## Next Phase Readiness

- Plan 47-06 can feed `renderSubagent`'s `model` argument from `models.hosts`. Its value alphabet should reject `@` followed by a character, or expect the render to refuse it.
- Plan 47-07 can import `renderSubagent` and `subagentFileRel` into the adapter generator. That adds `./host-subagents.js` and, through it, `./generate-host-entries.js` to the generator's import closure (install.ts GENERATOR_TWINS).
- Whether each host loads these files and honors the tool limits is still `UNKNOWN - verify`, waiting on the D-26 live run.

## Self-Check: PASSED

- FOUND: scripts/host-subagents.ts, scripts/host-subagents.js, scripts/host-subagents.test.ts
- FOUND: 7042fd62, 5bf2482a (both ancestors of HEAD)
- Acceptance: `readonly subagents: HostSubagents` 1, `requires: "pi-subagents"` 1, `export function renderSubagent` 1, `export function tomlString` 1, `host shapes (47-05)` 1, the node render one-liner exits 0, `disable-model-invocation` outside `//` lines 0
- Verification: install/host-tools.test.ts + scripts/host-subagents.test.ts 147 passed; freshness, freshness:host-entries, freshness:catalog, freshness:adapters and typecheck exit 0

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-03*
