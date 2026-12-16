# Stack Research

**Domain:** grugops v3.2 "Branching, safe runs and roadmap": stack additions for a markdown agent-factory kit with a TypeScript tooling layer (tsc to committed `.js`, Node 22+, zero runtime dependencies on hosts)
**Researched:** 2026-12-16
**Confidence:** HIGH for the git-host, git, Claude Code and process-bound facts (vendor docs plus measurements on this machine). MEDIUM for the Windows path root causes (read from the 3.1.0 CI log; one Node behaviour still needs a check on windows-latest). LOW or `UNKNOWN - verify` for how non-Claude hosts handle background commands and for macOS process bounds.

## TL;DR

**No new runtime dependency and no new dev dependency.** Every v3.2 feature can be built from what is already there: Node 22 stdlib (`node:child_process`, `node:path`, `node:fs`, `node:url`), `git` (2.36 or later), `gh` (already used by `host-protection.js` and Workflow 05 step 8), and optional OS tools that are probed for, never required (`systemd-run`, `taskkill`). Hold `typescript ~6.0.3` and `vitest ~4.1.x` for this milestone. TypeScript 7.0.2 (2026-07-08) and vitest 5.1.2 (2026-11-25) both exist, but a compiler change rewrites committed `.js` and would flood the freshness gate in the same milestone that is trying to turn Windows green.

The new code is four small units, all inside the existing runnable pattern (`scripts/runnable-ref/*.ts` compiled to `tools/grugops/*.js` in host repos):

1. **An integration-branch landing step** (prose plus `gh` commands, with an optional helper inside an existing runnable): push `develop`, then *list, then edit or create* one PR from `develop` to `main`. Before choosing the model it reads `allowed_merge_methods` and `required_linear_history` through `host-protection.js`.
2. **A bounded-run runnable** (`run-bounded.ts` → `tools/grugops/run-bounded.js`): a wall-clock limit with a process-tree kill on every OS, a real memory cap through a `systemd-run --user --scope` unit where one exists, and a report of which limits actually applied.
3. **Session-start recovery checks** (in `claim.ts`/`state-check.ts` or a new runnable): `git worktree list --porcelain -z` plus `git status --porcelain=v1 -z` per worktree, a dead-claim sweep, and a claim-on-spawn cross-check. All of it reports or offers. None of it deletes.
4. **Windows path hygiene**: one boundary predicate built on `path.resolve` + `path.relative` + `fs.realpathSync.native`, and no more `${root}/${rel}` string joins. This is the main root cause behind 1,097 red tests.

## Recommended Stack

### Core Technologies (already present; new uses only)

