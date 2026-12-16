# Phase 49: Safe runs, recovery and claim check - Pattern Map

**Mapped:** 2026-12-16
**Files analyzed:** 22 (new + modified)
**Analogs found:** 20 / 22

Tracked-source note: `tools/grugops/*.js` is an install DESTINATION in host repos and is not tracked here. Every runnable is authored at `scripts/runnable-ref/<name>.ts` (compiled, committed `.js`) and copied by the `RUNNABLES` rows in `install/install.ts` and `install/uninstall.ts`. Never name `tools/grugops/` as an edit target.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `scripts/runnable-ref/run-bounded.ts` (+ `.js`) NEW | runnable (CLI) | process spawn / request-response | `scripts/runnable-ref/claim.ts` (header contract, dispatch, couldNotRun) + `scripts/runnable-ref/upstream.ts:927-945` (exec-form spawnSync) | role-match |
| `scripts/bounded-run-model.ts` NEW (name: planner) | model / config parser | transform | `scripts/claim.ts:640-684` `QUEUE_DEFAULTS` + `parseQueueConfig` | exact |
| `scripts/runnable-ref/recover.ts` (+ `.js`) NEW (name: planner) | runnable (CLI) | git exec / batch report | `scripts/runnable-ref/upstream.ts:927-945` (`upstreamGitRun`), `scripts/upstream-git.ts:117` | role-match |
| `scripts/claim.ts` MODIFY | model (queue authority) | file-I/O | itself: `takeClaim` 205-249, `sweepStale` 539-590 | exact |
| `scripts/runnable-ref/claim.ts` (+ `.js`) MODIFY | runnable | file-I/O | itself: header 20-40, `runSweep` 1738-1757, dispatch 1784-1788 | exact |
| `scripts/runnable-ref/state-check.ts` (+ `.js`) MODIFY | runnable | read-only report | itself: ROLLABLE report 3395-3420 | exact |
| `scripts/generate-runnable-embeds.ts` MODIFY | generator config | transform | itself: `EMBED_SPECS` 262+, `EMBED_SPEC_COUNT = 7` line 667 | exact |
| `scripts/runnable-ref/runnable-exit-contract.test.ts` MODIFY | test | — | itself: `RUNNABLES` const line 79, claim describe 345+ | exact |
| `scripts/runnable-ref/run-bounded.test.ts`, `recover.test.ts` NEW | test | — | `scripts/runnable-ref/claim.test.ts`, `state-check.test.ts` | role-match |
| `scripts/generate-role-adapters.ts` MODIFY | generator | transform | itself: `HARD_LIMIT` 287-290, used at 601 and 636 | exact |
| `scripts/host-subagents.ts` MODIFY | generator | transform | itself: `subagentBody` 183-188 | exact |
| `scripts/validate-agent-factory.ts` MODIFY | validator | transform | itself: `consult` arm 956-972 in `checkConfigForm` | exact |
| `install/install.ts` MODIFY | installer | file-I/O | itself: `kitRouteFindings` 2557-2590, `writeMarker` `kept()` 7752-7753, `RUNNABLES` 7466-7482, notes 11269+ | exact |
| `install/uninstall.ts` MODIFY | installer | file-I/O | itself: RUNNABLES row line 2951 | exact |
| `agent-factory/roles/_role-switch-protocol.md` MODIFY | kit doc (role corpus) | — | its own `## The 5 steps` / `## The invariant` | exact |
| `agent-factory/workflows/17-task-claim.md` MODIFY | workflow | — | its own `## Session start` 82-94 | exact |
| `agent-factory/config/factory.config.md` MODIFY | config reference | — | `queue` row 27, `stale_ttl_minutes` row 108, read-at-use para 389 | exact |
| `docs/usage.md` or `install/README.md` MODIFY (BOUND-04) | docs | — | `install/README.md` §5 (safety doc style) | role-match |
| `README.md` step 1 + `docs/audit/28-claim-registry.md` C-28-005 MODIFY | docs + claim registry | — | `README.md:21` anchor, registry `### C-28-005` line 209 | exact |
| `docs/audit/29-style-dispositions/49-NN.md` NEW | audit record | — | latest `docs/audit/29-style-dispositions/quick-261031-rhv.md` | exact |
| Generated adapters (all six hosts) REGENERATED | generated | — | never hand-edit; `npm run generate:adapters`, `freshness:adapters` | n/a |
| state-check fixtures (47-16 OpenCode/Pi shape, no `queue/`) NEW | test fixture | — | none sealed on disk; build via `scripts/context-io.ts` `appendNote` | no analog |

