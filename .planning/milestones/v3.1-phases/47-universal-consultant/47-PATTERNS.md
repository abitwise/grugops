# Phase 47: Universal consultant - Pattern Map

**Mapped:** 2026-12-03
**Files analyzed:** 30 (new + modified, grouped where one pattern covers several)
**Analogs found:** 28 / 30

All analog paths below are git-tracked source (checked with `git ls-files`). Generated outputs are named with their generator.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `agent-factory/roles/consultant.md` (NEW) | role prompt | request-response | `agent-factory/roles/designer.md` | exact (thin core role, nine headings) |
| `agent-factory/workflows/19-consult.md` (NEW) | workflow | event-driven | `agent-factory/workflows/20-upstream-sources.md` | exact |
| `agent-factory/roles/{ba-pm,system-analyst,architect-design,designer}.md` (one line each) | role prompt | — | commit `1c811a25` (Phase 45 `## Reads` pointer lines) | exact |
| `agent-factory/roles/orchestrator.md` (routing line, Reads key, request type) | role prompt | — | its own lines 15, 33-35, 41-49 | exact |
| `agent-factory/workflows/17-task-claim.md` step 4 | workflow | — | `coordinatorBody` tier text in `scripts/generate-role-adapters.ts:545-575` | partial |
| `agent-factory/config/factory.config.{md,json}` | config doc | — | the `upstream` rows | role-match |
| `scripts/consult-model.ts` (NEW, grammar module) | utility | transform | `scripts/upstream-model.ts` | exact |
| `scripts/validate-agent-factory.ts` (`consult` arm) | validator | transform | `upstream` arm, lines 897-932 | exact |
| `scripts/kit-model.ts` (`lenses:` key, `LENS_ROLE_COUNT`, counts) | model | transform | `declaredLevels` / `listAgentAdapterSpecs`, lines 1160-1300 | exact |
| `scripts/canonical-frontmatter.ts` (`ROLE_SCHEMA` + `lenses`) | schema | — | `ROLE_SCHEMA` lines 231-237 | exact |
| `scripts/model-tiers.ts` (TIERED rows, `presetGovernedStems`, `configKeyStems`, `MODELS_KEYS` + `hosts`) | model | transform | `TIERED` 1023+, `LEVELS` 1517+, 2250-2266, 293 | exact |
| `scripts/generate-role-adapters.ts` (lens body line) | generator | batch | `specialistBody` level branch, lines 515-540 | exact |
| `scripts/generate-host-entries.ts` (or sibling `generate-host-subagents.ts`) per-host emitters | generator | batch | `LAUNCH_SHAPES` + `renderAll`, lines 117-345 | role-match |
| `install/host-tools.ts` (`subagents` field, footprints) | registry/config | — | `launchAgent`/`LaunchPair` + `ADAPTER_FOOTPRINT` + `hostFootprint` | role-match |
| `scripts/runnable-ref/note.ts` (NEW verb, e.g. `thread`) | runnable (host CLI) | file-I/O | its own `add`/`read` dispatch, lines 2790-2813, 3066 | exact |
| `scripts/claim.ts` + `scripts/runnable-ref/claim.ts` (done rule for lens tasks) | runnable | file-I/O | `subtaskRefFolder` / `noteSinceClaim` (claim.ts 415-435) and `runDone` (runnable 1364-1404) | exact |
| `scripts/generate-runnable-embeds.ts` EMBED_SPECS rows | generator config | batch | rows at lines 425-485 | exact |
| `install/state-layout.ts` (threads path constant, optional BUDGETS key) | config/path authority | — | `BUILD_REQUESTS_REL` (line 107) + `BUDGETS`/`BUDGET_COUNT` (184-216) | exact |
| `install/install.ts` (`.gitignore` additive rule) | installer | file-I/O | `ensureBlock` (4801+) + `ROUTE_BLOCKS` (1961-1969) | role-match |
| `install/uninstall.ts` (reverse the `.gitignore` rule) | installer | file-I/O | `remove_sentinel_block` (comment at 786+) | role-match |
| `scripts/check-foundation-guards.ts` (D-01 constants, `ROLE_CEILINGS` row) | guard | — | lines 3524-3544, 3620-3627 | exact |
| `scripts/check-role-rules.ts` (post-baseline role admission) | guard | — | none read; RESEARCH Pitfall 2 | no analog |
| Generated: `.claude/agents/grugops-consultant*.md` | generated | — | `.claude/agents/grugops-designer.md` (gen: `npm run generate:adapters`) | exact |
| Generated: `.codex/agents/*.toml` | generated | — | none (first TOML output) | no analog |
| Generated: `.agents/agents/<name>/agent.md`, `.opencode/agents/*.md`, `.github/agents/*.agent.md`, `.pi/agents/*.md` | generated | — | the four launch agents (`.agents/agents/grugops-orchestrator.md` etc., gen: `scripts/generate-host-entries.ts`) | role-match |
| Pin/catalog/register files (D-27 list, RESEARCH table A) | pins | — | per RESEARCH "Registration Pin Inventory" | — |

