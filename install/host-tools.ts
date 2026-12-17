// host-tools.ts — the one registry of the host coding-agent CLIs grugops supports (phase 34, D-11).
//
// WHAT THIS OWNS. The supported host set, and for each host: its id, its display name (the bold
// first cell every per-host table uses), the short name prose uses, the target-root path whose
// presence means the host is in use, the files the host reads to reach the Orchestrator, the
// adapter kind the installer lays down for it, and how it dispatches roles. Every consumer that
// enumerates hosts derives its list from HOST_TOOLS: installer detection (install.ts detectTools()
// and the closing host line), and, in later plans of phase 34, the asymmetric-table oracle, the
// validator, the doc-table checks and the prose count-word scan. A host missing from one consumer,
// or a stale count anywhere, then fails red instead of drifting silently (set-literal drift is a
// known failure class in this repository).
//
// A NEW HOST IS ADDED HERE FIRST, as one row, in the same commit that moves HOST_TOOL_COUNT.
//
// IMPORT EDGES. This module is pure data and imports nothing: no node:fs (the installer fs census
// scans every install/*.ts) and nothing from scripts/ (install/ never imports scripts/, 33.1
// D-18/D-28). The reverse edge is allowed and deliberate: a scripts/*.ts module may import
// ../install/host-tools.js to read the registry (34-RESEARCH.md assumption A5).
//
// DETECTION. Every `detect` value is a POSIX path relative to the TARGET repository root. Detection
// never consults a user-level location (for example a home-directory config dir); a host that is
// configured only for the user and not in this repository is not reported, the same rule for every
// row.

/**
 * The closed set of adapter kinds the installer can lay down for a host. Every row's `adapter` is a
 * member, and every member is used by at least one row (asserted by install/host-tools.test.ts).
 */
export const HOST_ADAPTER_KINDS = [
  "claude-kit",
  "copilot-pointer",
  "pi-prompt-template",
  "agent-skill",
  "opencode-command",
] as const;

/** One adapter kind, derived from the tuple above so the two cannot disagree. */
export type HostAdapterKind = (typeof HOST_ADAPTER_KINDS)[number];

/**
 * How a host runs the factory's roles: `spawn` means the host starts each role as its own agent
 * (Claude Code subagents); `sequential` means the Orchestrator loads each role file into its own
 * context in turn (the portable baseline).
 */
export type HostDispatch = "spawn" | "sequential";

/**
 * HostSubagents (phase 47, D-30): a host's own sub-agent fact. `tool` is the tool the host's main agent spawns a
 * sub-agent with; `adapterDir` is the project directory, relative to the target root and ending in `/`, that the
 * host reads sub-agent files from (scripts/host-subagents.ts renders the role files under it); `requires` names the
 * host-side package the host needs before it has sub-agents at all, or null when the host has them built in.
 * grugops never installs that package: it is only named.
 *
 * It sits beside `dispatch`, which keeps its narrower meaning: how Claude Code's coordinator spawns and which form
 * the Claude commands print (generate-catalog.ts, install/host-tools-prose.test.ts). install/host-tools.test.ts holds
 * the two together: the rows with `dispatch === "spawn"` are exactly the rows whose `subagents.tool` is `Agent`.
 */
export interface HostSubagents {
  readonly tool: string;
  readonly adapterDir: string;
  readonly requires: string | null;
  /**
   * The live run a named human made of this sub-agent path (phase 47, D-26, plan 47-18): the Orchestrator started a
   * grugops role adapter with `tool` and the role wrote a note. Null when nobody ran it live, or when the run failed;
   * then every doc keeps the path `UNKNOWN - verify`. The results are recorded in
   * .planning/phases/47-universal-consultant/47-16-LIVE-RUNS.md; subagentLiveNote renders the doc phrase.
   */
  readonly verifiedLive: LiveRun | null;
}

/**
 * LiveRun (quick task 261019-ktd, 261018-vfm review WR-10, IN-14): a live run a human made of a launch form. What the
 * human saw depends on the form's kind. For a `panel` form, the human saw the panel list the launch agent, picked it,
 * and the pick worked: that shows the host read the agent file, not that its pointer body entered the session. For a
 * `command` form, the human started the host with the command and saw it load the launch file.
 *
 * date is the day of the run. hostVersion is the host version recorded with the run, or null when the run recorded
 * none; it is never filled from a `--help` read made while planning.
 */
export interface LiveRun {
  readonly date: string;
  readonly hostVersion: string | null;
}

/**
 * LaunchForm (quick task 261018-vfm, human 2026-10-18): how a user starts a session on a host with its launch file.
 * The shape is explicit because a host takes its launch file in one of two ways: on the command line (`command`:
 * `text` is the backticked command as the host gives it, plus any condition such as "from the repository root"), or as
 * a pick in a panel inside a running session (`panel`: `text` is the backticked agent name in the backticked panel).
 * The kind, not the text, decides the verb of every message that offers the form (launchSession, launchInvoke).
 *
 * verifiedLive is the live run a human made of the form (LiveRun), or null when nobody ran it live (then the form is
 * UNKNOWN - verify, as the host's documentation gives it; quick task 261019-ktd, review WR-10). It never covers
 * the kit route: whether a session started that way then follows the route to the role files is UNKNOWN - verify on
 * every host.
 *
 * caution is a clear-voice warning that install's closing notes print right after the form (launchInvoke), when using
 * the form carries a risk the host does not ask about; else null (quick task 261019-mq1, 261018-hs8 review WR-02).
 *
 * noun is what install's lines call the launch file (install.ts entryLabel; the generator's drift owner). An agent
 * definition the host lists as an agent is a launch agent. A file the host reads as text is a launch file: Pi appends
 * it to its system prompt and has no agents. It is a field, not derived from kind, because two `command` forms differ
 * here (quick task 261019-mq1, 261018-hs8 review IN-05).
 */
export interface LaunchForm {
  readonly kind: "command" | "panel";
  readonly text: string;
  readonly verifiedLive: LiveRun | null;
  readonly caution: string | null;
  readonly noun: "launch agent" | "launch file";
}

/** Every field of a registry row except its launch pair (LaunchPair, below). Not exported: HostTool is the row type. */
interface HostToolFields {
  /** The token installer output uses (`tools detected: <id> ...`). */
  readonly id: string;
  /** The display name: the bold first cell of every per-host table row. */
  readonly name: string;
  /** The word prose uses for this host. */
  readonly shortName: string;
  /** A POSIX path relative to the target root; its presence means the host is in use there. */
  readonly detect: string;
  /**
   * The files this host reads to reach the Orchestrator. A host reads each of them whenever it is present: the one
   * conditional entry file (AGENTS.md read through a `.gemini/settings.json` merge) left with that merge and its
   * entry gate (phase 34.1, D-12).
   */
  readonly entryFiles: readonly string[];
  /** What the installer lays down for this host. */
  readonly adapter: HostAdapterKind;
  readonly dispatch: HostDispatch;
  /**
   * The host's own sub-agent tool, the directory its sub-agent files live in, and the host-side package it needs
   * (phase 47, D-30; HostSubagents). Required on every row, so a new row is a compile error until it states one. Each
   * row names its source and retrieval date in a comment beside the value.
   */
  readonly subagents: HostSubagents;
  /**
   * How a user starts grugops on this host in a default session, as the host's own documentation gives it (phase 34.1,
   * D-21). Each row names its source in a comment beside the value. Install's closing notes print it for every chosen
   * agent (install.ts agentClosingLines); grugops has not run it on a live host, and the notes say so (UNKNOWN - verify).
   * It never names the launch form: that is launchForm below, which the closing notes add only when install wrote or
   * owns the row's launch file (quick task 261018-hs8, review WR-03).
   */
  readonly invoke: string;
}

/**
 * LaunchPair (quick task 261019-i3g, 261018-vfm review IN-13): a row's launch file and its launch form, as one type. A
 * row has both or neither, so a row that holds one and not the other does not compile, and a check
 * `h.launchAgent === null` narrows `h.launchForm` to a LaunchForm (LaunchHost below). Before it the two were
 * independent fields, held together only by a registry test, and install.ts step (f) carried a silent default for the
 * split case. install/host-tools.test.ts pins both split rows with @ts-expect-error.
 */
type LaunchPair =
  | {
      /**
       * The per-host launch file (quick task 261018-hs8): the agent definition or prompt file, named for
       * LAUNCH_AGENT_NAME, through which a user starts a session on this host as the Orchestrator; null for a host that has
       * none. A POSIX path relative to the target root. Ownership is per agent, never per adapter kind (D-05): Antigravity
       * CLI shares the `agent-skill` kind with Codex CLI, so a launch path in that kind's ADAPTER_FOOTPRINT would make
       * `uninstall --codex` remove Antigravity CLI's file. The path joins the kind's paths only through hostPointers and
       * hostFootprint below. Install writes it under its existing whole-file rule (install.ts writeWholeFileEntry, D-03 as
       * corrected; never the `.claude/` D-32 backup), and its body is the thin pointer POINTER_LINE (D-04), rendered by
       * scripts/generate-host-entries.ts. Required on every row, so a new row is a compile error until it states one.
       */
      readonly launchAgent: string;
      /**
       * The launch form (quick task 261018-hs8, D-05, D-06; typed by quick task 261018-vfm): how a user starts a session on
       * this host with its launch file, a LaunchForm (a `command` or a `panel` pick, its backticked text, and the live run a
       * human made of it, if any, as a LiveRun); null exactly when launchAgent is null (the other LaunchPair member): the pair is
       * one type, so a row cannot hold one without the other (quick task 261019-i3g, review IN-13). THE ONE SPELLING of it: launchSession below
       * words `--check`'s launch-file findings (hs8 D-06, with the panel wording the human gave on 2026-10-18), launchInvoke
       * below words install's closing clause (hs8 WR-03), and install/README.md's usage sections are checked to name each
       * backticked token of its text. Each row names its source in a comment beside the value.
       */
      readonly launchForm: LaunchForm;
    }
  | { readonly launchAgent: null; readonly launchForm: null };