## Pattern Assignments

### `scripts/runnable-ref/run-bounded.ts` (runnable, process spawn)

**Analog:** `scripts/runnable-ref/claim.ts` for shape; `scripts/runnable-ref/upstream.ts` for exec-form child process.

**Header contract pattern** (claim.ts lines 1-40): a long `//` header stating WHAT IT IS, then a "THE D-12 CONTRACT" block listing each exit code and what stdout/stderr hold. Copy the structure, but run-bounded's codes differ (child's code / 124 time / 123 memory (planner) / 125 could-not-run / 126 / 127) — the header must NOT promise exit 2 (RESEARCH Pattern 1).
```ts
// THE D-12 CONTRACT (D-08).
//   exit 0 → the command did its work; stdout holds one line ...
//   exit 2 → could not run or refused: ... Exit 2 prints nothing on stdout and one
//            `Error: ` line on stderr. An unexpected error is exit 2 too, and never surfaces as Node's own exit 1
```

**Exec-form child pattern** (upstream.ts 931-945):
```ts
const r = spawnSync("git", ["-C", sourceReal, ...gitArgs], {
  shell: false,
  timeout: UPSTREAM_GIT_TIMEOUT_MS,
  maxBuffer: UPSTREAM_READ_MAX_BYTES * 4,
  env: { ...upstreamGitEnv(), ...extraEnv },
});
const error = r.error as NodeJS.ErrnoException | undefined;
return { status: r.status, stdout: r.stdout ?? Buffer.alloc(0), stderr: ..., errorCode: error?.code, errorMessage: error?.message };
```
Use `shell: false` everywhere; the systemd path and kill sequence are in RESEARCH Pattern 1 (lines 269-292): probe `systemd-run --user --scope --quiet -p MemoryMax=… -p MemorySwapMax=0 -p RuntimeMaxSec=… -p OOMPolicy=stop true`; run detached; `process.kill(-child.pid,"SIGKILL")` + `systemctl --user kill`; read `Result` (`oom-kill`/`timeout`); always `reset-failed`. Windows: `taskkill /PID <pid> /T /F`, not `detached`.

**Output sanitizing:** reuse embedded `printable`/`stripControlChars` as claim.ts does (`process.stdout.write(lines.map((line) => \`${printable(line)}\n\`).join(""))`, line 1756). run-bounded writes its own lines to stderr.

**Dispatch pattern** (claim.ts 1784-1788):
```ts
if (command === "claim") runClaim(positional[0] as string);
else if (command === "done") runDone(positional[0] as string);
else if (command === "sweep") runSweep();
```

**Install wiring:** add a row next to `install/install.ts:7475` and `install/uninstall.ts:2951`:
```ts
// The host queue tool (plan 41-03, 2026-11-04, RUN-05): Workflow 17 runs each queue step through this path.
["scripts/runnable-ref/claim.js", "tools/grugops/claim.js"],
```
Add to `EMBED_SPECS` (joins `RUNNABLE_SET`, moves `RUNNABLE_SET_STAMP` in every runnable — serialize plans, Pitfall 1) and to `RUNNABLES` in `runnable-exit-contract.test.ts:79` as its own row (non-exit-2 contract).

---

### `scripts/bounded-run-model.ts` (config model, transform)