---

## Pattern Assignments

### `agent-factory/roles/consultant.md` (role, NEW)

**Analog:** `agent-factory/roles/designer.md` (2,780 B, `tier: core`, all nine headings).

Copy its exact skeleton: frontmatter then `# Role: <Name>` then `## One job`, `## Activates when`, `## Reads`, `## Responsibilities`, `## Output`, `## Board moves`, `## Trace updates`, `## Hard limits`, `## Stop when` (D-32).

```markdown
---
kind: role
tier: core
capabilities: read edit shell
---
# Role: Designer
...
## Reads
- `.grugops/factory.config.json` first: `checkpoints`. With no config file present, this role runs lean on the documented defaults in `agent-factory/README.md`.
...
- Context: read and write per `agent-factory/workflows/16-context-read-write.md`; compact per `agent-factory/workflows/18-context-compaction.md`.
- Upstream input: Workflow 20.
...
## Board moves
No column transition of its own: the Designer runs at the design step, before Frontend/UI writes the ticket's contract.

## Trace updates
Publish each note with the epic or ticket id among its refs. `tools/grugops/trace-render.js` renders the trace from those refs.
...
## Stop when
- When the product context is missing, report `BLOCKED` and hand the work to BA/PM.
```

Consultant deltas: frontmatter adds `lenses: customer finance regulator risk dynamic`; `capabilities` should be read + shell + web (no edit, D-14; confirm the vocabulary in `scripts/canonical-frontmatter.ts`); Reads key is `consult` (and `upstream`); `## Responsibilities` is a short list pointing at Workflow 19; `## Board moves` / `## Trace updates` one sentence each, in the designer's shape. Write the `ROLE_CEILINGS` row first: `"consultant.md": "2016 1908"` (rule FAIL = ceil(bytes×1.12), WARN = ceil(bytes×1.06), check-foundation-guards.ts:3494-3496).

---

### `agent-factory/workflows/19-consult.md` (workflow, NEW)

**Analog:** `agent-factory/workflows/20-upstream-sources.md`. Section order (grep of its headings):

```
# Workflow: upstream sources
## When to use          (line 8)
## Agents involved      (11)
## Inputs required      (19)
## Steps                (26)
## Untrusted upstream text (45)   <- topic section; WF19 equivalents: ## Lenses, ## Panel, ## Synthesis
## Upstream architecture (56)
## Build requests       (83)
## Stop conditions      (102)
## Board moves          (113)
## Trace updates        (116)
## Done condition       (119)
## Commit               (122)
```

Step style to copy (WF20 § Build requests, lines 84-86): numbered, each step ends with the acting role in parentheses, runnable calls given as literal commands:

```markdown
1. Hand each `Build-request:` observation to BA/PM as a subtask (Orchestrator). Name in the subtask whether ...
2. Run `node tools/grugops/upstream.js requests` before writing a request (BA/PM). ...
```

WF19 reuses (by pointer, not copy) WF20 § Untrusted upstream text (fence rule, D-14) and WF20 § Build requests step 1 (routing of `Build-request:` observations, D-10). The D-17/D-29 `Needs-human:` stop goes in `## Stop conditions` as an untagged bullet, like WF20's.

---

### Four requester pointer lines (`ba-pm.md`, `system-analyst.md`, `architect-design.md`, `designer.md`)

**Analog:** commit `1c811a25` "feat(45-02): five roles point at Workflow 20 in one line each". Each added exactly one `## Reads` bullet:

```diff
architect-design.md  +- Upstream architecture decisions, taken as given input, per Workflow 20.
ba-pm.md             +- Upstream sources and build requests (BA/PM is the only writer), per Workflow 20.
designer.md          +- Upstream input: Workflow 20.
system-analyst.md    +- Upstream sources and build requests, per Workflow 20.
```

