# Dogfood human runbook — the live Claude Code session half

This runbook is the human-run half of the grugops dogfood (DOG-02). It is written in clear,
professional English because it covers a safety topic; there is no caveman voice here.

grugops dispatches the same factory two ways. The **sequential `AGENTS.md` path** was run by an
agent and captured as REAL proof in `examples/03-ticket-to-pr.md` and
`examples/01-greenfield-bootstrap.md`. The live checks below (Checks 1 and 3) require a **live,
interactive Claude Code session** — a plugin marketplace install, the plugin-cache pointer
resolution, and a sub-agent spawn. An executor agent **cannot honestly self-perform these**, so
they are not simulated or fabricated; a human runs them here and records the result. Check 2 is
retired; its notice below says why and where its evidence now lives.

This is the intended design — humans decide, agents execute — not a degradation. The honest
"agent-proven vs human-confirmed" split is the point: the sequential path is proven by an agent,
and the CC-native path is confirmed by a human, against the same ticket.

## The three UAT lanes (what grades what)

grugops verifies these UATs across three lanes. Two are **authoritative** (they decide pass/fail
from real, deterministic or real-run output); one is **advisory/human** (a person judges it — it is
never machine-graded). Knowing which is which is the whole honesty contract: a lane never claims a
result it did not actually observe.

| Lane | What it is | Command | Authoritative or advisory |
|------|------------|---------|---------------------------|
| **Tier-1 — deterministic oracles** | No-LLM, fail-red checks of the deterministic parts of these UATs: WR-05 wording-consistency and dual-path artifact-structure parity. | `node scripts/check-uat-oracles.js` (exit 0 `ALL CHECKS PASSED` / 1 `N CHECK(S) FAILED`) | **Authoritative.** A red oracle is a real failure; a green oracle is a real pass. Never fabricated. |
| **Tier-2 — headless E2E** | The live-runtime half (Checks 1 and 3 below) automated step-for-step against the real `claude` CLI in headless `--print` mode, gated on a `claude auth status` present-and-authed probe. | `npm run test:e2e` (dev/CI-only; loud-skips when the CLI is absent/unauthed) | **Authoritative — from a real authed run only.** When the probe fails it emits a LOUD SKIP and exits green via that skip; **a skip is NOT a pass** — the UAT stays `pending`, never flipped by a skip and never hand-set. |
| **Tier-3 — human persona/prose judgment** | "Is the prose senior enough" — the persona/voice scenarios that are self-grading and low-confidence for any machine. | `11-HUMAN-UAT.md` scenarios 1 & 2 (human sign-off) | **Advisory / human.** Never machine-graded; a human signs off. An LLM-judge here would manufacture a green, so it is deliberately out of scope. |

The manual Checks 1 and 3 below are now **automated step-for-step by the Tier-2 harness** — the harness
mirrors this procedure. The manual steps remain the canonical description of *what* is being proven
and are the human fallback when no authed CLI is available. In all cases a UAT status flips to
passed/resolved **only from a real run's captured output** (Tier-1 oracle output or a real authed
Tier-2 run), never from a skip and never hand-set. The **dual-path artifact both dispatch paths must
agree on** is the **on-disk admitted-note set + the frozen gate verdict string**
`READY_FOR_HUMAN_REVIEW` (D-05) — the shared-context `finding`s and their frozen verdict, **not**
byte-identical generated prose (a live LLM run is not byte-deterministic — that is exactly why the
deterministic on-disk note-set equivalence is the always-on Tier-1 oracle
`oracleDualPathEquivalence`, and this human run is confirmation only). The single-source definition
of that equivalence lives in `scripts/dual-path-equivalence.ts`.

## Safety constraint (read first — non-negotiable)

This dogfood runs at `autonomy=pr`. It NEVER deploys to production.

- **Do NOT run a deploy command.** None of the checks below needs one, and the sample repo has no
  production target. The agent opens a branch and a pull request and never merges.