/** A registry row: its fields and its launch pair. */
export type HostTool = HostToolFields & LaunchPair;
/** A registry row that has a launch file, and so a launch form (narrowed on `launchAgent !== null`). */
export type LaunchHost = Extract<HostTool, { readonly launchAgent: string }>;

/**
 * The Pi prompt template the installer writes (D-16): Pi turns `.pi/prompts/<name>.md` into the
 * slash command `/<name>`, so this file yields `/grugops`, the one command spelling across hosts.
 * Every later consumer imports this constant rather than spelling the path again.
 */
export const PI_PROMPT_REL = ".pi/prompts/grugops.md";

/**
 * AGENT_SKILL_REL (phase 34.1, D-08 as amended by D-20): the one project-level skill path Codex CLI and Antigravity
 * CLI both read. Codex CLI loads repository skills from `.agents/skills/` (learn.chatgpt.com/docs/build-skills,
 * retrieved 2026-10-11) and Antigravity CLI loads workspace skills from `<workspace-root>/.agents/skills/`
 * (antigravity.google/docs/skills/, retrieved 2026-10-11). Antigravity's migration page moves Gemini CLI's
 * `.gemini/skills/` to `.agents/skills/` (antigravity.google/docs/cli/gcli-migration/, retrieved 2026-10-11), so
 * `.gemini/skills/` is refuted as an entry path and is never written. The file is a whole-file entry rendered by
 * scripts/generate-host-entries.ts and copied by install from the kit source; every consumer imports this constant
 * rather than spelling the path again.
 */
export const AGENT_SKILL_REL = ".agents/skills/grugops/SKILL.md";

/**
 * OPENCODE_COMMAND_REL (phase 34.1, D-08): the project command file OpenCode reads. OpenCode loads project commands
 * from `.opencode/commands/`, and "the markdown file name becomes the command name" (opencode.ai/docs/commands/,
 * retrieved 2026-10-11), so this file gives `/grugops`. A whole-file entry rendered by
 * scripts/generate-host-entries.ts and copied by install from the kit source.
 */
export const OPENCODE_COMMAND_REL = ".opencode/commands/grugops.md";

/**
 * OPENCODE_CONFIG_REL (phase 34.1, D-14): the project config OpenCode reads at the repository root
 * (opencode.ai/docs/config/, retrieved 2026-10-11). Install merges the OpenCode external_directory rule into it (a
 * `permission.external_directory` allow rule for the kit root, recorded by the `opencode-permission` ledger kind,
 * install-marker.ts); ADAPTER_FOOTPRINT gives it to the `opencode-command` kind.
 */
export const OPENCODE_CONFIG_REL = "opencode.json";

/**
 * LAUNCH_AGENT_NAME (quick task 261018-hs8, D-01): the one name of the launch agent on every host, the same as the
 * Claude Code adapter `claude --agent grugops-orchestrator` starts. Every launch path below is built from it, so a host
 * whose agent ID comes from the file name gets this name.
 */
export const LAUNCH_AGENT_NAME = "grugops-orchestrator";

/**
 * ANTIGRAVITY_AGENT_REL (quick task 261018-hs8): Antigravity CLI's launch agent. Antigravity CLI reads workspace custom
 * agents from `.agents/agents/<name>.md`, and a user picks one as the primary agent in the `/agents` panel
 * (antigravity.google/docs/subagents/, retrieved 2026-10-18). It is Antigravity CLI's alone: the registry row's
 * launchAgent, never the shared `agent-skill` kind's footprint (D-05).
 */
export const ANTIGRAVITY_AGENT_REL = `.agents/agents/${LAUNCH_AGENT_NAME}.md`;

/**
 * OPENCODE_AGENT_REL (quick task 261018-hs8): OpenCode's launch agent. OpenCode reads per-project agents from
 * `.opencode/agents/`, and "the markdown file name becomes the agent name" (opencode.ai/docs/agents/, retrieved
 * 2026-10-18), so this file is the agent `grugops-orchestrator`. The OpenCode row's launchAgent (D-05).
 */
export const OPENCODE_AGENT_REL = `.opencode/agents/${LAUNCH_AGENT_NAME}.md`;

/**
 * COPILOT_AGENT_REL (quick task 261018-hs8): GitHub Copilot CLI's launch agent. Copilot CLI reads project custom agents
 * from `.github/agents/`, each a Markdown file with an `.agent.md` extension, and "the ID is the file name without the
 * `.agent.md` or `.md` extension" (docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/
 * create-custom-agents-for-cli, retrieved 2026-10-18), so this file is the agent `grugops-orchestrator`. The Copilot
 * row's launchAgent (D-05).
 */
export const COPILOT_AGENT_REL = `.github/agents/${LAUNCH_AGENT_NAME}.agent.md`;

/**
 * PI_LAUNCH_REL (quick task 261018-hs8, D-02): Pi's launch file, passed as `pi --append-system-prompt <path>`. Pi 1.1.0
 * `--help` documents that the flag takes text or a file's contents, and Pi's resource loader auto-discovers only
 * `.pi/SYSTEM.md` and `.pi/APPEND_SYSTEM.md` under the working directory (github.com/earendil-works/pi
 * packages/coding-agent/src/core/resource-loader.ts @ 482c1381, retrieved 2026-10-18). So this name is read only when
 * the flag names it, and install never writes either auto-discovered file, which would make every Pi session the
 * Orchestrator: PI_REFUSED_RELS below lists them, and isPiRefusedRel is the one check, in any case (quick task
 * 261019-mq1, 261018-hs8 review IN-01). The Pi row's launchAgent (D-05).
 */
export const PI_LAUNCH_REL = `.pi/${LAUNCH_AGENT_NAME}.md`;

/**
 * PI_REFUSED_RELS (quick task 261019-mq1, 261018-hs8 review IN-01; D-02 of quick task 261018-hs8): the files under
 * `.pi/` that install never writes. Pi loads the first two into every session's system prompt on its own, and the third
 * is Pi's settings. isPiRefusedRel below is the one check of a path against them; the generator's path check asks it
 * for every rendered entry (scripts/generate-host-entries.ts pathProblem).
 */
export const PI_REFUSED_RELS: readonly string[] = [".pi/SYSTEM.md", ".pi/APPEND_SYSTEM.md", ".pi/settings.json"];

/**
 * isPiRefusedRel (quick task 261019-mq1, 261018-hs8 review IN-01): whether `rel`, a POSIX path relative to the target
 * root, names one of PI_REFUSED_RELS in any letter case. The comparison folds ASCII letters only, and ignores case
 * because the default filesystems on macOS and Windows do: `.pi/system.md` there is the file Pi loads as
 * `.pi/SYSTEM.md`.
 */
export function isPiRefusedRel(rel: string): boolean {
  // ASCII A-Z to a-z only. The WIN-1 path-spelling census reads this pattern as a drive-letter rule (it matches the
  // `C` of `C:/`), and classifies it there as a case fold, not an absoluteness decision.
  const fold = (t: string): string => t.replace(/[A-Z]/g, (c) => c.toLowerCase());
  return PI_REFUSED_RELS.some((r) => fold(r) === fold(rel));
}

/**
 * OPENCODE_RULE_SCOPE (phase 34.1, D-27): THE ONE SENTENCE for what the OpenCode `external_directory` rule install
 * writes allows. install.ts prints it beside every line that writes, finds or proposes the rule, and install/README.md
 * carries it word for word (opencode-permission.test.ts compares the two with whitespace collapsed).
 *
 * What it rests on: OpenCode asks before any tool call that touches a path outside the working directory unless a
 * `permission.external_directory` rule allows it (opencode.ai/docs/permissions/, retrieved 2026-10-11), so an allow
 * rule for the kit path covers every such tool call, edits included, not only reads. Whether OpenCode's separate
 * `edit` permission still asks before an edit on that path was not checked, so the sentence says `UNKNOWN - verify`;
 * the live OpenCode check is a human item (D-19).
 */
export const OPENCODE_RULE_SCOPE =
  "The rule allows every tool call OpenCode gates by `external_directory` on the kit path, edits included; " +
  "whether OpenCode's separate `edit` permission still asks before an edit there is `UNKNOWN - verify`.";

/**
 * KIT_ROUTE (phase 34, D-26, the marker route): THE ONE AUTHORITY for the sentence that tells a host
 * with no Claude Code adapter where the grugops kit is after a scripted install. A scripted install
 * puts the kit in a separate kit home, never in the target, and writes the kit root into the
 * `kitRoot` field of `.grugops/install.json` on every install (install.ts writeMarker). The route
 * names that field; it never names the path itself.
 *
 * Carried VERBATIM, after the start-here sentence, by the pointers install writes (POINTER_LINE below: the
 * Copilot block and every whole-file entry scripts/generate-host-entries.ts renders) and by the kit's
 * AGENTS.md "Kit vs state" rule. It is
 * fixed literal text, the same on every machine: no config, argv, environment or other install-time
 * value reaches instruction text through it (T-34-13), and it names no kit-home environment variable
 * (check-kit-refs Assertion 3). A pointer that drops it is found by carriesKitRoute below, which the
 * doctor (`--check`) asks of each route carrier.
 */