Commit shape to copy: role lines + one test file (`scripts/flow-guidance-text.test.ts`, +57 lines of cases) + regenerated catalog/adapters/skill twins/host entries; commit body states "every role stays below its WARN threshold". Recommended line: `- Consult requests: Workflow 19.` (~35 B). Headroom (RESEARCH): designer 177 B to FAIL, ba-pm 263, system-analyst 214, architect-design 240.

---

### `agent-factory/roles/orchestrator.md` (one routing line + Reads key + request type)

**Analog:** itself. Routing matrix, lines 41-49 (two arrows per line, two spaces between):

```
product clarity -> BA/PM  flows/system rules -> System Analyst
...
AGENTS.md -> AGENTS.md Scribe  adapters installed -> Installer
```

Add e.g. `second opinion (Consult: note) -> Consultant`. Reads key list is line 15 (`... compliance_regime and upstream (Workflow 20).`) — add `consult`. Request types list at lines 33-35 maps type → like-named workflow; add `consult`. 362 B to FAIL: keep host spawn detail out (it belongs in WF17 and `install/README.md`).

---

### `scripts/kit-model.ts` (`lenses:` key)

**Analog:** `declaredLevels` and `listAgentAdapterSpecs`, lines 1191-1300.

Spec interface (1195-1201) — add `readonly lens: string | null`:
```typescript
export interface AgentAdapterSpec {
  readonly name: string;
  readonly adapterStem: string;
  readonly roleStem: string;
  readonly roleFile: string;
  readonly level: string | null;
}
```

Count pin (1203-1209), copy for `LENS_ROLE_COUNT = 1` with a dated "MOVED 0 -> 1 ON 2026-12-xx BY PLAN 47-xx" comment:
```typescript
// MOVED 0 -> 1 ON 2026-10-29 BY PLAN 39-07 (TIER-02, TIER-06): software-engineer.md declares
// `levels: junior mid senior`, so it yields grugops-software-engineer-junior, -mid and -senior and no
// base adapter (D-13). guard_kit_counts checks this number against the derived declarations.
export const LEVELED_ROLE_COUNT = 1;
```

Reader to clone as `declaredLenses` (1218-1259): parseFrontmatter → `occurrences.length !== 1` throw → empty-value throw → `isLowerKebab` throw → repeated-token throw, each message naming the file and a `Remedy:`.

Expansion loop (1281-1297) — the key difference: lenses KEEP the base adapter, so iterate `[null, ...lenses]`, and refuse a role that declares both `levels` and `lenses`:
```typescript
    const levels = declaredLevels(path, text);
    for (const level of levels ?? [null]) {
      const adapterStem = level === null ? roleStem : `${roleStem}-${level}`;
      const name = `${AGENT_ADAPTER_PREFIX}${adapterStem}`;
      const folded = name.toLowerCase();
      const other = claimedBy.get(folded);
      if (other !== undefined) { throw new Error(/* collision, both files named */); }
      claimedBy.set(folded, roleFile);
      specs.push({ name, adapterStem, roleStem, roleFile, level });
    }
```
Also move `ROLE_COUNT` (127) 19→20, `WORKFLOW_COUNT` (128) 20→21, `SPAWN_GRANT_SCAN_COUNT` (214) per the D-27 task.

---

### `scripts/model-tiers.ts` (lens tier rows, stems, `models.hosts`)

**Analog rows:** `TIERED` (1023+) — each row `{ stem, alias, rationale, effortRationale }`, prose with no digit:
```typescript
  {
    stem: "architect-design",
    alias: "opus",
    rationale:
      "Architectural boundaries are expensive to reverse. ...",
    effortRationale:
      "Architecture trade-offs are decided once and inherited by every later change, ...",
  },
```
Add six rows: `consultant`, `consultant-customer`, `-finance`, `-regulator`, `-risk`, `-dynamic`. Do NOT copy the `LEVELS` table (1517+) shape: it pins aliases at zero config, which breaks D-08.

