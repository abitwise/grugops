---
phase: 47-universal-consultant
reviewed: 2026-12-04T08:21:54Z
depth: standard
files_reviewed: 86
files_reviewed_list:
  - agent-factory/config/factory.config.md
  - agent-factory/packaging/adapters.md
  - agent-factory/packaging/subagent.frontmatter.md
  - agent-factory/roles/architect-design.md
  - agent-factory/roles/ba-pm.md
  - agent-factory/roles/consultant.md
  - agent-factory/roles/designer.md
  - agent-factory/roles/orchestrator.md
  - agent-factory/roles/_role-switch-protocol.md
  - agent-factory/roles/system-analyst.md
  - agent-factory/workflows/17-task-claim.md
  - agent-factory/workflows/19-consult.md
  - CLAUDE.md
  - docs/audit/28-claim-registry.md
  - docs/audit/29-style-dispositions/47-08.md
  - docs/audit/29-style-dispositions/47-12.md
  - docs/how-it-works.md
  - docs/usage.md
  - install/claude-version-doctor.test.ts
  - install/host-entries.test.ts
  - install/host-tools-prose.test.ts
  - install/host-tools.test.ts
  - install/host-tools.ts
  - install/installer-fs-census.test.ts
  - install/installer-paths.test-support.ts
  - install/installer-user-edit.test.ts
  - install/install-marker.ts
  - install/install.test.ts
  - install/install.ts
  - install/kit-source.ts
  - install/marker-binding.test.ts
  - install/migrate-v3-context.test.ts
  - install/migrate-v3-rollback.test.ts
  - install/README.md
  - install/sentinel-block-record.test.ts
  - install/state-layout.ts
  - install/uninstall-removal.test.ts
  - install/uninstall.ts
  - .opencode/agents/grugops-orchestrator.md
  - scripts/adapters-freshness.test.ts
  - scripts/adapters-freshness.ts
  - scripts/board-readonly.test.ts
  - scripts/canonical-frontmatter.test.ts
  - scripts/canonical-frontmatter.ts
  - scripts/check-banned-claims.test.ts
  - scripts/check-banned-claims.ts
  - scripts/check-foundation-guards.test.ts
  - scripts/check-foundation-guards.ts
  - scripts/check-role-rules.test.ts
  - scripts/check-role-rules.ts
  - scripts/check-uat-oracles.test.ts
  - scripts/check-uat-oracles.ts
  - scripts/claim.ts
  - scripts/compactor.ts
  - scripts/consult-model.ts
  - scripts/context-io.test.ts
  - scripts/fixtures/role-lenses.md
  - scripts/flow-guidance-text.test.ts
  - scripts/generate-catalog.test.ts
  - scripts/generate-catalog.ts
  - scripts/generate-host-entries.test.ts
  - scripts/generate-host-entries.ts
  - scripts/generate-role-adapters.test.ts
  - scripts/generate-role-adapters.ts
  - scripts/generate-runnable-embeds.ts
  - scripts/host-subagents.test.ts
  - scripts/host-subagents.ts
  - scripts/kit-model.test.ts
  - scripts/kit-model.ts
  - scripts/model-dial-consistency.test.ts
  - scripts/model-tiers.test.ts
  - scripts/model-tiers.ts
  - scripts/packed-install-check.ts
  - scripts/runnable-ref/claim-read-sites.test.ts
  - scripts/runnable-ref/claim.test.ts
  - scripts/runnable-ref/claim.ts
  - scripts/runnable-ref/note-read-sites.test.ts
  - scripts/runnable-ref/note.test.ts
  - scripts/runnable-ref/note.ts
  - scripts/runnable-ref/state-check.ts
  - scripts/runnable-ref/state-roll.ts
  - scripts/runnable-ref/trace-render.ts
  - scripts/runnable-ref/upstream.ts
  - scripts/tier-kit-text.test.ts
  - scripts/validate-agent-factory.ts
  - scripts/validate.test.ts
findings:
  critical: 1
  warning: 5
  info: 5
  total: 11
status: issues_found
---

# Phase 47: Code Review Report

**Reviewed:** 2026-12-04T08:21:54Z
**Depth:** standard
**Files Reviewed:** 86
**Status:** issues_found

## Summary

I reviewed what phase 47 changed in the 86 listed files (`git diff 0a8cfae3..HEAD`), reading the code around each change where I needed it. The committed `.js` twins were not reviewed, because they are freshness-checked against their `.ts` sources. The main areas were:

- the new host sub-agent renderer and spawn-grant readers (`scripts/host-subagents.ts`)
- the consult grammar and the lens thread format (`scripts/consult-model.ts`)
- the lens-thread completion rule in `claim.js done` and the `note.js thread` verb
- the installer's host-set writer, its stale-file retirement and its Pi package check
- the `.gitignore` block and its uninstall path
- the adapter generator's host pass, and the guard, oracle and validator arms
- the role, workflow and config docs

Several risks checked out clean:

- **Path handling and escaping.** Output paths come only from the registry with a fixed name alphabet. `yamlString` and `tomlString` escape correctly, and the `models.hosts` alphabet cannot break a TOML or YAML line.
- **Installer safety rules.** Install writes host sets only with ledger records and leaves files it does not own alone. Dry runs write nothing in the target. Uninstall removes only recorded, unedited bytes.

I ran several issues as live probes against the compiled scripts:

- **CR-01 is confirmed.** In a scratch repository, a lens task whose thread was written before a stale sweep can never complete afterwards.
- **WR-01 is confirmed.** `hostSpawnFindings("copilot", …)` returns no finding for `tools: ["*"]`.

The other main problems are three places where the docs and role text contradict the code (WR-02, WR-03, WR-04) and a Pi package check that hard-refuses valid setups (WR-05).

Already-known gaps (R02, R07, R08, R09, R10, GAP-47-16-AG, the `check:flip-manifest` manifest move) are not reported again.

## Critical Issues

### CR-01: A lens task becomes permanently un-completable after a stale sweep re-claims it

**File:** `scripts/runnable-ref/claim.ts:504` (also `scripts/claim.ts:581`), `scripts/runnable-ref/claim.ts:1501-1510`, `scripts/runnable-ref/note.ts:3208`

**Issue:** `lensThreadSinceClaim` accepts a thread only when its `at` is at or after the claim's `at`. `note.js thread` creates the thread file exclusively (`openSync(filePath, "wx")`), so a lens can write its thread only once per folder. Notes do not have this problem: a role can always add a new note after a re-claim. A lens cannot add a new thread. This sequence therefore deadlocks:

1. A lens claims a task and writes its thread.
2. The session dies before `claim.js done`. This is realistic: OpenCode and Pi run sub-agents in the background, per Workflow 17.
3. At the next session start, `sweep` returns the stale claim to `pending/`.
4. The Orchestrator re-claims the task, which stamps a new, later `at`.
5. `note.js thread` refuses: "lens risk already has a thread for task t1".
6. `claim.js done` refuses forever, and its line falsely says "no lens thread for this task".

Reproduced with the compiled runnables in a scratch repository: `claim` → `thread` → move the claim and thread `at` values back → `sweep` (reclaimed) → `claim` → `thread` (exit 1, refused) → `done` (exit 1, `not-done t1: no lens thread for this task in abc-consult-1/threads since …`).

Workflow 19's stop conditions cover only a thread "for another task", so the role text gives no recovery. A human must find and delete an untracked local file, and that also loses the lens answer.

**Fix:** When the existing thread names the same task, let the time check pass. The thread is already bound to one task and one lens, and each lens answers once per folder. For example, in `lensThreadSinceClaim`:
```ts
if (parsed.kind !== "ok" || parsed.task !== args.task) return false;
if (thread.name !== lensThreadFileName(parsed.lens)) return false;
// A thread is written once per lens per folder and names its task; a re-claim of the same task
// cannot produce a newer one, so the claim time does not apply to it.
return args.slot === CONSULT_DYNAMIC_SLOT || parsed.lens === args.slot;
```
Alternatively, have `runThread` exit 0 (`threaded … (already written for this task)`) when the existing thread parses and names the same `--task`, and have `done` accept a same-task thread from before the claim. Either way, make the `not-done` line say that a thread exists but predates the claim, rather than saying "no lens thread".

## Warnings

### WR-01: `hostSpawnFindings` misses Copilot's wildcard tool grant, so the "fail closed" guard passes a file that can spawn

**File:** `scripts/host-subagents.ts:623-625` and `:698-701`

**Issue:** For Copilot, the guard flags a missing `tools` key (all tools) and the names `agent`, `custom-agent` and `task`. It does not flag `tools: ["*"]` or `tools: [*]`. As I recall from Copilot's custom agents docs, that value turns on every tool, `agent` included; I did not re-check the current page. Probe: `hostSpawnFindings("copilot", "---\nname: x\ntools: [\"*\"]\n---\n")` returns `[]`.

The module header says these readers "fail closed: … a grant … written in a form they do not read, is a finding, never a pass". A wildcard is exactly such a form, and `guard_host_spawn` would PASS a Copilot role file carrying it. The same gap applies to an unknown wildcard on Antigravity or Pi. A Pi role file with no `tools` key also passes. Whether pi-subagents then gives the child its extension tools, `subagent` among them, is `UNKNOWN - verify`.

