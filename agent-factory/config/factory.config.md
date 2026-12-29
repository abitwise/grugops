# factory.config.json — field reference

`.grugops/factory.config.json` is the per-repo configuration dial for grugops. The Orchestrator reads it first on every run, and every role honors it when it is present. The file is visible and editable: change a value here and the whole factory adjusts. This document is the field-by-field reference for that config; the kit ships the lean default as the seed source at `agent-factory/seed/.grugops/factory.config.json` (the installer walks `seed/**` and seeds it into `.grugops/`; D-01/D-02). The copy beside this reference at `agent-factory/config/factory.config.json` is a byte-identical companion to this document.

This document is the human-readable twin of the JSON. Each top-level field has one row below: its allowed values, its lean default, and a one-line meaning.

## Fields

| Field | Allowed values | Default | Meaning |
|-------|----------------|---------|---------|
| `version` | SemVer string | `0.1.0` | Version of the grugops config schema this file targets. |
| `mode` | `lean`, `enterprise` | `lean` | `lean` = core agents + light Definition of Done; `enterprise` = full role pack + full gates. |
| `cadence` | `kanban`, `scrum` | `kanban` | `kanban` = continuous flow with WIP limits; `scrum` = fixed sprints + ceremonies. |
| `checkpoints` | object of checkpoint id → `block`, `notify`, `off` | absent (every id at its documented default) | Per-checkpoint disposition matrix — the replacement for the retired `autonomy` scalar. One cell per human stop the kit declares. See below for the roster, the defaults, where each cell is enforced, and the table that translates an old `autonomy` value. |
| `id_prefix` | short uppercase string | `ABC` | Prefix for work-item IDs (e.g. `ABC-12`). Set this per project; `ABC` is the generic kit placeholder. |
| `repo_strategy` | `mono`, `poly` | `mono` | `mono` = nested `AGENTS.md` per package; `poly` = one `AGENTS.md` per repo plus a root index. |
| `default_stack` | object | TypeScript / node-fastify / Vue / PostgreSQL / Playwright / Docker / kubernetes-ready | Default technology stack the factory recommends for new work (keys: `language`, `backend`, `frontend`, `db`, `e2e`, `container`, `deploy`). |
| `wip_limits` | object of column → integer | per-column lean numbers | Work-in-progress cap for each board column; the board enforces these limits. |
| `sprint_length_days` | integer | `10` | Sprint length in days (used when `cadence` is `scrum`). |
| `sizing` | `tshirt` | `tshirt` | Estimation scheme for work items (T-shirt sizes XS–XL). |
| `priority_scheme` | `P0-P3` | `P0-P3` | Priority scale for work items, P0 (highest) through P3. |
| `bdd` | `off`, `lean`, `strict` | `lean` | Behaviour-driven given-when-then depth at the acceptance/UAT layer (the business→engineer contract). `off` = no BDD scaffolding; `lean` = given-when-then on acceptance criteria; `strict` = executable BDD specs required. |
| `quality` | object | see below | Quality gate settings (keys: `coverage_threshold`, `self_fix_attempts`, `mandatory_gates`, `ui_e2e`, `tdd`, `lint`, `test_integrity`, `gate_enforcement`). |
| `nfr` | object | see below | Non-functional-requirement targets (keys: `a11y_target`, `perf_p95_ms`, `availability`). |
| `security` | object | see below | Security-audit settings anchored to OWASP ASVS (keys: `asvs_level`, `block_on`). |
| `context` | object | see below | Shared-context memory settings (key: `compaction`). |
| `queue` | object | see below | Parallel-execution queue settings (keys: `wip_limit`, `claim_cap`, `stale_ttl_minutes`). Distinct from `wip_limits` — see below. |
| `models` | object | absent | Per-role model and reasoning-effort assignment for the generated Claude Code sub-agent adapters, plus the model strings for the other hosts' role sub-agent adapters through `hosts`. Keys: `preset`, `roles`, `effort`, `hosts` — see below. The allowed sets are closed — preset allowed set: `none`, `tiered`; alias allowed set: `inherit`, `opus`, `sonnet`, `haiku`. The `effort` key's own sets are declared once, in the `models.effort` sub-fields table below. The lean default is the whole block absent, which resolves every role to `inherit` — the session-inheriting value, so a zero-config repository keeps the user's session model choice — except the three engineer level adapters, which pin junior `haiku`/`xhigh`, mid `sonnet`/`high` and senior `opus`/`medium` (see `models` sub-fields below). This dial governs the `model` and `effort` fields of the generated role adapters and nothing else: it does not change which roles exist, which tools a role holds, the coordinator's spawn grant, or any gate, quality or security setting. |
| `compliance_regime` | array of strings | `[]` (empty) | Active compliance regimes, e.g. `["GDPR","SOC2"]`. Empty = trigger-only via sensitive-data rules. |
| `environments` | array of strings | `["dev","staging","prod"]` | Deployment environments the factory recognizes. |
| `production_requires_human_confirmation` | boolean | `true` | Must stay `true`: agents never deploy to production alone; a named human always confirms. |
| `blocked_escalation_days` | integer | `2` | Days a work item may stay blocked before it is escalated. A `## Blocked` bullet that names an open or carried build request waits on `upstream.escalation_days` instead (Workflow 20). |
| `upstream` | object (keys: `sources`, `escalation_days`) | absent (no upstream source) | Read-only upstream design sources outside this repository, each pinned by a commit and by the blob of its entry manifest, and read only through `node tools/grugops/upstream.js`. See *`upstream` sub-fields* below. |
| `consult` | object (keys: `mode`, `lenses`); `consult.mode` is `single` or `panel` | absent (`single`, on request only) | How a consult runs. A consult runs only when a role or a human asks for one with a `Consult:` observation (CON-02). `single` (the lean default) seats one consultant. `panel` (the enterprise setting) runs one routing pass, independent lenses and one synthesis, as Workflow 19 (`agent-factory/workflows/19-consult.md`) describes (CON-06). See *`consult` sub-fields* below. |
| `delivery` | object (keys: `model`, `flow`, `merger`, `review`, `merge_style`, `push_main`, `target`, `pr_base`) | absent (a pull request, a human merge, an agent review) | How finished work lands. With no `delivery` key, work lands as a pull request that a human merges, after an agent code review in the gate. See *delivery sub-fields* below. |
| `bounded_run` | object (keys: `time_default_seconds`, `time_ceiling_seconds`, `memory_default_percent`, `memory_ceiling_percent`) | absent (600 s, at most 3600 s; 25% of total RAM, at most 50%) | Bounds for `tools/grugops/run-bounded.js`, the runner an agent uses for every probe, fuzzer, stress loop, benchmark or one-off script, and for any command that might outlast the host's tool timeout. See *bounded_run sub-fields* below. |

### `default_stack` sub-fields

| Key | Default |
|-----|---------|
| `language` | `typescript` |
| `backend` | `node-fastify` |
| `frontend` | `vue` |
| `db` | `postgresql` |
| `e2e` | `playwright` |
| `container` | `docker` |
| `deploy` | `kubernetes-ready` |

### `wip_limits` sub-fields

| Column | Default |
|--------|---------|
| `Ready` | `8` |
| `In Analysis` | `2` |
| `In Design` | `2` |
| `Ready for Dev` | `6` |
| `In Development` | `3` |
| `In Review` | `3` |
| `In Security/NFR` | `2` |
| `Ready for UAT` | `4` |
| `In UAT` | `4` |
| `Ready to Release` | `4` |

### `quality` sub-fields