**Stem functions to change** (2250-2266):
```typescript
export function presetGovernedStems(specs: readonly AgentAdapterSpec[]): string[] {
  return [...new Set(specs.filter((s) => s.level === null).map((s) => s.roleStem))].sort();
}
export function configKeyStems(specs: readonly AgentAdapterSpec[]): string[] {
  const keys = new Set<string>();
  for (const s of specs) {
    keys.add(s.roleStem);
    if (s.level !== null) keys.add(s.adapterStem);
  }
  return [...keys].sort();
}
```
Lens specs must map to `adapterStem` in both (else six adapters collapse onto `consultant`). `MODEL_TIERS_COUNT = ROLE_COUNT - LEVELED_ROLE_COUNT` (1276) gains `+ LENS_ADAPTER_COUNT`. `MODELS_KEYS = ["preset", "roles", "effort"] as const` (293) gains `"hosts"`; its unknown-key refusal at 2702-2715 (quoted allowed set, exact string equality) is the pattern for unknown host keys / aliases (D-22). `MODEL_ALIASES` (165) is the closed alias set for the `models.hosts.<host>` map keys.

---

### `scripts/consult-model.ts` (NEW) + `scripts/validate-agent-factory.ts` `consult` arm

**Analog module:** `scripts/upstream-model.ts` — frozen closed sets as exported constants, one parse function returning `{kind: "ok" | "invalid", findings}`:
```typescript
export const UPSTREAM_AREAS = Object.freeze(["product", "ux", "visual", "audio", "architecture", "content"] as const);
export const UPSTREAM_KEYS = Object.freeze(["sources", "escalation_days"] as const);
export const UPSTREAM_REQUIRED_KEYS = Object.freeze(["sources"] as const);
...
export function parseUpstreamConfig(config: unknown): UpstreamConfigResult {   // line 192
```
Mirror as `CONSULT_KEYS = ["mode","lenses"]`, `CONSULT_MODES = ["single","panel"]`, `CONSULT_FIXED_LENSES = ["customer","finance","regulator","risk"]`, `parseConsultConfig`. The fixed-lens set should also be what `kit-model`/tests compare the role's `lenses:` tokens against (minus `dynamic`).

**Analog arm:** `validate-agent-factory.ts:897-932` — imported grammar, no rule restated, active-when-present / lenient-when-absent:
```typescript
  // ── The `upstream` declaration — form-checked through the IMPORTED grammar (Plan 44-04, UP-01) ─────
  // WHAT IS THE SAME AS THE `checkpoints` ARM: it is ACTIVE-WHEN-PRESENT and LENIENT-WHEN-ABSENT. ...
  if ("upstream" in cfgObj) {
    const declared = parseUpstreamConfig(cfgObj);
    if (declared.kind === "invalid") {
      for (const finding of declared.findings) err(`${rel}: ${finding}`);
    } else if (declared.kind === "ok") { ... }
  }
```
Import block shape at lines 81-91 (`} from "./upstream-model.js";`). Do not add `consult` to shipped `factory.config.json` (RESEARCH Pattern 6: moves `TECHNICAL_NAMES_COUNT`).

---

### `scripts/generate-role-adapters.ts` (lens adapter body)

**Analog:** `specialistBody`, lines 515-540; the level branch is the slot to copy for a lens line:
```typescript
    `Read \`agent-factory/roles/${a.file}\` now and act as that role. The role file does the`,
    "thinking; this adapter only points at it.",
    ...(a.level === null
      ? []
      : [
          "",
          "Work at senior level: read the `## Levels` section of that role file.",
        ]),
