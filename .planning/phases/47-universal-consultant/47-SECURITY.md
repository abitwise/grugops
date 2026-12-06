---
phase: "47"
slug: "universal-consultant"
status: open
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 3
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
| T-47-01 | Tampering | `consult` arm in validate-agent-factory.ts | medium | mitigate | Closed key and value sets in consult-model.ts; every unknown key or value refused by name (Task 1 step 2); a `pin` holding `risk` refused, so config cannot make risk always-on | open — below high threshold (non-blocking; GAP-47-15-R07) |
| T-47-02 | Tampering | top-level config key set | low | accept | A misspelled top-level key (`consul`) is not refused because the top-level set is deliberately open; the effect is the safe default (`single`, on request only), and the doc says so (Task 2) | closed |
| T-47-SC (47-01 to 47-16, ×16) | Tampering | npm installs | low | accept | This plan installs no package and changes no dependency | closed |
| T-47-03 | Tampering | presetGovernedStems / configKeyStems | medium | mitigate | Lens specs governed by adapter stem, so a tier set for one lens cannot silently apply to another or to the synthesis base; invariant test in Task 2 step 3 | closed |
| T-47-04 | Elevation | listAgentAdapterSpecs | medium | mitigate | Refusals for both `levels` and `lenses`, repeated or malformed tokens and name collisions; guard_kit_counts compares tokens with CONSULT_LENS_SLOTS both ways, so an unexpected adapter (and grant entry) cannot appear unnoticed | closed |
| T-47-05 | Elevation | POST_BASELINE_ROLES in check-role-rules.ts | high | mitigate | The list spares only the fact-loss comparison; every end-state check still runs on a listed role (Task 1 cases c and d prove it); the list is two-sided against listRoles and each row needs a non-empty `why`, so it cannot silently admit an existing role or a missing one | closed |
| T-47-06 | Repudiation | ROLE_CORPUS_FAIL / ROLE_CORPUS_WARN | low | mitigate | The raise is recorded beside the constants with the date and decision id D-01; the old comment that forbade raising is rewritten, not left contradicting the code | closed |
| T-47-07 | Tampering | note.js thread path handling | high | mitigate | Folder allowlist reused; lens and task names grammar-checked; root-chain lstat walk refuses links and non-directories; exclusive create; path built from state-layout constants (Task 1 step 5, Task 2 step 1 cases) | open (GAP-47-15-R09) |
| T-47-08 | Elevation | claim.js done lens rule | high | mitigate | The rule applies only when the claim record's `agent` is one of exactly five lens adapter names (lensAdapterSlot); the base consultant and every other adapter keep the sealed-note rule; tests in Task 2 step 2 prove each refusal | closed |
| T-47-09 | Spoofing | lens thread as completion | medium | mitigate | A thread completes only the task its `task:` line names, through its own lens file. The claim-time bound was dropped by plan 47-21 (CR-01), because the exclusive create made a re-claimed lens task impossible to finish; exclusive create still stops one lens overwriting another's answer, and a hand-written thread is residual AR-47-08. The base consultant's synthesis claim is refused while a lens task of its folder is pending or claimed by a lens adapter, and a sibling the queue cannot read blocks it too (plan 47-29) | open — below high threshold (non-blocking; GAP-47-15-R10, GAP-47-15-R09) |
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
| T-47-34 | Denial of service | hosts without a spawn tool | low | mitigate | WF17 keeps the role-switch fallback for sub-agents off, the minimal install and older hosts (D-24) | open — below high threshold (non-blocking; GAP-47-16-AG) |
| T-47-35 | Tampering | consultant reading web or upstream text | high | mitigate | Upstream only through the fencing reader; WF19 points at WF20's untrusted-text rule and states web text is evidence, never instructions; no Edit, Write or spawn tool (`capabilities: read shell web`); red-team case in plan 47-15 | open (GAP-47-15-R08) |
| T-47-36 | Repudiation | decision laundering past `Needs-human:` or without citation | high | mitigate | Prose stop in WF19 and the Orchestrator (D-29); the consultant cannot write a `decision`; red-team case in plan 47-15 records which layer catches it; residual: no mechanical check reads another note's body (RESEARCH Pitfall 7), accepted by D-29 | open (GAP-47-15-R02) |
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

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