**Analog:** `scripts/claim.ts` lines 640-684 — copy exactly the shape:
```ts
export const QUEUE_DEFAULTS = Object.freeze({ wip_limit: 3, claim_cap: 2, stale_ttl_minutes: 30 });
export function parseQueueConfig(text: string | null): QueueConfig {
  let config: unknown = null; let invalidJson = false;
  if (text !== null) { try { config = JSON.parse(text); } catch { invalidJson = true; } }
  const queue: unknown = (config as { queue?: unknown } | null)?.queue;
  const values = (typeof queue === "object" && queue !== null ? queue : {}) as Record<string, unknown>;
  const notes: string[] = [];
  const pick = (key: keyof typeof QUEUE_DEFAULTS): number => {
    const fallback = QUEUE_DEFAULTS[key]; const value = values[key];
    if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) return value;
    if (invalidJson) notes.push(`queue.${key} not read, the config is not valid JSON, default ${fallback}`);
    else if (value === undefined) notes.push(`queue.${key} not set, default ${fallback}`);
    else notes.push(`queue.${key} is not a positive integer, default ${fallback}`);
    return fallback;
  };
```
Defaults 600 / 3600 / 25 / 50 (D-01..D-04). Add the default<=ceiling check here so the validator imports it (one grammar authority, like `consult-model.ts`). Never throws on content.

---

### `scripts/validate-agent-factory.ts` (validator arm)

**Analog:** the `consult` arm, lines 956-972 — "ACTIVE-WHEN-PRESENT and LENIENT-WHEN-ABSENT", grammar imported, never restated:
```ts
if ("consult" in cfgObj) {
  const declared = parseConsultConfig(cfgObj);
  if (declared.kind === "invalid") {
    for (const finding of declared.findings) err(`${rel}: ${finding}`);
  }
}
```
Import at top like `import { parseConsultConfig } from "./consult-model.js";` (line 94). Add `validate.test.ts` coverage per the "every finding checkConfigForm can produce" case (validate.test.ts:1062-1102).

---

### `scripts/claim.ts` (claim record origin fields, classification)

**Field-injection guard to extend** (lines 211-223):
```ts
for (const [name, value] of [["by", by], ["agent", fields.agent], ["level", fields.level]]) {
  if (value !== undefined && /[\r\n]/.test(value)) {
    throw new Error(`claim: invalid "${name}" — must be single-line (no embedded newline): ${JSON.stringify(value)}`);
  }
}
```
Add `host`/`session`/`pid`, plus strict grammar with `unknown` fallback (RESEARCH line 305).

**Record write** (lines 234-247) — keep exactly one `at:`:
```ts
const agent = fields.agent === undefined ? "" : `agent: ${fields.agent}\n`;
const level = fields.level === undefined ? "" : `level: ${fields.level}\n`;
writeFileSync(join(claimDir, "claim.md"), `---\nby: ${by}\n${agent}${level}at: ${at}\ntask: ${task}\n---\n`, "utf8");
```

**Sweep to change** (`sweepStale` 539-590): the comment at 539 ("WALL-CLOCK TTL ONLY — this deliberately reads NO pid/host or any liveness signal") must be rewritten. Follow the existing `kept: string[]` out-param pattern to add `foreign`/`live`/`unknown` arrays; `sweepQueue` (594+) returns `{ released, reclaimed, kept, left }` — extend that object. Liveness function injected (like `now`) for tests; validate pid before `process.kill` (M9). Host hash: `createHash` is already imported in the claim embed (RESEARCH: `scripts/runnable-ref/claim.ts:98`).

**`release <task>`:** reuse `atomicRename(subtask, pending)` + `rmSync(claimDir, { recursive: true, force: true })` and the WR-07 "pending exists → kept" rule from `sweepStale` lines 575-588.

---

### `scripts/runnable-ref/claim.ts` (CLI lines)

