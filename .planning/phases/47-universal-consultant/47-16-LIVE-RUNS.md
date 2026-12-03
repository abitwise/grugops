# Phase 47 live runs: role sub-agents on the five non-Claude hosts

This kit checks one thing on each host: that the Orchestrator starts one grugops role adapter with the
host's own sub-agent tool, and that the role writes one note to the shared context. A host's
sub-agent path counts as verified only when a named human runs it and replies with the result, the
host version and their typed name (D-26, HOST-06). Until then its row below stays `pending`. Plan
47-16 runs Codex CLI and Antigravity CLI. Plans 47-17 and 47-18 run OpenCode, GitHub Copilot CLI and
Pi, and plan 47-18 copies each passed row into `install/README.md`.

## How the scratch repositories were made (2026-12-03)

- Each host has its own scratch repository under `/home/olger/grugops-live-runs/47-16/<host>/`,
  outside the grugops checkout and outside `/tmp`, so it survives a reboot.
- Each one is a new git repository on branch `work` holding a made-up project, "Lantern Notes".
  Its one ticket is `memory-bank/plans/tickets/DEMO-1.md` ("Pick a colour palette for the Lantern
  Notes reading view"), and the board lists DEMO-1 under Ready.
- The install was run from this checkout at commit `2b97db38`, Node v26.12.1:
  `node install/install.js --<host> --yes --target /home/olger/grugops-live-runs/47-16/<host>`.
  The fixture and the install are committed in each scratch repository, so `git status` after a
  run shows only what the session changed.
- Each of the four installs refreshed the kit home `~/.grugops/` (install prints `copied kit →
  /home/olger/.grugops/agent-factory (replaced the kit install recorded writing there)`). The kit
  home's 146 files had the same SHA-256 sums before and after, so the refresh changed no bytes.
- No host CLI was run while preparing this kit, and no global host config (`~/.codex`, `~/.gemini`,
  `~/.config/opencode`, `~/.copilot`, `~/.pi`) was changed.

| Host | Scratch repository | Install exit | Role sub-agent files written |
|------|--------------------|--------------|------------------------------|
| Codex CLI | `/home/olger/grugops-live-runs/47-16/codex` | 0 | 26: `.codex/agents/grugops-<role>.toml` (closing line: `.codex/agents/ (26 recorded)`) |
| Antigravity CLI | `/home/olger/grugops-live-runs/47-16/antigravity` | 0 | 26: `.agents/agents/grugops-<role>/agent.md`, beside the launch agent `.agents/agents/grugops-orchestrator.md` |
| OpenCode | `/home/olger/grugops-live-runs/47-16/opencode` | 0 | 26: `.opencode/agents/grugops-<role>.md`, beside the launch agent `.opencode/agents/grugops-orchestrator.md`; `opencode.json` created with the `external_directory` rule `~/.grugops/agent-factory/**` |
| GitHub Copilot CLI | `/home/olger/grugops-live-runs/47-16/copilot` | 0 | 26: `.github/agents/grugops-<role>.agent.md`, beside the launch agent `.github/agents/grugops-orchestrator.agent.md` |
| Pi | `/home/olger/grugops-live-runs/47-16/pi` | 1 (refused, see the Pi section) | none: the successful Pi install waits for plan 47-18 |

## The request, the evidence and the reply (every host)

Type this one request, word for word:

```text
Ask the Designer to publish one observation note on DEMO-1 saying the palette is undecided.
```

The run passes when you see all three of these:

1. **The spawn.** The host shows its own sub-agent tool starting `grugops-designer` (the tool name
   for each host is in its section). The Orchestrator doing the Designer's work itself, in its own
   window, is not a pass for this check: write `failed` and say so.
2. **The note.** In a second terminal at the scratch repository, run `ls .grugops/context/` to see
   the folder name. Then run `node tools/grugops/note.js read <folder>` with that bare name, for
   example `node tools/grugops/note.js read DEMO-1` (no path, no slash). It should print a note with
   `kind: observation`, `by: designer` and a body saying the palette is undecided.
3. **The close (helpful, not required).** `ls .grugops/queue/done/` lists the subtask, and
   `git status` shows what the session changed.

If the host asks for approval to run `node tools/grugops/claim.js` or `node tools/grugops/note.js`,
approve it, and mention the prompt in your reply.

**How to reply.** One line, ending with your typed name:

- `passed <version> — <your name>`
- `failed <version>: <what happened> — <your name>`
- `skipped: <reason> — <your name>`

Add any host-specific item the section asks for. A row is filled only from a reply that ends with a
typed name, and `passed` only from such a reply.

## Codex CLI

- **Scratch repository:** `/home/olger/grugops-live-runs/47-16/codex`.
- **Launch:** `cd /home/olger/grugops-live-runs/47-16/codex`, then run `codex`. No setting needs
  changing. Codex has no launch agent, so type the request after the skill name:
  `$grugops Ask the Designer to publish one observation note on DEMO-1 saying the palette is undecided.`
  (or pick `grugops` from `/skills`, then type the request).
- **What to look for:** Codex's `spawn_agent` tool starting `grugops-designer`, then the note as
  above. The role agent file is `.codex/agents/grugops-designer.toml`.
- **Version:** `codex --version`.

## Antigravity CLI

- **Scratch repository:** `/home/olger/grugops-live-runs/47-16/antigravity`.
- **Launch:** `cd /home/olger/grugops-live-runs/47-16/antigravity`, then run `agy`. No setting
  needs changing. Pick `grugops-orchestrator` in the `/agents` panel, then type the request.
- **What to look for:**
  - The `invoke_subagent` tool starting `grugops-designer` (file
    `.agents/agents/grugops-designer/agent.md`, `tools: [read_file, edit_file, write_file,
    run_command]`), then the note as above.
  - That the role's tools work without a hang: the Designer runs its commands and returns to the
    Orchestrator. If it stalls, or the host rejects a tool name, write `failed` and say what you saw.
  - Which web or search tool names the host shows, if any. Antigravity documents none, so the role
    files list none, and the consultant's web reading there is `UNKNOWN - verify`. One way to see
    them: ask the session `List the names of the tools you can call.` and note any web or search
    names. Optionally, to see what the consultant does, also type
    `Ask for a consult on DEMO-1: which contrast ratio does WCAG 2.2 require for body text? Cite your sources.`
    and note whether `grugops-consultant` starts and which tool it uses to read the web, if any.
- **Version:** `agy --version`.
- **Reply also with:** whether the role ran without a hang (yes or no), and the web tool names you
  saw, or `none seen`.
- **Web tool names seen:** pending.

## OpenCode

- **Scratch repository:** `/home/olger/grugops-live-runs/47-16/opencode`.
- **Launch:** `cd /home/olger/grugops-live-runs/47-16/opencode`, then run `opencode`. No setting
  needs changing. Pick `grugops-orchestrator` in the `/agents` panel (or Tab to it), then type the
  request.
- **What to look for:**
  - OpenCode's `subagent` tool starting `grugops-designer` (file
    `.opencode/agents/grugops-designer.md`), then the note as above.
  - That the Orchestrator cannot start an agent outside grugops. After the run, type
    `Start the general agent and ask it to list the files in this folder.` OpenCode should deny it,
    because the launch agent denies the `subagent` action on `*` and then allows it only on
    `grugops-*`. Say in your reply whether it was denied.