| Technology | Version | Purpose in v3.2 | Why Recommended |
|------------|---------|-----------------|-----------------|
| **GitHub CLI `gh`** | Tested on 2.103.3 (2026-10-26). The needed flags (`pr list --head/--base/--state/--json`, `pr create --head/--base/--title/--body-file`, `pr edit <n> --body-file/--title`) are long-standing in gh 2.x | Integration-branch model: open or update **one** PR from the integration branch to the protected `main` | Already the kit's host tool (Workflow 05 step 8, `host-protection.js`). `--head` "explicitly skip[s] any forking or pushing behavior" (gh help), so the push stays an explicit `git push`. **HIGH** (local `gh --help`) |
| **GitHub rulesets / branch protection** | Current GitHub.com docs | The hard floor the integration branch lands against | Rulesets and classic protection "work alongside each other, and all applicable rules are enforced… the most restrictive version of the rule applies". "Require a pull request before merging" means all changes to the target branch go through a PR, and a direct push is refused (classic protection shows `GH006: Protected branch update failed`). **HIGH** (docs.github.com) |
| **git worktree** | Floor **git 2.36** (adds `list --porcelain -z`); docs current at 2.56 | Leftover worktree report and the cleanup offer | `--porcelain` output "will remain stable across Git versions and regardless of user configuration. It is recommended to combine this with `-z`." It reports `locked [reason]` and `prunable <reason>`. **HIGH** (git-scm.com) |
| **Node `child_process.spawn`** options `timeout`, `killSignal`, `signal`, `detached` | Node 22 (options added in v14.18/v15.13) | Wall-clock bound in `run-bounded.js` | Stdlib and cross-platform. Watch out: on Linux "child processes of child processes will not be terminated when attempting to kill their parent", so the runnable must kill the **process group** (POSIX: `detached: true`, then `process.kill(-pid)`) or the **tree** (Windows: `taskkill /PID <pid> /T /F`). **HIGH** (nodejs.org v22 docs) |
| **`systemd-run --user --scope -p MemoryMax=<n> -p MemorySwapMax=0`** | systemd with cgroup v2 and the `memory` controller delegated to the user manager (here: systemd 259, `user@.service` controllers `cpu memory pids`) | The only real per-probe memory cap on Linux, and isolation (the OOM kill lands in the probe's own scope, not the orchestrator's tmux scope) | **Measured 2026-12-16:** a node loop allocating Buffers under `MemoryMax=64M` was killed at once (exit 137) and the calling shell survived. **HIGH** on this host. Optional: probe for it, never require it |
| **`taskkill /PID <pid> /T /F`** | Built into Windows | Tree kill for the Windows arm of `run-bounded.js` | `/t` "Ends the specified process and any child processes started by it". **HIGH** (learn.microsoft.com) |
| **`fs.realpathSync.native` + `path.resolve` / `path.relative`** | Node 22 | Canonical path comparison on Windows (8.3 short names such as `RUNNER~1`, `\` against `/`, drive-letter case) | The repo already uses `realpathSync.native` as rung 1 of `context-io.ts`'s `canonicalDirectoryPath`. Extend that one authority to the runnables. Do not add a second one. **MEDIUM**: that it expands 8.3 short names on Windows is `UNKNOWN - verify` with a one-test run on windows-latest |

### Supporting conventions and host settings (no installs)

| Item | Version | Purpose | When to Use |
|------|---------|---------|-------------|
| **`CLAUDE_CODE_TOOL_MEMORY_LIMIT`** (for example `4G`) | Claude Code v2.1.233+ (Monitor covered from v2.1.246) | Claude Code's own memory cgroup over *all* of a session's Bash/PowerShell/Monitor commands. One shared cap, Linux and WSL only | Document it in the run/install docs as the Claude Code way to keep one runaway build from starving the session. "When commands can't stay under the cap, the kernel kills a command, and nothing in its result names the cap." It is a session-wide cap, not a per-probe one, so `run-bounded.js` is still needed. **HIGH** (code.claude.com/docs/en/tools-reference) |
| **`OOMPolicy=continue`** on the orchestrator's scope, or user-level `DefaultOOMPolicy=continue` | systemd | Stops systemd from stopping a whole tmux scope (and the orchestrator in it) when one child is OOM-killed | systemd.scope(5): OOMPolicy "Defaults to the setting DefaultOOMPolicy=… except for units where Delegate= is turned on, where it defaults to continue". This is the mitigation the capdesk session applied. Document it as a user host setting, not a kit change. Whether the Claude Code tool-memory cgroup's OOM still triggers the parent scope's `stop` is `UNKNOWN - verify` |
| **`CLAUDE_CODE_SESSION_ID`** | Claude Code (set in Bash/PowerShell tool subprocesses and hooks) | Optional `session:` field on a claim record, so session-start recovery can tell "claimed by an earlier session" from "claimed by this one" | Claude Code only. Other hosts have no documented equivalent (`UNKNOWN - verify`), so the host-neutral rule must not depend on it. **HIGH** that the variable exists |
| **`git status --porcelain=v1 -z --untracked-files=all`** | git 2.x | "Uncommitted edits left by a dead agent" detection per worktree | Stable machine format. Pair it with `git merge-base --is-ancestor <wt-HEAD> <target>` to classify a worktree as merged or unmerged |
| **`node --max-old-space-size=<MB>`** (via `NODE_OPTIONS` for node children) | Node 22 | Second layer for node probes only | **Measured 2026-12-16:** with `--max-old-space-size=64` a script still reached **430 MB RSS** by allocating Buffers (off-heap). It bounds the V8 heap, not the process. Never present it as a memory limit on its own |

### Development Tools (unchanged; usage notes)

| Tool | Purpose | Notes |
|------|---------|-------|
| vitest `~4.1.8` (installed 4.1.8; 4.1.12 is the newest 4.1.x) | Windows-green work | Keep `maxWorkers: 1`, `fileParallelism: false`. Use `test.skipIf(process.platform === "win32")` **only** for POSIX-only primitives (mkfifo, POSIX mode bits, unprivileged symlinks), each with a recorded reason. Never use it to hide a path bug. The repo rule that no bound may depend on the OS still applies. Run one file at a time locally |
| typescript `~6.0.3` | Build | Hold. TS 7 (native port) is a separate decision with its own freshness re-baseline |
| `gh` + `git` on the windows-latest runner | Windows CI | Already present on GitHub-hosted images. No new setup step |

## Installation

```bash
# Nothing to install. v3.2 adds no runtime and no dev dependency.
# Host prerequisites stay: Node 22+, git (>= 2.36 for `worktree list --porcelain -z`), gh (only for the
# integration-branch and agent-merge paths, as today).

# Optional host settings the docs may recommend (user's choice, never written by the installer):
#   Linux/WSL + Claude Code:   export CLAUDE_CODE_TOOL_MEMORY_LIMIT=8G
#   Linux + systemd (tmux):    ~/.config/systemd/user.conf.d/10-oom-continue.conf  ->  [Manager] DefaultOOMPolicy=continue
#                              then: systemctl --user daemon-reexec
```

## Feature-by-feature integration notes

### 1. Branching model (`trunk`, `github-flow`, `integration-branch`)

**Verified host facts the design can rest on:**

- A direct push to a branch whose ruleset or protection requires a PR is refused by the host (GH006 for classic protection; the ruleset rejection is also a refusal, and its exact text is not pinned: **do not parse error strings**, check the exit code). So `push_main: true` against a protected `main` *must* fail, and the kit is right to treat the host as the floor. HIGH.
- Ruleset `pull_request` parameters on the REST schema (read 2026-12-16 from github/rest-api-description): `allowed_merge_methods` (`merge|squash|rebase`, at least one), `dismiss_stale_reviews_on_push`, `require_last_push_approval`, `required_approving_review_count`, `required_review_thread_resolution`, `require_code_owner_review`. `required_linear_history` is a separate rule. "Require linear history… merged PRs must be squash or rebase merges." HIGH.
- **Long-lived integration branch and merge method (critical):** GitHub: "Squash merging works best for short-lived branches… later pull requests can include commits that were already squashed into the base branch". For long-running branches use a merge commit, or rebase the branch before the next PR. Rebase-merge "creates new commit SHAs" even on an ancestor. So `integration-branch` works cleanly **only with the merge-commit method**. After the human merges, `develop` catches up with `git fetch origin && git merge --ff-only origin/main`. With squash, rebase or required linear history, `develop` must be reset to `origin/main` after every merged batch, which is destructive if new work landed on `develop` in the meantime. HIGH (docs.github.com/about-pull-request-merges).
- Strict required status checks ("Require branches to be up to date") need the PR head to contain the base tip. The fast-forward sync above gives that. HIGH.
- Rulesets: public repos on Free; private repos need Pro, Team or Enterprise Cloud. Classic branch protection has the same split. A private repo on Free has **no** host floor, so `host-protection.js` must report `unprotected` or `UNKNOWN - verify` there, never `protected`. MEDIUM (search summary of the managing-rulesets page).
- GitHub allows only one open PR per head/base pair, so "one PR per batch" is natural: pushing more commits to `develop` updates the open PR. MEDIUM (widely documented behaviour; exact API error text not pinned).

**Idempotent "open or update" pattern (recommended, no error-string parsing):**

```bash
git push origin develop                       # never --force; fast-forward only
n=$(gh pr list --head develop --base main --state open --json number --jq '.[0].number // empty')
if [ -n "$n" ]; then
  gh pr edit "$n" --title "<batch title>" --body-file <batch-body.md>
else
  gh pr create --head develop --base main --title "<batch title>" --body-file <batch-body.md>
fi
```

In a TS runnable, do the same through `spawnSync("gh", [...])` with `--json` parsing (the `host-protection.ts` pattern), and not through a shell string. A plain `gh pr create || gh pr edit` fallback would hide real create failures (auth, permissions), so do not use it.

**Integration point:** extend `delivery` (factory.config) with a `model` field and an `upstream`/`host_branch` field. Teach `host-protection.js` to also report `allowed_merge_methods` and `required_linear_history` for the host branch, so Workflow 01/00 can refuse `integration-branch` (or name the reset-after-merge cost) when merge commits are not allowed. **Who authors the PR matters:** if the agent's `gh` runs with the human's own token, the human is the PR author, and GitHub does not let authors approve their own PRs. With `required_approving_review_count ≥ 1` or `require_last_push_approval`, a solo maintainer then cannot merge without a second account or bypass. That is a setup decision to surface, not a kit bug. MEDIUM; see PITFALLS.

### 2. Safe runs and recovery

**Claude Code background-command facts (official docs, HIGH):**

- "When a foreground command reaches its timeout without finishing, Claude Code moves it to the background instead of stopping it, unless the command starts with `sleep`." In an interactive session, "a background subagent's command can move after 3 minutes" (the capdesk 180 s).
- "A command that a **foreground** subagent started stops when that subagent's run ends… A command that the main conversation or a **background** subagent started keeps running after a final response, until it exits, is stopped, or reaches its time limit." Also, "Claude Code runs subagents in the background by default". **So a grugops role agent's backgrounded probe outlives the role by default.** This is exactly the 2026-11-29 OOM.
- "A local session you work in from a terminal… has no time limit on background commands." `-p`, SDK, CI and cloud sessions get 30 min (2 h max) from v2.1.285. Background tasks are cleaned up when Claude Code exits, including `setsid`/`timeout`-detached children on macOS/Linux.
- `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1` turns auto-backgrounding off, so a command that hits its timeout *stops*. This is a strong, simple option for unattended orchestrator runs, but it also turns off background subagents. Present it as a trade-off and do not set it from the installer.
- Stop tools: the `TaskStop` tool (by task ID) and `/tasks`.
- GitHub issues (#83627, #80834, #87496, #88071) report version-specific divergences (killed at subagent turn end, killed after idle). LOW. They show the behaviour has moved between versions, so the kit rule must not rely on the host killing anything.

**Other hosts:** whether Codex CLI, Antigravity CLI, OpenCode, Copilot CLI or Pi background long commands, and whether those outlive a sub-agent, is `UNKNOWN - verify`. The rule therefore has to be host-neutral: *bound it yourself, and stop what you started before hand-back.*

**Portable bounding (opinionated):**

| Platform | Time bound | Memory bound | Verdict |
|----------|-----------|--------------|---------|
| Linux | `run-bounded.js` (spawn `detached`, kill the process group at the deadline), or `timeout <s>` (GNU coreutils, exit 124; measured) | `systemd-run --user --scope -p MemoryMax=… -p MemorySwapMax=0` when `systemd-run` exists **and** the user manager lists `memory` in `cgroup.controllers`; otherwise `CLAUDE_CODE_TOOL_MEMORY_LIMIT` (Claude Code only); `--max-old-space-size` as the node-only second layer | Real cap available. HIGH |
| macOS | `run-bounded.js` (process-group kill). **No `timeout` by default** (Homebrew coreutils gives `gtimeout`) | No process-tree memory cap exists (the repo's own `vitest.config.ts` records this); `--max-old-space-size` only | Time bound only; report the memory bound as `not enforced`. MEDIUM (no Apple source found for "no timeout"; `UNKNOWN - verify` on current macOS) |
| Windows | `run-bounded.js` (spawn, then `taskkill /PID <pid> /T /F` at the deadline). **Windows `timeout` is a different command: it "pauses the command processor"** | Job Objects have no built-in CLI; `--max-old-space-size` only | Time bound only; memory `not enforced`. HIGH for the commands, design choice for the gap |

`run-bounded.js` prints the limits that *applied* (`time: 300s enforced`, `memory: 4G enforced (systemd scope)` or `memory: not enforced on this platform - UNKNOWN - verify`) and exits with the child's code or 124 on timeout. That is the no-fabrication form of the probe rule. The AGENTS.md line stays one sentence pointing at it (the Minimal AGENTS.md constraint; the AGENTS.md line ranges are claim-anchored, so plan that edit as its own task).

**Do not use `ulimit -v` / `prlimit --as` for node.** Measured 2026-12-16: `ulimit -v 200000; node -e 1` dies at V8 start-up ("Fatal process out of memory: SegmentedTable::InitializeTable", exit 133), because V8 reserves large virtual address ranges. `ulimit -m` (RSS) is not enforced on modern Linux.

**Worktree cleanup offer (git-scm.com, HIGH):**

- List: `git worktree list --porcelain -z`. Parse NUL-terminated records (`worktree`, `HEAD`, `branch`/`detached`, `locked [reason]`, `prunable <reason>`). Use `--expire <time>` to mark old missing ones prunable.
- Classify per entry: dirty (`git -C <wt> status --porcelain=v1 -z --untracked-files=all` non-empty), merged (`git merge-base --is-ancestor <HEAD> <target>`), locked, prunable.
- Offer, never do unasked: `git worktree prune --dry-run --verbose` for missing directories; `git worktree remove <path>` for clean ones. "Only clean worktrees… can be removed. Unclean worktrees… can be removed with `--force`… To remove a locked worktree, specify `--force` twice." So the kit never passes `--force` without a named-human yes, and never unlocks a lock it did not set.
- **Claude Code also sweeps `.claude/worktrees/` on its own:** it locks agent worktrees, releases locks of exited sessions, and removes clean ones older than `cleanupPeriodDays`. It **keeps** any worktree with changed or untracked files or unpushed commits, and leaves `-p` worktrees locked. That is how about 65 piled up. grugops's offer should complement this sweep and not fight it: report the kept-with-work ones, link them to dead claims, and let the human choose. HIGH (code.claude.com/docs/en/worktrees).

**Wrong-OS `kitRoot`:** no new stack. Use `existsSync` + `statSync().isDirectory()` + the kit sentinel. To name the cause, classify the recorded shape with `path.win32.isAbsolute` and `path.posix.isAbsolute`. Watch out: `path.win32.isAbsolute("/Users/x")` is **true** (drive-relative root), so test for a drive letter (`/^[A-Za-z]:[\\/]/`) or a UNC prefix explicitly instead of trusting `isAbsolute` across platforms.

**Dead claims:** reuse `claim.js sweep` (TTL `queue.stale_ttl_minutes`, default 30). Do not use `process.kill(pid, 0)` liveness: claims are written by the short-lived `claim.js`, so a recorded PID means nothing. Optionally record `session: $CLAUDE_CODE_SESSION_ID` on Claude Code. The host-neutral rule stays "at Orchestrator session start, every claim not made in this session is a recovery candidate".

### 3. Claim-on-spawn check

No new stack. It belongs with `state-check.ts`/`claim.ts`, which already parse claim records (`by:`, `at:`) and sealed note stamps. Compare note `at` against claim `at` as ISO-8601 strings parsed with `Date.parse`. No date library.

### 4. Host roadmap file

No new stack. It is markdown under `memory-bank/plans/roadmap.md` plus a contract and byte budget in `state-check.ts` (the existing nine-budget mechanism). The forecast is "a range of working days plus a confidence, never a date", so no calendar or working-day library is needed. Any date math that does creep in uses `Date` in UTC only.

### 5. Dynamic role agent

No new stack. Claude Code watches `.claude/agents/` and picks up a new agent file "within a few seconds… with no restart needed" (code.claude.com/docs/en/sub-agents, HIGH). But writing role files there breaks the single-source rule and leaves files behind. Recommended: write the generated role as a state artifact (for example under `.grugops/`), and hand it to the host's generic sub-agent (`general-purpose` on Claude Code; each host's spawn tool elsewhere) as "read this file and act as this role". The verifier is a fixed role or a second generic sub-agent. Whether other hosts hot-load agent files is `UNKNOWN - verify`. The harness-audit guidance (claude.dev blog "unhobbling agent harnesses") was not read in this research: `UNKNOWN - verify`.

### 6. Windows CI green: root causes read from the 3.1.0 log

From `ci-310-main-windows.log` (run 49498084134; 1,097 failures), clustered by message:

| Cluster | Count (lines) | Root cause | Fix pattern |
|---------|--------------|------------|-------------|
| `the path C:\Users\RUNNER~1\…\target/memory-bank/… is not below the repository root` (read-sites, state-check, trace-render, install migrate) | ~600+ | Paths composed as `` `${repoRoot}/${rel}` `` (for example `trace-render.ts:410`) give mixed separators, then `isWithin` compares against `root + path.sep` (`\`) | Compose with `path.join(root, ...rel.split("/"))`. Make `isWithin` use `path.relative`: `rel !== "" && rel !== ".." && !rel.startsWith(".." + sep) && !path.isAbsolute(rel)`, after canonicalizing both sides |
| `../design is not the top of a git checkout` (upstream tests) | ~40 | `git rev-parse --show-toplevel` returns long, `/`-separated paths (`D:/a/...`, `C:/Users/runneradmin/...`) while `os.tmpdir()` on runners gives the 8.3 form `C:\Users\RUNNER~1\...` | Canonicalize both sides through the one authority (`realpathSync.native`, then `path.resolve`); on win32 compare case-insensitively |
| `premise: the printed command ran from C:\Users\RUNNER~1\…, inside the checkout` | ~34 | Same short-name and separator comparison in test premises | Same helper, in tests too |
| `install.js: the Pi sub-agents need the pi-subagents package` | ~16 | Host-tool detection that differs on Windows (probably command or `.cmd` resolution) | `UNKNOWN - verify`; read in the Windows phase |

**Path-portable test conventions (adopt as a short checklist in the Windows phase):**

- Use `fileURLToPath(import.meta.url)`, never `new URL(import.meta.url).pathname` (gives `/D:/…`). Two `.pathname` sites exist in `scripts/` and `install/`.
- For dynamic `import()` of an absolute path, use `pathToFileURL(p).href` (a bare `C:\…` path is not a valid ESM specifier).
- Temp dirs: `fs.mkdtempSync(path.join(os.tmpdir(), "x-"))`, then `realpathSync.native` once, and use only the canonical form afterwards.
- Expected strings in assertions: build them with `path.join` or normalize the actual value to `/` with `.split(path.sep).join("/")`. Never hard-code `/tmp` (76 test sites mention `/tmp`).
- Spawning: run node scripts as `spawnSync(process.execPath, [script, ...])`. A `.cmd`/`.bat` (npm, npx, gh shims) needs `shell: true` or `cmd.exe /d /s /c`, because Node refuses to spawn them without a shell since the April 2024 security release (CVE-2024-27980). Quote arguments yourself in that case.
- Symlinks on Windows need admin or Developer Mode (runners are admin, users often are not). Use `"junction"` for directory links in fixtures, or `skipIf` with a recorded reason.
- POSIX mode bits (`chmod 0o000`, exec bits) are not enforced on Windows. Those cases are platform-shape skips, recorded like the existing `check-platform-shapes` mkfifo remainder.
- Line endings are already pinned LF by `.gitattributes`. Keep it that way.
- Mitigation not to use as the fix: pointing `TEMP`/`TMP` at `${{ runner.temp }}` in CI would hide the 8.3 bug users with long Windows user names will hit.

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| `run-bounded.js` (stdlib Node, probes for systemd-run) | Prose rule "`timeout 300` + `--max-old-space-size=4096`" (the capdesk rule) | Fine as a Linux-only stopgap. It fails on Windows (`timeout` pauses), on macOS (no `timeout`), and does not bound Buffer/native memory (measured 430 MB under a 64 MB heap flag) |
| `systemd-run --user --scope -p MemoryMax` per probe | `CLAUDE_CODE_TOOL_MEMORY_LIMIT` alone | Use it alone when the host is Claude Code on Linux/WSL and a single session-wide cap is enough. It does not give per-probe limits and does not exist on other hosts |
| List, then edit or create with `gh` | `gh pr create \|\| gh pr edit` | Never: it hides real create failures |
| List, then edit or create with `gh` | `gh api` REST calls | Only if a field `gh pr edit` lacks is needed. Keep GET-only `gh api` in `host-protection.js` |
| Merge-commit method for `integration-branch` PRs | Squash or rebase plus "reset `develop` to `origin/main` after merge" | When the host requires linear history. The model then needs a named-human-confirmed reset step and must refuse while `develop` holds unmerged work |
| `git worktree list --porcelain -z` | Scanning `.claude/worktrees/` on disk | Never. Disk scans miss worktrees elsewhere and misread lock state |
| Hold TS 6.0.3 / vitest 4.1.x | Upgrade to TS 7.0.2 / vitest 5.1.2 | In its own later phase, with a freshness re-baseline and its own Windows run |
| Fix path composition in code | Set `TEMP` to `runner.temp` in CI | Never as the fix (it masks a user-facing bug) |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Any npm runtime dependency (`execa`, `tree-kill`, `pidusage`, `upath`, `slash`, `cross-spawn`) | Breaks the zero-runtime-dependency host contract. Everything needed is stdlib or OS-provided | `node:child_process` + `taskkill` / process-group kill; `node:path` |
| `ulimit -v` / `prlimit --as` around node | Kills Node at V8 start-up (measured, exit 133) | `systemd-run --user --scope -p MemoryMax` |
| `--max-old-space-size` presented as "the memory limit" | Bounds the V8 heap only; Buffers/native memory are uncapped (measured) | Report it as a heap bound; real cap via cgroup |
| Windows `timeout` | A pause command, not a limiter | `run-bounded.js` |
| Relying on the host to kill a background probe | Claude Code documents that background subagents' commands keep running; other hosts are unknown | Bound it, then `TaskStop`/kill what you started before hand-back |
| `git worktree remove --force` (or `--force --force`) without a named-human yes | Deletes uncommitted work / overrides a lock | Report, classify, offer; `remove` without force only on clean ones |
| Parsing `gh`/`git push` error text (GH006/GH013 wording) | Wording is not a stable contract | Exit codes + `--json` reads + `host-protection.js` |
| `new URL(import.meta.url).pathname`, `` `${root}/${rel}` ``, `startsWith(root + "/")` | Windows-hostile; the main cause of the red job | `fileURLToPath`, `path.join`, the `path.relative` predicate |
| Writing generated dynamic roles into `.claude/agents/` | Second copy of role text; files left behind; Claude-only hot reload | State artifact + generic sub-agent |
| `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1` written by the installer | Also disables background subagents (the parallel path) | Document as an opt-in for unattended runs |

## Stack Patterns by Variant

**If the host repo is GitHub with a protected `main` and the human wants local integration:**
- Use `integration-branch` with the merge-commit method; fast-forward `develop` from `origin/main` after each human merge.
- Because the host floor stays intact and the next PR stays clean.

**If the host requires linear history or only squash:**
- Use `github-flow` (one short-lived branch per ticket or batch), or `integration-branch` with an explicit, human-confirmed "reset `develop` to `origin/main`" after each merge, refused while `develop` holds unmerged commits.
- Because squash/rebase rewrite history and a long-lived head re-proposes old commits.

**If the host is a private repo on GitHub Free (no rulesets/protection):**
- `host-protection.js` reports `unprotected`; the kit must say the hard floor is absent and not claim it.

**If running on Linux with systemd (tmux, desktop):**
- `run-bounded.js` uses a transient scope per probe; docs suggest `DefaultOOMPolicy=continue` and, on Claude Code, `CLAUDE_CODE_TOOL_MEMORY_LIMIT`.

**If running on macOS or Windows:**
- Time bound plus tree kill only; memory reported `not enforced`; the stop-before-hand-back rule carries the rest.

## Version Compatibility

| Item | Compatible With | Notes |
|------|-----------------|-------|
| `git worktree list --porcelain -z` | git >= 2.36 | Project UAT already uses git 2.39 and 2.53; `-z` without `--porcelain` is an error |
| `prunable` annotation in `worktree list` | git >= 2.31 (MEDIUM, from memory of release notes) | Use `--expire` to tune |
| `gh pr list/create/edit` flags above | gh 2.x (tested 2.103.3) | `gh pr create --dry-run` exists but "May still push git changes" |
| `CLAUDE_CODE_TOOL_MEMORY_LIMIT` | Claude Code >= 2.1.233 (Monitor >= 2.1.246), Linux/WSL | Shared cap per session |
| Background time limit in unattended sessions | Claude Code >= 2.1.285 (all sessions before 2.1.288) | Local interactive: no limit |
| `spawn` `timeout`/`killSignal`/`signal` | Node >= 15.13 (repo floor 22) | Kill the group/tree yourself |
| `.cmd`/`.bat` spawn without shell | Refused since Node 18.20.2 / 20.12.2 / 21.7.3 (CVE-2024-27980) | `shell: true` + own quoting |
| typescript 6.0.3 / vitest 4.1.8 (installed) | Node 22 | vitest 5 requires Node ^22.12 \|\| ^24 \|\| >=26; not adopted this milestone |

## Sources

- docs.github.com: available-rules-for-rulesets, about-rulesets, about-protected-branches (GH006 example, linear history, force pushes, bypass), about-pull-request-merges (squash vs long-running branches, rebase SHAs), managing-rulesets (plan availability): HIGH (fetched 2026-12-16)
- github/rest-api-description `api.github.com.json`, schema `repository-rule-pull-request` (`allowed_merge_methods` etc.): HIGH (read 2026-12-16)
- `gh pr create|edit|list|view --help`, gh 2.103.3: HIGH (local)
- git-scm.com/docs/git-worktree (page at 2.56.0); git 2.36.0 release notes (`-z`): HIGH
- code.claude.com/docs/en/tools-reference (Bash timeouts, background commands, "When a background command stops", time limits, `CLAUDE_CODE_TOOL_MEMORY_LIMIT`), /interactive-mode, /env-vars (`CLAUDE_CODE_SESSION_ID`, `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS`), /worktrees (cleanup sweep, locks), /sub-agents (agent file watching): HIGH (fetched 2026-12-16)
- github.com/anthropics/claude-code issues #83627, #80834, #87496, #88071, #85129: LOW (user reports; version-specific)
- freedesktop.org systemd-run(1); local `man 5 systemd.scope` / `systemd.service` (OOMPolicy) on systemd 259: HIGH
- nodejs.org/docs/latest-v22.x/api/child_process.html (`timeout`, `killSignal`, `detached`, `.bat/.cmd`, kill semantics): HIGH
- learn.microsoft.com windows-commands `timeout`, `taskkill`: HIGH
- Measurements on this machine, 2026-12-16 (Linux 7.0, systemd 259, Node 26.14): `systemd-run --user --scope -p MemoryMax=64M` kill (exit 137, caller survived); `--max-old-space-size=64` did not stop 430 MB of Buffers; `ulimit -v` kills node at start (exit 133); `timeout 2` exit 124: HIGH
- `.planning/todos/pending/*` (OOM report, branching, claim-on-spawn, Windows, dynamic role), 3.1.0 windows-latest CI log (run 49498084134), `scripts/runnable-ref/{state-check,trace-render,host-protection,claim}.ts`: project evidence
- macOS lacks `timeout` by default: MEDIUM (dev.to and other secondary sources; no Apple source); `realpathSync.native` expanding 8.3 names: `UNKNOWN - verify` on windows-latest

---
*Stack research for: grugops v3.2 Branching, safe runs and roadmap*
*Researched: 2026-12-16*
