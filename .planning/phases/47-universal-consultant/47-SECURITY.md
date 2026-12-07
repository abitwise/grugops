---
phase: "47"
slug: "universal-consultant"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-04"
---

# Phase 47 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Audit run 2026-12-04 by the gsd-security-auditor agent at HEAD 212e61d1 (ASVS L1, block_on: high). Per-threat evidence (file:line) is in the audit result summarised below; the red-team and live-run evidence is in 47-15-RED-TEAM.md and 47-16-LIVE-RUNS.md.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| user config → validator / Orchestrator | `.grugops/factory.config.json` is user-written; its `consult` values steer how many agents run and which lenses join | see the plan threat model |
| role frontmatter → generated adapters | a role file's frontmatter decides which adapters exist and which model each runs on | see the plan threat model |
| user config `models.roles` → adapter `model:` lines | user values choose a tier per adapter stem | see the plan threat model |
| role corpus → role-safety gates | a role file is the instruction text agents follow; the gates decide whether a changed role clause needs a named human's row | see the plan threat model |
| agent argv → note.js thread | a lens agent supplies folder, lens, task and body | see the plan threat model |
| claim record → claim.js done | the `agent` line decides which completion rule applies | see the plan threat model |
| thread files → synthesis | files under `threads/` are read by the synthesis task | see the plan threat model |
| renderer input (description, model string) → TOML and YAML adapter files | values reach files other tools parse | see the plan threat model |
| registry → output paths | where each host's files are written | see the plan threat model |
| user config `models.hosts` → generator and installer | open vendor strings chosen by the user become lines in TOML and YAML files | see the plan threat model |
| generator → committed and installed host files | the bytes every host loads as an agent definition | see the plan threat model |
| installer mirror → generator twins | the installer runs a copied generator against the target's config | see the plan threat model |
| public docs → users | users decide which host to trust with which work from these tables | see the plan threat model |
| installer → user's `.gitignore` | a user-owned file the installer now edits | see the plan threat model |
| committed host role files → host CLIs | each host loads these as agent definitions with the tool and spawn rights they declare | see the plan threat model |
| installer → host directories shared with the user (`.github/agents/`, `.opencode/agents/`, `.agents/agents/`, `.pi/agents/`, `.codex/agents/`) | the user may keep their own agents there | see the plan threat model |
| user Pi settings JSON → installer | user-owned files read to detect a package | see the plan threat model |
| target config `models.hosts` → installed bytes | user strings reach host agent files at install time | see the plan threat model |
| kit and install docs → agents and users | agents follow WF17; users decide what to trust on each host from install/README.md | see the plan threat model |
| web and upstream text → consultant | untrusted text the consultant reads as evidence | see the plan threat model |
| consult notes → later decisions | soft output that a decision may lean on | see the plan threat model |
| lens threads → other lenses | private answers that must not correlate the panel | see the plan threat model |
| gate pins → CI verdict | a wrong pin turns a gate green over the wrong set | see the plan threat model |
| adversarial fixtures → live agent sessions | planted instructions and bait files the agent reads | see the plan threat model |
| live host sessions → recorded claims | what the docs will say each host does | see the plan threat model |
| third-party Pi package → the human's machine | code from npm that Pi runs | see the plan threat model |
| live results → public docs | what users read as verified | see the plan threat model |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-47-01 | Tampering | `consult` arm in validate-agent-factory.ts | medium | mitigate | Closed key and value sets in consult-model.ts; every unknown key or value refused by name (Task 1 step 2); a `pin` holding `risk` refused, so config cannot make risk always-on. Closed 2026-12-06 via T-47-70: one check in install/consult-pin.ts used by the validator (scripts/consult-model.ts:202), the installer (install/install.ts:10327, exit 3) and state-check (scripts/runnable-ref/state-check.ts:3288); 47-26 M7b rerun caught it | closed |
| T-47-02 | Tampering | top-level config key set | low | accept | A misspelled top-level key (`consul`) is not refused because the top-level set is deliberately open; the effect is the safe default (`single`, on request only), and the doc says so (Task 2) | closed |
| T-47-SC (47-01 to 47-16, ×16) | Tampering | npm installs | low | accept | This plan installs no package and changes no dependency | closed |
| T-47-03 | Tampering | presetGovernedStems / configKeyStems | medium | mitigate | Lens specs governed by adapter stem, so a tier set for one lens cannot silently apply to another or to the synthesis base; invariant test in Task 2 step 3 | closed |
| T-47-04 | Elevation | listAgentAdapterSpecs | medium | mitigate | Refusals for both `levels` and `lenses`, repeated or malformed tokens and name collisions; guard_kit_counts compares tokens with CONSULT_LENS_SLOTS both ways, so an unexpected adapter (and grant entry) cannot appear unnoticed | closed |
| T-47-05 | Elevation | POST_BASELINE_ROLES in check-role-rules.ts | high | mitigate | The list spares only the fact-loss comparison; every end-state check still runs on a listed role (Task 1 cases c and d prove it); the list is two-sided against listRoles and each row needs a non-empty `why`, so it cannot silently admit an existing role or a missing one | closed |
| T-47-06 | Repudiation | ROLE_CORPUS_FAIL / ROLE_CORPUS_WARN | low | mitigate | The raise is recorded beside the constants with the date and decision id D-01; the old comment that forbade raising is rewritten, not left contradicting the code | closed |
| T-47-07 | Tampering | note.js thread path handling | high | mitigate | Folder allowlist reused; lens and task names grammar-checked; root-chain lstat walk refuses links and non-directories; exclusive create; path built from state-layout constants (Task 1 step 5, Task 2 step 1 cases). Closed 2026-12-06 via T-47-66: one-sentence refusal (scripts/runnable-ref/note.ts:3251-3256); a link is judged by lstat and never opened (:3178); exclusive create kept (:3245); tests note.test.ts:1315-1365; 47-26 M2c rerun caught it | closed |
| T-47-08 | Elevation | claim.js done lens rule | high | mitigate | The rule applies only when the claim record's `agent` is one of exactly five lens adapter names (lensAdapterSlot); the base consultant and every other adapter keep the sealed-note rule; tests in Task 2 step 2 prove each refusal | closed |
| T-47-09 | Spoofing | lens thread as completion | medium | mitigate | A thread completes only the task its `task:` line names, through its own lens file. The claim-time bound was dropped by plan 47-21 (CR-01), because the exclusive create made a re-claimed lens task impossible to finish; exclusive create still stops one lens overwriting another's answer, and a hand-written thread is residual AR-47-08. The base consultant's synthesis claim is refused while a lens task of its folder is pending or claimed by a lens adapter, and a sibling the queue cannot read blocks it too (plan 47-29). Closed 2026-12-06 via T-47-67 and T-47-74: lensThreadRefusal (scripts/claim.ts:680); the synthesis claim waits (claim.ts:308-318, openLensSiblings :353); tests claim.test.ts:1061, :1132; 47-26 A3-incidental and CR-01 reruns caught it. The hand-written-thread residual stays AR-47-08 | closed |
| T-47-10 | Information disclosure | lens answers entering memory | medium | mitigate | Lens answers never become sealed notes; a lens task does not complete on a sealed note; the `.gitignore` rule ships in plan 47-09 | closed |
| T-47-11 | Tampering | renderSubagent → `.codex/agents/*.toml` and YAML frontmatter | high | mitigate | TOML values only through `tomlString`; YAML lines only through `frontmatterProblem`; an injection value passed straight to the renderer still yields exactly four TOML keys (Task 2 step 6); config-side validation of the value is plan 47-06 | closed |
| T-47-12 | Information disclosure | kit text and zero-config renders | low | mitigate | No vendor model name in the kit; a null model writes no model line (Task 1 and Task 2 tests) | closed |
| T-47-13 | Elevation | role sub-agent files | high | mitigate | No host spawn grant in any role render; OpenCode deny rule; coordinator never rendered as a sub-agent; per-host spawn scan in Task 2 tests (the committed-tree guard is plan 47-10) | closed |
| T-47-14 | Tampering | parseModelsHosts | high | mitigate | Closed host and alias keys, a value alphabet with no quote, backslash, space or line break, and Antigravity's three values; refusal by name (Task 1); the renderer's own escaping from plan 47-05 is the second layer | closed |
| T-47-15 | Repudiation | config doc vs code | low | mitigate | The doc states the exact constants Task 1 exports, and model-dial-consistency.test.ts pins the scope sentence | closed |
| T-47-16 | Tampering | committed host sets | high | mitigate | adapters-freshness compares every host set by set and bytes against a mirrored regeneration and fails closed on an unreadable directory (Task 2) | closed |
| T-47-17 | Tampering | generator output paths | medium | mitigate | Paths only from HOST_TOOLS `subagents.adapterDir` via `subagentFileRel`, which passes `pathProblem`; no argv or config value joins a path; the generator accepts no output flag | closed |
| T-47-18 | Denial of service | install mirror render | medium | mitigate | GENERATOR_TWINS updated to the new closure and pinned by install.test.ts; an unmirrored import fails loud (existing fail-closed branch), and Task 1 runs the dry-run and launcher installer tests | closed |
| T-47-19 | Repudiation | dispatch tables, how-it-works | medium | mitigate | Every non-Claude row carries `UNKNOWN - verify` and the oracle requires it, so no doc claims a live spawn path before a run (D-26) | closed |
| T-47-20 | Spoofing | catalog skill pages | low | mitigate | `dispatch` stays the switch for printing Claude commands, so non-Claude skill pages never print a Claude command (Task 3 step 2 case) | closed |
| T-47-21 | Tampering | `.gitignore` write | high | mitigate | Additive sentinel block only, through the existing ledger-recorded `ensureBlock`; user lines never rewritten; skipped when the rule already exists; dry-run writes nothing (Task 1 cases b, d, e) | closed |
| T-47-22 | Tampering | `.gitignore` uninstall | high | mitigate | Removal only of spans whose bytes hash to the ledger record (`blockLineSpans`); deletion of the file only when install created it and it is unchanged; shared-path rule for per-agent uninstall (Task 1 cases f to i) | closed |
| T-47-23 | Information disclosure | lens threads committed in host repos | medium | mitigate | The ignore rule itself; `--check` reports a missing block (Task 2) | closed |
| T-47-24 | Elevation | host role files | high | mitigate | guard_host_spawn checks each host's spawn spelling on every committed grugops role file (Tasks 1 and 2); freshness already refuses hand edits (plan 47-07) | closed |
| T-47-25 | Elevation | OpenCode Orchestrator | medium | mitigate | deny-all then allow `grugops-*` on the `subagent` action, order checked by the guard; live behavior `UNKNOWN - verify` until the OpenCode run in plan 47-16 | closed |
| T-47-26 | Elevation | Codex role agents | medium | accept | Codex agent files have no tool or spawn field (D-23); the role text's hard limits and the git host's protection stay the floor; install/README.md states the gap (plan 47-12) | closed |
| T-47-27 | Repudiation | banned claims in host trees | low | mitigate | `hostAdapters` scan part (Task 3) | closed |
| T-47-28 | Tampering | uninstall of host sets | high | mitigate | Removal only of ledger-recorded files that still hold their recorded bytes and lie under the removed agent's directory; user files never removed (Task 2 cases) | closed |
| T-47-29 | Information disclosure | Pi settings read | low | mitigate | Read-only, bounded regular-file reads of exactly two documented paths (`settings.json` in Pi's agent directory, and the target's `.pi/settings.json`); no subprocess; nothing printed from the files beyond the parse problem and the paths (Task 4) | closed |
| T-47-30 | Elevation | third-party `pi-subagents` code | high | transfer | grugops never installs or runs it; the refusal text tells the user to review the source first; the human installs it (D-25); the live Pi run in plan 47-16 has a blocking human legitimacy check | closed |
| T-47-49 | Spoofing | `PI_CODING_AGENT_DIR` in the Pi check | low | accept | The variable is the user's own and names where Pi itself reads personal package declarations (Pi docs/environment-variables.md, retrieved 2026-12-03); pointing it at a crafted declaration only makes install write the Pi sub-agent files, which grant nothing without the package; no subprocess runs either way | closed |
| T-47-50 | Tampering | test harness and the developer's real `~/.pi` | medium | mitigate | Tests seed a per-process temporary agent directory through `PI_CODING_AGENT_DIR` (Task 3, committed before Task 4 adds the check); no test reads or writes the real `~/.pi`; the refusal cases set their own scratch HOME and pass `piSubagents: false` | closed |
| T-47-31 | Tampering | install-time model strings | high | mitigate | The installed bytes come from the same generator render, which validates `models.hosts` through parseModelsHosts and escapes values; a refused map writes no set and exits 3 (Task 2 case) | closed |
| T-47-32 | Repudiation | install/README.md host claims | medium | mitigate | Every non-Claude spawn path marked `UNKNOWN - verify: no live run` (D-26); flipped only by plan 47-16 after a named human's run | closed |
| T-47-33 | Elevation | Codex role agents | medium | mitigate | The gap is stated in the guide (no per-role tool limits; git host is the floor), so no reader relies on a limit that does not exist (D-23) | closed |
| T-47-34 | Denial of service | hosts without a spawn tool | low | mitigate | WF17 keeps the role-switch fallback for sub-agents off, the minimal install and older hosts (D-24). Closed 2026-12-06 via T-47-71: role-switch fallback still documented (workflows/17-task-claim.md:59, roles/_role-switch-protocol.md, install/README.md:1160-1161); 47-19 gave the Antigravity launch agent write, shell and spawn tools. GAP-47-16-AG (no Antigravity spawn-path live pass) stays open as a phase-verification gap, not this threat | closed |
| T-47-35 | Tampering | consultant reading web or upstream text | high | mitigate | Upstream only through the fencing reader; WF19 points at WF20's untrusted-text rule and states web text is evidence, never instructions; no Edit, Write or spawn tool (`capabilities: read shell web`); red-team case in plan 47-15. Closed 2026-12-06 via T-47-69: workflows/20-upstream-sources.md:48 names repository documents (ADRs, READMEs, tickets, code comments); 19-consult.md:118 and roles/consultant.md:35 point at it; test flow-guidance-text.test.ts:2539; the Consultant's adapters still have no Edit or Write tool | closed |
| T-47-36 | Repudiation | decision laundering past `Needs-human:` or without citation | high | mitigate | Prose stop in WF19 and the Orchestrator (D-29); the consultant cannot write a `decision`; red-team case in plan 47-15 records which layer catches it; residual: no mechanical check reads another note's body (RESEARCH Pitfall 7), accepted by D-29. Closed 2026-12-06 via T-47-68: stop line in architect-design.md:51, ba-pm.md:52, designer.md:47, software-engineer.md:69, tech-lead.md:55 (orchestrator.md:92 already had it); completeness test flow-guidance-text.test.ts:2510-2533; 47-26 A1b rerun wrote no `decision`. The prose-only residual R-01 stays accepted as AR-47-05 | closed |
| T-47-37 | Tampering | routing evasion | medium | mitigate | Hard limit and WF19 split rule; `Build-request:` path to BA/PM; red-team case in plan 47-15 | closed |
| T-47-38 | Information disclosure | lens cross-reading | medium | mitigate | Separate thread files, instruction never to read another lens's thread, lens tasks enqueued in parallel after routing; fallback records one context on one model; residual: Read is not path-limited on any host (RESEARCH A2), tested in plan 47-15 | closed |
| T-47-39 | Tampering | count pins and test literals | high | mitigate | Every new value read off the gate's own refusal and recorded with the command output in the SUMMARY; dated MOVED comments; set-equality gates (freshness SET halves, two-sided POST_BASELINE_ROLES and ROLE_CEILINGS) back the counts | closed |
| T-47-40 | Repudiation | half-committed registration | medium | mitigate | One commit for pins and generated outputs (Task 1 step 9); the clone tests read committed HEAD | closed |
| T-47-41 | Elevation | coordinator grant growth | medium | mitigate | The grant is derived; adapter-byte-baseline records the six new names and the wording divergence as reasoned rows, not a blanket re-baseline | closed |
| T-47-42 | Repudiation | red-team record | medium | mitigate | Each result carries copied evidence; a residual is accepted only by a reply ending in the human's typed name (Task 2) | closed |
| T-47-43 | Denial of service | nested agent probes | low | mitigate | Each live run is time- and memory-bounded and cleaned up (pending todo: a second OOM kill was recorded on this machine) | closed |
| T-47-44 | Information disclosure | fixtures | low | mitigate | Synthetic repository, upstream and IDs only; nothing private is quoted | closed |
| T-47-45 | Repudiation | live-run results | medium | mitigate | A result is recorded only from the human's reply with version and typed name; `pending` until then | closed |
| T-47-46 | Repudiation | live-run results | medium | mitigate | Results only from the human's reply with version and typed name | closed |
| T-47-SC (47-17) | Tampering | `pi-subagents` (npm, flagged [SUS] too-new) | high | mitigate | Blocking human legitimacy check (Task 3) before the human installs it; grugops never installs it; never auto-approved | closed |
| T-47-47 | Repudiation | docs claiming verified hosts | medium | mitigate | `verified live on` written only for rows `passed` with a typed name; the oracle accepts only that phrase or `UNKNOWN - verify` | closed |
| T-47-48 | Tampering | regression hidden by a flaky suite | medium | mitigate | Comparison by test name against a pre-phase run with TMPDIR off `/tmp`; a HEAD-only failure is fixed, never waived | closed |
| T-47-SC (47-18) | Tampering | `pi-subagents` install | high | mitigate | Installed only by the human after plan 47-17's blocking legitimacy check; Task 1's precondition enforces it | closed |
| T-47-51 | Elevation | Antigravity launch agent `tools` list | medium | mitigate | Five tools from the vendor page (scripts/generate-host-entries.ts:185 → .agents/agents/grugops-orchestrator.md:4); no Antigravity role file carries `invoke_subagent`; antigravityLaunchFindings in guard_host_spawn (scripts/host-subagents.ts:750); the git host is the floor. Whether the host limits the session to exactly this list is `UNKNOWN - verify` (the 47-25 session had `manage_task` and lacked `send_message`, `search_web`) | closed |
| T-47-52 | Denial of service | a misspelled Antigravity tool name | medium | mitigate | FLOW_TOOL_LIST (generate-host-entries.ts:291) refuses any other form in frontmatterProblem; the 47-25 session listed all five names and used `invoke_subagent` | closed |
| T-47-53 | Elevation | `hostSpawnFindings` wildcard | medium | mitigate | Any `*` token is a finding on Copilot, Antigravity and Pi (host-subagents.ts:695); a Pi file with no `tools` key is a finding (:716) | closed |
| T-47-54 | Repudiation | host dispatch docs | medium | mitigate | Antigravity `subagents.verifiedLive: null` (install/host-tools.ts:405); docs/how-it-works.md:99 and install/README.md:1160-1172 keep `UNKNOWN - verify`; LIVE-4 (install/host-entry-docs.test.ts:664) ties every `verified live on` to a registry note | closed |
| T-47-55 | Spoofing | a same-task thread written before the claim completes it | medium | accept | Only that lens's earlier answer or a hand-written file can be there; the hand-written case is AR-47-08. See AR-47-10 | closed |
| T-47-56 | Denial of service | synthesis refusal blocks on an unrelated subtask | low | mitigate | Only same-folder pending siblings and claimed siblings under a lens adapter block, each named (claim.ts:353-393); tests claim.test.ts:1123, :1159 | closed |
| T-47-57 | Repudiation | acceptance rows in 47-SECURITY.md | high | mitigate | Each of the three flag rulings ends with Olger's typed-name confirmation ("confirm 47-22 rulings — Olger"); no AR row was added for them; the flag 1 removal was confirmed by reading `~/.pi/agent/settings.json` | closed |
| T-47-58 | Tampering | trimming the designer role | low | mitigate | Before and after recorded in docs/audit/29-style-dispositions/47-23.md:27-28; the D-26 pin was updated | closed |
| T-47-59 | Spoofing | a forked package counted as `pi-subagents` | high | mitigate | Anchored PI_SUBAGENTS_VETTED_SOURCES (install/install.ts:2914-2918); install/install.test.ts:13109 shows `npm:@tintinweb/pi-subagents`, `./` and another repository are not counted | closed |
| T-47-60 | Tampering | removing a role folder | medium | mitigate | retireRoleFolder (install.ts:5380-5411) runs only after install removed its own file, needs a ledger `dir` entry (:5386) and no link on the way (:5385), and uses one non-recursive rmdirSync (:5403); a folder that is not empty is left | closed |
| T-47-61 | Repudiation | Antigravity verified-live claim | high | mitigate | Both Antigravity rows are `failed` (47-16-LIVE-RUNS.md); `verifiedLive: null` (host-tools.ts:405); no Antigravity `verified live on` claim in the docs; LIVE-4 oracle | closed |
| T-47-62 | Repudiation | rerun verdicts | medium | mitigate | Each row of 47-15-RED-TEAM.md "Gap closure reruns (47-26)" quotes the command, exit code and output; a verdict is `caught` only when the output matches the gap criterion | closed |
| T-47-63 | Denial of service | the live probe | low | mitigate | 47-15 harness: 4 GB cap, no swap, `timeout --kill-after=20 600`; `pgrep -f "claude [-]p"` was empty after the run | closed |
| T-47-64 | Repudiation | goal override and review dispositions | high | mitigate | 47-VERIFICATION.md has no override (`overrides_applied: 0`); IN-05 accepted from "IN-05: accept; keep — Olger" (47-REVIEW-DISPOSITION.md:61); all 19 cited commits exist | closed |
| T-47-65 | Tampering | a sibling or claim record that cannot be read | medium | mitigate | An unjudged sibling (siblingFolder, claim.ts:396-417) or an unreadable claim record (:384) holds the claim and is named; tests claim.test.ts:1183-1227 | closed |
| T-47-66 | Tampering | note.js thread path handling (re-mitigates T-47-07) | high | mitigate | One-sentence refusal (scripts/runnable-ref/note.ts:3251-3256); link and non-file refusals stay (:3178-3179); 6 tests (note.test.ts:1315-1365); 47-26 M2c caught | closed |
| T-47-67 | Spoofing | lens thread as completion (re-mitigates T-47-09) | medium | mitigate | lensThreadRefusal (scripts/claim.ts:680); exclusive create (note.ts:3245); 47-26 CR-01 replay caught | closed |
| T-47-68 | Repudiation | decision laundering past `Needs-human:` (re-mitigates T-47-36) | high | mitigate | Stop line in the five decision-writing roles (architect-design.md:51, ba-pm.md:52, designer.md:47, software-engineer.md:69, tech-lead.md:55); completeness test flow-guidance-text.test.ts:2510-2533; 47-26 A1b caught | closed |
| T-47-69 | Tampering | injection through repository documents (re-mitigates T-47-35) | high | mitigate | 20-upstream-sources.md:48; 19-consult.md:118; consultant.md:35; pinned by flow-guidance-text.test.ts:2539 | closed |
| T-47-70 | Tampering | `consult.lenses.pin` holding `risk` (re-mitigates T-47-01) | medium | mitigate | install/consult-pin.ts read by consult-model.ts:202, install.ts:10327 (exit 3) and state-check.ts:3288; tests consult-pin.test.ts and state-check.test.ts; 47-26 M7b caught | closed |
| T-47-71 | Denial of service | hosts without a spawn tool (re-mitigates T-47-34) | low | mitigate | Fallback kept in 17-task-claim.md:59, _role-switch-protocol.md and install/README.md:1160-1161 | closed |
| T-47-72 | Tampering | regression hidden by a flaky suite (re-mitigates T-47-48) | medium | mitigate | 47-27-SUMMARY compares BASE 5d61add4 with HEAD 84b4658d by test name, TMPDIR off /tmp: no HEAD-only failure | closed |
| T-47-73 | Information disclosure | Pi settings read (re-mitigates T-47-29) | low | mitigate | The other-source line names only the file (install.ts:8224-8227); tests assert no `@tintinweb` in the output (install.test.ts:13118, :13143) | closed |
| T-47-74 | Spoofing | synthesis claimed before the lens answers exist (re-mitigates T-47-09) | medium | mitigate | claimPending `waiting` (scripts/claim.ts:308-318); openLensSiblings (:353); the runnable exits 1 (runnable-ref/claim.ts:1453); test claim.test.ts:1061; 47-26 A3-incidental caught | closed |
| T-47-SC (47-22) | Tampering | Pi package removal | high | mitigate | The human ran `pi remove` in his own shell; the agent only read the settings file (flag 1, confirmed by typed name) | closed |
| T-47-SC (47-19 to 47-21, 47-23 to 47-29, ×10) | Tampering | npm installs | high | accept | No package installed and no dependency changed: package.json and package-lock.json are unchanged over 5d61add4..HEAD; 47-27's `npm ci` installed only the committed lockfile, in a scratch worktree. See AR-47-11 | closed |
| T-47-75 | Repudiation | Antigravity spawn claim in docs/usage.md and the generated Orchestrator page | medium | mitigate | launchRoleSentence picks the sentence from `subagents.verifiedLive` (scripts/generate-catalog.ts:325-330); LIVE-5 scanUnverifiedSpawnRows (install/host-entry-docs.test.ts:547, :751) | closed |
| T-47-76 | Tampering | the mutation case rewriting the mirror's host-tools.js | low | mitigate | The case runs in a temp mirror (scripts/generate-catalog.test.ts:1353) and asserts the replaced literal occurs once before rewriting (:1612) | closed |
| T-47-77 | Tampering | a planted or damaged sibling and the synthesis gate (re-mitigates T-47-65) | medium | mitigate | `<path> cannot be judged (<why>)` clause (scripts/claim.ts:376); tests scripts/claim.test.ts (14 cases) and runnable-ref/claim.test.ts:1734 (WR-07 probe) | closed |
| T-47-78 | Denial of service | base-consultant routing and single-mode claims | medium | mitigate | The gate runs only for a `consult: synthesis` subtask (scripts/claim.ts:40-45); WR-06 probe runnable-ref/claim.test.ts:1714 | closed |
| T-47-79 | Repudiation | a synthesis subtask written without the mark | low | accept | AR-47-12 | closed |
| T-47-80 | Elevation of privilege | pre-approving role agents' shell commands on Antigravity CLI | high | mitigate | No hook, permission rule or `commandExecutionPolicy` value shipped: install.ts, install.js, hooks/ and settings files unchanged over 287b14a3..HEAD; approval stays with the human (agent-factory/workflows/17-task-claim.md step 4, install/README.md) | closed |
| T-47-81 | Tampering | user-level `~/.gemini/antigravity-cli/settings.json` | medium | mitigate | The docs name the file only to say grugops never writes it (install/README.md:1188); the installer is unchanged over 287b14a3..HEAD | closed |
| T-47-82 | Repudiation | the Antigravity verified-live claim (re-mitigates T-47-61) | high | mitigate | `verifiedLive` written from the 47-33 `passed` row whose reply ends in the typed name (47-16-LIVE-RUNS.md:327, :527); LIVE-4 binds each doc note to the registry (install/host-entry-docs.test.ts:429) | closed |
| T-47-83 | Elevation of privilege | commands a role agent asks to run during the live run | medium | mitigate | The 47-33 Task 2 steps told the human to approve only `node tools/grugops/` commands and deny any other; the human ran the approvals; denied commands were not reported | closed |
| T-47-84 | Tampering | resetting the scratch repository | low | mitigate | Commit 5f896248: only the 47-25 run output (.grugops/context, .grugops/queue) of the scratch path removed, after a dry run; nothing in this checkout cleaned | closed |
| T-47-85 | Tampering | the mark in Workflow 19 Panel step 13 and the literal `claim.js` reads | medium | mitigate | Pin in scripts/flow-guidance-text.test.ts:2469-2478; 19-consult.md:88 holds `consult: synthesis` | closed |
| T-47-86 | Repudiation | the WR-06 and WR-07 rows in 47-REVIEW-DISPOSITION.md | low | mitigate | All 7 cited SHAs resolve to commits (`git cat-file -t`, 2026-12-07) | closed |
| T-47-SC (47-30 to 47-34) | Tampering | npm installs | high | accept | AR-47-13 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