```
Add `...(a.lens === null ? [] : ["", "Answer as the <lens> lens: read `## Lenses` in Workflow 19."])` (wording is discretion; keep it a pointer). `render` (577-600) writes `model:` from the resolver and `effort:` only when not `inherit` — unchanged. Grant (507-512) is derived from all non-coordinator adapters, so lens adapters join the Orchestrator's `Agent(...)` automatically.

---

### Per-host sub-agent emitters (`scripts/generate-host-entries.ts` or a sibling generator)

**Analog:** `LAUNCH_SHAPES` (117-160) + `launchShapeProblem` (171-183) + `frontmatterProblem` (210) + `renderEntry` (238) + `pathProblem` (284) + `renderAll` (314-345). Per-host frontmatter as ordered `[key, value]` pairs, validated against the registry two-sided:
```typescript
export const LAUNCH_SHAPES: Readonly<Record<string, EntryShape>> = {
  antigravity: {
    frontmatter: [
      ["name", LAUNCH_AGENT_NAME],
      ["description", ENTRY_DESCRIPTION],
      ["mainAgent", "true"],
      ["subagent", "false"],
    ],
    argumentsLine: false,
  },
  opencode: { frontmatter: [["description", ENTRY_DESCRIPTION], ["mode", "primary"]], argumentsLine: false },
  copilot:  { frontmatter: [["name", LAUNCH_AGENT_NAME], ["description", ENTRY_DESCRIPTION]], argumentsLine: false },
  pi:       { frontmatter: [], argumentsLine: false },
};
```
New `SUBAGENT_SHAPES` keyed by host id, checked two-sided against the rows whose `subagents` is non-null (copy `launchShapeProblem`). Per row, iterate `listAgentAdapterSpecs()` and the resolved model map (zero config → write no model; `models.hosts.<host>` maps alias → string). Antigravity: `mainAgent: false`, `subagent: true`, folder layout `<name>/agent.md`. OpenCode: `mode: subagent`. Copilot: `user-invocable: false`, no `agent` in tools. Pi `.pi/agents/<name>.md`: unlike the launch file, it has frontmatter (`name`, `description`, `tools`, `model`, `thinking`). Codex TOML has no analog (see below). Every output path passes `pathProblem`; paths come from `install/host-tools.ts`, never argv (ASVS V12 note in this file's header, lines 22-24).

---

### `install/host-tools.ts` (`subagents` field, D-30)

**Analog:** the `launchAgent`/`launchForm` `LaunchPair` union (lines ~120-140) and the per-row source comments; `dispatch: HostDispatch` (`"spawn" | "sequential"`, line 45) stays as is. Row style to copy (314-330):
```typescript
  {
    id: "claude",
    name: "Claude Code",
    shortName: "Claude Code",
    detect: ".claude",
    entryFiles: ["CLAUDE.md", "AGENTS.md"],
    adapter: "claude-kit",
    dispatch: "spawn",
    // The standalone skill ... (code.claude.com/docs/en/skills).
    invoke: "type `/grugops <request>`",
    launchAgent: null,
    launchForm: null,
  },
```
Add a required field `subagents: { tool, adapterDir, requires } | null` with a source comment and retrieval date per row (required on every row so a new row fails to compile, like `launchAgent`). Ownership: copy `hostFootprint` (lines ~926-929), not `ADAPTER_FOOTPRINT` — Codex and Antigravity share the `agent-skill` kind, so per-host sub-agent dirs must join only through the row (same reason the comment at 128-133 gives for launch files):
```typescript
export function hostFootprint(h: HostTool): readonly string[] {
  const kind = ADAPTER_FOOTPRINT[h.adapter];
  return h.launchAgent === null ? kind : [...new Set([...kind, h.launchAgent])];
}
```
Prefix entries end in `/` (ADAPTER_FOOTPRINT doc, 880-895). `hostPointers` (~915) decides what install writes — extend both together.

---

### `scripts/runnable-ref/note.ts` (new threads verb, D-28)

**Analog:** its own command dispatch (2790-2813, 3066):
```typescript
const args = process.argv.slice(2);
const command = args[0];
if (command !== "add" && command !== "read") {
  couldNotRun(`${command === undefined ? "no command was given" : `unknown command ${command}`}. ${USAGE}.`);
}
...
for (let i = 1; i < args.length && command === "add"; i += 1) { /* ADD_FLAGS map, repeat check */ }
if (command === "add" && positional.length !== 1) couldNotRun(`add takes one folder; ...`);
...
if (command === "read") runRead(readFolder());
else runAdd(positional[0] as string);
```
Copy: the D-12 exit contract in the header comment (exit 0 one stdout line, 1 refused outcome, 2 could-not-run with one `Error:` line); folder allowlist `/^[A-Za-z0-9._-]+$/` (lines 198-207); `rootChainPresence` lstat walk before any write; time stamped inside (no `--at` flag). New verb writes `<CONTEXT_REL>/<folder>/threads/consultant-<lens>.md`; `<lens>` must be lower-kebab. Add its path constant to `install/state-layout.ts` and its root to the note.ts EMBED_SPECS row.

### `scripts/claim.ts` + `scripts/runnable-ref/claim.ts` (done rule for lens tasks)

**Authority:** `scripts/claim.ts` (embedded into the runnable; `subtaskRefFolder`, `noteSinceClaim` are EMBED roots). Pattern (runnable 415-435):
```typescript
export function subtaskRefFolder(text: string) {
  const refs = text.split(/\r?\n/).filter((line) => line.startsWith("ref:"));
  if (refs.length !== 1) return { kind: "refused", reason: `the subtask carries ${refs.length} ref: lines, not one` };
  const folder = /^ref: \.grugops\/context\/([A-Za-z0-9._-]+)\/?$/.exec(refs[0])?.[1];
  ...
}
export function noteSinceClaim(claimAt: string, noteAts: readonly string[]): boolean { ... }
```
Gate site (runDone, 1386-1396):
```typescript
  const subtaskText = recordTextOrNull(`${claimDirRel}/${task}.md`);
  if (subtaskText !== null) {
    const ref = subtaskRefFolder(subtaskText);
    if (ref.kind === "refused") couldNotRun(`${ref.reason}.`);
    const walk = noteWalk(ref.folder);
    if (!noteSinceClaim(record.at, walk.ats)) { /* notDoneLine, exit 1 */ }
  }