**Fix:** In `toolsGranting`, treat any tool token holding `*` as a grant on every host with a tool list. For Pi, treat an absent `tools` key as a finding, as Copilot already does:
```ts
for (const t of toolNames(tools.value)) {
  if (t.includes("*")) findings.push(`its \`tools\` list holds the wildcard \`${t}\`, which can grant the host's spawn tool`);
  else if (spawnTools.includes(t.toLowerCase())) findings.push(`its \`tools\` list grants \`${t}\`, the host's spawn tool`);
}
// pi: if (!keys.has("tools")) findings.push("it has no `tools` key, so which tools it inherits is not read");
```
Add a `host-subagents.test.ts` case for `["*"]`.

### WR-02: Workflow 19 tells a lens to write its answer with `--body-file`, but the consultant role has no file-write capability and forbids other shell use

**File:** `agent-factory/workflows/19-consult.md:85`, `agent-factory/roles/consultant.md:4,35`

**Issue:** Panel step 10 says "Write the answer only with `node tools/grugops/note.js thread <folder> --lens <lens> --task <task> --body-file <path>`". The consultant declares `capabilities: read shell web`, so no edit capability. The rendered tool sets confirm it:

- `.claude/agents/grugops-consultant-risk.md`: `Read, Grep, Glob, Bash, WebFetch, WebSearch`
- Copilot: `[read, search, execute, web]`
- OpenCode: denies `edit`

The role's hard limits also say "Never edit a file … use the shell only for `note.js`, `claim.js` and `upstream.js`". A lens that obeys both texts cannot produce the body file. It either breaks a hard limit (a heredoc or redirect through the shell) or does not follow step 10. Workflow 16 makes `--body` the default and `--body-file` the long-body option, so step 10 is also stricter than the note writer's own procedure.

**Fix:** Change step 10 to `… (--body <text> | --body-file <path>)`, with `--body` as the normal form. Alternatively, grant the consultant the `edit` capability and say in the hard limits which files it may write. The first option keeps the no-edit limit.

### WR-03: The config reference says lens adapter stems in `models.roles` are refused, and does not document the lens precedence rule

**File:** `agent-factory/config/factory.config.md:136`, `:138`, `:153`

**Issue:** The `models` Refusals paragraph (136) refuses "a `roles` key that is neither a role filename stem in this kit nor a level adapter stem". The closed-sets paragraph (138) says "The two `roles` maps are closed to the role filename stems and level adapter stems this kit derives". The `models.effort.roles` row (153) repeats this.

Since plan 47-02, `configKeyStems` (`scripts/model-tiers.ts`) also admits the lens adapter stems (`consultant-customer`, `consultant-finance`, `consultant-regulator`, `consultant-risk`, `consultant-dynamic`). Workflow 19 `## Lenses` tells users to set exactly those keys.

The reference also never states the deliberate asymmetry recorded in `configKeyStems`: `models.roles["consultant"]` governs only the base adapter and does not cascade to the lenses, while `software-engineer` does cascade to its levels. A user reading the config reference would believe `consultant-risk` is refused, and would expect `consultant: opus` to move the lenses too.

**Fix:** Update those three places to "a role filename stem, a level adapter stem or a lens adapter stem (`consultant-<lens>`)". Add one sentence: "`consultant` sets only the base adapter (routing and synthesis); each lens is set by its own `consultant-<lens>` key and never inherits `consultant`."

### WR-04: `docs/usage.md` still says roles load one at a time on every non-Claude host, contradicting its own dispatch table

**File:** `docs/usage.md:12-16` vs `:50-54`

**Issue:** The start table rows for Codex CLI, Antigravity CLI, OpenCode, Copilot CLI and Pi each end "Roles load one at a time." The dispatch table further down the same page, updated by this phase, says those hosts run "Native sub-agents through `spawn_agent` / `invoke_subagent` / `subagent` / `agent` / `subagent` from the generated role set". Four of these are recorded as verified live. A user of the published docs gets two opposite answers to how roles run on their host.

**Fix:** Change the start-table cells to "The Orchestrator spawns role agents from the generated role set (see Role dispatch below); roles load one at a time only where sub-agents are off."

### WR-05: Install's Pi package check recognizes only `npm:pi-subagents` sources, and a named Pi install is then refused with no override

**File:** `install/install.ts:2911-2938` (`piSubagentsDeclared`, line 2915), `install/install.ts:8158`

**Issue:** `piSubagentsSource` accepts only the exact string `npm:pi-subagents` or `npm:pi-subagents@<version>`. Pi package declarations can name other source forms, such as a `git:` source, a local path or a scoped or forked npm name; whether this Pi version lists them in `packages` the same way is `UNKNOWN - verify` against Pi's docs. A user who installed pi-subagents another way is reported as not having it.