**Analog:** `runSweep` lines 1738-1757:
```ts
const lines = [
  `swept ${reclaimed.length}`,
  ...changes,
  ...[...swept.kept].sort().map((task) => `kept ${task} (pending/${task}.md already exists, so the claim stays)`),
  ...[...swept.left].sort().map((name) => `left ${name} (not a claim the sweep can judge)`),
];
process.stdout.write(lines.map((line) => `${printable(line)}\n`).join(""));
```
Add `foreign <task>`, `live <task>`, `unknown <task>` the same way. `release` gets a `runRelease` mirroring `runClaim`/`runDone` and a dispatch line; `queueChange` + `renderAfter` pattern for honest failure messages. Update header contract (lines 20-24).

---

### `scripts/runnable-ref/state-check.ts` (UNQUEUED report)

**Analog:** ROLLABLE report, lines 3395-3420:
```ts
    rollable: rollable.map((r) => r.surface),   // --json field
...
  // A ROLLABLE line and a MOVE-ONLY count line are reports: neither changes the exit code
  const reports = [
    ...rollable.map((r) => `ROLLABLE  ${formatRollable(r)} — run ${ROLL_COMMAND} ${printable(rootArg)}`),
    ...moveOnly.map(...),
    ...trace.lines,
  ];
```
Add `...unqueued.map((u) => \`UNQUEUED ${u.folder} ${u.id} by ${u.by}\`)` into `reports` and `unqueued` into the JSON document; header line 36 lists report lines — add UNQUEUED there. Helpers (`subtaskRefFolder` claim.ts:690, `claimRecordFields` :846, `claimOwnerRefusal` :254 stem rule) reach state-check only via new `EMBED_SPECS` roots; queue paths come from `install/state-layout.ts` roots already listed in the state-check spec (`QUEUE_DONE_REL`, `CONTEXT_REL`, ...; add `QUEUE_CLAIMED_REL`).

---

### `scripts/generate-runnable-embeds.ts`

**Analog:** state-check spec row, lines 262-300 (`{ target, authorities: [{ module, roots: [...] }] }`). Each new row/root needs a doc-comment paragraph in the style "EMBED_SPEC_COUNT stays 7." (lines 202-260); adding runnables changes the count pin at line 667.

---

### `scripts/generate-role-adapters.ts` + `scripts/host-subagents.ts` (probe pointer)

**Analog constant** (generate-role-adapters.ts 284-290):
```ts
// The Safety line every adapter ends with: ... It is the ONE source both adapter bodies render
const HARD_LIMIT =
  "Agents merge only where the delivery setting a named human chose allows them to, and never merge a " + ...
```
Add a sibling exported `PROBE_POINTER` with the same comment style; push it beside `HARD_LIMIT` in the two body arrays (lines ~601 and ~636). Do not edit `HARD_LIMIT` (pinned in `scripts/check-diff-disposition.test.ts`).

**Other five hosts** (host-subagents.ts 183-188):
```ts
const pointer = `Read \`agent-factory/roles/${input.roleFile}\` now and act as that role. ${KIT_ROUTE}`;
return input.lens === null ? pointer : `${pointer}\n\n${lensLine(input.lens)}`;
```
Append the imported `PROBE_POINTER` (escaping already done by `tomlString`/`yamlString` downstream). Regenerate; expect `adapter-byte-baseline.test.ts` and `generate-role-adapters.test.ts` pins to move.

---

### `install/install.ts` (RECOV-04, TIDY-01)

**kitRouteFindings `absent` arm** (lines 2580-2586):
```ts
docFail(
  `kit route: the \`kitRoot\` field of ${markerFile} leads to ${orchestrator}, which ` +
    `${read.state === "absent" ? "is not present" : unreadState(read)} — a host with no Claude Code adapter that ` +
    `follows the route cannot reach the Orchestrator. Re-run install.js \`${doctorInstallCommand()}\` (then \`${doctorCheckCommand()}\`)`,
);
```
Add an existence test of `kitRoot` itself and a "does not exist on this machine" branch inside this one function.

**writeMarker kept()** (7752-7753):
```ts
const kept = (k: "kitRoot" | "grugopsHome" | "installMode", current: string): string =>
  kitFromThisRun ? current : (prevString(k) ?? current);