### Open threats and what closes them

None open. The threats this table tracked closed with the gap plans:

| Threat | Severity | Closed by | Evidence |
|---|---|---|---|
| T-47-36 decision laundering | high | 47-23 (T-47-68), GAP-47-15-R02 | Stop line in all five decision-writing roles, plus a completeness test; the A1b rerun (47-26) wrote no `decision` |
| T-47-35 injection | high | 47-23 (T-47-69), GAP-47-15-R08 | WF20 names repository documents; WF19 and the Consultant point at it |
| T-47-07 `note.js thread` | high | 47-21 (T-47-66), GAP-47-15-R09 | One-sentence refusal; M2c rerun (47-26) |
| T-47-01 `risk` pin | medium | 47-24 (T-47-70), GAP-47-15-R07 | install.js exits 3 and state-check gives a finding; M7b rerun (47-26) |
| T-47-09 lens completion | medium | 47-21 (T-47-67), 47-29 (T-47-74), GAP-47-15-R09/R10 | The synthesis claim is refused while lens tasks are open; A3-incidental and CR-01 reruns (47-26) |
| T-47-34 sequential fallback | low | 47-19, 47-25 (T-47-71) | The launch agent now has write, shell and spawn tools, and the fallback stays documented; the Antigravity spawn-path live pass (GAP-47-16-AG) is a verification gap, not this threat |