export const KIT_ROUTE =
  "After a scripted install the grugops kit is not in this repository: its root is the directory named by the `kitRoot` field of `.grugops/install.json`, and each `agent-factory/…` path is read under it, so `agent-factory/roles/orchestrator.md` is `<kitRoot>/roles/orchestrator.md`.";

/**
 * PROBE_POINTER (phase 49, plan 49-02, BOUND-03, D-05): THE ONE AUTHORITY for the sentence that points a role agent at
 * the bounded-run, hand-back and problem-report rules. The rules live once, in the `## Bounded runs and hand-back`
 * section of agent-factory/roles/_role-switch-protocol.md; this sentence only names that section.
 *
 * Carried as its own paragraph by every role adapter: scripts/generate-role-adapters.ts renders it directly before the
 * Safety line in each Claude Code adapter, the coordinator included, and scripts/host-subagents.ts appends it to every
 * role sub-agent body on the five other hosts. The launch entries do not carry it: the doctor checks them byte for
 * byte through POINTER_LINE below. It is fixed literal text, the same on every machine: no config, argv, environment
 * or other install-time value reaches instruction text through it (T-34-13, T-49-06).
 */
export const PROBE_POINTER =
  "Before you run a probe, fuzzer, stress loop, benchmark, one-off script or long command, and before every " +
  "hand-back, follow `## Bounded runs and hand-back` in `agent-factory/roles/_role-switch-protocol.md`.";

/**
 * Whether `text` carries the kit route: true exactly when it contains KIT_ROUTE byte for byte. The one
 * predicate for "this carrier names the route" (D-26), so the doctor and the tests cannot disagree.
 */
export function carriesKitRoute(text: string): boolean {
  return text.includes(KIT_ROUTE);
}

/**
 * START_HERE_SENTENCE (phase 34.1, D-09): the start-here sentence every non-Claude entry and the Copilot block open
 * with. Fixed literal text: no install-time value reaches it (T-34-13).
 */
export const START_HERE_SENTENCE = "grugops: read `AGENTS.md`, then `agent-factory/roles/orchestrator.md`, and act as the Orchestrator.";

/**
 * POINTER_LINE (phase 34.1, D-09, D-11): THE ONE AUTHORITY for the pointer line every non-Claude entry and the Copilot
 * block carry (D-09, T-34-13): START_HERE_SENTENCE, one space, then KIT_ROUTE, on one line. The kit's pointer
 * template (agent-factory/packaging/host-entry.pointer.md) must equal it byte for byte, which
 * scripts/generate-host-entries.ts asserts before it renders anything, and install's Copilot block is this line.
 */
export const POINTER_LINE = START_HERE_SENTENCE + " " + KIT_ROUTE;

/**
 * The supported hosts, in the order installer detection reports them. The order of the existing
 * rows is load-bearing: it keeps the `tools detected:` line byte-identical to the hand-written
 * detection it replaced.
 */