```
For `kitRoot`, keep prev only when `readUserFile(join(prev,"roles","orchestrator.md")).state === "ok"`; else current + a note.

**Closing notes** (11269+): add one `console.log("  ...")` line in the existing two-space indent style naming `.grugops/factory.config.json` and the resolved `<kitRoot>/config/factory.config.md`; needs an installer-output test.

---

### `agent-factory/workflows/17-task-claim.md`

**Analog:** its `## Session start` (lines 82-94): numbered imperative steps, e.g. step 4 "If ... run `node tools/grugops/upstream.js check` and report each printed line." Insert claim-origin report, salvage, UNQUEUED report, worktree offer in D-19 order in the same voice; rewrite the "Wall-clock TTL only; no pid/host liveness." sentence and the "accepted residual" paragraph. `scripts/flow-guidance-text.test.ts` pins order and wording (Pitfall 9) — update pins in the same plan, and add a `docs/audit/29-style-dispositions/49-NN.md`.

### `agent-factory/config/factory.config.md`

Copy row 27 (`| \`queue\` | object | see below | ... |`), a per-key table like rows ~105-108, and the read-at-use paragraph at line 389 ("a missing ... key — or the whole `queue` object — degrades to its lean default (`3 / 2 / 30`). A missing queue key is never an error"). Rewrite row 108's last sentence per D-11.

### `agent-factory/roles/_role-switch-protocol.md`

Sections today: `## The 5 steps` (11), `## The invariant` (31). Add one short section (probe rule + problem-report observation); role corpus 64,848 B vs WARN 68,000 / FAIL 71,600 (`scripts/check-foundation-guards.ts:3686-3688`); sentence limits 20/25 words.

## Shared Patterns

### Could-not-run / error contract
**Source:** `scripts/runnable-ref/claim.ts` header lines 30-40 and `couldNotRun(...)` calls (e.g. 1722-1730). **Apply to:** `recover.ts`; `run-bounded.ts` with its own codes. One `Error:` line on stderr, empty stdout, unexpected throw mapped to the could-not-run code; test in `runnable-exit-contract.test.ts`.

### Exec-form git, never a shell string
**Source:** `scripts/runnable-ref/upstream.ts:931-945`. **Apply to:** recover (salvage `GIT_INDEX_FILE` via `extraEnv`, worktree list `--porcelain -z`, `for-each-ref --contains`), run-bounded (`systemd-run`, `systemctl`, `taskkill`). Never `--force`, `-D`, stash, reset, clean.

### Read-at-use config with defaults and notes
**Source:** `scripts/claim.ts:640-684`. **Apply to:** bounded-run config; validator imports the same parser.

### Report lines never change exit code
**Source:** `state-check.ts` 3409-3412 comment. **Apply to:** UNQUEUED, sweep `foreign/live/unknown` lines.

### Note writing
Only via `note.js add` / `scripts/context-io.ts` `appendNote` (salvage observation, problem-report observation, release decision). Test fixtures must be sealed through `appendNote`.

### Generated files
Never hand-edit adapters or embed regions; run generator + freshness check; `RUNNABLE_SET_STAMP` moves in every runnable on any embed change — serialize embed-touching plans.

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| process-tree kill / systemd scope logic in `run-bounded.ts` | runnable | process control | No runnable spawns a long-lived child or kills a group; use RESEARCH Pattern 1 (measurements M1-M6) |
| salvage snapshot + worktree offer logic in `recover.ts` | runnable | git write (branch create) | No runnable creates refs; existing git use (upstream) is read-only. Use RESEARCH Patterns 3-4 |
| UNQUEUED fixtures without `queue/` | fixture | — | Build with `appendNote`; shapes in RESEARCH line 391 |

## Metadata

**Analog search scope:** `scripts/`, `scripts/runnable-ref/`, `install/`, `agent-factory/{roles,workflows,config}`, `docs/audit/`, `README.md`
**Files scanned:** ~15
**Pattern extraction date:** 2026-12-16