When the user names Pi (`--pi`, or Pi checked at the agent list), the whole run is refused with exit 1 (`refusePiWithoutPackage`). Pi's prompt template and launch file, which do not need the package, are refused with it. No flag gets past the check. A false negative in a heuristic presence check therefore blocks the Pi install entirely.

**Fix:** Recognize the other documented source forms whose name ends in `pi-subagents` (for example `/(^|[:/@])pi-subagents(@[^/]*)?$/` on the source string). Alternatively, downgrade the named-Pi case to the same counted `verify` the unnamed case uses: skip only Pi's sub-agent set, still write the prompt template and launch file, and exit 3. Name the files read either way, as now.

## Info

### IN-01: Several new or edited texts still call every non-Claude spawn path `UNKNOWN - verify` after four were verified live

**File:** `docs/how-it-works.md:99`, `agent-factory/packaging/subagent.frontmatter.md:287`, `scripts/generate-host-entries.ts:153`

**Issue:**

- `how-it-works.md` says the path "is `UNKNOWN - verify` until a person runs it live".
- `subagent.frontmatter.md` says "Every spawn path off Claude Code is `UNKNOWN - verify` until a named human runs it live", and its R3 note says host loading "is not established".
- The `OPENCODE_LAUNCH_PERMISSIONS` doc comment says V2 `permissions` is `UNKNOWN - verify` "until a live OpenCode run (plan 47-16)".

The registry (`install/host-tools.ts` `subagents.verifiedLive`) records Codex, OpenCode, Copilot and Pi as verified live on 2026-12-03, and the dispatch tables say so.

**Fix:** Name the four verified hosts and keep `UNKNOWN - verify` for Antigravity only, or point to `install/README.md` for live-run status, as the catalog does with `SUBAGENT_LIVE_POINTER`.

### IN-02: Retiring a stale Antigravity role file leaves its empty `grugops-<name>/` folder behind

**File:** `install/install.ts:5301-5330` (`retireStaleHostSubagents`)

**Issue:** For the folder form `.agents/agents/grugops-<name>/agent.md`, retirement unlinks `agent.md` only. The recorded `dir` entry is carried forward, so uninstall removes the folder later. Until then, an empty agent folder sits in Antigravity's agents directory. How Antigravity treats an agent folder with no `agent.md` is `UNKNOWN - verify`.

**Fix:** After a successful unlink on a folder-form host, `rmdir` the parent when it is empty and it is a directory install recorded creating, as uninstall's `removeOwnedEmptyDir` does.

### IN-03: The lens `not-done` line gives a short path and no reason; the `else` branch is mis-indented

**File:** `scripts/runnable-ref/claim.ts:1501-1518`

**Issue:** The lens refusal names `${ref.folder}/threads`, while the sealed-note refusal names `.grugops/context/${folder}/`. It also says "no lens thread" when a thread exists but fails one of the checks (another task, an `at` before the claim, a parse refusal; see CR-01). The `if (!noteSinceClaim(...))` line in the `else` branch is not re-indented with its block.

**Fix:** Use `${CONTEXT_REL}/${ref.folder}/${CONTEXT_THREADS_SUBDIR}`. Return the reason from `lensThreadSinceClaim` (not present, another task, before the claim, unreadable) and print it. Re-indent the block.

### IN-04: Workflow 19 panel step 11 ("Read only your own subtask and the routing observation") contradicts step 9

**File:** `agent-factory/workflows/19-consult.md:84,86`

**Issue:** Step 9 tells the lens to read its sources in the order of `## Steps` steps 5 to 7: upstream, ADRs and notes, outside sources. Step 11 says "Read only your own subtask and the routing observation". Read literally, step 11 forbids the sourced reading the lens is required to do.

**Fix:** Change step 11 to say that, of the consult's own files, the lens reads only its own subtask and the routing observation, and never another lens's thread.

### IN-05: The threads ignore rule is matched only by exact text, so equivalent user rules still get a block and a doctor WARN

**File:** `install/install.ts:4967-4976` (`userIgnoresThreads`), `doctorThreadsIgnore`

**Issue:** Only a line equal to `**/.grugops/context/*/threads/` counts as the user's own rule. A repository that already ignores `.grugops/` or `.grugops/context/` still gets the appended block. If that user removes the block, `--check` warns on every run, and `--strict` makes that a nonzero exit.

**Fix:** Optional. Also accept a user line that ignores a parent of the threads path (`.grugops/`, `/.grugops/`, `.grugops/context/`), or document in install/README.md that only the exact line counts.

---

_Reviewed: 2026-12-04T08:21:54Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