export const HOST_TOOLS: readonly HostTool[] = [
  {
    id: "claude",
    name: "Claude Code",
    shortName: "Claude Code",
    detect: ".claude",
    entryFiles: ["CLAUDE.md", "AGENTS.md"],
    adapter: "claude-kit",
    dispatch: "spawn",
    // Claude Code spawns a sub-agent with the `Agent` tool and reads project sub-agents from `.claude/agents/`
    // (code.claude.com/docs/en/sub-agents, retrieved 2026-12-02).
    subagents: { tool: "Agent", adapterDir: ".claude/agents/", requires: null, verifiedLive: null },
    // The standalone skill `.claude/skills/grugops/SKILL.md` gives the slash command `/grugops`
    // (code.claude.com/docs/en/skills).
    invoke: "type `/grugops <request>`",
    // Null: its launch agent is the `.claude/` kit adapter `claude --agent grugops-orchestrator` starts.
    launchAgent: null,
    launchForm: null,
  },
  {
    id: "codex",
    name: "Codex CLI",
    shortName: "Codex",
    detect: ".codex",
    entryFiles: ["AGENTS.md"],
    // Codex CLI reads the agent skill at AGENT_SKILL_REL (phase 34.1, D-08); users invoke it as `$grugops` (or pick it
    // from `/skills`): Codex does not turn skills into slash commands (D-21).
    adapter: "agent-skill",
    dispatch: "sequential",
    // Codex CLI spawns with `spawn_agent` (enabled by `features.multi_agent`, default true) and reads project agent
    // files from `.codex/agents/` (learn.chatgpt.com/docs/agent-configuration/subagents, retrieved 2026-12-02).
    // Live run 2026-12-03 on Codex CLI 0.173.0, passed (47-16-LIVE-RUNS.md).
    subagents: { tool: "spawn_agent", adapterDir: ".codex/agents/", requires: null, verifiedLive: { date: "2026-12-03", hostVersion: "0.173.0" } },
    // Codex does not turn skills into slash commands: a skill is invoked by its name with `$`, or picked from the
    // `/skills` list (learn.chatgpt.com/docs/build-skills, retrieved 2026-10-11; D-21).
    invoke: "type `$grugops <request>`, or pick it from `/skills`",
    // Codex CLI documents no way to start the main session as a custom agent; unchanged.
    launchAgent: null,
    launchForm: null,
  },
  {
    // Antigravity CLI (phase 34.1, D-12; it replaces the discontinued Gemini CLI row). It reads AGENTS.md and GEMINI.md
    // natively (antigravity.google/docs/rules/ and antigravity.google/docs/cli/gcli-migration/, retrieved 2026-10-11)
    // and loads workspace skills from `.agents/skills/` (antigravity.google/docs/skills/, retrieved 2026-10-11), so it
    // shares the agent skill at AGENT_SKILL_REL with Codex CLI ("two rows, one entry", D-20). Install never reads or
    // writes `.gemini/settings.json` and never writes `.gemini/skills/`.
    // DETECT SIGNAL: `.gemini` is UNKNOWN - verify (D-13, D-22). It is the old Gemini CLI signal; no project-level
    // `.gemini/` use by Antigravity CLI was found in its docs. `.agents/` is Antigravity's documented project
    // directory, but it is not a detect signal: Codex CLI, GitHub Copilot CLI, OpenCode and Pi read it too, and
    // grugops itself creates it.
    id: "antigravity",
    name: "Antigravity CLI",
    shortName: "Antigravity",
    detect: ".gemini",
    entryFiles: ["AGENTS.md"],
    adapter: "agent-skill",
    dispatch: "sequential",
    // Antigravity CLI spawns with `invoke_subagent` and reads workspace custom agents from `.agents/agents/`
    // (antigravity.google/docs/subagents, retrieved 2026-12-02).
    // Live runs: 2026-12-03 on 1.5.23 failed (no spawn tool), 2026-12-06 on 1.5.25 failed (approval timeout), 2026-12-07 on 1.5.25 passed (47-16-LIVE-RUNS.md).
    subagents: { tool: "invoke_subagent", adapterDir: ".agents/agents/", requires: null, verifiedLive: { date: "2026-12-07", hostVersion: "1.5.25" } },
    // A workspace skill is invoked as a slash command by its name (antigravity.google/docs/skills/, retrieved
    // 2026-10-11).
    invoke: "type `/grugops <request>`",
    // The workspace custom agent at `.agents/agents/<name>.md`, picked in the `/agents` panel
    // (antigravity.google/docs/subagents/, retrieved 2026-10-18). Antigravity CLI's alone (D-05).
    launchAgent: ANTIGRAVITY_AGENT_REL,
    // A workspace custom agent is picked as the primary agent in the `/agents` panel (antigravity.google/docs/subagents/,
    // retrieved 2026-10-18; quick task 261018-hs8, D-05). A human verified the pick live on 2026-10-18 (quick task
    // 261018-vfm). agy 1.3.5 `--help` also lists `--agent`, but whether it resolves a workspace agent file is
    // UNKNOWN - verify, so the form gives the panel. The host version is the one the human gave on 2026-10-19 for that
    // run, reported as `agy 1.4.2` (quick task 261019-ktd, review WR-10); the `--help` read above is not the live run.
    launchForm: {
      kind: "panel",
      text: `\`${LAUNCH_AGENT_NAME}\` in the \`/agents\` panel`,
      verifiedLive: { date: "2026-10-18", hostVersion: "1.4.2" },
      caution: null,
      noun: "launch agent",
    },
  },
  {
    id: "opencode",
    name: "OpenCode",
    shortName: "OpenCode",
    detect: "opencode.json",
    entryFiles: ["AGENTS.md"],
    // OpenCode reads the command at OPENCODE_COMMAND_REL (phase 34.1, D-08): `/grugops <request>`.
    adapter: "opencode-command",
    dispatch: "sequential",
    // OpenCode spawns with the `subagent` tool and reads per-project agents from `.opencode/agents/`
    // (opencode.ai/docs/agents/, retrieved 2026-12-02).
    // Live run 2026-12-03 on OpenCode v2.4.4, passed (47-16-LIVE-RUNS.md).
    subagents: { tool: "subagent", adapterDir: ".opencode/agents/", requires: null, verifiedLive: { date: "2026-12-03", hostVersion: "v2.4.4" } },
    // "The markdown file name becomes the command name" (opencode.ai/docs/commands/, retrieved 2026-10-11).
    invoke: "type `/grugops <request>`",
    // The primary agent at `.opencode/agents/<name>.md` (opencode.ai/docs/agents/, retrieved 2026-10-18), picked in
    // the `/agents` panel: a human saw on 2026-10-18 that the panel lists the agent and that picking it works (quick
    // task 261018-vfm). opencode.ai/docs/cli/ (retrieved 2026-10-18) lists an `--agent` flag for the default command.
    // On the same run, on OpenCode 2.0.26 (the version the human gave on 2026-10-19), the human found that OpenCode did
    // not start a session with it, so no command form is given (quick task 261019-ktd, review WR-10). OpenCode's alone
    // (D-05).
    launchAgent: OPENCODE_AGENT_REL,
    // A pick in the `/agents` panel (it supersedes the hs8 D-05 OpenCode command form). Tab cycles primary agents in a
    // session (opencode.ai/docs/agents/, retrieved 2026-10-18), and install/README.md names Tab as the other in-session
    // way. The host version is the one the human gave on 2026-10-19 for the run of 2026-10-18 (quick task 261019-ktd).
    launchForm: {
      kind: "panel",
      text: `\`${LAUNCH_AGENT_NAME}\` in the \`/agents\` panel`,
      verifiedLive: { date: "2026-10-18", hostVersion: "2.0.26" },
      caution: null,
      noun: "launch agent",
    },
  },
  {
    id: "copilot",
    name: "GitHub Copilot CLI",
    shortName: "Copilot",
    // DETECT SIGNAL (phase 34.1, D-24): the Copilot instructions file, not the `.github` directory. A bare `.github`
    // exists in most GitHub repositories (workflows, issue templates), so it must not select Copilot for an unattended
    // install or pre-check it in the agent list.
    detect: ".github/copilot-instructions.md",
    entryFiles: ["AGENTS.md", ".github/copilot-instructions.md"],
    adapter: "copilot-pointer",
    dispatch: "sequential",
    // Copilot CLI's main agent invokes a custom agent through the `agent` tool alias, and reads project custom agents
    // from `.github/agents/` (docs.github.com/en/copilot/reference/custom-agents-configuration, retrieved 2026-12-03).
    // Live run 2026-12-03 on GitHub Copilot CLI v1.0.120, passed (47-16-LIVE-RUNS.md).
    subagents: { tool: "agent", adapterDir: ".github/agents/", requires: null, verifiedLive: { date: "2026-12-03", hostVersion: "v1.0.120" } },
    // Copilot CLI reads `.github/copilot-instructions.md` together with its other instruction files (docs.github.com,
    // "Adding repository custom instructions for GitHub Copilot"); no command is written. No live run was made (D-19),
    // so the text says `UNKNOWN - verify`.
    invoke: "ask for the work you want done: Copilot CLI reads `.github/copilot-instructions.md` with its other instructions, and a live run is `UNKNOWN - verify`",
    // The project custom agent at `.github/agents/<name>.agent.md`, started with `copilot --agent <id>` or picked
    // with `/agent` (docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli,
    // retrieved 2026-10-18). An agent file is not a command. Copilot CLI's alone (D-05).
    launchAgent: COPILOT_AGENT_REL,
    // `copilot --agent <id>` (the same source, retrieved 2026-10-18; quick task 261018-hs8, D-05). Picking it with
    // `/agent` in a session is the other documented form; install/README.md gives both. No live run: the human skipped
    // it on 2026-10-18 (quick task 261018-vfm), so it is UNKNOWN - verify.
    launchForm: { kind: "command", text: `\`copilot --agent ${LAUNCH_AGENT_NAME}\``, verifiedLive: null, caution: null, noun: "launch agent" },
  },
  // Pi (34-RESEARCH.md §B): reads one context file per directory and prefers AGENTS.md over
  // CLAUDE.md; loads project prompt templates from <cwd>/.pi/prompts/. Core Pi ships no sub-agents, so it
  // dispatches sequentially; the `pi-subagents` package adds them (its `subagents` field below, phase 47).
  // Detected by a `.pi` entry in the target root, like the rows above.
  {
    id: "pi",
    name: "Pi",
    shortName: "Pi",
    detect: ".pi",
    entryFiles: ["AGENTS.md"],
    adapter: "pi-prompt-template",
    dispatch: "sequential",
    // Core Pi has no sub-agents. The `pi-subagents` package adds the `subagent` tool and reads project agents from
    // `.pi/agents/` (pi.dev/packages/pi-subagents and github.com/nicobailon/pi-subagents docs/agents.md, retrieved
    // 2026-12-03). grugops never installs the package; it is only named here.
    // Live run 2026-12-03 on Pi 1.8.0 with pi-subagents 0.90.0, passed (47-16-LIVE-RUNS.md).
    subagents: { tool: "subagent", adapterDir: ".pi/agents/", requires: "pi-subagents", verifiedLive: { date: "2026-12-03", hostVersion: "1.8.0" } },
    // A project prompt template `.pi/prompts/<name>.md` is the slash command `/<name>`, loaded from the directory Pi
    // starts in (34-RESEARCH.md § B, github.com/earendil-works/pi prompt-templates.md, retrieved 2026-10-06).
    invoke: "start Pi at the repository root and type `/grugops <request>`",
    // The file `pi --append-system-prompt` appends (pi 1.1.0 `--help`; resource-loader.ts @ 482c1381, retrieved
    // 2026-10-18). Never `.pi/SYSTEM.md` or `.pi/APPEND_SYSTEM.md`, which Pi loads on its own (D-02). Pi's alone (D-05).
    launchAgent: PI_LAUNCH_REL,
    // The launch form passes PI_LAUNCH_REL to `--append-system-prompt` (pi 1.1.0 `--help`; resource-loader.ts @
    // 482c1381, retrieved 2026-10-18; quick task 261018-hs8, D-05), from the repository root, since the path is read
    // against the working directory. The flag reads the file without Pi's project-trust check (review WR-02), so the
    // form carries a caution that install's closing line prints after it and the docs repeat beside every Pi launch
    // command (quick task 261019-mq1). Pi reads the file as text and has no agents, so it is a launch file, not a launch
    // agent (review IN-05). A human verified on 2026-10-18 (quick task 261018-vfm) that Pi loads
    // the file: Pi's `[Context]` listed `.pi/grugops-orchestrator.md`, `~/AGENTS.md` and `AGENTS.md`. That shows the
    // file loaded, not that the session follows the kit route (UNKNOWN - verify). The host version is the one the human
    // gave on 2026-10-19 for that run (quick task 261019-ktd, review WR-10).
    launchForm: {
      kind: "command",
      text: `\`pi --append-system-prompt ${PI_LAUNCH_REL}\` from the repository root`,
      verifiedLive: { date: "2026-10-18", hostVersion: "1.1.0" },
      caution: "the flag reads the file into Pi's system prompt without Pi's project-trust check, so only use it in a repository you trust",
      noun: "launch file",
    },
  },
];

/**
 * Where a host looks for a skill a user installed (phase 42, plan 42-02; SKILL-01, SKILL-05). One row per registry
 * host, keyed by its id. `--check` reads it to say whether a skill a role declares is present (install.ts doctor), and
 * docs/skills.md renders it. A skill is present in a folder when `<folder>/<skill>/SKILL.md` is a regular file.
 */
export interface HostSkillDirs {
  /** POSIX paths relative to the target root that the host reads project skills from. */
  readonly project: readonly string[];
  /** POSIX paths relative to the home directory that the host reads user skills from. */
  readonly user: readonly string[];
  /**
   * How the host's plugin installs carry skills: Claude Code's installed-plugin record, a folder of plugin folders
   * (each child folder's `skills/`) under `userRoot` relative to the home directory, or not known.
   */
  readonly plugins:
    | { readonly kind: "claude-installed-plugins" }
    | { readonly kind: "plugin-folders"; readonly userRoot: string }
    | { readonly kind: "unknown" };
  /**
   * The environment variables that may move the user folders. That they do is an assumption from the hosts'
   * documentation, not a live run, so a set one means the user folders cannot be checked rather than guessed.
   */
  readonly userOverrides: readonly string[];
}

/**
 * THE ONE PER-HOST SKILL-FOLDER TABLE (phase 42, D-24). Values from 42-RESEARCH § "Per-host skill discovery",
 * retrieved 2026-11-16. A new registry row needs a row here too: install/skills-doctor.test.ts pins the key set to
 * HOST_TOOLS. Project folders are relative to the target root and user folders to the home directory, both with
 * forward slashes.
 */