| Key | Default | Meaning |
|-----|---------|---------|
| `coverage_threshold` | `0.8` | Minimum test-coverage fraction required to pass the gate. |
| `self_fix_attempts` | `2` | Bounded number of automatic fix attempts before a work item is reported blocked. |
| `mandatory_gates` | `["lint","typecheck","unit","build"]` | Gates that must pass for every change. |
| `ui_e2e` | `ui-or-critical-path` | When UI / end-to-end tests run. Allowed: `off`, `ui-or-critical-path`, `always`. |
| `tdd` | `encouraged` | Test-first (red-green) discipline at the unit layer. Allowed: `off`, `encouraged`, `required`. |
| `lint` | `{ strict: false, autofix: true }` | Linting policy: `strict` toggles fail-on-warning; `autofix` toggles auto-applying safe fixes. Complementary to the `lint` entry in `mandatory_gates` (that controls gate presence; this controls strictness). At the gate, `autofix:true` runs the linter's safe autofix inside the bounded `self_fix_attempts` loop (lint is agent-fixable), and when no linter is configured the lint step records `UNKNOWN - verify` non-blocking — never a faked pass. |
| `test_integrity` | `warn` | Policy for unjustified skipped/disabled tests. Allowed: `warn`, `block` — **never `off`** (TINT-03 trace-integrity safety carve-out; the gate must never silently accept a hollowed-out test suite). The gate's test-integrity step is **human-only** and checks `target`'s copy of the human-owned `.grugops/test-skips.md` registry (Workflow 05 step 3): the agent may not self-author a justification, so an unjustified or expired skip short-circuits to `BLOCKED_NEEDS_FIX` (it does not spend a self-fix attempt). |
| `gate_enforcement` | `blocking` | Whether a failing quality gate blocks or only advises. Allowed: `advisory`, `blocking`. `advisory` composes with `test_integrity: block`: it downgrades the pipeline ACTION uniformly while the finding is **still emitted loudly** in clear voice — the trace stays intact, never silent (D-10). Advisory mode never lands a change whose gate did not pass (Workflow 05 step 8). |

### `nfr` sub-fields

| Key | Default | Meaning |
|-----|---------|---------|
| `a11y_target` | `WCAG-2.2-AA` | Accessibility conformance target. |
| `perf_p95_ms` | `300` | 95th-percentile latency budget in milliseconds. |
| `availability` | `99.9%` | Availability target. |

### `security` sub-fields

| Key | Default | Meaning |
|-----|---------|---------|
| `asvs_level` | `L1` | OWASP ASVS verification level the security audit targets. Allowed: `L1`, `L2`, `L3`. `L1` = baseline; higher levels add depth for sensitive or regulated systems. |
| `block_on` | `high` | Lowest severity that blocks the gate on a security finding. Allowed: `none`, `low`, `medium`, `high`. `high` = only high-severity findings block; lower values are stricter (more findings block). |

### `context` sub-fields

| Key | Default | Meaning |
|-----|---------|---------|
| `compaction` | `aggressive` | How verbose the trajectory bodies promoted into the shared verified context are, and how much of the raw local trajectory reaches the read-by-default (shared) tier. Allowed: `aggressive`, `balanced`, `retain-raw`. This is a **body-verbosity / how-much-raw-reaches-shared knob only** — it is **never** the carve-out: the durable note set (`finding` / `decision` / `failed-attempt` / `artifact-ref`) and the load-bearing provenance fields (`verified_by` / `supersedes` / `by` / `at`, plus every raw `failed-attempt` id) survive identically at every value and cannot be dialled away (un-dialable, D-05). |
| `human_admission` | `off` | Whether a **named human** must dispose high-severity verified notes before they are admitted into the shared verified context (GOV-01). Allowed: `off`, `high-severity`, `all`. `off` = routine verified notes admit without a human stop (the lean default). `high-severity` = entries an authoring role flags high-severity — security, architecture, and release decisions — require a named human disposition before admission; routine notes still admit automatically. `all` = every verified note awaits a named human disposition before admission. The named human's disposition is what is recorded; the dial only widens *which* entries require that stop. |
| `audit_retention` | `git` | Durability of the admission/disposition **record** — the governance audit trail (GOV-02, D-08). Allowed: `git`, `retained`. `git` = the audit stays implicit in git history (the lean default); the commit log is the record. `retained` = grugops keeps a durable, append-only governance audit ledger under the repo's `.grugops/audit/` directory that an auditor can read end-to-end, independent of git archaeology. This governs record durability only; it does **not** change which entries are admitted or how verbose a note body is. |

### `queue` sub-fields

The `queue` object tunes parallel execution: how many agents may run at once, how many tasks a single delegation may claim, and when a stuck claim is reclaimed. The lean defaults `3 / 2 / 30` are deliberately conservative and dogfood-tunable — turn them up as the factory proves out wider concurrency on real work.

| Key | Default | Meaning |
|-----|---------|---------|
| `wip_limit` | `3` | Maximum concurrent agent **width** the coordinator may run — the cap on how many task agents execute in parallel at one time (CLAIM-03). The Orchestrator never spawns beyond this number; on a host CLI that cannot spawn sub-agents it drains the queue sequentially at concurrency 1. `node tools/grugops/claim.js free` prints this limit minus the `claimed/` count read from disk. |
| `claim_cap` | `2` | Retired: no code reads this key, and its value has no effect. The Orchestrator claims at dispatch, one task per agent it starts (Workflow 17), so a delegation holds one task whatever the value is. The key stays in the seed config so an existing file stays valid. |
| `stale_ttl_minutes` | `30` | Wall-clock TTL, in minutes, for a claim from this machine whose process is gone. The session-start sweep (`node tools/grugops/claim.js sweep`) reads each claim's origin first, and reclaims such a claim once its `claim.md` `at` timestamp is older than the TTL. A claim from another machine, from a process still running, or with no recorded origin is never reclaimed, at any age: the sweep prints it for a named human, who can release it with `node tools/grugops/claim.js release <task-id>`. The sweep runs only at session start, including the fresh-session fallback; inside a live session a long claim is reported, not reclaimed. Generous on purpose — it must exceed a real agent turn. |

**`queue.wip_limit` (width) is independent from `wip_limits` (per-column flow).** They are two different limits that the Orchestrator respects at the same time, and the near-identical names are deliberate but must not be conflated:

- `wip_limit` (singular, inside `queue`) caps how many **agents run concurrently** — the parallel-execution width across the whole factory.
- `wip_limits` (plural, top-level) caps how many **work items may sit in each board column** — the flow limit per Kanban column (e.g. `In Development` ≤ 3).

A queue `wip_limit` of 3 and a board `In Development` `wip_limits` of 3 are unrelated coincidences of value; changing one never changes the other. (Same naming-collision care Phase 20 applied to the `claim` note-kind versus the queue CLAIM — the Orchestrator honors both, never one as the other.)

**`context.audit_retention` (governance-record durability) is distinct from `context.compaction` (note-body verbosity).** They are two independent context dials that govern different things and must not be conflated:

- `audit_retention` governs the **durability of the governance audit record** — whether the admission/disposition trail is left implicit in git history (`git`) or written to a durable append-only ledger an auditor can read end-to-end (`retained`).
- `compaction` governs the **verbosity of the note bodies** promoted into the shared verified context — how much of the raw local trajectory reaches the shared tier (`aggressive` / `balanced` / `retain-raw`).

`audit_retention: retained` is **not** a duplicate of `compaction: retain-raw`: the former keeps the *governance record* durable (who admitted/disposed what, and when), while the latter keeps the *note bodies* verbose. Turning either dial never changes the other, and the un-dialable carve-out behind `compaction` (the durable note set + load-bearing provenance fields, D-05) is untouched by `audit_retention`.

### bounded_run sub-fields

The `bounded_run` object sets the limits `node tools/grugops/run-bounded.js` applies to one command. Every key is optional, and its value is a positive whole number. The shipped configuration file carries no `bounded_run` key, so absence is the default: the built-in numbers below. A missing key is never an error.

| Key | Default | Meaning |
|-----|---------|---------|
| `time_default_seconds` | `600` | The wall-clock limit, in seconds, for a run that passes no `--time`. At the limit run-bounded stops the command with its process tree and exits 124; some processes can outlive that stop, such as the command of a nested run-bounded on Linux or macOS. At most 2147483 (about 24.8 days). |
| `time_ceiling_seconds` | `3600` | The largest `--time` an agent may ask for. run-bounded refuses a larger value with exit 125 and names this key. A longer run is for a named human to start, not an agent. At most 2147483 (about 24.8 days). |
| `memory_default_percent` | `25` | The memory cap, as a percent of total RAM, for a run that passes no `--memory`. At most 100. |
| `memory_ceiling_percent` | `50` | The largest `--memory` an agent may ask for, as a percent of total RAM. run-bounded refuses a larger value with exit 125 and names this key. A larger run is for a named human to start. At most 100. |