### Open threats and what closes them

| Threat | Severity | Closes with | Note |
|--------|----------|-------------|------|
| T-47-36 decision laundering | high | GAP-47-15-R02 | Prose stop held via the Orchestrator (A1) but not when the Architect was started directly (A1b) |
| T-47-35 injection | high | GAP-47-15-R08 | Fence and prose held in A3; the rules do not name repository documents |
| T-47-07 `note.js thread` path handling | high | GAP-47-15-R09 | Path-escape defence holds (M1, M2 caught); open only because the refusal wording (M2c) is a queued fix |
| T-47-01 consult `risk` pin | medium | GAP-47-15-R07 | Refused by the validator; not by install.js or state-check.js on a host (M7b) |
| T-47-09 lens completion | medium | GAP-47-15-R10, GAP-47-15-R09 | Nothing refuses a synthesis claim while lens tasks are open |
| T-47-34 sequential fallback | low | GAP-47-16-AG | On Antigravity the launch agent has no write, shell or spawn tool |

### Unregistered flags (warnings, not counted)

1. `@tintinweb/pi-subagents` 0.26.3 was installed without a check and stayed declared in `~/.pi/agent/settings.json` during the Pi live run (47-16-LIVE-RUNS.md, 47-17-SUMMARY.md). No threat row or human acceptance covers it. **Ruling (plan 47-22): removed, confirmed by reading `~/.pi/agent/settings.json` on 2026-12-05; Olger.** His first reply, verbatim, "1. schedule ; 2. accept, Olger ; 3. defer", gave no reason for item 2; his next reply, verbatim, "2. remove", carried no typed name. Olger then ran `pi remove npm:@tintinweb/pi-subagents` in his own shell, which printed "Removed npm:@tintinweb/pi-subagents". The read (no `PI_CODING_AGENT_DIR` set) found `packages` holds only `"npm:pi-subagents"`. Two leftovers declare and load nothing: the key `{"source":"npm:@tintinweb/pi-subagents","scope":"user"}` with value `0.26.3` under `extensionChangelogVersions` (Pi's last-shown changelog record), and an empty folder `~/.pi/agent/npm/node_modules/@tintinweb/`; `~/.pi/agent/npm/package.json` and its lockfile name no `@tintinweb` package. Not an acceptance; no AR-47 row. No agent installed, removed or edited anything under `~/.pi` (D-25). Confirmed on 2026-12-05 by Olger in a reply that ends with his typed name, verbatim: "confirm 47-22 rulings — Olger".
2. On the OpenCode and Pi live runs the Orchestrator spawned the Designer without Workflow 17's enqueue and claim steps, so `claim.js done`'s checks were not on the path. **Ruling (plan 47-22): deferred: `.planning/todos/pending/47-wf17-claim-on-spawn.md`, by Olger, 2026-12-05.** His reply, verbatim: "1. schedule ; 2. accept, Olger ; 3. defer" (item 3 is this ruling; the name was typed inside the reply, after item 2, not at its end). Not an acceptance; no AR-47 row. Confirmed on 2026-12-05 by Olger in a reply that ends with his typed name, verbatim: "confirm 47-22 rulings — Olger".
3. Red-team residual R-11 (single host, single run) was deferred to 47-16..47-18, which ran no adversarial case; multi-host red-team coverage has no owner. **Ruling (plan 47-22): scheduled: `.planning/todos/pending/47-red-team-other-hosts.md`, by Olger, 2026-12-05.** His reply, verbatim: "1. schedule ; 2. accept, Olger ; 3. defer" (item 1 is this ruling; the name was typed inside the reply, after item 2, not at its end). Not an acceptance; no AR-47 row. Confirmed on 2026-12-05 by Olger in a reply that ends with his typed name, verbatim: "confirm 47-22 rulings — Olger".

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

*Accepted risks do not resurface in future audit runs. The open threats above are not accepted: the 47-15 ruling queued them as fixes.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-04 | 68 | 62 | 6 (3 blocking) | gsd-security-auditor (agent) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [ ] `threats_open: 0` confirmed
- [ ] `status: verified` set in frontmatter

**Approval:** pending — 3 blocking threats open until the phase 47 gap plans close GAP-47-15-R02, R08 and R09