export const HOST_SKILL_DIRS: Readonly<Record<string, HostSkillDirs>> = {
  claude: {
    project: [".claude/skills"],
    user: [".claude/skills"],
    plugins: { kind: "claude-installed-plugins" },
    userOverrides: ["CLAUDE_CONFIG_DIR"],
  },
  codex: {
    project: [".agents/skills"],
    user: [".agents/skills"],
    plugins: { kind: "unknown" },
    userOverrides: ["CODEX_HOME"],
  },
  antigravity: {
    project: [".agents/skills", ".agent/skills"],
    user: [".gemini/config/skills", ".gemini/antigravity-cli/skills", ".gemini/skills"],
    plugins: { kind: "plugin-folders", userRoot: ".gemini/config/plugins" },
    userOverrides: [],
  },
  opencode: {
    project: [".opencode/skills", ".claude/skills", ".agents/skills"],
    user: [".config/opencode/skills", ".claude/skills", ".agents/skills"],
    plugins: { kind: "unknown" },
    userOverrides: ["OPENCODE_CONFIG_DIR", "XDG_CONFIG_HOME"],
  },
  copilot: {
    project: [".github/skills", ".claude/skills", ".agents/skills"],
    user: [".copilot/skills", ".agents/skills"],
    plugins: { kind: "unknown" },
    userOverrides: ["COPILOT_HOME"],
  },
  pi: {
    project: [".pi/skills", ".agents/skills"],
    user: [".pi/agent/skills", ".agents/skills"],
    plugins: { kind: "unknown" },
    userOverrides: ["PI_CODING_AGENT_DIR"],
  },
};

/**
 * The lowest Claude Code version the junior engineer level needs (phase 42, plan 42-05; SKILL-05). On the Anthropic API
 * the junior adapter's `haiku` alias resolves to Haiku 5.5, and Haiku 5.5 needs Claude Code v2.1.293 or later
 * (code.claude.com/docs/en/model-config, fetched 2026-10-29, as install/README.md "The engineer level adapters (Claude
 * Code only)" records it). This is the one install-side spelling of the floor: `--check` compares the version
 * `claude --version` prints with it, and a test pins the README's `v2.1.293` to it.
 */
export const CLAUDE_CODE_LEVEL_FLOOR = "2.1.293";

/** The parts of node:path the `claude` lookup reads: `path.win32`, `path.posix` or the host's own. */
export interface ExeLookupFlavor {
  readonly sep: string;
  readonly delimiter: string;
  isAbsolute(p: string): boolean;
  join(...parts: string[]): string;
}

/**
 * What findClaudeOnPath found. `relativeSkipped` says whether PATH had an entry that is empty or not absolute, which the
 * lookup skips, so a "not found" line can say so. A `shim` is a Windows `claude` file that is not a `.com` or `.exe`
 * program, such as the `claude.cmd` an npm install puts on PATH: the user's shell runs it, but Node does not without a
 * shell (review WR-04).
 */
export type ClaudeLookup =
  | { readonly kind: "absent"; readonly relativeSkipped: boolean }
  | { readonly kind: "program"; readonly path: string; readonly relativeSkipped: boolean }
  | { readonly kind: "shim"; readonly path: string; readonly relativeSkipped: boolean };

/** The extensions Windows tries when PATHEXT is unset. */
const DEFAULT_PATHEXT = ".COM;.EXE;.BAT;.CMD;.VBS;.VBE;.JS;.JSE;.WSF;.WSH;.MSC";

/**
 * THE `claude` LOOKUP OF `--check` (phase 42 review CR-01). The doctor runs `claude --version` by the absolute path this
 * returns, never by the bare name, so the operating system never searches the current folder for it. On Windows the
 * system searches the current folder before PATH, and on POSIX an empty or `.` PATH entry names the current folder, which
 * is usually the target repository: a repository could commit a `claude` there and have `--check` run it.
 *
 * PATH is split on `flavor.delimiter`, and only an entry `flavor.isAbsolute` accepts is searched; an empty or relative
 * entry is skipped. Under POSIX the candidate is `<entry>/claude`. Under Windows (`flavor.sep` is a backslash) an entry
 * may be wrapped in double quotes, which are taken off, and the candidates are `<entry>\claude<ext>` for each extension
 * of `pathext` (PATHEXT, or Windows' default list) in order, as the Windows shell tries them. The first candidate `isFile`
 * accepts is returned: a `program` when its extension is `.com` or `.exe`, which Node runs without a shell, and a `shim`
 * otherwise (review WR-04), because that file is what the user's shell runs and a later `claude.exe` is not. The flavor is a parameter
 * so a test proves the Windows half on any host; a live Windows run is `UNKNOWN - verify`.
 */
export function findClaudeOnPath(
  pathValue: string | undefined,
  pathext: string | undefined,
  flavor: ExeLookupFlavor,
  isFile: (p: string) => boolean,
): ClaudeLookup {
  const windows = flavor.sep === "\\";
  const exts = windows
    ? (pathext ?? DEFAULT_PATHEXT)
        .split(";")
        .map((e) => e.trim())
        .filter((e) => e.length > 1 && e.startsWith("."))
    : [""];
  let relativeSkipped = false;
  for (const raw of (pathValue ?? "").split(flavor.delimiter)) {
    const entry = windows && raw.length >= 2 && raw.startsWith('"') && raw.endsWith('"') ? raw.slice(1, -1) : raw;
    if (entry === "" || !flavor.isAbsolute(entry)) {
      if (pathValue !== undefined && pathValue !== "") relativeSkipped = true;
      continue;
    }
    for (const ext of exts) {
      const p = flavor.join(entry, "claude" + ext);
      if (!isFile(p)) continue;
      const program = !windows || ext.toLowerCase() === ".com" || ext.toLowerCase() === ".exe";
      return { kind: program ? "program" : "shim", path: p, relativeSkipped };
    }
  }
  return { kind: "absent", relativeSkipped };
}

/**
 * THE ONE AUTHORITY for the per-agent flag spelling (D-01): a new registry row gets its flag with no installer edit;
 * there is no all-agents flag. The flag is `--` followed by the row's id, so `--claude`, `--codex` and so on. Both
 * binaries and the test support read flags through this function and hostForFlag; nothing else spells one.
 */
export function agentFlag(host: HostTool): string {
  return "--" + host.id;
}

/**
 * The registry row an argument names as an agent flag, or null. Exact string equality against agentFlag of each
 * row: no prefix, no case folding, no `=value` form, so `--all`, `--`, `-codex` and `--Codex` are not agent flags and
 * stay unknown arguments (exit 2).
 */
export function hostForFlag(arg: string): HostTool | null {
  for (const host of HOST_TOOLS) {
    if (agentFlag(host) === arg) return host;
  }
  return null;
}

/** A path or value that is one POSIX shell word as it is: printed bare by shellWord. */
const SHELL_SAFE_WORD = /^[A-Za-z0-9_./,@%+=-]+$/;

/**
 * One POSIX shell word for `s` (T-34.1-28, T-34.1-45): `s` as it is when it is made only of SHELL_SAFE_WORD's
 * characters, otherwise single-quoted with each `'` written as `'\''`, so a path with a space or a shell character
 * stays one argument. The one quoting rule of a printed command: the target, the script path and the kit home all
 * pass through it.
 */
function shellWord(s: string): string {
  return SHELL_SAFE_WORD.test(s) ? s : "'" + s.split("'").join("'\\''") + "'";
}

/** The two install modes install.js accepts (INSTALL_MODE=copy|symlink), the one a printed install command states. */
export type InstallMode = "copy" | "symlink";

/**
 * CommandContext (phase 34.1 gap round 2, D-33, review WR-19; gap round 3, D-36; gap round 4, D-38): how a command the
 * run prints is invoked, so it runs from any directory, in any shell, with the right kit home, install mode and kit
 * checkout. `scriptDir` is the absolute directory of the running script (install.js and uninstall.js sit side by side
 * in it). D-38 (plans 34.1-47 and 34.1-48, review WR-25): nothing a printed command does is left to an absent word, so
 * each value is stated, never null:
 *   - `kitHome` is the kit home every printed command states, as a path, the default `~/.grugops` included (a command
 *     with no GRUGOPS_HOME word runs with whatever GRUGOPS_HOME the user's shell exports);
 *   - `installMode` is the install mode a printed install command states, "copy" or "symlink" (a command with no mode
 *     word runs with whatever INSTALL_MODE the shell exports, which WR-25 reproduced turning a copy remedy into a
 *     symlink install);
 *   - `src` is the kit checkout this run used (GRUGOPS_SRC), as a path, also when it is the running script's own
 *     checkout (a command with no GRUGOPS_SRC word renders from whatever GRUGOPS_SRC the shell exports; D-36, review
 *     WR-23).
 * Both binaries build their context through commandContextFromRecord, which decides `kitHome` and `installMode`: from
 * an `ok` install record for a run that does not choose its kit home itself, from the run's own invocation otherwise,
 * and never from an `unbound` marker (D-36, WR-21, WR-22). `src` always comes from the run: the marker records no
 * checkout.
 */
export interface CommandContext {
  readonly scriptDir: string;
  readonly kitHome: string;
  readonly installMode: InstallMode;
  readonly src: string;
  /**
   * The package version under the npx launcher (plan 46-05, D-09): the value of GRUGOPS_NPX_VERSION once
   * npx-marker.ts npxVersionProblem accepted it, so scriptCommand prints the `npx grugops@<v>` form. Null for a run
   * from a checkout, which prints the `node <path>` form. Always the run's (the marker records no launcher).
   */
  readonly npxVersion: string | null;
}

/**
 * RecordRead (phase 34.1 gap round 3, D-36): the shape of an install-marker read that commandContextFromRecord reads,
 * structural so this module stays import-free. install-marker.ts InstallMarkerRead satisfies it: `state` is how the
 * marker read, and `marker` is the marker object when it reads `ok`.
 */
export interface RecordRead {
  readonly state: "absent" | "unreadable" | "unbound" | "ok";
  readonly marker: Readonly<Record<string, unknown>> | null;
}