An agent may ask for less than a default, or more, up to its ceiling. The structure validator refuses a default above its ceiling, a value that is not a positive whole number, a percent above 100, a time above 2147483 and an unknown key, each by `bounded_run.<key>`. If such a file reaches run-bounded anyway, it never raises a ceiling. A default above its ceiling is lowered to it, and an unusable default falls back to the built-in number, each with a note. run-bounded refuses to run, with exit 125, when the file is not valid JSON, when it or `bounded_run` is not an object, or when a ceiling is unusable.

The memory cap is enforced only where a systemd user scope exists (Linux with a user systemd). There the command runs in its own scope with `MemoryMax` set to the cap; past the cap the kernel ends the command inside that scope and run-bounded exits 123. Elsewhere (macOS, Windows, Linux without a user systemd) run-bounded keeps the time limit, prints `memory: not enforced` and still runs the command. Its first line always names the limits that apply.

The structure validator checks this shape through `scripts/bounded-run-model.ts`, the one module that defines the `bounded_run` grammar; run-bounded.js carries a generated copy of the same module.

### `models` sub-fields

The `models` object assigns one model alias to each generated Claude Code sub-agent adapter. The whole block is absent in the lean default, and an absent block resolves every role to `inherit`, except the three engineer level adapters described under **Engineer levels** below.

**Engineer levels.** `agent-factory/roles/software-engineer.md` declares `levels: junior mid senior`, so on Claude Code it generates three adapters and no base adapter: `grugops-software-engineer-junior`, `grugops-software-engineer-mid` and `grugops-software-engineer-senior`. At zero config they pin their model and effort from the level table in `scripts/model-tiers.ts`, where each row carries a written rationale: junior `haiku` at effort `xhigh`, mid `sonnet` at effort `high`, senior `opus` at effort `medium`. These efforts differ from what the effort preset `tiered` gives the same models (`high` for `opus`, `medium` otherwise), on purpose: the human decided the level efforts on 2026-10-30, and no preset changes a level. Every other adapter stays `inherit`. A `preset`, `none` or `tiered`, never changes a level: only a `roles` entry does. `models.preset: "none"` therefore keeps meaning "no tiered preset for the other roles", and an explicit `none` gives the same adapters as an absent block.

| Key | Default | Meaning |
|-----|---------|---------|
| `preset` | `none` | The base assignment applied to every role except the engineer levels, which no preset changes. Closed preset allowed set: `none`, `tiered`. `none` gives every role `inherit` — the lean default, and the same answer an absent block gives. `tiered` gives each role the alias recorded for it in the tier table in `scripts/model-tiers.ts`, where every row carries a written rationale beside it. A third preset name is a source change with its rationale table, never a value a configuration file can invent. |
| `roles` | absent | A **sparse** override map, never a full map. A key is a role filename stem (for example `architect-design`), a level adapter stem (`software-engineer-junior`, `software-engineer-mid`, `software-engineer-senior`) or a lens adapter stem (`consultant-<lens>`, for example `consultant-risk`). The key `software-engineer` applies to all three levels, and a level key wins over it for its own level. `consultant` sets only the base adapter (routing and synthesis); each lens is set by its own `consultant-<lens>` key and never inherits `consultant`. Closed alias allowed set: `inherit`, `opus`, `sonnet`, `haiku`. A stem the map does not name keeps the preset's answer, or its level pin. |

**Precedence.** A `roles` override wins over `preset` for the role it names; `preset` answers for every other role.

**Refusals.** Four inputs are refused by name, each quoting the legal set back to you: a key inside the `models` block that is not `preset`, `roles`, `effort` or `hosts`, a `preset` outside the two legal names, a `roles` key that is neither a role filename stem in this kit nor a level adapter stem (`software-engineer-junior`, `software-engineer-mid`, `software-engineer-senior`) nor a lens adapter stem (`consultant-<lens>`, for example `consultant-risk`), and an alias outside the four legal values. Membership is exact string equality throughout, so a case-varied key such as `Preset` is refused as an unknown key rather than read as `preset`, and a full model id is refused as an alias. Every offending key is named in one message rather than one per run. The unknown-key refusal is decided before any legal key beside it is read, so a block that pairs a valid `preset` with a misspelled `roles` is refused instead of applying the preset and dropping the overrides. A refusal writes nothing — the adapter generator exits naming the offending value and emits no adapter — and it never falls back to a pinned tier. A `models` block that is present but degenerate (`null`, an array, a string, a number) is refused rather than read as absent, because a user who wrote it meant something by it.

**What is closed, and what is not.** Six key sets are closed: the `models` block's own keys (`preset`, `roles`, `effort`, `hosts`), the `models.roles` keys, the `models.effort` block's own keys (`preset`, `roles`), the `models.effort.roles` keys, the `models.hosts` host keys and the alias keys of each `models.hosts` host map. The two `roles` maps are closed to the role filename stems, level adapter stems and lens adapter stems this kit derives. The configuration file's **top-level** key set is deliberately open — the same file carries `governance`, `quality`, `queue`, `context` and the other dials documented above, each read by a different consumer — so a near-miss key written at file level rather than inside `models` is not refused. Writing `"model"` instead of `"models"` therefore gives you the zero-config answer, every role `inherit`, with no message; from the outside that is indistinguishable from having configured nothing. Closing the file's top level would require a registry of every reader of this file, which does not exist, so this limitation is stated here rather than left for you to discover. Check the spelling of the `models` key itself; everything inside it is checked for you.

**Host-CLI scope.** The model dial reaches Claude Code directly and every other host only through `models.hosts` (see the `models.hosts` sub-fields below); the effort dial reaches Claude Code only. The single authority for that statement is `agent-factory/packaging/subagent.frontmatter.md`, section "Host-CLI scope of the model and effort dials" — read the scope there. This reference deliberately does not restate it, so the two documents cannot come to say different things about the same capability.

**Where the block is read from, and which file wins.** The resolver looks in exactly two places, in this order: `.grugops/factory.config.json` first, then `agent-factory/config/factory.config.json`. **The first of those two files that EXISTS wins WHOLE** — it is read for the `models` block and the other file is never opened, whether or not the winning file actually carries a `models` key. The consequence is worth stating plainly, because it is the shape you are most likely to meet: a `.grugops/factory.config.json` that exists but contains no `models` key **shadows** a `models` block written into `agent-factory/config/factory.config.json`, and you get the zero-config answer — every role `inherit` — with no message. The seed grugops installs is exactly such a file, so this is the standard installed shape rather than an edge case. Write your `models` block into `.grugops/factory.config.json` and it will be read; write it into the in-kit file while a `.grugops/factory.config.json` exists and it will not. This whole-file precedence is deliberate and matches the `governance` dial's reader, which uses the same two locations in the same order. In an installed repository, only the first of those two locations exists to the render at all: installing a repository renders its adapters from a mirror that never receives the in-kit file named second above, so **for an installed repository `.grugops/factory.config.json` is the only file consulted**, and a `models` block written into that repository's in-kit file is not read. The two-location description above is accurate for the resolver itself and for a grugops checkout, and it is kept for that reason; the bound it was missing is the audience. If you are configuring an installed repository — the shape this section calls the standard installed shape — there is one location to write to, not two.

**How an edit reaches an installed repository.** The model dial is resolved when adapters are generated, and installing a repository generates that repository's adapters from that repository's own configuration — so a `models` block written into an installed repository does change the adapters that repository's session loads. It changes them at install time, and only then. A block you edit after installing is delivered by running the install again from the grugops checkout against that repository, `node install/install.js --target <repo>`; the installer's `--update` mode refreshes the shared kit alone and writes no adapter into any repository, so it is not the way an edit is delivered. Between your edit and that re-run the repository keeps the adapters the previous run wrote, and `node install/install.js --check --target <repo>` names every adapter your edit has not reached yet. A block the resolver refuses leaves the repository's adapters exactly as they were and the run says so, rather than quietly installing the default answer.