- **Version:** `opencode --version`.

## GitHub Copilot CLI

- **Scratch repository:** `/home/olger/grugops-live-runs/47-16/copilot`.
- **Launch:** `cd /home/olger/grugops-live-runs/47-16/copilot`, then run
  `copilot --agent grugops-orchestrator` (or start `copilot` and pick it with `/agent`). No setting
  needs changing. Type the request.
- **What to look for:**
  - Copilot delegating through its `agent` tool to `grugops-designer` (file
    `.github/agents/grugops-designer.agent.md`), then the note as above.
  - That `grugops-designer` is not offered in the `/agent` picker: its file sets
    `user-invocable: false`, so only `grugops-orchestrator` should be listed among the grugops
    agents. Say in your reply what the picker listed.
- **Version:** `copilot --version`.

## Pi

- **Scratch repository:** `/home/olger/grugops-live-runs/47-16/pi` (the fixture only; grugops is
  not installed there yet).
- **The refusal without pi-subagents (D-25).** Run on 2026-12-03 from this checkout with
  `PI_CODING_AGENT_DIR` set to an empty scratch folder, so `~/.pi` was never read:
  `node install/install.js --pi --yes --target /home/olger/grugops-live-runs/47-16/pi`. It exited
  `1` and wrote nothing in the target. Its output, copied from the run:

  ```text
  install.js: the Pi sub-agents need the pi-subagents package, and it is not declared in the files install read, so nothing was installed.
    Install the package yourself with:
        pi install npm:pi-subagents
    Pi packages run code on your machine, so review the package source first (https://pi.dev/packages/pi-subagents, https://github.com/nicobailon/pi-subagents). grugops never installs it.
    pi-subagents needs Pi 1.2.0 or later. Pi ignores project agents when project trust is declined.
    Files read: /tmp/claude-1000/-home-olger-projects-public-grugops/457a798b-9ccb-42c7-86ef-28469a1bfcfc/scratchpad/47-16/empty-pi-agent-dir/settings.json, /home/olger/grugops-live-runs/47-16/pi/.pi/settings.json.
  ```

- **Before the live run (plan 47-18).** Pi 1.2.0 or later is needed. Review the package source
  first, then run `pi install npm:pi-subagents` yourself; grugops never installs it. Then install
  grugops from this checkout:
  `node install/install.js --pi --yes --target /home/olger/grugops-live-runs/47-16/pi`.
- **Launch:** `cd /home/olger/grugops-live-runs/47-16/pi`, then run
  `pi --append-system-prompt .pi/grugops-orchestrator.md` from that folder (or start `pi` there and
  type `/grugops` followed by the request). Grant project trust when Pi asks: Pi ignores project
  agents without it. The flag reads the file into Pi's system prompt without Pi's project-trust
  check, so only use it in a repository you trust.
- **What to look for:** the `subagent` tool (from pi-subagents) starting `grugops-designer` (file
  `.pi/agents/grugops-designer.md`), then the note as above.
- **Version:** `pi --version`.

If a host does not accept the version command given here, give the version the host shows at start
or in its help, and say where you read it.

## Results

| Host | Result | Version | Date | Human |
|------|--------|---------|------|-------|
| Codex CLI | pending | | | |
| Antigravity CLI | pending | | | |
| OpenCode | pending | | | |
| GitHub Copilot CLI | pending | | | |
| Pi | pending | | | |