/**
 * RunInvocation (D-36; D-38): how this run was invoked. `scriptDir` is the running script's directory, `kitHome` the
 * kit home this run resolved (GRUGOPS_HOME, else `~/.grugops` under this run's home directory), `installMode` this
 * run's install mode (an uninstall run has none and passes "copy"), and `src` the kit checkout this run used
 * (GRUGOPS_SRC, else the running script's own checkout, resolved). The caller spells every path in its one canonical
 * spelling (user-file.ts canonicalPathSpelling). Plan 34.1-48 (D-38) dropped `checkout`: it was read only to map this
 * checkout to a null `src`, and a printed command now states its checkout whichever it is.
 */
export interface RunInvocation {
  readonly scriptDir: string;
  readonly kitHome: string;
  readonly installMode: InstallMode;
  readonly src: string;
  /** Null for a run from a checkout; the validated package version under the npx launcher (plan 46-05, D-09). */
  readonly npxVersion: string | null;
}

/**
 * commandContextFromRecord (phase 34.1 gap round 3, D-36, review WR-21; brief §5): THE ONE DERIVATION of a printed
 * command's kit home and install mode. When `record` reads `ok` and its marker holds a non-empty string `grugopsHome`
 * and an `installMode` of "copy" or "symlink", the context's kit home is the recorded grugopsHome and its install mode
 * the recorded installMode. In every other case (no record, `absent`, `unreadable`, `unbound`, or a field of
 * another type or value) both come from `run`. The kit home is a path in every case, the default `~/.grugops` included:
 * D-38 (plan 34.1-47, review WR-25) retired the mapping of the default kit home to null, because the printed command
 * built from a null kit home carried no GRUGOPS_HOME word and so ran with whatever GRUGOPS_HOME the user's shell
 * exports. The script directory is always `run.scriptDir`.
 * `src` is `run.src`, whatever the record: the marker records no checkout, so the kit checkout a printed command renders
 * from is always this run's (plan 34.1-37, WR-23). It is a path also when it is the running script's own checkout:
 * D-38 (plan 34.1-48) retired the mapping of this checkout to null, for the reason the kit home's was retired.
 * It is the only constructor of a CommandContext: the object literal below is the one place a context is built, which
 * the "D-36: one CommandContext constructor" census in install/agents-record.test.ts holds (plan 34.1-36, WR-22).
 *
 * An `unbound` marker is never read: it is another directory's record (copied, moved, or written before markers
 * carried `target`), and for a cloned repository it can name another person's home, so a command built from it would
 * write a kit where this user never installed one. An `ok` marker is install's own record for this directory, and its
 * grugopsHome is the value install wrote, held absolute and trimmed by install-marker.ts installMarkerProblems, which
 * an `ok` read has passed. Every value reaches the printed command through shellWord. Pure: no I/O.
 */
export function commandContextFromRecord(record: RecordRead | null, run: RunInvocation): CommandContext {
  let kitHome = run.kitHome;
  let installMode = run.installMode;
  if (record !== null && record.state === "ok" && record.marker !== null) {
    const home = record.marker.grugopsHome;
    const mode = record.marker.installMode;
    if (typeof home === "string" && home !== "" && (mode === "copy" || mode === "symlink")) {
      kitHome = home;
      installMode = mode;
    }
  }
  return {
    scriptDir: run.scriptDir,
    kitHome,
    installMode,
    src: run.src,
    npxVersion: run.npxVersion,
  };
}

/**
 * scriptCommand (D-33, WR-19; D-36; D-38): the invocation words of a printed command, before its arguments. D-38 (plans
 * 34.1-47 and 34.1-48, review WR-25): a printed command states every value the binary it runs reads from the
 * environment and the run decided, so an exported variable in the user's shell cannot change what it does:
 *   - install.js: `GRUGOPS_HOME=<kit home>`, `INSTALL_MODE=<copy|symlink>`, `GRUGOPS_SRC=<kit checkout>`, `node`, the
 *     absolute path of install.js;
 *   - uninstall.js: `GRUGOPS_HOME=<kit home>`, `GRUGOPS_SRC=<kit checkout>`, `node`, the absolute path of uninstall.js.
 * Each value is the context's, the default kit home and the running script's own checkout included: a command with no
 * GRUGOPS_HOME word would copy a second kit wherever the shell's GRUGOPS_HOME points and move the install there, one
 * with no mode word would install in whatever mode the shell's INSTALL_MODE says (WR-25 reproduced a printed copy-mode
 * remedy making a symlink install), and one with no GRUGOPS_SRC word would render from whatever checkout the shell's
 * GRUGOPS_SRC names.
 *
 * The spelling of the mode (plan 34.1-48): install.js accepts `--symlink` (symlink only) and INSTALL_MODE=copy|symlink
 * (both modes; any other value is refused, exit 2), and it has no copy flag. INSTALL_MODE is therefore the one spelling
 * it accepts for both modes, and no printed command carries `--symlink`; adding a copy flag would extend the published
 * command-line contract, which D-38 does not ask for. `--symlink` overrides INSTALL_MODE inside install.js, so a
 * printed command that carried it beside INSTALL_MODE=copy would be a symlink install.
 *
 * The uninstall interpretation (plan 34.1-48): uninstall.js reads no INSTALL_MODE and refuses `--symlink` (exit 2), so an
 * uninstall command has no install mode to state; a mode word on it would do nothing. It states the two variables
 * uninstall.js reads that the run decided: GRUGOPS_HOME (the kit home decides only the install commands it prints over
 * a marker it cannot use, so stating it makes a re-run print the same kit home) and GRUGOPS_SRC (its report of files
 * grugops did not record names the kit source's files, so a re-run reports against the same checkout).
 *
 * Each binary's context is decided by commandContextFromRecord: the values of an `ok` install record for a run that
 * does not choose its kit home itself (`install.js --check`), the run's own otherwise, never an `unbound` marker's
 * (D-36, WR-21, WR-22). uninstall.js prints an install command only over a marker it cannot use, so that command
 * carries the kit home the uninstall run was given (`GRUGOPS_HOME`, else the default `~/.grugops`) and states copy,
 * because an uninstall run has no install mode. Following it can therefore put the kit somewhere other than the earlier
 * install did, so both binaries' unusable-marker remedies name their context's kit home. The script path and every
 * value pass through shellWord. Pure: no I/O.
 *
 * The npx form (phase 46, plan 46-05, D-10, INST-05): when `ctx.npxVersion` is not null the run was started by the
 * grugops npm bin, so the script path lies in an npm cache folder that npm may delete; a printed command naming it would
 * stop working once npm clears its cache. The words are instead:
 *   - install.js: `GRUGOPS_HOME=<kit home>`, `INSTALL_MODE=copy`, `npx`, `grugops@<v>`;
 *   - uninstall.js: `GRUGOPS_HOME=<kit home>`, `npx`, `grugops@<v>`, `uninstall`.
 * The mode word is always copy (D-11): install.js refuses symlink mode under npx, because a link into a cache folder
 * npm may delete would dangle, so a printed npx install command states copy even when the context's install mode (an
 * `ok` record's) is symlink. There is no GRUGOPS_SRC word: the launcher sets GRUGOPS_SRC to its own package root in its
 * child's environment, overriding any exported value, so the word would do nothing. `GRUGOPS_HOME=<dir>` stays on
 * every command (34.1 D-38). The version is pinned (`grugops@<v>`, never bare `grugops`), so a follow-up runs the
 * package that printed it. Known limit: like every printed command, the leading `NAME=value` words are POSIX shell
 * syntax and do not paste into PowerShell or cmd (46-RESEARCH Open Question 5).
 */
export function scriptCommand(binary: "install.js" | "uninstall.js", ctx: CommandContext): string {
  const home = "GRUGOPS_HOME=" + shellWord(ctx.kitHome);
  if (ctx.npxVersion !== null) {
    const pkg = shellWord("grugops@" + ctx.npxVersion);
    if (binary === "uninstall.js") return [home, "npx", pkg, "uninstall"].join(" ");
    return [home, "INSTALL_MODE=copy", "npx", pkg].join(" ");
  }
  let dir = ctx.scriptDir;
  while (dir.length > 1 && dir.endsWith("/")) dir = dir.slice(0, -1);
  const script = shellWord(dir + "/" + binary);
  const src = "GRUGOPS_SRC=" + shellWord(ctx.src);
  if (binary === "uninstall.js") return [home, src, "node", script].join(" ");
  const mode = "INSTALL_MODE=" + shellWord(ctx.installMode);
  return [home, mode, src, "node", script].join(" ");
}

/**
 * The install.js modes a printed command may carry after its agent flags (D-33), and `--archive-done-context`, the one
 * modifier a printed --migrate command carries after its mode when the run was given it.
 */
export type CommandMode = "--check" | "--migrate" | "--prune-old-kit" | "--archive-done-context";