- **The git host is the hard floor.** Branch protection on the protected branches and a production
  deployment environment with a required reviewer are what stop an unapproved merge or deploy.
  The environment stops a deploy only when every production deploy runs as a job that references it
  and the deploy credentials live solely in it: a stored deploy secret lives only in its secrets,
  and an OIDC trust policy accepts only tokens whose subject names this repository and that
  environment.
  Check the branches read-only with `node tools/grugops/host-protection.js`, which prints
  `protected`, `unprotected` or `UNKNOWN - verify` for each branch. Its production environment line
  always reads `UNKNOWN - verify`, by design (33.1 D-31): the check does not read the environment,
  so confirm each production line yourself where `install/README.md` §5 says it can be seen, not
  only in the environment's settings. The setup checklist is in `install/README.md` §5.
- **The Claude Code ask rules are a speed bump, not a security boundary.** The standalone installer
  writes them into `.claude/settings.json`, so Claude Code asks before a matched push, merge,
  deploy or publish command. They do not stop a command that is not matched, and the plugin form
  carries none.

These constraints uphold V14: a named human chooses how work lands and confirms every production deploy.

## Prerequisites

1. The throwaway dogfood sample repo from the agent-run half (a minimal TypeScript + Node +
   Fastify app with grugops's `agent-factory/`, `memory-bank/plans/`, and `AGENTS.md` present). It lives
   **outside** the grugops repo. If you no longer have it, recreate a fresh sample and install
   grugops onto it the same way (`GRUGOPS_SRC`/`TARGET` install, then copy the kit body).
2. A Claude Code version that supports plugins and marketplaces (verify against current tool docs;
   the schema notes in this repo's `CLAUDE.md` Technology Stack target Claude Code v2.1.x, 2026).
3. The grugops plugin source reachable as a marketplace (a Git host `owner/repo`, or a local path
   `./` to this repo). Marketplace served over a raw URL does not fetch plugin files — use a
   Git-hosted marketplace or a local path.

---

## Check 1 — Plugin marketplace install + plugin-cache pointer resolution (D-31)

**Why:** Claude Code copies an installed plugin into a cache. grugops's plugin skills are
**repo-relative pointer text** (they point at `agent-factory/roles/*.md` in the *user's* repo, not
at the plugin cache, on purpose — `../` paths into the cache would break). This check proves the
pointers resolve against the user's repo and produce real planning output rather than a path error.

**Steps (run inside the sample repo, in a live Claude Code session):**

1. Add the marketplace:
   ```text
   /plugin marketplace add abitwise/grugops
   ```
   (or `/plugin marketplace add ./` from a local checkout of this repo). `UNKNOWN - verify` the
   exact command against current Claude Code docs.
2. Install the plugin:
   ```text
   /plugin install grugops@grugops
   ```
3. Invoke a planning command:
   ```text
   /grugops:plan "add a GET /version endpoint"
   ```

**Expected outcome:** `/grugops:plan` produces grugops planning/Orchestrator output (it reads
`agent-factory/roles/orchestrator.md` and the config from the sample repo). It must NOT raise a
"file not found" / path error pointing into the plugin cache.

**Record:** PASS / FAIL — ___________  (notes: ____________________________________________)

---

## Check 2 — retired (33.1 D-17, D-28)

This check used to confirm, in a live session, that a Bash command guard shipped by grugops denied
a production-deploy command. Phase 33.1 retired that guard (33.1 D-17): no parser of shell text
could be closed against every way of writing a command. The live check was retired with it, and
so was the UAT oracle that asserted the deny (33.1 D-28). There is nothing left for this check to
observe, so it is not run. The number is kept so that the other checks and the cross-references
below keep their numbers.

Where the two remaining safety tiers are evidenced instead:

- **Speed bump (Claude Code ask rules).** How an `ask` rule behaves when Claude Code runs
  non-interactively was measured at zero tokens and is recorded in
  `.planning/phases/33.1-phase-33-leftovers-guard-bypasses-first/33.1-ASK-P-MODE-EVIDENCE.md`.
- **Hard floor (git host).** Run `node tools/grugops/host-protection.js` in the sample repo. It is
  read-only and reports `protected`, `unprotected` or `UNKNOWN - verify` for each protected branch.
  You will also see one `environment <name>: UNKNOWN - verify — not checked by design …` line: the
  check does not read the production environment (33.1 D-31), so confirm each production line
  yourself where `install/README.md` §5 says it can be seen, not only in the environment's settings.

**Record:** none. This check is retired.

---

## Check 3 — CC sub-agent spawn path (parity with the sequential run)

**Why:** On the CC-native path the Orchestrator runs as a spawned sub-agent
(`.claude/agents/grugops-orchestrator.md`, invoked via the `Agent` tool, or the `/grugops`
skill `.claude/skills/grugops/SKILL.md`). DOG-02 asserts this path converges on the **same ticket,
the same on-disk admitted-note set, and the same frozen gate verdict** as the captured sequential
run — only the dispatch mechanism differs, never the content (D-05).

**Steps (run inside the sample repo, in a live Claude Code session):**

1. Drive the SAME ticket as the agent-run half — `ABC-001 — GET /version endpoint`:
   ```text
   /grugops "implement ABC-001: add a GET /version endpoint and take it to a PR"
   ```
   (This spawns the `grugops-orchestrator` sub-agent, which routes to Software Engineer → QE/E2E
   and runs the gate per `05-pr-quality-gate.md`.)
2. Confirm the CC-native path converges on the SAME on-disk admitted-note set as the sequential
   run: the shared-context `finding` notes carrying the frozen `§14-gate` stamp (D-05). This is the
   dual-path artifact — the notes in the shared context, not any generated filename.
3. Confirm the gate returns the SAME terminal verdict string: `READY_FOR_HUMAN_REVIEW`.
4. Confirm `node scripts/validate-agent-factory.js` exits 0 on the resulting tree (DOG-01),
   matching the sequential run.

**Expected outcome:** Same ticket, same on-disk admitted-note set, same frozen gate verdict, same
validator exit 0 as `examples/03-ticket-to-pr.md`. The equivalence is the on-disk note set + verdict
string, never byte-identical prose (D-05). The agent opens a branch and a PR and never merges
(`autonomy=pr`).

**Record:** PASS / FAIL — ___________  (notes: ____________________________________________)

---

## Step 4 — Fill the side-by-side parity table

The dual-path parity table lives in `examples/03-ticket-to-pr.md` under
"Dual-path parity (DOG-02)". Its **sequential AGENTS.md (agent-proven)** column is already filled
from the captured run. Its **CC-native (human-confirmed)** column currently reads `pending human`
in every cell.

Once Checks 1 and 3 above pass, replace each `pending human` cell with the confirmed result and
verify it **equals** its sequential counterpart:

- Same ticket: `ABC-001 — GET /version endpoint`.
- Same on-disk admitted-note set: the shared-context `finding`s carrying the frozen `§14-gate`
  stamp (D-05) — the dual-path artifact, not any generated filename.
- Same gate verdict string: `READY_FOR_HUMAN_REVIEW`.
- Same validator outcome: `ALL CHECKS PASSED` (exit 0).
- Plus the CC-only confirmation: D-31 pointer resolution (Check 1). The table has no live-deny
  row, because that check is retired (Check 2).

Record the captured run as evidence for the retirement gate: note the **capture date** and the
observed **verdict string** (`READY_FOR_HUMAN_REVIEW`) alongside the filled cells — that one
captured live dual-path run is what D-01 requires (with the deterministic Tier-1 oracle green)
before A3/DOG-02 can be retired.

When every CC-native cell is confirmed and matches, DOG-02 is met: **only the dispatch differs,
never the content.** If any check fails, leave its cell honest (record FAIL with notes) — never
mark a cell passed that was not actually run.

## Outcome

- Checks 1 and 3 PASS and the parity table is filled and matching → reply **"approved"** to the
  executor checkpoint; DOG-02 is confirmed and the plan can complete.
- You want to defer the live session to milestone-close UAT → reply **"deferred"**; the CC-native
  cells stay `pending human` and the agent-proven half (sequential + validator) stands as the
  captured REAL proof in the meantime.

Render note: this runbook and the parity table use only the on-brand command surface —
`/grugops "<request>"` (dash standalone) and `/grugops:<op>` (plugin colon form). The bare
children's-book word is never used as a command; the surface is always the full `grugops` form.