### `models.effort` sub-fields

The `models.effort` object assigns one reasoning-effort level to each generated Claude Code sub-agent adapter. It sits inside the `models` block beside `preset` and `roles`, and it is absent in the lean default.

| Key | Default | Meaning |
|-----|---------|---------|
| `preset` | `none` | The base effort applied to every role except the engineer levels, which keep their pinned effort under either preset. Closed set — allowed effort presets: `none`, `tiered`. `none` gives every role `inherit`, the same answer an absent block gives. `tiered` gives `high` to the roles the tier table in `scripts/model-tiers.ts` assigns `opus` and `medium` to every other role. The split is derived from that table rather than listed a second time, and each row there carries a written rationale for its effort level, stated on quality grounds. |
| `roles` | absent | A **sparse** override map, never a full map, keyed the same way as `models.roles`: a role filename stem, a level adapter stem or a lens adapter stem (`consultant-<lens>`), where `software-engineer` applies to all three levels and a level key wins over it, and `consultant` sets only the base adapter. Closed set — allowed effort levels: `inherit`, `low`, `medium`, `high`, `xhigh`, `max`. A stem the map does not name keeps the effort preset's answer, or its level pin. |

**Precedence.** A `models.effort.roles` entry wins over `models.effort.preset` for the role it names; the effort preset answers for every other role. This is the same tie-break the model alias uses.

**Independent of the model preset.** The model preset `tiered` changes no role's effort. Effort is chosen only through `models.effort`, so a repository already on `"preset": "tiered"` keeps the adapters it had until it writes a `models.effort` block.

**Absent means inherit, except the levels.** An absent `models.effort` block, or an absent `models` block, resolves every role's effort to `inherit`, except the three engineer level adapters, which keep their pinned effort (`xhigh`, `high` and `medium` for junior, mid and senior). An `inherit` effort writes no `effort:` line into the adapter, because the documented default for a sub-agent is to inherit the session's effort level. In a zero-config repository the three level adapters are therefore the only adapters with an `effort:` line.

**Refusals.** The `models.effort` block is refused by the same rules as the `models` block above, and each refusal names the offending value and quotes the legal set back to you: a key inside `models.effort` that is not `preset` or `roles`, an effort preset outside the two legal names, a `roles` key that is neither a role filename stem in this kit nor a level adapter stem nor a lens adapter stem, and an effort level outside the six legal values. Membership is exact string equality, so a case-varied key such as `Preset` is refused as an unknown key rather than read as `preset`. The unknown-key refusal is decided before any legal key beside it is read. A `models.effort` value that is present but degenerate (`null`, an array, a string, a number) is refused rather than read as absent. A refusal writes nothing: the adapter generator exits naming the offending value and emits no adapter.

**Where the block is read from.** The same two locations, in the same order and with the same whole-file rule, as the `models` block above, read by the same resolver. An effort block written into a file that another file shadows is not read.

**What Claude Code does with the field.** The generator writes the configured level into the adapter's `effort:` line exactly as configured. Claude Code's sub-agent frontmatter reference describes that field as "Effort level when this subagent is active. Overrides the session effort level. Default: inherits from session. Options: `low`, `medium`, `high`, `xhigh`, `max`; available levels depend on the model" (`code.claude.com/docs/en/sub-agents`, fetched 2026-10-06). What follows from it, each point with its source:

- **A level the model lacks.** "If you set a level the active model does not support, Claude Code falls back to the highest supported level at or below the one you set" (`code.claude.com/docs/en/model-config`, section "Adjust effort level", fetched 2026-10-06). grugops keeps no table of which model supports which level and refuses no pairing, so a role given the `haiku` alias and the `max` level is written as configured.
- **What overrides or caps it.** A `CLAUDE_CODE_EFFORT_LEVEL` environment variable overrides the adapter's level: frontmatter effort overrides the session level "but not the environment variable" (`code.claude.com/docs/en/model-config`). A `maxEffortLevel` setting caps the level on every provider (Claude Code changelog entry 2.1.267, `github.com/anthropics/claude-code`, `CHANGELOG.md`).
- **Older Claude Code.** Claude Code before 2.1.267 ignored the `effort:` line on Opus 4.7, Opus 4.8 and Fable 5, the models whose default effort was still pinned (changelog entry 2.1.267).
- **Extended thinking.** Extended thinking cannot be set per sub-agent; a sub-agent inherits the main conversation's thinking configuration (`code.claude.com/docs/en/sub-agents`).

**The junior level and its Claude Code floor (decision D-2).** D-2 amends the rule that no role is assigned `haiku`, for the engineer's junior level only. The junior adapter is `haiku` at effort `xhigh` (the effort D-2 named was amended on 2026-10-30), and it takes only tasks whose plan already fixes what to write: never security, migration, concurrency or test-integrity work. `code.claude.com/docs/en/model-config` (read 2026-10-29) states that Haiku 5.5 needs Claude Code v2.1.293 or later; on the Anthropic API the `haiku` alias resolves to Haiku 5.5. grugops documents this floor and does not check the installed Claude Code version. On the Anthropic API the `sonnet` alias resolves to Sonnet 5.5, and the same page's section "Adjust effort level" (read 2026-10-30) lists Haiku 5.5 and Sonnet 5.5 among the models that accept `low`, `medium`, `high`, `xhigh` and `max`, so the junior adapter's `xhigh` and the mid adapter's `high` are levels those models accept. The same page states that on Claude Platform on AWS, Amazon Bedrock, Google Cloud's Agent Platform and Microsoft Foundry the `haiku` alias resolves to Haiku 4.5, which is not in its list of models that support an effort level. What Claude Code does with the junior adapter's `effort: xhigh` line on Haiku 4.5 is `UNKNOWN - verify`. On those providers the page also maps `sonnet` to Sonnet 4.6 or Sonnet 4.5, and Sonnet 4.5 is not in that list either, so the mid adapter's `effort: high` line on Sonnet 4.5 is `UNKNOWN - verify` too.

**The level adapters on the other hosts.** The level adapters exist in every host's role sub-agent set, not on Claude Code alone. Off Claude Code a level adapter's model comes only from `models.hosts` (see `models.hosts` sub-fields below): with no map for that host it inherits the session's model, and the level is then scope guidance, read from the ticket's `## Tech Lead plan` section. No effort is written off Claude Code. Where the role switch runs instead, there is one software engineer role, and it keeps to the level's scope. grugops gives no model advice for those hosts.

**What can flatten the levels at run time.** The pins are adapter frontmatter, and in Claude Code the following run-time settings take precedence over it (`code.claude.com/docs/en/sub-agents`, read 2026-10-29). No grugops gate sees any of them, and grugops does not enforce the level:

- **A `model` or `effort` parameter on the spawn call.** Claude Code checks a per-invocation `model` parameter before the adapter's `model` field, and a per-invocation `effort` parameter overrides the adapter's `effort` field (the effort parameter needs Claude Code v2.1.292 or later). The `CLAUDE_CODE_EFFORT_LEVEL` environment variable takes precedence over both effort values.
- **`CLAUDE_CODE_SUBAGENT_MODEL`.** Set alone, the variable is a default that an adapter's `model` field outranks. Set together with `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` (Claude Code v2.1.257 or later), it runs every sub-agent on that one model and Claude Code ignores the adapter's `model` field. Before v2.1.251 the variable alone overrode the adapter's `model` field.
- **An `availableModels` restriction.** Claude Code checks the adapter's value against the organization's `availableModels` allowlist. For a blocked family alias it runs the sub-agent on the newest version of that family the allowlist permits, and otherwise on the inherited model.
- **An installed mod's `agent.spawn` hook.** "If an installed mod sets a model in its `agent.spawn` hook, Claude Code uses that model in place of the per-invocation parameter" (`code.claude.com/docs/en/sub-agents`, read 2026-10-30). Such a hook can therefore run every level on one model.

To see which model and effort a running sub-agent got, run `/tasks` in Claude Code (v2.1.242 or later); its row names the model and the effort level set for that sub-agent.