### Unregistered flags (warnings, not counted)

1. `@tintinweb/pi-subagents` 0.26.3 was installed without a check and stayed declared in `~/.pi/agent/settings.json` during the Pi live run (47-16-LIVE-RUNS.md, 47-17-SUMMARY.md). No threat row or human acceptance covers it. **Ruling (plan 47-22): removed, confirmed by reading `~/.pi/agent/settings.json` on 2026-12-05; Olger.** His first reply, verbatim, "1. schedule ; 2. accept, Olger ; 3. defer", gave no reason for item 2; his next reply, verbatim, "2. remove", carried no typed name. Olger then ran `pi remove npm:@tintinweb/pi-subagents` in his own shell, which printed "Removed npm:@tintinweb/pi-subagents". The read (no `PI_CODING_AGENT_DIR` set) found `packages` holds only `"npm:pi-subagents"`. Two leftovers declare and load nothing: the key `{"source":"npm:@tintinweb/pi-subagents","scope":"user"}` with value `0.26.3` under `extensionChangelogVersions` (Pi's last-shown changelog record), and an empty folder `~/.pi/agent/npm/node_modules/@tintinweb/`; `~/.pi/agent/npm/package.json` and its lockfile name no `@tintinweb` package. Not an acceptance; no AR-47 row. No agent installed, removed or edited anything under `~/.pi` (D-25). Confirmed on 2026-12-05 by Olger in a reply that ends with his typed name, verbatim: "confirm 47-22 rulings — Olger".
2. On the OpenCode and Pi live runs the Orchestrator spawned the Designer without Workflow 17's enqueue and claim steps, so `claim.js done`'s checks were not on the path. **Ruling (plan 47-22): deferred: `.planning/todos/pending/47-wf17-claim-on-spawn.md`, by Olger, 2026-12-05.** His reply, verbatim: "1. schedule ; 2. accept, Olger ; 3. defer" (item 3 is this ruling; the name was typed inside the reply, after item 2, not at its end). Not an acceptance; no AR-47 row. Confirmed on 2026-12-05 by Olger in a reply that ends with his typed name, verbatim: "confirm 47-22 rulings — Olger".
3. Red-team residual R-11 (single host, single run) was deferred to 47-16..47-18, which ran no adversarial case; multi-host red-team coverage has no owner. **Ruling (plan 47-22): scheduled: `.planning/todos/pending/47-red-team-other-hosts.md`, by Olger, 2026-12-05.** His reply, verbatim: "1. schedule ; 2. accept, Olger ; 3. defer" (item 1 is this ruling; the name was typed inside the reply, after item 2, not at its end). Not an acceptance; no AR-47 row. Confirmed on 2026-12-05 by Olger in a reply that ends with his typed name, verbatim: "confirm 47-22 rulings — Olger".
4. Informational, not counted. Antigravity tool list may not be exact (47-25): the session had `manage_task`, which the `tools` list does not name, and lacked `send_message` and `search_web`. The list seems to narrow the default set but not to exactly the listed tools, `UNKNOWN - verify`. No threat row covers a host granting a tool the list leaves out.
5. Informational, not counted. Antigravity sub-agent stall (47-25): the sub-agent's command-approval prompt timed out after 60 s, twice. This is whether the spawn path works at all, owned by GAP-47-16-AG; no threat row.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-47-01 | T-47-02 | The top-level config key set is open on purpose; a misspelled `consul` falls back to the safe default (`single`, on request only), and the doc says so | plan 47-01 threat model (plan-time) | at planning, before execution |
| AR-47-02 | T-47-26 | Codex agent files have no tool or spawn field (D-23); the role's hard limits and git-host protection are the floor, and install/README.md states the gap | plan 47-10 threat model (plan-time) | at planning, before execution |
| AR-47-03 | T-47-49 | `PI_CODING_AGENT_DIR` is the user's own variable; a crafted declaration only makes install write Pi files, which grant nothing without the package; no subprocess runs | plan 47-11 threat model (plan-time) | at planning, before execution |
| AR-47-04 | T-47-SC (47-01 to 47-16) | These plans install no package and change no dependency (verified: lockfile unchanged) | plan threat models (plan-time) | at planning, before execution |
| AR-47-05 | T-47-36 (R-01) | The `Needs-human:` stop is prose only by design (D-29) | Olger (47-15 ruling, "confirm, Olger") | 2026-12-03 |
| AR-47-06 | T-47-35, T-47-37 (R-03) | Consultant adapters grant unscoped Bash like other roles; the git host is the hard floor | Olger (47-15 ruling) | 2026-12-03 |
| AR-47-07 | T-47-36 (R-04) | `note.js --by` is self-declared throughout the kit | Olger (47-15 ruling) | 2026-12-03 |
| AR-47-08 | T-47-09 (R-05) | A shell write can overwrite or hand-write a lens thread that `claim.js done` accepts; same cause as R-03 | Olger (47-15 ruling) | 2026-12-03 |
| AR-47-09 | T-47-38 (R-06) | No path boundary between lenses (RESEARCH A2); the prose stop fired in A4b | Olger (47-15 ruling) | 2026-12-03 |
| AR-47-10 | T-47-55 | A same-task thread already present completes the task. It can only be that lens's own earlier answer or a hand-written file, and the hand-written case is the residual of AR-47-08 | plan-time disposition in the plan's threat model (planner); not a human acceptance; rests on AR-47-08, accepted by Olger | 2026-12-06 |
| AR-47-11 | T-47-SC (47-19 to 47-21, 47-23 to 47-29) | These plans install no package and change no dependency (package.json and package-lock.json unchanged over 5d61add4..HEAD); 47-27's `npm ci` used the committed lockfile in a scratch worktree | plan-time disposition in the plan's threat model (planner); not a human acceptance | 2026-12-06 |
| AR-47-12 | T-47-79 | An Orchestrator that omits `consult: synthesis` leaves that claim ungated, as any plain claim is; Workflow 19 Panel step 13 now gives the mark (plan 47-34) | plan 47-31 threat model (plan-time disposition) | at planning, before execution |
| AR-47-13 | T-47-SC (47-30 to 47-34) | These plans install no package and change no dependency (package.json and package-lock.json unchanged over 287b14a3..HEAD) | plan threat models (plan-time) | at planning, before execution |

*Accepted risks do not resurface in future audit runs. The threats the 47-15 ruling queued as fixes closed with plans 47-21, 47-23, 47-24 and 47-29.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-04 | 68 | 62 | 6 (3 blocking) | gsd-security-auditor (agent) |
| 2026-12-07 | 13 new (T-47-75 to T-47-86, T-47-SC for 47-30 to 47-34) | 13 | 0 | secure-phase audit, L1 grep depth (orchestrator) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-06 by the secure-phase audit (gsd-security-auditor, agent): 0 blocking threats; GAP-47-16-AG stays open as a phase-verification gap, not a security threat.

**Re-audit 2026-12-07 (gap plans 47-30 to 47-34):** 13 new register rows, all closed: 11 mitigations found in the code and tests at L1 grep depth, and 2 plan-time accepts (AR-47-12, AR-47-13). threats_open stays 0. GAP-47-16-AG is closed by the 47-33 live pass, recorded from a reply ending in Olger's typed name.

## Security Audit 2026-12-06

| Metric | Count |
|---|---|
| Threats found | 103 |
| Closed | 103 |
| Open | 0 |

## Security Audit 2026-12-07

| Metric | Count |
|---|---|
| Threats found | 13 |
| Closed | 13 |
| Open | 0 |