/**
 * agentCommand (phase 34.1, D-26, D-33; brief MSG-1, §2.2): THE ONE BUILDER of a printed command that names agents.
 * It returns scriptCommand(binary, ctx) (so the script is printed by its absolute path and the command runs from any
 * directory), then `--target <target>`, then agentFlag(h) for each host in the order given, then each mode. Every
 * command, of either binary, states its kit home as `GRUGOPS_HOME=<dir>` and its kit checkout as `GRUGOPS_SRC=<dir>`,
 * and an install command states its install mode as `INSTALL_MODE=<copy|symlink>` (D-38, plans 34.1-47 and 34.1-48,
 * review WR-25; scriptCommand). Each binary's context is decided by commandContextFromRecord (D-36, WR-21, WR-22): the
 * kit home and install mode an `ok` install record holds, for a run that does not choose its kit home itself
 * (`install.js --check`), and the run's own otherwise, never an `unbound` marker's. No printed command carries
 * `--symlink`, and an uninstall command states no install mode, because uninstall.js reads none and refuses
 * `--symlink`. The flag spelling is agentFlag's and nothing else spells one into a remedy. No hosts gives no
 * flag: the flag-less form, which on uninstall removes every agent (D-05), so a caller passes [] only when that is what
 * it means. The target is one shell word (shellWord).
 *
 * The context is required (plan 34.1-24 retired the transitional no-context form): each binary builds its own once,
 * install.ts and uninstall.ts COMMAND_CONTEXT, and passes it at every call, which the command-context census in
 * install/agents-record.test.ts holds.
 *
 * It throws an Error naming the combination for a command install.js or uninstall.js would refuse: an agent flag with
 * `--check` or `--prune-old-kit` (exit 2 under D-25), or any mode on an uninstall.js command. Pure: no I/O.
 */
export function agentCommand(
  binary: "install.js" | "uninstall.js",
  target: string,
  hosts: readonly HostTool[],
  ctx: CommandContext,
  modes: readonly CommandMode[] = [],
): string {
  if (binary === "uninstall.js" && modes.length > 0) {
    throw new Error(`agentCommand: ${binary} takes no mode (${modes.join(" ")})`);
  }
  const agentless = modes.filter((m) => m === "--check" || m === "--prune-old-kit");
  if (hosts.length > 0 && agentless.length > 0) {
    throw new Error(`agentCommand: agent flags (${hosts.map(agentFlag).join(" ")}) cannot be combined with ${agentless.join(" ")}`);
  }
  return [scriptCommand(binary, ctx), "--target", shellWord(target), ...hosts.map(agentFlag), ...modes].join(" ");
}

/**
 * ROUTE_POINTERS (plan 34-28, D-26 point 3): the pointer files install writes for each adapter kind that
 * carry the start-here sentence and KIT_ROUTE, as POSIX paths relative to the target root. Keyed by
 * HostAdapterKind, so a new kind is a compile error until it is classified here. Two kinds may name the same
 * pointer: two rows on `agent-skill` share AGENT_SKILL_REL (D-20). (Phase 34.1 deleted the kind `none`, once Codex
 * CLI and OpenCode got entries of their own, and the kind `gemini-settings`, with the Gemini merge, D-12.)
 *
 * A host's own launch file (HostTool.launchAgent, quick task 261018-hs8) is never listed here, because it belongs to
 * one row and not to a kind (D-05). It joins a row's pointers only through hostPointers below, and every consumer that
 * asks for a host's pointers asks hostPointers, never this table by the row's kind.
 */
export const ROUTE_POINTERS: Readonly<Record<HostAdapterKind, readonly string[]>> = {
  "claude-kit": ["CLAUDE.md"],
  "copilot-pointer": [".github/copilot-instructions.md"],
  "pi-prompt-template": [PI_PROMPT_REL],
  "agent-skill": [AGENT_SKILL_REL],
  "opencode-command": [OPENCODE_COMMAND_REL],
};

/**
 * ADAPTER_FOOTPRINT (phase 34.1, D-05, D-06, D-20): the target paths each adapter kind writes, as POSIX paths relative
 * to the target root. A path ending in "/" is a prefix: every path under it belongs to the kind (Claude Code's
 * `.claude/` covers its skills, its adapters and the ask rules in `.claude/settings.json`). Keyed by HostAdapterKind,
 * so a new kind is a compile error until its footprint is written here. Every ROUTE_POINTERS value of a kind is in its
 * footprint (asserted by install/host-tools.test.ts). `opencode.json` is OpenCode's permission merge (D-14).
 *
 * A path no kind claims is the SHARED footprint of D-06: the kit's AGENTS.md copy, `tools/grugops/`, the install marker
 * under `.grugops/`, and an earlier install's `.gemini/settings.json` change (D-23). Per-agent uninstall never removes
 * a shared path; only a flag-less uninstall, or the removal of the last installed agent, does (D-05).
 *
 * This answers which agent a path belongs to, never whether install wrote it or whether it still holds what install
 * wrote: the install ledger and install-marker.ts owns answer those, and uninstall asks them before every reversal.
 *
 * A host's launch file (HostTool.launchAgent, quick task 261018-hs8) is not in any kind's footprint: it joins that
 * host's footprint only through hostFootprint below, so it is owned by its one row (D-05).
 */
export const ADAPTER_FOOTPRINT: Readonly<Record<HostAdapterKind, readonly string[]>> = {
  "claude-kit": [".claude/", "CLAUDE.md"],
  "copilot-pointer": [".github/copilot-instructions.md"],
  "pi-prompt-template": [PI_PROMPT_REL],
  "agent-skill": [AGENT_SKILL_REL],
  "opencode-command": [OPENCODE_COMMAND_REL, OPENCODE_CONFIG_REL],
};

/**
 * hostPointers (quick task 261018-hs8, D-05): THE ONE ANSWER to "which pointer files does install write for host `h`":
 * ROUTE_POINTERS of its adapter kind, then its launchAgent when it has one, without duplicates, in that order. Every
 * per-host consumer of what install WRITES (install-marker.ts wholeFileEntryRels, install.ts entryLabel and
 * installedSplit, the doctor's nothing-installed note) reads it, so a launch file is written and reported with no second
 * list. It is not the set a host READS in a default session: that is routeCarriers, which leaves the launch file out
 * (D-06).
 */
export function hostPointers(h: HostTool): readonly string[] {
  const kind = ROUTE_POINTERS[h.adapter];
  return h.launchAgent === null ? kind : [...new Set([...kind, h.launchAgent])];
}

/**
 * hostFootprint (quick task 261018-hs8, D-05; phase 47, plan 47-11, D-20): THE ONE ANSWER to "which target paths
 * belong to host `h`": ADAPTER_FOOTPRINT of its adapter kind, then its launchAgent when it has one, then, for every row
 * but Claude Code, its role sub-agent directory (`subagents.adapterDir`, a prefix ending in `/`), without duplicates, in
 * that order. Claude Code's adapters already sit under its kind's `.claude/` prefix, so its row adds nothing.
 * entryOwners reads it, so ownership of a launch file and of a sub-agent set is per agent: `uninstall --codex` while
 * Antigravity CLI stays keeps `.agents/agents/grugops-orchestrator.md` and Antigravity CLI's `.agents/agents/` set, and
 * `uninstall --antigravity` while Codex CLI stays removes them. Codex CLI and Antigravity CLI share the `agent-skill`
 * kind, so a sub-agent directory joins a footprint only through its own row, never through the kind (D-05): neither
 * owns the other's set. The directory is a prefix for ownership only; what uninstall removes under it is still decided
 * by the install ledger, so a user's own file there (no ledger entry) is never removed.
 */
export function hostFootprint(h: HostTool): readonly string[] {
  const kind = ADAPTER_FOOTPRINT[h.adapter];
  const launch = h.launchAgent === null ? [] : [h.launchAgent];
  const subagents = h.id === "claude" ? [] : [h.subagents.adapterDir];
  return [...new Set([...kind, ...launch, ...subagents])];
}

/**
 * entryOwners (phase 34.1, D-05, D-20): THE ONE ANSWER to "which agents own this install-ledger entry". The ids, in
 * registry order, of the HOST_TOOLS rows whose hostFootprint (its adapter kind's ADAPTER_FOOTPRINT, then its own
 * launchAgent, quick task 261018-hs8, then its own role sub-agent directory, plan 47-11) holds a path p such that p equals
 * entry.path, or p ends in "/" and entry.path starts with p, or entry.kind is "dir" and p starts with entry.path + "/"
 * (a directory on the way to the agent's file). Two rows on one kind both own its paths (Codex CLI and Antigravity CLI
 * share AGENT_SKILL_REL), so a file two agents share stays while either is installed, and a launch file belongs to its
 * one row (`.agents/agents/grugops-orchestrator.md` to Antigravity CLI alone). `[]` for a shared path.
 * Pure: it reads the entry's path and kind only, never the disk.
 */
export function entryOwners(entry: { readonly path: string; readonly kind: string }): readonly string[] {
  const owned = (p: string): boolean =>
    p === entry.path || (p.endsWith("/") && entry.path.startsWith(p)) || (entry.kind === "dir" && p.startsWith(entry.path + "/"));
  return HOST_TOOLS.filter((h) => hostFootprint(h).some(owned)).map((h) => h.id);
}

/**
 * routeCarriers (plan 34-28, D-26 point 3): THE ONE DERIVATION of the files through which a DEFAULT session of `host`
 * can reach the kit route: its entryFiles, then its adapter kind's ROUTE_POINTERS, without duplicates, in that order.
 * A launch file (HostTool.launchAgent) is NOT one of them (D-06, human 2026-10-18 after review CR-01, which reverses
 * planner decision PD-1): it is read only by a session the user starts with it, never by a plain session or a typed
 * `/grugops`, so counting it made `--check --strict` pass, and install skip its route note, while a default session
 * had no route. Launch files have their own set (launchCarriers below) and their own `--check` findings.
 * Install's notes for a user's carrier without the route and `--check`'s per-host route findings both
 * derive from it, so the two cannot disagree about which hosts a carrier serves. A host reads every one of these
 * carriers that is present (phase 34.1, D-12 deleted the one entry gate); install.ts hostReadsCarrier is the one
 * owner of that answer, and every verdict site asks it.
 */