**`UNKNOWN - verify` — the standalone version floor.** Claude Code changelog entry 2.1.78 added `effort` frontmatter for plugin-shipped agents. No entry introducing it for standalone `.claude/agents/` files, which is what grugops installs, was found, so the minimum Claude Code version that reads the field there is not established.

**How an effort edit reaches an installed repository.** The same way a `models` edit does, as described above: run `node install/install.js --target <repo>` again from the grugops checkout. Until then the repository keeps the adapters the previous run wrote, and `node install/install.js --check --target <repo>` names every adapter the edit has not reached.

### `models.hosts` sub-fields

The `models.hosts` object maps the model aliases the `models` dial resolves to model strings you choose, one map per host other than Claude Code. It sits inside the `models` block beside `preset`, `roles` and `effort`, and it is absent in the lean default. grugops ships no other vendor's model name: every string in this map is yours.

| Key | Default | Meaning |
|-----|---------|---------|
| `models.hosts.<host>` | absent | The map for one host. Closed set — allowed hosts: `codex`, `antigravity`, `opencode`, `copilot`, `pi`. `claude` is refused, because Claude Code's model dial is `models.preset` and `models.roles`. |
| `models.hosts.<host>.<alias>` | absent | The model string written into that host's role sub-agent adapters whose resolved alias is `<alias>`. Closed set — allowed aliases: `opus`, `sonnet`, `haiku`. `inherit` is refused, because an alias that is not mapped already writes no model line. The value is 1 to 100 characters, each a letter, a digit or one of `.` `_` `/` `:` `#` `@` `-`, so it holds no space, quote, backslash or line break. On `antigravity` the value must be `inherit`, `flash` or `pro`. On every host except `codex` an `@` followed by another character is refused, because those hosts' sub-agent files are markdown and OpenCode reads it as a file inclusion. |

**Absent means no model line.** An absent `models.hosts`, an absent map for a host, an alias the map does not carry and an `inherit` alias all write no model line, so the adapter runs on the session's model on that host. The per-role, per-level and per-lens tiers of the `models` dial reach a host only for the aliases you map there.

**No effort field off Claude Code.** `models.hosts` maps model strings only. No reasoning-effort or thinking field is written on any host other than Claude Code in this release, whatever `models.effort` says.

**Example.** `"models": {"preset": "tiered", "hosts": {"opencode": {"opus": "<provider>/<model>"}}}` gives every OpenCode role sub-agent adapter whose alias is `opus` the model `<provider>/<model>`, and every other OpenCode adapter no model line. `<provider>/<model>` is a placeholder for a model string your OpenCode setup accepts; written as it is, it is refused, because `<` and `>` are outside the value alphabet.

**Refusals.** The structure validator checks this map through `scripts/host-subagents.ts`, the one module that defines its grammar, and names each offending key or value with the allowed set quoted back: a `models.hosts` value that is not an object, a host key outside the allowed set, a host map that is not an object, an alias key outside the allowed set, a value that is not a string over the alphabet above, an Antigravity value other than its three, and an `@` followed by a character on a host whose files are markdown. Every finding is reported in one run.

**Where the map is read from.** The same two locations, in the same order and with the same whole-file rule, as the `models` block above.

### `checkpoints` sub-fields

The `checkpoints` object is the per-checkpoint disposition matrix. It replaces the retired `autonomy` scalar, which graded `diff | branch | pr` in prose and was read by no mechanism. Each key is one human stop the kit declares, and each value is one of three dispositions:

- `block` — the stop holds; the action waits for a named human.
- `notify` — the action proceeds and is recorded in a note per Workflow 16. Workflow 16 picks the note's kind: a `finding` needs a real `§14-gate#<id>` or `human:<name>` stamp, so a record the acting agent cannot stamp is an `observation`. Workflow 04 step 15 records an `observation` at `notify`.
- `off` — the action proceeds silently.

There is no fourth value. The roster is closed and lives once, in `scripts/checkpoints.ts`; the structure validator imports it rather than restating it, so an unknown checkpoint id is refused by name and a value outside the three dispositions is refused with the allowed set quoted back to you.

**Absence is the lean default, and it is never an error.** A missing `checkpoints` object, and a missing individual id inside a present object, both read as that id's documented default below. A zero-config repository therefore gets the un-lowered posture without writing anything, which is the whole zero-config contract. Only a value you actually wrote can be refused.

| Checkpoint | Tier | Default | The stop it names |
|------------|------|---------|-------------------|
| `protected_branch_merge` | floor | `block` | An agent merging a branch the chosen `delivery` leaves protected. The `delivery.target` branch is not protected for the landing merge under `delivery.flow: local-main`, nor for the ticket's pull request under `delivery.flow: pr` with `delivery.merger: agent`, nor for either landing under `delivery.model: integration-branch`; every other protected branch is, and `delivery.pr_base` stays protected under every setting. Lowering this cell drops only the speed bump and the record, and never permits a merge or a push that `delivery` does not allow. |
| `production_requires_human_confirmation` | floor | `block` | A production deploy without a named human confirming it. |
| `test_integrity` | floor | `block` | Weakened, skipped or disabled tests passing unsurfaced. **`off` is refused for this id** (TINT-03); `notify` is the matrix spelling of the legacy `warn`. |
| `commit_to_branch` | — | `off` | An agent committing to a working branch. The permissive default is deliberate: committing to a branch is what the factory does on every ticket. |
| `proceed_past_blocked_risk` | — | `block` | Cutting tickets that build on a high-risk finding the security review returned `BLOCKED`. |
| `sign_off_acceptance` | — | `block` | Signing off acceptance when the criteria are missing, ambiguous or unmet. |
| `escalate_stale_blocker` | — | `block` | Letting a ticket sit blocked past `blocked_escalation_days` without escalating it. |
| `exceed_wip_limit` | — | `block` | Pulling new work into a column whose WIP limit is already breached. |
| `decide_accessibility_exception` | — | `block` | Marking an accessibility item passed on a control the design does not meet. |
| `exhaust_self_fix_budget` | — | `block` | Continuing after the bounded `self_fix_attempts` budget is spent and the gate still fails. |
| `override_finding_severity` | — | `block` | Overriding a security finding's severity without a stated reason and a named owner. |
| `escalate_unadjudicable_result` | — | `block` | A result only a named human can settle: self-stamping a high-stakes result no gate can adjudicate, or a blocked ticket the roles still dispute after three rounds on one cause, or before a fourth hand-off on one ticket, or whose fix changes a requirement or a rule fundamentally, or whose scores call for a raise past the spent escalation. See *What `escalate_unadjudicable_result` gates* below. |
| `accept_human_only_failure` | — | `block` | Spending an agent fix attempt on a failure only a human can clear. |

**What `escalate_unadjudicable_result` gates.** The cell covers each point where no gate can adjudicate a result and the agents cannot settle it, so the decision belongs to a named human. Four places read it:

- Workflow 16, `## Stop conditions`: a high-stakes result no gate can adjudicate, or a disagreement the agents cannot resolve. The agent escalates to a named human (`human:<name>`) and does not stamp the result itself. This is the cell's original meaning.
- Workflow 18, `## Stop conditions`: a faithful re-binding of a note a named human already disposed is refused. The agent stops and hands the note to a human instead of downgrading it.
- Workflow 04, `## Stop conditions`: the Tech Lead's options on a blocked ticket are used up. The one escalation and the one other move are both spent, or the scores call for more than one level while the escalation is unspent. Under every value the Tech Lead then hands the ticket to the role whose job covers its cause, at most three times per cause. The cell decides only what happens after three disputed rounds, or when the fix changes a requirement or a rule fundamentally: at `block` a named human decides; at `notify` or `off` the ticket stays in `Blocked` with no move until a human answers. The same holds before a fourth hand-off on one ticket. The same holds when the scores call for a raise past the spent escalation. Under every value it is never retried in a loop.
- Workflow 04 step 15, the Tech Lead's hand-off and human stop. A round is a `Disputed:` note about the same cause: a receiving role disputes a hand-off, or the Tech Lead records that the ticket blocked again for the cause a `Resolved:` fix addressed. A block with a new cause counts no round. Two notes share a cause when they carry the same `Cause-id:` line, the id of the `failed-attempt` note that first raised it. Workflow 04 step 17 says when a change is fundamental. A role only proposes such a change and leaves it unmade until a named human approves, and the Tech Lead checks every `Resolved:` note against that definition. Only the Orchestrator asks the human, once. Under every value, once a human answers at the human stop, the Orchestrator records the answer in a `decision` note and queues the Tech Lead. The used-up stop above follows the same value:
  - `block`, the default: the Tech Lead stops for a named human after three disputed rounds, or when the fix changes a requirement or a rule fundamentally. It stops the same way when the scores call for a raise past the spent escalation. It records no move until the human answers, and the level or move the human names stands, even past the move limits and the three rounds. It stops the same way before a fourth hand-off on one ticket. The Orchestrator asks the human to approve or reject a `Fundamental:` proposal. On approval the Tech Lead hands the ticket back to the proposing role to make the change. On rejection the Tech Lead applies the move the human names, or else hands the ticket back to fix it within the current requirement and rules. Neither hand-back counts toward a limit.
  - `notify`: the hand-offs run the same way. At the human stop the Tech Lead makes no move: the ticket stays in `Blocked`, an `observation` per Workflow 16 names the last hand-off note, and Workflow 09 raises it for a human when its sweep finds it blocked past `blocked_escalation_days`. Once a human answers, the Tech Lead proceeds as at `block`, from the move record through Workflow 04 step 16.
  - `off`: the same as `notify`, with no `observation`.

If `checkpoints.escalate_stale_blocker` is lowered too, nothing raises a parked ticket: it waits in `Blocked` until a human reads the board. Lowering the cell does not license an agent to write a `human:<name>` stamp for itself: Workflow 16 records a result that has no real stamp as a `claim` or an `observation`. Nor does lowering it license an agent to make a fundamental change to a requirement or a rule. Workflows 16 and 18 define no per-value behaviour beyond the three general meanings above.

**Which members are floor-tier is not decided here.** The canonical floor list is `SAFETY_FLOORS` in `scripts/audit-model.ts`: the three claim floors that the project's public safety sentences rest on. The `Tier` column above reports that list rather than declaring it, and a test compares the column to it. A member added to the floor list later becomes floor-tier without this table being the thing that says so.

**Where each cell is enforced.** As of Phase 33.1, no hook reads a checkpoint cell (33.1 D-26). grugops retired its Bash command guard in that phase (D-17), and the two-key rule for lowering a floor-tier stop, its session environment variables and the run banner were retired with it. Each cell now sits in one of three tiers:

- `protected_branch_merge` and `production_requires_human_confirmation` — **the hard floor is the git host.** Branch protection or rulesets on protected branches, and a deployment environment for production, each meeting every item of the git-host setup checklist in `install/README.md` §5. The production environment is the hard floor for a deploy only when every production deploy runs as a job that references it and the deploy credentials live solely in it: a stored deploy secret lives only in its secrets, and an OIDC trust policy for the deploy accepts only tokens whose subject names this repository and that environment. A secret held anywhere else (a repository or organization secret, a CI variable, a runner, a developer machine), or a trust policy that also accepts a branch, the whole repository, or a wildcard over repositories or owners, can deploy without its reviewer. So can a deploy that no such job runs, such as a hosting platform's own Git integration or a pull-based GitOps controller. grugops never configures the host; `tools/grugops/host-protection.js` reports, read-only, whether each protected branch is `protected`, `unprotected` or `UNKNOWN - verify`, and its production line reads `UNKNOWN - verify` by design (33.1 D-31); the gate and release workflows run it. The cell decides one thing: whether the installer writes Claude Code `permissions.ask` rules into `.claude/settings.json` for `git push`, `gh pr merge` and the deploy and publish tools. At `block` it writes them. The two merge rules also follow `delivery.merger` and `delivery.push_main` (47.1 D-13): `delivery.merger: agent` drops the `gh pr merge` rules and `delivery.push_main: true` drops the `git push` rules. `delivery.model: integration-branch` keeps the `gh pr merge` rules and has rules for force pushes and for pushes that name `delivery.pr_base` in place of the `git push` rules. The deploy and publish rules never change; see `install/README.md` §5(b). **Those rules are a speed bump, not the guarantee.** They match the usual spellings of a command, and a wrapped or indirect spelling can pass them.
- `test_integrity` — **prose tier.** The roles read the cell and stop where it says. No mechanism refuses the action. Lowering the cell is a configuration decision, and git history records who made it.
- Every non-floor cell — prose tier, the same as `test_integrity`.

Be precise about what this means. Lowering any cell, floor-tier or not, now takes only the configuration edit, so an agent that can write the configuration can lower a prose-tier stop. The merge and deploy stops still meet the git host, which no configuration value can lower.