```
Add a pure predicate in `scripts/claim.ts` (e.g. `lensThreadSinceClaim`) that applies ONLY when the claim record's `agent` is a `grugops-consultant-<lens>` adapter (non-base); fall through to the sealed-note check otherwise. Keep the header promise "No flag and no environment variable skips this check" (claim.ts:34-38) true. The claim record already carries `by/agent/level/at` (`claimRecordFields`, ~460).

### `scripts/generate-runnable-embeds.ts` (EMBED_SPECS rows)

**Analog:** rows at 425-485. Add the new state-layout root (threads path) and any new claim.ts root to the `claim.ts` and `note.ts` rows:
```typescript
  {
    target: "scripts/runnable-ref/note.ts",
    authorities: [
      { module: "install/state-layout.ts", roots: ["GRUGOPS_DIR_REL", "CONTEXT_REL"] },
      ...
```
Then `npm run` the embed generator + `scripts/runnable-embeds-freshness.ts`, recompile `note.js`/`claim.js`; RUNNABLE_SET_STAMP moves for all runnables (header comment, lines 36-40).

### `install/state-layout.ts`

**Analog:** `export const BUILD_REQUESTS_REL = \`${STATE_ROOT_REL}/build-requests\`;` (107) and `CONTEXT_REL = \`${GRUGOPS_DIR_REL}/context\`` (125). Add e.g. `CONTEXT_THREADS_SUBDIR = "threads"`. If a byte budget is added, copy the `buildRequestBytes` row in `BUDGETS` (184-206) and move `BUDGET_COUNT` 10→11 with a dated comment like lines 211-213; the contract's `### Budgets` table must match two-sided.

---

### `install/install.ts` + `install/uninstall.ts` (`.gitignore` additive rule, D-28)

**Analog:** `ensureBlock` (install.ts 4801-4860+) with `ROUTE_BLOCKS` (1961-1969), reversed by uninstall's `remove_sentinel_block` (uninstall.ts 786-800+). It already does exactly: create-if-absent (recorded in `CREATED_FILES` so uninstall may delete only a file install created and that is unchanged), append once with a recorded separator (`blank-line` | `line-end`), skip when present, refresh only an unedited own block, DRY_RUN reports `would-add`/`would-refresh` and `setPlanned` without writing:
```typescript
function ensureBlock(ledger: LedgerRead, rel: string, body: string, label: string): void {
  const sentinels = ROUTE_BLOCKS.get(rel);
  if (sentinels === undefined) throw new Error(`ensureBlock: ${rel} is not a ROUTE_BLOCKS carrier`);
  ...
  const newLines = `${open}\n${body}\n${close}\n`;
  ...
  if (DRY_RUN) {
    setPlanned(file, cur.state === "create" ? block : Buffer.concat([cur.bytes, Buffer.from(block, "utf8")]));
    report("would-add", label);
    return;
  }
  const separator: BlockSeparator =
    cur.state === "create" || cur.bytes.length === 0 || cur.bytes[cur.bytes.length - 1] === 0x0a ? "blank-line" : "line-end";
```
Call sites to copy: `ensureBlock(PREVIOUS_LEDGER, "CLAUDE.md", CLAUDE_PTR, "CLAUDE.md start-here pointer");` (9741). Caveat for the planner: `ROUTE_BLOCKS` is documented as *route carriers* equal to `BLOCK_RELS` in `install/install-marker.ts`, and the route-note pass / doctor read it. A `.gitignore` block is not a route carrier, so either generalize the map (a separate `IGNORE_BLOCKS` sharing the ensureBlock body and ledger `block` entry kind) or extend `BLOCK_RELS` with care; sentinels in `.gitignore` must be `#` comments. `.gitignore` is a shared path (no host owns it) — per `ADAPTER_FOOTPRINT` doc it is removed only by flag-less uninstall or the last agent's removal.

---

### `scripts/check-foundation-guards.ts`

**Analog:** lines 3524-3544 (`ROLE_CEILINGS` rows with `// Phase 40, measured N B`) and 3620-3627:
```typescript
// [v3.0, D-1]: one corpus total of 67,383 B covers all roles. This is the hard cap; never raise it to
// reach green. A role over budget moves detail into the workflow that runs it (Phase 40 D-05).
const ROLE_CORPUS_FAIL = 67383;
...
const ROLE_CORPUS_WARN = 64000;
```
Rewrite the comment with the 2026-12-02 human decision (D-01) → 71600 / 68000; also the `_role-switch-protocol.md` comment above ROLE_CEILINGS cites "67,383 B". Row: `"consultant.md": "2016 1908", // Phase 47, target 1800 B`.

---

## Shared Patterns

### Derived, never typed
**Source:** `scripts/kit-model.ts` `listAgentAdapterSpecs`; `AGENT_ADAPTER_PREFIX`.
**Apply to:** every emitter, guard, test and footprint. Adapter names and counts come from the derivation; pins move once in the D-27 task with a dated "MOVED a -> b ON <date> BY PLAN 47-xx" comment (kit-model.ts:1205-1209 shape).

### Fail closed, naming the file and the remedy
**Source:** `declaredLevels` errors (kit-model.ts 1225-1256); `MODELS_KEYS` refusal (model-tiers.ts 2702-2715).
**Apply to:** `lenses:` reader, `consult` grammar, `models.hosts`, subagent shape checks.

### Config arm: active when present, lenient when absent, unknown key refused by name
**Source:** validate-agent-factory.ts 897-932 + upstream-model.ts.
**Apply to:** `consult`, `models.hosts`.

### Host runnable contract
**Source:** note.ts header (D-12 exit contract, root boundary, time stamped inside) and generate-runnable-embeds.ts (embed, never hand-copy).
**Apply to:** new note.js verb and claim.js done rule.

### Installer additive/reversible
**Source:** install.ts `ensureBlock` + ledger `block`/`file` entries; uninstall `remove_sentinel_block`.
**Apply to:** `.gitignore` rule, every new host adapter file set (whole-file entries via `writeWholeFileEntry`, ownership via `hostFootprint`).

### Thin pointer bodies, source comment with retrieval date per host fact
**Source:** `specialistBody` (generate-role-adapters.ts 515-540); host-tools.ts row comments.
**Apply to:** every host sub-agent adapter; every `UNKNOWN - verify` until a live run (D-26).

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `.codex/agents/*.toml` emitter | generator | batch | No TOML output exists in the repo; use RESEARCH Pattern 4 field list (`name`, `description`, `developer_instructions`, optional `model`) and the `frontmatterProblem` allow-list idea for value safety (TOML string escaping). |
| `scripts/check-role-rules.ts` post-baseline admission | guard | — | Not read here; RESEARCH Pitfall 2 describes the gap (no way to admit a role added after the Phase 40 baseline commit). |
| Pi `pi-subagents` detection in `install --pi` | installer | file-I/O | No existing read of host settings JSON for package presence; RESEARCH Pattern 4 gives the method (read `~/.pi/agent/settings.json` and `.pi/settings.json` read-only). Nearest code: the OpenCode `opencode.json` read in uninstall.ts ~2040-2100 (JSON member lookup via `json-text.ts`). |

## Metadata

**Analog search scope:** `agent-factory/roles`, `agent-factory/workflows`, `scripts/` (kit-model, model-tiers, validate-agent-factory, upstream-model, generate-role-adapters, generate-host-entries, generate-runnable-embeds, check-foundation-guards, claim), `scripts/runnable-ref/` (note, claim), `install/` (host-tools, install, uninstall, state-layout), commit `1c811a25`.
**Files scanned:** ~20
**Pattern extraction date:** 2026-12-03