export function routeCarriers(host: HostTool): readonly string[] {
  return [...new Set([...host.entryFiles, ...ROUTE_POINTERS[host.adapter]])];
}

/**
 * launchCarriers (quick task 261018-hs8, D-06): THE ONE DERIVATION of the launch files of `host`: its launchAgent, or
 * none. Disjoint from routeCarriers (install/host-tools.test.ts asserts it), so a launch file never enters the reach or
 * strand verdicts; `--check` gives each one its own finding, worded by launchSession below (install.ts
 * kitRouteFindings step (f)), and install's closing notes offer launchInvoke only for one install owns. Step (f) does
 * not call it: it narrows the row on its launch pair (`launchAgent === null`), which gives it the path and, through
 * the LaunchHost overload of launchSession, a non-null session phrase (quick task 261019-i3g, review IN-13).
 */
export function launchCarriers(host: HostTool): readonly string[] {
  return host.launchAgent === null ? [] : [host.launchAgent];
}

/**
 * LAUNCH_NOT_LIVE (quick task 261019-ktd, 261018-vfm review WR-05): the live-run state `--check` gives a launch form
 * nobody ran live (its LaunchForm.verifiedLive is null).
 */
export const LAUNCH_NOT_LIVE = "UNKNOWN - verify: no live run";

/**
 * launchLiveNote (quick task 261018-vfm; with the host version since quick task 261019-ktd, review WR-10): the launch
 * run a human made of the form (LaunchForm.verifiedLive), or null when nobody ran it live. It reads "verified live by
 * a human on <date> on <host name> <host version>", or "verified live by a human on <date>, host version not recorded"
 * when the run recorded none. What the human saw depends on the kind (LiveRun). It never says that the session then
 * followed the kit route (UNKNOWN - verify on every host).
 */
export function launchLiveNote(host: HostTool): string | null {
  const form = host.launchForm;
  if (form === null || form.verifiedLive === null) return null;
  const run = form.verifiedLive;
  const version = run.hostVersion === null ? ", host version not recorded" : ` on ${host.name} ${run.hostVersion}`;
  return `verified live by a human on ${run.date}${version}`;
}

/**
 * subagentLiveNote (phase 47, D-26, plan 47-18): the live run a named human made of the host's own sub-agent path
 * (HostSubagents.verifiedLive), or null when nobody ran it live or the run failed. It reads "verified live on <date> on
 * <host name> <host version>", the phrase the dispatch tables carry (scripts/check-uat-oracles.ts ASYM_LIVE_STATUS).
 * It is distinct from launchLiveNote ("verified live by a human on ..."), which covers only the launch form, and it
 * never says that the session followed the kit route.
 */
export function subagentLiveNote(host: HostTool): string | null {
  const run = host.subagents.verifiedLive;
  if (run === null) return null;
  const version = run.hostVersion === null ? ", host version not recorded" : ` on ${host.name} ${run.hostVersion}`;
  return `verified live on ${run.date}${version}`;
}

/**
 * launchSession (quick task 261018-hs8, D-06; per kind since quick task 261018-vfm): the session phrase of `--check`'s
 * launch-file findings (install.ts kitRouteFindings step (f)). A `command` form reads "a session started with <text>",
 * a `panel` form "a session where you pick <text>" (the human's wording, 2026-10-18). Null exactly when the row has no
 * launch form. The LaunchHost overload (a row narrowed on `launchAgent !== null`) returns a string, so a caller that
 * narrowed needs no default (quick task 261019-i3g, review IN-13); a caller that did not keeps the null.
 *
 * The phrase ends with the form's live-run state in parentheses: launchLiveNote for a form a human ran live, or
 * LAUNCH_NOT_LIVE. So every `--check` launch-file line carries it, and `--check` never states an unverified launch as
 * fact (quick task 261019-ktd, review WR-05). The phrase is the one owner of that state, so every step (f) arm
 * carries it and none can drop it.
 */
export function launchSession(host: LaunchHost): string;
export function launchSession(host: HostTool): string | null;
export function launchSession(host: HostTool): string | null {
  const form = host.launchForm;
  if (form === null) return null;
  const phrase = form.kind === "panel" ? `a session where you pick ${form.text}` : `a session started with ${form.text}`;
  const note = launchLiveNote(host);
  return `${phrase} (${note === null ? LAUNCH_NOT_LIVE : note})`;
}

/**
 * launchInvoke (quick task 261018-hs8, review WR-03; per kind since quick task 261018-vfm): the clause install's
 * closing notes add after a row's invoke text when install wrote or owns the row's launch file. A `command` form reads
 * "start the session as the Orchestrator with <text>", a `panel` form "pick <text> to run the session as the
 * Orchestrator"; either is followed by " (<launchLiveNote>)" when the form was verified live. The kind decides the
 * verb, as it does for launchSession (the `--check` wording). Null for a row with no launch form; the LaunchHost
 * overload returns a string, as launchSession's does (quick task 261019-i3g, review IN-13). A form nobody ran live
 * gets no inline mark here, because install's closing provenance line marks it (install.ts invocationNotesLine; quick
 * task 261019-ktd, review WR-05).
 *
 * When the form has a caution (LaunchForm.caution), the clause ends with ". Warning: <caution>", after the note. So the
 * warning is printed exactly where install offers the form, and never when it offers none (quick task 261019-mq1,
 * 261018-hs8 review WR-02). launchSession (`--check`) carries no caution: its `ok` line vouches only for install's
 * unedited copy, and its WARN for any other file already says to read the file first.
 */
export function launchInvoke(host: LaunchHost): string;
export function launchInvoke(host: HostTool): string | null;
export function launchInvoke(host: HostTool): string | null {
  const form = host.launchForm;
  if (form === null) return null;
  const clause =
    form.kind === "panel" ? `pick ${form.text} to run the session as the Orchestrator` : `start the session as the Orchestrator with ${form.text}`;
  const note = launchLiveNote(host);
  const noted = note === null ? clause : `${clause} (${note})`;
  return form.caution === null ? noted : `${noted}. Warning: ${form.caution}`;
}

/**
 * RouteFacts (plan 34-33, D-27 point 2): what one run found, as the inputs of reachVia and strandedBy. Each caller
 * builds them from its own reads, and none of them does I/O here:
 *   reads(host, rel):     whether `host` reads carrier `rel` (install.ts hostReadsCarrier: `rel` is one of the
 *                         host's routeCarriers);
 *   holds(rel):           whether `rel` is a readable regular file whose whole text carries KIT_ROUTE;
 *   adapterReaches(host): whether the host has an adapter route of its own (Claude Code's adapters' KIT= line
 *                         names a real kit).
 */
export interface RouteFacts {
  reads(host: HostTool, rel: string): boolean;
  holds(rel: string): boolean;
  adapterReaches(host: HostTool): boolean;
}

/**
 * reachVia (plan 34-33, D-27 point 2): how `host` has the kit route here: the routeCarriers(host) entries it reads
 * and that hold the route, in routeCarriers order, and whether its adapter reaches. Whether the route itself
 * resolves (the marker's kitRoot leads to a readable roles/orchestrator.md) is a separate question and a separate
 * FAIL; the doctor's reach line asks it beside this.
 */
export function reachVia(host: HostTool, facts: RouteFacts): { readonly carriers: readonly string[]; readonly adapter: boolean } {
  return {
    carriers: routeCarriers(host).filter((rel) => facts.reads(host, rel) && facts.holds(rel)),
    adapter: facts.adapterReaches(host),
  };
}

/**
 * strandedBy (plan 34-33; the host set, phase 34.1 D-07): THE ONE DERIVATION of the hosts a carrier leaves without a
 * route (D-27 point 2), among the agents installed in the target. The doctor and install both ask it; the route
 * target's resolution is a separate FAIL and is not an input here. `hosts` is REQUIRED: the caller's installed set
 * (the doctor's from install-marker.ts installedAgents, or the agents detected when nothing is recorded; install's
 * from the agents installed after its run), so an agent nobody installed here is never named as stranded.
 * `[]` when `rel` holds the route. Otherwise the HOST_TOOLS rows in `hosts`, in registry order whatever order `hosts`
 * is in, that read `rel` here (it is one of their routeCarriers and facts.reads answers yes), read no carrier that
 * holds the route (reachVia's carriers are empty), and have no adapter route. A carrier for which this is empty is
 * never counted.
 */
export function strandedBy(rel: string, facts: RouteFacts, hosts: readonly HostTool[]): readonly HostTool[] {
  if (facts.holds(rel)) return [];
  return HOST_TOOLS.filter((h) => {
    if (!hosts.includes(h)) return false;
    if (!routeCarriers(h).includes(rel) || !facts.reads(h, rel)) return false;
    const via = reachVia(h, facts);
    return via.carriers.length === 0 && !via.adapter;
  });
}

/**
 * A pinned integer, not a derivation: install/host-tools.test.ts asserts it equals
 * HOST_TOOLS.length in both directions, so a row added or removed without moving this pin fails
 * red. It moves only in the commit that adds or removes a registry row.
 */
export const HOST_TOOL_COUNT = 6;