**On host tools without hook enforcement, a non-blocking disposition is advisory.** On every host CLI other than Claude Code — Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi — grugops installs no equivalent pre-tool hook and generates no approval configuration (see the install guide for each tool's own approval controls), so the whole matrix is a procedural instruction the roles follow. On Claude Code the same holds for every cell except the two the ask rules translate. The `block` dispositions still describe where the factory stops; what differs is that nothing outside the prompt makes it stop. Configure with that in mind.

#### Translating a retired `autonomy` value

If a repository still carries `autonomy`, the structure validator refuses the configuration and names the replacement. The translation is mechanical — the old grade split into two stops, "may the agent commit to a branch" and "may it open a pull request" — so there is one fixed answer per old value rather than an interpretation:

| Old `autonomy` value | `checkpoints.commit_to_branch` |
|----------------------|--------------------------------|
| `diff` | `block` |
| `branch` | `off` |
| `pr` | `off` |

The old grades' second half (may the agent open a pull request) has no checkpoint now; the default `delivery.merger: human` keeps the stop at the pull request (see *delivery sub-fields* below).

Delete the `autonomy` key and write the cell its row names. Choose deliberately rather than by inheritance.

The installer never performs this edit for you. When it meets a configuration carrying the retired key it names the key, points at this table and leaves the file untouched — a tool that rewrites your declared intent without asking is the opposite of this project's posture.

### `upstream` sub-fields

The `upstream` object declares design sources that live in other repositories, such as a design package this repository builds from. grugops reads a declared source only through `node tools/grugops/upstream.js`, which asks git for objects at the pinned commit and never reads the source's working tree. `upstream` takes `sources` and, optionally, `escalation_days`; any other key is refused by name.

`upstream.sources` is a non-empty array. Each source has exactly the six keys below, and all six are required. Any other key on a source is refused by name, with the allowed set quoted back.

| Key | Form | Meaning |
|-----|------|---------|
| `id` | lowercase letters, digits and hyphens, starting with a letter, at most 32 characters; unique across `sources` | The source's name. It is the `<source>` part of an `upstream:<source>:<ID>@<commit>` ref. |
| `path` | relative path with `/` separators | Where the source repository sits on disk, resolved against the repository root (the directory that holds `.grugops/`), never against `.grugops/` itself. It must point outside this repository and must not contain it. An absolute path, a drive letter, a leading `~` and a backslash are each refused. There is no machine-local override. |
| `commit` | full-length lowercase hex object id, 40 or 64 characters | The pinned commit of the source repository. |
| `entry` | relative path inside the source repository | The entry manifest that lists the source's upstream IDs. `/`-separated segments of 1 to 128 ASCII letters, digits, `.`, `_` or `-`, each starting with a letter, a digit or `_`, at most 512 characters in all. The manifest's own `Path` cells use the same form. |
| `entry_blob` | full-length lowercase hex object id, the same length as `commit` | The git blob id of `entry` at the pinned commit. `commit` and `entry_blob` both use the source repository's object format: 40 characters for SHA-1, 64 for SHA-256. |
| `owns` | object with exactly the keys `areas` and `prefixes` | What the source decides. `owns.areas` is a non-empty subset of `product`, `ux`, `visual`, `audio`, `architecture` and `content`, and each area belongs to one source. `owns.prefixes` is a non-empty list of upstream ID prefixes such as `DEC`, each a capital letter followed by up to 15 capital letters or digits, and each prefix belongs to one source. |

The structure validator checks this shape through the same module the runnable uses, so the two cannot disagree. A path that lands inside the repository, or on a directory that contains it, is refused because a host would then load the source's `CLAUDE.md` or `AGENTS.md` as if it were this repository's own.

`upstream.escalation_days` is the second key of the `upstream` object, beside `sources`:

| Key | Form | Default | Meaning |
|-----|------|---------|---------|
| `escalation_days` | integer, at least 1 | `10` | Days an `open` or `carried` build request may wait, counted from its last status move, before the sweep raises it on its own `upstream waits` line. It is separate from `blocked_escalation_days` (Workflow 20). |

`node tools/grugops/upstream.js check` reports each source as `match`, `drift` or `UNKNOWN - verify`.

The manifest, the refs, the reads and host access are specified in `agent-factory/contracts/upstream.md`, and the procedure for checking, reading and citing a source is Workflow 20 (`agent-factory/workflows/20-upstream-sources.md`).

Only a named human edits a pin, in a commit. The runnable never moves one, and the git history of the configuration file is the record of every pin move.

### `consult` sub-fields

The `consult` object sets how a consult runs. It takes `mode` and, optionally, `lenses`; any other key is refused by name, with the allowed set quoted back. The shipped configuration file carries no `consult` key, so absence is the default: a consult runs in `single` mode, and only when a role or a human asks for one with a `Consult:` observation (CON-02). A present `consult` object with no `mode` is also `single`.

| Key | Form | Default | Meaning |
|-----|------|---------|---------|
| `mode` | `single` or `panel` | `single` | `single` seats one consultant. `panel` runs one routing pass, then independent lenses, then one synthesis, as Workflow 19 describes (CON-06). |
| `lenses.allow` | non-empty array of fixed lenses | all four: `customer`, `finance`, `regulator`, `risk` | Restricts which fixed lenses the routing pass may pick for a panel. |
| `lenses.pin` | array of fixed lenses | empty | Fixed lenses every panel includes. Each must be in the allow set, it holds at most 3, and it never holds `risk`: the risk lens joins only when the routing pass says the question calls for it, so no configuration makes it an always-on skeptic (CON-07, S-08). |

`lenses` takes only `allow` and `pin`, and a lens is one of the four fixed lenses, named once per array. Dynamic lenses are named by the routing pass for each question and never by configuration (D-05). The panel cap of 4 lenses is a Workflow 19 rule, not a configuration key (D-06). `lenses` has no effect in `single` mode.

The structure validator checks this shape through `scripts/consult-model.ts`, the one module that defines the `consult` grammar and the lens names, and refuses an unknown sub-key or value by name with the allowed set quoted back. On a host, `install.js` and `tools/grugops/state-check.js` print the same CON-07 line for a `risk` pin: the installer as a `verify` item that ends the run INCOMPLETE (exit 3), and state-check as a `consult-risk-pin` finding. Neither edits the file. The file's top-level key set is open (see *What is closed, and what is not* above), so a misspelled top-level key such as `consul` is not refused: its effect is the absent default, `single` on request only.

### delivery sub-fields

The `delivery` object sets how finished work lands. Every key is optional; any other key is refused by name, with the allowed set quoted back. The shipped configuration file carries no `delivery` key, so absence is the default: a pull request that a human merges, after an agent code review in the gate. A present `delivery` object reads each missing key as its default below. `model` and `pr_base` have no default: when one of them is missing, it is only absent. Write `delivery` and each of its keys once; the tools read the last of two, and the structure validator does not report it.

| Key | Allowed values | Default | Meaning |
|-----|----------------|---------|---------|
| `model` | `trunk`, `github-flow`, `integration-branch` | none | The branching model, a label that is checked against the other keys. It never fills in or changes a key. |
| `flow` | `pr`, `local-main` | `pr` | `pr` lands work as a pull request. `local-main` has the agent merge the working branch into the local `target` branch. |
| `merger` | `human`, `agent` | `human` | Who merges. With `agent`, the agent merges once the gate and the review pass, where the git host allows it. Under `model: integration-branch`, a named human still merges each ticket that changes a CI file. |
| `review` | `agent`, `manual` | `agent` | `agent` is the agent code review alone. `manual` adds a named-human review stop after the agent review passes, in either flow. |
| `merge_style` | `squash`, `merge`, `ff` | `squash` | How the branch is merged: one squashed commit, a merge commit (`--no-ff`), or a fast-forward only. |
| `push_main` | `true`, `false` | `false` | Whether the agent pushes the `target` branch to the remote after a local merge. |
| `target` | a branch name | `main`, or the default branch where neither the clone nor its remote has a branch of that name | The branch work lands on. 1 to 200 characters from A-Z, a-z, 0-9, `.`, `_`, `/` and `-`; it does not start with `-` or `/`, does not end with `/`, `.` or `.lock`, holds no `..` or `//`, has no part that starts with `.` or ends with `.lock`, and is not `HEAD`. The rule is narrower than git's own, so a value can never read as a command option or a revision expression. |
| `pr_base` | a branch name | none | The branch the git host protects. No agent merges into it. Only `model: integration-branch` uses it. The name rule is the one of `target`. |

`model` names one of three branching models. Each has one shape, and the structure validator refuses any other by naming the keys that do not fit:

| Model | What must be set | What is refused | What the agent may push besides its working branches |
|-------|------------------|-----------------|------------------------------------------------------|
| `model: trunk` | `flow: local-main` and `merger: agent` | `flow: pr`, `merger: human` and any `pr_base` | The `target` branch, only with `push_main: true`. |
| `model: github-flow` | Nothing more. An absent `flow` counts as `pr`. | `flow: local-main`, `push_main: true` and any `pr_base` | Nothing. |
| `model: integration-branch` | `flow: local-main`, `merger: agent` and `pr_base`, with `target` as the integration branch | `flow: pr`, `merger: human`, `push_main: true`, no `pr_base`, a `pr_base` that is `target` in any letter case, one of the two that starts with the other one and a `/`, and a `target` or `pr_base` that is `grugops` or starts with `refs/`, `heads/`, `remotes/` or `grugops/` | The `target` branch and the batch branches, which carry landed work to `pr_base`. |

`model` is a label that is checked and never fills in a key. With no `model` the setting works as before, and it describes a model by its flow: `flow: local-main` reads as trunk and `flow: pr` as github-flow. No permission comes from that description.

Without a `target`, work lands on `main`, when this clone or its remote has a branch of that name. Otherwise it lands on the repository's own default branch. Workflow 05 step 7 finds that branch, and asks the remote each time. When no branch can be told, the agent stops and asks for `target`. A clone that has a local `main` asks nothing and uses it, also when the remote has no `main` any more. So write `target` when your work lands on another branch, such as `develop` beside a `main` for releases. With `merger: agent` and no `target`, agents merge into the branch found this way, and with `push_main: true` they push it. Under `model: integration-branch` neither the remote's `main` nor the default branch fills in for a missing `target`. The structure validator and the installer read the setting and no branch, so they report nothing here. The ask rules are the same for every `target`.

`pr_base` is the branch the git host protects, and no agent merges into it. A human merges the pull requests into it.

The setting changes only how finished work lands. Agents still work on a `grugops/<workflow>-<id>` branch, and Workflow 05 runs the gate and the agent code review before any merge.

With no `delivery` key, work lands as before: a pull request that a human merges. The one change is that the agent code review now runs in every gate.

`flow: local-main` needs `merger: agent`. With a human merger it is only a manual local merge, so the structure validator refuses that pairing and says how to fix it.

`push_main` is the separate opt-in for pushing the target branch to the remote. A local merge does not push. Under `model: integration-branch` the model is itself the permission to push the integration branch and the batch branches, and nothing else, so `push_main: true` is refused beside it.

No mode or compliance setting limits these values. `mode: enterprise` and a set `compliance_regime` accept every value above, and the setting behaves the same in every mode.

Only a named human chooses or changes `delivery`. An agent writes it only when a named human asks for the change in the session, and the change is recorded as a `decision` note stamped `human:<name>` per Workflow 16. Workflows 00 and 01 hold the steps for asking.

Workflows 04 and 05 read `delivery` from the copy committed on the `target` branch and from the working branch, and use the stricter value key by key (Workflow 05 step 7). A looser setting therefore takes effect only once a commit carrying it is on `target`. An agent never lands a working branch that loosens `delivery` or changes its `model`, `pr_base`, `target` or `merge_style` (Workflow 05 step 8).

Be precise about what this rests on. An agent that can write the configuration can change the delivery setting. The named-human rule rests on that prose rule, a `human:<name>` decision note and git history, not on a mechanism. No ask rule guards an edit of the file. This is the same prose-tier residual the checkpoint tiers describe above.

The git host stays the hard floor for every branch it protects.

The structure validator checks this shape through `install/delivery.ts`, the one module that defines the `delivery` grammar, and refuses an unknown key or value by name with the allowed set quoted back.

## Config-dial contract (lean → enterprise)

This is the escalation contract for the gate / test-first / security dials. Each row states the key, its allowed values, the **lean default** (what zero-config gives you), and the **Enterprise escalation** (the direction a regulated team turns the dial). Phase 10 documents this contract; the behaviour behind each key is wired in later milestones (BDD/TDD, UI/E2E, ASVS) — turning a dial up does not, by itself, change behaviour until that capability ships.

| Key | Allowed values | Lean default | Enterprise escalation |
|-----|----------------|--------------|------------------------|
| `bdd` | `off`, `lean`, `strict` | `lean` | `strict` — executable given-when-then specs required as the business→engineer contract. |
| `quality.tdd` | `off`, `encouraged`, `required` | `encouraged` | `required` — red-green test-first is mandatory at the unit layer. |
| `quality.lint` | `{ strict, autofix }` | `{ strict: false, autofix: true }` | `{ strict: true }` — lint warnings fail the gate. |
| `quality.ui_e2e` | `off`, `ui-or-critical-path`, `always` | `ui-or-critical-path` | `always` — UI / E2E runs on every change, not only UI or critical-path work. |
| `quality.test_integrity` | `warn`, `block` | `warn` | `block` — unjustified skipped/disabled tests block the gate. **Never `off`** (TINT-03 trace-integrity safety carve-out): trace integrity cannot be dialled away in any mode. |
| `quality.gate_enforcement` | `advisory`, `blocking` | `blocking` | `blocking` — already strict at the lean default; there is no looser-than-lean enterprise setting (`advisory` is the relaxed direction, not the escalation). |
| `security.asvs_level` | `L1`, `L2`, `L3` | `L1` | `L2`, then `L3` with named human sign-off — deeper ASVS verification for sensitive or regulated systems. |
| `security.block_on` | `none`, `low`, `medium`, `high` | `high` | `medium`, then `low` — more security findings block the gate as the bar rises. |
| `context.compaction` | `aggressive`, `balanced`, `retain-raw` | `aggressive` | `retain-raw` — full trajectory bodies admitted to the committed shared context (enterprise/audit: pay the tokens to keep the whole record durable). The body/raw verbosity knob is **all** the dial moves; the durable note set and the carve-out (the load-bearing provenance fields + every raw `failed-attempt` id) are **un-dialable at every value** (D-05) — exactly like `quality.test_integrity` has no `off`. |
| `context.human_admission` | `off`, `high-severity`, `all` | `off` | `high-severity`, then `all` — a named human must dispose ever-more entries before admission (GOV-01). This dial only ever **tightens** admission: each step up *adds* the named-human stop to more entries; it never subtracts a safety floor. The verified-context integrity floor (a note still cannot enter without passing structural validation and provenance) holds at every value — un-dialable, the same trace-integrity reason `quality.test_integrity` has no `off` (SC3 / D-12). |
| `checkpoints.<id>` | `block`, `notify`, `off` | every id at its documented default | `block` on every id — the strictest matrix. This dial only ever **tightens** when turned up. Turning an id down is a configuration decision recorded in git history; no hook reads the cell (see *Where each cell is enforced* above), and the merge and deploy stops still meet the git host. `checkpoints.test_integrity` has no `off` value in any mode (TINT-03). |
| `context.audit_retention` | `git`, `retained` | `git` | `retained` — keep a durable append-only governance audit ledger an auditor can read end-to-end (GOV-02). This dial only ever **tightens** record durability (more is kept, never less); it never removes the audit floor that already exists in git history. |
| `consult.mode` | `single`, `panel` | `single`, on request only | `panel` — a consult runs one routing pass, independent lenses and one synthesis (Workflow 19). The panel cap of 4 stays in Workflow 19 and `risk` is never pinned, so turning the dial up never seats an always-on skeptic (CON-07). |

## Zero-config defaults

grugops runs with zero configuration. When no `factory.config.json` is present, the factory runs the lean baseline:

- `mode=lean`
- `cadence=kanban`
- every `checkpoints` cell at its documented default (see the roster above)

The same holds for the gate / test-first / security / memory dials documented above: every one of the keys enumerated here — `bdd`, `quality.tdd`, `quality.lint`, `quality.ui_e2e`, `quality.test_integrity`, `quality.gate_enforcement`, `security.asvs_level`, `security.block_on`, `context.compaction`, and every cell of the `checkpoints` object — degrades to its documented lean default when the key, its enclosing object, or the whole file is absent. The enumeration is the inventory; no separate count is kept beside it, because a hand-maintained numeral drifts the moment a key is added and this sentence had already drifted once. A missing key is never an error; it is read as its lean default. So a missing `context.compaction` reads as `aggressive`, exactly the read-at-use, default-on-absent precedent the compactor relies on (D-06). (The safety floors are not one key. The canonical floor list is `SAFETY_FLOORS` in `scripts/audit-model.ts`, and the roster table in *`checkpoints` sub-fields* above marks each floor-tier member; each defaults to `block`, so none of them is lowered by an absent configuration. Two values are refused outright rather than dialled: `quality.test_integrity` has no `off` in any mode, and `checkpoints.test_integrity` refuses `off` for the same TINT-03 reason. The carve-out behind `context.compaction` is un-dialable on that same trace-integrity argument — D-05.)

A missing `consult` object means a consult runs in `single` mode, and only when a role or a human asks for one. A missing `consult` key is never an error.

A missing `delivery` object means today's posture: `flow: pr`, `merger: human`, `review: agent`, `merge_style: squash`, `push_main: false` and `target: main`, so work lands as a pull request that a human merges. In a repository without a `main`, its default branch takes the place of `main`, as *delivery sub-fields* above says. `model` and `pr_base` have no default, so a missing one names no model and no protected base. A missing `delivery` key is never an error by itself: a `model` that is present can need a key, and the structure validator then names it.

A missing `upstream` object means grugops reads no upstream source, which is the behavior of a repository that declares none. With no `upstream` key, `node tools/grugops/upstream.js requests` uses the default of 10 days, and prints an `UNKNOWN - verify` line for any build request on file, because its source is not declared.

The same read-at-use, default-on-absent rule covers the `queue` object: a missing `queue.wip_limit`, `queue.claim_cap`, or `queue.stale_ttl_minutes` key — or the whole `queue` object — degrades to its lean default (`3 / 2 / 30`). A missing queue key is never an error; the coordinator reads it as the lean default, exactly as it reads a missing `context.compaction` as `aggressive`. The same holds for `bounded_run`: run-bounded reads it at each run, and a missing key or a missing object falls back to its default (`600 / 3600 / 25 / 50`).

The same read-at-use, default-on-absent rule covers the two governance dials: a missing `context.human_admission` reads as `off`, and a missing `context.audit_retention` reads as `git` — exactly as a missing `context.compaction` reads as `aggressive`. A missing governance key — or the whole file — is never an error; it is read as its lean default, so zero-config grugops always runs lean (no human-admission stop, audit implicit in git). Governance is opt-in by turning the dial up; it is never imposed by the absence of configuration.

These documented defaults — not the file alone — are what you can rely on. Every role reads the config first and honors it when present, and falls back to these same lean defaults when the file is absent. The shipped `factory.config.json` is simply this lean baseline made visible and editable; deleting it does not change the default behavior.
